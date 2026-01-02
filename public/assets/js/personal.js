import { loadState } from './storage.js';
import { formatCurrency } from './utils.js';
const loginSection = document.getElementById('loginSection');
const profileSection = document.getElementById('profileSection');
const ordersSection = document.getElementById('ordersSection');
const ordersEmpty = document.getElementById('ordersEmpty');
const ordersList = document.getElementById('ordersList');
const profileDiv = document.getElementById('profile');
const showToast = (msg) => {
    const toast = document.getElementById('toast');
    if (!toast)
        return;
    toast.innerHTML = `<div class="toast-msg" role="status">${msg}</div>`;
    setTimeout(() => { if (toast)
        toast.innerHTML = ''; }, 2500);
};
const renderOrders = (s) => {
    if (!ordersSection || !ordersList || !ordersEmpty)
        return;
    const userId = s.customerSession?.userId;
    if (!userId)
        return;
    // סינון הזמנות של המשתמש המחובר
    const userOrders = s.orders.filter(order => order.userId === userId);
    if (userOrders.length === 0) {
        ordersEmpty.hidden = false;
        ordersList.innerHTML = '';
        return;
    }
    ordersEmpty.hidden = true;
    // יצירת כרטיסים של הזמנות
    let html = '';
    userOrders.sort((a, b) => b.createdAt - a.createdAt).forEach(order => {
        const date = new Date(order.createdAt).toLocaleDateString('he-IL', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        // רשימת המוצרים בהזמנה
        const productsListHtml = order.items.map(item => {
            const product = s.products.find(p => p.id === item.productId);
            const productName = product?.name || 'מוצר לא זמין';
            return `<li>${productName} × ${item.quantity}</li>`;
        }).join('');
        const statusText = order.status === 'placed' ? '✅ בוצעה' :
            order.status === 'collected' ? '📦 נאספה' : '❌ בוטלה';
        html += `
      <div class="card" style="padding:1rem;background:var(--card-bg);border:1px solid var(--border);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.75rem;">
          <div>
            <strong>הזמנה מתאריך:</strong> ${date}
          </div>
          <div style="font-size:1.1rem;">
            ${statusText}
          </div>
        </div>
        <div style="margin-bottom:0.5rem;">
          <strong>מוצרים שהוזמנו:</strong>
          <ul style="margin:0.25rem 0 0 1.5rem;padding:0;">
            ${productsListHtml}
          </ul>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:0.5rem;border-top:1px solid var(--border);">
          <strong>סה"כ:</strong>
          <strong style="font-size:1.2rem;color:var(--primary);">${formatCurrency(order.total)}</strong>
        </div>
      </div>
    `;
    });
    ordersList.innerHTML = html;
};
const renderProfile = (s) => {
    if (!profileDiv)
        return;
    const userId = s.customerSession?.userId;
    if (!userId)
        return;
    const user = s.users.find(u => u.id === userId);
    if (!user)
        return;
    const joinDate = new Date(user.createdAt).toLocaleDateString('he-IL', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    const ordersCount = s.orders.filter(o => o.userId === userId).length;
    profileDiv.innerHTML = `
    <div style="display:grid;gap:0.5rem;">
      <div><strong>אימייל:</strong> ${user.email}</div>
      <div><strong>תאריך הצטרפות:</strong> ${joinDate}</div>
      <div><strong>מספר הזמנות:</strong> ${ordersCount}</div>
    </div>
  `;
};
const init = () => {
    const s = loadState();
    if (!s || !s.customerSession) {
        // לא מחובר - הצג הודעה והפנה לחנות
        if (loginSection)
            loginSection.hidden = true;
        if (profileSection)
            profileSection.hidden = true;
        if (ordersSection)
            ordersSection.hidden = true;
        // הצגת הודעה והפניה
        const main = document.querySelector('main');
        if (main) {
            main.innerHTML = `
        <div class="card" style="text-align:center;padding:2rem;">
          <h2>🔒 גישה מוגבלת</h2>
          <p style="margin:1rem 0;font-size:1.1rem;">יש להתחבר כדי לצפות באזור האישי</p>
          <div style="display:flex;gap:1rem;justify-content:center;margin-top:1.5rem;">
            <button id="loginNowBtn" class="primary">התחבר/י עכשיו</button>
            <a href="./index.html" class="btn">חזרה לחנות</a>
          </div>
        </div>
      `;
            // כפתור התחברות
            document.getElementById('loginNowBtn')?.addEventListener('click', () => {
                const loginDialog = document.getElementById('customerLoginDialog');
                if (loginDialog) {
                    loginDialog.showModal();
                }
                else {
                    window.location.href = './index.html';
                }
            });
        }
        return;
    }
    // מחובר - הצג פרופיל והזמנות
    if (loginSection)
        loginSection.hidden = true;
    if (profileSection)
        profileSection.hidden = false;
    if (ordersSection)
        ordersSection.hidden = false;
    renderProfile(s);
    renderOrders(s);
    // כפתור יציאה
    document.getElementById('logoutBtn')?.addEventListener('click', () => {
        localStorage.removeItem('food_rescue_state_v1');
        showToast('התנתקת בהצלחה');
        setTimeout(() => {
            window.location.href = './index.html';
        }, 1000);
    });
};
init();
