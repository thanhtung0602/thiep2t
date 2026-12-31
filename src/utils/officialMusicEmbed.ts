import { MusicConfig, MusicSourceType } from '../types/wedding';

export interface ParsedOfficialMusicEmbed {
  source: 'youtube' | 'spotify';
  youtubeVideoId?: string;
  spotifyTrackId?: string;
  embedUrl: string;
  canonicalUrl: string;
  /** Parsed timestamp in seconds if link contains ?t=45 / ?t=1m15s / &start=45 */
  startSeconds?: number;
}

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const SPOTIFY_TRACK_ID_RE = /^[A-Za-z0-9]{22}$/;

/** Formats seconds into M:SS (e.g. 75 -> "1:15"). */
export function formatSecondsToMmSs(sec: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(sec) ? sec : 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Parses YouTube timestamp strings like "52", "52s", "1m15s", "1h2m3s" into seconds. */
function parseYouTubeTimestampParam(raw?: string | null): number | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim().toLowerCase().replace(/^t=/, '');
  if (/^\d+$/.test(trimmed)) {
    const val = Number(trimmed);
    return val > 0 && val <= 3600 ? val : undefined;
  }
  const match = trimmed.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);
  if (!match) return undefined;
  const h = Number(match[1] || 0);
  const m = Number(match[2] || 0);
  const s = Number(match[3] || 0);
  const total = h * 3600 + m * 60 + s;
  return total > 0 && total <= 3600 ? total : undefined;
}

/** Extracts an embedded http(s) URL or spotify:track URI from mobile share text (e.g. "Em Đồng Ý https://youtu.be/..."). */
function extractCandidateMusicUrl(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) return '';
  const spotifyUri = trimmed.match(/spotify:track:[A-Za-z0-9]{22}(?=\s|$)/i);
  if (spotifyUri) return spotifyUri[0];
  const urlMatch = trimmed.match(/https?:\/\/[^\s<>"{}|\\^`[\]]+/i);
  if (urlMatch) {
    return urlMatch[0].replace(/[),.;!?]+$/, '');
  }
  const bareHostMatch = trimmed.match(
    /(?:www\.|m\.|music\.)?(?:youtube\.com|youtu\.be|youtube-nocookie\.com|open\.spotify\.com|play\.spotify\.com|spotify\.link|spoti\.fi)\/[^\s<>"{}|\\^`[\]]+/i
  );
  if (bareHostMatch) {
    return bareHostMatch[0].replace(/[),.;!?]+$/, '');
  }
  return trimmed;
}

/** Detects mobile shortened Spotify share links (spotify.link / spoti.fi) that require browser expansion. */
export function isShortSpotifyLink(rawInput: string): boolean {
  const candidate = extractCandidateMusicUrl(rawInput);
  return /(?:^|\/\/)(?:www\.)?(?:spotify\.link|spoti\.fi)\//i.test(candidate);
}

/**
 * Parses an official YouTube or Spotify URL (including mobile share text containing a URL)
 * into a validated embed descriptor.
 * Accepts:
 *  - https://www.youtube.com/watch?v=VIDEO_ID
 *  - https://youtu.be/VIDEO_ID
 *  - https://music.youtube.com/watch?v=VIDEO_ID
 *  - https://www.youtube.com/shorts/VIDEO_ID
 *  - https://www.youtube.com/embed/VIDEO_ID
 *  - https://open.spotify.com/track/TRACK_ID
 *  - https://open.spotify.com/intl-vi/track/TRACK_ID
 *  - spotify:track:TRACK_ID
 */
export function parseOfficialMusicInput(rawInput: string): ParsedOfficialMusicEmbed | null {
  const candidate = extractCandidateMusicUrl(rawInput);
  if (!candidate) return null;

  // spotify:track:ID URI
  const spotifyUriMatch = candidate.match(/^spotify:track:([A-Za-z0-9]{22})$/i);
  if (spotifyUriMatch) {
    const id = spotifyUriMatch[1];
    return {
      source: 'spotify',
      spotifyTrackId: id,
      embedUrl: `https://open.spotify.com/embed/track/${id}?utm_source=generator&theme=0`,
      canonicalUrl: `https://open.spotify.com/track/${id}`,
    };
  }

  // Require an actual URL structure (reject bare 11-char words like "invalidlink" / "wedding2027")
  if (!/^https?:\/\//i.test(candidate) && !candidate.includes('.') && !candidate.includes('/')) {
    return null;
  }

  let parsedUrl: URL | null = null;
  try {
    parsedUrl = new URL(/^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`);
  } catch {
    return null;
  }

  const host = parsedUrl.hostname.toLowerCase().replace(/^www\./, '');

  // YouTube hosts
  if (
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'music.youtube.com' ||
    host === 'youtube-nocookie.com' ||
    host === 'youtu.be'
  ) {
    let vid = '';
    if (host === 'youtu.be') {
      vid = parsedUrl.pathname.split('/').filter(Boolean)[0] || '';
    } else {
      const vParam = parsedUrl.searchParams.get('v');
      if (vParam) {
        vid = vParam;
      } else {
        const parts = parsedUrl.pathname.split('/').filter(Boolean);
        if (
          parts.length >= 2 &&
          (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live')
        ) {
          vid = parts[1];
        }
      }
    }
    if (YOUTUBE_ID_RE.test(vid)) {
      const hashT = parsedUrl.hash
        ? parsedUrl.hash.replace(/^#/, '').match(/(?:^|&)t=([^&]+)/i)?.[1]
        : undefined;
      const startSeconds = parseYouTubeTimestampParam(
        parsedUrl.searchParams.get('t') || parsedUrl.searchParams.get('start') || hashT
      );
      return {
        source: 'youtube',
        youtubeVideoId: vid,
        embedUrl: `https://www.youtube.com/embed/${vid}`,
        canonicalUrl: `https://www.youtube.com/watch?v=${vid}`,
        startSeconds,
      };
    }
    return null;
  }

  // Spotify hosts (open.spotify.com/track/... or open.spotify.com/intl-xx/track/... or /embed/track/...)
  if (host === 'open.spotify.com' || host === 'play.spotify.com') {
    const match = parsedUrl.pathname.match(
      /\/(?:intl-[a-z-]+\/)?(?:embed\/)?track\/([A-Za-z0-9]{22})(?=[/?#]|$)/i
    );
    if (match && SPOTIFY_TRACK_ID_RE.test(match[1])) {
      const id = match[1];
      return {
        source: 'spotify',
        spotifyTrackId: id,
        embedUrl: `https://open.spotify.com/embed/track/${id}?utm_source=generator&theme=0`,
        canonicalUrl: `https://open.spotify.com/track/${id}`,
      };
    }
  }

  return null;
}

export interface OfficialYouTubeTrackSeed {
  id: string;
  title: string;
  artist: string;
  mood: string;
  youtubeVideoId: string;
  duration: string;
  region: 'vn' | 'intl';
}

/**
 * Curated list of official YouTube wedding songs — every video ID is live-verified via
 * YouTube's official oEmbed API (HTTP 200 & embeddable) so plays credit official artist channels.
 */
export const OFFICIAL_YOUTUBE_WEDDING_TRACKS: OfficialYouTubeTrackSeed[] = [
  {
    id: 'yt-em-dong-y-i-do',
    title: 'Em Đồng Ý (I Do)',
    artist: 'Đức Phúc x 911',
    mood: 'Nguồn: YouTube • Nhạc cưới Việt - Quốc tế',
    youtubeVideoId: 'IOe0tNoUGv8',
    duration: '3:44',
    region: 'vn',
  },
  {
    id: 'yt-ngay-dau-tien',
    title: 'Ngày Đầu Tiên',
    artist: 'Đức Phúc',
    mood: 'Nguồn: YouTube • Cầu hôn & Lễ cưới',
    youtubeVideoId: 'rIXhXaQ8tiM',
    duration: '4:09',
    region: 'vn',
  },
  {
    id: 'yt-hon-ca-yeu',
    title: 'Hơn Cả Yêu',
    artist: 'Đức Phúc',
    mood: 'Nguồn: YouTube • Ballad tình yêu sâu lắng',
    youtubeVideoId: '__kGJZ-kPno',
    duration: '4:23',
    region: 'vn',
  },
  {
    id: 'yt-cuoi-nhau-di-yes-i-do',
    title: 'Cưới Nhau Đi (Yes I Do)',
    artist: 'Bùi Anh Tuấn & Hiền Hồ',
    mood: 'Nguồn: YouTube • Song ca đám cưới ngọt ngào',
    youtubeVideoId: 'o_lN37OAJ9U',
    duration: '4:15',
    region: 'vn',
  },
  {
    id: 'yt-noi-nay-co-anh',
    title: 'Nơi Này Có Anh',
    artist: 'Sơn Tùng M-TP',
    mood: 'Nguồn: YouTube • Tươi sáng & Lãng mạn',
    youtubeVideoId: 'FN7ALfpGxiI',
    duration: '4:38',
    region: 'vn',
  },
  {
    id: 'yt-mot-nha',
    title: 'Một Nhà',
    artist: 'Da LAB',
    mood: 'Nguồn: YouTube • Ấm áp, vui tươi về chung một nhà',
    youtubeVideoId: 'TKlXc3iywoM',
    duration: '3:06',
    region: 'vn',
  },
  {
    id: 'yt-anh-nang-cua-anh',
    title: 'Ánh Nắng Của Anh',
    artist: 'Đức Phúc',
    mood: 'Nguồn: YouTube • Lãng mạn & Dịu dàng',
    youtubeVideoId: 'ds_U7Ifvsx4',
    duration: '4:24',
    region: 'vn',
  },
  {
    id: 'yt-beautiful-in-white',
    title: 'Beautiful In White',
    artist: 'Shane Filan',
    mood: 'Nguồn: YouTube • Kinh điển lễ đường quốc tế',
    youtubeVideoId: '06-XXOTP3Gc',
    duration: '3:52',
    region: 'intl',
  },
  {
    id: 'yt-a-thousand-years',
    title: 'A Thousand Years',
    artist: 'Christina Perri',
    mood: 'Nguồn: YouTube • Ballad kinh điển trăm năm',
    youtubeVideoId: 'rtOvBOTyX00',
    duration: '4:47',
    region: 'intl',
  },
  {
    id: 'yt-until-i-found-you',
    title: 'Until I Found You',
    artist: 'Stephen Sanchez',
    mood: 'Nguồn: YouTube • Vintage lãng mạn & Đĩa than',
    youtubeVideoId: 'GxldQ9eX2wo',
    duration: '2:56',
    region: 'intl',
  },
  {
    id: 'yt-perfect-ed-sheeran',
    title: 'Perfect',
    artist: 'Ed Sheeran',
    mood: 'Nguồn: YouTube • Vũ điệu First Dance',
    youtubeVideoId: '2Vv-BfVoq4g',
    duration: '4:39',
    region: 'intl',
  },
  {
    id: 'yt-i-do-911',
    title: 'I Do',
    artist: '911',
    mood: 'Nguồn: YouTube • Tình ca lễ cưới bất hủ',
    youtubeVideoId: 'gBQSL84bKYw',
    duration: '3:28',
    region: 'intl',
  },
];

/** Auto-heals any previously cached/saved invalid YouTube IDs in user localStorage drafts */
const LEGACY_BROKEN_YT_ID_MAP: Record<string, string> = {
  R3trO4a49go: 'IOe0tNoUGv8',
  '0tFUfuEhh28': 'rIXhXaQ8tiM',
  '5G8hS9C6sS0': 'o_lN37OAJ9U',
  '3Tow00g-6gE': 'TKlXc3iywoM',
  c3A3y2H0o_g: 'ds_U7Ifvsx4',
  XRuDQ6aYeD0: '06-XXOTP3Gc',
  b7d6V1n9f6Q: 'gBQSL84bKYw',
};

export function normalizeOfficialYoutubeVideoId(videoId?: string | null): string | undefined {
  if (!videoId) return undefined;
  const trimmed = videoId.trim();
  if (!YOUTUBE_ID_RE.test(trimmed)) return undefined;
  return LEGACY_BROKEN_YT_ID_MAP[trimmed] || trimmed;
}

export const OFFICIAL_YOUTUBE_ID_BY_TRACK_ID: Record<string, string> =
  OFFICIAL_YOUTUBE_WEDDING_TRACKS.reduce<Record<string, string>>((acc, item) => {
    acc[item.id] = item.youtubeVideoId;
    return acc;
  }, {});

export function normalizeMusicConfig(music?: Partial<MusicConfig> | null): MusicConfig {
  const enabled = music?.enabled ?? true;
  const trackId =
    typeof music?.trackId === 'string' && music.trackId.trim()
      ? music.trackId.trim()
      : 'canon-ivory';
  const trackTitle =
    typeof music?.trackTitle === 'string' ? music.trackTitle : 'Khúc Nhạc Hôn Lễ (Canon in D Piano)';

  const rawStart = Number(music?.startSeconds);
  const startSeconds =
    Number.isFinite(rawStart) && rawStart > 0 ? Math.min(1800, Math.floor(rawStart)) : undefined;
  const rawEnd = Number(music?.endSeconds);
  const endSeconds =
    Number.isFinite(rawEnd) && rawEnd >= (startSeconds ?? 0) + 5
      ? Math.min(1800, Math.floor(rawEnd))
      : undefined;

  const spec = resolveMusicPlaybackSpec({
    ...music,
    enabled,
    trackId,
    trackTitle,
    startSeconds,
    endSeconds,
  });

  if (spec.source === 'spotify' && spec.spotifyTrackId) {
    return {
      enabled,
      source: 'spotify',
      trackId: spec.trackId,
      trackTitle,
      spotifyTrackId: spec.spotifyTrackId,
      embedUrl: `https://open.spotify.com/track/${spec.spotifyTrackId}`,
    };
  }

  if (spec.source === 'youtube' && spec.youtubeVideoId) {
    return {
      enabled,
      source: 'youtube',
      trackId: spec.trackId,
      trackTitle,
      youtubeVideoId: spec.youtubeVideoId,
      embedUrl: `https://www.youtube.com/watch?v=${spec.youtubeVideoId}`,
      ...(spec.startSeconds > 0 ? { startSeconds: spec.startSeconds } : {}),
      ...(spec.endSeconds !== undefined ? { endSeconds: spec.endSeconds } : {}),
    };
  }

  if (spec.source === 'custom' && spec.customAudioUrl) {
    return {
      enabled,
      source: 'custom',
      trackId: 'custom',
      trackTitle,
      customAudioUrl: spec.customAudioUrl,
      ...(music?.customFileName ? { customFileName: music.customFileName } : {}),
      ...(spec.startSeconds > 0 ? { startSeconds: spec.startSeconds } : {}),
      ...(spec.endSeconds !== undefined ? { endSeconds: spec.endSeconds } : {}),
    };
  }

  return {
    enabled,
    source: 'builtin',
    trackId: spec.trackId,
    trackTitle,
    ...(spec.startSeconds > 0 ? { startSeconds: spec.startSeconds } : {}),
    ...(spec.endSeconds !== undefined ? { endSeconds: spec.endSeconds } : {}),
  };
}

export function resolveMusicPlaybackSpec(music?: Partial<MusicConfig> | null): {
  source: MusicSourceType;
  trackId: string;
  youtubeVideoId?: string;
  spotifyTrackId?: string;
  customAudioUrl?: string;
  startSeconds: number;
  endSeconds?: number;
} {
  const trackId =
    typeof music?.trackId === 'string' && music.trackId.trim()
      ? music.trackId.trim()
      : 'yt-em-dong-y-i-do';
  const explicitSource = music?.source;
  const rawStart = Number(music?.startSeconds);
  const startSeconds =
    Number.isFinite(rawStart) && rawStart > 0 ? Math.min(1800, Math.floor(rawStart)) : 0;
  const rawEnd = Number(music?.endSeconds);
  const endSeconds =
    Number.isFinite(rawEnd) && rawEnd >= startSeconds + 5
      ? Math.min(1800, Math.floor(rawEnd))
      : undefined;

  // 0. Honor explicit 'builtin' source so stale youtubeVideoId/spotifyTrackId/embedUrl can NEVER hijack it
  if (
    explicitSource === 'builtin' &&
    !OFFICIAL_YOUTUBE_ID_BY_TRACK_ID[trackId] &&
    !trackId.startsWith('yt-') &&
    !trackId.startsWith('sp-') &&
    trackId !== 'custom'
  ) {
    return {
      source: 'builtin',
      trackId,
      startSeconds,
      endSeconds,
    };
  }

  // 0b. Honor explicit 'custom' source when customAudioUrl is present
  if ((explicitSource === 'custom' || trackId === 'custom') && music?.customAudioUrl) {
    return {
      source: 'custom',
      trackId: 'custom',
      customAudioUrl: music.customAudioUrl,
      startSeconds,
      endSeconds,
    };
  }

  // 1. Curated Official YouTube Track (always prefer verified catalog ID over stale draft cache!)
  if (OFFICIAL_YOUTUBE_ID_BY_TRACK_ID[trackId]) {
    return {
      source: 'youtube',
      trackId,
      youtubeVideoId: OFFICIAL_YOUTUBE_ID_BY_TRACK_ID[trackId],
      startSeconds,
      endSeconds,
    };
  }

  // 2. Explicit Spotify Track
  if (
    explicitSource !== 'youtube' &&
    music?.spotifyTrackId &&
    SPOTIFY_TRACK_ID_RE.test(music.spotifyTrackId)
  ) {
    return {
      source: 'spotify',
      trackId,
      spotifyTrackId: music.spotifyTrackId,
      startSeconds,
      endSeconds,
    };
  }
  if (explicitSource === 'spotify' && music?.embedUrl) {
    const parsed = parseOfficialMusicInput(music.embedUrl);
    if (parsed?.source === 'spotify' && parsed.spotifyTrackId) {
      return {
        source: 'spotify',
        trackId,
        spotifyTrackId: parsed.spotifyTrackId,
        startSeconds,
        endSeconds,
      };
    }
  }

  // 3. Explicit Custom YouTube Track ID or embedUrl
  if (explicitSource !== 'spotify') {
    const normalizedExplicitYt = normalizeOfficialYoutubeVideoId(music?.youtubeVideoId);
    if (normalizedExplicitYt) {
      return {
        source: 'youtube',
        trackId,
        youtubeVideoId: normalizedExplicitYt,
        startSeconds,
        endSeconds,
      };
    }
    if (music?.embedUrl) {
      const parsed = parseOfficialMusicInput(music.embedUrl);
      if (parsed?.source === 'youtube') {
        const normalizedParsed = normalizeOfficialYoutubeVideoId(parsed.youtubeVideoId);
        if (normalizedParsed) {
          return {
            source: 'youtube',
            trackId,
            youtubeVideoId: normalizedParsed,
            startSeconds: startSeconds || parsed.startSeconds || 0,
            endSeconds,
          };
        }
      } else if (parsed?.source === 'spotify' && parsed.spotifyTrackId && !explicitSource) {
        return {
          source: 'spotify',
          trackId,
          spotifyTrackId: parsed.spotifyTrackId,
          startSeconds,
          endSeconds,
        };
      }
    }
  }

  // 4. Built-in Royalty-Free CC Track
  return {
    source: 'builtin',
    trackId,
    startSeconds,
    endSeconds,
  };
}
