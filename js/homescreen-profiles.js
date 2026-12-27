(() => {
    const STORE = 'homescreenProfilesV1';
    const ACTIVE = 'homescreenActiveProfile';
    const shared = new Set(['wallpaperGallery', 'wallpaperAppearances', 'customApps', 'appUsageStats']);
    let dialog, state, selected, status, scrollTimer;
    const previewObservers = new Set();
    function renderPreview(preview, config, background, html) {
        if (!preview.isConnected) return;
        const frame = document.createElement('iframe');
        frame.title = 'Vista previa de pantalla';
        frame.tabIndex = -1;
        frame.setAttribute('sandbox', 'allow-same-origin');
        const doc = document.implementation.createHTMLDocument('Vista previa');
        const base = doc.createElement('base');
        base.href = new URL('./', location.href).href;
        doc.head.append(base);
        const sheet = doc.createElement('link');
        sheet.rel = 'stylesheet';
        sheet.href = new URL('styles.css', base.href).href;
        doc.head.append(sheet);
        doc.body.dataset.backgroundType = config.backgroundType || 'none';
        doc.body.className = 'layout-' + (config.layoutMode || 'grid');
        doc.body.style.cssText = 'margin:0;overflow:hidden;';
        const backdrop = doc.createElement('div');
        backdrop.id = 'wallpaperBackdrop';
        backdrop.style.opacity = '1';
        backdrop.style.background = background || window.HomescreenWallpaper?.types.find(t => t.type === config.backgroundType)?.background || '#121212';
        doc.body.append(backdrop);
        if (html) {
            const nested = doc.createElement('iframe');
            nested.setAttribute('sandbox', 'allow-scripts');
            nested.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;';
            nested.srcdoc = html;
            doc.body.append(nested);
        }
        const home = document.querySelector('.ui-layer')?.cloneNode(true);
        if (home) {
            let hidden = [];
            try { hidden = JSON.parse(config.hiddenAppUrls || '[]'); } catch {}
            home.querySelectorAll('[data-url]').forEach(card => {
                if (hidden.includes(card.dataset.url)) card.remove();
            });
            const clock = home.querySelector('#clock');
            if (clock) {
                clock.classList.remove('clock-digital', 'clock-analog-wide', 'clock-analog-hands');
                clock.classList.add('clock-' + (config.clockStyle || 'digital'));
                clock.style.color = config.wallpaperClockColor || '#fff';
                clock.style.fontFamily = config.fontFamily || 'Outfit';
                clock.style.fontSize = (Number(config.wallpaperClockSize) || 100) / 100 * 6 + 'rem';
                clock.classList.toggle('clock-hide-seconds', config.showSeconds === 'false');
            }
            const digital = home.querySelector('#digitalClock');
            if (digital) digital.textContent = new Date().toLocaleTimeString('es-ES', {
                hour: '2-digit', minute: '2-digit', second: config.showSeconds === 'false' ? undefined : '2-digit',
                hour12: config.timeFormat === '12'
            });
            const date = home.querySelector('#date');
            if (date && config.wallpaperShowDate === 'false') date.remove();
            const battery = home.querySelector('#batteryStatus');
            if (battery) battery.style.display = config.showBattery === 'true' ? 'inline-flex' : 'none';
            const greeting = home.querySelector('.greeting-wrapper');
            if (greeting && config.hideWelcome === 'true') greeting.style.display = 'none';
            doc.body.append(home);
        }
        frame.srcdoc = '<!doctype html>' + doc.documentElement.outerHTML;
        preview.replaceChildren(frame);
        const resize = () => {
            const scale = preview.clientWidth / window.innerWidth;
            preview.style.aspectRatio = window.innerWidth + ' / ' + window.innerHeight;
            frame.style.width = window.innerWidth + 'px';
            frame.style.height = window.innerHeight + 'px';
            frame.style.transform = 'scale(' + scale + ')';
        };
        const observer = new ResizeObserver(resize);
        observer.observe(preview);
        previewObservers.add(observer);
        resize();
    }
    const api = () => window.HomescreenPreferences;
    const settings = () => Object.fromEntries(Object.entries(api().capture()).filter(([key]) => !shared.has(key)));
    const id = () => 'profile-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    function save() {
        localStorage.setItem(STORE, JSON.stringify(state));
        localStorage.setItem(ACTIVE, state.active);
    }
    function load() {
        try {
            const data = JSON.parse(localStorage.getItem(STORE) || 'null');
            if (data?.version === 1 && Array.isArray(data.profiles) && data.profiles.some(p => p.id === data.active && p.config)) return data;
        } catch { /* Start with the current configuration. */ }
        const first = { id: id(), name: 'Personal', icon: 'house', config: settings() };
        const data = { version: 1, active: first.id, profiles: [first] };
        localStorage.setItem(STORE, JSON.stringify(data));
        localStorage.setItem(ACTIVE, first.id);
        return data;
    }
    function captureActive() {
        const active = state.profiles.find(p => p.id === state.active);
        if (active) active.config = settings();
    }
    function render() {
        const list = dialog.querySelector('.hp-list');
        list.replaceChildren();
        state.profiles.forEach(profile => {
            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'hp-card';
            card.setAttribute('aria-pressed', String(profile.id === selected));
            const preview = document.createElement('span');
            preview.className = 'hp-preview';
            const type = profile.config.backgroundType;
            preview.dataset.background = profile.config.wallpaperGalleryActive ? 'gallery' : type;
            const name = document.createElement('strong');
            name.textContent = profile.name;
            const badge = document.createElement('small');
            badge.textContent = profile.id === state.active ? 'Activo' : 'Perfil';
            card.append(preview, name, badge);
            card.dataset.profileId = profile.id;
            card.onclick = () => {
                selected = profile.id;
                if (selected === state.active) { dialog.close(); return; }
                activateSelected(false);
            };
            list.append(card);
            if (profile.config.wallpaperGalleryActive && typeof getBackgroundAsset === 'function') {
                getBackgroundAsset('gallery:' + profile.config.wallpaperGalleryActive).then(asset => {
                    if (!preview.isConnected) return;
                    if (asset?.blob) {
                        const url = URL.createObjectURL(asset.blob);
                        preview.dataset.objectUrl = url;
                        renderPreview(preview, profile.config, 'center / cover no-repeat url("' + url + '")');
                    } else renderPreview(preview, profile.config, null, asset?.html);
                }).catch(() => {});
            } else if (profile.config.backgroundType === 'custom' && typeof getBackgroundAsset === 'function') {
                getBackgroundAsset('original').then(asset => {
                    if (!preview.isConnected) return;
                    if (asset?.blob) {
                        const url = URL.createObjectURL(asset.blob);
                        preview.dataset.objectUrl = url;
                        renderPreview(preview, profile.config, 'center / cover no-repeat url("' + url + '")');
                    } else renderPreview(preview, profile.config);
                }).catch(() => {});
            } else renderPreview(preview, profile.config);
        });
        const dots = dialog.querySelector('.hp-dots');
        dots.replaceChildren();
        state.profiles.forEach((profile, index) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.setAttribute('aria-label', 'Ir a ' + profile.name);
            dot.onclick = () => selectCard(index);
            dots.append(dot);
        });
        markSelected(selected);
        if (window.lucide) lucide.createIcons();
    }
    function releasePreviews() {
        previewObservers.forEach(observer => observer.disconnect());
        previewObservers.clear();
        dialog.querySelectorAll('[data-object-url]').forEach(el => URL.revokeObjectURL(el.dataset.objectUrl));
    }
    function refresh() {
        releasePreviews();
        render();
        requestAnimationFrame(() => selectCard(state.profiles.findIndex(p => p.id === selected), false));
    }
    function selectCard(index, smooth = true) {
        const cards = [...dialog.querySelectorAll('.hp-card')];
        const card = cards[Math.max(0, Math.min(index, cards.length - 1))];
        if (!card) return;
        const list = dialog.querySelector('.hp-list');
        const cardRect = card.getBoundingClientRect();
        const listRect = list.getBoundingClientRect();
        list.scrollTo({ left: list.scrollLeft + cardRect.left + cardRect.width / 2 - listRect.left - list.clientWidth / 2,
            behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant' });
        markSelected(card.dataset.profileId);
    }
    function markSelected(profileId) {
        selected = profileId;
        const cards = [...dialog.querySelectorAll('.hp-card')];
        cards.forEach(card => card.setAttribute('aria-pressed', String(card.dataset.profileId === selected)));
        const index = cards.findIndex(card => card.dataset.profileId === selected);
        dialog.querySelector('.hp-prev').disabled = index <= 0;
        dialog.querySelector('.hp-next').disabled = index >= cards.length - 1;
        dialog.querySelector('.hp-delete').disabled = selected === state.active || cards.length < 2;
        dialog.querySelector('.hp-count').textContent = (index + 1) + ' / ' + cards.length;
        dialog.querySelectorAll('.hp-dots button').forEach((dot, i) => dot.setAttribute('aria-current', String(i === index)));
    }
    function moveCard(direction) {
        const index = state.profiles.findIndex(p => p.id === selected);
        selectCard(index + direction);
    }
    function activateSelected(edit) {
        action(() => {
            captureActive();
            const target = state.profiles.find(p => p.id === selected);
            if (!target) return;
            if (target.id === state.active) {
                dialog.close();
                if (edit) window.openWallpaperEditor?.();
                return;
            }
            save();
            api().apply(target.config);
            state.active = target.id;
            save();
            if (edit) sessionStorage.setItem('homescreenEditProfile', 'true');
            location.reload();
        });
    }
    function action(fn) {
        try { fn(); } catch (error) { status.textContent = error.message || 'No se pudo guardar el perfil.'; }
    }
    function build() {
        dialog = document.createElement('dialog');
        dialog.id = 'homescreenProfiles';
        dialog.className = 'hp-dialog';
        dialog.setAttribute('aria-label', 'Perfiles de Homescreen');
        dialog.innerHTML = '<header class="hp-header"><h2>Colecciones</h2><button type="button" class="modal-btn secondary hp-close" aria-label="Cerrar"><i data-lucide="x"></i></button></header>' +
            '<div class="hp-carousel"><button type="button" class="hp-arrow hp-prev" aria-label="Perfil anterior"><i data-lucide="chevron-left"></i></button><div class="hp-list" aria-label="Galería de perfiles"></div><button type="button" class="hp-arrow hp-next" aria-label="Perfil siguiente"><i data-lucide="chevron-right"></i></button></div><div class="hp-count" aria-live="polite"></div><div class="hp-dots" aria-label="Elegir perfil"></div>' +
            '<details class="hp-actions"><summary aria-label="Opciones del perfil"><i data-lucide="ellipsis"></i></summary>' +
            '<div><button type="button" class="settings-action-btn hp-copy">Duplicar</button>' +
            '<button type="button" class="settings-action-btn hp-rename">Renombrar</button><button type="button" class="settings-action-btn hp-delete">Eliminar</button></div></details>' +
            '<form class="hp-name-form" hidden><label>Nombre del perfil<input maxlength="40" required></label><button class="modal-btn secondary" type="submit">Guardar nombre</button><button class="modal-btn secondary hp-form-cancel" type="button">Cancelar</button></form>' +
            '<p class="hp-status" role="status"></p><footer class="hp-footer"><button type="button" class="modal-btn secondary hp-edit">Personalizar</button><button type="button" class="hp-new" aria-label="Crear perfil"><i data-lucide="plus"></i></button></footer>';
        document.body.append(dialog);
        status = dialog.querySelector('.hp-status');
        const form = dialog.querySelector('.hp-name-form');
        const input = form.querySelector('input');
        let naming;
        const ask = mode => {
            naming = mode;
            input.value = mode === 'rename' ? state.profiles.find(p => p.id === selected).name : mode === 'copy' ? state.profiles.find(p => p.id === selected).name + ' copia' : '';
            form.hidden = false;
            input.focus();
            input.select();
        };
        form.onsubmit = event => {
            event.preventDefault();
            const name = input.value.trim();
            if (!name) return;
            action(() => {
                captureActive();
                if (naming === 'rename') state.profiles.find(p => p.id === selected).name = name;
                else {
                    const source = state.profiles.find(p => p.id === selected);
                    const config = naming === 'copy' ? { ...source.config } : Object.fromEntries(Object.entries(api().defaults()).filter(([key]) => !shared.has(key)));
                    const profile = { id: id(), name, icon: 'house', config };
                    state.profiles.push(profile);
                    selected = profile.id;
                }
                save();
                form.hidden = true;
                refresh();
            });
        };
        dialog.querySelector('.hp-form-cancel').onclick = () => { form.hidden = true; };
        dialog.querySelector('.hp-close').onclick = () => dialog.close();
        dialog.querySelector('.hp-new').onclick = () => ask('new');
        dialog.querySelector('.hp-copy').onclick = () => ask('copy');
        dialog.querySelector('.hp-rename').onclick = () => ask('rename');
        dialog.querySelector('.hp-delete').onclick = () => {
            if (selected === state.active || !confirm('¿Eliminar este perfil?')) return;
            action(() => {
                captureActive();
                state.profiles = state.profiles.filter(p => p.id !== selected);
                selected = state.active;
                save(); refresh();
            });
        };
        dialog.querySelector('.hp-edit').onclick = () => activateSelected(true);
        dialog.querySelector('.hp-prev').onclick = () => moveCard(-1);
        dialog.querySelector('.hp-next').onclick = () => moveCard(1);
        const list = dialog.querySelector('.hp-list');
        list.addEventListener('scroll', () => {
            clearTimeout(scrollTimer);
            scrollTimer = setTimeout(() => {
                const center = list.getBoundingClientRect().left + list.clientWidth / 2;
                const cards = [...list.querySelectorAll('.hp-card')];
                const nearest = cards.reduce((best, card) => {
                    const rect = card.getBoundingClientRect();
                    const distance = Math.abs(rect.left + rect.width / 2 - center);
                    return !best || distance < best.distance ? { card, distance } : best;
                }, null);
                if (nearest) markSelected(nearest.card.dataset.profileId);
            }, 100);
        }, { passive: true });
        dialog.addEventListener('keydown', event => {
            if (event.target.closest('input, textarea')) return;
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                event.preventDefault();
                moveCard(event.key === 'ArrowLeft' ? -1 : 1);
            }
        });
        dialog.addEventListener('close', releasePreviews);
    }
    function openGallery() {
        if (!api()) return;
        if (!dialog) build();
        state = load();
        selected = state.active;
        dialog.querySelector('.hp-name-form').hidden = true;
        status.textContent = '';
        refresh();
        if (!dialog.open) dialog.showModal();
        requestAnimationFrame(() => selectCard(state.profiles.findIndex(p => p.id === selected), false));
    }
    let betaDialog;
    window.openHomescreenProfiles = () => {
        if (!api()) return;
        if (!betaDialog) {
            betaDialog = document.createElement('dialog');
            betaDialog.className = 'hp-beta';
            betaDialog.setAttribute('aria-labelledby', 'hpBetaTitle');
            betaDialog.innerHTML = '<div class="hp-beta-icon"><i data-lucide="alert-triangle"></i></div>' +
                '<h2 id="hpBetaTitle">Perfiles en beta</h2><p>El selector está en desarrollo. Algunos cambios podrían perderse. Guarda una copia de tus ajustes antes de continuar.</p>' +
                '<label><input type="checkbox"> Entiendo el posible riesgo de pérdida de datos</label>' +
                '<div class="hp-beta-actions"><button type="button" class="modal-btn secondary hp-beta-back">Volver</button>' +
                '<button type="button" class="modal-btn hp-beta-confirm" disabled>Continuar</button></div>';
            document.body.append(betaDialog);
            const check = betaDialog.querySelector('input');
            const confirm = betaDialog.querySelector('.hp-beta-confirm');
            check.onchange = () => { confirm.disabled = !check.checked; };
            betaDialog.querySelector('.hp-beta-back').onclick = () => betaDialog.close();
            confirm.onclick = () => {
                if (!check.checked) return;
                betaDialog.close();
                openGallery();
            };
        }
        betaDialog.querySelector('input').checked = false;
        betaDialog.querySelector('.hp-beta-confirm').disabled = true;
        betaDialog.showModal();
        if (window.lucide) lucide.createIcons();
    };
    window.HomescreenProfileBackup = {
        export() {
            const data = load();
            const active = data.profiles.find(p => p.id === data.active);
            active.config = settings();
            return data;
        },
        import(data) {
            if (data?.version !== 1 || !Array.isArray(data.profiles) || !data.profiles.length ||
                !data.profiles.every(p => p && typeof p.id === 'string' && typeof p.name === 'string' &&
                    p.config && typeof p.config === 'object' && !Array.isArray(p.config)) ||
                !data.profiles.some(p => p.id === data.active)) throw new Error('Perfiles de Homescreen inválidos.');
            localStorage.setItem(STORE, JSON.stringify(data));
            localStorage.setItem(ACTIVE, data.active);
        }
    };
    window.addEventListener('load', () => {
        if (!api()) return;
        load();
        if (sessionStorage.getItem('homescreenEditProfile') === 'true') {
            sessionStorage.removeItem('homescreenEditProfile');
            window.openWallpaperEditor?.();
        }
        const group = document.getElementById('settingsGroup-wallpaper');
        const content = group?.querySelector('.settings-accordion-content');
        if (content) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'settings-action-btn';
            button.textContent = 'Abrir perfiles de Homescreen';
            button.onclick = () => window.openHomescreenProfiles();
            content.prepend(button);
        }
    });
})();
