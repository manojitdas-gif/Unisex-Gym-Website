import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Pause, Play, RotateCcw, Trophy, Volume2, VolumeX, X } from 'lucide-react';

type GamePhase = 'title' | 'playing' | 'paused' | 'victory' | 'gameover';

interface MaxxLiftGameModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const WEIGHT_CLASSES = [
  { round: 1, weightKg: 60, platesPerSide: 1, speed: 1.05, sweetWidth: 0.24, label: 'Warmup Bar' },
  { round: 2, weightKg: 100, platesPerSide: 2, speed: 1.32, sweetWidth: 0.2, label: 'Club Standard' },
  { round: 3, weightKg: 140, platesPerSide: 3, speed: 1.62, sweetWidth: 0.17, label: 'Heavy Iron' },
  { round: 4, weightKg: 180, platesPerSide: 4, speed: 1.95, sweetWidth: 0.14, label: 'Arena Contender' },
  { round: 5, weightKg: 220, platesPerSide: 5, speed: 2.25, sweetWidth: 0.11, label: 'Championship PR' },
];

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

function createPlatformTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Matte rubber wings + dark oak center lifting strip
    ctx.fillStyle = '#121215';
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = '#251d17';
    ctx.fillRect(156, 36, 200, 440);

    // Oak grain lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 2;
    for (let x = 168; x < 350; x += 18) {
      ctx.beginPath();
      ctx.moveTo(x, 36);
      ctx.lineTo(x, 476);
      ctx.stroke();
    }

    // Crimson border & center stance marks
    ctx.strokeStyle = '#FF3038';
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, 476, 476);

    ctx.fillStyle = '#FF3038';
    ctx.fillRect(253, 220, 6, 72);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

class ArenaAudioSynth {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureCtx(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtor) {
        this.ctx = new AudioCtor();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  playLift(quality: 'perfect' | 'good' | 'miss') {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (quality === 'miss') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(115, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.24);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.27);
      return;
    }

    // Heavy iron thud + energetic harmonic burst
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(quality === 'perfect' ? 140 : 110, now);
    sub.frequency.exponentialRampToValueAtTime(42, now + 0.22);
    subGain.gain.setValueAtTime(quality === 'perfect' ? 0.26 : 0.16, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.25);

    if (quality === 'perfect') {
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const chime = ctx.createOscillator();
        const cg = ctx.createGain();
        chime.type = 'sine';
        chime.frequency.setValueAtTime(freq, now + idx * 0.035);
        cg.gain.setValueAtTime(0.08, now + idx * 0.035);
        cg.gain.exponentialRampToValueAtTime(0.001, now + 0.35 + idx * 0.035);
        chime.connect(cg);
        cg.connect(ctx.destination);
        chime.start(now + idx * 0.035);
        chime.stop(now + 0.4);
      });
    }
  }

  playRoundUp() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [392, 523.25, 659.25, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      gain.gain.setValueAtTime(0.09, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.34);
    });
  }
}

export const MaxxLiftGameModal: React.FC<MaxxLiftGameModalProps> = ({ isOpen, onClose }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const needleRef = useRef<HTMLDivElement>(null);
  const synthRef = useRef<ArenaAudioSynth | null>(null);

  const [phase, setPhase] = useState<GamePhase>('title');
  const [muted, setMuted] = useState(false);
  const [hud, setHud] = useState({
    score: 0,
    bestScore: 0,
    round: 1,
    weightKg: 60,
    roundLabel: 'Warmup Bar',
    repsInRound: 0,
    combo: 0,
    gripLives: 3,
    sweetCenter: 0.5,
    sweetWidth: 0.24,
    callout: '',
  });

  const simRef = useRef({
    phase: 'title' as GamePhase,
    score: 0,
    bestScore: 0,
    round: 1,
    repsInRound: 0,
    combo: 0,
    gripLives: 3,
    cursorPos: 0.15,
    cursorDir: 1,
    sweetCenter: 0.5,
    sweetWidth: 0.24,
    speed: 1.05,
    platesPerSide: 1,
    barHeight: 0,
    barTargetHeight: 0,
    barFlex: 0,
    hitstopTimer: 0,
    shakeIntensity: 0,
    sparkTimer: 0,
    calloutTimeout: 0,
    endlessMode: false,
  });

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem('maxx_lift_best') || '0');
      if (!Number.isNaN(saved) && saved > 0) {
        simRef.current.bestScore = saved;
        setHud((prev) => ({ ...prev, bestScore: saved }));
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const syncHudFromSim = useCallback((callout = '') => {
    const s = simRef.current;
    const cls = WEIGHT_CLASSES[Math.min(s.round - 1, WEIGHT_CLASSES.length - 1)];
    const extraKg = s.round > WEIGHT_CLASSES.length ? (s.round - WEIGHT_CLASSES.length) * 20 : 0;
    const weightKg = cls.weightKg + extraKg;
    if (s.score > s.bestScore) {
      s.bestScore = s.score;
      try {
        localStorage.setItem('maxx_lift_best', String(s.bestScore));
      } catch {
        // ignore
      }
    }
    setHud({
      score: s.score,
      bestScore: s.bestScore,
      round: s.round,
      weightKg,
      roundLabel: extraKg > 0 ? `Overdrive +${extraKg}kg` : cls.label,
      repsInRound: s.repsInRound,
      combo: s.combo,
      gripLives: s.gripLives,
      sweetCenter: s.sweetCenter,
      sweetWidth: s.sweetWidth,
      callout,
    });
  }, []);

  const configureRound = useCallback((roundNum: number) => {
    const s = simRef.current;
    const cls = WEIGHT_CLASSES[Math.min(roundNum - 1, WEIGHT_CLASSES.length - 1)];
    const extra = Math.max(0, roundNum - WEIGHT_CLASSES.length);
    s.round = roundNum;
    s.repsInRound = 0;
    s.platesPerSide = Math.min(6, cls.platesPerSide + Math.floor(extra / 2));
    s.speed = cls.speed + extra * 0.16;
    s.sweetWidth = Math.max(0.085, cls.sweetWidth - extra * 0.008);
    s.sweetCenter = 0.28 + Math.random() * 0.44;
  }, []);

  const startNewGame = useCallback(() => {
    const s = simRef.current;
    s.phase = 'playing';
    s.score = 0;
    s.combo = 0;
    s.gripLives = 3;
    s.cursorPos = 0.1;
    s.cursorDir = 1;
    s.barHeight = 0;
    s.barTargetHeight = 0;
    s.endlessMode = false;
    configureRound(1);
    setPhase('playing');
    syncHudFromSim('DRIVE ON CRIMSON!');
  }, [configureRound, syncHudFromSim]);

  const executeLiftAttempt = useCallback(() => {
    const s = simRef.current;
    if (s.phase !== 'playing') return;

    const dist = Math.abs(s.cursorPos - s.sweetCenter);
    const halfSweet = s.sweetWidth * 0.5;
    const perfectBand = halfSweet * 0.42;

    if (dist <= halfSweet) {
      const isPerfect = dist <= perfectBand;
      s.combo += 1;
      const mult = Math.min(5, 1 + Math.floor(s.combo / 2));
      const basePts = isPerfect ? 250 : 120;
      s.score += basePts * mult;
      s.repsInRound += 1;

      // Launch 3D Barbell overhead with physics impact & spark burst
      s.barTargetHeight = isPerfect ? 1.85 : 1.35;
      s.barFlex = isPerfect ? 1.0 : 0.65;
      s.sparkTimer = 1.0;
      if (isPerfect) {
        s.hitstopTimer = 0.048;
        s.shakeIntensity = 0.22;
      } else {
        s.shakeIntensity = 0.11;
      }

      synthRef.current?.playLift(isPerfect ? 'perfect' : 'good');

      if (s.repsInRound >= 3) {
        if (s.round === WEIGHT_CLASSES.length && !s.endlessMode) {
          s.phase = 'victory';
          setPhase('victory');
          synthRef.current?.playRoundUp();
          syncHudFromSim('CHAMPIONSHIP PR LOCKED!');
          return;
        }
        configureRound(s.round + 1);
        synthRef.current?.playRoundUp();
        syncHudFromSim(`WEIGHT UP! ${WEIGHT_CLASSES[Math.min(s.round - 1, WEIGHT_CLASSES.length - 1)].weightKg + Math.max(0, s.round - WEIGHT_CLASSES.length) * 20} KG`);
      } else {
        s.sweetCenter = 0.22 + Math.random() * 0.56;
        syncHudFromSim(isPerfect ? `PERFECT LOCKOUT! x${mult}` : 'SOLID LIFT!');
      }
    } else {
      // Miss
      s.combo = 0;
      s.gripLives = Math.max(0, s.gripLives - 1);
      s.barTargetHeight = 0.28;
      s.shakeIntensity = 0.26;
      synthRef.current?.playLift('miss');

      if (s.gripLives <= 0) {
        s.phase = 'gameover';
        setPhase('gameover');
        syncHudFromSim('GRIP EXHAUSTED');
      } else {
        syncHudFromSim('MISSED TIMING — RESET GRIP');
      }
    }
  }, [configureRound, syncHudFromSim]);

  useEffect(() => {
    if (!isOpen) return;
    if (!synthRef.current) {
      synthRef.current = new ArenaAudioSynth();
    }
    synthRef.current.muted = muted;
  }, [isOpen, muted]);

  // Keyboard & Blur Input Handling
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        if (simRef.current.phase === 'title') {
          startNewGame();
        } else if (simRef.current.phase === 'playing') {
          executeLiftAttempt();
        }
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        if (simRef.current.phase === 'playing') {
          simRef.current.phase = 'paused';
          setPhase('paused');
        } else if (simRef.current.phase === 'paused') {
          simRef.current.phase = 'playing';
          setPhase('playing');
        } else if (simRef.current.phase === 'title') {
          onClose();
        }
      } else if (e.code === 'KeyM') {
        setMuted((m) => !m);
      }
    };

    const onBlur = () => {
      if (simRef.current.phase === 'playing') {
        simRef.current.phase = 'paused';
        setPhase('paused');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('blur', onBlur);
    };
  }, [executeLiftAttempt, isOpen, onClose, startNewGame]);

  // Isolated Three.js Arena Loop (mount once while modal open)
  useEffect(() => {
    if (!isOpen) return;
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
    scene.background = new THREE.Color(0x070708);
    scene.fog = new THREE.FogExp2(0x070708, 0.042);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    camera.position.set(0, 2.35, 6.4);

    const hemi = new THREE.HemisphereLight(0xdce6f5, 0x101012, 0.7);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.4);
    keyLight.position.set(4, 8, 5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -4.5;
      keyLight.shadow.camera.right = 4.5;
      keyLight.shadow.camera.top = 4.5;
      keyLight.shadow.camera.bottom = -4.5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const crimsonSpot = new THREE.SpotLight(0xff3038, 28, 18, Math.PI / 4, 0.55, 1.5);
    crimsonSpot.position.set(0, 6.5, -2.5);
    scene.add(crimsonSpot);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const platformTex = createPlatformTexture(maxAniso);

    // 1. Grounded Lifting Platform
    const platformGeo = new THREE.BoxGeometry(5.8, 0.16, 4.2);
    const platformMat = new THREE.MeshStandardMaterial({
      map: platformTex,
      roughness: 0.72,
      metalness: 0.12,
    });
    const platform = new THREE.Mesh(platformGeo, platformMat);
    platform.position.y = -0.08;
    platform.receiveShadow = true;
    scene.add(platform);

    // Arena Background Floor Plane so horizon stays grounded
    const arenaFloorGeo = new THREE.PlaneGeometry(50, 50);
    arenaFloorGeo.rotateX(-Math.PI / 2);
    const arenaFloorMat = new THREE.MeshStandardMaterial({
      color: 0x0a0a0c,
      roughness: 0.9,
      metalness: 0.08,
    });
    const arenaFloor = new THREE.Mesh(arenaFloorGeo, arenaFloorMat);
    arenaFloor.position.y = -0.17;
    arenaFloor.receiveShadow = true;
    scene.add(arenaFloor);

    // 2. Arena Squat Rack Uprights Frame (backdrop monument)
    const rackFrameMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a1f,
      metalness: 0.65,
      roughness: 0.42,
    });
    const chromeMat = new THREE.MeshPhysicalMaterial({
      color: 0xd8dce4,
      metalness: 0.95,
      roughness: 0.14,
      anisotropy: 0.75,
    });
    const plateMat = new THREE.MeshStandardMaterial({
      color: 0x161619,
      metalness: 0.15,
      roughness: 0.72,
    });
    const redMat = new THREE.MeshPhysicalMaterial({
      color: 0xff3038,
      metalness: 0.58,
      roughness: 0.24,
      clearcoat: 0.88,
    });

    const postGeo = new THREE.BoxGeometry(0.14, 3.4, 0.14);
    const topCrossGeo = new THREE.BoxGeometry(2.6, 0.12, 0.12);
    [-1.25, 1.25].forEach((x) => {
      const post = new THREE.Mesh(postGeo, rackFrameMat);
      post.position.set(x, 1.7, -1.25);
      post.castShadow = true;
      scene.add(post);
    });
    const topCross = new THREE.Mesh(topCrossGeo, rackFrameMat);
    topCross.position.set(0, 3.35, -1.25);
    scene.add(topCross);

    const archRingGeo = new THREE.TorusGeometry(2.4, 0.04, 12, 64, Math.PI);
    const archRing = new THREE.Mesh(archRingGeo, redMat);
    archRing.position.set(0, 0.02, -1.25);
    scene.add(archRing);

    // 3. Composite 12-Part Dynamic Olympic Barbell
    const barbellGroup = new THREE.Group();
    const shaftGeo = new THREE.CylinderGeometry(0.052, 0.052, 2.75, 24);
    shaftGeo.rotateZ(Math.PI / 2);
    const centerRingGeo = new THREE.CylinderGeometry(0.056, 0.056, 0.09, 24);
    centerRingGeo.rotateZ(Math.PI / 2);
    const sleeveGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.95, 24);
    sleeveGeo.rotateZ(Math.PI / 2);
    const plateGeo = new THREE.CylinderGeometry(0.68, 0.68, 0.11, 40);
    plateGeo.rotateZ(Math.PI / 2);
    const plateAccentGeo = new THREE.TorusGeometry(0.682, 0.015, 10, 40);
    plateAccentGeo.rotateY(Math.PI / 2);
    const collarGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.1, 20);
    collarGeo.rotateZ(Math.PI / 2);

    barbellGroup.add(new THREE.Mesh(shaftGeo, chromeMat));
    barbellGroup.add(new THREE.Mesh(centerRingGeo, redMat));

    const dynamicPlates: Array<{ side: -1 | 1; index: number; group: THREE.Group }> = [];
    ([-1, 1] as const).forEach((side) => {
      const sleeve = new THREE.Mesh(sleeveGeo, chromeMat);
      sleeve.position.x = side * 1.75;
      sleeve.castShadow = true;
      barbellGroup.add(sleeve);

      for (let idx = 0; idx < 6; idx++) {
        const pg = new THREE.Group();
        const disc = new THREE.Mesh(plateGeo, idx % 2 === 0 ? plateMat : redMat);
        disc.castShadow = true;
        pg.add(disc);
        const rim = new THREE.Mesh(plateAccentGeo, idx % 2 === 0 ? redMat : chromeMat);
        pg.add(rim);
        pg.position.x = side * (1.42 + idx * 0.125);
        barbellGroup.add(pg);
        dynamicPlates.push({ side, index: idx, group: pg });
      }

      const collar = new THREE.Mesh(collarGeo, redMat);
      collar.position.x = side * 2.16;
      barbellGroup.add(collar);
    });

    barbellGroup.position.set(0, 0.68, 0.3);
    scene.add(barbellGroup);

    // 4. Pooled 48-Instance Impact Spark Burst
    const sparkCount = 48;
    const sparkGeo = new THREE.OctahedronGeometry(0.055, 0);
    const sparkMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.7,
      roughness: 0.2,
    });
    const sparks = new THREE.InstancedMesh(sparkGeo, sparkMat, sparkCount);
    sparks.frustumCulled = false;
    const sparkSeeds = Array.from({ length: sparkCount }, (_, i) => ({
      vx: (Math.sin(i * 19.3) * 0.8 + (i % 2 === 0 ? 1.4 : -1.4)) * 2.2,
      vy: 1.5 + (i % 6) * 0.55,
      vz: Math.cos(i * 31.7) * 1.5,
      spin: 4 + (i % 5),
      scale: 0.55 + (i % 4) * 0.25,
    }));
    const cRed = new THREE.Color(0xff3038);
    const cWhite = new THREE.Color(0xffffff);
    for (let i = 0; i < sparkCount; i++) {
      sparks.setColorAt(i, i % 3 === 0 ? cWhite : cRed);
    }
    if (sparks.instanceColor) sparks.instanceColor.needsUpdate = true;
    sparks.computeBoundingSphere();
    scene.add(sparks);

    const disposables: Array<{ dispose: () => void }> = [
      envTex,
      platformTex,
      platformGeo,
      platformMat,
      arenaFloorGeo,
      arenaFloorMat,
      rackFrameMat,
      chromeMat,
      plateMat,
      redMat,
      postGeo,
      topCrossGeo,
      archRingGeo,
      shaftGeo,
      centerRingGeo,
      sleeveGeo,
      plateGeo,
      plateAccentGeo,
      collarGeo,
      sparkGeo,
      sparkMat,
    ];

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

    const tick = () => {
      if (disposed) return;
      const rawDt = clock.getDelta();
      const dt = Math.min(rawDt, 0.05);
      const elapsed = clock.getElapsedTime();
      const s = simRef.current;

      // Hitstop pause on heavy perfect lockout
      if (s.hitstopTimer > 0) {
        s.hitstopTimer = Math.max(0, s.hitstopTimer - dt);
        renderer.render(scene, camera);
        if (isSoftwareGl) afterDraw(tick);
        else frameId = requestAnimationFrame(tick);
        return;
      }

      // Sweep power bar needle cleanly at 60fps
      if (s.phase === 'playing') {
        s.cursorPos += s.cursorDir * s.speed * dt;
        if (s.cursorPos >= 1) {
          s.cursorPos = 1;
          s.cursorDir = -1;
        } else if (s.cursorPos <= 0) {
          s.cursorPos = 0;
          s.cursorDir = 1;
        }
        if (needleRef.current) {
          needleRef.current.style.left = `${(s.cursorPos * 100).toFixed(2)}%`;
        }
      }

      // Barbell lift height spring settle back down to platform cradle
      s.barTargetHeight = THREE.MathUtils.damp(s.barTargetHeight, 0, 3.4, dt);
      s.barHeight = THREE.MathUtils.damp(s.barHeight, s.barTargetHeight, 12, dt);
      s.barFlex = THREE.MathUtils.damp(s.barFlex, 0, 7, dt);

      barbellGroup.position.y = 0.68 + s.barHeight;
      barbellGroup.rotation.z = Math.sin(elapsed * 26) * s.barFlex * 0.04;
      barbellGroup.rotation.x = Math.sin(elapsed * 0.8) * 0.04;

      // Dynamic plate stack visibility for current round weight
      dynamicPlates.forEach((p) => {
        p.group.visible = p.index < s.platesPerSide;
      });

      // Spark particle burst animation
      if (s.sparkTimer > 0) {
        s.sparkTimer = Math.max(0, s.sparkTimer - dt * 1.45);
      }
      const burstT = 1 - s.sparkTimer;
      for (let i = 0; i < sparkCount; i++) {
        const seed = sparkSeeds[i];
        if (s.sparkTimer > 0.01) {
          _vec3.set(
            seed.vx * burstT,
            0.7 + s.barHeight + seed.vy * burstT - 3.6 * burstT * burstT,
            0.3 + seed.vz * burstT
          );
          _euler.set(elapsed * seed.spin, elapsed * seed.spin, 0);
          _quat.setFromEuler(_euler);
          _scale.setScalar(seed.scale * s.sparkTimer);
        } else {
          _vec3.set(0, -10, 0);
          _quat.identity();
          _scale.setScalar(0.001);
        }
        _mat4.compose(_vec3, _quat, _scale);
        sparks.setMatrixAt(i, _mat4);
      }
      sparks.instanceMatrix.needsUpdate = true;

      // Camera orbit on Title vs Locked Arena Cam with Decaying Shake
      s.shakeIntensity = THREE.MathUtils.damp(s.shakeIntensity, 0, 10, dt);
      const shakeX = (Math.random() - 0.5) * s.shakeIntensity;
      const shakeY = (Math.random() - 0.5) * s.shakeIntensity;

      if (s.phase === 'title') {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, Math.sin(elapsed * 0.35) * 3.1, 3, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, 2.55, 3, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, 6.4, 3, dt);
        camera.lookAt(0, 1.05, 0);
      } else {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, 0, 6, dt) + shakeX;
        camera.position.y = THREE.MathUtils.damp(camera.position.y, 2.25 + s.barHeight * 0.25, 6, dt) + shakeY;
        camera.position.z = THREE.MathUtils.damp(camera.position.z, 6.2 - s.barHeight * 0.25, 6, dt);
        camera.lookAt(0, 0.95 + s.barHeight * 0.45, 0);
      }

      crimsonSpot.intensity = 26 + s.sparkTimer * 35;

      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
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
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#070708] overflow-hidden select-none">
      {/* Isolated Full-Viewport 3D Arena Canvas */}
      <div
        ref={mountRef}
        onClick={() => {
          if (phase === 'playing') executeLiftAttempt();
        }}
        className="w-full h-full cursor-pointer"
      />

      {/* Top Perimeter Audio / Pause / Exit Bar */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 z-20 flex items-start justify-between gap-4">
        {phase !== 'title' ? (
          <div className="bg-[#0e0e11]/90 border border-white/15 rounded-lg px-4 py-2.5 flex flex-wrap items-center gap-5">
            <div>
              <p className="text-[10px] font-mono-tabular uppercase tracking-wider text-[#A5A5A5]">
                Barbell Load
              </p>
              <p className="font-mono-tabular text-xl font-bold text-white">
                {hud.weightKg} <span className="text-xs text-[#FF3038]">KG</span>
              </p>
            </div>
            <div className="h-7 w-px bg-white/10" />
            <div>
              <p className="text-[10px] font-mono-tabular uppercase tracking-wider text-[#A5A5A5]">
                Score
              </p>
              <p className="font-mono-tabular text-xl font-bold text-white">
                {hud.score}
              </p>
            </div>
            <div className="h-7 w-px bg-white/10" />
            <div>
              <p className="text-[10px] font-mono-tabular uppercase tracking-wider text-[#A5A5A5]">
                Reps · Grip
              </p>
              <p className="font-mono-tabular text-sm font-bold text-white">
                {hud.repsInRound}/3 ·{' '}
                <span className="text-[#FF3038]">
                  {'I'.repeat(hud.gripLives) || '0'}
                </span>
              </p>
            </div>
          </div>
        ) : (
          <div />
        )}

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute game audio' : 'Mute game audio'}
            className="p-2.5 rounded-lg bg-[#141416] border border-white/15 text-white hover:border-[#FF3038] transition-colors"
          >
            {muted ? <VolumeX className="w-4 h-4 text-[#A5A5A5]" /> : <Volume2 className="w-4 h-4" />}
          </button>
          {phase === 'playing' && (
            <button
              type="button"
              onClick={() => {
                simRef.current.phase = 'paused';
                setPhase('paused');
              }}
              aria-label="Pause challenge"
              className="p-2.5 rounded-lg bg-[#141416] border border-white/15 text-white hover:border-[#FF3038] transition-colors"
            >
              <Pause className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Exit Lift Arena"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#141416] border border-white/15 text-xs font-semibold uppercase tracking-wider text-white hover:border-[#FF3038] transition-colors"
          >
            <X className="w-4 h-4" />
            Exit
          </button>
        </div>
      </div>

      {/* TITLE SCREEN OVERLAY */}
      {phase === 'title' && (
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-between py-16 px-6 text-center">
          <div className="mt-6">
            <svg
              width="86"
              height="44"
              viewBox="0 0 86 44"
              fill="none"
              aria-hidden="true"
              className="mx-auto mb-4"
            >
              <rect x="4" y="6" width="8" height="32" rx="2" fill="#C5C5C5" />
              <rect x="16" y="10" width="6" height="24" rx="1.5" fill="#FF3038" />
              <rect x="22" y="19" width="42" height="6" fill="#FFFFFF" />
              <rect x="64" y="10" width="6" height="24" rx="1.5" fill="#FF3038" />
              <rect x="74" y="6" width="8" height="32" rx="2" fill="#C5C5C5" />
            </svg>
            <h1 className="font-display text-5xl sm:text-7xl font-bold uppercase tracking-wider text-white">
              MAXX LIFT ARENA
            </h1>
            <p className="text-sm sm:text-base text-[#C5C5C5] mt-2">
              {hud.roundLabel} · Best Score:{' '}
              <span className="font-mono-tabular text-white font-semibold">{hud.bestScore}</span>
            </p>
          </div>

          <div className="pointer-events-auto flex flex-col items-center gap-4 mb-4">
            <button
              type="button"
              onClick={startNewGame}
              className="cta-sheen inline-flex items-center gap-2.5 px-9 py-4 bg-[#FF3038] text-white text-sm font-semibold uppercase tracking-widest rounded-lg hover:bg-[#e0242b] transition-colors"
            >
              <Play className="w-4 h-4 fill-white" />
              Start Lifting
            </button>
            <p className="text-xs font-mono-tabular uppercase tracking-[0.2em] text-[#A5A5A5]">
              Space / Click Lift · Esc Pause · M Mute
            </p>
          </div>
        </div>
      )}

      {/* ACTIVE GAMEPLAY BOTTOM POWER BAR (Low Occlusion <= 15% Height) */}
      {phase === 'playing' && (
        <div className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 z-20 w-[min(620px,92vw)] flex flex-col items-center gap-3">
          {hud.callout && (
            <p className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wider text-white">
              {hud.callout}
            </p>
          )}

          <div className="pointer-events-auto w-full bg-[#111114]/95 border border-white/15 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono-tabular text-[#C5C5C5]">
              <span>
                ROUND {hud.round} · {hud.roundLabel}
              </span>
              {hud.combo > 1 && <span className="text-[#FF3038] font-bold">STREAK x{hud.combo}</span>}
            </div>

            {/* Timing Track */}
            <div className="relative h-7 rounded bg-[#070709] border border-white/10 overflow-hidden">
              {/* Crimson Strike Target Zone */}
              <div
                className="absolute top-0 bottom-0 bg-[#FF3038]/35 border-x border-[#FF3038]"
                style={{
                  left: `${(hud.sweetCenter - hud.sweetWidth / 2) * 100}%`,
                  width: `${hud.sweetWidth * 100}%`,
                }}
              />
              {/* Perfect Center Line */}
              <div
                className="absolute top-0 bottom-0 w-[2px] bg-white/80"
                style={{ left: `${hud.sweetCenter * 100}%` }}
              />
              {/* Moving Cursor Needle */}
              <div
                ref={needleRef}
                className="absolute top-0 bottom-0 w-1.5 -translate-x-1/2 bg-white shadow-[0_0_12px_#ffffff]"
                style={{ left: '15%' }}
              />
            </div>

            <button
              type="button"
              onClick={executeLiftAttempt}
              className="w-full py-2.5 bg-[#FF3038] text-white text-xs font-semibold uppercase tracking-widest rounded hover:bg-[#e0242b] transition-colors"
            >
              Space or Tap to Lock Lift
            </button>
          </div>
        </div>
      )}

      {/* PAUSE / VICTORY / GAME OVER MODAL */}
      {(phase === 'paused' || phase === 'victory' || phase === 'gameover') && (
        <div className="absolute inset-0 z-30 bg-black/75 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-[#131317] border border-white/15 rounded-xl p-7 text-center space-y-5">
            {phase === 'victory' && <Trophy className="w-11 h-11 text-[#FF3038] mx-auto" />}

            <div>
              <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#FF3038]">
                {phase === 'paused'
                  ? 'Session Paused'
                  : phase === 'victory'
                    ? '220 KG Championship Cleared'
                    : 'Session Complete'}
              </p>
              <h2 className="font-display text-4xl font-bold uppercase text-white mt-1">
                {phase === 'paused'
                  ? 'Take A Breather'
                  : phase === 'victory'
                    ? 'Arena Champion'
                    : 'Set Finished'}
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-[#0b0b0d] border border-white/10 rounded-lg p-4">
              <div>
                <p className="text-[11px] font-mono-tabular uppercase text-[#A5A5A5]">Score</p>
                <p className="font-mono-tabular text-2xl font-bold text-white">{hud.score}</p>
              </div>
              <div>
                <p className="text-[11px] font-mono-tabular uppercase text-[#A5A5A5]">Best</p>
                <p className="font-mono-tabular text-2xl font-bold text-white">{hud.bestScore}</p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              {phase === 'paused' && (
                <button
                  type="button"
                  onClick={() => {
                    simRef.current.phase = 'playing';
                    setPhase('playing');
                  }}
                  className="w-full py-3 bg-[#FF3038] text-white text-xs font-semibold uppercase tracking-wider rounded-lg hover:bg-[#e0242b]"
                >
                  Resume Lifting
                </button>
              )}

              {phase === 'victory' && (
                <button
                  type="button"
                  onClick={() => {
                    simRef.current.endlessMode = true;
                    simRef.current.phase = 'playing';
                    configureRound(WEIGHT_CLASSES.length + 1);
                    setPhase('playing');
                    syncHudFromSim('OVERDRIVE +20 KG');
                  }}
                  className="w-full py-3 bg-[#FF3038] text-white text-xs font-semibold uppercase tracking-wider rounded-lg hover:bg-[#e0242b]"
                >
                  Continue Endless Overdrive
                </button>
              )}

              <button
                type="button"
                onClick={startNewGame}
                className="inline-flex items-center justify-center gap-2 w-full py-3 bg-[#1d1d22] border border-white/15 text-white text-xs font-semibold uppercase tracking-wider rounded-lg hover:border-[#FF3038]"
              >
                <RotateCcw className="w-4 h-4" />
                Restart Challenge
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 text-xs font-semibold uppercase tracking-wider text-[#A5A5A5] hover:text-white"
              >
                Return to MAXX FITNESS
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
