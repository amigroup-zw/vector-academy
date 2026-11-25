/**
 * Optional ambient 3D layer for the academy shell.
 *
 * This is decoration only. It draws a quiet wireframe lattice inside the
 * existing top bar, never inside a course, lesson or lab. No course data is
 * read, no routes change and nothing becomes clickable.
 *
 * Three.js is imported lazily and only on fine-pointer desktop viewports.
 * Touch devices keep native scrolling and the bottom bar stays authoritative.
 * A reduced-motion preference prevents the module from mounting at all, and
 * revoking that preference while the page is open tears the scene down.
 */

import gsap from "gsap";
import type * as THREE from "three";
import { prefersReducedMotion } from "./motion";

const TOPBAR = "#topbar";
const HOST_CLASS = "ambient-3d";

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
  let group: THREE.Group | null = null;
  let tick: ((time: number) => void) | null = null;
  let resizeObserver: ResizeObserver | null = null;
  let onResize: (() => void) | null = null;
  const disposables: Array<{ dispose(): void }> = [];

  const target = { x: 0, y: 0 };
  const eased = { x: 0, y: 0 };

  const onPointerMove = (event: PointerEvent): void => {
    if (event.pointerType === "touch") return;
    const rect = topbar.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    target.x = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
    target.y = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
  };

  const kill = (): void => {
    if (disposed) return;
    disposed = true;
    if (tick) gsap.ticker.remove(tick);
    window.removeEventListener("pointermove", onPointerMove);
    if (onResize) window.removeEventListener("resize", onResize);
    resizeObserver?.disconnect();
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

    camera = new THREE_RUNTIME.PerspectiveCamera(38, 1, 0.1, 20);
    camera.position.z = 4.6;

    const scene = new THREE_RUNTIME.Scene();
    group = new THREE_RUNTIME.Group();
    group.scale.setScalar(0.82);
    group.position.x = 0.72;
    scene.add(group);

    // Primary lattice: a low-poly wireframe with node points.
    const shellGeometry = new THREE_RUNTIME.IcosahedronGeometry(1.35, 1);
    const shellWire = new THREE_RUNTIME.WireframeGeometry(shellGeometry);
    const shellMaterial = new THREE_RUNTIME.LineBasicMaterial({
      color: 0x1f4fd8,
      transparent: true,
      opacity: 0.26,
    });
    group.add(new THREE_RUNTIME.LineSegments(shellWire, shellMaterial));

    const pointsMaterial = new THREE_RUNTIME.PointsMaterial({
      color: 0xc8f36a,
      size: 0.035,
      transparent: true,
      opacity: 0.5,
      sizeAttenuation: true,
    });
    group.add(new THREE_RUNTIME.Points(shellGeometry, pointsMaterial));

    // Small counter-rotating core: the technical accent.
    const coreGeometry = new THREE_RUNTIME.IcosahedronGeometry(0.82, 0);
    const coreWire = new THREE_RUNTIME.WireframeGeometry(coreGeometry);
    const coreMaterial = new THREE_RUNTIME.LineBasicMaterial({
      color: 0xc8f36a,
      transparent: true,
      opacity: 0.2,
    });
    const core = new THREE_RUNTIME.LineSegments(coreWire, coreMaterial);
    core.rotation.set(0.5, 0.3, 0.1);
    group.add(core);

    // A few straight traces read as circuitry without importing a model.
    const tracePositions: number[] = [];
    const trace = (x1: number, y1: number, x2: number, y2: number): void => {
      tracePositions.push(x1, y1, 0, x2, y2, 0);
    };
    trace(-2.1, -0.5, -1.35, -0.5);
    trace(-1.35, -0.5, -1.35, 0.2);
    trace(-1.35, 0.2, -0.65, 0.2);
    trace(0.65, -0.35, 1.35, -0.35);
    trace(1.35, -0.35, 1.35, 0.45);
    trace(1.35, 0.45, 2.0, 0.45);
    const traceGeometry = new THREE_RUNTIME.BufferGeometry();
    traceGeometry.setAttribute("position", new THREE_RUNTIME.Float32BufferAttribute(tracePositions, 3));
    const traceMaterial = new THREE_RUNTIME.LineBasicMaterial({
      color: 0x0b1f2e,
      transparent: true,
      opacity: 0.12,
    });
    group.add(new THREE_RUNTIME.LineSegments(traceGeometry, traceMaterial));

    disposables.push(
      shellGeometry,
      shellWire,
      shellMaterial,
      pointsMaterial,
      coreGeometry,
      coreWire,
      coreMaterial,
      traceGeometry,
      traceMaterial,
    );

    const resize = (): void => {
      if (disposed || !renderer || !camera || !group) return;
      const width = Math.max(1, topbar.clientWidth);
      const height = Math.max(1, topbar.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      group.position.x = Math.min(0.9, width / 1400);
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
      if (disposed || !renderer || !camera || !group) return;
      eased.x += (target.x - eased.x) * 0.045;
      eased.y += (target.y - eased.y) * 0.045;
      group.rotation.y = time * 0.055 + eased.x * 0.12;
      group.rotation.x = -0.12 + Math.sin(time * 0.18) * 0.04 + eased.y * 0.07;
      core.rotation.z = time * 0.03;
      if (!document.hidden) renderer.render(scene, camera);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    gsap.ticker.add(tick);
    host.classList.add("is-ready");
  } catch {
    kill();
  }
}

/**
 * Installs the optional ambient 3D layer. Call once during shell setup.
 * It follows viewport, pointer and reduced-motion changes while the page is open.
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
