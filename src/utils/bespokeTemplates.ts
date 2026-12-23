import { FULL_TEMPLATE_CATALOG } from '../data/templateCatalog';
import { sanitizeExternalUrl } from './slugify';
import {
  BespokeTemplateId,
  FlatLayPearlBespokeData,
  GildedArchBespokeData,
  OliveVinylBespokeData,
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
  'olive-vinyl-botanical': {
    id: 'olive-vinyl-botanical',
    code: 'T2T-020',
    name: 'Phong Bì Ô-Liu & Đĩa Than — Botanical Vinyl',
    tagline: 'Phong bì xanh ô-liu dấu sáp đồng, đĩa than xoay phát nhạc thật, sổ lưu bút vòm cong & lịch trái tim',
    coverLayout: 'vn-thiep-olive-dia-than',
    retailPriceVnd: 139000,
    highlights: [
      'Phong bì giấy xanh ô-liu ép dấu sáp đồng mở tung ảnh Polaroid & đĩa than',
      'Trình phát nhạc đĩa than xoay thật theo nhạc nền cưới hoặc MP3 tải lên',
      'Thẻ báo tin nhà trai – nhà gái, vòm sổ lưu bút RSVP & lịch tháng vẽ tim',
      'Mừng cưới VietQR riêng Chú Rể / Cô Dâu & đếm ngược trực tiếp trên ảnh cuối',
    ],
  },
  'gilded-moonlight-arch': {
    id: 'gilded-moonlight-arch',
    code: 'T2T-021',
    name: 'Vòm Lụa Ánh Kim — Phong Bì Dập Nổi & Cào Ngày Cưới',
    tagline:
      'Phong bì dập nổi phát sáng viền vàng, vòm cổng Đông Dương hoa trà, cào thẻ lá vàng mở ngày cưới & Dress Code',
    coverLayout: 'vn-thiep-vom-anh-kim-cao-ngay',
    retailPriceVnd: 119000,
    highlights: [
      'Phong bì lụa kem dập nổi hoa mộc lan với hiệu ứng tia sáng vàng lan dọc nếp gấp',
      'Trải nghiệm cào thẻ lá vàng thật bằng tay để hé lộ Ngày / Tháng / Năm cưới',
      'Vòm cổng Đông Dương sang trọng, lịch trình đối xứng, bản đồ khung vàng & Dress Code',
      'Studio riêng chạm sửa trực tiếp, nhạc YouTube/Spotify, RSVP & hộp mừng cưới VietQR',
    ],
  },
  'storybook-bear-bunny': {
    id: 'storybook-bear-bunny',
    code: 'T2T-022',
    name: 'Chuyện Tình Gấu Nâu & Thỏ Trắng — Storybook Watercolor',
    tagline:
      '10 khung tranh màu nước vẽ tay Gấu Nâu & Thỏ Trắng, giấy mỹ thuật ngà ấm, bưu thiếp RSVP tem trái tim & hộp mừng cưới VietQR',
    coverLayout: 'vn-thiep-gau-tho-mau-nuoc',
    retailPriceVnd: 149000,
    highlights: [
      '10 tranh minh họa màu nước vẽ tay Gấu Nâu & Thỏ Trắng xuyên suốt từng cảnh thiệp',
      'Nền giấy mỹ thuật ngà ấm, nét vẽ mực mảnh, máy bay giấy & dây leo thảo mộc',
      'Bưu thiếp xác nhận tham dự (RSVP) có tem thư trái tim, album khung chỉ khâu & Lightbox',
      'Chỉnh sửa trực tiếp trong Studio, nhạc YouTube/Spotify, Google Maps & VietQR trọn đời',
    ],
  },
  'botanical-chateau': {
    id: 'botanical-chateau',
    code: 'T2T-023',
    name: 'Vườn Cẩm Tú Cầu & Biệt Thự Cổ — Botanical Chateau',
    tagline:
      'Phong bì xanh chàm dập nổi mộc lan & dấu sáp vàng, vòm hoa cẩm tú cầu, thực đơn bàn tiệc lụa xanh, xe cổ điển, Q&A & VietQR',
    coverLayout: 'vn-thiep-vuon-cam-tu-cau',
    retailPriceVnd: 199000,
    highlights: [
      'Phong bì xanh chàm dập nổi hoa mộc lan & dấu sáp vàng champagne mở lật 3D mượt mà',
      'Bố cục tạp chí kiến trúc 10 khối: vòm hoa đài phun nước, 3 địa điểm, lịch trình & thực đơn bàn tiệc',
      'Minh họa xe cưới cổ điển xanh pastel, biệt thự cổ, Dress Code 6 khách mời & mục Hỏi đáp',
      'Chỉnh sửa trực tiếp trong Studio, nhạc YouTube/Spotify, Google Maps, RSVP & VietQR trọn đời',
    ],
  },
};

const LAYOUT_TO_BESPOKE_ID: Partial<Record<TemplateCoverLayout, BespokeTemplateId>> = {
  'vn-thiep-giay-lua-ngoc-trai': 'flatlay-pearl-couture',
  'vn-thiep-olive-dia-than': 'olive-vinyl-botanical',
  'vn-thiep-vom-anh-kim-cao-ngay': 'gilded-moonlight-arch',
  'vn-thiep-gau-tho-mau-nuoc': 'storybook-bear-bunny',
  'vn-thiep-vuon-cam-tu-cau': 'botanical-chateau',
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
    venueMapUrl: sanitizeExternalUrl(saved.venueMapUrl ?? fallbackMapUrl),

    giftsScriptHeading: saved.giftsScriptHeading ?? 'Quà mừng',
    giftsNoteText:
      saved.giftsNoteText ?? 'VỚI TẤT CẢ SỰ TRÂN QUÝ,\nCHÚNG MÌNH XIN GỬI HỘP MỪNG CƯỚI TẠI ĐÂY.',

    backToEnvelopeLabel: saved.backToEnvelopeLabel ?? 'QUAY LẠI PHONG BÌ',
  };
}

export function resolveOliveVinylData(card: WeddingCardData): Required<OliveVinylBespokeData> {
  const saved = card.customDesign?.oliveVinylData ?? {};
  const ceremonyEvent = card.events[0];
  const receptionEvent = card.events[1] || card.events[0];

  const parsedDate = card.targetIsoDate ? new Date(card.targetIsoDate) : null;
  const validDate = parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : null;
  const dottedDate = validDate
    ? `${String(validDate.getDate()).padStart(2, '0')}.${String(validDate.getMonth() + 1).padStart(2, '0')}.${validDate.getFullYear()}`
    : '19.07.2026';

  const fallbackVenue = receptionEvent?.venueName || 'Tư Gia Nhà Gái';
  const fallbackAddr = receptionEvent?.address || card.bride.familyAddress || 'TP. Hà Nội';
  const fallbackMap =
    receptionEvent?.mapUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${fallbackVenue} ${fallbackAddr}`
    )}`;

  return {
    envelopeHintText: saved.envelopeHintText ?? 'CHẠM VÀO DẤU SÁP ĐỂ MỞ THIỆP',
    saveTheDateLabel: saved.saveTheDateLabel ?? 'SAVE THE DATE',
    pillTitleText: saved.pillTitleText ?? 'Thiệp Mời Cưới',
    announcementEyebrow: saved.announcementEyebrow ?? 'TRÂN TRỌNG BÁO TIN\nLỄ THÀNH HÔN CỦA CHÚNG TÔI',
    ceremonySectionLabel: saved.ceremonySectionLabel ?? 'LỄ THÀNH HÔN',
    ceremonyTimeLine:
      saved.ceremonyTimeLine ??
      `Lúc ${ceremonyEvent?.time || card.weddingTimeDisplay || '11:00'}`,
    receptionSectionLabel: saved.receptionSectionLabel ?? 'TIỆC MỪNG LỄ THÀNH HÔN',
    receptionDateLine: saved.receptionDateLine ?? dottedDate,
    receptionLunarLine: saved.receptionLunarLine ?? `(${card.lunarDateDisplay || 'Tức ngày 06 tháng 06 năm Bính Ngọ'})`,
    receptionTimeLine:
      saved.receptionTimeLine ??
      `Vào lúc ${receptionEvent?.time || card.weddingTimeDisplay || '11 giờ 00'} • ${
        card.weddingDateDisplay?.split(',')[0] || 'Chủ Nhật'
      }`,
    receptionVenueName: saved.receptionVenueName ?? fallbackVenue,
    receptionAddress: saved.receptionAddress ?? fallbackAddr,
    receptionMapUrl: sanitizeExternalUrl(saved.receptionMapUrl ?? fallbackMap),
    mapButtonLabel: saved.mapButtonLabel ?? 'XEM HƯỚNG DẪN',
    storyQuoteText:
      saved.storyQuoteText ??
      'Hôn nhân không phải là điểm đến,\nmà là hành trình tuyệt đẹp chúng ta cùng nhau bước đi...',
    guestbookTitle: saved.guestbookTitle ?? 'Sổ lưu bút',
    guestbookSubtitle:
      saved.guestbookSubtitle ??
      'Đám cưới sẽ trọn vẹn và ý nghĩa hơn khi có sự hiện diện và lời chúc phúc của bạn.\nHãy xác nhận tham dự để chúng mình chuẩn bị đón tiếp thật chu đáo nhé!',
    giftSectionTitle: saved.giftSectionTitle ?? 'Gửi mừng cưới',
    giftSectionSubtitle:
      saved.giftSectionSubtitle ??
      'Cảm ơn tất cả tình cảm quý báu của cô dì chú bác, bạn bè và anh chị em',
    countdownLabel: saved.countdownLabel ?? 'Chỉ còn',
    closingNoteText:
      saved.closingNoteText ??
      'Ngày vui của chúng mình trở nên trọn vẹn hơn bao giờ hết nhờ sự hiện diện và những lời chúc ấm áp của mọi người. Yêu thương thật nhiều!',
    thankYouScript: saved.thankYouScript ?? 'Thank You!',
  };
}

export const DEFAULT_GILDED_ARCH_TIMELINE: WeddingTimelineItem[] = [
  { id: 'ga-1', time: '17:30', title: 'Đón Khách & Tiệc Trà Chào Mừng', icon: 'camera' },
  { id: 'ga-2', time: '18:15', title: 'Nghi Thức Lễ Thành Hôn', icon: 'rings' },
  { id: 'ga-3', time: '19:00', title: 'Khai Tiệc & Nâng Ly Chúc Phúc', icon: 'utensils' },
  { id: 'ga-4', time: '20:30', title: 'Giao Lưu Âm Nhạc & Khiêu Vũ', icon: 'music' },
];

export const DEFAULT_GILDED_DRESS_CODE_COLORS = [
  '#F5EFE6',
  '#E6D3B3',
  '#E8C6C8',
  '#C9D6C3',
  '#C8B5A6',
];

export function resolveGildedArchData(card: WeddingCardData): Required<GildedArchBespokeData> {
  const saved = card.customDesign?.gildedArchData ?? {};
  const primaryEvent = card.events[1] || card.events[0];
  const fallbackVenue = primaryEvent?.venueName || 'Sảnh Lụa Hoàng Kim — Grand Indochine Palace';
  const fallbackAddr =
    primaryEvent?.address || card.bride.familyAddress || '128 Điện Biên Phủ, Quận 1, TP. Hồ Chí Minh';
  const fallbackMap =
    primaryEvent?.mapUrl && primaryEvent.mapUrl !== '#'
      ? primaryEvent.mapUrl
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${fallbackVenue} ${fallbackAddr}`
        )}`;

  const savedColors = Array.isArray(saved.dressCodeColors)
    ? saved.dressCodeColors.filter(
        (c): c is string => typeof c === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(c)
      )
    : [];

  return {
    envelopeHintText: saved.envelopeHintText ?? 'CHẠM DẤU SÁP ÁNH KIM ĐỂ MỞ THIỆP',
    heroEyebrow: saved.heroEyebrow ?? 'TRÂN TRỌNG KÍNH MỜI • LỄ THÀNH HÔN CỦA',
    scrollCueText: saved.scrollCueText ?? 'Cuộn xuống để cào mở ngày cưới',
    scratchSectionTitle: saved.scratchSectionTitle ?? 'Ngày Trọng Đại',
    scratchInstructionText: saved.scratchInstructionText ?? 'Cào lớp nhũ vàng để hé lộ ngày cưới',
    proclamationEyebrow:
      saved.proclamationEyebrow ?? 'TRÂN TRỌNG BÁO TIN\nLỄ THÀNH HÔN CỦA HAI CON CHÚNG TÔI',
    proclamationBody:
      saved.proclamationBody ??
      'Sự hiện diện và lời chúc phúc của Quý khách là niềm vinh hạnh lớn lao, góp phần làm nên một buổi tối ngập tràn yêu thương và kỷ niệm đáng nhớ của gia đình chúng tôi.',
    timelineTitle: saved.timelineTitle ?? 'Lịch Trình Hôn Lễ',
    countdownTitle: saved.countdownTitle ?? 'Đếm Ngược Khoảnh Khắc Hạnh Phúc',
    venueSectionTitle: saved.venueSectionTitle ?? 'Địa Điểm Tổ Chức',
    venueName: saved.venueName ?? fallbackVenue,
    venueAddress: saved.venueAddress ?? fallbackAddr,
    venuePhotoUrl: saved.venuePhotoUrl ?? '/images/landing-wedding-venue-bg.webp',
    venueMapUrl: sanitizeExternalUrl(saved.venueMapUrl ?? fallbackMap),
    mapButtonLabel: saved.mapButtonLabel ?? 'Mở chỉ đường Google Maps',
    dressCodeTitle: saved.dressCodeTitle ?? 'Trang Phục Dự Tiệc',
    dressCodeSubtitle:
      saved.dressCodeSubtitle ??
      'Trân trọng gợi ý Quý khách diện trang phục thanh lịch theo bảng sắc màu trang nhã dưới đây',
    dressCodeNote:
      saved.dressCodeNote ??
      'Gợi ý tông Kem Ngà, Vàng Champagne, Hồng Phấn, Xanh Khuynh Diệp hoặc Nâu Latte dịu nhẹ để hòa cùng không gian buổi tiệc.',
    dressCodeColors: savedColors.length > 0 ? savedColors : DEFAULT_GILDED_DRESS_CODE_COLORS,
    albumTitle: saved.albumTitle ?? 'Khoảnh Khắc Yêu Thương',
    guestbookTitle: saved.guestbookTitle ?? 'Xác Nhận & Lời Chúc',
    guestbookSubtitle:
      saved.guestbookSubtitle ??
      'Hãy xác nhận tham dự và gửi đôi lời chúc phúc để chúng mình đón tiếp bạn thật chu đáo nhé!',
    giftSectionTitle: saved.giftSectionTitle ?? 'Hộp Quà Mừng Cưới',
    giftSectionSubtitle:
      saved.giftSectionSubtitle ??
      'Tình cảm và sự hiện diện của bạn là món quà quý giá nhất đối với chúng mình.',
    backToEnvelopeLabel: saved.backToEnvelopeLabel ?? 'Xem lại bìa phong bì ánh kim',
  };
}
