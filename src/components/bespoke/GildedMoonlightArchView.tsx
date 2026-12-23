import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  CalendarPlus,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsDown,
  Download,
  Gift,
  Heart,
  Loader2,
  MapPin,
  Music,
  Pause,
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
import { SmartFittedImage } from '../../utils/smartImageFraming';
import { OfficialSpotifyDock } from '../OfficialSpotifyDock';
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

const SCRIPT_FONT = 'var(--ga-script-font, "Great Vibes", "Alex Brush", cursive)';
const SERIF_FONT = 'var(--ga-body-font, "Cormorant Garamond", "Playfair Display", Georgia, serif)';
const SANS_FONT = 'var(--ga-body-font, "Be Vietnam Pro", system-ui, sans-serif)';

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
  const parsed = card.targetIsoDate ? new Date(card.targetIsoDate) : null;
  if (parsed && !Number.isNaN(parsed.getTime())) {
    return {
      day: String(parsed.getDate()).padStart(2, '0'),
      month: `Tháng ${String(parsed.getMonth() + 1).padStart(2, '0')}`,
      year: String(parsed.getFullYear()),
    };
  }
  return { day: '18', month: 'Tháng 10', year: '2026' };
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

/** Original 3D blind-embossed ivory magnolia & Indochine botanical filigree SVG relief */
const EmbossedBotanicalRelief: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 260 150" fill="none" className={className} aria-hidden="true">
    {/* Subtle warm bottom-right emboss shadow pass */}
    <g transform="translate(1.1, 1.3)" stroke="#CBB896" strokeWidth="1.45" opacity="0.58">
      <path d="M130 18C139 34 139 50 130 62C121 50 121 34 130 18Z" />
      <path d="M130 62C148 50 166 52 178 64C162 74 145 73 130 62Z" />
      <path d="M130 62C112 50 94 52 82 64C98 74 115 73 130 62Z" />
      <path d="M130 62C144 76 148 94 140 112C128 97 125 81 130 62Z" />
      <path d="M130 62C116 76 112 94 120 112C132 97 135 81 130 62Z" />
      <path d="M74 74C55 71 38 80 24 96M52 79C55 66 64 59 75 61" strokeLinecap="round" />
      <path d="M186 74C205 71 222 80 236 96M208 79C205 66 196 59 185 61" strokeLinecap="round" />
      <path d="M94 34C108 26 120 26 130 28C140 26 152 26 166 34" strokeLinecap="round" strokeDasharray="2 3" />
    </g>
    {/* Crisp ivory top-left emboss highlight pass */}
    <g transform="translate(-0.7, -0.7)" stroke="#FFFDF9" strokeWidth="1.35" opacity="0.92">
      <path d="M130 18C139 34 139 50 130 62C121 50 121 34 130 18Z" fill="#FAF6EE" fillOpacity="0.65" />
      <path d="M130 62C148 50 166 52 178 64C162 74 145 73 130 62Z" fill="#FAF6EE" fillOpacity="0.65" />
      <path d="M130 62C112 50 94 52 82 64C98 74 115 73 130 62Z" fill="#FAF6EE" fillOpacity="0.65" />
      <path d="M130 62C144 76 148 94 140 112C128 97 125 81 130 62Z" fill="#FAF6EE" fillOpacity="0.65" />
      <path d="M130 62C116 76 112 94 120 112C132 97 135 81 130 62Z" fill="#FAF6EE" fillOpacity="0.65" />
      <circle cx="130" cy="62" r="5.5" fill="#EFE2C7" />
      <path d="M74 74C55 71 38 80 24 96M52 79C55 66 64 59 75 61" strokeLinecap="round" />
      <path d="M186 74C205 71 222 80 236 96M208 79C205 66 196 59 185 61" strokeLinecap="round" />
      <circle cx="44" cy="72" r="2.6" fill="#E6D5B6" />
      <circle cx="216" cy="72" r="2.6" fill="#E6D5B6" />
      <circle cx="130" cy="124" r="3" fill="#E6D5B6" />
      <path d="M114 124H146" stroke="#D8C299" strokeWidth="0.9" strokeLinecap="round" />
    </g>
  </svg>
);

const ENVELOPE_BURST_PARTICLES = [
  { angle: -155, dist: 122, size: 7, delay: 0.02, star: true },
  { angle: -125, dist: 96, size: 5, delay: 0.08, star: false },
  { angle: -95, dist: 138, size: 8, delay: 0.04, star: true },
  { angle: -65, dist: 108, size: 5, delay: 0.11, star: false },
  { angle: -30, dist: 128, size: 7, delay: 0.05, star: true },
  { angle: -5, dist: 92, size: 4.5, delay: 0.14, star: false },
  { angle: 25, dist: 132, size: 7.5, delay: 0.03, star: true },
  { angle: 58, dist: 102, size: 5, delay: 0.09, star: false },
  { angle: 88, dist: 126, size: 8, delay: 0.06, star: true },
  { angle: 122, dist: 98, size: 5, delay: 0.12, star: false },
  { angle: 152, dist: 124, size: 7, delay: 0.05, star: true },
  { angle: 178, dist: 94, size: 4.5, delay: 0.13, star: false },
  { angle: -140, dist: 68, size: 4, delay: 0.16, star: false },
  { angle: -48, dist: 72, size: 4, delay: 0.17, star: false },
  { angle: 42, dist: 70, size: 4, delay: 0.15, star: false },
  { angle: 138, dist: 74, size: 4, delay: 0.18, star: false },
];

export const GildedMoonlightArchView: React.FC<GildedMoonlightArchViewProps> = ({
  card,
  isPreview = false,
  isMobileFrame = false,
  envelopeOpenExternal,
  onEnvelopeOpenChange,
  guestName,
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

  // Envelope state: 'sealed' -> 'igniting' (seal pulse + gold seam trace) -> 'unfolding' (3D flaps open + card rises) -> 'rising' (card zooms into hero) -> 'open'
  const [internalOpen, setInternalOpen] = useState(Boolean(isPreview));
  const [envelopePhase, setEnvelopePhase] = useState<
    'sealed' | 'igniting' | 'unfolding' | 'rising' | 'open'
  >(isPreview ? 'open' : 'sealed');
  const openTimer1Ref = useRef<number | null>(null);
  const openTimer2Ref = useRef<number | null>(null);
  const openTimer3Ref = useRef<number | null>(null);

  const isOpen = envelopeOpenExternal !== undefined ? envelopeOpenExternal : internalOpen;

  const clearEnvelopeTimers = useCallback(() => {
    if (openTimer1Ref.current) {
      window.clearTimeout(openTimer1Ref.current);
      openTimer1Ref.current = null;
    }
    if (openTimer2Ref.current) {
      window.clearTimeout(openTimer2Ref.current);
      openTimer2Ref.current = null;
    }
    if (openTimer3Ref.current) {
      window.clearTimeout(openTimer3Ref.current);
      openTimer3Ref.current = null;
    }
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

    if (reducedMotion) {
      setEnvelopePhase('open');
      setOpenState(true);
      return;
    }

    clearEnvelopeTimers();
    setEnvelopePhase('igniting');
    openTimer1Ref.current = window.setTimeout(() => {
      setEnvelopePhase('unfolding');
    }, 760);
    openTimer2Ref.current = window.setTimeout(() => {
      setEnvelopePhase('rising');
    }, 1880);
    openTimer3Ref.current = window.setTimeout(() => {
      setEnvelopePhase('open');
      setOpenState(true);
    }, 2680);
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

  const silkPaperStyle: React.CSSProperties & Record<string, string | number | undefined> = {
    backgroundColor: '#FAF6EE',
    backgroundImage:
      'radial-gradient(rgba(185,141,68,0.08) 0.75px, transparent 0.75px), radial-gradient(rgba(255,255,255,0.85) 0.75px, #FAF6EE 0.75px)',
    backgroundSize: '20px 20px',
    backgroundPosition: '0 0, 10px 10px',
    fontFamily: SANS_FONT,
    color: '#3B2E1E',
    ...(resolvedScriptFontCss ? { '--ga-script-font': resolvedScriptFontCss } : {}),
    ...(resolvedBodyFontCss ? { '--ga-body-font': resolvedBodyFontCss } : {}),
    ...(fontSizeScale !== 1 ? { fontSize: `${Math.round(fontSizeScale * 100)}%` } : {}),
  };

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
      className={`relative w-full overflow-x-clip ${
        !isOpen
          ? isMobileFrame
            ? 'h-full overflow-hidden bg-[#F6F0E4]'
            : 'h-[100dvh] max-h-[100dvh] overflow-hidden bg-[#E7DECE] sm:flex sm:items-center sm:justify-center sm:p-4'
          : isMobileFrame
            ? 'min-h-full bg-[#FAF6EE]'
            : 'min-h-[100dvh] bg-[#E7DECE] sm:px-4 sm:py-6'
      }`}
    >
      {/* Centered Luxury Column */}
      <div
        style={silkPaperStyle}
        className={`relative mx-auto w-full overflow-x-clip ${
          !isOpen
            ? isMobileFrame
              ? 'h-full overflow-hidden'
              : 'h-full max-w-[440px] overflow-hidden sm:h-[min(92dvh,800px)] sm:rounded-[30px] sm:shadow-[0_36px_96px_-22px_rgba(68,48,20,0.34)] sm:ring-1 sm:ring-[#E5D3AF]'
            : isMobileFrame
              ? 'min-h-full'
              : 'min-h-[100dvh] max-w-[440px] sm:rounded-[30px] sm:shadow-[0_36px_96px_-22px_rgba(68,48,20,0.34)] sm:ring-1 sm:ring-[#E5D3AF]'
        }`}
      >
        <AnimatePresence mode="wait">
          {/* ================================================================
              SCENE 0: CINEMATIC 3D EMBOSSED SILK ENVELOPE + GOLDEN SEAM GLOW
             ================================================================ */}
          {!isOpen ? (
            <motion.section
              key="gilded-envelope-cover"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => onSelectEditSection?.('envelope')}
              style={{ perspective: '1400px' }}
              className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#F5EFE2] select-none"
            >
              {/* 1. BACKDROP: WARM CHAMPAGNE SUNLIGHT CHAMBER BEHIND THE ENVELOPE */}
              <div
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 42%, #FFFBF0 0%, #F4E7CC 48%, #EADBC0 100%)',
                }}
                className="pointer-events-none absolute inset-0 z-0"
              />

              {/* Golden Portal Sunbeam Glow (intensifies as flaps unfold in 3D) */}
              <motion.div
                animate={{
                  opacity:
                    envelopePhase === 'rising'
                      ? 1
                      : envelopePhase === 'unfolding'
                        ? 0.92
                        : envelopePhase === 'igniting'
                          ? 0.55
                          : 0.14,
                  scale:
                    envelopePhase === 'rising'
                      ? 1.32
                      : envelopePhase === 'unfolding'
                        ? 1.15
                        : 0.88,
                }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  background:
                    'radial-gradient(circle at 50% 48%, #FFFBEF 0%, #F6DC9D 34%, #D9A952 62%, transparent 82%)',
                }}
                className="pointer-events-none absolute inset-0 z-[2]"
              />

              {/* 2. THE REAL GILDED ARCHWAY INVITATION EMERGING FROM INSIDE THE ENVELOPE! */}
              <motion.div
                initial={false}
                animate={
                  envelopePhase === 'rising'
                    ? { opacity: 1, scale: 1.03, y: 0, filter: 'blur(0px)' }
                    : envelopePhase === 'unfolding'
                      ? { opacity: 1, scale: 0.92, y: 12, filter: 'blur(0px)' }
                      : envelopePhase === 'igniting'
                        ? { opacity: 0.45, scale: 0.78, y: 42, filter: 'blur(2px)' }
                        : { opacity: 0, scale: 0.74, y: 52, filter: 'blur(3px)' }
                }
                transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-x-0 z-[8] flex flex-col items-center justify-center px-6"
              >
                <div className="relative w-full max-w-[330px] overflow-hidden rounded-t-[165px] rounded-b-[24px] border-2 border-[#D9B874] bg-[#FBF7EE] p-2 shadow-[0_32px_70px_-16px_rgba(116,80,26,0.42)]">
                  <div className="relative aspect-[3/4.1] w-full overflow-hidden rounded-t-[158px] rounded-b-[18px] border border-[#E7CFA0] bg-[#EAE0CE]">
                    <img
                      src={card.heroPhotoUrl || '/images/vn-wedding/couple-garden-sunlight.webp'}
                      alt=""
                      aria-hidden="true"
                      className="h-full w-full object-cover object-top"
                    />
                    <div
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(250,246,238,0) 48%, rgba(44,32,16,0.68) 100%)',
                      }}
                      className="absolute inset-0"
                    />
                    <div className="absolute inset-x-3 bottom-5 text-center text-[#FFF8EB]">
                      <p className="text-[8.5px] font-semibold uppercase tracking-[0.28em] text-[#F5DC9F]">
                        {data.heroEyebrow}
                      </p>
                      <p
                        style={{ fontFamily: SCRIPT_FONT }}
                        className="mt-1 text-[30px] leading-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
                      >
                        {card.groom.shortName} &amp; {card.bride.shortName}
                      </p>
                      <p
                        style={{ fontFamily: SERIF_FONT }}
                        className="mt-1 text-[11px] font-medium tracking-[0.18em] text-[#F7E6BE]"
                      >
                        {dateTriplet.day} • {dateTriplet.month} • {dateTriplet.year}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* 3. LEFT & RIGHT 3D SILK ENVELOPE WINGS (SWING OPEN LIKE CATHEDRAL SHUTTERS!) */}
              <motion.div
                initial={false}
                animate={
                  envelopePhase === 'rising'
                    ? { rotateY: -122, x: '-26%', opacity: 0 }
                    : envelopePhase === 'unfolding'
                      ? { rotateY: -96, x: '-8%', opacity: 0.85 }
                      : { rotateY: 0, x: '0%', opacity: 1 }
                }
                transition={{ duration: 1.08, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  transformOrigin: 'left center',
                  transformStyle: 'preserve-3d',
                  clipPath: 'polygon(0 0, 50.5% 50%, 0 100%)',
                  background:
                    'linear-gradient(108deg, #FAF6EE 0%, #F1E9D9 68%, #E4D6BC 100%)',
                  boxShadow: 'inset -18px 0 32px rgba(132,96,42,0.14)',
                }}
                className="pointer-events-none absolute inset-0 z-[14]"
              >
                <div className="flex h-full w-1/2 items-center justify-start pl-2">
                  <EmbossedBotanicalRelief className="w-[140px] -rotate-90 opacity-65" />
                </div>
              </motion.div>

              <motion.div
                initial={false}
                animate={
                  envelopePhase === 'rising'
                    ? { rotateY: 122, x: '26%', opacity: 0 }
                    : envelopePhase === 'unfolding'
                      ? { rotateY: 96, x: '8%', opacity: 0.85 }
                      : { rotateY: 0, x: '0%', opacity: 1 }
                }
                transition={{ duration: 1.08, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  transformOrigin: 'right center',
                  transformStyle: 'preserve-3d',
                  clipPath: 'polygon(100% 0, 49.5% 50%, 100% 100%)',
                  background:
                    'linear-gradient(252deg, #FAF6EE 0%, #F1E9D9 68%, #E4D6BC 100%)',
                  boxShadow: 'inset 18px 0 32px rgba(132,96,42,0.14)',
                }}
                className="pointer-events-none absolute inset-0 z-[14]"
              >
                <div className="ml-auto flex h-full w-1/2 items-center justify-end pr-2">
                  <EmbossedBotanicalRelief className="w-[140px] rotate-90 opacity-65" />
                </div>
              </motion.div>

              {/* 4. BOTTOM 3D SILK POCKET FLAP (GLIDES DOWNWARD AS THE CARD RISES!) */}
              <motion.div
                initial={false}
                animate={
                  envelopePhase === 'rising'
                    ? { y: '56%', rotateX: -36, opacity: 0 }
                    : envelopePhase === 'unfolding'
                      ? { y: '28%', rotateX: -18, opacity: 0.92 }
                      : { y: '0%', rotateX: 0, opacity: 1 }
                }
                transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  transformOrigin: 'bottom center',
                  transformStyle: 'preserve-3d',
                  clipPath: 'polygon(0 100%, 50% 47.5%, 100% 100%)',
                  background:
                    'linear-gradient(0deg, #FCF9F2 0%, #F5EDE0 64%, #E8DAC1 100%)',
                  filter: 'drop-shadow(0 -10px 18px rgba(114,82,34,0.13))',
                }}
                className="pointer-events-none absolute inset-0 z-[18] flex flex-col items-center justify-end pb-20"
              >
                <EmbossedBotanicalRelief className="w-[78%] max-w-[310px] rotate-180 opacity-95" />
              </motion.div>

              {/* 5. TOP 3D SILK FLAP (TRUE 3D ROTATEX LIFT REVEALING GILDED FOIL LINING!) */}
              <motion.div
                initial={false}
                animate={
                  envelopePhase === 'rising'
                    ? { rotateX: 175, y: '-18%', opacity: 0 }
                    : envelopePhase === 'unfolding'
                      ? { rotateX: 162, y: '-4%', opacity: 0.92 }
                      : { rotateX: 0, y: '0%', opacity: 1 }
                }
                transition={{ duration: 1.08, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  transformOrigin: 'top center',
                  transformStyle: 'preserve-3d',
                  clipPath: 'polygon(0 0, 100% 0, 50% 52.5%)',
                  background:
                    envelopePhase === 'unfolding' || envelopePhase === 'rising'
                      ? 'linear-gradient(180deg, #DFBE78 0%, #F4E0B0 55%, #C89B4C 100%)'
                      : 'linear-gradient(180deg, #FEFDF9 0%, #F6EFE2 66%, #E8DAC0 100%)',
                  filter: 'drop-shadow(0 18px 26px rgba(102,72,26,0.2))',
                }}
                className="pointer-events-none absolute inset-0 z-[22] flex flex-col items-center justify-start pt-8"
              >
                {/* Embossed Couple Eyebrow Watermark on Top Silk Flap */}
                <p
                  style={{ fontFamily: SERIF_FONT }}
                  className="text-[9.5px] font-semibold uppercase tracking-[0.3em] text-[#A27C3B]/80"
                >
                  Thiệp Mời Cưới • {dateTriplet.year}
                </p>
                <p
                  style={{ fontFamily: SCRIPT_FONT }}
                  className="mt-1 text-[23px] leading-none text-[#8F6828]/85"
                >
                  {card.groom.shortName} &amp; {card.bride.shortName}
                </p>
                <EmbossedBotanicalRelief className="mt-1 w-[76%] max-w-[300px] opacity-95" />
              </motion.div>

              {/* 6. HORIZONTAL CHAMPAGNE SILK RIBBON SASH (UNFASTENS LEFT & RIGHT ON TAP!) */}
              <div className="pointer-events-none absolute inset-x-0 top-1/2 z-[24] flex -translate-y-1/2 items-center">
                <motion.div
                  initial={false}
                  animate={
                    envelopePhase === 'sealed'
                      ? { scaleX: 1, opacity: 0.92 }
                      : { scaleX: 0, opacity: 0 }
                  }
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    transformOrigin: 'left center',
                    background:
                      'linear-gradient(180deg, rgba(223,190,120,0.45) 0%, rgba(248,236,204,0.88) 45%, rgba(206,165,86,0.55) 100%)',
                    boxShadow: '0 4px 14px rgba(124,90,34,0.16)',
                  }}
                  className="h-[18px] w-1/2 border-y border-[#D4AF62]/75"
                />
                <motion.div
                  initial={false}
                  animate={
                    envelopePhase === 'sealed'
                      ? { scaleX: 1, opacity: 0.92 }
                      : { scaleX: 0, opacity: 0 }
                  }
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    transformOrigin: 'right center',
                    background:
                      'linear-gradient(180deg, rgba(223,190,120,0.45) 0%, rgba(248,236,204,0.88) 45%, rgba(206,165,86,0.55) 100%)',
                    boxShadow: '0 4px 14px rgba(124,90,34,0.16)',
                  }}
                  className="h-[18px] w-1/2 border-y border-[#D4AF62]/75"
                />
              </div>

              {/* 7. AMBIENT DIAGONAL SILK SHEEN SWEEP (ALIVE WHILE SEALED) */}
              {envelopePhase === 'sealed' && !reducedMotion && (
                <motion.div
                  initial={{ x: '-130%' }}
                  animate={{ x: '230%' }}
                  transition={{
                    duration: 2.6,
                    repeat: Infinity,
                    repeatDelay: 3.4,
                    ease: 'easeInOut',
                  }}
                  style={{
                    background:
                      'linear-gradient(112deg, transparent 20%, rgba(255,250,234,0.52) 50%, transparent 80%)',
                  }}
                  className="pointer-events-none absolute inset-y-0 left-0 z-[25] w-1/2 skew-x-[-18deg]"
                />
              )}

              {/* 8. LIQUID-GOLD SEAM ILLUMINATION SVG (DUAL-PASS BLOOM + CRISP CORE) */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 z-[28] h-full w-full"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="ga-seam-gold-core" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFFDF2" stopOpacity="0.95" />
                    <stop offset="50%" stopColor="#E6B956" stopOpacity="1" />
                    <stop offset="100%" stopColor="#FFF5CE" stopOpacity="0.85" />
                  </linearGradient>
                  <filter id="ga-gold-glow" x="-25%" y="-25%" width="150%" height="150%">
                    <feGaussianBlur stdDeviation="1.4" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Resting subtle silk crease hairlines + gold trim accent */}
                {envelopePhase === 'sealed' && (
                  <g opacity="0.72">
                    <line x1="0" y1="0" x2="50" y2="50" stroke="#D7C199" strokeWidth="0.4" />
                    <line x1="100" y1="0" x2="50" y2="50" stroke="#D7C199" strokeWidth="0.4" />
                    <line x1="0" y1="100" x2="50" y2="50" stroke="#D7C199" strokeWidth="0.4" />
                    <line x1="100" y1="100" x2="50" y2="50" stroke="#D7C199" strokeWidth="0.4" />
                  </g>
                )}

                {/* Liquid-gold luminous trace racing outward along all 4 seams */}
                {(envelopePhase === 'igniting' || envelopePhase === 'unfolding') && (
                  <>
                    {[
                      [50, 50, 0, 0],
                      [50, 50, 100, 0],
                      [50, 50, 0, 100],
                      [50, 50, 100, 100],
                    ].map(([x1, y1, x2, y2], idx) => (
                      <motion.path
                        key={idx}
                        d={`M ${x1} ${y1} L ${x2} ${y2}`}
                        pathLength={100}
                        fill="none"
                        stroke="url(#ga-seam-gold-core)"
                        strokeWidth="1.5"
                        strokeDasharray="100"
                        filter="url(#ga-gold-glow)"
                        initial={{ strokeDashoffset: 100, opacity: 1 }}
                        animate={{
                          strokeDashoffset: 0,
                          opacity: envelopePhase === 'unfolding' ? 0 : 1,
                        }}
                        transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                      />
                    ))}
                  </>
                )}
              </svg>

              {/* 9. EXPANDING GOLDEN SHOCKWAVE RINGS + 16-PARTICLE STARLIGHT BURST */}
              {envelopePhase !== 'sealed' && !reducedMotion && (
                <div className="pointer-events-none absolute inset-0 z-[32] flex items-center justify-center overflow-hidden">
                  {/* Double Expanding Champagne-Gold Shockwave Rings */}
                  {[0, 0.16].map((delay, idx) => (
                    <motion.span
                      key={idx}
                      initial={{ scale: 0.45, opacity: 0.92 }}
                      animate={{ scale: 3.1, opacity: 0 }}
                      transition={{ duration: 1.05, delay, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute h-28 w-28 rounded-full border-2 border-[#E6BE68] shadow-[0_0_24px_rgba(230,190,104,0.85)]"
                    />
                  ))}

                  {/* 16 Radial Starlight & Golden Bokeh Particles */}
                  {ENVELOPE_BURST_PARTICLES.map((p, i) => {
                    const rad = (p.angle * Math.PI) / 180;
                    const tx = Math.cos(rad) * p.dist;
                    const ty = Math.sin(rad) * p.dist - 16;
                    return (
                      <motion.span
                        key={i}
                        initial={{ x: 0, y: 0, scale: 0.2, opacity: 0 }}
                        animate={{
                          x: tx,
                          y: ty,
                          scale: [0.2, 1.35, 0],
                          opacity: [0, 1, 0],
                          rotate: p.star ? 140 : 0,
                        }}
                        transition={{ duration: 1.25, delay: p.delay, ease: 'easeOut' }}
                        style={{
                          width: p.size,
                          height: p.size,
                          clipPath: p.star
                            ? 'polygon(50% 0%, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0% 50%, 38% 38%)'
                            : undefined,
                        }}
                        className={`absolute bg-[#FFF1C4] shadow-[0_0_14px_3px_rgba(232,188,88,0.9)] ${
                          p.star ? '' : 'rounded-full'
                        }`}
                      />
                    );
                  })}
                </div>
              )}

              {/* AMBIENT FLOATING GOLDEN MOTES WHILE SEALED */}
              {envelopePhase === 'sealed' && !reducedMotion && (
                <div className="pointer-events-none absolute inset-0 z-[26] overflow-hidden">
                  {[
                    { left: '16%', top: '26%', dur: 5.2, delay: 0 },
                    { left: '82%', top: '22%', dur: 6.1, delay: 1.2 },
                    { left: '22%', top: '74%', dur: 5.8, delay: 0.7 },
                    { left: '78%', top: '70%', dur: 6.4, delay: 2.0 },
                    { left: '52%', top: '18%', dur: 5.5, delay: 1.6 },
                  ].map((mote, i) => (
                    <motion.span
                      key={i}
                      animate={{
                        y: [-6, -24, -6],
                        opacity: [0.2, 0.85, 0.2],
                        scale: [0.8, 1.25, 0.8],
                      }}
                      transition={{
                        duration: mote.dur,
                        delay: mote.delay,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      style={{ left: mote.left, top: mote.top }}
                      className="absolute h-1.5 w-1.5 rounded-full bg-[#E8C16A] shadow-[0_0_10px_2px_rgba(232,193,106,0.7)]"
                    />
                  ))}
                </div>
              )}

              {/* GUEST PERSONALIZATION RIBBON (WHEN ?khach= IS PRESENT) */}
              {guestName && (
                <motion.div
                  animate={{ opacity: envelopePhase === 'sealed' ? 1 : 0, y: envelopePhase === 'sealed' ? 0 : -14 }}
                  transition={{ duration: 0.4 }}
                  className="pointer-events-none absolute inset-x-0 top-5 z-40 flex justify-center px-4"
                >
                  <div className="rounded-full border border-[#DEC79B] bg-[#FFFDF8]/92 px-4 py-1.5 text-center shadow-sm backdrop-blur-sm">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8A672F]">
                      Trân trọng kính mời:{' '}
                    </span>
                    <span
                      style={{ fontFamily: SERIF_FONT }}
                      className="text-sm font-semibold text-[#4B3619]"
                    >
                      {guestName}
                    </span>
                  </div>
                </motion.div>
              )}

              {/* 10. SCULPTED 3D SCALLOPED PEARL-GOLD WAX SEAL BUTTON */}
              <motion.button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenEnvelope();
                }}
                aria-label="Chạm dấu sáp ánh kim để mở thiệp cưới"
                animate={
                  envelopePhase === 'unfolding' || envelopePhase === 'rising'
                    ? { scale: 1.38, opacity: 0, y: -44, rotate: 18 }
                    : envelopePhase === 'igniting'
                      ? { scale: [1, 0.9, 1.14, 1.06], opacity: 1 }
                      : { scale: 1, opacity: 1, y: 0, rotate: 0 }
                }
                transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
                className="group relative z-40 flex h-[120px] w-[120px] cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B98D44]"
              >
                {/* Pulsing Luminous Gold Aura */}
                <span
                  style={{
                    background:
                      'radial-gradient(circle, rgba(232,193,108,0.68) 0%, rgba(232,193,108,0) 70%)',
                  }}
                  className={`pointer-events-none absolute -inset-6 rounded-full transition duration-500 ${
                    envelopePhase === 'igniting'
                      ? 'scale-140 opacity-100'
                      : 'animate-pulse opacity-75 group-hover:scale-115 group-hover:opacity-100'
                  }`}
                />

                {/* Outer Rotating Delicate Filigree Halo */}
                <svg
                  viewBox="0 0 128 128"
                  className={`pointer-events-none absolute inset-0 h-full w-full ${
                    reducedMotion ? '' : 'animate-[spin_24s_linear_infinite]'
                  }`}
                  aria-hidden="true"
                >
                  <circle
                    cx="64"
                    cy="64"
                    r="58"
                    fill="none"
                    stroke="#C99E4E"
                    strokeWidth="1"
                    strokeDasharray="3 4"
                    opacity="0.78"
                  />
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                    <circle
                      key={deg}
                      cx={64 + 58 * Math.cos((deg * Math.PI) / 180)}
                      cy={64 + 58 * Math.sin((deg * Math.PI) / 180)}
                      r="2"
                      fill="#DFB562"
                    />
                  ))}
                </svg>

                {/* Scalloped Organic Wax Edge Rim */}
                <span
                  style={{
                    background:
                      'radial-gradient(circle at 30% 24%, #FFFDF8 0%, #EFE2C6 48%, #CFA65B 100%)',
                    boxShadow:
                      '0 16px 34px -6px rgba(108,74,22,0.44), inset 0 2px 6px rgba(255,255,255,0.95), inset 0 -4px 10px rgba(148,104,36,0.38)',
                  }}
                  className="relative flex h-[94px] w-[94px] items-center justify-center rounded-full border-2 border-[#F1DDA9] transition-transform duration-300 group-hover:scale-105 group-active:scale-95"
                >
                  {/* Inner Recessed Gold-Foil Medallion */}
                  <span className="flex h-[76px] w-[76px] items-center justify-center rounded-full border border-[#C89C4B]/75 bg-gradient-to-br from-[#FFFDF9] via-[#F8EED8] to-[#EBD8B2] shadow-[inset_0_2px_6px_rgba(148,104,36,0.22)]">
                    <span
                      style={{
                        fontFamily: SCRIPT_FONT,
                        background:
                          'linear-gradient(135deg, #8F641D 0%, #D9AD54 48%, #7C5416 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                      }}
                      className="text-[32px] leading-none tracking-tight"
                    >
                      {monogram}
                    </span>
                  </span>
                </span>
              </motion.button>

              {/* BOTTOM TAP INSTRUCTION PILL */}
              <motion.div
                animate={{
                  opacity: envelopePhase === 'sealed' ? 1 : 0,
                  y: envelopePhase === 'sealed' ? 0 : 16,
                }}
                transition={{ duration: 0.4 }}
                className="pointer-events-none absolute inset-x-0 bottom-7 z-40 flex flex-col items-center gap-1.5 px-4 text-center"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DFC99B]/90 bg-[#FFFDF8]/92 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7D5B26] shadow-sm backdrop-blur-sm">
                  <Sparkles className="h-3 w-3 text-[#C59B49]" />
                  <span>{data.envelopeHintText}</span>
                </span>
              </motion.div>
            </motion.section>
          ) : (
            /* ================================================================
               OPENED INVITATION: 8 SCENES OF INDOCHINE GILDED COUTURE
               ================================================================ */
            <motion.main
              key="gilded-invitation-body"
              initial={{ opacity: 0.9, scale: reducedMotion ? 1 : 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="relative pb-24"
            >
              {/* --------------------------------------------------------------
                  SCENE 1: FULL-BLEED INDOCHINE ARCHWAY HERO
                 -------------------------------------------------------------- */}
              <section
                onClick={() => onSelectEditSection?.('hero')}
                className="relative min-h-[610px] w-full overflow-hidden px-4 pb-10 pt-8 text-center"
              >
                {/* Soft Champagne Sunbeam Backdrop */}
                <div
                  style={{
                    background:
                      'radial-gradient(ellipse at 50% 18%, #FFFBF0 0%, #F5E8CE 46%, #FAF6EE 100%)',
                  }}
                  className="pointer-events-none absolute inset-0"
                />

                {/* Top Corner Champagne Botanical Sprays (Local Asset + Multiply Blend) */}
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
                    className="h-auto w-full opacity-90 mix-blend-multiply"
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
                    className="h-auto w-full opacity-90 mix-blend-multiply"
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
                    <div className="relative z-20 bg-gradient-to-b from-[#FFFDF7] via-[#FAF3E4]/95 to-transparent px-4 pb-8 pt-12">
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
                        style={{
                          fontFamily: SCRIPT_FONT,
                          background: 'linear-gradient(135deg, #8F641D 0%, #C89B45 48%, #7C5416 100%)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                        }}
                        className="mt-2 text-[44px] leading-[1.08] sm:text-[48px]"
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
                        <span className="mx-1.5 text-[30px] opacity-85">&amp;</span>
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

              {/* --------------------------------------------------------------
                  SCENE 2: INTERACTIVE GOLD-FOIL SCRATCH-TO-REVEAL DATE
                 -------------------------------------------------------------- */}
              <section
                onClick={() => onSelectEditSection?.('countdown')}
                className="relative px-5 py-8 text-center"
              >
                <div className="mx-auto max-w-[360px]">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9B7435]">
                    SAVE THE DATE
                  </p>
                  <h2
                    style={{ fontFamily: SCRIPT_FONT }}
                    className="mt-1 text-[38px] leading-none text-[#8F6520]"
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

              {/* --------------------------------------------------------------
                  SCENE 3: SCULPTED DOUBLE-ARCH FAMILY PROCLAMATION
                 -------------------------------------------------------------- */}
              <section
                onClick={() => onSelectEditSection?.('story')}
                className="relative px-4 py-6"
              >
                <div className="relative mx-auto max-w-[376px] overflow-hidden rounded-t-[188px] rounded-b-[28px] border-2 border-[#D9B874] bg-gradient-to-b from-[#FFFDF9] to-[#FBF5E9] px-5 pb-9 pt-12 text-center shadow-[0_20px_50px_-22px_rgba(122,86,30,0.28)]">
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
                        className="text-[36px] leading-tight text-[#8F641D]"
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
                        className="text-[36px] leading-tight text-[#8F641D]"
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
                  className="mt-1 text-[38px] leading-none text-[#8F6520]"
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
                  className="text-[34px] leading-tight text-[#8F6520]"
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
                    className="mt-1 text-[38px] leading-none text-[#8F6520]"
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

                {/* Sunlit Venue Photo with Soft Top/Bottom Silk Fade */}
                <div className="relative mt-5 aspect-[16/10] w-full overflow-hidden bg-[#EFE6D6]">
                  {renderUploadPhotoOverlay('venuePhotoUrl', 'Đổi ảnh địa điểm')}
                  <SmartFittedImage
                    src={data.venuePhotoUrl}
                    alt={data.venueName}
                    override={card.customDesign?.subElementOverrides?.['ga-venue-photo']}
                    className="h-full w-full"
                  />
                  <div
                    style={{
                      background:
                        'linear-gradient(180deg, #FAF6EE 0%, rgba(250,246,238,0) 24%, rgba(250,246,238,0) 74%, #FAF6EE 100%)',
                    }}
                    className="pointer-events-none absolute inset-0"
                  />
                </div>

                {/* Gold-Framed Embedded Interactive Google Map */}
                <div className="mx-auto -mt-6 max-w-[364px] px-4">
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
                    className="mt-1 text-[36px] leading-none text-[#8F6520]"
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
                  className="mt-1 text-[36px] leading-none text-[#8F6520]"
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
                  {galleryPhotos.map((src, idx) => (
                    <div
                      key={idx}
                      onClick={(e) => {
                        e.stopPropagation();
                        setLightboxIdx(idx);
                      }}
                      className={`group relative cursor-pointer overflow-hidden border border-[#E6D1A6] bg-[#EFE6D6] shadow-xs ${
                        idx === 0 || idx === 3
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
                  ))}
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
                    className="text-[38px] leading-none text-[#8F6520]"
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

                {/* VietQR Gift Box CTA */}
                <div
                  onClick={() => onSelectEditSection?.('gifts')}
                  className="mx-auto mt-6 max-w-[376px] rounded-[24px] border border-[#E5CFA2] bg-[#FFFDF8]/95 px-5 py-6 text-center shadow-xs"
                >
                  <h3
                    style={{ fontFamily: SCRIPT_FONT }}
                    className="text-[34px] leading-none text-[#8F6520]"
                  >
                    {data.giftSectionTitle}
                  </h3>
                  <p className="mx-auto mt-2 max-w-[270px] text-xs leading-relaxed text-[#6E5637]">
                    {data.giftSectionSubtitle}
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setGiftModalOpen(true);
                    }}
                    className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#C69C4B] bg-[#FAF4E8] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#7D5A22] transition hover:bg-[#9B722E] hover:text-white"
                  >
                    <Gift className="h-4 w-4" />
                    <span>Mở Hộp Mừng Cưới VietQR</span>
                  </button>
                </div>

                {/* Footer Signature & Back to Envelope */}
                <div className="mt-8 flex flex-col items-center text-center">
                  <p style={{ fontFamily: SCRIPT_FONT }} className="text-[34px] text-[#9A712C]">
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
          )}
        </AnimatePresence>

        {/* FLOATING CONTROLS: AUTO-SCROLL & MUSIC */}
        {isOpen && !isPreview && (
          <div className="fixed bottom-5 right-4 z-40 flex flex-col items-end gap-2">
            {(card.customDesign?.autoScrollSpeed || 'gentle') !== 'off' && (
              <button
                type="button"
                data-autoscroll-control="true"
                onClick={toggleAutoScroll}
                aria-label={isAutoScrolling ? 'Tạm dừng tự cuộn' : 'Tự động cuộn xuống'}
                title={isAutoScrolling ? 'Đang tự động cuộn — chạm để tạm dừng' : 'Bật tự động cuộn xuống'}
                className={`flex h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[10.5px] font-semibold shadow-lg backdrop-blur-md transition hover:scale-105 active:scale-95 ${
                  isAutoScrolling
                    ? 'border-[#C5A059] bg-[#2B231D]/92 text-[#F5DFA9]'
                    : 'border-[#DFCCA3] bg-white/92 text-[#6B5436]'
                }`}
              >
                {isAutoScrolling ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    <span>Đang cuộn</span>
                  </>
                ) : (
                  <>
                    <ChevronsDown className="h-3.5 w-3.5 animate-bounce" />
                    <span>Tự cuộn</span>
                  </>
                )}
              </button>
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
