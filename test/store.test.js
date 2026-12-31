import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Window } from 'happy-dom';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const script = readFileSync(new URL('../script.js', import.meta.url), 'utf8');

function createStore(savedCart) {
  const window = new Window({ url: 'http://localhost:8000/', settings: { enableJavaScriptEvaluation: true, suppressInsecureJavaScriptEnvironmentWarning: true } });
  window.document.write(html);
  if (savedCart !== undefined) window.localStorage.setItem('global-trend-store-cart-v1', savedCart);
  window.eval(script);
  const document = window.document;
  const click = selector => {
    const element = document.querySelector(selector);
    assert.ok(element, `Missing element: ${selector}`);
    element.click();
  };
  return { window, document, click };
}

test('renders the catalog, filters and sorts results', () => {
  const { window, document, click } = createStore();
  assert.equal(document.querySelectorAll('.product-card').length, 8);
  click('#filters [data-category="Electronics"]');
  assert.equal(document.querySelectorAll('.product-card').length, 3);
  assert.equal(document.querySelector('#filters [data-category="Electronics"]').getAttribute('aria-pressed'), 'true');
  const sort = document.querySelector('#sortSelect');
  sort.value = 'high';
  sort.dispatchEvent(new window.Event('change'));
  assert.match(document.querySelector('.product-card h3').textContent, /Smart Fitness Watch/);
  const search = document.querySelector('#searchInput');
  search.value = 'not-in-catalog';
  search.dispatchEvent(new window.Event('input'));
  assert.equal(document.querySelectorAll('.product-card').length, 0);
  click('#clearFilters');
  assert.equal(document.querySelectorAll('.product-card').length, 8);
  window.close();
});

test('adds, updates, removes and restores cart contents', () => {
  const { window, document, click } = createStore();
  click('[data-add="1"]');
  click('[data-add="1"]');
  assert.equal(document.querySelector('#cartCount').textContent, '2');
  assert.equal(document.querySelector('#cartTotal').textContent, '$79.98');
  const saved = window.localStorage.getItem('global-trend-store-cart-v1');
  assert.deepEqual(JSON.parse(saved), [{ id: 1, quantity: 2 }]);
  click('#cartTrigger');
  assert.equal(document.querySelector('#cartPanel').getAttribute('aria-hidden'), 'false');
  assert.equal(document.querySelector('main').inert, true);
  click('[data-quantity="1"][data-delta="-1"]');
  assert.equal(document.querySelector('#cartCount').textContent, '1');
  click('[data-remove="1"]');
  assert.equal(document.querySelector('#cartTotal').textContent, '$0.00');
  document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.equal(document.querySelector('#cartPanel').getAttribute('aria-hidden'), 'true');
  assert.equal(document.querySelector('main').inert, false);
  window.close();

  const restored = createStore(saved);
  assert.equal(restored.document.querySelector('#cartCount').textContent, '2');
  restored.window.close();
});

test('ignores malformed or obsolete cart data and opens product details', () => {
  const { window, document, click } = createStore(JSON.stringify([{ id: 99, quantity: 3 }, { id: 2, quantity: -1 }, { id: 3, quantity: 1000 }, { id: 5, quantity: 1 }]));
  assert.equal(document.querySelector('#cartCount').textContent, '100');
  click('[data-view="1"]');
  assert.equal(document.querySelector('#detailDialog').open, true);
  assert.match(document.querySelector('#detailTitle').textContent, /Wireless Bluetooth Headphones/);
  click('#closeDetail');
  assert.equal(document.querySelector('#detailDialog').open, false);
  window.close();
});
