import {
  TemplateCategory,
  TemplateCoverLayout,
  TemplateItem,
  ThemeId,
  WeddingCardData,
} from '../types/wedding';

// Verified HTTP 200 real photography so customers immediately see how THEIR OWN
// couple / birthday photos look inside the frame while 3D/Anime character stickers stay permanent!
const REAL_COUPLE_PHOTOS = {
  robocatHero:
    'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85',
  pirateHero:
    'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=85',
  forestHero:
    'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=85',
  magicMoonHero:
    'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1200&q=85',
  electricHero:
    'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=85',
  birthdayHero:
    'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?auto=format&fit=crop&w=1200&q=85',
  groomAvatar:
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
  brideAvatar:
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
  bdayGallery2:
    'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1000&q=80',
  bdayGallery3:
    'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=1000&q=80',
  bdayGallery4:
    'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1000&q=80',
  weddingExtra:
    'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1000&q=80',
};

interface CartoonSeed {
  id: string;
  slug: string;
  templateName: string;
  subtitle: string;
  category: Exclude<TemplateCategory, 'all'>;
  categoryLabel: string;
  tags: string[];
  coverLayout: TemplateCoverLayout;
  themeId: ThemeId;
  groomFull: string;
  groomShort: string;
  brideFull: string;
  brideShort: string;
  venueName: string;
  address: string;
  dateDisplay: string;
  timeDisplay: string;
  lunarDate: string;
  targetIsoDate: string;
  heroArtwork: string;
  storyTitle: string;
  storyText: string;
  isBirthday?: boolean;
  birthdayAge?: string;
  badge?: string;
  isVip?: boolean;
}

function buildCartoonCard(seed: CartoonSeed): WeddingCardData {
  return {
    slug: seed.slug,
    themeId: seed.themeId,
    templateName: seed.templateName,
    isVip: Boolean(seed.isVip),
    hideBranding: Boolean(seed.isVip),
    groom: {
      fullName: seed.groomFull,
      shortName: seed.groomShort,
      roleTitle: seed.isBirthday ? seed.birthdayAge || 'Happy Birthday' : 'Chú Rể',
      fatherName: seed.isBirthday
        ? 'Gia đình & Bạn bè thân mời'
        : `Ông ${seed.groomFull.split(' ')[0]} Văn Hùng`,
      motherName: seed.isBirthday ? seed.lunarDate : 'Bà Nguyễn Thị Hạnh',
      familyAddress: seed.address,
      avatarUrl: seed.isBirthday ? seed.heroArtwork : REAL_COUPLE_PHOTOS.groomAvatar,
    },
    bride: {
      fullName: seed.brideFull,
      shortName: seed.brideShort,
      roleTitle: seed.isBirthday ? 'Sinh nhật vui vẻ' : 'Cô Dâu',
      fatherName: seed.isBirthday
        ? 'Gia đình & Bạn bè thân mời'
        : `Ông ${seed.brideFull.split(' ')[0]} Minh Đức`,
      motherName: seed.isBirthday ? seed.lunarDate : 'Bà Trần Thu Hương',
      familyAddress: seed.address,
      avatarUrl: seed.isBirthday ? seed.heroArtwork : REAL_COUPLE_PHOTOS.brideAvatar,
    },
    heroPhotoUrl: seed.heroArtwork,
    weddingDateDisplay: seed.dateDisplay,
    weddingTimeDisplay: seed.timeDisplay,
    lunarDateDisplay: seed.lunarDate,
    targetIsoDate: seed.targetIsoDate,
    loveStoryTitle: seed.storyTitle,
    loveStoryText: seed.storyText,
    events: [
      {
        id: `${seed.id}-main`,
        title: seed.isBirthday
          ? `Tiệc Sinh Nhật ${seed.groomShort} (${seed.birthdayAge || 'Birthday'})`
          : 'Lễ Thành Hôn & Tiệc Chung Vui',
        time: seed.timeDisplay,
        date: seed.dateDisplay,
        lunarDate: seed.lunarDate,
        venueName: seed.venueName,
        address: seed.address,
        mapUrl: `https://maps.google.com/?q=${encodeURIComponent(seed.venueName)}`,
      },
    ],
    timeline: seed.isBirthday
      ? [
          { id: 'ct1', time: '17:30', title: 'Đón khách & Chụp ảnh cùng Mascot', icon: 'camera' },
          { id: 'ct2', time: '18:30', title: 'Thổi nến & Cắt bánh kem khổng lồ', icon: 'cake' },
          { id: 'ct3', time: '19:30', title: 'Tiệc tối & Minigame vui nhộn', icon: 'music' },
        ]
      : [
          { id: 'ct1', time: '17:30', title: 'Đón khách & Check-in Photobooth', icon: 'camera' },
          { id: 'ct2', time: '18:30', title: 'Nghi lễ trao nhẫn & Rót rượu', icon: 'rings' },
          { id: 'ct3', time: '19:15', title: 'Khai tiệc & Chung vui âm nhạc', icon: 'music' },
        ],
    gallery: seed.isBirthday
      ? [
          seed.heroArtwork,
          REAL_COUPLE_PHOTOS.bdayGallery2,
          REAL_COUPLE_PHOTOS.bdayGallery3,
          REAL_COUPLE_PHOTOS.bdayGallery4,
        ]
      : [
          seed.heroArtwork,
          REAL_COUPLE_PHOTOS.robocatHero,
          REAL_COUPLE_PHOTOS.pirateHero,
          REAL_COUPLE_PHOTOS.weddingExtra,
        ],
    music: {
      enabled: true,
      trackId: seed.isBirthday ? 'happy-birthday' : 'garden-serenade',
      trackTitle: seed.isBirthday
        ? 'Chúc Mừng Sinh Nhật (Happy Birthday Piano)'
        : 'Khúc Dạo Đầu Vườn Hồng (Harp & Chimes)',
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
    customDesign: seed.isBirthday
      ? { cardType: 'birthday', birthdayAge: seed.birthdayAge }
      : { cardType: 'wedding' },
    isPublished: true,
    updatedAt: '2026-12-12T00:00:00.000Z',
  };
}

const CARTOON_SEEDS: CartoonSeed[] = [
  {
    id: 'tpl-cartoon-robocat',
    slug: 'meo-may-canh-cua-hanh-phuc',
    templateName: 'Thiệp Mèo Máy Cánh Cửa Hạnh Phúc',
    subtitle: 'Hoạt hình Mèo Máy xanh dương, chong chóng tre & Cánh Cửa Thần Kỳ siêu dễ thương',
    category: 'genz-anime',
    categoryLabel: 'Chibi • Anime • Gen Z',
    tags: ['Hoạt hình', 'Mèo máy', 'Dễ thương'],
    coverLayout: 'cartoon-robocat-door',
    themeId: 'chibi-pastel',
    groomFull: 'Nguyễn Nhật Minh',
    groomShort: 'Nhật Minh',
    brideFull: 'Trần Bảo Ngọc',
    brideShort: 'Bảo Ngọc',
    venueName: 'Trung Tâm Tiệc Cưới Forevermark',
    address: '614 Lạc Long Quân, Tây Hồ, Hà Nội',
    dateDisplay: 'Chủ Nhật, 22 Tháng 08, 2027',
    timeDisplay: '18:00',
    lunarDate: 'Nhằm ngày 20 tháng 07 năm Đinh Mùi',
    targetIsoDate: '2027-08-22T18:00:00+07:00',
    heroArtwork: REAL_COUPLE_PHOTOS.robocatHero,
    storyTitle: 'Bước Qua Cánh Cửa Thần Kỳ Về Chung Một Nhà',
    storyText:
      'Nếu có một chiếc túi thần kỳ, điều ước lớn nhất của tụi mình vẫn là nắm tay nhau đi hết chặng đường tương lai. Mời bạn bước qua Cánh Cửa Hạnh Phúc để chung vui trong ngày trọng đại của tụi mình nhé!',
    badge: 'Mới',
    isVip: false,
  },
  {
    id: 'tpl-cartoon-pirate',
    slug: 'hai-tac-mu-rom-kho-bau-tinh-yeu',
    templateName: 'Thiệp Hải Tặc Mũ Rơm & Kho Báu Tình Yêu',
    subtitle: 'Poster truy nã WANTED cực cháy cùng cặp đôi Mũ Rơm căng buồm ra khơi',
    category: 'genz-anime',
    categoryLabel: 'Chibi • Anime • Gen Z',
    tags: ['Anime', 'Mũ rơm', 'Wanted'],
    coverLayout: 'cartoon-pirate-wanted',
    themeId: 'espresso-brown',
    groomFull: 'Lê Hải Đăng',
    groomShort: 'Hải Đăng',
    brideFull: 'Phạm Thảo Nguyên',
    brideShort: 'Thảo Nguyên',
    venueName: 'White Palace Hoàng Văn Thụ',
    address: '194 Hoàng Văn Thụ, Phú Nhuận, TP. Hồ Chí Minh',
    dateDisplay: 'Thứ Bảy, 18 Tháng 09, 2027',
    timeDisplay: '18:30',
    lunarDate: 'Nhằm ngày 18 tháng 08 năm Đinh Mùi',
    targetIsoDate: '2027-09-18T18:30:00+07:00',
    heroArtwork: REAL_COUPLE_PHOTOS.pirateHero,
    storyTitle: 'Kho Báu Lớn Nhất Đại Dương Chính Là Em!',
    storyText:
      'Hành trình chinh phục Đại Hải Trình tình yêu cuối cùng cũng cập bến hạnh phúc! Toàn bộ thuyền viên và hội bạn thân ơi, nhớ có mặt đúng giờ để nâng ly chúc mừng đám cưới của tụi mình nha!',
    badge: 'Mới',
    isVip: true,
  },
  {
    id: 'tpl-cartoon-forest',
    slug: 'khu-rung-than-tien-chiec-o-doi',
    templateName: 'Thiệp Khu Rừng Thần Tiên & Chiếc Ô Đôi',
    subtitle: 'Phong cách hoạt hình Ghibli thơ mộng với Thần Rừng, đom đóm & chiếc ô lá xanh',
    category: 'genz-anime',
    categoryLabel: 'Chibi • Anime • Gen Z',
    tags: ['Hoạt hình', 'Ghibli', 'Thơ mộng'],
    coverLayout: 'cartoon-forest-spirit',
    themeId: 'garden-floral',
    groomFull: 'Đỗ Gia Huy',
    groomShort: 'Gia Huy',
    brideFull: 'Vũ Khánh Chi',
    brideShort: 'Khánh Chi',
    venueName: 'Thảo Điền Village Garden',
    address: '197/1 Nguyễn Văn Hưởng, Thủ Đức, TP. Hồ Chí Minh',
    dateDisplay: 'Chủ Nhật, 17 Tháng 10, 2027',
    timeDisplay: '17:00',
    lunarDate: 'Nhằm ngày 17 tháng 09 năm Đinh Mùi',
    targetIsoDate: '2027-10-17T17:00:00+07:00',
    heroArtwork: REAL_COUPLE_PHOTOS.forestHero,
    storyTitle: 'Che Chung Chiếc Ô Nhỏ Dưới Ánh Đom Đóm',
    storyText:
      'Như một thước phim hoạt hình dịu êm giữa khu rừng cổ tích, chúng mình mong được đón bạn tới không gian xanh mát, lắng nghe tiếng nhạc du dương và cùng chúc phúc cho tổ ấm nhỏ.',
    isVip: true,
  },
  {
    id: 'tpl-cartoon-magic-moon',
    slug: 'anh-trang-phep-thuat-no-do',
    templateName: 'Thiệp Ánh Trăng Phép Thuật & Nơ Đỏ',
    subtitle: 'Anime cổ tích vầng trăng khuyết, sao lấp lánh và cặp đôi công chúa – hoàng tử',
    category: 'genz-anime',
    categoryLabel: 'Chibi • Anime • Gen Z',
    tags: ['Anime', 'Phép thuật', 'Ánh trăng'],
    coverLayout: 'cartoon-magic-moon',
    themeId: 'anime-sakura',
    groomFull: 'Hoàng Tuấn Kiệt',
    groomShort: 'Tuấn Kiệt',
    brideFull: 'Nguyễn Ngọc Trâm',
    brideShort: 'Ngọc Trâm',
    venueName: 'Gem Center Ballroom',
    address: '08 Nguyễn Bỉnh Khiêm, Quận 1, TP. Hồ Chí Minh',
    dateDisplay: 'Thứ Bảy, 13 Tháng 11, 2027',
    timeDisplay: '18:00',
    lunarDate: 'Nhằm ngày 14 tháng 10 năm Đinh Mùi',
    targetIsoDate: '2027-11-13T18:00:00+07:00',
    heroArtwork: REAL_COUPLE_PHOTOS.magicMoonHero,
    storyTitle: 'Nhân Danh Ánh Trăng — Chốt Đơn Trọn Đời!',
    storyText:
      'Dưới bầu trời sao lấp lánh và vầng trăng khuyết dịu dàng, câu chuyện tình yêu của tụi mình chính thức bước sang chương mới. Hẹn gặp bạn trong đêm tiệc diệu kỳ này nhé!',
    isVip: false,
  },
  {
    id: 'tpl-cartoon-electric',
    slug: 'cap-doi-dien-quang-sieu-cung',
    templateName: 'Thiệp Cặp Đôi Điện Quang Siêu Cưng',
    subtitle: 'Thẻ bài hoạt hình vàng rực siêu đáng yêu với đôi linh vật má đỏ & tia sét tình yêu',
    category: 'genz-anime',
    categoryLabel: 'Chibi • Anime • Gen Z',
    tags: ['Hoạt hình', 'Thẻ bài', 'Siêu cưng'],
    coverLayout: 'cartoon-electric-cute',
    themeId: 'chibi-pastel',
    groomFull: 'Bùi Minh Đức',
    groomShort: 'Minh Đức',
    brideFull: 'Lý Phương Linh',
    brideShort: 'Phương Linh',
    venueName: 'Trống Đồng Palace Hàng Cót',
    address: '40 Hàng Cót, Hoàn Kiếm, Hà Nội',
    dateDisplay: 'Chủ Nhật, 05 Tháng 12, 2027',
    timeDisplay: '11:30',
    lunarDate: 'Nhằm ngày 07 tháng 11 năm Đinh Mùi',
    targetIsoDate: '2027-12-05T11:30:00+07:00',
    heroArtwork: REAL_COUPLE_PHOTOS.electricHero,
    storyTitle: 'Bắt Trọn Tình Yêu — HP 9999!',
    storyText:
      'Vừa chạm ánh mắt là "dính điện" ngay lập tức! Tụi mình đã sẵn sàng tiến hóa lên cấp độ Vợ Chồng — rất mong sự góp mặt đầy năng lượng của các chiến hữu trong buổi tiệc cưới!',
    isVip: true,
  },
  {
    id: 'tpl-cartoon-bday-robocat',
    slug: 'sinh-nhat-meo-may-banh-kem',
    templateName: 'Thiệp Sinh Nhật Mèo Máy & Bánh Kem Vui Nhộn',
    subtitle: 'Thiệp sinh nhật hoạt hình Mèo Máy đội mũ tiệc cùng bánh kem 2 tầng cho bé & fan anime',
    category: 'birthday',
    categoryLabel: 'Thiệp Sinh Nhật',
    tags: ['Sinh nhật', 'Mèo máy', 'Hoạt hình'],
    coverLayout: 'cartoon-birthday-party',
    themeId: 'chibi-pastel',
    groomFull: 'Bé Bi (Nguyễn Minh Khang)',
    groomShort: 'Bé Bi',
    brideFull: 'Tròn 5 Tuổi',
    brideShort: 'Tròn 5 Tuổi',
    venueName: 'Khu Vui Chơi & Tiệc Sinh Nhật Kidz Wonderland',
    address: 'Tầng 4 Vincom Mega Mall, Hà Nội',
    dateDisplay: 'Chủ Nhật, 25 Tháng 07, 2027',
    timeDisplay: '17:30',
    lunarDate: 'Dress code: Xanh Da Trời • Vàng Tươi',
    targetIsoDate: '2027-07-25T17:30:00+07:00',
    heroArtwork: REAL_COUPLE_PHOTOS.birthdayHero,
    storyTitle: 'Chú Mèo Máy Mời Bạn Tới Ăn Bánh Kem!',
    storyText:
      'Bé Bi tròn 5 tuổi rồi! Cả nhà mời ông bà, cô chú và các bạn nhỏ cùng đến thổi nến, chơi trò chơi vui nhộn và ăn bánh kem dâu tây siêu to khổng lồ với Mèo Máy nha!',
    isBirthday: true,
    birthdayAge: 'Tròn 5 Tuổi',
    badge: 'Mới',
    isVip: false,
  },
];

export const CARTOON_CARDS_BY_SLUG: Record<string, WeddingCardData> = Object.fromEntries(
  CARTOON_SEEDS.map((seed) => [seed.slug, buildCartoonCard(seed)])
);

export const CARTOON_TEMPLATE_ITEMS: TemplateItem[] = CARTOON_SEEDS.map((seed) => ({
  id: seed.id,
  slug: seed.slug,
  name: seed.templateName,
  subtitle: seed.subtitle,
  category: seed.category,
  categoryLabel: seed.categoryLabel,
  tags: seed.tags,
  coverLayout: seed.coverLayout,
  themeId: seed.themeId,
  previewImage: seed.heroArtwork,
  badge: seed.badge,
  isVip: seed.isVip,
  preset: CARTOON_CARDS_BY_SLUG[seed.slug],
}));
