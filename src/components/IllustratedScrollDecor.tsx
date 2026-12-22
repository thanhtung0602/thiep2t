import React from 'react';
import { TemplateCoverLayout } from '../types/wedding';

export type IllustratedScrollVariant = 'fairy-letter' | 'cottage-lace' | 'swan-rococo';

export interface IllustratedScrollSpec {
  variant: IllustratedScrollVariant;
  fullUrl: string;
  topUrl: string;
  midUrl: string;
  botUrl: string;
  outerBgHex: string;
  sheetMaxWidthClass: string;
  innerPadClass: string;
  compactSingleCol: boolean;
}

export const ILLUSTRATED_SCROLL_SPECS: Partial<Record<TemplateCoverLayout, IllustratedScrollSpec>> = {
  'vn-thu-tinh-hoa-sao': {
    variant: 'fairy-letter',
    fullUrl: '/images/backgrounds/bg-fairy-letter.jpg',
    topUrl: '/images/backgrounds/bg-fairy-letter-top.jpg',
    midUrl: '/images/backgrounds/bg-fairy-letter-mid.jpg',
    botUrl: '/images/backgrounds/bg-fairy-letter-bot.jpg',
    outerBgHex: '#DCE2CE',
    sheetMaxWidthClass: 'max-w-[680px]',
    // Percentage vertical padding tracks exact aspect ratio of top/bottom artwork across every screen width
    innerPadClass: 'px-[9.5%] pt-[31%] pb-[43%] sm:px-[10%]',
    compactSingleCol: true,
  },
  'vn-ngoi-nha-ren-hong': {
    variant: 'cottage-lace',
    fullUrl: '/images/backgrounds/bg-cottage-lace.jpg',
    topUrl: '/images/backgrounds/bg-cottage-lace-top.jpg',
    midUrl: '/images/backgrounds/bg-cottage-lace-mid.jpg',
    botUrl: '/images/backgrounds/bg-cottage-lace-bot.jpg',
    outerBgHex: '#E8E3D2',
    // Slightly wider desktop canvas so the lace-framed cream interior stays spacious & readable (~495px)
    sheetMaxWidthClass: 'max-w-[760px]',
    innerPadClass: 'pl-[18.5%] pr-[16.5%] pt-[48%] pb-[52%] sm:pl-[19%] sm:pr-[17%]',
    compactSingleCol: true,
  },
  'vn-doi-thien-nga-rococo': {
    variant: 'swan-rococo',
    fullUrl: '/images/backgrounds/bg-swan-rococo.jpg',
    topUrl: '/images/backgrounds/bg-swan-rococo-top.jpg',
    midUrl: '/images/backgrounds/bg-swan-rococo-mid.jpg',
    botUrl: '/images/backgrounds/bg-swan-rococo-bot.jpg',
    outerBgHex: '#EAE0D2',
    sheetMaxWidthClass: 'max-w-[680px]',
    innerPadClass: 'px-[9.5%] pt-[32%] pb-[30%] sm:px-[10%]',
    compactSingleCol: true,
  },
};

export function resolveIllustratedScrollSpec(
  layout?: TemplateCoverLayout
): IllustratedScrollSpec | null {
  if (!layout) return null;
  return ILLUSTRATED_SCROLL_SPECS[layout] || null;
}

/**
 * Scrollable Illustrated Vertical Canvas:
 * - Tiled seamless middle artwork repeats infinitely with ZERO distortion or horizontal seams.
 * - Full-resolution top & bottom artwork caps anchor at the very top and bottom of the scrolling card.
 * - Hand-crafted matching watercolor/lace/rococo side flourishes enrich the extended scrolling edges.
 */
export const IllustratedScrollBackdrop: React.FC<{ spec: IllustratedScrollSpec }> = React.memo(
  ({ spec }) => {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {/* Layer 1: Seamlessly repeating vertical middle canvas (scrolls naturally with content!) */}
        <div
          className="absolute inset-0"
          style={{
            backgroundColor: spec.outerBgHex,
            backgroundImage: `url(${spec.midUrl})`,
            backgroundRepeat: 'repeat-y',
            backgroundSize: '100% auto',
            backgroundPosition: 'top center',
          }}
        />

        {/* Layer 2: Top original artwork cap (feathered gently along bottom 8% into tiled middle) */}
        <img
          src={spec.topUrl}
          alt=""
          loading="eager"
          decoding="async"
          style={{
            WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 91%, transparent 100%)',
            maskImage: 'linear-gradient(to bottom, #000 0%, #000 91%, transparent 100%)',
          }}
          className="absolute inset-x-0 top-0 z-[1] block h-auto w-full select-none"
        />

        {/* Layer 3: Bottom original artwork cap (feathered smoothly along top 15% into tiled middle) */}
        <img
          src={spec.botUrl}
          alt=""
          loading="eager"
          decoding="async"
          style={{
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, #000 16%, #000 100%)',
            maskImage: 'linear-gradient(to bottom, transparent 0%, #000 16%, #000 100%)',
          }}
          className="absolute inset-x-0 bottom-0 z-[1] block h-auto w-full select-none"
        />

        {/* Layer 4: Bespoke Hand-Crafted Scrolling Side Ornaments matching each illustration style */}
        {spec.variant === 'fairy-letter' && (
          <div className="absolute inset-0 z-[2]">
            {/* Mid-upper right: olive vine tendril + golden 8-point star */}
            <svg
              viewBox="0 0 90 150"
              fill="none"
              className="absolute right-0 top-[26%] w-12 opacity-85 sm:w-14"
            >
              <path
                d="M88 8 C66 28, 56 54, 70 84 C78 102, 74 126, 56 144"
                stroke="#6D8452"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <path
                d="M66 42 C52 36, 44 44, 52 54 C60 60, 68 50, 66 42 Z"
                fill="#C4D4A2"
                stroke="#6D8452"
                strokeWidth="1.1"
              />
              <path
                d="M70 86 C56 88, 50 100, 60 106 C70 110, 74 96, 70 86 Z"
                fill="#D4E0B5"
                stroke="#6D8452"
                strokeWidth="1.1"
              />
              <path
                d="M36 66 L40 76 L50 74 L42 82 L47 92 L37 86 L31 94 L32 83 L22 80 L32 76 Z"
                fill="#F2D76B"
                stroke="#B59132"
                strokeWidth="0.9"
              />
            </svg>

            {/* Center left: pink fairy lily twin buds + sage ribbon leaf */}
            <svg
              viewBox="0 0 90 160"
              fill="none"
              className="absolute left-0 top-[47%] w-12 opacity-85 sm:w-14"
            >
              <path
                d="M2 14 C24 34, 34 62, 18 96 C10 114, 16 138, 32 152"
                stroke="#6D8452"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <path
                d="M24 52 C38 42, 48 52, 36 64 C28 70, 22 60, 24 52 Z"
                fill="#F5A8B8"
                stroke="#B95D72"
                strokeWidth="1"
              />
              <path
                d="M32 64 C46 58, 52 70, 40 78 C32 82, 28 72, 32 64 Z"
                fill="#FAD0D9"
                stroke="#B95D72"
                strokeWidth="0.9"
              />
              <path
                d="M16 108 C30 104, 38 114, 28 124 C18 130, 12 118, 16 108 Z"
                fill="#C7D7A7"
                stroke="#6D8452"
                strokeWidth="1.1"
              />
            </svg>

            {/* Lower-mid right: vintage botanical seal + tiny golden star */}
            <svg
              viewBox="0 0 90 150"
              fill="none"
              className="absolute right-0 top-[68%] w-12 opacity-80 sm:w-14"
            >
              <circle
                cx="56"
                cy="62"
                r="24"
                stroke="#9C957D"
                strokeWidth="1"
                strokeDasharray="3 3"
                opacity="0.6"
              />
              <circle cx="56" cy="62" r="17" stroke="#9C957D" strokeWidth="0.8" opacity="0.5" />
              <path
                d="M88 18 C72 44, 68 82, 82 126"
                stroke="#6D8452"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M42 104 L46 113 L56 112 L48 119 L52 128 L43 123 L37 130 L38 120 L29 117 L38 113 Z"
                fill="#F2D76B"
                stroke="#B59132"
                strokeWidth="0.85"
              />
            </svg>
          </div>
        )}

        {spec.variant === 'cottage-lace' && (
          <div className="absolute inset-0 z-[2]">
            {/* Mid-upper right: dainty pastel pink ribbon bow along lace edge */}
            <svg
              viewBox="0 0 84 110"
              fill="none"
              className="absolute right-[2%] top-[28%] w-11 opacity-90 sm:w-13"
            >
              <path
                d="M42 46 C26 30, 10 38, 18 54 C24 62, 36 56, 42 48 Z"
                fill="#F1B7C7"
                stroke="#C97A90"
                strokeWidth="1.1"
              />
              <path
                d="M42 46 C58 30, 74 38, 66 54 C60 62, 48 56, 42 48 Z"
                fill="#F6CBD7"
                stroke="#C97A90"
                strokeWidth="1.1"
              />
              <path
                d="M40 50 C34 68, 26 82, 22 96 M44 50 C50 68, 58 82, 62 96"
                stroke="#D98EA2"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <circle cx="42" cy="48" r="5" fill="#E59CB0" stroke="#C46C84" strokeWidth="1" />
            </svg>

            {/* Center left: storybook curly green vine & pastel bellflower on polka-dot margin */}
            <svg
              viewBox="0 0 84 140"
              fill="none"
              className="absolute left-[1%] top-[49%] w-11 opacity-90 sm:w-13"
            >
              <path
                d="M12 12 C38 22, 48 52, 28 74 C14 88, 22 108, 42 102 C56 98, 52 80, 38 82"
                stroke="#7B9B54"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              <circle cx="42" cy="90" r="7" fill="#FBD5DF" stroke="#D17B93" strokeWidth="1" />
              <circle cx="42" cy="90" r="2.5" fill="#FFF2B8" />
              <circle cx="30" cy="36" r="5.5" fill="#F8C6D4" stroke="#CE7991" strokeWidth="1" />
              <circle cx="30" cy="36" r="2" fill="#FFFDF8" />
            </svg>

            {/* Lower-mid right: delicate pink flower cluster + curly vine */}
            <svg
              viewBox="0 0 84 130"
              fill="none"
              className="absolute right-[1.5%] top-[69%] w-11 opacity-90 sm:w-13"
            >
              <path
                d="M70 16 C48 28, 38 56, 56 76 C68 88, 58 106, 40 100"
                stroke="#7B9B54"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="46" cy="52" r="7.5" fill="#FCE0E8" stroke="#D47E96" strokeWidth="1" />
              <circle cx="46" cy="52" r="2.6" fill="#F7DC7E" />
              <circle cx="58" cy="88" r="6" fill="#E3EDB8" stroke="#85A15D" strokeWidth="1" />
              <circle cx="58" cy="88" r="2" fill="#FFFDF7" />
            </svg>
          </div>
        )}

        {spec.variant === 'swan-rococo' && (
          <div className="absolute inset-0 z-[2]">
            {/* Mid-upper left & right: paired antique-gold Rococo scroll clasps */}
            <svg
              viewBox="0 0 56 140"
              fill="none"
              className="absolute left-[1%] top-[30%] w-8 opacity-85 sm:w-10"
            >
              <path
                d="M14 14 C34 26, 36 52, 20 70 C36 88, 34 114, 14 126"
                stroke="#B89352"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M16 42 C28 46, 28 60, 18 64 M16 98 C28 94, 28 80, 18 76"
                stroke="#D4B77C"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <circle cx="24" cy="70" r="4" fill="#F3D6DB" stroke="#B89352" strokeWidth="1" />
            </svg>
            <svg
              viewBox="0 0 56 140"
              fill="none"
              className="absolute right-[1%] top-[30%] w-8 -scale-x-100 opacity-85 sm:w-10"
            >
              <path
                d="M14 14 C34 26, 36 52, 20 70 C36 88, 34 114, 14 126"
                stroke="#B89352"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M16 42 C28 46, 28 60, 18 64 M16 98 C28 94, 28 80, 18 76"
                stroke="#D4B77C"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <circle cx="24" cy="70" r="4" fill="#F3D6DB" stroke="#B89352" strokeWidth="1" />
            </svg>

            {/* Lower-mid left & right: delicate rose-bud & porcelain-gold Rococo crests */}
            <svg
              viewBox="0 0 56 140"
              fill="none"
              className="absolute left-[1%] top-[62%] w-8 opacity-85 sm:w-10"
            >
              <path
                d="M12 16 C32 34, 34 56, 18 70 C34 84, 32 106, 12 124"
                stroke="#B89352"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <circle cx="24" cy="54" r="5" fill="#F5CFD6" stroke="#B8828D" strokeWidth="0.9" />
              <circle cx="24" cy="86" r="4.5" fill="#F8E2E6" stroke="#B8828D" strokeWidth="0.9" />
              <circle cx="20" cy="70" r="3" fill="#E8D2A2" stroke="#9E7940" strokeWidth="0.9" />
            </svg>
            <svg
              viewBox="0 0 56 140"
              fill="none"
              className="absolute right-[1%] top-[62%] w-8 -scale-x-100 opacity-85 sm:w-10"
            >
              <path
                d="M12 16 C32 34, 34 56, 18 70 C34 84, 32 106, 12 124"
                stroke="#B89352"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <circle cx="24" cy="54" r="5" fill="#F5CFD6" stroke="#B8828D" strokeWidth="0.9" />
              <circle cx="24" cy="86" r="4.5" fill="#F8E2E6" stroke="#B8828D" strokeWidth="0.9" />
              <circle cx="20" cy="70" r="3" fill="#E8D2A2" stroke="#9E7940" strokeWidth="0.9" />
            </svg>
          </div>
        )}
      </div>
    );
  }
);

IllustratedScrollBackdrop.displayName = 'IllustratedScrollBackdrop';

/**
 * Hand-crafted bespoke illustrated section divider between sections of each scrolling art card.
 */
export const IllustratedSectionDivider: React.FC<{ variant: IllustratedScrollVariant }> = React.memo(
  ({ variant }) => {
    if (variant === 'fairy-letter') {
      return (
        <div aria-hidden="true" className="my-2 flex items-center justify-center py-1.5">
          <svg viewBox="0 0 220 26" fill="none" className="h-5 w-44 opacity-85">
            <path
              d="M12 13 C42 13, 62 7, 92 13"
              stroke="#7A915E"
              strokeWidth="1.15"
              strokeLinecap="round"
            />
            <path
              d="M208 13 C178 13, 158 7, 128 13"
              stroke="#7A915E"
              strokeWidth="1.15"
              strokeLinecap="round"
            />
            <ellipse cx="72" cy="10" rx="5.5" ry="2.4" transform="rotate(-18 72 10)" fill="#C9D8AA" stroke="#6D8452" strokeWidth="0.8" />
            <ellipse cx="148" cy="10" rx="5.5" ry="2.4" transform="rotate(18 148 10)" fill="#C9D8AA" stroke="#6D8452" strokeWidth="0.8" />
            <circle cx="84" cy="14" r="2.2" fill="#F1A7B7" />
            <circle cx="136" cy="14" r="2.2" fill="#F1A7B7" />
            <path
              d="M110 3 L112.6 9.8 L119.5 10.4 L114 14.8 L115.8 21.5 L110 17.6 L104.2 21.5 L106 14.8 L100.5 10.4 L107.4 9.8 Z"
              fill="#F2D76B"
              stroke="#B59132"
              strokeWidth="0.9"
            />
          </svg>
        </div>
      );
    }

    if (variant === 'cottage-lace') {
      return (
        <div aria-hidden="true" className="my-2 flex items-center justify-center py-1.5">
          <svg viewBox="0 0 220 26" fill="none" className="h-5 w-40 opacity-90">
            <path
              d="M14 13 Q26 7 38 13 T62 13 T86 13"
              stroke="#DFB3C1"
              strokeWidth="1.2"
              strokeDasharray="2.5 2.5"
            />
            <path
              d="M134 13 Q146 7 158 13 T182 13 T206 13"
              stroke="#DFB3C1"
              strokeWidth="1.2"
              strokeDasharray="2.5 2.5"
            />
            {/* Center mini pastel pink bow */}
            <path
              d="M110 13 C101 6, 93 10, 97 16 C100 19, 106 17, 110 14 Z"
              fill="#F3BDCB"
              stroke="#C8758C"
              strokeWidth="0.9"
            />
            <path
              d="M110 13 C119 6, 127 10, 123 16 C120 19, 114 17, 110 14 Z"
              fill="#F7CFD9"
              stroke="#C8758C"
              strokeWidth="0.9"
            />
            <circle cx="110" cy="13.5" r="2.6" fill="#D98299" />
          </svg>
        </div>
      );
    }

    return (
      <div aria-hidden="true" className="my-2 flex items-center justify-center py-1.5">
        <svg viewBox="0 0 240 28" fill="none" className="h-5 w-48 opacity-90">
          <path
            d="M14 14 H86 C94 14, 98 6, 106 10"
            stroke="#C29F5E"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          <path
            d="M226 14 H154 C146 14, 142 6, 134 10"
            stroke="#C29F5E"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          <path
            d="M94 17 C100 22, 108 18, 112 14 C116 10, 124 6, 130 11"
            stroke="#B48E4B"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <path
            d="M146 17 C140 22, 132 18, 128 14 C124 10, 116 6, 110 11"
            stroke="#B48E4B"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <circle cx="120" cy="14" r="3.4" fill="#F5D9DE" stroke="#A68142" strokeWidth="1" />
        </svg>
      </div>
    );
  }
);

IllustratedSectionDivider.displayName = 'IllustratedSectionDivider';
