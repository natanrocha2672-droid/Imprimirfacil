FROM node:20-bookworm-slim

ENV NODE_ENV=production
ENV SERVER_PORT=8080
ENV SESSION_DIR=/tmp/lightia-whatsapp-sessions

WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends git ca-certificates \
  && rm -rf /var/lib/apt/lists/*

COPY package.json ./package.json
RUN npm install --include=dev --no-audit --no-fund \
  && npm cache clean --force

COPY server.mjs ./server.mjs

EXPOSE 8080
CMD ["node", "server.mjs"]
