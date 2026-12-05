(function () {
    const host = document.getElementById('hsToolsRoot');
    if (!host) throw new Error('No se encontro el contenedor del sistema de ventanas.');
    window.homescreenDesktop = host.querySelector('#desktop');
    let homescreenIconFrame = null;
    window.homescreenCreateIcons = function () {
        if (!window.lucide || homescreenIconFrame) return;
        homescreenIconFrame = requestAnimationFrame(() => {
            homescreenIconFrame = null;
            window.lucide.createIcons();
        });
    };
        class WindowManager {
            constructor(desktop) {
                this.desktop = desktop;
                this.windows = new Map();
                this.bubbles = new Map();
                this.activeWindowId = null;
                this.baseZIndex = 100;
                this.pipZIndex = 999000;
                this.nextWindowId = 1;
                this.sessionSaveTimer = null;

                window.addEventListener('resize', () => this.handleViewportResize());
                window.addEventListener('beforeunload', () => this.saveSession());
            }

            createWindow(config) {
                const id = config.stableId || `win_${Date.now().toString(36)}_${(this.nextWindowId++).toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
                if (this.windows.has(id)) {
                    this.focusWindow(id);
                    return this.windows.get(id);
                }
                const winElem = document.createElement('div');
                winElem.className = 'window';
                winElem.id = id;

                const isMobile = window.innerWidth <= 600;
                const defaultWidth = isMobile ? Math.min(340, window.innerWidth - 24) : (config.width || 350);
                const defaultHeight = isMobile ? Math.min(400, window.innerHeight - 100) : (config.height || 360);

                const offset = (this.windows.size * 22) % 120;
                const initialLeft = isMobile ? 12 : Math.max(16, Math.min(config.x ?? (80 + offset), window.innerWidth - defaultWidth - 20));
                const initialTop = isMobile ? 24 : Math.max(20, Math.min(config.y ?? (50 + offset), window.innerHeight - defaultHeight - 90));

                const state = {
                    id,
                    title: config.title || 'Ventana',
                    icon: config.icon || 'box',
                    x: initialLeft,
                    y: initialTop,
                    w: Number.isFinite(config.w) ? Math.max(config.minW || 220, config.w) : defaultWidth,
                    h: Number.isFinite(config.h) ? Math.max(config.minH || 160, config.h) : defaultHeight,
                    minW: config.minW || 220,
                    minH: config.minH || 160,
                    supportsPip: !!config.supportsPip,
                    isMinimized: !!config.isMinimized,
                    isMaximized: !!config.isMaximized,
                    isPip: !!config.isPip,
                    prevRect: config.prevRect || null,
                    elem: winElem,
                    toolType: config.toolType || '',
                    documentId: config.documentId || null,
                    zIndex: Number.isFinite(config.zIndex) ? config.zIndex : null,
                    bubX: Number.isFinite(config.bubX) ? config.bubX : null,
                    bubY: Number.isFinite(config.bubY) ? config.bubY : null,
                    toolData: config.initialToolData || {}
                };
                if (state.isMaximized) {
                    state.x = 0;
                    state.y = 0;
                    state.w = window.innerWidth;
                    state.h = window.innerHeight;
                } else {
                    state.x = initialLeft;
                    state.y = initialTop;
                }

                // Build HTML Frame
                winElem.innerHTML = `
                    <div class="window-header">
                        <div class="window-title">
                            <i data-lucide="${state.icon}" size="15"></i>
                            <span></span>
                        </div>
                        <div class="window-controls">
                            ${state.supportsPip ? '<button class="win-btn pip-btn" title="Convertir en Burbuja PiP"><i data-lucide="picture-in-picture-2" size="13"></i></button>' : ''}
                            <button class="win-btn min-btn" title="Minimizar"><i data-lucide="minus" size="13"></i></button>
                            <button class="win-btn max-btn" title="Maximizar"><i data-lucide="maximize-2" size="13"></i></button>
                            <button class="win-btn close-btn" title="Cerrar"><i data-lucide="x" size="13"></i></button>
                        </div>
                    </div>
                    <div class="window-body"></div>
                    <!-- 8-Direction Resize Handles -->
                    <div class="resize-handle rh-n" data-dir="n"></div>
                    <div class="resize-handle rh-s" data-dir="s"></div>
                    <div class="resize-handle rh-e" data-dir="e"></div>
                    <div class="resize-handle rh-w" data-dir="w"></div>
                    <div class="resize-handle rh-nw" data-dir="nw"></div>
                    <div class="resize-handle rh-ne" data-dir="ne"></div>
                    <div class="resize-handle rh-sw" data-dir="sw"></div>
                    <div class="resize-handle rh-se" data-dir="se"></div>
                `;

                winElem.querySelector('.window-title span').textContent = state.title;
                const bodyContainer = winElem.querySelector('.window-body');
                if (config.contentRenderFn) {
                    config.contentRenderFn(bodyContainer, state);
                }

                this.desktop.appendChild(winElem);
                this.windows.set(id, state);

                this.applyTransformGeometry(state);
                this.setupInteractions(state);
                if (state.isMaximized) winElem.classList.add('maximized');
                if (state.isMinimized) winElem.classList.add('minimized');
                if (state.zIndex) winElem.style.zIndex = String(state.zIndex);
                if (state.isPip) {
                    state.isPip = false;
                    requestAnimationFrame(() => this.enterPipMode(id));
                }

                requestAnimationFrame(() => {
                    winElem.classList.add('visible');
                    if (!state.isPip && !state.isMinimized) this.focusWindow(id);
                    window.homescreenCreateIcons();
                });

                this.updateTaskbar();
                return state;
            }

            applyTransformGeometry(state) {
                const { elem, x, y, w, h } = state;
                elem.style.setProperty('--win-x', `${x}px`);
                elem.style.setProperty('--win-y', `${y}px`);
                elem.style.width = `${w}px`;
                elem.style.height = `${h}px`;
                if (elem.classList.contains('visible')) {
                    elem.style.transform = `translate3d(${x}px, ${y}px, 0) scale(1) translateY(0)`;
                }
            }

            focusWindow(id) {
                if (!this.windows.has(id)) return;

                this.activeWindowId = id;
                let highestZ = this.baseZIndex;

                this.windows.forEach((win) => {
                    const z = parseInt(win.elem.style.zIndex || this.baseZIndex, 10);
                    if (z > highestZ && z < this.pipZIndex) highestZ = z;
                    
                    win.elem.classList.remove('active-window');
                    win.elem.classList.add('inactive-window');
                });

                const activeState = this.windows.get(id);
                activeState.elem.style.zIndex = highestZ + 1;
                activeState.elem.classList.remove('inactive-window');
                activeState.elem.classList.add('active-window');

                if (activeState.isMinimized) {
                    this.restoreWindow(id);
                }

                if (activeState.isPip) {
                    this.exitPipMode(id);
                }

                this.updateTaskbar();
                this.saveSessionDebounced();
            }

            setupInteractions(state) {
                const { elem, id } = state;
                const header = elem.querySelector('.window-header');

                elem.addEventListener('pointerdown', () => this.focusWindow(id));

                // Titlebar Pointer Drag Engine
                let isDragging = false;
                let dragStart = { x: 0, y: 0 };
                let initialPos = { x: 0, y: 0 };
                let dragRafId = null;

                const onDragPointerDown = (e) => {
                    if (e.target.closest('.win-btn') || state.isMaximized) return;
                    
                    isDragging = true;
                    elem.classList.add('dragging');
                    dragStart = { x: e.clientX, y: e.clientY };
                    initialPos = { x: state.x, y: state.y };
                    
                    header.setPointerCapture(e.pointerId);
                    header.addEventListener('pointermove', onDragPointerMove);
                    header.addEventListener('pointerup', onDragPointerUp);
                    header.addEventListener('pointercancel', onDragPointerUp);
                };

                const onDragPointerMove = (e) => {
                    if (!isDragging) return;
                    const dx = e.clientX - dragStart.x;
                    const dy = e.clientY - dragStart.y;

                    if (dragRafId) cancelAnimationFrame(dragRafId);

                    dragRafId = requestAnimationFrame(() => {
                        const maxX = window.innerWidth - 40;
                        const maxY = window.innerHeight - 60;
                        state.x = Math.max(-state.w + 60, Math.min(initialPos.x + dx, maxX));
                        state.y = Math.max(0, Math.min(initialPos.y + dy, maxY));
                        this.applyTransformGeometry(state);
                    });
                };

                const onDragPointerUp = (e) => {
                    isDragging = false;
                    elem.classList.remove('dragging');
                    try {
                        header.releasePointerCapture(e.pointerId);
                    } catch (_) {}
                    header.removeEventListener('pointermove', onDragPointerMove);
                    header.removeEventListener('pointerup', onDragPointerUp);
                    header.removeEventListener('pointercancel', onDragPointerUp);
                    this.saveSessionDebounced();
                };

                header.addEventListener('pointerdown', onDragPointerDown);

                // 8-Direction Handle Resize Engine
                const handles = elem.querySelectorAll('.resize-handle');
                handles.forEach(handle => {
                    handle.addEventListener('pointerdown', (e) => {
                        if (state.isMaximized) return;
                        e.stopPropagation();
                        e.preventDefault();

                        const dir = handle.dataset.dir;
                        let isResizing = true;
                        elem.classList.add('resizing');

                        const startX = e.clientX;
                        const startY = e.clientY;
                        const startW = state.w;
                        const startH = state.h;
                        const startPosX = state.x;
                        const startPosY = state.y;
                        let resizeRafId = null;

                        handle.setPointerCapture(e.pointerId);

                        const onResizeMove = (re) => {
                            if (!isResizing) return;
                            const dx = re.clientX - startX;
                            const dy = re.clientY - startY;

                            if (resizeRafId) cancelAnimationFrame(resizeRafId);

                            resizeRafId = requestAnimationFrame(() => {
                                let newW = startW;
                                let newH = startH;
                                let newX = startPosX;
                                let newY = startPosY;

                                // East & West calculation
                                if (dir.includes('e')) {
                                    newW = Math.max(state.minW, startW + dx);
                                } else if (dir.includes('w')) {
                                    const possibleW = startW - dx;
                                    if (possibleW >= state.minW) {
                                        newW = possibleW;
                                        newX = startPosX + dx;
                                    } else {
                                        newW = state.minW;
                                        newX = startPosX + (startW - state.minW);
                                    }
                                }

                                // South & North calculation
                                if (dir.includes('s')) {
                                    newH = Math.max(state.minH, startH + dy);
                                } else if (dir.includes('n')) {
                                    const possibleH = startH - dy;
                                    if (possibleH >= state.minH) {
                                        newH = possibleH;
                                        newY = startPosY + dy;
                                    } else {
                                        newH = state.minH;
                                        newY = startPosY + (startH - state.minH);
                                    }
                                }

                                state.w = newW;
                                state.h = newH;
                                state.x = newX;
                                state.y = newY;
                                this.applyTransformGeometry(state);
                            });
                        };

                        const onResizeUp = (re) => {
                            isResizing = false;
                            elem.classList.remove('resizing');
                            try {
                                handle.releasePointerCapture(re.pointerId);
                            } catch (_) {}
                            handle.removeEventListener('pointermove', onResizeMove);
                            handle.removeEventListener('pointerup', onResizeUp);
                            handle.removeEventListener('pointercancel', onResizeUp);
                            this.saveSessionDebounced();
                        };

                        handle.addEventListener('pointermove', onResizeMove);
                        handle.addEventListener('pointerup', onResizeUp);
                        handle.addEventListener('pointercancel', onResizeUp);
                    });
                });

                // Window Control Event Listeners
                const pipBtn = elem.querySelector('.pip-btn');
                if (pipBtn) {
                    pipBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        this.enterPipMode(id);
                    });
                }

                elem.querySelector('.min-btn').addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.minimizeWindow(id);
                });

                elem.querySelector('.max-btn').addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.toggleMaximizeWindow(id);
                });

                elem.querySelector('.close-btn').addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.closeWindow(id);
                });
            }

            enterPipMode(id) {
                const state = this.windows.get(id);
                if (!state || !state.supportsPip || state.isPip) return;

                state.isPip = true;
                state.elem.style.display = 'none'; // Hide main full window

                // Create PiP Bubble Widget
                const bubElem = document.createElement('div');
                bubElem.className = 'pip-bubble';
                bubElem.id = `pip_${id}`;

                const initialX = Number.isFinite(state.bubX) ? state.bubX : Math.min(state.x + 20, window.innerWidth - 160);
                const initialY = Number.isFinite(state.bubY) ? state.bubY : Math.max(20, state.y - 10);

                state.bubX = initialX;
                state.bubY = initialY;

                bubElem.style.setProperty('--bub-x', `${initialX}px`);
                bubElem.style.setProperty('--bub-y', `${initialY}px`);

                bubElem.innerHTML = `
                    <div class="pip-bubble-icon">
                        <i data-lucide="${state.icon}" size="15"></i>
                    </div>
                    <div class="pip-bubble-label" id="pip_label_${id}"></div>
                    <div class="pip-bubble-actions">
                        <button class="pip-btn-action expand" title="Restaurar Ventana"><i data-lucide="maximize-2" size="11"></i></button>
                        <button class="pip-btn-action close" title="Cerrar"><i data-lucide="x" size="11"></i></button>
                    </div>
                `;
                bubElem.querySelector('.pip-bubble-label').textContent = state.toolData.pipLabel || '--:--';

                this.desktop.appendChild(bubElem);
                this.bubbles.set(id, bubElem);

                // Setup Bubble Dragging Physics
                let isBubDragging = false;
                let bubStart = { x: 0, y: 0 };
                let bubPos = { x: initialX, y: initialY };
                let bubRafId = null;

                const onBubPointerDown = (e) => {
                    if (e.target.closest('.pip-btn-action')) return;
                    isBubDragging = true;
                    bubElem.classList.add('dragging');
                    bubStart = { x: e.clientX, y: e.clientY };
                    bubPos = { x: state.bubX, y: state.bubY };

                    bubElem.setPointerCapture(e.pointerId);
                    bubElem.addEventListener('pointermove', onBubPointerMove);
                    bubElem.addEventListener('pointerup', onBubPointerUp);
                    bubElem.addEventListener('pointercancel', onBubPointerUp);
                };

                const onBubPointerMove = (e) => {
                    if (!isBubDragging) return;
                    const dx = e.clientX - bubStart.x;
                    const dy = e.clientY - bubStart.y;

                    if (bubRafId) cancelAnimationFrame(bubRafId);

                    bubRafId = requestAnimationFrame(() => {
                        const maxX = window.innerWidth - bubElem.offsetWidth - 10;
                        const maxY = window.innerHeight - bubElem.offsetHeight - 70;
                        state.bubX = Math.max(10, Math.min(bubPos.x + dx, maxX));
                        state.bubY = Math.max(10, Math.min(bubPos.y + dy, maxY));

                        bubElem.style.setProperty('--bub-x', `${state.bubX}px`);
                        bubElem.style.setProperty('--bub-y', `${state.bubY}px`);
                    });
                };

                const onBubPointerUp = (e) => {
                    isBubDragging = false;
                    bubElem.classList.remove('dragging');
                    try {
                        bubElem.releasePointerCapture(e.pointerId);
                    } catch (_) {}
                    bubElem.removeEventListener('pointermove', onBubPointerMove);
                    bubElem.removeEventListener('pointerup', onBubPointerUp);
                    bubElem.removeEventListener('pointercancel', onBubPointerUp);
                    this.saveSessionDebounced();
                };

                bubElem.addEventListener('pointerdown', onBubPointerDown);

                bubElem.querySelector('.pip-btn-action.expand').addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.exitPipMode(id);
                });

                bubElem.querySelector('.pip-btn-action.close').addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.closeWindow(id);
                });

                requestAnimationFrame(() => {
                    bubElem.classList.add('visible');
                    window.homescreenCreateIcons();
                });

                this.updateTaskbar();
                this.saveSession();
            }

            exitPipMode(id) {
                const state = this.windows.get(id);
                if (!state || !state.isPip) return;

                const bubElem = this.bubbles.get(id);
                if (bubElem) {
                    bubElem.classList.remove('visible');
                    setTimeout(() => bubElem.remove(), 180);
                    this.bubbles.delete(id);
                }

                state.isPip = false;
                state.elem.style.display = 'flex';
                this.focusWindow(id);
                this.updateTaskbar();
                this.saveSession();
            }

            updatePipLabel(id, text) {
                const state = this.windows.get(id);
                if (state) state.toolData.pipLabel = text;
                const labelElem = this.desktop.getRootNode().getElementById(`pip_label_${id}`);
                if (labelElem) {
                    labelElem.textContent = text;
                }
            }

            minimizeWindow(id) {
                const state = this.windows.get(id);
                if (!state) return;

                if (state.isPip) {
                    this.exitPipMode(id);
                }

                state.isMinimized = true;
                state.elem.classList.add('minimized');

                const remaining = Array.from(this.windows.values())
                    .filter(w => !w.isMinimized && !w.isPip && w.id !== id);

                if (remaining.length > 0) {
                    this.focusWindow(remaining[remaining.length - 1].id);
                } else {
                    this.activeWindowId = null;
                }

                this.updateTaskbar();
                this.saveSession();
            }

            restoreWindow(id) {
                const state = this.windows.get(id);
                if (!state) return;

                if (state.isPip) {
                    this.exitPipMode(id);
                    return;
                }

                state.isMinimized = false;
                state.elem.classList.remove('minimized');
                this.updateTaskbar();
                this.saveSession();
            }

            toggleMaximizeWindow(id) {
                const state = this.windows.get(id);
                if (!state) return;

                const maxBtnIcon = state.elem.querySelector('.max-btn i');

                if (!state.isMaximized) {
                    state.prevRect = { x: state.x, y: state.y, w: state.w, h: state.h };
                    state.isMaximized = true;
                    state.x = 0;
                    state.y = 0;
                    state.w = window.innerWidth;
                    state.h = window.innerHeight;
                    state.elem.classList.add('maximized');
                    if (maxBtnIcon) maxBtnIcon.setAttribute('data-lucide', 'minimize-2');
                } else {
                    state.isMaximized = false;
                    state.elem.classList.remove('maximized');
                    if (state.prevRect) {
                        state.x = state.prevRect.x;
                        state.y = state.prevRect.y;
                        state.w = state.prevRect.w;
                        state.h = state.prevRect.h;
                    }
                    if (maxBtnIcon) maxBtnIcon.setAttribute('data-lucide', 'maximize-2');
                }
                this.applyTransformGeometry(state);
                window.homescreenCreateIcons();
                this.saveSession();
            }

            closeWindow(id) {
                const state = this.windows.get(id);
                if (!state) return;

                state.isClosing = true;
                window.dispatchEvent(new CustomEvent('homescreen:window-closed', { detail: { id } }));

                // Stop tool interval if running
                if (state.toolData && state.toolData.stopFn) {
                    state.toolData.stopFn();
                }

                if (state.isPip) {
                    const bubElem = this.bubbles.get(id);
                    if (bubElem) bubElem.remove();
                    this.bubbles.delete(id);
                }

                state.elem.classList.add('closing');
                setTimeout(() => {
                    state.elem.remove();
                    this.windows.delete(id);
                    if (this.activeWindowId === id) {
                        this.activeWindowId = null;
                    }
                    this.updateTaskbar();
                    this.saveSession();
                }, 140);
            }

            serializeSession() {
                return Array.from(this.windows.values()).filter(state => !state.isClosing).map(state => {
                    const toolData = {};
                    Object.entries(state.toolData || {}).forEach(([key, value]) => {
                        if (key === 'stopFn') return;
                        if (typeof value === 'function') return;
                        if (value !== undefined && value !== null && typeof value !== 'object') toolData[key] = value;
                        else if (value && typeof value === 'object') {
                            try { JSON.stringify(value); toolData[key] = value; } catch (_) {}
                        }
                    });
                    return {
                        id: state.id,
                        toolType: state.toolType || '',
                        documentId: state.documentId || null,
                        x: state.x,
                        y: state.y,
                        w: state.w,
                        h: state.h,
                        isMinimized: state.isMinimized,
                        isMaximized: state.isMaximized,
                        isPip: state.isPip,
                        prevRect: state.prevRect,
                        zIndex: parseInt(state.elem.style.zIndex || '0', 10) || state.zIndex || null,
                        bubX: state.bubX,
                        bubY: state.bubY,
                        toolData
                    };
                });
            }

            saveSession() {
                if (!window.HomescreenWorkspace) return;
                const windows = this.serializeSession();
                window.HomescreenWorkspace.putSession(windows).catch(error => {
                    console.error('No se pudo guardar la sesión del Workspace.', error);
                });
            }

            saveSessionDebounced() {
                window.clearTimeout(this.sessionSaveTimer);
                this.sessionSaveTimer = window.setTimeout(() => this.saveSession(), 400);
            }

            handleViewportResize() {
                this.windows.forEach(state => {
                    if (state.isMaximized) {
                        state.w = window.innerWidth;
                        state.h = window.innerHeight;
                        this.applyTransformGeometry(state);
                        return;
                    }
                    let changed = false;
                    if (state.x + state.w > window.innerWidth) {
                        state.x = Math.max(10, window.innerWidth - state.w - 10);
                        changed = true;
                    }
                    if (state.y + state.h > window.innerHeight) {
                        state.y = Math.max(10, window.innerHeight - state.h - 70);
                        changed = true;
                    }
                    if (changed) this.applyTransformGeometry(state);
                });
                this.saveSessionDebounced();
            }

            setWindowTitle(id, title) {
                const state = this.windows.get(id);
                if (!state || typeof title !== 'string' || !title.trim() || title.length > 80) return false;
                state.title = title.trim();
                state.elem.querySelector('.window-title span').textContent = state.title;
                this.updateTaskbar();
                return true;
            }

            setWindowSize(id, width, height) {
                const state = this.windows.get(id);
                if (!state || state.isMaximized || !Number.isFinite(width) || !Number.isFinite(height)) return false;
                const maxWidth = Math.max(state.minW, Math.min(1200, window.innerWidth - 24));
                const maxHeight = Math.max(state.minH, Math.min(1000, window.innerHeight - 24));
                state.w = Math.max(state.minW, Math.min(maxWidth, Math.round(width)));
                state.h = Math.max(state.minH, Math.min(maxHeight, Math.round(height)));
                this.applyTransformGeometry(state);
                return true;
            }

            updateTaskbar() {
                window.dispatchEvent(new CustomEvent('homescreen:windows-change', {
                    detail: { windows: Array.from(this.windows.values(), state => ({
                        id: state.id, title: state.title, icon: state.icon,
                        isMinimized: state.isMinimized, isPip: state.isPip, isMaximized: state.isMaximized
                    })), activeWindowId: this.activeWindowId }
                }));
                return;
            }
        }

        const wm = new WindowManager(window.homescreenDesktop);
        window.homescreenWindowManager = wm;

        function notifyWorkspace(message) {
            window.dispatchEvent(new CustomEvent('homescreen:tool-notify', { detail: { message } }));
        }

        const appLauncher = {
            openNote: async () => {
                if (!window.HomescreenWorkspace) throw new Error('El Workspace todavía no está disponible.');
                const openNotes = Array.from(wm.windows.values()).filter(state => state.toolType === 'note');
                if (!openNotes.length) {
                    const documents = await window.HomescreenWorkspace.getAllDocuments();
                    const latest = documents.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))[0];
                    if (latest) return appLauncher.openDocumentNote(latest.id);
                }
                const document = await window.HomescreenWorkspace.createDocument('Nota nueva');
                return appLauncher.openDocumentNote(document.id);
            },

            openDocumentNote: async (documentId, restoreConfig) => {
                if (!window.HomescreenWorkspace) throw new Error('El Workspace todavía no está disponible.');
                const noteDocument = await window.HomescreenWorkspace.getDocument(documentId);
                if (!noteDocument) throw new Error('El documento ya no existe.');
                const existing = Array.from(wm.windows.values()).find(state => state.toolType === 'note' && state.documentId === documentId);
                if (existing) {
                    wm.restoreWindow(existing.id);
                    wm.focusWindow(existing.id);
                    return existing;
                }
                const config = {
                    stableId: restoreConfig?.id || `docwin_${documentId}`,
                    title: noteDocument.name,
                    icon: 'file-text',
                    toolType: 'note',
                    documentId,
                    width: restoreConfig?.w || 360,
                    height: restoreConfig?.h || 300,
                    x: restoreConfig?.x,
                    y: restoreConfig?.y,
                    w: restoreConfig?.w,
                    h: restoreConfig?.h,
                    isMinimized: restoreConfig?.isMinimized,
                    isMaximized: restoreConfig?.isMaximized,
                    isPip: restoreConfig?.isPip,
                    prevRect: restoreConfig?.prevRect,
                    zIndex: restoreConfig?.zIndex,
                    initialToolData: restoreConfig?.toolData || {},
                    contentRenderFn: (container, winState) => {
                        container.className = 'note-window-content';
                        const toolbar = globalThis.document.createElement('div');
                        toolbar.className = 'note-document-toolbar';
                        const select = globalThis.document.createElement('select');
                        select.className = 'note-document-select';
                        select.setAttribute('aria-label', 'Abrir una nota anterior');
                        const refreshSelect = async () => {
                            try {
                                const documents = await window.HomescreenWorkspace.getAllDocuments();
                                documents.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
                                const options = [new Option('Notas anteriores...', '')];
                                documents.forEach(item => options.push(new Option(item.name, item.id)));
                                select.replaceChildren(...options);
                                select.value = noteDocument.id;
                            } catch (error) {
                                console.error('No se pudieron cargar las notas.', error);
                            }
                        };
                        select.addEventListener('change', () => {
                            if (!select.value) return;
                            appLauncher.openDocumentNote(select.value).catch(error => notifyWorkspace(error.message));
                            refreshSelect();
                        });
                        const newButton = globalThis.document.createElement('button');
                        newButton.type = 'button';
                        newButton.className = 'note-document-new';
                        newButton.setAttribute('aria-label', 'Crear nota nueva');
                        const plus = globalThis.document.createElement('i');
                        plus.setAttribute('data-lucide', 'plus');
                        plus.setAttribute('size', '13');
                        newButton.appendChild(plus);
                        newButton.addEventListener('click', () => appLauncher.openNote().catch(error => notifyWorkspace(error.message)));
                        toolbar.append(select, newButton);
                        const textarea = globalThis.document.createElement('textarea');
                        textarea.className = 'note-editor';
                        textarea.placeholder = 'Escribe tus notas aquí...';
                        textarea.value = noteDocument.content;
                        let saveTimer = null;
                        textarea.addEventListener('input', () => {
                            window.clearTimeout(saveTimer);
                            saveTimer = window.setTimeout(async () => {
                                try {
                                    const latest = await window.HomescreenWorkspace.getDocument(documentId);
                                    if (!latest) return;
                                    await window.HomescreenWorkspace.putDocument({
                                        ...latest,
                                        name: winState.title,
                                        content: textarea.value
                                    });
                                    window.dispatchEvent(new CustomEvent('homescreen:workspace-change'));
                                } catch (error) {
                                    console.error('No se pudo guardar la nota.', error);
                                }
                            }, 400);
                        });
                        container.append(toolbar, textarea);
                        refreshSelect();
                    }
                };
                return wm.createWindow(config);
            },

            openCalc: (restoreConfig) => {
                wm.createWindow({
                    stableId: restoreConfig?.id || `calc_${Date.now().toString(36)}`,
                    title: 'Calculadora',
                    icon: 'calculator',
                    toolType: 'calculator',
                    width: restoreConfig?.w || 280,
                    height: restoreConfig?.h || 360,
                    x: restoreConfig?.x,
                    y: restoreConfig?.y,
                    w: restoreConfig?.w,
                    h: restoreConfig?.h,
                    isMinimized: restoreConfig?.isMinimized,
                    isMaximized: restoreConfig?.isMaximized,
                    isPip: restoreConfig?.isPip,
                    prevRect: restoreConfig?.prevRect,
                    zIndex: restoreConfig?.zIndex,
                    minW: 240,
                    minH: 320,
                    contentRenderFn: (container) => {
                        container.innerHTML = `
                            <div class="calc-container">
                                <div class="calc-display">0</div>
                                <div class="calc-grid">
                                    <button class="calc-btn danger" onclick="calcEngine.clear(this)">C</button>
                                    <button class="calc-btn op" onclick="calcEngine.press('/', this)">÷</button>
                                    <button class="calc-btn op" onclick="calcEngine.press('*', this)">×</button>
                                    <button class="calc-btn danger" onclick="calcEngine.backspace(this)">⌫</button>
                                    
                                    <button class="calc-btn" onclick="calcEngine.press('7', this)">7</button>
                                    <button class="calc-btn" onclick="calcEngine.press('8', this)">8</button>
                                    <button class="calc-btn" onclick="calcEngine.press('9', this)">9</button>
                                    <button class="calc-btn op" onclick="calcEngine.press('-', this)">−</button>
                                    
                                    <button class="calc-btn" onclick="calcEngine.press('4', this)">4</button>
                                    <button class="calc-btn" onclick="calcEngine.press('5', this)">5</button>
                                    <button class="calc-btn" onclick="calcEngine.press('6', this)">6</button>
                                    <button class="calc-btn op" onclick="calcEngine.press('+', this)">+</button>
                                    
                                    <button class="calc-btn" onclick="calcEngine.press('1', this)">1</button>
                                    <button class="calc-btn" onclick="calcEngine.press('2', this)">2</button>
                                    <button class="calc-btn" onclick="calcEngine.press('3', this)">3</button>
                                    <button class="calc-btn eq" style="grid-row: span 2; height: 100%;" onclick="calcEngine.eval(this)">=</button>
                                    
                                    <button class="calc-btn" style="grid-column: span 2;" onclick="calcEngine.press('0', this)">0</button>
                                    <button class="calc-btn" onclick="calcEngine.press('.', this)">.</button>
                                </div>
                            </div>
                        `;
                    }
                });
            },

            openTasks: async () => {
                const list = await window.HomescreenWorkspace.ensureDefaultTaskList();
                return appLauncher.openTaskList(list.id);
            },

            openTaskList: async (listId, restoreConfig) => {
                const list = await window.HomescreenWorkspace.getTaskList(listId);
                if (!list) throw new Error('La lista ya no existe.');
                const existing = Array.from(wm.windows.values()).find(state => state.toolType === 'tasks' && state.documentId === listId);
                if (existing) {
                    wm.restoreWindow(existing.id);
                    wm.focusWindow(existing.id);
                    return existing;
                }
                return wm.createWindow({
                    stableId: restoreConfig?.id || `taskwin_${listId}`,
                    title: list.name,
                    icon: 'check-square',
                    toolType: 'tasks',
                    documentId: listId,
                    width: restoreConfig?.w || 340,
                    height: restoreConfig?.h || 380,
                    x: restoreConfig?.x,
                    y: restoreConfig?.y,
                    w: restoreConfig?.w,
                    h: restoreConfig?.h,
                    isMinimized: restoreConfig?.isMinimized,
                    isMaximized: restoreConfig?.isMaximized,
                    isPip: restoreConfig?.isPip,
                    prevRect: restoreConfig?.prevRect,
                    zIndex: restoreConfig?.zIndex,
                    initialToolData: restoreConfig?.toolData || {},
                    contentRenderFn: (container, winState) => {
                        let tasks = Array.isArray(list.tasks) ? list.tasks.slice() : [];

                        const save = async () => {
                            try {
                                const latest = await window.HomescreenWorkspace.getTaskList(listId);
                                await window.HomescreenWorkspace.putTaskList({
                                    ...latest,
                                    name: winState.title,
                                    tasks
                                });
                                window.dispatchEvent(new CustomEvent('homescreen:workspace-change'));
                            } catch (error) {
                                console.error('No se pudo guardar la lista de tareas.', error);
                            }
                        };

                        const renderList = () => {
                            const listEl = container.querySelector('.task-list');
                            if (!listEl) return;
                            listEl.replaceChildren();
                            tasks.forEach(task => {
                                const row = document.createElement('div');
                                row.className = 'task-row';
                                const left = document.createElement('div');
                                left.className = 'task-left';
                                const checkbox = document.createElement('button');
                                checkbox.type = 'button';
                                checkbox.className = `task-checkbox${task.done ? ' done' : ''}`;
                                checkbox.setAttribute('aria-label', task.done ? 'Marcar como pendiente' : 'Marcar como hecha');
                                checkbox.addEventListener('click', () => {
                                    task.done = !task.done;
                                    renderList();
                                    save();
                                });
                                if (task.done) {
                                    const check = document.createElement('i');
                                    check.setAttribute('data-lucide', 'check');
                                    check.setAttribute('size', '11');
                                    checkbox.appendChild(check);
                                }
                                const text = document.createElement('span');
                                text.className = `task-text${task.done ? ' done' : ''}`;
                                text.textContent = task.text;
                                left.append(checkbox, text);
                                const remove = document.createElement('button');
                                remove.type = 'button';
                                remove.className = 'task-del-btn';
                                remove.setAttribute('aria-label', 'Eliminar tarea');
                                remove.appendChild(document.createElement('i'));
                                remove.firstElementChild.setAttribute('data-lucide', 'trash-2');
                                remove.firstElementChild.setAttribute('size', '13');
                                remove.addEventListener('click', () => {
                                    tasks = tasks.filter(item => item.id !== task.id);
                                    renderList();
                                    save();
                                });
                                row.append(left, remove);
                                listEl.appendChild(row);
                            });
                            window.homescreenCreateIcons();
                        };

                        const shell = document.createElement('div');
                        shell.className = 'task-container';
                        const inputBar = document.createElement('div');
                        inputBar.className = 'task-input-bar';
                        const input = document.createElement('input');
                        input.type = 'text';
                        input.className = 'task-input';
                        input.placeholder = 'Nueva tarea...';
                        const add = document.createElement('button');
                        add.type = 'button';
                        add.className = 'task-add-btn';
                        add.setAttribute('aria-label', 'Añadir tarea');
                        const plus = document.createElement('i');
                        plus.setAttribute('data-lucide', 'plus');
                        plus.setAttribute('size', '15');
                        add.appendChild(plus);
                        const addTask = () => {
                            const text = input.value.trim();
                            if (!text) return;
                            tasks.push({ id: window.HomescreenWorkspace.uid('task'), text, done: false, createdAt: new Date().toISOString() });
                            input.value = '';
                            renderList();
                            save();
                        };
                        input.addEventListener('keydown', event => {
                            if (event.key === 'Enter') addTask();
                        });
                        add.addEventListener('click', addTask);
                        inputBar.append(input, add);
                        const taskList = document.createElement('div');
                        taskList.className = 'task-list';
                        shell.append(inputBar, taskList);
                        container.appendChild(shell);
                        renderList();
                    }
                });
            },

            openPomodoro: (restoreConfig) => {
                wm.createWindow({
                    stableId: restoreConfig?.id,
                    title: 'Pomodoro',
                    icon: 'timer',
                    toolType: 'pomodoro',
                    width: 320,
                    height: 260,
                    x: restoreConfig?.x,
                    y: restoreConfig?.y,
                    w: restoreConfig?.w,
                    h: restoreConfig?.h,
                    isMinimized: restoreConfig?.isMinimized,
                    isMaximized: restoreConfig?.isMaximized,
                    isPip: restoreConfig?.isPip,
                    prevRect: restoreConfig?.prevRect,
                    zIndex: restoreConfig?.zIndex,
                    supportsPip: true,
                    initialToolData: restoreConfig?.toolData || {},
                    contentRenderFn: (container, winState) => {
                        const totalSecs = 25 * 60;
                        let remainingSecs = Number.isFinite(winState.toolData.remainingSecs) ? winState.toolData.remainingSecs : totalSecs;
                        let isRunning = !!winState.toolData.isRunning;
                        let lastTimestamp = null;
                        let timerInterval = null;
                        if (isRunning && Number.isFinite(winState.toolData.runningSince)) {
                            remainingSecs = Math.max(0, remainingSecs - ((Date.now() - winState.toolData.runningSince) / 1000));
                        }

                        const formatTime = (secs) => {
                            const m = Math.floor(secs / 60).toString().padStart(2, '0');
                            const s = Math.floor(secs % 60).toString().padStart(2, '0');
                            return `${m}:${s}`;
                        };

                        container.innerHTML = `
                            <div class="timer-container">
                                <div class="timer-display" id="pomo_disp_${winState.id}">${formatTime(remainingSecs)}</div>
                                <div class="timer-controls">
                                    <button class="timer-btn primary" id="pomo_start_${winState.id}">
                                        <i data-lucide="play" size="14"></i> <span>Iniciar</span>
                                    </button>
                                    <button class="timer-btn" id="pomo_reset_${winState.id}">
                                        <i data-lucide="rotate-ccw" size="14"></i> <span>Reiniciar</span>
                                    </button>
                                </div>
                            </div>
                        `;

                        const updateUI = () => {
                            const formatted = formatTime(remainingSecs);
                            const disp = container.querySelector(`#pomo_disp_${winState.id}`);
                            if (disp) disp.innerText = formatted;
                            wm.updatePipLabel(winState.id, formatted);
                        };

                        const tick = () => {
                            if (!isRunning) return;
                            const now = Date.now();
                            const elapsed = (now - lastTimestamp) / 1000;
                            lastTimestamp = now;

                            remainingSecs = Math.max(0, remainingSecs - elapsed);
                            updateUI();
                            winState.toolData.remainingSecs = remainingSecs;
                            winState.toolData.isRunning = isRunning;
                            winState.toolData.runningSince = Date.now();
                            wm.saveSessionDebounced();

                            if (remainingSecs <= 0) {
                                isRunning = false;
                                clearInterval(timerInterval);
                                const disp = container.querySelector(`#pomo_disp_${winState.id}`);
                                if (disp) disp.classList.add('error-shake');
                            }
                        };

                        const toggleStart = () => {
                            isRunning = !isRunning;
                            const startBtn = container.querySelector(`#pomo_start_${winState.id}`);
                            if (isRunning) {
                                lastTimestamp = Date.now();
                                timerInterval = setInterval(tick, 200);
                                winState.toolData.runningSince = lastTimestamp;
                                if (startBtn) startBtn.innerHTML = '<i data-lucide="pause" size="14"></i> <span>Pausar</span>';
                            } else {
                                clearInterval(timerInterval);
                                winState.toolData.runningSince = null;
                                if (startBtn) startBtn.innerHTML = '<i data-lucide="play" size="14"></i> <span>Iniciar</span>';
                            }
                            winState.toolData.remainingSecs = remainingSecs;
                            winState.toolData.isRunning = isRunning;
                            wm.saveSession();
                            window.homescreenCreateIcons();
                        };

                        const reset = () => {
                            isRunning = false;
                            clearInterval(timerInterval);
                            remainingSecs = totalSecs;
                            winState.toolData.remainingSecs = remainingSecs;
                            winState.toolData.isRunning = false;
                            winState.toolData.runningSince = null;
                            const startBtn = container.querySelector(`#pomo_start_${winState.id}`);
                            if (startBtn) startBtn.innerHTML = '<i data-lucide="play" size="14"></i> <span>Iniciar</span>';
                            updateUI();
                            window.homescreenCreateIcons();
                            wm.saveSession();
                        };

                        container.querySelector(`#pomo_start_${winState.id}`).addEventListener('click', toggleStart);
                        container.querySelector(`#pomo_reset_${winState.id}`).addEventListener('click', reset);

                        winState.toolData.stopFn = () => clearInterval(timerInterval);
                        updateUI();
                        if (isRunning) {
                            lastTimestamp = Date.now();
                            timerInterval = setInterval(tick, 200);
                            const startBtn = container.querySelector(`#pomo_start_${winState.id}`);
                            if (startBtn) startBtn.innerHTML = '<i data-lucide="pause" size="14"></i> <span>Pausar</span>';
                        }
                    }
                });
            },

            openStopwatch: (restoreConfig) => {
                wm.createWindow({
                    stableId: restoreConfig?.id,
                    title: 'Cronómetro',
                    icon: 'watch',
                    toolType: 'stopwatch',
                    width: 320,
                    height: 260,
                    x: restoreConfig?.x,
                    y: restoreConfig?.y,
                    w: restoreConfig?.w,
                    h: restoreConfig?.h,
                    isMinimized: restoreConfig?.isMinimized,
                    isMaximized: restoreConfig?.isMaximized,
                    isPip: restoreConfig?.isPip,
                    prevRect: restoreConfig?.prevRect,
                    zIndex: restoreConfig?.zIndex,
                    supportsPip: true,
                    initialToolData: restoreConfig?.toolData || {},
                    contentRenderFn: (container, winState) => {
                        let elapsedMs = Number.isFinite(winState.toolData.elapsedMs) ? winState.toolData.elapsedMs : 0;
                        let isRunning = !!winState.toolData.isRunning;
                        let startTime = null;
                        let timerInterval = null;
                        if (isRunning && Number.isFinite(winState.toolData.runningSince)) {
                            elapsedMs += Date.now() - winState.toolData.runningSince;
                        }

                        const formatTime = (ms) => {
                            const totalSecs = Math.floor(ms / 1000);
                            const m = Math.floor(totalSecs / 60).toString().padStart(2, '0');
                            const s = (totalSecs % 60).toString().padStart(2, '0');
                            const tenths = Math.floor((ms % 1000) / 100);
                            return `${m}:${s}.${tenths}`;
                        };

                        container.innerHTML = `
                            <div class="timer-container">
                                <div class="timer-display" id="sw_disp_${winState.id}">${formatTime(0)}</div>
                                <div class="timer-controls">
                                    <button class="timer-btn primary" id="sw_start_${winState.id}">
                                        <i data-lucide="play" size="14"></i> <span>Iniciar</span>
                                    </button>
                                    <button class="timer-btn" id="sw_reset_${winState.id}">
                                        <i data-lucide="rotate-ccw" size="14"></i> <span>Reiniciar</span>
                                    </button>
                                </div>
                            </div>
                        `;

                        const updateUI = () => {
                            const formatted = formatTime(elapsedMs);
                            const disp = container.querySelector(`#sw_disp_${winState.id}`);
                            if (disp) disp.innerText = formatted;
                            wm.updatePipLabel(winState.id, formatted);
                        };

                        const tick = () => {
                            if (!isRunning) return;
                            const now = Date.now();
                            elapsedMs += (now - startTime);
                            startTime = now;
                            updateUI();
                            winState.toolData.elapsedMs = elapsedMs;
                            winState.toolData.isRunning = isRunning;
                            winState.toolData.runningSince = startTime;
                            wm.saveSessionDebounced();
                        };

                        const toggleStart = () => {
                            isRunning = !isRunning;
                            const startBtn = container.querySelector(`#sw_start_${winState.id}`);
                            if (isRunning) {
                                startTime = Date.now();
                                timerInterval = setInterval(tick, 80);
                                winState.toolData.runningSince = startTime;
                                if (startBtn) startBtn.innerHTML = '<i data-lucide="pause" size="14"></i> <span>Pausar</span>';
                            } else {
                                clearInterval(timerInterval);
                                winState.toolData.runningSince = null;
                                if (startBtn) startBtn.innerHTML = '<i data-lucide="play" size="14"></i> <span>Iniciar</span>';
                            }
                            winState.toolData.elapsedMs = elapsedMs;
                            winState.toolData.isRunning = isRunning;
                            wm.saveSession();
                            window.homescreenCreateIcons();
                        };

                        const reset = () => {
                            isRunning = false;
                            clearInterval(timerInterval);
                            elapsedMs = 0;
                            winState.toolData.elapsedMs = 0;
                            winState.toolData.isRunning = false;
                            winState.toolData.runningSince = null;
                            const startBtn = container.querySelector(`#sw_start_${winState.id}`);
                            if (startBtn) startBtn.innerHTML = '<i data-lucide="play" size="14"></i> <span>Iniciar</span>';
                            updateUI();
                            window.homescreenCreateIcons();
                            wm.saveSession();
                        };

                        container.querySelector(`#sw_start_${winState.id}`).addEventListener('click', toggleStart);
                        container.querySelector(`#sw_reset_${winState.id}`).addEventListener('click', reset);

                        winState.toolData.stopFn = () => clearInterval(timerInterval);
                        updateUI();
                        if (isRunning) {
                            startTime = Date.now();
                            timerInterval = setInterval(tick, 80);
                            const startBtn = container.querySelector(`#sw_start_${winState.id}`);
                            if (startBtn) startBtn.innerHTML = '<i data-lucide="pause" size="14"></i> <span>Pausar</span>';
                        }
                    }
                });
            }
        };

        window.homescreenNativeTools = appLauncher;
        appLauncher.restoreWorkspaceSession = async () => {
            if (!window.HomescreenWorkspace) return;
            try {
                const session = await window.HomescreenWorkspace.getSession();
                const records = Array.isArray(session?.windows) ? session.windows : [];
                records.sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0));
                for (const record of records) {
                    if (!record || typeof record.id !== 'string') continue;
                    if (wm.windows.has(record.id)) continue;
                    try {
                        if (record.toolType === 'note' && record.documentId) {
                            await appLauncher.openDocumentNote(record.documentId, record);
                        } else if (record.toolType === 'tasks' && record.documentId) {
                            await appLauncher.openTaskList(record.documentId, record);
                        } else if (record.toolType === 'calculator') {
                            appLauncher.openCalc(record);
                        } else if (record.toolType === 'pomodoro') {
                            appLauncher.openPomodoro(record);
                        } else if (record.toolType === 'stopwatch') {
                            appLauncher.openStopwatch(record);
                        }
                    } catch (error) {
                        console.error('No se pudo restaurar una ventana del Workspace.', error);
                    }
                }
            } catch (error) {
                console.error('No se pudo restaurar la sesión del Workspace.', error);
            }
        };

        window.addEventListener('DOMContentLoaded', () => {
            window.setTimeout(() => appLauncher.restoreWorkspaceSession(), 80);
        });

        window.calcEngine = {
            getDisplay: (btn) => btn.closest('.calc-container').querySelector('.calc-display'),
            press: (val, btn) => {
                const disp = calcEngine.getDisplay(btn);
                if (disp.innerText === '0' || disp.innerText === 'Error') disp.innerText = '';
                disp.innerText += val;
            },
            clear: (btn) => {
                calcEngine.getDisplay(btn).innerText = '0';
            },
            backspace: (btn) => {
                const disp = calcEngine.getDisplay(btn);
                disp.innerText = disp.innerText.slice(0, -1) || '0';
            },
            eval: (btn) => {
                const disp = calcEngine.getDisplay(btn);
                try {
                    const sanitized = disp.innerText.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
                    disp.innerText = Function(`'use strict'; return (${sanitized})`)();
                } catch (e) {
                    disp.innerText = 'Error';
                    disp.classList.add('error-shake');
                    setTimeout(() => disp.classList.remove('error-shake'), 250);
                }
            }
        };
        const calcEngine = window.calcEngine;

        window.taskEngine = {
            add: (btnOrInput) => {
                const container = btnOrInput.closest('.task-container').parentElement;
                const input = container.querySelector('.task-input');
                const val = input.value.trim();

                if (!val) {
                    input.classList.add('error-shake');
                    setTimeout(() => input.classList.remove('error-shake'), 250);
                    return;
                }

                container.taskState.push({ id: Date.now(), text: val, done: false });
                input.value = '';
                container.renderList();
            },
            toggle: (id, el) => {
                const container = el.closest('.task-container').parentElement;
                const task = container.taskState.find(t => t.id === id);
                if (task) {
                    task.done = !task.done;
                    container.renderList();
                }
            },
            remove: (id, el) => {
                const container = el.closest('.task-container').parentElement;
                container.taskState = container.taskState.filter(t => t.id !== id);
                container.renderList();
            }
        };
        const taskEngine = window.taskEngine;

        function escapeHtml(str) {
            return str.replace(/[&<>"']/g, (m) => ({
                '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
            })[m]);
        }


})();
