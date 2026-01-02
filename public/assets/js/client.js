import { withState, loadState } from './storage.js';
import { clamp, createInterval, createTimeout, debounce, formatCurrency, formatTimeLeft, now, uid } from './utils.js';
import { emailRegex, passwordRegex, nameRegex, cardNumberRegex, cardExpiryRegex, cardCvvRegex } from './validators.js';
const CONSENT_KEY = 'consent_v1';
const toastEl = document.getElementById('toast');
let clearToast = null;
const showToast = (msg) => {
    if (!toastEl)
        return;
    toastEl.innerHTML = `<div class="toast-msg" role="status">${msg}</div>`;
    if (clearToast)
        clearToast();
    clearToast = createTimeout(2500, () => { if (toastEl)
        toastEl.innerHTML = ''; });
};
// Show cookie consent as a blocking modal only after successful login
const showConsentAfterLogin = () => {
    try {
        if (localStorage.getItem(CONSENT_KEY) === '1')
            return;
    }
    catch { }
    // Build dialog dynamically so nothing appears before login
    const dlg = document.createElement('dialog');
    dlg.id = 'consentDialog';
    dlg.setAttribute('aria-labelledby', 'consentTitle');
    dlg.innerHTML = `
    <div class="modal-card">
      <h2 id="consentTitle">עוגיות והעדפות</h2>
      <p class="muted" style="margin:.25rem 0 .75rem">אנחנו משתמשים באחסון מקומי ולעיתים בעוגיות כדי לשפר חוויה ולשמור העדפות.</p>
      <div style="display:flex;gap:.5rem;justify-content:flex-end">
        <a class="btn" href="./privacy.html">קראי עוד</a>
        <button id="acceptConsent" class="primary" type="button">מאשרת</button>
      </div>
    </div>`;
    document.body.appendChild(dlg);
    const onAccept = () => {
        try {
            localStorage.setItem(CONSENT_KEY, '1');
            document.cookie = 'consent_v1=1; path=/; max-age=31536000';
        }
        catch { }
        dlg.close();
        try {
            dlg.remove();
        }
        catch { }
    };
    dlg.querySelector('#acceptConsent')?.addEventListener('click', onAccept, { once: true });
    dlg.addEventListener('close', () => { try {
        dlg.remove();
    }
    catch { } }, { once: true });
    dlg.showModal();
};
// Customer login/logout
const customerLoginBtn = document.getElementById('customerLoginButton');
const customerLogoutBtn = document.getElementById('customerLogout');
const customerLoginDialog = document.getElementById('customerLoginDialog');
const customerLoginForm = document.getElementById('customerLoginForm');
const customerLoginError = document.getElementById('customerLoginError');
// ===== SINGLE SOURCE OF TRUTH: קריאה ל-updateAuthUI מ-header.js =====
// פונקציה זו לא מעדכנת UI ישירות, אלא קוראת ל-updateAuthUI הגלובלית
const setCustomerLoggedIn = (logged) => {
    // קריאה מיידית ל-updateAuthUI אם זמינה
    if (typeof window.updateAuthUI === 'function') {
        window.updateAuthUI();
    }
    // אין צורך בגיבוי כי header.ts תמיד נטען לפני client.ts
};
const tryCustomerLogin = (email, password) => {
    if (!emailRegex.test(email) || !passwordRegex.test(password))
        return false;
    return withState((s) => {
        let user = s.users.find((u) => u.email === email && u.role === 'customer');
        if (!user) {
            user = { id: uid(), email, role: 'customer', createdAt: now() };
            s.users.push(user);
        }
        s.customerSession = { userId: user.id };
        s.history.push({ id: uid(), type: 'login', message: `Customer login ${email}`, time: now() });
        // Merge guest cart into user cart on first login
        try {
            const guestKey = 'cart_guest';
            const userKey = `cart_${user.id}`;
            const guestCart = JSON.parse(localStorage.getItem(guestKey) || '[]');
            const userCart = JSON.parse(localStorage.getItem(userKey) || '[]');
            if (guestCart.length > 0) {
                const map = new Map();
                for (const ci of userCart)
                    map.set(ci.productId, (map.get(ci.productId) || 0) + ci.quantity);
                for (const ci of guestCart)
                    map.set(ci.productId, (map.get(ci.productId) || 0) + ci.quantity);
                const merged = Array.from(map.entries()).map(([productId, quantity]) => ({ productId, quantity }));
                localStorage.setItem(userKey, JSON.stringify(merged));
                localStorage.removeItem(guestKey);
            }
        }
        catch { }
        return true;
    });
};
const customerLogout = () => {
    withState((s) => {
        if (s.customerSession) {
            s.history.push({ id: uid(), type: 'logout', message: 'Customer logout', time: now() });
        }
        s.customerSession = null;
    });
    setCustomerLoggedIn(false);
    showToast('✅ התנתקת בהצלחה!\nנשמח לראות אותך שוב בקרוב 🍽️');
};
const cartDialog = document.getElementById('cartDialog');
const paymentDialog = document.getElementById('paymentDialog');
const paymentForm = document.getElementById('paymentForm');
const paymentError = document.getElementById('paymentError');
const payNowBtn = document.getElementById('payNowBtn');
const checkoutBtn = document.getElementById('checkoutBtn');
const clearCartBtn = document.getElementById('clearCart');
let clearPaymentTimeout = null;
const cartCount = document.getElementById('cartCount');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const categorySelect = document.getElementById('categorySelect');
const priceMinInput = document.getElementById('priceMin');
const priceMaxInput = document.getElementById('priceMax');
const sortSelect = document.getElementById('sortSelect');
const productList = document.getElementById('productList');
const prevPageBtn = document.getElementById('prevPage');
const nextPageBtn = document.getElementById('nextPage');
const pageInfo = document.getElementById('pageInfo');
const pageNumbers = document.getElementById('pageNumbers');
let page = 1;
const pageSize = 20;
let clearCountdownInterval = null;
const getCartKey = (s) => `cart_${s.customerSession?.userId ?? 'guest'}`;
const getCart = (s) => JSON.parse(localStorage.getItem(getCartKey(s)) || '[]');
const setCart = (s, cart) => { localStorage.setItem(getCartKey(s), JSON.stringify(cart)); updateCartUI(); };
const addToCart = (productId) => {
    const s = loadState();
    if (!s)
        return;
    const p = s.products.find((x) => x.id === productId);
    if (!p || p.quantity <= 0)
        return;
    const cart = getCart(s);
    const existing = cart.find((ci) => ci.productId === productId);
    if (existing) {
        existing.quantity = clamp(existing.quantity + 1, 1, p.quantity);
        showToast(`✅ ${p.name} - כמות עודכנה לעגלה (${existing.quantity})`);
    }
    else {
        cart.push({ productId, quantity: 1 });
        showToast(`✅ ${p.name} נוסף לעגלה!`);
    }
    setCart(s, cart);
    // Re-render products so availability reflects items already in cart
    renderProducts();
};
const removeFromCart = (productId) => {
    const s = loadState();
    if (!s)
        return;
    const cart = getCart(s).filter((ci) => ci.productId !== productId);
    setCart(s, cart);
    // Re-render products so availability reflects current cart
    renderProducts();
};
const updateCartUI = () => {
    const s = loadState();
    // קבלת האלמנטים בצורה דינמית כדי לתמוך ביצירה מאוחרת
    const cartCountEl = document.getElementById('cartCount');
    const cartItemsEl = document.getElementById('cartItems');
    const cartTotalEl = document.getElementById('cartTotal');
    if (!s || !cartItemsEl || !cartTotalEl)
        return;
    const cart = getCart(s);
    const itemsWithProduct = cart
        .map((ci) => ({ ci, p: s.products.find((x) => x.id === ci.productId) }))
        .filter((x) => x.p);
    // עדכון מספר העגלה (אם הכפתור קיים)
    if (cartCountEl) {
        cartCountEl.textContent = cart.reduce((sum, i) => sum + i.quantity, 0).toString();
    }
    if (itemsWithProduct.length === 0) {
        cartItemsEl.innerHTML = `<div class="row" role="listitem"><span style="grid-column: span 4">העגלה ריקה</span></div>`;
    }
    else {
        cartItemsEl.innerHTML = itemsWithProduct.map(({ ci, p }) => `<div class="row" role="listitem">
      <strong>${p.name}</strong>
      <div style="display:flex;gap:.35rem;align-items:center;justify-self:start">
        <button class="btn" data-dec="${p.id}" aria-label="הפחת">−</button>
        <span>${ci.quantity}</span>
        <button class="btn" data-inc="${p.id}" aria-label="הוסף">+</button>
      </div>
      <span>${formatCurrency(p.price * ci.quantity)}</span>
      <button class="danger" data-remove="${p.id}">הסר</button>
    </div>`).join('');
    }
    const total = itemsWithProduct.reduce((sum, x) => sum + x.p.price * x.ci.quantity, 0);
    cartTotalEl.value = formatCurrency(total);
    // Disable checkout when cart is empty
    const isEmpty = itemsWithProduct.length === 0;
    if (checkoutBtn)
        checkoutBtn.disabled = isEmpty;
    if (clearCartBtn)
        clearCartBtn.disabled = isEmpty;
};
const placeOrder = () => {
    withState(s => {
        if (!s.customerSession) {
            showToast('נדרש להתחבר לפני הזמנה');
            customerLoginDialog?.showModal();
            return;
        }
        const cart = getCart(s);
        if (cart.length === 0) {
            showToast('העגלה ריקה');
            return;
        }
        let total = 0;
        for (const item of cart) {
            const p = s.products.find((x) => x.id === item.productId);
            if (!p || p.quantity < item.quantity) {
                showToast('מלאי לא מספיק');
                return;
            }
            total += p.price * item.quantity;
        }
        for (const item of cart) {
            const p = s.products.find((x) => x.id === item.productId);
            p.quantity -= item.quantity;
            p.updatedAt = now();
        }
        const userId = s.customerSession?.userId ?? null;
        s.orders.push({ id: uid(), userId, items: cart, total, createdAt: now(), status: 'placed' });
        s.history.push({ id: uid(), type: 'order', message: `New order: ${cart.length} items`, time: now() });
        try {
            localStorage.removeItem(getCartKey(s));
        }
        catch { }
        showToast('ההזמנה נקלטה!');
    });
    renderProducts();
    updateCartUI();
};
const productCard = (p, remaining) => {
    const left = formatTimeLeft(p.expiresAt);
    const safeRemaining = Math.max(0, remaining);
    return `<article class="card" role="listitem" data-product="${p.id}">
    <h3>${p.name}<span class="badge">${p.vendor}</span></h3>
    <div class="price">${formatCurrency(p.price)}</div>
    <div>קטגוריה: ${p.category}</div>
    <div>מיקום: ${p.location}</div>
    <div class="countdown" data-exp="${p.expiresAt}">נותרו: ${left}</div>
    <div>זמינות: ${safeRemaining}</div>
    <button class="primary ${safeRemaining === 0 ? 'disabled' : ''}" data-add="${p.id}" ${safeRemaining === 0 ? 'disabled aria-disabled="true"' : ''}>${safeRemaining === 0 ? 'אזל מהמלאי' : 'הוסף לעגלה'}</button>
    <a class="btn" href="./product.html?id=${p.id}" aria-label="לפרטי מוצר">לפרטים</a>
  </article>`;
};
const stateFilteredSorted = (s) => {
    const q = (searchInput?.value || '').trim().toLowerCase();
    const cat = categorySelect?.value || '';
    const priceMin = priceMinInput && priceMinInput.value !== '' ? Number(priceMinInput.value) : null;
    const priceMax = priceMaxInput && priceMaxInput.value !== '' ? Number(priceMaxInput.value) : null;
    const sort = sortSelect?.value || 'soon';
    let arr = s.products.filter((p) => p.expiresAt > now() && p.quantity >= 0);
    if (q)
        arr = arr.filter((p) => p.name.toLowerCase().includes(q) || p.vendor.toLowerCase().includes(q));
    if (cat)
        arr = arr.filter((p) => p.category === cat);
    if (priceMin !== null)
        arr = arr.filter((p) => p.price >= priceMin);
    if (priceMax !== null)
        arr = arr.filter((p) => p.price <= priceMax);
    switch (sort) {
        case 'priceAsc':
            arr.sort((a, b) => a.price - b.price);
            break;
        case 'priceDesc':
            arr.sort((a, b) => b.price - a.price);
            break;
        case 'alpha':
            arr.sort((a, b) => a.name.localeCompare(b.name, 'he'));
            break;
        default: arr.sort((a, b) => a.expiresAt - b.expiresAt);
    }
    return arr;
};
const renderCategories = (s) => {
    if (!categorySelect)
        return;
    const cats = Array.from(new Set(s.products.map((p) => p.category))).sort((a, b) => a.localeCompare(b, 'he'));
    categorySelect.innerHTML = '<option value="">הכל</option>' + cats.map(c => `<option value="${c}">${c}</option>`).join('');
};
const renderProducts = () => {
    const s = loadState();
    if (!s || !productList)
        return;
    const arr = stateFilteredSorted(s);
    const totalPages = Math.max(1, Math.ceil(arr.length / pageSize));
    if (page > totalPages)
        page = totalPages;
    const start = (page - 1) * pageSize;
    const slice = arr.slice(start, start + pageSize);
    const cart = getCart(s);
    productList.innerHTML = slice.map((p) => {
        const inCart = cart.find((ci) => ci.productId === p.id)?.quantity || 0;
        const remaining = p.quantity - inCart;
        return productCard(p, remaining);
    }).join('');
    if (pageInfo)
        pageInfo.textContent = `עמוד ${page} מתוך ${totalPages}`;
    if (prevPageBtn)
        prevPageBtn.disabled = page <= 1;
    if (nextPageBtn)
        nextPageBtn.disabled = page >= totalPages;
    renderPagination(totalPages);
};
const renderPagination = (totalPages) => {
    if (!pageNumbers)
        return;
    // Limit number of page buttons for very large totals
    const maxButtons = 9;
    const pages = [];
    let start = Math.max(1, page - Math.floor(maxButtons / 2));
    let end = Math.min(totalPages, start + maxButtons - 1);
    if (end - start + 1 < maxButtons) {
        start = Math.max(1, end - maxButtons + 1);
    }
    for (let i = start; i <= end; i++)
        pages.push(i);
    pageNumbers.innerHTML = pages.map(pn => `<button type="button" data-page="${pn}" ${pn === page ? 'aria-current="page" class="current"' : ''}>${pn}</button>`).join('');
};
const refreshCountdowns = () => {
    document.querySelectorAll('[data-exp]')
        .forEach(el => {
        const exp = Number(el.dataset.exp || 0);
        el.textContent = 'נותרו: ' + formatTimeLeft(exp);
    });
};
const initEvents = () => {
    document.getElementById('resetDemo')?.addEventListener('click', () => {
        try {
            localStorage.removeItem('food_rescue_state_v1');
        }
        catch { }
        window.location.reload();
    });
    document.getElementById('cartButton')?.addEventListener('click', () => cartDialog?.showModal());
    document.getElementById('checkoutBtn')?.addEventListener('click', () => {
        const s = loadState();
        if (!s)
            return;
        const cart = getCart(s);
        if (cart.length === 0) {
            showToast('העגלה ריקה');
            return;
        }
        // Require login before payment
        if (!s.customerSession) {
            customerLoginDialog?.showModal();
            return;
        }
        paymentDialog?.showModal();
        if (paymentError)
            paymentError.hidden = true;
    });
    // Dialog close handled by dialogClose.ts
    // הסרת מסגרת אדומה כשמתחילים להקליד
    ['cardName', 'cardNumber', 'cardExpiry', 'cardCvv'].forEach(id => {
        const input = document.getElementById(id);
        input?.addEventListener('input', () => {
            if (input) {
                input.style.border = '';
                input.style.outline = '';
            }
        });
    });
    const typedPaymentForm = paymentForm;
    if (typedPaymentForm && !typedPaymentForm.dataset.wired) {
        typedPaymentForm.dataset.wired = '1';
        typedPaymentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const data = new FormData(typedPaymentForm);
            const name = String(data.get('cardName') || '');
            const number = String(data.get('cardNumber') || '').replace(/\s|-/g, '');
            const expiry = String(data.get('cardExpiry') || '');
            const cvv = String(data.get('cardCvv') || '');
            // איפוס שגיאות קודמות
            const nameInput = document.getElementById('cardName');
            const numberInput = document.getElementById('cardNumber');
            const expiryInput = document.getElementById('cardExpiry');
            const cvvInput = document.getElementById('cardCvv');
            [nameInput, numberInput, expiryInput, cvvInput].forEach(input => {
                if (input) {
                    input.style.border = '';
                    input.style.outline = '';
                }
            });
            // בדיקת כל שדה בנפרד
            let errors = [];
            let hasError = false;
            if (!nameRegex.test(name)) {
                if (nameInput) {
                    nameInput.style.border = '2px solid #dc2626';
                    nameInput.style.outline = '2px solid #dc2626';
                }
                if (name.trim() === '') {
                    errors.push('שם בעל/ת הכרטיס חובה');
                }
                else {
                    errors.push('שם בעל הכרטיס חייב להכיל לפחות 2 תווים');
                }
                hasError = true;
            }
            if (!cardNumberRegex.test(number)) {
                if (numberInput) {
                    numberInput.style.border = '2px solid #dc2626';
                    numberInput.style.outline = '2px solid #dc2626';
                }
                if (number.trim() === '') {
                    errors.push('מספר כרטיס חובה');
                }
                else {
                    errors.push(`מספר כרטיס לא תקין - חייב להכיל 13-19 ספרות (הוזנו ${number.length} ספרות)`);
                }
                hasError = true;
            }
            if (!cardExpiryRegex.test(expiry)) {
                if (expiryInput) {
                    expiryInput.style.border = '2px solid #dc2626';
                    expiryInput.style.outline = '2px solid #dc2626';
                }
                if (expiry.trim() === '') {
                    errors.push('תוקף הכרטיס חובה - הזן בפורמט MM/YY (לדוגמה: 12/25)');
                }
                else {
                    errors.push(`תוקף לא תקין: "${expiry}" - הזן בפורמט MM/YY (לדוגמה: 12/25)`);
                }
                hasError = true;
            }
            if (!cardCvvRegex.test(cvv)) {
                if (cvvInput) {
                    cvvInput.style.border = '2px solid #dc2626';
                    cvvInput.style.outline = '2px solid #dc2626';
                }
                if (cvv.trim() === '') {
                    errors.push('CVV חובה - 3 ספרות בגב הכרטיס');
                }
                else {
                    errors.push(`CVV לא תקין - חייב להכיל בדיוק 3 ספרות (הוזנו ${cvv.length})`);
                }
                hasError = true;
            }
            if (hasError) {
                if (paymentError) {
                    paymentError.hidden = false;
                    paymentError.innerHTML = errors.map(err => `• ${err}`).join('<br>');
                }
                return;
            }
            if (paymentError)
                paymentError.hidden = true;
            if (payNowBtn) {
                payNowBtn.disabled = true;
            }
            clearPaymentTimeout = createTimeout(900, () => {
                if (payNowBtn) {
                    payNowBtn.disabled = false;
                }
                paymentDialog?.close();
                placeOrder();
                document.getElementById('paymentSuccessDialog')?.showModal();
            });
        });
    }
    customerLoginBtn?.addEventListener('click', () => customerLoginDialog?.showModal());
    customerLogoutBtn?.addEventListener('click', customerLogout);
    customerLoginForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const data = new FormData(customerLoginForm);
        const email = String(data.get('email') || '');
        const password = String(data.get('password') || '');
        if (tryCustomerLogin(email, password)) {
            setCustomerLoggedIn(true);
            customerLoginDialog?.close();
            if (customerLoginError)
                customerLoginError.hidden = true;
            showToast('✅ התחברת בהצלחה!\nשמחים שבאת – תהני מהמבצעים וההצלות 💚');
            showConsentAfterLogin();
        }
        else {
            if (customerLoginError) {
                customerLoginError.hidden = false;
                customerLoginError.textContent = 'פרטי התחברות לא תקינים';
            }
        }
    });
    // Register form handler
    const customerRegisterForm = document.getElementById('customerRegisterForm');
    const customerRegisterError = document.getElementById('customerRegisterError');
    customerRegisterForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const data = new FormData(customerRegisterForm);
        const name = String(data.get('name') || '');
        const email = String(data.get('email') || '');
        const password = String(data.get('password') || '');
        const passwordConfirm = String(data.get('passwordConfirm') || '');
        // Validation
        if (!name || !email || !password) {
            if (customerRegisterError) {
                customerRegisterError.hidden = false;
                customerRegisterError.textContent = 'נא למלא את כל השדות';
            }
            return;
        }
        if (password.length < 6) {
            if (customerRegisterError) {
                customerRegisterError.hidden = false;
                customerRegisterError.textContent = 'הסיסמה חייבת להכיל לפחות 6 תווים';
            }
            return;
        }
        if (password !== passwordConfirm) {
            if (customerRegisterError) {
                customerRegisterError.hidden = false;
                customerRegisterError.textContent = 'הסיסמאות אינן תואמות';
            }
            return;
        }
        // Register (same as login for now - auto-creates account)
        if (tryCustomerLogin(email, password)) {
            setCustomerLoggedIn(true);
            customerLoginDialog?.close();
            if (customerRegisterError)
                customerRegisterError.hidden = true;
            showToast('✅ נרשמת בהצלחה!\nברוכ/ה הבאה ל-SAVEFOOD 💚');
            // Update UI after successful registration
            showConsentAfterLogin();
        }
        else {
            if (customerRegisterError) {
                customerRegisterError.hidden = false;
                customerRegisterError.textContent = 'שגיאה בהרשמה, נסה שוב';
            }
        }
    });
    cartItems?.addEventListener('click', (e) => {
        const t = e.target;
        const removeId = t.getAttribute('data-remove');
        if (removeId) {
            removeFromCart(removeId);
            return;
        }
        const incId = t.getAttribute('data-inc');
        const decId = t.getAttribute('data-dec');
        if (incId || decId) {
            const s2 = loadState();
            if (!s2)
                return;
            const cart = getCart(s2);
            const pid = (incId || decId);
            const item = cart.find(ci => ci.productId === pid);
            const prod = s2.products.find(p => p.id === pid);
            if (!item || !prod)
                return;
            if (incId) {
                const next = clamp(item.quantity + 1, 1, prod.quantity);
                if (next === item.quantity) {
                    showToast('הגעת למלאי המירבי');
                    return;
                }
                item.quantity = next;
                setCart(s2, cart);
                updateCartUI();
            }
            if (decId) {
                if (item.quantity === 1) {
                    // אם הכמות היא 1, הסר את המוצר מהעגלה
                    removeFromCart(pid);
                }
                else {
                    // אחרת, הפחת את הכמות
                    item.quantity = item.quantity - 1;
                    setCart(s2, cart);
                    updateCartUI();
                }
            }
        }
    });
    document.getElementById('clearCart')?.addEventListener('click', () => {
        const s3 = loadState();
        if (!s3)
            return;
        const ok = window.confirm('לנקות את כל העגלה?');
        if (!ok)
            return;
        try {
            localStorage.removeItem(getCartKey(s3));
        }
        catch { }
        updateCartUI();
    });
    productList?.addEventListener('click', (e) => {
        const t = e.target;
        const id = t.getAttribute('data-add');
        if (id) {
            e.stopPropagation(); // מניעת פתיחת הדיאלוג
            addToCart(id);
            return;
        }
        // רק אם לא לחצו על כפתור, פתח את הדיאלוג
        if (!t.closest('button') && !t.closest('a')) {
            const card = t.closest('[data-product]');
            const pid = card?.getAttribute('data-product');
            if (pid)
                openProductDetails(pid);
        }
    });
    prevPageBtn?.addEventListener('click', () => { if (page > 1) {
        page--;
        renderProducts();
    } });
    nextPageBtn?.addEventListener('click', () => { page++; renderProducts(); });
    const debounced = debounce(() => { page = 1; renderProducts(); }, 200);
    searchForm?.addEventListener('input', debounced);
    // When clicking the built-in X in type=search, some browsers fire 'search' (not 'input')
    searchInput?.addEventListener('search', () => { page = 1; renderProducts(); });
    categorySelect?.addEventListener('change', () => { page = 1; renderProducts(); });
    sortSelect?.addEventListener('change', () => { page = 1; renderProducts(); });
    priceMinInput?.addEventListener('change', () => { page = 1; renderProducts(); });
    priceMaxInput?.addEventListener('change', () => { page = 1; renderProducts(); });
    pageNumbers?.addEventListener('click', (e) => {
        const t = e.target;
        const p = Number(t.getAttribute('data-page'));
        if (Number.isFinite(p) && p > 0) {
            page = p;
            renderProducts();
        }
    });
};
const initIntervals = () => {
    const clear = createInterval(60 * 1000, () => {
        renderProducts();
        refreshCountdowns();
    });
    clearCountdownInterval = clear;
    return () => clear();
};
const init = () => {
    const loadingEl = document.getElementById('loadingOverlay');
    const setLoading = (v) => { if (loadingEl)
        loadingEl.style.display = v ? 'flex' : 'none'; };
    setLoading(true);
    const s = loadState();
    if (!s) {
        // Defer hiding loader even if state isn't ready, to avoid spinner getting stuck
        window.requestAnimationFrame(() => setLoading(false));
        return;
    }
    renderCategories(s);
    // Default to show all categories on first load
    renderProducts();
    updateCartUI();
    initEvents();
    initIntervals();
    // עדכון העגלה שוב אחרי שכפתור העגלה נוצר
    window.addEventListener('cartButtonMounted', () => {
        updateCartUI();
    }, { once: true });
    // עדכון העגלה כשפותחים את הדיאלוג
    window.addEventListener('updateCart', () => {
        updateCartUI();
    });
    window.addEventListener('beforeunload', () => {
        if (clearToast) {
            clearToast();
        }
        if (clearCountdownInterval) {
            clearCountdownInterval();
        }
        if (clearPaymentTimeout) {
            clearPaymentTimeout();
        }
    });
    // Wait for header to be ready before updating auth UI
    window.addEventListener('headerReady', () => {
        setCustomerLoggedIn(Boolean(s.customerSession));
    }, { once: true });
    // Defer hiding to next frame to avoid flicker
    window.requestAnimationFrame(() => setLoading(false));
};
init();
// Product details modal logic (TS)
const productDialog = document.getElementById('productDialog');
const productDetails = document.getElementById('productDetails');
const openProductDetails = (productId) => {
    const s = loadState();
    if (!s || !productDialog || !productDetails)
        return;
    const p = s.products.find((x) => x.id === productId);
    if (!p)
        return;
    if (p.expiresAt <= now()) {
        return; // don't show expired
    }
    const originalPrice = Math.round(p.price * 2.5);
    const shopName = p.shop?.name || p.vendor;
    const shopAddr = p.shop?.address || p.location;
    const mapsQuery = p.shop?.lat && p.shop?.lng
        ? encodeURIComponent(`${p.shop.lat},${p.shop.lng}`)
        : encodeURIComponent(`${shopName} ${shopAddr}`);
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;
    const telUrl = p.shop?.phone ? `tel:${p.shop.phone.replace(/\s|-/g, '')}` : '';
    const waUrl = p.shop?.whatsapp ? `https://wa.me/${p.shop.whatsapp.replace(/\s|-/g, '')}` : '';
    const contactUrl = telUrl || waUrl || `https://www.google.com/search?q=${encodeURIComponent(shopName)}`;
    const timeLeft = formatTimeLeft(p.expiresAt);
    productDetails.innerHTML = `
    <article class="product-card-full">
      <header class="product-header">
        <h2 id="productTitle">${p.name} - ${shopName}</h2>
      </header>
      <section class="product-main">
        <div class="product-meta">
          <div>💵 <strong>מחיר:</strong> <span class="price">${formatCurrency(p.price)}</span> <span class="was">במקום ${formatCurrency(originalPrice)}</span></div>
          <div>📦 <strong>כמות זמינה:</strong> ${p.quantity}</div>
          <div>🕒 <strong>זמין עוד:</strong> <span class="countdown" data-exp="${p.expiresAt}">${timeLeft}</span></div>
          <div>🏷️ <strong>קטגוריה:</strong> ${p.category}</div>
          <div>📍 <strong>מיקום:</strong> ${shopAddr}</div>
        </div>
      </section>
      <section class="shop-info" style="margin-top:.5rem">
        <div>🕒 <strong>שעות פתיחה:</strong> ${p.shop?.hours || ''}</div>
        <div>📍 <strong>כתובת:</strong> ${shopAddr}</div>
        <div>🕒 <strong>זמן טריות:</strong> ${formatTimeLeft(p.expiresAt)}</div>
        ${p.shop?.phone ? `<div>📞 <strong>טלפון:</strong> <a class="btn" href="${telUrl}">${p.shop.phone}</a></div>` : ''}
        ${p.shop?.whatsapp ? `<div>📱 <strong>WhatsApp:</strong> <a class="btn" target="_blank" rel="noopener" href="${waUrl}">${p.shop.whatsapp}</a></div>` : ''}
      </section>
      <section class="shop-actions">
        <div class="actions">
          <button class="primary" data-save="${p.id}">שמור להסעודה שלי</button>
          <a class="btn" href="${contactUrl}" ${telUrl ? '' : 'target="_blank" rel="noopener"'}>צור קשר עם החנות</a>
          <a class="btn" href="${mapsUrl}" target="_blank" rel="noopener">נווט לחנות</a>
          ${shopAddr ? `<button class="btn" data-copy-addr="${shopAddr.replace(/"/g, '&quot;')}">העתקת כתובת</button>` : ''}
        </div>
      </section>
      ${shopAddr ? `
      <section class="shop-map" style="margin-top:.5rem">
        <iframe title="מפת החנות" style="width:100%;height:260px;border:0;border-radius:.75rem" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(shopAddr)}&output=embed"></iframe>
      </section>` : ''}
    </article>
  `;
    productDialog.showModal();
};
productDialog?.addEventListener('click', (e) => {
    const dialog = e.currentTarget;
    if (e.target === dialog)
        productDialog?.close();
});
productDetails?.addEventListener('click', (e) => {
    const t = e.target;
    const saveId = t.getAttribute?.('data-save');
    if (saveId) {
        try {
            const key = 'saved_products';
            const raw = localStorage.getItem(key) || '[]';
            const arr = JSON.parse(raw);
            if (!arr.includes(saveId))
                arr.push(saveId);
            localStorage.setItem(key, JSON.stringify(arr));
            showToast('נשמר להסעודה שלך');
        }
        catch { }
    }
    const copyAddr = t.getAttribute?.('data-copy-addr');
    if (copyAddr) {
        try {
            navigator.clipboard?.writeText(copyAddr);
            showToast('הכתובת הועתקה');
        }
        catch {
            showToast('לא ניתן להעתיק. נסי ידנית.');
        }
    }
});
