import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsDown,
  Copy,
  Disc3,
  Gift,
  Heart,
  MapPin,
  Minus,
  Phone,
  Plus,
  QrCode,
  Send,
  VolumeX,
  X,
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { CardSectionKey, WeddingCardData } from '../types/wedding';
import { downloadIcsFile } from '../utils/calendarExport';
import { ensureCardFontLoaded, resolveCardFontCss } from '../utils/fontCatalog';
import { musicPlayer } from '../utils/musicPlayer';
import { resolveMusicPlaybackSpec } from '../utils/officialMusicEmbed';
import { buildVietQrUrl, sanitizeExternalUrl } from '../utils/slugify';
import { useCardAutoScroll } from '../hooks/useCardAutoScroll';
import { CanvasElementsLayer } from './CanvasElementsLayer';
import { HeroCanvasOverlayProps } from './CardHeroSection';
import { SubElementControls } from './EditableSlot';
import { CalendarDateSelection } from './EventCalendarCard';
import { InteractiveBlockControls, InteractiveSectionBlock } from './InteractiveSectionBlock';
import { OfficialSpotifyDock } from './OfficialSpotifyDock';
import { UniversalTextEditLayer, useAutoTextSync } from './UniversalTextEditLayer';
import {
  CHATEAU_PORCELAIN_GRAIN_URI,
  ChateauBanquetShowcase,
  ChateauBouquetRingsDecor,
  ChateauConservatoryVenueSvg,
  ChateauDressCodeEnsembleSvg,
  ChateauEmbossedEnvelopeOverlay,
  ChateauFloralSprigDivider,
  ChateauHeroBotanicalFrame,
  ChateauLakesideVenueSvg,
  ChateauMonogramCrest,
  ChateauScallopedStoryFrame,
  ChateauWaxSeal,
} from './BotanicalChateauDecor';

export interface BotanicalChateauViewProps {
  card: WeddingCardData;
  isPreview?: boolean;
  isMobileFrame?: boolean;
  envelopeOpenExternal?: boolean;
  onEnvelopeOpenChange?: (open: boolean) => void;
  canvasOverlay?: HeroCanvasOverlayProps;
  blockControls?: InteractiveBlockControls;
  subElementControls?: SubElementControls;
  guestName?: string;
  animationReplayNonce?: number;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
  onCalendarDateChange?: (next: CalendarDateSelection) => void;
  onSelectImageAsset?: (
    asset: 'hero' | 'groom-avatar' | 'bride-avatar' | `gallery:${number}`
  ) => void;
}

const DEFAULT_CHATEAU_SWATCHES = [
  { hex: '#163344', label: 'Xanh Chàm' },
  { hex: '#4E7BA7', label: 'Cẩm Tú Cầu' },
  { hex: '#3D6862', label: 'Khuynh Diệp' },
  { hex: '#B6CBE0', label: 'Bạc Sương' },
  { hex: '#F2F7FB', label: 'Trắng Sứ' },
];

const DEFAULT_QA_ITEMS = [
  {
    q: 'Lễ thành hôn ngoài trời có diễn ra nếu trời mưa nhẹ không?',
    a: 'Khu vực sảnh vòm kính đã được bố trí dự phòng ngay cạnh sân vườn, đảm bảo không gian ấm cúng và trọn vẹn trong mọi thời tiết.',
  },
  {
    q: 'Bãi đỗ xe & xe trung chuyển có thuận tiện cho khách mời không?',
    a: 'Khu biệt thự có bãi đỗ xe rộng miễn phí ngay cổng chính và xe trung chuyển đón khách từ trung tâm thành phố lúc 14:00.',
  },
  {
    q: 'Khách mời có thể đưa trẻ em tham dự cùng không?',
    a: 'Chúng mình rất hân hạnh đón tiếp các bé cùng gia đình. Vui lòng ghi chú số lượng ghế trong phần xác nhận RSVP để gia đình chuẩn bị chu đáo.',
  },
  {
    q: 'Có thực đơn chay hoặc lưu ý dị ứng thực phẩm không?',
    a: 'Nhà hàng phục vụ thực đơn chay tinh tế theo yêu cầu. Quý vị vui lòng để lại lời nhắn khi xác nhận tham dự trước ngày cưới 7 ngày.',
  },
  {
    q: 'Thời gian đón khách và khai tiệc chính thức là mấy giờ?',
    a: 'Đón khách & chụp ảnh từ 15:00, nghi lễ thành hôn bắt đầu lúc 16:00 và tiệc tối khai mạc lúc 18:00.',
  },
];

const DEFAULT_TRAVEL_SPOTS = [
  {
    title: 'Đồi Thông & Hồ Hoa Cẩm Tú Cầu (5 phút di chuyển)',
    detail: 'Điểm dạo bộ buổi sáng lý tưởng với khung cảnh rừng thông và vườn hoa nở rộ quanh năm.',
  },
  {
    title: 'Biệt Thự Nghỉ Dưỡng Khu Vườn Xanh (Ưu đãi khách dự tiệc)',
    detail: 'Giảm 15% giá phòng cuối tuần cho khách mời khi nhắc tên lễ cưới của cô dâu & chú rể.',
  },
  {
    title: 'Tuyến Xe Trung Chuyển Khứ Hồi',
    detail: 'Đón khách tại điểm hẹn trung tâm lúc 14:15 & 14:45; đưa khách trở về thành phố lúc 21:30 & 22:30.',
  },
];

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);
  return reduced;
}

/** One-shot pure-GPU scroll reveal (clears transform after reveal so no stacking context remains) */
const ChateauReveal: React.FC<{
  children: React.ReactNode;
  disabled?: boolean;
  delayMs?: number;
  className?: string;
  scrollRootRef?: React.RefObject<HTMLDivElement | null>;
}> = ({ children, disabled = false, delayMs = 0, className = '', scrollRootRef }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(disabled);

  useEffect(() => {
    if (disabled) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { root: scrollRootRef?.current ?? null, rootMargin: '0px 0px -6% 0px', threshold: 0.04 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [disabled, scrollRootRef]);

  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'none' : 'translate3d(0, 16px, 0)',
        transition: disabled
          ? 'none'
          : `opacity 680ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, transform 680ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
        willChange: visible ? 'auto' : 'transform, opacity',
      }}
      className={className}
    >
      {children}
    </div>
  );
};

function computeCountdown(iso: string) {
  const target = new Date(iso).getTime();
  const diff = Number.isNaN(target) ? 0 : Math.max(0, target - Date.now());
  return {
    days: String(Math.floor(diff / 86_400_000)).padStart(2, '0'),
    hours: String(Math.floor((diff % 86_400_000) / 3_600_000)).padStart(2, '0'),
    minutes: String(Math.floor((diff % 3_600_000) / 60_000)).padStart(2, '0'),
    seconds: String(Math.floor((diff % 60_000) / 1000)).padStart(2, '0'),
  };
}

export const BotanicalChateauView: React.FC<BotanicalChateauViewProps> = ({
  card,
  isPreview = false,
  isMobileFrame = false,
  envelopeOpenExternal,
  onEnvelopeOpenChange,
  canvasOverlay,
  blockControls,
  subElementControls,
  guestName,
  animationReplayNonce = 0,
  scrollContainerRef,
  onSelectImageAsset,
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const { submitRsvp, submitWish, getWishesBySlug, syncCardFeedback } = useWedding();
  const rootRef = useRef<HTMLDivElement | null>(null);

  const isEditing = Boolean(
    isPreview && (blockControls?.enabled || subElementControls?.enabled || onSelectImageAsset)
  );

  // Silky 3-beat gentle 60fps envelope opening into pre-mounted Hero
  const [internalOpen, setInternalOpen] = useState(Boolean(isPreview));
  const [envelopePhase, setEnvelopePhase] = useState<
    'sealed' | 'flap-open' | 'rising' | 'dissolve' | 'open'
  >(isPreview ? 'open' : 'sealed');
  const [flapBehind, setFlapBehind] = useState(false);
  const openTimersRef = useRef<number[]>([]);

  const clearOpenTimers = useCallback(() => {
    openTimersRef.current.forEach((id) => window.clearTimeout(id));
    openTimersRef.current = [];
  }, []);

  const isOpen = envelopeOpenExternal !== undefined ? envelopeOpenExternal : internalOpen;

  useEffect(() => {
    if (envelopeOpenExternal !== undefined) {
      clearOpenTimers();
      setFlapBehind(false);
      setEnvelopePhase(envelopeOpenExternal ? 'open' : 'sealed');
    }
  }, [envelopeOpenExternal, clearOpenTimers]);

  useEffect(() => {
    if (animationReplayNonce > 0) {
      clearOpenTimers();
      setFlapBehind(false);
      setEnvelopePhase('sealed');
      if (envelopeOpenExternal === undefined) setInternalOpen(false);
      onEnvelopeOpenChange?.(false);
    }
  }, [animationReplayNonce, envelopeOpenExternal, onEnvelopeOpenChange, clearOpenTimers]);

  useEffect(() => {
    return () => clearOpenTimers();
  }, [clearOpenTimers]);

  const setOpenState = useCallback(
    (next: boolean) => {
      if (envelopeOpenExternal === undefined) setInternalOpen(next);
      onEnvelopeOpenChange?.(next);
    },
    [envelopeOpenExternal, onEnvelopeOpenChange]
  );

  // Vietnamese-complete typography
  const customScriptFontId = card.customDesign?.scriptFontFamily || card.customDesign?.fontFamily;
  const customBodyFontId = card.customDesign?.bodyFontFamily;
  useEffect(() => {
    ensureCardFontLoaded(customScriptFontId);
    ensureCardFontLoaded(customBodyFontId);
  }, [customScriptFontId, customBodyFontId]);

  const serifFont =
    resolveCardFontCss(customBodyFontId) ||
    '"Cormorant Garamond", "Playfair Display", Georgia, serif';
  const scriptFont =
    resolveCardFontCss(customScriptFontId) ||
    '"Dancing Script", "Playfair Display", cursive';
  const sansFont = '"Be Vietnam Pro", system-ui, -apple-system, sans-serif';

  const chateau = card.customDesign?.chateauConfig;

  const resolvedSubControls: SubElementControls = useMemo(
    () =>
      subElementControls ?? {
        enabled: false,
        selectedSlotId: null,
        overrides: card.customDesign?.subElementOverrides ?? {},
        onSelect: () => {},
        onUpdate: () => {},
        onReset: () => {},
      },
    [subElementControls, card.customDesign?.subElementOverrides]
  );

  const autoTextSyncKey = `chateau|${card.slug}|${card.groom.fullName}|${card.bride.fullName}|${card.weddingDateDisplay}|${card.events.length}`;
  useAutoTextSync(rootRef, resolvedSubControls.overrides, autoTextSyncKey);

  // Music sync (YouTube / Spotify / Built-in / MP3)
  const musicSpec = useMemo(() => resolveMusicPlaybackSpec(card.music), [card.music]);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);

  useEffect(() => {
    const unsub = musicPlayer.subscribe((playing) => setIsMusicPlaying(playing));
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
      if (!isPreview) musicPlayer.stop();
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

  const handleOpenEnvelope = () => {
    if (envelopePhase !== 'sealed') return;

    if (!isPreview && card.music?.enabled && musicSpec.source !== 'spotify') {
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

    clearOpenTimers();
    setFlapBehind(false);
    setEnvelopePhase('flap-open');
    const tDepth = window.setTimeout(() => setFlapBehind(true), 540);
    const tRise = window.setTimeout(() => setEnvelopePhase('rising'), 720);
    const tDissolve = window.setTimeout(() => setEnvelopePhase('dissolve'), 1600);
    const tDone = window.setTimeout(() => {
      setEnvelopePhase('open');
      setOpenState(true);
    }, 2480);

    openTimersRef.current = [tDepth, tRise, tDissolve, tDone];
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

  useEffect(() => {
    if (!isPreview) void syncCardFeedback(card.slug);
  }, [card.slug, isPreview, syncCardFeedback]);

  const [countdown, setCountdown] = useState(() => computeCountdown(card.targetIsoDate));
  useEffect(() => {
    setCountdown(computeCountdown(card.targetIsoDate));
    const timer = window.setInterval(() => {
      setCountdown(computeCountdown(card.targetIsoDate));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [card.targetIsoDate]);

  const dateInfo = useMemo(() => {
    const parsed = new Date(card.targetIsoDate);
    const valid = !Number.isNaN(parsed.getTime()) ? parsed : new Date('2026-10-18T15:30:00+07:00');
    const weekdays = ['CHỦ NHẬT', 'THỨ HAI', 'THỨ BA', 'THỨ TƯ', 'THỨ NĂM', 'THỨ SÁU', 'THỨ BẢY'];
    const d = String(valid.getDate()).padStart(2, '0');
    const m = String(valid.getMonth() + 1).padStart(2, '0');
    const y = valid.getFullYear();
    return {
      dayNum: valid.getDate(),
      monthLabel: `THÁNG ${m}`,
      year: y,
      weekday: weekdays[valid.getDay()],
      dotted: `${d} · ${m} · ${y}`,
    };
  }, [card.targetIsoDate]);

  const groomInitial = (card.groom.shortName.trim().split(/\s+/).pop() || 'K').charAt(0).toUpperCase();
  const brideInitial = (card.bride.shortName.trim().split(/\s+/).pop() || 'M').charAt(0).toUpperCase();
  const monogram = `${groomInitial}&${brideInitial}`;

  const galleryPhotos = useMemo(() => {
    const base =
      Array.isArray(card.gallery) && card.gallery.length > 0
        ? card.gallery
        : [
            '/images/vn-wedding/couple-garden-sunlight.webp',
            '/images/vn-wedding/couple-studio-ivory.webp',
            '/images/vn-wedding/couple-dalat-pine.webp',
            '/images/vn-wedding/couple-aodai-ivory.webp',
            '/images/vn-wedding/couple-editorial-bw.webp',
            '/images/vn-wedding/couple-aodai-red.webp',
          ];
    return base.slice(0, 12);
  }, [card.gallery]);

  // Real couple portrait photo for Hero Arch (avoids duplicating the villa artwork inside Hero!)
  const heroPortraitPhoto =
    card.heroPhotoUrl && !card.heroPhotoUrl.includes('botanical-chateau/')
      ? card.heroPhotoUrl
      : galleryPhotos[0] || '/images/vn-wedding/couple-studio-ivory.webp';

  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const swipeStartXRef = useRef<number | null>(null);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      else if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % galleryPhotos.length));
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + galleryPhotos.length) % galleryPhotos.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, galleryPhotos.length]);

  const [openSpotIdx, setOpenSpotIdx] = useState<number | null>(null);
  const [openQaIdx, setOpenQaIdx] = useState<number | null>(0);
  const [activeGiftSide, setActiveGiftSide] = useState<'groom' | 'bride' | null>(null);
  const [copiedKey, setCopiedKey] = useState<'groom' | 'bride' | null>(null);

  const { isAutoScrolling, toggleAutoScroll } = useCardAutoScroll({
    enabled: isOpen,
    isPreview,
    isPaused: Boolean(lightboxIdx !== null || activeGiftSide !== null),
    speed: card.customDesign?.autoScrollSpeed || 'gentle',
    scrollContainerRef,
    startDelayMs: 1100,
  });

  // RSVP & Guestbook state
  const [rsvpName, setRsvpName] = useState(guestName || '');
  const [rsvpSide, setRsvpSide] = useState<'groom' | 'bride'>('groom');
  const [rsvpStatus, setRsvpStatus] = useState<'attending' | 'declined'>('attending');
  const [rsvpCount, setRsvpCount] = useState(1);
  const [rsvpMessage, setRsvpMessage] = useState('');
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpDone, setRsvpDone] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const lastSubmitAtRef = useRef(0);

  const wishes = getWishesBySlug(card.slug);

  const handleSubmitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rsvpSubmitting) return;
    const cleanName = rsvpName.trim();
    if (!cleanName) {
      setRsvpError('Vui lòng nhập họ tên của Quý vị nhé.');
      return;
    }
    if (Date.now() - lastSubmitAtRef.current < 4000) {
      setRsvpError('Quý vị vừa gửi xong, vui lòng đợi vài giây nhé.');
      return;
    }
    setRsvpSubmitting(true);
    setRsvpError(null);
    try {
      await submitRsvp({
        slug: card.slug,
        guestName: cleanName,
        phone: '',
        status: rsvpStatus,
        guestCount: rsvpStatus === 'attending' ? rsvpCount : 0,
        side: rsvpSide,
        note: rsvpMessage.trim(),
      });
      if (rsvpMessage.trim()) {
        await submitWish({
          slug: card.slug,
          authorName: cleanName,
          relationship: rsvpSide === 'groom' ? 'Khách Nhà Trai' : 'Khách Nhà Gái',
          message: rsvpMessage.trim(),
        });
      }
      lastSubmitAtRef.current = Date.now();
      setRsvpDone(true);
      setRsvpMessage('');
    } catch (err) {
      setRsvpError(
        err instanceof Error ? err.message : 'Chưa thể gửi phản hồi lúc này. Vui lòng thử lại.'
      );
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const copyAccountNumber = (side: 'groom' | 'bride', accountNumber: string) => {
    void navigator.clipboard.writeText(accountNumber);
    setCopiedKey(side);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === side ? null : prev));
    }, 2000);
  };

  const groomQrUrl = useMemo(
    () =>
      buildVietQrUrl(
        card.bankGroom.bankId,
        card.bankGroom.accountNumber,
        card.bankGroom.accountHolder,
        undefined,
        `Mung cuoi ${card.groom.shortName} ${card.bride.shortName}`
      ),
    [card.bankGroom, card.groom.shortName, card.bride.shortName]
  );

  const brideQrUrl = useMemo(
    () =>
      buildVietQrUrl(
        card.bankBride.bankId,
        card.bankBride.accountNumber,
        card.bankBride.accountHolder,
        undefined,
        `Mung cuoi ${card.groom.shortName} ${card.bride.shortName}`
      ),
    [card.bankBride, card.groom.shortName, card.bride.shortName]
  );

  const handleReplayEnvelope = () => {
    if (scrollContainerRef?.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.setTimeout(() => {
      clearOpenTimers();
      setFlapBehind(false);
      setEnvelopePhase('sealed');
      setOpenState(false);
    }, 260);
  };

  const wrapBlock = (
    blockId: 'hero' | CardSectionKey,
    label: string,
    content: React.ReactNode
  ) => {
    const transform =
      blockId === 'hero'
        ? card.customDesign?.heroTransform
        : card.customDesign?.sectionTransforms?.[blockId];
    return (
      <InteractiveSectionBlock
        blockId={blockId}
        label={label}
        transform={transform}
        controls={blockControls}
        allowReorder={false}
      >
        {content}
      </InteractiveSectionBlock>
    );
  };

  const celebrationVenues = useMemo(() => {
    const ev0 = card.events[0];
    const ev1 = card.events[1];
    return [
      {
        eyebrow: 'LỄ GIA TIÊN & ĐÓN DÂU',
        title: ev0?.title || 'Biệt Thự Vườn Cẩm Tú Cầu',
        subtitle: ev0?.venueName || 'Khu Biệt Thự Cổ — Tư Gia Nhà Gái',
        address: ev0?.address || card.bride.familyAddress,
        date: ev0?.date || card.weddingDateDisplay,
        time: ev0?.time || '09:30',
        mapUrl:
          sanitizeExternalUrl(ev0?.mapUrl) ||
          `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            ev0?.address || card.bride.familyAddress
          )}`,
        visual: 'villa' as const,
      },
      {
        eyebrow: 'LỄ THÀNH HÔN & KHAI TIỆC',
        title: ev1?.title || 'Sảnh Vòm Kính Ánh Sáng',
        subtitle: ev1?.venueName || ev0?.venueName || 'Chateau Botanical Conservatory',
        address: ev1?.address || ev0?.address || card.groom.familyAddress,
        date: ev1?.date || card.weddingDateDisplay,
        time: ev1?.time || card.weddingTimeDisplay || '16:30',
        mapUrl:
          sanitizeExternalUrl(ev1?.mapUrl || ev0?.mapUrl) ||
          `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            ev1?.address || ev0?.address || card.groom.familyAddress
          )}`,
        visual: 'conservatory' as const,
      },
      {
        eyebrow: 'TIỆC HOÀNG HÔN & KHIÊU VŨ',
        title: 'Vườn Hoa Bên Hồ',
        subtitle: 'Không gian tiệc trà, nhạc sống & khiêu vũ dưới ánh nến',
        address: ev1?.address || ev0?.address || 'Khuôn viên hồ thiên nga, sảnh sân vườn',
        date: ev1?.date || card.weddingDateDisplay,
        time: '19:30',
        mapUrl:
          sanitizeExternalUrl(ev1?.mapUrl || ev0?.mapUrl) ||
          `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            ev1?.address || ev0?.address || card.groom.familyAddress
          )}`,
        visual: 'lake' as const,
      },
    ];
  }, [
    card.events,
    card.bride.familyAddress,
    card.groom.familyAddress,
    card.weddingDateDisplay,
    card.weddingTimeDisplay,
  ]);

  const scheduleRows = useMemo(() => {
    if (Array.isArray(card.timeline) && card.timeline.length > 0) {
      return card.timeline.map((item) => ({
        time: item.time,
        title: item.title,
        sub: '',
      }));
    }
    return [
      { time: '14:30', title: 'Đón khách tại vườn cẩm tú cầu', sub: 'Xe trung chuyển từ trung tâm' },
      { time: '15:30', title: 'Nghi lễ Thành Hôn', sub: 'Dưới vòm hoa & đài phun nước' },
      { time: '16:30', title: 'Tiệc trà chiều & chụp ảnh', sub: 'Nhạc tứ tấu đàn dây' },
      { time: '18:00', title: 'Khai tiệc tối trong sảnh vòm kính', sub: 'Thực đơn ẩm thực Á – Âu' },
      { time: '20:30', title: 'Khiêu vũ đầu tiên & nâng ly', sub: 'Ánh nến bên hồ hoa' },
      { time: '21:30', title: 'Chuyến xe trung chuyển lượt về', sub: 'Khởi hành từ sảnh chính' },
    ];
  }, [card.timeline]);

  const dressSwatches = useMemo(() => {
    if (Array.isArray(chateau?.dressCodeColors) && chateau.dressCodeColors.length > 0) {
      return chateau.dressCodeColors.map((hex, i) => ({
        hex,
        label: DEFAULT_CHATEAU_SWATCHES[i]?.label || `Tông ${i + 1}`,
      }));
    }
    return DEFAULT_CHATEAU_SWATCHES;
  }, [chateau?.dressCodeColors]);

  /** Crisp Alabaster Porcelain White & Cool Mist Blue Surface (ZERO yellow!) */
  const porcelainSurfaceStyle: React.CSSProperties = {
    fontFamily: sansFont,
    backgroundColor: '#F9FBFD',
    backgroundImage: `${CHATEAU_PORCELAIN_GRAIN_URI}, linear-gradient(180deg, #FFFFFF 0%, #F7FAFD 52%, #EFF5FA 100%)`,
    backgroundSize: '18px 18px, 18px 18px, 100% 100%',
    backgroundPosition: '0 0, 9px 9px, 0 0',
    color: '#1E2A33',
  };

  return (
    <div
      ref={rootRef}
      data-studio-card-root="true"
      className={`relative w-full overflow-x-clip ${
        !isOpen
          ? isMobileFrame
            ? 'h-full overflow-hidden bg-[#153245]'
            : 'h-[100dvh] max-h-[100dvh] overflow-hidden bg-[#DCE5EE] sm:px-4 sm:py-6'
          : isMobileFrame
            ? 'min-h-full bg-[#F9FBFD]'
            : 'min-h-[100dvh] bg-[#DCE5EE] sm:px-4 sm:py-6'
      }`}
    >
      {/* Centered Fine-Art Porcelain Column */}
      <div
        style={porcelainSurfaceStyle}
        className={`relative mx-auto w-full overflow-x-clip ${
          !isOpen
            ? isMobileFrame
              ? 'h-full overflow-hidden'
              : 'h-full max-w-[430px] overflow-hidden sm:h-[calc(100dvh-3rem)] sm:max-h-[844px] sm:rounded-[28px] sm:border sm:border-[#CAD8E5] sm:shadow-[0_32px_90px_-24px_rgba(22,51,68,0.28)]'
            : isMobileFrame
              ? 'min-h-full'
              : 'min-h-[100dvh] max-w-[430px] sm:rounded-[28px] sm:border sm:border-[#CAD8E5] sm:shadow-[0_32px_90px_-24px_rgba(22,51,68,0.28)]'
        }`}
      >
        {/* ================================================================
            PHASE 0: MIDNIGHT DELFT-BLUE EMBOSSED ENVELOPE + SILVER WAX SEAL
           ================================================================ */}
        {!isOpen && (
          <ChateauEmbossedEnvelopeOverlay
            monogram={monogram}
            groomShort={card.groom.shortName}
            brideShort={card.bride.shortName}
            dateLabel={dateInfo.dotted}
            guestName={guestName}
            phase={envelopePhase}
            flapBehind={flapBehind}
            reducedMotion={reducedMotion}
            onOpen={handleOpenEnvelope}
          />
        )}

        {/* ================================================================
            MAIN CHATEAU BLEU PORCELAINE EDITORIAL BODY
           ================================================================ */}
        <main
          aria-hidden={!isOpen}
          className={`relative ${!isOpen ? 'pointer-events-none select-none' : ''}`}
        >
          {canvasOverlay && isOpen && (
            <CanvasElementsLayer
              elements={card.customDesign?.canvasElements}
              interactive={Boolean(canvasOverlay.interactive)}
              selectedId={canvasOverlay.selectedId}
              onSelect={canvasOverlay.onSelect}
              onLongPressActivate={canvasOverlay.onLongPressActivate}
              onMoveElement={canvasOverlay.onMoveElement}
              onResizeElement={canvasOverlay.onResizeElement}
              onUpdateElement={canvasOverlay.onUpdateElement}
              onDuplicateElement={canvasOverlay.onDuplicateElement}
              onDropNewElement={canvasOverlay.onDropNewElement}
              onDeleteElement={canvasOverlay.onDeleteElement}
            />
          )}

          {/* --------------------------------------------------------------
              BLOCK 1: FRENCH PORCELAIN HERO ARCH + COUPLE PORTRAIT + FOUNTAIN
             -------------------------------------------------------------- */}
          {wrapBlock(
            'hero',
            'Bìa chính — Vòm Sứ Xanh & Ảnh Cưới',
            <section className="relative">
              <ChateauHeroBotanicalFrame heroArchImg={chateau?.heroArchImg}>
                <ChateauMonogramCrest
                  groomInitial={groomInitial}
                  brideInitial={brideInitial}
                  size="sm"
                />

                {guestName && (
                  <p className="mt-2 inline-block rounded-full border border-[#4E7BA7]/30 bg-white/85 px-3.5 py-0.5 text-[10px] font-medium tracking-[0.14em] text-[#163344] shadow-2xs">
                    Trân trọng kính mời {guestName}
                  </p>
                )}

                <h1
                  style={{ fontFamily: serifFont }}
                  className="mt-2.5 text-[27px] font-medium uppercase leading-[1.16] tracking-[0.16em] text-[#163344] sm:text-[30px]"
                >
                  {card.groom.shortName}
                </h1>
                <p
                  style={{ fontFamily: scriptFont }}
                  className="my-0.5 text-[22px] text-[#4E7BA7]"
                >
                  &amp;
                </p>
                <p
                  style={{ fontFamily: serifFont }}
                  className="text-[27px] font-medium uppercase leading-[1.16] tracking-[0.16em] text-[#163344] sm:text-[30px]"
                >
                  {card.bride.shortName}
                </p>

                {/* Architectural Porcelain Arched Couple Portrait Window */}
                <button
                  type="button"
                  onClick={() => {
                    if (isEditing && onSelectImageAsset) onSelectImageAsset('hero');
                  }}
                  className={`group relative mx-auto mt-4 block w-[192px] overflow-hidden rounded-t-[104px] rounded-b-[14px] border-2 border-white bg-[#EAF1F7] p-1 shadow-[0_18px_38px_-14px_rgba(22,51,68,0.28)] ring-1 ring-[#4E7BA7]/35 ${
                    isEditing ? 'cursor-pointer' : 'cursor-default'
                  }`}
                >
                  <div className="aspect-[3/3.8] w-full overflow-hidden rounded-t-[98px] rounded-b-[10px]">
                    <img
                      src={heroPortraitPhoto}
                      alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                      className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                </button>

                <p className="mx-auto mt-4 max-w-[235px] text-[9.5px] font-medium uppercase leading-relaxed tracking-[0.22em] text-[#5D6E7B]">
                  TRÂN TRỌNG KÍNH MỜI QUÝ VỊ
                  <br />
                  CHUNG VUI TRONG NGÀY THÀNH HÔN
                </p>

                {/* 3-Part Editorial Date Bar */}
                <div className="mx-auto mt-4 flex max-w-[244px] items-center justify-center gap-3.5">
                  <span className="flex-1 border-y border-[#163344]/24 py-1 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#163344]">
                    {dateInfo.monthLabel}
                  </span>
                  <span
                    style={{ fontFamily: serifFont }}
                    className="text-[38px] font-normal leading-none text-[#163344]"
                  >
                    {dateInfo.dayNum}
                  </span>
                  <span className="flex-1 border-y border-[#163344]/24 py-1 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#163344]">
                    {dateInfo.year}
                  </span>
                </div>

                <p className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#1E2A33]">
                  {dateInfo.weekday} • {card.weddingTimeDisplay}
                </p>
                <p className="mt-1 text-[9.5px] uppercase tracking-[0.16em] text-[#5D6E7B]">
                  {card.events[0]?.venueName || 'CHATEAU BOTANICAL GARDEN'}
                </p>
                {card.lunarDateDisplay && (
                  <p className="mt-0.5 text-[10.5px] italic text-[#6D7E8B]">
                    ({card.lunarDateDisplay})
                  </p>
                )}
              </ChateauHeroBotanicalFrame>
            </section>
          )}

          {/* --------------------------------------------------------------
              BLOCK 2: DEEP DELFT-BLUE LUXURY COUNTDOWN BAND (HIGH CONTRAST!)
             -------------------------------------------------------------- */}
          {wrapBlock(
            'countdown',
            'Đếm ngược ngày thành hôn',
            <section
              style={{
                background: 'linear-gradient(180deg, #163344 0%, #1D4157 55%, #142D3D 100%)',
              }}
              className="relative overflow-hidden px-6 py-11 text-center text-[#F4F8FC]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 rounded-[16px] border border-[#9EC2E2]/22"
              />
              <ChateauReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
                <p className="mx-auto max-w-[270px] text-[9.5px] font-medium uppercase leading-[1.85] tracking-[0.2em] text-[#C6DAEC]">
                  HẸN GẶP QUÝ VỊ DƯỚI VÒM HOA CẨM TÚ CẦU
                  <br />
                  CHO KHỞI ĐẦU HẠNH PHÚC TRỌN ĐỜI
                </p>

                <h2
                  style={{ fontFamily: scriptFont }}
                  className="mt-4 text-[42px] font-normal leading-tight text-white"
                >
                  Countdown
                </h2>
                <p className="mt-1 text-[9.5px] font-medium uppercase tracking-[0.26em] text-[#9EC2E2]">
                  ĐẾN NGÀY {dateInfo.dotted}
                </p>

                <div className="mx-auto mt-6 grid max-w-[300px] grid-cols-4 gap-2">
                  {[
                    { value: countdown.days, label: 'NGÀY' },
                    { value: countdown.hours, label: 'GIỜ' },
                    { value: countdown.minutes, label: 'PHÚT' },
                    { value: countdown.seconds, label: 'GIÂY' },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex flex-col items-center rounded-xl border border-white/12 bg-white/6 py-3"
                    >
                      <span
                        style={{ fontFamily: serifFont }}
                        className="text-[30px] font-normal italic leading-none text-white tabular-nums"
                      >
                        {item.value}
                      </span>
                      <span className="mt-2 text-[8.5px] font-medium uppercase tracking-[0.22em] text-[#B7CFE4]">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              </ChateauReveal>
            </section>
          )}

          {/* --------------------------------------------------------------
              BLOCK 3: OUR STORY (WEDGWOOD PORCELAIN CREST) & TWO FAMILIES
             -------------------------------------------------------------- */}
          {wrapBlock(
            'story',
            'Câu chuyện tình yêu & Hai gia đình',
            <section className="bg-[#EAF1F7]/65 px-4 py-10">
              <ChateauReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
                <ChateauScallopedStoryFrame storyFloralImg={chateau?.storyFloralImg}>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.26em] text-[#4E7BA7]">
                    CÂU CHUYỆN CỦA CHÚNG MÌNH
                  </p>
                  <h2
                    style={{ fontFamily: scriptFont }}
                    className="mt-2 text-[34px] font-normal leading-[1.15] text-[#163344]"
                  >
                    {card.loveStoryTitle || 'Một nhành hoa, một hẹn ước'}
                  </h2>
                  <p
                    style={{ fontFamily: serifFont }}
                    className="mx-auto mt-4 max-w-[248px] text-[15px] italic leading-[1.75] text-[#2D3C47]"
                  >
                    {card.loveStoryText}
                  </p>

                  <div className="mx-auto my-5 h-px w-14 bg-[#4E7BA7]/40" />

                  <div className="grid grid-cols-2 gap-3 text-center">
                    <div>
                      <p className="text-[8.5px] font-semibold uppercase tracking-[0.2em] text-[#3D6862]">
                        NHÀ TRAI
                      </p>
                      <p
                        style={{ fontFamily: serifFont }}
                        className="mt-1 text-[13px] font-semibold text-[#163344]"
                      >
                        {card.groom.fatherName}
                      </p>
                      <p
                        style={{ fontFamily: serifFont }}
                        className="text-[13px] font-semibold text-[#163344]"
                      >
                        {card.groom.motherName}
                      </p>
                      <p className="mt-1 text-[9.5px] leading-snug text-[#5D6E7B]">
                        {card.groom.familyAddress}
                      </p>
                    </div>
                    <div className="border-l border-[#163344]/12 pl-2">
                      <p className="text-[8.5px] font-semibold uppercase tracking-[0.2em] text-[#3D6862]">
                        NHÀ GÁI
                      </p>
                      <p
                        style={{ fontFamily: serifFont }}
                        className="mt-1 text-[13px] font-semibold text-[#163344]"
                      >
                        {card.bride.fatherName}
                      </p>
                      <p
                        style={{ fontFamily: serifFont }}
                        className="text-[13px] font-semibold text-[#163344]"
                      >
                        {card.bride.motherName}
                      </p>
                      <p className="mt-1 text-[9.5px] leading-snug text-[#5D6E7B]">
                        {card.bride.familyAddress}
                      </p>
                    </div>
                  </div>
                </ChateauScallopedStoryFrame>
              </ChateauReveal>
            </section>
          )}

          {/* --------------------------------------------------------------
              BLOCK 4: THE CELEBRATIONS — 3 ILLUSTRATED ARCHITECTURAL VENUES
             -------------------------------------------------------------- */}
          {wrapBlock(
            'events',
            'Các nghi lễ & Địa điểm tổ chức',
            <section className="px-6 py-10 text-center">
              <ChateauReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
                <h2
                  style={{ fontFamily: scriptFont }}
                  className="text-[44px] font-normal leading-tight text-[#163344]"
                >
                  The celebrations
                </h2>
                <p className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.26em] text-[#4E7BA7]">
                  CÁC NGHI LỄ TRỌNG ĐẠI
                </p>
                <div className="mx-auto mt-3 h-px w-10 bg-[#163344]/22" />
              </ChateauReveal>

              <div className="mt-8 space-y-12">
                {celebrationVenues.map((venue, idx) => (
                  <ChateauReveal
                    key={venue.eyebrow}
                    delayMs={idx * 70}
                    disabled={reducedMotion || isEditing}
                    scrollRootRef={scrollContainerRef}
                  >
                    <article className="flex flex-col items-center">
                      <div className="mb-4 w-full">
                        {venue.visual === 'villa' ? (
                          <img
                            src={chateau?.venue1Img || '/images/botanical-chateau/09-gift-villa.webp'}
                            alt={venue.title}
                            loading="lazy"
                            className="mx-auto w-full max-w-[310px] object-contain"
                          />
                        ) : venue.visual === 'conservatory' ? (
                          chateau?.venue2Img ? (
                            <img
                              src={chateau.venue2Img}
                              alt={venue.title}
                              loading="lazy"
                              className="mx-auto w-full max-w-[310px] object-contain"
                            />
                          ) : (
                            <ChateauConservatoryVenueSvg />
                          )
                        ) : chateau?.venue3Img ? (
                          <img
                            src={chateau.venue3Img}
                            alt={venue.title}
                            loading="lazy"
                            className="mx-auto w-full max-w-[310px] object-contain"
                          />
                        ) : (
                          <ChateauLakesideVenueSvg />
                        )}
                      </div>

                      <p className="text-[9px] font-semibold uppercase tracking-[0.26em] text-[#4E7BA7]">
                        {venue.eyebrow}
                      </p>
                      <h3
                        style={{ fontFamily: scriptFont }}
                        className="mt-1.5 text-[34px] font-normal leading-tight text-[#163344]"
                      >
                        {venue.title}
                      </h3>
                      <p
                        style={{ fontFamily: serifFont }}
                        className="mt-1.5 text-[14.5px] italic text-[#384B59]"
                      >
                        {venue.subtitle}
                      </p>
                      <p className="mt-1 max-w-[290px] text-[11px] leading-relaxed text-[#5D6E7B]">
                        {venue.address}
                      </p>
                      <p className="mt-2.5 text-[11px] font-medium text-[#384B59]">
                        {venue.date}
                      </p>

                      <div className="mt-2 flex items-center justify-center gap-3">
                        <span className="h-px w-8 bg-[#4E7BA7]/35" />
                        <span
                          style={{ fontFamily: serifFont }}
                          className="text-[22px] font-medium text-[#163344]"
                        >
                          {venue.time}
                        </span>
                        <span className="h-px w-8 bg-[#4E7BA7]/35" />
                      </div>

                      <div className="mt-4 flex items-center justify-center gap-3">
                        <a
                          href={venue.mapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] min-w-[106px] items-center justify-center gap-1.5 border border-[#163344]/32 bg-white/80 px-4 py-2 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#163344] transition hover:bg-[#163344] hover:text-white"
                        >
                          <MapPin className="h-3 w-3" />
                          <span>BẢN ĐỒ</span>
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            downloadIcsFile({
                              title: `${venue.title} — ${card.groom.shortName} & ${card.bride.shortName}`,
                              targetIsoDate: card.targetIsoDate,
                              eventTime: venue.time,
                              venueName: venue.subtitle,
                              address: venue.address,
                              description: `Lễ cưới của ${card.groom.fullName} & ${card.bride.fullName}`,
                            })
                          }
                          className="inline-flex min-h-[40px] min-w-[106px] cursor-pointer items-center justify-center gap-1.5 border border-[#163344]/32 bg-white/80 px-4 py-2 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#163344] transition hover:bg-[#163344] hover:text-white"
                        >
                          <CalendarPlus className="h-3 w-3" />
                          <span>THÊM LỊCH</span>
                        </button>
                      </div>

                      {idx < celebrationVenues.length - 1 && (
                        <div className="mt-10 h-px w-full max-w-[260px] bg-[#163344]/12" />
                      )}
                    </article>
                  </ChateauReveal>
                ))}
              </div>
            </section>
          )}

          {/* --------------------------------------------------------------
              BLOCK 5: THE PROGRAM — SOFT HYDRANGEA MIST HAIRLINE TIMELINE
             -------------------------------------------------------------- */}
          <section className="bg-[#EAF1F7]/80 px-6 py-11 text-center">
            <ChateauReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
              <h2
                style={{ fontFamily: scriptFont }}
                className="text-[42px] font-normal leading-tight text-[#163344]"
              >
                The program
              </h2>
              <p className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.28em] text-[#4E7BA7]">
                LỊCH TRÌNH NGÀY CƯỚI
              </p>

              <p
                style={{ fontFamily: scriptFont }}
                className="mt-5 text-[30px] text-[#163344]"
              >
                {dateInfo.weekday.charAt(0) + dateInfo.weekday.slice(1).toLowerCase()}
              </p>
              <p className="mt-0.5 text-[10.5px] tracking-[0.14em] text-[#5D6E7B]">
                {card.weddingDateDisplay}
              </p>

              <div className="mx-auto mt-7 max-w-[330px] divide-y divide-[#163344]/12 border-y border-[#163344]/12 text-left">
                {scheduleRows.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-[68px_1fr] items-baseline gap-3 py-3.5">
                    <span className="text-[10px] font-semibold tracking-[0.14em] text-[#4E7BA7] tabular-nums">
                      {row.time}
                    </span>
                    <div>
                      <p
                        style={{ fontFamily: serifFont }}
                        className="text-[15.5px] font-medium text-[#163344]"
                      >
                        {row.title}
                      </p>
                      {row.sub && (
                        <p
                          style={{ fontFamily: serifFont }}
                          className="mt-0.5 text-[12.5px] italic text-[#5D6E7B]"
                        >
                          {row.sub}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <ChateauFloralSprigDivider className="mt-8" />
            </ChateauReveal>
          </section>

          {/* --------------------------------------------------------------
              BLOCK 6: THE DINNER — DELFT-BLUE SILK RUNNER & BANQUET MENU
             -------------------------------------------------------------- */}
          <section className="bg-white/95 px-4 py-11 text-center">
            <ChateauReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
              <h2
                style={{ fontFamily: scriptFont }}
                className="text-[44px] font-normal leading-tight text-[#163344]"
              >
                The dinner
              </h2>
              <p className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.26em] text-[#4E7BA7]">
                THỰC ĐƠN TIỆC TỐI
              </p>
              <p
                style={{ fontFamily: serifFont }}
                className="mx-auto mt-3 max-w-[270px] text-[13.5px] italic leading-relaxed text-[#526370]"
              >
                Champagne hồng, vang trắng cổ điển &amp; trà hoa cẩm tú cầu không cồn phục vụ suốt bữa tiệc
              </p>

              <ChateauBanquetShowcase
                courses={{
                  leftTop: {
                    label: 'KHAI VỊ',
                    title: 'Súp bí đỏ kem tươi, hạt dẻ nướng & dầu truffle',
                    note: 'Phục vụ nóng cùng bánh mì thảo mộc',
                  },
                  rightTop: {
                    label: 'MÓN CHÍNH',
                    title: 'Thăn bò nướng thảo mộc, sốt vang & rau củ Đà Lạt',
                    note: 'Có lựa chọn nấm truffle chay riêng',
                  },
                  leftBottom: {
                    label: 'MÓN PHỤ',
                    title: 'Cá hồi áp chảo sốt bơ chanh & măng tây non',
                    note: 'Hương vị thanh dịu cân bằng vị giác',
                  },
                  rightBottom: {
                    label: 'TRÁNG MIỆNG',
                    title: 'Bánh mousse hoa nhài & phúc bồn tử tươi',
                    note: 'Cắt bánh cưới & nâng ly chúc phúc',
                  },
                }}
              />
            </ChateauReveal>
          </section>

          {/* --------------------------------------------------------------
              BLOCK 7: DRESS CODE — PORCELAIN & HYDRANGEA BLUE ENSEMBLE
             -------------------------------------------------------------- */}
          <section className="bg-[#EAF1F7]/75 px-6 py-11 text-center">
            <ChateauReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
              <h2
                style={{ fontFamily: scriptFont }}
                className="text-[44px] font-normal leading-tight text-[#163344]"
              >
                Dress code
              </h2>
              <p className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.26em] text-[#4E7BA7]">
                GỢI Ý TRANG PHỤC THAM DỰ
              </p>

              <div className="mt-6">
                <ChateauDressCodeEnsembleSvg />
              </div>

              <p
                style={{ fontFamily: scriptFont }}
                className="mt-4 text-[30px] text-[#163344]"
              >
                Porcelain elegance
              </p>

              <div className="mx-auto mt-3.5 flex max-w-[330px] flex-wrap items-center justify-center gap-x-4 gap-y-2">
                {dressSwatches.map((swatch) => (
                  <div key={swatch.hex} className="inline-flex items-center gap-1.5">
                    <span
                      style={{ backgroundColor: swatch.hex }}
                      className="h-3 w-3 rounded-full border border-[#163344]/25"
                    />
                    <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#354653]">
                      {swatch.label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mx-auto mt-6 max-w-[340px] divide-y divide-[#163344]/12 border-y border-[#163344]/12 text-left">
                <div className="grid grid-cols-[90px_1fr] gap-3 py-3.5">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#163344]">
                    DÀNH CHO NAM
                  </span>
                  <p
                    style={{ fontFamily: serifFont }}
                    className="text-[13.5px] italic leading-relaxed text-[#384B59]"
                  >
                    Vest xanh chàm, xanh rêu, ghi xám hoặc sơ mi trắng thanh lịch cùng cà vạt / nơ đồng tông.
                  </p>
                </div>
                <div className="grid grid-cols-[90px_1fr] gap-3 py-3.5">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#163344]">
                    DÀNH CHO NỮ
                  </span>
                  <p
                    style={{ fontFamily: serifFont }}
                    className="text-[13.5px] italic leading-relaxed text-[#384B59]"
                  >
                    Váy dài hoặc midi gam xanh pastel, bạc sương, khuynh diệp hoặc trắng ngọc trai nhẹ nhàng.
                  </p>
                </div>
              </div>

              <ChateauFloralSprigDivider className="mt-7" />
            </ChateauReveal>
          </section>

          {/* --------------------------------------------------------------
              BLOCK 8: EDITORIAL ALBUM (LIGHTBOX) & VINTAGE CAR TRAVEL
             -------------------------------------------------------------- */}
          {wrapBlock(
            'gallery',
            'Album ảnh cưới & Hướng dẫn di chuyển',
            <section className="px-5 py-11 text-center">
              <ChateauReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
                <h2
                  style={{ fontFamily: scriptFont }}
                  className="text-[42px] font-normal leading-tight text-[#163344]"
                >
                  Our moments
                </h2>
                <p className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.26em] text-[#4E7BA7]">
                  ALBUM KHOẢNH KHẮC
                </p>

                <div className="mt-6 grid grid-cols-2 gap-2.5">
                  {galleryPhotos.slice(0, 6).map((src, idx) => (
                    <button
                      key={`${src}-${idx}`}
                      type="button"
                      onClick={() => {
                        if (isEditing && onSelectImageAsset) {
                          onSelectImageAsset(`gallery:${idx}`);
                        } else {
                          setLightboxIdx(idx);
                        }
                      }}
                      className={`group relative cursor-pointer overflow-hidden rounded-[6px] border border-[#163344]/14 bg-white p-1 shadow-xs transition hover:border-[#4E7BA7] ${
                        idx === 0 ? 'col-span-2 aspect-[16/10]' : 'aspect-[4/5]'
                      }`}
                    >
                      <img
                        src={src}
                        alt={`Ảnh cưới ${idx + 1}`}
                        loading="lazy"
                        className="h-full w-full rounded-[4px] object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                      />
                    </button>
                  ))}
                </div>
              </ChateauReveal>

              {/* Vintage Powder-Blue Convertible & Travel / Stay Accordion */}
              <ChateauReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
                <div className="mt-12">
                  <img
                    src={chateau?.vintageCarImg || '/images/botanical-chateau/08-vintage-car.webp'}
                    alt="Xe cưới cổ điển trang trí hoa cẩm tú cầu và mộc lan"
                    loading="lazy"
                    className="mx-auto w-full max-w-[330px] object-contain"
                  />

                  <h3
                    style={{ fontFamily: scriptFont }}
                    className="mt-3 text-[40px] font-normal leading-tight text-[#163344]"
                  >
                    Getting here
                  </h3>
                  <p className="mt-0.5 text-[9.5px] font-semibold uppercase tracking-[0.26em] text-[#4E7BA7]">
                    HƯỚNG DẪN DI CHUYỂN &amp; LƯU TRÚ
                  </p>
                  <p
                    style={{ fontFamily: serifFont }}
                    className="mx-auto mt-3 max-w-[295px] text-[14px] italic leading-relaxed text-[#526370]"
                  >
                    Địa điểm tổ chức cách trung tâm 25 phút di chuyển, có bãi đỗ xe rộng miễn phí và xe trung chuyển đón khách hai chiều.
                  </p>

                  <div className="mx-auto mt-6 max-w-[340px] divide-y divide-[#163344]/14 border-y border-[#163344]/14 text-left">
                    {DEFAULT_TRAVEL_SPOTS.map((spot, idx) => {
                      const expanded = openSpotIdx === idx;
                      return (
                        <div key={spot.title}>
                          <button
                            type="button"
                            onClick={() => setOpenSpotIdx(expanded ? null : idx)}
                            className="flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-3 py-3 text-left"
                          >
                            <span
                              style={{ fontFamily: serifFont }}
                              className="text-[14.5px] font-medium text-[#163344]"
                            >
                              {spot.title}
                            </span>
                            {expanded ? (
                              <Minus className="h-3.5 w-3.5 shrink-0 text-[#4E7BA7]" />
                            ) : (
                              <Plus className="h-3.5 w-3.5 shrink-0 text-[#4E7BA7]" />
                            )}
                          </button>
                          {expanded && (
                            <p className="pb-3.5 text-[11.5px] leading-relaxed text-[#5D6E7B]">
                              {spot.detail}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </ChateauReveal>
            </section>
          )}

          {/* --------------------------------------------------------------
              BLOCK 9: WEDDING GIFTS (VIETQR + SUNLIT VILLA ON SOFT BLUE MIST)
             -------------------------------------------------------------- */}
          {wrapBlock(
            'gift',
            'Hộp mừng cưới VietQR',
            <section className="bg-[#EAF1F7]/80 px-6 py-11 text-center">
              <ChateauReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
                <img
                  src={chateau?.giftVillaImg || '/images/botanical-chateau/09-gift-villa.webp'}
                  alt="Biệt thự cổ ngập nắng và hoa cẩm tú cầu"
                  loading="lazy"
                  className="mx-auto w-full max-w-[295px] object-contain"
                />

                <h2
                  style={{ fontFamily: scriptFont }}
                  className="mt-3 text-[42px] font-normal leading-tight text-[#163344]"
                >
                  Wedding gifts
                </h2>
                <p className="mt-0.5 text-[9.5px] font-semibold uppercase tracking-[0.26em] text-[#4E7BA7]">
                  HỘP MỪNG CƯỚI &amp; CHÚC PHÚC
                </p>
                <p
                  style={{ fontFamily: serifFont }}
                  className="mx-auto mt-3 max-w-[285px] text-[14px] italic leading-relaxed text-[#526370]"
                >
                  Sự hiện diện của Quý vị là món quà quý giá nhất. Nếu muốn gửi trao lời chúc từ xa, Quý vị có thể quét mã VietQR dưới đây.
                </p>

                <div className="mx-auto mt-6 max-w-[336px] divide-y divide-[#163344]/16 border-y border-[#163344]/16 text-left">
                  {(
                    [
                      {
                        key: 'groom' as const,
                        label: `Mừng cưới Nhà Trai — ${card.groom.shortName}`,
                        bank: card.bankGroom,
                        qr: card.bankGroom.customQrImageUrl || groomQrUrl,
                      },
                      {
                        key: 'bride' as const,
                        label: `Mừng cưới Nhà Gái — ${card.bride.shortName}`,
                        bank: card.bankBride,
                        qr: card.bankBride.customQrImageUrl || brideQrUrl,
                      },
                    ] as const
                  ).map((item) => {
                    const isExpanded = activeGiftSide === item.key;
                    return (
                      <div key={item.key}>
                        <button
                          type="button"
                          onClick={() => setActiveGiftSide(isExpanded ? null : item.key)}
                          className="flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-2 py-3.5"
                        >
                          <div className="flex items-center gap-2">
                            <Gift className="h-3.5 w-3.5 text-[#4E7BA7]" />
                            <span
                              style={{ fontFamily: serifFont }}
                              className="text-[15.5px] font-medium text-[#163344]"
                            >
                              {item.label}
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 border border-[#163344]/28 bg-white/80 px-2.5 py-1 text-[8.5px] font-semibold uppercase tracking-[0.18em] text-[#163344]">
                            <QrCode className="h-3 w-3" />
                            <span>{isExpanded ? 'ẨN QR' : 'MỞ VIETQR'}</span>
                          </span>
                        </button>

                        {isExpanded && (
                          <div className="mb-4 rounded-xl border border-[#163344]/15 bg-white p-4 text-center shadow-xs">
                            <img
                              src={item.qr}
                              alt={`VietQR ${item.bank.accountHolder}`}
                              className="mx-auto h-44 w-44 rounded-lg border border-[#DCE7F1] bg-white object-contain p-1.5"
                            />
                            <p className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4E7BA7]">
                              {item.bank.bankName}
                            </p>
                            <p className="mt-0.5 text-sm font-bold tracking-wider text-[#163344]">
                              {item.bank.accountNumber}
                            </p>
                            <p className="text-[11px] font-medium text-[#526370]">
                              {item.bank.accountHolder}
                            </p>
                            <button
                              type="button"
                              onClick={() => copyAccountNumber(item.key, item.bank.accountNumber)}
                              className="mt-3 inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 bg-[#163344] px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[#244C63]"
                            >
                              {copiedKey === item.key ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-[#9EC2E2]" />
                                  <span>Đã sao chép STK</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" />
                                  <span>Sao chép số tài khoản</span>
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </ChateauReveal>
            </section>
          )}

          {/* --------------------------------------------------------------
              BLOCK 10: DELFT WAX SEAL RSVP, Q&A ACCORDION & DARK DELFT FOOTER
             -------------------------------------------------------------- */}
          {wrapBlock(
            'rsvp',
            'Xác nhận tham dự (RSVP) & Sổ lưu bút',
            <section className="bg-white/95 px-6 pb-12 pt-11 text-center">
              <ChateauReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
                <ChateauWaxSeal monogram={monogram} size={78} variant="delft" />

                <h2
                  style={{ fontFamily: scriptFont }}
                  className="mt-3 text-[44px] font-normal leading-none text-[#163344]"
                >
                  RSVP
                </h2>
                <p className="mt-2 text-[9.5px] font-semibold uppercase tracking-[0.26em] text-[#4E7BA7]">
                  XÁC NHẬN THAM DỰ &amp; GỬI LỜI CHÚC
                </p>

                {rsvpDone ? (
                  <div className="mx-auto mt-6 max-w-[330px] border border-[#4E7BA7]/35 bg-[#F4F8FC] p-6">
                    <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#4E7BA7]/14 text-[#4E7BA7]">
                      <Heart className="h-5 w-5 fill-[#4E7BA7] text-[#4E7BA7]" />
                    </div>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-3 text-lg font-semibold text-[#163344]"
                    >
                      Cảm ơn Quý vị đã phản hồi!
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#5D6E7B]">
                      Gia đình đã ghi nhận thông tin và lời chúc của Quý vị. Rất hân hạnh được đón tiếp trong ngày vui!
                    </p>
                    <button
                      type="button"
                      onClick={() => setRsvpDone(false)}
                      className="mt-4 cursor-pointer border border-[#163344]/30 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#163344]"
                    >
                      Gửi thêm lời chúc
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmitRsvp}
                    className="mx-auto mt-6 max-w-[336px] space-y-4 text-left"
                  >
                    <div>
                      <label className="block text-[9px] font-semibold uppercase tracking-[0.2em] text-[#4E7BA7]">
                        HỌ VÀ TÊN QUÝ VỊ
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Nhập họ tên của bạn..."
                        className="mt-1.5 w-full border-b border-[#163344]/26 bg-transparent py-2 text-xs text-[#163344] outline-none placeholder:text-[#8E9EAB] focus:border-[#163344]"
                      />
                    </div>

                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#4E7BA7]">
                        QUÝ VỊ SẼ THAM DỰ CHỨ?
                      </p>
                      <div className="mt-2 divide-y divide-[#163344]/12 border-y border-[#163344]/12">
                        {[
                          { id: 'attending' as const, label: 'Hân hạnh tham dự' },
                          { id: 'declined' as const, label: 'Rất tiếc không thể tham dự' },
                        ].map((opt) => (
                          <label
                            key={opt.id}
                            className="flex min-h-[44px] cursor-pointer items-center gap-3 py-2.5"
                          >
                            <input
                              type="radio"
                              name="chateau-rsvp-status"
                              checked={rsvpStatus === opt.id}
                              onChange={() => setRsvpStatus(opt.id)}
                              className="h-4 w-4 accent-[#163344]"
                            />
                            <span
                              style={{ fontFamily: serifFont }}
                              className="text-[15px] text-[#1E2A33]"
                            >
                              {opt.label}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[9px] font-semibold uppercase tracking-[0.18em] text-[#4E7BA7]">
                          KHÁCH MỜI BÊN
                        </label>
                        <select
                          value={rsvpSide}
                          onChange={(e) => setRsvpSide(e.target.value as 'groom' | 'bride')}
                          className="mt-1.5 w-full border-b border-[#163344]/26 bg-transparent py-2 text-xs text-[#163344] outline-none"
                        >
                          <option value="groom">Nhà Trai ({card.groom.shortName})</option>
                          <option value="bride">Nhà Gái ({card.bride.shortName})</option>
                        </select>
                      </div>
                      {rsvpStatus === 'attending' && (
                        <div>
                          <label className="block text-[9px] font-semibold uppercase tracking-[0.18em] text-[#4E7BA7]">
                            SỐ NGƯỜI THAM DỰ
                          </label>
                          <select
                            value={rsvpCount}
                            onChange={(e) => setRsvpCount(Number(e.target.value))}
                            className="mt-1.5 w-full border-b border-[#163344]/26 bg-transparent py-2 text-xs text-[#163344] outline-none"
                          >
                            {[1, 2, 3, 4, 5].map((n) => (
                              <option key={n} value={n}>
                                {n} khách
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-[9px] font-semibold uppercase tracking-[0.2em] text-[#4E7BA7]">
                        LỜI CHÚC GỬI CÔ DÂU &amp; CHÚ RỂ
                      </label>
                      <textarea
                        rows={2}
                        maxLength={500}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        placeholder="Gửi lời chúc phúc hoặc ghi chú thực đơn chay..."
                        className="mt-1.5 w-full resize-none border border-[#163344]/20 bg-[#F9FBFD] px-3 py-2 text-xs text-[#163344] outline-none placeholder:text-[#8E9EAB] focus:border-[#163344]"
                      />
                    </div>

                    {rsvpError && (
                      <p className="text-center text-[11px] font-medium text-rose-700">{rsvpError}</p>
                    )}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 bg-[#163344] px-6 py-3 text-[10.5px] font-semibold uppercase tracking-[0.24em] text-white transition hover:bg-[#244C63] disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{rsvpSubmitting ? 'ĐANG GỬI...' : 'GỬI XÁC NHẬN'}</span>
                    </button>
                  </form>
                )}

                {wishes.length > 0 && (
                  <div className="mx-auto mt-7 max-w-[336px] space-y-2.5 text-left">
                    <p className="text-center text-[9px] font-semibold uppercase tracking-[0.24em] text-[#4E7BA7]">
                      SỔ LƯU BÚT ({wishes.length})
                    </p>
                    <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
                      {wishes.slice(0, 8).map((w) => (
                        <div
                          key={w.id}
                          className="border border-[#163344]/12 bg-[#F6FAFD] px-3.5 py-2.5"
                        >
                          <div className="flex items-center justify-between gap-2 text-[10px]">
                            <span className="font-semibold text-[#163344]">{w.authorName}</span>
                            <span className="text-[#6D7E8B]">{w.relationship}</span>
                          </div>
                          <p className="mt-1 text-[11.5px] leading-relaxed text-[#384B59]">
                            {w.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </ChateauReveal>

              {/* Q&A Section */}
              <ChateauReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
                <div className="mt-14">
                  <ChateauBouquetRingsDecor customImg={chateau?.qaBouquetImg} />

                  <h3
                    style={{ fontFamily: scriptFont }}
                    className="mt-2 text-[40px] font-normal leading-[1.08] text-[#163344]"
                  >
                    Questions
                    <br />
                    &amp; answers
                  </h3>
                  <div className="mx-auto mt-3 h-px w-10 bg-[#163344]/22" />

                  <div className="mx-auto mt-6 max-w-[340px] divide-y divide-[#163344]/14 border-y border-[#163344]/14 text-left">
                    {DEFAULT_QA_ITEMS.map((item, idx) => {
                      const expanded = openQaIdx === idx;
                      return (
                        <div key={item.q}>
                          <button
                            type="button"
                            onClick={() => setOpenQaIdx(expanded ? null : idx)}
                            className="flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 py-3 text-left"
                          >
                            <div className="flex items-baseline gap-2.5">
                              <span className="text-[9.5px] font-semibold tracking-[0.16em] text-[#4E7BA7]">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <span
                                style={{ fontFamily: serifFont }}
                                className="text-[14.5px] font-medium text-[#163344]"
                              >
                                {item.q}
                              </span>
                            </div>
                            {expanded ? (
                              <Minus className="h-3.5 w-3.5 shrink-0 text-[#4E7BA7]" />
                            ) : (
                              <Plus className="h-3.5 w-3.5 shrink-0 text-[#4E7BA7]" />
                            )}
                          </button>
                          {expanded && (
                            <p className="pb-3.5 pl-6 text-[11.5px] leading-relaxed text-[#5D6E7B]">
                              {item.a}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <ChateauFloralSprigDivider className="mt-8" />
                </div>
              </ChateauReveal>

              {/* Assistance Contact */}
              <ChateauReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
                <div className="mt-8 text-center">
                  <h3
                    style={{ fontFamily: scriptFont }}
                    className="text-[36px] font-normal text-[#163344]"
                  >
                    Cần hỗ trợ thêm?
                  </h3>
                  <p
                    style={{ fontFamily: serifFont }}
                    className="mx-auto mt-2 max-w-[265px] text-[13.5px] italic leading-relaxed text-[#526370]"
                  >
                    Mọi thắc mắc về lịch trình, xe đưa đón hay phòng nghỉ, Quý vị có thể liên hệ trực tiếp với gia đình hai bên.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                    <a
                      href={`tel:${card.bankGroom.accountNumber.replace(/\D/g, '').slice(0, 10) || '0900000000'}`}
                      className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#163344]/30 px-4 py-1.5 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#163344] transition hover:bg-[#163344] hover:text-white"
                    >
                      <Phone className="h-3 w-3" />
                      <span>NHÀ TRAI</span>
                    </a>
                    <a
                      href={`tel:${card.bankBride.accountNumber.replace(/\D/g, '').slice(0, 10) || '0900000000'}`}
                      className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#163344]/30 px-4 py-1.5 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#163344] transition hover:bg-[#163344] hover:text-white"
                    >
                      <Phone className="h-3 w-3" />
                      <span>NHÀ GÁI</span>
                    </a>
                  </div>
                </div>
              </ChateauReveal>
            </section>
          )}

          {/* --------------------------------------------------------------
              DRAMATIC DEEP DELFT-BLUE PORCELAIN SIGNATURE FOOTER FINALE
             -------------------------------------------------------------- */}
          <footer
            style={{
              background: 'linear-gradient(180deg, #163344 0%, #102533 100%)',
            }}
            className="relative px-6 pb-24 pt-12 text-center text-[#F4F8FC]"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-[18px] border border-[#9EC2E2]/20"
            />
            <div className="relative z-10 flex flex-col items-center">
              <ChateauMonogramCrest
                groomInitial={groomInitial}
                brideInitial={brideInitial}
                size="lg"
                light
              />
              <p
                style={{ fontFamily: scriptFont }}
                className="mt-2 text-[30px] text-white"
              >
                {card.groom.shortName} &amp; {card.bride.shortName}
              </p>
              <p className="mt-1 text-[9.5px] font-medium uppercase tracking-[0.28em] text-[#B7CFE4]">
                {dateInfo.dotted}
              </p>

              <button
                type="button"
                onClick={handleReplayEnvelope}
                className="mt-6 cursor-pointer rounded-full border border-[#9EC2E2]/40 bg-white/8 px-5 py-2 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#E6F2FC] transition hover:bg-white/15"
              >
                Xem lại phong bì
              </button>

              {!card.hideBranding && (
                <p className="mt-5 text-[8.5px] uppercase tracking-[0.24em] text-[#8EAAC2]">
                  THIẾT KẾ ĐỘC QUYỀN BỞI THIỆP 2T
                </p>
              )}
            </div>
          </footer>
        </main>

        {/* Universal Click-to-Edit Layer for Studio */}
        <UniversalTextEditLayer
          rootRef={rootRef}
          controls={
            isOpen && isEditing
              ? resolvedSubControls
              : { ...resolvedSubControls, enabled: false }
          }
          syncKey={autoTextSyncKey}
        />

        {/* Floating Music & Gentle Auto-Scroll Controls */}
        {isOpen && !isPreview && (
          <div
            data-studio-ignore="true"
            className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 flex flex-col items-end gap-2"
          >
            {(card.customDesign?.autoScrollSpeed || 'gentle') !== 'off' && (
              <button
                type="button"
                data-autoscroll-control="true"
                onClick={toggleAutoScroll}
                aria-label={isAutoScrolling ? 'Tạm dừng tự động cuộn' : 'Bật tự động cuộn chậm'}
                className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border shadow-md backdrop-blur-md transition active:scale-95 ${
                  isAutoScrolling
                    ? 'border-[#9EC2E2] bg-[#163344] text-white'
                    : 'border-[#163344]/22 bg-white/92 text-[#163344]'
                }`}
              >
                <ChevronsDown className={`h-4 w-4 ${isAutoScrolling ? 'animate-bounce' : ''}`} />
              </button>
            )}

            {card.music?.enabled && musicSpec.source !== 'spotify' && (
              <button
                type="button"
                onClick={toggleMusic}
                aria-label={isMusicPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
                title="Bật/tắt nhạc nền"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#9EC2E2]/65 bg-[#163344] text-white shadow-lg transition active:scale-95"
              >
                {isMusicPlaying ? (
                  <Disc3 className="h-5 w-5 animate-spin-slow" />
                ) : (
                  <VolumeX className="h-4 w-4 opacity-80" />
                )}
              </button>
            )}
          </div>
        )}

        {/* Official Spotify Mini-Player Dock */}
        {musicSpec.source === 'spotify' && musicSpec.spotifyTrackId && (
          <OfficialSpotifyDock
            spotifyTrackId={musicSpec.spotifyTrackId}
            trackTitle={card.music.trackTitle}
            visible={Boolean(card.music.enabled && isOpen)}
            contained={isMobileFrame}
          />
        )}

        {/* Full-Screen Photo Lightbox */}
        {lightboxIdx !== null && galleryPhotos[lightboxIdx] && (
          <div
            data-studio-ignore="true"
            onClick={() => setLightboxIdx(null)}
            onTouchStart={(e) => {
              swipeStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              const startX = swipeStartXRef.current;
              const endX = e.changedTouches[0]?.clientX ?? null;
              swipeStartXRef.current = null;
              if (startX === null || endX === null) return;
              const delta = endX - startX;
              if (delta > 45) {
                setLightboxIdx((prev) =>
                  prev === null ? null : (prev - 1 + galleryPhotos.length) % galleryPhotos.length
                );
              } else if (delta < -45) {
                setLightboxIdx((prev) =>
                  prev === null ? null : (prev + 1) % galleryPhotos.length
                );
              }
            }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-[#0C202E]/90 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Đóng ảnh"
              className="absolute right-4 top-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>
            {galleryPhotos.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((prev) =>
                    prev === null ? 0 : (prev - 1 + galleryPhotos.length) % galleryPhotos.length
                  );
                }}
                aria-label="Ảnh trước"
                className="absolute left-3 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}
            <img
              src={galleryPhotos[lightboxIdx]}
              alt={`Ảnh cưới ${lightboxIdx + 1}`}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[78dvh] max-w-[90vw] rounded-lg border-4 border-white object-contain shadow-2xl"
            />
            {galleryPhotos.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((prev) =>
                    prev === null ? 0 : (prev + 1) % galleryPhotos.length
                  );
                }}
                aria-label="Ảnh tiếp theo"
                className="absolute right-3 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
