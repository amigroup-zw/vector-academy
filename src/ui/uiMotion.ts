/**
 * Optional GSAP + Lenis runtime for the academy shell.
 *
 * The CSS/TS motion layer in `motion.ts` and `motion.css` remains the
 * authority on entrances, exits and the tab indicator. This module adds the
 * two things that layer deliberately leaves to a runtime:
 *
 *   • Lenis for wheel-driven smooth scrolling on pointer devices, driven by
 *     GSAP's ticker so the two clocks never drift;
 *   • GSAP for the small pointer-only polish on navigation and a soft
 *     entrance on the persistent chrome.
 *
 * It never reads course data, never changes routes and never touches lesson
 * content. Touch devices keep native scrolling, and a reduced-motion
 * preference disables the whole module.
 */

import gsap from "gsap";
import Lenis from "lenis";
import { prefersReducedMotion } from "./motion";

const HOVER_TARGETS =
  ".nav-item, .bottom-nav a, .bottom-nav button, .topbar-search, .workspace-chip, .icon-btn";

let lenis: Lenis | null = null;
let tick: ((time: number) => void) | null = null;
let media: MediaQueryList | null = null;
let running = false;
const touched = new Set<HTMLElement>();

function hovered(event: PointerEvent): HTMLElement | null {
  const element = (event.target as Element | null)?.closest?.(HOVER_TARGETS);
  return element instanceof HTMLElement ? element : null;
}

function onPointerEnter(event: PointerEvent): void {
  // Touch scrolling must stay native; only a real pointer gets the lift.
  if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
  const element = hovered(event);
  if (!element || (event.relatedTarget instanceof Node && element.contains(event.relatedTarget))) return;
  touched.add(element);
  const rect = element.getBoundingClientRect();
  const dx = rect.width > 0 ? ((event.clientX - rect.left) / rect.width - 0.5) * 6 : 0;
  const dy = rect.height > 0 ? ((event.clientY - rect.top) / rect.height - 0.5) * 4 : 0;
  gsap.to(element, {
    x: dx,
    y: dy,
    scale: 1.02,
    duration: 0.24,
    ease: "power3.out",
    overwrite: "auto",
  });
}

function onPointerLeave(event: PointerEvent): void {
  const element = hovered(event);
  if (!element || (event.relatedTarget instanceof Node && element.contains(event.relatedTarget))) return;
  gsap.to(element, {
    x: 0,
    y: 0,
    scale: 1,
    duration: 0.26,
    ease: "power3.out",
    overwrite: "auto",
  });
}

function onRouteChange(): void {
  // The app already resets every scroller on navigation. Keeping Lenis's
  // internal target in step stops it from easing back to the old position.
  lenis?.scrollTo(0, { immediate: true, force: true });
}

function start(): void {
  if (running) return;
  running = true;

  if (!window.matchMedia("(pointer: coarse)").matches) {
    lenis = new Lenis({
      duration: 0.9,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
      autoRaf: false,
      respectReducedMotion: true,
    });
    tick = (time: number) => lenis?.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
  }

  // The persistent chrome is the only part of the shell present before the
  // first view renders, so it gets a single, quiet arrival.
  const chrome = [
    document.querySelector(".sidebar-brand"),
    document.querySelector(".topbar-heading"),
  ].filter((node): node is HTMLElement => node instanceof HTMLElement);
  if (chrome.length > 0) {
    gsap.from(chrome, {
      opacity: 0,
      y: -6,
      duration: 0.45,
      stagger: 0.06,
      ease: "power2.out",
      clearProps: "opacity,transform",
    });
  }

  document.addEventListener("pointerover", onPointerEnter);
  document.addEventListener("pointerout", onPointerLeave);
  window.addEventListener("hashchange", onRouteChange);
}

function stop(): void {
  if (!running) return;
  running = false;
  document.removeEventListener("pointerover", onPointerEnter);
  document.removeEventListener("pointerout", onPointerLeave);
  window.removeEventListener("hashchange", onRouteChange);

  if (lenis) {
    if (tick) gsap.ticker.remove(tick);
    lenis.destroy();
    lenis = null;
    tick = null;
  }
  if (touched.size > 0) {
    gsap.set([...touched], { clearProps: "transform" });
    touched.clear();
  }
}

/**
 * Installs the optional motion runtime. Call once during shell setup.
 * Follows changes to the reduced-motion preference while the page is open.
 */
export function initUiMotion(): void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;

  media = window.matchMedia("(prefers-reduced-motion: reduce)");
  const sync = (): void => {
    if (!media || media.matches || prefersReducedMotion()) stop();
    else start();
  };
  media.addEventListener("change", sync);
  sync();
}
