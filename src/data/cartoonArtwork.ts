function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

// 1. Future Robot Cat & Magic Pink Door (Doraemon-inspired original vector art)
export const CARTOON_ROBOCAT_HERO = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 460">
  <defs>
    <linearGradient id="skyBlue" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#7DD3FC"/>
      <stop offset="65%" stop-color="#E0F2FE"/>
      <stop offset="100%" stop-color="#FEF9C3"/>
    </linearGradient>
    <linearGradient id="catBlue" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#38BDF8"/>
      <stop offset="100%" stop-color="#0284C7"/>
    </linearGradient>
  </defs>
  <rect width="600" height="460" fill="url(#skyBlue)"/>
  <!-- Fluffy Clouds -->
  <g fill="#FFFFFF" opacity="0.92">
    <circle cx="95" cy="90" r="32"/><circle cx="130" cy="82" r="38"/><circle cx="165" cy="92" r="28"/>
    <circle cx="455" cy="85" r="26"/><circle cx="488" cy="76" r="34"/><circle cx="520" cy="88" r="24"/>
  </g>
  <!-- Magic Pink Door (Anywhere Door inspired) -->
  <rect x="215" y="70" width="170" height="275" rx="14" fill="#F472B6" stroke="#BE185D" stroke-width="5"/>
  <rect x="232" y="88" width="136" height="240" rx="8" fill="#FFF1F7" stroke="#EC4899" stroke-width="3"/>
  <circle cx="354" cy="210" r="9" fill="#FACC15" stroke="#B45309" stroke-width="2.5"/>
  <!-- Sparkles & Hearts around door -->
  <text x="165" y="155" font-size="26" fill="#F43F5E">♥</text>
  <text x="415" y="145" font-size="24" fill="#F59E0B">✦</text>
  <text x="425" y="245" font-size="22" fill="#EC4899">♥</text>
  <!-- Green Meadow -->
  <ellipse cx="300" cy="435" rx="360" ry="110" fill="#86EFAC"/>
  <!-- Cute Future Robot Cat (Left Groom with Bowtie & Bell) -->
  <g transform="translate(150, 175)">
    <!-- Bamboo copter -->
    <line x1="70" y1="-22" x2="70" y2="4" stroke="#F59E0B" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="70" cy="-22" rx="34" ry="6" fill="#FDE047" stroke="#D97706" stroke-width="2"/>
    <!-- Body -->
    <ellipse cx="70" cy="155" rx="54" ry="52" fill="url(#catBlue)" stroke="#0369A1" stroke-width="4"/>
    <ellipse cx="70" cy="158" rx="38" ry="36" fill="#FFFFFF"/>
    <!-- Magic Pocket -->
    <path d="M44 158 Q70 192 96 158 Z" fill="#E0F2FE" stroke="#0284C7" stroke-width="2.5"/>
    <!-- Head -->
    <circle cx="70" cy="72" r="66" fill="url(#catBlue)" stroke="#0369A1" stroke-width="4"/>
    <ellipse cx="70" cy="84" rx="52" ry="48" fill="#FFFFFF"/>
    <!-- Eyes -->
    <ellipse cx="53" cy="54" rx="13" ry="16" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.5"/>
    <ellipse cx="87" cy="54" rx="13" ry="16" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.5"/>
    <circle cx="57" cy="56" r="5" fill="#0F172A"/><circle cx="83" cy="56" r="5" fill="#0F172A"/>
    <circle cx="59" cy="53" r="2" fill="#FFFFFF"/><circle cx="85" cy="53" r="2" fill="#FFFFFF"/>
    <!-- Red Nose & Happy Smile -->
    <circle cx="70" cy="70" r="8" fill="#EF4444"/><circle cx="67" cy="67" r="2.5" fill="#FFFFFF"/>
    <line x1="70" y1="78" x2="70" y2="104" stroke="#0F172A" stroke-width="2.5"/>
    <path d="M42 94 Q70 118 98 94" fill="none" stroke="#0F172A" stroke-width="3" stroke-linecap="round"/>
    <!-- Whiskers -->
    <g stroke="#0F172A" stroke-width="2" stroke-linecap="round">
      <line x1="22" y1="74" x2="46" y2="78"/><line x1="20" y1="86" x2="46" y2="86"/><line x1="24" y1="98" x2="46" y2="94"/>
      <line x1="118" y1="74" x2="94" y2="78"/><line x1="120" y1="86" x2="94" y2="86"/><line x1="116" y1="98" x2="94" y2="94"/>
    </g>
    <!-- Red Collar & Golden Bell -->
    <rect x="28" y="120" width="84" height="12" rx="6" fill="#EF4444" stroke="#991B1B" stroke-width="2"/>
    <circle cx="70" cy="134" r="12" fill="#FACC15" stroke="#A16207" stroke-width="2.5"/>
    <circle cx="70" cy="136" r="3" fill="#78350F"/>
    <!-- Cute Red Bowtie -->
    <polygon points="56,125 70,132 56,139" fill="#E11D48"/>
    <polygon points="84,125 70,132 84,139" fill="#E11D48"/>
  </g>
  <!-- Cute Pastel Cat Bride (Right with Veil & Crown) -->
  <g transform="translate(310, 185)">
    <!-- Wedding Veil -->
    <path d="M22 45 Q70 -10 118 45 L136 175 Q70 198 4 175 Z" fill="#FFFFFF" opacity="0.82" stroke="#FBCFE8" stroke-width="2"/>
    <!-- Body -->
    <ellipse cx="70" cy="150" rx="50" ry="48" fill="#F9A8D4" stroke="#BE185D" stroke-width="3.5"/>
    <ellipse cx="70" cy="154" rx="34" ry="32" fill="#FFF1F7"/>
    <!-- Head -->
    <circle cx="70" cy="70" r="60" fill="#F9A8D4" stroke="#BE185D" stroke-width="3.5"/>
    <ellipse cx="70" cy="82" rx="46" ry="42" fill="#FFFFFF"/>
    <!-- Mini Gold Tiara -->
    <polygon points="48,14 56,-2 70,8 84,-2 92,14" fill="#FACC15" stroke="#B45309" stroke-width="2"/>
    <!-- Happy Curved Eyes -->
    <path d="M44 58 Q53 46 62 58" fill="none" stroke="#1F2937" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M78 58 Q87 46 96 58" fill="none" stroke="#1F2937" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse cx="42" cy="74" rx="8" ry="4.5" fill="#FDA4AF" opacity="0.8"/>
    <ellipse cx="98" cy="74" rx="8" ry="4.5" fill="#FDA4AF" opacity="0.8"/>
    <circle cx="70" cy="68" r="6" fill="#F43F5E"/>
    <path d="M52 86 Q70 104 88 86" fill="none" stroke="#1F2937" stroke-width="3" stroke-linecap="round"/>
    <!-- Flower Bouquet -->
    <circle cx="48" cy="148" r="10" fill="#FB7185"/><circle cx="62" cy="142" r="10" fill="#FDE047"/><circle cx="76" cy="148" r="10" fill="#F472B6"/>
  </g>
</svg>
`);

// 2. Straw-Hat Pirate Adventure Couple (One Piece / Luffy-inspired original vector art)
export const CARTOON_PIRATE_HERO = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 460">
  <defs>
    <linearGradient id="oceanSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0EA5E9"/>
      <stop offset="55%" stop-color="#7DD3FC"/>
      <stop offset="100%" stop-color="#FEF3C7"/>
    </linearGradient>
    <linearGradient id="seaWave" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0284C7"/>
      <stop offset="100%" stop-color="#0C4A6E"/>
    </linearGradient>
  </defs>
  <rect width="600" height="460" fill="url(#oceanSky)"/>
  <!-- Golden Sun -->
  <circle cx="490" cy="84" r="46" fill="#FDE047" opacity="0.92"/>
  <circle cx="490" cy="84" r="64" fill="#FDE047" opacity="0.25"/>
  <!-- Clouds -->
  <g fill="#FFFFFF" opacity="0.9">
    <circle cx="90" cy="75" r="28"/><circle cx="122" cy="68" r="34"/><circle cx="155" cy="78" r="24"/>
  </g>
  <!-- Ocean Waves -->
  <path d="M0 320 Q75 295 150 320 T300 320 T450 320 T600 320 L600 460 L0 460 Z" fill="url(#seaWave)"/>
  <path d="M0 365 Q90 345 180 365 T360 365 T540 365 L600 365 L600 460 L0 460 Z" fill="#0369A1" opacity="0.7"/>
  <!-- Pirate Ship Deck & Mast in background -->
  <rect x="292" y="65" width="16" height="230" fill="#92400E"/>
  <path d="M308 82 Q420 120 398 228 Q340 210 308 215 Z" fill="#FFFBEB" stroke="#B45309" stroke-width="3"/>
  <text x="342" y="168" font-size="34" fill="#E11D48">♥</text>
  <!-- Pirate Groom (Straw Hat + Red Vest + Big Grin) -->
  <g transform="translate(135, 130)">
    <!-- Red Pirate Vest & White Shirt -->
    <path d="M40 225 C44 166 76 150 112 150 C148 150 180 166 184 225 Z" fill="#DC2626" stroke="#7F1D1D" stroke-width="3.5"/>
    <path d="M90 150 L112 210 L134 150 Z" fill="#FFFFFF"/>
    <circle cx="96" cy="186" r="4.5" fill="#FACC15"/><circle cx="128" cy="186" r="4.5" fill="#FACC15"/>
    <!-- Neck & Head -->
    <rect x="100" y="132" width="24" height="24" rx="8" fill="#FDE1C4"/>
    <ellipse cx="112" cy="96" rx="50" ry="48" fill="#FDE1C4" stroke="#9A3412" stroke-width="2.5"/>
    <!-- Spiky Black Hair -->
    <path d="M62 84 L52 60 L78 66 L94 42 L114 58 L136 44 L148 66 L172 62 L162 86 Z" fill="#111827"/>
    <!-- Iconic Straw Hat with Red Ribbon -->
    <ellipse cx="112" cy="52" rx="86" ry="20" fill="#FACC15" stroke="#A16207" stroke-width="3.5"/>
    <path d="M58 50 C62 2 162 2 166 50 Z" fill="#FDE047" stroke="#A16207" stroke-width="3.5"/>
    <path d="M60 40 Q112 52 164 40 L166 50 Q112 62 58 50 Z" fill="#DC2626"/>
    <!-- Bright Anime Eyes & Big Smile -->
    <circle cx="92" cy="94" r="7" fill="#111827"/><circle cx="132" cy="94" r="7" fill="#111827"/>
    <circle cx="90" cy="91" r="2.5" fill="#FFFFFF"/><circle cx="130" cy="91" r="2.5" fill="#FFFFFF"/>
    <path d="M84 114 Q112 138 140 114 Z" fill="#FFFFFF" stroke="#111827" stroke-width="2.5"/>
    <!-- Cute cheek scar detail -->
    <line x1="126" y1="106" x2="138" y2="108" stroke="#9A3412" stroke-width="2" stroke-linecap="round"/>
  </g>
  <!-- Navigator Bride (Orange Hair + White Dress + Gold Compass) -->
  <g transform="translate(300, 145)">
    <!-- Long Orange Hair Back -->
    <path d="M48 75 C32 140 36 195 55 215 L155 215 C174 195 178 140 162 75 Z" fill="#F97316"/>
    <!-- White Wedding Dress -->
    <path d="M44 215 C50 158 76 142 106 142 C136 142 162 158 168 215 Z" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="3"/>
    <path d="M80 145 Q106 168 132 145" fill="none" stroke="#FACC15" stroke-width="3"/>
    <!-- Head -->
    <ellipse cx="106" cy="92" rx="46" ry="44" fill="#FFE6D0" stroke="#9A3412" stroke-width="2"/>
    <!-- Bangs & Floral Crown -->
    <path d="M58 84 C60 36 152 36 154 84 C138 64 120 62 106 72 C92 62 74 64 58 84 Z" fill="#FB923C"/>
    <circle cx="76" cy="52" r="9" fill="#F472B6"/><circle cx="106" cy="46" r="10" fill="#FDE047"/><circle cx="136" cy="52" r="9" fill="#38BDF8"/>
    <!-- Sparkling Eyes & Smile -->
    <ellipse cx="88" cy="92" rx="7" ry="9" fill="#1E293B"/><ellipse cx="124" cy="92" rx="7" ry="9" fill="#1E293B"/>
    <circle cx="86" cy="88" r="2.8" fill="#FFFFFF"/><circle cx="122" cy="88" r="2.8" fill="#FFFFFF"/>
    <ellipse cx="74" cy="105" rx="7" ry="4" fill="#FDA4AF" opacity="0.8"/>
    <ellipse cx="138" cy="105" rx="7" ry="4" fill="#FDA4AF" opacity="0.8"/>
    <path d="M94 112 Q106 122 118 112" fill="none" stroke="#9A3412" stroke-width="2.5" stroke-linecap="round"/>
  </g>
</svg>
`);

// 3. Enchanted Forest Spirit & Umbrella (Ghibli / Totoro-inspired original vector art)
export const CARTOON_FOREST_HERO = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 460">
  <defs>
    <linearGradient id="forestSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#064E3B"/>
      <stop offset="55%" stop-color="#0F766E"/>
      <stop offset="100%" stop-color="#A7F3D0"/>
    </linearGradient>
  </defs>
  <rect width="600" height="460" fill="url(#forestSky)"/>
  <!-- Moon & Fireflies -->
  <circle cx="485" cy="92" r="42" fill="#FEF9C3" opacity="0.9"/>
  <g fill="#FEF08A">
    <circle cx="95" cy="110" r="4"/><circle cx="170" cy="70" r="3"/><circle cx="380" cy="120" r="4.5"/>
    <circle cx="520" cy="210" r="3.5"/><circle cx="125" cy="235" r="3"/><circle cx="430" cy="260" r="4"/>
  </g>
  <!-- Distant Trees -->
  <ellipse cx="90" cy="360" rx="140" ry="120" fill="#065F46" opacity="0.7"/>
  <ellipse cx="510" cy="370" rx="150" ry="130" fill="#065F46" opacity="0.7"/>
  <!-- Lush Foreground Meadow -->
  <ellipse cx="300" cy="438" rx="370" ry="96" fill="#34D399"/>
  <!-- Big Leaf Umbrella -->
  <path d="M165 145 Q300 40 435 145 Q365 128 300 145 Q235 128 165 145 Z" fill="#15803D" stroke="#052E16" stroke-width="3.5"/>
  <line x1="300" y1="138" x2="300" y2="335" stroke="#78350F" stroke-width="6" stroke-linecap="round"/>
  <!-- Cozy Round Forest Spirit Groom (Left) -->
  <g transform="translate(155, 160)">
    <!-- Pointy Forest Ears -->
    <polygon points="48,48 36,4 68,36" fill="#64748B" stroke="#334155" stroke-width="3"/>
    <polygon points="112,48 124,4 92,36" fill="#64748B" stroke="#334155" stroke-width="3"/>
    <!-- Plump Body -->
    <ellipse cx="80" cy="135" rx="68" ry="82" fill="#64748B" stroke="#334155" stroke-width="3.5"/>
    <!-- Cream Belly with Chevron Marks -->
    <ellipse cx="80" cy="152" rx="48" ry="54" fill="#FEFCE8"/>
    <path d="M54 134 Q62 126 70 134 M76 134 Q84 126 92 134 M98 134 Q106 126 114 134" fill="none" stroke="#64748B" stroke-width="3.5" stroke-linecap="round"/>
    <!-- Cute Red Bowtie -->
    <polygon points="66,105 80,113 66,121" fill="#E11D48"/>
    <polygon points="94,105 80,113 94,121" fill="#E11D48"/>
    <!-- Eyes & Whiskers -->
    <circle cx="56" cy="82" r="10" fill="#FFFFFF" stroke="#1E293B" stroke-width="2"/>
    <circle cx="104" cy="82" r="10" fill="#FFFFFF" stroke="#1E293B" stroke-width="2"/>
    <circle cx="58" cy="82" r="4.5" fill="#1E293B"/><circle cx="102" cy="82" r="4.5" fill="#1E293B"/>
    <polygon points="74,88 86,88 80,94" fill="#1E293B"/>
    <g stroke="#334155" stroke-width="2.2" stroke-linecap="round">
      <line x1="18" y1="88" x2="40" y2="90"/><line x1="16" y1="98" x2="40" y2="96"/>
      <line x1="142" y1="88" x2="120" y2="90"/><line x1="144" y1="98" x2="120" y2="96"/>
    </g>
  </g>
  <!-- Mini Cream Forest Spirit Bride (Right with Flower Crown & Veil) -->
  <g transform="translate(318, 195)">
    <polygon points="44,44 34,8 62,34" fill="#F8FAFC" stroke="#94A3B8" stroke-width="3"/>
    <polygon points="96,44 106,8 78,34" fill="#F8FAFC" stroke="#94A3B8" stroke-width="3"/>
    <ellipse cx="70" cy="115" rx="54" ry="64" fill="#F8FAFC" stroke="#94A3B8" stroke-width="3"/>
    <circle cx="50" cy="36" r="8" fill="#F472B6"/><circle cx="70" cy="32" r="9" fill="#FDE047"/><circle cx="90" cy="36" r="8" fill="#FB7185"/>
    <circle cx="52" cy="76" r="7" fill="#1E293B"/><circle cx="88" cy="76" r="7" fill="#1E293B"/>
    <circle cx="50" cy="73" r="2.2" fill="#FFFFFF"/><circle cx="86" cy="73" r="2.2" fill="#FFFFFF"/>
    <ellipse cx="42" cy="88" rx="6" ry="3.5" fill="#FDA4AF"/>
    <ellipse cx="98" cy="88" rx="6" ry="3.5" fill="#FDA4AF"/>
    <path d="M62 90 Q70 98 78 90" fill="none" stroke="#475569" stroke-width="2.5" stroke-linecap="round"/>
  </g>
  <!-- Floating Heart -->
  <text x="285" y="196" font-size="32" fill="#FB7185">♥</text>
</svg>
`);

// 4. Starlight Magic Moon Anime Couple (Magical Girl & Detective Bowtie inspired)
export const CARTOON_MAGIC_MOON_HERO = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 460">
  <defs>
    <linearGradient id="magicNight" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1E1B4B"/>
      <stop offset="55%" stop-color="#4C1D95"/>
      <stop offset="100%" stop-color="#F472B6"/>
    </linearGradient>
  </defs>
  <rect width="600" height="460" fill="url(#magicNight)"/>
  <!-- Giant Glowing Crescent Moon -->
  <path d="M365 72 A115 115 0 1 0 365 292 A88 88 0 1 1 365 72 Z" fill="#FEF08A" opacity="0.95"/>
  <!-- Twinkling Stars -->
  <g fill="#FFFFFF">
    <circle cx="90" cy="80" r="3"/><circle cx="140" cy="145" r="2"/><circle cx="480" cy="95" r="3.5"/>
    <circle cx="520" cy="175" r="2.5"/><circle cx="445" cy="240" r="3"/><circle cx="110" cy="270" r="3"/>
  </g>
  <text x="455" y="155" font-size="24" fill="#FDE047">✦</text>
  <text x="112" y="195" font-size="22" fill="#FBCFE8">✦</text>
  <!-- Pastel Cloud Stage -->
  <g fill="#FDF2F8" opacity="0.94">
    <circle cx="140" cy="410" r="78"/><circle cx="240" cy="398" r="90"/><circle cx="360" cy="398" r="90"/><circle cx="470" cy="410" r="78"/>
  </g>
  <!-- Tuxedo Anime Groom (Left) -->
  <g transform="translate(160, 155)">
    <path d="M40 205 C45 150 75 136 105 136 C135 136 165 150 170 205 Z" fill="#1E1B4B" stroke="#E0E7FF" stroke-width="2.5"/>
    <path d="M88 136 L105 182 L122 136 Z" fill="#FFFFFF"/>
    <polygon points="94,142 105,149 94,156" fill="#E11D48"/><polygon points="116,142 105,149 116,156" fill="#E11D48"/>
    <ellipse cx="105" cy="86" rx="44" ry="44" fill="#FFE8D6"/>
    <path d="M58 80 C60 32 150 32 152 80 C138 62 120 58 105 68 C90 58 72 62 58 80 Z" fill="#1E293B"/>
    <circle cx="88" cy="88" r="6.5" fill="#1E1B4B"/><circle cx="122" cy="88" r="6.5" fill="#1E1B4B"/>
    <circle cx="86" cy="85" r="2.2" fill="#FFFFFF"/><circle cx="120" cy="85" r="2.2" fill="#FFFFFF"/>
    <path d="M94 106 Q105 114 116 106" fill="none" stroke="#9A3412" stroke-width="2.5" stroke-linecap="round"/>
  </g>
  <!-- Starlight Princess Bride (Right with Twin Buns & Wand) -->
  <g transform="translate(285, 155)">
    <!-- Golden Twin Tails -->
    <circle cx="56" cy="52" r="18" fill="#FACC15"/><circle cx="154" cy="52" r="18" fill="#FACC15"/>
    <path d="M44 64 Q30 140 50 190" fill="none" stroke="#FACC15" stroke-width="18" stroke-linecap="round"/>
    <path d="M166 64 Q180 140 160 190" fill="none" stroke="#FACC15" stroke-width="18" stroke-linecap="round"/>
    <!-- Princess Gown -->
    <path d="M44 205 C50 150 76 136 105 136 C134 136 160 150 166 205 Z" fill="#FFFFFF" stroke="#F472B6" stroke-width="3"/>
    <polygon points="92,150 105,158 92,166" fill="#EC4899"/><polygon points="118,150 105,158 118,166" fill="#EC4899"/>
    <ellipse cx="105" cy="86" rx="44" ry="42" fill="#FFE8D6"/>
    <path d="M60 80 C62 34 148 34 150 80 C134 62 118 60 105 70 C92 60 76 62 60 80 Z" fill="#FDE047"/>
    <!-- Moon Tiara -->
    <circle cx="105" cy="56" r="5" fill="#EC4899"/>
    <ellipse cx="88" cy="88" rx="6.5" ry="8" fill="#2563EB"/><ellipse cx="122" cy="88" rx="6.5" ry="8" fill="#2563EB"/>
    <circle cx="86" cy="84" r="2.5" fill="#FFFFFF"/><circle cx="120" cy="84" r="2.5" fill="#FFFFFF"/>
    <ellipse cx="74" cy="98" rx="6" ry="3.5" fill="#FDA4AF"/>
    <ellipse cx="136" cy="98" rx="6" ry="3.5" fill="#FDA4AF"/>
    <path d="M95 106 Q105 114 115 106" fill="none" stroke="#BE185D" stroke-width="2.5" stroke-linecap="round"/>
  </g>
</svg>
`);

// 5. Electric Sunny Mascot Couple (Pikachu-vibe cheerful yellow cute mascot pair)
export const CARTOON_ELECTRIC_HERO = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 460">
  <defs>
    <linearGradient id="sunnyCard" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FEF08A"/>
      <stop offset="55%" stop-color="#FDE047"/>
      <stop offset="100%" stop-color="#FDBA74"/>
    </linearGradient>
  </defs>
  <rect width="600" height="460" fill="url(#sunnyCard)"/>
  <!-- Radiating Sparkle Burst -->
  <circle cx="300" cy="230" r="175" fill="#FFFFFF" opacity="0.38"/>
  <circle cx="300" cy="230" r="125" fill="#FFFFFF" opacity="0.45"/>
  <text x="85" y="105" font-size="34" fill="#F59E0B">⚡</text>
  <text x="485" y="110" font-size="34" fill="#F59E0B">⚡</text>
  <text x="285" y="105" font-size="36" fill="#E11D48">♥</text>
  <!-- Yellow Electric Mascot Groom (Left) -->
  <g transform="translate(125, 130)">
    <!-- Long Pointy Ears with Dark Tips -->
    <path d="M44 65 L18 2 L74 44 Z" fill="#FACC15" stroke="#78350F" stroke-width="3.5"/>
    <path d="M18 2 L35 28 L50 22 Z" fill="#1F2937"/>
    <path d="M116 65 L142 2 L86 44 Z" fill="#FACC15" stroke="#78350F" stroke-width="3.5"/>
    <path d="M142 2 L125 28 L110 22 Z" fill="#1F2937"/>
    <!-- Body & Cute Tuxedo Bib -->
    <ellipse cx="80" cy="175" rx="56" ry="60" fill="#FACC15" stroke="#78350F" stroke-width="3.5"/>
    <path d="M48 158 L80 200 L112 158 Z" fill="#FFFFFF"/>
    <polygon points="66,154 80,162 66,170" fill="#1F2937"/><polygon points="94,154 80,162 94,170" fill="#1F2937"/>
    <!-- Round Head -->
    <circle cx="80" cy="96" r="54" fill="#FACC15" stroke="#78350F" stroke-width="3.5"/>
    <!-- Top Hat -->
    <rect x="58" y="24" width="44" height="24" rx="4" fill="#1F2937"/>
    <rect x="46" y="44" width="68" height="8" rx="4" fill="#1F2937"/>
    <rect x="58" y="38" width="44" height="5" fill="#E11D48"/>
    <!-- Sparkling Eyes & Red Electric Cheeks -->
    <circle cx="58" cy="90" r="8" fill="#1F2937"/><circle cx="102" cy="90" r="8" fill="#1F2937"/>
    <circle cx="55" cy="87" r="3" fill="#FFFFFF"/><circle cx="99" cy="87" r="3" fill="#FFFFFF"/>
    <circle cx="42" cy="108" r="11" fill="#EF4444"/>
    <circle cx="118" cy="108" r="11" fill="#EF4444"/>
    <path d="M68 106 Q74 114 80 106 Q86 114 92 106" fill="none" stroke="#78350F" stroke-width="3" stroke-linecap="round"/>
  </g>
  <!-- Yellow Electric Mascot Bride (Right with Veil & Flower) -->
  <g transform="translate(315, 138)">
    <!-- Wedding Veil -->
    <path d="M36 44 Q80 0 124 44 L142 190 Q80 212 18 190 Z" fill="#FFFFFF" opacity="0.82"/>
    <!-- Ears -->
    <path d="M46 65 L24 8 L76 46 Z" fill="#FDE047" stroke="#78350F" stroke-width="3.5"/>
    <path d="M24 8 L39 30 L52 24 Z" fill="#1F2937"/>
    <path d="M114 65 L136 8 L84 46 Z" fill="#FDE047" stroke="#78350F" stroke-width="3.5"/>
    <path d="M136 8 L121 30 L108 24 Z" fill="#1F2937"/>
    <!-- Body -->
    <ellipse cx="80" cy="170" rx="52" ry="56" fill="#FDE047" stroke="#78350F" stroke-width="3.5"/>
    <path d="M38 165 Q80 148 122 165 L130 222 Q80 236 30 222 Z" fill="#FFFFFF" stroke="#FBCFE8" stroke-width="2.5"/>
    <!-- Head -->
    <circle cx="80" cy="94" r="52" fill="#FDE047" stroke="#78350F" stroke-width="3.5"/>
    <circle cx="62" cy="46" r="8" fill="#F472B6"/><circle cx="80" cy="42" r="9" fill="#FFFFFF"/><circle cx="98" cy="46" r="8" fill="#F472B6"/>
    <!-- Happy Eyes & Rosy Cheeks -->
    <path d="M50 90 Q58 78 66 90" fill="none" stroke="#1F2937" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M94 90 Q102 78 110 90" fill="none" stroke="#1F2937" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="44" cy="106" r="10" fill="#FB7185"/>
    <circle cx="116" cy="106" r="10" fill="#FB7185"/>
    <path d="M70 104 Q80 114 90 104" fill="none" stroke="#78350F" stroke-width="3" stroke-linecap="round"/>
  </g>
</svg>
`);

// 6. Cartoon Birthday Party (Robot Cat + Straw Hat + Giant Birthday Cake)
export const CARTOON_BIRTHDAY_HERO = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 460">
  <defs>
    <linearGradient id="bdaySky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#BAE6FD"/>
      <stop offset="55%" stop-color="#FDF2F8"/>
      <stop offset="100%" stop-color="#FEF3C7"/>
    </linearGradient>
  </defs>
  <rect width="600" height="460" fill="url(#bdaySky)"/>
  <!-- Party Bunting Flags -->
  <path d="M0 36 Q300 95 600 36" fill="none" stroke="#94A3B8" stroke-width="3"/>
  <polygon points="40,46 85,54 58,92" fill="#F43F5E"/>
  <polygon points="110,58 158,64 132,104" fill="#FACC15"/>
  <polygon points="185,66 235,70 210,110" fill="#38BDF8"/>
  <polygon points="365,70 415,66 390,110" fill="#A855F7"/>
  <polygon points="442,64 490,58 468,104" fill="#34D399"/>
  <polygon points="515,54 560,46 542,92" fill="#FB923C"/>
  <!-- Balloons -->
  <g>
    <ellipse cx="90" cy="190" rx="34" ry="42" fill="#38BDF8" opacity="0.9"/>
    <line x1="90" y1="232" x2="105" y2="310" stroke="#64748B" stroke-width="2"/>
    <ellipse cx="510" cy="185" rx="34" ry="42" fill="#F472B6" opacity="0.9"/>
    <line x1="510" y1="227" x2="495" y2="310" stroke="#64748B" stroke-width="2"/>
  </g>
  <!-- Cute Robot Cat Character behind Birthday Cake -->
  <g transform="translate(215, 92)">
    <!-- Party Hat -->
    <polygon points="85,-22 50,42 120,42" fill="#F43F5E" stroke="#9F1239" stroke-width="3"/>
    <circle cx="85" cy="-24" r="9" fill="#FACC15"/>
    <!-- Head -->
    <circle cx="85" cy="96" r="68" fill="#38BDF8" stroke="#0369A1" stroke-width="4"/>
    <ellipse cx="85" cy="108" rx="54" ry="50" fill="#FFFFFF"/>
    <ellipse cx="68" cy="78" rx="12" ry="15" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.5"/>
    <ellipse cx="102" cy="78" rx="12" ry="15" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.5"/>
    <circle cx="71" cy="80" r="5" fill="#0F172A"/><circle cx="99" cy="80" r="5" fill="#0F172A"/>
    <circle cx="85" cy="92" r="8" fill="#EF4444"/>
    <path d="M56 116 Q85 140 114 116" fill="none" stroke="#0F172A" stroke-width="3.2" stroke-linecap="round"/>
    <rect x="40" y="146" width="90" height="12" rx="6" fill="#EF4444"/>
    <circle cx="85" cy="160" r="12" fill="#FACC15" stroke="#A16207" stroke-width="2.5"/>
  </g>
  <!-- Giant 2-Tier Strawberry Birthday Cake -->
  <g transform="translate(175, 250)">
    <!-- Candles -->
    <rect x="88" y="6" width="10" height="36" rx="3" fill="#38BDF8"/>
    <rect x="120" y="0" width="10" height="42" rx="3" fill="#F472B6"/>
    <rect x="152" y="6" width="10" height="36" rx="3" fill="#FACC15"/>
    <ellipse cx="93" cy="-2" rx="6" ry="10" fill="#FB923C"/>
    <ellipse cx="125" cy="-8" rx="6" ry="10" fill="#FACC15"/>
    <ellipse cx="157" cy="-2" rx="6" ry="10" fill="#FB923C"/>
    <!-- Top Tier -->
    <rect x="55" y="40" width="140" height="58" rx="14" fill="#FFF1F7" stroke="#EC4899" stroke-width="3.5"/>
    <path d="M55 58 Q75 74 95 58 T135 58 T175 58 T195 58 L195 44 Q195 40 190 40 L60 40 Q55 40 55 44 Z" fill="#F472B6"/>
    <!-- Bottom Tier -->
    <rect x="20" y="96" width="210" height="76" rx="16" fill="#FEF9C3" stroke="#D97706" stroke-width="3.5"/>
    <path d="M20 116 Q46 134 72 116 T124 116 T176 116 T230 116 L230 102 Q230 96 224 96 L26 96 Q20 96 20 102 Z" fill="#FB7185"/>
    <!-- Plate -->
    <ellipse cx="125" cy="174" rx="132" ry="16" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/>
  </g>
</svg>
`);
