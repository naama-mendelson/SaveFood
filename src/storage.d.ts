import type { AppState } from './models';
export declare const loadState: () => AppState | null;
export declare const saveState: (state: AppState) => void;
export declare const withState: <T>(fn: (s: AppState) => T) => T;
//# sourceMappingURL=storage.d.ts.map