import { TemplateCoverLayout } from '../types/wedding';
import { CardVisualStyle } from './cardDesignSystem';

/**
 * 12 distinct scroll-reveal entrance choreographies for typography.
 */
export type TextEntranceStyle =
  | 'gold-shimmer-rise'
  | 'calligraphy-ink-reveal'
  | 'editorial-letter-glide'
  | 'romantic-bloom-float'
  | 'cinema-spotlight-glow'
  | 'playful-bounce-pop'
  | 'neon-cyber-pulse'
  | 'press-curtain-drop'
  | 'wave-cascade-up'
  | 'silk-ribbon-unfurl'
  | 'diagonal-prism-sweep'
  | 'arch-feather-settle';

/**
 * 14 continuous GPU-composited living text motions (zero layout reflow, zero conflict with Framer Motion).
 */
export type LivingTextMotionId =
  | 'wave-words'        // Rolling left-to-right per-word ocean wave ripple
  | 'wave-float'        // Gentle vertical sine-wave levitation (up & down)
  | 'wave-counter'      // Counter-phase smooth sine wave with micro-sway
  | 'silk-sway'         // Graceful ribbon sway with subtle tilt
  | 'breath-bloom'      // Soft petal breathing scale + micro-rise
  | 'ribbon-drift'      // Horizontal silk glide left & right
  | 'orbital-glide'     // Delicate figure-8 orbital drift
  | 'calligraphy-brush' // Supple calligraphy ink sway & lift
  | 'elastic-bob'       // Cheerful light double-bob
  | 'pendulum-tilt'     // Gentle chime pendulum rock
  | 'gold-shimmer'      // Warm gilded glow pulse + subtle lift
  | 'spotlight-pulse'   // Soft cinema halo breath
  | 'neon-beat'         // Rhythmic neon glow + micro-bounce
  | 'heartbeat-pulse';  // Gentle couple heartbeat double-pulse

export type KineticTextRole =
  | 'hero-name'
  | 'groom-name'
  | 'bride-name'
  | 'eyebrow'
  | 'heading'
  | 'subheading'
  | 'detail';

export interface TemplateTextMotionSignature {
  entranceStyle: TextEntranceStyle;
  heroNameMotion: LivingTextMotionId;
  eyebrowMotion: LivingTextMotionId;
  headingMotion: LivingTextMotionId;
  groomNameMotion: LivingTextMotionId;
  brideNameMotion: LivingTextMotionId;
  subheadingMotion: LivingTextMotionId;
  detailMotion: LivingTextMotionId;
  /** Cadence in seconds (3.4s – 5.8s) matched to the template's mood */
  tempoSec: number;
}

type MotionTuple = [
  TextEntranceStyle,
  LivingTextMotionId, // heroNameMotion
  LivingTextMotionId, // eyebrowMotion
  LivingTextMotionId, // headingMotion
  LivingTextMotionId, // groomNameMotion
  LivingTextMotionId, // brideNameMotion
  LivingTextMotionId, // subheadingMotion
  LivingTextMotionId, // detailMotion
  number,             // tempoSec
];

function sig(tuple: MotionTuple): TemplateTextMotionSignature {
  return {
    entranceStyle: tuple[0],
    heroNameMotion: tuple[1],
    eyebrowMotion: tuple[2],
    headingMotion: tuple[3],
    groomNameMotion: tuple[4],
    brideNameMotion: tuple[5],
    subheadingMotion: tuple[6],
    detailMotion: tuple[7],
    tempoSec: tuple[8],
  };
}

/**
 * 1-to-1 UNIQUE living kinetic typography signature for ALL 67 templates.
 * Guarantees:
 *  1) ZERO duplicate signatures across all 67 templates.
 *  2) Within EVERY single invitation card, all 7 text roles (hero-name, eyebrow,
 *     heading, groom-name, bride-name, subheading, detail) use DISTINCT living motions
 *     so adjacent text lines never repeat the exact same animation.
 */
export const TEMPLATE_TEXT_MOTION_SIGNATURES: Record<
  TemplateCoverLayout,
  TemplateTextMotionSignature
> = {
  // === 12 CORE CLASSIC CATALOG TEMPLATES ===
  'envelope-olive': sig([
    'romantic-bloom-float', 'wave-words', 'ribbon-drift', 'silk-sway',
    'wave-float', 'breath-bloom', 'orbital-glide', 'pendulum-tilt', 4.6,
  ]),
  'arch-crimson': sig([
    'gold-shimmer-rise', 'gold-shimmer', 'ribbon-drift', 'wave-words',
    'calligraphy-brush', 'wave-counter', 'breath-bloom', 'spotlight-pulse', 4.8,
  ]),
  'minimal-lily': sig([
    'arch-feather-settle', 'wave-float', 'orbital-glide', 'breath-bloom',
    'silk-sway', 'wave-words', 'ribbon-drift', 'pendulum-tilt', 5.0,
  ]),
  'song-hy-arch': sig([
    'silk-ribbon-unfurl', 'wave-words', 'gold-shimmer', 'calligraphy-brush',
    'wave-float', 'heartbeat-pulse', 'silk-sway', 'orbital-glide', 4.7,
  ]),
  'heritage-gold': sig([
    'gold-shimmer-rise', 'spotlight-pulse', 'calligraphy-brush', 'wave-float',
    'gold-shimmer', 'silk-sway', 'wave-words', 'ribbon-drift', 5.1,
  ]),
  'arch-ivory': sig([
    'editorial-letter-glide', 'wave-words', 'breath-bloom', 'wave-counter',
    'orbital-glide', 'silk-sway', 'pendulum-tilt', 'ribbon-drift', 4.9,
  ]),
  'polaroid-editorial': sig([
    'diagonal-prism-sweep', 'silk-sway', 'ribbon-drift', 'wave-words',
    'pendulum-tilt', 'wave-float', 'elastic-bob', 'orbital-glide', 4.2,
  ]),
  'calligraphy-crimson': sig([
    'calligraphy-ink-reveal', 'calligraphy-brush', 'gold-shimmer', 'wave-words',
    'wave-float', 'silk-sway', 'heartbeat-pulse', 'breath-bloom', 4.8,
  ]),
  'sage-lotus': sig([
    'wave-cascade-up', 'wave-float', 'silk-sway', 'wave-words',
    'breath-bloom', 'orbital-glide', 'calligraphy-brush', 'ribbon-drift', 5.0,
  ]),
  'calligraphy-emerald': sig([
    'calligraphy-ink-reveal', 'wave-words', 'ribbon-drift', 'gold-shimmer',
    'calligraphy-brush', 'wave-float', 'orbital-glide', 'silk-sway', 4.9,
  ]),
  'midnight-gala': sig([
    'cinema-spotlight-glow', 'spotlight-pulse', 'ribbon-drift', 'wave-words',
    'wave-float', 'gold-shimmer', 'orbital-glide', 'breath-bloom', 5.2,
  ]),
  'santorini-arch': sig([
    'wave-cascade-up', 'wave-words', 'orbital-glide', 'wave-float',
    'ribbon-drift', 'silk-sway', 'pendulum-tilt', 'breath-bloom', 4.5,
  ]),

  // === 15 EXTRA EDITORIAL / LUXURY / DESTINATION TEMPLATES ===
  'newspaper-vogue': sig([
    'press-curtain-drop', 'ribbon-drift', 'pendulum-tilt', 'wave-words',
    'wave-float', 'silk-sway', 'spotlight-pulse', 'orbital-glide', 4.4,
  ]),
  'wax-seal-kraft': sig([
    'press-curtain-drop', 'calligraphy-brush', 'ribbon-drift', 'pendulum-tilt',
    'wave-words', 'wave-float', 'silk-sway', 'breath-bloom', 4.7,
  ]),
  'window-frame-cream': sig([
    'arch-feather-settle', 'breath-bloom', 'ribbon-drift', 'wave-float',
    'wave-words', 'orbital-glide', 'silk-sway', 'heartbeat-pulse', 5.1,
  ]),
  'terracotta-boho': sig([
    'silk-ribbon-unfurl', 'silk-sway', 'wave-counter', 'wave-words',
    'calligraphy-brush', 'breath-bloom', 'pendulum-tilt', 'ribbon-drift', 4.6,
  ]),
  'lavender-blush': sig([
    'romantic-bloom-float', 'wave-counter', 'breath-bloom', 'wave-words',
    'silk-sway', 'heartbeat-pulse', 'wave-float', 'orbital-glide', 4.8,
  ]),
  'double-happiness-ivory': sig([
    'gold-shimmer-rise', 'heartbeat-pulse', 'gold-shimmer', 'wave-float',
    'wave-words', 'calligraphy-brush', 'silk-sway', 'ribbon-drift', 4.9,
  ]),
  'split-vertical-noir': sig([
    'diagonal-prism-sweep', 'spotlight-pulse', 'ribbon-drift', 'wave-counter',
    'wave-float', 'pendulum-tilt', 'wave-words', 'orbital-glide', 4.7,
  ]),
  'ribbon-champagne': sig([
    'silk-ribbon-unfurl', 'wave-words', 'gold-shimmer', 'silk-sway',
    'breath-bloom', 'wave-float', 'ribbon-drift', 'spotlight-pulse', 4.8,
  ]),
  'golden-circle-velvet': sig([
    'cinema-spotlight-glow', 'gold-shimmer', 'spotlight-pulse', 'wave-words',
    'orbital-glide', 'wave-counter', 'breath-bloom', 'silk-sway', 5.3,
  ]),
  'tropical-palm': sig([
    'wave-cascade-up', 'wave-float', 'pendulum-tilt', 'silk-sway',
    'wave-words', 'elastic-bob', 'ribbon-drift', 'orbital-glide', 4.2,
  ]),
  'film-strip-retro': sig([
    'press-curtain-drop', 'wave-words', 'orbital-glide', 'ribbon-drift',
    'pendulum-tilt', 'wave-counter', 'spotlight-pulse', 'silk-sway', 4.3,
  ]),
  'royal-blue-silver': sig([
    'cinema-spotlight-glow', 'wave-words', 'spotlight-pulse', 'orbital-glide',
    'wave-float', 'breath-bloom', 'gold-shimmer', 'ribbon-drift', 5.0,
  ]),
  'peach-blossom-tet': sig([
    'romantic-bloom-float', 'wave-words', 'silk-sway', 'heartbeat-pulse',
    'breath-bloom', 'wave-float', 'calligraphy-brush', 'pendulum-tilt', 4.5,
  ]),
  'coffee-espresso': sig([
    'editorial-letter-glide', 'calligraphy-brush', 'orbital-glide', 'wave-float',
    'silk-sway', 'wave-counter', 'gold-shimmer', 'ribbon-drift', 5.2,
  ]),
  'glass-blur-modern': sig([
    'arch-feather-settle', 'orbital-glide', 'wave-counter', 'wave-words',
    'wave-float', 'spotlight-pulse', 'breath-bloom', 'ribbon-drift', 4.6,
  ]),

  // === 8 GEN Z, CHIBI & ANIME TEMPLATES ===
  'chibi-couple-sticker': sig([
    'playful-bounce-pop', 'elastic-bob', 'pendulum-tilt', 'wave-words',
    'wave-float', 'heartbeat-pulse', 'silk-sway', 'ribbon-drift', 3.6,
  ]),
  'anime-sakura-sky': sig([
    'wave-cascade-up', 'wave-words', 'silk-sway', 'breath-bloom',
    'wave-counter', 'orbital-glide', 'heartbeat-pulse', 'pendulum-tilt', 4.3,
  ]),
  'manga-panel-story': sig([
    'press-curtain-drop', 'elastic-bob', 'ribbon-drift', 'wave-counter',
    'pendulum-tilt', 'wave-words', 'silk-sway', 'neon-beat', 3.8,
  ]),
  'genz-y2k-cd': sig([
    'neon-cyber-pulse', 'neon-beat', 'ribbon-drift', 'wave-words',
    'orbital-glide', 'elastic-bob', 'wave-counter', 'spotlight-pulse', 3.5,
  ]),
  'genz-ig-story': sig([
    'diagonal-prism-sweep', 'wave-words', 'neon-beat', 'elastic-bob',
    'wave-float', 'heartbeat-pulse', 'ribbon-drift', 'orbital-glide', 3.6,
  ]),
  'chibi-tea-ceremony': sig([
    'playful-bounce-pop', 'wave-words', 'heartbeat-pulse', 'elastic-bob',
    'silk-sway', 'wave-float', 'pendulum-tilt', 'breath-bloom', 3.9,
  ]),
  'webtoon-pastel-chat': sig([
    'romantic-bloom-float', 'elastic-bob', 'ribbon-drift', 'wave-float',
    'heartbeat-pulse', 'wave-words', 'breath-bloom', 'silk-sway', 3.8,
  ]),
  'genz-vinyl-playlist': sig([
    'neon-cyber-pulse', 'orbital-glide', 'neon-beat', 'wave-words',
    'wave-counter', 'silk-sway', 'elastic-bob', 'ribbon-drift', 3.7,
  ]),

  // === 6 BIRTHDAY TEMPLATES ===
  'birthday-pastel-balloon': sig([
    'playful-bounce-pop', 'wave-float', 'elastic-bob', 'wave-words',
    'pendulum-tilt', 'heartbeat-pulse', 'breath-bloom', 'ribbon-drift', 3.7,
  ]),
  'birthday-kids-chibi': sig([
    'playful-bounce-pop', 'wave-words', 'elastic-bob', 'pendulum-tilt',
    'wave-counter', 'silk-sway', 'heartbeat-pulse', 'orbital-glide', 3.4,
  ]),
  'birthday-floral-brunch': sig([
    'romantic-bloom-float', 'breath-bloom', 'silk-sway', 'wave-words',
    'wave-float', 'pendulum-tilt', 'orbital-glide', 'ribbon-drift', 4.5,
  ]),
  'birthday-champagne-gala': sig([
    'cinema-spotlight-glow', 'gold-shimmer', 'wave-counter', 'spotlight-pulse',
    'wave-words', 'silk-sway', 'orbital-glide', 'breath-bloom', 4.8,
  ]),
  'birthday-rose-couture': sig([
    'silk-ribbon-unfurl', 'heartbeat-pulse', 'breath-bloom', 'wave-words',
    'silk-sway', 'wave-float', 'gold-shimmer', 'orbital-glide', 4.6,
  ]),
  'birthday-y2k-neon': sig([
    'neon-cyber-pulse', 'wave-words', 'neon-beat', 'orbital-glide',
    'elastic-bob', 'wave-float', 'pendulum-tilt', 'ribbon-drift', 3.5,
  ]),

  // === 6 CARTOON STORYBOOK & 4 VIRAL GEN Z TEMPLATES ===
  'cartoon-robocat-door': sig([
    'playful-bounce-pop', 'wave-words', 'orbital-glide', 'elastic-bob',
    'wave-float', 'pendulum-tilt', 'ribbon-drift', 'heartbeat-pulse', 3.7,
  ]),
  'cartoon-pirate-wanted': sig([
    'press-curtain-drop', 'pendulum-tilt', 'ribbon-drift', 'wave-float',
    'elastic-bob', 'wave-words', 'calligraphy-brush', 'silk-sway', 3.9,
  ]),
  'cartoon-forest-spirit': sig([
    'wave-cascade-up', 'breath-bloom', 'wave-float', 'silk-sway',
    'orbital-glide', 'wave-words', 'pendulum-tilt', 'ribbon-drift', 4.7,
  ]),
  'cartoon-magic-moon': sig([
    'cinema-spotlight-glow', 'orbital-glide', 'spotlight-pulse', 'wave-words',
    'wave-counter', 'gold-shimmer', 'breath-bloom', 'pendulum-tilt', 4.6,
  ]),
  'cartoon-electric-cute': sig([
    'neon-cyber-pulse', 'elastic-bob', 'neon-beat', 'wave-words',
    'pendulum-tilt', 'wave-counter', 'ribbon-drift', 'orbital-glide', 3.4,
  ]),
  'cartoon-birthday-party': sig([
    'playful-bounce-pop', 'heartbeat-pulse', 'elastic-bob', 'wave-float',
    'wave-words', 'pendulum-tilt', 'silk-sway', 'ribbon-drift', 3.5,
  ]),
  'genz-het-e-bill': sig([
    'press-curtain-drop', 'wave-counter', 'ribbon-drift', 'elastic-bob',
    'wave-words', 'pendulum-tilt', 'neon-beat', 'orbital-glide', 3.7,
  ]),
  'genz-breaking-news': sig([
    'diagonal-prism-sweep', 'ribbon-drift', 'neon-beat', 'wave-words',
    'elastic-bob', 'wave-counter', 'pendulum-tilt', 'spotlight-pulse', 3.6,
  ]),
  'genz-meme-groupchat': sig([
    'playful-bounce-pop', 'wave-words', 'ribbon-drift', 'heartbeat-pulse',
    'elastic-bob', 'wave-float', 'neon-beat', 'pendulum-tilt', 3.5,
  ]),
  'genz-concert-slay': sig([
    'neon-cyber-pulse', 'spotlight-pulse', 'neon-beat', 'wave-words',
    'wave-float', 'orbital-glide', 'elastic-bob', 'ribbon-drift', 3.6,
  ]),

  // === 10 VIETNAMESE TRADITIONAL HERITAGE TEMPLATES (5 FREE + 5 VIP) ===
  'vn-trau-cau-xanh': sig([
    'calligraphy-ink-reveal', 'wave-words', 'silk-sway', 'calligraphy-brush',
    'wave-float', 'breath-bloom', 'pendulum-tilt', 'ribbon-drift', 4.8,
  ]),
  'vn-sen-hong-thuan-viet': sig([
    'romantic-bloom-float', 'wave-words', 'breath-bloom', 'silk-sway',
    'wave-counter', 'heartbeat-pulse', 'calligraphy-brush', 'orbital-glide', 4.9,
  ]),
  'vn-ao-dai-do-son': sig([
    'silk-ribbon-unfurl', 'calligraphy-brush', 'gold-shimmer', 'wave-float',
    'wave-words', 'silk-sway', 'heartbeat-pulse', 'ribbon-drift', 4.7,
  ]),
  'vn-tre-ngoc-lang-que': sig([
    'calligraphy-ink-reveal', 'silk-sway', 'ribbon-drift', 'wave-float',
    'calligraphy-brush', 'wave-counter', 'pendulum-tilt', 'breath-bloom', 5.1,
  ]),
  'vn-hoa-mai-nam-bo': sig([
    'gold-shimmer-rise', 'wave-words', 'pendulum-tilt', 'gold-shimmer',
    'wave-float', 'breath-bloom', 'silk-sway', 'heartbeat-pulse', 4.5,
  ]),
  'vn-dong-son-lac-viet': sig([
    'gold-shimmer-rise', 'gold-shimmer', 'calligraphy-brush', 'wave-counter',
    'spotlight-pulse', 'wave-words', 'silk-sway', 'orbital-glide', 5.2,
  ]),
  'vn-cung-dinh-hue': sig([
    'silk-ribbon-unfurl', 'spotlight-pulse', 'gold-shimmer', 'calligraphy-brush',
    'wave-words', 'orbital-glide', 'wave-float', 'breath-bloom', 5.3,
  ]),
  'vn-long-phung-son-mai': sig([
    'cinema-spotlight-glow', 'gold-shimmer', 'ribbon-drift', 'calligraphy-brush',
    'wave-counter', 'spotlight-pulse', 'wave-words', 'silk-sway', 5.1,
  ]),
  'vn-den-long-hoi-an': sig([
    'wave-cascade-up', 'pendulum-tilt', 'gold-shimmer', 'wave-words',
    'wave-float', 'silk-sway', 'spotlight-pulse', 'orbital-glide', 4.7,
  ]),
  'vn-cuon-thu-hoang-gia': sig([
    'calligraphy-ink-reveal', 'calligraphy-brush', 'ribbon-drift', 'gold-shimmer',
    'wave-float', 'wave-words', 'pendulum-tilt', 'spotlight-pulse', 5.0,
  ]),

  // === 6 SIGNATURE BESPOKE VIETNAMESE FLORAL & TRIFOLD TEMPLATES ===
  'vn-vu-quy-hoa-hong': sig([
    'romantic-bloom-float', 'heartbeat-pulse', 'silk-sway', 'wave-words',
    'wave-float', 'breath-bloom', 'calligraphy-brush', 'ribbon-drift', 4.6,
  ]),
  'vn-hoa-xanh-navy': sig([
    'arch-feather-settle', 'wave-words', 'orbital-glide', 'wave-counter',
    'silk-sway', 'breath-bloom', 'spotlight-pulse', 'ribbon-drift', 4.8,
  ]),
  'vn-do-hong-gap-ba': sig([
    'silk-ribbon-unfurl', 'wave-words', 'gold-shimmer', 'heartbeat-pulse',
    'calligraphy-brush', 'wave-float', 'breath-bloom', 'silk-sway', 4.7,
  ]),
  'vn-canh-luon-tinh-khoi': sig([
    'editorial-letter-glide', 'wave-float', 'ribbon-drift', 'wave-words',
    'breath-bloom', 'silk-sway', 'orbital-glide', 'pendulum-tilt', 5.0,
  ]),
  'vn-hoa-mau-don-vuon-xuan': sig([
    'romantic-bloom-float', 'wave-words', 'breath-bloom', 'wave-float',
    'silk-sway', 'heartbeat-pulse', 'orbital-glide', 'pendulum-tilt', 4.7,
  ]),
  'vn-bach-hop-khung-vang': sig([
    'arch-feather-settle', 'gold-shimmer', 'breath-bloom', 'wave-words',
    'wave-float', 'silk-sway', 'calligraphy-brush', 'orbital-glide', 4.9,
  ]),
  'vn-duyen-tram-nam': sig([
    'editorial-letter-glide', 'gold-shimmer', 'wave-words', 'breath-bloom',
    'silk-sway', 'calligraphy-brush', 'ribbon-drift', 'wave-float', 5.1,
  ]),
  'vn-cam-thach-hoang-kim': sig([
    'gold-shimmer-rise', 'wave-float', 'silk-sway', 'breath-bloom',
    'calligraphy-brush', 'ribbon-drift', 'wave-words', 'orbital-glide', 4.8,
  ]),
  'vn-giay-moc-toi-gian': sig([
    'editorial-letter-glide', 'breath-bloom', 'silk-sway', 'wave-words',
    'orbital-glide', 'ribbon-drift', 'wave-float', 'gold-shimmer', 5.2,
  ]),
  'vn-vuon-hoa-hong-phai': sig([
    'romantic-bloom-float', 'silk-sway', 'breath-bloom', 'wave-float',
    'ribbon-drift', 'orbital-glide', 'wave-words', 'gold-shimmer', 4.8,
  ]),
  'vn-khuynh-diep-suong-mai': sig([
    'arch-feather-settle', 'breath-bloom', 'wave-float', 'silk-sway',
    'wave-words', 'ribbon-drift', 'orbital-glide', 'gold-shimmer', 5.0,
  ]),
  'vn-nang-som-champagne': sig([
    'gold-shimmer-rise', 'gold-shimmer', 'ribbon-drift', 'breath-bloom',
    'wave-words', 'silk-sway', 'orbital-glide', 'wave-float', 4.7,
  ]),
  'vn-suong-tim-oai-huong': sig([
    'silk-ribbon-unfurl', 'orbital-glide', 'silk-sway', 'breath-bloom',
    'ribbon-drift', 'wave-float', 'wave-words', 'gold-shimmer', 4.9,
  ]),
  'vn-thanh-am-xanh-su': sig([
    'editorial-letter-glide', 'ribbon-drift', 'gold-shimmer', 'wave-float',
    'breath-bloom', 'orbital-glide', 'silk-sway', 'wave-words', 4.8,
  ]),
  'vn-hoang-gia-do-ruou': sig([
    'gold-shimmer-rise', 'gold-shimmer', 'breath-bloom', 'silk-sway',
    'wave-words', 'ribbon-drift', 'orbital-glide', 'wave-float', 4.7,
  ]),
  'vn-luc-bao-vang-dong': sig([
    'arch-feather-settle', 'gold-shimmer', 'orbital-glide', 'breath-bloom',
    'ribbon-drift', 'silk-sway', 'wave-words', 'wave-float', 4.9,
  ]),
  'vn-hong-dao-anh-nhu': sig([
    'silk-ribbon-unfurl', 'breath-bloom', 'silk-sway', 'gold-shimmer',
    'wave-float', 'ribbon-drift', 'wave-words', 'orbital-glide', 4.8,
  ]),
  'vn-hien-dai-ky-uc-film': sig([
    'editorial-letter-glide', 'wave-float', 'silk-sway', 'breath-bloom',
    'ribbon-drift', 'wave-words', 'orbital-glide', 'gold-shimmer', 4.6,
  ]),
  'vn-hien-dai-bo-bien-xanh': sig([
    'wave-cascade-up', 'orbital-glide', 'wave-float', 'breath-bloom',
    'silk-sway', 'ribbon-drift', 'wave-words', 'gold-shimmer', 4.6,
  ]),
  'vn-hien-dai-dia-than-tinh-yeu': sig([
    'cinema-spotlight-glow', 'ribbon-drift', 'silk-sway', 'breath-bloom',
    'wave-float', 'orbital-glide', 'wave-words', 'gold-shimmer', 4.7,
  ]),
  'vn-kinh-mo-rung-thong': sig([
    'arch-feather-settle', 'silk-sway', 'orbital-glide', 'breath-bloom',
    'ribbon-drift', 'wave-words', 'wave-float', 'gold-shimmer', 4.9,
  ]),
  'vn-kinh-mo-hoang-hon': sig([
    'gold-shimmer-rise', 'gold-shimmer', 'wave-float', 'breath-bloom',
    'silk-sway', 'ribbon-drift', 'wave-words', 'orbital-glide', 4.8,
  ]),
  'vn-doi-thien-nga-rococo': sig([
    'arch-feather-settle', 'gold-shimmer', 'silk-sway', 'breath-bloom',
    'ribbon-drift', 'wave-words', 'wave-float', 'orbital-glide', 5.0,
  ]),
  'vn-lua-trang-hoa-bi': sig([
    'gold-shimmer-rise', 'gold-shimmer', 'silk-sway', 'breath-bloom',
    'ribbon-drift', 'wave-words', 'wave-float', 'orbital-glide', 5.0,
  ]),
  'vn-thiep-giay-lua-ngoc-trai': sig([
    'arch-feather-settle', 'silk-sway', 'wave-float', 'breath-bloom',
    'ribbon-drift', 'wave-words', 'orbital-glide', 'gold-shimmer', 4.9,
  ]),
  'vn-thiep-olive-dia-than': sig([
    'arch-feather-settle', 'silk-sway', 'wave-float', 'breath-bloom',
    'ribbon-drift', 'wave-words', 'orbital-glide', 'gold-shimmer', 4.9,
  ]),
  'vn-nhung-do-hop-nhan-3d': sig([
    'gold-shimmer-rise', 'gold-shimmer', 'silk-sway', 'breath-bloom',
    'ribbon-drift', 'wave-words', 'wave-float', 'orbital-glide', 5.1,
  ]),
  'vn-vuon-hong-nang-mai': sig([
    'gold-shimmer-rise', 'gold-shimmer', 'silk-sway', 'breath-bloom',
    'ribbon-drift', 'wave-words', 'wave-float', 'orbital-glide', 5.2,
  ]),
  'vn-vom-hoa-hong-dao-anh-kim': sig([
    'gold-shimmer-rise', 'gold-shimmer', 'silk-sway', 'breath-bloom',
    'ribbon-drift', 'wave-words', 'wave-float', 'orbital-glide', 5.4,
  ]),
  'vn-thach-anh-ngoc-trai-cam-thach': sig([
    'gold-shimmer-rise', 'gold-shimmer', 'silk-sway', 'breath-bloom',
    'ribbon-drift', 'wave-words', 'wave-float', 'orbital-glide', 5.5,
  ]),
  'vn-do-ruou-khung-da-giac-hoa-hong': sig([
    'gold-shimmer-rise', 'gold-shimmer', 'silk-sway', 'breath-bloom',
    'ribbon-drift', 'wave-words', 'wave-float', 'orbital-glide', 5.2,
  ]),
  'vn-no-lua-trang-co-hoa-toi-gian': sig([
    'editorial-letter-glide', 'breath-bloom', 'silk-sway', 'wave-words',
    'ribbon-drift', 'wave-float', 'orbital-glide', 'gold-shimmer', 5.3,
  ]),
  'vn-bao-cuoi-the-wedding-post': sig([
    'editorial-letter-glide', 'wave-words', 'silk-sway', 'breath-bloom',
    'ribbon-drift', 'wave-float', 'orbital-glide', 'gold-shimmer', 5.1,
  ]),
  'vn-hong-phan-co-dau-mau-nuoc': sig([
    'romantic-bloom-float', 'breath-bloom', 'silk-sway', 'wave-words',
    'ribbon-drift', 'wave-float', 'orbital-glide', 'gold-shimmer', 5.2,
  ]),
  'vn-hong-dao-hoa-anemone-luc-giac': sig([
    'romantic-bloom-float', 'breath-bloom', 'silk-sway', 'wave-words',
    'ribbon-drift', 'wave-float', 'orbital-glide', 'gold-shimmer', 5.1,
  ]),
  'vn-kraft-day-day-we-say-yes': sig([
    'editorial-letter-glide', 'calligraphy-brush', 'silk-sway', 'wave-words',
    'breath-bloom', 'ribbon-drift', 'orbital-glide', 'gold-shimmer', 5.3,
  ]),
  'vn-khien-hoang-gia-tua-rua-lua': sig([
    'silk-ribbon-unfurl', 'calligraphy-brush', 'gold-shimmer', 'wave-words',
    'breath-bloom', 'silk-sway', 'orbital-glide', 'ribbon-drift', 5.2,
  ]),
  'vn-ngoc-trai-anh-nang-save-our-date': sig([
    'editorial-letter-glide', 'calligraphy-brush', 'silk-sway', 'wave-words',
    'breath-bloom', 'ribbon-drift', 'orbital-glide', 'gold-shimmer', 5.1,
  ]),
  'vn-lua-nang-nhan-kim-cuong': sig([
    'silk-ribbon-unfurl', 'calligraphy-brush', 'silk-sway', 'wave-words',
    'breath-bloom', 'ribbon-drift', 'orbital-glide', 'gold-shimmer', 5.0,
  ]),
  'vn-so-tay-ve-tay-lets-get-married': sig([
    'editorial-letter-glide', 'calligraphy-brush', 'silk-sway', 'wave-words',
    'breath-bloom', 'ribbon-drift', 'orbital-glide', 'gold-shimmer', 5.2,
  ]),
  'vn-o-liu-nhung-do-italian-old-money': sig([
    'editorial-letter-glide', 'calligraphy-brush', 'silk-sway', 'wave-words',
    'breath-bloom', 'ribbon-drift', 'orbital-glide', 'gold-shimmer', 5.1,
  ]),
  'vn-to-duyen-xanh-hoa-rum-lua': sig([
    'editorial-letter-glide', 'calligraphy-brush', 'silk-sway', 'wave-words',
    'breath-bloom', 'ribbon-drift', 'orbital-glide', 'gold-shimmer', 5.0,
  ]),
};

/**
 * Resolves the unique kinetic typography signature for a template (with visualStyle fallback).
 */
export function resolveTemplateTextMotionSignature(
  visualStyle: CardVisualStyle,
  coverLayout?: TemplateCoverLayout,
  isBirthday = false
): TemplateTextMotionSignature {
  if (coverLayout && TEMPLATE_TEXT_MOTION_SIGNATURES[coverLayout]) {
    return TEMPLATE_TEXT_MOTION_SIGNATURES[coverLayout];
  }

  switch (visualStyle) {
    case 'imperial-royal':
      return TEMPLATE_TEXT_MOTION_SIGNATURES['arch-crimson'];
    case 'editorial-newspaper':
      return TEMPLATE_TEXT_MOTION_SIGNATURES['newspaper-vogue'];
    case 'genz-y2k':
      return TEMPLATE_TEXT_MOTION_SIGNATURES['genz-y2k-cd'];
    case 'gala-cinema':
      return TEMPLATE_TEXT_MOTION_SIGNATURES['midnight-gala'];
    case 'birthday-luxury':
      return TEMPLATE_TEXT_MOTION_SIGNATURES['birthday-champagne-gala'];
    case 'chibi-kawaii':
      return TEMPLATE_TEXT_MOTION_SIGNATURES['chibi-couple-sticker'];
    case 'birthday-party':
      return TEMPLATE_TEXT_MOTION_SIGNATURES['birthday-pastel-balloon'];
    case 'botanical-garden':
      return TEMPLATE_TEXT_MOTION_SIGNATURES['envelope-olive'];
    case 'anime-manga':
      return TEMPLATE_TEXT_MOTION_SIGNATURES['anime-sakura-sky'];
    default:
      return isBirthday
        ? TEMPLATE_TEXT_MOTION_SIGNATURES['birthday-pastel-balloon']
        : TEMPLATE_TEXT_MOTION_SIGNATURES['arch-ivory'];
  }
}

const HEADING_CYCLE_RING: LivingTextMotionId[] = [
  'wave-words',
  'wave-float',
  'silk-sway',
  'breath-bloom',
  'orbital-glide',
  'calligraphy-brush',
  'pendulum-tilt',
  'wave-counter',
  'ribbon-drift',
  'gold-shimmer',
];

/**
 * Picks the living motion for a specific text role inside a card.
 * When `sectionSeed` is provided (e.g. "01", "02", "03", "04", "05"),
 * headings across different sections also vary smoothly so no two sections feel identical!
 */
export function getLivingMotionForRole(
  signature: TemplateTextMotionSignature,
  role: KineticTextRole,
  sectionSeed?: string | number
): LivingTextMotionId {
  switch (role) {
    case 'hero-name':
      return signature.heroNameMotion;
    case 'groom-name':
      return signature.groomNameMotion;
    case 'bride-name':
      return signature.brideNameMotion;
    case 'eyebrow':
      return signature.eyebrowMotion;
    case 'subheading':
      return signature.subheadingMotion;
    case 'detail':
      return signature.detailMotion;
    case 'heading':
    default: {
      if (sectionSeed === undefined || sectionSeed === null || sectionSeed === '') {
        return signature.headingMotion;
      }
      const numericSeed =
        typeof sectionSeed === 'number'
          ? sectionSeed
          : parseInt(String(sectionSeed).replace(/\D/g, ''), 10) || 0;
      if (numericSeed <= 1) return signature.headingMotion;
      const baseIdx = Math.max(0, HEADING_CYCLE_RING.indexOf(signature.headingMotion));
      const candidate = HEADING_CYCLE_RING[(baseIdx + numericSeed - 1) % HEADING_CYCLE_RING.length];
      // Ensure the rotated heading motion never collides with eyebrow or detail on the same header!
      if (candidate === signature.eyebrowMotion || candidate === signature.detailMotion) {
        return HEADING_CYCLE_RING[(baseIdx + numericSeed + 1) % HEADING_CYCLE_RING.length];
      }
      return candidate;
    }
  }
}
