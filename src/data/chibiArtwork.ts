function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export const CHIBI_GROOM_AVATAR = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
  <defs>
    <linearGradient id="bgG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#DBEAFE"/>
      <stop offset="100%" stop-color="#FEF3C7"/>
    </linearGradient>
  </defs>
  <rect width="240" height="240" rx="120" fill="url(#bgG)"/>
  <circle cx="42" cy="48" r="6" fill="#F472B6" opacity="0.6"/>
  <circle cx="196" cy="60" r="8" fill="#FBBF24" opacity="0.6"/>
  <!-- Shoulders / Tuxedo -->
  <path d="M52 240 C55 186 84 168 120 168 C156 168 185 186 188 240 Z" fill="#1F2937"/>
  <path d="M98 168 L120 205 L142 168 Z" fill="#FFFFFF"/>
  <!-- Cute Bowtie -->
  <path d="M104 176 L120 184 L104 192 Z M136 176 L120 184 L136 192 Z" fill="#F43F5E"/>
  <circle cx="120" cy="184" r="4" fill="#FB7185"/>
  <!-- Neck -->
  <rect x="108" y="150" width="24" height="24" rx="10" fill="#FFE0C8"/>
  <!-- Ears -->
  <circle cx="64" cy="116" r="13" fill="#FFE0C8"/>
  <circle cx="176" cy="116" r="13" fill="#FFE0C8"/>
  <!-- Chibi Head -->
  <ellipse cx="120" cy="112" rx="56" ry="52" fill="#FFE8D6"/>
  <!-- Hair -->
  <path d="M62 110 C60 58 95 42 124 44 C158 46 182 70 178 112 C172 90 154 78 136 86 C125 68 102 70 90 88 C78 82 68 92 62 110 Z" fill="#2D232E"/>
  <path d="M108 45 C115 32 132 34 128 47" stroke="#2D232E" stroke-width="5" stroke-linecap="round" fill="none"/>
  <!-- Sparkling Chibi Eyes -->
  <ellipse cx="96" cy="114" rx="9" ry="12" fill="#1F1F2E"/>
  <ellipse cx="144" cy="114" rx="9" ry="12" fill="#1F1F2E"/>
  <circle cx="93" cy="109" r="3.5" fill="#FFFFFF"/>
  <circle cx="141" cy="109" r="3.5" fill="#FFFFFF"/>
  <circle cx="99" cy="119" r="2" fill="#FFFFFF" opacity="0.8"/>
  <circle cx="147" cy="119" r="2" fill="#FFFFFF" opacity="0.8"/>
  <!-- Rosy Cheeks -->
  <ellipse cx="82" cy="128" rx="9" ry="5" fill="#FDA4AF" opacity="0.75"/>
  <ellipse cx="158" cy="128" rx="9" ry="5" fill="#FDA4AF" opacity="0.75"/>
  <!-- Happy Smile -->
  <path d="M111 130 Q120 140 129 130" stroke="#9A3412" stroke-width="3" stroke-linecap="round" fill="none"/>
</svg>
`);

export const CHIBI_BRIDE_AVATAR = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
  <defs>
    <linearGradient id="bgB" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FCE7F3"/>
      <stop offset="100%" stop-color="#EDE9FE"/>
    </linearGradient>
  </defs>
  <rect width="240" height="240" rx="120" fill="url(#bgB)"/>
  <!-- Veil Back -->
  <path d="M52 108 C38 158 46 218 68 240 L172 240 C194 218 202 158 188 108 Z" fill="#FFFFFF" opacity="0.82"/>
  <!-- Hair Back -->
  <path d="M58 108 C54 170 68 212 90 220 L150 220 C172 212 186 170 182 108 Z" fill="#4A2C2A"/>
  <!-- Wedding Gown -->
  <path d="M58 240 C64 188 92 170 120 170 C148 170 176 188 182 240 Z" fill="#FFFFFF"/>
  <path d="M90 176 Q120 198 150 176" stroke="#F472B6" stroke-width="3" fill="none"/>
  <rect x="108" y="150" width="24" height="24" rx="10" fill="#FFE8D6"/>
  <!-- Ears & Head -->
  <circle cx="65" cy="116" r="12" fill="#FFE8D6"/>
  <circle cx="175" cy="116" r="12" fill="#FFE8D6"/>
  <ellipse cx="120" cy="114" rx="54" ry="50" fill="#FFEFE4"/>
  <!-- Hair Front Bangs -->
  <path d="M64 112 C64 60 95 44 120 44 C145 44 176 60 176 112 C164 88 144 82 128 92 C122 80 112 80 105 94 C88 82 72 90 64 112 Z" fill="#5C3A38"/>
  <!-- Flower Crown -->
  <circle cx="92" cy="52" r="9" fill="#FB7185"/>
  <circle cx="120" cy="46" r="11" fill="#F43F5E"/>
  <circle cx="148" cy="52" r="9" fill="#FBBF24"/>
  <circle cx="120" cy="46" r="4" fill="#FEF3C7"/>
  <!-- Sparkling Anime Eyes -->
  <ellipse cx="97" cy="116" rx="9" ry="12" fill="#2D1B2E"/>
  <ellipse cx="143" cy="116" rx="9" ry="12" fill="#2D1B2E"/>
  <circle cx="94" cy="111" r="3.5" fill="#FFFFFF"/>
  <circle cx="140" cy="111" r="3.5" fill="#FFFFFF"/>
  <circle cx="100" cy="121" r="2" fill="#F9A8D4"/>
  <circle cx="146" cy="121" r="2" fill="#F9A8D4"/>
  <!-- Blush & Smile -->
  <ellipse cx="83" cy="130" rx="9" ry="5" fill="#F472B6" opacity="0.65"/>
  <ellipse cx="157" cy="130" rx="9" ry="5" fill="#F472B6" opacity="0.65"/>
  <path d="M112 132 Q120 140 128 132" stroke="#BE185D" stroke-width="2.8" stroke-linecap="round" fill="none"/>
</svg>
`);

export const CHIBI_AODAI_GROOM = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
  <rect width="240" height="240" rx="120" fill="#FEF2F2"/>
  <circle cx="120" cy="120" r="102" fill="#FEE2E2"/>
  <!-- Ao Dai Do -->
  <path d="M52 240 C58 184 86 168 120 168 C154 168 182 184 188 240 Z" fill="#B91C1C"/>
  <circle cx="120" cy="202" r="16" fill="none" stroke="#FBBF24" stroke-width="2.5"/>
  <rect x="108" y="150" width="24" height="22" rx="10" fill="#FFE4CC"/>
  <ellipse cx="120" cy="116" rx="52" ry="48" fill="#FFEADF"/>
  <!-- Khan Dong -->
  <rect x="64" y="64" width="112" height="26" rx="12" fill="#991B1B"/>
  <path d="M74 77 L166 77" stroke="#FBBF24" stroke-width="3" stroke-dasharray="6 4"/>
  <!-- Hair under Khan Dong -->
  <path d="M68 92 C78 86 96 90 120 90 C144 90 162 86 172 92 L172 106 C150 96 90 96 68 106 Z" fill="#1F2937"/>
  <!-- Eyes & Blush -->
  <ellipse cx="98" cy="120" rx="8" ry="10" fill="#1F1F2E"/>
  <ellipse cx="142" cy="120" rx="8" ry="10" fill="#1F1F2E"/>
  <circle cx="95" cy="116" r="3" fill="#FFF"/>
  <circle cx="139" cy="116" r="3" fill="#FFF"/>
  <ellipse cx="83" cy="132" rx="8" ry="4.5" fill="#FB7185" opacity="0.7"/>
  <ellipse cx="157" cy="132" rx="8" ry="4.5" fill="#FB7185" opacity="0.7"/>
  <path d="M112 135 Q120 143 128 135" stroke="#991B1B" stroke-width="2.8" stroke-linecap="round" fill="none"/>
</svg>
`);

export const CHIBI_AODAI_BRIDE = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
  <rect width="240" height="240" rx="120" fill="#FFF1F2"/>
  <circle cx="120" cy="120" r="102" fill="#FFE4E6"/>
  <!-- Ao Dai Co Dau -->
  <path d="M56 240 C64 186 92 170 120 170 C148 170 176 186 184 240 Z" fill="#E11D48"/>
  <circle cx="120" cy="204" r="14" fill="none" stroke="#FDE047" stroke-width="2.5"/>
  <rect x="108" y="150" width="24" height="22" rx="10" fill="#FFE8D6"/>
  <!-- Khan Dong Vang Do -->
  <ellipse cx="120" cy="54" rx="56" ry="20" fill="#BE123C"/>
  <ellipse cx="120" cy="54" rx="46" ry="13" fill="none" stroke="#FACC15" stroke-width="2.5"/>
  <!-- Hair & Head -->
  <path d="M64 108 C60 155 72 190 88 205 L152 205 C168 190 180 155 176 108 Z" fill="#291D1B"/>
  <ellipse cx="120" cy="116" rx="52" ry="48" fill="#FFEFE4"/>
  <path d="M68 106 C74 72 166 72 172 106 C154 88 134 86 120 94 C106 86 86 88 68 106 Z" fill="#291D1B"/>
  <!-- Eyes & Smile -->
  <ellipse cx="98" cy="118" rx="8.5" ry="11" fill="#2D1B2E"/>
  <ellipse cx="142" cy="118" rx="8.5" ry="11" fill="#2D1B2E"/>
  <circle cx="95" cy="114" r="3.2" fill="#FFF"/>
  <circle cx="139" cy="114" r="3.2" fill="#FFF"/>
  <ellipse cx="82" cy="131" rx="8.5" ry="4.5" fill="#F43F5E" opacity="0.65"/>
  <ellipse cx="158" cy="131" rx="8.5" ry="4.5" fill="#F43F5E" opacity="0.65"/>
  <path d="M113 134 Q120 141 127 134" stroke="#BE123C" stroke-width="2.6" stroke-linecap="round" fill="none"/>
</svg>
`);

export const CHIBI_COUPLE_HERO = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
  <defs>
    <linearGradient id="skyC" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FFFBEB"/>
      <stop offset="55%" stop-color="#FCE7F3"/>
      <stop offset="100%" stop-color="#DBEAFE"/>
    </linearGradient>
  </defs>
  <rect width="800" height="600" fill="url(#skyC)"/>
  <!-- Fluffy Clouds -->
  <g fill="#FFFFFF" opacity="0.9">
    <circle cx="150" cy="130" r="46"/><circle cx="200" cy="120" r="56"/><circle cx="255" cy="135" r="40"/>
    <circle cx="540" cy="115" r="42"/><circle cx="595" cy="105" r="52"/><circle cx="645" cy="122" r="38"/>
  </g>
  <!-- Floating Pastel Hearts -->
  <path d="M400 135 C382 108 338 112 338 148 C338 182 400 218 400 218 C400 218 462 182 462 148 C462 112 418 108 400 135 Z" fill="#FB7185" opacity="0.85"/>
  <circle cx="265" cy="240" r="10" fill="#FBBF24" opacity="0.7"/>
  <circle cx="545" cy="235" r="12" fill="#A78BFA" opacity="0.6"/>
  <!-- Meadow Grass -->
  <ellipse cx="400" cy="585" rx="460" ry="120" fill="#D1FAE5"/>
  <!-- Chibi Groom (Left) -->
  <g transform="translate(215, 225)">
    <path d="M48 275 C52 200 84 180 120 180 C156 180 188 200 192 275 Z" fill="#1E293B"/>
    <path d="M98 180 L120 220 L142 180 Z" fill="#FFF"/>
    <path d="M104 190 L120 198 L104 206 Z M136 190 L120 198 L136 206 Z" fill="#F43F5E"/>
    <ellipse cx="120" cy="114" rx="58" ry="54" fill="#FFE8D6"/>
    <path d="M60 112 C58 55 95 40 124 42 C158 44 184 68 180 112 C170 86 148 78 130 88 C118 68 95 72 86 90 C72 84 65 94 60 112 Z" fill="#2D232E"/>
    <ellipse cx="95" cy="118" rx="9" ry="12" fill="#1F1F2E"/>
    <ellipse cx="145" cy="118" rx="9" ry="12" fill="#1F1F2E"/>
    <circle cx="92" cy="113" r="3.5" fill="#FFF"/>
    <circle cx="142" cy="113" r="3.5" fill="#FFF"/>
    <ellipse cx="80" cy="133" rx="9" ry="5" fill="#FDA4AF" opacity="0.8"/>
    <ellipse cx="160" cy="133" rx="9" ry="5" fill="#FDA4AF" opacity="0.8"/>
    <path d="M110 135 Q120 146 130 135" stroke="#9A3412" stroke-width="3.2" stroke-linecap="round" fill="none"/>
  </g>
  <!-- Chibi Bride (Right) -->
  <g transform="translate(360, 232)">
    <path d="M40 105 C26 185 36 250 58 270 L182 270 C204 250 214 185 200 105 Z" fill="#FFFFFF" opacity="0.88"/>
    <path d="M46 270 C54 198 86 176 120 176 C154 176 186 198 194 270 Z" fill="#FFFFFF"/>
    <path d="M58 108 C54 170 68 214 90 222 L150 222 C172 214 186 170 182 108 Z" fill="#5C3A38"/>
    <ellipse cx="120" cy="114" rx="56" ry="52" fill="#FFEFE4"/>
    <path d="M62 112 C62 58 95 42 120 42 C145 42 178 58 178 112 C164 88 144 82 128 92 C122 80 110 80 104 94 C88 82 70 90 62 112 Z" fill="#5C3A38"/>
    <circle cx="94" cy="48" r="10" fill="#FB7185"/>
    <circle cx="120" cy="42" r="12" fill="#F43F5E"/>
    <circle cx="146" cy="48" r="10" fill="#FBBF24"/>
    <ellipse cx="96" cy="117" rx="9" ry="12" fill="#2D1B2E"/>
    <ellipse cx="144" cy="117" rx="9" ry="12" fill="#2D1B2E"/>
    <circle cx="93" cy="112" r="3.5" fill="#FFF"/>
    <circle cx="141" cy="112" r="3.5" fill="#FFF"/>
    <ellipse cx="82" cy="131" rx="9" ry="5" fill="#F472B6" opacity="0.7"/>
    <ellipse cx="158" cy="131" rx="9" ry="5" fill="#F472B6" opacity="0.7"/>
    <path d="M111 134 Q120 142 129 134" stroke="#BE185D" stroke-width="3" stroke-linecap="round" fill="none"/>
  </g>
</svg>
`);

export const ANIME_SAKURA_HERO = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
  <defs>
    <linearGradient id="shinkai" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#3B82F6"/>
      <stop offset="45%" stop-color="#C084FC"/>
      <stop offset="78%" stop-color="#F9A8D4"/>
      <stop offset="100%" stop-color="#FDE68A"/>
    </linearGradient>
    <radialGradient id="sunGlow" cx="50%" cy="62%" r="42%">
      <stop offset="0%" stop-color="#FFFBEB" stop-opacity="0.95"/>
      <stop offset="55%" stop-color="#FDE68A" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#F9A8D4" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="800" height="600" fill="url(#shinkai)"/>
  <rect width="800" height="600" fill="url(#sunGlow)"/>
  <!-- Shooting Star / Comet -->
  <path d="M120 95 L285 155" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.85"/>
  <circle cx="288" cy="156" r="5" fill="#FFFFFF"/>
  <!-- Stylized Anime Clouds -->
  <path d="M-20 410 Q140 340 280 390 Q420 315 580 380 Q710 340 830 395 L830 490 L-20 490 Z" fill="#FFFFFF" opacity="0.38"/>
  <path d="M-20 455 Q190 400 390 445 Q590 395 830 455 L830 600 L-20 600 Z" fill="#4C1D42" opacity="0.85"/>
  <!-- Anime Couple Silhouettes Holding Hands -->
  <g fill="#31102B">
    <circle cx="362" cy="410" r="22"/>
    <path d="M332 540 L345 438 Q362 430 378 438 L388 540 Z"/>
    <circle cx="436" cy="418" r="20"/>
    <path d="M405 540 L422 444 Q436 436 452 444 L478 540 Z"/>
    <path d="M375 462 Q400 475 424 462" stroke="#31102B" stroke-width="10" stroke-linecap="round"/>
  </g>
  <!-- Sakura Petals -->
  <g fill="#FFE4F1" opacity="0.9">
    <ellipse cx="140" cy="210" rx="10" ry="5" transform="rotate(25 140 210)"/>
    <ellipse cx="640" cy="180" rx="11" ry="5.5" transform="rotate(-30 640 180)"/>
    <ellipse cx="520" cy="275" rx="9" ry="4.5" transform="rotate(42 520 275)"/>
    <ellipse cx="260" cy="300" rx="10" ry="5" transform="rotate(-18 260 300)"/>
    <ellipse cx="705" cy="310" rx="8" ry="4" transform="rotate(15 705 310)"/>
  </g>
</svg>
`);

export const CHIBI_AODAI_HERO = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
  <rect width="800" height="600" fill="#7F1D1D"/>
  <circle cx="400" cy="285" r="200" fill="#B91C1C"/>
  <circle cx="400" cy="285" r="182" fill="none" stroke="#FBBF24" stroke-width="4" stroke-dasharray="10 8"/>
  <text x="400" y="155" text-anchor="middle" font-size="68" fill="#FDE047" font-family="serif" font-weight="bold">囍</text>
  <!-- Groom Ao Dai -->
  <g transform="translate(215, 220)">
    <path d="M52 260 C58 190 86 172 120 172 C154 172 182 190 188 260 Z" fill="#DC2626"/>
    <ellipse cx="120" cy="116" rx="52" ry="48" fill="#FFEADF"/>
    <rect x="64" y="64" width="112" height="26" rx="12" fill="#991B1B"/>
    <ellipse cx="98" cy="120" rx="8" ry="10" fill="#1F1F2E"/>
    <ellipse cx="142" cy="120" rx="8" ry="10" fill="#1F1F2E"/>
    <circle cx="95" cy="116" r="3" fill="#FFF"/>
    <circle cx="139" cy="116" r="3" fill="#FFF"/>
    <ellipse cx="83" cy="132" rx="8" ry="4.5" fill="#FB7185" opacity="0.75"/>
    <ellipse cx="157" cy="132" rx="8" ry="4.5" fill="#FB7185" opacity="0.75"/>
    <path d="M112 135 Q120 143 128 135" stroke="#991B1B" stroke-width="2.8" stroke-linecap="round" fill="none"/>
  </g>
  <!-- Bride Ao Dai -->
  <g transform="translate(360, 224)">
    <path d="M56 256 C64 190 92 172 120 172 C148 172 176 190 184 256 Z" fill="#F43F5E"/>
    <ellipse cx="120" cy="54" rx="56" ry="20" fill="#BE123C"/>
    <ellipse cx="120" cy="54" rx="46" ry="13" fill="none" stroke="#FACC15" stroke-width="2.5"/>
    <ellipse cx="120" cy="116" rx="52" ry="48" fill="#FFEFE4"/>
    <path d="M68 106 C74 72 166 72 172 106 C154 88 134 86 120 94 C106 86 86 88 68 106 Z" fill="#291D1B"/>
    <ellipse cx="98" cy="118" rx="8.5" ry="11" fill="#2D1B2E"/>
    <ellipse cx="142" cy="118" rx="8.5" ry="11" fill="#2D1B2E"/>
    <circle cx="95" cy="114" r="3.2" fill="#FFF"/>
    <circle cx="139" cy="114" r="3.2" fill="#FFF"/>
    <ellipse cx="82" cy="131" rx="8.5" ry="4.5" fill="#F43F5E" opacity="0.65"/>
    <ellipse cx="158" cy="131" rx="8.5" ry="4.5" fill="#F43F5E" opacity="0.65"/>
    <path d="M113 134 Q120 141 127 134" stroke="#BE123C" stroke-width="2.6" stroke-linecap="round" fill="none"/>
  </g>
</svg>
`);

export const Y2K_GENZ_HERO = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
  <defs>
    <linearGradient id="y2kBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#190D33"/>
      <stop offset="50%" stop-color="#3B0764"/>
      <stop offset="100%" stop-color="#831843"/>
    </linearGradient>
    <linearGradient id="holoDisc" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#22D3EE"/>
      <stop offset="50%" stop-color="#F472B6"/>
      <stop offset="100%" stop-color="#A3E635"/>
    </linearGradient>
  </defs>
  <rect width="800" height="600" fill="url(#y2kBg)"/>
  <!-- Perspective Grid -->
  <g stroke="#EC4899" stroke-width="1.5" opacity="0.3">
    <line x1="0" y1="420" x2="800" y2="420"/>
    <line x1="0" y1="470" x2="800" y2="470"/>
    <line x1="0" y1="530" x2="800" y2="530"/>
    <line x1="400" y1="360" x2="80" y2="600"/>
    <line x1="400" y1="360" x2="250" y2="600"/>
    <line x1="400" y1="360" x2="550" y2="600"/>
    <line x1="400" y1="360" x2="720" y2="600"/>
  </g>
  <!-- Holographic Sun / CD -->
  <circle cx="400" cy="270" r="145" fill="url(#holoDisc)" opacity="0.92"/>
  <circle cx="400" cy="270" r="42" fill="#190D33"/>
  <circle cx="400" cy="270" r="18" fill="#EC4899"/>
  <!-- Sparkle Stars -->
  <path d="M180 140 L190 170 L220 180 L190 190 L180 220 L170 190 L140 180 L170 170 Z" fill="#A3E635"/>
  <path d="M620 120 L628 144 L652 152 L628 160 L620 184 L612 160 L588 152 L612 144 Z" fill="#22D3EE"/>
</svg>
`);

export const MANGA_LOVE_HERO = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
  <rect width="800" height="600" fill="#FFF1F5"/>
  <g stroke="#1F1F1F" stroke-width="5" fill="#FFFFFF">
    <rect x="42" y="36" width="335" height="250" rx="8"/>
    <rect x="405" y="36" width="353" height="250" rx="8" fill="#FCE7F3"/>
    <rect x="42" y="310" width="716" height="254" rx="8"/>
  </g>
  <!-- Manga Hearts & Sparkles -->
  <path d="M210 128 C196 105 162 108 162 136 C162 165 210 195 210 195 C210 195 258 165 258 136 C258 108 224 105 210 128 Z" fill="#F43F5E"/>
  <text x="582" y="170" text-anchor="middle" font-size="38" font-weight="bold" fill="#1F1F1F" font-family="sans-serif">YES! 💍</text>
  <text x="400" y="452" text-anchor="middle" font-size="46" font-weight="900" fill="#1F1F1F" font-family="sans-serif">HAPPY WEDDING</text>
  <text x="400" y="502" text-anchor="middle" font-size="22" font-weight="bold" fill="#DB2777" font-family="sans-serif">CHAPTER 01: MÃI BÊN NHAU</text>
</svg>
`);
