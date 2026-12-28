(() => {
    'use strict';
    const key = 'homescreenOfflineEnabled';
    let installPrompt = null;
    let device = '';
    let busy = false;
    let installed = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    const enabled = () => localStorage.getItem(key) !== 'false';
    const all = selector => [...document.querySelectorAll(selector)];
    function status(message) {
        all('[data-access-status]').forEach(node => node.textContent = message);
    }
    function detectDevice() {
        const ua = navigator.userAgent;
        if (/smart-tv|smarttv|hbbtv|googletv|appletv|android tv|tizen.+tv|web0s|playstation|xbox|nintendo/i.test(ua)) return 'tv';
        if (/android|iphone|ipad|ipod|mobile/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'mobile';
        if (/windows|macintosh|linux|cros/i.test(ua)) return 'pc';
        return '';
    }
    const guides = {
        android: [
            ['Abre Chrome', 'En tu móvil, abre Homescreen en Chrome.', 'browser'],
            ['Abre el menú', 'Pulsa los tres puntos de la esquina superior de Chrome.', 'menu'],
            ['Añade Homescreen', 'Elige «Añadir a pantalla de inicio» o «Instalar aplicación». Confirma cuando Chrome te lo pida.', 'add'],
            ['Ya está en tu pantalla', 'Encontrarás el acceso directo de Homescreen junto a tus aplicaciones.', 'home']
        ],
        ios: [
            ['Abre Safari', 'En tu iPhone, abre Homescreen en Safari.', 'browser'],
            ['Pulsa Compartir', 'Toca el botón Compartir de la barra de Safari.', 'share'],
            ['Añade a inicio', 'En el menú de compartir, elige «Añadir a pantalla de inicio» y pulsa «Añadir».', 'add'],
            ['Tu acceso directo', 'Homescreen aparecerá en la pantalla de inicio de tu iPhone.', 'home']
        ],
        pc: [
            ['Abre Homescreen', 'Visita Homescreen desde tu navegador habitual.', 'browser'],
            ['Guarda en favoritos', 'Pulsa la estrella de la barra de direcciones o Ctrl+D. En Mac usa Cmd+D.', 'bookmark'],
            ['Confirma el favorito', 'Elige la carpeta de favoritos y confirma con Guardar.', 'add'],
            ['Acceso desde la barra', 'Si muestras la barra de favoritos, Homescreen estará a un clic.', 'home']
        ]
    };
    let platform = 'android';
    let guideStep = 0;
    function drawGuide() {
        const panel = document.querySelector('[data-access-panel]');
        if (!panel) return;
        const steps = guides[platform];
        const [title, description, scene] = steps[guideStep];
        panel.querySelector('[data-guide-count]').textContent = 'Paso ' + (guideStep + 1) + ' de ' + steps.length;
        panel.querySelector('[data-guide-title]').textContent = title;
        panel.querySelector('[data-guide-description]').textContent = description;
        const deviceFrame = panel.querySelector('[data-guide-device]');
        deviceFrame.dataset.platform = platform;
        const screen = panel.querySelector('[data-guide-screen]');
        screen.dataset.scene = scene;
        const menu = platform === 'ios' ? 'Compartir ↑' : platform === 'pc' ? 'Favoritos ☆' : 'Menú ⋮';
        const add = platform === 'pc' ? 'Guardar favorito' : 'Añadir a pantalla de inicio';
        const address = '<div class="guide-address"><span>⌕</span> Homescreen <b>' +
            (platform === 'pc' ? '☆' : platform === 'ios' ? '↑' : '⋮') + '</b></div>';
        const page = '<div class="guide-page"><img src="favicon.png" alt=""><strong>Homescreen</strong><i></i><i></i></div>';
        const menuVisual = scene === 'menu'
            ? '<div class="guide-menu"><strong>' + menu + '</strong><span>Nueva pestaña</span><span>Historial</span></div>'
            : scene === 'share' ? '<div class="guide-menu"><strong>Compartir ↑</strong><span>Copiar enlace</span><span>Añadir a inicio</span></div>'
            : scene === 'add' ? '<div class="guide-menu"><span>' + menu + '</span><strong>' + add + '</strong><span>Confirmar</span></div>' : '';
        screen.innerHTML = scene === 'home'
            ? platform === 'pc'
                ? '<div class="guide-address">⌕ Homescreen</div><div class="guide-bookmarks">★ Homescreen</div>' + page
                : '<div class="guide-home-grid"><span class="guide-app-icon"><img src="favicon.png" alt=""> <small>Homescreen</small></span><span></span><span></span><span></span></div>'
            : address + (platform === 'pc' ? '<div class="guide-bookmarks">' + (scene === 'add' ? '★ Homescreen' : 'Barra de favoritos') + '</div>' : '') + page + menuVisual;
        panel.querySelector('[data-guide-back]').disabled = guideStep === 0;
        panel.querySelector('[data-guide-next]').disabled = guideStep === steps.length - 1;
        panel.querySelector('[data-guide-progress]').innerHTML = steps.map((_, i) =>
            '<button type="button" data-guide-index="' + i + '" aria-label="Ir al paso ' + (i + 1) + '" aria-current="' + (i === guideStep ? 'step' : 'false') + '"></button>').join('');
        all('[data-guide-platform]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.guidePlatform === platform)));
        panel.querySelector('[data-install-app]').hidden = platform === 'pc' || installed || !installPrompt;
    }
    function renderDevice() {
        const note = document.querySelector('[data-device-message]');
        if (note) note.textContent = !device
            ? '¿En qué dispositivo estás? Elige Android, iPhone o PC para ver los pasos.'
            : device === 'tv'
            ? 'Abre Homescreen en un móvil u ordenador para seguir esta guía.'
            : platform === 'pc' ? 'Guarda Homescreen en favoritos para volver cuando quieras.'
            : 'Crea un acceso directo en tu pantalla de inicio. No necesitamos acceder a tus datos personales para crearlo.';
        drawGuide();
    }
    async function estimate() {
        let bytes = 0;
        try {
            if ('caches' in window) {
                const names = (await caches.keys()).filter(n => n.startsWith('homescreen-cache-') || n.startsWith('homescreen-v'));
                for (const name of names) {
                    const cache = await caches.open(name);
                    for (const request of await cache.keys()) {
                        const response = await cache.match(request);
                        if (response) bytes += (await response.blob()).size;
                    }
                }
            }
        } catch (_) {
            all('[data-offline-size]').forEach(n => n.textContent = 'No se pudo calcular el tamaño.');
            return;
        }
        try {
            const encoder = new TextEncoder();
            for (let i = 0; i < localStorage.length; i++) {
                const name = localStorage.key(i);
                bytes += encoder.encode(name + (localStorage.getItem(name) || '')).byteLength;
            }
        } catch (_) {}
        const size = bytes < 1024 * 1024 ? (bytes / 1024).toFixed(1) + ' KB' : (bytes / 1024 / 1024).toFixed(1) + ' MB';
        all('[data-offline-size]').forEach(n => n.textContent = 'Tamaño estimado de caché y datos locales: ' + size + '.');
    }
    function syncToggles() {
        all('[data-offline-toggle]').forEach(input => {
            if (input.tagName === 'BUTTON') {
                input.classList.toggle('on', enabled());
                input.setAttribute('aria-checked', String(enabled()));
            } else input.checked = enabled();
            input.disabled = busy;
        });
    }
    async function setOffline(value) {
        if (busy) return;
        busy = true;
        localStorage.setItem(key, String(value));
        syncToggles();
        try {
            if ('serviceWorker' in navigator) {
                if (value) {
                    if (typeof ensureRegistration === 'function') await ensureRegistration();
                    else await navigator.serviceWorker.register('./service-worker.js');
                } else {
                    const scope = new URL('./', location.href).href;
                    for (const registration of await navigator.serviceWorker.getRegistrations()) {
                        if (registration.scope === scope) await registration.unregister();
                    }
                }
            }
            if (!value && 'caches' in window) {
                const names = (await caches.keys()).filter(n => n.startsWith('homescreen-cache-') || n.startsWith('homescreen-v'));
                await Promise.all(names.map(n => caches.delete(n)));
            }
            status(value ? 'Acceso sin conexión activado.' : 'Acceso sin conexión desactivado. Recarga para que deje de controlar esta pestaña.');
        } catch (_) {
            status('No se pudo completar el cambio de acceso sin conexión.');
        } finally {
            busy = false;
            syncToggles();
            void estimate();
        }
    }
    function invite() {
        const url = new URL('Share/Invite/', location.href);
        url.searchParams.set('name', (localStorage.getItem('username') || 'Usuario').trim().slice(0, 32) || 'Usuario');
        if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(url.href).then(() => status('Enlace de invitación copiado.'))
                .catch(() => window.prompt('Copia tu enlace de invitación', url.href));
        } else window.prompt('Copia tu enlace de invitación', url.href);
    }
    window.addEventListener('beforeinstallprompt', event => {
        event.preventDefault();
        installPrompt = event;
        renderDevice();
    });
    window.addEventListener('appinstalled', () => {
        installPrompt = null;
        installed = true;
        status('Homescreen se ha instalado.');
        renderDevice();
    });
    document.addEventListener('DOMContentLoaded', () => {
        device = detectDevice();
        platform = device === 'pc' || device === 'tv' ? 'pc' :
            /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ios' : 'android';
        all('[data-guide-platform]').forEach(button => button.addEventListener('click', () => {
            platform = button.dataset.guidePlatform;
            if (!device) device = platform === 'pc' ? 'pc' : 'mobile';
            guideStep = 0; renderDevice();
        }));
        document.querySelector('[data-guide-back]')?.addEventListener('click', () => { guideStep = Math.max(0, guideStep - 1); drawGuide(); });
        document.querySelector('[data-guide-next]')?.addEventListener('click', () => { guideStep = Math.min(guides[platform].length - 1, guideStep + 1); drawGuide(); });
        document.querySelector('[data-guide-progress]')?.addEventListener('click', event => {
            const button = event.target.closest('[data-guide-index]');
            if (button) { guideStep = Number(button.dataset.guideIndex); drawGuide(); }
        });
        all('[data-install-app]').forEach(button => button.addEventListener('click', async () => {
            if (!installPrompt) return;
            const prompt = installPrompt;
            installPrompt = null;
            try {
                await prompt.prompt();
                const choice = await prompt.userChoice;
                if (choice.outcome === 'accepted') status('Instalación solicitada.');
            } catch (_) { status('Sigue los pasos de la guía para añadir Homescreen.'); }
            renderDevice();
        }));
        all('[data-offline-toggle]').forEach(input => {
            if (input.tagName === 'BUTTON') input.addEventListener('click', () => void setOffline(!enabled()));
            else input.addEventListener('change', () => void setOffline(input.checked));
        });
        all('[data-recommend]').forEach(button => button.addEventListener('click', invite));
        renderDevice();
        syncToggles();
        void estimate();
        if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('controllerchange', () => void estimate());
    });
    window.HomescreenAccess = { offlineEnabled: enabled };
})();
