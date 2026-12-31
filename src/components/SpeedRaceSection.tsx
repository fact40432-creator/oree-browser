import { Play, RotateCcw, Zap } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  computeLaneProgress,
  computeSpeedMultiplier,
  formatDataKb,
  formatLaneElapsed,
  getRaceDisplayDurationMs,
  getSpeedScenario,
  SPEED_SCENARIOS,
  type SpeedScenarioId,
} from '../utils/speedRace';

export function SpeedRaceSection() {
  const [scenarioId, setScenarioId] = useState<SpeedScenarioId>('cold-launch');
  const [raceRunning, setRaceRunning] = useState(false);
  const [raceCompleted, setRaceCompleted] = useState(false);
  const [virtualElapsedMs, setVirtualElapsedMs] = useState(0);

  const sectionRef = useRef<HTMLElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const hasAutoStartedRef = useRef(false);

  const scenario = getSpeedScenario(scenarioId);
  const maxScenarioMs = Math.max(...scenario.lanes.map((lane) => lane.durationMs));
  const displayDurationMs = getRaceDisplayDurationMs(scenario);

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startRace = useCallback(
    (targetScenarioId: SpeedScenarioId) => {
      stopAnimation();
      const target = getSpeedScenario(targetScenarioId);
      const targetMaxMs = Math.max(...target.lanes.map((lane) => lane.durationMs));
      const visualMs = getRaceDisplayDurationMs(target);

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      if (prefersReduced) {
        setVirtualElapsedMs(targetMaxMs);
        setRaceRunning(false);
        setRaceCompleted(true);
        return;
      }

      setVirtualElapsedMs(0);
      setRaceRunning(true);
      setRaceCompleted(false);

      let startTime: number | null = null;
      const tick = (now: number) => {
        if (startTime === null) {
          startTime = now;
        }
        const elapsedVisual = now - startTime;
        const ratio = Math.min(1, elapsedVisual / visualMs);
        setVirtualElapsedMs(ratio * targetMaxMs);

        if (ratio < 1) {
          rafRef.current = window.requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
          setRaceRunning(false);
          setRaceCompleted(true);
        }
      };

      rafRef.current = window.requestAnimationFrame(tick);
    },
    [stopAnimation]
  );

  useEffect(() => {
    return () => stopAnimation();
  }, [stopAnimation]);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible && !hasAutoStartedRef.current) {
          hasAutoStartedRef.current = true;
          startRace('cold-launch');
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [startRace]);

  function handleSelectScenario(nextId: SpeedScenarioId) {
    setScenarioId(nextId);
    hasAutoStartedRef.current = true;
    startRace(nextId);
  }

  const oreeLane = scenario.lanes.find((l) => l.id === 'oree') ?? scenario.lanes[0];
  const standardLane = scenario.lanes.find((l) => l.id === 'standard') ?? scenario.lanes[1];
  const fasterLabel = computeSpeedMultiplier(oreeLane.durationMs, standardLane.durationMs);

  return (
    <section
      id="speed"
      ref={sectionRef}
      className="border-t border-[#DDE2D5] bg-[#ECEFE6]/70 py-16 sm:py-20 dark:border-[#242A1E] dark:bg-[#11140E]"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-wide text-[#525A49] dark:text-[#98A18D]">
              Speed Comparison · Illustrative Simulation
            </p>
            <h2 className="font-display mt-2 text-2xl font-semibold tracking-tight text-[#11140E] [text-wrap:balance] sm:text-4xl dark:text-[#F2F5EC]">
              Feel how much faster Oree loads.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#42493A] dark:text-[#B4BCA9]">
              {scenario.subtitle}
            </p>
          </div>

          {/* Scenario Segmented Selector */}
          <div
            role="tablist"
            aria-label="Speed comparison scenarios"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#D3D9CA] bg-[#E1E6D9] p-1 dark:border-[#293022] dark:bg-[#171B14]"
          >
            {SPEED_SCENARIOS.map((item) => {
              const active = item.id === scenarioId;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectScenario(item.id)}
                  className={`min-h-[40px] rounded-lg px-3.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-white text-[#11140E] shadow-xs dark:bg-[#AAFF00] dark:text-[#0B0D09]'
                      : 'text-[#525A49] hover:text-[#11140E] dark:text-[#98A18D] dark:hover:text-[#F2F5EC]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Race Track Container */}
        <div className="mt-8 rounded-2xl border border-[#DDE2D5] bg-white p-5 sm:p-7 dark:border-[#242A1E] dark:bg-[#151912]">
          <div className="flex flex-col justify-between gap-4 border-b border-[#DDE2D5] pb-5 sm:flex-row sm:items-center dark:border-[#242A1E]">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#11140E] dark:text-[#F2F5EC]">
                {scenario.headline}
              </h3>
              <p className="mt-0.5 text-xs text-[#525A49] dark:text-[#98A18D]">
                {raceCompleted
                  ? `Oree finishes ${fasterLabel} faster than a standard mobile browser.`
                  : raceRunning
                    ? 'Running side-by-side speed test...'
                    : 'Tap Run Speed Test to watch Oree pull ahead.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                hasAutoStartedRef.current = true;
                startRace(scenarioId);
              }}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#8FD600] bg-[#AAFF00] px-5 text-xs font-semibold text-[#0B0D09] whitespace-nowrap transition-opacity hover:opacity-90 active:scale-[0.98] dark:border-transparent"
            >
              {raceCompleted ? (
                <>
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Replay Race</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{raceRunning ? 'Restart Race' : 'Run Speed Test'}</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-6 space-y-5">
            {scenario.lanes.map((lane) => {
              const isOree = lane.id === 'oree';
              const progress = computeLaneProgress(virtualElapsedMs, lane.durationMs);
              const finished = progress >= 1;
              const isAnimatingBar = raceRunning && !finished;

              return (
                <div key={lane.id} className="space-y-2">
                  <div className="flex items-baseline justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {isOree && (
                          <Zap
                            className="h-3.5 w-3.5 shrink-0 text-[#496E00] dark:text-[#AAFF00]"
                            aria-hidden="true"
                          />
                        )}
                        <span
                          className={`text-sm font-semibold ${
                            isOree
                              ? 'text-[#11140E] dark:text-[#AAFF00]'
                              : 'text-[#42493A] dark:text-[#C8D0BE]'
                          }`}
                        >
                          {lane.name}
                        </span>
                        {isOree && finished && (
                          <span className="font-mono text-[11px] font-medium text-[#496E00] dark:text-[#AAFF00]">
                            · First
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[#525A49] dark:text-[#98A18D]">
                        {lane.note} · {formatDataKb(lane.dataUsedKb)}
                      </p>
                    </div>

                    <div className="shrink-0 text-right font-mono tabular-nums">
                      <span
                        className={`text-sm font-semibold ${
                          isOree
                            ? 'text-[#11140E] dark:text-[#AAFF00]'
                            : 'text-[#525A49] dark:text-[#98A18D]'
                        }`}
                      >
                        {formatLaneElapsed(progress, lane.durationMs)}
                      </span>
                      {finished && isOree && (
                        <span className="block text-[11px] text-[#496E00] dark:text-[#AAFF00]">
                          {fasterLabel} faster
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Compositor-Only GPU Progress Track (transform: scaleX) */}
                  <div
                    role="progressbar"
                    aria-label={`${lane.name} load progress`}
                    aria-valuemin={0}
                    aria-valuemax={lane.durationMs}
                    aria-valuenow={Math.round(progress * lane.durationMs)}
                    className="relative h-3.5 w-full overflow-hidden rounded-full bg-[#E5E9DD] dark:bg-[#0B0D09]"
                  >
                    <div
                      className={`h-full w-full origin-left rounded-full will-change-transform ${
                        isOree
                          ? 'bg-[#8FD600] dark:bg-[#AAFF00]'
                          : lane.id === 'standard'
                            ? 'bg-[#949E88] dark:bg-[#4B5443]'
                            : 'bg-[#B4BCAA] dark:bg-[#32382D]'
                      }`}
                      style={{
                        transform: `scaleX(${Math.max(0.015, progress)})`,
                      }}
                    >
                      {isAnimatingBar && (
                        <div
                          aria-hidden="true"
                          className={`h-full w-full ${
                            isOree ? 'oree-lane-streak' : 'oree-lane-streak-muted'
                          }`}
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#DDE2D5] pt-4 text-xs text-[#525A49] dark:border-[#242A1E] dark:text-[#98A18D]">
            <span className="font-mono tabular-nums">
              Oree advantage: {fasterLabel} quicker ·{' '}
              {Math.max(
                0,
                Math.round(((standardLane.dataUsedKb - oreeLane.dataUsedKb) / standardLane.dataUsedKb) * 100)
              )}
              % less data
            </span>
            <span>
              Timeline scaled over {(displayDurationMs / 1000).toFixed(1)}s for clear comparison · Max lane{' '}
              <span className="font-mono tabular-nums">{maxScenarioMs} ms</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
