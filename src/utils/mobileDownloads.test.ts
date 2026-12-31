import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectVisitorMobileOS,
  getDefaultChannelForOS,
  IOS_BUILD_WORKFLOW_URL,
  IOS_RELEASE_PAGE_URL,
  MOBILE_RELEASE_CHANNELS,
} from './mobileDownloads';

test('detectVisitorMobileOS identifies iOS user agents vs Android fallback', () => {
  assert.equal(
    detectVisitorMobileOS('Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X)'),
    'ios'
  );
  assert.equal(
    detectVisitorMobileOS('Mozilla/5.0 (Linux; Android 14; Pixel 8)'),
    'android'
  );
});

test('getDefaultChannelForOS resolves direct APK for Android and Apple iOS channel for iOS', () => {
  assert.equal(getDefaultChannelForOS('android'), 'android-apk');
  assert.equal(getDefaultChannelForOS('ios'), 'ios-coming-soon');
});

test('MOBILE_RELEASE_CHANNELS configures active Android and Apple iOS channels', () => {
  assert.equal(MOBILE_RELEASE_CHANNELS['android-apk'].comingSoon, false);
  assert.equal(MOBILE_RELEASE_CHANNELS['google-play'].comingSoon, false);
  assert.equal(MOBILE_RELEASE_CHANNELS['ios-coming-soon'].comingSoon, false);
  assert.equal(MOBILE_RELEASE_CHANNELS['ios-coming-soon'].shortLabel, 'Apple iOS');
  assert.ok(IOS_RELEASE_PAGE_URL.startsWith('https://github.com/fact40432-creator/oree-browser/releases/'));
  assert.ok(IOS_BUILD_WORKFLOW_URL.startsWith('https://github.com/fact40432-creator/oree-browser/actions/'));

  for (const pkg of Object.values(MOBILE_RELEASE_CHANNELS)) {
    assert.equal(pkg.sha256.length, 64);
    assert.ok(pkg.installSteps.length >= 3);
  }
});
