import React from 'react';

/**
 * Photorealistic matte pearl-ivory wax seal embossed with a delicate botanical olive leaf sprig.
 */
export const PearlWaxSeal: React.FC<{ className?: string }> = ({ className = 'h-14 w-14' }) => (
  <svg
    viewBox="0 0 96 96"
    fill="none"
    aria-hidden="true"
    className={`drop-shadow-[0_6px_12px_rgba(36,32,28,0.22)] ${className}`}
  >
    <defs>
      <radialGradient id="pearlWaxOuter" cx="34%" cy="28%" r="72%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="48%" stopColor="#F1ECE4" />
        <stop offset="85%" stopColor="#DDD5C9" />
        <stop offset="100%" stopColor="#C8BEB0" />
      </radialGradient>
      <radialGradient id="pearlWaxInner" cx="62%" cy="66%" r="65%">
        <stop offset="0%" stopColor="#F8F5F0" />
        <stop offset="68%" stopColor="#E6E0D6" />
        <stop offset="100%" stopColor="#CFC7BA" />
      </radialGradient>
    </defs>
    {/* Organic hand-pressed outer wax edge */}
    <path
      d="M48 5 C65 4, 82 14, 88 30 C94 46, 91 66, 79 79 C67 91, 46 93, 29 88 C13 82, 5 65, 6 47 C7 28, 17 12, 33 7 C38 5.5, 43 5, 48 5 Z"
      fill="url(#pearlWaxOuter)"
    />
    {/* Raised inner rim */}
    <circle cx="48" cy="48" r="33" fill="url(#pearlWaxInner)" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.5" />
    <circle cx="48" cy="48" r="29" fill="none" stroke="#B9B0A2" strokeOpacity="0.45" strokeWidth="1" />
    {/* Embossed botanical olive leaf relief */}
    <g stroke="#B8AFA1" strokeLinecap="round" strokeLinejoin="round">
      <path d="M48 67 C47 54, 48 40, 50 28" strokeWidth="1.6" />
      <path d="M48 58 C41 55, 36 50, 35 44 C41 44, 46 49, 48 55" fill="#F9F6F1" strokeWidth="1.2" />
      <path d="M48 54 C55 51, 60 46, 62 40 C56 41, 51 45, 48 51" fill="#F9F6F1" strokeWidth="1.2" />
      <path d="M48 45 C42 42, 38 37, 37 32 C43 32, 46 37, 48 42" fill="#F9F6F1" strokeWidth="1.2" />
      <path d="M49 42 C55 39, 59 35, 61 30 C55 30, 51 34, 49 39" fill="#F9F6F1" strokeWidth="1.2" />
      <path d="M50 32 C47 26, 48 22, 51 20 C53 23, 53 28, 50 32" fill="#F9F6F1" strokeWidth="1.1" />
    </g>
  </svg>
);

/**
 * Brass grommet eyelet + champagne-gold silk tassel hanging cleanly below oval flat-lay cards.
 */
export const GoldSilkTassel: React.FC<{ className?: string }> = ({ className = 'h-16 w-6' }) => (
  <svg
    viewBox="0 0 36 96"
    fill="none"
    aria-hidden="true"
    className={`drop-shadow-[0_6px_10px_rgba(48,40,26,0.22)] ${className}`}
  >
    <defs>
      <linearGradient id="goldTasselBody" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#D7BE82" />
        <stop offset="48%" stopColor="#AE9255" />
        <stop offset="100%" stopColor="#7C6432" />
      </linearGradient>
    </defs>
    {/* Brass grommet ring */}
    <circle cx="18" cy="8" r="5.2" stroke="#8C7340" strokeWidth="2.2" fill="#FAF8F4" />
    {/* Twisted hanging cord */}
    <path d="M16 12 L18 32 M20 12 L18 32" stroke="#9A8048" strokeWidth="1.4" strokeLinecap="round" />
    {/* Silk knot collar */}
    <rect x="13.5" y="30" width="9" height="5" rx="2.2" fill="#8C7340" />
    {/* Flowing multi-strand silk skirt */}
    <path d="M14 35 L9.5 89 C14 92, 22 92, 26.5 89 L22 35 Z" fill="url(#goldTasselBody)" />
    <path d="M16 36 L13.5 89 M18 36 L18 90 M20 36 L22.5 89" stroke="#E7D39F" strokeOpacity="0.48" strokeWidth="0.9" />
  </svg>
);

/**
 * Flowing curling pearl-ivory silk satin ribbon divider accented with delicate white blossoms.
 */
export const IvorySilkRibbonDivider: React.FC<{ className?: string; flip?: boolean }> = ({
  className = 'w-56',
  flip = false,
}) => (
  <svg
    viewBox="0 0 320 96"
    fill="none"
    aria-hidden="true"
    className={`drop-shadow-[0_10px_16px_rgba(44,38,32,0.14)] ${flip ? '-scale-x-100' : ''} ${className}`}
  >
    <defs>
      <linearGradient id="ivoryRibbonMain" x1="0%" y1="0%" x2="100%" y2="30%">
        <stop offset="0%" stopColor="#EDE8DF" />
        <stop offset="28%" stopColor="#FFFFFF" />
        <stop offset="56%" stopColor="#E6DFD3" />
        <stop offset="82%" stopColor="#FCFBF8" />
        <stop offset="100%" stopColor="#DDD5C7" />
      </linearGradient>
      <linearGradient id="ivoryRibbonFold" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#D7CFC2" />
        <stop offset="100%" stopColor="#F5F1EA" />
      </linearGradient>
    </defs>
    {/* Back fold shadow loop */}
    <path
      d="M22 68 C58 84, 98 30, 146 46 C192 62, 224 14, 294 34 L288 48 C226 32, 194 78, 142 62 C96 48, 64 96, 16 80 Z"
      fill="url(#ivoryRibbonFold)"
      opacity="0.82"
    />
    {/* Front luminous satin ribbon wave */}
    <path
      d="M14 58 C62 88, 108 18, 164 48 C216 76, 250 16, 304 26 L296 42 C248 34, 214 92, 158 62 C108 36, 66 96, 10 72 Z"
      fill="url(#ivoryRibbonMain)"
    />
    {/* Tiny white jasmine blossom tucked on ribbon */}
    <g transform="translate(178 34)">
      <ellipse cx="-14" cy="4" rx="8" ry="3.2" transform="rotate(-18 -14 4)" fill="#9EB28E" />
      <ellipse cx="16" cy="-2" rx="7" ry="2.8" transform="rotate(24 16 -2)" fill="#AEC19F" />
      <circle cx="0" cy="-6" r="6" fill="#FFFFFF" stroke="#ECE6DC" strokeWidth="0.8" />
      <circle cx="6" cy="0" r="6" fill="#FAF8F4" stroke="#ECE6DC" strokeWidth="0.8" />
      <circle cx="-6" cy="1" r="6" fill="#FFFFFF" stroke="#ECE6DC" strokeWidth="0.8" />
      <circle cx="2" cy="6" r="5.5" fill="#F6F2EB" stroke="#ECE6DC" strokeWidth="0.8" />
      <circle cx="0" cy="0.5" r="2.6" fill="#DFC378" />
    </g>
  </svg>
);

/**
 * Overhead flat-lay classic ivory vintage bridal car decorated with white calla lilies & cream satin bow.
 * Glides across the opening envelope stage just like the luxury flat-lay video!
 */
export const VintageWeddingCarOverhead: React.FC<{ className?: string }> = ({
  className = 'w-52',
}) => (
  <svg
    viewBox="0 0 240 380"
    fill="none"
    aria-hidden="true"
    className={`drop-shadow-[0_24px_34px_rgba(36,30,24,0.34)] ${className}`}
  >
    <defs>
      <linearGradient id="carBodyIvory" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#DBD5CA" />
        <stop offset="18%" stopColor="#F8F5EF" />
        <stop offset="50%" stopColor="#FFFFFF" />
        <stop offset="82%" stopColor="#F4EFE6" />
        <stop offset="100%" stopColor="#CFC8BC" />
      </linearGradient>
      <linearGradient id="carRoof" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="52%" stopColor="#F5F1E9" />
        <stop offset="100%" stopColor="#E1DBD0" />
      </linearGradient>
      <linearGradient id="carGlass" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3B3A35" />
        <stop offset="55%" stopColor="#59574E" />
        <stop offset="100%" stopColor="#262521" />
      </linearGradient>
      <linearGradient id="chromeBumper" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#9B958C" />
        <stop offset="25%" stopColor="#F4F2EE" />
        <stop offset="50%" stopColor="#C3BDB4" />
        <stop offset="78%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#8F8980" />
      </linearGradient>
      <linearGradient id="creamBow" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FAF3DF" />
        <stop offset="55%" stopColor="#E6D4AA" />
        <stop offset="100%" stopColor="#C6B180" />
      </linearGradient>
    </defs>

    {/* Side Mirrors with Tiny White Ribbons */}
    <ellipse cx="32" cy="146" rx="9" ry="5" fill="#EDE7DC" stroke="#BEB6A8" strokeWidth="1.2" />
    <ellipse cx="208" cy="146" rx="9" ry="5" fill="#EDE7DC" stroke="#BEB6A8" strokeWidth="1.2" />

    {/* Classic Sculpted Vintage Car Silhouette */}
    <path
      d="M120 14 C156 14, 186 24, 198 52 C206 74, 207 136, 206 202 C208 262, 208 308, 194 334 C180 352, 154 358, 120 358 C86 358, 60 352, 46 334 C32 308, 32 262, 34 202 C33 136, 34 74, 42 52 C54 24, 84 14, 120 14 Z"
      fill="url(#carBodyIvory)"
      stroke="#C6BEB1"
      strokeWidth="1.6"
    />

    {/* Front Hood Contour Lines */}
    <path d="M74 34 C72 68, 72 92, 76 112" stroke="#D5CEC2" strokeWidth="1.2" />
    <path d="M166 34 C168 68, 168 92, 164 112" stroke="#D5CEC2" strokeWidth="1.2" />
    <path d="M120 18 V106" stroke="#DDD6CA" strokeWidth="1.1" />

    {/* Front Windshield */}
    <path
      d="M62 114 C82 102, 158 102, 178 114 L170 142 C152 135, 88 135, 70 142 Z"
      fill="url(#carGlass)"
      stroke="#CFC9BE"
      strokeWidth="2.4"
    />

    {/* Smooth Cream Cabin Roof */}
    <rect x="64" y="138" width="112" height="96" rx="34" fill="url(#carRoof)" stroke="#D8D1C4" strokeWidth="1.4" />

    {/* Rear Window */}
    <rect x="68" y="218" width="104" height="36" rx="14" fill="url(#carGlass)" stroke="#CCC5B8" strokeWidth="2.4" />

    {/* Vintage Ruby Tail-lights */}
    <ellipse cx="52" cy="316" rx="6" ry="15" fill="#7D232A" stroke="#D6CFC4" strokeWidth="1.8" />
    <ellipse cx="188" cy="316" rx="6" ry="15" fill="#7D232A" stroke="#D6CFC4" strokeWidth="1.8" />

    {/* Polished Chrome Rear Bumper */}
    <path
      d="M42 338 C64 358, 176 358, 198 338 C202 334, 204 342, 196 348 C174 366, 66 366, 44 348 C36 342, 38 334, 42 338 Z"
      fill="url(#chromeBumper)"
      stroke="#A8A196"
      strokeWidth="1"
    />

    {/* Rear Trunk White Calla Lily & Sage Greenery Floral Garland */}
    <g>
      {/* Sage Foliage Sprigs */}
      <ellipse cx="72" cy="284" rx="18" ry="7" transform="rotate(-24 72 284)" fill="#8FA37E" />
      <ellipse cx="168" cy="284" rx="18" ry="7" transform="rotate(24 168 284)" fill="#8FA37E" />
      <ellipse cx="90" cy="272" rx="15" ry="6" transform="rotate(-40 90 272)" fill="#A5B795" />
      <ellipse cx="150" cy="272" rx="15" ry="6" transform="rotate(40 150 272)" fill="#A5B795" />
      <ellipse cx="64" cy="302" rx="14" ry="5.5" transform="rotate(14 64 302)" fill="#7A8F6B" />
      <ellipse cx="176" cy="302" rx="14" ry="5.5" transform="rotate(-14 176 302)" fill="#7A8F6B" />
      {/* White Calla Lilies & Roses */}
      {[
        { cx: 78, cy: 290, r: 13 },
        { cx: 98, cy: 280, r: 14 },
        { cx: 120, cy: 278, r: 15 },
        { cx: 142, cy: 280, r: 14 },
        { cx: 162, cy: 290, r: 13 },
      ].map((f, i) => (
        <g key={i}>
          <circle cx={f.cx} cy={f.cy} r={f.r} fill="#FFFFFF" stroke="#E5DEC9" strokeWidth="1.2" />
          <circle cx={f.cx} cy={f.cy - 1} r={f.r * 0.56} fill="#FAF6EB" />
          <circle cx={f.cx} cy={f.cy} r={2.8} fill="#DFC378" />
        </g>
      ))}
    </g>

    {/* Large Flowing Champagne-Ivory Satin Bow on Rear Trunk */}
    <g>
      <path d="M120 308 C98 286, 74 298, 86 320 C94 332, 110 324, 120 314 Z" fill="url(#creamBow)" stroke="#C2AE80" strokeWidth="1.1" />
      <path d="M120 308 C142 286, 166 298, 154 320 C146 332, 130 324, 120 314 Z" fill="url(#creamBow)" stroke="#C2AE80" strokeWidth="1.1" />
      {/* Trailing satin ribbon tails */}
      <path d="M114 316 C106 338, 98 358, 88 374 L104 374 C110 356, 115 338, 119 320 Z" fill="url(#creamBow)" />
      <path d="M126 316 C134 338, 142 358, 154 374 L138 374 C131 356, 126 338, 121 320 Z" fill="url(#creamBow)" />
      <circle cx="120" cy="312" r="8" fill="#F2E4C2" stroke="#C2AE80" strokeWidth="1.2" />
    </g>
  </svg>
);
