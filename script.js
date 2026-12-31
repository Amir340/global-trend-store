'use strict';

// This catalog is illustrative. There is no order or payment service behind this demo.
const products = [
  { id: 1, name: 'Wireless Bluetooth Headphones', category: 'Electronics', price: 39.99, image: 'headphones', badge: 'The everyday edit', summary: 'A little more listening, wherever the day takes you.', description: 'An easygoing pair of wireless over-ear headphones for your daily playlist, podcasts, and moments of quiet.' },
  { id: 2, name: 'Smart Fitness Watch', category: 'Electronics', price: 54.50, image: 'watch', badge: '', summary: 'A simple companion for days on the move.', description: 'A streamlined fitness watch to keep your everyday activity close at hand, with a comfortable, understated look.' },
  { id: 3, name: 'Everyday Casual Sneakers', category: 'Fashion', price: 48.00, image: 'sneakers', badge: 'Everyday pick', summary: 'The pair you reach for again and again.', description: 'Minimal, versatile sneakers with an easygoing shape that feels right at home in your everyday wardrobe.' },
  { id: 4, name: 'Minimal Everyday Backpack', category: 'Accessories', price: 32.00, image: 'backpack', badge: '', summary: 'Room for the things that come along.', description: 'A clean-lined, useful backpack for the essentials you take from one part of your day to the next.' },
  { id: 5, name: 'Modern Desk Lamp', category: 'Home', price: 27.90, image: 'lamp', badge: 'The everyday edit', summary: 'A softer glow for your favorite corner.', description: 'A compact modern lamp that brings a warm, considered touch to a desk, bedside table, or reading nook.' },
  { id: 6, name: 'Skincare Essentials Set', category: 'Beauty', price: 24.99, image: 'skincare', badge: '', summary: 'A little space for your daily ritual.', description: 'A simple set of skincare essentials for a routine that feels like a moment to yourself.' },
  { id: 7, name: 'Portable Mini Speaker', category: 'Electronics', price: 29.95, image: 'speaker', badge: '', summary: 'Good sound, wherever you settle in.', description: 'A compact portable speaker designed to bring your favorite sounds into the everyday.' },
  { id: 8, name: 'Classic Sunglasses', category: 'Accessories', price: 19.50, image: 'sunglasses', badge: 'Everyday pick', summary: 'A classic finishing touch.', description: 'Easy-to-wear sunglasses with a timeless shape to round out your daily look.' }
];
const productById = new Map(products.map(product => [product.id, product]));
const storageKey = 'global-trend-store-cart-v1';
const money = value => '$' + value.toFixed(2);
const $ = selector => document.querySelector(selector);
let category = 'All';
let cart = loadCart();
let lastCartFocus = null;
let toastTimer;

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!Array.isArray(saved)) return [];
    const quantities = new Map();
    for (const row of saved) {
      if (row && Number.isInteger(row.id) && productById.has(row.id) && Number.isInteger(row.quantity) && row.quantity > 0) {
        quantities.set(row.id, Math.min(99, (quantities.get(row.id) || 0) + row.quantity));
      }
    }
    return [...quantities].map(([id, quantity]) => ({ id, quantity }));
  } catch { return []; } // Browsers can block storage or contain stale data.
}
function saveCart() {
  try { localStorage.setItem(storageKey, JSON.stringify(cart)); } catch { /* Browsing still works without storage. */ }
}
function setCategory(value) {
  category = value;
  document.querySelectorAll('#filters button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === value)));
  renderProducts();
}
function renderProducts() {
  const term = $('#searchInput').value.trim().toLocaleLowerCase();
  const sort = $('#sortSelect').value;
  const shown = products.filter(product => (category === 'All' || product.category === category) &&
    (product.name.toLocaleLowerCase().includes(term) || product.category.toLocaleLowerCase().includes(term) || product.summary.toLocaleLowerCase().includes(term)));
  if (sort === 'low') shown.sort((a, b) => a.price - b.price);
  if (sort === 'high') shown.sort((a, b) => b.price - a.price);
  if (sort === 'name') shown.sort((a, b) => a.name.localeCompare(b.name));
  $('#resultCount').textContent = `${shown.length} ${shown.length === 1 ? 'find' : 'finds'}${category === 'All' ? '' : ' in ' + category}${term ? ' matching your search' : ''}`;
  $('#productGrid').innerHTML = shown.length ? shown.map(product => `
    <article class="product-card">
      <button class="product-image" type="button" data-view="${product.id}" aria-label="View details for ${product.name}">
        <img src="assets/${product.image}.webp" alt="${product.name}" width="700" height="700" loading="lazy">
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
        <span class="quick-view">View details</span>
      </button>
      <p class="product-meta">${product.category}</p>
      <h3><button type="button" data-view="${product.id}">${product.name}</button></h3>
      <p class="product-description">${product.summary}</p>
      <div class="product-bottom"><strong>${money(product.price)}</strong><button class="add-button" type="button" data-add="${product.id}" aria-label="Add ${product.name} to cart"><svg class="icon" aria-hidden="true"><use href="#i-plus"/></svg> Add to cart</button></div>
    </article>`).join('') : `<div class="empty-results"><h3>Nothing here just yet.</h3><p>Try a different search or explore all our finds.</p><button type="button" id="clearFilters">Show all finds</button></div>`;
}
function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}
function addToCart(id) {
  const product = productById.get(id);
  if (!product) return;
  const row = cart.find(item => item.id === id);
  if (row) row.quantity = Math.min(99, row.quantity + 1);
  else cart.push({ id, quantity: 1 });
  updateCart();
  showToast(`${product.name} added to cart`);
}
function changeQuantity(id, delta) {
  const row = cart.find(item => item.id === id);
  if (!row) return;
  row.quantity = Math.min(99, row.quantity + delta);
  if (row.quantity <= 0) cart = cart.filter(item => item.id !== id);
  updateCart();
}
function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  updateCart();
}
function updateCart() {
  const active = document.activeElement;
  const restoreFocus = $('#cartItems').contains(active) ? {
    quantity: active.dataset.quantity,
    delta: active.dataset.delta,
    remove: active.dataset.remove
  } : null;
  saveCart();
  const count = cart.reduce((sum, row) => sum + row.quantity, 0);
  $('#cartCount').textContent = count;
  $('#cartHeadingCount').textContent = `(${count})`;
  $('#cartTrigger').setAttribute('aria-label', `Open cart, ${count} ${count === 1 ? 'item' : 'items'}`);
  $('#cartTotal').textContent = money(cart.reduce((sum, row) => sum + productById.get(row.id).price * row.quantity, 0));
  $('#cartItems').innerHTML = cart.length ? cart.map(row => {
    const product = productById.get(row.id);
    return `<div class="cart-line">
      <img src="assets/${product.image}.webp" alt="" width="86" height="92">
      <div><h3>${product.name}</h3><small>${product.category}</small><div class="cart-line-bottom"><div class="quantity" aria-label="Quantity for ${product.name}"><button type="button" data-quantity="${row.id}" data-delta="-1" aria-label="Decrease quantity of ${product.name}"><svg class="icon" aria-hidden="true"><use href="#i-minus"/></svg></button><span>${row.quantity}</span><button type="button" data-quantity="${row.id}" data-delta="1" aria-label="Increase quantity of ${product.name}" ${row.quantity >= 99 ? 'disabled' : ''}><svg class="icon" aria-hidden="true"><use href="#i-plus"/></svg></button></div><strong>${money(product.price * row.quantity)}</strong></div><button class="remove-line" type="button" data-remove="${row.id}">Remove ${product.name}</button></div>
    </div>`;
  }).join('') : `<div class="cart-empty"><svg class="icon" aria-hidden="true"><use href="#i-bag"/></svg><h3>Nothing in here yet.</h3><p>All the good things are waiting to be discovered.</p></div>`;
  if (restoreFocus) {
    const selector = restoreFocus.quantity ? `[data-quantity="${restoreFocus.quantity}"][data-delta="${restoreFocus.delta}"]` : `[data-remove="${restoreFocus.remove}"]`;
    const next = $('#cartItems').querySelector(selector);
    (next && !next.disabled ? next : $('#closeCart')).focus();
  }
}
function openCart() {
  if ($('#detailDialog').open) $('#detailDialog').close();
  lastCartFocus = document.activeElement;
  $('#cartPanel').inert = false;
  $('#cartPanel').setAttribute('aria-hidden', 'false');
  $('#cartPanel').classList.add('open');
  $('#scrim').classList.add('open');
  document.querySelectorAll('.site-header, main, .footer').forEach(element => { element.inert = true; });
  document.body.classList.add('modal-open');
  $('#closeCart').focus();
}
function closeCart() {
  if (!$('#cartPanel').classList.contains('open')) return;
  $('#cartPanel').classList.remove('open');
  $('#scrim').classList.remove('open');
  $('#cartPanel').setAttribute('aria-hidden', 'true');
  $('#cartPanel').inert = true;
  document.querySelectorAll('.site-header, main, .footer').forEach(element => { element.inert = false; });
  document.body.classList.remove('modal-open');
  (lastCartFocus?.isConnected ? lastCartFocus : $('#cartTrigger')).focus();
}
function openDetails(id) {
  const product = productById.get(id);
  if (!product) return;
  $('#detailContent').innerHTML = `<div class="detail-inner"><img src="assets/${product.image}.webp" alt="${product.name}" width="700" height="700"><div class="detail-info"><span class="eyebrow">${product.category.toUpperCase()} / THE COLLECTION</span><h2 id="detailTitle">${product.name}</h2><div class="detail-price">${money(product.price)}</div><p>${product.description}</p><button class="button button-dark" type="button" data-add="${product.id}">Add to cart <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></button><p class="detail-note">Illustrative product listing. Checkout is not available.</p></div></div>`;
  $('#detailDialog').showModal();
  $('#closeDetail').focus();
}

$('#searchInput').addEventListener('input', renderProducts);
$('#searchForm').addEventListener('submit', event => { event.preventDefault(); renderProducts(); $('#products').scrollIntoView({ behavior: 'smooth' }); });
$('#sortSelect').addEventListener('change', renderProducts);
$('#filters').addEventListener('click', event => { const button = event.target.closest('[data-category]'); if (button) setCategory(button.dataset.category); });
document.querySelectorAll('.category-tile').forEach(button => button.addEventListener('click', () => { setCategory(button.dataset.category); $('#products').scrollIntoView({ behavior: 'smooth' }); }));
$('#productGrid').addEventListener('click', event => {
  const add = event.target.closest('[data-add]');
  const view = event.target.closest('[data-view]');
  if (add) addToCart(Number(add.dataset.add));
  else if (view) openDetails(Number(view.dataset.view));
  else if (event.target.id === 'clearFilters') { $('#searchInput').value = ''; setCategory('All'); $('#sortSelect').value = 'featured'; renderProducts(); }
});
$('#detailDialog').addEventListener('click', event => {
  const add = event.target.closest('[data-add]');
  if (add) addToCart(Number(add.dataset.add));
  else if (event.target === $('#detailDialog')) $('#detailDialog').close();
});
$('#closeDetail').addEventListener('click', () => $('#detailDialog').close());
$('#cartTrigger').addEventListener('click', openCart);
$('#closeCart').addEventListener('click', closeCart);
$('#continueShopping').addEventListener('click', closeCart);
$('#scrim').addEventListener('click', closeCart);
$('#cartItems').addEventListener('click', event => {
  const quantity = event.target.closest('[data-quantity]');
  const remove = event.target.closest('[data-remove]');
  if (quantity) changeQuantity(Number(quantity.dataset.quantity), Number(quantity.dataset.delta));
  else if (remove) removeFromCart(Number(remove.dataset.remove));
});
document.addEventListener('keydown', event => {
  if (!$('#cartPanel').classList.contains('open')) return;
  if (event.key === 'Escape') { event.preventDefault(); closeCart(); }
  if (event.key !== 'Tab') return;
  const focusable = [...$('#cartPanel').querySelectorAll('button:not(:disabled)')];
  const first = focusable[0], last = focusable[focusable.length - 1];
  if (!$('#cartPanel').contains(document.activeElement)) { event.preventDefault(); first.focus(); }
  else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
});
$('#year').textContent = new Date().getFullYear();
renderProducts();
updateCart();
