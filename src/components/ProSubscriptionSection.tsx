import { Check, Copy, CreditCard, ExternalLink, KeyRound, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { User } from 'firebase/auth';
import type { SubscriptionStatusState } from '../hooks/useOreeAccount';

interface ProSubscriptionSectionProps {
  user: User | null;
  authBusy: boolean;
  subscription: SubscriptionStatusState;
  subscriptionLoading: boolean;
  onSignIn: () => Promise<void>;
  onStartCheckout: (plan: 'monthly' | 'yearly') => Promise<{
    configured: boolean;
    checkoutUrl?: string;
    message?: string;
  }>;
}

export function ProSubscriptionSection({
  user,
  authBusy,
  subscription,
  subscriptionLoading,
  onSignIn,
  onStartCheckout,
}: ProSubscriptionSectionProps) {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutLink, setCheckoutLink] = useState<string | null>(null);
  const [setupMessage, setSetupMessage] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);

  const isProActive = subscription.plan === 'pro' && subscription.status === 'active';

  async function handleCheckoutClick() {
    setCheckoutBusy(true);
    setSetupMessage(null);
    setCheckoutLink(null);
    try {
      const result = await onStartCheckout(billingCycle);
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
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
              <p className="text-xs font-medium tracking-wide text-[#525A49] dark:text-[#98A18D]">
              Account &amp; Pro Unlocker
            </p>
            <h2 className="font-display mt-2 text-2xl font-semibold tracking-tight text-[#11140E] [text-wrap:balance] sm:text-4xl dark:text-[#F2F5EC]">
              Free to browse. Unlock Pro performance &amp; cloud sync.
            </h2>
          </div>

          {/* Billing Cycle Toggle */}
          <div
            role="group"
            aria-label="Choose Pro billing cycle"
            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#D3D9CA] bg-[#E1E6D9] p-1 dark:border-[#293022] dark:bg-[#171B14]"
          >
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              aria-pressed={billingCycle === 'monthly'}
              className={`min-h-[40px] shrink-0 rounded-lg px-3.5 text-xs font-medium whitespace-nowrap transition-colors ${
                billingCycle === 'monthly'
                  ? 'bg-white text-[#11140E] shadow-xs dark:bg-[#AAFF00] dark:text-[#0B0D09]'
                  : 'text-[#525A49] hover:text-[#11140E] dark:text-[#98A18D] dark:hover:text-[#F2F5EC]'
              }`}
            >
              Monthly ($1)
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('yearly')}
              aria-pressed={billingCycle === 'yearly'}
              className={`min-h-[40px] shrink-0 rounded-lg px-3.5 text-xs font-medium whitespace-nowrap transition-colors ${
                billingCycle === 'yearly'
                  ? 'bg-white text-[#11140E] shadow-xs dark:bg-[#AAFF00] dark:text-[#0B0D09]'
                  : 'text-[#525A49] hover:text-[#11140E] dark:text-[#98A18D] dark:hover:text-[#F2F5EC]'
              }`}
            >
              Yearly ($10 · Save $2)
            </button>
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
                  $0
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#525A49] dark:text-[#98A18D]">
                Full mobile browser with zero account required.
              </p>

              <ul className="mt-6 space-y-3 border-t border-[#DDE2D5] pt-5 text-sm text-[#42493A] dark:border-[#242A1E] dark:text-[#B4BCA9]">
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#496E00] dark:text-[#AAFF00]" aria-hidden="true" />
                  <span>Direct Android APK &amp; Google Play</span>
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
              <div className="flex items-baseline justify-between">
                <h3 className="font-display text-lg font-semibold text-[#11140E] dark:text-[#AAFF00]">
                  Oree Pro
                </h3>
                <div className="text-right">
                  <span className="font-mono text-2xl font-semibold text-[#11140E] tabular-nums dark:text-[#F2F5EC]">
                    {billingCycle === 'yearly' ? '$10' : '$1'}
                  </span>
                  <span className="ml-1 text-xs text-[#525A49] dark:text-[#98A18D]">
                    /{billingCycle === 'yearly' ? 'year' : 'month'}
                  </span>
                </div>
              </div>
              <p className="mt-1.5 text-xs text-[#42493A] dark:text-[#B4BCA9]">
                Unlocks Oree Pro performance engine, encrypted sync, and all premium browser functions.
              </p>

              <ul className="mt-6 space-y-3 border-t border-[#D3D9CA] pt-5 text-sm text-[#11140E] dark:border-[#242A1E] dark:text-[#D5DDD0]">
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#496E00] dark:text-[#AAFF00]" aria-hidden="true" />
                  <span>Performance Unlocker: 120Hz turbo &amp; instant tab preload</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#496E00] dark:text-[#AAFF00]" aria-hidden="true" />
                  <span>Encrypted Spaces &amp; bookmark sync across Android phones</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#496E00] dark:text-[#AAFF00]" aria-hidden="true" />
                  <span>Custom Ad/DNS filter rules &amp; premium Reader archive</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#496E00] dark:text-[#AAFF00]" aria-hidden="true" />
                  <span>Priority Pro APK builds &amp; biometric Space lock</span>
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
                  <span>{authBusy ? 'Signing in...' : 'Sign in with Google to Subscribe'}</span>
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
                  <span>Proceed to Stripe Checkout</span>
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
                      : `Subscribe with Stripe (${billingCycle === 'yearly' ? '$10/yr' : '$1/mo'})`}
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
