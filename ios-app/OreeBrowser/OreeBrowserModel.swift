import Foundation
import SwiftUI
import WebKit

@MainActor
final class OreeBrowserModel: ObservableObject {
    @Published var activeSpace: OreeSpace = .work
    @Published var addressText: String = OreeSpace.work.defaultURL
    @Published var canGoBack: Bool = false
    @Published var isLoading: Bool = false
    @Published var shieldEnabled: Bool = true
    @Published var readerMode: Bool = false
    @Published var proKey: String = UserDefaults.standard.string(forKey: "oree_pro_key") ?? ""
    @Published var detectedVideoURL: String?
    @Published var detectedVideoTitle: String = "Oree Video"
    @Published var bannerMessage: String?

    private var spaceURLs: [OreeSpace: String] = [
        .work: OreeSpace.work.defaultURL,
        .reading: OreeSpace.reading.defaultURL,
        .privateSpace: OreeSpace.privateSpace.defaultURL,
    ]
    private var dismissedVideoURLs: Set<String> = []

    weak var webView: WKWebView?

    var isProActive: Bool {
        OreeAddressHelper.isValidProKey(proKey)
    }

    func navigateToCurrentInput() {
        guard let url = OreeAddressHelper.resolveURL(from: addressText) else { return }
        load(url: url)
    }

    func load(url: URL) {
        let policy: URLRequest.CachePolicy = isProActive ? .returnCacheDataElseLoad : .useProtocolCachePolicy
        let request = URLRequest(url: url, cachePolicy: policy)
        webView?.load(request)
    }

    func goBack() {
        if webView?.canGoBack == true {
            webView?.goBack()
        }
    }

    func switchSpace(to nextSpace: OreeSpace) {
        if activeSpace == .privateSpace && nextSpace != .privateSpace {
            clearPrivateSession()
        }
        activeSpace = nextSpace
        let targetString = spaceURLs[nextSpace] ?? nextSpace.defaultURL
        addressText = targetString
        detectedVideoURL = nil
        dismissedVideoURLs.removeAll()

        if let url = URL(string: targetString) {
            load(url: url)
        }
    }

    func recordCurrentURL(_ urlString: String) {
        addressText = urlString
        if activeSpace != .privateSpace {
            spaceURLs[activeSpace] = urlString
        }
    }

    func toggleShield() {
        shieldEnabled.toggle()
        webView?.reload()
    }

    func toggleReaderMode() {
        readerMode.toggle()
        if readerMode {
            applyReaderCSS()
        } else {
            webView?.reload()
        }
    }

    func applyReaderCSS() {
        let js = """
        (function() {
          document.querySelectorAll('nav,aside,footer,[class*="ad"],[id*="ad"]').forEach(function(el) {
            el.style.display = 'none';
          });
          document.body.style.background = '#0B0D09';
          document.body.style.color = '#F2F5EC';
          document.body.style.maxWidth = '680px';
          document.body.style.margin = '0 auto';
          document.body.style.padding = '16px';
          document.body.style.fontSize = '18px';
          document.body.style.lineHeight = '1.65';
        })();
        """
        webView?.evaluateJavaScript(js, completionHandler: nil)
    }

    func handleDetectedVideo(urlString: String, title: String) {
        let cleaned = urlString.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !cleaned.isEmpty, !dismissedVideoURLs.contains(cleaned) else { return }
        detectedVideoURL = cleaned
        detectedVideoTitle = title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
            ? "Oree Video"
            : title
    }

    func dismissVideoPopup() {
        if let url = detectedVideoURL {
            dismissedVideoURLs.insert(url)
        }
        detectedVideoURL = nil
    }

    func downloadDetectedVideo() {
        guard let urlString = detectedVideoURL else { return }
        if OreeAddressHelper.isProtectedStream(urlString) {
            bannerMessage = "Protected or HLS stream cannot be saved as a single file."
            return
        }
        guard urlString.hasPrefix("https://"), let url = URL(string: urlString) else {
            bannerMessage = "Only HTTPS video links can be saved."
            return
        }

        let suggestedName = sanitizedVideoFilename(from: url)
        bannerMessage = "Saving \(suggestedName) to Files..."
        detectedVideoURL = nil

        URLSession.shared.downloadTask(with: url) { [weak self] tempURL, _, error in
            let outcomeMessage: String
            if let error {
                outcomeMessage = "Download failed: \(error.localizedDescription)"
            } else if let tempURL {
                do {
                    let docs = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
                    let destination = docs.appendingPathComponent(suggestedName)
                    if FileManager.default.fileExists(atPath: destination.path) {
                        try FileManager.default.removeItem(at: destination)
                    }
                    try FileManager.default.moveItem(at: tempURL, to: destination)
                    outcomeMessage = "Saved \(suggestedName) to Files app (Oree Browser)."
                } catch {
                    outcomeMessage = "Could not save video to Files."
                }
            } else {
                outcomeMessage = "Unable to read downloaded video."
            }

            Task { @MainActor [weak self] in
                self?.bannerMessage = outcomeMessage
            }
        }.resume()
    }

    func activateProKey(_ entered: String) -> Bool {
        let normalized = entered.trimmingCharacters(in: .whitespacesAndNewlines).uppercased()
        guard OreeAddressHelper.isValidProKey(normalized) else {
            return false
        }
        proKey = normalized
        UserDefaults.standard.set(normalized, forKey: "oree_pro_key")
        bannerMessage = "Oree Pro Performance Unlocker active!"
        return true
    }

    private func clearPrivateSession() {
        let types = WKWebsiteDataStore.allWebsiteDataTypes()
        WKWebsiteDataStore.default().removeData(ofTypes: types, modifiedSince: Date(timeIntervalSince1970: 0)) {}
    }

    private func sanitizedVideoFilename(from url: URL) -> String {
        let ext = url.pathExtension.lowercased()
        let allowedExts = ["mp4", "webm", "m4v", "mov"]
        let finalExt = allowedExts.contains(ext) ? ext : "mp4"
        let base = detectedVideoTitle
            .lowercased()
            .replacingOccurrences(of: "[^a-z0-9]+", with: "-", options: .regularExpression)
            .trimmingCharacters(in: CharacterSet(charactersIn: "-"))
        let safeBase = base.isEmpty ? "oree-video" : String(base.prefix(36))
        return "\(safeBase).\(finalExt)"
    }
}
