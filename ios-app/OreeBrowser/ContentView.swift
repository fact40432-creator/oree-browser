import SwiftUI

struct ContentView: View {
    @StateObject private var model = OreeBrowserModel()
    @State private var showProSheet = false
    @State private var proInput = ""

    var body: some View {
        ZStack(alignment: .bottom) {
            OreePalette.obsidian.ignoresSafeArea()

            VStack(spacing: 0) {
                // Top Space Switcher Strip (Work · Reading · Private)
                HStack(spacing: 8) {
                    ForEach(OreeSpace.allCases) { space in
                        let selected = model.activeSpace == space
                        Button {
                            model.switchSpace(to: space)
                        } label: {
                            Text(space.label)
                                .font(.system(size: 12, weight: .semibold))
                                .foregroundColor(selected ? OreePalette.obsidian : OreePalette.muted)
                                .frame(maxWidth: .infinity, minHeight: 34)
                                .background(selected ? OreePalette.lime : OreePalette.surface)
                                .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                        }
                    }
                }
                .padding(.horizontal, 12)
                .padding(.vertical, 8)
                .background(OreePalette.obsidian)

                // Web Content + Floating Video Downloader Popup
                ZStack(alignment: .bottom) {
                    OreeWebView(model: model)
                        .id(model.activeSpace == .privateSpace ? "private" : "standard")

                    if let detectedURL = model.detectedVideoURL {
                        VideoDownloadPopup(
                            pageTitle: model.detectedVideoTitle,
                            isProtected: OreeAddressHelper.isProtectedStream(detectedURL),
                            onDownload: { model.downloadDetectedVideo() },
                            onDismiss: { model.dismissVideoPopup() }
                        )
                        .padding(12)
                        .transition(.move(edge: .bottom).combined(with: .opacity))
                    }
                }

                // Bottom One-Handed Reachability Thumb Bar
                VStack(spacing: 8) {
                    HStack(spacing: 8) {
                        Button {
                            model.goBack()
                        } label: {
                            Image(systemName: "chevron.left")
                                .font(.system(size: 14, weight: .semibold))
                                .foregroundColor(model.canGoBack ? OreePalette.ivory : OreePalette.muted)
                                .frame(width: 40, height: 42)
                                .background(OreePalette.surface)
                                .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                        }
                        .disabled(!model.canGoBack)

                        TextField("Search or enter URL", text: $model.addressText)
                            .textInputAutocapitalization(.never)
                            .autocorrectionDisabled()
                            .keyboardType(.URL)
                            .submitLabel(.go)
                            .onSubmit {
                                model.navigateToCurrentInput()
                            }
                            .font(.system(size: 13, design: .monospaced))
                            .foregroundColor(OreePalette.ivory)
                            .padding(.horizontal, 12)
                            .frame(height: 42)
                            .background(OreePalette.surface)
                            .overlay(
                                RoundedRectangle(cornerRadius: 10, style: .continuous)
                                    .stroke(OreePalette.border, lineWidth: 1)
                            )
                            .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))

                        Button {
                            model.navigateToCurrentInput()
                        } label: {
                            Text("Go")
                                .font(.system(size: 13, weight: .bold))
                                .foregroundColor(OreePalette.obsidian)
                                .padding(.horizontal, 14)
                                .frame(height: 42)
                                .background(OreePalette.lime)
                                .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                        }
                    }

                    HStack(spacing: 8) {
                        Button {
                            model.toggleShield()
                        } label: {
                            Text(model.shieldEnabled ? "Shield: ON" : "Shield: OFF")
                                .font(.system(size: 12, weight: .semibold))
                                .foregroundColor(model.shieldEnabled ? OreePalette.lime : OreePalette.muted)
                                .frame(maxWidth: .infinity, minHeight: 36)
                                .background(OreePalette.surface)
                                .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                        }

                        Button {
                            model.toggleReaderMode()
                        } label: {
                            Text(model.readerMode ? "Reader ✓" : "Reader")
                                .font(.system(size: 12, weight: .semibold))
                                .foregroundColor(model.readerMode ? OreePalette.lime : OreePalette.ivory)
                                .frame(maxWidth: .infinity, minHeight: 36)
                                .background(OreePalette.surface)
                                .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                        }

                        Button {
                            proInput = model.proKey
                            showProSheet = true
                        } label: {
                            Text(model.isProActive ? "Pro ✓" : "Pro")
                                .font(.system(size: 12, weight: .semibold))
                                .foregroundColor(model.isProActive ? OreePalette.lime : OreePalette.ivory)
                                .frame(maxWidth: .infinity, minHeight: 36)
                                .background(OreePalette.surface)
                                .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                        }
                    }
                }
                .padding(.horizontal, 12)
                .padding(.top, 10)
                .padding(.bottom, 10)
                .background(OreePalette.obsidian)
                .overlay(alignment: .top) {
                    Rectangle()
                        .fill(OreePalette.border)
                        .frame(height: 1)
                }
            }
        }
        .alert("Oree Browser", isPresented: Binding(
            get: { model.bannerMessage != nil },
            set: { if !$0 { model.bannerMessage = nil } }
        )) {
            Button("OK", role: .cancel) { model.bannerMessage = nil }
        } message: {
            Text(model.bannerMessage ?? "")
        }
        .sheet(isPresented: $showProSheet) {
            NavigationStack {
                VStack(alignment: .leading, spacing: 14) {
                    Text("Unlock Oree Pro Performance")
                        .font(.headline)
                        .foregroundColor(OreePalette.ivory)
                    Text("Paste your Pro license key from the Oree website after subscribing ($5/mo or $30/yr for Apple iOS).")
                        .font(.subheadline)
                        .foregroundColor(OreePalette.muted)
                    TextField("OREE-PRO-XXXX-XXXX-XXXX", text: $proInput)
                        .textInputAutocapitalization(.characters)
                        .autocorrectionDisabled()
                        .font(.system(size: 14, design: .monospaced))
                        .padding(12)
                        .background(OreePalette.surface)
                        .foregroundColor(OreePalette.ivory)
                        .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))

                    Button {
                        if model.activateProKey(proInput) {
                            showProSheet = false
                        } else {
                            model.bannerMessage = "Invalid Pro license format."
                        }
                    } label: {
                        Text("Activate Pro")
                            .font(.system(size: 15, weight: .bold))
                            .foregroundColor(OreePalette.obsidian)
                            .frame(maxWidth: .infinity, minHeight: 46)
                            .background(OreePalette.lime)
                            .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
                    }
                    Spacer()
                }
                .padding()
                .background(OreePalette.obsidian)
                .toolbar {
                    ToolbarItem(placement: .cancellationAction) {
                        Button("Close") { showProSheet = false }
                    }
                }
            }
            .presentationDetents([.medium])
        }
    }
}

private struct VideoDownloadPopup: View {
    let pageTitle: String
    let isProtected: Bool
    let onDownload: () -> Void
    let onDismiss: () -> Void

    var body: some View {
        HStack(spacing: 10) {
            VStack(alignment: .leading, spacing: 2) {
                Text(isProtected ? "Protected stream" : "Video detected")
                    .font(.system(size: 12, weight: .bold))
                    .foregroundColor(OreePalette.lime)
                Text(pageTitle)
                    .font(.system(size: 12))
                    .foregroundColor(OreePalette.ivory)
                    .lineLimit(1)
            }
            Spacer(minLength: 4)
            Button(action: onDownload) {
                Text(isProtected ? "Info" : "Download")
                    .font(.system(size: 12, weight: .bold))
                    .foregroundColor(OreePalette.obsidian)
                    .padding(.horizontal, 12)
                    .frame(height: 34)
                    .background(OreePalette.lime)
                    .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
            }
            Button(action: onDismiss) {
                Image(systemName: "xmark")
                    .font(.system(size: 12, weight: .bold))
                    .foregroundColor(OreePalette.muted)
                    .frame(width: 30, height: 34)
            }
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 10)
        .background(OreePalette.obsidian.opacity(0.96))
        .overlay(
            RoundedRectangle(cornerRadius: 14, style: .continuous)
                .stroke(OreePalette.lime, lineWidth: 1.5)
        )
        .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
        .shadow(color: .black.opacity(0.45), radius: 12, y: 4)
    }
}
