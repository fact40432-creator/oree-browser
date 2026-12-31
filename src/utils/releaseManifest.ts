export const ADMIN_EMAIL = 'fact40432@gmail.com';

export const RELEASE_LIMITS = {
  channelIdMin: 3,
  channelIdMax: 40,
  channelIdPattern: /^[a-z0-9-]+$/,
  versionMin: 5,
  versionMax: 32,
  versionPattern: /^[0-9]+\.[0-9]+\.[0-9]+([a-zA-Z0-9.\- ]*)?$/,
  versionCodeMin: 1,
  versionCodeMax: 999999,
  apkUrlMin: 12,
  apkUrlMax: 500,
  apkUrlPattern: /^https:\/\/[^\s]+$/,
  sizeLabelMin: 3,
  sizeLabelMax: 32,
  packageNameMin: 3,
  packageNameMax: 120,
  sha256Length: 64,
  sha256Pattern: /^[a-fA-F0-9]{64}$/,
  changelogMin: 1,
  changelogMax: 600,
} as const;

export interface AndroidReleaseManifest {
  channelId: string;
  version: string;
  versionCode: number;
  minSupportedVersionCode: number;
  mandatory: boolean;
  apkUrl: string;
  sizeLabel: string;
  packageName: string;
  sha256: string;
  changelog: string;
  updatedAt: string;
}

export interface ReleaseValidationResult {
  valid: boolean;
  errors: string[];
}

export const DEFAULT_ANDROID_RELEASE: AndroidReleaseManifest = {
  channelId: 'android-latest',
  version: '1.4.2',
  versionCode: 142,
  minSupportedVersionCode: 120,
  mandatory: false,
  apkUrl:
    'https://github.com/fact40432-creator/oree-browser/releases/download/v1.4.2/Oree-Mobile-1.4.2.apk',
  sizeLabel: '5.6 MB',
  packageName: 'Oree-Mobile-1.4.2.apk',
  sha256: 'b45acd120f5dc938c922e91250e92e4a10a2b18435f59973f295c9792eb2fd1a',
  changelog:
    'Includes Floating Video Downloader Popup, one-handed bottom thumb bar, Color-Matched Spaces, and #AAFF00 Daylight and Obsidian themes.',
  updatedAt: '2026-12-31T12:50:17.000Z',
};

export function isSafeHttpsUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (
    trimmed.length < RELEASE_LIMITS.apkUrlMin ||
    trimmed.length > RELEASE_LIMITS.apkUrlMax ||
    !RELEASE_LIMITS.apkUrlPattern.test(trimmed)
  ) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && parsed.hostname.length > 0;
  } catch {
    return false;
  }
}

export function validateReleaseInput(input: {
  version: string;
  versionCode: number;
  minSupportedVersionCode: number;
  apkUrl: string;
  sizeLabel: string;
  packageName: string;
  sha256: string;
  changelog: string;
}): ReleaseValidationResult {
  const errors: string[] = [];
  const version = input.version.trim();
  const apkUrl = input.apkUrl.trim();
  const sizeLabel = input.sizeLabel.trim();
  const packageName = input.packageName.trim();
  const sha256 = input.sha256.trim();
  const changelog = input.changelog.trim();

  if (
    version.length < RELEASE_LIMITS.versionMin ||
    version.length > RELEASE_LIMITS.versionMax ||
    !RELEASE_LIMITS.versionPattern.test(version)
  ) {
    errors.push('Version must follow semantic format like 1.4.3.');
  }

  if (
    !Number.isInteger(input.versionCode) ||
    input.versionCode < RELEASE_LIMITS.versionCodeMin ||
    input.versionCode > RELEASE_LIMITS.versionCodeMax
  ) {
    errors.push('Version code must be an integer between 1 and 999999.');
  }

  if (
    !Number.isInteger(input.minSupportedVersionCode) ||
    input.minSupportedVersionCode < RELEASE_LIMITS.versionCodeMin ||
    input.minSupportedVersionCode > input.versionCode
  ) {
    errors.push('Minimum supported version code must be <= Version code.');
  }

  if (!isSafeHttpsUrl(apkUrl)) {
    errors.push('APK URL must be a valid https:// link (12-500 chars).');
  }

  if (sizeLabel.length < RELEASE_LIMITS.sizeLabelMin || sizeLabel.length > RELEASE_LIMITS.sizeLabelMax) {
    errors.push('Size label must be 3-32 characters (for example, 18.4 MB).');
  }

  if (
    packageName.length < RELEASE_LIMITS.packageNameMin ||
    packageName.length > RELEASE_LIMITS.packageNameMax
  ) {
    errors.push('Package name must be 3-120 characters.');
  }

  if (sha256.length !== RELEASE_LIMITS.sha256Length || !RELEASE_LIMITS.sha256Pattern.test(sha256)) {
    errors.push('SHA-256 must be exactly 64 hexadecimal characters.');
  }

  if (changelog.length < RELEASE_LIMITS.changelogMin || changelog.length > RELEASE_LIMITS.changelogMax) {
    errors.push('Changelog must be 1-600 characters.');
  }

  return { valid: errors.length === 0, errors };
}

export function checkAndroidUpdateStatus(
  latest: AndroidReleaseManifest,
  currentVersionCode: number | null
): {
  updateAvailable: boolean;
  mandatory: boolean;
  latest: AndroidReleaseManifest;
} {
  if (currentVersionCode === null || !Number.isFinite(currentVersionCode) || currentVersionCode < 0) {
    return {
      updateAvailable: false,
      mandatory: false,
      latest,
    };
  }

  const updateAvailable = latest.versionCode > currentVersionCode;
  const mandatory =
    updateAvailable && (latest.mandatory || currentVersionCode < latest.minSupportedVersionCode);

  return {
    updateAvailable,
    mandatory,
    latest,
  };
}
