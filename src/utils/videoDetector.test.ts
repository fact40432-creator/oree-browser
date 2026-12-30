import test from 'node:test';
import assert from 'node:assert/strict';
import { buildVideoFilename, classifyVideoSource } from './videoDetector';

test('classifyVideoSource detects direct HTTPS MP4 and WebM files as downloadable', () => {
  const mp4 = classifyVideoSource('https://cdn.oreebrowser.com/clips/demo-720p.mp4');
  assert.equal(mp4.downloadable, true);
  assert.equal(mp4.kind, 'direct');
  assert.equal(mp4.formatLabel, 'MP4');

  const webm = classifyVideoSource('https://media.example.org/watch/sample.webm?token=abc');
  assert.equal(webm.downloadable, true);
  assert.equal(webm.extension, '.webm');
});

test('classifyVideoSource flags blob and HLS/DASH streams as non-direct protected streams', () => {
  const blob = classifyVideoSource('blob:https://video.example.com/uuid-123');
  assert.equal(blob.downloadable, false);
  assert.equal(blob.kind, 'stream');

  const hls = classifyVideoSource('https://stream.example.com/live/master.m3u8');
  assert.equal(hls.downloadable, false);
  assert.equal(hls.kind, 'stream');
});

test('classifyVideoSource rejects insecure http or javascript schemes', () => {
  assert.equal(classifyVideoSource('http://insecure.example.com/clip.mp4').downloadable, false);
  assert.equal(classifyVideoSource('javascript:alert(1)').downloadable, false);
});

test('buildVideoFilename produces clean sanitized filenames with detected extension', () => {
  assert.equal(
    buildVideoFilename('Oree Mobile Speed Demo!', 'https://cdn.oreebrowser.com/demo.mp4'),
    'oree-oree-mobile-speed-demo.mp4'
  );
  assert.equal(
    buildVideoFilename('   ', 'https://cdn.oreebrowser.com/clip.webm'),
    'oree-video.webm'
  );
});
