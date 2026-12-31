import { ArrowDown, Download, Smartphone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { LegalPage, type LegalPageSlug } from './components/LegalPage';
import { MobileDownloadSection } from './components/MobileDownloadSection';
import { MobileFeaturesSection } from './components/MobileFeaturesSection';
import { MobilePhonePreview } from './components/MobilePhonePreview';
import { ProSubscriptionSection } from './components/ProSubscriptionSection';
import { ReleaseConnectionSection } from './components/ReleaseConnectionSection';
import { SpeedRaceSection } from './components/SpeedRaceSection';
import { TopBar } from './components/TopBar';
import { INITIAL_MOBILE_TABS } from './data/oreeMobileContent';
import { useOreeAccount } from './hooks/useOreeAccount';
import {
  getDefaultChannelForOS,
  IOS_RELEASE_PAGE_URL,
  MOBILE_RELEASE_CHANNELS,
  type MobileDownloadChannel,
} from './utils/mobileDownloads';
import type { MobileOS, MobilePreviewState } from './utils/mobileState';
import {
  detectClientRegionFallback,
  detectRegionFromCountry,
  type PaymentRegion,
} from './utils/paymentRouting';
import { normalizeProPlatform, type ProPlatform } from './utils/proPricing';
import { isSafeHttpsUrl } from './utils/releaseManifest';

function createInitialMobileState(): MobilePreviewState {
  return {
    os: 'android',
    appearance: 'dark',
    activeSpaceId: 'work',
    activeTabId: INITIAL_MOBILE_TABS[0].id,
    readerMode: false,
    shieldEnabled: true,
    tabsDrawerOpen: false,
    tabs: INITIAL_MOBILE_TABS,
    tabCounter: 0,
  };
}

export default function App() {
  const [mobileState, setMobileState] = useState<MobilePreviewState>(createInitialMobileState);
  const [selectedChannel, setSelectedChannel] = useState<MobileDownloadChannel>('android-apk');
  const [proPlatform, setProPlatform] = useState<ProPlatform>('android');
  const [paymentRegion, setPaymentRegion] = useState<PaymentRegion>(() =>
    detectClientRegionFallback(
      typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : undefined,
      typeof navigator !== 'undefined' ? navigator.language : undefined
    )
  );
  const [detectedCountry, setDetectedCountry] = useState<string>('');
  const [regionOverridden, setRegionOverridden] = useState(false);
  const [downloadStartedFor, setDownloadStartedFor] = useState<string | null>(null);
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  const {
    user,
    isAdmin,
    authBusy,
    latestRelease,
    releaseFromDb,
    subscription,
    subscriptionLoading,
    signInWithGoogle,
    signOutAccount,
    startProCheckout,
    publishAndroidRelease,
  } = useOreeAccount(mobileState.os);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', mobileState.appearance === 'dark');
  }, [mobileState.appearance]);

  useEffect(() => {
    if (regionOverridden) return;
    const controller = new AbortController();
    fetch('/api/geo', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { detectedCountry?: string; region?: PaymentRegion } | null) => {
        if (!data) return;
        if (data.detectedCountry) {
          setDetectedCountry(data.detectedCountry);
          setPaymentRegion(detectRegionFromCountry(data.detectedCountry));
        }
      })
      .catch(() => {
        // Keep timezone/locale fallback when /api/geo is unavailable
      });
    return () => controller.abort();
  }, [regionOverridden]);

  useEffect(() => {
    function handlePopState() {
      setPathname(window.location.pathname);
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const cleanPath = pathname.replace(/\/+$/, '') || '/';
    if (cleanPath === '/pricing') {
      const timer = window.setTimeout(() => {
        document.getElementById('pro')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [pathname]);

  function handleNavigate(target: string) {
    const hashIndex = target.indexOf('#');
    const pathPart = hashIndex >= 0 ? target.slice(0, hashIndex) || '/' : target;
    const hashPart = hashIndex >= 0 ? target.slice(hashIndex + 1) : '';
    window.history.pushState({}, '', target);
    setPathname(pathPart);
    if (hashPart) {
      window.setTimeout(() => {
        document.getElementById(hashPart)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else if (pathPart === '/pricing') {
      window.setTimeout(() => {
        document.getElementById('pro')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  const cleanPathname = pathname.replace(/\/+$/, '') || '/';
  const legalSlug: LegalPageSlug | null =
    cleanPathname === '/terms'
      ? 'terms'
      : cleanPathname === '/privacy'
        ? 'privacy'
        : cleanPathname === '/refunds'
          ? 'refunds'
          : null;

  const androidApkCtaLabel = `Download APK (${latestRelease.sizeLabel})`;
  const safeApkHref = isSafeHttpsUrl(latestRelease.apkUrl) ? latestRelease.apkUrl : '#download';
  const activeChannelPkg =
    selectedChannel === 'android-apk'
      ? {
          ...MOBILE_RELEASE_CHANNELS['android-apk'],
          version: latestRelease.version,
          sizeLabel: latestRelease.sizeLabel,
          ctaLabel: androidApkCtaLabel,
        }
      : MOBILE_RELEASE_CHANNELS[selectedChannel];

  function handleSelectOS(os: MobileOS) {
    setMobileState((prev) => ({ ...prev, os }));
    setSelectedChannel(getDefaultChannelForOS(os));
    setProPlatform(normalizeProPlatform(os));
    setDownloadStartedFor(null);
  }

  function handleSelectChannel(channel: MobileDownloadChannel) {
    setSelectedChannel(channel);
    setDownloadStartedFor(null);
    const channelOS = MOBILE_RELEASE_CHANNELS[channel].os;
    setMobileState((prev) => ({ ...prev, os: channelOS }));
    setProPlatform(normalizeProPlatform(channelOS));
  }

  function handleStartDownload(channel: MobileDownloadChannel) {
    setSelectedChannel(channel);
    setDownloadStartedFor(channel);
    const el = document.getElementById('download');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function handleToggleAppearance() {
    setMobileState((prev) => ({
      ...prev,
      appearance: prev.appearance === 'light' ? 'dark' : 'light',
    }));
  }

  if (legalSlug) {
    return <LegalPage slug={legalSlug} onNavigate={handleNavigate} />;
  }

  return (
    <div
      id="top"
      className="relative min-h-screen bg-[#F6F7F2] text-[#11140E] transition-colors duration-200 dark:bg-[#0B0D09] dark:text-[#F2F5EC]"
    >
      {/* Subtle architectural ambient wash tuned to #AAFF00 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[440px] opacity-35 dark:opacity-100"
        style={{
          background:
            'radial-gradient(65% 65% at 50% 0%, rgba(170, 255, 0, 0.12) 0%, rgba(170, 255, 0, 0) 75%)',
        }}
      />

      <TopBar
        accentHex="#AAFF00"
        user={user}
        authBusy={authBusy}
        onSignIn={signInWithGoogle}
        onSignOut={signOutAccount}
      />

      <main className="relative">
        {/* Mobile-First Hero + Interactive Phone Preview */}
        <section className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 sm:pt-14 sm:pb-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy & Download Controls */}
            <div className="oree-enter text-center lg:col-span-7 lg:text-left">
              <p className="text-xs font-medium tracking-wide text-[#525A49] dark:text-[#98A18D]">
                <span>Android 12+</span>
                <span aria-hidden="true"> · </span>
                <span>Apple iOS 16+</span>
                <span aria-hidden="true"> · </span>
                <span className="font-mono tabular-nums">
                  {mobileState.os === 'ios' ? 'IPA / TestFlight' : latestRelease.sizeLabel}
                </span>
                <span aria-hidden="true"> · </span>
                <span className="font-mono tabular-nums">v{latestRelease.version}</span>
                <span aria-hidden="true"> · </span>
                <span className="text-[#11140E] dark:text-[#AAFF00]">CEO: SYED ALI RAZA</span>
              </p>

              <h1 className="font-display mt-3 text-[clamp(2.1rem,4.5vw,3.5rem)] font-semibold leading-[1.08] tracking-tight text-[#11140E] [text-wrap:balance] dark:text-[#F2F5EC]">
                {mobileState.os === 'ios'
                  ? 'Oree for iPhone & iPad. Built for one-handed speed.'
                  : 'Oree for Android. Built for one-handed speed.'}
              </h1>

              <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#42493A] sm:text-lg lg:mx-0 dark:text-[#B4BCA9]">
                A lightweight mobile browser with a bottom thumb bar, color-matched Spaces, and a
                built-in tracker shield that saves cellular data—built for Android and Apple iOS.
              </p>

              {/* OS Switcher */}
              <div
                role="group"
                aria-label="Choose mobile operating system"
                className="mx-auto mt-6 inline-flex items-center gap-1 rounded-xl border border-[#D3D9CA] bg-[#E1E6D9] p-1 lg:mx-0 dark:border-[#293022] dark:bg-[#171B14]"
              >
                <button
                  type="button"
                  onClick={() => handleSelectOS('android')}
                  aria-pressed={mobileState.os === 'android'}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-medium whitespace-nowrap transition-colors ${
                    mobileState.os === 'android'
                      ? 'bg-white text-[#11140E] shadow-xs dark:bg-[#AAFF00] dark:text-[#0B0D09]'
                      : 'text-[#525A49] hover:text-[#11140E] dark:text-[#98A18D] dark:hover:text-[#F2F5EC]'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Android</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectOS('ios')}
                  aria-pressed={mobileState.os === 'ios'}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-medium whitespace-nowrap transition-colors ${
                    mobileState.os === 'ios'
                      ? 'bg-white text-[#11140E] shadow-xs dark:bg-[#AAFF00] dark:text-[#0B0D09]'
                      : 'text-[#525A49] hover:text-[#11140E] dark:text-[#98A18D] dark:hover:text-[#F2F5EC]'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Apple iOS</span>
                </button>
              </div>

              {/* Primary Hero Download Action */}
              <div className="mt-6 flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start">
                {selectedChannel === 'ios-coming-soon' ? (
                  <a
                    href={IOS_RELEASE_PAGE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleStartDownload('ios-coming-soon')}
                    className="oree-hero-sweep inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#8FD600] bg-[#AAFF00] px-6 py-3 text-sm font-semibold text-[#0B0D09] whitespace-nowrap transition-opacity hover:opacity-90 active:scale-[0.99] sm:w-auto dark:border-transparent"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Get Apple iOS App</span>
                  </a>
                ) : selectedChannel === 'android-apk' ? (
                  <a
                    href={safeApkHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={latestRelease.packageName}
                    onClick={() => handleStartDownload('android-apk')}
                    className="oree-hero-sweep inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#8FD600] bg-[#AAFF00] px-6 py-3 text-sm font-semibold text-[#0B0D09] whitespace-nowrap transition-opacity hover:opacity-90 active:scale-[0.99] sm:w-auto dark:border-transparent"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>{activeChannelPkg.ctaLabel}</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleStartDownload(selectedChannel)}
                    className="oree-hero-sweep inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#8FD600] bg-[#AAFF00] px-6 py-3 text-sm font-semibold text-[#0B0D09] whitespace-nowrap transition-opacity hover:opacity-90 active:scale-[0.99] sm:w-auto dark:border-transparent"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>{activeChannelPkg.ctaLabel}</span>
                  </button>
                )}

                <a
                  href="#download"
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[#11140E] underline decoration-[#C2C9B6] underline-offset-4 transition-colors hover:decoration-[#496E00] dark:text-[#F2F5EC] dark:decoration-[#3A4232] dark:hover:decoration-[#AAFF00]"
                >
                  <span>
                    {mobileState.os === 'ios'
                      ? 'iOS IPA & Setup Steps'
                      : 'Android APK & SHA-256'}
                  </span>
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Right Column: Interactive Phone Preview */}
            <div className="oree-enter-delay lg:col-span-5">
              <MobilePhonePreview
                state={mobileState}
                onUpdateState={setMobileState}
                onToggleAppearance={handleToggleAppearance}
              />
              <p className="mt-3 text-center text-xs text-[#525A49] dark:text-[#98A18D]">
                Try the mobile preview: tap the bottom bar to switch tabs, toggle Reader Mode, or
                switch Spaces.
              </p>
            </div>
          </div>
        </section>

        <SpeedRaceSection />

        <MobileFeaturesSection />

        <MobileDownloadSection
          selectedChannel={selectedChannel}
          onSelectChannel={handleSelectChannel}
          downloadStartedFor={downloadStartedFor}
          onStartDownload={handleStartDownload}
          latestAndroidRelease={latestRelease}
        />

        <ProSubscriptionSection
          user={user}
          authBusy={authBusy}
          platform={proPlatform}
          onSelectPlatform={setProPlatform}
          region={paymentRegion}
          onSelectRegion={(nextRegion) => {
            setRegionOverridden(true);
            setPaymentRegion(nextRegion);
          }}
          detectedCountryLabel={
            regionOverridden
              ? undefined
              : detectedCountry === 'PK'
                ? 'Pakistan detected'
                : detectedCountry
                  ? `${detectedCountry} detected`
                  : undefined
          }
          subscription={subscription}
          subscriptionLoading={subscriptionLoading}
          onSignIn={signInWithGoogle}
          onStartCheckout={(plan, targetPlatform, selectedCountry) =>
            startProCheckout(
              plan,
              targetPlatform,
              selectedCountry === 'PK'
                ? 'PK'
                : detectedCountry && detectedCountry !== 'PK'
                  ? detectedCountry
                  : 'US'
            )
          }
        />

        <ReleaseConnectionSection
          user={user}
          isAdmin={isAdmin}
          authBusy={authBusy}
          latestRelease={latestRelease}
          releaseFromDb={releaseFromDb}
          onSignIn={signInWithGoogle}
          onPublishRelease={publishAndroidRelease}
        />
      </main>

      <Footer onNavigate={handleNavigate} />

      {/* Mobile Sticky Bottom Thumb Install Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center border-t border-[#DDE2D5] bg-[#F6F7F2]/95 px-4 backdrop-blur-md md:hidden dark:border-[#242A1E] dark:bg-[#0B0D09]/95">
        {mobileState.os === 'ios' ? (
          <a
            href={IOS_RELEASE_PAGE_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleStartDownload('ios-coming-soon')}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#8FD600] bg-[#AAFF00] px-4 text-sm font-semibold text-[#0B0D09] active:scale-[0.98] dark:border-transparent"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Get Apple iOS App (v{latestRelease.version})</span>
          </a>
        ) : (
          <a
            href={safeApkHref}
            target="_blank"
            rel="noopener noreferrer"
            download={latestRelease.packageName}
            onClick={() => handleStartDownload('android-apk')}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#8FD600] bg-[#AAFF00] px-4 text-sm font-semibold text-[#0B0D09] active:scale-[0.98] dark:border-transparent"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{androidApkCtaLabel}</span>
          </a>
        )}
      </div>
    </div>
  );
}
