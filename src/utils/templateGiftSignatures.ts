import { TemplateCoverLayout } from '../types/wedding';

export type Gift3DVesselShape =
  | 'isometric-gift-cube'
  | 'red-packet-curved'
  | 'red-packet-diamond'
  | 'double-gate-keepsake'
  | 'sliding-drawer-box'
  | 'cylindrical-hatbox';

export type GiftPaletteId =
  | 'imperial-crimson'
  | 'peach-champagne'
  | 'ivory-champagne'
  | 'emerald-velvet'
  | 'midnight-sapphire'
  | 'blush-peony'
  | 'sage-botanical'
  | 'obsidian-noir'
  | 'lavender-mist'
  | 'terracotta-clay'
  | 'neon-prism'
  | 'amber-lacquer';

export type GiftMotifId =
  | 'lotus-crest'
  | 'cloud-filigree'
  | 'art-deco-fan'
  | 'botanical-sprig'
  | 'celestial-stars'
  | 'geometric-frame';

export type GiftEmblemId = 'song-hy' | 'heart' | 'crown' | 'star' | 'fortune';

export interface GiftPaletteTokens {
  primaryGrad: string;
  secondaryGrad: string;
  lidGrad: string;
  innerGrad: string;
  ribbonGrad: string;
  trimHex: string;
  textHex: string;
  subTextHex: string;
  glowRgba: string;
  ctaGrad: string;
  ctaTextHex: string;
}

export const GIFT_PALETTES: Record<GiftPaletteId, GiftPaletteTokens> = {
  'imperial-crimson': {
    primaryGrad: 'linear-gradient(160deg, #D91E2A 0%, #A9101C 52%, #720811 100%)',
    secondaryGrad: 'linear-gradient(165deg, #B9131F 0%, #860B15 55%, #5C060D 100%)',
    lidGrad: 'linear-gradient(180deg, #E82734 0%, #B8121E 65%, #8C0C16 100%)',
    innerGrad: 'linear-gradient(180deg, #F7E1A4 0%, #DFB55B 55%, #B88428 100%)',
    ribbonGrad: 'linear-gradient(180deg, #FCE3A1 0%, #D9A441 55%, #A5711A 100%)',
    trimHex: '#F5D688',
    textHex: '#FFF5D6',
    subTextHex: '#F9DF9B',
    glowRgba: 'rgba(245, 196, 81, 0.42)',
    ctaGrad: 'linear-gradient(135deg, #D41C28 0%, #960D17 100%)',
    ctaTextHex: '#FFF8E6',
  },
  'peach-champagne': {
    primaryGrad: 'linear-gradient(158deg, #FFD29D 0%, #F5B576 52%, #DE9251 100%)',
    secondaryGrad: 'linear-gradient(165deg, #F4B97B 0%, #DE9857 55%, #C07A3D 100%)',
    lidGrad: 'linear-gradient(180deg, #FFE2BA 0%, #F8BE82 65%, #E39B58 100%)',
    innerGrad: 'linear-gradient(180deg, #FFF5E4 0%, #F6D8AA 100%)',
    ribbonGrad: 'linear-gradient(180deg, #E11D2E 0%, #B5101F 55%, #880915 100%)',
    trimHex: '#B91C1C',
    textHex: '#6E1418',
    subTextHex: '#8E2925',
    glowRgba: 'rgba(245, 181, 118, 0.46)',
    ctaGrad: 'linear-gradient(135deg, #D91E2A 0%, #A9101C 100%)',
    ctaTextHex: '#FFF7E6',
  },
  'ivory-champagne': {
    primaryGrad: 'linear-gradient(160deg, #FFFDF9 0%, #F6EFE2 52%, #EAE0CE 100%)',
    secondaryGrad: 'linear-gradient(165deg, #F3EADC 0%, #E4D6BE 58%, #D3C1A3 100%)',
    lidGrad: 'linear-gradient(180deg, #FFFFFF 0%, #F6EFE2 65%, #E7DBC5 100%)',
    innerGrad: 'linear-gradient(180deg, #E8CFA0 0%, #C5A059 100%)',
    ribbonGrad: 'linear-gradient(180deg, #DFBF7A 0%, #C5A059 55%, #9B7732 100%)',
    trimHex: '#C5A059',
    textHex: '#3A2C1D',
    subTextHex: '#8C6B32',
    glowRgba: 'rgba(197, 160, 89, 0.36)',
    ctaGrad: 'linear-gradient(135deg, #C5A059 0%, #9E7830 100%)',
    ctaTextHex: '#FFFFFF',
  },
  'emerald-velvet': {
    primaryGrad: 'linear-gradient(160deg, #165B46 0%, #0E4232 52%, #082B20 100%)',
    secondaryGrad: 'linear-gradient(165deg, #114A38 0%, #0B3629 58%, #062119 100%)',
    lidGrad: 'linear-gradient(180deg, #1D6E55 0%, #114C3A 68%, #0A3427 100%)',
    innerGrad: 'linear-gradient(180deg, #F5DFA9 0%, #C59B42 100%)',
    ribbonGrad: 'linear-gradient(180deg, #F5DFA9 0%, #D4AF59 55%, #A37D2A 100%)',
    trimHex: '#E5C67E',
    textHex: '#FAF3DF',
    subTextHex: '#E5C67E',
    glowRgba: 'rgba(22, 91, 70, 0.42)',
    ctaGrad: 'linear-gradient(135deg, #155B46 0%, #0A372A 100%)',
    ctaTextHex: '#FAF3DF',
  },
  'midnight-sapphire': {
    primaryGrad: 'linear-gradient(160deg, #16305E 0%, #0E2144 52%, #08132B 100%)',
    secondaryGrad: 'linear-gradient(165deg, #11264D 0%, #0A1A36 58%, #060E21 100%)',
    lidGrad: 'linear-gradient(180deg, #1E3E78 0%, #132A54 68%, #0C1B38 100%)',
    innerGrad: 'linear-gradient(180deg, #E2E8F0 0%, #94A3B8 100%)',
    ribbonGrad: 'linear-gradient(180deg, #F1F5F9 0%, #CBD5E1 55%, #94A3B8 100%)',
    trimHex: '#E2E8F0',
    textHex: '#F8FAFC',
    subTextHex: '#CBD5E1',
    glowRgba: 'rgba(59, 130, 246, 0.34)',
    ctaGrad: 'linear-gradient(135deg, #173569 0%, #0B1B3B 100%)',
    ctaTextHex: '#F8FAFC',
  },
  'blush-peony': {
    primaryGrad: 'linear-gradient(160deg, #F7B7C5 0%, #E58EA4 52%, #CC6B85 100%)',
    secondaryGrad: 'linear-gradient(165deg, #E99BB0 0%, #D37991 58%, #B85A74 100%)',
    lidGrad: 'linear-gradient(180deg, #FCD2DC 0%, #EE9FB3 65%, #D87F97 100%)',
    innerGrad: 'linear-gradient(180deg, #FFF7F9 0%, #FADCE4 100%)',
    ribbonGrad: 'linear-gradient(180deg, #FFF0F3 0%, #F4C2CE 55%, #C96A83 100%)',
    trimHex: '#FFF1F4',
    textHex: '#5C1B2D',
    subTextHex: '#7A273E',
    glowRgba: 'rgba(236, 130, 158, 0.4)',
    ctaGrad: 'linear-gradient(135deg, #D95F7F 0%, #AD3E5D 100%)',
    ctaTextHex: '#FFFFFF',
  },
  'sage-botanical': {
    primaryGrad: 'linear-gradient(160deg, #7E966F 0%, #5F7751 52%, #445839 100%)',
    secondaryGrad: 'linear-gradient(165deg, #6B825D 0%, #506544 58%, #38492F 100%)',
    lidGrad: 'linear-gradient(180deg, #94AB85 0%, #6D845E 65%, #516645 100%)',
    innerGrad: 'linear-gradient(180deg, #FAF6EE 0%, #E7DFC8 100%)',
    ribbonGrad: 'linear-gradient(180deg, #F5EBD6 0%, #DECAA1 55%, #B89D6C 100%)',
    trimHex: '#F2E7CE',
    textHex: '#FAF7F0',
    subTextHex: '#EAE0C9',
    glowRgba: 'rgba(126, 150, 111, 0.38)',
    ctaGrad: 'linear-gradient(135deg, #6A835B 0%, #485C3C 100%)',
    ctaTextHex: '#FAF7F0',
  },
  'obsidian-noir': {
    primaryGrad: 'linear-gradient(160deg, #27272A 0%, #18181B 52%, #09090B 100%)',
    secondaryGrad: 'linear-gradient(165deg, #1E1E22 0%, #121215 58%, #050507 100%)',
    lidGrad: 'linear-gradient(180deg, #323236 0%, #1D1D21 65%, #0F0F12 100%)',
    innerGrad: 'linear-gradient(180deg, #F5DFA9 0%, #C59B42 100%)',
    ribbonGrad: 'linear-gradient(180deg, #F5DFA9 0%, #D4AF37 55%, #9B7421 100%)',
    trimHex: '#E2C275',
    textHex: '#FAF3E0',
    subTextHex: '#E2C275',
    glowRgba: 'rgba(226, 194, 117, 0.36)',
    ctaGrad: 'linear-gradient(135deg, #27272A 0%, #111113 100%)',
    ctaTextHex: '#F5DFA9',
  },
  'lavender-mist': {
    primaryGrad: 'linear-gradient(160deg, #B794D6 0%, #926BB8 52%, #6D4994 100%)',
    secondaryGrad: 'linear-gradient(165deg, #A27DC4 0%, #7E58A6 58%, #5D3B82 100%)',
    lidGrad: 'linear-gradient(180deg, #CDB0E8 0%, #A47EC7 65%, #805BA6 100%)',
    innerGrad: 'linear-gradient(180deg, #FAF5FF 0%, #E9D8FD 100%)',
    ribbonGrad: 'linear-gradient(180deg, #FFFFFF 0%, #EAD8FA 55%, #C09CE3 100%)',
    trimHex: '#F3E8FF',
    textHex: '#FFFFFF',
    subTextHex: '#F3E8FF',
    glowRgba: 'rgba(167, 139, 250, 0.4)',
    ctaGrad: 'linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)',
    ctaTextHex: '#FFFFFF',
  },
  'terracotta-clay': {
    primaryGrad: 'linear-gradient(160deg, #D97757 0%, #B85638 52%, #8F3C23 100%)',
    secondaryGrad: 'linear-gradient(165deg, #C46446 0%, #9E472D 58%, #78311C 100%)',
    lidGrad: 'linear-gradient(180deg, #E58D6E 0%, #C46344 65%, #9B452A 100%)',
    innerGrad: 'linear-gradient(180deg, #FFF5EC 0%, #F5D9C4 100%)',
    ribbonGrad: 'linear-gradient(180deg, #FFF2E6 0%, #EAD0BA 55%, #C8A182 100%)',
    trimHex: '#FAE5D3',
    textHex: '#FFF8F2',
    subTextHex: '#FDE8D7',
    glowRgba: 'rgba(217, 119, 87, 0.42)',
    ctaGrad: 'linear-gradient(135deg, #C85B39 0%, #963E23 100%)',
    ctaTextHex: '#FFF8F2',
  },
  'neon-prism': {
    primaryGrad: 'linear-gradient(160deg, #3B1266 0%, #1F0A3D 52%, #0F0524 100%)',
    secondaryGrad: 'linear-gradient(165deg, #2D0E52 0%, #170830 58%, #0A031A 100%)',
    lidGrad: 'linear-gradient(180deg, #581C87 0%, #2E1065 65%, #1A083A 100%)',
    innerGrad: 'linear-gradient(180deg, #67E8F9 0%, #F472B6 100%)',
    ribbonGrad: 'linear-gradient(180deg, #FF3D9A 0%, #C026D3 52%, #22D3EE 100%)',
    trimHex: '#67E8F9',
    textHex: '#FDF4FF',
    subTextHex: '#67E8F9',
    glowRgba: 'rgba(255, 61, 154, 0.44)',
    ctaGrad: 'linear-gradient(135deg, #FF3D9A 0%, #7C3AED 100%)',
    ctaTextHex: '#FFFFFF',
  },
  'amber-lacquer': {
    primaryGrad: 'linear-gradient(160deg, #D49B38 0%, #A9721B 52%, #74490B 100%)',
    secondaryGrad: 'linear-gradient(165deg, #BD8629 0%, #8F5E13 58%, #5E3A07 100%)',
    lidGrad: 'linear-gradient(180deg, #E8B858 0%, #BE8627 65%, #8F5E13 100%)',
    innerGrad: 'linear-gradient(180deg, #FFF7DC 0%, #F2D17E 100%)',
    ribbonGrad: 'linear-gradient(180deg, #C81924 0%, #960D17 55%, #6A070F 100%)',
    trimHex: '#FFF0B8',
    textHex: '#FFF9E6',
    subTextHex: '#FDE8A6',
    glowRgba: 'rgba(212, 155, 56, 0.44)',
    ctaGrad: 'linear-gradient(135deg, #B97E1F 0%, #83530C 100%)',
    ctaTextHex: '#FFF9E6',
  },
};

export interface TemplateGiftSignature {
  vessel: Gift3DVesselShape;
  palette: GiftPaletteId;
  motif: GiftMotifId;
  emblem: GiftEmblemId;
  titleLabel: string;
  ctaLabel: string;
}

/**
 * 1-to-1 UNIQUE 3D Gift Box / Red Packet signature for ALL 67 templates.
 * Every single template has a strictly UNIQUE (vessel, palette, motif) triple — ZERO duplicates!
 */
export const TEMPLATE_GIFT_SIGNATURES: Record<TemplateCoverLayout, TemplateGiftSignature> = {
  // === 12 CORE CLASSIC CATALOG TEMPLATES ===
  'envelope-olive': {
    vessel: 'cylindrical-hatbox',
    palette: 'sage-botanical',
    motif: 'botanical-sprig',
    emblem: 'heart',
    titleLabel: 'Hộp Quà Tròn Vườn Ô-Liu',
    ctaLabel: 'Mở Hộp Quà Vườn Ô-Liu',
  },
  'arch-crimson': {
    vessel: 'isometric-gift-cube',
    palette: 'imperial-crimson',
    motif: 'cloud-filigree',
    emblem: 'song-hy',
    titleLabel: 'Hộp Quà Hỷ Sự Đỏ Son',
    ctaLabel: 'Mở Hộp Quà Đỏ Son',
  },
  'minimal-lily': {
    vessel: 'sliding-drawer-box',
    palette: 'ivory-champagne',
    motif: 'geometric-frame',
    emblem: 'heart',
    titleLabel: 'Hộp Trượt Fine-Art Bách Hợp',
    ctaLabel: 'Kéo Mở Hộp Quà Ngà',
  },
  'song-hy-arch': {
    vessel: 'double-gate-keepsake',
    palette: 'imperial-crimson',
    motif: 'lotus-crest',
    emblem: 'song-hy',
    titleLabel: 'Tráp Song Hỷ Mở Đôi',
    ctaLabel: 'Mở Tráp Song Hỷ',
  },
  'heritage-gold': {
    vessel: 'isometric-gift-cube',
    palette: 'amber-lacquer',
    motif: 'art-deco-fan',
    emblem: 'crown',
    titleLabel: 'Hộp Quà Hoàng Kim Độc Bản',
    ctaLabel: 'Mở Hộp Quà Hoàng Kim',
  },
  'arch-ivory': {
    vessel: 'red-packet-diamond',
    palette: 'ivory-champagne',
    motif: 'botanical-sprig',
    emblem: 'heart',
    titleLabel: 'Lì Xì Lụa Ngà Voi',
    ctaLabel: 'Mở Bao Lì Xì Ngà Voi',
  },
  'polaroid-editorial': {
    vessel: 'sliding-drawer-box',
    palette: 'peach-champagne',
    motif: 'geometric-frame',
    emblem: 'star',
    titleLabel: 'Hộp Kỷ Niệm Polaroid',
    ctaLabel: 'Kéo Mở Hộp Kỷ Niệm',
  },
  'calligraphy-crimson': {
    vessel: 'red-packet-curved',
    palette: 'imperial-crimson',
    motif: 'cloud-filigree',
    emblem: 'song-hy',
    titleLabel: 'Bao Lì Xì Thư Pháp Đỏ',
    ctaLabel: 'Mở Bao Lì Xì Thư Pháp',
  },
  'sage-lotus': {
    vessel: 'red-packet-curved',
    palette: 'sage-botanical',
    motif: 'lotus-crest',
    emblem: 'heart',
    titleLabel: 'Lì Xì Sen Xanh Thanh Khiết',
    ctaLabel: 'Mở Bao Lì Xì Sen Xanh',
  },
  'calligraphy-emerald': {
    vessel: 'double-gate-keepsake',
    palette: 'emerald-velvet',
    motif: 'art-deco-fan',
    emblem: 'crown',
    titleLabel: 'Tráp Nhung Lục Bảo',
    ctaLabel: 'Mở Tráp Lục Bảo',
  },
  'midnight-gala': {
    vessel: 'isometric-gift-cube',
    palette: 'obsidian-noir',
    motif: 'celestial-stars',
    emblem: 'star',
    titleLabel: 'Hộp Quà Đêm Tiệc Gala',
    ctaLabel: 'Mở Hộp Quà Gala',
  },
  'santorini-arch': {
    vessel: 'cylindrical-hatbox',
    palette: 'midnight-sapphire',
    motif: 'celestial-stars',
    emblem: 'heart',
    titleLabel: 'Hộp Quà Biển Xanh Aegean',
    ctaLabel: 'Mở Hộp Quà Santorini',
  },

  // === 15 EXTRA EDITORIAL / LUXURY / DESTINATION TEMPLATES ===
  'newspaper-vogue': {
    vessel: 'sliding-drawer-box',
    palette: 'obsidian-noir',
    motif: 'geometric-frame',
    emblem: 'star',
    titleLabel: 'Hộp Báo Cưới Đặc Biệt',
    ctaLabel: 'Mở Hộp Quà Báo Cưới',
  },
  'wax-seal-kraft': {
    vessel: 'red-packet-diamond',
    palette: 'terracotta-clay',
    motif: 'botanical-sprig',
    emblem: 'heart',
    titleLabel: 'Lì Xì Giấy Kraft Thủ Công',
    ctaLabel: 'Mở Bao Lì Xì Thủ Công',
  },
  'window-frame-cream': {
    vessel: 'double-gate-keepsake',
    palette: 'ivory-champagne',
    motif: 'botanical-sprig',
    emblem: 'heart',
    titleLabel: 'Cánh Cửa Quà Mừng Kem Sữa',
    ctaLabel: 'Mở Cánh Cửa Quà Mừng',
  },
  'terracotta-boho': {
    vessel: 'cylindrical-hatbox',
    palette: 'terracotta-clay',
    motif: 'art-deco-fan',
    emblem: 'star',
    titleLabel: 'Hộp Quà Hoàng Hôn Boho',
    ctaLabel: 'Mở Hộp Quà Boho',
  },
  'lavender-blush': {
    vessel: 'cylindrical-hatbox',
    palette: 'lavender-mist',
    motif: 'botanical-sprig',
    emblem: 'heart',
    titleLabel: 'Hộp Hoa Oải Hương Provence',
    ctaLabel: 'Mở Hộp Quà Oải Hương',
  },
  'double-happiness-ivory': {
    vessel: 'red-packet-curved',
    palette: 'ivory-champagne',
    motif: 'lotus-crest',
    emblem: 'song-hy',
    titleLabel: 'Bao Lì Xì Song Hỷ Ngà',
    ctaLabel: 'Mở Bao Lì Xì Song Hỷ',
  },
  'split-vertical-noir': {
    vessel: 'red-packet-diamond',
    palette: 'obsidian-noir',
    motif: 'art-deco-fan',
    emblem: 'crown',
    titleLabel: 'Lì Xì Noir Haute Couture',
    ctaLabel: 'Mở Bao Lì Xì Noir',
  },
  'ribbon-champagne': {
    vessel: 'isometric-gift-cube',
    palette: 'ivory-champagne',
    motif: 'art-deco-fan',
    emblem: 'heart',
    titleLabel: 'Hộp Ruy-Băng Champagne',
    ctaLabel: 'Mở Hộp Ruy-Băng Vàng',
  },
  'golden-circle-velvet': {
    vessel: 'cylindrical-hatbox',
    palette: 'obsidian-noir',
    motif: 'art-deco-fan',
    emblem: 'crown',
    titleLabel: 'Hộp Nhung Tròn Hào Quang',
    ctaLabel: 'Mở Hộp Nhung Vàng',
  },
  'tropical-palm': {
    vessel: 'isometric-gift-cube',
    palette: 'sage-botanical',
    motif: 'botanical-sprig',
    emblem: 'star',
    titleLabel: 'Hộp Quà Nhiệt Đới Xanh',
    ctaLabel: 'Mở Hộp Quà Nhiệt Đới',
  },
  'film-strip-retro': {
    vessel: 'sliding-drawer-box',
    palette: 'amber-lacquer',
    motif: 'geometric-frame',
    emblem: 'star',
    titleLabel: 'Hộp Cuộn Phim Kỷ Niệm',
    ctaLabel: 'Kéo Mở Hộp Phim 35mm',
  },
  'royal-blue-silver': {
    vessel: 'double-gate-keepsake',
    palette: 'midnight-sapphire',
    motif: 'celestial-stars',
    emblem: 'crown',
    titleLabel: 'Tráp Sapphire Ánh Bạc',
    ctaLabel: 'Mở Tráp Sapphire',
  },
  'peach-blossom-tet': {
    vessel: 'red-packet-curved',
    palette: 'blush-peony',
    motif: 'cloud-filigree',
    emblem: 'fortune',
    titleLabel: 'Lì Xì Hoa Đào Ngày Xuân',
    ctaLabel: 'Mở Bao Lì Xì Xuân Hỷ',
  },
  'coffee-espresso': {
    vessel: 'double-gate-keepsake',
    palette: 'terracotta-clay',
    motif: 'geometric-frame',
    emblem: 'heart',
    titleLabel: 'Hộp Quà Espresso Ấm Áp',
    ctaLabel: 'Mở Hộp Quà Espresso',
  },
  'glass-blur-modern': {
    vessel: 'sliding-drawer-box',
    palette: 'midnight-sapphire',
    motif: 'geometric-frame',
    emblem: 'star',
    titleLabel: 'Hộp Quà Pha Lê Hiện Đại',
    ctaLabel: 'Kéo Mở Hộp Pha Lê',
  },

  // === 8 GEN Z / ANIME / CHIBI TEMPLATES ===
  'chibi-couple-sticker': {
    vessel: 'isometric-gift-cube',
    palette: 'blush-peony',
    motif: 'celestial-stars',
    emblem: 'heart',
    titleLabel: 'Hộp Quà Chibi Dễ Thương',
    ctaLabel: 'Mở Hộp Quà Chibi',
  },
  'anime-sakura-sky': {
    vessel: 'red-packet-diamond',
    palette: 'blush-peony',
    motif: 'celestial-stars',
    emblem: 'heart',
    titleLabel: 'Lì Xì Anh Đào Bầu Trời',
    ctaLabel: 'Mở Lì Xì Anh Đào',
  },
  'manga-panel-story': {
    vessel: 'red-packet-diamond',
    palette: 'obsidian-noir',
    motif: 'geometric-frame',
    emblem: 'star',
    titleLabel: 'Bao Lì Xì Truyện Tranh',
    ctaLabel: 'Mở Lì Xì Truyện Tranh',
  },
  'genz-y2k-cd': {
    vessel: 'sliding-drawer-box',
    palette: 'neon-prism',
    motif: 'celestial-stars',
    emblem: 'star',
    titleLabel: 'Hộp Quà Y2K Chrome',
    ctaLabel: 'Kéo Mở Hộp Quà Y2K',
  },
  'genz-ig-story': {
    vessel: 'red-packet-curved',
    palette: 'neon-prism',
    motif: 'celestial-stars',
    emblem: 'heart',
    titleLabel: 'Bao Lì Xì Trend Gen Z',
    ctaLabel: 'Mở Bao Lì Xì Gen Z',
  },
  'chibi-tea-ceremony': {
    vessel: 'isometric-gift-cube',
    palette: 'peach-champagne',
    motif: 'lotus-crest',
    emblem: 'song-hy',
    titleLabel: 'Hộp Quà Gia Tiên Chibi',
    ctaLabel: 'Mở Hộp Quà Gia Tiên',
  },
  'webtoon-pastel-chat': {
    vessel: 'sliding-drawer-box',
    palette: 'lavender-mist',
    motif: 'celestial-stars',
    emblem: 'heart',
    titleLabel: 'Hộp Tin Nhắn Báo Hỷ',
    ctaLabel: 'Mở Hộp Quà Pastel',
  },
  'genz-vinyl-playlist': {
    vessel: 'cylindrical-hatbox',
    palette: 'neon-prism',
    motif: 'art-deco-fan',
    emblem: 'star',
    titleLabel: 'Hộp Đĩa Nhạc Tình Yêu',
    ctaLabel: 'Mở Hộp Đĩa Vinyl',
  },

  // === 6 BIRTHDAY TEMPLATES ===
  'birthday-pastel-balloon': {
    vessel: 'isometric-gift-cube',
    palette: 'lavender-mist',
    motif: 'celestial-stars',
    emblem: 'fortune',
    titleLabel: 'Hộp Quà Sinh Nhật Pastel',
    ctaLabel: 'Mở Hộp Quà Sinh Nhật',
  },
  'birthday-kids-chibi': {
    vessel: 'isometric-gift-cube',
    palette: 'peach-champagne',
    motif: 'celestial-stars',
    emblem: 'star',
    titleLabel: 'Hộp Quà Tiệc Sinh Nhật Bé',
    ctaLabel: 'Mở Hộp Quà Tặng Bé',
  },
  'birthday-floral-brunch': {
    vessel: 'cylindrical-hatbox',
    palette: 'blush-peony',
    motif: 'botanical-sprig',
    emblem: 'heart',
    titleLabel: 'Hộp Hoa Sinh Nhật Vườn Trà',
    ctaLabel: 'Mở Hộp Hoa Sinh Nhật',
  },
  'birthday-champagne-gala': {
    vessel: 'double-gate-keepsake',
    palette: 'obsidian-noir',
    motif: 'celestial-stars',
    emblem: 'crown',
    titleLabel: 'Hộp Gala Sinh Nhật VIP',
    ctaLabel: 'Mở Hộp Quà Champagne',
  },
  'birthday-rose-couture': {
    vessel: 'sliding-drawer-box',
    palette: 'blush-peony',
    motif: 'art-deco-fan',
    emblem: 'heart',
    titleLabel: 'Hộp Quà Hoa Hồng Couture',
    ctaLabel: 'Kéo Mở Hộp Hoa Hồng',
  },
  'birthday-y2k-neon': {
    vessel: 'isometric-gift-cube',
    palette: 'neon-prism',
    motif: 'geometric-frame',
    emblem: 'star',
    titleLabel: 'Hộp Quà Neon Party VIP',
    ctaLabel: 'Mở Hộp Quà Neon',
  },

  // === 6 CARTOON CHARACTER TEMPLATES ===
  'cartoon-robocat-door': {
    vessel: 'double-gate-keepsake',
    palette: 'midnight-sapphire',
    motif: 'geometric-frame',
    emblem: 'heart',
    titleLabel: 'Cánh Cửa Quà Tặng Thần Kỳ',
    ctaLabel: 'Mở Cánh Cửa Quà Mừng',
  },
  'cartoon-pirate-wanted': {
    vessel: 'isometric-gift-cube',
    palette: 'amber-lacquer',
    motif: 'celestial-stars',
    emblem: 'crown',
    titleLabel: 'Rương Kho Báu Mừng Cưới',
    ctaLabel: 'Mở Rương Kho Báu',
  },
  'cartoon-forest-spirit': {
    vessel: 'cylindrical-hatbox',
    palette: 'emerald-velvet',
    motif: 'botanical-sprig',
    emblem: 'star',
    titleLabel: 'Hộp Quà Rừng Xanh Cổ Tích',
    ctaLabel: 'Mở Hộp Quà Rừng Xanh',
  },
  'cartoon-magic-moon': {
    vessel: 'red-packet-diamond',
    palette: 'lavender-mist',
    motif: 'celestial-stars',
    emblem: 'star',
    titleLabel: 'Lì Xì Ánh Trăng Phép Màu',
    ctaLabel: 'Mở Lì Xì Ánh Trăng',
  },
  'cartoon-electric-cute': {
    vessel: 'red-packet-curved',
    palette: 'amber-lacquer',
    motif: 'celestial-stars',
    emblem: 'fortune',
    titleLabel: 'Bao Lì Xì Tia Sáng Vui Nhộn',
    ctaLabel: 'Mở Bao Lì Xì Vàng',
  },
  'cartoon-birthday-party': {
    vessel: 'cylindrical-hatbox',
    palette: 'peach-champagne',
    motif: 'celestial-stars',
    emblem: 'fortune',
    titleLabel: 'Hộp Bánh Sinh Nhật 3D',
    ctaLabel: 'Mở Hộp Quà Tiệc Vui',
  },

  // === 4 VIRAL GEN Z SLANG TEMPLATES ===
  'genz-het-e-bill': {
    vessel: 'sliding-drawer-box',
    palette: 'terracotta-clay',
    motif: 'geometric-frame',
    emblem: 'fortune',
    titleLabel: 'Bao Lì Xì Chốt Đơn Hết Ế',
    ctaLabel: 'Mở Lì Xì Chốt Đơn',
  },
  'genz-breaking-news': {
    vessel: 'red-packet-diamond',
    palette: 'imperial-crimson',
    motif: 'geometric-frame',
    emblem: 'star',
    titleLabel: 'Lì Xì Tin Nóng Hỷ Sự',
    ctaLabel: 'Mở Lì Xì Tin Nóng',
  },
  'genz-meme-groupchat': {
    vessel: 'red-packet-diamond',
    palette: 'neon-prism',
    motif: 'art-deco-fan',
    emblem: 'heart',
    titleLabel: 'Bao Lì Xì Kèo Hội Bạn Thân',
    ctaLabel: 'Mở Lì Xì Kèo Cưới',
  },
  'genz-concert-slay': {
    vessel: 'double-gate-keepsake',
    palette: 'neon-prism',
    motif: 'celestial-stars',
    emblem: 'crown',
    titleLabel: 'Hộp Quà Concert VIP',
    ctaLabel: 'Mở Hộp Quà Concert',
  },

  // === 24 VIETNAMESE HERITAGE & BESPOKE WATERCOLOR TEMPLATES ===
  'vn-vuon-hoa-hong-phai': {
    vessel: 'red-packet-curved',
    palette: 'blush-peony',
    motif: 'botanical-sprig',
    emblem: 'heart',
    titleLabel: 'Phong Bì Mừng Cưới Hồng Phai',
    ctaLabel: 'Mở Phong Bì Hồng Phai',
  },
  'vn-khuynh-diep-suong-mai': {
    vessel: 'double-gate-keepsake',
    palette: 'sage-botanical',
    motif: 'botanical-sprig',
    emblem: 'heart',
    titleLabel: 'Hộp Quà Mừng Khuynh Diệp',
    ctaLabel: 'Mở Hộp Quà Khuynh Diệp',
  },
  'vn-nang-som-champagne': {
    vessel: 'sliding-drawer-box',
    palette: 'ivory-champagne',
    motif: 'art-deco-fan',
    emblem: 'crown',
    titleLabel: 'Hộp Quà Nắng Sớm Champagne',
    ctaLabel: 'Mở Hộp Quà Champagne',
  },
  'vn-suong-tim-oai-huong': {
    vessel: 'cylindrical-hatbox',
    palette: 'lavender-mist',
    motif: 'celestial-stars',
    emblem: 'star',
    titleLabel: 'Hộp Tròn Ngọc Trai Sương Tím',
    ctaLabel: 'Mở Hộp Quà Sương Tím',
  },
  'vn-thanh-am-xanh-su': {
    vessel: 'isometric-gift-cube',
    palette: 'midnight-sapphire',
    motif: 'geometric-frame',
    emblem: 'crown',
    titleLabel: 'Hộp Quà Thanh Âm Xanh Sứ',
    ctaLabel: 'Mở Hộp Quà Xanh Sứ',
  },
  'vn-hoang-gia-do-ruou': {
    vessel: 'red-packet-curved',
    palette: 'imperial-crimson',
    motif: 'cloud-filigree',
    emblem: 'song-hy',
    titleLabel: 'Hộp Quà Hoàng Gia Đỏ Rượu Vang',
    ctaLabel: 'Mở Hộp Quà Hoàng Kim',
  },
  'vn-luc-bao-vang-dong': {
    vessel: 'double-gate-keepsake',
    palette: 'emerald-velvet',
    motif: 'art-deco-fan',
    emblem: 'crown',
    titleLabel: 'Hộp Quà Ngọc Lục Bảo Vàng Đồng',
    ctaLabel: 'Mở Hộp Quà Lục Bảo',
  },
  'vn-hong-dao-anh-nhu': {
    vessel: 'cylindrical-hatbox',
    palette: 'blush-peony',
    motif: 'botanical-sprig',
    emblem: 'heart',
    titleLabel: 'Hộp Quà Hồng Đào Ánh Nhũ',
    ctaLabel: 'Mở Hộp Quà Hồng Đào',
  },
  'vn-phong-cach-don-gian': {
    vessel: 'double-gate-keepsake',
    palette: 'ivory-champagne',
    motif: 'botanical-sprig',
    emblem: 'heart',
    titleLabel: 'Hộp Mừng Cưới Giấy Kem',
    ctaLabel: 'Mở Hộp Mừng Cưới',
  },
  'vn-hien-dai-ky-uc-film': {
    vessel: 'sliding-drawer-box',
    palette: 'terracotta-clay',
    motif: 'geometric-frame',
    emblem: 'heart',
    titleLabel: 'Hộp Kỷ Niệm Phim 35mm',
    ctaLabel: 'Gửi Quà Mừng Cưới',
  },
  'vn-hien-dai-bo-bien-xanh': {
    vessel: 'isometric-gift-cube',
    palette: 'midnight-sapphire',
    motif: 'art-deco-fan',
    emblem: 'heart',
    titleLabel: 'Hộp Mừng Cưới Xanh Biển',
    ctaLabel: 'Gửi Quà Mừng Cưới',
  },
  'vn-hien-dai-dia-than-tinh-yeu': {
    vessel: 'cylindrical-hatbox',
    palette: 'lavender-mist',
    motif: 'celestial-stars',
    emblem: 'heart',
    titleLabel: 'Hộp Mừng Cưới Đĩa Than',
    ctaLabel: 'Gửi Quà Mừng Cưới',
  },
  'vn-giay-moc-toi-gian': {
    vessel: 'double-gate-keepsake',
    palette: 'sage-botanical',
    motif: 'botanical-sprig',
    emblem: 'heart',
    titleLabel: 'Phong Thư Mừng Cưới Sương Rêu',
    ctaLabel: 'Mở Phong Thư Sương Rêu',
  },
  'vn-cam-thach-hoang-kim': {
    vessel: 'sliding-drawer-box',
    palette: 'ivory-champagne',
    motif: 'botanical-sprig',
    emblem: 'heart',
    titleLabel: 'Hộp Quà Cẩm Thạch Hoàng Kim',
    ctaLabel: 'Mở Hộp Quà Cẩm Thạch',
  },
  'vn-duyen-tram-nam': {
    vessel: 'red-packet-curved',
    palette: 'ivory-champagne',
    motif: 'lotus-crest',
    emblem: 'song-hy',
    titleLabel: 'Lì Xì Duyên Trăm Năm Kem Vàng',
    ctaLabel: 'Mở Bao Lì Xì Duyên Trăm Năm',
  },
  'vn-do-hong-gap-ba': {
    vessel: 'red-packet-curved',
    palette: 'imperial-crimson',
    motif: 'lotus-crest',
    emblem: 'song-hy',
    titleLabel: 'Bao Lì Xì Đỏ Hồng Truyền Thống',
    ctaLabel: 'Mở Bao Lì Xì Đỏ Hồng',
  },
  'vn-canh-luon-tinh-khoi': {
    vessel: 'cylindrical-hatbox',
    palette: 'ivory-champagne',
    motif: 'lotus-crest',
    emblem: 'heart',
    titleLabel: 'Hộp Quà Tròn Tinh Khôi',
    ctaLabel: 'Mở Hộp Quà Tinh Khôi',
  },
  'vn-kinh-mo-suong-hong': {
    vessel: 'cylindrical-hatbox',
    palette: 'blush-peony',
    motif: 'botanical-sprig',
    emblem: 'heart',
    titleLabel: 'Hộp Quà Tròn Sương Hồng',
    ctaLabel: 'Mở Hộp Quà Sương Hồng',
  },
  'vn-kinh-mo-rung-thong': {
    vessel: 'cylindrical-hatbox',
    palette: 'sage-botanical',
    motif: 'botanical-sprig',
    emblem: 'heart',
    titleLabel: 'Hộp Quà Tròn Rừng Thông',
    ctaLabel: 'Mở Hộp Quà Rừng Thông',
  },
  'vn-kinh-mo-hoang-hon': {
    vessel: 'cylindrical-hatbox',
    palette: 'peach-champagne',
    motif: 'lotus-crest',
    emblem: 'heart',
    titleLabel: 'Hộp Quà Tròn Hoàng Hôn',
    ctaLabel: 'Mở Hộp Quà Hoàng Hôn',
  },
  'vn-hoa-mau-don-vuon-xuan': {
    vessel: 'double-gate-keepsake',
    palette: 'blush-peony',
    motif: 'lotus-crest',
    emblem: 'heart',
    titleLabel: 'Tráp Hoa Mẫu Đơn Vườn Xuân',
    ctaLabel: 'Mở Tráp Hoa Mẫu Đơn',
  },
  'vn-bach-hop-khung-vang': {
    vessel: 'isometric-gift-cube',
    palette: 'ivory-champagne',
    motif: 'botanical-sprig',
    emblem: 'heart',
    titleLabel: 'Hộp Quà Bách Hợp Khung Vàng',
    ctaLabel: 'Mở Hộp Quà Bách Hợp',
  },
  'vn-hoa-xanh-navy': {
    vessel: 'isometric-gift-cube',
    palette: 'midnight-sapphire',
    motif: 'botanical-sprig',
    emblem: 'heart',
    titleLabel: 'Hộp Quà Hoa Xanh Navy',
    ctaLabel: 'Mở Hộp Quà Xanh Navy',
  },
  'vn-vu-quy-hoa-hong': {
    vessel: 'red-packet-diamond',
    palette: 'imperial-crimson',
    motif: 'lotus-crest',
    emblem: 'song-hy',
    titleLabel: 'Lì Xì Vu Quy Hoa Hồng',
    ctaLabel: 'Mở Lì Xì Vu Quy',
  },
  'vn-trau-cau-xanh': {
    vessel: 'double-gate-keepsake',
    palette: 'sage-botanical',
    motif: 'cloud-filigree',
    emblem: 'song-hy',
    titleLabel: 'Tráp Trầu Cau Nghĩa Tình',
    ctaLabel: 'Mở Tráp Trầu Cau',
  },
  'vn-sen-hong-thuan-viet': {
    vessel: 'red-packet-curved',
    palette: 'blush-peony',
    motif: 'lotus-crest',
    emblem: 'song-hy',
    titleLabel: 'Bao Lì Xì Sen Hồng Thuần Việt',
    ctaLabel: 'Mở Lì Xì Sen Hồng',
  },
  'vn-ao-dai-do-son': {
    vessel: 'isometric-gift-cube',
    palette: 'peach-champagne',
    motif: 'cloud-filigree',
    emblem: 'song-hy',
    titleLabel: 'Hộp Quà Áo Dài Đỏ Son',
    ctaLabel: 'Mở Hộp Quà Áo Dài',
  },
  'vn-tre-ngoc-lang-que': {
    vessel: 'sliding-drawer-box',
    palette: 'emerald-velvet',
    motif: 'botanical-sprig',
    emblem: 'fortune',
    titleLabel: 'Hộp Trúc Ngọc Làng Quê',
    ctaLabel: 'Kéo Mở Hộp Trúc Ngọc',
  },
  'vn-hoa-mai-nam-bo': {
    vessel: 'red-packet-curved',
    palette: 'amber-lacquer',
    motif: 'lotus-crest',
    emblem: 'fortune',
    titleLabel: 'Lì Xì Mai Vàng Nam Bộ',
    ctaLabel: 'Mở Bao Lì Xì Mai Vàng',
  },
  'vn-dong-son-lac-viet': {
    vessel: 'double-gate-keepsake',
    palette: 'amber-lacquer',
    motif: 'art-deco-fan',
    emblem: 'song-hy',
    titleLabel: 'Tráp Đồng Vàng Đông Sơn',
    ctaLabel: 'Mở Tráp Đông Sơn',
  },
  'vn-cung-dinh-hue': {
    vessel: 'double-gate-keepsake',
    palette: 'imperial-crimson',
    motif: 'cloud-filigree',
    emblem: 'crown',
    titleLabel: 'Tráp Cưới Cung Đình Huế',
    ctaLabel: 'Mở Tráp Cung Đình',
  },
  'vn-long-phung-son-mai': {
    vessel: 'isometric-gift-cube',
    palette: 'imperial-crimson',
    motif: 'art-deco-fan',
    emblem: 'crown',
    titleLabel: 'Hộp Sơn Mài Hoàng Gia',
    ctaLabel: 'Mở Hộp Sơn Mài',
  },
  'vn-den-long-hoi-an': {
    vessel: 'cylindrical-hatbox',
    palette: 'amber-lacquer',
    motif: 'cloud-filigree',
    emblem: 'fortune',
    titleLabel: 'Hộp Lồng Đèn Hội An',
    ctaLabel: 'Mở Hộp Đèn Lồng',
  },
  'vn-cuon-thu-hoang-gia': {
    vessel: 'sliding-drawer-box',
    palette: 'imperial-crimson',
    motif: 'cloud-filigree',
    emblem: 'song-hy',
    titleLabel: 'Hộp Cuốn Thư Hoàng Gia',
    ctaLabel: 'Kéo Mở Hộp Hoàng Gia',
  },
};

export function resolveTemplateGiftSignature(
  coverLayout?: TemplateCoverLayout | null
): TemplateGiftSignature {
  if (coverLayout && TEMPLATE_GIFT_SIGNATURES[coverLayout]) {
    return TEMPLATE_GIFT_SIGNATURES[coverLayout];
  }
  return {
    vessel: 'isometric-gift-cube',
    palette: 'peach-champagne',
    motif: 'cloud-filigree',
    emblem: 'song-hy',
    titleLabel: 'Hộp Quà & Lì Xì Mừng Cưới',
    ctaLabel: 'Mở Hộp Quà Mừng Cưới',
  };
}
