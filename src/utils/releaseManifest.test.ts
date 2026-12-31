import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkAndroidUpdateStatus,
  DEFAULT_ANDROID_RELEASE,
  isSafeHttpsUrl,
  validateReleaseInput,
} from './releaseManifest';

test('isSafeHttpsUrl accepts valid https links and rejects unsafe schemes', () => {
  assert.equal(
    isSafeHttpsUrl('https://github.com/oree-browser/mobile/releases/download/v1.4.2/Oree.apk'),
    true
  );
  assert.equal(isSafeHttpsUrl('http://insecure.example.com/app.apk'), false);
  assert.equal(isSafeHttpsUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpsUrl('data:text/html,<script>alert(1)</script>'), false);
});

test('validateReleaseInput accepts DEFAULT_ANDROID_RELEASE and catches bad fields', () => {
  const validResult = validateReleaseInput(DEFAULT_ANDROID_RELEASE);
  assert.equal(validResult.valid, true);
  assert.deepEqual(validResult.errors, []);

  const badResult = validateReleaseInput({
    ...DEFAULT_ANDROID_RELEASE,
    version: 'bad',
    versionCode: 100,
    minSupportedVersionCode: 120,
    apkUrl: 'javascript:alert(1)',
    sha256: 'short',
  });
  assert.equal(badResult.valid, false);
  assert.equal(badResult.errors.length >= 4, true);
});

test('checkAndroidUpdateStatus detects optional vs mandatory updates accurately', () => {
  const optionalUpdate = checkAndroidUpdateStatus(DEFAULT_ANDROID_RELEASE, 130);
  assert.equal(optionalUpdate.updateAvailable, true);
  assert.equal(optionalUpdate.mandatory, false);

  const mandatoryUpdate = checkAndroidUpdateStatus(DEFAULT_ANDROID_RELEASE, 110);
  assert.equal(mandatoryUpdate.updateAvailable, true);
  assert.equal(mandatoryUpdate.mandatory, true);

  const upToDate = checkAndroidUpdateStatus(
    DEFAULT_ANDROID_RELEASE,
    DEFAULT_ANDROID_RELEASE.versionCode
  );
  assert.equal(upToDate.updateAvailable, false);
  assert.equal(upToDate.mandatory, false);
});
