(() => {
    const key = 'savedScreenConfigurations';
    const activeKey = 'activeScreenConfiguration';
    const visualKeys = ['backgroundType', 'bg', 'wallpaperGalleryActive', 'wallpaperAppearances', 'wallpaperBaseAppearance',
        'clockStyle', 'fontFamily', 'wallpaperClockFont', 'showSeconds', 'showBattery', 'timeFormat', 'wallpaperClockSize',
        'wallpaperClockColor', 'wallpaperShowDate', 'layoutMode', 'hideFolderLabels', 'noblur', 'glassOpacity',
        'hideWelcome', 'hideWelcomeAlways', 'welcomeAnimation', 'welcomeDuration', 'greetingPack'];
    const screens = () => window.HomescreenScreens;
    function read() {
        try {
            if (localStorage.getItem(key) === null && screens()) {
                const migrated = screens().list().filter(p => p.type === 'preset').map(p => ({
                    id: 'migrated-' + p.id, name: p.name, visual: { backgroundId: p.sourceId, appearance: p.appearance }
                }));
                write(migrated);
            }
            const items = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(items) ? items : [];
        }
        catch { return []; }
    }
    const write = items => localStorage.setItem(key, JSON.stringify(items));
    const snapshot = () => Object.fromEntries([...visualKeys, activeKey].map(k => [k, localStorage.getItem(k)]));
    function restore(values) {
        Object.entries(values).forEach(([k, v]) => v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v));
    }
    // Recover the committed appearance if the page was reloaded during a preview.
    try {
        const pending = sessionStorage.getItem('screenConfigurationPreview');
        if (pending) {
            restore(JSON.parse(pending));
            sessionStorage.removeItem('screenConfigurationPreview');
        }
    } catch { sessionStorage.removeItem('screenConfigurationPreview'); }
    async function activate(item) {
        await screens().activateVisual(item.visual);
        window.refreshHomescreenAppearance?.();
        localStorage.setItem(activeKey, item.id);
    }
    let session;
    window.HomescreenConfigurations = {
        list() { return read(); },
        currentId() { return localStorage.getItem(activeKey); },
        collections() { return read().length ? [{ id: 'saved', name: 'Configuraciones guardadas', items: read() }] : []; },
        async preview(id) {
            if (id === '__current') {
                const visual = screens().captureVisual();
                return { ...await screens().preview(visual.backgroundId), appearance: visual.appearance };
            }
            const item = read().find(p => p.id === id);
            if (!item) throw new Error('Configuración no encontrada.');
            const data = await screens().preview(item.visual.backgroundId);
            return { ...data, appearance: item.visual.appearance };
        },
        async apply(id) {
            const item = read().find(p => p.id === id);
            if (!item) throw new Error('Configuración no encontrada.');
            await activate(item);
        },
        canRemove(id) { return read().some(p => p.id === id); },
        async remove(id) {
            write(read().filter(p => p.id !== id));
            if (this.currentId() === id) localStorage.removeItem(activeKey);
        },
        async edit(id, options = {}) {
            if (session) return;
            const item = read().find(p => p.id === id);
            session = { before: snapshot(), id: item?.id, name: item?.name || 'Mi configuración ' + (read().length + 1) };
            sessionStorage.setItem('screenConfigurationPreview', JSON.stringify(session.before));
            try {
                if (item) await activate(item);
                else await screens().activateVisual(screens().captureVisual());
            } catch (error) {
                restore(session.before);
                session = null;
                sessionStorage.removeItem('screenConfigurationPreview');
                await screens().refresh();
                throw error;
            }
            window.openWallpaperEditor({
                ...options, name: session.name,
                onComplete: async save => {
                    const editing = session;
                    session = null;
                    sessionStorage.removeItem('screenConfigurationPreview');
                    const name = window.ScreenEditorPanels?.name() || editing.name;
                    const visual = screens().captureVisual();
                    restore(editing.before);
                    await screens().refresh();
                    window.refreshHomescreenAppearance?.();
                    if (save) {
                        const items = read();
                        const result = { id: editing.id || 'config-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8), name, visual };
                        const index = items.findIndex(p => p.id === result.id);
                        if (index < 0) items.push(result); else items[index] = result;
                        write(items);
                        await activate(result);
                    }
                    window.dispatchEvent(new CustomEvent('homescreen:configurations-change'));
                }
            });
        },
        hasHidden() { return false; }
    };

    const icon = name => '<i data-lucide="' + name + '" aria-hidden="true"></i>';
    let nameInput;
    window.ScreenEditorPanels = {
        name() { return nameInput?.value.trim() || ''; },
        reset(editor) {
            const nav = editor.querySelector('.wp-side-nav'), panels = editor.querySelector('.wp-side-panels');
            if (nav && panels) { nav.hidden = false; panels.hidden = true; }
        },
        mount(editor, configName) {
            const sheet = editor.querySelector('.wp-editor-sheet');
            const background = editor.querySelector('.wp-background');
            const old = editor.querySelector('.wp-appearance');
            const fields = old.querySelector('.wp-editor-fields');
            const nav = document.createElement('nav');
            nav.className = 'wp-side-nav';
            const panels = document.createElement('div');
            panels.className = 'wp-side-panels';
            panels.hidden = true;
            const back = document.createElement('button');
            back.type = 'button'; back.className = 'wp-side-back'; back.innerHTML = icon('chevron-left') + ' Personalizar';
            panels.append(back);
            editor.append(panels);
            let activeSection = null;
            const slide = (element, direction) => {
                if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('super-performance')) return;
                element.getAnimations().forEach(animation => animation.cancel());
                element.animate([{ opacity: 0, transform: 'translateX(' + direction * 32 + 'px)' },
                    { opacity: 1, transform: 'translateX(0)' }], { duration: 300, easing: 'cubic-bezier(.16,1,.3,1)' });
            };
            back.onclick = () => {
                document.body.classList.remove('wp-detail-open');
                panels.hidden = true; nav.hidden = false; sheet.scrollTop = 0;
                slide(nav, -1);
                activeSection?.focus({ preventScroll: true });
            };
            const categories = [['background','Fondo de pantalla','image'], ['visual','Estilo visual','palette'],
                ['clock','Estilo de reloj','clock'], ['indicators','Indicadores','gauge'], ['greetings','Saludos','message-square-quote']];
            const sections = {};
            categories.forEach(([id, title, symbol]) => {
                const button = document.createElement('button');
                button.type = 'button'; button.innerHTML = icon(symbol) + title;
                button.dataset.section = id;
                nav.append(button);
                const section = document.createElement('section');
                section.className = 'wp-side-section'; section.hidden = id !== 'background';
                section.dataset.section = id;
                const heading = document.createElement('h2');
                heading.className = 'wp-detail-title'; heading.textContent = title;
                section.append(heading);
                sections[id] = section; panels.append(section);
                button.onclick = () => {
                    activeSection = button;
                    nav.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
                    Object.values(sections).forEach(s => s.hidden = s !== section);
                    nav.hidden = true; panels.hidden = false;
                    document.body.classList.add('wp-detail-open');
                    sheet.scrollTop = 0;
                    slide(section, 1);
                    back.focus({ preventScroll: true });
                };
            });
            nav.firstChild.setAttribute('aria-pressed', 'true');
            nameInput = document.createElement('input');
            nameInput.className = 'wp-config-name'; nameInput.value = configName || 'Mi configuración';
            nameInput.maxLength = 40; nameInput.setAttribute('aria-label', 'Nombre de la configuración');
            sheet.querySelector('.settings-category-heading').append(nameInput);
            sheet.querySelector('.wp-editor-tabs').hidden = true;
            sheet.append(nav);
            sections.background.append(background);
            background.hidden = false;
            const clockFields = document.createElement('div');
            clockFields.className = 'wp-editor-fields';
            const labels = [...fields.children];
            // Existing clock style, format, font, size and color controls.
            labels.forEach(el => { if (!el.classList.contains('wp-checks')) clockFields.append(el); });
            const clockFont = clockFields.querySelector('[data-pref="fontFamily"]');
            if (clockFont) {
                clockFont.dataset.pref = 'wallpaperClockFont';
                clockFont.dataset.default = 'Outfit';
                clockFont.parentElement.firstChild.textContent = 'Fuente del reloj';
            }
            const checks = fields.querySelector('.wp-checks');
            sections.clock.append(clockFields);
            const styles = document.createElement('div');
            styles.className = 'wp-clock-options';
            [['digital','Digital'],['analog-wide','Analógico'],['analog-hands','Solo agujas']].forEach(([value, title]) => {
                const button = document.createElement('button');
                button.type = 'button'; button.dataset.clockStyle = value;
                button.innerHTML = '<span class="wp-clock-sample ' + value + '">' + (value === 'digital' ? '12:45' : icon('clock')) + '</span><small>' + title + '</small>';
                button.onclick = () => {
                    const input = clockFields.querySelector('[data-pref="clockStyle"]');
                    input.value = value; input.dispatchEvent(new Event('input', { bubbles: true }));
                };
                styles.append(button);
            });
            sections.clock.prepend(styles);
            sections.indicators.append(checks);
            const seconds = checks.querySelector('[data-pref="showSeconds"]')?.closest('label');
            if (seconds) clockFields.append(seconds);
            const date = checks.querySelector('[data-pref="wallpaperShowDate"]')?.closest('label');
            if (date) sections.visual.append(date);
            const fontOptions = ['Outfit','Inter','Roboto','JetBrains Mono','system'];
            const select = (pref, label, options) => '<label>' + label + '<select data-pref="' + pref + '">' +
                options.map(([v,t]) => '<option value="' + v + '">' + t + '</option>').join('') + '</select></label>';
            const toggle = (pref, label) => '<label class="setting-item-row wp-check-row"><span class="setting-label">' + label +
                '</span><span class="switch wp-switch"><input type="checkbox" data-pref="' + pref + '"></span></label>';
            const range = (pref, label, min, max) => '<label>' + label + '<span class="settings-range-control"><input type="range" min="' + min +
                '" max="' + max + '" data-pref="' + pref + '"><output data-range-output="' + pref + '"></output></span></label>';
            sections.visual.insertAdjacentHTML('beforeend', '<div class="wp-editor-fields">' +
                select('fontFamily','Tipografía global',fontOptions.map(f => [f,f === 'system' ? 'Sistema' : f])) +
                select('layoutMode','Aplicaciones',[['pill','Pill'],['list','Lista'],['grid','Cuadrícula']]) +
                range('glassOpacity','Opacidad del cristal',10,90) +
                toggle('hideFolderLabels','Ocultar nombres de carpetas') +
                toggle('noblur','Desactivar cristal') + '</div>');
            sections.greetings.insertAdjacentHTML('beforeend', '<div class="wp-editor-fields">' +
                select('greetingPack','Pack de saludos',[['greetings','Saludos'],['quotes','Citas']]) +
                select('welcomeAnimation','Animación',[['blur','Desenfoque'],['fade','Desvanecer']]) +
                range('welcomeDuration','Duración (segundos)',1,30) +
                toggle('hideWelcome','Ocultar tras la duración') +
                toggle('hideWelcomeAlways','Ocultar siempre') + '</div><div class="wp-pack-preview"></div>');
            old.hidden = true;
            if (window.lucide) lucide.createIcons();
        },
        sync(editor, values) {
            editor.querySelectorAll('[data-clock-style]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.clockStyle === (values.clockStyle || 'digital'))));
            const preview = editor.querySelector('.wp-pack-preview');
            if (!preview) return;
            const packs = window.HomescreenGreetingPacks || {};
            const phrases = values.greetingPack === 'quotes' ? packs.citas || [] :
                [...(packs.generales || []), ...(packs.manana || []), ...(packs.tarde || []), ...(packs.noche || [])];
            preview.replaceChildren();
            phrases.forEach(text => {
                const p = document.createElement('p');
                p.textContent = text.replace(/\{user\}/g, localStorage.getItem('username') || 'Usuario');
                preview.append(p);
            });
        }
    };
})(); 
