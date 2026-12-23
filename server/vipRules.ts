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
    code: 'T2T019',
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
    code: 'T2T020',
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
  'gilded-moonlight-arch': {
    id: 'gilded-moonlight-arch',
    code: 'T2T021',
    name: 'Vòm Lụa Ánh Kim — Phong Bì Dập Nổi & Cào Ngày Cưới',
    amountVnd: 119000,
    aliases: [
      'vòm lụa ánh kim — phong bì dập nổi & cào ngày cưới',
      'vòm lụa ánh kim - phong bì dập nổi & cào ngày cưới',
      'vòm lụa ánh kim',
      'vn-thiep-vom-anh-kim-cao-ngay',
      'minh-duc-ngoc-anh-vom-anh-kim',
    ],
  },
  'storybook-bear-bunny': {
    id: 'storybook-bear-bunny',
    code: 'T2T022',
    name: 'Chuyện Tình Gấu Nâu & Thỏ Trắng — Storybook Watercolor',
    amountVnd: 149000,
    aliases: [
      'chuyện tình gấu nâu & thỏ trắng — storybook watercolor',
      'chuyện tình gấu nâu & thỏ trắng - storybook watercolor',
      'chuyện tình gấu nâu & thỏ trắng',
      'gấu nâu & thỏ trắng',
      'vn-thiep-gau-tho-mau-nuoc',
      'minh-hoang-thao-nguyen-gau-tho',
    ],
  },
  'botanical-chateau': {
    id: 'botanical-chateau',
    code: 'T2T023',
    name: 'Vườn Cẩm Tú Cầu & Biệt Thự Cổ — Botanical Chateau',
    amountVnd: 199000,
    aliases: [
      'vườn cẩm tú cầu & biệt thự cổ — botanical chateau',
      'vườn cẩm tú cầu & biệt thự cổ - botanical chateau',
      'vườn cẩm tú cầu & biệt thự cổ',
      'botanical chateau',
      'vn-thiep-vuon-cam-tu-cau',
      'gia-khang-minh-thu-cam-tu-cau',
    ],
  },
};

/**
 * Authoritative list of ALL built-in catalog / storefront demo slugs that must NEVER be
 * overwritten or hijacked via PUT /api/v1/cards/:slug.
 */
export const RESERVED_DEMO_SLUGS = new Set<string>([
  'anh-khoa-bao-chau-manga',
  'anh-khoa-phuong-nhi-vom-da-dia-trung-hai',
  'anh-trang-phep-thuat-no-do',
  'bao-long-tuong-vy-co-do-hue',
  'cap-doi-dien-quang-sieu-cung',
  'dang-phuc-minh-anh-duyen-tram-nam',
  'dinh-toan-bich-tram',
  'duc-anh-minh-thu-do-ruou-vang',
  'duc-anh-phuong-linh-playlist',
  'duc-anh-thao-vy',
  'duc-manh-phuong-anh-bach-hop',
  'duc-manh-thu-phuong-trau-cau',
  'duc-minh-thao-linh-ngoi-nha-ren-hong',
  'duc-thinh-minh-chau-xanh-su',
  'gia-bao-thanh-ngoc-luc-bao',
  'gia-bao-thanh-truc',
  'gia-bao-thanh-truc-cong-hoa-trang',
  'gia-hung-thanh-truc-suong-tim',
  'gia-huy-bao-ngoc-bo-bien-xanh',
  'gia-huy-khanh-linh-canh-luon',
  'gia-huy-ngoc-tram-son-mai',
  'gia-khang-minh-thu-cam-tu-cau',
  'gia-khang-ngoc-diep-doi-thien-nga',
  'gia-khanh-quynh-anh',
  'hai-dang-thien-an',
  'hai-tac-mu-rom-kho-bau-tinh-yeu',
  'het-e-roi-may-ni-hoa-don-chot-don',
  'hoang-bach-khanh-chi-khuynh-diep',
  'hoang-long-minh-chau-hoang-hon',
  'hoang-nam-khanh-vy-suong-mai-mau-nuoc',
  'hoang-nam-minh-anh',
  'hoang-phuc-kieu-trinh-hoa-mai',
  'hoang-son-mie-y2k',
  'huu-phuoc-diem-my',
  'khac-viet-minh-chau',
  'khanh-duy-phuong-thao-dia-than',
  'khanh-hung-yuri-anime',
  'khu-rung-than-tien-chiec-o-doi',
  'meo-may-canh-cua-hanh-phuc',
  'minh-duc-ngoc-anh-vom-anh-kim',
  'minh-duc-phuong-anh-hoi-an',
  'minh-hoang-thao-nguyen-gau-tho',
  'minh-khanh-tuong-vy-hong-dao',
  'minh-khoi-ha-anh-thu-tinh-hoa-sao',
  'minh-khoi-ha-vy-suong-reu',
  'minh-khoi-khanh-linh',
  'minh-khoi-thao-nhi-giay-lua-ngoc-trai',
  'minh-khoi-thao-vy-mau-don',
  'minh-nhat-tra-my-chibi',
  'minh-quan-ha-vy-ky-uc-film',
  'minh-quan-thao-nhi-hong-phai',
  'minh-tri-ha-an-webtoon',
  'minh-triet-ngoc-mai-sen-hong',
  'minh-triet-nha-uyen-lua-trang-hoa-bi',
  'nhat-hoang-thanh-ha-cuon-thu',
  'nhat-minh-anh-thu-olive-dia-than',
  'nhat-minh-hong-nhung',
  'nhat-minh-thao-nhi-suong-hong',
  'quang-duy-ha-linh',
  'quang-huy-ngoc-han-vuon-hong-nhung',
  'quang-khai-ngoc-han-champagne',
  'quang-vinh-khanh-ngoc-dong-son',
  'quoc-anh-minh-ngoc-nhung-do-hop-nhan',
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
  'thoi-noi-be-mochi-1-tuoi',
  'tin-nong-het-e-breaking-news-24h',
  'tran-dat-nguyen-hang-vu-quy',
  'trung-kien-phuong-thao',
  'tuan-anh-minh-thu-khung-truc-hoa-dao',
  'tuan-anh-ngoc-mai',
  'tuan-anh-ngoc-mai-hong-nhung',
  'tuan-kiet-bao-tram-rung-thong',
  'tuan-kiet-nhu-quynh-story',
  'tuan-kiet-thanh-van-ao-dai',
  'tuan-kiet-thu-ha-cam-thach',
  'tuan-tu-hoang-yen',
  'van-nam-huyen-trang-navy',
  'world-tour-het-e-slay-toi-noc-2027',
]);

export function resolvePayloadRetailTemplate(
  payload: Partial<CardRecordPayload>,
  slugOverride?: string
): ServerRetailTemplateSpec | null {
  const cd = payload.customDesign as Record<string, unknown> | undefined;
  const rawBespokeId =
    cd && typeof cd.bespokeTemplateId === 'string' ? cd.bespokeTemplateId.trim() : '';
  if (rawBespokeId && RETAIL_TEMPLATE_CATALOG[rawBespokeId]) {
    return RETAIL_TEMPLATE_CATALOG[rawBespokeId];
  }

  // Also inspect bespokeData / oliveVinylData / gildedArchData / storybookConfig presence or coverLayout / slug aliases
  if (cd && cd.storybookConfig && typeof cd.storybookConfig === 'object') {
    return RETAIL_TEMPLATE_CATALOG['storybook-bear-bunny'];
  }
  if (cd && cd.gildedArchData && typeof cd.gildedArchData === 'object') {
    return RETAIL_TEMPLATE_CATALOG['gilded-moonlight-arch'];
  }
  if (cd && cd.oliveVinylData && typeof cd.oliveVinylData === 'object') {
    return RETAIL_TEMPLATE_CATALOG['olive-vinyl-botanical'];
  }
  if (cd && cd.bespokeData && typeof cd.bespokeData === 'object') {
    return RETAIL_TEMPLATE_CATALOG['flatlay-pearl-couture'];
  }

  const rawLayout = cd && typeof cd.coverLayout === 'string' ? cd.coverLayout.trim().toLowerCase() : '';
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
      return spec;
    }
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
  'vn-hoang-gia-do-ruou',
  'vn-vuon-hong-nhung-co-dien',
  'vn-do-hong-gap-ba',
  'vn-vu-quy-hoa-hong',
  'vn-ao-dai-do-son',
  'vn-hoa-mai-nam-bo',
]);

export const FREE_EXEMPT_ROYAL_NAMES = new Set<string>(
  [
    'Hoàng Gia Đỏ Rượu Vang — Ánh Kim',
    'Vườn Hồng Nhung — Cổ Điển Anh Quốc',
    'Hồng Nhung Gập Ba - Hạnh Phúc Viên Mãn',
    'Vu Quy Hoa Hồng Đỏ - Thiệp Gập Song Hỷ',
    'Áo Dài Đỏ Son - Bố Cục Hai Cột Cổ Điển',
    'Vu Quy Hoa Mai Vàng - Rộn Ràng Nam Bộ',
  ].map((n) => n.trim().toLowerCase())
);

export const VIP_COVER_LAYOUTS = new Set<string>([
  'arch-crimson',
  'birthday-champagne-gala',
  'birthday-rose-couture',
  'birthday-y2k-neon',
  'calligraphy-crimson',
  'cartoon-electric-cute',
  'cartoon-forest-spirit',
  'cartoon-pirate-wanted',
  'double-happiness-ivory',
  'genz-concert-slay',
  'genz-meme-groupchat',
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
  'vn-khung-truc-hoa-dao',
  'vn-khuynh-diep-suong-mai',
  'vn-kinh-mo-hoang-hon',
  'vn-kinh-mo-rung-thong',
  'vn-long-phung-son-mai',
  'vn-lua-trang-hoa-bi',
  'vn-luc-bao-vang-dong',
  'vn-nang-som-champagne',
  'vn-ngoi-nha-ren-hong',
  'vn-nhung-do-hop-nhan-3d',
  'vn-thanh-am-xanh-su',
  'vn-thiep-gau-tho-mau-nuoc',
  'vn-thiep-giay-lua-ngoc-trai',
  'vn-thiep-olive-dia-than',
  'vn-thiep-vom-anh-kim-cao-ngay',
  'vn-thiep-vuon-cam-tu-cau',
  'vn-vom-da-dia-trung-hai',
]);

export const VIP_TEMPLATE_NAMES = new Set<string>(
  [
    // Active Curated Storefront VIP templates
    'Hộp Nhẫn Nhung Đỏ — Sculptural Dark Velvet',
    'Phong Cách Cổ Điển 01',
    'Phong Cách Cổ Điển 02',
    'Ngọc Lục Bảo — Vàng Đồng Hoàng Kim',
    'Hiện Đại 02 — Bờ Biển Xanh Mát',
    'Rừng Thông Đà Lạt — Kính Khói Điện Ảnh',
    'Ngôi Nhà Cổ Tích — Ren Kem & Nơ Hồng',
    'Khung Trúc Hoa Đào — Bướm Vàng Nghệ Thuật',
    'Vòm Đá Ý — Vườn Hoa Địa Trung Hải',
    'Lụa Trắng Hoa Bi — Dấu Sáp Hoàng Kim',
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
    'Vòm Lụa Ánh Kim — Phong Bì Dập Nổi & Cào Ngày Cưới',
    'Chuyện Tình Gấu Nâu & Thỏ Trắng — Storybook Watercolor',
    'Vườn Cẩm Tú Cầu & Biệt Thự Cổ — Botanical Chateau',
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
  return VIP_ONLY_THEME_IDS.has(themeId.trim());
}

export function getPayloadVipRestriction(payload: Partial<CardRecordPayload>): string | null {
  const cd = payload.customDesign as Record<string, unknown> | undefined;
  const coverLayout =
    cd && typeof cd.coverLayout === 'string' ? cd.coverLayout.trim().toLowerCase() : '';
  const normalizedName =
    typeof payload.templateName === 'string' ? payload.templateName.trim().toLowerCase() : '';

  if (isVipTemplateName(payload.templateName)) {
    return `mẫu thiệp VIP "${payload.templateName?.trim()}"`;
  }
  if (coverLayout && isVipCoverLayout(coverLayout)) {
    return `bố cục thiệp VIP "${coverLayout}"`;
  }

  const isFreeExemptRoyal =
    payload.themeId === 'royal-crimson' &&
    (FREE_EXEMPT_ROYAL_LAYOUTS.has(coverLayout) || FREE_EXEMPT_ROYAL_NAMES.has(normalizedName));

  if (isVipOnlyThemeId(payload.themeId) && !isFreeExemptRoyal) {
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
