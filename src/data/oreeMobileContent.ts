import type { MobileSpace, MobileTab } from '../utils/mobileState';

export const MOBILE_SPACES: MobileSpace[] = [
  {
    id: 'work',
    name: 'Work',
    accentLight: '#496E00',
    accentDark: '#AAFF00',
    tagline: 'Tasks, docs, and team links isolated from personal browsing.',
  },
  {
    id: 'reading',
    name: 'Reading',
    accentLight: '#2E6942',
    accentDark: '#7EE88D',
    tagline: 'Distraction-free articles formatted for mobile screens.',
  },
  {
    id: 'private',
    name: 'Private',
    accentLight: '#6B6E00',
    accentDark: '#D8FF4D',
    tagline: 'Auto-clearing session with zero history saved on exit.',
  },
];

export const INITIAL_MOBILE_TABS: MobileTab[] = [
  {
    id: 'mob-oree-home',
    spaceId: 'work',
    title: 'Oree Mobile Release 1.4.2',
    url: 'https://oree.app/mobile/release',
    domain: 'oree.app',
    summary:
      'Built from the ground up for one-handed thumb reach. Search, switch Spaces, and jump tabs right from the bottom bar.',
    readerExcerpt:
      'Most mobile browsers stretch desktop toolbars onto a phone screen. Oree anchors every daily action in the bottom 40% reach zone so even 6.7-inch screens feel effortless with one thumb.',
    blockedTrackers: 9,
    dataSavedKb: 840,
  },
  {
    id: 'mob-sprint',
    spaceId: 'work',
    title: 'Daily Roadmap Notes',
    url: 'https://notes.oree.app/roadmap',
    domain: 'notes.oree.app',
    summary:
      'Tabs freeze automatically when you switch apps so your battery lasts through full travel days.',
    readerExcerpt:
      'Inactive tabs release memory within 90 seconds on Android and iOS, keeping foreground scrolling locked at 120Hz.',
    blockedTrackers: 4,
    dataSavedKb: 460,
  },
  {
    id: 'mob-article',
    spaceId: 'reading',
    title: 'Typography on Small Screens',
    url: 'https://type.journal/mobile-measure',
    domain: 'type.journal',
    summary:
      'One-tap Reader Mode strips floating cookie banners, autoplay videos, and heavy tracking scripts.',
    readerExcerpt:
      'When you tap Reader Mode on cellular connections, Oree reflows long essays into comfortable 17px body copy with warm paper or deep carbon contrast—cutting page weight by up to 68%.',
    blockedTrackers: 14,
    dataSavedKb: 1420,
  },
  {
    id: 'mob-guide',
    spaceId: 'reading',
    title: 'Offline Reading Queue',
    url: 'https://oree.app/queue',
    domain: 'oree.app',
    summary:
      'Save articles for flights and underground commutes with instant local caching.',
    readerExcerpt:
      'Articles saved to your Reading Space stay available offline without creating an account or syncing through third-party servers.',
    blockedTrackers: 6,
    dataSavedKb: 620,
  },
  {
    id: 'mob-shield',
    spaceId: 'private',
    title: 'Zero-Trace Session',
    url: 'https://oree.app/private-shield',
    domain: 'oree.app',
    summary:
      'Isolated cookies, DNS tracker blocking, and one-tap wipe when you swipe the tab closed.',
    readerExcerpt:
      'Private Space keeps cookies and storage isolated in memory only. Closing Oree clears every trace immediately.',
    blockedTrackers: 11,
    dataSavedKb: 980,
  },
];

export interface MobileFeatureItem {
  index: string;
  title: string;
  description: string;
  metric: string;
}

export const MOBILE_FEATURES: MobileFeatureItem[] = [
  {
    index: '01.',
    title: 'Bottom Thumb Bar',
    description:
      'Address search, tab switcher, back/forward swipe, and Space switching sit in the bottom reach zone for one-handed use.',
    metric: '100% bottom-zone controls',
  },
  {
    index: '02.',
    title: '18.4 MB Lightweight Install',
    description:
      'Launches fast on every phone without bloated background services or heavy battery drain.',
    metric: '140ms cold start · 42 MB storage',
  },
  {
    index: '03.',
    title: 'Built-in Tracker & Ad Shield',
    description:
      'Blocks intrusive mobile popups and tracking scripts before cellular data is wasted.',
    metric: 'Up to 64% less cellular data',
  },
  {
    index: '04.',
    title: 'Color-Matched Spaces',
    description:
      'Separate Work, Reading, and Private tabs cleanly—optional Face ID or fingerprint lock per Space.',
    metric: '3 isolated Spaces included',
  },
];

export const MOBILE_CHANGELOG = [
  {
    version: '1.4.3',
    date: 'December 2026',
    title: 'Floating Video Downloader Popup',
    notes:
      'Automatically detects playing HTML5 MP4 and WebM videos in Android WebView and surfaces a one-tap Download popup directly above the thumb bar.',
  },
  {
    version: '1.4.2',
    date: 'December 2026',
    title: 'One-Handed Bottom Sheet & Reader Reflow',
    notes:
      'Added pull-up tab switcher with instant search, faster Android APK cold startup, and crisp #AAFF00 high-contrast Daylight and Obsidian themes.',
  },
  {
    version: '1.4.0',
    date: 'November 2026',
    title: 'Cellular Data Saver & Space Lock',
    notes:
      'Introduced built-in filter compilation that cuts third-party script payloads on 4G/5G and added biometric lock for Private Space.',
  },
];
