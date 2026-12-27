(() => {
    const galleryKey = 'wallpaperGallery';
    const activeKey = 'wallpaperGalleryActive';
    const appearanceKeys = ['clockStyle', 'fontFamily', 'showSeconds', 'showBattery', 'timeFormat', 'wallpaperClockSize', 'wallpaperClockColor', 'wallpaperShowDate'];
    const builtins = [
        { id: 'particles', type: 'builtin', name: 'Partículas NEO' },
        { id: 'aurora', type: 'builtin', name: 'Aurora' },
        { id: 'orbit', type: 'builtin', name: 'Órbita' },
        { id: 'graphite', type: 'builtin', name: 'Grafito' },
        { id: 'dunes', type: 'builtin', name: 'Dunas' },
        { id: 'mist', type: 'builtin', name: 'Niebla' },
        { id: 'prism', type: 'builtin', name: 'Prisma' },
        { id: 'eclipse', type: 'builtin', name: 'Eclipse' },
        { id: 'none', type: 'builtin', name: 'Sin fondo' }
    ];
    let layer, objectUrl, editor, draft, original, profiles, selected, appearances, previousFocus, tab = 'background', filter = 'all';
    let renderVersion = 0, legacyAvailable = false;
    let thumbnailUrls = [];
    let tabAnimation, tabChange = 0;
    function syncDropdown(select) {
        const dropdown = select.parentElement.querySelector('.wp-dropdown');
        if (dropdown) {
            dropdown.querySelector('.wp-dropdown-value').textContent = select.selectedOptions[0]?.textContent || '';
            dropdown.querySelectorAll('[data-value]').forEach(option => {
                option.setAttribute('aria-selected', String(option.dataset.value === select.value));
                option.classList.toggle('selected', option.dataset.value === select.value);
            });
        }
    }
    function closeDropdowns(except) {
        editor.querySelectorAll('.wp-dropdown.active').forEach(dropdown => {
            if (dropdown === except) return;
            dropdown.classList.remove('active');
            dropdown.querySelector('.dropdown-select').setAttribute('aria-expanded', 'false');
        });
    }
    function enhanceDropdown(select) {
        const dropdown = document.createElement('span');
        dropdown.className = 'custom-dropdown wp-dropdown';
        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'dropdown-select';
        trigger.setAttribute('aria-expanded', 'false');
        trigger.setAttribute('aria-label', select.parentElement.firstChild.textContent.trim());
        trigger.innerHTML = '<span class="wp-dropdown-value"></span><i data-lucide="chevron-down" aria-hidden="true"></i>';
        const options = document.createElement('span');
        options.className = 'dropdown-options';
        options.setAttribute('role', 'listbox');
        [...select.options].forEach(option => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'dropdown-option';
            button.dataset.value = option.value;
            button.setAttribute('role', 'option');
            button.textContent = option.textContent;
            button.onclick = () => {
                select.value = option.value;
                select.dispatchEvent(new Event('input', { bubbles: true }));
                syncDropdown(select);
                closeDropdowns();
                trigger.focus();
            };
            options.append(button);
        });
        trigger.onclick = () => {
            const open = !dropdown.classList.contains('active');
            closeDropdowns(dropdown);
            dropdown.classList.toggle('active', open);
            trigger.setAttribute('aria-expanded', String(open));
            if (open) options.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        };
        dropdown.addEventListener('keydown', event => {
            if (event.key === 'Escape' && dropdown.classList.contains('active')) {
                event.preventDefault();
                event.stopPropagation();
                closeDropdowns();
                trigger.focus();
            }
        });
        dropdown.append(trigger, options);
        select.hidden = true;
        select.after(dropdown);
        syncDropdown(select);
    }
    function changeTab(next) {
        if (next === tab) return;
        const token = ++tabChange;
        tabAnimation?.cancel();
        closeDropdowns();
        const panel = editor.querySelector(tab === 'background' ? '.wp-background' : '.wp-appearance');
        const direction = next === 'appearance' ? 1 : -1;
        editor.style.setProperty('--wp-tab-direction', String(direction));
        const finish = () => {
            if (token !== tabChange) return;
            tab = next;
            render();
            editor.querySelector('.wp-editor-sheet').scrollTop = 0;
        };
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !panel.animate) { finish(); return; }
        tabAnimation = panel.animate(
            [{ transform: 'translateX(0)' }, { transform: 'translateX(' + (-direction * 20) + 'px)' }],
            { duration: 120, easing: 'ease-in', fill: 'forwards' }
        );
        tabAnimation.finished.then(() => { finish(); tabAnimation?.cancel(); }).catch(() => {});
    }
    const read = () => {
        try {
            const list = JSON.parse(localStorage.getItem(galleryKey) || '[]');
            return Array.isArray(list) ? list.filter(p => p && typeof p.id === 'string') : [];
        } catch { return []; }
    };
    const write = () => localStorage.setItem(galleryKey, JSON.stringify(profiles));
    const appearance = () => Object.fromEntries(appearanceKeys.map(key => [key, localStorage.getItem(key)]));
    function clearLayer() {
        renderVersion++;
        layer?.remove();
        layer = null;
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        objectUrl = null;
    }
    window.clearWallpaperGalleryLayer = () => {
        clearLayer();
        localStorage.removeItem(activeKey);
    };
    function paintAppearance(values) {
        const clock = document.getElementById('clock');
        if (!clock) return;
        clock.classList.remove('clock-digital', 'clock-analog-wide', 'clock-analog-hands');
        clock.classList.add('clock-' + (values.clockStyle || 'digital'));
        const scale = (Number(values.wallpaperClockSize) || 100) / 100;
        clock.style.fontSize = 'clamp(2rem, ' + (12 * scale) + 'vw, ' + (6 * scale) + 'rem)';
        clock.style.color = values.wallpaperClockColor || '';
        clock.style.fontFamily = values.fontFamily === 'system' ? 'system-ui' : (values.fontFamily || 'Outfit');
        document.getElementById('date').style.display = values.wallpaperShowDate === 'false' ? 'none' : '';
        clock.classList.toggle('clock-hide-seconds', values.showSeconds === 'false');
        const now = new Date();
        document.getElementById('digitalClock').textContent = now.toLocaleTimeString('es-ES', {
            hour: '2-digit', minute: '2-digit', second: values.showSeconds === 'false' ? undefined : '2-digit',
            hour12: values.timeFormat === '12'
        });
        const battery = document.getElementById('batteryStatus');
        const showBattery = values.showBattery === 'true';
        const wasVisible = battery.style.display !== 'none';
        battery.style.display = showBattery ? 'inline-flex' : 'none';
        if (showBattery && !wasVisible && typeof updateBatteryAPI === 'function') updateBatteryAPI();
        if (typeof syncAnalogClockAnimation === 'function') syncAnalogClockAnimation();
    }
    async function paint(profile) {
        clearLayer();
        const version = renderVersion;
        if (profile.type === 'builtin' || profile.type === 'legacy') {
            applyWallpaperType(profile.type === 'legacy' ? 'custom' : profile.id, false);
            if (profile.type === 'legacy') await renderCustomWallpaper();
        } else {
            applyWallpaperType('none', false);
            const asset = await getBackgroundAsset('gallery:' + profile.id);
            if (version !== renderVersion || !asset) return;
            layer = document.createElement('div');
            layer.id = 'wallpaperGalleryLayer';
            layer.setAttribute('aria-hidden', 'true');
            if (profile.type === 'html') {
                const frame = document.createElement('iframe');
                frame.setAttribute('sandbox', 'allow-scripts');
                frame.setAttribute('tabindex', '-1');
                frame.title = 'Fondo HTML';
                frame.srcdoc = asset.html || '';
                layer.append(frame);
            } else if (asset.blob) {
                objectUrl = URL.createObjectURL(asset.blob);
                layer.style.backgroundImage = 'url("' + objectUrl + '")';
            }
            document.body.append(layer);
        }
        paintAppearance(profile.appearance || appearance());
    }
    function allProfiles() {
        const legacy = legacyAvailable || localStorage.getItem('backgroundType') === 'custom';
        return [...builtins, ...(legacy ? [{ id: 'legacy', type: 'legacy', name: 'Foto anterior' }] : []), ...profiles];
    }
    function current() {
        const active = localStorage.getItem(activeKey);
        const saved = profiles.find(p => p.id === active);
        const base = saved || (localStorage.getItem('backgroundType') === 'custom'
            ? { id: 'legacy', type: 'legacy', name: 'Foto anterior' }
            : builtins.find(p => p.id === localStorage.getItem('backgroundType')) || builtins[0]);
        return { ...base, appearance: appearance() };
    }
    function selectedProfile() { return allProfiles().find(p => p.id === selected) || builtins[0]; }
    function updateDraft() {
        draft = { ...selectedProfile(), appearance: { ...draft.appearance } };
        return paint(draft);
    }
    function transitionPreview(change, component = false) {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!reduced && document.startViewTransition) {
            const transition = document.startViewTransition(change);
            transition.finished.catch(() => {});
            return;
        }
        Promise.resolve(change()).then(() => {
            if (reduced) return;
            const target = component ? document.getElementById('clock') : (layer || document.getElementById('wallpaperBackdrop'));
            target?.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' });
        }).catch(report);
    }
    function report(error) {
        const status = editor?.querySelector('.wp-status');
        if (status) status.textContent = error?.message || 'No se pudo cargar el fondo.';
    }
    function render() {
        thumbnailUrls.forEach(url => URL.revokeObjectURL(url));
        thumbnailUrls = [];
        const gallery = editor.querySelector('.wp-gallery');
        gallery.replaceChildren();
        const visibleProfiles = allProfiles().filter(profile => filter === 'all' ||
            (filter === 'photo' ? ['image', 'legacy'].includes(profile.type) : profile.type === filter));
        editor.querySelectorAll('[data-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
        visibleProfiles.forEach(profile => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'wp-tile';
            const name = document.createElement('span');
            name.className = 'wp-tile-name';
            name.textContent = profile.name;
            const selectedMark = document.createElement('span');
            selectedMark.className = 'wp-tile-selected';
            selectedMark.setAttribute('aria-hidden', 'true');
            selectedMark.textContent = '✓';
            button.append(name, selectedMark);
            button.setAttribute('aria-pressed', String(profile.id === selected));
            const colors = { particles: '#24344b', aurora: 'linear-gradient(135deg,#345579,#543b68,#23483f)', orbit: 'radial-gradient(ellipse at 70% 30%,#46516a,#151722)', none: '#222' };
            button.style.background = window.HomescreenWallpaper?.types.find(t => t.type === profile.id)?.background || colors[profile.id] || '#343642';
            if (profile.type === 'image') {
                getBackgroundAsset('gallery:' + profile.id).then(asset => {
                    if (!asset?.blob || !button.isConnected) return;
                    const url = URL.createObjectURL(asset.blob);
                    thumbnailUrls.push(url);
                    button.style.backgroundImage = 'url("' + url + '")';
                }).catch(report);
            }
            button.onclick = () => {
                appearances[draft.id] = { ...draft.appearance };
                transitionPreview(async () => {
                    selected = profile.id;
                    draft = { ...profile, appearance: { ...(appearances[selected] || draft.appearance) } };
                    render();
                    await paint(draft);
                });
            };
            gallery.append(button);
        });
        editor.querySelectorAll('[data-tab]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.tab === tab)));
        editor.querySelector('.wp-editor-tabs').dataset.active = tab;
        editor.querySelector('.wp-background').hidden = tab !== 'background';
        editor.querySelector('.wp-appearance').hidden = tab !== 'appearance';
        const a = draft.appearance;
        editor.querySelectorAll('[data-pref]').forEach(input => {
            const key = input.dataset.pref;
            if (input.type === 'checkbox') input.checked = a[key] !== 'false' && (key !== 'showBattery' || a[key] === 'true');
            else input.value = a[key] || input.dataset.default || '';
            input.closest('.wp-switch')?.classList.toggle('on', input.checked);
            if (input.tagName === 'SELECT') syncDropdown(input);
        });
        const size = editor.querySelector('[data-pref="wallpaperClockSize"]');
        editor.querySelector('.wp-size-value').textContent = size.value + '%';
        size.style.setProperty('--range-progress', ((size.value - 50) / 100 * 100) + '%');
        editor.querySelector('.wp-color-value').textContent = editor.querySelector('[type="color"]').value.toUpperCase();
    }
    async function addAsset(type, value, name) {
        const id = 'wp-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
        await saveBackgroundAsset({ key: 'gallery:' + id, ...(type === 'image' ? { blob: value } : { html: value }) });
        profiles.push({ id, type, name });
        write();
        appearances[draft.id] = { ...draft.appearance };
        selected = id;
        filter = 'all';
        await updateDraft();
        render();
    }
    function close(save) {
        if (!editor) return;
        const final = save ? draft : original;
        if (save) {
            appearances[final.id] = { ...final.appearance };
            localStorage.setItem('wallpaperAppearances', JSON.stringify(appearances));
            appearanceKeys.forEach(key => {
                const value = final.appearance[key];
                if (value == null) localStorage.removeItem(key);
                else localStorage.setItem(key, value);
            });
            if (final.type === 'builtin' || final.type === 'legacy') {
                applyWallpaperType(final.type === 'legacy' ? 'custom' : final.id);
            } else {
                localStorage.setItem(activeKey, final.id);
                localStorage.setItem('backgroundType', 'none');
                localStorage.setItem('bg', 'false');
            }
        }
        paint(final).catch(console.error);
        editor.hidden = true;
        document.body.classList.remove('wallpaper-editing');
        document.removeEventListener('keydown', onKey);
        if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    }
    function onKey(event) {
        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopImmediatePropagation();
            const dropdown = editor.querySelector('.wp-dropdown.active');
            if (dropdown) {
                closeDropdowns();
                dropdown.querySelector('.dropdown-select').focus();
            } else close(false);
            return;
        }
        if (event.key === 'Tab') {
            const controls = [...editor.querySelectorAll('button:not([disabled]), select:not([disabled]), input:not([hidden]):not([disabled]), textarea')]
                .filter(control => control.getClientRects().length);
            const first = controls[0], last = controls[controls.length - 1];
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
        }
    }
    function build() {
        editor = document.createElement('section');
        editor.id = 'wallpaperEditor';
        editor.hidden = true;
        editor.setAttribute('role', 'dialog');
        editor.setAttribute('aria-modal', 'true');
        editor.setAttribute('aria-label', 'Editar pantalla de inicio');
        editor.innerHTML = '<div class="wp-editor-top"><button type="button" class="modal-btn secondary wp-cancel"><i data-lucide="x" aria-hidden="true"></i> Cancelar</button><strong><i data-lucide="panels-top-left" aria-hidden="true"></i> Editar pantalla</strong><button type="button" class="modal-btn wp-save"><i data-lucide="check" aria-hidden="true"></i> Guardar</button></div>' +
            '<div class="wp-editor-sheet"><div class="settings-category-heading"><h2>Personalización</h2><p>Vista previa de la pantalla de inicio</p></div><div class="wp-editor-tabs"><button type="button" data-tab="background">Fondos</button><button type="button" data-tab="appearance">Reloj e indicadores</button></div>' +
            '<div class="wp-background"><h3>Galería de fondos</h3><div class="wp-filters" aria-label="Filtrar fondos"><button type="button" data-filter="all">Todos</button><button type="button" data-filter="builtin">Integrados</button><button type="button" data-filter="photo">Fotos</button><button type="button" data-filter="html">HTML</button></div><div class="wp-gallery"></div><div class="wp-editor-actions"><button type="button" class="settings-action-btn wp-photo"><i data-lucide="image-plus"></i> Añadir foto</button><button type="button" class="settings-action-btn wp-html"><i data-lucide="code"></i> Añadir HTML</button><input type="file" class="wp-file" accept="image/*" hidden></div>' +
            '<div class="wp-html-form" hidden><textarea aria-label="Código HTML del fondo" placeholder="Pega aquí tu HTML"></textarea><button type="button" class="wp-import-html">Importar archivo HTML</button><input type="file" class="wp-html-file" accept=".html,.htm,text/html" hidden><button type="button" class="wp-add-html">Guardar HTML en galería</button></div></div>' +
            '<div class="wp-appearance" hidden><h3>Reloj e indicadores</h3><div class="wp-editor-fields">' +
            '<label>Estilo<select data-pref="clockStyle" data-default="digital"><option value="digital">Digital</option><option value="analog-wide">Analógico</option><option value="analog-hands">Solo agujas</option></select></label>' +
            '<label>Formato<select data-pref="timeFormat" data-default="24"><option value="24">24 horas</option><option value="12">12 horas</option></select></label>' +
            '<label>Fuente<select data-pref="fontFamily" data-default="Outfit"><option>Outfit</option><option>system</option><option>Georgia</option><option>Arial</option><option>monospace</option></select></label>' +
            '<div class="wp-size-row"><label>Tamaño<span class="settings-range-control"><input type="range" min="50" max="150" data-pref="wallpaperClockSize" data-default="100"><output class="wp-size-value">100%</output></span></label>' +
            '<button type="button" class="settings-action-btn wp-reset-size"><i data-lucide="rotate-ccw"></i> Restablecer</button></div>' +
            '<label class="wp-color-row">Color<span class="wp-color-control"><input type="color" data-pref="wallpaperClockColor" data-default="#ffffff"><span class="wp-color-value">#FFFFFF</span></span></label>' +
            '<div class="wp-checks"></div></div></div>' +
            '<p class="wp-status" role="status"></p></div>';
        const checks = editor.querySelector('.wp-checks');
        [['wallpaperShowDate', 'Mostrar fecha'], ['showSeconds', 'Segundos'], ['showBattery', 'Batería']].forEach(([key, title]) => {
            const label = document.createElement('label');
            label.className = 'setting-item-row wp-check-row';
            label.innerHTML = '<span class="setting-label">' + title + '</span><span class="switch wp-switch"><input type="checkbox" data-pref="' + key + '"></span>';
            checks.append(label);
        });
        document.body.append(editor);
        editor.querySelectorAll('select').forEach(enhanceDropdown);
        document.addEventListener('pointerdown', event => {
            if (!event.target.closest('.wp-dropdown')) closeDropdowns();
        });
        const previewFrame = document.createElement('div');
        previewFrame.id = 'wallpaperPreviewFrame';
        previewFrame.setAttribute('aria-hidden', 'true');
        document.body.insertBefore(previewFrame, document.getElementById('bgCanvas'));
        if (window.lucide) lucide.createIcons();
        editor.addEventListener('keydown', event => event.stopPropagation());
        editor.querySelector('.wp-cancel').onclick = () => close(false);
        editor.querySelector('.wp-save').onclick = () => close(true);
        editor.querySelectorAll('[data-tab]').forEach(button => button.onclick = () => changeTab(button.dataset.tab));
        editor.querySelectorAll('[data-filter]').forEach(button => button.onclick = () => { filter = button.dataset.filter; render(); });
        editor.querySelector('.wp-reset-size').onclick = () => {
            draft.appearance.wallpaperClockSize = '100';
            paintAppearance(draft.appearance);
            render();
        };
        editor.querySelectorAll('[data-pref]').forEach(input => input.oninput = () => {
            draft.appearance[input.dataset.pref] = input.type === 'checkbox' ? String(input.checked) : input.value;
            input.closest('.wp-switch')?.classList.toggle('on', input.checked);
            if (input.dataset.pref === 'wallpaperClockSize') {
                editor.querySelector('.wp-size-value').textContent = input.value + '%';
                input.style.setProperty('--range-progress', ((input.value - 50) / 100 * 100) + '%');
            }
            if (input.type === 'color') editor.querySelector('.wp-color-value').textContent = input.value.toUpperCase();
            if (input.tagName === 'SELECT' || input.type === 'checkbox') transitionPreview(() => paintAppearance(draft.appearance), true);
            else paintAppearance(draft.appearance);
        });
        const file = editor.querySelector('.wp-file');
        editor.querySelector('.wp-photo').onclick = () => file.click();
        file.onchange = async () => {
            const image = file.files[0];
            if (!image) return;
            try { await addAsset('image', image, image.name); } catch (error) { report(error); }
            file.value = '';
        };
        editor.querySelector('.wp-html').onclick = () => {
            const form = editor.querySelector('.wp-html-form');
            form.hidden = !form.hidden;
        };
        const htmlFile = editor.querySelector('.wp-html-file');
        editor.querySelector('.wp-import-html').onclick = () => htmlFile.click();
        htmlFile.onchange = async () => {
            if (!htmlFile.files[0]) return;
            try { editor.querySelector('textarea').value = await htmlFile.files[0].text(); }
            catch (error) { report(error); }
            htmlFile.value = '';
        };
        editor.querySelector('.wp-add-html').onclick = async () => {
            const html = editor.querySelector('textarea').value.trim();
            if (!html) return;
            try {
                await addAsset('html', html, 'HTML ' + (profiles.filter(p => p.type === 'html').length + 1));
                editor.querySelector('.wp-html-form').hidden = true;
                editor.querySelector('textarea').value = '';
            } catch (error) { report(error); }
        };
    }
    window.openWallpaperEditor = () => {
        previousFocus = document.activeElement;
        if (!editor) build();
        profiles = read();
        try { appearances = JSON.parse(localStorage.getItem('wallpaperAppearances') || '{}') || {}; }
        catch { appearances = {}; }
        original = current();
        draft = { ...original, appearance: { ...original.appearance } };
        selected = draft.id;
        tab = 'background';
        filter = 'all';
        editor.hidden = false;
        document.body.classList.add('wallpaper-editing');
        document.addEventListener('keydown', onKey, true);
        render();
        editor.querySelector('.wp-cancel').focus();
    };
    window.addEventListener('load', () => {
        profiles = read();
        getBackgroundAsset('original').then(asset => {
            legacyAvailable = Boolean(asset);
            if (editor && !editor.hidden) render();
        }).catch(console.warn);
        const saved = profiles.find(p => p.id === localStorage.getItem(activeKey));
        if (saved) paint({ ...saved, appearance: appearance() }).catch(console.error);
        else paintAppearance(appearance());
    });
    setInterval(() => {
        if (editor && !editor.hidden && draft) paintAppearance(draft.appearance);
    }, 1000);
})();
