import test from 'node:test';
import assert from 'node:assert/strict';
import { getProPricing, normalizeProPlatform } from './proPricing';

test('getProPricing returns Android $1/mo and $10/yr plans accurately', () => {
  const monthly = getProPricing('android', 'monthly');
  assert.equal(monthly.priceLabel, '$1');
  assert.equal(monthly.unitAmountCents, 100);
  assert.equal(monthly.periodLabel, '/month');

  const yearly = getProPricing('android', 'yearly');
  assert.equal(yearly.priceLabel, '$10');
  assert.equal(yearly.unitAmountCents, 1000);
  assert.equal(yearly.periodLabel, '/year');
  assert.equal(yearly.savingsBadge, 'Save $2');
});

test('getProPricing returns Apple iOS $5/mo and $30/yr plans accurately', () => {
  const monthly = getProPricing('apple', 'monthly');
  assert.equal(monthly.platformLabel, 'Apple iOS');
  assert.equal(monthly.priceLabel, '$5');
  assert.equal(monthly.unitAmountCents, 500);
  assert.equal(monthly.periodLabel, '/month');

  const yearly = getProPricing('apple', 'yearly');
  assert.equal(yearly.platformLabel, 'Apple iOS');
  assert.equal(yearly.priceLabel, '$30');
  assert.equal(yearly.unitAmountCents, 3000);
  assert.equal(yearly.periodLabel, '/year');
  assert.equal(yearly.savingsBadge, 'Save $30');
});

test('normalizeProPlatform maps ios and apple to apple and falls back to android', () => {
  assert.equal(normalizeProPlatform('ios'), 'apple');
  assert.equal(normalizeProPlatform('apple'), 'apple');
  assert.equal(normalizeProPlatform('android'), 'android');
  assert.equal(normalizeProPlatform(undefined), 'android');
});

test('getProPricing returns PKR amounts for Pakistan visitors', () => {
  const androidPk = getProPricing('android', 'monthly', 'PKR');
  assert.equal(androidPk.currency, 'PKR');
  assert.equal(androidPk.priceLabel, 'Rs 280');
  assert.equal(androidPk.pkrAmount, 280);

  const applePkYearly = getProPricing('apple', 'yearly', 'PKR');
  assert.equal(applePkYearly.priceLabel, 'Rs 8,400');
  assert.equal(applePkYearly.pkrAmount, 8400);
});
