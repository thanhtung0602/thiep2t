import { FULL_TEMPLATE_CATALOG } from '../data/templateCatalog';
import {
  BespokeTemplateId,
  FlatLayPearlBespokeData,
  TemplateCoverLayout,
  WeddingCardData,
  WeddingTimelineItem,
} from '../types/wedding';

export interface BespokeTemplateMeta {
  id: BespokeTemplateId;
  code: string;
  name: string;
  tagline: string;
  coverLayout: TemplateCoverLayout;
  retailPriceVnd: number;
  highlights: string[];
}

export function formatVndPrice(amountVnd: number): string {
  return `${Math.round(amountVnd).toLocaleString('vi-VN')}đ`;
}

export function formatVndShort(amountVnd: number): string {
  if (amountVnd >= 1000 && amountVnd % 1000 === 0) {
    return `${Math.round(amountVnd / 1000)}K`;
  }
  return formatVndPrice(amountVnd);
}

/**
 * Registry of completely standalone bespoke templates.
 * Each bespoke template bypasses the standard WeddingCardView layout, opens in its own
 * dedicated BespokeStudioEditor, and can be sold individually in the Retail Showcase section.
 */
export const BESPOKE_TEMPLATE_REGISTRY: Record<BespokeTemplateId, BespokeTemplateMeta> = {
  'flatlay-pearl-couture': {
    id: 'flatlay-pearl-couture',
    code: 'T2T-019',
    name: 'Giấy Lụa Ngọc Trai — Flat-Lay Hoa Trắng',
    tagline: 'Thiệp giấy cotton dập nổi, thẻ oval tua rua vàng, RSVP trượt ngang & xe cưới cổ điển',
    coverLayout: 'vn-thiep-giay-lua-ngoc-trai',
    retailPriceVnd: 349000,
    highlights: [
      'Bìa phong bì vừa khít 1 màn hình & xe cưới cổ điển lướt mở thiệp',
      'Bố cục Flat-Lay 8 cảnh độc bản, hiệu ứng lấy nét mờ sang rõ',
      'Trình chỉnh sửa riêng: chạm sửa chữ & đổi 3 ảnh Polaroid trực tiếp',
      'Tải nhạc nền MP3 riêng, phong bì RSVP trượt ngang & hộp quà VietQR',
    ],
  },
};

const LAYOUT_TO_BESPOKE_ID: Partial<Record<TemplateCoverLayout, BespokeTemplateId>> = {
  'vn-thiep-giay-lua-ngoc-trai': 'flatlay-pearl-couture',
};

export function resolveBespokeTemplateId(
  card?: Pick<WeddingCardData, 'templateName' | 'slug' | 'customDesign'> | null
): BespokeTemplateId | null {
  if (!card) return null;

  const explicitId = card.customDesign?.bespokeTemplateId;
  if (explicitId && explicitId in BESPOKE_TEMPLATE_REGISTRY) {
    return explicitId;
  }

  const matched = FULL_TEMPLATE_CATALOG.find(
    (tpl) => tpl.name === card.templateName || tpl.slug === card.slug
  );
  if (matched?.coverLayout && LAYOUT_TO_BESPOKE_ID[matched.coverLayout]) {
    return LAYOUT_TO_BESPOKE_ID[matched.coverLayout] ?? null;
  }

  return null;
}

export function isBespokeTemplateLayout(layout?: TemplateCoverLayout | null): boolean {
  if (!layout) return false;
  return Boolean(LAYOUT_TO_BESPOKE_ID[layout]);
}

export const DEFAULT_FLATLAY_TIMELINE: WeddingTimelineItem[] = [
  { id: 'fl-1', time: '14:30', title: 'Đón khách & Chụp ảnh', icon: 'camera' },
  { id: 'fl-2', time: '15:00', title: 'Tiệc trà chào mừng', icon: 'wine' },
  { id: 'fl-3', time: '15:30', title: 'Nghi thức Lễ Thành Hôn', icon: 'rings' },
  { id: 'fl-4', time: '17:00', title: 'Cocktail & Lưu giữ khoảnh khắc', icon: 'heart' },
  { id: 'fl-5', time: '18:30', title: 'Dạ tiệc tối thân mật', icon: 'utensils' },
  { id: 'fl-6', time: '21:00', title: 'Khiêu vũ & Chung vui', icon: 'music' },
];

export function resolveFlatLayPearlData(card: WeddingCardData): Required<FlatLayPearlBespokeData> {
  const saved = card.customDesign?.bespokeData ?? {};
  const primaryEvent = card.events[0];
  const fallbackVenueName = primaryEvent?.venueName || 'ROSEWOOD PAVILION — THẢO ĐIỀN';
  const fallbackAddress =
    primaryEvent?.address || '28 NGUYỄN VĂN HƯỞNG, THẢO ĐIỀN, TP. THỦ ĐỨC, TP. HCM';
  const fallbackMapUrl =
    primaryEvent?.mapUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${fallbackVenueName} ${fallbackAddress}`
    )}`;

  // Format clean date line from weddingDateDisplay if not customized
  const cleanDateLine =
    saved.heroDateLine ??
    (card.weddingDateDisplay
      ? card.weddingDateDisplay.replace(/^[^,]+,\s*/u, '').toUpperCase()
      : '08 THÁNG 08, 2027');

  const cleanTimeLine =
    saved.heroTimeLine ??
    (card.weddingTimeDisplay ? `VÀO LÚC ${card.weddingTimeDisplay}` : 'VÀO LÚC 15:30');

  return {
    envelopeIntroText: saved.envelopeIntroText ?? 'TRÂN TRỌNG KÍNH MỜI TỪ',
    envelopeOpenLabel: saved.envelopeOpenLabel ?? 'MỞ THIỆP MỜI',
    envelopeCreditText: saved.envelopeCreditText ?? 'THIỆP 2T • HAUTE COUTURE © 2026',
    connectorWord: saved.connectorWord ?? 'và',
    showVintageCarTransition: saved.showVintageCarTransition ?? true,

    heroEyebrow: saved.heroEyebrow ?? 'LỄ THÀNH HÔN CỦA',
    heroDateLine: cleanDateLine,
    heroTimeLine: cleanTimeLine,
    heroVenueLines: saved.heroVenueLines ?? `${fallbackVenueName}\n${fallbackAddress}`,

    envelopePolaroidUrl:
      saved.envelopePolaroidUrl ||
      card.heroPhotoUrl ||
      '/images/vn-wedding/couple-studio-ivory.webp',
    polaroidTopUrl:
      saved.polaroidTopUrl ||
      card.gallery[1] ||
      '/images/vn-wedding/couple-garden-sunlight.webp',
    polaroidBottomUrl:
      saved.polaroidBottomUrl ||
      card.gallery[2] ||
      '/images/vn-wedding/couple-dalat-pine.webp',

    topOvalLine1: saved.topOvalLine1 ?? 'BÊN NHAU LÀ',
    topOvalScript: saved.topOvalScript ?? 'hạnh phúc',
    topOvalLine2: saved.topOvalLine2 ?? 'TRỌN VẸN NHẤT',

    bottomOvalLine1: saved.bottomOvalLine1 ?? 'CÙNG ĐÓN CHÀO',
    bottomOvalScript: saved.bottomOvalScript ?? 'khởi đầu',
    bottomOvalLine2: saved.bottomOvalLine2 ?? 'CỦA MÃI MÃI',

    storyPrefix: saved.storyPrefix ?? 'CHUYỆN',
    storyScript: saved.storyScript ?? 'tình yêu',
    storySuffix: saved.storySuffix ?? 'ĐÔI TA',

    rsvpScriptHeading: saved.rsvpScriptHeading ?? 'Rsvp',
    rsvpButtonLabel: saved.rsvpButtonLabel ?? 'NHẤN VÀO ĐÂY',
    rsvpSubLine1: saved.rsvpSubLine1 ?? 'SỰ HIỆN DIỆN CỦA BẠN LÀ',
    rsvpSubScript: saved.rsvpSubScript ?? 'niềm hạnh phúc',
    rsvpSubLine2: saved.rsvpSubLine2 ?? 'CỦA CHÚNG MÌNH',

    countdownEyebrow: saved.countdownEyebrow ?? 'ĐẾM NGƯỢC',
    countdownScript: saved.countdownScript ?? 'ngày chung đôi',

    timelineEyebrow: saved.timelineEyebrow ?? 'LỊCH TRÌNH',
    timelineScript: saved.timelineScript ?? 'ngày cưới',

    circleInfoBlocks:
      saved.circleInfoBlocks && saved.circleInfoBlocks.length > 0
        ? saved.circleInfoBlocks
        : [
            {
              id: 'info-1',
              heading: 'LƯU TRÚ',
              body: 'CHÚNG MÌNH GỢI Ý KHÁCH SẠN KHU VỰC THẢO ĐIỀN HOẶC QUẬN 1 ĐỂ THUẬN TIỆN DI CHUYỂN.',
            },
            {
              id: 'info-2',
              heading: 'DI CHUYỂN',
              body: 'SẢNH TIỆC CÓ BÃI ĐỖ XE RỘNG RÃI VÀ HỖ TRỢ ĐƯA ĐÓN NẾU BẠN GHI CHÚ TRONG RSVP.',
            },
            {
              id: 'info-3',
              heading: 'TRANG PHỤC',
              body: 'TRANG PHỤC DẠ TIỆC THANH LỊCH TÔNG TRẮNG, KEM, BE HOẶC XANH Ô LIU NHẸ NHÀNG.',
            },
          ],

    venueTagTitle: saved.venueTagTitle ?? fallbackVenueName,
    venueTagAddress: saved.venueTagAddress ?? fallbackAddress,
    venueDirectionsLabel: saved.venueDirectionsLabel ?? 'CHỈ ĐƯỜNG',
    venueMapUrl: saved.venueMapUrl ?? fallbackMapUrl,

    giftsScriptHeading: saved.giftsScriptHeading ?? 'Quà mừng',
    giftsNoteText:
      saved.giftsNoteText ?? 'VỚI TẤT CẢ SỰ TRÂN QUÝ,\nCHÚNG MÌNH XIN GỬI HỘP MỪNG CƯỚI TẠI ĐÂY.',

    backToEnvelopeLabel: saved.backToEnvelopeLabel ?? 'QUAY LẠI PHONG BÌ',
  };
}
