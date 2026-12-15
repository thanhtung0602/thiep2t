export const LONG_PRESS_RING_DELAY_MS = 220;
export const LONG_PRESS_ACTIVATE_MS = 1200;
export const HOLD_MOVE_CANCEL_PX = 10;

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
 * Watches a pointer press-and-hold (~1.2s) before unlocking drag mode.
 * - Moving > 10px OR scrolling any container immediately cancels the hold so scrolling stays 100% smooth.
 * - Releasing before 1.2s without moving triggers `onTap` (select / inline text edit).
 * - Holding still for 1.2s vibrates (when supported) and invokes `onActivate` to begin smooth dragging.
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
