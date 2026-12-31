'use strict';

// The illustrations below are UI previews only. They are NOT live partner listings.
// Real listings are read from catalog.js and replace these examples once configured.
const previewProducts = [
  { id: 'preview-1', name: 'Wireless Bluetooth Headphones', category: 'Electronics', image: 'assets/headphones.webp', badge: 'Example', summary: 'A little more listening, wherever the day takes you.', description: 'An illustrative example of how a partner product could appear.' },
  { id: 'preview-2', name: 'Smart Fitness Watch', category: 'Electronics', image: 'assets/watch.webp', summary: 'A simple companion for days on the move.', description: 'An illustrative example of how a partner product could appear.' },
  { id: 'preview-3', name: 'Everyday Casual Sneakers', category: 'Fashion', image: 'assets/sneakers.webp', summary: 'The pair you reach for again and again.', description: 'An illustrative example of how a partner product could appear.' },
  { id: 'preview-4', name: 'Minimal Everyday Backpack', category: 'Accessories', image: 'assets/backpack.webp', summary: 'Room for the things that come along.', description: 'An illustrative example of how a partner product could appear.' },
  { id: 'preview-5', name: 'Modern Desk Lamp', category: 'Home', image: 'assets/lamp.webp', summary: 'A softer glow for your favorite corner.', description: 'An illustrative example of how a partner product could appear.' },
  { id: 'preview-6', name: 'Skincare Essentials Set', category: 'Beauty', image: 'assets/skincare.webp', summary: 'A little space for your daily ritual.', description: 'An illustrative example of how a partner product could appear.' },
  { id: 'preview-7', name: 'Portable Mini Speaker', category: 'Electronics', image: 'assets/speaker.webp', summary: 'Good sound, wherever you settle in.', description: 'An illustrative example of how a partner product could appear.' },
  { id: 'preview-8', name: 'Classic Sunglasses', category: 'Accessories', image: 'assets/sunglasses.webp', summary: 'A classic finishing touch.', description: 'An illustrative example of how a partner product could appear.' }
];
const categories = new Set(['Electronics', 'Fashion', 'Home', 'Beauty', 'Accessories']);
const partners = { AliExpress: 'aliexpress.com', 'Alibaba.com': 'alibaba.com' };
const $ = selector => document.querySelector(selector);
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

function safeHttpsUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password && url.hostname.includes('.') ? url : null;
  } catch { return null; }
}
function approvedImage(value) {
  if (typeof value !== 'string') return null;
  if (/^assets\/[a-z0-9-]+\.webp$/.test(value)) return value;
  return safeHttpsUrl(value)?.href || null;
}
function validatedListings(rows) {
  if (!Array.isArray(rows)) return [];
  const ids = new Set();
  return rows.flatMap(row => {
    if (!row || typeof row !== 'object' || typeof row.id !== 'string' || !/^[a-zA-Z0-9_-]{1,64}$/.test(row.id) || ids.has(row.id)) return [];
    if (typeof row.name !== 'string' || !row.name.trim() || typeof row.summary !== 'string' || !row.summary.trim() || !categories.has(row.category)) return [];
    if (!Object.hasOwn(partners, row.partner)) return [];
    const link = safeHttpsUrl(row.affiliateUrl);
    const image = approvedImage(row.image);
    const domain = partners[row.partner];
    if (!link || !(link.hostname === domain || link.hostname.endsWith('.' + domain)) || !image) return [];
    ids.add(row.id);
    return [{ id: row.id, name: row.name.trim(), category: row.category, summary: row.summary.trim(), description: typeof row.description === 'string' ? row.description.trim() : '', image, partner: row.partner, affiliateUrl: link.href }];
  });
}
const approvedProducts = validatedListings(window.affiliateProducts);
const isPreview = approvedProducts.length === 0;
const products = isPreview ? previewProducts : approvedProducts;
const productById = new Map(products.map(product => [product.id, product]));
let category = 'All';

function partnerLink(product, label, className) {
  const name = escapeHtml(product.name);
  return `<a class="${className}" href="${escapeHtml(product.affiliateUrl)}" target="_blank" rel="sponsored nofollow noopener" aria-label="${escapeHtml(label)}: ${name} on ${escapeHtml(product.partner)} (opens in a new tab)">${escapeHtml(label)} <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>`;
}
function setCategory(value) {
  if (value !== 'All' && !categories.has(value)) return;
  category = value;
  document.querySelectorAll('#filters button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === value)));
  renderProducts();
}
function renderProducts() {
  const term = $('#searchInput').value.trim().toLocaleLowerCase();
  const shown = products.filter(product => (category === 'All' || product.category === category) &&
    (product.name.toLocaleLowerCase().includes(term) || product.category.toLocaleLowerCase().includes(term) || product.summary.toLocaleLowerCase().includes(term)));
  if ($('#sortSelect').value === 'name') shown.sort((a, b) => a.name.localeCompare(b.name));
  $('#resultCount').textContent = `${shown.length} ${shown.length === 1 ? 'find' : 'finds'}${category === 'All' ? '' : ' in ' + category}${term ? ' matching your search' : ''}`;
  $('#listingNotice').textContent = isPreview
    ? 'Preview catalog: these are illustrative examples, not live partner listings. No purchase links are active yet.'
    : 'Affiliate disclosure: partner links may earn us a commission on qualifying purchases. Prices, availability, checkout and delivery are on the partner website.';
  $('#productGrid').innerHTML = shown.length ? shown.map(product => {
    const id = escapeHtml(product.id);
    const name = escapeHtml(product.name);
    return `<article class="product-card">
      <button class="product-image" type="button" data-view="${id}" aria-label="View details for ${name}">
        <img src="${escapeHtml(product.image)}" alt="${name}" width="700" height="700" loading="lazy">
        ${isPreview ? '<span class="product-badge">Illustrative example</span>' : ''}
        <span class="quick-view">View details</span>
      </button>
      <p class="product-meta">${escapeHtml(isPreview ? product.category + ' · Preview' : product.category + ' · ' + product.partner)}</p>
      <h3><button type="button" data-view="${id}">${name}</button></h3>
      <p class="product-description">${escapeHtml(product.summary)}</p>
      <div class="product-bottom">${isPreview ? '<span class="product-status">Not a live listing</span><span class="add-button preview-button">Preview only</span>' : `<span class="product-status">Check price on partner site</span>${partnerLink(product, 'View at ' + product.partner, 'add-button')}`}</div>
    </article>`;
  }).join('') : `<div class="empty-results"><h3>Nothing here just yet.</h3><p>Try a different search or explore all our finds.</p><button type="button" id="clearFilters">Show all finds</button></div>`;
}
function openDetails(id) {
  const product = productById.get(id);
  if (!product) return;
  const name = escapeHtml(product.name);
  $('#detailContent').innerHTML = `<div class="detail-inner"><img src="${escapeHtml(product.image)}" alt="${name}" width="700" height="700"><div class="detail-info"><span class="eyebrow">${escapeHtml(product.category.toUpperCase())} / ${isPreview ? 'EXAMPLE' : escapeHtml(product.partner.toUpperCase())}</span><h2 id="detailTitle">${name}</h2><p>${escapeHtml(product.description || product.summary)}</p>${isPreview ? '<p class="detail-note">Illustrative preview only. This is not a live product listing and cannot be purchased here.</p>' : `${partnerLink(product, 'View on ' + product.partner, 'button button-dark')}<p class="detail-note">You will leave this site. Confirm current price, shipping, returns and payment on the partner website. We may earn a commission from qualifying purchases.</p>`}</div></div>`;
  $('#detailDialog').showModal();
  $('#closeDetail').focus();
}

$('#searchInput').addEventListener('input', renderProducts);
$('#searchForm').addEventListener('submit', event => { event.preventDefault(); renderProducts(); $('#products').scrollIntoView({ behavior: 'smooth' }); });
$('#sortSelect').addEventListener('change', renderProducts);
$('#filters').addEventListener('click', event => { const button = event.target.closest('[data-category]'); if (button) setCategory(button.dataset.category); });
document.querySelectorAll('.category-tile').forEach(button => button.addEventListener('click', () => { setCategory(button.dataset.category); $('#products').scrollIntoView({ behavior: 'smooth' }); }));
$('#productGrid').addEventListener('click', event => {
  const view = event.target.closest('[data-view]');
  if (view) openDetails(view.dataset.view);
  else if (event.target.id === 'clearFilters') { $('#searchInput').value = ''; $('#sortSelect').value = 'featured'; setCategory('All'); }
});
$('#detailDialog').addEventListener('click', event => { if (event.target === $('#detailDialog')) $('#detailDialog').close(); });
$('#closeDetail').addEventListener('click', () => $('#detailDialog').close());
$('#year').textContent = new Date().getFullYear();
renderProducts();
