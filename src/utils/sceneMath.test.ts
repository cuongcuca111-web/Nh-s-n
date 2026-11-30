import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampExplodedRatio,
  computeLayerOffsets,
  computeSmartHomeMetrics,
  getAnchorPositionWithExplosion,
  getCameraViewForPart,
  getCameraViewForPreset,
  getNextLightingScenario,
} from './sceneMath';
import { CAMERA_PRESETS, MATERIAL_PARTS, STEAM_PILLARS } from '../data/houseData';

test('clampExplodedRatio clamps bounds and guards non-finite values', () => {
  assert.equal(clampExplodedRatio(-0.5), 0);
  assert.equal(clampExplodedRatio(0.45), 0.45);
  assert.equal(clampExplodedRatio(1.8), 1);
  assert.equal(clampExplodedRatio(Number.NaN), 0);
});

test('computeLayerOffsets preserves strict bottom-to-top vertical ordering when exploded', () => {
  const closed = computeLayerOffsets(0);
  assert.equal(closed.foundationY, 0);
  assert.equal(closed.roofY, 0);

  const open = computeLayerOffsets(1);
  assert.equal(open.foundationY, 0);
  assert.ok(open.underfloorY > open.foundationY);
  assert.ok(open.columnsY > open.underfloorY);
  assert.ok(open.floorY > open.columnsY);
  assert.ok(open.wallsY > open.floorY);
  assert.ok(open.roofY > open.wallsY);
});

test('getAnchorPositionWithExplosion shifts roof and floor markers with their layers', () => {
  const roofClosed = getAnchorPositionWithExplosion('roof_solar', 0);
  const roofOpen = getAnchorPositionWithExplosion('roof_solar', 1);
  const foundationOpen = getAnchorPositionWithExplosion('foundation', 1);

  assert.equal(roofOpen.x, roofClosed.x);
  assert.ok(roofOpen.y > roofClosed.y + 4);
  assert.equal(foundationOpen.y, MATERIAL_PARTS.find((p) => p.id === 'foundation')!.anchor.y);
});

test('computeSmartHomeMetrics increases lighting power when underfloor motion triggers', () => {
  const dayIdle = computeSmartHomeMetrics('day', false);
  const dayMotion = computeSmartHomeMetrics('day', true);
  assert.ok(dayIdle.solarYieldKw > 2.5);
  assert.equal(dayMotion.lightingWatts - dayIdle.lightingWatts, 36);
  assert.match(dayMotion.motionStatus, /Đèn gầm sàn bật/);

  const nightIdle = computeSmartHomeMetrics('night', false);
  assert.equal(nightIdle.solarYieldKw, 0);
  assert.ok(nightIdle.indoorTempC > nightIdle.outdoorTempC);
});

test('camera preset and material focus lookups return valid 3D coordinates', () => {
  for (const preset of CAMERA_PRESETS) {
    const view = getCameraViewForPreset(preset.id);
    assert.ok(Number.isFinite(view.position.x) && Number.isFinite(view.target.y));
  }
  const roofView = getCameraViewForPart('roof_solar', 0.5);
  const roofClosed = getCameraViewForPart('roof_solar', 0);
  assert.ok(roofView.target.y > roofClosed.target.y);
});

test('lighting scenario cycling and STEAM dataset completeness', () => {
  assert.equal(getNextLightingScenario('day'), 'sunset');
  assert.equal(getNextLightingScenario('sunset'), 'night');
  assert.equal(getNextLightingScenario('night'), 'day');
  assert.equal(MATERIAL_PARTS.length, 7);
  assert.equal(STEAM_PILLARS.length, 5);
});
