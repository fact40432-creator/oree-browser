import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../lib/firebase';
import {
  ADMIN_EMAIL,
  DEFAULT_ANDROID_RELEASE,
  isSafeHttpsUrl,
  validateReleaseInput,
  type AndroidReleaseManifest,
} from '../utils/releaseManifest';
import type { MobileOS } from '../utils/mobileState';
import type { ProBillingCycle, ProPlatform } from '../utils/proPricing';

export interface SubscriptionStatusState {
  paymentConfigured: boolean;
  paymentProvider: 'safepay' | 'paddle' | 'lemonsqueezy' | 'stripe' | 'none';
  stripeConfigured: boolean;
  plan: 'free' | 'pro';
  billingCycle: 'monthly' | 'yearly' | null;
  status: 'active' | 'inactive';
  expiresAt: string | null;
  licenseKey: string | null;
}

const DEFAULT_SUBSCRIPTION: SubscriptionStatusState = {
  paymentConfigured: false,
  paymentProvider: 'none',
  stripeConfigured: false,
  plan: 'free',
  billingCycle: null,
  status: 'inactive',
  expiresAt: null,
  licenseKey: null,
};

export interface ReleasePublishInput {
  version: string;
  versionCode: number;
  minSupportedVersionCode: number;
  mandatory: boolean;
  apkUrl: string;
  sizeLabel: string;
  packageName: string;
  sha256: string;
  changelog: string;
}

export function useOreeAccount(preferredOs: MobileOS) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [latestRelease, setLatestRelease] = useState<AndroidReleaseManifest>(
    DEFAULT_ANDROID_RELEASE
  );
  const [releaseFromDb, setReleaseFromDb] = useState(false);
  const [subscription, setSubscription] =
    useState<SubscriptionStatusState>(DEFAULT_SUBSCRIPTION);
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);

  const loadLatestRelease = useCallback(async () => {
    const releasePath = 'app_releases/android-latest';
    try {
      const snap = await getDoc(doc(db, 'app_releases', 'android-latest'));
      if (!snap.exists()) {
        setReleaseFromDb(false);
        return;
      }
      const data = snap.data();
      if (
        typeof data.apkUrl === 'string' &&
        isSafeHttpsUrl(data.apkUrl) &&
        typeof data.version === 'string' &&
        typeof data.versionCode === 'number' &&
        typeof data.sha256 === 'string'
      ) {
        const updatedAt =
          data.updatedAt && typeof data.updatedAt.toDate === 'function'
            ? (data.updatedAt.toDate() as Date).toISOString()
            : DEFAULT_ANDROID_RELEASE.updatedAt;
        setLatestRelease({
          channelId: 'android-latest',
          version: data.version,
          versionCode: data.versionCode,
          minSupportedVersionCode:
            typeof data.minSupportedVersionCode === 'number'
              ? data.minSupportedVersionCode
              : 1,
          mandatory: Boolean(data.mandatory),
          apkUrl: data.apkUrl,
          sizeLabel:
            typeof data.sizeLabel === 'string'
              ? data.sizeLabel
              : DEFAULT_ANDROID_RELEASE.sizeLabel,
          packageName:
            typeof data.packageName === 'string'
              ? data.packageName
              : DEFAULT_ANDROID_RELEASE.packageName,
          sha256: data.sha256,
          changelog:
            typeof data.changelog === 'string'
              ? data.changelog
              : DEFAULT_ANDROID_RELEASE.changelog,
          updatedAt,
        });
        setReleaseFromDb(true);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, releasePath);
    }
  }, []);

  const refreshSubscription = useCallback(async (currentUser: User | null) => {
    if (!currentUser) {
      setSubscription(DEFAULT_SUBSCRIPTION);
      return;
    }

    setSubscriptionLoading(true);
    try {
      const idToken = await currentUser.getIdToken();
      const params = new URLSearchParams(window.location.search);
      const checkoutStatus = params.get('checkout');
      const sessionId = params.get('session_id');

      if (checkoutStatus === 'success' && sessionId) {
        const verifyRes = await fetch('/api/checkout/verify-session', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({ sessionId }),
        });
        if (verifyRes.ok) {
          const verified = (await verifyRes.json()) as SubscriptionStatusState;
          setSubscription(verified);
          window.history.replaceState({}, '', `${window.location.pathname}#pro`);
          return;
        }
      } else if (
        checkoutStatus === 'success' &&
        (params.get('provider') === 'lemonsqueezy' ||
          params.get('provider') === 'safepay' ||
          params.get('provider') === 'paddle')
      ) {
        window.history.replaceState({}, '', `${window.location.pathname}#pro`);
      }

      const res = await fetch('/api/subscription/status', {
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      });
      if (res.ok) {
        const data = (await res.json()) as SubscriptionStatusState;
        setSubscription({
          paymentConfigured: Boolean(data.paymentConfigured),
          paymentProvider: data.paymentProvider ?? 'none',
          stripeConfigured: Boolean(data.stripeConfigured),
          plan: data.plan === 'pro' ? 'pro' : 'free',
          billingCycle: data.billingCycle ?? null,
          status: data.status === 'active' ? 'active' : 'inactive',
          expiresAt: data.expiresAt ?? null,
          licenseKey: data.licenseKey ?? null,
        });
      }
    } catch {
      // Preserve current state if network request fails silently
    } finally {
      setSubscriptionLoading(false);
    }
  }, []);

  const syncUserProfile = useCallback(
    async (currentUser: User) => {
      if (!currentUser.email || !currentUser.emailVerified) return;
      const userPath = `users/${currentUser.uid}`;
      const userRef = doc(db, 'users', currentUser.uid);
      const cleanName =
        (currentUser.displayName || currentUser.email.split('@')[0] || 'Oree User').slice(0, 100);

      try {
        const existingSnap = await getDoc(userRef);
        if (!existingSnap.exists()) {
          await setDoc(userRef, {
            uid: currentUser.uid,
            email: currentUser.email.slice(0, 254),
            displayName: cleanName,
            preferredOs,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          const data = existingSnap.data();
          if (data.preferredOs !== preferredOs || data.displayName !== cleanName) {
            await updateDoc(userRef, {
              displayName: cleanName,
              preferredOs,
              updatedAt: serverTimestamp(),
            });
          }
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, userPath);
      }
    },
    [preferredOs]
  );

  useEffect(() => {
    void testConnection();
    void loadLatestRelease();

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        void syncUserProfile(nextUser);
        void refreshSubscription(nextUser);
      } else {
        setSubscription(DEFAULT_SUBSCRIPTION);
      }
    });

    return unsubscribe;
  }, [loadLatestRelease, refreshSubscription, syncUserProfile]);

  async function signInWithGoogle() {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to sign in with Google.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    } finally {
      setAuthBusy(false);
    }
  }

  async function signOutAccount() {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signOut(auth);
      setSubscription(DEFAULT_SUBSCRIPTION);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Unable to sign out.');
    } finally {
      setAuthBusy(false);
    }
  }

  async function startProCheckout(
    plan: ProBillingCycle,
    platform: ProPlatform = 'android',
    countryCode: string = 'US'
  ): Promise<{
    configured: boolean;
    checkoutUrl?: string;
    message?: string;
  }> {
    if (!user) {
      return { configured: false, message: 'Please sign in with Google first.' };
    }

    const idToken = await user.getIdToken();
    const res = await fetch('/api/checkout/create-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ plan, platform, countryCode }),
    });

    const data = (await res.json()) as {
      configured?: boolean;
      url?: string;
      message?: string;
      error?: string;
    };

    if (!res.ok) {
      return {
        configured: false,
        message: data.error || 'Checkout request failed.',
      };
    }

    if (!data.configured || !data.url) {
      return {
        configured: false,
        message: data.message,
      };
    }

    return {
      configured: true,
      checkoutUrl: data.url,
    };
  }

  async function publishAndroidRelease(input: ReleasePublishInput): Promise<void> {
    if (!user || user.email !== ADMIN_EMAIL || !user.emailVerified) {
      throw new Error('Only the verified owner account can publish Android releases.');
    }

    const validation = validateReleaseInput(input);
    if (!validation.valid) {
      throw new Error(validation.errors[0]);
    }

    const releasePath = 'app_releases/android-latest';
    const docRef = doc(db, 'app_releases', 'android-latest');
    const cleanPayload = {
      version: input.version.trim(),
      versionCode: input.versionCode,
      minSupportedVersionCode: input.minSupportedVersionCode,
      mandatory: Boolean(input.mandatory),
      apkUrl: input.apkUrl.trim(),
      sizeLabel: input.sizeLabel.trim(),
      packageName: input.packageName.trim(),
      sha256: input.sha256.trim().toLowerCase(),
      changelog: input.changelog.trim(),
      updatedByUid: user.uid,
    };

    try {
      const existingSnap = await getDoc(docRef);
      if (!existingSnap.exists()) {
        await setDoc(docRef, {
          channelId: 'android-latest',
          ...cleanPayload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(docRef, {
          ...cleanPayload,
          updatedAt: serverTimestamp(),
        });
      }
      await loadLatestRelease();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, releasePath);
    }
  }

  const isAdmin = Boolean(user && user.email === ADMIN_EMAIL && user.emailVerified);

  return {
    authReady,
    user,
    isAdmin,
    authBusy,
    authError,
    latestRelease,
    releaseFromDb,
    subscription,
    subscriptionLoading,
    signInWithGoogle,
    signOutAccount,
    startProCheckout,
    publishAndroidRelease,
  };
}
