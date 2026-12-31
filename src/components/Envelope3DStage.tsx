import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  BookOpen,
  Cake,
  Crown,
  Disc3,
  Gem,
  Gift,
  Heart,
  Lock,
  Music,
  Plane,
  Scissors,
  ScrollText,
  Sparkles,
  Star,
  Ticket,
} from 'lucide-react';
import { Envelope3DStyleOption, TemplateCoverLayout, ThemeId } from '../types/wedding';
import {
  Envelope3DArchitectureId,
  resolveTemplateEnvelopeSignature,
} from '../utils/templateEnvelopeSignatures';
import { BespokeEnvelopeVariant } from './BespokeEnvelopeCovers';
import {
  ATELIER_NEW_ENVELOPE_ARCHITECTURES,
  Envelope3DAtelierStyles,
} from './Envelope3DAtelierStyles';
import {
  Envelope3DGrandStyles,
  FULLSCREEN_ENVELOPE_ARCHITECTURES,
  FullScreenEnvelopeStage,
  GRAND_3D_ENVELOPE_ARCHITECTURES,
} from './Envelope3DGrandStyles';
import {
  EDITORIAL_COVER_ARCHITECTURES,
  EditorialCoverOpeningStage,
} from './EnvelopeEditorialCovers';
import {
  CINEMA_LUXURY_ARCHITECTURES,
  CinemaLuxuryOpeningStage,
} from './CinemaLuxuryOpeningStage';
import { Envelope3DExtraStyles } from './Envelope3DExtraStyles';
import { PhysicalEnvelopeRealismLayer } from './PhysicalEnvelopeRealismLayer';
import { SmartCoupleNames } from './SmartCoupleNames';

export type Envelope3DArchitecture = Envelope3DArchitectureId;

export interface Envelope3DStyleCatalogItem {
  id: Envelope3DStyleOption;
  emoji: string;
  label: string;
  desc: string;
}

export const ENVELOPE_3D_STYLE_OPTIONS: Envelope3DStyleCatalogItem[] = [
  {
    id: 'auto',
    emoji: '✨',
    label: 'Tự động theo mẫu',
    desc: 'Tự chọn kiểu mở phong bì hợp nhất với phong cách thiệp đang dùng',
  },
  {
    id: 'cinema-velvet-doors',
    emoji: '🎁',
    label: 'Tráp Sơn Mài Nhung Đỏ • Nắp Lật 3D Song Hỷ',
    desc: 'Tráp nhung đỏ rượu vang viền vàng kim, chạm ấn Song Hỷ bật nắp 3D từ từ hé lộ thiệp hỷ hoàng gia',
  },
  {
    id: 'cinema-botanical-iris',
    emoji: '📜',
    label: 'Cuốn Thư Lụa Ngọc Lục Bảo • Trục Đồng Cuộn Mở',
    desc: 'Hai trục gỗ dát vàng đồng cuộn mở nhẹ nhàng trên nền lụa lục bảo, trải phẳng cuốn thư mời cưới sang trọng',
  },
  {
    id: 'cinema-silk-ribbon-unveil',
    emoji: '🌸',
    label: 'Hộp Trâm Hoa Trà Lụa Đào • 8 Cánh Xoay Mở',
    desc: 'Khóa trâm vàng hồng xoay mở và tháo dải lụa đào để 8 cánh hoa trà lụa xoắn ốc bung tròn, hé lộ khung chân dung ngọc trai',
  },
  {
    id: 'cinema-wax-folio-letter',
    emoji: '📖',
    label: 'Sổ Thiệp Gập Đôi Bìa Lanh • Đai Giấy Can',
    desc: 'Đai giấy can mờ kèm dấu sáp xanh khuynh diệp tách nhẹ, hai cánh bìa lanh gập đôi mở 3D lộ ruột thiệp tinh tế',
  },
  {
    id: 'cinema-editorial-magazine',
    emoji: '🎀',
    label: 'Giấy Can Mờ & Nơ Lụa Champagne • Dấu Sáp Hoa Hồng',
    desc: 'Bìa giấy can mờ bọc thiệp cotton nắng sớm, buộc nơ lụa satin Champagne kèm cành hoa hồng kem và dấu sáp vàng cổ tháo mở mượt mà',
  },
  {
    id: 'cinema-paper-envelope',
    emoji: '💌',
    label: 'Phong Bì Giấy Mộc • Dấu Sáp Đỏ Đơn Giản',
    desc: 'Phong bì giấy kem trên nền giấy kraft mộc mạc, dấu sáp đỏ son dập nổi và tấm thiệp nhũ vàng trượt lên thanh lịch',
  },
  {
    id: 'cinema-film-cassette',
    emoji: '🎞️',
    label: 'Hiện Đại • Xé Mép Túi Phim 35mm Rút Dải Ảnh',
    desc: 'Kéo xé dải răng cưa túi phim 35mm từ trái sang phải, rút dải ảnh phim kỷ niệm cùng thông tin lễ cưới trượt mượt lên',
  },
  {
    id: 'cinema-boarding-sleeve',
    emoji: '✈️',
    label: 'Hiện Đại • Mở Bìa Hộ Chiếu Rút Vé Boarding Pass',
    desc: 'Bật khóa bìa hộ chiếu xanh cobalt lật mở 3D sang trái, rút tấm thẻ Boarding Pass chuyến bay tình yêu trượt êm lên',
  },
  {
    id: 'cinema-vinyl-sleeve',
    emoji: '💿',
    label: 'Hiện Đại • Rút & Xoay Đĩa Than LP Từ Vỏ Album',
    desc: 'Bóc tem niêm phong trên vỏ album cưới vuông tối giản, đĩa than LP khắc rãnh xoay mượt trượt ra khỏi bìa hòa cùng nhạc cưới',
  },
  {
    id: 'cinema-acrylic-locket',
    emoji: '🪞',
    label: 'Kính Mờ • Hộp Pha Lê Trượt Nắp & Khóa Trái Tim',
    desc: 'Xoay mở chốt trái tim vàng hồng trên hộp kính pha lê mờ, tấm kính trượt nhẹ lên trên hé lộ thiệp cưới sương hồng tinh khôi',
  },
  {
    id: 'cinema-atelier-window',
    emoji: '🪟',
    label: 'Kính Mờ • Cửa Sổ Vòm Đà Lạt Mở Đôi Chớp Kính',
    desc: 'Gạt tay nắm đồng cổ mở tung hai cánh cửa sổ vòm chia ô kính mờ kiểu biệt thự Đà Lạt, đón ánh nắng rừng thông lộ thiệp',
  },
  {
    id: 'cinema-fan-unfold',
    emoji: '✨',
    label: 'Kính Mờ • Cánh Vòm Ánh Kim & Dải Lụa Champagne',
    desc: 'Dải lụa vàng Champagne tháo nhẹ, hai cánh vòm kính mờ rẽ đôi sang hai bên hé lộ thiệp cưới hoàng hôn ấm áp',
  },
  {
    id: 'cinema-starlight-seal',
    emoji: '⭐',
    label: 'Cổ Tích • Thư Buộc Dây Cói & Dấu Sao Vàng Rẽ Đôi',
    desc: 'Tháo dây cói xanh lục & chạm dấu sao vàng lấp lánh, hai vạt thư viết tay hoa màu nước mở gập trên - dưới êm ái',
  },
  {
    id: 'cinema-cottage-door',
    emoji: '🎶',
    label: 'Cổ Tích • Hộp Nhạc Ren Kem Pop-Up Bung Cánh & Nơ Hồng',
    desc: 'Tháo chiếc nơ lụa hồng pastel, nắp mái hoa mở gập 3D kèm đôi cánh ren xòe rộng nâng khung ảnh cổ tích cùng nốt nhạc bay lên',
  },
  {
    id: 'cinema-swan-mirror',
    emoji: '🦢',
    label: 'Cổ Tích • Gương Hoàng Gia Đôi Thiên Nga Tan Sương',
    desc: 'Chạm mặt gương Rococo dát vàng có đôi thiên nga chụm đầu, gợn sóng hồ lan tỏa làm tan lớp sương ngọc trai lộ thiệp cưới',
  },
  {
    id: 'cinema-rose-velvet-clasp',
    emoji: '🌹',
    label: 'Nghệ Thuật • Đóa Hồng Nhung 8 Cánh Bung Nở 360°',
    desc: '8 cánh hoa hồng nhung đỏ rượu & hồng phấn xếp vòng bung nở tròn 360° đầy mê hoặc, hé lộ khung chân dung bầu dục ở nhụy hoa',
  },
  {
    id: 'cinema-bamboo-butterfly-scroll',
    emoji: '🦋',
    label: 'Nghệ Thuật • Phong Thư Origami 4 Cánh Trúc & 3 Bướm Bay',
    desc: '3 cánh bướm vàng & hồng đào vỗ cánh bay bổng kéo 4 vạt thư Origami gập mở 3D bốn hướng, lộ tranh hoa đào Art Nouveau',
  },
  {
    id: 'cinema-watercolor-stitched-pocket',
    emoji: '✉️',
    label: 'Nghệ Thuật • Túi Giấy Khâu Chỉ & Thiệp Trượt Lên',
    desc: 'Nắp túi giấy mỹ thuật màu nước khâu chỉ gập mở lên trên, tấm thiệp ảnh cưới từ từ trượt thẳng đứng trồi khỏi túi giấy',
  },
  {
    id: 'cinema-tuscan-arch-shutters',
    emoji: '🏛️',
    label: 'Nghệ Thuật • Cánh Chớp Ban Công Vòm Đá Địa Trung Hải',
    desc: 'Bật khóa đồng hồng mở tung hai cánh cửa chớp vòm đá Ý đón nắng chiều và cánh hoa hồng bay nhẹ giữa vườn Địa Trung Hải',
  },
  {
    id: 'cinema-sky-garden-arbor',
    emoji: '☁️',
    label: 'Nghệ Thuật • Cổng Hoa Trắng & Màn Mây Xanh Rẽ Lối',
    desc: 'Nụ hoa trắng tỏa sáng rẽ hai lớp mây màu nước chéo sang hai bên, mở lối qua cổng hoa thường xuân đón ánh trời xanh',
  },
  {
    id: 'cinema-silk-chiffon-wax',
    emoji: '🕯️',
    label: 'Nghệ Thuật • Dải Lụa Voan Hoa Bi & Dấu Sáp Đồng',
    desc: 'Tháo dấu sáp đồng lá cây cùng dải lụa voan hoa bi thướt tha, bìa giấy cotton chỉ vàng lật trang 3D mở ra đầy trang trọng',
  },
  {
    id: 'cinema-flatlay-pearl-envelope',
    emoji: '🤍',
    label: 'Haute Couture • Phong Bì Sáp Ngọc Trai & Xe Cưới Cổ Điển',
    desc: 'Phong bì giấy cotton trắng gắn hoa hồng trắng & dấu sáp ngọc trai bung mở lớp lót hoa lá, chiếc xe cưới cổ điển lướt qua hé lộ thiệp',
  },
  {
    id: 'cover-velvet-blossom',
    emoji: '🌸',
    label: 'Hoa Tỏa Ra • Hồng Nhung Nở 4 Góc',
    desc: '4 cụm mẫu đơn hồng phấn nở bung 4 góc chéo kèm 16 cánh hoa tỏa tròn khi bấm Mở thiệp',
  },
  {
    id: 'cover-champagne-arch',
    emoji: '🪷',
    label: 'Hoa Tỏa Ra • Vòng Hoa 8 Cánh Bung Tròn',
    desc: '8 lớp hoa hồng Champagne xếp vòng Mandala bung nở đồng loạt 360° quanh bìa vòm kem sữa',
  },
  {
    id: 'cover-emerald-garden',
    emoji: '🌿',
    label: 'Hoa Tỏa Ra • Cổng Hoa Xanh Rêu Rẽ Đôi',
    desc: 'Hai dải hoa trà & khuynh diệp rẽ rộng sang trái - phải như bước qua cổng vườn bí mật',
  },
  {
    id: 'cover-crimson-songhy',
    emoji: '🏮',
    label: 'Hoa Tỏa Ra • Xoáy Hoa Đỏ Son Song Hỷ',
    desc: 'Các cụm hoa hồng đỏ & cánh vàng cuộn xoáy tròn theo chiều kim đồng hồ mở lộ thiệp hỷ',
  },
  {
    id: 'cover-midnight-starlight',
    emoji: '🎆',
    label: 'Hoa Tỏa Ra • Pháo Hoa Đêm Sao 2 Tầng',
    desc: 'Vòng sóng ánh kim & 2 đợt pháo hoa sao ngân hà bung sáng liên tiếp trên nền dạ tiệc đêm',
  },
  {
    id: 'cover-photo-polaroid',
    emoji: '🕊️',
    label: 'Hoa Tỏa Ra • Màn Hoa Bách Hợp Bay Lên',
    desc: 'Hoa bách hợp trắng quanh khung ảnh cưới bay bổng lên cao như vén khăn voan cô dâu',
  },
  {
    id: 'cover-sakura-waterfall',
    emoji: '🌺',
    label: 'Hoa Tỏa Ra • Thác Hoa Anh Đào Tuôn Rơi',
    desc: 'Vòm hoa anh đào phía trên vỡ bung thành thác 22 cánh hoa tuôn chéo mềm mại khắp màn hình',
  },
  {
    id: 'cover-butterfly-flora',
    emoji: '🦋',
    label: 'Hoa Tỏa Ra • Đôi Cánh Bướm Hoa Vỗ 3D',
    desc: 'Hai cánh bướm kết từ hoa màu nước vỗ mở 3D hai bên sườn thiệp rồi bay tỏa cánh hoa tím',
  },
  {
    id: 'cover-sunburst-gold',
    emoji: '☀️',
    label: 'Hoa Tỏa Ra • Hào Quang Tia Nắng Vàng',
    desc: '12 tia nắng ánh kim cùng 6 chùm hoa hồng kem bung tỏa rực rỡ từ tâm bìa như bình minh',
  },
  {
    id: 'cover-spiral-ribbon',
    emoji: '🎀',
    label: 'Hoa Tỏa Ra • Rèm Hoa Tách Đôi Trên Dưới',
    desc: 'Dải hoa xanh sứ phía trên nâng lên và dải hoa dưới trượt xuống tách ngang mở trọn thiệp',
  },
  {
    id: 'classic-envelope',
    emoji: '💌',
    label: 'Phong bì dấu sáp lật nắp',
    desc: 'Bẻ dấu sáp nổi, nắp tam giác lật ngược 180° lên trên và rút ruột thiệp trượt lên',
  },
  {
    id: 'royal-doors',
    emoji: '🏛️',
    label: 'Cổng Hỷ mở đôi hoàng gia',
    desc: 'Then cài vàng tách đôi, hai cánh cổng vòm mở rộng hai bên lộ thiệp tiến gần vào tâm',
  },
  {
    id: 'trifold-gate',
    emoji: '🪷',
    label: 'Thiệp xếp hoa 4 cánh bung tỏa',
    desc: 'Tháo nơ trung tâm, 4 cánh giấy trên - dưới - trái - phải đồng loạt nở bung 4 hướng',
  },
  {
    id: 'imperial-scroll',
    emoji: '📜',
    label: 'Cuốn thư cuộn dọc cổ điển',
    desc: 'Tháo dây lụa buộc, hai trục gỗ dát vàng xoay tròn cuộn mở lên xuống trải phẳng tấm lụa',
  },
  {
    id: 'book-folio',
    emoji: '📖',
    label: 'Sổ thiệp bìa cứng lật 2 lớp',
    desc: 'Bìa cứng lật vòng cung sang trái quanh gáy sách, nối tiếp tờ giấy can mờ lật mở trang thiệp',
  },
  {
    id: 'gift-box',
    emoji: '🎁',
    label: 'Hộp quà bung 4 vách bất ngờ',
    desc: 'Nơ hộp quà bật bay, 4 vách hộp đổ bung phẳng 4 phía kèm pháo giấy rực rỡ và thiệp bật nảy',
  },
  {
    id: 'crystal-prism',
    emoji: '💎',
    label: 'Hộp nhung kéo ngăn pha lê',
    desc: 'Gạt chốt pha lê, khay nhung trang sức trượt êm xuống dưới kéo tấm thiệp lướt ra tỏa sáng',
  },
  {
    id: 'ticket-sleeve',
    emoji: '✂️',
    label: 'Bao thư xé mép răng cưa',
    desc: 'Dải băng xé chạy dọc từ trái sang phải mở đầu bao, tấm vé cưới trượt xoay chéo bay ra ngoài',
  },
  {
    id: 'vinyl-turntable',
    emoji: '💿',
    label: 'Máy đĩa than hạ cần phát nhạc',
    desc: 'Cần kim hạ xuống mặt đĩa, đĩa than in ảnh cặp đôi quay tròn lan tỏa sóng âm rồi hiện thiệp',
  },
  {
    id: 'holo-flip',
    emoji: '🃏',
    label: 'Thẻ bài lăng kính lật chéo 180°',
    desc: 'Quét tia sáng cầu vồng chéo thân thẻ rồi xoay lật 180° không gian để hiện mặt thiệp bên sau',
  },
  {
    id: 'velvet-curtain',
    emoji: '🎭',
    label: 'Rèm nhung sân khấu kéo vén 3D',
    desc: 'Hai dải rèm nhung xếp ly buông thả rồi kéo vén sang hai bên dưới luồng ánh đèn sân khấu',
  },
  {
    id: 'fan-accordion',
    emoji: '🪗',
    label: 'Thiệp xếp đàn Z-Fold 3 tầng 3D',
    desc: 'Cánh trên lật ngược lên và cánh dưới lật xuống tạo nếp gập đàn 3D bung mở hoàn hảo',
  },
  {
    id: 'butterfly-wings',
    emoji: '🦋',
    label: 'Cánh bướm thủy tinh vỗ mở 3D',
    desc: 'Đôi cánh bướm ánh ngọc vỗ mở duyên dáng hai bên trong không gian 3D lộ tấm thiệp phát sáng',
  },
  {
    id: 'camera-shutter',
    emoji: '📷',
    label: 'Ống kính xoay mở khẩu độ 3D',
    desc: '6 lá khẩu ống kính máy ảnh xoay giãn tỏa tròn kèm tia đèn flash hé mở khung ảnh cặp đôi',
  },
  {
    id: 'slider-matchbox',
    emoji: '📦',
    label: 'Hộp trượt ngang 2 chiều 3D',
    desc: 'Vỏ hộp trượt sang trái theo góc nghiêng 3D trong khi khay thiệp viền vàng trượt êm sang phải',
  },
  {
    id: 'origami-diamond',
    emoji: '💠',
    label: 'Hộp kim cương tách đôi chéo 3D',
    desc: 'Hai nửa hộp vát cạnh tách trượt theo đường chéo 45° tỏa luồng sáng lăng kính lộ thiệp mời',
  },
  {
    id: 'wax-ribbon-untie',
    emoji: '🎀',
    label: 'Tháo dây ruy-băng lụa & mở nơ 3D',
    desc: 'Kéo bung chiếc nơ lụa trung tâm, dải ruy-băng tuột ra để hai vạt giấy can mở sang hai bên',
  },
  {
    id: 'lotus-bloom-3d',
    emoji: '🌸',
    label: 'Đóa sen 8 cánh nở rộ 3D',
    desc: 'Kéo tỏa nhụy sen vàng trung tâm, 8 cánh sen xếp lớp đồng loạt nở rộ hé lộ thiệp cưới',
  },
  {
    id: 'vintage-locket',
    emoji: '💛',
    label: 'Mề đay trái tim mở bản lề 3D',
    desc: 'Vuốt mở nắp mề đay vàng cổ điển chạm khắc tên dâu rể xoay bản lề 160° lộ tấm thiệp bên trong',
  },
  {
    id: 'sliding-glass-shoji',
    emoji: '🏯',
    label: 'Cửa kính lùa cẩm thạch 2 cánh 3D',
    desc: 'Trượt ngang tách mở hai cánh cửa kính mờ khung nan đồng ánh kim hé lộ thiệp sáng rực rỡ',
  },
  {
    id: 'polaroid-fan-deal',
    emoji: '🎞️',
    label: 'Xấp ảnh Polaroid xòe quạt 3D',
    desc: 'Vuốt ngang xòe rộng xấp ảnh cưới Polaroid xếp chồng theo dáng quạt nghệ thuật lộ thiệp chính',
  },
  {
    id: 'glass-bell-jar',
    emoji: '🔔',
    label: 'Lồng kính pha lê nhấc mở 3D',
    desc: 'Kéo nhấc vòm lồng kính pha lê trong suốt lên cao khỏi đế đồng cổ điển để tấm thiệp tỏa sáng',
  },
  {
    id: 'hourglass-flip',
    emoji: '⏳',
    label: 'Khung xoay trục đứng 180° 3D',
    desc: 'Vuốt dọc lật xoay tấm biển chữ lồng trên trục đồng ngang 180° hiện mặt thiệp sang trọng phía sau',
  },
  {
    id: 'zipper-pouch-peel',
    emoji: '✨',
    label: 'Túi lụa kéo khóa ánh kim 3D',
    desc: 'Giữ móc khóa trái tim vàng kéo trượt từ trái sang phải mở miệng túi lụa cho thiệp trượt lên',
  },
  {
    id: 'fullscreen-silk-veil',
    emoji: '🕊️',
    label: 'Màn lụa full màn hình nhẹ nhàng',
    desc: 'Lớp màn lụa phủ trọn màn hình thanh thoát, vuốt nhẹ lên trên để vén màn lộ thẳng thiệp cưới êm ái',
  },
  {
    id: 'fullscreen-horizon-split',
    emoji: '🌅',
    label: 'Tách đôi chân trời full màn hình',
    desc: 'Toàn màn hình chia đôi theo đường chân trời mạ vàng, vuốt nhẹ để hai nửa trượt mở mượt mà',
  },
  {
    id: 'fullscreen-atelier-gates',
    emoji: '🏛️',
    label: 'Đôi cánh cửa full màn hình êm ái',
    desc: 'Hai cánh cửa giấy lanh phủ kín màn hình, vuốt ngang để mở nhẹ sang hai bên lộ thiệp cưới',
  },
  {
    id: 'fullscreen-mist-bloom',
    emoji: '🌫️',
    label: 'Sương mờ lan tỏa full màn hình',
    desc: 'Màn sương lãng mạn phủ toàn màn hình kèm vòng hào quang trung tâm nhẹ nhàng tan dần mở thiệp',
  },
  {
    id: 'perfume-bottle-cap',
    emoji: '🧴',
    label: 'Lọ nước hoa pha lê rút nắp 3D',
    desc: 'Kéo nắp vàng chạm khắc lên trên để mở lọ pha lê và đẩy nhãn thiệp cưới trồi lên lấp lánh',
  },
  {
    id: 'jewelry-clamshell',
    emoji: '💍',
    label: 'Hộp nhẫn cưới nhung mở nắp 3D',
    desc: 'Kéo nắp hộp nhẫn nhung gập mở 150° lên trên hé lộ thiệp cưới sang trọng nằm trên đệm nhung',
  },
  {
    id: 'origami-crane-unfold',
    emoji: '🦢',
    label: 'Hạc giấy Origami bung 4 cánh 3D',
    desc: 'Kéo tách ấn sáp trung tâm để 4 cánh giấy tam giác Origami đồng loạt bung nở ra bốn góc',
  },
  {
    id: 'champagne-cork-pop',
    emoji: '🥂',
    label: 'Nút bần Champagne bật mở 3D',
    desc: 'Đẩy nút bần ánh kim lên trên bật mở bọc vàng champagne kéo tấm thiệp cưới trồi lên rực rỡ',
  },
  {
    id: 'pocket-watch-lid',
    emoji: '🕰️',
    label: 'Đồng hồ quả quýt bật nắp 3D',
    desc: 'Vuốt sang trái mở nắp tròn chạm khắc cổ điển xoay bản lề 155° lộ mặt thiệp cưới bên trong',
  },
  {
    id: 'music-box-crank',
    emoji: '🎶',
    label: 'Hộp nhạc cổ điển mở nắp 3D',
    desc: 'Kéo mở nắp hộp nhạc gỗ chạm khắc đồng thời lên dây cót xoay nhẹ mở ra tấm thiệp cưới',
  },
  {
    id: 'stained-glass-arch',
    emoji: '⛪',
    label: 'Vòm kính nhà thờ mở đôi 3D',
    desc: 'Vuốt ngang mở hai cánh cửa vòm nhà thờ cổ điển xoay rộng 135° đón ánh sáng vào tấm thiệp',
  },
  {
    id: 'ribbon-corset-lace',
    emoji: '🎀',
    label: 'Dây đan Corset rút mở 3D',
    desc: 'Kéo dây ruy-băng đan chéo xuống dưới để nới lỏng và trượt mở đôi vạt thiệp thanh lịch',
  },
  {
    id: 'bamboo-blind-roll',
    emoji: '🎋',
    label: 'Mành trúc hoàng gia cuộn lên 3D',
    desc: 'Kéo thanh mành trúc ánh lụa cuộn dần lên trên thanh gỗ để mở trọn tấm thiệp cưới bên dưới',
  },
  {
    id: 'magnetic-book-clasp',
    emoji: '🧲',
    label: 'Khóa nam châm da cao cấp 3D',
    desc: 'Vuốt gạt dây khóa nam châm trái tim để lật mở bìa da thủ công sang trọng',
  },
  {
    id: 'postage-airmail-tear',
    emoji: '✈️',
    label: 'Thư hàng không xé tem viền 3D',
    desc: 'Vuốt từ trái sang phải xé dải tem viền đỏ xanh Par Avion để rút lá thư cưới bên trong',
  },
  {
    id: 'mirror-compact-open',
    emoji: '🪞',
    label: 'Hộp gương ngọc trai mở nắp 3D',
    desc: 'Kéo nắp hộp gương tròn khảm ngọc trai bật mở 150° để tấm thiệp cưới tỏa sáng rạng rỡ',
  },
];

export function resolveEnvelope3DArchitecture(
  themeId: ThemeId,
  isBirthday: boolean,
  bespokeVariant?: BespokeEnvelopeVariant | null,
  overrideStyle?: Envelope3DStyleOption,
  coverLayout?: TemplateCoverLayout | null
): Envelope3DArchitecture {
  if (overrideStyle && overrideStyle !== 'auto') {
    return overrideStyle;
  }

  const signature = resolveTemplateEnvelopeSignature(coverLayout);
  if (signature) {
    return signature.architecture;
  }

  if (isBirthday || bespokeVariant === 'cartoon-birthday') return 'gift-box';

  if (bespokeVariant) {
    if (bespokeVariant === 'genz-playlist') return 'vinyl-turntable';
    if (bespokeVariant === 'genz-tour' || bespokeVariant === 'genz-bill') return 'ticket-sleeve';
    if (bespokeVariant === 'manga-panel') return 'book-folio';
    if (bespokeVariant === 'forest-spirit') return 'imperial-scroll';
    if (bespokeVariant === 'robocat-door') return 'gift-box';
    if (bespokeVariant === 'magic-moon' || bespokeVariant === 'webtoon-chat') return 'crystal-prism';
    // pirate-wanted, electric-card, genz-news, genz-groupchat, genz-story
    return 'holo-flip';
  }

  switch (themeId) {
    case 'royal-crimson':
      return 'royal-doors';
    case 'espresso-brown':
      return 'imperial-scroll';
    case 'garden-floral':
    case 'lotus-pastel':
      return 'trifold-gate';
    case 'midnight-velvet':
    case 'monochrome-noir':
      return 'book-folio';
    case 'ocean-azure':
      return 'ticket-sleeve';
    case 'chibi-pastel':
      return 'gift-box';
    case 'anime-sakura':
      return 'crystal-prism';
    case 'genz-y2k-pop':
      return 'vinyl-turntable';
    default:
      // modern-ivory
      return 'classic-envelope';
  }
}

export interface Envelope3DStageProps {
  isOpen: boolean;
  onStartOpen?: () => void;
  onFinishingStart?: () => void;
  onPeekChange?: (peeking: boolean) => void;
  onOpen: () => void;
  groomName: string;
  brideName: string;
  groomAvatarUrl?: string;
  brideAvatarUrl?: string;
  coverPhoto: string;
  weddingDateDisplay: string;
  shortDate: string;
  weddingTimeDisplay?: string;
  themeId: ThemeId;
  coverLayout?: TemplateCoverLayout;
  envelopeStyle?: Envelope3DStyleOption;
  bespokeVariant?: BespokeEnvelopeVariant | null;
  isVip?: boolean;
  isBirthday?: boolean;
  birthdayAge?: string;
  contained?: boolean;
  guestName?: string;
  normalizedPasscode?: string;
  pinInput: string;
  pinError: boolean;
  onPinChange: (val: string) => void;
  onValidatePin: () => boolean;
  oceanRouteLabel?: string;
  customCardContent?: React.ReactNode;
  customSubtitle?: string;
  customButtonLabel?: string;
}

interface EnvelopePalette {
  backdrop: string;
  ambientGlow: string;
  envBase: string;
  envLeftFlap: string;
  envRightFlap: string;
  envBottomFlap: string;
  envTopFlap: string;
  linerBg: string;
  linerPatternColor: string;
  trimColor: string;
  textOnEnv: string;
  accentText: string;
  waxOuter: string;
  waxInner: string;
  waxText: string;
  waxGlow: string;
  cardBg: string;
  cardBorder: string;
  cardText: string;
  cardMuted: string;
  btnClass: string;
  isDark: boolean;
}

function getEnvelopePalette(
  themeId: ThemeId,
  isBirthday: boolean,
  coverLayout?: TemplateCoverLayout
): EnvelopePalette {
  // Bespoke envelope shell palettes for newly crafted templates so they never look like legacy envelopes
  if (coverLayout === 'vn-do-hong-gap-ba') {
    return {
      backdrop:
        'radial-gradient(circle at 50% 35%, rgba(166,28,40,0.42) 0%, rgba(48,6,11,0.95) 72%)',
      ambientGlow: 'rgba(225, 29, 72, 0.35)',
      envBase: 'linear-gradient(155deg, #9E1B24 0%, #6E0F17 100%)',
      envLeftFlap: 'linear-gradient(135deg, #B2202B 0%, #82131C 100%)',
      envRightFlap: 'linear-gradient(225deg, #A61C28 0%, #741018 100%)',
      envBottomFlap: 'linear-gradient(180deg, #9E1B24 0%, #7A1119 100%)',
      envTopFlap: 'linear-gradient(180deg, #B91C28 0%, #8A141D 100%)',
      linerBg: 'linear-gradient(135deg, #FFFDFD 0%, #FCEEEE 100%)',
      linerPatternColor: 'rgba(158,27,36,0.16)',
      trimColor: '#F3D2D5',
      textOnEnv: '#FFF5F5',
      accentText: '#FFE4E6',
      waxOuter: 'radial-gradient(circle at 32% 28%, #FCE7F3 0%, #E11D48 55%, #881337 100%)',
      waxInner: 'radial-gradient(circle at 35% 30%, #FB7185 0%, #BE123C 70%, #6E0F17 100%)',
      waxText: '#FFFFFF',
      waxGlow: 'rgba(244, 63, 94, 0.5)',
      cardBg: 'linear-gradient(180deg, #FFFFFF 0%, #FDF8F7 100%)',
      cardBorder: '#E6C3C5',
      cardText: '#7D131B',
      cardMuted: '#8C5B60',
      btnClass:
        'rounded-full bg-gradient-to-r from-[#9E1B24] via-[#B91C28] to-[#7D131B] text-white shadow-[0_12px_30px_rgba(158,27,36,0.5)]',
      isDark: true,
    };
  }

  if (coverLayout === 'vn-giay-moc-toi-gian') {
    return {
      backdrop:
        'radial-gradient(circle at 50% 35%, rgba(114,148,129,0.34) 0%, rgba(16,28,23,0.93) 76%)',
      ambientGlow: 'rgba(146, 178, 159, 0.38)',
      envBase: 'linear-gradient(155deg, #254034 0%, #172A22 100%)',
      envLeftFlap: 'linear-gradient(135deg, #2B4A3C 0%, #1B3127 100%)',
      envRightFlap: 'linear-gradient(225deg, #264236 0%, #182C23 100%)',
      envBottomFlap: 'linear-gradient(180deg, #2D4D3E 0%, #1D342A 100%)',
      envTopFlap: 'linear-gradient(180deg, #325545 0%, #1F392E 100%)',
      linerBg: 'linear-gradient(135deg, #E8EFE6 0%, #CBD8CC 58%, #A8BDAE 100%)',
      linerPatternColor: 'rgba(25,43,35,0.2)',
      trimColor: '#C9D8CC',
      textOnEnv: '#F3F7F2',
      accentText: '#C9D8CC',
      waxOuter: 'radial-gradient(circle at 32% 28%, #EDF3EC 0%, #8FA998 54%, #4D6A5A 100%)',
      waxInner: 'radial-gradient(circle at 35% 30%, #D3E0D6 0%, #6C8A79 68%, #3B5446 100%)',
      waxText: '#14241D',
      waxGlow: 'rgba(143, 169, 152, 0.48)',
      cardBg: 'linear-gradient(180deg, #F5F8F3 0%, #E8EFE6 100%)',
      cardBorder: '#B9C8BD',
      cardText: '#192B23',
      cardMuted: '#587164',
      btnClass:
        'rounded-full bg-gradient-to-r from-[#2D4D3E] via-[#456B59] to-[#1E362B] text-[#F5F8F3] shadow-[0_12px_30px_rgba(25,43,35,0.44)]',
      isDark: true,
    };
  }

  if (coverLayout === 'vn-cam-thach-hoang-kim') {
    return {
      backdrop:
        'radial-gradient(circle at 50% 35%, rgba(214,186,136,0.34) 0%, rgba(36,28,20,0.92) 76%)',
      ambientGlow: 'rgba(198, 163, 91, 0.4)',
      envBase: 'linear-gradient(155deg, #FFFDF8 0%, #F2E7D3 100%)',
      envLeftFlap: 'linear-gradient(135deg, #FFFDF8 0%, #F7EFE0 100%)',
      envRightFlap: 'linear-gradient(225deg, #FAF5EB 0%, #EFE2C9 100%)',
      envBottomFlap: 'linear-gradient(180deg, #FFFDF8 0%, #F4E9D6 100%)',
      envTopFlap: 'linear-gradient(180deg, #FFFFFF 0%, #F3E6CE 100%)',
      linerBg: 'linear-gradient(135deg, #D5B982 0%, #A78555 58%, #7F6238 100%)',
      linerPatternColor: 'rgba(255,253,248,0.32)',
      trimColor: '#A78555',
      textOnEnv: '#3A2E22',
      accentText: '#A78555',
      waxOuter: 'radial-gradient(circle at 32% 28%, #FAF0D7 0%, #C6A35B 54%, #7E6034 100%)',
      waxInner: 'radial-gradient(circle at 35% 30%, #DFC389 0%, #A78555 68%, #6B502A 100%)',
      waxText: '#FFFDF8',
      waxGlow: 'rgba(167, 133, 85, 0.5)',
      cardBg: 'linear-gradient(180deg, #FFFDF8 0%, #F6ECDA 100%)',
      cardBorder: '#D7BF94',
      cardText: '#3A2E22',
      cardMuted: '#8D7650',
      btnClass:
        'rounded-full bg-gradient-to-r from-[#A78555] via-[#C6A35B] to-[#8C6D40] text-[#FFFDF8] shadow-[0_12px_30px_rgba(167,133,85,0.42)]',
      isDark: false,
    };
  }

  if (coverLayout === 'vn-duyen-tram-nam') {
    return {
      backdrop:
        'radial-gradient(circle at 50% 35%, rgba(226,204,158,0.34) 0%, rgba(44,32,20,0.9) 74%)',
      ambientGlow: 'rgba(226, 200, 146, 0.42)',
      envBase: 'linear-gradient(155deg, #FFFDF8 0%, #F4E9D4 100%)',
      envLeftFlap: 'linear-gradient(135deg, #FFFDF8 0%, #F7EFE0 100%)',
      envRightFlap: 'linear-gradient(225deg, #FFFBF3 0%, #F1E4CB 100%)',
      envBottomFlap: 'linear-gradient(180deg, #FFFDF8 0%, #F5EBD7 100%)',
      envTopFlap: 'linear-gradient(180deg, #FFFFFF 0%, #F4E8D1 100%)',
      linerBg: 'linear-gradient(135deg, #DFC289 0%, #C59F5B 55%, #9B7334 100%)',
      linerPatternColor: 'rgba(255,253,248,0.34)',
      trimColor: '#C49F5E',
      textOnEnv: '#7D4F1D',
      accentText: '#9C6B30',
      waxOuter: 'radial-gradient(circle at 32% 28%, #FFF5D6 0%, #D4B06A 52%, #8C5E24 100%)',
      waxInner: 'radial-gradient(circle at 35% 30%, #E7C88B 0%, #A97938 68%, #6E481B 100%)',
      waxText: '#FFFDF8',
      waxGlow: 'rgba(196, 159, 94, 0.5)',
      cardBg: 'linear-gradient(180deg, #FFFDF8 0%, #F8F0DF 100%)',
      cardBorder: '#DFC79A',
      cardText: '#7D4F1D',
      cardMuted: '#8D714D',
      btnClass:
        'rounded-full bg-gradient-to-r from-[#8C5E24] via-[#B48442] to-[#7A4E1D] text-[#FFFDF8] shadow-[0_12px_30px_rgba(140,94,36,0.42)]',
      isDark: false,
    };
  }

  if (coverLayout === 'vn-canh-luon-tinh-khoi') {
    return {
      backdrop:
        'radial-gradient(circle at 50% 35%, rgba(214,205,194,0.34) 0%, rgba(36,31,28,0.9) 74%)',
      ambientGlow: 'rgba(245, 240, 234, 0.3)',
      envBase: 'linear-gradient(155deg, #FFFFFF 0%, #EFECE7 100%)',
      envLeftFlap: 'linear-gradient(135deg, #FFFFFF 0%, #F4F1EC 100%)',
      envRightFlap: 'linear-gradient(225deg, #FFFFFF 0%, #ECE8E1 100%)',
      envBottomFlap: 'linear-gradient(180deg, #FFFFFF 0%, #F5F2ED 100%)',
      envTopFlap: 'linear-gradient(180deg, #FFFFFF 0%, #EFEBE5 100%)',
      linerBg: 'linear-gradient(135deg, #E8E2DA 0%, #D5CCC1 100%)',
      linerPatternColor: 'rgba(59,52,47,0.14)',
      trimColor: '#A3988E',
      textOnEnv: '#2B2521',
      accentText: '#5C524A',
      waxOuter: 'radial-gradient(circle at 32% 28%, #8F847B 0%, #524841 58%, #2B2521 100%)',
      waxInner: 'radial-gradient(circle at 35% 30%, #786D64 0%, #3F3731 72%, #1E1A17 100%)',
      waxText: '#FAF9F7',
      waxGlow: 'rgba(82, 72, 65, 0.45)',
      cardBg: 'linear-gradient(180deg, #FFFFFF 0%, #FAF9F7 100%)',
      cardBorder: '#E5DFD7',
      cardText: '#241F1C',
      cardMuted: '#82776E',
      btnClass:
        'rounded-full bg-gradient-to-r from-[#3B342F] via-[#524942] to-[#241F1C] text-white shadow-[0_12px_30px_rgba(43,37,33,0.45)]',
      isDark: false,
    };
  }

  if (coverLayout === 'vn-hoa-mau-don-vuon-xuan') {
    return {
      backdrop:
        'radial-gradient(circle at 50% 35%, rgba(232,165,176,0.34) 0%, rgba(64,28,36,0.92) 74%)',
      ambientGlow: 'rgba(244, 180, 190, 0.36)',
      envBase: 'linear-gradient(155deg, #FDF2F0 0%, #F4D8D4 100%)',
      envLeftFlap: 'linear-gradient(135deg, #FFF7F5 0%, #F7DFDB 100%)',
      envRightFlap: 'linear-gradient(225deg, #FFF7F5 0%, #F2D4CF 100%)',
      envBottomFlap: 'linear-gradient(180deg, #FFF8F6 0%, #F5DDD9 100%)',
      envTopFlap: 'linear-gradient(180deg, #FFF9F8 0%, #F6DFDB 100%)',
      linerBg: 'linear-gradient(135deg, #C96F80 0%, #A94F61 100%)',
      linerPatternColor: 'rgba(255,244,242,0.28)',
      trimColor: '#B85D6E',
      textOnEnv: '#5C2A34',
      accentText: '#9B4858',
      waxOuter: 'radial-gradient(circle at 32% 28%, #F4AAB7 0%, #C26476 58%, #8F3E4E 100%)',
      waxInner: 'radial-gradient(circle at 35% 30%, #E88F9F 0%, #A94F61 72%, #752E3C 100%)',
      waxText: '#FFF8F7',
      waxGlow: 'rgba(184, 93, 110, 0.5)',
      cardBg: 'linear-gradient(180deg, #FFFDFC 0%, #FDF4F2 100%)',
      cardBorder: '#EED2CE',
      cardText: '#5C2A34',
      cardMuted: '#8C686E',
      btnClass:
        'rounded-full bg-gradient-to-r from-[#B85D6E] via-[#C96F80] to-[#9B4858] text-white shadow-[0_12px_30px_rgba(184,93,110,0.45)]',
      isDark: false,
    };
  }

  if (coverLayout === 'vn-bach-hop-khung-vang') {
    return {
      backdrop:
        'radial-gradient(circle at 50% 35%, rgba(164,191,168,0.28) 0%, rgba(22,38,28,0.92) 74%)',
      ambientGlow: 'rgba(184, 147, 74, 0.35)',
      envBase: 'linear-gradient(155deg, #FFFFFF 0%, #EEF3EC 100%)',
      envLeftFlap: 'linear-gradient(135deg, #FFFFFF 0%, #F2F6F0 100%)',
      envRightFlap: 'linear-gradient(225deg, #FFFFFF 0%, #E9F0E7 100%)',
      envBottomFlap: 'linear-gradient(180deg, #FFFFFF 0%, #F4F8F2 100%)',
      envTopFlap: 'linear-gradient(180deg, #FFFFFF 0%, #EEF4EC 100%)',
      linerBg: 'linear-gradient(135deg, #3D5A45 0%, #263C2C 100%)',
      linerPatternColor: 'rgba(212,175,55,0.3)',
      trimColor: '#B8934A',
      textOnEnv: '#243B2B',
      accentText: '#8C6B28',
      waxOuter: 'radial-gradient(circle at 32% 28%, #E7CE8A 0%, #B8934A 58%, #7F6124 100%)',
      waxInner: 'radial-gradient(circle at 35% 30%, #D9B96A 0%, #9E7B34 72%, #6B501C 100%)',
      waxText: '#FFFDF7',
      waxGlow: 'rgba(184, 147, 74, 0.5)',
      cardBg: 'linear-gradient(180deg, #FFFFFF 0%, #FAFCF9 100%)',
      cardBorder: '#D4B97B',
      cardText: '#243B2B',
      cardMuted: '#6B7D6F',
      btnClass:
        'rounded-full bg-gradient-to-r from-[#3D5A45] via-[#4D6E56] to-[#263C2C] text-white shadow-[0_12px_30px_rgba(61,90,69,0.45)]',
      isDark: false,
    };
  }

  if (coverLayout === 'vn-hoa-xanh-navy') {
    return {
      backdrop:
        'radial-gradient(circle at 50% 35%, rgba(148,163,184,0.28) 0%, rgba(15,23,42,0.9) 72%)',
      ambientGlow: 'rgba(147, 197, 253, 0.35)',
      envBase: 'linear-gradient(155deg, #F8FAFC 0%, #E2E8F0 100%)',
      envLeftFlap: 'linear-gradient(135deg, #FFFFFF 0%, #EDF2F7 100%)',
      envRightFlap: 'linear-gradient(225deg, #FFFFFF 0%, #E2E8F0 100%)',
      envBottomFlap: 'linear-gradient(180deg, #FFFFFF 0%, #F1F5F9 100%)',
      envTopFlap: 'linear-gradient(180deg, #FFFFFF 0%, #E8EEF5 100%)',
      linerBg: 'linear-gradient(135deg, #1E3A5F 0%, #2B4C7E 55%, #0F172A 100%)',
      linerPatternColor: 'rgba(226,232,240,0.32)',
      trimColor: '#1E3A5F',
      textOnEnv: '#1E3A5F',
      accentText: '#1E3A5F',
      waxOuter: 'radial-gradient(circle at 32% 28%, #F87171 0%, #DC2626 55%, #991B1B 100%)',
      waxInner: 'radial-gradient(circle at 35% 30%, #EF4444 0%, #B91C1C 70%, #7F1D1D 100%)',
      waxText: '#FFFFFF',
      waxGlow: 'rgba(220, 38, 38, 0.5)',
      cardBg: 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)',
      cardBorder: '#CBD5E1',
      cardText: '#1E3A5F',
      cardMuted: '#64748B',
      btnClass:
        'rounded-full bg-gradient-to-r from-[#1E3A5F] via-[#2B4C7E] to-[#0F172A] text-white shadow-[0_12px_30px_rgba(30,58,95,0.45)]',
      isDark: false,
    };
  }

  if (coverLayout === 'vn-vu-quy-hoa-hong') {
    return {
      backdrop:
        'radial-gradient(circle at 50% 35%, rgba(214,40,40,0.36) 0%, rgba(36,8,10,0.92) 72%)',
      ambientGlow: 'rgba(248, 113, 113, 0.4)',
      envBase: 'linear-gradient(160deg, #D62828 0%, #B91C1C 100%)',
      envLeftFlap: 'linear-gradient(135deg, #DC2626 0%, #B91C1C 100%)',
      envRightFlap: 'linear-gradient(225deg, #DC2626 0%, #991B1B 100%)',
      envBottomFlap: 'linear-gradient(180deg, #E11D2E 0%, #B91C1C 100%)',
      envTopFlap: 'linear-gradient(180deg, #E53E3E 0%, #C81E2B 100%)',
      linerBg: 'linear-gradient(135deg, #FFF5F5 0%, #FEE2E2 55%, #FECACA 100%)',
      linerPatternColor: 'rgba(214,40,40,0.22)',
      trimColor: '#FFFFFF',
      textOnEnv: '#FFFFFF',
      accentText: '#FEF2F2',
      waxOuter: 'radial-gradient(circle at 32% 28%, #FFFFFF 0%, #FEE2E2 52%, #DC2626 100%)',
      waxInner: 'radial-gradient(circle at 35% 30%, #E11D2E 0%, #B91C1C 70%, #7F1D1D 100%)',
      waxText: '#FFFFFF',
      waxGlow: 'rgba(255, 255, 255, 0.45)',
      cardBg: 'linear-gradient(180deg, #FFFFFF 0%, #FFF9F8 100%)',
      cardBorder: '#D62828',
      cardText: '#B91C1C',
      cardMuted: '#6B4E4E',
      btnClass:
        'rounded-full bg-gradient-to-r from-[#D62828] via-[#E11D2E] to-[#B91C1C] text-white shadow-[0_12px_30px_rgba(214,40,40,0.5)]',
      isDark: true,
    };
  }

  if (coverLayout === 'vn-cung-dinh-hue') {
    return {
      backdrop:
        'radial-gradient(circle at 50% 35%, rgba(28,58,104,0.44) 0%, rgba(7,15,28,0.95) 72%)',
      ambientGlow: 'rgba(230, 201, 131, 0.42)',
      envBase: 'linear-gradient(160deg, #13294B 0%, #0A1528 100%)',
      envLeftFlap: 'linear-gradient(135deg, #1A3660 0%, #0E203B 100%)',
      envRightFlap: 'linear-gradient(225deg, #163056 0%, #0B182E 100%)',
      envBottomFlap: 'linear-gradient(180deg, #18345C 0%, #0D1E37 100%)',
      envTopFlap: 'linear-gradient(180deg, #1C3C69 0%, #102442 100%)',
      linerBg: 'linear-gradient(135deg, #8C1E28 0%, #6B141D 55%, #420B11 100%)',
      linerPatternColor: 'rgba(230,201,131,0.34)',
      trimColor: '#E6C983',
      textOnEnv: '#F5E3B8',
      accentText: '#F2D99B',
      waxOuter: 'radial-gradient(circle at 32% 28%, #FAF0CE 0%, #DFBF75 52%, #947028 100%)',
      waxInner: 'radial-gradient(circle at 35% 30%, #8C1E28 0%, #66131C 70%, #420B11 100%)',
      waxText: '#FAF0CE',
      waxGlow: 'rgba(230, 201, 131, 0.52)',
      cardBg: 'linear-gradient(180deg, #162B4D 0%, #0E1D36 100%)',
      cardBorder: '#E6C983',
      cardText: '#F6E6BC',
      cardMuted: '#C8D6E8',
      btnClass:
        'rounded-full bg-gradient-to-r from-[#D4B062] via-[#F2DA9F] to-[#C29B49] text-[#0C182B] shadow-[0_12px_30px_rgba(230,201,131,0.42)]',
      isDark: true,
    };
  }

  if (coverLayout === 'vn-den-long-hoi-an') {
    return {
      backdrop:
        'radial-gradient(circle at 50% 35%, rgba(212,151,70,0.34) 0%, rgba(42,18,12,0.92) 72%)',
      ambientGlow: 'rgba(238, 202, 134, 0.45)',
      envBase: 'linear-gradient(160deg, #FFFDF9 0%, #F3E2CA 100%)',
      envLeftFlap: 'linear-gradient(135deg, #FFFDF9 0%, #F7E8D4 100%)',
      envRightFlap: 'linear-gradient(225deg, #FFFBF5 0%, #F0DBC0 100%)',
      envBottomFlap: 'linear-gradient(180deg, #FFFDF8 0%, #F5E5CE 100%)',
      envTopFlap: 'linear-gradient(180deg, #FFFFFF 0%, #F6E6D0 100%)',
      linerBg: 'linear-gradient(135deg, #B54A32 0%, #8E2F21 55%, #5C1C14 100%)',
      linerPatternColor: 'rgba(245,222,175,0.34)',
      trimColor: '#C99242',
      textOnEnv: '#4A1E15',
      accentText: '#A8601E',
      waxOuter: 'radial-gradient(circle at 32% 28%, #FAF0D1 0%, #D99B38 52%, #8F5B18 100%)',
      waxInner: 'radial-gradient(circle at 35% 30%, #B83D2D 0%, #8C261B 70%, #5C1710 100%)',
      waxText: '#FAF0D1',
      waxGlow: 'rgba(217, 155, 56, 0.48)',
      cardBg: 'linear-gradient(180deg, #FFFDF9 0%, #FAF0E2 100%)',
      cardBorder: '#D49E50',
      cardText: '#4F1F16',
      cardMuted: '#8A6351',
      btnClass:
        'rounded-full bg-gradient-to-r from-[#A63D2B] via-[#C66B36] to-[#8B2E1E] text-white shadow-[0_12px_30px_rgba(166,61,43,0.42)]',
      isDark: false,
    };
  }

  if (coverLayout === 'vn-dong-son-lac-viet') {
    return {
      backdrop:
        'radial-gradient(circle at 50% 35%, rgba(200,158,76,0.34) 0%, rgba(44,14,16,0.92) 72%)',
      ambientGlow: 'rgba(229, 198, 126, 0.45)',
      envBase: 'linear-gradient(160deg, #FFFDF8 0%, #F1E1C2 100%)',
      envLeftFlap: 'linear-gradient(135deg, #FFFDF9 0%, #F6E9D0 100%)',
      envRightFlap: 'linear-gradient(225deg, #FFFBF4 0%, #EEDBB9 100%)',
      envBottomFlap: 'linear-gradient(180deg, #FFFDF8 0%, #F4E6CA 100%)',
      envTopFlap: 'linear-gradient(180deg, #FFFFFF 0%, #F5E7CC 100%)',
      linerBg: 'linear-gradient(135deg, #8F1D24 0%, #661218 55%, #420A0E 100%)',
      linerPatternColor: 'rgba(229,198,126,0.34)',
      trimColor: '#C89E4C',
      textOnEnv: '#5A151B',
      accentText: '#9E7022',
      waxOuter: 'radial-gradient(circle at 32% 28%, #FAF0CE 0%, #C89E4C 52%, #85611E 100%)',
      waxInner: 'radial-gradient(circle at 35% 30%, #9E1F27 0%, #73131A 70%, #4A0B10 100%)',
      waxText: '#FAF0CE',
      waxGlow: 'rgba(200, 158, 76, 0.5)',
      cardBg: 'linear-gradient(180deg, #FFFDF9 0%, #F9F0DF 100%)',
      cardBorder: '#C89E4C',
      cardText: '#661419',
      cardMuted: '#7F6248',
      btnClass:
        'rounded-full bg-gradient-to-r from-[#8F1D24] via-[#B4353C] to-[#73141A] text-white shadow-[0_12px_30px_rgba(143,29,36,0.44)]',
      isDark: false,
    };
  }

  if (coverLayout === 'ribbon-champagne' || coverLayout === 'birthday-rose-couture') {
    return {
      backdrop:
        'radial-gradient(circle at 50% 35%, rgba(235,195,204,0.34) 0%, rgba(56,30,38,0.9) 72%)',
      ambientGlow: 'rgba(232, 194, 150, 0.44)',
      envBase: 'linear-gradient(160deg, #FFFDFB 0%, #F7E8E4 100%)',
      envLeftFlap: 'linear-gradient(135deg, #FFFFFF 0%, #FAEEEB 100%)',
      envRightFlap: 'linear-gradient(225deg, #FFFDFB 0%, #F4E3DF 100%)',
      envBottomFlap: 'linear-gradient(180deg, #FFFFFF 0%, #F9ECE9 100%)',
      envTopFlap: 'linear-gradient(180deg, #FFFFFF 0%, #F7E7E3 100%)',
      linerBg: 'linear-gradient(135deg, #D9B674 0%, #BA8F45 55%, #8F6828 100%)',
      linerPatternColor: 'rgba(255,250,245,0.32)',
      trimColor: '#C9A258',
      textOnEnv: '#422B30',
      accentText: '#9E7430',
      waxOuter: 'radial-gradient(circle at 32% 28%, #FFF3D1 0%, #D4B06A 52%, #926D2B 100%)',
      waxInner: 'radial-gradient(circle at 35% 30%, #E7C88B 0%, #B88F46 68%, #7C5A21 100%)',
      waxText: '#FFFFFF',
      waxGlow: 'rgba(212, 176, 106, 0.5)',
      cardBg: 'linear-gradient(180deg, #FFFFFF 0%, #FCF6F3 100%)',
      cardBorder: '#DEC18E',
      cardText: '#422B30',
      cardMuted: '#8B6F74',
      btnClass:
        'rounded-full bg-gradient-to-r from-[#C69E54] via-[#DFBE7B] to-[#AC8239] text-white shadow-[0_12px_30px_rgba(198,158,84,0.42)]',
      isDark: false,
    };
  }

  if (coverLayout === 'royal-blue-silver') {
    return {
      backdrop:
        'radial-gradient(circle at 50% 35%, rgba(56,98,168,0.4) 0%, rgba(6,14,28,0.95) 72%)',
      ambientGlow: 'rgba(197, 216, 240, 0.4)',
      envBase: 'linear-gradient(160deg, #13284A 0%, #091428 100%)',
      envLeftFlap: 'linear-gradient(135deg, #19345E 0%, #0E1F3C 100%)',
      envRightFlap: 'linear-gradient(225deg, #152D52 0%, #0B1931 100%)',
      envBottomFlap: 'linear-gradient(180deg, #1A3764 0%, #0E203D 100%)',
      envTopFlap: 'linear-gradient(180deg, #1F4073 0%, #112648 100%)',
      linerBg: 'linear-gradient(135deg, #E2ECF8 0%, #B8CDE8 55%, #8BA9CF 100%)',
      linerPatternColor: 'rgba(15,32,61,0.2)',
      trimColor: '#C8DCF5',
      textOnEnv: '#F5F9FF',
      accentText: '#D6E6FA',
      waxOuter: 'radial-gradient(circle at 32% 28%, #FFFFFF 0%, #CBDDF5 50%, #7C9BC4 100%)',
      waxInner: 'radial-gradient(circle at 35% 30%, #E6F0FC 0%, #A9C2E3 65%, #5D7CA6 100%)',
      waxText: '#0A1529',
      waxGlow: 'rgba(200, 220, 245, 0.5)',
      cardBg: 'linear-gradient(180deg, #15284A 0%, #0D1B35 100%)',
      cardBorder: '#C5D8F0',
      cardText: '#F8FBFF',
      cardMuted: '#B0C7E3',
      btnClass:
        'rounded-full bg-gradient-to-r from-[#C5D8F0] via-[#E6F0FC] to-[#A9C4E6] text-[#0A1529] shadow-[0_12px_30px_rgba(197,216,240,0.38)]',
      isDark: true,
    };
  }

  if (coverLayout === 'vn-trau-cau-xanh') {
    return {
      backdrop:
        'radial-gradient(circle at 50% 35%, rgba(45,106,79,0.35) 0%, rgba(16,32,24,0.92) 72%)',
      ambientGlow: 'rgba(64, 145, 108, 0.4)',
      envBase: 'linear-gradient(160deg, #2D6A4F 0%, #1B4332 100%)',
      envLeftFlap: 'linear-gradient(135deg, #357A5B 0%, #214F3B 100%)',
      envRightFlap: 'linear-gradient(225deg, #2F6F52 0%, #1B4332 100%)',
      envBottomFlap: 'linear-gradient(180deg, #3B8463 0%, #23553F 100%)',
      envTopFlap: 'linear-gradient(180deg, #40916C 0%, #265C44 100%)',
      linerBg: 'linear-gradient(135deg, #FAF6ED 0%, #EFE6D5 55%, #E4D5BC 100%)',
      linerPatternColor: 'rgba(153,27,27,0.22)',
      trimColor: '#F5DFA9',
      textOnEnv: '#FAF6ED',
      accentText: '#F5DFA9',
      waxOuter: 'radial-gradient(circle at 32% 28%, #F87171 0%, #991B1B 55%, #7F1D1D 100%)',
      waxInner: 'radial-gradient(circle at 35% 30%, #B91C1C 0%, #7F1D1D 70%, #5A0E14 100%)',
      waxText: '#FAF6ED',
      waxGlow: 'rgba(153, 27, 27, 0.5)',
      cardBg: 'linear-gradient(180deg, #FAF6ED 0%, #F4ECDC 100%)',
      cardBorder: '#2D6A4F',
      cardText: '#1B4332',
      cardMuted: '#52796F',
      btnClass:
        'rounded-full bg-gradient-to-r from-[#2D6A4F] via-[#40916C] to-[#1B4332] text-white shadow-[0_12px_30px_rgba(45,106,79,0.45)]',
      isDark: true,
    };
  }

  if (isBirthday && themeId !== 'midnight-velvet' && themeId !== 'genz-y2k-pop') {
    return {
      backdrop:
        'radial-gradient(circle at 50% 35%, rgba(255,228,238,0.28) 0%, rgba(40,20,30,0.88) 72%)',
      ambientGlow: 'rgba(244, 114, 182, 0.48)',
      envBase: 'linear-gradient(155deg, #FFF5F8 0%, #FCE7F3 100%)',
      envLeftFlap: 'linear-gradient(135deg, #FFF9FB 0%, #FBD5E5 100%)',
      envRightFlap: 'linear-gradient(225deg, #FFF7FA 0%, #F7C7DC 100%)',
      envBottomFlap: 'linear-gradient(180deg, #FFFBFD 0%, #FCE3EE 100%)',
      envTopFlap: 'linear-gradient(180deg, #FFFDFD 0%, #FAD9E8 100%)',
      linerBg: 'linear-gradient(135deg, #F472B6 0%, #EC4899 55%, #F59E0B 100%)',
      linerPatternColor: 'rgba(255,255,255,0.28)',
      trimColor: '#EC4899',
      textOnEnv: '#501730',
      accentText: '#DB2777',
      waxOuter: 'radial-gradient(circle at 32% 28%, #FDE68A 0%, #F472B6 52%, #BE185D 100%)',
      waxInner: 'radial-gradient(circle at 35% 30%, #F9A8D4 0%, #DB2777 65%, #9D174D 100%)',
      waxText: '#FFFFFF',
      waxGlow: 'rgba(236, 72, 153, 0.55)',
      cardBg: 'linear-gradient(180deg, #FFFFFF 0%, #FFF7FA 100%)',
      cardBorder: '#F9A8D4',
      cardText: '#4A182D',
      cardMuted: '#9D4C6E',
      btnClass:
        'rounded-full bg-gradient-to-r from-[#EC4899] via-[#F472B6] to-[#F59E0B] text-white shadow-[0_12px_30px_rgba(236,72,153,0.45)]',
      isDark: false,
    };
  }

  switch (themeId) {
    case 'royal-crimson':
      return {
        backdrop:
          'radial-gradient(circle at 50% 35%, rgba(185,28,36,0.38) 0%, rgba(28,5,8,0.93) 72%)',
        ambientGlow: 'rgba(229, 193, 88, 0.52)',
        envBase: 'linear-gradient(160deg, #6E1117 0%, #4A0A0E 100%)',
        envLeftFlap: 'linear-gradient(135deg, #8B1E24 0%, #5F0D13 100%)',
        envRightFlap: 'linear-gradient(225deg, #82181E 0%, #560B10 100%)',
        envBottomFlap: 'linear-gradient(180deg, #982128 0%, #6D1117 100%)',
        envTopFlap: 'linear-gradient(180deg, #A3242B 0%, #76141A 100%)',
        linerBg: 'linear-gradient(135deg, #E5C158 0%, #B88A2E 52%, #7D5814 100%)',
        linerPatternColor: 'rgba(255,248,220,0.34)',
        trimColor: '#E5C158',
        textOnEnv: '#FAF0D7',
        accentText: '#F5DFA9',
        waxOuter: 'radial-gradient(circle at 32% 28%, #FFF1B8 0%, #D9AC42 52%, #8A6012 100%)',
        waxInner: 'radial-gradient(circle at 35% 30%, #F5D576 0%, #BA8C27 65%, #744E0D 100%)',
        waxText: '#3A090D',
        waxGlow: 'rgba(229, 193, 88, 0.65)',
        cardBg: 'linear-gradient(180deg, #FFFDF7 0%, #FAF0D8 100%)',
        cardBorder: '#D4AF37',
        cardText: '#5C0E14',
        cardMuted: '#8F6A2E',
        btnClass:
          'rounded-full bg-gradient-to-r from-[#C59B3F] via-[#F2D68A] to-[#C59B3F] text-[#2B1604] shadow-[0_12px_32px_rgba(212,175,55,0.45)]',
        isDark: true,
      };
    case 'midnight-velvet':
      return {
        backdrop:
          'radial-gradient(circle at 50% 35%, rgba(30,58,138,0.4) 0%, rgba(5,8,18,0.95) 72%)',
        ambientGlow: 'rgba(226, 194, 117, 0.45)',
        envBase: 'linear-gradient(160deg, #0D162B 0%, #070B16 100%)',
        envLeftFlap: 'linear-gradient(135deg, #162341 0%, #0E172D 100%)',
        envRightFlap: 'linear-gradient(225deg, #121D36 0%, #0A1124 100%)',
        envBottomFlap: 'linear-gradient(180deg, #19284A 0%, #0D162B 100%)',
        envTopFlap: 'linear-gradient(180deg, #1E3058 0%, #101A32 100%)',
        linerBg: 'linear-gradient(135deg, #1E293B 0%, #334155 45%, #B89342 100%)',
        linerPatternColor: 'rgba(245,223,169,0.28)',
        trimColor: '#E2C275',
        textOnEnv: '#F5EFE3',
        accentText: '#E8CFA0',
        waxOuter: 'radial-gradient(circle at 32% 28%, #FFF0B8 0%, #D4AF55 52%, #85621A 100%)',
        waxInner: 'radial-gradient(circle at 35% 30%, #F2D384 0%, #B78E32 65%, #6E4F12 100%)',
        waxText: '#141B2D',
        waxGlow: 'rgba(226, 194, 117, 0.58)',
        cardBg: 'linear-gradient(180deg, #121A2E 0%, #0B1020 100%)',
        cardBorder: '#E2C275',
        cardText: '#FAF3E6',
        cardMuted: '#CBD5E1',
        btnClass:
          'rounded-full bg-gradient-to-r from-[#C59B3F] via-[#F2D68A] to-[#C59B3F] text-[#141414] shadow-[0_12px_32px_rgba(226,194,117,0.42)]',
        isDark: true,
      };
    case 'garden-floral':
      return {
        backdrop:
          'radial-gradient(circle at 50% 35%, rgba(74,93,65,0.42) 0%, rgba(18,24,16,0.9) 72%)',
        ambientGlow: 'rgba(214, 232, 198, 0.36)',
        envBase: 'linear-gradient(160deg, #3B4C34 0%, #273422 100%)',
        envLeftFlap: 'linear-gradient(135deg, #4E6346 0%, #3A4B34 100%)',
        envRightFlap: 'linear-gradient(225deg, #475B40 0%, #33432D 100%)',
        envBottomFlap: 'linear-gradient(180deg, #566C4D 0%, #3C4E35 100%)',
        envTopFlap: 'linear-gradient(180deg, #5E7654 0%, #42553B 100%)',
        linerBg: 'linear-gradient(135deg, #F4F7F0 0%, #DCE6D5 55%, #C5D6BA 100%)',
        linerPatternColor: 'rgba(74,93,65,0.22)',
        trimColor: '#DFC07D',
        textOnEnv: '#F5F7F2',
        accentText: '#E8CFA0',
        waxOuter: 'radial-gradient(circle at 32% 28%, #FAF0CE 0%, #CFA859 52%, #8A6826 100%)',
        waxInner: 'radial-gradient(circle at 35% 30%, #EFE0AC 0%, #B89140 65%, #75551B 100%)',
        waxText: '#24311F',
        waxGlow: 'rgba(223, 192, 125, 0.55)',
        cardBg: 'linear-gradient(180deg, #FFFEFA 0%, #F4F7F0 100%)',
        cardBorder: '#B7C7AB',
        cardText: '#2A3725',
        cardMuted: '#5A6B53',
        btnClass:
          'rounded-full bg-gradient-to-r from-[#C59B3F] via-[#E8CFA0] to-[#C59B3F] text-[#212D1C] shadow-[0_12px_28px_rgba(197,160,89,0.4)]',
        isDark: true,
      };
    case 'ocean-azure':
      return {
        backdrop:
          'radial-gradient(circle at 50% 35%, rgba(14,165,233,0.36) 0%, rgba(8,47,73,0.93) 72%)',
        ambientGlow: 'rgba(125, 211, 252, 0.48)',
        envBase: 'linear-gradient(160deg, #075985 0%, #0C4A6E 100%)',
        envLeftFlap: 'linear-gradient(135deg, #0284C7 0%, #0369A1 100%)',
        envRightFlap: 'linear-gradient(225deg, #0369A1 0%, #075985 100%)',
        envBottomFlap: 'linear-gradient(180deg, #0EA5E9 0%, #0369A1 100%)',
        envTopFlap: 'linear-gradient(180deg, #38BDF8 0%, #0284C7 100%)',
        linerBg: 'linear-gradient(135deg, #E0F2FE 0%, #BAE6FD 55%, #7DD3FC 100%)',
        linerPatternColor: 'rgba(2,132,199,0.2)',
        trimColor: '#BAE6FD',
        textOnEnv: '#F0F9FF',
        accentText: '#BAE6FD',
        waxOuter: 'radial-gradient(circle at 32% 28%, #FFFFFF 0%, #7DD3FC 50%, #0284C7 100%)',
        waxInner: 'radial-gradient(circle at 35% 30%, #E0F2FE 0%, #38BDF8 60%, #0369A1 100%)',
        waxText: '#082F49',
        waxGlow: 'rgba(125, 211, 252, 0.6)',
        cardBg: 'linear-gradient(180deg, #FFFFFF 0%, #F0F9FF 100%)',
        cardBorder: '#7DD3FC',
        cardText: '#082F49',
        cardMuted: '#0369A1',
        btnClass:
          'rounded-full bg-gradient-to-r from-[#0284C7] via-[#0EA5E9] to-[#38BDF8] text-white shadow-[0_12px_30px_rgba(14,165,233,0.45)]',
        isDark: true,
      };
    case 'genz-y2k-pop':
      return {
        backdrop:
          'radial-gradient(circle at 50% 35%, rgba(255,61,154,0.36) 0%, rgba(16,6,34,0.95) 72%)',
        ambientGlow: 'rgba(255, 61, 154, 0.54)',
        envBase: 'linear-gradient(160deg, #240B42 0%, #110622 100%)',
        envLeftFlap: 'linear-gradient(135deg, #3A1269 0%, #220A3F 100%)',
        envRightFlap: 'linear-gradient(225deg, #2E1059 0%, #190733 100%)',
        envBottomFlap: 'linear-gradient(180deg, #431677 0%, #200A3C 100%)',
        envTopFlap: 'linear-gradient(180deg, #531B92 0%, #2A0D4E 100%)',
        linerBg: 'linear-gradient(135deg, #FF3D9A 0%, #A855F7 52%, #06B6D4 100%)',
        linerPatternColor: 'rgba(255,255,255,0.28)',
        trimColor: '#22D3EE',
        textOnEnv: '#FFFFFF',
        accentText: '#FEF08A',
        waxOuter: 'radial-gradient(circle at 32% 28%, #FEF08A 0%, #FF3D9A 52%, #7E22CE 100%)',
        waxInner: 'radial-gradient(circle at 35% 30%, #FF85C0 0%, #EC4899 60%, #6B21A8 100%)',
        waxText: '#FFFFFF',
        waxGlow: 'rgba(255, 61, 154, 0.65)',
        cardBg: 'linear-gradient(180deg, #1E0B38 0%, #120624 100%)',
        cardBorder: '#FF3D9A',
        cardText: '#FFFFFF',
        cardMuted: '#A5F3FC',
        btnClass:
          'rounded-xl bg-gradient-to-r from-[#FF3D9A] via-[#C026D3] to-[#06B6D4] text-white shadow-[0_12px_32px_rgba(255,61,154,0.45)]',
        isDark: true,
      };
    case 'anime-sakura':
    case 'lotus-pastel':
      return {
        backdrop:
          'radial-gradient(circle at 50% 35%, rgba(244,114,182,0.32) 0%, rgba(45,18,32,0.88) 72%)',
        ambientGlow: 'rgba(249, 168, 212, 0.5)',
        envBase: 'linear-gradient(160deg, #FCE7F3 0%, #F9D2E5 100%)',
        envLeftFlap: 'linear-gradient(135deg, #FFF5FA 0%, #FAD6E8 100%)',
        envRightFlap: 'linear-gradient(225deg, #FFF1F7 0%, #F5C7DF 100%)',
        envBottomFlap: 'linear-gradient(180deg, #FFF9FC 0%, #FADCEB 100%)',
        envTopFlap: 'linear-gradient(180deg, #FFFFFF 0%, #F9D5E7 100%)',
        linerBg: 'linear-gradient(135deg, #F472B6 0%, #EC4899 50%, #F9A8D4 100%)',
        linerPatternColor: 'rgba(255,255,255,0.28)',
        trimColor: '#EC4899',
        textOnEnv: '#5B1A3A',
        accentText: '#BE185D',
        waxOuter: 'radial-gradient(circle at 32% 28%, #FFF0F6 0%, #F472B6 50%, #BE185D 100%)',
        waxInner: 'radial-gradient(circle at 35% 30%, #FBCFE8 0%, #EC4899 65%, #9D174D 100%)',
        waxText: '#FFFFFF',
        waxGlow: 'rgba(244, 114, 182, 0.58)',
        cardBg: 'linear-gradient(180deg, #FFFFFF 0%, #FFF7FA 100%)',
        cardBorder: '#F472B6',
        cardText: '#501533',
        cardMuted: '#9D4C6E',
        btnClass:
          'rounded-full bg-gradient-to-r from-[#EC4899] via-[#F472B6] to-[#EC4899] text-white shadow-[0_12px_30px_rgba(236,72,153,0.42)]',
        isDark: false,
      };
    case 'chibi-pastel':
      return {
        backdrop:
          'radial-gradient(circle at 50% 35%, rgba(254,240,138,0.28) 0%, rgba(44,32,26,0.88) 72%)',
        ambientGlow: 'rgba(253, 224, 71, 0.45)',
        envBase: 'linear-gradient(160deg, #FFFBEB 0%, #FDE68A 100%)',
        envLeftFlap: 'linear-gradient(135deg, #FFFDF2 0%, #FEF08A 100%)',
        envRightFlap: 'linear-gradient(225deg, #FFFCE8 0%, #FDE047 100%)',
        envBottomFlap: 'linear-gradient(180deg, #FFFDF5 0%, #FEF3C7 100%)',
        envTopFlap: 'linear-gradient(180deg, #FFFFFF 0%, #FDE68A 100%)',
        linerBg: 'linear-gradient(135deg, #FF6B8B 0%, #FB7185 52%, #FBBF24 100%)',
        linerPatternColor: 'rgba(255,255,255,0.32)',
        trimColor: '#FF6B8B',
        textOnEnv: '#3B2F2F',
        accentText: '#BE123C',
        waxOuter: 'radial-gradient(circle at 32% 28%, #FFE4E6 0%, #FF6B8B 50%, #BE123C 100%)',
        waxInner: 'radial-gradient(circle at 35% 30%, #FDA4AF 0%, #F43F5E 65%, #9F1239 100%)',
        waxText: '#FFFFFF',
        waxGlow: 'rgba(255, 107, 139, 0.55)',
        cardBg: 'linear-gradient(180deg, #FFFFFF 0%, #FFFBF0 100%)',
        cardBorder: '#3B2F2F',
        cardText: '#3B2F2F',
        cardMuted: '#785D4E',
        btnClass:
          'rounded-full border-2 border-[#3B2F2F] bg-[#FF6B8B] text-white shadow-[4px_4px_0_#3B2F2F]',
        isDark: false,
      };
    case 'espresso-brown':
      return {
        backdrop:
          'radial-gradient(circle at 50% 35%, rgba(120,76,44,0.38) 0%, rgba(20,12,8,0.92) 72%)',
        ambientGlow: 'rgba(214, 174, 118, 0.45)',
        envBase: 'linear-gradient(160deg, #4A2E1E 0%, #2C1A10 100%)',
        envLeftFlap: 'linear-gradient(135deg, #5C3A26 0%, #3E2618 100%)',
        envRightFlap: 'linear-gradient(225deg, #523320 0%, #351F13 100%)',
        envBottomFlap: 'linear-gradient(180deg, #643F2A 0%, #402719 100%)',
        envTopFlap: 'linear-gradient(180deg, #6E462F 0%, #482C1C 100%)',
        linerBg: 'linear-gradient(135deg, #EFE5D8 0%, #D9C3A8 55%, #B8956A 100%)',
        linerPatternColor: 'rgba(74,46,30,0.2)',
        trimColor: '#DEC094',
        textOnEnv: '#FAF3EA',
        accentText: '#E8CFA0',
        waxOuter: 'radial-gradient(circle at 32% 28%, #FAF0D8 0%, #CDA363 52%, #7D5822 100%)',
        waxInner: 'radial-gradient(circle at 35% 30%, #EAD1A3 0%, #B48745 65%, #69471A 100%)',
        waxText: '#2A180E',
        waxGlow: 'rgba(222, 192, 148, 0.55)',
        cardBg: 'linear-gradient(180deg, #FFFDF9 0%, #F6EFE6 100%)',
        cardBorder: '#C5A059',
        cardText: '#2E1B11',
        cardMuted: '#6D5241',
        btnClass:
          'rounded-full bg-gradient-to-r from-[#C59B3F] via-[#E8CFA0] to-[#C59B3F] text-[#2A180E] shadow-[0_12px_30px_rgba(197,160,89,0.4)]',
        isDark: true,
      };
    case 'monochrome-noir':
      return {
        backdrop:
          'radial-gradient(circle at 50% 35%, rgba(255,255,255,0.12) 0%, rgba(6,6,6,0.95) 72%)',
        ambientGlow: 'rgba(255, 255, 255, 0.28)',
        envBase: 'linear-gradient(160deg, #1E1E1E 0%, #0D0D0D 100%)',
        envLeftFlap: 'linear-gradient(135deg, #2B2B2B 0%, #171717 100%)',
        envRightFlap: 'linear-gradient(225deg, #252525 0%, #121212 100%)',
        envBottomFlap: 'linear-gradient(180deg, #303030 0%, #171717 100%)',
        envTopFlap: 'linear-gradient(180deg, #363636 0%, #1B1B1B 100%)',
        linerBg: 'linear-gradient(135deg, #FAFAFA 0%, #E5E5E5 55%, #D4D4D4 100%)',
        linerPatternColor: 'rgba(17,17,17,0.14)',
        trimColor: '#E5E5E5',
        textOnEnv: '#FFFFFF',
        accentText: '#E5E5E5',
        waxOuter: 'radial-gradient(circle at 32% 28%, #FFFFFF 0%, #B5B5B5 52%, #404040 100%)',
        waxInner: 'radial-gradient(circle at 35% 30%, #E5E5E5 0%, #737373 65%, #1F1F1F 100%)',
        waxText: '#111111',
        waxGlow: 'rgba(255, 255, 255, 0.42)',
        cardBg: 'linear-gradient(180deg, #FFFFFF 0%, #F5F5F5 100%)',
        cardBorder: '#171717',
        cardText: '#111111',
        cardMuted: '#525252',
        btnClass:
          'rounded-none border border-white/80 bg-white text-[#111111] shadow-[0_12px_30px_rgba(0,0,0,0.5)] hover:bg-[#EAE6DC]',
        isDark: true,
      };
    default:
      return {
        backdrop:
          'radial-gradient(circle at 50% 35%, rgba(232,207,160,0.32) 0%, rgba(28,22,18,0.88) 72%)',
        ambientGlow: 'rgba(218, 182, 108, 0.48)',
        envBase: 'linear-gradient(160deg, #EFE5D6 0%, #DFCFB8 100%)',
        envLeftFlap: 'linear-gradient(135deg, #FAF5EC 0%, #EAE0CE 100%)',
        envRightFlap: 'linear-gradient(225deg, #F6EFE3 0%, #E5D7C2 100%)',
        envBottomFlap: 'linear-gradient(180deg, #FFFDF9 0%, #EFE4D2 100%)',
        envTopFlap: 'linear-gradient(180deg, #FFFEFC 0%, #F0E4D1 100%)',
        linerBg: 'linear-gradient(135deg, #DFBE74 0%, #C59B3F 50%, #9A7228 100%)',
        linerPatternColor: 'rgba(255,250,235,0.32)',
        trimColor: '#C5A059',
        textOnEnv: '#2C2420',
        accentText: '#9A7432',
        waxOuter: 'radial-gradient(circle at 32% 28%, #FFF2C2 0%, #D4AC4E 52%, #8C6418 100%)',
        waxInner: 'radial-gradient(circle at 35% 30%, #F6DC8C 0%, #BD9132 65%, #755010 100%)',
        waxText: '#2A1B05',
        waxGlow: 'rgba(197, 160, 89, 0.62)',
        cardBg: 'linear-gradient(180deg, #FFFFFF 0%, #FCF9F2 100%)',
        cardBorder: '#D4B26E',
        cardText: '#2C2420',
        cardMuted: '#7A6F64',
        btnClass:
          'rounded-full bg-gradient-to-r from-[#C59B3F] via-[#F0D58A] to-[#C59B3F] text-[#241604] shadow-[0_12px_32px_rgba(197,160,89,0.45)]',
        isDark: false,
      };
  }
}

const SPARKLE_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

const STYLE_LABELS: Record<
  Envelope3DArchitecture,
  { badge: string; defaultBtn: string; hint: string }
> = {
  'classic-envelope': {
    badge: 'Phong Bì Dấu Sáp Lật Nắp',
    defaultBtn: '↑ Kéo Nắp Phong Bì Lên Để Mở',
    hint: 'Giữ dấu sáp và kéo lên trên để bẻ dấu sáp, lật nắp phong bì rút thiệp',
  },
  'royal-doors': {
    badge: 'Cổng Hỷ Mở Đôi Hoàng Gia',
    defaultBtn: '↔ Vuốt Ngang Tách Hai Cánh Cổng',
    hint: 'Giữ và vuốt ngang trên cổng để tháo then vàng, mở rộng hai cánh cổng vòm',
  },
  'book-folio': {
    badge: 'Sổ Thiệp Bìa Cứng Lật 2 Lớp',
    defaultBtn: '← Vuốt Sang Trái Để Lật Bìa Thiệp',
    hint: 'Giữ bìa sổ và vuốt từ phải sang trái để lật mở bìa cứng cùng trang giấy can',
  },
  'gift-box': {
    badge: 'Hộp Quà Bung 4 Vách Bất Ngờ',
    defaultBtn: '↑ Kéo Dây Nơ Lên Mở Hộp Quà',
    hint: 'Giữ chiếc nơ và kéo lên trên để nhấc nắp, bung 4 vách hộp quà kèm pháo giấy',
  },
  'ticket-sleeve': {
    badge: 'Bao Thư Xé Mép Răng Cưa',
    defaultBtn: '→ Kéo Xé Mép Răng Cưa Sang Phải',
    hint: 'Giữ dải băng trên cùng và kéo từ trái sang phải để xé mở và rút tấm vé cưới',
  },
  'holo-flip': {
    badge: 'Thẻ Bài Lăng Kính Lật Chéo',
    defaultBtn: '↔ Vuốt Ngang Xoay Lật Thẻ 180°',
    hint: 'Giữ thẻ bài ánh kim và vuốt ngang để quét tia lăng kính, xoay lật 180°',
  },
  'trifold-gate': {
    badge: 'Thiệp Xếp Hoa 4 Cánh Bung Tỏa',
    defaultBtn: '✦ Kéo Tháo Nơ Bung 4 Cánh Hoa',
    hint: 'Giữ dấu ấn giữa và kéo ra ngoài để 4 cánh hoa đồng loạt nở bung',
  },
  'imperial-scroll': {
    badge: 'Cuốn Thư Cuộn Dọc Cổ Điển',
    defaultBtn: '↕ Kéo Dây Lụa Để Cuộn Mở Thư',
    hint: 'Giữ dây lụa buộc ở giữa và kéo tháo để 2 trục vàng xoay lăn trải phẳng cuốn thư',
  },
  'vinyl-turntable': {
    badge: 'Máy Đĩa Than Hạ Cần Phát Nhạc',
    defaultBtn: '↻ Gạt Cần Kim & Quay Đĩa Nhạc',
    hint: 'Giữ và kéo gạt cần kim vào đĩa than để quay đĩa phát nhạc mở thiệp',
  },
  'crystal-prism': {
    badge: 'Hộp Nhung Kéo Ngăn Pha Lê',
    defaultBtn: '↓ Kéo Ngăn Hộp Pha Lê Xuống Dưới',
    hint: 'Giữ chốt pha lê và kéo xuống dưới để trượt khay nhung lộ tấm thiệp sáng',
  },
  'velvet-curtain': {
    badge: 'Rèm Nhung Sân Khấu 3D',
    defaultBtn: '↔ Kéo Dây Vén Hai Cánh Rèm Nhung',
    hint: 'Giữ và kéo dây rèm sang hai bên (hoặc kéo xuống) để vén màn sân khấu',
  },
  'fan-accordion': {
    badge: 'Thiệp Xếp Đàn Z-Fold 3D',
    defaultBtn: '↕ Kéo Bung 3 Tầng Thiệp Z-Fold',
    hint: 'Giữ trên thiệp và kéo lên hoặc xuống để 3 tầng thiệp xếp đàn bung mở',
  },
  'butterfly-wings': {
    badge: 'Cánh Bướm Thủy Tinh 3D',
    defaultBtn: '↔ Vuốt Ngang Vỗ Mở Cánh Bướm',
    hint: 'Giữ trên thiệp và vuốt ngang để đôi cánh bướm thủy tinh vỗ mở rực rỡ',
  },
  'camera-shutter': {
    badge: 'Ống Kính Khẩu Độ 3D',
    defaultBtn: '↻ Kéo Xoay Vòng Ống Kính Mở Khẩu',
    hint: 'Giữ và kéo xoay vòng ống kính để 6 lá khẩu mở rộng kèm ánh đèn flash',
  },
  'slider-matchbox': {
    badge: 'Hộp Trượt Ngang 2 Chiều 3D',
    defaultBtn: '→ Kéo Rút Khay Thiệp Sang Phải',
    hint: 'Giữ dải ruy-băng và kéo trượt ngang để rút khay thiệp viền vàng ra ngoài',
  },
  'origami-diamond': {
    badge: 'Hộp Kim Cương Tách Đôi Chéo 3D',
    defaultBtn: '⤢ Kéo Tách Chéo Hộp Kim Cương',
    hint: 'Giữ viên đá quý và kéo tách chéo 45° để hai nửa kim cương trượt mở',
  },
  'wax-ribbon-untie': {
    badge: 'Tháo Dây Ruy-Băng Lụa 3D',
    defaultBtn: '↓ Kéo Dây Nơ Lụa Để Tháo Mở',
    hint: 'Giữ chiếc nơ lụa giữa và kéo xuống hoặc sang ngang để tháo ruy-băng mở vạt thiệp',
  },
  'lotus-bloom-3d': {
    badge: 'Đóa Sen 8 Cánh Nở Rộ 3D',
    defaultBtn: '✦ Kéo Tỏa 8 Cánh Sen Vàng',
    hint: 'Giữ nhụy sen ở giữa và kéo ra ngoài để 8 cánh sen đồng loạt bung nở',
  },
  'vintage-locket': {
    badge: 'Mề Đay Vàng Mở Bản Lề 3D',
    defaultBtn: '← Vuốt Sang Trái Mở Nắp Mề Đay',
    hint: 'Giữ nắp mề đay khắc tên và vuốt từ phải sang trái để xoay mở bản lề vàng',
  },
  'sliding-glass-shoji': {
    badge: 'Cửa Kính Lùa Cẩm Thạch 3D',
    defaultBtn: '↔ Trượt Ngang Mở Hai Cánh Kính',
    hint: 'Giữ trên cánh kính mờ và trượt ngang để hai cánh cửa nan đồng lùa sang hai bên',
  },
  'polaroid-fan-deal': {
    badge: 'Xấp Ảnh Polaroid Xòe Quạt 3D',
    defaultBtn: '↔ Vuốt Ngang Xòe Quạt Ảnh Cưới',
    hint: 'Giữ xấp ảnh Polaroid và vuốt ngang để các bức ảnh xòe quạt lộ thiệp mời',
  },
  'glass-bell-jar': {
    badge: 'Lồng Kính Pha Lê Nhấc Mở 3D',
    defaultBtn: '↑ Kéo Nhấc Vòm Kính Pha Lê Lên',
    hint: 'Giữ vòm lồng kính và kéo thẳng lên trên để nhấc lồng pha lê hé lộ thiệp',
  },
  'hourglass-flip': {
    badge: 'Khung Xoay Trục Đứng 180° 3D',
    defaultBtn: '↕ Vuốt Dọc Lật Xoay Khung 180°',
    hint: 'Giữ tấm biển chữ lồng và vuốt lên hoặc xuống để xoay lật đứng 180°',
  },
  'zipper-pouch-peel': {
    badge: 'Túi Lụa Kéo Khóa Ánh Kim 3D',
    defaultBtn: '→ Kéo Khóa Trái Tim Sang Phải',
    hint: 'Giữ móc khóa trái tim vàng và kéo trượt từ trái sang phải để mở túi lụa',
  },
  'fullscreen-silk-veil': {
    badge: 'Màn Lụa Full Màn Hình Nhẹ Nhàng',
    defaultBtn: 'Vuốt Nhẹ Lên Để Mở Thiệp',
    hint: 'Chạm và vuốt nhẹ hướng lên trên để vén màn lụa êm ái',
  },
  'fullscreen-horizon-split': {
    badge: 'Tách Đôi Chân Trời Full Màn Hình',
    defaultBtn: 'Vuốt Nhẹ Tách Đôi Màn Hình',
    hint: 'Chạm và vuốt nhẹ lên hoặc xuống để tách đôi chân trời mở thiệp',
  },
  'fullscreen-atelier-gates': {
    badge: 'Đôi Cánh Cửa Full Màn Hình Êm Ái',
    defaultBtn: 'Vuốt Ngang Mở Đôi Cánh Cửa',
    hint: 'Chạm và vuốt ngang nhẹ nhàng để mở hai cánh cửa lộ thiệp cưới',
  },
  'fullscreen-mist-bloom': {
    badge: 'Sương Mờ Lan Tỏa Full Màn Hình',
    defaultBtn: 'Vuốt Nhẹ Để Màn Sương Tan Dần',
    hint: 'Chạm và vuốt nhẹ theo bất kỳ hướng nào để vén màn sương mở thiệp',
  },
  'perfume-bottle-cap': {
    badge: 'Lọ Nước Hoa Pha Lê 3D',
    defaultBtn: '↑ Kéo Nhấc Nắp Nước Hoa Lên',
    hint: 'Giữ nắp vàng phía trên và kéo lên để mở lọ pha lê lộ thiệp',
  },
  'jewelry-clamshell': {
    badge: 'Hộp Nhẫn Cưới Nhung 3D',
    defaultBtn: '↑ Kéo Lên Mở Nắp Hộp Nhẫn',
    hint: 'Giữ nắp hộp nhung và kéo lên trên để mở nắp hộp nhẫn cưới',
  },
  'origami-crane-unfold': {
    badge: 'Hạc Giấy Origami 4 Cánh 3D',
    defaultBtn: '✦ Kéo Bung 4 Cánh Giấy Origami',
    hint: 'Giữ con dấu trung tâm và kéo ra ngoài để 4 cánh giấy bung mở',
  },
  'champagne-cork-pop': {
    badge: 'Nút Bần Champagne Bật Mở 3D',
    defaultBtn: '↑ Đẩy Nút Champagne Lên Trên',
    hint: 'Giữ nút bần vàng phía trên và kéo lên để bật mở thiệp chúc mừng',
  },
  'pocket-watch-lid': {
    badge: 'Đồng Hồ Quả Quýt Cổ Điển 3D',
    defaultBtn: '← Vuốt Sang Trái Mở Nắp Đồng Hồ',
    hint: 'Giữ nắp đồng hồ tròn và vuốt sang trái để xoay mở bản lề vàng',
  },
  'music-box-crank': {
    badge: 'Hộp Nhạc Cổ Điển 3D',
    defaultBtn: '↑ Kéo Mở Nắp Hộp Nhạc Cổ Điển',
    hint: 'Giữ nắp hộp nhạc và kéo lên trên để xoay cót mở thiệp',
  },
  'stained-glass-arch': {
    badge: 'Vòm Kính Nhà Thờ Mở Đôi 3D',
    defaultBtn: '↔ Vuốt Ngang Mở Cửa Vòm Kính',
    hint: 'Giữ cánh cửa vòm và vuốt sang ngang để mở rộng hai cánh kính',
  },
  'ribbon-corset-lace': {
    badge: 'Dây Đan Corset Rút Mở 3D',
    defaultBtn: '↓ Kéo Dây Ruy-Băng Đan Chéo Xuống',
    hint: 'Giữ dải dây đan giữa và kéo xuống dưới để mở hai vạt thiệp',
  },
  'bamboo-blind-roll': {
    badge: 'Mành Trúc Hoàng Gia Cuộn Lên 3D',
    defaultBtn: '↑ Kéo Cuộn Mành Trúc Lên Trên',
    hint: 'Giữ thân mành trúc và kéo thẳng lên trên để cuộn mở thiệp',
  },
  'magnetic-book-clasp': {
    badge: 'Khóa Nam Châm Da Cao Cấp 3D',
    defaultBtn: '← Vuốt Gạt Khóa Mở Bìa Da',
    hint: 'Giữ bìa da và vuốt từ phải sang trái để gạt khóa nam châm mở bìa',
  },
  'postage-airmail-tear': {
    badge: 'Thư Hàng Không Xé Tem 3D',
    defaultBtn: '→ Vuốt Xé Dải Tem Hàng Không',
    hint: 'Giữ dải tem viền đỏ xanh và vuốt từ trái sang phải để xé mở thư',
  },
  'mirror-compact-open': {
    badge: 'Hộp Gương Ngọc Trai 3D',
    defaultBtn: '↑ Kéo Mở Nắp Hộp Gương Ngọc Trai',
    hint: 'Giữ nắp gương tròn ngọc trai và kéo lên trên để bật mở thiệp',
  },
  'cover-velvet-blossom': {
    badge: 'Bìa Thiệp Hồng Nhung & Hoa Rơi',
    defaultBtn: 'Mở thiệp',
    hint: 'Chạm nút Mở thiệp hoặc vuốt nhẹ lên trên để mở thiệp mời',
  },
  'cover-champagne-arch': {
    badge: 'Bìa Thiệp Vòm Kem Sữa & Nhũ Vàng',
    defaultBtn: 'Mở thiệp',
    hint: 'Chạm nút Mở thiệp hoặc vuốt nhẹ lên trên để mở thiệp mời',
  },
  'cover-emerald-garden': {
    badge: 'Bìa Thiệp Khu Vườn Xanh Rêu',
    defaultBtn: 'Mở thiệp',
    hint: 'Chạm nút Mở thiệp hoặc vuốt nhẹ lên trên để mở thiệp mời',
  },
  'cover-crimson-songhy': {
    badge: 'Bìa Thiệp Đỏ Son Song Hỷ Hoàng Gia',
    defaultBtn: 'Mở thiệp hỷ',
    hint: 'Chạm nút Mở thiệp hỷ hoặc vuốt nhẹ lên trên để mở thiệp cưới',
  },
  'cover-midnight-starlight': {
    badge: 'Bìa Thiệp Dạ Tiệc Đêm Sao',
    defaultBtn: 'Mở thiệp',
    hint: 'Chạm nút Mở thiệp hoặc vuốt nhẹ lên trên để mở thiệp dạ tiệc',
  },
  'cover-photo-polaroid': {
    badge: 'Bìa Thiệp Khung Ảnh Cưới Lãng Mạn',
    defaultBtn: 'Mở thiệp',
    hint: 'Chạm nút Mở thiệp hoặc vuốt nhẹ lên trên để mở thiệp cưới',
  },
  'cover-sakura-waterfall': {
    badge: 'Hoa Tỏa Ra • Thác Hoa Anh Đào',
    defaultBtn: 'Mở thác hoa',
    hint: 'Chạm nút Mở thác hoa hoặc vuốt nhẹ để hoa anh đào tuôn rơi mở thiệp',
  },
  'cover-butterfly-flora': {
    badge: 'Hoa Tỏa Ra • Cánh Bướm Hoa 3D',
    defaultBtn: 'Mở cánh hoa',
    hint: 'Chạm nút Mở cánh hoa hoặc vuốt nhẹ để đôi cánh bướm hoa vỗ mở 3D',
  },
  'cover-sunburst-gold': {
    badge: 'Hoa Tỏa Ra • Hào Quang Tia Nắng',
    defaultBtn: 'Mở ánh hoa',
    hint: 'Chạm nút Mở ánh hoa hoặc vuốt nhẹ để tia nắng và hoa bung tỏa',
  },
  'cover-spiral-ribbon': {
    badge: 'Hoa Tỏa Ra • Rèm Hoa Tách Trên Dưới',
    defaultBtn: 'Mở rèm hoa',
    hint: 'Chạm nút Mở rèm hoa hoặc vuốt nhẹ để hai dải hoa tách đôi mở thiệp',
  },
  'cinema-velvet-doors': {
    badge: 'Tráp Sơn Mài Nhung Đỏ & Ấn Song Hỷ',
    defaultBtn: 'Mở tráp hỷ',
    hint: 'Chạm ấn Song Hỷ hoặc vuốt nhẹ lên để mở nắp tráp nhung 3D',
  },
  'cinema-botanical-iris': {
    badge: 'Cuốn Thư Lụa Ngọc Lục Bảo',
    defaultBtn: 'Mở cuốn thư',
    hint: 'Chạm dấu đồng hoặc vuốt nhẹ để cuộn mở cuốn thư lục bảo',
  },
  'cinema-silk-ribbon-unveil': {
    badge: 'Thiệp Xếp 4 Cánh Hoa Phấn',
    defaultBtn: 'Mở cánh thiệp',
    hint: 'Chạm khuy ngọc trai hoặc vuốt nhẹ để 4 cánh hoa bung mở',
  },
  'cinema-wax-folio-letter': {
    badge: 'Sổ Thiệp Gập Đôi Bìa Lanh',
    defaultBtn: 'Mở sổ thiệp',
    hint: 'Chạm dấu sáp xanh hoặc vuốt ngang để tháo đai giấy can và mở sổ',
  },
  'cinema-editorial-magazine': {
    badge: 'Giấy Can Mờ & Nơ Lụa Champagne',
    defaultBtn: 'Chạm mở nơ lụa Champagne',
    hint: 'Chạm dấu sáp vàng hoặc vuốt nhẹ để tháo nơ lụa và mở giấy can mờ',
  },
  'cinema-paper-envelope': {
    badge: 'Phong Bì Giấy Mộc Dấu Sáp Đỏ',
    defaultBtn: 'Mở Thiệp',
    hint: 'Chạm nút Mở Thiệp hoặc dấu sáp đỏ để rút thiệp cưới ra',
  },
  'cinema-film-cassette': {
    badge: 'Túi Phim 35mm Xé Mép Răng Cưa',
    defaultBtn: 'Xé mở cuộn phim',
    hint: 'Kéo dải răng cưa sang phải hoặc chạm nút để rút dải ảnh phim 35mm',
  },
  'cinema-boarding-sleeve': {
    badge: 'Bìa Hộ Chiếu & Thẻ Boarding Pass',
    defaultBtn: 'Rút vé lên khoang',
    hint: 'Chạm bìa hộ chiếu hoặc vuốt ngang để lật bìa và rút Boarding Pass',
  },
  'cinema-vinyl-sleeve': {
    badge: 'Vỏ Album & Đĩa Than LP Tình Yêu',
    defaultBtn: 'Rút đĩa than phát nhạc',
    hint: 'Chạm vỏ album hoặc kéo đĩa than sang phải để mở nhạc & thiệp cưới',
  },
  'cinema-acrylic-locket': {
    badge: 'Hộp Pha Lê Kính Mờ & Khóa Trái Tim',
    defaultBtn: 'Mở hộp pha lê',
    hint: 'Chạm chốt trái tim hoặc vuốt lên để trượt tấm kính pha lê mở thiệp',
  },
  'cinema-atelier-window': {
    badge: 'Cửa Sổ Vòm Biệt Thự Đà Lạt',
    defaultBtn: 'Mở cửa sổ nắng',
    hint: 'Chạm tay nắm đồng hoặc vuốt ngang mở hai cánh cửa sổ vòm kính',
  },
  'cinema-fan-unfold': {
    badge: 'Cánh Vòm Ánh Kim Hoàng Hôn',
    defaultBtn: 'Mở cánh vòm ánh kim',
    hint: 'Chạm dấu vàng hoặc vuốt ngang để mở đôi cánh vòm lụa Champagne',
  },
  'cinema-starlight-seal': {
    badge: 'Thư Buộc Dây Cói & Dấu Sao Vàng',
    defaultBtn: 'Mở thư sao vàng',
    hint: 'Chạm ngôi sao vàng hoặc vuốt dọc để tháo dây mở hai vạt thư',
  },
  'cinema-cottage-door': {
    badge: 'Hộp Nhạc Cổ Tích Ren Kem Pop-Up',
    defaultBtn: 'Mở hộp nhạc cổ tích',
    hint: 'Chạm nơ hồng hoặc vuốt nhẹ để hộp nhạc pop-up bung cánh ren mở thiệp',
  },
  'cinema-swan-mirror': {
    badge: 'Gương Hoàng Gia Đôi Thiên Nga',
    defaultBtn: 'Chạm gương mở thiệp',
    hint: 'Chạm mặt gương hoặc vuốt nhẹ để tan sương lộ thiệp vườn hồng',
  },
  'cinema-rose-velvet-clasp': {
    badge: 'Đóa Hồng Nhung 8 Cánh Bung Nở 360°',
    defaultBtn: 'Chạm nở đóa hồng nhung',
    hint: 'Chạm tâm hoa hoặc vuốt nhẹ để 8 cánh hồng nhung bung nở 360°',
  },
  'cinema-bamboo-butterfly-scroll': {
    badge: 'Origami 4 Cánh Trúc & 3 Bướm Vàng',
    defaultBtn: 'Mở cánh Origami & thả bướm',
    hint: 'Chạm đàn bướm hoặc vuốt để 3 cánh bướm bay lên mở 4 vạt Origami',
  },
  'cinema-watercolor-stitched-pocket': {
    badge: 'Túi Giấy Mỹ Thuật Khâu Chỉ',
    defaultBtn: 'Rút thiệp màu nước',
    hint: 'Chạm dấu lá sương mai hoặc vuốt lên để rút thiệp khỏi túi giấy',
  },
  'cinema-tuscan-arch-shutters': {
    badge: 'Cánh Chớp Ban Công Vòm Đá Ý',
    defaultBtn: 'Mở cửa vòm đá',
    hint: 'Chạm chốt đồng hoặc vuốt ngang mở hai cánh chớp vòm Địa Trung Hải',
  },
  'cinema-sky-garden-arbor': {
    badge: 'Cổng Hoa Trắng & Mây Xanh Rẽ Lối',
    defaultBtn: 'Rẽ mây mở cổng hoa',
    hint: 'Chạm nụ hoa trắng hoặc vuốt nhẹ để màn mây rẽ lối qua cổng hoa',
  },
  'cinema-silk-chiffon-wax': {
    badge: 'Dải Lụa Hoa Bi & Dấu Sáp Hoàng Kim',
    defaultBtn: 'Tháo lụa mở thiệp',
    hint: 'Chạm dấu sáp đồng hoặc vuốt ngang tháo dải lụa mở bìa giấy cotton',
  },
  'cinema-flatlay-pearl-envelope': {
    badge: 'Phong Bì Sáp Ngọc Trai & Xe Cưới Cổ Điển',
    defaultBtn: 'Mở phong bì',
    hint: 'Chạm dấu sáp ngọc trai hoặc vuốt lên mở phong bì giấy cotton trắng',
  },
};

function computeInteractivePullProgress(
  architecture: Envelope3DArchitecture,
  dx: number,
  dy: number
): number {
  let raw = 0;
  switch (architecture) {
    case 'ticket-sleeve':
    case 'zipper-pouch-peel':
    case 'postage-airmail-tear':
      // Rip top perforated tear-strip OR unzip satin clutch / airmail strip left -> right
      raw = dx / 125;
      break;
    case 'slider-matchbox':
    case 'sliding-glass-shoji':
    case 'polaroid-fan-deal':
    case 'fullscreen-atelier-gates':
    case 'stained-glass-arch':
      // Slide tray / shoji glass doors / polaroid fan / full-screen gates / stained glass horizontally
      raw = Math.abs(dx) / 105;
      break;
    case 'crystal-prism':
    case 'ribbon-corset-lace':
      // Pull velvet drawer or corset lace downward
      raw = Math.max(dy, Math.abs(dx) * 0.75) / 100;
      break;
    case 'gift-box':
    case 'classic-envelope':
    case 'glass-bell-jar':
    case 'fullscreen-silk-veil':
    case 'perfume-bottle-cap':
    case 'jewelry-clamshell':
    case 'champagne-cork-pop':
    case 'music-box-crank':
    case 'bamboo-blind-roll':
    case 'mirror-compact-open':
    case 'cover-velvet-blossom':
    case 'cover-champagne-arch':
    case 'cover-emerald-garden':
    case 'cover-crimson-songhy':
    case 'cover-midnight-starlight':
    case 'cover-photo-polaroid':
    case 'cover-sakura-waterfall':
    case 'cover-butterfly-flora':
    case 'cover-sunburst-gold':
    case 'cover-spiral-ribbon':
    case 'cinema-wax-folio-letter':
    case 'cinema-editorial-magazine':
    case 'cinema-paper-envelope':
    case 'cinema-acrylic-locket':
    case 'cinema-starlight-seal':
    case 'cinema-bamboo-butterfly-scroll':
    case 'cinema-watercolor-stitched-pocket':
    case 'cinema-flatlay-pearl-envelope':
      // Lift ribbon lid / top flap / bell jar / acrylic glass pane / vertical letter flaps / scroll / pocket pull-up / flatlay envelope
      raw = Math.max(-dy, Math.abs(dy) * 0.85, Math.abs(dx) * 0.55) / 92;
      break;
    case 'book-folio':
    case 'vintage-locket':
    case 'pocket-watch-lid':
    case 'magnetic-book-clasp':
      // Turn hardcover / hinged locket / pocket watch / leather portfolio right -> left
      raw = Math.max(-dx, Math.abs(dx) * 0.65) / 100;
      break;
    case 'fan-accordion':
    case 'hourglass-flip':
    case 'fullscreen-horizon-split':
      // Unfold Z-Fold / flip gimbal / split full-screen horizon vertically
      raw = Math.max(Math.abs(dy), Math.abs(dx) * 0.55) / 96;
      break;
    case 'wax-ribbon-untie':
      // Pull satin bow downward or outward
      raw = Math.max(dy, Math.abs(dx) * 0.85) / 95;
      break;
    case 'royal-doors':
    case 'butterfly-wings':
    case 'holo-flip':
    case 'cinema-velvet-doors':
    case 'cinema-botanical-iris':
    case 'cinema-film-cassette':
    case 'cinema-boarding-sleeve':
    case 'cinema-vinyl-sleeve':
    case 'cinema-atelier-window':
    case 'cinema-fan-unfold':
    case 'cinema-cottage-door':
    case 'cinema-swan-mirror':
    case 'cinema-rose-velvet-clasp':
    case 'cinema-tuscan-arch-shutters':
    case 'cinema-sky-garden-arbor':
    case 'cinema-silk-chiffon-wax':
      // Part doors / tear right / slide vinyl / open window / unfold fan / cottage door / swan mirror / bespoke art covers
      raw = Math.max(Math.abs(dx), Math.abs(dy) * 0.6) / 102;
      break;
    case 'cinema-silk-ribbon-unveil':
      // Part top & bottom silk sheets vertically or untie sideways
      raw = Math.max(Math.abs(dy), Math.abs(dx) * 0.65) / 92;
      break;
    case 'velvet-curtain':
      // Part curtains sideways OR pull tassel cord downward
      raw = Math.max(Math.abs(dx), Math.max(0, dy)) / 100;
      break;
    case 'imperial-scroll':
    case 'trifold-gate':
    case 'lotus-bloom-3d':
    case 'vinyl-turntable':
    case 'camera-shutter':
    case 'origami-diamond':
    default:
      // Pull silk cord / untie bow / move tonearm / twist aperture / split diagonally in any direction
      raw = Math.hypot(dx, dy) / 95;
      break;
  }
  return Math.max(0, Math.min(1, raw));
}

export const Envelope3DStage: React.FC<Envelope3DStageProps> = ({
  isOpen,
  onStartOpen,
  onFinishingStart,
  onPeekChange,
  onOpen,
  groomName,
  brideName,
  groomAvatarUrl,
  brideAvatarUrl,
  coverPhoto,
  weddingDateDisplay,
  shortDate,
  weddingTimeDisplay = '17:00',
  themeId,
  coverLayout,
  envelopeStyle = 'auto',
  bespokeVariant = null,
  isVip = false,
  isBirthday = false,
  birthdayAge,
  contained = false,
  guestName,
  normalizedPasscode = '',
  pinInput,
  pinError,
  onPinChange,
  onValidatePin,
  oceanRouteLabel,
  customCardContent,
  customSubtitle,
}) => {
  const [phase, setPhase] = useState<'sealed' | 'unsealing' | 'lifting' | 'finishing'>('sealed');
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 4, ry: 0 });
  const [dragProgress, setDragProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragDelta, setDragDelta] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [nudgeCount, setNudgeCount] = useState(0);
  const [showDragHintToast, setShowDragHintToast] = useState(false);
  const timersRef = useRef<number[]>([]);
  const nudgeTimerRef = useRef<number | null>(null);
  const openingTriggeredRef = useRef(false);
  const dragRafRef = useRef<number | null>(null);
  const tiltRafRef = useRef<number | null>(null);
  const pendingDragRef = useRef<{ progress: number; dx: number; dy: number } | null>(null);
  const pendingTiltRef = useRef<{ rx: number; ry: number } | null>(null);
  const dragPointerRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    captured: boolean;
    maxDist: number;
    lastProgress: number;
  } | null>(null);

  const templateSignature = resolveTemplateEnvelopeSignature(coverLayout);
  const architecture = resolveEnvelope3DArchitecture(
    themeId,
    isBirthday,
    bespokeVariant,
    envelopeStyle,
    coverLayout
  );
  const isFullScreenStyle = FULLSCREEN_ENVELOPE_ARCHITECTURES.has(architecture);
  const isEditorialCoverStyle = EDITORIAL_COVER_ARCHITECTURES.has(architecture);
  const isCinemaLuxuryStyle = CINEMA_LUXURY_ARCHITECTURES.has(architecture);
  const isFullOverlayStyle =
    isFullScreenStyle || isEditorialCoverStyle || isCinemaLuxuryStyle;
  const styleMeta = STYLE_LABELS[architecture];
  const cameraEntry = templateSignature?.cameraEntry || 'hero-zoom-forward';
  const particleTheme = templateSignature?.particleTheme || 'gold-sparks';

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (nudgeTimerRef.current !== null) {
      window.clearTimeout(nudgeTimerRef.current);
      nudgeTimerRef.current = null;
    }
    if (dragRafRef.current !== null) {
      window.cancelAnimationFrame(dragRafRef.current);
      dragRafRef.current = null;
    }
    if (tiltRafRef.current !== null) {
      window.cancelAnimationFrame(tiltRafRef.current);
      tiltRafRef.current = null;
    }
  };

  const triggerGestureNudge = () => {
    if (phase !== 'sealed') return;
    setNudgeCount((c) => c + 1);
    setShowDragHintToast(true);
    if (nudgeTimerRef.current !== null) {
      window.clearTimeout(nudgeTimerRef.current);
    }
    nudgeTimerRef.current = window.setTimeout(() => {
      setShowDragHintToast(false);
      nudgeTimerRef.current = null;
    }, 2200);
  };

  const [viewportSize, setViewportSize] = useState<{ w: number; h: number }>(() =>
    typeof window !== 'undefined'
      ? { w: window.innerWidth, h: window.innerHeight }
      : { w: 1024, h: 800 }
  );
  const stageOverlayRef = useRef<HTMLDivElement | null>(null);
  const [containedViewportHeight, setContainedViewportHeight] = useState<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onResize = () => {
      setViewportSize({ w: window.innerWidth, h: window.innerHeight });
    };
    onResize();
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // When rendered in contained Studio preview mode inside a tall scrollable WeddingCardView,
  // pin the envelope stage to the visible scrollport height (sticky top-0) instead of centering
  // halfway down the 4000px+ full card height.
  useLayoutEffect(() => {
    if (!contained || isOpen) {
      setContainedViewportHeight(null);
      return;
    }
    const overlayEl = stageOverlayRef.current;
    if (!overlayEl || typeof window === 'undefined') return;

    let scrollParent: HTMLElement | null = overlayEl.parentElement;
    while (
      scrollParent &&
      scrollParent !== document.body &&
      scrollParent !== document.documentElement
    ) {
      const oy = window.getComputedStyle(scrollParent).overflowY;
      if ((oy === 'auto' || oy === 'scroll' || oy === 'overlay') && scrollParent.clientHeight > 0) {
        break;
      }
      scrollParent = scrollParent.parentElement;
    }

    const target =
      scrollParent &&
      scrollParent !== document.body &&
      scrollParent !== document.documentElement
        ? scrollParent
        : overlayEl.parentElement;

    const measure = () => {
      if (!target) return;
      const h = Math.round(target.clientHeight);
      if (h > 120) {
        setContainedViewportHeight(h);
      }
    };

    measure();
    const ro = typeof ResizeObserver !== 'undefined' && target ? new ResizeObserver(measure) : null;
    if (ro && target) ro.observe(target);
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [contained, isOpen, architecture, themeId]);

  const isCompactViewport = contained || viewportSize.w < 540;
  const closedStageScale = contained
    ? containedViewportHeight
      ? Math.max(0.76, Math.min(0.92, (containedViewportHeight - 170) / 420))
      : 0.9
    : Math.max(
        0.74,
        Math.min(1, (viewportSize.w - 28) / 375, (viewportSize.h - 215) / 375)
      );
  const openStageScale = (() => {
    if (architecture === 'book-folio') {
      // Book-folio handles its own 2-page spread centering + scaling cleanly below
      return closedStageScale;
    }
    if (
      architecture === 'royal-doors' ||
      architecture === 'trifold-gate' ||
      architecture === 'butterfly-wings' ||
      architecture === 'slider-matchbox' ||
      architecture === 'origami-diamond' ||
      architecture === 'gift-box' ||
      architecture === 'fan-accordion' ||
      architecture === 'wax-ribbon-untie' ||
      architecture === 'lotus-bloom-3d' ||
      architecture === 'vintage-locket' ||
      architecture === 'polaroid-fan-deal' ||
      architecture === 'origami-crane-unfold' ||
      architecture === 'pocket-watch-lid' ||
      architecture === 'stained-glass-arch' ||
      architecture === 'magnetic-book-clasp'
    ) {
      return Math.min(closedStageScale, isCompactViewport ? 0.68 : 0.86);
    }
    return Math.min(closedStageScale, isCompactViewport ? 0.84 : 0.96);
  })();

  useEffect(() => {
    if (!isOpen) {
      clearTimers();
      openingTriggeredRef.current = false;
      dragPointerRef.current = null;
      setDragProgress(0);
      setIsDragging(false);
      onPeekChange?.(false);
      setDragDelta({ x: 0, y: 0 });
      setShowDragHintToast(false);
      setPhase('sealed');
    }
    return () => clearTimers();
  }, [isOpen]);

  const palette = getEnvelopePalette(themeId, isBirthday, coverLayout);
  const initials = isBirthday
    ? groomName.trim().charAt(0).toUpperCase() || 'H'
    : `${groomName.trim().charAt(0).toUpperCase() || 'N'} & ${brideName.trim().charAt(0).toUpperCase() || 'A'}`;
  const isCrimson = themeId === 'royal-crimson';
  const isOcean = themeId === 'ocean-azure';
  const isY2k = themeId === 'genz-y2k-pop';
  const isMidnight = themeId === 'midnight-velvet';
  const isNoir = themeId === 'monochrome-noir';
  const prefersReducedMotion = useReducedMotion();

  const triggerOpenSequence = () => {
    if (phase !== 'sealed' || openingTriggeredRef.current) return;
    if (!onValidatePin()) {
      dragPointerRef.current = null;
      setIsDragging(false);
      setDragProgress(0);
      setDragDelta({ x: 0, y: 0 });
      return;
    }

    openingTriggeredRef.current = true;
    dragPointerRef.current = null;
    if (dragRafRef.current !== null) {
      window.cancelAnimationFrame(dragRafRef.current);
      dragRafRef.current = null;
    }
    setIsDragging(false);
    // Keep dragProgress at 1 (never snap back to 0!) so the opening animation continues forward seamlessly
    setDragProgress(1);

    // Trigger audio unlock + playback synchronously inside the user's onClick / onTouchEnd / pointer gesture (iOS Safari compliant!)
    onStartOpen?.();
    // Subtle tactile haptic feedback on supported mobile devices when breaking the wax seal
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(14);
      }
    } catch {
      // Ignore haptic errors on unsupported browsers
    }
    setTilt({ rx: 0, ry: 0 });

    // Respect prefers-reduced-motion: skip multi-second 3D opening sequence and cross-fade cleanly in ~200ms
    if (prefersReducedMotion) {
      setPhase('finishing');
      onFinishingStart?.();
      const tDone = window.setTimeout(() => {
        onOpen();
      }, 210);
      timersRef.current = [tDone];
      return;
    }

    setPhase('unsealing');

    // Tactile 3-beat physical stationery rituals glide open smoothly, then seamlessly zoom from envelope photo into full wedding card!
    const beginZoomHandoff = () => {
      setPhase('finishing');
      onFinishingStart?.();
    };

    if (isCinemaLuxuryStyle) {
      const finDelay = architecture === 'cinema-editorial-magazine' ? 2100 : 3150;
      const doneDelay = architecture === 'cinema-editorial-magazine' ? 2950 : 4650;
      const tFin = window.setTimeout(beginZoomHandoff, finDelay);
      const tDone = window.setTimeout(() => {
        onOpen();
      }, doneDelay);
      timersRef.current = [tFin, tDone];
      return;
    }

    if (isEditorialCoverStyle) {
      const tFin = window.setTimeout(beginZoomHandoff, 2950);
      const tDone = window.setTimeout(() => {
        onOpen();
      }, 4450);
      timersRef.current = [tFin, tDone];
      return;
    }

    if (isFullScreenStyle) {
      const tFin = window.setTimeout(beginZoomHandoff, 2950);
      const tDone = window.setTimeout(() => {
        onOpen();
      }, 4450);
      timersRef.current = [tFin, tDone];
      return;
    }

    const liftDelay =
      architecture === 'classic-envelope'
        ? 1450
        : architecture === 'ticket-sleeve' || architecture === 'postage-airmail-tear'
          ? 1380
          : architecture === 'vinyl-turntable'
            ? 1420
            : architecture === 'book-folio' || architecture === 'magnetic-book-clasp'
              ? 1360
              : 1320;

    const holdAfterLift =
      architecture === 'vinyl-turntable' || architecture === 'book-folio' || architecture === 'trifold-gate'
        ? 1920
        : 1800;

    const t1 = window.setTimeout(() => {
      setPhase('lifting');
    }, liftDelay);

    const t2 = window.setTimeout(beginZoomHandoff, liftDelay + holdAfterLift);

    const t3 = window.setTimeout(() => {
      onOpen();
    }, liftDelay + holdAfterLift + 1480);

    timersRef.current = [t1, t2, t3];
  };

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (phase !== 'sealed' || isDragging || isFullScreenStyle || isCompactViewport) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    pendingTiltRef.current = {
      rx: Math.max(-8, Math.min(10, 4 - ny * 6)),
      ry: Math.max(-10, Math.min(10, nx * 8)),
    };
    if (tiltRafRef.current === null) {
      tiltRafRef.current = window.requestAnimationFrame(() => {
        tiltRafRef.current = null;
        if (pendingTiltRef.current) {
          setTilt(pendingTiltRef.current);
        }
      });
    }
  };

  const handleStageMouseLeave = () => {
    if (phase !== 'sealed' || isFullScreenStyle) return;
    pendingTiltRef.current = null;
    if (tiltRafRef.current !== null) {
      window.cancelAnimationFrame(tiltRafRef.current);
      tiltRafRef.current = null;
    }
    setTilt({ rx: 4, ry: 0 });
  };

  // Unified rAF-throttled 60fps interactive drag / tear / pull / swipe engine for ALL 40 opening styles
  const handleEnvelopePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'sealed' || openingTriggeredRef.current) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragPointerRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      captured: false,
      maxDist: 0,
      lastProgress: 0,
    };
  };

  const handleEnvelopePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragPointerRef.current;
    if (!st || st.pointerId !== e.pointerId || phase !== 'sealed' || openingTriggeredRef.current) {
      return;
    }

    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;
    const dist = Math.hypot(dx, dy);
    if (dist > st.maxDist) st.maxDist = dist;

    if (!st.captured && dist > 6) {
      st.captured = true;
      setIsDragging(true);
      if (!normalizedPasscode) {
        onPeekChange?.(true);
      }
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore pointer capture errors on older browsers
      }
    }

    if (!st.captured) return;

    const nextProgress = computeInteractivePullProgress(architecture, dx, dy);
    st.lastProgress = nextProgress;

    // Auto-complete opening smoothly once the user drags past 56% (full-screen) or 60% (3D)
    const threshold = isFullScreenStyle ? 0.56 : 0.6;
    if (nextProgress >= threshold) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors
      }
      triggerOpenSequence();
      return;
    }

    pendingDragRef.current = { progress: nextProgress, dx, dy };
    if (dragRafRef.current === null) {
      dragRafRef.current = window.requestAnimationFrame(() => {
        dragRafRef.current = null;
        const next = pendingDragRef.current;
        if (!next || openingTriggeredRef.current) return;
        setDragProgress(next.progress);
        setDragDelta({ x: next.dx, y: next.dy });
      });
    }
  };

  const finishEnvelopePointer = (
    e: React.PointerEvent<HTMLDivElement>,
    cancelled: boolean
  ) => {
    const st = dragPointerRef.current;
    if (st && st.captured) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors
      }
    }

    // Re-invoke audio unlock synchronously on pointerup if opening was already triggered mid-drag (iOS Safari)
    if (openingTriggeredRef.current && !cancelled) {
      onStartOpen?.();
    }

    if (!st || st.pointerId !== e.pointerId) return;
    dragPointerRef.current = null;

    if (phase !== 'sealed' || openingTriggeredRef.current) {
      setIsDragging(false);
      return;
    }

    if (!cancelled && st.lastProgress >= (isFullScreenStyle ? 0.24 : 0.34)) {
      // Genuine drag/tear/pull gesture reached threshold -> open smoothly!
      triggerOpenSequence();
      return;
    }

    // Snap back gently and show tactile drag hint if user only tapped or released too early
    setIsDragging(false);
    onPeekChange?.(false);
    setDragProgress(0);
    setDragDelta({ x: 0, y: 0 });
    if (!cancelled) {
      triggerGestureNudge();
    }
  };

  const isStarted = phase !== 'sealed';
  const isLifting = phase === 'lifting' || phase === 'finishing';
  const isFinishing = phase === 'finishing';
  const p = isStarted ? 0 : Math.max(0, Math.min(1, dragProgress));
  const dragTrans = { duration: 0.04, ease: 'linear' as const };

  // Reusable Museum-Grade Embossed Inner Invitation Card Artwork
  const renderInnerInvitationFace = (compact = false) => {
    if (customCardContent) {
      return <div className="relative z-10 flex w-full flex-col items-center">{customCardContent}</div>;
    }

    return (
      <div className="relative z-10 flex w-full flex-col items-center px-1 text-center">
        {/* Delicate Gold Filigree Corner Brackets */}
        <span
          style={{ borderColor: palette.cardBorder }}
          className="pointer-events-none absolute -left-1 -top-1 h-3.5 w-3.5 border-l-2 border-t-2 opacity-65"
        />
        <span
          style={{ borderColor: palette.cardBorder }}
          className="pointer-events-none absolute -right-1 -top-1 h-3.5 w-3.5 border-r-2 border-t-2 opacity-65"
        />
        <span
          style={{ borderColor: palette.cardBorder }}
          className="pointer-events-none absolute -bottom-1 -left-1 h-3.5 w-3.5 border-b-2 border-l-2 opacity-65"
        />
        <span
          style={{ borderColor: palette.cardBorder }}
          className="pointer-events-none absolute -bottom-1 -right-1 h-3.5 w-3.5 border-b-2 border-r-2 opacity-65"
        />

        <div className="flex items-center justify-center gap-2">
          <span style={{ backgroundColor: palette.trimColor }} className="h-px w-5 opacity-60" />
          <p
            style={{ color: palette.cardMuted }}
            className="text-[8.5px] font-bold uppercase tracking-[0.28em]"
          >
            {isBirthday
              ? birthdayAge || 'Happy Birthday'
              : isOcean && oceanRouteLabel
                ? oceanRouteLabel
                : isCrimson
                  ? 'Lễ Thành Hôn'
                  : 'Save The Date'}
          </p>
          <span style={{ backgroundColor: palette.trimColor }} className="h-px w-5 opacity-60" />
        </div>

        <div className="mt-2.5 flex items-center justify-center">
          {groomAvatarUrl && brideAvatarUrl && !isBirthday ? (
            <div className="relative flex items-center -space-x-3">
              <img
                src={groomAvatarUrl}
                alt={groomName}
                style={{ borderColor: palette.cardBorder }}
                className={`${
                  compact ? 'h-12 w-12' : 'h-14 w-14 sm:h-16 sm:w-16'
                } rounded-full border-2 object-cover shadow-md ring-2 ring-white/40`}
              />
              <span
                style={{ backgroundColor: palette.trimColor }}
                className="relative z-10 flex h-5 w-5 items-center justify-center rounded-full text-[9px] text-white shadow"
              >
                ♥
              </span>
              <img
                src={brideAvatarUrl}
                alt={brideName}
                style={{ borderColor: palette.cardBorder }}
                className={`${
                  compact ? 'h-12 w-12' : 'h-14 w-14 sm:h-16 sm:w-16'
                } rounded-full border-2 object-cover shadow-md ring-2 ring-white/40`}
              />
            </div>
          ) : (
            <div
              style={{ borderColor: palette.cardBorder }}
              className={`${
                compact ? 'h-14 w-22' : 'h-16 w-24 sm:h-20 sm:w-28'
              } overflow-hidden rounded-xl border-2 p-0.5 shadow-md`}
            >
              <img
                src={coverPhoto}
                alt={`${groomName} ${brideName}`}
                className="h-full w-full rounded-[9px] object-cover"
              />
            </div>
          )}
        </div>

        <h3
          className={`mt-2.5 font-serif font-bold leading-tight ${
            compact ? 'text-base sm:text-lg' : 'text-lg sm:text-2xl'
          }`}
        >
          {isBirthday ? (
            groomName
          ) : (
            <SmartCoupleNames
              left={groomName}
              sep={
                <span style={{ color: palette.trimColor }} className="italic">
                  &amp;
                </span>
              }
              sepText="&"
              right={brideName}
            />
          )}
        </h3>

        <p
          style={{ color: palette.cardMuted, borderColor: palette.cardBorder }}
          className="mt-1.5 inline-block rounded-full border px-3 py-0.5 text-[10px] font-semibold tracking-wider opacity-90"
        >
          {shortDate || weddingDateDisplay} • {weddingTimeDisplay}
        </p>
      </div>
    );
  };

  const renderSparkleBurst = () => {
    if (!isStarted) return null;
    const particleColors: Record<string, string[]> = {
      'gold-sparks': ['#FDE68A', '#F5C451', '#FFF8DC', '#D4AF37'],
      'rose-petals': ['#FB7185', '#E11D48', '#FDA4AF', '#FFF1F2'],
      'sakura-blossoms': ['#F9A8D4', '#F472B6', '#FCE7F3', '#FBCFE8'],
      'starlight-prism': ['#67E8F9', '#C084FC', '#FDE047', '#FFFFFF'],
      'confetti-ribbon': ['#F43F5E', '#38BDF8', '#FACC15', '#34D399', '#A855F7'],
      'emerald-leaves': ['#6EE7B7', '#10B981', '#D1FAE5', '#C5A059'],
    };
    const colors = particleColors[particleTheme] || particleColors['gold-sparks'];
    const isPetal = particleTheme === 'rose-petals' || particleTheme === 'sakura-blossoms' || particleTheme === 'emerald-leaves';
    const angles = isCompactViewport
      ? SPARKLE_ANGLES
      : SPARKLE_ANGLES.concat([22, 68, 112, 158, 202, 248, 292, 338]);
    return angles.map((deg, idx) => {
      const rad = (deg * Math.PI) / 180;
      const dist = idx < 8 ? 115 : 165;
      const tx = Math.cos(rad) * dist;
      const ty = Math.sin(rad) * dist;
      const col = colors[idx % colors.length];
      return (
        <motion.span
          key={deg}
          initial={{ x: 0, y: 0, scale: 0.3, opacity: 1, rotateZ: 0 }}
          animate={{
            x: tx,
            y: ty,
            scale: [0.6, 1.3, 0.2],
            opacity: [1, 0.9, 0],
            rotateZ: deg + 120,
          }}
          transition={{ duration: 1.45, delay: (idx % 4) * 0.055, ease: [0.22, 0.82, 0.32, 1] }}
          style={{
            willChange: 'transform, opacity',
            backgroundColor: col,
            borderRadius: isPetal ? '70% 10% 70% 10%' : particleTheme === 'confetti-ribbon' ? '2px' : '9999px',
          }}
          className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 ${
            isPetal ? 'h-3 w-2.5' : particleTheme === 'confetti-ribbon' ? 'h-2 w-3.5' : 'h-2.5 w-2.5'
          }`}
        />
      );
    });
  };

  const renderWaxEmblem = () => {
    if (isBirthday) return <Cake className="h-6 w-6 drop-shadow-sm" />;
    if (isCrimson) return <span className="font-serif text-2xl font-bold leading-none">囍</span>;
    if (isOcean) return <Plane className="h-5 w-5 drop-shadow-sm" />;
    if (isY2k) return <Disc3 className="h-6 w-6 animate-spin-slow drop-shadow-sm" />;
    if (architecture === 'book-folio') return <BookOpen className="h-5 w-5 drop-shadow-sm" />;
    if (architecture === 'gift-box') return <Gift className="h-5 w-5 drop-shadow-sm" />;
    if (architecture === 'ticket-sleeve') return <Scissors className="h-5 w-5 drop-shadow-sm" />;
    if (architecture === 'imperial-scroll') return <ScrollText className="h-5 w-5 drop-shadow-sm" />;
    if (architecture === 'vinyl-turntable') return <Music className="h-5 w-5 drop-shadow-sm" />;
    if (architecture === 'crystal-prism') return <Gem className="h-5 w-5 drop-shadow-sm" />;
    return <Heart className="h-6 w-6 fill-current drop-shadow-sm" />;
  };

  return (
    <AnimatePresence initial={false}>
      {!isOpen && (
        <motion.div
          ref={stageOverlayRef}
          key={`envelope-3d-${architecture}-${themeId}`}
          initial={{ opacity: 1 }}
          animate={
            isFinishing
              ? { opacity: 0 }
              : { opacity: 1 }
          }
          exit={{
            opacity: 0,
            transition: { duration: isFinishing ? 0.01 : 0.35, ease: [0.22, 1, 0.36, 1] },
          }}
          transition={
            isFinishing
              ? {
                  opacity: {
                    duration: prefersReducedMotion ? 0.2 : 1.35,
                    ease: [0.22, 1, 0.36, 1],
                  },
                }
              : { duration: 0 }
          }
          onMouseMove={contained ? undefined : handleStageMouseMove}
          onMouseLeave={contained ? undefined : handleStageMouseLeave}
          style={{
            background: isFullOverlayStyle ? 'transparent' : palette.backdrop,
            willChange: 'opacity',
            pointerEvents: isFinishing ? 'none' : 'auto',
          }}
          className={
            contained
              ? 'absolute inset-0 z-40'
              : `fixed inset-0 z-50 h-[100dvh] overflow-x-hidden pb-[env(safe-area-inset-bottom)] sm:h-auto ${
                  isFullOverlayStyle ? 'overflow-x-clip' : 'overflow-y-auto'
                }`
          }
        >
          {isCinemaLuxuryStyle ? (
            <div
              style={
                contained
                  ? { height: containedViewportHeight ? `${containedViewportHeight}px` : '100%' }
                  : undefined
              }
              className={
                contained
                  ? 'sticky top-0 left-0 right-0 w-full overflow-x-clip'
                  : 'relative h-full w-full overflow-x-clip'
              }
            >
              <PhysicalEnvelopeRealismLayer
                phase={phase}
                contained={contained}
                dragProgress={dragProgress}
                isDragging={isDragging}
                darkBackdrop={
                  architecture === 'cinema-velvet-doors' ||
                  architecture === 'cinema-botanical-iris' ||
                  architecture === 'cinema-silk-ribbon-unveil' ||
                  architecture === 'cinema-vinyl-sleeve' ||
                  architecture === 'cinema-film-cassette' ||
                  architecture === 'cinema-rose-velvet-clasp'
                }
              >
                <CinemaLuxuryOpeningStage
                  architecture={architecture}
                  phase={phase}
                  contained={contained}
                  groomName={groomName}
                  brideName={brideName}
                  coverPhoto={coverPhoto}
                  weddingDateDisplay={weddingDateDisplay}
                  shortDate={shortDate}
                  initials={initials}
                  isBirthday={isBirthday}
                  guestName={guestName}
                  dragProgress={dragProgress}
                  isDragging={isDragging}
                  normalizedPasscode={normalizedPasscode}
                  pinInput={pinInput}
                  pinError={pinError}
                  onPinChange={onPinChange}
                  onDirectOpen={triggerOpenSequence}
                  onPointerDown={handleEnvelopePointerDown}
                  onPointerMove={handleEnvelopePointerMove}
                  onPointerUp={(e) => finishEnvelopePointer(e, false)}
                  onPointerCancel={(e) => finishEnvelopePointer(e, true)}
                />
              </PhysicalEnvelopeRealismLayer>
            </div>
          ) : isEditorialCoverStyle ? (
            <div
              style={
                contained
                  ? { height: containedViewportHeight ? `${containedViewportHeight}px` : '100%' }
                  : undefined
              }
              className={
                contained
                  ? 'sticky top-0 left-0 right-0 w-full overflow-x-clip'
                  : 'relative h-full w-full overflow-x-clip'
              }
            >
              <PhysicalEnvelopeRealismLayer
                phase={phase}
                contained={contained}
                dragProgress={dragProgress}
                isDragging={isDragging}
              >
                <EditorialCoverOpeningStage
                  architecture={architecture}
                  phase={phase}
                  contained={contained}
                  groomName={groomName}
                  brideName={brideName}
                  coverPhoto={coverPhoto}
                  weddingDateDisplay={weddingDateDisplay}
                  shortDate={shortDate}
                  initials={initials}
                  isBirthday={isBirthday}
                  guestName={guestName}
                  dragProgress={dragProgress}
                  isDragging={isDragging}
                  normalizedPasscode={normalizedPasscode}
                  pinInput={pinInput}
                  pinError={pinError}
                  onPinChange={onPinChange}
                  onDirectOpen={triggerOpenSequence}
                  onPointerDown={handleEnvelopePointerDown}
                  onPointerMove={handleEnvelopePointerMove}
                  onPointerUp={(e) => finishEnvelopePointer(e, false)}
                  onPointerCancel={(e) => finishEnvelopePointer(e, true)}
                />
              </PhysicalEnvelopeRealismLayer>
            </div>
          ) : isFullScreenStyle ? (
            <div
              style={
                contained
                  ? { height: containedViewportHeight ? `${containedViewportHeight}px` : '100%' }
                  : undefined
              }
              className={
                contained
                  ? 'sticky top-0 left-0 right-0 w-full overflow-x-clip'
                  : 'relative h-full w-full overflow-x-clip'
              }
            >
              <PhysicalEnvelopeRealismLayer
                phase={phase}
                contained={contained}
                dragProgress={dragProgress}
                isDragging={isDragging}
                enableTilt={false}
              >
                <FullScreenEnvelopeStage
                  architecture={architecture}
                  phase={phase}
                  palette={palette}
                  contained={contained}
                  groomName={groomName}
                  brideName={brideName}
                  coverPhoto={coverPhoto}
                  weddingDateDisplay={weddingDateDisplay}
                  shortDate={shortDate}
                  initials={initials}
                  isBirthday={isBirthday}
                  isVip={isVip}
                  guestName={guestName}
                  dragProgress={dragProgress}
                  isDragging={isDragging}
                  hint={styleMeta.hint}
                  defaultBtn={styleMeta.defaultBtn}
                  showDragHintToast={showDragHintToast}
                  nudgeCount={nudgeCount}
                  normalizedPasscode={normalizedPasscode}
                  pinInput={pinInput}
                  pinError={pinError}
                  onPinChange={onPinChange}
                  onTriggerNudge={triggerGestureNudge}
                  onPointerDown={handleEnvelopePointerDown}
                  onPointerMove={handleEnvelopePointerMove}
                  onPointerUp={(e) => finishEnvelopePointer(e, false)}
                  onPointerCancel={(e) => finishEnvelopePointer(e, true)}
                />
              </PhysicalEnvelopeRealismLayer>
            </div>
          ) : (
          <div
            data-physical-envelope="true"
            onMouseMove={contained ? handleStageMouseMove : undefined}
            onMouseLeave={contained ? handleStageMouseLeave : undefined}
            style={
              contained
                ? {
                    background: palette.backdrop,
                    height: containedViewportHeight ? `${containedViewportHeight}px` : '100%',
                  }
                : undefined
            }
            className={
              contained
                ? 'sticky top-0 left-0 right-0 flex w-full flex-col items-center justify-center overflow-x-hidden overflow-y-auto px-3 py-4 sm:px-4'
                : 'relative flex min-h-full w-full flex-col items-center justify-center overflow-x-hidden px-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(4rem,env(safe-area-inset-top))] sm:px-4 sm:py-6'
            }
          >
          {/* Physical Tabletop Paper Grain + Studio Sunlight Vignette + Unseal Warm Interior Bloom */}
          <div
            aria-hidden="true"
            className="physical-paper-grain-dark pointer-events-none absolute inset-0 z-[1] opacity-65"
          />
          <div
            aria-hidden="true"
            className="physical-studio-sunbeam pointer-events-none absolute inset-0 z-[2] opacity-80"
          />
          {(phase === 'unsealing' || phase === 'lifting') && (
            <div
              aria-hidden="true"
              style={{
                left: '50%',
                top: '48%',
                width: contained ? '300px' : '480px',
                height: contained ? '300px' : '480px',
                background:
                  'radial-gradient(circle, rgba(255, 248, 224, 0.52) 0%, rgba(240, 206, 138, 0.2) 38%, transparent 72%)',
                mixBlendMode: 'screen',
              }}
              className="physical-unseal-bloom pointer-events-none absolute z-[3] rounded-full"
            />
          )}
          {/* Soft Romantic Couple Photo Atmosphere Behind Envelope Stage (Zero expensive live blur filter!) */}
          {coverPhoto && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              <img
                src={coverPhoto}
                alt=""
                className="h-full w-full scale-105 object-cover opacity-18"
              />
              <div
                style={{ background: palette.backdrop }}
                className="absolute inset-0 opacity-86"
              />
            </div>
          )}

          {/* Pure-GPU Radial Ambient Bokeh (No blur-xl / blur-2xl filter cost!) */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {[
              { left: '16%', top: '20%', size: 190 },
              { left: '84%', top: '26%', size: 220 },
              { left: '22%', top: '76%', size: 200 },
              { left: '78%', top: '74%', size: 170 },
            ].map((orb, idx) => (
              <span
                key={idx}
                style={{
                  left: orb.left,
                  top: orb.top,
                  width: orb.size,
                  height: orb.size,
                  background: `radial-gradient(circle, ${palette.ambientGlow} 0%, transparent 70%)`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full opacity-28"
              />
            ))}
          </div>

          {/* Pure-GPU Ambient Spotlight */}
          <motion.div
            aria-hidden="true"
            animate={{
              scale: isLifting ? 1.45 : 1,
              opacity: isLifting ? 0.8 : 0.45,
            }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            style={{
              willChange: 'transform, opacity',
              background: `radial-gradient(circle, ${palette.ambientGlow} 0%, rgba(0,0,0,0) 68%)`,
            }}
            className="pointer-events-none absolute left-1/2 top-[44%] h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          />

          {/* Top Floating Editorial Header & Personalized Guest Invitation Card */}
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{
              opacity: isStarted ? 0 : 1,
              y: isStarted ? -24 : 0,
            }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 mb-3.5 flex w-full max-w-[440px] flex-col items-center text-center sm:mb-5"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.24em] text-[#F5DFA9]/95 shadow-[0_6px_20px_rgba(0,0,0,0.22)] backdrop-blur-md">
              {isBirthday ? (
                <Cake className="h-3 w-3 text-[#F5DFA9]" />
              ) : isOcean ? (
                <Plane className="h-3 w-3 text-[#7DD3FC]" />
              ) : isVip ? (
                <Crown className="h-3 w-3 text-[#F5DFA9]" />
              ) : (
                <Sparkles className="h-3 w-3 text-[#F5DFA9]" />
              )}
              <span>{customSubtitle || styleMeta.badge}</span>
            </div>

            {isVip && guestName && guestName.trim().length > 0 && (
              <div className="relative mt-3.5 w-full max-w-[388px] overflow-hidden rounded-[22px] border border-[#F5DFA9]/35 bg-gradient-to-b from-white/[0.13] via-white/[0.06] to-black/30 px-6 py-3.5 shadow-[0_18px_46px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.24)] backdrop-blur-xl">
                {/* Delicate champagne filigree corners */}
                <span className="pointer-events-none absolute left-2.5 top-2.5 h-3 w-3 border-l border-t border-[#F5DFA9]/60" />
                <span className="pointer-events-none absolute right-2.5 top-2.5 h-3 w-3 border-r border-t border-[#F5DFA9]/60" />
                <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-3 w-3 border-b border-l border-[#F5DFA9]/60" />
                <span className="pointer-events-none absolute bottom-2.5 right-2.5 h-3 w-3 border-b border-r border-[#F5DFA9]/60" />

                <div className="flex items-center justify-center gap-2.5">
                  <span className="h-px w-7 bg-gradient-to-r from-transparent to-[#F5DFA9]/75" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#F5DFA9]">
                    ✦ Trân Trọng Kính Mời ✦
                  </p>
                  <span className="h-px w-7 bg-gradient-to-l from-transparent to-[#F5DFA9]/75" />
                </div>

                <p className="mt-1.5 font-serif text-xl font-bold leading-snug tracking-tight text-balance text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.45)] sm:text-2xl">
                  {guestName.trim()}
                </p>

                <span className="mx-auto mt-2 block h-[1.5px] w-16 rounded-full bg-gradient-to-r from-transparent via-[#F5DFA9]/80 to-transparent" />
              </div>
            )}
          </motion.div>

          {/* ========================================================================
              3D STAGE — 16 DISTINCT PHYSICAL 3D ARCHITECTURES + UNIQUE CAMERA CHOREOGRAPHY
              ======================================================================== */}
          <motion.div
            initial={
              cameraEntry === 'orbital-sweep-left'
                ? { opacity: 0, x: -48, rotateY: -24, scale: 0.88 }
                : cameraEntry === 'orbital-sweep-right'
                  ? { opacity: 0, x: 48, rotateY: 24, scale: 0.88 }
                  : cameraEntry === 'dramatic-drop-bounce'
                    ? { opacity: 0, y: -64, rotateX: 28, scale: 0.86 }
                    : cameraEntry === 'dolly-tilt-up'
                      ? { opacity: 0, y: 58, rotateX: -22, scale: 0.88 }
                      : { opacity: 0, scale: 0.82, rotateX: 16 }
            }
            animate={
              isFinishing
                ? {
                    opacity: 0,
                    x: 0,
                    y: -8,
                    scale: openStageScale * 1.02,
                    rotateX: 0,
                    rotateY: 0,
                    rotateZ: 0,
                  }
                : {
                    opacity: 1,
                    x: 0,
                    y: 0,
                    scale: isStarted ? openStageScale : closedStageScale,
                    rotateX: 0,
                    rotateY: 0,
                    rotateZ: 0,
                  }
            }
            transition={{ duration: isFinishing ? 1.18 : 0.85, ease: [0.22, 1, 0.36, 1] }}
            onPointerDown={handleEnvelopePointerDown}
            onPointerMove={handleEnvelopePointerMove}
            onPointerUp={(e) => finishEnvelopePointer(e, false)}
            onPointerCancel={(e) => finishEnvelopePointer(e, true)}
            style={{ perspective: '1850px', transformStyle: 'preserve-3d' }}
            className={`relative z-20 flex w-full select-none ${
              phase === 'sealed'
                ? 'touch-none cursor-grab active:cursor-grabbing'
                : ''
            } ${
              contained ? 'max-w-[330px]' : 'max-w-[385px] sm:max-w-[430px]'
            } flex-col items-center`}
          >
            {/* 12 NEW GRAND 3D ARCHITECTURES (29..40) */}
            {GRAND_3D_ENVELOPE_ARCHITECTURES.has(architecture) && (
              <Envelope3DGrandStyles
                architecture={architecture}
                palette={palette}
                phase={phase}
                tilt={tilt}
                contained={contained}
                groomName={groomName}
                brideName={brideName}
                coverPhoto={coverPhoto}
                weddingDateDisplay={weddingDateDisplay}
                shortDate={shortDate}
                initials={initials}
                isBirthday={isBirthday}
                dragProgress={dragProgress}
                isDragging={isDragging}
                renderInnerInvitationFace={renderInnerInvitationFace}
                renderSparkleBurst={renderSparkleBurst}
                renderWaxEmblem={renderWaxEmblem}
              />
            )}

            {/* 8 NEW ATELIER 3D ARCHITECTURES (17..24) */}
            {ATELIER_NEW_ENVELOPE_ARCHITECTURES.has(architecture) && (
              <Envelope3DAtelierStyles
                architecture={architecture}
                palette={palette}
                phase={phase}
                tilt={tilt}
                contained={contained}
                groomName={groomName}
                brideName={brideName}
                shortDate={shortDate}
                weddingDateDisplay={weddingDateDisplay}
                initials={initials}
                isBirthday={isBirthday}
                coverPhoto={coverPhoto}
                dragProgress={p}
                isDragging={isDragging}
                renderInnerInvitationFace={renderInnerInvitationFace}
                renderSparkleBurst={renderSparkleBurst}
                renderWaxEmblem={renderWaxEmblem}
              />
            )}

            {/* 6 EXTRA 3D ARCHITECTURES (11..16) */}
            {(architecture === 'velvet-curtain' ||
              architecture === 'fan-accordion' ||
              architecture === 'butterfly-wings' ||
              architecture === 'camera-shutter' ||
              architecture === 'slider-matchbox' ||
              architecture === 'origami-diamond') && (
              <Envelope3DExtraStyles
                architecture={architecture}
                palette={palette}
                phase={phase}
                tilt={tilt}
                contained={contained}
                groomName={groomName}
                brideName={brideName}
                shortDate={shortDate}
                weddingDateDisplay={weddingDateDisplay}
                initials={initials}
                isBirthday={isBirthday}
                dragProgress={p}
                isDragging={isDragging}
                renderInnerInvitationFace={renderInnerInvitationFace}
                renderSparkleBurst={renderSparkleBurst}
                renderWaxEmblem={renderWaxEmblem}
              />
            )}
            {/* --------------------------------------------------------------------
                STYLE 1: ROYAL PALACE DOUBLE DOORS 3D (Truyền thống Đỏ Vàng / Cà phê)
                -------------------------------------------------------------------- */}
            {architecture === 'royal-doors' && (
              <motion.div
                initial={{ opacity: 0, y: 56, scale: 0.86, rotateX: 16 }}
                animate={{
                  opacity: isFinishing ? 0 : 1,
                  y: isFinishing ? 16 : 0,
                  scale: isFinishing ? 1.06 : 1,
                  rotateX: isStarted ? 4 : tilt.rx,
                  rotateY: isStarted ? 0 : tilt.ry,
                }}
                transition={{ duration: phase === 'sealed' ? 0.55 : 0.85, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformStyle: 'preserve-3d' }}
                className={`relative w-full ${contained ? 'h-[295px] max-w-[268px]' : 'h-[330px] max-w-[300px] sm:h-[360px] sm:max-w-[330px]'}`}
              >
                {/* Inner Chamber + Glowing Rising Wedding Invitation */}
                <motion.div
                  animate={{
                    scale: isFinishing ? 1.12 : isLifting ? 1.04 : 0.92,
                    z: isFinishing ? 42 : isLifting ? 22 : -8,
                  }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    background: palette.cardBg,
                    borderColor: palette.cardBorder,
                    color: palette.cardText,
                    boxShadow: isLifting
                      ? `0 28px 65px rgba(0,0,0,0.6), 0 0 48px ${palette.ambientGlow}`
                      : '0 16px 40px rgba(0,0,0,0.45)',
                  }}
                  className="absolute inset-2 z-10 flex flex-col items-center justify-center rounded-t-[140px] rounded-b-2xl border-2 px-5 py-6"
                >
                  <div
                    style={{ borderColor: palette.cardBorder }}
                    className="pointer-events-none absolute inset-2 rounded-t-[132px] rounded-b-xl border opacity-50"
                  />
                  {renderInnerInvitationFace()}
                </motion.div>

                {/* Outer Palace Arch Frame */}
                <div
                  style={{
                    borderColor: palette.trimColor,
                    transform: 'translateZ(-10px)',
                    background: palette.envBase,
                  }}
                  className="pointer-events-none absolute inset-0 z-0 rounded-t-[150px] rounded-b-[20px] border-2 shadow-[0_32px_70px_rgba(0,0,0,0.65)]"
                />

                {/* Center Threshold Light Seeping Through Palace Doors as Latch Opens */}
                <motion.div
                  animate={{
                    opacity: isStarted ? 0.95 : p * 0.78,
                    scaleX: isLifting ? 3.2 : 0.4 + p * 1.4,
                    z: 4,
                  }}
                  transition={isDragging ? dragTrans : { duration: 0.7 }}
                  style={{
                    background: `linear-gradient(180deg, transparent, ${palette.ambientGlow}, transparent)`,
                  }}
                  className="pointer-events-none absolute inset-y-4 left-1/2 z-20 w-4 -translate-x-1/2 blur-md"
                />

                {/* LEFT 3D SWINGING GATE DOOR */}
                <motion.div
                  initial={false}
                  animate={{ rotateY: isStarted ? -144 : -(p * 68), z: 8 }}
                  transition={
                    isDragging
                      ? dragTrans
                      : { duration: 1.02, delay: isStarted ? 0.22 : 0, ease: [0.22, 1, 0.36, 1] }
                  }
                  style={{
                    transformOrigin: 'left center',
                    transformStyle: 'preserve-3d',
                  }}
                  className="pointer-events-none absolute bottom-0 left-0 top-0 z-30 w-1/2"
                >
                  <div
                    style={{
                      background: palette.envLeftFlap,
                      borderColor: palette.trimColor,
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                    className="absolute inset-0 rounded-tl-[148px] rounded-bl-[18px] border-2 border-r"
                  >
                    <div
                      style={{ borderColor: palette.trimColor }}
                      className="absolute inset-2.5 rounded-tl-[138px] rounded-bl-xl border opacity-55"
                    />
                    {/* Gilded Cloud-Scroll Filigree Relief on Left Door */}
                    <svg
                      viewBox="0 0 80 120"
                      className="pointer-events-none absolute left-3 top-12 h-24 w-16 opacity-35"
                      fill="none"
                      stroke={palette.trimColor}
                      strokeWidth="1.2"
                    >
                      <path d="M12 20 C28 12, 48 16, 56 32 C42 36, 30 46, 36 62 C44 76, 62 74, 68 88" />
                      <circle cx="42" cy="40" r="3" fill={palette.trimColor} />
                    </svg>
                    {/* Left Brass Ring Knocker */}
                    <span
                      style={{ borderColor: palette.trimColor }}
                      className="absolute right-3 top-[52%] h-5 w-5 -translate-y-1/2 rounded-full border-2 opacity-80"
                    />
                    <div
                      style={{ color: palette.accentText }}
                      className="absolute bottom-6 left-3 right-2 text-center font-serif text-[10px] font-bold uppercase tracking-[0.2em] opacity-85"
                    >
                      {groomName}
                    </div>
                  </div>
                  {/* Inner gold lacquer back of left door */}
                  <div
                    style={{
                      background: palette.linerBg,
                      transform: 'rotateY(180deg)',
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                    className="absolute inset-0 rounded-tr-[148px] rounded-br-[18px] border border-[#FFF5D1]/40"
                  />
                </motion.div>

                {/* RIGHT 3D SWINGING GATE DOOR */}
                <motion.div
                  initial={false}
                  animate={{ rotateY: isStarted ? 144 : p * 68, z: 8 }}
                  transition={
                    isDragging
                      ? dragTrans
                      : { duration: 1.02, delay: isStarted ? 0.22 : 0, ease: [0.22, 1, 0.36, 1] }
                  }
                  style={{
                    transformOrigin: 'right center',
                    transformStyle: 'preserve-3d',
                  }}
                  className="pointer-events-none absolute bottom-0 right-0 top-0 z-30 w-1/2"
                >
                  <div
                    style={{
                      background: palette.envRightFlap,
                      borderColor: palette.trimColor,
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                    className="absolute inset-0 rounded-tr-[148px] rounded-br-[18px] border-2 border-l"
                  >
                    <div
                      style={{ borderColor: palette.trimColor }}
                      className="absolute inset-2.5 rounded-tr-[138px] rounded-br-xl border opacity-55"
                    />
                    {/* Right Brass Ring Knocker */}
                    <span
                      style={{ borderColor: palette.trimColor }}
                      className="absolute left-3 top-[52%] h-5 w-5 -translate-y-1/2 rounded-full border-2 opacity-80"
                    />
                    <div
                      style={{ color: palette.accentText }}
                      className="absolute bottom-6 left-2 right-3 text-center font-serif text-[10px] font-bold uppercase tracking-[0.2em] opacity-85"
                    >
                      {brideName}
                    </div>
                  </div>
                  {/* Inner gold lacquer back of right door */}
                  <div
                    style={{
                      background: palette.linerBg,
                      transform: 'rotateY(180deg)',
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                    className="absolute inset-0 rounded-tl-[148px] rounded-bl-[18px] border border-[#FFF5D1]/40"
                  />
                </motion.div>

                {/* TWO-PIECE GOLDEN PALACE LATCH BAR (Slides apart horizontally before doors swing!) */}
                <motion.div
                  animate={{
                    x: isStarted ? -56 : -(p * 42),
                    opacity: isStarted ? 0 : 1 - p * 0.45,
                    z: 12,
                  }}
                  transition={isDragging ? dragTrans : { duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    background: 'linear-gradient(90deg, #9A7228 0%, #F5DFA9 60%, #C59B3F 100%)',
                  }}
                  className="pointer-events-none absolute left-[18%] top-[52%] z-40 h-2.5 w-[32%] -translate-y-1/2 rounded-l-full shadow-md"
                />
                <motion.div
                  animate={{
                    x: isStarted ? 56 : p * 42,
                    opacity: isStarted ? 0 : 1 - p * 0.45,
                    z: 12,
                  }}
                  transition={isDragging ? dragTrans : { duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    background: 'linear-gradient(270deg, #9A7228 0%, #F5DFA9 60%, #C59B3F 100%)',
                  }}
                  className="pointer-events-none absolute right-[18%] top-[52%] z-40 h-2.5 w-[32%] -translate-y-1/2 rounded-r-full shadow-md"
                />

                {/* CENTER 3D GOLDEN LOCK MEDALLION */}
                <div
                  style={{ transform: 'translate(-50%, -50%) translateZ(16px)' }}
                  className="absolute left-1/2 top-[52%] z-50"
                >
                  {renderSparkleBurst()}
                  <motion.div
                    animate={
                      isStarted
                        ? { scale: 1.4, rotate: 24, opacity: 0 }
                        : { scale: [1, 1.07, 1], opacity: 1 }
                    }
                    transition={
                      isStarted
                        ? { duration: 0.35 }
                        : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                    }
                    whileHover={phase === 'sealed' ? { scale: 1.08 } : undefined}
                    style={{
                      background: palette.waxOuter,
                      color: palette.waxText,
                      boxShadow: `0 12px 30px rgba(0,0,0,0.55), 0 0 28px ${palette.waxGlow}`,
                    }}
                    aria-label="Vuốt ngang để mở cổng thiệp"
                    className="flex h-[74px] w-[74px] cursor-grab items-center justify-center rounded-full border-2 border-[#FFF1B8]/70 active:cursor-grabbing sm:h-[82px] sm:w-[82px]"
                  >
                    <span
                      style={{ background: palette.waxInner }}
                      className="flex h-[58px] w-[58px] items-center justify-center rounded-full border border-white/40 sm:h-[64px] sm:w-[64px]"
                    >
                      {renderWaxEmblem()}
                    </span>
                  </motion.div>
                </div>
              </motion.div>
            )}

            {/* --------------------------------------------------------------------
                STYLE 2: 3D HARDCOVER COUTURE BOOK FOLIO (Midnight Gala / Vogue Noir / Manga)
                -------------------------------------------------------------------- */}
            {architecture === 'book-folio' && (
              <motion.div
                initial={{ opacity: 0, y: 56, scale: 0.86, rotateY: -14 }}
                animate={{
                  opacity: isFinishing ? 0 : 1,
                  scale: isFinishing
                    ? isCompactViewport
                      ? 0.68
                      : 0.92
                    : isStarted
                      ? isCompactViewport
                        ? 0.56
                        : 0.78
                      : 1 - p * (isCompactViewport ? 0.36 : 0.18),
                  x: isStarted
                    ? isCompactViewport
                      ? 78
                      : 118
                    : p * (isCompactViewport ? 66 : 95),
                  rotateX: isStarted ? 3 : tilt.rx,
                  rotateY: isStarted ? -4 : tilt.ry - 6,
                }}
                transition={
                  isDragging
                    ? dragTrans
                    : { duration: phase === 'sealed' ? 0.55 : 0.9, ease: [0.16, 1, 0.3, 1] }
                }
                style={{ transformStyle: 'preserve-3d' }}
                className={`relative w-full ${contained ? 'h-[300px] max-w-[248px]' : 'h-[330px] max-w-[265px] sm:h-[375px] sm:max-w-[300px]'}`}
              >
                {/* 3D Book Spine (Left edge thickness with 5 raised leather binding ribs!) */}
                <div
                  style={{
                    background: palette.envBase,
                    borderColor: palette.trimColor,
                    transform: 'rotateY(-90deg) translateZ(10px)',
                    transformOrigin: 'left center',
                  }}
                  className="pointer-events-none absolute bottom-0 left-0 top-0 flex w-5 flex-col justify-evenly border-y border-l py-6 opacity-95"
                >
                  {[0, 1, 2, 3, 4].map((rib) => (
                    <span key={rib} style={{ backgroundColor: palette.trimColor }} className="h-0.5 w-full opacity-75" />
                  ))}
                </div>

                {/* Dangling Silk Bookmark Ribbon Peeking Under Book */}
                <motion.div
                  animate={{ y: isStarted ? -18 : 0, opacity: isFinishing ? 0 : 1, z: -4 }}
                  transition={{ duration: 0.6 }}
                  style={{
                    background: palette.linerBg,
                    clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)',
                  }}
                  className="pointer-events-none absolute -bottom-7 left-10 z-0 h-10 w-5 shadow-md"
                />

                {/* Right Page Stack Thickness */}
                <div
                  style={{
                    transform: 'translateZ(-8px) translateX(6px)',
                    background:
                      'repeating-linear-gradient(90deg, #FAF8F5 0px, #E6DDD3 2px, #FFFFFF 4px)',
                  }}
                  className="pointer-events-none absolute bottom-2 right-0 top-2 w-3 rounded-r-md shadow-lg"
                />

                {/* INSIDE RIGHT PAGE (Revealed when hardcover flips open!) */}
                <motion.div
                  animate={{
                    scale: isFinishing ? 1.08 : isLifting ? 1.03 : 0.98,
                    z: isFinishing ? 24 : -2,
                  }}
                  transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    background: palette.cardBg,
                    borderColor: palette.cardBorder,
                    color: palette.cardText,
                    boxShadow: isLifting
                      ? `0 28px 65px rgba(0,0,0,0.6), 0 0 42px ${palette.ambientGlow}, inset 0 1px 0 rgba(255,255,255,0.8)`
                      : '0 22px 50px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.72)',
                  }}
                  className={`absolute inset-0 z-10 flex flex-col items-center justify-center overflow-hidden border-2 px-5 py-6 ${
                    isNoir ? 'rounded-none' : 'rounded-r-2xl rounded-l-sm'
                  }`}
                >
                  {/* Realistic Book-Gutter Spine Shadow + Cotton Paper Micro-Grain */}
                  <div
                    aria-hidden="true"
                    style={{
                      background:
                        'linear-gradient(90deg, rgba(28,20,12,0.22) 0%, rgba(28,20,12,0.06) 8%, transparent 20%)',
                    }}
                    className="pointer-events-none absolute inset-y-0 left-0 w-10"
                  />
                  <div
                    aria-hidden="true"
                    className="physical-paper-grain pointer-events-none absolute inset-0 opacity-75"
                  />
                  <div
                    style={{ borderColor: palette.cardBorder }}
                    className={`pointer-events-none absolute inset-2.5 border opacity-45 ${
                      isNoir ? 'rounded-none' : 'rounded-r-xl rounded-l-xs'
                    }`}
                  />
                  {renderInnerInvitationFace()}
                </motion.div>

                {/* SECONDARY LAYER: TRANSLUCENT VELLUM TISSUE PAGE (Turns right after hardcover!) */}
                <motion.div
                  initial={false}
                  animate={{ rotateY: isStarted ? -160 : 0, z: 4 }}
                  transition={{ duration: 0.95, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    transformOrigin: 'left center',
                    transformStyle: 'preserve-3d',
                  }}
                  className="pointer-events-none absolute inset-0 z-20"
                >
                  <div
                    style={{
                      borderColor: palette.cardBorder,
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                    className={`absolute inset-0 flex flex-col items-center justify-center border bg-white/75 p-5 text-center backdrop-blur-[2px] ${
                      isNoir ? 'rounded-none' : 'rounded-r-2xl rounded-l-sm'
                    }`}
                  >
                    <p
                      style={{ color: palette.cardText }}
                      className="font-serif text-xs italic tracking-[0.22em] opacity-80"
                    >
                      Trân Trọng Kính Mời
                    </p>
                    <div
                      style={{ backgroundColor: palette.trimColor }}
                      className="my-2 h-px w-14 opacity-50"
                    />
                    <p
                      style={{ color: palette.cardMuted }}
                      className="font-serif text-lg italic"
                    >
                      {initials}
                    </p>
                  </div>
                  <div
                    style={{
                      transform: 'rotateY(180deg)',
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                    className={`absolute inset-0 border border-white/40 bg-white/55 ${
                      isNoir ? 'rounded-none' : 'rounded-l-2xl rounded-r-sm'
                    }`}
                  />
                </motion.div>

                {/* FRONT 3D HARDCOVER (Flips left to -168deg!) */}
                <motion.div
                  initial={false}
                  animate={{ rotateY: isStarted ? -168 : -(p * 95), z: 10 }}
                  transition={
                    isDragging
                      ? dragTrans
                      : { duration: 0.98, delay: isStarted ? 0.08 : 0, ease: [0.22, 1, 0.36, 1] }
                  }
                  style={{
                    transformOrigin: 'left center',
                    transformStyle: 'preserve-3d',
                  }}
                  className={`absolute inset-0 z-30 ${
                    phase === 'sealed' ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
                  }`}
                >
                  {/* Front Cover Face */}
                  <div
                    style={{
                      background: palette.envTopFlap,
                      borderColor: palette.trimColor,
                      color: palette.textOnEnv,
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      boxShadow:
                        '12px 24px 54px rgba(0,0,0,0.62), 0 4px 12px rgba(0,0,0,0.34), inset 0 1px 0 rgba(255,255,255,0.28), inset 14px 0 18px -12px rgba(0,0,0,0.32)',
                    }}
                    className={`absolute inset-0 flex flex-col items-center justify-between overflow-hidden border-2 p-6 text-center ${
                      isNoir ? 'rounded-none' : 'rounded-r-2xl rounded-l-sm'
                    }`}
                  >
                    {/* Tactile Hardcover Linen Cloth Micro-Grain + Pressed Spine Deboss */}
                    <div
                      aria-hidden="true"
                      className="physical-paper-grain-dark pointer-events-none absolute inset-0 opacity-70"
                    />
                    <div className="pointer-events-none absolute bottom-0 left-3 top-0 w-px bg-white/30" />
                    <div className="pointer-events-none absolute bottom-0 left-[13px] top-0 w-[2px] bg-black/22" />
                    <div
                      style={{ borderColor: palette.trimColor }}
                      className={`pointer-events-none absolute inset-3 border opacity-55 ${
                        isNoir ? 'rounded-none' : 'rounded-r-xl rounded-l-xs'
                      }`}
                    />

                    <div className="relative z-10 pt-2">
                      <p
                        style={{ color: palette.accentText }}
                        className="text-[9px] font-bold uppercase tracking-[0.3em]"
                      >
                        {isNoir ? 'THE WEDDING EDITION' : 'GALA INVITATION FOLIO'}
                      </p>
                      <div className="mx-auto mt-2 flex items-center justify-center gap-2">
                        <span style={{ backgroundColor: palette.trimColor }} className="h-px w-6 opacity-60" />
                        <Star style={{ color: palette.trimColor }} className="h-3 w-3 fill-current" />
                        <span style={{ backgroundColor: palette.trimColor }} className="h-px w-6 opacity-60" />
                      </div>
                    </div>

                    <div className="relative z-10 my-auto">
                      <p
                        style={{ color: palette.accentText }}
                        className="font-serif text-3xl font-bold tracking-widest sm:text-4xl"
                      >
                        {initials}
                      </p>
                      <h2 className="mt-3 font-serif text-xl font-semibold sm:text-2xl">
                        {groomName}
                        <span style={{ color: palette.trimColor }} className="mx-1.5 italic">
                          &amp;
                        </span>
                        {brideName}
                      </h2>
                      <p className="mt-1.5 text-[11px] tracking-[0.2em] opacity-75">
                        {shortDate || weddingDateDisplay}
                      </p>
                    </div>

                    <div className="relative z-10 pb-1">
                      <span
                        style={{ borderColor: palette.trimColor, color: palette.accentText }}
                        className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider"
                      >
                        <BookOpen className="h-3 w-3" /> ← Vuốt Lật Bìa Thiệp
                      </span>
                    </div>
                  </div>

                  {/* Inside Front Cover (Back Face revealed as cover opens left!) */}
                  <div
                    style={{
                      background: palette.linerBg,
                      backgroundImage: `radial-gradient(${palette.linerPatternColor} 1.4px, transparent 1.4px)`,
                      backgroundSize: '16px 16px',
                      transform: 'rotateY(180deg)',
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                    className={`absolute inset-0 flex items-center justify-center border border-white/25 p-6 ${
                      isNoir ? 'rounded-none' : 'rounded-l-2xl rounded-r-sm'
                    }`}
                  >
                    <p className="font-serif text-sm italic text-white/85">
                      “Trăm năm tình viên mãn”
                    </p>
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* --------------------------------------------------------------------
                STYLE 3: EXPLODING SURPRISE GIFT BOX (4 Walls Fold Flat Outward + Confetti Burst!)
                -------------------------------------------------------------------- */}
            {architecture === 'gift-box' && (
              <motion.div
                initial={{ opacity: 0, y: 56, scale: 0.85, rotateX: 18 }}
                animate={{
                  opacity: isFinishing ? 0 : 1,
                  y: isFinishing ? 24 : 0,
                  scale: isFinishing ? 1.05 : 1,
                  rotateX: isStarted ? 14 : tilt.rx + 4,
                  rotateY: isStarted ? 0 : tilt.ry,
                }}
                transition={{ duration: phase === 'sealed' ? 0.55 : 0.85, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformStyle: 'preserve-3d' }}
                className={`relative w-full ${
                  contained ? 'h-[246px] max-w-[295px]' : 'h-[278px] max-w-[335px] sm:h-[300px] sm:max-w-[365px]'
                }`}
              >
                {/* Celebratory Confetti Explosion on Open! */}
                {isStarted &&
                  [
                    { x: -135, y: -120, r: -45, c: '#F43F5E' },
                    { x: -92, y: -150, r: 35, c: '#FACC15' },
                    { x: -42, y: -165, r: -25, c: '#38BDF8' },
                    { x: 12, y: -170, r: 50, c: '#A855F7' },
                    { x: 68, y: -155, r: -40, c: '#34D399' },
                    { x: 118, y: -130, r: 65, c: '#FB923C' },
                    { x: -145, y: -50, r: 80, c: '#EC4899' },
                    { x: 145, y: -55, r: -75, c: '#FDE047' },
                  ].map((dot, idx) => (
                    <motion.span
                      key={idx}
                      initial={{ x: 0, y: 0, scale: 0.2, opacity: 1, rotate: 0 }}
                      animate={{ x: dot.x, y: dot.y, scale: 1.15, opacity: 0, rotate: dot.r }}
                      transition={{ duration: 0.9, delay: 0.16 + idx * 0.025, ease: [0.16, 1, 0.3, 1] }}
                      style={{ backgroundColor: dot.c }}
                      className="pointer-events-none absolute left-1/2 top-1/2 z-50 h-2.5 w-4 rounded-xs shadow-sm"
                    />
                  ))}

                {/* Box Interior Base Floor */}
                <div
                  style={{
                    background: palette.linerBg,
                    transform: 'translateZ(-8px)',
                  }}
                  className="absolute inset-x-3 bottom-0 top-14 z-10 rounded-[20px] shadow-[0_32px_68px_rgba(0,0,0,0.55)]"
                />

                {/* LEFT EXPLODING WALL (Drops outward left -102deg!) */}
                <motion.div
                  initial={false}
                  animate={{
                    rotateY: isLifting ? -105 : isStarted ? -35 : -(p * 28),
                    opacity: isFinishing ? 0 : 1,
                    z: 4,
                  }}
                  transition={
                    isDragging
                      ? dragTrans
                      : { duration: 0.78, delay: isStarted ? 0.16 : 0, ease: [0.22, 1, 0.36, 1] }
                  }
                  style={{
                    background: palette.envLeftFlap,
                    borderColor: palette.trimColor,
                    transformOrigin: 'left center',
                  }}
                  className="pointer-events-none absolute bottom-1 left-2 top-16 z-25 w-10 rounded-l-2xl border-2"
                />

                {/* RIGHT EXPLODING WALL (Drops outward right +105deg!) */}
                <motion.div
                  initial={false}
                  animate={{
                    rotateY: isLifting ? 105 : isStarted ? 35 : p * 28,
                    opacity: isFinishing ? 0 : 1,
                    z: 4,
                  }}
                  transition={
                    isDragging
                      ? dragTrans
                      : { duration: 0.78, delay: isStarted ? 0.16 : 0, ease: [0.22, 1, 0.36, 1] }
                  }
                  style={{
                    background: palette.envRightFlap,
                    borderColor: palette.trimColor,
                    transformOrigin: 'right center',
                  }}
                  className="pointer-events-none absolute bottom-1 right-2 top-16 z-25 w-10 rounded-r-2xl border-2"
                />

                {/* POP-UP INVITATION CARD (Springs joyfully UP out of the exploded box!) */}
                <motion.div
                  initial={false}
                  animate={{
                    y: isFinishing ? -55 : isLifting ? -34 : 18 - p * 30,
                    scale: isFinishing ? 1.12 : isLifting ? 1.05 : 0.86 + p * 0.1,
                    z: isLifting ? 28 : -4 + p * 14,
                  }}
                  transition={
                    isDragging
                      ? dragTrans
                      : {
                          type: 'spring',
                          stiffness: 170,
                          damping: 16,
                          delay: isLifting ? 0.08 : 0,
                        }
                  }
                  style={{
                    background: palette.cardBg,
                    borderColor: palette.cardBorder,
                    color: palette.cardText,
                    boxShadow: isLifting
                      ? `0 26px 64px rgba(0,0,0,0.52), 0 0 46px ${palette.ambientGlow}`
                      : '0 6px 18px rgba(0,0,0,0.2)',
                  }}
                  className="absolute inset-x-4 bottom-3 top-14 z-20 flex flex-col items-center justify-center overflow-hidden rounded-2xl border-2 px-4 py-3 text-center"
                >
                  {renderInnerInvitationFace(true)}
                </motion.div>

                {/* FRONT EXPLODING WALL (Falls FORWARD flat -104deg around bottom hinge!) */}
                <motion.div
                  initial={false}
                  animate={{
                    rotateX: isLifting ? -104 : isStarted ? -32 : -(p * 24),
                    opacity: isLifting ? 0.2 : 1,
                    z: 9,
                  }}
                  transition={
                    isDragging
                      ? dragTrans
                      : { duration: 0.82, delay: isStarted ? 0.18 : 0, ease: [0.22, 1, 0.36, 1] }
                  }
                  style={{
                    background: palette.envBottomFlap,
                    borderColor: palette.trimColor,
                    color: palette.textOnEnv,
                    transformOrigin: 'bottom center',
                  }}
                  className="pointer-events-none absolute inset-x-2 bottom-0 top-16 z-30 overflow-hidden rounded-b-[20px] border-2 border-t-0 shadow-xl"
                >
                  {/* Vertical satin ribbon */}
                  <div
                    style={{ background: palette.linerBg }}
                    className="absolute inset-y-0 left-1/2 w-10 -translate-x-1/2 opacity-90 shadow-md"
                  />
                  {/* Horizontal satin ribbon */}
                  <div
                    style={{ background: palette.linerBg }}
                    className="absolute inset-x-0 top-1/2 h-8 -translate-y-1/2 opacity-85 shadow-sm"
                  />
                  {/* Front Name Plaque */}
                  <div className="absolute inset-x-3 bottom-3 z-10 rounded-xl border border-white/60 bg-white/92 px-3 py-2 text-center shadow-md sm:inset-x-4 sm:bottom-3.5">
                    <h2 className="font-serif text-sm font-bold leading-snug text-balance text-[#2C2420] sm:text-lg">
                      {isBirthday ? `Sinh Nhật ${groomName}` : `${groomName} & ${brideName}`}
                    </h2>
                    <p className="text-[10px] font-semibold text-[#8F6E2C]">{shortDate}</p>
                  </div>
                </motion.div>

                {/* REMOVABLE GIFT BOX LID + RIBBON BOW (Pops skyward & spins off!) */}
                <motion.div
                  initial={false}
                  animate={{
                    y: isStarted ? -165 : -(p * 86),
                    rotateX: isStarted ? 48 : p * 26,
                    rotateZ: isStarted ? -14 : -(p * 9),
                    opacity: isStarted ? 0 : 1 - p * 0.15,
                    z: 12,
                  }}
                  transition={isDragging ? dragTrans : { duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    background: palette.envTopFlap,
                    borderColor: palette.trimColor,
                    transformStyle: 'preserve-3d',
                  }}
                  className={`absolute inset-x-0 top-4 z-40 h-16 rounded-2xl border-2 shadow-[0_14px_28px_rgba(0,0,0,0.32)] ${
                    phase === 'sealed' ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
                  }`}
                >
                  {/* Vertical Ribbon across Lid */}
                  <div
                    style={{ background: palette.linerBg }}
                    className="absolute inset-y-0 left-1/2 w-10 -translate-x-1/2 opacity-95"
                  />

                  {/* Sculpted Bow Loops + Flowing Satin Ribbon Tails on top of Lid */}
                  <div className="absolute -top-7 left-1/2 flex -translate-x-1/2 items-end justify-center">
                    {renderSparkleBurst()}
                    <span
                      style={{
                        background: palette.linerBg,
                        clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)',
                      }}
                      className="pointer-events-none absolute -bottom-8 left-1 h-9 w-4 -rotate-12 opacity-90 shadow"
                    />
                    <span
                      style={{
                        background: palette.linerBg,
                        clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)',
                      }}
                      className="pointer-events-none absolute -bottom-8 right-1 h-9 w-4 rotate-12 opacity-90 shadow"
                    />
                    <span
                      style={{ background: palette.linerBg }}
                      className="-mr-2 h-8 w-12 -rotate-[22deg] rounded-full border-2 border-white/60 shadow-lg"
                    />
                    <span
                      style={{ background: palette.linerBg }}
                      className="-ml-2 h-8 w-12 rotate-[22deg] rounded-full border-2 border-white/60 shadow-lg"
                    />
                    <motion.div
                      animate={phase === 'sealed' ? { scale: [1, 1.09, 1] } : undefined}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                      style={{
                        background: palette.waxOuter,
                        color: palette.waxText,
                        boxShadow: `0 8px 22px ${palette.waxGlow}`,
                      }}
                      aria-label="Kéo nơ lên mở hộp quà"
                      className="absolute -bottom-2 left-1/2 flex h-12 w-12 -translate-x-1/2 cursor-grab items-center justify-center rounded-full border-2 border-white/75 active:cursor-grabbing"
                    >
                      {renderWaxEmblem()}
                    </motion.div>
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* --------------------------------------------------------------------
                STYLE 4: PERFORATED TEAR-STRIP ENVELOPE (Rips Top Strip Left→Right + Ticket Glides Diagonally Out!)
                -------------------------------------------------------------------- */}
            {architecture === 'ticket-sleeve' && (
              <motion.div
                initial={{ opacity: 0, y: 50, scale: 0.86, rotateX: 16 }}
                animate={{
                  opacity: isFinishing ? 0 : 1,
                  scale: isFinishing ? 1.06 : 1,
                  rotateX: isStarted ? 4 : tilt.rx,
                  rotateY: isStarted ? 0 : tilt.ry,
                }}
                transition={{ duration: phase === 'sealed' ? 0.55 : 0.85, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformStyle: 'preserve-3d' }}
                className={`relative w-full ${contained ? 'h-[234px]' : 'h-[262px] sm:h-[286px]'}`}
              >
                {/* Inner Mailer Back */}
                <div
                  style={{ background: palette.envBase, transform: 'translateZ(-6px)' }}
                  className="pointer-events-none absolute inset-x-0 bottom-0 top-11 z-10 rounded-b-[22px] rounded-t-sm shadow-[0_28px_64px_rgba(0,0,0,0.55)]"
                />

                {/* DIAGONAL GLIDING VIP TICKET (Emerges diagonally up-right after top strip rips off!) */}
                <motion.div
                  initial={false}
                  animate={{
                    y: isFinishing ? -125 : isLifting ? -82 : 12 - p * 28,
                    x: isFinishing ? 0 : isLifting ? 14 : p * 6,
                    rotateZ: isFinishing ? 0 : isLifting ? -4 : -(p * 2),
                    scale: isFinishing ? 1.08 : isLifting ? 1.03 : 0.92 + p * 0.05,
                    z: isLifting ? 20 : p * 8,
                  }}
                  transition={isDragging ? dragTrans : { duration: 0.92, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    background: palette.cardBg,
                    borderColor: palette.cardBorder,
                    color: palette.cardText,
                    boxShadow: isLifting
                      ? `0 26px 62px rgba(0,0,0,0.55), 0 0 42px ${palette.ambientGlow}`
                      : '0 8px 22px rgba(0,0,0,0.28)',
                  }}
                  className="absolute inset-x-3 bottom-3 top-12 z-20 flex flex-col items-center justify-center overflow-hidden rounded-2xl border-2 px-4 py-3"
                >
                  {/* Ticket stub perforation */}
                  <span className="pointer-events-none absolute -top-2.5 right-9 h-5 w-5 rounded-full bg-black/50" />
                  <span className="pointer-events-none absolute -bottom-2.5 right-9 h-5 w-5 rounded-full bg-black/50" />
                  <div className="pointer-events-none absolute inset-y-3 right-11 border-r-2 border-dashed border-current/20" />
                  <div className="w-full pr-6">{renderInnerInvitationFace(true)}</div>
                </motion.div>

                {/* LOWER TEAR-OPEN MAILER BODY (Drops gently down after rip!) */}
                <motion.div
                  initial={false}
                  animate={{
                    y: isLifting ? 62 : 0,
                    opacity: isFinishing ? 0 : 1,
                    z: 6,
                  }}
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    background: palette.envBottomFlap,
                    borderColor: palette.trimColor,
                    color: palette.textOnEnv,
                  }}
                  className={`absolute inset-x-0 bottom-0 top-11 z-30 flex flex-col justify-between overflow-hidden rounded-b-[22px] border-2 border-t-0 p-5 shadow-xl ${
                    phase === 'sealed' ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      style={{ color: palette.accentText }}
                      className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.22em]"
                    >
                      <Ticket className="h-3.5 w-3.5" />
                      {isOcean && oceanRouteLabel ? oceanRouteLabel : 'FIRST CLASS MAIL'}
                    </span>
                    <span className="rounded-full border border-current/25 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider opacity-85">
                      EXPRESS
                    </span>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] opacity-75">
                      {isVip ? 'VIP BOARDING INVITATION' : 'THƯ MỜI HẠNG NHẤT'}
                    </p>
                    <h2 className="mt-1 font-serif text-lg font-bold leading-tight text-balance sm:text-2xl">
                      {groomName} &amp; {brideName}
                    </h2>
                    <p className="mt-0.5 text-[11px] font-medium opacity-80">
                      {shortDate} • {weddingTimeDisplay}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/20 pt-2 text-[9.5px] font-bold uppercase tracking-wider opacity-80">
                    <span>AIR MAIL • PRIORITY</span>
                    <span>NO. 01</span>
                  </div>
                </motion.div>

                {/* EXPOSED SERRATED TEAR EDGE (Revealed progressively Left -> Right while dragging!) */}
                <div
                  aria-hidden="true"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(135deg, rgba(255,255,255,0.92) 0 5px, transparent 5px 10px)',
                    opacity: isStarted ? 0.9 : p > 0.02 ? 0.95 : 0.25,
                    width: isStarted ? '100%' : `${Math.min(100, Math.round(p * 130))}%`,
                    transform: 'translateZ(9px)',
                  }}
                  className="pointer-events-none absolute left-0 top-[42px] z-[35] h-1.5 rounded-full transition-[opacity]"
                />

                {/* TOP PERFORATED TEAR-STRIP (Rips cleanly LEFT → RIGHT live as you drag!) */}
                <motion.div
                  initial={false}
                  animate={
                    isStarted
                      ? { x: 290, y: -26, rotateZ: 16, opacity: 0, z: 12 }
                      : {
                          x: p * 175,
                          y: -(p * 14),
                          rotateZ: p * 11,
                          opacity: 1 - p * 0.22,
                          z: 12,
                        }
                  }
                  transition={isDragging ? dragTrans : { duration: 0.62, ease: [0.32, 0, 0.2, 1] }}
                  style={{
                    background: palette.linerBg,
                    borderColor: palette.trimColor,
                    color: '#FFFFFF',
                    transformOrigin: 'right center',
                  }}
                  aria-label="Kéo xé dải băng mở bao thư"
                  className={`absolute inset-x-0 top-0 z-40 flex h-11 items-center justify-between overflow-hidden rounded-t-[18px] border-2 border-b-2 border-dashed px-4 shadow-lg ${
                    phase === 'sealed' ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
                  }`}
                >
                  {/* Live Golden Tear Progress Shimmer inside Tear Strip */}
                  {p > 0.02 && !isStarted && (
                    <span
                      style={{ width: `${Math.round(p * 100)}%` }}
                      className="pointer-events-none absolute inset-y-0 left-0 bg-white/30"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.2em]">
                    <Scissors className="h-3.5 w-3.5" />
                    {isDragging && p > 0.08 ? 'ĐANG XÉ MỞ THƯ...' : 'KÉO XÉ MỞ THƯ'}
                  </span>
                  <motion.span
                    animate={
                      phase === 'sealed' && !isDragging ? { x: [0, 6, 0] } : { x: p * 8 }
                    }
                    transition={
                      isDragging
                        ? dragTrans
                        : { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }
                    }
                    className="relative z-10 rounded-full bg-white/25 px-2.5 py-0.5 text-[10px] font-black tracking-widest"
                  >
                    XÉ →
                  </motion.span>
                </motion.div>
              </motion.div>
            )}

            {/* --------------------------------------------------------------------
                STYLE 5: HOLOGRAPHIC COLLECTOR CARD — LASER SWEEP + DIAGONAL 180° FLIP
                -------------------------------------------------------------------- */}
            {architecture === 'holo-flip' && (
              <motion.div
                initial={{ opacity: 0, y: 56, scale: 0.85, rotateY: -22 }}
                animate={{
                  opacity: isFinishing ? 0 : 1,
                  scale: isFinishing ? 1.12 : isLifting ? 1.06 : isStarted ? 1.04 : 1 + p * 0.05,
                  rotateX: isStarted ? 8 : tilt.rx,
                  rotateY: isLifting
                    ? 180
                    : isStarted
                      ? 18
                      : isDragging
                        ? (dragDelta.x >= 0 ? 1 : -1) * p * 86
                        : tilt.ry,
                  rotateZ: isLifting ? 0 : isStarted ? -6 : -(p * 4),
                }}
                transition={
                  isDragging
                    ? dragTrans
                    : {
                        duration: phase === 'sealed' ? 0.55 : 0.85,
                        ease: [0.22, 1, 0.36, 1],
                      }
                }
                style={{ transformStyle: 'preserve-3d' }}
                className={`relative w-full ${contained ? 'h-[305px] max-w-[252px]' : 'h-[345px] max-w-[285px] sm:h-[375px] sm:max-w-[310px]'} ${
                  phase === 'sealed' ? 'cursor-grab active:cursor-grabbing' : ''
                }`}
              >
                {/* FRONT SEALED HOLOGRAPHIC FACE */}
                <div
                  style={{
                    background: palette.envTopFlap,
                    borderColor: palette.trimColor,
                    color: palette.textOnEnv,
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    boxShadow: `0 28px 68px rgba(0,0,0,0.6), 0 0 36px ${palette.ambientGlow}`,
                  }}
                  className="absolute inset-0 flex flex-col items-center justify-between overflow-hidden rounded-[26px] border-2 p-5 text-center"
                >
                  {/* Laser Scan Bar right before Flip! */}
                  {phase === 'unsealing' && (
                    <motion.div
                      initial={{ top: '-12%', opacity: 0.95 }}
                      animate={{ top: '112%', opacity: 0.95 }}
                      transition={{ duration: 0.38, ease: 'easeInOut' }}
                      className="pointer-events-none absolute inset-x-0 z-30 h-2 bg-gradient-to-r from-[#22D3EE] via-white to-[#F472B6] shadow-[0_0_24px_#FFFFFF]"
                    />
                  )}
                  {/* Animated Holographic Foil Rainbow Sheen */}
                  <motion.div
                    aria-hidden="true"
                    animate={{ x: ['-130%', '220%'] }}
                    transition={{ duration: 3.4, repeat: Infinity, repeatDelay: 1.4, ease: 'easeInOut' }}
                    className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                  />
                  <div
                    style={{ borderColor: palette.trimColor }}
                    className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-dashed opacity-60"
                  />

                  <div className="relative z-10 pt-1">
                    <span
                      style={{ background: palette.linerBg }}
                      className="inline-block rounded-full px-3 py-0.5 text-[9px] font-black uppercase tracking-[0.22em] text-white shadow"
                    >
                      LIMITED EDITION • PRISM CARD
                    </span>
                  </div>

                  <div className="relative z-10 my-auto flex flex-col items-center">
                    {renderSparkleBurst()}
                    <motion.div
                      animate={phase === 'sealed' ? { scale: [1, 1.07, 1], rotate: [0, 3, -3, 0] } : undefined}
                      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                      style={{
                        background: palette.waxOuter,
                        color: palette.waxText,
                        boxShadow: `0 12px 30px ${palette.waxGlow}`,
                      }}
                      className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-white/60 sm:h-24 sm:w-24"
                    >
                      <span
                        style={{ background: palette.waxInner }}
                        className="flex h-16 w-16 items-center justify-center rounded-full border border-white/40 sm:h-18 sm:w-18"
                      >
                        {renderWaxEmblem()}
                      </span>
                    </motion.div>

                    <h2 className="mt-4 font-serif text-2xl font-bold tracking-tight">
                      {groomName}
                      <span style={{ color: palette.trimColor }} className="mx-1.5 italic">
                        ×
                      </span>
                      {brideName}
                    </h2>
                    <p
                      style={{ color: palette.accentText }}
                      className="mt-1 text-xs font-semibold tracking-widest"
                    >
                      {shortDate || weddingDateDisplay}
                    </p>
                  </div>

                  <div className="relative z-10 pb-1">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm">
                      <Sparkles className="h-3 w-3" /> ↔ Vuốt Xoay Lật 180°
                    </span>
                  </div>
                </div>

                {/* BACK REVEAL FACE (Shown after 180° Spatial Flip!) */}
                <div
                  style={{
                    background: palette.cardBg,
                    borderColor: palette.cardBorder,
                    color: palette.cardText,
                    transform: 'rotateY(180deg)',
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    boxShadow: `0 28px 68px rgba(0,0,0,0.6), 0 0 46px ${palette.ambientGlow}`,
                  }}
                  className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-[26px] border-2 p-5 text-center"
                >
                  <div
                    style={{ borderColor: palette.cardBorder }}
                    className="pointer-events-none absolute inset-2.5 rounded-[20px] border opacity-45"
                  />
                  {renderInnerInvitationFace()}
                </div>
              </motion.div>
            )}

            {/* --------------------------------------------------------------------
                STYLE 7: 4-PETAL ORIGAMI LOTUS ENVELOPE BLOOM (Unfolds 4 ways: Top, Bottom, Left, Right!)
                -------------------------------------------------------------------- */}
            {architecture === 'trifold-gate' && (
              <motion.div
                initial={{ opacity: 0, y: 52, scale: 0.85, rotateX: 18 }}
                animate={{
                  opacity: isFinishing ? 0 : 1,
                  scale: isFinishing ? 1.08 : 1,
                  rotateX: isStarted ? 6 : tilt.rx,
                  rotateY: isStarted ? 0 : tilt.ry,
                }}
                transition={{ duration: phase === 'sealed' ? 0.55 : 0.85, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformStyle: 'preserve-3d' }}
                className={`relative w-full ${
                  contained ? 'h-[268px] max-w-[268px]' : 'h-[300px] max-w-[300px] sm:h-[324px] sm:max-w-[324px]'
                }`}
              >
                {/* CENTER BLOOMING INVITATION CARD (Rises forward as all 4 petals open!) */}
                <motion.div
                  animate={{
                    scale: isFinishing ? 1.12 : isLifting ? 1.04 : 0.92,
                    z: isFinishing ? 36 : isLifting ? 22 : -4,
                  }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    background: palette.cardBg,
                    borderColor: palette.cardBorder,
                    color: palette.cardText,
                    boxShadow: isLifting
                      ? `0 26px 64px rgba(0,0,0,0.55), 0 0 46px ${palette.ambientGlow}`
                      : '0 18px 46px rgba(0,0,0,0.45)',
                  }}
                  className="absolute inset-1 z-10 flex flex-col items-center justify-center rounded-[22px] border-2 px-5 py-5"
                >
                  <div
                    style={{ borderColor: palette.cardBorder }}
                    className="pointer-events-none absolute inset-2 rounded-[16px] border opacity-45"
                  />
                  {renderInnerInvitationFace(true)}
                </motion.div>

                {/* TOP PETAL FLAP (Folds UPWARD +162deg) */}
                <motion.div
                  initial={false}
                  animate={{ rotateX: isStarted ? 162 : p * 74, z: 10 }}
                  transition={
                    isDragging
                      ? dragTrans
                      : { duration: 0.96, delay: isStarted ? 0.14 : 0, ease: [0.22, 1, 0.36, 1] }
                  }
                  style={{
                    transformOrigin: 'top center',
                    transformStyle: 'preserve-3d',
                  }}
                  className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[56%]"
                >
                  <div
                    style={{
                      background: palette.envTopFlap,
                      clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                    className="absolute inset-0 rounded-t-[20px] shadow-md"
                  >
                    <p
                      style={{ color: palette.accentText }}
                      className="pt-3 text-center text-[9px] font-bold uppercase tracking-[0.26em]"
                    >
                      TRÂN TRỌNG
                    </p>
                  </div>
                  <div
                    style={{
                      background: palette.linerBg,
                      clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                      transform: 'rotateX(180deg)',
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                    className="absolute inset-0 rounded-t-[20px]"
                  />
                </motion.div>

                {/* BOTTOM PETAL FLAP (Folds DOWNWARD -162deg) */}
                <motion.div
                  initial={false}
                  animate={{ rotateX: isStarted ? -162 : -(p * 74), z: 8 }}
                  transition={
                    isDragging
                      ? dragTrans
                      : { duration: 0.96, delay: isStarted ? 0.2 : 0, ease: [0.22, 1, 0.36, 1] }
                  }
                  style={{
                    transformOrigin: 'bottom center',
                    transformStyle: 'preserve-3d',
                  }}
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[56%]"
                >
                  <div
                    style={{
                      background: palette.envBottomFlap,
                      clipPath: 'polygon(50% 0, 100% 100%, 0 100%)',
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                    className="absolute inset-0 flex items-end justify-center rounded-b-[20px] pb-3.5 shadow-md"
                  >
                    <p
                      style={{ color: palette.textOnEnv }}
                      className="font-serif text-xs font-bold tracking-wide"
                    >
                      {groomName} &amp; {brideName}
                    </p>
                  </div>
                  <div
                    style={{
                      background: palette.linerBg,
                      clipPath: 'polygon(50% 0, 100% 100%, 0 100%)',
                      transform: 'rotateX(180deg)',
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                    className="absolute inset-0 rounded-b-[20px]"
                  />
                </motion.div>

                {/* LEFT PETAL FLAP (Folds LEFT -162deg) */}
                <motion.div
                  initial={false}
                  animate={{ rotateY: isStarted ? -162 : -(p * 74), z: 6 }}
                  transition={
                    isDragging
                      ? dragTrans
                      : { duration: 0.96, delay: isStarted ? 0.26 : 0, ease: [0.22, 1, 0.36, 1] }
                  }
                  style={{
                    transformOrigin: 'left center',
                    transformStyle: 'preserve-3d',
                  }}
                  className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[56%]"
                >
                  <div
                    style={{
                      background: palette.envLeftFlap,
                      clipPath: 'polygon(0 0, 100% 50%, 0 100%)',
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                    className="absolute inset-0 rounded-l-[20px]"
                  />
                  <div
                    style={{
                      background: palette.linerBg,
                      clipPath: 'polygon(0 0, 100% 50%, 0 100%)',
                      transform: 'rotateY(180deg)',
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                    className="absolute inset-0 rounded-l-[20px]"
                  />
                </motion.div>

                {/* RIGHT PETAL FLAP (Folds RIGHT +162deg) */}
                <motion.div
                  initial={false}
                  animate={{ rotateY: isStarted ? 162 : p * 74, z: 5 }}
                  transition={
                    isDragging
                      ? dragTrans
                      : { duration: 0.96, delay: isStarted ? 0.26 : 0, ease: [0.22, 1, 0.36, 1] }
                  }
                  style={{
                    transformOrigin: 'right center',
                    transformStyle: 'preserve-3d',
                  }}
                  className="pointer-events-none absolute inset-y-0 right-0 z-20 w-[56%]"
                >
                  <div
                    style={{
                      background: palette.envRightFlap,
                      clipPath: 'polygon(100% 0, 100% 100%, 0 50%)',
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                    className="absolute inset-0 rounded-r-[20px]"
                  />
                  <div
                    style={{
                      background: palette.linerBg,
                      clipPath: 'polygon(100% 0, 100% 100%, 0 50%)',
                      transform: 'rotateY(180deg)',
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                    className="absolute inset-0 rounded-r-[20px]"
                  />
                </motion.div>

                {/* CROSSING GOLD TRIM LINES OVER 4-PETAL SEAMS */}
                <motion.svg
                  viewBox="0 0 200 200"
                  animate={{ opacity: isStarted ? 0 : 0.7, z: 12 }}
                  transition={{ duration: 0.25 }}
                  className="pointer-events-none absolute inset-0 z-40 h-full w-full"
                >
                  <line x1="6" y1="6" x2="194" y2="194" stroke={palette.trimColor} strokeWidth="1.4" />
                  <line x1="194" y1="6" x2="6" y2="194" stroke={palette.trimColor} strokeWidth="1.4" />
                </motion.svg>

                {/* CENTER LOTUS SEAL BUTTON */}
                <div
                  style={{ transform: 'translate(-50%, -50%) translateZ(16px)' }}
                  className="absolute left-1/2 top-1/2 z-50"
                >
                  {renderSparkleBurst()}
                  <motion.div
                    animate={
                      isStarted
                        ? { scale: 1.45, opacity: 0, rotate: 90 }
                        : { scale: [1, 1.07, 1], opacity: 1 }
                    }
                    transition={
                      isStarted
                        ? { duration: 0.36 }
                        : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                    }
                    whileHover={phase === 'sealed' ? { scale: 1.08 } : undefined}
                    style={{
                      background: palette.waxOuter,
                      color: palette.waxText,
                      boxShadow: `0 10px 28px rgba(0,0,0,0.45), 0 0 26px ${palette.waxGlow}`,
                    }}
                    aria-label="Kéo mở 4 cánh hoa xếp thiệp"
                    className="flex h-[70px] w-[70px] cursor-grab items-center justify-center rounded-full border-2 border-white/65 active:cursor-grabbing sm:h-[76px] sm:w-[76px]"
                  >
                    <span
                      style={{ background: palette.waxInner }}
                      className="flex h-[54px] w-[54px] items-center justify-center rounded-full border border-white/40 sm:h-[58px] sm:w-[58px]"
                    >
                      {renderWaxEmblem()}
                    </span>
                  </motion.div>
                </div>
              </motion.div>
            )}

            {/* --------------------------------------------------------------------
                STYLE 8: 3D IMPERIAL UNROLLING SILK SCROLL (Espresso / Forest Spirit)
                -------------------------------------------------------------------- */}
            {architecture === 'imperial-scroll' && (
              <motion.div
                initial={{ opacity: 0, y: 48, scale: 0.88, rotateX: 16 }}
                animate={{
                  opacity: isFinishing ? 0 : 1,
                  scale: isFinishing ? 1.06 : 1,
                  rotateX: isStarted ? 3 : tilt.rx,
                  rotateY: isStarted ? 0 : tilt.ry,
                }}
                transition={{ duration: phase === 'sealed' ? 0.55 : 0.85, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformStyle: 'preserve-3d' }}
                className={`relative flex w-full items-center justify-center ${
                  contained ? 'h-[290px] max-w-[300px]' : 'h-[330px] max-w-[350px] sm:h-[360px] sm:max-w-[380px]'
                }`}
              >
                {/* UNFURLED SILK PARCHMENT BODY (Scales open smoothly from center between rollers!) */}
                <motion.div
                  initial={false}
                  animate={{
                    scaleY: isLifting ? 1 : isStarted ? 0.45 : 0.16 + p * 0.46,
                    opacity: isStarted ? 1 : 0.35 + p * 0.65,
                  }}
                  transition={isDragging ? dragTrans : { duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    background: palette.cardBg,
                    borderColor: palette.cardBorder,
                    color: palette.cardText,
                    transformOrigin: 'center center',
                    boxShadow: isLifting
                      ? `0 26px 60px rgba(0,0,0,0.55), 0 0 42px ${palette.ambientGlow}`
                      : '0 10px 24px rgba(0,0,0,0.35)',
                  }}
                  className="absolute inset-x-7 inset-y-8 z-10 flex flex-col items-center justify-center overflow-hidden border-x-4 px-5 py-4"
                >
                  <div
                    style={{ borderColor: palette.cardBorder }}
                    className="pointer-events-none absolute inset-2 border opacity-40"
                  />
                  <motion.div
                    animate={{ opacity: isLifting ? 1 : p * 0.85 }}
                    transition={isDragging ? dragTrans : { duration: 0.45, delay: isLifting ? 0.12 : 0 }}
                    className="w-full"
                  >
                    {renderInnerInvitationFace(contained)}
                  </motion.div>
                </motion.div>

                {/* TOP 3D CYLINDRICAL GOLDEN-CAPPED ROLLER (Physically rolls/spins open upward!) */}
                <motion.div
                  initial={false}
                  animate={{
                    y: isLifting ? (contained ? -128 : -154) : isStarted ? -70 : -(24 + p * 66),
                    rotateX: isLifting ? 360 : isStarted ? 150 : p * 125,
                  }}
                  transition={isDragging ? dragTrans : { duration: 0.98, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    background:
                      'linear-gradient(180deg, #F6E1A4 0%, #C59B3F 36%, #7A5414 78%, #3F2806 100%)',
                    boxShadow: '0 14px 26px rgba(0,0,0,0.55)',
                  }}
                  className="pointer-events-none absolute inset-x-2 z-30 flex h-8 items-center justify-between rounded-full border border-[#FFF3C4]/60 px-1 sm:h-9"
                >
                  <span className="h-10 w-4 rounded-md bg-gradient-to-b from-[#FFF3C4] via-[#D4AF37] to-[#6E490D] shadow-md" />
                  <span className="text-[9px] font-bold uppercase tracking-[0.26em] text-[#2A1805]/80">
                    {isBirthday ? 'HAPPY BIRTHDAY' : 'HỶ THIỆP'}
                  </span>
                  <span className="h-10 w-4 rounded-md bg-gradient-to-b from-[#FFF3C4] via-[#D4AF37] to-[#6E490D] shadow-md" />
                </motion.div>

                {/* BOTTOM 3D CYLINDRICAL GOLDEN-CAPPED ROLLER (Physically rolls/spins open downward!) */}
                <motion.div
                  initial={false}
                  animate={{
                    y: isLifting ? (contained ? 128 : 154) : isStarted ? 70 : 24 + p * 66,
                    rotateX: isLifting ? -360 : isStarted ? -150 : -(p * 125),
                  }}
                  transition={isDragging ? dragTrans : { duration: 0.98, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    background:
                      'linear-gradient(180deg, #F6E1A4 0%, #C59B3F 36%, #7A5414 78%, #3F2806 100%)',
                    boxShadow: '0 18px 34px rgba(0,0,0,0.6)',
                  }}
                  className="pointer-events-none absolute inset-x-2 z-30 flex h-8 items-center justify-between rounded-full border border-[#FFF3C4]/60 px-1 sm:h-9"
                >
                  <span className="h-10 w-4 rounded-md bg-gradient-to-b from-[#FFF3C4] via-[#D4AF37] to-[#6E490D] shadow-md" />
                  <span className="truncate px-2 font-serif text-[10px] font-bold text-[#2A1805] sm:text-[11px]">
                    {groomName} &amp; {brideName}
                  </span>
                  <span className="h-10 w-4 rounded-md bg-gradient-to-b from-[#FFF3C4] via-[#D4AF37] to-[#6E490D] shadow-md" />
                  {/* Hanging Silk Tassels under Lower Scroll Roller */}
                  <span className="pointer-events-none absolute -bottom-7 left-2 flex flex-col items-center">
                    <span className="h-2 w-2 rounded-full bg-[#D4AF37]" />
                    <span className="h-5 w-1.5 rounded-b-full bg-gradient-to-b from-[#DC2626] to-[#7F1D1D] shadow" />
                  </span>
                  <span className="pointer-events-none absolute -bottom-7 right-2 flex flex-col items-center">
                    <span className="h-2 w-2 rounded-full bg-[#D4AF37]" />
                    <span className="h-5 w-1.5 rounded-b-full bg-gradient-to-b from-[#DC2626] to-[#7F1D1D] shadow" />
                  </span>
                </motion.div>

                {/* VERTICAL SILK TIE CORD (Unties & slides cleanly as you pull!) */}
                <motion.div
                  animate={{
                    scaleY: isStarted ? 0 : Math.max(0.15, 1 - p * 0.72),
                    x: isStarted ? 0 : Math.max(-44, Math.min(44, dragDelta.x * 0.45)),
                    opacity: isStarted ? 0 : 1 - p * 0.65,
                  }}
                  transition={isDragging ? dragTrans : { duration: 0.3 }}
                  style={{ background: palette.waxOuter }}
                  className="pointer-events-none absolute left-1/2 top-1/2 z-40 h-24 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-95 shadow-md"
                />

                {/* CENTER SILK TIE SEAL (Pull to unfasten & unroll scroll!) */}
                <div className="absolute left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2">
                  {renderSparkleBurst()}
                  <motion.div
                    animate={
                      isStarted
                        ? { scale: 1.4, opacity: 0, rotate: 20 }
                        : isDragging
                          ? {
                              x: Math.max(-42, Math.min(42, dragDelta.x * 0.45)),
                              y: Math.max(-42, Math.min(42, dragDelta.y * 0.45)),
                              scale: 1 + p * 0.14,
                              rotate: p * 18,
                              opacity: 1 - p * 0.28,
                            }
                          : { x: 0, y: 0, scale: [1, 1.07, 1], rotate: 0, opacity: 1 }
                    }
                    transition={
                      isDragging
                        ? dragTrans
                        : isStarted
                          ? { duration: 0.32 }
                          : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                    }
                    whileHover={phase === 'sealed' ? { scale: 1.08 } : undefined}
                    style={{
                      background: palette.waxOuter,
                      color: palette.waxText,
                      boxShadow: `0 12px 30px rgba(0,0,0,0.55), 0 0 28px ${palette.waxGlow}`,
                    }}
                    aria-label="Kéo dây lụa mở cuốn thư"
                    className="flex h-[70px] w-[70px] cursor-grab items-center justify-center rounded-full border-2 border-[#FFF1B8]/70 active:cursor-grabbing sm:h-[76px] sm:w-[76px]"
                  >
                    <span
                      style={{ background: palette.waxInner }}
                      className="flex h-[54px] w-[54px] items-center justify-center rounded-full border border-white/40 sm:h-[58px] sm:w-[58px]"
                    >
                      {renderWaxEmblem()}
                    </span>
                  </motion.div>
                </div>
              </motion.div>
            )}

            {/* --------------------------------------------------------------------
                STYLE 9: BOUTIQUE VINYL TURNTABLE (Tonearm Drops onto Groove -> Record Spins + Soundwaves -> Card Blooms!)
                -------------------------------------------------------------------- */}
            {architecture === 'vinyl-turntable' && (
              <motion.div
                initial={{ opacity: 0, y: 50, scale: 0.86, rotateX: 16 }}
                animate={{
                  opacity: isFinishing ? 0 : 1,
                  scale: isFinishing ? 1.08 : 1,
                  rotateX: isStarted ? 6 : tilt.rx + 4,
                  rotateY: isStarted ? 0 : tilt.ry,
                }}
                transition={{ duration: phase === 'sealed' ? 0.55 : 0.85, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformStyle: 'preserve-3d' }}
                className={`relative flex w-full items-center justify-center ${
                  contained ? 'h-[268px] max-w-[305px]' : 'h-[304px] max-w-[355px] sm:h-[326px] sm:max-w-[385px]'
                }`}
              >
                {/* Turntable Wooden/Metallic Plinth Chassis */}
                <motion.div
                  animate={{
                    scale: isLifting ? 0.92 : 1,
                    opacity: isLifting ? 0.18 : 1,
                  }}
                  transition={{ duration: 0.7 }}
                  style={{
                    background: palette.envBase,
                    borderColor: palette.trimColor,
                    boxShadow: '0 28px 64px rgba(0,0,0,0.62)',
                  }}
                  className={`relative flex h-full w-full items-center justify-between overflow-hidden rounded-[26px] border-2 p-4 ${
                    phase === 'sealed' ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
                  }`}
                >
                  {/* Turntable Platter Well & Spinning LP Record */}
                  <div className="relative flex flex-1 items-center justify-center">
                    {/* Expanding Soundwave Ripples + Floating Musical Notes when needle hits the record! */}
                    {isStarted &&
                      [0, 1, 2].map((wave) => (
                        <motion.span
                          key={wave}
                          initial={{ scale: 0.65, opacity: 0.85 }}
                          animate={{ scale: 1.55, opacity: 0 }}
                          transition={{
                            duration: 1.1,
                            delay: 0.25 + wave * 0.2,
                            ease: 'easeOut',
                          }}
                          style={{ borderColor: palette.trimColor }}
                          className="pointer-events-none absolute h-44 w-44 rounded-full border-2 sm:h-52 sm:w-52"
                        />
                      ))}
                    {isStarted &&
                      ['♪', '♫', '♪'].map((note, idx) => (
                        <motion.span
                          key={idx}
                          initial={{ opacity: 0, y: 12, x: (idx - 1) * 28, scale: 0.7 }}
                          animate={{ opacity: [0, 1, 0], y: -78 - idx * 14, x: (idx - 1) * 52, scale: 1.15 }}
                          transition={{ duration: 1.05, delay: 0.22 + idx * 0.16, ease: 'easeOut' }}
                          style={{ color: palette.trimColor }}
                          className="pointer-events-none absolute z-30 font-serif text-xl font-bold drop-shadow"
                        >
                          {note}
                        </motion.span>
                      ))}

                    {/* Vinyl Disc */}
                    <motion.div
                      animate={{
                        rotate: isLifting ? 560 : isStarted ? 190 : p * 145,
                        scale: isLifting ? 1.06 : 1 + p * 0.03,
                      }}
                      transition={isDragging ? dragTrans : { duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                      style={{
                        background:
                          'repeating-radial-gradient(circle at center, #0F0F0F 0px, #0F0F0F 3px, #242424 4px, #121212 6px)',
                        boxShadow: `0 18px 42px rgba(0,0,0,0.7), 0 0 32px ${palette.ambientGlow}`,
                      }}
                      className={`relative flex items-center justify-center rounded-full border-2 border-white/15 ${
                        contained ? 'h-[195px] w-[195px]' : 'h-[224px] w-[224px] sm:h-[246px] sm:w-[246px]'
                      }`}
                    >
                      <div className="pointer-events-none absolute inset-0 rounded-full bg-[conic-gradient(from_40deg,transparent_0deg,rgba(255,255,255,0.16)_34deg,transparent_72deg,transparent_180deg,rgba(255,255,255,0.12)_212deg,transparent_255deg)]" />
                      {/* Couple Center Label */}
                      <div
                        style={{ borderColor: palette.trimColor }}
                        className="relative h-24 w-24 overflow-hidden rounded-full border-4 shadow-xl sm:h-28 sm:w-28"
                      >
                        <img
                          src={coverPhoto}
                          alt={`${groomName} & ${brideName}`}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/80 bg-[#111111]" />
                      </div>
                    </motion.div>
                  </div>

                  {/* Right Side Pivoted Metallic Tonearm + Speed Switch */}
                  <div className="relative flex h-full w-14 flex-col items-center justify-between py-2">
                    {/* Tonearm Pivot Base */}
                    <div className="relative flex flex-col items-center">
                      <span
                        style={{ borderColor: palette.trimColor }}
                        className="flex h-9 w-9 items-center justify-center rounded-full border-2 bg-gradient-to-br from-[#F3E5AB] via-[#C5A059] to-[#6E4F12] shadow-lg"
                      >
                        <span className="h-3 w-3 rounded-full bg-[#1C1917]" />
                      </span>
                      {/* Swinging Metallic Tonearm (Rotates +26deg onto the vinyl!) */}
                      <motion.div
                        initial={false}
                        animate={{ rotate: isStarted ? 27 : 2 + p * 24 }}
                        transition={isDragging ? dragTrans : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                        style={{ transformOrigin: 'top center' }}
                        className="pointer-events-none absolute top-4 flex flex-col items-center"
                      >
                        <div className="h-28 w-1.5 rounded-full bg-gradient-to-b from-[#FAF0D7] via-[#D4AF37] to-[#8C6418] shadow-md sm:h-32" />
                        <div className="-mt-1 h-5 w-3.5 rotate-12 rounded-sm border border-white/50 bg-[#1F1F1F] shadow" />
                      </motion.div>
                    </div>

                    {/* Play Indicator LED + Pitch Knob */}
                    <div className="flex flex-col items-center gap-1.5">
                      <span
                        className={`h-2 w-2 rounded-full transition ${
                          isStarted
                            ? 'bg-emerald-400 shadow-[0_0_10px_#34D399]'
                            : 'bg-rose-400/75'
                        }`}
                      />
                      <span
                        style={{ color: palette.accentText }}
                        className="text-[8px] font-black uppercase tracking-widest"
                      >
                        33 RPM
                      </span>
                    </div>
                  </div>

                  {/* Bottom Turntable Nameplate */}
                  <div
                    style={{ color: palette.textOnEnv }}
                    className="pointer-events-none absolute bottom-2.5 left-3 right-3 z-20 max-w-fit rounded-full bg-black/45 px-3 py-1 text-left backdrop-blur-xs sm:left-4"
                  >
                    <p className="truncate font-serif text-[11px] font-bold sm:text-xs">
                      {isBirthday ? groomName : `${groomName} × ${brideName}`} • {shortDate}
                    </p>
                  </div>
                </motion.div>

                {/* BLOOMING INVITATION CARD FROM SPINNING VINYL CENTER */}
                <motion.div
                  initial={false}
                  animate={{
                    scale: isFinishing ? 1.1 : isLifting ? 1 : 0.3,
                    opacity: isLifting ? 1 : 0,
                    rotate: isLifting ? 0 : -14,
                    z: isLifting ? 28 : -10,
                  }}
                  transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    background: palette.cardBg,
                    borderColor: palette.cardBorder,
                    color: palette.cardText,
                    boxShadow: `0 28px 66px rgba(0,0,0,0.6), 0 0 48px ${palette.ambientGlow}`,
                  }}
                  className="pointer-events-none absolute inset-3 z-40 flex flex-col items-center justify-center overflow-hidden rounded-[22px] border-2 px-5 py-4 text-center"
                >
                  {renderInnerInvitationFace(true)}
                </motion.div>
              </motion.div>
            )}

            {/* --------------------------------------------------------------------
                STYLE 10: CRYSTAL KEEPSAKE PULL-OUT VELVET DRAWER (Clasp Slides Open -> Velvet Tray Glides DOWNWARD ↓!)
                -------------------------------------------------------------------- */}
            {architecture === 'crystal-prism' && (
              <motion.div
                initial={{ opacity: 0, y: 48, scale: 0.86, rotateX: 16 }}
                animate={{
                  opacity: isFinishing ? 0 : 1,
                  y: isFinishing ? -28 : isLifting ? -22 : 0,
                  scale: isFinishing ? 1.05 : 1,
                  rotateX: isLifting ? 6 : tilt.rx + 4,
                  rotateY: isLifting ? 0 : tilt.ry,
                }}
                transition={{ duration: phase === 'sealed' ? 0.55 : 0.88, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformStyle: 'preserve-3d' }}
                className={`relative w-full ${
                  contained ? 'h-[240px] max-w-[305px]' : 'h-[270px] max-w-[350px] sm:h-[294px] sm:max-w-[380px]'
                }`}
              >
                {/* PULL-OUT VELVET DRAWER TRAY (Glides smoothly DOWNWARD out of Crystal Shell!) */}
                <motion.div
                  initial={false}
                  animate={{
                    y: isFinishing ? 102 : isLifting ? 88 : 4 + p * 78,
                    scale: isLifting ? 1.03 : 0.94 + p * 0.08,
                    z: isLifting ? 20 : -6 + p * 20,
                  }}
                  transition={isDragging ? dragTrans : { duration: 0.94, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    background: palette.cardBg,
                    borderColor: palette.cardBorder,
                    color: palette.cardText,
                    boxShadow: isLifting
                      ? `0 28px 66px rgba(0,0,0,0.56), 0 0 48px ${palette.ambientGlow}`
                      : '0 10px 24px rgba(0,0,0,0.28)',
                  }}
                  className="absolute inset-x-3 bottom-1 top-3 z-20 flex flex-col items-center justify-center overflow-hidden rounded-[20px] border-2 px-4 py-4 text-center"
                >
                  <div
                    style={{ borderColor: palette.cardBorder }}
                    className="pointer-events-none absolute inset-2 rounded-[14px] border opacity-45"
                  />
                  {renderInnerInvitationFace(true)}
                  {/* Metallic Drawer Pull Handle Bar at Bottom Rim */}
                  <span
                    style={{ background: palette.waxOuter }}
                    className="pointer-events-none absolute bottom-2 left-1/2 h-1.5 w-14 -translate-x-1/2 rounded-full opacity-85 shadow"
                  />
                </motion.div>

                {/* FACETED CRYSTAL OUTER SLEEVE CASE (Glides slightly UP while drawer pulls DOWN!) */}
                <motion.div
                  initial={false}
                  animate={{
                    y: isLifting ? -68 : -(p * 36),
                    opacity: isFinishing ? 0 : isLifting ? 0.3 : 1 - p * 0.14,
                    z: 10,
                  }}
                  transition={isDragging ? dragTrans : { duration: 0.88, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    background: palette.envTopFlap,
                    borderColor: palette.trimColor,
                    color: palette.textOnEnv,
                    boxShadow: '0 24px 58px rgba(0,0,0,0.52), inset 0 2px 14px rgba(255,255,255,0.4)',
                  }}
                  className={`absolute inset-0 z-30 flex flex-col items-center justify-between overflow-hidden rounded-[24px] border-2 p-5 text-center ${
                    phase === 'sealed' ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
                  }`}
                >
                  {/* Prismatic Glass Diagonal Shimmer + Faceted Crystal Bevel SVG */}
                  <svg
                    viewBox="0 0 360 280"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
                    fill="none"
                  >
                    <polygon points="0,0 180,36 360,0" stroke={palette.trimColor} strokeWidth="1" />
                    <polygon points="0,280 180,244 360,280" stroke={palette.trimColor} strokeWidth="1" />
                    <line x1="0" y1="0" x2="48" y2="280" stroke="white" strokeWidth="0.7" opacity="0.45" />
                    <line x1="360" y1="0" x2="312" y2="280" stroke="white" strokeWidth="0.7" opacity="0.45" />
                  </svg>
                  <motion.div
                    aria-hidden="true"
                    animate={{ x: ['-130%', '220%'] }}
                    transition={{ duration: 3.6, repeat: Infinity, repeatDelay: 1.5, ease: 'easeInOut' }}
                    className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                  />
                  <div
                    style={{ borderColor: palette.trimColor }}
                    className="pointer-events-none absolute inset-2.5 rounded-[18px] border opacity-55"
                  />

                  <div className="relative z-10 flex items-center gap-1.5 pt-1">
                    <Gem style={{ color: palette.accentText }} className="h-4 w-4" />
                    <span
                      style={{ color: palette.accentText }}
                      className="text-[9px] font-bold uppercase tracking-[0.28em]"
                    >
                      CRYSTAL DRAWER BOX
                    </span>
                  </div>

                  <div className="relative z-10 my-auto">
                    <p
                      style={{ color: palette.accentText }}
                      className="text-[9px] font-bold uppercase tracking-[0.24em] opacity-85"
                    >
                      {initials}
                    </p>
                    <h2 className="mt-1 font-serif text-xl font-bold sm:text-2xl">
                      {isBirthday ? groomName : `${groomName} & ${brideName}`}
                    </h2>
                    <p className="mt-0.5 text-[10.5px] font-medium tracking-[0.18em] opacity-75">
                      {shortDate || weddingDateDisplay}
                    </p>
                  </div>

                  {/* SLIDING CRYSTAL CLASP LATCH AT BOTTOM (Slides RIGHT to unlock drawer!) */}
                  <div className="relative z-20 flex w-full items-center justify-center pb-1">
                    {renderSparkleBurst()}
                    <motion.div
                      animate={
                        isStarted
                          ? { x: 58, opacity: 0, scale: 1.15 }
                          : isDragging
                            ? { x: p * 46, y: p * 10, opacity: 1 - p * 0.25 }
                            : { x: [0, 4, 0], y: 0, opacity: 1 }
                      }
                      transition={
                        isDragging
                          ? dragTrans
                          : isStarted
                            ? { duration: 0.36 }
                            : { duration: 2, repeat: Infinity, ease: 'easeInOut' }
                      }
                      style={{
                        background: palette.waxOuter,
                        color: palette.waxText,
                        boxShadow: `0 8px 22px ${palette.waxGlow}`,
                      }}
                      aria-label="Kéo ngăn hộp pha lê xuống"
                      className="inline-flex cursor-grab items-center gap-2 rounded-full border-2 border-white/75 px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] active:cursor-grabbing"
                    >
                      <Gem className="h-3.5 w-3.5" />
                      <span>Kéo Ngăn Xuống ↓</span>
                    </motion.div>
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* --------------------------------------------------------------------
                STYLE 6: CLASSIC 3D WAX-SEAL HINGED ENVELOPE
                (Modern Ivory)
                -------------------------------------------------------------------- */}
            {architecture === 'classic-envelope' && (
              <motion.div
                initial={{ opacity: 0, y: 64, scale: 0.84, rotateX: 22, rotateY: -6 }}
                animate={{
                  opacity: isFinishing ? 0 : 1,
                  y: isFinishing ? 105 : isLifting ? 68 : 0,
                  scale: isFinishing ? 0.92 : 1,
                  rotateX: isLifting ? 8 : tilt.rx,
                  rotateY: isLifting ? 0 : tilt.ry,
                }}
                transition={{
                  duration: phase === 'sealed' ? 0.55 : 0.9,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{ transformStyle: 'preserve-3d' }}
                className={`relative w-full ${contained ? 'h-[224px]' : 'h-[252px] sm:h-[286px]'}`}
              >
                <motion.div
                  animate={
                    phase === 'sealed'
                      ? { y: [0, -6, 0], rotateZ: [-0.4, 0.4, -0.4] }
                      : { y: 0, rotateZ: 0 }
                  }
                  transition={{
                    duration: 4.5,
                    repeat: phase === 'sealed' ? Infinity : 0,
                    ease: 'easeInOut',
                  }}
                  style={{ transformStyle: 'preserve-3d' }}
                  className="relative h-full w-full"
                >
                  {/* LAYER 1 (z=-8px): Back Wall + Inner Liner */}
                  <div
                    style={{
                      background: palette.envBase,
                      transform: 'translateZ(-8px)',
                      boxShadow:
                        '0 34px 70px -16px rgba(0, 0, 0, 0.65), 0 12px 24px -8px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255,255,255,0.28)',
                    }}
                    className="absolute inset-0 z-10 rounded-[16px] border border-white/15"
                  >
                    <div
                      style={{
                        background: palette.linerBg,
                        backgroundImage: `radial-gradient(${palette.linerPatternColor} 1.4px, transparent 1.4px), radial-gradient(${palette.linerPatternColor} 1.4px, transparent 1.4px)`,
                        backgroundSize: '18px 18px',
                        backgroundPosition: '0 0, 9px 9px',
                      }}
                      className="absolute inset-2 rounded-[12px] opacity-95 shadow-inner"
                    />
                  </div>

                  {/* LAYER 2 (z=0px -> +18px): Rising Physical Wedding Card */}
                  <motion.div
                    initial={false}
                    animate={{
                      y: isFinishing
                        ? (contained ? -182 : -212)
                        : isLifting
                          ? contained
                            ? -148
                            : -178
                          : 6 - p * 38,
                      scale: isFinishing ? 1.08 : isLifting ? 1.02 : 0.94 + p * 0.04,
                      z: isFinishing ? 18 : 0,
                    }}
                    transition={
                      isDragging
                        ? dragTrans
                        : {
                            duration: isFinishing ? 0.48 : 0.95,
                            ease: [0.16, 1, 0.3, 1],
                          }
                    }
                    style={{
                      background: palette.cardBg,
                      borderColor: palette.cardBorder,
                      color: palette.cardText,
                      boxShadow: isLifting
                        ? `0 24px 60px -10px rgba(0,0,0,0.55), 0 0 38px ${palette.ambientGlow}`
                        : '0 6px 18px rgba(0,0,0,0.22)',
                    }}
                    className="absolute inset-x-3.5 bottom-3 top-2 z-[25] flex flex-col items-center justify-start overflow-hidden rounded-[12px] border-2 px-4 pb-3 pt-4 text-center sm:pt-5"
                  >
                    <div
                      style={{ borderColor: palette.cardBorder }}
                      className="pointer-events-none absolute inset-1.5 rounded-[8px] border opacity-45"
                    />
                    {renderInnerInvitationFace()}
                  </motion.div>

                  {/* LAYER 3 (z=+4px): Left & Right Side Flaps */}
                  <div
                    aria-hidden="true"
                    style={{
                      background: palette.envLeftFlap,
                      clipPath: 'polygon(0 0, 50% 54%, 0 100%)',
                      transform: 'translateZ(4px)',
                    }}
                    className="pointer-events-none absolute inset-0 z-30 rounded-l-[16px]"
                  />
                  <div
                    aria-hidden="true"
                    style={{
                      background: palette.envRightFlap,
                      clipPath: 'polygon(100% 0, 50% 54%, 100% 100%)',
                      transform: 'translateZ(4px)',
                    }}
                    className="pointer-events-none absolute inset-0 z-30 rounded-r-[16px]"
                  />

                  {/* LAYER 4 (z=+5px): Bottom Front Pocket Flap */}
                  <div
                    style={{
                      background: palette.envBottomFlap,
                      clipPath: 'polygon(0 100%, 0 42%, 50% 53%, 100% 42%, 100% 100%)',
                      transform: 'translateZ(5px)',
                    }}
                    className="pointer-events-none absolute inset-0 z-[32] rounded-b-[16px]"
                  >
                    <motion.div
                      aria-hidden="true"
                      animate={{ x: ['-120%', '220%'] }}
                      transition={{ duration: 4.8, repeat: Infinity, repeatDelay: 2.2, ease: 'easeInOut' }}
                      className="absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/18 to-transparent"
                    />
                  </div>

                  {/* Crease Lines (z=+6px) */}
                  <svg
                    viewBox="0 0 400 280"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    style={{ transform: 'translateZ(6px)' }}
                    className="pointer-events-none absolute inset-0 z-[34] h-full w-full"
                  >
                    <polyline
                      points="2,118 200,148 398,118"
                      fill="none"
                      stroke={palette.trimColor}
                      strokeWidth="1.4"
                      strokeOpacity="0.65"
                    />
                  </svg>

                  {/* Front Pocket Typography (z=+7px) */}
                  <div
                    style={{ color: palette.textOnEnv, transform: 'translateZ(7px)' }}
                    className="pointer-events-none absolute inset-x-4 bottom-4 z-[35] text-center sm:bottom-5"
                  >
                    <p
                      style={{ color: palette.accentText }}
                      className="text-[9px] font-bold uppercase tracking-[0.26em] opacity-90"
                    >
                      {initials}
                    </p>
                    <h2 className="mt-0.5 font-serif text-base font-semibold leading-tight tracking-tight text-balance sm:text-[22px]">
                      {groomName}
                      <span style={{ color: palette.trimColor }} className="mx-1.5 italic">
                        &amp;
                      </span>
                      {brideName}
                    </h2>
                    <p className="mt-0.5 text-[10px] font-medium tracking-[0.18em] opacity-75">
                      {weddingDateDisplay}
                    </p>
                  </div>

                  {/* LAYER 5 (z=+9px sealed -> -4px open): Hinged Top 3D Flap */}
                  <motion.div
                    initial={false}
                    animate={{
                      rotateX: isStarted ? -178 : -(p * 112),
                      z: isLifting ? -4 : 9,
                    }}
                    transition={
                      isDragging
                        ? dragTrans
                        : {
                            rotateX: {
                              duration: 0.88,
                              delay: isStarted ? 0.12 : 0,
                              ease: [0.22, 1, 0.36, 1],
                            },
                            z: { duration: 0.05 },
                          }
                    }
                    style={{
                      transformOrigin: 'top center',
                      transformStyle: 'preserve-3d',
                      zIndex: isLifting ? 14 : 40,
                    }}
                    className="pointer-events-none absolute inset-x-0 top-0 h-[58%]"
                  >
                    <div
                      style={{
                        background: palette.envTopFlap,
                        clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                      }}
                      className="absolute inset-0 rounded-t-[16px]"
                    >
                      <svg viewBox="0 0 400 170" preserveAspectRatio="none" className="h-full w-full">
                        <polyline
                          points="6,2 200,164 394,2"
                          fill="none"
                          stroke={palette.trimColor}
                          strokeWidth="2.2"
                          strokeOpacity="0.78"
                        />
                        <polyline
                          points="18,4 200,152 382,4"
                          fill="none"
                          stroke={palette.trimColor}
                          strokeWidth="0.9"
                          strokeDasharray="4 4"
                          strokeOpacity="0.55"
                        />
                      </svg>
                      <div
                        style={{ color: palette.accentText }}
                        className="absolute inset-x-0 top-4 flex flex-col items-center text-center sm:top-5"
                      >
                        <div className="flex items-center gap-2">
                          <span style={{ backgroundColor: palette.trimColor }} className="h-px w-7 opacity-65" />
                          {isMidnight ? <Star className="h-3 w-3 fill-current" /> : <Sparkles className="h-3 w-3" />}
                          <span style={{ backgroundColor: palette.trimColor }} className="h-px w-7 opacity-65" />
                        </div>
                        <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.28em]">
                          Trân Trọng Kính Mời
                        </span>
                      </div>
                    </div>

                    <div
                      style={{
                        background: palette.linerBg,
                        backgroundImage: `radial-gradient(${palette.linerPatternColor} 1.4px, transparent 1.4px), radial-gradient(${palette.linerPatternColor} 1.4px, transparent 1.4px)`,
                        backgroundSize: '16px 16px',
                        backgroundPosition: '0 0, 8px 8px',
                        clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                        transform: 'rotateX(180deg)',
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                      }}
                      className="absolute inset-0 rounded-t-[16px]"
                    />
                  </motion.div>

                  {/* LAYER 6 (z=+14px): Sculpted 3D Wax Seal Button with Pulsing Aura Ring */}
                  <div
                    style={{ transform: 'translate(-50%, -50%) translateZ(14px)' }}
                    className="absolute left-1/2 top-[54%] z-50"
                  >
                    {renderSparkleBurst()}
                    {phase === 'sealed' && (
                      <motion.span
                        aria-hidden="true"
                        animate={{ scale: [1, 1.42, 1.55], opacity: [0.6, 0.18, 0] }}
                        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
                        style={{ borderColor: palette.trimColor }}
                        className="pointer-events-none absolute inset-0 rounded-full border-2"
                      />
                    )}
                    <motion.div
                      animate={
                        isStarted
                          ? { scale: 1.35, y: -18, rotate: -16, opacity: 0 }
                          : isDragging
                            ? { scale: 1 + p * 0.14, y: -(p * 22), rotate: -(p * 12), opacity: 1 - p * 0.25 }
                            : { scale: [1, 1.06, 1], y: 0, rotate: 0, opacity: 1 }
                      }
                      transition={
                        isDragging
                          ? dragTrans
                          : isStarted
                            ? { duration: 0.36, ease: [0.22, 1, 0.36, 1] }
                            : { duration: 2.3, repeat: Infinity, ease: 'easeInOut' }
                      }
                      whileHover={phase === 'sealed' ? { scale: 1.08 } : undefined}
                      style={{
                        background: palette.waxOuter,
                        color: palette.waxText,
                        boxShadow: `0 12px 28px rgba(0,0,0,0.48), 0 0 26px ${palette.waxGlow}, inset 0 2px 3px rgba(255,255,255,0.55), inset 0 -3px 6px rgba(0,0,0,0.35)`,
                      }}
                      aria-label="Kéo dấu sáp lên để mở phong bì thiệp"
                      className="group relative flex h-[68px] w-[68px] cursor-grab items-center justify-center rounded-full active:cursor-grabbing sm:h-[76px] sm:w-[76px]"
                    >
                      <span
                        style={{
                          background: palette.waxInner,
                          boxShadow:
                            'inset 0 2px 5px rgba(0,0,0,0.35), inset 0 -1px 2px rgba(255,255,255,0.4)',
                        }}
                        className="flex h-[52px] w-[52px] items-center justify-center rounded-full border border-white/40 sm:h-[58px] sm:w-[58px]"
                      >
                        {renderWaxEmblem()}
                      </span>
                    </motion.div>
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* Realistic Floating 3D Floor Shadow */}
            <motion.div
              aria-hidden="true"
              animate={
                isStarted
                  ? { opacity: 0, scaleX: 0.7 }
                  : { opacity: [0.55, 0.38, 0.55], scaleX: [1, 0.92, 1] }
              }
              transition={{
                duration: isStarted ? 0.5 : 4.5,
                repeat: isStarted ? 0 : Infinity,
                ease: 'easeInOut',
              }}
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(0,0,0,0.58) 0%, rgba(0,0,0,0) 72%)',
              }}
              className="pointer-events-none mt-5 h-5 w-[78%] rounded-full blur-xs"
            />

            {/* Live Tactile Pull / Tear Progress Pill (appears dynamically while user drags!) */}
            {phase === 'sealed' && isDragging && p > 0.03 && (
              <div className="pointer-events-none mt-1 flex w-48 items-center gap-2 rounded-full border border-white/25 bg-black/50 px-3 py-1 backdrop-blur-md">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20">
                  <div
                    style={{
                      width: `${Math.min(100, Math.round((p / 0.58) * 100))}%`,
                      background: palette.trimColor,
                    }}
                    className="h-full rounded-full transition-[width] duration-75"
                  />
                </div>
                <span className="text-[10px] font-bold text-white/95">
                  {Math.min(100, Math.round((p / 0.58) * 100))}%
                </span>
              </div>
            )}
          </motion.div>

          {/* Bottom Controls: PIN Input + Open 3D Button */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{
              opacity: isStarted ? 0 : 1,
              y: isStarted ? 24 : 0,
            }}
            transition={{ duration: 0.5, delay: phase === 'sealed' ? 0.2 : 0 }}
            className={`relative z-20 mt-4 w-full ${
              contained ? 'max-w-[310px]' : 'max-w-[360px]'
            } text-center`}
          >
            {normalizedPasscode && (
              <div className="mb-3">
                <div
                  className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 backdrop-blur-md ${
                    pinError
                      ? 'border-rose-400 bg-rose-950/60 text-white'
                      : 'border-[#E8CFA0]/45 bg-black/40 text-white'
                  }`}
                >
                  <Lock className="h-3.5 w-3.5 shrink-0 text-[#E8CFA0]" />
                  <input
                    type="password"
                    value={pinInput}
                    onChange={(e) => onPinChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (onValidatePin()) {
                          triggerOpenSequence();
                        }
                      }
                    }}
                    placeholder="Nhập mã khóa thiệp riêng tư..."
                    className="w-full bg-transparent text-xs text-white outline-none placeholder:text-white/60"
                  />
                </div>
                {pinError && (
                  <p className="mt-1 text-[10px] font-semibold text-rose-300">
                    Mã khóa chưa đúng — vui lòng kiểm tra lại với gia chủ.
                  </p>
                )}
              </div>
            )}

            {/* Interactive Open CTA Button: supports both 1-tap open and tactile envelope drag */}
            <motion.button
              type="button"
              key={nudgeCount}
              onClick={() => {
                if (normalizedPasscode && !onValidatePin()) {
                  triggerGestureNudge();
                  return;
                }
                triggerOpenSequence();
              }}
              initial={nudgeCount > 0 ? { x: 0, scale: 1 } : false}
              animate={
                nudgeCount > 0
                  ? { x: [0, -7, 7, -5, 5, 0], scale: [1, 1.03, 1] }
                  : undefined
              }
              transition={{ duration: 0.45, ease: 'easeInOut' }}
              className={`luxury-shimmer-surface inline-flex min-h-[46px] w-full cursor-pointer select-none items-center justify-center gap-2 px-5 py-3 text-xs font-bold tracking-wide shadow-[0_12px_30px_rgba(0,0,0,0.35)] transition active:scale-[0.98] sm:text-sm ${palette.btnClass}`}
            >
              {normalizedPasscode ? (
                <Lock className="h-4 w-4 shrink-0" />
              ) : (
                <Sparkles className="h-4 w-4 shrink-0" />
              )}
              <span>
                {isDragging && p > 0.03
                  ? `Đang kéo mở... ${Math.min(100, Math.round((p / 0.62) * 100))}%`
                  : normalizedPasscode
                    ? `Nhập mã khóa rồi ${styleMeta.defaultBtn.toLowerCase()}`
                    : styleMeta.defaultBtn}
              </span>
            </motion.button>

            <p
              className={`mt-2.5 text-[11px] font-medium transition ${
                showDragHintToast ? 'font-bold text-[#FDE68A]' : 'text-white/80'
              }`}
            >
              {showDragHintToast
                ? `Hãy giữ & kéo trực tiếp trên phong bì phía trên nhé! (${styleMeta.hint})`
                : styleMeta.hint}
            </p>
          </motion.div>
          </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
