const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const buildRoot = process.env.ATLASEN_POLICY_BUILD_DIR || path.join(__dirname, '../.test-dist');
const { parseTrustedProxyHops } = require(path.join(buildRoot, 'auth/proxy-policy.js'));

test('trusted proxy hop count defaults to zero and accepts an explicit bounded count', () => {
  assert.equal(parseTrustedProxyHops(undefined), 0);
  assert.equal(parseTrustedProxyHops(''), 0);
  assert.equal(parseTrustedProxyHops(' 1 '), 1);
  assert.equal(parseTrustedProxyHops('5'), 5);
});

test('trusted proxy hop count rejects ambiguous or unsafe values', () => {
  for (const value of ['-1', '6', '1.5', 'true', 'all', '1,2']) {
    assert.throws(() => parseTrustedProxyHops(value), /TRUST_PROXY_HOPS/);
  }
});

test('same-origin policy accepts only the effective request host and protocol', () => {
  const { isSameRequestOrigin } = require(path.join(buildRoot, 'auth/proxy-policy.js'));
  assert.equal(isSameRequestOrigin('https://shop.example', 'shop.example', 'https'), true);
  assert.equal(isSameRequestOrigin('https://preview-shop.example', 'preview-shop.example', 'https'), true);
  assert.equal(isSameRequestOrigin('http://shop.example', 'shop.example', 'https'), false);
  assert.equal(isSameRequestOrigin('https://attacker.example', 'shop.example', 'https'), false);
  assert.equal(isSameRequestOrigin('https://shop.example.evil', 'shop.example', 'https'), false);
  assert.equal(isSameRequestOrigin(undefined, 'shop.example', 'https'), false);
});
