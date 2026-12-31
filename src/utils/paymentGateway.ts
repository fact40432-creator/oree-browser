import crypto from 'node:crypto';
import { normalizeProPlatform, type ProPlatform } from './proPricing';

export type PaymentProvider = 'safepay' | 'paddle' | 'lemonsqueezy' | 'stripe' | 'none';

export function verifyPaddleSignature(
  rawBody: Buffer,
  signatureHeader: string | undefined,
  webhookSecret: string
): boolean {
  if (!signatureHeader || !webhookSecret) return false;
  const parts = new Map<string, string>();
  for (const chunk of signatureHeader.split(';')) {
    const eq = chunk.indexOf('=');
    if (eq > 0) {
      parts.set(chunk.slice(0, eq).trim(), chunk.slice(eq + 1).trim());
    }
  }
  const ts = parts.get('ts');
  const h1 = parts.get('h1');
  if (!ts || !h1) return false;
  const signedPayload = `${ts}:${rawBody.toString('utf8')}`;
  const expectedHex = crypto
    .createHmac('sha256', webhookSecret)
    .update(signedPayload)
    .digest('hex');
  const expectedBuf = Buffer.from(expectedHex, 'utf8');
  const receivedBuf = Buffer.from(h1.toLowerCase(), 'utf8');
  if (expectedBuf.length !== receivedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

export function verifySafepaySignature(
  rawBody: Buffer,
  signatureHeader: string | undefined,
  webhookSecret: string
): boolean {
  if (!signatureHeader || !webhookSecret) return false;
  const expectedHex = crypto
    .createHmac('sha512', webhookSecret)
    .update(rawBody)
    .digest('hex');
  const expectedBuf = Buffer.from(expectedHex, 'utf8');
  const receivedBuf = Buffer.from(signatureHeader.trim().toLowerCase(), 'utf8');
  if (expectedBuf.length !== receivedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

export interface LemonSqueezyWebhookGrant {
  action: 'activate' | 'deactivate' | 'ignore';
  uid: string;
  email: string;
  plan: 'monthly' | 'yearly';
  platform: ProPlatform;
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
    return { action: 'ignore', uid: '', email: '', plan: 'monthly', platform: 'android' };
  }

  const obj = payload as {
    meta?: {
      event_name?: string;
      custom_data?: { uid?: string; plan?: string; platform?: string };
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
  const platform = normalizeProPlatform(obj.meta?.custom_data?.platform);
  const email = String(obj.data?.attributes?.user_email || '').trim();
  const subscriptionId = obj.data?.id ? String(obj.data.id) : undefined;

  if (
    eventName === 'order_created' ||
    eventName === 'subscription_created' ||
    eventName === 'subscription_payment_success'
  ) {
    if (!uid) {
      return { action: 'ignore', uid: '', email, plan, platform, subscriptionId };
    }
    return { action: 'activate', uid, email, plan, platform, subscriptionId };
  }

  if (eventName === 'subscription_expired' || eventName === 'subscription_cancelled') {
    return { action: 'deactivate', uid, email, plan, platform, subscriptionId };
  }

  return { action: 'ignore', uid, email, plan, platform, subscriptionId };
}
