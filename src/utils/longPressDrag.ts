export const LONG_PRESS_RING_DELAY_MS = 180;
// Kept short enough to feel natural on a phone, while still allowing ordinary scrolling.
export const LONG_PRESS_ACTIVATE_MS = 600;
export const HOLD_MOVE_CANCEL_PX = 8;

export interface HoldPoint {
  x: number;
  y: number;
}

export interface LongPressWatchOptions {
  startX: number;
  startY: number;
  onShowRing: (pos: HoldPoint) => void;
  onClearRing: () => void;
  onActivate: (pos: HoldPoint) => void;
  onTap?: () => void;
}

/**
 * Watches a pointer press-and-hold (~0.6s) before unlocking drag mode.
 * - Moving > 8px OR scrolling any container immediately cancels the hold so scrolling stays 100% smooth.
 * - Releasing before 0.6s without moving triggers `onTap` (select / inline text edit).
 * - Holding still for 0.6s vibrates (when supported) and invokes `onActivate` to begin smooth dragging.
 */
export function startLongPressWatch({
  startX,
  startY,
  onShowRing,
  onClearRing,
  onActivate,
  onTap,
}: LongPressWatchOptions): () => void {
  let currentX = startX;
  let currentY = startY;
  let movedTooMuch = false;
  let activated = false;
  let cleaned = false;

  let ringTimer: number | null = null;
  let activateTimer: number | null = null;

  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    if (ringTimer !== null) {
      window.clearTimeout(ringTimer);
      ringTimer = null;
    }
    if (activateTimer !== null) {
      window.clearTimeout(activateTimer);
      activateTimer = null;
    }
    window.removeEventListener('pointermove', handleMove);
    window.removeEventListener('pointerup', handleUp);
    window.removeEventListener('pointercancel', handleCancel);
    window.removeEventListener('scroll', handleScroll, true);
    onClearRing();
  };

  const handleMove = (mv: PointerEvent) => {
    currentX = mv.clientX;
    currentY = mv.clientY;
    if (!activated && Math.hypot(mv.clientX - startX, mv.clientY - startY) > HOLD_MOVE_CANCEL_PX) {
      movedTooMuch = true;
      cleanup();
    }
  };

  const handleScroll = () => {
    if (!activated) {
      movedTooMuch = true;
      cleanup();
    }
  };

  const handleCancel = () => {
    if (!activated) {
      movedTooMuch = true;
      cleanup();
    }
  };

  const handleUp = () => {
    if (!activated) {
      const wasTap = !movedTooMuch;
      cleanup();
      if (wasTap) {
        onTap?.();
      }
    }
  };

  window.addEventListener('pointermove', handleMove);
  window.addEventListener('pointerup', handleUp);
  window.addEventListener('pointercancel', handleCancel);
  window.addEventListener('scroll', handleScroll, { capture: true, passive: true });

  ringTimer = window.setTimeout(() => {
    if (!cleaned && !movedTooMuch && !activated) {
      onShowRing({ x: currentX, y: currentY });
    }
  }, LONG_PRESS_RING_DELAY_MS);

  activateTimer = window.setTimeout(() => {
    if (cleaned || movedTooMuch) return;
    activated = true;
    cleanup();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(35);
      } catch {
        // Ignore unsupported vibration
      }
    }
    onActivate({ x: currentX, y: currentY });
  }, LONG_PRESS_ACTIVATE_MS);

  return cleanup;
}

export function findNearestScrollContainer(el: HTMLElement | null): HTMLElement | null {
  let cur: HTMLElement | null = el;
  while (cur && cur !== document.body && cur !== document.documentElement) {
    const style = window.getComputedStyle(cur);
    const oy = style.overflowY;
    if ((oy === 'auto' || oy === 'scroll') && cur.scrollHeight > cur.clientHeight + 4) {
      return cur;
    }
    cur = cur.parentElement;
  }
  return (document.scrollingElement as HTMLElement | null) || document.documentElement;
}

export interface DragAutoScroller {
  updatePointer: (clientX: number, clientY: number) => void;
  getScrollTop: () => number;
  stop: () => void;
}

/**
 * Smoothly auto-scrolls the nearest scroll container whenever the user drags near
 * the top or bottom edge so icons/text can glide seamlessly across different sections!
 */
export function createDragAutoScroller(
  anchorEl: HTMLElement | null,
  onScrollStep: (lastClientX: number, lastClientY: number, scrollDeltaY: number) => void
): DragAutoScroller {
  const scroller = findNearestScrollContainer(anchorEl);
  let lastX = 0;
  let lastY = 0;
  let hasPointer = false;
  let rafId: number | null = null;
  let stopped = false;

  const isDocScroller =
    !scroller ||
    scroller === document.documentElement ||
    scroller === document.body ||
    scroller === document.scrollingElement;

  const getScrollTop = () => {
    if (isDocScroller) return window.scrollY || document.documentElement.scrollTop || 0;
    return scroller.scrollTop;
  };

  const getBounds = () => {
    if (isDocScroller) {
      return { top: 0, bottom: window.innerHeight };
    }
    const r = scroller.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom };
  };

  const tick = () => {
    rafId = null;
    if (stopped || !hasPointer) return;

    const { top, bottom } = getBounds();
    const topZone = 76;
    const bottomZone = 90;
    let velocity = 0;

    if (lastY < top + topZone) {
      const ratio = Math.min(1, Math.max(0, (top + topZone - lastY) / topZone));
      velocity = -(3 + ratio * 11);
    } else if (lastY > bottom - bottomZone) {
      const ratio = Math.min(1, Math.max(0, (lastY - (bottom - bottomZone)) / bottomZone));
      velocity = 3 + ratio * 11;
    }

    if (velocity !== 0) {
      const prevTop = getScrollTop();
      if (isDocScroller) {
        window.scrollBy(0, velocity);
      } else {
        scroller.scrollTop += velocity;
      }
      const nextTop = getScrollTop();
      const actualDelta = nextTop - prevTop;
      if (actualDelta !== 0) {
        onScrollStep(lastX, lastY, actualDelta);
      }
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const updatePointer = (clientX: number, clientY: number) => {
    lastX = clientX;
    lastY = clientY;
    hasPointer = true;
    if (rafId === null && !stopped) {
      const { top, bottom } = getBounds();
      if (clientY < top + 76 || clientY > bottom - 90) {
        rafId = window.requestAnimationFrame(tick);
      }
    }
  };

  const stop = () => {
    stopped = true;
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  return { updatePointer, getScrollTop, stop };
}
