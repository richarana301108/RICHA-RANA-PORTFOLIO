import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface Real3DChromeStageProps {
  variant?: 'pinkDouble' | 'silverHanging' | 'miniPink';
}

function createPuffyHeartGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  // Symmetric classic puffy heart centered around origin (upright in Y)
  shape.moveTo(0, -1.05);
  shape.bezierCurveTo(0.18, -0.82, 1.18, -0.22, 1.18, 0.45);
  shape.bezierCurveTo(1.18, 0.94, 0.72, 1.18, 0.34, 1.02);
  shape.bezierCurveTo(0.14, 0.93, 0.04, 0.78, 0, 0.68);
  shape.bezierCurveTo(-0.04, 0.78, -0.14, 0.93, -0.34, 1.02);
  shape.bezierCurveTo(-0.72, 1.18, -1.18, 0.94, -1.18, 0.45);
  shape.bezierCurveTo(-1.18, -0.22, -0.18, -0.82, 0, -1.05);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.46,
    bevelSize: 0.34,
    bevelSegments: 24,
    curveSegments: 48,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

function createFourPointStarGeometry(
  outerR = 0.55,
  innerR = 0.14,
  depth = 0.08
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const points = 8;
  for (let i = 0; i < points; i++) {
    const angle = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.06,
    bevelSegments: 8,
    curveSegments: 16,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

function buildChainSegment(length: number, material: THREE.Material): THREE.Group {
  const chainGroup = new THREE.Group();
  const linkGeo = new THREE.TorusGeometry(0.055, 0.015, 10, 20);
  const count = Math.max(4, Math.floor(length / 0.11));

  for (let i = 0; i < count; i++) {
    const link = new THREE.Mesh(linkGeo, material);
    link.position.y = i * 0.095;
    link.rotation.y = i % 2 === 0 ? 0 : Math.PI / 2;
    link.scale.set(0.72, 1.15, 0.72);
    chainGroup.add(link);
  }
  return chainGroup;
}

export function Real3DChromeStage({ variant = 'silverHanging' }: Real3DChromeStageProps) {
  const mountRef = useRef<HTMLDivElement>(null);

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

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    const cameraZ = variant === 'pinkDouble' ? 9.6 : variant === 'miniPink' ? 5.2 : 8.6;
    camera.position.set(0, 0, cameraZ);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Original Studio Environment Map for crisp mirror-chrome reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.035);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Original studio warm/cool key + dreamy pastel pink, lavender-purple & silver rim lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xc084fc, 1.55);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5fa, 2.6);
    keyLight.position.set(5, 7, 6);
    scene.add(keyLight);

    const pinkRim = new THREE.PointLight(0xf472b6, 18, 26);
    pinkRim.position.set(-6, 2, 4);
    scene.add(pinkRim);

    const purpleRim = new THREE.PointLight(0xa855f7, 16, 24);
    purpleRim.position.set(6, -1.5, 4);
    scene.add(purpleRim);

    // Original mirror liquid-chrome materials (iridescent pink-lavender & sterling silver)
    const mirrorChromeMat = new THREE.MeshPhysicalMaterial({
      color: 0xf5d0fe,
      metalness: 1.0,
      roughness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      iridescence: 1.0,
      iridescenceIOR: 1.42,
      iridescenceThicknessRange: [180, 560],
      envMapIntensity: 1.9,
    });

    const pinkChromeMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbcfe8,
      metalness: 1.0,
      roughness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      iridescence: 1.0,
      iridescenceIOR: 1.4,
      iridescenceThicknessRange: [180, 520],
      envMapIntensity: 1.9,
    });

    const brushedSilverMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.96,
      roughness: 0.2,
      envMapIntensity: 1.5,
    });

    const heartAssembly = new THREE.Group();
    const heartSpinGroup = new THREE.Group();
    heartAssembly.add(heartSpinGroup);
    scene.add(heartAssembly);

    let baseY = -0.3;

    if (variant === 'pinkDouble') {
      const heartGeo = createPuffyHeartGeometry();

      // Main puffy liquid-chrome heart
      const mainHeart = new THREE.Mesh(heartGeo, pinkChromeMat);
      mainHeart.position.set(-0.34, 0.12, -0.14);
      mainHeart.rotation.z = 0.16;
      mainHeart.scale.setScalar(0.92);
      heartSpinGroup.add(mainHeart);

      // Paired smaller puffy liquid-chrome heart nestled in front
      const pairedHeart = new THREE.Mesh(heartGeo, mirrorChromeMat);
      pairedHeart.position.set(0.54, -0.24, 0.36);
      pairedHeart.rotation.z = -0.22;
      pairedHeart.rotation.y = -0.16;
      pairedHeart.scale.setScalar(0.66);
      heartSpinGroup.add(pairedHeart);

      // Sweeping orbital chrome ring around both hearts
      const orbitRingGeo = new THREE.TorusGeometry(1.76, 0.042, 24, 110);
      const orbitRing = new THREE.Mesh(orbitRingGeo, brushedSilverMat);
      orbitRing.rotation.x = Math.PI * 0.43;
      orbitRing.rotation.y = -Math.PI * 0.14;
      orbitRing.rotation.z = 0.18;
      heartSpinGroup.add(orbitRing);

      // Orbiting 4-point chrome sparkle stars
      const starGeo = createFourPointStarGeometry(0.32, 0.085, 0.05);
      const leftStar = new THREE.Mesh(starGeo, mirrorChromeMat);
      leftStar.position.set(-1.52, 0.56, -0.32);
      leftStar.rotation.y = -0.35;
      heartSpinGroup.add(leftStar);

      const rightStar = new THREE.Mesh(starGeo, pinkChromeMat);
      rightStar.position.set(1.48, -0.52, 0.38);
      rightStar.scale.setScalar(0.78);
      rightStar.rotation.y = 0.35;
      heartSpinGroup.add(rightStar);

      // Tiny floating micro-hearts & glossy chrome pearls
      const pearlGeo = new THREE.SphereGeometry(0.085, 18, 18);
      const pearlA = new THREE.Mesh(pearlGeo, brushedSilverMat);
      pearlA.position.set(-1.12, -0.62, 0.72);
      heartSpinGroup.add(pearlA);

      const miniHeartA = new THREE.Mesh(heartGeo, pinkChromeMat);
      miniHeartA.position.set(1.28, 0.74, -0.22);
      miniHeartA.scale.setScalar(0.15);
      miniHeartA.rotation.z = -0.25;
      heartSpinGroup.add(miniHeartA);

      const miniHeartB = new THREE.Mesh(heartGeo, mirrorChromeMat);
      miniHeartB.position.set(-1.26, -0.82, 0.45);
      miniHeartB.scale.setScalar(0.12);
      miniHeartB.rotation.z = 0.28;
      heartSpinGroup.add(miniHeartB);
    } else if (variant === 'miniPink') {
      const heartGeo = createPuffyHeartGeometry();
      const charmMesh = new THREE.Mesh(heartGeo, pinkChromeMat);
      charmMesh.rotation.z = -0.08;
      heartSpinGroup.add(charmMesh);
    } else {
      const heartGeo = createPuffyHeartGeometry();
      const heartMesh = new THREE.Mesh(heartGeo, mirrorChromeMat);
      heartSpinGroup.add(heartMesh);

      const heartOrbitGeo = new THREE.TorusGeometry(1.55, 0.048, 20, 96);
      const heartOrbitMesh = new THREE.Mesh(heartOrbitGeo, brushedSilverMat);
      heartOrbitMesh.rotation.x = Math.PI * 0.42;
      heartOrbitMesh.rotation.y = Math.PI * 0.14;
      heartSpinGroup.add(heartOrbitMesh);

      const miniStarGeo = createFourPointStarGeometry(0.28, 0.075, 0.05);
      const orbitStar = new THREE.Mesh(miniStarGeo, mirrorChromeMat);
      orbitStar.position.set(1.48, 0.35, 0.45);
      heartSpinGroup.add(orbitStar);

      const heartBailGeo = new THREE.TorusGeometry(0.16, 0.035, 14, 32);
      const heartBail = new THREE.Mesh(heartBailGeo, brushedSilverMat);
      heartBail.position.set(0, 1.25, 0);
      heartSpinGroup.add(heartBail);

      const leftChain = buildChainSegment(3.6, brushedSilverMat);
      leftChain.position.set(0, 1.38, 0);
      heartAssembly.add(leftChain);
    }

    // Responsive placement
    const layoutObjects = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);

      if (variant === 'pinkDouble') {
        const halfHeight = 9.6 * Math.tan((20 * Math.PI) / 180);
        const halfWidth = halfHeight * aspect;
        const isMobile = w < 640;
        const isTablet = w >= 640 && w < 1024;

        if (isMobile) {
          baseY = halfHeight * 0.64;
          heartAssembly.position.set(-halfWidth * 0.5, baseY, 0);
          heartAssembly.scale.setScalar(0.46);
        } else if (isTablet) {
          baseY = halfHeight * 0.38;
          heartAssembly.position.set(-halfWidth * 0.62, baseY, 0);
          heartAssembly.scale.setScalar(0.68);
        } else {
          baseY = 0.25;
          heartAssembly.position.set(-Math.min(halfWidth * 0.62, 3.85), baseY, 0);
          heartAssembly.scale.setScalar(0.95);
        }
      } else if (variant === 'miniPink') {
        baseY = 0;
        heartAssembly.position.set(0, 0, 0);
        heartAssembly.scale.setScalar(0.72);
      } else {
        const isCompact = w < 380 || h < 280;
        const sculptureScale = isCompact ? 0.92 : 1.08;
        baseY = -0.3;
        heartAssembly.position.set(0, baseY, 0);
        heartAssembly.scale.setScalar(sculptureScale);
      }
    };

    layoutObjects(width, height);

    const handleResize = () => {
      if (!container) return;
      layoutObjects(container.clientWidth || width, container.clientHeight || height);
    };
    window.addEventListener('resize', handleResize);
    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(container);

    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      targetMouseX = (e.clientX / window.innerWidth - 0.5) * 0.75;
      targetMouseY = -(e.clientY / window.innerHeight - 0.5) * 0.45;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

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
          frameId = window.setTimeout(cb, 80);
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
      const elapsed = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        const spinSpeed = variant === 'miniPink' ? 1.15 : variant === 'pinkDouble' ? 0.85 : 0.78;
        heartSpinGroup.rotation.y += delta * spinSpeed;
        heartSpinGroup.rotation.z = Math.sin(elapsed * 0.9) * (variant === 'miniPink' ? 0.12 : 0.08);
        if (variant === 'pinkDouble') {
          heartSpinGroup.rotation.x = Math.sin(elapsed * 0.75) * 0.07;
          heartAssembly.position.y = baseY + Math.sin(elapsed * 1.45) * 0.12;
        } else if (variant === 'miniPink') {
          heartSpinGroup.rotation.x = Math.sin(elapsed * 1.1) * 0.08;
          heartAssembly.position.y = Math.sin(elapsed * 1.8) * 0.08;
        } else {
          heartAssembly.rotation.z = Math.sin(elapsed * 0.7) * 0.035;
        }

        const dampFactor = 1 - Math.exp(-4.5 * delta);
        currentMouseX += (targetMouseX - currentMouseX) * dampFactor;
        currentMouseY += (targetMouseY - currentMouseY) * dampFactor;
        camera.position.x = currentMouseX;
        camera.position.y = currentMouseY;
        camera.lookAt(0, 0, 0);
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
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);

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
  }, [variant]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[6] overflow-hidden"
    />
  );
}
