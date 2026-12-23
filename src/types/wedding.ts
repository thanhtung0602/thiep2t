export type ThemeId =
  | 'modern-ivory'
  | 'royal-crimson'
  | 'garden-floral'
  | 'midnight-velvet'
  | 'ocean-azure'
  | 'lotus-pastel'
  | 'espresso-brown'
  | 'monochrome-noir'
  | 'anime-sakura'
  | 'chibi-pastel'
  | 'genz-y2k-pop';

export type TemplateCategory =
  | 'all'
  | 'birthday'
  | 'genz-anime'
  | 'modern'
  | 'traditional'
  | 'floral'
  | 'luxury-dark'
  | 'destination';

export type PlanTier = 'free' | 'vip';

export type TimelineIconType =
  | 'none'
  | 'home'
  | 'car'
  | 'rings'
  | 'camera'
  | 'wine'
  | 'cake'
  | 'utensils'
  | 'music'
  | 'heart';

export interface WeddingTimelineItem {
  id: string;
  time: string;
  title: string;
  icon?: TimelineIconType;
}

export interface PersonFamilyInfo {
  fullName: string;
  shortName: string;
  roleTitle: string;
  fatherName: string;
  motherName: string;
  familyAddress: string;
  avatarUrl: string;
}

export interface WeddingEvent {
  id: string;
  title: string;
  time: string;
  date: string;
  lunarDate: string;
  venueName: string;
  address: string;
  mapUrl: string;
}

export interface BankAccountInfo {
  bankId: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  customQrImageUrl?: string;
}

export type MusicSourceType = 'youtube' | 'spotify' | 'builtin' | 'custom';

export interface MusicConfig {
  enabled: boolean;
  trackId: string;
  trackTitle: string;
  source?: MusicSourceType;
  youtubeVideoId?: string;
  spotifyTrackId?: string;
  embedUrl?: string;
  /** Optional favorite highlight start second (e.g. 45 = 0:45 chorus) */
  startSeconds?: number;
  /** Optional highlight end second (loops cleanly back to startSeconds when reached) */
  endSeconds?: number;
  customAudioUrl?: string;
  customFileName?: string;
}

export type CardSectionKey =
  | 'countdown'
  | 'couple'
  | 'story'
  | 'events'
  | 'gallery'
  | 'rsvp'
  | 'gift';

export type CardFontId =
  | 'playfair'
  | 'cormorant'
  | 'prata'
  | 'bodoni-moda'
  | 'fraunces'
  | 'lora'
  | 'cinzel'
  | 'libre-baskerville'
  | 'dm-serif'
  | 'dancing-script'
  | 'great-vibes'
  | 'alex-brush'
  | 'allura'
  | 'windsong'
  | 'pacifico'
  | 'sacramento'
  | 'parisienne'
  | 'pinyon-script'
  | 'italianno'
  | 'corinthia'
  | 'ms-madi'
  | 'be-vietnam'
  | 'plus-jakarta'
  | 'montserrat'
  | 'lexend'
  | 'space-grotesk'
  | 'quicksand'
  | 'josefin-sans'
  | 'manrope'
  | 'viaoda-libre'
  | 'yeseva-one'
  | 'philosopher'
  | 'eb-garamond'
  | 'patrick-hand'
  | 'comfortaa'
  | 'amatic-sc';

export interface CanvasElement {
  id: string;
  kind: 'text' | 'sticker' | 'image';
  content: string;
  scope?: 'hero' | 'card'; // 'hero' (default legacy) or 'card' (free drag anywhere across full card!)
  x: number; // 0..100 percentage of canvas width
  y: number; // 0..100 percentage of canvas height
  scale: number; // 0.45..2.6
  rotation: number; // -180..180 deg
  zIndex?: number; // Layer depth: lower sinks behind, higher floats above (-20..90)
  color?: string;
  bgColor?: string;
  transparentBg?: boolean;
  fontStyle?: 'serif' | 'sans' | 'handwriting';
  fontFamily?: CardFontId;
  fontWeight?: 'normal' | 'bold';
  italic?: boolean;
  opacity?: number; // 0.2..1
  flipX?: boolean;
  locked?: boolean;
}

export interface BlockTransform {
  scale: number; // 0.65..1.35
  offsetX: number; // px horizontal offset
  offsetY: number; // px vertical offset
}

export interface SubElementOverride {
  text?: string;
  offsetX?: number;
  offsetY?: number;
  scale?: number;
  rotation?: number;
  zIndex?: number; // Layer depth (-30..90) so flowers/photos/tags can sink behind or float above
  color?: string;
  bgColor?: string;
  fontFamily?: CardFontId;
  fontWeight?: 'normal' | 'bold';
  italic?: boolean;
  underline?: boolean;
  textAlign?: 'left' | 'center' | 'right';
  opacity?: number;
  hidden?: boolean;
  // Smart uploaded photo framing controls
  imageFit?: 'cover' | 'contain';
  imagePosX?: number; // 0..100%
  imagePosY?: number; // 0..100%
  imageZoom?: number; // 1..2.4
}

export type VipAmbientEffect =
  | 'auto'
  | 'petals'
  | 'gold-sparkle'
  | 'hearts'
  | 'snow'
  | 'confetti';

export type CardAnimationPreset =
  | 'auto'
  | 'cinematic-blur'
  | 'royal-curtain'
  | 'romantic-float'
  | 'playful-pop'
  | 'editorial-slide'
  | 'gentle-minimal';

export type Envelope3DStyleOption =
  | 'auto'
  | 'classic-envelope'
  | 'royal-doors'
  | 'book-folio'
  | 'gift-box'
  | 'ticket-sleeve'
  | 'holo-flip'
  | 'trifold-gate'
  | 'imperial-scroll'
  | 'vinyl-turntable'
  | 'crystal-prism'
  | 'velvet-curtain'
  | 'fan-accordion'
  | 'butterfly-wings'
  | 'camera-shutter'
  | 'slider-matchbox'
  | 'origami-diamond'
  | 'wax-ribbon-untie'
  | 'lotus-bloom-3d'
  | 'vintage-locket'
  | 'sliding-glass-shoji'
  | 'polaroid-fan-deal'
  | 'glass-bell-jar'
  | 'hourglass-flip'
  | 'zipper-pouch-peel'
  | 'fullscreen-silk-veil'
  | 'fullscreen-horizon-split'
  | 'fullscreen-atelier-gates'
  | 'fullscreen-mist-bloom'
  | 'perfume-bottle-cap'
  | 'jewelry-clamshell'
  | 'origami-crane-unfold'
  | 'champagne-cork-pop'
  | 'pocket-watch-lid'
  | 'music-box-crank'
  | 'stained-glass-arch'
  | 'ribbon-corset-lace'
  | 'bamboo-blind-roll'
  | 'magnetic-book-clasp'
  | 'postage-airmail-tear'
  | 'mirror-compact-open'
  | 'cover-velvet-blossom'
  | 'cover-champagne-arch'
  | 'cover-emerald-garden'
  | 'cover-crimson-songhy'
  | 'cover-midnight-starlight'
  | 'cover-photo-polaroid'
  | 'cover-sakura-waterfall'
  | 'cover-butterfly-flora'
  | 'cover-sunburst-gold'
  | 'cover-spiral-ribbon'
  | 'cinema-velvet-doors'
  | 'cinema-botanical-iris'
  | 'cinema-silk-ribbon-unveil'
  | 'cinema-wax-folio-letter'
  | 'cinema-editorial-magazine'
  | 'cinema-paper-envelope'
  | 'cinema-film-cassette'
  | 'cinema-boarding-sleeve'
  | 'cinema-vinyl-sleeve'
  | 'cinema-acrylic-locket'
  | 'cinema-atelier-window'
  | 'cinema-fan-unfold'
  | 'cinema-starlight-seal'
  | 'cinema-cottage-door'
  | 'cinema-swan-mirror'
  | 'cinema-rose-velvet-clasp'
  | 'cinema-bamboo-butterfly-scroll'
  | 'cinema-watercolor-stitched-pocket'
  | 'cinema-tuscan-arch-shutters'
  | 'cinema-sky-garden-arbor'
  | 'cinema-silk-chiffon-wax'
  | 'cinema-flatlay-pearl-envelope';

export type GalleryStyleOption =
  | 'auto'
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

export type GalleryPhotoShapeOption =
  | 'auto'
  | 'cathedral-arch'
  | 'oval-cameo'
  | 'heart-locket'
  | 'diamond-octagon'
  | 'petal-bloom'
  | 'scallop-stamp'
  | 'polaroid-print'
  | 'film-cinema'
  | 'clover-quatrefoil'
  | 'torn-paper';

export type GalleryTransitionOption =
  | 'auto'
  | 'iris-circle-bloom'
  | 'curtain-split'
  | 'book-page-turn'
  | 'diamond-unfold'
  | 'diagonal-sweep'
  | 'polaroid-toss'
  | 'zoom-portal'
  | 'vertical-elevator'
  | 'cube-flip-3d'
  | 'blinds-shutter'
  | 'silk-crossfade';

export interface VipDressCodeConfig {
  title?: string;
  note?: string;
  colors: string[];
}

/** Focal point used with object-fit: cover so portrait/landscape photos stay well framed. */
export interface ImageFocalPoint {
  x: number;
  y: number;
}

export type CardCanvasMode =
  | 'auto'
  | 'photo-backdrop-full'
  | 'unified-card-sheet'
  | 'photo-magazine-overlay'
  | 'illustrated-stationery';

export type CardAutoScrollSpeed = 'slow' | 'gentle' | 'fast' | 'off';

export type BespokeTemplateId =
  | 'flatlay-pearl-couture'
  | 'olive-vinyl-botanical'
  | 'gilded-moonlight-arch'
  | 'storybook-bear-bunny'
  | 'botanical-chateau';

export interface GildedArchBespokeData {
  envelopeHintText?: string;
  heroEyebrow?: string;
  scrollCueText?: string;
  scratchSectionTitle?: string;
  scratchInstructionText?: string;
  proclamationEyebrow?: string;
  proclamationBody?: string;
  timelineTitle?: string;
  countdownTitle?: string;
  venueSectionTitle?: string;
  venueName?: string;
  venueAddress?: string;
  venuePhotoUrl?: string;
  venueMapUrl?: string;
  mapButtonLabel?: string;
  dressCodeTitle?: string;
  dressCodeSubtitle?: string;
  dressCodeNote?: string;
  dressCodeColors?: string[];
  albumTitle?: string;
  guestbookTitle?: string;
  guestbookSubtitle?: string;
  giftSectionTitle?: string;
  giftSectionSubtitle?: string;
  backToEnvelopeLabel?: string;
}

export interface OliveVinylBespokeData {
  envelopeHintText?: string;
  saveTheDateLabel?: string;
  pillTitleText?: string;
  announcementEyebrow?: string;
  ceremonySectionLabel?: string;
  ceremonyTimeLine?: string;
  receptionSectionLabel?: string;
  receptionDateLine?: string;
  receptionLunarLine?: string;
  receptionTimeLine?: string;
  receptionVenueName?: string;
  receptionAddress?: string;
  receptionMapUrl?: string;
  mapButtonLabel?: string;
  storyQuoteText?: string;
  guestbookTitle?: string;
  guestbookSubtitle?: string;
  giftSectionTitle?: string;
  giftSectionSubtitle?: string;
  countdownLabel?: string;
  closingNoteText?: string;
  thankYouScript?: string;
}

export interface FlatLayInfoBlock {
  id: string;
  heading: string;
  body: string;
}

export interface FlatLayPearlBespokeData {
  // Scene 0: Opening Envelope Cover
  envelopeIntroText?: string;
  envelopeOpenLabel?: string;
  envelopeCreditText?: string;
  connectorWord?: string;
  showVintageCarTransition?: boolean;

  // Scene 1: Hero Arched Card & Polaroids & Oval Tags
  heroEyebrow?: string;
  heroDateLine?: string;
  heroTimeLine?: string;
  heroVenueLines?: string;
  envelopePolaroidUrl?: string;
  polaroidTopUrl?: string;
  polaroidBottomUrl?: string;
  topOvalLine1?: string;
  topOvalScript?: string;
  topOvalLine2?: string;
  bottomOvalLine1?: string;
  bottomOvalScript?: string;
  bottomOvalLine2?: string;

  // Scene 2: Tilted Love Story Card
  storyPrefix?: string;
  storyScript?: string;
  storySuffix?: string;

  // Scene 3: Sliding RSVP Envelope
  rsvpScriptHeading?: string;
  rsvpButtonLabel?: string;
  rsvpSubLine1?: string;
  rsvpSubScript?: string;
  rsvpSubLine2?: string;

  // Scene 4: Minimalist Countdown
  countdownEyebrow?: string;
  countdownScript?: string;

  // Scene 5: Tall Arched Timeline Card
  timelineEyebrow?: string;
  timelineScript?: string;

  // Scene 6: Circular White Info Card (3 blocks: Accommodations / Transport / Dress Code)
  circleInfoBlocks?: FlatLayInfoBlock[];

  // Scene 7: Oval Venue Directions Tag & Tilted Gifts Card
  venueTagTitle?: string;
  venueTagAddress?: string;
  venueDirectionsLabel?: string;
  venueMapUrl?: string;
  giftsScriptHeading?: string;
  giftsNoteText?: string;

  // Scene 8: Footer Signature & Back to Envelope
  backToEnvelopeLabel?: string;
}

export type VelvetAccentPalette = 'burgundy' | 'emerald' | 'navy';

export interface VelvetLuxuryConfig {
  /** Optional transparent PNG/WebP solitaire ring photo overriding the built-in vector diamond ring */
  ringImageUrl?: string;
  /** CSS variable theme preset: burgundy (#4A1220), emerald (#0D241E), or navy (#10233F) */
  velvetAccent?: VelvetAccentPalette;
  /** Optional corner floral PNG/SVG artwork for the warm cream stationery cards */
  floralCornerUrl?: string;
  /** Optional bespoke closing gratitude note */
  thankYouMessage?: string;
}

export interface StorybookBearBunnyConfig {
  /** Phase 0 cover illustration (Bunny Bride leading Bear Groom) */
  coverImg?: string;
  /** Phase 1 Hero illustration (Bear & Bunny on wooden bench) */
  heroImg?: string;
  /** Phase 2 Family illustration (Peeking behind rustic garden fence) */
  familyImg?: string;
  /** Phase 3 Countdown illustration (Bear checking watch + hourglass) */
  countdownImg?: string;
  /** Phase 4 Timeline illustration (Bear carrying gift boxes + Bunny leading) */
  timelineImg?: string;
  /** Phase 5 Love Story illustration (Bear kneeling proposing with ring box) */
  storyImg?: string;
  /** Phase 6 Dress Code illustration (Bunny twirling + Bear adjusting bowtie) */
  dressCodeImg?: string;
  /** Phase 7 Gallery illustration (Bear & Bunny holding wooden picture frame) */
  galleryImg?: string;
  /** Phase 8 RSVP illustration (Bear lifting Bunny beside wooden mailbox) */
  rsvpImg?: string;
  /** Phase 9 Thank You illustration (Bunny raising bouquet & Bear waving in petals) */
  thankYouImg?: string;
  /** Optional dress code swatch hex colors */
  dressCodeColors?: string[];
  /** Optional dress code guidance note */
  dressCodeNote?: string;
}

export interface BotanicalChateauConfig {
  /** Optional custom Hero arch & fountain watercolor illustration */
  heroArchImg?: string;
  /** Optional custom Story scalloped corner floral spray */
  storyFloralImg?: string;
  /** Optional custom Venue 1 (Heritage Villa) watercolor vignette */
  venue1Img?: string;
  /** Optional custom Venue 2 (Glass Conservatory) watercolor vignette */
  venue2Img?: string;
  /** Optional custom Venue 3 (Lakeside Garden) watercolor vignette */
  venue3Img?: string;
  /** Optional custom Vintage Wedding Car watercolor illustration */
  vintageCarImg?: string;
  /** Optional custom Honeymoon Villa / Wedding Gifts watercolor vignette */
  giftVillaImg?: string;
  /** Optional custom Q&A Bouquet & Gold Rings illustration */
  qaBouquetImg?: string;
  /** Optional custom dress code hex palette */
  dressCodeColors?: string[];
}

export interface CustomDesignConfig {
  bespokeTemplateId?: BespokeTemplateId;
  coverLayout?: TemplateCoverLayout;
  bespokeData?: FlatLayPearlBespokeData;
  oliveVinylData?: OliveVinylBespokeData;
  gildedArchData?: GildedArchBespokeData;
  velvetConfig?: VelvetLuxuryConfig;
  storybookConfig?: StorybookBearBunnyConfig;
  chateauConfig?: BotanicalChateauConfig;
  cardType?: 'wedding' | 'birthday';
  birthdayAge?: string;
  canvasMode?: CardCanvasMode;
  autoScrollSpeed?: CardAutoScrollSpeed;
  fontStyle?: 'serif' | 'sans' | 'handwriting';
  fontFamily?: CardFontId;
  scriptFontFamily?: CardFontId;
  bodyFontFamily?: CardFontId;
  fontScope?: 'headings' | 'all';
  fontSizeScale?: number;
  cardRadius?: 'default' | 'sharp' | 'soft' | 'playful';
  customBgColor?: string;
  customAccentColor?: string;
  sectionOrder?: CardSectionKey[];
  hiddenSections?: CardSectionKey[];
  canvasElements?: CanvasElement[];
  heroTransform?: BlockTransform;
  sectionTransforms?: Partial<Record<CardSectionKey, BlockTransform>>;
  subElementOverrides?: Record<string, SubElementOverride>;
  animationPreset?: CardAnimationPreset;
  envelopeStyle?: Envelope3DStyleOption;
  galleryStyle?: GalleryStyleOption;
  galleryPhotoShape?: GalleryPhotoShapeOption;
  galleryTransition?: GalleryTransitionOption;
  // VIP Exclusive Power Features
  vipEffect?: VipAmbientEffect;
  vipVideoUrl?: string;
  vipDressCode?: VipDressCodeConfig;
  vipPasscode?: string;
  requiresPasscode?: boolean;
  vipGuestPreviewName?: string;
  heroImageFocalPoint?: ImageFocalPoint;
  galleryImageFocalPoints?: Record<string, ImageFocalPoint>;
  /** Custom Messenger / Zalo link preview headline & subtitle */
  sharePreviewTitle?: string;
  sharePreviewDescription?: string;
}

export interface WeddingCardData {
  slug: string;
  themeId: ThemeId;
  templateName: string;
  isVip?: boolean;
  hideBranding?: boolean;
  groom: PersonFamilyInfo;
  bride: PersonFamilyInfo;
  heroPhotoUrl: string;
  weddingDateDisplay: string;
  weddingTimeDisplay: string;
  lunarDateDisplay: string;
  targetIsoDate: string;
  loveStoryTitle: string;
  loveStoryText: string;
  events: WeddingEvent[];
  timeline?: WeddingTimelineItem[];
  gallery: string[];
  music: MusicConfig;
  bankGroom: BankAccountInfo;
  bankBride: BankAccountInfo;
  customDesign?: CustomDesignConfig;
  isPublished: boolean;
  updatedAt: string;
  locked?: boolean;
  hasPasscode?: boolean;
}

export interface RsvpSubmission {
  id: string;
  slug: string;
  guestName: string;
  phone: string;
  status: 'attending' | 'declined';
  guestCount: number;
  side: 'groom' | 'bride';
  note: string;
  createdAt: string;
}

export interface GuestbookWish {
  id: string;
  slug: string;
  authorName: string;
  relationship: string;
  message: string;
  createdAt: string;
}

export type TemplateCoverLayout =
  | 'envelope-olive'
  | 'arch-crimson'
  | 'minimal-lily'
  | 'song-hy-arch'
  | 'heritage-gold'
  | 'arch-ivory'
  | 'polaroid-editorial'
  | 'calligraphy-crimson'
  | 'sage-lotus'
  | 'calligraphy-emerald'
  | 'midnight-gala'
  | 'santorini-arch'
  | 'newspaper-vogue'
  | 'wax-seal-kraft'
  | 'window-frame-cream'
  | 'terracotta-boho'
  | 'lavender-blush'
  | 'double-happiness-ivory'
  | 'split-vertical-noir'
  | 'ribbon-champagne'
  | 'golden-circle-velvet'
  | 'tropical-palm'
  | 'film-strip-retro'
  | 'royal-blue-silver'
  | 'peach-blossom-tet'
  | 'coffee-espresso'
  | 'glass-blur-modern'
  | 'chibi-couple-sticker'
  | 'anime-sakura-sky'
  | 'manga-panel-story'
  | 'genz-y2k-cd'
  | 'genz-ig-story'
  | 'chibi-tea-ceremony'
  | 'webtoon-pastel-chat'
  | 'genz-vinyl-playlist'
  | 'birthday-pastel-balloon'
  | 'birthday-kids-chibi'
  | 'birthday-floral-brunch'
  | 'birthday-champagne-gala'
  | 'birthday-rose-couture'
  | 'birthday-y2k-neon'
  | 'cartoon-robocat-door'
  | 'cartoon-pirate-wanted'
  | 'cartoon-forest-spirit'
  | 'cartoon-magic-moon'
  | 'cartoon-electric-cute'
  | 'cartoon-birthday-party'
  | 'genz-het-e-bill'
  | 'genz-breaking-news'
  | 'genz-meme-groupchat'
  | 'genz-concert-slay'
  | 'vn-trau-cau-xanh'
  | 'vn-sen-hong-thuan-viet'
  | 'vn-ao-dai-do-son'
  | 'vn-tre-ngoc-lang-que'
  | 'vn-hoa-mai-nam-bo'
  | 'vn-dong-son-lac-viet'
  | 'vn-cung-dinh-hue'
  | 'vn-long-phung-son-mai'
  | 'vn-den-long-hoi-an'
  | 'vn-cuon-thu-hoang-gia'
  | 'vn-vu-quy-hoa-hong'
  | 'vn-hoa-xanh-navy'
  | 'vn-do-hong-gap-ba'
  | 'vn-canh-luon-tinh-khoi'
  | 'vn-hoa-mau-don-vuon-xuan'
  | 'vn-bach-hop-khung-vang'
  | 'vn-duyen-tram-nam'
  | 'vn-cam-thach-hoang-kim'
  | 'vn-giay-moc-toi-gian'
  | 'vn-vuon-hoa-hong-phai'
  | 'vn-khuynh-diep-suong-mai'
  | 'vn-nang-som-champagne'
  | 'vn-suong-tim-oai-huong'
  | 'vn-thanh-am-xanh-su'
  | 'vn-hoang-gia-do-ruou'
  | 'vn-luc-bao-vang-dong'
  | 'vn-hong-dao-anh-nhu'
  | 'vn-phong-cach-don-gian'
  | 'vn-hien-dai-ky-uc-film'
  | 'vn-hien-dai-bo-bien-xanh'
  | 'vn-hien-dai-dia-than-tinh-yeu'
  | 'vn-kinh-mo-suong-hong'
  | 'vn-kinh-mo-rung-thong'
  | 'vn-kinh-mo-hoang-hon'
  | 'vn-thu-tinh-hoa-sao'
  | 'vn-ngoi-nha-ren-hong'
  | 'vn-doi-thien-nga-rococo'
  | 'vn-vuon-hong-nhung-co-dien'
  | 'vn-khung-truc-hoa-dao'
  | 'vn-giay-mau-nuoc-suong-mai'
  | 'vn-vom-da-dia-trung-hai'
  | 'vn-cong-hoa-trang-bau-troi'
  | 'vn-lua-trang-hoa-bi'
  | 'vn-thiep-giay-lua-ngoc-trai'
  | 'vn-thiep-olive-dia-than'
  | 'vn-thiep-vom-anh-kim-cao-ngay'
  | 'vn-nhung-do-hop-nhan-3d'
  | 'vn-thiep-gau-tho-mau-nuoc'
  | 'vn-thiep-vuon-cam-tu-cau';

export interface TemplateItem {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: Exclude<TemplateCategory, 'all'>;
  categoryLabel: string;
  tags: string[];
  coverLayout: TemplateCoverLayout;
  themeId: ThemeId;
  previewImage: string;
  badge?: string;
  isVip?: boolean;
  /** Optional individual retail price in VND (e.g. 349000 for bespoke standalone templates sold separately) */
  retailPriceVnd?: number;
  isRetailExclusive?: boolean;
  preset: Partial<WeddingCardData>;
}

export interface BankOption {
  id: string;
  name: string;
  shortName: string;
}
