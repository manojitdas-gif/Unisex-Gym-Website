import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const _vec3 = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _scale = new THREE.Vector3();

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

function createBottleBrandTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#141418';
    ctx.fillRect(0, 0, 1024, 512);

    // Metallic subtle gradient band
    const grad = ctx.createLinearGradient(0, 0, 1024, 0);
    grad.addColorStop(0, '#101014');
    grad.addColorStop(0.5, '#1c1c22');
    grad.addColorStop(1, '#101014');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);

    // Crimson racing stripes
    ctx.fillStyle = '#FF3038';
    ctx.fillRect(0, 88, 1024, 14);
    ctx.fillRect(0, 410, 1024, 10);

    // Measurement ticks
    ctx.fillStyle = 'rgba(197, 197, 197, 0.55)';
    for (let y = 140; y <= 380; y += 30) {
      ctx.fillRect(860, y, y % 60 === 0 ? 48 : 26, 4);
    }

    // Bold Brand Mark centered on front face
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 96px Oswald, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MAXX', 512, 232);

    ctx.fillStyle = '#FF3038';
    ctx.font = 'bold 34px Oswald, sans-serif';
    ctx.fillText('FITNESS · BUILT STRONGER', 512, 310);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.7)');
    grad.addColorStop(0.55, 'rgba(255, 48, 56, 0.12)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface BottleRevealSceneProps {
  /** 0 -> 1 progress across the intro reveal timeline */
  progressRef: React.MutableRefObject<number>;
}

export const BottleRevealScene: React.FC<BottleRevealSceneProps> = ({ progressRef }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallback(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070708, 0.045);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(0, 1.4, 5.2);

    const hemi = new THREE.HemisphereLight(0xdce6f5, 0x101012, 0.75);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.3);
    keyLight.position.set(3.5, 6, 4.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const crimsonRim = new THREE.PointLight(0xff3038, 18, 14, 1.6);
    crimsonRim.position.set(-2.4, 2.2, -1.8);
    scene.add(crimsonRim);

    const coolRim = new THREE.PointLight(0xc5c5c5, 10, 12, 1.8);
    coolRim.position.set(2.8, 0.8, 1.6);
    scene.add(coolRim);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const labelTex = createBottleBrandTexture(maxAniso);
    const shadowTex = createContactShadowTexture();

    const matteDarkMat = new THREE.MeshStandardMaterial({
      color: 0x18181c,
      metalness: 0.25,
      roughness: 0.65,
    });
    const rubberGripMat = new THREE.MeshStandardMaterial({
      color: 0xff3038,
      metalness: 0.15,
      roughness: 0.78,
    });
    const smokedGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x262830,
      metalness: 0.15,
      roughness: 0.18,
      transparent: true,
      opacity: isSoftwareGl ? 0.52 : 0.72,
      transmission: isSoftwareGl ? 0 : 0.45,
      ior: 1.48,
      thickness: 0.4,
      clearcoat: 0.9,
      depthWrite: false,
      map: labelTex,
    });
    const chromeSteelMat = new THREE.MeshPhysicalMaterial({
      color: 0xd8dce4,
      metalness: 0.95,
      roughness: 0.14,
      anisotropy: 0.8,
      clearcoat: 0.5,
    });
    const crimsonCapMat = new THREE.MeshPhysicalMaterial({
      color: 0xff3038,
      metalness: 0.55,
      roughness: 0.25,
      clearcoat: 0.85,
    });

    const disposables: Array<{ dispose: () => void }> = [
      envTex,
      labelTex,
      shadowTex,
      matteDarkMat,
      rubberGripMat,
      smokedGlassMat,
      chromeSteelMat,
      crimsonCapMat,
    ];

    // Grounded Contact Shadow Disc
    const shadowGeo = new THREE.PlaneGeometry(2.6, 2.6);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.position.y = -0.92;
    scene.add(shadowMesh);
    disposables.push(shadowGeo, shadowMat);

    // Composite 8-Part Procedural Gym Shaker Bottle (bottom pivot at y = 0)
    const bottleGroup = new THREE.Group();

    // 1. Stainless Steel Base Ring
    const basePts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.5, 0.0),
      new THREE.Vector2(0.54, 0.06),
      new THREE.Vector2(0.52, 0.22),
      new THREE.Vector2(0.0, 0.22),
    ];
    const baseGeo = new THREE.LatheGeometry(basePts, 40);
    const baseMesh = new THREE.Mesh(baseGeo, chromeSteelMat);
    baseMesh.castShadow = true;
    bottleGroup.add(baseMesh);
    disposables.push(baseGeo);

    // 2. Ergonomic Shaker Body (Lathe profile)
    const bodyPts = [
      new THREE.Vector2(0.51, 0.22),
      new THREE.Vector2(0.56, 0.72),
      new THREE.Vector2(0.52, 1.05),
      new THREE.Vector2(0.61, 1.55),
      new THREE.Vector2(0.62, 1.88),
      new THREE.Vector2(0.56, 1.96),
    ];
    const bodyGeo = new THREE.LatheGeometry(bodyPts, 44);
    const bodyMesh = new THREE.Mesh(bodyGeo, smokedGlassMat);
    bodyMesh.renderOrder = 2;
    bodyMesh.rotation.y = -Math.PI * 0.5;
    bottleGroup.add(bodyMesh);
    disposables.push(bodyGeo);

    // 3. Textured Crimson Grip Band
    const gripGeo = new THREE.CylinderGeometry(0.545, 0.565, 0.26, 40, 1, true);
    const gripMesh = new THREE.Mesh(gripGeo, rubberGripMat);
    gripMesh.position.y = 0.94;
    bottleGroup.add(gripMesh);
    disposables.push(gripGeo);

    // 4. Stainless Steel Whisk Blender Ball inside the shaker
    const whiskGroup = new THREE.Group();
    whiskGroup.position.set(0, 0.65, 0);
    const whiskRingGeo = new THREE.TorusGeometry(0.22, 0.016, 10, 28);
    disposables.push(whiskRingGeo);
    for (let i = 0; i < 4; i++) {
      const ring = new THREE.Mesh(whiskRingGeo, chromeSteelMat);
      ring.rotation.y = (i * Math.PI) / 4;
      ring.rotation.x = i % 2 === 0 ? 0.35 : -0.35;
      whiskGroup.add(ring);
    }
    bottleGroup.add(whiskGroup);

    // 5. Lid Assembly (unscrews & lifts!)
    const lidAssembly = new THREE.Group();
    lidAssembly.position.set(0, 1.96, 0);

    const collarGeo = new THREE.CylinderGeometry(0.63, 0.63, 0.24, 42);
    const collarMesh = new THREE.Mesh(collarGeo, matteDarkMat);
    collarMesh.position.y = 0.12;
    collarMesh.castShadow = true;
    lidAssembly.add(collarMesh);

    const collarTrimGeo = new THREE.TorusGeometry(0.635, 0.016, 10, 44);
    collarTrimGeo.rotateX(Math.PI / 2);
    const collarTrim = new THREE.Mesh(collarTrimGeo, crimsonCapMat);
    collarTrim.position.y = 0.06;
    lidAssembly.add(collarTrim);

    // 6. Spout Nozzle
    const spoutGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.18, 24);
    const spoutMesh = new THREE.Mesh(spoutGeo, matteDarkMat);
    spoutMesh.position.set(0.22, 0.28, 0);
    lidAssembly.add(spoutMesh);

    // 7. Carry Loop Handle
    const loopGeo = new THREE.TorusGeometry(0.16, 0.035, 12, 28, Math.PI * 1.25);
    const loopMesh = new THREE.Mesh(loopGeo, matteDarkMat);
    loopMesh.position.set(-0.62, 0.16, 0);
    loopMesh.rotation.z = Math.PI * 0.4;
    lidAssembly.add(loopMesh);

    // 8. Hinged Crimson Flip-Cap (pivots open!)
    const flipCapPivot = new THREE.Group();
    flipCapPivot.position.set(0.05, 0.27, 0);
    const capGeo = new THREE.BoxGeometry(0.32, 0.12, 0.26);
    const capMesh = new THREE.Mesh(capGeo, crimsonCapMat);
    capMesh.position.set(0.14, 0.08, 0);
    flipCapPivot.add(capMesh);
    lidAssembly.add(flipCapPivot);

    disposables.push(collarGeo, collarTrimGeo, spoutGeo, loopGeo, capGeo);
    bottleGroup.add(lidAssembly);
    scene.add(bottleGroup);

    // Energized Burst Particles erupting when bottle opens (72 instances)
    const burstCount = 72;
    const burstGeo = new THREE.OctahedronGeometry(0.036, 0);
    const burstMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.65,
      roughness: 0.25,
    });
    const burstMesh = new THREE.InstancedMesh(burstGeo, burstMat, burstCount);
    burstMesh.frustumCulled = false;

    const burstSeeds = Array.from({ length: burstCount }, (_, i) => {
      const angle = (i / burstCount) * Math.PI * 2 * 3;
      const radius = 0.08 + ((i % 9) / 9) * 0.45;
      return {
        angle,
        radius,
        speed: 1.4 + (i % 6) * 0.45,
        spin: 2 + (i % 5),
        scale: 0.5 + (i % 4) * 0.25,
      };
    });
    const cRed = new THREE.Color(0xff3038);
    const cSilver = new THREE.Color(0xd0d4dc);
    for (let i = 0; i < burstCount; i++) {
      burstMesh.setColorAt(i, i % 3 === 0 ? cSilver : cRed);
    }
    if (burstMesh.instanceColor) burstMesh.instanceColor.needsUpdate = true;
    burstMesh.computeBoundingSphere();
    scene.add(burstMesh);
    disposables.push(burstGeo, burstMat);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const handleContextLost = (e: Event) => e.preventDefault();
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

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

    const updateFrame = (elapsed: number, delta: number) => {
      const p = progressRef.current; // 0 -> 1 linear/smooth intro timeline

      // Act I (0.00 -> 0.28): Bottle glides in & turns hero badge square to camera
      // Act II (0.28 -> 0.58): Hinged crimson flip-cap pops open cleanly
      // Act III (0.58 -> 0.86): Threaded lid unscrews & lifts upward releasing particles
      // Act IV (0.86 -> 1.00): Camera pushes forward through open vortex
      const openPhase = THREE.MathUtils.smoothstep(p, 0.28, 0.56);
      const liftPhase = THREE.MathUtils.smoothstep(p, 0.56, 0.84);
      const divePhase = THREE.MathUtils.smoothstep(p, 0.84, 1.0);

      // Flip cap opens smoothly to +122 deg
      const targetFlipAngle = openPhase * 2.12;
      flipCapPivot.rotation.z = THREE.MathUtils.damp(
        flipCapPivot.rotation.z,
        targetFlipAngle,
        7.5,
        delta
      );

      // Entire lid assembly unscrews & lifts upward cleanly off the neck
      const targetLidY = 1.96 + liftPhase * 0.78;
      const targetLidRotY = liftPhase * 3.1;
      lidAssembly.position.y = THREE.MathUtils.damp(lidAssembly.position.y, targetLidY, 6.5, delta);
      lidAssembly.rotation.y = THREE.MathUtils.damp(
        lidAssembly.rotation.y,
        targetLidRotY,
        6.5,
        delta
      );

      // Bottle showcases MAXX front logo clearly during Act I-III, subtle athletic hover
      bottleGroup.rotation.y = -0.85 + p * 1.15 + Math.sin(elapsed * 1.1) * 0.05;
      bottleGroup.position.y = -0.92 + Math.sin(elapsed * 1.8) * 0.025 - divePhase * 0.35;

      // Blender ball spins visibly inside the smoked shell
      whiskGroup.rotation.y = elapsed * 4.4;
      whiskGroup.rotation.x = Math.sin(elapsed * 5.2) * 0.32;
      whiskGroup.position.y = 0.65 + Math.abs(Math.sin(elapsed * 3.8)) * 0.24;

      // Camera starts slightly further back, glides in for cap pop, then pushes through
      const camZ = 4.95 - openPhase * 0.65 - divePhase * 2.25;
      const camY = 1.05 + liftPhase * 0.62;
      camera.position.z = THREE.MathUtils.damp(camera.position.z, camZ, 5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, camY, 5, delta);
      camera.lookAt(0, 0.42 + liftPhase * 0.48, 0);

      crimsonRim.intensity = 15 + openPhase * 16 + liftPhase * 12;

      // Burst particles shoot from open bottle spout once lid starts lifting
      for (let i = 0; i < burstCount; i++) {
        const s = burstSeeds[i];
        const t = Math.max(0, p - 0.52) * 2.2;
        const rise = t * s.speed * 1.95;
        const spread = s.radius * (0.35 + t * 1.7);
        _vec3.set(
          Math.cos(s.angle + elapsed * 0.7) * spread,
          1.22 + rise - 0.85,
          Math.sin(s.angle + elapsed * 0.7) * spread
        );
        _euler.set(elapsed * s.spin, elapsed * s.spin * 0.7, 0);
        _quat.setFromEuler(_euler);
        const visScale = liftPhase > 0.04 ? s.scale * Math.min(1, liftPhase * 1.6) : 0.001;
        _scale.setScalar(visScale);
        _mat4.compose(_vec3, _quat, _scale);
        burstMesh.setMatrixAt(i, _mat4);
      }
      burstMesh.instanceMatrix.needsUpdate = true;
    };

    if (prefersReducedMotion) {
      progressRef.current = 0.65;
      updateFrame(0.5, 0.016);
      renderer.render(scene, camera);
    } else {
      const tick = () => {
        if (disposed) return;
        const delta = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.getElapsedTime();
        updateFrame(elapsed, delta);
        renderer.render(scene, camera);
        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      if (isSoftwareGl) {
        updateFrame(0.01, 0.016);
        renderer.render(scene, camera);
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [progressRef]);

  if (fallback) {
    return null;
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none"
    />
  );
};
