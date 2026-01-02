import { withState, loadState } from './storage.js';
import type { AppState } from './models.js';
import { createTimeout, now, uid } from './utils.js';
import { nameRegex, cardNumberRegex, cardExpiryRegex, cardCvvRegex } from './validators.js';

const toastEl = document.getElementById('toast') as HTMLDivElement | null;
let clearToast: (() => void) | null = null;
const showToast = (msg: string): void => {
  if (!toastEl) return;
  toastEl.innerHTML = `<div class="toast-msg" role="status">${msg}</div>`;
  if (clearToast) clearToast();
  clearToast = createTimeout(2500, () => { if (toastEl) toastEl.innerHTML = ''; });
};

const donateForm = document.getElementById('donateForm') as HTMLFormElement | null;
const donateError = document.getElementById('donateError') as HTMLParagraphElement | null;

const handleDonate = (e: SubmitEvent): void => {
  e.preventDefault();
  const s = loadState();
  if (!s) return;
  const data = new FormData(e.target as HTMLFormElement);
  const amount = Number(data.get('amount') || 0);
  const target = String(data.get('target') || '');
  const note = String(data.get('note') || '').trim();
  const cardName = String(data.get('cardName') || '');
  const cardNumber = String(data.get('cardNumber') || '').replace(/\s|-/g, '');
  const cardExpiry = String(data.get('cardExpiry') || '');
  const cardCvv = String(data.get('cardCvv') || '');
  const amountValid = Number.isFinite(amount) && amount >= 5;
  const basicValid = amountValid && Boolean(target);
  const ccValid = nameRegex.test(cardName) && cardNumberRegex.test(cardNumber) && cardExpiryRegex.test(cardExpiry) && cardCvvRegex.test(cardCvv);
  if (!basicValid || !ccValid) {
    if (donateError) {
      donateError.hidden = false;
      donateError.textContent = !basicValid ? 'אנא מלאי סכום תקין ויעד תרומה' : 'פרטי אשראי אינם תקינים';
    }
    return;
  }
  if (donateError) donateError.hidden = true;
  withState(st => {
    st.history.push({ id: uid(), type: 'donate', message: `Donation ${amount} to ${target}${note ? ' ('+note+')' : ''}` , time: now() });
  });
  (e.target as HTMLFormElement).reset();
  showToast('תודה! התרומה התקבלה');
  (document.getElementById('donateSuccessDialog') as HTMLDialogElement | null)?.showModal();
};

const init = (): void => {
  donateForm?.addEventListener('submit', handleDonate);
  window.addEventListener('beforeunload', () => { if (clearToast) clearToast(); });
};

init();
