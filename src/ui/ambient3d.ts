/**
 * Fluid ambient 3D layer for the academy shell.
 *
 * This is decoration only. It draws a morphing technical lattice inside the
 * existing top bar: a flowing wireframe surface, orbiting rings, a particle
 * halo and a shockwave that answers clicks, scrolling and route changes.
 * It never reads course data, changes routes or becomes clickable itself.
 *
 * Three.js is imported lazily and only on fine-pointer desktop viewports.
 * Touch devices keep native scrolling and the bottom bar stays authoritative.
 * A reduced-motion preference prevents the module from mounting at all, and
 * revoking that preference while the page is open tears the scene down.
 */

import gsap from "gsap";
import type * as THREE from "three";
import { prefersReducedMotion } from "./motion";

type ThreeRuntime = typeof import("three");
type Disposable = { dispose(): void };

interface Ring {
  line: THREE.LineLoop;
  material: THREE.LineBasicMaterial;
}

interface Parts {
  root: THREE.Group;
  surfaceGeometry: THREE.PlaneGeometry;
  basePositions: Float32Array;
  surfaceMaterial: THREE.MeshBasicMaterial;
  nodeMaterial: THREE.PointsMaterial;
  core: THREE.LineSegments;
  coreMaterial: THREE.LineBasicMaterial;
  rings: Ring[];
  halo: THREE.Points;
  haloMaterial: THREE.PointsMaterial;
  traceMaterial: THREE.LineBasicMaterial;
  shock: Ring;
}

const TOPBAR = "#topbar";
const HOST_CLASS = "ambient-3d";
const RING_SEGMENTS = 96;
const HALO_COUNT = 140;

let generation = 0;
let teardown: (() => void) | null = null;

function supportsWebGl(): boolean {
  try {
    const probe = document.createElement("canvas");
    const context = probe.getContext("webgl2") ?? probe.getContext("webgl");
    if (!context) return false;
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function allowed(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  if (typeof document === "undefined" || document.hidden) return false;
  if (prefersReducedMotion()) return false;
  if (!window.matchMedia("(min-width: 1024px)").matches) return false;
  if (!window.matchMedia("(pointer: fine)").matches) return false;
  return supportsWebGl();
}

function makeRing(runtime: ThreeRuntime, radius: number, color: number): Ring {
  const points: THREE.Vector3[] = [];
  for (let i = 0; i < RING_SEGMENTS; i += 1) {
    const angle = (i / RING_SEGMENTS) * Math.PI * 2;
    points.push(new runtime.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, 0));
  }
  const geometry = new runtime.BufferGeometry().setFromPoints(points);
  const material = new runtime.LineBasicMaterial({
    color,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  return { line: new runtime.LineLoop(geometry, material), material };
}

async function start(token: number): Promise<void> {
  const topbar = document.querySelector<HTMLElement>(TOPBAR);
  if (!topbar) return;

  const host = document.createElement("div");
  host.className = HOST_CLASS;
  host.setAttribute("aria-hidden", "true");
  const canvas = document.createElement("canvas");
  host.appendChild(canvas);
  topbar.appendChild(host);

  let disposed = false;
  let renderer: THREE.WebGLRenderer | null = null;
  let camera: THREE.PerspectiveCamera | null = null;
  let scene: THREE.Scene | null = null;
  let parts: Parts | null = null;
  let tick: ((time: number) => void) | null = null;
  let resizeObserver: ResizeObserver | null = null;
  let onResize: (() => void) | null = null;
  let baseScale = 0.82;
  const disposables: Disposable[] = [];

  const target = { x: 0, y: 0 };
  const eased = { x: 0, y: 0 };
  const entry = { progress: 0 };
  const shockState = { scale: 0.25, opacity: 0 };
  let pulse = 0;
  let scrollImpulse = 0;
  let lastScrollY = window.scrollY;
  let lastShock = 0;

  const fireShock = (strength: number): void => {
    if (disposed) return;
    const now = performance.now();
    if (now - lastShock < 240) return;
    lastShock = now;
    pulse = Math.max(pulse, strength);
    gsap.killTweensOf(shockState);
    shockState.scale = 0.25;
    shockState.opacity = 0.7 * strength;
    gsap.to(shockState, { scale: 1.9, duration: 1.05, ease: "power2.out" });
    gsap.to(shockState, { opacity: 0, duration: 1.05, ease: "power1.out" });
  };

  const onPointerMove = (event: PointerEvent): void => {
    if (event.pointerType === "touch") return;
    const rect = topbar.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    target.x = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
    target.y = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
  };

  const onPointerDown = (event: PointerEvent): void => {
    if (event.pointerType === "touch") return;
    fireShock(0.75);
  };

  const onScroll = (): void => {
    const y = window.scrollY;
    const delta = y - lastScrollY;
    lastScrollY = y;
    scrollImpulse = Math.max(-1, Math.min(1, scrollImpulse + delta * 0.02));
    if (Math.abs(delta) > 42) fireShock(0.45);
  };

  const onHashChange = (): void => {
    fireShock(1);
  };

  const kill = (): void => {
    if (disposed) return;
    disposed = true;
    if (tick) gsap.ticker.remove(tick);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("hashchange", onHashChange);
    if (onResize) window.removeEventListener("resize", onResize);
    resizeObserver?.disconnect();
    gsap.killTweensOf(entry);
    gsap.killTweensOf(shockState);
    for (const item of disposables) item.dispose();
    renderer?.dispose();
    host.remove();
  };
  teardown = kill;

  try {
    const THREE_RUNTIME = await import("three");
    if (disposed || token !== generation) {
      kill();
      return;
    }

    renderer = new THREE_RUNTIME.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    camera = new THREE_RUNTIME.PerspectiveCamera(38, 1, 0.1, 30);
    camera.position.set(0, 0, 5.2);
    scene = new THREE_RUNTIME.Scene();

    const root = new THREE_RUNTIME.Group();
    root.position.x = 0.72;
    root.rotation.y = -0.5;
    scene.add(root);

    // The fluid surface: a wireframe grid whose vertices breathe in waves.
    // The same geometry carries node points, so the lattice reads as both a
    // field and a network without a second draw call's worth of bookkeeping.
    const surfaceGeometry = new THREE_RUNTIME.PlaneGeometry(3.8, 2.0, 34, 18);
    const basePositions = new Float32Array(surfaceGeometry.attributes.position.array);
    const surfaceMaterial = new THREE_RUNTIME.MeshBasicMaterial({
      color: 0x1f4fd8,
      wireframe: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const surface = new THREE_RUNTIME.Mesh(surfaceGeometry, surfaceMaterial);
    root.add(surface);

    const nodeMaterial = new THREE_RUNTIME.PointsMaterial({
      color: 0xc8f36a,
      size: 0.03,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      sizeAttenuation: true,
    });
    root.add(new THREE_RUNTIME.Points(surfaceGeometry, nodeMaterial));

    // A faceted core gives the eye a fixed centre while the field flows.
    const coreGeometry = new THREE_RUNTIME.IcosahedronGeometry(0.44, 1);
    const coreWire = new THREE_RUNTIME.WireframeGeometry(coreGeometry);
    const coreMaterial = new THREE_RUNTIME.LineBasicMaterial({
      color: 0xc8f36a,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const core = new THREE_RUNTIME.LineSegments(coreWire, coreMaterial);
    core.position.z = 0.14;
    root.add(core);

    // Three differently tilted orbits make the depth legible at a glance.
    const rings = [
      makeRing(THREE_RUNTIME, 0.72, 0x1f4fd8),
      makeRing(THREE_RUNTIME, 0.94, 0xc8f36a),
      makeRing(THREE_RUNTIME, 1.16, 0x0b1f2e),
    ];
    rings[0]!.line.rotation.x = 1.05;
    rings[1]!.line.rotation.y = 0.85;
    rings[2]!.line.rotation.z = 0.4;
    for (const ring of rings) root.add(ring.line);

    // A sparse additive halo fills the negative space with slow drift.
    const haloPositions = new Float32Array(HALO_COUNT * 3);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < HALO_COUNT; i += 1) {
      const y = 1 - (i / (HALO_COUNT - 1)) * 2;
      const radius = Math.sqrt(Math.max(0, 1 - y * y));
      const angle = golden * i;
      haloPositions[i * 3] = Math.cos(angle) * radius * 1.22;
      haloPositions[i * 3 + 1] = y * 1.22;
      haloPositions[i * 3 + 2] = Math.sin(angle) * radius * 1.22;
    }
    const haloGeometry = new THREE_RUNTIME.BufferGeometry();
    haloGeometry.setAttribute("position", new THREE_RUNTIME.Float32BufferAttribute(haloPositions, 3));
    const haloMaterial = new THREE_RUNTIME.PointsMaterial({
      color: 0xdcecff,
      size: 0.02,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE_RUNTIME.AdditiveBlending,
      sizeAttenuation: true,
    });
    const halo = new THREE_RUNTIME.Points(haloGeometry, haloMaterial);
    root.add(halo);

    // Straight traces keep the piece anchored in the academy's visual
    // language: schematics first, spectacle second.
    const tracePositions: number[] = [];
    const trace = (x1: number, y1: number, x2: number, y2: number): void => {
      tracePositions.push(x1, y1, 0, x2, y2, 0);
    };
    trace(-2.2, -0.55, -1.5, -0.55);
    trace(-1.5, -0.55, -1.5, 0.18);
    trace(-1.5, 0.18, -0.78, 0.18);
    trace(-0.78, 0.18, -0.78, 0.48);
    trace(0.72, -0.32, 1.42, -0.32);
    trace(1.42, -0.32, 1.42, 0.46);
    trace(1.42, 0.46, 2.12, 0.46);
    const traceGeometry = new THREE_RUNTIME.BufferGeometry();
    traceGeometry.setAttribute("position", new THREE_RUNTIME.Float32BufferAttribute(tracePositions, 3));
    const traceMaterial = new THREE_RUNTIME.LineBasicMaterial({
      color: 0x0b1f2e,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    root.add(new THREE_RUNTIME.LineSegments(traceGeometry, traceMaterial));

    const shockRing = makeRing(THREE_RUNTIME, 1.0, 0xc8f36a);
    shockRing.line.scale.setScalar(shockState.scale);
    root.add(shockRing.line);

    parts = {
      root,
      surfaceGeometry,
      basePositions,
      surfaceMaterial,
      nodeMaterial,
      core,
      coreMaterial,
      rings,
      halo,
      haloMaterial,
      traceMaterial,
      shock: shockRing,
    };

    disposables.push(
      surfaceGeometry,
      surfaceMaterial,
      nodeMaterial,
      coreGeometry,
      coreWire,
      coreMaterial,
      haloGeometry,
      haloMaterial,
      traceGeometry,
      traceMaterial,
      shockRing.material,
      ...rings.map((ring) => ring.material),
    );
    for (const ring of rings) disposables.push(ring.line.geometry);
    disposables.push(shockRing.line.geometry);

    const resize = (): void => {
      if (disposed || !renderer || !camera || !parts) return;
      const width = Math.max(1, topbar.clientWidth);
      const height = Math.max(1, topbar.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      parts.root.position.x = Math.min(0.95, width / 1300);
      baseScale = Math.max(0.68, Math.min(0.94, width / 1500));
    };
    resize();

    if (typeof ResizeObserver === "function") {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(topbar);
    } else {
      onResize = resize;
      window.addEventListener("resize", onResize);
    }

    tick = (time: number): void => {
      if (disposed || !renderer || !camera || !scene || !parts) return;
      const {
        root: group,
        surfaceGeometry: geometry,
        basePositions: base,
        surfaceMaterial: wire,
        nodeMaterial: nodes,
        core: centre,
        coreMaterial: centreWire,
        rings: orbits,
        halo: dust,
        haloMaterial: dustMaterial,
        traceMaterial: traces,
        shock: wave,
      } = parts;

      eased.x += (target.x - eased.x) * 0.055;
      eased.y += (target.y - eased.y) * 0.055;
      scrollImpulse *= 0.92;
      pulse *= 0.94;

      const position = geometry.attributes.position as THREE.BufferAttribute;
      const array = position.array as Float32Array;
      for (let i = 0; i < array.length; i += 3) {
        const x = base[i] ?? 0;
        const y = base[i + 1] ?? 0;
        const flow =
          Math.sin(x * 2.1 + time * 1.5 + pulse * 2.4) * 0.11 +
          Math.cos(y * 3.2 - time * 1.15) * 0.07 +
          Math.sin((x + y) * 1.4 + eased.x * 2) * 0.035;
        array[i + 2] = flow + eased.y * y * 0.06;
      }
      position.needsUpdate = true;

      const enter = entry.progress;
      group.rotation.y = -0.5 * (1 - enter) + time * 0.075 + eased.x * 0.2;
      group.rotation.x = -0.08 + Math.sin(time * 0.22) * 0.035 + eased.y * 0.13;
      group.rotation.z = Math.sin(time * 0.16) * 0.025;
      group.scale.setScalar(baseScale * (0.72 + 0.28 * enter) * (1 + pulse * 0.05));

      wire.opacity = 0.26 * enter * (0.9 + 0.1 * Math.sin(time * 0.8));
      nodes.opacity = 0.64 * enter;
      centreWire.opacity = 0.34 * enter;
      centre.rotation.x = time * 0.21;
      centre.rotation.y = time * 0.16;
      centre.rotation.z = -time * 0.12 + eased.x * 0.18;

      const orbitA = orbits[0];
      const orbitB = orbits[1];
      const orbitC = orbits[2];
      if (orbitA) {
        orbitA.line.rotation.z = time * 0.12;
        orbitA.material.opacity = 0.3 * enter;
      }
      if (orbitB) {
        orbitB.line.rotation.y = 0.85 + time * 0.15;
        orbitB.material.opacity = 0.24 * enter;
      }
      if (orbitC) {
        orbitC.line.rotation.x = -time * 0.1;
        orbitC.material.opacity = 0.16 * enter;
      }

      dust.rotation.y = -time * 0.05;
      dust.rotation.x = time * 0.02;
      dust.scale.setScalar(1 + 0.04 * Math.sin(time * 0.9) + pulse * 0.06);
      dustMaterial.opacity = 0.5 * enter * (0.85 + 0.15 * Math.sin(time * 1.3));
      traces.opacity = 0.16 * enter * (0.8 + 0.4 * Math.abs(Math.sin(time * 0.7)));

      wave.line.scale.setScalar(shockState.scale);
      wave.material.opacity = shockState.opacity;

      camera.position.x = eased.x * 0.12;
      camera.position.y = -eased.y * 0.08;
      camera.position.z = 5.2 + scrollImpulse * 0.35 - pulse * 0.18;
      camera.lookAt(0, 0, 0);

      if (!document.hidden) renderer.render(scene, camera);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", onHashChange);
    gsap.ticker.add(tick);
    gsap.to(entry, { progress: 1, duration: 1.25, ease: "power3.out" });
    host.classList.add("is-ready");
  } catch {
    kill();
  }
}

/**
 * Installs the optional fluid 3D layer. Call once during shell setup.
 * It follows viewport, pointer, reduced-motion and visibility changes.
 */
export function initAmbient3d(): void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const wide = window.matchMedia("(min-width: 1024px)");
  const fine = window.matchMedia("(pointer: fine)");

  const sync = (): void => {
    generation += 1;
    const current = teardown;
    teardown = null;
    current?.();
    if (allowed() && !reduced.matches && wide.matches && fine.matches) {
      void start(generation);
    }
  };

  reduced.addEventListener("change", sync);
  wide.addEventListener("change", sync);
  fine.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  sync();
}
