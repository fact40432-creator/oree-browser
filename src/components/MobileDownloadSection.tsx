import { Check, Clock, Copy, Download, Smartphone } from 'lucide-react';
import { useState } from 'react';
import {
  IOS_BUILD_WORKFLOW_URL,
  IOS_RELEASE_PAGE_URL,
  MOBILE_RELEASE_CHANNELS,
  type MobileDownloadChannel,
} from '../utils/mobileDownloads';
import { isSafeHttpsUrl, type AndroidReleaseManifest } from '../utils/releaseManifest';

interface MobileDownloadSectionProps {
  selectedChannel: MobileDownloadChannel;
  onSelectChannel: (channel: MobileDownloadChannel) => void;
  downloadStartedFor: string | null;
  onStartDownload: (channel: MobileDownloadChannel) => void;
  latestAndroidRelease: AndroidReleaseManifest;
}

const CHANNEL_ORDER: MobileDownloadChannel[] = [
  'android-apk',
  'google-play',
  'ios-coming-soon',
];

function DesktopQRVisual({
  os,
  version,
}: {
  os: 'android' | 'ios';
  version: string;
}) {
  const matrix = [
    1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1,
    1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1,
    1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1,
    0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0,
    1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1,
    0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0,
    1, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1,
    0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0,
    1, 1, 1, 0, 0, 1, 1, 0, 1, 0, 1,
    1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0,
    1, 1, 1, 0, 1, 1, 0, 0, 1, 1, 1,
  ];

  const isIos = os === 'ios';

  return (
    <div className="hidden lg:flex flex-col items-center justify-center rounded-2xl border border-[#DDE2D5] bg-[#F6F7F2] p-5 text-center dark:border-[#293022] dark:bg-[#0B0D09]">
      <svg
        viewBox="0 0 11 11"
        className="h-28 w-28 rounded-lg bg-white p-2 dark:bg-[#AAFF00]"
        role="img"
        aria-label={
          isIos
            ? 'QR code to open Oree Mobile Apple iOS release on your iPhone'
            : 'QR code to open Oree Mobile Android download on your phone'
        }
      >
        {matrix.map((cell, idx) => {
          if (!cell) return null;
          const x = idx % 11;
          const y = Math.floor(idx / 11);
          return <rect key={idx} x={x} y={y} width={0.92} height={0.92} fill="#0B0D09" />;
        })}
      </svg>
      <span className="mt-3 text-xs font-medium text-[#11140E] dark:text-[#F2F5EC]">
        {isIos ? 'Apple iOS Release' : 'Direct Android Release'}
      </span>
      <span className="mt-0.5 font-mono text-[11px] text-[#525A49] dark:text-[#98A18D]">
        v{version} · {isIos ? 'SwiftUI IPA' : 'GitHub APK'}
      </span>
    </div>
  );
}

export function MobileDownloadSection({
  selectedChannel,
  onSelectChannel,
  downloadStartedFor,
  onStartDownload,
  latestAndroidRelease,
}: MobileDownloadSectionProps) {
  const [copiedSha, setCopiedSha] = useState(false);

  const basePackage = MOBILE_RELEASE_CHANNELS[selectedChannel];
  const isAndroidApk = selectedChannel === 'android-apk';
  const activePackage = isAndroidApk
    ? {
        ...basePackage,
        version: latestAndroidRelease.version,
        sizeLabel: latestAndroidRelease.sizeLabel,
        packageName: latestAndroidRelease.packageName,
        sha256: latestAndroidRelease.sha256,
        ctaLabel: `Download APK (${latestAndroidRelease.sizeLabel})`,
        installSteps: [
          `Tap Download APK above to save ${latestAndroidRelease.packageName}.`,
          'Open the downloaded file from your phone notification shade.',
          'Allow installation from your browser if prompted and tap Install.',
        ],
      }
    : basePackage;

  const safeApkHref = isSafeHttpsUrl(latestAndroidRelease.apkUrl)
    ? latestAndroidRelease.apkUrl
    : '#download';

  async function handleCopyChecksum() {
    try {
      await navigator.clipboard.writeText(activePackage.sha256);
    } catch {
      // Clipboard API may be unavailable in restricted sandboxes
    }
    setCopiedSha(true);
    window.setTimeout(() => setCopiedSha(false), 2000);
  }

  return (
    <section
      id="download"
      className="border-t border-[#DDE2D5] bg-[#ECEFE6]/80 py-16 sm:py-20 dark:border-[#242A1E] dark:bg-[#11140E]"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center">
          <p className="text-xs font-medium tracking-wide text-[#525A49] dark:text-[#98A18D]">
            Android &amp; Apple iOS Download
          </p>
          <h2 className="font-display mt-2 text-2xl font-semibold tracking-tight text-[#11140E] [text-wrap:balance] sm:text-4xl dark:text-[#F2F5EC]">
            Install Oree Browser on Mobile.
          </h2>
          <p className="mt-2.5 text-sm text-[#42493A] dark:text-[#B4BCA9]">
            Android 12+ Direct APK &amp; Google Play · Apple iOS 16+ SwiftUI · v{latestAndroidRelease.version}
          </p>
        </div>

        {/* Touch-Friendly 3-Channel Selector */}
        <div
          role="tablist"
          aria-label="Mobile download options"
          className="mx-auto mt-8 grid max-w-xl grid-cols-1 gap-1.5 rounded-2xl border border-[#D3D9CA] bg-[#E1E6D9] p-1.5 sm:grid-cols-3 dark:border-[#293022] dark:bg-[#171B14]"
        >
          {CHANNEL_ORDER.map((id) => {
            const pkg = MOBILE_RELEASE_CHANNELS[id];
            const active = selectedChannel === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  onSelectChannel(id);
                  setCopiedSha(false);
                }}
                className={`min-h-[44px] rounded-xl px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-white text-[#11140E] shadow-xs dark:bg-[#AAFF00] dark:text-[#0B0D09]'
                    : 'text-[#525A49] hover:text-[#11140E] dark:text-[#98A18D] dark:hover:text-[#F2F5EC]'
                }`}
              >
                {pkg.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Download Card */}
        <div className="mt-6 rounded-2xl border border-[#DDE2D5] bg-white p-5 sm:p-8 dark:border-[#242A1E] dark:bg-[#151912]">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex-1">
              <div className="flex items-center gap-2 text-xs text-[#525A49] dark:text-[#98A18D]">
                {activePackage.comingSoon ? (
                  <Clock className="h-3.5 w-3.5 dark:text-[#AAFF00]" aria-hidden="true" />
                ) : (
                  <Smartphone className="h-3.5 w-3.5 dark:text-[#AAFF00]" aria-hidden="true" />
                )}
                <span>
                  {activePackage.comingSoon
                    ? activePackage.version
                    : `Version ${activePackage.version}`}
                </span>
                {isAndroidApk && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Build {latestAndroidRelease.versionCode}
                    </span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{activePackage.sizeLabel}</span>
              </div>

              <h3 className="font-display mt-2 text-xl font-semibold text-[#11140E] sm:text-2xl dark:text-[#F2F5EC]">
                {activePackage.label}
              </h3>

              <p className="mt-1.5 text-xs text-[#525A49] dark:text-[#98A18D]">
                {activePackage.minOs} · {activePackage.storageRequired}
              </p>

              <ol className="mt-5 space-y-2 border-t border-[#DDE2D5] pt-4 dark:border-[#242A1E]">
                {activePackage.installSteps.map((step, idx) => (
                  <li
                    key={step}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-[#42493A] sm:text-sm dark:text-[#B4BCA9]"
                  >
                    <span className="font-mono font-semibold text-[#11140E] tabular-nums dark:text-[#AAFF00]">
                      0{idx + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                {activePackage.os === 'ios' ? (
                  <>
                    <a
                      href={IOS_RELEASE_PAGE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onStartDownload(selectedChannel)}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#8FD600] bg-[#AAFF00] px-6 py-3 text-sm font-semibold text-[#0B0D09] whitespace-nowrap transition-opacity hover:opacity-90 dark:border-transparent"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>{activePackage.ctaLabel}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => onSelectChannel('android-apk')}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#DDE2D5] px-4 text-xs font-medium text-[#11140E] transition-colors hover:bg-[#F6F7F2] dark:border-[#293022] dark:text-[#F2F5EC] dark:hover:bg-[#1E2419]"
                    >
                      Switch to Android APK
                    </button>
                  </>
                ) : isAndroidApk ? (
                  <>
                    <a
                      href={safeApkHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={activePackage.packageName}
                      onClick={() => onStartDownload(selectedChannel)}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#8FD600] bg-[#AAFF00] px-6 py-3 text-sm font-semibold text-[#0B0D09] whitespace-nowrap transition-opacity hover:opacity-90 active:scale-[0.99] sm:w-auto dark:border-transparent"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>{activePackage.ctaLabel}</span>
                    </a>
                    <a
                      href="/version.json"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#DDE2D5] px-4 text-xs font-medium text-[#11140E] transition-colors hover:bg-[#F6F7F2] dark:border-[#293022] dark:text-[#F2F5EC] dark:hover:bg-[#1E2419]"
                    >
                      View /version.json
                    </a>
                  </>
                ) : (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <a
                      href={safeApkHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={latestAndroidRelease.packageName}
                      onClick={() => onStartDownload('android-apk')}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#8FD600] bg-[#AAFF00] px-6 py-3 text-sm font-semibold text-[#0B0D09] whitespace-nowrap transition-opacity hover:opacity-90 active:scale-[0.99] sm:w-auto dark:border-transparent"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>Download Direct APK ({latestAndroidRelease.sizeLabel})</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => onStartDownload(selectedChannel)}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#DDE2D5] px-4 text-xs font-medium text-[#11140E] transition-colors hover:bg-[#F6F7F2] dark:border-[#293022] dark:text-[#F2F5EC] dark:hover:bg-[#1E2419]"
                    >
                      {activePackage.ctaLabel}
                    </button>
                  </div>
                )}
              </div>
            </div>

            <DesktopQRVisual os={activePackage.os} version={activePackage.version} />
          </div>

          {downloadStartedFor === activePackage.id && (
            <div
              role="status"
              className="mt-5 rounded-xl border border-[#8FD600] bg-[#F6F7F2] px-4 py-3 text-xs text-[#11140E] dark:border-[#AAFF00]/50 dark:bg-[#0B0D09] dark:text-[#F2F5EC]"
            >
              {isAndroidApk ? (
                <>
                  Downloading:{' '}
                  <span className="font-mono font-medium dark:text-[#AAFF00]">
                    {activePackage.packageName}
                  </span>{' '}
                  ({activePackage.sizeLabel}). Follow steps 01–03 above to install on your Android
                  phone.
                </>
              ) : activePackage.os === 'ios' ? (
                <>
                  Opening GitHub Release v{activePackage.version} for{' '}
                  <span className="font-mono font-medium dark:text-[#AAFF00]">
                    {activePackage.packageName}
                  </span>
                  . Sign with Xcode, AltStore, or Apple TestFlight.
                </>
              ) : (
                <>
                  Google Play Store rollout is currently in review. Use{' '}
                  <span className="font-mono font-medium dark:text-[#AAFF00]">
                    {latestAndroidRelease.packageName}
                  </span>{' '}
                  ({latestAndroidRelease.sizeLabel}) above to install immediately.
                </>
              )}
            </div>
          )}

          {/* Checksum / Bundle Metadata Bar */}
          {activePackage.os === 'android' ? (
            <div className="mt-6 flex flex-col justify-between gap-3 border-t border-[#DDE2D5] pt-5 sm:flex-row sm:items-center dark:border-[#242A1E]">
              <div className="min-w-0">
                <span className="block text-[11px] font-medium text-[#525A49] dark:text-[#98A18D]">
                  SHA-256 Package Signature ({activePackage.packageName})
                </span>
                <code className="mt-0.5 block truncate font-mono text-xs text-[#11140E] dark:text-[#D5DDD0]">
                  {activePackage.sha256}
                </code>
              </div>

              <button
                type="button"
                onClick={handleCopyChecksum}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#DDE2D5] px-4 py-2 text-xs font-medium text-[#11140E] whitespace-nowrap transition-colors hover:bg-[#F6F7F2] dark:border-[#293022] dark:text-[#F2F5EC] dark:hover:bg-[#20261A]"
              >
                {copiedSha ? (
                  <>
                    <Check className="h-3.5 w-3.5 dark:text-[#AAFF00]" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy SHA-256</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="mt-6 flex flex-col justify-between gap-3 border-t border-[#DDE2D5] pt-5 sm:flex-row sm:items-center dark:border-[#242A1E]">
              <div className="min-w-0">
                <span className="block text-[11px] font-medium text-[#525A49] dark:text-[#98A18D]">
                  Native iOS Package ({activePackage.packageName})
                </span>
                <code className="mt-0.5 block truncate font-mono text-xs text-[#11140E] dark:text-[#D5DDD0]">
                  Bundle ID: app.oree.browser.ios · SwiftUI + WKWebView · Sideload / TestFlight
                </code>
              </div>

              <a
                href={IOS_BUILD_WORKFLOW_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl border border-[#DDE2D5] px-4 py-2 text-xs font-medium text-[#11140E] whitespace-nowrap transition-colors hover:bg-[#F6F7F2] dark:border-[#293022] dark:text-[#F2F5EC] dark:hover:bg-[#20261A]"
              >
                iOS Build Pipeline
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
