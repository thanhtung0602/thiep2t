import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const catalogSrc = fs.readFileSync(path.join(rootDir, 'src/data/templateCatalog.ts'), 'utf8');
const vnTemplatesSrc = fs.readFileSync(
  path.join(rootDir, 'src/data/vietnameseTraditionalTemplates.ts'),
  'utf8'
);

function extractStringArray(source, constName) {
  const re = new RegExp(`const\\s+${constName}[^=]*=\\s*\\[([\\s\\S]*?)\\];`);
  const m = source.match(re);
  if (!m) return [];
  return Array.from(m[1].matchAll(/'([^']+)'/g)).map((x) => x[1]);
}

const newChronological = extractStringArray(catalogSrc, 'NEW_TEMPLATES_CHRONOLOGICAL');
const legacyCurated = extractStringArray(catalogSrc, 'LEGACY_CURATED_LAYOUT_ORDER');
const activeLayouts = [...[...newChronological].reverse(), ...legacyCurated];

// Map coverLayout -> { slug, isRetail } from vietnameseTraditionalTemplates.ts
const layoutMeta = new Map();
const itemBlocks = vnTemplatesSrc.split(/\n\s*\{\s*\n\s*id:\s*'/);
for (let i = 1; i < itemBlocks.length; i += 1) {
  const block = itemBlocks[i];
  const slugMatch = block.match(/\bslug:\s*'([^']+)'/);
  const layoutMatch = block.match(/\bcoverLayout:\s*'([^']+)'/);
  const isRetail =
    /\bisRetailExclusive:\s*true/.test(block) || /\bretailPriceVnd:\s*[1-9]\d*/.test(block);
  if (slugMatch && layoutMatch) {
    layoutMeta.set(layoutMatch[1], { slug: slugMatch[1], isRetail });
  }
}

const today = new Date().toISOString().slice(0, 10);
const SITE_ORIGIN = 'https://thiep2t.id.vn';

const urls = [
  { loc: `${SITE_ORIGIN}/`, changefreq: 'weekly', priority: '1.0' },
  { loc: `${SITE_ORIGIN}/create`, changefreq: 'weekly', priority: '0.9' },
  { loc: `${SITE_ORIGIN}/thu-moi-facebook`, changefreq: 'weekly', priority: '0.9' },
];

for (const layout of activeLayouts) {
  const meta = layoutMeta.get(layout);
  if (!meta) {
    console.warn(`[sitemap] Missing slug mapping for layout: ${layout}`);
    continue;
  }
  urls.push({
    loc: `${SITE_ORIGIN}/cuoi/${meta.slug}`,
    changefreq: 'monthly',
    priority: meta.isRetail ? '0.85' : '0.8',
  });
}

const infoRoutes = [
  { path: '/gioi-thieu', priority: '0.7' },
  { path: '/chinh-sach-bao-mat', priority: '0.6' },
  { path: '/giai-quyet-khieu-nai', priority: '0.6' },
  { path: '/chinh-sach-gia', priority: '0.6' },
  { path: '/chinh-sach-thanh-toan', priority: '0.6' },
  { path: '/dieu-kien-han-che-dich-vu', priority: '0.6' },
  { path: '/chinh-sach-hoan-tien', priority: '0.6' },
  { path: '/dieu-khoan-su-dung', priority: '0.6' },
  { path: '/lien-he', priority: '0.7' },
];

for (const route of infoRoutes) {
  urls.push({
    loc: `${SITE_ORIGIN}${route.path}`,
    changefreq: 'monthly',
    priority: route.priority,
  });
}

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map(
    (u) =>
      `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
  ),
  '</urlset>',
  '',
].join('\n');

const outPath = path.join(rootDir, 'public/sitemap.xml');
fs.writeFileSync(outPath, xml, 'utf8');
console.log(`[sitemap] Generated ${urls.length} URLs (${activeLayouts.length} active templates) -> public/sitemap.xml`);
