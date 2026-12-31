import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectClientRegionFallback,
  detectRegionFromCountry,
  normalizeCountryCode,
  selectPaymentRoute,
} from './paymentRouting';

test('normalizeCountryCode and detectRegionFromCountry identify Pakistan vs Global', () => {
  assert.equal(normalizeCountryCode('pk'), 'PK');
  assert.equal(normalizeCountryCode('XX'), '');
  assert.equal(normalizeCountryCode(''), '');
  assert.equal(detectRegionFromCountry('PK'), 'PK');
  assert.equal(detectRegionFromCountry('US'), 'GLOBAL');
  assert.equal(detectRegionFromCountry('AE'), 'GLOBAL');
});

test('detectClientRegionFallback handles Asia/Karachi timezone and ur-PK locale', () => {
  assert.equal(detectClientRegionFallback('Asia/Karachi', 'en-US'), 'PK');
  assert.equal(detectClientRegionFallback('UTC', 'en-PK'), 'PK');
  assert.equal(detectClientRegionFallback('America/New_York', 'en-US'), 'GLOBAL');
});

test('selectPaymentRoute picks Safepay/PKR for Pakistan and Paddle/USD globally', () => {
  const allOn = { safepay: true, paddle: true, lemonsqueezy: true, stripe: true };

  const pk = selectPaymentRoute('PK', allOn);
  assert.equal(pk.region, 'PK');
  assert.equal(pk.currency, 'PKR');
  assert.equal(pk.preferredProvider, 'safepay');
  assert.equal(pk.activeProvider, 'safepay');
  assert.equal(pk.gatewayName, 'Safepay');

  const us = selectPaymentRoute('US', allOn);
  assert.equal(us.region, 'GLOBAL');
  assert.equal(us.currency, 'USD');
  assert.equal(us.preferredProvider, 'paddle');
  assert.equal(us.activeProvider, 'paddle');
  assert.equal(us.gatewayName, 'Paddle');

  const pkFallback = selectPaymentRoute('PK', {
    safepay: false,
    paddle: true,
    lemonsqueezy: false,
    stripe: false,
  });
  assert.equal(pkFallback.activeProvider, 'paddle');

  const noneConfigured = selectPaymentRoute('GB', {
    safepay: false,
    paddle: false,
    lemonsqueezy: false,
    stripe: false,
  });
  assert.equal(noneConfigured.activeProvider, 'none');
});
