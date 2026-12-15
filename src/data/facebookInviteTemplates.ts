export type FacebookInviteCategory =
  | 'all'
  | 'formal'
  | 'minimal'
  | 'romantic'
  | 'fun'
  | 'special';

export type PronounMode = 'chung-minh' | 'hai-dua' | 'vo-chong-em' | 'gia-dinh';
export type EmojiLevel = 'balanced' | 'rich' | 'minimal';

export interface FacebookInviteInput {
  groomName: string;
  brideName: string;
  time: string;
  date: string;
  lunarDate: string;
  venue: string;
  cardLink: string;
  extraNote: string;
  pronoun: PronounMode;
  emojiLevel: EmojiLevel;
  includeHashtags: boolean;
  variantIndex: number;
}

export interface FacebookInviteTemplate {
  id: string;
  name: string;
  subtitle: string;
  badge?: string;
  category: Exclude<FacebookInviteCategory, 'all'>;
  categoryLabel: string;
  tags: string[];
  generate: (input: FacebookInviteInput) => string;
}

export const FACEBOOK_INVITE_CATEGORIES: { id: FacebookInviteCategory; label: string }[] = [
  { id: 'all', label: 'Tất cả (10 mẫu)' },
  { id: 'formal', label: 'Trang trọng' },
  { id: 'minimal', label: 'Ngắn gọn' },
  { id: 'romantic', label: 'Cảm xúc' },
  { id: 'fun', label: 'Gen Z • Hài hước' },
  { id: 'special', label: 'Báo hỷ • Song ngữ' },
];

export const PRONOUN_OPTIONS: { id: PronounMode; label: string; self: string; couple: string }[] = [
  { id: 'chung-minh', label: 'Chúng mình', self: 'chúng mình', couple: 'hai vợ chồng' },
  { id: 'hai-dua', label: 'Hai đứa', self: 'hai đứa', couple: 'hai đứa mình' },
  { id: 'vo-chong-em', label: 'Vợ chồng em', self: 'vợ chồng em', couple: 'hai vợ chồng em' },
  { id: 'gia-dinh', label: 'Gia đình chúng tôi', self: 'gia đình chúng tôi', couple: 'hai gia đình' },
];

function getPronoun(mode: PronounMode) {
  return PRONOUN_OPTIONS.find((p) => p.id === mode) || PRONOUN_OPTIONS[0];
}

function clean(val: string, fallback: string): string {
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

function formatTimeLine(time: string, date: string, lunarDate: string): string {
  const t = clean(time, '[Giờ]');
  const d = clean(date, '[Ngày/Tháng/Năm]');
  const l = lunarDate.trim();
  return l ? `${t}, ngày ${d} (tức ngày ${l})` : `${t}, ngày ${d}`;
}

function buildHashtags(groom: string, bride: string, include: boolean): string {
  if (!include) return '';
  const toTag = (str: string) =>
    str
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .replace(/[^a-zA-Z0-9]/g, '');
  const gTag = toTag(groom) || 'ChuRe';
  const bTag = toTag(bride) || 'CoDau';
  return `\n\n#SaveTheDate #${gTag}${bTag} #WeddingDay #ThiepCuoiOnline`;
}

function e(level: EmojiLevel, rich: string, balanced: string, minimal = ''): string {
  if (level === 'minimal') return minimal;
  if (level === 'rich') return rich;
  return balanced;
}

function buildExtraNoteBlock(extraNote: string, prefix = ''): string {
  const trimmed = extraNote.trim();
  if (!trimmed) return '';
  return `\n\n${prefix}${trimmed}`;
}

function buildLinkLine(cardLink: string, label: string): string {
  const trimmed = cardLink.trim();
  if (!trimmed) return '';
  return `\n\n${label}: ${trimmed}`;
}

function pick<T>(items: T[], index: number): T {
  const safe = ((index % items.length) + items.length) % items.length;
  return items[safe];
}

export const FACEBOOK_INVITE_TEMPLATES: FacebookInviteTemplate[] = [
  {
    id: 'fb-classic-standard',
    name: 'Trân Trọng Kính Mời (Mẫu Chuẩn)',
    subtitle: 'Văn phong lịch sự, ấm áp, đầy đủ thông tin — phù hợp mời cả gia đình, bạn bè và đồng nghiệp',
    badge: 'Phổ biến nhất',
    category: 'formal',
    categoryLabel: 'Trang trọng',
    tags: ['Chuẩn mực', 'Ấm áp', 'Đa đối tượng'],
    generate: (input) => {
      const groom = clean(input.groomName, '[Tên Chú Rể]');
      const bride = clean(input.brideName, '[Tên Cô Dâu]');
      const timeStr = formatTimeLine(input.time, input.date, input.lunarDate);
      const venue = clean(input.venue, '[Tên nhà hàng / Địa chỉ cụ thể]');
      const p = getPronoun(input.pronoun);
      const heart = e(input.emojiLevel, ' ❤️💍✨', ' ❤️', '');
      const titleIcon = e(input.emojiLevel, '💌 ', '', '');
      const timeIcon = e(input.emojiLevel, '⏰ ', '', '');
      const locIcon = e(input.emojiLevel, '📍 ', '', '');
      const linkIcon = e(input.emojiLevel, '🔗 ', '', '');

      const openings = [
        `Sau một hành trình dài đồng hành cùng nhau, ${p.self} – ${groom} & ${bride} – đã sẵn sàng bước sang một chương mới của cuộc đời.`,
        `Trải qua biết bao kỷ niệm ngọt ngào bên nhau, ${p.self} – ${groom} & ${bride} – chính thức nên duyên vợ chồng và bước vào chặng đường hạnh phúc mới.`,
        `Sau những năm tháng gắn bó và thấu hiểu, ${p.self} – ${groom} & ${bride} – vô cùng hạnh phúc khi được chia sẻ tin vui ngày trọng đại cùng tất cả mọi người.`,
      ];

      const closings = [
        `Rất hân hạnh được đón tiếp mọi người!${heart}`,
        `Sự có mặt của mọi người sẽ làm ngày vui của ${p.couple} thêm trọn vẹn!${heart}`,
        `Rất mong được gặp và chung vui cùng mọi người trong ngày đặc biệt này!${heart}`,
      ];

      const linkBlock = input.cardLink.trim()
        ? `\n\n${linkIcon}Xem thiệp & bản đồ tại: ${input.cardLink.trim()}`
        : `\n\n${linkIcon}Xem thiệp & bản đồ tại: [Link thiệp online]`;

      return (
        `${titleIcon}TRÂN TRỌNG KÍNH MỜI\n\n` +
        `${pick(openings, input.variantIndex)}\n\n` +
        `Vì điều kiện thời gian và khoảng cách, ${p.self} xin phép gửi lời mời này thay cho tấm thiệp hồng đến tất cả gia đình, anh chị em, bạn bè và đồng nghiệp thân thiết. Sự hiện diện của mọi người là niềm vinh hạnh và hạnh phúc lớn nhất của ${p.couple} trong ngày trọng đại này.\n\n` +
        `${timeIcon}Thời gian: ${timeStr}\n\n` +
        `${locIcon}Địa điểm: ${venue}` +
        linkBlock +
        buildExtraNoteBlock(input.extraNote, e(input.emojiLevel, '📝 ', '', '')) +
        `\n\n${pick(closings, input.variantIndex)}` +
        buildHashtags(groom, bride, input.includeHashtags)
      );
    },
  },
  {
    id: 'fb-minimal-modern',
    name: 'Ngắn Gọn & Hiện Đại (Save The Date)',
    subtitle: 'Súc tích, dễ đọc trong 5 giây — lý tưởng khi đăng kèm bộ ảnh cưới đẹp',
    badge: 'Gọn đẹp',
    category: 'minimal',
    categoryLabel: 'Ngắn gọn',
    tags: ['Tối giản', 'Hiện đại', 'Kèm ảnh cưới'],
    generate: (input) => {
      const groom = clean(input.groomName, '[Tên Chú Rể]');
      const bride = clean(input.brideName, '[Tên Cô Dâu]');
      const timeStr = formatTimeLine(input.time, input.date, input.lunarDate);
      const venue = clean(input.venue, '[Tên nhà hàng / Địa chỉ cụ thể]');
      const p = getPronoun(input.pronoun);
      const ring = e(input.emojiLevel, '💍 ', '💍 ', '');
      const cal = e(input.emojiLevel, '📅 ', '• ', '• ');
      const pin = e(input.emojiLevel, '📍 ', '• ', '• ');
      const web = e(input.emojiLevel, '💌 ', '• ', '• ');

      const leads = [
        `${ring}SAVE THE DATE | ${groom.toUpperCase()} & ${bride.toUpperCase()}`,
        `${ring}WE ARE GETTING MARRIED | ${groom.toUpperCase()} & ${bride.toUpperCase()}`,
        `${ring}CHÍNH THỨC VỀ CHUNG MỘT NHÀ | ${groom.toUpperCase()} & ${bride.toUpperCase()}`,
      ];

      return (
        `${pick(leads, input.variantIndex)}\n\n` +
        `Một chương mới chính thức bắt đầu! ${p.self.charAt(0).toUpperCase() + p.self.slice(1)} trân trọng kính mời gia đình, anh chị em và những người bạn thân yêu đến chung vui trong lễ cưới của ${p.couple}.\n\n` +
        `${cal}Thời gian: ${timeStr}\n` +
        `${pin}Địa điểm: ${venue}` +
        (input.cardLink.trim() ? `\n${web}Thiệp mời & chỉ đường: ${input.cardLink.trim()}` : '') +
        buildExtraNoteBlock(input.extraNote) +
        `\n\nHẹn gặp tất cả mọi người trong ngày vui thật trọn vẹn${e(input.emojiLevel, ' 🥂✨❤️', ' 🥂', '!')}` +
        buildHashtags(groom, bride, input.includeHashtags)
      );
    },
  },
  {
    id: 'fb-romantic-story',
    name: 'Lãng Mạn & Giàu Cảm Xúc',
    subtitle: 'Lời văn dịu dàng, sâu lắng như một bức thư tình gửi đến người thân thương',
    category: 'romantic',
    categoryLabel: 'Cảm xúc',
    tags: ['Lãng mạn', 'Sâu lắng', 'Thơ mộng'],
    generate: (input) => {
      const groom = clean(input.groomName, '[Tên Chú Rể]');
      const bride = clean(input.brideName, '[Tên Cô Dâu]');
      const timeStr = formatTimeLine(input.time, input.date, input.lunarDate);
      const venue = clean(input.venue, '[Tên nhà hàng / Địa chỉ cụ thể]');
      const p = getPronoun(input.pronoun);
      const spark = e(input.emojiLevel, '✨ ', '', '');
      const heart = e(input.emojiLevel, ' 🤍💐', ' 🤍', '');

      const quotes = [
        `"Giữa thế giới rộng lớn này, hạnh phúc nhất là tìm thấy một người muốn nắm tay mình đi hết những năm tháng về sau."`,
        `"Yêu không chỉ là nhìn về một hướng, mà là cùng nhau xây dựng một mái ấm bình yên mang tên gia đình."`,
        `"Cảm ơn thanh xuân đã cho ${p.self} gặp được nhau, và cảm ơn bạn đã luôn dõi theo câu chuyện nhỏ này."`,
      ];

      return (
        `${spark}${pick(quotes, input.variantIndex)}\n\n` +
        `Và ngày đó cuối cùng cũng đến — ${groom} & ${bride} xin được trân trọng báo tin vui và gửi tấm thiệp mời ấm áp này đến tất cả gia đình, người thân, anh chị em cùng bạn bè gần xa.\n\n` +
        `Dẫu bận rộn không thể trao tận tay từng tấm thiệp giấy, ${p.self} vẫn luôn trân quý sự hiện diện và từng lời chúc phúc của mọi người trong ngày lễ thành hôn:\n\n` +
        `${e(input.emojiLevel, '🕰️ ', '', '')}Thời gian: ${timeStr}\n` +
        `${e(input.emojiLevel, '🏛️ ', '', '')}Địa điểm: ${venue}` +
        buildLinkLine(input.cardLink, `${e(input.emojiLevel, '💌 ', '', '')}Thiệp cưới online & bản đồ`) +
        buildExtraNoteBlock(input.extraNote) +
        `\n\nCảm ơn mọi người thật nhiều vì đã là một phần thanh xuân và chứng kiến ngày hạnh phúc của ${p.couple}.${heart}` +
        buildHashtags(groom, bride, input.includeHashtags)
      );
    },
  },
  {
    id: 'fb-genz-funny',
    name: 'Gen Z Hài Hước ("Hết Ế Rồi Mấy Ní!")',
    subtitle: 'Bắt trend, vui nhộn, dễ kéo tương tác cực cao với hội bạn bè & đồng nghiệp trẻ',
    badge: 'Hot Gen Z',
    category: 'fun',
    categoryLabel: 'Gen Z • Hài hước',
    tags: ['Gen Z', 'Hài hước', 'Bắt trend'],
    generate: (input) => {
      const groom = clean(input.groomName, '[Tên Chú Rể]');
      const bride = clean(input.brideName, '[Tên Cô Dâu]');
      const timeStr = formatTimeLine(input.time, input.date, input.lunarDate);
      const venue = clean(input.venue, '[Tên nhà hàng / Địa chỉ cụ thể]');
      const p = getPronoun(input.pronoun);

      const headlines = [
        `${e(input.emojiLevel, '🚨 ', '', '')}TIN KHẨN: CHÍNH THỨC HẾT Ế RỒI MẤY NÍ ƠI!${e(input.emojiLevel, ' 💍🎉', ' 🎉', '')}`,
        `${e(input.emojiLevel, '🧾 ', '', '')}HÓA ĐƠN CHỐT ĐƠN TRỌN ĐỜI — KHÔNG HOÀN, KHÔNG ĐỔI TRẢ!${e(input.emojiLevel, ' ✅💍', '', '')}`,
        `${e(input.emojiLevel, '🤫 ', '', '')}SÍT RỊT NHẸ: THÁNG NÀY ${groom.toUpperCase()} & ${bride.toUpperCase()} CƯỚI NHA!${e(input.emojiLevel, ' 💖🔥', '', '')}`,
      ];

      const funClosings = [
        `Đi ăn cỗ nhớ mang chiếc bụng thật đói & outfit thật slay nha! Ai bận quá không qua được thì nhớ gửi lời chúc trong link thiệp bên trên để ${p.self} đỡ tủi thân nhé${e(input.emojiLevel, ' 🥹💸💖', ' ❤️', '!')}`,
        `10 điểm không có nhưng — không tới là giận tới kiếp sau luôn đó nha mấy ní! Hẹn gặp cả nhà quẩy tới nóc${e(input.emojiLevel, ' 🥂🎶🔥', ' 🥂', '!')}`,
      ];

      return (
        `${pick(headlines, input.variantIndex)}\n\n` +
        `Sau bao ngày bị hội bạn thân hỏi thăm "bao giờ mới cho ăn cỗ?", cuối cùng ${p.self} – ${groom} & ${bride} – cũng mạnh dạn bấm nút CHỐT ĐƠN về chung một nhà!\n\n` +
        `Vì sợ gửi thiệp giấy bị sót mất "chiến hữu" nào nên ${p.self} xin phép lên bài mời công khai luôn cho nóng:\n\n` +
        `${e(input.emojiLevel, '⏰ ', '- ', '- ')}Giờ G lên sóng: ${timeStr}\n` +
        `${e(input.emojiLevel, '📍 ', '- ', '- ')}Tọa độ ăn cỗ: ${venue}` +
        buildLinkLine(input.cardLink, `${e(input.emojiLevel, '📲 ', '- ', '- ')}Xem thiệp xịn, bấm RSVP & bản đồ tại`) +
        buildExtraNoteBlock(input.extraNote) +
        `\n\n${pick(funClosings, input.variantIndex)}` +
        buildHashtags(groom, bride, input.includeHashtags)
      );
    },
  },
  {
    id: 'fb-traditional-respectful',
    name: 'Lễ Phép & Chuẩn Gia Đình Hai Họ',
    subtitle: 'Lời mời kính cẩn, trang nhã gửi tới ông bà, cô chú, họ hàng và bậc trưởng bối',
    category: 'formal',
    categoryLabel: 'Trang trọng',
    tags: ['Kính cẩn', 'Gia đình', 'Truyền thống'],
    generate: (input) => {
      const groom = clean(input.groomName, '[Tên Chú Rể]');
      const bride = clean(input.brideName, '[Tên Cô Dâu]');
      const timeStr = formatTimeLine(input.time, input.date, input.lunarDate);
      const venue = clean(input.venue, '[Tên nhà hàng / Địa chỉ cụ thể]');
      const p = getPronoun(input.pronoun);

      return (
        `${e(input.emojiLevel, '囍 ', '', '')}THƯ MỜI LỄ THÀNH HÔN\n\n` +
        `Kính thưa ông bà, cô bác, chú dì, các anh chị em cùng toàn thể bạn bè và đồng nghiệp thân quý!\n\n` +
        `Được sự đồng ý và chúc phúc của hai bên gia đình, ${p.self} – ${groom} & ${bride} – sẽ chính thức tổ chức Lễ Thành Hôn vào ngày lành tháng tốt sắp tới.\n\n` +
        `Do điều kiện ở xa và thời gian chuẩn bị có hạn, nếu có điều gì sơ suất chưa thể đến tận nhà gửi thiệp mời trực tiếp, kính mong gia đình và quý vị hoan hỉ lượng thứ và đón nhận tấm lòng chân thành qua thư mời này.\n\n` +
        `${e(input.emojiLevel, '🗓️ ', '', '')}Thời gian tổ chức: ${timeStr}\n` +
        `${e(input.emojiLevel, '📍 ', '', '')}Địa điểm: ${venue}` +
        buildLinkLine(input.cardLink, `${e(input.emojiLevel, '💌 ', '', '')}Kính mời xem thiệp điện tử & bản đồ chỉ đường`) +
        buildExtraNoteBlock(input.extraNote) +
        `\n\nSự hiện diện của quý vị là niềm vinh hạnh lớn lao của ${p.couple} và hai bên gia đình. Xin chân thành cảm ơn và rất hân hạnh được đón tiếp!${e(input.emojiLevel, ' 🙏❤️', ' ❤️', '')}` +
        buildHashtags(groom, bride, input.includeHashtags)
      );
    },
  },
  {
    id: 'fb-besties-coworkers',
    name: 'Thân Mật Gửi Bạn Bè & Đồng Nghiệp',
    subtitle: 'Tự nhiên, gần gũi, dễ thương — hoàn hảo để tag hội bạn đại học và công ty',
    category: 'fun',
    categoryLabel: 'Gen Z • Hài hước',
    tags: ['Bạn thân', 'Đồng nghiệp', 'Gần gũi'],
    generate: (input) => {
      const groom = clean(input.groomName, '[Tên Chú Rể]');
      const bride = clean(input.brideName, '[Tên Cô Dâu]');
      const timeStr = formatTimeLine(input.time, input.date, input.lunarDate);
      const venue = clean(input.venue, '[Tên nhà hàng / Địa chỉ cụ thể]');
      const p = getPronoun(input.pronoun);

      return (
        `${e(input.emojiLevel, '💌 ', '', '')}GỬI HỘI BẠN THÂN & ĐỒNG NGHIỆP YÊU QUÝ!\n\n` +
        `Thế là sau bao buổi cà phê, chạy deadline và tâm sự đủ chuyện trên đời, ${p.self} – ${groom} & ${bride} – sắp chính thức "về chung một nhà" rồi cả nhà ơi!\n\n` +
        `Bữa tiệc sẽ thiếu đi một nửa niềm vui nếu vắng mặt những gương mặt thân quen. Mọi người nhớ giữ lịch, lên đồ thật đẹp đến nâng ly chúc mừng và chụp thật nhiều ảnh kỷ niệm cùng ${p.couple} nhé!\n\n` +
        `${e(input.emojiLevel, '⏰ ', '', '')}Thời gian: ${timeStr}\n` +
        `${e(input.emojiLevel, '📍 ', '', '')}Địa điểm: ${venue}` +
        buildLinkLine(input.cardLink, `${e(input.emojiLevel, '🔗 ', '', '')}Xem thiệp & xác nhận tham dự tại`) +
        buildExtraNoteBlock(input.extraNote) +
        `\n\nRất mong được thấy tất cả mọi người có mặt đông đủ! Thương nhiều${e(input.emojiLevel, ' 🥂💛📸', ' ❤️', '!')}` +
        buildHashtags(groom, bride, input.includeHashtags)
      );
    },
  },
  {
    id: 'fb-distant-announcement',
    name: 'Thiệp Báo Hỷ Gửi Người Thương Phương Xa',
    subtitle: 'Tinh tế, khéo léo cho bạn bè/người thân ở tỉnh xa hoặc nước ngoài không tiện tham dự',
    category: 'special',
    categoryLabel: 'Báo hỷ • Song ngữ',
    tags: ['Báo hỷ', 'Phương xa', 'Tinh tế'],
    generate: (input) => {
      const groom = clean(input.groomName, '[Tên Chú Rể]');
      const bride = clean(input.brideName, '[Tên Cô Dâu]');
      const timeStr = formatTimeLine(input.time, input.date, input.lunarDate);
      const venue = clean(input.venue, '[Tên nhà hàng / Địa chỉ cụ thể]');
      const p = getPronoun(input.pronoun);

      return (
        `${e(input.emojiLevel, '🌸 ', '', '')}TIN VUI BÁO HỶ | ${groom} & ${bride}\n\n` +
        `Xin chào tất cả gia đình, anh chị em và những người bạn thân thương ở gần cũng như ở xa!\n\n` +
        `${p.self.charAt(0).toUpperCase() + p.self.slice(1)} rất hạnh phúc được chia sẻ tin vui: đám cưới của ${groom} & ${bride} sẽ chính thức diễn ra trong ít ngày tới. Vì khoảng cách địa lý nên nhiều anh chị em, bạn bè khó có thể sắp xếp về chung vui trực tiếp — ${p.self} vẫn luôn trân trọng từng lời chúc phúc gửi từ phương xa.\n\n` +
        `Còn với những ai có thể sắp xếp thời gian, ${p.couple} luôn mở rộng vòng tay chào đón mọi người tại:\n\n` +
        `${e(input.emojiLevel, '⏰ ', '', '')}Thời gian: ${timeStr}\n` +
        `${e(input.emojiLevel, '📍 ', '', '')}Địa điểm: ${venue}` +
        buildLinkLine(input.cardLink, `${e(input.emojiLevel, '💌 ', '', '')}Xem album ảnh cưới & gửi lời chúc online tại`) +
        buildExtraNoteBlock(input.extraNote) +
        `\n\nXin chân thành cảm ơn tình cảm quý báu của tất cả mọi người!${e(input.emojiLevel, ' ❤️🌸', ' ❤️', '')}` +
        buildHashtags(groom, bride, input.includeHashtags)
      );
    },
  },
  {
    id: 'fb-intimate-wedding',
    name: 'Tiệc Cưới Thân Mật (Intimate & Sân Vườn)',
    subtitle: 'Nhẹ nhàng, sang trọng dành cho tiệc cưới ấm cúng, ngoài trời hoặc bãi biển',
    category: 'minimal',
    categoryLabel: 'Ngắn gọn',
    tags: ['Intimate', 'Sân vườn', 'Sang trọng'],
    generate: (input) => {
      const groom = clean(input.groomName, '[Tên Chú Rể]');
      const bride = clean(input.brideName, '[Tên Cô Dâu]');
      const timeStr = formatTimeLine(input.time, input.date, input.lunarDate);
      const venue = clean(input.venue, '[Tên nhà hàng / Địa chỉ cụ thể]');
      const p = getPronoun(input.pronoun);

      return (
        `${e(input.emojiLevel, '🌿 ', '', '')}LỜI MỜI TIỆC CƯỚI THÂN MẬT\n\n` +
        `Không cầu kỳ, chỉ cần ánh đèn ấm, tiếng nhạc dịu êm và những người ${p.self} thương quý nhất quây quần bên nhau.\n\n` +
        `${groom} & ${bride} trân trọng kính mời bạn cùng người thương đến chung vui trong buổi tiệc thân mật mừng ngày về chung một nhà:\n\n` +
        `${e(input.emojiLevel, '🕰️ ', '', '')}Thời gian: ${timeStr}\n` +
        `${e(input.emojiLevel, '🏡 ', '', '')}Địa điểm: ${venue}` +
        buildLinkLine(input.cardLink, `${e(input.emojiLevel, '✨ ', '', '')}Chi tiết lịch trình, dress code & bản đồ`) +
        buildExtraNoteBlock(input.extraNote) +
        `\n\nMọi người nhớ xác nhận tham dự trên thiệp để ${p.self} chuẩn bị chỗ ngồi chu đáo nhất nhé!${e(input.emojiLevel, ' 🥂🌿🤍', ' 🤍', '')}` +
        buildHashtags(groom, bride, input.includeHashtags)
      );
    },
  },
  {
    id: 'fb-poetic-vietnamese',
    name: 'Thơ Tình Duyên Dáng & Truyền Thống',
    subtitle: 'Mở đầu bằng 4 câu thơ cưới ngọt ngào, tạo ấn tượng duyên dáng trên News Feed',
    category: 'romantic',
    categoryLabel: 'Cảm xúc',
    tags: ['Thơ cưới', 'Duyên dáng', 'Ấn tượng'],
    generate: (input) => {
      const groom = clean(input.groomName, '[Tên Chú Rể]');
      const bride = clean(input.brideName, '[Tên Cô Dâu]');
      const timeStr = formatTimeLine(input.time, input.date, input.lunarDate);
      const venue = clean(input.venue, '[Tên nhà hàng / Địa chỉ cụ thể]');
      const p = getPronoun(input.pronoun);

      const poems = [
        `Trăm năm tính chuyện vuông tròn,\nMột nhà hai đứa sắc son vẹn lời.\nHồng duyên nay đã đến thời,\nThiệp hồng trao gửi, kính mời bạn thân!`,
        `Nắng lên hoa nở đầy sân,\nDuyên lành kết nối trăm năm một nhà.\nChén trà, ly rượu đậm đà,\nKính mời thân hữu gần xa chung vui!`,
      ];

      return (
        `${e(input.emojiLevel, '🌸 ', '', '')}${pick(poems, input.variantIndex)}\n\n` +
        `${p.self.charAt(0).toUpperCase() + p.self.slice(1)} – ${groom} & ${bride} – trân trọng kính mời gia đình, anh chị em, bạn bè và đồng nghiệp tới dự bữa tiệc chung vui nhân ngày Lễ Thành Hôn:\n\n` +
        `${e(input.emojiLevel, '⏰ ', '', '')}Thời gian: ${timeStr}\n` +
        `${e(input.emojiLevel, '📍 ', '', '')}Địa điểm: ${venue}` +
        buildLinkLine(input.cardLink, `${e(input.emojiLevel, '💌 ', '', '')}Xem thiệp cưới & bản đồ tại`) +
        buildExtraNoteBlock(input.extraNote) +
        `\n\nRất hân hạnh được đón tiếp mọi người trong ngày vui trọn vẹn này!${e(input.emojiLevel, ' ❤️🌸✨', ' ❤️', '')}` +
        buildHashtags(groom, bride, input.includeHashtags)
      );
    },
  },
  {
    id: 'fb-bilingual-vi-en',
    name: 'Song Ngữ Việt – Anh (Bilingual)',
    subtitle: 'Thanh lịch bằng cả tiếng Việt & tiếng Anh — dành cho cặp đôi có bạn bè, đồng nghiệp quốc tế',
    category: 'special',
    categoryLabel: 'Báo hỷ • Song ngữ',
    tags: ['Song ngữ', 'Quốc tế', 'Thanh lịch'],
    generate: (input) => {
      const groom = clean(input.groomName, '[Tên Chú Rể]');
      const bride = clean(input.brideName, '[Tên Cô Dâu]');
      const timeStr = formatTimeLine(input.time, input.date, input.lunarDate);
      const venue = clean(input.venue, '[Tên nhà hàng / Địa chỉ cụ thể]');
      const p = getPronoun(input.pronoun);

      return (
        `${e(input.emojiLevel, '💍 ', '', '')}WEDDING INVITATION | TRÂN TRỌNG KÍNH MỜI\n` +
        `${groom} & ${bride}\n\n` +
        `[VI] Sau chặng đường dài đồng hành, ${p.self} trân trọng kính mời gia đình, bạn bè và đồng nghiệp thân thiết đến chung vui trong ngày cưới của ${p.couple}. Sự hiện diện của mọi người là niềm hạnh phúc lớn nhất của ${p.self}!\n\n` +
        `[EN] Together with our families, we joyfully invite you to celebrate the beginning of our forever. Your presence and warm blessings mean the world to us!\n\n` +
        `${e(input.emojiLevel, '⏰ ', '', '')}Time / Thời gian: ${timeStr}\n` +
        `${e(input.emojiLevel, '📍 ', '', '')}Venue / Địa điểm: ${venue}` +
        buildLinkLine(input.cardLink, `${e(input.emojiLevel, '🔗 ', '', '')}E-Invitation & Map / Thiệp online & bản đồ`) +
        buildExtraNoteBlock(input.extraNote) +
        `\n\nWe can't wait to celebrate with you! / Rất hân hạnh được đón tiếp mọi người!${e(input.emojiLevel, ' 🥂❤️', ' ❤️', '')}` +
        buildHashtags(groom, bride, input.includeHashtags)
      );
    },
  },
];
