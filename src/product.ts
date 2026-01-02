import { loadState } from './storage.js';
import { formatCurrency, formatTimeLeft, createInterval } from './utils.js';
import type { Product } from './models.js';

const $ = (id: string): HTMLElement | null => document.getElementById(id);
const toastEl = $('toast') as HTMLDivElement | null;
let clearCountdown: (() => void) | null = null;

const showToast = (msg: string): void => {
  if (!toastEl) return;
  toastEl.innerHTML = `<div class="toast-msg" role="status">${msg}</div>`;
  window.setTimeout(() => { if (toastEl) toastEl.innerHTML = ''; }, 2500);
};

const params = new URLSearchParams(location.search);
const productId = params.get('id');

// Removed image functionality

const updateCountdown = (expTs: number): void => {
  const leftEl = $('left');
  if (!leftEl) return;
  leftEl.textContent = formatTimeLeft(expTs);
};

const init = (): void => {
  const loadingEl = document.getElementById('loadingOverlay') as HTMLDivElement | null;
  const setLoading = (v: boolean): void => { if (loadingEl) loadingEl.style.display = v ? 'flex' : 'none'; };
  setLoading(true);
  if (!productId) {
    showToast('לא סופק מזהה מוצר');
    setLoading(false);
    return;
  }
  const s = loadState();
  if (!s) { setLoading(false); return; }
  const p = s.products.find((x: Product) => x.id === productId);
  if (!p) {
    showToast('מוצר לא נמצא');
    setLoading(false);
    return;
  }
  if (p.expiresAt <= Date.now()) {
    const main = document.querySelector('.product-page') as HTMLDivElement | null;
    if (main) {
      main.innerHTML = '<div class="section"><h2>המוצר אינו זמין</h2><p class="muted">פג תוקף או אזל מהמלאי.</p><p><a class="btn" href="./index.html">חזרה לחנות</a></p></div>';
    }
    window.setTimeout(() => { window.location.href = './index.html'; }, 1500);
    setLoading(false);
    return;
  }

  // Title
  const title = $('productTitle');
  if (title) title.textContent = `${p.name} - ${p.vendor}`;

  // Price
  const price = $('price');
  const was = $('was');
  if (price) price.textContent = formatCurrency(p.price);
  if (was) was.textContent = `במקום ${formatCurrency(Math.round(p.price * 2.5))}`;

  // Quantity, Category
  const qty = $('qty');
  const category = $('category');
  if (qty) qty.textContent = String(p.quantity);
  if (category) category.textContent = p.category;

  // Countdown
  updateCountdown(p.expiresAt);
  clearCountdown = createInterval(60 * 1000, () => updateCountdown(p.expiresAt));

  // Description
  const desc = $('desc');
  if (desc) desc.textContent = 'תיאור: מוצר טרי שנשאר מסוף היום. ניתן לאיסוף מהחנות.';

  // Actions
  const contactBtn = $('contactBtn') as HTMLAnchorElement | null;
  const navBtn = $('navBtn') as HTMLAnchorElement | null;
  const mapsQuery = encodeURIComponent(`${p.vendor} ${p.location}`);
  if (contactBtn) contactBtn.href = `https://www.google.com/search?q=${encodeURIComponent(p.vendor)}`;
  if (navBtn) navBtn.href = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

  // Tags (demo)
  const tags = $('tags');
  if (tags) tags.innerHTML = ['#כשר', '#טרי_היום'].map(t => `<span class="tag">${t}</span>`).join(' ');

  // Shop details (demo)
  const shopName = $('shopName');
  const shopAddr = $('shopAddr');
  const shopHours = $('shopHours');
  const shopPhone = $('shopPhone') as HTMLAnchorElement | null;
  const shopWhatsApp = $('shopWhatsApp') as HTMLAnchorElement | null;
  const shopMap = $('shopMap') as HTMLIFrameElement | null;
  if (shopName) shopName.textContent = p.vendor;
  if (shopAddr) shopAddr.textContent = `${p.location}`;
  if (shopHours) shopHours.textContent = 'א’-ה’ 08:00–22:00';
  if (shopPhone) shopPhone.href = `tel:`; // placeholder
  if (shopWhatsApp) shopWhatsApp.href = `https://wa.me/?text=${encodeURIComponent(p.name + ' - ' + p.vendor)}`;
  if (shopMap) {
    const embed = `https://www.google.com/maps?q=${mapsQuery}&output=embed`;
    shopMap.src = embed;
  }

  // Hide loader after first frame post render
  window.requestAnimationFrame(() => setLoading(false));
};

window.addEventListener('beforeunload', () => {
  if (clearCountdown) clearCountdown();
});

init();
