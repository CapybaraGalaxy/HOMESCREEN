(() => {
    const screens = () => window.HomescreenConfigurations;
    const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('super-performance');
    const icon = name => '<i data-lucide="' + name + '" aria-hidden="true"></i>';
    const icons = () => window.lucide?.createIcons();
    let dialog, viewport, trigger, prompt, selected, groups = [], cards = [], urls = [], generation = 0;
    let lazy, resize, gesture, ghost, suppressClick = false, closing = false, openingFocus;
    const particleLoops = new Map();

    function previewDocument(data, ownedUrls = urls) {
        const doc = document.implementation.createHTMLDocument('Vista previa');
        const base = doc.createElement('base');
        base.href = new URL('./', location.href).href;
        doc.head.append(base);
        // Use the same stylesheets and font faces as the home page.
        document.querySelectorAll('head link[rel="stylesheet"]').forEach(link => {
            if (/wallpaper-editor|screen-switcher/.test(link.href)) return;
            const copy = doc.createElement('link');
            copy.rel = 'stylesheet';
            copy.href = link.href;
            doc.head.append(copy);
        });
        const root = getComputedStyle(document.documentElement);
        for (const key of ['--font-main', '--text-main', '--text-muted', '--glass', '--glass-border', '--bg', '--bezier']) {
            doc.documentElement.style.setProperty(key, root.getPropertyValue(key));
        }
        const font = data.appearance?.fontFamily || 'Outfit';
        const fontStack = font === 'system' ? 'system-ui, sans-serif' : font === 'monospace' ? 'monospace' :
            "'" + font.replace(/'/g, '') + "', sans-serif";
        doc.documentElement.style.setProperty('--font-main', fontStack);
        doc.documentElement.style.setProperty('--glass', 'rgba(15,15,15,' + (Number(data.appearance?.glassOpacity) || 50) / 100 + ')');
        doc.body.className = [...document.body.classList].filter(c => /^(layout-|no-blur|super-performance)/.test(c)).join(' ');
        doc.body.classList.toggle('layout-pill', data.appearance?.layoutMode === 'pill');
        doc.body.classList.toggle('no-blur', data.appearance?.noblur === 'true');
        doc.body.classList.toggle('hide-folder-labels', data.appearance?.hideFolderLabels === 'true');
        doc.body.style.backgroundColor = root.getPropertyValue('--bg').trim() || '#121212';
        const backdrop = doc.createElement('div');
        backdrop.id = 'wallpaperBackdrop';
        backdrop.style.opacity = '1';
        if (data.blob) {
            const url = URL.createObjectURL(data.blob);
            ownedUrls.push(url);
            backdrop.style.backgroundImage = 'url("' + url + '")';
        } else if (data.background) backdrop.style.background = data.background;
        doc.body.append(backdrop);
        if (data.id === 'particles') {
            doc.body.classList.add('bg-active');
            const canvas = doc.createElement('canvas');
            canvas.id = 'bgCanvas';
            canvas.width = innerWidth;
            canvas.height = innerHeight;
            doc.body.append(canvas);
        }
        if (data.type === 'html' && data.html) {
            const frame = doc.createElement('iframe');
            frame.setAttribute('sandbox', 'allow-scripts');
            frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;pointer-events:none;';
            frame.srcdoc = data.html;
            doc.body.append(frame);
        }
        const home = document.querySelector('.ui-layer')?.cloneNode(true);
        if (home) {
            const a = data.appearance || {};
            const clock = home.querySelector('#clock');
            if (clock) {
                clock.classList.remove('clock-digital', 'clock-analog-wide', 'clock-analog-hands');
                clock.classList.add('clock-' + (a.clockStyle || 'digital'));
                clock.style.color = a.wallpaperClockColor || '';
                const clockFont = a.wallpaperClockFont || font;
                clock.style.fontFamily = clockFont === 'system' ? 'system-ui, sans-serif' : clockFont === 'monospace' ? 'monospace' : "'" + clockFont.replace(/'/g, '') + "', sans-serif";
                const scale = (Number(a.wallpaperClockSize) || 100) / 100;
                clock.style.fontSize = 'clamp(2rem,' + (12 * scale) + 'vw,' + (6 * scale) + 'rem)';
                clock.classList.toggle('clock-hide-seconds', a.showSeconds === 'false');
            }
            const digital = home.querySelector('#digitalClock');
            if (digital) digital.textContent = clockText(a);
            if (a.wallpaperShowDate === 'false') home.querySelector('#date')?.remove();
            const battery = home.querySelector('#batteryStatus');
            if (battery) battery.style.display = a.showBattery === 'true' ? 'inline-flex' : 'none';
            const grid = home.querySelector('#toolsGrid');
            if (grid) {
                grid.classList.toggle('list-mode', a.layoutMode === 'list');
                grid.classList.toggle('grid-mode', a.layoutMode === 'grid');
            }
            const greeting = home.querySelector('.greeting-wrapper');
            if (a.hideWelcomeAlways === 'true') greeting?.classList.add('collapsed');
            else if (greeting) {
                greeting.classList.remove('collapsed');
                const packs = window.HomescreenGreetingPacks || {};
                const phrase = a.greetingPack === 'quotes' ? packs.citas?.[0] : packs.generales?.[2];
                const message = greeting.querySelector('.welcome-message');
                if (phrase && message) {
                    message.textContent = phrase.replace(/\{user\}/g, localStorage.getItem('username') || 'Usuario');
                    message.style.opacity = '1';
                }
            }
            home.querySelectorAll('script').forEach(node => node.remove());
            doc.body.append(home);
        }
        return '<!doctype html>' + doc.documentElement.outerHTML;
    }
    function clockText(a) {
        return new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit',
            second: a.showSeconds === 'false' ? undefined : '2-digit', hour12: a.timeFormat === '12' });
    }
    // Match the home canvas particle count, motion, opacity and connecting lines.
    function startParticles(frame) {
        if (particleLoops.has(frame) || document.hidden) return;
        const canvas = frame.contentDocument?.getElementById('bgCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const count = innerWidth < 600 ? 18 : (navigator.hardwareConcurrency || 4) <= 4 ? 28 : 36;
        const points = Array.from({ length: count }, () => ({
            x: Math.random() * canvas.width, y: Math.random() * canvas.height, size: Math.random() * 2,
            dx: Math.random() * .4 - .2, dy: Math.random() * .4 - .2
        }));
        const draw = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = 'rgba(255,255,255,.4)';
            points.forEach(p => {
                p.x += p.dx; p.y += p.dy;
                if (p.x > canvas.width) p.x = 0;
                if (p.y > canvas.height) p.y = 0;
                ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
            });
            for (let i = 0; i < points.length; i++) for (let j = i + 1; j < points.length; j++) {
                const a = points[i], b = points[j], distance = Math.hypot(a.x - b.x, a.y - b.y);
                if (distance < 150) {
                    ctx.strokeStyle = 'rgba(255,255,255,' + (1 - distance / 150) * .1 + ')';
                    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
                }
            }
            if (!reduced()) particleLoops.set(frame, requestAnimationFrame(draw));
        };
        draw();
        if (reduced()) particleLoops.set(frame, 0);
    }
    function stopParticles(frame) {
        if (particleLoops.has(frame)) cancelAnimationFrame(particleLoops.get(frame));
        particleLoops.delete(frame);
    }
    function sizePreview(preview) {
        const frame = preview.querySelector('iframe');
        if (!frame) return;
        preview.style.aspectRatio = innerWidth + ' / ' + innerHeight;
        frame.style.width = innerWidth + 'px';
        frame.style.height = innerHeight + 'px';
        frame.style.transform = 'scale(' + preview.clientWidth / innerWidth + ')';
        const canvas = frame.particles && frame.contentDocument?.getElementById('bgCanvas');
        if (canvas && (canvas.width !== innerWidth || canvas.height !== innerHeight)) {
            canvas.width = innerWidth;
            canvas.height = innerHeight;
        }
    }
    function release() {
        generation++;
        lazy?.disconnect();
        resize?.disconnect();
        particleLoops.forEach((_, frame) => stopParticles(frame));
        urls.forEach(url => URL.revokeObjectURL(url));
        urls = [];
    }
    function loadPreview(card, token) {
        if (card.dataset.loaded) return;
        card.dataset.loaded = 'true';
        const preview = card.querySelector('.hs-preview');
        screens().preview(card.dataset.id).then(data => {
            if (token !== generation || !card.isConnected) return;
            const frame = document.createElement('iframe');
            frame.title = 'Vista previa de ' + card.dataset.name;
            frame.tabIndex = -1;
            frame.setAttribute('sandbox', 'allow-same-origin');
            frame.appearance = data.appearance;
            frame.particles = data.id === 'particles';
            frame.onload = () => {
                if (token !== generation) return;
                preview.classList.add('is-loaded');
                if (frame.particles && card.isVisible) startParticles(frame);
            };
            frame.srcdoc = previewDocument(data);
            preview.append(frame);
            sizePreview(preview);
        }).catch(() => { preview.textContent = 'Vista previa no disponible'; });
    }
    // Shared by the selector and the wallpaper gallery.
    window.HomescreenPreview = {
        mount(preview, getData) {
            let frame, visible = false, disposed = false, loading = false;
            const ownedUrls = [];
            const update = () => {
                if (disposed || !frame?.contentDocument) return;
                if (visible && !document.hidden && frame.particles) startParticles(frame);
                else stopParticles(frame);
            };
            const observer = new IntersectionObserver(async entries => {
                visible = entries[0].isIntersecting;
                if (visible && !frame && !loading) {
                    loading = true;
                    try {
                        const data = await getData();
                        if (disposed) return;
                        frame = document.createElement('iframe');
                        frame.title = 'Vista previa del fondo';
                        frame.tabIndex = -1;
                        frame.setAttribute('sandbox', 'allow-same-origin');
                        frame.particles = data.id === 'particles';
                        frame.onload = () => { if (!disposed) { preview.classList.add('is-loaded'); update(); } };
                        frame.srcdoc = previewDocument(data, ownedUrls);
                        preview.append(frame);
                        sizePreview(preview);
                    } catch { preview.classList.add('is-unavailable'); }
                    finally { loading = false; }
                }
                update();
            }, { rootMargin: '100px', threshold: .01 });
            const sizes = new ResizeObserver(() => sizePreview(preview));
            observer.observe(preview); sizes.observe(preview);
            document.addEventListener('visibilitychange', update);
            return () => {
                disposed = true; observer.disconnect(); sizes.disconnect();
                document.removeEventListener('visibilitychange', update);
                if (frame) { stopParticles(frame); frame.remove(); }
                ownedUrls.forEach(url => URL.revokeObjectURL(url));
            };
        }
    };
    function notice(message) { dialog.querySelector('.hs-status').textContent = message || ''; }
    function select(card) {
        if (!card || selected === card) return;
        selected = card;
        cards.forEach(item => item.classList.toggle('is-selected', item === card));
        dialog.querySelector('.hs-selection').textContent = card.dataset.name;
        updateStageArrows();
    }
    function hideDelete() { dialog.querySelector('.hs-delete-zone').hidden = true; }
    function showDelete(card) {
        if (!screens().canRemove(card.dataset.id)) return;
        const zone = dialog.querySelector('.hs-delete-zone');
        zone.dataset.id = card.dataset.id;
        zone.hidden = false;
    }
    // Native touch scrolling keeps platform momentum. Mouse dragging uses the same track.
    function enableTrackDrag(track) {
        let drag, animation = 0, blockClick = false;
        const stop = () => {
            cancelAnimationFrame(animation);
            track.classList.remove('is-dragging');
        };
        track.addEventListener('pointerdown', event => {
            stop();
            if (event.pointerType !== 'mouse' || event.button !== 0) return;
            drag = { id: event.pointerId, x: event.clientX, left: track.scrollLeft,
                last: event.clientX, time: performance.now(), velocity: 0 };
        });
        track.addEventListener('pointermove', event => {
            if (!drag || drag.id !== event.pointerId) return;
            const dx = event.clientX - drag.x;
            if (!track.classList.contains('is-dragging') && Math.abs(dx) < 6) return;
            if (!track.classList.contains('is-dragging')) {
                track.classList.add('is-dragging');
                track.setPointerCapture?.(event.pointerId);
                blockClick = true;
            }
            const now = performance.now();
            drag.velocity = (drag.last - event.clientX) / Math.max(8, now - drag.time);
            drag.last = event.clientX; drag.time = now;
            track.scrollLeft = drag.left - dx;
        });
        const finish = event => {
            if (!drag || drag.id !== event.pointerId) return;
            const velocity = performance.now() - drag.time < 80 ? drag.velocity : 0;
            const moved = track.classList.contains('is-dragging');
            drag = null;
            if (!moved) return;
            let speed = reduced() ? 0 : Math.max(-2.5, Math.min(2.5, velocity));
            let last = performance.now();
            const coast = now => {
                const dt = Math.min(32, now - last); last = now;
                const before = track.scrollLeft;
                track.scrollLeft += speed * dt;
                speed *= Math.pow(.92, dt / 16);
                if (Math.abs(speed) > .04 && Math.abs(track.scrollLeft - before) > .1) animation = requestAnimationFrame(coast);
                else {
                    stop();
                    const items = [...track.children];
                    const center = track.scrollLeft + track.clientWidth / 2;
                    const nearest = items.reduce((best, item) => !best ||
                        Math.abs(item.offsetLeft + item.offsetWidth / 2 - center) < Math.abs(best.offsetLeft + best.offsetWidth / 2 - center) ? item : best, null);
                    if (nearest) track.scrollTo({ left: nearest.offsetLeft + nearest.offsetWidth / 2 - track.clientWidth / 2, behavior: reduced() ? 'instant' : 'smooth' });
                }
            };
            animation = requestAnimationFrame(coast);
            setTimeout(() => { blockClick = false; }, 350);
        };
        track.addEventListener('pointerup', finish);
        track.addEventListener('pointercancel', finish);
        track.addEventListener('click', event => {
            if (blockClick) { event.preventDefault(); event.stopImmediatePropagation(); blockClick = false; }
        }, true);
    }
    function bindDrag(card) {
        card.addEventListener('pointerdown', event => {
            if (event.button !== 0 || !screens().canRemove(card.dataset.id)) return;
            hideDelete();
            suppressClick = false;
            const item = { id: event.pointerId, x: event.clientX, y: event.clientY, card };
            card.style.setProperty('--hold-progress', '0');
            card.classList.add('is-holding');
            item.timer = setTimeout(() => {
                if (gesture !== item) return;
                item.held = true; card.classList.remove('is-holding'); suppressClick = true; showDelete(card);
            }, 450);
            gesture = item;
        });
        card.addEventListener('contextmenu', event => {
            if (!screens().canRemove(card.dataset.id)) return;
            event.preventDefault(); showDelete(card);
        });
    }
    function render() {
        release();
        const token = generation;
        viewport.replaceChildren();
        cards = [];
        groups = screens().collections();
        if (!groups.length) {
            const empty = document.createElement('div');
            empty.className = 'hs-empty';
            empty.innerHTML = '<h2>Aún no tienes configuraciones</h2><p>Crea una para guardarla y volver a ella cuando quieras.</p>';
            viewport.append(empty);
        }
        dialog.querySelector('.hs-edit').hidden = !groups.length;
        dialog.querySelector('.hs-restore').hidden = !screens().hasHidden();
        resize = new ResizeObserver(entries => entries.forEach(entry => {
            if (entry.target.classList.contains('hs-preview')) sizePreview(entry.target);
            else entry.target.updateArrows?.();
        }));
        lazy = new IntersectionObserver(entries => entries.forEach(entry => {
            const card = entry.target;
            card.isVisible = entry.isIntersecting;
            if (entry.isIntersecting) {
                loadPreview(card, token);
                const frame = card.querySelector('iframe');
                if (frame?.particles) startParticles(frame);
            } else {
                const frame = card.querySelector('iframe');
                if (frame) stopParticles(frame);
            }
        }), { root: viewport, rootMargin: '120px 0px', threshold: .01 });
        groups.forEach(group => {
            const section = document.createElement('section');
            section.className = 'hs-collection';
            const header = document.createElement('div');
            header.className = 'hs-collection-header';
            const title = document.createElement('h2');
            title.textContent = group.name;
            const arrows = document.createElement('div');
            arrows.className = 'hs-collection-arrows';
            const track = document.createElement('div');
            track.className = 'hs-track';
            enableTrackDrag(track);
            const move = direction => track.scrollBy({ left: direction * track.clientWidth * .8, behavior: reduced() ? 'instant' : 'smooth' });
            for (const [direction, name] of [[-1, 'chevron-left'], [1, 'chevron-right']]) {
                const button = document.createElement('button');
                button.type = 'button'; button.className = 'hs-icon';
                button.setAttribute('aria-label', direction < 0 ? 'Anterior en ' + group.name : 'Siguiente en ' + group.name);
                button.innerHTML = icon(name);
                button.onclick = () => move(direction);
                arrows.append(button);
            }
            header.append(title, arrows);
            section.append(header, track);
            viewport.append(section);
            group.items.forEach(item => {
                const itemWrap = document.createElement('div');
                itemWrap.className = 'hs-item';
                const card = document.createElement('button');
                card.type = 'button'; card.className = 'hs-card'; card.dataset.id = item.id; card.dataset.name = item.name;
                card.setAttribute('aria-label', 'Aplicar ' + item.name);
                const preview = document.createElement('span');
                preview.className = 'hs-preview'; preview.style.aspectRatio = innerWidth + ' / ' + innerHeight;
                const name = document.createElement('span');
                name.className = 'hs-card-name'; name.textContent = item.name;
                card.append(preview, name);
                const edit = document.createElement('button');
                edit.type = 'button'; edit.className = 'hs-card-edit hs-icon';
                edit.setAttribute('aria-label', 'Personalizar ' + item.name);
                edit.innerHTML = icon('sliders-horizontal');
                edit.onclick = () => applyAndClose(item.id, true);
                itemWrap.append(card, edit);
                track.append(itemWrap); cards.push(card);
                resize.observe(preview); lazy.observe(card); bindDrag(card);
                card.addEventListener('focus', () => select(card));
                card.onclick = () => {
                    if (suppressClick) { suppressClick = false; return; }
                    if (item.id === '__current') { close(false); return; }
                    hideDelete(); applyAndClose(item.id, false);
                };
            });
            const updateArrows = () => {
                arrows.children[0].disabled = track.scrollLeft < 2;
                arrows.children[1].disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
            };
            track.addEventListener('scroll', () => {
                updateArrows();
                const center = track.getBoundingClientRect().left + track.clientWidth / 2;
                const nearest = [...track.querySelectorAll('.hs-card')].reduce((best, card) => {
                    const r = card.getBoundingClientRect(), distance = Math.abs(r.left + r.width / 2 - center);
                    return !best || distance < best.distance ? { card, distance } : best;
                }, null);
                if (nearest) select(nearest.card);
                updateStageArrows();
            }, { passive: true });
            track.updateArrows = updateArrows;
            resize.observe(track);
            requestAnimationFrame(updateArrows);
            section.updateArrows = updateArrows;
        });
        const stageControls = document.createElement('div');
        stageControls.className = 'hs-stage-controls';
        stageControls.innerHTML = '<button type="button" class="hs-stage-prev hs-icon" aria-label="Anterior">' + icon('chevron-left') + '</button>' +
            '<button type="button" class="hs-stage-next hs-icon" aria-label="Siguiente">' + icon('chevron-right') + '</button>' +
            '<button type="button" class="hs-stage-close hs-icon" aria-label="Cerrar">' + icon('x') + '</button>';
        viewport.append(stageControls);
        stageControls.querySelector('.hs-stage-prev').onclick = () => moveStage(-1);
        stageControls.querySelector('.hs-stage-next').onclick = () => moveStage(1);
        stageControls.querySelector('.hs-stage-close').onclick = () => close();
        selected = null;
        const active = cards.find(card => card.dataset.id === screens().currentId()) || cards[0];
        select(active);
        updateStageArrows();
        if (active) {
            const track = active.closest('.hs-track');
            const cardRect = active.getBoundingClientRect(), trackRect = track.getBoundingClientRect();
            track.scrollLeft += cardRect.left - trackRect.left - (track.clientWidth - cardRect.width) / 2;
            active.closest('.hs-collection').scrollIntoView({ block: 'nearest' });
            loadPreview(active, token);
        }
        icons();
    }
    function moveStage(direction) {
        const index = cards.indexOf(selected);
        const card = cards[index + direction];
        if (!card) return;
        const track = card.closest('.hs-track'), r = card.getBoundingClientRect(), t = track.getBoundingClientRect();
        track.scrollBy({ left: r.left + r.width / 2 - t.left - t.width / 2, behavior: reduced() ? 'instant' : 'smooth' });
        select(card);
    }
    function updateStageArrows() {
        if (!dialog) return;
        const index = cards.indexOf(selected);
        const prev = dialog.querySelector('.hs-stage-prev'), next = dialog.querySelector('.hs-stage-next');
        if (prev) prev.hidden = index <= 0;
        if (next) next.hidden = index >= cards.length - 1;
    }
    function finishClose(editor = false) {
        dialog.close();
        dialog.classList.remove('is-visible', 'is-leaving', 'is-editor');
        document.body.classList.remove('screen-selector-open');
        release();
        closing = false;
        if (editor) window.focusWallpaperEditor?.();
        else (openingFocus?.isConnected ? openingFocus : trigger)?.focus({ preventScroll: true });
    }
    async function close(editor = false, id = null) {
        if (!dialog?.open || closing) return;
        closing = true;
        if (editor) {
            try { await screens().edit(id === '__current' ? null : id, { fromSelector: true, returnFocus: openingFocus }); }
            catch (error) {
                closing = false;
                notice(error.message || 'No se pudo abrir la configuración.');
                return;
            }
        }
        document.body.classList.remove('screen-selector-open');
        dialog.classList.add('is-leaving');
        if (editor) {
            // The editor animates the real home surface. Remove the modal top layer
            // immediately so its thumbnail never competes with the live preview.
            finishClose(true);
            return;
        }
        if (reduced()) { finishClose(false); return; }
        setTimeout(() => finishClose(false), 350);
    }
    async function applyAndClose(id, edit) {
        if (closing || dialog.classList.contains('is-busy')) return;
        if (edit) { close(true, id); return; }
        dialog.classList.add('is-busy');
        try {
            await screens().apply(id);
            close(false);
        } catch (error) { notice(error.message || 'No se pudo aplicar la pantalla.'); }
        finally { dialog.classList.remove('is-busy'); }
    }
    function ask(kind, id) {
        if (!prompt) {
            prompt = document.createElement('dialog');
            prompt.className = 'hs-prompt';
            document.body.append(prompt);
        }
        const removing = kind === 'delete';
        prompt.innerHTML = '<form><div class="hs-prompt-icon">' + icon(removing ? 'trash-2' : 'panels-top-left') + '</div>' +
            '<h2>' + (removing ? 'Eliminar pantalla' : 'Crear personalización') + '</h2><p>' +
            (removing ? 'Se eliminará esta configuración guardada.' : 'Crea una configuración.') + '</p>' +
            (removing ? '' : '<label>Nombre<input name="name" maxlength="40" required autocomplete="off"></label>') +
            '<div class="hs-prompt-actions"><button type="button" class="hs-cancel">Cancelar</button><button type="submit" class="hs-confirm">' +
            (removing ? 'Eliminar' : 'Crear y personalizar') + '</button></div><p class="hs-prompt-status" role="status"></p></form>';
        const form = prompt.querySelector('form'), input = form.querySelector('input');
        if (input) input.value = 'Personalización ' + (screens().list().filter(p => p.type === 'preset').length + 1);
        form.querySelector('.hs-cancel').onclick = () => prompt.close();
        form.onsubmit = async event => {
            event.preventDefault();
            const button = form.querySelector('.hs-confirm'); button.disabled = true;
            try {
                if (removing) {
                    await screens().remove(id); prompt.close(); hideDelete(); render(); notice('Pantalla eliminada.');
                } else {
                    const name = input.value.trim();
                    if (!name) return;
                    const created = screens().create(name, id);
                    prompt.close(); await applyAndClose(created, true);
                }
            } catch (error) { form.querySelector('.hs-prompt-status').textContent = error.message || 'No se pudo guardar.'; }
            finally { button.disabled = false; }
        };
        icons(); prompt.showModal();
        if (input) { input.focus(); input.select(); }
        else form.querySelector('.hs-cancel').focus();
    }
    function build() {
        dialog = document.createElement('dialog');
        dialog.className = 'hs-dialog';
        dialog.setAttribute('aria-label', 'Cambiar pantalla');
        dialog.innerHTML = '<div class="hs-surface"></div><div class="hs-content"><header class="hs-header"><div><h1>Configuraciones</h1><p>Tu pantalla de inicio</p></div>' +
            '<button type="button" class="hs-restore" hidden>' + icon('rotate-ccw') + ' Restaurar fondos</button>' +
            '<button type="button" class="hs-close hs-icon" aria-label="Cerrar selector">' + icon('x') + '</button></header>' +
            '<main class="hs-viewport"></main><footer class="hs-footer"><span class="hs-selection"></span>' +
            '<button type="button" class="hs-edit">' + icon('sliders-horizontal') + ' Personalizar</button>' +
            '<button type="button" class="hs-create" aria-label="Crear nuevo">' + icon('plus') + '<span>Crear nuevo</span></button><p class="hs-status" role="status"></p></footer>' +
            '<div class="hs-delete-zone" hidden><button type="button" class="hs-delete">' + icon('trash-2') + ' Eliminar</button>' +
            '<button type="button" class="hs-delete-cancel hs-icon" aria-label="Cancelar eliminación">' + icon('x') + '</button></div></div>';
        document.body.append(dialog);
        viewport = dialog.querySelector('.hs-viewport');
        dialog.querySelector('.hs-close').onclick = () => close();
        dialog.querySelector('.hs-edit').onclick = () => selected ? applyAndClose(selected.dataset.id, true) : close(true, null);
        dialog.querySelector('.hs-create').onclick = () => close(true, null);
        dialog.querySelector('.hs-restore').onclick = () => { screens().restoreBuiltins(); render(); notice('Fondos integrados restaurados.'); };
        dialog.querySelector('.hs-delete').onclick = () => ask('delete', dialog.querySelector('.hs-delete-zone').dataset.id);
        dialog.querySelector('.hs-delete-cancel').onclick = hideDelete;
        dialog.addEventListener('cancel', event => {
            event.preventDefault();
            if (!dialog.querySelector('.hs-delete-zone').hidden) hideDelete(); else close();
        });
        dialog.addEventListener('keydown', event => {
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                event.preventDefault(); moveStage(event.key === 'ArrowLeft' ? -1 : 1);
            } else if (event.key === 'Delete' && selected && screens().canRemove(selected.dataset.id)) {
                event.preventDefault(); showDelete(selected); dialog.querySelector('.hs-delete').focus();
            }
        });
        document.addEventListener('pointermove', event => {
            if (!gesture || gesture.id !== event.pointerId) return;
            if (!gesture.held && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 12) {
                clearTimeout(gesture.timer); gesture.card.classList.remove('is-holding'); gesture = null;
            } else if (gesture.held && event.clientY < gesture.y - 35) {
                showDelete(gesture.card);
                if (!ghost) {
                    ghost = document.createElement('div'); ghost.className = 'hs-drag-ghost';
                    ghost.textContent = gesture.card.dataset.name; dialog.append(ghost);
                }
                ghost.style.left = event.clientX + 'px'; ghost.style.top = event.clientY + 'px';
            }
        }, { passive: true });
        const end = event => {
            if (!gesture || gesture.id !== event.pointerId) return;
            clearTimeout(gesture.timer);
            gesture.card.classList.remove('is-holding');
            if (gesture.held) {
                suppressClick = true;
                const zone = dialog.querySelector('.hs-delete-zone');
                const bounds = zone.getBoundingClientRect();
                if (ghost && !zone.hidden && event.type === 'pointerup' &&
                    event.clientX >= bounds.left && event.clientX <= bounds.right &&
                    event.clientY >= bounds.top && event.clientY <= bounds.bottom) ask('delete', gesture.card.dataset.id);
                setTimeout(() => { suppressClick = false; }, 350);
            }
            ghost?.remove(); ghost = null; gesture = null;
        };
        document.addEventListener('pointerup', end, { passive: true });
        document.addEventListener('pointercancel', end, { passive: true });
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) particleLoops.forEach((_, frame) => stopParticles(frame));
            else if (dialog.open) cards.filter(c => c.isVisible).forEach(c => {
                const frame = c.querySelector('iframe'); if (frame?.particles) startParticles(frame);
            });
        });
        window.addEventListener('resize', () => {
            if (dialog.open) viewport.querySelectorAll('.hs-preview').forEach(sizePreview);
        });
        setInterval(() => {
            if (!dialog.open) return;
            cards.filter(card => card.isVisible).forEach(card => {
                const frame = card.querySelector('iframe'), doc = frame?.contentDocument;
                const clock = doc?.getElementById('digitalClock');
                if (clock) clock.textContent = clockText(frame.appearance || {});
                const date = doc?.getElementById('date');
                if (date) date.textContent = document.getElementById('date')?.textContent || '';
            });
        }, 1000);
        icons();
    }
    window.openHomescreenProfiles = () => {
        if (!screens()) return;
        if (!dialog) build();
        if (dialog.open) return;
        const ratio = () => {
            dialog.style.setProperty('--hs-ratio', String(innerWidth / innerHeight));
            const stage = dialog.querySelector('.hs-viewport');
            const width = Math.min(innerWidth * (innerWidth <= 600 ? .86 : .76),
                (innerHeight - (innerWidth <= 600 ? 110 : 120)) * innerWidth / innerHeight, 1400);
            document.body.style.setProperty('--wp-mobile-scale', String(Math.min(.88, .36 * innerHeight / innerWidth)));
        };
        ratio();
        if (!dialog.dataset.ratioBound) {
            window.addEventListener('resize', ratio);
            dialog.dataset.ratioBound = 'true';
        }
        if (document.getElementById('setPanel')?.classList.contains('active')) window.closeHomescreenSettings?.();
        openingFocus = document.activeElement;
        closing = false;
        hideDelete(); notice('');
        dialog.classList.remove('is-visible', 'is-leaving', 'is-editor');
        dialog.showModal();
        render();
        requestAnimationFrame(() => requestAnimationFrame(() => {
            if (!dialog.open || closing) return;
            dialog.classList.add('is-visible');
            dialog.querySelector('.hs-close').focus({ preventScroll: true });
        }));
    };
    window.HomescreenProfileBackup = {
        export() {
            try { return JSON.parse(localStorage.getItem('homescreenProfilesV1') || 'null'); }
            catch { return null; }
        },
        import(data) {
            if (data?.version !== 1 || !Array.isArray(data.profiles) || !data.profiles.length ||
                !data.profiles.every(p => p && typeof p.id === 'string' && typeof p.name === 'string' && p.config && typeof p.config === 'object') ||
                !data.profiles.some(p => p.id === data.active)) throw new Error('Perfiles anteriores inválidos.');
            localStorage.setItem('homescreenProfilesV1', JSON.stringify(data));
            localStorage.setItem('homescreenActiveProfile', data.active);
        }
    };
    window.addEventListener('load', () => {
        trigger = document.createElement('button');
        trigger.type = 'button'; trigger.className = 'hs-trigger';
        trigger.setAttribute('aria-label', 'Cambiar pantalla');
        trigger.innerHTML = icon('panels-top-left') + '<span>Cambiar pantalla</span>';
        trigger.onclick = () => window.openHomescreenProfiles();
        document.body.append(trigger);
        document.addEventListener('pointermove', event => {
            if (event.pointerType === 'mouse') trigger.classList.toggle('is-near',
                event.clientX > innerWidth - 64 && Math.abs(event.clientY - innerHeight / 2) < 70);
        }, { passive: true });
        document.documentElement.addEventListener('pointerleave', () => trigger.classList.remove('is-near'));
        const content = document.querySelector('#settingsGroup-wallpaper .settings-accordion-content');
        if (content) {
            const button = document.createElement('button');
            button.type = 'button'; button.className = 'settings-action-btn';
            button.innerHTML = icon('panels-top-left') + ' Cambiar pantalla';
            button.onclick = () => window.openHomescreenProfiles();
            content.prepend(button);
        }
        icons();
    });
})();
