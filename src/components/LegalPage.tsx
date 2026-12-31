import { ArrowLeft, Mail, ShieldCheck } from 'lucide-react';
import { Footer } from './Footer';

export type LegalPageSlug = 'terms' | 'privacy' | 'refunds';

interface LegalPageProps {
  slug: LegalPageSlug;
  onNavigate: (path: string) => void;
}

const CONTACT_EMAIL = 'fact40432@gmail.com';
const LAST_UPDATED = 'December 31, 2026';

export function LegalPage({ slug, onNavigate }: LegalPageProps) {
  const title =
    slug === 'terms'
      ? 'Terms of Service'
      : slug === 'privacy'
        ? 'Privacy Policy'
        : 'Refund Policy';

  const subtitle =
    slug === 'terms'
      ? 'Terms governing your use of the Oree Browser website, Android APK, Apple iOS app, and Oree Pro subscriptions.'
      : slug === 'privacy'
        ? 'How Oree Browser handles local-first mobile browsing, Google account sign-in, and subscription payments.'
        : 'Clear cancellation and 14-day refund terms for Oree Pro monthly and annual subscriptions.';

  return (
    <div className="min-h-screen bg-[#F6F7F2] text-[#11140E] dark:bg-[#0B0D09] dark:text-[#F2F5EC]">
      <header className="sticky top-0 z-20 border-b border-[#DDE2D5] bg-[#F6F7F2]/95 backdrop-blur-md dark:border-[#242A1E] dark:bg-[#0B0D09]/95">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#11140E] transition-colors hover:text-[#496E00] dark:text-[#F2F5EC] dark:hover:text-[#AAFF00]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Oree Browser</span>
          </a>

          <nav aria-label="Policy switcher" className="flex items-center gap-4 text-xs font-medium">
            {(['terms', 'privacy', 'refunds'] as const).map((item) => (
              <a
                key={item}
                href={`/${item}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/${item}`);
                }}
                aria-current={slug === item ? 'page' : undefined}
                className={
                  slug === item
                    ? 'font-semibold text-[#496E00] underline decoration-[#8FD600] underline-offset-4 dark:text-[#AAFF00] dark:decoration-[#AAFF00]'
                    : 'text-[#525A49] hover:text-[#11140E] dark:text-[#98A18D] dark:hover:text-[#F2F5EC]'
                }
              >
                {item === 'terms' ? 'Terms' : item === 'privacy' ? 'Privacy' : 'Refunds'}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="border-b border-[#DDE2D5] pb-8 dark:border-[#242A1E]">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium tracking-wide text-[#496E00] dark:text-[#AAFF00]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Oree Browser · Legal &amp; Policies</span>
          </p>
          <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#42493A] dark:text-[#B4BCA9]">
            {subtitle}
          </p>
          <p className="mt-3 font-mono text-xs text-[#525A49] dark:text-[#98A18D]">
            Last updated: {LAST_UPDATED} · Operator: Oree Mobile (CEO: SYED ALI RAZA)
          </p>
        </div>

        <article className="mt-8 space-y-8 text-sm leading-relaxed text-[#353B2F] dark:text-[#C4CCB9]">
          {slug === 'terms' && (
            <>
              <section className="space-y-2.5">
                <h2 className="font-display text-lg font-semibold text-[#11140E] dark:text-[#F2F5EC]">
                  1. About Oree Browser
                </h2>
                <p>
                  Oree Browser (<strong>oreebrowser.com</strong>) is a lightweight mobile web browser
                  software product for Android and Apple iOS, operated by Oree Mobile (CEO: SYED ALI
                  RAZA). By downloading the app, visiting our website, or purchasing an Oree Pro
                  subscription, you agree to these Terms of Service.
                </p>
              </section>

              <section className="space-y-2.5">
                <h2 className="font-display text-lg font-semibold text-[#11140E] dark:text-[#F2F5EC]">
                  2. Free Tier &amp; Oree Pro Subscriptions
                </h2>
                <p>
                  Oree Standard is free to download and use with no account required. Optional{' '}
                  <strong>Oree Pro</strong> subscriptions unlock the 120Hz performance boost,
                  encrypted Spaces sync, custom Ad/DNS filter rules, and priority builds:
                </p>
                <ul className="list-disc space-y-1 pl-5">
                  <li>
                    <strong>Global (USD via Paddle):</strong> Android $1/month or $10/year; Apple
                    iOS $5/month or $30/year.
                  </li>
                  <li>
                    <strong>Pakistan (PKR via Safepay):</strong> Android Rs 280/month or Rs
                    2,800/year; Apple iOS Rs 1,400/month or Rs 8,400/year.
                  </li>
                </ul>
                <p>
                  For international orders, Paddle acts as our Merchant of Record and handles
                  billing, applicable sales taxes/VAT, receipts, and subscription renewals. For
                  Pakistan orders, local payments are processed securely via Safepay.
                </p>
              </section>

              <section className="space-y-2.5">
                <h2 className="font-display text-lg font-semibold text-[#11140E] dark:text-[#F2F5EC]">
                  3. License Keys &amp; Acceptable Use
                </h2>
                <p>
                  Upon verified payment, your account receives a personal{' '}
                  <code className="font-mono text-xs">OREE-PRO</code> license key for activation on
                  your supported devices. You may not resell, redistribute, reverse engineer, or use
                  Oree Browser to violate applicable laws or third-party rights. When using the
                  built-in HTML5 video downloader, you are responsible for ensuring you have rights
                  to save the media.
                </p>
              </section>

              <section className="space-y-2.5">
                <h2 className="font-display text-lg font-semibold text-[#11140E] dark:text-[#F2F5EC]">
                  4. Cancellation, Changes &amp; Liability
                </h2>
                <p>
                  Subscriptions renew automatically unless canceled before the next billing date.
                  You can cancel at any time via your Paddle receipt link, Safepay notice, or by
                  emailing us. Oree Browser is provided &ldquo;as is&rdquo; without warranties of
                  uninterrupted availability. To the fullest extent permitted by law, our total
                  liability is limited to the fees you paid for Oree Pro during the preceding 12
                  months.
                </p>
              </section>
            </>
          )}

          {slug === 'privacy' && (
            <>
              <section className="space-y-2.5">
                <h2 className="font-display text-lg font-semibold text-[#11140E] dark:text-[#F2F5EC]">
                  1. Local-First Mobile Browsing
                </h2>
                <p>
                  Oree Browser is designed to keep your browsing on your device. We do{' '}
                  <strong>not</strong> request access to your contacts, location, or background
                  telemetry data, and we do not sell your browsing history to advertisers.
                </p>
              </section>

              <section className="space-y-2.5">
                <h2 className="font-display text-lg font-semibold text-[#11140E] dark:text-[#F2F5EC]">
                  2. Account Information We Collect
                </h2>
                <p>
                  If you choose to sign in with Google on <strong>oreebrowser.com</strong> (for
                  example, to manage an Oree Pro subscription), Firebase Authentication shares your
                  basic profile: email address, display name, and user ID. We use this strictly to
                  authenticate your account, link your Pro license key, and save your preferred
                  platform (Android or Apple iOS).
                </p>
              </section>

              <section className="space-y-2.5">
                <h2 className="font-display text-lg font-semibold text-[#11140E] dark:text-[#F2F5EC]">
                  3. Payments &amp; Country Routing
                </h2>
                <p>
                  We do not collect or store credit card, bank account, or wallet numbers on our
                  servers. Payments are processed directly by <strong>Paddle</strong> (for global
                  USD orders) or <strong>Safepay</strong> (for Pakistan PKR orders), governed by
                  their respective privacy policies. We read standard request country headers (or
                  browser timezone/locale) solely to display the appropriate currency and payment
                  gateway.
                </p>
              </section>

              <section className="space-y-2.5">
                <h2 className="font-display text-lg font-semibold text-[#11140E] dark:text-[#F2F5EC]">
                  4. Data Deletion &amp; Contact
                </h2>
                <p>
                  You can request deletion of your Oree account record or ask questions about your
                  personal data at any time by emailing{' '}
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="font-medium text-[#496E00] underline underline-offset-2 dark:text-[#AAFF00]"
                  >
                    {CONTACT_EMAIL}
                  </a>
                  . We respond to privacy requests within 7 business days.
                </p>
              </section>
            </>
          )}

          {slug === 'refunds' && (
            <>
              <section className="space-y-2.5">
                <h2 className="font-display text-lg font-semibold text-[#11140E] dark:text-[#F2F5EC]">
                  1. 14-Day Refund Guarantee
                </h2>
                <p>
                  If you are not satisfied with your <strong>Oree Pro</strong> subscription, you may
                  request a full refund within <strong>14 calendar days</strong> of your initial
                  purchase or most recent renewal charge — no complicated forms required.
                </p>
              </section>

              <section className="space-y-2.5">
                <h2 className="font-display text-lg font-semibold text-[#11140E] dark:text-[#F2F5EC]">
                  2. How to Request a Refund
                </h2>
                <ul className="list-disc space-y-1 pl-5">
                  <li>
                    <strong>Global orders (Paddle):</strong> Use the &ldquo;Manage
                    subscription&rdquo; or support link in your Paddle email receipt, or email{' '}
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="font-medium text-[#496E00] underline underline-offset-2 dark:text-[#AAFF00]"
                    >
                      {CONTACT_EMAIL}
                    </a>{' '}
                    with your order number and account email.
                  </li>
                  <li>
                    <strong>Pakistan orders (Safepay):</strong> Email{' '}
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="font-medium text-[#496E00] underline underline-offset-2 dark:text-[#AAFF00]"
                    >
                      {CONTACT_EMAIL}
                    </a>{' '}
                    with your Safepay transaction reference and registered email.
                  </li>
                </ul>
              </section>

              <section className="space-y-2.5">
                <h2 className="font-display text-lg font-semibold text-[#11140E] dark:text-[#F2F5EC]">
                  3. Processing Time &amp; Cancellations
                </h2>
                <p>
                  Approved refunds are issued back to the original payment method. Depending on your
                  bank or mobile wallet, funds typically appear within 5–10 business days. Canceling
                  your subscription immediately stops all future renewals while keeping Oree Pro
                  access active until the end of your current paid period.
                </p>
              </section>

              <section className="space-y-2.5">
                <h2 className="font-display text-lg font-semibold text-[#11140E] dark:text-[#F2F5EC]">
                  4. Exceptions
                </h2>
                <p>
                  Paddle may honor statutory consumer withdrawal rights in your jurisdiction in
                  addition to this 14-day policy. Refund requests made solely for fraud or abuse of
                  our platform may be declined after review.
                </p>
              </section>
            </>
          )}

          <section className="mt-10 rounded-2xl border border-[#DDE2D5] bg-white p-5 sm:p-6 dark:border-[#242A1E] dark:bg-[#151912]">
            <h2 className="font-display text-base font-semibold text-[#11140E] dark:text-[#F2F5EC]">
              Questions or Support
            </h2>
            <p className="mt-1.5 text-xs text-[#525A49] dark:text-[#98A18D]">
              Reach Oree Mobile directly for billing, licensing, privacy, or refund assistance.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#8FD600] bg-[#AAFF00] px-4 text-xs font-semibold text-[#0B0D09] transition-opacity hover:opacity-90 dark:border-transparent"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{CONTACT_EMAIL}</span>
              </a>
              <a
                href="/pricing"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/pricing');
                }}
                className="inline-flex min-h-[42px] items-center rounded-xl border border-[#DDE2D5] px-4 text-xs font-medium text-[#11140E] transition-colors hover:bg-[#F6F7F2] dark:border-[#293022] dark:text-[#F2F5EC] dark:hover:bg-[#1E2419]"
              >
                View Pricing Plans
              </a>
            </div>
          </section>
        </article>
      </main>

      <Footer onNavigate={onNavigate} />
    </div>
  );
}
