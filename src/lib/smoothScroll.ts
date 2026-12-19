let activeAnimationId: number | null = null;

/**
 * Quartic ease-in-out curve for a deliberate, damped, high-precision feel.
 */
function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

export function cancelSmoothScroll(): void {
  if (activeAnimationId !== null) {
    window.cancelAnimationFrame(activeAnimationId);
    activeAnimationId = null;
  }
}

export interface SmoothScrollOptions {
  duration?: number;
  offset?: number;
  onComplete?: () => void;
}

/**
 * Smoothly animates window scroll to a vertical pixel offset using
 * requestAnimationFrame and a quartic easing function.
 * Automatically yields if the user interacts via wheel, touch, or keyboard.
 */
export function smoothScrollToY(
  targetY: number,
  options: SmoothScrollOptions = {}
): void {
  if (typeof window === "undefined") return;

  const { duration = 720, onComplete } = options;
  const clampedTarget = Math.max(
    0,
    Math.min(
      targetY,
      document.documentElement.scrollHeight - window.innerHeight
    )
  );

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  cancelSmoothScroll();

  if (prefersReducedMotion || duration <= 0) {
    window.scrollTo({ top: clampedTarget, behavior: "auto" });
    onComplete?.();
    return;
  }

  const startY = window.scrollY;
  const delta = clampedTarget - startY;

  if (Math.abs(delta) < 1) {
    onComplete?.();
    return;
  }

  const startTime = performance.now();

  const interrupt = () => {
    cancelSmoothScroll();
    cleanupListeners();
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    const scrollKeys = [
      "ArrowUp",
      "ArrowDown",
      "PageUp",
      "PageDown",
      "Home",
      "End",
      " ",
    ];
    if (scrollKeys.includes(e.key)) {
      interrupt();
    }
  };

  const cleanupListeners = () => {
    window.removeEventListener("wheel", interrupt);
    window.removeEventListener("touchstart", interrupt);
    window.removeEventListener("keydown", handleKeyDown);
  };

  window.addEventListener("wheel", interrupt, { passive: true });
  window.addEventListener("touchstart", interrupt, { passive: true });
  window.addEventListener("keydown", handleKeyDown, { passive: true });

  const step = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = easeInOutQuart(progress);

    window.scrollTo({
      top: startY + delta * eased,
      behavior: "auto",
    });

    if (progress < 1) {
      activeAnimationId = window.requestAnimationFrame(step);
    } else {
      activeAnimationId = null;
      cleanupListeners();
      onComplete?.();
    }
  };

  activeAnimationId = window.requestAnimationFrame(step);
}

/**
 * Smoothly scrolls to a DOM element by ID with fixed-navbar offset compensation.
 */
export function smoothScrollToId(
  elementId: string,
  options: SmoothScrollOptions = {}
): boolean {
  if (typeof window === "undefined") return false;
  const el = document.getElementById(elementId);
  if (!el) return false;

  const { offset = 84, duration = 760, onComplete } = options;
  const rect = el.getBoundingClientRect();
  const targetY = rect.top + window.scrollY - offset;

  smoothScrollToY(targetY, { duration, onComplete });
  return true;
}
