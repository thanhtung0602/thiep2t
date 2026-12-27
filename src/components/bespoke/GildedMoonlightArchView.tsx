import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  CalendarPlus,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Gift,
  Heart,
  Loader2,
  MapPin,
  Music,
  RotateCcw,
  Send,
  Sparkles,
  VolumeX,
  X,
} from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';
import { useCardAutoScroll } from '../../hooks/useCardAutoScroll';
import {
  GildedArchBespokeData,
  WeddingCardData,
  WeddingTimelineItem,
} from '../../types/wedding';
import {
  DEFAULT_GILDED_ARCH_TIMELINE,
  resolveGildedArchData,
} from '../../utils/bespokeTemplates';
import { buildGoogleCalendarUrl, downloadIcsFile } from '../../utils/calendarExport';
import { ensureCardFontLoaded, resolveCardFontCss } from '../../utils/fontCatalog';
import { musicPlayer } from '../../utils/musicPlayer';
import { resolveMusicPlaybackSpec } from '../../utils/officialMusicEmbed';
import { sanitizeExternalUrl } from '../../utils/slugify';
import { extractYmdHmFromIso, parseVietnameseDateToYmd } from '../../utils/weddingDateSync';
import { SmartFittedImage } from '../../utils/smartImageFraming';
import { OfficialSpotifyDock } from '../OfficialSpotifyDock';
import { CompactAutoScrollButton } from '../CompactAutoScrollButton';
import { BespokeDraggableItem, BespokeLayerControls } from './BespokeDraggableItem';
import { FlatLaySectionFocusId } from './FlatLayPearlInvitationView';

const DigitalGiftModal = lazy(() =>
  import('../DigitalGiftModal').then((m) => ({ default: m.DigitalGiftModal }))
);

export interface GildedMoonlightArchViewProps {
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
  onInlinePatchGilded?: (patch: Partial<GildedArchBespokeData>) => void;
  onInlinePatchCouple?: (patch: { groomName?: string; brideName?: string }) => void;
  onInlinePatchFamily?: (patch: {
    side: 'groom' | 'bride';
    fatherName?: string;
    motherName?: string;
    familyAddress?: string;
  }) => void;
  onInlinePatchTimeline?: (idx: number, patch: Partial<WeddingTimelineItem>) => void;
  onDirectUploadGildedPhoto?: (
    slot: 'heroPhotoUrl' | 'venuePhotoUrl' | `gallery:${number}`,
    file: File
  ) => void;
  uploadingPhotoSlot?: string | null;
}

const SCRIPT_FONT = 'var(--ga-script-font, "Dancing Script", "Playfair Display", cursive)';
const SERIF_FONT = 'var(--ga-body-font, "Cormorant Garamond", "Playfair Display", Georgia, serif)';
const SANS_FONT = 'var(--ga-body-font, "Be Vietnam Pro", system-ui, sans-serif)';

/** Photorealistic seamless glazed porcelain wedding tile & studio-photographed silk-ribbon pearl envelope assets */
const PORCELAIN_WEDDING_TILE_BG = '/images/vn-wedding/porcelain-wedding-tile-bg.webp';
const GILDED_ENV_CAVITY = '/images/vn-wedding/gilded-pearl-env-cavity.webp';
const GILDED_ENV_POCKET = '/images/vn-wedding/gilded-pearl-env-pocket.webp';
const GILDED_ENV_TOP_FLAP = '/images/vn-wedding/gilded-pearl-env-top-flap.webp';
const GILDED_RIBBON_LEFT = '/images/vn-wedding/gilded-silk-ribbon-left.webp';
const GILDED_RIBBON_RIGHT = '/images/vn-wedding/gilded-silk-ribbon-right.webp';
const GILDED_PEARL_WAX_SEAL = '/images/vn-wedding/gilded-pearl-wax-seal.webp';

/**
 * Underglaze Champagne-Gold Wedding Ceramic Inlay SVG (176x176 = 2x2 tiles on the 352x352 4x4 porcelain grid).
 * Adds delicate gilded wedding rings, twin-heart floral cameos, and tile intersection diamond stars
 * directly onto the glazed ceramic tiles from top to bottom with zero runtime CPU cost.
 */
const PORCELAIN_WEDDING_GOLD_INLAY_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='176' height='176' viewBox='0 0 176 176' fill='none'%3E%3Cg stroke='%23C59B49' stroke-width='0.75' opacity='0.24'%3E%3Cpath d='M88 81 L91 88 L88 95 L85 88 Z M81 88 L88 85 L95 88 L88 91 Z' fill='%23DFBE78' fill-opacity='0.35'/%3E%3Ccircle cx='88' cy='88' r='2.2' fill='%23FFFDF6'/%3E%3Cpath d='M0 0 L4 0 L0 4 Z M176 0 L172 0 L176 4 Z M0 176 L4 176 L0 172 Z M176 176 L172 176 L176 172 Z' fill='%23C59B49' fill-opacity='0.3'/%3E%3Ccircle cx='41' cy='44' r='5.4'/%3E%3Ccircle cx='47' cy='44' r='5.4'/%3E%3Cpath d='M41 37.5 L42.5 35.5 L44 37.5' stroke-width='0.65'/%3E%3Cpath d='M132 137 C132 137 126.5 133 126.5 129.6 C126.5 127.8 128 126.5 129.7 126.5 C130.8 126.5 131.6 127.1 132 128 C132.4 127.1 133.2 126.5 134.3 126.5 C136 126.5 137.5 127.8 137.5 129.6 C137.5 133 132 137 132 137 Z' fill='%23E7CD94' fill-opacity='0.22'/%3E%3C/g%3E%3C/svg%3E\")";

/** Architectural Glazed-Porcelain Wedding Ornament Divider uniting sections across the tile floor */
const PorcelainWeddingTileDivider: React.FC<{ variant?: 'rings' | 'hearts' }> = ({
  variant = 'rings',
}) => (
  <div
    aria-hidden="true"
    className="pointer-events-none mx-auto flex max-w-[300px] items-center justify-center gap-3 px-6 py-1.5 opacity-90"
  >
    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#CFA85B]/75 to-[#B98D44]" />
    <span className="flex h-7 w-11 items-center justify-center rounded-full border border-[#DEC38D]/85 bg-[#FFFDF8]/90 shadow-[0_4px_10px_-4px_rgba(120,86,28,0.25)]">
      {variant === 'rings' ? (
        <svg viewBox="0 0 28 16" fill="none" className="h-3.5 w-6 text-[#B5893D]">
          <circle cx="11" cy="8.5" r="4.6" stroke="currentColor" strokeWidth="1.15" />
          <circle cx="17" cy="8.5" r="4.6" stroke="currentColor" strokeWidth="1.15" />
          <path d="M11 2.2 L12.4 3.8 L11 5 L9.6 3.8 Z" fill="#DFBE78" stroke="currentColor" strokeWidth="0.7" />
        </svg>
      ) : (
        <svg viewBox="0 0 28 16" fill="none" className="h-3.5 w-6 text-[#B5893D]">
          <path
            d="M14 13.5 C14 13.5 8 9.4 8 5.8 C8 3.9 9.5 2.5 11.3 2.5 C12.5 2.5 13.4 3.2 14 4.2 C14.6 3.2 15.5 2.5 16.7 2.5 C18.5 2.5 20 3.9 20 5.8 C20 9.4 14 13.5 14 13.5 Z"
            fill="#F4E3BC"
            stroke="currentColor"
            strokeWidth="1.1"
          />
        </svg>
      )}
    </span>
    <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#CFA85B]/75 to-[#B98D44]" />
  </div>
);

interface CountdownParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

function computeCountdown(iso: string): CountdownParts {
  const target = new Date(iso).getTime();
  const diff = Number.isNaN(target) ? 0 : Math.max(0, target - Date.now());
  const d = Math.floor(diff / 86_400_000);
  const h = Math.floor((diff % 86_400_000) / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  const s = Math.floor((diff % 60_000) / 1000);
  return {
    days: String(d).padStart(2, '0'),
    hours: String(h).padStart(2, '0'),
    minutes: String(m).padStart(2, '0'),
    seconds: String(s).padStart(2, '0'),
  };
}

function parseDateTriplet(card: WeddingCardData): { day: string; month: string; year: string } {
  const fromDisplay = parseVietnameseDateToYmd(card.weddingDateDisplay);
  const parsed = extractYmdHmFromIso(card.targetIsoDate, fromDisplay || '2026-10-18', '18:00');
  return {
    day: String(parsed.day).padStart(2, '0'),
    month: `Tháng ${String(parsed.month).padStart(2, '0')}`,
    year: String(parsed.year),
  };
}

/** Inline click-to-edit text helper (active only inside Studio) */
const InlineGildedText: React.FC<{
  value: string;
  onCommit?: (next: string) => void;
  multiline?: boolean;
  className?: string;
  ariaLabel?: string;
}> = ({ value, onCommit, multiline = false, className = '', ariaLabel }) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  if (!onCommit) {
    return <span className={className}>{value}</span>;
  }

  if (editing) {
    const commit = () => {
      setEditing(false);
      if (draft !== value) onCommit(draft);
    };
    if (multiline) {
      return (
        <textarea
          autoFocus
          rows={3}
          aria-label={ariaLabel}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onClick={(e) => e.stopPropagation()}
          className="w-full rounded-lg border border-[#C5A059] bg-white/95 px-2.5 py-1.5 text-center text-xs text-[#2B231D] shadow-sm outline-none"
        />
      );
    }
    return (
      <input
        autoFocus
        type="text"
        aria-label={ariaLabel}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit();
          if (e.key === 'Escape') {
            setDraft(value);
            setEditing(false);
          }
        }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[260px] rounded-lg border border-[#C5A059] bg-white/95 px-2.5 py-1 text-center text-xs text-[#2B231D] shadow-sm outline-none"
      />
    );
  }

  return (
    <span
      role="button"
      tabIndex={0}
      aria-label={ariaLabel ? `Chạm để sửa: ${ariaLabel}` : undefined}
      title="Chạm trực tiếp để chỉnh sửa"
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
      className={`cursor-text rounded px-0.5 transition hover:bg-[#C5A059]/12 hover:ring-1 hover:ring-[#C5A059]/40 ${className}`}
    >
      {value}
    </span>
  );
};

/**
 * Real HTML5 Canvas Brushed Antique-Gold Foil Scratch Card (Arch-Topped Original Craft).
 * Supports finger touch, mouse drag, AND WCAG 2.2 AA single-tap/keyboard instant reveal!
 */
const ScratchFoilArchCard: React.FC<{
  value: string;
  label: string;
  revealed: boolean;
  onReveal: () => void;
  reducedMotion: boolean;
}> = ({ value, label, revealed, onReveal, reducedMotion }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const revealedRef = useRef(revealed);
  const strokeCountRef = useRef(0);

  useEffect(() => {
    revealedRef.current = revealed;
  }, [revealed]);

  const paintGoldFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;

    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, w, h);

    // Brushed champagne-gold foil gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#F0DEB4');
    grad.addColorStop(0.28, '#DFBE78');
    grad.addColorStop(0.55, '#C99E4E');
    grad.addColorStop(0.82, '#E9D09B');
    grad.addColorStop(1, '#BA8E3F');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle horizontal silk foil shimmer lines
    ctx.strokeStyle = 'rgba(255,252,240,0.22)';
    ctx.lineWidth = 1;
    for (let y = 6; y < h; y += 7) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y + ((y % 14 === 0) ? 2 : -2));
      ctx.stroke();
    }

    // Center embossed 4-point starlight motif
    const cx = w / 2;
    const cy = h / 2;
    ctx.fillStyle = 'rgba(255,253,245,0.58)';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 16);
    ctx.quadraticCurveTo(cx + 2, cy - 2, cx + 16, cy);
    ctx.quadraticCurveTo(cx + 2, cy + 2, cx, cy + 16);
    ctx.quadraticCurveTo(cx - 2, cy + 2, cx - 16, cy);
    ctx.quadraticCurveTo(cx - 2, cy - 2, cx, cy - 16);
    ctx.closePath();
    ctx.fill();

    // Inner delicate gold hairline border
    ctx.strokeStyle = 'rgba(255,250,235,0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(7, 7, w - 14, h - 14);
  }, []);

  useEffect(() => {
    if (!revealed) {
      strokeCountRef.current = 0;
      paintGoldFoil();
    }
  }, [revealed, paintGoldFoil]);

  const checkScratchProgress = () => {
    const canvas = canvasRef.current;
    if (!canvas || revealedRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    try {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let transparent = 0;
      const totalSamples = data.length / 16; // Sample every 4th pixel for blazing speed
      for (let i = 3; i < data.length; i += 16) {
        if (data[i] < 120) transparent += 1;
      }
      if (transparent / totalSamples >= 0.36) {
        revealedRef.current = true;
        onReveal();
      }
    } catch {
      // Fallback
    }
  };

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealedRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = 'destination-out';
    const brush = ctx.createRadialGradient(x, y, 4, x, y, 24);
    brush.addColorStop(0, 'rgba(0,0,0,1)');
    brush.addColorStop(0.75, 'rgba(0,0,0,0.92)');
    brush.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = brush;
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fill();

    strokeCountRef.current += 1;
    if (strokeCountRef.current % 6 === 0) {
      checkScratchProgress();
    }
  };

  return (
    <div className="flex flex-col items-center">
      <div
        role="button"
        tabIndex={0}
        aria-label={
          revealed ? `${label}: ${value}` : `Cào hoặc nhấn Enter để mở ${label}`
        }
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onReveal();
          }
        }}
        className="relative h-[108px] w-full overflow-hidden rounded-t-[48px] rounded-b-[14px] border border-[#D9BD82]/85 bg-gradient-to-b from-[#FFFDF8] to-[#F7EFE0] shadow-[0_10px_24px_-12px_rgba(156,114,46,0.32)] select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B98D44]"
      >
        {/* Subtle inner arch frame */}
        <div className="pointer-events-none absolute inset-[4px] rounded-t-[44px] rounded-b-[10px] border border-[#E5CFA2]/65" />

        {/* Revealed Date Value */}
        <motion.div
          animate={revealed ? { scale: [0.92, 1.04, 1], opacity: 1 } : { scale: 1, opacity: 1 }}
          transition={{ duration: reducedMotion ? 0.1 : 0.45 }}
          className="flex h-full w-full flex-col items-center justify-center px-1.5 text-center"
        >
          <span
            style={{ fontFamily: SERIF_FONT }}
            className="text-[22px] font-semibold leading-tight tracking-wide text-[#7E5A21] sm:text-[24px]"
          >
            {value}
          </span>
        </motion.div>

        {/* Scratchable Gold Foil Layer */}
        <AnimatePresence>
          {!revealed && (
            <motion.canvas
              ref={canvasRef}
              width={140}
              height={150}
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, scale: reducedMotion ? 1 : 1.08 }}
              transition={{ duration: reducedMotion ? 0.12 : 0.45, ease: [0.22, 1, 0.36, 1] }}
              style={{ touchAction: 'none' }}
              onPointerDown={(e) => {
                e.stopPropagation();
                isDrawingRef.current = true;
                (e.currentTarget as HTMLCanvasElement).setPointerCapture(e.pointerId);
                scratchAt(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (!isDrawingRef.current) return;
                scratchAt(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                isDrawingRef.current = false;
                checkScratchProgress();
              }}
              onPointerCancel={() => {
                isDrawingRef.current = false;
              }}
              className="absolute inset-0 h-full w-full cursor-pointer"
            />
          )}
        </AnimatePresence>
      </div>
      <span className="mt-2 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#8F6E38]">
        {label}
      </span>
    </div>
  );
};

/** Original thin-line antique gold timeline emblems (zero external/copied assets) */
const GildedTimelineIcon: React.FC<{ icon?: string }> = ({ icon }) => {
  const stroke = '#B98D44';
  switch (icon) {
    case 'rings':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="h-12 w-12" aria-hidden="true">
          <circle cx="25" cy="36" r="13" stroke={stroke} strokeWidth="1.5" />
          <circle cx="39" cy="36" r="13" stroke={stroke} strokeWidth="1.5" />
          <path d="M32 14L35 19L32 23L29 19L32 14Z" stroke={stroke} strokeWidth="1.3" fill="#F3E2B8" />
          <path d="M32 7V11M22 12L25 15M42 12L39 15" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'utensils':
    case 'wine':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="h-12 w-12" aria-hidden="true">
          <path d="M19 16H31L29 31C28.4 35.4 21.6 35.4 21 31L19 16Z" stroke={stroke} strokeWidth="1.5" />
          <path d="M25 34.5V49M20 49H30" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M35 18H47L45 32C44.4 36.2 37.6 36.2 37 32L35 18Z" stroke={stroke} strokeWidth="1.5" />
          <path d="M41 35.5V49M36 49H46" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M32 10L33.5 13L32 16L30.5 13L32 10Z" fill={stroke} />
        </svg>
      );
    case 'music':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="h-12 w-12" aria-hidden="true">
          <path d="M26 44V20L46 16V40" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="21.5" cy="44" rx="4.8" ry="3.5" stroke={stroke} strokeWidth="1.5" />
          <ellipse cx="41.5" cy="40" rx="4.8" ry="3.5" stroke={stroke} strokeWidth="1.5" />
          <path d="M14 22L16 25L19 26L16 27L14 30L12 27L9 26L12 25L14 22Z" fill="#DFBE78" />
        </svg>
      );
    case 'camera':
    default:
      return (
        <svg viewBox="0 0 64 64" fill="none" className="h-12 w-12" aria-hidden="true">
          <path d="M14 50V27C14 17 22 11 32 11C42 11 50 17 50 27V50" stroke={stroke} strokeWidth="1.5" />
          <path d="M19 50V28C19 20.5 24.8 16 32 16C39.2 16 45 20.5 45 28V50" stroke={stroke} strokeWidth="1.1" strokeDasharray="2 2.5" />
          <path d="M10 50H54" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="32" cy="31" r="4.5" stroke={stroke} strokeWidth="1.3" />
          <path d="M32 23V25M32 37V39M24 31H26M38 31H40" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
  }
};

const ENVELOPE_SPARK_DOTS = [
  { x: -86, y: -62, size: 5.5, delay: 0.03 },
  { x: 84, y: -68, size: 5, delay: 0.06 },
  { x: -104, y: 12, size: 4.5, delay: 0.09 },
  { x: 106, y: 16, size: 4.5, delay: 0.07 },
  { x: -72, y: 74, size: 5, delay: 0.1 },
  { x: 76, y: 70, size: 5.5, delay: 0.05 },
  { x: 0, y: -98, size: 6, delay: 0.04 },
  { x: 0, y: 92, size: 5, delay: 0.08 },
];

/** 8 sculpted ivory-champagne magnolia petals unfurling radially when the pearl-gold seal unlocks */
const GILDED_MAGNOLIA_PETALS: ReadonlyArray<{
  x: number;
  y: number;
  rotate: number;
  size: number;
  delay: number;
  color: string;
}> = [
  { x: -108, y: -118, rotate: -42, size: 14, delay: 0.04, color: '#FFFDF7' },
  { x: 112, y: -112, rotate: 46, size: 13, delay: 0.08, color: '#F7ECD4' },
  { x: -136, y: -24, rotate: -76, size: 12, delay: 0.12, color: '#F0DFB7' },
  { x: 138, y: -18, rotate: 72, size: 12, delay: 0.1, color: '#FFFDF8' },
  { x: -94, y: 82, rotate: -124, size: 11, delay: 0.16, color: '#F5E7C6' },
  { x: 96, y: 76, rotate: 128, size: 11, delay: 0.14, color: '#EAD3A0' },
  { x: -42, y: -152, rotate: -18, size: 10, delay: 0.18, color: '#FFFDF7' },
  { x: 46, y: -148, rotate: 22, size: 10, delay: 0.2, color: '#F4E4BE' },
];

export const GildedMoonlightArchView: React.FC<GildedMoonlightArchViewProps> = ({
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
  onInlinePatchGilded,
  onInlinePatchCouple,
  onInlinePatchFamily,
  onInlinePatchTimeline,
  onDirectUploadGildedPhoto,
  uploadingPhotoSlot,
}) => {
  const reducedMotion = Boolean(useReducedMotion());
  const { submitRsvp, submitWish, getWishesBySlug, syncCardFeedback } = useWedding();

  const data = useMemo(() => resolveGildedArchData(card), [card]);
  const dateTriplet = useMemo(() => parseDateTriplet(card), [card]);
  const timeline = useMemo(
    () => (card.timeline && card.timeline.length > 0 ? card.timeline : DEFAULT_GILDED_ARCH_TIMELINE),
    [card.timeline]
  );

  // Photorealistic overhead flat-lay envelope phases (ZERO 3D doors/hinges):
  // 'sealed' -> 'untying' (wax seal lifts + real pleated silk ribbons untie & glide apart)
  // -> 'gliding' (cotton pocket glides softly down on porcelain tile while arched wedding card slides up out of throat)
  // -> 'dissolving' (silky 0px-jolt cross-dissolve onto Scene 1 on identical porcelain tile floor) -> 'open'
  const [internalOpen, setInternalOpen] = useState(Boolean(isPreview));
  const [envelopePhase, setEnvelopePhase] = useState<
    'sealed' | 'untying' | 'gliding' | 'dissolving' | 'open'
  >(isPreview ? 'open' : 'sealed');
  const openTimersRef = useRef<number[]>([]);

  const isOpen = envelopeOpenExternal !== undefined ? envelopeOpenExternal : internalOpen;

  const clearEnvelopeTimers = useCallback(() => {
    openTimersRef.current.forEach((id) => window.clearTimeout(id));
    openTimersRef.current = [];
  }, []);

  useEffect(() => {
    if (envelopeOpenExternal !== undefined) {
      clearEnvelopeTimers();
      setEnvelopePhase(envelopeOpenExternal ? 'open' : 'sealed');
    }
  }, [envelopeOpenExternal, clearEnvelopeTimers]);

  useEffect(() => {
    return () => {
      clearEnvelopeTimers();
    };
  }, [clearEnvelopeTimers]);

  // Replay envelope animation when Studio triggers animationReplayNonce
  const prevReplayRef = useRef(animationReplayNonce);
  useEffect(() => {
    if (animationReplayNonce !== prevReplayRef.current) {
      prevReplayRef.current = animationReplayNonce;
      clearEnvelopeTimers();
      setEnvelopePhase('sealed');
      if (envelopeOpenExternal === undefined) {
        setInternalOpen(false);
      }
    }
  }, [animationReplayNonce, envelopeOpenExternal, clearEnvelopeTimers]);

  // Prevent accidental background wheel/touch scrolling on desktop while sealed WITHOUT toggling overflow/scrollbar
  useEffect(() => {
    if (isOpen || isMobileFrame || typeof window === 'undefined') return;
    const preventScroll = (e: Event) => {
      e.preventDefault();
    };
    const preventKeyScroll = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', ' '].includes(e.key)) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          e.preventDefault();
        }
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

  // Load selected Google Fonts
  const customScriptFontId = card.customDesign?.scriptFontFamily || card.customDesign?.fontFamily;
  const customBodyFontId = card.customDesign?.bodyFontFamily;
  useEffect(() => {
    ensureCardFontLoaded(customScriptFontId);
    ensureCardFontLoaded(customBodyFontId);
  }, [customScriptFontId, customBodyFontId]);

  const resolvedScriptFontCss = resolveCardFontCss(customScriptFontId);
  const resolvedBodyFontCss = resolveCardFontCss(customBodyFontId);
  const fontSizeScale = card.customDesign?.fontSizeScale ?? 1;

  // Scratch-to-reveal date state (in Studio preview, default revealed so user sees their edits instantly, with a "Thử cào lại" button!)
  const [scratchedSlots, setScratchedSlots] = useState<[boolean, boolean, boolean]>(
    isPreview ? [true, true, true] : [false, false, false]
  );
  const allDatesRevealed = scratchedSlots[0] && scratchedSlots[1] && scratchedSlots[2];

  const markSlotRevealed = (idx: 0 | 1 | 2) => {
    setScratchedSlots((prev) => {
      if (prev[idx]) return prev;
      const next: [boolean, boolean, boolean] = [...prev] as [boolean, boolean, boolean];
      next[idx] = true;
      return next;
    });
  };

  // Music & Modals
  const musicSpec = useMemo(() => resolveMusicPlaybackSpec(card.music), [card.music]);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Countdown
  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    computeCountdown(card.targetIsoDate)
  );
  useEffect(() => {
    setCountdown(computeCountdown(card.targetIsoDate));
    const id = window.setInterval(() => {
      setCountdown(computeCountdown(card.targetIsoDate));
    }, 1000);
    return () => window.clearInterval(id);
  }, [card.targetIsoDate]);

  // RSVP & Guestbook state (full anti-spam & real API errors)
  const [rsvpName, setRsvpName] = useState(guestName || '');
  const [rsvpPhone, setRsvpPhone] = useState('');
  const [rsvpStatus, setRsvpStatus] = useState<'attending' | 'declined'>('attending');
  const [rsvpCount, setRsvpCount] = useState(1);
  const [rsvpSide, setRsvpSide] = useState<'groom' | 'bride'>('groom');
  const [rsvpMessage, setRsvpMessage] = useState('');
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [rsvpDone, setRsvpDone] = useState(false);
  const hasSubmittedRsvpRef = useRef(false);
  const lastSubmitAtRef = useRef(0);

  // Auto-scroll
  const { isAutoScrolling, toggleAutoScroll } = useCardAutoScroll({
    enabled: isOpen,
    isPreview,
    isPaused: Boolean(giftModalOpen || lightboxIdx !== null),
    speed: card.customDesign?.autoScrollSpeed || 'gentle',
    scrollContainerRef,
    startDelayMs: 900,
  });

  useEffect(() => {
    if (!isPreview) {
      void syncCardFeedback(card.slug);
    }
  }, [card.slug, isPreview, syncCardFeedback]);

  useEffect(() => {
    const unsub = musicPlayer.subscribe((playing) => {
      setIsMusicPlaying(playing);
    });
    if (
      !isPreview &&
      card.music?.enabled &&
      musicSpec.source === 'youtube' &&
      musicSpec.youtubeVideoId
    ) {
      musicPlayer.prepare(musicSpec.trackId, undefined, musicSpec.youtubeVideoId, {
        startSeconds: musicSpec.startSeconds,
        endSeconds: musicSpec.endSeconds,
      });
    }
    return () => {
      unsub();
      if (!isPreview) {
        musicPlayer.stop();
      }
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

  const setOpenState = (next: boolean) => {
    if (envelopeOpenExternal === undefined) {
      setInternalOpen(next);
    }
    onEnvelopeOpenChange?.(next);
  };

  const handleOpenEnvelope = () => {
    if (envelopePhase !== 'sealed') return;

    // Synchronous user-gesture music start (vượt chặn Autoplay iOS Safari & Android)
    if (!isPreview && card.music.enabled && musicSpec.source !== 'spotify') {
      musicPlayer.start(musicSpec.trackId, musicSpec.customAudioUrl, musicSpec.youtubeVideoId, {
        startSeconds: musicSpec.startSeconds,
        endSeconds: musicSpec.endSeconds,
      });
    }

    if (!isMobileFrame && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    } else if (scrollContainerRef?.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }

    if (reducedMotion) {
      setEnvelopePhase('dissolving');
      const tReduced = window.setTimeout(() => {
        setEnvelopePhase('open');
        setOpenState(true);
      }, 200);
      openTimersRef.current = [tReduced];
      return;
    }

    clearEnvelopeTimers();
    setEnvelopePhase('untying');
    const tGlide = window.setTimeout(() => {
      setEnvelopePhase('gliding');
    }, 460);
    const tDissolve = window.setTimeout(() => {
      setEnvelopePhase('dissolving');
    }, 1740);
    const tOpen = window.setTimeout(() => {
      setEnvelopePhase('open');
      setOpenState(true);
    }, 2520);
    openTimersRef.current = [tGlide, tDissolve, tOpen];
  };

  const handleBackToEnvelope = () => {
    if (scrollContainerRef?.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.setTimeout(() => {
      setEnvelopePhase('sealed');
      setOpenState(false);
    }, 280);
  };

  const toggleMusic = () => {
    if (isMusicPlaying) {
      musicPlayer.stop();
    } else if (musicSpec.source !== 'spotify') {
      musicPlayer.start(musicSpec.trackId, musicSpec.customAudioUrl, musicSpec.youtubeVideoId, {
        startSeconds: musicSpec.startSeconds,
        endSeconds: musicSpec.endSeconds,
      });
    }
  };

  const handleSubmitGuestbook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rsvpSubmitting) return;
    const cleanName = rsvpName.trim();
    if (!cleanName) {
      setRsvpError('Vui lòng nhập họ và tên của bạn nhé!');
      return;
    }
    if (Date.now() - lastSubmitAtRef.current < 5000) {
      setRsvpError('Bạn vừa gửi xong, vui lòng đợi vài giây trước khi gửi tiếp.');
      return;
    }
    const cleanMsg = rsvpMessage.trim();
    if (hasSubmittedRsvpRef.current && !cleanMsg) {
      setRsvpError('Vui lòng viết thêm lời chúc bạn muốn gửi!');
      return;
    }

    setRsvpSubmitting(true);
    setRsvpError(null);
    try {
      if (!hasSubmittedRsvpRef.current) {
        await submitRsvp({
          slug: card.slug,
          guestName: cleanName,
          phone: rsvpPhone.trim(),
          status: rsvpStatus,
          guestCount: rsvpStatus === 'attending' ? Math.max(1, Math.min(50, rsvpCount)) : 0,
          side: rsvpSide,
          note: cleanMsg,
        });
        hasSubmittedRsvpRef.current = true;
      }
      if (cleanMsg) {
        await submitWish({
          slug: card.slug,
          authorName: cleanName,
          relationship: 'Khách mời thân thiết',
          message: cleanMsg,
        });
      }
      lastSubmitAtRef.current = Date.now();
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

  const groomShort = card.groom.shortName.trim() || 'Minh Đức';
  const brideShort = card.bride.shortName.trim() || 'Ngọc Ánh';
  const monogram = `${groomShort.charAt(0).toUpperCase()}&${brideShort.charAt(0).toUpperCase()}`;
  const wishes = getWishesBySlug(card.slug);

  const heroPhoto = card.heroPhotoUrl || '/images/vn-wedding/couple-garden-sunlight.webp';
  const galleryPhotos = [
    card.gallery[0] || '/images/vn-wedding/couple-studio-ivory.webp',
    card.gallery[1] || '/images/vn-wedding/couple-garden-sunlight.webp',
    card.gallery[2] || '/images/vn-wedding/couple-dalat-pine.webp',
    card.gallery[3] || '/images/vn-wedding/couple-aodai-ivory.webp',
    card.gallery[4] || '/images/vn-wedding/couple-editorial-bw.webp',
    card.gallery[5] || '/images/vn-wedding/couple-aodai-red.webp',
  ];

  const embedMapSrc = useMemo(() => {
    const query = `${data.venueName} ${data.venueAddress}`.trim();
    return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  }, [data.venueName, data.venueAddress]);

  // Seamless Glazed Porcelain Ceramic Wedding Tile Surface — 100% Unified from Cover (Scene 0) to Footer (Scene 8)
  const porcelainTileSurfaceStyle = {
    backgroundColor: '#F2ECE1',
    backgroundImage: `linear-gradient(180deg, rgba(255,253,248,0.2) 0%, rgba(247,239,225,0.12) 100%), ${PORCELAIN_WEDDING_GOLD_INLAY_URI}, url('${PORCELAIN_WEDDING_TILE_BG}')`,
    backgroundSize: '100% 100%, 176px 176px, 352px 352px',
    backgroundPosition: '0 0, 0 0, 0 0',
    backgroundRepeat: 'no-repeat, repeat, repeat',
  } as const;

  const silkPaperStyle: React.CSSProperties & Record<string, string | number | undefined> = {
    ...porcelainTileSurfaceStyle,
    fontFamily: SANS_FONT,
    color: '#3B2E1E',
    ...(resolvedScriptFontCss ? { '--ga-script-font': resolvedScriptFontCss } : {}),
    ...(resolvedBodyFontCss ? { '--ga-body-font': resolvedBodyFontCss } : {}),
    ...(fontSizeScale !== 1 ? { fontSize: `${Math.round(fontSizeScale * 100)}%` } : {}),
  };

  const isUntying = envelopePhase !== 'sealed';
  const isCardGliding = envelopePhase === 'gliding' || envelopePhase === 'dissolving';
  const isDissolving = envelopePhase === 'dissolving';

  const renderUploadPhotoOverlay = (
    slot: 'heroPhotoUrl' | 'venuePhotoUrl' | `gallery:${number}`,
    label: string
  ) => {
    if (!onDirectUploadGildedPhoto) return null;
    const isBusy = uploadingPhotoSlot === slot;
    return (
      <label
        onClick={(e) => e.stopPropagation()}
        className="absolute right-2.5 top-2.5 z-30 inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#24211E]/82 px-2.5 py-1 text-[10px] font-semibold text-[#F6E2B0] shadow backdrop-blur-sm transition hover:bg-[#24211E]"
      >
        {isBusy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Camera className="h-3 w-3" />}
        <span>{isBusy ? 'Đang tải...' : label}</span>
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onDirectUploadGildedPhoto(slot, file);
            e.target.value = '';
          }}
        />
      </label>
    );
  };

  return (
    <div
      style={
        !isMobileFrame
          ? {
              backgroundColor: '#DFD6C7',
              backgroundImage: `linear-gradient(180deg, rgba(226,217,202,0.82) 0%, rgba(214,203,186,0.86) 100%), url('${PORCELAIN_WEDDING_TILE_BG}')`,
              backgroundSize: '100% 100%, 420px 420px',
              backgroundRepeat: 'no-repeat, repeat',
            }
          : undefined
      }
      className={`relative w-full overflow-x-clip ${
        isMobileFrame
          ? !isOpen
            ? 'h-full overflow-hidden bg-[#F2ECE1]'
            : 'min-h-full bg-[#F2ECE1]'
          : 'min-h-[100dvh] sm:px-4 sm:py-6'
      }`}
    >
      {/* Centered Glazed-Porcelain Luxury Column (ALWAYS stable full height on desktop = 0px expansion jolt!) */}
      <div
        style={silkPaperStyle}
        className={`relative mx-auto w-full overflow-x-clip ${
          isMobileFrame
            ? !isOpen
              ? 'h-full overflow-hidden'
              : 'min-h-full'
            : 'min-h-[100dvh] max-w-[440px] sm:rounded-[30px] sm:shadow-[0_36px_96px_-22px_rgba(68,48,20,0.36)] sm:ring-1 sm:ring-[#DFCAA2]'
        }`}
      >
        {/* ================================================================
            SCENE 0 OVERLAY: PHOTOREALISTIC FLAT-LAY SILK-RIBBON & PEARL WAX-SEAL ENVELOPE
            Set on the EXACT same glazed porcelain wedding tile floor as Scenes 1..8
            (Zero fake 3D doors/flaps — pure tactile 2D studio flat-lay physics & 0px desktop jolt!)
           ================================================================ */}
        {!isOpen && (
          <div
            className={
              isMobileFrame
                ? 'absolute inset-0 z-50 h-full w-full overflow-hidden'
                : 'fixed inset-0 z-50 flex items-stretch justify-center overflow-hidden sm:px-4 sm:pt-6'
            }
            style={{
              pointerEvents: isUntying ? 'none' : 'auto',
              touchAction: 'none',
              overscrollBehavior: 'none',
            }}
          >
            <motion.section
              aria-label="Phong bì lụa dấu sáp nhẫn cưới trên nền gạch men sứ"
              onClick={() => onSelectEditSection?.('envelope')}
              initial={false}
              animate={{
                opacity: isDissolving ? 0 : 1,
                scale: isDissolving ? 1.018 : 1,
              }}
              transition={{
                duration: reducedMotion ? 0.18 : isDissolving ? 0.78 : 0.4,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                ...porcelainTileSurfaceStyle,
                willChange: 'transform, opacity',
              }}
              className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-5 pb-7 pt-9 select-none sm:pb-9 sm:pt-10 ${
                isMobileFrame
                  ? ''
                  : 'max-w-[440px] sm:rounded-t-[30px] sm:shadow-[0_36px_96px_-22px_rgba(68,48,20,0.36)] sm:ring-1 sm:ring-[#DFCAA2]'
              }`}
            >
              {/* Soft Natural Morning Window Sunlight & Sheer Curtain Glaze Across Ceramic Tiles */}
              <div
                aria-hidden="true"
                style={{
                  background:
                    'linear-gradient(128deg, rgba(255,253,246,0.58) 0%, rgba(255,250,238,0.18) 38%, rgba(196,168,118,0.1) 72%, rgba(255,252,244,0.32) 100%)',
                }}
                className="pointer-events-none absolute inset-0 z-[1]"
              />

              {/* Delicate Corner Champagne Botanical Accents Resting on Porcelain Tile */}
              <img
                src="/images/covers/floral-champagne-rose.webp"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -left-8 -top-6 z-[2] w-36 opacity-85 drop-shadow-[0_8px_14px_rgba(92,66,24,0.14)] sm:w-40"
              />
              <img
                src="/images/covers/floral-champagne-rose.webp"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-7 -right-8 z-[2] w-36 rotate-180 opacity-85 drop-shadow-[0_8px_14px_rgba(92,66,24,0.14)] sm:w-40"
              />

              {/* Inner Gilded Porcelain Border Hairline */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3.5 z-[2] rounded-[22px] border border-[#D4B06A]/50"
              />

              {/* 1. TOP CALLIGRAPHY PLAQUE ON GLAZED PORCELAIN */}
              <motion.div
                initial={false}
                animate={
                  isCardGliding
                    ? { opacity: 0, y: -18 }
                    : isUntying
                      ? { opacity: 0.45, y: -6 }
                      : { opacity: 1, y: 0 }
                }
                transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
                style={{ willChange: 'transform, opacity' }}
                className="relative z-20 flex flex-col items-center px-3 text-center"
              >
                {guestName ? (
                  <div className="mb-2 rounded-full border border-[#DEC79B] bg-[#FFFDF9]/92 px-4 py-1 shadow-[0_6px_16px_-8px_rgba(104,74,24,0.28)]">
                    <span className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#8A672F]">
                      Kính mời:{' '}
                    </span>
                    <span
                      style={{ fontFamily: SERIF_FONT }}
                      className="text-sm font-semibold text-[#4B3619]"
                    >
                      {guestName}
                    </span>
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#E2CAA0]/85 bg-[#FFFDF9]/88 px-3.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.26em] text-[#8E692C] shadow-2xs">
                    <span className="h-1 w-1 rounded-full bg-[#C59B49]" />
                    <span>THIỆP MỜI CƯỚI</span>
                    <span className="h-1 w-1 rounded-full bg-[#C59B49]" />
                  </span>
                )}

                <p
                  style={{ fontFamily: SCRIPT_FONT }}
                  className="mt-2 px-3 py-0.5 text-[32px] font-semibold leading-[1.34] text-[#7D5516] drop-shadow-[0_1px_0_rgba(255,255,255,0.85)] sm:text-[36px]"
                >
                  {groomShort} <span className="mx-1 text-[23px] text-[#B98D44]">&amp;</span> {brideShort}
                </p>

                <p
                  style={{ fontFamily: SERIF_FONT }}
                  className="mt-0.5 text-[11.5px] font-semibold tracking-[0.24em] text-[#8F6B32]"
                >
                  {dateTriplet.day} • {dateTriplet.month.replace('Tháng ', '')} • {dateTriplet.year}
                </p>
              </motion.div>

              {/* 2. CENTER STUDIO-PHOTOGRAPHED HANDMADE PEARL-COTTON & SILK-RIBBON ENVELOPE */}
              <div className="relative z-30 my-auto flex w-full flex-col items-center justify-center py-2">
                {/* Warm Champagne Sunbeam Halo Blooming Gently Behind Envelope on Untie */}
                <motion.div
                  aria-hidden="true"
                  initial={false}
                  animate={
                    isCardGliding
                      ? { opacity: 0.85, scale: 1.18 }
                      : isUntying
                        ? { opacity: 0.65, scale: 0.98 }
                        : { opacity: 0, scale: 0.72 }
                  }
                  transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    width: '330px',
                    height: '330px',
                    background:
                      'radial-gradient(circle, rgba(255,251,238,0.9) 0%, rgba(232,199,126,0.28) 46%, transparent 74%)',
                    willChange: 'transform, opacity',
                  }}
                  className="pointer-events-none absolute rounded-full"
                />

                {/* Whisper-Light Drifting Ivory-Champagne Magnolia Petals & Sunlit Dust Motes */}
                {isUntying && !reducedMotion && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-45 flex items-center justify-center"
                  >
                    <motion.span
                      initial={{ scale: 0.52, opacity: 0.75 }}
                      animate={{ scale: 2.25, opacity: 0 }}
                      transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                      style={{ willChange: 'transform, opacity' }}
                      className="absolute h-24 w-24 rounded-full border border-[#DFB968]/80"
                    />
                    {ENVELOPE_SPARK_DOTS.map((p, idx) => (
                      <motion.span
                        key={idx}
                        initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }}
                        animate={{ x: p.x, y: p.y, scale: [0.3, 1.1, 0], opacity: [0, 0.9, 0] }}
                        transition={{ duration: 0.95, delay: p.delay, ease: 'easeOut' }}
                        style={{ width: p.size, height: p.size, willChange: 'transform, opacity' }}
                        className="absolute rounded-full bg-[#EED089]"
                      />
                    ))}
                    {GILDED_MAGNOLIA_PETALS.map((petal, idx) => (
                      <motion.span
                        key={`mag-${idx}`}
                        initial={{ x: 0, y: 6, scale: 0.35, rotate: 0, opacity: 0 }}
                        animate={{
                          x: petal.x,
                          y: petal.y,
                          scale: [0.35, 1.04, 0.76],
                          rotate: petal.rotate,
                          opacity: [0, 0.94, 0],
                        }}
                        transition={{
                          duration: 1.58,
                          delay: petal.delay,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{
                          width: petal.size,
                          height: petal.size * 0.62,
                          backgroundColor: petal.color,
                          borderRadius: '72% 14% 72% 14%',
                          boxShadow: '0 3px 8px rgba(122,88,28,0.16)',
                          willChange: 'transform, opacity',
                        }}
                        className="absolute"
                      />
                    ))}
                  </div>
                )}

                {/* TACTILE FLAT-LAY ENVELOPE STAGE (Pure 2D Overhead Studio Layers — Zero Fake 3D!) */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenEnvelope();
                  }}
                  aria-label="Chạm dấu sáp nhẫn cưới để mở phong thư"
                  style={{
                    aspectRatio: '780 / 568',
                    transform: isCardGliding
                      ? 'translate3d(0, 20px, 0) scale(1.015)'
                      : 'translate3d(0, 0, 0) scale(1)',
                    filter:
                      'drop-shadow(0 22px 30px rgba(74, 52, 18, 0.22)) drop-shadow(0 5px 10px rgba(74, 52, 18, 0.12))',
                    transition: 'transform 1180ms cubic-bezier(0.22, 1, 0.36, 1)',
                    willChange: 'transform',
                  }}
                  className="group relative w-[min(92%,352px)] cursor-pointer overflow-visible text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B98D44]"
                >
                  {/* LAYER 1 (z-10): REAL SHADED PEARL-COTTON INNER CAVITY */}
                  <img
                    src={GILDED_ENV_CAVITY}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    style={{
                      transform: isCardGliding
                        ? 'translate3d(0, 14%, 0)'
                        : 'translate3d(0, 0, 0)',
                      transition: 'transform 1220ms cubic-bezier(0.22, 1, 0.36, 1)',
                      willChange: 'transform',
                    }}
                    className="pointer-events-none absolute inset-0 z-10 h-full w-full object-contain"
                  />

                  {/* LAYER 2 (z-20): CONCEALED INDOCHINE GILDED ARCH CARD INSIDE THE COTTON POCKET
                      - 0% visible while sealed (tucked completely behind opaque front pocket & top flap).
                      - Slides smoothly UPWARD out of the cotton pocket throat during 'gliding'! */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-[13%] bottom-[5%] top-[-66%] z-20 overflow-hidden"
                  >
                    <div
                      style={{
                        opacity: isCardGliding ? 1 : 0,
                        transform: isCardGliding
                          ? 'translate3d(0, 3%, 0)'
                          : 'translate3d(0, 64%, 0)',
                        boxShadow:
                          '0 18px 34px -10px rgba(78, 54, 18, 0.32), 0 2px 8px rgba(78, 54, 18, 0.12)',
                        transition:
                          'transform 1280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease-out',
                        willChange: 'transform, opacity',
                      }}
                      className="relative mx-auto flex h-[86%] w-full flex-col items-center justify-between rounded-t-[130px] rounded-b-[10px] border-2 border-[#D9B874] bg-gradient-to-b from-[#FFFDF9] via-[#FBF6EA] to-[#F5ECDA] px-4 pb-3.5 pt-5 text-center"
                    >
                      <div className="pointer-events-none absolute inset-[5px] rounded-t-[124px] rounded-b-[6px] border border-[#E5CFA2]" />

                      <div className="relative z-10 flex flex-col items-center">
                        <span
                          style={{ fontFamily: SERIF_FONT }}
                          className="text-[7.5px] font-bold uppercase tracking-[0.26em] text-[#9A7332]"
                        >
                          SAVE THE DATE • {monogram}
                        </span>
                        <p
                          style={{ fontFamily: SCRIPT_FONT }}
                          className="mt-0.5 px-1 text-[20px] font-semibold leading-[1.25] text-[#835B18]"
                        >
                          {groomShort} <span className="text-[15px] text-[#C29543]">&amp;</span> {brideShort}
                        </p>
                      </div>

                      {/* Arched Couple Portrait Revealed Only As Card Glides Out of Pocket! */}
                      <div className="relative z-10 my-1 aspect-[4/4.2] w-[74%] overflow-hidden rounded-t-[90px] rounded-b-[8px] border border-[#D8B774] bg-[#EDE3D1] shadow-xs">
                        <img
                          src={heroPhoto}
                          alt=""
                          className="h-full w-full object-cover object-top"
                        />
                      </div>

                      <p
                        style={{ fontFamily: SERIF_FONT }}
                        className="relative z-10 text-[8.5px] font-bold tracking-[0.22em] text-[#7E5B22]"
                      >
                        {dateTriplet.day} • {dateTriplet.month.replace('Tháng ', '')} • {dateTriplet.year}
                      </p>
                    </div>
                  </div>

                  {/* LAYER 3 (z-30): REAL PHOTOGRAPHED OPAQUE LOWER & SIDE COTTON POCKET
                      Glides gently downward along the porcelain table as the inner card slides up! */}
                  <img
                    src={GILDED_ENV_POCKET}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    style={{
                      transform: isCardGliding
                        ? 'translate3d(0, 18%, 0)'
                        : 'translate3d(0, 0, 0)',
                      transition: 'transform 1220ms cubic-bezier(0.22, 1, 0.36, 1)',
                      willChange: 'transform',
                    }}
                    className="pointer-events-none absolute inset-0 z-30 h-full w-full object-contain"
                  />

                  {/* LAYER 4: REAL DECKLE-EDGE TOP COTTON V-FLAP (Pure 2D Flat-Lay Slide — Zero 3D Hinge!)
                      - z-35 when sealed so it sits cleanly over the pocket seam;
                      - Drops behind the rising card (z-15) and glides gently upward as sleeve parts! */}
                  <img
                    src={GILDED_ENV_TOP_FLAP}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    style={{
                      zIndex: isCardGliding ? 15 : 35,
                      opacity: isCardGliding ? 0.32 : 1,
                      transform: isCardGliding
                        ? 'translate3d(0, -16%, 0) scale(0.985)'
                        : 'translate3d(0, 0, 0) scale(1)',
                      filter: isCardGliding
                        ? 'none'
                        : 'drop-shadow(0 2px 3px rgba(82, 58, 22, 0.14))',
                      transition:
                        'transform 1080ms cubic-bezier(0.22, 1, 0.36, 1), opacity 820ms ease-out',
                      willChange: 'transform, opacity',
                    }}
                    className="pointer-events-none absolute inset-0 h-full w-full object-contain"
                  />

                  {/* LAYER 5A (z-40): REAL LEFT PLEATED CHAMPAGNE-IVORY SILK SATIN RIBBON
                      Unties and glides smoothly left across the cotton envelope! */}
                  <img
                    src={GILDED_RIBBON_LEFT}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    style={{
                      opacity: isUntying ? 0 : 1,
                      transform: isUntying
                        ? 'translate3d(-54%, 6px, 0) rotate(-2.5deg)'
                        : 'translate3d(0, 0, 0) rotate(0deg)',
                      transition:
                        'transform 760ms cubic-bezier(0.22, 1, 0.36, 1), opacity 540ms ease-out 110ms',
                      willChange: 'transform, opacity',
                    }}
                    className="pointer-events-none absolute inset-0 z-40 h-full w-full object-contain"
                  />

                  {/* LAYER 5B (z-40): REAL RIGHT PLEATED CHAMPAGNE-IVORY SILK SATIN RIBBON
                      Unties and glides smoothly right across the cotton envelope! */}
                  <img
                    src={GILDED_RIBBON_RIGHT}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    style={{
                      opacity: isUntying ? 0 : 1,
                      transform: isUntying
                        ? 'translate3d(54%, 6px, 0) rotate(2.5deg)'
                        : 'translate3d(0, 0, 0) rotate(0deg)',
                      transition:
                        'transform 760ms cubic-bezier(0.22, 1, 0.36, 1), opacity 540ms ease-out 110ms',
                      willChange: 'transform, opacity',
                    }}
                    className="pointer-events-none absolute inset-0 z-40 h-full w-full object-contain"
                  />

                  {/* LAYER 6 (z-50): REAL MARBLED PEARL-GOLD INTERLOCKING WEDDING RINGS WAX SEAL
                      Positioned at exact sub-pixel studio photograph coordinates! */}
                  <div
                    aria-hidden="true"
                    style={{
                      left: '35.641%',
                      top: '33.627%',
                      width: '28.718%',
                      height: '39.437%',
                      opacity: isUntying ? 0 : 1,
                      transform: isUntying
                        ? 'translate3d(12px, -14px, 0) scale(1.07) rotate(8deg)'
                        : 'translate3d(0, 0, 0) scale(1) rotate(0deg)',
                      filter: isUntying
                        ? 'drop-shadow(0 14px 18px rgba(72, 50, 16, 0.32))'
                        : 'drop-shadow(0 6px 10px rgba(72, 50, 16, 0.24))',
                      transition:
                        'transform 580ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease-out 160ms, filter 420ms ease-out',
                      willChange: 'transform, opacity',
                    }}
                    className="pointer-events-none absolute z-50"
                  >
                    <img
                      src={GILDED_PEARL_WAX_SEAL}
                      alt=""
                      draggable={false}
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.045] group-active:scale-97"
                    />
                  </div>
                </button>
              </div>

              {/* 3. BOTTOM TACTILE PORCELAIN CTA PILL */}
              <motion.div
                initial={false}
                animate={
                  isUntying
                    ? { opacity: 0, y: 12 }
                    : { opacity: 1, y: 0 }
                }
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                style={{ willChange: 'transform, opacity' }}
                className="relative z-20 flex flex-col items-center gap-1.5 px-4 text-center"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenEnvelope();
                  }}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#D4AF62] bg-gradient-to-b from-[#FFFDF9] to-[#F6ECD7] px-6 py-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#7A561F] shadow-[0_10px_24px_-10px_rgba(116,82,24,0.42)] transition duration-300 hover:-translate-y-0.5 hover:border-[#B98D44] hover:shadow-[0_14px_28px_-10px_rgba(116,82,24,0.5)] active:scale-97"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#C59B49]" />
                  <span>{data.envelopeHintText}</span>
                </button>
              </motion.div>
            </motion.section>
          </div>
        )}

        {/* ================================================================
            REAL INVITATION BODY (MOUNTED UNDERNEATH ON IDENTICAL PORCELAIN TILE!)
           ================================================================ */}
        <motion.main
          aria-hidden={!isOpen}
          initial={false}
          animate={
            isOpen || isUntying
              ? { opacity: 1 }
              : { opacity: 0 }
          }
          transition={{
            opacity: { duration: 0.45, ease: 'easeOut' },
          }}
          style={{ willChange: isOpen ? 'auto' : 'opacity' }}
          className={`relative pb-24 ${!isOpen ? 'pointer-events-none select-none' : ''}`}
        >
              {/* --------------------------------------------------------------
                  SCENE 1: FULL-BLEED INDOCHINE ARCHWAY HERO ON PORCELAIN TILE
                 -------------------------------------------------------------- */}
              <section
                onClick={() => onSelectEditSection?.('hero')}
                className="relative min-h-[610px] w-full overflow-hidden px-4 pb-8 pt-8 text-center"
              >
                {/* Translucent Sunlit Glaze (keeps glazed porcelain wedding tiles clearly visible!) */}
                <div
                  style={{
                    background:
                      'radial-gradient(ellipse at 50% 18%, rgba(255,253,246,0.46) 0%, rgba(255,250,238,0.14) 52%, transparent 78%)',
                  }}
                  className="pointer-events-none absolute inset-0"
                />

                {/* Top Corner Champagne Botanical Sprays Resting Over Porcelain Tiles */}
                <BespokeDraggableItem
                  slotId="ga-floral-top-left"
                  label="Hoa góc trên trái"
                  baseZIndex={22}
                  controls={layerControls}
                  className="pointer-events-none absolute -left-8 -top-6 w-44 sm:w-48"
                >
                  <img
                    src="/images/covers/floral-champagne-rose.webp"
                    alt=""
                    aria-hidden="true"
                    className="h-auto w-full opacity-90 drop-shadow-[0_8px_14px_rgba(92,66,24,0.15)]"
                  />
                </BespokeDraggableItem>
                <BespokeDraggableItem
                  slotId="ga-floral-top-right"
                  label="Hoa góc trên phải"
                  baseZIndex={22}
                  baseFlipX
                  controls={layerControls}
                  className="pointer-events-none absolute -right-8 -top-6 w-44 sm:w-48"
                >
                  <img
                    src="/images/covers/floral-champagne-rose.webp"
                    alt=""
                    aria-hidden="true"
                    className="h-auto w-full opacity-90 drop-shadow-[0_8px_14px_rgba(92,66,24,0.15)]"
                  />
                </BespokeDraggableItem>

                {/* Grand Indochine Sculpted Arch Frame */}
                <div className="relative z-10 mx-auto mt-3 max-w-[368px] overflow-hidden rounded-t-[184px] rounded-b-[28px] border-2 border-[#D9B874] bg-[#FBF7EE] p-2 shadow-[0_26px_64px_-20px_rgba(122,86,30,0.34)]">
                  <div className="relative overflow-hidden rounded-t-[176px] rounded-b-[20px] border border-[#E6CE9B]">
                    {/* Hanging Minimalist Crystal Drops (Original SVG) */}
                    <svg
                      viewBox="0 0 360 72"
                      fill="none"
                      className="pointer-events-none absolute inset-x-0 top-0 z-20 w-full"
                      aria-hidden="true"
                    >
                      {[42, 318].map((x, idx) => (
                        <g key={idx}>
                          <line x1={x} y1="0" x2={x} y2="34" stroke="#DFBD74" strokeWidth="1" />
                          <path
                            d={`M${x} 34L${x + 6} 44L${x} 54L${x - 6} 44Z`}
                            fill="#FFF4CE"
                            stroke="#C89B45"
                            strokeWidth="1"
                          />
                        </g>
                      ))}
                    </svg>

                    {/* Top Typography Band inside Arch */}
                    <div className="relative z-20 bg-gradient-to-b from-[#FFFDF7] via-[#FAF3E4]/95 to-transparent px-6 pb-8 pt-14">
                      {guestName && (
                        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9A712C]">
                          Kính mời {guestName}
                        </p>
                      )}
                      <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8E6A30]">
                        <InlineGildedText
                          value={data.heroEyebrow}
                          onCommit={
                            onInlinePatchGilded
                              ? (v) => onInlinePatchGilded({ heroEyebrow: v })
                              : undefined
                          }
                          ariaLabel="Dòng tiêu đề đầu thiệp"
                        />
                      </p>
                      <h1
                        style={{ fontFamily: SCRIPT_FONT }}
                        className="mt-2 px-2 py-1 text-[36px] font-semibold leading-[1.34] text-[#8B601B] sm:text-[40px]"
                      >
                        <InlineGildedText
                          value={groomShort}
                          onCommit={
                            onInlinePatchCouple
                              ? (v) => onInlinePatchCouple({ groomName: v })
                              : undefined
                          }
                          ariaLabel="Tên Chú Rể"
                        />
                        <span className="mx-1.5 text-[26px] text-[#C29543]">&amp;</span>
                        <InlineGildedText
                          value={brideShort}
                          onCommit={
                            onInlinePatchCouple
                              ? (v) => onInlinePatchCouple({ brideName: v })
                              : undefined
                          }
                          ariaLabel="Tên Cô Dâu"
                        />
                      </h1>
                    </div>

                    {/* Full-Bleed Bridal Photo inside Lower Arch */}
                    <div className="relative -mt-6 aspect-[4/5] w-full overflow-hidden bg-[#EFE6D6]">
                      {renderUploadPhotoOverlay('heroPhotoUrl', 'Đổi ảnh bìa')}
                      <SmartFittedImage
                        src={heroPhoto}
                        alt={`Ảnh cưới ${groomShort} và ${brideShort}`}
                        override={card.customDesign?.subElementOverrides?.['ga-hero-photo']}
                        className="h-full w-full"
                      />
                      {/* Soft top & bottom silk fade */}
                      <div
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(250,243,228,0.88) 0%, rgba(250,243,228,0) 24%, rgba(250,246,238,0) 68%, rgba(250,246,238,0.96) 100%)',
                        }}
                        className="pointer-events-none absolute inset-0"
                      />
                      <div className="absolute inset-x-0 bottom-4 z-20 flex flex-col items-center gap-1 px-4">
                        <span
                          style={{ fontFamily: SERIF_FONT }}
                          className="text-xs italic tracking-wide text-[#705224]"
                        >
                          {data.scrollCueText}
                        </span>
                        <ChevronDown className="h-4 w-4 animate-bounce text-[#B98D44]" />
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <PorcelainWeddingTileDivider variant="rings" />

              {/* --------------------------------------------------------------
                  SCENE 2: INTERACTIVE GOLD-FOIL SCRATCH-TO-REVEAL DATE
                 -------------------------------------------------------------- */}
              <section
                onClick={() => onSelectEditSection?.('countdown')}
                className="relative px-5 py-7 text-center"
              >
                <div className="mx-auto max-w-[368px] rounded-[28px] border border-[#E4CCA0]/90 bg-[#FFFDF9]/84 px-4 py-6 shadow-[0_16px_38px_-18px_rgba(104,74,24,0.24)] backdrop-blur-[1.5px]">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9B7435]">
                    SAVE THE DATE
                  </p>
                  <h2
                    style={{ fontFamily: SCRIPT_FONT }}
                    className="mt-1 px-2 py-0.5 text-[33px] font-semibold leading-[1.34] text-[#8F6520] sm:text-[36px]"
                  >
                    <InlineGildedText
                      value={data.scratchSectionTitle}
                      onCommit={
                        onInlinePatchGilded
                          ? (v) => onInlinePatchGilded({ scratchSectionTitle: v })
                          : undefined
                      }
                      ariaLabel="Tiêu đề cào ngày cưới"
                    />
                  </h2>
                  <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#6C5432]">
                    <Sparkles className="h-3.5 w-3.5 text-[#C69C4B]" />
                    <span>
                      <InlineGildedText
                        value={data.scratchInstructionText}
                        onCommit={
                          onInlinePatchGilded
                            ? (v) => onInlinePatchGilded({ scratchInstructionText: v })
                            : undefined
                        }
                        ariaLabel="Hướng dẫn cào thẻ ngày cưới"
                      />
                    </span>
                  </p>

                  {/* 3 Sculpted Arch Gold-Foil Scratch Cards */}
                  <div className="mt-6 grid grid-cols-3 gap-3">
                    <ScratchFoilArchCard
                      value={dateTriplet.day}
                      label="Ngày"
                      revealed={scratchedSlots[0]}
                      onReveal={() => markSlotRevealed(0)}
                      reducedMotion={reducedMotion}
                    />
                    <ScratchFoilArchCard
                      value={dateTriplet.month}
                      label="Tháng"
                      revealed={scratchedSlots[1]}
                      onReveal={() => markSlotRevealed(1)}
                      reducedMotion={reducedMotion}
                    />
                    <ScratchFoilArchCard
                      value={dateTriplet.year}
                      label="Năm"
                      revealed={scratchedSlots[2]}
                      onReveal={() => markSlotRevealed(2)}
                      reducedMotion={reducedMotion}
                    />
                  </div>

                  {/* WCAG 2.2 AA Single-Tap / Keyboard Alternative + Reset Preview Button */}
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                    {!allDatesRevealed ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setScratchedSlots([true, true, true]);
                        }}
                        className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#D8BE86] bg-white/90 px-4 py-1.5 text-[11px] font-semibold text-[#7A5720] shadow-xs transition hover:border-[#B98D44] hover:bg-[#FFFDF7]"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-[#C59B49]" />
                        <span>Chạm mở nhanh cả 3 ô</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setScratchedSlots([false, false, false]);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[10.5px] font-medium text-[#9A7A45] transition hover:bg-[#EFE5D1]"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Cào thử lại</span>
                      </button>
                    )}
                  </div>

                  {/* Revealed Lunar Date & Save-to-Calendar Actions */}
                  <AnimatePresence>
                    {allDatesRevealed && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4 }}
                        className="mt-4 rounded-2xl border border-[#E4CFA3] bg-[#FFFDF8]/95 px-4 py-3.5 shadow-xs"
                      >
                        <p
                          style={{ fontFamily: SERIF_FONT }}
                          className="text-sm font-semibold text-[#5E431B]"
                        >
                          {card.weddingTimeDisplay} • {card.weddingDateDisplay}
                        </p>
                        {card.lunarDateDisplay && (
                          <p className="mt-0.5 text-[11.5px] italic text-[#8A6D3F]">
                            ({card.lunarDateDisplay})
                          </p>
                        )}
                        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                          <a
                            href={buildGoogleCalendarUrl({
                              title: `Lễ Thành Hôn ${card.groom.shortName} & ${card.bride.shortName}`,
                              targetIsoDate: card.targetIsoDate,
                              eventTime: card.weddingTimeDisplay,
                              venueName: data.venueName,
                              address: data.venueAddress,
                            })}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#9B722E] px-3.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#7F5C22]"
                          >
                            <CalendarPlus className="h-3.5 w-3.5" />
                            <span>Lưu Google Calendar</span>
                          </a>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              downloadIcsFile(
                                {
                                  title: `Lễ Thành Hôn ${card.groom.shortName} & ${card.bride.shortName}`,
                                  targetIsoDate: card.targetIsoDate,
                                  eventTime: card.weddingTimeDisplay,
                                  venueName: data.venueName,
                                  address: data.venueAddress,
                                },
                                card.slug || 'le-thanh-hon'
                              );
                            }}
                            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[#D8BE86] bg-white px-3.5 py-1.5 text-[11px] font-semibold text-[#6F501F] transition hover:bg-[#FAF4E8]"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>Lịch iPhone (.ics)</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </section>

              <PorcelainWeddingTileDivider variant="hearts" />

              {/* --------------------------------------------------------------
                  SCENE 3: SCULPTED DOUBLE-ARCH FAMILY PROCLAMATION
                 -------------------------------------------------------------- */}
              <section
                onClick={() => onSelectEditSection?.('story')}
                className="relative px-4 py-6"
              >
                <div className="relative mx-auto max-w-[376px] overflow-hidden rounded-t-[188px] rounded-b-[28px] border-2 border-[#D9B874] bg-gradient-to-b from-[#FFFDF9]/94 to-[#FBF5E9]/92 px-7 pb-9 pt-16 text-center shadow-[0_20px_50px_-22px_rgba(122,86,30,0.28)] backdrop-blur-[1.5px]">
                  <div className="pointer-events-none absolute inset-[6px] rounded-t-[182px] rounded-b-[22px] border border-[#E6CE9B]/80" />

                  <div className="relative z-10">
                    {/* Top Gilded Crest */}
                    <div className="mx-auto mb-3 flex items-center justify-center gap-2 text-[#C29747]">
                      <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#C29747]" />
                      <Sparkles className="h-4 w-4" />
                      <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#C29747]" />
                    </div>

                    <p className="whitespace-pre-line text-[10.5px] font-semibold uppercase leading-relaxed tracking-[0.2em] text-[#8E6A30]">
                      <InlineGildedText
                        value={data.proclamationEyebrow}
                        multiline
                        onCommit={
                          onInlinePatchGilded
                            ? (v) => onInlinePatchGilded({ proclamationEyebrow: v })
                            : undefined
                        }
                        ariaLabel="Lời báo tin hôn lễ"
                      />
                    </p>

                    {/* Groom Family Block */}
                    <div className="mt-5">
                      <p
                        style={{ fontFamily: SCRIPT_FONT }}
                        className="px-2 py-0.5 text-[30px] font-semibold leading-[1.36] text-[#8F641D] sm:text-[33px]"
                      >
                        {card.groom.fullName}
                      </p>
                      <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9A7A45]">
                        {card.groom.roleTitle || 'Trưởng Nam'} • Nhà Trai
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#4D3B26]">
                        <InlineGildedText
                          value={card.groom.fatherName}
                          onCommit={
                            onInlinePatchFamily
                              ? (v) => onInlinePatchFamily({ side: 'groom', fatherName: v })
                              : undefined
                          }
                          ariaLabel="Bố chú rể"
                        />{' '}
                        &amp;{' '}
                        <InlineGildedText
                          value={card.groom.motherName}
                          onCommit={
                            onInlinePatchFamily
                              ? (v) => onInlinePatchFamily({ side: 'groom', motherName: v })
                              : undefined
                          }
                          ariaLabel="Mẹ chú rể"
                        />
                      </p>
                      {card.groom.familyAddress && (
                        <p className="mt-0.5 text-[11px] text-[#7A6345]">
                          {card.groom.familyAddress}
                        </p>
                      )}
                    </div>

                    <div className="my-4 flex items-center justify-center gap-3 text-[#C59B49]">
                      <span className="h-px w-10 bg-[#E3CCA0]" />
                      <span style={{ fontFamily: SCRIPT_FONT }} className="text-2xl">
                        &amp;
                      </span>
                      <span className="h-px w-10 bg-[#E3CCA0]" />
                    </div>

                    {/* Bride Family Block */}
                    <div>
                      <p
                        style={{ fontFamily: SCRIPT_FONT }}
                        className="px-2 py-0.5 text-[30px] font-semibold leading-[1.36] text-[#8F641D] sm:text-[33px]"
                      >
                        {card.bride.fullName}
                      </p>
                      <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9A7A45]">
                        {card.bride.roleTitle || 'Ái Nữ'} • Nhà Gái
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#4D3B26]">
                        <InlineGildedText
                          value={card.bride.fatherName}
                          onCommit={
                            onInlinePatchFamily
                              ? (v) => onInlinePatchFamily({ side: 'bride', fatherName: v })
                              : undefined
                          }
                          ariaLabel="Bố cô dâu"
                        />{' '}
                        &amp;{' '}
                        <InlineGildedText
                          value={card.bride.motherName}
                          onCommit={
                            onInlinePatchFamily
                              ? (v) => onInlinePatchFamily({ side: 'bride', motherName: v })
                              : undefined
                          }
                          ariaLabel="Mẹ cô dâu"
                        />
                      </p>
                      {card.bride.familyAddress && (
                        <p className="mt-0.5 text-[11px] text-[#7A6345]">
                          {card.bride.familyAddress}
                        </p>
                      )}
                    </div>

                    {/* Warm Invitation Message */}
                    <p
                      style={{ fontFamily: SERIF_FONT }}
                      className="mx-auto mt-6 max-w-[300px] text-[14px] italic leading-relaxed text-[#5C462A]"
                    >
                      <InlineGildedText
                        value={data.proclamationBody}
                        multiline
                        onCommit={
                          onInlinePatchGilded
                            ? (v) => onInlinePatchGilded({ proclamationBody: v })
                            : undefined
                        }
                        ariaLabel="Lời mời trân trọng"
                      />
                    </p>
                  </div>
                </div>
              </section>

              {/* --------------------------------------------------------------
                  SCENE 4: ALTERNATING VERTICAL GILDED TIMELINE
                 -------------------------------------------------------------- */}
              <section
                onClick={() => onSelectEditSection?.('timeline')}
                className="relative px-5 py-8 text-center"
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9B7435]">
                  WEDDING PROGRAM
                </p>
                <h2
                  style={{ fontFamily: SCRIPT_FONT }}
                  className="mt-1 px-2 py-0.5 text-[33px] font-semibold leading-[1.34] text-[#8F6520] sm:text-[36px]"
                >
                  <InlineGildedText
                    value={data.timelineTitle}
                    onCommit={
                      onInlinePatchGilded
                        ? (v) => onInlinePatchGilded({ timelineTitle: v })
                        : undefined
                    }
                    ariaLabel="Tiêu đề lịch trình"
                  />
                </h2>

                <div className="relative mx-auto mt-8 max-w-[364px]">
                  {/* Center Vertical Gold Hairline */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3 left-1/2 top-3 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-[#D1AA5C] to-transparent"
                  />

                  <div className="space-y-7">
                    {timeline.map((item, idx) => {
                      const iconLeft = idx % 2 === 0;
                      return (
                        <div
                          key={item.id || idx}
                          className="relative grid grid-cols-[1fr_24px_1fr] items-center gap-2"
                        >
                          {/* Left Column */}
                          <div className={`flex ${iconLeft ? 'justify-end pr-2' : 'flex-col items-end pr-2 text-right'}`}>
                            {iconLeft ? (
                              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E5CFA2] bg-[#FFFDF8]/95 shadow-xs">
                                <GildedTimelineIcon icon={item.icon} />
                              </div>
                            ) : (
                              <>
                                <span
                                  style={{ fontFamily: SERIF_FONT }}
                                  className="text-lg font-semibold text-[#8F641D]"
                                >
                                  <InlineGildedText
                                    value={item.time}
                                    onCommit={
                                      onInlinePatchTimeline
                                        ? (v) => onInlinePatchTimeline(idx, { time: v })
                                        : undefined
                                    }
                                    ariaLabel={`Giờ mốc ${idx + 1}`}
                                  />
                                </span>
                                <span className="mt-0.5 text-xs font-medium leading-snug text-[#4E3B25]">
                                  <InlineGildedText
                                    value={item.title}
                                    onCommit={
                                      onInlinePatchTimeline
                                        ? (v) => onInlinePatchTimeline(idx, { title: v })
                                        : undefined
                                    }
                                    ariaLabel={`Nội dung mốc ${idx + 1}`}
                                  />
                                </span>
                              </>
                            )}
                          </div>

                          {/* Center Diamond Star Node */}
                          <div className="relative z-10 flex items-center justify-center">
                            <span className="h-2.5 w-2.5 rotate-45 border border-[#B98D44] bg-[#FFF8E4] shadow-[0_0_10px_rgba(201,158,78,0.6)]" />
                          </div>

                          {/* Right Column */}
                          <div className={`flex ${iconLeft ? 'flex-col items-start pl-2 text-left' : 'justify-start pl-2'}`}>
                            {iconLeft ? (
                              <>
                                <span
                                  style={{ fontFamily: SERIF_FONT }}
                                  className="text-lg font-semibold text-[#8F641D]"
                                >
                                  <InlineGildedText
                                    value={item.time}
                                    onCommit={
                                      onInlinePatchTimeline
                                        ? (v) => onInlinePatchTimeline(idx, { time: v })
                                        : undefined
                                    }
                                    ariaLabel={`Giờ mốc ${idx + 1}`}
                                  />
                                </span>
                                <span className="mt-0.5 text-xs font-medium leading-snug text-[#4E3B25]">
                                  <InlineGildedText
                                    value={item.title}
                                    onCommit={
                                      onInlinePatchTimeline
                                        ? (v) => onInlinePatchTimeline(idx, { title: v })
                                        : undefined
                                    }
                                    ariaLabel={`Nội dung mốc ${idx + 1}`}
                                  />
                                </span>
                              </>
                            ) : (
                              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E5CFA2] bg-[#FFFDF8]/95 shadow-xs">
                                <GildedTimelineIcon icon={item.icon} />
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* --------------------------------------------------------------
                  SCENE 5: HAUTE SERIF LIVE COUNTDOWN
                 -------------------------------------------------------------- */}
              <section
                onClick={() => onSelectEditSection?.('countdown')}
                className="relative px-5 py-7 text-center"
              >
                <h2
                  style={{ fontFamily: SCRIPT_FONT }}
                  className="px-2 py-0.5 text-[32px] font-semibold leading-[1.34] text-[#8F6520]"
                >
                  <InlineGildedText
                    value={data.countdownTitle}
                    onCommit={
                      onInlinePatchGilded
                        ? (v) => onInlinePatchGilded({ countdownTitle: v })
                        : undefined
                    }
                    ariaLabel="Tiêu đề đếm ngược"
                  />
                </h2>

                <div className="mx-auto mt-4 flex max-w-[340px] items-center justify-center gap-2 rounded-2xl border border-[#E5CFA2] bg-[#FFFDF8]/90 px-4 py-4 shadow-xs">
                  {(
                    [
                      { val: countdown.days, label: 'Ngày' },
                      { val: countdown.hours, label: 'Giờ' },
                      { val: countdown.minutes, label: 'Phút' },
                      { val: countdown.seconds, label: 'Giây' },
                    ] as const
                  ).map((item, idx) => (
                    <React.Fragment key={item.label}>
                      <div className="flex min-w-[54px] flex-col items-center">
                        <span
                          style={{ fontFamily: SERIF_FONT }}
                          className="text-[30px] font-semibold leading-none tabular-nums text-[#8F641D]"
                        >
                          {item.val}
                        </span>
                        <span className="mt-1.5 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#8A6D3F]">
                          {item.label}
                        </span>
                      </div>
                      {idx < 3 && (
                        <span className="-mt-4 font-serif text-xl text-[#D1AA5C]">:</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </section>

              {/* --------------------------------------------------------------
                  SCENE 6: GRAND VENUE SHOWCASE & GOLD-FRAMED INTERACTIVE MAP
                 -------------------------------------------------------------- */}
              <section
                onClick={() => onSelectEditSection?.('venue')}
                className="relative py-7 text-center"
              >
                <div className="px-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9B7435]">
                    VENUE &amp; DIRECTIONS
                  </p>
                  <h2
                    style={{ fontFamily: SCRIPT_FONT }}
                    className="mt-1 px-2 py-0.5 text-[33px] font-semibold leading-[1.34] text-[#8F6520] sm:text-[36px]"
                  >
                    <InlineGildedText
                      value={data.venueSectionTitle}
                      onCommit={
                        onInlinePatchGilded
                          ? (v) => onInlinePatchGilded({ venueSectionTitle: v })
                          : undefined
                      }
                      ariaLabel="Tiêu đề địa điểm"
                    />
                  </h2>
                  <p
                    style={{ fontFamily: SERIF_FONT }}
                    className="mt-3 text-lg font-semibold text-[#4B3619]"
                  >
                    <InlineGildedText
                      value={data.venueName}
                      onCommit={
                        onInlinePatchGilded
                          ? (v) => onInlinePatchGilded({ venueName: v })
                          : undefined
                      }
                      ariaLabel="Tên địa điểm tiệc cưới"
                    />
                  </p>
                  <p className="mx-auto mt-1 max-w-[320px] text-xs leading-relaxed text-[#6E5637]">
                    <InlineGildedText
                      value={data.venueAddress}
                      multiline
                      onCommit={
                        onInlinePatchGilded
                          ? (v) => onInlinePatchGilded({ venueAddress: v })
                          : undefined
                      }
                      ariaLabel="Địa chỉ tiệc cưới"
                    />
                  </p>
                </div>

                {/* Framed Sunlit Venue Photo Resting Over Continuous Porcelain Tiles */}
                <div className="mx-auto mt-5 max-w-[368px] px-4">
                  <div className="relative overflow-hidden rounded-t-[26px] rounded-b-[14px] border-2 border-[#D9B874] bg-[#FFFDF9]/92 p-1.5 shadow-[0_18px_38px_-18px_rgba(112,80,24,0.28)]">
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-t-[20px] rounded-b-[9px] bg-[#EFE6D6]">
                      {renderUploadPhotoOverlay('venuePhotoUrl', 'Đổi ảnh địa điểm')}
                      <SmartFittedImage
                        src={data.venuePhotoUrl}
                        alt={data.venueName}
                        override={card.customDesign?.subElementOverrides?.['ga-venue-photo']}
                        className="h-full w-full"
                      />
                    </div>
                  </div>
                </div>

                {/* Gold-Framed Embedded Interactive Google Map */}
                <div className="mx-auto mt-3 max-w-[368px] px-4">
                  <div className="relative z-10 overflow-hidden rounded-[22px] border-2 border-[#D9B874] bg-white p-1.5 shadow-[0_18px_40px_-18px_rgba(112,80,24,0.3)]">
                    <iframe
                      title={`Bản đồ ${data.venueName}`}
                      src={embedMapSrc}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="h-[200px] w-full rounded-[15px] border-0"
                    />
                  </div>
                  <a
                    href={sanitizeExternalUrl(data.venueMapUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#A57A30] via-[#C89D4C] to-[#9A6F26] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-[0_10px_24px_-8px_rgba(154,111,38,0.5)] transition hover:brightness-105"
                  >
                    <MapPin className="h-4 w-4" />
                    <span>{data.mapButtonLabel}</span>
                  </a>
                </div>
              </section>

              <PorcelainWeddingTileDivider variant="rings" />

              {/* --------------------------------------------------------------
                  SCENE 7: DRESS CODE ATELIER PALETTE
                 -------------------------------------------------------------- */}
              <section
                onClick={() => onSelectEditSection?.('info')}
                className="relative px-5 py-7 text-center"
              >
                <div className="mx-auto max-w-[364px] rounded-[26px] border border-[#E5CFA2] bg-[#FFFDF8]/92 px-5 py-7 shadow-xs">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9B7435]">
                    DRESS CODE
                  </p>
                  <h2
                    style={{ fontFamily: SCRIPT_FONT }}
                    className="mt-1 px-2 py-0.5 text-[32px] font-semibold leading-[1.34] text-[#8F6520] sm:text-[35px]"
                  >
                    <InlineGildedText
                      value={data.dressCodeTitle}
                      onCommit={
                        onInlinePatchGilded
                          ? (v) => onInlinePatchGilded({ dressCodeTitle: v })
                          : undefined
                      }
                      ariaLabel="Tiêu đề Dress Code"
                    />
                  </h2>

                  <p className="mx-auto mt-2.5 max-w-[290px] text-xs leading-relaxed text-[#6B5436]">
                    <InlineGildedText
                      value={data.dressCodeSubtitle}
                      multiline
                      onCommit={
                        onInlinePatchGilded
                          ? (v) => onInlinePatchGilded({ dressCodeSubtitle: v })
                          : undefined
                      }
                      ariaLabel="Mô tả Dress Code"
                    />
                  </p>

                  {/* Silk Fabric Swatches */}
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    {data.dressCodeColors.map((hex, i) => (
                      <div key={`${hex}-${i}`} className="flex flex-col items-center gap-1">
                        <span
                          style={{
                            backgroundColor: hex,
                            boxShadow:
                              '0 6px 14px -4px rgba(100,72,26,0.22), inset 0 2px 4px rgba(255,255,255,0.65)',
                          }}
                          className="h-10 w-10 rounded-full border-2 border-white ring-1 ring-[#D9BD82]"
                        />
                      </div>
                    ))}
                  </div>

                  <p className="mx-auto mt-4 max-w-[290px] text-[11px] italic leading-relaxed text-[#856A43]">
                    <InlineGildedText
                      value={data.dressCodeNote}
                      multiline
                      onCommit={
                        onInlinePatchGilded
                          ? (v) => onInlinePatchGilded({ dressCodeNote: v })
                          : undefined
                      }
                      ariaLabel="Ghi chú Dress Code"
                    />
                  </p>
                </div>
              </section>

              {/* --------------------------------------------------------------
                  SCENE 8A: EDITORIAL PHOTO ALBUM
                 -------------------------------------------------------------- */}
              <section
                onClick={() => onSelectEditSection?.('hero')}
                className="relative px-4 py-6 text-center"
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9B7435]">
                  PRE-WEDDING GALLERY
                </p>
                <h2
                  style={{ fontFamily: SCRIPT_FONT }}
                  className="mt-1 px-2 py-0.5 text-[32px] font-semibold leading-[1.34] text-[#8F6520] sm:text-[35px]"
                >
                  <InlineGildedText
                    value={data.albumTitle}
                    onCommit={
                      onInlinePatchGilded
                        ? (v) => onInlinePatchGilded({ albumTitle: v })
                        : undefined
                    }
                    ariaLabel="Tiêu đề Album ảnh"
                  />
                </h2>

                <div className="mt-5 grid grid-cols-2 gap-2.5">
                  {galleryPhotos.map((src, idx) => {
                    const isOddFinisher =
                      galleryPhotos.length % 2 === 1 && idx === galleryPhotos.length - 1;
                    return (
                      <div
                        key={idx}
                        onClick={(e) => {
                          e.stopPropagation();
                          setLightboxIdx(idx);
                        }}
                        className={`group relative cursor-pointer overflow-hidden border border-[#E6D1A6] bg-[#EFE6D6] shadow-xs ${
                          isOddFinisher
                            ? 'col-span-2 aspect-[3/4] rounded-t-[140px] rounded-b-[18px]'
                            : idx === 0 || idx === 3
                              ? 'aspect-[3/4] rounded-t-[80px] rounded-b-[14px]'
                              : 'aspect-[3/4] rounded-[16px]'
                        }`}
                      >
                        {renderUploadPhotoOverlay(`gallery:${idx}`, `Ảnh ${idx + 1}`)}
                        <SmartFittedImage
                          src={src}
                          alt={`Khoảnh khắc cưới ${idx + 1}`}
                          override={card.customDesign?.subElementOverrides?.[`ga-gallery-${idx}`]}
                          className="h-full w-full transition duration-500 group-hover:scale-105"
                        />
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* --------------------------------------------------------------
                  SCENE 8B: RSVP & GUESTBOOK + VIETQR GIFTS
                 -------------------------------------------------------------- */}
              <section
                onClick={() => onSelectEditSection?.('rsvp')}
                className="relative px-4 py-7"
              >
                <div className="mx-auto max-w-[376px] rounded-[28px] border-2 border-[#D9B874] bg-gradient-to-b from-[#FFFDF9] to-[#F9F1E2] px-5 py-7 text-center shadow-[0_18px_46px_-20px_rgba(122,86,30,0.28)]">
                  <h2
                    style={{ fontFamily: SCRIPT_FONT }}
                    className="px-2 py-0.5 text-[32px] font-semibold leading-[1.34] text-[#8F6520] sm:text-[35px]"
                  >
                    <InlineGildedText
                      value={data.guestbookTitle}
                      onCommit={
                        onInlinePatchGilded
                          ? (v) => onInlinePatchGilded({ guestbookTitle: v })
                          : undefined
                      }
                      ariaLabel="Tiêu đề RSVP & Lời chúc"
                    />
                  </h2>
                  <p className="mx-auto mt-2 max-w-[290px] text-xs leading-relaxed text-[#6E5637]">
                    <InlineGildedText
                      value={data.guestbookSubtitle}
                      multiline
                      onCommit={
                        onInlinePatchGilded
                          ? (v) => onInlinePatchGilded({ guestbookSubtitle: v })
                          : undefined
                      }
                      ariaLabel="Mô tả RSVP"
                    />
                  </p>

                  {rsvpDone ? (
                    <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5 text-center">
                      <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600" />
                      <p className="mt-2 text-sm font-semibold text-[#2B231D]">
                        Cảm ơn bạn đã gửi xác nhận &amp; lời chúc phúc!
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setRsvpDone(false);
                        }}
                        className="mt-3 cursor-pointer rounded-full border border-[#D8BE86] bg-white px-4 py-1.5 text-xs font-semibold text-[#7A5720] hover:bg-[#FAF4E8]"
                      >
                        Gửi thêm lời chúc khác
                      </button>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleSubmitGuestbook}
                      onClick={(e) => e.stopPropagation()}
                      className="mt-5 space-y-3 text-left"
                    >
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Họ và tên của bạn *"
                        className="w-full rounded-xl border border-[#DFCCA3] bg-white px-3.5 py-2.5 text-xs text-[#2B231D] outline-none focus:border-[#B98D44]"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="tel"
                          maxLength={25}
                          value={rsvpPhone}
                          onChange={(e) => setRsvpPhone(e.target.value)}
                          placeholder="Số điện thoại"
                          className="rounded-xl border border-[#DFCCA3] bg-white px-3 py-2.5 text-xs text-[#2B231D] outline-none focus:border-[#B98D44]"
                        />
                        <select
                          value={rsvpSide}
                          onChange={(e) => setRsvpSide(e.target.value as 'groom' | 'bride')}
                          className="rounded-xl border border-[#DFCCA3] bg-white px-3 py-2.5 text-xs text-[#2B231D] outline-none focus:border-[#B98D44]"
                        >
                          <option value="groom">Khách Nhà Trai</option>
                          <option value="bride">Khách Nhà Gái</option>
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setRsvpStatus('attending')}
                          className={`min-h-[40px] cursor-pointer rounded-xl border text-xs font-semibold transition ${
                            rsvpStatus === 'attending'
                              ? 'border-[#9B722E] bg-[#9B722E] text-white'
                              : 'border-[#DFCCA3] bg-white text-[#6B5436]'
                          }`}
                        >
                          Sẽ tham dự
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpStatus('declined')}
                          className={`min-h-[40px] cursor-pointer rounded-xl border text-xs font-semibold transition ${
                            rsvpStatus === 'declined'
                              ? 'border-[#3B2E1E] bg-[#3B2E1E] text-white'
                              : 'border-[#DFCCA3] bg-white text-[#6B5436]'
                          }`}
                        >
                          Rất tiếc bận việc
                        </button>
                      </div>
                      {rsvpStatus === 'attending' && (
                        <div className="flex items-center justify-between rounded-xl border border-[#DFCCA3] bg-white px-3.5 py-2 text-xs">
                          <span className="font-medium text-[#5C462A]">Số khách đi cùng</span>
                          <input
                            type="number"
                            min={1}
                            max={20}
                            value={rsvpCount}
                            onChange={(e) =>
                              setRsvpCount(Math.max(1, Math.min(20, Number(e.target.value) || 1)))
                            }
                            className="w-16 rounded-lg border border-[#E5CFA2] px-2 py-1 text-center font-semibold text-[#2B231D] outline-none"
                          />
                        </div>
                      )}
                      <textarea
                        rows={3}
                        maxLength={600}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        placeholder="Gửi lời chúc phúc tới cô dâu & chú rể..."
                        className="w-full resize-none rounded-xl border border-[#DFCCA3] bg-white px-3.5 py-2.5 text-xs text-[#2B231D] outline-none focus:border-[#B98D44]"
                      />
                      {rsvpError && (
                        <p className="rounded-xl bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">
                          {rsvpError}
                        </p>
                      )}
                      <button
                        type="submit"
                        disabled={rsvpSubmitting}
                        className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#A57A30] via-[#C89D4C] to-[#9A6F26] py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-sm transition hover:brightness-105 disabled:opacity-60"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>{rsvpSubmitting ? 'Đang gửi...' : 'Gửi Xác Nhận & Lời Chúc'}</span>
                      </button>
                    </form>
                  )}

                  {/* Recent Wishes Wall */}
                  {wishes.length > 0 && (
                    <div className="mt-5 max-h-52 space-y-2 overflow-y-auto pr-1 text-left">
                      {wishes.slice(0, 12).map((w) => (
                        <div
                          key={w.id}
                          className="rounded-xl border border-[#ECE0C9] bg-white/90 px-3.5 py-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#4B3619]">
                              {w.authorName}
                            </span>
                            <Heart className="h-3 w-3 shrink-0 text-[#C69C4B]" />
                          </div>
                          <p className="mt-1 text-[11.5px] leading-relaxed text-[#6B5436]">
                            “{w.message}”
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Gilded Silk Keepsake Envelope Gift Box (Hides QR gracefully until tapped!) */}
                <div
                  onClick={() => onSelectEditSection?.('gifts')}
                  className="mx-auto mt-6 max-w-[376px] text-center"
                >
                  <h3
                    style={{ fontFamily: SCRIPT_FONT }}
                    className="px-2 py-0.5 text-[32px] font-semibold leading-[1.34] text-[#8F6520]"
                  >
                    {data.giftSectionTitle}
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-[280px] text-xs leading-relaxed text-[#6E5637]">
                    {data.giftSectionSubtitle}
                  </p>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setGiftModalOpen(true);
                    }}
                    aria-label="Chạm mở phong thư lụa dấu sáp mừng cưới"
                    className="group relative mx-auto mt-5 block w-full max-w-[292px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C69C4B]"
                  >
                    <div
                      style={{
                        aspectRatio: '780 / 568',
                        filter:
                          'drop-shadow(0 18px 28px rgba(84, 58, 18, 0.24)) drop-shadow(0 4px 10px rgba(84, 58, 18, 0.1))',
                      }}
                      className="relative w-full transition-transform duration-500 ease-out group-hover:-translate-y-1"
                    >
                      <img
                        src={GILDED_ENV_CAVITY}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="pointer-events-none absolute inset-0 z-10 h-full w-full object-contain"
                      />
                      <img
                        src={GILDED_ENV_POCKET}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="pointer-events-none absolute inset-0 z-20 h-full w-full object-contain"
                      />
                      <img
                        src={GILDED_ENV_TOP_FLAP}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="pointer-events-none absolute inset-0 z-30 h-full w-full object-contain"
                      />
                      <img
                        src={GILDED_RIBBON_LEFT}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="pointer-events-none absolute inset-0 z-40 h-full w-full object-contain"
                      />
                      <img
                        src={GILDED_RIBBON_RIGHT}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="pointer-events-none absolute inset-0 z-40 h-full w-full object-contain"
                      />
                      <div
                        aria-hidden="true"
                        style={{
                          left: '35.641%',
                          top: '33.627%',
                          width: '28.718%',
                          height: '39.437%',
                          filter: 'drop-shadow(0 5px 9px rgba(72, 50, 16, 0.24))',
                        }}
                        className="pointer-events-none absolute z-50 transition-transform duration-500 group-hover:scale-106"
                      >
                        <img
                          src={GILDED_PEARL_WAX_SEAL}
                          alt=""
                          draggable={false}
                          className="h-full w-full object-contain"
                        />
                      </div>

                      <div className="absolute inset-x-0 bottom-3 z-50 flex justify-center">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF62] bg-[#FFFDF8]/95 px-4 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7D5A22] shadow-xs transition group-hover:bg-[#9B722E] group-hover:text-white">
                          <Gift className="h-3 w-3" />
                          <span>Chạm mở phong thư mừng cưới</span>
                        </span>
                      </div>
                    </div>
                  </button>
                </div>

                {/* Footer Signature & Back to Envelope */}
                <div className="mt-8 flex flex-col items-center text-center">
                  <span
                    style={{ fontFamily: SERIF_FONT }}
                    className="mb-1 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DEC38D] bg-[#FFFDF9]/92 text-xs font-bold tracking-wider text-[#8F6520] shadow-2xs"
                  >
                    {monogram}
                  </span>
                  <p
                    style={{ fontFamily: SCRIPT_FONT }}
                    className="px-3 py-1 text-[32px] font-semibold leading-[1.36] text-[#9A712C]"
                  >
                    {groomShort} &amp; {brideShort}
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBackToEnvelope();
                    }}
                    className="mt-3 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#DFC99B] bg-white/90 px-4 py-1.5 text-[11px] font-semibold text-[#7A5720] transition hover:bg-[#FAF4E8]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{data.backToEnvelopeLabel}</span>
                  </button>
                </div>
              </section>
            </motion.main>

        {/* FLOATING CONTROLS: AUTO-SCROLL & MUSIC */}
        {isOpen && !isPreview && (
          <div className="fixed bottom-5 right-4 z-40 flex flex-col items-end gap-2">
            {(card.customDesign?.autoScrollSpeed || 'gentle') !== 'off' && (
              <CompactAutoScrollButton
                isAutoScrolling={isAutoScrolling}
                onToggle={toggleAutoScroll}
                variant="ivory-gold"
              />
            )}

            {card.music.enabled && musicSpec.source !== 'spotify' && (
              <button
                type="button"
                onClick={toggleMusic}
                aria-label={isMusicPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#DFCCA3] bg-gradient-to-br from-[#B5893D] to-[#8C6220] text-white shadow-lg transition hover:scale-105 active:scale-95"
              >
                {isMusicPlaying ? (
                  <Music className="h-4.5 w-4.5 animate-spin [animation-duration:5s]" />
                ) : (
                  <VolumeX className="h-4.5 w-4.5" />
                )}
              </button>
            )}
          </div>
        )}

        {/* Official Spotify Mini-Player Dock (if Spotify link is chosen) */}
        <OfficialSpotifyDock
          visible={Boolean(isOpen && !isPreview && card.music.enabled && musicSpec.source === 'spotify')}
          spotifyTrackId={musicSpec.spotifyTrackId}
          trackTitle={card.music.trackTitle}
          contained={isMobileFrame}
        />

        {/* Digital Gift VietQR Modal */}
        <Suspense fallback={null}>
          {giftModalOpen && (
            <DigitalGiftModal
              isOpen={giftModalOpen}
              onClose={() => setGiftModalOpen(false)}
              bankGroom={card.bankGroom}
              bankBride={card.bankBride}
              groomShortName={groomShort}
              brideShortName={brideShort}
              themeId={card.themeId}
            />
          )}
        </Suspense>

        {/* Fullscreen Photo Lightbox (z-[80] above all preview bars) */}
        <AnimatePresence>
          {lightboxIdx !== null && galleryPhotos[lightboxIdx] && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxIdx(null)}
              className="fixed inset-0 z-[80] flex items-center justify-center bg-black/92 p-4"
            >
              <button
                type="button"
                aria-label="Đóng ảnh"
                onClick={() => setLightboxIdx(null)}
                className="absolute right-4 top-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <X className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Ảnh trước"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx - 1 + galleryPhotos.length) % galleryPhotos.length);
                }}
                className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <img
                src={galleryPhotos[lightboxIdx]}
                alt={`Ảnh cưới ${lightboxIdx + 1}`}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[84dvh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
              />
              <button
                type="button"
                aria-label="Ảnh tiếp theo"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx + 1) % galleryPhotos.length);
                }}
                className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
