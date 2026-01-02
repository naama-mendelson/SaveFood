import { withState, saveState, loadState } from './storage';
import { clamp, createInterval, createTimeout, debounce, formatCurrency, formatTimeLeft, now, uid } from './utils';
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
const cartDialog = document.getElementById('cartDialog');
const cartCount = document.getElementById('cartCount');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const categorySelect = document.getElementById('categorySelect');
const sortSelect = document.getElementById('sortSelect');
const productList = document.getElementById('productList');
const loadMoreBtn = document.getElementById('loadMore');
let visibleCount = 20;
const getCart = (s) => JSON.parse(localStorage.getItem('cart') || '[]');
const setCart = (cart) => { localStorage.setItem('cart', JSON.stringify(cart)); updateCartUI(); };
const addToCart = (productId) => {
    const s = loadState();
    if (!s)
        return;
    const p = s.products.find((x) => x.id === productId);
    if (!p || p.quantity <= 0)
        return;
    const cart = getCart(s);
    const existing = cart.find((ci) => ci.productId === productId);
    if (existing)
        existing.quantity = clamp(existing.quantity + 1, 1, p.quantity);
    else
        cart.push({ productId, quantity: 1 });
    setCart(cart);
    showToast('נוסף לעגלה');
};
const removeFromCart = (productId) => {
    const s = loadState();
    if (!s)
        return;
    const cart = getCart(s).filter((ci) => ci.productId !== productId);
    setCart(cart);
};
const updateCartUI = () => {
    const s = loadState();
    if (!s || !cartCount || !cartItems || !cartTotal)
        return;
    const cart = getCart(s);
    const itemsWithProduct = cart
        .map((ci) => ({ ci, p: s.products.find((x) => x.id === ci.productId) }))
        .filter((x) => x.p);
    cartCount.textContent = cart.reduce((sum, i) => sum + i.quantity, 0).toString();
    cartItems.innerHTML = itemsWithProduct.map(({ ci, p }) => `<div class="row" role="listitem">
    <strong>${p.name}</strong> × ${ci.quantity}
    <span>${formatCurrency(p.price * ci.quantity)}</span>
    <button class="danger" data-remove="${p.id}">הסר</button>
  </div>`).join('');
    const total = itemsWithProduct.reduce((sum, x) => sum + x.p.price * x.ci.quantity, 0);
    cartTotal.value = formatCurrency(total);
};
const placeOrder = () => {
    withState(s => {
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
        s.orders.push({ id: uid(), userId: null, items: cart, total, createdAt: now(), status: 'placed' });
        s.history.push({ id: uid(), type: 'order', message: `New order: ${cart.length} items`, time: now() });
        localStorage.removeItem('cart');
        showToast('ההזמנה נקלטה!');
    });
    renderProducts();
    updateCartUI();
};
const productCard = (p) => {
    const left = formatTimeLeft(p.expiresAt);
    return `<article class="card" role="listitem">
    <h3>${p.name}<span class="badge">${p.vendor}</span></h3>
    <div class="price">${formatCurrency(p.price)}</div>
    <div>קטגוריה: ${p.category}</div>
    <div class="countdown" data-exp="${p.expiresAt}">נותרו: ${left}</div>
    <div>זמינות: ${p.quantity}</div>
    <button class="primary" data-add="${p.id}" ${p.quantity === 0 ? 'disabled' : ''}>הוסף לעגלה</button>
  </article>`;
};
const stateFilteredSorted = (s) => {
    const q = (searchInput?.value || '').trim().toLowerCase();
    const cat = categorySelect?.value || '';
    const sort = sortSelect?.value || 'soon';
    let arr = s.products.filter((p) => p.expiresAt > now() && p.quantity >= 0);
    if (q)
        arr = arr.filter((p) => p.name.toLowerCase().includes(q) || p.vendor.toLowerCase().includes(q));
    if (cat)
        arr = arr.filter((p) => p.category === cat);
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
    if (!s || !productList || !loadMoreBtn)
        return;
    const arr = stateFilteredSorted(s);
    const slice = arr.slice(0, visibleCount);
    productList.innerHTML = slice.map(productCard).join('');
    loadMoreBtn.hidden = visibleCount >= arr.length;
};
const refreshCountdowns = () => {
    document.querySelectorAll('[data-exp]')
        .forEach(el => {
        const exp = Number(el.dataset.exp || 0);
        el.textContent = 'נותרו: ' + formatTimeLeft(exp);
    });
};
const initEvents = () => {
    document.getElementById('cartButton')?.addEventListener('click', () => cartDialog?.showModal());
    document.getElementById('closeCart')?.addEventListener('click', () => cartDialog?.close());
    document.getElementById('checkoutBtn')?.addEventListener('click', placeOrder);
    cartItems?.addEventListener('click', (e) => {
        const t = e.target;
        const id = t.getAttribute('data-remove');
        if (id)
            removeFromCart(id);
    });
    productList?.addEventListener('click', (e) => {
        const t = e.target;
        const id = t.getAttribute('data-add');
        if (id)
            addToCart(id);
    });
    loadMoreBtn?.addEventListener('click', () => { visibleCount += 20; renderProducts(); });
    const debounced = debounce(() => { visibleCount = 20; renderProducts(); }, 200);
    searchForm?.addEventListener('input', debounced);
};
const initIntervals = () => {
    const clear = createInterval(60 * 1000, () => {
        renderProducts();
        refreshCountdowns();
    });
    return () => clear();
};
const init = () => {
    const s = loadState();
    if (!s)
        return;
    renderCategories(s);
    renderProducts();
    updateCartUI();
    initEvents();
    initIntervals();
};
init();
//# sourceMappingURL=client.js.map