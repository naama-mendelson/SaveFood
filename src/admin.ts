import { loadState, saveState, withState } from './storage.js';
import { formatCurrency, uid } from './utils.js';
import type { Product, AppState } from './models.js';

// ========== Interfaces ==========
interface AdminProduct extends Product {
  originalPrice?: number;
  storage?: string;
  hours?: string;
  description?: string;
}

// ========== State ==========
let currentEditingId: string | null = null;
let searchQuery = '';
let filterCategory = '';
let currentShopId: string | null = null;
let currentShopName: string | null = null;

// ========== Elements ==========
const productsList = document.getElementById('productsList') as HTMLDivElement;
const productModal = document.getElementById('productModal') as HTMLDialogElement;
const viewModal = document.getElementById('viewModal') as HTMLDialogElement;
const productForm = document.getElementById('productForm') as HTMLFormElement;
const modalTitle = document.getElementById('modalTitle') as HTMLHeadingElement;
const viewContent = document.getElementById('viewContent') as HTMLDivElement;
const searchInput = document.getElementById('searchProducts') as HTMLInputElement;
const filterSelect = document.getElementById('filterCategory') as HTMLSelectElement;

// ========== Toast ==========
const showToast = (message: string): void => {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.innerHTML = `<div class="toast-msg">${message}</div>`;
  setTimeout(() => { toast.innerHTML = ''; }, 2500);
};

// ========== Validation ==========
const clearErrors = (): void => {
  document.querySelectorAll('.error-message').forEach(el => {
    el.textContent = '';
  });
  document.querySelectorAll('.error').forEach(el => {
    el.classList.remove('error');
  });
};

const showError = (fieldId: string, message: string): void => {
  const field = document.getElementById(fieldId);
  const errorSpan = field?.parentElement?.querySelector('.error-message');
  if (field) field.classList.add('error');
  if (errorSpan) errorSpan.textContent = message;
};

const validateForm = (): boolean => {
  clearErrors();
  let isValid = true;

  // קטגוריה
  const category = (document.getElementById('productCategory') as HTMLSelectElement).value;
  if (!category) {
    showError('productCategory', 'יש לבחור קטגוריה');
    isValid = false;
  }

  // שם מוצר
  const name = (document.getElementById('productName') as HTMLInputElement).value.trim();
  if (!name) {
    showError('productName', 'שם מוצר הוא שדה חובה');
    isValid = false;
  }

  // מחיר מוזל
  const price = parseFloat((document.getElementById('productDiscountPrice') as HTMLInputElement).value);
  if (isNaN(price) || price < 0) {
    showError('productDiscountPrice', 'מחיר מוזל חייב להיות מספר חיובי');
    isValid = false;
  }

  // מחיר רגיל
  const originalPrice = (document.getElementById('productPrice') as HTMLInputElement).value;
  if (originalPrice) {
    const origPrice = parseFloat(originalPrice);
    if (origPrice < price) {
      showError('productPrice', 'מחיר רגיל חייב להיות גדול או שווה למחיר מוזל');
      isValid = false;
    }
  }

  // תאריך תפוגה
  const expiry = (document.getElementById('productExpiry') as HTMLInputElement).value;
  if (!expiry) {
    showError('productExpiry', 'תאריך תפוגה הוא שדה חובה');
    isValid = false;
  } else {
    const expiryDate = new Date(expiry);
    if (expiryDate < new Date()) {
      showError('productExpiry', 'תאריך תפוגה חייב להיות בעתיד');
      isValid = false;
    }
  }

  // כמות
  const quantity = parseInt((document.getElementById('productQuantity') as HTMLInputElement).value);
  if (isNaN(quantity) || quantity < 0) {
    showError('productQuantity', 'כמות חייבת להיות מספר שלם חיובי');
    isValid = false;
  }

  return isValid;
};

// ========== Product Operations ==========
const getProducts = (): AdminProduct[] => {
  const state = loadState();
  if (!state) return [];
  
  const allProducts = state.products as AdminProduct[];
  
  // Filter by current shop if shopId is set
  if (currentShopId) {
    return allProducts.filter(p => {
      // Match by shopId (new products) or shopName/vendor (old products)
      return p.shopId === currentShopId || 
             p.shopName === currentShopId || 
             p.vendor === currentShopId;
    });
  }
  
  return allProducts;
};

const saveProduct = (product: AdminProduct): void => {
  const state = loadState();
  if (!state) return;

  if (currentEditingId) {
    // עריכה
    const index = state.products.findIndex(p => p.id === currentEditingId);
    if (index !== -1) {
      state.products[index] = { 
        ...state.products[index], 
        ...product,
        shopId: currentShopId || undefined,
        shopName: currentShopName || undefined
      };
      showToast('✅ המוצר עודכן בהצלחה');
    }
  } else {
    // הוספה
    const newProduct: AdminProduct = {
      ...product,
      id: `prod_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: Date.now(),
      shopId: currentShopId || undefined,
      shopName: currentShopName || undefined
    };
    state.products.push(newProduct);
    showToast('✅ המוצר נוסף בהצלחה');
  }

  saveState(state);
  renderProductsList();
  closeModal();
};

const deleteProduct = (id: string): void => {
  if (!confirm('האם אתה בטוח שברצונך למחוק מוצר זה?')) return;

  const state = loadState();
  if (!state) return;

  state.products = state.products.filter(p => p.id !== id);
  saveState(state);
  showToast('🗑️ המוצר נמחק');
  renderProductsList();
};

// ========== Modal Operations ==========
const openCreateModal = (): void => {
  currentEditingId = null;
  modalTitle.textContent = 'הוסף מוצר חדש';
  productForm.reset();
  clearErrors();
  
  // ברירת מחדל לתאריך תפוגה - מחר
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(20, 0, 0, 0);
  const expiryInput = document.getElementById('productExpiry') as HTMLInputElement;
  expiryInput.value = tomorrow.toISOString().slice(0, 16);

  productModal.showModal();
  trapFocus(productModal);
};

const openEditModal = (productId: string): void => {
  const products = getProducts();
  const product = products.find(p => p.id === productId);
  if (!product) return;

  currentEditingId = productId;
  modalTitle.textContent = 'ערוך מוצר';
  clearErrors();

  // מילוי השדות
  (document.getElementById('productCategory') as HTMLSelectElement).value = product.category || '';
  (document.getElementById('productName') as HTMLInputElement).value = product.name || '';
  (document.getElementById('productVendor') as HTMLInputElement).value = product.vendor || '';
  (document.getElementById('productPrice') as HTMLInputElement).value = product.originalPrice?.toString() || '';
  (document.getElementById('productDiscountPrice') as HTMLInputElement).value = product.price.toString();
  (document.getElementById('productQuantity') as HTMLInputElement).value = product.quantity.toString();
  
  const expiryDate = new Date(product.expiresAt);
  (document.getElementById('productExpiry') as HTMLInputElement).value = expiryDate.toISOString().slice(0, 16);
  
  (document.getElementById('productLocation') as HTMLInputElement).value = product.location || '';
  (document.getElementById('productHours') as HTMLInputElement).value = product.hours || '';
  (document.getElementById('productStorage') as HTMLSelectElement).value = product.storage || 'רגיל';
  (document.getElementById('productDescription') as HTMLTextAreaElement).value = product.description || '';

  productModal.showModal();
  trapFocus(productModal);
};

const openViewModal = (productId: string): void => {
  const products = getProducts();
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const expiryDate = new Date(product.expiresAt);
  const timeLeft = expiryDate.getTime() - Date.now();
  const hoursLeft = Math.floor(timeLeft / (1000 * 60 * 60));
  
  let expiryBadge = '';
  if (hoursLeft < 2) {
    expiryBadge = '<span class="expiry-badge urgent">⚠️ דחוף - יפוג בקרוב</span>';
  } else if (hoursLeft < 12) {
    expiryBadge = '<span class="expiry-badge warning">⏰ יפוג בעוד מספר שעות</span>';
  } else {
    expiryBadge = '<span class="expiry-badge ok">✓ תקין</span>';
  }

  viewContent.innerHTML = `
    <div class="view-row">
      <div class="view-row-label">קטגוריה</div>
      <div class="view-row-value">${product.category || '—'}</div>
    </div>
    <div class="view-row">
      <div class="view-row-label">שם מוצר</div>
      <div class="view-row-value"><strong>${product.name}</strong></div>
    </div>
    <div class="view-row">
      <div class="view-row-label">חנות</div>
      <div class="view-row-value">${product.vendor || '—'}</div>
    </div>
    <div class="view-row">
      <div class="view-row-label">מחיר</div>
      <div class="view-row-value">
        ${product.originalPrice ? `<s style="color:var(--muted)">${formatCurrency(product.originalPrice)}</s> ` : ''}
        <strong style="color:var(--accent);font-size:1.2rem">${formatCurrency(product.price)}</strong>
      </div>
    </div>
    <div class="view-row">
      <div class="view-row-label">כמות זמינה</div>
      <div class="view-row-value">${product.quantity}</div>
    </div>
    <div class="view-row">
      <div class="view-row-label">בר-אכילה עד</div>
      <div class="view-row-value">
        ${expiryDate.toLocaleDateString('he-IL', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
        ${expiryBadge}
      </div>
    </div>
    ${product.location ? `
      <div class="view-row">
        <div class="view-row-label">מיקום</div>
        <div class="view-row-value">${product.location}</div>
      </div>
    ` : ''}
    ${product.hours ? `
      <div class="view-row">
        <div class="view-row-label">שעות פתיחה</div>
        <div class="view-row-value">${product.hours}</div>
      </div>
    ` : ''}
    <div class="view-row">
      <div class="view-row-label">מצב אחסון</div>
      <div class="view-row-value">${product.storage || 'רגיל'}</div>
    </div>
    ${product.description ? `
      <div class="view-row">
        <div class="view-row-label">תיאור</div>
        <div class="view-row-value">${product.description}</div>
      </div>
    ` : ''}
  `;

  viewModal.showModal();
  trapFocus(viewModal);
};

const closeModal = (): void => {
  productModal.close();
  viewModal.close();
  productForm.reset();
  clearErrors();
  currentEditingId = null;
};

// ========== Focus Trap ==========
const trapFocus = (dialog: HTMLDialogElement): void => {
  const focusableElements = dialog.querySelectorAll<HTMLElement>(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];

  const handleTab = (e: KeyboardEvent): void => {
    if (e.key !== 'Tab') return;
    if (e.shiftKey) {
      if (document.activeElement === firstElement) {
        lastElement.focus();
        e.preventDefault();
      }
    } else {
      if (document.activeElement === lastElement) {
        firstElement.focus();
        e.preventDefault();
      }
    }
  };

  dialog.addEventListener('keydown', handleTab);
  firstElement?.focus();
};

// ========== Render ==========
const getExpiryBadge = (expiresAt: number): string => {
  const timeLeft = expiresAt - Date.now();
  const hoursLeft = Math.floor(timeLeft / (1000 * 60 * 60));
  
  if (hoursLeft < 0) return '<span class="expiry-badge urgent">פג תוקף</span>';
  if (hoursLeft < 2) return '<span class="expiry-badge urgent">⚠️ יפוג בקרוב</span>';
  if (hoursLeft < 12) return '<span class="expiry-badge warning">⏰ עוד מספר שעות</span>';
  return '<span class="expiry-badge ok">✓ תקין</span>';
};

const renderProductsList = (): void => {
  let products = getProducts();
  
  // מחיקת מוצרים שפג תוקפם
  const now = Date.now();
  const expiredProducts = products.filter(p => p.expiresAt <= now);
  
  if (expiredProducts.length > 0) {
    // מחיקת המוצרים שפג תוקפם מה-state
    withState(s => {
      s.products = s.products.filter(p => p.expiresAt > now);
      s.history.push({
        id: uid(),
        type: 'product_delete',
        message: `נמחקו ${expiredProducts.length} מוצרים שפג תוקפם`,
        time: now
      });
    });
    
    // עדכון רשימת המוצרים לאחר המחיקה
    products = getProducts();
  }

  // סינון
  if (searchQuery) {
    const query = searchQuery.toLowerCase();
    products = products.filter(p => 
      p.name.toLowerCase().includes(query) ||
      p.vendor?.toLowerCase().includes(query) ||
      p.category?.toLowerCase().includes(query)
    );
  }

  if (filterCategory) {
    products = products.filter(p => p.category === filterCategory);
  }

  if (products.length === 0) {
    productsList.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <path d="M12 6v6l4 2"/>
        </svg>
        <p>אין מוצרים להצגה</p>
        <p style="font-size:.9rem">לחץ על "הוסף מוצר חדש" כדי להתחיל</p>
      </div>
    `;
    return;
  }

  productsList.innerHTML = products.map(product => `
    <div class="product-item" data-id="${product.id}">
      <div class="product-item-info">
        <div class="product-item-name">${product.name}</div>
        <div class="product-item-meta">
          ${product.category || ''} • ${product.vendor || 'ללא חנות'} • כמות: ${product.quantity}
        </div>
        <div class="product-item-price">
          ${product.originalPrice ? `<s style="font-size:.85rem;color:var(--muted)">${formatCurrency(product.originalPrice)}</s> ` : ''}
          ${formatCurrency(product.price)}
        </div>
        <div style="margin-top:.25rem">
          ${getExpiryBadge(product.expiresAt)}
        </div>
      </div>
      <div class="product-item-actions">
        <button class="btn-edit" data-id="${product.id}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
          ערוך
        </button>
        <button class="btn-view" data-id="${product.id}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
          צפה
        </button>
        <button class="btn-delete" data-id="${product.id}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
          </svg>
          מחק
        </button>
      </div>
    </div>
  `).join('');

  // Event listeners לכפתורים
  document.querySelectorAll('.btn-edit').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = (e.currentTarget as HTMLElement).getAttribute('data-id');
      if (id) openEditModal(id);
    });
  });

  document.querySelectorAll('.btn-view').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = (e.currentTarget as HTMLElement).getAttribute('data-id');
      if (id) openViewModal(id);
    });
  });

  document.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = (e.currentTarget as HTMLElement).getAttribute('data-id');
      if (id) deleteProduct(id);
    });
  });
};

// ========== Event Listeners ==========
const initEventListeners = (): void => {
  // כפתור התנתקות - מנקה נתוני התחברות ומפנה לעמוד הבית
  document.getElementById('adminLogout')?.addEventListener('click', () => {
    if (confirm('האם אתה בטוח שברצונך להתנתק?')) {
      // ניקוי מלא של נתוני התחברות מנהל
      try {
        const stateKey = 'food_rescue_state_v1';
        const raw = localStorage.getItem(stateKey);
        if (raw) {
          const state = JSON.parse(raw);
          // מחיקת כל נתוני התחברות של מנהל
          state.adminSession = null;
          // שמירה חזרה
          localStorage.setItem(stateKey, JSON.stringify(state));
        }
        
        // מחיקת כל מפתחות נוספים שקשורים למנהל (אם יש)
        localStorage.removeItem('isAdmin');
        localStorage.removeItem('loggedInUser');
        localStorage.removeItem('adminToken');
        
        // מחיקת נתוני החנות הנוכחית
        localStorage.removeItem('currentAdminEmail');
        localStorage.removeItem('currentShopId');
        localStorage.removeItem('currentShopName');
      } catch (err) {
        console.error('Error during logout:', err);
      }
      
      showToast('✅ התנתקת בהצלחה');
      setTimeout(() => {
        // הפניה לעמוד הבית כמשתמש רגיל (לא מחובר)
        window.location.href = './home.html';
      }, 1000);
    }
  });

  // כפתור הוסף מוצר חדש
  document.getElementById('adminAddNew')?.addEventListener('click', openCreateModal);

  // סגירת מודלים - handled by dialogClose.ts
  document.getElementById('closeModal')?.addEventListener('click', closeModal);
  document.getElementById('closeViewModal')?.addEventListener('click', closeModal);

  // Esc לסגירה
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
    }
  });

  // Ctrl+N להוספת מוצר
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'n') {
      e.preventDefault();
      openCreateModal();
    }
  });

  // טופס
  productForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const formData = new FormData(productForm);
    const product: Partial<AdminProduct> = {
      category: formData.get('category') as string,
      name: formData.get('name') as string,
      vendor: formData.get('vendor') as string || 'חנות',
      price: parseFloat(formData.get('price') as string),
      originalPrice: formData.get('originalPrice') ? parseFloat(formData.get('originalPrice') as string) : undefined,
      quantity: parseInt(formData.get('quantity') as string) || 1,
      expiresAt: new Date(formData.get('expiresAt') as string).getTime(),
      location: formData.get('location') as string || 'תל אביב',
      hours: formData.get('hours') as string,
      storage: formData.get('storage') as string,
      description: formData.get('description') as string
    };

    saveProduct(product as AdminProduct);
  });

  // חיפוש וסינון
  searchInput?.addEventListener('input', (e) => {
    searchQuery = (e.target as HTMLInputElement).value;
    renderProductsList();
  });

  filterSelect?.addEventListener('change', (e) => {
    filterCategory = (e.target as HTMLSelectElement).value;
    renderProductsList();
  });

  // סגירת מודל בלחיצה על backdrop
  productModal?.addEventListener('click', (e) => {
    if (e.target === productModal) closeModal();
  });

  viewModal?.addEventListener('click', (e) => {
    if (e.target === viewModal) closeModal();
  });
};

// ========== Admin Session Check ==========
const checkAdminSession = (): boolean => {
  const email = localStorage.getItem('currentAdminEmail');
  const shopId = localStorage.getItem('currentShopId');
  const shopName = localStorage.getItem('currentShopName');

  if (!email || !shopId || !shopName) {
    // Not logged in - redirect to login page
    window.location.href = './admin-login.html';
    return false;
  }

  // Set current shop context
  currentShopId = shopId;
  currentShopName = shopName;

  // Update header to show current shop
  const headerElement = document.querySelector('.admin-logo');
  if (headerElement) {
    headerElement.textContent = `🍽️ SAVEFOOD - ${shopName}`;
  }

  return true;
};

// ========== Init ==========
const initAdmin = (): void => {
  if (!checkAdminSession()) return;
  
  initEventListeners();
  renderProductsList();
};

initAdmin();
