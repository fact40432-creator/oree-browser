import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeLaneProgress,
  computeSpeedMultiplier,
  formatDataKb,
  formatLaneElapsed,
  getRaceDisplayDurationMs,
  getSpeedScenario,
  SPEED_SCENARIOS,
} from './speedRace';

test('SPEED_SCENARIOS keeps Oree Browser fastest across all scenarios', () => {
  assert.ok(SPEED_SCENARIOS.length >= 3);
  for (const scenario of SPEED_SCENARIOS) {
    const oree = scenario.lanes.find((l) => l.id === 'oree');
    assert.ok(oree, `missing oree lane in ${scenario.id}`);
    for (const lane of scenario.lanes) {
      if (lane.id !== 'oree') {
        assert.ok(
          oree.durationMs < lane.durationMs,
          `expected oree (${oree.durationMs}ms) faster than ${lane.id} (${lane.durationMs}ms)`
        );
      }
    }
  }
});

test('computeLaneProgress clamps cleanly from 0 to 1', () => {
  assert.equal(computeLaneProgress(-10, 500), 0);
  assert.equal(computeLaneProgress(0, 500), 0);
  const mid = computeLaneProgress(250, 500);
  assert.ok(mid > 0.5 && mid < 1);
  assert.equal(computeLaneProgress(500, 500), 1);
  assert.equal(computeLaneProgress(900, 500), 1);
});

test('computeSpeedMultiplier, formatting helpers, and scenario lookup work accurately', () => {
  assert.equal(computeSpeedMultiplier(140, 520), '3.7x');
  assert.equal(computeSpeedMultiplier(0, 500), '1.0x');
  assert.equal(formatLaneElapsed(0.5, 420), '210 ms');
  assert.equal(formatDataKb(390), '390 KB');
  assert.equal(formatDataKb(2450), '2.5 MB');
  const scenario = getSpeedScenario('news-load');
  assert.equal(scenario.id, 'news-load');
  assert.ok(getRaceDisplayDurationMs(scenario) >= 2200);
});
