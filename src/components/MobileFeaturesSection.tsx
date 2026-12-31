import { useState } from 'react';
import { Download, Shield } from 'lucide-react';
import privacyPrismImg from '../assets/images/oree_privacy_prism_1798568997984.jpg';
import { MOBILE_CHANGELOG, MOBILE_FEATURES } from '../data/oreeMobileContent';

export function MobileFeaturesSection() {
  const [prismImgError, setPrismImgError] = useState(false);

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <section id="features">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[#525A49] dark:text-[#98A18D]">
            Designed for Phones
          </p>
          <h2 className="font-display mt-2 text-2xl font-semibold tracking-tight text-[#11140E] [text-wrap:balance] sm:text-4xl dark:text-[#F2F5EC]">
            Every control where your thumb naturally rests.
          </h2>
        </div>

        {/* 2x2 Responsive Mobile Ergonomic Grid */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:gap-6 md:grid-cols-2">
          {MOBILE_FEATURES.map((item) => (
            <article
              key={item.index}
              className="flex flex-col justify-between rounded-2xl border border-[#DDE2D5] bg-white p-6 sm:p-7 dark:border-[#242A1E] dark:bg-[#151912]"
            >
              <div>
                <h3 className="font-display text-lg font-semibold tracking-tight text-[#11140E] sm:text-xl dark:text-[#F2F5EC]">
                  {item.index} {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#42493A] dark:text-[#B4BCA9]">
                  {item.description}
                </p>
              </div>
              <p className="mt-5 border-t border-[#DDE2D5] pt-3.5 font-mono text-xs text-[#525A49] tabular-nums dark:border-[#242A1E] dark:text-[#AAFF00]">
                {item.metric}
              </p>
            </article>
          ))}
        </div>

        {/* 05 Full-Width Smart Video Downloader Popup Highlight */}
        <article className="mt-4 flex flex-col justify-between gap-4 rounded-2xl border border-[#DDE2D5] bg-white p-6 sm:mt-6 sm:flex-row sm:items-center sm:p-7 dark:border-[#242A1E] dark:bg-[#151912]">
          <div className="max-w-2xl">
            <h3 className="font-display text-lg font-semibold tracking-tight text-[#11140E] sm:text-xl dark:text-[#F2F5EC]">
              05. Floating Video Downloader Popup
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#42493A] dark:text-[#B4BCA9]">
              Whenever a supported HTML5 video starts playing, Oree automatically pops up a clean
              Download card right above your thumb bar so you can save MP4 and WebM clips directly to
              Android Downloads or Apple iOS Files in one tap.
            </p>
          </div>
          <div className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#8FD600] bg-[#F6F7F2] px-4 py-2.5 font-mono text-xs font-semibold text-[#11140E] dark:border-[#AAFF00]/40 dark:bg-[#0B0D09] dark:text-[#AAFF00]">
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Auto-detect · One-tap save</span>
          </div>
        </article>
      </section>

      {/* Mobile Privacy & Data Efficiency Split */}
      <section className="mt-12 grid grid-cols-1 items-stretch overflow-hidden rounded-2xl border border-[#DDE2D5] bg-white lg:grid-cols-12 dark:border-[#242A1E] dark:bg-[#151912]">
        <div className="relative min-h-[220px] bg-[#E5E9DD] lg:col-span-5 dark:bg-[#11140E]">
          {!prismImgError ? (
            <img
              src={privacyPrismImg}
              alt="Matte graphite cylinder and clear optical prism symbolizing Oree Mobile's local-first privacy architecture"
              referrerPolicy="no-referrer"
              onError={() => setPrismImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center p-8 text-[#525A49] dark:text-[#98A18D]">
              <Shield className="h-8 w-8 opacity-60" aria-hidden="true" />
              <span className="mt-2 text-xs font-medium">Mobile Privacy Shield</span>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#525A49] dark:text-[#98A18D]">
              Zero Bloat · Zero Tracking
            </p>
            <h2 className="font-display mt-2 text-2xl font-semibold tracking-tight text-[#11140E] [text-wrap:balance] sm:text-3xl dark:text-[#F2F5EC]">
              Saves cellular data and battery on every page.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#42493A] dark:text-[#B4BCA9]">
              Oree Mobile asks for zero contacts, location, or background telemetry permissions.
              Trackers and heavy ad scripts are blocked before your cellular plan downloads them.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-4 border-t border-[#DDE2D5] pt-5 dark:border-[#242A1E]">
            <div>
              <div className="font-display font-mono text-lg font-semibold text-[#11140E] tabular-nums sm:text-2xl dark:text-[#AAFF00]">
                5.6 MB
              </div>
              <div className="mt-0.5 text-xs text-[#525A49] dark:text-[#98A18D]">
                Android APK size
              </div>
            </div>
            <div>
              <div className="font-display font-mono text-lg font-semibold text-[#11140E] tabular-nums sm:text-2xl dark:text-[#AAFF00]">
                140 ms
              </div>
              <div className="mt-0.5 text-xs text-[#525A49] dark:text-[#98A18D]">
                Cold launch time
              </div>
            </div>
            <div>
              <div className="font-display font-mono text-lg font-semibold text-[#11140E] tabular-nums sm:text-2xl dark:text-[#AAFF00]">
                0
              </div>
              <div className="mt-0.5 text-xs text-[#525A49] dark:text-[#98A18D]">
                Telemetry beacons
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Release Updates */}
      <section id="changelog" className="mt-16 border-t border-[#DDE2D5] pt-12 dark:border-[#242A1E]">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-medium tracking-wide text-[#525A49] dark:text-[#98A18D]">
              Mobile Releases
            </p>
            <h2 className="font-display mt-2 text-2xl font-semibold tracking-tight text-[#11140E] dark:text-[#F2F5EC]">
              Latest mobile updates.
            </h2>
          </div>

          <div className="divide-y divide-[#DDE2D5] lg:col-span-8 dark:divide-[#242A1E]">
            {MOBILE_CHANGELOG.map((entry) => (
              <article key={entry.version} className="py-5 first:pt-0 last:pb-0">
                <div className="flex items-center gap-2 text-xs text-[#525A49] dark:text-[#98A18D]">
                  <span className="font-mono font-medium text-[#11140E] tabular-nums dark:text-[#AAFF00]">
                    Version {entry.version}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{entry.date}</span>
                </div>
                <h3 className="font-display mt-1 text-base font-semibold text-[#11140E] sm:text-lg dark:text-[#F2F5EC]">
                  {entry.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#42493A] dark:text-[#B4BCA9]">
                  {entry.notes}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
