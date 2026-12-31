# Oree Browser — iOS (SwiftUI + WKWebView)

Native iPhone & iPad edition of Oree Browser (`app.oree.browser.ios`), built in SwiftUI with `#0B0D09` Carbon Obsidian + `#AAFF00` Lime Chartreuse design.

## Features Included
- **Bottom One-Handed Thumb Bar**: URL/Search bar, Back button, Tracker Shield toggle, Reader Mode, and Pro Key activation in bottom reach zone.
- **Color-Matched Spaces**: `Work`, `Reading`, and `Private` (`WKWebsiteDataStore.nonPersistent()` that clears session data on switch).
- **WebKit Tracker Shield**: Native `WKContentRuleList` blocking ad/tracker domains.
- **Floating Video Downloader Popup**: Detects HTML5 `<video>` streams (`mp4`, `webm`, `m4v`, `mov`) and saves HTTPS videos into the **Files** app (`Oree Browser` folder).
- **Oree Pro Unlocker**: Supports `OREE-PRO-XXXX-XXXX-XXXX` license keys from the website.

## Building on Mac / GitHub Actions
1. Install Xcode 15+ and XcodeGen (`brew install xcodegen`).
2. Inside `ios-app/`, run `xcodegen generate` and open `OreeBrowser.xcodeproj`.
3. Note on iPhone distribution: Unlike Android `.apk`, Apple requires an **Apple Developer Program ($99/yr)** signing certificate to publish via **TestFlight** or the **App Store** for general users. Without a paid Apple account, you can install on your own iPhone for 7-day testing via Xcode or AltStore using the `Oree-iOS-1.4.2-unsigned.ipa` artifact built by GitHub Actions.
