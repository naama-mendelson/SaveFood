export const emailRegex: RegExp = /^[\w.!#$%&'*+/=?^`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/;
export const passwordRegex: RegExp = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d!@#$%^&*()_+\-={}:;"',.<>/?`~]{6,}$/;
export const nameRegex: RegExp = /^[\p{L}0-9\s\-'.]{2,}$/u;
export const categoryRegex: RegExp = /^[\p{L}0-9\s\-]{2,}$/u;

export const isNonNegativeNumber = (n: number): boolean => Number.isFinite(n) && n >= 0;

export const validateRequired = (v: string): boolean => v.trim().length > 0;

// Payment validators
export const cardNumberRegex: RegExp = /^(?:\d[\s-]?){13,19}$/; // 13-19 digits, spaces or dashes allowed
export const cardExpiryRegex: RegExp = /^(0[1-9]|1[0-2])\/\d{2}$/; // MM/YY
export const cardCvvRegex: RegExp = /^\d{3}$/; // Exactly 3 digits
