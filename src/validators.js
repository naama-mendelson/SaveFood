export const emailRegex = /^[\w.!#$%&'*+/=?^`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/;
export const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d!@#$%^&*()_+\-={}:;"',.<>/?`~]{6,}$/;
export const nameRegex = /^[\p{L}0-9\s\-'.]{2,}$/u;
export const categoryRegex = /^[\p{L}0-9\s\-]{2,}$/u;
export const isNonNegativeNumber = (n) => Number.isFinite(n) && n >= 0;
export const validateRequired = (v) => v.trim().length > 0;
//# sourceMappingURL=validators.js.map