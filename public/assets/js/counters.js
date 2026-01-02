"use strict";
// Animated counters for home page metrics
// Auto-starts on DOMContentLoaded
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const formatNumber = (n) => {
    try {
        return n.toLocaleString('en-US');
    }
    catch {
        return String(n);
    }
};
const animateCounter = (el) => {
    const target = Number(el.dataset.target || '0');
    if (!Number.isFinite(target))
        return;
    const duration = Math.max(800, Math.min(5000, Number(el.dataset.duration || '2000')));
    const start = performance.now();
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = easeOutCubic(t);
        const current = Math.round(target * eased);
        el.textContent = prefix + formatNumber(current) + suffix;
        // Update CSS variable to animate color progressively
        el.style.setProperty('--cprog', String(eased));
        if (t < 1)
            requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
};
const initCounters = () => {
    const nodes = Array.from(document.querySelectorAll('.counter'));
    if (nodes.length === 0)
        return;
    // Use IntersectionObserver to start when visible
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries, obs) => {
            for (const ent of entries) {
                if (ent.isIntersecting) {
                    const el = ent.target;
                    animateCounter(el);
                    obs.unobserve(el);
                }
            }
        }, { threshold: 0.2 });
        nodes.forEach(n => io.observe(n));
    }
    else {
        // Fallback: start immediately
        nodes.forEach(animateCounter);
    }
};
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCounters, { once: true });
}
else {
    initCounters();
}
