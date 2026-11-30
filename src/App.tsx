import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Layers } from 'lucide-react';
import {
  LIGHTING_SCENARIOS,
  type CameraPresetId,
  type LightingScenarioId,
  type MaterialPartId,
} from './data/houseData';
import { computeSmartHomeMetrics } from './utils/sceneMath';
import { StiltHouseViewport } from './components/StiltHouseViewport';
import { BottomControlDock } from './components/BottomControlDock';
import { MaterialInspectorDrawer } from './components/MaterialInspectorDrawer';
import { StemProfileModal } from './components/StemProfileModal';

export default function App() {
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('overview');
  const [cameraRequestNonce, setCameraRequestNonce] = useState(0);
  const [lightingScenario, setLightingScenario] = useState<LightingScenarioId>('day');
  const [explodedRatio, setExplodedRatio] = useState(0);
  const [underfloorMotionActive, setUnderfloorMotionActive] = useState(false);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const [selectedPartId, setSelectedPartId] = useState<MaterialPartId | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [stemModalOpen, setStemModalOpen] = useState(false);

  const currentLighting = LIGHTING_SCENARIOS[lightingScenario];
  const smartMetrics = useMemo(
    () => computeSmartHomeMetrics(lightingScenario, underfloorMotionActive),
    [lightingScenario, underfloorMotionActive],
  );

  const handleSelectCameraPreset = useCallback((preset: CameraPresetId) => {
    setSelectedPartId(null);
    setCameraPreset(preset);
    setCameraRequestNonce((n) => n + 1);
  }, []);

  const handleSelectPart = useCallback((partId: MaterialPartId) => {
    setSelectedPartId(partId);
    setDrawerOpen(true);
  }, []);

  const handleOpenMaterialsDrawer = useCallback(() => {
    setSelectedPartId((prev) => prev ?? 'columns');
    setDrawerOpen((prev) => !prev);
  }, []);

  const handleUserOrbit = useCallback(() => {
    // User manually dragged camera; preserve current state cleanly
  }, []);

  // Keyboard shortcuts: H toggles bottom dock, Escape closes active drawer/modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'Escape') {
        if (stemModalOpen) {
          setStemModalOpen(false);
        } else if (drawerOpen) {
          setDrawerOpen(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stemModalOpen, drawerOpen]);

  const isLightBackdrop = lightingScenario === 'day';

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-stone-950">
      {/* Full-Bleed 3D Interactive Architectural Viewport */}
      <StiltHouseViewport
        cameraPreset={cameraPreset}
        cameraRequestNonce={cameraRequestNonce}
        lightingScenario={lightingScenario}
        explodedRatio={explodedRatio}
        underfloorMotionActive={underfloorMotionActive}
        showAnnotations={showAnnotations}
        selectedPartId={selectedPartId}
        onSelectPart={handleSelectPart}
        onUserOrbit={handleUserOrbit}
      />

      {/* Minimal Floating Top Bar — Unobstructed Center, Solid Scrims, Zero Pills, Responsive on 390px */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-2 px-3 pt-3 sm:flex-nowrap sm:items-start sm:gap-4 sm:px-6 sm:pt-5">
        {/* Left: Clean Editorial Brand & Unboxed Metadata */}
        <div
          className={`pointer-events-auto min-w-0 rounded-lg border px-3 py-2 sm:px-4 sm:py-2.5 transition-colors duration-200 ${
            isLightBackdrop
              ? 'border-stone-300/90 bg-stone-50/92 text-stone-900 shadow-sm'
              : 'border-stone-700/80 bg-stone-950/90 text-stone-100 shadow-lg'
          }`}
        >
          <h1 className="font-display text-sm sm:text-lg font-semibold tracking-tight truncate">
            Nhà Sàn Thông Minh Sơn La
          </h1>
          <p
            className={`mt-0.5 hidden sm:block text-xs ${
              isLightBackdrop ? 'text-stone-600' : 'text-stone-400'
            }`}
          >
            Kiến trúc Thái truyền thống &amp; hiện đại · Ngày hội STEM 2026–2027
          </p>
        </div>

        {/* Right: Two Essential Functional Actions */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={handleOpenMaterialsDrawer}
            aria-expanded={drawerOpen}
            aria-label="Vật liệu & Cấu tạo"
            className={`flex min-h-[38px] sm:min-h-[40px] items-center gap-1.5 sm:gap-2 rounded-lg border px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
              drawerOpen
                ? 'border-amber-400 bg-amber-500 text-stone-950'
                : 'border-stone-700/85 bg-stone-950/92 text-stone-100 hover:border-amber-400/70 hover:text-amber-200'
            }`}
          >
            <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Vật liệu &amp; Cấu tạo</span>
            <span className="sm:hidden">Vật liệu</span>
          </button>

          <button
            type="button"
            onClick={() => setStemModalOpen(true)}
            aria-label="Hồ sơ STEM"
            className="flex min-h-[38px] sm:min-h-[40px] items-center gap-1.5 sm:gap-2 rounded-lg border border-stone-700/85 bg-stone-950/92 px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs font-medium text-stone-100 whitespace-nowrap transition-colors duration-150 hover:border-amber-400/70 hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            <BookOpen className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
            <span className="hidden sm:inline">Hồ sơ STEM</span>
            <span className="sm:hidden">STEM</span>
          </button>
        </div>
      </header>

      {/* Subtle Unobtrusive Smart-Home Readout Line (Hidden on small mobile or when dock collapsed) */}
      {!dockCollapsed && (
        <div
          className={`pointer-events-none fixed left-6 top-[88px] z-10 hidden lg:block max-w-md rounded-md px-3 py-1.5 text-xs ${
            isLightBackdrop
              ? 'bg-stone-50/88 text-stone-700 border border-stone-300/80'
              : 'bg-stone-950/84 text-stone-300 border border-stone-800/80'
          }`}
        >
          <span className="font-mono-tabular font-semibold">
            {smartMetrics.indoorTempC.toFixed(1)}°C
          </span>
          <span aria-hidden="true"> · </span>
          <span className="font-mono-tabular">Độ ẩm {smartMetrics.humidityPct}%</span>
          <span aria-hidden="true"> · </span>
          <span className="font-mono-tabular">Pin MT {smartMetrics.solarYieldKw.toFixed(1)} kW</span>
          <span aria-hidden="true"> · </span>
          <span>{currentLighting.timeLabel}</span>
        </div>
      )}

      {/* Unified Collapsible Bottom Control Dock */}
      <BottomControlDock
        collapsed={dockCollapsed}
        drawerOpen={drawerOpen}
        onToggleCollapse={() => setDockCollapsed((prev) => !prev)}
        cameraPreset={cameraPreset}
        onSelectCameraPreset={handleSelectCameraPreset}
        explodedRatio={explodedRatio}
        onChangeExplodedRatio={setExplodedRatio}
        lightingScenario={lightingScenario}
        onSelectLighting={setLightingScenario}
        underfloorMotionActive={underfloorMotionActive}
        onToggleUnderfloorMotion={() => setUnderfloorMotionActive((prev) => !prev)}
        showAnnotations={showAnnotations}
        onToggleAnnotations={() => setShowAnnotations((prev) => !prev)}
      />

      {/* Slide-Over Architectural Material Specification Drawer */}
      <MaterialInspectorDrawer
        open={drawerOpen}
        selectedPartId={selectedPartId ?? 'columns'}
        onSelectPart={handleSelectPart}
        onClose={() => setDrawerOpen(false)}
      />

      {/* Son La 2026-2027 STEM Festival Presentation Sheet Modal */}
      <StemProfileModal
        open={stemModalOpen}
        onClose={() => setStemModalOpen(false)}
        metrics={smartMetrics}
        scenarioLabel={currentLighting.label}
      />
    </main>
  );
}
