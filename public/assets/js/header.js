// Renders a unified header across all pages to avoid duplication
const renderHeader = () => {
    const container = document.querySelector('.site-header');
    if (!container)
        return;
    // Show cart button only on pages that actually include the cart dialog (index.html)
    const isProductsPage = Boolean(document.getElementById('cartDialog'));
    container.innerHTML = `
    <div id="site-title">
      <a href="./home.html" class="logo-link" aria-label="SAVEFOOD - עמוד הבית">
        <img src="./logo.png" alt="SAVEFOOD Logo" class="site-logo" />
        <span class="site-name">SAVEFOOD</span>
      </a>
    </div>
    <input id="navToggle" class="nav-toggle" type="checkbox" aria-label="פתח/סגור תפריט" />
    <label class="hamburger" for="navToggle" aria-label="תפריט"></label>
    <nav aria-label="ניווט ראשי">
      <a href="./home.html">בית</a>
      <a href="./index.html">חנות</a>
      <a href="./blog.html">🌿 בלוג</a>
      <a href="./personal.html" id="personalLink">האזור האישי</a>
      <a href="./donate.html">תרום</a>
      <a href="./about.html">אודות</a>
      <a href="./contact.html">צור קשר</a>
    </nav>
    <div class="header-actions" aria-label="פעולות משתמש">
      ${isProductsPage ? '<button id="cartButton" aria-label="עגלת קניות"><span class="cart-icon">🛒</span><span id="cartCount" class="counter" hidden>0</span></button>' : ''}
      <button id="customerLoginButton">התחברות/הרשמה</button>
      <button id="customerLogout" hidden>יציאה</button>
    </div>
  `;
    // Ensure customer login dialog exists on pages that don't define it (so login works everywhere)
    if (!document.getElementById('customerLoginDialog')) {
        const dlg = document.createElement('dialog');
        dlg.id = 'customerLoginDialog';
        dlg.setAttribute('aria-labelledby', 'custLoginTitle');
        dlg.className = 'auth-dialog';
        dlg.innerHTML = `
      <div class="auth-dialog-content">
        <button type="button" class="auth-close-btn" aria-label="סגור" onclick="this.closest('dialog').close()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
        
        <div class="auth-header">
          <div class="auth-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </div>
          <h2 id="custLoginTitle">ברוכים הבאים ל-SAVEFOOD</h2>
          <p class="auth-subtitle">התחבר או הירשם כדי להמשיך</p>
        </div>

        <div class="auth-tabs">
          <button type="button" class="auth-tab active" data-tab="login">התחברות</button>
          <button type="button" class="auth-tab" data-tab="register">הרשמה</button>
        </div>

        <div class="auth-forms">
          <form id="customerLoginForm" class="auth-form active" novalidate>
            <div class="auth-input-group">
              <label for="custEmail">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                  <polyline points="22,6 12,13 2,6"></polyline>
                </svg>
                אימייל
              </label>
              <input id="custEmail" name="email" type="email" required inputmode="email" placeholder="your@email.com" />
            </div>

            <div class="auth-input-group">
              <label for="custPassword">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
                סיסמה
              </label>
              <div class="password-wrapper">
                <input id="custPassword" name="password" type="password" required placeholder="••••••••" />
                <button type="button" class="password-toggle" aria-label="הצג/הסתר סיסמה" data-toggle-password="custPassword">
                  <svg class="eye-open" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>
                  <svg class="eye-closed" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:none">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                    <line x1="1" y1="1" x2="23" y2="23"/>
                  </svg>
                </button>
              </div>
            </div>

            <p id="customerLoginError" class="error" role="alert" hidden></p>
            
            <button type="submit" class="auth-submit-btn">
              <span>התחבר</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </button>
          </form>

          <form id="customerRegisterForm" class="auth-form" novalidate>
            <div class="auth-input-group">
              <label for="regName">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
                שם מלא
              </label>
              <input id="regName" name="name" type="text" required placeholder="שם פרטי ומשפחה" />
            </div>

            <div class="auth-input-group">
              <label for="regEmail">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                  <polyline points="22,6 12,13 2,6"></polyline>
                </svg>
                אימייל
              </label>
              <input id="regEmail" name="email" type="email" required inputmode="email" placeholder="your@email.com" />
            </div>

            <div class="auth-input-group">
              <label for="regPassword">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
                סיסמה
              </label>
              <div class="password-wrapper">
                <input id="regPassword" name="password" type="password" required placeholder="לפחות 6 תווים" />
                <button type="button" class="password-toggle" aria-label="הצג/הסתר סיסמה" data-toggle-password="regPassword">
                  <svg class="eye-open" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>
                  <svg class="eye-closed" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:none">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                    <line x1="1" y1="1" x2="23" y2="23"/>
                  </svg>
                </button>
              </div>
            </div>

            <div class="auth-input-group">
              <label for="regPasswordConfirm">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                אימות סיסמה
              </label>
              <div class="password-wrapper">
                <input id="regPasswordConfirm" name="passwordConfirm" type="password" required placeholder="הזן שוב את הסיסמה" />
                <button type="button" class="password-toggle" aria-label="הצג/הסתר סיסמה" data-toggle-password="regPasswordConfirm">
                  <svg class="eye-open" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>
                  <svg class="eye-closed" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:none">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                    <line x1="1" y1="1" x2="23" y2="23"/>
                  </svg>
                </button>
              </div>
            </div>

            <p id="customerRegisterError" class="error" role="alert" hidden></p>
            
            <button type="submit" class="auth-submit-btn">
              <span>הירשם</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </button>
          </form>
        </div>

        <div class="auth-footer">
          <p>בהתחברות או הרשמה, את/ה מסכימ/ה ל<a href="./terms.html" target="_blank">תנאי השימוש</a> ול<a href="./privacy.html" target="_blank">מדיניות הפרטיות</a></p>
        </div>
      </div>
    `;
        document.body.appendChild(dlg);
        // Setup tab switching
        const tabs = dlg.querySelectorAll('.auth-tab');
        const forms = dlg.querySelectorAll('.auth-form');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const targetTab = tab.getAttribute('data-tab');
                tabs.forEach(t => t.classList.remove('active'));
                forms.forEach(f => f.classList.remove('active'));
                tab.classList.add('active');
                if (targetTab === 'login') {
                    document.getElementById('customerLoginForm')?.classList.add('active');
                }
                else {
                    document.getElementById('customerRegisterForm')?.classList.add('active');
                }
            });
        });
    }
};
renderHeader();
// הוספת event listeners לכפתורי התחברות/התנתקות
const setupAuthButtons = () => {
    const loginBtn = document.getElementById('customerLoginButton');
    const logoutBtn = document.getElementById('customerLogout');
    const loginDialog = document.getElementById('customerLoginDialog');
    // כפתור התחברות
    loginBtn?.addEventListener('click', () => {
        if (loginDialog) {
            loginDialog.showModal();
        }
    });
    // כפתור התנתקות
    logoutBtn?.addEventListener('click', () => {
        // ניקוי session
        try {
            const stateKey = 'food_rescue_state_v1';
            const raw = localStorage.getItem(stateKey);
            if (raw) {
                const state = JSON.parse(raw);
                state.customerSession = null;
                localStorage.setItem(stateKey, JSON.stringify(state));
            }
        }
        catch { }
        // הודעה והפניה
        const toast = document.getElementById('toast');
        if (toast) {
            toast.innerHTML = '<div class="toast-msg">✅ התנתקת בהצלחה!</div>';
            setTimeout(() => { if (toast)
                toast.innerHTML = ''; }, 2500);
        }
        // רענון העמוד או הפניה לחנות
        setTimeout(() => {
            window.location.href = './index.html';
        }, 1000);
    });
};
setupAuthButtons();
// עדכון תצוגת כפתורים לפי סטטוס התחברות
const updateAuthUI = () => {
    try {
        const stateKey = 'food_rescue_state_v1';
        const raw = localStorage.getItem(stateKey);
        const isLoggedIn = raw ? JSON.parse(raw).customerSession : null;
        const loginBtn = document.getElementById('customerLoginButton');
        const logoutBtn = document.getElementById('customerLogout');
        const personalLink = document.getElementById('personalLink');
        if (loginBtn)
            loginBtn.hidden = !!isLoggedIn;
        if (logoutBtn)
            logoutBtn.hidden = !isLoggedIn;
        // הגבלת גישה לאזור אישי
        if (personalLink) {
            if (!isLoggedIn) {
                personalLink.style.pointerEvents = 'none';
                personalLink.style.opacity = '0.5';
                personalLink.title = 'יש להתחבר כדי לגשת לאזור האישי';
            }
            else {
                personalLink.style.pointerEvents = '';
                personalLink.style.opacity = '';
                personalLink.title = '';
            }
        }
    }
    catch { }
};
// חשיפת הפונקציה כ-global כדי שניתן יהיה לקרוא לה מ-client.ts
window.updateAuthUI = updateAuthUI;
updateAuthUI();
// שליחת אירוע שה-header מוכן
window.dispatchEvent(new Event('headerReady'));
export {};
