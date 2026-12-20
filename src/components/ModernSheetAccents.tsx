import React from 'react';

export type ModernSheetAccentId =
  | 'eucalyptus-monoline'
  | 'marble-gold-veins'
  | 'geometric-medallion-dot'
  | 'scallop-perforation'
  | 'peony-silhouette-wash'
  | 'octagon-gold-wire'
  | 'lotus-line-art'
  | 'vermilion-editorial-bar'
  | 'bamboo-ink-minimal'
  | 'calla-lily-monoline'
  | 'olive-branch-minimal'
  | 'polaroid-crop-marks'
  | 'celestial-constellation'
  | 'swiss-broadsheet-rules'
  | 'wax-ribbon-thread'
  | 'arch-window-mullions'
  | 'songhy-editorial-watermark'
  | 'noir-asymmetric-rail'
  | 'cinema-sprocket-minimal'
  | 'coastal-horizon-wave'
  | 'receipt-zigzag-modern'
  | 'journal-grid-dots'
  | 'botanical-tea-sprig'
  | 'pearl-ribbon-arch'
  | 'lilac-crescent-line';

/**
 * 25 completely distinct, ultra-modern 2026 minimalist editorial stationery margin accents.
 * Designed for crisp pure-white / porcelain wedding sheets — zero dated 80s/90s clutter,
 * zero repeated floral clip-art across any two templates!
 */
export const ModernSheetAccentArt: React.FC<{
  accent: ModernSheetAccentId;
  color: string;
}> = React.memo(({ accent, color }) => {
  switch (accent) {
    case 'eucalyptus-monoline':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-30">
          <svg viewBox="0 0 120 240" className="absolute right-0 top-[26%] h-52 w-24" fill="none">
            <path d="M104 8 C84 68, 66 138, 34 228" stroke={color} strokeWidth="1.2" />
            <ellipse cx="82" cy="54" rx="16" ry="7" transform="rotate(-32 82 54)" stroke={color} strokeWidth="0.9" fill={color} fillOpacity="0.08" />
            <ellipse cx="96" cy="94" rx="14" ry="6.5" transform="rotate(24 96 94)" stroke={color} strokeWidth="0.9" fill={color} fillOpacity="0.06" />
            <ellipse cx="64" cy="128" rx="16" ry="7" transform="rotate(-26 64 128)" stroke={color} strokeWidth="0.9" fill={color} fillOpacity="0.08" />
            <ellipse cx="76" cy="168" rx="14" ry="6" transform="rotate(22 76 168)" stroke={color} strokeWidth="0.9" fill={color} fillOpacity="0.06" />
          </svg>
          <svg viewBox="0 0 120 240" className="absolute left-0 top-[68%] h-48 w-24 -scale-x-100" fill="none">
            <path d="M104 8 C84 68, 66 138, 34 228" stroke={color} strokeWidth="1.2" />
            <ellipse cx="82" cy="54" rx="16" ry="7" transform="rotate(-32 82 54)" stroke={color} strokeWidth="0.9" fill={color} fillOpacity="0.08" />
            <ellipse cx="64" cy="128" rx="16" ry="7" transform="rotate(-26 64 128)" stroke={color} strokeWidth="0.9" fill={color} fillOpacity="0.08" />
          </svg>
        </div>
      );

    case 'marble-gold-veins':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 600 1600"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-35"
          fill="none"
        >
          <path d="M-20 280 C120 230, 260 340, 440 270 C520 240, 570 210, 620 200" stroke={color} strokeWidth="1.4" />
          <path d="M-20 790 C180 740, 320 860, 520 780 C565 762, 595 748, 620 740" stroke={color} strokeWidth="1.1" strokeDasharray="6 3" />
          <path d="M-20 1280 C140 1230, 300 1350, 480 1290 C545 1268, 585 1245, 620 1230" stroke={color} strokeWidth="1.3" />
        </svg>
      );

    case 'geometric-medallion-dot':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-3 z-0">
          <div className="h-full w-full border border-dashed opacity-25" style={{ borderColor: color }} />
          <span className="absolute -left-1 -top-1 h-2.5 w-2.5 rotate-45" style={{ backgroundColor: color, opacity: 0.45 }} />
          <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rotate-45" style={{ backgroundColor: color, opacity: 0.45 }} />
          <span className="absolute -bottom-1 -left-1 h-2.5 w-2.5 rotate-45" style={{ backgroundColor: color, opacity: 0.45 }} />
          <span className="absolute -bottom-1 -right-1 h-2.5 w-2.5 rotate-45" style={{ backgroundColor: color, opacity: 0.45 }} />
        </div>
      );

    case 'scallop-perforation':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-4 inset-x-1.5 z-0 flex justify-between opacity-35">
          <div
            className="h-full w-2"
            style={{
              backgroundImage: `radial-gradient(circle at 0 50%, ${color} 2.5px, transparent 3px)`,
              backgroundSize: '8px 18px',
            }}
          />
          <div
            className="h-full w-2"
            style={{
              backgroundImage: `radial-gradient(circle at 100% 50%, ${color} 2.5px, transparent 3px)`,
              backgroundSize: '8px 18px',
            }}
          />
        </div>
      );

    case 'peony-silhouette-wash':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <div
            className="absolute -right-24 top-[32%] h-72 w-72 rounded-full opacity-[0.12]"
            style={{ background: `radial-gradient(circle, ${color} 0%, transparent 70%)` }}
          />
          <div
            className="absolute -left-24 top-[68%] h-72 w-72 rounded-full opacity-[0.1]"
            style={{ background: `radial-gradient(circle, ${color} 0%, transparent 70%)` }}
          />
          <svg viewBox="0 0 120 120" className="absolute right-3 top-[38%] h-24 w-24 opacity-20" fill="none">
            <circle cx="60" cy="60" r="36" stroke={color} strokeWidth="1" />
            <circle cx="60" cy="60" r="22" stroke={color} strokeWidth="0.9" strokeDasharray="3 3" />
          </svg>
        </div>
      );

    case 'octagon-gold-wire':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 400 1200"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-2 z-0 h-[calc(100%-16px)] w-[calc(100%-16px)] opacity-35"
          fill="none"
        >
          <polygon points="28,2 372,2 398,28 398,1172 372,1198 28,1198 2,1172 2,28" stroke={color} strokeWidth="1.2" />
          <polygon points="36,10 364,10 390,36 390,1164 364,1190 36,1190 10,1164 10,36" stroke={color} strokeWidth="0.6" strokeOpacity="0.65" />
        </svg>
      );

    case 'lotus-line-art':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-25">
          <svg viewBox="0 0 140 90" className="absolute -right-6 top-[36%] h-28 w-40" fill="none">
            <path d="M70 12 C80 34, 80 56, 70 76 C60 56, 60 34, 70 12 Z" stroke={color} strokeWidth="1.2" />
            <path d="M70 74 C48 64, 34 44, 30 24 C48 32, 62 50, 70 74 Z" stroke={color} strokeWidth="1.1" />
            <path d="M70 74 C92 64, 106 44, 110 24 C92 32, 78 50, 70 74 Z" stroke={color} strokeWidth="1.1" />
            <path d="M70 76 C40 76, 20 66, 10 52 C28 52, 50 60, 70 76 Z" stroke={color} strokeWidth="1" />
            <path d="M70 76 C100 76, 120 66, 130 52 C112 52, 90 60, 70 76 Z" stroke={color} strokeWidth="1" />
          </svg>
          <svg viewBox="0 0 140 90" className="absolute -left-6 top-[74%] h-24 w-36" fill="none">
            <path d="M70 12 C80 34, 80 56, 70 76 C60 56, 60 34, 70 12 Z" stroke={color} strokeWidth="1.2" />
            <path d="M70 74 C48 64, 34 44, 30 24 C48 32, 62 50, 70 74 Z" stroke={color} strokeWidth="1.1" />
            <path d="M70 74 C92 64, 106 44, 110 24 C92 32, 78 50, 70 74 Z" stroke={color} strokeWidth="1.1" />
          </svg>
        </div>
      );

    case 'vermilion-editorial-bar':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 z-0 flex">
          <div className="h-full w-1.5" style={{ backgroundColor: color, opacity: 0.78 }} />
          <div className="ml-1 h-full w-px" style={{ backgroundColor: color, opacity: 0.25 }} />
        </div>
      );

    case 'bamboo-ink-minimal':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-24">
          <svg viewBox="0 0 80 320" className="absolute right-2 top-[28%] h-72 w-16" fill="none">
            <path d="M52 10 V310" stroke={color} strokeWidth="1.6" />
            <path d="M46 76 H58 M46 156 H58 M46 236 H58" stroke={color} strokeWidth="1.5" />
            <path d="M52 76 C34 62, 18 58, 8 64 C22 72, 38 78, 52 76 Z" fill={color} fillOpacity="0.3" />
            <path d="M52 156 C32 146, 16 146, 6 156 C22 162, 38 162, 52 156 Z" fill={color} fillOpacity="0.24" />
            <path d="M52 236 C36 222, 22 218, 12 224 C26 232, 40 238, 52 236 Z" fill={color} fillOpacity="0.28" />
          </svg>
        </div>
      );

    case 'calla-lily-monoline':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-24">
          <svg viewBox="0 0 120 240" className="absolute right-2 top-[34%] h-52 w-24" fill="none">
            <path d="M74 230 C70 165, 68 118, 62 72" stroke={color} strokeWidth="1.3" />
            <path d="M62 74 C38 56, 38 22, 68 14 C86 24, 92 54, 62 74 Z" stroke={color} strokeWidth="1.3" fill={color} fillOpacity="0.06" />
            <path d="M64 60 V28" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        </div>
      );

    case 'olive-branch-minimal':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-25">
          <svg viewBox="0 0 140 220" className="absolute -left-4 top-[42%] h-48 w-28" fill="none">
            <path d="M18 14 C56 68, 84 128, 118 206" stroke={color} strokeWidth="1.2" />
            <path d="M48 60 C68 48, 86 52, 92 64 C74 70, 58 68, 48 60 Z" stroke={color} strokeWidth="1" />
            <path d="M68 98 C46 96, 32 106, 28 118 C46 120, 62 112, 68 98 Z" stroke={color} strokeWidth="1" />
            <path d="M88 144 C108 134, 124 138, 130 150 C112 156, 96 154, 88 144 Z" stroke={color} strokeWidth="1" />
          </svg>
        </div>
      );

    case 'polaroid-crop-marks':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-3.5 z-0 opacity-35">
          <span className="absolute left-0 top-0 h-5 w-5 border-l-2 border-t-2" style={{ borderColor: color }} />
          <span className="absolute right-0 top-0 h-5 w-5 border-r-2 border-t-2" style={{ borderColor: color }} />
          <span className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2" style={{ borderColor: color }} />
          <span className="absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2" style={{ borderColor: color }} />
          <span className="absolute left-1/2 top-0 h-2.5 w-px -translate-x-1/2" style={{ backgroundColor: color }} />
          <span className="absolute bottom-0 left-1/2 h-2.5 w-px -translate-x-1/2" style={{ backgroundColor: color }} />
        </div>
      );

    case 'celestial-constellation':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 600 1400"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-30"
          fill="none"
        >
          <path d="M44 340 L92 410 L58 510 M556 540 L512 620 L548 720 M52 940 L98 1020 L64 1110" stroke={color} strokeWidth="0.8" strokeDasharray="3 4" />
          {[
            [44, 340], [92, 410], [58, 510], [556, 540], [512, 620], [548, 720], [52, 940], [98, 1020], [64, 1110],
          ].map(([cx, cy], i) => (
            <path key={i} d={`M${cx} ${cy - 6} L${cx + 1.5} ${cy - 1.5} L${cx + 6} ${cy} L${cx + 1.5} ${cy + 1.5} L${cx} ${cy + 6} L${cx - 1.5} ${cy + 1.5} L${cx - 6} ${cy} L${cx - 1.5} ${cy - 1.5} Z`} fill={color} />
          ))}
        </svg>
      );

    case 'swiss-broadsheet-rules':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-4 inset-x-3 z-0 flex justify-between opacity-25">
          <span className="h-full w-px" style={{ backgroundColor: color }} />
          <span className="h-full w-px" style={{ backgroundColor: color }} />
        </div>
      );

    case 'wax-ribbon-thread':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-5 z-0 opacity-22">
          <div className="h-full border-l border-dashed" style={{ borderColor: color }} />
        </div>
      );

    case 'arch-window-mullions':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-3 z-0 rounded-t-[160px] border opacity-22" style={{ borderColor: color }} />
      );

    case 'songhy-editorial-watermark':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <span
            className="absolute -right-8 top-[46%] select-none font-serif text-[160px] font-light leading-none opacity-[0.045]"
            style={{ color }}
          >
            囍
          </span>
        </div>
      );

    case 'noir-asymmetric-rail':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-6 right-3 z-0 flex gap-1 opacity-28">
          <span className="h-full w-px" style={{ backgroundColor: color }} />
          <span className="h-full w-1" style={{ backgroundColor: color }} />
        </div>
      );

    case 'cinema-sprocket-minimal':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-4 inset-x-2 z-0 flex justify-between opacity-18">
          <div
            className="h-full w-2"
            style={{
              backgroundImage: `repeating-linear-gradient(to bottom, ${color} 0px, ${color} 8px, transparent 8px, transparent 22px)`,
            }}
          />
          <div
            className="h-full w-2"
            style={{
              backgroundImage: `repeating-linear-gradient(to bottom, ${color} 0px, ${color} 8px, transparent 8px, transparent 22px)`,
            }}
          />
        </div>
      );

    case 'coastal-horizon-wave':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 600 1200"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-22"
          fill="none"
        >
          <path d="M0 390 Q150 365 300 390 T600 390" stroke={color} strokeWidth="1.2" />
          <path d="M0 404 Q150 379 300 404 T600 404" stroke={color} strokeWidth="0.7" />
          <path d="M0 870 Q150 845 300 870 T600 870" stroke={color} strokeWidth="1.2" />
        </svg>
      );

    case 'receipt-zigzag-modern':
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 z-0 rounded-lg border-2 border-dashed opacity-18"
          style={{ borderColor: color }}
        />
      );

    case 'journal-grid-dots':
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 opacity-22"
          style={{
            backgroundImage: `radial-gradient(${color} 1px, transparent 1px)`,
            backgroundSize: '20px 20px',
          }}
        />
      );

    case 'botanical-tea-sprig':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-24">
          <svg viewBox="0 0 120 200" className="absolute right-2 top-[44%] h-44 w-24" fill="none">
            <path d="M88 188 C74 134, 62 84, 42 18" stroke={color} strokeWidth="1.1" />
            <circle cx="42" cy="18" r="9" stroke={color} strokeWidth="1" />
            <circle cx="42" cy="18" r="3" fill={color} />
            <circle cx="72" cy="64" r="7" stroke={color} strokeWidth="1" />
            <circle cx="72" cy="64" r="2.2" fill={color} />
          </svg>
        </div>
      );

    case 'pearl-ribbon-arch':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-3 z-0 rounded-2xl border opacity-28" style={{ borderColor: color }}>
          <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full" style={{ backgroundColor: color }} />
          <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full" style={{ backgroundColor: color }} />
        </div>
      );

    case 'lilac-crescent-line':
    default:
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-26">
          <svg viewBox="0 0 100 100" className="absolute right-4 top-[36%] h-20 w-20" fill="none">
            <path d="M58 18 A28 28 0 1 0 82 62 A22 22 0 1 1 58 18 Z" stroke={color} strokeWidth="1.1" fill={color} fillOpacity="0.08" />
          </svg>
          <svg viewBox="0 0 100 100" className="absolute left-4 top-[72%] h-16 w-16" fill="none">
            <circle cx="50" cy="50" r="22" stroke={color} strokeWidth="0.9" strokeDasharray="3 4" />
            <circle cx="50" cy="50" r="3" fill={color} />
          </svg>
        </div>
      );
  }
});
