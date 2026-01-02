export declare const now: () => number;
export declare const uid: () => string;
export declare const clamp: (n: number, min: number, max: number) => number;
export declare const formatCurrency: (n: number) => string;
export declare const formatTimeLeft: (ts: number) => string;
export declare const debounce: <T extends (...args: unknown[]) => void>(fn: T, ms: number) => (...args: Parameters<T>) => void;
export declare const createTimeout: (ms: number, cb: () => void) => () => void;
export declare const createInterval: (ms: number, cb: () => void) => () => void;
//# sourceMappingURL=utils.d.ts.map