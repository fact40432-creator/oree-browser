import {
  BookOpen,
  Check,
  Download,
  Film,
  Lock,
  Moon,
  Pause,
  Play,
  Plus,
  Search,
  Shield,
  ShieldOff,
  Sun,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { MOBILE_SPACES } from '../data/oreeMobileContent';
import {
  addMobileTab,
  closeMobileTab,
  filterMobileTabs,
  getShieldSummary,
  getTabsForSpace,
  selectMobileTab,
  switchMobileSpace,
  type MobilePreviewState,
} from '../utils/mobileState';
import { buildVideoFilename, classifyVideoSource } from '../utils/videoDetector';

interface MobilePhonePreviewProps {
  state: MobilePreviewState;
  onUpdateState: (updater: (prev: MobilePreviewState) => MobilePreviewState) => void;
  onToggleAppearance: () => void;
}

const SAMPLE_VIDEO_URL = 'https://cdn.oreebrowser.com/demos/oree-thumb-bar-720p.mp4';

export function MobilePhonePreview({
  state,
  onUpdateState,
  onToggleAppearance,
}: MobilePhonePreviewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoPopupOpen, setVideoPopupOpen] = useState(false);
  const [videoSavedName, setVideoSavedName] = useState<string | null>(null);

  const videoInfo = useMemo(() => classifyVideoSource(SAMPLE_VIDEO_URL), []);

  const activeSpace = useMemo(
    () => MOBILE_SPACES.find((s) => s.id === state.activeSpaceId) ?? MOBILE_SPACES[0],
    [state.activeSpaceId]
  );

  const accentHex =
    state.appearance === 'dark' ? activeSpace.accentDark : activeSpace.accentLight;

  const spaceTabs = useMemo(
    () => getTabsForSpace(state.tabs, state.activeSpaceId),
    [state.tabs, state.activeSpaceId]
  );

  const activeTab = useMemo(
    () => state.tabs.find((t) => t.id === state.activeTabId) ?? spaceTabs[0] ?? state.tabs[0],
    [state.tabs, state.activeTabId, spaceTabs]
  );

  const filteredDrawerTabs = useMemo(
    () => filterMobileTabs(spaceTabs, searchQuery),
    [spaceTabs, searchQuery]
  );

  const shieldStats = useMemo(
    () => getShieldSummary(state.tabs, state.shieldEnabled),
    [state.tabs, state.shieldEnabled]
  );

  function handleToggleVideoPlay() {
    const nextPlaying = !videoPlaying;
    setVideoPlaying(nextPlaying);
    if (nextPlaying) {
      setVideoPopupOpen(true);
      setVideoSavedName(null);
    }
  }

  function handleSaveDetectedVideo() {
    const filename = buildVideoFilename(activeTab.title, SAMPLE_VIDEO_URL);
    setVideoSavedName(filename);
  }

  return (
    <div
      id="preview"
      data-testid="oree-mobile-preview"
      data-os={state.os}
      data-appearance={state.appearance}
      className="mx-auto w-full max-w-[360px] overflow-hidden rounded-[28px] border border-[#D3D9CA] bg-[#ECEFE6] shadow-[0_24px_60px_-20px_rgba(17,20,14,0.18)] transition-colors duration-200 dark:border-[#293022] dark:bg-[#11140E] dark:shadow-[0_28px_64px_-20px_rgba(0,0,0,0.75)]"
    >
      {/* Top Phone Status & Space Selector */}
      <div className="border-b border-[#D7DDD0] bg-[#E5E9DD] px-3.5 pt-3 pb-2.5 dark:border-[#242A1E] dark:bg-[#151912]">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-medium text-[#525A49] dark:text-[#98A18D]">
            {state.os === 'android' ? 'Android 14 · Oree' : 'iOS 17 · Oree SwiftUI'}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                onUpdateState((prev) => ({ ...prev, readerMode: !prev.readerMode }))
              }
              aria-pressed={state.readerMode}
              aria-label="Toggle mobile Reader Mode"
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                state.readerMode
                  ? 'bg-white text-[#11140E] shadow-xs dark:bg-[#AAFF00] dark:text-[#0B0D09]'
                  : 'text-[#525A49] hover:bg-black/5 dark:text-[#98A18D] dark:hover:bg-white/5'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reader</span>
            </button>

            <button
              type="button"
              onClick={onToggleAppearance}
              aria-label={
                state.appearance === 'light'
                  ? 'Switch to Obsidian #AAFF00 theme'
                  : 'Switch to Daylight theme'
              }
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-[#D3D9CA] bg-white/85 px-2 text-xs text-[#11140E] dark:border-[#293022] dark:bg-[#0B0D09] dark:text-[#AAFF00]"
            >
              {state.appearance === 'light' ? (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Spaces Tabs */}
        <div
          role="tablist"
          aria-label="Mobile Browser Spaces"
          className="mt-2.5 grid grid-cols-3 gap-1 rounded-xl bg-[#DCE1D3] p-1 dark:bg-[#1B2016]"
        >
          {MOBILE_SPACES.map((space) => {
            const active = space.id === state.activeSpaceId;
            const dotColor = state.appearance === 'dark' ? space.accentDark : space.accentLight;
            return (
              <button
                key={space.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onUpdateState((prev) => switchMobileSpace(prev, space.id))}
                className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-white text-[#11140E] shadow-xs dark:bg-[#242B1D] dark:text-[#F2F5EC]'
                    : 'text-[#525A49] hover:text-[#11140E] dark:text-[#98A18D] dark:hover:text-[#F2F5EC]'
                }`}
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: dotColor }}
                  className="h-1.5 w-1.5 shrink-0 rounded-xs"
                />
                <span>{space.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Mobile Screen Content */}
      <div className="relative flex min-h-[330px] flex-col justify-between bg-white p-5 transition-colors duration-200 dark:bg-[#151912]">
        <div
          key={`${state.activeSpaceId}-${activeTab.id}-${state.readerMode ? 'r' : 'w'}`}
          className="oree-tab-snap"
        >
          <div className="flex items-center justify-between gap-2 text-xs text-[#525A49] dark:text-[#98A18D]">
            <span className="font-medium">{activeTab.domain}</span>
            <span className="font-mono tabular-nums">
              {state.readerMode ? 'Reader View' : 'Mobile Web'}
            </span>
          </div>

          <h3 className="font-display mt-2.5 text-xl font-semibold leading-snug tracking-tight text-[#11140E] dark:text-[#F2F5EC]">
            {activeTab.title}
          </h3>

          <p className="mt-2.5 text-sm leading-relaxed text-[#42493A] dark:text-[#B4BCA9]">
            {state.readerMode ? activeTab.readerExcerpt : activeTab.summary}
          </p>

          {/* Interactive Sample Video Player (triggers Video Downloader Popup) */}
          {!state.readerMode && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-[#DDE2D5] bg-[#F6F7F2] px-3 py-2.5 dark:border-[#242A1E] dark:bg-[#0B0D09]">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E5E9DD] text-[#11140E] dark:bg-[#171B14] dark:text-[#AAFF00]">
                  <Film className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#11140E] dark:text-[#F2F5EC]">
                    {videoPlaying ? 'Playing 720p MP4 clip…' : 'Sample web video (4.2 MB)'}
                  </p>
                  <p className="truncate font-mono text-[11px] text-[#525A49] dark:text-[#98A18D]">
                    {videoPlaying ? 'Auto-detected by Oree' : 'Play to test downloader popup'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleToggleVideoPlay}
                aria-label={videoPlaying ? 'Pause sample video' : 'Play sample video'}
                className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg bg-[#11140E] px-2.5 text-xs font-semibold text-[#F6F7F2] transition-opacity hover:opacity-90 dark:bg-[#AAFF00] dark:text-[#0B0D09]"
              >
                {videoPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Play</span>
                  </>
                )}
              </button>
            </div>
          )}

          <div className="mt-4 border-t border-[#DDE2D5] pt-3 dark:border-[#242A1E]">
            <p className="text-xs leading-relaxed text-[#525A49] dark:text-[#98A18D]">
              {activeSpace.tagline}
            </p>
          </div>
        </div>

        {/* Shield & Data Saver Readout */}
        <div className="mt-4 flex items-center justify-between border-t border-[#DDE2D5] pt-3 text-xs text-[#525A49] dark:border-[#242A1E] dark:text-[#98A18D]">
          <span className="font-mono tabular-nums">
            {state.shieldEnabled
              ? `${activeTab.blockedTrackers} blocked · ${shieldStats.dataSavedMb} MB saved`
              : 'Shield paused'}
          </span>
          <span className="font-mono">120 Hz</span>
        </div>

        {/* Floating Video Downloader Popup (slides in when video plays) */}
        {videoPopupOpen && !state.tabsDrawerOpen && (
          <div
            role="region"
            aria-label="Video downloader popup"
            data-testid="video-downloader-popup"
            className="absolute inset-x-3 bottom-3 z-10 flex items-center justify-between gap-2 rounded-2xl border border-[#8FD600] bg-[#11140E] p-3 text-[#F2F5EC] shadow-lg dark:border-[#AAFF00]/60 dark:bg-[#0B0D09]"
          >
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold text-[#AAFF00]">
                {videoSavedName ? 'Saved to Downloads' : `Video detected · ${videoInfo.formatLabel}`}
              </p>
              <p className="truncate font-mono text-[11px] text-[#C8D0BE]">
                {videoSavedName ?? '720p MP4 · 4.2 MB'}
              </p>
            </div>

            {videoSavedName ? (
              <span className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#1F2719] px-2.5 text-xs font-semibold text-[#AAFF00]">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Saved</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={handleSaveDetectedVideo}
                aria-label="Download detected video"
                className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg bg-[#AAFF00] px-3 text-xs font-semibold text-[#0B0D09] transition-opacity hover:opacity-90"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setVideoPopupOpen(false)}
              aria-label="Dismiss video downloader popup"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#98A18D] hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Pull-Up Mobile Tab Switcher Sheet */}
        {state.tabsDrawerOpen && (
          <div
            role="dialog"
            aria-label="Mobile open tabs"
            className="absolute inset-0 z-10 flex flex-col justify-between bg-[#F6F7F2]/98 p-4 backdrop-blur-sm dark:bg-[#11140E]/98"
          >
            <div>
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#C7CEBC] dark:bg-[#2F3728]" />
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-semibold text-[#11140E] dark:text-[#F2F5EC]">
                  {activeSpace.name} Tabs ({spaceTabs.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateState((prev) => ({ ...prev, tabsDrawerOpen: false }))
                  }
                  aria-label="Close tab drawer"
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#525A49] hover:bg-black/5 dark:text-[#98A18D] dark:hover:bg-white/5"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-2.5">
                <label htmlFor="mobile-tab-search" className="sr-only">
                  Search open tabs
                </label>
                <input
                  id="mobile-tab-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter tabs..."
                  className="w-full rounded-xl border border-[#D3D9CA] bg-white px-3 py-2 text-xs text-[#11140E] placeholder:text-[#747C6A] focus:border-[#496E00] focus:outline-none dark:border-[#293022] dark:bg-[#171B14] dark:text-[#F2F5EC] dark:focus:border-[#AAFF00]"
                />
              </div>

              <div className="mt-3 max-h-40 space-y-1.5 overflow-y-auto">
                {filteredDrawerTabs.map((tab) => {
                  const isCurrent = tab.id === activeTab.id;
                  return (
                    <div
                      key={tab.id}
                      className={`flex items-center justify-between gap-1 rounded-xl border px-2.5 py-1.5 text-xs ${
                        isCurrent
                          ? 'border-[#8FD600] bg-white font-medium text-[#11140E] dark:border-[#AAFF00]/60 dark:bg-[#1C2117] dark:text-[#F2F5EC]'
                          : 'border-transparent bg-white/60 text-[#42493A] dark:bg-[#171B14] dark:text-[#A0A995]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onUpdateState((prev) => selectMobileTab(prev, tab.id))}
                        className="min-h-[32px] flex-1 truncate text-left"
                      >
                        {tab.title}
                      </button>
                      {spaceTabs.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onUpdateState((prev) => closeMobileTab(prev, tab.id))}
                          aria-label={`Close ${tab.title}`}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#636B58] hover:text-[#11140E] dark:text-[#86907B] dark:hover:text-[#F2F5EC]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onUpdateState((prev) => addMobileTab(prev));
              }}
              className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#AAFF00] px-4 text-xs font-semibold text-[#0B0D09] transition-opacity hover:opacity-90"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Open New Tab</span>
            </button>
          </div>
        )}
      </div>

      {/* Bottom Reachability Thumb Bar */}
      <div className="border-t border-[#D7DDD0] bg-[#E5E9DD] px-3 py-2.5 dark:border-[#242A1E] dark:bg-[#151912]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onUpdateState((prev) => ({
                ...prev,
                tabsDrawerOpen: !prev.tabsDrawerOpen,
              }))
            }
            aria-label="Search or switch mobile tabs"
            className="flex min-h-[44px] min-w-0 flex-1 items-center gap-2 rounded-xl border border-[#D3D9CA] bg-white px-3 text-left text-xs text-[#11140E] dark:border-[#293022] dark:bg-[#0B0D09] dark:text-[#F2F5EC]"
          >
            <Lock className="h-3.5 w-3.5 shrink-0 text-[#525A49] dark:text-[#AAFF00]" aria-hidden="true" />
            <span className="truncate font-mono">{activeTab.domain}</span>
            <Search className="ml-auto h-3.5 w-3.5 shrink-0 text-[#525A49] dark:text-[#98A18D]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateState((prev) => ({
                ...prev,
                tabsDrawerOpen: !prev.tabsDrawerOpen,
              }))
            }
            aria-label={`Open mobile tabs (${spaceTabs.length} open)`}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#D3D9CA] bg-white font-mono text-xs font-semibold text-[#11140E] tabular-nums dark:border-[#293022] dark:bg-[#0B0D09] dark:text-[#F2F5EC]"
          >
            {spaceTabs.length}
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateState((prev) => ({ ...prev, shieldEnabled: !prev.shieldEnabled }))
            }
            aria-pressed={state.shieldEnabled}
            aria-label={state.shieldEnabled ? 'Disable Content Shield' : 'Enable Content Shield'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#D3D9CA] bg-white dark:border-[#293022] dark:bg-[#0B0D09]"
          >
            {state.shieldEnabled ? (
              <Shield className="h-4 w-4" style={{ color: accentHex }} aria-hidden="true" />
            ) : (
              <ShieldOff className="h-4 w-4 text-[#525A49] dark:text-[#98A18D]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
