import { TemplateCoverLayout, TemplateItem, WeddingCardData } from '../types/wedding';
import {
  VN_TRADITIONAL_CARDS_BY_SLUG,
  VN_TRADITIONAL_TEMPLATE_ITEMS,
} from './vietnameseTraditionalTemplates';
import {
  DEFAULT_WEDDING_CARD,
  GARDEN_FLORAL_SAMPLE,
  MIDNIGHT_VELVET_SAMPLE,
  OCEAN_AZURE_SAMPLE,
  ROYAL_CRIMSON_SAMPLE,
} from './sampleData';

/**
 * NEWEST-FIRST AUTO-001 REGISTRY:
 * Append every newly added template layout to the END of `NEW_TEMPLATES_CHRONOLOGICAL`.
 * It is reversed automatically and placed at index 0 so the newest template ALWAYS
 * becomes `T2T-001` instead of being pushed to the bottom of the catalog.
 */
const NEW_TEMPLATES_CHRONOLOGICAL: TemplateCoverLayout[] = [
  'vn-nhung-do-hop-nhan-3d',
  'vn-vuon-hong-nang-mai',
  'vn-thach-anh-ngoc-trai-cam-thach',
  'vn-do-ruou-khung-da-giac-hoa-hong',
  'vn-no-lua-trang-co-hoa-toi-gian',
  'vn-bao-cuoi-the-wedding-post',
  'vn-hong-dao-hoa-anemone-luc-giac',
  'vn-kraft-day-day-we-say-yes',
  'vn-khien-hoang-gia-tua-rua-lua',
  'vn-ngoc-trai-anh-nang-save-our-date',
  'vn-lua-nang-nhan-kim-cuong',
  'vn-so-tay-ve-tay-lets-get-married',
  'vn-o-liu-nhung-do-italian-old-money',
  'vn-to-duyen-xanh-hoa-rum-lua',
  'vn-phong-bi-o-liu-giay-kem-editorial',
  'vn-vuon-suong-hong-tranh-khac-reu',
  'vn-lua-hong-phan-dau-sap-ruou-vang',
];

const LEGACY_CURATED_LAYOUT_ORDER: TemplateCoverLayout[] = [
  'vn-khuynh-diep-suong-mai',
  'vn-nang-som-champagne',
  'vn-hien-dai-bo-bien-xanh',
  'vn-hien-dai-dia-than-tinh-yeu',
  'vn-canh-luon-tinh-khoi',
  'vn-thiep-giay-lua-ngoc-trai',
  'vn-thiep-olive-dia-than',
];

const CURATED_6_LUXURY_LAYOUT_ORDER: TemplateCoverLayout[] = [
  ...[...NEW_TEMPLATES_CHRONOLOGICAL].reverse(),
  ...LEGACY_CURATED_LAYOUT_ORDER,
];

const CANDIDATES_BY_LAYOUT = new Map<TemplateCoverLayout, TemplateItem>(
  VN_TRADITIONAL_TEMPLATE_ITEMS.map((item) => [item.coverLayout, item])
);

export const FULL_TEMPLATE_CATALOG: TemplateItem[] = CURATED_6_LUXURY_LAYOUT_ORDER.map((layout) =>
  CANDIDATES_BY_LAYOUT.get(layout)
).filter((item): item is TemplateItem => Boolean(item));

/**
 * Dedicated curated list of standalone retail-exclusive bespoke templates (sold individually, e.g. 349k).
 * Adding `isRetailExclusive: true` and `retailPriceVnd` to any future template automatically displays it
 * in the Retail Bespoke Showcase section on the homepage.
 */
export const RETAIL_EXCLUSIVE_TEMPLATES: TemplateItem[] = FULL_TEMPLATE_CATALOG.filter(
  (item) => Boolean(item.isRetailExclusive || (item.retailPriceVnd && item.retailPriceVnd > 0))
);

/**
 * Active built-in seed cards kept in the lightweight main catalog bundle.
 * Legacy/archived demo slugs are split into `legacySeedCards.ts` and loaded lazily on demand.
 */
export const ALL_SEED_CARDS: Record<string, WeddingCardData> = {
  ...VN_TRADITIONAL_CARDS_BY_SLUG,
  [DEFAULT_WEDDING_CARD.slug]: DEFAULT_WEDDING_CARD,
  [ROYAL_CRIMSON_SAMPLE.slug]: { ...ROYAL_CRIMSON_SAMPLE, isVip: true, hideBranding: true },
  [GARDEN_FLORAL_SAMPLE.slug]: GARDEN_FLORAL_SAMPLE,
  [MIDNIGHT_VELVET_SAMPLE.slug]: { ...MIDNIGHT_VELVET_SAMPLE, isVip: true, hideBranding: true },
  [OCEAN_AZURE_SAMPLE.slug]: OCEAN_AZURE_SAMPLE,
};
