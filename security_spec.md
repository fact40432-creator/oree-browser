# Security Specification: Oree Mobile Browser Releases & Accounts

## 1. Data Invariants
1. Only a verified admin (`fact40432@gmail.com` with `email_verified == true` or an entry in `/admins/{uid}`) may create or update `/app_releases/{channelId}`.
2. Public visitors may read individual release documents via `get` (non-PII APK download URL, version, SHA-256) and cannot list or enumerate collections.
3. Every `apkUrl` must start with `https://` (`javascript:`, `data:`, `http:`, and malformed URLs are rejected).
4. `sha256` must strictly match 64 hexadecimal characters (`^[a-fA-F0-9]{64}$`).
5. `versionCode` and `minSupportedVersionCode` are bounded integers (`1..999999`) with `minSupportedVersionCode <= versionCode`.
6. User profiles in `/users/{userId}` contain PII (`email`) and are strictly readable and writable only by `userId == request.auth.uid` (and admins for `get`), with `list` disabled (`false`).
7. Users cannot self-assign admin roles, cannot store forged Pro entitlements in `/users/{userId}`, and cannot mutate immutable fields (`uid`, `email`, `createdAt`).
8. All timestamps (`createdAt`, `updatedAt`) must equal `request.time`.

## 2. Dirty Dozen Adversarial Payloads
1. Unauthenticated `create` on `/app_releases/android-latest` -> `PERMISSION_DENIED`.
2. Non-admin verified user `update` on `/app_releases/android-latest` -> `PERMISSION_DENIED`.
3. Spoofed admin email without `email_verified == true` writing `/app_releases/android-latest` -> `PERMISSION_DENIED`.
4. Admin writing `apkUrl: "javascript:alert(1)"` -> `PERMISSION_DENIED` (fails `^https://[^\s]+$`).
5. Admin writing ghost shadow field `{ isOfficial: true }` on create or update -> `PERMISSION_DENIED` (`hasOnly` / `affectedKeys().hasOnly()`).
6. Admin sending `versionCode: "143"` (string instead of int) or `minSupportedVersionCode > versionCode` -> `PERMISSION_DENIED`.
7. Admin overwriting immutable `createdAt` during update -> `PERMISSION_DENIED`.
8. Signed-in user `get` reading another user's `/users/{otherUid}` -> `PERMISSION_DENIED`.
9. Signed-in user `list` on `/users` -> `PERMISSION_DENIED`.
10. Signed-in user creating `/users/{ownUid}` with `role: "admin"` or `plan: "pro"` shadow field -> `PERMISSION_DENIED`.
11. Signed-in user spoofing `uid: "victim-uid"` inside `/users/{ownUid}` -> `PERMISSION_DENIED`.
12. Signed-in user forging `createdAt: Timestamp(2020-01-01)` instead of server `request.time` -> `PERMISSION_DENIED`.
