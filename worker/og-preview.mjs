/**
 * Cloudflare Worker for Thiệp 2T (thiep2t.id.vn)
 * Dynamically rewrites Open Graph / Twitter / <title> / canonical / robots tags on `/cuoi/:slug`
 * and strips homepage-only preload/JSON-LD on subpages so Messenger, Zalo, Telegram, Viber,
 * iMessage, and Google get accurate, HTTPS-only, clean metadata.
 */

const SITE_ORIGIN = 'https://thiep2t.id.vn';
const DEFAULT_API_ORIGIN = 'https://thiep2t-api.onrender.com';
const DEFAULT_OG_IMAGE = 'https://thiep2t.id.vn/images/og-thiep2t-1200x630.jpg';

function cleanText(raw, maxLen = 180) {
  if (typeof raw !== 'string') return '';
  return raw.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function safeDecodeURIComponent(raw) {
  try {
    return decodeURIComponent(String(raw || ''));
  } catch {
    return String(raw || '');
  }
}

function resolveOgImage(rawUrl) {
  const cleaned = cleanText(rawUrl, 1024);
  if (!cleaned || cleaned.startsWith('data:') || cleaned.startsWith('blob:')) {
    return DEFAULT_OG_IMAGE;
  }
  if (/^https:\/\//i.test(cleaned)) {
    return cleaned;
  }
  if (/^http:\/\//i.test(cleaned)) {
    return `https://${cleaned.slice(7)}`;
  }
  if (cleaned.startsWith('/') && !cleaned.startsWith('//')) {
    return `${SITE_ORIGIN}${cleaned}`;
  }
  return DEFAULT_OG_IMAGE;
}

function formatSlugFallbackCouple(decodedSlug) {
  const clean = String(decodedSlug || '')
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

function buildDynamicMeta(card, slug, guestName) {
  const cleanGuest = cleanText(guestName, 64);
  const cleanCanonicalUrl = `${SITE_ORIGIN}/cuoi/${encodeURIComponent(slug)}`;

  if (!card) {
    const fallbackCouple = formatSlugFallbackCouple(slug);
    const title = cleanGuest
      ? `💌 Kính mời ${cleanGuest} mở thiệp cưới ${fallbackCouple}`
      : `💌 Thiệp Mời Cưới ${fallbackCouple} • Chạm Mở Phong Bì`;
    const description = cleanGuest
      ? `✨ Chạm bóc phong bì & nghe nhạc cưới! Tấm thiệp mời đặc biệt từ ${fallbackCouple} gửi riêng ${cleanGuest} — Mở ngay để xem thời gian, địa điểm & gửi lời chúc nhé 💕`
      : `✨ Trân trọng kính mời bạn chạm bóc phong bì & nghe nhạc cưới của ${fallbackCouple}! Xem lịch trình hôn lễ, album ảnh ngọt ngào & gửi lời chúc phúc 💕`;
    return {
      title,
      description,
      siteName: 'Thiệp Cưới Online • Thiệp 2T',
      image: DEFAULT_OG_IMAGE,
      canonicalUrl: cleanCanonicalUrl,
      ogUrl: cleanCanonicalUrl,
      noindex: true,
    };
  }

  const isBday = isCardBirthday(card);
  const isLocked = Boolean(
    card.locked || card.hasPasscode || card.customDesign?.requiresPasscode
  );
  const groomShort = cleanText(card.groom?.shortName || card.groom?.fullName || 'Chú Rể', 48);
  const brideShort = cleanText(card.bride?.shortName || card.bride?.fullName || 'Cô Dâu', 48);
  const timeStr = cleanText(card.weddingTimeDisplay || '', 32);
  const dateStr = cleanText(card.weddingDateDisplay || '', 48);
  const when = [timeStr, dateStr].filter(Boolean).join(' • ');
  const firstEvent = Array.isArray(card.events) ? card.events[0] : null;
  const venue = cleanText(firstEvent?.venueName || firstEvent?.address || '', 80);
  const whenVenue = [when, venue ? `tại ${venue}` : ''].filter(Boolean).join(' ');

  const customTitle = isLocked ? '' : cleanText(card.customDesign?.sharePreviewTitle || '', 110);
  const customDesc = isLocked
    ? ''
    : cleanText(card.customDesign?.sharePreviewDescription || '', 220);

  let title;
  let description;

  if (isLocked) {
    title = isBday
      ? `🔒 Thiệp Mời Sinh Nhật Riêng Tư — ${groomShort}`
      : `🔒 Thiệp Mời Cưới Riêng Tư — ${groomShort} & ${brideShort}`;
    description =
      'Tấm thiệp này được bảo vệ bằng mã PIN riêng tư. Nhấn mở thiệp và nhập mã PIN để xem chi tiết.';
  } else if (cleanGuest) {
    if (isBday) {
      title = `🎂 Kính mời ${cleanGuest} mở thiệp sinh nhật ${groomShort}!`;
      description =
        customDesc ||
        `🎉 Chạm mở thiệp & nghe nhạc chúc mừng! Tiệc sinh nhật${whenVenue ? ` ${whenVenue}` : ''} — Rất mong được đón ${cleanGuest} đến chung vui 🎈`;
    } else {
      title = `💌 Kính mời ${cleanGuest} mở thiệp cưới ${groomShort} & ${brideShort}`;
      description =
        customDesc ||
        `✨ Chạm bóc phong bì & nghe nhạc cưới! Hôn lễ${whenVenue ? ` ${whenVenue}` : ''} — Rất mong được đón ${cleanGuest} chung vui cùng hai gia đình 💕`;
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
      `✨ Chạm bóc phong bì & nghe nhạc cưới! Hôn lễ${whenVenue ? ` ${whenVenue}` : ''} — Xem album ảnh, bản đồ & gửi lời chúc phúc nhé 💕`;
  }

  const siteName =
    card.isVip && card.hideBranding
      ? isBday
        ? 'Thiệp Mời Sinh Nhật'
        : 'Thiệp Mời Hôn Lễ'
      : isBday
        ? 'Thiệp Sinh Nhật Online • Thiệp 2T'
        : 'Thiệp Cưới Online • Thiệp 2T';

  const ogUrl =
    !isLocked && cleanGuest
      ? `${cleanCanonicalUrl}?khach=${encodeURIComponent(cleanGuest)}`
      : cleanCanonicalUrl;

  return {
    title,
    description,
    siteName,
    image: resolveOgImage(card.heroPhotoUrl),
    canonicalUrl: cleanCanonicalUrl,
    ogUrl,
    noindex: isLocked,
  };
}

async function fetchPublicCardWithEdgeCache(slug, apiOrigin, ctx, versionParam = '') {
  const normalizedSlug = slug.toLowerCase();
  const cleanVer = cleanText(versionParam, 40).replace(/[^a-zA-Z0-9._:-]/g, '');
  const bypassCache = cleanVer === 'refresh' || cleanVer === 'nocache';
  const cacheKeyUrl = cleanVer
    ? `${SITE_ORIGIN}/__og-card-cache/${encodeURIComponent(normalizedSlug)}?v=${encodeURIComponent(cleanVer)}`
    : `${SITE_ORIGIN}/__og-card-cache/${encodeURIComponent(normalizedSlug)}`;
  const cacheKey = new Request(cacheKeyUrl, { method: 'GET' });
  const cache = typeof caches !== 'undefined' ? caches.default : null;

  if (cache && !bypassCache) {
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
          'User-Agent': 'Thiep2T-OG-Worker/1.1',
        },
        signal: controller.signal,
      }
    );

    if (!res.ok) {
      return null;
    }

    const card = await res.json();
    if (!card || typeof card !== 'object') return null;

    if (cache && !bypassCache && ctx && typeof ctx.waitUntil === 'function') {
      const cachePayload = new Response(
        JSON.stringify({ __found: true, updatedAt: card.updatedAt || '', card }),
        {
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'public, max-age=20',
          },
        }
      );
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

function stripHomeOnlyTagsOnSubpage(response, canonicalUrl) {
  return new HTMLRewriter()
    .on('[data-home-only="true"]', {
      element(el) {
        el.remove();
      },
    })
    .on('link[rel="canonical"]', {
      element(el) {
        el.setAttribute('href', canonicalUrl);
      },
    })
    .on('link[rel="alternate"][hreflang]', {
      element(el) {
        el.setAttribute('href', canonicalUrl);
      },
    })
    .transform(response);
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
          const baseHtml = withNoStoreHtmlHeaders(assetRes);
          if (url.pathname !== '/' && url.pathname !== '/index.html') {
            const cleanSubUrl = `${SITE_ORIGIN}${url.pathname.replace(/\/+$/, '') || '/'}`;
            return stripHomeOnlyTagsOnSubpage(baseHtml, cleanSubUrl);
          }
          return baseHtml;
        }
        return assetRes;
      }

      const rawSlug = safeDecodeURIComponent(match[1]).trim();
      if (!rawSlug) {
        const assetRes = await env.ASSETS.fetch(request);
        const ct = (assetRes.headers.get('content-type') || '').toLowerCase();
        return ct.includes('text/html') ? withNoStoreHtmlHeaders(assetRes) : assetRes;
      }

      const guestName =
        url.searchParams.get('khach') ||
        url.searchParams.get('nhom') ||
        url.searchParams.get('group') ||
        url.searchParams.get('to') ||
        url.searchParams.get('guest') ||
        '';

      const versionParam =
        url.searchParams.get('v') || url.searchParams.get('updatedAt') || '';
      const apiOrigin = (env && env.API_ORIGIN) || DEFAULT_API_ORIGIN;

      const [assetResponse, card] = await Promise.all([
        env.ASSETS.fetch(request),
        fetchPublicCardWithEdgeCache(rawSlug, apiOrigin, ctx, versionParam),
      ]);

      const contentType = assetResponse.headers.get('content-type') || '';
      if (!contentType.includes('text/html')) {
        return assetResponse;
      }

      const meta = buildDynamicMeta(card, rawSlug, guestName);

      const baseResponse = withNoStoreHtmlHeaders(assetResponse, {
        'x-og-rewritten': card ? 'card' : 'fallback',
        ...(card?.updatedAt ? { 'x-og-updated-at': String(card.updatedAt) } : {}),
      });

      return new HTMLRewriter()
        .on('[data-home-only="true"]', {
          element(el) {
            el.remove();
          },
        })
        .on('title', {
          element(el) {
            el.setInnerContent(meta.title);
          },
        })
        .on('link[rel="canonical"]', {
          element(el) {
            el.setAttribute('href', meta.canonicalUrl);
          },
        })
        .on('link[rel="alternate"][hreflang]', {
          element(el) {
            el.setAttribute('href', meta.canonicalUrl);
          },
        })
        .on('meta[name="robots"]', {
          element(el) {
            if (meta.noindex) {
              el.setAttribute('content', 'noindex, nofollow');
            }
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
            el.setAttribute('content', meta.ogUrl);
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
