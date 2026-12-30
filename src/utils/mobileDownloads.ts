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

export const MOBILE_RELEASE_CHANNELS: Record<MobileDownloadChannel, MobileReleaseChannel> = {
  'android-apk': {
    id: 'android-apk',
    os: 'android',
    comingSoon: false,
    label: 'Android Direct APK',
    shortLabel: 'Android APK',
    version: '1.4.2',
    sizeLabel: '18.4 MB',
    minOs: 'Android 12 or later (arm64-v8a)',
    storageRequired: '42 MB free space',
    packageName: 'Oree-Mobile-1.4.2-universal.apk',
    sha256: '7c4e9a1b82f03d5c6e140a9f2b8d7e6c5a3f1e9082d4b6c7a8e9f0123456cdef',
    ctaLabel: 'Download APK (18.4 MB)',
    installSteps: [
      'Tap Download APK above to save Oree-Mobile-1.4.2-universal.apk.',
      'Open the downloaded file from your phone notification shade.',
      'Allow installation from your browser if prompted and tap Install.',
    ],
  },
  'google-play': {
    id: 'google-play',
    os: 'android',
    comingSoon: false,
    label: 'Google Play Store',
    shortLabel: 'Google Play',
    version: '1.4.2',
    sizeLabel: '17.9 MB',
    minOs: 'Android 12 or later · Play Protect Verified',
    storageRequired: '40 MB free space',
    packageName: 'app.oree.browser.android',
    sha256: '2b8f4d9e10c7a3b5d8e110c3e4f9a2b7d6c8e1f0392a54b6c7d8e9f09876abcd',
    ctaLabel: 'Get on Google Play',
    installSteps: [
      'Tap Get on Google Play to open the official Oree Browser store listing.',
      'Tap Install for automatic background security updates.',
      'Import bookmarks on first launch in under 15 seconds.',
    ],
  },
  'ios-coming-soon': {
    id: 'ios-coming-soon',
    os: 'ios',
    comingSoon: true,
    label: 'iPhone & iPad (Coming Soon)',
    shortLabel: 'iOS · Coming Soon',
    version: 'In Development',
    sizeLabel: 'Coming Soon',
    minOs: 'Planned for iOS 17.0 / iPadOS 17.0+',
    storageRequired: 'Releasing after Android rollout',
    packageName: 'app.oree.browser.ios',
    sha256: '0000000000000000000000000000000000000000000000000000000000000000',
    ctaLabel: 'iOS Coming Soon',
    installSteps: [
      'Oree Browser is live today exclusively for Android devices.',
      'Our iPhone & iPad edition is currently in active development.',
      'Use an Android phone to download the APK or Google Play build right now.',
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
