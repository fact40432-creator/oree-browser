export type PaymentRegion = 'PK' | 'GLOBAL';
export type PaymentCurrency = 'PKR' | 'USD';
export type RoutedPaymentProvider =
  | 'safepay'
  | 'paddle'
  | 'lemonsqueezy'
  | 'stripe'
  | 'none';

export interface ConfiguredPaymentProviders {
  safepay: boolean;
  paddle: boolean;
  lemonsqueezy: boolean;
  stripe: boolean;
}

export interface PaymentRouteDecision {
  countryCode: string;
  region: PaymentRegion;
  currency: PaymentCurrency;
  preferredProvider: 'safepay' | 'paddle';
  activeProvider: RoutedPaymentProvider;
  gatewayName: string;
  methodsLabel: string;
}

export function normalizeCountryCode(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const cleaned = raw.trim().toUpperCase();
  if (/^[A-Z]{2}$/.test(cleaned) && cleaned !== 'XX' && cleaned !== 'T1') {
    return cleaned;
  }
  return '';
}

export function detectRegionFromCountry(countryCode: string): PaymentRegion {
  return normalizeCountryCode(countryCode) === 'PK' ? 'PK' : 'GLOBAL';
}

export function detectClientRegionFallback(
  timeZone: string | undefined,
  language: string | undefined
): PaymentRegion {
  const tz = (timeZone || '').toLowerCase();
  if (tz.includes('karachi')) {
    return 'PK';
  }
  const lang = (language || '').toLowerCase();
  if (lang.endsWith('-pk') || lang === 'ur') {
    return 'PK';
  }
  return 'GLOBAL';
}

export function selectPaymentRoute(
  countryCode: string,
  configured: ConfiguredPaymentProviders
): PaymentRouteDecision {
  const normalized = normalizeCountryCode(countryCode) || 'US';
  const region = detectRegionFromCountry(normalized);

  if (region === 'PK') {
    const activeProvider: RoutedPaymentProvider = configured.safepay
      ? 'safepay'
      : configured.paddle
        ? 'paddle'
        : configured.lemonsqueezy
          ? 'lemonsqueezy'
          : configured.stripe
            ? 'stripe'
            : 'none';

    return {
      countryCode: 'PK',
      region: 'PK',
      currency: 'PKR',
      preferredProvider: 'safepay',
      activeProvider,
      gatewayName: 'Safepay',
      methodsLabel: 'JazzCash · Easypaisa · Raast · Pakistani Cards',
    };
  }

  const activeProvider: RoutedPaymentProvider = configured.paddle
    ? 'paddle'
    : configured.lemonsqueezy
      ? 'lemonsqueezy'
      : configured.stripe
        ? 'stripe'
        : configured.safepay
          ? 'safepay'
          : 'none';

  return {
    countryCode: normalized,
    region: 'GLOBAL',
    currency: 'USD',
    preferredProvider: 'paddle',
    activeProvider,
    gatewayName: 'Paddle',
    methodsLabel: 'Visa · Mastercard · Apple Pay · Google Pay',
  };
}
