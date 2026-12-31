export type SpeedScenarioId = 'cold-launch' | 'news-load' | 'tab-switch';

export interface SpeedBrowserLane {
  id: 'oree' | 'standard' | 'heavy';
  name: string;
  note: string;
  durationMs: number;
  dataUsedKb: number;
}

export interface SpeedScenario {
  id: SpeedScenarioId;
  label: string;
  headline: string;
  subtitle: string;
  lanes: SpeedBrowserLane[];
}

export const SPEED_SCENARIOS: SpeedScenario[] = [
  {
    id: 'cold-launch',
    label: 'Cold Launch',
    headline: 'From tap to interactive frame.',
    subtitle: 'Lightweight 5.6 MB binary opens straight into your bottom thumb bar without bloated background services.',
    lanes: [
      {
        id: 'oree',
        name: 'Oree Browser',
        note: '5.6 MB native shell · Zero telemetry',
        durationMs: 140,
        dataUsedKb: 42,
      },
      {
        id: 'standard',
        name: 'Standard Mobile Browser',
        note: 'Sync & background services active',
        durationMs: 520,
        dataUsedKb: 240,
      },
      {
        id: 'heavy',
        name: 'Ad-Heavy Mobile Browser',
        note: 'News feed & promo modules preloading',
        durationMs: 890,
        dataUsedKb: 680,
      },
    ],
  },
  {
    id: 'news-load',
    label: 'News Page Load',
    headline: 'Heavy mobile page on 4G.',
    subtitle: 'Tracker shield strips third-party ad scripts before cellular bandwidth is spent.',
    lanes: [
      {
        id: 'oree',
        name: 'Oree Browser',
        note: 'Tracker shield on · 9 scripts blocked',
        durationMs: 420,
        dataUsedKb: 390,
      },
      {
        id: 'standard',
        name: 'Standard Mobile Browser',
        note: 'Default tracking scripts loaded',
        durationMs: 1180,
        dataUsedKb: 1120,
      },
      {
        id: 'heavy',
        name: 'Ad-Heavy Mobile Browser',
        note: 'Full ad & analytics bundle loaded',
        durationMs: 1920,
        dataUsedKb: 2450,
      },
    ],
  },
  {
    id: 'tab-switch',
    label: 'Tab Switch',
    headline: 'Jumping between 30 open tabs.',
    subtitle: 'Isolated Spaces keep only active pages warm so switching feels instant even on budget phones.',
    lanes: [
      {
        id: 'oree',
        name: 'Oree Browser',
        note: 'Trimmed Spaces memory cache',
        durationMs: 85,
        dataUsedKb: 12,
      },
      {
        id: 'standard',
        name: 'Standard Mobile Browser',
        note: 'Shared tab process pressure',
        durationMs: 310,
        dataUsedKb: 95,
      },
      {
        id: 'heavy',
        name: 'Ad-Heavy Mobile Browser',
        note: 'Frequent background tab reloads',
        durationMs: 640,
        dataUsedKb: 410,
      },
    ],
  },
];

export function getSpeedScenario(id: SpeedScenarioId): SpeedScenario {
  return SPEED_SCENARIOS.find((scenario) => scenario.id === id) ?? SPEED_SCENARIOS[0];
}

export function computeLaneProgress(elapsedMs: number, durationMs: number): number {
  if (durationMs <= 0) return 1;
  if (elapsedMs <= 0) return 0;
  const raw = elapsedMs / durationMs;
  if (raw >= 1) return 1;
  // Crisp ease-out progression so fast finish reads unmistakably
  return 1 - Math.pow(1 - raw, 1.45);
}

export function computeSpeedMultiplier(oreeMs: number, baselineMs: number): string {
  if (oreeMs <= 0 || baselineMs <= 0) return '1.0x';
  return `${(baselineMs / oreeMs).toFixed(1)}x`;
}

export function getRaceDisplayDurationMs(scenario: SpeedScenario): number {
  const maxMs = Math.max(...scenario.lanes.map((lane) => lane.durationMs));
  // Expand very fast mobile times slightly so the visual race reads smoothly (~2.4s–2.8s)
  return Math.max(2200, Math.min(3000, maxMs * 1.45));
}

export function formatLaneElapsed(progress: number, durationMs: number): string {
  const current = Math.round(Math.min(1, Math.max(0, progress)) * durationMs);
  return `${current} ms`;
}

export function formatDataKb(kb: number): string {
  if (kb >= 1000) {
    return `${(kb / 1000).toFixed(1)} MB`;
  }
  return `${Math.round(kb)} KB`;
}
