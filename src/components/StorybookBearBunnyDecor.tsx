import React, { useState } from 'react';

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

/** Hand-drawn wavy ink divider with tiny terracotta heart dot */
export const InkWavyDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 320 26" fill="none" className={`mx-auto w-full max-w-[300px] ${className}`} aria-hidden="true">
    <path
      d="M8 14C34 7 58 21 88 13C118 5 138 15 152 14"
      stroke="#2A2421"
      strokeWidth="1"
      strokeLinecap="round"
      opacity="0.45"
    />
    <path
      d="M168 14C186 15 206 5 234 14C262 22 288 7 312 13"
      stroke="#2A2421"
      strokeWidth="1"
      strokeLinecap="round"
      opacity="0.45"
    />
    <path
      d="M160 18.5C160 18.5 154.5 14.8 154.5 11.4C154.5 9.6 155.9 8.4 157.5 8.4C158.7 8.4 159.5 9.1 160 10C160.5 9.1 161.3 8.4 162.5 8.4C164.1 8.4 165.5 9.6 165.5 11.4C165.5 14.8 160 18.5 160 18.5Z"
      fill="#B85D43"
      fillOpacity="0.88"
    />
  </svg>
);

/** Playful hand-drawn paper airplane flight path divider */
export const InkPaperPlaneDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 340 42" fill="none" className={`mx-auto w-full max-w-[320px] ${className}`} aria-hidden="true">
    <path
      d="M12 28C56 34 86 12 128 20C156 26 162 12 146 10C132 8 128 24 154 27C192 31 232 16 276 20"
      stroke="#2A2421"
      strokeWidth="1"
      strokeDasharray="3 4"
      strokeLinecap="round"
      opacity="0.48"
    />
    <g transform="translate(284, 11) rotate(-8)">
      <path d="M0 9L24 0L16 18L10 11L0 9Z" fill="#FAF6F0" stroke="#2A2421" strokeWidth="1.15" strokeLinejoin="round" />
      <path d="M24 0L10 11L11 16" stroke="#B85D43" strokeWidth="1" strokeLinecap="round" />
    </g>
  </svg>
);

/** Herbal botanical sage vine divider */
export const InkBotanicalVineDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 320 30" fill="none" className={`mx-auto w-full max-w-[300px] ${className}`} aria-hidden="true">
    <path
      d="M20 16C74 11 114 20 160 15C206 10 246 20 300 14"
      stroke="#4F6352"
      strokeWidth="1"
      strokeLinecap="round"
      opacity="0.6"
    />
    {[76, 124, 196, 244].map((x, idx) => (
      <g key={x} transform={`translate(${x}, 15)`}>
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

/** Minimalist ink heartbeat line (matches playful countdown transition) */
export const InkHeartbeatDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 340 36" fill="none" className={`mx-auto w-full max-w-[320px] ${className}`} aria-hidden="true">
    <path
      d="M8 20H116L124 14L132 25L140 6L149 29L157 17L164 20H188L196 11L205 28L213 15L220 20H332"
      stroke="#2A2421"
      strokeWidth="1"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.45"
    />
  </svg>
);

/** Continuous hand-drawn ink line looping into a subtle center heart */
export const InkHeartLoopDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 340 44" fill="none" className={`mx-auto w-full max-w-[320px] ${className}`} aria-hidden="true">
    <path
      d="M8 32C64 29 112 26 154 27C164 27 176 18 176 11C176 5 167 4 162 11C157 4 148 5 148 11C148 18 160 27 170 27C214 26 270 29 332 32"
      stroke="#2A2421"
      strokeWidth="1.05"
      strokeLinecap="round"
      opacity="0.5"
    />
  </svg>
);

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
      {/* Soft watercolor wash backdrop */}
      <ellipse cx="140" cy="126" rx="102" ry="44" fill="#EFE4D5" fillOpacity="0.7" />
      <ellipse cx="140" cy="172" rx="92" ry="8" fill="#4F6352" fillOpacity="0.14" />

      {/* Chubby Brown Bear Groom (Left) */}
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
        {/* Gray Suit Body */}
        <path d="M14 55C14 48 52 48 52 55L56 104H10L14 55Z" fill="#B8B2A9" stroke="#2A2421" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M25 53L33 67L41 53" fill="#FAF6F0" stroke="#2A2421" strokeWidth="1.2" />
        {/* Terracotta Bowtie */}
        <path d="M26 53L33 57L26 61V53ZM40 53L33 57L40 61V53Z" fill="#B85D43" stroke="#2A2421" strokeWidth="1.1" />
        <circle cx="33" cy="57" r="2.2" fill="#9E4A33" />
      </g>

      {/* Cute White Bunny Bride (Right) */}
      <g transform="translate(148, 42)">
        {/* Miniature Veil */}
        <path d="M12 36C4 52 2 76 6 92H62C66 76 64 52 56 36" fill="#FFFFFF" fillOpacity="0.72" stroke="#2A2421" strokeWidth="1.1" strokeDasharray="3 2" />
        {/* Long Bunny Ears */}
        <ellipse cx="24" cy="14" rx="6.5" ry="18" transform="rotate(-10 24 14)" fill="#FFFDF9" stroke="#2A2421" strokeWidth="1.5" />
        <ellipse cx="44" cy="14" rx="6.5" ry="18" transform="rotate(10 44 14)" fill="#FFFDF9" stroke="#2A2421" strokeWidth="1.5" />
        <ellipse cx="24" cy="15" rx="3" ry="11" transform="rotate(-10 24 15)" fill="#EFCBC0" />
        <ellipse cx="44" cy="15" rx="3" ry="11" transform="rotate(10 44 15)" fill="#EFCBC0" />
        {/* Head */}
        <circle cx="34" cy="44" r="22" fill="#FFFDF9" stroke="#2A2421" strokeWidth="1.5" />
        <circle cx="26" cy="42" r="2" fill="#2A2421" />
        <circle cx="42" cy="42" r="2" fill="#2A2421" />
        <path d="M32 47L34 49L36 47" stroke="#B85D43" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M30 51C32 53.5 36 53.5 38 51" stroke="#2A2421" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="20" cy="48" r="3.5" fill="#B85D43" fillOpacity="0.25" />
        <circle cx="48" cy="48" r="3.5" fill="#B85D43" fillOpacity="0.25" />
        {/* Flowing Cream Wedding Dress */}
        <path d="M22 66H46L58 118C44 123 24 123 10 118L22 66Z" fill="#FAF1E2" stroke="#2A2421" strokeWidth="1.5" strokeLinejoin="round" />
        {/* Cream Rose Bouquet */}
        <circle cx="52" cy="84" r="6" fill="#F2DEC6" stroke="#2A2421" strokeWidth="1.1" />
        <circle cx="58" cy="88" r="5" fill="#E8C6A8" stroke="#2A2421" strokeWidth="1.1" />
        <path d="M47 89L54 96M55 80L61 75" stroke="#4F6352" strokeWidth="1.4" strokeLinecap="round" />
      </g>

      {/* Center Terracotta Heart */}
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
  maxWidthClass?: string;
  className?: string;
}

/**
 * Renders either the custom watercolor illustration (blended directly into #FAF6F0 paper via mix-blend-multiply)
 * or falls back seamlessly to our minimalist hand-drawn Bear & Bunny ink SVG if the image is absent/broken.
 */
export const StorybookArtworkSlot: React.FC<StorybookArtworkSlotProps> = ({
  scene,
  src,
  alt,
  eager = false,
  maxWidthClass = 'max-w-[270px]',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = src !== undefined ? src : DEFAULT_STORYBOOK_ILLUSTRATIONS[scene];

  if (!resolvedSrc || failed) {
    return (
      <div className={`mx-auto w-full ${maxWidthClass} ${className}`}>
        <FallbackBearBunnySketch scene={scene} />
      </div>
    );
  }

  return (
    <div className={`mx-auto flex w-full items-center justify-center ${maxWidthClass} ${className}`}>
      <img
        src={resolvedSrc}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => setFailed(true)}
        className="h-auto w-full select-none object-contain mix-blend-multiply"
      />
    </div>
  );
};
