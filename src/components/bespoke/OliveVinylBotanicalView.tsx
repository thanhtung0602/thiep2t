import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUp,
  Camera,
  CheckCircle2,
  Gift,
  Heart,
  Loader2,
  MapPin,
  Music,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  VolumeX,
  X,
} from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';
import { MUSIC_TRACKS } from '../../data/sampleData';
import { useCardAutoScroll } from '../../hooks/useCardAutoScroll';
import { OliveVinylBespokeData, SubElementOverride, WeddingCardData } from '../../types/wedding';
import { resolveOliveVinylData } from '../../utils/bespokeTemplates';
import { sanitizeExternalUrl } from '../../utils/slugify';
import { isCatalogDemoCard, shouldShowWatermark } from '../../utils/vipRules';
import { extractYmdHmFromIso } from '../../utils/weddingDateSync';
import { ensureCardFontLoaded, resolveCardFontCss } from '../../utils/fontCatalog';
import { musicPlayer } from '../../utils/musicPlayer';
import { resolveMusicPlaybackSpec } from '../../utils/officialMusicEmbed';
import { SmartFittedImage } from '../../utils/smartImageFraming';
import { OfficialSpotifyDock } from '../OfficialSpotifyDock';
import { CompactAutoScrollButton } from '../CompactAutoScrollButton';
import { BespokeDraggableItem, BespokeLayerControls } from './BespokeDraggableItem';
import { FlatLaySectionFocusId } from './FlatLayPearlInvitationView';

const DigitalGiftModal = lazy(() =>
  import('../DigitalGiftModal').then((m) => ({ default: m.DigitalGiftModal }))
);

export interface OliveVinylBotanicalViewProps {
  card: WeddingCardData;
  isPreview?: boolean;
  isMobileFrame?: boolean;
  envelopeOpenExternal?: boolean;
  onEnvelopeOpenChange?: (open: boolean) => void;
  guestName?: string;
  animationReplayNonce?: number;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
  activeEditSection?: FlatLaySectionFocusId | null;
  onSelectEditSection?: (section: FlatLaySectionFocusId) => void;
  layerControls?: BespokeLayerControls;
  // Direct tap-to-edit callbacks (active in BespokeStudioEditor)
  onInlinePatchOlive?: (patch: Partial<OliveVinylBespokeData>) => void;
  onInlinePatchCouple?: (patch: { groomName?: string; brideName?: string }) => void;
  onInlinePatchFamily?: (patch: {
    side: 'groom' | 'bride';
    fatherName?: string;
    motherName?: string;
    familyAddress?: string;
  }) => void;
  onDirectUploadOlivePhoto?: (
    slot: 'heroPhotoUrl' | 'groomAvatar' | 'brideAvatar' | `gallery:${number}`,
    file: File
  ) => void;
  uploadingPhotoSlot?: string | null;
}

const SCRIPT_FONT = 'var(--ov-script-font, "Great Vibes", "Alex Brush", "Dancing Script", cursive)';
const SERIF_FONT = 'var(--ov-serif-font, "Cormorant Garamond", "Playfair Display", Georgia, serif)';
const SANS_FONT = 'var(--ov-body-font, "Be Vietnam Pro", "Montserrat", system-ui, sans-serif)';

interface CountdownParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

function computeCountdown(iso: string): CountdownParts {
  const target = Date.parse(iso);
  const diff = Number.isNaN(target) ? 0 : Math.max(0, target - Date.now());
  const sec = Math.floor(diff / 1000);
  return {
    days: String(Math.floor(sec / 86400)).padStart(2, '0'),
    hours: String(Math.floor((sec % 86400) / 3600)).padStart(2, '0'),
    minutes: String(Math.floor((sec % 3600) / 60)).padStart(2, '0'),
    seconds: String(sec % 60).padStart(2, '0'),
  };
}

function parseWeddingCalendar(iso: string): {
  year: number;
  month: number; // 1..12
  day: number;
  dotted: string;
  cells: Array<number | null>;
} {
  const parsed = extractYmdHmFromIso(iso, '2026-07-19', '11:00');
  const year = parsed.year;
  const month = parsed.month;
  const day = parsed.day;
  const dotted = `${String(day).padStart(2, '0')}.${String(month).padStart(2, '0')}.${year}`;

  const firstDayJs = new Date(year, month - 1, 1).getDay(); // 0=Sun..6=Sat
  const mondayOffset = (firstDayJs + 6) % 7; // 0=Mon..6=Sun
  const daysInMonth = new Date(year, month, 0).getDate();

  const cells: Array<number | null> = [];
  for (let i = 0; i < mondayOffset; i++) cells.push(null);
  for (let n = 1; n <= daysInMonth; n++) cells.push(n);
  while (cells.length % 7 !== 0) cells.push(null);

  return { year, month, day, dotted, cells };
}

/** Original hand-pressed Antique Champagne-Bronze Botanical Wax Seal SVG */
const BotanicalBronzeWaxSeal: React.FC<{ initials: string; size?: number; className?: string }> = ({
  initials,
  size = 64,
  className = '',
}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: '48% 52% 49% 51% / 51% 48% 52% 49%',
      background:
        'radial-gradient(circle at 31% 26%, #E5C282 0%, #C29651 28%, #9B6F32 58%, #734E1D 84%, #523410 100%)',
      boxShadow:
        '0 8px 18px -4px rgba(34, 24, 12, 0.52), 0 2px 5px rgba(34, 24, 12, 0.34), inset 0 2px 3px rgba(255, 246, 222, 0.45), inset 0 -3px 6px rgba(48, 28, 8, 0.52)',
    }}
    className={`relative flex shrink-0 items-center justify-center select-none ${className}`}
  >
    <svg
      viewBox="0 0 80 80"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <circle
        cx="40"
        cy="40"
        r="31"
        fill="none"
        stroke="rgba(255, 242, 208, 0.48)"
        strokeWidth="1.2"
      />
      <circle
        cx="40"
        cy="40"
        r="27"
        fill="none"
        stroke="rgba(68, 42, 12, 0.34)"
        strokeWidth="1"
        strokeDasharray="2 3"
      />
      {/* Subtle botanical olive leaf arc */}
      <path
        d="M22 50 C18 39, 21 27, 30 20 M58 50 C62 39, 59 27, 50 20"
        fill="none"
        stroke="rgba(255, 240, 200, 0.58)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <ellipse cx="22" cy="36" rx="4" ry="2" transform="rotate(-38 22 36)" fill="rgba(255,240,200,0.45)" />
      <ellipse cx="58" cy="36" rx="4" ry="2" transform="rotate(38 58 36)" fill="rgba(255,240,200,0.45)" />
    </svg>
    <span
      style={{
        fontFamily: SERIF_FONT,
        fontSize: Math.max(12, Math.round(size * 0.25)),
        textShadow: '0 1px 1px rgba(62,38,12,0.7), 0 -1px 0 rgba(255,242,208,0.38)',
      }}
      className="relative z-10 font-semibold italic tracking-wider text-[#FFF4DA]"
    >
      {initials}
    </span>
  </div>
);

/** Original White Gardenia / Camellia Botanical Sprig SVG (copyright-safe bespoke vector art) */
const WhiteGardeniaSprig: React.FC<{ className?: string }> = ({ className = 'w-14' }) => (
  <svg viewBox="0 0 110 72" fill="none" aria-hidden="true" className={className}>
    {/* Soft olive leaves */}
    <path d="M18 46 C4 42, 2 28, 16 24 C26 28, 28 40, 18 46 Z" fill="#6F8658" opacity="0.88" />
    <path d="M88 46 C104 40, 106 26, 92 22 C82 28, 80 40, 88 46 Z" fill="#5D7447" opacity="0.85" />
    <path d="M36 52 C22 60, 10 56, 8 46 C18 42, 30 44, 36 52 Z" fill="#829969" opacity="0.78" />
    <path d="M74 52 C88 60, 100 56, 102 46 C92 42, 80 44, 74 52 Z" fill="#789060" opacity="0.78" />
    {/* Outer creamy gardenia petals */}
    <g filter="drop-shadow(0 3px 5px rgba(34,42,24,0.22))">
      <ellipse cx="55" cy="22" rx="14" ry="16" fill="#FFFFFF" />
      <ellipse cx="38" cy="34" rx="15" ry="12" transform="rotate(-18 38 34)" fill="#FBF8F1" />
      <ellipse cx="72" cy="34" rx="15" ry="12" transform="rotate(18 72 34)" fill="#FBF8F1" />
      <ellipse cx="44" cy="46" rx="14" ry="11" transform="rotate(20 44 46)" fill="#F6F1E6" />
      <ellipse cx="66" cy="46" rx="14" ry="11" transform="rotate(-20 66 46)" fill="#F6F1E6" />
      {/* Inner rosette */}
      <circle cx="55" cy="35" r="11" fill="#FFFDF9" stroke="#EAE2D2" strokeWidth="0.9" />
      <circle cx="55" cy="35" r="5" fill="#F0D898" />
      <circle cx="53.5" cy="33.5" r="1.5" fill="#C79948" />
      <circle cx="57" cy="35.5" r="1.4" fill="#C79948" />
    </g>
  </svg>
);

/** Original Delicate Botanical Olive Fern Branch SVG */
const OliveFernSprig: React.FC<{ className?: string }> = ({ className = 'w-14' }) => (
  <svg viewBox="0 0 80 120" fill="none" aria-hidden="true" className={className}>
    <path d="M40 114 C36 82, 42 46, 52 10" stroke="#5E7549" strokeWidth="1.8" strokeLinecap="round" />
    {[
      { cx: 31, cy: 90, r: -34 },
      { cx: 48, cy: 84, r: 30 },
      { cx: 28, cy: 66, r: -38 },
      { cx: 51, cy: 58, r: 32 },
      { cx: 34, cy: 42, r: -32 },
      { cx: 55, cy: 34, r: 28 },
      { cx: 45, cy: 19, r: -14 },
    ].map((leaf, i) => (
      <ellipse
        key={i}
        cx={leaf.cx}
        cy={leaf.cy}
        rx="11"
        ry="4.2"
        transform={`rotate(${leaf.r} ${leaf.cx} ${leaf.cy})`}
        fill={i % 2 === 0 ? '#748B5B' : '#566C41'}
        opacity="0.9"
      />
    ))}
  </svg>
);

/** Realistic Glossy Black 33⅓ RPM Vinyl Record SVG + Couple Photo Center Label */
const VinylRecordDisc: React.FC<{
  photoUrl: string;
  size: number;
  spinning: boolean;
  onClick?: () => void;
  className?: string;
}> = ({ photoUrl, size, spinning, onClick, className = '' }) => {
  const prefersReduced = useReducedMotion();
  return (
    <div
      onClick={onClick}
      style={{
        width: size,
        height: size,
        animation: spinning && !prefersReduced ? 'spin 11s linear infinite' : 'none',
        boxShadow:
          '0 18px 34px -10px rgba(24, 22, 18, 0.55), 0 4px 10px rgba(24, 22, 18, 0.28)',
      }}
      className={`relative shrink-0 rounded-full ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {/* Glossy grooved vinyl body */}
      <div
        style={{
          background:
            'repeating-radial-gradient(circle at 50% 50%, #141414 0px, #141414 2px, #252525 2.5px, #121212 4px)',
        }}
        className="absolute inset-0 rounded-full border border-[#3B3B3B]"
      />
      {/* Conical Studio Specular Light Reflection */}
      <div
        aria-hidden="true"
        style={{
          background:
            'conic-gradient(from 25deg, rgba(255,255,255,0.22) 0deg, transparent 36deg, transparent 150deg, rgba(255,255,255,0.18) 185deg, transparent 225deg, transparent 360deg)',
        }}
        className="pointer-events-none absolute inset-0 rounded-full"
      />
      {/* Center Couple Photo Record Label */}
      <div
        style={{
          width: '39%',
          height: '39%',
        }}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border-[2.5px] border-[#DFC79A]/85 bg-[#2A2A2A] shadow-inner"
      >
        <img src={photoUrl} alt="" className="h-full w-full object-cover object-top" />
        {/* Center Spindle Pin */}
        <span className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E6D7BA] bg-[#1A1A1A] shadow" />
      </div>
    </div>
  );
};

interface InlineTextProps {
  value: string;
  onCommit?: (next: string) => void;
  multiline?: boolean;
  className?: string;
  style?: React.CSSProperties;
  ariaLabel?: string;
}

const InlineEditableText: React.FC<InlineTextProps> = ({
  value,
  onCommit,
  multiline = false,
  className = '',
  style,
  ariaLabel,
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);

  if (!onCommit) {
    return (
      <span style={style} className={className}>
        {value}
      </span>
    );
  }

  if (editing) {
    const finish = () => {
      setEditing(false);
      if (draft !== value) onCommit(draft);
    };
    return multiline ? (
      <textarea
        autoFocus
        rows={3}
        aria-label={ariaLabel}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={finish}
        onClick={(e) => e.stopPropagation()}
        style={style}
        className={`w-full rounded-lg border border-[#C6A35B] bg-white/95 px-2 py-1 text-center text-[#24211E] shadow-md outline-none ${className}`}
      />
    ) : (
      <input
        autoFocus
        type="text"
        aria-label={ariaLabel}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={finish}
        onKeyDown={(e) => {
          if (e.key === 'Enter') finish();
          if (e.key === 'Escape') {
            setDraft(value);
            setEditing(false);
          }
        }}
        onClick={(e) => e.stopPropagation()}
        style={style}
        className={`w-full max-w-full rounded-lg border border-[#C6A35B] bg-white/95 px-2 py-0.5 text-center text-[#24211E] shadow-md outline-none ${className}`}
      />
    );
  }

  return (
    <span
      role="button"
      tabIndex={0}
      title="Nhấn trực tiếp để sửa chữ"
      aria-label={ariaLabel}
      onClick={(e) => {
        e.stopPropagation();
        setEditing(true);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setEditing(true);
        }
      }}
      style={style}
      className={`cursor-text rounded px-0.5 transition hover:outline hover:outline-1 hover:outline-dashed hover:outline-[#C6A35B]/80 ${className}`}
    >
      {value}
    </span>
  );
};

interface InlinePhotoProps {
  src: string;
  alt: string;
  slotKey: 'heroPhotoUrl' | 'groomAvatar' | 'brideAvatar' | `gallery:${number}`;
  onUpload?: (
    slot: 'heroPhotoUrl' | 'groomAvatar' | 'brideAvatar' | `gallery:${number}`,
    file: File
  ) => void;
  disableUpload?: boolean;
  photoOverride?: SubElementOverride;
  uploading?: boolean;
  onZoom?: (url: string) => void;
  className?: string;
  imgClassName?: string;
}

const InlinePhotoFrame: React.FC<InlinePhotoProps> = ({
  src,
  alt,
  slotKey,
  onUpload,
  disableUpload = false,
  photoOverride,
  uploading = false,
  onZoom,
  className = '',
  imgClassName = 'h-full w-full',
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const canUpload = Boolean(onUpload) && !disableUpload;
  const imageAssetAttr =
    slotKey === 'heroPhotoUrl'
      ? 'hero'
      : slotKey === 'groomAvatar'
        ? 'groom-avatar'
        : slotKey === 'brideAvatar'
          ? 'bride-avatar'
          : slotKey.replace(':', '-');
  return (
    <div
      data-image-asset={imageAssetAttr}
      onClick={(e) => {
        if (canUpload) {
          e.stopPropagation();
          inputRef.current?.click();
        } else if (onZoom && !disableUpload) {
          onZoom(src);
        }
      }}
      className={`group relative overflow-hidden ${canUpload || (onZoom && !disableUpload) ? 'cursor-pointer' : ''} ${className}`}
    >
      <SmartFittedImage src={src} alt={alt} override={photoOverride} className={imgClassName} />
      {canUpload && (
        <>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUpload?.(slotKey, file);
              e.target.value = '';
            }}
          />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition group-hover:opacity-100">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#2C3A23] shadow">
              {uploading ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Camera className="h-3 w-3" />
              )}
              <span>Đổi ảnh</span>
            </span>
          </div>
        </>
      )}
    </div>
  );
};

const FLOATING_PETALS = [
  { left: '12%', delay: '0s', dur: '13s', color: '#E8C56E', size: 8 },
  { left: '34%', delay: '-4s', dur: '16s', color: '#F3D2D8', size: 9 },
  { left: '62%', delay: '-2s', dur: '14s', color: '#E5BE64', size: 7 },
  { left: '84%', delay: '-7s', dur: '15s', color: '#C6D4B2', size: 8 },
  { left: '48%', delay: '-9s', dur: '17s', color: '#F4DFB0', size: 6 },
];

/** Delicate ivory blossom & sage-leaf petals drifting gently outward when the bronze seal releases */
const OLIVE_OPENING_PETALS: ReadonlyArray<{
  x: number;
  y: number;
  rotate: number;
  size: number;
  delay: number;
  color: string;
}> = [
  { x: -116, y: -102, rotate: -46, size: 12, delay: 0.04, color: '#FFFDF7' },
  { x: 118, y: -96, rotate: 54, size: 11, delay: 0.08, color: '#EAE2CF' },
  { x: -140, y: -20, rotate: -78, size: 10, delay: 0.12, color: '#C5D2B5' },
  { x: 144, y: -24, rotate: 72, size: 11, delay: 0.1, color: '#FFFDF8' },
  { x: -86, y: -138, rotate: -26, size: 10, delay: 0.16, color: '#DCE4CE' },
  { x: 88, y: -144, rotate: 32, size: 9, delay: 0.14, color: '#F6EEDF' },
  { x: -94, y: 62, rotate: -105, size: 9, delay: 0.18, color: '#B7C7A3' },
  { x: 96, y: 58, rotate: 112, size: 9, delay: 0.2, color: '#FFFDF7' },
  { x: -34, y: -152, rotate: -14, size: 8, delay: 0.22, color: '#E2D0A4' },
  { x: 38, y: -148, rotate: 18, size: 8, delay: 0.24, color: '#F7F0E3' },
];

export const OliveVinylBotanicalView: React.FC<OliveVinylBotanicalViewProps> = ({
  card,
  isPreview = false,
  isMobileFrame = false,
  envelopeOpenExternal,
  onEnvelopeOpenChange,
  guestName,
  animationReplayNonce = 0,
  scrollContainerRef,
  onSelectEditSection,
  layerControls,
  onInlinePatchOlive,
  onInlinePatchCouple,
  onInlinePatchFamily,
  onDirectUploadOlivePhoto,
  uploadingPhotoSlot,
}) => {
  const prefersReduced = useReducedMotion();
  const { submitRsvp, submitWish, getWishesBySlug, syncCardFeedback } = useWedding();
  useEffect(() => {
    if (!isPreview && card.slug) {
      void syncCardFeedback(card.slug);
    }
  }, [isPreview, card.slug, syncCardFeedback]);
  const data = useMemo(() => resolveOliveVinylData(card), [card]);
  const calendar = useMemo(() => parseWeddingCalendar(card.targetIsoDate), [card.targetIsoDate]);

  const [internalOpen, setInternalOpen] = useState(false);
  const [openPhase, setOpenPhase] = useState<'sealed' | 'flap-open' | 'rising' | 'dissolve'>(
    'sealed'
  );
  const [flapBehind, setFlapBehind] = useState(false);
  const openTimersRef = useRef<number[]>([]);
  const isOpen = envelopeOpenExternal !== undefined ? envelopeOpenExternal : internalOpen;

  const clearOpenTimers = () => {
    openTimersRef.current.forEach((id) => window.clearTimeout(id));
    openTimersRef.current = [];
  };

  useEffect(() => () => clearOpenTimers(), []);

  // Only reset envelope phase when explicitly closed again (never during dissolve fade-out!)
  useEffect(() => {
    if (!isOpen) {
      clearOpenTimers();
      setOpenPhase('sealed');
      setFlapBehind(false);
    }
  }, [isOpen]);

  // Prevent accidental background wheel/touch scrolling on desktop while sealed WITHOUT toggling overflow/scrollbar
  useEffect(() => {
    if (isOpen || isMobileFrame || typeof window === 'undefined') return;
    const preventScroll = (e: Event) => {
      e.preventDefault();
    };
    const preventKeyScroll = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', ' '].includes(e.key)) {
        const target = e.target as HTMLElement | null;
        if (
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            ((e.key === ' ' || e.key === 'Space') &&
              target.closest('button, a, [role="button"], select')))
        ) {
          return;
        }
        e.preventDefault();
      }
    };
    window.addEventListener('wheel', preventScroll, { passive: false });
    window.addEventListener('touchmove', preventScroll, { passive: false });
    window.addEventListener('keydown', preventKeyScroll, { passive: false });
    return () => {
      window.removeEventListener('wheel', preventScroll);
      window.removeEventListener('touchmove', preventScroll);
      window.removeEventListener('keydown', preventKeyScroll);
    };
  }, [isOpen, isMobileFrame]);

  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  const [selectedPlaylistTrackId, setSelectedPlaylistTrackId] = useState<string | null>(null);
  const [likedTrack, setLikedTrack] = useState(true);
  const [realTimeSec, setRealTimeSec] = useState(0);
  const [realDurationSec, setRealDurationSec] = useState(0);
  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    computeCountdown(card.targetIsoDate)
  );
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [giftModalTab, setGiftModalTab] = useState<'groom' | 'bride'>('groom');
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!lightboxUrl) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxUrl(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxUrl]);

  const effectiveGuestName =
    (guestName || '').trim() ||
    (isPreview ? (card.customDesign?.vipGuestPreviewName || '').trim() : '');

  // Live Guestbook & RSVP state
  const [rsvpName, setRsvpName] = useState(effectiveGuestName);
  const seededGuestRef = useRef(effectiveGuestName);
  useEffect(() => {
    if (effectiveGuestName && effectiveGuestName !== seededGuestRef.current) {
      seededGuestRef.current = effectiveGuestName;
      setRsvpName((prev) => (prev.trim() ? prev : effectiveGuestName));
    }
  }, [effectiveGuestName]);
  const [rsvpMessage, setRsvpMessage] = useState('');
  const [rsvpStatus, setRsvpStatus] = useState<'attending' | 'declined'>('attending');
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpDone, setRsvpDone] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);

  const wishes = getWishesBySlug(card.slug);

  const resolvedOverrides = layerControls?.overrides || card.customDesign?.subElementOverrides || {};
  const effectiveLayerControls: BespokeLayerControls = layerControls || {
    enabled: false,
    selectedSlotId: null,
    overrides: resolvedOverrides,
    onSelect: () => {},
    onUpdate: () => {},
    onReset: () => {},
  };

  // Load any selected custom Google Fonts immediately
  const customScriptFontId = card.customDesign?.scriptFontFamily || card.customDesign?.fontFamily;
  const customBodyFontId = card.customDesign?.bodyFontFamily;
  useEffect(() => {
    ensureCardFontLoaded(customScriptFontId);
    ensureCardFontLoaded(customBodyFontId);
  }, [customScriptFontId, customBodyFontId]);

  const resolvedScriptFontCss = resolveCardFontCss(customScriptFontId);
  const resolvedBodyFontCss = resolveCardFontCss(customBodyFontId);
  const fontSizeScale = card.customDesign?.fontSizeScale ?? 1;

  const { isAutoScrolling, toggleAutoScroll } = useCardAutoScroll({
    enabled: isOpen,
    isPreview,
    isPaused: Boolean(giftModalOpen || lightboxUrl),
    speed: card.customDesign?.autoScrollSpeed || 'gentle',
    scrollContainerRef,
    startDelayMs: 600,
  });

  const musicSpec = useMemo(() => resolveMusicPlaybackSpec(card.music), [card.music]);

  useEffect(() => {
    const unsub = musicPlayer.subscribe((playing, trackId) => {
      setIsMusicPlaying(playing);
      setPlayingTrackId(playing ? trackId : null);
    });
    if (!isPreview && card.music?.enabled && musicSpec.source === 'youtube' && musicSpec.youtubeVideoId) {
      musicPlayer.prepare(musicSpec.trackId, undefined, musicSpec.youtubeVideoId, {
        startSeconds: musicSpec.startSeconds,
        endSeconds: musicSpec.endSeconds,
      });
    }
    return () => {
      unsub();
    };
  }, [
    isPreview,
    card.music?.enabled,
    musicSpec.source,
    musicSpec.trackId,
    musicSpec.youtubeVideoId,
    musicSpec.startSeconds,
    musicSpec.endSeconds,
  ]);

  // Guaranteed audio stop whenever T2T-020 unmounts (including exiting template preview or switching route)
  useEffect(() => {
    return () => {
      musicPlayer.stop();
    };
  }, []);

  // Reset local playlist override whenever the card's configured music track changes in Studio
  useEffect(() => {
    setSelectedPlaylistTrackId(null);
  }, [
    card.music?.trackId,
    card.music?.source,
    card.music?.youtubeVideoId,
    card.music?.spotifyTrackId,
    card.music?.embedUrl,
    card.music?.customAudioUrl,
  ]);

  useEffect(() => {
    setCountdown(computeCountdown(card.targetIsoDate));
    const timer = window.setInterval(() => {
      setCountdown(computeCountdown(card.targetIsoDate));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [card.targetIsoDate]);

  useEffect(() => {
    const syncProgress = () => {
      const { currentTime, duration } = musicPlayer.getPlaybackProgress();
      setRealTimeSec(currentTime);
      setRealDurationSec(duration);
    };
    syncProgress();
    if (!isMusicPlaying) return;
    const t = window.setInterval(syncProgress, 450);
    return () => window.clearInterval(t);
  }, [isMusicPlaying, playingTrackId]);

  const effectiveTrackId =
    (isMusicPlaying && playingTrackId) ||
    selectedPlaylistTrackId ||
    card.music?.trackId ||
    'madly-deeply';

  const matchedBuiltInTrack = useMemo(
    () => MUSIC_TRACKS.find((t) => t.id === effectiveTrackId) || null,
    [effectiveTrackId]
  );

  const displayedTrackTitle = useMemo(() => {
    if (effectiveTrackId === 'custom') {
      return card.music?.trackTitle?.trim() || 'Nhạc nền cưới riêng';
    }
    if (matchedBuiltInTrack) {
      // If user explicitly customized a non-default title for the configured track in Studio, honor it when not browsing other tracks
      const configuredTitle = card.music?.trackTitle?.trim();
      const isBrowsingAnotherTrack =
        Boolean(selectedPlaylistTrackId && selectedPlaylistTrackId !== card.music?.trackId) ||
        Boolean(isMusicPlaying && playingTrackId && playingTrackId !== card.music?.trackId);
      if (
        !isBrowsingAnotherTrack &&
        configuredTitle &&
        configuredTitle !== 'I Do — Acoustic Love Ballad' &&
        configuredTitle !== matchedBuiltInTrack.title
      ) {
        return configuredTitle;
      }
      return matchedBuiltInTrack.title;
    }
    return card.music?.trackTitle?.trim() || MUSIC_TRACKS[0].title;
  }, [
    effectiveTrackId,
    matchedBuiltInTrack,
    card.music?.trackTitle,
    card.music?.trackId,
    selectedPlaylistTrackId,
    isMusicPlaying,
    playingTrackId,
  ]);

  const fallbackDurationSec = useMemo(() => {
    if (!matchedBuiltInTrack?.duration) return 240;
    const parts = matchedBuiltInTrack.duration.split(':').map(Number);
    if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
      return parts[0] * 60 + parts[1];
    }
    return 240;
  }, [matchedBuiltInTrack]);

  const totalDurationSec = realDurationSec > 0 ? realDurationSec : fallbackDurationSec;
  const progressPct =
    totalDurationSec > 0 ? Math.min(100, Math.max(0, (realTimeSec / totalDurationSec) * 100)) : 0;

  const formatTrackSeconds = (sec: number) => {
    const safe = Math.max(0, Math.floor(sec));
    return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
  };

  const cyclePlaylistTrack = (delta: -1 | 1) => {
    const list = MUSIC_TRACKS;
    if (list.length === 0) return;
    const curIdx = list.findIndex((t) => t.id === effectiveTrackId);
    const nextIdx = curIdx >= 0 ? (curIdx + delta + list.length) % list.length : 0;
    const nextTrack = list[nextIdx];
    setSelectedPlaylistTrackId(nextTrack.id);
    setRealTimeSec(0);
    setRealDurationSec(0);
    musicPlayer.start(nextTrack.id, undefined, nextTrack.youtubeVideoId);
  };

  const prevReplayNonceRef = useRef(animationReplayNonce);
  useEffect(() => {
    if (animationReplayNonce !== prevReplayNonceRef.current) {
      prevReplayNonceRef.current = animationReplayNonce;
      clearOpenTimers();
      setOpenPhase('sealed');
      setFlapBehind(false);
      if (envelopeOpenExternal === undefined) {
        setInternalOpen(false);
      }
    }
  }, [animationReplayNonce, envelopeOpenExternal]);

  const toggleMusic = () => {
    if (!card.music?.enabled || musicSpec.source === 'spotify') return;
    if (isMusicPlaying) {
      musicPlayer.stop();
    } else {
      const targetId = selectedPlaylistTrackId || musicSpec.trackId || 'yt-em-dong-y-i-do';
      const targetTrack = MUSIC_TRACKS.find((t) => t.id === targetId);
      const ytId =
        targetTrack?.youtubeVideoId ||
        (targetId === musicSpec.trackId ? musicSpec.youtubeVideoId : undefined);
      const isConfiguredTrack = targetId === musicSpec.trackId;
      musicPlayer.start(
        targetId,
        targetId === 'custom' ? musicSpec.customAudioUrl : undefined,
        ytId,
        isConfiguredTrack
          ? { startSeconds: musicSpec.startSeconds, endSeconds: musicSpec.endSeconds }
          : undefined
      );
    }
  };

  const handleOpenEnvelope = () => {
    if (openPhase !== 'sealed' || isOpen) return;
    clearOpenTimers();
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(14);
      }
    } catch {
      // Ignore unsupported browsers
    }
    if (card.music?.enabled && !isPreview && musicSpec.source !== 'spotify') {
      // Synchronous user-gesture playback (triggers YT.Player.playVideo() right on tap for iOS/Chrome!)
      const targetId = selectedPlaylistTrackId || musicSpec.trackId || 'yt-em-dong-y-i-do';
      const targetTrack = MUSIC_TRACKS.find((t) => t.id === targetId);
      const ytId =
        targetTrack?.youtubeVideoId ||
        (targetId === musicSpec.trackId ? musicSpec.youtubeVideoId : undefined);
      const isConfiguredTrack = targetId === musicSpec.trackId;
      musicPlayer.start(
        targetId,
        targetId === 'custom' ? musicSpec.customAudioUrl : undefined,
        ytId,
        isConfiguredTrack
          ? { startSeconds: musicSpec.startSeconds, endSeconds: musicSpec.endSeconds }
          : undefined
      );
    }

    if (!isMobileFrame && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    } else if (scrollContainerRef?.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }

    if (prefersReduced) {
      setOpenPhase('dissolve');
      const tReduced = window.setTimeout(() => {
        if (onEnvelopeOpenChange) {
          onEnvelopeOpenChange(true);
        } else {
          setInternalOpen(true);
        }
      }, 180);
      openTimersRef.current = [tReduced];
      return;
    }

    // Beat 1: Break wax seal with antique-gold ripple & smoothly hinge olive V-flap open in 3D (0° -> 180°)
    setOpenPhase('flap-open');

    // Mid-hinge (~90°): smoothly drop flap behind interior pocket so Polaroids rise cleanly with ZERO z-pop
    const tFlapDepth = window.setTimeout(() => {
      setFlapBehind(true);
    }, 560);

    // Beat 2: 2 Polaroids + Glossy Vinyl Record + Olive Fern + Torn Save-The-Date glide smoothly out
    const tRise = window.setTimeout(() => {
      setOpenPhase('rising');
    }, 740);

    // Beat 3: Ultra-silky pure-GPU opacity cross-dissolve directly into pre-mounted Scene 1 underneath (0px jump!)
    const tDissolve = window.setTimeout(() => {
      setOpenPhase('dissolve');
    }, 2280);

    // Finalize silently ONLY after overlay opacity has already reached 0
    const tDone = window.setTimeout(() => {
      if (onEnvelopeOpenChange) {
        onEnvelopeOpenChange(true);
      } else {
        setInternalOpen(true);
      }
    }, 3140);

    openTimersRef.current = [tFlapDepth, tRise, tDissolve, tDone];
  };

  const handleScrollTop = () => {
    if (scrollContainerRef?.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const hasSubmittedRsvpRef = useRef(false);
  const lastGuestbookSubmitAtRef = useRef(0);

  const handleSubmitGuestbook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rsvpSubmitting) return;
    const cleanName = rsvpName.trim();
    if (!cleanName) {
      setRsvpError('Vui lòng nhập tên của bạn nhé!');
      return;
    }
    if (Date.now() - lastGuestbookSubmitAtRef.current < 5000) {
      setRsvpError('Bạn vừa gửi xong, vui lòng đợi vài giây trước khi gửi tiếp nhé!');
      return;
    }
    const cleanMsg = rsvpMessage.trim();
    if (hasSubmittedRsvpRef.current && !cleanMsg) {
      setRsvpError('Vui lòng nhập lời chúc bạn muốn gửi thêm!');
      return;
    }
    setRsvpSubmitting(true);
    setRsvpError(null);
    try {
      // Only create RSVP on first confirmation; subsequent clicks on "Gửi thêm lời chúc khác" only submit a wish
      if (!hasSubmittedRsvpRef.current) {
        await submitRsvp({
          slug: card.slug,
          guestName: cleanName,
          phone: '',
          status: rsvpStatus,
          guestCount: rsvpStatus === 'attending' ? 1 : 0,
          side: 'groom',
          note: cleanMsg,
        });
        hasSubmittedRsvpRef.current = true;
      }
      if (cleanMsg) {
        await submitWish({
          slug: card.slug,
          authorName: cleanName,
          relationship: 'Khách mời',
          message: cleanMsg,
        });
      }
      lastGuestbookSubmitAtRef.current = Date.now();
      setRsvpDone(true);
      setRsvpMessage('');
    } catch (err) {
      setRsvpError(
        err instanceof Error && err.message
          ? err.message
          : 'Không thể gửi ngay lúc này. Bạn vui lòng thử lại sau ít giây.'
      );
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const isDemo = isCatalogDemoCard(card, undefined, isPreview);
  const initials = `${card.groom.shortName.trim().charAt(0).toUpperCase() || 'C'}&${
    card.bride.shortName.trim().charAt(0).toUpperCase() || 'D'
  }`;

  const photoGroom = card.groom.avatarUrl || '/images/vn-wedding/groom-vest-ivory.webp';
  const photoBride = card.bride.avatarUrl || '/images/vn-wedding/bride-gown-classic.webp';
  const photoHero = card.heroPhotoUrl || '/images/vn-wedding/couple-garden-sunlight.webp';
  const userGallery = (Array.isArray(card.gallery) ? card.gallery : [])
    .map((u) => (typeof u === 'string' ? u.trim() : ''))
    .filter(Boolean);
  const demoGallery = [
    '/images/vn-wedding/couple-studio-ivory.webp',
    '/images/vn-wedding/couple-garden-sunlight.webp',
    '/images/vn-wedding/couple-dalat-pine.webp',
    '/images/vn-wedding/couple-editorial-bw.webp',
    '/images/vn-wedding/couple-aodai-ivory.webp',
    '/images/vn-wedding/couple-aodai-red.webp',
  ];
  // Never pad a customer's partial album with stock stranger photos; cycle customer's own photos for decorative slots
  const galleryPhotos =
    userGallery.length > 0
      ? userGallery
      : isDemo
        ? demoGallery
        : [photoHero];

  const elapsedDisplay = formatTrackSeconds(realTimeSec);
  const totalDurationDisplay =
    realDurationSec > 0
      ? formatTrackSeconds(realDurationSec)
      : matchedBuiltInTrack?.duration || formatTrackSeconds(totalDurationSec);

  const isFlapOpen = openPhase === 'flap-open' || openPhase === 'rising' || openPhase === 'dissolve';
  const isRising = openPhase === 'rising' || openPhase === 'dissolve';
  const isDissolving = openPhase === 'dissolve';

  return (
    <div
      style={
        {
          fontFamily: SANS_FONT,
          backgroundColor: '#F3EEE4',
          color: '#343D2C',
          ...(resolvedScriptFontCss ? { '--ov-script-font': resolvedScriptFontCss } : {}),
          ...(resolvedBodyFontCss
            ? { '--ov-body-font': resolvedBodyFontCss, '--ov-serif-font': resolvedBodyFontCss }
            : {}),
          ...(fontSizeScale !== 1 ? { fontSize: `${Math.round(fontSizeScale * 100)}%` } : {}),
        } as React.CSSProperties
      }
      className={`relative w-full ${
        isMobileFrame
          ? !isOpen
            ? 'h-full overflow-hidden'
            : 'flex min-h-full flex-col items-center justify-start'
          : 'flex min-h-[100dvh] flex-col items-center justify-start sm:px-4 sm:py-6'
      }`}
    >
      {/* MAIN PORTRAIT EDITORIAL SHEET (ALWAYS stable full height on desktop = 0px expansion jolt!) */}
      <div
        style={{
          background: 'linear-gradient(180deg, #FCF9F3 0%, #FAF5EB 50%, #F7F1E5 100%)',
        }}
        className={`relative w-full ${
          isMobileFrame
            ? !isOpen
              ? 'h-full overflow-hidden'
              : 'min-h-full overflow-x-clip'
            : 'min-h-[100dvh] max-w-[460px] overflow-x-clip sm:rounded-[26px] sm:border sm:border-[#E4DAC7] sm:shadow-[0_28px_80px_-24px_rgba(44,54,34,0.28)]'
        }`}
      >
        {/* Ultra-fine 350gsm Cotton Paper Fiber Micro-Grain */}
        <div
          aria-hidden="true"
          className="physical-paper-grain pointer-events-none absolute inset-0 z-[1] opacity-85"
        />

        {/* Delicate Falling Botanical Petals (paused while envelope is opening so 3D flap & Polaroids stay 60fps!) */}
        {!prefersReduced && isOpen && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[2] overflow-hidden"
          >
            {FLOATING_PETALS.map((petal, idx) => (
              <span
                key={idx}
                style={{
                  left: petal.left,
                  top: '-16px',
                  width: petal.size,
                  height: petal.size * 0.65,
                  backgroundColor: petal.color,
                  borderRadius: '70% 10% 70% 10%',
                  opacity: 0.65,
                  animation: `t2tCoverFall ${petal.dur} linear ${petal.delay} infinite`,
                }}
                className="absolute"
              />
            ))}
          </div>
        )}

        {/* ====================================================================
            SCENE 0: VIEWPORT-LOCKED OLIVE ENVELOPE OVERLAY + SILKY CROSS-DISSOLVE
            On live desktop, locked to viewport at exact top & width anchor of the sheet
            underneath so dissolve reveals Scene 1 at 1:1 scale with ZERO box-height jolt.
           ==================================================================== */}
        {!isOpen && (
          <div
            className={
              isMobileFrame
                ? 'absolute inset-0 z-50 h-full w-full overflow-hidden'
                : 'fixed inset-0 z-50 flex h-[100dvh] items-stretch justify-center overflow-hidden pb-[env(safe-area-inset-bottom)] sm:h-auto sm:px-4 sm:pt-6'
            }
            style={{
              pointerEvents: openPhase !== 'sealed' ? 'none' : 'auto',
              touchAction: 'none',
              overscrollBehavior: 'none',
            }}
          >
            <motion.section
              key="olive-closed-cover"
              initial={false}
              animate={{ opacity: isDissolving ? 0 : 1 }}
              transition={{
                duration: prefersReduced ? 0.16 : isDissolving ? 0.84 : 0.42,
                ease: [0.22, 1, 0.36, 1],
              }}
              onClick={() => onSelectEditSection?.('envelope')}
              style={{
                background: 'linear-gradient(180deg, #FCF9F3 0%, #FAF5EB 50%, #F7F1E5 100%)',
                willChange: 'opacity',
              }}
              className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-5 py-4 text-center ${
                isMobileFrame
                  ? ''
                  : 'max-w-[460px] sm:rounded-t-[26px] sm:border-x sm:border-t sm:border-[#E4DAC7] sm:shadow-[0_28px_80px_-24px_rgba(44,54,34,0.28)]'
              }`}
            >
              {/* Soft Studio Sunlight Vignette */}
              <div
                aria-hidden="true"
                className="physical-studio-sunbeam pointer-events-none absolute inset-0 z-0 opacity-75"
              />

              {/* Warm Golden Interior Light Bloom when Unsealing */}
              <motion.div
                aria-hidden="true"
                initial={false}
                animate={{
                  opacity: isFlapOpen ? 0.85 : 0,
                  scale: isRising ? 1.2 : isFlapOpen ? 0.96 : 0.65,
                }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  left: '50%',
                  top: '48%',
                  width: '320px',
                  height: '320px',
                  x: '-50%',
                  y: '-50%',
                  background:
                    'radial-gradient(circle, rgba(255, 248, 222, 0.72) 0%, rgba(230, 198, 128, 0.24) 44%, transparent 72%)',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute z-[3] rounded-full"
              />

              {/* Delicate Ivory Blossom & Sage Petals Drifting Softly When Bronze Seal Releases */}
              {isFlapOpen && !prefersReduced && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
                >
                  <motion.span
                    initial={{ scale: 0.55, opacity: 0.72 }}
                    animate={{ scale: 2.1, opacity: 0 }}
                    transition={{ duration: 0.92, ease: [0.22, 1, 0.36, 1] }}
                    style={{ willChange: 'transform, opacity' }}
                    className="absolute h-20 w-20 rounded-full border border-[#C9A86A]"
                  />
                  {OLIVE_OPENING_PETALS.map((petal, idx) => (
                    <motion.span
                      key={idx}
                      initial={{ x: 0, y: 4, scale: 0.35, rotate: 0, opacity: 0 }}
                      animate={{
                        x: petal.x,
                        y: petal.y,
                        scale: [0.35, 1, 0.72],
                        rotate: petal.rotate,
                        opacity: [0, 0.9, 0],
                      }}
                      transition={{
                        duration: 1.52,
                        delay: petal.delay,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      style={{
                        width: petal.size,
                        height: petal.size * 0.62,
                        backgroundColor: petal.color,
                        borderRadius: '72% 14% 72% 14%',
                        boxShadow: '0 2px 6px rgba(42,54,32,0.14)',
                        willChange: 'transform, opacity',
                      }}
                      className="absolute"
                    />
                  ))}
                </div>
              )}

              {effectiveGuestName && (
                <motion.p
                  animate={{ opacity: isFlapOpen ? 0 : 1, y: isFlapOpen ? -12 : 0 }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  style={{ fontFamily: SERIF_FONT }}
                  className="relative z-10 mb-4 text-sm italic tracking-wide text-[#5B694C] sm:text-base"
                >
                  Trân trọng kính mời{' '}
                  <strong className="font-semibold text-[#334426]">{effectiveGuestName}</strong>
                </motion.p>
              )}

              {/* 3D PHYSICAL OLIVE ENVELOPE STAGE (Pure GPU transform, zero layout shift) */}
              <motion.div
                role="button"
                tabIndex={0}
                aria-label="Chạm mở phong bì thiệp cưới"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenEnvelope();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenEnvelope();
                  }
                }}
                animate={{
                  y: isRising ? 34 : isFlapOpen ? 14 : 0,
                  scale: isRising ? 0.97 : 1,
                }}
                transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
                style={{ perspective: '1300px', willChange: 'transform' }}
                className="group relative z-10 w-full max-w-[300px] cursor-pointer select-none sm:max-w-[320px]"
              >
                {/* Ground Tabletop Contact Shadow */}
                <div
                  aria-hidden="true"
                  style={{
                    background:
                      'radial-gradient(ellipse at center, rgba(36, 46, 26, 0.42) 0%, rgba(36, 46, 26, 0.14) 55%, transparent 76%)',
                    filter: 'blur(8px)',
                  }}
                  className="pointer-events-none absolute -bottom-3.5 inset-x-4 h-6 rounded-full"
                />

                {/* Envelope Base Cavity */}
                <div
                  style={{
                    aspectRatio: '1.52 / 1',
                    background:
                      'linear-gradient(155deg, #3D502E 0%, #324324 60%, #26351A 100%)',
                    boxShadow:
                      '0 20px 44px -12px rgba(34, 46, 24, 0.48), inset 0 18px 26px -10px rgba(14,22,8,0.42)',
                  }}
                  className="relative w-full overflow-visible rounded-[4px]"
                >
                  {/* 1. TOP TRIANGULAR FLAP — Smooth 60fps 3D hinge (NO animated drop-shadow!) */}
                  <motion.div
                    initial={false}
                    animate={{ rotateX: isFlapOpen ? 180 : 0 }}
                    transition={{ duration: 1.18, ease: [0.22, 1, 0.36, 1] }}
                    style={{
                      transformOrigin: '50% 0%',
                      transformStyle: 'preserve-3d',
                      backfaceVisibility: 'visible',
                      WebkitBackfaceVisibility: 'visible',
                      zIndex: flapBehind ? 2 : 25,
                      willChange: 'transform',
                    }}
                    className="pointer-events-none absolute inset-x-0 top-0 h-[62%]"
                  >
                    <svg viewBox="0 0 330 136" className="h-full w-full" aria-hidden="true">
                      <defs>
                        <linearGradient id="ov-top" x1="0.5" y1="0" x2="0.5" y2="1">
                          <stop offset="0%" stopColor="#5E7549" />
                          <stop offset="68%" stopColor="#4A5F38" />
                          <stop offset="100%" stopColor="#3B4D2B" />
                        </linearGradient>
                      </defs>
                      <polygon points="0,0 330,0 165,134" fill="rgba(16, 24, 10, 0.24)" />
                      <polygon points="0,0 330,0 165,130" fill="url(#ov-top)" />
                      <line
                        x1="2"
                        y1="1"
                        x2="328"
                        y2="1"
                        stroke="rgba(255,255,255,0.26)"
                        strokeWidth="1.5"
                      />
                    </svg>
                  </motion.div>

                  {/* 2. RISING INTERIOR ITEMS (Hidden inside pocket until Beat 2, then glide smoothly!) */}
                  {/* 2A. Glossy Black Vinyl Record peeking out right */}
                  <motion.div
                    initial={false}
                    animate={
                      isRising
                        ? { opacity: 1, x: 20, y: -56, rotate: 24, scale: 1 }
                        : { opacity: 0, x: -20, y: 16, rotate: -48, scale: 0.78 }
                    }
                    transition={{ duration: 1.48, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                    style={{ willChange: 'transform, opacity' }}
                    className="pointer-events-none absolute right-2 top-0 z-[6]"
                  >
                    <VinylRecordDisc photoUrl={photoHero} size={102} spinning={isRising} />
                  </motion.div>

                  {/* 2B. Left Botanical Olive Fern Sprig */}
                  <motion.div
                    initial={false}
                    animate={
                      isRising
                        ? { opacity: 1, x: -16, y: -30, rotate: -16 }
                        : { opacity: 0, x: 8, y: 18, rotate: 0 }
                    }
                    transition={{ duration: 1.38, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    style={{ willChange: 'transform, opacity' }}
                    className="pointer-events-none absolute left-0 top-2 z-[12]"
                  >
                    <OliveFernSprig className="w-14" />
                  </motion.div>

                  {/* 2C. Two Angled Polaroid Couple Portraits Rising From Inside the Envelope */}
                  <motion.div
                    initial={false}
                    animate={
                      isRising
                        ? { opacity: 1, y: -88, rotate: -8, scale: 1 }
                        : { opacity: 0, y: 12, rotate: -1, scale: 0.84 }
                    }
                    transition={{ duration: 1.48, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
                    style={{ willChange: 'transform, opacity' }}
                    className="pointer-events-none absolute left-[11%] top-4 z-[10] w-[42%] bg-white p-1.5 pb-3.5 shadow-[0_14px_26px_-8px_rgba(24,32,18,0.4)]"
                  >
                    <div className="aspect-[3/3.4] w-full overflow-hidden bg-[#EAE5DC]">
                      <img
                        data-image-asset="groom-avatar"
                        src={photoGroom}
                        alt={card.groom.shortName}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  </motion.div>

                  <motion.div
                    initial={false}
                    animate={
                      isRising
                        ? { opacity: 1, y: -82, rotate: 7, scale: 1 }
                        : { opacity: 0, y: 14, rotate: 1, scale: 0.84 }
                    }
                    transition={{ duration: 1.48, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                    style={{ willChange: 'transform, opacity' }}
                    className="pointer-events-none absolute right-[11%] top-4 z-[11] w-[42%] bg-white p-1.5 pb-3.5 shadow-[0_14px_26px_-8px_rgba(24,32,18,0.4)]"
                  >
                    <div className="aspect-[3/3.4] w-full overflow-hidden bg-[#EAE5DC]">
                      <img
                        data-image-asset="bride-avatar"
                        src={photoBride}
                        alt={card.bride.shortName}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  </motion.div>

                  {/* 2D. Torn-Edge Cream "SAVE THE DATE" Paper Slip Rising Out */}
                  <motion.div
                    initial={false}
                    animate={
                      isRising
                        ? { opacity: 1, y: -26, rotate: -7, scale: 1 }
                        : { opacity: 0, y: 24, rotate: 0, scale: 0.9 }
                    }
                    transition={{ duration: 0.9, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    style={{
                      background: 'linear-gradient(175deg, #FFFDF8 0%, #F4ECE0 100%)',
                      clipPath:
                        'polygon(0% 5%, 5% 0%, 12% 4%, 20% 0%, 28% 3%, 38% 1%, 48% 4%, 58% 0%, 68% 3%, 78% 0%, 88% 3%, 96% 0%, 100% 8%, 99% 95%, 92% 100%, 80% 96%, 68% 100%, 54% 96%, 40% 100%, 24% 96%, 10% 100%, 2% 96%)',
                      boxShadow: '0 10px 22px -6px rgba(38, 32, 20, 0.3)',
                      willChange: 'transform, opacity',
                    }}
                    className="pointer-events-none absolute inset-x-[9%] top-5 z-[14] px-3 py-3 text-center"
                  >
                    <p
                      style={{ fontFamily: SERIF_FONT }}
                      className="text-base font-medium uppercase tracking-[0.2em] text-[#5B4F3B]"
                    >
                      {data.saveTheDateLabel}
                    </p>
                    <p
                      style={{ fontFamily: SERIF_FONT }}
                      className="text-lg font-semibold tracking-[0.14em] text-[#3F4F31]"
                    >
                      {calendar.dotted}
                    </p>
                  </motion.div>

                  {/* 3. FRONT FOLDED OLIVE POCKET (z-20 so rising Polaroids visibly emerge FROM INSIDE it!) */}
                  <svg
                    viewBox="0 0 330 218"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 h-full w-full"
                  >
                    <defs>
                      <linearGradient id="ov-left" x1="0" y1="0" x2="1" y2="0.6">
                        <stop offset="0%" stopColor="#586F44" />
                        <stop offset="100%" stopColor="#415531" />
                      </linearGradient>
                      <linearGradient id="ov-right" x1="1" y1="0" x2="0" y2="0.6">
                        <stop offset="0%" stopColor="#4E643B" />
                        <stop offset="100%" stopColor="#3B4E2C" />
                      </linearGradient>
                      <linearGradient id="ov-bottom" x1="0.5" y1="0" x2="0.5" y2="1">
                        <stop offset="0%" stopColor="#566D42" />
                        <stop offset="100%" stopColor="#3F5230" />
                      </linearGradient>
                    </defs>
                    <polygon points="0,0 165,120 0,218" fill="url(#ov-left)" />
                    <polygon points="330,0 165,120 330,218" fill="url(#ov-right)" />
                    <polygon points="0,218 165,96 330,218" fill="rgba(22,30,14,0.18)" />
                    <polygon points="0,218 165,100 330,218" fill="url(#ov-bottom)" />
                    <polyline
                      points="0,218 165,100 330,218"
                      fill="none"
                      stroke="rgba(220,234,202,0.18)"
                      strokeWidth="1.2"
                    />
                  </svg>

                  {/* 4. TUCKED WHITE GARDENIA BLOSSOM SPRIG */}
                  <motion.div
                    initial={false}
                    animate={
                      isRising
                        ? { y: 10, x: -3, rotate: -14, opacity: 0.96 }
                        : { y: 0, x: 0, rotate: -18, opacity: 1 }
                    }
                    transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                    style={{ willChange: 'transform, opacity' }}
                    className="pointer-events-none absolute left-[24%] top-[44%] z-30"
                  >
                    <WhiteGardeniaSprig className="w-15" />
                  </motion.div>

                  {/* 5. CENTER EMBOSSED ANTIQUE BRONZE WAX SEAL */}
                  <motion.div
                    initial={false}
                    animate={
                      isRising
                        ? { scale: 0.9, y: 15, rotate: 0, opacity: 0.96 }
                        : isFlapOpen
                          ? { scale: 1.09, y: 4, rotate: -6, opacity: 1 }
                          : { scale: [1, 1.045, 1], y: 0, rotate: 0, opacity: 1 }
                    }
                    transition={
                      isFlapOpen
                        ? { duration: 0.52, ease: [0.22, 1, 0.36, 1] }
                        : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
                    }
                    style={{ willChange: 'transform, opacity' }}
                    className="absolute left-1/2 top-[56%] z-40 -translate-x-1/2 -translate-y-1/2"
                  >
                    <BotanicalBronzeWaxSeal initials={initials} size={62} />
                  </motion.div>
                </div>
              </motion.div>

              {/* Couple Names Blooming During Rising Phase / Open CTA While Sealed */}
              <div className="relative z-10 mt-7 flex min-h-[96px] flex-col items-center justify-start">
                {isRising ? (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-4 flex flex-col items-center"
                  >
                    <p
                      style={{ fontFamily: SCRIPT_FONT }}
                      className="text-[32px] leading-tight text-[#2E3826]"
                    >
                      {card.groom.shortName} <span className="text-[#8D713E]">–</span>{' '}
                      {card.bride.shortName}
                    </p>
                    <p
                      style={{ fontFamily: SERIF_FONT }}
                      className="mt-0.5 text-xl font-medium tracking-[0.14em] text-[#435235]"
                    >
                      {calendar.dotted}
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    animate={{ opacity: isFlapOpen ? 0 : 1, y: isFlapOpen ? 8 : 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex flex-col items-center"
                  >
                    <p className="text-[10.5px] font-medium uppercase tracking-[0.24em] text-[#66725B]">
                      —{' '}
                      <InlineEditableText
                        value={data.envelopeHintText}
                        onCommit={
                          onInlinePatchOlive
                            ? (v) => onInlinePatchOlive({ envelopeHintText: v })
                            : undefined
                        }
                        ariaLabel="Dòng hướng dẫn mở phong bì"
                      />{' '}
                      —
                    </p>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenEnvelope();
                      }}
                      className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#475C37]/35 bg-[#475C37] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FAF6EE] shadow-[0_12px_26px_-10px_rgba(52,71,39,0.55)] transition hover:brightness-110 active:scale-[0.97]"
                    >
                      <span>Mở thiệp mời</span>
                    </button>
                  </motion.div>
                )}
              </div>
            </motion.section>
          </div>
        )}

        {/* ====================================================================
            OPENED FULL SCROLLABLE WEDDING INVITATION (8 SEAMLESS SCENES)
            Pre-mounted underneath the viewport-locked cover for 0px desktop jolt!
           ==================================================================== */}
        <div
          aria-hidden={!isOpen}
          className={`relative z-10 flex w-full flex-col items-center pb-10 ${
            !isOpen && !isDissolving
              ? 'pointer-events-none invisible opacity-0 select-none'
              : !isOpen
                ? 'pointer-events-none select-none'
                : ''
          }`}
        >
              {/* --------------------------------------------------------------
                  SCENE 1: OPENED OLIVE ENVELOPE + 2 POLAROIDS + VINYL + TORN NOTE
                 -------------------------------------------------------------- */}
              <section
                onClick={() => onSelectEditSection?.('hero')}
                className="relative flex w-full flex-col items-center px-5 pb-6 pt-8 text-center"
              >
                <div className="relative mx-auto mt-2 w-full max-w-[332px] pt-[126px]">
                  {/* Opened Olive Triangular Top Flap Behind Polaroids */}
                  <div
                    aria-hidden="true"
                    style={{
                      clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
                      background:
                        'linear-gradient(180deg, #3D502E 0%, #4E653C 78%, #344526 100%)',
                    }}
                    className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[132px] shadow-md"
                  />

                  {/* Peeking Glossy Black Vinyl Record on Right */}
                  <BespokeDraggableItem
                    slotId="ov-vinyl-peek"
                    label="Đĩa than sau phong bì"
                    baseZIndex={5}
                    controls={effectiveLayerControls}
                    className="absolute -right-3 top-[50px]"
                  >
                    <VinylRecordDisc
                      photoUrl={photoHero}
                      size={112}
                      spinning={isMusicPlaying}
                      onClick={layerControls?.enabled ? undefined : toggleMusic}
                    />
                  </BespokeDraggableItem>

                  {/* Left Botanical Olive Fern Sprig */}
                  <BespokeDraggableItem
                    slotId="ov-fern-sprig"
                    label="Nhành lá Ô-liu"
                    baseZIndex={20}
                    baseRotateDeg={-14}
                    controls={effectiveLayerControls}
                    className="pointer-events-none absolute -left-5 top-[82px]"
                  >
                    <OliveFernSprig className="w-16 drop-shadow-sm" />
                  </BespokeDraggableItem>

                  {/* Two Angled Polaroid Portraits Emerging from Inside the Envelope */}
                  <div className="relative z-10 -mt-[86px] flex items-end justify-center px-4">
                    <BespokeDraggableItem
                      slotId="ov-polaroid-groom"
                      label="Ảnh Polaroid Chú rể"
                      baseZIndex={10}
                      baseRotateDeg={-7}
                      isPhoto
                      controls={effectiveLayerControls}
                      className="w-[49%] bg-white p-1.5 pb-4 shadow-[0_12px_26px_-8px_rgba(32,38,24,0.34)]"
                    >
                      <InlinePhotoFrame
                        src={photoGroom}
                        alt={card.groom.shortName}
                        slotKey="groomAvatar"
                        onUpload={onDirectUploadOlivePhoto}
                        disableUpload={Boolean(layerControls?.enabled)}
                        photoOverride={resolvedOverrides['ov-polaroid-groom']}
                        uploading={uploadingPhotoSlot === 'groomAvatar'}
                        onZoom={setLightboxUrl}
                        className="aspect-[3/3.4] w-full bg-[#EAE5DC]"
                        imgClassName="h-full w-full"
                      />
                    </BespokeDraggableItem>
                    <BespokeDraggableItem
                      slotId="ov-polaroid-bride"
                      label="Ảnh Polaroid Cô dâu"
                      baseZIndex={12}
                      baseRotateDeg={7}
                      isPhoto
                      controls={effectiveLayerControls}
                      className="-ml-3 w-[49%] bg-white p-1.5 pb-4 shadow-[0_14px_28px_-8px_rgba(32,38,24,0.36)]"
                    >
                      <InlinePhotoFrame
                        src={photoBride}
                        alt={card.bride.shortName}
                        slotKey="brideAvatar"
                        onUpload={onDirectUploadOlivePhoto}
                        disableUpload={Boolean(layerControls?.enabled)}
                        photoOverride={resolvedOverrides['ov-polaroid-bride']}
                        uploading={uploadingPhotoSlot === 'brideAvatar'}
                        onZoom={setLightboxUrl}
                        className="aspect-[3/3.4] w-full bg-[#EAE5DC]"
                        imgClassName="h-full w-full"
                      />
                    </BespokeDraggableItem>
                  </div>

                  {/* Torn-Edge Cream Paper "SAVE THE DATE" Note Rising Out */}
                  <BespokeDraggableItem
                    slotId="ov-save-date-note"
                    label="Thẻ Save The Date"
                    baseZIndex={22}
                    baseRotateDeg={-8}
                    controls={effectiveLayerControls}
                    style={{
                      background: 'linear-gradient(175deg, #FFFDF8 0%, #F4ECE0 100%)',
                      clipPath:
                        'polygon(0% 4%, 4% 0%, 10% 3%, 17% 0%, 24% 3%, 33% 1%, 41% 4%, 52% 0%, 62% 3%, 72% 0%, 82% 3%, 91% 0%, 97% 4%, 100% 10%, 99% 96%, 94% 100%, 84% 97%, 72% 100%, 58% 97%, 44% 100%, 28% 97%, 14% 100%, 3% 97%, 0% 92%)',
                      boxShadow: '0 10px 22px -6px rgba(38, 32, 20, 0.28)',
                    }}
                    className="relative mx-auto -mt-8 w-[84%] px-4 py-4 text-center"
                  >
                    <p
                      style={{ fontFamily: SERIF_FONT }}
                      className="text-lg font-medium uppercase tracking-[0.2em] text-[#5B4F3B] sm:text-xl"
                    >
                      <InlineEditableText
                        value={data.saveTheDateLabel}
                        onCommit={
                          onInlinePatchOlive && !layerControls?.enabled
                            ? (v) => onInlinePatchOlive({ saveTheDateLabel: v })
                            : undefined
                        }
                        ariaLabel="Nhãn Save The Date"
                      />
                    </p>
                    <p
                      style={{ fontFamily: SERIF_FONT }}
                      className="mt-0.5 text-xl font-semibold tracking-[0.14em] text-[#3F4F31]"
                    >
                      {calendar.dotted}
                    </p>
                    {effectiveGuestName && (
                      <p className="mt-1.5 text-[10px] font-medium tracking-[0.06em] text-[#475639]">
                        Kính mời:{' '}
                        <strong className="font-semibold text-[#2E3826]">{effectiveGuestName}</strong>
                      </p>
                    )}
                  </BespokeDraggableItem>

                  {/* Front Moss-Olive Pocket Overlay */}
                  <div
                    style={{
                      background:
                        'linear-gradient(155deg, #4E653C 0%, #435733 56%, #344726 100%)',
                      boxShadow: '0 22px 40px -14px rgba(32, 44, 22, 0.45)',
                    }}
                    className="relative z-30 -mt-10 h-[142px] w-full overflow-visible rounded-b-[4px]"
                  >
                    <svg
                      viewBox="0 0 332 142"
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden rounded-b-[4px]"
                    >
                      <polygon points="0,0 166,86 0,142" fill="#526940" />
                      <polygon points="332,0 166,86 332,142" fill="#465C36" />
                      <polygon points="0,142 166,64 332,142" fill="#587045" />
                      <polyline
                        points="0,142 166,64 332,142"
                        fill="none"
                        stroke="rgba(255,255,255,0.16)"
                        strokeWidth="1"
                      />
                    </svg>
                    {/* Tucked White Blossom + Bronze Wax Seal on Pocket Front */}
                    <BespokeDraggableItem
                      slotId="ov-gardenia-flower"
                      label="Bông hoa trắng"
                      baseZIndex={15}
                      baseRotateDeg={-16}
                      controls={effectiveLayerControls}
                      className="pointer-events-none absolute left-[24%] top-[24%]"
                    >
                      <WhiteGardeniaSprig className="w-14" />
                    </BespokeDraggableItem>
                    <BespokeDraggableItem
                      slotId="ov-wax-seal"
                      label="Con dấu sáp"
                      baseZIndex={22}
                      controls={effectiveLayerControls}
                      className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2"
                    >
                      <BotanicalBronzeWaxSeal initials={initials} size={56} />
                    </BespokeDraggableItem>
                  </div>
                </div>

                {/* Couple Script Names + Dotted Date + Botanical Stem Divider */}
                <div className="mt-7 flex flex-col items-center">
                  <h1
                    style={{ fontFamily: SCRIPT_FONT }}
                    className="flex flex-wrap items-center justify-center gap-x-2 text-[clamp(26px,7.5vw,40px)] leading-tight text-[#2E3826]"
                  >
                    <InlineEditableText
                      value={card.groom.shortName}
                      onCommit={
                        onInlinePatchCouple
                          ? (v) => onInlinePatchCouple({ groomName: v })
                          : undefined
                      }
                      className="whitespace-nowrap"
                      ariaLabel="Tên chú rể"
                    />
                    <span className="text-[#8D713E]">–</span>
                    <InlineEditableText
                      value={card.bride.shortName}
                      onCommit={
                        onInlinePatchCouple
                          ? (v) => onInlinePatchCouple({ brideName: v })
                          : undefined
                      }
                      className="whitespace-nowrap"
                      ariaLabel="Tên cô dâu"
                    />
                  </h1>
                  <p
                    style={{ fontFamily: SERIF_FONT }}
                    className="mt-1 text-2xl font-medium tracking-[0.14em] text-[#435235]"
                  >
                    {calendar.dotted}
                  </p>
                  <div className="mt-3 flex items-center justify-center">
                    <WhiteGardeniaSprig className="w-16" />
                  </div>
                </div>
              </section>

              {/* --------------------------------------------------------------
                  SCENE 2: INTERACTIVE SPINNING VINYL MUSIC PLAYER
                 -------------------------------------------------------------- */}
              <section
                onClick={() => onSelectEditSection?.('envelope')}
                className="flex w-full flex-col items-center px-6 py-7 text-center"
              >
                <VinylRecordDisc
                  photoUrl={photoHero}
                  size={168}
                  spinning={isMusicPlaying}
                  onClick={toggleMusic}
                />

                <p className="mt-4 max-w-[300px] truncate text-sm font-semibold tracking-wide text-[#3D4634]">
                  {displayedTrackTitle}
                </p>
                {matchedBuiltInTrack?.artist && effectiveTrackId !== 'custom' && (
                  <p className="mt-0.5 text-[11px] text-[#7D776A]">{matchedBuiltInTrack.artist}</p>
                )}

                {/* Live Interactive Scrub Bar */}
                <div className="mt-3 w-full max-w-[270px]">
                  <div
                    role="slider"
                    aria-label="Tiến độ bài hát"
                    aria-valuemin={0}
                    aria-valuemax={Math.round(totalDurationSec)}
                    aria-valuenow={Math.round(realTimeSec)}
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      const rect = e.currentTarget.getBoundingClientRect();
                      if (rect.width <= 0) return;
                      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                      const targetSec = ratio * totalDurationSec;
                      musicPlayer.seekTo(targetSec);
                      setRealTimeSec(targetSec);
                    }}
                    className="relative h-2 w-full cursor-pointer py-0.5"
                  >
                    <div className="relative h-1 w-full rounded-full bg-[#DDD5C7]">
                      <div
                        style={{ width: `${progressPct}%` }}
                        className="h-full rounded-full bg-[#4A5E39] transition-all duration-300"
                      />
                      <span
                        style={{ left: `${progressPct}%` }}
                        className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#4A5E39] shadow"
                      />
                    </div>
                  </div>
                  <div className="mt-1.5 flex items-center justify-center gap-2 text-[11px] tabular-nums text-[#7C7568]">
                    <span>
                      {elapsedDisplay} / {totalDurationDisplay}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLikedTrack((l) => !l);
                      }}
                      aria-label="Yêu thích bài hát"
                      className="cursor-pointer transition hover:scale-110"
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${
                          likedTrack ? 'fill-[#4A5E39] text-[#4A5E39]' : 'text-[#8C8477]'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Audio Player Controls */}
                <div className="mt-3 flex items-center justify-center gap-5 text-[#2E3626]">
                  <Shuffle className="h-4 w-4 opacity-50" />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      cyclePlaylistTrack(-1);
                    }}
                    aria-label="Bài trước"
                    className="cursor-pointer rounded-full p-1.5 transition hover:bg-[#4A5E39]/10 active:scale-95"
                  >
                    <SkipBack className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMusic();
                    }}
                    aria-label={isMusicPlaying ? 'Tạm dừng nhạc' : 'Phát nhạc cưới'}
                    className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#2E3826] text-[#FAF6EE] shadow-md transition hover:scale-105 active:scale-95"
                  >
                    {isMusicPlaying ? (
                      <Pause className="h-4 w-4 fill-current" />
                    ) : (
                      <Play className="ml-0.5 h-4 w-4 fill-current" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      cyclePlaylistTrack(1);
                    }}
                    aria-label="Bài tiếp theo"
                    className="cursor-pointer rounded-full p-1.5 transition hover:bg-[#4A5E39]/10 active:scale-95"
                  >
                    <SkipForward className="h-4 w-4" />
                  </button>
                  <Repeat className="h-4 w-4 opacity-50" />
                </div>
              </section>

              {/* --------------------------------------------------------------
                  SCENE 3: "THIỆP MỜI CƯỚI" OLIVE PILL + SECOND ENVELOPE COLLAGE
                 -------------------------------------------------------------- */}
              <section
                onClick={() => onSelectEditSection?.('hero')}
                className="flex w-full flex-col items-center px-6 py-4 text-center"
              >
                <div className="relative flex w-full max-w-[300px] flex-col items-center pt-5">
                  <div className="pointer-events-none absolute top-0 z-10">
                    <WhiteGardeniaSprig className="w-16" />
                  </div>
                  <div
                    style={{
                      background:
                        'linear-gradient(135deg, #526A40 0%, #415631 60%, #354727 100%)',
                      boxShadow: '0 14px 28px -12px rgba(45, 62, 32, 0.55)',
                    }}
                    className="w-full rounded-full px-6 py-3.5 text-center"
                  >
                    <p
                      style={{ fontFamily: SCRIPT_FONT }}
                      className="text-[28px] leading-none text-[#FAF6EE]"
                    >
                      <InlineEditableText
                        value={data.pillTitleText}
                        onCommit={
                          onInlinePatchOlive
                            ? (v) => onInlinePatchOlive({ pillTitleText: v })
                            : undefined
                        }
                        ariaLabel="Tiêu đề Thiệp Mời Cưới"
                      />
                    </p>
                  </div>
                </div>

                {/* Second Opened Olive Envelope Pocket with 2 Tilted Ceremony Polaroids */}
                <div className="relative mx-auto mt-10 w-full max-w-[310px] pt-16">
                  {/* Open Back Triangle */}
                  <div
                    aria-hidden="true"
                    style={{
                      clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
                      background: '#3F532F',
                    }}
                    className="pointer-events-none absolute inset-x-0 top-0 h-20"
                  />
                  {/* Two Ceremony Polaroids */}
                  <div className="relative z-10 -mt-10 flex items-center justify-center px-3">
                    <BespokeDraggableItem
                      slotId="ov-ceremony-photo-1"
                      label="Ảnh lễ cưới 1"
                      baseZIndex={10}
                      baseRotateDeg={-7}
                      isPhoto
                      controls={effectiveLayerControls}
                      className="w-[50%] bg-white p-1.5 pb-4 shadow-[0_12px_24px_-8px_rgba(32,38,24,0.3)]"
                    >
                      <InlinePhotoFrame
                        src={galleryPhotos[0]}
                        alt="Ảnh cưới 1"
                        slotKey="gallery:0"
                        onUpload={onDirectUploadOlivePhoto}
                        disableUpload={Boolean(layerControls?.enabled)}
                        photoOverride={resolvedOverrides['ov-ceremony-photo-1']}
                        uploading={uploadingPhotoSlot === 'gallery:0'}
                        onZoom={setLightboxUrl}
                        className="aspect-[3/3.4] w-full bg-[#EAE5DC]"
                      />
                    </BespokeDraggableItem>
                    <BespokeDraggableItem
                      slotId="ov-ceremony-photo-2"
                      label="Ảnh lễ cưới 2"
                      baseZIndex={12}
                      baseRotateDeg={7}
                      isPhoto
                      controls={effectiveLayerControls}
                      className="-ml-2 w-[50%] bg-white p-1.5 pb-4 shadow-[0_12px_24px_-8px_rgba(32,38,24,0.3)]"
                    >
                      <InlinePhotoFrame
                        src={galleryPhotos[1]}
                        alt="Ảnh cưới 2"
                        slotKey="gallery:1"
                        onUpload={onDirectUploadOlivePhoto}
                        disableUpload={Boolean(layerControls?.enabled)}
                        photoOverride={resolvedOverrides['ov-ceremony-photo-2']}
                        uploading={uploadingPhotoSlot === 'gallery:1'}
                        onZoom={setLightboxUrl}
                        className="aspect-[3/3.4] w-full bg-[#EAE5DC]"
                      />
                    </BespokeDraggableItem>
                  </div>
                  {/* Front Olive Envelope Pocket */}
                  <div
                    style={{
                      background:
                        'linear-gradient(155deg, #4B623A 0%, #3C502E 62%, #314224 100%)',
                    }}
                    className="relative z-20 -mt-9 h-[118px] w-full overflow-hidden rounded-b-[12px] shadow-[0_18px_36px_-14px_rgba(30,42,20,0.45)]"
                  >
                    <svg viewBox="0 0 310 118" className="h-full w-full" aria-hidden="true">
                      <polygon points="0,0 155,74 0,118" fill="#51683F" />
                      <polygon points="310,0 155,74 310,118" fill="#435833" />
                      <polygon points="0,118 155,54 310,118" fill="#566E43" />
                    </svg>
                  </div>
                </div>
              </section>

              {/* --------------------------------------------------------------
                  SCENE 4: WAX-SEALED FORMAL WEDDING ANNOUNCEMENT CARD
                 -------------------------------------------------------------- */}
              <section
                onClick={() => onSelectEditSection?.('story')}
                className="relative mt-10 w-full px-5"
              >
                <div className="relative mx-auto rounded-[16px] border border-[#E6DEC8] bg-[#FFFDF9] px-5 pb-8 pt-12 text-center shadow-[0_16px_42px_-16px_rgba(44,54,34,0.2)]">
                  {/* Top Overlapping Wax Seal Crest */}
                  <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
                    <BotanicalBronzeWaxSeal initials={initials} size={60} />
                  </div>

                  <p className="whitespace-pre-line text-[11px] font-semibold uppercase leading-relaxed tracking-[0.22em] text-[#5B684E]">
                    <InlineEditableText
                      value={data.announcementEyebrow}
                      multiline
                      onCommit={
                        onInlinePatchOlive
                          ? (v) => onInlinePatchOlive({ announcementEyebrow: v })
                          : undefined
                      }
                      ariaLabel="Lời báo tin lễ thành hôn"
                    />
                  </p>

                  {/* Flowing Vertical Calligraphy Couple Names */}
                  <div className="my-5 flex flex-col items-center">
                    <h2
                      style={{ fontFamily: SCRIPT_FONT }}
                      className="text-[40px] leading-tight text-[#2B3523]"
                    >
                      <InlineEditableText
                        value={card.groom.shortName}
                        onCommit={
                          onInlinePatchCouple
                            ? (v) => onInlinePatchCouple({ groomName: v })
                            : undefined
                        }
                        ariaLabel="Tên chú rể trong thiệp báo tin"
                      />
                    </h2>
                    <span
                      style={{ fontFamily: SCRIPT_FONT }}
                      className="my-0.5 text-2xl text-[#9A7438]"
                    >
                      &amp;
                    </span>
                    <h2
                      style={{ fontFamily: SCRIPT_FONT }}
                      className="text-[40px] leading-tight text-[#2B3523]"
                    >
                      <InlineEditableText
                        value={card.bride.shortName}
                        onCommit={
                          onInlinePatchCouple
                            ? (v) => onInlinePatchCouple({ brideName: v })
                            : undefined
                        }
                        ariaLabel="Tên cô dâu trong thiệp báo tin"
                      />
                    </h2>
                  </div>

                  {/* Two-Column Family Parents Block (NHÀ TRAI & NHÀ GÁI) */}
                  <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#ECE4D4] pt-5 text-center">
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6A785B]">
                        NHÀ TRAI
                      </p>
                      <p className="text-balance text-[clamp(10.5px,2.9vw,11.5px)] font-bold uppercase leading-snug text-[#2F3927]">
                        <InlineEditableText
                          value={card.groom.fatherName}
                          onCommit={
                            onInlinePatchFamily
                              ? (v) => onInlinePatchFamily({ side: 'groom', fatherName: v })
                              : undefined
                          }
                          ariaLabel="Bố chú rể"
                        />
                      </p>
                      <p className="text-balance text-[clamp(10.5px,2.9vw,11.5px)] font-bold uppercase leading-snug text-[#2F3927]">
                        <InlineEditableText
                          value={card.groom.motherName}
                          onCommit={
                            onInlinePatchFamily
                              ? (v) => onInlinePatchFamily({ side: 'groom', motherName: v })
                              : undefined
                          }
                          ariaLabel="Mẹ chú rể"
                        />
                      </p>
                      <p className="pt-0.5 text-[10.5px] leading-snug text-[#706A5E]">
                        <InlineEditableText
                          value={card.groom.familyAddress}
                          multiline
                          onCommit={
                            onInlinePatchFamily
                              ? (v) => onInlinePatchFamily({ side: 'groom', familyAddress: v })
                              : undefined
                          }
                          ariaLabel="Địa chỉ nhà trai"
                        />
                      </p>
                    </div>

                    <div className="space-y-1 border-l border-[#ECE4D4] pl-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6A785B]">
                        NHÀ GÁI
                      </p>
                      <p className="text-balance text-[clamp(10.5px,2.9vw,11.5px)] font-bold uppercase leading-snug text-[#2F3927]">
                        <InlineEditableText
                          value={card.bride.fatherName}
                          onCommit={
                            onInlinePatchFamily
                              ? (v) => onInlinePatchFamily({ side: 'bride', fatherName: v })
                              : undefined
                          }
                          ariaLabel="Bố cô dâu"
                        />
                      </p>
                      <p className="text-balance text-[clamp(10.5px,2.9vw,11.5px)] font-bold uppercase leading-snug text-[#2F3927]">
                        <InlineEditableText
                          value={card.bride.motherName}
                          onCommit={
                            onInlinePatchFamily
                              ? (v) => onInlinePatchFamily({ side: 'bride', motherName: v })
                              : undefined
                          }
                          ariaLabel="Mẹ cô dâu"
                        />
                      </p>
                      <p className="pt-0.5 text-[10.5px] leading-snug text-[#706A5E]">
                        <InlineEditableText
                          value={card.bride.familyAddress}
                          multiline
                          onCommit={
                            onInlinePatchFamily
                              ? (v) => onInlinePatchFamily({ side: 'bride', familyAddress: v })
                              : undefined
                          }
                          ariaLabel="Địa chỉ nhà gái"
                        />
                      </p>
                    </div>
                  </div>

                  {/* Ornamental Divider + Ceremony Date */}
                  <div className="my-5 flex items-center justify-center gap-3 opacity-70">
                    <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#B8A88A]" />
                    <span className="text-xs text-[#8E7342]">❦</span>
                    <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#B8A88A]" />
                  </div>

                  <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#5B684E]">
                    <InlineEditableText
                      value={data.ceremonySectionLabel}
                      onCommit={
                        onInlinePatchOlive
                          ? (v) => onInlinePatchOlive({ ceremonySectionLabel: v })
                          : undefined
                      }
                      ariaLabel="Tiêu đề Lễ Thành Hôn"
                    />
                  </p>
                  <p className="mt-1.5 text-2xl font-extrabold tracking-[0.12em] text-[#283320]">
                    {calendar.dotted}
                  </p>
                  <p className="mt-1 text-[11px] italic text-[#736D60]">
                    ({card.lunarDateDisplay})
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#4A593C]">
                    <InlineEditableText
                      value={data.ceremonyTimeLine}
                      onCommit={
                        onInlinePatchOlive
                          ? (v) => onInlinePatchOlive({ ceremonyTimeLine: v })
                          : undefined
                      }
                      ariaLabel="Giờ lễ thành hôn"
                    />
                  </p>
                </div>
              </section>

              {/* --------------------------------------------------------------
                  SCENE 5: RECEPTION EVENT CARD ("TIỆC MỪNG LỄ THÀNH HÔN")
                 -------------------------------------------------------------- */}
              <section
                onClick={() => onSelectEditSection?.('venue')}
                className="mt-6 w-full px-5"
              >
                <div className="rounded-[18px] border border-[#DDD4C1] bg-[#FFFDF8] p-6 text-center shadow-[0_14px_34px_-16px_rgba(44,54,34,0.16)]">
                  <p
                    style={{ fontFamily: SERIF_FONT }}
                    className="text-lg font-semibold uppercase tracking-[0.18em] text-[#415333]"
                  >
                    <InlineEditableText
                      value={data.receptionSectionLabel}
                      onCommit={
                        onInlinePatchOlive
                          ? (v) => onInlinePatchOlive({ receptionSectionLabel: v })
                          : undefined
                      }
                      ariaLabel="Tiêu đề Tiệc Mừng"
                    />
                  </p>
                  <p className="mt-2 text-xs font-medium text-[#5F6954]">
                    <InlineEditableText
                      value={data.receptionTimeLine}
                      onCommit={
                        onInlinePatchOlive
                          ? (v) => onInlinePatchOlive({ receptionTimeLine: v })
                          : undefined
                      }
                      ariaLabel="Giờ tiệc mừng"
                    />
                  </p>
                  <p className="mt-2 text-[26px] font-extrabold tracking-[0.12em] text-[#283320]">
                    <InlineEditableText
                      value={data.receptionDateLine}
                      onCommit={
                        onInlinePatchOlive
                          ? (v) => onInlinePatchOlive({ receptionDateLine: v })
                          : undefined
                      }
                      ariaLabel="Ngày tiệc mừng"
                    />
                  </p>
                  <p className="mt-1 text-[11px] italic text-[#736D60]">
                    <InlineEditableText
                      value={data.receptionLunarLine}
                      onCommit={
                        onInlinePatchOlive
                          ? (v) => onInlinePatchOlive({ receptionLunarLine: v })
                          : undefined
                      }
                      ariaLabel="Ngày âm lịch tiệc mừng"
                    />
                  </p>

                  <div className="my-4 flex flex-col items-center">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#475C37]/10 text-[#475C37]">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <p className="mt-2.5 text-sm font-bold text-[#2C3724]">
                      <InlineEditableText
                        value={data.receptionVenueName}
                        onCommit={
                          onInlinePatchOlive
                            ? (v) => onInlinePatchOlive({ receptionVenueName: v })
                            : undefined
                        }
                        ariaLabel="Tên địa điểm tiệc"
                      />
                    </p>
                    <p className="mt-1 max-w-[280px] text-xs leading-relaxed text-[#6E675A]">
                      <InlineEditableText
                        value={data.receptionAddress}
                        multiline
                        onCommit={
                          onInlinePatchOlive
                            ? (v) => onInlinePatchOlive({ receptionAddress: v })
                            : undefined
                        }
                        ariaLabel="Địa chỉ tiệc cưới"
                      />
                    </p>
                  </div>

                  <a
                    href={sanitizeExternalUrl(data.receptionMapUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="mt-2 inline-flex w-full max-w-[250px] items-center justify-center gap-2 rounded-full border border-[#475C37] bg-transparent px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#3B4E2D] transition hover:bg-[#475C37] hover:text-[#FAF6EE]"
                  >
                    <span>{data.mapButtonLabel}</span>
                  </a>
                </div>
              </section>

              {/* --------------------------------------------------------------
                  SCENE 6: EDITORIAL STORY PHOTO COLLAGE + CALLIGRAPHY QUOTE
                 -------------------------------------------------------------- */}
              <section
                onClick={() => onSelectEditSection?.('hero')}
                className="mt-8 w-full px-3"
              >
                {/* Featured Editorial Portrait Photo 1 */}
                <InlinePhotoFrame
                  src={photoHero}
                  alt="Ảnh cưới nổi bật"
                  slotKey="heroPhotoUrl"
                  onUpload={onDirectUploadOlivePhoto}
                  uploading={uploadingPhotoSlot === 'heroPhotoUrl'}
                  onZoom={setLightboxUrl}
                  className="aspect-[4/4.4] w-full rounded-[8px] bg-[#E8E2D5] shadow-sm"
                />

                {/* 3-Column Vertical Portrait Triptych */}
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {[2, 3, 4].map((idx) => (
                    <InlinePhotoFrame
                      key={idx}
                      src={galleryPhotos[idx]}
                      alt={`Khoảnh khắc ${idx + 1}`}
                      slotKey={`gallery:${idx}`}
                      onUpload={onDirectUploadOlivePhoto}
                      uploading={uploadingPhotoSlot === `gallery:${idx}`}
                      onZoom={setLightboxUrl}
                      className="aspect-[3/4.2] w-full rounded-[4px] bg-[#E8E2D5] shadow-sm"
                    />
                  ))}
                </div>

                {/* Romantic Calligraphy Quote */}
                <div className="px-4 py-7 text-center">
                  <p
                    style={{ fontFamily: SCRIPT_FONT }}
                    className="whitespace-pre-line text-[25px] leading-snug text-[#465638]"
                  >
                    <InlineEditableText
                      value={data.storyQuoteText}
                      multiline
                      onCommit={
                        onInlinePatchOlive
                          ? (v) => onInlinePatchOlive({ storyQuoteText: v })
                          : undefined
                      }
                      ariaLabel="Câu trích dẫn tình yêu"
                    />
                  </p>
                </div>

                {/* Celebration Portrait Photo 2 */}
                <InlinePhotoFrame
                  src={galleryPhotos[5]}
                  alt="Khoảnh khắc hạnh phúc"
                  slotKey="gallery:5"
                  onUpload={onDirectUploadOlivePhoto}
                  uploading={uploadingPhotoSlot === 'gallery:5'}
                  onZoom={setLightboxUrl}
                  className="aspect-[4/4.4] w-full rounded-[8px] bg-[#E8E2D5] shadow-sm"
                />
              </section>

              {/* --------------------------------------------------------------
                  SCENE 7: ARCHED MOSS-OLIVE GUESTBOOK & RSVP PAVILION ("Sổ lưu bút")
                 -------------------------------------------------------------- */}
              <section
                onClick={() => onSelectEditSection?.('rsvp')}
                className="mt-8 w-full px-5"
              >
                <div
                  style={{
                    background:
                      'linear-gradient(175deg, #526940 0%, #455935 55%, #374929 100%)',
                    boxShadow: '0 22px 46px -16px rgba(42, 56, 30, 0.45)',
                  }}
                  className="rounded-t-[175px] rounded-b-[24px] px-6 pb-8 pt-14 text-center text-[#FAF6EE]"
                >
                  <h2
                    style={{ fontFamily: SCRIPT_FONT }}
                    className="text-[40px] leading-none text-[#FFFDF8]"
                  >
                    <InlineEditableText
                      value={data.guestbookTitle}
                      onCommit={
                        onInlinePatchOlive
                          ? (v) => onInlinePatchOlive({ guestbookTitle: v })
                          : undefined
                      }
                      ariaLabel="Tiêu đề Sổ lưu bút"
                    />
                  </h2>
                  <p className="mx-auto mt-3 max-w-[290px] whitespace-pre-line text-[11.5px] leading-relaxed text-[#EBF1E4]/90">
                    <InlineEditableText
                      value={data.guestbookSubtitle}
                      multiline
                      onCommit={
                        onInlinePatchOlive
                          ? (v) => onInlinePatchOlive({ guestbookSubtitle: v })
                          : undefined
                      }
                      ariaLabel="Lời nhắn sổ lưu bút"
                    />
                  </p>

                  {rsvpDone ? (
                    <div className="mt-6 rounded-2xl border border-white/25 bg-white/12 p-5 text-center backdrop-blur-sm">
                      <CheckCircle2 className="mx-auto h-9 w-9 text-[#E8D08B]" />
                      <p className="mt-2 text-sm font-semibold text-white">
                        Cảm ơn bạn đã gửi lời chúc &amp; xác nhận!
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setRsvpDone(false);
                        }}
                        className="mt-3 cursor-pointer rounded-full border border-white/40 px-4 py-1.5 text-[11px] font-semibold text-white/90 hover:bg-white/10"
                      >
                        Gửi thêm lời chúc khác
                      </button>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleSubmitGuestbook}
                      onClick={(e) => e.stopPropagation()}
                      className="mt-6 space-y-3 text-left"
                    >
                      <input
                        type="text"
                        maxLength={80}
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Tên của bạn là?"
                        className="w-full rounded-xl bg-white px-4 py-3 text-xs text-[#2B3323] placeholder:text-[#8E9388] outline-none ring-2 ring-transparent transition focus:ring-[#D7BC7B]"
                      />
                      <textarea
                        rows={4}
                        maxLength={600}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        placeholder="Gửi lời chúc thân thương!"
                        className="w-full resize-none rounded-xl bg-white px-4 py-3 text-xs text-[#2B3323] placeholder:text-[#8E9388] outline-none ring-2 ring-transparent transition focus:ring-[#D7BC7B]"
                      />

                      <div className="pt-1">
                        <p className="mb-2 text-[11.5px] font-medium text-[#EFF4E8]">
                          Bạn có đến tham dự không?
                        </p>
                        <div className="space-y-2">
                          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-white px-3.5 py-2.5 text-xs font-medium text-[#2E3826]">
                            <input
                              type="radio"
                              name="olive-rsvp-status"
                              checked={rsvpStatus === 'attending'}
                              onChange={() => setRsvpStatus('attending')}
                              className="h-4 w-4 accent-[#475C37]"
                            />
                            <span>Mình có thể đến tham dự</span>
                          </label>
                          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-white px-3.5 py-2.5 text-xs font-medium text-[#2E3826]">
                            <input
                              type="radio"
                              name="olive-rsvp-status"
                              checked={rsvpStatus === 'declined'}
                              onChange={() => setRsvpStatus('declined')}
                              className="h-4 w-4 accent-[#475C37]"
                            />
                            <span>Mình không thể đến tham dự</span>
                          </label>
                        </div>
                      </div>

                      {rsvpError && (
                        <p className="text-center text-[11px] font-semibold text-[#FDE68A]">
                          {rsvpError}
                        </p>
                      )}

                      <div className="pt-2 text-center">
                        <button
                          type="submit"
                          disabled={rsvpSubmitting}
                          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-8 py-2.5 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#364828] shadow-lg transition hover:brightness-95 active:scale-95 disabled:opacity-60"
                        >
                          {rsvpSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                          <span>GỬI XÁC NHẬN</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>

                {/* Live Guest Wishes Scrollable Feed Below Pavilion */}
                {wishes.length > 0 && (
                  <div className="mt-4 max-h-56 space-y-2.5 overflow-y-auto rounded-2xl border border-[#E6DEC8] bg-[#FFFDF9] p-3.5 shadow-xs">
                    {wishes.slice(0, 8).map((w) => (
                      <div
                        key={w.id}
                        className="rounded-xl border border-[#EFE8DA] bg-[#FAF7F0] px-3.5 py-2.5 text-left"
                      >
                        <p className="text-xs font-bold text-[#3D4E2E]">{w.authorName}</p>
                        <p className="mt-1 text-xs leading-relaxed text-[#57544C]">{w.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* --------------------------------------------------------------
                  SCENE 8: DYNAMIC "SAVE the DATE" MONTHLY CALENDAR WITH HEART
                 -------------------------------------------------------------- */}
              <section
                onClick={() => onSelectEditSection?.('countdown')}
                className="mt-10 w-full px-6 text-center"
              >
                <div className="flex items-baseline justify-center gap-2">
                  <span
                    style={{ fontFamily: SERIF_FONT }}
                    className="text-2xl font-medium uppercase tracking-[0.18em] text-[#2F3927]"
                  >
                    SAVE
                  </span>
                  <span
                    style={{ fontFamily: SCRIPT_FONT }}
                    className="text-3xl text-[#526940]"
                  >
                    the
                  </span>
                  <span
                    style={{ fontFamily: SERIF_FONT }}
                    className="text-2xl font-medium uppercase tracking-[0.18em] text-[#2F3927]"
                  >
                    DATE
                  </span>
                </div>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.22em] text-[#5B684E]">
                  THÁNG {calendar.month} - {calendar.year}
                </p>

                <div className="mt-5 grid grid-cols-7 gap-y-2.5 text-center">
                  {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((dow) => (
                    <span
                      key={dow}
                      className="text-[11px] font-bold uppercase tracking-wider text-[#3F4E31]"
                    >
                      {dow}
                    </span>
                  ))}
                  {calendar.cells.map((dayNum, idx) => {
                    const isWeddingDay = dayNum === calendar.day;
                    return (
                      <div
                        key={idx}
                        className="relative flex h-9 items-center justify-center text-xs font-medium text-[#3D4635]"
                      >
                        {dayNum !== null && (
                          <>
                            {isWeddingDay && (
                              <svg
                                viewBox="0 0 40 38"
                                aria-hidden="true"
                                className="pointer-events-none absolute h-9 w-9 text-[#8E3538]"
                                fill="none"
                              >
                                <path
                                  d="M20 33 C11 26, 4 20, 4 12.5 C4 7.5, 8 4, 12.8 4 C16.2 4, 18.7 5.9, 20 8.2 C21.3 5.9, 23.8 4, 27.2 4 C32 4, 36 7.5, 36 12.5 C36 20, 29 26, 20 33 Z"
                                  stroke="currentColor"
                                  strokeWidth="1.9"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            )}
                            <span
                              className={
                                isWeddingDay ? 'relative z-10 font-extrabold text-[#7B282B]' : ''
                              }
                            >
                              {dayNum}
                            </span>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* --------------------------------------------------------------
                  SCENE 9A: "GỬI MỪNG CƯỚI" DUAL CIRCULAR PORTRAITS (VIETQR)
                 -------------------------------------------------------------- */}
              <section
                onClick={() => onSelectEditSection?.('gifts')}
                className="mt-10 w-full px-6 text-center"
              >
                <h2
                  style={{ fontFamily: SCRIPT_FONT }}
                  className="text-[36px] leading-tight text-[#435535]"
                >
                  <InlineEditableText
                    value={data.giftSectionTitle}
                    onCommit={
                      onInlinePatchOlive
                        ? (v) => onInlinePatchOlive({ giftSectionTitle: v })
                        : undefined
                    }
                    ariaLabel="Tiêu đề Gửi mừng cưới"
                  />
                </h2>
                <p className="mx-auto mt-1.5 max-w-[270px] text-xs leading-relaxed text-[#6E685C]">
                  <InlineEditableText
                    value={data.giftSectionSubtitle}
                    multiline
                    onCommit={
                      onInlinePatchOlive
                        ? (v) => onInlinePatchOlive({ giftSectionSubtitle: v })
                        : undefined
                    }
                    ariaLabel="Lời cảm ơn mừng cưới"
                  />
                </p>

                <div className="mt-6 grid grid-cols-2 gap-4">
                  {/* Groom Gift Column */}
                  <div className="flex flex-col items-center">
                    <div className="h-28 w-28 rounded-full border-2 border-[#C8BDA7] p-1 shadow-md sm:h-32 sm:w-32">
                      <InlinePhotoFrame
                        src={photoGroom}
                        alt={card.groom.shortName}
                        slotKey="groomAvatar"
                        onUpload={onDirectUploadOlivePhoto}
                        uploading={uploadingPhotoSlot === 'groomAvatar'}
                        onZoom={setLightboxUrl}
                        className="h-full w-full rounded-full"
                        imgClassName="h-full w-full object-cover object-top"
                      />
                    </div>
                    <p className="mt-2.5 text-[11px] font-medium text-[#756E61]">Chú Rể</p>
                    <p
                      style={{ fontFamily: SERIF_FONT }}
                      className="text-lg font-bold text-[#2C3724]"
                    >
                      {card.groom.shortName}
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setGiftModalTab('groom');
                        setGiftModalOpen(true);
                      }}
                      className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#475C37]/55 bg-[#FAF6EE] px-4 py-1.5 text-[11px] font-semibold text-[#364828] shadow-xs transition hover:bg-[#475C37] hover:text-white"
                    >
                      <Gift className="h-3.5 w-3.5" />
                      <span>Mở thư mừng cưới</span>
                    </button>
                  </div>

                  {/* Bride Gift Column */}
                  <div className="flex flex-col items-center">
                    <div className="h-28 w-28 rounded-full border-2 border-[#C8BDA7] p-1 shadow-md sm:h-32 sm:w-32">
                      <InlinePhotoFrame
                        src={photoBride}
                        alt={card.bride.shortName}
                        slotKey="brideAvatar"
                        onUpload={onDirectUploadOlivePhoto}
                        uploading={uploadingPhotoSlot === 'brideAvatar'}
                        onZoom={setLightboxUrl}
                        className="h-full w-full rounded-full"
                        imgClassName="h-full w-full object-cover object-top"
                      />
                    </div>
                    <p className="mt-2.5 text-[11px] font-medium text-[#756E61]">Cô Dâu</p>
                    <p
                      style={{ fontFamily: SERIF_FONT }}
                      className="text-lg font-bold text-[#2C3724]"
                    >
                      {card.bride.shortName}
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setGiftModalTab('bride');
                        setGiftModalOpen(true);
                      }}
                      className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#475C37]/55 bg-[#FAF6EE] px-4 py-1.5 text-[11px] font-semibold text-[#364828] shadow-xs transition hover:bg-[#475C37] hover:text-white"
                    >
                      <Gift className="h-3.5 w-3.5" />
                      <span>Mở thư mừng cưới</span>
                    </button>
                  </div>
                </div>
              </section>

              {/* --------------------------------------------------------------
                  SCENE 9B: FULL-BLEED PHOTO FINALE + LIVE COUNTDOWN + "THANK YOU!"
                 -------------------------------------------------------------- */}
              <section
                onClick={() => onSelectEditSection?.('countdown')}
                className="relative mt-10 w-full overflow-hidden"
              >
                <div className="relative flex min-h-[380px] w-full flex-col items-center justify-end px-5 pb-12 pt-20 text-center">
                  <img
                    data-image-asset="hero"
                    src={galleryPhotos[3] || photoHero}
                    alt="Khoảnh khắc kết thiệp"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
                  />
                  {/* Soft Atmospheric Cream-to-Smoked Gradient Scrim for 4.5:1 Readability */}
                  <div
                    aria-hidden="true"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(250,245,235,0.92) 0%, rgba(44,54,34,0.34) 36%, rgba(36,44,28,0.72) 100%)',
                    }}
                    className="pointer-events-none absolute inset-0"
                  />

                  <div className="relative z-10 w-full">
                    <p
                      style={{ fontFamily: SCRIPT_FONT }}
                      className="text-[34px] leading-none text-white drop-shadow"
                    >
                      <InlineEditableText
                        value={data.countdownLabel}
                        onCommit={
                          onInlinePatchOlive
                            ? (v) => onInlinePatchOlive({ countdownLabel: v })
                            : undefined
                        }
                        ariaLabel="Tiêu đề đếm ngược"
                      />
                    </p>

                    {/* 4 Olive-Glass Live Ticking Countdown Boxes */}
                    <div className="mx-auto mt-4 grid max-w-[320px] grid-cols-4 gap-2">
                      {[
                        { val: countdown.days, lbl: 'Ngày' },
                        { val: countdown.hours, lbl: 'Giờ' },
                        { val: countdown.minutes, lbl: 'Phút' },
                        { val: countdown.seconds, lbl: 'Giây' },
                      ].map((box) => (
                        <div
                          key={box.lbl}
                          className="rounded-md border border-white/25 bg-[#465B36]/88 px-2 py-3 text-white shadow-lg backdrop-blur-sm"
                        >
                          <p className="text-lg font-bold tabular-nums leading-none">{box.val}</p>
                          <p className="mt-1 text-[10px] font-medium text-white/85">{box.lbl}</p>
                        </div>
                      ))}
                    </div>

                    <p className="mx-auto mt-5 max-w-[300px] text-xs leading-relaxed text-[#FAF6EE]/95 drop-shadow-xs">
                      <InlineEditableText
                        value={data.closingNoteText}
                        multiline
                        onCommit={
                          onInlinePatchOlive
                            ? (v) => onInlinePatchOlive({ closingNoteText: v })
                            : undefined
                        }
                        ariaLabel="Lời cảm ơn cuối thiệp"
                      />
                    </p>

                    <p
                      style={{ fontFamily: SCRIPT_FONT }}
                      className="mt-4 text-[38px] leading-none text-[#F7E9C8] drop-shadow"
                    >
                      <InlineEditableText
                        value={data.thankYouScript}
                        onCommit={
                          onInlinePatchOlive
                            ? (v) => onInlinePatchOlive({ thankYouScript: v })
                            : undefined
                        }
                        ariaLabel="Chữ Thank You"
                      />
                    </p>
                    {shouldShowWatermark(card) && (
                      <p className="mt-4 text-[10px] tracking-[0.16em] text-[#FAF6EE]/75">
                        Thiết kế bởi Thiệp 2T • thiep2t.id.vn
                      </p>
                    )}
                  </div>
                </div>
              </section>
            </div>

        {/* FLOATING BOTTOM CONTROLS */}
        <div
          className={`${
            isMobileFrame
              ? !isOpen
                ? 'absolute inset-x-0 bottom-4 z-[55]'
                : 'sticky bottom-3 z-40'
              : 'fixed bottom-[max(1.25rem,calc(0.75rem+env(safe-area-inset-bottom)))] left-1/2 z-[55] -translate-x-1/2'
          } pointer-events-none flex w-full max-w-[460px] items-center justify-between px-4`}
        >
          {card.music?.enabled && musicSpec.source !== 'spotify' ? (
            <button
              type="button"
              onClick={toggleMusic}
              aria-label={isMusicPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
              className="pointer-events-auto flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#D8CEBC] bg-white/92 text-[#435535] shadow-lg backdrop-blur-md transition hover:scale-105 active:scale-95"
            >
              {isMusicPlaying ? (
                <Music className="h-4 w-4 animate-spin" style={{ animationDuration: '5s' }} />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>
          ) : (
            <span />
          )}

          {isOpen && (
            <div className="pointer-events-auto flex items-center gap-2">
              {!isPreview && (card.customDesign?.autoScrollSpeed || 'gentle') !== 'off' && (
                <CompactAutoScrollButton
                  isAutoScrolling={isAutoScrolling}
                  onToggle={toggleAutoScroll}
                  variant="olive"
                />
              )}

              <button
                type="button"
                onClick={handleScrollTop}
                aria-label="Cuộn lên đầu thiệp"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#3E5030] bg-white/92 text-[#2E3826] shadow-lg backdrop-blur-md transition hover:scale-105 active:scale-95"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* OFFICIAL SPOTIFY EMBED MINI-PLAYER DOCK (when Spotify track link is selected) */}
      {musicSpec.source === 'spotify' && musicSpec.spotifyTrackId && (
        <OfficialSpotifyDock
          spotifyTrackId={musicSpec.spotifyTrackId}
          trackTitle={card.music.trackTitle}
          visible={card.music.enabled && isOpen}
          contained={isMobileFrame}
        />
      )}

      {/* LIVE VIETQR DIGITAL GIFT MODAL */}
      <Suspense fallback={null}>
        {giftModalOpen && (
          <DigitalGiftModal
            isOpen={giftModalOpen}
            onClose={() => setGiftModalOpen(false)}
            initialTab={giftModalTab}
            groomShortName={card.groom.shortName}
            brideShortName={card.bride.shortName}
            bankGroom={card.bankGroom}
            bankBride={card.bankBride}
            themeId={card.themeId}
          />
        )}
      </Suspense>

      {/* SIMPLE PHOTO LIGHTBOX */}
      <AnimatePresence>
        {lightboxUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxUrl(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setLightboxUrl(null)}
              aria-label="Đóng ảnh"
              className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightboxUrl}
              alt="Ảnh phóng to"
              className="max-h-[86dvh] max-w-full rounded-xl object-contain shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
