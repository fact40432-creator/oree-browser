import SwiftUI
import UIKit
import WebKit

struct OreeWebView: UIViewRepresentable {
    @ObservedObject var model: OreeBrowserModel

    func makeCoordinator() -> Coordinator {
        Coordinator(model: model)
    }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.websiteDataStore = model.activeSpace == .privateSpace ? .nonPersistent() : .default()

        let userContent = WKUserContentController()
        userContent.add(context.coordinator, name: "oreeVideoBridge")

        let detectorScript = WKUserScript(
            source: Self.videoDetectorJS,
            injectionTime: .atDocumentEnd,
            forMainFrameOnly: false
        )
        userContent.addUserScript(detectorScript)
        config.userContentController = userContent

        let webView = WKWebView(frame: .zero, configuration: config)
        webView.navigationDelegate = context.coordinator
        webView.allowsBackForwardNavigationGestures = true
        webView.isOpaque = false
        webView.backgroundColor = UIColor(red: 11 / 255, green: 13 / 255, blue: 9 / 255, alpha: 1)

        context.coordinator.installContentRules(on: webView)
        model.webView = webView

        if let initialURL = URL(string: model.addressText) {
            webView.load(URLRequest(url: initialURL))
        }
        return webView
    }

    func updateUIView(_ webView: WKWebView, context: Context) {
        context.coordinator.syncShieldState(on: webView, enabled: model.shieldEnabled)
    }

    private static let videoDetectorJS = """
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
        if (src && window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.oreeVideoBridge) {
          window.webkit.messageHandlers.oreeVideoBridge.postMessage({
            url: src,
            title: document.title || 'Oree Video'
          });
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
    """

    final class Coordinator: NSObject, WKNavigationDelegate, WKScriptMessageHandler {
        private let model: OreeBrowserModel
        private var compiledRuleList: WKContentRuleList?
        private var lastAppliedShieldState: Bool?

        init(model: OreeBrowserModel) {
            self.model = model
        }

        func installContentRules(on webView: WKWebView) {
            let json = OreeAddressHelper.trackerBlockRuleJSON()
            WKContentRuleListStore.default().compileContentRuleList(
                forIdentifier: "oree-tracker-shield",
                encodedContentRuleList: json
            ) { [weak self, weak webView] ruleList, _ in
                guard let self, let webView, let ruleList else { return }
                Task { @MainActor in
                    self.compiledRuleList = ruleList
                    self.syncShieldState(on: webView, enabled: self.model.shieldEnabled)
                }
            }
        }

        @MainActor
        func syncShieldState(on webView: WKWebView, enabled: Bool) {
            guard lastAppliedShieldState != enabled, let ruleList = compiledRuleList else { return }
            lastAppliedShieldState = enabled
            let controller = webView.configuration.userContentController
            if enabled {
                controller.add(ruleList)
            } else {
                controller.remove(ruleList)
            }
        }

        func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
            guard message.name == "oreeVideoBridge",
                  let body = message.body as? [String: Any],
                  let url = body["url"] as? String else { return }
            let title = (body["title"] as? String) ?? "Oree Video"
            Task { @MainActor in
                model.handleDetectedVideo(urlString: url, title: title)
            }
        }

        func webView(_ webView: WKWebView, didStartProvisionalNavigation navigation: WKNavigation!) {
            Task { @MainActor in
                model.isLoading = true
                model.detectedVideoURL = nil
            }
        }

        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
            Task { @MainActor in
                model.isLoading = false
                model.canGoBack = webView.canGoBack
                if let current = webView.url?.absoluteString {
                    model.recordCurrentURL(current)
                }
                if model.readerMode {
                    model.applyReaderCSS()
                }
            }
        }

        func webView(
            _ webView: WKWebView,
            decidePolicyFor navigationAction: WKNavigationAction,
            decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
        ) {
            if let url = navigationAction.request.url {
                let host = url.host?.lowercased() ?? ""
                if model.shieldEnabled && OreeAddressHelper.trackerHosts.contains(where: { host == $0 || host.hasSuffix(".\($0)") }) {
                    decisionHandler(.cancel)
                    return
                }
                let path = url.path.lowercased()
                if url.scheme == "https" && OreeAddressHelper.videoExtensions.contains(where: { path.hasSuffix($0) }) {
                    let pageTitle = webView.title ?? "Oree Video"
                    Task { @MainActor in
                        model.handleDetectedVideo(urlString: url.absoluteString, title: pageTitle)
                    }
                }
            }
            decisionHandler(.allow)
        }
    }
}
