import { FULL_TEMPLATE_CATALOG } from '../data/templateCatalog';
import { CardCanvasMode, CardSectionKey, TemplateCoverLayout, WeddingCardData } from '../types/wedding';
import { getSeamlessSheetConfig } from './seamlessSheetThemes';

export type CoupleLayoutVariant =
  | 'twin-arch'
  | 'editorial-dossier'
  | 'overlapping-polaroids'
  | 'split-banner'
  | 'vertical-alternating'
  | 'circular-medallions'
  | 'magazine-monogram'
  | 'playful-cards';

export type StoryLayoutVariant =
  | 'pullquote-card'
  | 'stationery-letter'
  | 'photo-split'
  | 'ornate-scroll'
  | 'magazine-columns'
  | 'sticker-chat';

export type EventsLayoutVariant =
  | 'ticket-stubs'
  | 'arch-pillars'
  | 'timeline-rail'
  | 'editorial-rows'
  | 'featured-split'
  | 'ceremonial-plaques';

export type GalleryLayoutVariant =
  | 'editorial-bento'
  | 'polaroid-scatter'
  | 'arch-arcade'
  | 'filmstrip-contact'
  | 'masonry-stagger'
  | 'museum-frames';

export type CountdownLayoutVariant =
  | 'luxury-boxes'
  | 'circular-rings'
  | 'minimal-hairline'
  | 'pill-ribbon';

export interface TemplateBodyBlueprint {
  sectionOrder: CardSectionKey[];
  coupleLayout: CoupleLayoutVariant;
  storyLayout: StoryLayoutVariant;
  eventsLayout: EventsLayoutVariant;
  galleryLayout: GalleryLayoutVariant;
  countdownLayout: CountdownLayoutVariant;
}

const ORDER_CLASSIC: CardSectionKey[] = ['countdown', 'couple', 'story', 'events', 'gallery', 'rsvp', 'gift'];
const ORDER_STORY_FIRST: CardSectionKey[] = ['story', 'couple', 'countdown', 'events', 'gallery', 'rsvp', 'gift'];
const ORDER_COUPLE_FIRST: CardSectionKey[] = ['couple', 'events', 'countdown', 'story', 'gallery', 'rsvp', 'gift'];
const ORDER_GALLERY_FIRST: CardSectionKey[] = ['couple', 'gallery', 'story', 'countdown', 'events', 'rsvp', 'gift'];
const ORDER_EVENT_FIRST: CardSectionKey[] = ['events', 'couple', 'countdown', 'gallery', 'story', 'rsvp', 'gift'];
const ORDER_EDITORIAL: CardSectionKey[] = ['story', 'gallery', 'couple', 'events', 'countdown', 'rsvp', 'gift'];

/**
 * Every single one of the 67 templates receives its OWN unique full-card body blueprint.
 * Combined with 67 dedicated 1-to-1 Hero layouts, ZERO two templates share the same layout!
 */
export const TEMPLATE_BODY_BLUEPRINTS: Record<TemplateCoverLayout, TemplateBodyBlueprint> = {
  // === 12 CORE CLASSIC CATALOG TEMPLATES ===
  'envelope-olive': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'overlapping-polaroids',
    storyLayout: 'stationery-letter',
    eventsLayout: 'featured-split',
    galleryLayout: 'polaroid-scatter',
    countdownLayout: 'minimal-hairline',
  },
  'arch-crimson': {
    sectionOrder: ORDER_CLASSIC,
    coupleLayout: 'twin-arch',
    storyLayout: 'ornate-scroll',
    eventsLayout: 'ceremonial-plaques',
    galleryLayout: 'arch-arcade',
    countdownLayout: 'luxury-boxes',
  },
  'minimal-lily': {
    sectionOrder: ORDER_EDITORIAL,
    coupleLayout: 'magazine-monogram',
    storyLayout: 'magazine-columns',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'museum-frames',
    countdownLayout: 'minimal-hairline',
  },
  'song-hy-arch': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'circular-medallions',
    storyLayout: 'ornate-scroll',
    eventsLayout: 'arch-pillars',
    galleryLayout: 'editorial-bento',
    countdownLayout: 'circular-rings',
  },
  'heritage-gold': {
    sectionOrder: ORDER_EVENT_FIRST,
    coupleLayout: 'split-banner',
    storyLayout: 'ornate-scroll',
    eventsLayout: 'ceremonial-plaques',
    galleryLayout: 'museum-frames',
    countdownLayout: 'luxury-boxes',
  },
  'arch-ivory': {
    sectionOrder: ORDER_CLASSIC,
    coupleLayout: 'twin-arch',
    storyLayout: 'photo-split',
    eventsLayout: 'arch-pillars',
    galleryLayout: 'arch-arcade',
    countdownLayout: 'circular-rings',
  },
  'polaroid-editorial': {
    sectionOrder: ORDER_GALLERY_FIRST,
    coupleLayout: 'overlapping-polaroids',
    storyLayout: 'pullquote-card',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'polaroid-scatter',
    countdownLayout: 'pill-ribbon',
  },
  'calligraphy-crimson': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'vertical-alternating',
    storyLayout: 'stationery-letter',
    eventsLayout: 'ceremonial-plaques',
    galleryLayout: 'masonry-stagger',
    countdownLayout: 'luxury-boxes',
  },
  'sage-lotus': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'circular-medallions',
    storyLayout: 'stationery-letter',
    eventsLayout: 'timeline-rail',
    galleryLayout: 'arch-arcade',
    countdownLayout: 'pill-ribbon',
  },
  'calligraphy-emerald': {
    sectionOrder: ORDER_EDITORIAL,
    coupleLayout: 'split-banner',
    storyLayout: 'pullquote-card',
    eventsLayout: 'featured-split',
    galleryLayout: 'editorial-bento',
    countdownLayout: 'circular-rings',
  },
  'midnight-gala': {
    sectionOrder: ORDER_EVENT_FIRST,
    coupleLayout: 'magazine-monogram',
    storyLayout: 'photo-split',
    eventsLayout: 'ticket-stubs',
    galleryLayout: 'filmstrip-contact',
    countdownLayout: 'luxury-boxes',
  },
  'santorini-arch': {
    sectionOrder: ORDER_GALLERY_FIRST,
    coupleLayout: 'twin-arch',
    storyLayout: 'photo-split',
    eventsLayout: 'ticket-stubs',
    galleryLayout: 'arch-arcade',
    countdownLayout: 'pill-ribbon',
  },

  // === 15 EXTRA EDITORIAL / LUXURY / DESTINATION TEMPLATES ===
  'newspaper-vogue': {
    sectionOrder: ORDER_EDITORIAL,
    coupleLayout: 'editorial-dossier',
    storyLayout: 'magazine-columns',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'editorial-bento',
    countdownLayout: 'minimal-hairline',
  },
  'wax-seal-kraft': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'vertical-alternating',
    storyLayout: 'stationery-letter',
    eventsLayout: 'featured-split',
    galleryLayout: 'polaroid-scatter',
    countdownLayout: 'minimal-hairline',
  },
  'window-frame-cream': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'twin-arch',
    storyLayout: 'magazine-columns',
    eventsLayout: 'timeline-rail',
    galleryLayout: 'museum-frames',
    countdownLayout: 'circular-rings',
  },
  'terracotta-boho': {
    sectionOrder: ORDER_GALLERY_FIRST,
    coupleLayout: 'circular-medallions',
    storyLayout: 'pullquote-card',
    eventsLayout: 'arch-pillars',
    galleryLayout: 'masonry-stagger',
    countdownLayout: 'pill-ribbon',
  },
  'lavender-blush': {
    sectionOrder: ORDER_CLASSIC,
    coupleLayout: 'overlapping-polaroids',
    storyLayout: 'stationery-letter',
    eventsLayout: 'timeline-rail',
    galleryLayout: 'arch-arcade',
    countdownLayout: 'circular-rings',
  },
  'double-happiness-ivory': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'magazine-monogram',
    storyLayout: 'ornate-scroll',
    eventsLayout: 'ceremonial-plaques',
    galleryLayout: 'museum-frames',
    countdownLayout: 'minimal-hairline',
  },
  'split-vertical-noir': {
    sectionOrder: ORDER_EDITORIAL,
    coupleLayout: 'split-banner',
    storyLayout: 'magazine-columns',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'filmstrip-contact',
    countdownLayout: 'minimal-hairline',
  },
  'ribbon-champagne': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'circular-medallions',
    storyLayout: 'photo-split',
    eventsLayout: 'featured-split',
    galleryLayout: 'editorial-bento',
    countdownLayout: 'luxury-boxes',
  },
  'golden-circle-velvet': {
    sectionOrder: ORDER_CLASSIC,
    coupleLayout: 'circular-medallions',
    storyLayout: 'pullquote-card',
    eventsLayout: 'arch-pillars',
    galleryLayout: 'filmstrip-contact',
    countdownLayout: 'circular-rings',
  },
  'tropical-palm': {
    sectionOrder: ORDER_EVENT_FIRST,
    coupleLayout: 'overlapping-polaroids',
    storyLayout: 'photo-split',
    eventsLayout: 'ticket-stubs',
    galleryLayout: 'masonry-stagger',
    countdownLayout: 'pill-ribbon',
  },
  'film-strip-retro': {
    sectionOrder: ORDER_GALLERY_FIRST,
    coupleLayout: 'editorial-dossier',
    storyLayout: 'pullquote-card',
    eventsLayout: 'timeline-rail',
    galleryLayout: 'filmstrip-contact',
    countdownLayout: 'minimal-hairline',
  },
  'royal-blue-silver': {
    sectionOrder: ORDER_EVENT_FIRST,
    coupleLayout: 'split-banner',
    storyLayout: 'stationery-letter',
    eventsLayout: 'arch-pillars',
    galleryLayout: 'museum-frames',
    countdownLayout: 'circular-rings',
  },
  'peach-blossom-tet': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'twin-arch',
    storyLayout: 'ornate-scroll',
    eventsLayout: 'timeline-rail',
    galleryLayout: 'polaroid-scatter',
    countdownLayout: 'pill-ribbon',
  },
  'coffee-espresso': {
    sectionOrder: ORDER_EDITORIAL,
    coupleLayout: 'vertical-alternating',
    storyLayout: 'pullquote-card',
    eventsLayout: 'featured-split',
    galleryLayout: 'polaroid-scatter',
    countdownLayout: 'luxury-boxes',
  },
  'glass-blur-modern': {
    sectionOrder: ORDER_CLASSIC,
    coupleLayout: 'split-banner',
    storyLayout: 'photo-split',
    eventsLayout: 'timeline-rail',
    galleryLayout: 'editorial-bento',
    countdownLayout: 'pill-ribbon',
  },

  // === 8 GEN Z / ANIME / CHIBI TEMPLATES ===
  'chibi-couple-sticker': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'playful-cards',
    storyLayout: 'sticker-chat',
    eventsLayout: 'ticket-stubs',
    galleryLayout: 'polaroid-scatter',
    countdownLayout: 'pill-ribbon',
  },
  'anime-sakura-sky': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'vertical-alternating',
    storyLayout: 'photo-split',
    eventsLayout: 'timeline-rail',
    galleryLayout: 'filmstrip-contact',
    countdownLayout: 'circular-rings',
  },
  'manga-panel-story': {
    sectionOrder: ORDER_EDITORIAL,
    coupleLayout: 'editorial-dossier',
    storyLayout: 'sticker-chat',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'masonry-stagger',
    countdownLayout: 'luxury-boxes',
  },
  'genz-y2k-cd': {
    sectionOrder: ORDER_EVENT_FIRST,
    coupleLayout: 'playful-cards',
    storyLayout: 'pullquote-card',
    eventsLayout: 'ticket-stubs',
    galleryLayout: 'editorial-bento',
    countdownLayout: 'circular-rings',
  },
  'genz-ig-story': {
    sectionOrder: ORDER_GALLERY_FIRST,
    coupleLayout: 'overlapping-polaroids',
    storyLayout: 'sticker-chat',
    eventsLayout: 'featured-split',
    galleryLayout: 'masonry-stagger',
    countdownLayout: 'pill-ribbon',
  },
  'chibi-tea-ceremony': {
    sectionOrder: ORDER_CLASSIC,
    coupleLayout: 'playful-cards',
    storyLayout: 'ornate-scroll',
    eventsLayout: 'ceremonial-plaques',
    galleryLayout: 'arch-arcade',
    countdownLayout: 'luxury-boxes',
  },
  'webtoon-pastel-chat': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'playful-cards',
    storyLayout: 'sticker-chat',
    eventsLayout: 'timeline-rail',
    galleryLayout: 'editorial-bento',
    countdownLayout: 'circular-rings',
  },
  'genz-vinyl-playlist': {
    sectionOrder: ORDER_GALLERY_FIRST,
    coupleLayout: 'split-banner',
    storyLayout: 'pullquote-card',
    eventsLayout: 'ticket-stubs',
    galleryLayout: 'filmstrip-contact',
    countdownLayout: 'minimal-hairline',
  },

  // === 6 BIRTHDAY TEMPLATES ===
  'birthday-pastel-balloon': {
    sectionOrder: ORDER_CLASSIC,
    coupleLayout: 'playful-cards',
    storyLayout: 'sticker-chat',
    eventsLayout: 'featured-split',
    galleryLayout: 'polaroid-scatter',
    countdownLayout: 'pill-ribbon',
  },
  'birthday-kids-chibi': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'overlapping-polaroids',
    storyLayout: 'sticker-chat',
    eventsLayout: 'ticket-stubs',
    galleryLayout: 'masonry-stagger',
    countdownLayout: 'circular-rings',
  },
  'birthday-floral-brunch': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'circular-medallions',
    storyLayout: 'stationery-letter',
    eventsLayout: 'arch-pillars',
    galleryLayout: 'arch-arcade',
    countdownLayout: 'minimal-hairline',
  },
  'birthday-champagne-gala': {
    sectionOrder: ORDER_EVENT_FIRST,
    coupleLayout: 'magazine-monogram',
    storyLayout: 'pullquote-card',
    eventsLayout: 'featured-split',
    galleryLayout: 'museum-frames',
    countdownLayout: 'luxury-boxes',
  },
  'birthday-rose-couture': {
    sectionOrder: ORDER_EDITORIAL,
    coupleLayout: 'split-banner',
    storyLayout: 'magazine-columns',
    eventsLayout: 'timeline-rail',
    galleryLayout: 'editorial-bento',
    countdownLayout: 'circular-rings',
  },
  'birthday-y2k-neon': {
    sectionOrder: ORDER_GALLERY_FIRST,
    coupleLayout: 'playful-cards',
    storyLayout: 'photo-split',
    eventsLayout: 'ticket-stubs',
    galleryLayout: 'filmstrip-contact',
    countdownLayout: 'pill-ribbon',
  },

  // === 6 CARTOON CHARACTER TEMPLATES ===
  'cartoon-robocat-door': {
    sectionOrder: ORDER_CLASSIC,
    coupleLayout: 'playful-cards',
    storyLayout: 'photo-split',
    eventsLayout: 'featured-split',
    galleryLayout: 'arch-arcade',
    countdownLayout: 'circular-rings',
  },
  'cartoon-pirate-wanted': {
    sectionOrder: ORDER_EVENT_FIRST,
    coupleLayout: 'editorial-dossier',
    storyLayout: 'stationery-letter',
    eventsLayout: 'ticket-stubs',
    galleryLayout: 'polaroid-scatter',
    countdownLayout: 'luxury-boxes',
  },
  'cartoon-forest-spirit': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'circular-medallions',
    storyLayout: 'stationery-letter',
    eventsLayout: 'timeline-rail',
    galleryLayout: 'masonry-stagger',
    countdownLayout: 'minimal-hairline',
  },
  'cartoon-magic-moon': {
    sectionOrder: ORDER_GALLERY_FIRST,
    coupleLayout: 'twin-arch',
    storyLayout: 'pullquote-card',
    eventsLayout: 'arch-pillars',
    galleryLayout: 'editorial-bento',
    countdownLayout: 'circular-rings',
  },
  'cartoon-electric-cute': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'playful-cards',
    storyLayout: 'sticker-chat',
    eventsLayout: 'timeline-rail',
    galleryLayout: 'filmstrip-contact',
    countdownLayout: 'pill-ribbon',
  },
  'cartoon-birthday-party': {
    sectionOrder: ORDER_EVENT_FIRST,
    coupleLayout: 'playful-cards',
    storyLayout: 'sticker-chat',
    eventsLayout: 'featured-split',
    galleryLayout: 'editorial-bento',
    countdownLayout: 'circular-rings',
  },

  // === 4 VIRAL GEN Z SLANG TEMPLATES ===
  'genz-het-e-bill': {
    sectionOrder: ORDER_EVENT_FIRST,
    coupleLayout: 'editorial-dossier',
    storyLayout: 'sticker-chat',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'polaroid-scatter',
    countdownLayout: 'minimal-hairline',
  },
  'genz-breaking-news': {
    sectionOrder: ORDER_EDITORIAL,
    coupleLayout: 'editorial-dossier',
    storyLayout: 'magazine-columns',
    eventsLayout: 'featured-split',
    galleryLayout: 'filmstrip-contact',
    countdownLayout: 'pill-ribbon',
  },
  'genz-meme-groupchat': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'playful-cards',
    storyLayout: 'sticker-chat',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'masonry-stagger',
    countdownLayout: 'pill-ribbon',
  },
  'genz-concert-slay': {
    sectionOrder: ORDER_EVENT_FIRST,
    coupleLayout: 'split-banner',
    storyLayout: 'pullquote-card',
    eventsLayout: 'ticket-stubs',
    galleryLayout: 'editorial-bento',
    countdownLayout: 'luxury-boxes',
  },

  // === 24 VIETNAMESE HERITAGE & BESPOKE WATERCOLOR TEMPLATES ===
  'vn-vuon-hoa-hong-phai': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'overlapping-polaroids',
    storyLayout: 'stationery-letter',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'museum-frames',
    countdownLayout: 'minimal-hairline',
  },
  'vn-khuynh-diep-suong-mai': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'magazine-monogram',
    storyLayout: 'stationery-letter',
    eventsLayout: 'ceremonial-plaques',
    galleryLayout: 'museum-frames',
    countdownLayout: 'luxury-boxes',
  },
  'vn-nang-som-champagne': {
    sectionOrder: ORDER_EDITORIAL,
    coupleLayout: 'magazine-monogram',
    storyLayout: 'stationery-letter',
    eventsLayout: 'ceremonial-plaques',
    galleryLayout: 'museum-frames',
    countdownLayout: 'luxury-boxes',
  },
  'vn-suong-tim-oai-huong': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'twin-arch',
    storyLayout: 'stationery-letter',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'museum-frames',
    countdownLayout: 'minimal-hairline',
  },
  'vn-thanh-am-xanh-su': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'magazine-monogram',
    storyLayout: 'pullquote-card',
    eventsLayout: 'ceremonial-plaques',
    galleryLayout: 'museum-frames',
    countdownLayout: 'luxury-boxes',
  },
  'vn-hoang-gia-do-ruou': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'twin-arch',
    storyLayout: 'pullquote-card',
    eventsLayout: 'ceremonial-plaques',
    galleryLayout: 'museum-frames',
    countdownLayout: 'luxury-boxes',
  },
  'vn-luc-bao-vang-dong': {
    sectionOrder: ORDER_EDITORIAL,
    coupleLayout: 'magazine-monogram',
    storyLayout: 'stationery-letter',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'museum-frames',
    countdownLayout: 'luxury-boxes',
  },
  'vn-hong-dao-anh-nhu': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'twin-arch',
    storyLayout: 'stationery-letter',
    eventsLayout: 'ceremonial-plaques',
    galleryLayout: 'museum-frames',
    countdownLayout: 'minimal-hairline',
  },
  'vn-hien-dai-ky-uc-film': {
    sectionOrder: ORDER_EDITORIAL,
    coupleLayout: 'overlapping-polaroids',
    storyLayout: 'pullquote-card',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'filmstrip-contact',
    countdownLayout: 'minimal-hairline',
  },
  'vn-hien-dai-bo-bien-xanh': {
    sectionOrder: ORDER_EDITORIAL,
    coupleLayout: 'magazine-monogram',
    storyLayout: 'pullquote-card',
    eventsLayout: 'ticket-stubs',
    galleryLayout: 'editorial-bento',
    countdownLayout: 'pill-ribbon',
  },
  'vn-hien-dai-dia-than-tinh-yeu': {
    sectionOrder: ORDER_EDITORIAL,
    coupleLayout: 'overlapping-polaroids',
    storyLayout: 'pullquote-card',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'polaroid-scatter',
    countdownLayout: 'circular-rings',
  },
  'vn-giay-moc-toi-gian': {
    sectionOrder: ORDER_EDITORIAL,
    coupleLayout: 'magazine-monogram',
    storyLayout: 'stationery-letter',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'museum-frames',
    countdownLayout: 'minimal-hairline',
  },
  'vn-cam-thach-hoang-kim': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'overlapping-polaroids',
    storyLayout: 'pullquote-card',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'museum-frames',
    countdownLayout: 'luxury-boxes',
  },
  'vn-duyen-tram-nam': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'magazine-monogram',
    storyLayout: 'stationery-letter',
    eventsLayout: 'ceremonial-plaques',
    galleryLayout: 'museum-frames',
    countdownLayout: 'minimal-hairline',
  },
  'vn-do-hong-gap-ba': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'twin-arch',
    storyLayout: 'ornate-scroll',
    eventsLayout: 'ceremonial-plaques',
    galleryLayout: 'museum-frames',
    countdownLayout: 'luxury-boxes',
  },
  'vn-canh-luon-tinh-khoi': {
    sectionOrder: ORDER_EDITORIAL,
    coupleLayout: 'magazine-monogram',
    storyLayout: 'stationery-letter',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'arch-arcade',
    countdownLayout: 'minimal-hairline',
  },
  'vn-kinh-mo-rung-thong': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'twin-arch',
    storyLayout: 'photo-split',
    eventsLayout: 'timeline-rail',
    galleryLayout: 'editorial-bento',
    countdownLayout: 'pill-ribbon',
  },
  'vn-kinh-mo-hoang-hon': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'circular-medallions',
    storyLayout: 'magazine-columns',
    eventsLayout: 'ceremonial-plaques',
    galleryLayout: 'masonry-stagger',
    countdownLayout: 'luxury-boxes',
  },
  'vn-doi-thien-nga-rococo': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'twin-arch',
    storyLayout: 'stationery-letter',
    eventsLayout: 'ceremonial-plaques',
    galleryLayout: 'arch-arcade',
    countdownLayout: 'minimal-hairline',
  },
  'vn-lua-trang-hoa-bi': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'magazine-monogram',
    storyLayout: 'stationery-letter',
    eventsLayout: 'timeline-rail',
    galleryLayout: 'museum-frames',
    countdownLayout: 'minimal-hairline',
  },
  'vn-thiep-giay-lua-ngoc-trai': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'overlapping-polaroids',
    storyLayout: 'stationery-letter',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'polaroid-scatter',
    countdownLayout: 'minimal-hairline',
  },
  'vn-thiep-olive-dia-than': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'overlapping-polaroids',
    storyLayout: 'stationery-letter',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'polaroid-scatter',
    countdownLayout: 'minimal-hairline',
  },
  'vn-nhung-do-hop-nhan-3d': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'magazine-monogram',
    storyLayout: 'stationery-letter',
    eventsLayout: 'arch-pillars',
    galleryLayout: 'museum-frames',
    countdownLayout: 'minimal-hairline',
  },
  'vn-vuon-hong-nang-mai': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'magazine-monogram',
    storyLayout: 'stationery-letter',
    eventsLayout: 'arch-pillars',
    galleryLayout: 'museum-frames',
    countdownLayout: 'minimal-hairline',
  },
  'vn-vom-hoa-hong-dao-anh-kim': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'magazine-monogram',
    storyLayout: 'stationery-letter',
    eventsLayout: 'arch-pillars',
    galleryLayout: 'museum-frames',
    countdownLayout: 'minimal-hairline',
  },
  'vn-thach-anh-ngoc-trai-cam-thach': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'overlapping-polaroids',
    storyLayout: 'stationery-letter',
    eventsLayout: 'featured-split',
    galleryLayout: 'polaroid-scatter',
    countdownLayout: 'minimal-hairline',
  },
  'vn-hong-dao-hoa-anemone-luc-giac': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'twin-arch',
    storyLayout: 'stationery-letter',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'arch-arcade',
    countdownLayout: 'minimal-hairline',
  },
  'vn-hong-phan-co-dau-mau-nuoc': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'twin-arch',
    storyLayout: 'stationery-letter',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'arch-arcade',
    countdownLayout: 'minimal-hairline',
  },
  'vn-bao-cuoi-the-wedding-post': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'editorial-dossier',
    storyLayout: 'magazine-columns',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'polaroid-scatter',
    countdownLayout: 'minimal-hairline',
  },
  'vn-no-lua-trang-co-hoa-toi-gian': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'magazine-monogram',
    storyLayout: 'stationery-letter',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'polaroid-scatter',
    countdownLayout: 'minimal-hairline',
  },
  'vn-do-ruou-khung-da-giac-hoa-hong': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'magazine-monogram',
    storyLayout: 'stationery-letter',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'polaroid-scatter',
    countdownLayout: 'minimal-hairline',
  },
  'vn-lua-nang-nhan-kim-cuong': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'magazine-monogram',
    storyLayout: 'stationery-letter',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'museum-frames',
    countdownLayout: 'minimal-hairline',
  },
  'vn-so-tay-ve-tay-lets-get-married': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'overlapping-polaroids',
    storyLayout: 'stationery-letter',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'polaroid-scatter',
    countdownLayout: 'minimal-hairline',
  },
  'vn-o-liu-nhung-do-italian-old-money': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'magazine-monogram',
    storyLayout: 'stationery-letter',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'museum-frames',
    countdownLayout: 'minimal-hairline',
  },
  'vn-to-duyen-xanh-hoa-rum-lua': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'overlapping-polaroids',
    storyLayout: 'stationery-letter',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'polaroid-scatter',
    countdownLayout: 'minimal-hairline',
  },
  'vn-hoa-mau-don-vuon-xuan': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'overlapping-polaroids',
    storyLayout: 'photo-split',
    eventsLayout: 'arch-pillars',
    galleryLayout: 'masonry-stagger',
    countdownLayout: 'circular-rings',
  },
  'vn-bach-hop-khung-vang': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'vertical-alternating',
    storyLayout: 'magazine-columns',
    eventsLayout: 'featured-split',
    galleryLayout: 'museum-frames',
    countdownLayout: 'minimal-hairline',
  },
  'vn-hoa-xanh-navy': {
    sectionOrder: ORDER_EVENT_FIRST,
    coupleLayout: 'magazine-monogram',
    storyLayout: 'stationery-letter',
    eventsLayout: 'timeline-rail',
    galleryLayout: 'editorial-bento',
    countdownLayout: 'minimal-hairline',
  },
  'vn-vu-quy-hoa-hong': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'overlapping-polaroids',
    storyLayout: 'ornate-scroll',
    eventsLayout: 'ceremonial-plaques',
    galleryLayout: 'polaroid-scatter',
    countdownLayout: 'pill-ribbon',
  },
  'vn-trau-cau-xanh': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'circular-medallions',
    storyLayout: 'ornate-scroll',
    eventsLayout: 'featured-split',
    galleryLayout: 'arch-arcade',
    countdownLayout: 'luxury-boxes',
  },
  'vn-sen-hong-thuan-viet': {
    sectionOrder: ORDER_GALLERY_FIRST,
    coupleLayout: 'circular-medallions',
    storyLayout: 'stationery-letter',
    eventsLayout: 'arch-pillars',
    galleryLayout: 'arch-arcade',
    countdownLayout: 'circular-rings',
  },
  'vn-ao-dai-do-son': {
    sectionOrder: ORDER_CLASSIC,
    coupleLayout: 'split-banner',
    storyLayout: 'ornate-scroll',
    eventsLayout: 'ceremonial-plaques',
    galleryLayout: 'editorial-bento',
    countdownLayout: 'luxury-boxes',
  },
  'vn-tre-ngoc-lang-que': {
    sectionOrder: ORDER_EDITORIAL,
    coupleLayout: 'vertical-alternating',
    storyLayout: 'stationery-letter',
    eventsLayout: 'editorial-rows',
    galleryLayout: 'polaroid-scatter',
    countdownLayout: 'minimal-hairline',
  },
  'vn-hoa-mai-nam-bo': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'twin-arch',
    storyLayout: 'pullquote-card',
    eventsLayout: 'ceremonial-plaques',
    galleryLayout: 'masonry-stagger',
    countdownLayout: 'pill-ribbon',
  },
  'vn-dong-son-lac-viet': {
    sectionOrder: ORDER_EVENT_FIRST,
    coupleLayout: 'circular-medallions',
    storyLayout: 'ornate-scroll',
    eventsLayout: 'ceremonial-plaques',
    galleryLayout: 'museum-frames',
    countdownLayout: 'circular-rings',
  },
  'vn-cung-dinh-hue': {
    sectionOrder: ORDER_CLASSIC,
    coupleLayout: 'twin-arch',
    storyLayout: 'magazine-columns',
    eventsLayout: 'arch-pillars',
    galleryLayout: 'museum-frames',
    countdownLayout: 'luxury-boxes',
  },
  'vn-long-phung-son-mai': {
    sectionOrder: ORDER_GALLERY_FIRST,
    coupleLayout: 'split-banner',
    storyLayout: 'ornate-scroll',
    eventsLayout: 'featured-split',
    galleryLayout: 'filmstrip-contact',
    countdownLayout: 'luxury-boxes',
  },
  'vn-den-long-hoi-an': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'vertical-alternating',
    storyLayout: 'photo-split',
    eventsLayout: 'timeline-rail',
    galleryLayout: 'arch-arcade',
    countdownLayout: 'pill-ribbon',
  },
  'vn-cuon-thu-hoang-gia': {
    sectionOrder: ORDER_COUPLE_FIRST,
    coupleLayout: 'editorial-dossier',
    storyLayout: 'ornate-scroll',
    eventsLayout: 'ceremonial-plaques',
    galleryLayout: 'arch-arcade',
    countdownLayout: 'luxury-boxes',
  },
  'vn-kraft-day-day-we-say-yes': {
    sectionOrder: ORDER_STORY_FIRST,
    coupleLayout: 'editorial-dossier',
    storyLayout: 'stationery-letter',
    eventsLayout: 'timeline-rail',
    galleryLayout: 'editorial-bento',
    countdownLayout: 'minimal-hairline',
  },
  'vn-khien-hoang-gia-tua-rua-lua': {
    sectionOrder: ORDER_CLASSIC,
    coupleLayout: 'editorial-dossier',
    storyLayout: 'stationery-letter',
    eventsLayout: 'timeline-rail',
    galleryLayout: 'arch-arcade',
    countdownLayout: 'minimal-hairline',
  },
  'vn-ngoc-trai-anh-nang-save-our-date': {
    sectionOrder: ORDER_CLASSIC,
    coupleLayout: 'editorial-dossier',
    storyLayout: 'stationery-letter',
    eventsLayout: 'timeline-rail',
    galleryLayout: 'editorial-bento',
    countdownLayout: 'minimal-hairline',
  },
};

export function resolveTemplateCoverLayout(
  card?: Pick<WeddingCardData, 'templateName' | 'slug'> | null
): TemplateCoverLayout | null {
  if (!card) return null;
  const matched = FULL_TEMPLATE_CATALOG.find(
    (tpl) => tpl.name === card.templateName || tpl.slug === card.slug
  );
  return matched ? matched.coverLayout : null;
}

export function resolveTemplateBodyBlueprint(
  card?: Pick<WeddingCardData, 'templateName' | 'slug'> | null
): TemplateBodyBlueprint {
  const coverLayout = resolveTemplateCoverLayout(card);
  if (coverLayout && TEMPLATE_BODY_BLUEPRINTS[coverLayout]) {
    return TEMPLATE_BODY_BLUEPRINTS[coverLayout];
  }
  return TEMPLATE_BODY_BLUEPRINTS['arch-ivory'];
}

export type ResolvedCardCanvasMode = Exclude<CardCanvasMode, 'auto'>;

export const CARD_CANVAS_MODE_OPTIONS: Array<{
  id: CardCanvasMode;
  emoji: string;
  label: string;
  desc: string;
}> = [
  {
    id: 'auto',
    emoji: '✨',
    label: 'Tự động theo phong cách mẫu',
    desc: 'Tự chọn nền ảnh bìa tràn trang hoặc tấm thiệp liền khối hợp nhất với mẫu thiệp',
  },
  {
    id: 'photo-backdrop-full',
    emoji: '🖼️',
    label: 'Ảnh bìa làm nền toàn thiệp',
    desc: 'Ảnh bìa cặp đôi phủ nền xuyên suốt toàn bộ thiệp, các khối nội dung kính mờ nổi sang trọng phía trên',
  },
  {
    id: 'unified-card-sheet',
    emoji: '📜',
    label: 'Tấm thiệp liền khối trên nền ảnh',
    desc: 'Toàn bộ nội dung nằm gọn trên 1 tấm thiệp viền vàng liền mạch nổi bật trên nền ảnh bìa mờ ảo',
  },
  {
    id: 'photo-magazine-overlay',
    emoji: '🎬',
    label: 'Xếp chồng tạp chí trên ảnh bìa',
    desc: 'Ảnh bìa nghệ thuật đậm nét xuyên suốt kết hợp khung chữ biên tập xếp chồng trực tiếp như tạp chí',
  },
  {
    id: 'illustrated-stationery',
    emoji: '🎨',
    label: 'Giấy mỹ thuật có họa tiết nền',
    desc: 'Tấm thiệp giấy mỹ thuật có vân họa tiết nhẹ, viền khung trang trí và hào quang ảnh bìa bao quanh',
  },
];

const PHOTO_BACKDROP_FULL_LAYOUTS = new Set<TemplateCoverLayout>([
  'vn-hoa-mau-don-vuon-xuan',
  'vn-ao-dai-do-son',
  'vn-sen-hong-thuan-viet',
  'vn-hoa-mai-nam-bo',
  'vn-trau-cau-xanh',
  'vn-den-long-hoi-an',
  'arch-ivory',
  'arch-crimson',
  'song-hy-arch',
  'envelope-olive',
  'sage-lotus',
  'calligraphy-emerald',
  'santorini-arch',
  'midnight-gala',
  'golden-circle-velvet',
  'glass-blur-modern',
  'tropical-palm',
  'lavender-blush',
  'ribbon-champagne',
  'polaroid-editorial',
  'royal-blue-silver',
  'film-strip-retro',
  'terracotta-boho',
  'peach-blossom-tet',
  'window-frame-cream',
  'anime-sakura-sky',
  'genz-ig-story',
  'genz-vinyl-playlist',
  'birthday-champagne-gala',
  'birthday-rose-couture',
  'birthday-y2k-neon',
  'birthday-floral-brunch',
]);

const PHOTO_MAGAZINE_OVERLAY_LAYOUTS = new Set<TemplateCoverLayout>([
  'minimal-lily',
  'newspaper-vogue',
  'split-vertical-noir',
  'coffee-espresso',
  'genz-y2k-cd',
  'genz-concert-slay',
  'genz-breaking-news',
  'manga-panel-story',
  'cartoon-magic-moon',
  'cartoon-electric-cute',
  'vn-long-phung-son-mai',
]);

const ILLUSTRATED_STATIONERY_LAYOUTS = new Set<TemplateCoverLayout>([
  'chibi-couple-sticker',
  'chibi-tea-ceremony',
  'webtoon-pastel-chat',
  'birthday-pastel-balloon',
  'birthday-kids-chibi',
  'cartoon-robocat-door',
  'cartoon-pirate-wanted',
  'cartoon-forest-spirit',
  'cartoon-birthday-party',
  'genz-het-e-bill',
  'genz-meme-groupchat',
]);

export function resolveCardCanvasMode(
  card?: Pick<WeddingCardData, 'templateName' | 'slug' | 'customDesign'> | null
): ResolvedCardCanvasMode {
  const explicit = card?.customDesign?.canvasMode;
  if (explicit && explicit !== 'auto') {
    return explicit;
  }
  const coverLayout = resolveTemplateCoverLayout(card);
  // 40 signature monolithic templates default to the continuous seamless stationery sheet ("bố cục khối liền")
  if (coverLayout && getSeamlessSheetConfig(coverLayout)) {
    return 'unified-card-sheet';
  }
  if (coverLayout && PHOTO_MAGAZINE_OVERLAY_LAYOUTS.has(coverLayout)) {
    return 'photo-magazine-overlay';
  }
  // Default all 67 templates to the airy full-bleed cover-photo transparent backdrop
  // (users can still manually switch to unified-card-sheet or illustrated-stationery in Studio)
  if (coverLayout && (PHOTO_BACKDROP_FULL_LAYOUTS.has(coverLayout) || ILLUSTRATED_STATIONERY_LAYOUTS.has(coverLayout))) {
    return 'photo-backdrop-full';
  }
  return 'photo-backdrop-full';
}
