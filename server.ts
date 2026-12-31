import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import { getApp, getApps, initializeApp as initializeAdminApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import Stripe from 'stripe';
import {
  extractLemonWebhookGrant,
  verifyLemonSqueezySignature,
  verifyPaddleSignature,
  verifySafepaySignature,
  type PaymentProvider,
} from './src/utils/paymentGateway.ts';
import {
  normalizeCountryCode,
  selectPaymentRoute,
  type ConfiguredPaymentProviders,
} from './src/utils/paymentRouting.ts';
import { getProPricing, normalizeProPlatform } from './src/utils/proPricing.ts';
import {
  ADMIN_EMAIL,
  checkAndroidUpdateStatus,
  DEFAULT_ANDROID_RELEASE,
  isSafeHttpsUrl,
  validateReleaseInput,
  type AndroidReleaseManifest,
} from './src/utils/releaseManifest.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface FirebaseAppletConfig {
  projectId: string;
  firestoreDatabaseId?: string;
}

function loadFirebaseConfig(): FirebaseAppletConfig {
  const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
  const raw = fs.readFileSync(configPath, 'utf8');
  return JSON.parse(raw) as FirebaseAppletConfig;
}

const firebaseConfig = loadFirebaseConfig();
const adminApp = getApps().length
  ? getApp()
  : initializeAdminApp({ projectId: firebaseConfig.projectId });
const adminAuth = getAdminAuth(adminApp);

const safepayApiKey = process.env.SAFEPAY_API_KEY?.trim() || '';
const safepaySecretKey = process.env.SAFEPAY_SECRET_KEY?.trim() || '';
const safepayWebhookSecret = process.env.SAFEPAY_WEBHOOK_SECRET?.trim() || '';
const safepayEnv =
  process.env.SAFEPAY_ENVIRONMENT?.trim().toLowerCase() === 'sandbox' ? 'sandbox' : 'production';
const safepayConfigured = Boolean(safepayApiKey && safepaySecretKey);

const paddleApiKey = process.env.PADDLE_API_KEY?.trim() || '';
const paddleWebhookSecret = process.env.PADDLE_WEBHOOK_SECRET?.trim() || '';
const paddlePriceMonthly = process.env.PADDLE_PRICE_ID_MONTHLY?.trim() || '';
const paddlePriceYearly = process.env.PADDLE_PRICE_ID_YEARLY?.trim() || '';
const paddlePriceAppleMonthly = process.env.PADDLE_PRICE_ID_APPLE_MONTHLY?.trim() || '';
const paddlePriceAppleYearly = process.env.PADDLE_PRICE_ID_APPLE_YEARLY?.trim() || '';
const paddleEnv =
  process.env.PADDLE_ENVIRONMENT?.trim().toLowerCase() === 'sandbox' ? 'sandbox' : 'production';
const paddleConfigured = Boolean(
  paddleApiKey &&
    (paddlePriceMonthly || paddlePriceYearly || paddlePriceAppleMonthly || paddlePriceAppleYearly)
);

const lemonApiKey = process.env.LEMONSQUEEZY_API_KEY?.trim() || '';
const lemonStoreId = process.env.LEMONSQUEEZY_STORE_ID?.trim() || '';
const lemonVariantMonthly = process.env.LEMONSQUEEZY_VARIANT_ID_MONTHLY?.trim() || '';
const lemonVariantYearly = process.env.LEMONSQUEEZY_VARIANT_ID_YEARLY?.trim() || '';
const lemonVariantAppleMonthly = process.env.LEMONSQUEEZY_VARIANT_ID_APPLE_MONTHLY?.trim() || '';
const lemonVariantAppleYearly = process.env.LEMONSQUEEZY_VARIANT_ID_APPLE_YEARLY?.trim() || '';
const lemonWebhookSecret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET?.trim() || '';
const lemonConfigured = Boolean(
  lemonApiKey &&
    lemonStoreId &&
    (lemonVariantMonthly || lemonVariantYearly || lemonVariantAppleMonthly || lemonVariantAppleYearly)
);

const stripeSecretKey = process.env.STRIPE_SECRET_KEY?.trim() || '';
const stripeWebhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim() || '';
const stripe = stripeSecretKey ? new Stripe(stripeSecretKey) : null;

const configuredProviders: ConfiguredPaymentProviders = {
  safepay: safepayConfigured,
  paddle: paddleConfigured,
  lemonsqueezy: lemonConfigured,
  stripe: Boolean(stripe),
};

const activePaymentProvider: PaymentProvider = paddleConfigured
  ? 'paddle'
  : safepayConfigured
    ? 'safepay'
    : lemonConfigured
      ? 'lemonsqueezy'
      : stripe
        ? 'stripe'
        : 'none';

// Process-scoped HMAC key fallback when OREE_LICENSE_SIGNING_SECRET is unset
const LICENSE_SECRET =
  process.env.OREE_LICENSE_SIGNING_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

interface VerifiedSubscription {
  uid: string;
  email: string;
  plan: 'pro';
  billingCycle: 'monthly' | 'yearly';
  status: 'active';
  expiresAt: string;
  licenseKey: string;
  providerSubscriptionId?: string;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
}

const verifiedSubscriptions = new Map<string, VerifiedSubscription>();

function buildLicenseKey(uid: string, cycle: 'monthly' | 'yearly'): string {
  const sig = crypto
    .createHmac('sha256', LICENSE_SECRET)
    .update(`${uid}:${cycle}:oree-pro`)
    .digest('hex')
    .slice(0, 12)
    .toUpperCase();
  return `OREE-PRO-${sig.slice(0, 4)}-${sig.slice(4, 8)}-${sig.slice(8, 12)}`;
}

interface FirestoreFieldValue {
  stringValue?: string;
  integerValue?: string;
  booleanValue?: boolean;
  timestampValue?: string;
}

function parseFirestoreReleaseDoc(
  fields: Record<string, FirestoreFieldValue> | undefined
): AndroidReleaseManifest | null {
  if (!fields) return null;
  const candidate: AndroidReleaseManifest = {
    channelId: fields.channelId?.stringValue || 'android-latest',
    version: fields.version?.stringValue || '',
    versionCode: Number(fields.versionCode?.integerValue ?? 0),
    minSupportedVersionCode: Number(fields.minSupportedVersionCode?.integerValue ?? 1),
    mandatory: Boolean(fields.mandatory?.booleanValue),
    apkUrl: fields.apkUrl?.stringValue || '',
    sizeLabel: fields.sizeLabel?.stringValue || '',
    packageName: fields.packageName?.stringValue || '',
    sha256: fields.sha256?.stringValue || '',
    changelog: fields.changelog?.stringValue || '',
    updatedAt: fields.updatedAt?.timestampValue || new Date().toISOString(),
  };

  if (!isSafeHttpsUrl(candidate.apkUrl)) {
    return null;
  }
  const check = validateReleaseInput(candidate);
  if (!check.valid) {
    return null;
  }
  return candidate;
}

async function fetchLatestAndroidRelease(): Promise<AndroidReleaseManifest> {
  const dbId = encodeURIComponent(firebaseConfig.firestoreDatabaseId || '(default)');
  const projectId = encodeURIComponent(firebaseConfig.projectId);
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${dbId}/documents/app_releases/android-latest`;

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(2500) });
    if (!res.ok) {
      return DEFAULT_ANDROID_RELEASE;
    }
    const data = (await res.json()) as { fields?: Record<string, FirestoreFieldValue> };
    return parseFirestoreReleaseDoc(data.fields) || DEFAULT_ANDROID_RELEASE;
  } catch {
    return DEFAULT_ANDROID_RELEASE;
  }
}

interface VerifiedCaller {
  uid: string;
  email: string;
  emailVerified: boolean;
}

async function verifyBearerUser(req: Request): Promise<VerifiedCaller | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) return null;

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    return {
      uid: decoded.uid,
      email: decoded.email || '',
      emailVerified: Boolean(decoded.email_verified),
    };
  } catch {
    return null;
  }
}

function detectRequestCountry(req: Request): string {
  const candidates = [
    req.headers['cf-ipcountry'],
    req.headers['x-vercel-ip-country'],
    req.headers['x-country-code'],
    req.headers['cloudfront-viewer-country'],
    req.headers['x-appengine-country'],
  ];
  for (const raw of candidates) {
    const val = Array.isArray(raw) ? raw[0] : raw;
    const code = normalizeCountryCode(val);
    if (code) return code;
  }
  return '';
}

function resolveTrustedOrigin(req: Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && configured !== 'MY_APP_URL') {
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin;
      }
    } catch {
      // Fallback to host header below
    }
  }
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000';
  const cleanHost = String(Array.isArray(host) ? host[0] : host).replace(/[^a-zA-Z0-9.:-]/g, '');
  const proto = String(req.headers['x-forwarded-proto'] || 'http') === 'https' ? 'https' : 'http';
  return `${proto}://${cleanHost}`;
}

async function findLemonSqueezyActiveSubscription(
  uid: string,
  email: string
): Promise<VerifiedSubscription | null> {
  if (!lemonApiKey || !email) return null;

  try {
    const url = `https://api.lemonsqueezy.com/v1/subscriptions?filter[user_email]=${encodeURIComponent(
      email
    )}`;
    const res = await fetch(url, {
      headers: {
        Accept: 'application/vnd.api+json',
        Authorization: `Bearer ${lemonApiKey}`,
      },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;

    const json = (await res.json()) as {
      data?: Array<{
        id: string;
        attributes?: {
          status?: string;
          variant_id?: number | string;
          renews_at?: string;
        };
      }>;
    };

    const active = json.data?.find(
      (item) => item.attributes?.status === 'active' || item.attributes?.status === 'on_trial'
    );
    if (!active) return null;

    const variantIdStr = String(active.attributes?.variant_id || '');
    const billingCycle = variantIdStr === lemonVariantYearly ? 'yearly' : 'monthly';
    const expiresAt =
      active.attributes?.renews_at ||
      new Date(Date.now() + (billingCycle === 'yearly' ? 365 : 30) * 86400 * 1000).toISOString();

    const record: VerifiedSubscription = {
      uid,
      email,
      plan: 'pro',
      billingCycle,
      status: 'active',
      expiresAt,
      licenseKey: buildLicenseKey(uid, billingCycle),
      providerSubscriptionId: active.id,
    };
    verifiedSubscriptions.set(uid, record);
    return record;
  } catch {
    return null;
  }
}

async function findActiveSubscription(
  uid: string,
  email: string
): Promise<VerifiedSubscription | null> {
  const cached = verifiedSubscriptions.get(uid);
  if (cached) return cached;

  if (lemonConfigured) {
    const lemonSub = await findLemonSqueezyActiveSubscription(uid, email);
    if (lemonSub) return lemonSub;
  }

  if (!stripe || !email) return null;

  try {
    const customers = await stripe.customers.list({ email, limit: 3 });
    for (const customer of customers.data) {
      const subs = await stripe.subscriptions.list({
        customer: customer.id,
        status: 'active',
        limit: 3,
      });
      const active = subs.data[0];
      if (active) {
        const interval = active.items.data[0]?.price?.recurring?.interval;
        const billingCycle = interval === 'year' ? 'yearly' : 'monthly';
        const periodEnd = active.items.data[0]?.current_period_end;
        const expiresAt = periodEnd
          ? new Date(periodEnd * 1000).toISOString()
          : new Date(Date.now() + 30 * 86400 * 1000).toISOString();
        const record: VerifiedSubscription = {
          uid,
          email,
          plan: 'pro',
          billingCycle,
          status: 'active',
          expiresAt,
          licenseKey: buildLicenseKey(uid, billingCycle),
          stripeCustomerId: customer.id,
          stripeSubscriptionId: active.id,
        };
        verifiedSubscriptions.set(uid, record);
        return record;
      }
    }
  } catch {
    return null;
  }

  return null;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Safepay webhook (Pakistan PKR payments: JazzCash, Easypaisa, Raast, local cards)
  app.post(
    '/api/webhooks/safepay',
    express.raw({ type: 'application/json' }),
    (req: Request, res: Response) => {
      if (!safepayWebhookSecret) {
        res.status(503).json({ error: 'Safepay webhooks are not configured.' });
        return;
      }
      const sigHeader = req.headers['x-sfpy-signature'];
      const sigStr = typeof sigHeader === 'string' ? sigHeader : undefined;
      if (!verifySafepaySignature(req.body as Buffer, sigStr, safepayWebhookSecret)) {
        res.status(400).json({ error: 'Invalid Safepay signature.' });
        return;
      }
      try {
        const payload = JSON.parse((req.body as Buffer).toString('utf8')) as {
          type?: string;
          data?: {
            tracker?: string;
            metadata?: { uid?: string; plan?: string; email?: string };
          };
        };
        const uid = String(payload.data?.metadata?.uid || '').trim();
        const cycle = payload.data?.metadata?.plan === 'yearly' ? 'yearly' : 'monthly';
        const email = String(payload.data?.metadata?.email || '').trim();
        if (uid && (payload.type === 'payment.succeeded' || payload.type === 'subscription.active')) {
          const durationDays = cycle === 'yearly' ? 365 : 30;
          verifiedSubscriptions.set(uid, {
            uid,
            email,
            plan: 'pro',
            billingCycle: cycle,
            status: 'active',
            expiresAt: new Date(Date.now() + durationDays * 86400 * 1000).toISOString(),
            licenseKey: buildLicenseKey(uid, cycle),
            providerSubscriptionId: payload.data?.tracker,
          });
        }
      } catch {
        res.status(400).json({ error: 'Malformed Safepay webhook payload.' });
        return;
      }
      res.json({ received: true });
    }
  );

  // Paddle webhook (Global USD Merchant of Record payments)
  app.post(
    '/api/webhooks/paddle',
    express.raw({ type: 'application/json' }),
    (req: Request, res: Response) => {
      if (!paddleWebhookSecret) {
        res.status(503).json({ error: 'Paddle webhooks are not configured.' });
        return;
      }
      const sigHeader = req.headers['paddle-signature'];
      const sigStr = typeof sigHeader === 'string' ? sigHeader : undefined;
      if (!verifyPaddleSignature(req.body as Buffer, sigStr, paddleWebhookSecret)) {
        res.status(400).json({ error: 'Invalid Paddle signature.' });
        return;
      }
      try {
        const payload = JSON.parse((req.body as Buffer).toString('utf8')) as {
          event_type?: string;
          data?: {
            id?: string;
            custom_data?: { uid?: string; plan?: string; email?: string };
          };
        };
        const eventType = payload.event_type || '';
        const uid = String(payload.data?.custom_data?.uid || '').trim();
        const cycle = payload.data?.custom_data?.plan === 'yearly' ? 'yearly' : 'monthly';
        const email = String(payload.data?.custom_data?.email || '').trim();
        if (
          uid &&
          (eventType === 'transaction.completed' ||
            eventType === 'subscription.activated' ||
            eventType === 'subscription.created')
        ) {
          const durationDays = cycle === 'yearly' ? 365 : 30;
          verifiedSubscriptions.set(uid, {
            uid,
            email,
            plan: 'pro',
            billingCycle: cycle,
            status: 'active',
            expiresAt: new Date(Date.now() + durationDays * 86400 * 1000).toISOString(),
            licenseKey: buildLicenseKey(uid, cycle),
            providerSubscriptionId: payload.data?.id,
          });
        } else if (uid && eventType === 'subscription.canceled') {
          verifiedSubscriptions.delete(uid);
        }
      } catch {
        res.status(400).json({ error: 'Malformed Paddle webhook payload.' });
        return;
      }
      res.json({ received: true });
    }
  );

  // Lemon Squeezy webhook requires raw body BEFORE express.json()
  app.post(
    '/api/webhooks/lemonsqueezy',
    express.raw({ type: 'application/json' }),
    (req: Request, res: Response) => {
      if (!lemonWebhookSecret) {
        res.status(503).json({ error: 'Lemon Squeezy webhooks are not configured.' });
        return;
      }

      const sig = req.headers['x-signature'];
      const signatureStr = typeof sig === 'string' ? sig : undefined;
      if (!verifyLemonSqueezySignature(req.body as Buffer, signatureStr, lemonWebhookSecret)) {
        res.status(400).json({ error: 'Invalid Lemon Squeezy signature.' });
        return;
      }

      try {
        const payload = JSON.parse((req.body as Buffer).toString('utf8'));
        const grant = extractLemonWebhookGrant(payload);
        if (grant.action === 'activate' && grant.uid) {
          const durationDays = grant.plan === 'yearly' ? 365 : 30;
          verifiedSubscriptions.set(grant.uid, {
            uid: grant.uid,
            email: grant.email,
            plan: 'pro',
            billingCycle: grant.plan,
            status: 'active',
            expiresAt: new Date(Date.now() + durationDays * 86400 * 1000).toISOString(),
            licenseKey: buildLicenseKey(grant.uid, grant.plan),
            providerSubscriptionId: grant.subscriptionId,
          });
        } else if (grant.action === 'deactivate') {
          for (const [uid, record] of verifiedSubscriptions.entries()) {
            if (
              (grant.uid && uid === grant.uid) ||
              (grant.subscriptionId && record.providerSubscriptionId === grant.subscriptionId)
            ) {
              verifiedSubscriptions.delete(uid);
            }
          }
        }
      } catch {
        res.status(400).json({ error: 'Malformed Lemon Squeezy webhook payload.' });
        return;
      }

      res.json({ received: true });
    }
  );

  // Stripe webhook requires raw body BEFORE express.json()
  app.post('/api/webhooks/stripe', express.raw({ type: 'application/json' }), (req: Request, res: Response) => {
    if (!stripe || !stripeWebhookSecret) {
      res.status(503).json({ error: 'Stripe webhooks are not configured.' });
      return;
    }

    const sig = req.headers['stripe-signature'];
    if (typeof sig !== 'string') {
      res.status(400).json({ error: 'Missing stripe-signature header.' });
      return;
    }

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(req.body as Buffer, sig, stripeWebhookSecret);
    } catch {
      res.status(400).json({ error: 'Invalid webhook signature.' });
      return;
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const uid = session.client_reference_id || session.metadata?.uid || '';
      const email = session.customer_details?.email || session.customer_email || '';
      const cycle = session.metadata?.plan === 'yearly' ? 'yearly' : 'monthly';
      if (uid && session.payment_status === 'paid') {
        const durationDays = cycle === 'yearly' ? 365 : 30;
        verifiedSubscriptions.set(uid, {
          uid,
          email,
          plan: 'pro',
          billingCycle: cycle,
          status: 'active',
          expiresAt: new Date(Date.now() + durationDays * 86400 * 1000).toISOString(),
          licenseKey: buildLicenseKey(uid, cycle),
          stripeCustomerId: typeof session.customer === 'string' ? session.customer : undefined,
          stripeSubscriptionId:
            typeof session.subscription === 'string' ? session.subscription : undefined,
        });
      }
    } else if (event.type === 'customer.subscription.deleted') {
      const sub = event.data.object as Stripe.Subscription;
      for (const [uid, record] of verifiedSubscriptions.entries()) {
        if (record.stripeSubscriptionId === sub.id) {
          verifiedSubscriptions.delete(uid);
        }
      }
    }

    res.json({ received: true });
  });

  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      paymentProvider: activePaymentProvider,
      paymentConfigured: activePaymentProvider !== 'none',
      stripeConfigured: Boolean(stripe),
      providersConfigured: configuredProviders,
    });
  });

  app.get('/api/geo', (req: Request, res: Response) => {
    const queryCode = normalizeCountryCode(req.query.country);
    const detected = queryCode || detectRequestCountry(req);
    const route = selectPaymentRoute(detected || 'US', configuredProviders);
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      detectedCountry: detected || null,
      ...route,
      providersConfigured: configuredProviders,
    });
  });

  // Public Android app auto-update feed (/version.json and /api/app-update)
  app.get(['/version.json', '/api/app-update'], async (req: Request, res: Response) => {
    const latest = await fetchLatestAndroidRelease();
    const rawCurrent = req.query.currentVersionCode;
    const parsedCurrent =
      typeof rawCurrent === 'string' && /^\d+$/.test(rawCurrent) ? Number(rawCurrent) : null;
    const status = checkAndroidUpdateStatus(latest, parsedCurrent);

    res.setHeader('Cache-Control', 'public, max-age=60');
    res.json({
      ...latest,
      updateAvailable: status.updateAvailable,
      mandatoryUpdate: status.mandatory,
    });
  });

  app.get('/api/subscription/status', async (req: Request, res: Response) => {
    const caller = await verifyBearerUser(req);
    if (!caller) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const active = await findActiveSubscription(caller.uid, caller.email);
    const isAdmin = caller.email === ADMIN_EMAIL && caller.emailVerified;

    if (active) {
      res.json({
        authenticated: true,
        uid: caller.uid,
        email: caller.email,
        isAdmin,
        paymentProvider: activePaymentProvider,
        paymentConfigured: activePaymentProvider !== 'none',
        stripeConfigured: Boolean(stripe),
        plan: 'pro',
        billingCycle: active.billingCycle,
        status: 'active',
        expiresAt: active.expiresAt,
        licenseKey: active.licenseKey,
      });
      return;
    }

    res.json({
      authenticated: true,
      uid: caller.uid,
      email: caller.email,
      isAdmin,
      paymentProvider: activePaymentProvider,
      paymentConfigured: activePaymentProvider !== 'none',
      stripeConfigured: Boolean(stripe),
      plan: 'free',
      billingCycle: null,
      status: 'inactive',
      expiresAt: null,
      licenseKey: null,
    });
  });

  app.post('/api/checkout/create-session', async (req: Request, res: Response) => {
    const caller = await verifyBearerUser(req);
    if (!caller) {
      res.status(401).json({ error: 'Please sign in with Google first.' });
      return;
    }

    const plan = req.body?.plan === 'yearly' ? 'yearly' : 'monthly';
    const platform = normalizeProPlatform(req.body?.platform);
    const requestedCountry = normalizeCountryCode(req.body?.countryCode) || detectRequestCountry(req) || 'US';
    const route = selectPaymentRoute(requestedCountry, configuredProviders);
    const quote = getProPricing(platform, plan, route.currency);
    const origin = resolveTrustedOrigin(req);

    // 1. Pakistan (PK) -> Safepay PKR checkout (JazzCash, Easypaisa, Raast, Pakistani Cards)
    if (route.activeProvider === 'safepay' && safepayConfigured) {
      const apiBase =
        safepayEnv === 'sandbox' ? 'https://sandbox.api.getsafepay.com' : 'https://api.getsafepay.com';
      const checkoutBase =
        safepayEnv === 'sandbox' ? 'https://sandbox.api.getsafepay.com' : 'https://getsafepay.com';
      try {
        const initRes = await fetch(`${apiBase}/order/v1/init`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            client: safepayApiKey,
            amount: quote.pkrAmount,
            currency: 'PKR',
            environment: safepayEnv,
          }),
          signal: AbortSignal.timeout(6000),
        });
        const initJson = (await initRes.json()) as { data?: { token?: string } };
        const tracker = initJson.data?.token;
        if (!initRes.ok || !tracker) {
          res.status(502).json({ error: 'Unable to initialize Safepay checkout.' });
          return;
        }
        const redirectUrl = `${checkoutBase}/checkout/pay?env=${safepayEnv}&beacon=${encodeURIComponent(
          tracker
        )}&source=custom&redirect_url=${encodeURIComponent(
          `${origin}/?checkout=success&provider=safepay#pro`
        )}&cancel_url=${encodeURIComponent(`${origin}/?checkout=cancel#pro`)}`;

        res.json({
          configured: true,
          paymentProvider: 'safepay',
          currency: 'PKR',
          sessionId: tracker,
          url: redirectUrl,
        });
        return;
      } catch {
        res.status(502).json({ error: 'Unable to reach Safepay checkout.' });
        return;
      }
    }

    // 2. Global (non-PK) -> Paddle USD Merchant of Record checkout
    if (route.activeProvider === 'paddle' && paddleConfigured) {
      const priceId =
        platform === 'apple'
          ? plan === 'yearly'
            ? paddlePriceAppleYearly || paddlePriceAppleMonthly
            : paddlePriceAppleMonthly || paddlePriceAppleYearly
          : plan === 'yearly'
            ? paddlePriceYearly || paddlePriceMonthly
            : paddlePriceMonthly || paddlePriceYearly;

      if (!priceId) {
        res.json({
          configured: false,
          paymentProvider: 'paddle',
          currency: 'USD',
          message: `Online ${quote.platformLabel} Paddle checkout (${quote.priceLabel}${quote.shortSuffix}) is being finalized.`,
        });
        return;
      }

      const paddleBase =
        paddleEnv === 'sandbox' ? 'https://sandbox-api.paddle.com' : 'https://api.paddle.com';
      try {
        const paddleRes = await fetch(`${paddleBase}/transactions`, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${paddleApiKey}`,
          },
          body: JSON.stringify({
            items: [{ price_id: priceId, quantity: 1 }],
            custom_data: {
              uid: caller.uid,
              email: caller.email || '',
              plan,
              platform,
            },
          }),
          signal: AbortSignal.timeout(6000),
        });
        const paddleJson = (await paddleRes.json()) as {
          data?: { id?: string; checkout?: { url?: string } };
        };
        const checkoutUrl = paddleJson.data?.checkout?.url;
        if (!paddleRes.ok || !checkoutUrl) {
          res.status(502).json({ error: 'Unable to create Paddle checkout session.' });
          return;
        }
        res.json({
          configured: true,
          paymentProvider: 'paddle',
          currency: 'USD',
          sessionId: paddleJson.data?.id || 'paddle-checkout',
          url: checkoutUrl,
        });
        return;
      } catch {
        res.status(502).json({ error: 'Unable to reach Paddle checkout.' });
        return;
      }
    }

    if (route.activeProvider === 'lemonsqueezy' && lemonConfigured) {
      const variantId =
        platform === 'apple'
          ? plan === 'yearly'
            ? lemonVariantAppleYearly || lemonVariantAppleMonthly
            : lemonVariantAppleMonthly || lemonVariantAppleYearly
          : plan === 'yearly'
            ? lemonVariantYearly || lemonVariantMonthly
            : lemonVariantMonthly || lemonVariantYearly;

      if (!variantId) {
        res.json({
          configured: false,
          paymentProvider: 'lemonsqueezy',
          message: `Online ${quote.platformLabel} checkout (${quote.priceLabel}${quote.shortSuffix}) is being finalized.`,
        });
        return;
      }

      try {
        const lemonRes = await fetch('https://api.lemonsqueezy.com/v1/checkouts', {
          method: 'POST',
          headers: {
            Accept: 'application/vnd.api+json',
            'Content-Type': 'application/vnd.api+json',
            Authorization: `Bearer ${lemonApiKey}`,
          },
          body: JSON.stringify({
            data: {
              type: 'checkouts',
              attributes: {
                product_options: {
                  redirect_url: `${origin}/?checkout=success&provider=lemonsqueezy#pro`,
                },
                checkout_data: {
                  email: caller.email || undefined,
                  custom: {
                    uid: caller.uid,
                    plan,
                    platform,
                  },
                },
              },
              relationships: {
                store: {
                  data: { type: 'stores', id: lemonStoreId },
                },
                variant: {
                  data: { type: 'variants', id: variantId },
                },
              },
            },
          }),
          signal: AbortSignal.timeout(6000),
        });

        const lemonJson = (await lemonRes.json()) as {
          data?: { id?: string; attributes?: { url?: string } };
        };
        const checkoutUrl = lemonJson.data?.attributes?.url;
        if (!lemonRes.ok || !checkoutUrl) {
          res.status(502).json({ error: 'Unable to create Lemon Squeezy checkout session.' });
          return;
        }

        res.json({
          configured: true,
          paymentProvider: 'lemonsqueezy',
          sessionId: lemonJson.data?.id || 'lemon-checkout',
          url: checkoutUrl,
        });
        return;
      } catch {
        res.status(502).json({ error: 'Unable to reach Lemon Squeezy checkout.' });
        return;
      }
    }

    if (!stripe) {
      res.json({
        configured: false,
        paymentProvider: 'none',
        recommendedProvider: route.preferredProvider,
        currency: route.currency,
        stripeConfigured: false,
        message:
          route.region === 'PK'
            ? `Pakistan checkout via Safepay (${quote.priceLabel}${quote.shortSuffix} · JazzCash, Easypaisa, Raast & Cards) is being finalized. Free browser downloads remain live today.`
            : `Global checkout via Paddle (${quote.priceLabel}${quote.shortSuffix} · Visa, Mastercard, Apple Pay & Google Pay) is being finalized. Free browser downloads remain live today.`,
      });
      return;
    }

    try {
      const configuredPriceId =
        platform === 'apple'
          ? plan === 'yearly'
            ? process.env.STRIPE_PRICE_ID_APPLE_YEARLY?.trim()
            : process.env.STRIPE_PRICE_ID_APPLE_MONTHLY?.trim()
          : plan === 'yearly'
            ? process.env.STRIPE_PRICE_ID_YEARLY?.trim()
            : process.env.STRIPE_PRICE_ID_MONTHLY?.trim();

      const lineItem: Stripe.Checkout.SessionCreateParams.LineItem = configuredPriceId
        ? { price: configuredPriceId, quantity: 1 }
        : {
            price_data: {
              currency: 'usd',
              product_data: {
                name: quote.productTitle,
                description: quote.description,
              },
              unit_amount: quote.unitAmountCents,
              recurring: {
                interval: plan === 'yearly' ? 'year' : 'month',
              },
            },
            quantity: 1,
          };

      const session = await stripe.checkout.sessions.create({
        mode: 'subscription',
        client_reference_id: caller.uid,
        customer_email: caller.email || undefined,
        metadata: {
          uid: caller.uid,
          plan,
          platform,
        },
        line_items: [lineItem],
        success_url: `${origin}/?checkout=success&session_id={CHECKOUT_SESSION_ID}#pro`,
        cancel_url: `${origin}/?checkout=cancel#pro`,
      });

      res.json({
        configured: true,
        paymentProvider: 'stripe',
        stripeConfigured: true,
        sessionId: session.id,
        url: session.url,
      });
    } catch {
      res.status(502).json({ error: 'Unable to create checkout session.' });
    }
  });

  app.post('/api/checkout/verify-session', async (req: Request, res: Response) => {
    const caller = await verifyBearerUser(req);
    if (!caller) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId.trim() : '';
    if (!/^cs_[a-zA-Z0-9_]+$/.test(sessionId)) {
      res.status(400).json({ error: 'Invalid checkout session identifier.' });
      return;
    }

    if (!stripe) {
      res.status(503).json({ error: 'Stripe verification is not enabled.' });
      return;
    }

    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      const sessionUid = session.client_reference_id || session.metadata?.uid;
      if (sessionUid !== caller.uid || session.payment_status !== 'paid') {
        res.status(403).json({ error: 'Payment session is incomplete or belongs to another account.' });
        return;
      }

      const cycle = session.metadata?.plan === 'yearly' ? 'yearly' : 'monthly';
      const durationDays = cycle === 'yearly' ? 365 : 30;
      const record: VerifiedSubscription = {
        uid: caller.uid,
        email: caller.email,
        plan: 'pro',
        billingCycle: cycle,
        status: 'active',
        expiresAt: new Date(Date.now() + durationDays * 86400 * 1000).toISOString(),
        licenseKey: buildLicenseKey(caller.uid, cycle),
        stripeCustomerId: typeof session.customer === 'string' ? session.customer : undefined,
        stripeSubscriptionId:
          typeof session.subscription === 'string' ? session.subscription : undefined,
      };
      verifiedSubscriptions.set(caller.uid, record);

      res.json({
        authenticated: true,
        uid: caller.uid,
        email: caller.email,
        isAdmin: caller.email === ADMIN_EMAIL && caller.emailVerified,
        paymentProvider: 'stripe',
        paymentConfigured: true,
        stripeConfigured: true,
        plan: 'pro',
        billingCycle: record.billingCycle,
        status: 'active',
        expiresAt: record.expiresAt,
        licenseKey: record.licenseKey,
      });
    } catch {
      res.status(502).json({ error: 'Failed to verify Stripe Checkout session.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      if (
        /\.(apk|ipa|aab|zip|gz|json|xml|txt|js|css|map|png|jpg|jpeg|webp|svg|ico)$/i.test(req.path)
      ) {
        res.status(404).send('Not found');
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Oree Browser server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
