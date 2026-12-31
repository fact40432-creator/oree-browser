export type ProPlatform = 'android' | 'apple';
export type ProBillingCycle = 'monthly' | 'yearly';
export type ProCurrency = 'USD' | 'PKR';

export interface ProPlanQuote {
  platform: ProPlatform;
  billingCycle: ProBillingCycle;
  currency: ProCurrency;
  platformLabel: string;
  priceLabel: string;
  periodLabel: '/month' | '/year';
  shortSuffix: '/mo' | '/yr';
  yearlyLabel: string;
  monthlyLabel: string;
  savingsBadge: string;
  unitAmountCents: number;
  pkrAmount: number;
  productTitle: string;
  description: string;
}

const PRO_QUOTES: Record<ProCurrency, Record<ProPlatform, Record<ProBillingCycle, ProPlanQuote>>> = {
  USD: {
    android: {
      monthly: {
        platform: 'android',
        billingCycle: 'monthly',
        currency: 'USD',
        platformLabel: 'Android',
        priceLabel: '$1',
        periodLabel: '/month',
        shortSuffix: '/mo',
        monthlyLabel: 'Monthly ($1)',
        yearlyLabel: 'Yearly ($10 · Save $2)',
        savingsBadge: 'Save $2',
        unitAmountCents: 100,
        pkrAmount: 280,
        productTitle: 'Oree Browser Pro for Android (Monthly)',
        description:
          'Performance Unlocker, 120Hz engine boost, encrypted Spaces sync, and custom tracker filters.',
      },
      yearly: {
        platform: 'android',
        billingCycle: 'yearly',
        currency: 'USD',
        platformLabel: 'Android',
        priceLabel: '$10',
        periodLabel: '/year',
        shortSuffix: '/yr',
        monthlyLabel: 'Monthly ($1)',
        yearlyLabel: 'Yearly ($10 · Save $2)',
        savingsBadge: 'Save $2',
        unitAmountCents: 1000,
        pkrAmount: 2800,
        productTitle: 'Oree Browser Pro for Android (Annual)',
        description:
          'Performance Unlocker, 120Hz engine boost, encrypted Spaces sync, and custom tracker filters.',
      },
    },
    apple: {
      monthly: {
        platform: 'apple',
        billingCycle: 'monthly',
        currency: 'USD',
        platformLabel: 'Apple iOS',
        priceLabel: '$5',
        periodLabel: '/month',
        shortSuffix: '/mo',
        monthlyLabel: 'Monthly ($5)',
        yearlyLabel: 'Yearly ($30 · Save $30)',
        savingsBadge: 'Save $30',
        unitAmountCents: 500,
        pkrAmount: 1400,
        productTitle: 'Oree Browser Pro for Apple iOS (Monthly)',
        description:
          'iPhone & iPad Pro Unlocker, 120Hz WebKit boost, encrypted Spaces sync, and Files video saver.',
      },
      yearly: {
        platform: 'apple',
        billingCycle: 'yearly',
        currency: 'USD',
        platformLabel: 'Apple iOS',
        priceLabel: '$30',
        periodLabel: '/year',
        shortSuffix: '/yr',
        monthlyLabel: 'Monthly ($5)',
        yearlyLabel: 'Yearly ($30 · Save $30)',
        savingsBadge: 'Save $30',
        unitAmountCents: 3000,
        pkrAmount: 8400,
        productTitle: 'Oree Browser Pro for Apple iOS (Annual)',
        description:
          'iPhone & iPad Pro Unlocker, 120Hz WebKit boost, encrypted Spaces sync, and Files video saver.',
      },
    },
  },
  PKR: {
    android: {
      monthly: {
        platform: 'android',
        billingCycle: 'monthly',
        currency: 'PKR',
        platformLabel: 'Android',
        priceLabel: 'Rs 280',
        periodLabel: '/month',
        shortSuffix: '/mo',
        monthlyLabel: 'Monthly (Rs 280)',
        yearlyLabel: 'Yearly (Rs 2,800 · Save Rs 560)',
        savingsBadge: 'Save Rs 560',
        unitAmountCents: 100,
        pkrAmount: 280,
        productTitle: 'Oree Browser Pro for Android (Monthly - PKR)',
        description:
          'Performance Unlocker, 120Hz engine boost, encrypted Spaces sync, and custom tracker filters.',
      },
      yearly: {
        platform: 'android',
        billingCycle: 'yearly',
        currency: 'PKR',
        platformLabel: 'Android',
        priceLabel: 'Rs 2,800',
        periodLabel: '/year',
        shortSuffix: '/yr',
        monthlyLabel: 'Monthly (Rs 280)',
        yearlyLabel: 'Yearly (Rs 2,800 · Save Rs 560)',
        savingsBadge: 'Save Rs 560',
        unitAmountCents: 1000,
        pkrAmount: 2800,
        productTitle: 'Oree Browser Pro for Android (Annual - PKR)',
        description:
          'Performance Unlocker, 120Hz engine boost, encrypted Spaces sync, and custom tracker filters.',
      },
    },
    apple: {
      monthly: {
        platform: 'apple',
        billingCycle: 'monthly',
        currency: 'PKR',
        platformLabel: 'Apple iOS',
        priceLabel: 'Rs 1,400',
        periodLabel: '/month',
        shortSuffix: '/mo',
        monthlyLabel: 'Monthly (Rs 1,400)',
        yearlyLabel: 'Yearly (Rs 8,400 · Save Rs 8,400)',
        savingsBadge: 'Save Rs 8,400',
        unitAmountCents: 500,
        pkrAmount: 1400,
        productTitle: 'Oree Browser Pro for Apple iOS (Monthly - PKR)',
        description:
          'iPhone & iPad Pro Unlocker, 120Hz WebKit boost, encrypted Spaces sync, and Files video saver.',
      },
      yearly: {
        platform: 'apple',
        billingCycle: 'yearly',
        currency: 'PKR',
        platformLabel: 'Apple iOS',
        priceLabel: 'Rs 8,400',
        periodLabel: '/year',
        shortSuffix: '/yr',
        monthlyLabel: 'Monthly (Rs 1,400)',
        yearlyLabel: 'Yearly (Rs 8,400 · Save Rs 8,400)',
        savingsBadge: 'Save Rs 8,400',
        unitAmountCents: 3000,
        pkrAmount: 8400,
        productTitle: 'Oree Browser Pro for Apple iOS (Annual - PKR)',
        description:
          'iPhone & iPad Pro Unlocker, 120Hz WebKit boost, encrypted Spaces sync, and Files video saver.',
      },
    },
  },
};

export function normalizeProPlatform(input: unknown): ProPlatform {
  if (input === 'apple' || input === 'ios') {
    return 'apple';
  }
  return 'android';
}

export function getProPricing(
  platform: ProPlatform,
  billingCycle: ProBillingCycle,
  currency: ProCurrency = 'USD'
): ProPlanQuote {
  return PRO_QUOTES[currency][platform][billingCycle];
}
