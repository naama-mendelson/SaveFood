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
    // אם נשארו 0 דקות - פג תוקף
    if (h === 0 && m === 0)
        return 'פג תוקף';
    // אם אין שעות, הצג רק דקות
    if (h === 0) {
        if (m === 1)
            return 'דקה אחת';
        if (m === 2)
            return 'שתי דקות';
        return `${m} דקות`;
    }
    // אם יש שעות אבל אין דקות
    if (m === 0) {
        if (h === 1)
            return 'שעה אחת';
        if (h === 2)
            return 'שעתיים';
        return `${h} שעות`;
    }
    // שעות ודקות
    const hoursText = h === 1 ? 'שעה' : h === 2 ? 'שעתיים' : `${h} שעות`;
    const minutesText = m === 1 ? 'דקה' : m === 2 ? 'שתי דקות' : `${m} דקות`;
    return `${hoursText} ו-${minutesText}`;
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
// Basic text sanitization: escape HTML-significant chars and strip control chars
export const sanitizeText = (s) => {
    const escaped = s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    // Remove non-printable control characters except newlines and tabs
    return escaped.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim();
};
