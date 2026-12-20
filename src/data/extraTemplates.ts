import { TemplateItem, ThemeId, WeddingCardData } from '../types/wedding';
import {
  DEFAULT_WEDDING_CARD,
  DEFAULT_WEDDING_TIMELINE,
  EVENING_WEDDING_TIMELINE,
} from './sampleData';

interface CustomCoupleSeed {
  slug: string;
  templateName: string;
  themeId: ThemeId;
  groomFull: string;
  groomShort: string;
  groomFather: string;
  groomMother: string;
  groomAddress: string;
  brideFull: string;
  brideShort: string;
  brideFather: string;
  brideMother: string;
  brideAddress: string;
  heroPhotoUrl: string;
  dateDisplay: string;
  timeDisplay: string;
  lunarDisplay: string;
  isoDate: string;
  storyTitle: string;
  storyText: string;
  venueName: string;
  venueAddress: string;
  mapQuery: string;
  isEvening?: boolean;
  isVip?: boolean;
}

const GROOM_PORTRAITS = [
  '/images/vn-wedding/groom-vest-classic.webp',
  '/images/vn-wedding/groom-vest-ivory.webp',
  '/images/vn-wedding/groom-aodai-red.webp',
  '/images/vn-wedding/groom-aodai-ivory.webp',
];

const BRIDE_PORTRAITS = [
  '/images/vn-wedding/bride-gown-garden.webp',
  '/images/vn-wedding/bride-aodai-red.webp',
  '/images/vn-wedding/bride-aodai-ivory.webp',
  '/images/vn-wedding/bride-gown-classic.webp',
];

function pickPortrait(list: string[], key: string): string {
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return list[hash % list.length];
}

export function buildCardPreset(seed: CustomCoupleSeed): WeddingCardData {
  return {
    ...DEFAULT_WEDDING_CARD,
    slug: seed.slug,
    themeId: seed.themeId,
    templateName: seed.templateName,
    isVip: seed.isVip,
    groom: {
      ...DEFAULT_WEDDING_CARD.groom,
      fullName: seed.groomFull,
      shortName: seed.groomShort,
      fatherName: seed.groomFather,
      motherName: seed.groomMother,
      familyAddress: seed.groomAddress,
      avatarUrl: pickPortrait(GROOM_PORTRAITS, seed.slug),
    },
    bride: {
      ...DEFAULT_WEDDING_CARD.bride,
      fullName: seed.brideFull,
      shortName: seed.brideShort,
      fatherName: seed.brideFather,
      motherName: seed.brideMother,
      familyAddress: seed.brideAddress,
      avatarUrl: pickPortrait(BRIDE_PORTRAITS, seed.slug),
    },
    heroPhotoUrl: seed.heroPhotoUrl,
    weddingDateDisplay: seed.dateDisplay,
    weddingTimeDisplay: seed.timeDisplay,
    lunarDateDisplay: seed.lunarDisplay,
    targetIsoDate: seed.isoDate,
    loveStoryTitle: seed.storyTitle,
    loveStoryText: seed.storyText,
    events: [
      {
        id: 'vu-quy',
        title: 'Lễ Vu Quy',
        time: seed.isEvening ? '14:30' : '08:30',
        date: seed.dateDisplay,
        lunarDate: seed.lunarDisplay,
        venueName: 'Tư gia Nhà Gái',
        address: seed.brideAddress,
        mapUrl: `https://maps.google.com/?q=${encodeURIComponent(seed.brideAddress)}`,
      },
      {
        id: 'thanh-hon',
        title: 'Lễ Thành Hôn',
        time: seed.isEvening ? '17:00' : '10:00',
        date: seed.dateDisplay,
        lunarDate: seed.lunarDisplay,
        venueName: 'Tư gia Nhà Trai',
        address: seed.groomAddress,
        mapUrl: `https://maps.google.com/?q=${encodeURIComponent(seed.groomAddress)}`,
      },
      {
        id: 'tiec-cuoi',
        title: 'Tiệc Cưới Chung Vui',
        time: seed.timeDisplay,
        date: seed.dateDisplay,
        lunarDate: seed.lunarDisplay,
        venueName: seed.venueName,
        address: seed.venueAddress,
        mapUrl: `https://maps.google.com/?q=${encodeURIComponent(seed.mapQuery)}`,
      },
    ],
    timeline: seed.isEvening ? EVENING_WEDDING_TIMELINE : DEFAULT_WEDDING_TIMELINE,
  };
}

// 7 curated editorial wedding card presets
const EXTRA_SEEDS: (CustomCoupleSeed & {
  id: string;
  category: TemplateItem['category'];
  categoryLabel: string;
  tags: string[];
  coverLayout: TemplateItem['coverLayout'];
  badge?: string;
  subtitle: string;
})[] = [
  {
    id: 'tpl-newspaper-vogue',
    slug: 'trung-kien-phuong-thao',
    templateName: 'Báo Cưới Đen Trắng - Cổ Điển',
    subtitle: 'Bố cục trang nhất nhật báo tình yêu đen trắng cá tính chuẩn tạp chí',
    category: 'modern',
    categoryLabel: 'Hiện đại Tối giản',
    tags: ['Báo cưới', 'Đen trắng'],
    coverLayout: 'newspaper-vogue',
    themeId: 'monochrome-noir',
    badge: 'Mới',
    isVip: true,
    groomFull: 'Lê Trung Kiên',
    groomShort: 'Trung Kiên',
    groomFather: 'Ông Lê Minh Hải',
    groomMother: 'Bà Đặng Thu Trang',
    groomAddress: 'Phố Tràng Thi, Hoàn Kiếm, Hà Nội',
    brideFull: 'Vũ Phương Thảo',
    brideShort: 'Phương Thảo',
    brideFather: 'Ông Vũ Quang Huy',
    brideMother: 'Bà Nguyễn Kim Dung',
    brideAddress: 'Phố Hai Bà Trưng, Hoàn Kiếm, Hà Nội',
    heroPhotoUrl:
      '/images/vn-wedding/couple-aodai-ivory.webp',
    dateDisplay: 'Thứ Bảy, 27 Tháng 02, 2027',
    timeDisplay: '18:00',
    lunarDisplay: 'Ngày 22 Tháng Giêng năm Đinh Mùi',
    isoDate: '2027-02-27T18:00:00+07:00',
    storyTitle: 'Ấn Bản Đặc Biệt: Chuyện Tình Phố Cổ',
    storyText:
      'Từ những buổi cà phê sáng cuối tuần trên phố Tràng Thi, chúng mình đã viết nên trang báo đẹp nhất cuộc đời bằng sự đồng điệu và chân thành.',
    venueName: 'Khách sạn Apricot Hà Nội',
    venueAddress: '136 Hàng Trống, Hoàn Kiếm, Hà Nội',
    mapQuery: 'Apricot Hotel Hanoi',
    isEvening: true,
  },
  {
    id: 'tpl-wax-seal-kraft',
    slug: 'nhat-minh-hong-nhung',
    templateName: 'Giấy Kraft Nâu & Sáp Đỏ',
    subtitle: 'Chất liệu giấy kraft nâu mộc mạc kết hợp dấu sáp đỏ cổ điển',
    category: 'floral',
    categoryLabel: 'Sân vườn / Floral',
    tags: ['Giấy Kraft', 'Dấu sáp đỏ'],
    coverLayout: 'wax-seal-kraft',
    themeId: 'espresso-brown',
    isVip: false,
    groomFull: 'Trần Nhật Minh',
    groomShort: 'Nhật Minh',
    groomFather: 'Ông Trần Văn Tiến',
    groomMother: 'Bà Hoàng Bích Loan',
    groomAddress: 'Đường Hùng Vương, Phường 9, Đà Lạt',
    brideFull: 'Nguyễn Hồng Nhung',
    brideShort: 'Hồng Nhung',
    brideFather: 'Ông Nguyễn Quốc Việt',
    brideMother: 'Bà Phạm Thanh Nga',
    brideAddress: 'Đường Bùi Thị Xuân, Phường 2, Đà Lạt',
    heroPhotoUrl:
      '/images/vn-wedding/couple-dalat-pine.webp',
    dateDisplay: 'Chủ Nhật, 07 Tháng 03, 2027',
    timeDisplay: '11:30',
    lunarDisplay: 'Ngày 30 Tháng Giêng năm Đinh Mùi',
    isoDate: '2027-03-07T11:30:00+07:00',
    storyTitle: 'Bức Thư Tay Dưới Rừng Thông',
    storyText:
      'Một lá thư niêm phong bằng sáp đỏ giữa tiết trời se lạnh Đà Lạt, đánh dấu ngày hai trái tim chính thức chung một mái ấm.',
    venueName: 'Dalat Palace Heritage Hotel',
    venueAddress: '02 Trần Phú, Phường 3, TP. Đà Lạt',
    mapQuery: 'Dalat Palace Heritage Hotel',
  },
  {
    id: 'tpl-window-frame-cream',
    slug: 'huu-phuoc-diem-my',
    templateName: 'Khung Cửa Sổ 4 Ô - Kem Sữa',
    subtitle: 'Thiết kế khung cửa vòm 4 ô ảnh ghép độc đáo trên nền kem sữa ấm áp',
    category: 'modern',
    categoryLabel: 'Hiện đại Tối giản',
    tags: ['4 ô ảnh', 'Kem sữa'],
    coverLayout: 'window-frame-cream',
    themeId: 'modern-ivory',
    badge: 'Mới',
    isVip: false,
    groomFull: 'Phạm Hữu Phước',
    groomShort: 'Hữu Phước',
    groomFather: 'Ông Phạm Văn Tài',
    groomMother: 'Bà Lê Ngọc Hạnh',
    groomAddress: 'Đường Thùy Vân, TP. Vũng Tàu',
    brideFull: 'Huỳnh Diễm My',
    brideShort: 'Diễm My',
    brideFather: 'Ông Huỳnh Minh Trí',
    brideMother: 'Bà Võ Thị Thu Thủy',
    brideAddress: 'Đường Ba Cu, TP. Vũng Tàu',
    heroPhotoUrl:
      '/images/vn-wedding/couple-garden-sunlight.webp',
    dateDisplay: 'Thứ Bảy, 13 Tháng 03, 2027',
    timeDisplay: '18:00',
    lunarDisplay: 'Ngày 06 Tháng Hai năm Đinh Mùi',
    isoDate: '2027-03-13T18:00:00+07:00',
    storyTitle: 'Bốn Mùa Bên Nhau',
    storyText:
      'Bốn khung hình nhỏ lưu giữ trọn vẹn bốn mùa Xuân Hạ Thu Đông từ lúc mới quen cho tới ngày về chung một nhà.',
    venueName: 'The Imperial Hotel Vũng Tàu',
    venueAddress: '159 Thùy Vân, Thắng Tam, TP. Vũng Tàu',
    mapQuery: 'Imperial Hotel Vung Tau',
    isEvening: true,
  },
  {
    id: 'tpl-double-happiness-ivory',
    slug: 'dinh-toan-bich-tram',
    templateName: 'Chữ Hỷ Lớn Nền Kem - Tối Giản',
    subtitle: 'Chữ Song Hỷ đỏ chìm thanh lịch sau tên cặp đôi trên nền kem ngà hiện đại',
    category: 'traditional',
    categoryLabel: 'Truyền thống Đỏ Vàng',
    tags: ['Chữ Hỷ', 'Tối giản'],
    coverLayout: 'double-happiness-ivory',
    themeId: 'royal-crimson',
    badge: 'Mới',
    isVip: true,
    groomFull: 'Võ Đình Toàn',
    groomShort: 'Đình Toàn',
    groomFather: 'Ông Võ Văn Kiên',
    groomMother: 'Bà Nguyễn Thị Kim Yến',
    groomAddress: 'Đường An Dương Vương, TP. Quy Nhơn',
    brideFull: 'Hồ Bích Trâm',
    brideShort: 'Bích Trâm',
    brideFather: 'Ông Hồ Thanh Tùng',
    brideMother: 'Bà Lê Thị Mỹ Dung',
    brideAddress: 'Đường Xuân Diệu, TP. Quy Nhơn',
    heroPhotoUrl:
      '/images/vn-wedding/couple-aodai-red.webp',
    dateDisplay: 'Chủ Nhật, 04 Tháng 04, 2027',
    timeDisplay: '11:00',
    lunarDisplay: 'Ngày 28 Tháng Hai năm Đinh Mùi',
    isoDate: '2027-04-04T11:00:00+07:00',
    storyTitle: 'Song Hỷ Lâm Môn',
    storyText:
      'Sự kết hợp hài hòa giữa nét chữ Song Hỷ truyền thống và phong cách tối giản đương đại cho ngày vui hai họ.',
    venueName: 'Fleur De Lys Hotel Quy Nhơn',
    venueAddress: '16 Nguyễn Huệ, Lê Lợi, TP. Quy Nhơn',
    mapQuery: 'Fleur De Lys Hotel Quy Nhon',
  },
  {
    id: 'tpl-split-vertical-noir',
    slug: 'hai-dang-thien-an',
    templateName: 'Chia Đôi Dọc Đen & Kem',
    subtitle: 'Bố cục chia đôi bất đối xứng: nửa chữ nền đen quyền lực, nửa ảnh chân dung',
    category: 'luxury-dark',
    categoryLabel: 'Dạ tiệc Sang trọng',
    tags: ['Chia đôi', 'Đen kem'],
    coverLayout: 'split-vertical-noir',
    themeId: 'monochrome-noir',
    isVip: true,
    groomFull: 'Dương Hải Đăng',
    groomShort: 'Hải Đăng',
    groomFather: 'Ông Dương Minh Triết',
    groomMother: 'Bà Trần Bảo Châu',
    groomAddress: 'Phú Mỹ Hưng, Quận 7, TP.HCM',
    brideFull: 'Lâm Thiên Ân',
    brideShort: 'Thiên Ân',
    brideFather: 'Ông Lâm Quốc Khánh',
    brideMother: 'Bà Phạm Ngọc Lan',
    brideAddress: 'Quận 3, TP. Hồ Chí Minh',
    heroPhotoUrl:
      '/images/vn-wedding/couple-studio-ivory.webp',
    dateDisplay: 'Thứ Bảy, 17 Tháng 04, 2027',
    timeDisplay: '18:30',
    lunarDisplay: 'Ngày 11 Tháng Ba năm Đinh Mùi',
    isoDate: '2027-04-17T18:30:00+07:00',
    storyTitle: 'Hai Nửa Gặp Nhau Thành Một',
    storyText:
      'Hai cá tính tưởng chừng đối lập lại bổ khuyết hoàn hảo cho nhau để tạo nên một câu chuyện tình yêu đầy cảm hứng.',
    venueName: 'GEM Center Sài Gòn',
    venueAddress: '08 Nguyễn Bỉnh Khiêm, Đa Kao, Quận 1, TP.HCM',
    mapQuery: 'GEM Center Ho Chi Minh',
    isEvening: true,
  },
  {
    id: 'tpl-film-strip-retro',
    slug: 'tuan-tu-hoang-yen',
    templateName: 'Cuộn Phim 35mm - Hoài Niệm',
    subtitle: 'Thước phim nhựa retro gồm 3 khung ảnh nối tiếp mang màu sắc điện ảnh',
    category: 'modern',
    categoryLabel: 'Hiện đại Tối giản',
    tags: ['Cuộn phim', 'Retro'],
    coverLayout: 'film-strip-retro',
    themeId: 'espresso-brown',
    isVip: false,
    groomFull: 'Đinh Tuấn Tú',
    groomShort: 'Tuấn Tú',
    groomFather: 'Ông Đinh Văn Quang',
    groomMother: 'Bà Trần Thị Thu Hà',
    groomAddress: 'Phường Minh An, TP. Hội An',
    brideFull: 'Lưu Hoàng Yến',
    brideShort: 'Hoàng Yến',
    brideFather: 'Ông Lưu Minh Tuấn',
    brideMother: 'Bà Ngô Thị Ngọc Bích',
    brideAddress: 'Phường Cẩm Châu, TP. Hội An',
    heroPhotoUrl:
      '/images/vn-wedding/couple-aodai-red.webp',
    dateDisplay: 'Chủ Nhật, 30 Tháng 05, 2027',
    timeDisplay: '18:00',
    lunarDisplay: 'Ngày 25 Tháng Tư năm Đinh Mùi',
    isoDate: '2027-05-30T18:00:00+07:00',
    storyTitle: 'Cuộn Phim Ký Ức Phố Hội',
    storyText:
      'Mỗi bức ảnh phim là một nhịp đập kỷ niệm mà chúng mình nâng niu từ ngày đầu gặp gỡ ở phố cổ Hội An.',
    venueName: 'Four Seasons Resort The Nam Hai',
    venueAddress: 'Khối Hà My Đông B, Điện Bàn, Quảng Nam',
    mapQuery: 'Four Seasons Resort The Nam Hai Hoi An',
    isEvening: true,
  },
  {
    id: 'tpl-glass-blur-modern',
    slug: 'khac-viet-minh-chau',
    templateName: 'Kính Mờ Toàn Cảnh - Hiện Đại',
    subtitle: 'Ảnh cưới tràn viền toàn khung kết hợp thẻ thông tin kính mờ sang trọng',
    category: 'destination',
    categoryLabel: 'Biển & Du lịch',
    tags: ['Tràn viền', 'Kính mờ'],
    coverLayout: 'glass-blur-modern',
    themeId: 'ocean-azure',
    badge: 'Mới',
    isVip: false,
    groomFull: 'Nguyễn Khắc Việt',
    groomShort: 'Khắc Việt',
    groomFather: 'Ông Nguyễn Hải Nam',
    groomMother: 'Bà Bùi Thị Hạnh',
    groomAddress: 'Phường Bãi Cháy, TP. Hạ Long',
    brideFull: 'Tô Minh Châu',
    brideShort: 'Minh Châu',
    brideFather: 'Ông Tô Minh Quang',
    brideMother: 'Bà Vũ Thu Phương',
    brideAddress: 'Phường Hồng Hải, TP. Hạ Long',
    heroPhotoUrl:
      '/images/vn-wedding/couple-studio-ivory.webp',
    dateDisplay: 'Chủ Nhật, 04 Tháng 07, 2027',
    timeDisplay: '17:30',
    lunarDisplay: 'Ngày 01 Tháng Sáu năm Đinh Mùi',
    isoDate: '2027-07-04T17:30:00+07:00',
    storyTitle: 'Giữa Vịnh Xanh Kỳ Quan',
    storyText:
      'Một tấm thiệp tối giản để bức ảnh cưới của hai bạn tỏa sáng trọn vẹn nhất ngay từ giây phút mở link.',
    venueName: 'Vinpearl Resort & Spa Hạ Long',
    venueAddress: 'Đảo Rều, Bãi Cháy, TP. Hạ Long, Quảng Ninh',
    mapQuery: 'Vinpearl Resort Spa Ha Long',
    isEvening: true,
  },
];

export const EXTRA_CARDS_BY_SLUG: Record<string, WeddingCardData> = Object.fromEntries(
  EXTRA_SEEDS.map((s) => [s.slug, buildCardPreset(s)])
);

export const EXTRA_TEMPLATE_ITEMS: TemplateItem[] = EXTRA_SEEDS.map((s) => ({
  id: s.id,
  slug: s.slug,
  name: s.templateName,
  subtitle: s.subtitle,
  category: s.category,
  categoryLabel: s.categoryLabel,
  tags: s.tags,
  coverLayout: s.coverLayout,
  themeId: s.themeId,
  previewImage: s.heroPhotoUrl,
  badge: s.badge,
  isVip: s.isVip,
  preset: EXTRA_CARDS_BY_SLUG[s.slug],
}));
