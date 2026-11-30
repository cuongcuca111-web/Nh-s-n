import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  LIGHTING_SCENARIOS,
  MATERIAL_PARTS,
  type CameraPresetId,
  type LightingScenarioId,
  type MaterialPartId,
} from '../data/houseData';
import {
  computeLayerOffsets,
  getAnchorPositionWithExplosion,
  getCameraViewForPart,
  getCameraViewForPreset,
} from '../utils/sceneMath';
import { buildStiltHouseScene } from '../scene/buildStiltHouse';
import { createProceduralTexturePack } from '../scene/proceduralTextures';

interface StiltHouseViewportProps {
  cameraPreset: CameraPresetId;
  cameraRequestNonce: number;
  lightingScenario: LightingScenarioId;
  explodedRatio: number;
  underfloorMotionActive: boolean;
  showAnnotations: boolean;
  selectedPartId: MaterialPartId | null;
  onSelectPart: (partId: MaterialPartId) => void;
  onUserOrbit: () => void;
}

// Reusable scratch vectors allocated once outside render loop (zero GC)
const _projVec = new THREE.Vector3();
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _colorA = new THREE.Color();
const _colorB = new THREE.Color();
const _sunPos = new THREE.Vector3();

export function StiltHouseViewport({
  cameraPreset,
  cameraRequestNonce,
  lightingScenario,
  explodedRatio,
  underfloorMotionActive,
  showAnnotations,
  selectedPartId,
  onSelectPart,
  onUserOrbit,
}: StiltHouseViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pinRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [contextLost, setContextLost] = useState(false);

  // Store latest React props & callbacks in refs so WebGL mounts once and never resets
  const stateRef = useRef({
    lightingScenario,
    explodedRatio,
    underfloorMotionActive,
    showAnnotations,
    selectedPartId,
  });
  stateRef.current = {
    lightingScenario,
    explodedRatio,
    underfloorMotionActive,
    showAnnotations,
    selectedPartId,
  };

  const callbacksRef = useRef({ onSelectPart, onUserOrbit });
  callbacksRef.current = { onSelectPart, onUserOrbit };

  const engineApiRef = useRef<{
    triggerCameraMove: (
      pos: { x: number; y: number; z: number },
      target: { x: number; y: number; z: number },
    ) => void;
    requestRender: () => void;
  } | null>(null);

  // Mount Three.js WebGLRenderer & Scene ONCE
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) ?? '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = LIGHTING_SCENARIOS[stateRef.current.lightingScenario].exposure;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initialLight = LIGHTING_SCENARIOS[stateRef.current.lightingScenario];
    scene.background = new THREE.Color(initialLight.skyHex);
    scene.fog = new THREE.FogExp2(initialLight.fogHex, initialLight.fogDensity);

    // Mandatory procedural studio environment map on every device
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.15, 220);
    const initView = getCameraViewForPreset('overview');
    camera.position.set(initView.position.x, initView.position.y, initView.position.z);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(initView.target.x, initView.target.y, initView.target.z);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = true;
    controls.minDistance = 4.2;
    controls.maxDistance = 30;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minPolarAngle = 0.14;
    controls.update();

    // 3-Point Warm/Cool Architectural Lighting Rig (only 1 shadow caster)
    const hemiLight = new THREE.HemisphereLight(
      initialLight.hemiSkyHex,
      initialLight.hemiGroundHex,
      initialLight.hemiIntensity,
    );
    hemiLight.position.set(0, 35, 0);
    scene.add(hemiLight);

    const keySun = new THREE.DirectionalLight(initialLight.sunHex, initialLight.sunIntensity);
    keySun.position.set(
      initialLight.sunPosition.x,
      initialLight.sunPosition.y,
      initialLight.sunPosition.z,
    );
    keySun.castShadow = !isSoftwareGl;
    keySun.shadow.mapSize.set(1024, 1024);
    keySun.shadow.camera.near = 2;
    keySun.shadow.camera.far = 48;
    const shadowExtent = 13;
    keySun.shadow.camera.left = -shadowExtent;
    keySun.shadow.camera.right = shadowExtent;
    keySun.shadow.camera.top = shadowExtent;
    keySun.shadow.camera.bottom = -shadowExtent;
    keySun.shadow.bias = -0.0005;
    keySun.shadow.normalBias = 0.02;
    scene.add(keySun);

    const rimLight = new THREE.DirectionalLight(initialLight.rimHex, initialLight.rimIntensity);
    rimLight.position.set(-14, 10, -14);
    scene.add(rimLight);

    // Build Procedural Textures & 3D Smart Thai Stilt House
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createProceduralTexturePack(maxAniso);
    const house = buildStiltHouseScene(textures, isSoftwareGl);
    scene.add(house.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Smooth transition runtime state (mutated without React re-renders)
    let isCameraGliding = false;
    let currentExploded = stateRef.current.explodedRatio;
    let currentMotionGlow = stateRef.current.underfloorMotionActive ? 1 : 0;
    let currentInteriorGlow = initialLight.interiorGlow;
    let currentVerandaGlow = initialLight.verandaGlow;
    let currentSunIntensity = initialLight.sunIntensity;
    let currentHemiIntensity = initialLight.hemiIntensity;
    let currentRimIntensity = initialLight.rimIntensity;
    let currentExposure = initialLight.exposure;
    let lastTimestamp = performance.now();

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    const updateProjectedPins = () => {
      const cw = container.clientWidth || width;
      const ch = container.clientHeight || height;
      const visible = stateRef.current.showAnnotations;

      for (const part of MATERIAL_PARTS) {
        const el = pinRefs.current[part.id];
        if (!el) continue;
        if (!visible) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }
        const anchor = getAnchorPositionWithExplosion(part.id, currentExploded);
        _projVec.set(anchor.x, anchor.y, anchor.z);
        _projVec.project(camera);

        const inFront = _projVec.z >= -1 && _projVec.z <= 1;
        const px = (_projVec.x * 0.5 + 0.5) * cw;
        const py = (-_projVec.y * 0.5 + 0.5) * ch;
        const bottomSafeMargin = cw < 640 ? 145 : 138;
        const onScreen = inFront && px > 24 && px < cw - 24 && py > 62 && py < ch - bottomSafeMargin;

        if (!onScreen) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
        } else {
          el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%)`;
          el.style.opacity = '1';
          el.style.pointerEvents = 'auto';
        }
      }
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 20);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 30);
      }
    };

    const stepSimulation = (dt: number): boolean => {
      let needsAnotherFrame = false;
      const dampRate = isSoftwareGl ? 36 : 7.5;

      // 1. Camera glide interpolation
      if (isCameraGliding) {
        if (isSoftwareGl) {
          camera.position.copy(_targetCamPos);
          controls.target.copy(_targetLookAt);
          isCameraGliding = false;
        } else {
          const alpha = 1 - Math.exp(-dampRate * dt);
          camera.position.lerp(_targetCamPos, alpha);
          controls.target.lerp(_targetLookAt, alpha);
          if (
            camera.position.distanceToSquared(_targetCamPos) < 0.002 &&
            controls.target.distanceToSquared(_targetLookAt) < 0.002
          ) {
            camera.position.copy(_targetCamPos);
            controls.target.copy(_targetLookAt);
            isCameraGliding = false;
          } else {
            needsAnotherFrame = true;
          }
        }
      }

      // 2. Exploded view structural layer separation
      const targetExploded = stateRef.current.explodedRatio;
      if (Math.abs(currentExploded - targetExploded) > 0.001) {
        currentExploded = isSoftwareGl
          ? targetExploded
          : THREE.MathUtils.damp(currentExploded, targetExploded, 8, dt);
        if (Math.abs(currentExploded - targetExploded) > 0.002) {
          needsAnotherFrame = true;
        } else {
          currentExploded = targetExploded;
        }
      }

      const offsets = computeLayerOffsets(currentExploded);
      house.layers.foundation.position.y = offsets.foundationY;
      house.layers.underfloor.position.y = offsets.underfloorY;
      house.layers.columns.position.y = offsets.columnsY;
      house.layers.floor.position.y = offsets.floorY;
      house.layers.walls.position.y = offsets.wallsY;
      house.layers.roof.position.y = offsets.roofY;

      // 3. Lighting Scenario Smooth Transition
      const lightCfg = LIGHTING_SCENARIOS[stateRef.current.lightingScenario];
      const lightAlpha = isSoftwareGl ? 1 : 1 - Math.exp(-5.5 * dt);

      _colorA.setHex(lightCfg.skyHex);
      if (scene.background instanceof THREE.Color) {
        scene.background.lerp(_colorA, lightAlpha);
        if (!isSoftwareGl && Math.abs(scene.background.r - _colorA.r) + Math.abs(scene.background.b - _colorA.b) > 0.004) {
          needsAnotherFrame = true;
        }
      }
      if (scene.fog instanceof THREE.FogExp2) {
        _colorB.setHex(lightCfg.fogHex);
        scene.fog.color.lerp(_colorB, lightAlpha);
        scene.fog.density = THREE.MathUtils.lerp(scene.fog.density, lightCfg.fogDensity, lightAlpha);
      }

      _colorA.setHex(lightCfg.sunHex);
      keySun.color.lerp(_colorA, lightAlpha);
      currentSunIntensity = THREE.MathUtils.lerp(currentSunIntensity, lightCfg.sunIntensity, lightAlpha);
      keySun.intensity = currentSunIntensity;

      _sunPos.set(lightCfg.sunPosition.x, lightCfg.sunPosition.y, lightCfg.sunPosition.z);
      keySun.position.lerp(_sunPos, lightAlpha);

      _colorA.setHex(lightCfg.hemiSkyHex);
      _colorB.setHex(lightCfg.hemiGroundHex);
      hemiLight.color.lerp(_colorA, lightAlpha);
      hemiLight.groundColor.lerp(_colorB, lightAlpha);
      currentHemiIntensity = THREE.MathUtils.lerp(currentHemiIntensity, lightCfg.hemiIntensity, lightAlpha);
      hemiLight.intensity = currentHemiIntensity;

      _colorA.setHex(lightCfg.rimHex);
      rimLight.color.lerp(_colorA, lightAlpha);
      currentRimIntensity = THREE.MathUtils.lerp(currentRimIntensity, lightCfg.rimIntensity, lightAlpha);
      rimLight.intensity = currentRimIntensity;

      currentExposure = THREE.MathUtils.lerp(currentExposure, lightCfg.exposure, lightAlpha);
      renderer.toneMappingExposure = currentExposure;

      currentInteriorGlow = THREE.MathUtils.lerp(currentInteriorGlow, lightCfg.interiorGlow, lightAlpha);
      currentVerandaGlow = THREE.MathUtils.lerp(currentVerandaGlow, lightCfg.verandaGlow, lightAlpha);

      house.dynamicMaterials.interiorGlowMat.emissiveIntensity = 0.25 + currentInteriorGlow * 1.1;
      house.dynamicLights.interiorLight.intensity = currentInteriorGlow * 2.2;
      house.dynamicMaterials.verandaLampMat.emissiveIntensity = 0.1 + currentVerandaGlow * 1.4;
      house.dynamicLights.verandaLight.intensity = currentVerandaGlow * 1.9;

      // 4. Underfloor PIR Motion Sensor Lighting
      const targetMotion = stateRef.current.underfloorMotionActive ? 1 : 0;
      if (Math.abs(currentMotionGlow - targetMotion) > 0.005) {
        currentMotionGlow = isSoftwareGl
          ? targetMotion
          : THREE.MathUtils.damp(currentMotionGlow, targetMotion, 9, dt);
        if (Math.abs(currentMotionGlow - targetMotion) > 0.008) {
          needsAnotherFrame = true;
        } else {
          currentMotionGlow = targetMotion;
        }
      }

      house.dynamicMaterials.underfloorLedMat.emissiveIntensity = 0.05 + currentMotionGlow * 2.4;
      house.dynamicMaterials.underfloorConeMat.opacity = currentMotionGlow * (stateRef.current.lightingScenario === 'day' ? 0.12 : 0.24);
      house.dynamicLights.underfloorLightA.intensity = currentMotionGlow * 2.8;
      house.dynamicLights.underfloorLightB.intensity = currentMotionGlow * 2.8;

      if (
        !isSoftwareGl &&
        (Math.abs(currentInteriorGlow - lightCfg.interiorGlow) > 0.01 ||
          Math.abs(currentSunIntensity - lightCfg.sunIntensity) > 0.01)
      ) {
        needsAnotherFrame = true;
      }

      return needsAnotherFrame;
    };

    const drawCurrentFrame = () => {
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
      lastTimestamp = now;
      const stillAnimating = stepSimulation(dt);
      const controlsMoved = controls.update();
      renderer.render(scene, camera);
      updateProjectedPins();
      return stillAnimating || (controls.enableDamping && controlsMoved);
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const continueLoop = drawCurrentFrame();

        const done = () => {
          if (disposed) return;
          renderBusy = false;
          if (renderDirty || continueLoop) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    };

    engineApiRef.current = {
      triggerCameraMove: (pos, target) => {
        _targetCamPos.set(pos.x, pos.y, pos.z);
        _targetLookAt.set(target.x, target.y, target.z);
        isCameraGliding = true;
        requestRender();
      },
      requestRender,
    };

    // Cancel scripted camera glide immediately when user drags or zooms
    const handleControlStart = () => {
      isCameraGliding = false;
      callbacksRef.current.onUserOrbit();
    };
    const handleControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', handleControlStart);
    controls.addEventListener('change', handleControlChange);

    // Click-to-inspect raycasting (distinguish clean clicks from mouse orbit drags)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved > 6) return; // User dragged to rotate, not a click

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(house.interactables, false);
      if (hits.length > 0) {
        const partId = hits[0].object.userData.partId as MaterialPartId | undefined;
        if (partId) {
          callbacksRef.current.onSelectPart(partId);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // WebGL context loss resilience
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Responsive ResizeObserver — redraw right after setSize so buffer never flashes empty
    const resizeObserver = new ResizeObserver(() => {
      if (!container || disposed) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      drawCurrentFrame();
    });
    resizeObserver.observe(container);

    // Initial render
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('change', handleControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      house.dispose();
      textures.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      engineApiRef.current = null;
    };
  }, []);

  // Respond to camera preset requests
  useEffect(() => {
    if (!engineApiRef.current || cameraRequestNonce === 0) return;
    const view = getCameraViewForPreset(cameraPreset);
    engineApiRef.current.triggerCameraMove(view.position, view.target);
  }, [cameraPreset, cameraRequestNonce]);

  // Respond to material part selection by focusing camera on that element
  useEffect(() => {
    if (!engineApiRef.current) return;
    if (selectedPartId) {
      const view = getCameraViewForPart(selectedPartId, explodedRatio);
      engineApiRef.current.triggerCameraMove(view.position, view.target);
    } else {
      engineApiRef.current.requestRender();
    }
  }, [selectedPartId]);

  // Trigger smooth re-render when lighting, exploded ratio, motion sensor, or pins change
  useEffect(() => {
    engineApiRef.current?.requestRender();
  }, [lightingScenario, explodedRatio, underfloorMotionActive, showAnnotations]);

  return (
    <div
      data-testid="stilt-house-viewport"
      data-camera-preset={cameraPreset}
      data-lighting={lightingScenario}
      data-exploded={Math.round(explodedRatio * 100)}
      data-motion-active={underfloorMotionActive ? 'on' : 'off'}
      data-selected-part={selectedPartId ?? 'none'}
      className="relative w-full h-full overflow-hidden select-none bg-stone-900"
    >
      {/* Dedicated isolated WebGL canvas container */}
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label="Khung nhìn mô hình 3D Nhà Sàn Thông Minh Sơn La — kéo chuột để xoay 360 độ, cuộn để thu phóng"
      />

      {/* Projected 3D Material Callout Pins (updated via direct transform refs, zero 60Hz setState) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
        {MATERIAL_PARTS.map((part) => {
          const isSelected = selectedPartId === part.id;
          return (
            <button
              key={part.id}
              ref={(node) => {
                pinRefs.current[part.id] = node;
              }}
              type="button"
              onClick={() => onSelectPart(part.id)}
              aria-label={`Xem vật liệu ${part.index}: ${part.name}`}
              aria-pressed={isSelected}
              style={{ opacity: 0 }}
              className={`group absolute top-0 left-0 flex items-center gap-2 rounded-full border px-2 py-1 text-xs font-medium shadow-md transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                isSelected
                  ? 'bg-amber-500 text-stone-950 border-amber-300 z-20'
                  : 'bg-stone-950/88 text-stone-100 border-stone-600/80 hover:bg-stone-900 hover:border-amber-400/80'
              }`}
            >
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full font-mono-tabular text-[11px] font-semibold ${
                  isSelected ? 'bg-stone-950 text-amber-400' : 'bg-amber-500/90 text-stone-950'
                }`}
              >
                {part.index}
              </span>
              <span className="pr-1 whitespace-nowrap hidden sm:inline">{part.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Graceful WebGL fallback overlay if context is lost */}
      {contextLost && (
        <div
          role="alert"
          className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-stone-950/95 p-6 text-center"
        >
          <p className="font-display text-xl text-stone-100">Đang khôi phục khung cảnh 3D</p>
          <p className="mt-2 max-w-md text-sm text-stone-400">
            Ngữ cảnh đồ họa WebGL tạm thời bị gián đoạn. Vui lòng đợi vài giây hoặc tải lại trang.
          </p>
        </div>
      )}
    </div>
  );
}
