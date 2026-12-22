import React, { useMemo, useState } from 'react';
import { Check, Disc3, ExternalLink, Link2, Music, Pause, Play, ShieldCheck, Trash2 } from 'lucide-react';
import { MUSIC_TRACKS } from '../data/sampleData';
import { MusicConfig } from '../types/wedding';
import { musicPlayer } from '../utils/musicPlayer';
import {
  parseOfficialMusicInput,
  resolveMusicPlaybackSpec,
} from '../utils/officialMusicEmbed';

interface OfficialMusicPickerPanelProps {
  music: MusicConfig;
  onChangeMusic: (next: MusicConfig) => void;
  previewingTrackId: string | null;
  onPreviewStateChange?: (trackId: string | null) => void;
  accentVariant?: 'gold' | 'olive';
  compact?: boolean;
}

type FilterTab = 'youtube-vn' | 'youtube-intl' | 'all' | 'cc';

export const OfficialMusicPickerPanel: React.FC<OfficialMusicPickerPanelProps> = ({
  music,
  onChangeMusic,
  previewingTrackId,
  onPreviewStateChange,
  accentVariant = 'gold',
  compact = false,
}) => {
  const [filter, setFilter] = useState<FilterTab>('youtube-vn');
  const [linkInput, setLinkInput] = useState(
    music.embedUrl ||
      (music.youtubeVideoId ? `https://www.youtube.com/watch?v=${music.youtubeVideoId}` : '') ||
      (music.spotifyTrackId ? `https://open.spotify.com/track/${music.spotifyTrackId}` : '')
  );
  const [linkError, setLinkError] = useState<string | null>(null);
  const [linkSuccess, setLinkSuccess] = useState<string | null>(null);

  const isOlive = accentVariant === 'olive';
  const activeSpec = useMemo(() => resolveMusicPlaybackSpec(music), [music]);

  const filteredTracks = useMemo(() => {
    if (filter === 'youtube-vn') return MUSIC_TRACKS.filter((t) => t.category === 'youtube-vn');
    if (filter === 'youtube-intl') return MUSIC_TRACKS.filter((t) => t.category === 'youtube-intl');
    if (filter === 'cc') return MUSIC_TRACKS.filter((t) => t.source !== 'youtube');
    return MUSIC_TRACKS;
  }, [filter]);

  const handleApplyOfficialLink = () => {
    const parsed = parseOfficialMusicInput(linkInput);
    if (!parsed) {
      setLinkError(
        'Vui lòng dán link YouTube (youtube.com / youtu.be) hoặc Spotify Track (open.spotify.com/track/...) hợp lệ.'
      );
      setLinkSuccess(null);
      return;
    }

    setLinkError(null);
    if (parsed.source === 'youtube' && parsed.youtubeVideoId) {
      const customId = `yt-custom-${parsed.youtubeVideoId}`;
      const nextTitle =
        music.trackTitle?.trim() && music.trackId === customId
          ? music.trackTitle.trim()
          : 'Nhạc cưới YouTube chính thức';
      onChangeMusic({
        enabled: true,
        source: 'youtube',
        trackId: customId,
        trackTitle: nextTitle,
        youtubeVideoId: parsed.youtubeVideoId,
        spotifyTrackId: undefined,
        embedUrl: parsed.canonicalUrl,
        customAudioUrl: undefined,
        customFileName: undefined,
      });
      musicPlayer.start(customId, undefined, parsed.youtubeVideoId);
      onPreviewStateChange?.(customId);
      setLinkSuccess('Đã gắn trình phát YouTube chính thức! Lượt nghe tính trực tiếp về kênh nghệ sĩ.');
      return;
    }

    if (parsed.source === 'spotify' && parsed.spotifyTrackId) {
      musicPlayer.stop();
      onPreviewStateChange?.(null);
      const customId = `sp-custom-${parsed.spotifyTrackId}`;
      onChangeMusic({
        enabled: true,
        source: 'spotify',
        trackId: customId,
        trackTitle: 'Nhạc cưới Spotify chính thức',
        youtubeVideoId: undefined,
        spotifyTrackId: parsed.spotifyTrackId,
        embedUrl: parsed.canonicalUrl,
        customAudioUrl: undefined,
        customFileName: undefined,
      });
      setLinkSuccess('Đã gắn trình phát Spotify chính thức! Khách mời có thể nghe ngay trên thiệp.');
    }
  };

  const handleSelectCatalogTrack = (track: (typeof MUSIC_TRACKS)[number]) => {
    setLinkError(null);
    setLinkSuccess(null);
    const isYt = track.source === 'youtube' && Boolean(track.youtubeVideoId);
    onChangeMusic({
      enabled: true,
      source: isYt ? 'youtube' : 'builtin',
      trackId: track.id,
      trackTitle: track.title,
      youtubeVideoId: isYt ? track.youtubeVideoId : undefined,
      spotifyTrackId: undefined,
      embedUrl: isYt ? `https://www.youtube.com/watch?v=${track.youtubeVideoId}` : undefined,
      customAudioUrl: undefined,
      customFileName: undefined,
    });
    if (isYt && track.youtubeVideoId) {
      setLinkInput(`https://www.youtube.com/watch?v=${track.youtubeVideoId}`);
    }
    // Start playing immediately inside the user's click gesture so sound plays right away!
    musicPlayer.start(track.id, undefined, isYt ? track.youtubeVideoId : undefined);
    onPreviewStateChange?.(track.id);
  };

  const handleTogglePreview = (track: (typeof MUSIC_TRACKS)[number]) => {
    if (previewingTrackId === track.id) {
      musicPlayer.stop();
      onPreviewStateChange?.(null);
      return;
    }
    musicPlayer.start(track.id, undefined, track.youtubeVideoId);
    onPreviewStateChange?.(track.id);
  };

  const accentBorder = isOlive ? 'border-[#4A5E39]' : 'border-[#C5A059]';
  const accentSoftBg = isOlive ? 'bg-[#F2F6EE]' : 'bg-[#FBF7EE]';
  const accentBtn = isOlive
    ? 'bg-[#3D502E] text-[#FAF6EE] hover:brightness-110'
    : 'bg-[#24211E] text-[#F4D993] hover:bg-[#3A3530]';
  const accentText = isOlive ? 'text-[#3B4E2D]' : 'text-[#8E6A28]';

  return (
    <div
      className={`rounded-2xl border bg-white ${
        isOlive ? 'border-[#DFE6D8]' : 'border-[#EAE2D6]'
      } ${compact ? 'p-3.5' : 'p-4'} shadow-xs`}
    >
      {/* Header + Enable Toggle */}
      <div className="flex items-center justify-between gap-2">
        <h3
          className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.15em] ${
            isOlive ? 'text-[#3B4E2D]' : 'text-[#4A4035]'
          }`}
        >
          <Disc3 className={`h-4 w-4 ${isOlive ? 'text-[#4A5E39]' : 'text-[#C5A059]'}`} />
          <span>Nhạc Nền Chính Thức (YouTube / Spotify)</span>
        </h3>
        <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[#4A4035]">
          <input
            type="checkbox"
            checked={music.enabled}
            onChange={(e) => {
              const enabled = e.target.checked;
              if (!enabled) {
                musicPlayer.stop();
                onPreviewStateChange?.(null);
              }
              onChangeMusic({ ...music, enabled });
            }}
            className={isOlive ? 'accent-[#4A5E39]' : 'accent-[#C5A059]'}
          />
          <span>Bật nhạc</span>
        </label>
      </div>

      {/* Copyright-Safe Notice */}
      <div
        className={`mt-2.5 flex items-start gap-2 rounded-xl border px-3 py-2 text-[10.5px] leading-relaxed ${
          isOlive
            ? 'border-[#D4DFC9] bg-[#F5F8F1] text-[#435635]'
            : 'border-[#E8DFC8] bg-[#FAF7F0] text-[#6B5B45]'
        }`}
      >
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
        <span>
          Phát trực tiếp qua trình phát chính thức của <strong>YouTube / Spotify</strong> (lượt nghe
          tính về kênh nghệ sĩ, không lưu MP3 trái phép) và tự kích hoạt mượt ngay khi khách chạm{' '}
          <strong>Mở thiệp</strong> trên iOS &amp; Android.
        </span>
      </div>

      {music.enabled && (
        <>
          {/* Custom Track Title Display Input */}
          <div className="mt-3">
            <label className="mb-1 block text-[11px] font-medium text-[#6C6257]">
              Tên bài hát hiển thị trên thiệp
            </label>
            <input
              type="text"
              value={music.trackTitle}
              onChange={(e) => onChangeMusic({ ...music, trackTitle: e.target.value })}
              placeholder="VD: Em Đồng Ý (I Do) — Đức Phúc x 911"
              className="w-full rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs text-[#24211E] outline-none focus:border-[#C5A059]"
            />
          </div>

          {/* Paste Official YouTube or Spotify Link */}
          <div className="mt-3 rounded-xl border border-dashed border-[#D6C9B0] bg-[#FAF8F4] p-3">
            <label className="flex items-center gap-1.5 text-[11px] font-bold text-[#3C332B]">
              <Link2 className="h-3.5 w-3.5 text-[#A5813E]" />
              <span>Dán link YouTube hoặc Spotify bất kỳ</span>
            </label>
            <div className="mt-2 flex gap-2">
              <input
                type="url"
                value={linkInput}
                onChange={(e) => setLinkInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleApplyOfficialLink();
                  }
                }}
                placeholder="https://youtu.be/... hoặc https://open.spotify.com/track/..."
                className="min-w-0 flex-1 rounded-xl border border-[#E2D9CC] bg-white px-3 py-2 text-xs text-[#24211E] outline-none focus:border-[#C5A059]"
              />
              <button
                type="button"
                onClick={handleApplyOfficialLink}
                className={`shrink-0 cursor-pointer rounded-xl px-3.5 py-2 text-[11px] font-bold transition ${accentBtn}`}
              >
                Gắn nhạc
              </button>
            </div>

            {linkError && (
              <p className="mt-1.5 text-[10.5px] font-medium text-rose-600">{linkError}</p>
            )}
            {linkSuccess && (
              <p className="mt-1.5 flex items-center gap-1 text-[10.5px] font-medium text-emerald-700">
                <Check className="h-3.5 w-3.5 shrink-0" />
                <span>{linkSuccess}</span>
              </p>
            )}

            {/* Active Embed Badge + Live Spotify Preview if Spotify is attached */}
            {activeSpec.source === 'spotify' && activeSpec.spotifyTrackId && (
              <div className="mt-2.5 space-y-2">
                <div className="flex items-center justify-between text-[10.5px]">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/12 px-2.5 py-0.5 font-bold text-emerald-700">
                    Spotify Official Embed
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const def = MUSIC_TRACKS[0];
                      handleSelectCatalogTrack(def);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 text-[#7A7065] hover:text-rose-600"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Gỡ link</span>
                  </button>
                </div>
                <iframe
                  title="Xem trước Spotify Official"
                  src={`https://open.spotify.com/embed/track/${activeSpec.spotifyTrackId}?utm_source=generator&theme=0`}
                  width="100%"
                  height="80"
                  frameBorder="0"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                  className="block rounded-xl"
                />
              </div>
            )}

            {activeSpec.source === 'youtube' && activeSpec.youtubeVideoId && (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-600/10 px-2.5 py-0.5 font-bold text-rose-700">
                  <Music className="h-3 w-3" />
                  YouTube Official • ID: {activeSpec.youtubeVideoId}
                </span>
                <a
                  href={`https://www.youtube.com/watch?v=${activeSpec.youtubeVideoId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1 font-semibold hover:underline ${accentText}`}
                >
                  <span>Mở kênh gốc</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>

          {/* Curated Official Music Selector Tabs */}
          <div className="mt-3">
            <div className="mb-2 flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'youtube-vn', label: 'YouTube Việt' },
                  { id: 'youtube-intl', label: 'YouTube Quốc tế' },
                  { id: 'cc', label: 'Hòa tấu & CC' },
                  { id: 'all', label: `Tất cả (${MUSIC_TRACKS.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`cursor-pointer rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition ${
                    filter === tab.id
                      ? accentBtn
                      : 'border border-[#E5DDD1] bg-[#FAF8F4] text-[#5F564C] hover:border-[#C5A059]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
              {filteredTracks.map((track) => {
                const selected = music.trackId === track.id;
                const playing = previewingTrackId === track.id;
                const isYt = track.source === 'youtube';
                return (
                  <div
                    key={track.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                      selected
                        ? `${accentBorder} ${accentSoftBg}`
                        : 'border-[#EDE5D9] bg-[#FAF8F4] hover:border-[#D6C7AF]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectCatalogTrack(track)}
                      className="min-w-0 flex-1 cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="truncate font-semibold text-[#24211E]">{track.title}</span>
                        {isYt && (
                          <span className="shrink-0 rounded bg-rose-600/12 px-1.5 py-0.5 text-[8.5px] font-bold uppercase text-rose-700">
                            YT
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[10px] text-[#7A7065]">
                        {track.artist} • {track.duration}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTogglePreview(track)}
                      aria-label={playing ? `Dừng ${track.title}` : `Nghe thử ${track.title}`}
                      className={`flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full shadow-xs transition ${
                        playing
                          ? accentBtn
                          : 'bg-white text-[#5F564C] hover:bg-[#F3ECE0]'
                      }`}
                    >
                      {playing ? (
                        <Pause className="h-3 w-3 fill-current" />
                      ) : (
                        <Play className="ml-0.5 h-3 w-3 fill-current" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
