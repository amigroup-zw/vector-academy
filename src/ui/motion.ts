/**
 * Motion helpers.
 *
 * The stylesheet owns how things look while they move. This module owns
 * the two things CSS cannot do on its own:
 *
 *   • knowing when an exit animation has finished, so a surface can be
 *     hidden after it has left rather than while it is still on screen,
 *   • placing the bottom bar's sliding indicator on the active tab.
 *
 * Everything here respects the user's reduced-motion preference. When
 * motion is reduced the exits resolve immediately, so nothing waits for
 * an animation that will not play.
 */

/** Whether the reader has asked for less movement. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Plays an element's exit animation and resolves when it is done.
 *
 * The element must carry an exit rule keyed on the `is-closing` class.
 * The class is deliberately left on the element when the promise
 * resolves: removing it would restart the entrance animation, which
 * reads as a flash. The caller clears it when the surface opens again.
 *
 * The promise always resolves: if the animation never fires (because the
 * element was hidden, or the browser skipped it) the timeout closes it.
 */
export function runExit(element: HTMLElement, options: { className?: string; timeout?: number } = {}): Promise<void> {
  const className = options.className ?? "is-closing";
  const timeout = options.timeout ?? 500;

  if (prefersReducedMotion()) {
    element.classList.remove(className);
    return Promise.resolve();
  }

  element.classList.add(className);

  return new Promise<void>((resolve) => {
    let settled = false;
    const finish = (): void => {
      if (settled) return;
      settled = true;
      resolve();
    };
    element.addEventListener(
      "animationend",
      (event) => {
        // Ignore animations bubbling up from children.
        if (event.target === element) finish();
      },
      { once: true },
    );
    window.setTimeout(finish, timeout);
  });
}

/**
 * Moves the bottom bar's highlight to the given tab.
 *
 * The indicator is a plain element that slides and resizes; positioning it
 * here keeps the geometry out of the stylesheet, where the tab widths are
 * not known.
 */
export function moveNavIndicator(indicator: HTMLElement | null, tab: HTMLElement | null): void {
  if (!indicator) return;
  if (!tab) {
    indicator.classList.remove("is-visible");
    return;
  }
  indicator.style.width = `${tab.offsetWidth}px`;
  indicator.style.height = `${tab.offsetHeight}px`;
  indicator.style.transform = `translate3d(${tab.offsetLeft}px, ${tab.offsetTop}px, 0)`;
  indicator.classList.add("is-visible");
}

/**
 * Keeps the indicator in place when the window changes size or the font
 * metrics settle. Returns a function that stops watching.
 */
export function observeNavIndicator(nav: HTMLElement | null, indicator: HTMLElement | null): () => void {
  if (!nav || !indicator) return () => {};

  const place = (): void => {
    const active = nav.querySelector<HTMLElement>("a.active, button.active");
    moveNavIndicator(indicator, active);
  };

  const observer = new ResizeObserver(place);
  observer.observe(nav);
  window.addEventListener("resize", place);
  // The web font may not have loaded when the first frame is painted.
  document.fonts?.ready.then(place).catch(() => undefined);

  return () => {
    observer.disconnect();
    window.removeEventListener("resize", place);
  };
}
