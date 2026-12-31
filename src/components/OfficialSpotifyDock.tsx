import React, { useState } from 'react';
import { Disc3, Minimize2, Music } from 'lucide-react';

interface OfficialSpotifyDockProps {
  spotifyTrackId?: string;
  trackTitle?: string;
  visible: boolean;
  contained?: boolean;
}

/**
 * Official Spotify Embed Mini-Player floating dock.
 * Renders strictly when a wedding invitation selects an official Spotify track URL
 * (`https://open.spotify.com/track/...`), crediting plays directly to the official artist on Spotify.
 */
export const OfficialSpotifyDock: React.FC<OfficialSpotifyDockProps> = ({
  spotifyTrackId,
  trackTitle,
  visible,
  contained = false,
}) => {
  const [expanded, setExpanded] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 640 : false
  );

  if (!visible || !spotifyTrackId) return null;

  return (
    <div
      className={`${
        contained ? 'sticky bottom-3 left-3' : 'fixed bottom-20 left-3 sm:bottom-4 sm:left-4'
      } z-[48] max-w-[290px] sm:max-w-[310px]`}
    >
      {expanded ? (
        <div className="overflow-hidden rounded-2xl border border-emerald-500/35 bg-[#121212]/95 p-2 shadow-[0_18px_40px_rgba(0,0,0,0.42)] backdrop-blur-md">
          <div className="mb-1.5 flex items-center justify-between gap-2 px-1">
            <span className="inline-flex min-w-0 items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
              <Disc3 className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{trackTitle || 'Nguồn: Spotify'}</span>
            </span>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-label="Thu gọn trình phát Spotify"
              className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
            >
              <Minimize2 className="h-3 w-3" />
            </button>
          </div>
          <iframe
            key={spotifyTrackId}
            title={trackTitle || 'Trình phát nhúng nguồn Spotify'}
            src={`https://open.spotify.com/embed/track/${spotifyTrackId}?utm_source=generator&theme=0`}
            width="100%"
            height="80"
            frameBorder="0"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
            className="block rounded-xl"
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-emerald-500/40 bg-[#121212]/92 px-3.5 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur-md transition hover:scale-105"
        >
          <Music className="h-3.5 w-3.5 text-emerald-400" />
          <span className="max-w-[160px] truncate">{trackTitle || 'Mở nhạc Spotify'}</span>
        </button>
      )}
    </div>
  );
};
