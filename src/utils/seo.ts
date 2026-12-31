import { useEffect } from 'react';

export const SITE_ORIGIN = 'https://thiep2t.id.vn';
export const DEFAULT_OG_IMAGE =
  'https://thiep2t.id.vn/images/og-thiep2t-1200x630.jpg';

export interface PageSeoConfig {
  title: string;
  description: string;
  canonicalPath?: string;
  ogImage?: string;
  ogType?: 'website' | 'article';
  siteName?: string;
  noindex?: boolean;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let tag = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);

  // Keep hreflang alternates synchronized with canonical URL on subpages
  const alternates = document.head.querySelectorAll('link[rel="alternate"][hreflang]');
  alternates.forEach((alt) => {
    alt.setAttribute('href', href);
  });
}

export function applyPageSeo({
  title,
  description,
  canonicalPath = '/',
  ogImage = DEFAULT_OG_IMAGE,
  ogType = 'website',
  siteName = 'Thiệp 2T',
  noindex = false,
}: PageSeoConfig) {
  if (typeof document === 'undefined') return;

  const cleanPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
  const canonicalUrl = `${SITE_ORIGIN}${cleanPath}`;
  const resolvedImage =
    ogImage && /^https:\/\//i.test(ogImage)
      ? ogImage
      : ogImage && /^http:\/\//i.test(ogImage)
        ? `https://${ogImage.slice(7)}`
        : ogImage && ogImage.startsWith('/')
          ? `${SITE_ORIGIN}${ogImage}`
          : DEFAULT_OG_IMAGE;

  // Scope homepage-only JSON-LD script strictly to `/`
  if (cleanPath !== '/') {
    document.head
      .querySelectorAll('script[type="application/ld+json"][data-home-only="true"]')
      .forEach((el) => el.remove());
  }

  document.title = title;
  upsertCanonical(canonicalUrl);
  upsertMeta('name', 'description', description);
  upsertMeta(
    'name',
    'robots',
    noindex
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
  );

  upsertMeta('property', 'og:type', ogType);
  upsertMeta('property', 'og:site_name', siteName);
  upsertMeta('property', 'og:locale', 'vi_VN');
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:image', resolvedImage);

  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
  upsertMeta('name', 'twitter:image', resolvedImage);
}

export function usePageSeo(config: PageSeoConfig) {
  useEffect(() => {
    applyPageSeo(config);
  }, [
    config.title,
    config.description,
    config.canonicalPath,
    config.ogImage,
    config.ogType,
    config.siteName,
    config.noindex,
  ]);
}
