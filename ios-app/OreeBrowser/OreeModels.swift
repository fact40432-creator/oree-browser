import SwiftUI

enum OreeSpace: String, CaseIterable, Identifiable {
    case work
    case reading
    case privateSpace = "private"

    var id: String { rawValue }

    var label: String {
        switch self {
        case .work: return "Work"
        case .reading: return "Reading"
        case .privateSpace: return "Private"
        }
    }

    var defaultURL: String {
        switch self {
        case .work: return "https://duckduckgo.com"
        case .reading: return "https://en.m.wikipedia.org/wiki/Special:Random"
        case .privateSpace: return "https://duckduckgo.com"
        }
    }
}

enum OreePalette {
    static let obsidian = Color(red: 11 / 255, green: 13 / 255, blue: 9 / 255)
    static let surface = Color(red: 21 / 255, green: 25 / 255, blue: 18 / 255)
    static let border = Color(red: 36 / 255, green: 42 / 255, blue: 30 / 255)
    static let lime = Color(red: 170 / 255, green: 255 / 255, blue: 0 / 255)
    static let ivory = Color(red: 242 / 255, green: 245 / 255, blue: 236 / 255)
    static let muted = Color(red: 152 / 255, green: 161 / 255, blue: 141 / 255)
}

enum OreeAddressHelper {
    static let trackerHosts: [String] = [
        "doubleclick.net",
        "googlesyndication.com",
        "googleadservices.com",
        "google-analytics.com",
        "googletagmanager.com",
        "connect.facebook.net",
        "scorecardresearch.com",
        "adservice.google.com",
        "ads.yahoo.com",
    ]

    static let videoExtensions: [String] = [".mp4", ".webm", ".m4v", ".mov"]

    static func resolveURL(from rawInput: String) -> URL? {
        let query = rawInput.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !query.isEmpty else { return nil }

        if query.hasPrefix("https://"), let url = URL(string: query) {
            return url
        }
        if query.hasPrefix("http://") {
            let upgraded = "https://" + query.dropFirst("http://".count)
            return URL(string: upgraded)
        }
        if query.contains("."), !query.contains(" "), let url = URL(string: "https://\(query)") {
            return url
        }
        let encoded = query.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? query
        return URL(string: "https://duckduckgo.com/?q=\(encoded)")
    }

    static func isProtectedStream(_ rawUrl: String) -> Bool {
        let lower = rawUrl.lowercased()
        return lower.hasPrefix("blob:") || lower.contains(".m3u8") || lower.contains(".mpd")
    }

    static func isValidProKey(_ candidate: String) -> Bool {
        let cleaned = candidate.trimmingCharacters(in: .whitespacesAndNewlines).uppercased()
        let pattern = "^OREE-PRO-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$"
        return cleaned.range(of: pattern, options: .regularExpression) != nil
    }

    static func trackerBlockRuleJSON() -> String {
        let rules = trackerHosts.map { host in
            let escaped = host.replacingOccurrences(of: ".", with: "\\\\.")
            return """
            {
              "trigger": {
                "url-filter": "^https?://([a-z0-9-]+\\\\.)?\(escaped)(/|$|:)"
              },
              "action": {
                "type": "block"
              }
            }
            """
        }
        return "[\(rules.joined(separator: ","))]"
    }
}
