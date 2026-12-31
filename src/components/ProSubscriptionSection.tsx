import { Check, Copy, CreditCard, ExternalLink, KeyRound, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { User } from 'firebase/auth';
import type { SubscriptionStatusState } from '../hooks/useOreeAccount';
import {
  selectPaymentRoute,
  type PaymentRegion,
} from '../utils/paymentRouting';
import {
  getProPricing,
  type ProBillingCycle,
  type ProPlatform,
} from '../utils/proPricing';

interface ProSubscriptionSectionProps {
  user: User | null;
  authBusy: boolean;
  platform: ProPlatform;
  onSelectPlatform: (platform: ProPlatform) => void;
  region: PaymentRegion;
  onSelectRegion: (region: PaymentRegion) => void;
  detectedCountryLabel?: string;
  subscription: SubscriptionStatusState;
  subscriptionLoading: boolean;
  onSignIn: () => Promise<void>;
  onStartCheckout: (
    plan: ProBillingCycle,
    platform: ProPlatform,
    countryCode: string
  ) => Promise<{
    configured: boolean;
    checkoutUrl?: string;
    message?: string;
  }>;
}

export function ProSubscriptionSection({
  user,
  authBusy,
  platform,
  onSelectPlatform,
  region,
  onSelectRegion,
  detectedCountryLabel,
  subscription,
  subscriptionLoading,
  onSignIn,
  onStartCheckout,
}: ProSubscriptionSectionProps) {
  const [billingCycle, setBillingCycle] = useState<ProBillingCycle>('monthly');
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutLink, setCheckoutLink] = useState<string | null>(null);
  const [setupMessage, setSetupMessage] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);

  const isProActive = subscription.plan === 'pro' && subscription.status === 'active';
  const isPK = region === 'PK';
  const currency = isPK ? 'PKR' : 'USD';
  const countryCode = isPK ? 'PK' : 'US';
  const activeQuote = getProPricing(platform, billingCycle, currency);
  const androidMonthly = getProPricing('android', 'monthly', currency);
  const androidYearly = getProPricing('android', 'yearly', currency);
  const appleMonthly = getProPricing('apple', 'monthly', currency);
  const appleYearly = getProPricing('apple', 'yearly', currency);
  const paymentRoute = selectPaymentRoute(countryCode, {
    safepay: true,
    paddle: true,
    lemonsqueezy: false,
    stripe: false,
  });
  const isApple = platform === 'apple';

  async function handleCheckoutClick() {
    setCheckoutBusy(true);
    setSetupMessage(null);
    setCheckoutLink(null);
    try {
      const result = await onStartCheckout(billingCycle, platform, countryCode);
      if (result.configured && result.checkoutUrl) {
        setCheckoutLink(result.checkoutUrl);
      } else if (result.message) {
        setSetupMessage(result.message);
      }
    } finally {
      setCheckoutBusy(false);
    }
  }

  async function handleCopyLicense() {
    if (!subscription.licenseKey) return;
    try {
      await navigator.clipboard.writeText(subscription.licenseKey);
    } catch {
      // Clipboard fallback ignored
    }
    setCopiedKey(true);
    window.setTimeout(() => setCopiedKey(false), 2000);
  }

  return (
    <section
      id="pro"
      className="border-t border-[#DDE2D5] bg-[#F6F7F2] py-16 sm:py-20 dark:border-[#242A1E] dark:bg-[#0B0D09]"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#525A49] dark:text-[#98A18D]">
              Account &amp; Pro Unlocker
            </p>
            <h2 className="font-display mt-2 text-2xl font-semibold tracking-tight text-[#11140E] [text-wrap:balance] sm:text-4xl dark:text-[#F2F5EC]">
              Free to browse. Unlock Pro performance &amp; cloud sync.
            </h2>
            <p className="mt-2 text-xs text-[#525A49] dark:text-[#98A18D]">
              Android: {androidMonthly.priceLabel}/mo or {androidYearly.priceLabel}/yr · Apple iOS:{' '}
              {appleMonthly.priceLabel}/mo or {appleYearly.priceLabel}/yr
            </p>
            <p className="mt-1 text-xs text-[#42493A] dark:text-[#B4BCA9]">
              Checkout via <span className="font-medium text-[#11140E] dark:text-[#AAFF00]">{paymentRoute.gatewayName}</span>
              {detectedCountryLabel ? ` (${detectedCountryLabel})` : ''} · {paymentRoute.methodsLabel}
            </p>
          </div>

          <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:items-start lg:items-end">
            {/* Country / Gateway Toggle: Pakistan (Safepay PKR) vs Global (Paddle USD) */}
            <div
              role="group"
              aria-label="Choose billing country and payment gateway"
              className="grid w-full grid-cols-2 items-center gap-1 rounded-xl border border-[#D3D9CA] bg-[#E1E6D9] p-1 sm:inline-flex sm:w-auto dark:border-[#293022] dark:bg-[#171B14]"
            >
              <button
                type="button"
                onClick={() => {
                  onSelectRegion('PK');
                  setCheckoutLink(null);
                  setSetupMessage(null);
                }}
                aria-pressed={isPK}
                className={`min-h-[40px] rounded-lg px-3 text-xs font-medium whitespace-nowrap transition-colors sm:px-3.5 ${
                  isPK
                    ? 'bg-white text-[#11140E] shadow-xs dark:bg-[#AAFF00] dark:text-[#0B0D09]'
                    : 'text-[#525A49] hover:text-[#11140E] dark:text-[#98A18D] dark:hover:text-[#F2F5EC]'
                }`}
              >
                Pakistan (PKR)
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectRegion('GLOBAL');
                  setCheckoutLink(null);
                  setSetupMessage(null);
                }}
                aria-pressed={!isPK}
                className={`min-h-[40px] rounded-lg px-3 text-xs font-medium whitespace-nowrap transition-colors sm:px-3.5 ${
                  !isPK
                    ? 'bg-white text-[#11140E] shadow-xs dark:bg-[#AAFF00] dark:text-[#0B0D09]'
                    : 'text-[#525A49] hover:text-[#11140E] dark:text-[#98A18D] dark:hover:text-[#F2F5EC]'
                }`}
              >
                Global (USD)
              </button>
            </div>

            {/* Platform Toggle: Android vs Apple iOS */}
            <div
              role="group"
              aria-label="Choose Pro device platform"
              className="grid w-full grid-cols-2 items-center gap-1 rounded-xl border border-[#D3D9CA] bg-[#E1E6D9] p-1 sm:inline-flex sm:w-auto dark:border-[#293022] dark:bg-[#171B14]"
            >
              <button
                type="button"
                onClick={() => {
                  onSelectPlatform('android');
                  setCheckoutLink(null);
                  setSetupMessage(null);
                }}
                aria-pressed={platform === 'android'}
                className={`min-h-[40px] rounded-lg px-3 text-xs font-medium whitespace-nowrap transition-colors sm:px-3.5 ${
                  platform === 'android'
                    ? 'bg-white text-[#11140E] shadow-xs dark:bg-[#AAFF00] dark:text-[#0B0D09]'
                    : 'text-[#525A49] hover:text-[#11140E] dark:text-[#98A18D] dark:hover:text-[#F2F5EC]'
                }`}
              >
                Android
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectPlatform('apple');
                  setCheckoutLink(null);
                  setSetupMessage(null);
                }}
                aria-pressed={platform === 'apple'}
                className={`min-h-[40px] rounded-lg px-3 text-xs font-medium whitespace-nowrap transition-colors sm:px-3.5 ${
                  platform === 'apple'
                    ? 'bg-white text-[#11140E] shadow-xs dark:bg-[#AAFF00] dark:text-[#0B0D09]'
                    : 'text-[#525A49] hover:text-[#11140E] dark:text-[#98A18D] dark:hover:text-[#F2F5EC]'
                }`}
              >
                Apple iOS
              </button>
            </div>

            {/* Billing Cycle Toggle */}
            <div
              role="group"
              aria-label="Choose Pro billing cycle"
              className="grid w-full grid-cols-2 items-center gap-1 rounded-xl border border-[#D3D9CA] bg-[#E1E6D9] p-1 sm:inline-flex sm:w-auto dark:border-[#293022] dark:bg-[#171B14]"
            >
              <button
                type="button"
                onClick={() => {
                  setBillingCycle('monthly');
                  setCheckoutLink(null);
                }}
                aria-pressed={billingCycle === 'monthly'}
                className={`min-h-[40px] rounded-lg px-2.5 text-xs font-medium whitespace-nowrap transition-colors sm:px-3.5 ${
                  billingCycle === 'monthly'
                    ? 'bg-white text-[#11140E] shadow-xs dark:bg-[#AAFF00] dark:text-[#0B0D09]'
                    : 'text-[#525A49] hover:text-[#11140E] dark:text-[#98A18D] dark:hover:text-[#F2F5EC]'
                }`}
              >
                {activeQuote.monthlyLabel}
              </button>
              <button
                type="button"
                onClick={() => {
                  setBillingCycle('yearly');
                  setCheckoutLink(null);
                }}
                aria-pressed={billingCycle === 'yearly'}
                className={`min-h-[40px] rounded-lg px-2.5 text-xs font-medium whitespace-nowrap transition-colors sm:px-3.5 ${
                  billingCycle === 'yearly'
                    ? 'bg-white text-[#11140E] shadow-xs dark:bg-[#AAFF00] dark:text-[#0B0D09]'
                    : 'text-[#525A49] hover:text-[#11140E] dark:text-[#98A18D] dark:hover:text-[#F2F5EC]'
                }`}
              >
                <span>
                  Yearly ({(isApple ? appleYearly : androidYearly).priceLabel})
                </span>
                <span className="hidden sm:inline">
                  {' '}
                  · {activeQuote.savingsBadge}
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Free Tier Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#DDE2D5] bg-white p-6 dark:border-[#242A1E] dark:bg-[#151912]">
            <div>
              <div className="flex items-baseline justify-between">
                <h3 className="font-display text-lg font-semibold text-[#11140E] dark:text-[#F2F5EC]">
                  Oree Standard
                </h3>
                <span className="font-mono text-2xl font-semibold text-[#11140E] tabular-nums dark:text-[#F2F5EC]">
                  {isPK ? 'Rs 0' : '$0'}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#525A49] dark:text-[#98A18D]">
                Full mobile browser with zero account required.
              </p>

              <ul className="mt-6 space-y-3 border-t border-[#DDE2D5] pt-5 text-sm text-[#42493A] dark:border-[#242A1E] dark:text-[#B4BCA9]">
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#496E00] dark:text-[#AAFF00]" aria-hidden="true" />
                  <span>Android APK, Google Play &amp; Apple iOS</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#496E00] dark:text-[#AAFF00]" aria-hidden="true" />
                  <span>Bottom thumb bar &amp; 3 isolated Spaces</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#496E00] dark:text-[#AAFF00]" aria-hidden="true" />
                  <span>Built-in tracker shield &amp; Reader Mode</span>
                </li>
              </ul>
            </div>

            <a
              href="#download"
              className="mt-7 inline-flex min-h-[46px] w-full items-center justify-center rounded-xl border border-[#DDE2D5] px-5 text-sm font-medium text-[#11140E] transition-colors hover:bg-[#F6F7F2] dark:border-[#293022] dark:text-[#F2F5EC] dark:hover:bg-[#1E2419]"
            >
              Download Free App
            </a>
          </div>

          {/* Pro Tier Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#8FD600] bg-[#ECEFE6] p-6 dark:border-[#AAFF00]/60 dark:bg-[#151912]">
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-[#11140E] dark:text-[#AAFF00]">
                  Oree Pro · {activeQuote.platformLabel}
                </h3>
                <div className="shrink-0 text-right">
                  <span className="font-mono text-2xl font-semibold text-[#11140E] tabular-nums dark:text-[#F2F5EC]">
                    {activeQuote.priceLabel}
                  </span>
                  <span className="ml-1 text-xs text-[#525A49] dark:text-[#98A18D]">
                    {activeQuote.periodLabel}
                  </span>
                </div>
              </div>
              <p className="mt-1.5 text-xs text-[#42493A] dark:text-[#B4BCA9]">
                {activeQuote.description}
              </p>

              <ul className="mt-6 space-y-3 border-t border-[#D3D9CA] pt-5 text-sm text-[#11140E] dark:border-[#242A1E] dark:text-[#D5DDD0]">
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#496E00] dark:text-[#AAFF00]" aria-hidden="true" />
                  <span>
                    {isApple
                      ? '120Hz WebKit ProMotion engine & instant tab preload'
                      : 'Performance Unlocker: 120Hz turbo & instant tab preload'}
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#496E00] dark:text-[#AAFF00]" aria-hidden="true" />
                  <span>
                    {isApple
                      ? 'Encrypted Spaces sync across iPhone, iPad & Android'
                      : 'Encrypted Spaces & bookmark sync across Android phones'}
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#496E00] dark:text-[#AAFF00]" aria-hidden="true" />
                  <span>Custom Ad/DNS filter rules &amp; premium Reader archive</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#496E00] dark:text-[#AAFF00]" aria-hidden="true" />
                  <span>
                    {isApple
                      ? 'Priority TestFlight iOS builds & Files video saver'
                      : 'Priority Pro APK builds & biometric Space lock'}
                  </span>
                </li>
              </ul>

              {user && (
                <div className="mt-5 rounded-xl border border-[#D3D9CA] bg-white px-4 py-3 text-xs dark:border-[#293022] dark:bg-[#0B0D09]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium text-[#11140E] dark:text-[#F2F5EC]">
                      {user.email}
                    </span>
                    <span className="font-mono text-[11px] font-semibold uppercase text-[#496E00] dark:text-[#AAFF00]">
                      {subscriptionLoading
                        ? 'Checking...'
                        : isProActive
                          ? 'Pro Active'
                          : 'Free Plan'}
                    </span>
                  </div>

                  {isProActive && subscription.licenseKey && (
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#DDE2D5] pt-2.5 dark:border-[#242A1E]">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <KeyRound className="h-3.5 w-3.5 shrink-0 dark:text-[#AAFF00]" aria-hidden="true" />
                        <code className="truncate font-mono text-[11px] text-[#11140E] dark:text-[#F2F5EC]">
                          {subscription.licenseKey}
                        </code>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyLicense}
                        className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg border border-[#DDE2D5] px-2.5 text-[11px] font-medium dark:border-[#293022]"
                      >
                        {copiedKey ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        <span>{copiedKey ? 'Copied' : 'Copy Key'}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="mt-6 space-y-3">
              {!user ? (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void onSignIn()}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#8FD600] bg-[#AAFF00] px-5 text-sm font-semibold text-[#0B0D09] transition-opacity hover:opacity-90 disabled:opacity-60 dark:border-transparent"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {authBusy
                      ? 'Signing in...'
                      : `Sign in to Subscribe (${activeQuote.priceLabel}${activeQuote.shortSuffix})`}
                  </span>
                </button>
              ) : isProActive ? (
                <div className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#8FD600] bg-[#AAFF00]/20 px-4 text-xs font-semibold text-[#11140E] dark:text-[#AAFF00]">
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Oree Pro active — paste your key inside Oree Mobile Settings</span>
                </div>
              ) : checkoutLink ? (
                <a
                  href={checkoutLink}
                  target="_top"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#8FD600] bg-[#AAFF00] px-5 text-sm font-semibold text-[#0B0D09] transition-opacity hover:opacity-90 dark:border-transparent"
                >
                  <span>Proceed to Secure Checkout</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  disabled={checkoutBusy}
                  onClick={() => void handleCheckoutClick()}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#8FD600] bg-[#AAFF00] px-5 text-sm font-semibold text-[#0B0D09] transition-opacity hover:opacity-90 disabled:opacity-60 dark:border-transparent"
                >
                  <CreditCard className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {checkoutBusy
                      ? 'Preparing checkout...'
                      : `Unlock ${activeQuote.platformLabel} Pro (${activeQuote.priceLabel}${activeQuote.shortSuffix})`}
                  </span>
                </button>
              )}

              {setupMessage && (
                <p
                  role="status"
                  className="rounded-xl border border-[#D3D9CA] bg-white px-3.5 py-2.5 text-xs leading-relaxed text-[#42493A] dark:border-[#293022] dark:bg-[#0B0D09] dark:text-[#B4BCA9]"
                >
                  {setupMessage}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
