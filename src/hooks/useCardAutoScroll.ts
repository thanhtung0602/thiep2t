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
  slow: 22,
  gentle: 38,
  fast: 64,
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
  startDelayMs = 1350,
}: UseCardAutoScrollOptions) {
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  const userToggledRef = useRef(false);

  // Auto-engage shortly after the envelope finishes opening (unless configured 'off' or user manually toggled)
  useEffect(() => {
    if (isPreview || !enabled || speed === 'off') {
      setIsAutoScrolling(false);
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
    const pxPerSec = SPEED_PX_PER_SEC[effectiveSpeed];

    const container = scrollContainerRef?.current ?? null;
    let rafId: number | null = null;
    let lastTs = performance.now();
    let carry = 0;

    const prevScrollBehavior = container
      ? container.style.scrollBehavior
      : document.documentElement.style.scrollBehavior;

    if (container) {
      container.style.scrollBehavior = 'auto';
    } else {
      document.documentElement.style.scrollBehavior = 'auto';
    }

    const pauseOnUserInteract = () => {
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
      const dt = Math.min(0.08, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      const currentY = container ? container.scrollTop : window.scrollY;
      const maxScrollY = container
        ? Math.max(0, container.scrollHeight - container.clientHeight)
        : Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

      if (maxScrollY <= 4 || currentY >= maxScrollY - 2) {
        setIsAutoScrolling(false);
        return;
      }

      carry += pxPerSec * dt;
      const step = Math.floor(carry);
      if (step >= 1) {
        carry -= step;
        if (container) {
          container.scrollTop = Math.min(maxScrollY, currentY + step);
        } else {
          window.scrollTo(0, Math.min(maxScrollY, currentY + step));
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
