import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  AlignCenterHorizontal,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Calendar,
  Check,
  ChevronDown,
  Copy,
  Crown,
  Download,
  ExternalLink,
  Eye,
  FlipHorizontal2,
  Gift,
  Heart,
  HelpCircle,
  Image as ImageIcon,
  LayoutTemplate,
  Loader2,
  Lock,
  MessageCircle,
  Minus,
  Monitor,
  Move,
  Music,
  Palette,
  Plus,
  Printer,
  QrCode,
  Redo2,
  RotateCcw,
  RotateCw,
  Share2,
  Smartphone,
  Sparkles,
  Trash2,
  Type,
  Undo2,
  Unlock,
  Upload,
  Users,
  Wand2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  buildGoogleMapsLinkFromAddress,
  inspectGoogleMapsInput,
  normalizeGoogleMapsInput,
} from '../utils/googleMapsSmartLink';
import { formatLunarFromYmd } from '../utils/vietnameseLunar';
import {
  computeCleanLunarDisplay,
  extractYmdHmFromIso,
  formatYmdToViDateDisplay,
  parseVietnameseDateToYmd,
  parseVietnameseTimeToHm,
  resolveFeaturedWeddingEvent,
  syncEventsWithSchedule,
} from '../utils/weddingDateSync';
import {
  buildInvitationPreviewMeta,
  buildMessengerZaloShareMessage,
  SHARE_PREVIEW_PRESETS,
} from '../utils/sharePreview';
import { AuthModal } from '../components/AuthModal';
import { BrandLogo } from '../components/BrandLogo';
import { OfficialMusicPickerPanel } from '../components/OfficialMusicPickerPanel';
import {
  STUDIO_TOUR_STORAGE_KEY,
  StudioOnboardingTour,
} from '../components/StudioOnboardingTour';
import { StudioFormatToolbar } from '../components/StudioFormatToolbar';
import {
  deriveShortName,
  shouldAutoSyncShortName,
  stripStaleCoupleTextOverrides,
} from '../utils/coupleNameSync';
import {
  applyCanonicalInlineTextSync,
  CanonicalInlineSlotRole,
  detectCanonicalInlineSlot,
  syncEventMapUrl,
} from '../utils/cardDataIntegrity';
import { HeroCanvasOverlayProps } from '../components/CardHeroSection';
import { DiyDesignerPanel } from '../components/DiyDesignerPanel';
import { GalleryStylePicker } from '../components/GalleryStylePicker';
import { SelectedSubElementMeta, SubElementControls } from '../components/EditableSlot';
import { CalendarDateSelection } from '../components/EventCalendarCard';
import { InteractiveBlockControls } from '../components/InteractiveSectionBlock';
import { TemplateCoverPreview } from '../components/TemplateCoverPreview';
import { THEME_TOKENS } from '../components/ThemeTokens';
import { VipFeaturesPanel } from '../components/VipFeaturesPanel';
import { VipUpgradeModal } from '../components/VipUpgradeModal';
import { WeddingCardView } from '../components/WeddingCardView';
const PrintPaperStudioModal = lazy(() =>
  import('../components/print/PrintPaperStudioModal').then((m) => ({
    default: m.PrintPaperStudioModal,
  }))
);
import { BespokeStudioEditor } from '../components/bespoke/BespokeStudioEditor';
import { OliveVinylStudioEditor } from '../components/bespoke/OliveVinylStudioEditor';
import { RetailTemplatePurchaseModal } from '../components/bespoke/RetailTemplatePurchaseModal';
import {
  BESPOKE_TEMPLATE_REGISTRY,
  formatVndPrice,
  resolveBespokeTemplateId,
} from '../utils/bespokeTemplates';
import { useAuth } from '../context/AuthContext';
import { useWedding } from '../context/WeddingContext';
import {
  DEFAULT_WEDDING_CARD,
  DEFAULT_WEDDING_TIMELINE,
  EVENING_WEDDING_TIMELINE,
  VIETNAM_BANKS,
} from '../data/sampleData';
import { FULL_TEMPLATE_CATALOG } from '../data/templateCatalog';
import { StickerCategory, WEDDING_STICKER_PACK } from '../data/weddingStickers';
import {
  BlockTransform,
  CanvasElement,
  CardSectionKey,
  CustomDesignConfig,
  TemplateCategory,
  TemplateItem,
  TimelineIconType,
} from '../types/wedding';
import { DEFAULT_SECTION_ORDER, getSectionLabel, isBirthdayCard } from '../utils/cardDesignSystem';
import { exportGuestListToExcel } from '../utils/excelExport';
import { CARD_FONT_OPTIONS, ensureAllStudioFontsLoaded } from '../utils/fontCatalog';
import { getCardVipRestriction } from '../utils/vipRules';
import { musicPlayer } from '../utils/musicPlayer';
import { resolveMusicPlaybackSpec } from '../utils/officialMusicEmbed';
import { renderQrSvgToPng, saveQrPngBlob } from '../utils/qrImageDownload';
import { usePageSeo } from '../utils/seo';
import { copyTextSafely, slugifyVietnamese } from '../utils/slugify';

type AccordionSection = 'diy' | 'theme' | 'couple' | 'schedule' | 'media' | 'vietqr' | 'guests' | 'vip';
type DirectImageAsset = 'hero' | 'groom-avatar' | 'bride-avatar' | `gallery:${number}`;

const PHONE_FRAME_WIDTH = 410;
const PHONE_FRAME_HEIGHT = 780;
const FREE_GALLERY_LIMIT = 6;

function formatDateTimeLocalToViDate(dateTimeLocal: string): string | null {
  return formatYmdToViDateDisplay(dateTimeLocal);
}

/** Reject dangerous schemes (javascript:, vbscript:, data:image/svg+xml, data:text/html) in manual image URL inputs */
function sanitizeImageUrlInput(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^(?:javascript|vbscript|file):/i.test(trimmed)) return '';
  if (/^data:/i.test(trimmed)) {
    if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)) {
      return trimmed;
    }
    return '';
  }
  return raw;
}

const BIRTHDAY_PARTY_TIMELINE = [
  { id: 'bt1', time: '17:30', title: 'Đón khách & Chụp ảnh lưu niệm check-in', icon: 'camera' as const },
  { id: 'bt2', time: '18:30', title: 'Hát chúc mừng sinh nhật, thổi nến & cắt bánh kem', icon: 'cake' as const },
  { id: 'bt3', time: '19:15', title: 'Khai tiệc tối & Nâng ly chung vui cùng bạn bè', icon: 'utensils' as const },
  { id: 'bt4', time: '20:15', title: 'Minigame, âm nhạc & Tặng quà kỷ niệm', icon: 'music' as const },
];

const GROOM_AVATAR_PRESETS = [
  '/images/vn-wedding/groom-vest-classic.webp',
  '/images/vn-wedding/groom-vest-ivory.webp',
  '/images/vn-wedding/groom-aodai-red.webp',
  '/images/vn-wedding/groom-aodai-ivory.webp',
];

const BRIDE_AVATAR_PRESETS = [
  '/images/vn-wedding/bride-gown-garden.webp',
  '/images/vn-wedding/bride-aodai-red.webp',
  '/images/vn-wedding/bride-aodai-ivory.webp',
  '/images/vn-wedding/bride-gown-classic.webp',
];

const StandardCreateEditorPage: React.FC = () => {
  const {
    isVip,
    draft,
    updateDraft,
    applyTemplateToDraft,
    publishDraft,
    storageWarning,
    clearStorageWarning,
    syncCardFeedback,
    uploadMediaFile,
    getRsvpsBySlug,
    getWishesBySlug,
    hasPurchasedRetailTemplate,
    refreshPurchasedTemplates,
  } = useWedding();
  const fileUploadInFlightRef = useRef(false);
  const { user, isAuthenticated, refreshUser } = useAuth();
  const [retailBuyModalOpen, setRetailBuyModalOpen] = useState(false);
  const activeRetailId = resolveBespokeTemplateId(draft);
  const activeRetailMeta = activeRetailId ? BESPOKE_TEMPLATE_REGISTRY[activeRetailId] : null;
  const ownsActiveRetail = activeRetailMeta ? hasPurchasedRetailTemplate(activeRetailMeta.id) : false;
  const [searchParams] = useSearchParams();

  usePageSeo({
    title: 'Studio Tạo Thiệp Cưới Online Miễn Phí — Thiệp 2T',
    description:
      `Tự tay thiết kế thiệp cưới điện tử kéo thả trực tiếp trên điện thoại & máy tính. Chọn trong ${FULL_TEMPLATE_CATALOG.length} mẫu thiệp cưới tinh tuyển, gắn nhạc nền, ảnh cưới HD, Google Maps, RSVP xuất Excel và VietQR.`,
    canonicalPath: '/create',
  });

  useEffect(() => {
    ensureAllStudioFontsLoaded();
  }, []);

  const [openSection, setOpenSection] = useState<AccordionSection>(
    searchParams.get('mode') === 'diy' ? 'diy' : 'theme'
  );
  const [selectedCanvasId, setSelectedCanvasId] = useState<string | null>(null);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [selectedSubElement, setSelectedSubElement] = useState<SelectedSubElementMeta | null>(null);
  const [editingSlotId, setEditingSlotId] = useState<string | null>(null);
  const [blockEditEnabled, setBlockEditEnabled] = useState<boolean>(true);
  const [dragModeToast, setDragModeToast] = useState<string | null>(null);
  const dragToastTimerRef = useRef<number | null>(null);
  const [quickAddSheetOpen, setQuickAddSheetOpen] = useState(false);
  const [quickAddTab, setQuickAddTab] = useState<'sticker' | 'text'>('sticker');
  const [quickAddStickerCat, setQuickAddStickerCat] = useState<StickerCategory>('icons');
  const [quickAddTextInput, setQuickAddTextInput] = useState('');
  const [inlineStyleEditorOpen, setInlineStyleEditorOpen] = useState(false);
  const [undoCount, setUndoCount] = useState(0);
  const [redoCount, setRedoCount] = useState(0);
  const undoStackRef = useRef<CustomDesignConfig[]>([]);
  const redoStackRef = useRef<CustomDesignConfig[]>([]);
  const lastHistoryPushAtRef = useRef<number>(0);
  const mobileCardScrollRef = useRef<HTMLDivElement | null>(null);
  const desktopPhoneScrollRef = useRef<HTMLDivElement | null>(null);
  const desktopBrowserScrollRef = useRef<HTMLDivElement | null>(null);
  const [isDesktopViewport, setIsDesktopViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [previewZoom, setPreviewZoom] = useState<number>(1);
  const [templateFilter, setTemplateFilter] = useState<TemplateCategory>('all');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'desktop'>('mobile');
  const [previewTierOverride, setPreviewTierOverride] = useState<'free' | 'vip' | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false);
  const [mobileDrawerTall, setMobileDrawerTall] = useState<boolean>(false);
  const [previewEnvelopeOpen, setPreviewEnvelopeOpen] = useState(true);
  const [animationReplayNonce, setAnimationReplayNonce] = useState(0);
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [editingGalleryImageIndex, setEditingGalleryImageIndex] = useState<number | null>(null);
  const [selectedDirectImage, setSelectedDirectImage] = useState<DirectImageAsset | null>(null);
  const [previewingTrackId, setPreviewingTrackId] = useState<string | null>(null);
  const studioMusicMutedRef = useRef(false);
  const [uploadErrorNote, setUploadErrorNote] = useState<string | null>(null);
  const [galleryUploadProgress, setGalleryUploadProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);

  // Keep only ONE preview WeddingCardView mounted (mobile OR desktop) to cut DOM & scroll work in half!
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => setIsDesktopViewport(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // VIP Upgrade Modal state
  const [vipModalOpen, setVipModalOpen] = useState(false);
  const [vipHighlight, setVipHighlight] = useState<string | undefined>(undefined);

  // Studio Interactive Onboarding Tour Popup (auto-opens once for first-time users, reopenable anytime)
  const [studioTourOpen, setStudioTourOpen] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STUDIO_TOUR_STORAGE_KEY) === '1') {
        return;
      }
    } catch {
      // Ignore storage access restrictions
    }
    const timer = window.setTimeout(() => {
      setStudioTourOpen(true);
    }, 650);
    return () => window.clearTimeout(timer);
  }, []);

  const handleCloseStudioTour = (dontShowAgain: boolean) => {
    setStudioTourOpen(false);
    if (dontShowAgain) {
      try {
        window.localStorage.setItem(STUDIO_TOUR_STORAGE_KEY, '1');
      } catch {
        // Ignore storage errors
      }
    }
  };

  useEffect(() => {
    if (!studioTourOpen) return;
    setPreviewEnvelopeOpen(true);
    setMobileDrawerOpen(false);
    setQuickAddSheetOpen(false);
    setSelectedSubElement(null);
    setEditingSlotId(null);
    setSelectedCanvasId(null);
    setSelectedBlockId(null);
  }, [studioTourOpen]);

  // Auto-fit scale for desktop mobile-frame preview
  const previewStageRef = useRef<HTMLDivElement | null>(null);
  const [phoneScale, setPhoneScale] = useState(1);

  // Publish modal state
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState('');
  const [publishedSlug, setPublishedSlug] = useState('');
  const [publishedSynced, setPublishedSynced] = useState(true);
  const [modalSlugInput, setModalSlugInput] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);
  const [slugSaving, setSlugSaving] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedShareMsg, setCopiedShareMsg] = useState(false);
  const [shareMetaSaving, setShareMetaSaving] = useState(false);
  const [shareMetaSaved, setShareMetaSaved] = useState(false);
  const [editingShareMeta, setEditingShareMeta] = useState(false);
  const [qrPngPreviewUrl, setQrPngPreviewUrl] = useState<string | null>(null);
  const [qrDownloading, setQrDownloading] = useState(false);
  const [qrSavedNote, setQrSavedNote] = useState<string | null>(null);
  const qrWrapRef = useRef<HTMLDivElement | null>(null);

  const openVipPrompt = (featureName?: string) => {
    setVipHighlight(featureName);
    setVipModalOpen(true);
  };

  const showDragToast = (message: string) => {
    setDragModeToast(message);
    if (dragToastTimerRef.current !== null) {
      window.clearTimeout(dragToastTimerRef.current);
    }
    dragToastTimerRef.current = window.setTimeout(() => {
      setDragModeToast(null);
    }, 3200);
  };

  useEffect(() => {
    const unsubscribe = musicPlayer.subscribe((playing, trackId) => {
      setPreviewingTrackId(playing ? trackId : null);
    });
    return () => {
      unsubscribe();
      musicPlayer.stop();
      if (dragToastTimerRef.current !== null) {
        window.clearTimeout(dragToastTimerRef.current);
      }
    };
  }, []);

  // Pre-warm the card's selected music when entering Studio (never stomp over an already-playing user-clicked track!)
  const studioMusicSpec = useMemo(() => resolveMusicPlaybackSpec(draft.music), [draft.music]);
  const studioTrackId =
    !isVip && studioMusicSpec.source === 'custom' ? 'yt-em-dong-y-i-do' : studioMusicSpec.trackId;
  const studioCustomAudioUrl =
    isVip && studioMusicSpec.source === 'custom' ? studioMusicSpec.customAudioUrl : undefined;
  const studioYoutubeVideoId =
    studioMusicSpec.source === 'youtube' ? studioMusicSpec.youtubeVideoId : undefined;
  const studioClipStart = studioMusicSpec.startSeconds;
  const studioClipEnd = studioMusicSpec.endSeconds;

  useEffect(() => {
    if (!draft.music.enabled || studioMusicSpec.source === 'spotify') {
      musicPlayer.stop();
      return;
    }
    if (studioMusicMutedRef.current) return;
    // If user just clicked a song or "Gắn nhạc", keep that exact live playback running and sync clip range live!
    if (
      musicPlayer.matchesActiveTrack(studioTrackId, studioCustomAudioUrl, studioYoutubeVideoId, {
        startSeconds: studioClipStart,
        endSeconds: studioClipEnd,
      })
    ) {
      musicPlayer.updateClipRange({
        startSeconds: studioClipStart,
        endSeconds: studioClipEnd,
      });
      return;
    }
    if (musicPlayer.getPlayingState()) {
      musicPlayer.updateClipRange({
        startSeconds: studioClipStart,
        endSeconds: studioClipEnd,
      });
    }
    musicPlayer.prepare(studioTrackId, studioCustomAudioUrl, studioYoutubeVideoId, {
      startSeconds: studioClipStart,
      endSeconds: studioClipEnd,
    });
  }, [
    draft.music.enabled,
    studioMusicSpec.source,
    studioClipStart,
    studioClipEnd,
    studioTrackId,
    studioCustomAudioUrl,
    studioYoutubeVideoId,
  ]);

  useEffect(() => {
    if (draft.isPublished && draft.slug) {
      void syncCardFeedback(draft.slug);
    }
  }, [draft.isPublished, draft.slug, syncCardFeedback]);

  useEffect(() => {
    const el = previewStageRef.current;
    if (!el) return;

    const computeScale = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const availW = rect.width - 32;
      const availH = rect.height - 76;
      const nextScale = Math.min(
        1,
        availW / PHONE_FRAME_WIDTH,
        availH / PHONE_FRAME_HEIGHT
      );
      setPhoneScale(Math.max(0.55, Number(nextScale.toFixed(3))));
    };

    computeScale();
    const observer = new ResizeObserver(computeScale);
    observer.observe(el);
    window.addEventListener('resize', computeScale);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', computeScale);
    };
  }, [previewDevice, mobileDrawerOpen]);

  const toggleSection = (sec: AccordionSection) => {
    setOpenSection((prev) => (prev === sec ? prev : sec));
    if (sec === 'diy') {
      setBlockEditEnabled(true);
    }
  };

  const handleApplyTemplate = (tpl: TemplateItem) => {
    setSelectedSubElement(null);
    setEditingSlotId(null);
    setSelectedCanvasId(null);
    setSelectedBlockId(null);
    setSelectedDirectImage(null);
    setInlineStyleEditorOpen(false);
    setQuickAddSheetOpen(false);
    setPreviewEnvelopeOpen(true);
    undoStackRef.current = [];
    redoStackRef.current = [];
    setUndoCount(0);
    setRedoCount(0);
    applyTemplateToDraft(tpl);
    showDragToast(`Đã chuyển sang mẫu: ${tpl.name}`);
  };

  const handleReplayOpeningAnimation = () => {
    setPreviewEnvelopeOpen(false);
    setSelectedSubElement(null);
    setEditingSlotId(null);
    setSelectedCanvasId(null);
    setSelectedBlockId(null);
    setSelectedDirectImage(null);
    if (mobileCardScrollRef.current) {
      mobileCardScrollRef.current.scrollTop = 0;
    }
    if (desktopPhoneScrollRef.current) {
      desktopPhoneScrollRef.current.scrollTop = 0;
    }
    if (desktopBrowserScrollRef.current) {
      desktopBrowserScrollRef.current.scrollTop = 0;
    }
    setAnimationReplayNonce((n) => n + 1);
    showDragToast('Đã đóng phong bì — Chạm vào phong bì để xem hiệu ứng mở thiệp!');
  };

  const handlePublish = async (overrideSlug?: string) => {
    if (isPublishing) return;

    if (activeRetailMeta && !ownsActiveRetail) {
      setPublishError(
        `Mẫu "${activeRetailMeta.name}" là mẫu bán lẻ độc bản (${formatVndPrice(activeRetailMeta.retailPriceVnd)}, không thuộc Gói VIP 99K). Vui lòng thanh toán mở khóa mẫu này để xuất bản trọn đời.`
      );
      setRetailBuyModalOpen(true);
      return;
    }

    const currentVipRestriction =
      !isVip && !ownsActiveRetail
        ? getCardVipRestriction(draft, { ignoreHideBranding: true })
        : null;

    if (currentVipRestriction) {
      setPublishError(
        isAuthenticated
          ? `Tài khoản Thường không thể xuất bản ${currentVipRestriction}. Vui lòng nâng cấp Gói VIP (99.000đ) hoặc đổi sang mẫu thiệp Miễn phí.`
          : `Bạn đang chọn ${currentVipRestriction} thuộc Gói VIP. Vui lòng đăng nhập và nâng cấp Gói VIP (99.000đ) để xuất bản, hoặc đổi sang mẫu thiệp Miễn phí.`
      );
      openVipPrompt(`Xuất bản ${currentVipRestriction}`);
      return;
    }

    setPublishError(null);
    setIsPublishing(true);
    try {
      const targetSlug =
        typeof overrideSlug === 'string' && overrideSlug.trim().length > 0
          ? overrideSlug.trim()
          : undefined;
      const result = await publishDraft(targetSlug, targetSlug ? { strictSlug: true } : undefined);
      if (!result.savedToServer) {
        setPublishError(
          'Chưa thể lưu thiệp lên máy chủ do kết nối mạng không ổn định. Dữ liệu nháp vẫn an toàn — vui lòng bấm Thử lại.'
        );
        return;
      }
      const url = `${window.location.origin}/cuoi/${result.slug}`;
      setPublishedSlug(result.slug);
      setPublishedSynced(true);
      setModalSlugInput(result.slug);
      setPublishedUrl(url);
      setPublishModalOpen(true);
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Không thể xuất bản thiệp lúc này. Vui lòng thử lại.';
      setPublishError(message);
    } finally {
      setIsPublishing(false);
    }
  };

  const handleUpdatePublishedSlug = async () => {
    if (slugSaving) return;
    const cleaned = slugifyVietnamese(modalSlugInput);
    if (!cleaned) {
      setPublishError('Đường dẫn thiệp không hợp lệ. Vui lòng chỉ nhập chữ cái hoặc số.');
      return;
    }
    if (cleaned === publishedSlug) return;
    setPublishError(null);
    setSlugSaving(true);
    try {
      const result = await publishDraft(cleaned, { strictSlug: true });
      if (!result.savedToServer) {
        setPublishError('Không thể cập nhật đường dẫn do lỗi kết nối. Vui lòng thử lại.');
        return;
      }
      const url = `${window.location.origin}/cuoi/${result.slug}`;
      setPublishedSlug(result.slug);
      setPublishedSynced(true);
      setModalSlugInput(result.slug);
      setPublishedUrl(url);
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Không thể cập nhật đường dẫn. Đường dẫn này có thể đã có người sử dụng.';
      setPublishError(message);
    } finally {
      setSlugSaving(false);
    }
  };

  useEffect(() => {
    if (!publishModalOpen || !publishedUrl) {
      setQrPngPreviewUrl(null);
      return;
    }
    let cancelled = false;
    const frame = window.requestAnimationFrame(() => {
      const svg = qrWrapRef.current?.querySelector('svg');
      if (!svg) return;
      const qrTitle = isBirthdayCard(draft)
        ? `Sinh nhật ${draft.groom.shortName}`
        : `${draft.groom.shortName} & ${draft.bride.shortName}`;
      void renderQrSvgToPng(svg, {
        title: qrTitle,
        subtitle: publishedUrl.replace(/^https?:\/\//, ''),
      })
        .then(({ dataUrl }) => {
          if (!cancelled) setQrPngPreviewUrl(dataUrl);
        })
        .catch(() => {
          // Keep SVG visible if canvas rendering fails
        });
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
    };
  }, [publishModalOpen, publishedUrl, draft]);

  const handleDownloadQrPng = async () => {
    const svg = qrWrapRef.current?.querySelector('svg');
    if (!svg || qrDownloading) return;
    setQrDownloading(true);
    setQrSavedNote(null);
    try {
      const qrTitle = isBirthdayCard(draft)
        ? `Sinh nhật ${draft.groom.shortName}`
        : `${draft.groom.shortName} & ${draft.bride.shortName}`;
      const { blob, dataUrl } = await renderQrSvgToPng(svg, {
        title: qrTitle,
        subtitle: publishedUrl.replace(/^https?:\/\//, ''),
      });
      setQrPngPreviewUrl(dataUrl);
      const mode = await saveQrPngBlob(
        blob,
        `qr-thiep-2t-${publishedSlug || 'online'}.png`,
        `Mã QR Thiệp ${qrTitle}`
      );
      setQrSavedNote(
        mode === 'shared'
          ? 'Chọn "Lưu hình ảnh" để lưu vào Thư viện ảnh!'
          : 'Đã tải ảnh QR (.PNG) vào thư mục ảnh!'
      );
      window.setTimeout(() => setQrSavedNote(null), 4000);
    } catch {
      setQrSavedNote('Hãy nhấn giữ trực tiếp vào ảnh QR bên trên -> Lưu hình ảnh.');
      window.setTimeout(() => setQrSavedNote(null), 4500);
    } finally {
      setQrDownloading(false);
    }
  };

  const handleCopyPublishedUrl = async () => {
    const ok = await copyTextSafely(publishedUrl);
    if (!ok) return;
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyMessengerZaloMessage = async () => {
    const shareMessage = buildMessengerZaloShareMessage(
      draft,
      '',
      publishedUrl,
      isDraftBirthday
    );
    try {
      await navigator.clipboard.writeText(shareMessage);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareMessage;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore clipboard restriction
      }
      document.body.removeChild(textarea);
    }
    setCopiedShareMsg(true);
    window.setTimeout(() => setCopiedShareMsg(false), 2400);
  };

  const handleSaveSharePreviewMeta = async () => {
    if (!publishedSlug || shareMetaSaving) return;
    setShareMetaSaving(true);
    setShareMetaSaved(false);
    setPublishError(null);
    try {
      const result = await publishDraft(publishedSlug, { strictSlug: true });
      if (!result.savedToServer) {
        setPublishError('Không thể lưu chữ hiển thị do lỗi kết nối. Vui lòng thử lại.');
        return;
      }
      setPublishedSynced(true);
      setShareMetaSaved(true);
      window.setTimeout(() => setShareMetaSaved(false), 2600);
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Không thể lưu chữ hiển thị lúc này. Vui lòng thử lại.';
      setPublishError(message);
    } finally {
      setShareMetaSaving(false);
    }
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    onResult: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    if (fileUploadInFlightRef.current) return;
    fileUploadInFlightRef.current = true;
    setUploadErrorNote(null);
    try {
      const uploadedUrl = await uploadMediaFile(file);
      onResult(uploadedUrl);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Không thể tải tệp lên máy chủ. Vui lòng thử lại.';
      setUploadErrorNote(msg);
      window.setTimeout(() => setUploadErrorNote(null), 6000);
    } finally {
      fileUploadInFlightRef.current = false;
    }
  };

  const handleGalleryMultiUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []).filter(
      (f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|gif|heic|heif|avif)$/i.test(f.name)
    );
    e.target.value = '';
    if (selectedFiles.length === 0) return;

    const remainingFreeSlots = isVip
      ? selectedFiles.length
      : Math.max(0, FREE_GALLERY_LIMIT - draft.gallery.length);

    if (!isVip && remainingFreeSlots <= 0) {
      openVipPrompt('Không giới hạn ảnh Album cưới');
      return;
    }

    const filesToUpload = isVip ? selectedFiles : selectedFiles.slice(0, remainingFreeSlots);
    const skippedByFreeLimit = selectedFiles.length - filesToUpload.length;

    setUploadErrorNote(null);
    setGalleryUploadProgress({ done: 0, total: filesToUpload.length });

    let completed = 0;
    let addedCount = 0;
    let failedCount = 0;
    let firstErrorMsg: string | null = null;

    // Upload in batches of 3 to stay fast while preserving order & avoiding mobile RAM spikes
    const CONCURRENCY = 3;
    for (let i = 0; i < filesToUpload.length; i += CONCURRENCY) {
      const batch = filesToUpload.slice(i, i + CONCURRENCY);
      const settled = await Promise.allSettled(
        batch.map(async (file) => {
          const url = await uploadMediaFile(file);
          completed += 1;
          setGalleryUploadProgress({ done: completed, total: filesToUpload.length });
          return url;
        })
      );

      const batchUrls: string[] = [];
      for (const res of settled) {
        if (res.status === 'fulfilled') {
          batchUrls.push(res.value);
        } else {
          completed += 1;
          failedCount += 1;
          if (!firstErrorMsg) {
            firstErrorMsg =
              res.reason instanceof Error
                ? res.reason.message
                : 'Một số ảnh không thể tải lên máy chủ.';
          }
          setGalleryUploadProgress({ done: completed, total: filesToUpload.length });
        }
      }

      if (batchUrls.length > 0) {
        addedCount += batchUrls.length;
        updateDraft((prev) => {
          const combined = [...prev.gallery, ...batchUrls];
          return {
            ...prev,
            gallery: isVip ? combined : combined.slice(0, FREE_GALLERY_LIMIT),
          };
        });
      }
    }

    setGalleryUploadProgress(null);

    if (addedCount > 0) {
      showDragToast(`Đã thêm ${addedCount} ảnh vào album!`);
    }

    if (failedCount > 0) {
      setUploadErrorNote(
        `Đã tải ${addedCount}/${filesToUpload.length} ảnh (${failedCount} ảnh lỗi: ${firstErrorMsg})`
      );
      window.setTimeout(() => setUploadErrorNote(null), 6500);
    } else if (skippedByFreeLimit > 0) {
      setUploadErrorNote(
        `Đã thêm ${addedCount} ảnh. Gói Thường tối đa ${FREE_GALLERY_LIMIT} ảnh — nâng cấp VIP để tải không giới hạn!`
      );
      window.setTimeout(() => setUploadErrorNote(null), 6000);
    }
  };

  /** Lets Free users (whose template starts with 6 demo photos) replace up to 6 album photos in 1 tap */
  const handleReplaceGalleryMultiUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []).filter(
      (f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|gif|heic|heif|avif)$/i.test(f.name)
    );
    e.target.value = '';
    if (selectedFiles.length === 0) return;

    const filesToUpload = isVip ? selectedFiles : selectedFiles.slice(0, FREE_GALLERY_LIMIT);
    const skippedByFreeLimit = selectedFiles.length - filesToUpload.length;

    setUploadErrorNote(null);
    setGalleryUploadProgress({ done: 0, total: filesToUpload.length });

    let completed = 0;
    const uploadedUrls: string[] = [];
    let failedCount = 0;
    let firstErrorMsg: string | null = null;

    const CONCURRENCY = 3;
    for (let i = 0; i < filesToUpload.length; i += CONCURRENCY) {
      const batch = filesToUpload.slice(i, i + CONCURRENCY);
      const settled = await Promise.allSettled(
        batch.map(async (file) => {
          const url = await uploadMediaFile(file);
          completed += 1;
          setGalleryUploadProgress({ done: completed, total: filesToUpload.length });
          return url;
        })
      );
      for (const res of settled) {
        if (res.status === 'fulfilled') {
          uploadedUrls.push(res.value);
        } else {
          completed += 1;
          failedCount += 1;
          if (!firstErrorMsg) {
            firstErrorMsg =
              res.reason instanceof Error
                ? res.reason.message
                : 'Một số ảnh không thể tải lên máy chủ.';
          }
          setGalleryUploadProgress({ done: completed, total: filesToUpload.length });
        }
      }
    }

    setGalleryUploadProgress(null);

    if (uploadedUrls.length > 0) {
      updateDraft((prev) => {
        const nextGallery = [...prev.gallery];
        uploadedUrls.forEach((url, idx) => {
          if (idx < nextGallery.length) {
            nextGallery[idx] = url;
          } else {
            nextGallery.push(url);
          }
        });
        return {
          ...prev,
          gallery: isVip ? nextGallery : nextGallery.slice(0, FREE_GALLERY_LIMIT),
        };
      });
      showDragToast(`Đã thay ${uploadedUrls.length} ảnh mới vào album!`);
    }

    if (failedCount > 0) {
      setUploadErrorNote(
        `Đã thay ${uploadedUrls.length}/${filesToUpload.length} ảnh (${failedCount} ảnh lỗi: ${firstErrorMsg})`
      );
      window.setTimeout(() => setUploadErrorNote(null), 6500);
    } else if (skippedByFreeLimit > 0) {
      setUploadErrorNote(
        `Đã thay ${uploadedUrls.length} ảnh. Gói Thường tối đa ${FREE_GALLERY_LIMIT} ảnh — nâng cấp VIP để tải không giới hạn!`
      );
      window.setTimeout(() => setUploadErrorNote(null), 6000);
    }
  };

  const handleAddGalleryUrl = () => {
    if (!isVip && draft.gallery.length >= FREE_GALLERY_LIMIT) {
      openVipPrompt('Không giới hạn ảnh Album cưới');
      return;
    }
    const trimmed = newGalleryUrl.trim();
    if (!trimmed || !/^https?:\/\//i.test(trimmed)) return;
    updateDraft((prev) => ({
      ...prev,
      gallery: [...prev.gallery, trimmed],
    }));
    setNewGalleryUrl('');
  };

  const handleRemoveGalleryIndex = (index: number) => {
    updateDraft((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((_, i) => i !== index),
    }));
  };

  const handleCalendarDirectDateChange = ({ year, month, day }: CalendarDateSelection) => {
    const mm = String(month).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    const existingTime =
      parseVietnameseTimeToHm(draft.weddingTimeDisplay) ||
      extractYmdHmFromIso(draft.targetIsoDate).hm ||
      '11:00';
    const localVal = `${year}-${mm}-${dd}T${existingTime}`;
    const nextIso = `${localVal}:00+07:00`;
    const nextDateDisplay = formatDateTimeLocalToViDate(localVal);
    const nextLunar = !isDraftBirthday ? computeCleanLunarDisplay(`${year}-${mm}-${dd}`) : null;

    updateDraft((prev) => ({
      ...prev,
      targetIsoDate: nextIso,
      weddingDateDisplay: nextDateDisplay || prev.weddingDateDisplay,
      lunarDateDisplay: nextLunar || prev.lunarDateDisplay,
      events: syncEventsWithSchedule(prev.events, {
        prevDate: prev.weddingDateDisplay,
        prevLunar: prev.lunarDateDisplay,
        nextDate: nextDateDisplay || undefined,
        nextLunar: nextLunar || undefined,
      }),
    }));

    if (nextDateDisplay) {
      showDragToast(
        nextLunar ? `Đã đổi lịch: ${nextDateDisplay} (${nextLunar})` : `Đã đổi lịch: ${nextDateDisplay}`
      );
    }
  };

  const handleEventChange = (
    eventId: string,
    field: 'title' | 'time' | 'date' | 'lunarDate' | 'venueName' | 'address' | 'mapUrl',
    value: string
  ) => {
    updateDraft((prev) => {
      const targetPrev = prev.events.find((ev) => ev.id === eventId);
      const nextEvents = prev.events.map((ev) => {
        if (ev.id !== eventId) return ev;
        const updated = { ...ev, [field]: value };
        if (field === 'venueName' || field === 'address') {
          updated.mapUrl = syncEventMapUrl(
            ev,
            field === 'venueName' ? value : ev.venueName,
            field === 'address' ? value : ev.address
          );
        }
        return updated;
      });
      const featured = resolveFeaturedWeddingEvent(prev.events);
      const isMainEvent = prev.events.length === 1 || featured?.id === eventId;
      const cleanedOverrides =
        targetPrev && (field === 'venueName' || field === 'address' || field === 'date' || field === 'time' || field === 'lunarDate')
          ? stripStaleCoupleTextOverrides(prev.customDesign?.subElementOverrides, [targetPrev[field]])
          : prev.customDesign?.subElementOverrides;
      const withCleanedCustom =
        cleanedOverrides !== prev.customDesign?.subElementOverrides
          ? { ...(prev.customDesign || {}), subElementOverrides: cleanedOverrides }
          : prev.customDesign;

      if (!isMainEvent) {
        return { ...prev, events: nextEvents, customDesign: withCleanedCustom };
      }

      if (field === 'time') {
        const parsedHm = parseVietnameseTimeToHm(value);
        const currentYmd = extractYmdHmFromIso(prev.targetIsoDate).ymd;
        return {
          ...prev,
          weddingTimeDisplay: value,
          targetIsoDate: parsedHm ? `${currentYmd}T${parsedHm}:00+07:00` : prev.targetIsoDate,
          events: nextEvents,
          customDesign: withCleanedCustom,
        };
      }

      if (field === 'date') {
        const parsedYmd = parseVietnameseDateToYmd(value);
        const nextLunar = !isDraftBirthday && parsedYmd ? computeCleanLunarDisplay(parsedYmd) : null;
        const currentHm =
          parseVietnameseTimeToHm(prev.weddingTimeDisplay) ||
          extractYmdHmFromIso(prev.targetIsoDate).hm;
        const syncedEvents = syncEventsWithSchedule(nextEvents, {
          prevDate: prev.weddingDateDisplay,
          prevLunar: prev.lunarDateDisplay,
          nextDate: value,
          nextLunar: nextLunar || undefined,
        }).map((ev) =>
          ev.id === eventId
            ? { ...ev, date: value, ...(nextLunar ? { lunarDate: nextLunar } : {}) }
            : ev
        );
        return {
          ...prev,
          weddingDateDisplay: value,
          targetIsoDate: parsedYmd ? `${parsedYmd}T${currentHm}:00+07:00` : prev.targetIsoDate,
          lunarDateDisplay: nextLunar || prev.lunarDateDisplay,
          events: syncedEvents,
          customDesign: withCleanedCustom,
        };
      }

      if (field === 'lunarDate') {
        return {
          ...prev,
          lunarDateDisplay: value,
          events: nextEvents,
          customDesign: withCleanedCustom,
        };
      }

      return {
        ...prev,
        events: nextEvents,
        customDesign: withCleanedCustom,
      };
    });
  };

  const timelineList =
    draft.timeline && draft.timeline.length > 0 ? draft.timeline : DEFAULT_WEDDING_TIMELINE;

  const handleTimelineChange = (
    itemId: string,
    field: 'time' | 'title' | 'icon',
    value: string
  ) => {
    updateDraft((prev) => {
      const base =
        prev.timeline && prev.timeline.length > 0 ? prev.timeline : DEFAULT_WEDDING_TIMELINE;
      return {
        ...prev,
        timeline: base.map((item) =>
          item.id === itemId
            ? {
                ...item,
                [field]: field === 'icon' ? (value as TimelineIconType) : value,
              }
            : item
        ),
      };
    });
  };

  const handleAddTimelineItem = () => {
    updateDraft((prev) => {
      const base =
        prev.timeline && prev.timeline.length > 0 ? prev.timeline : DEFAULT_WEDDING_TIMELINE;
      return {
        ...prev,
        timeline: [
          ...base,
          {
            id: `tl-${Date.now()}`,
            time: '19:00',
            title: 'Hoạt động tiếp theo',
            icon: 'heart',
          },
        ],
      };
    });
  };

  const handleRemoveTimelineItem = (itemId: string) => {
    updateDraft((prev) => {
      const base =
        prev.timeline && prev.timeline.length > 0 ? prev.timeline : DEFAULT_WEDDING_TIMELINE;
      return {
        ...prev,
        timeline: base.filter((item) => item.id !== itemId),
      };
    });
  };

  const handleToggleStudioMusic = () => {
    if (previewingTrackId) {
      studioMusicMutedRef.current = true;
      musicPlayer.stop();
      setPreviewingTrackId(null);
    } else {
      studioMusicMutedRef.current = false;
      musicPlayer.start(studioTrackId, studioCustomAudioUrl, studioYoutubeVideoId, {
        startSeconds: studioClipStart,
        endSeconds: studioClipEnd,
      });
      setPreviewingTrackId(studioTrackId);
    }
  };

  const currentRsvps = getRsvpsBySlug(draft.slug);
  const currentWishes = getWishesBySlug(draft.slug);
  const attendingRsvps = currentRsvps.filter((r) => r.status === 'attending');
  const totalGuestsCount = attendingRsvps.reduce((sum, r) => sum + r.guestCount, 0);

  const handleExportExcel = () => {
    if (!isVip) {
      openVipPrompt('Xuất danh sách khách mời ra file Excel (.xlsx)');
      return;
    }

    const eventTitle = isDraftBirthday
      ? `Sinh nhật ${draft.groom.shortName || draft.groom.fullName || 'Thiệp 2T'}`
      : `${draft.groom.shortName || draft.groom.fullName} & ${draft.bride.shortName || draft.bride.fullName}`;

    exportGuestListToExcel({
      slug: draft.slug,
      eventTitle,
      isBirthday: isDraftBirthday,
      rsvps: currentRsvps,
      wishes: currentWishes,
    });
  };

  const effectivePreviewVip =
    previewTierOverride !== null ? previewTierOverride === 'vip' : isVip;

  const previewCard = {
    ...draft,
    isVip: effectivePreviewVip,
    hideBranding: effectivePreviewVip ? Boolean(draft.hideBranding || previewTierOverride === 'vip') : false,
    gallery: effectivePreviewVip ? draft.gallery : draft.gallery.slice(0, FREE_GALLERY_LIMIT),
  };

  const selectedTemplateObj = FULL_TEMPLATE_CATALOG.find((t) => t.name === draft.templateName);
  const vipPublishReason = !isVip
    ? getCardVipRestriction(draft, { ignoreHideBranding: true })
    : null;
  const usingVipTemplateOnFree = !isVip && (Boolean(selectedTemplateObj?.isVip) || Boolean(vipPublishReason));

  const draftCustomDesignRef = useRef<CustomDesignConfig>(draft.customDesign || {});
  draftCustomDesignRef.current = draft.customDesign || {};

  const updateCustomDesign = (
    updater: (prev: CustomDesignConfig) => CustomDesignConfig,
    options?: { skipHistory?: boolean }
  ) => {
    const currentDesign = draftCustomDesignRef.current;
    const nextDesign = updater(currentDesign);
    draftCustomDesignRef.current = nextDesign;
    if (!options?.skipHistory) {
      const now = Date.now();
      // Coalesce rapid drag/slider updates within 350ms into a single Undo step
      if (now - lastHistoryPushAtRef.current > 350) {
        undoStackRef.current = [...undoStackRef.current.slice(-29), currentDesign];
        setUndoCount(undoStackRef.current.length);
      }
      lastHistoryPushAtRef.current = now;
      if (redoStackRef.current.length > 0) {
        redoStackRef.current = [];
        setRedoCount(0);
      }
    }
    updateDraft((prev) => ({
      ...prev,
      customDesign: nextDesign,
    }));
  };

  const handleUndoDesign = () => {
    if (undoStackRef.current.length === 0) return;
    const prevSnapshot = undoStackRef.current[undoStackRef.current.length - 1];
    const currentDesign = draftCustomDesignRef.current;
    undoStackRef.current = undoStackRef.current.slice(0, -1);
    setUndoCount(undoStackRef.current.length);
    redoStackRef.current = [...redoStackRef.current.slice(-29), currentDesign];
    setRedoCount(redoStackRef.current.length);
    draftCustomDesignRef.current = prevSnapshot;
    updateDraft((prev) => ({
      ...prev,
      customDesign: prevSnapshot,
    }));
    showDragToast('Đã hoàn tác thao tác kéo thả');
  };

  const handleRedoDesign = () => {
    if (redoStackRef.current.length === 0) return;
    const nextSnapshot = redoStackRef.current[redoStackRef.current.length - 1];
    const currentDesign = draftCustomDesignRef.current;
    redoStackRef.current = redoStackRef.current.slice(0, -1);
    setRedoCount(redoStackRef.current.length);
    undoStackRef.current = [...undoStackRef.current.slice(-29), currentDesign];
    setUndoCount(undoStackRef.current.length);
    draftCustomDesignRef.current = nextSnapshot;
    updateDraft((prev) => ({
      ...prev,
      customDesign: nextSnapshot,
    }));
    showDragToast('Đã làm lại thao tác');
  };

  const handleDuplicateCanvasElement = (id: string) => {
    const src = (draft.customDesign?.canvasElements || []).find((el) => el.id === id);
    if (!src) return;
    const newId = `diy-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const cloned: CanvasElement = {
      ...src,
      id: newId,
      x: Math.min(92, Math.round((src.x + 5) * 10) / 10),
      y: Math.min(92, Math.round((src.y + 5) * 10) / 10),
      locked: false,
    };
    updateCustomDesign((prev) => ({
      ...prev,
      canvasElements: [...(prev.canvasElements || []), cloned],
    }));
    setSelectedCanvasId(newId);
    showDragToast('Đã nhân bản phần tử');
  };

  const scrollMobilePreviewToSection = (sectionKey: 'hero' | CardSectionKey) => {
    const scroller = mobileCardScrollRef.current;
    if (!scroller) return;
    if (sectionKey === 'hero') {
      scroller.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = scroller.querySelector(
      `[data-card-section="${sectionKey}"]`
    ) as HTMLElement | null;
    if (!target) return;
    const scrollerRect = scroller.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const nextTop = Math.max(0, scroller.scrollTop + (targetRect.top - scrollerRect.top) - 8);
    scroller.scrollTo({ top: nextTop, behavior: 'smooth' });
  };

  const scrollActivePreviewToSection = (sectionKey: 'hero' | CardSectionKey) => {
    const scroller = !isDesktopViewport
      ? mobileCardScrollRef.current
      : previewDevice === 'mobile'
        ? desktopPhoneScrollRef.current
        : desktopBrowserScrollRef.current;
    if (!scroller) return;
    if (sectionKey === 'hero') {
      scroller.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = scroller.querySelector(
      `[data-card-section="${sectionKey}"]`
    ) as HTMLElement | null;
    if (!target) return;
    const scrollerRect = scroller.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const nextTop = Math.max(0, scroller.scrollTop + (targetRect.top - scrollerRect.top) - 16);
    scroller.scrollTo({ top: nextTop, behavior: 'smooth' });
  };

  const getVisibleCardCenterY = (): number => {
    const container =
      !isDesktopViewport
        ? mobileCardScrollRef.current
        : previewDevice === 'mobile'
          ? desktopPhoneScrollRef.current
          : desktopBrowserScrollRef.current;
    if (container && container.scrollHeight > 0) {
      const centerPx = container.scrollTop + container.clientHeight * 0.42;
      const pct = Math.round((centerPx / container.scrollHeight) * 1000) / 10;
      return Math.max(4, Math.min(94, pct));
    }
    return 14;
  };

  const handleQuickAddCanvasElement = (payload: Omit<CanvasElement, 'id' | 'x' | 'y'>) => {
    setPreviewEnvelopeOpen(true);
    setBlockEditEnabled(true);
    const id = `diy-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const baseY = getVisibleCardCenterY();
    const nextEl: CanvasElement = {
      ...payload,
      scope: 'card',
      id,
      x: 50,
      y: Math.max(4, Math.min(95, Math.round((baseY + (Math.random() * 3 - 1.5)) * 10) / 10)),
    };
    updateCustomDesign((prev) => ({
      ...prev,
      canvasElements: [...(prev.canvasElements || []), nextEl],
    }));
    setSelectedBlockId(null);
    setSelectedCanvasId(id);
    setQuickAddSheetOpen(false);
    setMobileDrawerOpen(false);
    showDragToast('Đã dán lên thiệp — Vuốt bình thường • Chạm để chọn rồi kéo di chuyển!');
  };

  // Pro Studio Keyboard Shortcuts (Undo/Redo, Arrow Nudge, Duplicate, Delete)
  // Registered ONCE on mount via ref so the global listener never churns on every render.
  const studioKeyDownRef = useRef<(e: KeyboardEvent) => void>(() => {});
  studioKeyDownRef.current = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isTyping) return;

      const isMod = e.ctrlKey || e.metaKey;
      if (isMod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedoDesign();
        } else {
          handleUndoDesign();
        }
        return;
      }
      if (isMod && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedoDesign();
        return;
      }

      // Studio keyboard shortcuts for any selected card text / sub-element
      if (selectedSubElement) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setSelectedSubElement(null);
          setEditingSlotId(null);
          return;
        }
        if (e.key === 'Enter' && selectedSubElement.editableText) {
          e.preventDefault();
          setEditingSlotId(selectedSubElement.slotId);
          return;
        }
        if (e.key === 'Delete' || e.key === 'Backspace') {
          e.preventDefault();
          subElementControls.onUpdate(selectedSubElement.slotId, { hidden: true });
          setSelectedSubElement(null);
          setEditingSlotId(null);
          showDragToast('Đã ẩn chữ này — Bấm "Hiện lại chữ/ô đã ẩn" bất cứ lúc nào!');
          return;
        }
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
          e.preventDefault();
          const step = e.shiftKey ? 10 : 1;
          const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
          const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
          const cur = subElementOverrides[selectedSubElement.slotId] || {};
          subElementControls.onUpdate(selectedSubElement.slotId, {
            offsetX: Math.max(-220, Math.min(220, (cur.offsetX || 0) + dx)),
            offsetY: Math.max(-220, Math.min(220, (cur.offsetY || 0) + dy)),
          });
          return;
        }
      }

      if (!selectedCanvasId) return;
      const selected = (draft.customDesign?.canvasElements || []).find(
        (el) => el.id === selectedCanvasId
      );
      if (!selected) return;

      if (isMod && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        handleDuplicateCanvasElement(selected.id);
        return;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && !selected.locked) {
        e.preventDefault();
        updateCustomDesign((prev) => ({
          ...prev,
          canvasElements: (prev.canvasElements || []).filter((el) => el.id !== selected.id),
        }));
        setSelectedCanvasId(null);
        return;
      }
      if (
        !selected.locked &&
        ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)
      ) {
        e.preventDefault();
        const step = e.shiftKey ? 4 : 1;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        updateCustomDesign((prev) => ({
          ...prev,
          canvasElements: (prev.canvasElements || []).map((el) =>
            el.id === selected.id
              ? {
                  ...el,
                  x: Math.max(4, Math.min(96, Math.round((el.x + dx) * 10) / 10)),
                  y: Math.max(4, Math.min(96, Math.round((el.y + dy) * 10) / 10)),
                }
              : el
          ),
        }));
      }
  };

  useEffect(() => {
    const listener = (e: KeyboardEvent) => studioKeyDownRef.current(e);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  const handleUploadCanvasStickerImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    void handleFileUpload(e, (url) => {
      const id = `diy-img-${Date.now()}`;
      const newEl: CanvasElement = {
        id,
        kind: 'image',
        scope: 'card',
        content: url,
        x: 50,
        y: getVisibleCardCenterY(),
        scale: 1,
        rotation: 0,
      };
      updateCustomDesign((prev) => ({
        ...prev,
        canvasElements: [...(prev.canvasElements || []), newEl],
      }));
      setPreviewEnvelopeOpen(true);
      setBlockEditEnabled(true);
      setSelectedCanvasId(id);
      setQuickAddSheetOpen(false);
      setMobileDrawerOpen(false);
      showDragToast('Đã dán ảnh sticker — Vuốt bình thường • Chạm để chọn rồi kéo di chuyển!');
    });
  };

  const handleSelectImageAsset = (asset: DirectImageAsset) => {
    setSelectedDirectImage(asset);
    if (asset.startsWith('gallery:')) {
      setEditingGalleryImageIndex(Number(asset.slice('gallery:'.length)));
    }
    setSelectedSubElement(null);
    setSelectedCanvasId(null);
    setSelectedBlockId(null);
    setPreviewEnvelopeOpen(true);
  };

  const canvasOverlay: HeroCanvasOverlayProps = {
    interactive: previewEnvelopeOpen,
    instantTouchDrag: true,
    selectedId: selectedCanvasId,
    onSelect: (id) => {
      setSelectedCanvasId(id);
      if (!id) {
        setInlineStyleEditorOpen(false);
      } else {
        setSelectedBlockId(null);
        setSelectedSubElement(null);
        setOpenSection('diy');
      }
    },
    onLongPressActivate: (id) => {
      setPreviewEnvelopeOpen(true);
      setBlockEditEnabled(true);
      setSelectedBlockId(null);
      setSelectedCanvasId(id);
      setOpenSection('diy');
      showDragToast('Đã bật chế độ Kéo thả — Kéo trực tiếp hoặc dùng thanh công cụ bên dưới!');
    },
    onMoveElement: (id, x, y) => {
      updateCustomDesign((prev) => ({
        ...prev,
        canvasElements: (prev.canvasElements || []).map((el) =>
          el.id === id ? { ...el, x, y } : el
        ),
      }));
    },
    onResizeElement: (id, scale) => {
      updateCustomDesign((prev) => ({
        ...prev,
        canvasElements: (prev.canvasElements || []).map((el) =>
          el.id === id ? { ...el, scale } : el
        ),
      }));
    },
    onUpdateElement: (id, patch) => {
      updateCustomDesign((prev) => ({
        ...prev,
        canvasElements: (prev.canvasElements || []).map((el) =>
          el.id === id ? { ...el, ...patch } : el
        ),
      }));
    },
    onDuplicateElement: handleDuplicateCanvasElement,
    onDropNewElement: (payload, x, y) => {
      const id = `diy-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const nextEl: CanvasElement = { ...payload, id, x, y };
      updateCustomDesign((prev) => ({
        ...prev,
        canvasElements: [...(prev.canvasElements || []), nextEl],
      }));
      setSelectedCanvasId(id);
      setOpenSection('diy');
    },
    onDeleteElement: (id) => {
      updateCustomDesign((prev) => ({
        ...prev,
        canvasElements: (prev.canvasElements || []).filter((el) => el.id !== id),
      }));
      if (selectedCanvasId === id) setSelectedCanvasId(null);
    },
  };

  const blockControls: InteractiveBlockControls = {
    enabled: blockEditEnabled && previewEnvelopeOpen,
    canLongPressActivate: previewEnvelopeOpen,
    selectedBlockId,
    onSelectBlock: (blockId) => {
      setSelectedBlockId(blockId);
      if (blockId) {
        setSelectedCanvasId(null);
        setSelectedSubElement(null);
        setOpenSection('diy');
      }
    },
    onLongPressActivate: (blockId) => {
      setPreviewEnvelopeOpen(true);
      setBlockEditEnabled(true);
      setSelectedCanvasId(null);
      setSelectedBlockId(blockId);
      setOpenSection('diy');
      showDragToast('Đã tự động bật chế độ Kéo thả & Chỉnh sửa!');
    },
    onUpdateTransform: (blockId: 'hero' | CardSectionKey, next: BlockTransform) => {
      updateCustomDesign((prev) => {
        if (blockId === 'hero') {
          return { ...prev, heroTransform: next };
        }
        return {
          ...prev,
          sectionTransforms: {
            ...(prev.sectionTransforms || {}),
            [blockId]: next,
          },
        };
      });
    },
    onResetTransform: (blockId: 'hero' | CardSectionKey) => {
      updateCustomDesign((prev) => {
        if (blockId === 'hero') {
          return { ...prev, heroTransform: undefined };
        }
        const nextMap = { ...(prev.sectionTransforms || {}) };
        delete nextMap[blockId];
        return { ...prev, sectionTransforms: nextMap };
      });
    },
    onReorderSection: (sourceKey: CardSectionKey, targetKey: CardSectionKey) => {
      updateCustomDesign((prev) => {
        const current = [
          ...(prev.sectionOrder || []).filter((k) => DEFAULT_SECTION_ORDER.includes(k)),
          ...DEFAULT_SECTION_ORDER.filter((k) => !(prev.sectionOrder || []).includes(k)),
        ];
        const fromIdx = current.indexOf(sourceKey);
        const toIdx = current.indexOf(targetKey);
        if (fromIdx === -1 || toIdx === -1) return prev;
        const [moved] = current.splice(fromIdx, 1);
        current.splice(toIdx, 0, moved);
        return { ...prev, sectionOrder: current };
      });
    },
    onMoveSectionStep: (sectionKey: CardSectionKey, delta: -1 | 1) => {
      updateCustomDesign((prev) => {
        const current = [
          ...(prev.sectionOrder || []).filter((k) => DEFAULT_SECTION_ORDER.includes(k)),
          ...DEFAULT_SECTION_ORDER.filter((k) => !(prev.sectionOrder || []).includes(k)),
        ];
        const fromIdx = current.indexOf(sectionKey);
        const toIdx = fromIdx + delta;
        if (fromIdx === -1 || toIdx < 0 || toIdx >= current.length) return prev;
        const [moved] = current.splice(fromIdx, 1);
        current.splice(toIdx, 0, moved);
        return { ...prev, sectionOrder: current };
      });
    },
  };

  const canonicalSlotRoleRef = useRef<Map<string, CanonicalInlineSlotRole>>(new Map());

  const subElementOverrides = draft.customDesign?.subElementOverrides || {};
  const hiddenSubElementsCount = Object.values(subElementOverrides).filter((ov) => ov.hidden).length;
  const activeSubOverride = selectedSubElement
    ? subElementOverrides[selectedSubElement.slotId] || {}
    : null;

  const subElementControls: SubElementControls = {
    enabled: blockEditEnabled && previewEnvelopeOpen,
    selectedSlotId: selectedSubElement?.slotId || null,
    editingSlotId,
    overrides: subElementOverrides,
    onSelect: (meta) => {
      setSelectedSubElement(meta);
      if (meta) {
        const detectedRole = detectCanonicalInlineSlot(draft, meta.slotId, meta.defaultText);
        if (detectedRole) {
          canonicalSlotRoleRef.current.set(meta.slotId, detectedRole);
        } else {
          canonicalSlotRoleRef.current.delete(meta.slotId);
        }
      }
      if (!meta || meta.slotId !== editingSlotId) {
        setEditingSlotId(null);
      }
      if (meta) {
        setSelectedCanvasId(null);
        setSelectedBlockId(null);
        setQuickAddSheetOpen(false);
      }
    },
    onSetEditingSlotId: setEditingSlotId,
    onUpdate: (slotId, patch) => {
      if (patch.text !== undefined) {
        const cachedRole = canonicalSlotRoleRef.current.get(slotId) || null;
        const fallbackOrig =
          selectedSubElement?.slotId === slotId ? selectedSubElement.defaultText : undefined;
        updateDraft((prev) => {
          const role = cachedRole || detectCanonicalInlineSlot(prev, slotId, fallbackOrig);
          if (role && !cachedRole) {
            canonicalSlotRoleRef.current.set(slotId, role);
          }
          return applyCanonicalInlineTextSync(prev, slotId, patch, role);
        });
        return;
      }
      updateCustomDesign((prev) => ({
        ...prev,
        subElementOverrides: {
          ...(prev.subElementOverrides || {}),
          [slotId]: {
            ...(prev.subElementOverrides?.[slotId] || {}),
            ...patch,
          },
        },
      }));
    },
    onReset: (slotId) => {
      updateCustomDesign((prev) => {
        const next = { ...(prev.subElementOverrides || {}) };
        delete next[slotId];
        return { ...prev, subElementOverrides: next };
      });
    },
  };

  const handleRestoreAllHiddenSubElements = () => {
    updateCustomDesign((prev) => {
      const next: Record<string, (typeof subElementOverrides)[string]> = {};
      for (const [k, v] of Object.entries(prev.subElementOverrides || {})) {
        next[k] = { ...v, hidden: false };
      }
      return { ...prev, subElementOverrides: next };
    });
    showDragToast('Đã hiện lại toàn bộ các ô bé đã ẩn!');
  };

  const selectedCanvasElement =
    (draft.customDesign?.canvasElements || []).find((el) => el.id === selectedCanvasId) || null;
  const activeMobileBlockId =
    selectedBlockId === 'hero' ||
    (selectedBlockId && DEFAULT_SECTION_ORDER.includes(selectedBlockId as CardSectionKey))
      ? (selectedBlockId as 'hero' | CardSectionKey)
      : null;
  const activeMobileBlockTransform: BlockTransform =
    activeMobileBlockId === 'hero'
      ? draft.customDesign?.heroTransform || { scale: 1, offsetX: 0, offsetY: 0 }
      : activeMobileBlockId
        ? draft.customDesign?.sectionTransforms?.[activeMobileBlockId] || {
            scale: 1,
            offsetX: 0,
            offsetY: 0,
          }
        : { scale: 1, offsetX: 0, offsetY: 0 };

  const isDraftBirthday = isBirthdayCard(draft);

  const accordionItems: {
    id: AccordionSection;
    title: string;
    subtitle: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    {
      id: 'diy',
      title: '0. Tự Thiết Kế & Kéo Thả (DIY)',
      subtitle: 'Kéo thả sticker, chữ tự do, xếp lại khối & đổi màu/font',
      icon: Wand2,
    },
    {
      id: 'theme',
      title: '1. Mẫu thiệp & Giao diện',
      subtitle: `${FULL_TEMPLATE_CATALOG.length} mẫu thiệp cưới & sinh nhật độc bản`,
      icon: Palette,
    },
    {
      id: 'couple',
      title: isDraftBirthday ? '2. Thông tin Chủ tiệc Sinh nhật' : '2. Thông tin Cặp đôi & Gia đình',
      subtitle: isDraftBirthday
        ? 'Tên nhân vật chính, cột mốc tuổi & lời mời'
        : 'Cô dâu, Chú rể, Nhà Trai / Nhà Gái',
      icon: Heart,
    },
    {
      id: 'schedule',
      title: isDraftBirthday ? '3. Thời gian & Địa điểm Tiệc' : '3. Thời gian & Địa điểm',
      subtitle: isDraftBirthday
        ? 'Ngày tiệc, Dress code, Google Maps & Lịch trình'
        : 'Dương lịch, Âm lịch & Google Maps',
      icon: Calendar,
    },
    {
      id: 'media',
      title: isDraftBirthday ? '4. Album Ảnh Sinh nhật & Nhạc nền' : '4. Album Ảnh & Nhạc nền',
      subtitle: isVip
        ? 'Không giới hạn ảnh & mở khóa toàn bộ nhạc'
        : `Tối đa ${FREE_GALLERY_LIMIT} ảnh (Gói Cơ Bản)`,
      icon: ImageIcon,
    },
    {
      id: 'vietqr',
      title: isDraftBirthday ? '5. Hộp Quà Sinh Nhật (VietQR)' : '5. Thông tin Mừng cưới (VietQR)',
      subtitle: isDraftBirthday
        ? 'Tài khoản ngân hàng nhận quà sinh nhật'
        : 'Tài khoản ngân hàng Chú rể & Cô dâu',
      icon: Gift,
    },
    {
      id: 'guests',
      title: isDraftBirthday ? '6. Khách mời & Lời chúc Sinh nhật' : '6. Quản lý Khách mời & Lời chúc',
      subtitle: `${currentRsvps.length} RSVP • ${currentWishes.length} lời chúc`,
      icon: Users,
    },
    {
      id: 'vip',
      title: '7. Đặc Quyền VIP Độc Bản 👑',
      subtitle: isDraftBirthday
        ? 'Tên từng khách, Video kỷ niệm, Dress Code, PIN & Hiệu ứng'
        : 'Tên từng khách, Video Pre-Wedding, Dress Code, PIN & Hiệu ứng',
      icon: Crown,
    },
  ];

  const inputClass =
    'w-full min-w-0 rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] px-3 py-2 text-xs text-[#1F1F1F] outline-none transition focus:border-[#C5A059] focus:bg-white focus:ring-2 focus:ring-[#C5A059]/20';
  const labelClass = 'mb-1 block text-[11px] font-medium text-[#6B645C]';

  const quickStepLabels: Record<AccordionSection, string> = {
    diy: '0. DIY Kéo thả',
    theme: '1. Mẫu thiệp',
    couple: isDraftBirthday ? '2. Chủ tiệc 🎂' : '2. Cặp đôi',
    schedule: '3. Lịch trình',
    media: '4. Ảnh & Nhạc',
    vietqr: isDraftBirthday ? '5. Quà QR 🎁' : '5. VietQR',
    guests: '6. Khách mời',
    vip: '7. VIP 👑',
  };

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-white text-[#2C2420]">
      {/* TOP WORKSPACE BAR — Pure Bridal White */}
      <header className="glass-panel z-30 flex shrink-0 items-center justify-between gap-2 border-b border-[#EFE6DA] px-3 py-2.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <Link
            to="/"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E6DDD3] bg-white text-[#6B645C] transition hover:border-[#C5A059] hover:text-[#1F1F1F] sm:h-9 sm:w-9"
            title="Về trang chủ"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="hidden sm:block">
            <BrandLogo compact />
          </div>
          <div className="hidden h-5 w-px bg-[#E6DDD3] sm:block" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate font-serif text-sm font-semibold text-[#1F1F1F] sm:text-base">
                {isDraftBirthday
                  ? `Sinh nhật ${draft.groom.shortName}`
                  : `${draft.groom.shortName} & ${draft.bride.shortName}`}
              </span>
              <span className="hidden shrink-0 rounded-full border border-[#C5A059]/30 bg-[#FAF3E6] px-2.5 py-0.5 text-[10px] font-semibold text-[#8F6E2C] md:inline-block">
                {THEME_TOKENS[draft.themeId].shortLabel}
              </span>
            </div>
            <div className="hidden items-center gap-2 text-[11px] text-[#6B645C] sm:flex">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span>Đã lưu nháp tự động</span>
              </span>
              {(() => {
                const hasNames = Boolean(
                  draft.groom.fullName.trim() && (isDraftBirthday || draft.bride.fullName.trim())
                );
                const hasSchedule = Boolean(
                  draft.weddingDateDisplay.trim() && draft.events[0]?.venueName?.trim()
                );
                const hasPhotos = Boolean(draft.heroPhotoUrl && draft.gallery.length > 0);
                const hasGiftOrMusic = Boolean(
                  draft.bankGroom.accountNumber.trim() ||
                    draft.bankGroom.customQrImageUrl ||
                    draft.music.enabled
                );
                const readyCount = [hasNames, hasSchedule, hasPhotos, hasGiftOrMusic].filter(
                  Boolean
                ).length;
                const nextStep: AccordionSection = !hasNames
                  ? 'couple'
                  : !hasSchedule
                    ? 'schedule'
                    : !hasPhotos
                      ? 'media'
                      : 'vietqr';
                return (
                  <button
                    type="button"
                    onClick={() => {
                      setOpenSection(nextStep);
                      setMobileDrawerOpen(true);
                    }}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold transition ${
                      readyCount === 4
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'bg-[#FAF3E6] text-[#8F6E2C] hover:bg-[#F3E5CA]'
                    }`}
                    title={
                      readyCount === 4
                        ? 'Thiệp đã đầy đủ thông tin, sẵn sàng xuất bản!'
                        : 'Bấm để điền nốt mục còn thiếu'
                    }
                  >
                    <Check className="h-3 w-3" />
                    <span>
                      {readyCount === 4 ? 'Sẵn sàng xuất bản' : `Hoàn thiện ${readyCount}/4`}
                    </span>
                  </button>
                );
              })()}
            </div>
          </div>
        </div>

        {/* Center Device & Tier Compare Toggle (Desktop only) */}
        <div className="hidden shrink-0 items-center gap-1.5 lg:flex xl:gap-2">
          <div className="flex shrink-0 items-center gap-1 rounded-full border border-[#EFE6DA] bg-[#FDFBF8] p-1">
            <button
              type="button"
              onClick={() => setPreviewDevice('mobile')}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium transition xl:px-3 ${
                previewDevice === 'mobile'
                  ? 'bg-[#C5A059] text-white shadow-sm'
                  : 'text-[#756A61] hover:text-[#2C2420]'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5 shrink-0" />
              <span>Điện thoại</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewDevice('desktop')}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium transition xl:px-3 ${
                previewDevice === 'desktop'
                  ? 'bg-[#C5A059] text-white shadow-sm'
                  : 'text-[#756A61] hover:text-[#2C2420]'
              }`}
            >
              <Monitor className="h-3.5 w-3.5 shrink-0" />
              <span>Máy tính</span>
            </button>
          </div>

          {/* Instant Free vs VIP Preview Switch */}
          <div
            className="flex shrink-0 items-center gap-1 rounded-full border border-[#E6D3B0] bg-[#FFFDF8] p-1"
            title="So sánh trực tiếp giao diện Thiệp Free và Thiệp VIP"
          >
            <button
              type="button"
              onClick={() => setPreviewTierOverride('free')}
              className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition xl:px-3 ${
                !effectivePreviewVip
                  ? 'bg-white text-[#2C2420] shadow-sm'
                  : 'text-[#756A61] hover:text-[#2C2420]'
              }`}
            >
              Thiệp Free
            </button>
            <button
              type="button"
              onClick={() => setPreviewTierOverride('vip')}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition xl:px-3 ${
                effectivePreviewVip
                  ? 'bg-gradient-to-r from-[#C5A059] to-[#B0873B] text-white shadow-sm'
                  : 'text-[#9A7432] hover:text-[#2C2420]'
              }`}
            >
              <Crown className="h-3 w-3 shrink-0" />
              <span>Thiệp VIP</span>
            </button>
          </div>
        </div>

        {/* Right Actions + VIP Status */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {isAuthenticated && user ? (
            <Link
              to="/dashboard"
              className="hidden items-center gap-1.5 rounded-full border border-[#E6DDD3] bg-[#FAF8F5] px-2.5 py-1.5 text-[11px] font-semibold text-[#1F1F1F] transition hover:border-[#C5A059] md:inline-flex"
              title="Quản lý thiệp & tài khoản"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1F1F1F] text-[10px] font-bold text-[#E8CFA0]">
                {user.fullName.charAt(0).toUpperCase()}
              </span>
              <span className="max-w-[90px] truncate">{user.fullName}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                  isVip ? 'bg-[#1F1F1F] text-[#E8CFA0]' : 'bg-[#EFEAE4] text-[#6B645C]'
                }`}
              >
                {isVip ? 'VIP' : 'Thường'}
              </span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="hidden cursor-pointer items-center gap-1.5 rounded-full border border-[#E6DDD3] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#1F1F1F] transition hover:border-[#C5A059] md:inline-flex"
            >
              <span>Đăng nhập</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => openVipPrompt()}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-xs ${
              isVip
                ? 'border border-[#C5A059] bg-[#1F1F1F] text-[#E8CFA0] shadow-sm'
                : 'border border-[#C5A059]/60 bg-[#F3ECE7] text-[#8F6E2C] hover:bg-[#C5A059] hover:text-white'
            }`}
          >
            <Crown className="h-3.5 w-3.5 shrink-0" />
            <span className="sm:hidden">VIP</span>
            <span className="hidden sm:inline">{isVip ? 'Gói VIP' : 'Nâng cấp VIP'}</span>
          </button>

          <button
            type="button"
            onClick={() => setStudioTourOpen(true)}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#E6DDD3] bg-white text-[#6B645C] transition hover:border-[#C5A059] hover:text-[#1F1F1F] sm:h-9 sm:w-auto sm:gap-1.5 sm:px-3"
            title="Xem hướng dẫn sử dụng Studio chỉnh sửa"
            aria-label="Hướng dẫn sử dụng Studio"
          >
            <HelpCircle className="h-3.5 w-3.5 shrink-0 text-[#C5A059]" />
            <span className="hidden text-[11px] font-semibold xl:inline">Hướng dẫn</span>
          </button>

          <button
            type="button"
            onClick={handleToggleStudioMusic}
            className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition sm:h-9 sm:w-auto sm:gap-1.5 sm:px-3 ${
              previewingTrackId
                ? 'border-[#C5A059] bg-[#FFFBF2] text-[#8F6E2C]'
                : 'border-[#E6DDD3] bg-white text-[#6B645C] hover:border-[#C5A059] hover:text-[#1F1F1F]'
            }`}
            title={previewingTrackId ? 'Tắt nhạc nền Studio' : 'Bật nhạc nền Studio'}
          >
            <Music className={`h-3.5 w-3.5 shrink-0 ${previewingTrackId ? 'animate-pulse text-[#C5A059]' : ''}`} />
            <span className="hidden text-[11px] font-semibold xl:inline">
              {previewingTrackId ? 'Đang phát' : 'Bật nhạc'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setPrintModalOpen(true)}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#DFC79A] bg-[#FFFBF2] text-[#8A6522] transition hover:border-[#C5A059] hover:bg-[#FAF0DC] sm:h-9 sm:w-auto sm:gap-1.5 sm:px-3"
            title="Tạo mẫu in thiệp giấy chuẩn xưởng in (PDF / 300 DPI)"
            aria-label="Tạo mẫu in thiệp giấy"
          >
            <Printer className="h-3.5 w-3.5 shrink-0 text-[#B48836]" />
            <span className="hidden text-[11px] font-semibold xl:inline">In thiệp giấy</span>
          </button>

          <button
            type="button"
            data-tour="envelope-preview-btn"
            onClick={() => setPreviewEnvelopeOpen((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E6DDD3] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#1F1F1F] transition hover:border-[#C5A059] sm:px-3.5 sm:py-2 sm:text-xs"
            title="Xem thử hiệu ứng phong bì mở thiệp"
          >
            <Eye className="h-3.5 w-3.5 text-[#C5A059]" />
            <span className="hidden xl:inline">
              {previewEnvelopeOpen ? 'Xem phong bì' : 'Ẩn phong bì'}
            </span>
          </button>

          <button
            type="button"
            data-tour="publish-btn"
            onClick={() => handlePublish()}
            disabled={isPublishing}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold shadow-sm transition disabled:cursor-not-allowed disabled:opacity-70 sm:px-5 sm:text-sm ${
              vipPublishReason
                ? 'border border-[#C5A059] bg-[#FFFBF2] text-[#9A7432] hover:bg-[#FAF0DC]'
                : 'btn-bridal-gold'
            }`}
          >
            {isPublishing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : vipPublishReason ? (
              <Crown className="h-3.5 w-3.5 text-[#C5A059]" />
            ) : (
              <Share2 className="h-3.5 w-3.5" />
            )}
            <span>
              {isPublishing
                ? 'Đang xuất bản...'
                : vipPublishReason
                  ? 'Xuất bản (VIP)'
                  : 'Xuất bản'}
            </span>
          </button>
        </div>
      </header>

      {storageWarning && (
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-800">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{storageWarning}</span>
          </div>
          <button
            type="button"
            onClick={clearStorageWarning}
            className="cursor-pointer rounded-full p-1 hover:bg-amber-100"
            aria-label="Đóng cảnh báo dung lượng"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {publishError && !publishModalOpen && (
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{publishError}</span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              disabled={isPublishing}
              onClick={() => void handlePublish()}
              className="cursor-pointer rounded-full bg-rose-600 px-3 py-1 text-[11px] font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
            >
              {isPublishing ? 'Đang thử...' : 'Thử lại'}
            </button>
            <button
              type="button"
              onClick={() => setPublishError(null)}
              className="cursor-pointer rounded-full p-1 hover:bg-rose-100"
              aria-label="Đóng thông báo lỗi"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* MAIN SPLIT-SCREEN WORKSPACE (Desktop: Side-by-side | Mobile: Live Full-Screen Interactive Canvas + Slide-up Content Drawer!) */}
      <div className="relative grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[430px_1fr] xl:grid-cols-[470px_1fr]">
        {/* Mobile Backdrop Dim when Drawer is open (tap top half to return to full-screen card) */}
        {mobileDrawerOpen && (
          <button
            type="button"
            aria-label="Thu gọn bảng chỉnh nội dung"
            onClick={() => setMobileDrawerOpen(false)}
            className="fixed inset-x-0 top-0 z-40 h-[46dvh] bg-black/15 backdrop-blur-[1px] lg:hidden"
          />
        )}

        {/* LEFT PANEL (Desktop) / LIVE HALF-SCREEN BOTTOM SHEET DRAWER (Mobile) */}
        <aside
          data-tour="editor-sidebar"
          className={`${
            mobileDrawerOpen
              ? `fixed inset-x-0 bottom-0 z-50 flex flex-col rounded-t-[26px] border-t-2 border-[#C5A059]/60 bg-white shadow-[0_-18px_50px_rgba(0,0,0,0.22)] transition-all duration-200 ${
                  mobileDrawerTall ? 'h-[84dvh]' : 'h-[54dvh]'
                }`
              : 'hidden'
          } overflow-hidden lg:static lg:inset-auto lg:z-auto lg:flex lg:h-full lg:flex-col lg:rounded-none lg:border-r lg:border-t-0 lg:border-[#E6DDD3] lg:bg-white lg:shadow-none`}
        >
          {/* Mobile Sheet Drag Handle & Quick Controls (< lg) */}
          <div className="flex shrink-0 items-center justify-between border-b border-[#F3ECE7] bg-[#FDFBF8] px-4 py-2 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileDrawerTall((v) => !v)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[#8F6E2C]"
            >
              <span className="inline-block h-1.5 w-8 rounded-full bg-[#D8BE84]" />
              <span>{mobileDrawerTall ? 'Chia đôi màn hình' : 'Mở rộng bảng'}</span>
            </button>

            <div className="flex items-center gap-1.5">
              <div className="flex items-center rounded-full border border-[#C5A059]/45 bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setPreviewTierOverride('free')}
                  className={`cursor-pointer rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    !effectivePreviewVip ? 'bg-[#FAF8F5] text-[#1F1F1F]' : 'text-[#6B645C]'
                  }`}
                >
                  Free
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTierOverride('vip')}
                  className={`cursor-pointer rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    effectivePreviewVip ? 'bg-[#1F1F1F] text-[#E8CFA0]' : 'text-[#8F6E2C]'
                  }`}
                >
                  VIP
                </button>
              </div>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#1F1F1F] px-3 py-1 text-[11px] font-semibold text-[#F5DFA9]"
              >
                <Check className="h-3 w-3" /> Xem thiệp
              </button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-3.5 pb-6 pt-2.5 sm:px-5">
          {/* Sticky Quick-Jump Step Pills */}
          <div className="no-scrollbar sticky top-0 z-20 -mx-1 mb-3 flex items-center gap-1.5 overflow-x-auto border-b border-[#F3ECE7] bg-white/95 px-1 pb-2.5 pt-1 backdrop-blur-md">
            {accordionItems.map((sec) => {
              const Icon = sec.icon;
              const isActive = openSection === sec.id;
              return (
                <button
                  key={`pill-${sec.id}`}
                  type="button"
                  onClick={() => setOpenSection(sec.id)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                    isActive
                      ? 'border-[#C5A059] bg-[#1F1F1F] text-[#F5DFA9] shadow-xs'
                      : 'border-[#E6DDD3] bg-[#FAF8F5] text-[#6B645C] hover:border-[#C5A059]/60 hover:text-[#1F1F1F]'
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  <span>{quickStepLabels[sec.id]}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-3 pb-10">
            {accordionItems.map((sec) => {
              const isOpen = openSection === sec.id;
              const Icon = sec.icon;
              return (
                <div
                  key={sec.id}
                  className={`overflow-hidden rounded-2xl border transition ${
                    isOpen
                      ? 'border-[#C5A059]/75 bg-white shadow-[0_10px_28px_-14px_rgba(197,160,89,0.35)] ring-1 ring-[#C5A059]/15'
                      : 'border-[#E6DDD3] bg-[#FAF8F5]/70 hover:border-[#D7C9B8]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleSection(sec.id)}
                    className="flex w-full cursor-pointer items-center justify-between px-3.5 py-3 text-left sm:px-4 sm:py-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          isOpen ? 'bg-[#C5A059] text-white' : 'bg-[#F3ECE7] text-[#8F6E2C]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-xs font-semibold text-[#1F1F1F] sm:text-sm">
                          {sec.title}
                        </h3>
                        <p className="truncate text-[11px] text-[#6B645C]">{sec.subtitle}</p>
                      </div>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#6B645C] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="border-t border-[#F3ECE7] px-3.5 pb-5 pt-4 sm:px-4">
                      {/* SECTION 0: DIY DRAG & DROP CUSTOM DESIGNER */}
                      {sec.id === 'diy' && (
                        <DiyDesignerPanel
                          customDesign={draft.customDesign}
                          selectedCanvasId={selectedCanvasId}
                          onSelectCanvasId={setSelectedCanvasId}
                          selectedBlockId={selectedBlockId}
                          onSelectBlockId={setSelectedBlockId}
                          blockEditEnabled={blockEditEnabled}
                          onToggleBlockEdit={() => {
                            const nextVal = !blockEditEnabled;
                            setBlockEditEnabled(nextVal);
                            if (nextVal && window.innerWidth < 1024) {
                              setPreviewEnvelopeOpen(true);
                              setMobileDrawerOpen(false);
                              showDragToast('Vuốt bình thường • Chạm để chọn/sửa • Kéo nút vàng ✥ Kéo để di chuyển!');
                            }
                          }}
                          onChangeCustomDesign={updateCustomDesign}
                          onUploadImageSticker={handleUploadCanvasStickerImage}
                          onEnsurePreviewVisible={() => setPreviewEnvelopeOpen(true)}
                          onReplayOpeningAnimation={handleReplayOpeningAnimation}
                          onPreviewEnvelope3D={() => {
                            setPreviewEnvelopeOpen(false);
                            setSelectedSubElement(null);
                            setEditingSlotId(null);
                            if (window.innerWidth < 1024) {
                              setMobileDrawerOpen(false);
                            }
                          }}
                        />
                      )}

                      {/* SECTION 1: THEME, TEMPLATE PICKER, BRANDING REMOVAL & SLUG */}
                      {sec.id === 'theme' && (
                        <div className="space-y-5">
                          {/* Hide Branding VIP Toggle */}
                          <div className="rounded-xl border border-[#C5A059]/35 bg-[#FAF8F5] p-3">
                            <div className="flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-semibold text-[#1F1F1F]">
                                    Xóa logo "Thiệp 2T" ở chân thiệp
                                  </span>
                                  <span className="inline-flex items-center gap-0.5 rounded-full bg-[#C5A059] px-1.5 py-0.5 text-[9px] font-bold text-white">
                                    <Crown className="h-2.5 w-2.5" /> VIP
                                  </span>
                                </div>
                                <p className="mt-0.5 text-[10px] text-[#6B645C]">
                                  {isVip
                                    ? 'Bật để thiệp hiển thị thuần tên cặp đôi, không chữ ký nền tảng'
                                    : 'Nâng cấp VIP (99k) để gỡ bỏ chữ ký thương hiệu'}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  if (!isVip) {
                                    openVipPrompt('Xóa logo thương hiệu "Thiệp 2T"');
                                    return;
                                  }
                                  updateDraft({ hideBranding: !draft.hideBranding });
                                }}
                                className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition ${
                                  isVip && draft.hideBranding ? 'bg-[#C5A059]' : 'bg-[#D1C9C0]'
                                }`}
                                aria-label="Bật tắt xóa logo"
                              >
                                <span
                                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
                                    isVip && draft.hideBranding ? 'left-5.5' : 'left-0.5'
                                  }`}
                                />
                              </button>
                            </div>
                          </div>

                          {/* Chọn nhanh từ toàn bộ mẫu thiệp */}
                          <div>
                            <div className="mb-1.5 flex items-center justify-between">
                              <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#6B645C]">
                                <LayoutTemplate className="h-3.5 w-3.5 text-[#C5A059]" />
                                <span>Áp dụng nhanh mẫu thiệp ({FULL_TEMPLATE_CATALOG.length} mẫu)</span>
                              </label>
                            </div>
                            <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1">
                              {(
                                [
                                  { id: 'all', label: 'Tất cả' },
                                  { id: 'birthday', label: 'Sinh Nhật 🎂' },
                                  { id: 'genz-anime', label: 'Chibi • Anime • Gen Z' },
                                  { id: 'modern', label: 'Hiện đại' },
                                  { id: 'traditional', label: 'Truyền thống' },
                                  { id: 'floral', label: 'Sân vườn' },
                                  { id: 'luxury-dark', label: 'Dạ tiệc' },
                                  { id: 'destination', label: 'Biển' },
                                ] as { id: TemplateCategory; label: string }[]
                              )
                                .filter(
                                  (cat) =>
                                    cat.id === 'all' ||
                                    FULL_TEMPLATE_CATALOG.some((t) => t.category === cat.id)
                                )
                                .map((cat) => (
                                <button
                                  key={cat.id}
                                  type="button"
                                  onClick={() => setTemplateFilter(cat.id)}
                                  className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                                    templateFilter === cat.id
                                      ? 'bg-[#1F1F1F] text-white'
                                      : 'border border-[#E6DDD3] bg-[#FAF8F5] text-[#6B645C] hover:border-[#C5A059]'
                                  }`}
                                >
                                  {cat.label}
                                </button>
                              ))}
                            </div>
                            <div className="grid max-h-80 grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3">
                              {(templateFilter === 'all'
                                ? FULL_TEMPLATE_CATALOG
                                : FULL_TEMPLATE_CATALOG.filter((t) => t.category === templateFilter)
                              ).map((tpl) => {
                                const isCurrent = draft.templateName === tpl.name;
                                return (
                                  <button
                                    key={tpl.id}
                                    type="button"
                                    onClick={() => handleApplyTemplate(tpl)}
                                    className={`group relative flex flex-col cursor-pointer overflow-hidden rounded-xl border bg-white text-left transition ${
                                      isCurrent
                                        ? 'border-[#C5A059] ring-2 ring-[#C5A059]/30'
                                        : 'border-[#E6DDD3] hover:border-[#C5A059]'
                                    }`}
                                  >
                                    <div className="relative w-full overflow-hidden">
                                      <TemplateCoverPreview template={tpl} compact />
                                      {tpl.isVip && (
                                        <span className="absolute right-1.5 top-1.5 z-20 inline-flex items-center gap-0.5 rounded-full bg-[#C5A059] px-1.5 py-0.5 text-[8px] font-bold text-white shadow">
                                          <Crown className="h-2 w-2" /> {isVip ? 'Mở' : 'VIP'}
                                        </span>
                                      )}
                                    </div>
                                    <div className="border-t border-[#F3ECE7] bg-white px-2 py-1.5">
                                      <p className="truncate text-[10px] font-semibold text-[#1F1F1F]">
                                        {tpl.name}
                                      </p>
                                      <p className="truncate text-[9px] text-[#6B645C]">
                                        {tpl.tags.join(' • ')}
                                      </p>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>

                            {usingVipTemplateOnFree && (
                              <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-[#C5A059]/50 bg-[#FFFBF2] px-3 py-2 text-[11px]">
                                <span className="text-[#5E5243]">
                                  Bạn đang thiết kế thử mẫu <strong className="text-[#1F1F1F]">VIP</strong>. Tài khoản
                                  Thường chưa thể xuất bản mẫu này — vui lòng nâng cấp VIP (99k) hoặc chọn mẫu Miễn phí.
                                </span>
                                <button
                                  type="button"
                                  onClick={() => openVipPrompt(`Xuất bản mẫu ${draft.templateName}`)}
                                  className="shrink-0 cursor-pointer rounded-full bg-[#C5A059] px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-[#A6823D]"
                                >
                                  Mở khóa VIP
                                </button>
                              </div>
                            )}
                          </div>

                          <div>
                            <label className={labelClass}>
                              Đường dẫn thiệp cá nhân hóa (/cuoi/...)
                            </label>
                            <div className="flex items-center overflow-hidden rounded-xl border border-[#E6DDD3] bg-[#FAF8F5]">
                              <span className="shrink-0 border-r border-[#E6DDD3] bg-[#F3ECE7] px-3 py-2 text-[11px] font-medium text-[#6B645C]">
                                /cuoi/
                              </span>
                              <input
                                type="text"
                                value={draft.slug}
                                onChange={(e) =>
                                  updateDraft({
                                    slug: e.target.value,
                                  })
                                }
                                onBlur={(e) => {
                                  const cleaned = slugifyVietnamese(e.target.value);
                                  if (cleaned) {
                                    updateDraft({ slug: cleaned });
                                  }
                                }}
                                placeholder="hoang-nam-minh-anh"
                                className="w-full min-w-0 bg-transparent px-3 py-2 text-xs font-medium text-[#1F1F1F] outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const generated = slugifyVietnamese(
                                    isDraftBirthday
                                      ? `sinh-nhat-${draft.groom.shortName}`
                                      : `${draft.groom.shortName}-${draft.bride.shortName}`
                                  );
                                  if (generated) {
                                    updateDraft({ slug: generated });
                                  }
                                }}
                                className="mr-1.5 shrink-0 cursor-pointer rounded-lg border border-[#E6DDD3] bg-white px-2.5 py-1 text-[10px] font-semibold text-[#8F6E2C] hover:border-[#C5A059]"
                              >
                                Tạo theo tên
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* SECTION 2: COUPLE & FAMILY OR BIRTHDAY HOST */}
                      {sec.id === 'couple' && (
                        <div className="space-y-4">
                          {/* Card Mode Switcher: Wedding vs Birthday */}
                          <div className="flex items-center justify-between rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] p-2">
                            <span className="pl-1 text-[11px] font-semibold text-[#6B645C]">
                              Loại thiệp:
                            </span>
                            <div className="inline-flex rounded-full border border-[#E6DDD3] bg-white p-0.5">
                              <button
                                type="button"
                                onClick={() =>
                                  updateDraft((prev) => {
                                    const prevAge = (prev.customDesign?.birthdayAge || '').trim();
                                    const { birthdayAge: _dropAge, ...restDesign } =
                                      prev.customDesign || {};
                                    const needsBrideRestore =
                                      !prev.bride.shortName.trim() ||
                                      prev.bride.shortName.trim() === prevAge ||
                                      prev.bride.fullName.trim() === prev.groom.fullName.trim();
                                    const hasBirthdayEvents = prev.events.some((ev) =>
                                      /sinh nhật/i.test(ev.title)
                                    );
                                    const hasBirthdayTimeline = (prev.timeline || []).some((t) =>
                                      /sinh nhật|thổi nến/i.test(t.title)
                                    );
                                    return {
                                      ...prev,
                                      groom: {
                                        ...prev.groom,
                                        roleTitle:
                                          prev.groom.roleTitle.trim() === prevAge || !prev.groom.roleTitle.trim()
                                            ? DEFAULT_WEDDING_CARD.groom.roleTitle
                                            : prev.groom.roleTitle,
                                      },
                                      bride: needsBrideRestore
                                        ? { ...DEFAULT_WEDDING_CARD.bride }
                                        : prev.bride,
                                      events: hasBirthdayEvents
                                        ? DEFAULT_WEDDING_CARD.events
                                        : prev.events,
                                      timeline: hasBirthdayTimeline
                                        ? DEFAULT_WEDDING_TIMELINE
                                        : prev.timeline,
                                      music:
                                        prev.music.trackId === 'happy-birthday'
                                          ? DEFAULT_WEDDING_CARD.music
                                          : prev.music,
                                      customDesign: {
                                        ...restDesign,
                                        cardType: 'wedding',
                                      },
                                    };
                                  })
                                }
                                className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                                  !isDraftBirthday
                                    ? 'bg-[#1F1F1F] text-white'
                                    : 'text-[#6B645C] hover:text-[#1F1F1F]'
                                }`}
                              >
                                Thiệp Cưới 💍
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  updateDraft((prev) => {
                                    const hasWeddingEvent = prev.events.some((ev) =>
                                      /thành hôn|vu quy|đính hôn|cưới/i.test(ev.title)
                                    );
                                    const nextEvents = hasWeddingEvent
                                      ? [
                                          {
                                            ...prev.events[0],
                                            title: `Tiệc Sinh Nhật ${prev.groom.shortName}`,
                                          },
                                        ]
                                      : prev.events;
                                    return {
                                      ...prev,
                                      events: nextEvents,
                                      timeline: hasWeddingEvent
                                        ? BIRTHDAY_PARTY_TIMELINE
                                        : prev.timeline,
                                      music:
                                        prev.music.trackId === 'canon-ivory' ||
                                        prev.music.trackId === 'bridal-chorus'
                                          ? {
                                              enabled: true,
                                              source: 'builtin',
                                              trackId: 'happy-birthday',
                                              trackTitle: 'Chúc Mừng Sinh Nhật (Happy Birthday Piano)',
                                            }
                                          : prev.music,
                                      customDesign: {
                                        ...(prev.customDesign || {}),
                                        cardType: 'birthday',
                                        birthdayAge: prev.customDesign?.birthdayAge || 'Sweet 22',
                                      },
                                    };
                                  });
                                }}
                                className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                                  isDraftBirthday
                                    ? 'bg-[#C5A059] text-white'
                                    : 'text-[#6B645C] hover:text-[#1F1F1F]'
                                }`}
                              >
                                Thiệp Sinh Nhật 🎂
                              </button>
                            </div>
                          </div>

                          {isDraftBirthday ? (
                            <div className="space-y-3 rounded-xl bg-[#FAF8F5] p-3">
                              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8F6E2C]">
                                Thông tin Nhân Vật Chính &amp; Tiệc Sinh Nhật
                              </p>

                              <div className="rounded-xl border border-[#E6DDD3] bg-white p-2.5">
                                <div className="flex items-center gap-3">
                                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-[#C5A059]">
                                    <img
                                      src={draft.groom.avatarUrl}
                                      alt="Ảnh đại diện chủ tiệc"
                                      className="h-full w-full object-cover"
                                    />
                                  </div>
                                  <div className="min-w-0 flex-1 space-y-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-[11px] font-semibold text-[#1F1F1F]">
                                        Ảnh đại diện chủ tiệc
                                      </span>
                                      <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#F3ECE7] px-2.5 py-1 text-[10px] font-semibold text-[#8F6E2C] hover:bg-[#E6DDD3]">
                                        <Upload className="h-3 w-3" />
                                        <span>Tải từ máy</span>
                                        <input
                                          type="file"
                                          accept="image/*"
                                          className="hidden"
                                          onChange={(e) =>
                                            handleFileUpload(e, (url) =>
                                              updateDraft((prev) => ({
                                                ...prev,
                                                heroPhotoUrl: url,
                                                groom: { ...prev.groom, avatarUrl: url },
                                                bride: { ...prev.bride, avatarUrl: url },
                                              }))
                                            )
                                          }
                                        />
                                      </label>
                                    </div>
                                    <input
                                      type="url"
                                      value={draft.groom.avatarUrl}
                                      onChange={(e) => {
                                        const safe = sanitizeImageUrlInput(e.target.value);
                                        updateDraft((prev) => ({
                                          ...prev,
                                          groom: { ...prev.groom, avatarUrl: safe },
                                          bride: { ...prev.bride, avatarUrl: safe },
                                        }));
                                      }}
                                      placeholder="Dán link ảnh nhân vật chính..."
                                      className={inputClass}
                                    />
                                  </div>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                <div>
                                  <label className={labelClass}>Tên đầy đủ chủ tiệc</label>
                                  <input
                                    type="text"
                                    value={draft.groom.fullName}
                                    onChange={(e) => {
                                      const nextFull = e.target.value;
                                      updateDraft((prev) => {
                                        const shouldSyncShort = shouldAutoSyncShortName(
                                          prev.groom.fullName,
                                          prev.groom.shortName
                                        );
                                        const nextShort = shouldSyncShort
                                          ? deriveShortName(nextFull)
                                          : prev.groom.shortName;
                                        return {
                                          ...prev,
                                          groom: {
                                            ...prev.groom,
                                            fullName: nextFull,
                                            shortName: nextShort,
                                          },
                                          bride: { ...prev.bride, fullName: nextFull },
                                          customDesign: {
                                            ...(prev.customDesign || {}),
                                            subElementOverrides: stripStaleCoupleTextOverrides(
                                              prev.customDesign?.subElementOverrides,
                                              [prev.groom.fullName, prev.groom.shortName]
                                            ),
                                          },
                                        };
                                      });
                                    }}
                                    className={inputClass}
                                  />
                                </div>
                                <div>
                                  <label className={labelClass}>Tên gọi ngắn (hiển thị lớn)</label>
                                  <input
                                    type="text"
                                    value={draft.groom.shortName}
                                    onChange={(e) => {
                                      const nextShort = e.target.value;
                                      updateDraft((prev) => ({
                                        ...prev,
                                        groom: { ...prev.groom, shortName: nextShort },
                                        customDesign: {
                                          ...(prev.customDesign || {}),
                                          subElementOverrides: stripStaleCoupleTextOverrides(
                                            prev.customDesign?.subElementOverrides,
                                            [prev.groom.shortName, prev.groom.fullName]
                                          ),
                                        },
                                      }));
                                    }}
                                    className={inputClass}
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                <div>
                                  <label className={labelClass}>Cột mốc tuổi (VD: Tròn 1 Tuổi, Sweet 22)</label>
                                  <input
                                    type="text"
                                    value={draft.customDesign?.birthdayAge || draft.groom.roleTitle}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      updateDraft((prev) => ({
                                        ...prev,
                                        groom: { ...prev.groom, roleTitle: val },
                                        bride: { ...prev.bride, shortName: val },
                                        customDesign: {
                                          ...(prev.customDesign || {}),
                                          cardType: 'birthday',
                                          birthdayAge: val,
                                        },
                                      }));
                                    }}
                                    className={inputClass}
                                  />
                                </div>
                                <div>
                                  <label className={labelClass}>Người mời / Gia đình tổ chức</label>
                                  <input
                                    type="text"
                                    value={draft.groom.fatherName}
                                    onChange={(e) =>
                                      updateDraft((prev) => ({
                                        ...prev,
                                        groom: { ...prev.groom, fatherName: e.target.value },
                                      }))
                                    }
                                    placeholder="VD: Ba Quân & Mẹ Anh thân mời"
                                    className={inputClass}
                                  />
                                </div>
                              </div>

                              <div>
                                <label className={labelClass}>Dress code / Ghi chú phụ</label>
                                <input
                                  type="text"
                                  value={draft.lunarDateDisplay}
                                  onChange={(e) =>
                                    updateDraft({ lunarDateDisplay: e.target.value })
                                  }
                                  placeholder="VD: Dress code: Trắng • Hồng Pastel"
                                  className={inputClass}
                                />
                              </div>

                              <div>
                                <label className={labelClass}>Tiêu đề lời mời sinh nhật</label>
                                <input
                                  type="text"
                                  value={draft.loveStoryTitle}
                                  onChange={(e) => updateDraft({ loveStoryTitle: e.target.value })}
                                  className={inputClass}
                                />
                              </div>

                              <div>
                                <label className={labelClass}>Lời nhắn gửi bạn bè &amp; người thân</label>
                                <textarea
                                  rows={3}
                                  value={draft.loveStoryText}
                                  onChange={(e) => updateDraft({ loveStoryText: e.target.value })}
                                  className={`${inputClass} resize-none`}
                                />
                              </div>
                            </div>
                          ) : (
                            <>
                              {/* Groom Info & Avatar */}
                              <div className="rounded-xl bg-[#FAF8F5] p-3">
                            <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#8F6E2C]">
                              Thông tin Chú Rể &amp; Nhà Trai
                            </p>

                            {/* Groom Avatar Picker */}
                            <div className="mb-3 rounded-xl border border-[#E6DDD3] bg-white p-2.5">
                              <div className="flex items-center gap-3">
                                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-[#C5A059]">
                                  <img
                                    src={draft.groom.avatarUrl}
                                    alt="Ảnh đại diện Chú rể"
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                                <div className="min-w-0 flex-1 space-y-1.5">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-semibold text-[#1F1F1F]">
                                      Ảnh đại diện Chú rể
                                    </span>
                                    <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#F3ECE7] px-2.5 py-1 text-[10px] font-semibold text-[#8F6E2C] hover:bg-[#E6DDD3]">
                                      <Upload className="h-3 w-3" />
                                      <span>Tải từ máy</span>
                                      <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) =>
                                          handleFileUpload(e, (url) =>
                                            updateDraft((prev) => ({
                                              ...prev,
                                              groom: { ...prev.groom, avatarUrl: url },
                                            }))
                                          )
                                        }
                                      />
                                    </label>
                                  </div>
                                  <input
                                    type="url"
                                    value={draft.groom.avatarUrl}
                                    onChange={(e) =>
                                      updateDraft((prev) => ({
                                        ...prev,
                                        groom: {
                                          ...prev.groom,
                                          avatarUrl: sanitizeImageUrlInput(e.target.value),
                                        },
                                      }))
                                    }
                                    placeholder="Dán link ảnh đại diện chú rể..."
                                    className={inputClass}
                                  />
                                </div>
                              </div>
                              <div className="mt-2 flex items-center gap-1.5">
                                <span className="text-[10px] text-[#6B645C]">Chọn nhanh:</span>
                                {GROOM_AVATAR_PRESETS.map((av, idx) => (
                                  <button
                                    key={av}
                                    type="button"
                                    onClick={() =>
                                      updateDraft((prev) => ({
                                        ...prev,
                                        groom: { ...prev.groom, avatarUrl: av },
                                      }))
                                    }
                                    className={`h-7 w-7 cursor-pointer overflow-hidden rounded-full border-2 transition ${
                                      draft.groom.avatarUrl === av
                                        ? 'border-[#C5A059] scale-110'
                                        : 'border-transparent opacity-75 hover:opacity-100'
                                    }`}
                                    title={`Mẫu chú rể ${idx + 1}`}
                                  >
                                    <img src={av} alt="" className="h-full w-full object-cover" />
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                              <div>
                                <label className={labelClass}>Họ tên đầy đủ Chú rể</label>
                                <input
                                  type="text"
                                  value={draft.groom.fullName}
                                  onChange={(e) => {
                                    const nextFull = e.target.value;
                                    updateDraft((prev) => {
                                      const shouldSyncShort = shouldAutoSyncShortName(
                                        prev.groom.fullName,
                                        prev.groom.shortName
                                      );
                                      return {
                                        ...prev,
                                        groom: {
                                          ...prev.groom,
                                          fullName: nextFull,
                                          shortName: shouldSyncShort
                                            ? deriveShortName(nextFull)
                                            : prev.groom.shortName,
                                        },
                                        customDesign: {
                                          ...(prev.customDesign || {}),
                                          subElementOverrides: stripStaleCoupleTextOverrides(
                                            prev.customDesign?.subElementOverrides,
                                            [
                                              prev.groom.fullName,
                                              prev.groom.shortName,
                                              prev.bride.fullName,
                                              prev.bride.shortName,
                                            ]
                                          ),
                                        },
                                      };
                                    });
                                  }}
                                  className={inputClass}
                                />
                              </div>
                              <div>
                                <label className={labelClass}>Tên hiển thị ngắn (Bìa &amp; Phong bì)</label>
                                <input
                                  type="text"
                                  value={draft.groom.shortName}
                                  onChange={(e) => {
                                    const nextShort = e.target.value;
                                    updateDraft((prev) => ({
                                      ...prev,
                                      groom: { ...prev.groom, shortName: nextShort },
                                      customDesign: {
                                        ...(prev.customDesign || {}),
                                        subElementOverrides: stripStaleCoupleTextOverrides(
                                          prev.customDesign?.subElementOverrides,
                                          [
                                            prev.groom.shortName,
                                            prev.groom.fullName,
                                            prev.bride.shortName,
                                            prev.bride.fullName,
                                          ]
                                        ),
                                      },
                                    }));
                                  }}
                                  className={inputClass}
                                />
                              </div>
                              <div className="sm:col-span-2">
                                <label className={labelClass}>Danh xưng Chú rể (tùy chọn)</label>
                                <input
                                  type="text"
                                  value={draft.groom.roleTitle}
                                  onChange={(e) =>
                                    updateDraft((prev) => ({
                                      ...prev,
                                      groom: { ...prev.groom, roleTitle: e.target.value },
                                    }))
                                  }
                                  placeholder="VD: Trưởng Nam, Thứ Nam hoặc Chú Rể"
                                  className={inputClass}
                                />
                              </div>
                              <div>
                                <label className={labelClass}>Họ tên Bố Chú rể</label>
                                <input
                                  type="text"
                                  value={draft.groom.fatherName}
                                  onChange={(e) =>
                                    updateDraft((prev) => ({
                                      ...prev,
                                      groom: { ...prev.groom, fatherName: e.target.value },
                                    }))
                                  }
                                  className={inputClass}
                                />
                              </div>
                              <div>
                                <label className={labelClass}>Họ tên Mẹ Chú rể</label>
                                <input
                                  type="text"
                                  value={draft.groom.motherName}
                                  onChange={(e) =>
                                    updateDraft((prev) => ({
                                      ...prev,
                                      groom: { ...prev.groom, motherName: e.target.value },
                                    }))
                                  }
                                  className={inputClass}
                                />
                              </div>
                            </div>
                            <div className="mt-2.5">
                              <label className={labelClass}>Địa chỉ Nhà Trai</label>
                              <input
                                type="text"
                                value={draft.groom.familyAddress}
                                onChange={(e) =>
                                  updateDraft((prev) => ({
                                    ...prev,
                                    groom: { ...prev.groom, familyAddress: e.target.value },
                                  }))
                                }
                                className={inputClass}
                              />
                            </div>
                          </div>

                          <div className="rounded-xl bg-[#FAF8F5] p-3">
                            <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#8B1E24]">
                              Thông tin Cô Dâu &amp; Nhà Gái
                            </p>

                            {/* Bride Avatar Picker */}
                            <div className="mb-3 rounded-xl border border-[#E6DDD3] bg-white p-2.5">
                              <div className="flex items-center gap-3">
                                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-[#C5A059]">
                                  <img
                                    src={draft.bride.avatarUrl}
                                    alt="Ảnh đại diện Cô dâu"
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                                <div className="min-w-0 flex-1 space-y-1.5">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-semibold text-[#1F1F1F]">
                                      Ảnh đại diện Cô dâu
                                    </span>
                                    <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#F3ECE7] px-2.5 py-1 text-[10px] font-semibold text-[#8B1E24] hover:bg-[#E6DDD3]">
                                      <Upload className="h-3 w-3" />
                                      <span>Tải từ máy</span>
                                      <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) =>
                                          handleFileUpload(e, (url) =>
                                            updateDraft((prev) => ({
                                              ...prev,
                                              bride: { ...prev.bride, avatarUrl: url },
                                            }))
                                          )
                                        }
                                      />
                                    </label>
                                  </div>
                                  <input
                                    type="url"
                                    value={draft.bride.avatarUrl}
                                    onChange={(e) =>
                                      updateDraft((prev) => ({
                                        ...prev,
                                        bride: {
                                          ...prev.bride,
                                          avatarUrl: sanitizeImageUrlInput(e.target.value),
                                        },
                                      }))
                                    }
                                    placeholder="Dán link ảnh đại diện cô dâu..."
                                    className={inputClass}
                                  />
                                </div>
                              </div>
                              <div className="mt-2 flex items-center gap-1.5">
                                <span className="text-[10px] text-[#6B645C]">Chọn nhanh:</span>
                                {BRIDE_AVATAR_PRESETS.map((av, idx) => (
                                  <button
                                    key={av}
                                    type="button"
                                    onClick={() =>
                                      updateDraft((prev) => ({
                                        ...prev,
                                        bride: { ...prev.bride, avatarUrl: av },
                                      }))
                                    }
                                    className={`h-7 w-7 cursor-pointer overflow-hidden rounded-full border-2 transition ${
                                      draft.bride.avatarUrl === av
                                        ? 'border-[#C5A059] scale-110'
                                        : 'border-transparent opacity-75 hover:opacity-100'
                                    }`}
                                    title={`Mẫu cô dâu ${idx + 1}`}
                                  >
                                    <img src={av} alt="" className="h-full w-full object-cover" />
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                              <div>
                                <label className={labelClass}>Họ tên đầy đủ Cô dâu</label>
                                <input
                                  type="text"
                                  value={draft.bride.fullName}
                                  onChange={(e) => {
                                    const nextFull = e.target.value;
                                    updateDraft((prev) => {
                                      const shouldSyncShort = shouldAutoSyncShortName(
                                        prev.bride.fullName,
                                        prev.bride.shortName
                                      );
                                      return {
                                        ...prev,
                                        bride: {
                                          ...prev.bride,
                                          fullName: nextFull,
                                          shortName: shouldSyncShort
                                            ? deriveShortName(nextFull)
                                            : prev.bride.shortName,
                                        },
                                        customDesign: {
                                          ...(prev.customDesign || {}),
                                          subElementOverrides: stripStaleCoupleTextOverrides(
                                            prev.customDesign?.subElementOverrides,
                                            [
                                              prev.bride.fullName,
                                              prev.bride.shortName,
                                              prev.groom.fullName,
                                              prev.groom.shortName,
                                            ]
                                          ),
                                        },
                                      };
                                    });
                                  }}
                                  className={inputClass}
                                />
                              </div>
                              <div>
                                <label className={labelClass}>Tên hiển thị ngắn (Bìa &amp; Phong bì)</label>
                                <input
                                  type="text"
                                  value={draft.bride.shortName}
                                  onChange={(e) => {
                                    const nextShort = e.target.value;
                                    updateDraft((prev) => ({
                                      ...prev,
                                      bride: { ...prev.bride, shortName: nextShort },
                                      customDesign: {
                                        ...(prev.customDesign || {}),
                                        subElementOverrides: stripStaleCoupleTextOverrides(
                                          prev.customDesign?.subElementOverrides,
                                          [
                                            prev.bride.shortName,
                                            prev.bride.fullName,
                                            prev.groom.shortName,
                                            prev.groom.fullName,
                                          ]
                                        ),
                                      },
                                    }));
                                  }}
                                  className={inputClass}
                                />
                              </div>
                              <div className="sm:col-span-2">
                                <label className={labelClass}>Danh xưng Cô dâu (tùy chọn)</label>
                                <input
                                  type="text"
                                  value={draft.bride.roleTitle}
                                  onChange={(e) =>
                                    updateDraft((prev) => ({
                                      ...prev,
                                      bride: { ...prev.bride, roleTitle: e.target.value },
                                    }))
                                  }
                                  placeholder="VD: Út Nữ, Thứ Nữ hoặc Cô Dâu"
                                  className={inputClass}
                                />
                              </div>
                              <div>
                                <label className={labelClass}>Họ tên Bố Cô dâu</label>
                                <input
                                  type="text"
                                  value={draft.bride.fatherName}
                                  onChange={(e) =>
                                    updateDraft((prev) => ({
                                      ...prev,
                                      bride: { ...prev.bride, fatherName: e.target.value },
                                    }))
                                  }
                                  className={inputClass}
                                />
                              </div>
                              <div>
                                <label className={labelClass}>Họ tên Mẹ Cô dâu</label>
                                <input
                                  type="text"
                                  value={draft.bride.motherName}
                                  onChange={(e) =>
                                    updateDraft((prev) => ({
                                      ...prev,
                                      bride: { ...prev.bride, motherName: e.target.value },
                                    }))
                                  }
                                  className={inputClass}
                                />
                              </div>
                            </div>
                            <div className="mt-2.5">
                              <label className={labelClass}>Địa chỉ Nhà Gái</label>
                              <input
                                type="text"
                                value={draft.bride.familyAddress}
                                onChange={(e) =>
                                  updateDraft((prev) => ({
                                    ...prev,
                                    bride: { ...prev.bride, familyAddress: e.target.value },
                                  }))
                                }
                                className={inputClass}
                              />
                            </div>
                          </div>

                          <div>
                            <label className={labelClass}>Tiêu đề câu chuyện tình yêu</label>
                            <input
                              type="text"
                              value={draft.loveStoryTitle}
                              onChange={(e) => updateDraft({ loveStoryTitle: e.target.value })}
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Lời ngỏ / Câu chuyện tình yêu</label>
                            <textarea
                              rows={3}
                              value={draft.loveStoryText}
                              onChange={(e) => updateDraft({ loveStoryText: e.target.value })}
                              className={`${inputClass} resize-none`}
                            />
                          </div>
                            </>
                          )}
                        </div>
                      )}

                      {/* SECTION 3: SCHEDULE & VENUES */}
                      {sec.id === 'schedule' && (
                        <div className="space-y-4">
                          <div className="rounded-xl border border-[#E6D5B8] bg-[#FFFBF2] p-3">
                            <label className={labelClass}>
                              Chọn nhanh Ngày &amp; Giờ tổ chức (tự đồng bộ toàn thiệp)
                            </label>
                            <input
                              type="datetime-local"
                              value={(() => {
                                const p = extractYmdHmFromIso(draft.targetIsoDate);
                                return `${p.ymd}T${p.hm}`;
                              })()}
                              onChange={(e) => {
                                const rawVal = e.target.value;
                                if (!rawVal) return;
                                const [datePart, rawTime = '11:00'] = rawVal.split('T');
                                const timePart = rawTime.slice(0, 5);
                                const nextIso = datePart
                                  ? `${datePart}T${timePart}:00+07:00`
                                  : draft.targetIsoDate;
                                const nextDateDisplay = formatDateTimeLocalToViDate(rawVal);
                                const nextLunar = !isDraftBirthday ? computeCleanLunarDisplay(rawVal) : null;
                                updateDraft((prev) => ({
                                  ...prev,
                                  targetIsoDate: nextIso,
                                  weddingDateDisplay: nextDateDisplay || prev.weddingDateDisplay,
                                  weddingTimeDisplay: timePart || prev.weddingTimeDisplay,
                                  lunarDateDisplay: nextLunar || prev.lunarDateDisplay,
                                  events: syncEventsWithSchedule(prev.events, {
                                    prevDate: prev.weddingDateDisplay,
                                    prevTime: prev.weddingTimeDisplay,
                                    prevLunar: prev.lunarDateDisplay,
                                    nextDate: nextDateDisplay || undefined,
                                    nextTime: timePart || undefined,
                                    nextLunar: nextLunar || undefined,
                                    forceUpdateMainEventTime: true,
                                  }),
                                }));
                              }}
                              className={inputClass}
                            />
                            <p className="mt-1 text-[10px] text-[#8F6B29]">
                              Tự động cập nhật đồng hồ đếm ngược, lịch tháng, bìa thiệp &amp; tất cả
                              thẻ nghi lễ bên dưới.
                            </p>
                          </div>

                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            <div>
                              <label className={labelClass}>
                                {isDraftBirthday ? 'Ngày tổ chức sinh nhật' : 'Ngày cưới (Dương lịch)'}
                              </label>
                              <input
                                type="text"
                                value={draft.weddingDateDisplay}
                                onChange={(e) => {
                                  const nextDateText = e.target.value;
                                  const parsedYmd = parseVietnameseDateToYmd(nextDateText);
                                  const nextLunar =
                                    !isDraftBirthday && parsedYmd
                                      ? computeCleanLunarDisplay(parsedYmd)
                                      : null;
                                  updateDraft((prev) => {
                                    const currentTimePart =
                                      extractYmdHmFromIso(prev.targetIsoDate).hm ||
                                      parseVietnameseTimeToHm(prev.weddingTimeDisplay) ||
                                      '11:00';
                                    return {
                                      ...prev,
                                      weddingDateDisplay: nextDateText,
                                      targetIsoDate: parsedYmd
                                        ? `${parsedYmd}T${currentTimePart}:00+07:00`
                                        : prev.targetIsoDate,
                                      lunarDateDisplay: nextLunar || prev.lunarDateDisplay,
                                      events: syncEventsWithSchedule(prev.events, {
                                        prevDate: prev.weddingDateDisplay,
                                        prevLunar: prev.lunarDateDisplay,
                                        nextDate: nextDateText,
                                        nextLunar: nextLunar || undefined,
                                      }),
                                    };
                                  });
                                }}
                                className={inputClass}
                              />
                            </div>
                            <div>
                              <label className={labelClass}>
                                {isDraftBirthday ? 'Giờ khai tiệc' : 'Giờ tổ chức chính'}
                              </label>
                              <input
                                type="text"
                                value={draft.weddingTimeDisplay}
                                onChange={(e) => {
                                  const nextTimeText = e.target.value;
                                  const parsedHm = parseVietnameseTimeToHm(nextTimeText);
                                  updateDraft((prev) => {
                                    const currentYmd = extractYmdHmFromIso(prev.targetIsoDate).ymd;
                                    return {
                                      ...prev,
                                      weddingTimeDisplay: nextTimeText,
                                      targetIsoDate: parsedHm
                                        ? `${currentYmd}T${parsedHm}:00+07:00`
                                        : prev.targetIsoDate,
                                      events: syncEventsWithSchedule(prev.events, {
                                        prevTime: prev.weddingTimeDisplay,
                                        nextTime: nextTimeText,
                                        forceUpdateMainEventTime: true,
                                      }),
                                    };
                                  });
                                }}
                                className={inputClass}
                              />
                            </div>
                          </div>

                          <div>
                            <div className="mb-1 flex items-center justify-between gap-2">
                              <label className="text-[11px] font-medium text-[#5F5850]">
                                {isDraftBirthday
                                  ? 'Dress code / Thông điệp ngắn'
                                  : 'Ngày Âm lịch (tự tính từ Dương lịch — có thể sửa tay)'}
                              </label>
                              {!isDraftBirthday && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const computed = formatLunarFromYmd(draft.targetIsoDate);
                                    if (!computed) return;
                                    updateDraft((prev) => ({
                                      ...prev,
                                      lunarDateDisplay: computed,
                                      events: prev.events.map((ev) => ({
                                        ...ev,
                                        lunarDate: computed,
                                      })),
                                    }));
                                    showDragToast(`Đã đồng bộ Âm lịch: ${computed}`);
                                  }}
                                  className="shrink-0 cursor-pointer rounded-full border border-[#E6D5B8] bg-[#FFFBF2] px-2 py-0.5 text-[10px] font-semibold text-[#8F6B29] transition hover:border-[#C5A059]"
                                >
                                  Tính tự động
                                </button>
                              )}
                            </div>
                            <input
                              type="text"
                              value={draft.lunarDateDisplay}
                              onChange={(e) => {
                                const nextLunar = e.target.value;
                                updateDraft((prev) => ({
                                  ...prev,
                                  lunarDateDisplay: nextLunar,
                                  events: prev.events.map((ev) => ({
                                    ...ev,
                                    lunarDate:
                                      prev.events.length === 1 ||
                                      !ev.lunarDate.trim() ||
                                      ev.lunarDate === prev.lunarDateDisplay
                                        ? nextLunar
                                        : ev.lunarDate,
                                  })),
                                }));
                              }}
                              placeholder={
                                isDraftBirthday
                                  ? 'VD: Dress code: Trắng • Vàng Kem'
                                  : 'VD: Tức ngày 09 Tháng Giêng...'
                              }
                              className={inputClass}
                            />
                          </div>

                          <div className="space-y-3 pt-1">
                            {draft.events.map((ev) => (
                              <div
                                key={ev.id}
                                className="space-y-2 rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] p-3"
                              >
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                  <div>
                                    <label className={labelClass}>
                                      {isDraftBirthday ? 'Tên buổi tiệc / Hoạt động' : 'Tên nghi lễ'}
                                    </label>
                                    <input
                                      type="text"
                                      value={ev.title}
                                      onChange={(e) =>
                                        handleEventChange(ev.id, 'title', e.target.value)
                                      }
                                      className={inputClass}
                                    />
                                  </div>
                                  <div>
                                    <label className={labelClass}>Giờ</label>
                                    <input
                                      type="text"
                                      value={ev.time}
                                      onChange={(e) =>
                                        handleEventChange(ev.id, 'time', e.target.value)
                                      }
                                      className={inputClass}
                                    />
                                  </div>
                                </div>
                                <div>
                                  <label className={labelClass}>Ngày tổ chức nghi lễ này</label>
                                  <input
                                    type="text"
                                    value={ev.date}
                                    onChange={(e) =>
                                      handleEventChange(ev.id, 'date', e.target.value)
                                    }
                                    placeholder={draft.weddingDateDisplay}
                                    className={inputClass}
                                  />
                                </div>
                                <div>
                                  <label className={labelClass}>Tên địa điểm</label>
                                  <input
                                    type="text"
                                    value={ev.venueName}
                                    onChange={(e) =>
                                      handleEventChange(ev.id, 'venueName', e.target.value)
                                    }
                                    className={inputClass}
                                  />
                                </div>
                                <div>
                                  <label className={labelClass}>Địa chỉ chi tiết</label>
                                  <input
                                    type="text"
                                    value={ev.address}
                                    onChange={(e) =>
                                      handleEventChange(ev.id, 'address', e.target.value)
                                    }
                                    className={inputClass}
                                  />
                                </div>
                                <div>
                                  <div className="mb-1 flex items-center justify-between gap-2">
                                    <label className="text-[11px] font-medium text-[#5F5850]">
                                      Link Google Maps (hỗ trợ dán link rút gọn maps.app.goo.gl/...)
                                    </label>
                                    {(ev.venueName.trim() || ev.address.trim()) && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const autoUrl = buildGoogleMapsLinkFromAddress(
                                            ev.venueName,
                                            ev.address
                                          );
                                          if (autoUrl) {
                                            handleEventChange(ev.id, 'mapUrl', autoUrl);
                                            showDragToast('Đã tự tạo link Google Maps từ địa chỉ!');
                                          }
                                        }}
                                        className="shrink-0 cursor-pointer rounded-full border border-[#E6D5B8] bg-[#FFFBF2] px-2 py-0.5 text-[10px] font-semibold text-[#8F6B29] transition hover:border-[#C5A059]"
                                      >
                                        Tạo từ địa chỉ
                                      </button>
                                    )}
                                  </div>
                                  <input
                                    type="text"
                                    value={ev.mapUrl}
                                    onChange={(e) =>
                                      handleEventChange(ev.id, 'mapUrl', e.target.value)
                                    }
                                    onPaste={(e) => {
                                      const pasted = e.clipboardData.getData('text');
                                      if (!pasted) return;
                                      const normalized = normalizeGoogleMapsInput(pasted);
                                      if (normalized && normalized !== pasted) {
                                        e.preventDefault();
                                        handleEventChange(ev.id, 'mapUrl', normalized);
                                        showDragToast('Đã nhận diện & chuẩn hóa link Google Maps!');
                                      }
                                    }}
                                    onBlur={() => {
                                      if (!ev.mapUrl.trim()) return;
                                      const normalized = normalizeGoogleMapsInput(ev.mapUrl);
                                      if (normalized && normalized !== ev.mapUrl) {
                                        handleEventChange(ev.id, 'mapUrl', normalized);
                                      }
                                    }}
                                    placeholder="Dán link maps.app.goo.gl/... hoặc sao chép chia sẻ từ app Google Maps"
                                    className={inputClass}
                                  />
                                  {(() => {
                                    const info = inspectGoogleMapsInput(ev.mapUrl);
                                    if (info.kind === 'empty') return null;
                                    return (
                                      <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[10px]">
                                        <span className="font-medium text-emerald-700">
                                          {info.badge}
                                        </span>
                                        {info.normalizedUrl && (
                                          <a
                                            href={info.normalizedUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 font-semibold text-[#8F6E2C] underline-offset-2 hover:underline"
                                          >
                                            <span>Mở thử bản đồ</span>
                                            <ExternalLink className="h-2.5 w-2.5" />
                                          </a>
                                        )}
                                      </div>
                                    );
                                  })()}
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Detailed Event Timeline Editor */}
                          <div className="space-y-2.5 border-t border-[#E6DDD3] pt-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#8F6E2C]">
                                {isDraftBirthday
                                  ? `Lịch trình tiệc sinh nhật (${timelineList.length} mốc)`
                                  : `Lịch trình ngày cưới (${timelineList.length} mốc)`}
                              </label>
                              <div className="flex items-center gap-1.5">
                                {isDraftBirthday ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateDraft({ timeline: BIRTHDAY_PARTY_TIMELINE })
                                    }
                                    className="cursor-pointer rounded-full border border-[#E6DDD3] bg-white px-2.5 py-1 text-[10px] font-medium text-[#6B645C] hover:border-[#C5A059] hover:text-[#1F1F1F]"
                                  >
                                    Mẫu tiệc sinh nhật 🎂
                                  </button>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateDraft({ timeline: DEFAULT_WEDDING_TIMELINE })
                                      }
                                      className="cursor-pointer rounded-full border border-[#E6DDD3] bg-white px-2.5 py-1 text-[10px] font-medium text-[#6B645C] hover:border-[#C5A059] hover:text-[#1F1F1F]"
                                    >
                                      Mẫu sáng
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateDraft({ timeline: EVENING_WEDDING_TIMELINE })
                                      }
                                      className="cursor-pointer rounded-full border border-[#E6DDD3] bg-white px-2.5 py-1 text-[10px] font-medium text-[#6B645C] hover:border-[#C5A059] hover:text-[#1F1F1F]"
                                    >
                                      Mẫu tối
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>

                            <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                              {timelineList.map((item) => (
                                <div
                                  key={item.id}
                                  className="space-y-1.5 rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] p-2.5"
                                >
                                  <div className="flex items-center gap-2">
                                    <input
                                      type="text"
                                      value={item.time}
                                      onChange={(e) =>
                                        handleTimelineChange(item.id, 'time', e.target.value)
                                      }
                                      placeholder="18:30"
                                      className="w-20 shrink-0 rounded-lg border border-[#E6DDD3] bg-white px-2 py-1.5 text-center text-xs font-semibold outline-none focus:border-[#C5A059]"
                                    />
                                    <select
                                      value={item.icon || 'none'}
                                      onChange={(e) =>
                                        handleTimelineChange(item.id, 'icon', e.target.value)
                                      }
                                      className="min-w-0 flex-1 rounded-lg border border-[#E6DDD3] bg-white px-2 py-1.5 text-[11px] outline-none focus:border-[#C5A059]"
                                    >
                                      <option value="none">Không icon</option>
                                      {!isDraftBirthday && <option value="home">Gia tiên</option>}
                                      {!isDraftBirthday && <option value="car">Đón dâu</option>}
                                      <option value="camera">Đón khách / Chụp ảnh</option>
                                      {!isDraftBirthday && (
                                        <option value="rings">Nghi thức thành hôn</option>
                                      )}
                                      <option value="cake">
                                        {isDraftBirthday ? 'Thổi nến & Cắt bánh kem' : 'Khoảnh khắc đặc biệt'}
                                      </option>
                                      <option value="wine">
                                        {isDraftBirthday ? 'Nâng ly chúc mừng' : 'Rót rượu & Cắt bánh'}
                                      </option>
                                      <option value="utensils">Khai tiệc</option>
                                      <option value="heart">
                                        {isDraftBirthday ? 'Tặng quà & Chúc mừng' : 'Chúc mừng từng bàn'}
                                      </option>
                                      <option value="music">Âm nhạc / Minigame</option>
                                    </select>
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveTimelineItem(item.id)}
                                      className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#6B645C] hover:bg-red-50 hover:text-[#8B1E24]"
                                      title="Xóa mốc lịch trình"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                  <input
                                    type="text"
                                    value={item.title}
                                    onChange={(e) =>
                                      handleTimelineChange(item.id, 'title', e.target.value)
                                    }
                                    placeholder="Nội dung hoạt động..."
                                    className="w-full rounded-lg border border-[#E6DDD3] bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#C5A059]"
                                  />
                                </div>
                              ))}
                            </div>

                            <button
                              type="button"
                              onClick={handleAddTimelineItem}
                              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#C5A059] bg-white py-2 text-xs font-semibold text-[#8F6E2C] transition hover:bg-[#F3ECE7]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>Thêm mốc lịch trình</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* SECTION 4: PHOTOS & MUSIC (VIP LIMITS) */}
                      {sec.id === 'media' && (
                        <div className="space-y-4">
                          {selectedDirectImage && (() => {
                            const galleryIndex = selectedDirectImage.startsWith('gallery:')
                              ? Number(selectedDirectImage.slice('gallery:'.length))
                              : -1;
                            const label =
                              selectedDirectImage === 'hero'
                                ? 'Ảnh bìa'
                                : selectedDirectImage === 'groom-avatar'
                                  ? 'Ảnh đại diện chú rể'
                                  : selectedDirectImage === 'bride-avatar'
                                    ? 'Ảnh đại diện cô dâu'
                                    : `Ảnh album ${galleryIndex + 1}`;
                            return (
                              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#C5A059]/55 bg-[#FFFBF2] px-3 py-2.5">
                                <div className="min-w-0">
                                  <p className="text-[11px] font-bold text-[#8F6E2C]">Đang sửa: {label}</p>
                                  <p className="text-[10px] text-[#6B645C]">Chọn ảnh trực tiếp trên thiệp để mở nhanh mục này.</p>
                                </div>
                                <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-[#1F1F1F] px-2.5 py-1.5 text-[10px] font-semibold text-white">
                                  <Upload className="h-3 w-3" /> Thay ảnh
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) =>
                                      handleFileUpload(e, (url) =>
                                        updateDraft((prev) => {
                                          if (selectedDirectImage === 'hero') return { ...prev, heroPhotoUrl: url };
                                          if (selectedDirectImage === 'groom-avatar') {
                                            return { ...prev, groom: { ...prev.groom, avatarUrl: url } };
                                          }
                                          if (selectedDirectImage === 'bride-avatar') {
                                            return { ...prev, bride: { ...prev.bride, avatarUrl: url } };
                                          }
                                          if (galleryIndex >= 0 && galleryIndex < prev.gallery.length) {
                                            const gallery = [...prev.gallery];
                                            gallery[galleryIndex] = url;
                                            return { ...prev, gallery };
                                          }
                                          if (selectedDirectImage.startsWith('gallery:')) {
                                            const gallery = [...prev.gallery, url];
                                            return {
                                              ...prev,
                                              gallery: isVip ? gallery : gallery.slice(0, FREE_GALLERY_LIMIT),
                                            };
                                          }
                                          return prev;
                                        })
                                      )
                                    }
                                  />
                                </label>
                                <button type="button" onClick={() => setSelectedDirectImage(null)} className="text-[10px] font-semibold text-[#6B645C] hover:text-[#1F1F1F]">Đóng</button>
                              </div>
                            );
                          })()}
                          <div>
                            <label className={labelClass}>Ảnh bìa chính (tải từ máy hoặc dán link)</label>
                            <div className="flex gap-2">
                              <input
                                type="url"
                                value={draft.heroPhotoUrl}
                                onChange={(e) =>
                                  updateDraft({
                                    heroPhotoUrl: sanitizeImageUrlInput(e.target.value),
                                  })
                                }
                                className={inputClass}
                              />
                              <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#C5A059] bg-[#FAF8F5] px-3 py-2 text-[11px] font-semibold text-[#8F6E2C] hover:bg-[#F3ECE7]">
                                <Upload className="h-3.5 w-3.5" />
                                <span>Tải ảnh</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) =>
                                    handleFileUpload(e, (url) =>
                                      updateDraft({ heroPhotoUrl: url })
                                    )
                                  }
                                />
                              </label>
                            </div>
                            <div className="mt-2 rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] p-2.5">
                              <div className="mb-1 flex items-center justify-between gap-2">
                                <span className="text-[11px] font-semibold text-[#1F1F1F]">Chỉnh khung ảnh bìa</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateDraft((prev) => ({
                                      ...prev,
                                      customDesign: {
                                        ...prev.customDesign,
                                        heroImageFocalPoint: { x: 50, y: 50 },
                                      },
                                    }))
                                  }
                                  className="text-[10px] font-semibold text-[#8F6E2C] hover:underline"
                                >
                                  Căn giữa
                                </button>
                              </div>
                              <p className="mb-2 text-[10px] leading-relaxed text-[#6B645C]">
                                Không cần cắt ảnh trước: kéo thanh để đưa khuôn mặt/chủ thể vào đúng khung.
                              </p>
                              {(['x', 'y'] as const).map((axis) => {
                                const point = draft.customDesign?.heroImageFocalPoint || { x: 50, y: 50 };
                                return (
                                  <label key={axis} className="mb-1.5 flex items-center gap-2 text-[10px] font-medium text-[#6B645C] last:mb-0">
                                    <span className="w-12">{axis === 'x' ? 'Ngang' : 'Dọc'}</span>
                                    <input
                                      type="range"
                                      min="0"
                                      max="100"
                                      value={point[axis]}
                                      onChange={(e) => {
                                        const value = Number(e.target.value);
                                        updateDraft((prev) => {
                                          const current = prev.customDesign?.heroImageFocalPoint || { x: 50, y: 50 };
                                          return {
                                            ...prev,
                                            customDesign: {
                                              ...prev.customDesign,
                                              heroImageFocalPoint: { ...current, [axis]: value },
                                            },
                                          };
                                        });
                                      }}
                                      className="min-w-0 flex-1 accent-[#C5A059]"
                                    />
                                  </label>
                                );
                              })}
                            </div>
                          </div>

                          <div>
                            <div className="mb-1.5 flex items-center justify-between gap-2">
                              <label className="text-[11px] font-medium text-[#6B645C]">
                                {isDraftBirthday ? 'Album ảnh kỷ niệm sinh nhật' : 'Album ảnh cưới'} ({draft.gallery.length}
                                {!isVip ? `/${FREE_GALLERY_LIMIT}` : ' — Không giới hạn VIP'})
                              </label>
                              {galleryUploadProgress ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C5A059]">
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                  Đang tải {galleryUploadProgress.done}/{galleryUploadProgress.total}...
                                </span>
                              ) : isVip || draft.gallery.length < FREE_GALLERY_LIMIT ? (
                                <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#C5A059] hover:underline">
                                  <Upload className="h-3 w-3" />
                                  <span>Chọn nhiều ảnh</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    className="hidden"
                                    onChange={handleGalleryMultiUpload}
                                  />
                                </label>
                              ) : (
                                <div className="flex items-center gap-2.5">
                                  <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#8F6E2C] hover:underline">
                                    <Upload className="h-3 w-3" />
                                    <span>Thay nhiều ảnh</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      multiple
                                      className="hidden"
                                      onChange={handleReplaceGalleryMultiUpload}
                                    />
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() => openVipPrompt('Không giới hạn ảnh Album cưới')}
                                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#C5A059] hover:underline"
                                  >
                                    <Crown className="h-3 w-3" /> VIP
                                  </button>
                                </div>
                              )}
                            </div>

                            <div className="grid grid-cols-3 gap-2">
                              {draft.gallery.map((url, idx) => (
                                <div
                                  key={`${url.slice(0, 24)}-${idx}`}
                                  className="group relative aspect-square overflow-hidden rounded-xl border border-[#E6DDD3]"
                                >
                                  <img
                                    src={url}
                                    alt={`Gallery ${idx + 1}`}
                                    onClick={() => {
                                      setEditingGalleryImageIndex(idx);
                                      setSelectedDirectImage(`gallery:${idx}`);
                                    }}
                                    style={{
                                      objectPosition: `${draft.customDesign?.galleryImageFocalPoints?.[url]?.x ?? 50}% ${draft.customDesign?.galleryImageFocalPoints?.[url]?.y ?? 50}%`,
                                    }}
                                    className="h-full w-full cursor-pointer object-cover"
                                  />
                                  <label
                                    title="Thay thế ảnh này từ máy"
                                    className="absolute left-1 top-1 inline-flex cursor-pointer items-center gap-0.5 rounded-full bg-[#C5A059] px-2 py-0.5 text-[9px] font-bold text-white shadow transition hover:bg-[#A6823D]"
                                  >
                                    <Upload className="h-2.5 w-2.5" />
                                    <span>Đổi</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      onChange={(e) =>
                                        handleFileUpload(e, (nextUrl) =>
                                          updateDraft((prev) => {
                                            const gallery = [...prev.gallery];
                                            gallery[idx] = nextUrl;
                                            return { ...prev, gallery };
                                          })
                                        )
                                      }
                                    />
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingGalleryImageIndex(idx);
                                      setSelectedDirectImage(`gallery:${idx}`);
                                    }}
                                    className="absolute bottom-1 left-1 cursor-pointer rounded-full bg-black/65 px-2 py-1 text-[9px] font-semibold text-white opacity-95 transition hover:bg-[#8F6E2C]"
                                  >
                                    Sửa ảnh
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveGalleryIndex(idx)}
                                    className="absolute right-1 top-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-black/65 text-white opacity-90 transition hover:bg-[#8B1E24]"
                                    aria-label="Xóa ảnh"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                              ))}

                              {(isVip || draft.gallery.length < FREE_GALLERY_LIMIT) && (
                                <label
                                  className={`flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#C5A059]/70 bg-[#FAF8F5] px-2 text-center transition ${
                                    galleryUploadProgress
                                      ? 'pointer-events-none opacity-70'
                                      : 'cursor-pointer hover:border-[#C5A059] hover:bg-[#FAF4E8]'
                                  }`}
                                >
                                  {galleryUploadProgress ? (
                                    <>
                                      <Loader2 className="h-4 w-4 animate-spin text-[#C5A059]" />
                                      <span className="text-[10px] font-semibold text-[#8F6E2C]">
                                        {galleryUploadProgress.done}/{galleryUploadProgress.total}
                                      </span>
                                    </>
                                  ) : (
                                    <>
                                      <Upload className="h-4 w-4 text-[#C5A059]" />
                                      <span className="text-[10px] font-semibold leading-tight text-[#8F6E2C]">
                                        Chọn nhiều ảnh
                                      </span>
                                    </>
                                  )}
                                  <input
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    disabled={Boolean(galleryUploadProgress)}
                                    className="hidden"
                                    onChange={handleGalleryMultiUpload}
                                  />
                                </label>
                              )}
                            </div>

                            {editingGalleryImageIndex !== null && draft.gallery[editingGalleryImageIndex] && (() => {
                              const imageUrl = draft.gallery[editingGalleryImageIndex];
                              const point = draft.customDesign?.galleryImageFocalPoints?.[imageUrl] || { x: 50, y: 50 };
                              return (
                                <div className="mt-2.5 rounded-xl border border-[#C5A059]/45 bg-[#FFFBF2] p-2.5">
                                  <div className="mb-2 flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-semibold text-[#8F6E2C]">Chỉnh khung ảnh {editingGalleryImageIndex + 1}</span>
                                    <button type="button" onClick={() => setEditingGalleryImageIndex(null)} className="text-[10px] font-semibold text-[#6B645C] hover:text-[#1F1F1F]">Xong</button>
                                  </div>
                                  <div className="flex gap-2">
                                    <img src={imageUrl} alt="Xem trước vị trí ảnh" style={{ objectPosition: `${point.x}% ${point.y}%` }} className="h-16 w-16 rounded-lg object-cover" />
                                    <div className="min-w-0 flex-1">
                                      {(['x', 'y'] as const).map((axis) => (
                                        <label key={axis} className="mb-1.5 flex items-center gap-2 text-[10px] font-medium text-[#6B645C] last:mb-0">
                                          <span className="w-10">{axis === 'x' ? 'Ngang' : 'Dọc'}</span>
                                          <input type="range" min="0" max="100" value={point[axis]} onChange={(e) => {
                                            const value = Number(e.target.value);
                                            updateDraft((prev) => {
                                              const current = prev.customDesign?.galleryImageFocalPoints?.[imageUrl] || { x: 50, y: 50 };
                                              return { ...prev, customDesign: { ...prev.customDesign, galleryImageFocalPoints: { ...(prev.customDesign?.galleryImageFocalPoints || {}), [imageUrl]: { ...current, [axis]: value } } } };
                                            });
                                          }} className="min-w-0 flex-1 accent-[#C5A059]" />
                                        </label>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              );
                            })()}

                            {!isVip && draft.gallery.length > FREE_GALLERY_LIMIT && (
                              <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[10px] text-amber-800">
                                Tài khoản Thường chỉ hiển thị {FREE_GALLERY_LIMIT} ảnh đầu tiên khi
                                xuất bản (hiện có {draft.gallery.length} ảnh).
                              </p>
                            )}

                            <div className="mt-2.5 flex gap-2">
                              <input
                                type="url"
                                value={newGalleryUrl}
                                onChange={(e) => setNewGalleryUrl(e.target.value)}
                                placeholder="Dán thêm link ảnh từ internet..."
                                className={inputClass}
                              />
                              <button
                                type="button"
                                onClick={handleAddGalleryUrl}
                                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-[#1F1F1F] px-3 py-2 text-[11px] font-semibold text-white"
                              >
                                <Plus className="h-3.5 w-3.5" /> Thêm
                              </button>
                            </div>
                          </div>

                          {/* Visual Album Style, Photo Shape & Creative Transition Designer */}
                          <GalleryStylePicker
                            value={draft.customDesign?.galleryStyle || 'auto'}
                            photoShape={draft.customDesign?.galleryPhotoShape || 'auto'}
                            transition={draft.customDesign?.galleryTransition || 'auto'}
                            compact
                            onPreviewGallery={() => {
                              setMobileDrawerOpen(false);
                              window.setTimeout(() => scrollActivePreviewToSection('gallery'), 80);
                            }}
                            onChange={(nextStyle) => {
                              updateDraft((prev) => ({
                                ...prev,
                                customDesign: {
                                  ...prev.customDesign,
                                  galleryStyle: nextStyle,
                                },
                              }));
                              showDragToast('Đã đổi bố cục, dáng khung & hiệu ứng Album ảnh!');
                              if (isDesktopViewport) {
                                window.setTimeout(() => scrollActivePreviewToSection('gallery'), 60);
                              }
                            }}
                            onChangePhotoShape={(nextShape) => {
                              updateDraft((prev) => ({
                                ...prev,
                                customDesign: {
                                  ...prev.customDesign,
                                  galleryPhotoShape: nextShape,
                                },
                              }));
                              showDragToast('Đã đổi hình dáng khung ảnh Album!');
                              if (isDesktopViewport) {
                                window.setTimeout(() => scrollActivePreviewToSection('gallery'), 60);
                              }
                            }}
                            onChangeTransition={(nextTransition) => {
                              updateDraft((prev) => ({
                                ...prev,
                                customDesign: {
                                  ...prev.customDesign,
                                  galleryTransition: nextTransition,
                                },
                              }));
                              showDragToast('Đã đổi hiệu ứng chuyển cảnh Album!');
                              if (isDesktopViewport) {
                                window.setTimeout(() => scrollActivePreviewToSection('gallery'), 60);
                              }
                            }}
                          />

                          {/* Music Upload & Royalty-Free Library */}
                          <div className="space-y-3 rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] p-3">
                            <OfficialMusicPickerPanel
                              music={draft.music}
                              onChangeMusic={(nextMusic) => {
                                studioMusicMutedRef.current = !nextMusic.enabled;
                                updateDraft((prev) => ({ ...prev, music: nextMusic }));
                              }}
                              previewingTrackId={previewingTrackId}
                              onPreviewStateChange={(id) => {
                                studioMusicMutedRef.current = !id;
                                setPreviewingTrackId(id);
                              }}
                              accentVariant="gold"
                              compact
                            />
                          </div>
                        </div>
                      )}

                      {/* SECTION 5: VIETQR GIFT INFO */}
                      {sec.id === 'vietqr' && (
                        <div className="space-y-4">
                          {/* Primary Bank (Birthday Celebrant or Groom) */}
                          <div className="rounded-xl bg-[#FAF8F5] p-3">
                            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#8F6E2C]">
                              {isDraftBirthday
                                ? `Tài khoản nhận quà sinh nhật (${draft.groom.shortName})`
                                : `Tài khoản Chú Rể (${draft.groom.shortName})`}
                            </p>
                            <div className="space-y-2.5">
                              <div>
                                <label className={labelClass}>Ngân hàng</label>
                                <select
                                  value={draft.bankGroom.bankId}
                                  onChange={(e) => {
                                    const found = VIETNAM_BANKS.find(
                                      (b) => b.id === e.target.value
                                    );
                                    updateDraft((prev) => ({
                                      ...prev,
                                      bankGroom: {
                                        ...prev.bankGroom,
                                        bankId: e.target.value,
                                        bankName: found?.shortName || e.target.value,
                                      },
                                    }));
                                  }}
                                  className={inputClass}
                                >
                                  {VIETNAM_BANKS.map((b) => (
                                    <option key={b.id} value={b.id}>
                                      {b.shortName} ({b.id})
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className={labelClass}>Số tài khoản</label>
                                <input
                                  type="text"
                                  value={draft.bankGroom.accountNumber}
                                  onChange={(e) =>
                                    updateDraft((prev) => ({
                                      ...prev,
                                      bankGroom: {
                                        ...prev.bankGroom,
                                        accountNumber: e.target.value,
                                      },
                                    }))
                                  }
                                  className={inputClass}
                                />
                              </div>
                              <div>
                                <label className={labelClass}>Tên chủ tài khoản (Không dấu)</label>
                                <input
                                  type="text"
                                  value={draft.bankGroom.accountHolder}
                                  onChange={(e) =>
                                    updateDraft((prev) => ({
                                      ...prev,
                                      bankGroom: {
                                        ...prev.bankGroom,
                                        accountHolder: e.target.value.toUpperCase(),
                                      },
                                    }))
                                  }
                                  className={inputClass}
                                />
                              </div>

                              {/* Custom QR Image Upload from Device (Groom / Birthday Celebrant) */}
                              <div className="rounded-xl border border-dashed border-[#C5A059]/60 bg-white p-2.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1F1F1F]">
                                    <QrCode className="h-3.5 w-3.5 text-[#C5A059]" />
                                    <span>Ảnh mã QR từ máy (tùy chọn)</span>
                                  </span>
                                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#1F1F1F] px-2.5 py-1 text-[10px] font-semibold text-[#F5DFA9] transition hover:bg-[#333]">
                                    <Upload className="h-3 w-3" />
                                    <span>
                                      {draft.bankGroom.customQrImageUrl ? 'Đổi ảnh QR' : 'Tải ảnh QR'}
                                    </span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      onChange={(e) =>
                                        void handleFileUpload(e, (url) =>
                                          updateDraft((prev) => ({
                                            ...prev,
                                            bankGroom: {
                                              ...prev.bankGroom,
                                              customQrImageUrl: url,
                                            },
                                          }))
                                        )
                                      }
                                    />
                                  </label>
                                </div>
                                {draft.bankGroom.customQrImageUrl ? (
                                  <div className="mt-2 flex items-center gap-2.5 rounded-lg bg-[#FAF8F5] p-2">
                                    <img
                                      src={draft.bankGroom.customQrImageUrl}
                                      alt="Ảnh QR đã tải lên"
                                      className="h-14 w-14 shrink-0 rounded-lg border border-[#E6DDD3] bg-white object-contain p-0.5"
                                    />
                                    <div className="min-w-0 flex-1">
                                      <p className="text-[10px] font-semibold text-emerald-700">
                                        Đang hiển thị ảnh QR tải từ máy
                                      </p>
                                      <p className="mt-0.5 text-[9.5px] text-[#6B645C]">
                                        Khách mở hộp quà sẽ thấy ngay ảnh mã QR này.
                                      </p>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateDraft((prev) => ({
                                            ...prev,
                                            bankGroom: {
                                              ...prev.bankGroom,
                                              customQrImageUrl: undefined,
                                            },
                                          }))
                                        }
                                        className="mt-1 inline-flex cursor-pointer items-center gap-1 text-[10px] font-semibold text-rose-600 hover:underline"
                                      >
                                        <Trash2 className="h-3 w-3" /> Xóa (dùng VietQR tự động)
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <p className="mt-1 text-[10px] leading-relaxed text-[#6B645C]">
                                    Hỗ trợ tải ảnh QR Ngân hàng, MoMo, ZaloPay... Nếu bỏ trống, hệ thống tự tạo mã VietQR theo STK ở trên.
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Bride Bank (Wedding mode only — Birthday uses single recipient VietQR) */}
                          {!isDraftBirthday && (
                          <div className="rounded-xl bg-[#FAF8F5] p-3">
                            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#8B1E24]">
                              Tài khoản Cô Dâu ({draft.bride.shortName})
                            </p>
                            <div className="space-y-2.5">
                              <div>
                                <label className={labelClass}>Ngân hàng</label>
                                <select
                                  value={draft.bankBride.bankId}
                                  onChange={(e) => {
                                    const found = VIETNAM_BANKS.find(
                                      (b) => b.id === e.target.value
                                    );
                                    updateDraft((prev) => ({
                                      ...prev,
                                      bankBride: {
                                        ...prev.bankBride,
                                        bankId: e.target.value,
                                        bankName: found?.shortName || e.target.value,
                                      },
                                    }));
                                  }}
                                  className={inputClass}
                                >
                                  {VIETNAM_BANKS.map((b) => (
                                    <option key={b.id} value={b.id}>
                                      {b.shortName} ({b.id})
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className={labelClass}>Số tài khoản</label>
                                <input
                                  type="text"
                                  value={draft.bankBride.accountNumber}
                                  onChange={(e) =>
                                    updateDraft((prev) => ({
                                      ...prev,
                                      bankBride: {
                                        ...prev.bankBride,
                                        accountNumber: e.target.value,
                                      },
                                    }))
                                  }
                                  className={inputClass}
                                />
                              </div>
                              <div>
                                <label className={labelClass}>Tên chủ tài khoản (Không dấu)</label>
                                <input
                                  type="text"
                                  value={draft.bankBride.accountHolder}
                                  onChange={(e) =>
                                    updateDraft((prev) => ({
                                      ...prev,
                                      bankBride: {
                                        ...prev.bankBride,
                                        accountHolder: e.target.value.toUpperCase(),
                                      },
                                    }))
                                  }
                                  className={inputClass}
                                />
                              </div>

                              {/* Custom QR Image Upload from Device (Bride) */}
                              <div className="rounded-xl border border-dashed border-[#8B1E24]/45 bg-white p-2.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1F1F1F]">
                                    <QrCode className="h-3.5 w-3.5 text-[#8B1E24]" />
                                    <span>Ảnh mã QR từ máy (tùy chọn)</span>
                                  </span>
                                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#8B1E24] px-2.5 py-1 text-[10px] font-semibold text-white transition hover:brightness-110">
                                    <Upload className="h-3 w-3" />
                                    <span>
                                      {draft.bankBride.customQrImageUrl ? 'Đổi ảnh QR' : 'Tải ảnh QR'}
                                    </span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      onChange={(e) =>
                                        void handleFileUpload(e, (url) =>
                                          updateDraft((prev) => ({
                                            ...prev,
                                            bankBride: {
                                              ...prev.bankBride,
                                              customQrImageUrl: url,
                                            },
                                          }))
                                        )
                                      }
                                    />
                                  </label>
                                </div>
                                {draft.bankBride.customQrImageUrl ? (
                                  <div className="mt-2 flex items-center gap-2.5 rounded-lg bg-[#FAF8F5] p-2">
                                    <img
                                      src={draft.bankBride.customQrImageUrl}
                                      alt="Ảnh QR Cô dâu đã tải lên"
                                      className="h-14 w-14 shrink-0 rounded-lg border border-[#E6DDD3] bg-white object-contain p-0.5"
                                    />
                                    <div className="min-w-0 flex-1">
                                      <p className="text-[10px] font-semibold text-emerald-700">
                                        Đang hiển thị ảnh QR tải từ máy
                                      </p>
                                      <p className="mt-0.5 text-[9.5px] text-[#6B645C]">
                                        Khách chọn tab Cô dâu sẽ thấy ngay ảnh mã QR này.
                                      </p>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateDraft((prev) => ({
                                            ...prev,
                                            bankBride: {
                                              ...prev.bankBride,
                                              customQrImageUrl: undefined,
                                            },
                                          }))
                                        }
                                        className="mt-1 inline-flex cursor-pointer items-center gap-1 text-[10px] font-semibold text-rose-600 hover:underline"
                                      >
                                        <Trash2 className="h-3 w-3" /> Xóa (dùng VietQR tự động)
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <p className="mt-1 text-[10px] leading-relaxed text-[#6B645C]">
                                    Hỗ trợ tải ảnh QR Ngân hàng, MoMo, ZaloPay... Nếu bỏ trống, hệ thống tự tạo mã VietQR theo STK ở trên.
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                          )}
                        </div>
                      )}

                      {/* SECTION 6: GUESTS RSVP & EXCEL EXPORT (VIP FEATURE) */}
                      {sec.id === 'guests' && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-3 gap-2 text-center">
                            <div className="rounded-xl bg-[#FAF8F5] p-2.5">
                              <p className="font-serif text-lg font-semibold text-[#1F1F1F]">
                                {attendingRsvps.length}
                              </p>
                              <p className="text-[10px] text-[#6B645C]">Sẽ tham dự</p>
                            </div>
                            <div className="rounded-xl bg-[#FAF8F5] p-2.5">
                              <p className="font-serif text-lg font-semibold text-[#C5A059]">
                                {totalGuestsCount}
                              </p>
                              <p className="text-[10px] text-[#6B645C]">Tổng số khách</p>
                            </div>
                            <div className="rounded-xl bg-[#FAF8F5] p-2.5">
                              <p className="font-serif text-lg font-semibold text-[#8B1E24]">
                                {currentWishes.length}
                              </p>
                              <p className="text-[10px] text-[#6B645C]">
                                {isDraftBirthday ? 'Lời chúc sinh nhật' : 'Lời chúc phúc'}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={handleExportExcel}
                            className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition ${
                              isVip
                                ? 'bg-[#1F1F1F] text-white hover:bg-[#333333]'
                                : 'border border-[#C5A059] bg-[#F3ECE7] text-[#8F6E2C] hover:bg-[#C5A059] hover:text-white'
                            }`}
                          >
                            {isVip ? (
                              <Download className="h-3.5 w-3.5 text-[#C5A059]" />
                            ) : (
                              <Lock className="h-3.5 w-3.5" />
                            )}
                            <span>
                              {isVip
                                ? 'Xuất danh sách khách mời (Excel)'
                                : 'Xuất file Excel khách mời (VIP)'}
                            </span>
                          </button>

                          <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
                            {currentRsvps.length === 0 ? (
                              <p className="rounded-xl border border-dashed border-[#E6DDD3] bg-[#FAF8F5] px-3 py-4 text-center text-xs leading-relaxed text-[#6B645C]">
                                Chưa có khách mời xác nhận. Khi khách điền biểu mẫu trên thiệp,
                                danh sách thực tế sẽ tự động hiển thị tại đây.
                              </p>
                            ) : (
                              currentRsvps.map((r) => (
                                <div
                                  key={r.id}
                                  className="rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] p-2.5 text-xs"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-[#1F1F1F]">
                                      {r.guestName}
                                    </span>
                                    <span
                                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                        r.status === 'attending'
                                          ? 'bg-emerald-100 text-emerald-700'
                                          : 'bg-neutral-200 text-neutral-700'
                                      }`}
                                    >
                                      {r.status === 'attending'
                                        ? `${r.guestCount} khách`
                                        : 'Bận'}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-[10px] text-[#6B645C]">
                                    {isDraftBirthday
                                      ? r.side === 'groom'
                                        ? 'Bạn bè / Đồng nghiệp'
                                        : 'Gia đình / Người thân'
                                      : r.side === 'groom'
                                        ? 'Nhà Trai'
                                        : 'Nhà Gái'}{' '}
                                    • {r.phone}
                                  </p>
                                  {r.note && (
                                    <p className="mt-1 text-[11px] italic text-[#4A443E]">
                                      “{r.note}”
                                    </p>
                                  )}
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      )}

                      {/* 7. VIP EXCLUSIVE POWER FEATURES */}
                      {sec.id === 'vip' && (
                        <VipFeaturesPanel
                          card={draft}
                          isVip={isVip}
                          onUpdateCustomDesign={updateCustomDesign}
                          onOpenVipUpgrade={(featureName) => openVipPrompt(featureName)}
                          onEnableVipPreview={() => {
                            if (!isVip && previewTierOverride !== 'vip') {
                              setPreviewTierOverride('vip');
                            }
                          }}
                        />
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          </div>
        </aside>

        {/* RIGHT PANEL: ALWAYS-VISIBLE LIVE INTERACTIVE CANVAS (MOBILE FULL-SCREEN + DESKTOP SPLIT-SCREEN) */}
        <main
          ref={previewStageRef}
          className="relative flex h-full min-h-0 flex-col items-center overflow-hidden bg-studio-dots lg:p-3"
        >
          {/* Canvas Zoom + Undo/Redo + Quick Add + Built-in Block Drag/Resize Toolbar */}
          <div className="z-20 flex w-full max-w-5xl shrink-0 items-center justify-between gap-1.5 border-b border-[#E6DDD3] bg-white/95 px-2.5 py-1.5 backdrop-blur sm:gap-2 sm:px-3 lg:mb-2 lg:rounded-full lg:border lg:px-4">
            <div data-tour="drag-toolbar" className="flex min-w-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setPreviewEnvelopeOpen(true);
                  setBlockEditEnabled((v) => {
                    if (v) {
                      setSelectedSubElement(null);
                      setEditingSlotId(null);
                      setSelectedCanvasId(null);
                      setSelectedBlockId(null);
                    }
                    return !v;
                  });
                }}
                className={`inline-flex min-w-0 cursor-pointer items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition sm:gap-1.5 sm:py-1 ${
                  blockEditEnabled
                    ? 'bg-[#7C3AED] text-white shadow-sm hover:bg-[#6D28D9]'
                    : 'border border-[#E6DDD3] bg-[#FAF8F5] text-[#6B645C] hover:border-[#7C3AED] hover:text-[#6D28D9]'
                }`}
              >
                <Move className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {blockEditEnabled ? 'Đang Kéo thả' : 'Bật Kéo thả'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setQuickAddSheetOpen((v) => !v);
                  setInlineStyleEditorOpen(false);
                }}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                  quickAddSheetOpen
                    ? 'border-[#C5A059] bg-[#C5A059] text-white'
                    : 'border-[#C5A059]/60 bg-[#FFFBF2] text-[#8F6E2C] hover:bg-[#C5A059] hover:text-white'
                }`}
                title="Thêm nhanh chữ hoặc icon trực tiếp lên thiệp"
              >
                <Plus className="h-3 w-3" />
                <span className="hidden sm:inline">Thêm nhanh</span>
                <span className="sm:hidden">Thêm</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (previewEnvelopeOpen) {
                    handleReplayOpeningAnimation();
                  } else {
                    setPreviewEnvelopeOpen(true);
                  }
                }}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                  !previewEnvelopeOpen
                    ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                    : 'border-[#DDD6FE] bg-[#F5F3FF] text-[#6D28D9] hover:bg-[#7C3AED] hover:text-white'
                }`}
                title={
                  previewEnvelopeOpen
                    ? 'Đóng phong bì để xem thử hiệu ứng mở thiệp'
                    : 'Mở thiệp để tiếp tục chỉnh sửa nội dung'
                }
              >
                <Sparkles className="h-3 w-3" />
                <span className="hidden md:inline">
                  {previewEnvelopeOpen ? 'Xem phong bì' : 'Mở thiệp'}
                </span>
              </button>

              {/* Undo / Redo Buttons */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={undoCount === 0}
                  onClick={handleUndoDesign}
                  title="Hoàn tác (Ctrl+Z)"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#E6DDD3] bg-white text-[#1F1F1F] transition hover:border-[#C5A059] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={redoCount === 0}
                  onClick={handleRedoDesign}
                  title="Làm lại (Ctrl+Y)"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#E6DDD3] bg-white text-[#1F1F1F] transition hover:border-[#C5A059] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Redo2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
              <span className="hidden text-[10px] font-medium text-[#6B645C] sm:inline">
                Thu phóng:
              </span>
              <button
                type="button"
                onClick={() =>
                  setPreviewZoom((z) => Math.max(0.5, Math.round((z - 0.1) * 10) / 10))
                }
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#E6DDD3] bg-white text-[#1F1F1F] hover:border-[#C5A059]"
                title="Thu nhỏ thiệp"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPreviewZoom(1)}
                className="min-w-[44px] cursor-pointer rounded-full border border-[#E6DDD3] bg-[#FAF8F5] px-2 py-1 text-[11px] font-semibold tabular-nums text-[#1F1F1F] hover:border-[#C5A059]"
                title="Đặt lại 100%"
              >
                {Math.round(previewZoom * 100)}%
              </button>
              <button
                type="button"
                onClick={() =>
                  setPreviewZoom((z) => Math.min(1.5, Math.round((z + 0.1) * 10) / 10))
                }
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#E6DDD3] bg-white text-[#1F1F1F] hover:border-[#C5A059]"
                title="Phóng to thiệp"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Floating Toast Notification (Absolute positioned — ZERO layout shift!) */}
          {dragModeToast && (
            <div className="pointer-events-none absolute left-1/2 top-14 z-50 flex max-w-[92%] -translate-x-1/2 items-center gap-2 rounded-full border border-[#7C3AED]/45 bg-[#1E1B2E]/95 px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-xl backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#C4B5FD]" />
              <span className="truncate">{dragModeToast}</span>
            </div>
          )}

          {/* Floating Desktop Helper Pill (Absolute bottom — ZERO layout shift!) */}
          {blockEditEnabled &&
            previewEnvelopeOpen &&
            !selectedSubElement &&
            !selectedCanvasElement &&
            !quickAddSheetOpen &&
            hiddenSubElementsCount === 0 && (
              <div className="pointer-events-none absolute bottom-3 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#DDD6FE] bg-white/92 px-3.5 py-1 text-[11px] font-medium text-[#5B21B6] shadow-sm backdrop-blur lg:inline-flex">
                <Sparkles className="h-3 w-3 shrink-0 text-[#7C3AED]" />
                <span>
                  Bấm vào <strong>bất kỳ chữ hoặc sticker nào</strong> trên thiệp để sửa trực tiếp
                </span>
              </div>
            )}

          {/* Mobile 1-Tap Section Jump Bar (< lg) — Jump cleanly across any layout while editing */}
          {!isDesktopViewport && previewEnvelopeOpen && (
            <div className="no-scrollbar flex shrink-0 items-center gap-1.5 overflow-x-auto border-b border-[#EFE6DA] bg-white/95 px-2.5 py-1.5 lg:hidden">
              {(
                [
                  { id: 'hero', label: 'Bìa' },
                  { id: 'countdown', label: 'Lịch' },
                  { id: 'couple', label: isDraftBirthday ? 'Nhân vật' : 'Cặp đôi' },
                  { id: 'story', label: isDraftBirthday ? 'Lời mời' : 'Chuyện tình' },
                  { id: 'events', label: 'Sự kiện' },
                  { id: 'gallery', label: 'Album' },
                  { id: 'rsvp', label: 'RSVP' },
                  { id: 'gift', label: isDraftBirthday ? 'Quà tặng' : 'Mừng cưới' },
                ] as Array<{ id: 'hero' | CardSectionKey; label: string }>
              )
                .filter(
                  (item) =>
                    item.id === 'hero' ||
                    !(draft.customDesign?.hiddenSections || []).includes(item.id)
                )
                .map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollMobilePreviewToSection(item.id)}
                    className={`shrink-0 cursor-pointer rounded-full border px-2.5 py-1 text-[10.5px] font-semibold transition ${
                      selectedBlockId === item.id
                        ? 'border-[#C5A059] bg-[#1F1F1F] text-[#F5DFA9]'
                        : 'border-[#E6DDD3] bg-[#FAF8F5] text-[#5C544D] active:bg-[#EFE6DA]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
            </div>
          )}

          {/* On real mobile/tablet (< lg), stretch fluidly with zoom scale & full-card live drag */}
          {!isDesktopViewport && (
            <div
              ref={mobileCardScrollRef}
              data-tour="mobile-preview-stage"
              style={{ WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' }}
              className="relative min-h-0 flex-1 w-full overflow-y-auto overflow-x-hidden overscroll-y-contain lg:hidden"
            >
              <div
                style={
                  previewZoom !== 1
                    ? { transform: `scale(${previewZoom})`, transformOrigin: 'top center' }
                    : undefined
                }
                className="mx-auto min-h-full w-full max-w-[440px] shadow-md"
              >
                <WeddingCardView
                  card={previewCard}
                  isPreview
                  isMobileFrame
                  guestName={previewCard.customDesign?.vipGuestPreviewName || undefined}
                  envelopeOpenExternal={previewEnvelopeOpen}
                  onEnvelopeOpenChange={setPreviewEnvelopeOpen}
                  canvasOverlay={canvasOverlay}
                  blockControls={blockControls}
                  subElementControls={subElementControls}
                  animationReplayNonce={animationReplayNonce}
                  scrollContainerRef={mobileCardScrollRef}
                  onCalendarDateChange={handleCalendarDirectDateChange}
                  onSelectImageAsset={handleSelectImageAsset}
                />
              </div>
            </div>
          )}

          {/* 1-Tap Quick-Add Floating Panel (Absolute positioned — ZERO layout shift!) */}
          <AnimatePresence>
            {quickAddSheetOpen && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.16 }}
                className="absolute inset-x-0 bottom-14 z-40 w-full border-t border-[#C5A059]/45 bg-white/98 px-3.5 py-3 shadow-[0_-14px_36px_rgba(0,0,0,0.14)] lg:bottom-4 lg:left-1/2 lg:inset-x-auto lg:max-w-xl lg:-translate-x-1/2 lg:rounded-2xl lg:border lg:backdrop-blur-md"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex rounded-full bg-[#FAF8F5] p-0.5 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setQuickAddTab('sticker')}
                      className={`cursor-pointer rounded-full px-3 py-1 transition ${
                        quickAddTab === 'sticker'
                          ? 'bg-[#1F1F1F] text-[#E8CFA0]'
                          : 'text-[#6B645C]'
                      }`}
                    >
                      Icon &amp; Sticker
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuickAddTab('text')}
                      className={`cursor-pointer rounded-full px-3 py-1 transition ${
                        quickAddTab === 'text'
                          ? 'bg-[#1F1F1F] text-[#E8CFA0]'
                          : 'text-[#6B645C]'
                      }`}
                    >
                      Câu chữ kéo thả
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E6DDD3] bg-[#FAF8F5] px-2.5 py-1 text-[10px] font-semibold text-[#8F6E2C] hover:border-[#C5A059]">
                      <Upload className="h-3 w-3" />
                      <span>+ Ảnh</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleUploadCanvasStickerImage}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setQuickAddSheetOpen(false)}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#FAF8F5] text-[#6B645C] hover:text-[#1F1F1F]"
                      aria-label="Đóng bảng thêm nhanh"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {quickAddTab === 'sticker' ? (
                  <div className="mt-2.5">
                    <div className="no-scrollbar mb-2 flex gap-1 overflow-x-auto pb-0.5">
                      {(
                        [
                          { id: 'icons', label: 'Icon rời ✨' },
                          { id: 'all', label: 'Tất cả' },
                          { id: 'genz', label: 'Gen Z 🔥' },
                          { id: 'cartoon', label: 'Hoạt hình' },
                          { id: 'floral', label: 'Hoa lá' },
                          { id: 'royal', label: 'Song Hỷ' },
                          { id: 'birthday', label: 'Sinh nhật' },
                        ] as { id: StickerCategory; label: string }[]
                      ).map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setQuickAddStickerCat(cat.id)}
                          className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                            quickAddStickerCat === cat.id
                              ? 'bg-[#C5A059] text-white'
                              : 'border border-[#E6DDD3] bg-[#FAF8F5] text-[#6B645C]'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                    <div className="grid max-h-40 grid-cols-4 gap-1.5 overflow-y-auto pr-0.5 sm:grid-cols-6">
                      {WEDDING_STICKER_PACK.filter(
                        (s) => quickAddStickerCat === 'all' || s.category === quickAddStickerCat
                      ).map((sticker) => (
                        <button
                          key={sticker.id}
                          type="button"
                          onClick={() =>
                            handleQuickAddCanvasElement({
                              kind: 'sticker',
                              content: sticker.id,
                              scale: 1,
                              rotation: 0,
                            })
                          }
                          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] p-1.5 transition hover:border-[#C5A059] hover:bg-white"
                        >
                          <img
                            src={sticker.dataUri}
                            alt={sticker.label}
                            loading="lazy"
                            className="h-10 w-10 object-contain"
                          />
                          <span className="mt-0.5 w-full truncate text-center text-[8px] font-medium text-[#6B645C]">
                            {sticker.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="mt-2.5 space-y-2">
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={quickAddTextInput}
                        onChange={(e) => setQuickAddTextInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && quickAddTextInput.trim()) {
                            e.preventDefault();
                            handleQuickAddCanvasElement({
                              kind: 'text',
                              content: quickAddTextInput.trim(),
                              scale: 1,
                              rotation: 0,
                              color: '#1F1F1F',
                              bgColor: '#FFFFFF',
                              fontFamily: 'dancing-script',
                              fontWeight: 'bold',
                            });
                            setQuickAddTextInput('');
                          }
                        }}
                        placeholder="Nhập chữ muốn dán lên thiệp..."
                        className="min-w-0 flex-1 rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] px-3 py-2 text-xs text-[#1F1F1F] outline-none focus:border-[#C5A059] focus:bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!quickAddTextInput.trim()) return;
                          handleQuickAddCanvasElement({
                            kind: 'text',
                            content: quickAddTextInput.trim(),
                            scale: 1,
                            rotation: 0,
                            color: '#1F1F1F',
                            bgColor: '#FFFFFF',
                            fontFamily: 'dancing-script',
                            fontWeight: 'bold',
                          });
                          setQuickAddTextInput('');
                        }}
                        className="shrink-0 cursor-pointer rounded-xl bg-[#1F1F1F] px-3.5 py-2 text-xs font-semibold text-[#E8CFA0]"
                      >
                        + Dán
                      </button>
                    </div>
                    <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
                      {[
                        'Save The Date 💍',
                        'Hết ế rồi mấy ní ơi!',
                        'Chốt đơn — Không đổi trả ✅',
                        'Mãi Bên Nhau Nhé 💖',
                        '10 điểm không có nhưng 💯',
                      ].map((txt) => (
                        <button
                          key={txt}
                          type="button"
                          onClick={() =>
                            handleQuickAddCanvasElement({
                              kind: 'text',
                              content: txt,
                              scale: 1,
                              rotation: -4,
                              color: '#8B1E24',
                              bgColor: '#FFFDF7',
                              fontFamily: 'dancing-script',
                              fontWeight: 'bold',
                            })
                          }
                          className="shrink-0 cursor-pointer rounded-full border border-[#E6DDD3] bg-[#FAF8F5] px-2.5 py-1 text-[10px] font-semibold text-[#1F1F1F] hover:border-[#C5A059]"
                        >
                          + {txt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Unified Floating Studio Contextual Dock (Absolute bottom on BOTH Mobile & Desktop — ZERO Canvas Jitter!) */}
          {selectedSubElement && activeSubOverride && (
            <div className="pb-safe pointer-events-auto absolute inset-x-0 bottom-0 z-40 lg:bottom-4 lg:inset-x-auto lg:left-1/2 lg:-translate-x-1/2 lg:pb-0">
              <StudioFormatToolbar
                selectedMeta={selectedSubElement}
                override={activeSubOverride}
                onUpdate={subElementControls.onUpdate}
                onReset={subElementControls.onReset}
                onStartInlineEdit={() => setEditingSlotId(selectedSubElement.slotId)}
                onHide={() => {
                  subElementControls.onUpdate(selectedSubElement.slotId, { hidden: true });
                  setSelectedSubElement(null);
                  setEditingSlotId(null);
                  showDragToast('Đã ẩn chữ/ô này — Bấm "Hiện lại" bất cứ lúc nào!');
                }}
                onClose={() => {
                  setSelectedSubElement(null);
                  setEditingSlotId(null);
                }}
              />
            </div>
          )}

          {/* Floating Restore Hidden Elements Pill (Absolute positioned — ZERO layout shift!) */}
          {hiddenSubElementsCount > 0 && !selectedSubElement && (
            <div className="pointer-events-auto absolute bottom-16 left-1/2 z-30 -translate-x-1/2 lg:bottom-4">
              <button
                type="button"
                onClick={handleRestoreAllHiddenSubElements}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#7C3AED]/45 bg-white/95 px-3.5 py-1.5 text-[11px] font-semibold text-[#6D28D9] shadow-md backdrop-blur hover:bg-[#F5F3FF]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Hiện lại {hiddenSubElementsCount} chữ / ô đã ẩn</span>
              </button>
            </div>
          )}

          {/* Single-Screen Mobile Bottom Studio Dock (< lg) — Keeps stable height slot so scroll never jumps */}
          <div
            className={`pb-safe z-30 w-full max-w-full shrink-0 overflow-x-hidden border-t border-[#E6DDD3] bg-white/98 px-2.5 pt-2 shadow-[0_-10px_28px_rgba(0,0,0,0.08)] backdrop-blur-md lg:hidden ${
              selectedSubElement ? 'invisible pointer-events-none' : ''
            }`}
          >
            {selectedCanvasElement ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="truncate font-bold text-[#8F6E2C]">
                    Đang chọn:{' '}
                    {selectedCanvasElement.kind === 'text'
                      ? `“${selectedCanvasElement.content.slice(0, 20)}”`
                      : selectedCanvasElement.kind === 'image'
                        ? 'Ảnh kéo thả'
                        : 'Icon / Sticker'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCanvasId(null);
                      setInlineStyleEditorOpen(false);
                    }}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-semibold text-white"
                  >
                    <Check className="h-3 w-3" /> Xong
                  </button>
                </div>

                {/* Inline Live Text, Font & Color Editor right over the card! */}
                {selectedCanvasElement.kind === 'text' && inlineStyleEditorOpen && (
                  <div className="space-y-2 rounded-2xl border border-[#EFE6DA] bg-[#FDFBF8] p-2.5">
                    <input
                      type="text"
                      value={selectedCanvasElement.content}
                      onChange={(e) =>
                        canvasOverlay.onUpdateElement?.(selectedCanvasElement.id, {
                          content: e.target.value,
                        })
                      }
                      placeholder="Sửa nội dung câu chữ..."
                      className="w-full rounded-xl border border-[#E6DDD3] bg-white px-3 py-1.5 text-xs font-medium text-[#1F1F1F] outline-none focus:border-[#C5A059]"
                    />
                    <div className="no-scrollbar flex items-center gap-1 overflow-x-auto pb-0.5">
                      {CARD_FONT_OPTIONS.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() =>
                            canvasOverlay.onUpdateElement?.(selectedCanvasElement.id, {
                              fontFamily: f.id,
                            })
                          }
                          style={{ fontFamily: f.cssFamily }}
                          className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[11px] transition ${
                            (selectedCanvasElement.fontFamily || 'dancing-script') === f.id
                              ? 'bg-[#1F1F1F] text-[#F5DFA9]'
                              : 'border border-[#E6DDD3] bg-white text-[#2C2420]'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-semibold text-[#756A61]">Màu chữ:</span>
                        {['#1F1F1F', '#FFFFFF', '#8B1E24', '#C5A059', '#EC4899', '#0284C7'].map(
                          (col) => (
                            <button
                              key={col}
                              type="button"
                              onClick={() =>
                                canvasOverlay.onUpdateElement?.(selectedCanvasElement.id, {
                                  color: col,
                                })
                              }
                              style={{ backgroundColor: col }}
                              className={`h-5 w-5 cursor-pointer rounded-full border ${
                                selectedCanvasElement.color === col
                                  ? 'scale-110 border-[#C5A059] ring-2 ring-[#C5A059]/40'
                                  : 'border-black/20'
                              }`}
                              aria-label={`Chọn màu ${col}`}
                            />
                          )
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          canvasOverlay.onUpdateElement?.(selectedCanvasElement.id, {
                            transparentBg: !selectedCanvasElement.transparentBg,
                          })
                        }
                        className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                          selectedCanvasElement.transparentBg
                            ? 'bg-[#C5A059] text-white'
                            : 'border border-[#E6DDD3] bg-white text-[#6B645C]'
                        }`}
                      >
                        {selectedCanvasElement.transparentBg ? 'Nền: Trong suốt' : 'Nền: Khung thẻ'}
                      </button>
                    </div>
                  </div>
                )}

                <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
                  {selectedCanvasElement.kind === 'text' && (
                    <button
                      type="button"
                      onClick={() => setInlineStyleEditorOpen((v) => !v)}
                      className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border px-3 text-[11px] font-semibold ${
                        inlineStyleEditorOpen
                          ? 'border-[#C5A059] bg-[#1F1F1F] text-[#F5DFA9]'
                          : 'border-[#C5A059] bg-[#FFFBF2] text-[#8F6E2C]'
                      }`}
                    >
                      <Type className="h-3.5 w-3.5" /> Sửa chữ &amp; Font
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      canvasOverlay.onUpdateElement?.(selectedCanvasElement.id, { x: 50 })
                    }
                    className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[#E6DDD3] bg-[#FAF8F5] px-2.5 text-[11px] font-semibold text-[#1F1F1F]"
                    title="Căn giữa ngang"
                  >
                    <AlignCenterHorizontal className="h-3.5 w-3.5 text-[#C5A059]" /> Căn giữa
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      canvasOverlay.onResizeElement?.(
                        selectedCanvasElement.id,
                        Math.max(0.45, Math.round((selectedCanvasElement.scale - 0.15) * 100) / 100)
                      )
                    }
                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E6DDD3] bg-[#FAF8F5] text-[#1F1F1F]"
                    title="Thu nhỏ"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[38px] shrink-0 text-center text-[11px] font-semibold tabular-nums text-[#1F1F1F]">
                    {Math.round(selectedCanvasElement.scale * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      canvasOverlay.onResizeElement?.(
                        selectedCanvasElement.id,
                        Math.min(2.6, Math.round((selectedCanvasElement.scale + 0.15) * 100) / 100)
                      )
                    }
                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E6DDD3] bg-[#FAF8F5] text-[#1F1F1F]"
                    title="Phóng to"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      canvasOverlay.onUpdateElement?.(selectedCanvasElement.id, {
                        rotation:
                          selectedCanvasElement.rotation >= 30
                            ? -30
                            : selectedCanvasElement.rotation + 10,
                      })
                    }
                    className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[#E6DDD3] bg-[#FAF8F5] px-2.5 text-[11px] font-semibold text-[#1F1F1F]"
                    title="Xoay nhẹ"
                  >
                    <RotateCw className="h-3.5 w-3.5 text-[#C5A059]" /> Xoay
                  </button>
                  {selectedCanvasElement.kind !== 'text' && (
                    <button
                      type="button"
                      onClick={() =>
                        canvasOverlay.onUpdateElement?.(selectedCanvasElement.id, {
                          flipX: !selectedCanvasElement.flipX,
                        })
                      }
                      className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[#E6DDD3] bg-[#FAF8F5] px-2.5 text-[11px] font-semibold text-[#1F1F1F]"
                    >
                      <FlipHorizontal2 className="h-3.5 w-3.5 text-[#C5A059]" /> Lật
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDuplicateCanvasElement(selectedCanvasElement.id)}
                    className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[#E6DDD3] bg-[#FAF8F5] px-2.5 text-[11px] font-semibold text-[#1F1F1F]"
                  >
                    <Copy className="h-3.5 w-3.5 text-[#C5A059]" /> Nhân bản
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      canvasOverlay.onUpdateElement?.(selectedCanvasElement.id, {
                        locked: !selectedCanvasElement.locked,
                      })
                    }
                    className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[11px] font-semibold ${
                      selectedCanvasElement.locked
                        ? 'border-amber-400 bg-amber-100 text-amber-900'
                        : 'border-[#E6DDD3] bg-[#FAF8F5] text-[#1F1F1F]'
                    }`}
                  >
                    {selectedCanvasElement.locked ? (
                      <>
                        <Unlock className="h-3.5 w-3.5" /> Mở khóa
                      </>
                    ) : (
                      <>
                        <Lock className="h-3.5 w-3.5" /> Khóa
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => canvasOverlay.onDeleteElement?.(selectedCanvasElement.id)}
                    className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-rose-50 px-2.5 text-[11px] font-semibold text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Xóa
                  </button>
                </div>
              </div>
            ) : activeMobileBlockId && blockEditEnabled ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="truncate font-bold text-[#8F6E2C]">
                    Khối:{' '}
                    {activeMobileBlockId === 'hero'
                      ? 'Bìa Thiệp Chính'
                      : getSectionLabel(activeMobileBlockId, isDraftBirthday).title}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedBlockId(null)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-semibold text-white"
                  >
                    <Check className="h-3 w-3" /> Xong
                  </button>
                </div>
                <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  {activeMobileBlockId !== 'hero' && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          blockControls.onMoveSectionStep?.(activeMobileBlockId, -1)
                        }
                        className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[#E6DDD3] bg-[#FAF8F5] px-2.5 text-[11px] font-semibold text-[#1F1F1F]"
                      >
                        <ArrowUp className="h-3.5 w-3.5 text-[#C5A059]" /> Lên
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          blockControls.onMoveSectionStep?.(activeMobileBlockId, 1)
                        }
                        className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[#E6DDD3] bg-[#FAF8F5] px-2.5 text-[11px] font-semibold text-[#1F1F1F]"
                      >
                        <ArrowDown className="h-3.5 w-3.5 text-[#C5A059]" /> Xuống
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      blockControls.onUpdateTransform(activeMobileBlockId, {
                        ...activeMobileBlockTransform,
                        scale: Math.max(
                          0.65,
                          Math.round((activeMobileBlockTransform.scale - 0.05) * 100) / 100
                        ),
                      })
                    }
                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E6DDD3] bg-[#FAF8F5] text-[#1F1F1F]"
                    title="Thu nhỏ khối"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[38px] shrink-0 text-center text-[11px] font-semibold tabular-nums text-[#1F1F1F]">
                    {Math.round(activeMobileBlockTransform.scale * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      blockControls.onUpdateTransform(activeMobileBlockId, {
                        ...activeMobileBlockTransform,
                        scale: Math.min(
                          1.35,
                          Math.round((activeMobileBlockTransform.scale + 0.05) * 100) / 100
                        ),
                      })
                    }
                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E6DDD3] bg-[#FAF8F5] text-[#1F1F1F]"
                    title="Phóng to khối"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => blockControls.onResetTransform(activeMobileBlockId)}
                    className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 text-[11px] font-semibold text-rose-600"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Đặt lại
                  </button>
                </div>
              </div>
            ) : (
              <div data-tour="mobile-bottom-dock" className="grid grid-cols-4 gap-1.5 pb-1">
                <button
                  type="button"
                  onClick={() => {
                    setQuickAddTab('text');
                    setQuickAddSheetOpen((v) => (quickAddTab === 'text' ? !v : true));
                  }}
                  className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border py-1.5 text-[10px] font-semibold transition ${
                    quickAddSheetOpen && quickAddTab === 'text'
                      ? 'border-[#C5A059] bg-[#1F1F1F] text-[#F5DFA9]'
                      : 'border-[#EFE6DA] bg-[#FDFBF8] text-[#2C2420]'
                  }`}
                >
                  <Type className="h-4 w-4 text-[#C5A059]" />
                  <span>+ Câu chữ</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuickAddTab('sticker');
                    setQuickAddSheetOpen((v) => (quickAddTab === 'sticker' ? !v : true));
                  }}
                  className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border py-1.5 text-[10px] font-semibold transition ${
                    quickAddSheetOpen && quickAddTab === 'sticker'
                      ? 'border-[#C5A059] bg-[#1F1F1F] text-[#F5DFA9]'
                      : 'border-[#EFE6DA] bg-[#FDFBF8] text-[#2C2420]'
                  }`}
                >
                  <Sparkles className="h-4 w-4 text-[#C5A059]" />
                  <span>+ Icon/Ảnh</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPreviewEnvelopeOpen(true);
                    setBlockEditEnabled((v) => !v);
                  }}
                  className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border py-1.5 text-[10px] font-semibold transition ${
                    blockEditEnabled
                      ? 'border-[#C5A059] bg-[#FFFBF2] text-[#8F6E2C]'
                      : 'border-[#EFE6DA] bg-[#FDFBF8] text-[#6B645C]'
                  }`}
                >
                  <Move className="h-4 w-4 text-[#C5A059]" />
                  <span>{blockEditEnabled ? 'Kéo thả: Bật' : 'Kéo thả: Tắt'}</span>
                </button>
                <button
                  type="button"
                  data-tour="mobile-content-btn"
                  onClick={() => {
                    setQuickAddSheetOpen(false);
                    setMobileDrawerOpen(true);
                  }}
                  className="flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border border-[#C5A059] bg-gradient-to-b from-[#C5A059] to-[#A6823D] py-1.5 text-[10px] font-bold text-white shadow-xs"
                >
                  <LayoutTemplate className="h-4 w-4" />
                  <span>Nội dung</span>
                </button>
              </div>
            )}
          </div>

          {/* On Desktop (>= lg), show zoomed mobile bezel or Desktop browser frame */}
          {isDesktopViewport && (
          <div className="hidden min-h-0 flex-1 w-full items-center justify-center overflow-auto lg:flex">
            {previewDevice === 'mobile' ? (
              <div
                data-tour="desktop-preview-frame"
                style={{
                  width: PHONE_FRAME_WIDTH * phoneScale * previewZoom,
                  height: PHONE_FRAME_HEIGHT * phoneScale * previewZoom,
                }}
                className="relative my-auto shrink-0 transition-all duration-150"
              >
                <div
                  style={{
                    width: PHONE_FRAME_WIDTH,
                    height: PHONE_FRAME_HEIGHT,
                    transform: `scale(${phoneScale * previewZoom})`,
                    transformOrigin: 'top left',
                  }}
                  className="flex flex-col rounded-[46px] border-[10px] border-[#1F1F1F] bg-[#1F1F1F] shadow-[0_30px_80px_-15px_rgba(0,0,0,0.35)]"
                >
                  <div className="mx-auto mb-1.5 mt-1 h-4 w-28 shrink-0 rounded-full bg-[#2E2E2E]" />
                  <div
                    ref={desktopPhoneScrollRef}
                    style={{ WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' }}
                    className="relative min-h-0 flex-1 w-full overflow-y-auto overflow-x-hidden overscroll-y-contain rounded-[34px] bg-[#FAF8F5]"
                  >
                    <WeddingCardView
                      card={previewCard}
                      isPreview
                      isMobileFrame
                      guestName={previewCard.customDesign?.vipGuestPreviewName || undefined}
                      envelopeOpenExternal={previewEnvelopeOpen}
                      onEnvelopeOpenChange={setPreviewEnvelopeOpen}
                      canvasOverlay={canvasOverlay}
                      blockControls={blockControls}
                      subElementControls={subElementControls}
                      animationReplayNonce={animationReplayNonce}
                      scrollContainerRef={desktopPhoneScrollRef}
                      onCalendarDateChange={handleCalendarDirectDateChange}
                      onSelectImageAsset={handleSelectImageAsset}
                    />
                  </div>
                </div>
              </div>
            ) : (
              /* Desktop Browser Frame */
              <div
                data-tour="desktop-preview-frame"
                style={
                  previewZoom !== 1
                    ? {
                        transform: `scale(${previewZoom})`,
                        transformOrigin: 'top center',
                      }
                    : undefined
                }
                className="flex h-full w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#D8CEC3] bg-white shadow-2xl transition-transform duration-150"
              >
                <div className="flex shrink-0 items-center justify-between border-b border-[#E6DDD3] bg-[#FAF8F5] px-4 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#E57373]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#FFD54F]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#81C784]" />
                  </div>
                  <div className="rounded-full border border-[#E6DDD3] bg-white px-4 py-1 text-[11px] text-[#6B645C]">
                    thiep2t.id.vn/cuoi/{draft.slug || 'hoang-nam-minh-anh'}
                  </div>
                  <div className="text-[11px] font-semibold text-[#C5A059]">
                    {isVip ? 'VIP' : 'Cơ Bản'}
                  </div>
                </div>
                <div
                  ref={desktopBrowserScrollRef}
                  style={{ WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' }}
                  className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-y-contain"
                >
                  <WeddingCardView
                    card={previewCard}
                    isPreview
                    guestName={previewCard.customDesign?.vipGuestPreviewName || undefined}
                    envelopeOpenExternal={previewEnvelopeOpen}
                    onEnvelopeOpenChange={setPreviewEnvelopeOpen}
                    canvasOverlay={canvasOverlay}
                    blockControls={blockControls}
                    subElementControls={subElementControls}
                    animationReplayNonce={animationReplayNonce}
                    scrollContainerRef={desktopBrowserScrollRef}
                    onCalendarDateChange={handleCalendarDirectDateChange}
                    onSelectImageAsset={handleSelectImageAsset}
                  />
                </div>
              </div>
            )}
          </div>
          )}
        </main>
      </div>

      {/* VIP UPGRADE MODAL */}
      <VipUpgradeModal
        isOpen={vipModalOpen}
        onClose={() => setVipModalOpen(false)}
        highlightFeature={vipHighlight}
        onActivated={() => {
          setPublishError(null);
          setPreviewTierOverride(null);
        }}
      />

      {/* RETAIL EXCLUSIVE PURCHASE MODAL (e.g. T2T-022 Storybook Bear & Bunny 149K) */}
      {activeRetailMeta && (
        <RetailTemplatePurchaseModal
          isOpen={retailBuyModalOpen}
          onClose={() => setRetailBuyModalOpen(false)}
          templateId={activeRetailMeta.id}
          templateName={activeRetailMeta.name}
          templateCode={activeRetailMeta.code}
          priceVnd={activeRetailMeta.retailPriceVnd}
          highlights={activeRetailMeta.highlights}
          cardSlug={draft.slug}
          onPurchased={async () => {
            await refreshUser();
            await refreshPurchasedTemplates();
            setPublishError(null);
          }}
        />
      )}

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />

      {/* PUBLISH SUCCESS MODAL WITH SHARE LINK & QR CODE */}
      <AnimatePresence>
        {publishModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={() => setPublishModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-[#C5A059]/35 bg-[#FAF8F5] p-5 shadow-2xl sm:p-7"
            >
              <button
                type="button"
                onClick={() => setPublishModalOpen(false)}
                className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#6B645C] hover:bg-black/5"
                aria-label="Đóng"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div className="mt-3 flex justify-center">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${
                      isVip
                        ? 'bg-[#1F1F1F] text-[#E8CFA0]'
                        : 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {isVip ? (
                      <>
                        <Crown className="h-3 w-3" />
                        <span>Phiên bản VIP Độc Bản</span>
                      </>
                    ) : (
                      <>
                        <Check className="h-3 w-3" />
                        <span>Bản Miễn phí • Không cần đăng nhập</span>
                      </>
                    )}
                  </span>
                </div>
                <h2 className="mt-2.5 font-serif text-2xl font-semibold text-[#1F1F1F]">
                  Xuất Bản Thiệp Thành Công!
                </h2>
                <p className="mt-1 text-xs text-[#6B645C]">
                  {isDraftBirthday ? (
                    <>
                      Thiệp sinh nhật của <strong>{draft.groom.shortName}</strong> đã sẵn sàng chia sẻ.
                    </>
                  ) : (
                    <>
                      Thiệp cưới của <strong>{draft.groom.shortName}</strong> &amp;{' '}
                      <strong>{draft.bride.shortName}</strong> đã sẵn sàng chia sẻ.
                    </>
                  )}
                </p>
                {publishedSynced ? (
                  <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-medium text-emerald-700">
                    <Check className="h-3 w-3" /> Đã lưu lên máy chủ • Mở được trên mọi thiết bị
                  </p>
                ) : (
                  <p className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10px] text-amber-800">
                    Đang tạm lưu trên thiết bị này do kết nối mạng chưa ổn định. Vui lòng bấm Xuất bản lại sau vài giây để link mở được trên mọi thiết bị.
                  </p>
                )}
              </div>

              {publishError && (
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-700">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{publishError}</span>
                </div>
              )}

              {!isVip && (
                <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[#C5A059]/45 bg-[#1F1F1F] p-3 text-xs text-white">
                  <div>
                    <p className="font-semibold text-[#E8CFA0]">
                      Nâng cấp VIP (xóa logo &amp; nhạc nền)
                    </p>
                    <p className="mt-0.5 text-[11px] text-white/75">
                      {isAuthenticated
                        ? 'Tài khoản của bạn đã sẵn sàng kích hoạt VIP.'
                        : 'Thiệp miễn phí không cần đăng nhập. Muốn lên VIP cần đăng nhập.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPublishModalOpen(false);
                      openVipPrompt('Xóa logo & mở khóa nhạc nền');
                    }}
                    className="shrink-0 cursor-pointer rounded-full bg-[#C5A059] px-3 py-1.5 text-[11px] font-semibold text-[#1F1F1F] hover:bg-[#D9B876]"
                  >
                    {isAuthenticated ? 'Lên VIP' : 'Đăng nhập VIP'}
                  </button>
                </div>
              )}

              {/* QR Code (Rendered as real high-res PNG so mobile Gallery & long-press Save Image both work!) */}
              <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#E6DDD3] bg-white p-5">
                <div ref={qrWrapRef} className={qrPngPreviewUrl ? 'sr-only' : 'rounded-xl bg-white p-1'}>
                  <QRCodeSVG
                    value={publishedUrl}
                    size={160}
                    bgColor="#FFFFFF"
                    fgColor="#1F1F1F"
                    level="M"
                  />
                </div>
                {qrPngPreviewUrl && (
                  <img
                    src={qrPngPreviewUrl}
                    alt={`Mã QR Thiệp ${draft.groom.shortName} & ${draft.bride.shortName}`}
                    className="h-auto w-48 rounded-xl border border-[#EFE6DA] bg-white shadow-xs"
                  />
                )}
                <div className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-[#6B645C]">
                  <QrCode className="h-3.5 w-3.5 text-[#C5A059]" />
                  <span>Khách mời quét mã QR để mở thiệp ngay</span>
                </div>
                <button
                  type="button"
                  disabled={qrDownloading}
                  onClick={() => void handleDownloadQrPng()}
                  className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#C5A059]/60 bg-[#FFFBF2] px-4 py-1.5 text-xs font-semibold text-[#8F6E2C] transition hover:bg-[#C5A059] hover:text-white disabled:opacity-60"
                >
                  {qrDownloading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  <span>{qrDownloading ? 'Đang xuất ảnh PNG...' : 'Tải ảnh QR về máy (.PNG)'}</span>
                </button>
                {qrSavedNote ? (
                  <p className="mt-2 text-center text-[11px] font-medium text-emerald-700">
                    {qrSavedNote}
                  </p>
                ) : (
                  <p className="mt-1.5 text-center text-[10px] text-[#8E847A]">
                    Mẹo điện thoại: Bạn cũng có thể nhấn giữ trực tiếp vào ảnh QR để lưu vào Ảnh
                  </p>
                )}
              </div>

              {/* Paper Print Generator CTA (Matches Exact Online Template Style & Content!) */}
              <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[#DFC79A] bg-gradient-to-r from-[#FFFDF7] to-[#FAF3E3] p-3.5">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-[#261E19]">
                    <Printer className="h-4 w-4 shrink-0 text-[#A8823A]" />
                    <span>Muốn in thêm thiệp giấy mời người lớn tuổi?</span>
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[#6B5D50]">
                    Tự động xuất mẫu in chuẩn xưởng (PDF Vector / PNG 300 DPI) đúng y phong cách &amp; nội dung thiệp này.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPublishModalOpen(false);
                    setPrintModalOpen(true);
                  }}
                  className="shrink-0 cursor-pointer rounded-full bg-[#1E1815] px-3.5 py-2 text-[11px] font-semibold text-[#F5DFA9] shadow-xs transition hover:bg-[#312823]"
                >
                  Tạo mẫu in
                </button>
              </div>

              {/* Custom Slug & Shareable Link Copy */}
              <div className="mt-4 space-y-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[#6B645C]">
                    Tùy chỉnh đường dẫn thiệp
                  </label>
                  <div className="flex items-center gap-1.5 rounded-xl border border-[#E6DDD3] bg-white p-1.5 pl-3">
                    <span className="shrink-0 text-[11px] text-[#8E847A]">/cuoi/</span>
                    <input
                      type="text"
                      value={modalSlugInput}
                      onChange={(e) => setModalSlugInput(e.target.value)}
                      placeholder="minh-duc-ha-vy"
                      className="min-w-0 flex-1 bg-transparent text-xs font-medium text-[#1F1F1F] outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleUpdatePublishedSlug}
                      disabled={
                        slugSaving ||
                        !modalSlugInput.trim() ||
                        slugifyVietnamese(modalSlugInput) === publishedSlug
                      }
                      className="shrink-0 cursor-pointer rounded-lg border border-[#E6DDD3] bg-[#FAF8F5] px-2.5 py-1.5 text-[11px] font-semibold text-[#1F1F1F] transition hover:border-[#C5A059] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {slugSaving ? 'Đang lưu...' : 'Lưu link'}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[#6B645C]">
                    Đường dẫn chia sẻ thiệp cưới
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-[#E6DDD3] bg-white p-1.5 pl-3">
                    <span className="min-w-0 flex-1 truncate text-xs font-medium text-[#1F1F1F]">
                      {publishedUrl}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyPublishedUrl}
                      className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                        copiedLink
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-[#1F1F1F] text-white hover:bg-[#333333]'
                      }`}
                    >
                      {copiedLink ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Đã chép
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Sao chép
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Live Messenger / Zalo Link Preview Card + 4 High-CTR Style Presets */}
                {(() => {
                  const previewMeta = buildInvitationPreviewMeta(draft);
                  return (
                    <div className="rounded-2xl border border-[#E6DDD3] bg-white p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#1F1F1F]">
                          <MessageCircle className="h-3.5 w-3.5 text-[#0084FF]" />
                          <span>Xem trước khi gửi lên Messenger / Zalo</span>
                        </p>
                        <button
                          type="button"
                          onClick={() => setEditingShareMeta((prev) => !prev)}
                          className="cursor-pointer text-[10px] font-semibold text-[#9A7432] hover:underline"
                        >
                          {editingShareMeta ? 'Thu gọn' : 'Tùy chỉnh chữ'}
                        </button>
                      </div>

                      {/* Realistic Messenger / Zalo Link Card */}
                      <div className="mt-2 overflow-hidden rounded-xl border border-[#E6E8EC] bg-[#F5F6F8] shadow-xs">
                        <div className="relative h-32 w-full overflow-hidden bg-[#EAE4DC]">
                          <img
                            src={draft.heroPhotoUrl || previewMeta.image}
                            alt={previewMeta.title}
                            className="h-full w-full object-cover"
                          />
                          <span className="absolute right-2 top-2 rounded-full bg-black/55 px-2 py-0.5 text-[9px] font-semibold text-white backdrop-blur-xs">
                            Messenger • Zalo
                          </span>
                        </div>
                        <div className="bg-white px-3 py-2.5">
                          <p className="text-[9.5px] font-semibold uppercase tracking-wider text-[#8E847A]">
                            THIEP2T.ID.VN
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-xs font-bold leading-snug text-[#1F1F1F]">
                            {previewMeta.title}
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-[10.5px] leading-relaxed text-[#6B645C]">
                            {previewMeta.description}
                          </p>
                        </div>
                      </div>

                      {/* 4 One-Click Enticing Vibe Presets */}
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {SHARE_PREVIEW_PRESETS.map((preset) => {
                          const built = preset.build(draft, isDraftBirthday);
                          const isSelected = previewMeta.title === built.title;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => {
                                updateCustomDesign((prev) => ({
                                  ...prev,
                                  sharePreviewTitle: built.title,
                                  sharePreviewDescription: built.description,
                                }));
                                setShareMetaSaved(false);
                              }}
                              className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold transition ${
                                isSelected
                                  ? 'border-[#C5A059] bg-[#FAF4E8] text-[#8F6E2C]'
                                  : 'border-[#E6DDD3] bg-[#FAF8F5] text-[#5C544D] hover:border-[#C5A059]'
                              }`}
                            >
                              <span>{preset.emoji}</span>
                              <span>{preset.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      {editingShareMeta && (
                        <div className="mt-2.5 space-y-2 border-t border-[#EFE8DF] pt-2.5">
                          <div>
                            <label className="mb-0.5 block text-[10px] font-semibold text-[#6B645C]">
                              Tiêu đề nổi bật khi gửi link
                            </label>
                            <input
                              type="text"
                              maxLength={110}
                              value={draft.customDesign?.sharePreviewTitle ?? previewMeta.title}
                              onChange={(e) => {
                                updateCustomDesign((prev) => ({
                                  ...prev,
                                  sharePreviewTitle: e.target.value,
                                }));
                                setShareMetaSaved(false);
                              }}
                              className="w-full rounded-lg border border-[#E6DDD3] bg-[#FAF8F5] px-2.5 py-1.5 text-[11px] text-[#1F1F1F] outline-none focus:border-[#C5A059]"
                            />
                          </div>
                          <div>
                            <label className="mb-0.5 block text-[10px] font-semibold text-[#6B645C]">
                              Dòng mô tả cuốn hút bên dưới
                            </label>
                            <textarea
                              rows={2}
                              maxLength={220}
                              value={draft.customDesign?.sharePreviewDescription ?? previewMeta.description}
                              onChange={(e) => {
                                updateCustomDesign((prev) => ({
                                  ...prev,
                                  sharePreviewDescription: e.target.value,
                                }));
                                setShareMetaSaved(false);
                              }}
                              className="w-full resize-none rounded-lg border border-[#E6DDD3] bg-[#FAF8F5] px-2.5 py-1.5 text-[11px] text-[#1F1F1F] outline-none focus:border-[#C5A059]"
                            />
                          </div>
                        </div>
                      )}

                      {(draft.customDesign?.sharePreviewTitle ||
                        draft.customDesign?.sharePreviewDescription) && (
                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <span className="text-[10px] text-[#6B645C]">
                            {shareMetaSaved
                              ? '✓ Đã cập nhật chữ hiển thị trên Messenger & Zalo!'
                              : 'Bấm lưu để Messenger/Zalo hiện đúng chữ bạn chọn'}
                          </span>
                          <button
                            type="button"
                            disabled={shareMetaSaving}
                            onClick={() => void handleSaveSharePreviewMeta()}
                            className="shrink-0 cursor-pointer rounded-full bg-[#1F1F1F] px-3 py-1 text-[10px] font-semibold text-[#F5DFA9] transition hover:bg-[#333] disabled:opacity-60"
                          >
                            {shareMetaSaving ? 'Đang lưu...' : 'Lưu chữ hiển thị'}
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => void handleCopyMessengerZaloMessage()}
                        className={`mt-2.5 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
                          copiedShareMsg
                            ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'bg-gradient-to-r from-[#0068FF] to-[#0084FF] text-white shadow-xs hover:brightness-105'
                        }`}
                      >
                        {copiedShareMsg ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Đã chép lời mời + link! Dán vào Zalo/Messenger ngay</span>
                          </>
                        ) : (
                          <>
                            <MessageCircle className="h-3.5 w-3.5" />
                            <span>Chép lời mời cuốn hút gửi Zalo / Messenger</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })()}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPublishModalOpen(false)}
                  className="cursor-pointer rounded-full border border-[#E6DDD3] bg-white py-2.5 text-xs font-semibold text-[#1F1F1F] hover:border-[#C5A059]"
                >
                  Tiếp tục sửa
                </button>
                <Link
                  to={`/cuoi/${publishedSlug}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#C5A059] py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#A6823D]"
                >
                  <span>Mở thiệp ngay</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>

              <Link
                to={`/thu-moi-facebook?slug=${encodeURIComponent(publishedSlug)}`}
                onClick={() => setPublishModalOpen(false)}
                className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-full border border-[#1877F2]/30 bg-[#E7F3FF] py-2.5 text-xs font-bold text-[#1877F2] transition hover:bg-[#D8EBFF]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Tạo đoạn thư mời đăng Facebook tự động</span>
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DIRECT IMAGE EDITOR MODAL / BOTTOM SHEET (Triggered by tapping Hero, Groom/Bride Portrait, or ANY Album Photo!) */}
      <AnimatePresence>
        {selectedDirectImage && (() => {
          const isGalleryAsset = selectedDirectImage.startsWith('gallery:');
          const rawGalleryIdx = isGalleryAsset
            ? Number(selectedDirectImage.slice('gallery:'.length))
            : -1;
          const galleryIndex =
            isGalleryAsset && rawGalleryIdx >= 0 && rawGalleryIdx < draft.gallery.length
              ? rawGalleryIdx
              : -1;

          const currentImageUrl =
            selectedDirectImage === 'hero'
              ? draft.heroPhotoUrl
              : selectedDirectImage === 'groom-avatar'
                ? draft.groom.avatarUrl
                : selectedDirectImage === 'bride-avatar'
                  ? draft.bride.avatarUrl
                  : galleryIndex >= 0
                    ? draft.gallery[galleryIndex]
                    : '';

          const assetTitle =
            selectedDirectImage === 'hero'
              ? 'Chỉnh sửa Ảnh Bìa Chính'
              : selectedDirectImage === 'groom-avatar'
                ? isDraftBirthday
                  ? 'Chỉnh sửa Ảnh Nhân Vật Chính'
                  : 'Chỉnh sửa Ảnh Chú Rể'
                : selectedDirectImage === 'bride-avatar'
                  ? 'Chỉnh sửa Ảnh Cô Dâu'
                  : galleryIndex >= 0
                    ? `Chỉnh sửa Ảnh Album #${galleryIndex + 1} / ${draft.gallery.length}`
                    : 'Chỉnh sửa Album Ảnh';

          const supportsFocalPoint =
            selectedDirectImage === 'hero' || (isGalleryAsset && galleryIndex >= 0);

          const activeFocalPoint =
            selectedDirectImage === 'hero'
              ? draft.customDesign?.heroImageFocalPoint || { x: 50, y: 50 }
              : galleryIndex >= 0 && currentImageUrl
                ? draft.customDesign?.galleryImageFocalPoints?.[currentImageUrl] || { x: 50, y: 50 }
                : { x: 50, y: 50 };

          const applyDirectImageUrl = (nextUrl: string) => {
            const shouldAppend =
              isGalleryAsset &&
              (rawGalleryIdx < 0 || rawGalleryIdx >= draft.gallery.length) &&
              nextUrl.trim().length > 0;
            const nextAppendedIdx = shouldAppend
              ? Math.min(
                  draft.gallery.length,
                  isVip ? draft.gallery.length : FREE_GALLERY_LIMIT - 1
                )
              : null;

            updateDraft((prev) => {
              if (selectedDirectImage === 'hero') {
                return { ...prev, heroPhotoUrl: nextUrl };
              }
              if (selectedDirectImage === 'groom-avatar') {
                return { ...prev, groom: { ...prev.groom, avatarUrl: nextUrl } };
              }
              if (selectedDirectImage === 'bride-avatar') {
                return { ...prev, bride: { ...prev.bride, avatarUrl: nextUrl } };
              }
              if (isGalleryAsset) {
                if (rawGalleryIdx >= 0 && rawGalleryIdx < prev.gallery.length) {
                  const gallery = [...prev.gallery];
                  gallery[rawGalleryIdx] = nextUrl;
                  return { ...prev, gallery };
                }
                if (nextUrl.trim().length > 0) {
                  const gallery = [...prev.gallery, nextUrl];
                  return {
                    ...prev,
                    gallery: isVip ? gallery : gallery.slice(0, FREE_GALLERY_LIMIT),
                  };
                }
              }
              return prev;
            });
            if (nextAppendedIdx !== null) {
              setSelectedDirectImage(`gallery:${nextAppendedIdx}`);
              setEditingGalleryImageIndex(nextAppendedIdx);
            }
          };

          const setDirectFocalPoint = (nextPoint: { x: number; y: number }) => {
            if (selectedDirectImage === 'hero') {
              updateCustomDesign((prev) => ({
                ...prev,
                heroImageFocalPoint: nextPoint,
              }));
            } else if (galleryIndex >= 0 && currentImageUrl) {
              updateCustomDesign((prev) => ({
                ...prev,
                galleryImageFocalPoints: {
                  ...(prev.galleryImageFocalPoints || {}),
                  [currentImageUrl]: nextPoint,
                },
              }));
            }
          };

          const moveGalleryPhoto = (delta: -1 | 1) => {
            if (galleryIndex < 0) return;
            const targetIdx = galleryIndex + delta;
            if (targetIdx < 0 || targetIdx >= draft.gallery.length) return;
            updateDraft((prev) => {
              const gallery = [...prev.gallery];
              const [moved] = gallery.splice(galleryIndex, 1);
              gallery.splice(targetIdx, 0, moved);
              return { ...prev, gallery };
            });
            setSelectedDirectImage(`gallery:${targetIdx}`);
            setEditingGalleryImageIndex(targetIdx);
          };

          const removeCurrentGalleryPhoto = () => {
            if (galleryIndex < 0) return;
            const nextLength = draft.gallery.length - 1;
            handleRemoveGalleryIndex(galleryIndex);
            if (nextLength <= 0) {
              setSelectedDirectImage(null);
            } else {
              const nextIdx = Math.min(galleryIndex, nextLength - 1);
              setSelectedDirectImage(`gallery:${nextIdx}`);
              setEditingGalleryImageIndex(nextIdx);
            }
          };

          return (
            <motion.div
              key="direct-image-editor"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedDirectImage(null)}
              className="fixed inset-0 z-[110] flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4"
            >
              <motion.div
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 30, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] border border-[#E6D3B0] bg-white shadow-2xl sm:rounded-3xl"
              >
                {/* Header */}
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#EFE6DA] bg-[#FFFDF9] px-4 py-3.5 sm:px-5">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B68D40]">
                      Trình sửa ảnh trực tiếp
                    </p>
                    <h3 className="truncate font-serif text-base font-semibold text-[#1F1F1F] sm:text-lg">
                      {assetTitle}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedDirectImage(null)}
                    aria-label="Đóng trình sửa ảnh"
                    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#EFE6DA] bg-white text-[#6B645C] transition hover:border-[#C5A059] hover:text-[#1F1F1F]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Quick Asset Switcher Pills */}
                <div className="no-scrollbar flex shrink-0 items-center gap-1.5 overflow-x-auto border-b border-[#F3ECE7] bg-[#FAF8F5] px-4 py-2 sm:px-5">
                  <button
                    type="button"
                    onClick={() => setSelectedDirectImage('hero')}
                    className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      selectedDirectImage === 'hero'
                        ? 'bg-[#C5A059] text-white shadow-xs'
                        : 'border border-[#E6DDD3] bg-white text-[#5C544D] hover:border-[#C5A059]'
                    }`}
                  >
                    Ảnh bìa chính
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedDirectImage('groom-avatar')}
                    className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      selectedDirectImage === 'groom-avatar'
                        ? 'bg-[#C5A059] text-white shadow-xs'
                        : 'border border-[#E6DDD3] bg-white text-[#5C544D] hover:border-[#C5A059]'
                    }`}
                  >
                    {isDraftBirthday ? 'Ảnh nhân vật' : 'Ảnh chú rể'}
                  </button>
                  {!isDraftBirthday && (
                    <button
                      type="button"
                      onClick={() => setSelectedDirectImage('bride-avatar')}
                      className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                        selectedDirectImage === 'bride-avatar'
                          ? 'bg-[#C5A059] text-white shadow-xs'
                          : 'border border-[#E6DDD3] bg-white text-[#5C544D] hover:border-[#C5A059]'
                      }`}
                    >
                      Ảnh cô dâu
                    </button>
                  )}
                  {draft.gallery.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        const targetIdx = galleryIndex >= 0 ? galleryIndex : 0;
                        setSelectedDirectImage(`gallery:${targetIdx}`);
                        setEditingGalleryImageIndex(targetIdx);
                      }}
                      className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                        isGalleryAsset
                          ? 'bg-[#C5A059] text-white shadow-xs'
                          : 'border border-[#E6DDD3] bg-white text-[#5C544D] hover:border-[#C5A059]'
                      }`}
                    >
                      Album ({draft.gallery.length})
                    </button>
                  )}
                </div>

                {/* Body */}
                <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5">
                  {/* Preview + Primary Upload CTA */}
                  <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center">
                    <div className="relative mx-auto h-40 w-40 shrink-0 overflow-hidden rounded-2xl border-2 border-[#E6D3B0] bg-[#FAF8F5] shadow-sm sm:mx-0 sm:h-36 sm:w-36">
                      {currentImageUrl ? (
                        <img
                          src={currentImageUrl}
                          alt={assetTitle}
                          style={
                            supportsFocalPoint
                              ? { objectPosition: `${activeFocalPoint.x}% ${activeFocalPoint.y}%` }
                              : undefined
                          }
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs text-[#9A8F86]">
                          Chưa có ảnh
                        </div>
                      )}
                    </div>

                    <div className="flex-1 space-y-2.5">
                      <label className="btn-bridal-gold flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold shadow-sm transition active:scale-[0.98]">
                        <Upload className="h-4 w-4 shrink-0" />
                        <span>
                          {isGalleryAsset
                            ? 'Thay thế ảnh này từ máy'
                            : 'Tải ảnh mới từ điện thoại / máy tính'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(e, (url) => {
                              applyDirectImageUrl(url);
                              showDragToast('Đã cập nhật ảnh mới lên thiệp!');
                            })
                          }
                        />
                      </label>

                      <div>
                        <label className="mb-1 block text-[10.5px] font-semibold text-[#6B645C]">
                          Hoặc dán đường dẫn ảnh (URL)
                        </label>
                        <input
                          type="text"
                          value={currentImageUrl}
                          onChange={(e) =>
                            applyDirectImageUrl(sanitizeImageUrlInput(e.target.value))
                          }
                          placeholder="https://..."
                          className="w-full rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] px-3 py-2 text-xs text-[#1F1F1F] focus:border-[#C5A059] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Focal Point / Framing Editor for Hero & Album Photos */}
                  {supportsFocalPoint && (
                    <div className="rounded-2xl border border-[#EFE6DA] bg-[#FFFDF9] p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#1F1F1F]">
                          Căn góc hiển thị trong khung ảnh
                        </span>
                        <button
                          type="button"
                          onClick={() => setDirectFocalPoint({ x: 50, y: 50 })}
                          className="cursor-pointer text-[10px] font-semibold text-[#9A7432] hover:underline"
                        >
                          Đặt giữa (50/50)
                        </button>
                      </div>

                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {[
                          { label: 'Trên', point: { x: 50, y: 20 } },
                          { label: 'Giữa', point: { x: 50, y: 50 } },
                          { label: 'Dưới', point: { x: 50, y: 80 } },
                          { label: 'Trái', point: { x: 20, y: 50 } },
                          { label: 'Phải', point: { x: 80, y: 50 } },
                        ].map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => setDirectFocalPoint(preset.point)}
                            className={`cursor-pointer rounded-full border px-2.5 py-1 text-[10px] font-semibold transition ${
                              activeFocalPoint.x === preset.point.x &&
                              activeFocalPoint.y === preset.point.y
                                ? 'border-[#C5A059] bg-[#C5A059] text-white'
                                : 'border-[#E6DDD3] bg-white text-[#5C544D] hover:border-[#C5A059]'
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-3">
                        <label className="block text-[10px] font-medium text-[#6B645C]">
                          <div className="mb-1 flex justify-between">
                            <span>Ngang</span>
                            <span className="font-semibold text-[#1F1F1F]">{activeFocalPoint.x}%</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={activeFocalPoint.x}
                            onChange={(e) =>
                              setDirectFocalPoint({
                                ...activeFocalPoint,
                                x: Number(e.target.value),
                              })
                            }
                            className="w-full accent-[#C5A059]"
                          />
                        </label>
                        <label className="block text-[10px] font-medium text-[#6B645C]">
                          <div className="mb-1 flex justify-between">
                            <span>Dọc</span>
                            <span className="font-semibold text-[#1F1F1F]">{activeFocalPoint.y}%</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={activeFocalPoint.y}
                            onChange={(e) =>
                              setDirectFocalPoint({
                                ...activeFocalPoint,
                                y: Number(e.target.value),
                              })
                            }
                            className="w-full accent-[#C5A059]"
                          />
                        </label>
                      </div>
                    </div>
                  )}

                  {/* Album-Specific Actions: Reorder, Add More, Delete + Filmstrip Switcher */}
                  {isGalleryAsset && galleryIndex >= 0 && (
                    <div className="space-y-3 rounded-2xl border border-[#EFE6DA] bg-[#FAF8F5] p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={galleryIndex <= 0}
                            onClick={() => moveGalleryPhoto(-1)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E6DDD3] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#1F1F1F] transition hover:border-[#C5A059] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <ArrowLeft className="h-3 w-3" />
                            <span>Sang trái</span>
                          </button>
                          <button
                            type="button"
                            disabled={galleryIndex >= draft.gallery.length - 1}
                            onClick={() => moveGalleryPhoto(1)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E6DDD3] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#1F1F1F] transition hover:border-[#C5A059] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <span>Sang phải</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {isVip || draft.gallery.length < FREE_GALLERY_LIMIT ? (
                            <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#C5A059]/60 bg-[#FFFBF2] px-2.5 py-1.5 text-[11px] font-semibold text-[#8F6E2C] transition hover:bg-[#FAF0DC]">
                              <Plus className="h-3 w-3" />
                              <span>Thêm ảnh</span>
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                className="hidden"
                                onChange={handleGalleryMultiUpload}
                              />
                            </label>
                          ) : (
                            <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#C5A059]/60 bg-[#FFFBF2] px-2.5 py-1.5 text-[11px] font-semibold text-[#8F6E2C] transition hover:bg-[#FAF0DC]">
                              <Upload className="h-3 w-3" />
                              <span>Thay bộ ảnh</span>
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                className="hidden"
                                onChange={handleReplaceGalleryMultiUpload}
                              />
                            </label>
                          )}
                          <button
                            type="button"
                            onClick={removeCurrentGalleryPhoto}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 transition hover:bg-rose-100"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Xóa ảnh</span>
                          </button>
                        </div>
                      </div>

                      {/* Album Filmstrip Switcher */}
                      <div>
                        <p className="mb-1.5 text-[10px] font-semibold text-[#6B645C]">
                          Chạm ảnh bên dưới để chuyển sửa nhanh trong Album:
                        </p>
                        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
                          {draft.gallery.map((gUrl, gIdx) => (
                            <button
                              key={`modal-gal-${gIdx}`}
                              type="button"
                              onClick={() => {
                                setSelectedDirectImage(`gallery:${gIdx}`);
                                setEditingGalleryImageIndex(gIdx);
                              }}
                              className={`relative h-14 w-14 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 transition ${
                                gIdx === galleryIndex
                                  ? 'border-[#C5A059] ring-2 ring-[#C5A059]/35'
                                  : 'border-transparent opacity-75 hover:opacity-100'
                              }`}
                            >
                              <img
                                src={gUrl}
                                alt={`Ảnh ${gIdx + 1}`}
                                className="h-full w-full object-cover"
                              />
                              <span className="absolute bottom-0.5 right-0.5 rounded bg-black/65 px-1 text-[8.5px] font-bold text-white">
                                {gIdx + 1}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[#EFE6DA] bg-[#FFFDF9] px-4 py-3 pb-safe sm:px-5">
                  <button
                    type="button"
                    onClick={() => setSelectedDirectImage(null)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#1F1F1F] px-5 py-2 text-xs font-semibold text-[#F5DFA9] transition hover:bg-[#333333]"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Xong</span>
                  </button>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      <Suspense fallback={null}>
        {printModalOpen && (
          <PrintPaperStudioModal
            isOpen={printModalOpen}
            onClose={() => setPrintModalOpen(false)}
            card={draft}
          />
        )}
      </Suspense>

      <StudioOnboardingTour
        isOpen={studioTourOpen}
        onClose={handleCloseStudioTour}
        onJumpToSection={(sectionId) => {
          setOpenSection(sectionId);
          if (!isDesktopViewport) {
            setMobileDrawerOpen(true);
          }
        }}
      />

      {uploadErrorNote && (
        <div className="fixed bottom-5 left-1/2 z-[120] flex max-w-md -translate-x-1/2 items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 shadow-lg">
          <span>{uploadErrorNote}</span>
          <button
            type="button"
            onClick={() => setUploadErrorNote(null)}
            className="shrink-0 font-bold text-red-500 hover:text-red-800"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
};

export const CreateEditorPage: React.FC = () => {
  const { draft } = useWedding();
  const bespokeId = resolveBespokeTemplateId(draft);
  if (bespokeId === 'olive-vinyl-botanical') {
    return <OliveVinylStudioEditor />;
  }
  if (bespokeId) {
    return <BespokeStudioEditor bespokeId={bespokeId} />;
  }
  return <StandardCreateEditorPage />;
};
