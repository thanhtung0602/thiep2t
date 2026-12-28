import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Camera,
  Check,
  Copy,
  Disc3,
  Download,
  ExternalLink,
  Gift,
  Heart,
  LayoutTemplate,
  Layers,
  Loader2,
  MapPin,
  Monitor,
  Move,
  Play,
  Printer,
  QrCode,
  Share2,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../../context/AuthContext';
import { useWedding } from '../../context/WeddingContext';
import { VIETNAM_BANKS } from '../../data/sampleData';
import { FULL_TEMPLATE_CATALOG } from '../../data/templateCatalog';
import { CustomDesignConfig, OliveVinylBespokeData, SubElementOverride } from '../../types/wedding';
import {
  BESPOKE_TEMPLATE_REGISTRY,
  formatVndPrice,
  formatVndShort,
  isBespokeTemplateLayout,
  resolveOliveVinylData,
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
  syncEventsWithSchedule,
} from '../../utils/weddingDateSync';
import { BrandLogo } from '../BrandLogo';
import { OfficialMusicPickerPanel } from '../OfficialMusicPickerPanel';
import { BespokeLayerSlotMeta, StudioFontAndScrollPanel } from '../StudioFontAndScrollPanel';
import { TemplateCoverPreview } from '../TemplateCoverPreview';
import { BespokeLayerControls } from './BespokeDraggableItem';
import { FlatLaySectionFocusId } from './FlatLayPearlInvitationView';
import { OliveVinylBotanicalView } from './OliveVinylBotanicalView';
import { RetailPersonalizedInvitePanel } from './RetailPersonalizedInvitePanel';
import { RetailTemplatePurchaseModal } from './RetailTemplatePurchaseModal';
const PrintPaperStudioModal = lazy(() =>
  import('../print/PrintPaperStudioModal').then((m) => ({
    default: m.PrintPaperStudioModal,
  }))
);

type OliveEditorTab = 'cover' | 'photos' | 'style' | 'family' | 'venue' | 'rsvp' | 'templates';

const OLIVE_LAYER_SLOTS: BespokeLayerSlotMeta[] = [
  { slotId: 'ov-polaroid-groom', label: 'Ảnh Polaroid Chú rể', isPhoto: true },
  { slotId: 'ov-polaroid-bride', label: 'Ảnh Polaroid Cô dâu', isPhoto: true },
  { slotId: 'ov-ceremony-photo-1', label: 'Ảnh lễ cưới 1', isPhoto: true },
  { slotId: 'ov-ceremony-photo-2', label: 'Ảnh lễ cưới 2', isPhoto: true },
  { slotId: 'ov-vinyl-peek', label: 'Đĩa than sau phong bì' },
  { slotId: 'ov-fern-sprig', label: 'Nhành lá Ô-liu' },
  { slotId: 'ov-save-date-note', label: 'Thẻ Save The Date' },
  { slotId: 'ov-gardenia-flower', label: 'Bông hoa trắng' },
  { slotId: 'ov-wax-seal', label: 'Con dấu sáp' },
];

const QUICK_VN_PHOTOS = [
  '/images/vn-wedding/couple-studio-ivory.webp',
  '/images/vn-wedding/couple-garden-sunlight.webp',
  '/images/vn-wedding/couple-dalat-pine.webp',
  '/images/vn-wedding/couple-editorial-bw.webp',
  '/images/vn-wedding/couple-aodai-ivory.webp',
  '/images/vn-wedding/couple-aodai-red.webp',
  '/images/vn-wedding/groom-vest-ivory.webp',
  '/images/vn-wedding/bride-gown-classic.webp',
];

const SECTION_TO_OLIVE_TAB: Record<FlatLaySectionFocusId, OliveEditorTab> = {
  envelope: 'cover',
  hero: 'photos',
  story: 'family',
  countdown: 'cover',
  timeline: 'family',
  info: 'family',
  venue: 'venue',
  rsvp: 'rsvp',
  gifts: 'rsvp',
};

const WEEKDAY_VN = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
];

export const OliveVinylStudioEditor: React.FC = () => {
  const bespokeId = 'olive-vinyl-botanical' as const;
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
  const olive = useMemo(() => resolveOliveVinylData(draft), [draft]);

  usePageSeo({
    title: `${meta.name} — Thiệp 2T Studio`,
    description: meta.tagline,
    canonicalPath: '/create',
  });

  const [activeTab, setActiveTab] = useState<OliveEditorTab>('cover');
  const [activeFocusSection, setActiveFocusSection] = useState<FlatLaySectionFocusId | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'desktop'>('mobile');
  const [envelopeOpen, setEnvelopeOpen] = useState<boolean>(true);
  const [replayNonce, setReplayNonce] = useState(0);
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);

  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewingTrackId, setPreviewingTrackId] = useState<string | null>(null);
  const [layerEditMode, setLayerEditMode] = useState<boolean>(false);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);

  const patchCustomDesign = (patch: Partial<CustomDesignConfig>) => {
    updateDraft((prev) => ({
      ...prev,
      customDesign: {
        ...prev.customDesign,
        ...patch,
      },
    }));
  };

  const handleUpdateLayerOverride = (slotId: string, patch: Partial<SubElementOverride>) => {
    updateDraft((prev) => ({
      ...prev,
      customDesign: {
        ...prev.customDesign,
        subElementOverrides: {
          ...(prev.customDesign?.subElementOverrides || {}),
          [slotId]: {
            ...(prev.customDesign?.subElementOverrides?.[slotId] || {}),
            ...patch,
          },
        },
      },
    }));
  };

  const handleResetLayerOverride = (slotId: string) => {
    updateDraft((prev) => {
      const next = { ...(prev.customDesign?.subElementOverrides || {}) };
      delete next[slotId];
      return {
        ...prev,
        customDesign: {
          ...prev.customDesign,
          subElementOverrides: next,
        },
      };
    });
  };

  const handleResetAllLayers = () => {
    setSelectedLayerId(null);
    updateDraft((prev) => ({
      ...prev,
      customDesign: {
        ...prev.customDesign,
        subElementOverrides: {},
      },
    }));
  };

  const layerControls: BespokeLayerControls = {
    enabled: layerEditMode,
    selectedSlotId: selectedLayerId,
    overrides: draft.customDesign?.subElementOverrides || {},
    onSelect: (slotId) => {
      setSelectedLayerId(slotId);
      if (slotId) setActiveTab('style');
    },
    onUpdate: handleUpdateLayerOverride,
    onReset: handleResetLayerOverride,
  };

  // Retail 139K & Publish Modals
  const [retailBuyModalOpen, setRetailBuyModalOpen] = useState(false);
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [publishedUrl, setPublishedUrl] = useState('');
  const [publishedSlug, setPublishedSlug] = useState('');
  const [modalSlugInput, setModalSlugInput] = useState('');
  const [slugSaving, setSlugSaving] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedShareMsg, setCopiedShareMsg] = useState(false);
  const [qrDownloading, setQrDownloading] = useState(false);

  const qrWrapRef = useRef<HTMLDivElement | null>(null);
  const previewScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const unsub = musicPlayer.subscribe((playing, trackId) => {
      setPreviewingTrackId(playing ? trackId : null);
    });
    return () => {
      unsub();
      musicPlayer.stop();
    };
  }, []);

  useEffect(() => {
    if (draft.isPublished && draft.slug) {
      void syncCardFeedback(draft.slug);
    }
  }, [draft.isPublished, draft.slug, syncCardFeedback]);

  const patchOlive = (patch: Partial<OliveVinylBespokeData>) => {
    updateDraft((prev) => ({
      ...prev,
      customDesign: {
        ...prev.customDesign,
        bespokeTemplateId: bespokeId,
        oliveVinylData: {
          ...prev.customDesign?.oliveVinylData,
          ...patch,
        },
      },
    }));
  };

  const handlePatchFamily = ({
    side,
    fatherName,
    motherName,
    familyAddress,
  }: {
    side: 'groom' | 'bride';
    fatherName?: string;
    motherName?: string;
    familyAddress?: string;
  }) => {
    updateDraft((prev) => ({
      ...prev,
      [side]: {
        ...prev[side],
        ...(fatherName !== undefined ? { fatherName } : {}),
        ...(motherName !== undefined ? { motherName } : {}),
        ...(familyAddress !== undefined ? { familyAddress } : {}),
      },
    }));
  };

  const handleSelectEditSection = (section: FlatLaySectionFocusId) => {
    setActiveFocusSection(section);
    setActiveTab(SECTION_TO_OLIVE_TAB[section]);
    setMobilePanelOpen(true);
  };

  const handleReplayEnvelope = () => {
    if (previewScrollRef.current) {
      previewScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setEnvelopeOpen(false);
    setReplayNonce((n) => n + 1);
  };

  const handleUploadPhoto = async (
    slot: 'heroPhotoUrl' | 'groomAvatar' | 'brideAvatar' | `gallery:${number}`,
    file?: File | null
  ) => {
    if (!file) return;
    setUploadError(null);
    setUploadingSlot(slot);
    try {
      const uploadedUrl = await uploadMediaFile(file);
      applyPhotoUrlToSlot(slot, uploadedUrl);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Không thể tải ảnh lên. Vui lòng thử ảnh nhỏ hơn.'
      );
    } finally {
      setUploadingSlot(null);
    }
  };

  const applyPhotoUrlToSlot = (
    slot: 'heroPhotoUrl' | 'groomAvatar' | 'brideAvatar' | `gallery:${number}`,
    url: string
  ) => {
    if (slot === 'heroPhotoUrl') {
      updateDraft((prev) => ({ ...prev, heroPhotoUrl: url }));
    } else if (slot === 'groomAvatar') {
      updateDraft((prev) => ({ ...prev, groom: { ...prev.groom, avatarUrl: url } }));
    } else if (slot === 'brideAvatar') {
      updateDraft((prev) => ({ ...prev, bride: { ...prev.bride, avatarUrl: url } }));
    } else if (slot.startsWith('gallery:')) {
      const idx = Number(slot.split(':')[1]);
      updateDraft((prev) => {
        const next = [...prev.gallery];
        while (next.length <= idx) {
          next.push('/images/vn-wedding/couple-studio-ivory.webp');
        }
        next[idx] = url;
        return { ...prev, gallery: next };
      });
    }
  };

  const parsedTargetDate = useMemo(() => {
    const p = extractYmdHmFromIso(draft.targetIsoDate, '2026-07-19', '11:00');
    return {
      date: p.ymd,
      time: p.hm,
    };
  }, [draft.targetIsoDate]);

  const handleDateChange = (dateYmd: string, timeHm: string) => {
    const cleanDate = dateYmd || '2026-07-19';
    const cleanTime = timeHm || '11:00';
    const parsed = extractYmdHmFromIso(`${cleanDate}T${cleanTime}:00+07:00`, '2026-07-19', '11:00');
    const dd = String(parsed.day).padStart(2, '0');
    const mm = String(parsed.month).padStart(2, '0');
    const dotted = `${dd}.${mm}.${parsed.year}`;
    const weekday = WEEKDAY_VN[parsed.weekdayIndex] || 'Chủ Nhật';
    const displayLong = `${weekday}, ${dd} Tháng ${mm}, ${parsed.year}`;
    const [hh, min] = parsed.hm.split(':');
    const timeVn = `${hh} giờ ${min}`;
    const autoLunar = computeCleanLunarDisplay(parsed.ymd) || draft.lunarDateDisplay;
    const iso = `${parsed.ymd}T${parsed.hm}:00+07:00`;

    updateDraft((prev) => ({
      ...prev,
      targetIsoDate: iso,
      weddingDateDisplay: displayLong,
      weddingTimeDisplay: parsed.hm,
      lunarDateDisplay: autoLunar,
      events: syncEventsWithSchedule(prev.events, {
        prevDate: prev.weddingDateDisplay,
        prevTime: prev.weddingTimeDisplay,
        prevLunar: prev.lunarDateDisplay,
        nextDate: displayLong,
        nextTime: parsed.hm,
        nextLunar: autoLunar,
        forceUpdateMainEventTime: true,
      }),
      customDesign: {
        ...prev.customDesign,
        bespokeTemplateId: bespokeId,
        oliveVinylData: {
          ...prev.customDesign?.oliveVinylData,
          ceremonyTimeLine: `Lúc ${timeVn} phút`,
          receptionDateLine: dotted,
          receptionTimeLine: `Vào lúc ${timeVn} • ${weekday}`,
          receptionLunarLine: `(${autoLunar})`,
        },
      },
    }));
  };

  const handlePublish = async (overrideSlug?: string) => {
    if (isPublishing) return;

    // STRICT 139K RETAIL CHECK
    if (meta.retailPriceVnd > 0 && !ownsRetailTemplate) {
      setPublishError(
        isAuthenticated
          ? `Tài khoản chưa mua mẫu bán lẻ "${meta.name}" (${formatVndPrice(meta.retailPriceVnd)}). Vui lòng thanh toán để mở khóa xuất bản vĩnh viễn!`
          : `Mẫu "${meta.name}" là thiệp bán lẻ (${formatVndPrice(meta.retailPriceVnd)}). Vui lòng đăng nhập và thanh toán để xuất bản!`
      );
      setRetailBuyModalOpen(true);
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
      const url = `${window.location.origin}/cuoi/${result.slug}`;
      setPublishedSlug(result.slug);
      setModalSlugInput(result.slug);
      setPublishedUrl(url);
      setPublishModalOpen(true);
    } catch (err) {
      setPublishError(err instanceof Error ? err.message : 'Có lỗi khi xuất bản thiệp.');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleSaveCustomSlug = async () => {
    const cleaned = slugifyVietnamese(modalSlugInput);
    if (!cleaned || slugSaving) return;
    setSlugSaving(true);
    setPublishError(null);
    try {
      const result = await publishDraft(cleaned, { strictSlug: true });
      const url = `${window.location.origin}/cuoi/${result.slug}`;
      setPublishedSlug(result.slug);
      setModalSlugInput(result.slug);
      setPublishedUrl(url);
    } catch (err) {
      setPublishError(err instanceof Error ? err.message : 'Đường dẫn này đã được sử dụng.');
    } finally {
      setSlugSaving(false);
    }
  };

  const handleDownloadQr = async () => {
    const svg = qrWrapRef.current?.querySelector('svg');
    if (!svg || qrDownloading) return;
    setQrDownloading(true);
    setPublishError(null);
    try {
      const pngResult = await renderQrSvgToPng(svg, {
        title: `${draft.groom.shortName} & ${draft.bride.shortName}`,
        subtitle: publishedUrl.replace(/^https?:\/\//, ''),
      });
      await saveQrPngBlob(pngResult.blob, `qr-thiep-${publishedSlug || draft.slug}.png`);
    } catch {
      setPublishError('Không thể xuất ảnh mã QR lúc này. Bạn có thể chụp màn hình trực tiếp mã QR nhé.');
    } finally {
      setQrDownloading(false);
    }
  };

  const rsvps = getRsvpsBySlug(draft.slug);
  const wishes = getWishesBySlug(draft.slug);

  const gallerySlots: Array<{
    slot: `gallery:${number}`;
    label: string;
    hint: string;
    url: string;
  }> = [
    {
      slot: 'gallery:0',
      label: 'Polaroid Phong Bì Giữa (Trái)',
      hint: 'Hiện trong phong bì ô-liu thứ 2',
      url: draft.gallery[0] || '/images/vn-wedding/couple-studio-ivory.webp',
    },
    {
      slot: 'gallery:1',
      label: 'Polaroid Phong Bì Giữa (Phải)',
      hint: 'Hiện trong phong bì ô-liu thứ 2',
      url: draft.gallery[1] || '/images/vn-wedding/couple-garden-sunlight.webp',
    },
    {
      slot: 'gallery:2',
      label: 'Album Dọc 1 (Trái)',
      hint: 'Bộ 3 ảnh dọc Triptych',
      url: draft.gallery[2] || '/images/vn-wedding/couple-dalat-pine.webp',
    },
    {
      slot: 'gallery:3',
      label: 'Album Dọc 2 (Giữa & Nền Kết)',
      hint: 'Hiện ở giữa Triptych & nền ảnh kết',
      url: draft.gallery[3] || '/images/vn-wedding/couple-editorial-bw.webp',
    },
    {
      slot: 'gallery:4',
      label: 'Album Dọc 3 (Phải)',
      hint: 'Bộ 3 ảnh dọc Triptych',
      url: draft.gallery[4] || '/images/vn-wedding/couple-aodai-ivory.webp',
    },
    {
      slot: 'gallery:5',
      label: 'Ảnh Ngang Cuối Album',
      hint: 'Ngay phía trên vòm Sổ lưu bút',
      url: draft.gallery[5] || '/images/vn-wedding/couple-aodai-red.webp',
    },
  ];

  const TABS: { id: OliveEditorTab; label: string; icon: React.ReactNode }[] = [
    { id: 'cover', label: 'Bìa & Đĩa Than', icon: <Disc3 className="h-3.5 w-3.5" /> },
    { id: 'photos', label: 'Ảnh & Album', icon: <Camera className="h-3.5 w-3.5" /> },
    { id: 'style', label: 'Phông & Lớp', icon: <Layers className="h-3.5 w-3.5" /> },
    { id: 'family', label: 'Hai Họ & Lễ', icon: <Heart className="h-3.5 w-3.5" /> },
    { id: 'venue', label: 'Tiệc & Bản Đồ', icon: <MapPin className="h-3.5 w-3.5" /> },
    { id: 'rsvp', label: 'Mời Khách & Quà', icon: <Gift className="h-3.5 w-3.5" /> },
    { id: 'templates', label: 'Đổi Mẫu', icon: <LayoutTemplate className="h-3.5 w-3.5" /> },
  ];

  const renderEditorFields = () => (
    <div className="space-y-4 pb-8">
      {/* ====================================================================
          TAB STYLE: PHÔNG CHỮ, KÉO VỊ TRÍ CHÌM/NỔI LỚP, CĂN ẢNH & TỰ ĐỘNG CUỘN
         ==================================================================== */}
      {activeTab === 'style' && (
        <StudioFontAndScrollPanel
          customDesign={draft.customDesign}
          accentVariant="olive"
          layerEditMode={layerEditMode}
          onToggleLayerEditMode={(next) => {
            setLayerEditMode(next);
            if (!next) setSelectedLayerId(null);
          }}
          selectedLayerId={selectedLayerId}
          onSelectLayerId={setSelectedLayerId}
          layerSlots={OLIVE_LAYER_SLOTS}
          onPatchDesign={patchCustomDesign}
          onUpdateLayerOverride={handleUpdateLayerOverride}
          onResetLayerOverride={handleResetLayerOverride}
          onResetAllLayers={handleResetAllLayers}
        />
      )}

      {/* ====================================================================
          TAB 1: BÌA PHONG BÌ Ô-LIU, NGÀY CƯỚI & ĐĨA THAN PHÁT NHẠC
         ==================================================================== */}
      {activeTab === 'cover' && (
        <>
          <div className="rounded-2xl border border-[#DFE6D8] bg-white p-4 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#3B4E2D]">
              1. Tên Cặp Đôi &amp; Bìa Phong Bì Ô-Liu
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                  Tên Chú Rể
                </label>
                <input
                  type="text"
                  value={draft.groom.shortName}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      groom: { ...p.groom, shortName: e.target.value, fullName: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs font-medium text-[#283320] outline-none focus:border-[#4A5E39]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                  Tên Cô Dâu
                </label>
                <input
                  type="text"
                  value={draft.bride.shortName}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      bride: { ...p.bride, shortName: e.target.value, fullName: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs font-medium text-[#283320] outline-none focus:border-[#4A5E39]"
                />
              </div>
            </div>

            <div className="mt-3 space-y-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                  Dòng hướng dẫn dưới dấu sáp phong bì
                </label>
                <input
                  type="text"
                  value={olive.envelopeHintText}
                  onChange={(e) => patchOlive({ envelopeHintText: e.target.value })}
                  className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs text-[#283320] outline-none focus:border-[#4A5E39]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                    Chữ thẻ giấy xé tay
                  </label>
                  <input
                    type="text"
                    value={olive.saveTheDateLabel}
                    onChange={(e) => patchOlive({ saveTheDateLabel: e.target.value })}
                    className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs text-[#283320] outline-none focus:border-[#4A5E39]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                    Chữ thanh xanh giữa
                  </label>
                  <input
                    type="text"
                    value={olive.pillTitleText}
                    onChange={(e) => patchOlive({ pillTitleText: e.target.value })}
                    className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs text-[#283320] outline-none focus:border-[#4A5E39]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#DFE6D8] bg-white p-4 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#3B4E2D]">
              2. Ngày Cưới (Đồng Bộ Lịch Trái Tim &amp; Đếm Ngược)
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                  Chọn ngày cưới
                </label>
                <input
                  type="date"
                  value={parsedTargetDate.date}
                  onChange={(e) => handleDateChange(e.target.value, parsedTargetDate.time)}
                  className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs text-[#283320] outline-none focus:border-[#4A5E39]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                  Giờ tổ chức
                </label>
                <input
                  type="time"
                  value={parsedTargetDate.time}
                  onChange={(e) => handleDateChange(parsedTargetDate.date, e.target.value)}
                  className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs text-[#283320] outline-none focus:border-[#4A5E39]"
                />
              </div>
            </div>
            <div className="mt-2.5">
              <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                Ngày âm lịch (tự động tính khi đổi ngày)
              </label>
              <input
                type="text"
                value={draft.lunarDateDisplay}
                onChange={(e) => {
                  const nextLunar = e.target.value;
                  updateDraft((p) => ({
                    ...p,
                    lunarDateDisplay: nextLunar,
                    events: syncEventsWithSchedule(p.events, {
                      prevLunar: p.lunarDateDisplay,
                      nextLunar,
                    }),
                    customDesign: {
                      ...p.customDesign,
                      bespokeTemplateId: bespokeId,
                      oliveVinylData: {
                        ...p.customDesign?.oliveVinylData,
                        receptionLunarLine: nextLunar ? `(${nextLunar})` : '',
                      },
                    },
                  }));
                }}
                className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs text-[#283320] outline-none focus:border-[#4A5E39]"
              />
            </div>
          </div>

          {/* INTERACTIVE VINYL RECORD OFFICIAL YOUTUBE / SPOTIFY MUSIC PLAYER SETTINGS */}
          <OfficialMusicPickerPanel
            music={draft.music}
            onChangeMusic={(nextMusic) => updateDraft((p) => ({ ...p, music: nextMusic }))}
            previewingTrackId={previewingTrackId}
            onPreviewStateChange={setPreviewingTrackId}
            accentVariant="olive"
          />
        </>
      )}

      {/* ====================================================================
          TAB 2: TOÀN BỘ ẢNH POLAROID, TÂM ĐĨA THAN & ALBUM 6 ẢNH
         ==================================================================== */}
      {activeTab === 'photos' && (
        <>
          {uploadError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              {uploadError}
            </div>
          )}

          {/* 3 PRIMARY PORTRAITS */}
          <div className="rounded-2xl border border-[#DFE6D8] bg-white p-4 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#3B4E2D]">
              1. Ảnh Chính (Phong Bì, Đĩa Than &amp; Mừng Cưới)
            </h3>
            <p className="mt-1 text-[11px] text-[#6A7660]">
              Mẹo: Bạn cũng có thể nhấn trực tiếp vào từng tấm ảnh trên khung xem trước bên phải để
              đổi ngay.
            </p>

            <div className="mt-3 space-y-3">
              {(
                [
                  {
                    slot: 'groomAvatar' as const,
                    title: 'Ảnh Polaroid Chú Rể',
                    sub: 'Hiện trong phong bì mở & khung tròn Mừng cưới',
                    url: draft.groom.avatarUrl || '/images/vn-wedding/groom-vest-ivory.webp',
                  },
                  {
                    slot: 'brideAvatar' as const,
                    title: 'Ảnh Polaroid Cô Dâu',
                    sub: 'Hiện trong phong bì mở & khung tròn Mừng cưới',
                    url: draft.bride.avatarUrl || '/images/vn-wedding/bride-gown-classic.webp',
                  },
                  {
                    slot: 'heroPhotoUrl' as const,
                    title: 'Ảnh Tâm Đĩa Than & Ảnh Ngang 1',
                    sub: 'In ở giữa Đĩa Than xoay & mở đầu Album ảnh',
                    url: draft.heroPhotoUrl || '/images/vn-wedding/couple-garden-sunlight.webp',
                  },
                ] as const
              ).map((item) => (
                <div
                  key={item.slot}
                  className="flex items-center gap-3 rounded-xl border border-[#E6ECE0] bg-[#FAFBF8] p-2.5"
                >
                  <img
                    src={item.url}
                    alt={item.title}
                    className="h-16 w-16 shrink-0 rounded-lg object-cover object-top shadow-xs"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#283320]">{item.title}</p>
                    <p className="mt-0.5 text-[10.5px] text-[#6B7661]">{item.sub}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <label className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#3D502E] px-3 py-1 text-[10.5px] font-semibold text-white hover:brightness-110">
                        {uploadingSlot === item.slot ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Upload className="h-3 w-3" />
                        )}
                        <span>{uploadingSlot === item.slot ? 'Đang tải...' : 'Tải ảnh lên'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            void handleUploadPhoto(item.slot, e.target.files?.[0]);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 6 ALBUM GALLERY SLOTS */}
          <div className="rounded-2xl border border-[#DFE6D8] bg-white p-4 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#3B4E2D]">
              2. Bộ 6 Ảnh Trong Thiệp (Phong Bì Giữa &amp; Album)
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {gallerySlots.map((g) => (
                <div
                  key={g.slot}
                  className="overflow-hidden rounded-xl border border-[#E6ECE0] bg-[#FAFBF8] p-2"
                >
                  <div className="relative aspect-[4/3.5] w-full overflow-hidden rounded-lg bg-[#EAE6DC]">
                    <img src={g.url} alt={g.label} className="h-full w-full object-cover" />
                    <label className="absolute bottom-1.5 right-1.5 inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#2B3821]/90 px-2.5 py-1 text-[10px] font-semibold text-white shadow hover:bg-[#3D502E]">
                      {uploadingSlot === g.slot ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Camera className="h-3 w-3" />
                      )}
                      <span>Đổi</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          void handleUploadPhoto(g.slot, e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                  <p className="mt-1.5 truncate text-[10.5px] font-bold text-[#2E3B24]">{g.label}</p>
                  <p className="truncate text-[9.5px] text-[#707B66]">{g.hint}</p>
                </div>
              ))}
            </div>

            {/* Quick VN Sample Picker */}
            <div className="mt-3 border-t border-[#EAEFE4] pt-3">
              <p className="mb-1.5 text-[10.5px] font-semibold text-[#5B684E]">
                Hoặc chọn nhanh ảnh cưới Việt Nam làm ảnh bìa đĩa than:
              </p>
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {QUICK_VN_PHOTOS.map((src) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => applyPhotoUrlToSlot('heroPhotoUrl', src)}
                    className={`h-11 w-11 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 transition ${
                      draft.heroPhotoUrl === src
                        ? 'border-[#4A5E39] ring-2 ring-[#4A5E39]/30'
                        : 'border-transparent opacity-80 hover:opacity-100'
                    }`}
                  >
                    <img src={src} alt="" className="h-full w-full object-cover object-top" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* STORY CALLIGRAPHY QUOTE */}
          <div className="rounded-2xl border border-[#DFE6D8] bg-white p-4 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#3B4E2D]">
              3. Câu Trích Dẫn Viết Tay Giữa Album
            </h3>
            <textarea
              rows={3}
              value={olive.storyQuoteText}
              onChange={(e) => patchOlive({ storyQuoteText: e.target.value })}
              className="mt-2.5 w-full resize-none rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs leading-relaxed text-[#283320] outline-none focus:border-[#4A5E39]"
            />
          </div>
        </>
      )}

      {/* ====================================================================
          TAB 3: THÔNG TIN NHÀ TRAI, NHÀ GÁI & LỄ THÀNH HÔN
         ==================================================================== */}
      {activeTab === 'family' && (
        <>
          <div className="rounded-2xl border border-[#DFE6D8] bg-white p-4 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#3B4E2D]">
              1. Lời Báo Tin Trên Thẻ Dấu Sáp
            </h3>
            <textarea
              rows={2}
              value={olive.announcementEyebrow}
              onChange={(e) => patchOlive({ announcementEyebrow: e.target.value })}
              className="mt-2.5 w-full resize-none rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs uppercase tracking-wide text-[#283320] outline-none focus:border-[#4A5E39]"
            />
          </div>

          <div className="rounded-2xl border border-[#DFE6D8] bg-white p-4 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#3B4E2D]">
              2. Thông Tin Nhà Trai
            </h3>
            <div className="mt-3 space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                    Ông (Bố chú rể)
                  </label>
                  <input
                    type="text"
                    value={draft.groom.fatherName}
                    onChange={(e) =>
                      handlePatchFamily({ side: 'groom', fatherName: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-2.5 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                    Bà (Mẹ chú rể)
                  </label>
                  <input
                    type="text"
                    value={draft.groom.motherName}
                    onChange={(e) =>
                      handlePatchFamily({ side: 'groom', motherName: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-2.5 py-2 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                  Địa chỉ Nhà Trai
                </label>
                <input
                  type="text"
                  value={draft.groom.familyAddress}
                  onChange={(e) =>
                    handlePatchFamily({ side: 'groom', familyAddress: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#DFE6D8] bg-white p-4 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#3B4E2D]">
              3. Thông Tin Nhà Gái
            </h3>
            <div className="mt-3 space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                    Ông (Bố cô dâu)
                  </label>
                  <input
                    type="text"
                    value={draft.bride.fatherName}
                    onChange={(e) =>
                      handlePatchFamily({ side: 'bride', fatherName: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-2.5 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                    Bà (Mẹ cô dâu)
                  </label>
                  <input
                    type="text"
                    value={draft.bride.motherName}
                    onChange={(e) =>
                      handlePatchFamily({ side: 'bride', motherName: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-2.5 py-2 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                  Địa chỉ Nhà Gái
                </label>
                <input
                  type="text"
                  value={draft.bride.familyAddress}
                  onChange={(e) =>
                    handlePatchFamily({ side: 'bride', familyAddress: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#DFE6D8] bg-white p-4 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#3B4E2D]">
              4. Nghi Thức Lễ Thành Hôn
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                  Tên nghi thức
                </label>
                <input
                  type="text"
                  value={olive.ceremonySectionLabel}
                  onChange={(e) => patchOlive({ ceremonySectionLabel: e.target.value })}
                  className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                  Giờ cử hành
                </label>
                <input
                  type="text"
                  value={olive.ceremonyTimeLine}
                  onChange={(e) => patchOlive({ ceremonyTimeLine: e.target.value })}
                  className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>
        </>
      )}

      {/* ====================================================================
          TAB 4: TIỆC MỪNG & ĐỊA ĐIỂM GOOGLE MAPS
         ==================================================================== */}
      {activeTab === 'venue' && (
        <div className="rounded-2xl border border-[#DFE6D8] bg-white p-4 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#3B4E2D]">
            Thẻ Tiệc Mừng Lễ Thành Hôn &amp; Chỉ Đường
          </h3>
          <div className="mt-3 space-y-2.5">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                Tiêu đề thẻ tiệc
              </label>
              <input
                type="text"
                value={olive.receptionSectionLabel}
                onChange={(e) => patchOlive({ receptionSectionLabel: e.target.value })}
                className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                  Ngày đãi tiệc (DD.MM.YYYY)
                </label>
                <input
                  type="text"
                  value={olive.receptionDateLine}
                  onChange={(e) => patchOlive({ receptionDateLine: e.target.value })}
                  className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                  Giờ &amp; thứ đãi tiệc
                </label>
                <input
                  type="text"
                  value={olive.receptionTimeLine}
                  onChange={(e) => patchOlive({ receptionTimeLine: e.target.value })}
                  className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                Dòng ngày âm lịch tiệc
              </label>
              <input
                type="text"
                value={olive.receptionLunarLine}
                onChange={(e) => patchOlive({ receptionLunarLine: e.target.value })}
                className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs italic"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                Tên địa điểm / Sảnh tiệc
              </label>
              <input
                type="text"
                value={olive.receptionVenueName}
                onChange={(e) => patchOlive({ receptionVenueName: e.target.value })}
                className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs font-semibold"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                Địa chỉ chi tiết (tự động tạo link Google Maps)
              </label>
              <textarea
                rows={2}
                value={olive.receptionAddress}
                onChange={(e) => {
                  const addr = e.target.value;
                  patchOlive({
                    receptionAddress: addr,
                    receptionMapUrl: buildGoogleMapsLinkFromAddress(olive.receptionVenueName, addr),
                  });
                }}
                className="w-full resize-none rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-[11px] font-medium text-[#5E6A52]">
                  Đường dẫn Google Maps
                </label>
                <a
                  href={sanitizeExternalUrl(olive.receptionMapUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#4A5E39] hover:underline"
                >
                  <span>Mở kiểm tra</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <input
                type="url"
                value={olive.receptionMapUrl}
                onChange={(e) => patchOlive({ receptionMapUrl: e.target.value })}
                onPaste={(e) => {
                  const pasted = e.clipboardData.getData('text');
                  if (pasted) {
                    e.preventDefault();
                    patchOlive({ receptionMapUrl: normalizeGoogleMapsInput(pasted) });
                  }
                }}
                onBlur={(e) =>
                  patchOlive({ receptionMapUrl: normalizeGoogleMapsInput(e.target.value) })
                }
                placeholder="Dán link Google Maps tại đây..."
                className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                Chữ nút chỉ đường
              </label>
              <input
                type="text"
                value={olive.mapButtonLabel}
                onChange={(e) => patchOlive({ mapButtonLabel: e.target.value })}
                className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs uppercase"
              />
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 5: MỜI TỪNG NGƯỜI, SỔ LƯU BÚT VÒM XANH, MỪNG CƯỚI & ẢNH KẾT
         ==================================================================== */}
      {activeTab === 'rsvp' && (
        <>
          <RetailPersonalizedInvitePanel
            card={draft}
            accentVariant="olive"
            onUpdateCustomDesign={(updater) =>
              updateDraft((p) => ({
                ...p,
                customDesign: updater(p.customDesign || {}),
              }))
            }
            onPreviewEnvelope={() => setEnvelopeOpen(false)}
          />

          <div className="rounded-2xl border border-[#DFE6D8] bg-white p-4 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#3B4E2D]">
              1. Vòm Sổ Lưu Bút &amp; Xác Nhận Tham Dự
            </h3>
            <div className="mt-3 space-y-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                  Tiêu đề viết tay
                </label>
                <input
                  type="text"
                  value={olive.guestbookTitle}
                  onChange={(e) => patchOlive({ guestbookTitle: e.target.value })}
                  className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#5E6A52]">
                  Lời nhắn mời khách xác nhận
                </label>
                <textarea
                  rows={3}
                  value={olive.guestbookSubtitle}
                  onChange={(e) => patchOlive({ guestbookSubtitle: e.target.value })}
                  className="w-full resize-none rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#DFE6D8] bg-white p-4 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#3B4E2D]">
              2. Gửi Mừng Cưới &amp; Tài Khoản VietQR
            </h3>
            <div className="mt-3 space-y-2.5">
              <div className="grid grid-cols-1 gap-2">
                <input
                  type="text"
                  value={olive.giftSectionTitle}
                  onChange={(e) => patchOlive({ giftSectionTitle: e.target.value })}
                  placeholder="Gửi mừng cưới"
                  className="w-full rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs"
                />
                <textarea
                  rows={2}
                  value={olive.giftSectionSubtitle}
                  onChange={(e) => patchOlive({ giftSectionSubtitle: e.target.value })}
                  className="w-full resize-none rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs"
                />
              </div>

              {(['bankGroom', 'bankBride'] as const).map((side) => (
                <div
                  key={side}
                  className="rounded-xl border border-[#E6ECE0] bg-[#FAFBF8] p-3"
                >
                  <p className="mb-2 text-[11px] font-bold text-[#3B4E2D]">
                    {side === 'bankGroom'
                      ? `Tài khoản Chú Rể (${draft.groom.shortName})`
                      : `Tài khoản Cô Dâu (${draft.bride.shortName})`}
                  </p>
                  <div className="space-y-2">
                    <select
                      value={draft[side].bankId}
                      onChange={(e) => {
                        const found = VIETNAM_BANKS.find((b) => b.id === e.target.value);
                        updateDraft((p) => ({
                          ...p,
                          [side]: {
                            ...p[side],
                            bankId: e.target.value,
                            bankName: found?.name || e.target.value,
                          },
                        }));
                      }}
                      className="w-full rounded-lg border border-[#DCE3D5] bg-white px-2.5 py-1.5 text-xs"
                    >
                      {VIETNAM_BANKS.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.shortName} — {b.name}
                        </option>
                      ))}
                    </select>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={draft[side].accountNumber}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            [side]: { ...p[side], accountNumber: e.target.value },
                          }))
                        }
                        placeholder="Số tài khoản"
                        className="rounded-lg border border-[#DCE3D5] bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={draft[side].accountHolder}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            [side]: { ...p[side], accountHolder: e.target.value },
                          }))
                        }
                        placeholder="Chủ tài khoản"
                        className="rounded-lg border border-[#DCE3D5] bg-white px-2.5 py-1.5 text-xs uppercase"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#DFE6D8] bg-white p-4 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#3B4E2D]">
              3. Ảnh Kết Đếm Ngược &amp; Lời Cảm Ơn
            </h3>
            <div className="mt-3 space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={olive.countdownLabel}
                  onChange={(e) => patchOlive({ countdownLabel: e.target.value })}
                  placeholder="Chỉ còn"
                  className="rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={olive.thankYouScript}
                  onChange={(e) => patchOlive({ thankYouScript: e.target.value })}
                  placeholder="Thank You!"
                  className="rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs italic"
                />
              </div>
              <textarea
                rows={3}
                value={olive.closingNoteText}
                onChange={(e) => patchOlive({ closingNoteText: e.target.value })}
                className="w-full resize-none rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#DFE6D8] bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#3B4E2D]">
                <Users className="h-3.5 w-3.5 text-[#4A5E39]" />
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
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#CFDbc3] bg-[#F5F8F1] px-2.5 py-1 text-[10px] font-semibold text-[#3B4E2D] hover:bg-[#EAF0E3]"
                >
                  <Download className="h-3 w-3" />
                  <span>{ownsRetailTemplate || isVip ? 'Xuất Excel' : 'Xuất Excel (Mở khóa)'}</span>
                </button>
              )}
            </div>
            <p className="mt-2 text-[11px] text-[#6B7661]">
              Toàn bộ khách xác nhận tham dự &amp; lời chúc trên vòm Sổ lưu bút sẽ tự động lưu tại
              đây.
            </p>
          </div>
        </>
      )}

      {/* ====================================================================
          TAB 6: ĐỔI MẪU THIỆP KHÁC
         ==================================================================== */}
      {activeTab === 'templates' && (
        <div className="rounded-2xl border border-[#DFE6D8] bg-white p-4 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#3B4E2D]">
            Chuyển Sang Mẫu Thiệp Khác
          </h3>
          <p className="mt-1 text-[11px] text-[#6B7661]">
            Đang dùng trình chỉnh sửa riêng cho mẫu <strong>{meta.code} • 139K</strong>. Chọn mẫu
            khác bên dưới nếu muốn đổi phong cách.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {FULL_TEMPLATE_CATALOG.map((tpl) => {
              const isCurrent = tpl.name === draft.templateName;
              const isBespoke = isBespokeTemplateLayout(tpl.coverLayout);
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => applyTemplateToDraft(tpl)}
                  className={`group cursor-pointer overflow-hidden rounded-xl border text-left transition ${
                    isCurrent
                      ? 'border-[#4A5E39] ring-2 ring-[#4A5E39]/30'
                      : 'border-[#E6ECE0] hover:border-[#4A5E39]'
                  }`}
                >
                  <div className="aspect-[9/13] w-full overflow-hidden bg-[#F5F2EC]">
                    <TemplateCoverPreview template={tpl} compact />
                  </div>
                  <div className="p-2">
                    <p className="truncate text-[10.5px] font-semibold text-[#283320]">
                      {tpl.name}
                    </p>
                    <p className="text-[9.5px] text-[#6B7661]">
                      {tpl.retailPriceVnd
                        ? `Bán lẻ ${formatVndShort(tpl.retailPriceVnd)}`
                        : isBespoke
                          ? 'Thiệp độc bản'
                          : tpl.isVip
                            ? 'VIP'
                            : 'Miễn phí'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[#F1F4EC] text-[#26311E]">
      {/* TOP BESPOKE OLIVE STUDIO HEADER */}
      <header className="z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-[#DDE4D6] bg-white/95 px-3 backdrop-blur-md sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <BrandLogo compact />
          <div className="hidden min-w-0 items-center gap-2 sm:flex">
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] ${
                ownsRetailTemplate
                  ? 'bg-emerald-700 text-white'
                  : 'bg-[#3B4E2D] text-[#F4DDA0]'
              }`}
            >
              {ownsRetailTemplate
                ? `Đã sở hữu • ${meta.code}`
                : `${meta.code} • Bán lẻ ${formatVndShort(meta.retailPriceVnd)}`}
            </span>
            <span className="truncate text-xs font-semibold text-[#2C3724]">{meta.name}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={handleReplayEnvelope}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D4DFC9] bg-[#F5F8F1] px-3 py-1.5 text-[11px] font-semibold text-[#3B4E2D] transition hover:border-[#4A5E39]"
          >
            <Play className="h-3 w-3 text-[#4A5E39]" />
            <span className="hidden sm:inline">Xem mở phong bì</span>
          </button>

          {/* Desktop Mobile/Wide Toggle */}
          <div className="hidden items-center rounded-full border border-[#DCE3D5] bg-[#F5F8F1] p-0.5 lg:flex">
            <button
              type="button"
              onClick={() => setPreviewDevice('mobile')}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                previewDevice === 'mobile'
                  ? 'bg-white text-[#283320] shadow-xs'
                  : 'text-[#6B7661]'
              }`}
            >
              <Smartphone className="h-3 w-3" />
              <span>Điện thoại</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewDevice('desktop')}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                previewDevice === 'desktop'
                  ? 'bg-white text-[#283320] shadow-xs'
                  : 'text-[#6B7661]'
              }`}
            >
              <Monitor className="h-3 w-3" />
              <span>Rộng</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobilePanelOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D4DFC9] bg-[#F5F8F1] px-3 py-1.5 text-xs font-semibold text-[#3B4E2D] lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#4A5E39]" />
            <span>Chỉnh sửa</span>
          </button>

          <button
            type="button"
            onClick={() => setPrintModalOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#C8D4BC] bg-[#F5F8F1] px-3 py-1.5 text-xs font-semibold text-[#3B4E2D] transition hover:border-[#4A5E39]"
            title="Tạo mẫu in thiệp giấy chuẩn xưởng in"
          >
            <Printer className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">In thiệp giấy</span>
          </button>

          {meta.retailPriceVnd > 0 && !ownsRetailTemplate && (
            <button
              type="button"
              onClick={() => setRetailBuyModalOpen(true)}
              className="hidden cursor-pointer items-center gap-1.5 rounded-full border border-[#B89246] bg-[#FBF4E4] px-3.5 py-1.5 text-xs font-bold text-[#7F5D20] transition hover:bg-[#F5E8C8] sm:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#B58C3B]" />
              <span>Mua mẫu {formatVndShort(meta.retailPriceVnd)}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => void handlePublish()}
            disabled={isPublishing}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#3D502E] px-4 py-1.5 text-xs font-bold text-[#FAF6EE] shadow-md transition hover:brightness-110 disabled:opacity-60"
          >
            {isPublishing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Share2 className="h-3.5 w-3.5" />
            )}
            <span>Xuất bản</span>
          </button>
        </div>
      </header>

      {/* MAIN TWO-COLUMN STUDIO WORKSPACE */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* LEFT DEDICATED OLIVE SIDEBAR (Desktop) */}
        <aside className="hidden w-[420px] shrink-0 flex-col border-r border-[#DDE4D6] bg-[#F6F8F3] lg:flex">
          <div className="grid grid-cols-3 gap-1.5 border-b border-[#E2E8DC] bg-white p-3">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-semibold transition ${
                  activeTab === t.id
                    ? 'bg-[#3D502E] text-[#FAF6EE] shadow-xs'
                    : 'bg-[#F5F8F1] text-[#515F45] hover:bg-[#EAEFE4]'
                }`}
              >
                {t.icon}
                <span className="truncate">{t.label}</span>
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {publishError && (
              <div className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                {publishError}
              </div>
            )}
            {renderEditorFields()}
          </div>
        </aside>

        {/* RIGHT LIVE INTERACTIVE OLIVE VINYL PREVIEW STAGE */}
        <section className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-[#E7ECE1] p-3 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/80 bg-white/92 px-2 py-1 text-[11px] font-semibold shadow-xs backdrop-blur">
            <button
              type="button"
              onClick={() => setEnvelopeOpen(false)}
              className={`cursor-pointer rounded-full px-3 py-1 transition ${
                !envelopeOpen ? 'bg-[#3D502E] text-white' : 'text-[#5C6950] hover:text-[#283320]'
              }`}
            >
              1. Bìa Phong Bì Ô-Liu
            </button>
            <button
              type="button"
              onClick={() => setEnvelopeOpen(true)}
              className={`cursor-pointer rounded-full px-3 py-1 transition ${
                envelopeOpen ? 'bg-[#3D502E] text-white' : 'text-[#5C6950] hover:text-[#283320]'
              }`}
            >
              2. Nội Dung Thiệp &amp; Đĩa Than
            </button>
            <button
              type="button"
              onClick={() => {
                const next = !layerEditMode;
                setLayerEditMode(next);
                if (next) setActiveTab('style');
                else setSelectedLayerId(null);
              }}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 transition ${
                layerEditMode
                  ? 'bg-[#3D502E] text-[#F5DFA9] shadow-xs'
                  : 'bg-[#EEF3E8] text-[#3B4E2D] hover:bg-[#E1EBD6]'
              }`}
              title="Bật để kéo vị trí ảnh Polaroid, hoa, đĩa than và bấm Nổi/Chìm"
            >
              <Move className="h-3 w-3" />
              <span>{layerEditMode ? 'Đang kéo ảnh/hoa' : 'Kéo ảnh/hoa & Chìm/Nổi'}</span>
            </button>
          </div>

          <div
            className={`relative flex min-h-0 flex-1 flex-col overflow-hidden bg-[#FAF6EE] shadow-[0_28px_80px_-20px_rgba(32,42,22,0.34)] transition-all ${
              previewDevice === 'mobile'
                ? 'w-full max-w-[412px] rounded-[34px] border-[8px] border-[#26311E]'
                : 'w-full max-w-[520px] rounded-[24px] border border-white/90'
            }`}
          >
            <div
              ref={previewScrollRef}
              className={`h-full w-full ${envelopeOpen ? 'overflow-y-auto' : 'overflow-hidden'}`}
            >
              <OliveVinylBotanicalView
                card={draft}
                isPreview
                isMobileFrame
                guestName={draft.customDesign?.vipGuestPreviewName || undefined}
                envelopeOpenExternal={envelopeOpen}
                onEnvelopeOpenChange={setEnvelopeOpen}
                animationReplayNonce={replayNonce}
                scrollContainerRef={previewScrollRef}
                activeEditSection={activeFocusSection}
                onSelectEditSection={handleSelectEditSection}
                layerControls={layerControls}
                onInlinePatchOlive={patchOlive}
                onInlinePatchCouple={({ groomName, brideName }) =>
                  updateDraft((p) => ({
                    ...p,
                    groom:
                      typeof groomName === 'string'
                        ? { ...p.groom, shortName: groomName, fullName: groomName }
                        : p.groom,
                    bride:
                      typeof brideName === 'string'
                        ? { ...p.bride, shortName: brideName, fullName: brideName }
                        : p.bride,
                  }))
                }
                onInlinePatchFamily={handlePatchFamily}
                onDirectUploadOlivePhoto={(slot, file) => void handleUploadPhoto(slot, file)}
                uploadingPhotoSlot={uploadingSlot}
              />
            </div>
          </div>
        </section>
      </div>

      {/* MOBILE BOTTOM SHEET EDITOR DRAWER */}
      <AnimatePresence>
        {mobilePanelOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobilePanelOpen(false)}
            className="fixed inset-0 z-50 flex items-end bg-black/45 lg:hidden"
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-[82dvh] w-full flex-col rounded-t-[24px] bg-[#F6F8F3] shadow-2xl"
            >
              <div className="flex items-center justify-between rounded-t-[24px] border-b border-[#E2E8DC] bg-white px-4 py-3">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#2E3C24]">
                  Studio Thiệp Ô-Liu &amp; Đĩa Than (139K)
                </span>
                <button
                  type="button"
                  onClick={() => setMobilePanelOpen(false)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#EEF3E8] text-[#3B4E2D]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex gap-1.5 overflow-x-auto border-b border-[#E2E8DC] bg-white px-3 py-2">
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                      activeTab === t.id
                        ? 'bg-[#3D502E] text-white'
                        : 'bg-[#F5F8F1] text-[#515F45]'
                    }`}
                  >
                    {t.icon}
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>
              <div className="flex-1 overflow-y-auto p-4">{renderEditorFields()}</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PUBLISH & SHARE MODAL */}
      <AnimatePresence>
        {publishModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPublishModalOpen(false)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-[#DCE3D5] bg-white p-6 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setPublishModalOpen(false)}
                className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F2F5EE] text-[#3B4E2D]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="text-center">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#EEF3E8] text-[#4A5E39]">
                  <Heart className="h-5 w-5 fill-current" />
                </span>
                <h2 className="mt-2 font-serif text-xl font-bold text-[#283320]">
                  Thiệp Đã Sẵn Sàng Chia Sẻ!
                </h2>
                <p className="mt-1 text-xs text-[#6B7661]">
                  Gửi đường dẫn hoặc mã QR bên dưới tới người thân &amp; bạn bè ngay nhé.
                </p>
              </div>

              <div className="mt-4">
                <label className="mb-1 block text-[11px] font-semibold text-[#4A583E]">
                  Đường dẫn thiệp của bạn
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={modalSlugInput}
                    onChange={(e) => setModalSlugInput(e.target.value)}
                    className="min-w-0 flex-1 rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => void handleSaveCustomSlug()}
                    disabled={slugSaving}
                    className="cursor-pointer rounded-xl bg-[#3D502E] px-3 py-2 text-xs font-semibold text-white hover:brightness-110"
                  >
                    {slugSaving ? '...' : 'Đổi link'}
                  </button>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#E2E8DC] bg-[#FAFBF8] p-2">
                <span className="min-w-0 flex-1 truncate px-1 text-xs font-medium text-[#2E3C24]">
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
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#283320] shadow-xs"
                >
                  {copiedLink ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedLink ? 'Đã chép' : 'Chép'}</span>
                </button>
                <a
                  href={publishedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-[#3D502E] px-2.5 py-1.5 text-[11px] font-semibold text-white"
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
                className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#DCE3D5] bg-[#FAFBF8] py-2.5 text-xs font-semibold text-[#2E3C24] hover:border-[#4A5E39]"
              >
                {copiedShareMsg ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[#4A5E39]" />
                )}
                <span>
                  {copiedShareMsg
                    ? 'Đã chép tin nhắn mời Zalo/FB!'
                    : 'Chép lời mời gửi Zalo / Messenger'}
                </span>
              </button>

              {publishError && (
                <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {publishError}
                </p>
              )}

              <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#E6ECE0] bg-[#FAFBF8] p-4">
                <div ref={qrWrapRef} className="rounded-xl bg-white p-3 shadow-xs">
                  <QRCodeSVG value={publishedUrl || window.location.origin} size={148} level="M" />
                </div>
                <button
                  type="button"
                  onClick={() => void handleDownloadQr()}
                  disabled={qrDownloading}
                  className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#2E3C24] shadow-xs ring-1 ring-[#DCE3D5] hover:ring-[#4A5E39]"
                >
                  <QrCode className="h-3.5 w-3.5 text-[#4A5E39]" />
                  <span>{qrDownloading ? 'Đang tạo ảnh QR...' : 'Tải ảnh mã QR'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setPublishModalOpen(false);
                  setPrintModalOpen(true);
                }}
                className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#C8D4BC] bg-[#F5F8F1] py-2.5 text-xs font-semibold text-[#3B4E2D] transition hover:border-[#4A5E39]"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Tạo mẫu in thiệp giấy đồng bộ (PDF / 300 DPI)</span>
              </button>
            </motion.div>
          </motion.div>
        )}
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

      {/* DEDICATED 139K RETAIL PURCHASE MODAL */}
      <RetailTemplatePurchaseModal
        isOpen={retailBuyModalOpen}
        onClose={() => setRetailBuyModalOpen(false)}
        templateId={bespokeId}
        templateName={meta.name}
        templateCode={meta.code}
        priceVnd={meta.retailPriceVnd}
        cardSlug={draft.slug}
        highlights={meta.highlights}
        onPurchased={() => {
          setPublishError(null);
          void refreshUser();
          void refreshPurchasedTemplates();
        }}
      />
    </div>
  );
};
