(() => {
    'use strict';
    const key = 'homescreenActivityV1';
    const descriptions = [
        'No se registran aperturas ni se generan estadísticas nuevas.',
        'Solo un contador total de aperturas, sin identificar aplicaciones.',
        'Contadores por aplicación, como en la versión actual. Permite ordenar el dock por uso.',
        'Añade recuentos por aplicación, día y hora para resúmenes más detallados.'
    ];
    const read = () => {
        try {
            const value = JSON.parse(localStorage.getItem(key) || '{}');
            return { level: Number.isInteger(value.level) && value.level >= 0 && value.level <= 3 ? value.level : 2,
                total: Number.isFinite(value.total) ? value.total : null,
                days: value.days && typeof value.days === 'object' ? value.days : {} };
        } catch { return { level: 2, total: null, days: {} }; }
    };
    const legacy = () => {
        try {
            const data = JSON.parse(localStorage.getItem('appUsageStats') || '{}');
            return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
        } catch { return {}; }
    };
    const sum = data => Object.values(data).reduce((a, n) => a + (Number.isFinite(n) && n > 0 ? n : 0), 0);
    const save = state => localStorage.setItem(key, JSON.stringify(state));
    const total = state => state.total ?? sum(legacy());
    function recordOpen(url) {
        const state = read();
        if (!state.level) return false;
        state.total = total(state) + 1;
        if (state.level === 3) {
            const now = new Date();
            const day = [now.getFullYear(), String(now.getMonth()+1).padStart(2,'0'), String(now.getDate()).padStart(2,'0')].join('-');
            const hour = String(now.getHours()).padStart(2, '0');
            const apps = state.days[day] ||= {};
            const hours = apps[url] ||= {};
            hours[hour] = (hours[hour] || 0) + 1;
            const days = Object.keys(state.days).sort();
            days.slice(0, Math.max(0, days.length - 366)).forEach(d => delete state.days[d]);
        }
        save(state);
        return state.level >= 2;
    }
    function setLevel(level) {
        const state = read();
        if (level < state.level) {
            const removed = [];
            if (state.level === 3 && Object.keys(state.days).length) removed.push('el detalle de aperturas por día y hora');
            if (level < 2 && Object.keys(legacy()).length) removed.push('los contadores por aplicación');
            if (level === 0 && total(state)) removed.push('el contador total de aperturas');
            if (removed.length && !confirm('Al bajar el nivel se borrarán ' + removed.join(', ') + '. Esta acción no se puede deshacer. ¿Quieres continuar?')) {
                refresh();
                return;
            }
        }
        state.total = total(state);
        state.level = level;
        if (level < 3) state.days = {};
        if (level < 2) localStorage.removeItem('appUsageStats');
        if (level === 0) state.total = 0;
        save(state);
        refresh();
        if (typeof renderDock === 'function') renderDock();
    }
    function refresh() {
        const state = read();
        const range = document.getElementById('activityRange');
        if (!range) return;
        range.value = state.level;
        range.setAttribute('aria-valuetext', ['Desactivado','Bajo','Medio','Alto'][state.level]);
        document.getElementById('activityDescription').textContent = descriptions[state.level];
        document.querySelectorAll('#activityLevels button').forEach(button => {
            button.setAttribute('aria-pressed', String(Number(button.dataset.level) === state.level));
        });
        document.getElementById('activitySlider').style.setProperty('--progress', (state.level * 100 / 3) + '%');
    }
    function wrapped() {
        const state = read();
        const target = document.getElementById('wrappedContent');
        target.replaceChildren();
        const add = text => { const p = document.createElement('p'); p.textContent = text; target.append(p); };
        add('Aperturas registradas · ' + total(state));
        if (state.level >= 2) {
            const ranked = Object.entries(legacy()).sort((a,b) => b[1]-a[1]).slice(0,5);
            add('Apps más abiertas');
            if (!ranked.length) add('Todavía no hay aperturas por aplicación.');
            ranked.forEach(([url,count],i) => {
                const app = typeof getAllAppEntries === 'function' ? getAllAppEntries().find(a => a.url === url) : null;
                add((i+1) + '. ' + (app?.name || 'App registrada') + ' · ' + count);
            });
        }
        if (state.level === 3) {
            const days = Object.entries(state.days).map(([day,apps]) => [day, Object.values(apps).reduce((n,h) => n + sum(h), 0)]);
            days.sort((a,b) => b[1]-a[1]);
            add('Días activos · ' + days.length);
            if (days.length) add('Día más activo · ' + days[0][0] + ' (' + days[0][1] + ' aperturas)');
            const sortedDays = days.map(([day]) => day).sort();
            let streak = 0, longest = 0, previous = null;
            sortedDays.forEach(day => {
                const date = Date.parse(day + 'T00:00:00Z');
                streak = previous !== null && date - previous === 86400000 ? streak + 1 : 1;
                longest = Math.max(longest, streak);
                previous = date;
            });
            add('Racha más larga · ' + longest + ' días');
            const months = {};
            days.forEach(([day, count]) => {
                const month = day.slice(0, 7);
                months[month] = (months[month] || 0) + count;
            });
            Object.entries(months).sort().forEach(([month, count]) => add(month + ' · ' + count + ' aperturas'));
            const hours = {};
            Object.values(state.days).forEach(apps => Object.values(apps).forEach(h => Object.entries(h).forEach(([hour,n]) => hours[hour] = (hours[hour] || 0) + n)));
            const peak = Object.entries(hours).sort((a,b) => b[1]-a[1])[0];
            if (peak) add('Hora más activa · ' + peak[0] + ':00');
            else add('Los detalles diarios aparecerán con el uso.');
        }
        document.getElementById('wrappedDialog').showModal();
    }
    window.HomescreenActivity = { recordOpen };
    document.addEventListener('DOMContentLoaded', () => {
        const range = document.getElementById('activityRange');
        const slider = document.getElementById('activitySlider');
        let dragging = false;
        const preview = () => slider.style.setProperty('--progress', (Number(range.value) * 100 / 3) + '%');
        range.addEventListener('pointerdown', () => {
            dragging = true;
            slider.classList.add('is-dragging');
            range.step = 'any';
        });
        range.addEventListener('input', preview);
        const finishDrag = () => {
            if (!dragging) return;
            dragging = false;
            const nearest = Math.max(0, Math.min(3, Math.round(Number(range.value))));
            range.step = '1';
            range.value = String(nearest);
            slider.getBoundingClientRect();
            slider.classList.remove('is-dragging');
            setLevel(nearest);
        };
        window.addEventListener('pointerup', finishDrag);
        window.addEventListener('pointercancel', finishDrag);
        range.addEventListener('change', () => {
            if (!dragging) setLevel(Number(range.value));
        });
        document.querySelectorAll('.activity-dialog').forEach(dialog => {
            dialog.addEventListener('click', event => event.stopPropagation());
            dialog.addEventListener('keydown', event => event.stopPropagation());
        });
        document.querySelectorAll('#activityLevels button').forEach(b => b.addEventListener('click', () => setLevel(Number(b.dataset.level))));
        document.getElementById('activityLearn').onclick = () => document.getElementById('activityDetails').showModal();
        document.getElementById('activityClear').onclick = () => {
            if (!confirm('¿Borrar todos los contadores e historial de actividad?')) return;
            const state = read();
            state.total = 0; state.days = {};
            localStorage.removeItem('appUsageStats'); save(state);
            document.getElementById('activityStatus').textContent = 'Historial de actividad borrado.';
            if (typeof renderDock === 'function') renderDock();
        };
        refresh();
    });
})();
