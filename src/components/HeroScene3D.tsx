import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function makeContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 8, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(23, 32, 56, 0.28)');
  grad.addColorStop(0.5, 'rgba(23, 32, 56, 0.12)');
  grad.addColorStop(1, 'rgba(23, 32, 56, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function HeroScene3D() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = Math.max(260, container.clientWidth);
    const height = Math.max(260, container.clientHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(0, 1.5, 8.2);
    camera.lookAt(0, 0.05, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Studio environment reflection
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // Warm key + cool hemisphere fill + rim light
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0xfef3c7, 1.15);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4d6, 2.2);
    keyLight.position.set(5, 7, 6);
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

    const rimLight = new THREE.DirectionalLight(0x67e8f9, 1.1);
    rimLight.position.set(-5, 3, -5);
    scene.add(rimLight);

    // Soft contact shadow directly under the floating assembly
    const shadowTex = makeContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.2, 5.2),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.72 }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.9;
    scene.add(shadowPlane);

    // Composite central Knowledge Core (multi-part hero group)
    const heroGroup = new THREE.Group();
    scene.add(heroGroup);

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.24,
      metalness: 0.82,
    });
    const purpleMat = new THREE.MeshStandardMaterial({
      color: 0x6c47ff,
      roughness: 0.32,
      metalness: 0.12,
    });
    const navyMat = new THREE.MeshStandardMaterial({
      color: 0x172038,
      roughness: 0.55,
      metalness: 0.35,
    });
    const cyanMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      roughness: 0.22,
      metalness: 0.2,
    });
    const whiteMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.38,
      metalness: 0.05,
    });

    // Core inner beveled cube
    const coreShape = new THREE.Shape();
    const s = 0.72;
    const r = 0.18;
    coreShape.moveTo(-s + r, -s);
    coreShape.lineTo(s - r, -s);
    coreShape.quadraticCurveTo(s, -s, s, -s + r);
    coreShape.lineTo(s, s - r);
    coreShape.quadraticCurveTo(s, s, s - r, s);
    coreShape.lineTo(-s + r, s);
    coreShape.quadraticCurveTo(-s, s, -s, s - r);
    coreShape.lineTo(-s, -s + r);
    coreShape.quadraticCurveTo(-s, -s, -s + r, -s);

    const coreGeo = new THREE.ExtrudeGeometry(coreShape, {
      depth: 1.04,
      bevelEnabled: true,
      bevelThickness: 0.2,
      bevelSize: 0.16,
      bevelSegments: 4,
    });
    coreGeo.center();
    const coreMesh = new THREE.Mesh(coreGeo, purpleMat);
    coreMesh.castShadow = true;
    heroGroup.add(coreMesh);

    // Visor screen face plate (playful bot face on the core!)
    const visorGeo = new THREE.BoxGeometry(1.12, 0.58, 0.14);
    const visorMesh = new THREE.Mesh(visorGeo, navyMat);
    visorMesh.position.set(0, 0.06, 0.72);
    heroGroup.add(visorMesh);

    // Expressive glowing eyes
    const eyeGeo = new THREE.SphereGeometry(0.11, 20, 20);
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.9,
      roughness: 0.15,
    });
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.27, 0.08, 0.78);
    leftEye.scale.set(1, 1.15, 0.5);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.27, 0.08, 0.78);
    rightEye.scale.set(1, 1.15, 0.5);
    heroGroup.add(leftEye, rightEye);

    // Side headphone-like ear hubs
    const earGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.2, 24);
    earGeo.rotateZ(Math.PI / 2);
    const leftEar = new THREE.Mesh(earGeo, goldMat);
    leftEar.position.set(-0.92, 0.05, 0);
    const rightEar = new THREE.Mesh(earGeo, goldMat);
    rightEar.position.set(0.92, 0.05, 0);
    heroGroup.add(leftEar, rightEar);

    // Top antenna + glowing beacon sphere
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.55, 16), navyMat);
    stem.position.set(0, 1.12, 0);
    const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 1), goldMat);
    tip.position.set(0, 1.48, 0);
    heroGroup.add(stem, tip);

    // Equatorial brass gimbal ring
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.055, 16, 72), goldMat);
    ring1.rotation.x = Math.PI * 0.44;
    ring1.rotation.y = Math.PI * 0.14;
    heroGroup.add(ring1);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.038, 12, 72), cyanMat);
    ring2.rotation.x = -Math.PI * 0.34;
    ring2.rotation.z = Math.PI * 0.18;
    heroGroup.add(ring2);

    // 6 Orbiting composite subject artifacts
    const orbitGroup = new THREE.Group();
    heroGroup.add(orbitGroup);

    const orbitPalette = [0x2563eb, 0x6c47ff, 0x10b981, 0xec4899, 0x06b6d4, 0xf97316];
    const orbitItems: THREE.Group[] = [];

    orbitPalette.forEach((hex, idx) => {
      const node = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.28,
        metalness: 0.18,
      });

      if (idx === 0) {
        // Math: stacked twin dice/cube + brass bar
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), mat);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.26), whiteMat);
        cap.position.y = 0.26;
        node.add(b, cap);
      } else if (idx === 1) {
        // Memory: fanned twin cards
        const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.52, 0.06), mat);
        const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.52, 0.06), whiteMat);
        c2.position.set(0.14, 0.04, -0.09);
        c2.rotation.z = -0.25;
        node.add(c1, c2);
      } else if (idx === 2) {
        // Logic: crystal octahedron + collar
        const o = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 0), mat);
        const collar = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 12, 28), goldMat);
        collar.rotation.x = Math.PI / 2;
        node.add(o, collar);
      } else if (idx === 3) {
        // Word: prism block + topper
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.42, 6), mat);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 10, 20), whiteMat);
        ring.position.y = 0.18;
        ring.rotation.x = Math.PI / 2;
        node.add(b, ring);
      } else if (idx === 4) {
        // Code: terminal frame
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.38, 0.12), navyMat);
        const screen = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.14), mat);
        node.add(frame, screen);
      } else {
        // Science: mini atom orb + ring
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 18), mat);
        const eRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.032, 10, 32), goldMat);
        eRing.rotation.x = 0.9;
        const eRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.032, 10, 32), cyanMat);
        eRing2.rotation.y = 1.1;
        node.add(orb, eRing, eRing2);
      }

      const angle = (idx / 6) * Math.PI * 2;
      node.position.set(Math.cos(angle) * 2.55, Math.sin(angle * 2) * 0.45, Math.sin(angle) * 2.15);
      node.userData = { baseAngle: angle, phase: idx * 1.1 };
      orbitGroup.add(node);
      orbitItems.push(node);
    });

    // Pointer parallax state
    const pointerTarget = { x: 0, y: 0 };
    const pointerSmooth = { x: 0, y: 0 };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerTarget.x = ((e.clientX - rect.left) / rect.width - 0.5) * 0.55;
      pointerTarget.y = ((e.clientY - rect.top) / rect.height - 0.5) * 0.35;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = Math.max(240, container.clientWidth);
      const h = Math.max(240, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let frameId = 0;
    let disposed = false;
    let elapsed = 0;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || !gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      if (!prefersReduced) {
        elapsed += dt;
      }

      const damp = 1 - Math.exp(-5 * dt);
      pointerSmooth.x += (pointerTarget.x - pointerSmooth.x) * damp;
      pointerSmooth.y += (pointerTarget.y - pointerSmooth.y) * damp;

      heroGroup.position.y = Math.sin(elapsed * 1.4) * 0.14;
      heroGroup.rotation.y = elapsed * 0.35 + pointerSmooth.x;
      heroGroup.rotation.x = pointerSmooth.y * 0.45 + Math.sin(elapsed * 0.9) * 0.05;

      ring1.rotation.z = elapsed * 0.35;
      ring2.rotation.y = -elapsed * 0.28;
      tip.rotation.y = elapsed * 1.4;

      for (const item of orbitItems) {
        const a = item.userData.baseAngle + elapsed * 0.48;
        item.position.set(
          Math.cos(a) * 2.55,
          Math.sin(a * 2 + item.userData.phase) * 0.42,
          Math.sin(a) * 2.0,
        );
        item.rotation.y = elapsed * 1.0 + item.userData.phase;
        item.rotation.x = Math.sin(elapsed * 0.8 + item.userData.phase) * 0.25;
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);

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
      shadowTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D GameMind knowledge mascot and orbiting learning icons"
      className="relative h-[320px] w-full select-none sm:h-[380px] lg:h-[430px]"
    />
  );
}
