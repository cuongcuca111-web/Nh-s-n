import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Footprints,
  Layers,
  Moon,
  Sun,
  Sunset,
} from 'lucide-react';
import {
  CAMERA_PRESETS,
  LIGHTING_SCENARIOS,
  type CameraPresetId,
  type LightingScenarioId,
} from '../data/houseData';

interface BottomControlDockProps {
  collapsed: boolean;
  drawerOpen: boolean;
  onToggleCollapse: () => void;
  cameraPreset: CameraPresetId;
  onSelectCameraPreset: (preset: CameraPresetId) => void;
  explodedRatio: number;
  onChangeExplodedRatio: (ratio: number) => void;
  lightingScenario: LightingScenarioId;
  onSelectLighting: (scenario: LightingScenarioId) => void;
  underfloorMotionActive: boolean;
  onToggleUnderfloorMotion: () => void;
  showAnnotations: boolean;
  onToggleAnnotations: () => void;
}

const LIGHTING_ORDER: LightingScenarioId[] = ['day', 'sunset', 'night'];

export function BottomControlDock({
  collapsed,
  drawerOpen,
  onToggleCollapse,
  cameraPreset,
  onSelectCameraPreset,
  explodedRatio,
  onChangeExplodedRatio,
  lightingScenario,
  onSelectLighting,
  underfloorMotionActive,
  onToggleUnderfloorMotion,
  showAnnotations,
  onToggleAnnotations,
}: BottomControlDockProps) {
  const explodedPercent = Math.round(explodedRatio * 100);

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center px-2.5 pb-2.5 sm:px-4 sm:pb-4 transition-all duration-200 ${
        drawerOpen ? 'lg:pr-[436px]' : ''
      }`}
      aria-label="Thanh điều khiển mô hình 3D"
    >
      {/* Collapse / Expand Drawer Handle */}
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-expanded={!collapsed}
        aria-label={collapsed ? 'Mở bảng điều khiển mô hình 3D' : 'Ẩn bảng điều khiển mô hình 3D'}
        className="pointer-events-auto mb-1.5 flex items-center gap-1.5 rounded-t-lg rounded-b-md border border-stone-700/80 bg-stone-950/92 px-3.5 py-1.5 text-xs font-medium text-stone-200 transition-colors duration-150 hover:border-amber-500/70 hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
      >
        {collapsed ? (
          <>
            <ChevronUp className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
            <span className="whitespace-nowrap">Mở điều khiển</span>
          </>
        ) : (
          <>
            <ChevronDown className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
            <span className="whitespace-nowrap">Ẩn điều khiển</span>
          </>
        )}
      </button>

      {/* Main Unified Control Dock (solid/semi-opaque fill, zero backdrop-filter over WebGL) */}
      <div
        className={`pointer-events-auto w-full max-w-[940px] rounded-xl border border-stone-700/80 bg-stone-950/92 shadow-2xl transition-all duration-200 ${
          collapsed
            ? 'translate-y-[120%] opacity-0 pointer-events-none h-0 overflow-hidden border-0 p-0'
            : 'translate-y-0 opacity-100 p-2.5 sm:px-4 sm:py-3'
        }`}
      >
        <div className="flex flex-col gap-3">
          {/* Row 1: Camera Angles & Lighting Scenarios */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Camera Viewpoint Presets */}
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5 sm:pb-0" role="group" aria-label="Góc nhìn 3D">
              {CAMERA_PRESETS.map((preset) => {
                const active = cameraPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectCameraPreset(preset.id)}
                    aria-pressed={active}
                    className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                      active
                        ? 'bg-amber-500 text-stone-950 font-semibold'
                        : 'bg-stone-900 text-stone-200 border border-stone-700/70 hover:bg-stone-800 hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Smart Lighting Scenarios */}
            <div
              className="flex items-center gap-1 rounded-lg bg-stone-900 p-1 border border-stone-800"
              role="group"
              aria-label="Ngữ cảnh ánh sáng tự động"
            >
              {LIGHTING_ORDER.map((scenarioId) => {
                const scenario = LIGHTING_SCENARIOS[scenarioId];
                const active = lightingScenario === scenarioId;
                const Icon = scenarioId === 'day' ? Sun : scenarioId === 'sunset' ? Sunset : Moon;
                return (
                  <button
                    key={scenarioId}
                    type="button"
                    onClick={() => onSelectLighting(scenarioId)}
                    aria-pressed={active}
                    className={`flex min-h-[34px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                      active
                        ? 'bg-stone-100 text-stone-950 font-semibold'
                        : 'text-stone-300 hover:bg-stone-800 hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{scenario.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hairline Divider */}
          <div className="h-px w-full bg-stone-800" />

          {/* Row 2: Exploded Layer Slider & Interactive Smart Toggles */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Exploded View Slider */}
            <div className="flex flex-1 min-w-[210px] items-center gap-3">
              <label
                htmlFor="exploded-slider"
                className="flex items-center gap-1.5 text-xs font-medium text-stone-300 whitespace-nowrap shrink-0"
              >
                <Layers className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span>Tách lớp cấu tạo</span>
              </label>
              <input
                id="exploded-slider"
                type="range"
                min={0}
                max={100}
                step={1}
                value={explodedPercent}
                onChange={(e) => onChangeExplodedRatio(Number(e.target.value) / 100)}
                aria-label="Tách lớp cấu tạo nhà sàn"
                className="arch-slider flex-1 min-w-[100px]"
              />
              <span className="font-mono-tabular w-10 text-right text-xs font-medium text-amber-300 shrink-0">
                {explodedPercent}%
              </span>
            </div>

            {/* Smart Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleUnderfloorMotion}
                aria-pressed={underfloorMotionActive}
                className={`flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                  underfloorMotionActive
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-stone-700 bg-stone-900 text-stone-200 hover:bg-stone-800'
                }`}
              >
                <Footprints className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  Cảm biến gầm sàn: {underfloorMotionActive ? 'Bật' : 'Chờ'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleAnnotations}
                aria-pressed={showAnnotations}
                className={`flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                  showAnnotations
                    ? 'border-stone-500 bg-stone-800 text-stone-100'
                    : 'border-stone-700 bg-stone-900 text-stone-400 hover:bg-stone-800 hover:text-stone-200'
                }`}
              >
                {showAnnotations ? (
                  <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>Chú thích</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
