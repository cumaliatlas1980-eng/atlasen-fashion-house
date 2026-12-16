const test = require('node:test');
const assert = require('node:assert/strict');
const { toPublicFitData, toPublicGarmentMeasurements } = require('../.test-dist/catalog/product-fit.policy.js');

test('unverified fit data is never exposed publicly', () => {
  assert.equal(toPublicFitData({ fitDataVerifiedAt: null, fitProfileCode: 'SLIM' }), null);
});

test('verified fit data is allowlisted and bounded', () => {
  const result = toPublicFitData({
    fitDataVerifiedAt: new Date('2026-12-12T00:00:00.000Z'),
    fitProfileCode: 'RELAXED', stretchLevelCode: 'MEDIUM', fabricWeightGsm: 280,
    fitNote: '  Rahat kalıp.  ', measurementMethodNote: 'Düz zeminde ölçüldü.',
    measurementToleranceMm: 15, fitDataRevision: 'v1.2',
  });
  assert.equal(result.profileCode, 'RELAXED');
  assert.equal(result.fabricWeightGsm, 280);
  assert.equal(result.fitNote, 'Rahat kalıp.');
  assert.equal(result.measurementToleranceMm, 15);
  assert.equal(result.revision, 'v1.2');
});

test('invalid fit values are omitted rather than guessed', () => {
  const result = toPublicFitData({ fitDataVerifiedAt: new Date(), fitProfileCode: 'MAGIC', stretchLevelCode: 'EXTREME', fabricWeightGsm: 99999, measurementToleranceMm: -1, fitDataRevision: '../secret' });
  assert.equal(result.profileCode, null);
  assert.equal(result.stretchLevelCode, null);
  assert.equal(result.fabricWeightGsm, null);
  assert.equal(result.measurementToleranceMm, null);
  assert.equal(result.revision, null);
});

test('garment measurements require centimetres and only known, bounded numeric dimensions', () => {
  assert.deepEqual(toPublicGarmentMeasurements({ unit: 'CM', measurements: { chest: 56.45, waist: 49, unknown: 30, length: 999, sleeve: '60' } }), {
    unit: 'CM', measurements: { chest: 56.5, waist: 49 },
  });
  assert.equal(toPublicGarmentMeasurements({ unit: 'IN', measurements: { chest: 20 } }), null);
  assert.equal(toPublicGarmentMeasurements({ unit: 'CM', measurements: {} }), null);
  assert.equal(toPublicGarmentMeasurements(null), null);
});
