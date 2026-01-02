const KEY = 'food_rescue_state_v1';
export const loadState = () => {
    const raw = localStorage.getItem(KEY);
    if (!raw)
        return null;
    try {
        return JSON.parse(raw);
    }
    catch {
        return null;
    }
};
export const saveState = (state) => {
    localStorage.setItem(KEY, JSON.stringify(state));
};
export const withState = (fn) => {
    const s = loadState();
    if (!s) {
        throw new Error('State is not initialized');
    }
    const res = fn(s);
    saveState(s);
    return res;
};
//# sourceMappingURL=storage.js.map