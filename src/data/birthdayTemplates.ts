import {
  TemplateCoverLayout,
  TemplateItem,
  ThemeId,
  WeddingCardData,
} from '../types/wedding';

interface BirthdayTemplateSeed {
  id: string;
  slug: string;
  templateName: string;
  subtitle: string;
  tags: string[];
  coverLayout: TemplateCoverLayout;
  themeId: ThemeId;
  celebrantName: string;
  celebrantShort: string;
  ageLabel: string;
  hostNote: string;
  dateDisplay: string;
  timeDisplay: string;
  dressCode: string;
  targetIsoDate: string;
  venueName: string;
  address: string;
  heroPhoto: string;
  gallery: string[];
  storyTitle: string;
  storyText: string;
  badge?: string;
  isVip?: boolean;
}

function buildBirthdayCard(seed: BirthdayTemplateSeed): WeddingCardData {
  return {
    slug: seed.slug,
    themeId: seed.themeId,
    templateName: seed.templateName,
    isVip: Boolean(seed.isVip),
    hideBranding: Boolean(seed.isVip),
    groom: {
      fullName: seed.celebrantName,
      shortName: seed.celebrantShort,
      roleTitle: seed.ageLabel,
      fatherName: seed.hostNote,
      motherName: seed.dressCode,
      familyAddress: seed.address,
      avatarUrl: seed.heroPhoto,
    },
    bride: {
      fullName: seed.celebrantName,
      shortName: seed.ageLabel,
      roleTitle: 'Sinh nhật vui vẻ',
      fatherName: seed.hostNote,
      motherName: seed.dressCode,
      familyAddress: seed.address,
      avatarUrl: seed.heroPhoto,
    },
    heroPhotoUrl: seed.heroPhoto,
    weddingDateDisplay: seed.dateDisplay,
    weddingTimeDisplay: seed.timeDisplay,
    lunarDateDisplay: seed.dressCode,
    targetIsoDate: seed.targetIsoDate,
    loveStoryTitle: seed.storyTitle,
    loveStoryText: seed.storyText,
    events: [
      {
        id: `${seed.id}-party`,
        title: `Tiệc Sinh Nhật ${seed.celebrantShort} (${seed.ageLabel})`,
        time: seed.timeDisplay,
        date: seed.dateDisplay,
        lunarDate: seed.dressCode,
        venueName: seed.venueName,
        address: seed.address,
        mapUrl: `https://maps.google.com/?q=${encodeURIComponent(seed.venueName)}`,
      },
    ],
    timeline: [
      { id: 'bt1', time: '18:00', title: 'Đón khách & Chụp ảnh Check-in', icon: 'camera' },
      { id: 'bt2', time: '18:45', title: 'Khai tiệc & Nâng ly chúc mừng', icon: 'wine' },
      { id: 'bt3', time: '19:30', title: 'Thổi nến, Cắt bánh kem & Hát chúc mừng', icon: 'cake' },
      { id: 'bt4', time: '20:30', title: 'Minigame, Âm nhạc & Lưu niệm', icon: 'music' },
    ],
    gallery: seed.gallery,
    music: {
      enabled: true,
      trackId: 'happy-birthday',
      trackTitle: 'Chúc Mừng Sinh Nhật (Happy Birthday Piano)',
    },
    bankGroom: {
      bankId: 'MB',
      bankName: 'MB Bank',
      accountNumber: '0969856119',
      accountHolder: seed.celebrantName.toUpperCase(),
    },
    bankBride: {
      bankId: 'TCB',
      bankName: 'Techcombank',
      accountNumber: '19038889999',
      accountHolder: seed.celebrantName.toUpperCase(),
    },
    customDesign: {
      cardType: 'birthday',
      birthdayAge: seed.ageLabel,
    },
    isPublished: true,
    updatedAt: '2026-12-12T00:00:00.000Z',
  };
}

const BIRTHDAY_SEEDS: BirthdayTemplateSeed[] = [
  {
    id: 'tpl-bday-pastel-balloon',
    slug: 'sinh-nhat-minh-thu-22',
    templateName: 'Sinh Nhật Pastel Bóng Bay & Bánh Kem',
    subtitle: 'Gam pastel ngọt ngào, bóng bay lễ hội và lời mời sinh nhật ấm áp',
    tags: ['Sinh nhật', 'Pastel', 'Bóng bay'],
    coverLayout: 'birthday-pastel-balloon',
    themeId: 'lotus-pastel',
    celebrantName: 'Nguyễn Minh Thư',
    celebrantShort: 'Minh Thư',
    ageLabel: 'Sweet 22',
    hostNote: 'Chủ tiệc: Minh Thư & Hội bạn thân',
    dateDisplay: 'Thứ Bảy, 20 Tháng 06, 2027',
    timeDisplay: '18:30',
    dressCode: 'Dress code: Trắng • Hồng Pastel • Kem',
    targetIsoDate: '2027-06-20T18:30:00+07:00',
    venueName: 'The Bistro Rooftop Lounge',
    address: 'Tầng 12, Số 48 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội',
    heroPhoto:
      'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1000&q=80',
    ],
    storyTitle: 'Cùng Mình Đón Tuổi 22 Rực Rỡ!',
    storyText:
      'Một năm thật nhiều kỷ niệm đáng nhớ sắp khép lại. Mình rất mong được gặp lại tất cả những người bạn thân thương để cùng thổi nến, ăn bánh kem và lưu giữ thật nhiều khoảnh khắc vui vẻ trong bữa tiệc sinh nhật lần này!',
    badge: 'Mới',
    isVip: false,
  },
  {
    id: 'tpl-bday-kids-chibi',
    slug: 'thoi-noi-be-mochi-1-tuoi',
    templateName: 'Sinh Nhật Bé Yêu Thôi Nôi & Đầy Tháng',
    subtitle: 'Sổ dán sticker dễ thương dành cho tiệc thôi nôi & sinh nhật bé yêu',
    tags: ['Sinh nhật bé', 'Thôi nôi', 'Dễ thương'],
    coverLayout: 'birthday-kids-chibi',
    themeId: 'chibi-pastel',
    celebrantName: 'Bé Mochi (Trần Gia Hân)',
    celebrantShort: 'Bé Mochi',
    ageLabel: 'Tròn 1 Tuổi',
    hostNote: 'Ba Minh Quân & Mẹ Ngọc Anh thân mời',
    dateDisplay: 'Chủ Nhật, 11 Tháng 07, 2027',
    timeDisplay: '11:00',
    dressCode: 'Dress code: Vàng Kem • Xanh Pastel',
    targetIsoDate: '2027-07-11T11:00:00+07:00',
    venueName: 'Nhà Hàng Sân Vườn Maison Kids',
    address: 'Số 15 Thảo Điền, TP. Thủ Đức, TP. Hồ Chí Minh',
    heroPhoto:
      'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=1000&q=80',
    ],
    storyTitle: 'Mochi Tròn 1 Tuổi Rồi Cô Chú Ơi!',
    storyText:
      'Vậy là thiên thần nhỏ Mochi đã chính thức tròn 1 tuổi! Gia đình ba Quân và mẹ Anh thân mời ông bà, cô chú và các bạn nhỏ đến chung vui, ăn bánh kem và gửi những lời chúc thật ngọt ngào cho Mochi nhé.',
    isVip: false,
  },
  {
    id: 'tpl-bday-floral-brunch',
    slug: 'sinh-nhat-khanh-linh-vuon-hoa',
    templateName: 'Sinh Nhật Vườn Hoa & Tiệc Trà Chiều',
    subtitle: 'Phong cách sân vườn thanh lịch cho tiệc trà sinh nhật nhẹ nhàng',
    tags: ['Sinh nhật', 'Tiệc trà', 'Sân vườn'],
    coverLayout: 'birthday-floral-brunch',
    themeId: 'garden-floral',
    celebrantName: 'Lê Khánh Linh',
    celebrantShort: 'Khánh Linh',
    ageLabel: 'Turning 25',
    hostNote: 'Thân mời từ Khánh Linh',
    dateDisplay: 'Thứ Bảy, 15 Tháng 08, 2027',
    timeDisplay: '15:30',
    dressCode: 'Dress code: Beige • Xanh Olive • Trắng',
    targetIsoDate: '2027-08-15T15:30:00+07:00',
    venueName: 'La Villa Garden Tea House',
    address: 'Số 24 Đặng Thai Mai, Tây Hồ, Hà Nội',
    heroPhoto:
      'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?auto=format&fit=crop&w=1000&q=80',
    ],
    storyTitle: 'Chào Tuổi 25 Thật Dịu Dàng',
    storyText:
      'Không gì tuyệt vời hơn một buổi trà chiều giữa khu vườn đầy nắng và hoa cùng những người bạn thân yêu nhất. Sự có mặt của bạn chính là món quà sinh nhật ý nghĩa nhất với mình!',
    isVip: false,
  },
  {
    id: 'tpl-bday-champagne-gala',
    slug: 'sinh-nhat-hoang-long-30-gala',
    templateName: 'Tiệc Sinh Nhật Dạ Tiệc Vàng Kim',
    subtitle: 'Dạ tiệc sinh nhật đen huyền & champagne vàng kim đẳng cấp VIP',
    tags: ['Sinh nhật VIP', 'Dạ tiệc', 'Vàng kim'],
    coverLayout: 'birthday-champagne-gala',
    themeId: 'midnight-velvet',
    celebrantName: 'Phạm Hoàng Long',
    celebrantShort: 'Hoàng Long',
    ageLabel: 'Milestone 30',
    hostNote: 'Private Birthday Gala • Hosted by Hoàng Long',
    dateDisplay: 'Thứ Sáu, 24 Tháng 09, 2027',
    timeDisplay: '19:00',
    dressCode: 'Dress code: Black Tie • Champagne Gold',
    targetIsoDate: '2027-09-24T19:00:00+07:00',
    venueName: 'Skyline Lounge — Lotte Center',
    address: 'Tầng 65, 54 Liễu Giai, Ba Đình, Hà Nội',
    heroPhoto:
      'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?auto=format&fit=crop&w=1000&q=80',
    ],
    storyTitle: 'Cheers To 30 Years!',
    storyText:
      'Cột mốc tuổi 30 đánh dấu một hành trình trưởng thành đầy tự hào. Rất hân hạnh được đón tiếp anh chị em và những người bạn tri kỷ tới nâng ly champagne, thưởng thức ẩm thực và tận hưởng một đêm sinh nhật thật đáng nhớ.',
    badge: 'Mới',
    isVip: true,
  },
  {
    id: 'tpl-bday-rose-couture',
    slug: 'sinh-nhat-thao-vy-sweet-18',
    templateName: 'Sinh Nhật Hoa Hồng & Ngọc Trai Couture',
    subtitle: 'Bìa vòm ngọc trai sang chảnh cho tiệc Sweet 18, 20 & 25',
    tags: ['Sinh nhật VIP', 'Ngọc trai', 'Sang trọng'],
    coverLayout: 'birthday-rose-couture',
    themeId: 'modern-ivory',
    celebrantName: 'Trần Thảo Vy',
    celebrantShort: 'Thảo Vy',
    ageLabel: 'Sweet 18',
    hostNote: 'Gia đình & Thảo Vy trân trọng kính mời',
    dateDisplay: 'Chủ Nhật, 10 Tháng 10, 2027',
    timeDisplay: '18:00',
    dressCode: 'Dress code: Trắng Ngọc Trai • Vàng Kem',
    targetIsoDate: '2027-10-10T18:00:00+07:00',
    venueName: 'The Reverie Dining Hall',
    address: '22–36 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh',
    heroPhoto:
      'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1000&q=80',
    ],
    storyTitle: 'Chào Đón Tuổi 18 Rực Rỡ',
    storyText:
      'Tuổi 18 đến cùng biết bao ước mơ và hy vọng. Thảo Vy rất mong được chia sẻ buổi tối lấp lánh ánh nến cùng gia đình và những người bạn thân thiết nhất!',
    isVip: true,
  },
  {
    id: 'tpl-bday-y2k-neon',
    slug: 'sinh-nhat-genz-neon-party',
    templateName: 'Sinh Nhật Gen Z Neon Party & Disco',
    subtitle: 'Vé tiệc sinh nhật Cyber Neon phát sáng cực chất cho hội bạn Gen Z',
    tags: ['Sinh nhật VIP', 'Gen Z', 'Neon Party'],
    coverLayout: 'birthday-y2k-neon',
    themeId: 'genz-y2k-pop',
    celebrantName: 'Lê Minh Khôi',
    celebrantShort: 'Minh Khôi',
    ageLabel: 'Level 21',
    hostNote: 'VIP Guest Pass • Minh Khôi Birthday Bash',
    dateDisplay: 'Thứ Bảy, 18 Tháng 12, 2027',
    timeDisplay: '20:00',
    dressCode: 'Dress code: Streetwear • Neon • Y2K',
    targetIsoDate: '2027-12-18T20:00:00+07:00',
    venueName: 'Neon Pulse Rooftop Club',
    address: '89 Hai Bà Trưng, Quận 1, TP. Hồ Chí Minh',
    heroPhoto:
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1000&q=80',
    ],
    storyTitle: 'Level 21 Unlocked — Quẩy Tới Bến!',
    storyText:
      'Đã đến lúc lên đồ thật cháy và hội ngộ cùng hội bạn thân cho đêm sinh nhật Level 21! Nhạc cực căng, đồ uống sẵn sàng — thiếu mỗi bạn thôi đó!',
    isVip: true,
  },
];

export const BIRTHDAY_CARDS_BY_SLUG: Record<string, WeddingCardData> = Object.fromEntries(
  BIRTHDAY_SEEDS.map((seed) => [seed.slug, buildBirthdayCard(seed)])
);

export const BIRTHDAY_TEMPLATE_ITEMS: TemplateItem[] = BIRTHDAY_SEEDS.map((seed) => ({
  id: seed.id,
  slug: seed.slug,
  name: seed.templateName,
  subtitle: seed.subtitle,
  category: 'birthday',
  categoryLabel: 'Thiệp Sinh Nhật',
  tags: seed.tags,
  coverLayout: seed.coverLayout,
  themeId: seed.themeId,
  previewImage: seed.heroPhoto,
  badge: seed.badge,
  isVip: seed.isVip,
  preset: BIRTHDAY_CARDS_BY_SLUG[seed.slug],
}));
