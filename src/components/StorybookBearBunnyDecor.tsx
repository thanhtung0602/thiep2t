import React, { useEffect, useRef, useState } from 'react';

export type StorybookSceneKey =
  | 'cover'
  | 'hero'
  | 'family'
  | 'countdown'
  | 'timeline'
  | 'story'
  | 'dressCode'
  | 'gallery'
  | 'rsvp'
  | 'thankYou';

export const DEFAULT_STORYBOOK_ILLUSTRATIONS: Record<StorybookSceneKey, string> = {
  cover: '/images/storybook-bear-bunny/01-cover.webp',
  hero: '/images/storybook-bear-bunny/02-hero.webp',
  family: '/images/storybook-bear-bunny/03-family.webp',
  countdown: '/images/storybook-bear-bunny/04-countdown.webp',
  timeline: '/images/storybook-bear-bunny/05-timeline.webp',
  story: '/images/storybook-bear-bunny/06-story.webp',
  dressCode: '/images/storybook-bear-bunny/07-dresscode.webp',
  gallery: '/images/storybook-bear-bunny/08-gallery.webp',
  rsvp: '/images/storybook-bear-bunny/09-rsvp.webp',
  thankYou: '/images/storybook-bear-bunny/10-thankyou.webp',
};

/** Global scoped CSS keyframes for living storybook character motions (pure GPU transform/opacity) */
export const StorybookMotionStyles: React.FC = () => (
  <style>{`
    /* 1. Cover: playful hand-in-hand walking trot */
    @keyframes sbWalkTrot {
      0%, 100% { transform: translate3d(-4px, 0px, 0) rotate(-1.4deg); }
      25% { transform: translate3d(0px, -6px, 0) rotate(1.1deg); }
      50% { transform: translate3d(4px, -1px, 0) rotate(1.8deg); }
      75% { transform: translate3d(0px, -5px, 0) rotate(-0.8deg); }
    }
    /* 2. Hero: cozy warm breathing cuddle on wooden bench */
    @keyframes sbBenchCuddle {
      0%, 100% { transform: translate3d(0, 0, 0) rotate(-0.8deg) scale(1); }
      50% { transform: translate3d(0, -3.5px, 0) rotate(0.9deg) scale(1.018); }
    }
    /* 3. Family: cheerful peek-a-boo sway behind fence */
    @keyframes sbFencePeek {
      0%, 100% { transform: translate3d(0, 2px, 0) rotate(-1.1deg); }
      45% { transform: translate3d(0, -4px, 0) rotate(1.2deg); }
      70% { transform: translate3d(0, -2px, 0) rotate(0.4deg); }
    }
    /* 4. Countdown: rhythmic 1-second tick-tock nod */
    @keyframes sbTickTock {
      0%, 100% { transform: translate3d(0, 0, 0) rotate(-1.5deg); }
      25% { transform: translate3d(0, -3px, 0) rotate(0deg); }
      50% { transform: translate3d(0, 0, 0) rotate(1.6deg); }
      75% { transform: translate3d(0, -2.5px, 0) rotate(0deg); }
    }
    /* 5. Timeline: joyful marching waddle carrying stacked gift boxes */
    @keyframes sbGiftMarch {
      0%, 100% { transform: translate3d(-4px, 0px, 0) rotate(-2.2deg); }
      25% { transform: translate3d(0px, -6.5px, 0) rotate(0.6deg); }
      50% { transform: translate3d(5px, -1px, 0) rotate(2.3deg); }
      75% { transform: translate3d(0px, -5.5px, 0) rotate(-0.8deg); }
    }
    /* 6. Story: tender proposal breathing glow */
    @keyframes sbProposalGlow {
      0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
      50% { transform: translate3d(0, -3px, 0) scale(1.024); }
    }
    /* 7. Dress Code: playful twirling wedding dress sway */
    @keyframes sbDressTwirl {
      0%, 100% { transform: translate3d(0, 0, 0) rotate(-2.2deg) scaleX(1); }
      25% { transform: translate3d(0, -4.5px, 0) rotate(0.8deg) scaleX(0.965); }
      50% { transform: translate3d(0, -1px, 0) rotate(2.4deg) scaleX(1.015); }
      75% { transform: translate3d(0, -4px, 0) rotate(-0.6deg) scaleX(0.97); }
    }
    /* 8. Gallery: happy picture-frame tilt & pose */
    @keyframes sbFramePose {
      0%, 100% { transform: translate3d(0, 0, 0) rotate(-2deg); }
      50% { transform: translate3d(0, -4px, 0) rotate(2deg); }
    }
    /* 9. RSVP: joyful lift-and-spin celebration bounce */
    @keyframes sbJoyfulLift {
      0%, 100% { transform: translate3d(0, 1px, 0) rotate(-1.8deg) scale(1); }
      40% { transform: translate3d(0, -7px, 0) rotate(2.2deg) scale(1.025); }
      70% { transform: translate3d(0, -3px, 0) rotate(-0.6deg) scale(1.01); }
    }
    /* 10. Thank You: cheerful farewell wave & march */
    @keyframes sbFarewellWave {
      0%, 100% { transform: translate3d(-2px, 0px, 0) rotate(-1.6deg); }
      35% { transform: translate3d(2px, -5.5px, 0) rotate(1.9deg); }
      70% { transform: translate3d(0px, -2px, 0) rotate(-0.7deg); }
    }

    /* Ground shadow synced with step bounce */
    @keyframes sbShadowPulse {
      0%, 100% { transform: scaleX(1); opacity: 0.24; }
      50% { transform: scaleX(0.86); opacity: 0.14; }
    }

    /* Hand-drawn overlay micro-animations */
    @keyframes sbHeartFloat {
      0% { transform: translate3d(0, 8px, 0) scale(0.55) rotate(-8deg); opacity: 0; }
      28% { opacity: 0.92; }
      72% { opacity: 0.85; }
      100% { transform: translate3d(5px, -26px, 0) scale(1.1) rotate(10deg); opacity: 0; }
    }
    @keyframes sbSparkleTwinkle {
      0%, 100% { transform: scale(0.45) rotate(0deg); opacity: 0.25; }
      50% { transform: scale(1.22) rotate(36deg); opacity: 1; }
    }
    @keyframes sbSteamRise {
      0% { transform: translate3d(0, 6px, 0) scaleY(0.8); opacity: 0; }
      40% { opacity: 0.65; }
      100% { transform: translate3d(3px, -16px, 0) scaleY(1.15); opacity: 0; }
    }
    @keyframes sbMailHop {
      0%, 100% { transform: translate3d(0, 4px, 0) rotate(-10deg) scale(0.82); opacity: 0; }
      30% { opacity: 0.95; }
      65% { transform: translate3d(8px, -18px, 0) rotate(6deg) scale(1.04); opacity: 0.9; }
      100% { transform: translate3d(14px, -28px, 0) rotate(14deg) scale(0.85); opacity: 0; }
    }
    @keyframes sbDashSketch {
      0% { stroke-dashoffset: 180; opacity: 0.15; }
      45% { stroke-dashoffset: 0; opacity: 0.92; }
      80% { stroke-dashoffset: 0; opacity: 0.85; }
      100% { stroke-dashoffset: -180; opacity: 0.15; }
    }
    @keyframes sbMotionPuff {
      0%, 100% { transform: translate3d(4px, 0, 0) scale(0.8); opacity: 0.2; }
      50% { transform: translate3d(-5px, -2px, 0) scale(1.08); opacity: 0.78; }
    }
    @keyframes sbPetalDrift {
      0% { transform: translate3d(0, -14px, 0) rotate(0deg); opacity: 0; }
      15% { opacity: 0.72; }
      85% { opacity: 0.65; }
      100% { transform: translate3d(18px, 190px, 0) rotate(210deg); opacity: 0; }
    }
  `}</style>
);

const SCENE_ANIMATION_MAP: Record<StorybookSceneKey, string> = {
  cover: 'sbWalkTrot 2.2s ease-in-out infinite',
  hero: 'sbBenchCuddle 3.4s ease-in-out infinite',
  family: 'sbFencePeek 3.1s ease-in-out infinite',
  countdown: 'sbTickTock 2.0s ease-in-out infinite',
  timeline: 'sbGiftMarch 2.1s ease-in-out infinite',
  story: 'sbProposalGlow 3.2s ease-in-out infinite',
  dressCode: 'sbDressTwirl 2.8s ease-in-out infinite',
  gallery: 'sbFramePose 3.0s ease-in-out infinite',
  rsvp: 'sbJoyfulLift 2.5s ease-in-out infinite',
  thankYou: 'sbFarewellWave 2.4s ease-in-out infinite',
};

/** One-shot hook to sketch ink dividers on screen when scrolled into view */
function useDrawInView(): { ref: React.RefObject<SVGSVGElement>; drawn: boolean } {
  const ref = useRef<SVGSVGElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setDrawn(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setDrawn(true);
          obs.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.1 }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, []);

  return { ref, drawn };
}

/** Hand-drawn wavy ink divider with tiny terracotta heart dot */
export const InkWavyDivider: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { ref, drawn } = useDrawInView();
  return (
    <svg ref={ref} viewBox="0 0 320 26" fill="none" className={`mx-auto w-full max-w-[300px] ${className}`} aria-hidden="true">
      <path
        d="M8 14C34 7 58 21 88 13C118 5 138 15 152 14"
        pathLength={100}
        stroke="#2A2421"
        strokeWidth="1"
        strokeLinecap="round"
        strokeDasharray="100"
        strokeDashoffset={drawn ? 0 : 100}
        opacity="0.45"
        style={{ transition: 'stroke-dashoffset 1.1s cubic-bezier(0.22, 1, 0.36, 1)' }}
      />
      <path
        d="M168 14C186 15 206 5 234 14C262 22 288 7 312 13"
        pathLength={100}
        stroke="#2A2421"
        strokeWidth="1"
        strokeLinecap="round"
        strokeDasharray="100"
        strokeDashoffset={drawn ? 0 : 100}
        opacity="0.45"
        style={{ transition: 'stroke-dashoffset 1.1s cubic-bezier(0.22, 1, 0.36, 1) 120ms' }}
      />
      <path
        d="M160 18.5C160 18.5 154.5 14.8 154.5 11.4C154.5 9.6 155.9 8.4 157.5 8.4C158.7 8.4 159.5 9.1 160 10C160.5 9.1 161.3 8.4 162.5 8.4C164.1 8.4 165.5 9.6 165.5 11.4C165.5 14.8 160 18.5 160 18.5Z"
        fill="#B85D43"
        fillOpacity={drawn ? 0.9 : 0}
        style={{ transition: 'fill-opacity 500ms ease 400ms' }}
      />
    </svg>
  );
};

/** Playful hand-drawn paper airplane flight path divider (self-drawing dashed loop!) */
export const InkPaperPlaneDivider: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { ref, drawn } = useDrawInView();
  return (
    <svg ref={ref} viewBox="0 0 340 42" fill="none" className={`mx-auto w-full max-w-[320px] ${className}`} aria-hidden="true">
      <path
        d="M12 28C56 34 86 12 128 20C156 26 162 12 146 10C132 8 128 24 154 27C192 31 232 16 276 20"
        stroke="#2A2421"
        strokeWidth="1"
        strokeDasharray="3 4"
        strokeLinecap="round"
        opacity={drawn ? 0.48 : 0}
        style={{ transition: 'opacity 850ms ease' }}
      />
      <g
        style={{
          transform: drawn ? 'translate(284px, 11px) rotate(-8deg)' : 'translate(252px, 19px) rotate(-18deg)',
          opacity: drawn ? 1 : 0,
          transition: 'transform 1.1s cubic-bezier(0.22, 1, 0.36, 1), opacity 600ms ease',
        }}
      >
        <path d="M0 9L24 0L16 18L10 11L0 9Z" fill="#FAF6F0" stroke="#2A2421" strokeWidth="1.15" strokeLinejoin="round" />
        <path d="M24 0L10 11L11 16" stroke="#B85D43" strokeWidth="1" strokeLinecap="round" />
      </g>
    </svg>
  );
};

/** Herbal botanical sage vine divider */
export const InkBotanicalVineDivider: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { ref, drawn } = useDrawInView();
  return (
    <svg ref={ref} viewBox="0 0 320 30" fill="none" className={`mx-auto w-full max-w-[300px] ${className}`} aria-hidden="true">
      <path
        d="M20 16C74 11 114 20 160 15C206 10 246 20 300 14"
        pathLength={100}
        stroke="#4F6352"
        strokeWidth="1"
        strokeLinecap="round"
        strokeDasharray="100"
        strokeDashoffset={drawn ? 0 : 100}
        opacity="0.6"
        style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.22, 1, 0.36, 1)' }}
      />
      {[76, 124, 196, 244].map((x, idx) => (
        <g
          key={x}
          transform={`translate(${x}, 15)`}
          style={{ opacity: drawn ? 1 : 0, transition: `opacity 450ms ease ${200 + idx * 100}ms` }}
        >
          <path
            d={idx % 2 === 0 ? 'M0 0C4 -7 12 -9 16 -4C11 0 5 1 0 0Z' : 'M0 0C4 7 12 9 16 4C11 0 5 -1 0 0Z'}
            fill="#4F6352"
            fillOpacity="0.22"
            stroke="#4F6352"
            strokeWidth="0.95"
          />
        </g>
      ))}
      <circle cx="160" cy="15" r="2.6" fill="#B85D43" />
    </svg>
  );
};

/** Self-drawing minimalist ink heartbeat line (matching 00:11–00:13 in video!) */
export const InkHeartbeatDivider: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { ref, drawn } = useDrawInView();
  return (
    <svg ref={ref} viewBox="0 0 340 36" fill="none" className={`mx-auto w-full max-w-[320px] ${className}`} aria-hidden="true">
      <path
        d="M8 20H116L124 14L132 25L140 6L149 29L157 17L164 20H188L196 11L205 28L213 15L220 20H332"
        pathLength={100}
        stroke="#2A2421"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="100"
        strokeDashoffset={drawn ? 0 : 100}
        opacity="0.48"
        style={{ transition: 'stroke-dashoffset 1.35s cubic-bezier(0.22, 1, 0.36, 1)' }}
      />
    </svg>
  );
};

/** Continuous hand-drawn ink line looping into a center heart (matching 00:20–00:22 in video!) */
export const InkHeartLoopDivider: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { ref, drawn } = useDrawInView();
  return (
    <svg ref={ref} viewBox="0 0 340 44" fill="none" className={`mx-auto w-full max-w-[320px] ${className}`} aria-hidden="true">
      <path
        d="M8 32C64 29 112 26 154 27C164 27 176 18 176 11C176 5 167 4 162 11C157 4 148 5 148 11C148 18 160 27 170 27C214 26 270 29 332 32"
        pathLength={100}
        stroke="#2A2421"
        strokeWidth="1.05"
        strokeLinecap="round"
        strokeDasharray="100"
        strokeDashoffset={drawn ? 0 : 100}
        opacity="0.52"
        style={{ transition: 'stroke-dashoffset 1.45s cubic-bezier(0.22, 1, 0.36, 1)' }}
      />
    </svg>
  );
};

/** Rustic hand-stitched dotted craft separator */
export const InkStitchDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`mx-auto flex w-full max-w-[260px] items-center justify-center gap-2 ${className}`} aria-hidden="true">
    <span className="h-px flex-1 border-t border-dashed border-[#2A2421]/30" />
    <span className="h-1.5 w-1.5 rounded-full bg-[#B85D43]/80" />
    <span className="h-1 w-1 rounded-full bg-[#4F6352]/70" />
    <span className="h-1.5 w-1.5 rounded-full bg-[#B85D43]/80" />
    <span className="h-px flex-1 border-t border-dashed border-[#2A2421]/30" />
  </div>
);

/**
 * Per-scene hand-drawn animated ink overlays (floating hearts, ring sparkle,
 * self-drawing proposal heart, teacup steam, marching lines, mailbox love note).
 */
const SceneAnimatedInkOverlay: React.FC<{ scene: StorybookSceneKey }> = ({ scene }) => {
  switch (scene) {
    case 'cover':
      return (
        <svg viewBox="0 0 280 210" fill="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          {/* Rising terracotta heart between Bear & Bunny */}
          <g style={{ animation: 'sbHeartFloat 2.8s ease-out infinite' }}>
            <path
              d="M144 54C144 54 137 49.4 137 45.2C137 43.2 138.6 41.8 140.4 41.8C141.7 41.8 142.8 42.6 144 43.8C145.2 42.6 146.3 41.8 147.6 41.8C149.4 41.8 151 43.2 151 45.2C151 49.4 144 54 144 54Z"
              fill="#B85D43"
            />
          </g>
          {/* Playful ink walk motion lines behind feet */}
          <g style={{ animation: 'sbMotionPuff 1.6s ease-in-out infinite' }} stroke="#2A2421" strokeWidth="1.2" strokeLinecap="round" opacity="0.5">
            <path d="M36 156C30 154 26 150 24 146" />
            <path d="M40 166C32 166 26 164 21 161" />
          </g>
        </svg>
      );

    case 'hero':
      return (
        <svg viewBox="0 0 280 210" fill="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          <g style={{ animation: 'sbHeartFloat 3.4s ease-out infinite' }}>
            <path
              d="M140 46C140 46 134 42 134 38.4C134 36.6 135.4 35.4 137 35.4C138.2 35.4 139.2 36.1 140 37.1C140.8 36.1 141.8 35.4 143 35.4C144.6 35.4 146 36.6 146 38.4C146 42 140 46 140 46Z"
              fill="#B85D43"
            />
          </g>
          <g style={{ animation: 'sbHeartFloat 3.4s ease-out 1.6s infinite' }}>
            <path
              d="M158 58C158 58 154 55.2 154 52.8C154 51.6 154.9 50.8 156 50.8C156.8 50.8 157.5 51.3 158 52C158.5 51.3 159.2 50.8 160 50.8C161.1 50.8 162 51.6 162 52.8C162 55.2 158 58 158 58Z"
              fill="#D4846A"
            />
          </g>
        </svg>
      );

    case 'family':
      return (
        <svg viewBox="0 0 280 210" fill="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          {/* Gentle curling tea steam */}
          <path
            d="M96 98C92 92 98 86 94 80"
            stroke="#4F6352"
            strokeWidth="1.15"
            strokeLinecap="round"
            style={{ animation: 'sbSteamRise 2.8s ease-out infinite' }}
          />
          <path
            d="M103 96C100 90 105 84 101 78"
            stroke="#4F6352"
            strokeWidth="1"
            strokeLinecap="round"
            style={{ animation: 'sbSteamRise 2.8s ease-out 1.1s infinite' }}
          />
          {/* Twinkling botanical star */}
          <path
            d="M208 48L210 53L215 55L210 57L208 62L206 57L201 55L206 53L208 48Z"
            fill="#B85D43"
            style={{ transformOrigin: '208px 55px', animation: 'sbSparkleTwinkle 2.6s ease-in-out infinite' }}
          />
        </svg>
      );

    case 'countdown':
      return (
        <svg viewBox="0 0 280 210" fill="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          {/* Rhythmic hourglass / watch tick sparkles */}
          <path
            d="M214 68L216 74L222 76L216 78L214 84L212 78L206 76L212 74L214 68Z"
            fill="#B85D43"
            style={{ transformOrigin: '214px 76px', animation: 'sbSparkleTwinkle 2s ease-in-out infinite' }}
          />
          <path
            d="M72 74L73.5 78L77.5 79.5L73.5 81L72 85L70.5 81L66.5 79.5L70.5 78L72 74Z"
            fill="#4F6352"
            style={{ transformOrigin: '72px 79.5px', animation: 'sbSparkleTwinkle 2s ease-in-out 1s infinite' }}
          />
        </svg>
      );

    case 'timeline':
      return (
        <svg viewBox="0 0 280 210" fill="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          {/* Playful marching motion puffs behind paws */}
          <g style={{ animation: 'sbMotionPuff 1.5s ease-in-out infinite' }} stroke="#2A2421" strokeWidth="1.2" strokeLinecap="round" opacity="0.48">
            <path d="M40 162C33 160 28 156 26 152" />
            <path d="M45 170C37 171 31 169 26 166" />
          </g>
          {/* Gift sparkle above tower */}
          <path
            d="M124 24L126 30L132 32L126 34L124 40L122 34L116 32L122 30L124 24Z"
            fill="#B85D43"
            style={{ transformOrigin: '124px 32px', animation: 'sbSparkleTwinkle 2.1s ease-in-out infinite' }}
          />
        </svg>
      );

    case 'story':
      return (
        <svg viewBox="0 0 280 210" fill="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          {/* Self-drawing hand-sketched terracotta heart (iconic moment from video 00:22-00:24!) */}
          <path
            d="M140 58C140 58 124 47 124 36C124 30.5 128.2 26.5 133.2 26.5C136.6 26.5 139 28.6 140 31.2C141 28.6 143.4 26.5 146.8 26.5C151.8 26.5 156 30.5 156 36C156 47 140 58 140 58Z"
            stroke="#B85D43"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="180"
            style={{ animation: 'sbDashSketch 3.8s ease-in-out infinite' }}
          />
          {/* Ring box diamond starlight glint */}
          <path
            d="M138 104L140 110L146 112L140 114L138 120L136 114L130 112L136 110L138 104Z"
            fill="#B85D43"
            style={{ transformOrigin: '138px 112px', animation: 'sbSparkleTwinkle 1.9s ease-in-out infinite' }}
          />
        </svg>
      );

    case 'dressCode':
      return (
        <svg viewBox="0 0 280 210" fill="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          {/* Twirling sparkles around skirt & bowtie */}
          <path
            d="M46 92L48 97L53 99L48 101L46 106L44 101L39 99L44 97L46 92Z"
            fill="#B85D43"
            style={{ transformOrigin: '46px 99px', animation: 'sbSparkleTwinkle 2.4s ease-in-out infinite' }}
          />
          <path
            d="M234 78L236 83L241 85L236 87L234 92L232 87L227 85L232 83L234 78Z"
            fill="#4F6352"
            style={{ transformOrigin: '234px 85px', animation: 'sbSparkleTwinkle 2.4s ease-in-out 1.1s infinite' }}
          />
        </svg>
      );

    case 'gallery':
      return (
        <svg viewBox="0 0 280 210" fill="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          {/* Shutter glint stars on wooden picture frame corners */}
          <path
            d="M64 46L66 52L72 54L66 56L64 62L62 56L56 54L62 52L64 46Z"
            fill="#B85D43"
            style={{ transformOrigin: '64px 54px', animation: 'sbSparkleTwinkle 2.5s ease-in-out infinite' }}
          />
          <path
            d="M218 42L219.5 46.5L224 48L219.5 49.5L218 54L216.5 49.5L212 48L216.5 46.5L218 42Z"
            fill="#4F6352"
            style={{ transformOrigin: '218px 48px', animation: 'sbSparkleTwinkle 2.5s ease-in-out 1.2s infinite' }}
          />
        </svg>
      );

    case 'rsvp':
      return (
        <svg viewBox="0 0 280 210" fill="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          {/* Tiny hand-drawn love letter hopping cheerfully from the mailbox */}
          <g style={{ animation: 'sbMailHop 3.2s ease-out infinite' }}>
            <rect x="196" y="72" width="22" height="15" rx="2" fill="#FFFDF9" stroke="#2A2421" strokeWidth="1.2" />
            <path d="M196 73L207 81L218 73" stroke="#B85D43" strokeWidth="1.15" strokeLinejoin="round" />
          </g>
          <g style={{ animation: 'sbHeartFloat 3s ease-out 0.9s infinite' }}>
            <path
              d="M126 36C126 36 120 32 120 28.4C120 26.6 121.4 25.4 123 25.4C124.2 25.4 125.2 26.1 126 27.1C126.8 26.1 127.8 25.4 129 25.4C130.6 25.4 132 26.6 132 28.4C132 32 126 36 126 36Z"
              fill="#B85D43"
            />
          </g>
        </svg>
      );

    case 'thankYou':
      return (
        <svg viewBox="0 0 280 210" fill="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          <g style={{ animation: 'sbHeartFloat 2.9s ease-out infinite' }}>
            <path
              d="M142 36C142 36 136 32 136 28.4C136 26.6 137.4 25.4 139 25.4C140.2 25.4 141.2 26.1 142 27.1C142.8 26.1 143.8 25.4 145 25.4C146.6 25.4 148 26.6 148 28.4C148 32 142 36 142 36Z"
              fill="#B85D43"
            />
          </g>
          <path
            d="M214 54L216 59L221 61L216 63L214 68L212 63L207 61L212 59L214 54Z"
            fill="#B85D43"
            style={{ transformOrigin: '214px 61px', animation: 'sbSparkleTwinkle 2.2s ease-in-out infinite' }}
          />
          <path
            d="M66 64L68 69L73 71L68 73L66 78L64 73L59 71L64 69L66 64Z"
            fill="#4F6352"
            style={{ transformOrigin: '66px 71px', animation: 'sbSparkleTwinkle 2.2s ease-in-out 1s infinite' }}
          />
        </svg>
      );
  }
};

/**
 * Minimalist hand-drawn ink SVG fallback for Bear Groom & Bunny Bride scenes
 * (automatically shown if a custom image slot fails to load or is cleared).
 */
const FallbackBearBunnySketch: React.FC<{ scene: StorybookSceneKey }> = ({ scene }) => {
  const accentLabel: Record<StorybookSceneKey, string> = {
    cover: 'Gấu Nâu & Thỏ Trắng dắt tay nhau',
    hero: 'Ngồi bên nhau trên băng ghế gỗ',
    family: 'Đón khách bên hàng rào hoa dại',
    countdown: 'Cùng đếm từng ngày hạnh phúc',
    timeline: 'Mang quà cưới & dẫn đường',
    story: 'Khoảnh khắc cầu hôn ngọt ngào',
    dressCode: 'Váy cưới kem & nơ cam đất',
    gallery: 'Khung tranh lưu giữ kỷ niệm',
    rsvp: 'Hòm thư gỗ gửi lời chúc phúc',
    thankYou: 'Mưa cánh hoa & lời cảm ơn',
  };

  return (
    <svg
      viewBox="0 0 280 200"
      fill="none"
      role="img"
      aria-label={accentLabel[scene]}
      className="mx-auto h-full w-full max-w-[260px]"
    >
      <ellipse cx="140" cy="126" rx="102" ry="44" fill="#EFE4D5" fillOpacity="0.7" />
      <ellipse cx="140" cy="172" rx="92" ry="8" fill="#4F6352" fillOpacity="0.14" />

      <g transform="translate(68, 56)">
        <circle cx="14" cy="14" r="9" fill="#C79A73" stroke="#2A2421" strokeWidth="1.5" />
        <circle cx="52" cy="14" r="9" fill="#C79A73" stroke="#2A2421" strokeWidth="1.5" />
        <circle cx="33" cy="30" r="24" fill="#D5AB84" stroke="#2A2421" strokeWidth="1.5" />
        <ellipse cx="33" cy="36" rx="10" ry="7.5" fill="#F3E5D4" />
        <circle cx="24" cy="26" r="2" fill="#2A2421" />
        <circle cx="42" cy="26" r="2" fill="#2A2421" />
        <ellipse cx="33" cy="33" rx="3.2" ry="2.2" fill="#2A2421" />
        <path d="M29 38C31 40.5 35 40.5 37 38" stroke="#2A2421" strokeWidth="1.3" strokeLinecap="round" />
        <circle cx="19" cy="34" r="3.5" fill="#B85D43" fillOpacity="0.28" />
        <circle cx="47" cy="34" r="3.5" fill="#B85D43" fillOpacity="0.28" />
        <path d="M14 55C14 48 52 48 52 55L56 104H10L14 55Z" fill="#B8B2A9" stroke="#2A2421" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M25 53L33 67L41 53" fill="#FAF6F0" stroke="#2A2421" strokeWidth="1.2" />
        <path d="M26 53L33 57L26 61V53ZM40 53L33 57L40 61V53Z" fill="#B85D43" stroke="#2A2421" strokeWidth="1.1" />
        <circle cx="33" cy="57" r="2.2" fill="#9E4A33" />
      </g>

      <g transform="translate(148, 42)">
        <path d="M12 36C4 52 2 76 6 92H62C66 76 64 52 56 36" fill="#FFFFFF" fillOpacity="0.72" stroke="#2A2421" strokeWidth="1.1" strokeDasharray="3 2" />
        <ellipse cx="24" cy="14" rx="6.5" ry="18" transform="rotate(-10 24 14)" fill="#FFFDF9" stroke="#2A2421" strokeWidth="1.5" />
        <ellipse cx="44" cy="14" rx="6.5" ry="18" transform="rotate(10 44 14)" fill="#FFFDF9" stroke="#2A2421" strokeWidth="1.5" />
        <ellipse cx="24" cy="15" rx="3" ry="11" transform="rotate(-10 24 15)" fill="#EFCBC0" />
        <ellipse cx="44" cy="15" rx="3" ry="11" transform="rotate(10 44 15)" fill="#EFCBC0" />
        <circle cx="34" cy="44" r="22" fill="#FFFDF9" stroke="#2A2421" strokeWidth="1.5" />
        <circle cx="26" cy="42" r="2" fill="#2A2421" />
        <circle cx="42" cy="42" r="2" fill="#2A2421" />
        <path d="M32 47L34 49L36 47" stroke="#B85D43" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M30 51C32 53.5 36 53.5 38 51" stroke="#2A2421" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="20" cy="48" r="3.5" fill="#B85D43" fillOpacity="0.25" />
        <circle cx="48" cy="48" r="3.5" fill="#B85D43" fillOpacity="0.25" />
        <path d="M22 66H46L58 118C44 123 24 123 10 118L22 66Z" fill="#FAF1E2" stroke="#2A2421" strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="52" cy="84" r="6" fill="#F2DEC6" stroke="#2A2421" strokeWidth="1.1" />
        <circle cx="58" cy="88" r="5" fill="#E8C6A8" stroke="#2A2421" strokeWidth="1.1" />
        <path d="M47 89L54 96M55 80L61 75" stroke="#4F6352" strokeWidth="1.4" strokeLinecap="round" />
      </g>

      <path
        d="M140 50C140 50 133 45.2 133 40.8C133 38.6 134.8 37 136.8 37C138.3 37 139.4 37.9 140 39C140.6 37.9 141.7 37 143.2 37C145.2 37 147 38.6 147 40.8C147 45.2 140 50 140 50Z"
        fill="#B85D43"
      />
    </svg>
  );
};

interface StorybookArtworkSlotProps {
  scene: StorybookSceneKey;
  src?: string;
  alt: string;
  eager?: boolean;
  animated?: boolean;
  maxWidthClass?: string;
  className?: string;
}

/**
 * Renders the living animated watercolor Bear & Bunny scene:
 * - Unique per-scene GPU character choreography (walking trot, cozy cuddle, tick-tock, gift march, dress twirl, joyful lift...)
 * - Dynamic grounded contact shadow pulsing in sync with the characters
 * - Synchronized hand-drawn ink micro-animations (rising hearts, teacup steam, ring sparkle, self-drawing heart, hopping mail)
 * - Automatically pauses all motion when animated={false} (e.g. prefers-reduced-motion)
 */
export const StorybookArtworkSlot: React.FC<StorybookArtworkSlotProps> = ({
  scene,
  src,
  alt,
  eager = false,
  animated = true,
  maxWidthClass = 'max-w-[270px]',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = src !== undefined ? src : DEFAULT_STORYBOOK_ILLUSTRATIONS[scene];
  const animationRule = animated ? SCENE_ANIMATION_MAP[scene] : undefined;

  return (
    <div className={`relative mx-auto flex w-full flex-col items-center justify-center ${maxWidthClass} ${className}`}>
      {/* Animated Watercolor Character Layer */}
      <div
        style={{
          animation: animationRule,
          transformOrigin: '50% 82%',
          willChange: animated ? 'transform' : 'auto',
        }}
        className="relative z-10 flex w-full items-center justify-center"
      >
        {!resolvedSrc || failed ? (
          <FallbackBearBunnySketch scene={scene} />
        ) : (
          <img
            src={resolvedSrc}
            alt={alt}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            onError={() => setFailed(true)}
            className="h-auto w-full select-none object-contain"
          />
        )}
      </div>

      {/* Soft Contact Ground Shadow Synced With Character Bounce */}
      {animated && (
        <span
          aria-hidden="true"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(79, 64, 52, 0.28) 0%, transparent 72%)',
            animation: 'sbShadowPulse 2.4s ease-in-out infinite',
          }}
          className="pointer-events-none -mt-3 h-3 w-[64%] rounded-full"
        />
      )}

      {/* Hand-Drawn Animated Ink Micro-Overlay */}
      {animated && <SceneAnimatedInkOverlay scene={scene} />}
    </div>
  );
};

const SB_PEONY_OUTER_PETALS = [0, 60, 120, 180, 240, 300];
const SB_PEONY_INNER_PETALS = [30, 90, 150, 210, 270, 330];
const SB_BLOOM_SCATTER = [
  { tx: -118, ty: -138, rot: -62, size: 12, delay: 70, color: '#F0B6A8' },
  { tx: 126, ty: -132, rot: 70, size: 13, delay: 110, color: '#DF8B77' },
  { tx: -148, ty: -32, rot: -84, size: 11, delay: 140, color: '#9EB7A4' },
  { tx: 152, ty: -24, rot: 82, size: 12, delay: 100, color: '#F5CBBF' },
  { tx: -132, ty: 108, rot: -52, size: 13, delay: 160, color: '#E49B88' },
  { tx: 136, ty: 116, rot: 58, size: 12, delay: 130, color: '#B4C9B9' },
  { tx: -68, ty: -168, rot: -34, size: 10, delay: 180, color: '#F6D7CE' },
  { tx: 76, ty: -164, rot: 42, size: 11, delay: 190, color: '#D67C65' },
  { tx: -82, ty: 154, rot: -44, size: 11, delay: 170, color: '#F0B6A8' },
  { tx: 80, ty: 158, rot: 46, size: 10, delay: 150, color: '#9EB7A4' },
  { tx: -164, ty: 44, rot: -96, size: 11, delay: 200, color: '#E8A594' },
  { tx: 166, ty: 48, rot: 94, size: 11, delay: 210, color: '#F5CBBF' },
];

/**
 * Phase 0 for T2T-022: Enchanted Storybook Blossom Gate — 12-Petal Peony Burst + Twin Arch Shutters (~2.55s, 60fps pure GPU!)
 * - Beat 1 ('bloom'): 12 sculpted peach-rose peony petals bloom open + 12 watercolor petals burst outward + satin ribbon unties
 * - Beat 2 ('parting'): Twin stitched porcelain-blush shutters glide open like butterfly storybook wings revealing Bear & Bunny rising softly
 * - Beat 3 ('dissolve'): Silky opacity cross-dissolve directly into pre-mounted Hero underneath
 */
export const StorybookFloralGateOverlay: React.FC<{
  groomShort: string;
  brideShort: string;
  dateLabel: string;
  guestName?: string;
  coverImg?: string;
  scriptFont: string;
  serifFont: string;
  phase: 'sealed' | 'bloom' | 'parting' | 'dissolve' | 'open';
  reducedMotion: boolean;
  onOpen: () => void;
}> = ({
  groomShort,
  brideShort,
  dateLabel,
  guestName,
  coverImg,
  scriptFont,
  serifFont,
  phase,
  reducedMotion,
  onOpen,
}) => {
  const isStarted = phase !== 'sealed';
  const isParting = phase === 'parting' || phase === 'dissolve';
  const isDissolving = phase === 'dissolve';

  return (
    <div
      data-studio-ignore="true"
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
      aria-label="Chạm bông hoa nở để mở thiệp cưới Gấu Nâu & Thỏ Trắng"
      style={{
        perspective: '1600px',
        backgroundColor: '#FCF9FA',
        backgroundImage: 'linear-gradient(180deg, #FFFFFF 0%, #FAF3F6 55%, #F2F7F5 100%)',
        opacity: isDissolving ? 0 : 1,
        pointerEvents: isStarted ? 'none' : 'auto',
        transition: reducedMotion
          ? 'opacity 250ms ease-out'
          : 'opacity 840ms cubic-bezier(0.22, 1, 0.36, 1)',
        willChange: 'opacity',
      }}
      className="absolute inset-0 z-50 flex h-full w-full cursor-pointer flex-col items-center justify-center overflow-hidden select-none"
    >
      {/* CENTER REVEAL LAYER: BEAR & BUNNY RISING INTO VIEW AS SHUTTERS PART */}
      <div
        style={{
          transform: isParting
            ? 'translate3d(0, -10px, 0) scale(1.05)'
            : isStarted
              ? 'translate3d(0, 4px, 0) scale(0.98)'
              : 'translate3d(0, 14px, 0) scale(0.92)',
          opacity: isParting ? 1 : isStarted ? 0.86 : 0.4,
          transition: 'transform 1150ms cubic-bezier(0.22, 1, 0.36, 1), opacity 760ms ease',
          willChange: 'transform, opacity',
        }}
        className="pointer-events-none relative z-[4] flex w-full flex-col items-center px-6 text-center"
      >
        {/* Warm Blush-Petal Halo Behind Characters */}
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle, rgba(244,196,184,0.46) 0%, rgba(244,196,184,0.14) 44%, transparent 72%)',
            transform: isParting ? 'scale(1.38)' : 'scale(0.9)',
            opacity: isParting ? 1 : 0.35,
            transition: 'transform 1050ms ease, opacity 850ms ease',
          }}
          className="absolute left-1/2 top-1/2 h-[290px] w-[290px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        />
        <StorybookArtworkSlot
          scene="cover"
          src={coverImg}
          alt="Cô dâu Thỏ Trắng dắt tay chú rể Gấu Nâu"
          eager
          animated={!reducedMotion && !isStarted}
          maxWidthClass="max-w-[275px]"
        />
      </div>

      {/* LEFT BUTTERFLY STORYBOOK SHUTTER WING */}
      <div
        aria-hidden="true"
        style={{
          transformOrigin: 'left center',
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
          transform:
            isParting && !reducedMotion
              ? 'translate3d(-92%, 0, 0) rotateY(-44deg)'
              : 'translate3d(0, 0, 0) rotateY(0deg)',
          opacity: isParting ? 0.12 : 1,
          transition: reducedMotion
            ? 'none'
            : 'transform 1180ms cubic-bezier(0.25, 0.06, 0.2, 1), opacity 920ms ease 240ms',
          willChange: 'transform, opacity',
          background: 'linear-gradient(110deg, #FFFFFF 0%, #FAF1F4 68%, #F3E5EA 100%)',
        }}
        className="pointer-events-none absolute inset-y-0 left-0 z-[12] w-[calc(50%+1px)] overflow-hidden border-r border-[#DFC7CF]/80"
      >
        <div className="absolute inset-y-4 left-4 right-0 rounded-tl-[160px] rounded-bl-[22px] border-y border-l border-dashed border-[#B85D43]/28" />
        <img
          src="/images/covers/floral-blush-peony.webp"
          alt=""
          className="absolute -left-8 -top-6 w-40 rotate-[12deg] object-contain opacity-88"
        />
        <img
          src="/images/covers/floral-nordic-sage.webp"
          alt=""
          className="absolute -bottom-6 -left-7 w-40 rotate-[6deg] object-contain opacity-84"
        />
      </div>

      {/* RIGHT BUTTERFLY STORYBOOK SHUTTER WING */}
      <div
        aria-hidden="true"
        style={{
          transformOrigin: 'right center',
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
          transform:
            isParting && !reducedMotion
              ? 'translate3d(92%, 0, 0) rotateY(44deg)'
              : 'translate3d(0, 0, 0) rotateY(0deg)',
          opacity: isParting ? 0.12 : 1,
          transition: reducedMotion
            ? 'none'
            : 'transform 1180ms cubic-bezier(0.25, 0.06, 0.2, 1), opacity 920ms ease 240ms',
          willChange: 'transform, opacity',
          background: 'linear-gradient(250deg, #FFFFFF 0%, #FAF1F4 68%, #F3E5EA 100%)',
        }}
        className="pointer-events-none absolute inset-y-0 right-0 z-[12] w-[calc(50%+1px)] overflow-hidden border-l border-[#DFC7CF]/80"
      >
        <div className="absolute inset-y-4 left-0 right-4 rounded-tr-[160px] rounded-br-[22px] border-y border-r border-dashed border-[#B85D43]/28" />
        <img
          src="/images/covers/floral-blush-peony.webp"
          alt=""
          className="absolute -right-8 -top-6 w-40 -scale-x-100 -rotate-[12deg] object-contain opacity-88"
        />
        <img
          src="/images/covers/floral-nordic-sage.webp"
          alt=""
          className="absolute -bottom-6 -right-7 w-40 -scale-x-100 -rotate-[6deg] object-contain opacity-84"
        />
      </div>

      {/* HORIZONTAL STITCHED TERRACOTTA-BLUSH RIBBON (UNTIES SMOOTHLY APART ON TAP) */}
      <div className="pointer-events-none absolute inset-x-0 top-[49%] z-[18] flex -translate-y-1/2 items-center">
        <div
          style={{
            transformOrigin: 'left center',
            transform: isStarted ? 'scaleX(0)' : 'scaleX(1)',
            opacity: isStarted ? 0 : 0.92,
            transition: 'transform 640ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease',
            willChange: 'transform, opacity',
            background: 'linear-gradient(180deg, #E29B89 0%, #C66D55 52%, #AA533C 100%)',
          }}
          className="h-[11px] w-1/2 border-y border-[#F7D7CD]/75"
        />
        <div
          style={{
            transformOrigin: 'right center',
            transform: isStarted ? 'scaleX(0)' : 'scaleX(1)',
            opacity: isStarted ? 0 : 0.92,
            transition: 'transform 640ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease',
            willChange: 'transform, opacity',
            background: 'linear-gradient(180deg, #E29B89 0%, #C66D55 52%, #AA533C 100%)',
          }}
          className="h-[11px] w-1/2 border-y border-[#F7D7CD]/75"
        />
      </div>

      {/* TOP SCRIPT INVITATION HEADER */}
      <div
        style={{
          opacity: isStarted ? 0 : 1,
          transform: isStarted ? 'translate3d(0, -14px, 0)' : 'translate3d(0, 0, 0)',
          transition: 'opacity 480ms ease, transform 560ms ease',
        }}
        className="pointer-events-none absolute inset-x-0 top-10 z-[22] flex flex-col items-center px-6 text-center"
      >
        {guestName && (
          <p className="mb-2 rounded-full border border-[#B85D43]/30 bg-white/85 px-3.5 py-0.5 text-[10.5px] font-semibold text-[#B85D43]">
            Kính gửi: {guestName}
          </p>
        )}
        <p
          style={{ fontFamily: scriptFont }}
          className="px-2 text-[36px] font-semibold leading-[1.2] text-[#2A2421] sm:text-[40px]"
        >
          You are invited
        </p>
        <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#4F6352]">
          CHUYỆN TÌNH GẤU NÂU &amp; THỎ TRẮNG
        </p>
      </div>

      {/* CENTER BLOOMING 12-PETAL PEONY & SAGE LEAF CREST */}
      <div className="pointer-events-none absolute left-1/2 top-[49%] z-[28] -translate-x-1/2 -translate-y-1/2">
        {/* 4 Eucalyptus Sage Leaves Spreading Behind Peony */}
        {[45, 135, 225, 315].map((deg, idx) => (
          <span
            key={`leaf-${deg}`}
            aria-hidden="true"
            style={{
              background: 'linear-gradient(180deg, #86A28B 0%, #4F6B56 100%)',
              borderRadius: '70% 10% 70% 10%',
              transform: isParting
                ? `translate(-50%, -50%) rotate(${deg + 18}deg) translate3d(0, -96px, 0) scale(1.22)`
                : isStarted
                  ? `translate(-50%, -50%) rotate(${deg + 8}deg) translate3d(0, -60px, 0) scale(1.12)`
                  : `translate(-50%, -50%) rotate(${deg}deg) translate3d(0, -34px, 0) scale(0.9)`,
              opacity: isParting ? 0 : 0.88,
              transition: `transform 860ms cubic-bezier(0.22, 1, 0.36, 1) ${idx * 24}ms, opacity 620ms ease ${isParting ? 160 : 0}ms`,
              willChange: 'transform, opacity',
            }}
            className="absolute left-1/2 top-1/2 h-[42px] w-[22px]"
          />
        ))}

        {/* 6 OUTER BLUSH-CREAM PEONY PETALS (BLOOM OUTWARD 360°!) */}
        {SB_PEONY_OUTER_PETALS.map((deg, idx) => (
          <span
            key={`sb-outer-${deg}`}
            aria-hidden="true"
            style={{
              background: 'linear-gradient(180deg, #FFFDFC 0%, #F8DCD4 58%, #E49A88 100%)',
              borderRadius: '54% 54% 46% 46% / 74% 74% 26% 26%',
              transform: isParting
                ? `translate(-50%, -50%) rotate(${deg + 26}deg) translate3d(0, -108px, 0) scale(1.25)`
                : isStarted
                  ? `translate(-50%, -50%) rotate(${deg + 10}deg) translate3d(0, -58px, 0) scale(1.16)`
                  : `translate(-50%, -50%) rotate(${deg}deg) translate3d(0, -28px, 0) scale(0.86)`,
              opacity: isParting ? 0 : 0.96,
              transition: `transform ${isParting ? 920 : 700}ms cubic-bezier(0.22, 1, 0.36, 1) ${idx * 22}ms, opacity 640ms ease ${isParting ? 150 : 0}ms`,
              willChange: 'transform, opacity',
            }}
            className="absolute left-1/2 top-1/2 h-[54px] w-[34px] border border-white/80 shadow-xs"
          />
        ))}

        {/* 6 INNER CORAL-TERRACOTTA PETALS */}
        {SB_PEONY_INNER_PETALS.map((deg, idx) => (
          <span
            key={`sb-inner-${deg}`}
            aria-hidden="true"
            style={{
              background: 'linear-gradient(180deg, #FCEAE4 0%, #EAA390 62%, #C96F56 100%)',
              borderRadius: '52% 52% 48% 48% / 72% 72% 28% 28%',
              transform: isParting
                ? `translate(-50%, -50%) rotate(${deg - 24}deg) translate3d(0, -86px, 0) scale(1.18)`
                : isStarted
                  ? `translate(-50%, -50%) rotate(${deg - 10}deg) translate3d(0, -44px, 0) scale(1.1)`
                  : `translate(-50%, -50%) rotate(${deg}deg) translate3d(0, -18px, 0) scale(0.76)`,
              opacity: isParting ? 0 : 0.94,
              transition: `transform ${isParting ? 880 : 680}ms cubic-bezier(0.22, 1, 0.36, 1) ${35 + idx * 24}ms, opacity 600ms ease ${isParting ? 120 : 0}ms`,
              willChange: 'transform, opacity',
            }}
            className="absolute left-1/2 top-1/2 h-[40px] w-[25px] border border-white/70"
          />
        ))}

        {/* 12 WATERCOLOR ROSE & SAGE PETALS BURSTING OUTWARD */}
        {!reducedMotion &&
          SB_BLOOM_SCATTER.map((petal, idx) => (
            <span
              key={`sb-scatter-${idx}`}
              aria-hidden="true"
              style={{
                width: petal.size,
                height: petal.size * 0.72,
                backgroundColor: petal.color,
                borderRadius: '72% 14% 72% 14%',
                transform: isStarted
                  ? `translate(-50%, -50%) translate3d(${petal.tx}px, ${petal.ty}px, 0) rotate(${petal.rot}deg) scale(1.05)`
                  : 'translate(-50%, -50%) translate3d(0, 0, 0) rotate(0deg) scale(0.2)',
                opacity: isParting ? 0 : isStarted ? 0.92 : 0,
                transition: `transform 1260ms cubic-bezier(0.16, 1, 0.3, 1) ${petal.delay}ms, opacity 760ms ease ${isParting ? 240 : petal.delay}ms`,
                willChange: 'transform, opacity',
              }}
              className="absolute left-1/2 top-1/2"
            />
          ))}

        {/* CENTRAL SCULPTED TERRACOTTA HEART SEAL */}
        <div
          style={{
            transform: isParting
              ? 'scale(1.22) rotate(-14deg)'
              : isStarted
                ? 'scale(1.08)'
                : 'scale(1)',
            opacity: isParting ? 0 : 1,
            transition: 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1), opacity 460ms ease 120ms',
            willChange: 'transform, opacity',
          }}
          className="relative z-10 flex h-[62px] w-[62px] items-center justify-center rounded-full border-2 border-[#FCEAE4] bg-gradient-to-br from-[#D67A61] via-[#B85D43] to-[#8C412B] shadow-[0_12px_26px_-6px_rgba(140,65,43,0.52)]"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6 fill-[#FFFDFB]" aria-hidden="true">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </div>
      </div>

      {/* BOTTOM COUPLE NAMES + CTA BUTTON */}
      <div
        style={{
          opacity: isStarted ? 0 : 1,
          transform: isStarted ? 'translate3d(0, 14px, 0)' : 'translate3d(0, 0, 0)',
          transition: 'opacity 460ms ease, transform 540ms ease',
        }}
        className="pointer-events-none absolute inset-x-0 bottom-8 z-[24] flex w-full flex-col items-center px-6 text-center"
      >
        <InkStitchDivider className="mb-3" />
        <p
          style={{ fontFamily: serifFont }}
          className="text-[22px] font-semibold uppercase tracking-[0.16em] text-[#2A2421]"
        >
          {groomShort} &amp; {brideShort}
        </p>
        <p className="mt-1 text-xs font-medium tracking-[0.24em] text-[#6B5E55]">{dateLabel}</p>
        <span className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#B85D43] px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FFFDFB] shadow-[0_12px_26px_-10px_rgba(184,93,67,0.65)]">
          <span>Chạm nở hoa mở thiệp</span>
        </span>
      </div>
    </div>
  );
};
