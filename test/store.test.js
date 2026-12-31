import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Window } from 'happy-dom';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const script = readFileSync(new URL('../script.js', import.meta.url), 'utf8');

function createStore(listings = []) {
  const window = new Window({ url: 'http://localhost:8000/', settings: { enableJavaScriptEvaluation: true, suppressInsecureJavaScriptEnvironmentWarning: true } });
  window.document.write(html);
  window.affiliateProducts = listings;
  window.eval(script);
  const document = window.document;
  const click = selector => {
    const element = document.querySelector(selector);
    assert.ok(element, `Missing element: ${selector}`);
    element.click();
  };
  return { window, document, click };
}

test('preview catalog never suggests on-site checkout or provides fake purchase links', () => {
  const { window, document, click } = createStore();
  assert.equal(document.querySelectorAll('.product-card').length, 8);
  assert.equal(document.querySelectorAll('.product-card a[href]').length, 0);
  assert.equal(document.querySelector('#cartTrigger'), null);
  assert.match(document.querySelector('#listingNotice').textContent, /not live partner listings/);
  click('[data-view="preview-1"]');
  assert.match(document.querySelector('#detailContent').textContent, /cannot be purchased here/);
  assert.equal(document.querySelector('#detailContent a[href]'), null);
  window.close();
});

test('search, category filter and sort still work', () => {
  const { window, document, click } = createStore();
  click('#filters [data-category="Electronics"]');
  assert.equal(document.querySelectorAll('.product-card').length, 3);
  assert.equal(document.querySelector('#filters [data-category="Electronics"]').getAttribute('aria-pressed'), 'true');
  const sort = document.querySelector('#sortSelect');
  sort.value = 'name';
  sort.dispatchEvent(new window.Event('change'));
  assert.match(document.querySelector('.product-card h3').textContent, /Portable Mini Speaker/);
  const search = document.querySelector('#searchInput');
  search.value = 'not-in-catalog';
  search.dispatchEvent(new window.Event('input'));
  assert.equal(document.querySelectorAll('.product-card').length, 0);
  click('#clearFilters');
  assert.equal(document.querySelectorAll('.product-card').length, 8);
  window.close();
});

test('approved real listing redirects to official partner through sponsored link', () => {
  const { window, document, click } = createStore([{
    id: 'headphones-1', name: 'Actual Headphones', category: 'Electronics', summary: 'A partner listing',
    image: 'assets/headphones.webp', partner: 'AliExpress', affiliateUrl: 'https://s.click.aliexpress.com/e/_example?aff=123'
  }]);
  assert.equal(document.querySelectorAll('.product-card').length, 1);
  const link = document.querySelector('.product-card a[href]');
  assert.equal(link.href, 'https://s.click.aliexpress.com/e/_example?aff=123');
  assert.equal(link.target, '_blank');
  assert.match(link.rel, /sponsored/);
  assert.match(document.querySelector('#listingNotice').textContent, /commission/);
  click('[data-view="headphones-1"]');
  assert.equal(document.querySelector('#detailDialog').open, true);
  assert.equal(document.querySelector('#detailContent a[href]').href, link.href);
  window.close();
});

test('rejects unsafe or off-partner links and escapes listing text', () => {
  const base = { id: 'safe', name: '<img src=x onerror=alert(1)>', category: 'Home', summary: '<script>bad</script>', image: 'assets/lamp.webp', partner: 'Alibaba.com' };
  const { window, document } = createStore([
    { ...base, id: 'bad-scheme', affiliateUrl: 'javascript:alert(1)' },
    { ...base, id: 'bad-domain', affiliateUrl: 'https://alibaba.com.evil.example/buy' },
    { ...base, affiliateUrl: 'https://www.alibaba.com/product-detail/123' }
  ]);
  assert.equal(document.querySelectorAll('.product-card').length, 1);
  assert.equal(document.querySelector('.product-card img[onerror]'), null);
  assert.equal(document.querySelector('.product-card script'), null);
  assert.match(document.querySelector('.product-card h3').textContent, /<img/);
  window.close();
});
