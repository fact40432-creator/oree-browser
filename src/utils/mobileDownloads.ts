export type MobileDownloadChannel =
  | 'android-apk'
  | 'google-play'
  | 'ios-coming-soon';

export interface MobileReleaseChannel {
  id: MobileDownloadChannel;
  os: 'android' | 'ios';
  comingSoon: boolean;
  label: string;
  shortLabel: string;
  version: string;
  sizeLabel: string;
  minOs: string;
  storageRequired: string;
  packageName: string;
  sha256: string;
  ctaLabel: string;
  installSteps: string[];
}

export const IOS_RELEASE_PAGE_URL =
  'https://github.com/fact40432-creator/oree-browser/releases/tag/v1.4.2';

export const IOS_BUILD_WORKFLOW_URL =
  'https://github.com/fact40432-creator/oree-browser/actions/workflows/build-ios-app.yml';

export const MOBILE_RELEASE_CHANNELS: Record<MobileDownloadChannel, MobileReleaseChannel> = {
  'android-apk': {
    id: 'android-apk',
    os: 'android',
    comingSoon: false,
    label: 'Android Direct APK',
    shortLabel: 'Android APK',
    version: '1.4.2',
    sizeLabel: '5.6 MB',
    minOs: 'Android 12 or later (arm64-v8a / universal)',
    storageRequired: '24 MB free space',
    packageName: 'Oree-Mobile-1.4.2.apk',
    sha256: 'b45acd120f5dc938c922e91250e92e4a10a2b18435f59973f295c9792eb2fd1a',
    ctaLabel: 'Download APK (5.6 MB)',
    installSteps: [
      'Tap Download APK above to save Oree-Mobile-1.4.2.apk.',
      'Open the downloaded file from your phone notification shade.',
      'Allow installation from your browser if prompted and tap Install.',
    ],
  },
  'google-play': {
    id: 'google-play',
    os: 'android',
    comingSoon: false,
    label: 'Google Play Store (Rollout Pending)',
    shortLabel: 'Google Play',
    version: '1.4.2',
    sizeLabel: '5.6 MB',
    minOs: 'Android 12 or later · Play Store listing in review',
    storageRequired: '24 MB free space',
    packageName: 'app.oree.browser',
    sha256: 'b45acd120f5dc938c922e91250e92e4a10a2b18435f59973f295c9792eb2fd1a',
    ctaLabel: 'Check Play Rollout Status',
    installSteps: [
      'Oree Browser v1.4.2 Play Store listing is currently in review.',
      'Tap Download Direct APK anytime to install Oree-Mobile-1.4.2.apk right now.',
      'Automatic Play Store updates will enable once Google Play review finishes.',
    ],
  },
  'ios-coming-soon': {
    id: 'ios-coming-soon',
    os: 'ios',
    comingSoon: false,
    label: 'Apple iOS (iPhone & iPad · SwiftUI)',
    shortLabel: 'Apple iOS',
    version: '1.4.2',
    sizeLabel: 'IPA / TestFlight',
    minOs: 'iOS 16.0 / iPadOS 16.0+ (SwiftUI + WKWebView)',
    storageRequired: '32 MB free space',
    packageName: 'Oree-iOS-1.4.2-unsigned.ipa',
    sha256: '0000000000000000000000000000000000000000000000000000000000000000',
    ctaLabel: 'Get iOS App (v1.4.2)',
    installSteps: [
      'Tap Get iOS App above to open the Oree v1.4.2 release page on GitHub.',
      'Download Oree-iOS-1.4.2-unsigned.ipa and sign with Xcode, AltStore, or Apple TestFlight.',
      'Unlock Oree Apple Pro ($5/mo or $30/yr) in the app with your OREE-PRO key.',
    ],
  },
};

export function getDefaultChannelForOS(os: 'android' | 'ios'): MobileDownloadChannel {
  return os === 'android' ? 'android-apk' : 'ios-coming-soon';
}

export function detectVisitorMobileOS(userAgent: string): 'android' | 'ios' {
  const ua = userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) {
    return 'ios';
  }
  return 'android';
}
