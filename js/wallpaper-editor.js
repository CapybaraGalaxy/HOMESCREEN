(() => {
    const galleryKey = 'wallpaperGallery';
    const activeKey = 'wallpaperGalleryActive';
    const visualKeys = ['layoutMode', 'hideFolderLabels', 'noblur', 'glassOpacity', 'hideWelcome', 'hideWelcomeAlways', 'welcomeAnimation', 'welcomeDuration', 'greetingPack'];
    const appearanceKeys = ['clockStyle', 'fontFamily', 'wallpaperClockFont', 'showSeconds', 'showBattery', 'timeFormat', 'wallpaperClockSize', 'wallpaperClockColor', 'wallpaperShowDate', ...visualKeys];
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
    let layer, objectUrl, editor, draft, original, profiles, selected, previousFocus, tab = 'background', filter = 'all';
    let renderVersion = 0, legacyAvailable = false, hoverPreview, hoverTarget, hoverBackground;
    let thumbnailUrls = [];
    let previewDisposers = [];
    const collectionPositions = new Map();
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
        const font = values.fontFamily || 'Outfit';
        const fontStack = font === 'system' ? 'system-ui, sans-serif' : font === 'monospace' ? 'monospace' :
            "'" + font.replace(/'/g, '') + "', sans-serif";
        const scale = (Number(values.wallpaperClockSize) || 100) / 100;
        clock.style.fontSize = 'clamp(2rem, ' + (12 * scale) + 'vw, ' + (6 * scale) + 'rem)';
        clock.style.color = values.wallpaperClockColor || '';
        const clockFont = values.wallpaperClockFont || font;
        clock.style.fontFamily = clockFont === 'system' ? 'system-ui, sans-serif' : clockFont === 'monospace' ? 'monospace' : "'" + clockFont.replace(/'/g, '') + "', sans-serif";
        const changed = [];
        visualKeys.forEach(key => {
            if (values[key] != null && localStorage.getItem(key) !== values[key]) {
                localStorage.setItem(key, values[key]); changed.push(key);
            } else if (values[key] == null && localStorage.getItem(key) !== null) {
                localStorage.removeItem(key); changed.push(key);
            }
        });
        if (changed.length) window.refreshHomescreenAppearance?.(changed);
        document.documentElement.style.setProperty('--font-main', fontStack);
        clock.classList.remove('clock-digital', 'clock-analog-wide', 'clock-analog-hands');
        clock.classList.add('clock-' + (values.clockStyle || 'digital'));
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
        const version = ++renderVersion;
        const values = profile.appearance || appearance();
        profile = sourceOf(profile);
        let asset, nextLayer, nextUrl;
        if (!['builtin', 'legacy'].includes(profile.type)) {
            asset = await getBackgroundAsset('gallery:' + profile.id);
            if (version !== renderVersion || !asset) return;
            nextLayer = document.createElement('div');
            nextLayer.id = 'wallpaperGalleryLayer';
            nextLayer.setAttribute('aria-hidden', 'true');
            if (profile.type === 'html') {
                const frame = document.createElement('iframe');
                frame.setAttribute('sandbox', 'allow-scripts');
                frame.tabIndex = -1;
                frame.title = 'Fondo HTML';
                const ready = new Promise(resolve => {
                    frame.onload = resolve;
                    setTimeout(resolve, 1500);
                });
                frame.srcdoc = asset.html || '';
                nextLayer.append(frame);
                nextLayer.removeAttribute('id');
                nextLayer.style.visibility = 'hidden';
                document.body.append(nextLayer);
                await ready;
                nextLayer.id = 'wallpaperGalleryLayer';
            } else if (asset.blob) {
                nextUrl = URL.createObjectURL(asset.blob);
                const image = new Image();
                image.src = nextUrl;
                try { await image.decode(); } catch { URL.revokeObjectURL(nextUrl); throw new Error('No se pudo cargar la imagen.'); }
                nextLayer.style.backgroundImage = 'url("' + nextUrl + '")';
            }
        }
        if (version !== renderVersion) {
            nextLayer?.remove();
            if (nextUrl) URL.revokeObjectURL(nextUrl);
            return;
        }
        const backdrop = document.getElementById('wallpaperBackdrop');
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('super-performance');
        let cover;
        if (!reduced && editor && !editor.hidden) {
            cover = document.createElement('div');
            cover.className = 'wp-background-transition';
            const style = getComputedStyle(backdrop);
            cover.style.background = layer ? getComputedStyle(layer).background : style.opacity === '0' ? getComputedStyle(document.body).backgroundColor : style.background;
            if (layer?.querySelector('iframe')) cover.remove();
            else document.body.append(cover);
        }
        const oldLayer = layer, oldUrl = objectUrl;
        layer = null; objectUrl = null;
        oldLayer?.remove();
        if (['builtin', 'legacy'].includes(profile.type)) {
            applyWallpaperType(profile.type === 'legacy' ? 'custom' : profile.id, false);
            if (profile.type === 'legacy') await renderCustomWallpaper();
        } else {
            applyWallpaperType('none', false);
            layer = nextLayer; objectUrl = nextUrl;
            if (layer) { layer.style.visibility = ''; if (!layer.isConnected) document.body.append(layer); }
        }
        if (oldUrl) URL.revokeObjectURL(oldUrl);
        if (version === renderVersion) paintAppearance(values);
        if (cover?.isConnected) {
            const fade = cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease-out' });
            fade.finished.catch(() => {}).finally(() => cover.remove());
        }
    }
    function allProfiles() {
        const legacy = legacyAvailable || localStorage.getItem('backgroundType') === 'custom';
        const hidden = hiddenBuiltins();
        const activeBuiltin = localStorage.getItem(activeKey) ? null : localStorage.getItem('backgroundType');
        return [...builtins.filter(item => !hidden.includes(item.id) || item.id === activeBuiltin),
            ...(legacy ? [{ id: 'legacy', type: 'legacy', name: 'Foto anterior' }] : []), ...(profiles || [])];
    }
    function hiddenBuiltins() {
        try {
            const value = JSON.parse(localStorage.getItem('wallpaperHiddenBuiltins') || '[]');
            return Array.isArray(value) ? value.filter(id => builtins.some(item => item.id === id)) : [];
        } catch { return []; }
    }
    function sourceOf(profile) {
        if (profile?.type !== 'preset') return profile;
        if (profile.sourceId === 'legacy') return { id: 'legacy', type: 'legacy', name: 'Foto anterior' };
        return builtins.find(item => item.id === profile.sourceId) ||
            allProfiles().find(item => item.id === profile.sourceId && item.type !== 'preset') || builtins[0];
    }
    function readAppearances() {
        try { return JSON.parse(localStorage.getItem('wallpaperAppearances') || '{}') || {}; }
        catch { return {}; }
    }
    function baseAppearance() {
        try {
            const value = JSON.parse(localStorage.getItem('wallpaperBaseAppearance') || 'null');
            return value && typeof value === 'object' ? value : appearance();
        } catch { return appearance(); }
    }
    function persistProfile(profile) {
        if (profile.type === 'preset') {
            const saved = readAppearances();
            saved[profile.id] = { ...profile.appearance };
            localStorage.setItem('wallpaperAppearances', JSON.stringify(saved));
        } else {
            localStorage.setItem('wallpaperBaseAppearance', JSON.stringify(profile.appearance));
        }
        appearanceKeys.forEach(key => {
            const value = profile.appearance[key];
            if (value == null) localStorage.removeItem(key);
            else localStorage.setItem(key, value);
        });
        if (profile.type === 'builtin' || profile.type === 'legacy') {
            applyWallpaperType(profile.type === 'legacy' ? 'custom' : profile.id);
        } else {
            localStorage.setItem(activeKey, profile.id);
            localStorage.setItem('backgroundType', 'none');
            localStorage.setItem('bg', 'false');
        }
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
    window.HomescreenScreens = {
        captureVisual() {
            profiles = read();
            const value = current();
            return { backgroundId: sourceOf(value).id, appearance: { ...value.appearance } };
        },
        async activateVisual(visual) {
            profiles = read();
            const target = allProfiles().find(p => p.id === visual.backgroundId) ||
                builtins.find(p => p.id === visual.backgroundId) || builtins.find(p => p.id === 'none');
            const value = { ...target, appearance: { ...visual.appearance } };
            persistProfile(value);
            await paint(value);
        },
        async refresh() {
            profiles = read();
            await paint(current());
        },
        list() {
            profiles = read();
            const saved = readAppearances();
            const active = current();
            return allProfiles().map(profile => ({
                ...profile,
                appearance: { ...(profile.id === active.id ? active.appearance :
                    profile.type === 'preset' ? saved[profile.id] || baseAppearance() : baseAppearance()) }
            }));
        },
        collections() {
            const items = this.list();
            const groups = [
                { id: 'neo', name: 'NEO y movimiento', ids: ['particles', 'orbit'] },
                { id: 'light', name: 'Luz y atmósfera', ids: ['aurora', 'mist', 'eclipse'] },
                { id: 'land', name: 'Formas y paisajes', ids: ['graphite', 'dunes', 'prism', 'none'] }
            ];
            return [
                ...groups.map(group => ({ id: group.id, name: group.name, items: group.ids.flatMap(id => items.filter(item => item.id === id)) })),
                { id: 'uploads', name: 'Tus fondos', items: items.filter(item => ['image', 'html', 'legacy'].includes(item.type)) },
                { id: 'personal', name: 'Personalizaciones', items: items.filter(item => item.type === 'preset') }
            ].filter(group => group.items.length);
        },
        currentId() { profiles = read(); return current().id; },
        async preview(id) {
            profiles = read();
            const profile = allProfiles().find(item => item.id === id) || builtins.find(item => item.id === id);
            if (!profile) throw new Error('No se encontró la pantalla.');
            const source = sourceOf(profile);
            const asset = source.type === 'legacy' ? await getBackgroundAsset('original')
                : ['image', 'html'].includes(source.type) ? await getBackgroundAsset('gallery:' + source.id) : null;
            return {
                background: window.HomescreenWallpaper?.types.find(item => item.type === source.id)?.background || '',
                type: source.type, id: source.id, blob: asset?.blob, html: asset?.html,
                appearance: this.list().find(item => item.id === id)?.appearance || appearance()
            };
        },
        async apply(id) {
            profiles = read();
            const previous = current();
            const target = this.list().find(item => item.id === id);
            if (!target) throw new Error('No se encontró la pantalla.');
            persistProfile(previous);
            persistProfile(target);
            await paint(target);
        },
        create(name, baseId) {
            profiles = read();
            const base = this.list().find(item => item.id === baseId);
            if (!base) throw new Error('Selecciona una pantalla válida.');
            const source = sourceOf(base);
            const id = 'wp-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
            profiles.push({ id, type: 'preset', sourceId: source.id, name });
            write();
            const saved = readAppearances();
            saved[id] = { ...base.appearance };
            localStorage.setItem('wallpaperAppearances', JSON.stringify(saved));
            return id;
        },
        async remove(id) {
            profiles = read();
            if (id === current().id) throw new Error('Cambia de pantalla antes de eliminarla.');
            if (builtins.some(item => item.id === id)) {
                localStorage.setItem('wallpaperHiddenBuiltins', JSON.stringify([...new Set([...hiddenBuiltins(), id])]));
                return;
            }
            const target = profiles.find(item => item.id === id);
            if (!target || id === current().id) throw new Error('Cambia de pantalla antes de eliminarla.');
            if (profiles.some(item => item.type === 'preset' && item.sourceId === id)) {
                throw new Error('Esta pantalla se usa en otra personalización. Elimina primero esa personalización.');
            }
            if (target.type !== 'preset') await window.HomescreenWallpaper.deleteGalleryAsset(id);
            profiles = profiles.filter(item => item.id !== id);
            write();
            const saved = readAppearances();
            delete saved[id];
            localStorage.setItem('wallpaperAppearances', JSON.stringify(saved));
        },
        canRemove(id) {
            return id !== this.currentId() && (read().some(item => item.id === id) ||
                builtins.some(item => item.id === id && !hiddenBuiltins().includes(id)));
        },
        hasHidden() { return hiddenBuiltins().length > 0; },
        restoreBuiltins() { localStorage.removeItem('wallpaperHiddenBuiltins'); }
    };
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
        previewDisposers.forEach(dispose => dispose());
        previewDisposers = [];
        thumbnailUrls.forEach(url => URL.revokeObjectURL(url));
        thumbnailUrls = [];
        const gallery = editor.querySelector('.wp-gallery');
        gallery.querySelectorAll('[data-collection]').forEach(track => collectionPositions.set(track.dataset.collection, track.scrollLeft));
        gallery.replaceChildren();
        const visibleProfiles = allProfiles().filter(profile => profile.type !== 'preset' && (filter === 'all' ||
            (filter === 'photo' ? ['image', 'legacy'].includes(profile.type) : profile.type === filter)));
        editor.querySelectorAll('[data-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
        visibleProfiles.forEach(profile => {
            const source = sourceOf(profile);
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'wp-tile';
            button.dataset.backgroundId = profile.id;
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
            button.style.background = window.HomescreenWallpaper?.types.find(t => t.type === source.id)?.background || colors[source.id] || '#343642';
            const scene = document.createElement('span');
            scene.className = 'wp-tile-scene';
            scene.setAttribute('aria-hidden', 'true');
            button.prepend(scene);
            if (window.HomescreenPreview) {
                previewDisposers.push(window.HomescreenPreview.mount(scene, () => window.HomescreenScreens.preview(profile.id)));
            }
            button.onclick = () => {
                hoverBackground = null;
                transitionPreview(async () => {
                    selected = profile.id;
                    if (original.type === 'preset') {
                        draft = { ...original, sourceId: source.id, appearance: { ...draft.appearance } };
                    } else {
                        draft = { ...profile, appearance: { ...draft.appearance } };
                    }
                    render();
                    await paint(draft);
                });
            };
            const group = window.HomescreenScreens?.collections().find(g => g.items.some(p => p.id === profile.id));
            if (group) {
                let track = gallery.querySelector('[data-collection="' + group.id + '"]');
                if (!track) {
                    const heading = document.createElement('h4');
                    heading.textContent = group.name;
                    track = document.createElement('div');
                    track.className = 'wp-collection-track'; track.dataset.collection = group.id;
                    gallery.append(heading, track);
                }
                track.append(button);
            } else gallery.append(button);
        });
        gallery.querySelectorAll('[data-collection]').forEach(track => {
            track.scrollLeft = collectionPositions.get(track.dataset.collection) || 0;
            track.addEventListener('scroll', () => collectionPositions.set(track.dataset.collection, track.scrollLeft), { passive: true });
        });
        editor.querySelectorAll('[data-tab]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.tab === tab)));
        editor.querySelector('.wp-editor-tabs').dataset.active = tab;
        if (!window.ScreenEditorPanels) {
            editor.querySelector('.wp-background').hidden = tab !== 'background';
            editor.querySelector('.wp-appearance').hidden = tab !== 'appearance';
        }
        const a = draft.appearance;
        editor.querySelectorAll('[data-pref]').forEach(input => {
            const key = input.dataset.pref;
            if (input.type === 'checkbox') input.checked = a[key] == null ? ['showSeconds', 'wallpaperShowDate', 'hideWelcome'].includes(key) : a[key] === 'true';
            else input.value = a[key] || (key === 'wallpaperClockFont' ? a.fontFamily : null) ||
                input.dataset.default || ({ layoutMode: 'pill', fontFamily: 'Outfit', glassOpacity: '50',
                    greetingPack: 'greetings', welcomeAnimation: 'blur', welcomeDuration: '4' }[key] || '');
            if (input.type === 'range') {
                const min = Number(input.min), max = Number(input.max);
                input.style.setProperty('--range-progress', ((Number(input.value) - min) / (max - min) * 100) + '%');
                const output = editor.querySelector('[data-range-output="' + key + '"]');
                if (output) output.textContent = input.value + (key === 'glassOpacity' ? '%' : ' s');
            }
            input.closest('.wp-switch')?.classList.toggle('on', input.checked);
            if (input.tagName === 'SELECT') syncDropdown(input);
        });
        const size = editor.querySelector('[data-pref="wallpaperClockSize"]');
        editor.querySelector('.wp-size-value').textContent = size.value + '%';
        size.style.setProperty('--range-progress', ((size.value - 50) / 100 * 100) + '%');
        editor.querySelector('.wp-color-value').textContent = editor.querySelector('[type="color"]').value.toUpperCase();
        window.ScreenEditorPanels?.sync(editor, a);
    }
    async function addAsset(type, value, name) {
        const id = 'wp-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
        await saveBackgroundAsset({ key: 'gallery:' + id, ...(type === 'image' ? { blob: value } : { html: value }) });
        profiles.push({ id, type, name });
        write();
        selected = id;
        filter = 'all';
        if (original.type === 'preset') {
            draft = { ...draft, sourceId: id };
            await paint(draft);
        } else await updateDraft();
        render();
    }
    function close(save) {
        if (!editor) return;
        if (!save && initialDraft && (JSON.stringify(draft) !== initialDraft || window.ScreenEditorPanels?.name() !== initialName)) {
            if (editor.querySelector('.wp-discard-note')) return;
            const note = document.createElement('div');
            note.className = 'wp-discard-note';
            note.setAttribute('role', 'alert');
            note.innerHTML = '<span>Hay cambios sin guardar.</span><button type="button" class="modal-btn secondary">Descartar</button><button type="button" class="modal-btn">Seguir editando</button>';
            editor.querySelector('.wp-editor-top').append(note);
            note.querySelectorAll('button')[0].onclick = () => { initialDraft = null; close(false); };
            note.querySelectorAll('button')[1].onclick = () => { note.remove(); editor.querySelector('.wp-cancel').focus(); };
            note.querySelector('button').focus();
            return;
        }
        previewDisposers.forEach(dispose => dispose());
        previewDisposers = [];
        hoverPreview = hoverTarget = hoverBackground = null;
        const final = save ? draft : original;
        if (save) {
            if (final.type === 'preset') {
                const index = profiles.findIndex(item => item.id === final.id);
                if (index >= 0) {
                    profiles[index] = { ...profiles[index], sourceId: final.sourceId };
                    write();
                }
            }
            persistProfile(final);
        }
        paint(final).catch(console.error);
        editor.hidden = true;
        document.body.classList.remove('wallpaper-editing', 'wp-detail-open');
        document.removeEventListener('keydown', onKey);
        if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
        const complete = editorCompletion;
        editorCompletion = null;
        complete?.(save);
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
                .filter(control => control.getClientRects().length && getComputedStyle(control).visibility !== 'hidden' && !control.closest('[hidden]'));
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
            '<label>Fuente<select data-pref="fontFamily" data-default="Outfit"><option>Outfit</option><option>Inter</option><option>Roboto</option><option>JetBrains Mono</option><option value="system">Sistema</option><option>Georgia</option><option>Arial</option><option>monospace</option></select></label>' +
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
        window.ScreenEditorPanels?.mount(editor, editorConfigName);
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
        editor.addEventListener('pointermove', event => {
            const range = event.target.closest('input[type="range"][data-pref]');
            if (!range || event.pointerType !== 'mouse' || event.buttons || !draft) return;
            const rect = range.getBoundingClientRect();
            const fraction = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
            hoverTarget = range;
            hoverPreview = { ...draft.appearance, [range.dataset.pref]: String(Math.round(Number(range.min) + fraction * (Number(range.max) - Number(range.min)))) };
            paintAppearance(hoverPreview);
        });
        const previewTarget = event => {
            if ((event.type === 'pointerover' && event.pointerType !== 'mouse') || !draft) return;
            const tile = event.target.closest('[data-background-id]');
            if (tile && tile !== hoverBackground) {
                const profile = allProfiles().find(p => p.id === tile.dataset.backgroundId);
                if (!profile) return;
                hoverBackground = tile;
                const preview = original.type === 'preset'
                    ? { ...draft, sourceId: sourceOf(profile).id }
                    : { ...profile, appearance: { ...draft.appearance } };
                paint(preview).catch(report);
                return;
            }
            const target = event.target.closest('.dropdown-option[data-value], [data-clock-style], .wp-check-row');
            if (!target || target === hoverTarget) return;
            let key, value;
            if (target.matches('[data-clock-style]')) { key = 'clockStyle'; value = target.dataset.clockStyle; }
            else if (target.matches('.dropdown-option')) {
                key = target.closest('.wp-dropdown')?.parentElement.querySelector('select[data-pref]')?.dataset.pref;
                value = target.dataset.value;
            } else {
                const input = target.querySelector('[data-pref]');
                key = input?.dataset.pref; value = String(!input?.checked);
            }
            if (!key) return;
            hoverTarget = target;
            hoverPreview = { ...draft.appearance, [key]: value };
            paintAppearance(hoverPreview);
        };
        editor.addEventListener('pointerover', previewTarget);
        editor.addEventListener('focusin', previewTarget);
        const leavePreview = event => {
            if (hoverBackground && !hoverBackground.contains(event.relatedTarget)) {
                hoverBackground = null;
                if (draft && !editor.hidden) paint(draft).catch(report);
            }
            if (!hoverTarget || hoverTarget.contains(event.relatedTarget)) return;
            hoverTarget = hoverPreview = null;
            if (draft && !editor.hidden) paintAppearance(draft.appearance);
        };
        editor.addEventListener('pointerout', leavePreview);
        editor.addEventListener('focusout', leavePreview);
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
            hoverTarget = hoverPreview = null;
            if (input.tagName === 'SELECT') syncDropdown(input);
            draft.appearance[input.dataset.pref] = input.type === 'checkbox' ? String(input.checked) : input.value;
            if (input.dataset.pref === 'welcomeDuration') {
                draft.appearance.welcomeDuration = String(Math.max(1, Math.min(30, Number(input.value) || 4)));
            }
            if (input.type === 'range') {
                const min = Number(input.min), max = Number(input.max);
                input.style.setProperty('--range-progress', ((Number(input.value) - min) / (max - min) * 100) + '%');
                const output = editor.querySelector('[data-range-output="' + input.dataset.pref + '"]');
                if (output) output.textContent = input.value + (input.dataset.pref === 'glassOpacity' ? '%' : ' s');
            }
            if (input.dataset.pref === 'greetingPack') window.ScreenEditorPanels?.sync(editor, draft.appearance);
            if (input.dataset.pref === 'clockStyle') window.ScreenEditorPanels?.sync(editor, draft.appearance);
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
    let editorCompletion, editorConfigName, initialDraft, initialName;
    window.openWallpaperEditor = (options = {}) => {
        editorCompletion = options.onComplete || null;
        editorConfigName = options.name || 'Mi configuración';
        previousFocus = options.returnFocus || document.activeElement;
        if (!editor) build();
        const updateMobileScale = () => document.body.style.setProperty('--wp-mobile-scale', String(Math.min(.88, .36 * innerHeight / innerWidth)));
        updateMobileScale();
        const name = editor.querySelector('.wp-config-name');
        if (name) name.value = editorConfigName;
        profiles = read();
        original = current();
        draft = { ...original, appearance: { ...original.appearance } };
        initialDraft = JSON.stringify(draft);
        initialName = editorConfigName;
        editor.querySelector('.wp-discard-note')?.remove();
        selected = sourceOf(draft).id;
        tab = 'background';
        filter = 'all';
        editor.hidden = false;
        window.ScreenEditorPanels?.reset(editor);
        document.body.classList.add('wallpaper-editing');
        document.addEventListener('keydown', onKey, true);
        render();
        if (!options.fromSelector) editor.querySelector('.wp-cancel').focus();
    };
    window.focusWallpaperEditor = () => editor?.querySelector('.wp-cancel')?.focus({ preventScroll: true });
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
        if (editor && !editor.hidden && draft) paintAppearance(hoverPreview || draft.appearance);
    }, 1000);
})();
