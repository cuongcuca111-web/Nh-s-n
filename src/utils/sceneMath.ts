import {
  CAMERA_PRESETS,
  LIGHTING_SCENARIOS,
  MATERIAL_PARTS,
  type CameraPresetId,
  type LightingScenarioId,
  type MaterialPartId,
  type Vec3Tuple,
} from '../data/houseData';

export interface LayerOffsets {
  foundationY: number;
  columnsY: number;
  underfloorY: number;
  floorY: number;
  wallsY: number;
  roofY: number;
}

export interface SmartHomeMetrics {
  indoorTempC: number;
  outdoorTempC: number;
  humidityPct: number;
  solarYieldKw: number;
  lightingWatts: number;
  acState: 'Chế độ tiết kiệm' | 'Làm mát tự động' | 'Hút ẩm nhẹ';
  motionStatus: string;
}

export function clampExplodedRatio(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

/**
 * Computes smooth vertical separation offsets (in Three.js meters) for each
 * structural layer when inspecting the stilt house in exploded view.
 */
export function computeLayerOffsets(explodedRatio: number): LayerOffsets {
  const t = clampExplodedRatio(explodedRatio);
  return {
    foundationY: 0,
    underfloorY: t * 0.25,
    columnsY: t * 0.65,
    floorY: t * 1.65,
    wallsY: t * 2.95,
    roofY: t * 4.55,
  };
}

/**
 * Returns the exploded Y offset for a specific material part's anchor marker
 * so 3D annotations stay locked to their moving structural layer.
 */
export function getAnchorPositionWithExplosion(
  partId: MaterialPartId,
  explodedRatio: number,
): Vec3Tuple {
  const part = MATERIAL_PARTS.find((item) => item.id === partId);
  if (!part) {
    return { x: 0, y: 2, z: 0 };
  }
  const offsets = computeLayerOffsets(explodedRatio);
  let deltaY = 0;
  switch (part.layerGroup) {
    case 'foundation':
      deltaY = offsets.foundationY;
      break;
    case 'underfloor':
      deltaY = offsets.underfloorY;
      break;
    case 'columns':
      deltaY = offsets.columnsY;
      break;
    case 'floor':
      deltaY = offsets.floorY;
      break;
    case 'walls':
      deltaY = offsets.wallsY;
      break;
    case 'roof':
      deltaY = offsets.roofY;
      break;
  }
  return {
    x: part.anchor.x,
    y: part.anchor.y + deltaY,
    z: part.anchor.z,
  };
}

/**
 * Deterministic smart-home telemetry derived from lighting scenario and
 * underfloor PIR motion sensor state (illustrating insulation + automation).
 */
export function computeSmartHomeMetrics(
  scenario: LightingScenarioId,
  underfloorMotionActive: boolean,
): SmartHomeMetrics {
  const baseByScenario: Record<
    LightingScenarioId,
    Omit<SmartHomeMetrics, 'lightingWatts' | 'motionStatus'> & { baseWatts: number }
  > = {
    day: {
      indoorTempC: 24.2,
      outdoorTempC: 31.5,
      humidityPct: 58,
      solarYieldKw: 3.1,
      acState: 'Chế độ tiết kiệm',
      baseWatts: 18,
    },
    sunset: {
      indoorTempC: 23.8,
      outdoorTempC: 25.4,
      humidityPct: 64,
      solarYieldKw: 0.7,
      acState: 'Làm mát tự động',
      baseWatts: 62,
    },
    night: {
      indoorTempC: 22.6,
      outdoorTempC: 18.2,
      humidityPct: 68,
      solarYieldKw: 0.0,
      acState: 'Hút ẩm nhẹ',
      baseWatts: 84,
    },
  };

  const spec = baseByScenario[scenario] ?? baseByScenario.day;
  const underfloorWatts = underfloorMotionActive ? 36 : 0;

  return {
    indoorTempC: spec.indoorTempC,
    outdoorTempC: spec.outdoorTempC,
    humidityPct: spec.humidityPct,
    solarYieldKw: spec.solarYieldKw,
    lightingWatts: spec.baseWatts + underfloorWatts,
    acState: spec.acState,
    motionStatus: underfloorMotionActive
      ? 'Phát hiện người · Đèn gầm sàn bật'
      : 'Chế độ chờ · Tiết kiệm điện',
  };
}

export function getCameraViewForPreset(presetId: CameraPresetId): {
  position: Vec3Tuple;
  target: Vec3Tuple;
} {
  const preset = CAMERA_PRESETS.find((item) => item.id === presetId) ?? CAMERA_PRESETS[0];
  return {
    position: { ...preset.position },
    target: { ...preset.target },
  };
}

export function getCameraViewForPart(
  partId: MaterialPartId,
  explodedRatio: number,
): {
  position: Vec3Tuple;
  target: Vec3Tuple;
} {
  const part = MATERIAL_PARTS.find((item) => item.id === partId);
  if (!part) {
    return getCameraViewForPreset('overview');
  }
  const anchor = getAnchorPositionWithExplosion(partId, explodedRatio);
  const deltaY = anchor.y - part.anchor.y;
  return {
    position: {
      x: part.cameraPosition.x,
      y: part.cameraPosition.y + deltaY * 0.75,
      z: part.cameraPosition.z,
    },
    target: {
      x: part.cameraTarget.x,
      y: part.cameraTarget.y + deltaY,
      z: part.cameraTarget.z,
    },
  };
}

export function getNextLightingScenario(current: LightingScenarioId): LightingScenarioId {
  const order: LightingScenarioId[] = ['day', 'sunset', 'night'];
  const idx = order.indexOf(current);
  return order[(idx + 1) % order.length];
}

export function isValidLightingScenario(id: string): id is LightingScenarioId {
  return Object.prototype.hasOwnProperty.call(LIGHTING_SCENARIOS, id);
}
