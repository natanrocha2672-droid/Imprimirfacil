<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Editor de Folha Otimizado</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&display=swap');
        
        body { font-family: 'Inter', sans-serif; }

        /* A4 Paper Styling */
        .a4-container {
            width: 210mm;
            height: 297mm;
            background: white;
            box-shadow: 0 0 20px rgba(0,0,0,0.15);
            margin: 0 auto;
            position: relative;
            overflow: hidden;
            /* Garante renderização nítida */
            image-rendering: -webkit-optimize-contrast; 
        }

        .sheet-item {
            position: absolute;
            background-color: #eee;
            background-repeat: no-repeat;
            background-position: center;
            border: 1px dashed #bbb;
            box-sizing: border-box;
            transition: all 0.2s ease;
            font-size: 0; /* Remove espaços de texto */
        }

        .sheet-item:hover {
            outline: 2px solid #2563eb;
            z-index: 50;
        }

        .sheet-item:hover .item-controls {
            display: flex;
        }

        .item-controls {
            display: none;
            position: absolute;
            top: -10px;
            right: -10px;
            gap: 4px;
            z-index: 60;
        }

        .control-btn {
            width: 24px;
            height: 24px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 12px;
            cursor: pointer;
            box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }

        /* Fit Modes */
        .bg-contain { background-size: contain; }
        .bg-cover { background-size: cover; }
        .bg-stretch { background-size: 100% 100%; }

        /* Custom Scrollbar */
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 3px; }

        /* --- CRITICAL PRINT CSS --- */
        @media print {
            @page {
                size: A4;
                margin: 0; /* Remove margens da impressora */
            }
            
            body {
                background: white;
                margin: 0;
                padding: 0;
                overflow: hidden;
            }

            /* Esconde TUDO que não for a área de impressão */
            body * {
                visibility: hidden; 
            }

            /* Exibe apenas o papel */
            #printableArea, #printableArea * {
                visibility: visible;
            }

            #printableArea {
                position: absolute;
                left: 0;
                top: 0;
                width: 210mm;
                height: 297mm;
                margin: 0;
                padding: 0;
                box-shadow: none;
                overflow: hidden;
            }

            /* Remove bordas e controles na impressão */
            .sheet-item { border: none; background-color: transparent; }
            .item-controls { display: none !important; }
            
            /* Remove background grid da preview */
            .preview-bg { background: white !important; }
        }
    </style>
</head>
<body class="h-screen flex flex-col md:flex-row overflow-hidden bg-gray-100 text-slate-800">

    <aside class="w-full md:w-96 bg-white border-r border-gray-200 flex flex-col z-20 shadow-xl h-full relative no-print">
        <div class="p-4 border-b border-gray-100 bg-slate-50">
            <h1 class="text-lg font-bold text-slate-800 flex items-center gap-2">
                <i class="fas fa-th text-blue-600"></i> Smart Print Layout
            </h1>
        </div>

        <div class="flex-1 overflow-y-auto p-4 space-y-5">
            
            <div class="space-y-2">
                <label class="text-xs font-bold text-slate-500 uppercase tracking-wide">1. Upload</label>
                <div class="relative group">
                    <input type="file" id="imageInput" multiple accept="image/*" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" onchange="handleFiles(this.files)">
                    <div class="border-2 border-dashed border-blue-200 rounded-xl p-4 text-center group-hover:border-blue-400 group-hover:bg-blue-50 transition-all">
                        <i class="fas fa-images text-2xl text-blue-400 mb-1"></i>
                        <p class="text-xs text-slate-500 font-medium">Adicionar Imagens</p>
                    </div>
                </div>
            </div>

            <div class="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-3">
                <label class="text-xs font-bold text-slate-500 uppercase tracking-wide">2. Ajustes Globais</label>
                
                <div class="flex items-center justify-between">
                    <span class="text-sm text-slate-700">Modo de Ajuste</span>
                    <select id="fitModeSelect" onchange="updateFitMode()" class="text-sm bg-white border border-gray-300 rounded px-2 py-1 outline-none focus:border-blue-500">
                        <option value="contain">Inteira (Caber)</option>
                        <option value="cover">Preencher (Cortar)</option>
                        <option value="stretch">Esticar</option>
                    </select>
                </div>

                <div class="flex items-center gap-2">
                    <input type="checkbox" id="rotateToggle" onchange="refreshSheet()" checked class="text-blue-600 rounded focus:ring-blue-500">
                    <label for="rotateToggle" class="text-sm text-slate-700 select-none cursor-pointer">
                        Permitir rotação automática (90°)
                    </label>
                </div>
            </div>

            <div id="stagingArea" class="space-y-3 pb-4">
                </div>
            
            <div id="emptyState" class="text-center py-8">
                <p class="text-slate-400 text-sm">A lista está vazia.</p>
            </div>
        </div>

        <div class="p-4 border-t border-gray-200 bg-white space-y-2 z-20">
            <button onclick="refreshSheet()" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-4 rounded-lg shadow-md hover:shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2">
                <i class="fas fa-sync-alt"></i> Atualizar Layout
            </button>
            
            <div class="grid grid-cols-2 gap-2">
                <button onclick="clearAll()" class="border border-red-200 text-red-600 hover:bg-red-50 font-medium py-2 rounded-lg text-sm transition-colors">
                    Limpar
                </button>
                <button onclick="safePrint()" class="bg-slate-800 hover:bg-slate-900 text-white font-medium py-2 rounded-lg text-sm shadow transition-colors flex items-center justify-center gap-2">
                    <i class="fas fa-print"></i> Imprimir
                </button>
            </div>
        </div>
    </aside>

    <main class="flex-1 relative bg-slate-200 overflow-hidden flex flex-col preview-bg">
        <div class="absolute top-4 right-6 z-30 bg-white/90 backdrop-blur shadow-sm rounded-full p-1 flex items-center gap-2 border border-slate-200 no-print">
            <button onclick="zoom(-0.1)" class="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center"><i class="fas fa-minus text-xs"></i></button>
            <span id="zoomDisplay" class="text-xs font-mono w-10 text-center">100%</span>
            <button onclick="zoom(0.1)" class="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center"><i class="fas fa-plus text-xs"></i></button>
        </div>

        <div class="flex-1 overflow-auto flex items-center justify-center p-8" id="canvasContainer">
            <div id="paperWrapper" class="transition-transform duration-200 origin-center">
                <div id="printableArea" class="a4-container">
                    </div>
            </div>
        </div>
    </main>

    <script>
        // --- CONSTANTES (mm) ---
        const PAGE_W = 210;
        const PAGE_H = 297;
        const MARGIN = 8; // Margem de segurança
        const GAP = 1;    // Pequeno espaço entre fotos para facilitar corte

        // --- ESTADO ---
        let images = []; // { id, file, src, w (cm), h (cm), qty }
        let currentScale = 1;
        
        // --- ELEMENTOS ---
        const stagingArea = document.getElementById('stagingArea');
        const emptyState = document.getElementById('emptyState');
        const printableArea = document.getElementById('printableArea');
        const paperWrapper = document.getElementById('paperWrapper');
        const fitModeSelect = document.getElementById('fitModeSelect');
        const rotateToggle = document.getElementById('rotateToggle');

        // --- PACKING ENGINE (Algoritmo de Encaixe) ---
        // Versão aprimorada que suporta rotação
        class BinPacker {
            constructor(w, h) {
                this.root = { x: 0, y: 0, w: w, h: h };
            }

            fit(blocks) {
                let node, block;
                for (let n = 0; n < blocks.length; n++) {
                    block = blocks[n];
                    // Tenta encaixar normal
                    if (node = this.findNode(this.root, block.w, block.h)) {
                        block.fit = this.splitNode(node, block.w, block.h);
                        block.rotated = false;
                    } 
                    // Tenta encaixar girado (se permitido)
                    else if (rotateToggle.checked && (node = this.findNode(this.root, block.h, block.w))) {
                        block.fit = this.splitNode(node, block.h, block.w);
                        block.rotated = true; // Marca que foi girado
                    }
                }
            }

            findNode(root, w, h) {
                if (root.used)
                    return this.findNode(root.right, w, h) || this.findNode(root.down, w, h);
                else if ((w <= root.w) && (h <= root.h))
                    return root;
                else
                    return null;
            }

            splitNode(node, w, h) {
                node.used = true;
                node.down = { x: node.x, y: node.y + h, w: node.w, h: node.h - h };
                node.right = { x: node.x + w, y: node.y, w: node.w - w, h: h };
                return node;
            }
        }

        // --- FUNÇÕES PRINCIPAIS ---

        function handleFiles(files) {
            if (!files.length) return;
            
            Array.from(files).forEach(file => {
                const reader = new FileReader();
                reader.onload = (e) => {
                    images.push({
                        id: Math.random().toString(36).substr(2, 9),
                        file: file,
                        src: e.target.result,
                        w: 3.0, // Padrão 3cm
                        h: 4.0, // Padrão 4cm
                        qty: 1
                    });
                    renderSidebar();
                    refreshSheet(); // Atualiza preview automaticamente
                };
                reader.readAsDataURL(file);
            });
            document.getElementById('imageInput').value = '';
        }

        function renderSidebar() {
            stagingArea.innerHTML = '';
            if (images.length === 0) {
                emptyState.style.display = 'block';
                return;
            }
            emptyState.style.display = 'none';

            images.forEach(img => {
                const item = document.createElement('div');
                item.className = "bg-white border border-gray-200 rounded-lg p-3 shadow-sm relative animate-fade-in";
                item.innerHTML = `
                    <button onclick="removeImage('${img.id}')" class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center shadow-sm hover:bg-red-600 z-10">
                        <i class="fas fa-times text-[10px]"></i>
                    </button>
                    
                    <div class="flex gap-3">
                        <div class="w-14 h-16 bg-gray-100 rounded overflow-hidden flex-shrink-0 border">
                            <img src="${img.src}" class="w-full h-full object-cover">
                        </div>
                        <div class="flex-1 space-y-2">
                            <div class="flex gap-2">
                                <div class="flex-1">
                                    <label class="text-[10px] font-bold text-gray-400 block uppercase">Larg (cm)</label>
                                    <input type="number" step="0.1" value="${img.w}" onchange="updateImage('${img.id}', 'w', this.value)" 
                                    class="w-full text-sm border-gray-300 rounded border px-1 py-0.5">
                                </div>
                                <div class="flex-1">
                                    <label class="text-[10px] font-bold text-gray-400 block uppercase">Alt (cm)</label>
                                    <input type="number" step="0.1" value="${img.h}" onchange="updateImage('${img.id}', 'h', this.value)" 
                                    class="w-full text-sm border-gray-300 rounded border px-1 py-0.5">
                                </div>
                            </div>
                            <div>
                                <label class="text-[10px] font-bold text-gray-400 block uppercase">Quantidade</label>
                                <input type="number" min="1" value="${img.qty}" onchange="updateImage('${img.id}', 'qty', this.value)" 
                                class="w-full text-sm border-gray-300 rounded border px-1 py-0.5">
                            </div>
                        </div>
                    </div>
                `;
                stagingArea.appendChild(item);
            });
        }

        function updateImage(id, field, val) {
            const img = images.find(i => i.id === id);
            if (img) {
                img[field] = parseFloat(val);
                refreshSheet(); // Re-renderiza ao editar
            }
        }

        function removeImage(id) {
            images = images.filter(i => i.id !== id);
            renderSidebar();
            refreshSheet();
        }

        function clearAll() {
            if(confirm("Limpar tudo?")) {
                images = [];
                renderSidebar();
                refreshSheet();
            }
        }

        // --- RENDERIZAÇÃO NA FOLHA ---

        function refreshSheet() {
            printableArea.innerHTML = '';
            
            // 1. Preparar blocos explodidos pela quantidade
            let blocks = [];
            images.forEach(img => {
                for(let i=0; i<img.qty; i++) {
                    blocks.push({
                        w: (img.w * 10) + GAP, // Converte cm para mm e adiciona gap
                        h: (img.h * 10) + GAP,
                        src: img.src,
                        originalW: img.w * 10, // Tamanho real sem gap para renderizar
                        originalH: img.h * 10
                    });
                }
            });

            // 2. Ordenar blocos (Melhora o encaixe: Maior altura primeiro)
            blocks.sort((a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h));

            // 3. Executar Packing
            // Área útil: Tamanho da página - Margens
            const usefulW = PAGE_W - (MARGIN * 2);
            const usefulH = PAGE_H - (MARGIN * 2);
            
            const packer = new BinPacker(usefulW, usefulH);
            packer.fit(blocks);

            // 4. Desenhar na tela
            // Criar caixa de margem visual (opcional, ajuda a ver os limites)
            const guide = document.createElement('div');
            guide.style.position = 'absolute';
            guide.style.left = MARGIN + 'mm';
            guide.style.top = MARGIN + 'mm';
            guide.style.width = usefulW + 'mm';
            guide.style.height = usefulH + 'mm';
            guide.style.border = '1px solid #f0f0f0';
            guide.style.pointerEvents = 'none';
            printableArea.appendChild(guide);

            blocks.forEach(block => {
                if (block.fit) {
                    const div = document.createElement('div');
                    const fitMode = document.getElementById('fitModeSelect').value;
                    
                    div.className = `sheet-item bg-${fitMode}`;
                    
                    // Posição absoluta + Margem
                    div.style.left = (block.fit.x + MARGIN) + 'mm';
                    div.style.top = (block.fit.y + MARGIN) + 'mm';
                    
                    // Se foi rotacionado pelo packer, invertemos as dimensões do container
                    // Nota: O packer inverteu W e H na lógica, então block.rotated é true
                    // Se block.rotated é true, block.fit.w é a ALTURA original da imagem
                    
                    // Tamanho do container (subtraindo o GAP que usamos no calculo)
                    let finalW = block.rotated ? block.originalH : block.originalW;
                    let finalH = block.rotated ? block.originalW : block.originalH;

                    div.style.width = finalW + 'mm';
                    div.style.height = finalH + 'mm';
                    div.style.backgroundImage = `url(${block.src})`;

                    // Botão de deletar rápido na folha
                    const controls = document.createElement('div');
                    controls.className = 'item-controls';
                    controls.innerHTML = `<div class="control-btn bg-red-500" title="Remover"><i class="fas fa-times"></i></div>`;
                    controls.onclick = (e) => {
                        e.stopPropagation();
                        // Remover visualmente não remove da lista lógica complexa neste modo, 
                        // idealmente removeríamos da lista 'images', mas como é array explodido, 
                        // vamos apenas esconder
                        div.remove();
                    };

                    div.appendChild(controls);
                    printableArea.appendChild(div);
                }
            });
        }

        // --- UTILITÁRIOS ---

        function updateFitMode() {
            // Atualiza apenas as classes CSS sem recalcular layout
            const mode = fitModeSelect.value;
            const items = document.querySelectorAll('.sheet-item');
            items.forEach(el => {
                el.classList.remove('bg-contain', 'bg-cover', 'bg-stretch');
                el.classList.add(`bg-${mode}`);
            });
        }

        function zoom(delta) {
            currentScale = Math.max(0.3, Math.min(2.0, currentScale + delta));
            paperWrapper.style.transform = `scale(${currentScale})`;
            document.getElementById('zoomDisplay').innerText = Math.round(currentScale * 100) + '%';
        }

        function safePrint() {
            // Garante que o CSS de impressão pegue os elementos atualizados
            window.print();
        }

        // Auto ajuste inicial
        window.addEventListener('load', () => {
            if(window.innerWidth < 1024) {
                const ratio = (window.innerWidth - 40) / printableArea.offsetWidth;
     
