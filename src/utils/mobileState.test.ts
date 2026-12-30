import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addMobileTab,
  closeMobileTab,
  filterMobileTabs,
  getShieldSummary,
  selectMobileTab,
  switchMobileSpace,
  type MobilePreviewState,
} from './mobileState';

function makeState(): MobilePreviewState {
  return {
    os: 'android',
    appearance: 'dark',
    activeSpaceId: 'work',
    activeTabId: 'm1',
    readerMode: false,
    shieldEnabled: true,
    tabsDrawerOpen: false,
    tabCounter: 0,
    tabs: [
      {
        id: 'm1',
        spaceId: 'work',
        title: 'Sprint Board',
        url: 'https://linear.app/mobile',
        domain: 'linear.app',
        summary: 'Active sprint tickets',
        readerExcerpt: 'Clean mobile view',
        blockedTrackers: 5,
        dataSavedKb: 512,
      },
      {
        id: 'm2',
        spaceId: 'work',
        title: 'Release Notes',
        url: 'https://oree.app/notes',
        domain: 'oree.app',
        summary: 'Mobile 1.4.2 notes',
        readerExcerpt: 'Clean notes view',
        blockedTrackers: 3,
        dataSavedKb: 512,
      },
      {
        id: 'm3',
        spaceId: 'reading',
        title: 'Mobile Ergonomics',
        url: 'https://journal.design/thumb-zone',
        domain: 'journal.design',
        summary: 'One-handed layout guide',
        readerExcerpt: 'Reader prose',
        blockedTrackers: 10,
        dataSavedKb: 1024,
      },
    ],
  };
}

test('switchMobileSpace updates active space and activates first tab in that space', () => {
  const next = switchMobileSpace(makeState(), 'reading');
  assert.equal(next.activeSpaceId, 'reading');
  assert.equal(next.activeTabId, 'm3');
  assert.equal(next.tabsDrawerOpen, false);
});

test('addMobileTab creates tab in active space and closes drawer', () => {
  const opened = { ...makeState(), tabsDrawerOpen: true };
  const next = addMobileTab(opened, 'Design Feed', 'are.na');
  assert.equal(next.tabs.length, 4);
  assert.equal(next.activeTabId, 'mob-tab-1');
  assert.equal(next.tabsDrawerOpen, false);
});

test('closeMobileTab removes tab safely and preserves at least one tab per space', () => {
  const initial = makeState();
  const afterOne = closeMobileTab(initial, 'm1');
  assert.equal(afterOne.tabs.length, 2);
  assert.equal(afterOne.activeTabId, 'm2');

  const afterTwo = closeMobileTab(afterOne, 'm2');
  assert.equal(afterTwo.tabs.length, 2);
});

test('selectMobileTab switches space and tab and closes drawer', () => {
  const opened = { ...makeState(), tabsDrawerOpen: true };
  const next = selectMobileTab(opened, 'm3');
  assert.equal(next.activeSpaceId, 'reading');
  assert.equal(next.activeTabId, 'm3');
  assert.equal(next.tabsDrawerOpen, false);
});

test('getShieldSummary aggregates blocked trackers and saved MB when enabled', () => {
  const state = makeState();
  const on = getShieldSummary(state.tabs, true);
  assert.equal(on.blockedCount, 18);
  assert.equal(on.dataSavedMb, '2.0');

  const off = getShieldSummary(state.tabs, false);
  assert.equal(off.blockedCount, 0);
  assert.equal(off.dataSavedMb, '0.0');
});

test('filterMobileTabs matches title and domain case-insensitively', () => {
  const tabs = makeState().tabs;
  assert.equal(filterMobileTabs(tabs, 'thumb').length, 0);
  assert.equal(filterMobileTabs(tabs, 'journal').length, 1);
  assert.equal(filterMobileTabs(tabs, 'sprint').length, 1);
});
