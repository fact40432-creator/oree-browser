# Keep Oree Browser entry activity and WebView JavaScript interfaces intact for release builds
-keep class app.oree.browser.MainActivity { *; }
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
