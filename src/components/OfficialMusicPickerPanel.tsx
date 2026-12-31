import React, { useEffect, useMemo, useState } from 'react';
import { Check, Disc3, Link2, Pause, Play, Scissors, Trash2 } from 'lucide-react';
import { MUSIC_TRACKS } from '../data/sampleData';
import { MusicConfig } from '../types/wedding';
import { musicPlayer } from '../utils/musicPlayer';
import {
  formatSecondsToMmSs,
  isShortSpotifyLink,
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
  const [liveTimeSec, setLiveTimeSec] = useState(0);
  const [liveDurationSec, setLiveDurationSec] = useState(0);

  const isOlive = accentVariant === 'olive';
  const activeSpec = useMemo(() => resolveMusicPlaybackSpec(music), [music]);

  // Keep pasted link field synchronized when user switches templates or loads another card
  useEffect(() => {
    const nextLink =
      music.embedUrl ||
      (activeSpec.source === 'youtube' && activeSpec.youtubeVideoId
        ? `https://www.youtube.com/watch?v=${activeSpec.youtubeVideoId}`
        : '') ||
      (activeSpec.source === 'spotify' && activeSpec.spotifyTrackId
        ? `https://open.spotify.com/track/${activeSpec.spotifyTrackId}`
        : '');
    setLinkInput(nextLink);
    setLinkError(null);
  }, [
    music.trackId,
    music.source,
    music.embedUrl,
    activeSpec.source,
    activeSpec.youtubeVideoId,
    activeSpec.spotifyTrackId,
  ]);

  // Sync live playback position & total track duration so the highlight segment slider matches the real song!
  useEffect(() => {
    const sync = () => {
      const { currentTime, duration } = musicPlayer.getPlaybackProgress();
      setLiveTimeSec(currentTime);
      if (duration > 10) setLiveDurationSec(Math.floor(duration));
    };
    sync();
    if (!previewingTrackId) return;
    const timer = window.setInterval(sync, 400);
    return () => window.clearInterval(timer);
  }, [previewingTrackId, activeSpec.trackId]);

  const fallbackTrackDuration = useMemo(() => {
    const found = MUSIC_TRACKS.find((t) => t.id === activeSpec.trackId);
    if (found?.duration) {
      const parts = found.duration.split(':').map(Number);
      if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
        return parts[0] * 60 + parts[1];
      }
    }
    return 240;
  }, [activeSpec.trackId]);

  const effectiveDuration = Math.max(
    60,
    liveDurationSec > 15 ? liveDurationSec : fallbackTrackDuration,
    (activeSpec.endSeconds ?? 0) + 10,
    activeSpec.startSeconds + 30
  );
  const clipStart = activeSpec.startSeconds;
  const clipEnd = activeSpec.endSeconds;

  const filteredTracks = useMemo(() => {
    if (filter === 'youtube-vn') return MUSIC_TRACKS.filter((t) => t.category === 'youtube-vn');
    if (filter === 'youtube-intl') return MUSIC_TRACKS.filter((t) => t.category === 'youtube-intl');
    if (filter === 'cc') return MUSIC_TRACKS.filter((t) => t.source !== 'youtube');
    return MUSIC_TRACKS;
  }, [filter]);

  const applyParsedOfficialLink = (
    parsed: NonNullable<ReturnType<typeof parseOfficialMusicInput>>,
    autoStartPreview = true
  ) => {
    setLinkError(null);
    if (parsed.source === 'youtube' && parsed.youtubeVideoId) {
      const customId = `yt-custom-${parsed.youtubeVideoId}`;
      const nextTitle =
        music.trackTitle?.trim() && music.trackId === customId
          ? music.trackTitle.trim()
          : 'Nhạc cưới (Nguồn: YouTube)';
      const parsedStart = parsed.startSeconds ?? 0;
      onChangeMusic({
        enabled: true,
        source: 'youtube',
        trackId: customId,
        trackTitle: nextTitle,
        youtubeVideoId: parsed.youtubeVideoId,
        spotifyTrackId: undefined,
        embedUrl: parsed.canonicalUrl,
        startSeconds: parsedStart > 0 ? parsedStart : undefined,
        endSeconds: undefined,
        customAudioUrl: undefined,
        customFileName: undefined,
      });
      setLiveDurationSec(0);
      if (autoStartPreview) {
        musicPlayer.start(customId, undefined, parsed.youtubeVideoId, {
          startSeconds: parsedStart,
        });
        onPreviewStateChange?.(customId);
      }
      setLinkSuccess(
        'Đã gắn link thành công — Phát trực tiếp từ YouTube (không lưu trữ MP3 trên hệ thống)'
      );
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
        trackTitle: 'Nhạc cưới (Nguồn: Spotify)',
        youtubeVideoId: undefined,
        spotifyTrackId: parsed.spotifyTrackId,
        embedUrl: parsed.canonicalUrl,
        startSeconds: undefined,
        endSeconds: undefined,
        customAudioUrl: undefined,
        customFileName: undefined,
      });
      setLinkSuccess(
        'Đã gắn link thành công — Phát trực tiếp từ Spotify (không lưu trữ MP3 trên hệ thống)'
      );
    }
  };

  const handleApplyOfficialLink = (rawOverride?: string) => {
    const raw = rawOverride ?? linkInput;
    if (isShortSpotifyLink(raw)) {
      setLinkError(
        'Link rút gọn spotify.link / spoti.fi chưa nhúng trực tiếp được — hãy mở link trên trình duyệt để lấy đường dẫn đầy đủ dạng https://open.spotify.com/track/... rồi dán lại nhé!'
      );
      setLinkSuccess(null);
      return;
    }
    const parsed = parseOfficialMusicInput(raw);
    if (!parsed) {
      setLinkError('Gắn link thất bại — Vui lòng dán link YouTube hoặc Spotify hợp lệ');
      setLinkSuccess(null);
      return;
    }
    applyParsedOfficialLink(parsed, true);
  };

  const handleLinkInputChange = (nextVal: string) => {
    setLinkInput(nextVal);
    setLinkError(null);
    const trimmed = nextVal.trim();
    if (isShortSpotifyLink(trimmed)) {
      setLinkError(
        'Link rút gọn spotify.link / spoti.fi chưa nhúng trực tiếp được — hãy mở link trên trình duyệt để lấy đường dẫn đầy đủ dạng https://open.spotify.com/track/... rồi dán lại nhé!'
      );
      return;
    }
    // Auto-apply complete pasted URLs (including mobile share text containing a URL) so users never forget to press "Gắn nhạc"!
    const looksLikeFullUrl =
      /(?:https?:\/\/|spotify:track:|(?:www\.|m\.|music\.)?(?:youtube\.com|youtu\.be|open\.spotify\.com)\/)/i.test(
        trimmed
      );
    if (!looksLikeFullUrl) return;
    const parsed = parseOfficialMusicInput(trimmed);
    if (!parsed) return;
    const alreadyActive =
      (parsed.source === 'youtube' &&
        activeSpec.source === 'youtube' &&
        activeSpec.youtubeVideoId === parsed.youtubeVideoId &&
        (parsed.startSeconds ?? 0) === activeSpec.startSeconds) ||
      (parsed.source === 'spotify' &&
        activeSpec.source === 'spotify' &&
        activeSpec.spotifyTrackId === parsed.spotifyTrackId);
    if (!alreadyActive) {
      applyParsedOfficialLink(parsed, true);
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
      startSeconds: undefined,
      endSeconds: undefined,
      customAudioUrl: undefined,
      customFileName: undefined,
    });
    setLiveDurationSec(0);
    if (isYt && track.youtubeVideoId) {
      setLinkInput(`https://www.youtube.com/watch?v=${track.youtubeVideoId}`);
    } else {
      setLinkInput('');
    }
    // Start playing immediately inside the user's click gesture so sound plays right away!
    musicPlayer.start(track.id, undefined, isYt ? track.youtubeVideoId : undefined);
    onPreviewStateChange?.(track.id);
  };

  const handleUpdateClip = (nextStart: number, nextEnd?: number) => {
    const safeStart = Math.max(0, Math.min(effectiveDuration - 10, Math.floor(nextStart)));
    const safeEnd =
      nextEnd !== undefined && nextEnd >= safeStart + 5
        ? Math.min(effectiveDuration, Math.floor(nextEnd))
        : undefined;
    onChangeMusic({
      ...music,
      startSeconds: safeStart > 0 ? safeStart : undefined,
      endSeconds: safeEnd,
    });
    musicPlayer.updateClipRange({ startSeconds: safeStart, endSeconds: safeEnd });
  };

  const handlePreviewSelectedSegment = () => {
    musicPlayer.start(activeSpec.trackId, activeSpec.customAudioUrl, activeSpec.youtubeVideoId, {
      startSeconds: clipStart,
      endSeconds: clipEnd,
    });
    onPreviewStateChange?.(activeSpec.trackId);
  };

  const handleTogglePreview = (track: (typeof MUSIC_TRACKS)[number]) => {
    if (previewingTrackId === track.id) {
      musicPlayer.stop();
      onPreviewStateChange?.(null);
      return;
    }
    // If user presses Play on a different track, also select it for the card so what they hear
    // playing in the studio is ALWAYS the exact track saved when they click Publish!
    if (music.trackId !== track.id) {
      handleSelectCatalogTrack(track);
      return;
    }
    const useClip = { startSeconds: clipStart, endSeconds: clipEnd };
    musicPlayer.start(track.id, undefined, track.youtubeVideoId, useClip);
    onPreviewStateChange?.(track.id);
  };

  const accentBorder = isOlive ? 'border-[#4A5E39]' : 'border-[#C5A059]';
  const accentSoftBg = isOlive ? 'bg-[#F2F6EE]' : 'bg-[#FBF7EE]';
  const accentBtn = isOlive
    ? 'bg-[#3D502E] text-[#FAF6EE] hover:brightness-110'
    : 'bg-[#24211E] text-[#F4D993] hover:bg-[#3A3530]';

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
          <span>NHẠC NỀN (NGUỒN YOUTUBE / SPOTIFY)</span>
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

      {/* Concise Embed Info Notice */}
      <p
        className={`mt-2 rounded-xl border px-3 py-2 text-[10.5px] leading-relaxed ${
          isOlive
            ? 'border-[#D4DFC9] bg-[#F5F8F1] text-[#435635]'
            : 'border-[#E8DFC8] bg-[#FAF7F0] text-[#6B5B45]'
        }`}
      >
        Phát trực tiếp qua trình phát nhúng YouTube / Spotify (không lưu MP3 trên hệ thống). Khả
        năng tự phát và thời lượng nghe có thể phụ thuộc vào cài đặt bản quyền của từng bài hát và
        trình duyệt thiết bị.
      </p>

      {music.enabled && (
        <>
          {/* Active Selected Track Banner */}
          <div
            className={`mt-2.5 flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-[11px] ${accentBorder} ${accentSoftBg}`}
          >
            <div className="min-w-0">
              <p className="text-[9.5px] font-bold uppercase tracking-wider text-[#7A7065]">
                Nhạc sẽ phát khi xuất bản
              </p>
              <p className="truncate font-bold text-[#24211E]">
                {music.trackTitle?.trim() ||
                  MUSIC_TRACKS.find((t) => t.id === activeSpec.trackId)?.title ||
                  'Nhạc nền đám cưới'}
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-white/90 px-2 py-0.5 text-[9.5px] font-bold text-[#5C5349] shadow-2xs">
              {activeSpec.source === 'youtube'
                ? 'YouTube'
                : activeSpec.source === 'spotify'
                  ? 'Spotify'
                  : activeSpec.source === 'custom'
                    ? 'Tệp riêng'
                    : 'Hòa tấu / CC'}
            </span>
          </div>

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
                onChange={(e) => handleLinkInputChange(e.target.value)}
                onBlur={() => {
                  const trimmed = linkInput.trim();
                  if (!trimmed) return;
                  const parsed = parseOfficialMusicInput(trimmed);
                  if (!parsed) return;
                  const alreadyActive =
                    (parsed.source === 'youtube' &&
                      activeSpec.source === 'youtube' &&
                      activeSpec.youtubeVideoId === parsed.youtubeVideoId) ||
                    (parsed.source === 'spotify' &&
                      activeSpec.source === 'spotify' &&
                      activeSpec.spotifyTrackId === parsed.spotifyTrackId);
                  if (!alreadyActive) {
                    applyParsedOfficialLink(parsed, false);
                  }
                }}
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
                onClick={() => handleApplyOfficialLink()}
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

            {activeSpec.source === 'spotify' && activeSpec.spotifyTrackId && (
              <div className="mt-2.5 space-y-2">
                <div className="flex justify-end text-[10.5px]">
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
                  key={activeSpec.spotifyTrackId}
                  title="Xem trước nguồn Spotify"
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
          </div>

          {/* CHỌN ĐOẠN NHẠC HAY (ĐIỆP KHÚC) TRONG BÀI HÁT */}
          {activeSpec.source !== 'spotify' && (
            <div
              className={`mt-3 rounded-xl border p-3 ${
                isOlive
                  ? 'border-[#D7E2CE] bg-[#F6F9F2]'
                  : 'border-[#EAE0CE] bg-[#FBF8F1]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#3C332B]">
                  <Scissors className={`h-3.5 w-3.5 ${isOlive ? 'text-[#4A5E39]' : 'text-[#A5813E]'}`} />
                  <span>Chọn đoạn nhạc hay (Điệp khúc)</span>
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                    isOlive ? 'bg-[#3D502E] text-[#FAF6EE]' : 'bg-[#24211E] text-[#F4D993]'
                  }`}
                >
                  {formatSecondsToMmSs(clipStart)} →{' '}
                  {clipEnd ? formatSecondsToMmSs(clipEnd) : 'Hết bài'}
                </span>
              </div>

              {/* Visual Highlight Segment Track Bar */}
              <div className="relative mt-2.5 h-2 w-full overflow-hidden rounded-full bg-black/10">
                <div
                  style={{
                    left: `${Math.min(100, (clipStart / effectiveDuration) * 100)}%`,
                    width: `${Math.max(
                      4,
                      (((clipEnd ?? effectiveDuration) - clipStart) / effectiveDuration) * 100
                    )}%`,
                  }}
                  className={`absolute inset-y-0 rounded-full ${
                    isOlive ? 'bg-[#4A5E39]' : 'bg-[#C5A059]'
                  }`}
                />
                {previewingTrackId === activeSpec.trackId && liveTimeSec > 0 && (
                  <span
                    style={{
                      left: `${Math.min(100, (liveTimeSec / effectiveDuration) * 100)}%`,
                    }}
                    className="absolute top-0 h-full w-1 -translate-x-1/2 rounded-full bg-rose-500"
                  />
                )}
              </div>

              {/* Start Time Slider */}
              <div className="mt-2.5 space-y-2 text-[10.5px]">
                <div>
                  <div className="mb-0.5 flex items-center justify-between font-semibold text-[#5C5349]">
                    <span>Bắt đầu từ giây</span>
                    <span className="tabular-nums">{formatSecondsToMmSs(clipStart)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(15, effectiveDuration - 10)}
                    step={1}
                    value={clipStart}
                    onChange={(e) => {
                      const nextStart = Number(e.target.value);
                      const keptEnd =
                        clipEnd !== undefined && clipEnd >= nextStart + 10 ? clipEnd : undefined;
                      handleUpdateClip(nextStart, keptEnd);
                    }}
                    className={`w-full ${isOlive ? 'accent-[#4A5E39]' : 'accent-[#C5A059]'}`}
                  />
                </div>

                {/* Quick Highlight Length Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-semibold text-[#6F665B]">Độ dài đoạn:</span>
                  {(
                    [
                      { label: 'Hết bài', dur: null },
                      { label: '30 giây', dur: 30 },
                      { label: '45 giây', dur: 45 },
                      { label: '60 giây', dur: 60 },
                    ] as const
                  ).map((opt) => {
                    const isSelectedDur =
                      opt.dur === null
                        ? clipEnd === undefined
                        : clipEnd !== undefined && Math.abs(clipEnd - clipStart - opt.dur) <= 2;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() =>
                          handleUpdateClip(
                            clipStart,
                            opt.dur === null ? undefined : clipStart + opt.dur
                          )
                        }
                        className={`cursor-pointer rounded-full px-2 py-0.5 text-[10px] font-semibold transition ${
                          isSelectedDur
                            ? accentBtn
                            : 'border border-[#DDD4C5] bg-white text-[#5B5248] hover:border-[#C5A059]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {/* Action Row: Capture Current Listening Point + Reset + Preview Segment */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={handlePreviewSelectedSegment}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[10.5px] font-bold transition ${accentBtn}`}
                  >
                    <Play className="h-3 w-3" />
                    <span>Nghe thử đoạn này</span>
                  </button>

                  {previewingTrackId === activeSpec.trackId && liveTimeSec >= 2 && (
                    <button
                      type="button"
                      onClick={() => {
                        const sec = Math.floor(liveTimeSec);
                        const dur = clipEnd !== undefined ? clipEnd - clipStart : undefined;
                        handleUpdateClip(sec, dur ? sec + dur : undefined);
                      }}
                      className="cursor-pointer rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100"
                    >
                      Chốt mốc đang nghe ({formatSecondsToMmSs(liveTimeSec)})
                    </button>
                  )}

                  {(clipStart > 0 || clipEnd !== undefined) && (
                    <button
                      type="button"
                      onClick={() => handleUpdateClip(0, undefined)}
                      className="cursor-pointer rounded-full border border-[#DDD4C5] bg-white px-2.5 py-1 text-[10px] font-semibold text-[#6A6157] hover:text-[#24211E]"
                    >
                      Phát từ đầu
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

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
                          <span className="shrink-0 rounded bg-rose-600/12 px-1.5 py-0.5 text-[8.5px] font-bold text-rose-700">
                            Nguồn: YouTube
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
