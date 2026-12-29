(() => {
    function install() {
        const scroller = document.querySelector('.elastic-demo-scroll');
        if (!scroller) return;
        const content = scroller.firstElementChild;
        let start = null, offset = 0, timer;
        const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('super-performance');
        function stretch(value) {
            if (reduced()) return;
            offset = Math.max(-40, Math.min(40, value));
            content.style.transition = 'none';
            content.style.transform = 'translateY(' + offset + 'px)';
        }
        function release() {
            content.style.transition = 'transform .38s cubic-bezier(.16,1,.3,1)';
            content.style.transform = 'translateY(0)';
            offset = 0;
        }
        const bottom = () => scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1;
        scroller.addEventListener('touchstart', e => { start = e.touches[0].clientY; }, { passive: true });
        scroller.addEventListener('touchmove', e => {
            if (start === null || reduced()) return;
            const y = e.touches[0].clientY, delta = y - start;
            if ((scroller.scrollTop <= 0 && delta > 0) || (bottom() && delta < 0)) stretch(delta * .3);
            else { start = y; if (offset) release(); }
        }, { passive: true });
        for (const type of ['touchend', 'touchcancel']) scroller.addEventListener(type, () => { start = null; release(); });
        scroller.addEventListener('wheel', e => {
            if ((scroller.scrollTop <= 0 && e.deltaY < 0) || (bottom() && e.deltaY > 0)) {
                if (e.cancelable) e.preventDefault();
                stretch(offset - e.deltaY * .25);
                clearTimeout(timer); timer = setTimeout(release, 90);
            }
        }, { passive: false });
    }
    if (document.readyState === 'complete') install();
    else window.addEventListener('load', install, { once: true });
})();
