(() => {
    const screens = () => window.HomescreenScreens;
    const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('super-performance');
    const icon = name => '<i data-lucide="' + name + '" aria-hidden="true"></i>';
    const icons = () => window.lucide?.createIcons();
    let dialog, viewport, trigger, prompt, selected, groups = [], cards = [], urls = [], generation = 0;
    let lazy, resize, gesture, ghost, suppressClick = false, closing = false, openingFocus;
    const particleLoops = new Map();

    function previewDocument(data) {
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
        doc.body.className = [...document.body.classList].filter(c => /^(layout-|no-blur|super-performance)/.test(c)).join(' ');
        doc.body.style.backgroundColor = root.getPropertyValue('--bg').trim() || '#121212';
        const backdrop = doc.createElement('div');
        backdrop.id = 'wallpaperBackdrop';
        backdrop.style.opacity = '1';
        if (data.blob) {
            const url = URL.createObjectURL(data.blob);
            urls.push(url);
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
                clock.style.fontFamily = fontStack;
                const scale = (Number(a.wallpaperClockSize) || 100) / 100;
                clock.style.fontSize = 'clamp(2rem,' + (12 * scale) + 'vw,' + (6 * scale) + 'rem)';
                clock.classList.toggle('clock-hide-seconds', a.showSeconds === 'false');
            }
            const digital = home.querySelector('#digitalClock');
            if (digital) digital.textContent = clockText(a);
            if (a.wallpaperShowDate === 'false') home.querySelector('#date')?.remove();
            const battery = home.querySelector('#batteryStatus');
            if (battery) battery.style.display = a.showBattery === 'true' ? 'inline-flex' : 'none';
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
    function notice(message) { dialog.querySelector('.hs-status').textContent = message || ''; }
    function select(card) {
        if (!card || selected === card) return;
        selected = card;
        cards.forEach(item => item.classList.toggle('is-selected', item === card));
        dialog.querySelector('.hs-selection').textContent = card.dataset.name;
    }
    function hideDelete() { dialog.querySelector('.hs-delete-zone').hidden = true; }
    function showDelete(card) {
        if (!screens().canRemove(card.dataset.id)) return;
        const zone = dialog.querySelector('.hs-delete-zone');
        zone.dataset.id = card.dataset.id;
        zone.hidden = false;
    }
    function bindDrag(card) {
        card.addEventListener('pointerdown', event => {
            if (event.button !== 0 || !screens().canRemove(card.dataset.id)) return;
            hideDelete();
            suppressClick = false;
            const item = { id: event.pointerId, x: event.clientX, y: event.clientY, card };
            item.timer = setTimeout(() => {
                if (gesture !== item) return;
                item.held = true; suppressClick = true; showDelete(card);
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
                card.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') select(card); });
                card.addEventListener('focus', () => select(card));
                card.onclick = () => {
                    if (suppressClick) { suppressClick = false; return; }
                    hideDelete(); applyAndClose(item.id, false);
                };
            });
            const updateArrows = () => {
                arrows.children[0].disabled = track.scrollLeft < 2;
                arrows.children[1].disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
            };
            track.addEventListener('scroll', updateArrows, { passive: true });
            track.updateArrows = updateArrows;
            resize.observe(track);
            requestAnimationFrame(updateArrows);
            section.updateArrows = updateArrows;
        });
        selected = null;
        const active = cards.find(card => card.dataset.id === screens().currentId()) || cards[0];
        select(active);
        if (active) {
            const track = active.closest('.hs-track');
            const cardRect = active.getBoundingClientRect(), trackRect = track.getBoundingClientRect();
            track.scrollLeft += cardRect.left - trackRect.left - (track.clientWidth - cardRect.width) / 2;
            active.closest('.hs-collection').scrollIntoView({ block: 'nearest' });
            loadPreview(active, token);
        }
        icons();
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
    function close(editor = false) {
        if (!dialog?.open || closing) return;
        closing = true;
        if (editor) {
            window.openWallpaperEditor?.({ fromSelector: true, returnFocus: openingFocus });
        }
        document.body.classList.remove('screen-selector-open');
        dialog.classList.add('is-leaving');
        if (editor) dialog.classList.add('is-editor');
        if (reduced()) { finishClose(editor); return; }
        setTimeout(() => finishClose(editor), editor ? 260 : 530);
    }
    async function applyAndClose(id, edit) {
        if (closing || dialog.classList.contains('is-busy')) return;
        dialog.classList.add('is-busy');
        try {
            await screens().apply(id);
            close(edit);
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
            (removing ? 'Se quitará de la galería. Los fondos integrados se pueden restaurar.' : 'Crea una personalización a partir del fondo seleccionado.') + '</p>' +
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
        dialog.innerHTML = '<div class="hs-surface"></div><div class="hs-content"><header class="hs-header"><div><h1>Fondos</h1><p>Explora las colecciones</p></div>' +
            '<button type="button" class="hs-restore" hidden>' + icon('rotate-ccw') + ' Restaurar fondos</button>' +
            '<button type="button" class="hs-close hs-icon" aria-label="Cerrar selector">' + icon('x') + '</button></header>' +
            '<main class="hs-viewport"></main><footer class="hs-footer"><span class="hs-selection"></span>' +
            '<button type="button" class="hs-edit">' + icon('sliders-horizontal') + ' Personalizar</button>' +
            '<button type="button" class="hs-create">' + icon('plus') + ' Crear nuevo</button><p class="hs-status" role="status"></p></footer>' +
            '<div class="hs-delete-zone" hidden><button type="button" class="hs-delete">' + icon('trash-2') + ' Eliminar</button>' +
            '<button type="button" class="hs-delete-cancel hs-icon" aria-label="Cancelar eliminación">' + icon('x') + '</button></div></div>';
        document.body.append(dialog);
        viewport = dialog.querySelector('.hs-viewport');
        dialog.querySelector('.hs-close').onclick = () => close();
        dialog.querySelector('.hs-edit').onclick = () => selected && applyAndClose(selected.dataset.id, true);
        dialog.querySelector('.hs-create').onclick = () => selected && ask('create', selected.dataset.id);
        dialog.querySelector('.hs-restore').onclick = () => { screens().restoreBuiltins(); render(); notice('Fondos integrados restaurados.'); };
        dialog.querySelector('.hs-delete').onclick = () => ask('delete', dialog.querySelector('.hs-delete-zone').dataset.id);
        dialog.querySelector('.hs-delete-cancel').onclick = hideDelete;
        dialog.addEventListener('cancel', event => {
            event.preventDefault();
            if (!dialog.querySelector('.hs-delete-zone').hidden) hideDelete(); else close();
        });
        dialog.addEventListener('keydown', event => {
            if (event.key === 'Delete' && selected && screens().canRemove(selected.dataset.id)) {
                event.preventDefault(); showDelete(selected); dialog.querySelector('.hs-delete').focus();
            }
        });
        document.addEventListener('pointermove', event => {
            if (!gesture || gesture.id !== event.pointerId) return;
            if (!gesture.held && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 12) {
                clearTimeout(gesture.timer); gesture = null;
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
            if (gesture.held) { suppressClick = true; setTimeout(() => { suppressClick = false; }, 350); }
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
        if (document.getElementById('setPanel')?.classList.contains('active')) window.closeHomescreenSettings?.();
        openingFocus = document.activeElement;
        closing = false;
        hideDelete(); notice('');
        dialog.classList.remove('is-visible', 'is-leaving', 'is-editor');
        dialog.showModal();
        render();
        requestAnimationFrame(() => requestAnimationFrame(() => {
            if (!dialog.open || closing) return;
            document.body.classList.add('screen-selector-open');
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
