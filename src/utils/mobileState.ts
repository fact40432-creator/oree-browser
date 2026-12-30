export type MobileSpaceId = 'work' | 'reading' | 'private';
export type AppearanceMode = 'light' | 'dark';
export type MobileOS = 'android' | 'ios';

export interface MobileTab {
  id: string;
  spaceId: MobileSpaceId;
  title: string;
  url: string;
  domain: string;
  summary: string;
  readerExcerpt: string;
  blockedTrackers: number;
  dataSavedKb: number;
}

export interface MobileSpace {
  id: MobileSpaceId;
  name: string;
  accentLight: string;
  accentDark: string;
  tagline: string;
}

export interface MobilePreviewState {
  os: MobileOS;
  appearance: AppearanceMode;
  activeSpaceId: MobileSpaceId;
  activeTabId: string;
  readerMode: boolean;
  shieldEnabled: boolean;
  tabsDrawerOpen: boolean;
  tabs: MobileTab[];
  tabCounter: number;
}

export function getTabsForSpace(tabs: MobileTab[], spaceId: MobileSpaceId): MobileTab[] {
  return tabs.filter((tab) => tab.spaceId === spaceId);
}

export function switchMobileSpace(
  state: MobilePreviewState,
  spaceId: MobileSpaceId
): MobilePreviewState {
  const spaceTabs = getTabsForSpace(state.tabs, spaceId);
  return {
    ...state,
    activeSpaceId: spaceId,
    activeTabId: spaceTabs[0]?.id ?? state.activeTabId,
    tabsDrawerOpen: false,
  };
}

export function selectMobileTab(state: MobilePreviewState, tabId: string): MobilePreviewState {
  const target = state.tabs.find((t) => t.id === tabId);
  if (!target) {
    return state;
  }
  return {
    ...state,
    activeSpaceId: target.spaceId,
    activeTabId: tabId,
    tabsDrawerOpen: false,
  };
}

export function addMobileTab(
  state: MobilePreviewState,
  title?: string,
  domain?: string
): MobilePreviewState {
  const nextCount = state.tabCounter + 1;
  const cleanTitle = title?.trim() || `New Mobile Tab ${nextCount}`;
  const cleanDomain = domain?.trim() || 'oree.app';

  const newTab: MobileTab = {
    id: `mob-tab-${nextCount}`,
    spaceId: state.activeSpaceId,
    title: cleanTitle,
    url: `https://${cleanDomain}/session-${nextCount}`,
    domain: cleanDomain,
    summary:
      'Instant mobile WebView tab launched in under 140ms with zero background ad scripts.',
    readerExcerpt:
      'Clean mobile typography mode removes sticky banners, cookie popups, and oversized hero ads so articles load cleanly on 4G and 5G.',
    blockedTrackers: state.shieldEnabled ? 6 : 0,
    dataSavedKb: state.shieldEnabled ? 420 : 0,
  };

  return {
    ...state,
    tabs: [...state.tabs, newTab],
    activeTabId: newTab.id,
    tabsDrawerOpen: false,
    tabCounter: nextCount,
  };
}

export function closeMobileTab(state: MobilePreviewState, tabId: string): MobilePreviewState {
  const target = state.tabs.find((t) => t.id === tabId);
  if (!target) {
    return state;
  }
  const spaceTabs = getTabsForSpace(state.tabs, target.spaceId);
  if (spaceTabs.length <= 1) {
    return state;
  }

  const remaining = state.tabs.filter((t) => t.id !== tabId);
  const remainingInSpace = getTabsForSpace(remaining, state.activeSpaceId);

  return {
    ...state,
    tabs: remaining,
    activeTabId:
      state.activeTabId === tabId ? (remainingInSpace[0]?.id ?? remaining[0].id) : state.activeTabId,
  };
}

export function getShieldSummary(
  tabs: MobileTab[],
  shieldEnabled: boolean
): { blockedCount: number; dataSavedMb: string } {
  if (!shieldEnabled) {
    return { blockedCount: 0, dataSavedMb: '0.0' };
  }
  const blockedCount = tabs.reduce((sum, t) => sum + t.blockedTrackers, 0);
  const totalKb = tabs.reduce((sum, t) => sum + t.dataSavedKb, 0);
  return {
    blockedCount,
    dataSavedMb: (totalKb / 1024).toFixed(1),
  };
}

export function filterMobileTabs(tabs: MobileTab[], query: string): MobileTab[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return tabs;
  }
  return tabs.filter(
    (t) =>
      t.title.toLowerCase().includes(normalized) ||
      t.domain.toLowerCase().includes(normalized)
  );
}
