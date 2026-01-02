"use strict";
// Inject cart button only on the products page (index.html)
const mountCartButton = () => {
    const hasCartDialog = document.getElementById('cartDialog');
    if (!hasCartDialog)
        return; // only on index.html
    const actions = document.querySelector('.site-header .header-actions');
    if (!actions)
        return;
    if (document.getElementById('cartButton'))
        return;
    const btn = document.createElement('button');
    btn.id = 'cartButton';
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-controls', 'cartDialog');
    btn.innerHTML = '🛒 עגלה (<span id="cartCount">0</span>)';
    // הוספת event listener לפתיחת העגלה
    btn.addEventListener('click', () => {
        hasCartDialog.showModal();
        // עדכון ה-UI של העגלה כשפותחים אותה
        window.dispatchEvent(new CustomEvent('updateCart'));
    });
    actions.appendChild(btn);
    // עדכון מספר העגלה אחרי יצירת הכפתור
    // שליחת אירוע מותאם אישית כדי ליידע את client.ts
    window.dispatchEvent(new CustomEvent('cartButtonMounted'));
};
mountCartButton();
