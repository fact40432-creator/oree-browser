export type VideoSourceKind = 'direct' | 'stream' | 'unsupported';

export interface VideoDetectionResult {
  downloadable: boolean;
  kind: VideoSourceKind;
  formatLabel: string;
  extension: string;
}

const DIRECT_VIDEO_EXTENSIONS = ['.mp4', '.webm', '.m4v', '.mov'] as const;

export function classifyVideoSource(rawUrl: string): VideoDetectionResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { downloadable: false, kind: 'unsupported', formatLabel: 'Unknown', extension: '.mp4' };
  }

  const lower = trimmed.toLowerCase();
  if (lower.startsWith('blob:') || lower.includes('.m3u8') || lower.includes('.mpd')) {
    return {
      downloadable: false,
      kind: 'stream',
      formatLabel: 'Protected Stream',
      extension: '.mp4',
    };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return {
        downloadable: false,
        kind: 'unsupported',
        formatLabel: 'HTTPS Required',
        extension: '.mp4',
      };
    }

    const pathname = parsed.pathname.toLowerCase();
    const matchedExt = DIRECT_VIDEO_EXTENSIONS.find((ext) => pathname.endsWith(ext));
    if (matchedExt) {
      return {
        downloadable: true,
        kind: 'direct',
        formatLabel: matchedExt.slice(1).toUpperCase(),
        extension: matchedExt,
      };
    }
  } catch {
    return {
      downloadable: false,
      kind: 'unsupported',
      formatLabel: 'Invalid URL',
      extension: '.mp4',
    };
  }

  return {
    downloadable: false,
    kind: 'unsupported',
    formatLabel: 'Unsupported',
    extension: '.mp4',
  };
}

export function buildVideoFilename(pageTitle: string, rawUrl: string): string {
  const classification = classifyVideoSource(rawUrl);
  const slug = pageTitle
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);

  return `oree-${slug || 'video'}${classification.extension}`;
}
