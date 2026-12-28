(function () {
    'use strict';

    const STORAGE_KEY = 'neoAvatar1.profile';
    const LOCAL_BACKUP_KEY = 'homescreenLastLocalBackupAt';
    const GIST_ID_KEY = 'githubGistId';
    const GIST_LAST_SYNC_KEY = 'githubGistLastSyncAt';
    const GIST_SYNC_PROFILE_KEY = 'githubGistSyncProfile';
    const PRESET_LIMIT = 40;
    const VALUES = {
        frame: ['none', 'circle', 'squircle', 'rounded', 'card'],
        backdrop: ['none', 'subtle', 'radial', 'grid', 'solid'],
        shapeOverride: ['auto', 'organic', 'round', 'boxy', 'nub', 'cloud'],
        eyesOverride: ['auto', 'meh', 'happy', 'normal', 'wink', 'surprised', 'glasses'],
        mouthOverride: ['auto', 'flat', 'smile', 'open', 'neutral', 'cute'],
        colorOverride: ['auto', 'darkMono', 'vibrant', 'pastel', 'neon', 'warm', 'cool'],
        accessoryOverride: ['auto', 'none', 'blush', 'shine', 'antenna']
    };

    const RANGE_DEFAULTS = {
        eyeScale: { min: 0.5, max: 1.5, defaultVal: 1 }
    };

    const BOOLEAN_KEYS = ['animated', 'idle', 'blink', 'hover', 'gaze', 'showShadow', 'showRimLight', 'showBorder', 'includeMouth'];

    function defaultOptions(seed) {
        return {
            seed: seed || 'Usuario',
            shapeOverride: 'auto',
            eyesOverride: 'auto',
            mouthOverride: 'auto',
            colorOverride: 'auto',
            accessoryOverride: 'auto',
            animated: true,
            idle: true,
            blink: true,
            hover: true,
            gaze: true,
            showShadow: true,
            showRimLight: true,
            showBorder: true,
            eyeScale: 1,
            bodyScale: 1,
            frame: 'circle',
            backdrop: 'subtle',
            backdropColor: '#222832',
            size: '100%',
            ariaLabel: 'NEO-Avatar-1',
            includeMouth: false,
            standalone: false
        };
    }

    function normalizeHex(value) {
        if (typeof value !== 'string') return null;
        const trimmed = value.trim();
        if (/^#[\da-f]{6}$/i.test(trimmed)) return trimmed.toLowerCase();
        if (/^[\da-f]{6}$/i.test(trimmed)) return `#${trimmed.toLowerCase()}`;
        if (/^#[\da-f]{3}$/i.test(trimmed)) {
            return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`.toLowerCase();
        }
        return null;
    }

    function cleanOptions(source, fallbackSeed) {
        const base = defaultOptions(fallbackSeed);
        const input = source && typeof source === 'object' && !Array.isArray(source) ? source : {};
        Object.keys(VALUES).forEach(key => {
            if (VALUES[key].includes(input[key])) base[key] = input[key];
        });
        BOOLEAN_KEYS.forEach(key => {
            if (typeof input[key] === 'boolean') base[key] = input[key];
        });
        Object.keys(RANGE_DEFAULTS).forEach(key => {
            const value = Number(input[key]);
            const { min, max } = RANGE_DEFAULTS[key];
            if (Number.isFinite(value)) base[key] = Math.round(Math.max(min, Math.min(max, value)) * 100) / 100;
        });
        base.bodyScale = 1;
        if (typeof input.seed === 'string') base.seed = input.seed.slice(0, 64);
        const hex = normalizeHex(input.backdropColor);
        if (hex) base.backdropColor = hex;
        if (typeof input.size === 'number' && Number.isFinite(input.size) && input.size >= 16 && input.size <= 512) {
            base.size = input.size;
        } else if (typeof input.size === 'string' && /^(?:\d+(?:\.\d+)?(?:px|%)?)$/.test(input.size)) {
            const numeric = parseFloat(input.size);
            if (numeric >= 16 && numeric <= 512) base.size = input.size;
        }
        base.ariaLabel = 'NEO-Avatar-1';
        base.standalone = false;
        return base;
    }

    function parseIsoTime(value) {
        if (typeof value !== 'string' || !value.trim()) return null;
        const parsed = Date.parse(value);
        return Number.isNaN(parsed) ? null : new Date(parsed).toISOString();
    }

    function makeDefaultProfile(username) {
        return {
            version: 1,
            motionDefaultsVersion: 1,
            mode: 'automatic',
            options: defaultOptions(username),
            presets: [],
            activePresetId: null,
            updatedAt: null
        };
    }

    function normalizePreset(preset, index, username) {
        if (!preset || typeof preset !== 'object' || Array.isArray(preset)) return null;
        const normalized = {
            id: typeof preset.id === 'string' && preset.id.trim()
                ? preset.id.trim().slice(0, 80)
                : `preset-${index}`,
            name: (typeof preset.name === 'string' && preset.name.trim() ? preset.name.trim() : `Preset ${index + 1}`).slice(0, 32),
            options: cleanOptions(preset.options, username)
        };
        const createdAt = parseIsoTime(preset.createdAt);
        const updatedAt = parseIsoTime(preset.updatedAt);
        if (createdAt) normalized.createdAt = createdAt;
        if (updatedAt) normalized.updatedAt = updatedAt;
        return normalized;
    }

    function normalizeProfile(source, username) {
        if (!source || typeof source !== 'object' || Array.isArray(source)) {
            throw new Error('El perfil de NEO-Avatar-1 no tiene un formato válido.');
        }
        const profile = makeDefaultProfile(username);
        profile.mode = source.mode === 'custom' ? 'custom' : 'automatic';
        profile.options = cleanOptions(source.options, username);
        // Earlier versions disabled animation by default. Apply the new default once.
        if (source.motionDefaultsVersion !== 1) {
            profile.options.animated = true;
            profile.options.idle = true;
            profile.options.blink = true;
            profile.options.hover = true;
            profile.options.gaze = true;
        }
        profile.updatedAt = parseIsoTime(source.updatedAt);
        const seenIds = new Set();
        profile.presets = Array.isArray(source.presets)
            ? source.presets
                .map((preset, index) => normalizePreset(preset, index, username))
                .filter(preset => {
                    if (!preset || seenIds.has(preset.id)) return false;
                    seenIds.add(preset.id);
                    return true;
                })
                .slice(0, PRESET_LIMIT)
            : [];
        profile.activePresetId = typeof source.activePresetId === 'string' &&
            profile.presets.some(preset => preset.id === source.activePresetId)
            ? source.activePresetId
            : null;
        return profile;
    }

    function comparableOptions(options) {
        const clean = cleanOptions(options, options?.seed || 'Usuario');
        return JSON.stringify({
            seed: clean.seed,
            shapeOverride: clean.shapeOverride,
            eyesOverride: clean.eyesOverride,
            mouthOverride: clean.mouthOverride,
            colorOverride: clean.colorOverride,
            accessoryOverride: clean.accessoryOverride,
            animated: clean.animated,
            idle: clean.idle,
            blink: clean.blink,
            hover: clean.hover,
            gaze: clean.gaze,
            showShadow: clean.showShadow,
            showRimLight: clean.showRimLight,
            showBorder: clean.showBorder,
            eyeScale: clean.eyeScale,
            bodyScale: clean.bodyScale,
            frame: clean.frame,
            backdrop: clean.backdrop,
            backdropColor: clean.backdropColor,
            includeMouth: clean.includeMouth
        });
    }

    function mergeProfiles(baseRaw, incomingRaw, fallbackUsername) {
        const base = normalizeProfile(baseRaw, fallbackUsername);
        const incoming = normalizeProfile(incomingRaw, fallbackUsername);

        const baseTime = base.updatedAt ? Date.parse(base.updatedAt) : 0;
        const incomingTime = incoming.updatedAt ? Date.parse(incoming.updatedAt) : 0;

        let primary = base;
        if (incomingTime > baseTime) {
            primary = incoming;
        } else if (incomingTime === 0 && baseTime === 0 && base.mode === 'automatic' && incoming.mode === 'custom') {
            primary = incoming;
        }

        const presetMap = new Map();
        const addPreset = preset => {
            const existing = presetMap.get(preset.id);
            if (!existing) {
                presetMap.set(preset.id, preset);
                return;
            }
            const existingTime = existing.updatedAt ? Date.parse(existing.updatedAt) : 0;
            const nextTime = preset.updatedAt ? Date.parse(preset.updatedAt) : 0;
            if (nextTime >= existingTime) presetMap.set(preset.id, preset);
        };

        base.presets.forEach(addPreset);
        incoming.presets.forEach(preset => {
            if (presetMap.has(preset.id)) {
                addPreset(preset);
                return;
            }
            const sig = comparableOptions(preset.options);
            const normalizedName = preset.name.trim().toLocaleLowerCase('es');
            const duplicate = [...presetMap.values()].some(item =>
                item.name.trim().toLocaleLowerCase('es') === normalizedName &&
                comparableOptions(item.options) === sig
            );
            if (!duplicate) addPreset(preset);
        });

        const presets = [...presetMap.values()].slice(0, PRESET_LIMIT);
        const activePresetId = primary.activePresetId && presets.some(p => p.id === primary.activePresetId)
            ? primary.activePresetId
            : null;

        return {
            version: 1,
            motionDefaultsVersion: 1,
            mode: primary.mode,
            options: cleanOptions(primary.options, fallbackUsername),
            presets,
            activePresetId,
            updatedAt: primary.updatedAt || base.updatedAt || incoming.updatedAt || null
        };
    }

    function migrateLegacy(username) {
        const legacy = localStorage.getItem('blobatar_state');
        if (!legacy) return null;
        try {
            const old = JSON.parse(legacy);
            const options = defaultOptions(typeof old.seed === 'string' ? old.seed : username);
            ['shapeOverride', 'eyesOverride', 'mouthOverride', 'colorOverride', 'accessoryOverride'].forEach(key => {
                if (typeof old[key] === 'string') options[key] = old[key];
            });
            if (typeof old.idleEnabled === 'boolean') options.idle = old.idleEnabled;
            if (typeof old.blinkEnabled === 'boolean') options.blink = old.blinkEnabled;
            if (typeof old.hoverEnabled === 'boolean') options.hover = old.hoverEnabled;
            options.animated = Boolean(options.idle || options.blink || options.hover);
            return normalizeProfile({
                version: 1,
                mode: 'custom',
                options,
                presets: [],
                updatedAt: new Date().toISOString()
            }, username);
        } catch (error) {
            console.error('No se pudo migrar el estado anterior de Blobatar; la clave original se conserva.', error);
            return null;
        }
    }

    function notifyToast(message, icon) {
        if (typeof window.showToast === 'function') {
            window.showToast(message, icon || 'info');
        }
    }

    function formatBytes(bytes) {
        if (bytes < 1024) return `${bytes} B`;
        return `${(bytes / 1024).toFixed(bytes < 10240 ? 1 : 0)} KB`;
    }

    function formatDate(value) {
        const iso = parseIsoTime(value);
        if (!iso) return null;
        try {
            return new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
        } catch (_) {
            return new Date(iso).toLocaleString();
        }
    }

    function sanitizeFilenamePart(name) {
        const cleaned = String(name || 'Usuario')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-zA-Z0-9_-]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 32);
        return cleaned || 'Usuario';
    }

    function init() {
        const card = document.getElementById('settingsProfileCard');
        const settingsLayout = document.querySelector('.settings-layout');
        const profileView = document.getElementById('neoProfileView');
        const preview = document.getElementById('neoProfilePreview');
        if (!card || !settingsLayout || !profileView || !preview || !window.Blobatar) return;

        const usernameInput = document.getElementById('neoProfileUsername');
        const status = document.getElementById('neoProfileStatus');
        const backBtn = document.getElementById('neoProfileBack');
        const backLabel = document.getElementById('neoProfileBackLabel');
        const profileTitle = document.getElementById('neoProfileTitle');
        const controlsCol = document.getElementById('neoAvatarControls');
        const sideCol = document.getElementById('neoProfileSide');
        const viewActions = document.getElementById('neoProfileViewActions');
        const stageTools = document.getElementById('neoEditorStageTools');
        const colorField = document.getElementById('neoBackdropColorField');
        const colorPicker = document.getElementById('neoBackdropColorPicker');
        const colorHexInput = document.getElementById('neoBackdropColorHex');
        const mouthField = document.getElementById('neoMouthField');
        const motionNote = document.getElementById('neoMotionNote');
        const avatarAutoBtn = document.getElementById('neoAvatarAuto');

        const presetModal = document.getElementById('neoPresetModal');
        const presetModalTitle = document.getElementById('neoPresetModalTitle');
        const presetModalHeading = document.getElementById('neoPresetModalHeading');
        const presetModalMeta = document.getElementById('neoPresetModalMeta');
        const presetModalPreview = document.getElementById('neoPresetModalPreview');
        const presetNameInput = document.getElementById('neoPresetNameInput');
        const presetNameError = document.getElementById('neoPresetNameError');
        const presetModalCancelBtn = document.getElementById('neoPresetModalCancelBtn');
        const presetModalConfirmBtn = document.getElementById('neoPresetModalConfirmBtn');

        const exportModal = document.getElementById('neoAvatarExportModal');
        const exportPreview = document.getElementById('neoExportPreview');
        const exportFilename = document.getElementById('neoExportFilename');
        const exportSizeGroup = document.getElementById('neoExportSizeGroup');
        const exportNote = document.getElementById('neoExportNote');
        const exportError = document.getElementById('neoExportError');
        const exportCancelBtn = document.getElementById('neoExportCancelBtn');
        const exportDownloadBtn = document.getElementById('neoExportDownloadBtn');

        let username = (localStorage.getItem('username') || 'Usuario').trim() || 'Usuario';
        let profile;
        let draft = null;
        let draftInitialSig = '';
        let editing = false;
        let profileOpen = false;
        let storageCorrupt = false;
        let presetModalContext = null;
        let exportState = { format: 'png', size: 1024, options: null };
        let onboardingEditor = null;
        let onboardingSavedName = null;
        const onboardingName = document.getElementById('onboardingUsernameInput');
        const onboardingCard = document.getElementById('onboardingAvatarCard');
        const onboardingStatus = document.getElementById('onboardingNameStatus');
        const onboardingModal = document.getElementById('onboardingModal');
        const instances = new WeakMap();
        const dropdowns = new Map();
        let openDropdown = null;

        function closeDropdown() {
            if (!openDropdown) return;
            openDropdown.wrapper.classList.remove('active');
            openDropdown.trigger.setAttribute('aria-expanded', 'false');
            openDropdown = null;
        }

        function syncDropdowns() {
            dropdowns.forEach(({ select, trigger, menu }) => {
                trigger.firstElementChild.textContent = select.selectedOptions[0]?.textContent || '';
                trigger.disabled = select.disabled;
                menu.querySelectorAll('button').forEach(button => {
                    const selected = button.dataset.value === select.value;
                    button.classList.toggle('selected', selected);
                    button.setAttribute('aria-selected', String(selected));
                });
            });
        }

        function setupDropdowns() {
            document.querySelectorAll('#neoAvatarControls select[data-avatar-option]').forEach((select, index) => {
                const label = select.parentElement;
                const field = document.createElement('div');
                field.className = label.className;
                if (label.id) { field.id = label.id; label.removeAttribute('id'); }
                while (label.firstChild) field.appendChild(label.firstChild);
                label.replaceWith(field);
                select.hidden = true;
                const wrapper = document.createElement('div');
                wrapper.className = 'custom-dropdown app-form-dropdown neo-select';
                const trigger = document.createElement('button');
                trigger.type = 'button';
                trigger.className = 'dropdown-select';
                trigger.setAttribute('aria-haspopup', 'listbox');
                trigger.setAttribute('aria-expanded', 'false');
                trigger.setAttribute('aria-label', field.firstElementChild?.textContent || 'Opciones');
                trigger.innerHTML = '<span></span><i data-lucide="chevron-down" aria-hidden="true"></i>';
                const menu = document.createElement('div');
                menu.className = 'dropdown-options';
                menu.id = 'neoSelectMenu' + index;
                menu.setAttribute('role', 'listbox');
                trigger.setAttribute('aria-controls', menu.id);
                const item = { select, wrapper, trigger, menu };
                select.querySelectorAll('option').forEach(option => {
                    const button = document.createElement('button');
                    button.type = 'button';
                    button.className = 'dropdown-option';
                    button.setAttribute('role', 'option');
                    button.dataset.value = option.value;
                    button.textContent = option.textContent;
                    button.addEventListener('click', () => {
                        select.value = option.value;
                        select.dispatchEvent(new Event('change', { bubbles: true }));
                        syncDropdowns();
                        closeDropdown();
                        trigger.focus();
                    });
                    menu.appendChild(button);
                });
                trigger.addEventListener('click', () => {
                    const wasOpen = openDropdown === item;
                    closeDropdown();
                    if (wasOpen) return;
                    const rect = trigger.getBoundingClientRect();
                    const height = Math.min(230, menu.children.length * 38 + 8);
                    const above = window.innerHeight - rect.bottom < height + 10 && rect.top > height + 10;
                    menu.style.width = rect.width + 'px';
                    menu.style.left = rect.left + 'px';
                    menu.style.top = (above ? rect.top - height - 6 : rect.bottom + 6) + 'px';
                    menu.style.maxHeight = height + 'px';
                    wrapper.classList.add('active');
                    trigger.setAttribute('aria-expanded', 'true');
                    openDropdown = item;
                });
                wrapper.addEventListener('keydown', event => {
                    if (event.key === 'Escape' && openDropdown === item) {
                        event.preventDefault(); event.stopPropagation(); closeDropdown(); trigger.focus();
                    } else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && openDropdown === item) {
                        event.preventDefault(); event.stopPropagation();
                        const buttons = Array.from(menu.children);
                        const current = buttons.indexOf(document.activeElement);
                        buttons[(current + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length].focus();
                    }
                });
                wrapper.append(trigger, menu);
                field.appendChild(wrapper);
                dropdowns.set(select, item);
            });
            document.addEventListener('pointerdown', event => {
                if (openDropdown && !openDropdown.wrapper.contains(event.target)) closeDropdown();
            });
            window.addEventListener('resize', closeDropdown);
            document.addEventListener('scroll', event => {
                if (openDropdown && !openDropdown.menu.contains(event.target)) closeDropdown();
            }, true);
            syncDropdowns();
        }
        const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

        function setStatus(message, isError) {
            if (!status) return;
            status.textContent = message || '';
            status.dataset.error = String(Boolean(isError));
        }

        function readProfile() {
            username = (localStorage.getItem('username') || 'Usuario').trim() || 'Usuario';
            const serialized = localStorage.getItem(STORAGE_KEY);
            storageCorrupt = false;
            if (serialized) {
                try {
                    const stored = JSON.parse(serialized);
                    profile = normalizeProfile(stored, username);
                    if (stored.motionDefaultsVersion !== 1) persistProfile(false);
                    return;
                } catch (error) {
                    console.error('No se pudo leer el perfil guardado de NEO-Avatar-1.', error);
                    storageCorrupt = true;
                    setStatus('No se pudo leer el perfil guardado. Se conserva el dato original.', true);
                }
            }
            profile = migrateLegacy(username) || makeDefaultProfile(username);
            if (serialized) return;
            persistProfile(false);
        }

        function persistProfile(updateTimestamp) {
            if (updateTimestamp) profile.updatedAt = new Date().toISOString();
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
                storageCorrupt = false;
                renderProfileData();
                return true;
            } catch (error) {
                console.error('No se pudo guardar el perfil de NEO-Avatar-1.', error);
                setStatus('No se pudo guardar el perfil en el almacenamiento local.', true);
                notifyToast('No se pudo guardar el perfil localmente', 'alert-circle');
                return false;
            }
        }

        function automaticOptions() {
            const defaults = defaultOptions(username);
            const named = window.Blobatar.resolveNameAvatar(username, defaults);
            return cleanOptions(named, username);
        }

        function currentOptions() {
            if (profile.mode === 'automatic') {
                return Object.assign(automaticOptions(), {
                    animated: true, idle: true, blink: true, hover: true, gaze: true
                });
            }
            return cleanOptions(profile.options, username);
        }

        function editorSourceOptions() {
            if (profile.mode === 'automatic') {
                return automaticOptions();
            }
            return cleanOptions(profile.options, username);
        }

        function displayOptions(options, animated) {
            const result = cleanOptions(options, username);
            result.animated = Boolean(animated && result.animated && !reduceMotionQuery.matches);
            result.ariaLabel = 'NEO-Avatar-1';
            result.standalone = false;
            return result;
        }

        function drawAvatar(container, options, animate) {
            if (!container) return;
            const safeOptions = displayOptions(options, animate);
            let instance = instances.get(container);
            if (instance) instance.update(safeOptions, false);
            else {
                instance = window.Blobatar.mount(container, safeOptions);
                if (instance) instances.set(container, instance);
            }
        }

        function isDirty() {
            if (!editing || !draft) return false;
            return comparableOptions(draft) !== draftInitialSig;
        }

        function syncEditingUI() {
            profileView.dataset.editing = String(editing);
            controlsCol.hidden = !editing;
            sideCol.hidden = editing;
            viewActions.hidden = editing;
            stageTools.hidden = !editing;
            backLabel.textContent = editing ? 'Volver al perfil' : 'Volver a Ajustes';
            profileTitle.textContent = editing ? 'Personalizar avatar' : 'Perfil';
            if (onboardingEditor) backLabel.textContent = 'Volver al recorrido';
            if (avatarAutoBtn) avatarAutoBtn.hidden = profile.mode === 'automatic';
            if (motionNote) motionNote.hidden = !reduceMotionQuery.matches;
        }

        function renderPreview() {
            const options = editing && draft ? draft : currentOptions();
            drawAvatar(preview, options, true);
            document.getElementById('neoProfilePreviewName').textContent = username;
            const modeLabel = document.getElementById('neoProfileModeLabel');
            if (editing) {
                modeLabel.textContent = isDirty() ? 'Sin guardar' : 'Editando';
                modeLabel.dataset.state = isDirty() ? 'dirty' : 'editing';
            } else {
                modeLabel.textContent = profile.mode === 'automatic' ? 'Automático' : 'Personalizado';
                modeLabel.dataset.state = profile.mode;
            }
            syncEditingUI();
        }

        function renderCard() {
            document.getElementById('settingsProfileName').textContent = username;
            drawAvatar(document.getElementById('settingsProfileAvatar'), currentOptions(), true);
        }

        function createActionButton(iconName, label, ariaLabel, className, onClick) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = className;
            button.setAttribute('aria-label', ariaLabel);
            button.title = ariaLabel;
            const icon = document.createElement('i');
            icon.dataset.lucide = iconName;
            icon.setAttribute('aria-hidden', 'true');
            button.appendChild(icon);
            if (label) {
                const text = document.createElement('span');
                text.textContent = label;
                button.appendChild(text);
            }
            button.addEventListener('click', onClick);
            return button;
        }

        function renderPresets() {
            const list = document.getElementById('neoProfilePresets');
            const badge = document.getElementById('neoProfilePresetBadge');
            list.replaceChildren();
            if (badge) badge.textContent = String(profile.presets.length);

            if (!profile.presets.length) {
                const empty = document.createElement('div');
                empty.className = 'neo-profile-empty';
                const icon = document.createElement('i');
                icon.dataset.lucide = 'bookmark';
                icon.setAttribute('aria-hidden', 'true');
                const title = document.createElement('strong');
                title.textContent = 'Tu biblioteca está vacía';
                const desc = document.createElement('p');
                desc.textContent = 'Guarda tu avatar actual para volver a él o probar variantes.';
                const cta = document.createElement('button');
                cta.type = 'button';
                cta.className = 'neo-profile-button neo-profile-button--primary';
                cta.textContent = 'Guardar avatar actual';
                cta.addEventListener('click', () => openSavePresetModal());
                empty.append(icon, title, desc, cta);
                list.appendChild(empty);
                if (window.lucide) window.lucide.createIcons();
                return;
            }

            profile.presets.forEach(preset => {
                const isActive = profile.activePresetId === preset.id;
                const item = document.createElement('article');
                item.className = `neo-profile-preset${isActive ? ' is-active' : ''}`;

                const top = document.createElement('div');
                top.className = 'neo-profile-preset-top';

                const thumb = document.createElement('div');
                thumb.className = 'neo-profile-preset-preview';
                thumb.setAttribute('aria-hidden', 'true');
                thumb.innerHTML = window.Blobatar.svg(Object.assign({}, cleanOptions(preset.options, username), {
                    size: 56,
                    animated: false,
                    idle: false,
                    blink: false,
                    hover: false,
                    gaze: false,
                    ariaLabel: 'Vista previa'
                }));

                const meta = document.createElement('div');
                meta.className = 'neo-profile-preset-info';
                const name = document.createElement('strong');
                name.textContent = preset.name;
                meta.appendChild(name);

                if (isActive) {
                    const pill = document.createElement('span');
                    pill.className = 'neo-preset-active-pill';
                    pill.textContent = 'Activo';
                    meta.appendChild(pill);
                } else if (preset.options?.animated) {
                    const pill = document.createElement('span');
                    pill.className = 'neo-preset-meta-pill';
                    pill.textContent = 'Animado';
                    meta.appendChild(pill);
                }

                top.append(thumb, meta);

                const actions = document.createElement('div');
                actions.className = 'neo-profile-preset-actions';
                actions.append(
                    createActionButton(
                        isActive ? 'check' : 'play',
                        isActive ? 'Aplicado' : 'Aplicar',
                        `Aplicar preset ${preset.name}`,
                        `neo-preset-apply${isActive ? ' is-applied' : ''}`,
                        () => applyPreset(preset.id)
                    ),
                    createActionButton(
                        'pencil',
                        '',
                        `Renombrar preset ${preset.name}`,
                        'neo-preset-icon-btn',
                        () => openRenamePresetModal(preset.id)
                    ),
                    createActionButton(
                        'copy',
                        '',
                        `Duplicar preset ${preset.name}`,
                        'neo-preset-icon-btn',
                        () => duplicatePreset(preset.id)
                    ),
                    createActionButton(
                        'trash-2',
                        '',
                        `Eliminar preset ${preset.name}`,
                        'neo-preset-icon-btn is-danger',
                        () => deletePreset(preset.id)
                    )
                );

                item.append(top, actions);
                list.appendChild(item);
            });

            if (window.lucide) window.lucide.createIcons();
            document.getElementById('neoProfilePresetCount').textContent = `${profile.presets.length} / ${PRESET_LIMIT}`;
        }

        function renderProfileData() {
            const presetCountEl = document.getElementById('neoProfilePresetCount');
            const storageSizeEl = document.getElementById('neoProfileStorageSize');
            const updatedAtEl = document.getElementById('neoProfileUpdatedAt');
            const backupStatusEl = document.getElementById('neoProfileBackupStatus');
            const gistStatusEl = document.getElementById('neoProfileGistStatus');

            if (presetCountEl) presetCountEl.textContent = `${profile.presets.length} / ${PRESET_LIMIT}`;
            if (storageSizeEl) {
                const serialized = localStorage.getItem(STORAGE_KEY) || '';
                const usernameData = localStorage.getItem('username') || '';
                storageSizeEl.textContent = formatBytes(new Blob([serialized, usernameData]).size);
            }
            if (updatedAtEl) {
                updatedAtEl.textContent = formatDate(profile.updatedAt) || 'Aún no modificado';
            }
            if (backupStatusEl) {
                const localBackupDate = formatDate(localStorage.getItem(LOCAL_BACKUP_KEY));
                backupStatusEl.textContent = localBackupDate
                    ? `Exportada el ${localBackupDate}`
                    : 'No registrada en este navegador';
            }
            if (gistStatusEl) {
                const gistId = localStorage.getItem(GIST_ID_KEY);
                const gistSyncDate = formatDate(localStorage.getItem(GIST_LAST_SYNC_KEY));
                const syncProfileEnabled = localStorage.getItem(GIST_SYNC_PROFILE_KEY) !== 'false';
                if (!gistId) {
                    gistStatusEl.textContent = 'No configurado';
                } else if (!syncProfileEnabled) {
                    gistStatusEl.textContent = 'Perfil excluido de la sincronización';
                } else if (gistSyncDate) {
                    gistStatusEl.textContent = `Última sync: ${gistSyncDate}`;
                } else {
                    gistStatusEl.textContent = 'Configurado, pendiente de sincronizar';
                }
            }
        }

        function syncSwitchVisual(key, value) {
            const sw = document.querySelector(`[data-avatar-switch="${key}"]`);
            if (!sw) return;
            const checked = Boolean(value);
            sw.classList.toggle('on', checked);
            sw.setAttribute('aria-checked', String(checked));
        }

        function syncRangeVisual(key, value) {
            const input = document.querySelector(`input[type="range"][data-avatar-option="${key}"]`);
            const output = document.querySelector(`[data-avatar-value="${key}"]`);
            const resetBtn = document.querySelector(`[data-reset-range="${key}"]`);
            const config = RANGE_DEFAULTS[key];
            if (!input || !config) return;
            const numeric = Number(value);
            const pct = ((numeric - config.min) / (config.max - config.min)) * 100;
            input.style.setProperty('--range-progress', `${Math.max(0, Math.min(100, pct))}%`);
            if (output) output.value = `${Math.round(numeric * 100)}%`;
            if (resetBtn) resetBtn.hidden = Math.abs(numeric - config.defaultVal) < 0.001;
        }

        function syncFrameVisual(value) {
            document.querySelectorAll('[data-frame-value]').forEach(button => {
                button.setAttribute('aria-pressed', String(button.dataset.frameValue === value));
            });
        }

        function updateControlVisibility(key, value) {
            if (key === 'backdrop' && colorField) {
                colorField.hidden = value === 'none';
            }
            if (key === 'includeMouth' && mouthField) {
                const enabled = Boolean(value);
                mouthField.classList.toggle('is-disabled', !enabled);
                const select = mouthField.querySelector('select');
                if (select) select.disabled = !enabled;
                syncDropdowns();
            }
            if (key === 'frame') syncFrameVisual(value);
        }

        function loadDraft(options, captureInitial) {
            draft = cleanOptions(options, username);
            if (captureInitial) draftInitialSig = comparableOptions(draft);

            document.querySelectorAll('[data-avatar-option]').forEach(control => {
                const key = control.dataset.avatarOption;
                control.value = String(draft[key]);
                updateControlVisibility(key, draft[key]);
                if (control.type === 'range') syncRangeVisual(key, draft[key]);
            });
            if (colorHexInput) colorHexInput.value = draft.backdropColor.toUpperCase();
            ['includeMouth', 'showShadow', 'showRimLight', 'showBorder', 'animated'].forEach(key => {
                syncSwitchVisual(key, draft[key]);
            });
            updateControlVisibility('includeMouth', draft.includeMouth);
            syncDropdowns();
            renderPreview();
        }

        function startEditing() {
            editing = true;
            const source = editorSourceOptions();
            loadDraft(source, true);
            profileView.scrollTop = 0;
            const firstDetails = controlsCol.querySelector('.neo-profile-control-group');
            if (firstDetails) firstDetails.open = true;
            controlsCol.scrollTop = 0;
            if (window.lucide) window.lucide.createIcons();
        }

        function closeEditorWithoutSaving() {
            if (onboardingEditor) {
                finishOnboardingEditor();
                return;
            }
            editing = false;
            draft = null;
            draftInitialSig = '';
            renderPreview();
            profileView.scrollTop = 0;
        }

        function requestCancelEditing() {
            if (!editing) return;
            if (isDirty() && typeof window.requestAppConfirmation === 'function') {
                window.requestAppConfirmation({
                    title: 'Descartar cambios',
                    message: 'Has modificado tu avatar pero aún no has guardado. ¿Quieres salir del editor y descartar los cambios?',
                    confirmLabel: 'Descartar',
                    onConfirm: closeEditorWithoutSaving
                });
                return;
            }
            closeEditorWithoutSaving();
        }

        function saveEditorChanges() {
            if (!editing || !draft) return;
            const nextOptions = cleanOptions(draft, username);
            const matchingPreset = profile.presets.find(p => comparableOptions(p.options) === comparableOptions(nextOptions));
            profile.options = nextOptions;
            profile.mode = 'custom';
            profile.activePresetId = matchingPreset ? matchingPreset.id : null;
            if (persistProfile(true)) {
                editing = false;
                draft = null;
                draftInitialSig = '';
                renderAll();
                if (onboardingEditor) finishOnboardingEditor();
                setStatus('Avatar personalizado guardado en este dispositivo.');
                notifyToast('Avatar guardado correctamente', 'check');
            }
        }

        function updateUsernameDisplay() {
            username = (localStorage.getItem('username') || 'Usuario').trim() || 'Usuario';
            document.getElementById('settingsProfileName').textContent = username;
            document.getElementById('neoProfilePreviewName').textContent = username;
            if (profile.mode === 'automatic') {
                renderCard();
                if (!editing) renderPreview();
            }
            if (usernameInput && !profileOpen) usernameInput.value = username;
        }

        function findPreset(id) {
            return profile.presets.find(item => item.id === id);
        }

        function generateUniquePresetName(baseName) {
            const existing = new Set(profile.presets.map(p => p.name.trim().toLocaleLowerCase('es')));
            const cleanBase = baseName.trim().slice(0, 32) || 'Mi diseño';
            if (!existing.has(cleanBase.toLocaleLowerCase('es'))) return cleanBase;
            let counter = 2;
            while (counter < 999) {
                const suffix = ` ${counter}`;
                const candidate = `${cleanBase.slice(0, 32 - suffix.length).trim()}${suffix}`;
                if (!existing.has(candidate.toLocaleLowerCase('es'))) return candidate;
                counter += 1;
            }
            return cleanBase;
        }

        function validatePresetName(rawName, ignoreId) {
            const name = rawName.trim();
            if (!name) return 'Introduce un nombre para el preset.';
            if (name.length > 32) return 'El nombre no puede superar los 32 caracteres.';
            if (/[\u0000-\u001f\u007f]/.test(name)) return 'El nombre contiene caracteres no válidos.';
            const lower = name.toLocaleLowerCase('es');
            const duplicate = profile.presets.some(p => p.id !== ignoreId && p.name.trim().toLocaleLowerCase('es') === lower);
            if (duplicate) return 'Ya existe un preset con ese nombre.';
            return '';
        }

        function updatePresetModalError() {
            if (!presetModalContext) return false;
            const err = validatePresetName(presetNameInput.value, presetModalContext.presetId || null);
            presetNameError.textContent = err;
            presetNameError.hidden = !err;
            presetModalConfirmBtn.disabled = Boolean(err);
            return !err;
        }

        function openPresetModal(context) {
            presetModalContext = context;
            const isRename = context.mode === 'rename';
            presetModalTitle.textContent = isRename ? 'Renombrar preset' : 'Guardar preset';
            presetModalHeading.textContent = isRename ? 'Editar nombre' : 'Nuevo diseño';
            presetModalMeta.textContent = isRename
                ? 'Actualiza el nombre para identificar fácilmente este diseño.'
                : 'Guarda la apariencia completa para aplicarla cuando quieras.';
            presetModalConfirmBtn.textContent = isRename ? 'Guardar nombre' : 'Guardar preset';
            presetNameInput.value = context.initialName;
            drawAvatar(presetModalPreview, context.options, false);
            updatePresetModalError();
            if (typeof window.openModal === 'function') window.openModal('neoPresetModal');
            else presetModal.classList.add('active');
            requestAnimationFrame(() => {
                presetNameInput.focus();
                presetNameInput.select();
            });
            if (window.lucide) window.lucide.createIcons();
        }

        function closePresetModal() {
            presetModalContext = null;
            if (typeof window.closeModal === 'function') window.closeModal('neoPresetModal');
            else presetModal.classList.remove('active');
        }

        function openSavePresetModal() {
            if (profile.presets.length >= PRESET_LIMIT) {
                setStatus(`Has alcanzado el límite de ${PRESET_LIMIT} presets.`, true);
                notifyToast(`Límite de ${PRESET_LIMIT} presets alcanzado`, 'alert-circle');
                return;
            }
            const opts = cleanOptions(editing && draft ? draft : currentOptions(), username);
            const suggested = generateUniquePresetName(`Mi diseño ${profile.presets.length + 1}`);
            openPresetModal({ mode: 'save', presetId: null, initialName: suggested, options: opts });
        }

        function openRenamePresetModal(id) {
            const preset = findPreset(id);
            if (!preset) return;
            openPresetModal({
                mode: 'rename',
                presetId: preset.id,
                initialName: preset.name,
                options: cleanOptions(preset.options, username)
            });
        }

        function submitPresetModal() {
            if (!presetModalContext || !updatePresetModalError()) return;
            const name = presetNameInput.value.trim().slice(0, 32);
            const now = new Date().toISOString();

            if (presetModalContext.mode === 'rename') {
                const preset = findPreset(presetModalContext.presetId);
                if (!preset) {
                    closePresetModal();
                    return;
                }
                preset.name = name;
                preset.updatedAt = now;
                if (persistProfile(true)) {
                    renderPresets();
                    setStatus(`Preset renombrado a «${preset.name}».`);
                    notifyToast('Nombre actualizado', 'check');
                }
                closePresetModal();
                return;
            }

            if (profile.presets.length >= PRESET_LIMIT) {
                notifyToast(`Límite de ${PRESET_LIMIT} presets alcanzado`, 'alert-circle');
                closePresetModal();
                return;
            }
            const preset = {
                id: `preset-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                name,
                options: cleanOptions(presetModalContext.options, username),
                createdAt: now,
                updatedAt: now
            };
            profile.presets.push(preset);
            if (persistProfile(true)) {
                renderPresets();
                setStatus(`Preset «${preset.name}» guardado.`);
                notifyToast(`Preset «${preset.name}» guardado`, 'bookmark-check');
            }
            closePresetModal();
        }

        function applyPreset(id) {
            const preset = findPreset(id);
            if (!preset) return;
            profile.options = cleanOptions(preset.options, username);
            profile.mode = 'custom';
            profile.activePresetId = preset.id;
            editing = false;
            draft = null;
            draftInitialSig = '';
            if (persistProfile(true)) {
                renderAll();
                setStatus(`Se aplicó «${preset.name}».`);
                notifyToast(`Aplicado «${preset.name}»`, 'sparkles');
            }
        }

        function duplicatePreset(id) {
            const preset = findPreset(id);
            if (!preset) return;
            if (profile.presets.length >= PRESET_LIMIT) {
                setStatus(`Has alcanzado el límite de ${PRESET_LIMIT} presets.`, true);
                notifyToast(`Límite de ${PRESET_LIMIT} presets alcanzado`, 'alert-circle');
                return;
            }
            const now = new Date().toISOString();
            const copyName = generateUniquePresetName(`${preset.name.slice(0, 26).trim()} copia`);
            const copy = {
                id: `preset-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                name: copyName,
                options: cleanOptions(preset.options, username),
                createdAt: now,
                updatedAt: now
            };
            profile.presets.push(copy);
            if (persistProfile(true)) {
                renderAll();
                setStatus(`Preset duplicado como «${copy.name}».`);
                notifyToast(`Preset duplicado`, 'copy');
            }
        }

        function deletePreset(id) {
            const preset = findPreset(id);
            if (!preset) return;
            const executeDelete = () => {
                profile.presets = profile.presets.filter(item => item.id !== id);
                if (profile.activePresetId === id) profile.activePresetId = null;
                if (persistProfile(true)) {
                    renderAll();
                    setStatus(`Preset «${preset.name}» eliminado.`);
                    notifyToast('Preset eliminado', 'trash-2');
                }
            };
            if (typeof window.requestAppConfirmation === 'function') {
                window.requestAppConfirmation({
                    title: 'Eliminar preset',
                    message: `¿Seguro que quieres eliminar «${preset.name}»? Esta acción no se puede deshacer.`,
                    confirmLabel: 'Eliminar',
                    onConfirm: executeDelete
                });
            } else {
                executeDelete();
            }
        }

        function updateExportModalUI() {
            const isSvg = exportState.format === 'svg';
            const ext = isSvg ? 'svg' : 'png';
            const namePart = sanitizeFilenamePart(username);
            exportFilename.textContent = `NEO-Avatar-${namePart}.${ext}`;
            exportSizeGroup.hidden = isSvg;
            exportDownloadBtn.textContent = isSvg ? 'Descargar SVG' : `Descargar PNG (${exportState.size} px)`;
            exportNote.textContent = isSvg
                ? 'Archivo SVG vectorial escalable sin pérdida de calidad, ideal para diseño o web.'
                : `Imagen PNG de alta resolución (${exportState.size} × ${exportState.size} px), lista para usar en cualquier plataforma.`;
            exportError.hidden = true;
            exportError.textContent = '';

            document.querySelectorAll('[data-export-format]').forEach(btn => {
                const active = btn.dataset.exportFormat === exportState.format;
                btn.classList.toggle('is-active', active);
                btn.setAttribute('aria-checked', String(active));
            });
            document.querySelectorAll('[data-export-size]').forEach(btn => {
                const active = Number(btn.dataset.exportSize) === exportState.size;
                btn.classList.toggle('is-active', active);
                btn.setAttribute('aria-checked', String(active));
            });
        }

        function openExportModal() {
            exportState = {
                format: 'png',
                size: 1024,
                options: cleanOptions(editing && draft ? draft : currentOptions(), username)
            };
            const previewOpts = Object.assign({}, exportState.options, {
                size: '100%',
                animated: false,
                idle: false,
                blink: false,
                hover: false,
                gaze: false
            });
            drawAvatar(exportPreview, previewOpts, false);
            updateExportModalUI();
            if (typeof window.openModal === 'function') window.openModal('neoAvatarExportModal');
            else exportModal.classList.add('active');
            if (window.lucide) window.lucide.createIcons();
        }

        function closeExportModal() {
            if (typeof window.closeModal === 'function') window.closeModal('neoAvatarExportModal');
            else exportModal.classList.remove('active');
        }

        function triggerDownload(blob, filename) {
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        }

        function buildExportSvg(options, sizeValue, standalone) {
            const clean = cleanOptions(options, username);
            return window.Blobatar.svg(Object.assign({}, clean, {
                size: sizeValue,
                animated: false,
                idle: false,
                blink: false,
                hover: false,
                gaze: false,
                standalone: Boolean(standalone),
                ariaLabel: 'NEO-Avatar-1'
            }));
        }

        function performExport() {
            if (!exportState.options) return;
            const filename = exportFilename.textContent || 'NEO-Avatar-Usuario.png';
            exportError.hidden = true;

            if (exportState.format === 'svg') {
                try {
                    const svg = buildExportSvg(exportState.options, 512, true);
                    triggerDownload(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), filename);
                    notifyToast(`Descargado ${filename}`, 'download');
                    closeExportModal();
                } catch (error) {
                    console.error('Error al exportar SVG:', error);
                    exportError.textContent = 'No se pudo generar el archivo SVG.';
                    exportError.hidden = false;
                }
                return;
            }

            const size = exportState.size || 1024;
            exportDownloadBtn.disabled = true;
            exportDownloadBtn.textContent = 'Generando…';

            try {
                const svg = buildExportSvg(exportState.options, size, true);
                const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
                const url = URL.createObjectURL(svgBlob);
                const img = new Image();
                img.onload = () => {
                    try {
                        const canvas = document.createElement('canvas');
                        canvas.width = size;
                        canvas.height = size;
                        const ctx = canvas.getContext('2d');
                        if (!ctx) throw new Error('Canvas no disponible');
                        ctx.clearRect(0, 0, size, size);
                        ctx.drawImage(img, 0, 0, size, size);
                        URL.revokeObjectURL(url);
                        canvas.toBlob(blob => {
                            exportDownloadBtn.disabled = false;
                            updateExportModalUI();
                            if (!blob) {
                                exportError.textContent = 'No se pudo convertir el avatar a PNG.';
                                exportError.hidden = false;
                                return;
                            }
                            triggerDownload(blob, filename);
                            notifyToast(`Descargado ${filename}`, 'download');
                            closeExportModal();
                        }, 'image/png');
                    } catch (err) {
                        URL.revokeObjectURL(url);
                        exportDownloadBtn.disabled = false;
                        updateExportModalUI();
                        exportError.textContent = 'No se pudo generar el archivo PNG.';
                        exportError.hidden = false;
                    }
                };
                img.onerror = () => {
                    URL.revokeObjectURL(url);
                    exportDownloadBtn.disabled = false;
                    updateExportModalUI();
                    exportError.textContent = 'Error al renderizar el avatar para exportación PNG.';
                    exportError.hidden = false;
                };
                img.src = url;
            } catch (error) {
                exportDownloadBtn.disabled = false;
                updateExportModalUI();
                exportError.textContent = 'No se pudo generar el archivo PNG.';
                exportError.hidden = false;
            }
        }

        function renderAll() {
            renderCard();
            renderPreview();
            renderPresets();
            renderProfileData();
        }

        function renderOnboardingAvatar() {
            if (!onboardingCard || !onboardingName) return;
            const visible = Boolean(onboardingSavedName && onboardingName.value.trim() === onboardingSavedName);
            onboardingCard.hidden = !visible;
            if (visible) drawAvatar(document.getElementById('onboardingAvatarPreview'), currentOptions(), true);
        }

        function prepareOnboarding() {
            if (!onboardingName) return;
            const stored = (localStorage.getItem('username') || '').trim();
            onboardingName.value = stored;
            onboardingSavedName = stored || null;
            if (onboardingStatus) onboardingStatus.textContent = '';
            renderOnboardingAvatar();
        }

        function saveOnboardingName() {
            const value = onboardingName.value.trim();
            if (!value || value.length > 32 || /[\u0000-\u001f\u007f]/.test(value)) {
                onboardingStatus.textContent = 'Escribe un nombre de 1 a 32 caracteres.';
                onboardingName.focus();
                return false;
            }
            if (existingUsername) {
                existingUsername.value = value;
                existingUsername.dispatchEvent(new Event('input', { bubbles: true }));
                existingUsername.dispatchEvent(new Event('change', { bubbles: true }));
            } else {
                localStorage.setItem('username', value);
                updateUsernameDisplay();
                persistProfile(true);
            }
            onboardingName.value = value;
            onboardingSavedName = value;
            onboardingStatus.textContent = 'Nombre guardado en este dispositivo.';
            renderOnboardingAvatar();
            return true;
        }

        function openOnboardingEditor() {
            if (onboardingEditor) return;
            const placeholder = document.createComment('neo-profile-view');
            profileView.before(placeholder);
            const dialog = document.createElement('div');
            dialog.className = 'neo-onboarding-editor popup-entering';
            dialog.setAttribute('role', 'dialog');
            dialog.setAttribute('aria-modal', 'true');
            dialog.setAttribute('aria-labelledby', 'neoProfileTitle');
            dialog.addEventListener('keydown', event => {
                if (document.querySelector('.custom-modal.active')) return;
                if (event.key === 'Escape' || event.key === 'BrowserBack') {
                    event.preventDefault();
                    event.stopPropagation();
                    requestCancelEditing();
                } else if (event.key === 'Tab') {
                    const focusable = Array.from(dialog.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), summary, a[href]'))
                        .filter(element => element.getClientRects().length);
                    if (!focusable.length) return;
                    if (event.shiftKey && document.activeElement === focusable[0]) {
                        event.preventDefault();
                        focusable[focusable.length - 1].focus();
                    } else if (!event.shiftKey && document.activeElement === focusable[focusable.length - 1]) {
                        event.preventDefault();
                        focusable[0].focus();
                    }
                }
            });
            document.body.appendChild(dialog);
            dialog.appendChild(profileView);
            requestAnimationFrame(() => requestAnimationFrame(() => dialog.classList.remove('popup-entering')));
            onboardingEditor = { placeholder, dialog };
            onboardingModal.inert = true;
            onboardingModal.setAttribute('aria-modal', 'false');
            profileOpen = true;
            profileView.hidden = false;
            startEditing();
            backLabel.textContent = 'Volver al recorrido';
            backBtn.focus();
        }

        function finishOnboardingEditor() {
            if (!onboardingEditor) return;
            const { placeholder, dialog } = onboardingEditor;
            if (dialog.classList.contains('popup-closing')) return;
            closeDropdown();
            dialog.classList.add('popup-closing');
            setTimeout(() => {
            onboardingEditor = null;
            editing = false;
            profileOpen = false;
            draft = null;
            draftInitialSig = '';
            profileView.hidden = true;
            placeholder.replaceWith(profileView);
            dialog.remove();
            onboardingModal.inert = false;
            onboardingModal.setAttribute('aria-modal', 'true');
            renderAll();
            renderOnboardingAvatar();
            document.getElementById('onboardingCustomizeAvatar')?.focus();
            }, 200);
        }

        function openProfile() {
            profileOpen = true;
            editing = false;
            draft = null;
            draftInitialSig = '';
            settingsLayout.hidden = true;
            profileView.hidden = false;
            profileView.scrollTop = 0;
            if (usernameInput) usernameInput.value = username;
            renderAll();
            if (window.lucide) window.lucide.createIcons();
            backBtn.focus();
        }

        function closeProfile() {
            if (editing) {
                requestCancelEditing();
                return;
            }
            if (onboardingEditor) { finishOnboardingEditor(); return; }
            profileOpen = false;
            profileView.hidden = true;
            settingsLayout.hidden = false;
            card.focus();
        }

        function resetView() {
            profileOpen = false;
            editing = false;
            draft = null;
            draftInitialSig = '';
            profileView.dataset.editing = 'false';
            profileView.hidden = true;
            settingsLayout.hidden = false;
        }

        function handleEscape() {
            if (!profileOpen) return false;
            if (editing) {
                requestCancelEditing();
                return true;
            }
            closeProfile();
            return true;
        }

        function setDraftOption(key, value) {
            if (!editing || !draft) return;
            draft[key] = value;
            if (key === 'animated') {
                if (value) {
                    draft.idle = true;
                    draft.blink = true;
                    draft.hover = true;
                    draft.gaze = true;
                }
                syncSwitchVisual('animated', value);
            } else if (BOOLEAN_KEYS.includes(key)) {
                syncSwitchVisual(key, value);
            }
            updateControlVisibility(key, value);
            if (key in RANGE_DEFAULTS) syncRangeVisual(key, value);
            renderPreview();
        }

        // Event bindings
        card.addEventListener('click', openProfile);
        backBtn.addEventListener('click', () => {
            if (editing) requestCancelEditing();
            else closeProfile();
        });
        document.getElementById('neoAvatarEdit').addEventListener('click', startEditing);
        document.getElementById('neoAvatarCancel').addEventListener('click', requestCancelEditing);
        document.getElementById('neoAvatarSave').addEventListener('click', saveEditorChanges);

        const doResetDraft = () => {
            if (!editing) return;
            loadDraft(defaultOptions(username), false);
            notifyToast('Valores restablecidos', 'rotate-ccw');
        };
        document.getElementById('neoAvatarReset').addEventListener('click', doResetDraft);
        document.getElementById('neoEditorResetMobileBtn').addEventListener('click', doResetDraft);

        document.getElementById('neoAvatarAuto').addEventListener('click', () => {
            profile.mode = 'automatic';
            profile.activePresetId = null;
            editing = false;
            draft = null;
            draftInitialSig = '';
            if (persistProfile(true)) {
                renderAll();
                setStatus('El avatar volverá a generarse a partir de tu nombre de usuario.');
                notifyToast('Avatar automático activado', 'sparkles');
            }
        });

        document.getElementById('neoPresetSave').addEventListener('click', openSavePresetModal);
        document.getElementById('neoEditorSavePresetBtn').addEventListener('click', openSavePresetModal);
        document.getElementById('neoEditorSavePresetMobileBtn').addEventListener('click', openSavePresetModal);

        function makeAvatarLink(options) {
            const payload = JSON.stringify({v:1, options:cleanOptions(options, username)});
            const bytes = new TextEncoder().encode(payload);
            let binary = '';
            bytes.forEach(byte => { binary += String.fromCharCode(byte); });
            const url = new URL('Share/avatar.html', location.href);
            url.search = '';
            url.hash = '';
            url.searchParams.set('avatar', btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/g,''));
            return url.href;
        }

        function readAvatarLink(value) {
            const url = new URL(value);
            const encoded = url.searchParams.get('avatar');
            if (!encoded || encoded.length > 12000 || !/^[A-Za-z0-9_-]+$/.test(encoded)) throw new Error('Enlace no válido');
            const binary = atob(encoded.replace(/-/g,'+').replace(/_/g,'/'));
            const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
            const data = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(bytes));
            if (data.v !== 1 || !data.options || typeof data.options !== 'object' || Array.isArray(data.options)) throw new Error('Avatar no válido');
            return cleanOptions(data.options, username);
        }

        function importAvatarOptions(options, confirmed = false) {
            const signature = comparableOptions(options);
            if (profile.presets.some(preset => comparableOptions(preset.options) === signature)) {
                notifyToast('Este avatar ya est\u00e1 en tu colecci\u00f3n', 'bookmark');
                return;
            }
            if (profile.presets.length >= PRESET_LIMIT) {
                notifyToast('Colección de presets llena', 'alert-circle');
                return;
            }
            if (!confirmed && !window.confirm('¿Quieres añadir este avatar a tu colección? Tu avatar actual se conservará.')) return;
            const now = new Date().toISOString();
            const preset = {
                id: 'preset-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8),
                name: generateUniquePresetName('Avatar compartido'),
                options: cleanOptions(options, username),
                createdAt: now,
                updatedAt: now
            };
            profile.presets.push(preset);
            if (persistProfile(true)) {
                renderPresets();
                notifyToast('Avatar añadido a la colección', 'bookmark-check');
            } else {
                profile.presets.pop();
            }
        }

        document.getElementById('neoAvatarShare').addEventListener('click', async () => {
            const link = makeAvatarLink(currentOptions());
            try {
                await navigator.clipboard.writeText(link);
                notifyToast('Enlace de avatar copiado', 'link');
            } catch (_) {
                window.prompt('Copia este enlace para compartir tu avatar:', link);
            }
        });
        document.getElementById('neoAvatarImportLink').addEventListener('click', () => {
            const link = window.prompt('Pega el enlace de un avatar:');
            if (!link) return;
            try { importAvatarOptions(readAvatarLink(link.trim())); }
            catch (_) { notifyToast('Enlace de avatar no válido', 'alert-circle'); }
        });

        document.getElementById('neoProfileExportBtn').addEventListener('click', openExportModal);
        document.getElementById('neoAvatarExport').addEventListener('click', openExportModal);
        document.getElementById('neoEditorExportMobileBtn').addEventListener('click', openExportModal);

        // Preset modal events
        presetNameInput.addEventListener('input', updatePresetModalError);
        presetModalCancelBtn.addEventListener('click', closePresetModal);
        presetModalConfirmBtn.addEventListener('click', submitPresetModal);
        presetModal.addEventListener('keydown', event => {
            if (event.key === 'Enter') {
                event.preventDefault();
                submitPresetModal();
            } else if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                closePresetModal();
            }
        });

        // Export modal events
        exportCancelBtn.addEventListener('click', closeExportModal);
        exportDownloadBtn.addEventListener('click', performExport);
        document.querySelectorAll('[data-export-format]').forEach(btn => {
            btn.addEventListener('click', () => {
                exportState.format = btn.dataset.exportFormat === 'svg' ? 'svg' : 'png';
                updateExportModalUI();
            });
        });
        document.querySelectorAll('[data-export-size]').forEach(btn => {
            btn.addEventListener('click', () => {
                exportState.size = Number(btn.dataset.exportSize) || 1024;
                updateExportModalUI();
            });
        });
        exportModal.addEventListener('keydown', event => {
            if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                closeExportModal();
            }
        });

        // Controls bindings
        document.querySelectorAll('[data-avatar-option]').forEach(control => {
            const key = control.dataset.avatarOption;
            const onChange = () => {
                if (!editing || !draft) return;
                let value = control.value;
                if (key === 'eyeScale' || key === 'bodyScale') value = Number(control.value);
                if (key === 'backdropColor' && colorHexInput) colorHexInput.value = String(value).toUpperCase();
                setDraftOption(key, value);
            };
            control.addEventListener(control.type === 'range' || control.type === 'text' || control.type === 'color' ? 'input' : 'change', onChange);
        });

        if (colorHexInput) {
            colorHexInput.addEventListener('input', () => {
                if (!editing || !draft) return;
                const hex = normalizeHex(colorHexInput.value);
                colorHexInput.setAttribute('aria-invalid', String(Boolean(colorHexInput.value.trim() && !hex)));
                if (hex) {
                    if (colorPicker) colorPicker.value = hex;
                    setDraftOption('backdropColor', hex);
                }
            });
            colorHexInput.addEventListener('blur', () => {
                if (draft) {
                    colorHexInput.value = draft.backdropColor.toUpperCase();
                    colorHexInput.removeAttribute('aria-invalid');
                }
            });
        }

        document.querySelectorAll('[data-avatar-switch]').forEach(sw => {
            sw.addEventListener('click', () => {
                if (!editing || !draft) return;
                const key = sw.dataset.avatarSwitch;
                setDraftOption(key, !draft[key]);
            });
        });

        document.querySelectorAll('[data-frame-value]').forEach(button => {
            button.addEventListener('click', () => {
                const frameInput = document.getElementById('neoAvatarFrame');
                if (!frameInput) return;
                frameInput.value = button.dataset.frameValue;
                setDraftOption('frame', button.dataset.frameValue);
            });
        });

        document.querySelectorAll('[data-reset-range]').forEach(button => {
            button.addEventListener('click', () => {
                const key = button.dataset.resetRange;
                const config = RANGE_DEFAULTS[key];
                const input = document.querySelector(`input[type="range"][data-avatar-option="${key}"]`);
                if (!config || !input || !editing) return;
                input.value = String(config.defaultVal);
                setDraftOption(key, config.defaultVal);
            });
        });

        document.getElementById('neoSeedUseUsernameBtn')?.addEventListener('click', () => {
            const seedInput = document.getElementById('neoAvatarSeedInput');
            if (!seedInput || !editing) return;
            seedInput.value = username;
            setDraftOption('seed', username);
        });

        document.getElementById('neoProfileSaveName').addEventListener('click', () => {
            const value = usernameInput.value.trim();
            if (!value || value.length > 32 || /[\u0000-\u001f\u007f]/.test(value)) {
                setStatus('Usa un nombre de usuario de 1 a 32 caracteres, sin caracteres de control.', true);
                usernameInput.focus();
                return;
            }
            const existing = document.getElementById('usernameInput');
            if (existing) {
                existing.value = value;
                existing.dispatchEvent(new Event('input', { bubbles: true }));
            } else {
                localStorage.setItem('username', value);
            }
            username = value;
            updateUsernameDisplay();
            persistProfile(true);
            setStatus('Nombre de usuario actualizado.');
            notifyToast('Nombre de usuario actualizado', 'check');
        });

        const existingUsername = document.getElementById('usernameInput');
        existingUsername?.addEventListener('input', () => {
            username = existingUsername.value.trim() || 'Usuario';
            document.getElementById('settingsProfileName').textContent = username;
            document.getElementById('neoProfilePreviewName').textContent = username;
            if (profile.mode === 'automatic') {
                renderCard();
                if (!editing) renderPreview();
            }
        });
        existingUsername?.addEventListener('change', () => {
            persistProfile(true);
        });

        window.addEventListener('storage', event => {
            if (event.key === 'username') updateUsernameDisplay();
            if (event.key === LOCAL_BACKUP_KEY || event.key === GIST_LAST_SYNC_KEY || event.key === GIST_ID_KEY || event.key === GIST_SYNC_PROFILE_KEY) {
                renderProfileData();
            }
        });

        if (typeof reduceMotionQuery.addEventListener === 'function') {
            reduceMotionQuery.addEventListener('change', () => {
                if (motionNote) motionNote.hidden = !reduceMotionQuery.matches;
                renderCard();
                if (profileOpen) renderPreview();
                renderOnboardingAvatar();
            });
        }

        setupDropdowns();
        readProfile();
        renderAll();
        document.getElementById('onboardingSaveName')?.addEventListener('click', saveOnboardingName);
        onboardingName?.addEventListener('input', () => {
            if (onboardingStatus) onboardingStatus.textContent = '';
            renderOnboardingAvatar();
        });
        onboardingName?.addEventListener('keydown', event => {
            if (event.key === 'Enter') { event.preventDefault(); document.getElementById('nextStepBtn').click(); }
        });
        document.getElementById('onboardingCustomizeAvatar')?.addEventListener('click', openOnboardingEditor);

        const incomingAvatar = new URL(location.href).searchParams.get('avatar');
        if (incomingAvatar) {
            try { importAvatarOptions(readAvatarLink(location.href), new URL(location.href).searchParams.get('collect') === '1'); }
            catch (_) { notifyToast('Enlace de avatar no válido', 'alert-circle'); }
            const cleanUrl = new URL(location.href);
            cleanUrl.searchParams.delete('avatar');
            cleanUrl.searchParams.delete('collect');
            history.replaceState(history.state, '', cleanUrl.href);
        }

        if (usernameInput) usernameInput.value = username;

        window.NeoAvatarProfile = {
            storageKey: STORAGE_KEY,
            prepareOnboarding,
            showOnboardingAvatar: renderOnboardingAvatar,
            saveOnboardingName,
            isOnboardingNameSaved: () => Boolean(onboardingSavedName && onboardingName?.value.trim() === onboardingSavedName),
            getBackupProfile() {
                if (storageCorrupt) {
                    const raw = localStorage.getItem(STORAGE_KEY);
                    return raw ? JSON.parse(raw) : null;
                }
                const currentUser = (localStorage.getItem('username') || username || 'Usuario').trim() || 'Usuario';
                return normalizeProfile(profile, currentUser);
            },
            validateBackup(value) {
                const currentUser = (localStorage.getItem('username') || username || 'Usuario').trim() || 'Usuario';
                return JSON.stringify(normalizeProfile(value, currentUser));
            },
            mergeProfiles(baseProfile, incomingProfile) {
                const currentUser = (localStorage.getItem('username') || username || 'Usuario').trim() || 'Usuario';
                return mergeProfiles(baseProfile, incomingProfile, currentUser);
            },
            importBackup(value) {
                const currentUser = (localStorage.getItem('username') || username || 'Usuario').trim() || 'Usuario';
                const validated = JSON.stringify(normalizeProfile(value, currentUser));
                localStorage.setItem(STORAGE_KEY, validated);
                readProfile();
                renderAll();
                if (usernameInput) usernameInput.value = username;
            },
            resetView,
            hasUnsavedChanges: isDirty,
            handleEscape,
            refreshData: renderProfileData
        };
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
    else init();
})();
