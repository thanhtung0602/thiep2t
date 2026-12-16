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
  /(?:https?:\/\/)?((?:maps\.app\.goo\.gl|goo\.gl\/maps|maps\.google\.[a-z.]+|www\.google\.[a-z.]+\/maps|google\.[a-z.]+\/maps)[^\s"'<>]*)/i;

const GENERIC_HTTP_URL_RE = /(https?:\/\/[^\s"'<>]+)/i;

const COORDS_RE = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/;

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
    return /^https?:\/\//i.test(extracted) ? extracted : `https://${extracted}`;
  }

  // 2. Any other valid http(s) URL pasted directly
  const genericUrlMatch = trimmed.match(GENERIC_HTTP_URL_RE);
  if (genericUrlMatch) {
    return genericUrlMatch[1].replace(/[),.;]+$/, '');
  }

  // 3. Raw GPS coordinates like "21.0285, 105.8542"
  const coordMatch = trimmed.match(COORDS_RE);
  if (coordMatch) {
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

  if (/maps\.app\.goo\.gl|goo\.gl\/maps/i.test(normalizedUrl)) {
    return {
      kind: 'short-share',
      normalizedUrl,
      badge: '✓ Link chia sẻ rút gọn Google Maps hợp lệ',
    };
  }
  if (/google\.[a-z.]+\/maps|maps\.google\./i.test(normalizedUrl)) {
    if (COORDS_RE.test(trimmed)) {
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
