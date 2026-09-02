import fs from 'node:fs/promises'
import path from 'node:path'
import express from 'express'
import QRCode from 'qrcode'
import pino from 'pino'
import makeWASocket, {
  Browsers,
  DisconnectReason,
  useMultiFileAuthState
} from '@whiskeysockets/baileys'

const app = express()
const port = Number(process.env.PORT || process.env.SERVER_PORT || 8080)
const globalApiKey = String(process.env.AUTHENTICATION_API_KEY || '').trim()
const sessionRoot = process.env.SESSION_DIR || '/tmp/lightia-whatsapp-sessions'
const logger = pino({ level: process.env.LOG_LEVEL_BRIDGE || 'warn' })
const instances = new Map()

app.use(express.json({ limit: '4mb' }))

function safeName(value) {
  return String(value || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80)
}

function instanceDir(name) {
  return path.join(sessionRoot, safeName(name))
}

function metaPath(name) {
  return path.join(instanceDir(name), 'lightia-meta.json')
}

function normalizeState(value) {
  if (value === 'open') return 'open'
  if (value === 'connecting') return 'connecting'
  return 'close'
}

function statusCodeFromDisconnect(lastDisconnect) {
  return Number(lastDisconnect?.error?.output?.statusCode || lastDisconnect?.error?.statusCode || 0)
}

async function saveMeta(name, meta) {
  await fs.mkdir(instanceDir(name), { recursive: true })
  await fs.writeFile(metaPath(name), JSON.stringify(meta, null, 2), 'utf8')
}

async function loadMeta(name) {
  try {
    return JSON.parse(await fs.readFile(metaPath(name), 'utf8'))
  } catch {
    return null
  }
}

function webhookSettings(body = {}) {
  const webhook = body.webhook && typeof body.webhook === 'object' ? body.webhook : {}
  const headers = webhook.headers && typeof webhook.headers === 'object' ? webhook.headers : {}
  const legacyUrl = typeof body.webhook === 'string' ? body.webhook : ''
  const url = String(webhook.url || legacyUrl || '').trim()
  const secret = String(headers['x-lightia-webhook-secret'] || headers['X-LightIA-Webhook-Secret'] || '').trim()
  return { webhookUrl: url, webhookSecret: secret }
}

async function emitWebhook(controller, event, data) {
  const url = String(controller.meta?.webhookUrl || '').trim()
  if (!url) return
  const headers = { 'content-type': 'application/json' }
  if (controller.meta?.webhookSecret) headers['x-lightia-webhook-secret'] = controller.meta.webhookSecret
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({ event, instance: controller.name, data }),
      signal: AbortSignal.timeout(10_000)
    })
    if (!response.ok) logger.warn({ event, instance: controller.name, status: response.status }, 'webhook rejected')
  } catch (error) {
    logger.warn({ event, instance: controller.name, error: String(error) }, 'webhook failed')
  }
}

function resolveQrWaiters(controller, value) {
  for (const resolve of controller.qrWaiters) resolve(value)
  controller.qrWaiters.clear()
}

async function qrDataUrl(rawQr) {
  return QRCode.toDataURL(rawQr, { margin: 1, errorCorrectionLevel: 'M', width: 360 })
}

async function waitForQr(controller, timeoutMs = 12_000) {
  if (controller.latestQrDataUrl) return controller.latestQrDataUrl
  if (controller.state === 'open') return ''
  return new Promise((resolve) => {
    const done = (value) => {
      clearTimeout(timer)
      resolve(value)
    }
    const timer = setTimeout(() => {
      controller.qrWaiters.delete(done)
      resolve(controller.latestQrDataUrl || '')
    }, timeoutMs)
    controller.qrWaiters.add(done)
  })
}

async function closeController(controller) {
  if (!controller) return
  controller.stopping = true
  try { controller.sock?.ws?.close?.() } catch {}
  resolveQrWaiters(controller, '')
}

async function startInstance(name, meta = null) {
  name = safeName(name)
  if (!name) throw new Error('instanceName inválido')

  const current = instances.get(name)
  if (current && !current.stopping) {
    if (meta) {
      current.meta = { ...current.meta, ...meta }
      await saveMeta(name, current.meta)
    }
    return current
  }

  const storedMeta = meta || await loadMeta(name) || {}
  await fs.mkdir(instanceDir(name), { recursive: true })
  await saveMeta(name, storedMeta)
  const { state, saveCreds } = await useMultiFileAuthState(instanceDir(name))

  const controller = {
    name,
    meta: storedMeta,
    state: 'connecting',
    latestQr: '',
    latestQrDataUrl: '',
    user: null,
    sock: null,
    qrWaiters: new Set(),
    stopping: false,
    reconnectTimer: null
  }
  instances.set(name, controller)

  const sock = makeWASocket({
    auth: state,
    browser: Browsers.ubuntu('LightIA'),
    printQRInTerminal: false,
    markOnlineOnConnect: false,
    syncFullHistory: false,
    generateHighQualityLinkPreview: false,
    logger: logger.child({ instance: name })
  })
  controller.sock = sock

  sock.ev.on('creds.update', saveCreds)

  sock.ev.on('connection.update', async (update) => {
    if (update.qr) {
      controller.latestQr = update.qr
      try {
        controller.latestQrDataUrl = await qrDataUrl(update.qr)
        resolveQrWaiters(controller, controller.latestQrDataUrl)
        void emitWebhook(controller, 'QRCODE_UPDATED', {
          qrcode: { base64: controller.latestQrDataUrl, code: update.qr }
        })
      } catch (error) {
        logger.warn({ instance: name, error: String(error) }, 'QR render failed')
      }
    }

    if (update.connection) {
      controller.state = normalizeState(update.connection)
      if (controller.state === 'open') {
        controller.latestQr = ''
        controller.latestQrDataUrl = ''
        controller.user = sock.user || null
        resolveQrWaiters(controller, '')
      }

      const wuid = String(sock.user?.id || '').trim()
      void emitWebhook(controller, 'CONNECTION_UPDATE', {
        state: controller.state,
        status: controller.state,
        wuid,
        profileName: sock.user?.name || ''
      })

      if (controller.state === 'close' && !controller.stopping) {
        const code = statusCodeFromDisconnect(update.lastDisconnect)
        const loggedOut = code === DisconnectReason.loggedOut
        if (!loggedOut) {
          clearTimeout(controller.reconnectTimer)
          controller.reconnectTimer = setTimeout(async () => {
            const latestMeta = controller.meta
            await closeController(controller)
            instances.delete(name)
            try { await startInstance(name, latestMeta) } catch (error) {
              logger.error({ instance: name, error: String(error) }, 'reconnect failed')
            }
          }, 1500)
        }
      }
    }
  })

  sock.ev.on('messages.upsert', ({ messages, type }) => {
    if (type !== 'notify' && type !== 'append') return
    void emitWebhook(controller, 'MESSAGES_UPSERT', messages || [])
  })

  sock.ev.on('messages.update', (updates) => {
    void emitWebhook(controller, 'MESSAGES_UPDATE', updates || [])
  })

  return controller
}

async function ensureController(name) {
  name = safeName(name)
  const existing = instances.get(name)
  if (existing && !existing.stopping) return existing
  const meta = await loadMeta(name)
  if (!meta) return null
  return startInstance(name, meta)
}

function authMiddleware(req, res, next) {
  if (!globalApiKey) return next()
  const provided = String(req.get('apikey') || '').trim()
  if (provided !== globalApiKey) return res.status(401).json({ status: 401, error: 'Unauthorized' })
  next()
}

app.get('/', (_req, res) => res.json({ status: 200, message: 'LightIA WhatsApp Bridge', version: '2.4.0-lightia-patched' }))
app.get('/health', (_req, res) => res.json({ ok: true, version: '2.4.0-lightia-patched', instances: instances.size }))
app.use(authMiddleware)

app.post('/instance/create', async (req, res) => {
  try {
    const name = safeName(req.body?.instanceName)
    if (!name) return res.status(400).json({ status: 400, error: 'Bad Request', response: { message: ['instanceName is required'] } })
    const webhook = webhookSettings(req.body || {})
    const meta = { ...(await loadMeta(name) || {}), ...webhook, updatedAt: new Date().toISOString() }
    const controller = await startInstance(name, meta)
    const base64 = await waitForQr(controller)
    res.status(201).json({
      instance: { instanceName: name, status: controller.state },
      qrcode: { base64, code: controller.latestQr || '' }
    })
  } catch (error) {
    logger.error({ error: String(error) }, 'create instance failed')
    res.status(500).json({ status: 500, error: 'Internal Server Error', response: { message: [String(error?.message || error)] } })
  }
})

app.get('/instance/connect/:name', async (req, res) => {
  try {
    const controller = await ensureController(req.params.name)
    if (!controller) return res.status(404).json({ status: 404, error: 'Not Found', response: { message: [`The "${safeName(req.params.name)}" instance does not exist`] } })
    const base64 = await waitForQr(controller, 8_000)
    res.json({ pairingCode: null, code: controller.latestQr || '', base64, qrcode: { base64, code: controller.latestQr || '' } })
  } catch (error) {
    res.status(500).json({ status: 500, error: 'Internal Server Error', response: { message: [String(error?.message || error)] } })
  }
})

app.get('/instance/connectionState/:name', async (req, res) => {
  const controller = await ensureController(req.params.name)
  if (!controller) return res.status(404).json({ status: 404, error: 'Not Found', response: { message: [`The "${safeName(req.params.name)}" instance does not exist`] } })
  res.json({ instance: { instanceName: controller.name, state: controller.state, status: controller.state } })
})

app.get('/instance/fetchInstances', async (req, res) => {
  const requested = safeName(req.query.instanceName)
  const rows = []
  for (const [name, controller] of instances) {
    if (requested && requested !== name) continue
    rows.push({ instanceName: name, connectionStatus: controller.state, state: controller.state, status: controller.state })
  }
  res.json(rows)
})

app.delete('/instance/logout/:name', async (req, res) => {
  const controller = await ensureController(req.params.name)
  if (!controller) return res.status(404).json({ status: 404, error: 'Not Found', response: { message: ['Instance not found'] } })
  try { await controller.sock?.logout?.() } catch {}
  await closeController(controller)
  controller.state = 'close'
  instances.delete(controller.name)
  res.json({ status: 'SUCCESS', error: false, response: { message: 'Instance logged out' } })
})

app.delete('/instance/delete/:name', async (req, res) => {
  const name = safeName(req.params.name)
  const controller = instances.get(name)
  if (controller) await closeController(controller)
  instances.delete(name)
  await fs.rm(instanceDir(name), { recursive: true, force: true })
  res.json({ status: 'SUCCESS', error: false, response: { message: 'Instance deleted' } })
})

app.post('/message/sendText/:name', async (req, res) => {
  try {
    const controller = await ensureController(req.params.name)
    if (!controller || controller.state !== 'open') {
      return res.status(409).json({ status: 409, error: 'Conflict', response: { message: ['WhatsApp instance is not connected'] } })
    }
    const number = String(req.body?.number || '').replace(/\D/g, '')
    const text = String(req.body?.text ?? req.body?.textMessage?.text ?? '').trim()
    if (!number || !text) return res.status(400).json({ status: 400, error: 'Bad Request', response: { message: ['number and text are required'] } })
    const jid = `${number}@s.whatsapp.net`
    const result = await controller.sock.sendMessage(jid, { text })
    res.json(result || {})
  } catch (error) {
    logger.error({ instance: safeName(req.params.name), error: String(error) }, 'send text failed')
    res.status(500).json({ status: 500, error: 'Internal Server Error', response: { message: [String(error?.message || error)] } })
  }
})

await fs.mkdir(sessionRoot, { recursive: true })
try {
  const entries = await fs.readdir(sessionRoot, { withFileTypes: true })
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    const meta = await loadMeta(entry.name)
    if (!meta) continue
    startInstance(entry.name, meta).catch((error) => logger.warn({ instance: entry.name, error: String(error) }, 'restore failed'))
  }
} catch {}

app.listen(port, '0.0.0.0', () => {
  console.log(`LightIA WhatsApp Bridge listening on ${port}`)
})
