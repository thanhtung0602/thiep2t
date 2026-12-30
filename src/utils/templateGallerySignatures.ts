import {
  GalleryPhotoShapeOption,
  GalleryStyleOption,
  GalleryTransitionOption,
  TemplateCoverLayout,
} from '../types/wedding';

export type GalleryTransitionStyle =
  | 'cinema-glide'
  | 'vertical-elevator'
  | 'book-page-turn'
  | 'iris-circle-bloom'
  | 'curtain-split'
  | 'venetian-shutter'
  | 'polaroid-toss'
  | 'silk-crossfade'
  | 'tilt-card-3d'
  | 'diamond-unfold'
  | 'diagonal-sweep'
  | 'zoom-portal'
  | 'swing-pendulum'
  | 'accordion-fold'
  | 'cube-flip-3d'
  | 'blinds-shutter';

export interface GalleryPhotoShapeMeta {
  id: GalleryPhotoShapeOption;
  label: string;
  shortDesc: string;
}

export const GALLERY_PHOTO_SHAPE_OPTIONS: GalleryPhotoShapeMeta[] = [
  { id: 'auto', label: 'Theo kiểu Album', shortDesc: 'Tự phối dáng hài hòa' },
  { id: 'cathedral-arch', label: 'Vòm Cung Hoàng Gia', shortDesc: 'Đỉnh vòm cung thanh lịch' },
  { id: 'oval-cameo', label: 'Oval Ngọc Trai', shortDesc: 'Khung bầu dục cổ điển' },
  { id: 'heart-locket', label: 'Khung Trái Tim', shortDesc: 'Cắt hình trái tim lãng mạn' },
  { id: 'diamond-octagon', label: 'Kim Cương 8 Cạnh', shortDesc: 'Vát góc Art-Deco sang trọng' },
  { id: 'petal-bloom', label: 'Cánh Hoa Mềm', shortDesc: 'Bo góc cánh hoa bất đối xứng' },
  { id: 'scallop-stamp', label: 'Tem Thư Cổ Điển', shortDesc: 'Viền răng cưa tem bưu điện' },
  { id: 'polaroid-print', label: 'Polaroid Giấy Ảnh', shortDesc: 'Viền trắng in ảnh thủ công' },
  { id: 'film-cinema', label: 'Phim Nhựa 35mm', shortDesc: 'Đục lỗ thước phim điện ảnh' },
  { id: 'clover-quatrefoil', label: 'Khung Cánh Sen', shortDesc: 'Bo vòm nghệ thuật châu Âu' },
  { id: 'torn-paper', label: 'Giấy Xé Nghệ Thuật', shortDesc: 'Mép giấy xé tay tinh tế' },
];

export interface GalleryTransitionMeta {
  id: GalleryTransitionOption;
  label: string;
  shortDesc: string;
  tag: string;
}

export const GALLERY_TRANSITION_OPTIONS: GalleryTransitionMeta[] = [
  { id: 'auto', label: 'Theo kiểu Album', shortDesc: 'Tự chọn chuyển cảnh ăn ý', tag: 'Tự động' },
  { id: 'iris-circle-bloom', label: 'Nở Vòng Tròn Ánh Sáng', shortDesc: 'Mở bung vòng tròn từ tâm ảnh', tag: 'Nghệ thuật' },
  { id: 'curtain-split', label: 'Mở Rèm Đôi Lễ Đường', shortDesc: 'Tách màn từ giữa sang hai bên', tag: 'Sang trọng' },
  { id: 'book-page-turn', label: 'Lật Trang Sách 3D', shortDesc: 'Lật trang album cưới chân thật', tag: '3D' },
  { id: 'diamond-unfold', label: 'Nở Kim Cương Tỏa Sáng', shortDesc: 'Bung hình thoi pha lê rực rỡ', tag: 'Lộng lẫy' },
  { id: 'diagonal-sweep', label: 'Quét Chéo Điện Ảnh', shortDesc: 'Lướt vệt sáng chéo hé lộ ảnh', tag: 'Điện ảnh' },
  { id: 'polaroid-toss', label: 'Tung Ảnh Polaroid', shortDesc: 'Lật tung tấm cũ, thả tấm mới', tag: 'Tự nhiên' },
  { id: 'zoom-portal', label: 'Phóng Cổng Mơ Màng', shortDesc: 'Lấy nét mờ sang rõ kèm zoom', tag: 'Cinematic' },
  { id: 'vertical-elevator', label: 'Cuộn Thước Phim Dọc', shortDesc: 'Trượt dọc êm như cuộn phim', tag: 'Hiện đại' },
  { id: 'cube-flip-3d', label: 'Lật Khối 3D Pha Lê', shortDesc: 'Xoay 3D không gian đa chiều', tag: '3D' },
  { id: 'blinds-shutter', label: 'Cửa Chớp Nắng Sớm', shortDesc: 'Mở khe sáng dọc mềm mại', tag: 'Tinh tế' },
  { id: 'silk-crossfade', label: 'Tan Chảy Lụa Mềm', shortDesc: 'Hòa tan dịu dàng không gắt', tag: 'Nhẹ nhàng' },
];

export type GalleryFrameStyle =
  | 'bridal-gold-mat'
  | 'cathedral-arch'
  | 'polaroid-handwritten'
  | 'filmstrip-35mm'
  | 'imperial-lacquer'
  | 'museum-double-bevel'
  | 'oval-cameo'
  | 'vintage-postage-stamp'
  | 'neon-cyber-hud'
  | 'newspaper-broadsheet'
  | 'glass-frosted-card'
  | 'scroll-silk-rods'
  | 'heart-locket-frame'
  | 'botanical-wreath-frame'
  | 'film-projector-frame'
  | 'crystal-prism-frame'
  | 'champagne-mirror-frame'
  | 'editorial-gold-thin';

export type GalleryKenBurnsMotion =
  | 'zoom-in'
  | 'zoom-out'
  | 'pan-right'
  | 'pan-left'
  | 'pan-up'
  | 'breathe-soft';

export type GalleryIndicatorStyle =
  | 'gold-capsules'
  | 'story-bars'
  | 'numbered-chips'
  | 'diamond-dots'
  | 'minimal-fraction';

export type Gallery3DStageMode =
  | 'editorial-masonry-grid'
  | 'bento-collage-luxury'
  | 'arch-gallery-colonade'
  | 'polaroid-scrapbook-wall'
  | 'split-showcase-grid'
  | 'panoramic-ribbon-scroll'
  | 'vertical-story-reel'
  | 'film-reel-marquee'
  | 'luxury-spotlight-stage'
  | 'editorial-split-duo'
  | 'glass-gallery-floating'
  | 'cinema-widescreen-kenburns'
  | 'polaroid-atelier-table'
  | 'mirror-reflection-runway'
  | 'coverflow-3d'
  | 'fan-deck-arc'
  | 'stacked-depth-deck'
  | 'cylinder-orbit-3d'
  | 'tilted-polaroid-rail'
  | 'filmstrip-panorama'
  | 'book-spread-3d'
  | 'vertical-cascade-3d'
  | 'hanging-garland-wire'
  | 'vinyl-record-sleeve'
  | 'tinder-toss-stack'
  | 'prism-cube-flip'
  | 'ferris-wheel-arc'
  | 'magazine-flip-book'
  | 'diamond-carousel-3d'
  | 'accordion-zfold-wall';

export type GalleryStyleGroup = 'grid-modern' | 'editorial' | 'stage-3d';

export interface GalleryStyleOptionMeta {
  id: GalleryStyleOption;
  emoji: string;
  label: string;
  desc: string;
  group: GalleryStyleGroup;
  isNew?: boolean;
}

export const GALLERY_STYLE_OPTIONS: GalleryStyleOptionMeta[] = [
  {
    id: 'auto',
    emoji: '✨',
    label: 'Tự động theo mẫu',
    desc: 'Giữ nguyên kiểu Album mặc định hài hòa với phong cách thiệp đang chọn',
    group: 'editorial',
  },
  // === 8 BRAND-NEW MODERN & MULTI-PHOTO LUXURY GALLERY ARCHITECTURES ===
  {
    id: 'editorial-masonry-grid',
    emoji: '🧱',
    label: 'Lưới Nghệ Thuật Masonry',
    desc: 'Xếp so le cao thấp chuẩn studio ảnh cưới, hiện rõ toàn bộ khoảnh khắc ngay lập tức',
    group: 'grid-modern',
    isNew: true,
  },
  {
    id: 'bento-collage-luxury',
    emoji: '❖',
    label: 'Bento Collage Tạp Chí',
    desc: 'Bố cục ghép ô bất đối xứng sang trọng: 1 ảnh chủ đạo lớn cùng dàn ảnh phụ tinh gọn',
    group: 'grid-modern',
    isNew: true,
  },
  {
    id: 'arch-gallery-colonade',
    emoji: '🏛️',
    label: 'Hành Lang Vòm Kiến Trúc',
    desc: 'Các khung vòm cung viền vàng champagne thanh lịch như phòng tranh cưới châu Âu',
    group: 'grid-modern',
    isNew: true,
  },
  {
    id: 'polaroid-scrapbook-wall',
    emoji: '📌',
    label: 'Tường Ảnh Kỷ Niệm Polaroid',
    desc: 'Dán tường ảnh Polaroid trắng nghiêng nhẹ xen kẽ kèm băng keo ánh vàng cực lãng mạn',
    group: 'grid-modern',
    isNew: true,
  },
  {
    id: 'split-showcase-grid',
    emoji: '🖼️',
    label: 'Ảnh Chủ Đạo & Lưới Phụ',
    desc: 'Khung ảnh chính sắc nét phía trên kết hợp lưới ảnh nhỏ bên dưới, chạm là đổi ngay',
    group: 'grid-modern',
    isNew: true,
  },
  {
    id: 'panoramic-ribbon-scroll',
    emoji: '🎞️',
    label: 'Dải Triển Lãm Vuốt Ngang',
    desc: 'Khung ảnh đứng & vuông xen kẽ lướt ngang mượt tay trên điện thoại, rõ nét từng tấm',
    group: 'grid-modern',
    isNew: true,
  },
  {
    id: 'vertical-story-reel',
    emoji: '📱',
    label: 'Thước Phim Story Toàn Khung',
    desc: 'Kiểu Story hiện đại có thanh tiến trình, chạm trái/phải lật cảnh nhanh & dải xem trước',
    group: 'grid-modern',
    isNew: true,
  },
  {
    id: 'film-reel-marquee',
    emoji: '🎬',
    label: 'Cuộn Phim 35mm Trôi Mượt',
    desc: 'Dải phim cưới tự động trôi ngang êm dịu liên tục, tạm dừng khi chạm vào phóng to ảnh',
    group: 'grid-modern',
    isNew: true,
  },
  // === 6 EDITORIAL & CINEMA SPOTLIGHT ARCHITECTURES ===
  {
    id: 'luxury-spotlight-stage',
    emoji: '🌟',
    label: 'Spotlight Độc Bản & Thanh Ảnh',
    desc: 'Ảnh cưới lớn sắc nét trung tâm kèm thanh ảnh nhỏ nổi sang trọng bên dưới',
    group: 'editorial',
  },
  {
    id: 'editorial-split-duo',
    emoji: '📰',
    label: 'Tạp Chí Đôi Vogue Editorial',
    desc: 'Hiển thị cặp đôi 2 ảnh bất đối xứng chuẩn tạp chí thời trang cưới cao cấp',
    group: 'editorial',
  },
  {
    id: 'glass-gallery-floating',
    emoji: '🥂',
    label: 'Phòng Trưng Bày Kính Nổi',
    desc: 'Khung kính mờ ánh champagne tối giản chuẩn Apple / Cartier, rõ nét mọi chi tiết',
    group: 'editorial',
  },
  {
    id: 'cinema-widescreen-kenburns',
    emoji: '🎥',
    label: 'Màn Ảnh Rộng Điện Ảnh',
    desc: 'Khung ngang điện ảnh sang trọng chuyển cảnh mượt kèm zoom Ken Burns nghệ thuật',
    group: 'editorial',
  },
  {
    id: 'polaroid-atelier-table',
    emoji: '🎨',
    label: 'Bàn Ảnh Nghệ Thuật Atelier',
    desc: 'Bản in Fine-Art viền trắng nổi bật cùng hai ảnh xếp góc nghệ thuật phía sau',
    group: 'editorial',
  },
  {
    id: 'mirror-reflection-runway',
    emoji: '🪞',
    label: 'Sàn Diễn Phản Chiếu Gương',
    desc: 'Ảnh lướt mượt trên sàn diễn cao cấp với hiệu ứng bóng gương mờ bên dưới',
    group: 'editorial',
  },
  // === 16 CREATIVE 3D STAGE ARCHITECTURES ===
  {
    id: 'hanging-garland-wire',
    emoji: '💡',
    label: 'Dây đèn treo ảnh kẹp gỗ',
    desc: 'Dây đèn vàng uốn cong treo từng tấm ảnh bằng kẹp gỗ đung đưa lãng mạn',
    group: 'stage-3d',
  },
  {
    id: 'vinyl-record-sleeve',
    emoji: '💿',
    label: 'Đĩa than Vinyl quay nhạc',
    desc: 'Đĩa than đen xoay tròn ló ra sau bìa ảnh cưới đầy chất điện ảnh',
    group: 'stage-3d',
  },
  {
    id: 'tinder-toss-stack',
    emoji: '🃏',
    label: 'Xấp ảnh lật tung 3D',
    desc: 'Chồng ảnh xếp lớp tự nhiên, lật tung từng tấm bay vòng cung mượt mà',
    group: 'stage-3d',
  },
  {
    id: 'magazine-flip-book',
    emoji: '📖',
    label: 'Tạp chí cưới lật trang',
    desc: 'Hai trang tạp chí mở đôi có nếp gáy giữa, lật trang 3D tinh tế',
    group: 'stage-3d',
  },
  {
    id: 'prism-cube-flip',
    emoji: '🧊',
    label: 'Khối lập phương pha lê',
    desc: 'Ảnh xoay quanh các mặt khối lập phương 3D kèm ánh sáng lăng kính',
    group: 'stage-3d',
  },
  {
    id: 'ferris-wheel-arc',
    emoji: '🎡',
    label: 'Vòng quay ký ức 3D',
    desc: 'Các khung ảnh lướt theo vòng cung đu quay bầu trời mềm mại',
    group: 'stage-3d',
  },
  {
    id: 'diamond-carousel-3d',
    emoji: '💎',
    label: 'Bậc thang kim cương chéo',
    desc: 'Ảnh xếp tầng đi lên theo đường chéo sân khấu sang trọng',
    group: 'stage-3d',
  },
  {
    id: 'accordion-zfold-wall',
    emoji: '🗂️',
    label: 'Tường gấp Z-Fold triển lãm',
    desc: 'Khung ảnh xếp gấp chữ Z như phòng tranh nghệ thuật đương đại',
    group: 'stage-3d',
  },
  {
    id: 'coverflow-3d',
    emoji: '🎭',
    label: 'Coverflow 3D sân khấu',
    desc: 'Ảnh trung tâm lớn nổi bật, hai cánh ảnh nghiêng sâu 3D đối xứng',
    group: 'stage-3d',
  },
  {
    id: 'fan-deck-arc',
    emoji: '🌸',
    label: 'Xòe quạt cánh cung',
    desc: 'Các tấm ảnh xòe tròn mềm mại như cánh quạt cưới lãng mạn',
    group: 'stage-3d',
  },
  {
    id: 'stacked-depth-deck',
    emoji: '📚',
    label: 'Xếp lớp chiều sâu Lookbook',
    desc: 'Khung ảnh xếp tầng thu dần vào chiều sâu chuẩn tạp chí thời trang',
    group: 'stage-3d',
  },
  {
    id: 'cylinder-orbit-3d',
    emoji: '🌐',
    label: 'Vòng tròn 360° điện ảnh',
    desc: 'Ảnh xoay quanh vòm tròn 360 độ mềm mượt như rạp chiếu phim',
    group: 'stage-3d',
  },
  {
    id: 'tilted-polaroid-rail',
    emoji: '📸',
    label: 'Dải ảnh Polaroid lượn sóng',
    desc: 'Ảnh Polaroid nghiêng nhẹ nhấp nhô theo đường sóng tươi trẻ',
    group: 'stage-3d',
  },
  {
    id: 'filmstrip-panorama',
    emoji: '🎞️',
    label: 'Thước phim nhựa 35mm',
    desc: 'Dải phim nhựa chạy ngang liên tục đầy hoài niệm cổ điển',
    group: 'stage-3d',
  },
  {
    id: 'book-spread-3d',
    emoji: '📕',
    label: 'Album bìa cứng mở cánh',
    desc: 'Các trang ảnh nghiêng sâu như cuốn album cưới cao cấp',
    group: 'stage-3d',
  },
  {
    id: 'vertical-cascade-3d',
    emoji: '🌊',
    label: 'Thác ảnh 3D đa tầng',
    desc: 'Ảnh trôi nghiêng đa tầng theo trục X-Y độc đáo đầy chiều sâu',
    group: 'stage-3d',
  },
];

export interface TemplateGallerySignature {
  transition: GalleryTransitionStyle;
  frame: GalleryFrameStyle;
  kenBurns: GalleryKenBurnsMotion;
  indicator: GalleryIndicatorStyle;
  captionLabel: string;
  intervalMs: number;
}

export interface ResolvedTemplateGallerySignature extends TemplateGallerySignature {
  stageMode: Gallery3DStageMode;
  photoShape: Exclude<GalleryPhotoShapeOption, 'auto'>;
  activeTransition: Exclude<GalleryTransitionOption, 'auto'>;
}

/**
 * 1-to-1 UNIQUE single-photo album showcase choreography for ALL 67 templates.
 * Every single template has a strictly UNIQUE (transition, frame) pair — ZERO duplicates!
 */
export const TEMPLATE_GALLERY_SIGNATURES: Record<
  TemplateCoverLayout,
  TemplateGallerySignature
> = {
  // === 12 CORE CLASSIC CATALOG TEMPLATES ===
  'envelope-olive': {
    transition: 'polaroid-toss',
    frame: 'polaroid-handwritten',
    kenBurns: 'zoom-out',
    indicator: 'gold-capsules',
    captionLabel: 'Vườn Ô-Liu Tình Yêu',
    intervalMs: 4200,
  },
  'arch-crimson': {
    transition: 'curtain-split',
    frame: 'imperial-lacquer',
    kenBurns: 'zoom-in',
    indicator: 'diamond-dots',
    captionLabel: 'Hỷ Sự Nhung Đỏ',
    intervalMs: 4400,
  },
  'minimal-lily': {
    transition: 'silk-crossfade',
    frame: 'museum-double-bevel',
    kenBurns: 'pan-right',
    indicator: 'minimal-fraction',
    captionLabel: 'Fine Art Bách Hợp',
    intervalMs: 4500,
  },
  'song-hy-arch': {
    transition: 'book-page-turn',
    frame: 'cathedral-arch',
    kenBurns: 'breathe-soft',
    indicator: 'numbered-chips',
    captionLabel: 'Song Hỷ Lâm Môn',
    intervalMs: 4300,
  },
  'heritage-gold': {
    transition: 'diamond-unfold',
    frame: 'bridal-gold-mat',
    kenBurns: 'zoom-out',
    indicator: 'diamond-dots',
    captionLabel: 'Dấu Ấn Hoàng Kim',
    intervalMs: 4400,
  },
  'arch-ivory': {
    transition: 'iris-circle-bloom',
    frame: 'cathedral-arch',
    kenBurns: 'pan-up',
    indicator: 'gold-capsules',
    captionLabel: 'Khung Vòm Ngà Voi',
    intervalMs: 4300,
  },
  'polaroid-editorial': {
    transition: 'swing-pendulum',
    frame: 'polaroid-handwritten',
    kenBurns: 'pan-left',
    indicator: 'numbered-chips',
    captionLabel: 'Ký Ức Polaroid',
    intervalMs: 4100,
  },
  'calligraphy-crimson': {
    transition: 'vertical-elevator',
    frame: 'scroll-silk-rods',
    kenBurns: 'pan-up',
    indicator: 'minimal-fraction',
    captionLabel: 'Thư Pháp Đỏ Son',
    intervalMs: 4500,
  },
  'sage-lotus': {
    transition: 'silk-crossfade',
    frame: 'oval-cameo',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: 'Sen Xanh Thanh Khiết',
    intervalMs: 4400,
  },
  'calligraphy-emerald': {
    transition: 'diamond-unfold',
    frame: 'museum-double-bevel',
    kenBurns: 'zoom-in',
    indicator: 'diamond-dots',
    captionLabel: 'Lục Bảo Thượng Lưu',
    intervalMs: 4400,
  },
  'midnight-gala': {
    transition: 'zoom-portal',
    frame: 'filmstrip-35mm',
    kenBurns: 'zoom-out',
    indicator: 'story-bars',
    captionLabel: 'Đêm Tiệc Điện Ảnh',
    intervalMs: 4200,
  },
  'santorini-arch': {
    transition: 'cinema-glide',
    frame: 'cathedral-arch',
    kenBurns: 'pan-right',
    indicator: 'story-bars',
    captionLabel: 'Biển Xanh Santorini',
    intervalMs: 4100,
  },

  // === 15 EXTRA EDITORIAL / LUXURY / DESTINATION TEMPLATES ===
  'newspaper-vogue': {
    transition: 'accordion-fold',
    frame: 'newspaper-broadsheet',
    kenBurns: 'pan-left',
    indicator: 'numbered-chips',
    captionLabel: 'Trang Ảnh Độc Quyền',
    intervalMs: 4300,
  },
  'wax-seal-kraft': {
    transition: 'book-page-turn',
    frame: 'vintage-postage-stamp',
    kenBurns: 'zoom-out',
    indicator: 'minimal-fraction',
    captionLabel: 'Thư Tay Giấy Kraft',
    intervalMs: 4400,
  },
  'window-frame-cream': {
    transition: 'venetian-shutter',
    frame: 'cathedral-arch',
    kenBurns: 'zoom-in',
    indicator: 'gold-capsules',
    captionLabel: 'Khung Cửa Nắng Sớm',
    intervalMs: 4300,
  },
  'terracotta-boho': {
    transition: 'diagonal-sweep',
    frame: 'vintage-postage-stamp',
    kenBurns: 'pan-right',
    indicator: 'diamond-dots',
    captionLabel: 'Hoàng Hôn Đất Nung',
    intervalMs: 4200,
  },
  'lavender-blush': {
    transition: 'iris-circle-bloom',
    frame: 'oval-cameo',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: 'Oải Hương Provence',
    intervalMs: 4400,
  },
  'double-happiness-ivory': {
    transition: 'curtain-split',
    frame: 'bridal-gold-mat',
    kenBurns: 'pan-up',
    indicator: 'numbered-chips',
    captionLabel: 'Song Hỷ Tối Giản',
    intervalMs: 4300,
  },
  'split-vertical-noir': {
    transition: 'venetian-shutter',
    frame: 'newspaper-broadsheet',
    kenBurns: 'zoom-out',
    indicator: 'minimal-fraction',
    captionLabel: 'Bản Đen Trắng Haute',
    intervalMs: 4200,
  },
  'ribbon-champagne': {
    transition: 'silk-crossfade',
    frame: 'bridal-gold-mat',
    kenBurns: 'zoom-in',
    indicator: 'gold-capsules',
    captionLabel: 'Ruy-Băng Champagne',
    intervalMs: 4500,
  },
  'golden-circle-velvet': {
    transition: 'iris-circle-bloom',
    frame: 'bridal-gold-mat',
    kenBurns: 'breathe-soft',
    indicator: 'diamond-dots',
    captionLabel: 'Hào Quang Nhung Vàng',
    intervalMs: 4400,
  },
  'tropical-palm': {
    transition: 'diagonal-sweep',
    frame: 'polaroid-handwritten',
    kenBurns: 'pan-right',
    indicator: 'story-bars',
    captionLabel: 'Kỳ Nghỉ Nhiệt Đới',
    intervalMs: 4100,
  },
  'film-strip-retro': {
    transition: 'cinema-glide',
    frame: 'filmstrip-35mm',
    kenBurns: 'pan-left',
    indicator: 'numbered-chips',
    captionLabel: 'Cuộn Phim 35mm Retro',
    intervalMs: 4000,
  },
  'royal-blue-silver': {
    transition: 'tilt-card-3d',
    frame: 'museum-double-bevel',
    kenBurns: 'zoom-out',
    indicator: 'diamond-dots',
    captionLabel: 'Sapphire Ánh Bạc',
    intervalMs: 4300,
  },
  'peach-blossom-tet': {
    transition: 'swing-pendulum',
    frame: 'scroll-silk-rods',
    kenBurns: 'zoom-in',
    indicator: 'gold-capsules',
    captionLabel: 'Sắc Đào Ngày Xuân',
    intervalMs: 4300,
  },
  'coffee-espresso': {
    transition: 'vertical-elevator',
    frame: 'vintage-postage-stamp',
    kenBurns: 'pan-up',
    indicator: 'minimal-fraction',
    captionLabel: 'Hương Cà Phê Ấm Áp',
    intervalMs: 4400,
  },
  'glass-blur-modern': {
    transition: 'zoom-portal',
    frame: 'glass-frosted-card',
    kenBurns: 'breathe-soft',
    indicator: 'story-bars',
    captionLabel: 'Kính Mờ Hiện Đại',
    intervalMs: 4100,
  },

  // === 8 GEN Z / ANIME / CHIBI TEMPLATES ===
  'chibi-couple-sticker': {
    transition: 'polaroid-toss',
    frame: 'glass-frosted-card',
    kenBurns: 'zoom-in',
    indicator: 'story-bars',
    captionLabel: 'Album Sticker Đáng Yêu',
    intervalMs: 3900,
  },
  'anime-sakura-sky': {
    transition: 'diagonal-sweep',
    frame: 'glass-frosted-card',
    kenBurns: 'pan-right',
    indicator: 'gold-capsules',
    captionLabel: 'Bầu Trời Anh Đào',
    intervalMs: 4200,
  },
  'manga-panel-story': {
    transition: 'book-page-turn',
    frame: 'newspaper-broadsheet',
    kenBurns: 'zoom-out',
    indicator: 'numbered-chips',
    captionLabel: 'Trang Truyện Tình Yêu',
    intervalMs: 4000,
  },
  'genz-y2k-cd': {
    transition: 'tilt-card-3d',
    frame: 'neon-cyber-hud',
    kenBurns: 'zoom-in',
    indicator: 'story-bars',
    captionLabel: 'Y2K Chrome Track',
    intervalMs: 3800,
  },
  'genz-ig-story': {
    transition: 'cinema-glide',
    frame: 'glass-frosted-card',
    kenBurns: 'pan-up',
    indicator: 'story-bars',
    captionLabel: 'Story Đám Cưới Hot',
    intervalMs: 3700,
  },
  'chibi-tea-ceremony': {
    transition: 'swing-pendulum',
    frame: 'imperial-lacquer',
    kenBurns: 'breathe-soft',
    indicator: 'diamond-dots',
    captionLabel: 'Lễ Gia Tiên Chibi',
    intervalMs: 4200,
  },
  'webtoon-pastel-chat': {
    transition: 'vertical-elevator',
    frame: 'glass-frosted-card',
    kenBurns: 'pan-left',
    indicator: 'gold-capsules',
    captionLabel: 'Khung Hình Webtoon',
    intervalMs: 4000,
  },
  'genz-vinyl-playlist': {
    transition: 'iris-circle-bloom',
    frame: 'neon-cyber-hud',
    kenBurns: 'zoom-out',
    indicator: 'minimal-fraction',
    captionLabel: 'Bìa Đĩa Tình Yêu',
    intervalMs: 4000,
  },

  // === 6 BIRTHDAY TEMPLATES ===
  'birthday-pastel-balloon': {
    transition: 'swing-pendulum',
    frame: 'oval-cameo',
    kenBurns: 'zoom-in',
    indicator: 'gold-capsules',
    captionLabel: 'Khoảnh Khắc Tuổi Mới',
    intervalMs: 3900,
  },
  'birthday-kids-chibi': {
    transition: 'polaroid-toss',
    frame: 'vintage-postage-stamp',
    kenBurns: 'breathe-soft',
    indicator: 'numbered-chips',
    captionLabel: 'Album Đáng Yêu Của Bé',
    intervalMs: 3900,
  },
  'birthday-floral-brunch': {
    transition: 'silk-crossfade',
    frame: 'cathedral-arch',
    kenBurns: 'pan-right',
    indicator: 'gold-capsules',
    captionLabel: 'Tiệc Trà Hoa Vườn',
    intervalMs: 4300,
  },
  'birthday-champagne-gala': {
    transition: 'curtain-split',
    frame: 'museum-double-bevel',
    kenBurns: 'zoom-out',
    indicator: 'diamond-dots',
    captionLabel: 'Dạ Tiệc Champagne',
    intervalMs: 4200,
  },
  'birthday-rose-couture': {
    transition: 'accordion-fold',
    frame: 'bridal-gold-mat',
    kenBurns: 'pan-left',
    indicator: 'minimal-fraction',
    captionLabel: 'Tạp Chí Hoa Hồng',
    intervalMs: 4200,
  },
  'birthday-y2k-neon': {
    transition: 'zoom-portal',
    frame: 'neon-cyber-hud',
    kenBurns: 'zoom-in',
    indicator: 'story-bars',
    captionLabel: 'Neon VIP Party',
    intervalMs: 3800,
  },

  // === 6 CARTOON CHARACTER TEMPLATES ===
  'cartoon-robocat-door': {
    transition: 'zoom-portal',
    frame: 'cathedral-arch',
    kenBurns: 'zoom-out',
    indicator: 'story-bars',
    captionLabel: 'Cánh Cửa Kỷ Niệm',
    intervalMs: 4000,
  },
  'cartoon-pirate-wanted': {
    transition: 'accordion-fold',
    frame: 'vintage-postage-stamp',
    kenBurns: 'pan-right',
    indicator: 'numbered-chips',
    captionLabel: 'Hải Trình Kho Báu',
    intervalMs: 4000,
  },
  'cartoon-forest-spirit': {
    transition: 'silk-crossfade',
    frame: 'vintage-postage-stamp',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: 'Khu Rừng Cổ Tích',
    intervalMs: 4400,
  },
  'cartoon-magic-moon': {
    transition: 'diamond-unfold',
    frame: 'oval-cameo',
    kenBurns: 'zoom-in',
    indicator: 'diamond-dots',
    captionLabel: 'Ánh Trăng Phép Màu',
    intervalMs: 4200,
  },
  'cartoon-electric-cute': {
    transition: 'diagonal-sweep',
    frame: 'neon-cyber-hud',
    kenBurns: 'pan-left',
    indicator: 'story-bars',
    captionLabel: 'Tia Chớp Năng Lượng',
    intervalMs: 3800,
  },
  'cartoon-birthday-party': {
    transition: 'tilt-card-3d',
    frame: 'polaroid-handwritten',
    kenBurns: 'zoom-out',
    indicator: 'numbered-chips',
    captionLabel: 'Tiệc Vui Hoạt Hình',
    intervalMs: 3900,
  },

  // === 4 VIRAL GEN Z SLANG TEMPLATES ===
  'genz-het-e-bill': {
    transition: 'vertical-elevator',
    frame: 'newspaper-broadsheet',
    kenBurns: 'pan-up',
    indicator: 'numbered-chips',
    captionLabel: 'Hóa Đơn Thoát Ế',
    intervalMs: 3900,
  },
  'genz-breaking-news': {
    transition: 'cinema-glide',
    frame: 'newspaper-broadsheet',
    kenBurns: 'zoom-in',
    indicator: 'story-bars',
    captionLabel: 'Ảnh Nóng Hiện Trường',
    intervalMs: 3800,
  },
  'genz-meme-groupchat': {
    transition: 'polaroid-toss',
    frame: 'neon-cyber-hud',
    kenBurns: 'pan-right',
    indicator: 'story-bars',
    captionLabel: 'Kèo Cưới Hội Bạn Thân',
    intervalMs: 3800,
  },
  'genz-concert-slay': {
    transition: 'venetian-shutter',
    frame: 'neon-cyber-hud',
    kenBurns: 'zoom-out',
    indicator: 'diamond-dots',
    captionLabel: 'Sân Khấu Đêm Cưới',
    intervalMs: 3900,
  },

  // === 24 VIETNAMESE HERITAGE & BESPOKE WATERCOLOR TEMPLATES ===
  'vn-vuon-hoa-hong-phai': {
    transition: 'tilt-card-3d',
    frame: 'botanical-wreath-frame',
    kenBurns: 'breathe-soft',
    indicator: 'minimal-fraction',
    captionLabel: 'Vườn Hoa Hồng Phai',
    intervalMs: 3600,
  },
  'vn-khuynh-diep-suong-mai': {
    transition: 'curtain-split',
    frame: 'cathedral-arch',
    kenBurns: 'zoom-in',
    indicator: 'minimal-fraction',
    captionLabel: 'Khuynh Diệp Sương Mai',
    intervalMs: 3800,
  },
  'vn-nang-som-champagne': {
    transition: 'book-page-turn',
    frame: 'champagne-mirror-frame',
    kenBurns: 'pan-right',
    indicator: 'gold-capsules',
    captionLabel: 'Nắng Sớm Champagne',
    intervalMs: 3700,
  },
  'vn-suong-tim-oai-huong': {
    transition: 'iris-circle-bloom',
    frame: 'oval-cameo',
    kenBurns: 'breathe-soft',
    indicator: 'minimal-fraction',
    captionLabel: 'Sương Tím Ngọc Trai',
    intervalMs: 3900,
  },
  'vn-thanh-am-xanh-su': {
    transition: 'cinema-glide',
    frame: 'museum-double-bevel',
    kenBurns: 'zoom-out',
    indicator: 'minimal-fraction',
    captionLabel: 'Thanh Âm Xanh Sứ',
    intervalMs: 3800,
  },
  'vn-hoang-gia-do-ruou': {
    transition: 'book-page-turn',
    frame: 'imperial-lacquer',
    kenBurns: 'zoom-in',
    indicator: 'gold-capsules',
    captionLabel: 'Hoàng Gia Đỏ Rượu Vang',
    intervalMs: 3600,
  },
  'vn-luc-bao-vang-dong': {
    transition: 'curtain-split',
    frame: 'champagne-mirror-frame',
    kenBurns: 'pan-right',
    indicator: 'gold-capsules',
    captionLabel: 'Ngọc Lục Bảo Vàng Đồng',
    intervalMs: 3700,
  },
  'vn-hong-dao-anh-nhu': {
    transition: 'iris-circle-bloom',
    frame: 'cathedral-arch',
    kenBurns: 'breathe-soft',
    indicator: 'minimal-fraction',
    captionLabel: 'Hồng Đào Kem Ánh Nhũ',
    intervalMs: 3600,
  },
  'vn-hien-dai-ky-uc-film': {
    transition: 'cinema-glide',
    frame: 'filmstrip-35mm',
    kenBurns: 'pan-left',
    indicator: 'minimal-fraction',
    captionLabel: '35mm Film Contact Sheet',
    intervalMs: 3600,
  },
  'vn-hien-dai-bo-bien-xanh': {
    transition: 'silk-crossfade',
    frame: 'glass-frosted-card',
    kenBurns: 'pan-right',
    indicator: 'minimal-fraction',
    captionLabel: 'Coastal Modern Gallery',
    intervalMs: 3600,
  },
  'vn-hien-dai-dia-than-tinh-yeu': {
    transition: 'iris-circle-bloom',
    frame: 'polaroid-handwritten',
    kenBurns: 'breathe-soft',
    indicator: 'minimal-fraction',
    captionLabel: 'Vinyl Indie Sessions',
    intervalMs: 3700,
  },
  'vn-giay-moc-toi-gian': {
    transition: 'silk-crossfade',
    frame: 'botanical-wreath-frame',
    kenBurns: 'breathe-soft',
    indicator: 'minimal-fraction',
    captionLabel: 'Sương Rêu Bắc Âu',
    intervalMs: 4200,
  },
  'vn-cam-thach-hoang-kim': {
    transition: 'silk-crossfade',
    frame: 'editorial-gold-thin',
    kenBurns: 'zoom-in',
    indicator: 'minimal-fraction',
    captionLabel: 'Cẩm Thạch Hoàng Kim',
    intervalMs: 4100,
  },
  'vn-duyen-tram-nam': {
    transition: 'silk-crossfade',
    frame: 'editorial-gold-thin',
    kenBurns: 'breathe-soft',
    indicator: 'minimal-fraction',
    captionLabel: 'Duyên Trăm Năm',
    intervalMs: 4300,
  },
  'vn-do-hong-gap-ba': {
    transition: 'accordion-fold',
    frame: 'imperial-lacquer',
    kenBurns: 'zoom-in',
    indicator: 'gold-capsules',
    captionLabel: 'Hỷ Thiệp Đỏ Hồng',
    intervalMs: 4300,
  },
  'vn-canh-luon-tinh-khoi': {
    transition: 'vertical-elevator',
    frame: 'bridal-gold-mat',
    kenBurns: 'pan-up',
    indicator: 'minimal-fraction',
    captionLabel: 'Cánh Lượn Tinh Khôi',
    intervalMs: 4400,
  },
  'vn-kinh-mo-rung-thong': {
    transition: 'cinema-glide',
    frame: 'editorial-gold-thin',
    kenBurns: 'pan-left',
    indicator: 'minimal-fraction',
    captionLabel: 'Cánh Lượn Rừng Thông',
    intervalMs: 4200,
  },
  'vn-kinh-mo-hoang-hon': {
    transition: 'silk-crossfade',
    frame: 'champagne-mirror-frame',
    kenBurns: 'zoom-in',
    indicator: 'minimal-fraction',
    captionLabel: 'Cánh Lượn Hoàng Hôn',
    intervalMs: 4300,
  },
  'vn-doi-thien-nga-rococo': {
    transition: 'iris-circle-bloom',
    frame: 'oval-cameo',
    kenBurns: 'zoom-in',
    indicator: 'minimal-fraction',
    captionLabel: 'Vườn Hồng Đôi Thiên Nga',
    intervalMs: 4200,
  },
  'vn-lua-trang-hoa-bi': {
    transition: 'diamond-unfold',
    frame: 'bridal-gold-mat',
    kenBurns: 'breathe-soft',
    indicator: 'minimal-fraction',
    captionLabel: 'Lụa Trắng Hoa Bi & Sáp Vàng',
    intervalMs: 4300,
  },
  'vn-thiep-giay-lua-ngoc-trai': {
    transition: 'polaroid-toss',
    frame: 'polaroid-handwritten',
    kenBurns: 'breathe-soft',
    indicator: 'minimal-fraction',
    captionLabel: 'Ký Ức Flat-Lay Lụa Ngọc Trai',
    intervalMs: 4200,
  },
  'vn-thiep-olive-dia-than': {
    transition: 'polaroid-toss',
    frame: 'polaroid-handwritten',
    kenBurns: 'breathe-soft',
    indicator: 'minimal-fraction',
    captionLabel: 'Ký Ức Ô-Liu & Đĩa Than',
    intervalMs: 4200,
  },
  'vn-nhung-do-hop-nhan-3d': {
    transition: 'book-page-turn',
    frame: 'bridal-gold-mat',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: 'Khoảnh Khắc Nhung Đỏ Hoàng Gia',
    intervalMs: 4400,
  },
  'vn-vuon-hong-nang-mai': {
    transition: 'silk-crossfade',
    frame: 'bridal-gold-mat',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: 'Khoảnh Khắc Vườn Hồng Nắng Mai',
    intervalMs: 4400,
  },
  'vn-vom-hoa-hong-dao-anh-kim': {
    transition: 'silk-crossfade',
    frame: 'bridal-gold-mat',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: 'Khoảnh Khắc Vòm Hoa Hồng Đào',
    intervalMs: 4400,
  },
  'vn-thach-anh-ngoc-trai-cam-thach': {
    transition: 'tilt-card-3d',
    frame: 'bridal-gold-mat',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: 'Khoảnh Khắc Thạch Anh & Ngọc Trai',
    intervalMs: 4400,
  },
  'vn-khien-hoang-gia-tua-rua-lua': {
    transition: 'iris-circle-bloom',
    frame: 'cathedral-arch',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: 'Khoảnh Khắc Huy Hiệu Hoàng Gia',
    intervalMs: 4300,
  },
  'vn-ngoc-trai-anh-nang-save-our-date': {
    transition: 'silk-crossfade',
    frame: 'editorial-gold-thin',
    kenBurns: 'breathe-soft',
    indicator: 'minimal-fraction',
    captionLabel: 'Khoảnh Khắc Ngọc Trai Ánh Nắng',
    intervalMs: 4300,
  },
  'vn-kraft-day-day-we-say-yes': {
    transition: 'iris-circle-bloom',
    frame: 'bridal-gold-mat',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: 'Khoảnh Khắc We Say Yes',
    intervalMs: 4300,
  },
  'vn-hong-dao-hoa-anemone-luc-giac': {
    transition: 'iris-circle-bloom',
    frame: 'cathedral-arch',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: 'Khoảnh Khắc Hồng Đào & Anemone',
    intervalMs: 4200,
  },
  'vn-hong-phan-co-dau-mau-nuoc': {
    transition: 'iris-circle-bloom',
    frame: 'cathedral-arch',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: 'Khoảnh Khắc Hồng Phấn Màu Nước',
    intervalMs: 4200,
  },
  'vn-bao-cuoi-the-wedding-post': {
    transition: 'book-page-turn',
    frame: 'newspaper-broadsheet',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: 'Khoảnh Khắc The Wedding Post',
    intervalMs: 4200,
  },
  'vn-no-lua-trang-co-hoa-toi-gian': {
    transition: 'silk-crossfade',
    frame: 'editorial-gold-thin',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: 'Khoảnh Khắc Tối Giản Tinh Khôi',
    intervalMs: 4200,
  },
  'vn-do-ruou-khung-da-giac-hoa-hong': {
    transition: 'tilt-card-3d',
    frame: 'editorial-gold-thin',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: 'Khoảnh Khắc Đỏ Rượu Vàng Hồng',
    intervalMs: 4200,
  },
  'vn-hoa-mau-don-vuon-xuan': {
    transition: 'curtain-split',
    frame: 'oval-cameo',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: 'Mẫu Đơn Vườn Xuân',
    intervalMs: 4400,
  },
  'vn-bach-hop-khung-vang': {
    transition: 'book-page-turn',
    frame: 'bridal-gold-mat',
    kenBurns: 'zoom-out',
    indicator: 'diamond-dots',
    captionLabel: 'Bách Hợp Khung Vàng',
    intervalMs: 4400,
  },
  'vn-hoa-xanh-navy': {
    transition: 'cinema-glide',
    frame: 'museum-double-bevel',
    kenBurns: 'pan-right',
    indicator: 'minimal-fraction',
    captionLabel: 'Hoa Xanh Thanh Lịch',
    intervalMs: 4300,
  },
  'vn-vu-quy-hoa-hong': {
    transition: 'diagonal-sweep',
    frame: 'imperial-lacquer',
    kenBurns: 'zoom-in',
    indicator: 'diamond-dots',
    captionLabel: 'Vu Quy Hoa Hồng',
    intervalMs: 4300,
  },
  'vn-trau-cau-xanh': {
    transition: 'venetian-shutter',
    frame: 'scroll-silk-rods',
    kenBurns: 'pan-left',
    indicator: 'gold-capsules',
    captionLabel: 'Trầu Cau Nghĩa Tình',
    intervalMs: 4400,
  },
  'vn-sen-hong-thuan-viet': {
    transition: 'iris-circle-bloom',
    frame: 'scroll-silk-rods',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: 'Sen Hồng Thuần Việt',
    intervalMs: 4400,
  },
  'vn-ao-dai-do-son': {
    transition: 'tilt-card-3d',
    frame: 'imperial-lacquer',
    kenBurns: 'pan-up',
    indicator: 'numbered-chips',
    captionLabel: 'Tà Áo Dài Đỏ Son',
    intervalMs: 4300,
  },
  'vn-tre-ngoc-lang-que': {
    transition: 'cinema-glide',
    frame: 'scroll-silk-rods',
    kenBurns: 'pan-right',
    indicator: 'minimal-fraction',
    captionLabel: 'Trúc Xanh Phố Cổ',
    intervalMs: 4400,
  },
  'vn-hoa-mai-nam-bo': {
    transition: 'diamond-unfold',
    frame: 'imperial-lacquer',
    kenBurns: 'zoom-out',
    indicator: 'diamond-dots',
    captionLabel: 'Sắc Mai Vàng Nam Bộ',
    intervalMs: 4300,
  },
  'vn-dong-son-lac-viet': {
    transition: 'venetian-shutter',
    frame: 'museum-double-bevel',
    kenBurns: 'zoom-in',
    indicator: 'numbered-chips',
    captionLabel: 'Hào Khí Đông Sơn',
    intervalMs: 4400,
  },
  'vn-cung-dinh-hue': {
    transition: 'curtain-split',
    frame: 'scroll-silk-rods',
    kenBurns: 'breathe-soft',
    indicator: 'diamond-dots',
    captionLabel: 'Cố Đô Cung Đình Huế',
    intervalMs: 4500,
  },
  'vn-long-phung-son-mai': {
    transition: 'zoom-portal',
    frame: 'imperial-lacquer',
    kenBurns: 'zoom-out',
    indicator: 'diamond-dots',
    captionLabel: 'Long Phụng Sơn Mài',
    intervalMs: 4400,
  },
  'vn-den-long-hoi-an': {
    transition: 'tilt-card-3d',
    frame: 'scroll-silk-rods',
    kenBurns: 'pan-left',
    indicator: 'gold-capsules',
    captionLabel: 'Đèn Lồng Đêm Hội An',
    intervalMs: 4300,
  },
  'vn-cuon-thu-hoang-gia': {
    transition: 'book-page-turn',
    frame: 'scroll-silk-rods',
    kenBurns: 'zoom-in',
    indicator: 'minimal-fraction',
    captionLabel: 'Cuốn Thư Hoàng Gia',
    intervalMs: 4500,
  },
  'vn-lua-nang-nhan-kim-cuong': {
    transition: 'silk-crossfade',
    frame: 'editorial-gold-thin',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: 'Lụa Nắng • Khoảnh Khắc Chung Đôi',
    intervalMs: 4400,
  },
  'vn-so-tay-ve-tay-lets-get-married': {
    transition: 'polaroid-toss',
    frame: 'polaroid-handwritten',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: "Let's Get Married • Polaroid",
    intervalMs: 4400,
  },
  'vn-o-liu-nhung-do-italian-old-money': {
    transition: 'silk-crossfade',
    frame: 'editorial-gold-thin',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: 'Italian Old Money • Villa Olive',
    intervalMs: 4400,
  },
  'vn-to-duyen-xanh-hoa-rum-lua': {
    transition: 'silk-crossfade',
    frame: 'editorial-gold-thin',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: 'Tơ Duyên Xanh • Hoa Rum Trắng',
    intervalMs: 4300,
  },
};

const ALL_22_STAGE_MODES: Gallery3DStageMode[] = [
  'editorial-masonry-grid',
  'bento-collage-luxury',
  'arch-gallery-colonade',
  'polaroid-scrapbook-wall',
  'split-showcase-grid',
  'panoramic-ribbon-scroll',
  'vertical-story-reel',
  'film-reel-marquee',
  'luxury-spotlight-stage',
  'editorial-split-duo',
  'glass-gallery-floating',
  'cinema-widescreen-kenburns',
  'polaroid-atelier-table',
  'mirror-reflection-runway',
  'hanging-garland-wire',
  'vinyl-record-sleeve',
  'tinder-toss-stack',
  'magazine-flip-book',
  'prism-cube-flip',
  'ferris-wheel-arc',
  'diamond-carousel-3d',
  'accordion-zfold-wall',
  'coverflow-3d',
  'fan-deck-arc',
  'stacked-depth-deck',
  'cylinder-orbit-3d',
  'tilted-polaroid-rail',
  'filmstrip-panorama',
  'book-spread-3d',
  'vertical-cascade-3d',
];

const CURATED_NEW_STAGE_OVERRIDES: Partial<Record<TemplateCoverLayout, Gallery3DStageMode>> = {
  'vn-lua-trang-hoa-bi': 'split-showcase-grid',
  'vn-thiep-giay-lua-ngoc-trai': 'polaroid-scrapbook-wall',
  'vn-thiep-olive-dia-than': 'polaroid-scrapbook-wall',
  'vn-nhung-do-hop-nhan-3d': 'arch-gallery-colonade',
  'vn-vuon-hong-nang-mai': 'editorial-masonry-grid',
  'vn-vom-hoa-hong-dao-anh-kim': 'arch-gallery-colonade',
  'vn-thach-anh-ngoc-trai-cam-thach': 'diamond-carousel-3d',
  'vn-do-ruou-khung-da-giac-hoa-hong': 'diamond-carousel-3d',
  'vn-no-lua-trang-co-hoa-toi-gian': 'diamond-carousel-3d',
  'vn-bao-cuoi-the-wedding-post': 'editorial-split-duo',
  'vn-hong-phan-co-dau-mau-nuoc': 'arch-gallery-colonade',
  'vn-hong-dao-hoa-anemone-luc-giac': 'arch-gallery-colonade',
  'vn-kraft-day-day-we-say-yes': 'editorial-split-duo',
  'vn-khien-hoang-gia-tua-rua-lua': 'arch-gallery-colonade',
  'vn-ngoc-trai-anh-nang-save-our-date': 'editorial-split-duo',
  'vn-lua-nang-nhan-kim-cuong': 'editorial-masonry-grid',
  'vn-so-tay-ve-tay-lets-get-married': 'polaroid-scrapbook-wall',
  'vn-o-liu-nhung-do-italian-old-money': 'editorial-masonry-grid',
  'vn-to-duyen-xanh-hoa-rum-lua': 'coverflow-3d',

  // === 6 BRAND-NEW ULTRA-MODERN LUXURY EDITORIAL ARCHITECTURES ===
  'ribbon-champagne': 'luxury-spotlight-stage',
  'vn-duyen-tram-nam': 'luxury-spotlight-stage',
  'vn-giay-moc-toi-gian': 'luxury-spotlight-stage',
  'vn-cam-thach-hoang-kim': 'editorial-split-duo',
  'vn-canh-luon-tinh-khoi': 'luxury-spotlight-stage',
  'golden-circle-velvet': 'luxury-spotlight-stage',
  'birthday-rose-couture': 'luxury-spotlight-stage',

  'newspaper-vogue': 'editorial-split-duo',
  'minimal-lily': 'editorial-split-duo',
  'split-vertical-noir': 'editorial-split-duo',
  'vn-bach-hop-khung-vang': 'editorial-split-duo',

  'glass-blur-modern': 'glass-gallery-floating',
  'santorini-arch': 'glass-gallery-floating',
  'royal-blue-silver': 'glass-gallery-floating',
  'vn-hoa-xanh-navy': 'glass-gallery-floating',

  'midnight-gala': 'cinema-widescreen-kenburns',
  'vn-long-phung-son-mai': 'cinema-widescreen-kenburns',
  'vn-cung-dinh-hue': 'cinema-widescreen-kenburns',
  'birthday-champagne-gala': 'cinema-widescreen-kenburns',

  'window-frame-cream': 'polaroid-atelier-table',
  'lavender-blush': 'polaroid-atelier-table',
  'vn-vu-quy-hoa-hong': 'polaroid-atelier-table',
  'coffee-espresso': 'polaroid-atelier-table',

  'heritage-gold': 'mirror-reflection-runway',
  'vn-cuon-thu-hoang-gia': 'mirror-reflection-runway',
  'vn-do-hong-gap-ba': 'mirror-reflection-runway',
  'sage-lotus': 'mirror-reflection-runway',

  // === 8 CREATIVE 3D STAGE ARCHITECTURES ===
  'envelope-olive': 'hanging-garland-wire',
  'terracotta-boho': 'hanging-garland-wire',
  'tropical-palm': 'hanging-garland-wire',
  'vn-trau-cau-xanh': 'hanging-garland-wire',
  'vn-den-long-hoi-an': 'hanging-garland-wire',
  'cartoon-forest-spirit': 'hanging-garland-wire',

  'genz-vinyl-playlist': 'vinyl-record-sleeve',
  'genz-y2k-cd': 'vinyl-record-sleeve',
  'birthday-y2k-neon': 'vinyl-record-sleeve',
  'genz-concert-slay': 'vinyl-record-sleeve',

  'polaroid-editorial': 'tinder-toss-stack',
  'chibi-couple-sticker': 'tinder-toss-stack',
  'genz-ig-story': 'tinder-toss-stack',
  'genz-meme-groupchat': 'tinder-toss-stack',
  'cartoon-birthday-party': 'tinder-toss-stack',
  'vn-hoa-mau-don-vuon-xuan': 'tinder-toss-stack',

  'manga-panel-story': 'magazine-flip-book',
  'vn-ao-dai-do-son': 'magazine-flip-book',

  'cartoon-magic-moon': 'prism-cube-flip',
  'genz-breaking-news': 'prism-cube-flip',

  'birthday-pastel-balloon': 'ferris-wheel-arc',
  'anime-sakura-sky': 'ferris-wheel-arc',
  'peach-blossom-tet': 'ferris-wheel-arc',
  'vn-sen-hong-thuan-viet': 'ferris-wheel-arc',
  'cartoon-robocat-door': 'ferris-wheel-arc',

  'vn-dong-son-lac-viet': 'accordion-zfold-wall',
  'vn-tre-ngoc-lang-que': 'accordion-zfold-wall',
};

const CURATED_NEW_FRAME_OVERRIDES: Partial<Record<TemplateCoverLayout, GalleryFrameStyle>> = {
  'ribbon-champagne': 'champagne-mirror-frame',
  'golden-circle-velvet': 'champagne-mirror-frame',
  'heritage-gold': 'champagne-mirror-frame',
  'vn-duyen-tram-nam': 'champagne-mirror-frame',
  'vn-giay-moc-toi-gian': 'botanical-wreath-frame',
  'vn-cam-thach-hoang-kim': 'editorial-gold-thin',
  'vn-canh-luon-tinh-khoi': 'editorial-gold-thin',
  'minimal-lily': 'editorial-gold-thin',
  'split-vertical-noir': 'editorial-gold-thin',
  'vn-bach-hop-khung-vang': 'editorial-gold-thin',
  'lavender-blush': 'heart-locket-frame',
  'vn-vu-quy-hoa-hong': 'heart-locket-frame',
  'birthday-rose-couture': 'heart-locket-frame',
  'chibi-couple-sticker': 'heart-locket-frame',
  'vn-hoa-mau-don-vuon-xuan': 'botanical-wreath-frame',
  'vn-trau-cau-xanh': 'botanical-wreath-frame',
  'sage-lotus': 'botanical-wreath-frame',
  'tropical-palm': 'botanical-wreath-frame',
  'film-strip-retro': 'film-projector-frame',
  'genz-concert-slay': 'film-projector-frame',
  'genz-breaking-news': 'film-projector-frame',
  'glass-blur-modern': 'crystal-prism-frame',
  'santorini-arch': 'crystal-prism-frame',
  'royal-blue-silver': 'crystal-prism-frame',
  'vn-hoa-xanh-navy': 'crystal-prism-frame',
};

function pickStageMode(
  sig: TemplateGallerySignature,
  coverLayout?: TemplateCoverLayout | null
): Gallery3DStageMode {
  if (coverLayout && CURATED_NEW_STAGE_OVERRIDES[coverLayout]) {
    return CURATED_NEW_STAGE_OVERRIDES[coverLayout]!;
  }
  if (sig.frame === 'imperial-lacquer') return 'coverflow-3d';
  if (sig.frame === 'filmstrip-35mm') return 'filmstrip-panorama';
  if (sig.frame === 'polaroid-handwritten') return 'tilted-polaroid-rail';

  switch (sig.transition) {
    case 'curtain-split':
      return 'coverflow-3d';
    case 'diamond-unfold':
      return 'diamond-carousel-3d';
    case 'swing-pendulum':
      return 'hanging-garland-wire';
    case 'iris-circle-bloom':
      return 'ferris-wheel-arc';
    case 'silk-crossfade':
      return 'stacked-depth-deck';
    case 'diagonal-sweep':
      return 'prism-cube-flip';
    case 'zoom-portal':
      return 'cylinder-orbit-3d';
    case 'polaroid-toss':
      return 'tinder-toss-stack';
    case 'cinema-glide':
    case 'venetian-shutter':
      return 'filmstrip-panorama';
    case 'book-page-turn':
      return 'magazine-flip-book';
    case 'accordion-fold':
      return 'accordion-zfold-wall';
    case 'vertical-elevator':
      return 'vertical-cascade-3d';
    case 'tilt-card-3d':
      return 'fan-deck-arc';
    default:
      return ALL_22_STAGE_MODES[0];
  }
}

/**
 * Maps every Album Style preset to its OWN signature Photo Shape + Frame + Transition!
 * Selecting a new album style now visibly transforms layout, photo silhouette, AND transition animation!
 */
const STAGE_MODE_CREATIVE_DEFAULTS: Record<
  Gallery3DStageMode,
  {
    shape: Exclude<GalleryPhotoShapeOption, 'auto'>;
    transition: Exclude<GalleryTransitionOption, 'auto'>;
    frame?: GalleryFrameStyle;
  }
> = {
  'editorial-masonry-grid': { shape: 'petal-bloom', transition: 'silk-crossfade' },
  'bento-collage-luxury': { shape: 'diamond-octagon', transition: 'zoom-portal' },
  'arch-gallery-colonade': { shape: 'cathedral-arch', transition: 'iris-circle-bloom', frame: 'cathedral-arch' },
  'polaroid-scrapbook-wall': { shape: 'polaroid-print', transition: 'polaroid-toss', frame: 'polaroid-handwritten' },
  'split-showcase-grid': { shape: 'cathedral-arch', transition: 'curtain-split' },
  'panoramic-ribbon-scroll': { shape: 'petal-bloom', transition: 'diagonal-sweep' },
  'vertical-story-reel': { shape: 'clover-quatrefoil', transition: 'vertical-elevator' },
  'film-reel-marquee': { shape: 'film-cinema', transition: 'diagonal-sweep', frame: 'film-projector-frame' },
  'luxury-spotlight-stage': { shape: 'cathedral-arch', transition: 'iris-circle-bloom', frame: 'champagne-mirror-frame' },
  'editorial-split-duo': { shape: 'torn-paper', transition: 'curtain-split', frame: 'editorial-gold-thin' },
  'glass-gallery-floating': { shape: 'oval-cameo', transition: 'zoom-portal', frame: 'crystal-prism-frame' },
  'cinema-widescreen-kenburns': { shape: 'film-cinema', transition: 'blinds-shutter', frame: 'film-projector-frame' },
  'polaroid-atelier-table': { shape: 'polaroid-print', transition: 'polaroid-toss', frame: 'polaroid-handwritten' },
  'mirror-reflection-runway': { shape: 'cathedral-arch', transition: 'curtain-split', frame: 'champagne-mirror-frame' },
  'coverflow-3d': { shape: 'diamond-octagon', transition: 'cube-flip-3d', frame: 'bridal-gold-mat' },
  'fan-deck-arc': { shape: 'heart-locket', transition: 'iris-circle-bloom', frame: 'heart-locket-frame' },
  'stacked-depth-deck': { shape: 'petal-bloom', transition: 'zoom-portal', frame: 'editorial-gold-thin' },
  'cylinder-orbit-3d': { shape: 'oval-cameo', transition: 'iris-circle-bloom', frame: 'oval-cameo' },
  'tilted-polaroid-rail': { shape: 'polaroid-print', transition: 'polaroid-toss', frame: 'polaroid-handwritten' },
  'filmstrip-panorama': { shape: 'film-cinema', transition: 'diagonal-sweep', frame: 'filmstrip-35mm' },
  'book-spread-3d': { shape: 'torn-paper', transition: 'book-page-turn', frame: 'museum-double-bevel' },
  'vertical-cascade-3d': { shape: 'clover-quatrefoil', transition: 'vertical-elevator', frame: 'glass-frosted-card' },
  'hanging-garland-wire': { shape: 'scallop-stamp', transition: 'polaroid-toss', frame: 'vintage-postage-stamp' },
  'vinyl-record-sleeve': { shape: 'torn-paper', transition: 'zoom-portal', frame: 'editorial-gold-thin' },
  'tinder-toss-stack': { shape: 'polaroid-print', transition: 'polaroid-toss', frame: 'polaroid-handwritten' },
  'prism-cube-flip': { shape: 'diamond-octagon', transition: 'cube-flip-3d', frame: 'crystal-prism-frame' },
  'ferris-wheel-arc': { shape: 'oval-cameo', transition: 'iris-circle-bloom', frame: 'oval-cameo' },
  'magazine-flip-book': { shape: 'cathedral-arch', transition: 'book-page-turn', frame: 'newspaper-broadsheet' },
  'diamond-carousel-3d': { shape: 'diamond-octagon', transition: 'diamond-unfold', frame: 'champagne-mirror-frame' },
  'accordion-zfold-wall': { shape: 'scallop-stamp', transition: 'blinds-shutter', frame: 'museum-double-bevel' },
};

export function resolveTemplateGallerySignature(
  coverLayout?: TemplateCoverLayout | null,
  styleOverride?: GalleryStyleOption,
  photoShapeOverride?: GalleryPhotoShapeOption,
  transitionOverride?: GalleryTransitionOption
): ResolvedTemplateGallerySignature {
  const base: TemplateGallerySignature =
    coverLayout && TEMPLATE_GALLERY_SIGNATURES[coverLayout]
      ? TEMPLATE_GALLERY_SIGNATURES[coverLayout]
      : {
          transition: 'curtain-split',
          frame: 'imperial-lacquer',
          kenBurns: 'zoom-out',
          indicator: 'gold-capsules',
          captionLabel: 'Khoảnh Khắc Hạnh Phúc',
          intervalMs: 4000,
        };
  const baseFrame =
    coverLayout && CURATED_NEW_FRAME_OVERRIDES[coverLayout]
      ? CURATED_NEW_FRAME_OVERRIDES[coverLayout]!
      : base.frame;
  const resolvedStageMode: Gallery3DStageMode =
    styleOverride && styleOverride !== 'auto'
      ? styleOverride
      : pickStageMode({ ...base, frame: baseFrame }, coverLayout);

  const stageCreative = STAGE_MODE_CREATIVE_DEFAULTS[resolvedStageMode] || {
    shape: 'cathedral-arch',
    transition: 'iris-circle-bloom',
  };

  // When user picks a distinct styleOverride, adopt that style's creative frame too!
  const resolvedFrame: GalleryFrameStyle =
    styleOverride && styleOverride !== 'auto' && stageCreative.frame
      ? stageCreative.frame
      : baseFrame;

  const resolvedPhotoShape: Exclude<GalleryPhotoShapeOption, 'auto'> =
    photoShapeOverride && photoShapeOverride !== 'auto'
      ? photoShapeOverride
      : stageCreative.shape;

  const resolvedTransition: Exclude<GalleryTransitionOption, 'auto'> =
    transitionOverride && transitionOverride !== 'auto'
      ? transitionOverride
      : stageCreative.transition;

  return {
    ...base,
    frame: resolvedFrame,
    stageMode: resolvedStageMode,
    photoShape: resolvedPhotoShape,
    activeTransition: resolvedTransition,
  };
}
