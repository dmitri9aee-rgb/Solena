const cart = {};
const cartCount = document.querySelector('#cart-count');
const cartModal = document.querySelector('#cart-modal');
const cartItems = document.querySelector('#cart-items');
const cartTotal = document.querySelector('#cart-total');
const toast = document.querySelector('#toast');
let toastTimer;

function money(value) { return `${value.toFixed(2).replace(/\.00$/, '')} €`; }
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}
function updateCart() {
  const entries = Object.values(cart);
  const count = entries.reduce((sum, item) => sum + item.qty, 0);
  const total = entries.reduce((sum, item) => sum + item.price * item.qty, 0);
  cartCount.textContent = count;
  if (!entries.length) {
    cartItems.innerHTML = '<p class="empty-cart">Пока здесь пусто. Самое время выбрать что-нибудь вкусное.</p>';
  } else {
    cartItems.innerHTML = entries.map(item => `
      <div class="cart-line">
        <div><strong>${item.name}</strong><div class="muted">${money(item.price)} за шт.</div></div>
        <div class="quantity-controls">
          <button data-change="-1" data-id="${item.id}" aria-label="Уменьшить количество">−</button>
          <span>${item.qty}</span>
          <button data-change="1" data-id="${item.id}" aria-label="Увеличить количество">+</button>
        </div>
        <strong>${money(item.price * item.qty)}</strong>
      </div>`).join('');
  }
  cartTotal.textContent = money(total);
}
document.querySelectorAll('.dish-card').forEach(card => {
  card.querySelector('.add-button').addEventListener('click', () => {
    const {id, name, price} = card.dataset;
    if (!cart[id]) cart[id] = {id, name, price: Number(price), qty: 0};
    cart[id].qty++;
    updateCart();
    showToast(`${name} добавлено в корзину`);
  });
});
document.querySelectorAll('.filter').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelector('.filter.active')?.classList.remove('active');
    button.classList.add('active');
    const filter = button.dataset.filter;
    document.querySelectorAll('.dish-card').forEach(card => {
      card.hidden = filter !== 'all' && card.dataset.category !== filter;
    });
  });
});
document.querySelector('#open-cart').addEventListener('click', () => {
  cartModal.classList.add('open');
  cartModal.setAttribute('aria-hidden', 'false');
});
function closeCart() {
  cartModal.classList.remove('open');
  cartModal.setAttribute('aria-hidden', 'true');
}
document.querySelector('#close-cart').addEventListener('click', closeCart);
cartModal.addEventListener('click', event => { if (event.target === cartModal) closeCart(); });
cartItems.addEventListener('click', event => {
  const button = event.target.closest('[data-change]');
  if (!button) return;
  const item = cart[button.dataset.id];
  item.qty += Number(button.dataset.change);
  if (item.qty <= 0) delete cart[item.id];
  updateCart();
});
document.querySelector('#checkout').addEventListener('click', () => {
  if (!Object.keys(cart).length) return showToast('Сначала добавь блюда в корзину');
  const total = Object.values(cart).reduce((sum, item) => sum + item.price * item.qty, 0);
  Object.keys(cart).forEach(id => delete cart[id]);
  updateCart();
  closeCart();
  showToast(`Демо-заказ на ${money(total)} оформлен!`);
});
const dateInput = document.querySelector('#booking-date');
const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split('T')[0];
dateInput.min = localToday;
document.querySelector('#booking-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const data = Object.fromEntries(new FormData(form).entries());
  const booking = {...data, createdAt: new Date().toISOString()};
  const saved = JSON.parse(localStorage.getItem('solenaBookings') || '[]');
  saved.push(booking);
  localStorage.setItem('solenaBookings', JSON.stringify(saved));
  showToast(`Спасибо, ${data.name}! Заявка сохранена в браузере.`);
  form.reset();
  dateInput.min = localToday;
});
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
toggle.addEventListener('click', () => {
  const opened = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(opened));
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeCart(); });
updateCart();

// Reveal sections as they enter the viewport.
document.body.classList.add('js-ready');
const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
  revealItems.forEach(item => revealObserver.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('is-visible'));
}

// Compact the sticky header after the page starts scrolling.
const siteHeader = document.querySelector('.header');
function updateHeader() {
  siteHeader.classList.toggle('scrolled', window.scrollY > 24);
}
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();
