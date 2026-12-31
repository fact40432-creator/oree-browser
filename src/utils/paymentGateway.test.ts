import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { extractLemonWebhookGrant, verifyLemonSqueezySignature } from './paymentGateway';

test('verifyLemonSqueezySignature accepts valid HMAC-SHA256 digest and rejects tampering', () => {
  const secret = 'oree-lemon-secret-123';
  const rawBody = Buffer.from(JSON.stringify({ meta: { event_name: 'order_created' } }), 'utf8');
  const validSig = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');

  assert.equal(verifyLemonSqueezySignature(rawBody, validSig, secret), true);
  assert.equal(verifyLemonSqueezySignature(rawBody, '0'.repeat(64), secret), false);
  assert.equal(verifyLemonSqueezySignature(rawBody, undefined, secret), false);
});

test('extractLemonWebhookGrant activates Oree Pro for paid events and deactivates on expiry', () => {
  const activate = extractLemonWebhookGrant({
    meta: {
      event_name: 'subscription_payment_success',
      custom_data: { uid: 'user-abc', plan: 'yearly', platform: 'apple' },
    },
    data: {
      id: 'sub_99',
      attributes: { user_email: 'buyer@example.com', status: 'active' },
    },
  });

  assert.equal(activate.action, 'activate');
  assert.equal(activate.uid, 'user-abc');
  assert.equal(activate.plan, 'yearly');
  assert.equal(activate.platform, 'apple');
  assert.equal(activate.email, 'buyer@example.com');

  const expire = extractLemonWebhookGrant({
    meta: {
      event_name: 'subscription_expired',
      custom_data: { uid: 'user-abc', plan: 'monthly' },
    },
    data: { id: 'sub_99', attributes: { user_email: 'buyer@example.com' } },
  });

  assert.equal(expire.action, 'deactivate');
  assert.equal(expire.subscriptionId, 'sub_99');
});
