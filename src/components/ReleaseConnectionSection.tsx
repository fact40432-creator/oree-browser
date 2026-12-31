import { Check, Code2, Lock, RefreshCw, UploadCloud } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import type { ReleasePublishInput } from '../hooks/useOreeAccount';
import {
  ADMIN_EMAIL,
  validateReleaseInput,
  type AndroidReleaseManifest,
} from '../utils/releaseManifest';

interface ReleaseConnectionSectionProps {
  user: User | null;
  isAdmin: boolean;
  authBusy: boolean;
  latestRelease: AndroidReleaseManifest;
  releaseFromDb: boolean;
  onSignIn: () => Promise<void>;
  onPublishRelease: (input: ReleasePublishInput) => Promise<void>;
}

const ANDROID_KOTLIN_SNIPPET = `// Call on app launch in MainActivity (no paid update SDK needed)
val res = URL("https://YOUR-SITE-URL/version.json").readText()
val json = JSONObject(res)
val latestCode = json.getInt("versionCode")
if (latestCode > BuildConfig.VERSION_CODE) {
  val apkUrl = json.getString("apkUrl")
  val mandatory = json.getBoolean("mandatory")
  showUpdateDialog(apkUrl, json.getString("changelog"), mandatory)
}`;

export function ReleaseConnectionSection({
  user,
  isAdmin,
  authBusy,
  latestRelease,
  releaseFromDb,
  onSignIn,
  onPublishRelease,
}: ReleaseConnectionSectionProps) {
  const [formState, setFormState] = useState<ReleasePublishInput>({
    version: latestRelease.version,
    versionCode: latestRelease.versionCode,
    minSupportedVersionCode: latestRelease.minSupportedVersionCode,
    mandatory: latestRelease.mandatory,
    apkUrl: latestRelease.apkUrl,
    sizeLabel: latestRelease.sizeLabel,
    packageName: latestRelease.packageName,
    sha256: latestRelease.sha256,
    changelog: latestRelease.changelog,
  });

  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [publishSuccess, setPublishSuccess] = useState<string | null>(null);

  const [feedPreview, setFeedPreview] = useState<string | null>(null);
  const [feedLoading, setFeedLoading] = useState(false);
  const [showSnippet, setShowSnippet] = useState(false);

  useEffect(() => {
    setFormState({
      version: latestRelease.version,
      versionCode: latestRelease.versionCode,
      minSupportedVersionCode: latestRelease.minSupportedVersionCode,
      mandatory: latestRelease.mandatory,
      apkUrl: latestRelease.apkUrl,
      sizeLabel: latestRelease.sizeLabel,
      packageName: latestRelease.packageName,
      sha256: latestRelease.sha256,
      changelog: latestRelease.changelog,
    });
  }, [latestRelease]);

  async function handleTestFeed() {
    setFeedLoading(true);
    try {
      const res = await fetch('/api/app-update?currentVersionCode=140');
      const json = await res.json();
      setFeedPreview(JSON.stringify(json, null, 2));
    } catch {
      setFeedPreview('Unable to reach /api/app-update right now.');
    } finally {
      setFeedLoading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setPublishError(null);
    setPublishSuccess(null);

    const validation = validateReleaseInput(formState);
    if (!validation.valid) {
      setPublishError(validation.errors[0]);
      return;
    }

    setPublishing(true);
    try {
      await onPublishRelease(formState);
      setPublishSuccess(`Published v${formState.version} (build ${formState.versionCode}) live.`);
    } catch (err) {
      setPublishError(err instanceof Error ? err.message : 'Failed to publish release.');
    } finally {
      setPublishing(false);
    }
  }

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://your-site.app';

  return (
    <section
      id="connect"
      className="border-t border-[#DDE2D5] bg-[#ECEFE6]/60 py-16 sm:py-20 dark:border-[#242A1E] dark:bg-[#11140E]"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[#525A49] dark:text-[#98A18D]">
            APK Hosting, Auto-Updates &amp; Owner Console
          </p>
          <h2 className="font-display mt-2 text-2xl font-semibold tracking-tight text-[#11140E] [text-wrap:balance] sm:text-4xl dark:text-[#F2F5EC]">
            Lowest-cost setup to ship APKs, push app updates, and get paid.
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#42493A] dark:text-[#B4BCA9]">
            Store your signed APK for free on GitHub Releases or Cloudflare R2, let your Android
            app poll <code className="font-mono text-xs">/version.json</code> for updates, and route
            subscriptions automatically by country: Safepay for Pakistan (PKR) and Paddle worldwide
            (USD).
          </p>
        </div>

        {/* 3-Step Zero-Cost Architecture Summary */}
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-[#DDE2D5] bg-white p-5 dark:border-[#242A1E] dark:bg-[#151912]">
            <span className="font-mono text-xs font-semibold text-[#496E00] dark:text-[#AAFF00]">
              01 · $0 Hosting
            </span>
            <h3 className="font-display mt-2 text-base font-semibold text-[#11140E] dark:text-[#F2F5EC]">
              Connect Your APK
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#525A49] dark:text-[#98A18D]">
              Upload <code className="font-mono">Oree-Mobile.apk</code> to GitHub Releases ($0) or
              Cloudflare R2 (10 GB free), then paste the HTTPS link below.
            </p>
          </div>

          <div className="rounded-2xl border border-[#DDE2D5] bg-white p-5 dark:border-[#242A1E] dark:bg-[#151912]">
            <span className="font-mono text-xs font-semibold text-[#496E00] dark:text-[#AAFF00]">
              02 · Auto-Update Feed
            </span>
            <h3 className="font-display mt-2 text-base font-semibold text-[#11140E] dark:text-[#F2F5EC]">
              Check /version.json
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#525A49] dark:text-[#98A18D]">
              Your Android app checks <code className="font-mono">{origin}/version.json</code> on
              startup. Whenever <code className="font-mono">versionCode</code> increases, users get
              an instant update prompt.
            </p>
          </div>

          <div className="rounded-2xl border border-[#DDE2D5] bg-white p-5 dark:border-[#242A1E] dark:bg-[#151912]">
            <span className="font-mono text-xs font-semibold text-[#496E00] dark:text-[#AAFF00]">
              03 · Country-Based Payouts
            </span>
            <h3 className="font-display mt-2 text-base font-semibold text-[#11140E] dark:text-[#F2F5EC]">
              Safepay &amp; Paddle Routing
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#525A49] dark:text-[#98A18D]">
              Pakistan pays in PKR via Safepay (JazzCash, Easypaisa, Raast &amp; local cards).
              Global users pay in USD via Paddle (Visa, Mastercard, Apple Pay), issuing an{' '}
              <code className="font-mono">OREE-PRO</code> key automatically.
            </p>
          </div>
        </div>

        {/* Live Update Endpoint Tester + Android Snippet */}
        <div className="mt-6 rounded-2xl border border-[#DDE2D5] bg-white p-5 sm:p-6 dark:border-[#242A1E] dark:bg-[#151912]">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <span className="text-xs font-medium text-[#525A49] dark:text-[#98A18D]">
                Live Android Update Endpoint ({releaseFromDb ? 'Synced from Database' : 'Default Release'})
              </span>
              <code className="mt-1 block truncate font-mono text-xs text-[#11140E] dark:text-[#AAFF00]">
                GET {origin}/version.json
              </code>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleTestFeed()}
                disabled={feedLoading}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#DDE2D5] px-4 text-xs font-medium text-[#11140E] transition-colors hover:bg-[#F6F7F2] dark:border-[#293022] dark:text-[#F2F5EC] dark:hover:bg-[#1E2419]"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${feedLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>{feedLoading ? 'Checking...' : 'Test /version.json'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowSnippet((prev) => !prev)}
                aria-expanded={showSnippet}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#DDE2D5] px-4 text-xs font-medium text-[#11140E] transition-colors hover:bg-[#F6F7F2] dark:border-[#293022] dark:text-[#F2F5EC] dark:hover:bg-[#1E2419]"
              >
                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{showSnippet ? 'Hide Android Code' : 'Android Update Code'}</span>
              </button>
            </div>
          </div>

          {feedPreview && (
            <pre className="mt-4 overflow-x-auto rounded-xl border border-[#DDE2D5] bg-[#F6F7F2] p-4 font-mono text-xs text-[#11140E] dark:border-[#242A1E] dark:bg-[#0B0D09] dark:text-[#D5DDD0]">
              {feedPreview}
            </pre>
          )}

          {showSnippet && (
            <pre className="mt-4 overflow-x-auto rounded-xl border border-[#DDE2D5] bg-[#F6F7F2] p-4 font-mono text-xs text-[#11140E] dark:border-[#242A1E] dark:bg-[#0B0D09] dark:text-[#D5DDD0]">
              {ANDROID_KOTLIN_SNIPPET}
            </pre>
          )}
        </div>

        {/* Owner APK Release Manager */}
        <div className="mt-6 rounded-2xl border border-[#DDE2D5] bg-white p-5 sm:p-6 dark:border-[#242A1E] dark:bg-[#151912]">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#11140E] dark:text-[#F2F5EC]">
                Publish APK Release Update
              </h3>
              <p className="mt-1 text-xs text-[#525A49] dark:text-[#98A18D]">
                CEO: <span className="font-semibold text-[#11140E] dark:text-[#AAFF00]">SYED ALI RAZA</span> · Update the Android download link and{' '}
                <code className="font-mono">/version.json</code> manifest without redeploying code.
              </p>
            </div>

            {!isAdmin && (
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void onSignIn()}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#8FD600] bg-[#AAFF00] px-4 text-xs font-semibold text-[#0B0D09] transition-opacity hover:opacity-90 dark:border-transparent"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {user ? `Signed in as ${user.email}` : `Owner Sign In (${ADMIN_EMAIL})`}
                </span>
              </button>
            )}
          </div>

          {!isAdmin ? (
            <p className="mt-4 rounded-xl border border-[#DDE2D5] bg-[#F6F7F2] px-4 py-3 text-xs text-[#42493A] dark:border-[#242A1E] dark:bg-[#0B0D09] dark:text-[#98A18D]">
              Release publishing is locked by Firestore rules to the verified owner account (
              <span className="font-mono">{ADMIN_EMAIL}</span>).
            </p>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="apk-url" className="block text-xs font-medium text-[#11140E] dark:text-[#F2F5EC]">
                  Direct HTTPS APK URL (GitHub Release or Cloudflare R2)
                </label>
                <input
                  id="apk-url"
                  type="url"
                  required
                  value={formState.apkUrl}
                  onChange={(e) => setFormState((prev) => ({ ...prev, apkUrl: e.target.value }))}
                  placeholder="https://github.com/your-org/oree/releases/download/v1.4.3/Oree-Mobile.apk"
                  className="mt-1.5 w-full rounded-xl border border-[#D3D9CA] bg-[#F6F7F2] px-3.5 py-2.5 font-mono text-xs text-[#11140E] focus:border-[#496E00] focus:outline-none dark:border-[#293022] dark:bg-[#0B0D09] dark:text-[#F2F5EC] dark:focus:border-[#AAFF00]"
                />
              </div>

              <div>
                <label htmlFor="release-version" className="block text-xs font-medium text-[#11140E] dark:text-[#F2F5EC]">
                  Version Name
                </label>
                <input
                  id="release-version"
                  type="text"
                  required
                  value={formState.version}
                  onChange={(e) => setFormState((prev) => ({ ...prev, version: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-[#D3D9CA] bg-[#F6F7F2] px-3.5 py-2.5 font-mono text-xs text-[#11140E] dark:border-[#293022] dark:bg-[#0B0D09] dark:text-[#F2F5EC]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="version-code" className="block text-xs font-medium text-[#11140E] dark:text-[#F2F5EC]">
                    Version Code
                  </label>
                  <input
                    id="version-code"
                    type="number"
                    min={1}
                    max={999999}
                    required
                    value={formState.versionCode}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, versionCode: Number(e.target.value) || 1 }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#D3D9CA] bg-[#F6F7F2] px-3.5 py-2.5 font-mono text-xs text-[#11140E] dark:border-[#293022] dark:bg-[#0B0D09] dark:text-[#F2F5EC]"
                  />
                </div>
                <div>
                  <label htmlFor="min-version-code" className="block text-xs font-medium text-[#11140E] dark:text-[#F2F5EC]">
                    Min Supported Code
                  </label>
                  <input
                    id="min-version-code"
                    type="number"
                    min={1}
                    max={999999}
                    required
                    value={formState.minSupportedVersionCode}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        minSupportedVersionCode: Number(e.target.value) || 1,
                      }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#D3D9CA] bg-[#F6F7F2] px-3.5 py-2.5 font-mono text-xs text-[#11140E] dark:border-[#293022] dark:bg-[#0B0D09] dark:text-[#F2F5EC]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="apk-size" className="block text-xs font-medium text-[#11140E] dark:text-[#F2F5EC]">
                  Size Label
                </label>
                <input
                  id="apk-size"
                  type="text"
                  required
                  value={formState.sizeLabel}
                  onChange={(e) => setFormState((prev) => ({ ...prev, sizeLabel: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-[#D3D9CA] bg-[#F6F7F2] px-3.5 py-2.5 font-mono text-xs text-[#11140E] dark:border-[#293022] dark:bg-[#0B0D09] dark:text-[#F2F5EC]"
                />
              </div>

              <div>
                <label htmlFor="package-name" className="block text-xs font-medium text-[#11140E] dark:text-[#F2F5EC]">
                  APK Filename
                </label>
                <input
                  id="package-name"
                  type="text"
                  required
                  value={formState.packageName}
                  onChange={(e) => setFormState((prev) => ({ ...prev, packageName: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-[#D3D9CA] bg-[#F6F7F2] px-3.5 py-2.5 font-mono text-xs text-[#11140E] dark:border-[#293022] dark:bg-[#0B0D09] dark:text-[#F2F5EC]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="sha256-input" className="block text-xs font-medium text-[#11140E] dark:text-[#F2F5EC]">
                  SHA-256 Checksum (64 hex chars)
                </label>
                <input
                  id="sha256-input"
                  type="text"
                  required
                  maxLength={64}
                  value={formState.sha256}
                  onChange={(e) => setFormState((prev) => ({ ...prev, sha256: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-[#D3D9CA] bg-[#F6F7F2] px-3.5 py-2.5 font-mono text-xs text-[#11140E] dark:border-[#293022] dark:bg-[#0B0D09] dark:text-[#F2F5EC]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="changelog-input" className="block text-xs font-medium text-[#11140E] dark:text-[#F2F5EC]">
                  Update Notes (shown in app update prompt)
                </label>
                <textarea
                  id="changelog-input"
                  rows={2}
                  required
                  maxLength={600}
                  value={formState.changelog}
                  onChange={(e) => setFormState((prev) => ({ ...prev, changelog: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-[#D3D9CA] bg-[#F6F7F2] px-3.5 py-2.5 text-xs text-[#11140E] dark:border-[#293022] dark:bg-[#0B0D09] dark:text-[#F2F5EC]"
                />
              </div>

              <div className="flex items-center justify-between sm:col-span-2">
                <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-xs text-[#11140E] dark:text-[#F2F5EC]">
                  <input
                    type="checkbox"
                    checked={formState.mandatory}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, mandatory: e.target.checked }))
                    }
                    className="h-4 w-4 accent-[#AAFF00]"
                  />
                  <span>Mandatory update prompt in app</span>
                </label>

                <button
                  type="submit"
                  disabled={publishing}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#8FD600] bg-[#AAFF00] px-5 text-xs font-semibold text-[#0B0D09] transition-opacity hover:opacity-90 disabled:opacity-60 dark:border-transparent"
                >
                  <UploadCloud className="h-4 w-4" aria-hidden="true" />
                  <span>{publishing ? 'Publishing...' : 'Publish Release'}</span>
                </button>
              </div>

              {publishError && (
                <p role="alert" className="text-xs font-medium text-red-600 sm:col-span-2 dark:text-red-400">
                  {publishError}
                </p>
              )}
              {publishSuccess && (
                <p
                  role="status"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#496E00] sm:col-span-2 dark:text-[#AAFF00]"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{publishSuccess}</span>
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
