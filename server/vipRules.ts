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
};

export function resolvePayloadRetailTemplate(
  payload: Partial<CardRecordPayload>
): ServerRetailTemplateSpec | null {
  const cd = payload.customDesign as Record<string, unknown> | undefined;
  const rawBespokeId =
    cd && typeof cd.bespokeTemplateId === 'string' ? cd.bespokeTemplateId.trim() : '';
  if (rawBespokeId && RETAIL_TEMPLATE_CATALOG[rawBespokeId]) {
    return RETAIL_TEMPLATE_CATALOG[rawBespokeId];
  }

  const normalizedName =
    typeof payload.templateName === 'string' ? payload.templateName.trim().toLowerCase() : '';
  if (normalizedName) {
    for (const spec of Object.values(RETAIL_TEMPLATE_CATALOG)) {
      if (
        spec.name.toLowerCase() === normalizedName ||
        spec.aliases.some((alias) => normalizedName === alias || normalizedName.includes(alias))
      ) {
        return spec;
      }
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

export const VIP_TEMPLATE_NAMES = new Set<string>(
  [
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

export function isVipOnlyThemeId(themeId?: string | null): boolean {
  if (!themeId || typeof themeId !== 'string') return false;
  return VIP_ONLY_THEME_IDS.has(themeId.trim());
}

export function getPayloadVipRestriction(payload: Partial<CardRecordPayload>): string | null {
  if (isVipTemplateName(payload.templateName)) {
    return `mẫu thiệp VIP "${payload.templateName?.trim()}"`;
  }
  if (isVipOnlyThemeId(payload.themeId)) {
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
  const cd = payload.customDesign as Record<string, unknown> | undefined;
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
