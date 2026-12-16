const test = require('node:test');
const assert = require('node:assert/strict');
const policy = require('../.test-dist/catalog/catalog-query.policy.js');

test('catalog query uses bounded defaults and a stable sort', () => {
  assert.deepEqual(policy.normalizeCatalogQuery({}), {
    search: null, category: null, size: null, color: null, material: null,
    minPriceMinor: null, maxPriceMinor: null, page: 1, pageSize: 24, sort: 'newest',
  });
});

test('catalog search normalizes unicode and whitespace', () => {
  assert.deepEqual(policy.normalizeCatalogQuery({ q: '  stone   washed  ' }).search, 'stone washed');
  assert.equal(policy.normalizeCatalogQuery({ q: 'İstanbul' }).search, 'İstanbul');
});

test('catalog category slugs are lowercased and validated', () => {
  assert.equal(policy.normalizeCatalogQuery({ category: 'New-Arrivals' }).category, 'new-arrivals');
  assert.throws(() => policy.normalizeCatalogQuery({ category: '../admin' }), /Category slug/);
});

test('catalog facet filters normalize bounded unicode text', () => {
  const query = policy.normalizeCatalogQuery({ size: '  XL  ', color: '  Black  ', material: '  organic   cotton  ' });
  assert.equal(query.size, 'XL');
  assert.equal(query.color, 'Black');
  assert.equal(query.material, 'organic cotton');
  assert.equal(policy.normalizeCatalogQuery({ size: '   ' }).size, null);
  assert.throws(() => policy.normalizeCatalogQuery({ size: 'M\nL' }), /Size filter/);
  assert.throws(() => policy.normalizeCatalogQuery({ color: '<script>' }), /Color filter/);
  assert.throws(() => policy.normalizeCatalogQuery({ material: 'x'.repeat(81) }), /Material filter/);
});

test('catalog price filters convert exact decimal TRY amounts to minor units', () => {
  const query = policy.normalizeCatalogQuery({ minPrice: '0.05', maxPrice: '12345.6' });
  assert.equal(query.minPriceMinor, '5');
  assert.equal(query.maxPriceMinor, '1234560');
});

test('catalog price filters reject ambiguous or unsafe amounts', () => {
  for (const value of ['-1', '+1', '1e3', '01.00', '1.999', '1000000000', 'NaN']) {
    assert.throws(() => policy.normalizeCatalogQuery({ minPrice: value }), /Minimum price/);
  }
  assert.throws(() => policy.normalizeCatalogQuery({ minPrice: '10', maxPrice: '9.99' }), /cannot exceed/);
});

test('catalog pagination caps page size and rejects unsafe ranges', () => {
  assert.equal(policy.normalizeCatalogQuery({ page: 3, pageSize: 48 }).pageSize, 48);
  assert.throws(() => policy.normalizeCatalogQuery({ pageSize: 49 }), /Page size/);
  assert.throws(() => policy.normalizeCatalogQuery({ page: 0 }), /Page/);
  assert.throws(() => policy.normalizeCatalogQuery({ page: 1.2 }), /Page/);
});

test('catalog search rejects control characters', () => {
  assert.throws(() => policy.normalizeCatalogQuery({ q: 'product\nname' }), /Search query/);
});

test('catalog sort accepts only documented values', () => {
  assert.equal(policy.normalizeCatalogQuery({ sort: 'name-desc' }).sort, 'name-desc');
  assert.throws(() => policy.normalizeCatalogQuery({ sort: 'random' }), /Sort option/);
});
