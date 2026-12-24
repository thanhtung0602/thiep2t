import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  Camera,
  Check,
  Copy,
  Download,
  ExternalLink,
  Gift,
  Heart,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Loader2,
  MapPin,
  Monitor,
  Palette,
  Play,
  Plus,
  QrCode,
  Share2,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../../context/AuthContext';
import { useWedding } from '../../context/WeddingContext';
import { FULL_TEMPLATE_CATALOG } from '../../data/templateCatalog';
import {
  CustomDesignConfig,
  GildedArchBespokeData,
  SubElementOverride,
  TemplateItem,
  WeddingTimelineItem,
} from '../../types/wedding';
import {
  BESPOKE_TEMPLATE_REGISTRY,
  DEFAULT_GILDED_ARCH_TIMELINE,
  formatVndShort,
  resolveGildedArchData,
} from '../../utils/bespokeTemplates';
import { exportGuestListToExcel } from '../../utils/excelExport';
import {
  buildGoogleMapsLinkFromAddress,
  normalizeGoogleMapsInput,
} from '../../utils/googleMapsSmartLink';
import { musicPlayer } from '../../utils/musicPlayer';
import { renderQrSvgToPng, saveQrPngBlob } from '../../utils/qrImageDownload';
import { usePageSeo } from '../../utils/seo';
import { buildMessengerZaloShareMessage } from '../../utils/sharePreview';
import { copyTextSafely, sanitizeExternalUrl, slugifyVietnamese } from '../../utils/slugify';
import {
  computeCleanLunarDisplay,
  extractYmdHmFromIso,
  parseVietnameseTimeToHm,
  syncEventsWithSchedule,
} from '../../utils/weddingDateSync';
import { BrandLogo } from '../BrandLogo';
import { OfficialMusicPickerPanel } from '../OfficialMusicPickerPanel';
import { BespokeLayerSlotMeta, StudioFontAndScrollPanel } from '../StudioFontAndScrollPanel';
import { TemplateCoverPreview } from '../TemplateCoverPreview';
import { BespokeLayerControls } from './BespokeDraggableItem';
import { FlatLaySectionFocusId } from './FlatLayPearlInvitationView';
import { GildedMoonlightArchView } from './GildedMoonlightArchView';
import { RetailPersonalizedInvitePanel } from './RetailPersonalizedInvitePanel';
import { RetailTemplatePurchaseModal } from './RetailTemplatePurchaseModal';

type GildedEditorTab =
  | 'cover'
  | 'photos'
  | 'style'
  | 'family'
  | 'venue'
  | 'rsvp'
  | 'templates';

const GILDED_LAYER_SLOTS: BespokeLayerSlotMeta[] = [
  { slotId: 'ga-hero-photo', label: 'Ảnh bìa vòm chính', isPhoto: true },
  { slotId: 'ga-venue-photo', label: 'Ảnh địa điểm', isPhoto: true },
  { slotId: 'ga-floral-top-left', label: 'Hoa góc trên trái' },
  { slotId: 'ga-floral-top-right', label: 'Hoa góc trên phải' },
  { slotId: 'ga-gallery-0', label: 'Ảnh Album 1', isPhoto: true },
  { slotId: 'ga-gallery-1', label: 'Ảnh Album 2', isPhoto: true },
  { slotId: 'ga-gallery-2', label: 'Ảnh Album 3', isPhoto: true },
  { slotId: 'ga-gallery-3', label: 'Ảnh Album 4', isPhoto: true },
  { slotId: 'ga-gallery-4', label: 'Ảnh Album 5', isPhoto: true },
  { slotId: 'ga-gallery-5', label: 'Ảnh Album 6', isPhoto: true },
];

const WEEKDAYS_VI = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
];

const BANK_QUICK_LIST = [
  { id: 'MB', name: 'MB Bank' },
  { id: 'VCB', name: 'Vietcombank' },
  { id: 'TCB', name: 'Techcombank' },
  { id: 'BIDV', name: 'BIDV' },
  { id: 'ICB', name: 'VietinBank' },
  { id: 'ACB', name: 'ACB' },
  { id: 'VPB', name: 'VPBank' },
  { id: 'TPB', name: 'TPBank' },
];

export const GildedArchStudioEditor: React.FC = () => {
  const bespokeId = 'gilded-moonlight-arch' as const;
  const meta = BESPOKE_TEMPLATE_REGISTRY[bespokeId];

  const {
    isVip,
    hasPurchasedRetailTemplate,
    refreshPurchasedTemplates,
    draft,
    updateDraft,
    applyTemplateToDraft,
    publishDraft,
    syncCardFeedback,
    uploadMediaFile,
    getRsvpsBySlug,
    getWishesBySlug,
  } = useWedding();
  const { isAuthenticated, refreshUser } = useAuth();

  const ownsRetailTemplate = hasPurchasedRetailTemplate(bespokeId);
  const gilded = useMemo(() => resolveGildedArchData(draft), [draft]);
  const timeline = useMemo(
    () => (draft.timeline && draft.timeline.length > 0 ? draft.timeline : DEFAULT_GILDED_ARCH_TIMELINE),
    [draft.timeline]
  );

  usePageSeo({
    title: `${meta.name} — Thiệp 2T Studio`,
    description: meta.tagline,
    canonicalPath: '/create',
  });

  const [activeTab, setActiveTab] = useState<GildedEditorTab>('cover');
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'desktop'>('mobile');
  const [previewEnvelopeOpen, setPreviewEnvelopeOpen] = useState(true);
  const [mobilePane, setMobilePane] = useState<'edit' | 'preview'>('edit');

  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewingTrackId, setPreviewingTrackId] = useState<string | null>(null);
  const [layerEditMode, setLayerEditMode] = useState(false);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);

  const [publishing, setPublishing] = useState(false);
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [publishedUrl, setPublishedUrl] = useState('');
  const [customSlugInput, setCustomSlugInput] = useState(draft.slug || '');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedShareMsg, setCopiedShareMsg] = useState(false);
  const [qrDownloading, setQrDownloading] = useState(false);
  const [retailBuyModalOpen, setRetailBuyModalOpen] = useState(false);
  const [newSwatchColor, setNewSwatchColor] = useState('#D8C3A5');

  const previewScrollRef = useRef<HTMLDivElement | null>(null);
  const qrWrapRef = useRef<HTMLDivElement | null>(null);

  const rsvps = getRsvpsBySlug(draft.slug);
  const wishes = getWishesBySlug(draft.slug);

  useEffect(() => {
    void syncCardFeedback(draft.slug);
  }, [draft.slug, syncCardFeedback]);

  useEffect(() => {
    setCustomSlugInput(draft.slug || '');
  }, [draft.slug]);

  useEffect(() => {
    return () => {
      musicPlayer.stop();
    };
  }, []);

  const patchGilded = (patch: Partial<GildedArchBespokeData>) => {
    updateDraft((prev) => ({
      ...prev,
      customDesign: {
        ...prev.customDesign,
        bespokeTemplateId: bespokeId,
        gildedArchData: {
          ...prev.customDesign?.gildedArchData,
          ...patch,
        },
      },
    }));
  };

  const patchCustomDesign = (patch: Partial<CustomDesignConfig>) => {
    updateDraft((prev) => ({
      ...prev,
      customDesign: {
        ...prev.customDesign,
        bespokeTemplateId: bespokeId,
        ...patch,
      },
    }));
  };

  const updateLayerOverride = (slotId: string, patch: Partial<SubElementOverride>) => {
    updateDraft((prev) => ({
      ...prev,
      customDesign: {
        ...prev.customDesign,
        bespokeTemplateId: bespokeId,
        subElementOverrides: {
          ...prev.customDesign?.subElementOverrides,
          [slotId]: {
            ...prev.customDesign?.subElementOverrides?.[slotId],
            ...patch,
          },
        },
      },
    }));
  };

  const resetLayerOverride = (slotId: string) => {
    updateDraft((prev) => {
      const next = { ...(prev.customDesign?.subElementOverrides || {}) };
      delete next[slotId];
      return {
        ...prev,
        customDesign: {
          ...prev.customDesign,
          bespokeTemplateId: bespokeId,
          subElementOverrides: Object.keys(next).length > 0 ? next : undefined,
        },
      };
    });
  };

  const resetAllLayers = () => {
    updateDraft((prev) => ({
      ...prev,
      customDesign: {
        ...prev.customDesign,
        bespokeTemplateId: bespokeId,
        subElementOverrides: undefined,
      },
    }));
    setSelectedLayerId(null);
  };

  const layerControls: BespokeLayerControls = {
    enabled: layerEditMode,
    selectedSlotId: selectedLayerId,
    overrides: draft.customDesign?.subElementOverrides || {},
    onSelect: setSelectedLayerId,
    onUpdate: updateLayerOverride,
    onReset: resetLayerOverride,
  };

  const handleUploadPhoto = async (
    slot: 'heroPhotoUrl' | 'venuePhotoUrl' | `gallery:${number}`,
    file: File
  ) => {
    setUploadError(null);
    setUploadingSlot(slot);
    try {
      const url = await uploadMediaFile(file);
      if (slot === 'heroPhotoUrl') {
        updateDraft({ heroPhotoUrl: url });
      } else if (slot === 'venuePhotoUrl') {
        patchGilded({ venuePhotoUrl: url });
      } else if (slot.startsWith('gallery:')) {
        const idx = Number(slot.split(':')[1]);
        updateDraft((prev) => {
          const next = [...(prev.gallery || [])];
          while (next.length <= idx) {
            next.push('/images/vn-wedding/couple-studio-ivory.webp');
          }
          next[idx] = url;
          return { ...prev, gallery: next };
        });
      }
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Không thể tải ảnh lên. Vui lòng thử lại.'
      );
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleDateChange = (ymd: string) => {
    if (!ymd) return;
    const parsed = extractYmdHmFromIso(`${ymd}T18:00:00+07:00`, '2026-10-18', '18:00');
    const yStr = String(parsed.year);
    const mStr = String(parsed.month).padStart(2, '0');
    const dStr = String(parsed.day).padStart(2, '0');
    const weekday = WEEKDAYS_VI[parsed.weekdayIndex] || 'Chủ Nhật';
    const timePart =
      parseVietnameseTimeToHm(draft.weddingTimeDisplay) ||
      extractYmdHmFromIso(draft.targetIsoDate, '2026-10-18', '18:00').hm ||
      '18:00';
    const lunar = computeCleanLunarDisplay(`${yStr}-${mStr}-${dStr}`);
    const nextDisplay = `${weekday}, ${dStr} Tháng ${mStr}, ${yStr}`;

    updateDraft((prev) => ({
      ...prev,
      targetIsoDate: `${yStr}-${mStr}-${dStr}T${timePart}:00+07:00`,
      weddingDateDisplay: nextDisplay,
      lunarDateDisplay: lunar || prev.lunarDateDisplay,
      events: syncEventsWithSchedule(prev.events, {
        prevDate: prev.weddingDateDisplay,
        prevLunar: prev.lunarDateDisplay,
        nextDate: nextDisplay,
        nextLunar: lunar || undefined,
      }),
    }));
  };

  const handleTimeChange = (nextTimeText: string) => {
    const parsedHm = parseVietnameseTimeToHm(nextTimeText);
    updateDraft((prev) => {
      const currentYmd = extractYmdHmFromIso(prev.targetIsoDate, '2026-10-18', '18:00').ymd;
      return {
        ...prev,
        weddingTimeDisplay: nextTimeText,
        targetIsoDate: parsedHm ? `${currentYmd}T${parsedHm}:00+07:00` : prev.targetIsoDate,
        events: syncEventsWithSchedule(prev.events, {
          prevTime: prev.weddingTimeDisplay,
          nextTime: nextTimeText,
          forceUpdateMainEventTime: true,
        }),
      };
    });
  };

  const handleUpdateTimelineItem = (idx: number, patch: Partial<WeddingTimelineItem>) => {
    const next = timeline.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    updateDraft({ timeline: next });
  };

  const handleAddTimelineItem = () => {
    const next: WeddingTimelineItem[] = [
      ...timeline,
      { id: `ga-${Date.now()}`, time: '21:00', title: 'Chụp ảnh & Tiễn khách', icon: 'camera' },
    ];
    updateDraft({ timeline: next });
  };

  const handleRemoveTimelineItem = (idx: number) => {
    if (timeline.length <= 1) return;
    updateDraft({ timeline: timeline.filter((_, i) => i !== idx) });
  };

  const handlePublish = async () => {
    setPublishError(null);
    if (!isAuthenticated || !ownsRetailTemplate) {
      setRetailBuyModalOpen(true);
      return;
    }
    setPublishing(true);
    try {
      const cleanSlug =
        slugifyVietnamese(customSlugInput || `${draft.groom.shortName}-${draft.bride.shortName}`) ||
        `thiep-${Date.now().toString(36)}`;
      const res = await publishDraft(cleanSlug);
      const url = `${window.location.origin}/cuoi/${res.slug}`;
      setPublishedUrl(url);
      setCustomSlugInput(res.slug);
      setPublishModalOpen(true);
    } catch (err) {
      setPublishError(
        err instanceof Error ? err.message : 'Không thể xuất bản thiệp lúc này. Vui lòng thử lại.'
      );
    } finally {
      setPublishing(false);
    }
  };

  const handleSaveCustomSlug = async () => {
    const clean = slugifyVietnamese(customSlugInput);
    if (!clean) {
      setPublishError('Vui lòng nhập đường dẫn hợp lệ (chỉ gồm chữ không dấu, số và dấu gạch ngang).');
      return;
    }
    setPublishError(null);
    setPublishing(true);
    try {
      const res = await publishDraft(clean, { strictSlug: true });
      setPublishedUrl(`${window.location.origin}/cuoi/${res.slug}`);
      setCustomSlugInput(res.slug);
    } catch (err) {
      setPublishError(err instanceof Error ? err.message : 'Đường dẫn này đã có người sử dụng.');
    } finally {
      setPublishing(false);
    }
  };

  const handleDownloadQr = async () => {
    const svg = qrWrapRef.current?.querySelector('svg');
    if (!svg || qrDownloading) return;
    setQrDownloading(true);
    try {
      const { blob } = await renderQrSvgToPng(svg, {
        size: 720,
        title: `${draft.groom.shortName} & ${draft.bride.shortName}`,
        subtitle: 'Quét mã QR mở thiệp cưới online',
      });
      await saveQrPngBlob(blob, `qr-${draft.slug || 'thiep2t'}.png`, 'Mã QR Thiệp Cưới');
    } finally {
      setQrDownloading(false);
    }
  };

  const handleSelectEditSection = (sec: FlatLaySectionFocusId) => {
    if (sec === 'envelope') setActiveTab('cover');
    else if (sec === 'hero') setActiveTab('photos');
    else if (sec === 'story' || sec === 'timeline') setActiveTab('family');
    else if (sec === 'venue' || sec === 'info') setActiveTab('venue');
    else if (sec === 'rsvp' || sec === 'gifts') setActiveTab('rsvp');
    else if (sec === 'countdown') setActiveTab('cover');
  };

  const handleSwitchTemplate = (tpl: TemplateItem) => {
    musicPlayer.stop();
    applyTemplateToDraft(tpl);
  };

  const isoYmd = (draft.targetIsoDate || '2026-10-18').slice(0, 10);

  const TABS: Array<{ id: GildedEditorTab; label: string; icon: React.ReactNode }> = [
    { id: 'cover', label: 'Bìa & Cào ngày', icon: <Sparkles className="h-3.5 w-3.5" /> },
    { id: 'photos', label: 'Ảnh & Vòm', icon: <ImageIcon className="h-3.5 w-3.5" /> },
    { id: 'style', label: 'Chữ & Lớp', icon: <Layers className="h-3.5 w-3.5" /> },
    { id: 'family', label: 'Gia đình & Lịch', icon: <Calendar className="h-3.5 w-3.5" /> },
    { id: 'venue', label: 'Địa điểm & Dress', icon: <MapPin className="h-3.5 w-3.5" /> },
    { id: 'rsvp', label: 'Mời khách, Nhạc & Quà', icon: <Gift className="h-3.5 w-3.5" /> },
    { id: 'templates', label: 'Đổi mẫu', icon: <LayoutGrid className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-[#F4EFE6] text-[#2B231D]">
      {/* TOP BAR */}
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-[#E5D8C1] bg-white/95 px-3 py-2.5 shadow-2xs backdrop-blur-md sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <BrandLogo compact />
          <div className="hidden min-w-0 sm:block">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#24211E] px-2.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-[#F4D993]">
                {meta.code} • BÁN LẺ {formatVndShort(meta.retailPriceVnd)}
              </span>
              <h1 className="truncate text-xs font-bold text-[#2B231D]">{meta.name}</h1>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setPreviewEnvelopeOpen(false);
              setMobilePane('preview');
            }}
            className="hidden cursor-pointer items-center gap-1.5 rounded-full border border-[#DFCCA3] bg-[#FAF6EE] px-3 py-1.5 text-xs font-semibold text-[#7A5720] hover:bg-[#F3E9D4] sm:inline-flex"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Xem mở phong bì</span>
          </button>

          <div className="hidden items-center rounded-full border border-[#E5D8C1] bg-[#FAF8F4] p-0.5 lg:flex">
            <button
              type="button"
              onClick={() => setPreviewDevice('mobile')}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                previewDevice === 'mobile' ? 'bg-[#2B231D] text-white' : 'text-[#6B5E50]'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>Điện thoại</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewDevice('desktop')}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                previewDevice === 'desktop' ? 'bg-[#2B231D] text-white' : 'text-[#6B5E50]'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              <span>Rộng</span>
            </button>
          </div>

          {!ownsRetailTemplate && (
            <button
              type="button"
              onClick={() => setRetailBuyModalOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D4B063] bg-[#FFF8E6] px-3 py-1.5 text-xs font-bold text-[#8A611E] hover:bg-[#FBF0D2]"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Mua mẫu {formatVndShort(meta.retailPriceVnd)}</span>
            </button>
          )}

          <button
            type="button"
            disabled={publishing}
            onClick={() => void handlePublish()}
            className="btn-bridal-gold inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold shadow-sm transition hover:-translate-y-0.5 disabled:opacity-60"
          >
            {publishing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Share2 className="h-3.5 w-3.5" />
            )}
            <span>{publishing ? 'Đang xuất bản...' : 'Xuất bản'}</span>
          </button>
        </div>
      </header>

      {/* MOBILE EDIT / PREVIEW TOGGLE */}
      <div className="flex shrink-0 border-b border-[#E5D8C1] bg-white p-1.5 lg:hidden">
        <button
          type="button"
          onClick={() => setMobilePane('edit')}
          className={`flex-1 cursor-pointer rounded-xl py-1.5 text-xs font-bold transition ${
            mobilePane === 'edit' ? 'bg-[#2B231D] text-white' : 'text-[#6B5E50]'
          }`}
        >
          1. Chỉnh sửa nội dung
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('preview')}
          className={`flex-1 cursor-pointer rounded-xl py-1.5 text-xs font-bold transition ${
            mobilePane === 'preview' ? 'bg-[#2B231D] text-white' : 'text-[#6B5E50]'
          }`}
        >
          2. Xem thiệp trực tiếp
        </button>
      </div>

      {/* MAIN STUDIO WORKSPACE */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* LEFT EDITOR SIDEBAR */}
        <aside
          className={`${
            mobilePane === 'edit' ? 'flex' : 'hidden'
          } w-full shrink-0 flex-col border-r border-[#E5D8C1] bg-[#FAF7F0] lg:flex lg:w-[410px] xl:w-[440px]`}
        >
          {/* Tab Chips */}
          <div className="grid shrink-0 grid-cols-2 gap-1.5 border-b border-[#E8DEC8] bg-white p-3 sm:grid-cols-3">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-[11px] font-semibold transition ${
                  activeTab === t.id
                    ? 'border-[#2B231D] bg-[#2B231D] text-[#F6E2B0] shadow-xs'
                    : 'border-[#E8DEC8] bg-[#FAF8F4] text-[#5C4E3C] hover:border-[#C5A059]'
                }`}
              >
                {t.icon}
                <span className="truncate">{t.label}</span>
              </button>
            ))}
          </div>

          {publishError && !publishModalOpen && (
            <div className="mx-3 mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {publishError}
            </div>
          )}
          {uploadError && (
            <div className="mx-3 mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {uploadError}
            </div>
          )}

          {/* Tab Panel Body */}
          <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto p-3.5">
            {/* TAB 1: COVER & SCRATCH DATE */}
            {activeTab === 'cover' && (
              <>
                <div className="space-y-3 rounded-2xl border border-[#E7DEC8] bg-white p-4 shadow-xs">
                  <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#8F6520]">
                    Cặp Đôi &amp; Phong Bì Ánh Kim
                  </h2>
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="block">
                      <span className="mb-1 block text-[11px] font-medium text-[#6C5D49]">
                        Tên ngắn Chú Rể
                      </span>
                      <input
                        type="text"
                        value={draft.groom.shortName}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            groom: { ...p.groom, shortName: e.target.value },
                          }))
                        }
                        className="w-full rounded-xl border border-[#E2D6BE] bg-[#FAF8F4] px-3 py-2 text-xs"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[11px] font-medium text-[#6C5D49]">
                        Tên ngắn Cô Dâu
                      </span>
                      <input
                        type="text"
                        value={draft.bride.shortName}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            bride: { ...p.bride, shortName: e.target.value },
                          }))
                        }
                        className="w-full rounded-xl border border-[#E2D6BE] bg-[#FAF8F4] px-3 py-2 text-xs"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="mb-1 block text-[11px] font-medium text-[#6C5D49]">
                      Dòng gợi ý trên bìa phong bì
                    </span>
                    <input
                      type="text"
                      value={gilded.envelopeHintText}
                      onChange={(e) => patchGilded({ envelopeHintText: e.target.value })}
                      className="w-full rounded-xl border border-[#E2D6BE] bg-[#FAF8F4] px-3 py-2 text-xs"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1 block text-[11px] font-medium text-[#6C5D49]">
                      Tiêu đề trên vòm ảnh chính
                    </span>
                    <input
                      type="text"
                      value={gilded.heroEyebrow}
                      onChange={(e) => patchGilded({ heroEyebrow: e.target.value })}
                      className="w-full rounded-xl border border-[#E2D6BE] bg-[#FAF8F4] px-3 py-2 text-xs"
                    />
                  </label>
                </div>

                <div className="space-y-3 rounded-2xl border border-[#E7DEC8] bg-white p-4 shadow-xs">
                  <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#8F6520]">
                    Thẻ Cào Lá Vàng &amp; Ngày Cưới
                  </h2>
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="block">
                      <span className="mb-1 block text-[11px] font-medium text-[#6C5D49]">
                        Ngày cưới (tự đổi Âm lịch)
                      </span>
                      <input
                        type="date"
                        value={isoYmd}
                        onChange={(e) => handleDateChange(e.target.value)}
                        className="w-full rounded-xl border border-[#E2D6BE] bg-[#FAF8F4] px-3 py-2 text-xs"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[11px] font-medium text-[#6C5D49]">
                        Giờ tổ chức
                      </span>
                      <input
                        type="text"
                        value={draft.weddingTimeDisplay}
                        onChange={(e) => handleTimeChange(e.target.value)}
                        placeholder="18:00"
                        className="w-full rounded-xl border border-[#E2D6BE] bg-[#FAF8F4] px-3 py-2 text-xs"
                      />
                    </label>
                  </div>
                  <label className="block">
                    <span className="mb-1 block text-[11px] font-medium text-[#6C5D49]">
                      Ngày Âm lịch hiển thị
                    </span>
                    <input
                      type="text"
                      value={draft.lunarDateDisplay}
                      onChange={(e) => {
                        const nextLunar = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          lunarDateDisplay: nextLunar,
                          events: syncEventsWithSchedule(prev.events, {
                            prevLunar: prev.lunarDateDisplay,
                            nextLunar,
                          }),
                        }));
                      }}
                      className="w-full rounded-xl border border-[#E2D6BE] bg-[#FAF8F4] px-3 py-2 text-xs"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-[11px] font-medium text-[#6C5D49]">
                      Tiêu đề mục cào thẻ
                    </span>
                    <input
                      type="text"
                      value={gilded.scratchSectionTitle}
                      onChange={(e) => patchGilded({ scratchSectionTitle: e.target.value })}
                      className="w-full rounded-xl border border-[#E2D6BE] bg-[#FAF8F4] px-3 py-2 text-xs"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-[11px] font-medium text-[#6C5D49]">
                      Hướng dẫn cào nhũ vàng
                    </span>
                    <input
                      type="text"
                      value={gilded.scratchInstructionText}
                      onChange={(e) => patchGilded({ scratchInstructionText: e.target.value })}
                      className="w-full rounded-xl border border-[#E2D6BE] bg-[#FAF8F4] px-3 py-2 text-xs"
                    />
                  </label>
                </div>
              </>
            )}

            {/* TAB 2: PHOTOS */}
            {activeTab === 'photos' && (
              <div className="space-y-3 rounded-2xl border border-[#E7DEC8] bg-white p-4 shadow-xs">
                <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#8F6520]">
                  Tải Ảnh Vòm Bìa, Địa Điểm &amp; 6 Ảnh Album
                </h2>
                <p className="text-[11px] text-[#7A6C58]">
                  Bạn có thể tải ảnh tại đây hoặc chạm trực tiếp nút <strong>Đổi ảnh</strong> ngay trên khung xem trước.
                </p>

                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      { slot: 'heroPhotoUrl', label: 'Ảnh bìa vòm chính', url: draft.heroPhotoUrl },
                      { slot: 'venuePhotoUrl', label: 'Ảnh sảnh tiệc / địa điểm', url: gilded.venuePhotoUrl },
                    ] as const
                  ).map((item) => (
                    <label
                      key={item.slot}
                      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-xl border border-[#E5D8C1] bg-[#FAF8F4]"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFE6D6]">
                        <img src={item.url} alt={item.label} className="h-full w-full object-cover" />
                      </div>
                      <div className="flex items-center justify-between px-2.5 py-2 text-[10.5px] font-semibold text-[#4B3B26]">
                        <span className="truncate">{item.label}</span>
                        <Camera className="h-3.5 w-3.5 shrink-0 text-[#B98D44]" />
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handleUploadPhoto(item.slot, f);
                          e.target.value = '';
                        }}
                      />
                    </label>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  {[0, 1, 2, 3, 4, 5].map((idx) => {
                    const url =
                      draft.gallery[idx] || '/images/vn-wedding/couple-studio-ivory.webp';
                    return (
                      <label
                        key={idx}
                        className="group relative flex cursor-pointer flex-col overflow-hidden rounded-xl border border-[#E5D8C1] bg-[#FAF8F4]"
                      >
                        <div className="aspect-[3/4] w-full overflow-hidden bg-[#EFE6D6]">
                          <img
                            src={url}
                            alt={`Album ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <span className="py-1 text-center text-[10px] font-semibold text-[#5C4B34]">
                          {uploadingSlot === `gallery:${idx}` ? 'Đang tải...' : `Ảnh ${idx + 1}`}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) void handleUploadPhoto(`gallery:${idx}`, f);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: FONTS, LAYER DRAG & AUTO-SCROLL */}
            {activeTab === 'style' && (
              <StudioFontAndScrollPanel
                customDesign={draft.customDesign}
                accentVariant="gold"
                layerEditMode={layerEditMode}
                onToggleLayerEditMode={setLayerEditMode}
                selectedLayerId={selectedLayerId}
                onSelectLayerId={setSelectedLayerId}
                layerSlots={GILDED_LAYER_SLOTS}
                onPatchDesign={patchCustomDesign}
                onUpdateLayerOverride={updateLayerOverride}
                onResetLayerOverride={resetLayerOverride}
                onResetAllLayers={resetAllLayers}
              />
            )}

            {/* TAB 4: FAMILY & TIMELINE */}
            {activeTab === 'family' && (
              <>
                <div className="space-y-3 rounded-2xl border border-[#E7DEC8] bg-white p-4 shadow-xs">
                  <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#8F6520]">
                    Thông Tin Hai Họ
                  </h2>
                  <label className="block">
                    <span className="mb-1 block text-[11px] font-medium text-[#6C5D49]">
                      Họ tên đầy đủ Chú Rể
                    </span>
                    <input
                      type="text"
                      value={draft.groom.fullName}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          groom: { ...p.groom, fullName: e.target.value },
                        }))
                      }
                      className="w-full rounded-xl border border-[#E2D6BE] bg-[#FAF8F4] px-3 py-2 text-xs"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={draft.groom.fatherName}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          groom: { ...p.groom, fatherName: e.target.value },
                        }))
                      }
                      placeholder="Bố Chú Rể"
                      className="rounded-xl border border-[#E2D6BE] bg-[#FAF8F4] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={draft.groom.motherName}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          groom: { ...p.groom, motherName: e.target.value },
                        }))
                      }
                      placeholder="Mẹ Chú Rể"
                      className="rounded-xl border border-[#E2D6BE] bg-[#FAF8F4] px-3 py-2 text-xs"
                    />
                  </div>
                  <label className="block">
                    <span className="mb-1 block text-[11px] font-medium text-[#6C5D49]">
                      Họ tên đầy đủ Cô Dâu
                    </span>
                    <input
                      type="text"
                      value={draft.bride.fullName}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          bride: { ...p.bride, fullName: e.target.value },
                        }))
                      }
                      className="w-full rounded-xl border border-[#E2D6BE] bg-[#FAF8F4] px-3 py-2 text-xs"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={draft.bride.fatherName}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          bride: { ...p.bride, fatherName: e.target.value },
                        }))
                      }
                      placeholder="Bố Cô Dâu"
                      className="rounded-xl border border-[#E2D6BE] bg-[#FAF8F4] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={draft.bride.motherName}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          bride: { ...p.bride, motherName: e.target.value },
                        }))
                      }
                      placeholder="Mẹ Cô Dâu"
                      className="rounded-xl border border-[#E2D6BE] bg-[#FAF8F4] px-3 py-2 text-xs"
                    />
                  </div>
                  <label className="block">
                    <span className="mb-1 block text-[11px] font-medium text-[#6C5D49]">
                      Lời mời trân trọng
                    </span>
                    <textarea
                      rows={3}
                      value={gilded.proclamationBody}
                      onChange={(e) => patchGilded({ proclamationBody: e.target.value })}
                      className="w-full resize-none rounded-xl border border-[#E2D6BE] bg-[#FAF8F4] px-3 py-2 text-xs"
                    />
                  </label>
                </div>

                <div className="space-y-3 rounded-2xl border border-[#E7DEC8] bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#8F6520]">
                      Lịch Trình Hôn Lễ
                    </h2>
                    <button
                      type="button"
                      onClick={handleAddTimelineItem}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#FAF4E8] px-2.5 py-1 text-[10.5px] font-semibold text-[#8A611E] hover:bg-[#F2E6CC]"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Thêm mốc</span>
                    </button>
                  </div>
                  <div className="space-y-2">
                    {timeline.map((item, idx) => (
                      <div
                        key={item.id || idx}
                        className="flex items-center gap-1.5 rounded-xl border border-[#ECE1CC] bg-[#FAF8F4] p-2"
                      >
                        <input
                          type="text"
                          value={item.time}
                          onChange={(e) => handleUpdateTimelineItem(idx, { time: e.target.value })}
                          className="w-16 rounded-lg border border-[#E2D6BE] bg-white px-2 py-1 text-center text-xs font-semibold"
                        />
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => handleUpdateTimelineItem(idx, { title: e.target.value })}
                          className="min-w-0 flex-1 rounded-lg border border-[#E2D6BE] bg-white px-2.5 py-1 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveTimelineItem(idx)}
                          aria-label="Xóa mốc lịch trình"
                          className="cursor-pointer rounded-lg p-1 text-[#9A8A72] hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* TAB 5: VENUE & DRESS CODE */}
            {activeTab === 'venue' && (
              <>
                <div className="space-y-3 rounded-2xl border border-[#E7DEC8] bg-white p-4 shadow-xs">
                  <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#8F6520]">
                    Địa Điểm &amp; Google Maps
                  </h2>
                  <label className="block">
                    <span className="mb-1 block text-[11px] font-medium text-[#6C5D49]">
                      Tên sảnh tiệc / địa điểm
                    </span>
                    <input
                      type="text"
                      value={gilded.venueName}
                      onChange={(e) =>
                        patchGilded({
                          venueName: e.target.value,
                          venueMapUrl: buildGoogleMapsLinkFromAddress(
                            `${e.target.value} ${gilded.venueAddress}`
                          ),
                        })
                      }
                      className="w-full rounded-xl border border-[#E2D6BE] bg-[#FAF8F4] px-3 py-2 text-xs"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-[11px] font-medium text-[#6C5D49]">
                      Địa chỉ chi tiết
                    </span>
                    <textarea
                      rows={2}
                      value={gilded.venueAddress}
                      onChange={(e) =>
                        patchGilded({
                          venueAddress: e.target.value,
                          venueMapUrl: buildGoogleMapsLinkFromAddress(
                            `${gilded.venueName} ${e.target.value}`
                          ),
                        })
                      }
                      className="w-full resize-none rounded-xl border border-[#E2D6BE] bg-[#FAF8F4] px-3 py-2 text-xs"
                    />
                  </label>
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-[11px] font-medium text-[#6C5D49]">
                        Link Google Maps (dán link chia sẻ)
                      </span>
                      <a
                        href={sanitizeExternalUrl(gilded.venueMapUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#8A611E] hover:underline"
                      >
                        <span>Kiểm tra</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <input
                      type="url"
                      value={gilded.venueMapUrl}
                      onChange={(e) => patchGilded({ venueMapUrl: e.target.value })}
                      onPaste={(e) => {
                        const pasted = e.clipboardData.getData('text');
                        if (pasted) {
                          e.preventDefault();
                          patchGilded({ venueMapUrl: normalizeGoogleMapsInput(pasted) });
                        }
                      }}
                      onBlur={(e) =>
                        patchGilded({ venueMapUrl: normalizeGoogleMapsInput(e.target.value) })
                      }
                      placeholder="https://maps.app.goo.gl/..."
                      className="w-full rounded-xl border border-[#E2D6BE] bg-[#FAF8F4] px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-3 rounded-2xl border border-[#E7DEC8] bg-white p-4 shadow-xs">
                  <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#8F6520]">
                    <Palette className="h-3.5 w-3.5" />
                    <span>Dress Code — Bảng Màu Trang Phục</span>
                  </h2>
                  <div className="flex flex-wrap items-center gap-2">
                    {gilded.dressCodeColors.map((hex, i) => (
                      <div
                        key={`${hex}-${i}`}
                        className="flex items-center gap-1 rounded-full border border-[#E5D8C1] bg-[#FAF8F4] py-1 pl-1.5 pr-2"
                      >
                        <span
                          style={{ backgroundColor: hex }}
                          className="h-5 w-5 rounded-full border border-white shadow-xs"
                        />
                        <button
                          type="button"
                          aria-label="Xóa màu Dress Code"
                          onClick={() => {
                            if (gilded.dressCodeColors.length <= 1) return;
                            patchGilded({
                              dressCodeColors: gilded.dressCodeColors.filter((_, idx) => idx !== i),
                            });
                          }}
                          className="cursor-pointer text-[#8E7D65] hover:text-rose-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                    {gilded.dressCodeColors.length < 6 && (
                      <div className="flex items-center gap-1">
                        <input
                          type="color"
                          value={newSwatchColor}
                          onChange={(e) => setNewSwatchColor(e.target.value)}
                          className="h-7 w-7 cursor-pointer rounded-full border-0 bg-transparent"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            patchGilded({
                              dressCodeColors: [...gilded.dressCodeColors, newSwatchColor],
                            })
                          }
                          className="cursor-pointer rounded-full border border-[#DFCCA3] bg-[#FAF4E8] px-2.5 py-1 text-[10.5px] font-semibold text-[#8A611E]"
                        >
                          + Thêm màu
                        </button>
                      </div>
                    )}
                  </div>
                  <textarea
                    rows={2}
                    value={gilded.dressCodeNote}
                    onChange={(e) => patchGilded({ dressCodeNote: e.target.value })}
                    className="w-full resize-none rounded-xl border border-[#E2D6BE] bg-[#FAF8F4] px-3 py-2 text-xs"
                  />
                </div>
              </>
            )}

            {/* TAB 6: PERSONALIZED INVITES, MUSIC, VIETQR & GUEST LIST */}
            {activeTab === 'rsvp' && (
              <>
                <RetailPersonalizedInvitePanel
                  card={draft}
                  accentVariant="gold"
                  onUpdateCustomDesign={(updater) =>
                    updateDraft((p) => ({
                      ...p,
                      customDesign: updater(p.customDesign || {}),
                    }))
                  }
                  onPreviewEnvelope={() => setPreviewEnvelopeOpen(false)}
                />

                <OfficialMusicPickerPanel
                  music={draft.music}
                  onChangeMusic={(nextMusic) => updateDraft((p) => ({ ...p, music: nextMusic }))}
                  previewingTrackId={previewingTrackId}
                  onPreviewStateChange={setPreviewingTrackId}
                  accentVariant="gold"
                />

                <div className="space-y-3 rounded-2xl border border-[#E7DEC8] bg-white p-4 shadow-xs">
                  <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#8F6520]">
                    <Heart className="h-3.5 w-3.5" />
                    <span>Hộp Quà Mừng Cưới VietQR</span>
                  </h2>
                  {(['groom', 'bride'] as const).map((side) => {
                    const bank = side === 'groom' ? draft.bankGroom : draft.bankBride;
                    const key = side === 'groom' ? 'bankGroom' : 'bankBride';
                    return (
                      <div
                        key={side}
                        className="space-y-2 rounded-xl border border-[#ECE1CC] bg-[#FAF8F4] p-3"
                      >
                        <p className="text-[11px] font-bold text-[#5C472B]">
                          {side === 'groom' ? 'Tài khoản Nhà Trai' : 'Tài khoản Nhà Gái'}
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={bank.bankId}
                            onChange={(e) => {
                              const found = BANK_QUICK_LIST.find((b) => b.id === e.target.value);
                              updateDraft((p) => ({
                                ...p,
                                [key]: {
                                  ...p[key],
                                  bankId: e.target.value,
                                  bankName: found?.name || e.target.value,
                                },
                              }));
                            }}
                            className="rounded-lg border border-[#E2D6BE] bg-white px-2.5 py-1.5 text-xs"
                          >
                            {BANK_QUICK_LIST.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.name}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={bank.accountNumber}
                            onChange={(e) =>
                              updateDraft((p) => ({
                                ...p,
                                [key]: { ...p[key], accountNumber: e.target.value },
                              }))
                            }
                            placeholder="Số tài khoản"
                            className="rounded-lg border border-[#E2D6BE] bg-white px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <input
                          type="text"
                          value={bank.accountHolder}
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              [key]: { ...p[key], accountHolder: e.target.value },
                            }))
                          }
                          placeholder="Tên chủ tài khoản (VIẾT HOA KHÔNG DẤU)"
                          className="w-full rounded-lg border border-[#E2D6BE] bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-2xl border border-[#E7DEC8] bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#4B3B26]">
                      <Users className="h-3.5 w-3.5 text-[#C5A059]" />
                      <span>Khách RSVP ({rsvps.length}) &amp; Lời chúc ({wishes.length})</span>
                    </h3>
                    {(rsvps.length > 0 || wishes.length > 0) && (
                      <button
                        type="button"
                        onClick={() => {
                          if (!ownsRetailTemplate && !isVip) {
                            setRetailBuyModalOpen(true);
                            return;
                          }
                          exportGuestListToExcel({
                            slug: draft.slug,
                            eventTitle: `Lễ cưới ${draft.groom.shortName} & ${draft.bride.shortName}`,
                            rsvps,
                            wishes,
                          });
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#DFD5C5] bg-[#FAF8F4] px-2.5 py-1 text-[10px] font-semibold text-[#4A4035] hover:border-[#C5A059]"
                      >
                        <Download className="h-3 w-3" />
                        <span>{ownsRetailTemplate || isVip ? 'Xuất Excel' : 'Xuất Excel (Mở khóa)'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* TAB 7: SWITCH TEMPLATE */}
            {activeTab === 'templates' && (
              <div className="grid grid-cols-2 gap-2.5">
                {FULL_TEMPLATE_CATALOG.map((tpl) => {
                  const isCurrent = tpl.coverLayout === meta.coverLayout;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleSwitchTemplate(tpl)}
                      className={`group cursor-pointer overflow-hidden rounded-2xl border bg-white text-left transition ${
                        isCurrent
                          ? 'border-[#C5A059] ring-2 ring-[#C5A059]/30'
                          : 'border-[#E6DEC8] hover:border-[#C5A059]'
                      }`}
                    >
                      <div className="aspect-[9/13] w-full overflow-hidden">
                        <TemplateCoverPreview template={tpl} compact hideBadge />
                      </div>
                      <div className="p-2">
                        <p className="truncate text-[11px] font-bold text-[#2B231D]">{tpl.name}</p>
                        <p className="text-[9.5px] text-[#8A7A63]">
                          {tpl.retailPriceVnd
                            ? `Bán lẻ ${formatVndShort(tpl.retailPriceVnd)}`
                            : tpl.isVip
                              ? 'Gói VIP'
                              : 'Miễn phí'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        {/* RIGHT LIVE PREVIEW STAGE */}
        <section
          className={`${
            mobilePane === 'preview' ? 'flex' : 'hidden'
          } min-w-0 flex-1 flex-col items-center justify-start overflow-hidden bg-[#EAE2D3] p-3 lg:flex lg:p-5`}
        >
          {/* Preview Scene Switcher */}
          <div className="mb-3 flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#DFD2BA] bg-white/90 px-3 py-1.5 text-[11px] font-semibold shadow-2xs backdrop-blur-sm">
            <button
              type="button"
              onClick={() => setPreviewEnvelopeOpen(false)}
              className={`cursor-pointer rounded-full px-3 py-1 transition ${
                !previewEnvelopeOpen
                  ? 'bg-[#2B231D] text-[#F5DFA9]'
                  : 'text-[#6B5D4B] hover:text-[#2B231D]'
              }`}
            >
              1. Bìa Phong Bì Ánh Kim
            </button>
            <button
              type="button"
              onClick={() => setPreviewEnvelopeOpen(true)}
              className={`cursor-pointer rounded-full px-3 py-1 transition ${
                previewEnvelopeOpen
                  ? 'bg-[#2B231D] text-[#F5DFA9]'
                  : 'text-[#6B5D4B] hover:text-[#2B231D]'
              }`}
            >
              2. Nội Dung Thiệp &amp; Cào Ngày
            </button>
            <span className="hidden text-[10.5px] font-medium text-[#8B785D] sm:inline">
              • Chạm chữ/ảnh để sửa ngay
            </span>
          </div>

          {/* Device Frame */}
          <div
            className={`relative flex min-h-0 flex-1 justify-center overflow-hidden ${
              previewDevice === 'mobile' ? 'w-full max-w-[404px]' : 'w-full max-w-[500px]'
            }`}
          >
            <div
              ref={previewScrollRef}
              className="h-full w-full overflow-y-auto overflow-x-hidden rounded-[34px] border-[8px] border-[#24211E] bg-[#FAF6EE] shadow-[0_28px_80px_-20px_rgba(36,28,18,0.42)]"
            >
              <GildedMoonlightArchView
                card={draft}
                isPreview
                isMobileFrame
                guestName={draft.customDesign?.vipGuestPreviewName || undefined}
                envelopeOpenExternal={previewEnvelopeOpen}
                onEnvelopeOpenChange={setPreviewEnvelopeOpen}
                scrollContainerRef={previewScrollRef}
                onSelectEditSection={handleSelectEditSection}
                layerControls={layerControls}
                onInlinePatchGilded={patchGilded}
                onInlinePatchCouple={({ groomName, brideName }) =>
                  updateDraft((p) => ({
                    ...p,
                    groom: groomName !== undefined ? { ...p.groom, shortName: groomName } : p.groom,
                    bride: brideName !== undefined ? { ...p.bride, shortName: brideName } : p.bride,
                  }))
                }
                onInlinePatchFamily={({ side, fatherName, motherName, familyAddress }) =>
                  updateDraft((p) => ({
                    ...p,
                    [side]: {
                      ...p[side],
                      ...(fatherName !== undefined ? { fatherName } : {}),
                      ...(motherName !== undefined ? { motherName } : {}),
                      ...(familyAddress !== undefined ? { familyAddress } : {}),
                    },
                  }))
                }
                onInlinePatchTimeline={handleUpdateTimelineItem}
                onDirectUploadGildedPhoto={(slot, file) => void handleUploadPhoto(slot, file)}
                uploadingPhotoSlot={uploadingSlot}
              />
            </div>
          </div>
        </section>
      </div>

      {/* PUBLISH MODAL */}
      <AnimatePresence>
        {publishModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPublishModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl border border-[#E5D3AF] bg-white p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-bold text-[#2B231D]">
                  Xuất Bản Thiệp Thành Công!
                </h2>
                <button
                  type="button"
                  onClick={() => setPublishModalOpen(false)}
                  aria-label="Đóng"
                  className="cursor-pointer rounded-full p-1.5 text-[#7A6E62] hover:bg-[#FAF5EB]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4">
                <label className="mb-1 block text-[11px] font-semibold text-[#6E5C45]">
                  Tùy chỉnh đường dẫn thiệp
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={customSlugInput}
                    onChange={(e) => setCustomSlugInput(e.target.value)}
                    className="min-w-0 flex-1 rounded-xl border border-[#E2D6BE] bg-[#FAF8F4] px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    disabled={publishing}
                    onClick={() => void handleSaveCustomSlug()}
                    className="cursor-pointer rounded-xl bg-[#2B231D] px-3 py-2 text-xs font-semibold text-[#F5DFA9] hover:bg-[#3F342C]"
                  >
                    Đổi link
                  </button>
                </div>
              </div>

              {publishError && (
                <p className="mt-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {publishError}
                </p>
              )}

              <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#E8DEC8] bg-[#FAF8F4] p-2.5">
                <span className="min-w-0 flex-1 truncate text-xs font-medium text-[#4B3B26]">
                  {publishedUrl}
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await copyTextSafely(publishedUrl);
                    if (!ok) return;
                    setCopiedLink(true);
                    window.setTimeout(() => setCopiedLink(false), 2000);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#2B231D] shadow-2xs"
                >
                  {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedLink ? 'Đã chép' : 'Chép'}</span>
                </button>
                <a
                  href={publishedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-[#9B722E] px-2.5 py-1.5 text-[11px] font-semibold text-white"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Mở</span>
                </a>
              </div>

              <button
                type="button"
                onClick={async () => {
                  const msg = buildMessengerZaloShareMessage(draft, '', publishedUrl, false);
                  const ok = await copyTextSafely(msg);
                  if (!ok) return;
                  setCopiedShareMsg(true);
                  window.setTimeout(() => setCopiedShareMsg(false), 2200);
                }}
                className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E2D6BE] bg-[#FAF8F4] py-2.5 text-xs font-semibold text-[#3B2E1E] hover:border-[#C5A059]"
              >
                {copiedShareMsg ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[#A5813E]" />
                )}
                <span>
                  {copiedShareMsg
                    ? 'Đã chép lời mời gửi Zalo / Messenger!'
                    : 'Chép tin nhắn mời gửi Zalo / Messenger'}
                </span>
              </button>

              <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#ECE1CC] bg-[#FAF8F4] p-4">
                <div ref={qrWrapRef} className="rounded-xl bg-white p-3 shadow-xs">
                  <QRCodeSVG value={publishedUrl || window.location.origin} size={148} level="M" />
                </div>
                <button
                  type="button"
                  disabled={qrDownloading}
                  onClick={() => void handleDownloadQr()}
                  className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#2B231D] shadow-xs ring-1 ring-[#E2D6BE]"
                >
                  <QrCode className="h-3.5 w-3.5 text-[#A5813E]" />
                  <span>{qrDownloading ? 'Đang tạo ảnh QR...' : 'Tải ảnh mã QR'}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* RETAIL PURCHASE MODAL (119K) */}
      <RetailTemplatePurchaseModal
        isOpen={retailBuyModalOpen}
        onClose={() => setRetailBuyModalOpen(false)}
        templateId={bespokeId}
        templateName={meta.name}
        templateCode={meta.code}
        priceVnd={meta.retailPriceVnd}
        highlights={meta.highlights}
        cardSlug={draft.slug}
        onPurchased={async () => {
          await refreshUser();
          await refreshPurchasedTemplates();
        }}
      />
    </div>
  );
};
