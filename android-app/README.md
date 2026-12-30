# Oree Browser Android Starter (`app.oree.browser`)

This folder contains the starter Android Studio (Kotlin) project wired to your Oree Browser website.

## Included Features
- **Real WebView Browser + Bottom Thumb Bar**: Search/URL input, Back button, and instant HTTPS/DuckDuckGo navigation anchored at the bottom.
- **Work / Reading / Private Spaces**: Separate active session URLs, with automatic cookie/history clearing when leaving `Private`.
- **Tracker & Ad Shield**: Intercepts common third-party tracking and ad domains inside `shouldInterceptRequest`.
- **Reader Mode**: Injects clean high-contrast `#0B0D09` / `#F2F5EC` reading layout CSS.
- **Floating Video Downloader Popup**: Automatically detects playing HTML5 `<video>` streams or `.mp4`/`.webm` requests and pops up a one-tap `DownloadManager` save card above the thumb bar.
- **Auto-Update Check**: Fetches `/version.json` from your website on launch (`BuildConfig.UPDATE_MANIFEST_URL`) and prompts users whenever `versionCode > 142`.
- **Oree Pro Unlocker**: Accepts your website's `OREE-PRO-XXXX-XXXX-XXXX` license key.

## How to Build Your APK
1. Open the `android-app/` folder in **Android Studio**.
2. Wait for Gradle Sync to finish.
3. Click **Build -> Generate Signed App Bundle / APK -> APK** (or **Build -> Build APK(s)** for testing).
4. Upload the generated `.apk` file to **GitHub Releases** (free) and calculate its SHA-256 checksum.
5. Sign in as `fact40432@gmail.com` on your Oree Browser website and publish the new APK URL, `versionCode`, and SHA-256.
