import React, {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ThemeId } from "../types/wedding";
import {
  getRevealMotionSpec,
  ResolvedAnimationPreset,
  RevealRole,
} from "../utils/cardAnimations";

type ScrollRootRef = React.RefObject<Element | null> | undefined;

const CardScrollRootContext = createContext<ScrollRootRef>(undefined);
const CardMotionDisabledContext = createContext(false);
const CardAutoScrollContext = createContext(false);

export const CardScrollRootProvider: React.FC<{
  rootRef?: React.RefObject<Element | null>;
  children: React.ReactNode;
}> = ({ rootRef, children }) => (
  <CardScrollRootContext.Provider value={rootRef}>
    {children}
  </CardScrollRootContext.Provider>
);

/** Broadcasts live gentle auto-scroll state so reveal timing & trigger margins stay in cinema sync. */
export const CardAutoScrollProvider: React.FC<{
  active: boolean;
  children: React.ReactNode;
}> = ({ active, children }) => (
  <CardAutoScrollContext.Provider value={active}>
    {children}
  </CardAutoScrollContext.Provider>
);

export function useCardAutoScroll(): boolean {
  return useContext(CardAutoScrollContext);
}

/** Studio previews can opt out of scroll-triggered animation work while editing. */
export const CardMotionPerformanceProvider: React.FC<{
  disabled?: boolean;
  children: React.ReactNode;
}> = ({ disabled = false, children }) => (
  <CardMotionDisabledContext.Provider value={disabled}>
    {children}
  </CardMotionDisabledContext.Provider>
);

export function useCardScrollRoot(): ScrollRootRef {
  return useContext(CardScrollRootContext);
}

/**
 * Optimized IntersectionObserver hook:
 * - Defaults to one-shot reveal (bidirectional = false) and disconnects immediately once visible
 *   to eliminate continuous scroll callbacks and re-renders on mobile.
 * - Supports bidirectional mode when explicitly enabled.
 */
export function useBidirectionalInView(
  ref: React.RefObject<HTMLElement | null>,
  scrollRoot: ScrollRootRef,
  options: {
    enabled?: boolean;
    bidirectional?: boolean;
    tallSection?: boolean;
    replayNonce?: number;
  } = {},
): { isVisible: boolean; enterFrom: "top" | "bottom" } {
  const {
    enabled = true,
    bidirectional = false,
    tallSection = false,
    replayNonce = 0,
  } = options;

  const [state, setState] = useState<{
    isVisible: boolean;
    enterFrom: "top" | "bottom";
  }>({
    isVisible: !enabled,
    enterFrom: "bottom",
  });
  const hasEnteredRef = useRef(false);

  useEffect(() => {
    if (!enabled) {
      setState({ isVisible: true, enterFrom: "bottom" });
      return;
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setState({ isVisible: true, enterFrom: "bottom" });
      return;
    }

    hasEnteredRef.current = false;
    setState((prev) =>
      prev.isVisible ? { isVisible: false, enterFrom: prev.enterFrom } : prev,
    );

    const rootEl = scrollRoot?.current ?? null;

    // Wait until elements scroll up near the vertical center of the viewport (-38% from bottom;
    // -26% for tall outer containers) so guests watch every entrance unfold right in their focal zone.
    const entryMargin = tallSection ? "0px 0px -26% 0px" : "0px 0px -38% 0px";
    const entryObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry || !entry.isIntersecting) return;
        hasEnteredRef.current = true;
        setState((prev) =>
          prev.isVisible ? prev : { ...prev, isVisible: true },
        );
        if (!bidirectional) {
          entryObserver.disconnect();
        }
      },
      {
        root: rootEl,
        rootMargin: entryMargin,
        threshold: 0.01,
      },
    );

    // Separate padded exit observer gives wide hysteresis (80px beyond real viewport):
    // immune to mobile browser URL-bar resize & subpixel edge oscillation (zero shaking/flicker!).
    let exitObserver: IntersectionObserver | null = null;
    if (bidirectional) {
      exitObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1];
          if (!entry || entry.isIntersecting) return;
          // Never re-hide elements while scrolled near the page bottom (prevents desktop footer jitter!)
          const remainingBottom = rootEl
            ? rootEl.scrollHeight - rootEl.scrollTop - rootEl.clientHeight
            : document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
          if (remainingBottom <= 240) return;
          const rootBounds = entry.rootBounds;
          const rootTop = rootBounds ? rootBounds.top : 0;
          const exitedAbove = entry.boundingClientRect.bottom <= rootTop + 2;
          const nextFrom: "top" | "bottom" = exitedAbove ? "top" : "bottom";
          setState((prev) =>
            !prev.isVisible && prev.enterFrom === nextFrom
              ? prev
              : { isVisible: false, enterFrom: nextFrom },
          );
        },
        {
          root: rootEl,
          rootMargin: "80px 0px 80px 0px",
          threshold: 0,
        },
      );
      exitObserver.observe(node);
    }

    // Ensure elements sitting in the bottom 38% of the page (e.g. Footer / bottom cards)
    // always reveal smoothly once the user (or auto-scroll) reaches near the bottom.
    const revealIfVisibleAtPageEnd = () => {
      const scrollEl = rootEl;
      let remainingBottom = Infinity;
      let viewTop = 0;
      let viewBottom = window.innerHeight;

      if (scrollEl) {
        remainingBottom =
          scrollEl.scrollHeight - scrollEl.scrollTop - scrollEl.clientHeight;
        const rootRect = scrollEl.getBoundingClientRect();
        viewTop = rootRect.top;
        viewBottom = rootRect.bottom;
      } else {
        const docEl = document.documentElement;
        remainingBottom = docEl.scrollHeight - window.scrollY - window.innerHeight;
      }

      if (remainingBottom > 180) return;

      const rect = node.getBoundingClientRect();
      if (rect.top <= viewBottom - 8 && rect.bottom >= viewTop) {
        hasEnteredRef.current = true;
        setState((prev) =>
          prev.isVisible ? prev : { ...prev, isVisible: true },
        );
      }
    };

    const handleNearBottom = () => {
      const rect = node.getBoundingClientRect();
      if (rect.top <= window.innerHeight + 24 && rect.bottom >= 0) {
        hasEnteredRef.current = true;
        setState((prev) =>
          prev.isVisible ? prev : { ...prev, isVisible: true },
        );
      }
    };

    const scrollTarget: EventTarget = rootEl || window;
    scrollTarget.addEventListener("scroll", revealIfVisibleAtPageEnd, {
      passive: true,
    });
    window.addEventListener("thiep2t:autoscroll-near-bottom", handleNearBottom);

    entryObserver.observe(node);
    return () => {
      entryObserver.disconnect();
      exitObserver?.disconnect();
      scrollTarget.removeEventListener("scroll", revealIfVisibleAtPageEnd);
      window.removeEventListener(
        "thiep2t:autoscroll-near-bottom",
        handleNearBottom,
      );
    };
  }, [ref, scrollRoot, enabled, bidirectional, tallSection, replayNonce]);

  return state;
}

function adaptHiddenForDirection(
  hidden: Record<string, number | string>,
  enterFrom: "top" | "bottom",
): Record<string, number | string> {
  if (enterFrom !== "top") return hidden;
  const next: Record<string, number | string> = { ...hidden };
  if (typeof next.y === "number" && next.y !== 0) {
    next.y = -next.y;
  }
  if (typeof next.rotateX === "number" && next.rotateX !== 0) {
    next.rotateX = -next.rotateX;
  }
  return next;
}

interface OpeningTransitionStageProps {
  isOpen: boolean;
  replayNonce?: number;
  preset: ResolvedAnimationPreset;
  themeId: ThemeId;
  groomName: string;
  brideName: string;
  isBirthday?: boolean;
  contained?: boolean;
}

function getOpeningThemeColors(themeId: ThemeId): {
  panelBg: string;
  panelBorder: string;
  glowColor: string;
  ringColor: string;
  accentText: string;
} {
  switch (themeId) {
    case "royal-crimson":
      return {
        panelBg:
          "linear-gradient(135deg, #5A0E14 0%, #8B1E24 55%, #4A0B10 100%)",
        panelBorder: "#E5C158",
        glowColor: "rgba(245, 223, 169, 0.85)",
        ringColor: "#F5DFA9",
        accentText: "#F5DFA9",
      };
    case "midnight-velvet":
      return {
        panelBg:
          "linear-gradient(135deg, #090E1A 0%, #141E36 55%, #080C17 100%)",
        panelBorder: "#E2C275",
        glowColor: "rgba(226, 194, 117, 0.78)",
        ringColor: "#E2C275",
        accentText: "#F5DFA9",
      };
    case "genz-y2k-pop":
      return {
        panelBg:
          "linear-gradient(135deg, #160A2C 0%, #3B125E 55%, #0F172A 100%)",
        panelBorder: "#FF3D9A",
        glowColor: "rgba(255, 61, 154, 0.72)",
        ringColor: "#22D3EE",
        accentText: "#FEF08A",
      };
    case "anime-sakura":
    case "chibi-pastel":
    case "lotus-pastel":
      return {
        panelBg:
          "linear-gradient(135deg, #FFF5F8 0%, #FCE7F3 55%, #FFFDF9 100%)",
        panelBorder: "#F472B6",
        glowColor: "rgba(244, 114, 182, 0.55)",
        ringColor: "#EC4899",
        accentText: "#BE185D",
      };
    case "ocean-azure":
      return {
        panelBg:
          "linear-gradient(135deg, #0C4A6E 0%, #0284C7 55%, #082F49 100%)",
        panelBorder: "#BAE6FD",
        glowColor: "rgba(186, 230, 253, 0.75)",
        ringColor: "#7DD3FC",
        accentText: "#E0F2FE",
      };
    case "garden-floral":
      return {
        panelBg:
          "linear-gradient(135deg, #2D3A27 0%, #4A5D41 55%, #24301F 100%)",
        panelBorder: "#DFC07D",
        glowColor: "rgba(223, 192, 125, 0.72)",
        ringColor: "#E8CFA0",
        accentText: "#F5E6C4",
      };
    case "monochrome-noir":
      return {
        panelBg:
          "linear-gradient(135deg, #121212 0%, #262626 55%, #0D0D0D 100%)",
        panelBorder: "#D4D4D4",
        glowColor: "rgba(255, 255, 255, 0.65)",
        ringColor: "#FFFFFF",
        accentText: "#FAFAFA",
      };
    default:
      return {
        panelBg:
          "linear-gradient(135deg, #FAF6EE 0%, #F3E9D8 55%, #FFFDF9 100%)",
        panelBorder: "#C5A059",
        glowColor: "rgba(212, 175, 55, 0.68)",
        ringColor: "#C5A059",
        accentText: "#8F6E2C",
      };
  }
}

/**
 * Dramatic non-blocking GPU transition layer that plays right when the envelope opens
 * (or when the user clicks "Hiệu ứng mở" in Studio).
 */
export const OpeningTransitionStage: React.FC<OpeningTransitionStageProps> = ({
  isOpen,
  replayNonce = 0,
  preset,
  themeId,
  groomName,
  brideName,
  isBirthday = false,
  contained = false,
}) => {
  const prefersReduced = useReducedMotion();
  const scrollRootRef = useContext(CardScrollRootContext);
  const [playId, setPlayId] = useState(0);
  const [active, setActive] = useState(false);
  const [containedHeight, setContainedHeight] = useState<number | null>(null);

  useLayoutEffect(() => {
    if (!contained || !active) return;
    const rootEl = scrollRootRef?.current;
    if (!rootEl) return;
    const measure = () => {
      const h = Math.round(rootEl.clientHeight);
      if (h > 120) setContainedHeight(h);
    };
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(rootEl);
    return () => ro?.disconnect();
  }, [contained, active, scrollRootRef, playId]);

  useEffect(() => {
    if (!isOpen || prefersReduced) {
      setActive(false);
      return;
    }
    setPlayId((n) => n + 1);
    setActive(true);
    const timer = window.setTimeout(() => setActive(false), 2300);
    return () => window.clearTimeout(timer);
  }, [isOpen, replayNonce, prefersReduced]);

  if (!active || prefersReduced) return null;

  const colors = getOpeningThemeColors(themeId);
  const monogram = isBirthday
    ? `🎂 ${groomName.trim().charAt(0).toUpperCase() || "H"}`
    : `${groomName.trim().charAt(0).toUpperCase() || "N"} & ${brideName.trim().charAt(0).toUpperCase() || "A"}`;

  return (
    <AnimatePresence>
      <div
        key={`open-fx-${playId}-${preset}`}
        className={
          contained
            ? "pointer-events-none absolute inset-0 z-40"
            : "pointer-events-none fixed inset-0 z-50 overflow-hidden"
        }
        aria-hidden="true"
      >
        <div
          style={
            contained
              ? { height: containedHeight ? `${containedHeight}px` : "100%" }
              : undefined
          }
          className={
            contained
              ? "sticky top-0 left-0 right-0 w-full overflow-hidden"
              : "relative h-full w-full overflow-hidden"
          }
        >
        {/* 1. ROYAL CURTAIN */}
        {preset === "royal-curtain" && (
          <>
            <motion.div
              initial={{ x: "0%", opacity: 1 }}
              animate={{ x: "-104%", opacity: [1, 0.98, 0.35] }}
              transition={{
                duration: 1.8,
                delay: 0.22,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                background: colors.panelBg,
                borderRight: `2px solid ${colors.panelBorder}`,
                willChange: "transform, opacity",
              }}
              className="absolute inset-y-0 left-0 w-1/2 shadow-[8px_0_32px_rgba(0,0,0,0.3)]"
            />
            <motion.div
              initial={{ x: "0%", opacity: 1 }}
              animate={{ x: "104%", opacity: [1, 0.98, 0.35] }}
              transition={{
                duration: 1.8,
                delay: 0.22,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                background: colors.panelBg,
                borderLeft: `2px solid ${colors.panelBorder}`,
                willChange: "transform, opacity",
              }}
              className="absolute inset-y-0 right-0 w-1/2 shadow-[-8px_0_32px_rgba(0,0,0,0.3)]"
            />
            <motion.div
              initial={{ scale: 0.78, opacity: 1, rotate: -6 }}
              animate={{ scale: 1.85, opacity: 0, rotate: 0 }}
              transition={{
                duration: 1.55,
                delay: 0.1,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{
                borderColor: colors.panelBorder,
                color: colors.accentText,
                boxShadow: `0 0 40px ${colors.glowColor}`,
                willChange: "transform, opacity",
              }}
              className="absolute left-1/2 top-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 bg-black/35 font-serif text-xl font-bold"
            >
              {monogram}
            </motion.div>
          </>
        )}

        {/* 2. CINEMATIC BLUR */}
        {preset === "cinematic-blur" && (
          <>
            <motion.div
              initial={{ opacity: 0.92 }}
              animate={{ opacity: 0 }}
              transition={{
                duration: 1.75,
                delay: 0.1,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                background: `radial-gradient(circle at 50% 42%, ${colors.glowColor} 0%, rgba(255,255,255,0.22) 48%, rgba(0,0,0,0) 80%)`,
                willChange: "opacity",
              }}
              className="absolute inset-0"
            />
            <motion.div
              initial={{ scale: 0.28, opacity: 0.92 }}
              animate={{ scale: 2.8, opacity: 0 }}
              transition={{
                duration: 1.85,
                delay: 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{
                borderColor: colors.ringColor,
                boxShadow: `0 0 56px ${colors.glowColor}`,
                willChange: "transform, opacity",
              }}
              className="absolute left-1/2 top-[42%] h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
            />
          </>
        )}

        {/* 3. ROMANTIC FLOAT */}
        {preset === "romantic-float" && (
          <motion.div
            initial={{ y: "0%", opacity: 0.96 }}
            animate={{ y: "-104%", opacity: [0.96, 0.92, 0] }}
            transition={{
              duration: 1.8,
              delay: 0.16,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{
              background: colors.panelBg,
              borderBottom: `2px solid ${colors.panelBorder}`,
              willChange: "transform, opacity",
            }}
            className="absolute inset-0 flex items-end justify-center pb-14 shadow-2xl"
          >
            <span
              style={{ color: colors.accentText }}
              className="font-serif text-lg italic tracking-[0.22em]"
            >
              {monogram}
            </span>
          </motion.div>
        )}

        {/* 4. PLAYFUL POP */}
        {preset === "playful-pop" && (
          <>
            <motion.div
              initial={{ scale: 0.2, opacity: 0.92 }}
              animate={{ scale: 3.1, opacity: 0 }}
              transition={{
                duration: 1.55,
                delay: 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{
                borderColor: colors.ringColor,
                boxShadow: `0 0 42px ${colors.glowColor}`,
                willChange: "transform, opacity",
              }}
              className="absolute left-1/2 top-[40%] h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full border-4"
            />
            <motion.div
              initial={{ scale: 0.12, opacity: 0.84 }}
              animate={{ scale: 2.4, opacity: 0 }}
              transition={{
                duration: 1.4,
                delay: 0.22,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{
                borderColor: colors.panelBorder,
                willChange: "transform, opacity",
              }}
              className="absolute left-1/2 top-[40%] h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed"
            />
          </>
        )}

        {/* 5. EDITORIAL SLIDE */}
        {preset === "editorial-slide" && (
          <>
            <motion.div
              initial={{ y: "0%", opacity: 1 }}
              animate={{ y: "-104%", opacity: [1, 0.96, 0.35] }}
              transition={{
                duration: 1.65,
                delay: 0.16,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                background: colors.panelBg,
                borderBottom: `2px solid ${colors.panelBorder}`,
                willChange: "transform, opacity",
              }}
              className="absolute inset-x-0 top-0 h-1/2"
            />
            <motion.div
              initial={{ y: "0%", opacity: 1 }}
              animate={{ y: "104%", opacity: [1, 0.96, 0.35] }}
              transition={{
                duration: 1.65,
                delay: 0.16,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                background: colors.panelBg,
                borderTop: `2px solid ${colors.panelBorder}`,
                willChange: "transform, opacity",
              }}
              className="absolute inset-x-0 bottom-0 h-1/2"
            />
          </>
        )}

        {/* 6. GENTLE MINIMAL */}
        {preset === "gentle-minimal" && (
          <motion.div
            initial={{ opacity: 0.78 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 1.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            style={{ willChange: "opacity" }}
            className="absolute inset-0 bg-white/80"
          />
        )}
        </div>
      </div>
    </AnimatePresence>
  );
};

interface CardMotionRevealProps {
  preset: ResolvedAnimationPreset;
  role: RevealRole;
  delay?: number;
  disabled?: boolean;
  immediate?: boolean;
  bidirectional?: boolean;
  tallSection?: boolean;
  replayNonce?: number;
  className?: string;
  innerClassName?: string;
  children: React.ReactNode;
}

export const CardMotionReveal: React.FC<CardMotionRevealProps> = ({
  preset,
  role,
  delay = 0,
  disabled = false,
  immediate = false,
  bidirectional = false,
  tallSection = false,
  replayNonce = 0,
  className = "",
  innerClassName = "",
  children,
}) => {
  const prefersReduced = useReducedMotion();
  const scrollRoot = useCardScrollRoot();
  const motionDisabled = useContext(CardMotionDisabledContext);
  const isAutoScrolling = useCardAutoScroll();
  const outerRef = useRef<HTMLDivElement | null>(null);
  const active = !disabled && !motionDisabled && !prefersReduced;

  const { isVisible, enterFrom } = useBidirectionalInView(
    outerRef,
    scrollRoot,
    {
      enabled: active && !immediate,
      bidirectional,
      tallSection,
      replayNonce,
    },
  );

  const combinedClassName = [className, innerClassName].filter(Boolean).join(" ");

  if (!active) {
    return <div className={combinedClassName}>{children}</div>;
  }

  const spec = getRevealMotionSpec(preset, role);
  const needs3D = "rotateX" in spec.hidden || "rotateY" in spec.hidden;

  const syncedDelay = isAutoScrolling ? Math.min(delay * 0.4, 0.14) : delay;
  const syncedDuration = isAutoScrolling
    ? Math.min(0.85, spec.duration * 0.8)
    : spec.duration;

  const enterTransition = spec.spring
    ? {
        ...spec.spring,
        ...(isAutoScrolling
          ? {
              stiffness: Math.max(55, Math.round(spec.spring.stiffness * 0.85)),
              damping: spec.spring.damping + 2,
            }
          : {}),
        delay: syncedDelay,
      }
    : { duration: syncedDuration, delay: syncedDelay, ease: spec.ease };

  const exitTransition = { duration: 0.24, ease: "easeOut" as const };

  if (immediate) {
    const immEl = (
      <motion.div
        key={`imm-${preset}-${role}-${replayNonce}`}
        initial={spec.hidden}
        animate={spec.visible}
        transition={enterTransition}
        className={combinedClassName}
      >
        {children}
      </motion.div>
    );
    return needs3D ? <div style={{ perspective: 1000 }}>{immEl}</div> : immEl;
  }

  const directionalHidden = adaptHiddenForDirection(spec.hidden, enterFrom);

  return (
    <div
      ref={outerRef}
      style={needs3D ? { perspective: 1000 } : undefined}
      className={className}
    >
      <motion.div
        initial={directionalHidden}
        animate={isVisible ? spec.visible : directionalHidden}
        transition={isVisible ? enterTransition : exitTransition}
        className={innerClassName || undefined}
      >
        {children}
      </motion.div>
    </div>
  );
};

interface BidirectionalRevealBoxProps {
  delay?: number;
  duration?: number;
  yOffset?: number;
  scaleFrom?: number;
  bidirectional?: boolean;
  tallSection?: boolean;
  className?: string;
  innerClassName?: string;
  children: React.ReactNode;
}

/**
 * Reusable scroll reveal container (for Calendar, Story, Events, Stickers).
 */
export const BidirectionalRevealBox: React.FC<BidirectionalRevealBoxProps> = ({
  delay = 0,
  duration = 0.9,
  yOffset = 26,
  scaleFrom = 0.96,
  bidirectional = false,
  tallSection = false,
  className = "",
  innerClassName = "",
  children,
}) => {
  const prefersReduced = useReducedMotion();
  const scrollRoot = useCardScrollRoot();
  const motionDisabled = useContext(CardMotionDisabledContext);
  const isAutoScrolling = useCardAutoScroll();
  const outerRef = useRef<HTMLDivElement | null>(null);
  const active = !motionDisabled && !prefersReduced;

  const { isVisible, enterFrom } = useBidirectionalInView(
    outerRef,
    scrollRoot,
    {
      enabled: active,
      bidirectional,
      tallSection,
    },
  );

  const stretchFull = /\bh-full\b/.test(className);
  const resolvedInnerClass = [stretchFull ? "h-full" : "", innerClassName]
    .filter(Boolean)
    .join(" ");

  if (!active) {
    return (
      <div className={[className, innerClassName].filter(Boolean).join(" ")}>
        {children}
      </div>
    );
  }

  const hiddenState = {
    opacity: 0,
    y: enterFrom === "top" ? -yOffset : yOffset,
    scale: scaleFrom,
  };
  const syncedDuration = isAutoScrolling ? Math.min(0.8, duration * 0.8) : duration;
  const syncedDelay = isAutoScrolling ? Math.min(delay * 0.4, 0.12) : delay;

  return (
    <div ref={outerRef} className={className}>
      <motion.div
        initial={hiddenState}
        animate={isVisible ? { opacity: 1, y: 0, scale: 1 } : hiddenState}
        transition={
          isVisible
            ? { duration: syncedDuration, delay: syncedDelay, ease: [0.16, 1, 0.3, 1] }
            : { duration: 0.22, ease: "easeOut" }
        }
        className={resolvedInnerClass || undefined}
      >
        {children}
      </motion.div>
    </div>
  );
};

interface GentlePortraitCardProps {
  side: "left" | "right" | "center";
  delay?: number;
  bidirectional?: boolean;
  className?: string;
  children: React.ReactNode;
}

/**
 * Dedicated gentle enter motion for Groom & Bride portrait cards.
 */
export const GentlePortraitCard: React.FC<GentlePortraitCardProps> = ({
  side,
  delay = 0,
  bidirectional = false,
  className = "",
  children,
}) => {
  const prefersReduced = useReducedMotion();
  const scrollRoot = useCardScrollRoot();
  const motionDisabled = useContext(CardMotionDisabledContext);
  const isAutoScrolling = useCardAutoScroll();
  const outerRef = useRef<HTMLDivElement | null>(null);
  const active = !motionDisabled && !prefersReduced;

  const { isVisible, enterFrom } = useBidirectionalInView(
    outerRef,
    scrollRoot,
    {
      enabled: active,
      bidirectional,
    },
  );

  if (!active) {
    return <div className={className}>{children}</div>;
  }

  const startX = side === "left" ? -34 : side === "right" ? 34 : 0;
  const hiddenState = {
    opacity: 0,
    x: startX,
    y: enterFrom === "top" ? -26 : 26,
    scale: 0.94,
  };
  const syncedDuration = isAutoScrolling ? 0.85 : 1.2;
  const syncedDelay = isAutoScrolling ? Math.min(delay * 0.4, 0.12) : delay;

  return (
    <div ref={outerRef} className="min-w-0">
      <motion.div
        initial={hiddenState}
        animate={isVisible ? { opacity: 1, x: 0, y: 0, scale: 1 } : hiddenState}
        transition={
          isVisible
            ? { duration: syncedDuration, delay: syncedDelay, ease: [0.16, 1, 0.3, 1] }
            : { duration: 0.22, ease: "easeOut" }
        }
        className={className}
      >
        {children}
      </motion.div>
    </div>
  );
};

interface GentlePortraitPhotoProps {
  src: string;
  alt: string;
  delay?: number;
  bidirectional?: boolean;
  className?: string;
  "data-image-asset"?: string;
}

/**
 * Cinema-grade subtle Ken Burns settle (scale 1.1 -> 1, opacity 0.2 -> 1) specifically for Groom & Bride portraits.
 */
export const GentlePortraitPhoto: React.FC<GentlePortraitPhotoProps> = ({
  src,
  alt,
  delay = 0.14,
  bidirectional = true,
  className = "",
  "data-image-asset": dataImageAsset,
}) => {
  const prefersReduced = useReducedMotion();
  const scrollRoot = useCardScrollRoot();
  const motionDisabled = useContext(CardMotionDisabledContext);
  const isAutoScrolling = useCardAutoScroll();
  const imgRef = useRef<HTMLImageElement | null>(null);
  const active = !motionDisabled && !prefersReduced;

  const { isVisible } = useBidirectionalInView(imgRef, scrollRoot, {
    enabled: active,
    bidirectional,
  });

  if (!active) {
    return (
      <img
        loading="lazy"
        decoding="async"
        src={src}
        alt={alt}
        data-image-asset={dataImageAsset}
        className={className}
      />
    );
  }

  return (
    <div ref={imgRef} className="h-full w-full overflow-hidden">
      <motion.div
        initial={{ opacity: 0.2, scale: 1.1 }}
        animate={
          isVisible ? { opacity: 1, scale: 1 } : { opacity: 0.2, scale: 1.1 }
        }
        transition={
          isVisible
            ? {
                duration: isAutoScrolling ? 0.95 : 1.25,
                delay: isAutoScrolling ? Math.min(delay * 0.4, 0.14) : delay,
                ease: [0.16, 1, 0.3, 1],
              }
            : { duration: 0.22, ease: "easeOut" }
        }
        style={{ willChange: isVisible ? "auto" : "transform, opacity" }}
        className="h-full w-full"
      >
        <img
          loading="lazy"
          decoding="async"
          src={src}
          alt={alt}
          data-image-asset={dataImageAsset}
          className={`${className} ${isVisible ? "thiep-photo-breathe" : ""}`}
        />
      </motion.div>
    </div>
  );
};

export type ScrollRevealVariant =
  | "fade-up"
  | "slide-left"
  | "slide-right"
  | "zoom-in"
  | "line-draw"
  | "polaroid-drop";

interface ScrollRevealItemProps {
  variant?: ScrollRevealVariant;
  delay?: number;
  duration?: number;
  bidirectional?: boolean;
  replayNonce?: number;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

/**
 * Progressive per-element scroll reveal ("cuộn đến đâu xuất hiện đến đó").
 * Works seamlessly on live pages (window scroll) AND inside Studio's scrollable phone frame.
 */
export const ScrollRevealItem: React.FC<ScrollRevealItemProps> = ({
  variant = "fade-up",
  delay = 0,
  duration = 0.78,
  bidirectional = true,
  replayNonce = 0,
  className = "",
  style,
  children,
}) => {
  const prefersReduced = useReducedMotion();
  const scrollRoot = useCardScrollRoot();
  const motionDisabled = useContext(CardMotionDisabledContext);
  const isAutoScrolling = useCardAutoScroll();
  const outerRef = useRef<HTMLDivElement | null>(null);
  const active = !motionDisabled && !prefersReduced;

  const { isVisible, enterFrom } = useBidirectionalInView(
    outerRef,
    scrollRoot,
    {
      enabled: active,
      bidirectional,
      replayNonce,
    },
  );

  if (!active) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    );
  }

  const dir = enterFrom === "top" ? -1 : 1;
  const hiddenState = (() => {
    switch (variant) {
      case "slide-left":
        return { opacity: 0, x: -40, y: dir * 16, scale: 0.97 };
      case "slide-right":
        return { opacity: 0, x: 40, y: dir * 16, scale: 0.97 };
      case "zoom-in":
        return { opacity: 0, y: dir * 22, scale: 0.88 };
      case "line-draw":
        return { opacity: 0, scaleX: 0 };
      case "polaroid-drop":
        return { opacity: 0, y: dir * 42, scale: 0.9 };
      case "fade-up":
      default:
        return { opacity: 0, y: dir * 32, scale: 0.97 };
    }
  })();

  const visibleState =
    variant === "line-draw"
      ? { opacity: 1, scaleX: 1 }
      : { opacity: 1, x: 0, y: 0, scale: 1 };

  const syncedDelay = isAutoScrolling ? Math.min(delay * 0.4, 0.12) : delay;
  const syncedDuration = isAutoScrolling ? Math.min(0.72, duration * 0.82) : duration;

  return (
    <div ref={outerRef} className={className} style={style}>
      <motion.div
        initial={hiddenState}
        animate={isVisible ? visibleState : hiddenState}
        transition={
          isVisible
            ? {
                duration: syncedDuration,
                delay: syncedDelay,
                ease: [0.16, 1, 0.3, 1],
              }
            : { duration: 0.22, ease: "easeOut" }
        }
        style={{
          willChange: isVisible ? "auto" : "transform, opacity",
          ...(variant === "line-draw" ? { transformOrigin: "50% 50%" } : {}),
        }}
      >
        {children}
      </motion.div>
    </div>
  );
};
