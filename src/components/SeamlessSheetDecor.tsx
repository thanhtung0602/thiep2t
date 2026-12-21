import React from 'react';
import {
  SeamlessDividerMotif,
  SeamlessMarginFrame,
  SeamlessPaperTexture,
  SeamlessSheetConfig,
} from '../utils/seamlessSheetThemes';
import { ModernSheetAccentArt } from './ModernSheetAccents';

/**
 * Full-height continuous SVG surface texture for monolithic seamless wedding cards.
 * 100% original lightweight vector motifs — zero external copyrighted textures.
 */
export const SeamlessSheetBackdropArt: React.FC<{ config: SeamlessSheetConfig }> = React.memo(
  ({ config }) => {
    const stroke = config.patternStrokeHex;
    const texture: SeamlessPaperTexture = config.texture;
    const marginFrame: SeamlessMarginFrame = config.marginFrame;

    return (
      <>
        {/* 1. CONTINUOUS PAPER / SILK / MARBLE / STARLIGHT VEINING */}
        {texture === 'marble-veins' && (
          <svg
            aria-hidden="true"
            viewBox="0 0 600 1800"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-48"
            fill="none"
          >
            <path d="M-30 140 C130 96, 220 220, 410 172 C520 142, 570 86, 640 70" stroke={stroke} strokeWidth="2.2" strokeOpacity="0.62" />
            <path d="M-20 520 C160 475, 270 600, 460 535 C540 505, 585 470, 640 450" stroke={stroke} strokeWidth="1.9" strokeOpacity="0.55" />
            <path d="M-20 940 C150 890, 290 1010, 490 950 C555 930, 595 905, 640 890" stroke={stroke} strokeWidth="1.8" strokeOpacity="0.5" />
            <path d="M-30 1360 C140 1315, 260 1435, 450 1380 C530 1355, 585 1320, 640 1300" stroke={stroke} strokeWidth="2" strokeOpacity="0.55" />
            <path d="M-10 1690 C170 1650, 310 1740, 500 1685 C565 1665, 600 1645, 640 1630" stroke={stroke} strokeWidth="1.6" strokeOpacity="0.5" />
          </svg>
        )}

        {texture === 'silk-brocade' && (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-[0.14]"
            fill="none"
          >
            <defs>
              <pattern id="thiep-silk-brocade" width="72" height="72" patternUnits="userSpaceOnUse">
                <path d="M36 4 L68 36 L36 68 L4 36 Z" stroke={stroke} strokeWidth="0.9" />
                <circle cx="36" cy="36" r="10" stroke={stroke} strokeWidth="0.7" />
                <circle cx="36" cy="36" r="2.2" fill={stroke} />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#thiep-silk-brocade)" />
          </svg>
        )}

        {texture === 'botanical-parchment' && (
          <svg
            aria-hidden="true"
            viewBox="0 0 600 1800"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-35"
            fill="none"
          >
            <path d="M24 220 C58 290, 42 380, 18 460" stroke={stroke} strokeWidth="1.5" />
            <path d="M576 620 C542 700, 558 790, 582 870" stroke={stroke} strokeWidth="1.5" />
            <path d="M22 1080 C60 1160, 40 1260, 16 1350" stroke={stroke} strokeWidth="1.5" />
            <path d="M576 1460 C540 1530, 556 1620, 582 1700" stroke={stroke} strokeWidth="1.5" />
            <ellipse cx="46" cy="310" rx="14" ry="6" transform="rotate(-24 46 310)" stroke={stroke} strokeWidth="1.1" fill={stroke} fillOpacity="0.14" />
            <ellipse cx="554" cy="720" rx="14" ry="6" transform="rotate(24 554 720)" stroke={stroke} strokeWidth="1.1" fill={stroke} fillOpacity="0.14" />
            <ellipse cx="46" cy="1190" rx="14" ry="6" transform="rotate(-22 46 1190)" stroke={stroke} strokeWidth="1.1" fill={stroke} fillOpacity="0.14" />
            <ellipse cx="554" cy="1560" rx="14" ry="6" transform="rotate(22 554 1560)" stroke={stroke} strokeWidth="1.1" fill={stroke} fillOpacity="0.14" />
          </svg>
        )}

        {texture === 'architectural-linen' && (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-[0.16]"
            fill="none"
          >
            <defs>
              <pattern id="thiep-arch-linen" width="28" height="28" patternUnits="userSpaceOnUse">
                <path d="M0 14 H28 M14 0 V28" stroke={stroke} strokeWidth="0.6" strokeOpacity="0.45" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#thiep-arch-linen)" />
          </svg>
        )}

        {texture === 'velvet-starlight' && (
          <svg
            aria-hidden="true"
            viewBox="0 0 600 1800"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-42"
            fill="none"
          >
            {[
              [80, 120], [520, 210], [110, 480], [490, 580], [64, 880],
              [535, 960], [92, 1280], [508, 1390], [74, 1620], [524, 1710],
            ].map(([cx, cy], idx) => (
              <g key={idx} transform={`translate(${cx} ${cy})`}>
                <path d="M0 -7 L1.5 -1.5 L7 0 L1.5 1.5 L0 7 L-1.5 1.5 L-7 0 L-1.5 -1.5 Z" fill={stroke} fillOpacity="0.55" />
              </g>
            ))}
            <path d="M80 120 L110 480 M520 210 L490 580 M64 880 L92 1280" stroke={stroke} strokeWidth="0.6" strokeOpacity="0.24" strokeDasharray="3 6" />
          </svg>
        )}

        {texture === 'editorial-broadsheet' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 opacity-[0.18]"
            style={{
              backgroundImage: `linear-gradient(to right, ${stroke} 1px, transparent 1px)`,
              backgroundSize: '140px 100%',
              backgroundPosition: 'center',
            }}
          />
        )}

        {texture === 'heritage-lacquer' && (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-[0.15]"
            fill="none"
          >
            <defs>
              <pattern id="thiep-heritage-lacquer" width="64" height="64" patternUnits="userSpaceOnUse">
                <circle cx="32" cy="32" r="24" stroke={stroke} strokeWidth="0.8" strokeDasharray="3 5" />
                <circle cx="32" cy="32" r="12" stroke={stroke} strokeWidth="0.7" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#thiep-heritage-lacquer)" />
          </svg>
        )}

        {texture === 'terracotta-artisan' && (
          <svg
            aria-hidden="true"
            viewBox="0 0 600 1800"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-35"
            fill="none"
          >
            <circle cx="540" cy="240" r="120" stroke={stroke} strokeWidth="1.2" strokeOpacity="0.5" />
            <circle cx="60" cy="860" r="140" stroke={stroke} strokeWidth="1.2" strokeOpacity="0.45" />
            <circle cx="540" cy="1480" r="130" stroke={stroke} strokeWidth="1.2" strokeOpacity="0.48" />
          </svg>
        )}

        {texture === 'pastel-watercolor' && (
          <svg
            aria-hidden="true"
            viewBox="0 0 600 1800"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-35"
            fill="none"
          >
            <path d="M-20 340 Q180 280 340 360 T640 330" stroke={stroke} strokeWidth="1.4" strokeOpacity="0.55" />
            <path d="M-20 980 Q210 920 380 1000 T640 960" stroke={stroke} strokeWidth="1.4" strokeOpacity="0.5" />
            <path d="M-20 1540 Q190 1480 360 1560 T640 1520" stroke={stroke} strokeWidth="1.4" strokeOpacity="0.5" />
          </svg>
        )}

        {texture === 'porcelain-minimal' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 opacity-[0.16]"
            style={{
              backgroundImage: `radial-gradient(${stroke} 0.9px, transparent 0.9px)`,
              backgroundSize: '26px 26px',
            }}
          />
        )}

        {/* Y1. MODERN FILM SPROCKET — Repeating 35mm Film Sprocket Rails & Subtle Exposure Hairlines */}
        {texture === 'modern-film-sprocket' && (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-[0.34]"
            fill="none"
          >
            <defs>
              <pattern id="thiep-modern-film-rail" width="22" height="36" patternUnits="userSpaceOnUse">
                <rect x="6" y="10" width="9" height="14" rx="2" stroke={stroke} strokeWidth="0.9" fill={stroke} fillOpacity="0.1" />
              </pattern>
              <pattern id="thiep-modern-film-grid" width="120" height="180" patternUnits="userSpaceOnUse">
                <line x1="0" y1="90" x2="120" y2="90" stroke={stroke} strokeWidth="0.45" strokeDasharray="3 6" strokeOpacity="0.45" />
                <circle cx="60" cy="90" r="1.5" fill={stroke} fillOpacity="0.4" />
              </pattern>
            </defs>
            <rect x="0" y="0" width="100%" height="100%" fill="url(#thiep-modern-film-grid)" />
            <rect x="4" y="0" width="22" height="100%" fill="url(#thiep-modern-film-rail)" />
            <rect x="calc(100% - 26px)" y="0" width="22" height="100%" fill="url(#thiep-modern-film-rail)" />
          </svg>
        )}

        {/* Y2. MODERN COASTAL CONTOURS — Architectural Minimalist Ocean Contour Ripples & Scandinavian Dot-Grid */}
        {texture === 'modern-coastal-contours' && (
          <svg
            aria-hidden="true"
            viewBox="0 0 600 1800"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-[0.36]"
            fill="none"
          >
            <defs>
              <pattern id="thiep-coastal-dots" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="12" cy="12" r="0.85" fill={stroke} fillOpacity="0.38" />
              </pattern>
            </defs>
            <rect width="600" height="1800" fill="url(#thiep-coastal-dots)" />
            {[160, 178, 196, 620, 638, 656, 1120, 1138, 1156, 1560, 1578, 1596].map((y, idx) => (
              <path
                key={idx}
                d={`M-20 ${y} C 140 ${y - 44}, 260 ${y + 44}, 420 ${y - 26} S 560 ${y + 34}, 630 ${y - 12}`}
                stroke={stroke}
                strokeWidth={idx % 3 === 0 ? '1.35' : '0.8'}
                strokeOpacity={idx % 3 === 0 ? '0.62' : '0.38'}
              />
            ))}
          </svg>
        )}

        {/* Y3. MODERN VINYL GROOVES — Concentric Indie-Vinyl Soundwave Rings & Swiss Micro-Grid */}
        {texture === 'modern-vinyl-grooves' && (
          <svg
            aria-hidden="true"
            viewBox="0 0 600 1800"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-[0.34]"
            fill="none"
          >
            <defs>
              <pattern id="thiep-vinyl-swiss" width="48" height="48" patternUnits="userSpaceOnUse">
                <path d="M48 0 H0 V48" stroke={stroke} strokeWidth="0.45" strokeOpacity="0.34" />
              </pattern>
            </defs>
            <rect width="600" height="1800" fill="url(#thiep-vinyl-swiss)" />
            {[
              { cx: 560, cy: 260 },
              { cx: 40, cy: 880 },
              { cx: 550, cy: 1480 },
            ].map((center, cIdx) => (
              <g key={cIdx}>
                {[55, 82, 110, 138, 166, 195].map((r, rIdx) => (
                  <circle
                    key={rIdx}
                    cx={center.cx}
                    cy={center.cy}
                    r={r}
                    stroke={stroke}
                    strokeWidth={rIdx % 2 === 0 ? '1.15' : '0.7'}
                    strokeOpacity={0.55 - rIdx * 0.06}
                    strokeDasharray={rIdx === 3 ? '6 6' : undefined}
                  />
                ))}
              </g>
            ))}
          </svg>
        )}

        {/* 2. SUBTLE CORNER ACCENT ONLY (No redundant inner rectangular box inside the single outer invitation frame) */}
        {(marginFrame === 'corner-brackets' ||
          marginFrame === 'heritage-fret' ||
          marginFrame === 'double-hairline') && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-3 z-[1] sm:inset-4">
            <span className="absolute left-0 top-0 h-5 w-5 border-l border-t" style={{ borderColor: config.accentHex, opacity: 0.45 }} />
            <span className="absolute right-0 top-0 h-5 w-5 border-r border-t" style={{ borderColor: config.accentHex, opacity: 0.45 }} />
            <span className="absolute bottom-0 left-0 h-5 w-5 border-b border-l" style={{ borderColor: config.accentHex, opacity: 0.45 }} />
            <span className="absolute bottom-0 right-0 h-5 w-5 border-b border-r" style={{ borderColor: config.accentHex, opacity: 0.45 }} />
          </div>
        )}

        {/* 3. CONTINUOUS WATERCOLOR FLORAL MARGIN SPRAYS FOR EDITORIAL BOTANICAL SHEETS */}
        {config.floralWatermarks && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          >
            <img
              src={config.floralWatermarks.primaryUrl}
              alt=""
              loading="lazy"
              decoding="async"
              style={{ opacity: config.floralWatermarks.opacity ?? 0.24 }}
              className="floral-wind-sway absolute -right-14 top-[28%] w-52 rotate-[165deg] select-none object-contain sm:-right-16 sm:w-72"
            />
            <img
              src={config.floralWatermarks.secondaryUrl || config.floralWatermarks.primaryUrl}
              alt=""
              loading="lazy"
              decoding="async"
              style={{ opacity: (config.floralWatermarks.opacity ?? 0.24) * 0.9 }}
              className="floral-wind-sway-alt absolute -left-14 top-[54%] w-52 -rotate-[18deg] select-none object-contain sm:-left-16 sm:w-72"
            />
            <img
              src={config.floralWatermarks.primaryUrl}
              alt=""
              loading="lazy"
              decoding="async"
              style={{ opacity: (config.floralWatermarks.opacity ?? 0.24) * 0.85 }}
              className="floral-wind-sway absolute -right-12 top-[78%] w-48 rotate-[195deg] select-none object-contain sm:-right-14 sm:w-64"
            />
            <img
              src={config.floralWatermarks.secondaryUrl || config.floralWatermarks.primaryUrl}
              alt=""
              loading="lazy"
              decoding="async"
              style={{ opacity: (config.floralWatermarks.opacity ?? 0.24) * 0.85 }}
              className="floral-wind-sway-alt absolute -bottom-10 -left-12 w-52 rotate-[12deg] select-none object-contain sm:-bottom-12 sm:-left-14 sm:w-68"
            />
          </div>
        )}

        {/* 4. UNIQUE 2026 MODERN MINIMALIST ACCENT (NON-REPEATING PER TEMPLATE) */}
        {config.modernAccent && (
          <ModernSheetAccentArt accent={config.modernAccent} color={config.accentHex} />
        )}
      </>
    );
  }
);

/**
 * Handcrafted ornamental section separator placed smoothly between sections inside
 * the monolithic continuous sheet (replaces separated floating cards!).
 */
export const SeamlessSectionDivider: React.FC<{
  motif: SeamlessDividerMotif;
  accentHex: string;
}> = React.memo(({ motif, accentHex }) => {
  return (
    <div
      aria-hidden="true"
      className="relative z-10 mx-auto my-0.5 flex max-w-md items-center justify-center gap-3 px-6 opacity-75"
    >
      <span
        className="h-px flex-1"
        style={{
          background: `linear-gradient(to right, transparent, ${accentHex}75)`,
        }}
      />

      {motif === 'diamond-hairline' && (
        <span className="flex items-center gap-1.5">
          <span className="h-1 w-1 rotate-45" style={{ backgroundColor: accentHex }} />
          <span className="h-2 w-2 rotate-45 border" style={{ borderColor: accentHex }} />
          <span className="h-1 w-1 rotate-45" style={{ backgroundColor: accentHex }} />
        </span>
      )}

      {motif === 'botanical-sprig' && (
        <svg viewBox="0 0 44 16" className="h-4 w-11" fill="none">
          <path d="M4 8 H40" stroke={accentHex} strokeWidth="0.9" strokeOpacity="0.6" />
          <path d="M22 8 C17 3, 12 3, 10 8 C12 13, 17 13, 22 8 Z" stroke={accentHex} strokeWidth="1" fill={accentHex} fillOpacity="0.16" />
          <path d="M22 8 C27 3, 32 3, 34 8 C32 13, 27 13, 22 8 Z" stroke={accentHex} strokeWidth="1" fill={accentHex} fillOpacity="0.16" />
        </svg>
      )}

      {motif === 'imperial-knot' && (
        <svg viewBox="0 0 32 18" className="h-4 w-8" fill="none">
          <rect x="11" y="4" width="10" height="10" transform="rotate(45 16 9)" stroke={accentHex} strokeWidth="1.2" />
          <circle cx="16" cy="9" r="2" fill={accentHex} />
          <circle cx="5" cy="9" r="1.4" fill={accentHex} fillOpacity="0.7" />
          <circle cx="27" cy="9" r="1.4" fill={accentHex} fillOpacity="0.7" />
        </svg>
      )}

      {motif === 'crescent-star' && (
        <svg viewBox="0 0 36 18" className="h-4 w-9" fill="none">
          <path d="M18 2 L19.8 7.2 L25 9 L19.8 10.8 L18 16 L16.2 10.8 L11 9 L16.2 7.2 Z" fill={accentHex} fillOpacity="0.85" />
          <circle cx="5" cy="9" r="1.2" fill={accentHex} fillOpacity="0.6" />
          <circle cx="31" cy="9" r="1.2" fill={accentHex} fillOpacity="0.6" />
        </svg>
      )}

      {motif === 'editorial-rule' && (
        <span
          className="font-serif text-[11px] font-semibold tracking-[0.28em]"
          style={{ color: accentHex }}
        >
          ✦
        </span>
      )}

      {motif === 'wave-crest' && (
        <svg viewBox="0 0 48 14" className="h-3.5 w-12" fill="none">
          <path d="M2 7 Q10 1 18 7 T34 7 T46 7" stroke={accentHex} strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      )}

      {motif === 'heart-filigree' && (
        <svg viewBox="0 0 24 18" className="h-4 w-6" fill="none">
          <path
            d="M12 15.5 C12 15.5 4 10.6 4 6.2 C4 3.9 5.8 2.2 8 2.2 C9.6 2.2 11 3.1 12 4.4 C13 3.1 14.4 2.2 16 2.2 C18.2 2.2 20 3.9 20 6.2 C20 10.6 12 15.5 12 15.5 Z"
            stroke={accentHex}
            strokeWidth="1.2"
            fill={accentHex}
            fillOpacity="0.18"
          />
        </svg>
      )}

      {motif === 'bamboo-joint' && (
        <svg viewBox="0 0 40 14" className="h-3.5 w-10" fill="none">
          <path d="M2 7 H16 M24 7 H38" stroke={accentHex} strokeWidth="1.2" />
          <circle cx="20" cy="7" r="3.2" stroke={accentHex} strokeWidth="1.2" />
        </svg>
      )}

      <span
        className="h-px flex-1"
        style={{
          background: `linear-gradient(to left, transparent, ${accentHex}75)`,
        }}
      />
    </div>
  );
});
