import React from 'react';

/** Subtle 2.4% fine cotton-linen paper fiber texture (zero live SVG filter cost) */
export const CHATEAU_LINEN_GRAIN_URI =
  'radial-gradient(rgba(74, 107, 93, 0.055) 0.7px, transparent 0.7px), radial-gradient(rgba(255, 253, 248, 0.72) 0.7px, transparent 0.7px)';

export const CHATEAU_COLORS = {
  linen: '#F7F3EA',
  linenWarm: '#F1EBDD',
  slateDeep: '#1A3D4C',
  slateMid: '#275061',
  hydrangea: '#5A7FA3',
  hydrangeaSoft: '#9EB7CE',
  sage: '#4A6B5D',
  sageMuted: '#7E9689',
  gold: '#C49A52',
  goldDeep: '#967231',
  ink: '#2C2A26',
  muted: '#6D675D',
  hairline: 'rgba(26, 61, 76, 0.16)',
} as const;

/** Sculpted realistic Antique Champagne-Gold Wax Seal with embossed couple monogram */
export const ChateauWaxSeal: React.FC<{
  monogram: string;
  size?: number;
  className?: string;
}> = ({ monogram, size = 76, className = '' }) => (
  <div
    style={{ width: size, height: size }}
    className={`relative inline-flex select-none items-center justify-center ${className}`}
  >
    <svg viewBox="0 0 120 120" fill="none" className="h-full w-full drop-shadow-[0_10px_18px_rgba(10,24,32,0.44)]">
      <defs>
        <radialGradient id="chateau-wax-outer" cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#F4DC9F" />
          <stop offset="38%" stopColor="#CFA75A" />
          <stop offset="76%" stopColor="#9A722E" />
          <stop offset="100%" stopColor="#6F4F19" />
        </radialGradient>
        <radialGradient id="chateau-wax-inner" cx="62%" cy="66%" r="64%">
          <stop offset="0%" stopColor="#DFBA70" />
          <stop offset="58%" stopColor="#AF8438" />
          <stop offset="100%" stopColor="#7C591E" />
        </radialGradient>
      </defs>
      {/* Organic hand-pressed irregular wax perimeter */}
      <path
        d="M60 7 C77 6, 94 14, 104 28 C113 42, 115 62, 109 79 C103 95, 87 109, 68 112 C49 115, 29 109, 17 94 C6 80, 5 58, 11 40 C17 22, 38 8, 60 7 Z"
        fill="url(#chateau-wax-outer)"
      />
      {/* Raised wax rim highlight */}
      <path
        d="M60 12 C75 11, 90 18, 99 31 C107 43, 109 61, 103 76 C98 90, 84 103, 67 106 C50 109, 32 103, 21 90 C12 78, 11 58, 16 42 C21 26, 40 13, 60 12 Z"
        stroke="#FAE7B8"
        strokeOpacity="0.45"
        strokeWidth="1.4"
        fill="none"
      />
      {/* Recessed stamped inner well */}
      <circle
        cx="60"
        cy="60"
        r="37"
        fill="url(#chateau-wax-inner)"
        stroke="#6E4E18"
        strokeOpacity="0.55"
        strokeWidth="2.2"
      />
      <circle
        cx="60"
        cy="60"
        r="34"
        stroke="#F6E0AA"
        strokeOpacity="0.48"
        strokeWidth="0.9"
        fill="none"
      />
    </svg>
    <span
      style={{
        fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
        fontSize: Math.max(16, Math.round(size * 0.27)),
        textShadow: '0 1px 1px rgba(72,48,12,0.72), 0 -1px 0 rgba(255,244,210,0.48)',
      }}
      className="pointer-events-none absolute font-semibold italic tracking-wider text-[#FFF5DA]"
    >
      {monogram}
    </span>
  </div>
);

/** Subtle horizontal botanical sprig divider (Blue Hydrangea + Ivory Buds + Eucalyptus) */
export const ChateauFloralSprigDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 320 44"
    fill="none"
    aria-hidden="true"
    className={`mx-auto w-full max-w-[260px] ${className}`}
  >
    {/* Thin horizontal eucalyptus stems */}
    <path d="M22 23 C74 20, 116 25, 160 22 C204 19, 246 24, 298 22" stroke="#627B6E" strokeWidth="1" opacity="0.72" />
    {/* Left sage leaves */}
    <ellipse cx="64" cy="19" rx="10" ry="3.6" transform="rotate(-18 64 19)" fill="#6D8778" opacity="0.7" />
    <ellipse cx="86" cy="26" rx="9" ry="3.4" transform="rotate(15 86 26)" fill="#4A6B5D" opacity="0.65" />
    <ellipse cx="114" cy="18" rx="8.5" ry="3.2" transform="rotate(-22 114 18)" fill="#849D8F" opacity="0.72" />
    {/* Right sage leaves */}
    <ellipse cx="206" cy="18" rx="8.5" ry="3.2" transform="rotate(22 206 18)" fill="#849D8F" opacity="0.72" />
    <ellipse cx="234" cy="26" rx="9" ry="3.4" transform="rotate(-15 234 26)" fill="#4A6B5D" opacity="0.65" />
    <ellipse cx="256" cy="19" rx="10" ry="3.6" transform="rotate(18 256 19)" fill="#6D8778" opacity="0.7" />
    {/* Left & right ivory magnolia buds */}
    <g transform="translate(106 22)">
      <circle r="7.2" fill="#EFE7D8" stroke="#C49A52" strokeOpacity="0.45" strokeWidth="0.8" />
      <circle r="4.2" fill="#FAF6EE" />
      <circle r="1.6" fill="#C49A52" opacity="0.75" />
    </g>
    <g transform="translate(214 22)">
      <circle r="7.2" fill="#EFE7D8" stroke="#C49A52" strokeOpacity="0.45" strokeWidth="0.8" />
      <circle r="4.2" fill="#FAF6EE" />
      <circle r="1.6" fill="#C49A52" opacity="0.75" />
    </g>
    {/* Central powdery blue hydrangea floret cluster */}
    <g transform="translate(160 22)">
      <circle cx="-6" cy="-4" r="6" fill="#7D9FBF" opacity="0.85" />
      <circle cx="6" cy="-4" r="6" fill="#5A7FA3" opacity="0.88" />
      <circle cx="-5" cy="5" r="5.6" fill="#5A7FA3" opacity="0.82" />
      <circle cx="5" cy="5" r="5.6" fill="#3D6282" opacity="0.82" />
      <circle cx="0" cy="0" r="6.2" fill="#9EB7CE" />
      <circle cx="0" cy="0" r="2.2" fill="#F4E3BC" />
    </g>
  </svg>
);

/**
 * Hero Architectural Frame: Classical Limestone Columns + Lush Watercolor Blue Rose &
 * Ivory Magnolia Arch + Classical Tiered Stone Garden Fountain & Cypress Mist at Bottom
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
          className="pointer-events-none mx-auto w-full object-cover mix-blend-multiply"
        />
        <div className="absolute inset-x-0 top-[14%] z-20 px-8 text-center">{children}</div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden pb-6 pt-28 sm:pt-32">
      {/* Left & Right Classical Fluted Limestone Columns */}
      <div
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(90deg, rgba(214,205,188,0.72) 0%, rgba(238,232,219,0.85) 38%, rgba(202,192,172,0.58) 72%, transparent 100%)',
          borderRight: '1px solid rgba(164, 150, 128, 0.28)',
        }}
        className="pointer-events-none absolute bottom-4 left-0 top-14 z-[1] w-9 sm:w-11"
      >
        <div className="h-full w-full opacity-35" style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent 0px, transparent 5px, rgba(112,102,86,0.3) 6px, transparent 7px)' }} />
      </div>
      <div
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(270deg, rgba(214,205,188,0.72) 0%, rgba(238,232,219,0.85) 38%, rgba(202,192,172,0.58) 72%, transparent 100%)',
          borderLeft: '1px solid rgba(164, 150, 128, 0.28)',
        }}
        className="pointer-events-none absolute bottom-4 right-0 top-14 z-[1] w-9 sm:w-11"
      >
        <div className="h-full w-full opacity-35" style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent 0px, transparent 5px, rgba(112,102,86,0.3) 6px, transparent 7px)' }} />
      </div>

      {/* Top Arch Canopy — Layered Watercolor Blue Roses, Ivory Magnolias & Eucalyptus */}
      <img
        src="/images/stickers/vn-navy-floral.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -left-8 -top-6 z-[4] w-[54%] max-w-[235px] -scale-x-100 rotate-[6deg] object-contain opacity-92 mix-blend-multiply"
      />
      <img
        src="/images/stickers/vn-navy-floral.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-6 z-[4] w-[54%] max-w-[235px] -rotate-[6deg] object-contain opacity-92 mix-blend-multiply"
      />
      <img
        src="/images/covers/floral-nordic-sage.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 -top-12 z-[3] w-[62%] max-w-[265px] -translate-x-1/2 rotate-[128deg] object-contain opacity-88 mix-blend-multiply"
      />

      {/* Side Climbing Floral Vines Hugging Bottom Pillars */}
      <img
        src="/images/covers/floral-nordic-sage.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-5 -left-9 z-[4] w-[48%] max-w-[205px] rotate-[10deg] object-contain opacity-90 mix-blend-multiply"
      />
      <img
        src="/images/stickers/vn-navy-floral.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-6 -right-10 z-[4] w-[48%] max-w-[205px] rotate-[168deg] object-contain opacity-88 mix-blend-multiply"
      />

      {/* Central Typography Slot */}
      <div className="relative z-10 px-10 text-center">{children}</div>

      {/* Bottom Classical Tiered Stone Garden Fountain & Cypress Mist Watercolor SVG */}
      <div className="relative z-[2] mx-auto mt-5 w-full max-w-[360px] px-4">
        <svg viewBox="0 0 380 210" fill="none" aria-hidden="true" className="h-auto w-full">
          <defs>
            <linearGradient id="chateau-sky-mist" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#F7F3EA" stopOpacity="0" />
              <stop offset="48%" stopColor="#DCE6EA" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#F7F3EA" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="chateau-stone" x1="20%" y1="0%" x2="80%" y2="100%">
              <stop offset="0%" stopColor="#EFE9DC" />
              <stop offset="52%" stopColor="#D8CEBA" />
              <stop offset="100%" stopColor="#B8AC96" />
            </linearGradient>
            <linearGradient id="chateau-water" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#A6C1D4" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#E6F1F7" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#7C9FB8" stopOpacity="0.45" />
            </linearGradient>
          </defs>

          {/* Soft misty garden horizon backdrop */}
          <ellipse cx="190" cy="140" rx="168" ry="62" fill="url(#chateau-sky-mist)" />

          {/* Distant Watercolor Cypress & Olive Silhouette Trees */}
          <path d="M52 152 C48 118, 54 88, 60 72 C66 88, 72 118, 68 152 Z" fill="#5D7466" opacity="0.55" />
          <path d="M78 152 C74 126, 79 102, 84 90 C89 102, 94 126, 90 152 Z" fill="#738C7D" opacity="0.48" />
          <ellipse cx="116" cy="134" rx="28" ry="20" fill="#829A8C" opacity="0.42" />
          <ellipse cx="266" cy="134" rx="30" ry="21" fill="#829A8C" opacity="0.42" />
          <path d="M292 152 C288 122, 294 94, 299 78 C304 94, 310 122, 306 152 Z" fill="#5D7466" opacity="0.52" />
          <path d="M318 152 C314 114, 320 82, 326 64 C332 82, 338 114, 334 152 Z" fill="#4A6B5D" opacity="0.58" />

          {/* Soft reflecting pool horizon */}
          <ellipse cx="190" cy="176" rx="135" ry="18" fill="url(#chateau-water)" opacity="0.72" />
          <ellipse cx="190" cy="180" rx="108" ry="11" stroke="#5A7FA3" strokeOpacity="0.28" strokeWidth="1" />

          {/* Classical Tiered Carved Stone Fountain */}
          {/* Base plinth */}
          <path d="M162 184 L168 164 L212 164 L218 184 Z" fill="url(#chateau-stone)" stroke="#9C8F78" strokeWidth="0.9" />
          <ellipse cx="190" cy="184" rx="32" ry="6" fill="#C9BEA8" stroke="#9C8F78" strokeWidth="0.8" />
          {/* Sculpted central baluster */}
          <path d="M178 164 C180 148, 174 136, 179 124 L201 124 C206 136, 200 148, 202 164 Z" fill="url(#chateau-stone)" stroke="#9C8F78" strokeWidth="0.9" />
          {/* Main scalloped lower basin */}
          <path d="M116 106 C118 128, 148 138, 190 138 C232 138, 262 128, 264 106 Z" fill="url(#chateau-stone)" stroke="#9C8F78" strokeWidth="1" />
          <ellipse cx="190" cy="106" rx="74" ry="11" fill="#F3EFE5" stroke="#A69A84" strokeWidth="1" />
          <ellipse cx="190" cy="106" rx="66" ry="8" fill="url(#chateau-water)" />
          {/* Upper pedestal & bowl */}
          <path d="M182 104 L184 74 L196 74 L198 104 Z" fill="url(#chateau-stone)" stroke="#9C8F78" strokeWidth="0.8" />
          <path d="M152 64 C154 78, 168 83, 190 83 C212 83, 226 78, 228 64 Z" fill="url(#chateau-stone)" stroke="#9C8F78" strokeWidth="0.9" />
          <ellipse cx="190" cy="64" rx="38" ry="6.5" fill="#F4F0E7" stroke="#A69A84" strokeWidth="0.9" />
          <ellipse cx="190" cy="64" rx="32" ry="4.5" fill="url(#chateau-water)" />
          {/* Finial spire */}
          <path d="M185 63 L188 44 C189 40, 191 40, 192 44 L195 63 Z" fill="url(#chateau-stone)" stroke="#9C8F78" strokeWidth="0.8" />
          <circle cx="190" cy="39" r="4" fill="#E3DAC8" stroke="#9C8F78" strokeWidth="0.8" />

          {/* Delicate sparkling watercolor water arcs */}
          <path d="M190 35 C180 24, 166 38, 160 62" stroke="#8FB4CF" strokeWidth="1.2" strokeLinecap="round" strokeDasharray="3 3" opacity="0.85" />
          <path d="M190 35 C200 24, 214 38, 220 62" stroke="#8FB4CF" strokeWidth="1.2" strokeLinecap="round" strokeDasharray="3 3" opacity="0.85" />
          <path d="M158 67 C146 76, 138 90, 136 105" stroke="#9EC0D9" strokeWidth="1.1" strokeLinecap="round" opacity="0.75" />
          <path d="M222 67 C234 76, 242 90, 244 105" stroke="#9EC0D9" strokeWidth="1.1" strokeLinecap="round" opacity="0.75" />
          <path d="M174 68 C168 80, 166 92, 166 105" stroke="#FFFFFF" strokeWidth="1" opacity="0.85" />
          <path d="M206 68 C212 80, 214 92, 214 105" stroke="#FFFFFF" strokeWidth="1" opacity="0.85" />
        </svg>
      </div>
    </div>
  );
};

/** Scalloped Wavy Sage-Teal Botanical Crest Frame (for Our Story — replaces Burgundy Calla Lilies) */
export const ChateauScallopedStoryFrame: React.FC<{
  storyFloralImg?: string;
  children: React.ReactNode;
}> = ({ storyFloralImg, children }) => (
  <div className="relative mx-auto my-2 max-w-[356px] px-7 py-14 text-center">
    {/* Double scalloped wavy sage-teal outline SVG */}
    <svg
      viewBox="0 0 340 460"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <path
        d="M170 12 C192 4, 212 22, 232 18 C254 14, 268 38, 286 44 C308 50, 310 78, 322 96 C334 114, 322 142, 328 164 C334 186, 322 212, 328 234 C334 256, 322 282, 328 304 C334 326, 320 352, 314 374 C308 396, 286 410, 268 424 C250 438, 222 432, 202 444 C182 456, 158 456, 138 444 C118 432, 90 438, 72 424 C54 410, 32 396, 26 374 C20 352, 6 326, 12 304 C18 282, 6 256, 12 234 C18 212, 6 186, 12 164 C18 142, 6 114, 18 96 C30 78, 32 50, 54 44 C72 38, 86 14, 108 18 C128 22, 148 4, 170 12 Z"
        fill="none"
        stroke="#4A6B5D"
        strokeWidth="1.5"
        opacity="0.72"
      />
      <path
        d="M170 20 C190 13, 208 29, 226 26 C246 22, 260 44, 277 50 C297 56, 299 82, 310 99 C321 116, 310 142, 316 164 C321 186, 310 212, 316 234 C321 256, 310 282, 316 304 C321 326, 308 349, 303 370 C297 390, 277 403, 260 416 C244 429, 218 423, 199 435 C181 446, 159 446, 141 435 C122 423, 96 429, 80 416 C63 403, 43 390, 37 370 C32 349, 19 326, 24 304 C30 282, 19 256, 24 234 C30 212, 19 186, 24 164 C30 142, 19 116, 30 99 C41 82, 43 56, 63 50 C80 44, 94 22, 114 26 C132 29, 150 13, 170 20 Z"
        fill="none"
        stroke="#C49A52"
        strokeWidth="0.75"
        opacity="0.58"
      />
    </svg>

    {/* Top-Right Watercolor Blue Rose & Eucalyptus Corner Spray */}
    <img
      src={storyFloralImg || '/images/stickers/vn-navy-floral.webp'}
      alt=""
      aria-hidden="true"
      className="pointer-events-none absolute -right-5 -top-4 z-10 w-32 rotate-[8deg] object-contain opacity-92 mix-blend-multiply"
    />
    {/* Bottom-Left Watercolor White Magnolia & Eucalyptus Corner Spray */}
    <img
      src={storyFloralImg || '/images/covers/floral-nordic-sage.webp'}
      alt=""
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-5 -left-6 z-10 w-32 rotate-[8deg] object-contain opacity-90 mix-blend-multiply"
    />

    <div className="relative z-20">{children}</div>
  </div>
);

/** Venue 2 Fine-Art Architectural Watercolor Vignette: Sunlit Vaulted Glass Conservatory */
export const ChateauConservatoryVenueSvg: React.FC = () => (
  <svg viewBox="0 0 360 220" fill="none" aria-hidden="true" className="mx-auto w-full max-w-[310px]">
    <defs>
      <linearGradient id="conv-arch-bg" x1="50%" y1="0%" x2="50%" y2="100%">
        <stop offset="0%" stopColor="#E6EDF1" />
        <stop offset="65%" stopColor="#F4EFE4" />
        <stop offset="100%" stopColor="#F7F3EA" />
      </linearGradient>
      <linearGradient id="conv-stone" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#EFE9DC" />
        <stop offset="100%" stopColor="#CFC4B0" />
      </linearGradient>
    </defs>
    {/* Organic watercolor vignette silhouette */}
    <path
      d="M42 184 C20 142, 26 76, 74 42 C116 14, 244 14, 286 42 C334 76, 340 142, 318 184 C272 204, 88 204, 42 184 Z"
      fill="url(#conv-arch-bg)"
    />
    {/* Vaulted limestone arches */}
    <path d="M58 178 V84 C58 46, 128 34, 180 34 C232 34, 302 46, 302 84 V178" stroke="#B7AB95" strokeWidth="5" fill="none" opacity="0.72" />
    <path d="M98 178 V96 C98 62, 138 50, 180 50 C222 50, 262 62, 262 96 V178" stroke="#C5B9A4" strokeWidth="3" fill="none" opacity="0.65" />
    {/* Arched conservatory glass muntins */}
    <path d="M180 36 V168 M136 48 V168 M224 48 V168 M96 92 H264 M102 124 H258" stroke="#5A7FA3" strokeOpacity="0.28" strokeWidth="1" />
    {/* Crystal chandelier */}
    <line x1="180" y1="36" x2="180" y2="66" stroke="#C49A52" strokeWidth="1.2" />
    <path d="M158 76 Q180 90 202 76" stroke="#C49A52" strokeWidth="1.3" fill="none" />
    <circle cx="164" cy="73" r="2.2" fill="#FFF7D6" stroke="#C49A52" strokeWidth="0.7" />
    <circle cx="180" cy="77" r="2.6" fill="#FFF7D6" stroke="#C49A52" strokeWidth="0.7" />
    <circle cx="196" cy="73" r="2.2" fill="#FFF7D6" stroke="#C49A52" strokeWidth="0.7" />
    {/* Left & right draped banquet tables */}
    <path d="M48 164 L134 150 L150 184 L48 188 Z" fill="#FCF9F2" stroke="#CFC4B0" strokeWidth="1" />
    <path d="M312 164 L226 150 L210 184 L312 188 Z" fill="#FCF9F2" stroke="#CFC4B0" strokeWidth="1" />
    {/* Blue hydrangea table centerpieces & gold taper candles */}
    {[88, 122, 238, 272].map((cx, i) => (
      <g key={i}>
        <ellipse cx={cx} cy={154} rx="12" ry="6.5" fill="#7D9FBF" opacity="0.82" />
        <ellipse cx={cx - 4} cy={152} rx="5" ry="4" fill="#FAF6EE" opacity="0.9" />
        <ellipse cx={cx + 5} cy={153} rx="6" ry="3.5" fill="#4A6B5D" opacity="0.65" />
        <line x1={cx} y1={148} x2={cx} y2={136} stroke="#C49A52" strokeWidth="1.1" />
        <circle cx={cx} cy={134} r="1.8" fill="#F4D284" />
      </g>
    ))}
    {/* Stone floor perspective lines */}
    <path d="M150 184 L168 152 M210 184 L192 152" stroke="#C7BBA6" strokeWidth="0.9" opacity="0.65" />
  </svg>
);

/** Venue 3 Fine-Art Architectural Watercolor Vignette: Twilight Lakeside Bridge & Reception Table */
export const ChateauLakesideVenueSvg: React.FC = () => (
  <svg viewBox="0 0 360 216" fill="none" aria-hidden="true" className="mx-auto w-full max-w-[310px]">
    <defs>
      <linearGradient id="lake-sky" x1="50%" y1="0%" x2="50%" y2="100%">
        <stop offset="0%" stopColor="#F5EFE3" />
        <stop offset="55%" stopColor="#E1EBF0" />
        <stop offset="100%" stopColor="#C4D6E1" />
      </linearGradient>
      <linearGradient id="lake-water" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#9AB6C9" stopOpacity="0.65" />
        <stop offset="65%" stopColor="#D6E4EC" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#F7F3EA" stopOpacity="0.96" />
      </linearGradient>
    </defs>
    {/* Soft organic watercolor horizon oval */}
    <ellipse cx="180" cy="112" rx="154" ry="84" fill="url(#lake-sky)" opacity="0.88" />
    {/* Tranquil lake surface */}
    <path d="M40 136 Q180 124 320 136 C322 174, 260 198, 180 198 C100 198, 38 174, 40 136 Z" fill="url(#lake-water)" />
    {/* Arched stone footbridge in distance */}
    <path d="M138 134 Q188 106 238 134 L238 142 Q188 122 138 142 Z" fill="#D8CEBA" stroke="#9C8F78" strokeWidth="0.9" />
    <path d="M158 136 Q188 118 218 136" stroke="#7E9689" strokeWidth="1" opacity="0.55" />
    {/* Left & right watercolor weeping willow & cypress foliage */}
    <ellipse cx="86" cy="96" rx="44" ry="34" fill="#688474" opacity="0.68" />
    <ellipse cx="114" cy="108" rx="28" ry="22" fill="#89A294" opacity="0.55" />
    <ellipse cx="272" cy="96" rx="46" ry="34" fill="#5B786A" opacity="0.64" />
    {/* Graceful willow fronds draping over water */}
    {[248, 262, 276, 290, 302].map((x, idx) => (
      <path
        key={idx}
        d={`M${x} 92 Q${x - 4} 118 ${x + 2} 142`}
        stroke="#4A6B5D"
        strokeOpacity="0.48"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    ))}
    {/* Foreground terrace table with crisp cream linen & slate-blue silk drape */}
    <path d="M72 150 L166 144 L172 184 L68 184 Z" fill="#FAF6EE" stroke="#CFC4B0" strokeWidth="1" />
    <path d="M74 150 L102 148 L96 184 L70 184 Z" fill="#5A7FA3" opacity="0.72" />
    {/* Blue hydrangea vase & warm lantern */}
    <ellipse cx="128" cy="138" rx="16" ry="9" fill="#5A7FA3" opacity="0.88" />
    <circle cx="122" cy="136" r="5" fill="#9EB7CE" />
    <circle cx="134" cy="137" r="4.5" fill="#FAF6EE" />
    <rect x="148" y="132" width="8" height="12" rx="2" fill="#FFF3CE" stroke="#C49A52" strokeWidth="0.9" />
    {/* Water ripples */}
    <path d="M188 160 H238 M204 170 H264 M172 178 H218" stroke="#FFFFFF" strokeOpacity="0.68" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

/**
 * Iconic Banquet Menu Centerpiece (Video 00:22-00:25 reimagined in Slate-Blue & Champagne):
 * Champagne drinks at top + Flowing S-curved Slate-Teal Silk Table Runner with central
 * Hydrangea/Magnolia floral arrangement + 4 watercolor porcelain plates & gold cutlery.
 */
export const ChateauBanquetShowcase: React.FC<{
  courses: {
    leftTop: { label: string; title: string; note: string };
    rightTop: { label: string; title: string; note: string };
    leftBottom: { label: string; title: string; note: string };
    rightBottom: { label: string; title: string; note: string };
  };
}> = ({ courses }) => {
  const renderPlateSvg = (dishTone: 'gold' | 'slate' | 'cream' | 'sage') => {
    const foodFill =
      dishTone === 'gold'
        ? '#DDA854'
        : dishTone === 'slate'
          ? '#8B5A48'
          : dishTone === 'cream'
            ? '#DFC59A'
            : '#D98B7C';
    return (
      <svg viewBox="0 0 132 108" fill="none" aria-hidden="true" className="mx-auto mt-2.5 w-[112px]">
        {/* Top gold cutlery knife */}
        <path d="M22 10 H102 C108 10 112 12 110 14 H22 Z" fill="#C49A52" opacity="0.82" />
        {/* Porcelain plate with delicate blue botanical rim */}
        <circle cx="66" cy="54" r="31" fill="#FAF8F3" stroke="#5A7FA3" strokeOpacity="0.45" strokeWidth="1.2" />
        <circle cx="66" cy="54" r="26" fill="none" stroke="#5A7FA3" strokeOpacity="0.28" strokeWidth="1" strokeDasharray="3 3" />
        <circle cx="66" cy="54" r="17" fill="#FFFFFF" stroke="#E4DDD0" strokeWidth="0.8" />
        {/* Watercolor gourmet dish */}
        <ellipse cx="66" cy="54" rx="12" ry="9" fill={foodFill} opacity="0.82" />
        <ellipse cx="63" cy="52" rx="6" ry="4" fill="#FFF7E6" opacity="0.55" />
        <circle cx="71" cy="56" r="2.2" fill="#4A6B5D" opacity="0.75" />
        {/* Bottom gold fork */}
        <path d="M26 92 H106 M26 89 H38 M26 95 H38" stroke="#C49A52" strokeWidth="1.4" strokeLinecap="round" opacity="0.82" />
        {/* Folded slate-teal linen napkin */}
        <rect x="44" y="99" width="44" height="7" rx="1.5" fill="#1A3D4C" opacity="0.88" />
      </svg>
    );
  };

  return (
    <div className="relative mx-auto mt-4 max-w-[380px]">
      {/* Top Watercolor Champagne & Botanical Drink Trio */}
      <svg viewBox="0 0 220 118" fill="none" aria-hidden="true" className="mx-auto w-[176px]">
        {/* Sparkling Rosé Champagne Bottle */}
        <path d="M56 106 V58 C56 48 62 42 63 34 V18 H73 V34 C74 42 80 48 80 58 V106 Z" fill="#E8C7BE" stroke="#B68E83" strokeWidth="1" />
        <rect x="61" y="64" width="14" height="22" rx="1" fill="#FAF6EE" stroke="#C49A52" strokeWidth="0.7" />
        <rect x="63" y="18" width="10" height="12" fill="#D4B066" />
        {/* White Wine Bottle */}
        <path d="M98 106 V52 C98 42 103 36 104 28 V12 H114 V28 C115 36 120 42 120 52 V106 Z" fill="#6F8A7B" stroke="#4A6B5D" strokeWidth="1" />
        <rect x="102" y="60" width="14" height="24" rx="1" fill="#FAF6EE" stroke="#C49A52" strokeWidth="0.7" />
        {/* Deep Slate Vintage Reserve Bottle */}
        <path d="M138 106 V54 C138 44 144 38 145 30 V15 H155 V30 C156 38 162 44 162 54 V106 Z" fill="#1F4252" stroke="#132B36" strokeWidth="1" />
        <rect x="143" y="62" width="14" height="22" rx="1" fill="#FAF6EE" stroke="#C49A52" strokeWidth="0.7" />
        {/* Delicate Crystal Stemware Glasses */}
        <path d="M78 72 H94 L91 88 C90 92 82 92 81 88 Z" fill="#F2D4CA" fillOpacity="0.75" stroke="#9C8F78" strokeWidth="0.9" />
        <path d="M86 91 V106 M79 106 H93" stroke="#9C8F78" strokeWidth="0.9" />
        <path d="M122 68 H138 L135 86 C134 90 126 90 125 86 Z" fill="#D5E3EC" fillOpacity="0.68" stroke="#9C8F78" strokeWidth="0.9" />
        <path d="M130 89 V106 M123 106 H137" stroke="#9C8F78" strokeWidth="0.9" />
        {/* Small hydrangea blooms at base */}
        <circle cx="96" cy="103" r="6" fill="#7D9FBF" opacity="0.88" />
        <circle cx="105" cy="105" r="5" fill="#FAF6EE" stroke="#D2C7B5" strokeWidth="0.7" />
        <circle cx="118" cy="103" r="6" fill="#5A7FA3" opacity="0.85" />
      </svg>

      {/* 3-Column Editorial Banquet Layout: Left Courses | Flowing Slate-Blue Silk Runner | Right Courses */}
      <div className="relative mt-2 grid grid-cols-[1fr_76px_1fr] items-start gap-1 px-1">
        {/* LEFT COLUMN */}
        <div className="space-y-8 pt-4 text-center">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#4A6B5D]">
              {courses.leftTop.label}
            </p>
            <p className="mt-1.5 text-[11.5px] font-medium leading-relaxed text-[#2C2A26]">
              {courses.leftTop.title}
            </p>
            <p className="mt-0.5 text-[10px] italic text-[#7B746A]">{courses.leftTop.note}</p>
            {renderPlateSvg('gold')}
          </div>
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#4A6B5D]">
              {courses.leftBottom.label}
            </p>
            <p className="mt-1.5 text-[11.5px] font-medium leading-relaxed text-[#2C2A26]">
              {courses.leftBottom.title}
            </p>
            <p className="mt-0.5 text-[10px] italic text-[#7B746A]">{courses.leftBottom.note}</p>
            {renderPlateSvg('cream')}
          </div>
        </div>

        {/* CENTER FLOWING SLATE-BLUE & SAGE SILK RUNNER + FLORAL CENTERPIECE */}
        <div className="relative flex h-full min-h-[430px] flex-col items-center justify-center">
          <svg
            viewBox="0 0 88 450"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="h-full w-[76px]"
          >
            <defs>
              <linearGradient id="chateau-silk-runner" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1D404F" />
                <stop offset="32%" stopColor="#5A7FA3" />
                <stop offset="56%" stopColor="#8AA9C4" />
                <stop offset="82%" stopColor="#3B6175" />
                <stop offset="100%" stopColor="#1A3D4C" />
              </linearGradient>
            </defs>
            {/* Graceful S-curved rippling silk fabric */}
            <path
              d="M44 6 C18 46, 72 86, 44 134 C16 182, 74 236, 44 294 C18 346, 68 394, 44 444"
              stroke="url(#chateau-silk-runner)"
              strokeWidth="26"
              strokeLinecap="round"
              fill="none"
              opacity="0.9"
            />
            <path
              d="M44 6 C22 46, 68 86, 44 134 C20 182, 70 236, 44 294 C22 346, 64 394, 44 444"
              stroke="#DCE9F2"
              strokeOpacity="0.45"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
            />
            {/* Brass candle holders tucked in the folds */}
            <circle cx="52" cy="108" r="8" fill="#C49A52" opacity="0.92" />
            <circle cx="52" cy="108" r="3.2" fill="#FFF7DC" />
            <circle cx="38" cy="348" r="8" fill="#C49A52" opacity="0.92" />
            <circle cx="38" cy="348" r="3.2" fill="#FFF7DC" />
          </svg>
          {/* Central Watercolor Hydrangea & Magnolia Table Centerpiece */}
          <img
            src="/images/stickers/vn-navy-floral.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 w-[96px] max-w-none -translate-x-1/2 -translate-y-1/2 object-contain drop-shadow-[0_6px_12px_rgba(26,61,76,0.2)]"
          />
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-8 pt-4 text-center">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#4A6B5D]">
              {courses.rightTop.label}
            </p>
            <p className="mt-1.5 text-[11.5px] font-medium leading-relaxed text-[#2C2A26]">
              {courses.rightTop.title}
            </p>
            <p className="mt-0.5 text-[10px] italic text-[#7B746A]">{courses.rightTop.note}</p>
            {renderPlateSvg('slate')}
          </div>
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#4A6B5D]">
              {courses.rightBottom.label}
            </p>
            <p className="mt-1.5 text-[11.5px] font-medium leading-relaxed text-[#2C2A26]">
              {courses.rightBottom.title}
            </p>
            <p className="mt-0.5 text-[10px] italic text-[#7B746A]">{courses.rightBottom.note}</p>
            {renderPlateSvg('sage')}
          </div>
        </div>
      </div>
    </div>
  );
};

/** Editorial Fashion Watercolor Ensemble of 6 Stylish Guests in Hydrangea Blue, Slate Navy, Sage & Champagne */
export const ChateauDressCodeEnsembleSvg: React.FC = () => (
  <svg viewBox="0 0 360 154" fill="none" aria-hidden="true" className="mx-auto w-full max-w-[330px]">
    {/* Soft ground shadow */}
    <ellipse cx="180" cy="144" rx="146" ry="6" fill="#2C2A26" opacity="0.09" />

    {/* 1. Gentleman — Deep Slate Navy Suit */}
    <g transform="translate(56 14)">
      <circle cx="18" cy="14" r="7.5" fill="#E8C9B5" />
      <path d="M11 12 C12 5, 24 5, 25 12 C22 9, 14 9, 11 12 Z" fill="#3B322C" />
      <path d="M7 27 C7 23, 29 23, 29 27 L31 72 H5 Z" fill="#1A3D4C" />
      <path d="M15 24 L18 42 L21 24 Z" fill="#FAF6EE" />
      <rect x="8" y="72" width="8.5" height="54" rx="2" fill="#14303D" />
      <rect x="19.5" y="72" width="8.5" height="54" rx="2" fill="#14303D" />
    </g>

    {/* 2. Lady — Powdery Hydrangea Blue Silk Gown */}
    <g transform="translate(102 18)">
      <circle cx="18" cy="14" r="7" fill="#EDD1BE" />
      <path d="M10 13 C10 5, 26 5, 26 14 C25 20, 11 20, 10 13 Z" fill="#4D3B30" />
      <path d="M12 24 H24 L27 46 L35 122 C24 126, 12 126, 1 122 L9 46 Z" fill="#5A7FA3" />
      <path d="M18 48 L22 123" stroke="#8FB2D1" strokeOpacity="0.55" strokeWidth="1.4" />
    </g>

    {/* 3. Gentleman — Sage Eucalyptus Suit */}
    <g transform="translate(148 13)">
      <circle cx="18" cy="14" r="7.5" fill="#E6C7B2" />
      <path d="M11 12 C12 5, 24 5, 25 12 Z" fill="#503E32" />
      <path d="M7 27 C7 23, 29 23, 29 27 L30 73 H6 Z" fill="#4A6B5D" />
      <path d="M15 24 L18 42 L21 24 Z" fill="#FAF6EE" />
      <rect x="8" y="73" width="8.5" height="55" rx="2" fill="#3D594D" />
      <rect x="19.5" y="73" width="8.5" height="55" rx="2" fill="#3D594D" />
    </g>

    {/* 4. Lady — Champagne Gold Satin Midi Dress */}
    <g transform="translate(194 18)">
      <circle cx="18" cy="14" r="7" fill="#F0D4C2" />
      <path d="M10 12 C11 4, 25 4, 26 13 C25 19, 11 19, 10 12 Z" fill="#6B4F3B" />
      <path d="M12 24 H24 L26 48 L33 116 C23 120, 13 120, 3 116 L10 48 Z" fill="#D4B377" />
      <path d="M10 49 H26" stroke="#9E7B3A" strokeWidth="1.2" opacity="0.65" />
    </g>

    {/* 5. Gentleman — Warm Charcoal Tuxedo */}
    <g transform="translate(238 14)">
      <circle cx="18" cy="14" r="7.5" fill="#E8C9B5" />
      <path d="M11 12 C12 5, 24 5, 25 12 Z" fill="#2A2623" />
      <path d="M7 27 C7 23, 29 23, 29 27 L31 72 H5 Z" fill="#37434B" />
      <path d="M15 24 L18 42 L21 24 Z" fill="#FAF6EE" />
      <rect x="8" y="72" width="8.5" height="54" rx="2" fill="#283138" />
      <rect x="19.5" y="72" width="8.5" height="54" rx="2" fill="#283138" />
    </g>

    {/* 6. Lady — Soft Ivory & Mist-Blue Floral Gown */}
    <g transform="translate(282 18)">
      <circle cx="18" cy="14" r="7" fill="#EDD1BE" />
      <path d="M10 13 C11 5, 25 5, 26 14 Z" fill="#3F3128" />
      <path d="M12 24 H24 L27 46 L34 122 C23 126, 13 126, 2 122 L9 46 Z" fill="#DCE5EC" stroke="#9EB7CE" strokeWidth="0.9" />
      <circle cx="15" cy="74" r="3" fill="#5A7FA3" opacity="0.45" />
      <circle cx="22" cy="96" r="3.4" fill="#5A7FA3" opacity="0.4" />
      <circle cx="14" cy="108" r="2.6" fill="#4A6B5D" opacity="0.4" />
    </g>
  </svg>
);

/** Watercolor Bouquet + Intertwined Gold Rings Cluster (for Q&A Header) */
export const ChateauBouquetRingsDecor: React.FC<{ customImg?: string }> = ({ customImg }) => {
  if (customImg) {
    return (
      <img
        src={customImg}
        alt=""
        aria-hidden="true"
        className="mx-auto w-[195px] object-contain mix-blend-multiply"
      />
    );
  }
  return (
    <div className="relative mx-auto flex h-[116px] w-[200px] items-center justify-center">
      <img
        src="/images/stickers/vn-navy-floral.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -left-2 top-0 w-[122px] -rotate-[18deg] object-contain opacity-92 mix-blend-multiply"
      />
      <img
        src="/images/covers/floral-nordic-sage.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -right-2 top-1 w-[118px] rotate-[16deg] object-contain opacity-92 mix-blend-multiply"
      />
      {/* Intertwined Antique-Gold Wedding Bands */}
      <svg viewBox="0 0 80 42" fill="none" aria-hidden="true" className="relative z-10 mt-10 w-16 drop-shadow-xs">
        <ellipse cx="30" cy="22" rx="16" ry="12" stroke="#C49A52" strokeWidth="2.8" />
        <ellipse cx="50" cy="22" rx="16" ry="12" stroke="#DFBD76" strokeWidth="2.8" />
        <ellipse cx="30" cy="22" rx="14.5" ry="10.5" stroke="#FFF6DE" strokeOpacity="0.6" strokeWidth="0.7" />
        <ellipse cx="50" cy="22" rx="14.5" ry="10.5" stroke="#FFF6DE" strokeOpacity="0.6" strokeWidth="0.7" />
      </svg>
    </div>
  );
};

/** Calligraphic Intertwined Couple Monogram with Botanical Stem (Hero & Footer Signature) */
export const ChateauMonogramCrest: React.FC<{
  groomInitial: string;
  brideInitial: string;
  size?: 'sm' | 'lg';
}> = ({ groomInitial, brideInitial, size = 'lg' }) => {
  const isLg = size === 'lg';
  return (
    <div
      className={`relative mx-auto inline-flex select-none items-center justify-center ${
        isLg ? 'h-[112px] w-[124px]' : 'h-[62px] w-[72px]'
      }`}
    >
      {/* Diagonal botanical eucalyptus & rosebud stem */}
      <svg
        viewBox="0 0 120 110"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <path
          d="M26 92 C48 70, 68 48, 92 22"
          stroke="#4A6B5D"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.75"
        />
        <ellipse cx="44" cy="76" rx="7" ry="2.8" transform="rotate(-38 44 76)" fill="#5A7FA3" opacity="0.62" />
        <ellipse cx="66" cy="54" rx="7" ry="2.8" transform="rotate(24 66 54)" fill="#4A6B5D" opacity="0.68" />
        <circle cx="94" cy="19" r="6" fill="#5A7FA3" opacity="0.88" />
        <circle cx="92.5" cy="18" r="2.8" fill="#FAF6EE" />
      </svg>
      <span
        style={{ fontFamily: '"Dancing Script", "Playfair Display", cursive' }}
        className={`relative z-10 -translate-x-2 -translate-y-2 font-normal text-[#1A3D4C] ${
          isLg ? 'text-[56px] leading-none' : 'text-[30px] leading-none'
        }`}
      >
        {groomInitial}
      </span>
      <span
        style={{ fontFamily: '"Dancing Script", "Playfair Display", cursive' }}
        className={`relative z-10 translate-x-1 translate-y-3 font-normal text-[#1A3D4C] ${
          isLg ? 'text-[56px] leading-none' : 'text-[30px] leading-none'
        }`}
      >
        {brideInitial}
      </span>
    </div>
  );
};

/** Full-Screen Deep Slate-Teal Botanical-Embossed Envelope Overlay (Phase 0 — 100% Pure GPU 60fps!) */
export const ChateauEmbossedEnvelopeOverlay: React.FC<{
  monogram: string;
  groomShort: string;
  brideShort: string;
  dateLabel: string;
  guestName?: string;
  phase: 'sealed' | 'opening' | 'open';
  reducedMotion: boolean;
  onOpen: () => void;
}> = ({ monogram, groomShort, brideShort, dateLabel, guestName, phase, reducedMotion, onOpen }) => {
  const isOpening = phase === 'opening';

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
      aria-label="Chạm phong bì xanh chàm dập nổi để mở thiệp cưới"
      style={{
        perspective: '1500px',
        pointerEvents: isOpening ? 'none' : 'auto',
        opacity: isOpening ? 0 : 1,
        transition: reducedMotion
          ? 'opacity 240ms ease-out'
          : 'opacity 520ms cubic-bezier(0.22, 1, 0.36, 1) 720ms',
        willChange: 'opacity',
      }}
      className="absolute inset-0 z-50 cursor-pointer overflow-hidden select-none"
    >
      {/* Envelope Main Body (Deep Slate-Teal #1E3B47 with subtle blind-debossed Magnolia wallpaper) */}
      <div
        style={{
          backgroundColor: '#1E3B47',
          backgroundImage:
            'radial-gradient(circle at 50% 28%, rgba(90,127,163,0.22) 0%, rgba(18,40,50,0.92) 78%)',
        }}
        className="relative h-full w-full overflow-hidden"
      >
        {/* Blind-Debossed Botanical Magnolia & Hydrangea Relief Pattern */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
        >
          <defs>
            <pattern id="chateau-emboss-pattern" width="140" height="140" patternUnits="userSpaceOnUse">
              <circle cx="38" cy="40" r="18" stroke="#A7C4D6" strokeWidth="1" fill="none" />
              <circle cx="38" cy="40" r="10" stroke="#A7C4D6" strokeWidth="0.7" fill="none" />
              <path d="M38 22 C44 10, 56 12, 54 24 M20 40 C8 34, 10 22, 22 24" stroke="#A7C4D6" strokeWidth="0.8" fill="none" />
              <circle cx="106" cy="102" r="22" stroke="#A7C4D6" strokeWidth="1" fill="none" />
              <circle cx="106" cy="102" r="12" stroke="#A7C4D6" strokeWidth="0.7" fill="none" />
              <path d="M84 102 C74 96, 76 82, 88 86 M106 80 C112 68, 124 72, 120 84" stroke="#A7C4D6" strokeWidth="0.8" fill="none" />
              <path d="M12 118 Q40 94 64 114 M76 26 Q104 42 130 22" stroke="#A7C4D6" strokeWidth="0.75" fill="none" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#chateau-emboss-pattern)" />
        </svg>

        {/* Warm Cream Inner Card Edge Peeking at V-Notch (just like Video 00:01!) */}
        <div
          aria-hidden="true"
          style={{
            transform: isOpening ? 'translate3d(0, -18px, 0) scale(1.03)' : 'translate3d(0, 0, 0)',
            opacity: isOpening ? 1 : 0,
            transition: 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1) 140ms, opacity 280ms ease 120ms',
            willChange: 'transform, opacity',
          }}
          className="pointer-events-none absolute left-1/2 top-[34%] z-10 h-16 w-16 -translate-x-1/2 rounded-full bg-[#F7F3EA] shadow-[0_8px_22px_rgba(0,0,0,0.28)]"
        />

        {/* Lower Envelope Pocket Crease Shadows */}
        <svg
          viewBox="0 0 430 844"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        >
          <path d="M0 105 L215 362 L430 105" stroke="rgba(8,20,26,0.48)" strokeWidth="4" fill="none" />
          <path d="M0 108 L215 365 L430 108" stroke="rgba(224,200,152,0.18)" strokeWidth="1" fill="none" />
        </svg>

        {/* TOP TRIANGULAR V-FLAP (3D Hinge Lift Upward on Open!) */}
        <div
          style={{
            transformOrigin: 'center top',
            transform:
              isOpening && !reducedMotion
                ? 'rotateX(170deg) translate3d(0, -10px, 0)'
                : 'rotateX(0deg) translate3d(0, 0, 0)',
            transition: reducedMotion
              ? 'none'
              : 'transform 780ms cubic-bezier(0.22, 1, 0.36, 1)',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            willChange: 'transform',
          }}
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[44%]"
        >
          <div
            style={{
              background:
                'linear-gradient(178deg, #274C5B 0%, #1F3E4B 64%, #18323D 100%)',
              clipPath: 'polygon(0 0, 100% 0, 50% 98%)',
              boxShadow: 'inset 0 -16px 32px rgba(8,20,26,0.34)',
            }}
            className="h-full w-full"
          >
            {/* Subtle embossed pattern mirrored on top flap */}
            <svg aria-hidden="true" className="h-full w-full opacity-[0.16]">
              <rect width="100%" height="100%" fill="url(#chateau-emboss-pattern)" />
            </svg>
          </div>
        </div>

        {/* ANTIQUE CHAMPAGNE-GOLD WAX SEAL AT V-APEX (Lifts with Flap!) */}
        <div
          style={{
            transform:
              isOpening && !reducedMotion
                ? 'translate3d(-50%, -135px, 0) scale(0.92)'
                : 'translate3d(-50%, -50%, 0) scale(1)',
            opacity: isOpening ? 0 : 1,
            transition: reducedMotion
              ? 'opacity 200ms ease'
              : 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms ease 260ms',
            willChange: 'transform, opacity',
          }}
          className="pointer-events-none absolute left-1/2 top-[43%] z-30"
        >
          <ChateauWaxSeal monogram={monogram} size={86} />
        </div>

        {/* Subtle Bottom Invitation Cue (keeps the clean minimalist embossed look) */}
        <div
          style={{
            opacity: isOpening ? 0 : 1,
            transition: 'opacity 320ms ease',
          }}
          className="pointer-events-none absolute inset-x-0 bottom-11 z-20 flex flex-col items-center px-6 text-center"
        >
          {guestName && (
            <p className="mb-2.5 rounded-full border border-[#DFC083]/35 bg-[#122731]/55 px-3.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-[#F1DBA8]">
              Kính mời: {guestName}
            </p>
          )}
          <p
            style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
            className="text-[22px] font-medium tracking-[0.16em] text-[#F5EDE0]/92 uppercase"
          >
            {groomShort} &amp; {brideShort}
          </p>
          <p className="mt-1 text-[10px] tracking-[0.26em] text-[#C8D9E2]/78 uppercase">
            {dateLabel}
          </p>
          <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#DFC083]/45 bg-[#122832]/55 px-5 py-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#F4DDA8]">
            Chạm dấu sáp để mở thiệp
          </span>
        </div>
      </div>
    </div>
  );
};
