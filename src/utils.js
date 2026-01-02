export const now = () => Date.now();
export const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
export const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
export const formatCurrency = (n) => new Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS' }).format(n);
export const formatTimeLeft = (ts) => {
    const diff = ts - Date.now();
    if (diff <= 0)
        return 'פג תוקף';
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    return `${h}ש ${m}ד`;
};
export const debounce = (fn, ms) => {
    let t;
    return (...args) => {
        if (t)
            window.clearTimeout(t);
        t = window.setTimeout(() => fn(...args), ms);
    };
};
export const createTimeout = (ms, cb) => {
    const id = window.setTimeout(cb, ms);
    return () => window.clearTimeout(id);
};
export const createInterval = (ms, cb) => {
    const id = window.setInterval(cb, ms);
    return () => window.clearInterval(id);
};
//# sourceMappingURL=utils.js.map