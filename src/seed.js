import { loadState, saveState } from './storage';
import { now, uid } from './utils';
const seedIfEmpty = () => {
    const existing = loadState();
    if (existing)
        return;
    const admin = { id: uid(), email: 'admin@local.test', role: 'admin', createdAt: now() };
    const baseProducts = [
        { id: uid(), name: 'לחם מלא', vendor: 'מאפיית הדקל', category: 'מאפים', price: 7, quantity: 12, expiresAt: now() + 3 * 3600000, createdAt: now(), updatedAt: now() },
        { id: uid(), name: 'פיצה משפחתית', vendor: 'פיצה קוואטרו', category: 'מוכן', price: 18, quantity: 5, expiresAt: now() + 2 * 3600000, createdAt: now(), updatedAt: now() },
        { id: uid(), name: 'סלט יווני', vendor: 'מסעדת חוף', category: 'סלטים', price: 10, quantity: 9, expiresAt: now() + 4 * 3600000, createdAt: now(), updatedAt: now() }
    ];
    const state = {
        users: [admin],
        products: baseProducts,
        orders: [],
        history: [{ id: uid(), type: 'archive', message: 'Initialized seed data', time: now() }],
        adminSession: null
    };
    saveState(state);
};
seedIfEmpty();
//# sourceMappingURL=seed.js.map