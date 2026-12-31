package app.oree.browser

import android.annotation.SuppressLint
import android.app.DownloadManager
import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import android.os.Bundle
import android.os.Environment
import android.view.View
import android.view.inputmethod.EditorInfo
import android.webkit.CookieManager
import android.webkit.JavascriptInterface
import android.webkit.URLUtil
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import org.json.JSONObject
import java.io.ByteArrayInputStream
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var urlInput: EditText
    private lateinit var btnShield: Button
    private lateinit var btnProKey: Button
    private lateinit var btnSpaceWork: Button
    private lateinit var btnSpaceReading: Button
    private lateinit var btnSpacePrivate: Button
    private lateinit var videoDownloadPopup: LinearLayout
    private lateinit var videoPopupSubtitle: TextView
    private lateinit var btnDownloadVideo: Button
    private lateinit var btnDismissVideoPopup: Button

    private var shieldEnabled = true
    private var readerMode = false
    private var activeSpace = "work"
    private var detectedVideoUrl: String? = null
    private var detectedVideoTitle: String = "Oree Video"
    private val dismissedVideoUrls = mutableSetOf<String>()

    private val spaceUrls = mutableMapOf(
        "work" to "https://duckduckgo.com",
        "reading" to "https://en.m.wikipedia.org/wiki/Special:Random",
        "private" to "https://duckduckgo.com"
    )

    private val trackerHosts = setOf(
        "doubleclick.net",
        "googlesyndication.com",
        "googleadservices.com",
        "google-analytics.com",
        "googletagmanager.com",
        "connect.facebook.net",
        "scorecardresearch.com",
        "adservice.google.com",
        "ads.yahoo.com"
    )

    private val videoExtensions = listOf(".mp4", ".webm", ".m4v", ".mov")

    inner class OreeVideoBridge {
        @JavascriptInterface
        fun onVideoDetected(videoUrl: String?, pageTitle: String?) {
            val cleanUrl = videoUrl?.trim().orEmpty()
            if (cleanUrl.isEmpty()) return
            runOnUiThread {
                showVideoDownloadPopup(cleanUrl, pageTitle?.trim().orEmpty())
            }
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        webView = findViewById(R.id.webView)
        urlInput = findViewById(R.id.urlInput)
        btnShield = findViewById(R.id.btnShield)
        btnProKey = findViewById(R.id.btnProKey)
        btnSpaceWork = findViewById(R.id.btnSpaceWork)
        btnSpaceReading = findViewById(R.id.btnSpaceReading)
        btnSpacePrivate = findViewById(R.id.btnSpacePrivate)
        videoDownloadPopup = findViewById(R.id.videoDownloadPopup)
        videoPopupSubtitle = findViewById(R.id.videoPopupSubtitle)
        btnDownloadVideo = findViewById(R.id.btnDownloadVideo)
        btnDismissVideoPopup = findViewById(R.id.btnDismissVideoPopup)

        configureWebView()
        bindControls()
        refreshProButtonState()
        loadAddress(spaceUrls[activeSpace] ?: "https://duckduckgo.com")
        checkAppUpdate()
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun configureWebView() {
        val prefs = getSharedPreferences("oree_prefs", MODE_PRIVATE)
        val isPro = !prefs.getString("pro_key", null).isNullOrBlank()

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            cacheMode = if (isPro) WebSettings.LOAD_CACHE_ELSE_NETWORK else WebSettings.LOAD_DEFAULT
            builtInZoomControls = true
            displayZoomControls = false
            useWideViewPort = true
            loadWithOverviewMode = true
            mediaPlaybackRequiresUserGesture = false
        }

        webView.addJavascriptInterface(OreeVideoBridge(), "OreeVideoBridge")

        webView.webViewClient = object : WebViewClient() {
            override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                super.onPageStarted(view, url, favicon)
                detectedVideoUrl = null
                dismissedVideoUrls.clear()
                videoDownloadPopup.visibility = View.GONE
            }

            override fun shouldInterceptRequest(
                view: WebView?,
                request: WebResourceRequest?
            ): WebResourceResponse? {
                if (request == null) {
                    return super.shouldInterceptRequest(view, request)
                }
                val requestUrl = request.url.toString()
                val host = request.url.host?.lowercase()
                if (shieldEnabled && host != null && trackerHosts.any { host == it || host.endsWith(".$it") }) {
                    return WebResourceResponse("text/plain", "utf-8", ByteArrayInputStream(ByteArray(0)))
                }

                val path = request.url.path?.lowercase().orEmpty()
                if (requestUrl.startsWith("https://") && videoExtensions.any { path.endsWith(it) }) {
                    runOnUiThread {
                        showVideoDownloadPopup(requestUrl, webView.title ?: "Oree Video")
                    }
                }
                return super.shouldInterceptRequest(view, request)
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                if (url != null) {
                    urlInput.setText(url)
                    spaceUrls[activeSpace] = url
                }
                injectVideoDetectorScript()
                if (readerMode) {
                    applyReaderCss()
                }
            }
        }
    }

    private fun bindControls() {
        findViewById<Button>(R.id.btnBack).setOnClickListener {
            if (webView.canGoBack()) {
                webView.goBack()
            }
        }

        findViewById<Button>(R.id.btnGo).setOnClickListener {
            loadAddress(urlInput.text.toString())
        }

        urlInput.setOnEditorActionListener { _, actionId, _ ->
            if (actionId == EditorInfo.IME_ACTION_GO) {
                loadAddress(urlInput.text.toString())
                true
            } else {
                false
            }
        }

        btnShield.setOnClickListener {
            shieldEnabled = !shieldEnabled
            btnShield.text = if (shieldEnabled) "Shield: ON" else "Shield: OFF"
            webView.reload()
        }

        findViewById<Button>(R.id.btnReaderMode).setOnClickListener {
            readerMode = !readerMode
            if (readerMode) {
                applyReaderCss()
            } else {
                webView.reload()
            }
        }

        btnSpaceWork.setOnClickListener { switchSpace("work") }
        btnSpaceReading.setOnClickListener { switchSpace("reading") }
        btnSpacePrivate.setOnClickListener { switchSpace("private") }
        btnProKey.setOnClickListener { showProUnlockDialog() }

        btnDownloadVideo.setOnClickListener {
            downloadDetectedVideo()
        }

        btnDismissVideoPopup.setOnClickListener {
            detectedVideoUrl?.let { dismissedVideoUrls.add(it) }
            videoDownloadPopup.visibility = View.GONE
        }
    }

    private fun injectVideoDetectorScript() {
        val js = """
            (function() {
              if (window.__oreeVideoDetectorBound) return;
              window.__oreeVideoDetectorBound = true;
              function notifyVideo(videoEl) {
                if (!videoEl) return;
                var src = videoEl.currentSrc || videoEl.src;
                if (!src) {
                  var sourceEl = videoEl.querySelector('source[src]');
                  if (sourceEl) src = sourceEl.src;
                }
                if (src && window.OreeVideoBridge) {
                  window.OreeVideoBridge.onVideoDetected(src, document.title || 'Oree Video');
                }
              }
              document.addEventListener('play', function(e) {
                if (e.target && e.target.tagName === 'VIDEO') {
                  notifyVideo(e.target);
                }
              }, true);
              document.addEventListener('loadedmetadata', function(e) {
                if (e.target && e.target.tagName === 'VIDEO') {
                  notifyVideo(e.target);
                }
              }, true);
              document.querySelectorAll('video').forEach(notifyVideo);
            })();
        """.trimIndent()
        webView.evaluateJavascript(js, null)
    }

    private fun showVideoDownloadPopup(videoUrl: String, pageTitle: String) {
        if (dismissedVideoUrls.contains(videoUrl)) return
        detectedVideoUrl = videoUrl
        detectedVideoTitle = pageTitle.ifBlank { "Oree Video" }

        val isProtectedStream = videoUrl.startsWith("blob:") ||
            videoUrl.contains(".m3u8", ignoreCase = true) ||
            videoUrl.contains(".mpd", ignoreCase = true)

        videoPopupSubtitle.text = if (isProtectedStream) {
            "Protected stream · ${detectedVideoTitle.take(28)}"
        } else {
            "Ready to save · ${detectedVideoTitle.take(32)}"
        }
        btnDownloadVideo.text = if (isProtectedStream) "Info" else "Download"
        videoDownloadPopup.visibility = View.VISIBLE
    }

    private fun downloadDetectedVideo() {
        val url = detectedVideoUrl ?: return
        if (url.startsWith("blob:") ||
            url.contains(".m3u8", ignoreCase = true) ||
            url.contains(".mpd", ignoreCase = true)
        ) {
            Toast.makeText(
                this,
                "Protected/HLS stream cannot be downloaded directly as one file.",
                Toast.LENGTH_LONG
            ).show()
            return
        }

        if (!url.startsWith("https://")) {
            Toast.makeText(this, "Only HTTPS video links can be downloaded.", Toast.LENGTH_SHORT).show()
            return
        }

        try {
            val safeName = URLUtil.guessFileName(url, null, "video/mp4")
            val request = DownloadManager.Request(Uri.parse(url)).apply {
                setTitle(detectedVideoTitle)
                setDescription("Downloading via Oree Browser")
                setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, safeName)
                setAllowedOverMetered(true)
                setAllowedOverRoaming(true)
            }
            val dm = getSystemService(DOWNLOAD_SERVICE) as DownloadManager
            dm.enqueue(request)
            videoDownloadPopup.visibility = View.GONE
            Toast.makeText(this, "Downloading video to Downloads...", Toast.LENGTH_SHORT).show()
        } catch (_: Exception) {
            Toast.makeText(this, "Could not start video download.", Toast.LENGTH_SHORT).show()
        }
    }

    private fun switchSpace(nextSpace: String) {
        if (activeSpace == "private" && nextSpace != "private") {
            CookieManager.getInstance().removeAllCookies(null)
            webView.clearHistory()
            webView.clearCache(true)
        }
        activeSpace = nextSpace
        webView.settings.domStorageEnabled = nextSpace != "private"

        val activeColor = getColor(R.color.oree_lime)
        val mutedColor = getColor(R.color.oree_muted)
        btnSpaceWork.setTextColor(if (nextSpace == "work") activeColor else mutedColor)
        btnSpaceReading.setTextColor(if (nextSpace == "reading") activeColor else mutedColor)
        btnSpacePrivate.setTextColor(if (nextSpace == "private") activeColor else mutedColor)

        loadAddress(spaceUrls[nextSpace] ?: "https://duckduckgo.com")
    }

    private fun loadAddress(rawInput: String) {
        val query = rawInput.trim()
        if (query.isEmpty()) return

        val targetUrl = when {
            query.startsWith("https://") -> query
            query.startsWith("http://") -> "https://${query.removePrefix("http://")}"
            query.contains(".") && !query.contains(" ") -> "https://$query"
            else -> "https://duckduckgo.com/?q=${Uri.encode(query)}"
        }
        webView.loadUrl(targetUrl)
    }

    private fun applyReaderCss() {
        val js = """
            (function() {
              document.querySelectorAll('nav,aside,footer,[class*="ad"],[id*="ad"]').forEach(el => el.style.display = 'none');
              document.body.style.background = '#0B0D09';
              document.body.style.color = '#F2F5EC';
              document.body.style.maxWidth = '680px';
              document.body.style.margin = '0 auto';
              document.body.style.padding = '16px';
              document.body.style.fontSize = '18px';
              document.body.style.lineHeight = '1.65';
            })();
        """.trimIndent()
        webView.evaluateJavascript(js, null)
    }

    private fun refreshProButtonState() {
        val prefs = getSharedPreferences("oree_prefs", MODE_PRIVATE)
        val proKey = prefs.getString("pro_key", null)
        btnProKey.text = if (proKey.isNullOrBlank()) "Pro" else "Pro ✓"
    }

    private fun showProUnlockDialog() {
        val input = EditText(this).apply {
            hint = "OREE-PRO-XXXX-XXXX-XXXX"
        }
        AlertDialog.Builder(this)
            .setTitle("Unlock Oree Pro Performance")
            .setMessage("Paste your Pro license key from the Oree website after subscribing (\$1/mo or \$10/yr).")
            .setView(input)
            .setPositiveButton("Activate") { _, _ ->
                val entered = input.text.toString().trim().uppercase()
                if (entered.matches(Regex("^OREE-PRO-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$"))) {
                    getSharedPreferences("oree_prefs", MODE_PRIVATE)
                        .edit()
                        .putString("pro_key", entered)
                        .apply()
                    webView.settings.cacheMode = WebSettings.LOAD_CACHE_ELSE_NETWORK
                    refreshProButtonState()
                    Toast.makeText(this, "Oree Pro Performance Unlocker active!", Toast.LENGTH_SHORT).show()
                } else {
                    Toast.makeText(this, "Invalid Pro license format.", Toast.LENGTH_SHORT).show()
                }
            }
            .setNegativeButton("Close", null)
            .show()
    }

    private fun checkAppUpdate() {
        thread {
            try {
                val conn = (URL(BuildConfig.UPDATE_MANIFEST_URL).openConnection() as HttpURLConnection).apply {
                    connectTimeout = 4000
                    readTimeout = 4000
                }
                if (conn.responseCode != 200) return@thread
                val body = conn.inputStream.bufferedReader().readText()
                val json = JSONObject(body)
                val latestCode = json.optInt("versionCode", BuildConfig.VERSION_CODE)
                val apkUrl = json.optString("apkUrl", "")
                val versionName = json.optString("version", "")
                val changelog = json.optString("changelog", "New Oree update available.")
                val mandatory = json.optBoolean("mandatory", false)

                if (latestCode > BuildConfig.VERSION_CODE && apkUrl.startsWith("https://")) {
                    runOnUiThread {
                        val builder = AlertDialog.Builder(this)
                            .setTitle("Oree Browser v$versionName Available")
                            .setMessage(changelog)
                            .setCancelable(!mandatory)
                            .setPositiveButton("Update APK") { _, _ ->
                                startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(apkUrl)))
                            }
                        if (!mandatory) {
                            builder.setNegativeButton("Later", null)
                        }
                        builder.show()
                    }
                }
            } catch (_: Exception) {
                // Offline update checks fail silently on app boot
            }
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }
}
