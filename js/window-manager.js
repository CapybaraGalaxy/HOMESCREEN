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
                const isNoteWindow = config.toolType === 'note';
                const isNoteListWindow = config.toolType === 'note-list';
                if (isNoteWindow) winElem.classList.add('note-window');
                if (isNoteListWindow) winElem.classList.add('note-list-window');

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
                if (isMobile && (isNoteWindow || isNoteListWindow)) {
                    state.w = Math.max(state.minW, Math.min(state.w, window.innerWidth - 24));
                    state.h = Math.max(state.minH, Math.min(state.h, window.innerHeight - 80));
                }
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
                        ${isNoteWindow ? '<div class="note-header-tools"><button class="win-btn note-create-btn" type="button" title="Nueva nota" aria-label="Nueva nota"><i data-lucide="plus" size="16"></i></button><span class="note-save-indicator" data-state="saved" role="status" aria-label="Guardado" title="Guardado"></span></div>' : ''}
                        ${isNoteListWindow ? '<div class="note-list-header-tools"><button class="win-btn note-list-create-btn" type="button" title="Nueva nota" aria-label="Nueva nota"><i data-lucide="plus" size="16"></i></button><button class="win-btn note-list-settings-btn" type="button" title="Configuración de lista" aria-label="Configuración de lista" aria-expanded="false"><i data-lucide="settings" size="15"></i></button></div>' : ''}
                        <div class="window-title">
                            ${isNoteWindow ? '' : `<i data-lucide="${state.icon}" size="15"></i>`}
                            <span></span>
                        </div>
                        <div class="window-controls">
                            ${isNoteWindow ? '<button class="win-btn note-menu-btn" type="button" title="Opciones de nota" aria-label="Opciones de nota" aria-expanded="false"><i data-lucide="ellipsis" size="17"></i></button>' : ''}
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
                    if (window.innerWidth <= 600 && (state.toolType === 'note' || state.toolType === 'note-list')) {
                        const maxWidth = Math.max(state.minW, window.innerWidth - 24);
                        const maxHeight = Math.max(state.minH, window.innerHeight - 80);
                        if (state.w > maxWidth) {
                            state.w = maxWidth;
                            changed = true;
                        }
                        if (state.h > maxHeight) {
                            state.h = maxHeight;
                            changed = true;
                        }
                    }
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

        const noteColorOptions = [
            { value: 'yellow', label: 'Amarillo' },
            { value: 'green', label: 'Verde' },
            { value: 'pink', label: 'Rosa' },
            { value: 'purple', label: 'Morado' },
            { value: 'blue', label: 'Azul' },
            { value: 'slate', label: 'Gris oscuro' }
        ];
        const noteSaveQueues = new Map();

        function getNoteSaveQueue(documentId) {
            if (!noteSaveQueues.has(documentId)) {
                noteSaveQueues.set(documentId, {
                    pending: null,
                    timer: null,
                    flushing: null,
                    status: 'saved',
                    statusListeners: new Set(),
                    snapshotListeners: new Set()
                });
            }
            return noteSaveQueues.get(documentId);
        }

        function updateNoteSaveStatus(queue, status) {
            queue.status = status;
            queue.statusListeners.forEach(listener => listener(status));
        }

        function queueNoteSave(queue, snapshot) {
            queue.pending = { ...snapshot };
            updateNoteSaveStatus(queue, 'saving');
            window.clearTimeout(queue.timer);
            queue.timer = window.setTimeout(() => {
                flushNoteSave(queue).catch(error => {
                    console.error('No se pudo guardar la nota.', error);
                    notifyWorkspace('No se pudo guardar la nota.');
                });
            }, 400);
        }

        async function flushNoteSave(queue) {
            window.clearTimeout(queue.timer);
            queue.timer = null;
            if (queue.flushing) return queue.flushing;
            if (!queue.pending) return;

            let failed = false;
            queue.flushing = (async () => {
                while (queue.pending) {
                    const snapshot = queue.pending;
                    queue.pending = null;
                    try {
                        const saved = await window.HomescreenWorkspace.putDocument(snapshot);
                        queue.snapshotListeners.forEach(listener => listener(saved));
                        window.dispatchEvent(new CustomEvent('homescreen:workspace-change'));
                        if (!queue.pending) updateNoteSaveStatus(queue, 'saved');
                    } catch (error) {
                        queue.pending = queue.pending || snapshot;
                        updateNoteSaveStatus(queue, 'error');
                        failed = true;
                        throw error;
                    }
                }
            })().finally(() => {
                queue.flushing = null;
                if (queue.pending && !queue.timer && !failed) {
                    queue.timer = window.setTimeout(() => {
                        flushNoteSave(queue).catch(error => {
                            console.error('No se pudo guardar la nota.', error);
                            notifyWorkspace('No se pudo guardar la nota.');
                        });
                    }, 0);
                }
            });
            return queue.flushing;
        }

        function flushPendingNoteSaves() {
            noteSaveQueues.forEach(queue => {
                flushNoteSave(queue).catch(error => {
                    console.error('No se pudo completar el guardado pendiente de una nota.', error);
                });
            });
        }

        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'hidden') flushPendingNoteSaves();
        });
        window.addEventListener('pagehide', flushPendingNoteSaves);
        window.addEventListener('beforeunload', flushPendingNoteSaves);

        function showNoteManagementDialog({ title, message, value, confirmLabel, danger = false, onConfirm }) {
            return new Promise(resolve => {
                const backdrop = document.createElement('div');
                backdrop.className = 'note-management-backdrop';
                const modal = document.createElement('section');
                modal.className = 'custom-modal note-management-modal';
                modal.setAttribute('role', 'dialog');
                modal.setAttribute('aria-modal', 'true');
                modal.setAttribute('aria-label', title);

                const heading = document.createElement('div');
                heading.className = 'modal-title';
                heading.textContent = title;
                const description = document.createElement('p');
                description.className = 'modal-text';
                description.textContent = message;
                modal.append(heading, description);

                let input = null;
                if (typeof value === 'string') {
                    input = document.createElement('input');
                    input.type = 'text';
                    input.className = 'note-management-input';
                    input.value = value;
                    input.maxLength = 80;
                    input.setAttribute('aria-label', 'Nombre de la nota');
                    modal.appendChild(input);
                }

                const errorMessage = document.createElement('p');
                errorMessage.className = 'note-management-error';
                errorMessage.setAttribute('role', 'alert');
                errorMessage.hidden = true;
                modal.appendChild(errorMessage);

                const buttons = document.createElement('div');
                buttons.className = 'modal-buttons';
                const cancelButton = document.createElement('button');
                cancelButton.type = 'button';
                cancelButton.className = 'modal-btn secondary';
                cancelButton.textContent = 'Cancelar';
                const confirmButton = document.createElement('button');
                confirmButton.type = 'button';
                confirmButton.className = `modal-btn ${danger ? 'primary' : 'secondary'}`;
                confirmButton.textContent = confirmLabel;
                buttons.append(cancelButton, confirmButton);
                modal.appendChild(buttons);

                let isClosed = false;
                const close = result => {
                    if (isClosed) return;
                    isClosed = true;
                    document.removeEventListener('keydown', onKeyDown);
                    backdrop.remove();
                    modal.remove();
                    resolve(result);
                };
                const onKeyDown = event => {
                    if (event.key === 'Escape') close(false);
                    if (event.key === 'Enter' && input && document.activeElement === input) confirmButton.click();
                };
                backdrop.addEventListener('click', event => {
                    if (event.target === backdrop) close(false);
                });
                cancelButton.addEventListener('click', () => close(false));
                confirmButton.addEventListener('click', async () => {
                    const name = input ? input.value.trim() : undefined;
                    if (input && !name) {
                        errorMessage.textContent = 'Escribe un nombre para la nota.';
                        errorMessage.hidden = false;
                        input.focus();
                        return;
                    }
                    confirmButton.disabled = true;
                    try {
                        await onConfirm(name);
                        close(true);
                    } catch (error) {
                        console.error('No se pudo completar la acción de la nota.', error);
                        errorMessage.textContent = error.message || 'No se pudo completar la acción. Inténtalo de nuevo.';
                        errorMessage.hidden = false;
                        confirmButton.disabled = false;
                    }
                });
                document.addEventListener('keydown', onKeyDown);
                document.body.append(backdrop, modal);
                requestAnimationFrame(() => modal.classList.add('active'));
                window.homescreenCreateIcons();
                if (input) input.focus();
            });
        }

        const appLauncher = {
            openNote: async () => {
                if (!window.HomescreenWorkspace) throw new Error('El Workspace todavía no está disponible.');
                const documents = await window.HomescreenWorkspace.getAllDocuments();
                documents.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
                if (documents[0]) return appLauncher.openDocumentNote(documents[0].id);
                return appLauncher.createNote();
            },

            createNote: async () => {
                if (!window.HomescreenWorkspace) throw new Error('El Workspace todavía no está disponible.');
                const noteDocument = await window.HomescreenWorkspace.createDocument('Nota nueva');
                window.dispatchEvent(new CustomEvent('homescreen:workspace-change'));
                return appLauncher.openDocumentNote(noteDocument.id);
            },

            openNoteList: async (restoreConfig) => {
                if (!window.HomescreenWorkspace) throw new Error('El Workspace todavía no está disponible.');
                const existing = Array.from(wm.windows.values()).find(state => state.toolType === 'note-list');
                if (existing) {
                    wm.restoreWindow(existing.id);
                    wm.focusWindow(existing.id);
                    return existing;
                }

                const listWindow = wm.createWindow({
                    stableId: restoreConfig?.id || 'note-list-window',
                    title: 'Lista de notas',
                    icon: 'notebook-tabs',
                    toolType: 'note-list',
                    width: restoreConfig?.w || 360,
                    height: restoreConfig?.h || 440,
                    x: restoreConfig?.x,
                    y: restoreConfig?.y,
                    w: restoreConfig?.w,
                    h: restoreConfig?.h,
                    isMinimized: restoreConfig?.isMinimized,
                    isMaximized: restoreConfig?.isMaximized,
                    prevRect: restoreConfig?.prevRect,
                    zIndex: restoreConfig?.zIndex,
                    contentRenderFn: (container, winState) => {
                        container.className = 'note-list-window-content';
                        const searchWrap = document.createElement('div');
                        searchWrap.className = 'note-list-search-wrap';
                        const searchIcon = document.createElement('i');
                        searchIcon.dataset.lucide = 'search';
                        searchIcon.setAttribute('aria-hidden', 'true');
                        const search = document.createElement('input');
                        search.type = 'search';
                        search.className = 'note-list-search';
                        search.placeholder = 'Buscar notas...';
                        search.setAttribute('aria-label', 'Buscar notas');
                        const clearSearch = document.createElement('button');
                        clearSearch.type = 'button';
                        clearSearch.className = 'note-list-clear-search';
                        clearSearch.setAttribute('aria-label', 'Limpiar búsqueda');
                        clearSearch.title = 'Limpiar búsqueda';
                        clearSearch.hidden = true;
                        const clearIcon = document.createElement('i');
                        clearIcon.dataset.lucide = 'x';
                        clearIcon.setAttribute('aria-hidden', 'true');
                        clearSearch.appendChild(clearIcon);
                        searchWrap.append(searchIcon, search, clearSearch);

                        const list = document.createElement('div');
                        list.className = 'note-list-cards';
                        container.append(searchWrap, list);

                        const createButton = winState.elem.querySelector('.note-list-create-btn');
                        const settingsButton = winState.elem.querySelector('.note-list-settings-btn');
                        const settingsMenu = document.createElement('div');
                        settingsMenu.className = 'app-context-menu note-list-settings-menu';
                        settingsMenu.setAttribute('role', 'menu');
                        settingsMenu.setAttribute('aria-label', 'Configuración de lista');
                        settingsMenu.hidden = true;
                        const sortOptions = [
                            { value: 'recent', label: 'Más recientes' },
                            { value: 'name', label: 'Nombre' }
                        ];
                        let sortBy = winState.toolData.sortBy === 'name' ? 'name' : 'recent';
                        const sortButtons = sortOptions.map(option => {
                            const button = document.createElement('button');
                            button.type = 'button';
                            button.className = 'app-context-menu-item note-list-sort-option';
                            button.setAttribute('role', 'menuitemradio');
                            button.dataset.sortBy = option.value;
                            const icon = document.createElement('i');
                            icon.dataset.lucide = 'check';
                            icon.setAttribute('aria-hidden', 'true');
                            const label = document.createElement('span');
                            label.textContent = option.label;
                            button.append(icon, label);
                            button.addEventListener('click', () => {
                                sortBy = option.value;
                                winState.toolData.sortBy = sortBy;
                                updateSortSelection();
                                settingsMenu.hidden = true;
                                settingsButton.setAttribute('aria-expanded', 'false');
                                wm.saveSessionDebounced();
                                renderNotes();
                            });
                            settingsMenu.appendChild(button);
                            return button;
                        });
                        const updateSortSelection = () => {
                            sortButtons.forEach(button => {
                                const selected = button.dataset.sortBy === sortBy;
                                button.setAttribute('aria-checked', String(selected));
                                button.classList.toggle('active', selected);
                            });
                        };
                        updateSortSelection();
                        winState.elem.appendChild(settingsMenu);

                        const createNoteFromList = () => {
                            appLauncher.createNote().catch(error => {
                                console.error('No se pudo crear una nota.', error);
                                notifyWorkspace(error.message || 'No se pudo crear una nota.');
                            });
                        };
                        createButton.addEventListener('click', createNoteFromList);

                        let renderRevision = 0;
                        const renderNotes = async () => {
                            const revision = ++renderRevision;
                            try {
                                const documents = await window.HomescreenWorkspace.getAllDocuments();
                                documents.sort((a, b) => sortBy === 'name'
                                    ? a.name.localeCompare(b.name, 'es')
                                    : (b.updatedAt || '').localeCompare(a.updatedAt || ''));
                                const query = search.value.trim().toLocaleLowerCase();
                                const filtered = documents.filter(item =>
                                    item.name.toLocaleLowerCase().includes(query) ||
                                    item.content.toLocaleLowerCase().includes(query)
                                );
                                if (revision !== renderRevision) return;
                                list.replaceChildren();
                                if (!filtered.length) {
                                    const empty = document.createElement('div');
                                    empty.className = 'note-list-empty';
                                    const message = document.createElement('p');
                                    message.textContent = query ? 'No hay notas que coincidan.' : 'Todavía no hay notas guardadas.';
                                    empty.appendChild(message);
                                    if (!query) {
                                        const createEmptyButton = document.createElement('button');
                                        createEmptyButton.type = 'button';
                                        createEmptyButton.className = 'note-list-empty-create';
                                        createEmptyButton.textContent = 'Crear nota';
                                        createEmptyButton.addEventListener('click', createNoteFromList);
                                        empty.appendChild(createEmptyButton);
                                    }
                                    list.appendChild(empty);
                                    return;
                                }
                                filtered.forEach((item, index) => {
                                    const card = document.createElement('article');
                                    card.className = 'note-list-card';
                                    card.dataset.noteColor = item.color || 'slate';
                                    card.style.setProperty('--note-card-index', String(Math.min(index, 6)));
                                    const openButton = document.createElement('button');
                                    openButton.type = 'button';
                                    openButton.className = 'note-list-card-open';
                                    openButton.setAttribute('aria-label', `Abrir ${item.name}`);
                                    const name = document.createElement('strong');
                                    name.textContent = item.name;
                                    openButton.appendChild(name);
                                    const firstLine = item.content.trim().split(/\r?\n/, 1)[0].trim();
                                    if (firstLine) {
                                        const excerpt = document.createElement('span');
                                        excerpt.className = 'note-list-excerpt';
                                        excerpt.textContent = firstLine.replace(/\s+/g, ' ').slice(0, 120);
                                        openButton.appendChild(excerpt);
                                    }
                                    const date = document.createElement('time');
                                    date.className = 'note-list-date';
                                    const timestamp = Date.parse(item.updatedAt || item.createdAt || '');
                                    date.textContent = Number.isNaN(timestamp)
                                        ? 'Sin fecha'
                                        : new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' }).format(timestamp);
                                    openButton.appendChild(date);
                                    openButton.addEventListener('click', () => {
                                        appLauncher.openDocumentNote(item.id).catch(error => {
                                            console.error('No se pudo abrir la nota.', error);
                                            notifyWorkspace(error.message || 'No se pudo abrir la nota.');
                                        });
                                    });
                                    const deleteButton = document.createElement('button');
                                    deleteButton.type = 'button';
                                    deleteButton.className = 'note-list-card-delete';
                                    deleteButton.setAttribute('aria-label', `Eliminar ${item.name}`);
                                    deleteButton.title = 'Eliminar nota';
                                    const deleteIcon = document.createElement('i');
                                    deleteIcon.dataset.lucide = 'trash-2';
                                    deleteIcon.setAttribute('aria-hidden', 'true');
                                    deleteButton.appendChild(deleteIcon);
                                    deleteButton.addEventListener('click', () => {
                                        showNoteManagementDialog({
                                            title: 'Eliminar nota',
                                            message: `¿Quieres eliminar «${item.name}»? Esta acción no se puede deshacer.`,
                                            confirmLabel: 'Eliminar',
                                            danger: true,
                                            onConfirm: async () => {
                                                await flushNoteSave(getNoteSaveQueue(item.id));
                                                const openWindows = Array.from(wm.windows.values())
                                                    .filter(state => state.toolType === 'note' && state.documentId === item.id);
                                                openWindows.forEach(state => wm.closeWindow(state.id));
                                                await window.HomescreenWorkspace.deleteDocument(item.id);
                                                window.dispatchEvent(new CustomEvent('homescreen:workspace-change'));
                                            }
                                        });
                                    });
                                    card.append(openButton, deleteButton);
                                    list.appendChild(card);
                                });
                                window.homescreenCreateIcons();
                            } catch (error) {
                                console.error('No se pudo cargar la lista de notas.', error);
                                notifyWorkspace(error.message || 'No se pudo cargar la lista de notas.');
                            }
                        };
                        const onWorkspaceChange = () => renderNotes();
                        const onSearchInput = () => {
                            clearSearch.hidden = !search.value;
                            renderNotes();
                        };
                        const onSettingsButton = event => {
                            event.stopPropagation();
                            settingsMenu.hidden = !settingsMenu.hidden;
                            settingsButton.setAttribute('aria-expanded', String(!settingsMenu.hidden));
                        };
                        const closeSettingsOnOutside = event => {
                            if (settingsMenu.hidden || settingsMenu.contains(event.target) || settingsButton.contains(event.target)) return;
                            settingsMenu.hidden = true;
                            settingsButton.setAttribute('aria-expanded', 'false');
                        };
                        const onWindowClose = event => {
                            if (event.detail?.id !== winState.id) return;
                            document.removeEventListener('pointerdown', closeSettingsOnOutside);
                            window.removeEventListener('homescreen:workspace-change', onWorkspaceChange);
                            window.removeEventListener('homescreen:window-closed', onWindowClose);
                        };
                        settingsButton.addEventListener('click', onSettingsButton);
                        clearSearch.addEventListener('click', () => {
                            search.value = '';
                            clearSearch.hidden = true;
                            renderNotes();
                            search.focus();
                        });
                        search.addEventListener('input', onSearchInput);
                        document.addEventListener('pointerdown', closeSettingsOnOutside);
                        window.addEventListener('homescreen:workspace-change', onWorkspaceChange);
                        window.addEventListener('homescreen:window-closed', onWindowClose);
                        renderNotes();
                    }
                });
                wm.focusWindow(listWindow.id);
                return listWindow;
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
                        winState.elem.dataset.noteColor = noteDocument.color || 'slate';
                        const noteQueue = getNoteSaveQueue(documentId);
                        let documentSnapshot = { ...noteDocument, color: noteDocument.color || 'slate' };
                        const textarea = document.createElement('textarea');
                        textarea.className = 'note-editor';
                        textarea.placeholder = 'Escribe una nota...';
                        textarea.value = noteDocument.content;
                        const formatToolbar = document.createElement('div');
                        formatToolbar.className = 'note-format-toolbar';
                        formatToolbar.setAttribute('role', 'toolbar');
                        formatToolbar.setAttribute('aria-label', 'Formato de nota');
                        const formatActions = [
                            { key: 'bold', label: 'Negrita', text: 'B', before: '**', after: '**' },
                            { key: 'italic', label: 'Cursiva', text: 'I', before: '*', after: '*' },
                            { key: 'underline', label: 'Subrayado', text: 'U', before: '<u>', after: '</u>' },
                            { key: 'strike', label: 'Tachado', text: 'ab', before: '~~', after: '~~' },
                            { key: 'list', label: 'Lista con viñetas', icon: 'list' }
                        ];
                        formatActions.forEach(action => {
                            const button = document.createElement('button');
                            button.type = 'button';
                            button.className = `note-format-action note-format-${action.key}`;
                            button.setAttribute('aria-label', action.label);
                            button.title = action.label;
                            if (action.icon) {
                                const icon = document.createElement('i');
                                icon.dataset.lucide = action.icon;
                                icon.setAttribute('aria-hidden', 'true');
                                button.appendChild(icon);
                            } else {
                                button.textContent = action.text;
                            }
                            button.addEventListener('mousedown', event => event.preventDefault());
                            button.addEventListener('click', () => {
                                if (action.key === 'list') {
                                    formatList();
                                } else {
                                    formatSelection(action.before, action.after);
                                }
                            });
                            formatToolbar.appendChild(button);
                        });

                        const notifyEditorInput = () => textarea.dispatchEvent(new Event('input', { bubbles: true }));
                        const formatSelection = (before, after) => {
                            const start = textarea.selectionStart;
                            const end = textarea.selectionEnd;
                            const selected = textarea.value.slice(start, end);
                            const isWrapped = selected.length >= before.length + after.length &&
                                selected.startsWith(before) && selected.endsWith(after);
                            if (isWrapped) {
                                const unwrapped = selected.slice(before.length, selected.length - after.length);
                                textarea.setRangeText(unwrapped, start, end, 'select');
                            } else {
                                textarea.setRangeText(`${before}${selected}${after}`, start, end, selected ? 'select' : 'end');
                                if (!selected) textarea.setSelectionRange(start + before.length, start + before.length);
                            }
                            textarea.focus();
                            notifyEditorInput();
                        };
                        const formatList = () => {
                            const value = textarea.value;
                            const start = textarea.selectionStart;
                            const end = textarea.selectionEnd;
                            if (start === end) {
                                const lineStart = value.lastIndexOf('\n', start - 1) + 1;
                                const alreadyBulleted = value.slice(lineStart, lineStart + 2) === '- ';
                                const marker = alreadyBulleted ? '' : '- ';
                                textarea.setRangeText(marker, lineStart, lineStart + (alreadyBulleted ? 2 : 0), 'end');
                                const cursor = start + (alreadyBulleted ? -2 : 2);
                                textarea.setSelectionRange(cursor, cursor);
                            } else {
                                const lineStart = value.lastIndexOf('\n', start - 1) + 1;
                                const lineBreak = value.indexOf('\n', end);
                                const lineEnd = lineBreak === -1 ? value.length : lineBreak;
                                const lines = value.slice(lineStart, lineEnd).split('\n');
                                const removeMarkers = lines.every(line => !line.trim() || line.startsWith('- '));
                                const formatted = lines.map(line => {
                                    if (removeMarkers) return line.startsWith('- ') ? line.slice(2) : line;
                                    return line.trim() ? `- ${line}` : line;
                                }).join('\n');
                                textarea.setRangeText(formatted, lineStart, lineEnd, 'select');
                            }
                            textarea.focus();
                            notifyEditorInput();
                        };
                        const onEditorKeydown = event => {
                            if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
                            const key = event.key.toLowerCase();
                            let action;
                            if (key === 'b') action = formatActions[0];
                            else if (key === 'i') action = formatActions[1];
                            else if (key === 'u') action = formatActions[2];
                            else if (event.shiftKey && key === 'x') action = formatActions[3];
                            else if (event.shiftKey && event.code === 'Digit8') action = formatActions[4];
                            if (!action) return;
                            event.preventDefault();
                            if (action.key === 'list') formatList();
                            else formatSelection(action.before, action.after);
                        };
                        textarea.addEventListener('keydown', onEditorKeydown);

                        const createButton = winState.elem.querySelector('.note-create-btn');
                        createButton.addEventListener('click', () => {
                            appLauncher.createNote().catch(error => {
                                console.error('No se pudo crear una nota.', error);
                                notifyWorkspace(error.message || 'No se pudo crear una nota.');
                            });
                        });

                        const saveIndicator = winState.elem.querySelector('.note-save-indicator');
                        const updateSaveStatus = status => {
                            const labels = { saving: 'Guardando', saved: 'Guardado', error: 'Error al guardar' };
                            saveIndicator.dataset.state = status;
                            saveIndicator.title = labels[status];
                            saveIndicator.setAttribute('aria-label', labels[status]);
                        };
                        noteQueue.statusListeners.add(updateSaveStatus);
                        updateSaveStatus(noteQueue.status);
                        const updateSnapshot = saved => { documentSnapshot = { ...saved }; };
                        noteQueue.snapshotListeners.add(updateSnapshot);

                        const menuButton = winState.elem.querySelector('.note-menu-btn');
                        const menu = document.createElement('div');
                        menu.className = 'app-context-menu note-options-menu';
                        menu.setAttribute('role', 'menu');
                        menu.setAttribute('aria-label', 'Opciones de nota');
                        menu.hidden = true;

                        const palette = document.createElement('div');
                        palette.className = 'note-color-palette';
                        palette.setAttribute('role', 'group');
                        palette.setAttribute('aria-label', 'Color de nota');
                        const renderPaletteSelection = () => {
                            palette.querySelectorAll('.note-color-swatch').forEach(button => {
                                const selected = button.dataset.color === documentSnapshot.color;
                                button.classList.toggle('selected', selected);
                                button.setAttribute('aria-pressed', String(selected));
                            });
                        };
                        noteColorOptions.forEach(option => {
                            const button = document.createElement('button');
                            button.type = 'button';
                            button.className = 'note-color-swatch';
                            button.dataset.color = option.value;
                            button.setAttribute('aria-label', option.label);
                            button.title = option.label;
                            button.addEventListener('click', () => {
                                documentSnapshot.color = option.value;
                                winState.elem.dataset.noteColor = option.value;
                                renderPaletteSelection();
                                queueNoteSave(noteQueue, documentSnapshot);
                            });
                            palette.appendChild(button);
                        });
                        renderPaletteSelection();
                        menu.appendChild(palette);

                        const addMenuAction = (icon, label, action, danger = false) => {
                            const button = document.createElement('button');
                            button.type = 'button';
                            button.className = `app-context-menu-item${danger ? ' note-menu-danger' : ''}`;
                            button.setAttribute('role', 'menuitem');
                            button.innerHTML = `<i data-lucide="${icon}" aria-hidden="true"></i><span>${label}</span>`;
                            button.addEventListener('click', () => {
                                menu.hidden = true;
                                menuButton.setAttribute('aria-expanded', 'false');
                                action();
                            });
                            menu.appendChild(button);
                        };
                        const addSeparator = () => {
                            const separator = document.createElement('div');
                            separator.className = 'app-context-menu-separator';
                            separator.setAttribute('role', 'separator');
                            menu.appendChild(separator);
                        };
                        addMenuAction('notebook-tabs', 'Lista de notas', () => {
                            appLauncher.openNoteList().catch(error => {
                                console.error('No se pudo abrir la lista de notas.', error);
                                notifyWorkspace(error.message || 'No se pudo abrir la lista de notas.');
                            });
                        });
                        addMenuAction('pencil', 'Renombrar nota', () => {
                            showNoteManagementDialog({
                                title: 'Renombrar nota',
                                message: 'El nuevo nombre actualizará también el título de esta ventana.',
                                value: documentSnapshot.name,
                                confirmLabel: 'Guardar',
                                onConfirm: async newName => {
                                    await flushNoteSave(noteQueue);
                                    const latest = await window.HomescreenWorkspace.getDocument(documentId);
                                    if (!latest) throw new Error('La nota ya no existe.');
                                    queueNoteSave(noteQueue, { ...latest, name: newName, color: documentSnapshot.color });
                                    await flushNoteSave(noteQueue);
                                    Array.from(wm.windows.values())
                                        .filter(state => state.toolType === 'note' && state.documentId === documentId)
                                        .forEach(state => wm.setWindowTitle(state.id, newName));
                                }
                            });
                        });
                        addSeparator();
                        addMenuAction('trash-2', 'Eliminar nota', () => {
                            showNoteManagementDialog({
                                title: 'Eliminar nota',
                                message: `¿Quieres eliminar «${documentSnapshot.name}»? Esta acción no se puede deshacer.`,
                                confirmLabel: 'Eliminar',
                                danger: true,
                                onConfirm: async () => {
                                    await flushNoteSave(noteQueue);
                                    await window.HomescreenWorkspace.deleteDocument(documentId);
                                    window.dispatchEvent(new CustomEvent('homescreen:workspace-change'));
                                    wm.closeWindow(winState.id);
                                }
                            });
                        }, true);
                        winState.elem.appendChild(menu);

                        menuButton.addEventListener('click', event => {
                            event.stopPropagation();
                            menu.hidden = !menu.hidden;
                            menuButton.setAttribute('aria-expanded', String(!menu.hidden));
                        });
                        const closeMenuOnOutside = event => {
                            if (menu.hidden || menu.contains(event.target) || menuButton.contains(event.target)) return;
                            menu.hidden = true;
                            menuButton.setAttribute('aria-expanded', 'false');
                        };
                        document.addEventListener('pointerdown', closeMenuOnOutside);

                        textarea.addEventListener('input', () => {
                            documentSnapshot.content = textarea.value;
                            queueNoteSave(noteQueue, documentSnapshot);
                        });
                        const flushOnWindowClose = event => {
                            if (event.detail?.id !== winState.id) return;
                            flushNoteSave(noteQueue).catch(error => console.error('No se pudo guardar la nota al cerrar su ventana.', error));
                            noteQueue.statusListeners.delete(updateSaveStatus);
                            noteQueue.snapshotListeners.delete(updateSnapshot);
                            document.removeEventListener('pointerdown', closeMenuOnOutside);
                            window.removeEventListener('homescreen:window-closed', flushOnWindowClose);
                        };
                        window.addEventListener('homescreen:window-closed', flushOnWindowClose);
                        container.append(textarea, formatToolbar);
                        window.homescreenCreateIcons();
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
                        } else if (record.toolType === 'note-list') {
                            await appLauncher.openNoteList(record);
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
