import { withState } from './storage.js';
import { emailRegex, nameRegex } from './validators.js';
import { createTimeout, now, uid, sanitizeText } from './utils.js';

const toastEl = document.getElementById('toast') as HTMLDivElement | null;
let clearToast: (() => void) | null = null;
const showToast = (msg: string): void => {
  if (!toastEl) return;
  toastEl.innerHTML = `<div class="toast-msg" role="status">${msg}</div>`;
  if (clearToast) clearToast();
  clearToast = createTimeout(2500, () => { if (toastEl) toastEl.innerHTML = ''; });
};

const form = document.getElementById('contactForm') as HTMLFormElement | null;
const errorEl = document.getElementById('contactError') as HTMLParagraphElement | null;

const handleSubmit = (e: SubmitEvent): void => {
  e.preventDefault();
  const data = new FormData(e.target as HTMLFormElement);
  const name = String(data.get('name') || '');
  const email = String(data.get('email') || '');
  const message = String(data.get('message') || '').trim();
  if (!nameRegex.test(name) || !emailRegex.test(email) || message.length < 5) {
    if (errorEl) { errorEl.hidden = false; errorEl.textContent = 'אנא מלאי פרטים תקינים'; }
    return;
  }
  if (errorEl) errorEl.hidden = true;

  const safeName = sanitizeText(name);
  const safeMsg = sanitizeText(message);
  const safeEmail = sanitizeText(email);
  withState(s => {
    s.history.push({ id: uid(), type: 'contact', message: `Contact from ${safeName} <${safeEmail}>: ${safeMsg.slice(0,60)}`, time: now() });
  });
  (e.target as HTMLFormElement).reset();
  showToast('הודעתך נשלחה');
};

const init = (): void => {
  form?.addEventListener('submit', handleSubmit);
  window.addEventListener('beforeunload', () => { if (clearToast) clearToast(); });
};

init();
