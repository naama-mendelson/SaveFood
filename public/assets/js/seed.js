import { loadState, saveState } from './storage.js';
import { now, uid } from './utils.js';
const seedIfEmpty = () => {
    // Allow demo reset via URL param: ?reset=1
    try {
        const params = new URLSearchParams(window.location.search);
        if (params.get('reset') === '1') {
            localStorage.removeItem('food_rescue_state_v1');
        }
    }
    catch { }
    const existing = loadState();
    if (existing)
        return;
    const admin = { id: uid(), email: 'admin@local.test', role: 'admin', createdAt: now() };
    const categories = ['מנות עיקריות חמות', 'מאפים ממאפיות', 'סלטים וארוחות קלות', 'קינוחים ומתוקים', 'שתייה ומוצרים נלווים'];
    const vendors = ['מאפיית הדקל', 'פיצה קוואטרו', 'מסעדת חוף', 'קפה נינה', 'פלאפל גולן', 'סושי-טיים', 'מסעדת טעמים', 'בית הקפה', 'מאפה זהב'];
    const locations = ['תל אביב', 'חולון', 'בת ים', 'גבעתיים', 'רמת גן', 'פתח תקווה'];
    const baseProducts = [];
    // רשימת מוצרים עשירה לפי קטגוריות
    const productsByCategory = {
        'מנות עיקריות חמות': [
            'פסטה ברוטב עגבניות', 'פסטה שמנת פטריות', 'קוסקוס עם ירקות', 'תבשיל עוף עם תפוחי אדמה',
            'אורז עם עדשים (מג\'דרה)', 'לזניה בשרית', 'לזניה צמחונית', 'ממולאים (פלפלים, קישואים, עלי גפן)',
            'שניצל תירס', 'שווארמה עוף', 'חזה עוף מוקפץ עם ירקות', 'קציצות ברוטב עגבניות',
            'תבשיל קארי ירקות', 'פירה תפוחי אדמה', 'מגש קוסקוס עוף', 'אורז לבן עם ירקות מוקפצים',
            'קציצות עדשים', 'מרק ירקות חם'
        ],
        'מאפים ממאפיות': [
            'בורקס גבינה', 'בורקס תפוח אדמה', 'בורקס פטריות', 'לחמניות טריות', 'חלות לשבת',
            'פוקאצ\'ות עם שמן זית ועשבי תיבול', 'פיתות טריות', 'עוגת שמרים שוקולד', 'עוגיות חמאה',
            'בייגלה מלוח', 'קרואסון שוקולד', 'קרואסון שקדים', 'מאפי קינמון', 'מאפה שמרים עם תפוחים',
            'עוגיות גרנולה', 'לחם מלא', 'לחם שיפון', 'רוגלך שוקולד'
        ],
        'סלטים וארוחות קלות': [
            'סלט קינואה עם ירקות', 'סלט טונה', 'סלט קיסר', 'סלט יווני', 'סלט חזה עוף',
            'חומוס ביתי', 'טחינה גולמית', 'סלט גזר מרוקאי', 'סלט כרוב אדום', 'מגש ירקות חתוכים',
            'סלט פסטה קר', 'סלט עדשים עם נענע', 'סלט אבוקדו', 'סלט קוסקוס קר', 'סלט ביצים'
        ],
        'קינוחים ומתוקים': [
            'עוגת גבינה אפויה', 'עוגת מוס שוקולד', 'בראוניז שוקולד', 'מאפינס וניל', 'עוגיות שוקולד צ\'יפס',
            'קינוחי כוסות (מלבי, מוס שוקולד, סחלב)', 'פרוסת עוגת שמרים', 'סופלה שוקולד חם',
            'עוגיות בוטנים', 'עוגת גבינה פירורים', 'עוגיות קוקוס', 'קרמבו קיץ', 'עוגיות שוקולד כפולות',
            'כדורי שוקולד', 'עוגת שוקולד ביתית'
        ],
        'שתייה ומוצרים נלווים': [
            'בקבוק מים מינרליים', 'לימונדה טבעית', 'מיץ תפוזים סחוט', 'קפה קר', 'תה קר בטעמים',
            'שוקו בקבוק', 'משקה חלבון', 'בקבוק סודה', 'תה נענע קר', 'קפה אספרסו מוכן',
            'מיץ גזר טבעי', 'שייק פירות', 'חלב סויה', 'חלב שקדים', 'משקה אנרגיה'
        ]
    };
    // יצירת מוצרים בסיסיים מהרשימה
    let productIndex = 0;
    for (const [category, products] of Object.entries(productsByCategory)) {
        for (const productName of products) {
            const vendorIdx = productIndex % vendors.length;
            const locationIdx = productIndex % locations.length;
            baseProducts.push({
                id: uid(),
                name: productName,
                vendor: vendors[vendorIdx],
                category: category,
                location: locations[locationIdx],
                price: 8 + (productIndex % 25), // 8-32 ₪
                quantity: 3 + (productIndex % 10), // 3-12 יחידות
                expiresAt: now() + (2 + (productIndex % 8)) * 3600000, // 2-9 שעות
                createdAt: now(),
                updatedAt: now(),
            });
            productIndex++;
        }
    }
    // יצירת מוצרים דמו נוספים לניפוי ביצועים ורשימות ארוכות
    const EXTRA = 500; // קטלוג דמו גדול
    // יצירת מערך של מוצרים עם הקטגוריה שלהם
    const allProductsWithCategory = [];
    for (const [category, products] of Object.entries(productsByCategory)) {
        for (const productName of products) {
            allProductsWithCategory.push({ name: productName, category });
        }
    }
    for (let i = 0; i < EXTRA; i++) {
        const productData = allProductsWithCategory[i % allProductsWithCategory.length];
        const ven = vendors[i % vendors.length];
        const loc = locations[i % locations.length];
        const price = 5 + (i % 30); // 5–34 ₪
        const quantity = (i % 8) + 1; // 1–8
        const hours = 1 + (i % 12); // יפוג תוך 1–12 שעות
        baseProducts.push({
            id: uid(),
            name: productData.name,
            vendor: ven,
            category: productData.category,
            location: loc,
            price,
            quantity,
            expiresAt: now() + hours * 3600000,
            createdAt: now(),
            updatedAt: now(),
        });
    }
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
// Append a small batch of products for "today" (runs once per calendar day)
const addTodayProducts = () => {
    let force = false;
    let requestedCount = null;
    try {
        const params = new URLSearchParams(window.location.search);
        const at = params.get('addToday');
        if (at) {
            const n = Number(at);
            if (Number.isFinite(n) && n > 1) {
                requestedCount = Math.floor(n);
                force = true;
            }
            else if (at === '1') {
                force = true;
            }
        }
    }
    catch { }
    // Always add a small batch on each visit (no daily gating)
    const s = loadState();
    if (!s)
        return;
    const nowMs = now();
    const pick = (arr, i) => arr[i % arr.length];
    const vens = ['מאפיית הדקל', 'פיצה קוואטרו', 'מסעדת חוף', 'קפה נינה', 'פלאפל גולן', 'סושי-טיים', 'מסעדת טעמים', 'בית הקפה', 'מאפה זהב'];
    const locs = ['תל אביב', 'חולון', 'בת ים', 'גבעתיים', 'רמת גן', 'פתח תקווה'];
    // מוצרים מסודרים לפי קטגוריות
    const productsByCategory = {
        'מנות עיקריות חמות': [
            'פסטה ברוטב עגבניות', 'פסטה שמנת פטריות', 'קוסקוס עם ירקות', 'תבשיל עוף עם תפוחי אדמה',
            'אורז עם עדשים (מג\'דרה)', 'לזניה בשרית', 'לזניה צמחונית', 'ממולאים (פלפלים, קישואים, עלי גפן)',
            'שניצל תירס', 'שווארמה עוף', 'חזה עוף מוקפץ עם ירקות', 'קציצות ברוטב עגבניות',
            'תבשיל קארי ירקות', 'פירה תפוחי אדמה', 'מגש קוסקוס עוף', 'אורז לבן עם ירקות מוקפצים',
            'קציצות עדשים', 'מרק ירקות חם'
        ],
        'מאפים ממאפיות': [
            'בורקס גבינה', 'בורקס תפוח אדמה', 'בורקס פטריות', 'לחמניות טריות', 'חלות לשבת',
            'פוקאצ\'ות עם שמן זית ועשבי תיבול', 'פיתות טריות', 'עוגת שמרים שוקולד', 'עוגיות חמאה',
            'בייגלה מלוח', 'קרואסון שוקולד', 'קרואסון שקדים', 'מאפי קינמון', 'מאפה שמרים עם תפוחים',
            'עוגיות גרנולה'
        ],
        'סלטים וארוחות קלות': [
            'סלט קינואה עם ירקות', 'סלט טונה', 'סלט קיסר', 'סלט יווני', 'סלט חזה עוף',
            'חומוס ביתי', 'טחינה גולמית', 'סלט גזר מרוקאי', 'סלט כרוב אדום', 'מגש ירקות חתוכים',
            'סלט פסטה קר', 'סלט עדשים עם נענע', 'סלט אבוקדו', 'סלט קוסקוס קר'
        ],
        'קינוחים ומתוקים': [
            'עוגת גבינה אפויה', 'עוגת מוס שוקולד', 'בראוניז שוקולד', 'מאפינס וניל', 'עוגיות שוקולד צ\'יפס',
            'קינוחי כוסות (מלבי, מוס שוקולד, סחלב)', 'פרוסת עוגת שמרים', 'סופלה שוקולד חם',
            'עוגיות בוטנים', 'עוגת גבינה פירורים', 'עוגיות קוקוס', 'קרמבו קיץ', 'עוגיות שוקולד כפולות',
            'כדורי שוקולד'
        ],
        'שתייה ומוצרים נלווים': [
            'בקבוק מים מינרליים', 'לימונדה טבעית', 'מיץ תפוזים סחוט', 'קפה קר', 'תה קר בטעמים',
            'שוקו בקבוק', 'משקה חלבון', 'בקבוק סודה', 'תה נענע קר', 'קפה אספרסו מוכן',
            'מיץ גזר טבעי', 'שייק פירות', 'חלב סויה', 'משקה אנרגיה'
        ]
    };
    const batchCount = requestedCount ?? 6; // small batch per visit
    const allCategories = Object.keys(productsByCategory);
    for (let i = 0; i < batchCount; i++) {
        const cat = allCategories[i % allCategories.length];
        const categoryProducts = productsByCategory[cat];
        const productName = categoryProducts[i % categoryProducts.length];
        const ven = pick(vens, i);
        const loc = pick(locs, i);
        const price = 8 + (i % 20); // 8–27 ₪
        const quantity = 2 + (i % 6); // 2–7
        const hours = 1 + (i % 6); // יפוג תוך 1–6 שעות
        s.products.push({
            id: uid(),
            name: productName,
            vendor: ven,
            category: cat,
            location: loc,
            price,
            quantity,
            expiresAt: nowMs + hours * 3600000,
            createdAt: nowMs,
            updatedAt: nowMs,
        });
    }
    saveState(s);
};
addTodayProducts();
// Force-add an extra batch immediately once (for demo convenience)
const addImmediateBatchOnce = () => {
    const KEY = 'immediate_batch_once_v1';
    try {
        if (localStorage.getItem(KEY) === '1')
            return;
    }
    catch { }
    const s = loadState();
    if (!s)
        return;
    const nowMs = now();
    const vens = ['מאפיית הדקל', 'פיצה קוואטרו', 'מסעדת חוף', 'קפה נינה', 'פלאפל גולן', 'סושי-טיים', 'מסעדת טעמים', 'בית הקפה', 'מאפה זהב'];
    const locs = ['תל אביב', 'חולון', 'בת ים', 'גבעתיים', 'רמת גן', 'פתח תקווה'];
    // מוצרים מסודרים לפי קטגוריות
    const productsByCategory = {
        'מנות עיקריות חמות': [
            'פסטה ברוטב עגבניות', 'פסטה שמנת פטריות', 'קוסקוס עם ירקות', 'תבשיל עוף עם תפוחי אדמה',
            'אורז עם עדשים (מג\'דרה)', 'לזניה בשרית', 'לזניה צמחונית', 'ממולאים (פלפלים, קישואים, עלי גפן)',
            'שניצל תירס', 'שווארמה עוף', 'חזה עוף מוקפץ עם ירקות', 'קציצות ברוטב עגבניות',
            'תבשיל קארי ירקות', 'פירה תפוחי אדמה', 'מגש קוסקוס עוף', 'אורז לבן עם ירקות מוקפצים',
            'קציצות עדשים', 'מרק ירקות חם'
        ],
        'מאפים ממאפיות': [
            'בורקס גבינה', 'בורקס תפוח אדמה', 'בורקס פטריות', 'לחמניות טריות', 'חלות לשבת',
            'פוקאצ\'ות עם שמן זית ועשבי תיבול', 'פיתות טריות', 'עוגת שמרים שוקולד', 'עוגיות חמאה',
            'בייגלה מלוח', 'קרואסון שוקולד', 'קרואסון שקדים', 'מאפי קינמון', 'מאפה שמרים עם תפוחים',
            'עוגיות גרנולה'
        ],
        'סלטים וארוחות קלות': [
            'סלט קינואה עם ירקות', 'סלט טונה', 'סלט קיסר', 'סלט יווני', 'סלט חזה עוף',
            'חומוס ביתי', 'טחינה גולמית', 'סלט גזר מרוקאי', 'סלט כרוב אדום', 'מגש ירקות חתוכים',
            'סלט פסטה קר', 'סלט עדשים עם נענע', 'סלט אבוקדו', 'סלט קוסקוס קר'
        ],
        'קינוחים ומתוקים': [
            'עוגת גבינה אפויה', 'עוגת מוס שוקולד', 'בראוניז שוקולד', 'מאפינס וניל', 'עוגיות שוקולד צ\'יפס',
            'קינוחי כוסות (מלבי, מוס שוקולד, סחלב)', 'פרוסת עוגת שמרים', 'סופלה שוקולד חם',
            'עוגיות בוטנים', 'עוגת גבינה פירורים', 'עוגיות קוקוס', 'קרמבו קיץ', 'עוגיות שוקולד כפולות',
            'כדורי שוקולד'
        ],
        'שתייה ומוצרים נלווים': [
            'בקבוק מים מינרליים', 'לימונדה טבעית', 'מיץ תפוזים סחוט', 'קפה קר', 'תה קר בטעמים',
            'שוקו בקבוק', 'משקה חלבון', 'בקבוק סודה', 'תה נענע קר', 'קפה אספרסו מוכן',
            'מיץ גזר טבעי', 'שייק פירות', 'חלב סויה', 'משקה אנרגיה'
        ]
    };
    const pick = (arr, i) => arr[i % arr.length];
    const EXTRA = 200;
    const base = s.products.length;
    const allCategories = Object.keys(productsByCategory);
    for (let i = 0; i < EXTRA; i++) {
        const idx = base + i;
        const cat = allCategories[idx % allCategories.length];
        const categoryProducts = productsByCategory[cat];
        const productName = categoryProducts[idx % categoryProducts.length];
        const ven = pick(vens, idx);
        const loc = pick(locs, idx);
        const price = 9 + (idx % 25);
        const quantity = 2 + (idx % 6);
        const hours = 1 + (idx % 6);
        s.products.push({
            id: uid(),
            name: productName,
            vendor: ven,
            category: cat,
            location: loc,
            price,
            quantity,
            expiresAt: nowMs + hours * 3600000,
            createdAt: nowMs,
            updatedAt: nowMs,
        });
    }
    saveState(s);
    try {
        localStorage.setItem(KEY, '1');
    }
    catch { }
};
addImmediateBatchOnce();
