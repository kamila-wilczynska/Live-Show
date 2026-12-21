// Demo only: fake login, fake purchase storage and a mock payment. No real services are called.
const config = {
  price: 2, // GBP per ticket
  maxPerUser: 2,
};

const params = new URLSearchParams(location.search);
const salesOpen = params.get('sales') !== 'closed';
const user = params.get('user') === 'anon' ? null : { email: 'alex@example.com' };

const STORAGE_KEY = 'demo_tickets_purchased';

// Storage can be blocked, so every access is wrapped
const hasPurchased = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
};
const savePurchased = (value) => {
  try {
    if (value) localStorage.setItem(STORAGE_KEY, 'true');
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore: the demo still works for this page view
  }
};

// Validation rules
const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}' .\u2019-]*$/u; // letters, spaces, hyphens, apostrophes
const TEXT_BLOCKED = /[<>]|^=|^\+(?![\s\d(])/; // HTML tags and spreadsheet formulas
const NAME_ERROR = 'Please enter names using letters only (spaces, hyphens and apostrophes are allowed).';
const TEXT_ERROR = 'Some answers contain characters that are not allowed (< or >, or = / + at the start).';

const $ = (id) => document.getElementById(id);
const bookBtn = $('book-btn');
const bookMsg = $('book-msg');
const modal = $('booking-modal');
const form = $('guest-form');
const payStep = $('pay-step');
const nextBtn = $('next');
const changeBtn = $('change');
const warning = $('warning');

let qty = 1;
let formOpen = false; // guest form (step 2) is visible
let detailsSaved = false; // details validated (step 3)

// ── Page button states ──
const lockBookButton = (text, message = '') => {
  bookBtn.disabled = true;
  bookBtn.removeAttribute('aria-haspopup');
  bookBtn.textContent = text;
  bookMsg.textContent = message;
};

const initBookButton = () => {
  if (!salesOpen) {
    lockBookButton('Sold out', 'Tickets for this event are no longer available. Thank you for your interest!');
  } else if (user && hasPurchased()) {
    lockBookButton('Tickets already purchased');
  }
};

// ── Modal steps ──
const render = () => {
  $('qty').textContent = qty;
  $('total').textContent = `£${(qty * config.price).toFixed(2)}`;
  $('price-hint').textContent = `£${config.price} per ticket · maximum ${config.maxPerUser} tickets per person`;

  // Quantity is locked while the form is open, so guests always match the tickets
  $('minus').disabled = formOpen || qty === 1;
  $('plus').disabled = formOpen || qty === config.maxPerUser;

  nextBtn.hidden = formOpen;
  changeBtn.hidden = !formOpen;
  form.hidden = !formOpen || detailsSaved;
  payStep.hidden = !detailsSaved;

  const guest2 = $('guest2');
  guest2.hidden = qty < 2;
  guest2.querySelectorAll('input').forEach((input) => (input.disabled = qty < 2));
};

const openModal = () => {
  if (!user) {
    // Real sites would open their login dialog here
    bookMsg.textContent = 'Please log in to book tickets (demo: use ?user=member).';
    return;
  }
  bookMsg.textContent = '';
  $('email').value = user.email;
  render();
  modal.hidden = false;
  modal.querySelector('.modal-close').focus();
};

const closeModal = () => {
  modal.hidden = true;
  bookBtn.focus();
};

// ── Validation ──
// Returns { message, fields } where fields are the inputs to highlight
const validate = () => {
  const inputs = [...form.querySelectorAll('fieldset:not([hidden]) input')];
  inputs.forEach((input) => input.removeAttribute('aria-invalid'));

  const bad = [];
  let message = '';

  inputs.forEach((input) => {
    const value = input.value.trim();
    const isName = /^(first|last)Name/.test(input.name);
    let error = '';

    if (!value) error = 'Please fill in all fields.';
    else if (isName && !NAME_PATTERN.test(value)) error = NAME_ERROR;
    else if (!isName && TEXT_BLOCKED.test(value)) error = TEXT_ERROR;

    if (error) {
      bad.push(input);
      message ||= error;
    }
  });

  return { message, fields: bad };
};

// ── Events ──
bookBtn.addEventListener('click', openModal);
modal.querySelector('.modal-close').addEventListener('click', closeModal);

// Click on the dark background closes the modal
modal.addEventListener('click', (event) => {
  if (event.target === modal) closeModal();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !modal.hidden) closeModal();
});

$('minus').addEventListener('click', () => {
  if (formOpen || qty <= 1) return;
  qty--;
  render();
});
$('plus').addEventListener('click', () => {
  if (formOpen || qty >= config.maxPerUser) return;
  qty++;
  render();
});

nextBtn.addEventListener('click', () => {
  formOpen = true;
  render();
  form.querySelector('input[name="firstName1"]').focus();
});

changeBtn.addEventListener('click', () => {
  formOpen = false;
  detailsSaved = false;
  warning.hidden = true;
  render();
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const { message, fields } = validate();

  if (message) {
    fields.forEach((input) => input.setAttribute('aria-invalid', 'true'));
    warning.textContent = message;
    warning.hidden = false;
    fields[0].focus();
    return;
  }

  warning.hidden = true;
  detailsSaved = true;
  render();
  $('pay').focus();
});

// Back to the form with the answers still filled in
$('edit').addEventListener('click', () => {
  detailsSaved = false;
  render();
  form.querySelector('input:not([readonly]):not(:disabled)').focus();
});

// Mock payment: waits a moment, then saves the purchase
$('pay').addEventListener('click', () => {
  const payBtn = $('pay');
  payBtn.disabled = true;
  payBtn.textContent = 'Processing…';

  setTimeout(() => {
    savePurchased(true);
    payBtn.disabled = false;
    payBtn.textContent = 'Pay (demo)';
    modal.hidden = true;
    lockBookButton('Tickets already purchased', `Thank you! ${qty} ticket${qty > 1 ? 's' : ''} booked (demo, no payment taken).`);
  }, 700);
});

// "ticket terms" link: close the modal and scroll to the terms
$('terms-link').addEventListener('click', (event) => {
  event.preventDefault();
  modal.hidden = true;
  $('terms').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

// FAQ accordion: one item open at a time
document.querySelectorAll('.faq-toggle').forEach((toggle) => {
  toggle.addEventListener('click', () => {
    const wasOpen = toggle.getAttribute('aria-expanded') === 'true';
    document.querySelectorAll('.faq-toggle').forEach((t) => {
      t.setAttribute('aria-expanded', 'false');
      t.nextElementSibling.hidden = true;
    });
    if (!wasOpen) {
      toggle.setAttribute('aria-expanded', 'true');
      toggle.nextElementSibling.hidden = false;
    }
  });
});

$('reset-demo').addEventListener('click', () => {
  savePurchased(false);
  location.reload();
});

initBookButton();
