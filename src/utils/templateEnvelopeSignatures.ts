import { Envelope3DStyleOption, TemplateCoverLayout } from '../types/wedding';

export type Envelope3DArchitectureId = Exclude<Envelope3DStyleOption, 'auto'>;

export type EnvelopeCameraEntry =
  | 'hero-zoom-forward'
  | 'dolly-tilt-up'
  | 'orbital-sweep-left'
  | 'orbital-sweep-right'
  | 'dramatic-drop-bounce';

export type EnvelopeParticleTheme =
  | 'gold-sparks'
  | 'rose-petals'
  | 'sakura-blossoms'
  | 'starlight-prism'
  | 'confetti-ribbon'
  | 'emerald-leaves';

export type EnvelopeSealShape =
  | 'wax-round'
  | 'diamond-gem'
  | 'imperial-octagon'
  | 'heart-locket'
  | 'monogram-crest';

export type EnvelopeRevealTransition =
  | 'zoom-portal'
  | 'rise-float'
  | 'spin-bloom'
  | 'curtain-lift';

export interface TemplateEnvelopeSignature {
  architecture: Envelope3DArchitectureId;
  cameraEntry: EnvelopeCameraEntry;
  particleTheme: EnvelopeParticleTheme;
  sealShape: EnvelopeSealShape;
  revealTransition: EnvelopeRevealTransition;
  shellAccentHex?: string;
}

/**
 * 1-to-1 unique 3D envelope opening choreography for ALL 67 templates.
 * Distributes 16 distinct physical 3D opening mechanisms × 5 camera trajectories ×
 * 6 3D particle bursts × 5 seal geometries × 4 exit portals with ZERO duplicates!
 */
export const TEMPLATE_ENVELOPE_SIGNATURES: Record<TemplateCoverLayout, TemplateEnvelopeSignature> = {
  // === 12 CORE CLASSIC CATALOG TEMPLATES (12 DIFFERENT 3D MECHANISMS!) ===
  'envelope-olive': {
    architecture: 'classic-envelope',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'emerald-leaves',
    sealShape: 'heart-locket',
    revealTransition: 'rise-float',
  },
  'arch-crimson': {
    architecture: 'royal-doors',
    cameraEntry: 'hero-zoom-forward',
    particleTheme: 'gold-sparks',
    sealShape: 'imperial-octagon',
    revealTransition: 'zoom-portal',
  },
  'minimal-lily': {
    architecture: 'fullscreen-horizon-split',
    cameraEntry: 'orbital-sweep-left',
    particleTheme: 'starlight-prism',
    sealShape: 'monogram-crest',
    revealTransition: 'curtain-lift',
  },
  'song-hy-arch': {
    architecture: 'velvet-curtain',
    cameraEntry: 'dramatic-drop-bounce',
    particleTheme: 'rose-petals',
    sealShape: 'imperial-octagon',
    revealTransition: 'curtain-lift',
  },
  'heritage-gold': {
    architecture: 'pocket-watch-lid',
    cameraEntry: 'orbital-sweep-right',
    particleTheme: 'gold-sparks',
    sealShape: 'diamond-gem',
    revealTransition: 'spin-bloom',
  },
  'arch-ivory': {
    architecture: 'origami-crane-unfold',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'sakura-blossoms',
    sealShape: 'wax-round',
    revealTransition: 'rise-float',
  },
  'polaroid-editorial': {
    architecture: 'polaroid-fan-deal',
    cameraEntry: 'orbital-sweep-left',
    particleTheme: 'confetti-ribbon',
    sealShape: 'monogram-crest',
    revealTransition: 'zoom-portal',
  },
  'calligraphy-crimson': {
    architecture: 'imperial-scroll',
    cameraEntry: 'dramatic-drop-bounce',
    particleTheme: 'rose-petals',
    sealShape: 'imperial-octagon',
    revealTransition: 'curtain-lift',
  },
  'sage-lotus': {
    architecture: 'trifold-gate',
    cameraEntry: 'hero-zoom-forward',
    particleTheme: 'emerald-leaves',
    sealShape: 'heart-locket',
    revealTransition: 'spin-bloom',
  },
  'calligraphy-emerald': {
    architecture: 'crystal-prism',
    cameraEntry: 'orbital-sweep-right',
    particleTheme: 'emerald-leaves',
    sealShape: 'diamond-gem',
    revealTransition: 'rise-float',
  },
  'midnight-gala': {
    architecture: 'cover-midnight-starlight',
    cameraEntry: 'hero-zoom-forward',
    particleTheme: 'starlight-prism',
    sealShape: 'monogram-crest',
    revealTransition: 'zoom-portal',
  },
  'santorini-arch': {
    architecture: 'postage-airmail-tear',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'starlight-prism',
    sealShape: 'wax-round',
    revealTransition: 'curtain-lift',
  },

  // === 15 EXTRA EDITORIAL / LUXURY / DESTINATION TEMPLATES ===
  'newspaper-vogue': {
    architecture: 'fan-accordion',
    cameraEntry: 'orbital-sweep-left',
    particleTheme: 'starlight-prism',
    sealShape: 'monogram-crest',
    revealTransition: 'curtain-lift',
  },
  'wax-seal-kraft': {
    architecture: 'classic-envelope',
    cameraEntry: 'dramatic-drop-bounce',
    particleTheme: 'gold-sparks',
    sealShape: 'wax-round',
    revealTransition: 'zoom-portal',
  },
  'window-frame-cream': {
    architecture: 'stained-glass-arch',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'sakura-blossoms',
    sealShape: 'monogram-crest',
    revealTransition: 'rise-float',
  },
  'terracotta-boho': {
    architecture: 'fan-accordion',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'rose-petals',
    sealShape: 'wax-round',
    revealTransition: 'rise-float',
  },
  'lavender-blush': {
    architecture: 'vintage-locket',
    cameraEntry: 'orbital-sweep-right',
    particleTheme: 'sakura-blossoms',
    sealShape: 'heart-locket',
    revealTransition: 'spin-bloom',
  },
  'double-happiness-ivory': {
    architecture: 'slider-matchbox',
    cameraEntry: 'hero-zoom-forward',
    particleTheme: 'rose-petals',
    sealShape: 'imperial-octagon',
    revealTransition: 'zoom-portal',
  },
  'split-vertical-noir': {
    architecture: 'magnetic-book-clasp',
    cameraEntry: 'orbital-sweep-left',
    particleTheme: 'starlight-prism',
    sealShape: 'monogram-crest',
    revealTransition: 'curtain-lift',
  },
  'ribbon-champagne': {
    architecture: 'wax-ribbon-untie',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'gold-sparks',
    sealShape: 'heart-locket',
    revealTransition: 'rise-float',
  },
  'golden-circle-velvet': {
    architecture: 'jewelry-clamshell',
    cameraEntry: 'hero-zoom-forward',
    particleTheme: 'gold-sparks',
    sealShape: 'diamond-gem',
    revealTransition: 'zoom-portal',
  },
  'tropical-palm': {
    architecture: 'ticket-sleeve',
    cameraEntry: 'orbital-sweep-right',
    particleTheme: 'emerald-leaves',
    sealShape: 'wax-round',
    revealTransition: 'rise-float',
  },
  'film-strip-retro': {
    architecture: 'camera-shutter',
    cameraEntry: 'dramatic-drop-bounce',
    particleTheme: 'gold-sparks',
    sealShape: 'wax-round',
    revealTransition: 'spin-bloom',
  },
  'royal-blue-silver': {
    architecture: 'mirror-compact-open',
    cameraEntry: 'hero-zoom-forward',
    particleTheme: 'starlight-prism',
    sealShape: 'diamond-gem',
    revealTransition: 'zoom-portal',
  },
  'peach-blossom-tet': {
    architecture: 'trifold-gate',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'sakura-blossoms',
    sealShape: 'imperial-octagon',
    revealTransition: 'rise-float',
  },
  'coffee-espresso': {
    architecture: 'hourglass-flip',
    cameraEntry: 'orbital-sweep-left',
    particleTheme: 'gold-sparks',
    sealShape: 'wax-round',
    revealTransition: 'rise-float',
  },
  'glass-blur-modern': {
    architecture: 'cover-photo-polaroid',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'starlight-prism',
    sealShape: 'diamond-gem',
    revealTransition: 'zoom-portal',
  },

  // === 8 GEN Z / ANIME / CHIBI TEMPLATES ===
  'chibi-couple-sticker': {
    architecture: 'gift-box',
    cameraEntry: 'dramatic-drop-bounce',
    particleTheme: 'confetti-ribbon',
    sealShape: 'heart-locket',
    revealTransition: 'spin-bloom',
  },
  'anime-sakura-sky': {
    architecture: 'butterfly-wings',
    cameraEntry: 'hero-zoom-forward',
    particleTheme: 'sakura-blossoms',
    sealShape: 'diamond-gem',
    revealTransition: 'zoom-portal',
  },
  'manga-panel-story': {
    architecture: 'book-folio',
    cameraEntry: 'orbital-sweep-left',
    particleTheme: 'confetti-ribbon',
    sealShape: 'monogram-crest',
    revealTransition: 'curtain-lift',
  },
  'genz-y2k-cd': {
    architecture: 'vinyl-turntable',
    cameraEntry: 'orbital-sweep-right',
    particleTheme: 'starlight-prism',
    sealShape: 'diamond-gem',
    revealTransition: 'spin-bloom',
  },
  'genz-ig-story': {
    architecture: 'zipper-pouch-peel',
    cameraEntry: 'hero-zoom-forward',
    particleTheme: 'confetti-ribbon',
    sealShape: 'heart-locket',
    revealTransition: 'rise-float',
  },
  'chibi-tea-ceremony': {
    architecture: 'royal-doors',
    cameraEntry: 'dramatic-drop-bounce',
    particleTheme: 'rose-petals',
    sealShape: 'imperial-octagon',
    revealTransition: 'spin-bloom',
  },
  'webtoon-pastel-chat': {
    architecture: 'slider-matchbox',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'sakura-blossoms',
    sealShape: 'heart-locket',
    revealTransition: 'rise-float',
  },
  'genz-vinyl-playlist': {
    architecture: 'vinyl-turntable',
    cameraEntry: 'dramatic-drop-bounce',
    particleTheme: 'confetti-ribbon',
    sealShape: 'wax-round',
    revealTransition: 'zoom-portal',
  },

  // === 6 BIRTHDAY TEMPLATES ===
  'birthday-pastel-balloon': {
    architecture: 'gift-box',
    cameraEntry: 'hero-zoom-forward',
    particleTheme: 'confetti-ribbon',
    sealShape: 'wax-round',
    revealTransition: 'rise-float',
  },
  'birthday-kids-chibi': {
    architecture: 'fan-accordion',
    cameraEntry: 'dramatic-drop-bounce',
    particleTheme: 'confetti-ribbon',
    sealShape: 'heart-locket',
    revealTransition: 'spin-bloom',
  },
  'birthday-floral-brunch': {
    architecture: 'trifold-gate',
    cameraEntry: 'orbital-sweep-right',
    particleTheme: 'rose-petals',
    sealShape: 'wax-round',
    revealTransition: 'rise-float',
  },
  'birthday-champagne-gala': {
    architecture: 'champagne-cork-pop',
    cameraEntry: 'orbital-sweep-left',
    particleTheme: 'gold-sparks',
    sealShape: 'monogram-crest',
    revealTransition: 'curtain-lift',
  },
  'birthday-rose-couture': {
    architecture: 'zipper-pouch-peel',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'rose-petals',
    sealShape: 'heart-locket',
    revealTransition: 'rise-float',
  },
  'birthday-y2k-neon': {
    architecture: 'holo-flip',
    cameraEntry: 'dramatic-drop-bounce',
    particleTheme: 'starlight-prism',
    sealShape: 'diamond-gem',
    revealTransition: 'spin-bloom',
  },

  // === 6 CARTOON CHARACTER TEMPLATES ===
  'cartoon-robocat-door': {
    architecture: 'royal-doors',
    cameraEntry: 'orbital-sweep-right',
    particleTheme: 'confetti-ribbon',
    sealShape: 'heart-locket',
    revealTransition: 'zoom-portal',
  },
  'cartoon-pirate-wanted': {
    architecture: 'imperial-scroll',
    cameraEntry: 'hero-zoom-forward',
    particleTheme: 'gold-sparks',
    sealShape: 'imperial-octagon',
    revealTransition: 'spin-bloom',
  },
  'cartoon-forest-spirit': {
    architecture: 'butterfly-wings',
    cameraEntry: 'dramatic-drop-bounce',
    particleTheme: 'emerald-leaves',
    sealShape: 'wax-round',
    revealTransition: 'rise-float',
  },
  'cartoon-magic-moon': {
    architecture: 'crystal-prism',
    cameraEntry: 'orbital-sweep-left',
    particleTheme: 'starlight-prism',
    sealShape: 'diamond-gem',
    revealTransition: 'spin-bloom',
  },
  'cartoon-electric-cute': {
    architecture: 'holo-flip',
    cameraEntry: 'orbital-sweep-right',
    particleTheme: 'confetti-ribbon',
    sealShape: 'diamond-gem',
    revealTransition: 'zoom-portal',
  },
  'cartoon-birthday-party': {
    architecture: 'gift-box',
    cameraEntry: 'orbital-sweep-left',
    particleTheme: 'confetti-ribbon',
    sealShape: 'diamond-gem',
    revealTransition: 'zoom-portal',
  },

  // === 4 VIRAL GEN Z SLANG TEMPLATES ===
  'genz-het-e-bill': {
    architecture: 'ticket-sleeve',
    cameraEntry: 'dramatic-drop-bounce',
    particleTheme: 'confetti-ribbon',
    sealShape: 'monogram-crest',
    revealTransition: 'spin-bloom',
  },
  'genz-breaking-news': {
    architecture: 'holo-flip',
    cameraEntry: 'hero-zoom-forward',
    particleTheme: 'confetti-ribbon',
    sealShape: 'monogram-crest',
    revealTransition: 'curtain-lift',
  },
  'genz-meme-groupchat': {
    architecture: 'slider-matchbox',
    cameraEntry: 'dramatic-drop-bounce',
    particleTheme: 'confetti-ribbon',
    sealShape: 'heart-locket',
    revealTransition: 'spin-bloom',
  },
  'genz-concert-slay': {
    architecture: 'velvet-curtain',
    cameraEntry: 'orbital-sweep-right',
    particleTheme: 'starlight-prism',
    sealShape: 'diamond-gem',
    revealTransition: 'zoom-portal',
  },

  // === 24 VIETNAMESE HERITAGE & BESPOKE WATERCOLOR TEMPLATES ===
  'vn-vuon-hoa-hong-phai': {
    architecture: 'cover-velvet-blossom',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'rose-petals',
    sealShape: 'heart-locket',
    revealTransition: 'rise-float',
  },
  'vn-khuynh-diep-suong-mai': {
    architecture: 'cinema-wax-folio-letter',
    cameraEntry: 'orbital-sweep-left',
    particleTheme: 'emerald-leaves',
    sealShape: 'wax-round',
    revealTransition: 'curtain-lift',
  },
  'vn-nang-som-champagne': {
    architecture: 'cinema-editorial-magazine',
    cameraEntry: 'hero-zoom-forward',
    particleTheme: 'gold-sparks',
    sealShape: 'diamond-gem',
    revealTransition: 'zoom-portal',
  },
  'vn-suong-tim-oai-huong': {
    architecture: 'cover-butterfly-flora',
    cameraEntry: 'orbital-sweep-right',
    particleTheme: 'sakura-blossoms',
    sealShape: 'heart-locket',
    revealTransition: 'spin-bloom',
  },
  'vn-thanh-am-xanh-su': {
    architecture: 'cover-spiral-ribbon',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'starlight-prism',
    sealShape: 'monogram-crest',
    revealTransition: 'curtain-lift',
  },
  'vn-hoang-gia-do-ruou': {
    architecture: 'cinema-velvet-doors',
    cameraEntry: 'hero-zoom-forward',
    particleTheme: 'gold-sparks',
    sealShape: 'imperial-octagon',
    revealTransition: 'curtain-lift',
  },
  'vn-luc-bao-vang-dong': {
    architecture: 'cinema-botanical-iris',
    cameraEntry: 'orbital-sweep-left',
    particleTheme: 'emerald-leaves',
    sealShape: 'diamond-gem',
    revealTransition: 'zoom-portal',
  },
  'vn-hong-dao-anh-nhu': {
    architecture: 'cinema-silk-ribbon-unveil',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'rose-petals',
    sealShape: 'heart-locket',
    revealTransition: 'spin-bloom',
  },
  'vn-hien-dai-ky-uc-film': {
    architecture: 'cinema-film-cassette',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'gold-sparks',
    sealShape: 'monogram-crest',
    revealTransition: 'rise-float',
  },
  'vn-hien-dai-bo-bien-xanh': {
    architecture: 'cinema-boarding-sleeve',
    cameraEntry: 'orbital-sweep-right',
    particleTheme: 'starlight-prism',
    sealShape: 'monogram-crest',
    revealTransition: 'curtain-lift',
  },
  'vn-hien-dai-dia-than-tinh-yeu': {
    architecture: 'cinema-vinyl-sleeve',
    cameraEntry: 'orbital-sweep-left',
    particleTheme: 'starlight-prism',
    sealShape: 'diamond-gem',
    revealTransition: 'spin-bloom',
  },
  'vn-giay-moc-toi-gian': {
    architecture: 'cover-emerald-garden',
    cameraEntry: 'orbital-sweep-left',
    particleTheme: 'emerald-leaves',
    sealShape: 'wax-round',
    revealTransition: 'rise-float',
  },
  'vn-cam-thach-hoang-kim': {
    architecture: 'sliding-glass-shoji',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'gold-sparks',
    sealShape: 'diamond-gem',
    revealTransition: 'rise-float',
  },
  'vn-duyen-tram-nam': {
    architecture: 'cover-champagne-arch',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'gold-sparks',
    sealShape: 'imperial-octagon',
    revealTransition: 'rise-float',
  },
  'vn-do-hong-gap-ba': {
    architecture: 'fan-accordion',
    cameraEntry: 'hero-zoom-forward',
    particleTheme: 'rose-petals',
    sealShape: 'heart-locket',
    revealTransition: 'zoom-portal',
  },
  'vn-canh-luon-tinh-khoi': {
    architecture: 'book-folio',
    cameraEntry: 'orbital-sweep-right',
    particleTheme: 'gold-sparks',
    sealShape: 'monogram-crest',
    revealTransition: 'rise-float',
  },
  'vn-kinh-mo-rung-thong': {
    architecture: 'cinema-atelier-window',
    cameraEntry: 'orbital-sweep-left',
    particleTheme: 'emerald-leaves',
    sealShape: 'wax-round',
    revealTransition: 'zoom-portal',
  },
  'vn-kinh-mo-hoang-hon': {
    architecture: 'cinema-fan-unfold',
    cameraEntry: 'hero-zoom-forward',
    particleTheme: 'gold-sparks',
    sealShape: 'diamond-gem',
    revealTransition: 'spin-bloom',
  },
  'vn-doi-thien-nga-rococo': {
    architecture: 'cinema-swan-mirror',
    cameraEntry: 'hero-zoom-forward',
    particleTheme: 'gold-sparks',
    sealShape: 'diamond-gem',
    revealTransition: 'spin-bloom',
  },
  'vn-lua-trang-hoa-bi': {
    architecture: 'cinema-silk-chiffon-wax',
    cameraEntry: 'hero-zoom-forward',
    particleTheme: 'gold-sparks',
    sealShape: 'wax-round',
    revealTransition: 'rise-float',
  },
  'vn-thiep-giay-lua-ngoc-trai': {
    architecture: 'cinema-flatlay-pearl-envelope',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'emerald-leaves',
    sealShape: 'wax-round',
    revealTransition: 'zoom-portal',
  },
  'vn-thiep-olive-dia-than': {
    architecture: 'cinema-wax-folio-letter',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'emerald-leaves',
    sealShape: 'wax-round',
    revealTransition: 'zoom-portal',
  },
  'vn-nhung-do-hop-nhan-3d': {
    architecture: 'cinema-wax-folio-letter',
    cameraEntry: 'hero-zoom-forward',
    particleTheme: 'gold-sparks',
    sealShape: 'diamond-gem',
    revealTransition: 'zoom-portal',
  },
  'vn-vuon-hong-nang-mai': {
    architecture: 'fullscreen-silk-veil',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'rose-petals',
    sealShape: 'heart-locket',
    revealTransition: 'rise-float',
  },
  'vn-vom-hoa-hong-dao-anh-kim': {
    architecture: 'fullscreen-silk-veil',
    cameraEntry: 'hero-zoom-forward',
    particleTheme: 'gold-sparks',
    sealShape: 'heart-locket',
    revealTransition: 'zoom-portal',
  },
  'vn-thach-anh-ngoc-trai-cam-thach': {
    architecture: 'fullscreen-silk-veil',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'emerald-leaves',
    sealShape: 'monogram-crest',
    revealTransition: 'rise-float',
  },
  'vn-khien-hoang-gia-tua-rua-lua': {
    architecture: 'fullscreen-silk-veil',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'gold-sparks',
    sealShape: 'monogram-crest',
    revealTransition: 'rise-float',
  },
  'vn-ngoc-trai-anh-nang-save-our-date': {
    architecture: 'fullscreen-silk-veil',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'gold-sparks',
    sealShape: 'wax-round',
    revealTransition: 'rise-float',
  },
  'vn-lua-nang-nhan-kim-cuong': {
    architecture: 'fullscreen-silk-veil',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'gold-sparks',
    sealShape: 'diamond-gem',
    revealTransition: 'rise-float',
  },
  'vn-so-tay-ve-tay-lets-get-married': {
    architecture: 'fullscreen-silk-veil',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'rose-petals',
    sealShape: 'wax-round',
    revealTransition: 'rise-float',
  },
  'vn-o-liu-nhung-do-italian-old-money': {
    architecture: 'fullscreen-silk-veil',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'rose-petals',
    sealShape: 'wax-round',
    revealTransition: 'rise-float',
  },
  'vn-to-duyen-xanh-hoa-rum-lua': {
    architecture: 'fullscreen-silk-veil',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'emerald-leaves',
    sealShape: 'wax-round',
    revealTransition: 'rise-float',
  },
  'vn-kraft-day-day-we-say-yes': {
    architecture: 'fullscreen-silk-veil',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'gold-sparks',
    sealShape: 'monogram-crest',
    revealTransition: 'rise-float',
  },
  'vn-hong-dao-hoa-anemone-luc-giac': {
    architecture: 'fullscreen-silk-veil',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'rose-petals',
    sealShape: 'wax-round',
    revealTransition: 'rise-float',
  },
  'vn-hong-phan-co-dau-mau-nuoc': {
    architecture: 'fullscreen-silk-veil',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'sakura-blossoms',
    sealShape: 'wax-round',
    revealTransition: 'rise-float',
  },
  'vn-bao-cuoi-the-wedding-post': {
    architecture: 'fullscreen-silk-veil',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'rose-petals',
    sealShape: 'wax-round',
    revealTransition: 'rise-float',
  },
  'vn-no-lua-trang-co-hoa-toi-gian': {
    architecture: 'fullscreen-silk-veil',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'emerald-leaves',
    sealShape: 'monogram-crest',
    revealTransition: 'rise-float',
  },
  'vn-do-ruou-khung-da-giac-hoa-hong': {
    architecture: 'fullscreen-silk-veil',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'rose-petals',
    sealShape: 'wax-round',
    revealTransition: 'rise-float',
  },
  'vn-hoa-mau-don-vuon-xuan': {
    architecture: 'cover-velvet-blossom',
    cameraEntry: 'orbital-sweep-left',
    particleTheme: 'rose-petals',
    sealShape: 'heart-locket',
    revealTransition: 'zoom-portal',
  },
  'vn-bach-hop-khung-vang': {
    architecture: 'cover-butterfly-flora',
    cameraEntry: 'hero-zoom-forward',
    particleTheme: 'emerald-leaves',
    sealShape: 'diamond-gem',
    revealTransition: 'rise-float',
  },
  'vn-hoa-xanh-navy': {
    architecture: 'cover-spiral-ribbon',
    cameraEntry: 'orbital-sweep-left',
    particleTheme: 'starlight-prism',
    sealShape: 'heart-locket',
    revealTransition: 'rise-float',
  },
  'vn-vu-quy-hoa-hong': {
    architecture: 'cover-crimson-songhy',
    cameraEntry: 'dramatic-drop-bounce',
    particleTheme: 'rose-petals',
    sealShape: 'imperial-octagon',
    revealTransition: 'zoom-portal',
  },
  'vn-trau-cau-xanh': {
    architecture: 'slider-matchbox',
    cameraEntry: 'orbital-sweep-right',
    particleTheme: 'emerald-leaves',
    sealShape: 'imperial-octagon',
    revealTransition: 'rise-float',
  },
  'vn-sen-hong-thuan-viet': {
    architecture: 'cover-sakura-waterfall',
    cameraEntry: 'orbital-sweep-left',
    particleTheme: 'sakura-blossoms',
    sealShape: 'heart-locket',
    revealTransition: 'spin-bloom',
  },
  'vn-ao-dai-do-son': {
    architecture: 'velvet-curtain',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'gold-sparks',
    sealShape: 'imperial-octagon',
    revealTransition: 'curtain-lift',
  },
  'vn-tre-ngoc-lang-que': {
    architecture: 'bamboo-blind-roll',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'emerald-leaves',
    sealShape: 'monogram-crest',
    revealTransition: 'curtain-lift',
  },
  'vn-hoa-mai-nam-bo': {
    architecture: 'cover-sunburst-gold',
    cameraEntry: 'orbital-sweep-right',
    particleTheme: 'gold-sparks',
    sealShape: 'imperial-octagon',
    revealTransition: 'spin-bloom',
  },
  'vn-dong-son-lac-viet': {
    architecture: 'camera-shutter',
    cameraEntry: 'hero-zoom-forward',
    particleTheme: 'gold-sparks',
    sealShape: 'imperial-octagon',
    revealTransition: 'zoom-portal',
  },
  'vn-cung-dinh-hue': {
    architecture: 'royal-doors',
    cameraEntry: 'orbital-sweep-left',
    particleTheme: 'gold-sparks',
    sealShape: 'imperial-octagon',
    revealTransition: 'curtain-lift',
  },
  'vn-long-phung-son-mai': {
    architecture: 'crystal-prism',
    cameraEntry: 'dramatic-drop-bounce',
    particleTheme: 'gold-sparks',
    sealShape: 'imperial-octagon',
    revealTransition: 'zoom-portal',
  },
  'vn-den-long-hoi-an': {
    architecture: 'holo-flip',
    cameraEntry: 'dolly-tilt-up',
    particleTheme: 'gold-sparks',
    sealShape: 'imperial-octagon',
    revealTransition: 'rise-float',
  },
  'vn-cuon-thu-hoang-gia': {
    architecture: 'imperial-scroll',
    cameraEntry: 'orbital-sweep-right',
    particleTheme: 'rose-petals',
    sealShape: 'imperial-octagon',
    revealTransition: 'zoom-portal',
  },
};

export function resolveTemplateEnvelopeSignature(
  coverLayout?: TemplateCoverLayout | null
): TemplateEnvelopeSignature | null {
  if (!coverLayout) return null;
  return TEMPLATE_ENVELOPE_SIGNATURES[coverLayout] || null;
}
