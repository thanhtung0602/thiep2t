/**
 * Cloudflare Worker for Thiệp 2T (thiep2t.id.vn)
 * Dynamically rewrites Open Graph / Twitter / <title> tags on `/cuoi/:slug`
 * so Messenger, Zalo, Telegram, Viber, iMessage, and Google show an irresistible,
 * personalized wedding/birthday invitation preview card with the couple's real photo.
 */

const SITE_ORIGIN = 'https://thiep2t.id.vn';
const DEFAULT_API_ORIGIN = 'https://thiep2t-api.onrender.com';
const DEFAULT_OG_IMAGE =
  'https://thiep2t.id.vn/images/vn-wedding/couple-studio-ivory.webp';

function cleanText(raw, maxLen = 180) {
  if (typeof raw !== 'string') return '';
  return raw.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function resolveOgImage(rawUrl) {
  const cleaned = cleanText(rawUrl, 1024);
  if (!cleaned || cleaned.startsWith('data:') || cleaned.startsWith('blob:')) {
    return DEFAULT_OG_IMAGE;
  }
  if (/^https?:\/\//i.test(cleaned)) {
    return cleaned;
  }
  if (cleaned.startsWith('/')) {
    return `${SITE_ORIGIN}${cleaned}`;
  }
  return DEFAULT_OG_IMAGE;
}

function formatSlugFallbackCouple(slug) {
  const clean = decodeURIComponent(String(slug || ''))
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!clean || clean === 'hoang-nam-minh-anh') {
    return 'Hoàng Nam & Minh Anh';
  }
  const words = clean
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1));
  if (words.length >= 4) {
    const mid = Math.floor(words.length / 2);
    return `${words.slice(0, mid).join(' ')} & ${words.slice(mid).join(' ')}`;
  }
  if (words.length === 2) {
    return `${words[0]} & ${words[1]}`;
  }
  return words.join(' ');
}

function isCardBirthday(card) {
  if (!card || typeof card !== 'object') return false;
  if (card.customDesign && card.customDesign.cardType === 'birthday') return true;
  const tpl = String(card.templateName || '').toLowerCase();
  const slug = String(card.slug || '').toLowerCase();
  return (
    tpl.includes('sinh nhật') ||
    tpl.includes('birthday') ||
    slug.includes('sinh-nhat') ||
    slug.includes('birthday')
  );
}

function buildDynamicMeta(card, slug, guestName, requestUrl) {
  const cleanGuest = cleanText(guestName, 64);
  const canonicalUrl = cleanGuest
    ? `${SITE_ORIGIN}/cuoi/${encodeURIComponent(slug)}?khach=${encodeURIComponent(cleanGuest)}`
    : `${SITE_ORIGIN}/cuoi/${encodeURIComponent(slug)}`;

  if (!card) {
    const fallbackCouple = formatSlugFallbackCouple(slug);
    const title = cleanGuest
      ? `💌 Kính mời ${cleanGuest} mở thiệp cưới ${fallbackCouple}`
      : `💌 Thiệp Mời Cưới ${fallbackCouple} • Chạm Mở Phong Bì`;
    const description = cleanGuest
      ? `✨ Chạm bóc phong bì 3D & nghe nhạc cưới! Tấm thiệp mời đặc biệt từ ${fallbackCouple} gửi riêng ${cleanGuest} — Mở ngay để xem thời gian, địa điểm & gửi lời chúc nhé 💕`
      : `✨ Trân trọng kính mời bạn chạm bóc phong bì 3D & nghe nhạc cưới của ${fallbackCouple}! Xem lịch trình hôn lễ, album ảnh ngọt ngào & gửi lời chúc phúc 💕`;
    return {
      title,
      description,
      siteName: 'Thiệp Cưới Online • Thiệp 2T',
      image: DEFAULT_OG_IMAGE,
      url: requestUrl || canonicalUrl,
    };
  }

  const isBday = isCardBirthday(card);
  const groomShort = cleanText(card.groom?.shortName || card.groom?.fullName || 'Chú Rể', 48);
  const brideShort = cleanText(card.bride?.shortName || card.bride?.fullName || 'Cô Dâu', 48);
  const timeStr = cleanText(card.weddingTimeDisplay || '', 32);
  const dateStr = cleanText(card.weddingDateDisplay || '', 48);
  const when = [timeStr, dateStr].filter(Boolean).join(' • ');
  const firstEvent = Array.isArray(card.events) ? card.events[0] : null;
  const venue = cleanText(firstEvent?.venueName || firstEvent?.address || '', 80);
  const whenVenue = [when, venue ? `tại ${venue}` : ''].filter(Boolean).join(' ');

  const customTitle = cleanText(card.customDesign?.sharePreviewTitle || '', 110);
  const customDesc = cleanText(card.customDesign?.sharePreviewDescription || '', 220);

  let title;
  let description;

  if (cleanGuest) {
    if (isBday) {
      title = `🎂 Kính mời ${cleanGuest} mở thiệp sinh nhật ${groomShort}!`;
      description =
        customDesc ||
        `🎉 Chạm mở thiệp & nghe nhạc chúc mừng! Tiệc sinh nhật${whenVenue ? ` ${whenVenue}` : ''} — Rất mong được đón ${cleanGuest} đến chung vui 🎈`;
    } else {
      title = `💌 Kính mời ${cleanGuest} mở thiệp cưới ${groomShort} & ${brideShort}`;
      description =
        customDesc ||
        `✨ Chạm bóc phong bì 3D & nghe nhạc cưới! Hôn lễ${whenVenue ? ` ${whenVenue}` : ''} — Rất mong được đón ${cleanGuest} chung vui cùng hai gia đình 💕`;
    }
  } else if (isBday) {
    title = customTitle || `🎂 Thiệp Mời Sinh Nhật ${groomShort} • Chạm Mở Quà Ngay!`;
    description =
      customDesc ||
      `🎉 Chạm mở thiệp & nghe nhạc chúc mừng sinh nhật! Tiệc diễn ra${whenVenue ? ` ${whenVenue}` : ''} — Xem album kỷ niệm & gửi lời chúc nhé 🎈`;
  } else {
    title = customTitle || `💌 Thiệp Mời Cưới ${groomShort} & ${brideShort} • Chạm Mở Phong Bì`;
    description =
      customDesc ||
      `✨ Chạm bóc phong bì 3D & nghe nhạc cưới! Hôn lễ${whenVenue ? ` ${whenVenue}` : ''} — Xem album ảnh, bản đồ & gửi lời chúc phúc nhé 💕`;
  }

  const siteName = card.hideBranding
    ? isBday
      ? 'Thiệp Mời Sinh Nhật'
      : 'Thiệp Mời Hôn Lễ'
    : isBday
      ? 'Thiệp Sinh Nhật Online • Thiệp 2T'
      : 'Thiệp Cưới Online • Thiệp 2T';

  return {
    title,
    description,
    siteName,
    image: resolveOgImage(card.heroPhotoUrl),
    url: canonicalUrl,
  };
}

async function fetchPublicCardWithEdgeCache(slug, apiOrigin, ctx) {
  const normalizedSlug = slug.toLowerCase();
  const cacheKeyUrl = `${SITE_ORIGIN}/__og-card-cache/${encodeURIComponent(normalizedSlug)}`;
  const cacheKey = new Request(cacheKeyUrl, { method: 'GET' });
  const cache = typeof caches !== 'undefined' ? caches.default : null;

  if (cache) {
    try {
      const cachedRes = await cache.match(cacheKey);
      if (cachedRes) {
        const data = await cachedRes.json();
        return data && data.__found ? data.card : null;
      }
    } catch {
      // Fall through to live API fetch
    }
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2600);
  try {
    const res = await fetch(
      `${apiOrigin.replace(/\/+$/, '')}/api/v1/cards/public/${encodeURIComponent(slug)}`,
      {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'User-Agent': 'Thiep2T-OG-Worker/1.0',
        },
        signal: controller.signal,
      }
    );

    if (!res.ok) {
      return null;
    }

    const card = await res.json();
    if (!card || typeof card !== 'object') return null;

    if (cache && ctx && typeof ctx.waitUntil === 'function') {
      const cachePayload = new Response(JSON.stringify({ __found: true, card }), {
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=60',
        },
      });
      ctx.waitUntil(cache.put(cacheKey, cachePayload).catch(() => undefined));
    }

    return card;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function withNoStoreHtmlHeaders(assetResponse, extraHeaders) {
  const headers = new Headers(assetResponse.headers);
  headers.set('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0');
  headers.set('CDN-Cache-Control', 'no-store');
  headers.set('Cloudflare-CDN-Cache-Control', 'no-store');
  headers.set('Pragma', 'no-cache');
  headers.set('Expires', '0');
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) {
      headers.set(k, v);
    }
  }
  return new Response(assetResponse.body, {
    status: assetResponse.status,
    statusText: assetResponse.statusText,
    headers,
  });
}

export default {
  async fetch(request, env, ctx) {
    try {
      const url = new URL(request.url);
      const method = request.method.toUpperCase();

      if (method !== 'GET' && method !== 'HEAD') {
        return env.ASSETS.fetch(request);
      }

      // 1. Stale hashed JS/CSS guard: NEVER serve SPA index.html (200 text/html) for missing /assets/* files!
      if (url.pathname.startsWith('/assets/')) {
        const assetRes = await env.ASSETS.fetch(request);
        const ct = (assetRes.headers.get('content-type') || '').toLowerCase();
        if (ct.includes('text/html')) {
          return new Response('Asset version expired', {
            status: 404,
            headers: {
              'Content-Type': 'text/plain; charset=utf-8',
              'Cache-Control': 'no-cache, no-store, must-revalidate, max-age=0',
              'CDN-Cache-Control': 'no-store',
              'Cloudflare-CDN-Cache-Control': 'no-store',
            },
          });
        }
        return assetRes;
      }

      const match = url.pathname.match(/^\/cuoi\/([^/]+)\/?$/i);
      if (!match || match[1].includes('.')) {
        const assetRes = await env.ASSETS.fetch(request);
        const ct = (assetRes.headers.get('content-type') || '').toLowerCase();
        if (ct.includes('text/html')) {
          return withNoStoreHtmlHeaders(assetRes);
        }
        return assetRes;
      }

      const rawSlug = decodeURIComponent(match[1]).trim();
      if (!rawSlug) {
        const assetRes = await env.ASSETS.fetch(request);
        const ct = (assetRes.headers.get('content-type') || '').toLowerCase();
        return ct.includes('text/html') ? withNoStoreHtmlHeaders(assetRes) : assetRes;
      }

      const guestName =
        url.searchParams.get('khach') ||
        url.searchParams.get('to') ||
        url.searchParams.get('guest') ||
        '';

      const apiOrigin = (env && env.API_ORIGIN) || DEFAULT_API_ORIGIN;

      const [assetResponse, card] = await Promise.all([
        env.ASSETS.fetch(request),
        fetchPublicCardWithEdgeCache(rawSlug, apiOrigin, ctx),
      ]);

      const contentType = assetResponse.headers.get('content-type') || '';
      if (!contentType.includes('text/html')) {
        return assetResponse;
      }

      const meta = buildDynamicMeta(card, rawSlug, guestName, url.toString());

      const baseResponse = withNoStoreHtmlHeaders(assetResponse, {
        'x-og-rewritten': card ? 'card' : 'fallback',
      });

      return new HTMLRewriter()
        .on('title', {
          element(el) {
            el.setInnerContent(meta.title);
          },
        })
        .on('link[rel="canonical"]', {
          element(el) {
            el.setAttribute('href', meta.url);
          },
        })
        .on('meta[name="description"]', {
          element(el) {
            el.setAttribute('content', meta.description);
          },
        })
        .on('meta[property="og:site_name"]', {
          element(el) {
            el.setAttribute('content', meta.siteName);
          },
        })
        .on('meta[property="og:url"]', {
          element(el) {
            el.setAttribute('content', meta.url);
          },
        })
        .on('meta[property="og:title"]', {
          element(el) {
            el.setAttribute('content', meta.title);
          },
        })
        .on('meta[property="og:description"]', {
          element(el) {
            el.setAttribute('content', meta.description);
          },
        })
        .on('meta[property="og:image"]', {
          element(el) {
            el.setAttribute('content', meta.image);
          },
        })
        .on('meta[property="og:image:alt"]', {
          element(el) {
            el.setAttribute('content', meta.title);
          },
        })
        .on('meta[property="og:image:width"], meta[property="og:image:height"]', {
          element(el) {
            if (meta.image !== DEFAULT_OG_IMAGE) {
              el.remove();
            }
          },
        })
        .on('meta[name="twitter:title"]', {
          element(el) {
            el.setAttribute('content', meta.title);
          },
        })
        .on('meta[name="twitter:description"]', {
          element(el) {
            el.setAttribute('content', meta.description);
          },
        })
        .on('meta[name="twitter:image"]', {
          element(el) {
            el.setAttribute('content', meta.image);
          },
        })
        .transform(baseResponse);
    } catch {
      return env.ASSETS.fetch(request);
    }
  },
};
