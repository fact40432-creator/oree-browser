import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectVisitorMobileOS,
  getDefaultChannelForOS,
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

test('getDefaultChannelForOS resolves direct APK for Android and Coming Soon for iOS', () => {
  assert.equal(getDefaultChannelForOS('android'), 'android-apk');
  assert.equal(getDefaultChannelForOS('ios'), 'ios-coming-soon');
});

test('MOBILE_RELEASE_CHANNELS enforces active Android channels and iOS comingSoon flag', () => {
  assert.equal(MOBILE_RELEASE_CHANNELS['android-apk'].comingSoon, false);
  assert.equal(MOBILE_RELEASE_CHANNELS['google-play'].comingSoon, false);
  assert.equal(MOBILE_RELEASE_CHANNELS['ios-coming-soon'].comingSoon, true);

  for (const pkg of Object.values(MOBILE_RELEASE_CHANNELS)) {
    assert.equal(pkg.sha256.length, 64);
    assert.ok(pkg.installSteps.length >= 3);
  }
});
