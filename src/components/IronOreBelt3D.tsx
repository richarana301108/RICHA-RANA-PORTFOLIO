import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Pause, Play, RotateCcw, Orbit } from 'lucide-react';

interface BeltCleat {
  mesh: THREE.Mesh;
  offset: number;
}

interface OreChunk {
  mesh: THREE.Mesh;
  progress: number;
  lateral: number;
  spinSpeed: number;
  baseScale: THREE.Vector3;
}

export function IronOreBelt3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [beltRunning, setBeltRunning] = useState(true);
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [resetTick, setResetTick] = useState(0);

  const beltRunningRef = useRef(beltRunning);
  const autoOrbitRef = useRef(autoOrbit);
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    beltRunningRef.current = beltRunning;
  }, [beltRunning]);

  useEffect(() => {
    autoOrbitRef.current = autoOrbit;
  }, [autoOrbit]);

  useEffect(() => {
    if (resetTick > 0) {
      resetCameraRef.current?.();
    }
  }, [resetTick]);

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
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    let sphericalYaw = 0.52;
    let sphericalPitch = 0.44;
    const cameraRadius = 9.4;

    const updateCameraFromOrbit = () => {
      const cosP = Math.cos(sphericalPitch);
      camera.position.set(
        cameraRadius * Math.sin(sphericalYaw) * cosP,
        cameraRadius * Math.sin(sphericalPitch) + 0.35,
        cameraRadius * Math.cos(sphericalYaw) * cosP
      );
      camera.lookAt(0.1, -0.05, 0);
    };
    updateCameraFromOrbit();

    resetCameraRef.current = () => {
      sphericalYaw = 0.52;
      sphericalPitch = 0.44;
      updateCameraFromOrbit();
    };

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Studio key + dreamy pink-lavender rim lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xc084fc, 1.45);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff8fc, 2.4);
    keyLight.position.set(6, 9, 7);
    scene.add(keyLight);

    const pinkRim = new THREE.PointLight(0xf472b6, 16, 26);
    pinkRim.position.set(-6, 3, 5);
    scene.add(pinkRim);

    const purpleRim = new THREE.PointLight(0xa855f7, 15, 24);
    purpleRim.position.set(6, -1, -5);
    scene.add(purpleRim);

    // Materials matching Chrome Hearts industrial-luxury aesthetic
    const brushedChromeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.22,
      envMapIntensity: 1.5,
    });

    const purpleAnodizedMat = new THREE.MeshPhysicalMaterial({
      color: 0x7e22ce,
      metalness: 0.85,
      roughness: 0.2,
      clearcoat: 0.9,
      envMapIntensity: 1.4,
    });

    const roseChromeAccentMat = new THREE.MeshPhysicalMaterial({
      color: 0xf472b6,
      metalness: 0.88,
      roughness: 0.16,
      clearcoat: 1.0,
      envMapIntensity: 1.5,
    });

    const beltRubberMat = new THREE.MeshStandardMaterial({
      color: 0x261033,
      metalness: 0.25,
      roughness: 0.72,
    });

    const chuteGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xf5d0fe,
      metalness: 0.15,
      roughness: 0.08,
      transmission: 0.45,
      transparent: true,
      opacity: 0.55,
    });

    const ironOreMat = new THREE.MeshStandardMaterial({
      color: 0x6b2d3c,
      metalness: 0.72,
      roughness: 0.42,
      flatShading: true,
      envMapIntensity: 1.25,
    });

    // Root conveyor assembly (slightly inclined for gravity-assisted iron ore transfer)
    const systemGroup = new THREE.Group();
    scene.add(systemGroup);

    const conveyorBed = new THREE.Group();
    conveyorBed.rotation.z = -0.09; // Gentle downward transfer slope toward discharge
    conveyorBed.position.set(-0.15, 0.12, 0);
    systemGroup.add(conveyorBed);

    const beltLength = 5.0; // Center-to-center between tail (-2.5) and head (+2.5) pulleys
    const halfLen = beltLength / 2;
    const pulleyRadius = 0.28;
    const beltWidth = 1.28;

    // 1. Support Legs & Base Frame (grounded under inclined bed)
    const legPositions: Array<[number, number, number]> = [
      [-2.1, -0.78, 0.76],
      [-2.1, -0.78, -0.76],
      [1.8, -0.96, 0.76],
      [1.8, -0.96, -0.76],
    ];
    legPositions.forEach(([lx, ly, lz], idx) => {
      const legHeight = idx < 2 ? 1.55 : 1.18;
      const legGeo = new THREE.BoxGeometry(0.11, legHeight, 0.11);
      const leg = new THREE.Mesh(legGeo, brushedChromeMat);
      leg.position.set(lx, ly, lz);
      systemGroup.add(leg);

      const footGeo = new THREE.CylinderGeometry(0.14, 0.16, 0.06, 16);
      const foot = new THREE.Mesh(footGeo, purpleAnodizedMat);
      foot.position.set(lx, -1.55, lz);
      systemGroup.add(foot);
    });

    // Cross braces between front & back legs
    const braceGeo = new THREE.BoxGeometry(0.08, 0.08, 1.56);
    [-2.1, 1.8].forEach((bx) => {
      const brace = new THREE.Mesh(braceGeo, brushedChromeMat);
      brace.position.set(bx, -1.15, 0);
      systemGroup.add(brace);
    });

    // Longitudinal side frame rails on conveyorBed
    const railGeo = new THREE.BoxGeometry(beltLength + 0.5, 0.18, 0.09);
    [-0.74, 0.74].forEach((rz) => {
      const rail = new THREE.Mesh(railGeo, brushedChromeMat);
      rail.position.set(0, -0.04, rz);
      conveyorBed.add(rail);

      // Protective rose-chrome trim strip along outer rail
      const trimGeo = new THREE.BoxGeometry(beltLength + 0.35, 0.04, 0.025);
      const trim = new THREE.Mesh(trimGeo, roseChromeAccentMat);
      trim.position.set(0, 0.01, rz + (rz > 0 ? 0.05 : -0.05));
      conveyorBed.add(trim);
    });

    // Skirtboard containment walls along the loading/transfer zone
    const skirtGeo = new THREE.BoxGeometry(beltLength - 0.1, 0.26, 0.04);
    [-0.64, 0.64].forEach((sz) => {
      const skirt = new THREE.Mesh(skirtGeo, chuteGlassMat);
      skirt.position.set(0, pulleyRadius + 0.14, sz);
      conveyorBed.add(skirt);
    });

    // 2. Drive Drums (Head & Tail) + Intermediate Idler Rollers
    const rotatingRollers: THREE.Mesh[] = [];
    const drumGeo = new THREE.CylinderGeometry(pulleyRadius, pulleyRadius, beltWidth + 0.16, 28);
    drumGeo.rotateX(Math.PI / 2);

    [-halfLen, halfLen].forEach((px) => {
      const drum = new THREE.Mesh(drumGeo, brushedChromeMat);
      drum.position.set(px, 0, 0);
      conveyorBed.add(drum);
      rotatingRollers.push(drum);

      // Purple anodized bearing hubs on drum ends
      const hubGeo = new THREE.CylinderGeometry(0.11, 0.11, beltWidth + 0.36, 16);
      hubGeo.rotateX(Math.PI / 2);
      const hub = new THREE.Mesh(hubGeo, purpleAnodizedMat);
      hub.position.set(px, 0, 0);
      conveyorBed.add(hub);
    });

    // Drive motor & gearbox mounted on head pulley side
    const motorHousing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.56, 20),
      purpleAnodizedMat
    );
    motorHousing.rotation.x = Math.PI / 2;
    motorHousing.position.set(halfLen, -0.04, 0.98);
    conveyorBed.add(motorHousing);

    // 9 intermediate carrier rollers
    const idlerGeo = new THREE.CylinderGeometry(0.085, 0.085, beltWidth + 0.06, 16);
    idlerGeo.rotateX(Math.PI / 2);
    for (let i = 0; i < 9; i++) {
      const rx = -halfLen + 0.5 + i * ((beltLength - 1.0) / 8);
      const roller = new THREE.Mesh(idlerGeo, brushedChromeMat);
      roller.position.set(rx, pulleyRadius - 0.085, 0);
      conveyorBed.add(roller);
      rotatingRollers.push(roller);
    }

    // 3. Continuous Belt Body + Moving Chrome Cleats
    const beltCoreGeo = new THREE.BoxGeometry(beltLength, 0.05, beltWidth);
    const topBelt = new THREE.Mesh(beltCoreGeo, beltRubberMat);
    topBelt.position.set(0, pulleyRadius, 0);
    conveyorBed.add(topBelt);

    const bottomBelt = new THREE.Mesh(beltCoreGeo, beltRubberMat);
    bottomBelt.position.set(0, -pulleyRadius, 0);
    conveyorBed.add(bottomBelt);

    const endWrapGeo = new THREE.CylinderGeometry(
      pulleyRadius + 0.025,
      pulleyRadius + 0.025,
      beltWidth,
      24,
      1,
      true
    );
    endWrapGeo.rotateX(Math.PI / 2);
    [-halfLen, halfLen].forEach((px) => {
      const wrap = new THREE.Mesh(endWrapGeo, beltRubberMat);
      wrap.position.set(px, 0, 0);
      conveyorBed.add(wrap);
    });

    // 3b. Overhead USB Inspection Camera Gantry & Monitoring Zone (BeltGuard AI)
    const gantryGroup = new THREE.Group();
    const postGeo = new THREE.BoxGeometry(0.08, 1.35, 0.08);
    [-0.78, 0.78].forEach((gz) => {
      const post = new THREE.Mesh(postGeo, brushedChromeMat);
      post.position.set(0.1, 0.72, gz);
      gantryGroup.add(post);
    });
    const crossBar = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 1.66), brushedChromeMat);
    crossBar.position.set(0.1, 1.38, 0);
    gantryGroup.add(crossBar);

    const cameraBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.2, 0.24),
      purpleAnodizedMat
    );
    cameraBody.position.set(0.1, 1.24, 0);
    gantryGroup.add(cameraBody);

    const cameraLens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.09, 0.09, 16),
      brushedChromeMat
    );
    cameraLens.position.set(0.1, 1.11, 0);
    gantryGroup.add(cameraLens);

    const scanBeamMat = new THREE.MeshBasicMaterial({
      color: 0xf472b6,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
    });
    const scanBeam = new THREE.Mesh(
      new THREE.ConeGeometry(0.62, 0.84, 4, 1, true),
      scanBeamMat
    );
    scanBeam.rotation.y = Math.PI / 4;
    scanBeam.position.set(0.1, 0.7, 0);
    gantryGroup.add(scanBeam);
    conveyorBed.add(gantryGroup);

    // Side-mounted ADXL345 Vibration, VL53L0X Alignment & Emergency Stop Modules
    const sensorMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      metalness: 0.6,
      roughness: 0.3,
    });
    const vibrationSensor = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.08), sensorMat);
    vibrationSensor.position.set(-0.95, 0.1, 0.8);
    conveyorBed.add(vibrationSensor);

    [-0.68, 0.68].forEach((az) => {
      const alignNode = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.08), sensorMat);
      alignNode.position.set(1.25, 0.44, az);
      conveyorBed.add(alignNode);
    });

    const eStopBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.24, 0.14),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.3, roughness: 0.45 })
    );
    eStopBox.position.set(1.45, -0.04, 0.85);
    conveyorBed.add(eStopBox);

    const eStopBtn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.07, 0.08, 16),
      new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.3, roughness: 0.35 })
    );
    eStopBtn.rotation.x = Math.PI / 2;
    eStopBtn.position.set(1.45, -0.04, 0.94);
    conveyorBed.add(eStopBtn);

    // Moving belt cleats tracing the full stadium/capsule loop
    const cleats: BeltCleat[] = [];
    const cleatCount = 24;
    const arcLen = Math.PI * (pulleyRadius + 0.03);
    const totalLoop = 2 * beltLength + 2 * arcLen;
    const cleatGeo = new THREE.BoxGeometry(0.055, 0.045, beltWidth - 0.08);
    const jointGeo = new THREE.BoxGeometry(0.18, 0.052, beltWidth - 0.04);

    for (let i = 0; i < cleatCount; i++) {
      // Cleat #0 represents the highlighted Belt Joint Splice under inspection
      const mesh = new THREE.Mesh(
        i === 0 ? jointGeo : cleatGeo,
        i === 0 ? purpleAnodizedMat : i % 2 === 0 ? brushedChromeMat : roseChromeAccentMat
      );
      conveyorBed.add(mesh);
      cleats.push({ mesh, offset: (i / cleatCount) * totalLoop });
    }

    const positionCleatOnLoop = (mesh: THREE.Mesh, dist: number) => {
      const d = ((dist % totalLoop) + totalLoop) % totalLoop;
      const r = pulleyRadius + 0.032;
      if (d < beltLength) {
        // Upper run: -halfLen -> +halfLen
        mesh.position.set(-halfLen + d, r, 0);
        mesh.rotation.z = 0;
      } else if (d < beltLength + arcLen) {
        // Head pulley arc
        const theta = Math.PI / 2 - ((d - beltLength) / arcLen) * Math.PI;
        mesh.position.set(halfLen + Math.cos(theta) * r, Math.sin(theta) * r, 0);
        mesh.rotation.z = theta - Math.PI / 2;
      } else if (d < 2 * beltLength + arcLen) {
        // Lower return run: +halfLen -> -halfLen
        const backDist = d - (beltLength + arcLen);
        mesh.position.set(halfLen - backDist, -r, 0);
        mesh.rotation.z = Math.PI;
      } else {
        // Tail pulley arc
        const arcDist = d - (2 * beltLength + arcLen);
        const theta = -Math.PI / 2 - (arcDist / arcLen) * Math.PI;
        mesh.position.set(-halfLen + Math.cos(theta) * r, Math.sin(theta) * r, 0);
        mesh.rotation.z = theta - Math.PI / 2;
      }
    };

    // 4. Input Feed Hopper (Left) & Transfer Discharge Chute + Receiving Bin (Right)
    const feedHopper = new THREE.Group();
    feedHopper.position.set(-2.05, 1.15, 0);
    const hopperBodyGeo = new THREE.CylinderGeometry(0.75, 0.34, 0.85, 4);
    hopperBodyGeo.rotateY(Math.PI / 4);
    const hopperBody = new THREE.Mesh(hopperBodyGeo, purpleAnodizedMat);
    feedHopper.add(hopperBody);

    const hopperRimGeo = new THREE.BoxGeometry(1.16, 0.08, 1.16);
    const hopperRim = new THREE.Mesh(hopperRimGeo, brushedChromeMat);
    hopperRim.position.y = 0.43;
    feedHopper.add(hopperRim);
    systemGroup.add(feedHopper);

    // Receiving Transfer Chute & Bin on discharge end
    const dischargeGroup = new THREE.Group();
    dischargeGroup.position.set(2.85, -0.95, 0);

    const chutePlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.06, 1.25),
      brushedChromeMat
    );
    chutePlate.position.set(-0.22, 0.45, 0);
    chutePlate.rotation.z = -0.68;
    dischargeGroup.add(chutePlate);

    const binBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.72, 1.38),
      purpleAnodizedMat
    );
    binBase.position.set(0.18, -0.24, 0);
    dischargeGroup.add(binBase);

    const binRim = new THREE.Mesh(
      new THREE.BoxGeometry(1.24, 0.08, 1.46),
      brushedChromeMat
    );
    binRim.position.set(0.18, 0.14, 0);
    dischargeGroup.add(binRim);
    systemGroup.add(dischargeGroup);

    // 5. Iron Ore Chunks Transferring from Hopper -> Moving Belt -> Discharge Bin
    const oreGeo = new THREE.DodecahedronGeometry(0.145, 0);
    const oreChunks: OreChunk[] = [];
    const oreCount = 18;

    for (let i = 0; i < oreCount; i++) {
      const mesh = new THREE.Mesh(oreGeo, ironOreMat);
      const sx = 0.78 + ((i * 37) % 45) / 100;
      const sy = 0.65 + ((i * 53) % 40) / 100;
      const sz = 0.75 + ((i * 29) % 45) / 100;
      const baseScale = new THREE.Vector3(sx, sy, sz);
      mesh.scale.copy(baseScale);
      mesh.rotation.set(i * 0.7, i * 1.1, i * 0.4);
      systemGroup.add(mesh);

      oreChunks.push({
        mesh,
        progress: i / oreCount,
        lateral: (((i * 73) % 100) / 100 - 0.5) * 0.72,
        spinSpeed: 0.6 + ((i * 19) % 10) * 0.15,
        baseScale,
      });
    }

    const updateOreChunk = (chunk: OreChunk, delta: number, isMoving: boolean) => {
      if (isMoving) {
        chunk.progress = (chunk.progress + delta * 0.155) % 1.0;
      }
      const p = chunk.progress;

      if (p < 0.12) {
        // Dropping from Feed Hopper onto tail end of moving belt
        const t = p / 0.12;
        const dropY = THREE.MathUtils.lerp(1.1, 0.78, t * t);
        const x = THREE.MathUtils.lerp(-2.05, -1.95, t);
        chunk.mesh.position.set(x, dropY, chunk.lateral * 0.65);
        chunk.mesh.scale.copy(chunk.baseScale).multiplyScalar(THREE.MathUtils.lerp(0.65, 1.0, t));
      } else if (p < 0.82) {
        // Riding along the inclined conveyor belt
        const t = (p - 0.12) / 0.7;
        const localX = THREE.MathUtils.lerp(-1.82, halfLen, t);
        const angle = conveyorBed.rotation.z;
        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);
        const localY = pulleyRadius + 0.13;
        const worldX = conveyorBed.position.x + localX * cosA - localY * sinA;
        const worldY = conveyorBed.position.y + localX * sinA + localY * cosA;
        chunk.mesh.position.set(worldX, worldY, chunk.lateral);
        chunk.mesh.scale.copy(chunk.baseScale);
      } else {
        // Cascading off head pulley down transfer chute into receiving bin
        const t = (p - 0.82) / 0.18;
        const startX = 2.35;
        const startY = 0.22;
        const x = startX + t * 0.68;
        const y = startY - t * t * 1.15;
        chunk.mesh.position.set(x, y, chunk.lateral * 0.85);
        chunk.mesh.scale.copy(chunk.baseScale).multiplyScalar(THREE.MathUtils.lerp(1.0, 0.4, Math.max(0, (t - 0.65) / 0.35)));
        if (isMoving) {
          chunk.mesh.rotation.z -= delta * chunk.spinSpeed * 4;
          chunk.mesh.rotation.x += delta * chunk.spinSpeed * 2.5;
        }
      }
    };

    // Initial placement for cleats & ore
    cleats.forEach((c) => positionCleatOnLoop(c.mesh, c.offset));
    oreChunks.forEach((chunk) => updateOreChunk(chunk, 0, false));

    // Pointer Drag Orbit (touch & mouse friendly, does not trap wheel scroll)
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
      sphericalYaw -= dx * 0.008;
      sphericalPitch = THREE.MathUtils.clamp(sphericalPitch + dy * 0.006, 0.14, 1.18);
      updateCameraFromOrbit();
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);

    // Resize handling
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

    // Animation loop with software WebGL pacing
    let frameId = 0;
    let disposed = false;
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
      const beltSpeed = 1.65;

      if (!prefersReducedMotion) {
        if (beltRunningRef.current) {
          rotatingRollers.forEach((roller, idx) => {
            const mult = idx < 2 ? 1.0 : 2.8;
            roller.rotation.z -= delta * beltSpeed * mult;
          });

          cleats.forEach((c) => {
            c.offset = (c.offset + delta * beltSpeed) % totalLoop;
            positionCleatOnLoop(c.mesh, c.offset);
          });

          oreChunks.forEach((chunk) => updateOreChunk(chunk, delta, true));
        }

        if (autoOrbitRef.current && !isDragging) {
          sphericalYaw += delta * 0.24;
          updateCameraFromOrbit();
        }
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
          const mesh = obj as THREE.Mesh;
          mesh.geometry.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material.dispose();
          }
        }
      });
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-[360px] sm:h-[430px] rounded-3xl border border-white/90 bg-[linear-gradient(145deg,rgba(255,255,255,0.88)_0%,rgba(252,231,243,0.74)_48%,rgba(243,232,255,0.82)_100%)] shadow-[0_18px_50px_rgba(168,85,247,0.18),0_6px_24px_rgba(244,114,182,0.14)] overflow-hidden">
      <div
        ref={mountRef}
        aria-label="Interactive 3D Iron Ore Transfer Conveyor Belt Model — drag to rotate"
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* Top HUD Label */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 border border-purple-200/80 text-[11px] font-mono text-[#3b0764] shadow-sm">
          <span
            className={`w-2 h-2 rounded-full ${
              beltRunning ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
            }`}
          />
          <span>Team RuptureX · Live 3D Iron Ore Belt</span>
        </span>
        <span className="px-2.5 py-1 rounded-full bg-white/85 border border-purple-200/70 text-[11px] font-mono text-[#6b21a8]">
          Drag to inspect 360°
        </span>
      </div>

      {/* Bottom Interactive Controls */}
      <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={() => setBeltRunning((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gradient-to-r from-[#581c87] via-[#be185d] to-[#6b21a8] text-white text-xs font-semibold hover:brightness-110 transition-all cursor-pointer shadow-md"
          >
            {beltRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{beltRunning ? 'Pause Belt' : 'Run Belt'}</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoOrbit((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer shadow-sm ${
              autoOrbit
                ? 'bg-white/95 border-purple-300 text-[#3b0764]'
                : 'bg-white/80 border-purple-200 text-[#58296e]'
            }`}
          >
            <Orbit className="w-3.5 h-3.5 text-[#be185d]" />
            <span>{autoOrbit ? 'Auto-Orbit On' : 'Auto-Orbit Off'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setResetTick((t) => t + 1)}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/90 border border-purple-200 text-xs font-medium text-[#3b0764] hover:bg-white transition-colors cursor-pointer shadow-sm"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Angle</span>
        </button>
      </div>
    </div>
  );
}
