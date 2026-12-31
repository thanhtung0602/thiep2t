// Romantic Wedding Music Player
// Supports:
// 1) Official YouTube IFrame Player API (iOS-safe 1x1px opacity:0.001 host — views credit official artist channels!)
// 2) Built-in Creative Commons (CC BY / CC BY-SA) studio vocal & instrumental tracks
// 3) Optional custom audio URLs & offline Web Audio piano fallback
import {
  normalizeOfficialYoutubeVideoId,
  OFFICIAL_YOUTUBE_ID_BY_TRACK_ID,
} from "./officialMusicEmbed";

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  loadVideoById: (
    opts: string | { videoId: string; startSeconds?: number },
  ) => void;
  cueVideoById: (
    opts: string | { videoId: string; startSeconds?: number },
  ) => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  getIframe?: () => HTMLIFrameElement;
  mute?: () => void;
  unMute: () => void;
  setVolume: (vol: number) => void;
  destroy?: () => void;
}

interface YTNamespace {
  Player: new (
    elementId: string | HTMLElement,
    options: {
      height?: string | number;
      width?: string | number;
      host?: string;
      videoId?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
        onStateChange?: (event: {
          data: number;
          target: YTPlayerInstance;
        }) => void;
        onError?: (event: { data: number }) => void;
      };
    },
  ) => YTPlayerInstance;
  PlayerState?: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const BUILTIN_TRACK_AUDIO_URLS: Record<string, string> = {
  // Real Studio Vocal Love Songs (Có lời hát thật)
  "madly-deeply":
    "https://prod-1.storage.jamendo.com/?trackid=1204668&format=mp32",
  "your-sweet-love":
    "https://prod-1.storage.jamendo.com/?trackid=1442646&format=mp32",
  "from-here":
    "https://prod-1.storage.jamendo.com/?trackid=1358662&format=mp32",
  "to-the-end-of-the-world":
    "https://prod-1.storage.jamendo.com/?trackid=1673916&format=mp32",
  "you-and-me":
    "https://prod-1.storage.jamendo.com/?trackid=398190&format=mp32",
  "cannot-live-without-love":
    "https://prod-1.storage.jamendo.com/?trackid=1169060&format=mp32",
  "by-your-side":
    "https://prod-1.storage.jamendo.com/?trackid=1254633&format=mp32",
  "forever-in-love":
    "https://prod-1.storage.jamendo.com/?trackid=1189578&format=mp32",
  "good-for-me":
    "https://prod-1.storage.jamendo.com/?trackid=1439561&format=mp32",
  "fit-for-a-king":
    "https://prod-1.storage.jamendo.com/?trackid=301969&format=mp32",
  "lets-keep-looking":
    "https://prod-1.storage.jamendo.com/?trackid=398185&format=mp32",
  "winter-love-song":
    "https://prod-1.storage.jamendo.com/?trackid=1227222&format=mp32",
  "our-wedding-day":
    "https://prod-1.storage.jamendo.com/?trackid=825583&format=mp32",
  "happy-birthday":
    "https://prod-1.storage.jamendo.com/?trackid=1083525&format=mp32",

  // Real Studio Classical & Instrumental Wedding Recordings (Zero wrong notes!)
  "canon-ivory":
    "https://upload.wikimedia.org/wikipedia/commons/c/c6/Canon_in_D_Major_%28ISRC_USUAN1100301%29.mp3",
  "bridal-chorus":
    "https://upload.wikimedia.org/wikipedia/commons/8/80/Wagner_Bridal_Chorus_-_piano_%28ISRC_USUAN1100022%29.mp3",
  "mendelssohn-march":
    "https://prod-1.storage.jamendo.com/?trackid=791494&format=mp32",
  "wedding-march":
    "https://prod-1.storage.jamendo.com/?trackid=791494&format=mp32",
  "vivaldi-spring":
    "https://prod-1.storage.jamendo.com/?trackid=360552&format=mp32",
  "spring-vivaldi":
    "https://prod-1.storage.jamendo.com/?trackid=360552&format=mp32",
  "clair-de-lune":
    "https://prod-1.storage.jamendo.com/?trackid=2327359&format=mp32",
  "lovers-wedding-march":
    "https://prod-1.storage.jamendo.com/?trackid=1085949&format=mp32",
  "true-love-forever":
    "https://prod-1.storage.jamendo.com/?trackid=1556623&format=mp32",
  "wedding-strings":
    "https://prod-1.storage.jamendo.com/?trackid=1356983&format=mp32",
  "rainbow-piano":
    "https://prod-1.storage.jamendo.com/?trackid=1095391&format=mp32",
  "romantic-piano":
    "https://prod-1.storage.jamendo.com/?trackid=1071495&format=mp32",

  // Seamless upgrades for legacy saved cards so every existing card also plays real studio audio!
  "autumn-waltz":
    "https://prod-1.storage.jamendo.com/?trackid=1204668&format=mp32",
  "river-flows":
    "https://prod-1.storage.jamendo.com/?trackid=1442646&format=mp32",
  "garden-serenade":
    "https://prod-1.storage.jamendo.com/?trackid=1095391&format=mp32",
  "eternal-vow":
    "https://prod-1.storage.jamendo.com/?trackid=1556623&format=mp32",
  "qua-cau-gio-bay":
    "https://prod-1.storage.jamendo.com/?trackid=1356983&format=mp32",
  "se-chi-luon-kim":
    "https://prod-1.storage.jamendo.com/?trackid=398190&format=mp32",
  "beo-dat-may-troi":
    "https://prod-1.storage.jamendo.com/?trackid=1358662&format=mp32",
};

interface MelodyStep {
  melody: number; // Hz (right hand)
  harmony?: number[]; // Hz[] (left-hand chord / bass accompaniment)
  duration: number; // seconds
}

interface TrackArrangement {
  timbre: "piano" | "harp" | "musicbox" | "strings" | "dantranh" | "flute";
  steps: MelodyStep[];
}

// Note frequency reference (Hz)
const N = {
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  Fs3: 185.0,
  G3: 196.0,
  Ab3: 207.65,
  Gs3: 207.65,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  Cs4: 277.18,
  Db4: 277.18,
  D4: 293.66,
  Ds4: 311.13,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  Ab4: 415.3,
  Gs4: 415.3,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  Cs5: 554.37,
  Db5: 554.37,
  D5: 587.33,
  Ds5: 622.25,
  Eb5: 622.25,
  E5: 659.25,
  F5: 698.46,
  Fs5: 739.99,
  G5: 783.99,
  Ab5: 830.61,
  Gs5: 830.61,
  A5: 880.0,
  B5: 987.77,
  C6: 1046.5,
  Cs6: 1108.73,
  D6: 1174.66,
};

const TRACK_ARRANGEMENTS: Record<string, TrackArrangement> = {
  // 1. Canon in D (Johann Pachelbel - Public Domain)
  "canon-ivory": {
    timbre: "piano",
    steps: [
      { melody: N.Fs5, harmony: [N.D3, N.A3, N.D4], duration: 0.9 },
      { melody: N.E5, harmony: [N.A3, N.Cs4, N.E4], duration: 0.9 },
      { melody: N.D5, harmony: [N.B3, N.D4, N.Fs4], duration: 0.9 },
      { melody: N.Cs5, harmony: [N.Fs3, N.A3, N.Cs4], duration: 0.9 },
      { melody: N.B4, harmony: [N.G3, N.B3, N.D4], duration: 0.9 },
      { melody: N.A4, harmony: [N.D3, N.A3, N.D4], duration: 0.9 },
      { melody: N.B4, harmony: [N.G3, N.B3, N.D4], duration: 0.9 },
      { melody: N.Cs5, harmony: [N.A3, N.Cs4, N.E4], duration: 0.9 },
      { melody: N.D5, harmony: [N.D3, N.A3, N.Fs4], duration: 0.45 },
      { melody: N.Fs5, duration: 0.45 },
      { melody: N.A5, harmony: [N.A3, N.E4], duration: 0.45 },
      { melody: N.G5, duration: 0.45 },
      { melody: N.Fs5, harmony: [N.B3, N.D4], duration: 0.45 },
      { melody: N.D5, duration: 0.45 },
      { melody: N.E5, harmony: [N.Fs3, N.Cs4], duration: 0.45 },
      { melody: N.Fs5, duration: 0.45 },
      { melody: N.G5, harmony: [N.G3, N.B3, N.D4], duration: 0.45 },
      { melody: N.B4, duration: 0.45 },
      { melody: N.D5, harmony: [N.D3, N.A3], duration: 0.45 },
      { melody: N.Fs5, duration: 0.45 },
      { melody: N.G5, harmony: [N.G3, N.D4], duration: 0.45 },
      { melody: N.Fs5, duration: 0.45 },
      { melody: N.E5, harmony: [N.A3, N.Cs4, N.E4], duration: 0.9 },
    ],
  },

  // 2. Bridal Chorus - Here Comes The Bride (Richard Wagner - Public Domain)
  "bridal-chorus": {
    timbre: "piano",
    steps: [
      { melody: N.G4, harmony: [N.C4, N.E4], duration: 0.7 },
      { melody: N.C5, harmony: [N.C4, N.E4, N.G4], duration: 0.55 },
      { melody: N.C5, duration: 0.35 },
      { melody: N.C5, harmony: [N.C4, N.G4], duration: 1.0 },
      { melody: N.G4, harmony: [N.G3, N.B3, N.D4], duration: 0.7 },
      { melody: N.D5, harmony: [N.G3, N.B3], duration: 0.55 },
      { melody: N.B4, duration: 0.35 },
      { melody: N.C5, harmony: [N.C4, N.E4, N.G4], duration: 1.0 },
      { melody: N.G4, harmony: [N.C4, N.E4], duration: 0.65 },
      { melody: N.C5, harmony: [N.F3, N.A3, N.C4], duration: 0.55 },
      { melody: N.F5, harmony: [N.F3, N.C4], duration: 0.7 },
      { melody: N.E5, harmony: [N.C4, N.G4], duration: 0.55 },
      { melody: N.D5, harmony: [N.G3, N.B3, N.D4], duration: 0.65 },
      { melody: N.C5, harmony: [N.C4, N.E4, N.G4], duration: 1.1 },
    ],
  },

  // 3. Wedding March (Felix Mendelssohn - Public Domain)
  "mendelssohn-march": {
    timbre: "strings",
    steps: [
      // Iconic triplet fanfare intro
      { melody: N.C5, harmony: [N.C4, N.E4, N.G4], duration: 0.22 },
      { melody: N.C5, duration: 0.22 },
      { melody: N.C5, duration: 0.22 },
      { melody: N.C5, harmony: [N.C4, N.E4, N.G4], duration: 0.72 },
      { melody: N.C5, duration: 0.22 },
      { melody: N.C5, duration: 0.22 },
      { melody: N.C5, duration: 0.22 },
      { melody: N.C5, harmony: [N.C4, N.E4, N.G4], duration: 0.72 },
      // Celebratory main march theme
      { melody: N.E5, harmony: [N.C4, N.G4], duration: 0.45 },
      { melody: N.D5, duration: 0.25 },
      { melody: N.C5, harmony: [N.C4, N.E4, N.G4], duration: 0.5 },
      { melody: N.B4, duration: 0.35 },
      { melody: N.C5, harmony: [N.A3, N.E4], duration: 0.4 },
      { melody: N.D5, duration: 0.35 },
      { melody: N.E5, harmony: [N.F3, N.A3, N.C4], duration: 0.5 },
      { melody: N.C5, duration: 0.35 },
      { melody: N.A4, harmony: [N.F3, N.C4], duration: 0.5 },
      { melody: N.D5, harmony: [N.G3, N.B3, N.D4], duration: 0.45 },
      { melody: N.C5, duration: 0.3 },
      { melody: N.B4, duration: 0.35 },
      { melody: N.A4, duration: 0.35 },
      { melody: N.G4, harmony: [N.G3, N.B3, N.D4], duration: 0.6 },
      { melody: N.C5, harmony: [N.C4, N.E4, N.G4], duration: 0.95 },
    ],
  },

  // 3B. Qua Cầu Gió Bay (Dân ca Quan họ Bắc Ninh — Đàn Tranh Rộn Ràng, giọng Sol trưởng G Major)
  "qua-cau-gio-bay": {
    timbre: "dantranh",
    steps: [
      // "Yêu nhau cởi áo ớ ơ cho nhau" (vui tươi, nảy nhịp nhanh)
      { melody: N.G5, harmony: [N.G3, N.D4, N.B4], duration: 0.28 },
      { melody: N.A5, duration: 0.24 },
      { melody: N.G5, duration: 0.24 },
      { melody: N.E5, harmony: [N.E3, N.B3, N.G4], duration: 0.28 },
      { melody: N.D5, duration: 0.24 },
      { melody: N.E5, duration: 0.24 },
      { melody: N.G5, harmony: [N.G3, N.D4], duration: 0.44 },
      { melody: N.A5, harmony: [N.D3, N.A3, N.D4], duration: 0.28 },
      { melody: N.B5, duration: 0.34 },
      { melody: N.A5, duration: 0.24 },
      { melody: N.G5, harmony: [N.G3, N.B3, N.D4], duration: 0.26 },
      { melody: N.E5, duration: 0.24 },
      { melody: N.D5, harmony: [N.D3, N.A3, N.D4], duration: 0.62 },
      // "Về nhà dối cha dối mẹ"
      { melody: N.D5, harmony: [N.G3, N.D4], duration: 0.24 },
      { melody: N.E5, duration: 0.24 },
      { melody: N.G5, harmony: [N.G3, N.B3, N.D4], duration: 0.26 },
      { melody: N.G5, duration: 0.26 },
      { melody: N.A5, harmony: [N.D3, N.A3], duration: 0.34 },
      { melody: N.G5, duration: 0.24 },
      { melody: N.E5, harmony: [N.E3, N.B3], duration: 0.26 },
      { melody: N.D5, duration: 0.46 },
      // "À á a à qua cầu — tình tính tang tang tính tình"
      { melody: N.E5, harmony: [N.C3, N.G3, N.C4], duration: 0.26 },
      { melody: N.G5, duration: 0.26 },
      { melody: N.A5, harmony: [N.D3, N.A3], duration: 0.26 },
      { melody: N.B5, duration: 0.26 },
      { melody: N.D6, harmony: [N.G3, N.D4, N.G4], duration: 0.48 },
      { melody: N.B5, duration: 0.24 },
      { melody: N.A5, duration: 0.24 },
      { melody: N.G5, harmony: [N.E3, N.B3], duration: 0.26 },
      { melody: N.A5, duration: 0.22 },
      { melody: N.G5, duration: 0.22 },
      { melody: N.E5, harmony: [N.C3, N.G3], duration: 0.24 },
      { melody: N.D5, duration: 0.24 },
      { melody: N.E5, duration: 0.24 },
      { melody: N.D5, harmony: [N.D3, N.A3], duration: 0.26 },
      { melody: N.B4, duration: 0.42 },
      // "Rằng qua cầu gió bay"
      { melody: N.D5, harmony: [N.G3, N.D4], duration: 0.28 },
      { melody: N.E5, duration: 0.28 },
      { melody: N.G5, harmony: [N.D3, N.A3, N.D4], duration: 0.32 },
      { melody: N.A5, duration: 0.32 },
      { melody: N.G5, harmony: [N.G3, N.B3, N.D4], duration: 0.85 },
    ],
  },

  // 3C. Se Chỉ Luồn Kim (Dân ca Quan họ Bắc Ninh — Sáo Trúc uyển chuyển, giọng Fa trưởng F Major)
  "se-chi-luon-kim": {
    timbre: "flute",
    steps: [
      // "Ngồi buồn mà xe chỉ ấy mấy luồn kim" (nhịp 2/4 duyên dáng, tiếng Sáo Trúc)
      { melody: N.C5, harmony: [N.F3, N.C4], duration: 0.36 },
      { melody: N.F5, harmony: [N.F3, N.A3, N.C4], duration: 0.46 },
      { melody: N.G5, duration: 0.34 },
      { melody: N.F5, harmony: [N.D3, N.A3], duration: 0.36 },
      { melody: N.D5, duration: 0.32 },
      { melody: N.C5, harmony: [N.C3, N.G3, N.C4], duration: 0.56 },
      { melody: N.A4, harmony: [N.F3, N.C4], duration: 0.32 },
      { melody: N.C5, duration: 0.32 },
      { melody: N.D5, harmony: [N.Bb3, N.F4], duration: 0.42 },
      { melody: N.C5, duration: 0.32 },
      { melody: N.A4, harmony: [N.C3, N.G3], duration: 0.32 },
      { melody: N.G4, duration: 0.32 },
      { melody: N.F4, harmony: [N.F3, N.A3, N.C4], duration: 0.72 },
      // "Tóc em dài ới a em cài chiếc lược đồi mồi"
      { melody: N.F4, harmony: [N.F3, N.C4], duration: 0.34 },
      { melody: N.G4, duration: 0.32 },
      { melody: N.A4, harmony: [N.D3, N.A3], duration: 0.38 },
      { melody: N.C5, duration: 0.38 },
      { melody: N.D5, harmony: [N.Bb3, N.F4], duration: 0.44 },
      { melody: N.F5, harmony: [N.F3, N.C4], duration: 0.52 },
      { melody: N.D5, duration: 0.34 },
      { melody: N.C5, harmony: [N.C3, N.G3], duration: 0.38 },
      { melody: N.A4, duration: 0.36 },
      { melody: N.G4, harmony: [N.C3, N.G3, N.C4], duration: 0.65 },
      // "Ối a xe chỉ luồn kim — xe chỉ luồn kim"
      { melody: N.C5, harmony: [N.F3, N.A3, N.C4], duration: 0.36 },
      { melody: N.D5, duration: 0.34 },
      { melody: N.F5, harmony: [N.Bb3, N.F4], duration: 0.48 },
      { melody: N.G5, duration: 0.44 },
      { melody: N.F5, harmony: [N.F3, N.C4], duration: 0.36 },
      { melody: N.D5, duration: 0.34 },
      { melody: N.C5, harmony: [N.C3, N.G3], duration: 0.42 },
      { melody: N.A4, duration: 0.36 },
      { melody: N.G4, harmony: [N.C3, N.G3], duration: 0.36 },
      { melody: N.F4, harmony: [N.F3, N.A3, N.C4], duration: 0.92 },
    ],
  },

  // 3D. Bèo Dạt Mây Trôi (Dân ca Quan họ Bắc Ninh — Hòa tấu Trữ Tình Sâu Lắng, giọng Rê thứ D Minor)
  "beo-dat-may-troi": {
    timbre: "harp",
    steps: [
      // "Bèo dạt mây trôi — chốn xa xôi" (chậm rãi, da diết, âm vực trầm ấm)
      { melody: N.D5, harmony: [N.D3, N.A3, N.F4], duration: 0.68 },
      { melody: N.C5, duration: 0.46 },
      { melody: N.A4, harmony: [N.F3, N.C4], duration: 0.58 },
      { melody: N.G4, harmony: [N.G3, N.D4], duration: 1.05 },
      { melody: N.F4, harmony: [N.Bb3, N.F4], duration: 0.56 },
      { melody: N.G4, duration: 0.52 },
      { melody: N.A4, harmony: [N.D3, N.A3, N.D4], duration: 1.18 },
      // "Em ơi anh vẫn đợi — bèo dạt"
      { melody: N.A4, harmony: [N.F3, N.C4], duration: 0.52 },
      { melody: N.C5, duration: 0.52 },
      { melody: N.D5, harmony: [N.D3, N.A3, N.F4], duration: 0.68 },
      { melody: N.F5, harmony: [N.Bb3, N.F4], duration: 0.62 },
      { melody: N.D5, duration: 0.52 },
      { melody: N.C5, harmony: [N.C3, N.G3, N.C4], duration: 0.95 },
      { melody: N.A4, harmony: [N.F3, N.C4], duration: 0.62 },
      { melody: N.G4, harmony: [N.G3, N.D4], duration: 1.05 },
      // "Mây í a trôi — chim sa tang tính tình cá lội"
      { melody: N.F4, harmony: [N.Bb3, N.F4], duration: 0.52 },
      { melody: N.G4, duration: 0.48 },
      { melody: N.A4, harmony: [N.A3, N.E4], duration: 0.58 },
      { melody: N.D4, harmony: [N.D3, N.A3, N.D4], duration: 1.1 },
      { melody: N.D4, duration: 0.46 },
      { melody: N.F4, harmony: [N.F3, N.C4], duration: 0.48 },
      { melody: N.G4, duration: 0.52 },
      { melody: N.A4, harmony: [N.D3, N.A3], duration: 0.54 },
      { melody: N.C5, harmony: [N.C3, N.G3], duration: 0.58 },
      { melody: N.A4, duration: 0.48 },
      { melody: N.G4, duration: 0.48 },
      { melody: N.F4, harmony: [N.Bb3, N.F4], duration: 0.92 },
      // "Ngậm một tin trông, hai tin đợi, ba bốn tin chờ — sao chẳng thấy đâu"
      { melody: N.G4, harmony: [N.G3, N.D4], duration: 0.48 },
      { melody: N.A4, duration: 0.48 },
      { melody: N.C5, harmony: [N.C3, N.G3, N.C4], duration: 0.78 },
      { melody: N.A4, duration: 0.48 },
      { melody: N.G4, harmony: [N.G3, N.D4], duration: 0.48 },
      { melody: N.F4, harmony: [N.F3, N.C4], duration: 0.78 },
      { melody: N.D4, harmony: [N.D3, N.A3], duration: 0.48 },
      { melody: N.F4, duration: 0.48 },
      { melody: N.G4, harmony: [N.G3, N.D4], duration: 0.52 },
      { melody: N.F4, duration: 0.52 },
      { melody: N.D4, harmony: [N.D3, N.A3, N.D4], duration: 1.35 },
    ],
  },

  // 3E. Spring - The Four Seasons, RV 269 Allegro (Antonio Vivaldi - Public Domain)
  "vivaldi-spring": {
    timbre: "strings",
    steps: [
      // Phrase 1: Iconic E-major Spring theme
      { melody: N.E5, harmony: [N.E3, N.B3, N.E4], duration: 0.34 },
      { melody: N.Gs5, harmony: [N.E3, N.Gs3, N.B3], duration: 0.34 },
      { melody: N.Gs5, duration: 0.34 },
      { melody: N.Gs5, duration: 0.34 },
      { melody: N.Fs5, duration: 0.2 },
      { melody: N.E5, duration: 0.2 },
      { melody: N.B5, harmony: [N.E3, N.B3, N.Gs4], duration: 0.85 },
      { melody: N.B5, duration: 0.2 },
      { melody: N.A5, duration: 0.2 },
      { melody: N.Gs5, harmony: [N.E3, N.Gs3, N.B3], duration: 0.34 },
      { melody: N.Gs5, duration: 0.34 },
      { melody: N.Gs5, duration: 0.34 },
      { melody: N.Fs5, duration: 0.2 },
      { melody: N.E5, duration: 0.2 },
      { melody: N.B5, harmony: [N.E3, N.B3, N.Gs4], duration: 0.85 },
      { melody: N.B5, duration: 0.2 },
      { melody: N.A5, duration: 0.2 },
      { melody: N.Gs5, harmony: [N.E3, N.B3], duration: 0.34 },
      { melody: N.A5, harmony: [N.A3, N.Cs4, N.E4], duration: 0.22 },
      { melody: N.B5, duration: 0.22 },
      { melody: N.A5, duration: 0.34 },
      { melody: N.Gs5, harmony: [N.E3, N.B3], duration: 0.34 },
      { melody: N.Fs5, harmony: [N.B3, N.Ds4, N.Fs4], duration: 0.65 },
      // Phrase 2: Joyful baroque spring dance
      { melody: N.E5, harmony: [N.E3, N.B3, N.E4], duration: 0.32 },
      { melody: N.B5, harmony: [N.E3, N.Gs3, N.B3], duration: 0.34 },
      { melody: N.A5, harmony: [N.A3, N.Cs4, N.E4], duration: 0.26 },
      { melody: N.Gs5, duration: 0.26 },
      { melody: N.A5, duration: 0.26 },
      { melody: N.B5, harmony: [N.E3, N.B3], duration: 0.26 },
      { melody: N.Cs6, harmony: [N.A3, N.E4], duration: 0.36 },
      { melody: N.B5, harmony: [N.E3, N.B3], duration: 0.55 },
      { melody: N.E5, duration: 0.3 },
      { melody: N.B5, harmony: [N.E3, N.Gs3, N.B3], duration: 0.34 },
      { melody: N.A5, harmony: [N.A3, N.Cs4, N.E4], duration: 0.26 },
      { melody: N.Gs5, duration: 0.26 },
      { melody: N.A5, duration: 0.26 },
      { melody: N.B5, harmony: [N.E3, N.B3], duration: 0.26 },
      { melody: N.Cs6, harmony: [N.A3, N.E4], duration: 0.38 },
      { melody: N.B5, harmony: [N.E3, N.B3], duration: 0.45 },
      { melody: N.A5, harmony: [N.A3, N.E4], duration: 0.32 },
      { melody: N.Gs5, harmony: [N.E3, N.B3], duration: 0.32 },
      { melody: N.Fs5, harmony: [N.B3, N.Ds4, N.Fs4], duration: 0.42 },
      { melody: N.E5, harmony: [N.E3, N.Gs3, N.B3, N.E4], duration: 0.95 },
    ],
  },

  // 4. Clair de Lune Nocturne (Claude Debussy - Public Domain)
  "clair-de-lune": {
    timbre: "harp",
    steps: [
      { melody: N.F5, harmony: [N.Db4, N.Ab4], duration: 0.95 },
      { melody: N.Eb5, harmony: [N.Db4, N.Ab4], duration: 0.75 },
      { melody: N.Db5, harmony: [N.Bb3, N.F4], duration: 0.85 },
      { melody: N.Eb5, duration: 0.65 },
      { melody: N.Db5, harmony: [N.Ab3, N.Eb4], duration: 0.85 },
      { melody: N.Bb4, harmony: [N.Fs3, N.Db4], duration: 0.85 },
      { melody: N.Db5, harmony: [N.Ab3, N.Eb4], duration: 0.8 },
      { melody: N.Ab4, harmony: [N.Db4, N.F4], duration: 1.15 },
    ],
  },

  // 5. Autumn Waltz (Royalty-Free Studio Acoustic 3/4)
  "autumn-waltz": {
    timbre: "piano",
    steps: [
      { melody: N.E5, harmony: [N.C4, N.G4], duration: 0.55 },
      { melody: N.G5, harmony: [N.E4], duration: 0.55 },
      { melody: N.E5, harmony: [N.G4], duration: 0.55 },
      { melody: N.D5, harmony: [N.A3, N.E4], duration: 0.55 },
      { melody: N.C5, harmony: [N.E4], duration: 0.55 },
      { melody: N.A4, harmony: [N.C4], duration: 0.55 },
      { melody: N.C5, harmony: [N.F3, N.C4], duration: 0.55 },
      { melody: N.D5, harmony: [N.A3], duration: 0.55 },
      { melody: N.E5, harmony: [N.C4], duration: 0.55 },
      { melody: N.D5, harmony: [N.G3, N.B3, N.D4], duration: 1.1 },
    ],
  },

  // 6. Eternal Vow (Royalty-Free Pentatonic Asian Ballad)
  "eternal-vow": {
    timbre: "harp",
    steps: [
      { melody: N.C5, harmony: [N.C4, N.G4], duration: 0.75 },
      { melody: N.D5, duration: 0.55 },
      { melody: N.E5, harmony: [N.A3, N.E4], duration: 0.85 },
      { melody: N.G5, harmony: [N.G3, N.D4], duration: 0.75 },
      { melody: N.A5, harmony: [N.F3, N.C4], duration: 0.9 },
      { melody: N.G5, harmony: [N.C4, N.E4], duration: 0.75 },
      { melody: N.E5, harmony: [N.A3, N.E4], duration: 0.75 },
      { melody: N.D5, harmony: [N.G3, N.D4], duration: 0.8 },
      { melody: N.C5, harmony: [N.C4, N.G4], duration: 1.0 },
    ],
  },

  // 7. River Flows Soft Ballad (Royalty-Free Piano)
  "river-flows": {
    timbre: "piano",
    steps: [
      { melody: N.A5, harmony: [N.Fs3, N.Cs4, N.Fs4], duration: 0.45 },
      { melody: N.Gs5, duration: 0.45 },
      { melody: N.A5, duration: 0.45 },
      { melody: N.Gs5, duration: 0.45 },
      { melody: N.A5, harmony: [N.D3, N.A3, N.D4], duration: 0.45 },
      { melody: N.E5, duration: 0.45 },
      { melody: N.A5, harmony: [N.A3, N.E4], duration: 0.45 },
      { melody: N.D5, harmony: [N.D3, N.A3], duration: 0.75 },
      { melody: N.Cs5, harmony: [N.A3, N.E4], duration: 0.45 },
      { melody: N.E5, duration: 0.45 },
      { melody: N.A5, harmony: [N.E3, N.B3, N.E4], duration: 0.55 },
      { melody: N.Gs5, duration: 0.8 },
    ],
  },

  // 8. Garden Serenade (Royalty-Free Harp & Music Box)
  "garden-serenade": {
    timbre: "musicbox",
    steps: [
      { melody: N.G4, harmony: [N.G3, N.D4], duration: 0.55 },
      { melody: N.B4, duration: 0.5 },
      { melody: N.D5, harmony: [N.G3, N.B3], duration: 0.6 },
      { melody: N.Fs5, harmony: [N.D3, N.A3], duration: 0.65 },
      { melody: N.G5, harmony: [N.E3, N.B3], duration: 0.8 },
      { melody: N.E5, harmony: [N.C4, N.G4], duration: 0.65 },
      { melody: N.D5, harmony: [N.G3, N.D4], duration: 0.7 },
      { melody: N.B4, harmony: [N.D3, N.A3], duration: 0.9 },
    ],
  },

  // 9. Happy Birthday to You (Public Domain - Warm Celebratory Piano & Music Box)
  "happy-birthday": {
    timbre: "piano",
    steps: [
      { melody: N.G4, duration: 0.35 },
      { melody: N.G4, duration: 0.25 },
      { melody: N.A4, harmony: [N.C4, N.E4, N.G4], duration: 0.55 },
      { melody: N.G4, duration: 0.55 },
      { melody: N.C5, harmony: [N.C4, N.E4], duration: 0.55 },
      { melody: N.B4, harmony: [N.G3, N.B3, N.D4], duration: 1.0 },
      { melody: N.G4, duration: 0.35 },
      { melody: N.G4, duration: 0.25 },
      { melody: N.A4, harmony: [N.G3, N.B3, N.D4], duration: 0.55 },
      { melody: N.G4, duration: 0.55 },
      { melody: N.D5, harmony: [N.G3, N.D4], duration: 0.55 },
      { melody: N.C5, harmony: [N.C4, N.E4, N.G4], duration: 1.0 },
      { melody: N.G4, duration: 0.35 },
      { melody: N.G4, duration: 0.25 },
      { melody: N.G5, harmony: [N.C4, N.E4, N.G4], duration: 0.55 },
      { melody: N.E5, duration: 0.55 },
      { melody: N.C5, harmony: [N.F3, N.A3, N.C4], duration: 0.55 },
      { melody: N.B4, duration: 0.55 },
      { melody: N.A4, harmony: [N.F3, N.A3], duration: 0.85 },
      { melody: N.F5, duration: 0.35 },
      { melody: N.F5, duration: 0.25 },
      { melody: N.E5, harmony: [N.C4, N.E4, N.G4], duration: 0.55 },
      { melody: N.C5, duration: 0.55 },
      { melody: N.D5, harmony: [N.G3, N.B3, N.D4], duration: 0.55 },
      { melody: N.C5, harmony: [N.C4, N.E4, N.G4], duration: 1.1 },
    ],
  },

  // Happy New Year — Warm Concert Piano Fallback (A Major) for New Year 2027 Homepage
  "ny-happy-new-year": {
    timbre: "piano",
    steps: [
      // Gentle arpeggiated intro
      { melody: N.E5, harmony: [N.A3, N.Cs4, N.E4], duration: 0.48 },
      { melody: N.Cs5, duration: 0.48 },
      { melody: N.A4, duration: 0.48 },
      { melody: N.E5, harmony: [N.A3, N.Cs4, N.E4], duration: 0.48 },
      { melody: N.Cs5, duration: 0.48 },
      { melody: N.A4, duration: 0.48 },
      // "Happy New Year, Happy New Year"
      { melody: N.A4, harmony: [N.A3, N.Cs4, N.E4], duration: 0.42 },
      { melody: N.Cs5, duration: 0.42 },
      { melody: N.E5, duration: 0.46 },
      { melody: N.A5, harmony: [N.A3, N.E4, N.A4], duration: 0.96 },
      { melody: N.Gs5, harmony: [N.E3, N.B3, N.E4], duration: 0.44 },
      { melody: N.Fs5, duration: 0.44 },
      { melody: N.E5, duration: 0.46 },
      { melody: N.D5, harmony: [N.D3, N.A3, N.D4], duration: 0.96 },
      // "May we all have a vision now and then"
      { melody: N.D5, harmony: [N.D3, N.A3, N.Fs4], duration: 0.42 },
      { melody: N.E5, duration: 0.42 },
      { melody: N.Fs5, duration: 0.46 },
      { melody: N.E5, harmony: [N.A3, N.Cs4, N.E4], duration: 0.68 },
      { melody: N.Cs5, duration: 0.46 },
      { melody: N.B4, harmony: [N.E3, N.B3, N.Gs4], duration: 0.46 },
      { melody: N.Cs5, duration: 0.46 },
      { melody: N.D5, harmony: [N.B3, N.D4, N.Fs4], duration: 0.56 },
      { melody: N.Cs5, harmony: [N.E3, N.B3, N.E4], duration: 0.56 },
      { melody: N.B4, duration: 0.92 },
      // Resolution phrase
      { melody: N.A4, harmony: [N.A3, N.Cs4, N.E4], duration: 0.44 },
      { melody: N.Cs5, duration: 0.44 },
      { melody: N.E5, duration: 0.48 },
      { melody: N.Fs5, harmony: [N.D3, N.A3, N.D4], duration: 0.72 },
      { melody: N.E5, harmony: [N.E3, N.B3, N.Gs4], duration: 0.62 },
      { melody: N.Cs5, harmony: [N.A3, N.Cs4, N.E4], duration: 0.52 },
      { melody: N.A4, harmony: [N.A3, N.Cs4, N.E4], duration: 1.25 },
    ],
  },
};

export interface MusicClipRange {
  startSeconds?: number;
  endSeconds?: number;
}

type PlaybackListener = (playing: boolean, trackId: string) => void;

class RomanticMusicPlayer {
  private ctx: AudioContext | null = null;
  private masterInput: GainNode | null = null;
  private timerId: number | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private ytPlayer: YTPlayerInstance | null = null;
  private ytReady = false;
  private ytApiLoading = false;
  private ytLoadedVideoId: string | null = null;
  private ytLoadedStartSec = 0;
  private ytActive = false;
  private ytPendingAction: {
    videoId: string;
    play: boolean;
    token: number;
    startSeconds: number;
  } | null = null;
  private ytWatchdogTimer: number | null = null;
  private clipWatcherTimer: number | null = null;
  private clipStartSec = 0;
  private clipEndSec: number | null = null;
  private isPlaying = false;
  private noteIndex = 0;
  private currentTrackId = "canon-ivory";
  private currentPlaybackSignature = "";
  private sessionToken = 0;
  private listeners = new Set<PlaybackListener>();
  private pendingAutoPlay: {
    trackId: string;
    customAudioUrl?: string;
    youtubeVideoId?: string;
    clip?: MusicClipRange;
  } | null = null;
  private gestureListenersBound = false;
  private visibilityBound = false;

  private readonly handleFirstGesture = () => {
    const pending = this.pendingAutoPlay;
    this.clearPendingAutoPlay();
    if (!pending) return;
    this.unlockAudioContext();
    this.start(
      pending.trackId,
      pending.customAudioUrl,
      pending.youtubeVideoId,
      pending.clip,
    );
  };

  private readonly handleVisibilityChange = () => {
    if (document.visibilityState === "visible" && this.isPlaying) {
      if (this.ctx && this.ctx.state === "suspended") {
        void this.ctx.resume().catch(() => {
          this.isPlaying = false;
          this.notifyListeners();
        });
      }
      if (this.audioEl && this.audioEl.paused) {
        void this.audioEl.play().catch(() => {
          this.isPlaying = false;
          this.notifyListeners();
        });
      }
      if (this.ytActive && this.ytPlayer && this.ytReady) {
        try {
          if (this.ytPlayer.getPlayerState() !== 1) {
            this.ytPlayer.playVideo();
          }
        } catch {
          this.isPlaying = false;
          this.notifyListeners();
        }
      }
    }
  };

  /**
   * Ensures a persistent iOS-Safari & YouTube-API-compliant host (200x200px, opacity: 0.001,
   * pointer-events: none). NEVER uses display:none or 0x0 (which iOS Safari & YouTube reject!).
   */
  private ensureYouTubeHost(): HTMLElement | null {
    if (typeof document === "undefined") return null;
    const hostId = "thiep2t-yt-official-host";
    let host = document.getElementById(hostId);
    if (!host) {
      host = document.createElement("div");
      host.id = hostId;
      host.setAttribute("aria-hidden", "true");
      host.style.position = "fixed";
      host.style.bottom = "0px";
      host.style.left = "0px";
      host.style.width = "200px";
      host.style.height = "200px";
      host.style.opacity = "0.001";
      host.style.pointerEvents = "none";
      host.style.overflow = "hidden";
      host.style.zIndex = "-1";
      const inner = document.createElement("div");
      inner.id = "thiep2t-yt-official-player";
      host.appendChild(inner);
      document.body.appendChild(host);
    }
    return document.getElementById("thiep2t-yt-official-player");
  }

  private clearYouTubeWatchdog() {
    if (this.ytWatchdogTimer !== null) {
      window.clearTimeout(this.ytWatchdogTimer);
      this.ytWatchdogTimer = null;
    }
  }

  private fallbackFromYouTubeError(failedVideoId?: string | null) {
    const failedTrack = this.currentTrackId;
    this.ytActive = false;
    this.ytLoadedVideoId = null;
    this.ytLoadedStartSec = 0;
    if (failedTrack === "ny-happy-new-year") {
      // Primary ABBA Official Video (3Uo0JAUWijM) -> try Official Lyric Video (6eLnnZnXcX8) once -> then built-in Happy New Year piano
      if (failedVideoId === "3Uo0JAUWijM") {
        this.startInternal("ny-happy-new-year", undefined, false, "6eLnnZnXcX8");
        return;
      }
      const token = ++this.sessionToken;
      this.startSynthLoop("ny-happy-new-year", token, false);
      return;
    }
    this.startInternal("madly-deeply", undefined, false);
  }

  /**
   * If YouTube fails to enter PLAYING state (e.g., restricted VEVO embed, AdBlock filter,
   * or network drop), gracefully retries once during buffering/init before falling back
   * so slow mobile connections never cut off the user's chosen song prematurely.
   */
  private armYouTubeWatchdog(token: number, attempt = 1) {
    this.clearYouTubeWatchdog();
    const delayMs = 6500;
    this.ytWatchdogTimer = window.setTimeout(() => {
      this.ytWatchdogTimer = null;
      if (token !== this.sessionToken || !this.ytActive || !this.isPlaying)
        return;
      let state: number | undefined;
      try {
        state = this.ytPlayer?.getPlayerState?.();
        if (state === 1) return; // Already PLAYING!
      } catch {
        // Check grace retry below
      }
      // If YouTube iframe API is still initializing or video is actively buffering/cued on first check,
      // nudge playVideo() and grant a second grace window instead of replacing the user's song!
      if (
        attempt === 1 &&
        (!this.ytReady ||
          state === 3 ||
          state === -1 ||
          state === 5 ||
          state === undefined)
      ) {
        if (this.ytReady && this.ytPlayer) {
          try {
            this.ytPlayer.unMute?.();
            this.ytPlayer.setVolume?.(86);
            this.ytPlayer.playVideo?.();
          } catch {
            // Ignore retry nudge error
          }
        }
        this.armYouTubeWatchdog(token, 2);
        return;
      }
      const failedVid = this.ytLoadedVideoId;
      try {
        this.ytPlayer?.mute?.();
        this.ytPlayer?.pauseVideo?.();
        this.ytPlayer?.stopVideo?.();
      } catch {
        // Ignore cleanup
      }
      this.fallbackFromYouTubeError(failedVid);
    }, delayMs);
  }

  private loadYouTubeIframeApi(onReady: () => void) {
    if (typeof window === "undefined" || typeof document === "undefined")
      return;
    if (window.YT && typeof window.YT.Player === "function") {
      onReady();
      return;
    }

    const prevCb = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      try {
        prevCb?.();
      } catch {
        // Ignore chained callback error
      }
      onReady();
    };

    if (
      !this.ytApiLoading &&
      !document.getElementById("thiep2t-yt-iframe-api")
    ) {
      this.ytApiLoading = true;
      const script = document.createElement("script");
      script.id = "thiep2t-yt-iframe-api";
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => {
        this.ytApiLoading = false;
        this.ytPendingAction = null;
        script.remove();
        if (this.ytActive && this.isPlaying) {
          this.fallbackFromYouTubeError(null);
        }
      };
      document.head.appendChild(script);
    }
  }

  private clearClipWatcher() {
    if (this.clipWatcherTimer !== null) {
      window.clearInterval(this.clipWatcherTimer);
      this.clipWatcherTimer = null;
    }
  }

  private normalizeClipRange(clip?: MusicClipRange): {
    start: number;
    end: number | null;
  } {
    const rawStart = Number(clip?.startSeconds);
    const start =
      Number.isFinite(rawStart) && rawStart > 0
        ? Math.min(1800, Math.floor(rawStart))
        : 0;
    const rawEnd = Number(clip?.endSeconds);
    const end =
      Number.isFinite(rawEnd) && rawEnd >= start + 5
        ? Math.min(1800, Math.floor(rawEnd))
        : null;
    return { start, end };
  }

  /** Loops cleanly back to `clipStartSec` whenever playback passes `clipEndSec`. */
  private armClipLoopWatcher(token: number) {
    this.clearClipWatcher();
    if (this.clipEndSec === null) return;
    const endTarget = this.clipEndSec;
    const startTarget = this.clipStartSec;
    this.clipWatcherTimer = window.setInterval(() => {
      if (token !== this.sessionToken || !this.isPlaying) {
        this.clearClipWatcher();
        return;
      }
      if (this.ytActive && this.ytPlayer && this.ytReady) {
        try {
          if (this.ytPlayer.getPlayerState() === 1) {
            const cur = this.ytPlayer.getCurrentTime();
            if (Number.isFinite(cur) && cur >= endTarget) {
              this.ytPlayer.seekTo(startTarget, true);
              this.ytPlayer.playVideo();
            }
          }
        } catch {
          // Ignore transient YT state read errors
        }
      } else if (this.audioEl && !this.audioEl.paused) {
        if (this.audioEl.currentTime >= endTarget) {
          try {
            this.audioEl.currentTime = startTarget;
          } catch {
            // Ignore seek errors
          }
        }
      }
    }, 420);
  }

  private createOrUpdateYouTubePlayer(
    videoId: string,
    shouldPlay: boolean,
    token: number,
    startSeconds = 0,
  ) {
    if (typeof window === "undefined") return;

    // Fast synchronous path inside user click/tap gesture (critical for iOS Safari!)
    if (this.ytPlayer && this.ytReady) {
      try {
        const iframe = this.ytPlayer.getIframe?.();
        if (iframe) {
          iframe.setAttribute(
            "allow",
            "autoplay; encrypted-media; picture-in-picture",
          );
        }
        if (shouldPlay) {
          this.ytPlayer.unMute?.();
          this.ytPlayer.setVolume?.(86);
          this.armYouTubeWatchdog(token);
        }
        const playerState = this.ytPlayer.getPlayerState?.();
        const needsReload =
          this.ytLoadedVideoId !== videoId ||
          this.ytLoadedStartSec !== startSeconds ||
          (shouldPlay &&
            playerState !== 1 &&
            playerState !== 2 &&
            playerState !== 3);
        if (needsReload) {
          this.ytLoadedVideoId = videoId;
          this.ytLoadedStartSec = startSeconds;
          if (shouldPlay) {
            this.ytPlayer.loadVideoById({ videoId, startSeconds });
            this.ytPlayer.playVideo();
          } else {
            this.ytPlayer.cueVideoById({ videoId, startSeconds });
          }
        } else if (shouldPlay) {
          this.ytPlayer.seekTo(startSeconds, true);
          this.ytPlayer.playVideo();
        }
        return;
      } catch {
        // Reset broken/detached player state before re-initializing to prevent infinite sync recursion
        try {
          this.ytPlayer?.destroy?.();
        } catch {
          // Ignore destroy error
        }
        this.ytPlayer = null;
        this.ytReady = false;
        this.ytLoadedVideoId = null;
        this.ytLoadedStartSec = 0;
      }
    }

    this.ytPendingAction = { videoId, play: shouldPlay, token, startSeconds };
    if (shouldPlay) {
      this.armYouTubeWatchdog(token);
    }

    this.loadYouTubeIframeApi(() => {
      if (!window.YT || typeof window.YT.Player !== "function") return;
      if (this.ytPlayer) {
        if (this.ytReady && this.ytPendingAction) {
          const pending = this.ytPendingAction;
          this.ytPendingAction = null;
          if (
            pending.token === this.sessionToken &&
            (!pending.play || (this.ytActive && this.isPlaying))
          ) {
            this.createOrUpdateYouTubePlayer(
              pending.videoId,
              pending.play,
              pending.token,
              pending.startSeconds,
            );
          }
        }
        return;
      }

      // If stop() already cancelled the pending request while API script was loading, do not spin up an orphaned iframe
      if (!this.ytPendingAction) return;

      const mountEl = this.ensureYouTubeHost();
      if (!mountEl) return;

      const initialVideoId = this.ytPendingAction.videoId || videoId;
      const initialStart =
        this.ytPendingAction.startSeconds || startSeconds || 0;
      const initialAutoPlay = this.ytPendingAction.play ? 1 : 0;
      this.ytLoadedVideoId = initialVideoId;
      this.ytLoadedStartSec = initialStart;

      this.ytPlayer = new window.YT.Player(mountEl, {
        width: "200",
        height: "200",
        host: "https://www.youtube.com",
        videoId: initialVideoId,
        playerVars: {
          autoplay: initialAutoPlay,
          start: Math.floor(initialStart),
          controls: 0,
          disablekb: 1,
          fs: 0,
          loop: 1,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          iv_load_policy: 3,
          enablejsapi: 1,
        },
        events: {
          onReady: (ev) => {
            this.ytReady = true;
            try {
              const iframe = ev.target.getIframe?.();
              if (iframe) {
                iframe.setAttribute(
                  "allow",
                  "autoplay; encrypted-media; picture-in-picture",
                );
              }
            } catch {
              // Ignore iframe attr error
            }
            const pending = this.ytPendingAction;
            this.ytPendingAction = null;
            if (!pending) {
              try {
                ev.target.mute?.();
                ev.target.pauseVideo?.();
                ev.target.stopVideo?.();
              } catch {
                // Ignore cleanup error
              }
              return;
            }
            if (
              pending.play &&
              (pending.token !== this.sessionToken ||
                !this.ytActive ||
                !this.isPlaying)
            ) {
              try {
                ev.target.mute?.();
                ev.target.pauseVideo?.();
                ev.target.stopVideo?.();
              } catch {
                // Ignore stale play cancellation error
              }
              return;
            }
            try {
              if (pending.play) {
                ev.target.unMute?.();
                ev.target.setVolume?.(86);
              }
              if (
                pending.videoId !== this.ytLoadedVideoId ||
                pending.startSeconds !== this.ytLoadedStartSec
              ) {
                this.ytLoadedVideoId = pending.videoId;
                this.ytLoadedStartSec = pending.startSeconds;
                if (pending.play) {
                  ev.target.loadVideoById({
                    videoId: pending.videoId,
                    startSeconds: pending.startSeconds,
                  });
                  ev.target.playVideo();
                } else {
                  ev.target.cueVideoById({
                    videoId: pending.videoId,
                    startSeconds: pending.startSeconds,
                  });
                }
              } else if (pending.play) {
                if (pending.startSeconds > 0) {
                  ev.target.seekTo(pending.startSeconds, true);
                }
                ev.target.playVideo();
              }
            } catch {
              // Ignore YT init playback error
            }
          },
          onStateChange: (ev) => {
            // Hard safety guard: if playback was stopped (e.g. exited template preview),
            // immediately silence any rogue YouTube buffering/playing state transition!
            if (!this.ytActive || !this.isPlaying) {
              if (ev.data === 1 || ev.data === 3) {
                try {
                  ev.target.mute?.();
                  ev.target.pauseVideo?.();
                  ev.target.stopVideo?.();
                } catch {
                  // Ignore force-stop error
                }
              }
              return;
            }
            if (ev.data === 1) {
              // PLAYING
              this.clearYouTubeWatchdog();
              this.clearPendingAutoPlay();
              if (!this.isPlaying) {
                this.isPlaying = true;
                this.notifyListeners();
              }
            } else if (ev.data === 0) {
              // ENDED -> seamless loop back to favorite clip start!
              try {
                ev.target.seekTo(this.clipStartSec, true);
                ev.target.playVideo();
              } catch {
                // Ignore loop error
              }
            } else if (ev.data === 2) {
              // PAUSED
              if (this.isPlaying) {
                this.isPlaying = false;
                this.notifyListeners();
              }
            }
          },
          onError: () => {
            // If YouTube owner restricted embedding or video is unavailable, fall back cleanly
            this.clearYouTubeWatchdog();
            if (!this.ytActive) return;
            const failedVid = this.ytLoadedVideoId;
            this.fallbackFromYouTubeError(failedVid);
          },
        },
      });
    });
  }

  private resolveYoutubeVideoId(
    trackId: string,
    explicitYoutubeId?: string,
  ): string | null {
    if (OFFICIAL_YOUTUBE_ID_BY_TRACK_ID[trackId]) {
      return OFFICIAL_YOUTUBE_ID_BY_TRACK_ID[trackId];
    }
    const normalized = normalizeOfficialYoutubeVideoId(explicitYoutubeId);
    if (normalized) return normalized;
    return null;
  }

  /**
   * Pre-warms the official YouTube IFrame Player BEFORE the guest clicks "Chạm để mở thiệp",
   * so playerRef.playVideo() runs synchronously inside the tap gesture on iOS Safari & Chrome!
   */
  public prepare(
    trackId = "yt-em-dong-y-i-do",
    _customAudioUrl?: string,
    youtubeVideoId?: string,
    clip?: MusicClipRange,
  ) {
    if (this.isPlaying) return;
    const ytId = this.resolveYoutubeVideoId(trackId, youtubeVideoId);
    if (ytId) {
      const { start } = this.normalizeClipRange(clip);
      this.createOrUpdateYouTubePlayer(ytId, false, this.sessionToken, start);
    }
  }

  /**
   * Updates clip start/end loop points live while a track is already playing.
   */
  public updateClipRange(clip?: MusicClipRange) {
    const { start, end } = this.normalizeClipRange(clip);
    this.clipStartSec = start;
    this.clipEndSec = end;
    if (!this.isPlaying) return;

    const token = this.sessionToken;
    if (this.audioEl) {
      const audio = this.audioEl;
      audio.loop = start <= 0 && end === null;
      if (start > 0 || end !== null) {
        audio.onended = () => {
          if (token !== this.sessionToken || !this.isPlaying) return;
          try {
            audio.currentTime = this.clipStartSec;
            void audio.play().catch(() => {});
          } catch {
            // Ignore loop replay error
          }
        };
      } else {
        audio.onended = null;
      }
      try {
        if (
          audio.currentTime < start ||
          (end !== null && audio.currentTime >= end)
        ) {
          audio.currentTime = start;
        }
      } catch {
        // Ignore seek errors
      }
    } else if (this.ytActive && this.ytPlayer && this.ytReady) {
      try {
        const cur = this.ytPlayer.getCurrentTime?.();
        if (
          typeof cur === "number" &&
          Number.isFinite(cur) &&
          (cur < start || (end !== null && cur >= end))
        ) {
          this.ytPlayer.seekTo(start, true);
        }
      } catch {
        // Ignore YT seek error
      }
    }

    if (end !== null) {
      this.armClipLoopWatcher(token);
    } else {
      this.clearClipWatcher();
    }
  }

  private bindVisibilityListener() {
    if (typeof document === "undefined" || this.visibilityBound) return;
    document.addEventListener("visibilitychange", this.handleVisibilityChange);
    this.visibilityBound = true;
  }

  private armPendingAutoPlay(
    trackId: string,
    customAudioUrl?: string,
    youtubeVideoId?: string,
    clip?: MusicClipRange,
  ) {
    if (typeof window === "undefined") return;
    this.pendingAutoPlay = { trackId, customAudioUrl, youtubeVideoId, clip };
    if (this.gestureListenersBound) return;
    window.addEventListener("pointerdown", this.handleFirstGesture, {
      capture: true,
      passive: true,
    });
    window.addEventListener("touchstart", this.handleFirstGesture, {
      capture: true,
      passive: true,
    });
    window.addEventListener("click", this.handleFirstGesture, {
      capture: true,
      passive: true,
    });
    window.addEventListener("keydown", this.handleFirstGesture, {
      capture: true,
      passive: true,
    });
    this.gestureListenersBound = true;
  }

  private clearPendingAutoPlay() {
    this.pendingAutoPlay = null;
    if (typeof window === "undefined" || !this.gestureListenersBound) return;
    window.removeEventListener("pointerdown", this.handleFirstGesture, {
      capture: true,
    });
    window.removeEventListener("touchstart", this.handleFirstGesture, {
      capture: true,
    });
    window.removeEventListener("click", this.handleFirstGesture, {
      capture: true,
    });
    window.removeEventListener("keydown", this.handleFirstGesture, {
      capture: true,
    });
    this.gestureListenersBound = false;
  }

  /**
   * Synchronously creates/resumes AudioContext and plays a 1-sample silent buffer.
   * Required on iOS Safari & Chrome Mobile to unlock Web Audio inside a user gesture.
   */
  public unlockAudioContext() {
    try {
      const navWithSession = navigator as Navigator & {
        audioSession?: { type: string };
      };
      if (
        navWithSession.audioSession &&
        navWithSession.audioSession.type !== "playback"
      ) {
        navWithSession.audioSession.type = "playback";
      }
    } catch {
      // Ignore if AudioSession API is unsupported
    }
    const graph = this.ensureAudioGraph();
    if (!graph) return;
    try {
      if (graph.ctx.state === "suspended") {
        void graph.ctx.resume().catch(() => {});
      }
      const silentBuffer = graph.ctx.createBuffer(1, 1, 22050);
      const source = graph.ctx.createBufferSource();
      source.buffer = silentBuffer;
      source.connect(graph.ctx.destination);
      source.start(0);
    } catch {
      // Ignore unlock errors on restricted devices
    }
  }

  private notifyListeners() {
    for (const listener of this.listeners) {
      try {
        listener(this.isPlaying, this.currentTrackId);
      } catch {
        // Ignore subscriber errors
      }
    }
  }

  public subscribe(listener: PlaybackListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private ensureAudioGraph(): { ctx: AudioContext; input: GainNode } | null {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx || this.ctx.state === "closed") {
      const ctx = new AudioCtx();
      const input = ctx.createGain();
      input.gain.value = 0.85;

      // Warm low-pass filter to remove harsh digital overtones
      const warmth = ctx.createBiquadFilter();
      warmth.type = "lowpass";
      warmth.frequency.value = 2800;
      warmth.Q.value = 0.7;

      // Subtle concert-hall echo/reverb feedback loop
      const delay = ctx.createDelay(0.5);
      delay.delayTime.value = 0.24;
      const delayFilter = ctx.createBiquadFilter();
      delayFilter.type = "lowpass";
      delayFilter.frequency.value = 1500;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.28;
      const wetGain = ctx.createGain();
      wetGain.gain.value = 0.26;

      // Dynamics compressor + clearly audible master volume
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.ratio.value = 3;

      const master = ctx.createGain();
      master.gain.value = 0.42;

      input.connect(warmth);
      warmth.connect(compressor);

      warmth.connect(delay);
      delay.connect(delayFilter);
      delayFilter.connect(feedback);
      feedback.connect(delay);
      delayFilter.connect(wetGain);
      wetGain.connect(compressor);

      compressor.connect(master);
      master.connect(ctx.destination);

      this.ctx = ctx;
      this.masterInput = input;
    }

    if (!this.masterInput) return null;
    return { ctx: this.ctx, input: this.masterInput };
  }

  private playVoice(
    ctx: AudioContext,
    destination: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    timbre: TrackArrangement["timbre"],
    isAccompaniment: boolean,
  ) {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g1 = ctx.createGain();
    const g2 = ctx.createGain();

    if (timbre === "piano") {
      osc1.type = "triangle";
      osc2.type = "sine";
      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.frequency.setValueAtTime(freq * 2, startTime);
    } else if (timbre === "harp") {
      osc1.type = "sine";
      osc2.type = "triangle";
      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.frequency.setValueAtTime(freq * 2, startTime);
    } else if (timbre === "dantranh") {
      // Vietnamese Đàn Tranh (silk-string zither): crisp plucked fundamental + bright octave shimmer
      osc1.type = "triangle";
      osc2.type = "sine";
      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.frequency.setValueAtTime(freq * 2, startTime);
    } else if (timbre === "flute") {
      // Vietnamese Sáo Trúc (bamboo flute): airy pure sine fundamental + gentle breathy octave
      osc1.type = "sine";
      osc2.type = "triangle";
      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.frequency.setValueAtTime(freq * 2, startTime);
      if (!isAccompaniment) {
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.setValueAtTime(5.2, startTime);
        lfoGain.gain.setValueAtTime(freq * 0.006, startTime);
        lfo.connect(lfoGain);
        lfoGain.connect(osc1.frequency);
        lfo.start(startTime);
        lfo.stop(startTime + duration * 1.45);
      }
    } else if (timbre === "musicbox") {
      osc1.type = "sine";
      osc2.type = "sine";
      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.frequency.setValueAtTime(freq * 3, startTime);
    } else {
      // strings
      osc1.type = "sawtooth";
      osc2.type = "triangle";
      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.frequency.setValueAtTime(freq * 1.003, startTime); // subtle chorus warmth
    }

    const attack =
      timbre === "strings"
        ? 0.12
        : timbre === "flute"
          ? isAccompaniment
            ? 0.04
            : 0.075
          : timbre === "dantranh"
            ? 0.008
            : isAccompaniment
              ? 0.04
              : 0.02;
    const releaseTail =
      timbre === "flute"
        ? isAccompaniment
          ? duration * 1.4
          : duration * 1.25
        : timbre === "dantranh"
          ? isAccompaniment
            ? duration * 1.9
            : duration * 2.1
          : isAccompaniment
            ? duration * 1.85
            : duration * 1.65;
    const overtoneRatio =
      timbre === "strings"
        ? 0.35
        : timbre === "flute"
          ? isAccompaniment
            ? 0.14
            : 0.18
          : timbre === "dantranh"
            ? isAccompaniment
              ? 0.22
              : 0.42
            : isAccompaniment
              ? 0.18
              : 0.28;

    g1.gain.setValueAtTime(0.0001, startTime);
    g1.gain.linearRampToValueAtTime(peakGain, startTime + attack);
    g1.gain.exponentialRampToValueAtTime(0.0001, startTime + releaseTail);

    g2.gain.setValueAtTime(0.0001, startTime);
    g2.gain.linearRampToValueAtTime(
      peakGain * overtoneRatio,
      startTime + attack,
    );
    g2.gain.exponentialRampToValueAtTime(
      0.0001,
      startTime + releaseTail * 0.78,
    );

    osc1.connect(g1);
    osc2.connect(g2);
    g1.connect(destination);
    g2.connect(destination);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + releaseTail + 0.05);
    osc2.stop(startTime + releaseTail + 0.05);
  }

  private playStep(step: MelodyStep, arrangement: TrackArrangement) {
    const ctx = this.ctx;
    const input = this.masterInput;
    if (!ctx || !input || !this.isPlaying) return;

    const now = ctx.currentTime + 0.015;
    // Right-hand melody
    this.playVoice(
      ctx,
      input,
      step.melody,
      now,
      step.duration,
      0.24,
      arrangement.timbre,
      false,
    );

    // Left-hand warm arpeggiated chord accompaniment
    if (step.harmony && step.harmony.length > 0) {
      step.harmony.forEach((hFreq, idx) => {
        const arpDelay = idx * 0.055;
        this.playVoice(
          ctx,
          input,
          hFreq,
          now + arpDelay,
          step.duration * 1.15,
          idx === 0 ? 0.13 : 0.09,
          arrangement.timbre,
          true,
        );
      });
    }
  }

  private startSynthLoop(trackId: string, token: number, autoMode = false) {
    const resolvedTrack = TRACK_ARRANGEMENTS[trackId] ? trackId : "canon-ivory";
    this.currentTrackId = resolvedTrack;
    this.bindVisibilityListener();

    const graph = this.ensureAudioGraph();
    if (!graph) {
      this.isPlaying = false;
      this.notifyListeners();
      return;
    }

    const begin = () => {
      if (token !== this.sessionToken) return;
      if (graph.ctx.state !== "running") {
        if (autoMode) {
          this.armPendingAutoPlay(resolvedTrack);
        }
        this.isPlaying = false;
        this.notifyListeners();
        return;
      }
      this.clearPendingAutoPlay();
      this.isPlaying = true;
      this.noteIndex = 0;
      this.notifyListeners();

      const scheduleNext = () => {
        if (!this.isPlaying || token !== this.sessionToken) return;
        const arrangement =
          TRACK_ARRANGEMENTS[this.currentTrackId] ||
          TRACK_ARRANGEMENTS["canon-ivory"];
        const step =
          arrangement.steps[this.noteIndex % arrangement.steps.length];
        this.playStep(step, arrangement);
        this.noteIndex += 1;
        this.timerId = window.setTimeout(scheduleNext, step.duration * 1000);
      };

      scheduleNext();
    };

    if (graph.ctx.state === "suspended") {
      if (autoMode) {
        // Arm first-gesture unlocker immediately because Chromium's ctx.resume()
        // can remain pending until the first touch/click when autoplay is restricted.
        this.armPendingAutoPlay(resolvedTrack);
      }
      void graph.ctx
        .resume()
        .then(begin)
        .catch(() => {
          if (token === this.sessionToken) {
            if (autoMode) {
              this.armPendingAutoPlay(resolvedTrack);
            }
            this.isPlaying = false;
            this.notifyListeners();
          }
        });
    } else {
      begin();
    }
  }

  private buildPlaybackSignature(
    trackId: string,
    customAudioUrl?: string,
    youtubeVideoId?: string,
    clip?: MusicClipRange,
  ): string {
    const resolvedYt =
      this.resolveYoutubeVideoId(trackId, youtubeVideoId) || "";
    const { start, end } = this.normalizeClipRange(clip);
    return `${trackId}|${resolvedYt}|${customAudioUrl || ""}|${start}|${end ?? ""}`;
  }

  public matchesActiveTrack(
    trackId: string,
    customAudioUrl?: string,
    youtubeVideoId?: string,
    clip?: MusicClipRange,
  ): boolean {
    if (!this.isPlaying) return false;
    return (
      this.currentPlaybackSignature ===
      this.buildPlaybackSignature(trackId, customAudioUrl, youtubeVideoId, clip)
    );
  }

  private startInternal(
    trackId = "canon-ivory",
    customAudioUrl?: string,
    autoMode = false,
    youtubeVideoId?: string,
    clip?: MusicClipRange,
  ) {
    const nextSignature = this.buildPlaybackSignature(
      trackId,
      customAudioUrl,
      youtubeVideoId,
      clip,
    );
    if (
      autoMode &&
      this.isPlaying &&
      this.currentPlaybackSignature === nextSignature
    ) {
      return;
    }
    this.stop();
    const token = ++this.sessionToken;
    this.currentPlaybackSignature = nextSignature;
    const { start: clipStart, end: clipEnd } = this.normalizeClipRange(clip);
    this.clipStartSec = clipStart;
    this.clipEndSec = clipEnd;
    this.bindVisibilityListener();

    if (!autoMode) {
      this.unlockAudioContext();
    }

    // 1. Official YouTube IFrame Player API path (copyright-safe, credits official artist channel!)
    const resolvedYtId = this.resolveYoutubeVideoId(trackId, youtubeVideoId);
    if (resolvedYtId) {
      this.currentTrackId = trackId;
      this.ytActive = true;
      if (autoMode) {
        // Pre-warm silently & arm first-gesture unlocker so clicking "Mở thiệp" triggers playVideo() synchronously
        this.createOrUpdateYouTubePlayer(resolvedYtId, false, token, clipStart);
        this.armPendingAutoPlay(trackId, customAudioUrl, resolvedYtId, clip);
        return;
      }
      this.isPlaying = true;
      this.notifyListeners();
      this.createOrUpdateYouTubePlayer(resolvedYtId, true, token, clipStart);
      this.armClipLoopWatcher(token);
      return;
    }

    const resolvedAudioUrl =
      trackId === "custom" && customAudioUrl
        ? customAudioUrl
        : BUILTIN_TRACK_AUDIO_URLS[trackId];

    if (resolvedAudioUrl) {
      try {
        const audio = new Audio();
        audio.src = resolvedAudioUrl;
        audio.loop = clipStart <= 0 && clipEnd === null;
        audio.preload = "auto";
        audio.volume = 0.78;
        (audio as HTMLAudioElement & { playsInline?: boolean }).playsInline =
          true;
        this.audioEl = audio;
        this.currentTrackId = trackId;

        if (clipStart > 0) {
          audio.addEventListener(
            "loadedmetadata",
            () => {
              if (token !== this.sessionToken) return;
              try {
                const dur = Number.isFinite(audio.duration)
                  ? audio.duration
                  : 0;
                if (dur <= 0 || clipStart < dur - 2) {
                  audio.currentTime = clipStart;
                }
              } catch {
                // Ignore seek error before buffer
              }
            },
            { once: true },
          );
        }

        if (clipStart > 0 || clipEnd !== null) {
          audio.onended = () => {
            if (token !== this.sessionToken || !this.isPlaying) return;
            try {
              audio.currentTime = this.clipStartSec;
              void audio.play().catch(() => {});
            } catch {
              // Ignore loop replay error
            }
          };
        }

        let fellBack = false;
        const triggerSynthFallback = () => {
          if (fellBack || token !== this.sessionToken) return;
          fellBack = true;
          audio.onerror = null;
          audio.onended = null;
          this.audioEl = null;
          this.startSynthLoop(
            TRACK_ARRANGEMENTS[trackId] ? trackId : "canon-ivory",
            token,
            autoMode,
          );
        };

        audio.onerror = () => {
          triggerSynthFallback();
        };

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.then === "function") {
          void playPromise
            .then(() => {
              if (token !== this.sessionToken || fellBack) {
                try {
                  audio.pause();
                  audio.currentTime = 0;
                  audio.src = "";
                } catch {
                  // Ignore late audio cleanup error
                }
                return;
              }
              if (clipStart > 0 && audio.currentTime < clipStart - 0.5) {
                try {
                  const dur = Number.isFinite(audio.duration)
                    ? audio.duration
                    : 0;
                  if (dur <= 0 || clipStart < dur - 2) {
                    audio.currentTime = clipStart;
                  }
                } catch {
                  // Ignore seek error
                }
              }
              this.clearPendingAutoPlay();
              this.isPlaying = true;
              this.armClipLoopWatcher(token);
              this.notifyListeners();
            })
            .catch((err: unknown) => {
              if (token !== this.sessionToken || fellBack) return;
              const errName =
                err && typeof err === "object" && "name" in err
                  ? String((err as { name?: string }).name)
                  : "";
              if (autoMode && errName === "NotAllowedError") {
                // Browser blocked initial autoplay; wait for first touch/click anywhere
                audio.onerror = null;
                this.audioEl = null;
                this.isPlaying = false;
                this.notifyListeners();
                this.armPendingAutoPlay(
                  trackId,
                  customAudioUrl,
                  undefined,
                  clip,
                );
                return;
              }
              // URL invalid or offline -> fall back cleanly ONCE to built-in track
              triggerSynthFallback();
            });
        } else {
          this.isPlaying = true;
          this.armClipLoopWatcher(token);
          this.notifyListeners();
        }
        return;
      } catch {
        // Fall back to built-in track below
      }
    }

    this.startSynthLoop(trackId, token, autoMode);
  }

  /**
   * Direct user-initiated playback (e.g. clicking "Mở Thiệp" or "Bật nhạc").
   * Synchronously invokes YT.Player.playVideo() inside user gesture to bypass iOS/Chrome autoplay blocks.
   */
  public start(
    trackId = "canon-ivory",
    customAudioUrl?: string,
    youtubeVideoId?: string,
    clip?: MusicClipRange,
  ) {
    this.startInternal(trackId, customAudioUrl, false, youtubeVideoId, clip);
  }

  /**
   * Automatic playback on page load: starts immediately when permitted by browser,
   * otherwise pre-warms YouTube player and automatically starts on the very first tap/click.
   */
  public startAuto(
    trackId = "canon-ivory",
    customAudioUrl?: string,
    youtubeVideoId?: string,
    clip?: MusicClipRange,
  ) {
    this.startInternal(trackId, customAudioUrl, true, youtubeVideoId, clip);
  }

  public stop() {
    this.clearYouTubeWatchdog();
    this.clearClipWatcher();
    this.clearPendingAutoPlay();
    this.sessionToken += 1;
    const wasPlaying = this.isPlaying;
    this.isPlaying = false;
    this.currentPlaybackSignature = "";
    this.ytActive = false;
    this.ytPendingAction = null;
    this.ytLoadedVideoId = null;
    this.ytLoadedStartSec = 0;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.ytPlayer) {
      try {
        this.ytPlayer.mute?.();
        this.ytPlayer.pauseVideo?.();
        this.ytPlayer.stopVideo?.();
      } catch {
        // Ignore pause/stop errors while player is initializing
      }
    }
    if (this.ctx && this.ctx.state === "running") {
      void this.ctx.suspend().catch(() => {});
    }
    if (this.audioEl) {
      try {
        this.audioEl.onerror = null;
        this.audioEl.pause();
        this.audioEl.currentTime = 0;
        this.audioEl.src = "";
      } catch {
        // Ignore cleanup errors
      }
      this.audioEl = null;
    }
    if (wasPlaying) {
      this.notifyListeners();
    }
  }

  public getPlayingState(): boolean {
    return this.isPlaying;
  }

  public getCurrentTrackId(): string {
    return this.currentTrackId;
  }

  public getPlaybackProgress(): { currentTime: number; duration: number } {
    if (this.ytActive && this.ytPlayer && this.ytReady) {
      try {
        const currentTime = this.ytPlayer.getCurrentTime();
        const duration = this.ytPlayer.getDuration();
        return {
          currentTime: Number.isFinite(currentTime) ? currentTime : 0,
          duration: Number.isFinite(duration) && duration > 0 ? duration : 0,
        };
      } catch {
        return { currentTime: 0, duration: 0 };
      }
    }
    if (!this.audioEl) return { currentTime: 0, duration: 0 };
    const currentTime = Number.isFinite(this.audioEl.currentTime)
      ? this.audioEl.currentTime
      : 0;
    const duration =
      Number.isFinite(this.audioEl.duration) && this.audioEl.duration > 0
        ? this.audioEl.duration
        : 0;
    return { currentTime, duration };
  }

  public seekTo(seconds: number) {
    if (!Number.isFinite(seconds)) return;
    if (this.ytActive && this.ytPlayer && this.ytReady) {
      try {
        this.ytPlayer.seekTo(Math.max(0, seconds), true);
      } catch {
        // Ignore YT seek error
      }
      return;
    }
    if (!this.audioEl) return;
    try {
      const dur = Number.isFinite(this.audioEl.duration)
        ? this.audioEl.duration
        : 0;
      this.audioEl.currentTime = Math.max(
        0,
        dur > 0 ? Math.min(dur, seconds) : seconds,
      );
    } catch {
      // Ignore seek errors on unbuffered streams
    }
  }
}

export const musicPlayer = new RomanticMusicPlayer();
