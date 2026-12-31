import crypto from 'node:crypto';

export type PaymentProvider = 'lemonsqueezy' | 'stripe' | 'none';

export interface LemonSqueezyWebhookGrant {
  action: 'activate' | 'deactivate' | 'ignore';
  uid: string;
  email: string;
  plan: 'monthly' | 'yearly';
  subscriptionId?: string;
}

export function verifyLemonSqueezySignature(
  rawBody: Buffer,
  signatureHeader: string | undefined,
  webhookSecret: string
): boolean {
  if (!signatureHeader || !webhookSecret) {
    return false;
  }

  const expectedHex = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  const expectedBuf = Buffer.from(expectedHex, 'utf8');
  const receivedBuf = Buffer.from(signatureHeader.trim().toLowerCase(), 'utf8');

  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

export function extractLemonWebhookGrant(payload: unknown): LemonSqueezyWebhookGrant {
  if (!payload || typeof payload !== 'object') {
    return { action: 'ignore', uid: '', email: '', plan: 'monthly' };
  }

  const obj = payload as {
    meta?: {
      event_name?: string;
      custom_data?: { uid?: string; plan?: string };
    };
    data?: {
      id?: string;
      attributes?: {
        user_email?: string;
        status?: string;
      };
    };
  };

  const eventName = obj.meta?.event_name || '';
  const uid = String(obj.meta?.custom_data?.uid || '').trim();
  const plan = obj.meta?.custom_data?.plan === 'yearly' ? 'yearly' : 'monthly';
  const email = String(obj.data?.attributes?.user_email || '').trim();
  const subscriptionId = obj.data?.id ? String(obj.data.id) : undefined;

  if (
    eventName === 'order_created' ||
    eventName === 'subscription_created' ||
    eventName === 'subscription_payment_success'
  ) {
    if (!uid) {
      return { action: 'ignore', uid: '', email, plan, subscriptionId };
    }
    return { action: 'activate', uid, email, plan, subscriptionId };
  }

  if (eventName === 'subscription_expired' || eventName === 'subscription_cancelled') {
    return { action: 'deactivate', uid, email, plan, subscriptionId };
  }

  return { action: 'ignore', uid, email, plan, subscriptionId };
}
