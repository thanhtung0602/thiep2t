import {
  Envelope3DStyleOption,
  TemplateCoverLayout,
  TemplateItem,
  ThemeId,
  WeddingCardData,
} from '../types/wedding';

interface VnTraditionalSeed {
  id: string;
  slug: string;
  templateName: string;
  subtitle: string;
  category?: 'traditional' | 'modern' | 'floral';
  categoryLabel?: string;
  tags: string[];
  coverLayout: TemplateCoverLayout;
  themeId: ThemeId;
  isVip: boolean;
  badge?: string;
  envelopeStyle: Envelope3DStyleOption;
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
  heroPhoto: string;
  groomAvatar: string;
  brideAvatar: string;
  gallery: string[];
  dateDisplay: string;
  timeDisplay: string;
  lunarDate: string;
  targetIsoDate: string;
  ceremonyTitle: string;
  ceremonyTime: string;
  venueName: string;
  address: string;
  storyTitle: string;
  storyText: string;
  trackId: string;
  trackTitle: string;
  accentColor: string;
  bgColor?: string;
}

const VN_TRADITIONAL_SEEDS: VnTraditionalSeed[] = [
  // ==================== MẪU ĐẶC BIỆT: THIỆP GẬP BA HOA XANH NAVY TINH KHÔI ====================
  {
    id: 'tpl-vn-hoa-xanh-navy',
    slug: 'van-nam-huyen-trang-navy',
    templateName: 'Hoa Xanh Navy - Thiệp Gập Ba Tinh Khôi',
    subtitle: 'Thiệp giấy mỹ thuật trắng sứ gập 3 tầng, hoa hồng xanh Navy màu nước & timeline 4 mốc thanh lịch',
    category: 'modern',
    categoryLabel: 'Hiện đại Tối giản',
    tags: ['Hiện đại', 'Hoa Xanh Navy'],
    coverLayout: 'vn-hoa-xanh-navy',
    themeId: 'modern-ivory',
    isVip: false,
    badge: 'Mới',
    envelopeStyle: 'classic-envelope',
    groomFull: 'Nguyễn Văn Nam',
    groomShort: 'Nam',
    groomFather: 'Ông Nguyễn Văn Trường',
    groomMother: 'Bà Phạm Minh Hường',
    groomAddress: 'Bãi Cháy, TP. Hạ Long, Quảng Ninh',
    brideFull: 'Nguyễn Thị Huyền Trang',
    brideShort: 'Trang',
    brideFather: 'Ông Nguyễn Quang Hải',
    brideMother: 'Bà Trần Thu Thủy',
    brideAddress: 'Hồng Hải, TP. Hạ Long, Quảng Ninh',
    heroPhoto:
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85',
    groomAvatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    brideAvatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=900&q=80',
    ],
    dateDisplay: 'Chủ Nhật, 19 Tháng 12, 2027',
    timeDisplay: '11:00',
    lunarDate: 'Tức ngày 22 tháng 11 năm Đinh Mùi',
    targetIsoDate: '2027-12-19T11:00:00+07:00',
    ceremonyTitle: 'Tiệc Mừng Lễ Thành Hôn',
    ceremonyTime: '11:00',
    venueName: 'KHÁCH SẠN SÀI GÒN - HẠ LONG',
    address: '168 Đường Hạ Long - Bãi Cháy - TP. Hạ Long - Quảng Ninh',
    storyTitle: 'Rất Hân Hạnh Được Đón Tiếp',
    storyText:
      'Trân trọng kính mời Quý khách tới dự tiệc mừng Lễ Thành Hôn cùng gia đình chúng tôi trong không gian tinh khôi bên vịnh Hạ Long.',
    trackId: 'canon-ivory',
    trackTitle: 'Khúc Nhạc Hôn Lễ (Canon in D Piano)',
    accentColor: '#1E3A5F',
    bgColor: '#F8FAFC',
  },

  // ==================== MẪU ĐẶC BIỆT: THIỆP GẬP SONG HỶ HOA HỒNG ĐỎ TRẮNG ====================
  {
    id: 'tpl-vn-vu-quy-hoa-hong',
    slug: 'tran-dat-nguyen-hang-vu-quy',
    templateName: 'Vu Quy Hoa Hồng Đỏ - Thiệp Gập Song Hỷ',
    subtitle: 'Thiệp gập truyền thống cánh đỏ Song Hỷ, hoa hồng đỏ trắng & bố cục 2 trang lễ Vu Quy',
    tags: ['Truyền thống', 'Lễ Vu Quy'],
    coverLayout: 'vn-vu-quy-hoa-hong',
    themeId: 'royal-crimson',
    isVip: false,
    badge: 'Mới',
    envelopeStyle: 'trifold-gate',
    groomFull: 'Trần Đạt',
    groomShort: 'Trần Đạt',
    groomFather: 'Ông Trần Văn Trọng',
    groomMother: 'Bà Lê Thị Thoan',
    groomAddress: 'Huyện Thủy Nguyên, TP. Hải Phòng',
    brideFull: 'Nguyễn Hằng',
    brideShort: 'Nguyễn Hằng',
    brideFather: 'Ông Nguyễn Văn Minh',
    brideMother: 'Bà Đỗ Thị Lý',
    brideAddress: 'Thôn 1 - Xã Kỳ Sơn - Thủy Nguyên - Hải Phòng',
    heroPhoto:
      'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=85',
    groomAvatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    brideAvatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80',
    ],
    dateDisplay: 'Chủ Nhật, 28 Tháng 3, 2027',
    timeDisplay: '11:00',
    lunarDate: 'Tức ngày 21 Tháng 02 Năm Đinh Mùi',
    targetIsoDate: '2027-03-28T11:00:00+07:00',
    ceremonyTitle: 'Bữa Cơm Thân Mật Mừng Lễ Vu Quy',
    ceremonyTime: '11:00',
    venueName: 'GIA ĐÌNH NHÀ GÁI',
    address: 'Thôn 1 - Xã Kỳ Sơn - Thủy Nguyên - Hải Phòng',
    storyTitle: 'Sự Hiện Diện Của Quý Khách',
    storyText:
      'Sự hiện diện của Quý khách là niềm vinh hạnh cho gia đình chúng tôi! Trân trọng kính mời gia đình, anh chị em và bạn bè thân thiết đến dự bữa cơm thân mật mừng Lễ Vu Quy.',
    trackId: 'se-chi-luon-kim',
    trackTitle: 'Se Chỉ Luồn Kim (Sáo Trúc & Hòa tấu)',
    accentColor: '#C81E2B',
    bgColor: '#FFF9F8',
  },

  // ==================== 5 MẪU TRUYỀN THỐNG VIỆT NAM — MIỄN PHÍ (FREE) ====================
  {
    id: 'tpl-vn-trau-cau-xanh',
    slug: 'duc-manh-thu-phuong-trau-cau',
    templateName: 'Trầu Cau Xanh Lá - Quê Hương Bắc Bộ',
    subtitle: 'Nền giấy dó ngà kết hợp lá trầu xanh & quả cau son đậm tình duyên Bắc Bộ',
    tags: ['Truyền thống', 'Trầu Cau'],
    coverLayout: 'vn-trau-cau-xanh',
    themeId: 'garden-floral',
    isVip: false,
    badge: 'Mới',
    envelopeStyle: 'classic-envelope',
    groomFull: 'Nguyễn Đức Mạnh',
    groomShort: 'Đức Mạnh',
    groomFather: 'Ông Nguyễn Văn Hùng',
    groomMother: 'Bà Trần Thị Lan',
    groomAddress: 'Phường Suối Hoa, TP. Bắc Ninh',
    brideFull: 'Lê Thu Phương',
    brideShort: 'Thu Phương',
    brideFather: 'Ông Lê Quang Hải',
    brideMother: 'Bà Phạm Thị Hương',
    brideAddress: 'Phường Tiền An, TP. Bắc Ninh',
    heroPhoto:
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85',
    groomAvatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    brideAvatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=900&q=80',
    ],
    dateDisplay: 'Chủ Nhật, 14 Tháng 11, 2027',
    timeDisplay: '11:00',
    lunarDate: 'Tức ngày 16 Tháng 10 Năm Đinh Mùi',
    targetIsoDate: '2027-11-14T11:00:00+07:00',
    ceremonyTitle: 'Lễ Ăn Hỏi & Lễ Thành Hôn',
    ceremonyTime: '08:30',
    venueName: 'Trung tâm Tiệc cưới Kinh Bắc Palace',
    address: 'Đường Lý Thái Tổ, TP. Bắc Ninh',
    storyTitle: 'Miếng Trầu Nên Duyên',
    storyText:
      '“Miếng trầu là đầu câu chuyện” — từ buổi gặp gỡ ngày xuân quê hương Quan họ đến lễ gia tiên ấm cúng hôm nay, chúng mình trân trọng kính mời hai họ và bạn bè về chung vui.',
    trackId: 'qua-cau-gio-bay',
    trackTitle: 'Qua Cầu Gió Bay (Đàn Tranh Rộn Ràng)',
    accentColor: '#2D6A4F',
    bgColor: '#FAF7F0',
  },
  {
    id: 'tpl-vn-sen-hong-thuan-viet',
    slug: 'minh-triet-ngoc-mai-sen-hong',
    templateName: 'Sen Hồng Đồng Tháp - Cửa Trăng Thuần Việt',
    subtitle: 'Khung tròn cửa trăng mềm mại cùng họa tiết hoa sen hồng thanh khiết',
    tags: ['Truyền thống', 'Sen Hồng'],
    coverLayout: 'vn-sen-hong-thuan-viet',
    themeId: 'lotus-pastel',
    isVip: false,
    badge: 'Mới',
    envelopeStyle: 'trifold-gate',
    groomFull: 'Trần Minh Triết',
    groomShort: 'Minh Triết',
    groomFather: 'Ông Trần Văn Phước',
    groomMother: 'Bà Huỳnh Thị Mỹ Linh',
    groomAddress: 'Phường 1, TP. Cao Lãnh, Đồng Tháp',
    brideFull: 'Võ Ngọc Mai',
    brideShort: 'Ngọc Mai',
    brideFather: 'Ông Võ Thành Công',
    brideMother: 'Bà Nguyễn Thị Bích Thủy',
    brideAddress: 'Phường 4, TP. Cao Lãnh, Đồng Tháp',
    heroPhoto:
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=85',
    groomAvatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    brideAvatar:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1529634806980-85c3dd6d34ac?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=900&q=80',
    ],
    dateDisplay: 'Thứ Bảy, 20 Tháng 11, 2027',
    timeDisplay: '11:30',
    lunarDate: 'Tức ngày 22 Tháng 10 Năm Đinh Mùi',
    targetIsoDate: '2027-11-20T11:30:00+07:00',
    ceremonyTitle: 'Lễ Vu Quy & Tiệc Chung Vui',
    ceremonyTime: '09:00',
    venueName: 'Nhà hàng Sen Hồng Đồng Tháp',
    address: 'Số 18 Đường 30/4, TP. Cao Lãnh, Đồng Tháp',
    storyTitle: 'Hương Sen Mùa Hạ',
    storyText:
      'Dịu dàng như cánh sen hồng nở giữa đầm quê, tình yêu của chúng mình lớn lên từ những điều bình dị nhất và chín muồi trong lời chúc phúc của hai bên gia đình.',
    trackId: 'beo-dat-may-troi',
    trackTitle: 'Bèo Dạt Mây Trôi (Hòa tấu Sâu Lắng)',
    accentColor: '#BE185D',
    bgColor: '#FFF7FA',
  },
  {
    id: 'tpl-vn-ao-dai-do-son',
    slug: 'tuan-kiet-thanh-van-ao-dai',
    templateName: 'Áo Dài Đỏ Son - Bố Cục Hai Cột Cổ Điển',
    subtitle: 'Thiết kế chia đôi hiện đại pha nét đỏ son lễ cưới Việt Nam trang trọng',
    tags: ['Truyền thống', 'Áo Dài'],
    coverLayout: 'vn-ao-dai-do-son',
    themeId: 'royal-crimson',
    isVip: false,
    envelopeStyle: 'classic-envelope',
    groomFull: 'Phạm Tuấn Kiệt',
    groomShort: 'Tuấn Kiệt',
    groomFather: 'Ông Phạm Văn Dũng',
    groomMother: 'Bà Đỗ Thị Thanh Nga',
    groomAddress: 'Quận Hoàn Kiếm, TP. Hà Nội',
    brideFull: 'Hoàng Thanh Vân',
    brideShort: 'Thanh Vân',
    brideFather: 'Ông Hoàng Minh Sơn',
    brideMother: 'Bà Vũ Thị Mai Phương',
    brideAddress: 'Quận Hai Bà Trưng, TP. Hà Nội',
    heroPhoto:
      'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=85',
    groomAvatar:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80',
    brideAvatar:
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80',
    ],
    dateDisplay: 'Chủ Nhật, 28 Tháng 11, 2027',
    timeDisplay: '17:30',
    lunarDate: 'Tức ngày 01 Tháng 11 Năm Đinh Mùi',
    targetIsoDate: '2027-11-28T17:30:00+07:00',
    ceremonyTitle: 'Lễ Rước Dâu & Tiệc Thành Hôn',
    ceremonyTime: '09:00',
    venueName: 'Khách sạn Hà Nội Daewoo Ballroom',
    address: '360 Kim Mã, Quận Ba Đình, Hà Nội',
    storyTitle: 'Tà Áo Dài Ngày Cưới',
    storyText:
      'Giữa nhịp sống phố phường Hà Nội, chúng mình chọn giữ trọn nét đẹp truyền thống trong tà áo dài đỏ son thắm đượm nghĩa tình trăm năm.',
    trackId: 'se-chi-luon-kim',
    trackTitle: 'Se Chỉ Luồn Kim (Sáo Trúc & Hòa tấu)',
    accentColor: '#991B1B',
  },
  {
    id: 'tpl-vn-tre-ngoc-lang-que',
    slug: 'quoc-bao-minh-thu-truc-xanh',
    templateName: 'Trúc Xanh Phố Cổ - Giấy Dó Song Gỗ',
    subtitle: 'Nền giấy dó kem mộc mạc với khung cửa sổ song gỗ nâu và đốt trúc xanh',
    tags: ['Truyền thống', 'Giấy Dó'],
    coverLayout: 'vn-tre-ngoc-lang-que',
    themeId: 'espresso-brown',
    isVip: false,
    envelopeStyle: 'imperial-scroll',
    groomFull: 'Đặng Quốc Bảo',
    groomShort: 'Quốc Bảo',
    groomFather: 'Ông Đặng Văn Hòa',
    groomMother: 'Bà Bùi Thị Hạnh',
    groomAddress: 'TP. Ninh Bình, Tỉnh Ninh Bình',
    brideFull: 'Nguyễn Minh Thư',
    brideShort: 'Minh Thư',
    brideFather: 'Ông Nguyễn Hữu Lợi',
    brideMother: 'Bà Ngô Thị Thu Hiền',
    brideAddress: 'TP. Nam Định, Tỉnh Nam Định',
    heroPhoto:
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=85',
    groomAvatar:
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80',
    brideAvatar:
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1529634806980-85c3dd6d34ac?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=900&q=80',
    ],
    dateDisplay: 'Thứ Bảy, 04 Tháng 12, 2027',
    timeDisplay: '11:00',
    lunarDate: 'Tức ngày 07 Tháng 11 Năm Đinh Mùi',
    targetIsoDate: '2027-12-04T11:00:00+07:00',
    ceremonyTitle: 'Lễ Gia Tiên & Tiệc Cưới',
    ceremonyTime: '08:45',
    venueName: 'Nhà hàng Tràng An Heritage',
    address: 'Đường Tràng An, TP. Ninh Bình',
    storyTitle: 'Bình Yên Dưới Mái Nhà Chung',
    storyText:
      'Không ồn ào phô trương, chỉ cần một mái ấm bình yên có tiếng cười của gia đình và hai chữ thủy chung trọn đời bên nhau.',
    trackId: 'beo-dat-may-troi',
    trackTitle: 'Bèo Dạt Mây Trôi (Hòa tấu Sâu Lắng)',
    accentColor: '#5C4033',
    bgColor: '#F5EFE4',
  },
  {
    id: 'tpl-vn-hoa-mai-nam-bo',
    slug: 'hoang-phuc-kieu-trinh-hoa-mai',
    templateName: 'Vu Quy Hoa Mai Vàng - Rộn Ràng Nam Bộ',
    subtitle: 'Cành mai vàng 5 cánh rực rỡ trên nền đỏ cam ấm cùng khung khánh cổ truyền',
    tags: ['Truyền thống', 'Hoa Mai'],
    coverLayout: 'vn-hoa-mai-nam-bo',
    themeId: 'royal-crimson',
    isVip: false,
    badge: 'Mới',
    envelopeStyle: 'classic-envelope',
    groomFull: 'Huỳnh Hoàng Phúc',
    groomShort: 'Hoàng Phúc',
    groomFather: 'Ông Huỳnh Tấn Tài',
    groomMother: 'Bà Trương Thị Ngọc Ánh',
    groomAddress: 'Quận Ninh Kiều, TP. Cần Thơ',
    brideFull: 'Lâm Kiều Trinh',
    brideShort: 'Kiều Trinh',
    brideFather: 'Ông Lâm Văn Lộc',
    brideMother: 'Bà Phan Thị Kim Chi',
    brideAddress: 'Quận Bình Thủy, TP. Cần Thơ',
    heroPhoto:
      'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1200&q=85',
    groomAvatar:
      'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=600&q=80',
    brideAvatar:
      'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=900&q=80',
    ],
    dateDisplay: 'Chủ Nhật, 12 Tháng 12, 2027',
    timeDisplay: '11:30',
    lunarDate: 'Tức ngày 15 Tháng 11 Năm Đinh Mùi',
    targetIsoDate: '2027-12-12T11:30:00+07:00',
    ceremonyTitle: 'Lễ Tân Hôn & Tiệc Mừng',
    ceremonyTime: '09:00',
    venueName: 'Trung tâm Hội nghị Mường Thanh Cần Thơ',
    address: 'Khu E1, Cồn Cái Khế, Ninh Kiều, Cần Thơ',
    storyTitle: 'Sắc Mai Vàng Ngày Đón Dâu',
    storyText:
      'Rộn ràng tiếng cười miền Tây sông nước, nhà trai nhà gái hòa chung niềm vui lớn. Kính mời cô dì chú bác và bạn bè đến nâng ly chúc phúc!',
    trackId: 'se-chi-luon-kim',
    trackTitle: 'Se Chỉ Luồn Kim (Sáo Trúc & Hòa tấu)',
    accentColor: '#D97706',
  },

  // ==================== 5 MẪU TRUYỀN THỐNG VIỆT NAM — VIP ĐỘC BẢN ====================
  {
    id: 'tpl-vn-dong-son-lac-viet',
    slug: 'quang-vinh-khanh-ngoc-dong-son',
    templateName: 'Trống Đồng Đông Sơn - Hào Khí Lạc Việt',
    subtitle: 'Hoa văn Mặt Trời 12 cánh & Chim Lạc khắc vàng ròng trên nền đồng đỏ hoàng kim',
    tags: ['VIP', 'Trống Đồng'],
    coverLayout: 'vn-dong-son-lac-viet',
    themeId: 'royal-crimson',
    isVip: true,
    badge: 'VIP',
    envelopeStyle: 'royal-doors',
    groomFull: 'Lê Quang Vinh',
    groomShort: 'Quang Vinh',
    groomFather: 'Ông Lê Văn Chiến',
    groomMother: 'Bà Nguyễn Thị Hồng Nhung',
    groomAddress: 'Quận Tây Hồ, TP. Hà Nội',
    brideFull: 'Trịnh Khánh Ngọc',
    brideShort: 'Khánh Ngọc',
    brideFather: 'Ông Trịnh Quốc Cường',
    brideMother: 'Bà Đinh Thị Thanh Tâm',
    brideAddress: 'Quận Cầu Giấy, TP. Hà Nội',
    heroPhoto:
      'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=85',
    groomAvatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    brideAvatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80',
    ],
    dateDisplay: 'Thứ Bảy, 18 Tháng 12, 2027',
    timeDisplay: '18:00',
    lunarDate: 'Tức ngày 21 Tháng 11 Năm Đinh Mùi',
    targetIsoDate: '2027-12-18T18:00:00+07:00',
    ceremonyTitle: 'Đại Lễ Thành Hôn',
    ceremonyTime: '09:30',
    venueName: 'JW Marriott Hanoi Grand Ballroom',
    address: 'Số 8 Đỗ Đức Dục, Nam Từ Liêm, Hà Nội',
    storyTitle: 'Dấu Ấn Nghìn Năm Văn Hiến',
    storyText:
      'Tự hào bản sắc Lạc Việt ngàn đời, chúng mình viết nên chương mới hạnh phúc dưới ánh mặt trời Đông Sơn rực rỡ và sự chứng giám của gia đình hai bên.',
    trackId: 'qua-cau-gio-bay',
    trackTitle: 'Qua Cầu Gió Bay (Đàn Tranh Rộn Ràng)',
    accentColor: '#E5C158',
  },
  {
    id: 'tpl-vn-cung-dinh-hue',
    slug: 'bao-long-tuong-vy-co-do-hue',
    templateName: 'Hoàng Thành Cố Đô Huế - Pháp Lam Ngũ Sắc',
    subtitle: 'Sắc xanh chàm cung đình Huế phối đỏ chu sa & mái vòm Ngọ Môn uy nghi',
    tags: ['VIP', 'Cố Đô Huế'],
    coverLayout: 'vn-cung-dinh-hue',
    themeId: 'midnight-velvet',
    isVip: true,
    badge: 'VIP',
    envelopeStyle: 'royal-doors',
    groomFull: 'Tôn Thất Bảo Long',
    groomShort: 'Bảo Long',
    groomFather: 'Ông Tôn Thất Minh Quân',
    groomMother: 'Bà Nguyễn Phước Ngọc Lan',
    groomAddress: 'Phường Vĩnh Ninh, TP. Huế',
    brideFull: 'Nguyễn Khoa Tường Vy',
    brideShort: 'Tường Vy',
    brideFather: 'Ông Nguyễn Khoa Đức Anh',
    brideMother: 'Bà Lê Thị Kim Phượng',
    brideAddress: 'Phường Phú Hội, TP. Huế',
    heroPhoto:
      'https://images.unsplash.com/photo-1529634806980-85c3dd6d34ac?auto=format&fit=crop&w=1200&q=85',
    groomAvatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    brideAvatar:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1529634806980-85c3dd6d34ac?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=900&q=80',
    ],
    dateDisplay: 'Chủ Nhật, 26 Tháng 12, 2027',
    timeDisplay: '17:30',
    lunarDate: 'Tức ngày 29 Tháng 11 Năm Đinh Mùi',
    targetIsoDate: '2027-12-26T17:30:00+07:00',
    ceremonyTitle: 'Lễ Thành Hôn Cung Đình',
    ceremonyTime: '08:30',
    venueName: 'Silk Path Grand Hue Hotel & Spa',
    address: 'Số 02 Lê Lợi, Phường Vĩnh Ninh, TP. Huế',
    storyTitle: 'Duyên Tình Bên Dòng Hương Giang',
    storyText:
      'Như nét pháp lam ngũ sắc bền màu cùng năm tháng Cố Đô, tình duyên đôi lứa kết chặt trong lễ nghi trang trọng và lời chúc phúc ấm áp của người thân.',
    trackId: 'beo-dat-may-troi',
    trackTitle: 'Bèo Dạt Mây Trôi (Hòa tấu Sâu Lắng)',
    accentColor: '#E2C275',
  },
  {
    id: 'tpl-vn-long-phung-son-mai',
    slug: 'gia-huy-ngoc-tram-son-mai',
    templateName: 'Long Phụng Sum Vầy - Sơn Mài Dát Vàng',
    subtitle: 'Chất liệu sơn mài đen tuyền khảm vàng lá 24K & dấu triện son quý phái',
    tags: ['VIP', 'Sơn Mài'],
    coverLayout: 'vn-long-phung-son-mai',
    themeId: 'midnight-velvet',
    isVip: true,
    badge: 'VIP',
    envelopeStyle: 'crystal-prism',
    groomFull: 'Vũ Gia Huy',
    groomShort: 'Gia Huy',
    groomFather: 'Ông Vũ Đình Khải',
    groomMother: 'Bà Đặng Thị Bích Ngọc',
    groomAddress: 'Quận 1, TP. Hồ Chí Minh',
    brideFull: 'Đoàn Ngọc Trâm',
    brideShort: 'Ngọc Trâm',
    brideFather: 'Ông Đoàn Thanh Phong',
    brideMother: 'Bà Lưu Thị Thu Hà',
    brideAddress: 'Quận 3, TP. Hồ Chí Minh',
    heroPhoto:
      'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1200&q=85',
    groomAvatar:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80',
    brideAvatar:
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=900&q=80',
    ],
    dateDisplay: 'Thứ Bảy, 08 Tháng 1, 2028',
    timeDisplay: '18:00',
    lunarDate: 'Tức ngày 12 Tháng 12 Năm Đinh Mùi',
    targetIsoDate: '2028-01-08T18:00:00+07:00',
    ceremonyTitle: 'Dạ Tiệc Long Phụng Sum Vầy',
    ceremonyTime: '18:00',
    venueName: 'GEM Center Grand Ballroom',
    address: 'Số 8 Nguyễn Bỉnh Khiêm, Quận 1, TP.HCM',
    storyTitle: 'Sơn Mài Dát Vàng — Nghĩa Tình Bền Lâu',
    storyText:
      'Như từng lớp sơn mài mài giũa công phu để tỏa sáng ánh vàng 24K, tình yêu của chúng mình đi qua thời gian càng thêm son sắt và trân quý.',
    trackId: 'eternal-vow',
    trackTitle: 'Lời Hứa Trăm Năm (Ngũ Cung Nhẹ Nhàng)',
    accentColor: '#F5C451',
  },
  {
    id: 'tpl-vn-den-long-hoi-an',
    slug: 'minh-duc-phuong-anh-hoi-an',
    templateName: 'Đêm Hội An Đèn Lồng - Phố Hội Lãng Mạn',
    subtitle: 'Dãy đèn lồng lụa ngũ sắc phố cổ Hội An tỏa sáng trên khung cửa vòm gỗ trầm',
    tags: ['VIP', 'Hội An'],
    coverLayout: 'vn-den-long-hoi-an',
    themeId: 'espresso-brown',
    isVip: true,
    badge: 'VIP',
    envelopeStyle: 'trifold-gate',
    groomFull: 'Phan Minh Đức',
    groomShort: 'Minh Đức',
    groomFather: 'Ông Phan Văn Bình',
    groomMother: 'Bà Võ Thị Thu Thủy',
    groomAddress: 'Quận Hải Châu, TP. Đà Nẵng',
    brideFull: 'Trần Phương Anh',
    brideShort: 'Phương Anh',
    brideFather: 'Ông Trần Hữu Phúc',
    brideMother: 'Bà Nguyễn Thị Kim Dung',
    brideAddress: 'Phường Minh An, TP. Hội An',
    heroPhoto:
      'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=1200&q=85',
    groomAvatar:
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80',
    brideAvatar:
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1529634806980-85c3dd6d34ac?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80',
    ],
    dateDisplay: 'Chủ Nhật, 16 Tháng 1, 2028',
    timeDisplay: '17:30',
    lunarDate: 'Tức ngày 20 Tháng 12 Năm Đinh Mùi',
    targetIsoDate: '2028-01-16T17:30:00+07:00',
    ceremonyTitle: 'Tiệc Cưới Đêm Phố Hội',
    ceremonyTime: '17:30',
    venueName: 'Anantara Hoi An Riverside Garden',
    address: 'Số 1 Phạm Hồng Thái, TP. Hội An, Quảng Nam',
    storyTitle: 'Ánh Đèn Lồng Bên Sông Hoài',
    storyText:
      'Một đêm thả hoa đăng bên sông Hoài nên duyên định mệnh — kính mời những người thương yêu đến chia sẻ ánh sáng ấm áp của ngày hạnh phúc nhất đời chúng mình.',
    trackId: 'qua-cau-gio-bay',
    trackTitle: 'Qua Cầu Gió Bay (Đàn Tranh Rộn Ràng)',
    accentColor: '#F59E0B',
  },
  {
    id: 'tpl-vn-cuon-thu-hoang-gia',
    slug: 'nhat-hoang-thanh-ha-cuon-thu',
    templateName: 'Chiếu Thư Phượng Hoàng - Sắc Phong Đế Đô',
    subtitle: 'Cuốn thư gấm vàng nạm trục gỗ mun & ấn triện son đỏ cực kỳ uy nghi',
    tags: ['VIP', 'Cuốn Thư'],
    coverLayout: 'vn-cuon-thu-hoang-gia',
    themeId: 'royal-crimson',
    isVip: true,
    badge: 'VIP',
    envelopeStyle: 'imperial-scroll',
    groomFull: 'Đỗ Nhật Hoàng',
    groomShort: 'Nhật Hoàng',
    groomFather: 'Ông Đỗ Mạnh Trường',
    groomMother: 'Bà Lê Thị Kim Yến',
    groomAddress: 'Quận Ba Đình, TP. Hà Nội',
    brideFull: 'Bùi Thanh Hà',
    brideShort: 'Thanh Hà',
    brideFather: 'Ông Bùi Xuân Thủy',
    brideMother: 'Bà Phạm Thị Minh Nguyệt',
    brideAddress: 'Quận Đống Đa, TP. Hà Nội',
    heroPhoto:
      'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1200&q=85',
    groomAvatar:
      'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=600&q=80',
    brideAvatar:
      'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80',
    ],
    dateDisplay: 'Thứ Bảy, 22 Tháng 1, 2028',
    timeDisplay: '11:30',
    lunarDate: 'Tức ngày 26 Tháng 12 Năm Đinh Mùi',
    targetIsoDate: '2028-01-22T11:30:00+07:00',
    ceremonyTitle: 'Lễ Thành Hôn & Yến Tiệc',
    ceremonyTime: '09:00',
    venueName: 'Sofitel Legend Metropole Hanoi',
    address: '15 Ngô Quyền, Hoàn Kiếm, Hà Nội',
    storyTitle: 'Sắc Phong Duyên Phận Trăm Năm',
    storyText:
      'Trân trọng mở cuốn thư hồng báo tin đại hỷ của hai gia đình. Sự hiện diện quý báu của Quý khách là niềm vinh dự lớn lao của đôi tân lang – tân nương.',
    trackId: 'se-chi-luon-kim',
    trackTitle: 'Se Chỉ Luồn Kim (Sáo Trúc & Hòa tấu)',
    accentColor: '#991B1B',
    bgColor: '#FBF5E6',
  },
];

function buildVnTraditionalCard(seed: VnTraditionalSeed): WeddingCardData {
  return {
    slug: seed.slug,
    themeId: seed.themeId,
    templateName: seed.templateName,
    isVip: seed.isVip,
    hideBranding: seed.isVip,
    groom: {
      fullName: seed.groomFull,
      shortName: seed.groomShort,
      roleTitle: 'Trưởng Nam',
      fatherName: seed.groomFather,
      motherName: seed.groomMother,
      familyAddress: seed.groomAddress,
      avatarUrl: seed.groomAvatar,
    },
    bride: {
      fullName: seed.brideFull,
      shortName: seed.brideShort,
      roleTitle: 'Ái Nữ',
      fatherName: seed.brideFather,
      motherName: seed.brideMother,
      familyAddress: seed.brideAddress,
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
        id: `${seed.id}-ceremony`,
        title: seed.ceremonyTitle,
        time: seed.ceremonyTime,
        date: seed.dateDisplay,
        lunarDate: seed.lunarDate,
        venueName: 'Tư Gia Hai Họ',
        address: seed.groomAddress,
        mapUrl: `https://maps.google.com/?q=${encodeURIComponent(seed.groomAddress)}`,
      },
      {
        id: `${seed.id}-banquet`,
        title: 'Tiệc Cưới Chung Vui',
        time: seed.timeDisplay,
        date: seed.dateDisplay,
        lunarDate: seed.lunarDate,
        venueName: seed.venueName,
        address: seed.address,
        mapUrl: `https://maps.google.com/?q=${encodeURIComponent(seed.venueName)}`,
      },
    ],
    timeline: [
      { id: `${seed.id}-t1`, time: seed.ceremonyTime, title: 'Lễ Gia Tiên & Trao Quả', icon: 'home' },
      { id: `${seed.id}-t2`, time: '10:30', title: 'Đón Khách & Chụp Ảnh Lưu Niệm', icon: 'camera' },
      { id: `${seed.id}-t3`, time: seed.timeDisplay, title: 'Khai Tiệc & Nghi Lễ Thành Hôn', icon: 'rings' },
      { id: `${seed.id}-t4`, time: '12:30', title: 'Nâng Ly Chúc Phúc Hai Họ', icon: 'wine' },
    ],
    gallery: seed.gallery,
    music: {
      enabled: true,
      trackId: seed.trackId,
      trackTitle: seed.trackTitle,
    },
    bankGroom: {
      bankId: 'VCB',
      bankName: 'Vietcombank',
      accountNumber: '1028889999',
      accountHolder: seed.groomFull.toUpperCase(),
    },
    bankBride: {
      bankId: 'TCB',
      bankName: 'Techcombank',
      accountNumber: '1903666888',
      accountHolder: seed.brideFull.toUpperCase(),
    },
    customDesign: {
      envelopeStyle: seed.envelopeStyle,
      customAccentColor: seed.accentColor,
      ...(seed.bgColor ? { customBgColor: seed.bgColor } : {}),
    },
    isPublished: true,
    updatedAt: '2026-12-16T05:00:00.000Z',
  };
}

export const VN_TRADITIONAL_CARDS_BY_SLUG: Record<string, WeddingCardData> =
  VN_TRADITIONAL_SEEDS.reduce<Record<string, WeddingCardData>>((acc, seed) => {
    acc[seed.slug] = buildVnTraditionalCard(seed);
    return acc;
  }, {});

export const VN_TRADITIONAL_TEMPLATE_ITEMS: TemplateItem[] = VN_TRADITIONAL_SEEDS.map((seed) => {
  const card = VN_TRADITIONAL_CARDS_BY_SLUG[seed.slug];
  return {
    id: seed.id,
    slug: seed.slug,
    name: seed.templateName,
    subtitle: seed.subtitle,
    category: seed.category || 'traditional',
    categoryLabel: seed.categoryLabel || 'Truyền thống Đỏ Vàng',
    tags: seed.tags,
    coverLayout: seed.coverLayout,
    themeId: seed.themeId,
    previewImage: seed.heroPhoto,
    badge: seed.badge,
    isVip: seed.isVip,
    preset: card,
  };
});
