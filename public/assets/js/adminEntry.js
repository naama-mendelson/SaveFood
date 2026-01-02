"use strict";
// Home-only admin entry with password modal
const ADMIN_PASSWORD = 'admin123'; // TODO: change as needed
const ensureDialog = () => {
    let dlg = document.getElementById('adminPwdDialog');
    if (!dlg) {
        dlg = document.createElement('dialog');
        dlg.id = 'adminPwdDialog';
        dlg.setAttribute('aria-labelledby', 'adminPwdTitle');
        dlg.innerHTML = `
      <div class="modal-card">
        <h2 id="adminPwdTitle">כניסת מנהל</h2>
        <form id="adminPwdForm" class="form-grid" novalidate>
          <label for="adminPwdInput">סיסמה</label>
          <div class="password-wrapper">
            <input id="adminPwdInput" name="password" type="password" required />
            <button type="button" class="password-toggle" aria-label="הצג/הסתר סיסמה" data-toggle-password="adminPwdInput">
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
          <button type="submit" class="primary">כניסה</button>
          <p id="adminPwdError" class="error" role="alert" hidden></p>
        </form>
      </div>`;
        document.body.appendChild(dlg);
    }
    return dlg;
};
const mountAdminButton = () => {
    // Only on home page
    const isHome = location.pathname.endsWith('/home.html') || /\/(index\.html)?$/.test(location.pathname);
    if (!isHome)
        return;
    if (document.getElementById('adminEntryBtn'))
        return;
    const btn = document.createElement('button');
    btn.id = 'adminEntryBtn';
    btn.setAttribute('aria-label', 'כניסת מנהל');
    btn.textContent = '⚙️';
    document.body.appendChild(btn);
    btn.addEventListener('click', () => {
        const dlg = ensureDialog();
        document.getElementById('adminPwdError')?.setAttribute('hidden', '');
        document.getElementById('adminPwdInput')?.focus();
        const form = document.getElementById('adminPwdForm');
        if (form && !form._wired) {
            form._wired = 1;
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const data = new FormData(form);
                const pwd = String(data.get('password') || '');
                const err = document.getElementById('adminPwdError');
                if (pwd === ADMIN_PASSWORD) {
                    dlg.close();
                    window.location.href = './admin-login.html';
                }
                else {
                    if (err) {
                        err.hidden = false;
                        err.textContent = 'סיסמה שגויה';
                    }
                }
            });
        }
        dlg.showModal();
    });
};
mountAdminButton();
