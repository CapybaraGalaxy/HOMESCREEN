(() => {
    let editingRange = null;
    let originalStep = 1;
    const valueLabels = 'output, .wp-size-value';
    function formatLabel(element) {
        if (!(element instanceof Element) || !element.matches(valueLabels) || !editingRange) return;
        const text = element.textContent;
        const match = text.match(/-?\d+(?:\.\d+)?/);
        if (!match) return;
        const label = editingRange.closest('label');
        const related = (label && label.contains(element)) ||
            (editingRange.id && (element.id === editingRange.id.replace(/(?:Range|Input)$/, 'Value') ||
             element.getAttribute('for') === editingRange.id)) ||
            (element.matches('.wp-size-value') && editingRange.closest('.wp-size-row')?.contains(element));
        if (!related) return;
        const min = Number(editingRange.min || 0);
        const max = Number(editingRange.max || 100);
        const raw = Number(editingRange.value);
        const step = originalStep;
        const snapped = Math.min(max, Math.max(min, min + Math.round((raw - min) / step) * step));
        const percent = text.slice(match.index + match[0].length).trimStart().startsWith('%');
        const displayed = percent && max <= 2 ? snapped * 100 : snapped;
        const formatted = String(Number(displayed.toFixed(8)));
        const result = text.slice(0, match.index) + formatted + text.slice(match.index + match[0].length);
        if (result !== text) element.textContent = result;
    }
    new MutationObserver(records => records.forEach(record => {
        const node = record.target.nodeType === Node.ELEMENT_NODE ? record.target : record.target.parentElement;
        formatLabel(node);
    })).observe(document.documentElement, { subtree: true, childList: true, characterData: true });
    const active = new Map();
    const settling = new Map();
    document.addEventListener('pointerdown', event => {
        const input = event.target;
        if (!(input instanceof HTMLInputElement) || input.type !== 'range' || input.id === 'activityRange' || input.disabled) return;
        const prior = settling.get(input);
        if (prior) {
            cancelAnimationFrame(prior.frame);
            settling.delete(input);
            input.step = prior.step;
        }
        const step = input.getAttribute('step') || '1';
        if (step === 'any') return;
        editingRange = input;
        originalStep = Number(step);
        active.set(event.pointerId, { input, step });
        input.step = 'any';
    }, true);
    document.addEventListener('change', event => {
        if (settling.has(event.target) || [...active.values()].some(d => d.input === event.target)) event.stopImmediatePropagation();
    }, true);
    function finish(event) {
        const drag = active.get(event.pointerId);
        if (!drag) return;
        active.delete(event.pointerId);
        const { input, step } = drag;
        const min = Number(input.min || 0);
        const max = Number(input.max || 100);
        const start = Number(input.value);
        const increment = Number(step);
        const target = Math.min(max, Math.max(min, min + Math.round((start - min) / increment) * increment));
        const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 280;
        const state = { step, frame: 0 };
        settling.set(input, state);
        const begin = performance.now();
        function animate(now) {
            const t = duration ? Math.min(1, (now - begin) / duration) : 1;
            const eased = 1 - Math.pow(1 - t, 3);
            input.value = String(start + (target - start) * eased);
            input.dispatchEvent(new Event('input', { bubbles: true }));
            if (t < 1) state.frame = requestAnimationFrame(animate);
            else {
                input.step = step;
                input.value = String(Number(target.toPrecision(12)));
                settling.delete(input);
                input.dispatchEvent(new Event('change', { bubbles: true }));
                if (editingRange === input) editingRange = null;
            }
        }
        state.frame = requestAnimationFrame(animate);
    }
    window.addEventListener('pointerup', finish, true);
    window.addEventListener('pointercancel', finish, true);
})();
