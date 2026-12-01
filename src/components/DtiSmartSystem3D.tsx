import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Orbit, Play, RotateCcw, Sparkles, Square } from 'lucide-react';

type SimMode = 'live' | 'selftest' | 'manual';

const SEAT_IDS = ['S1', 'S2', 'S3', 'S4'] as const;
const SEAT_COLORS = [0x3b82f6, 0x22c55e, 0xeab308, 0xef4444] as const;

export function DtiSmartSystem3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [queue, setQueue] = useState<string[]>(['S4', 'S1', 'S2', 'S3']);
  const [simMode, setSimMode] = useState<SimMode>('live');
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [resetTick, setResetTick] = useState(0);

  const queueRef = useRef(queue);
  const simModeRef = useRef(simMode);
  const autoOrbitRef = useRef(autoOrbit);
  const resetCameraRef = useRef<(() => void) | null>(null);
  const redrawTexturesRef = useRef<((q: string[], mode: SimMode, phase: number) => void) | null>(null);

  useEffect(() => {
    queueRef.current = queue;
    redrawTexturesRef.current?.(queue, simModeRef.current, 0);
  }, [queue]);

  useEffect(() => {
    simModeRef.current = simMode;
    redrawTexturesRef.current?.(queueRef.current, simMode, 0);
  }, [simMode]);

  useEffect(() => {
    autoOrbitRef.current = autoOrbit;
  }, [autoOrbit]);

  useEffect(() => {
    if (resetTick > 0) {
      resetCameraRef.current?.();
    }
  }, [resetTick]);

  // Automatic live classroom demonstration cycle when in 'live' mode
  useEffect(() => {
    if (simMode !== 'live') return;
    const sequence: string[][] = [
      ['S4', 'S1', 'S2', 'S3'],
      ['S1', 'S3'],
      ['S2', 'S4', 'S1'],
      ['S4', 'S1', 'S2', 'S3'],
    ];
    let step = 0;
    const timer = window.setInterval(() => {
      step = (step + 1) % sequence.length;
      setQueue(sequence[step]);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [simMode]);

  const toggleSeat = (seat: string) => {
    setSimMode('manual');
    setQueue((prev) =>
      prev.includes(seat) ? prev.filter((item) => item !== seat) : [...prev, seat]
    );
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 430;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    let targetYaw = 0.36;
    let targetPitch = 0.56;
    let currentYaw = targetYaw;
    let currentPitch = targetPitch;
    const cameraRadius = 8.9;

    const applyCameraOrbit = (yaw: number, pitch: number) => {
      const cosP = Math.cos(pitch);
      camera.position.set(
        cameraRadius * Math.sin(yaw) * cosP,
        cameraRadius * Math.sin(pitch) + 0.4,
        cameraRadius * Math.cos(yaw) * cosP
      );
      camera.lookAt(0.05, 0.15, 0);
    };
    applyCameraOrbit(currentYaw, currentPitch);

    resetCameraRef.current = () => {
      targetYaw = 0.36;
      targetPitch = 0.56;
    };

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Warm studio key + cool Hemisphere fill + subtle pink/purple accent rims
    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0xc084fc, 1.45);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.35);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    const cyanFill = new THREE.PointLight(0x38bdf8, 10, 22);
    cyanFill.position.set(-5, 3.5, 4);
    scene.add(cyanFill);

    const pinkRim = new THREE.PointLight(0xf472b6, 12, 22);
    pinkRim.position.set(5, 2, -4);
    scene.add(pinkRim);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // Procedural Textures
    // 1. Warm oak desk surface texture
    const deskCanvas = document.createElement('canvas');
    deskCanvas.width = 512;
    deskCanvas.height = 512;
    const deskCtx = deskCanvas.getContext('2d');
    if (deskCtx) {
      deskCtx.fillStyle = '#9c7350';
      deskCtx.fillRect(0, 0, 512, 512);
      for (let y = 0; y < 512; y += 3) {
        const shade = Math.sin(y * 0.08) * 10 + (y % 9 === 0 ? -12 : 4);
        deskCtx.fillStyle = `rgb(${156 + shade}, ${115 + shade * 0.8}, ${80 + shade * 0.6})`;
        deskCtx.fillRect(0, y, 512, 2);
      }
    }
    const deskTex = track(new THREE.CanvasTexture(deskCanvas));
    deskTex.colorSpace = THREE.SRGBColorSpace;
    deskTex.anisotropy = maxAnisotropy;

    // 2. Laptop SYGE Screen CanvasTexture
    const laptopScreenCanvas = document.createElement('canvas');
    laptopScreenCanvas.width = 640;
    laptopScreenCanvas.height = 400;
    const laptopScreenCtx = laptopScreenCanvas.getContext('2d');
    const laptopScreenTex = track(new THREE.CanvasTexture(laptopScreenCanvas));
    laptopScreenTex.colorSpace = THREE.SRGBColorSpace;
    laptopScreenTex.anisotropy = maxAnisotropy;

    // 3. 16x2 Character LCD CanvasTexture
    const lcdCanvas = document.createElement('canvas');
    lcdCanvas.width = 512;
    lcdCanvas.height = 160;
    const lcdCtx = lcdCanvas.getContext('2d');
    const lcdTex = track(new THREE.CanvasTexture(lcdCanvas));
    lcdTex.colorSpace = THREE.SRGBColorSpace;
    lcdTex.anisotropy = maxAnisotropy;

    // 4. Solderless Breadboard Rail Texture
    const bbCanvas = document.createElement('canvas');
    bbCanvas.width = 512;
    bbCanvas.height = 256;
    const bbCtx = bbCanvas.getContext('2d');
    if (bbCtx) {
      bbCtx.fillStyle = '#f8fafc';
      bbCtx.fillRect(0, 0, 512, 256);
      bbCtx.fillStyle = '#ef4444';
      bbCtx.fillRect(18, 18, 476, 4);
      bbCtx.fillRect(18, 224, 476, 4);
      bbCtx.fillStyle = '#2563eb';
      bbCtx.fillRect(18, 30, 476, 4);
      bbCtx.fillRect(18, 236, 476, 4);
      bbCtx.fillStyle = '#e2e8f0';
      bbCtx.fillRect(0, 122, 512, 12);
      bbCtx.fillStyle = '#334155';
      for (let col = 26; col < 486; col += 15) {
        for (let row = 52; row <= 106; row += 13) {
          bbCtx.fillRect(col, row, 5, 5);
        }
        for (let row = 144; row <= 198; row += 13) {
          bbCtx.fillRect(col, row, 5, 5);
        }
      }
    }
    const bbTex = track(new THREE.CanvasTexture(bbCanvas));
    bbTex.colorSpace = THREE.SRGBColorSpace;
    bbTex.anisotropy = maxAnisotropy;

    const drawScreens = (q: string[], mode: SimMode, phase: number) => {
      if (lcdCtx) {
        lcdCtx.fillStyle = '#bde61c';
        lcdCtx.fillRect(0, 0, 512, 160);
        lcdCtx.strokeStyle = 'rgba(77, 124, 15, 0.25)';
        lcdCtx.lineWidth = 4;
        lcdCtx.strokeRect(6, 6, 500, 148);

        lcdCtx.fillStyle = '#1f2d08';
        lcdCtx.font = 'bold 34px "Courier New", monospace';
        lcdCtx.textBaseline = 'middle';

        if (mode === 'selftest') {
          const allOn = Math.floor(phase * 1.2) % 2 === 0;
          lcdCtx.fillText(allOn ? 'ALL LEDs ON' : 'ALL LEDs OFF', 24, 52);
          lcdCtx.fillText(allOn ? 'TEST SUCCESS' : 'TEST COMPLETE', 24, 112);
        } else {
          lcdCtx.fillText('Help Requests:', 24, 52);
          lcdCtx.fillText(q.length ? q.join(',') : 'None Waiting', 24, 112);
        }
        lcdTex.needsUpdate = true;
      }

      if (laptopScreenCtx) {
        // Dark slate dashboard frame + split Video Feed + SYGE Teacher Dashboard
        laptopScreenCtx.fillStyle = '#0f172a';
        laptopScreenCtx.fillRect(0, 0, 640, 400);

        // Left pane: Live Student Video Call & Hand Detection
        laptopScreenCtx.fillStyle = '#1e293b';
        laptopScreenCtx.fillRect(18, 22, 316, 356);

        // Webcam feed background
        laptopScreenCtx.fillStyle = '#334155';
        laptopScreenCtx.fillRect(32, 62, 288, 232);

        // Minimalist student figure raising hand
        laptopScreenCtx.fillStyle = '#64748b';
        laptopScreenCtx.beginPath();
        laptopScreenCtx.arc(176, 162, 30, 0, Math.PI * 2);
        laptopScreenCtx.fill();
        laptopScreenCtx.fillRect(142, 198, 68, 96);

        if (q.length > 0 || mode === 'selftest') {
          // Raised hand indicator
          laptopScreenCtx.strokeStyle = '#38bdf8';
          laptopScreenCtx.lineWidth = 10;
          laptopScreenCtx.lineCap = 'round';
          laptopScreenCtx.beginPath();
          laptopScreenCtx.moveTo(142, 212);
          laptopScreenCtx.lineTo(116, 128);
          laptopScreenCtx.stroke();

          laptopScreenCtx.fillStyle = '#22c55e';
          laptopScreenCtx.fillRect(42, 74, 160, 28);
          laptopScreenCtx.fillStyle = '#052e16';
          laptopScreenCtx.font = 'bold 16px monospace';
          laptopScreenCtx.fillText(
            mode === 'selftest' ? 'LED TEST OK' : 'HAND RAISED',
            52,
            93
          );
        }

        laptopScreenCtx.fillStyle = '#38bdf8';
        laptopScreenCtx.font = 'bold 15px sans-serif';
        laptopScreenCtx.fillText('SYGE // LIVE FEED', 32, 46);
        laptopScreenCtx.fillStyle = '#cbd5e1';
        laptopScreenCtx.font = '14px monospace';
        laptopScreenCtx.fillText(
          mode === 'selftest'
            ? 'Serial Out -> Arduino Uno'
            : q.length
            ? `Active: ${q[0]} raised hand`
            : 'Monitoring 4 seats...',
          32,
          336
        );

        // Right pane: SYGE Teacher Dashboard
        laptopScreenCtx.fillStyle = '#f8fafc';
        laptopScreenCtx.fillRect(348, 22, 274, 356);
        laptopScreenCtx.fillStyle = '#1e3a8a';
        laptopScreenCtx.fillRect(348, 22, 274, 48);
        laptopScreenCtx.fillStyle = '#ffffff';
        laptopScreenCtx.font = 'bold 17px sans-serif';
        laptopScreenCtx.fillText('SYGE Teacher Portal', 364, 52);

        laptopScreenCtx.fillStyle = '#475569';
        laptopScreenCtx.font = '13px sans-serif';
        laptopScreenCtx.fillText('Total seats: 04', 364, 94);

        laptopScreenCtx.fillStyle = '#0f172a';
        laptopScreenCtx.font = 'bold 14px sans-serif';
        laptopScreenCtx.fillText('Student requests', 364, 126);

        SEAT_IDS.forEach((seat, idx) => {
          const y = 144 + idx * 54;
          const active = mode === 'selftest' || q.includes(seat);
          laptopScreenCtx.fillStyle = active ? '#eff6ff' : '#f1f5f9';
          laptopScreenCtx.fillRect(362, y, 246, 42);
          laptopScreenCtx.strokeStyle = active ? '#3b82f6' : '#cbd5e1';
          laptopScreenCtx.lineWidth = 2;
          laptopScreenCtx.strokeRect(362, y, 246, 42);

          laptopScreenCtx.fillStyle = '#0f172a';
          laptopScreenCtx.font = 'bold 15px monospace';
          laptopScreenCtx.fillText(seat.replace('S', 'S0'), 376, y + 26);

          laptopScreenCtx.fillStyle = active ? '#be185d' : '#64748b';
          laptopScreenCtx.font = 'bold 13px sans-serif';
          laptopScreenCtx.fillText(
            mode === 'selftest' ? 'LED Test' : active ? 'Waiting' : 'Clear',
            522,
            y + 26
          );
        });

        laptopScreenTex.needsUpdate = true;
      }
    };
    redrawTexturesRef.current = drawScreens;
    drawScreens(queueRef.current, simModeRef.current, 0);

    // Materials (varied roughness & metalness >= 0.25 contrast between adjacent parts)
    const deskMat = track(
      new THREE.MeshStandardMaterial({
        map: deskTex,
        roughness: 0.72,
        metalness: 0.05,
      })
    );
    const deskTrimMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        metalness: 0.88,
        roughness: 0.24,
      })
    );
    const aluminumMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xd8dee9,
        metalness: 0.9,
        roughness: 0.24,
        envMapIntensity: 1.3,
      })
    );
    const darkKeyMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        metalness: 0.12,
        roughness: 0.68,
      })
    );
    const laptopScreenMat = track(
      new THREE.MeshBasicMaterial({
        map: laptopScreenTex,
      })
    );
    const arduinoBlueMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x0e6ba8,
        metalness: 0.18,
        roughness: 0.34,
        clearcoat: 0.7,
      })
    );
    const silverMetalMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        metalness: 0.95,
        roughness: 0.16,
      })
    );
    const blackPlasticMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x111827,
        metalness: 0.08,
        roughness: 0.64,
      })
    );
    const breadboardMat = track(
      new THREE.MeshStandardMaterial({
        map: bbTex,
        roughness: 0.48,
        metalness: 0.04,
      })
    );
    const breadboardSideMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf1f5f9,
        roughness: 0.52,
        metalness: 0.04,
      })
    );
    const lcdGreenPcbMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x166534,
        metalness: 0.2,
        roughness: 0.42,
      })
    );
    const lcdScreenMat = track(
      new THREE.MeshBasicMaterial({
        map: lcdTex,
      })
    );
    const goldPinMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        metalness: 0.92,
        roughness: 0.2,
      })
    );

    // Root Scene Group seated flush on desk y = 0
    const root = new THREE.Group();
    scene.add(root);

    // Workbench Slab (bottom-centered below y = 0)
    const deskSlab = new THREE.Mesh(
      track(new THREE.BoxGeometry(6.8, 0.22, 4.1)),
      deskMat
    );
    deskSlab.position.set(0, -0.11, 0);
    root.add(deskSlab);

    const deskBevel = new THREE.Mesh(
      track(new THREE.BoxGeometry(6.92, 0.05, 4.22)),
      deskTrimMat
    );
    deskBevel.position.set(0, -0.2, 0);
    root.add(deskBevel);

    // 1. SYGE LAPTOP (Left-Rear on desk)
    const laptopGroup = new THREE.Group();
    laptopGroup.position.set(-1.35, 0, -0.35);
    laptopGroup.rotation.y = 0.34;
    root.add(laptopGroup);

    const laptopBase = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.35, 0.09, 1.55)),
      aluminumMat
    );
    laptopBase.position.set(0, 0.045, 0);
    laptopGroup.add(laptopBase);

    const keyDeck = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.98, 0.018, 0.72)),
      darkKeyMat
    );
    keyDeck.position.set(0, 0.092, -0.16);
    laptopGroup.add(keyDeck);

    const trackpad = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.68, 0.01, 0.44)),
      deskTrimMat
    );
    trackpad.position.set(0, 0.092, 0.44);
    laptopGroup.add(trackpad);

    // Hinged Laptop Screen Lid
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.09, -0.74);
    lidPivot.rotation.x = -0.32; // Open 108 deg
    laptopGroup.add(lidPivot);

    const lidBack = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.35, 1.48, 0.055)),
      aluminumMat
    );
    lidBack.position.set(0, 0.74, 0);
    lidPivot.add(lidBack);

    const bezelFrame = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.24, 1.38, 0.018)),
      blackPlasticMat
    );
    bezelFrame.position.set(0, 0.74, 0.028);
    lidPivot.add(bezelFrame);

    const screenMesh = new THREE.Mesh(
      track(new THREE.PlaneGeometry(2.12, 1.28)),
      laptopScreenMat
    );
    screenMesh.position.set(0, 0.74, 0.04);
    lidPivot.add(screenMesh);

    // 2. ARDUINO UNO R3 CONTROLLER BOARD (Right-Rear)
    const arduinoGroup = new THREE.Group();
    arduinoGroup.position.set(1.38, 0, -0.68);
    arduinoGroup.rotation.y = -0.18;
    root.add(arduinoGroup);

    const pcbBoard = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.32, 0.06, 0.96)),
      arduinoBlueMat
    );
    pcbBoard.position.set(0, 0.03, 0);
    arduinoGroup.add(pcbBoard);

    // Metallic Type-B USB Socket
    const usbPort = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.28, 0.2, 0.24)),
      silverMetalMat
    );
    usbPort.position.set(-0.56, 0.14, -0.18);
    arduinoGroup.add(usbPort);

    // DC Barrel Jack
    const dcJack = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.26, 0.2, 0.2)),
      blackPlasticMat
    );
    dcJack.position.set(-0.54, 0.14, 0.24);
    arduinoGroup.add(dcJack);

    // ATmega328P DIP IC Chip + Voltage Regulator + Crystal
    const mcuChip = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.68, 0.09, 0.18)),
      blackPlasticMat
    );
    mcuChip.position.set(0.18, 0.09, 0.14);
    arduinoGroup.add(mcuChip);

    const crystalCan = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.18, 0.06, 0.09)),
      silverMetalMat
    );
    crystalCan.position.set(-0.22, 0.08, -0.02);
    arduinoGroup.add(crystalCan);

    // Female pin headers (top digital pins + bottom analog/power)
    [-0.4, 0.4].forEach((hz) => {
      const headerStrip = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.95, 0.13, 0.075)),
        blackPlasticMat
      );
      headerStrip.position.set(0.12, 0.11, hz);
      arduinoGroup.add(headerStrip);
    });

    // Arduino TX & Power LEDs
    const txLedMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.4,
      })
    );
    const txLed = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.04, 0.04)), txLedMat);
    txLed.position.set(-0.24, 0.07, -0.18);
    arduinoGroup.add(txLed);

    const pwrLed = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.05, 0.04, 0.04)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0x22c55e,
          emissive: 0x22c55e,
          emissiveIntensity: 1.5,
        })
      )
    );
    pwrLed.position.set(0.45, 0.07, -0.16);
    arduinoGroup.add(pwrLed);

    // 3. BREADBOARD + 4-CHANNEL STATUS LED ARRAY (Center-Front)
    const breadboardGroup = new THREE.Group();
    breadboardGroup.position.set(0.48, 0, 0.48);
    breadboardGroup.rotation.y = 0.14;
    root.add(breadboardGroup);

    const bbBody = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.52, 0.11, 0.84)),
      breadboardSideMat
    );
    bbBody.position.set(0, 0.055, 0);
    breadboardGroup.add(bbBody);

    const bbTop = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.48, 0.8)),
      breadboardMat
    );
    bbTop.rotation.x = -Math.PI / 2;
    bbTop.position.set(0, 0.112, 0);
    breadboardGroup.add(bbTop);

    // 4 Status LED Assemblies (S1 Blue, S2 Green, S3 Yellow, S4 Red)
    const ledObjects: Array<{
      seat: string;
      bulbMat: THREE.MeshPhysicalMaterial;
      haloMat: THREE.MeshBasicMaterial;
      haloMesh: THREE.Mesh;
    }> = [];

    SEAT_IDS.forEach((seat, idx) => {
      const lx = -0.45 + idx * 0.3;
      const lz = -0.12;
      const col = SEAT_COLORS[idx];

      // Cathode/anode pins
      const pinGeo = track(new THREE.CylinderGeometry(0.01, 0.01, 0.14, 8));
      const pin1 = new THREE.Mesh(pinGeo, silverMetalMat);
      pin1.position.set(lx - 0.02, 0.18, lz);
      breadboardGroup.add(pin1);

      const pin2 = new THREE.Mesh(pinGeo, silverMetalMat);
      pin2.position.set(lx + 0.02, 0.18, lz);
      breadboardGroup.add(pin2);

      // Emissive LED Capsule Dome
      const bulbMat = track(
        new THREE.MeshPhysicalMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.25,
          roughness: 0.12,
          clearcoat: 1.0,
        })
      );
      const dome = new THREE.Mesh(
        track(new THREE.CapsuleGeometry(0.052, 0.06, 8, 16)),
        bulbMat
      );
      dome.position.set(lx, 0.27, lz);
      breadboardGroup.add(dome);

      // Soft bloom halo sphere around active LED
      const haloMat = track(
        new THREE.MeshBasicMaterial({
          color: col,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
      );
      const haloMesh = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.14, 14, 14)),
        haloMat
      );
      haloMesh.position.set(lx, 0.28, lz);
      breadboardGroup.add(haloMesh);

      // Current-limiting resistor beside LED
      const resBody = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.022, 0.022, 0.13, 10)),
        track(new THREE.MeshStandardMaterial({ color: 0xd6bfa2, roughness: 0.55 }))
      );
      resBody.rotation.x = Math.PI / 2;
      resBody.position.set(lx, 0.13, lz + 0.2);
      breadboardGroup.add(resBody);

      ledObjects.push({ seat, bulbMat, haloMat, haloMesh });
    });

    // 4. 16x2 CHARACTER LCD MODULE (Front-Right, Tilted Upward toward Camera)
    const lcdGroup = new THREE.Group();
    lcdGroup.position.set(1.92, 0.14, 1.02);
    lcdGroup.rotation.set(-0.34, -0.32, 0);
    root.add(lcdGroup);

    const lcdPcb = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.54, 0.72, 0.055)),
      lcdGreenPcbMat
    );
    lcdGroup.add(lcdPcb);

    const lcdBezel = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.36, 0.48, 0.075)),
      blackPlasticMat
    );
    lcdBezel.position.set(0, -0.02, 0.03);
    lcdGroup.add(lcdBezel);

    const lcdDisplayFace = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.24, 0.37)),
      lcdScreenMat
    );
    lcdDisplayFace.position.set(0, -0.02, 0.072);
    lcdGroup.add(lcdDisplayFace);

    // 16 gold solder pins along top edge of LCD PCB
    for (let p = 0; p < 16; p++) {
      const pinHead = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.015, 0.015, 0.04, 8)),
        goldPinMat
      );
      pinHead.rotation.x = Math.PI / 2;
      pinHead.position.set(-0.62 + p * 0.082, 0.29, 0.032);
      lcdGroup.add(pinHead);
    }

    // 5. CONNECTING WIRES & BLUE USB CABLE (TubeGeometry curves)
    const makeWire = (points: Array<[number, number, number]>, color: number, radius = 0.016) => {
      const curve = new THREE.CatmullRomCurve3(
        points.map(([x, y, z]) => new THREE.Vector3(x, y, z))
      );
      const mesh = new THREE.Mesh(
        track(new THREE.TubeGeometry(curve, 24, radius, 8, false)),
        track(
          new THREE.MeshStandardMaterial({
            color,
            roughness: 0.36,
            metalness: 0.1,
          })
        )
      );
      root.add(mesh);
    };

    // Thick Blue USB Serial Cable: Laptop right USB -> Arduino Type-B USB port
    makeWire(
      [
        [-0.22, 0.05, -0.68],
        [0.12, 0.14, -1.08],
        [0.54, 0.16, -0.96],
        [0.82, 0.14, -0.78],
      ],
      0x0284c7,
      0.036
    );

    // 4 Colorful Signal Jumper Wires: Arduino -> Breadboard LED Channels
    makeWire(
      [
        [1.1, 0.16, -0.96],
        [0.58, 0.56, -0.22],
        [0.04, 0.14, 0.36],
      ],
      0x3b82f6
    );
    makeWire(
      [
        [1.24, 0.16, -0.98],
        [0.74, 0.62, -0.18],
        [0.34, 0.14, 0.32],
      ],
      0x22c55e
    );
    makeWire(
      [
        [1.38, 0.16, -1.0],
        [0.92, 0.58, -0.16],
        [0.64, 0.14, 0.28],
      ],
      0xfacc15
    );
    makeWire(
      [
        [1.52, 0.16, -1.02],
        [1.14, 0.54, -0.14],
        [0.94, 0.14, 0.24],
      ],
      0xef4444
    );

    // 4 I2C / Data Wires: Arduino/Breadboard -> 16x2 LCD Module
    makeWire(
      [
        [1.62, 0.14, -0.25],
        [1.58, 0.36, 0.36],
        [1.28, 0.26, 0.92],
      ],
      0xa855f7
    );
    makeWire(
      [
        [1.72, 0.14, -0.26],
        [1.7, 0.38, 0.42],
        [1.36, 0.27, 0.94],
      ],
      0x2563eb
    );
    makeWire(
      [
        [1.82, 0.14, -0.28],
        [1.82, 0.34, 0.48],
        [1.44, 0.28, 0.96],
      ],
      0x16a34a
    );
    makeWire(
      [
        [1.9, 0.14, -0.3],
        [1.92, 0.32, 0.52],
        [1.52, 0.29, 0.98],
      ],
      0xeab308
    );

    // Pointer Drag Orbit (touch & mouse friendly)
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;

    const canvas = renderer.domElement;
    canvas.style.touchAction = 'pan-y';

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      targetYaw -= dx * 0.0085;
      targetPitch = THREE.MathUtils.clamp(targetPitch + dy * 0.006, 0.16, 1.15);
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || width;
      const h = container.clientHeight || height;
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener('resize', handleResize);

    // Animation Loop with Smooth Exponential Damping & Software WebGL Pacing
    let frameId = 0;
    let disposed = false;
    let elapsed = 0;
    let lastTestFlip = -1;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 75);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      elapsed += delta;

      if (!prefersReducedMotion) {
        if (autoOrbitRef.current && !isDragging) {
          targetYaw += delta * 0.2;
        }
        currentYaw = THREE.MathUtils.damp(currentYaw, targetYaw, 8, delta);
        currentPitch = THREE.MathUtils.damp(currentPitch, targetPitch, 8, delta);
        applyCameraOrbit(currentYaw, currentPitch);

        const activeMode = simModeRef.current;
        const activeQueue = queueRef.current;

        if (activeMode === 'selftest') {
          const flip = Math.floor(elapsed * 1.2) % 2;
          if (flip !== lastTestFlip) {
            lastTestFlip = flip;
            drawScreens(activeQueue, 'selftest', elapsed);
          }
        }

        // Update 4-channel Breadboard LEDs + Arduino TX Serial Blink
        const pulse = 0.85 + 0.15 * Math.sin(elapsed * 5);
        const testOn = Math.floor(elapsed * 1.2) % 2 === 0;
        ledObjects.forEach((led) => {
          const isOn =
            activeMode === 'selftest' ? testOn : activeQueue.includes(led.seat);
          led.bulbMat.emissiveIntensity = isOn ? 2.4 * pulse : 0.12;
          led.haloMat.opacity = isOn ? 0.34 * pulse : 0;
          led.haloMesh.scale.setScalar(isOn ? 1 + 0.08 * Math.sin(elapsed * 6) : 0.5);
        });

        txLedMat.emissiveIntensity =
          activeQueue.length > 0 || activeMode === 'selftest'
            ? (Math.sin(elapsed * 14) > 0.2 ? 2.2 : 0.25)
            : 0.15;
      }

      renderer.render(scene, camera);

      if (prefersReducedMotion) return;
      if (isSoftwareGl) afterDraw(tick);
      else frameId = window.requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).geometry.dispose();
        }
      });
      disposables.forEach((d) => d.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-[380px] sm:h-[450px] rounded-3xl border border-white/90 bg-[linear-gradient(145deg,rgba(255,255,255,0.88)_0%,rgba(252,231,243,0.72)_48%,rgba(243,232,255,0.82)_100%)] shadow-[0_18px_50px_rgba(168,85,247,0.18),0_6px_24px_rgba(244,114,182,0.14)] overflow-hidden">
      <div
        ref={mountRef}
        aria-label="Interactive 3D SYGE DTI Arduino Smart Electronics System — drag to rotate"
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* Minimal Top HUD Header (No side-panel clutter, static indicator) */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/92 border border-purple-200/80 text-[11px] font-mono text-[#3b0764] shadow-sm">
          <span className="w-2 h-2 rounded-full bg-[#be185d]" />
          <span>SYGE · Interactive 3D Arduino &amp; LCD Rig</span>
        </span>
        <span className="px-2.5 py-1 rounded-full bg-white/88 border border-purple-200/70 text-[11px] font-mono text-[#6b21a8]">
          Drag 360° · Tap S1–S4 to test
        </span>
      </div>

      {/* Unified Compact Bottom Dock */}
      <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex justify-center">
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-3 py-2 rounded-2xl bg-white/94 border border-purple-200/90 shadow-lg max-w-full">
          {SEAT_IDS.map((seat, idx) => {
            const active = simMode === 'selftest' || queue.includes(seat);
            const dotColors = ['bg-blue-500', 'bg-emerald-500', 'bg-amber-400', 'bg-rose-500'];
            return (
              <button
                key={seat}
                type="button"
                onClick={() => toggleSeat(seat)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer border ${
                  active
                    ? 'bg-gradient-to-r from-[#581c87] to-[#be185d] text-white border-transparent shadow-sm'
                    : 'bg-purple-50/70 text-[#3b0764] border-purple-200 hover:bg-purple-100/70'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${dotColors[idx]}`} />
                <span>{seat}</span>
              </button>
            );
          })}

          <span aria-hidden="true" className="hidden sm:inline-block w-px h-5 bg-purple-200 mx-0.5" />

          <button
            type="button"
            onClick={() => setSimMode((m) => (m === 'selftest' ? 'live' : 'selftest'))}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
              simMode === 'selftest'
                ? 'bg-emerald-600 text-white border-transparent'
                : 'bg-white text-[#3b0764] border-purple-200 hover:bg-purple-50'
            }`}
          >
            {simMode === 'selftest' ? (
              <Square className="w-3 h-3" />
            ) : (
              <Sparkles className="w-3 h-3 text-[#be185d]" />
            )}
            <span>{simMode === 'selftest' ? 'Stop Self-Test' : 'LED Self-Test'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSimMode('live')}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
              simMode === 'live'
                ? 'bg-purple-100 text-[#3b0764] border-purple-300'
                : 'bg-white text-[#58296e] border-purple-200 hover:bg-purple-50'
            }`}
          >
            <Play className="w-3 h-3" />
            <span>Auto Demo</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoOrbit((prev) => !prev)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
              autoOrbit
                ? 'bg-white text-[#3b0764] border-purple-300'
                : 'bg-white/70 text-[#58296e] border-purple-200'
            }`}
          >
            <Orbit className="w-3.5 h-3.5 text-[#be185d]" />
            <span className="hidden sm:inline">{autoOrbit ? 'Orbit On' : 'Orbit Off'}</span>
          </button>

          <button
            type="button"
            onClick={() => setResetTick((t) => t + 1)}
            aria-label="Reset 3D camera angle"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-purple-200 text-xs font-medium text-[#3b0764] hover:bg-purple-50 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
