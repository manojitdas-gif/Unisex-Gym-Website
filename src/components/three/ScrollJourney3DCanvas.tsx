import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  resolveSectionAtmosphere,
  type MoteFlowMode,
  type SectionAtmospherePreset,
  type SectionDetailState,
} from '../../lib/sectionAtmosphere';

const _vec3 = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _scale = new THREE.Vector3();
const _rimTarget = new THREE.Color();
const _counterTarget = new THREE.Color();
const _fogTarget = new THREE.Color();
const _accentTarget = new THREE.Color();
const _skyTarget = new THREE.Color();
const _moteTintTarget = new THREE.Color();
const _gridTarget = new THREE.Color();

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

function createKnurlingBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#d4d4d4';
    ctx.lineWidth = 1.5;
    for (let i = -256; i < 512; i += 10) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 256, 256);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(i + 256, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 4);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createPlateLabelTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#141414';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#FF3038';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(256, 256, 210, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#C5C5C5';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(256, 256, 152, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

interface ScrollJourney3DCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  activeSection: string;
  sectionDetails: SectionDetailState;
}

/**
 * Full-page Start-to-End Scroll-Driven 3D Motion Graphics Stage.
 * Synchronizes 3D Olympic Barbell, Exploding Bumper Rings, Kettlebell, Hex Dumbbell,
 * Power Rack, Helix, and Crimson Podium Ring smoothly with scrollProgressRef (0.0 -> 1.0),
 * while dynamically shifting lighting palette, fog depth, tunnel speed, and particle motion
 * according to the active section and live interactive details.
 */
export const ScrollJourney3DCanvas: React.FC<ScrollJourney3DCanvasProps> = ({
  scrollProgressRef,
  activeSection,
  sectionDetails,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const presetRef = useRef<SectionAtmospherePreset>(
    resolveSectionAtmosphere(activeSection, sectionDetails)
  );
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    presetRef.current = resolveSectionAtmosphere(activeSection, sectionDetails);
  }, [activeSection, sectionDetails]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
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
    scene.fog = new THREE.FogExp2(0x090909, 0.042);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(prefersReducedMotion ? 0 : -1.5, prefersReducedMotion ? 0.3 : 1.1, prefersReducedMotion ? 8.2 : 10.6);

    const hemiLight = new THREE.HemisphereLight(0xd8e2f0, 0x121212, 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1e0, 2.2);
    keyLight.position.set(5, 7, 6);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xff3038, 18, 20, 1.8);
    rimLight.position.set(-4.2, 1.5, -2.5);
    scene.add(rimLight);

    const counterRim = new THREE.PointLight(0xc5c5c5, 9, 16, 1.8);
    counterRim.position.set(4.8, -1.8, 2.5);
    scene.add(counterRim);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const knurlBump = createKnurlingBumpTexture(maxAniso);
    const plateLabelTex = createPlateLabelTexture(maxAniso);

    const chromeSteelMat = new THREE.MeshPhysicalMaterial({
      color: 0xd0d4dc,
      metalness: 0.94,
      roughness: 0.16,
      anisotropy: 0.75,
      clearcoat: 0.4,
    });
    const knurledBarMat = new THREE.MeshStandardMaterial({
      color: 0xb6bbc4,
      metalness: 0.88,
      roughness: 0.42,
      bumpMap: knurlBump,
      bumpScale: 0.015,
    });
    const matteUrethaneMat = new THREE.MeshStandardMaterial({
      color: 0x151515,
      metalness: 0.12,
      roughness: 0.74,
      map: plateLabelTex,
    });
    const crimsonAnodizedMat = new THREE.MeshPhysicalMaterial({
      color: 0xff3038,
      metalness: 0.68,
      roughness: 0.24,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    });
    const darkHubMat = new THREE.MeshStandardMaterial({
      color: 0x26262a,
      metalness: 0.82,
      roughness: 0.3,
    });
    const tunnelAccentMat = new THREE.MeshPhysicalMaterial({
      color: 0xff3038,
      emissive: 0x3a0709,
      emissiveIntensity: 0.8,
      metalness: 0.72,
      roughness: 0.22,
      clearcoat: 0.9,
    });

    const disposables: Array<{ dispose: () => void }> = [
      envTex,
      knurlBump,
      plateLabelTex,
      chromeSteelMat,
      knurledBarMat,
      matteUrethaneMat,
      crimsonAnodizedMat,
      darkHubMat,
      tunnelAccentMat,
    ];

    // =========================================================================
    // CHAPTER 1 & FINALE: 10-Part Olympic Barbell with Exploding Scroll Plates
    // =========================================================================
    const barbellGroup = new THREE.Group();
    const shaftGeo = new THREE.CylinderGeometry(0.068, 0.068, 3.3, 28);
    shaftGeo.rotateZ(Math.PI / 2);
    const centerRingGeo = new THREE.CylinderGeometry(0.071, 0.071, 0.08, 28);
    centerRingGeo.rotateZ(Math.PI / 2);
    const sleeveGeo = new THREE.CylinderGeometry(0.115, 0.115, 1.05, 32);
    sleeveGeo.rotateZ(Math.PI / 2);
    const flangeGeo = new THREE.CylinderGeometry(0.165, 0.165, 0.09, 32);
    flangeGeo.rotateZ(Math.PI / 2);
    const largePlateGeo = new THREE.CylinderGeometry(1.12, 1.12, 0.22, 48);
    largePlateGeo.rotateZ(Math.PI / 2);
    const medPlateGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.16, 48);
    medPlateGeo.rotateZ(Math.PI / 2);
    const hubRingGeo = new THREE.TorusGeometry(0.42, 0.035, 16, 40);
    hubRingGeo.rotateY(Math.PI / 2);
    const collarGeo = new THREE.CylinderGeometry(0.175, 0.175, 0.14, 24);
    collarGeo.rotateZ(Math.PI / 2);
    const stripeRingGeo = new THREE.TorusGeometry(1.12, 0.018, 12, 48);
    stripeRingGeo.rotateY(Math.PI / 2);

    disposables.push(
      shaftGeo,
      centerRingGeo,
      sleeveGeo,
      flangeGeo,
      largePlateGeo,
      medPlateGeo,
      hubRingGeo,
      collarGeo,
      stripeRingGeo
    );

    barbellGroup.add(new THREE.Mesh(shaftGeo, knurledBarMat));
    barbellGroup.add(new THREE.Mesh(centerRingGeo, crimsonAnodizedMat));

    const sideAssemblies: Array<{
      side: -1 | 1;
      innerPlate: THREE.Mesh;
      innerStripe: THREE.Mesh;
      innerHub: THREE.Mesh;
      outerPlate: THREE.Mesh;
      collar: THREE.Mesh;
    }> = [];

    ([-1, 1] as const).forEach((side) => {
      const sleeve = new THREE.Mesh(sleeveGeo, chromeSteelMat);
      sleeve.position.x = side * 2.15;
      barbellGroup.add(sleeve);

      const flange = new THREE.Mesh(flangeGeo, darkHubMat);
      flange.position.x = side * 1.67;
      barbellGroup.add(flange);

      const innerPlate = new THREE.Mesh(largePlateGeo, matteUrethaneMat);
      innerPlate.position.x = side * 1.86;
      barbellGroup.add(innerPlate);

      const innerStripe = new THREE.Mesh(stripeRingGeo, crimsonAnodizedMat);
      innerStripe.position.x = side * 1.86;
      barbellGroup.add(innerStripe);

      const innerHub = new THREE.Mesh(hubRingGeo, chromeSteelMat);
      innerHub.position.x = side * 1.97;
      barbellGroup.add(innerHub);

      const outerPlate = new THREE.Mesh(medPlateGeo, matteUrethaneMat);
      outerPlate.position.x = side * 2.1;
      barbellGroup.add(outerPlate);

      const collar = new THREE.Mesh(collarGeo, crimsonAnodizedMat);
      collar.position.x = side * 2.3;
      barbellGroup.add(collar);

      sideAssemblies.push({
        side,
        innerPlate,
        innerStripe,
        innerHub,
        outerPlate,
        collar,
      });
    });
    scene.add(barbellGroup);

    // =========================================================================
    // CHAPTER 2 (Mid-Scroll): Composite Competition Kettlebell & Orbital Rings
    // =========================================================================
    const kettleOrbitGroup = new THREE.Group();
    const kbLathePts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.45, 0.0),
      new THREE.Vector2(0.68, 0.25),
      new THREE.Vector2(0.72, 0.65),
      new THREE.Vector2(0.58, 0.96),
      new THREE.Vector2(0.24, 1.12),
      new THREE.Vector2(0.0, 1.12),
    ];
    const kbBodyGeo = new THREE.LatheGeometry(kbLathePts, 36);
    const kbHandleGeo = new THREE.TorusGeometry(0.32, 0.072, 16, 36, Math.PI * 1.15);
    const kbBandGeo = new THREE.TorusGeometry(0.725, 0.025, 12, 42);
    kbBandGeo.rotateX(Math.PI / 2);
    const gyroRingGeo = new THREE.TorusGeometry(1.42, 0.022, 12, 64);

    disposables.push(kbBodyGeo, kbHandleGeo, kbBandGeo, gyroRingGeo);

    const kbCore = new THREE.Group();
    kbCore.position.y = -0.55;
    kbCore.add(new THREE.Mesh(kbBodyGeo, darkHubMat));
    const kbHandle = new THREE.Mesh(kbHandleGeo, chromeSteelMat);
    kbHandle.position.y = 1.08;
    kbHandle.rotation.z = -Math.PI * 0.075;
    kbCore.add(kbHandle);
    const kbBand = new THREE.Mesh(kbBandGeo, crimsonAnodizedMat);
    kbBand.position.y = 0.56;
    kbCore.add(kbBand);
    kettleOrbitGroup.add(kbCore);

    const gyro1 = new THREE.Mesh(gyroRingGeo, crimsonAnodizedMat);
    gyro1.rotation.x = 0.7;
    kettleOrbitGroup.add(gyro1);
    const gyro2 = new THREE.Mesh(gyroRingGeo, chromeSteelMat);
    gyro2.rotation.y = 0.9;
    kettleOrbitGroup.add(gyro2);

    kettleOrbitGroup.position.set(-2.5, 0, -1.5);
    kettleOrbitGroup.scale.setScalar(0.001);
    scene.add(kettleOrbitGroup);

    // =========================================================================
    // CHAPTER 3 (Lower-Scroll): Kinetic Hex Dumbbell + Championship Disc Ring
    // =========================================================================
    const hexDumbbellGroup = new THREE.Group();
    const dbGripGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.95, 24);
    dbGripGeo.rotateZ(Math.PI / 2);
    const hexHeadGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.36, 6);
    hexHeadGeo.rotateZ(Math.PI / 2);
    const hexTrimGeo = new THREE.CylinderGeometry(0.47, 0.47, 0.06, 6);
    hexTrimGeo.rotateZ(Math.PI / 2);
    disposables.push(dbGripGeo, hexHeadGeo, hexTrimGeo);

    hexDumbbellGroup.add(new THREE.Mesh(dbGripGeo, knurledBarMat));
    ([-1, 1] as const).forEach((s) => {
      const head = new THREE.Mesh(hexHeadGeo, matteUrethaneMat);
      head.position.x = s * 0.55;
      hexDumbbellGroup.add(head);
      const trim = new THREE.Mesh(hexTrimGeo, crimsonAnodizedMat);
      trim.position.x = s * 0.38;
      hexDumbbellGroup.add(trim);
    });
    hexDumbbellGroup.position.set(2.4, 0, -1.5);
    hexDumbbellGroup.scale.setScalar(0.001);
    scene.add(hexDumbbellGroup);

    // =========================================================================
    // CHAPTER 4 (0.34 -> 0.68, Right Flank): 3D Power Rack Gate Silhouette
    // =========================================================================
    const powerRackGroup = new THREE.Group();
    const rackPostGeo = new THREE.BoxGeometry(0.11, 2.35, 0.11);
    const rackCrossGeo = new THREE.BoxGeometry(1.55, 0.09, 0.09);
    const rackSpotterGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.95, 16);
    rackSpotterGeo.rotateX(Math.PI / 2);
    const rackBarGeo = new THREE.CylinderGeometry(0.036, 0.036, 2.05, 18);
    rackBarGeo.rotateZ(Math.PI / 2);
    disposables.push(rackPostGeo, rackCrossGeo, rackSpotterGeo, rackBarGeo);

    ([-0.72, 0.72] as const).forEach((px) => {
      ([-0.42, 0.42] as const).forEach((pz) => {
        const post = new THREE.Mesh(rackPostGeo, darkHubMat);
        post.position.set(px, 0, pz);
        powerRackGroup.add(post);
      });
      const spotter = new THREE.Mesh(rackSpotterGeo, crimsonAnodizedMat);
      spotter.position.set(px, -0.38, 0);
      powerRackGroup.add(spotter);
    });
    const rackTopFront = new THREE.Mesh(rackCrossGeo, crimsonAnodizedMat);
    rackTopFront.position.set(0, 1.14, 0.42);
    powerRackGroup.add(rackTopFront);
    const rackTopBack = new THREE.Mesh(rackCrossGeo, chromeSteelMat);
    rackTopBack.position.set(0, 1.14, -0.42);
    powerRackGroup.add(rackTopBack);
    const rackPullup = new THREE.Mesh(rackBarGeo, knurledBarMat);
    rackPullup.position.set(0, 0.25, 0.42);
    powerRackGroup.add(rackPullup);

    powerRackGroup.position.set(3.2, 0, -1.6);
    powerRackGroup.scale.setScalar(0.001);
    scene.add(powerRackGroup);

    // =========================================================================
    // CHAPTER 5 (0.66 -> 0.94, Right Flank): Kinetic Energy Helix Rings
    // =========================================================================
    const helixGroup = new THREE.Group();
    const helixOuterGeo = new THREE.TorusGeometry(1.15, 0.036, 14, 56);
    const helixInnerGeo = new THREE.TorusGeometry(0.78, 0.026, 12, 48);
    const helixCoreGeo = new THREE.OctahedronGeometry(0.28, 1);
    disposables.push(helixOuterGeo, helixInnerGeo, helixCoreGeo);

    const helixOuterMesh = new THREE.Mesh(helixOuterGeo, crimsonAnodizedMat);
    helixOuterMesh.rotation.x = 0.65;
    helixGroup.add(helixOuterMesh);

    const helixInnerMesh = new THREE.Mesh(helixInnerGeo, chromeSteelMat);
    helixInnerMesh.rotation.y = 0.85;
    helixGroup.add(helixInnerMesh);

    const helixCoreMesh = new THREE.Mesh(helixCoreGeo, crimsonAnodizedMat);
    helixGroup.add(helixCoreMesh);

    helixGroup.position.set(3.2, 0, -1.5);
    helixGroup.scale.setScalar(0.001);
    scene.add(helixGroup);

    // =========================================================================
    // FINALE LANDMARK (0.82 -> 1.00): Championship Podium Halo Ring
    // =========================================================================
    const finaleHaloGroup = new THREE.Group();
    const finaleRingGeo = new THREE.TorusGeometry(2.35, 0.045, 16, 72);
    const finaleSubRingGeo = new THREE.TorusGeometry(2.05, 0.02, 12, 64);
    disposables.push(finaleRingGeo, finaleSubRingGeo);
    const finaleOuter = new THREE.Mesh(finaleRingGeo, crimsonAnodizedMat);
    const finaleInner = new THREE.Mesh(finaleSubRingGeo, chromeSteelMat);
    finaleHaloGroup.add(finaleOuter, finaleInner);
    finaleHaloGroup.position.set(0, 0.2, -1.35);
    finaleHaloGroup.scale.setScalar(0.001);
    scene.add(finaleHaloGroup);

    // =========================================================================
    // GEOSPATIAL RADAR ORBITAL BEACON (Active on Location, Stay Fit & 3D Studio)
    // =========================================================================
    const radarGroup = new THREE.Group();
    const radarOuterGeo = new THREE.TorusGeometry(2.65, 0.025, 10, 72);
    radarOuterGeo.rotateX(Math.PI / 2);
    const radarMidGeo = new THREE.TorusGeometry(1.85, 0.02, 10, 64);
    radarMidGeo.rotateX(Math.PI / 2);
    const radarSpokeGeo = new THREE.BoxGeometry(0.03, 0.02, 2.65);
    const radarMat = new THREE.MeshBasicMaterial({
      color: 0x14b8a6,
      transparent: true,
      opacity: 0.72,
    });
    disposables.push(radarOuterGeo, radarMidGeo, radarSpokeGeo, radarMat);

    radarGroup.add(new THREE.Mesh(radarOuterGeo, radarMat));
    radarGroup.add(new THREE.Mesh(radarMidGeo, radarMat));
    const radarSpoke = new THREE.Mesh(radarSpokeGeo, radarMat);
    radarSpoke.position.z = 1.32;
    const radarScannerPivot = new THREE.Group();
    radarScannerPivot.add(radarSpoke);
    radarGroup.add(radarScannerPivot);
    radarGroup.position.set(0, -1.35, -1.6);
    radarGroup.rotation.x = 0.28;
    radarGroup.scale.setScalar(0.001);
    scene.add(radarGroup);

    // =========================================================================
    // ARENA FLOOR PERSPECTIVE GRID & LANE RAILS (Framing forward 3D depth)
    // =========================================================================
    const floorGrid = new THREE.GridHelper(36, 36, 0xffffff, 0xffffff);
    floorGrid.position.set(0, -2.36, -12);
    const floorGridMat = floorGrid.material as THREE.LineBasicMaterial;
    floorGridMat.transparent = true;
    floorGridMat.opacity = 0;
    floorGridMat.depthWrite = false;
    scene.add(floorGrid);
    disposables.push(floorGrid.geometry, floorGridMat);

    const laneRailGeo = new THREE.BoxGeometry(0.05, 0.04, 42);
    disposables.push(laneRailGeo);
    ([-3.8, 3.8] as const).forEach((lx) => {
      const rail = new THREE.Mesh(laneRailGeo, tunnelAccentMat);
      rail.position.set(lx, -2.35, -14);
      scene.add(rail);
    });

    // =========================================================================
    // FULL-JOURNEY FORWARD TUNNEL: 8 Kinetic Octagonal Steel & Accent Gates
    // =========================================================================
    const gateCount = 8;
    const gateGroup = new THREE.Group();
    const gateFrameGeo = new THREE.TorusGeometry(4.4, 0.045, 8, 8);
    const gateTrimGeo = new THREE.TorusGeometry(4.26, 0.018, 6, 8);
    disposables.push(gateFrameGeo, gateTrimGeo);

    const gates: Array<{ group: THREE.Group; baseZ: number; rotOffset: number }> = [];
    for (let i = 0; i < gateCount; i++) {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(gateFrameGeo, darkHubMat));
      g.add(new THREE.Mesh(gateTrimGeo, tunnelAccentMat));
      const baseZ = -i * 4.5;
      g.position.z = baseZ;
      g.rotation.z = Math.PI / 8 + i * 0.14;
      gateGroup.add(g);
      gates.push({ group: g, baseZ, rotOffset: i * 0.14 });
    }
    scene.add(gateGroup);

    // =========================================================================
    // AMBIENT SCROLL-VELOCITY PARTICLES (72 InstancedMesh embers)
    // =========================================================================
    const particleCount = 72;
    const moteGeo = new THREE.OctahedronGeometry(0.036, 0);
    const moteMat = new THREE.MeshStandardMaterial({
      color: 0xc5c5c5,
      metalness: 0.72,
      roughness: 0.28,
    });
    const motes = new THREE.InstancedMesh(moteGeo, moteMat, particleCount);
    motes.frustumCulled = false;

    const moteSeeds = Array.from({ length: particleCount }, (_, i) => ({
      x: Math.sin(i * 12.9898) * 6.5,
      y: Math.cos(i * 78.233) * 4.0,
      z: ((i % 7) - 3) * 1.4 - 1.2,
      speed: 0.25 + (i % 5) * 0.11,
      scale: 0.55 + (i % 4) * 0.26,
    }));
    const moteRed = new THREE.Color(0xff3038);
    const moteSilver = new THREE.Color(0xc5c5c5);
    for (let i = 0; i < particleCount; i++) {
      motes.setColorAt(i, i % 4 === 0 ? moteRed : moteSilver);
    }
    if (motes.instanceColor) motes.instanceColor.needsUpdate = true;
    motes.computeBoundingSphere();
    scene.add(motes);
    disposables.push(moteGeo, moteMat);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handlePointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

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

    const updateMotes = (
      elapsed: number,
      scrollVal: number,
      flowMode: MoteFlowMode = 'drift',
      speedMult = 1.0
    ) => {
      const flowT = elapsed * speedMult;
      for (let i = 0; i < particleCount; i++) {
        const s = moteSeeds[i];
        let mx = s.x;
        let my = s.y;
        let mz = s.z;

        if (flowMode === 'diagonal-sprint') {
          const spanX = 13;
          const spanY = 8;
          mx = ((((s.x + flowT * 1.45 * s.speed) % spanX) + spanX) % spanX) - spanX * 0.5;
          my = ((((s.y + scrollVal * 10 - flowT * 0.9 * s.speed) % spanY) + spanY) % spanY) - spanY * 0.5;
        } else if (flowMode === 'ascend') {
          const spanY = 8.4;
          mx = s.x + Math.sin(flowT * 0.65 * s.speed + i) * 0.32;
          my = ((((s.y + flowT * 1.15 * s.speed + scrollVal * 10) % spanY) + spanY) % spanY) - spanY * 0.5;
        } else if (flowMode === 'vortex') {
          const angle = flowT * 0.48 * s.speed + i * 0.55;
          const radius = 2.4 + (i % 5) * 0.85;
          mx = Math.cos(angle) * radius;
          my = Math.sin(angle * 0.9) * (1.8 + (i % 3) * 0.6);
          mz = s.z + Math.sin(angle) * 0.9;
        } else if (flowMode === 'radar-orbit') {
          const orbitAngle = flowT * 0.34 * s.speed + i * 0.42;
          const orbitRadius = 3.1 + (i % 4) * 0.75;
          mx = Math.cos(orbitAngle) * orbitRadius;
          my = s.y * 0.65 + Math.sin(flowT * 0.4 + i) * 0.25;
          mz = Math.sin(orbitAngle) * 1.6 - 1.5;
        } else {
          const wrappedY = ((((s.y + scrollVal * 10) % 8) + 8) % 8) - 4;
          mx = s.x + Math.sin(flowT * 0.45 * s.speed + i) * 0.4;
          my = wrappedY + Math.cos(flowT * 0.6 * s.speed + i * 0.7) * 0.35;
        }

        _vec3.set(mx, my, mz);
        _euler.set(flowT * s.speed + scrollVal * 6, flowT * 0.7 * s.speed, 0);
        _quat.setFromEuler(_euler);
        _scale.setScalar(s.scale);
        _mat4.compose(_vec3, _quat, _scale);
        motes.setMatrixAt(i, _mat4);
      }
      motes.instanceMatrix.needsUpdate = true;
    };

    let prevScrollVal = scrollProgressRef.current;
    let scrollVelSmooth = 0;
    let ambientTunnelDrift = 0;
    let ambientGateSpin = 0;
    let smoothMotePhase = 0;

    if (prefersReducedMotion) {
      barbellGroup.position.set(1.55, -0.1, 0);
      barbellGroup.rotation.set(0.16, -0.45, -0.12);
      updateMotes(0, 0);
      renderer.render(scene, camera);
    } else {
      const tick = () => {
        if (disposed) return;
        const delta = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.getElapsedTime();
        const s = scrollProgressRef.current; // 0.0 (Start) -> 1.0 (End)
        const rawVel = Math.min(Math.abs(s - prevScrollVal) / Math.max(delta, 0.008), 4.0);
        prevScrollVal = s;
        scrollVelSmooth = THREE.MathUtils.damp(scrollVelSmooth, rawVel, 6.5, delta);
        const isMobile = window.innerWidth < 1024;
        const preset = presetRef.current;

        // Smoothly damp S-curve camera banking & section-specific camera framing
        const curveX = Math.sin(s * Math.PI * 2) * 0.65;
        const camX = curveX + preset.camOffsetX + pointerRef.current.x * 0.24;
        const camY =
          0.28 + preset.camOffsetY + Math.cos(s * Math.PI * 2) * 0.14 + pointerRef.current.y * 0.14;
        const camZ = 8.1 + Math.sin(s * Math.PI) * 1.15 - Math.min(scrollVelSmooth * 0.22, 0.55);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, camX, 3.2, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, camY, 3.2, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, camZ, 3.0, delta);

        const targetFov = 38 + preset.camFovDelta + Math.min(scrollVelSmooth * 1.4, 3.8);
        const nextFov = THREE.MathUtils.damp(camera.fov, targetFov, 4.5, delta);
        if (Math.abs(nextFov - camera.fov) > 0.02) {
          camera.fov = nextFov;
          camera.updateProjectionMatrix();
        }
        camera.lookAt(curveX * 0.25 + preset.camOffsetX * 0.3, preset.camOffsetY * 0.25, 0);
        camera.rotation.z += -curveX * 0.045;

        // 1. Olympic Barbell choreography across scroll + section rig weights:
        const rig = preset.featuredRig;
        const heroWeight = 1 - THREE.MathUtils.smoothstep(s, 0.08, 0.24);
        const finaleWeight = THREE.MathUtils.smoothstep(s, 0.78, 0.96);
        const midWeight = Math.max(0, 1 - heroWeight - finaleWeight);

        const barbellFeatured =
          rig === 'hero-barbell' || rig === 'finale-convergence'
            ? 1.05
            : rig === 'exploded-plates'
              ? 0.96
              : 0.58;

        const barbellTargetX = isMobile
          ? 0
          : rig === 'finale-convergence'
            ? 0
            : rig === 'exploded-plates'
              ? 2.25
              : heroWeight * 1.55 + midWeight * 3.05 + finaleWeight * 0.0;
        const barbellTargetY =
          heroWeight * -0.08 + midWeight * 0.45 + finaleWeight * 0.2 + Math.sin(elapsed * 0.95) * 0.09;
        const barbellTargetScale = isMobile
          ? 0.56 * barbellFeatured
          : (heroWeight * 1.04 + midWeight * 0.66 + finaleWeight * 0.92) *
            (rig === 'hero-barbell' || rig === 'finale-convergence' ? 1.05 : 0.88);

        const explodeTarget =
          rig === 'exploded-plates'
            ? 1.05
            : THREE.MathUtils.smoothstep(s, 0.12, 0.32) * (1 - THREE.MathUtils.smoothstep(s, 0.74, 0.9));

        sideAssemblies.forEach((asm) => {
          asm.innerPlate.position.x = asm.side * (1.86 + explodeTarget * 0.34);
          asm.innerStripe.position.x = asm.side * (1.86 + explodeTarget * 0.34);
          asm.innerHub.position.x = asm.side * (1.97 + explodeTarget * 0.52);
          asm.outerPlate.position.x = asm.side * (2.1 + explodeTarget * 0.76);
          asm.collar.position.x = asm.side * (2.3 + explodeTarget * 0.96);
        });

        barbellGroup.position.x = THREE.MathUtils.damp(barbellGroup.position.x, barbellTargetX, 4.2, delta);
        barbellGroup.position.y = THREE.MathUtils.damp(barbellGroup.position.y, barbellTargetY, 4.2, delta);
        const nextBarScale = THREE.MathUtils.damp(barbellGroup.scale.x, barbellTargetScale, 4.2, delta);
        barbellGroup.scale.setScalar(nextBarScale);

        barbellGroup.rotation.y = THREE.MathUtils.damp(
          barbellGroup.rotation.y,
          -0.45 + pointerRef.current.x * 0.24 + elapsed * 0.14 + s * Math.PI * 2.2,
          4.0,
          delta
        );
        barbellGroup.rotation.x = THREE.MathUtils.damp(
          barbellGroup.rotation.x,
          0.16 + pointerRef.current.y * 0.14 + Math.sin(s * Math.PI * 2) * 0.4,
          4.0,
          delta
        );
        barbellGroup.rotation.z = THREE.MathUtils.damp(
          barbellGroup.rotation.z,
          -0.12 + s * 0.75,
          4.0,
          delta
        );

        // 2. Kettlebell & Gyro Rings choreography (active mid-scroll OR featured on why/trainers)
        const kbScrollPresence =
          THREE.MathUtils.smoothstep(s, 0.14, 0.28) * (1 - THREE.MathUtils.smoothstep(s, 0.58, 0.74));
        const kbRigPresence =
          rig === 'precision-kettlebell' ? 1.05 : rig === 'studio-halo' ? 0.88 : 0;
        const kbPresence = Math.max(kbScrollPresence, kbRigPresence);
        const kbScale = THREE.MathUtils.damp(
          kettleOrbitGroup.scale.x,
          kbPresence > 0.02 ? (isMobile ? 0.52 : 0.88) * kbPresence : 0.001,
          5,
          delta
        );
        kettleOrbitGroup.scale.setScalar(kbScale);
        kettleOrbitGroup.position.x = THREE.MathUtils.damp(
          kettleOrbitGroup.position.x,
          isMobile ? -1.05 : rig === 'precision-kettlebell' ? -2.2 : -2.55,
          4,
          delta
        );
        kettleOrbitGroup.position.y = Math.sin(elapsed * 1.1) * 0.14 + (s - 0.4) * 0.8;
        kettleOrbitGroup.rotation.y = elapsed * 0.4 + s * 8;
        gyro1.rotation.z = elapsed * 0.85 + s * 5 + scrollVelSmooth * 0.45;
        gyro2.rotation.x = -elapsed * 0.75 + s * 4;

        // 3. Hex Dumbbell choreography (active lower-scroll OR featured on plans/goals)
        const dbScrollPresence =
          THREE.MathUtils.smoothstep(s, 0.42, 0.56) * (1 - THREE.MathUtils.smoothstep(s, 0.82, 0.94));
        const dbRigPresence =
          rig === 'iron-dumbbell' ? 1.08 : rig === 'goal-reactor' ? 0.92 : 0;
        const dbPresence = Math.max(dbScrollPresence, dbRigPresence);
        const dbScale = THREE.MathUtils.damp(
          hexDumbbellGroup.scale.x,
          dbPresence > 0.02 ? (isMobile ? 0.55 : 0.98) * dbPresence : 0.001,
          5,
          delta
        );
        hexDumbbellGroup.scale.setScalar(dbScale);
        hexDumbbellGroup.position.x = THREE.MathUtils.damp(
          hexDumbbellGroup.position.x,
          isMobile ? 1.05 : rig === 'iron-dumbbell' ? -2.25 : -2.55,
          4,
          delta
        );
        hexDumbbellGroup.position.y = Math.cos(elapsed * 1.0) * 0.16;
        hexDumbbellGroup.rotation.y = elapsed * 0.5 + s * 9;
        hexDumbbellGroup.rotation.z = 0.4 + Math.sin(s * 6) * 0.35;

        // 4. Power Rack Gate Silhouette (Right Flank: facility & programs)
        const rackScrollPresence =
          THREE.MathUtils.smoothstep(s, 0.28, 0.42) * (1 - THREE.MathUtils.smoothstep(s, 0.6, 0.72));
        const rackRigPresence =
          rig === 'power-rack' ? 1.06 : rig === 'sprint-tunnel' ? 0.85 : 0;
        const rackPresence = Math.max(rackScrollPresence, rackRigPresence);
        const rackScale = THREE.MathUtils.damp(
          powerRackGroup.scale.x,
          rackPresence > 0.02 ? (isMobile ? 0.44 : 0.86) * rackPresence : 0.001,
          5,
          delta
        );
        powerRackGroup.scale.setScalar(rackScale);
        powerRackGroup.position.x = THREE.MathUtils.damp(
          powerRackGroup.position.x,
          isMobile ? 1.1 : rig === 'power-rack' ? 2.35 : 2.65,
          4,
          delta
        );
        powerRackGroup.position.y = Math.sin(elapsed * 0.85) * 0.12 - (s - 0.5) * 0.6;
        powerRackGroup.rotation.y = -0.35 + Math.sin(elapsed * 0.35) * 0.25 + s * 4.5;

        // 5. Kinetic Energy Helix Rings (goals, community, reviews)
        const helixScrollPresence =
          THREE.MathUtils.smoothstep(s, 0.62, 0.74) * (1 - THREE.MathUtils.smoothstep(s, 0.88, 0.97));
        const helixRigPresence =
          rig === 'community-helix'
            ? 1.06
            : rig === 'goal-reactor' || rig === 'gold-trophy'
              ? 0.94
              : 0;
        const helixPresence = Math.max(helixScrollPresence, helixRigPresence);
        const helixScale = THREE.MathUtils.damp(
          helixGroup.scale.x,
          helixPresence > 0.02 ? (isMobile ? 0.48 : 0.9) * helixPresence : 0.001,
          5,
          delta
        );
        helixGroup.scale.setScalar(helixScale);
        helixGroup.position.x = THREE.MathUtils.damp(
          helixGroup.position.x,
          isMobile ? -1.1 : 2.45 - finaleWeight * 1.15,
          4,
          delta
        );
        helixGroup.position.y = Math.cos(elapsed * 0.95) * 0.14;
        helixOuterMesh.rotation.z = elapsed * 0.75 + s * 6 + scrollVelSmooth * 0.5;
        helixInnerMesh.rotation.z = -elapsed * 0.95 - s * 5;
        helixCoreMesh.rotation.y = elapsed * 1.2 + s * 8;

        // 6. Championship Halo Ring (Trainers Studio, Reviews Trophy, Visit Portal, Finale CTA)
        const haloRigPresence =
          rig === 'finale-convergence'
            ? 1.08
            : rig === 'portal-gate'
              ? 0.92
              : rig === 'gold-trophy'
                ? 0.82
                : rig === 'studio-halo'
                  ? 0.72
                  : 0;
        const haloPresence = Math.max(finaleWeight, haloRigPresence);
        const haloScale = THREE.MathUtils.damp(
          finaleHaloGroup.scale.x,
          haloPresence > 0.02 ? (isMobile ? 0.65 : 1.05) * haloPresence : 0.001,
          4.5,
          delta
        );
        finaleHaloGroup.scale.setScalar(haloScale);
        finaleHaloGroup.rotation.z = elapsed * 0.22;
        finaleInner.rotation.x = Math.sin(elapsed * 0.5) * 0.25;

        // 7. Geospatial Radar Beacon (Location, Stay Fit, 3D Studio)
        const radarTarget = rig === 'geo-beacon' || preset.showRadarRings ? (isMobile ? 0.68 : 1.0) : 0.001;
        const radarScale = THREE.MathUtils.damp(radarGroup.scale.x, radarTarget, 4.5, delta);
        radarGroup.scale.setScalar(radarScale);
        radarScannerPivot.rotation.y = elapsed * 1.15;

        // 8. Smoothly morph scene lighting, sky, motes, floor grid, radar tint, and fog
        const colorLerp = 1 - Math.exp(-3.6 * delta);
        _rimTarget.set(preset.rimHex);
        _counterTarget.set(preset.counterHex);
        _fogTarget.set(preset.fogHex);
        _accentTarget.set(preset.rimHex);
        _skyTarget.set(preset.skyHex);
        _moteTintTarget.set(preset.moteTintHex);
        _gridTarget.set(preset.counterHex);

        hemiLight.color.lerp(_skyTarget, colorLerp);
        rimLight.color.lerp(_rimTarget, colorLerp);
        counterRim.color.lerp(_counterTarget, colorLerp);
        tunnelAccentMat.color.lerp(_accentTarget, colorLerp);
        tunnelAccentMat.emissive.lerp(_accentTarget, colorLerp * 0.55);
        tunnelAccentMat.emissiveIntensity = THREE.MathUtils.damp(
          tunnelAccentMat.emissiveIntensity,
          0.35 + (preset.rimIntensity - 18) * 0.035,
          3.2,
          delta
        );
        moteMat.color.lerp(_moteTintTarget, colorLerp);
        radarMat.color.lerp(_accentTarget, colorLerp);

        floorGridMat.color.lerp(_gridTarget, colorLerp);
        floorGridMat.opacity = THREE.MathUtils.damp(
          floorGridMat.opacity,
          preset.showFloorGrid ? 0.34 : 0.0,
          4.0,
          delta
        );

        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.lerp(_fogTarget, colorLerp);
          scene.fog.density = THREE.MathUtils.damp(scene.fog.density, preset.fogDensity, 3.0, delta);
        }

        rimLight.position.x = -4.2 + Math.sin(elapsed * 0.8 + s * 4) * 1.2;
        rimLight.intensity = THREE.MathUtils.damp(
          rimLight.intensity,
          preset.rimIntensity + Math.sin(elapsed * 1.6) * 3 + finaleWeight * 8 + scrollVelSmooth * 4,
          4.0,
          delta
        );
        counterRim.intensity = THREE.MathUtils.damp(
          counterRim.intensity,
          preset.counterIntensity + Math.cos(elapsed * 1.2) * 1.6,
          4.0,
          delta
        );

        // Forward-journey kinetic gate tunnel & floor grid synchronized with scroller + section tempo
        ambientTunnelDrift += delta * preset.tunnelSpeed * 1.45;
        ambientGateSpin += delta * preset.gateSpin * 0.14;
        const tunnelTravel = s * 36 + ambientTunnelDrift;
        const span = gateCount * 4.5;
        gates.forEach((g) => {
          const z = ((((g.baseZ + tunnelTravel) % span) + span) % span) - span + 6.5;
          g.group.position.z = z;
          g.group.rotation.z =
            Math.PI / 8 + g.rotOffset + s * 1.1 + ambientGateSpin + scrollVelSmooth * 0.08;
        });
        floorGrid.position.z = -12 + (tunnelTravel % 1);

        smoothMotePhase += delta * preset.moteSpeedMult;
        updateMotes(smoothMotePhase + scrollVelSmooth * 0.35, s, preset.moteFlow, 1.0);

        renderer.render(scene, camera);
        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      if (isSoftwareGl) {
        updateMotes(0, 0);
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
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  if (webglUnavailable) {
    return null;
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[5] opacity-90"
    />
  );
};
