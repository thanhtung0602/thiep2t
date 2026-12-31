// Smart Google Maps link parser & normalizer
// Supports shortened Google Maps app share links (maps.app.goo.gl/..., goo.gl/maps/...),
// pasted multi-line share text from the mobile Google Maps app, full Google Maps URLs,
// raw GPS coordinates (lat, lng), or plain street addresses.

export interface SmartMapInspection {
  kind: 'empty' | 'short-share' | 'full-maps' | 'coordinates' | 'address-query' | 'external';
  normalizedUrl: string;
  badge: string;
}

const KNOWN_MAPS_HOST_RE =
  /(?:https?:\/\/)?((?:maps\.app\.goo\.gl|goo\.gl\/maps|maps\.google\.(?:com(?:\.[a-z]{2})?|vn)|(?:www\.)?google\.(?:com(?:\.[a-z]{2})?|vn)\/maps)(?:[/?#][^\s"'<>]*)?)/i;

const GENERIC_HTTP_URL_RE = /(https?:\/\/[^\s"'<>]+)/i;

const COORDS_RE = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/;

function isValidGoogleMapsHost(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    if (host === 'maps.app.goo.gl') return true;
    if (host === 'goo.gl') return parsed.pathname.startsWith('/maps');
    if (/^maps\.google\.(?:com(?:\.[a-z]{2})?|vn)$/.test(host)) return true;
    if (/^(?:www\.)?google\.(?:com(?:\.[a-z]{2})?|vn)$/.test(host)) {
      return parsed.pathname.startsWith('/maps');
    }
    return false;
  } catch {
    return false;
  }
}

function isValidLatLng(latRaw: string, lngRaw: string): boolean {
  const lat = Number(latRaw);
  const lng = Number(lngRaw);
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
}

/**
 * Extracts and normalizes any user-pasted Google Maps input into a valid https:// URL.
 */
export function normalizeGoogleMapsInput(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';

  // 1. Pasted text containing a Google Maps share link (including bare "maps.app.goo.gl/..." without https://)
  const mapsMatch = trimmed.match(KNOWN_MAPS_HOST_RE);
  if (mapsMatch) {
    const extracted = mapsMatch[0].replace(/[),.;]+$/, '');
    const candidate = /^https?:\/\//i.test(extracted) ? extracted : `https://${extracted}`;
    if (isValidGoogleMapsHost(candidate)) {
      return candidate;
    }
  }

  // 2. Any other valid http(s) URL pasted directly
  const genericUrlMatch = trimmed.match(GENERIC_HTTP_URL_RE);
  if (genericUrlMatch) {
    const candidate = genericUrlMatch[1].replace(/[),.;]+$/, '');
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return candidate;
      }
    } catch {
      // Fall through to address query
    }
  }

  // 3. Raw GPS coordinates like "21.0285, 105.8542" (validated bounds |lat|<=90, |lng|<=180)
  const coordMatch = trimmed.match(COORDS_RE);
  if (coordMatch && isValidLatLng(coordMatch[1], coordMatch[2])) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${coordMatch[1]},${coordMatch[2]}`
    )}`;
  }

  // 4. Plain street address or venue name -> auto-convert to Google Maps search URL
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(trimmed)}`;
}

/**
 * Builds a clean Google Maps link from venue name + street address.
 */
export function buildGoogleMapsLinkFromAddress(venueName?: string, address?: string): string {
  const query = [venueName?.trim(), address?.trim()].filter(Boolean).join(', ');
  if (!query) return '';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/**
 * Inspects what the user pasted into the Google Maps field so Studio can show live feedback.
 */
export function inspectGoogleMapsInput(raw?: string | null): SmartMapInspection {
  if (!raw || !raw.trim()) {
    return { kind: 'empty', normalizedUrl: '', badge: '' };
  }
  const trimmed = raw.trim();
  const normalizedUrl = normalizeGoogleMapsInput(trimmed);

  if (isValidGoogleMapsHost(normalizedUrl)) {
    const parsedHost = (() => {
      try {
        return new URL(normalizedUrl).hostname.toLowerCase();
      } catch {
        return '';
      }
    })();
    if (parsedHost === 'maps.app.goo.gl' || parsedHost === 'goo.gl') {
      return {
        kind: 'short-share',
        normalizedUrl,
        badge: '✓ Link chia sẻ rút gọn Google Maps hợp lệ',
      };
    }
    const coordMatch = trimmed.match(COORDS_RE);
    if (coordMatch && isValidLatLng(coordMatch[1], coordMatch[2])) {
      return {
        kind: 'coordinates',
        normalizedUrl,
        badge: '✓ Đã tự chuyển tọa độ thành link Google Maps',
      };
    }
    if (!/^https?:\/\//i.test(trimmed) && !KNOWN_MAPS_HOST_RE.test(trimmed)) {
      return {
        kind: 'address-query',
        normalizedUrl,
        badge: '✓ Đã tự chuyển địa chỉ thành link chỉ đường Google Maps',
      };
    }
    return {
      kind: 'full-maps',
      normalizedUrl,
      badge: '✓ Link Google Maps hợp lệ',
    };
  }
  return {
    kind: 'external',
    normalizedUrl,
    badge: '✓ Link bản đồ hợp lệ',
  };
}
