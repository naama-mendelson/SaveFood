export const emailRegex = /^[\w.!#$%&'*+/=?^`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/;
export const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d!@#$%^&*()_+\-={}:;"',.<>/?`~]{6,}$/;
export const nameRegex = /^[\p{L}0-9\s\-'.]{2,}$/u;
export const categoryRegex = /^[\p{L}0-9\s\-]{2,}$/u;
export const isNonNegativeNumber = (n) => Number.isFinite(n) && n >= 0;
export const validateRequired = (v) => v.trim().length > 0;
// Payment validators
export const cardNumberRegex = /^(?:\d[\s-]?){13,19}$/; // 13-19 digits, spaces or dashes allowed
export const cardExpiryRegex = /^(0[1-9]|1[0-2])\/\d{2}$/; // MM/YY
export const cardCvvRegex = /^\d{3}$/; // Exactly 3 digits
