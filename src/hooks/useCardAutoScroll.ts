import { useEffect, useRef, useState } from 'react';
import { CardAutoScrollSpeed } from '../types/wedding';

interface UseCardAutoScrollOptions {
  enabled: boolean;
  isPreview: boolean;
  isPaused: boolean;
  speed?: CardAutoScrollSpeed;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
  startDelayMs?: number;
}

const SPEED_PX_PER_SEC: Record<Exclude<CardAutoScrollSpeed, 'off'>, number> = {
  slow: 180,
  gentle: 260,
  fast: 360,
};

/**
 * Smooth 60/120fps sub-pixel automatic vertical scroll for wedding invitations.
 * Automatically starts after the envelope opens and pauses gently on any guest interaction
 * (wheel, touch, key press, form focus), while supporting a 1-tap toggle button.
 */
export function useCardAutoScroll({
  enabled,
  isPreview,
  isPaused,
  speed = 'gentle',
  scrollContainerRef,
  startDelayMs = 600,
}: UseCardAutoScrollOptions) {
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  const userToggledRef = useRef(false);

  // Auto-engage shortly after the envelope finishes opening (unless configured 'off' or user manually toggled)
  useEffect(() => {
    if (isPreview || !enabled || speed === 'off') {
      setIsAutoScrolling(false);
      if (!enabled) {
        userToggledRef.current = false;
      }
      return;
    }
    if (userToggledRef.current) return;
    const timer = window.setTimeout(() => {
      if (!userToggledRef.current) {
        setIsAutoScrolling(true);
      }
    }, startDelayMs);
    return () => window.clearTimeout(timer);
  }, [enabled, isPreview, speed, startDelayMs]);

  useEffect(() => {
    if (!isAutoScrolling || isPaused || !enabled) return;

    const effectiveSpeed: Exclude<CardAutoScrollSpeed, 'off'> =
      speed && speed !== 'off' ? speed : 'gentle';
    const basePxPerSec = SPEED_PX_PER_SEC[effectiveSpeed];

    const container = scrollContainerRef?.current ?? null;
    let rafId: number | null = null;
    const startTs = performance.now();
    let lastTs = startTs;
    let virtualY = container ? container.scrollTop : window.scrollY;
    let lastWrittenY = Math.round(virtualY);

    const prevScrollBehavior = container
      ? container.style.scrollBehavior
      : document.documentElement.style.scrollBehavior;

    if (container) {
      container.style.scrollBehavior = 'auto';
    } else {
      document.documentElement.style.scrollBehavior = 'auto';
    }

    const pauseOnUserInteract = (ev?: Event) => {
      const target = (ev?.target as HTMLElement | null) ?? null;
      if (target?.closest('[data-autoscroll-control="true"]')) return;
      userToggledRef.current = true;
      setIsAutoScrolling(false);
    };

    const pauseOnKey = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', 'Home', 'End'].includes(e.code)) {
        pauseOnUserInteract();
      }
    };

    const pauseOnFocus = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        pauseOnUserInteract();
      }
    };

    const eventTarget: EventTarget = container || window;
    eventTarget.addEventListener('wheel', pauseOnUserInteract, { passive: true });
    eventTarget.addEventListener('touchstart', pauseOnUserInteract, { passive: true });
    window.addEventListener('keydown', pauseOnKey);
    document.addEventListener('focusin', pauseOnFocus);

    const tick = (now: number) => {
      const dt = Math.min(0.06, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      const currentY = container ? container.scrollTop : window.scrollY;
      const maxScrollY = container
        ? Math.max(0, container.scrollHeight - container.clientHeight)
        : Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

      const remaining = maxScrollY - currentY;
      if (maxScrollY <= 4 || remaining <= 2) {
        setIsAutoScrolling(false);
        return;
      }

      // Pause cleanly if guest manually dragged scrollbar (wide enough margin for high-DPI/zoom frames)
      if (Math.abs(currentY - lastWrittenY) > 36) {
        userToggledRef.current = true;
        setIsAutoScrolling(false);
        return;
      }

      // Snappy smoothstep ease-in over first 0.35s + gentle ease-out over final 120px
      const elapsedSec = (now - startTs) / 1000;
      const rampT = Math.min(1, elapsedSec / 0.35);
      const easeInFactor = 0.6 + 0.4 * (rampT * rampT * (3 - 2 * rampT));
      const easeOutFactor = remaining < 120 ? Math.max(0.4, remaining / 120) : 1;
      const currentSpeed = basePxPerSec * easeInFactor * easeOutFactor;

      virtualY = Math.min(maxScrollY, virtualY + currentSpeed * dt);
      const targetIntY = Math.round(virtualY);
      if (targetIntY !== lastWrittenY) {
        lastWrittenY = targetIntY;
        if (container) {
          container.scrollTop = targetIntY;
        } else {
          window.scrollTo({ top: targetIntY, behavior: 'instant' as ScrollBehavior });
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (container) {
        container.style.scrollBehavior = prevScrollBehavior;
      } else {
        document.documentElement.style.scrollBehavior = prevScrollBehavior;
      }
      eventTarget.removeEventListener('wheel', pauseOnUserInteract);
      eventTarget.removeEventListener('touchstart', pauseOnUserInteract);
      window.removeEventListener('keydown', pauseOnKey);
      document.removeEventListener('focusin', pauseOnFocus);
    };
  }, [isAutoScrolling, isPaused, enabled, speed, scrollContainerRef]);

  const toggleAutoScroll = () => {
    userToggledRef.current = true;
    setIsAutoScrolling((prev) => {
      if (!prev) {
        const container = scrollContainerRef?.current ?? null;
        const currentY = container ? container.scrollTop : window.scrollY;
        const maxScrollY = container
          ? Math.max(0, container.scrollHeight - container.clientHeight)
          : Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        if (currentY >= maxScrollY - 12) {
          if (container) {
            container.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
          } else {
            window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
          }
        }
      }
      return !prev;
    });
  };

  return { isAutoScrolling, toggleAutoScroll };
}
