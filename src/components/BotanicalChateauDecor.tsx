import React from 'react';

/** Subtle 2% fine alabaster porcelain paper fiber texture (zero yellow, zero live SVG filter cost) */
export const CHATEAU_PORCELAIN_GRAIN_URI =
  'radial-gradient(rgba(23, 56, 78, 0.045) 0.7px, transparent 0.7px), radial-gradient(rgba(255, 255, 255, 0.85) 0.7px, transparent 0.7px)';

export const CHATEAU_COLORS = {
  alabaster: '#F9FBFD',
  mistBlue: '#EAF1F7',
  iceWash: '#E1ECF5',
  delftDeep: '#163344',
  delftMid: '#244C63',
  hydrangea: '#4E7BA7',
  hydrangeaSoft: '#8FB2D1',
  eucalyptus: '#3D6862',
  silver: '#98AFC4',
  ink: '#1E2A33',
  muted: '#5D6E7B',
  hairline: 'rgba(22, 51, 68, 0.14)',
} as const;

/** Sculpted Porcelain-Silver & Ice-Blue Wax Seal with embossed couple monogram (ZERO yellow!) */
export const ChateauWaxSeal: React.FC<{
  monogram: string;
  size?: number;
  variant?: 'silver' | 'delft';
  className?: string;
}> = ({ monogram, size = 76, variant = 'silver', className = '' }) => {
  const isSilver = variant === 'silver';
  return (
    <div
      style={{ width: size, height: size }}
      className={`relative inline-flex select-none items-center justify-center ${className}`}
    >
      <svg
        viewBox="0 0 120 120"
        fill="none"
        className="h-full w-full drop-shadow-[0_10px_20px_rgba(12,28,40,0.38)]"
      >
        <defs>
          <radialGradient id={`chateau-wax-outer-${variant}`} cx="32%" cy="28%" r="74%">
            {isSilver ? (
              <>
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="36%" stopColor="#DCE8F2" />
                <stop offset="74%" stopColor="#9AB5CC" />
                <stop offset="100%" stopColor="#6986A0" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#7DA2C4" />
                <stop offset="38%" stopColor="#3B6485" />
                <stop offset="78%" stopColor="#1B3D54" />
                <stop offset="100%" stopColor="#0F2534" />
              </>
            )}
          </radialGradient>
          <radialGradient id={`chateau-wax-inner-${variant}`} cx="62%" cy="66%" r="64%">
            {isSilver ? (
              <>
                <stop offset="0%" stopColor="#EEF5FA" />
                <stop offset="56%" stopColor="#B4CADC" />
                <stop offset="100%" stopColor="#7C98B2" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#4F799C" />
                <stop offset="58%" stopColor="#234861" />
                <stop offset="100%" stopColor="#122B3C" />
              </>
            )}
          </radialGradient>
        </defs>
        {/* Hand-pressed organic wax perimeter */}
        <path
          d="M60 7 C77 6, 94 14, 104 28 C113 42, 115 62, 109 79 C103 95, 87 109, 68 112 C49 115, 29 109, 17 94 C6 80, 5 58, 11 40 C17 22, 38 8, 60 7 Z"
          fill={`url(#chateau-wax-outer-${variant})`}
        />
        <path
          d="M60 12 C75 11, 90 18, 99 31 C107 43, 109 61, 103 76 C98 90, 84 103, 67 106 C50 109, 32 103, 21 90 C12 78, 11 58, 16 42 C21 26, 40 13, 60 12 Z"
          stroke={isSilver ? '#FFFFFF' : '#B7D2E8'}
          strokeOpacity="0.58"
          strokeWidth="1.4"
          fill="none"
        />
        <circle
          cx="60"
          cy="60"
          r="37"
          fill={`url(#chateau-wax-inner-${variant})`}
          stroke={isSilver ? '#6B88A2' : '#0E2230'}
          strokeOpacity="0.52"
          strokeWidth="2.2"
        />
        <circle
          cx="60"
          cy="60"
          r="34"
          stroke="#FFFFFF"
          strokeOpacity="0.45"
          strokeWidth="0.9"
          fill="none"
        />
      </svg>
      <span
        style={{
          fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
          fontSize: Math.max(16, Math.round(size * 0.27)),
          color: isSilver ? '#163344' : '#F4F8FC',
          textShadow: isSilver
            ? '0 1px 0 rgba(255,255,255,0.75)'
            : '0 1px 2px rgba(8,20,30,0.65)',
        }}
        className="pointer-events-none absolute font-semibold italic tracking-wider"
      >
        {monogram}
      </span>
    </div>
  );
};

/** Subtle horizontal botanical sprig divider (Blue Hydrangea + Pure White Buds + Silver Eucalyptus) */
export const ChateauFloralSprigDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 320 44"
    fill="none"
    aria-hidden="true"
    className={`mx-auto w-full max-w-[260px] ${className}`}
  >
    <path d="M22 23 C74 20, 116 25, 160 22 C204 19, 246 24, 298 22" stroke="#537871" strokeWidth="1" opacity="0.68" />
    <ellipse cx="64" cy="19" rx="10" ry="3.5" transform="rotate(-18 64 19)" fill="#62867E" opacity="0.65" />
    <ellipse cx="86" cy="26" rx="9" ry="3.3" transform="rotate(15 86 26)" fill="#3D6862" opacity="0.6" />
    <ellipse cx="114" cy="18" rx="8.5" ry="3.1" transform="rotate(-22 114 18)" fill="#7CA099" opacity="0.68" />
    <ellipse cx="206" cy="18" rx="8.5" ry="3.1" transform="rotate(22 206 18)" fill="#7CA099" opacity="0.68" />
    <ellipse cx="234" cy="26" rx="9" ry="3.3" transform="rotate(-15 234 26)" fill="#3D6862" opacity="0.6" />
    <ellipse cx="256" cy="19" rx="10" ry="3.5" transform="rotate(18 256 19)" fill="#62867E" opacity="0.65" />
    {/* Pure white magnolia buds */}
    <g transform="translate(106 22)">
      <circle r="7.2" fill="#FFFFFF" stroke="#8FB2D1" strokeOpacity="0.55" strokeWidth="0.9" />
      <circle r="4" fill="#EEF5FB" />
      <circle r="1.5" fill="#4E7BA7" opacity="0.7" />
    </g>
    <g transform="translate(214 22)">
      <circle r="7.2" fill="#FFFFFF" stroke="#8FB2D1" strokeOpacity="0.55" strokeWidth="0.9" />
      <circle r="4" fill="#EEF5FB" />
      <circle r="1.5" fill="#4E7BA7" opacity="0.7" />
    </g>
    {/* Central blue hydrangea cluster */}
    <g transform="translate(160 22)">
      <circle cx="-6" cy="-4" r="6" fill="#7CA5CB" opacity="0.86" />
      <circle cx="6" cy="-4" r="6" fill="#4E7BA7" opacity="0.88" />
      <circle cx="-5" cy="5" r="5.6" fill="#4E7BA7" opacity="0.82" />
      <circle cx="5" cy="5" r="5.6" fill="#2A5376" opacity="0.84" />
      <circle cx="0" cy="0" r="6.2" fill="#A9C8E4" />
      <circle cx="0" cy="0" r="2.1" fill="#FFFFFF" />
    </g>
  </svg>
);

/**
 * Redesigned Hero Architectural Frame (Porcelain White & Delft Blue):
 * Classical Alabaster Fluted Pilasters + Abundant Blue Rose & White Magnolia Arch Canopy +
 * Crisp Cool-Mist Stone Garden Fountain at Base (Zero Yellow!)
 */
export const ChateauHeroBotanicalFrame: React.FC<{
  heroArchImg?: string;
  children: React.ReactNode;
}> = ({ heroArchImg, children }) => {
  if (heroArchImg) {
    return (
      <div className="relative overflow-hidden">
        <img
          src={heroArchImg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none mx-auto w-full object-cover"
        />
        <div className="absolute inset-x-0 top-[14%] z-20 px-8 text-center">{children}</div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden pb-6 pt-24 sm:pt-28">
      {/* Subtle Porcelain Inner Architectural Arch Line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-5 bottom-4 top-6 z-[1] rounded-t-[195px] rounded-b-[18px] border border-[#4E7BA7]/22"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-7 bottom-6 top-8 z-[1] rounded-t-[185px] rounded-b-[14px] border border-[#163344]/10"
      />

      {/* Top Arch Canopy — Lush Watercolor Blue Roses & White Magnolias */}
      <img
        src="/images/stickers/vn-navy-floral.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -left-8 -top-6 z-[4] w-[54%] max-w-[232px] -scale-x-100 rotate-[6deg] object-contain opacity-95"
      />
      <img
        src="/images/stickers/vn-navy-floral.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-6 z-[4] w-[54%] max-w-[232px] -rotate-[6deg] object-contain opacity-95"
      />
      <img
        src="/images/covers/floral-nordic-sage.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 -top-11 z-[3] w-[60%] max-w-[255px] -translate-x-1/2 rotate-[128deg] object-contain opacity-88"
      />

      {/* Lower Left & Right Botanical Corner Flourishes */}
      <img
        src="/images/covers/floral-nordic-sage.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-5 -left-10 z-[4] w-[46%] max-w-[196px] rotate-[10deg] object-contain opacity-88"
      />
      <img
        src="/images/stickers/vn-navy-floral.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-6 -right-10 z-[4] w-[46%] max-w-[196px] rotate-[168deg] object-contain opacity-88"
      />

      {/* Central Typography + Portrait Arch Slot */}
      <div className="relative z-10 px-9 text-center">{children}</div>

      {/* Bottom Cool-Marble Tiered Fountain & Silver-Mist Cypress Garden SVG */}
      <div className="relative z-[2] mx-auto mt-4 w-full max-w-[350px] px-4">
        <svg viewBox="0 0 380 185" fill="none" aria-hidden="true" className="h-auto w-full">
          <defs>
            <linearGradient id="porcelain-sky-mist" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#F9FBFD" stopOpacity="0" />
              <stop offset="52%" stopColor="#D8E7F3" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#F9FBFD" stopOpacity="0.96" />
            </linearGradient>
            <linearGradient id="porcelain-marble" x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="52%" stopColor="#E1EAF1" />
              <stop offset="100%" stopColor="#B8C9D8" />
            </linearGradient>
            <linearGradient id="porcelain-water" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8DB4D4" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#EFF7FD" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#6C95BA" stopOpacity="0.45" />
            </linearGradient>
          </defs>

          <ellipse cx="190" cy="126" rx="166" ry="54" fill="url(#porcelain-sky-mist)" />

          {/* Cool Eucalyptus & Cypress Mist Silhouettes */}
          <path d="M52 138 C48 106, 54 78, 60 64 C66 78, 72 106, 68 138 Z" fill="#4E736E" opacity="0.48" />
          <path d="M78 138 C74 114, 79 92, 84 80 C89 92, 94 114, 90 138 Z" fill="#6A8E88" opacity="0.4" />
          <ellipse cx="116" cy="122" rx="28" ry="18" fill="#7D9FB5" opacity="0.34" />
          <ellipse cx="266" cy="122" rx="30" ry="19" fill="#7D9FB5" opacity="0.34" />
          <path d="M292 138 C288 110, 294 84, 299 70 C304 84, 310 110, 306 138 Z" fill="#4E736E" opacity="0.46" />
          <path d="M318 138 C314 102, 320 72, 326 56 C332 72, 338 102, 334 138 Z" fill="#3D6862" opacity="0.52" />

          {/* Reflecting Pool */}
          <ellipse cx="190" cy="160" rx="134" ry="16" fill="url(#porcelain-water)" opacity="0.8" />
          <ellipse cx="190" cy="164" rx="106" ry="10" stroke="#4E7BA7" strokeOpacity="0.28" strokeWidth="1" />

          {/* Carved Cool-White Carrara Marble Tiered Fountain */}
          <path d="M162 168 L168 150 L212 150 L218 168 Z" fill="url(#porcelain-marble)" stroke="#8EA5B8" strokeWidth="0.9" />
          <ellipse cx="190" cy="168" rx="32" ry="5.5" fill="#CFDEE9" stroke="#8EA5B8" strokeWidth="0.8" />
          <path d="M178 150 C180 135, 174 124, 179 112 L201 112 C206 124, 200 135, 202 150 Z" fill="url(#porcelain-marble)" stroke="#8EA5B8" strokeWidth="0.9" />
          <path d="M118 96 C120 117, 148 126, 190 126 C232 126, 260 117, 262 96 Z" fill="url(#porcelain-marble)" stroke="#8EA5B8" strokeWidth="1" />
          <ellipse cx="190" cy="96" rx="72" ry="10" fill="#FFFFFF" stroke="#99AFC1" strokeWidth="0.9" />
          <ellipse cx="190" cy="96" rx="64" ry="7.5" fill="url(#porcelain-water)" />
          <path d="M182 94 L184 66 L196 66 L198 94 Z" fill="url(#porcelain-marble)" stroke="#8EA5B8" strokeWidth="0.8" />
          <path d="M154 57 C156 70, 169 75, 190 75 C211 75, 224 70, 226 57 Z" fill="url(#porcelain-marble)" stroke="#8EA5B8" strokeWidth="0.9" />
          <ellipse cx="190" cy="57" rx="36" ry="6" fill="#FFFFFF" stroke="#99AFC1" strokeWidth="0.9" />
          <ellipse cx="190" cy="57" rx="30" ry="4" fill="url(#porcelain-water)" />
          <path d="M185 56 L188 38 C189 34, 191 34, 192 38 L195 56 Z" fill="url(#porcelain-marble)" stroke="#8EA5B8" strokeWidth="0.8" />
          <circle cx="190" cy="33" r="3.8" fill="#EEF4F9" stroke="#8EA5B8" strokeWidth="0.8" />

          {/* Sparkling Water Arcs */}
          <path d="M190 29 C180 18, 166 32, 160 55" stroke="#6E9CC4" strokeWidth="1.2" strokeLinecap="round" strokeDasharray="3 3" opacity="0.85" />
          <path d="M190 29 C200 18, 214 32, 220 55" stroke="#6E9CC4" strokeWidth="1.2" strokeLinecap="round" strokeDasharray="3 3" opacity="0.85" />
          <path d="M158 60 C146 69, 138 82, 136 95" stroke="#8EB7DA" strokeWidth="1.1" strokeLinecap="round" opacity="0.78" />
          <path d="M222 60 C234 69, 242 82, 244 95" stroke="#8EB7DA" strokeWidth="1.1" strokeLinecap="round" opacity="0.78" />
        </svg>
      </div>
    </div>
  );
};

/** Scalloped Wedgwood Porcelain Crest Frame (Delft Blue & Silver-Mist outline on Crisp White!) */
export const ChateauScallopedStoryFrame: React.FC<{
  storyFloralImg?: string;
  children: React.ReactNode;
}> = ({ storyFloralImg, children }) => (
  <div className="relative mx-auto my-2 max-w-[360px] rounded-[28px] bg-white/90 px-7 py-14 text-center shadow-[0_20px_50px_-24px_rgba(22,51,68,0.16)]">
    <svg
      viewBox="0 0 340 460"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <path
        d="M170 12 C192 4, 212 22, 232 18 C254 14, 268 38, 286 44 C308 50, 310 78, 322 96 C334 114, 322 142, 328 164 C334 186, 322 212, 328 234 C334 256, 322 282, 328 304 C334 326, 320 352, 314 374 C308 396, 286 410, 268 424 C250 438, 222 432, 202 444 C182 456, 158 456, 138 444 C118 432, 90 438, 72 424 C54 410, 32 396, 26 374 C20 352, 6 326, 12 304 C18 282, 6 256, 12 234 C18 212, 6 186, 12 164 C18 142, 6 114, 18 96 C30 78, 32 50, 54 44 C72 38, 86 14, 108 18 C128 22, 148 4, 170 12 Z"
        fill="none"
        stroke="#4E7BA7"
        strokeWidth="1.4"
        opacity="0.62"
      />
      <path
        d="M170 20 C190 13, 208 29, 226 26 C246 22, 260 44, 277 50 C297 56, 299 82, 310 99 C321 116, 310 142, 316 164 C321 186, 310 212, 316 234 C321 256, 310 282, 316 304 C321 326, 308 349, 303 370 C297 390, 277 403, 260 416 C244 429, 218 423, 199 435 C181 446, 159 446, 141 435 C122 423, 96 429, 80 416 C63 403, 43 390, 37 370 C32 349, 19 326, 24 304 C30 282, 19 256, 24 234 C30 212, 19 186, 24 164 C30 142, 19 116, 30 99 C41 82, 43 56, 63 50 C80 44, 94 22, 114 26 C132 29, 150 13, 170 20 Z"
        fill="none"
        stroke="#98AFC4"
        strokeWidth="0.8"
        opacity="0.58"
      />
    </svg>

    <img
      src={storyFloralImg || '/images/stickers/vn-navy-floral.webp'}
      alt=""
      aria-hidden="true"
      className="pointer-events-none absolute -right-5 -top-4 z-10 w-32 rotate-[8deg] object-contain opacity-95"
    />
    <img
      src={storyFloralImg || '/images/covers/floral-nordic-sage.webp'}
      alt=""
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-5 -left-6 z-10 w-32 rotate-[8deg] object-contain opacity-92"
    />

    <div className="relative z-20">{children}</div>
  </div>
);

/** Venue 2 Fine-Art Architectural Watercolor Vignette: Cool Crystal-Blue Glass Conservatory */
export const ChateauConservatoryVenueSvg: React.FC = () => (
  <svg viewBox="0 0 360 220" fill="none" aria-hidden="true" className="mx-auto w-full max-w-[310px]">
    <defs>
      <linearGradient id="conv-ice-bg" x1="50%" y1="0%" x2="50%" y2="100%">
        <stop offset="0%" stopColor="#DCEBF6" />
        <stop offset="65%" stopColor="#EEF5FB" />
        <stop offset="100%" stopColor="#F9FBFD" />
      </linearGradient>
    </defs>
    <path
      d="M42 184 C20 142, 26 76, 74 42 C116 14, 244 14, 286 42 C334 76, 340 142, 318 184 C272 204, 88 204, 42 184 Z"
      fill="url(#conv-ice-bg)"
    />
    <path d="M58 178 V84 C58 46, 128 34, 180 34 C232 34, 302 46, 302 84 V178" stroke="#7E9DB6" strokeWidth="4.5" fill="none" opacity="0.65" />
    <path d="M98 178 V96 C98 62, 138 50, 180 50 C222 50, 262 62, 262 96 V178" stroke="#9AB4C9" strokeWidth="2.8" fill="none" opacity="0.6" />
    <path d="M180 36 V168 M136 48 V168 M224 48 V168 M96 92 H264 M102 124 H258" stroke="#4E7BA7" strokeOpacity="0.28" strokeWidth="1" />
    {/* Crystal chandelier */}
    <line x1="180" y1="36" x2="180" y2="66" stroke="#6E92B2" strokeWidth="1.2" />
    <path d="M158 76 Q180 90 202 76" stroke="#6E92B2" strokeWidth="1.3" fill="none" />
    <circle cx="164" cy="73" r="2.2" fill="#FFFFFF" stroke="#6E92B2" strokeWidth="0.7" />
    <circle cx="180" cy="77" r="2.6" fill="#FFFFFF" stroke="#6E92B2" strokeWidth="0.7" />
    <circle cx="196" cy="73" r="2.2" fill="#FFFFFF" stroke="#6E92B2" strokeWidth="0.7" />
    {/* Crisp white draped banquet tables */}
    <path d="M48 164 L134 150 L150 184 L48 188 Z" fill="#FFFFFF" stroke="#B7CADB" strokeWidth="1" />
    <path d="M312 164 L226 150 L210 184 L312 188 Z" fill="#FFFFFF" stroke="#B7CADB" strokeWidth="1" />
    {[88, 122, 238, 272].map((cx, i) => (
      <g key={i}>
        <ellipse cx={cx} cy={154} rx="12" ry="6.5" fill="#5E8DB8" opacity="0.86" />
        <ellipse cx={cx - 4} cy={152} rx="5" ry="4" fill="#FFFFFF" opacity="0.95" />
        <ellipse cx={cx + 5} cy={153} rx="6" ry="3.5" fill="#3D6862" opacity="0.62" />
        <line x1={cx} y1={148} x2={cx} y2={136} stroke="#8EA5B8" strokeWidth="1.1" />
        <circle cx={cx} cy={134} r="1.8" fill="#CFE3F5" />
      </g>
    ))}
    <path d="M150 184 L168 152 M210 184 L192 152" stroke="#AFC4D6" strokeWidth="0.9" opacity="0.65" />
  </svg>
);

/** Venue 3 Fine-Art Architectural Watercolor Vignette: Misty Periwinkle Lake & Stone Footbridge */
export const ChateauLakesideVenueSvg: React.FC = () => (
  <svg viewBox="0 0 360 216" fill="none" aria-hidden="true" className="mx-auto w-full max-w-[310px]">
    <defs>
      <linearGradient id="lake-mist-sky" x1="50%" y1="0%" x2="50%" y2="100%">
        <stop offset="0%" stopColor="#EFF6FC" />
        <stop offset="55%" stopColor="#D8E8F4" />
        <stop offset="100%" stopColor="#B8D2E6" />
      </linearGradient>
      <linearGradient id="lake-mist-water" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#7EA5C4" stopOpacity="0.62" />
        <stop offset="65%" stopColor="#C8DFEE" stopOpacity="0.52" />
        <stop offset="100%" stopColor="#F9FBFD" stopOpacity="0.96" />
      </linearGradient>
    </defs>
    <ellipse cx="180" cy="112" rx="154" ry="84" fill="url(#lake-mist-sky)" opacity="0.92" />
    <path d="M40 136 Q180 124 320 136 C322 174, 260 198, 180 198 C100 198, 38 174, 40 136 Z" fill="url(#lake-mist-water)" />
    <path d="M138 134 Q188 106 238 134 L238 142 Q188 122 138 142 Z" fill="#E3ECF3" stroke="#7E9DB6" strokeWidth="0.9" />
    <ellipse cx="86" cy="96" rx="44" ry="34" fill="#5B807A" opacity="0.62" />
    <ellipse cx="114" cy="108" rx="28" ry="22" fill="#7D9E98" opacity="0.5" />
    <ellipse cx="272" cy="96" rx="46" ry="34" fill="#4C736D" opacity="0.58" />
    {[248, 262, 276, 290, 302].map((x, idx) => (
      <path
        key={idx}
        d={`M${x} 92 Q${x - 4} 118 ${x + 2} 142`}
        stroke="#3D6862"
        strokeOpacity="0.46"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    ))}
    <path d="M72 150 L166 144 L172 184 L68 184 Z" fill="#FFFFFF" stroke="#B7CADB" strokeWidth="1" />
    <path d="M74 150 L102 148 L96 184 L70 184 Z" fill="#4E7BA7" opacity="0.78" />
    <ellipse cx="128" cy="138" rx="16" ry="9" fill="#4E7BA7" opacity="0.88" />
    <circle cx="122" cy="136" r="5" fill="#9AC0E0" />
    <circle cx="134" cy="137" r="4.5" fill="#FFFFFF" />
    <rect x="148" y="132" width="8" height="12" rx="2" fill="#EFF7FD" stroke="#6E92B2" strokeWidth="0.9" />
    <path d="M188 160 H238 M204 170 H264 M172 178 H218" stroke="#FFFFFF" strokeOpacity="0.78" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

/** Redesigned Banquet Menu Centerpiece (Porcelain White + Delft-Blue Silk Runner + Silver Cutlery) */
export const ChateauBanquetShowcase: React.FC<{
  courses: {
    leftTop: { label: string; title: string; note: string };
    rightTop: { label: string; title: string; note: string };
    leftBottom: { label: string; title: string; note: string };
    rightBottom: { label: string; title: string; note: string };
  };
}> = ({ courses }) => {
  const renderPlateSvg = (dishTone: 'rose' | 'slate' | 'pearl' | 'sage') => {
    const foodFill =
      dishTone === 'rose'
        ? '#D99B9B'
        : dishTone === 'slate'
          ? '#6E859A'
          : dishTone === 'pearl'
            ? '#B5C8D8'
            : '#7FA398';
    return (
      <svg viewBox="0 0 132 108" fill="none" aria-hidden="true" className="mx-auto mt-2.5 w-[112px]">
        <path d="M22 10 H102 C108 10 112 12 110 14 H22 Z" fill="#8EA5B8" opacity="0.85" />
        <circle cx="66" cy="54" r="31" fill="#FFFFFF" stroke="#4E7BA7" strokeOpacity="0.48" strokeWidth="1.2" />
        <circle cx="66" cy="54" r="26" fill="none" stroke="#4E7BA7" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="3 3" />
        <circle cx="66" cy="54" r="17" fill="#F9FBFD" stroke="#D5E3EE" strokeWidth="0.8" />
        <ellipse cx="66" cy="54" rx="12" ry="9" fill={foodFill} opacity="0.78" />
        <ellipse cx="63" cy="52" rx="6" ry="4" fill="#FFFFFF" opacity="0.58" />
        <circle cx="71" cy="56" r="2.2" fill="#3D6862" opacity="0.78" />
        <path d="M26 92 H106 M26 89 H38 M26 95 H38" stroke="#8EA5B8" strokeWidth="1.4" strokeLinecap="round" opacity="0.85" />
        <rect x="44" y="99" width="44" height="7" rx="1.5" fill="#163344" opacity="0.92" />
      </svg>
    );
  };

  return (
    <div className="relative mx-auto mt-4 max-w-[380px]">
      {/* Crystal Champagne & Botanical Drink Trio */}
      <svg viewBox="0 0 220 118" fill="none" aria-hidden="true" className="mx-auto w-[176px]">
        <path d="M56 106 V58 C56 48 62 42 63 34 V18 H73 V34 C74 42 80 48 80 58 V106 Z" fill="#E8CFD4" stroke="#B28E96" strokeWidth="1" />
        <rect x="61" y="64" width="14" height="22" rx="1" fill="#FFFFFF" stroke="#8EA5B8" strokeWidth="0.7" />
        <rect x="63" y="18" width="10" height="12" fill="#B5C9DA" />
        <path d="M98 106 V52 C98 42 103 36 104 28 V12 H114 V28 C115 36 120 42 120 52 V106 Z" fill="#638A83" stroke="#3D6862" strokeWidth="1" />
        <rect x="102" y="60" width="14" height="24" rx="1" fill="#FFFFFF" stroke="#8EA5B8" strokeWidth="0.7" />
        <path d="M138 106 V54 C138 44 144 38 145 30 V15 H155 V30 C156 38 162 44 162 54 V106 Z" fill="#163344" stroke="#0E2330" strokeWidth="1" />
        <rect x="143" y="62" width="14" height="22" rx="1" fill="#FFFFFF" stroke="#8EA5B8" strokeWidth="0.7" />
        <path d="M78 72 H94 L91 88 C90 92 82 92 81 88 Z" fill="#F2D8DD" fillOpacity="0.75" stroke="#8EA5B8" strokeWidth="0.9" />
        <path d="M86 91 V106 M79 106 H93" stroke="#8EA5B8" strokeWidth="0.9" />
        <path d="M122 68 H138 L135 86 C134 90 126 90 125 86 Z" fill="#CFE2F2" fillOpacity="0.75" stroke="#8EA5B8" strokeWidth="0.9" />
        <path d="M130 89 V106 M123 106 H137" stroke="#8EA5B8" strokeWidth="0.9" />
        <circle cx="96" cy="103" r="6" fill="#7CA5CB" opacity="0.88" />
        <circle cx="105" cy="105" r="5" fill="#FFFFFF" stroke="#B7CADB" strokeWidth="0.7" />
        <circle cx="118" cy="103" r="6" fill="#4E7BA7" opacity="0.85" />
      </svg>

      <div className="relative mt-2 grid grid-cols-[1fr_76px_1fr] items-start gap-1 px-1">
        <div className="space-y-8 pt-4 text-center">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#4E7BA7]">
              {courses.leftTop.label}
            </p>
            <p className="mt-1.5 text-[11.5px] font-medium leading-relaxed text-[#1E2A33]">
              {courses.leftTop.title}
            </p>
            <p className="mt-0.5 text-[10px] italic text-[#647684]">{courses.leftTop.note}</p>
            {renderPlateSvg('rose')}
          </div>
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#4E7BA7]">
              {courses.leftBottom.label}
            </p>
            <p className="mt-1.5 text-[11.5px] font-medium leading-relaxed text-[#1E2A33]">
              {courses.leftBottom.title}
            </p>
            <p className="mt-0.5 text-[10px] italic text-[#647684]">{courses.leftBottom.note}</p>
            {renderPlateSvg('pearl')}
          </div>
        </div>

        {/* Center Flowing Delft-Blue Silk Table Runner */}
        <div className="relative flex h-full min-h-[430px] flex-col items-center justify-center">
          <svg
            viewBox="0 0 88 450"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="h-full w-[76px]"
          >
            <defs>
              <linearGradient id="porcelain-silk-runner" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#163344" />
                <stop offset="32%" stopColor="#4E7BA7" />
                <stop offset="56%" stopColor="#94B7D6" />
                <stop offset="82%" stopColor="#355F82" />
                <stop offset="100%" stopColor="#163344" />
              </linearGradient>
            </defs>
            <path
              d="M44 6 C18 46, 72 86, 44 134 C16 182, 74 236, 44 294 C18 346, 68 394, 44 444"
              stroke="url(#porcelain-silk-runner)"
              strokeWidth="26"
              strokeLinecap="round"
              fill="none"
              opacity="0.92"
            />
            <path
              d="M44 6 C22 46, 68 86, 44 134 C20 182, 70 236, 44 294 C22 346, 64 394, 44 444"
              stroke="#EAF4FC"
              strokeOpacity="0.52"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
            />
            {/* Silver-pearl candle holders */}
            <circle cx="52" cy="108" r="8" fill="#B5C9DA" opacity="0.95" />
            <circle cx="52" cy="108" r="3.2" fill="#FFFFFF" />
            <circle cx="38" cy="348" r="8" fill="#B5C9DA" opacity="0.95" />
            <circle cx="38" cy="348" r="3.2" fill="#FFFFFF" />
          </svg>
          <img
            src="/images/stickers/vn-navy-floral.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 w-[96px] max-w-none -translate-x-1/2 -translate-y-1/2 object-contain drop-shadow-[0_6px_12px_rgba(22,51,68,0.2)]"
          />
        </div>

        <div className="space-y-8 pt-4 text-center">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#4E7BA7]">
              {courses.rightTop.label}
            </p>
            <p className="mt-1.5 text-[11.5px] font-medium leading-relaxed text-[#1E2A33]">
              {courses.rightTop.title}
            </p>
            <p className="mt-0.5 text-[10px] italic text-[#647684]">{courses.rightTop.note}</p>
            {renderPlateSvg('slate')}
          </div>
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#4E7BA7]">
              {courses.rightBottom.label}
            </p>
            <p className="mt-1.5 text-[11.5px] font-medium leading-relaxed text-[#1E2A33]">
              {courses.rightBottom.title}
            </p>
            <p className="mt-0.5 text-[10px] italic text-[#647684]">{courses.rightBottom.note}</p>
            {renderPlateSvg('sage')}
          </div>
        </div>
      </div>
    </div>
  );
};

/** Editorial Fashion Ensemble of 6 Stylish Guests in Delft Navy, Hydrangea Blue, Silver Mist, Eucalyptus & Pearl */
export const ChateauDressCodeEnsembleSvg: React.FC = () => (
  <svg viewBox="0 0 360 154" fill="none" aria-hidden="true" className="mx-auto w-full max-w-[330px]">
    <ellipse cx="180" cy="144" rx="146" ry="6" fill="#163344" opacity="0.09" />
    {/* 1. Deep Delft Navy Suit */}
    <g transform="translate(56 14)">
      <circle cx="18" cy="14" r="7.5" fill="#E8C9B5" />
      <path d="M11 12 C12 5, 24 5, 25 12 C22 9, 14 9, 11 12 Z" fill="#2A3038" />
      <path d="M7 27 C7 23, 29 23, 29 27 L31 72 H5 Z" fill="#163344" />
      <path d="M15 24 L18 42 L21 24 Z" fill="#FFFFFF" />
      <rect x="8" y="72" width="8.5" height="54" rx="2" fill="#102735" />
      <rect x="19.5" y="72" width="8.5" height="54" rx="2" fill="#102735" />
    </g>
    {/* 2. Powdery Hydrangea Blue Silk Gown */}
    <g transform="translate(102 18)">
      <circle cx="18" cy="14" r="7" fill="#EDD1BE" />
      <path d="M10 13 C10 5, 26 5, 26 14 C25 20, 11 20, 10 13 Z" fill="#42362E" />
      <path d="M12 24 H24 L27 46 L35 122 C24 126, 12 126, 1 122 L9 46 Z" fill="#4E7BA7" />
      <path d="M18 48 L22 123" stroke="#9EC2E2" strokeOpacity="0.55" strokeWidth="1.4" />
    </g>
    {/* 3. Cool Eucalyptus Suit */}
    <g transform="translate(148 13)">
      <circle cx="18" cy="14" r="7.5" fill="#E6C7B2" />
      <path d="M11 12 C12 5, 24 5, 25 12 Z" fill="#3B3430" />
      <path d="M7 27 C7 23, 29 23, 29 27 L30 73 H6 Z" fill="#3D6862" />
      <path d="M15 24 L18 42 L21 24 Z" fill="#FFFFFF" />
      <rect x="8" y="73" width="8.5" height="55" rx="2" fill="#2F534E" />
      <rect x="19.5" y="73" width="8.5" height="55" rx="2" fill="#2F534E" />
    </g>
    {/* 4. Silver-Mist Satin Midi Dress */}
    <g transform="translate(194 18)">
      <circle cx="18" cy="14" r="7" fill="#F0D4C2" />
      <path d="M10 12 C11 4, 25 4, 26 13 C25 19, 11 19, 10 12 Z" fill="#524034" />
      <path d="M12 24 H24 L26 48 L33 116 C23 120, 13 120, 3 116 L10 48 Z" fill="#B6CBE0" />
      <path d="M10 49 H26" stroke="#6E92B2" strokeWidth="1.2" opacity="0.65" />
    </g>
    {/* 5. Slate Charcoal Tuxedo */}
    <g transform="translate(238 14)">
      <circle cx="18" cy="14" r="7.5" fill="#E8C9B5" />
      <path d="M11 12 C12 5, 24 5, 25 12 Z" fill="#222830" />
      <path d="M7 27 C7 23, 29 23, 29 27 L31 72 H5 Z" fill="#344654" />
      <path d="M15 24 L18 42 L21 24 Z" fill="#FFFFFF" />
      <rect x="8" y="72" width="8.5" height="54" rx="2" fill="#263541" />
      <rect x="19.5" y="72" width="8.5" height="54" rx="2" fill="#263541" />
    </g>
    {/* 6. Pure Porcelain White & Blue Toile Gown */}
    <g transform="translate(282 18)">
      <circle cx="18" cy="14" r="7" fill="#EDD1BE" />
      <path d="M10 13 C11 5, 25 5, 26 14 Z" fill="#392E28" />
      <path d="M12 24 H24 L27 46 L34 122 C23 126, 13 126, 2 122 L9 46 Z" fill="#F2F7FB" stroke="#98AFC4" strokeWidth="0.9" />
      <circle cx="15" cy="74" r="3" fill="#4E7BA7" opacity="0.45" />
      <circle cx="22" cy="96" r="3.4" fill="#4E7BA7" opacity="0.4" />
      <circle cx="14" cy="108" r="2.6" fill="#3D6862" opacity="0.4" />
    </g>
  </svg>
);

/** Watercolor Bouquet + Intertwined Platinum-Silver Wedding Bands (Q&A Header) */
export const ChateauBouquetRingsDecor: React.FC<{ customImg?: string }> = ({ customImg }) => {
  if (customImg) {
    return (
      <img
        src={customImg}
        alt=""
        aria-hidden="true"
        className="mx-auto w-[195px] object-contain"
      />
    );
  }
  return (
    <div className="relative mx-auto flex h-[116px] w-[200px] items-center justify-center">
      <img
        src="/images/stickers/vn-navy-floral.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -left-2 top-0 w-[122px] -rotate-[18deg] object-contain opacity-95"
      />
      <img
        src="/images/covers/floral-nordic-sage.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -right-2 top-1 w-[118px] rotate-[16deg] object-contain opacity-95"
      />
      <svg viewBox="0 0 80 42" fill="none" aria-hidden="true" className="relative z-10 mt-10 w-16 drop-shadow-xs">
        <ellipse cx="30" cy="22" rx="16" ry="12" stroke="#8FA9C0" strokeWidth="2.8" />
        <ellipse cx="50" cy="22" rx="16" ry="12" stroke="#B6CBE0" strokeWidth="2.8" />
        <ellipse cx="30" cy="22" rx="14.5" ry="10.5" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="0.8" />
        <ellipse cx="50" cy="22" rx="14.5" ry="10.5" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="0.8" />
      </svg>
    </div>
  );
};

/** Calligraphic Intertwined Couple Monogram with Botanical Stem (Hero & Dark Footer Signature) */
export const ChateauMonogramCrest: React.FC<{
  groomInitial: string;
  brideInitial: string;
  size?: 'sm' | 'lg';
  light?: boolean;
}> = ({ groomInitial, brideInitial, size = 'lg', light = false }) => {
  const isLg = size === 'lg';
  return (
    <div
      className={`relative mx-auto inline-flex select-none items-center justify-center ${
        isLg ? 'h-[112px] w-[124px]' : 'h-[62px] w-[72px]'
      }`}
    >
      <svg
        viewBox="0 0 120 110"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <path
          d="M26 92 C48 70, 68 48, 92 22"
          stroke={light ? '#9EC2E2' : '#3D6862'}
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.78"
        />
        <ellipse cx="44" cy="76" rx="7" ry="2.8" transform="rotate(-38 44 76)" fill={light ? '#BBD6EE' : '#4E7BA7'} opacity="0.65" />
        <ellipse cx="66" cy="54" rx="7" ry="2.8" transform="rotate(24 66 54)" fill={light ? '#9EC2E2' : '#3D6862'} opacity="0.7" />
        <circle cx="94" cy="19" r="6" fill={light ? '#DCEBF8' : '#4E7BA7'} opacity="0.92" />
        <circle cx="92.5" cy="18" r="2.6" fill="#FFFFFF" />
      </svg>
      <span
        style={{ fontFamily: '"Dancing Script", "Playfair Display", cursive' }}
        className={`relative z-10 -translate-x-2 -translate-y-2 font-normal ${
          light ? 'text-[#F6FAFD]' : 'text-[#163344]'
        } ${isLg ? 'text-[56px] leading-none' : 'text-[30px] leading-none'}`}
      >
        {groomInitial}
      </span>
      <span
        style={{ fontFamily: '"Dancing Script", "Playfair Display", cursive' }}
        className={`relative z-10 translate-x-1 translate-y-3 font-normal ${
          light ? 'text-[#F6FAFD]' : 'text-[#163344]'
        } ${isLg ? 'text-[56px] leading-none' : 'text-[30px] leading-none'}`}
      >
        {brideInitial}
      </span>
    </div>
  );
};

/** Full-Screen Midnight Delft-Blue Porcelain-Embossed Envelope Overlay (Phase 0 — 3-Beat Gentle 60fps Open!) */
export const ChateauEmbossedEnvelopeOverlay: React.FC<{
  monogram: string;
  groomShort: string;
  brideShort: string;
  dateLabel: string;
  guestName?: string;
  phase: 'sealed' | 'flap-open' | 'rising' | 'dissolve' | 'open';
  flapBehind: boolean;
  reducedMotion: boolean;
  onOpen: () => void;
}> = ({
  monogram,
  groomShort,
  brideShort,
  dateLabel,
  guestName,
  phase,
  flapBehind,
  reducedMotion,
  onOpen,
}) => {
  const isStarted = phase !== 'sealed';
  const isRising = phase === 'rising' || phase === 'dissolve';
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
      aria-label="Chạm phong bì xanh sứ dập nổi để mở thiệp cưới"
      style={{
        perspective: '1600px',
        pointerEvents: isStarted ? 'none' : 'auto',
        opacity: isDissolving ? 0 : 1,
        transition: reducedMotion
          ? 'opacity 260ms ease-out'
          : 'opacity 880ms cubic-bezier(0.22, 1, 0.36, 1)',
        willChange: 'opacity',
      }}
      className="absolute inset-0 z-50 cursor-pointer overflow-hidden select-none"
    >
      {/* Envelope Body: Deep Midnight Delft Blue (#153245) — ZERO yellow! */}
      <div
        style={{
          backgroundColor: '#153245',
          backgroundImage:
            'radial-gradient(circle at 50% 26%, rgba(114,160,198,0.26) 0%, rgba(16,38,54,0.95) 78%)',
        }}
        className="relative h-full w-full overflow-hidden"
      >
        {/* Subtle Silver-Blue Toile Magnolia Relief Pattern */}
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.15]">
          <defs>
            <pattern id="chateau-emboss-pattern" width="140" height="140" patternUnits="userSpaceOnUse">
              <circle cx="38" cy="40" r="18" stroke="#CFE3F4" strokeWidth="1" fill="none" />
              <circle cx="38" cy="40" r="10" stroke="#CFE3F4" strokeWidth="0.7" fill="none" />
              <path d="M38 22 C44 10, 56 12, 54 24 M20 40 C8 34, 10 22, 22 24" stroke="#CFE3F4" strokeWidth="0.8" fill="none" />
              <circle cx="106" cy="102" r="22" stroke="#CFE3F4" strokeWidth="1" fill="none" />
              <circle cx="106" cy="102" r="12" stroke="#CFE3F4" strokeWidth="0.7" fill="none" />
              <path d="M84 102 C74 96, 76 82, 88 86 M106 80 C112 68, 124 72, 120 84" stroke="#CFE3F4" strokeWidth="0.8" fill="none" />
              <path d="M12 118 Q40 94 64 114 M76 26 Q104 42 130 22" stroke="#CFE3F4" strokeWidth="0.75" fill="none" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#chateau-emboss-pattern)" />
        </svg>

        {/* Cool Pearl Moonlight Glow inside Envelope Pocket */}
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle at 50% 40%, rgba(226, 240, 252, 0.36) 0%, rgba(132, 174, 212, 0.14) 40%, transparent 72%)',
            opacity: isStarted ? 1 : 0,
            transform: isRising ? 'scale(1.25)' : 'scale(0.9)',
            transition: 'opacity 850ms ease, transform 1200ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="pointer-events-none absolute inset-0 z-[8]"
        />

        {/* RISING CRISP ALABASTER PORCELAIN INNER CARD */}
        <div
          aria-hidden="true"
          style={{
            backgroundColor: '#F9FBFD',
            backgroundImage: `${CHATEAU_PORCELAIN_GRAIN_URI}, linear-gradient(180deg, #FFFFFF 0%, #EFF5FA 100%)`,
            transform: isRising
              ? 'translate3d(-50%, -92px, 0) scale(1.03)'
              : isStarted
                ? 'translate3d(-50%, -18px, 0) scale(0.99)'
                : 'translate3d(-50%, 42px, 0) scale(0.96)',
            opacity: isStarted ? 1 : 0,
            transition:
              'transform 1180ms cubic-bezier(0.22, 1, 0.36, 1), opacity 520ms ease 180ms',
            willChange: 'transform, opacity',
          }}
          className="pointer-events-none absolute left-1/2 top-[30%] z-[15] flex w-[80%] max-w-[310px] flex-col items-center rounded-[6px] border border-[#8FB2D1]/55 px-5 py-7 text-center shadow-[0_24px_48px_-14px_rgba(8,22,34,0.52)]"
        >
          <div className="pointer-events-none absolute inset-2 rounded-[3px] border border-[#163344]/16" />
          <p className="text-[8.5px] font-semibold uppercase tracking-[0.28em] text-[#4E7BA7]">
            LỄ THÀNH HÔN
          </p>
          <p
            style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
            className="mt-2 text-[22px] font-semibold uppercase tracking-[0.14em] text-[#163344]"
          >
            {groomShort} &amp; {brideShort}
          </p>
          <div className="my-2 h-px w-10 bg-[#8FB2D1]/70" />
          <p className="text-[9.5px] font-medium tracking-[0.26em] text-[#5D6E7B]">{dateLabel}</p>
        </div>

        {/* FRONT ENVELOPE POCKET */}
        <div
          aria-hidden="true"
          style={{
            backgroundColor: '#132D3E',
            backgroundImage:
              'linear-gradient(180deg, rgba(28,62,84,0.94) 0%, rgba(18,44,61,0.98) 55%, rgba(12,32,45,1) 100%)',
            clipPath: 'polygon(0 0, 50% 34%, 100% 0, 100% 100%, 0 100%)',
          }}
          className="pointer-events-none absolute inset-x-0 bottom-0 top-[24%] z-[22]"
        >
          <svg aria-hidden="true" className="h-full w-full opacity-[0.15]">
            <rect width="100%" height="100%" fill="url(#chateau-emboss-pattern)" />
          </svg>
        </div>

        {/* Lower Pocket Crease Highlights */}
        <svg
          viewBox="0 0 430 844"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[23] h-full w-full"
        >
          <path d="M0 202 L215 418 L430 202" stroke="rgba(6,16,24,0.48)" strokeWidth="3.5" fill="none" />
          <path d="M0 205 L215 421 L430 205" stroke="rgba(196,220,242,0.24)" strokeWidth="1" fill="none" />
        </svg>

        {/* TOP TRIANGULAR V-FLAP */}
        <div
          style={{
            transformOrigin: 'center top',
            zIndex: flapBehind ? 10 : 28,
            transform:
              isStarted && !reducedMotion
                ? 'rotateX(176deg) translate3d(0, -6px, 0)'
                : 'rotateX(0deg) translate3d(0, 0, 0)',
            transition: reducedMotion
              ? 'none'
              : 'transform 1080ms cubic-bezier(0.28, 0.06, 0.22, 1)',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            willChange: 'transform',
          }}
          className="pointer-events-none absolute inset-x-0 top-0 h-[50%]"
        >
          <div
            style={{
              background:
                'linear-gradient(178deg, #214964 0%, #193A50 64%, #132D3E 100%)',
              clipPath: 'polygon(0 0, 100% 0, 50% 99%)',
              boxShadow: 'inset 0 -18px 34px rgba(6,16,24,0.38)',
            }}
            className="h-full w-full"
          >
            <svg aria-hidden="true" className="h-full w-full opacity-[0.17]">
              <rect width="100%" height="100%" fill="url(#chateau-emboss-pattern)" />
            </svg>
          </div>
        </div>

        {/* SCULPTED PORCELAIN-SILVER WAX SEAL AT V-APEX */}
        <div
          style={{
            transform:
              isStarted && !reducedMotion
                ? 'translate3d(-50%, -98px, 0) scale(0.9)'
                : 'translate3d(-50%, -50%, 0) scale(1)',
            opacity: isStarted ? 0 : 1,
            transition: reducedMotion
              ? 'opacity 200ms ease'
              : 'transform 820ms cubic-bezier(0.25, 0.08, 0.22, 1), opacity 520ms ease 180ms',
            willChange: 'transform, opacity',
          }}
          className="pointer-events-none absolute left-1/2 top-[49.5%] z-[32]"
        >
          <ChateauWaxSeal monogram={monogram} size={86} variant="silver" />
        </div>

        {/* Bottom Invitation Cue */}
        <div
          style={{
            opacity: isStarted ? 0 : 1,
            transform: isStarted ? 'translate3d(0, 12px, 0)' : 'translate3d(0, 0, 0)',
            transition: 'opacity 460ms ease, transform 520ms ease',
          }}
          className="pointer-events-none absolute inset-x-0 bottom-10 z-[30] flex flex-col items-center px-6 text-center"
        >
          {guestName && (
            <p className="mb-2.5 rounded-full border border-[#B7D2E8]/40 bg-[#0E2434]/55 px-3.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-[#E3F0FA]">
              Kính mời: {guestName}
            </p>
          )}
          <p
            style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
            className="text-[22px] font-medium tracking-[0.16em] text-[#F4F8FC] uppercase"
          >
            {groomShort} &amp; {brideShort}
          </p>
          <p className="mt-1 text-[10px] tracking-[0.26em] text-[#BFD6E8]/82 uppercase">
            {dateLabel}
          </p>
          <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#B7D2E8]/48 bg-[#0E2434]/62 px-5 py-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#EAF4FC]">
            Chạm dấu sáp để mở thiệp
          </span>
        </div>
      </div>
    </div>
  );
};
