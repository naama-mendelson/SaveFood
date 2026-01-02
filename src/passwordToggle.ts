// Password Toggle Functionality
// פונקציה כללית להצגה/הסתרה של סיסמאות בכל האתר

// Set לעקוב אחרי כפתורים שכבר אותחלו
const initializedButtons = new WeakSet<HTMLButtonElement>();

const initPasswordToggles = (): void => {
  // מצא את כל כפתורי הצגת סיסמה
  const toggleButtons = document.querySelectorAll<HTMLButtonElement>('.password-toggle');
  
  toggleButtons.forEach(button => {
    // דלג על כפתורים שכבר אותחלו
    if (initializedButtons.has(button)) return;
    
    // סמן את הכפתור כמאותחל
    initializedButtons.add(button);
    
    button.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      // קבל את ה-ID של שדה הסיסמה
      const passwordInputId = button.getAttribute('data-toggle-password');
      if (!passwordInputId) return;
      
      const passwordInput = document.getElementById(passwordInputId) as HTMLInputElement;
      if (!passwordInput) return;
      
      // קבל את האייקונים
      const eyeOpen = button.querySelector('.eye-open') as SVGElement;
      const eyeClosed = button.querySelector('.eye-closed') as SVGElement;
      
      if (!eyeOpen || !eyeClosed) return;
      
      // החלף בין password ל-text
      if (passwordInput.type === 'password') {
        // הצג סיסמה
        passwordInput.type = 'text';
        eyeOpen.style.display = 'none';
        eyeClosed.style.display = 'block';
        button.setAttribute('aria-label', 'הסתר סיסמה');
      } else {
        // הסתר סיסמה
        passwordInput.type = 'password';
        eyeOpen.style.display = 'block';
        eyeClosed.style.display = 'none';
        button.setAttribute('aria-label', 'הצג סיסמה');
      }
    });
  });
};

// הפעל בטעינת הדף
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPasswordToggles);
} else {
  initPasswordToggles();
}

// הפעל מחדש אם נוספו אלמנטים דינמית (למשל, מודלים)
let observerTimeout: number | null = null;
const observer = new MutationObserver(() => {
  // דחה את האתחול כדי למנוע קריאות מרובות
  if (observerTimeout) clearTimeout(observerTimeout);
  observerTimeout = window.setTimeout(() => {
    initPasswordToggles();
    observerTimeout = null;
  }, 200);
});

// התחל להקשיב לשינויים ב-DOM
observer.observe(document.body, {
  childList: true,
  subtree: true
});

export { initPasswordToggles };
