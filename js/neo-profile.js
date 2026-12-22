(function () {
    'use strict';

    const STORAGE_KEY = 'neoAvatar1.profile';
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

    function defaultOptions(seed) {
        return {
            seed: seed || 'Usuario',
            shapeOverride: 'auto',
            eyesOverride: 'auto',
            mouthOverride: 'auto',
            colorOverride: 'auto',
            accessoryOverride: 'auto',
            animated: false,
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

    function cleanOptions(source, fallbackSeed) {
        const base = defaultOptions(fallbackSeed);
        const input = source && typeof source === 'object' && !Array.isArray(source) ? source : {};
        Object.keys(VALUES).forEach(key => {
            if (VALUES[key].includes(input[key])) base[key] = input[key];
        });
        ['animated', 'idle', 'blink', 'hover', 'gaze', 'showShadow', 'showRimLight', 'showBorder', 'includeMouth']
            .forEach(key => {
                if (typeof input[key] === 'boolean') base[key] = input[key];
            });
        ['eyeScale', 'bodyScale'].forEach(key => {
            const value = Number(input[key]);
            if (Number.isFinite(value)) base[key] = Math.max(key === 'eyeScale' ? 0.5 : 0.6, Math.min(key === 'eyeScale' ? 1.5 : 1.4, value));
        });
        if (typeof input.seed === 'string') base.seed = input.seed.slice(0, 64);
        if (typeof input.backdropColor === 'string' && /^#[\da-f]{6}$/i.test(input.backdropColor)) {
            base.backdropColor = input.backdropColor;
        }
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

    function makeDefaultProfile(username) {
        return { version: 1, mode: 'automatic', options: defaultOptions(username), presets: [], activePresetId: null, updatedAt: null };
    }

    function normalizeProfile(source, username) {
        if (!source || typeof source !== 'object' || Array.isArray(source)) throw new Error('El perfil de NEO-Avatar-1 no tiene un formato válido.');
        const profile = makeDefaultProfile(username);
        profile.mode = source.mode === 'custom' ? 'custom' : 'automatic';
        profile.options = cleanOptions(source.options, username);
        profile.updatedAt = typeof source.updatedAt === 'string' && !Number.isNaN(Date.parse(source.updatedAt)) ? source.updatedAt : null;
        profile.presets = Array.isArray(source.presets) ? source.presets.slice(0, PRESET_LIMIT).map((preset, index) => {
            if (!preset || typeof preset !== 'object') return null;
            return {
                id: typeof preset.id === 'string' ? preset.id.slice(0, 80) : `preset-${index}`,
                name: (typeof preset.name === 'string' && preset.name.trim() ? preset.name.trim() : `Preset ${index + 1}`).slice(0, 32),
                options: cleanOptions(preset.options, username)
            };
        }).filter(Boolean) : [];
        profile.activePresetId = typeof source.activePresetId === 'string' &&
            profile.presets.some(preset => preset.id === source.activePresetId) ? source.activePresetId : null;
        return profile;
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
            return normalizeProfile({ version: 1, mode: 'custom', options, presets: [], updatedAt: new Date().toISOString() }, username);
        } catch (error) {
            console.error('No se pudo migrar el estado anterior de Blobatar; la clave original se conserva.', error);
            return null;
        }
    }

    function init() {
        const card = document.getElementById('settingsProfileCard');
        const settingsLayout = document.querySelector('.settings-layout');
        const profileView = document.getElementById('neoProfileView');
        const preview = document.getElementById('neoProfilePreview');
        if (!card || !settingsLayout || !profileView || !preview || !window.Blobatar) return;

        const usernameInput = document.getElementById('neoProfileUsername');
        const status = document.getElementById('neoProfileStatus');
        let username = (localStorage.getItem('username') || 'Usuario').trim() || 'Usuario';
        let profile;
        let draft;
        let editing = false;
        let profileOpen = false;
        const instances = new WeakMap();

        function setStatus(message, isError) {
            status.textContent = message || '';
            status.dataset.error = String(Boolean(isError));
        }

        function readProfile() {
            const serialized = localStorage.getItem(STORAGE_KEY);
            if (serialized) {
                try {
                    profile = normalizeProfile(JSON.parse(serialized), username);
                    return;
                } catch (error) {
                    console.error('No se pudo leer el perfil guardado de NEO-Avatar-1.', error);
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
                renderProfileData();
                return true;
            } catch (error) {
                console.error('No se pudo guardar el perfil de NEO-Avatar-1.', error);
                setStatus('No se pudo guardar el perfil en el almacenamiento local.', true);
                return false;
            }
        }

        function currentOptions() {
            if (profile.mode === 'automatic') {
                return Object.assign(defaultOptions(username), {
                    seed: username,
                    animated: false,
                    idle: false,
                    blink: false,
                    hover: false,
                    gaze: false
                });
            }
            return cleanOptions(profile.options, username);
        }

        function displayOptions(options, animated) {
            const result = cleanOptions(options, username);
            const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            result.animated = Boolean(animated && result.animated && !reduceMotion);
            result.ariaLabel = 'NEO-Avatar-1';
            result.standalone = false;
            return result;
        }

        function drawAvatar(container, options, animate) {
            const safeOptions = displayOptions(options, animate);
            let instance = instances.get(container);
            if (instance) instance.update(safeOptions, false);
            else {
                instance = window.Blobatar.mount(container, safeOptions);
                if (instance) instances.set(container, instance);
            }
        }

        function renderPreview() {
            const options = editing ? draft : currentOptions();
            drawAvatar(preview, options, profileOpen && editing);
            document.getElementById('neoProfilePreviewName').textContent = username;
            document.getElementById('neoProfileModeLabel').textContent = profile.mode === 'automatic' ? 'Automático' : 'Personalizado';
            document.getElementById('neoAvatarControls').hidden = !editing;
        }

        function renderCard() {
            document.getElementById('settingsProfileName').textContent = username;
            drawAvatar(document.getElementById('settingsProfileAvatar'), currentOptions(), false);
        }

        function renderPresets() {
            const list = document.getElementById('neoProfilePresets');
            list.replaceChildren();
            if (!profile.presets.length) {
                const empty = document.createElement('p');
                empty.className = 'neo-profile-empty';
                empty.textContent = 'Todavía no has guardado presets.';
                list.appendChild(empty);
            }
            profile.presets.forEach(preset => {
                const item = document.createElement('article');
                item.className = `neo-profile-preset${profile.activePresetId === preset.id ? ' is-active' : ''}`;
                const thumb = document.createElement('div');
                thumb.className = 'neo-profile-preset-preview';
                thumb.setAttribute('aria-hidden', 'true');
                thumb.innerHTML = window.Blobatar.svg(Object.assign({}, cleanOptions(preset.options, username), {
                    size: 48, animated: false, idle: false, blink: false, hover: false, gaze: false, ariaLabel: 'Vista previa'
                }));
                const info = document.createElement('div');
                info.className = 'neo-profile-preset-info';
                const name = document.createElement('strong');
                name.textContent = preset.name;
                const actions = document.createElement('div');
                actions.className = 'neo-profile-preset-actions';
                [
                    ['Aplicar', () => applyPreset(preset.id)],
                    ['Duplicar', () => duplicatePreset(preset.id)],
                    ['Renombrar', () => renamePreset(preset.id)],
                    ['Eliminar', () => deletePreset(preset.id)]
                ].forEach(([label, action]) => {
                    const button = document.createElement('button');
                    button.type = 'button';
                    button.textContent = label;
                    button.addEventListener('click', action);
                    actions.appendChild(button);
                });
                info.append(name, actions);
                item.append(thumb, info);
                list.appendChild(item);
            });
            document.getElementById('neoProfilePresetCount').textContent = String(profile.presets.length);
        }

        function renderProfileData() {
            document.getElementById('neoProfilePresetCount').textContent = String(profile.presets.length);
            const serialized = localStorage.getItem(STORAGE_KEY) || '';
            const usernameData = localStorage.getItem('username') || '';
            document.getElementById('neoProfileStorageSize').textContent = `${new Blob([serialized, usernameData]).size} bytes`;
            document.getElementById('neoProfileUpdatedAt').textContent = profile.updatedAt
                ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(profile.updatedAt))
                : 'Aún no modificado';
            document.getElementById('neoProfileBackupStatus').textContent = 'No verificable desde este dispositivo';
        }

        function loadDraft(options) {
            draft = cleanOptions(options, username);
            document.querySelectorAll('[data-avatar-option]').forEach(control => {
                const key = control.dataset.avatarOption;
                if (control.type === 'checkbox') control.checked = Boolean(draft[key]);
                else control.value = String(draft[key]);
                updateControlVisibility(key, control.value);
                updateRangeOutput(key, control.value);
            });
            renderPreview();
        }

        function updateControlVisibility(key, value) {
            if (key === 'backdrop') {
                document.getElementById('neoBackdropColorField').hidden = value === 'none';
            }
            if (key === 'includeMouth') {
                document.querySelector('[data-avatar-option="mouthOverride"]').disabled = !value;
            }
            if (key === 'frame') {
                document.querySelectorAll('[data-frame-value]').forEach(button => {
                    button.setAttribute('aria-pressed', String(button.dataset.frameValue === value));
                });
            }
        }

        function updateRangeOutput(key, value) {
            const output = document.querySelector(`[data-avatar-value="${key}"]`);
            if (output) output.value = Number(value).toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
        }

        function startEditing() {
            editing = true;
            loadDraft(profile.options);
        }

        function stopEditing() {
            editing = false;
            draft = null;
            renderPreview();
        }

        function updateUsernameDisplay() {
            username = (localStorage.getItem('username') || 'Usuario').trim() || 'Usuario';
            document.getElementById('settingsProfileName').textContent = username;
            document.getElementById('neoProfilePreviewName').textContent = username;
            if (profile.mode === 'automatic') {
                renderCard();
                renderPreview();
            }
            if (usernameInput && !profileOpen) usernameInput.value = username;
        }

        function applyPreset(id) {
            const preset = profile.presets.find(item => item.id === id);
            if (!preset) return;
            profile.options = cleanOptions(preset.options, username);
            profile.mode = 'custom';
            profile.activePresetId = preset.id;
            editing = false;
            persistProfile(true);
            renderAll();
            setStatus(`Se aplicó «${preset.name}».`);
        }

        function findPreset(id) {
            return profile.presets.find(item => item.id === id);
        }

        function duplicatePreset(id) {
            const preset = findPreset(id);
            if (!preset || profile.presets.length >= PRESET_LIMIT) {
                setStatus('Has alcanzado el límite de presets.', true);
                return;
            }
            profile.presets.push({
                id: `preset-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                name: `${preset.name} copia`.slice(0, 32),
                options: cleanOptions(preset.options, username)
            });
            persistProfile(true);
            renderAll();
        }

        function renamePreset(id) {
            const preset = findPreset(id);
            if (!preset) return;
            const name = window.prompt('Nuevo nombre del preset:', preset.name);
            if (name === null) return;
            if (!name.trim()) {
                setStatus('El nombre del preset no puede estar vacío.', true);
                return;
            }
            preset.name = name.trim().slice(0, 32);
            persistProfile(true);
            renderPresets();
        }

        function deletePreset(id) {
            const preset = findPreset(id);
            if (!preset || !window.confirm(`¿Eliminar el preset «${preset.name}»?`)) return;
            profile.presets = profile.presets.filter(item => item.id !== id);
            if (profile.activePresetId === id) profile.activePresetId = null;
            persistProfile(true);
            renderAll();
        }

        function renderAll() {
            renderCard();
            renderPreview();
            renderPresets();
            renderProfileData();
        }

        function openProfile() {
            profileOpen = true;
            settingsLayout.hidden = true;
            profileView.hidden = false;
            if (usernameInput) usernameInput.value = username;
            renderAll();
            document.getElementById('neoProfileBack').focus();
        }

        function closeProfile() {
            profileOpen = false;
            if (editing) stopEditing();
            profileView.hidden = true;
            settingsLayout.hidden = false;
            card.focus();
        }

        card.addEventListener('click', openProfile);
        document.getElementById('neoProfileBack').addEventListener('click', closeProfile);
        document.getElementById('neoAvatarEdit').addEventListener('click', startEditing);
        document.getElementById('neoAvatarCancel').addEventListener('click', stopEditing);
        document.getElementById('neoAvatarReset').addEventListener('click', () => loadDraft(defaultOptions(username)));
        document.getElementById('neoAvatarAuto').addEventListener('click', () => {
            profile.mode = 'automatic';
            profile.activePresetId = null;
            editing = false;
            persistProfile(true);
            renderAll();
            setStatus('El avatar volverá a generarse a partir del nombre de usuario.');
        });
        document.getElementById('neoAvatarSave').addEventListener('click', () => {
            profile.options = cleanOptions(draft, username);
            profile.mode = 'custom';
            profile.activePresetId = null;
            if (persistProfile(true)) {
                editing = false;
                renderAll();
                setStatus('Avatar personalizado guardado en este dispositivo.');
            }
        });
        document.getElementById('neoPresetSave').addEventListener('click', () => {
            if (profile.presets.length >= PRESET_LIMIT) {
                setStatus('Has alcanzado el límite de presets.', true);
                return;
            }
            const name = window.prompt('Nombre para este preset:', `Mi diseño ${profile.presets.length + 1}`);
            if (name === null) return;
            if (!name.trim()) {
                setStatus('El nombre del preset no puede estar vacío.', true);
                return;
            }
            const preset = {
                id: `preset-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                name: name.trim().slice(0, 32),
                options: cleanOptions(editing ? draft : currentOptions(), username)
            };
            profile.presets.push(preset);
            if (persistProfile(true)) {
                renderPresets();
                setStatus(`Preset «${preset.name}» guardado.`);
            }
        });
        document.getElementById('neoAvatarExport').addEventListener('click', () => {
            const options = cleanOptions(editing ? draft : currentOptions(), username);
            options.standalone = true;
            options.ariaLabel = 'NEO-Avatar-1';
            const svg = window.Blobatar.svg(options);
            const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
            const link = document.createElement('a');
            link.href = url;
            link.download = 'neo-avatar-1.svg';
            link.click();
            URL.revokeObjectURL(url);
        });

        document.querySelectorAll('[data-avatar-option]').forEach(control => {
            const onChange = () => {
                if (!editing) return;
                const key = control.dataset.avatarOption;
                draft[key] = control.type === 'checkbox'
                    ? control.checked
                    : key === 'eyeScale' || key === 'bodyScale'
                        ? Number(control.value)
                        : control.value;
                updateControlVisibility(key, control.value);
                updateRangeOutput(key, control.value);
                renderPreview();
            };
            control.addEventListener(control.type === 'range' || control.type === 'text' || control.type === 'color' ? 'input' : 'change', onChange);
        });
        document.querySelectorAll('[data-frame-value]').forEach(button => {
            button.addEventListener('click', () => {
                const frame = document.querySelector('[data-avatar-option="frame"]');
                frame.value = button.dataset.frameValue;
                frame.dispatchEvent(new Event('change', { bubbles: true }));
            });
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
        });

        const existingUsername = document.getElementById('usernameInput');
        existingUsername?.addEventListener('input', () => {
            username = existingUsername.value.trim() || 'Usuario';
            document.getElementById('settingsProfileName').textContent = username;
            document.getElementById('neoProfilePreviewName').textContent = username;
            if (profile.mode === 'automatic') {
                renderCard();
                renderPreview();
            }
        });
        existingUsername?.addEventListener('change', () => {
            profile.updatedAt = new Date().toISOString();
            persistProfile(false);
        });
        window.addEventListener('storage', event => {
            if (event.key === 'username') updateUsernameDisplay();
        });

        window.addEventListener('keydown', event => {
            if (event.key === 'Escape' && profileOpen) closeProfile();
        });

        readProfile();
        renderAll();
        usernameInput.value = username;

        window.NeoAvatarProfile = {
            storageKey: STORAGE_KEY,
            getBackupProfile() {
                const value = localStorage.getItem(STORAGE_KEY);
                return value ? JSON.parse(value) : null;
            },
            validateBackup(value) {
                return JSON.stringify(normalizeProfile(value, username));
            },
            importBackup(value) {
                const validated = JSON.stringify(normalizeProfile(value, username));
                localStorage.setItem(STORAGE_KEY, validated);
                readProfile();
                renderAll();
            }
        };
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
    else init();
})();
