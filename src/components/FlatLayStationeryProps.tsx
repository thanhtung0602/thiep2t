import React, { useId } from 'react';

/**
 * Photorealistic matte pearl-ivory wax seal embossed with a delicate botanical olive leaf sprig.
 * Uses React.useId() so multiple seals on the same canvas never collide in SVG <defs> IDs.
 */
export const PearlWaxSeal: React.FC<{ className?: string }> = ({ className = 'h-14 w-14' }) => {
  const uid = useId().replace(/:/g, '');
  const outerId = `pearlWaxOuter-${uid}`;
  const innerId = `pearlWaxInner-${uid}`;
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      className={`drop-shadow-[0_6px_12px_rgba(36,32,28,0.22)] ${className}`}
    >
      <defs>
        <radialGradient id={outerId} cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="48%" stopColor="#F1ECE4" />
          <stop offset="85%" stopColor="#DDD5C9" />
          <stop offset="100%" stopColor="#C8BEB0" />
        </radialGradient>
        <radialGradient id={innerId} cx="62%" cy="66%" r="65%">
          <stop offset="0%" stopColor="#F8F5F0" />
          <stop offset="68%" stopColor="#E6E0D6" />
          <stop offset="100%" stopColor="#CFC7BA" />
        </radialGradient>
      </defs>
      {/* Organic hand-pressed outer wax edge */}
      <path
        d="M48 5 C65 4, 82 14, 88 30 C94 46, 91 66, 79 79 C67 91, 46 93, 29 88 C13 82, 5 65, 6 47 C7 28, 17 12, 33 7 C38 5.5, 43 5, 48 5 Z"
        fill={`url(#${outerId})`}
      />
      {/* Raised inner rim */}
      <circle
        cx="48"
        cy="48"
        r="33"
        fill={`url(#${innerId})`}
        stroke="#FFFFFF"
        strokeOpacity="0.72"
        strokeWidth="1.6"
      />
      <circle cx="48" cy="48" r="28.5" fill="none" stroke="#B9B0A2" strokeOpacity="0.48" strokeWidth="1" />
      {/* Embossed botanical olive leaf relief */}
      <g stroke="#B3A99A" strokeLinecap="round" strokeLinejoin="round">
        <path d="M48 67 C47 54, 48 40, 50 28" strokeWidth="1.6" />
        <path d="M48 58 C41 55, 36 50, 35 44 C41 44, 46 49, 48 55" fill="#F9F6F1" strokeWidth="1.15" />
        <path d="M48 54 C55 51, 60 46, 62 40 C56 41, 51 45, 48 51" fill="#F9F6F1" strokeWidth="1.15" />
        <path d="M48 45 C42 42, 38 37, 37 32 C43 32, 46 37, 48 42" fill="#F9F6F1" strokeWidth="1.15" />
        <path d="M49 42 C55 39, 59 35, 61 30 C55 30, 51 34, 49 39" fill="#F9F6F1" strokeWidth="1.15" />
        <path d="M50 32 C47 26, 48 22, 51 20 C53 23, 53 28, 50 32" fill="#F9F6F1" strokeWidth="1.1" />
      </g>
    </svg>
  );
};

/**
 * Brass grommet eyelet + champagne-gold silk tassel hanging cleanly below oval flat-lay cards.
 */
export const GoldSilkTassel: React.FC<{ className?: string }> = ({ className = 'h-16 w-6' }) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `goldTasselBody-${uid}`;
  return (
    <svg
      viewBox="0 0 36 106"
      fill="none"
      aria-hidden="true"
      className={`drop-shadow-[0_6px_10px_rgba(48,40,26,0.22)] ${className}`}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D8BF84" />
          <stop offset="48%" stopColor="#A98C4E" />
          <stop offset="100%" stopColor="#775E2D" />
        </linearGradient>
      </defs>
      {/* Brass grommet ring */}
      <circle cx="18" cy="8" r="5.2" stroke="#7A6232" strokeWidth="2.2" fill="#FAF8F4" />
      <circle cx="18" cy="8" r="3.4" stroke="#C5A96A" strokeWidth="0.7" fill="none" />
      {/* Twisted hanging cord */}
      <path d="M16.2 12.2 L18 33 M19.8 12.2 L18 33" stroke="#927842" strokeWidth="1.35" strokeLinecap="round" />
      {/* Silk knot collar */}
      <rect x="13.5" y="31" width="9" height="5.5" rx="2.2" fill="#8A703B" />
      <line x1="14" y1="33.8" x2="22" y2="33.8" stroke="#D8BF84" strokeWidth="0.8" strokeOpacity="0.65" />
      {/* Flowing multi-strand silk skirt */}
      <path d="M14 36.5 L8.8 98 C13.5 101.5, 22.5 101.5, 27.2 98 L22 36.5 Z" fill={`url(#${gradId})`} />
      <path
        d="M15.4 37.5 L12.2 98 M17.2 37.5 L16 99 M19 37.5 L20 99 M20.8 37.5 L23.8 98"
        stroke="#E9D7A6"
        strokeOpacity="0.48"
        strokeWidth="0.85"
      />
    </svg>
  );
};

/**
 * Luxury multi-layered 5-petal ivory jasmine / freesia blossom sprig with luminous silk-petal
 * gradients, champagne-gold stamen anthers, velvet olive buds & realistic flat-lay cast shadow.
 */
export const WhiteJasmineSprig: React.FC<{ className?: string; flip?: boolean }> = ({
  className = 'w-14',
  flip = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const petalGrad = `jasPetal-${uid}`;
  const leafGrad = `jasLeaf-${uid}`;
  const centerGrad = `jasCenter-${uid}`;
  return (
    <svg
      viewBox="0 0 100 72"
      fill="none"
      aria-hidden="true"
      className={`drop-shadow-[0_6px_10px_rgba(36,30,22,0.18)] ${flip ? '-scale-x-100' : ''} ${className}`}
    >
      <defs>
        <radialGradient id={petalGrad} cx="38%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="58%" stopColor="#FAF7F0" />
          <stop offset="88%" stopColor="#EEE8DC" />
          <stop offset="100%" stopColor="#E1D8C8" />
        </radialGradient>
        <linearGradient id={leafGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9CAE8A" />
          <stop offset="55%" stopColor="#7A8D69" />
          <stop offset="100%" stopColor="#5D6F4E" />
        </linearGradient>
        <radialGradient id={centerGrad} cx="42%" cy="38%" r="65%">
          <stop offset="0%" stopColor="#FFF5CE" />
          <stop offset="55%" stopColor="#E3C476" />
          <stop offset="100%" stopColor="#B89342" />
        </radialGradient>
      </defs>

      {/* Arching olive-sage botanical stems & veined leaves */}
      <path d="M12 54 C30 44, 48 36, 76 20" stroke="#7E916D" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M29 45 C22 36, 16 32, 8 30" stroke="#8A9C78" strokeWidth="1.25" strokeLinecap="round" />
      <path d="M60 28 C66 20, 72 14, 80 12" stroke="#8A9C78" strokeWidth="1.15" strokeLinecap="round" />

      <ellipse cx="22" cy="53" rx="10.5" ry="3.8" transform="rotate(-18 22 53)" fill={`url(#${leafGrad})`} />
      <ellipse cx="68" cy="20" rx="9.5" ry="3.4" transform="rotate(-24 68 20)" fill={`url(#${leafGrad})`} />
      <ellipse cx="44" cy="48" rx="8.5" ry="3" transform="rotate(24 44 48)" fill={`url(#${leafGrad})`} opacity="0.88" />

      {/* Creamy ivory closed buds */}
      <path d="M77 18 C82 12, 89 10, 92 14 C88 20, 81 22, 77 18 Z" fill={`url(#${petalGrad})`} stroke="#DDD5C6" strokeWidth="0.7" />
      <path d="M10 31 C6 26, 9 21, 14 23 C18 26, 16 31, 10 31 Z" fill={`url(#${petalGrad})`} stroke="#DDD5C6" strokeWidth="0.7" />

      {/* Secondary smaller 5-petal blossom */}
      <g transform="translate(29 38) scale(0.76)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <path
            key={`s-${deg}`}
            d="M0 -1 C-5 -6, -7 -14, 0 -17 C7 -14, 5 -6, 0 -1 Z"
            transform={`rotate(${deg})`}
            fill={`url(#${petalGrad})`}
            stroke="#E3DCCE"
            strokeWidth="0.65"
          />
        ))}
        <circle cx="0" cy="0" r="3.8" fill={`url(#${centerGrad})`} />
        <circle cx="-1.8" cy="-1.6" r="0.9" fill="#FFFDF4" />
        <circle cx="1.9" cy="-1.1" r="0.85" fill="#FFFDF4" />
        <circle cx="0.2" cy="1.8" r="0.85" fill="#FFFDF4" />
      </g>

      {/* Primary sculptural 5-petal ivory blossom */}
      <g transform="translate(55 34)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <path
            key={`p-${deg}`}
            d="M0 -1 C-6 -7, -8.5 -16, 0 -19.5 C8.5 -16, 6 -7, 0 -1 Z"
            transform={`rotate(${deg})`}
            fill={`url(#${petalGrad})`}
            stroke="#E0D8C8"
            strokeWidth="0.7"
          />
        ))}
        {/* Golden stamen crown */}
        <circle cx="0" cy="0" r="4.3" fill={`url(#${centerGrad})`} />
        <circle cx="-2.2" cy="-2" r="1.05" fill="#FFFDF5" />
        <circle cx="2.3" cy="-1.5" r="0.95" fill="#FFFDF5" />
        <circle cx="1.4" cy="2.1" r="0.95" fill="#FFFDF5" />
        <circle cx="-1.8" cy="1.8" r="0.9" fill="#FFFDF5" />
      </g>
    </svg>
  );
};

/**
 * Watercolor white-blossom & olive-leaf envelope liner pattern (matches Frames 4, 5 & 7).
 */
export const FloralEnvelopeLinerPattern: React.FC<{ className?: string }> = ({
  className = 'h-full w-full',
}) => (
  <svg viewBox="0 0 360 220" fill="none" aria-hidden="true" className={className} preserveAspectRatio="xMidYMid slice">
    <rect width="360" height="220" fill="#F5F3EC" />
    {/* Soft olive leaf watercolor sprays */}
    <g opacity="0.88">
      {/* Top center arch branches */}
      <path d="M180 112 C154 88, 128 72, 92 78" stroke="#9EB084" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M180 112 C206 88, 232 72, 268 78" stroke="#9EB084" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M180 110 C172 72, 166 42, 168 18" stroke="#9EB084" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M182 110 C196 74, 212 46, 230 28" stroke="#A7B88E" strokeWidth="1.3" strokeLinecap="round" />
      {/* Lower side sprays */}
      <path d="M110 170 C84 156, 62 146, 38 150" stroke="#A4B58C" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M250 170 C276 156, 298 146, 322 150" stroke="#A4B58C" strokeWidth="1.3" strokeLinecap="round" />

      {/* Watercolor olive leaves */}
      {[
        { x: 162, y: 42, rx: 14, ry: 4.5, r: -68, c: '#B0C196' },
        { x: 184, y: 36, rx: 14, ry: 4.5, r: 58, c: '#A3B489' },
        { x: 138, y: 74, rx: 15, ry: 4.8, r: -30, c: '#AEBF93' },
        { x: 222, y: 74, rx: 15, ry: 4.8, r: 30, c: '#AEBF93' },
        { x: 112, y: 88, rx: 14, ry: 4.4, r: -14, c: '#BCCBA3' },
        { x: 248, y: 88, rx: 14, ry: 4.4, r: 14, c: '#BCCBA3' },
        { x: 132, y: 118, rx: 15, ry: 4.8, r: 22, c: '#9FB185' },
        { x: 228, y: 118, rx: 15, ry: 4.8, r: -22, c: '#9FB185' },
        { x: 82, y: 148, rx: 13, ry: 4.2, r: -28, c: '#B6C59E' },
        { x: 278, y: 148, rx: 13, ry: 4.2, r: 28, c: '#B6C59E' },
        { x: 64, y: 168, rx: 12, ry: 3.8, r: 16, c: '#A9B990' },
        { x: 296, y: 168, rx: 12, ry: 3.8, r: -16, c: '#A9B990' },
        { x: 150, y: 156, rx: 14, ry: 4.5, r: -40, c: '#B4C39C' },
        { x: 210, y: 156, rx: 14, ry: 4.5, r: 40, c: '#B4C39C' },
      ].map((leaf, i) => (
        <ellipse
          key={i}
          cx={leaf.x}
          cy={leaf.y}
          rx={leaf.rx}
          ry={leaf.ry}
          transform={`rotate(${leaf.r} ${leaf.x} ${leaf.y})`}
          fill={leaf.c}
          opacity="0.72"
        />
      ))}

      {/* Clusters of delicate white watercolor blossoms */}
      {[
        { x: 180, y: 92, s: 1.08 },
        { x: 156, y: 102, s: 0.92 },
        { x: 204, y: 102, s: 0.92 },
        { x: 178, y: 66, s: 0.8 },
        { x: 134, y: 92, s: 0.72 },
        { x: 226, y: 92, s: 0.72 },
        { x: 180, y: 126, s: 0.82 },
        { x: 96, y: 156, s: 0.68 },
        { x: 264, y: 156, s: 0.68 },
      ].map((fl, i) => (
        <g key={`bl-${i}`} transform={`translate(${fl.x} ${fl.y}) scale(${fl.s})`}>
          <circle cx="0" cy="-7" r="6.8" fill="#FFFFFF" fillOpacity="0.92" />
          <circle cx="6.8" cy="-2" r="6.8" fill="#FAF8F2" fillOpacity="0.92" />
          <circle cx="4.2" cy="6" r="6.8" fill="#FFFFFF" fillOpacity="0.92" />
          <circle cx="-4.2" cy="6" r="6.8" fill="#F8F5EC" fillOpacity="0.92" />
          <circle cx="-6.8" cy="-2" r="6.8" fill="#FFFFFF" fillOpacity="0.92" />
          <circle cx="0" cy="0" r="3" fill="#DEC57C" fillOpacity="0.88" />
        </g>
      ))}
    </g>
  </svg>
);

/**
 * Flowing curling pearl-ivory silk satin ribbon divider (horizontal S-wave).
 */
export const IvorySilkRibbonDivider: React.FC<{
  className?: string;
  flip?: boolean;
  withBlossom?: boolean;
}> = ({ className = 'w-56', flip = false, withBlossom = true }) => {
  const uid = useId().replace(/:/g, '');
  const mainId = `ivoryRibbonMain-${uid}`;
  const foldId = `ivoryRibbonFold-${uid}`;
  return (
    <svg
      viewBox="0 0 320 104"
      fill="none"
      aria-hidden="true"
      className={`drop-shadow-[0_10px_14px_rgba(44,38,32,0.16)] ${flip ? '-scale-x-100' : ''} ${className}`}
    >
      <defs>
        <linearGradient id={mainId} x1="0%" y1="0%" x2="100%" y2="30%">
          <stop offset="0%" stopColor="#E6E0D5" />
          <stop offset="22%" stopColor="#FFFFFF" />
          <stop offset="48%" stopColor="#DFD8CA" />
          <stop offset="74%" stopColor="#FDFCF8" />
          <stop offset="100%" stopColor="#D6CEBF" />
        </linearGradient>
        <linearGradient id={foldId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#CCC3B4" />
          <stop offset="100%" stopColor="#F3EFE8" />
        </linearGradient>
      </defs>
      {/* Back fold shadow loop */}
      <path
        d="M20 72 C58 88, 98 30, 148 48 C194 64, 226 16, 298 36 L292 52 C228 34, 196 82, 144 64 C96 50, 64 100, 14 84 Z"
        fill={`url(#${foldId})`}
        opacity="0.88"
      />
      {/* Front luminous satin ribbon wave */}
      <path
        d="M12 60 C62 92, 108 18, 166 50 C218 78, 252 16, 308 26 L300 44 C250 36, 216 96, 160 64 C108 38, 66 100, 8 74 Z"
        fill={`url(#${mainId})`}
      />
      {/* Subtle silk sheen highlight */}
      <path
        d="M18 65 C64 90, 110 26, 164 55 C216 82, 252 24, 302 33"
        stroke="#FFFFFF"
        strokeOpacity="0.6"
        strokeWidth="1.4"
      />
      {withBlossom && (
        <g transform="translate(152 24) scale(0.72)">
          <ellipse cx="-14" cy="14" rx="9" ry="3.4" transform="rotate(-18 -14 14)" fill="#9BB08A" />
          <ellipse cx="18" cy="8" rx="8" ry="3" transform="rotate(24 18 8)" fill="#ADC09E" />
          <circle cx="0" cy="4" r="7" fill="#FFFFFF" stroke="#ECE6DC" strokeWidth="0.8" />
          <circle cx="7" cy="10" r="7" fill="#FAF8F4" stroke="#ECE6DC" strokeWidth="0.8" />
          <circle cx="-7" cy="11" r="7" fill="#FFFFFF" stroke="#ECE6DC" strokeWidth="0.8" />
          <circle cx="2" cy="17" r="6.5" fill="#F6F2EB" stroke="#ECE6DC" strokeWidth="0.8" />
          <circle cx="0" cy="10.5" r="3" fill="#DFC378" />
        </g>
      )}
    </svg>
  );
};

/**
 * Vertical curling ivory silk satin ribbon (left column beside Venue Oval & Gifts Card, Frame 12).
 */
export const IvorySilkRibbonVertical: React.FC<{ className?: string }> = ({
  className = 'w-28',
}) => {
  const uid = useId().replace(/:/g, '');
  const mainId = `ivoryVMain-${uid}`;
  const foldId = `ivoryVFold-${uid}`;
  return (
    <svg
      viewBox="0 0 132 280"
      fill="none"
      aria-hidden="true"
      className={`drop-shadow-[0_10px_14px_rgba(44,38,32,0.16)] ${className}`}
    >
      <defs>
        <linearGradient id={mainId} x1="0%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#ECE6DC" />
          <stop offset="28%" stopColor="#FFFFFF" />
          <stop offset="56%" stopColor="#DDD5C8" />
          <stop offset="82%" stopColor="#FAF8F3" />
          <stop offset="100%" stopColor="#D4CBBB" />
        </linearGradient>
        <linearGradient id={foldId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#CFC6B7" />
          <stop offset="100%" stopColor="#F2EDE5" />
        </linearGradient>
      </defs>
      {/* Back ribbon curl */}
      <path
        d="M28 12 C62 42, 10 92, 46 134 C82 174, 24 216, 114 252 L100 264 C16 228, 66 180, 32 140 C-4 98, 46 48, 16 22 Z"
        fill={`url(#${foldId})`}
        opacity="0.86"
      />
      {/* Front luminous satin twist */}
      <path
        d="M18 16 C72 48, 4 102, 54 148 C96 186, 42 222, 120 250 L108 266 C30 236, 80 192, 38 154 C-8 110, 56 56, 8 28 Z"
        fill={`url(#${mainId})`}
      />
      <path
        d="M16 22 C64 52, 8 106, 48 150 C88 188, 40 226, 114 256"
        stroke="#FFFFFF"
        strokeOpacity="0.62"
        strokeWidth="1.4"
      />
    </svg>
  );
};

/**
 * Overhead flat-lay classic ivory vintage bridal car decorated with white calla lilies,
 * side-mirror rose corsages, chrome bumperettes, ruby tail-lights & flowing cream satin bow (Frame 5).
 */
export const VintageWeddingCarOverhead: React.FC<{ className?: string }> = ({
  className = 'w-60',
}) => {
  const uid = useId().replace(/:/g, '');
  const bodyId = `carBodyIvory-${uid}`;
  const roofId = `carRoof-${uid}`;
  const glassId = `carGlass-${uid}`;
  const chromeId = `chromeBumper-${uid}`;
  const bowId = `creamBow-${uid}`;

  return (
    <svg
      viewBox="0 0 260 400"
      fill="none"
      aria-hidden="true"
      className={`drop-shadow-[0_28px_36px_rgba(32,26,20,0.34)] ${className}`}
    >
      <defs>
        <linearGradient id={bodyId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#D6CFC4" />
          <stop offset="16%" stopColor="#F5F1E9" />
          <stop offset="48%" stopColor="#FFFFFF" />
          <stop offset="84%" stopColor="#EFEAE0" />
          <stop offset="100%" stopColor="#C9C1B4" />
        </linearGradient>
        <linearGradient id={roofId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="52%" stopColor="#F4F0E7" />
          <stop offset="100%" stopColor="#DDD7CB" />
        </linearGradient>
        <linearGradient id={glassId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#32312C" />
          <stop offset="55%" stopColor="#4F4D44" />
          <stop offset="100%" stopColor="#23221E" />
        </linearGradient>
        <linearGradient id={chromeId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#948E85" />
          <stop offset="25%" stopColor="#F6F4F0" />
          <stop offset="50%" stopColor="#BDB7AE" />
          <stop offset="78%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#888279" />
        </linearGradient>
        <linearGradient id={bowId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FAF3E0" />
          <stop offset="50%" stopColor="#E6D5AE" />
          <stop offset="100%" stopColor="#C4B082" />
        </linearGradient>
      </defs>

      {/* Sculpted Classic 1950s Rolls/Bentley Silhouette (with flared front fenders like Frame 5) */}
      <path
        d="M130 16 C158 16, 178 24, 190 36 C198 28, 212 32, 216 56 C220 82, 222 142, 220 208 C222 268, 222 314, 208 340 C194 358, 166 364, 130 364 C94 364, 66 358, 52 340 C38 314, 38 268, 40 208 C38 142, 40 82, 44 56 C48 32, 62 28, 70 36 C82 24, 102 16, 130 16 Z"
        fill={`url(#${bodyId})`}
        stroke="#C2B9AC"
        strokeWidth="1.6"
      />

      {/* Sculpted Hood & Fender Lines */}
      <path d="M74 36 C72 72, 72 96, 76 118" stroke="#CFC7BA" strokeWidth="1.3" />
      <path d="M186 36 C188 72, 188 96, 184 118" stroke="#CFC7BA" strokeWidth="1.3" />
      <path d="M130 18 V112" stroke="#D5CEC2" strokeWidth="1.2" />

      {/* Front Curved Windshield */}
      <path
        d="M68 118 C92 106, 168 106, 192 118 L184 146 C164 138, 96 138, 76 146 Z"
        fill={`url(#${glassId})`}
        stroke="#CBC4B9"
        strokeWidth="2.4"
      />

      {/* Smooth Cream Cabin Roof */}
      <rect x="70" y="142" width="120" height="98" rx="34" fill={`url(#${roofId})`} stroke="#D5CEC1" strokeWidth="1.4" />

      {/* Side Windows */}
      <path d="M58 142 C52 170, 52 210, 58 238 L68 230 C64 205, 64 174, 68 150 Z" fill={`url(#${glassId})`} stroke="#CCC5B9" strokeWidth="1.4" />
      <path d="M202 142 C208 170, 208 210, 202 238 L192 230 C196 205, 196 174, 192 150 Z" fill={`url(#${glassId})`} stroke="#CCC5B9" strokeWidth="1.4" />

      {/* Side-Mirror White Rose Corsages (exact Frame 5 detail!) */}
      <g transform="translate(50 164)">
        <ellipse cx="-6" cy="4" rx="10" ry="4" transform="rotate(-24 -6 4)" fill="#8FA27E" />
        <ellipse cx="4" cy="-6" rx="9" ry="3.5" transform="rotate(32 4 -6)" fill="#A1B490" />
        <circle cx="-1" cy="0" r="6.5" fill="#FFFFFF" stroke="#E5DEC9" strokeWidth="1" />
        <circle cx="5" cy="5" r="5" fill="#FAF7F0" stroke="#E5DEC9" strokeWidth="0.9" />
      </g>
      <g transform="translate(210 164)">
        <ellipse cx="6" cy="4" rx="10" ry="4" transform="rotate(24 6 4)" fill="#8FA27E" />
        <ellipse cx="-4" cy="-6" rx="9" ry="3.5" transform="rotate(-32 -4 -6)" fill="#A1B490" />
        <circle cx="1" cy="0" r="6.5" fill="#FFFFFF" stroke="#E5DEC9" strokeWidth="1" />
        <circle cx="-5" cy="5" r="5" fill="#FAF7F0" stroke="#E5DEC9" strokeWidth="0.9" />
      </g>

      {/* Rear Window */}
      <rect x="74" y="220" width="112" height="38" rx="14" fill={`url(#${glassId})`} stroke="#C9C2B6" strokeWidth="2.6" />

      {/* Vintage Ruby Tail-lights */}
      <ellipse cx="56" cy="322" rx="6.5" ry="17" fill="#771F26" stroke="#D5CEC2" strokeWidth="2" />
      <ellipse cx="204" cy="322" rx="6.5" ry="17" fill="#771F26" stroke="#D5CEC2" strokeWidth="2" />

      {/* Polished Chrome Rear Bumper + Vertical Bumperettes */}
      <path
        d="M44 344 C68 366, 192 366, 216 344 C220 340, 222 349, 214 355 C190 374, 70 374, 46 355 C38 349, 40 340, 44 344 Z"
        fill={`url(#${chromeId})`}
        stroke="#A49D92"
        strokeWidth="1.1"
      />
      <rect x="76" y="346" width="10" height="24" rx="4.5" fill={`url(#${chromeId})`} stroke="#9C958B" strokeWidth="1" />
      <rect x="174" y="346" width="10" height="24" rx="4.5" fill={`url(#${chromeId})`} stroke="#9C958B" strokeWidth="1" />

      {/* Lush Rear Trunk White Calla Lily, White Rose & Baby's Breath Floral Garland */}
      <g>
        {/* Sage Foliage Base */}
        <ellipse cx="68" cy="292" rx="22" ry="8" transform="rotate(-24 68 292)" fill="#8CA07B" />
        <ellipse cx="192" cy="292" rx="22" ry="8" transform="rotate(24 192 292)" fill="#8CA07B" />
        <ellipse cx="90" cy="276" rx="18" ry="6.5" transform="rotate(-42 90 276)" fill="#A4B794" />
        <ellipse cx="170" cy="276" rx="18" ry="6.5" transform="rotate(42 170 276)" fill="#A4B794" />
        <ellipse cx="62" cy="312" rx="16" ry="6" transform="rotate(14 62 312)" fill="#788E68" />
        <ellipse cx="198" cy="312" rx="16" ry="6" transform="rotate(-14 198 312)" fill="#788E68" />
        {/* Sculpted White Calla Lily Trumpets */}
        {[
          { x: 74, y: 292, r: -34 },
          { x: 98, y: 280, r: -18 },
          { x: 130, y: 274, r: 0 },
          { x: 162, y: 280, r: 18 },
          { x: 186, y: 292, r: 34 },
        ].map((c, idx) => (
          <g key={`calla-${idx}`} transform={`translate(${c.x} ${c.y}) rotate(${c.r})`}>
            <path
              d="M0 -18 C12 -18, 16 -2, 8 10 C4 16, -4 16, -8 10 C-16 -2, -12 -18, 0 -18 Z"
              fill="#FFFFFF"
              stroke="#E3DCCB"
              strokeWidth="1.1"
            />
            <path d="M0 -10 C4 -6, 4 4, 0 8 C-4 4, -4 -6, 0 -10 Z" fill="#F2E6BE" />
          </g>
        ))}
        {/* Creamy White Roses & Baby's Breath Dots */}
        {[
          { cx: 88, cy: 304, r: 11 },
          { cx: 114, cy: 294, r: 12 },
          { cx: 146, cy: 294, r: 12 },
          { cx: 172, cy: 304, r: 11 },
        ].map((f, i) => (
          <g key={`rose-${i}`}>
            <circle cx={f.cx} cy={f.cy} r={f.r} fill="#FFFFFF" stroke="#E5DEC9" strokeWidth="1.1" />
            <circle cx={f.cx} cy={f.cy - 1} r={f.r * 0.54} fill="#FAF5E8" />
            <circle cx={f.cx} cy={f.cy} r="2.4" fill="#DFC378" />
          </g>
        ))}
      </g>

      {/* Big Pleated Cream Satin Bow & Long Trailing Ribbon Tails */}
      <g>
        <path
          d="M130 314 C104 288, 76 300, 90 326 C100 340, 118 332, 130 320 Z"
          fill={`url(#${bowId})`}
          stroke="#C2AE80"
          strokeWidth="1.1"
        />
        <path
          d="M130 314 C156 288, 184 300, 170 326 C160 340, 142 332, 130 320 Z"
          fill={`url(#${bowId})`}
          stroke="#C2AE80"
          strokeWidth="1.1"
        />
        {/* Trailing satin ribbon tails fluttering past bumper */}
        <path
          d="M123 322 C114 348, 104 372, 92 394 L110 392 C117 370, 123 348, 128 326 Z"
          fill={`url(#${bowId})`}
        />
        <path
          d="M137 322 C146 348, 156 372, 170 394 L152 392 C144 370, 137 348, 132 326 Z"
          fill={`url(#${bowId})`}
        />
        <circle cx="130" cy="318" r="8.5" fill="#F4E7C8" stroke="#C2AE80" strokeWidth="1.2" />
      </g>
    </svg>
  );
};
