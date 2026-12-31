import type { CardRecordPayload } from './db.ts';

export interface ServerRetailTemplateSpec {
  id: string;
  code: string;
  name: string;
  amountVnd: number;
  aliases: string[];
}

/**
 * Authoritative server-side catalog of standalone retail templates sold individually
 * (separate from the 99k VIP plan). Add future retail bespoke templates here.
 */
export const RETAIL_TEMPLATE_CATALOG: Record<string, ServerRetailTemplateSpec> = {
  'flatlay-pearl-couture': {
    id: 'flatlay-pearl-couture',
    code: 'T2T-020',
    name: 'Giấy Lụa Ngọc Trai — Flat-Lay Hoa Trắng',
    amountVnd: 349000,
    aliases: [
      'giấy lụa ngọc trai — flat-lay hoa trắng',
      'giấy lụa ngọc trai - flat-lay hoa trắng',
      'giấy lụa ngọc trai',
      'vn-thiep-giay-lua-ngoc-trai',
      'minh-khoi-thao-nhi-giay-lua-ngoc-trai',
    ],
  },
  'olive-vinyl-botanical': {
    id: 'olive-vinyl-botanical',
    code: 'T2T-021',
    name: 'Phong Bì Ô-Liu & Đĩa Than — Botanical Vinyl',
    amountVnd: 139000,
    aliases: [
      'phong bì ô-liu & đĩa than — botanical vinyl',
      'phong bì ô-liu & đĩa than - botanical vinyl',
      'phong bì ô-liu & đĩa than',
      'vn-thiep-olive-dia-than',
      'nhat-minh-anh-thu-olive-dia-than',
    ],
  },
};

/**
 * Authoritative list of ALL built-in catalog / storefront demo slugs that must NEVER be
 * overwritten or hijacked via PUT /api/v1/cards/:slug.
 */
export const RESERVED_DEMO_SLUGS = new Set<string>([
  'anh-khoa-bao-chau-manga',
  'anh-khoa-phuong-anh-khien-hoang-gia',
  'anh-trang-phep-thuat-no-do',
  'bao-long-tuong-vy-co-do-hue',
  'cap-doi-dien-quang-sieu-cung',
  'dang-phuc-minh-anh-duyen-tram-nam',
  'dinh-toan-bich-tram',
  'duc-anh-phuong-linh-playlist',
  'duc-anh-thao-vy',
  'duc-manh-phuong-anh-bach-hop',
  'duc-manh-thu-phuong-trau-cau',
  'duc-minh-ngoc-anh-vuon-suong-hong',
  'duc-thinh-minh-chau-xanh-su',
  'duy-long-phuong-han-the-wedding-post',
  'gia-bao-khanh-ngoc-lua-hong-rococo',
  'gia-bao-thanh-ngoc-luc-bao',
  'gia-bao-thanh-truc',
  'gia-hung-bao-chau-italian-old-money',
  'gia-hung-thanh-truc-suong-tim',
  'gia-huy-bao-ngoc-bo-bien-xanh',
  'gia-huy-bao-ngoc-vuon-hong-nang-mai',
  'gia-huy-khanh-linh-canh-luon',
  'gia-huy-ngoc-tram-son-mai',
  'gia-khang-ngoc-diep-doi-thien-nga',
  'gia-khanh-quynh-anh',
  'hai-dang-thien-an',
  'hai-tac-mu-rom-kho-bau-tinh-yeu',
  'het-e-roi-may-ni-hoa-don-chot-don',
  'hoai-nam-thanh-truc-to-duyen-xanh',
  'hoang-bach-khanh-chi-khuynh-diep',
  'hoang-long-minh-chau-hoang-hon',
  'hoang-minh-bao-anh-vom-hoa-hong-dao',
  'hoang-nam-khanh-vy-lua-nang',
  'hoang-nam-minh-anh',
  'hoang-phuc-kieu-trinh-hoa-mai',
  'hoang-son-mie-y2k',
  'hong-lien-minh-duc-ngoc-trai',
  'huyen-trang-anh-tuan-do-ruou-da-giac',
  'huu-phuoc-diem-my',
  'khac-viet-minh-chau',
  'khanh-duy-phuong-thao-dia-than',
  'khanh-hung-yuri-anime',
  'khu-rung-than-tien-chiec-o-doi',
  'meo-may-canh-cua-hanh-phuc',
  'minh-duc-phuong-anh-hoi-an',
  'minh-khang-thao-nguyen-o-liu-kem',
  'minh-khoi-ha-vy-suong-reu',
  'minh-khoi-khanh-linh',
  'minh-khoi-thao-nhi-giay-lua-ngoc-trai',
  'minh-khoi-thao-vy-mau-don',
  'minh-nhat-tra-my-chibi',
  'minh-quan-ha-vy-ky-uc-film',
  'minh-quan-khanh-linh-le-duong-hoa-hong',
  'minh-quan-thao-nhi-hong-phai',
  'minh-tan-kim-anh-we-say-yes',
  'minh-thy-anh-tuan-hong-dao-anemone',
  'minh-tri-ha-an-webtoon',
  'minh-triet-ngoc-mai-sen-hong',
  'nhat-hoang-thanh-ha-cuon-thu',
  'nhat-minh-anh-thu-olive-dia-than',
  'nhat-minh-hong-nhung',
  'quang-duy-ha-linh',
  'quang-khai-ngoc-han-champagne',
  'quang-vinh-khanh-ngoc-dong-son',
  'quoc-anh-minh-ngoc-nhung-do-hop-nhan',
  'quoc-anh-minh-thu-lets-get-married',
  'quoc-bao-minh-thu-truc-xanh',
  'quoc-dat-ngoc-han-chibi-aodai',
  'quoc-huy-bao-ngoc',
  'quoc-viet-minh-anh-phong-cach-don-gian',
  'sinh-nhat-genz-neon-party',
  'sinh-nhat-hoang-long-30-gala',
  'sinh-nhat-khanh-linh-vuon-hoa',
  'sinh-nhat-meo-may-banh-kem',
  'sinh-nhat-minh-thu-22',
  'sinh-nhat-thao-vy-sweet-18',
  'sit-rit-hoi-ban-than-thang-nay-tui-cuoi',
  'thanh-tung-ngoc-diep',
  'thanh-tung-ngoc-han-thach-anh-ngoc-trai',
  'thoi-noi-be-mochi-1-tuoi',
  'tin-nong-het-e-breaking-news-24h',
  'tran-dat-nguyen-hang-vu-quy',
  'trung-kien-phuong-thao',
  'tuan-anh-le-na-no-lua-trang-toi-gian',
  'tuan-anh-ngoc-mai',
  'tuan-anh-ngoc-mai-hong-nhung',
  'tuan-kiet-nhu-quynh-story',
  'tuan-kiet-thanh-van-ao-dai',
  'tuan-kiet-thu-ha-cam-thach',
  'tuan-tu-hoang-yen',
  'van-nam-huyen-trang-navy',
  'world-tour-het-e-slay-toi-noc-2027',
]);

export function resolvePayloadRetailTemplates(
  payload: Partial<CardRecordPayload>,
  slugOverride?: string
): ServerRetailTemplateSpec[] {
  const matched = new Map<string, ServerRetailTemplateSpec>();
  const cd = payload.customDesign as Record<string, unknown> | undefined;

  const rawBespokeId =
    cd && typeof cd.bespokeTemplateId === 'string' ? cd.bespokeTemplateId.trim() : '';
  if (rawBespokeId && RETAIL_TEMPLATE_CATALOG[rawBespokeId]) {
    matched.set(rawBespokeId, RETAIL_TEMPLATE_CATALOG[rawBespokeId]);
  }

  // Inspect ALL retail data payloads independently so one cannot mask another
  if (
    cd &&
    cd.oliveVinylData &&
    typeof cd.oliveVinylData === 'object' &&
    !Array.isArray(cd.oliveVinylData) &&
    Object.keys(cd.oliveVinylData as Record<string, unknown>).length > 0
  ) {
    matched.set('olive-vinyl-botanical', RETAIL_TEMPLATE_CATALOG['olive-vinyl-botanical']);
  }
  if (
    cd &&
    cd.bespokeData &&
    typeof cd.bespokeData === 'object' &&
    !Array.isArray(cd.bespokeData) &&
    Object.keys(cd.bespokeData as Record<string, unknown>).length > 0
  ) {
    matched.set('flatlay-pearl-couture', RETAIL_TEMPLATE_CATALOG['flatlay-pearl-couture']);
  }

  const rawLayout =
    cd && typeof cd.coverLayout === 'string' ? cd.coverLayout.trim().toLowerCase() : '';
  const normalizedSlug = String(slugOverride || payload.slug || '').trim().toLowerCase();
  const normalizedName =
    typeof payload.templateName === 'string' ? payload.templateName.trim().toLowerCase() : '';

  for (const spec of Object.values(RETAIL_TEMPLATE_CATALOG)) {
    if (
      (rawLayout && spec.aliases.includes(rawLayout)) ||
      (normalizedSlug && spec.aliases.includes(normalizedSlug)) ||
      (normalizedName &&
        (spec.name.toLowerCase() === normalizedName ||
          spec.aliases.some((alias) => normalizedName === alias || normalizedName.includes(alias))))
    ) {
      matched.set(spec.id, spec);
    }
  }

  return Array.from(matched.values());
}

export function resolvePayloadRetailTemplate(
  payload: Partial<CardRecordPayload>,
  slugOverride?: string
): ServerRetailTemplateSpec | null {
  const matches = resolvePayloadRetailTemplates(payload, slugOverride);
  return matches.length === 1 ? matches[0] : matches[0] ?? null;
}

/**
 * Checks whether a payload claiming a retail template is also attempting to use a
 * DIFFERENT non-retail VIP template name or VIP cover layout (prevents using a cheaper
 * retail purchase such as 139k to unlock unrelated VIP templates).
 */
export function getNonRetailVipTemplateConflict(
  payload: Partial<CardRecordPayload>,
  retailSpec: ServerRetailTemplateSpec
): string | null {
  const cd = payload.customDesign as Record<string, unknown> | undefined;
  const coverLayout =
    cd && typeof cd.coverLayout === 'string' ? cd.coverLayout.trim().toLowerCase() : '';
  const normalizedName =
    typeof payload.templateName === 'string' ? payload.templateName.trim().toLowerCase() : '';

  const nameMatchesRetail =
    !normalizedName ||
    retailSpec.name.toLowerCase() === normalizedName ||
    retailSpec.aliases.some((alias) => normalizedName === alias || normalizedName.includes(alias));
  if (!nameMatchesRetail && isVipTemplateName(payload.templateName)) {
    return `mẫu thiệp VIP "${payload.templateName?.trim()}"`;
  }

  const layoutMatchesRetail = !coverLayout || retailSpec.aliases.includes(coverLayout);
  if (!layoutMatchesRetail) {
    return isVipCoverLayout(coverLayout)
      ? `bố cục thiệp VIP "${coverLayout}"`
      : `bố cục thiệp khác "${coverLayout}"`;
  }

  if (isVipOnlyThemeId(payload.themeId)) {
    return `phong cách giao diện VIP "${String(payload.themeId).trim()}"`;
  }

  return null;
}

export const VIP_ONLY_THEME_IDS = new Set<string>([
  'royal-crimson',
  'midnight-velvet',
  'monochrome-noir',
  'genz-y2k-pop',
]);

/**
 * Free templates that intentionally use the royal-crimson theme palette —
 * exempted from theme-only VIP blocking so free users are never falsely rejected with 403.
 */
export const FREE_EXEMPT_ROYAL_LAYOUTS = new Set<string>([
  'vn-do-hong-gap-ba',
  'vn-vu-quy-hoa-hong',
  'vn-ao-dai-do-son',
  'vn-hoa-mai-nam-bo',
  'vn-do-ruou-khung-da-giac-hoa-hong',
]);

export const FREE_EXEMPT_ROYAL_NAMES = new Set<string>(
  [
    'Hồng Nhung Gập Ba - Hạnh Phúc Viên Mãn',
    'Vu Quy Hoa Hồng Đỏ - Thiệp Gập Song Hỷ',
    'Áo Dài Đỏ Son - Bố Cục Hai Cột Cổ Điển',
    'Vu Quy Hoa Mai Vàng - Rộn Ràng Nam Bộ',
    'Hoa Hồng Đỏ Rượu — Khung Đa Giác Vàng Hồng',
  ].map((n) => n.trim().toLowerCase())
);

export const VIP_COVER_LAYOUTS = new Set<string>([
  'anime-sakura-sky',
  'arch-crimson',
  'birthday-champagne-gala',
  'birthday-rose-couture',
  'birthday-y2k-neon',
  'calligraphy-crimson',
  'cartoon-electric-cute',
  'cartoon-forest-spirit',
  'cartoon-pirate-wanted',
  'chibi-tea-ceremony',
  'double-happiness-ivory',
  'genz-concert-slay',
  'genz-meme-groupchat',
  'genz-y2k-cd',
  'heritage-gold',
  'midnight-gala',
  'newspaper-vogue',
  'polaroid-editorial',
  'song-hy-arch',
  'split-vertical-noir',
  'vn-bach-hop-khung-vang',
  'vn-cung-dinh-hue',
  'vn-cuon-thu-hoang-gia',
  'vn-den-long-hoi-an',
  'vn-doi-thien-nga-rococo',
  'vn-dong-son-lac-viet',
  'vn-hien-dai-bo-bien-xanh',
  'vn-khuynh-diep-suong-mai',
  'vn-kinh-mo-hoang-hon',
  'vn-kraft-day-day-we-say-yes',
  'vn-long-phung-son-mai',
  'vn-luc-bao-vang-dong',
  'vn-nang-som-champagne',
  'vn-o-liu-nhung-do-italian-old-money',
  'vn-phong-bi-o-liu-giay-kem-editorial',
  'vn-lua-hong-phan-dau-sap-ruou-vang',
  'vn-to-duyen-xanh-hoa-rum-lua',
  'vn-vuon-hong-nang-mai',
  'vn-nhung-do-hop-nhan-3d',
  'vn-thanh-am-xanh-su',
  'vn-thiep-giay-lua-ngoc-trai',
  'vn-thiep-olive-dia-than',
  'webtoon-pastel-chat',
]);

export const VIP_TEMPLATE_NAMES = new Set<string>(
  [
    // Active Curated Storefront VIP templates
    'Lụa Hồng Phấn & Dấu Sáp Rượu Vang — Blush Silk Rococo',
    'Phong Bì Ô-Liu & Giấy Kem — Olive Paper Editorial',
    'Tơ Duyên Xanh — Lụa Ngọc Bích & Hoa Rum Trắng',
    'Hương Lụa Ô-Liu & Dấu Sáp Đỏ Rượu — Italian Old Money',
    'Giấy Kraft & Dây Đay — We Say Yes',
    'Vườn Hồng Nắng Mai — Sunlit Garden Gazebo',
    'Hộp Nhẫn Nhung Đỏ — Sculptural Dark Velvet',
    'Phong Cách Cổ Điển 01',
    'Phong Cách Cổ Điển 02',
    'Ngọc Lục Bảo — Vàng Đồng Hoàng Kim',
    'Hiện Đại 02 — Bờ Biển Xanh Mát',
    // Additional Vietnamese Traditional VIP templates
    'Thanh Âm Xanh Sứ — Khung Cửa Sổ Cổ Điển',
    'Hoàng Hôn Áo Dài — Cửa Sổ Kép Vàng Nắng',
    'Đôi Thiên Nga — Khung Rococo Vườn Hồng',
    'Bách Hợp Trắng - Khung Đa Giác Ánh Kim',
    'Trống Đồng Đông Sơn - Hào Khí Lạc Việt',
    'Hoàng Thành Cố Đô Huế - Pháp Lam Ngũ Sắc',
    'Long Phụng Sum Vầy - Sơn Mài Dát Vàng',
    'Đêm Hội An Đèn Lồng - Phố Hội Lãng Mạn',
    'Chiếu Thư Phượng Hoàng - Sắc Phong Đế Đô',
    // Retail Exclusive templates (also blocked if somehow hitting standard VIP check)
    'Giấy Lụa Ngọc Trai — Flat-Lay Hoa Trắng',
    'Phong Bì Ô-Liu & Đĩa Than — Botanical Vinyl',
    // Gen Z / Anime / Chibi VIP templates
    'Anime Bầu Trời Hoa Anh Đào',
    'Gen Z Y2K Đĩa CD & Hologram',
    'Chibi Áo Dài Cưới Việt Nam',
    'Webtoon Tình Đầu Khung Chat',
    'Thiệp Gen Z Hội Bạn Thân & Sít Rịt Đám Cưới',
    'Thiệp Gen Z World Tour & Slay Tới Nóc',
    // Core 12 VIP templates (+ legacy aliases)
    'Vòm Đỏ Nhung - Truyền Thống',
    'Song Hỷ Đỏ Kem - Khung Vòm',
    'Đỏ Son Họa Tiết Hạc Vàng',
    'Đỏ Son Họa Tiết Ánh Kim',
    'Tạp Chí Polaroid - Ảnh Nghiêng',
    'Tạp Chí Ảnh Polaroid - Kem',
    'Chữ Vàng Nền Đỏ Thẫm',
    'Chữ Vàng Nền Đỏ - Tối Giản',
    'Dạ Tiệc Đêm Sao - Viền Vàng',
    // Extra 15 VIP templates
    'Báo Cưới Đen Trắng - Cổ Điển',
    'Chữ Hỷ Lớn Nền Kem - Tối Giản',
    'Chia Đôi Dọc Đen & Kem',
    'Nơ Lụa Champagne & Ngọc Trai',
    'Vòng Tròn Vàng - Đỏ Rượu Vang',
    'Xanh Sapphire & Viền Ánh Bạc',
    'Nâu Cà Phê Trầm - Khung Vuông',
    // Birthday VIP templates
    'Tiệc Sinh Nhật Dạ Tiệc Vàng Kim',
    'Sinh Nhật Hoa Hồng & Ngọc Trai Couture',
    'Sinh Nhật Gen Z Neon Party & Disco',
    // Cartoon & Anime-inspired VIP templates
    'Thiệp Hải Tặc Mũ Rơm & Kho Báu Tình Yêu',
    'Thiệp Khu Rừng Thần Tiên & Chiếc Ô Đôi',
    'Thiệp Cặp Đôi Điện Quang Siêu Cưng',
    // VIP-only theme labels when selected directly from theme picker
    'Truyền thống Đỏ Nhung & Vàng Son',
    'Dạ tiệc Đêm Sao & Vàng Kim',
    'Tạp Chí Đen Trắng Hiện Đại',
    'Gen Z Y2K Neon & Hologram',
  ].map((name) => name.trim().toLowerCase())
);

export function isVipTemplateName(templateName?: string | null): boolean {
  if (!templateName || typeof templateName !== 'string') return false;
  return VIP_TEMPLATE_NAMES.has(templateName.trim().toLowerCase());
}

export function isVipCoverLayout(coverLayout?: string | null): boolean {
  if (!coverLayout || typeof coverLayout !== 'string') return false;
  return VIP_COVER_LAYOUTS.has(coverLayout.trim().toLowerCase());
}

export function isVipOnlyThemeId(themeId?: string | null): boolean {
  if (!themeId || typeof themeId !== 'string') return false;
  return VIP_ONLY_THEME_IDS.has(themeId.trim().toLowerCase());
}

export function getPayloadVipRestriction(payload: Partial<CardRecordPayload>): string | null {
  const cd = payload.customDesign as Record<string, unknown> | undefined;
  const coverLayout =
    cd && typeof cd.coverLayout === 'string' ? cd.coverLayout.trim().toLowerCase() : '';
  const normalizedName =
    typeof payload.templateName === 'string' ? payload.templateName.trim().toLowerCase() : '';
  const normalizedThemeId =
    typeof payload.themeId === 'string' ? payload.themeId.trim().toLowerCase() : '';

  if (isVipTemplateName(payload.templateName)) {
    return `mẫu thiệp VIP "${payload.templateName?.trim()}"`;
  }
  if (coverLayout && isVipCoverLayout(coverLayout)) {
    return `bố cục thiệp VIP "${coverLayout}"`;
  }

  const isFreeExemptRoyal =
    normalizedThemeId === 'royal-crimson' &&
    FREE_EXEMPT_ROYAL_NAMES.has(normalizedName) &&
    FREE_EXEMPT_ROYAL_LAYOUTS.has(coverLayout);

  if (isVipOnlyThemeId(normalizedThemeId) && !isFreeExemptRoyal) {
    return 'phong cách giao diện VIP';
  }
  if (Boolean(payload.isVip)) {
    return 'chế độ thiệp VIP Độc Bản';
  }
  if (Boolean(payload.hideBranding)) {
    return 'tính năng xóa logo thương hiệu';
  }
  if (Boolean(payload.music?.customAudioUrl) || payload.music?.trackId === 'custom') {
    return 'nhạc nền MP3 tải lên riêng';
  }
  if (Array.isArray(payload.gallery) && payload.gallery.length > 6) {
    return 'album hơn 6 ảnh cưới';
  }
  if (cd && typeof cd === 'object') {
    if (typeof cd.vipVideoUrl === 'string' && cd.vipVideoUrl.trim().length > 0) {
      return 'nhúng Video Pre-Wedding VIP';
    }
    if (typeof cd.vipEffect === 'string' && cd.vipEffect.trim() && cd.vipEffect !== 'auto') {
      return 'hiệu ứng rơi độc quyền VIP';
    }
    const dc = cd.vipDressCode as { colors?: unknown } | undefined;
    if (dc && Array.isArray(dc.colors) && dc.colors.length > 0) {
      return 'bảng màu Dress Code VIP';
    }
    if (typeof cd.vipPasscode === 'string' && cd.vipPasscode.trim().length > 0) {
      return 'khóa thiệp riêng tư bằng mã PIN VIP';
    }
  }
  return null;
}
