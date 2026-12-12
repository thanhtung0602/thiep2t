import {
  TemplateCoverLayout,
  TemplateItem,
  ThemeId,
  WeddingCardData,
  WeddingTimelineItem,
} from '../types/wedding';

interface GenZSlangSeed {
  id: string;
  slug: string;
  templateName: string;
  subtitle: string;
  tags: string[];
  coverLayout: TemplateCoverLayout;
  themeId: ThemeId;
  groomFull: string;
  groomShort: string;
  groomRole: string;
  brideFull: string;
  brideShort: string;
  brideRole: string;
  heroPhoto: string;
  groomAvatar: string;
  brideAvatar: string;
  gallery: string[];
  dateDisplay: string;
  timeDisplay: string;
  lunarDate: string;
  targetIsoDate: string;
  venueName: string;
  address: string;
  eventTitle: string;
  storyTitle: string;
  storyText: string;
  timeline: WeddingTimelineItem[];
  badge?: string;
  isVip?: boolean;
}

function buildGenZSlangCard(seed: GenZSlangSeed): WeddingCardData {
  return {
    slug: seed.slug,
    themeId: seed.themeId,
    templateName: seed.templateName,
    isVip: Boolean(seed.isVip),
    hideBranding: Boolean(seed.isVip),
    groom: {
      fullName: seed.groomFull,
      shortName: seed.groomShort,
      roleTitle: seed.groomRole,
      fatherName: `Ông ${seed.groomFull.split(' ')[0]} Văn Thành`,
      motherName: 'Bà Nguyễn Thị Kim Oanh',
      familyAddress: seed.address,
      avatarUrl: seed.groomAvatar,
    },
    bride: {
      fullName: seed.brideFull,
      shortName: seed.brideShort,
      roleTitle: seed.brideRole,
      fatherName: `Ông ${seed.brideFull.split(' ')[0]} Minh Tuấn`,
      motherName: 'Bà Lê Thị Thu Trang',
      familyAddress: seed.address,
      avatarUrl: seed.brideAvatar,
    },
    heroPhotoUrl: seed.heroPhoto,
    weddingDateDisplay: seed.dateDisplay,
    weddingTimeDisplay: seed.timeDisplay,
    lunarDateDisplay: seed.lunarDate,
    targetIsoDate: seed.targetIsoDate,
    loveStoryTitle: seed.storyTitle,
    loveStoryText: seed.storyText,
    events: [
      {
        id: `${seed.id}-main`,
        title: seed.eventTitle,
        time: seed.timeDisplay,
        date: seed.dateDisplay,
        lunarDate: seed.lunarDate,
        venueName: seed.venueName,
        address: seed.address,
        mapUrl: `https://maps.google.com/?q=${encodeURIComponent(seed.venueName)}`,
      },
    ],
    timeline: seed.timeline,
    gallery: seed.gallery,
    music: {
      enabled: true,
      trackId: 'river-flows',
      trackTitle: 'Dòng Chảy Tình Yêu (Soft Ballad Piano)',
    },
    bankGroom: {
      bankId: 'MB',
      bankName: 'MB Bank',
      accountNumber: '0969856119',
      accountHolder: seed.groomFull.toUpperCase(),
    },
    bankBride: {
      bankId: 'TCB',
      bankName: 'Techcombank',
      accountNumber: '19038889999',
      accountHolder: seed.brideFull.toUpperCase(),
    },
    customDesign: {
      cardType: 'wedding',
    },
    isPublished: true,
    updatedAt: '2026-12-12T00:00:00.000Z',
  };
}

const GENZ_SLANG_SEEDS: GenZSlangSeed[] = [
  {
    id: 'tpl-genz-het-e-bill',
    slug: 'het-e-roi-may-ni-hoa-don-chot-don',
    templateName: 'Thiệp Gen Z Hóa Đơn Chốt Đơn (Hết Ế Rồi Mấy Ní!)',
    subtitle:
      'Hóa đơn tình yêu “Chốt đơn — Không hoàn, không đổi trả” cùng loạt câu nói Gen Z cực hài',
    tags: ['Gen Z', 'Hết ế', 'Chốt đơn'],
    coverLayout: 'genz-het-e-bill',
    themeId: 'chibi-pastel',
    groomFull: 'Nguyễn Gia Bảo',
    groomShort: 'Gia Bảo',
    groomRole: 'Chú Rể 10 Điểm Không Có Nhưng',
    brideFull: 'Trần Ngọc Diệp',
    brideShort: 'Ngọc Diệp',
    brideRole: 'Cô Dâu Over Hợp • Over Yêu',
    heroPhoto:
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85',
    groomAvatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    brideAvatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1000&q=80',
    ],
    dateDisplay: 'Chủ Nhật, 29 Tháng 08, 2027',
    timeDisplay: '18:00',
    lunarDate: 'Dress code: Outfit thật slay & mang bụng đói!',
    targetIsoDate: '2027-08-29T18:00:00+07:00',
    venueName: 'Trống Đồng Palace Trần Đăng Ninh',
    address: '72 Trần Đăng Ninh, Cầu Giấy, Hà Nội',
    eventTitle: 'Tiệc Chốt Đơn Chính Thức (Hết Ế 100%)',
    storyTitle: 'Hết Ế Rồi Mấy Ní Ơi — Chốt Đơn Không Đổi Trả!',
    storyText:
      'Sau bao ngày hội bạn thân hỏi “bao giờ mới cho ăn cỗ?”, cuối cùng tụi mình cũng bấm nút CHỐT ĐƠN trọn đời! Không hoàn, không đổi trả, bảo hành yêu thương trọn kiếp. Mấy ní nhớ lên đồ thật slay, mang theo chiếc bụng đói và có mặt đúng giờ nha!',
    timeline: [
      { id: 'gz1', time: '17:30', title: 'Đón khách & Check-in sống ảo cháy máy 📸', icon: 'camera' },
      { id: 'gz2', time: '18:30', title: 'Trao nhẫn — Chính thức thoát kiếp FA! 💍', icon: 'rings' },
      { id: 'gz3', time: '19:00', title: 'Khai tiệc — Mời mấy ní ăn cho hết mâm cỗ 🍽️', icon: 'utensils' },
      { id: 'gz4', time: '20:30', title: 'Tung hoa cưới & Quẩy tới công chuyện! 🎉', icon: 'music' },
    ],
    badge: 'Mới',
    isVip: false,
  },
  {
    id: 'tpl-genz-breaking-news',
    slug: 'tin-nong-het-e-breaking-news-24h',
    templateName: 'Thiệp Gen Z Tin Nóng Hết Ế (Breaking News)',
    subtitle:
      'Bản tin thời sự chấn động “10 điểm không có nhưng — Cưới luôn khỏi nghĩ” cực bắt trend',
    tags: ['Gen Z', 'Tin nóng', 'Hài hước'],
    coverLayout: 'genz-breaking-news',
    themeId: 'anime-sakura',
    groomFull: 'Lê Minh Khang',
    groomShort: 'Minh Khang',
    groomRole: 'Nam Chính Tới Công Chuyện',
    brideFull: 'Phạm Bảo Trâm',
    brideShort: 'Bảo Trâm',
    brideRole: 'Nữ Chính Slay Nhất Hệ Mặt Trời',
    heroPhoto:
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=85',
    groomAvatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    brideAvatar:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1000&q=80',
    ],
    dateDisplay: 'Thứ Bảy, 11 Tháng 09, 2027',
    timeDisplay: '18:30',
    lunarDate: 'Bản tin độc quyền • Không đi là giận tới kiếp sau!',
    targetIsoDate: '2027-09-11T18:30:00+07:00',
    venueName: 'White Palace Võ Văn Kiệt',
    address: '59 Võ Văn Kiệt, Bình Tân, TP. Hồ Chí Minh',
    eventTitle: 'Phát Sóng Trực Tiếp: Lễ Cưới Tới Công Chuyện!',
    storyTitle: 'CHẤN ĐỘNG: 10 Điểm Không Có Nhưng — Cưới Luôn!',
    storyText:
      'Bản tin khẩn cấp gửi toàn bộ hội bạn thân, đồng nghiệp và bà con hai họ: Sau thời gian dài giữ bí mật, hai phóng viên tình yêu chính thức thông báo HẾT Ế! Yêu cầu toàn thể khán giả có mặt đúng giờ để nâng ly chúc mừng — ai vắng mặt là giận tới kiếp sau luôn nha!',
    timeline: [
      { id: 'gn1', time: '18:00', title: 'Thảm đỏ check-in — Lên hình 10/10 📸', icon: 'camera' },
      { id: 'gn2', time: '18:45', title: 'Lên sóng lễ đường — Chính thức hết ế 💍', icon: 'rings' },
      { id: 'gn3', time: '19:15', title: 'Khai tiệc — Không say không về! 🥂', icon: 'wine' },
      { id: 'gn4', time: '20:45', title: 'Minigame nhận quà & Quẩy nhạc cực cháy 🎵', icon: 'music' },
    ],
    badge: 'Mới',
    isVip: false,
  },
  {
    id: 'tpl-genz-meme-groupchat',
    slug: 'sit-rit-hoi-ban-than-thang-nay-tui-cuoi',
    templateName: 'Thiệp Gen Z Hội Bạn Thân & Sít Rịt Đám Cưới',
    subtitle:
      'Khung tin nhắn nhóm bạn thân “Sít rịt tháng này tui cưới nha mấy ní!” siêu duyên & viral',
    tags: ['Gen Z VIP', 'Sít rịt', 'Hội bạn thân'],
    coverLayout: 'genz-meme-groupchat',
    themeId: 'chibi-pastel',
    groomFull: 'Đỗ Hoàng Phúc',
    groomShort: 'Hoàng Phúc',
    groomRole: 'Chú Rể “Cứu Tui Với, Sắp Có Vợ!”',
    brideFull: 'Vũ Thanh Thảo',
    brideShort: 'Thanh Thảo',
    brideRole: 'Cô Dâu “Chốt Lịch Liền Tay!”',
    heroPhoto:
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=85',
    groomAvatar:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80',
    brideAvatar:
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1000&q=80',
    ],
    dateDisplay: 'Chủ Nhật, 24 Tháng 10, 2027',
    timeDisplay: '11:30',
    lunarDate: 'Sít rịt: Có màn tung hoa & minigame siêu xịn!',
    targetIsoDate: '2027-10-24T11:30:00+07:00',
    venueName: 'Gem Center Saigon',
    address: '08 Nguyễn Bỉnh Khiêm, Quận 1, TP. Hồ Chí Minh',
    eventTitle: 'Họp Mặt Hội Bạn Thân: Ăn Cưới Không Trượt Phát Nào!',
    storyTitle: 'Sít Rịt Nhẹ: Tháng Này Tụi Mình Cưới Nha Mấy Ní!',
    storyText:
      'Cứu tui với... mới hôm nào còn rủ nhau đi trà sữa than ế mà nay tụi mình sắp thành vợ chồng người ta rồi! Hội bạn thân ơi, deadline quan trọng nhất tháng này là nhấn RSVP liền tay, lên đồ thật xinh và tới dự lễ cưới cùng tụi mình nha!',
    timeline: [
      { id: 'gm1', time: '11:00', title: 'Đón hội bạn thân & Chụp ảnh photobooth 📸', icon: 'camera' },
      { id: 'gm2', time: '11:45', title: 'Nghi thức thành hôn — Cứu tui, hết ế thiệt rồi! 🥹', icon: 'rings' },
      { id: 'gm3', time: '12:15', title: 'Nhập tiệc ngon nhức nách 🍽️', icon: 'utensils' },
      { id: 'gm4', time: '13:30', title: 'Tung hoa bắt vía hết ế cho hội độc thân 💐', icon: 'heart' },
    ],
    badge: 'Mới',
    isVip: true,
  },
  {
    id: 'tpl-genz-concert-slay',
    slug: 'world-tour-het-e-slay-toi-noc-2027',
    templateName: 'Thiệp Gen Z World Tour & Slay Tới Nóc',
    subtitle:
      'Poster Concert Neon “The Hết Ế World Tour • Slay Từ Lễ Đường Tới Bàn Tiệc • Không Say Không Về”',
    tags: ['Gen Z VIP', 'World Tour', 'Slay'],
    coverLayout: 'genz-concert-slay',
    themeId: 'genz-y2k-pop',
    groomFull: 'Bùi Nhật Huy',
    groomShort: 'Nhật Huy',
    groomRole: 'Headliner • Chú Rể Slay',
    brideFull: 'Ngô Khánh Vy',
    brideShort: 'Khánh Vy',
    brideRole: 'Headliner • Cô Dâu Slay',
    heroPhoto:
      'https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=1200&q=85',
    groomAvatar:
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80',
    brideAvatar:
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1000&q=80',
    ],
    dateDisplay: 'Thứ Bảy, 20 Tháng 11, 2027',
    timeDisplay: '19:00',
    lunarDate: 'VIP ALL ACCESS • Dress code: Neon / Đen / Bạc thật Slay',
    targetIsoDate: '2027-11-20T19:00:00+07:00',
    venueName: 'JW Marriott Grand Ballroom',
    address: 'Số 8 Đỗ Đức Dục, Nam Từ Liêm, Hà Nội',
    eventTitle: 'THE HẾT Ế WORLD TOUR • VIP NIGHT PARTY',
    storyTitle: 'Over Hợp — Over Yêu — Slay Từ Lễ Đường Tới Bàn Tiệc!',
    storyText:
      'Vé VIP All-Access đã nằm trên tay bạn! Không phải concert bình thường mà là đêm đại tiệc cưới đỉnh nóc kịch trần của hai tụi mình. Lên outfit thật slay, sạc đầy pin điện thoại và sẵn sàng quẩy tới nóc — không say không về nha các chiến hữu!',
    timeline: [
      { id: 'gt1', time: '18:30', title: 'Check-in thảm đỏ VIP & Nhận vòng tay Concert 🪩', icon: 'camera' },
      { id: 'gt2', time: '19:15', title: 'Main Stage: Nghi lễ trao nhẫn Over Hợp 💍', icon: 'rings' },
      { id: 'gt3', time: '19:45', title: 'Nâng ly Champagne — Không say không về! 🥂', icon: 'wine' },
      { id: 'gt4', time: '21:00', title: 'After Party DJ & Slay Tới Nóc 🔥', icon: 'music' },
    ],
    badge: 'Mới',
    isVip: true,
  },
];

export const GENZ_SLANG_CARDS_BY_SLUG: Record<string, WeddingCardData> = Object.fromEntries(
  GENZ_SLANG_SEEDS.map((seed) => [seed.slug, buildGenZSlangCard(seed)])
);

export const GENZ_SLANG_TEMPLATE_ITEMS: TemplateItem[] = GENZ_SLANG_SEEDS.map((seed) => ({
  id: seed.id,
  slug: seed.slug,
  name: seed.templateName,
  subtitle: seed.subtitle,
  category: 'genz-anime',
  categoryLabel: 'Chibi • Anime • Gen Z',
  tags: seed.tags,
  coverLayout: seed.coverLayout,
  themeId: seed.themeId,
  previewImage: seed.heroPhoto,
  badge: seed.badge,
  isVip: seed.isVip,
  preset: GENZ_SLANG_CARDS_BY_SLUG[seed.slug],
}));
