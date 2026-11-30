import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Eye, EyeOff, RotateCcw } from 'lucide-react';

type EquipmentModelId = 'rack' | 'kettlebells' | 'dumbbell_bench';
type LightingMode = 'arena' | 'daylight';
type FinishMode = 'matte' | 'chrome';

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createFloorTileTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#121214';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#242428';
    ctx.lineWidth = 4;
    for (let x = 0; x <= 512; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, x);
      ctx.lineTo(512, x);
      ctx.stroke();
    }
    ctx.fillStyle = '#202024';
    for (let i = 0; i < 600; i++) {
      const rx = (Math.sin(i * 45.2) * 0.5 + 0.5) * 512;
      const ry = (Math.cos(i * 91.7) * 0.5 + 0.5) * 512;
      ctx.fillRect(rx, ry, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export const ZoneShowcase3D: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [activeModel, setActiveModel] = useState<EquipmentModelId>('rack');
  const [lightingMode, setLightingMode] = useState<LightingMode>('arena');
  const [finishMode, setFinishMode] = useState<FinishMode>('matte');
  const [hudOpen, setHudOpen] = useState(true);
  const [webglError, setWebglError] = useState(false);

  const stateRef = useRef({
    activeModel: 'rack' as EquipmentModelId,
    lightingMode: 'arena' as LightingMode,
    finishMode: 'matte' as FinishMode,
    resetRequested: false,
  });

  const requestRenderRef = useRef<() => void>(() => {});

  useEffect(() => {
    stateRef.current.activeModel = activeModel;
    stateRef.current.lightingMode = lightingMode;
    stateRef.current.finishMode = finishMode;
    requestRenderRef.current();
  }, [activeModel, lightingMode, finishMode]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'h' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        setHudOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 520;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0b0c);
    scene.fog = new THREE.FogExp2(0x0b0b0c, 0.045);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    camera.position.set(4.2, 2.7, 5.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 1.05, 0);
    controls.minDistance = 2.6;
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;

    const hemi = new THREE.HemisphereLight(0xdce6f5, 0x141414, 0.7);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.1);
    keyLight.position.set(5, 8, 5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const crimsonSpot = new THREE.SpotLight(0xff3038, 22, 16, Math.PI / 4, 0.6, 1.5);
    crimsonSpot.position.set(-4, 4.2, -3);
    scene.add(crimsonSpot);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const floorTex = createFloorTileTexture(maxAniso);

    // Grounded gym floor platform
    const floorGeo = new THREE.CylinderGeometry(4.2, 4.4, 0.14, 48);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.84,
      metalness: 0.1,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = -0.07;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const trimGeo = new THREE.TorusGeometry(4.22, 0.025, 12, 64);
    trimGeo.rotateX(Math.PI / 2);
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0xff3038,
      emissive: 0x600a0e,
      metalness: 0.7,
      roughness: 0.28,
    });
    const trimMesh = new THREE.Mesh(trimGeo, trimMat);
    trimMesh.position.y = 0.005;
    scene.add(trimMesh);

    // Shared materials updated by Finish toggle
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x1b1b1e,
      metalness: 0.65,
      roughness: 0.42,
    });
    const steelMat = new THREE.MeshPhysicalMaterial({
      color: 0xc8ccd4,
      metalness: 0.94,
      roughness: 0.18,
      anisotropy: 0.6,
    });
    const rubberMat = new THREE.MeshStandardMaterial({
      color: 0x161618,
      metalness: 0.08,
      roughness: 0.82,
    });
    const accentMat = new THREE.MeshPhysicalMaterial({
      color: 0xff3038,
      metalness: 0.55,
      roughness: 0.25,
      clearcoat: 0.85,
    });

    const disposables: Array<{ dispose: () => void }> = [
      envTex,
      floorTex,
      floorGeo,
      floorMat,
      trimGeo,
      trimMat,
      frameMat,
      steelMat,
      rubberMat,
      accentMat,
    ];

    // MODEL 1: Olympic Power Rack & Loaded Barbell (9 distinct parts, bottom at y = 0)
    const rackGroup = new THREE.Group();
    const postGeo = new THREE.BoxGeometry(0.11, 2.55, 0.11);
    const crossGeo = new THREE.BoxGeometry(1.4, 0.09, 0.09);
    const sideCrossGeo = new THREE.BoxGeometry(0.09, 0.09, 1.18);
    const pullupGeo = new THREE.CylinderGeometry(0.028, 0.028, 1.34, 18);
    pullupGeo.rotateZ(Math.PI / 2);
    const safetyGeo = new THREE.BoxGeometry(0.07, 0.07, 1.05);
    const barGeo = new THREE.CylinderGeometry(0.028, 0.028, 2.35, 20);
    barGeo.rotateZ(Math.PI / 2);
    const rackPlateGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.08, 32);
    rackPlateGeo.rotateZ(Math.PI / 2);
    const rackPlateHubGeo = new THREE.TorusGeometry(0.14, 0.015, 10, 24);
    rackPlateHubGeo.rotateY(Math.PI / 2);

    disposables.push(
      postGeo,
      crossGeo,
      sideCrossGeo,
      pullupGeo,
      safetyGeo,
      barGeo,
      rackPlateGeo,
      rackPlateHubGeo
    );

    const postCoords = [
      [-0.7, 1.275, -0.58],
      [0.7, 1.275, -0.58],
      [-0.7, 1.275, 0.58],
      [0.7, 1.275, 0.58],
    ];
    postCoords.forEach(([x, y, z]) => {
      const post = new THREE.Mesh(postGeo, frameMat);
      post.position.set(x, y, z);
      post.castShadow = true;
      rackGroup.add(post);
    });

    const topBack = new THREE.Mesh(crossGeo, frameMat);
    topBack.position.set(0, 2.48, -0.58);
    rackGroup.add(topBack);

    const pullupBar = new THREE.Mesh(pullupGeo, steelMat);
    pullupBar.position.set(0, 2.46, 0.58);
    rackGroup.add(pullupBar);

    [-0.7, 0.7].forEach((x) => {
      const topSide = new THREE.Mesh(sideCrossGeo, frameMat);
      topSide.position.set(x, 2.48, 0);
      rackGroup.add(topSide);

      const baseSide = new THREE.Mesh(sideCrossGeo, frameMat);
      baseSide.position.set(x, 0.045, 0);
      rackGroup.add(baseSide);

      const safety = new THREE.Mesh(safetyGeo, accentMat);
      safety.position.set(x, 0.88, 0);
      rackGroup.add(safety);
    });

    const rackBar = new THREE.Mesh(barGeo, steelMat);
    rackBar.position.set(0, 1.38, 0.5);
    rackBar.castShadow = true;
    rackGroup.add(rackBar);

    [-1, 1].forEach((s) => {
      const p1 = new THREE.Mesh(rackPlateGeo, rubberMat);
      p1.position.set(s * 0.92, 1.38, 0.5);
      p1.castShadow = true;
      rackGroup.add(p1);

      const hub = new THREE.Mesh(rackPlateHubGeo, accentMat);
      hub.position.set(s * 0.96, 1.38, 0.5);
      rackGroup.add(hub);
    });
    scene.add(rackGroup);

    // MODEL 2: Competition Kettlebell Trio (6+ lathe & torus parts per bell, bottom at y = 0)
    const kettleGroup = new THREE.Group();
    const lathePts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.24, 0.0),
      new THREE.Vector2(0.35, 0.14),
      new THREE.Vector2(0.38, 0.34),
      new THREE.Vector2(0.32, 0.52),
      new THREE.Vector2(0.14, 0.62),
      new THREE.Vector2(0.0, 0.62),
    ];
    const kbBodyGeo = new THREE.LatheGeometry(lathePts, 36);
    const kbHandleGeo = new THREE.TorusGeometry(0.18, 0.042, 16, 36, Math.PI * 1.15);
    const kbBandGeo = new THREE.CylinderGeometry(0.378, 0.378, 0.06, 36, 1, true);
    disposables.push(kbBodyGeo, kbHandleGeo, kbBandGeo);

    [
      { x: -1.1, z: 0.15, scale: 0.85, mat: rubberMat },
      { x: 0, z: -0.1, scale: 1.15, mat: frameMat },
      { x: 1.1, z: 0.15, scale: 0.98, mat: rubberMat },
    ].forEach((cfg, idx) => {
      const bell = new THREE.Group();
      const body = new THREE.Mesh(kbBodyGeo, cfg.mat);
      body.castShadow = true;
      bell.add(body);

      const handle = new THREE.Mesh(kbHandleGeo, steelMat);
      handle.position.y = 0.6;
      handle.rotation.z = -Math.PI * 0.075;
      handle.castShadow = true;
      bell.add(handle);

      const band = new THREE.Mesh(kbBandGeo, idx === 1 ? accentMat : steelMat);
      band.position.y = 0.32;
      bell.add(band);

      bell.scale.setScalar(cfg.scale);
      bell.position.set(cfg.x, 0, cfg.z);
      kettleGroup.add(bell);
    });
    kettleGroup.visible = false;
    scene.add(kettleGroup);

    // MODEL 3: Incline Bench & Hex Dumbbell Pair (9 parts, bottom at y = 0)
    const benchGroup = new THREE.Group();
    const benchBaseGeo = new THREE.BoxGeometry(0.55, 0.08, 1.55);
    const benchLegGeo = new THREE.BoxGeometry(0.1, 0.42, 0.1);
    const seatPadGeo = new THREE.BoxGeometry(0.42, 0.09, 0.45);
    const backPadGeo = new THREE.BoxGeometry(0.42, 0.09, 0.98);
    const hexHeadGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.12, 6);
    hexHeadGeo.rotateZ(Math.PI / 2);
    const dbGripGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.24, 16);
    dbGripGeo.rotateZ(Math.PI / 2);

    disposables.push(benchBaseGeo, benchLegGeo, seatPadGeo, backPadGeo, hexHeadGeo, dbGripGeo);

    const benchBase = new THREE.Mesh(benchBaseGeo, frameMat);
    benchBase.position.set(0, 0.04, 0);
    benchGroup.add(benchBase);

    [
      [-0.18, 0.25, -0.58],
      [0.18, 0.25, -0.58],
      [0, 0.25, 0.55],
    ].forEach(([x, y, z]) => {
      const leg = new THREE.Mesh(benchLegGeo, frameMat);
      leg.position.set(x, y, z);
      leg.castShadow = true;
      benchGroup.add(leg);
    });

    const seat = new THREE.Mesh(seatPadGeo, rubberMat);
    seat.position.set(0, 0.52, 0.48);
    seat.rotation.x = -0.15;
    seat.castShadow = true;
    benchGroup.add(seat);

    const backrest = new THREE.Mesh(backPadGeo, rubberMat);
    backrest.position.set(0, 0.84, -0.22);
    backrest.rotation.x = 0.62;
    backrest.castShadow = true;
    benchGroup.add(backrest);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.02, 0.12), accentMat);
    stripe.position.set(0, 1.12, -0.55);
    stripe.rotation.x = 0.62;
    benchGroup.add(stripe);
    disposables.push(stripe.geometry);

    // Pair of grounded hex dumbbells beside the bench
    [-0.95, 0.95].forEach((x, idx) => {
      const db = new THREE.Group();
      const grip = new THREE.Mesh(dbGripGeo, steelMat);
      grip.position.y = 0.14;
      db.add(grip);

      [-0.14, 0.14].forEach((dx) => {
        const head = new THREE.Mesh(hexHeadGeo, rubberMat);
        head.position.set(dx, 0.14, 0);
        head.castShadow = true;
        db.add(head);
      });
      db.position.set(x, 0, idx === 0 ? 0.2 : -0.2);
      db.rotation.y = idx === 0 ? 0.35 : -0.4;
      benchGroup.add(db);
    });

    benchGroup.visible = false;
    scene.add(benchGroup);

    const modelMap: Record<EquipmentModelId, THREE.Group> = {
      rack: rackGroup,
      kettlebells: kettleGroup,
      dumbbell_bench: benchGroup,
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;

    const applySceneState = () => {
      const { activeModel: m, lightingMode: lm, finishMode: fm, resetRequested } = stateRef.current;
      (Object.keys(modelMap) as EquipmentModelId[]).forEach((key) => {
        modelMap[key].visible = key === m;
      });

      if (lm === 'arena') {
        scene.background = new THREE.Color(0x0b0b0c);
        (scene.fog as THREE.FogExp2).color.setHex(0x0b0b0c);
        keyLight.intensity = 2.0;
        crimsonSpot.intensity = 24;
        hemi.intensity = 0.65;
      } else {
        scene.background = new THREE.Color(0x16181c);
        (scene.fog as THREE.FogExp2).color.setHex(0x16181c);
        keyLight.intensity = 2.9;
        crimsonSpot.intensity = 7;
        hemi.intensity = 1.25;
      }

      if (fm === 'matte') {
        frameMat.color.setHex(0x1b1b1e);
        frameMat.metalness = 0.65;
        frameMat.roughness = 0.42;
      } else {
        frameMat.color.setHex(0xb8bec8);
        frameMat.metalness = 0.92;
        frameMat.roughness = 0.18;
      }

      if (resetRequested) {
        camera.position.set(4.2, 2.7, 5.2);
        controls.target.set(0, 1.05, 0);
        controls.update();
        stateRef.current.resetRequested = false;
      }
    };

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.ALREADY_SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        applySceneState();
        const needsMore = controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty || (needsMore && !isSoftwareGl)) {
            requestRender();
          }
        };
        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    requestRenderRef.current = requestRender;
    controls.addEventListener('change', requestRender);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    const handleContextLost = (e: Event) => e.preventDefault();
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglError) {
    return (
      <div className="h-[460px] rounded-xl bg-[#111111] border border-white/10 flex items-center justify-center p-6 text-center">
        <div>
          <p className="font-display text-xl uppercase tracking-wide text-white">
            Interactive 3D Equipment Studio
          </p>
          <p className="text-sm text-[#A5A5A5] mt-2">
            WebGL hardware acceleration is unavailable on this browser session. Explore our facility photography below.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[460px] sm:h-[520px] rounded-xl overflow-hidden border border-white/10 bg-[#0b0b0c]">
      {/* Isolated WebGL canvas mount */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Minimal top-left orientation hint (zero backdrop-blur over WebGL) */}
      <div className="absolute top-4 left-4 pointer-events-none px-3 py-1.5 rounded bg-[#090909]/90 border border-white/10">
        <span className="text-xs font-mono-tabular text-[#C5C5C5]">
          Drag to orbit · Scroll to zoom · Press H for controls
        </span>
      </div>

      {/* Collapsible Bottom Control Dock (no backdrop-blur over WebGL) */}
      <div
        className={`absolute left-1/2 -translate-x-1/2 transition-transform duration-300 w-[min(900px,94%)] ${
          hudOpen ? 'bottom-4 translate-y-0' : 'bottom-4 translate-y-[calc(100%-36px)]'
        }`}
      >
        <div className="flex justify-center mb-1.5">
          <button
            type="button"
            onClick={() => setHudOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#171717] border border-white/15 text-xs font-medium text-[#C5C5C5] hover:text-white transition-colors whitespace-nowrap"
          >
            {hudOpen ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {hudOpen ? 'Hide Controls' : 'Show Controls'}
          </button>
        </div>

        <div className="bg-[#121214]/95 border border-white/15 rounded-lg p-3 flex flex-wrap items-center justify-between gap-3">
          {/* Apparatus selector */}
          <div className="flex items-center gap-1 bg-[#090909] p-1 rounded border border-white/10">
            {(
              [
                { id: 'rack', label: 'Power Rack' },
                { id: 'kettlebells', label: 'Kettlebells' },
                { id: 'dumbbell_bench', label: 'Bench & Hex' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveModel(item.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                  activeModel === item.id
                    ? 'bg-[#FF3038] text-white'
                    : 'text-[#A5A5A5] hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Lighting & Finish switches */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 bg-[#090909] p-1 rounded border border-white/10">
              <button
                type="button"
                onClick={() => setLightingMode('arena')}
                className={`px-2.5 py-1 text-xs rounded transition-colors whitespace-nowrap ${
                  lightingMode === 'arena' ? 'bg-[#262629] text-white' : 'text-[#A5A5A5] hover:text-white'
                }`}
              >
                Arena Crimson
              </button>
              <button
                type="button"
                onClick={() => setLightingMode('daylight')}
                className={`px-2.5 py-1 text-xs rounded transition-colors whitespace-nowrap ${
                  lightingMode === 'daylight' ? 'bg-[#262629] text-white' : 'text-[#A5A5A5] hover:text-white'
                }`}
              >
                Studio Daylight
              </button>
            </div>

            <div className="flex items-center gap-1 bg-[#090909] p-1 rounded border border-white/10">
              <button
                type="button"
                onClick={() => setFinishMode('matte')}
                className={`px-2.5 py-1 text-xs rounded transition-colors whitespace-nowrap ${
                  finishMode === 'matte' ? 'bg-[#262629] text-white' : 'text-[#A5A5A5] hover:text-white'
                }`}
              >
                Matte Steel
              </button>
              <button
                type="button"
                onClick={() => setFinishMode('chrome')}
                className={`px-2.5 py-1 text-xs rounded transition-colors whitespace-nowrap ${
                  finishMode === 'chrome' ? 'bg-[#262629] text-white' : 'text-[#A5A5A5] hover:text-white'
                }`}
              >
                Brushed Chrome
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                stateRef.current.resetRequested = true;
                requestRenderRef.current();
              }}
              aria-label="Reset camera view"
              className="p-2 rounded bg-[#090909] border border-white/10 text-[#C5C5C5] hover:text-white hover:border-white/30 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
