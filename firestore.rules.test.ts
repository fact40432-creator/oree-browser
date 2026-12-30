import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { validateReleaseInput, DEFAULT_ANDROID_RELEASE } from './src/utils/releaseManifest';

test('firestore.rules contains required default-deny net, email_verified guard, and field bounds', () => {
  const rules = fs.readFileSync('firestore.rules', 'utf8');
  assert.match(rules, /allow read, write: if false;/);
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  assert.match(rules, /fact40432@gmail\.com/);
  assert.match(rules, /allow list: if false;/);
  assert.match(rules, /affectedKeys\(\)\.hasOnly\(/);
});

test('Dirty Dozen release validation rejects unsafe payloads synchronously with rules', () => {
  const dirtyPayloads = [
    { ...DEFAULT_ANDROID_RELEASE, apkUrl: 'javascript:alert(1)' },
    { ...DEFAULT_ANDROID_RELEASE, apkUrl: 'http://plain.example.com/app.apk' },
    { ...DEFAULT_ANDROID_RELEASE, sha256: 'not-a-valid-sha256' },
    { ...DEFAULT_ANDROID_RELEASE, minSupportedVersionCode: 999, versionCode: 100 },
    { ...DEFAULT_ANDROID_RELEASE, version: 'invalid' },
  ];

  for (const payload of dirtyPayloads) {
    assert.equal(validateReleaseInput(payload).valid, false);
  }
});
