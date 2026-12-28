import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  Camera,
  Check,
  Copy,
  Crown,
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
  Plus,
  Printer,
  QrCode,
  Share2,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../../context/AuthContext';
import { useWedding } from '../../context/WeddingContext';
import { VIETNAM_BANKS } from '../../data/sampleData';
import { FULL_TEMPLATE_CATALOG } from '../../data/templateCatalog';
import {
  BespokeTemplateId,
  CustomDesignConfig,
  FlatLayInfoBlock,
  FlatLayPearlBespokeData,
  OliveVinylBespokeData,
  SubElementOverride,
  WeddingTimelineItem,
} from '../../types/wedding';
import {
  BESPOKE_TEMPLATE_REGISTRY,
  DEFAULT_FLATLAY_TIMELINE,
  formatVndPrice,
  formatVndShort,
  isBespokeTemplateLayout,
  resolveFlatLayPearlData,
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
import { slugifyVietnamese } from '../../utils/slugify';
import { getCardVipRestriction } from '../../utils/vipRules';
import {
  computeCleanLunarDisplay,
  extractYmdHmFromIso,
  parseVietnameseDateToYmd,
  parseVietnameseTimeToHm,
  syncEventsWithSchedule,
} from '../../utils/weddingDateSync';
import { BrandLogo } from '../BrandLogo';
import { OfficialMusicPickerPanel } from '../OfficialMusicPickerPanel';
import { BespokeLayerSlotMeta, StudioFontAndScrollPanel } from '../StudioFontAndScrollPanel';
import { TemplateCoverPreview } from '../TemplateCoverPreview';
import { VipUpgradeModal } from '../VipUpgradeModal';
import { BespokeCardRenderer } from './BespokeCardRenderer';
import { BespokeLayerControls } from './BespokeDraggableItem';
import { FlatLaySectionFocusId } from './FlatLayPearlInvitationView';
import { RetailPersonalizedInvitePanel } from './RetailPersonalizedInvitePanel';
import { RetailTemplatePurchaseModal } from './RetailTemplatePurchaseModal';
const PrintPaperStudioModal = lazy(() =>
  import('../print/PrintPaperStudioModal').then((m) => ({
    default: m.PrintPaperStudioModal,
  }))
);

type BespokeEditorTab = 'cover' | 'photos' | 'style' | 'story' | 'info' | 'rsvp' | 'templates';

const FLATLAY_LAYER_SLOTS: BespokeLayerSlotMeta[] = [
  { slotId: 'fl-envelope-polaroid', label: 'Ảnh Polaroid 1', isPhoto: true },
  { slotId: 'fl-polaroid-top', label: 'Ảnh Polaroid 2', isPhoto: true },
  { slotId: 'fl-polaroid-bottom', label: 'Ảnh Polaroid 3', isPhoto: true },
  { slotId: 'fl-arch-bouquet', label: 'Bó hoa góc thiệp' },
  { slotId: 'fl-envelope-bouquet', label: 'Bó hoa phong bì' },
  { slotId: 'fl-jasmine-sprig', label: 'Nhành hoa nhài' },
  { slotId: 'fl-story-bouquet', label: 'Bó hoa chuyện tình' },
  { slotId: 'fl-main-arch', label: 'Thiệp vòm chính' },
  { slotId: 'fl-top-oval', label: 'Thẻ oval trên' },
  { slotId: 'fl-bottom-oval', label: 'Thẻ oval dưới' },
  { slotId: 'fl-silk-ribbon', label: 'Dải lụa trắng' },
];

const QUICK_VN_PHOTOS = [
  '/images/vn-wedding/couple-studio-ivory.webp',
  '/images/vn-wedding/couple-garden-sunlight.webp',
  '/images/vn-wedding/couple-dalat-pine.webp',
  '/images/vn-wedding/couple-editorial-bw.webp',
  '/images/vn-wedding/couple-aodai-ivory.webp',
  '/images/vn-wedding/couple-aodai-red.webp',
];

const SECTION_TO_TAB: Record<FlatLaySectionFocusId, BespokeEditorTab> = {
  envelope: 'cover',
  hero: 'photos',
  story: 'story',
  countdown: 'story',
  timeline: 'story',
  info: 'info',
  venue: 'info',
  rsvp: 'rsvp',
  gifts: 'rsvp',
};

interface BespokeStudioEditorProps {
  bespokeId: BespokeTemplateId;
}

export const BespokeStudioEditor: React.FC<BespokeStudioEditorProps> = ({ bespokeId }) => {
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

  const meta = BESPOKE_TEMPLATE_REGISTRY[bespokeId];
  const isOliveVinyl = bespokeId === 'olive-vinyl-botanical';
  const ownsRetailTemplate = hasPurchasedRetailTemplate(bespokeId);
  const bespoke = useMemo(() => resolveFlatLayPearlData(draft), [draft]);
  const oliveData = useMemo(() => resolveOliveVinylData(draft), [draft]);
  const timelineItems = useMemo(
    () => (draft.timeline && draft.timeline.length > 0 ? draft.timeline : DEFAULT_FLATLAY_TIMELINE),
    [draft.timeline]
  );

  usePageSeo({
    title: `${meta.name} — Thiệp 2T Studio`,
    description: meta.tagline,
    canonicalPath: '/create',
  });

  const [activeTab, setActiveTab] = useState<BespokeEditorTab>('cover');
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

  // Publish / Retail 349k / VIP Modals
  const [retailBuyModalOpen, setRetailBuyModalOpen] = useState(false);
  const [vipModalOpen, setVipModalOpen] = useState(false);
  const [vipHighlight, setVipHighlight] = useState<string | undefined>(undefined);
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

  const patchBespoke = (patch: Partial<FlatLayPearlBespokeData>) => {
    updateDraft((prev) => ({
      ...prev,
      customDesign: {
        ...prev.customDesign,
        bespokeTemplateId: bespokeId,
        bespokeData: {
          ...prev.customDesign?.bespokeData,
          ...patch,
        },
      },
    }));
  };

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

  const handleInlinePatchFamily = ({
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

  const handleOliveImageUpload = async (
    slot: 'heroPhotoUrl' | 'groomAvatar' | 'brideAvatar' | `gallery:${number}`,
    file?: File | null
  ) => {
    if (!file) return;
    setUploadError(null);
    setUploadingSlot(slot);
    try {
      const uploadedUrl = await uploadMediaFile(file);
      if (slot === 'heroPhotoUrl') {
        updateDraft((prev) => ({ ...prev, heroPhotoUrl: uploadedUrl }));
      } else if (slot === 'groomAvatar') {
        updateDraft((prev) => ({
          ...prev,
          groom: { ...prev.groom, avatarUrl: uploadedUrl },
        }));
      } else if (slot === 'brideAvatar') {
        updateDraft((prev) => ({
          ...prev,
          bride: { ...prev.bride, avatarUrl: uploadedUrl },
        }));
      } else if (slot.startsWith('gallery:')) {
        const idx = Number(slot.split(':')[1]);
        updateDraft((prev) => {
          const next = [...prev.gallery];
          while (next.length <= idx) {
            next.push('/images/vn-wedding/couple-studio-ivory.webp');
          }
          next[idx] = uploadedUrl;
          return { ...prev, gallery: next };
        });
      }
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Không thể tải ảnh lên. Vui lòng thử ảnh nhỏ hơn.'
      );
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleSelectEditSection = (section: FlatLaySectionFocusId) => {
    setActiveFocusSection(section);
    setActiveTab(SECTION_TO_TAB[section]);
    setMobilePanelOpen(true);
  };

  const handleReplayEnvelopeCar = () => {
    if (previewScrollRef.current) {
      previewScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setEnvelopeOpen(false);
    setReplayNonce((n) => n + 1);
  };

  const handleImageUpload = async (
    slot: 'envelopePolaroidUrl' | 'polaroidTopUrl' | 'polaroidBottomUrl' | 'gallery',
    file?: File | null
  ) => {
    if (!file) return;
    setUploadError(null);
    setUploadingSlot(slot);
    try {
      const uploadedUrl = await uploadMediaFile(file);
      if (slot === 'gallery') {
        updateDraft((prev) => ({
          ...prev,
          gallery: [uploadedUrl, ...prev.gallery.filter((u) => u !== uploadedUrl)],
        }));
      } else {
        patchBespoke({ [slot]: uploadedUrl });
        if (slot === 'envelopePolaroidUrl') {
          updateDraft((prev) => ({ ...prev, heroPhotoUrl: uploadedUrl }));
        }
      }
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Không thể tải ảnh lên. Vui lòng thử ảnh nhỏ hơn.'
      );
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleDateChange = (dateYmd: string, timeHm: string) => {
    const cleanDate = dateYmd || '2027-08-08';
    const cleanTime = timeHm || '15:30';
    const [y, m, d] = cleanDate.split('-');
    const displayLine = d && m && y ? `${d} THÁNG ${m}, ${y}` : bespoke.heroDateLine;
    const dottedLine = d && m && y ? `${d}.${m}.${y}` : oliveData.receptionDateLine;
    const autoLunar = computeCleanLunarDisplay(cleanDate);
    const iso = `${cleanDate}T${cleanTime}:00+07:00`;
    updateDraft((prev) => ({
      ...prev,
      targetIsoDate: iso,
      weddingDateDisplay: displayLine,
      weddingTimeDisplay: cleanTime,
      lunarDateDisplay: autoLunar || prev.lunarDateDisplay,
      events: syncEventsWithSchedule(prev.events, {
        prevDate: prev.weddingDateDisplay,
        prevTime: prev.weddingTimeDisplay,
        prevLunar: prev.lunarDateDisplay,
        nextDate: displayLine,
        nextTime: cleanTime,
        nextLunar: autoLunar || undefined,
        forceUpdateMainEventTime: true,
      }),
      customDesign: {
        ...prev.customDesign,
        bespokeTemplateId: bespokeId,
        bespokeData: {
          ...prev.customDesign?.bespokeData,
          heroDateLine: displayLine,
          heroTimeLine: `VÀO LÚC ${cleanTime}`,
        },
        ...(isOliveVinyl
          ? {
              oliveVinylData: {
                ...prev.customDesign?.oliveVinylData,
                receptionDateLine: dottedLine,
                ceremonyTimeLine: `Lúc ${cleanTime}`,
              },
            }
          : {}),
      },
    }));
  };

  const parsedTargetDate = useMemo(() => {
    const p = extractYmdHmFromIso(draft.targetIsoDate, '2027-08-08', '15:30');
    return {
      date: p.ymd,
      time: p.hm,
    };
  }, [draft.targetIsoDate]);

  const updateTimelineItem = (idx: number, patch: Partial<WeddingTimelineItem>) => {
    const next = timelineItems.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    updateDraft((prev) => ({ ...prev, timeline: next }));
  };

  const addTimelineItem = () => {
    const next: WeddingTimelineItem[] = [
      ...timelineItems,
      { id: `fl-${Date.now()}`, time: '20:00', title: 'Khoảnh khắc đặc biệt', icon: 'heart' },
    ];
    updateDraft((prev) => ({ ...prev, timeline: next }));
  };

  const removeTimelineItem = (idx: number) => {
    const next = timelineItems.filter((_, i) => i !== idx);
    updateDraft((prev) => ({ ...prev, timeline: next }));
  };

  const updateCircleBlock = (idx: number, patch: Partial<FlatLayInfoBlock>) => {
    const next = bespoke.circleInfoBlocks.map((b, i) => (i === idx ? { ...b, ...patch } : b));
    patchBespoke({ circleInfoBlocks: next });
  };

  const addCircleBlock = () => {
    if (bespoke.circleInfoBlocks.length >= 4) return;
    patchBespoke({
      circleInfoBlocks: [
        ...bespoke.circleInfoBlocks,
        { id: `info-${Date.now()}`, heading: 'LƯU Ý THÊM', body: 'NỘI DUNG THÔNG TIN CHO KHÁCH MỜI.' },
      ],
    });
  };

  const removeCircleBlock = (idx: number) => {
    if (bespoke.circleInfoBlocks.length <= 1) return;
    patchBespoke({
      circleInfoBlocks: bespoke.circleInfoBlocks.filter((_, i) => i !== idx),
    });
  };

  const handlePublish = async (overrideSlug?: string) => {
    if (isPublishing) return;

    // STRICT CHECK: Retail template MUST be individually purchased (even VIP 99k accounts must buy 349k!)
    if (meta.retailPriceVnd > 0 && !ownsRetailTemplate) {
      setPublishError(
        isAuthenticated
          ? `Tài khoản chưa thanh toán mua lẻ mẫu "${meta.name}" (${formatVndPrice(meta.retailPriceVnd)}). Vui lòng thanh toán để mở khóa xuất bản vĩnh viễn cho tài khoản của bạn!`
          : `Mẫu "${meta.name}" là thiệp bán lẻ độc bản (${formatVndPrice(meta.retailPriceVnd)}). Vui lòng đăng nhập và thanh toán để xuất bản!`
      );
      setRetailBuyModalOpen(true);
      return;
    }

    if (!ownsRetailTemplate) {
      const vipRestriction = !isVip ? getCardVipRestriction(draft) : null;
      if (vipRestriction) {
        setPublishError(
          isAuthenticated
            ? `Tài khoản Thường chưa thể xuất bản ${vipRestriction}.`
            : `Vui lòng đăng nhập để xuất bản mẫu thiệp này.`
        );
        setVipHighlight(`Xuất bản ${vipRestriction}`);
        setVipModalOpen(true);
        return;
      }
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
      setPublishedSlug(result.slug);
      setModalSlugInput(result.slug);
      setPublishedUrl(`${window.location.origin}/cuoi/${result.slug}`);
    } catch (err) {
      setPublishError(err instanceof Error ? err.message : 'Đường dẫn đã tồn tại, hãy thử tên khác.');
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
      await saveQrPngBlob(pngResult.blob, `qr-${publishedSlug || 'thiep2t'}.png`);
    } catch {
      setPublishError('Không thể xuất ảnh mã QR lúc này. Bạn có thể chụp màn hình trực tiếp mã QR nhé.');
    } finally {
      setQrDownloading(false);
    }
  };

  const rsvps = getRsvpsBySlug(draft.slug);
  const wishes = getWishesBySlug(draft.slug);

  const TABS: Array<{ id: BespokeEditorTab; label: string; icon: React.ReactNode }> = [
    { id: 'cover', label: 'Bìa & Phong bì', icon: <Sparkles className="h-3.5 w-3.5" /> },
    { id: 'photos', label: '3 Ảnh & Thẻ', icon: <Camera className="h-3.5 w-3.5" /> },
    { id: 'style', label: 'Phông & Lớp', icon: <Layers className="h-3.5 w-3.5" /> },
    { id: 'story', label: 'Chuyện & Lịch', icon: <Calendar className="h-3.5 w-3.5" /> },
    { id: 'info', label: 'Tròn & Bản đồ', icon: <MapPin className="h-3.5 w-3.5" /> },
    { id: 'rsvp', label: 'Mời khách & RSVP', icon: <Gift className="h-3.5 w-3.5" /> },
    { id: 'templates', label: 'Đổi mẫu', icon: <LayoutTemplate className="h-3.5 w-3.5" /> },
  ];

  const renderEditorFields = () => (
    <div className="space-y-4 pb-10">
      {/* TAB STYLE: PHÔNG CHỮ, KÉO VỊ TRÍ CHÌM/NỔI LỚP, CĂN ẢNH & TỰ ĐỘNG CUỘN */}
      {activeTab === 'style' && (
        <StudioFontAndScrollPanel
          customDesign={draft.customDesign}
          accentVariant="gold"
          layerEditMode={layerEditMode}
          onToggleLayerEditMode={(next) => {
            setLayerEditMode(next);
            if (!next) setSelectedLayerId(null);
          }}
          selectedLayerId={selectedLayerId}
          onSelectLayerId={setSelectedLayerId}
          layerSlots={FLATLAY_LAYER_SLOTS}
          onPatchDesign={patchCustomDesign}
          onUpdateLayerOverride={handleUpdateLayerOverride}
          onResetLayerOverride={handleResetLayerOverride}
          onResetAllLayers={handleResetAllLayers}
        />
      )}

      {/* TAB 1: COVER & ENVELOPE */}
      {activeTab === 'cover' && (
        <>
          <div className="rounded-2xl border border-[#EAE2D6] bg-white p-4 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#4A4035]">
              1. Tên Cặp Đôi &amp; Bìa Phong Bì
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#6C6257]">Chú rể</label>
                <input
                  type="text"
                  value={draft.groom.shortName}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      groom: { ...p.groom, shortName: e.target.value, fullName: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs font-medium text-[#24211E] outline-none focus:border-[#C5A059]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#6C6257]">Cô dâu</label>
                <input
                  type="text"
                  value={draft.bride.shortName}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      bride: { ...p.bride, shortName: e.target.value, fullName: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs font-medium text-[#24211E] outline-none focus:border-[#C5A059]"
                />
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#6C6257]">Từ nối</label>
                <input
                  type="text"
                  value={bespoke.connectorWord}
                  onChange={(e) => patchBespoke({ connectorWord: e.target.value })}
                  placeholder="và / &"
                  className="w-full rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs text-[#24211E] outline-none focus:border-[#C5A059]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#6C6257]">Chữ nút mở</label>
                <input
                  type="text"
                  value={bespoke.envelopeOpenLabel}
                  onChange={(e) => patchBespoke({ envelopeOpenLabel: e.target.value })}
                  className="w-full rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs text-[#24211E] outline-none focus:border-[#C5A059]"
                />
              </div>
            </div>

            {/* DEDICATED FAMILY & VENUE QUICK EDIT FOR OLIVE VINYL (T2T-020) */}
            {isOliveVinyl && (
              <div className="mt-4 space-y-3 border-t border-[#ECE4D6] pt-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#445A38]">
                  Thông Tin Hai Họ &amp; Tiệc Mừng (T2T-020)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={draft.groom.fatherName}
                    onChange={(e) =>
                      handleInlinePatchFamily({ side: 'groom', fatherName: e.target.value })
                    }
                    placeholder="Bố chú rể"
                    className="rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-2.5 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={draft.groom.motherName}
                    onChange={(e) =>
                      handleInlinePatchFamily({ side: 'groom', motherName: e.target.value })
                    }
                    placeholder="Mẹ chú rể"
                    className="rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-2.5 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={draft.bride.fatherName}
                    onChange={(e) =>
                      handleInlinePatchFamily({ side: 'bride', fatherName: e.target.value })
                    }
                    placeholder="Bố cô dâu"
                    className="rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-2.5 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={draft.bride.motherName}
                    onChange={(e) =>
                      handleInlinePatchFamily({ side: 'bride', motherName: e.target.value })
                    }
                    placeholder="Mẹ cô dâu"
                    className="rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-2.5 py-2 text-xs"
                  />
                </div>
                <input
                  type="text"
                  value={oliveData.receptionVenueName}
                  onChange={(e) => patchOlive({ receptionVenueName: e.target.value })}
                  placeholder="Tên địa điểm tiệc (VD: Tư Gia Nhà Gái)"
                  className="w-full rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={oliveData.receptionAddress}
                  onChange={(e) => {
                    const addr = e.target.value;
                    patchOlive({
                      receptionAddress: addr,
                      receptionMapUrl: buildGoogleMapsLinkFromAddress(
                        oliveData.receptionVenueName,
                        addr
                      ),
                    });
                  }}
                  placeholder="Địa chỉ tiệc (tự tạo link Google Maps)"
                  className="w-full rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs"
                />
              </div>
            )}

            <div className="mt-3">
              <label className="mb-1 block text-[11px] font-medium text-[#6C6257]">
                Dòng mở đầu phía trên phong bì
              </label>
              <input
                type="text"
                value={bespoke.envelopeIntroText}
                onChange={(e) => patchBespoke({ envelopeIntroText: e.target.value })}
                className="w-full rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs text-[#24211E] outline-none focus:border-[#C5A059]"
              />
            </div>

            <label className="mt-3 flex cursor-pointer items-center justify-between rounded-xl border border-[#EDE5D9] bg-[#FAF8F4] px-3 py-2.5">
              <div>
                <p className="text-xs font-semibold text-[#2C2420]">Hiệu ứng xe cưới cổ điển</p>
                <p className="text-[10px] text-[#7A7065]">
                  Xe cưới kết hoa rum trắng lướt qua khi vừa mở phong bì
                </p>
              </div>
              <input
                type="checkbox"
                checked={bespoke.showVintageCarTransition}
                onChange={(e) => patchBespoke({ showVintageCarTransition: e.target.checked })}
                className="h-4 w-4 accent-[#C5A059]"
              />
            </label>
          </div>

          <div className="rounded-2xl border border-[#EAE2D6] bg-white p-4 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#4A4035]">
              2. Tấm Thiệp Vòm Chính (Ngày, Giờ &amp; Địa Điểm)
            </h3>

            <div className="mt-3">
              <label className="mb-1 block text-[11px] font-medium text-[#6C6257]">
                Tiêu đề nhỏ trên tên cặp đôi
              </label>
              <input
                type="text"
                value={bespoke.heroEyebrow}
                onChange={(e) => patchBespoke({ heroEyebrow: e.target.value })}
                className="w-full rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs text-[#24211E] outline-none focus:border-[#C5A059]"
              />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#6C6257]">
                  Chọn ngày cưới (đồng bộ đếm ngược)
                </label>
                <input
                  type="date"
                  value={parsedTargetDate.date}
                  onChange={(e) => handleDateChange(e.target.value, parsedTargetDate.time)}
                  className="w-full rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs text-[#24211E] outline-none focus:border-[#C5A059]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#6C6257]">Giờ cưới</label>
                <input
                  type="time"
                  value={parsedTargetDate.time}
                  onChange={(e) => handleDateChange(parsedTargetDate.date, e.target.value)}
                  className="w-full rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs text-[#24211E] outline-none focus:border-[#C5A059]"
                />
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#6C6257]">
                  Dòng hiển thị ngày
                </label>
                <input
                  type="text"
                  value={bespoke.heroDateLine}
                  onChange={(e) => {
                    const nextText = e.target.value;
                    const parsedYmd = parseVietnameseDateToYmd(nextText);
                    const autoLunar = parsedYmd ? computeCleanLunarDisplay(parsedYmd) : null;
                    updateDraft((prev) => {
                      const currentHm = extractYmdHmFromIso(prev.targetIsoDate, '2027-08-08', '15:30').hm;
                      return {
                        ...prev,
                        weddingDateDisplay: nextText,
                        targetIsoDate: parsedYmd
                          ? `${parsedYmd}T${currentHm}:00+07:00`
                          : prev.targetIsoDate,
                        lunarDateDisplay: autoLunar || prev.lunarDateDisplay,
                        events: syncEventsWithSchedule(prev.events, {
                          prevDate: prev.weddingDateDisplay,
                          prevLunar: prev.lunarDateDisplay,
                          nextDate: nextText,
                          nextLunar: autoLunar || undefined,
                        }),
                        customDesign: {
                          ...prev.customDesign,
                          bespokeTemplateId: bespokeId,
                          bespokeData: {
                            ...prev.customDesign?.bespokeData,
                            heroDateLine: nextText,
                          },
                        },
                      };
                    });
                  }}
                  className="w-full rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs text-[#24211E] outline-none focus:border-[#C5A059]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#6C6257]">
                  Dòng hiển thị giờ
                </label>
                <input
                  type="text"
                  value={bespoke.heroTimeLine}
                  onChange={(e) => {
                    const nextText = e.target.value;
                    const parsedHm = parseVietnameseTimeToHm(nextText);
                    updateDraft((prev) => {
                      const currentYmd = extractYmdHmFromIso(prev.targetIsoDate, '2027-08-08', '15:30').ymd;
                      return {
                        ...prev,
                        weddingTimeDisplay: parsedHm || nextText,
                        targetIsoDate: parsedHm
                          ? `${currentYmd}T${parsedHm}:00+07:00`
                          : prev.targetIsoDate,
                        events: syncEventsWithSchedule(prev.events, {
                          prevTime: prev.weddingTimeDisplay,
                          nextTime: parsedHm || nextText,
                          forceUpdateMainEventTime: true,
                        }),
                        customDesign: {
                          ...prev.customDesign,
                          bespokeTemplateId: bespokeId,
                          bespokeData: {
                            ...prev.customDesign?.bespokeData,
                            heroTimeLine: nextText,
                          },
                        },
                      };
                    });
                  }}
                  className="w-full rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs text-[#24211E] outline-none focus:border-[#C5A059]"
                />
              </div>
            </div>

            <div className="mt-3">
              <label className="mb-1 block text-[11px] font-medium text-[#6C6257]">
                Địa điểm hiển thị trên thiệp vòm
              </label>
              <textarea
                rows={2}
                value={bespoke.heroVenueLines}
                onChange={(e) => patchBespoke({ heroVenueLines: e.target.value })}
                className="w-full resize-none rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs text-[#24211E] outline-none focus:border-[#C5A059]"
              />
            </div>
          </div>
        </>
      )}

      {/* TAB 2: 3 POLAROID PHOTOS & 2 OVAL TASSEL TAGS */}
      {activeTab === 'photos' && (
        <>
          <div className="rounded-2xl border border-[#EAE2D6] bg-white p-4 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#4A4035]">
              3 Ảnh Polaroid Flat-Lay
            </h3>
            {uploadError && (
              <p className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-[11px] text-rose-700">
                {uploadError}
              </p>
            )}
            <div className="mt-3 space-y-3">
              {(
                [
                  {
                    key: 'envelopePolaroidUrl',
                    label: 'Ảnh 1 • Hé lộ trong phong bì hoa',
                    url: bespoke.envelopePolaroidUrl,
                  },
                  {
                    key: 'polaroidTopUrl',
                    label: 'Ảnh 2 • Polaroid nghiêng trên (bên phải)',
                    url: bespoke.polaroidTopUrl,
                  },
                  {
                    key: 'polaroidBottomUrl',
                    label: 'Ảnh 3 • Polaroid nghiêng dưới (bên phải)',
                    url: bespoke.polaroidBottomUrl,
                  },
                ] as const
              ).map((slot) => (
                <div
                  key={slot.key}
                  className="rounded-xl border border-[#EDE5D9] bg-[#FAF8F4] p-3"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={slot.url}
                      alt={slot.label}
                      className="h-14 w-14 shrink-0 rounded-lg border border-white object-cover shadow-sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#2C2420]">{slot.label}</p>
                      <label className="mt-1.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#24211E] px-3 py-1 text-[10px] font-semibold text-white hover:bg-[#3A3530]">
                        {uploadingSlot === slot.key ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Upload className="h-3 w-3" />
                        )}
                        <span>{uploadingSlot === slot.key ? 'Đang tải...' : 'Tải ảnh từ máy'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => void handleImageUpload(slot.key, e.target.files?.[0])}
                        />
                      </label>
                    </div>
                  </div>
                  <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5">
                    {QUICK_VN_PHOTOS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => patchBespoke({ [slot.key]: preset })}
                        className={`h-9 w-9 shrink-0 cursor-pointer overflow-hidden rounded-md border-2 transition ${
                          slot.url === preset ? 'border-[#C5A059]' : 'border-transparent opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img src={preset} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#EAE2D6] bg-white p-4 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#4A4035]">
              2 Thẻ Oval Tua Rua Vàng
            </h3>
            <div className="mt-3 space-y-3">
              <div className="rounded-xl border border-[#EDE5D9] bg-[#FAF8F4] p-3">
                <p className="mb-2 text-[11px] font-semibold text-[#5C5247]">
                  Thẻ Oval trên (gắn trên phong bì mở)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={bespoke.topOvalLine1}
                    onChange={(e) => patchBespoke({ topOvalLine1: e.target.value })}
                    placeholder="Dòng trên"
                    className="rounded-lg border border-[#E2D9CC] bg-white px-2.5 py-1.5 text-[11px]"
                  />
                  <input
                    type="text"
                    value={bespoke.topOvalScript}
                    onChange={(e) => patchBespoke({ topOvalScript: e.target.value })}
                    placeholder="Chữ viết tay"
                    className="rounded-lg border border-[#E2D9CC] bg-white px-2.5 py-1.5 text-[11px] italic"
                  />
                  <input
                    type="text"
                    value={bespoke.topOvalLine2}
                    onChange={(e) => patchBespoke({ topOvalLine2: e.target.value })}
                    placeholder="Dòng dưới"
                    className="rounded-lg border border-[#E2D9CC] bg-white px-2.5 py-1.5 text-[11px]"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-[#EDE5D9] bg-[#FAF8F4] p-3">
                <p className="mb-2 text-[11px] font-semibold text-[#5C5247]">
                  Thẻ Oval dưới (góc dưới thiệp vòm)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={bespoke.bottomOvalLine1}
                    onChange={(e) => patchBespoke({ bottomOvalLine1: e.target.value })}
                    placeholder="Dòng trên"
                    className="rounded-lg border border-[#E2D9CC] bg-white px-2.5 py-1.5 text-[11px]"
                  />
                  <input
                    type="text"
                    value={bespoke.bottomOvalScript}
                    onChange={(e) => patchBespoke({ bottomOvalScript: e.target.value })}
                    placeholder="Chữ viết tay"
                    className="rounded-lg border border-[#E2D9CC] bg-white px-2.5 py-1.5 text-[11px] italic"
                  />
                  <input
                    type="text"
                    value={bespoke.bottomOvalLine2}
                    onChange={(e) => patchBespoke({ bottomOvalLine2: e.target.value })}
                    placeholder="Dòng dưới"
                    className="rounded-lg border border-[#E2D9CC] bg-white px-2.5 py-1.5 text-[11px]"
                  />
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* TAB 3: LOVE STORY, COUNTDOWN & TIMELINE ARCH */}
      {activeTab === 'story' && (
        <>
          <div className="rounded-2xl border border-[#EAE2D6] bg-white p-4 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#4A4035]">
              Thẻ Nghiêng “Chuyện Tình Yêu”
            </h3>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <input
                type="text"
                value={bespoke.storyPrefix}
                onChange={(e) => patchBespoke({ storyPrefix: e.target.value })}
                placeholder="Tiền tố"
                className="rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-2.5 py-2 text-xs"
              />
              <input
                type="text"
                value={bespoke.storyScript}
                onChange={(e) => patchBespoke({ storyScript: e.target.value })}
                placeholder="Chữ viết tay"
                className="rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-2.5 py-2 text-xs italic"
              />
              <input
                type="text"
                value={bespoke.storySuffix}
                onChange={(e) => patchBespoke({ storySuffix: e.target.value })}
                placeholder="Hậu tố"
                className="rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-2.5 py-2 text-xs"
              />
            </div>
            <textarea
              rows={4}
              value={draft.loveStoryText}
              onChange={(e) => updateDraft((p) => ({ ...p, loveStoryText: e.target.value }))}
              className="mt-3 w-full resize-none rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs leading-relaxed text-[#24211E] outline-none focus:border-[#C5A059]"
            />
          </div>

          <div className="rounded-2xl border border-[#EAE2D6] bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#4A4035]">
                Thẻ Vòm Lịch Trình Ngày Cưới
              </h3>
              <button
                type="button"
                onClick={addTimelineItem}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#24211E] px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-[#3A3530]"
              >
                <Plus className="h-3 w-3" />
                <span>Thêm mốc</span>
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <input
                type="text"
                value={bespoke.timelineEyebrow}
                onChange={(e) => patchBespoke({ timelineEyebrow: e.target.value })}
                placeholder="LỊCH TRÌNH"
                className="rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={bespoke.timelineScript}
                onChange={(e) => patchBespoke({ timelineScript: e.target.value })}
                placeholder="ngày cưới"
                className="rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs italic"
              />
            </div>

            <div className="mt-3 space-y-2">
              {timelineItems.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center gap-2 rounded-xl border border-[#EDE5D9] bg-[#FAF8F4] p-2"
                >
                  <input
                    type="text"
                    value={item.time}
                    onChange={(e) => updateTimelineItem(idx, { time: e.target.value })}
                    placeholder="15:30"
                    className="w-20 shrink-0 rounded-lg border border-[#E2D9CC] bg-white px-2 py-1.5 text-center text-xs font-medium"
                  />
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => updateTimelineItem(idx, { title: e.target.value })}
                    placeholder="Nội dung nghi thức..."
                    className="min-w-0 flex-1 rounded-lg border border-[#E2D9CC] bg-white px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => removeTimelineItem(idx)}
                    aria-label="Xóa mốc"
                    className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#8D7F72] hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* TAB 4: CIRCULAR INFO CARD & VENUE DIRECTIONS OVAL */}
      {activeTab === 'info' && (
        <>
          <div className="rounded-2xl border border-[#EAE2D6] bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#4A4035]">
                Thẻ Tròn Trắng (Lưu Trú • Dress Code)
              </h3>
              {bespoke.circleInfoBlocks.length < 4 && (
                <button
                  type="button"
                  onClick={addCircleBlock}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#24211E] px-2.5 py-1 text-[10px] font-semibold text-white"
                >
                  <Plus className="h-3 w-3" />
                  <span>Thêm mục</span>
                </button>
              )}
            </div>

            <div className="mt-3 space-y-3">
              {bespoke.circleInfoBlocks.map((block, idx) => (
                <div
                  key={block.id}
                  className="rounded-xl border border-[#EDE5D9] bg-[#FAF8F4] p-3"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={block.heading}
                      onChange={(e) => updateCircleBlock(idx, { heading: e.target.value })}
                      placeholder="Tiêu đề mục (VD: TRANG PHỤC)"
                      className="min-w-0 flex-1 rounded-lg border border-[#E2D9CC] bg-white px-2.5 py-1.5 text-xs font-semibold"
                    />
                    {bespoke.circleInfoBlocks.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeCircleBlock(idx)}
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#8D7F72] hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={2}
                    value={block.body}
                    onChange={(e) => updateCircleBlock(idx, { body: e.target.value })}
                    className="mt-2 w-full resize-none rounded-lg border border-[#E2D9CC] bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#EAE2D6] bg-white p-4 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#4A4035]">
              Thẻ Oval Chỉ Đường Google Maps
            </h3>
            <div className="mt-3 space-y-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#6C6257]">
                  Tên địa điểm / Sảnh tiệc
                </label>
                <input
                  type="text"
                  value={bespoke.venueTagTitle}
                  onChange={(e) => patchBespoke({ venueTagTitle: e.target.value })}
                  className="w-full rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#6C6257]">
                  Địa chỉ chi tiết
                </label>
                <textarea
                  rows={2}
                  value={bespoke.venueTagAddress}
                  onChange={(e) => {
                    const addr = e.target.value;
                    patchBespoke({
                      venueTagAddress: addr,
                      venueMapUrl: buildGoogleMapsLinkFromAddress(`${bespoke.venueTagTitle} ${addr}`),
                    });
                  }}
                  className="w-full resize-none rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#6C6257]">
                  Link Google Maps (tùy chỉnh)
                </label>
                <input
                  type="url"
                  value={bespoke.venueMapUrl}
                  onChange={(e) => patchBespoke({ venueMapUrl: e.target.value })}
                  onPaste={(e) => {
                    const pasted = e.clipboardData.getData('text');
                    if (pasted) {
                      e.preventDefault();
                      patchBespoke({ venueMapUrl: normalizeGoogleMapsInput(pasted) });
                    }
                  }}
                  onBlur={(e) =>
                    patchBespoke({ venueMapUrl: normalizeGoogleMapsInput(e.target.value) })
                  }
                  placeholder="https://maps.google.com/..."
                  className="w-full rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>
        </>
      )}

      {/* TAB 5: MỜI TỪNG NGƯỜI, RSVP ENVELOPE, VIETQR GIFTS, MUSIC & GUEST LIST */}
      {activeTab === 'rsvp' && (
        <>
          <RetailPersonalizedInvitePanel
            card={draft}
            accentVariant="pearl"
            onUpdateCustomDesign={(updater) =>
              updateDraft((p) => ({
                ...p,
                customDesign: updater(p.customDesign || {}),
              }))
            }
            onPreviewEnvelope={() => setEnvelopeOpen(false)}
          />

          <div className="rounded-2xl border border-[#EAE2D6] bg-white p-4 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#4A4035]">
              Phong Bì RSVP Trượt Ngang
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={bespoke.rsvpScriptHeading}
                onChange={(e) => patchBespoke({ rsvpScriptHeading: e.target.value })}
                placeholder="Rsvp"
                className="rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs italic"
              />
              <input
                type="text"
                value={bespoke.rsvpButtonLabel}
                onChange={(e) => patchBespoke({ rsvpButtonLabel: e.target.value })}
                placeholder="NHẤN VÀO ĐÂY"
                className="rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs"
              />
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              <input
                type="text"
                value={bespoke.rsvpSubLine1}
                onChange={(e) => patchBespoke({ rsvpSubLine1: e.target.value })}
                className="rounded-lg border border-[#E2D9CC] bg-[#FAF8F4] px-2.5 py-1.5 text-[11px]"
              />
              <input
                type="text"
                value={bespoke.rsvpSubScript}
                onChange={(e) => patchBespoke({ rsvpSubScript: e.target.value })}
                className="rounded-lg border border-[#E2D9CC] bg-[#FAF8F4] px-2.5 py-1.5 text-[11px] italic"
              />
              <input
                type="text"
                value={bespoke.rsvpSubLine2}
                onChange={(e) => patchBespoke({ rsvpSubLine2: e.target.value })}
                className="rounded-lg border border-[#E2D9CC] bg-[#FAF8F4] px-2.5 py-1.5 text-[11px]"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#EAE2D6] bg-white p-4 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#4A4035]">
              Thẻ Quà Mừng &amp; VietQR
            </h3>
            <div className="mt-3 space-y-2.5">
              <input
                type="text"
                value={bespoke.giftsScriptHeading}
                onChange={(e) => patchBespoke({ giftsScriptHeading: e.target.value })}
                placeholder="Quà mừng"
                className="w-full rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs italic"
              />
              <textarea
                rows={2}
                value={bespoke.giftsNoteText}
                onChange={(e) => patchBespoke({ giftsNoteText: e.target.value })}
                className="w-full resize-none rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs"
              />

              {/* Groom & Bride Bank VietQR */}
              {(
                [
                  { side: 'bankGroom', title: 'Tài khoản Nhà Trai' },
                  { side: 'bankBride', title: 'Tài khoản Nhà Gái' },
                ] as const
              ).map(({ side, title }) => (
                <div key={side} className="rounded-xl border border-[#EDE5D9] bg-[#FAF8F4] p-3">
                  <p className="mb-2 text-[11px] font-semibold text-[#5C5247]">{title}</p>
                  <div className="space-y-2">
                    <select
                      value={draft[side].bankId}
                      onChange={(e) => {
                        const selected = VIETNAM_BANKS.find((b) => b.id === e.target.value);
                        updateDraft((p) => ({
                          ...p,
                          [side]: {
                            ...p[side],
                            bankId: e.target.value,
                            bankName: selected?.shortName || e.target.value,
                          },
                        }));
                      }}
                      className="w-full rounded-lg border border-[#E2D9CC] bg-white px-2.5 py-1.5 text-xs"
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
                        className="rounded-lg border border-[#E2D9CC] bg-white px-2.5 py-1.5 text-xs"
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
                        className="rounded-lg border border-[#E2D9CC] bg-white px-2.5 py-1.5 text-xs uppercase"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <OfficialMusicPickerPanel
            music={draft.music}
            onChangeMusic={(nextMusic) => updateDraft((p) => ({ ...p, music: nextMusic }))}
            previewingTrackId={previewingTrackId}
            onPreviewStateChange={setPreviewingTrackId}
            accentVariant="gold"
          />

          <div className="rounded-2xl border border-[#EAE2D6] bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#4A4035]">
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
            <p className="mt-2 text-[11px] text-[#7A7065]">
              Khách mời nhấn vào nút <strong>{bespoke.rsvpButtonLabel}</strong> trên phong bì RSVP
              sẽ tự động lưu xác nhận tham dự &amp; lời chúc vào đây.
            </p>
          </div>
        </>
      )}

      {/* TAB 6: SWITCH TEMPLATE (Between Bespoke & Standard Templates) */}
      {activeTab === 'templates' && (
        <div className="rounded-2xl border border-[#EAE2D6] bg-white p-4 shadow-sm">
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#4A4035]">
            Kho {FULL_TEMPLATE_CATALOG.length} Mẫu Thiệp 2T
          </h3>
          <p className="mt-1 text-[11px] text-[#7A7065]">
            Các mẫu đánh dấu <strong>Bespoke</strong> dùng trình chỉnh sửa độc lập này; các mẫu
            khác sẽ chuyển sang Studio tiêu chuẩn.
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
                  className={`group relative cursor-pointer overflow-hidden rounded-xl border text-left transition ${
                    isCurrent
                      ? 'border-[#C5A059] ring-2 ring-[#C5A059]/30'
                      : 'border-[#EAE2D6] hover:border-[#C5A059]'
                  }`}
                >
                  <div className="aspect-[3/4] w-full overflow-hidden bg-[#F7F4ED]">
                    <TemplateCoverPreview template={tpl} compact />
                  </div>
                  <div className="bg-white p-2">
                    <div className="flex items-center gap-1">
                      {isBespoke && (
                        <span className="rounded bg-[#24211E] px-1.5 py-0.5 text-[8px] font-bold uppercase text-[#F2D68A]">
                          Bespoke
                        </span>
                      )}
                      {tpl.isVip && (
                        <span className="rounded bg-[#FBF4E4] px-1.5 py-0.5 text-[8px] font-bold uppercase text-[#9A7432]">
                          VIP
                        </span>
                      )}
                    </div>
                    <p className="mt-1 truncate text-[11px] font-semibold text-[#2C2420]">
                      {tpl.name}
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
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[#F4F1EB] text-[#24211E]">
      {/* TOP BESPOKE STUDIO BAR */}
      <header className="z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-[#E5DDD1] bg-white/95 px-3 backdrop-blur-md sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="shrink-0">
            <BrandLogo compact />
          </div>
          <div className="hidden h-5 w-px bg-[#E5DDD1] sm:block" />
          <div className="hidden min-w-0 sm:block">
            <div className="flex items-center gap-1.5">
              {ownsRetailTemplate ? (
                <span className="rounded-full bg-emerald-700 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-white">
                  Đã sở hữu
                </span>
              ) : (
                <span className="rounded-full bg-[#24211E] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#F2D68A]">
                  Chưa mua • {formatVndShort(meta.retailPriceVnd)}
                </span>
              )}
              <span className="truncate text-xs font-semibold text-[#2C2420]">
                {draft.templateName}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Replay Envelope + Vintage Car Button */}
          <button
            type="button"
            onClick={handleReplayEnvelopeCar}
            title="Xem hiệu ứng mở phong bì & xe cưới"
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#E2D9CC] bg-[#FAF8F4] px-3 text-[11px] font-semibold text-[#3C332B] transition hover:border-[#C5A059]"
          >
            <Play className="h-3.5 w-3.5 text-[#A5813E]" />
            <span className="hidden md:inline">Xem mở phong bì</span>
          </button>

          {/* Device Preview Toggle (Desktop only) */}
          <div className="hidden items-center rounded-full border border-[#E2D9CC] bg-[#FAF8F4] p-0.5 lg:flex">
            <button
              type="button"
              onClick={() => setPreviewDevice('mobile')}
              className={`flex h-7 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold transition ${
                previewDevice === 'mobile' ? 'bg-white text-[#24211E] shadow-sm' : 'text-[#7A7065]'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>Điện thoại</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewDevice('desktop')}
              className={`flex h-7 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold transition ${
                previewDevice === 'desktop' ? 'bg-white text-[#24211E] shadow-sm' : 'text-[#7A7065]'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              <span>Rộng</span>
            </button>
          </div>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobilePanelOpen(true)}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#E2D9CC] bg-white px-3 text-xs font-semibold text-[#2C2420] lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#A5813E]" />
            <span>Chỉnh sửa</span>
          </button>

          {/* Paper Print Studio Button */}
          <button
            type="button"
            onClick={() => setPrintModalOpen(true)}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#DFC79A] bg-[#FFFBF2] px-3 text-[11px] font-semibold text-[#8A6522] transition hover:bg-[#FAF0DC]"
            title="Tạo mẫu in thiệp giấy chuẩn xưởng in"
          >
            <Printer className="h-3.5 w-3.5 text-[#A8823A]" />
            <span className="hidden xl:inline">In thiệp giấy</span>
          </button>

          {/* Buy Retail 349k Quick Button (hidden once user owns this template) */}
          {!ownsRetailTemplate && (
            <button
              type="button"
              onClick={() => setRetailBuyModalOpen(true)}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#D8BE84] bg-[#FBF6EA] px-3 text-[11px] font-bold text-[#8E6A28] transition hover:bg-[#F5EBD2]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#C5A059]" />
              <span>Mua mẫu {formatVndShort(meta.retailPriceVnd)}</span>
            </button>
          )}

          {/* Publish Button */}
          <button
            type="button"
            onClick={() => void handlePublish()}
            disabled={isPublishing}
            className="btn-bridal-gold inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-bold shadow-md transition hover:-translate-y-0.5 active:scale-95 disabled:opacity-60"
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

      {/* MAIN TWO-COLUMN BESPOKE WORKSPACE */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* LEFT EDITOR PANEL (Desktop) */}
        <aside className="hidden w-[420px] shrink-0 flex-col border-r border-[#E5DDD1] bg-[#FAF8F4] lg:flex">
          {/* Clean Horizontal Pill Tabs */}
          <div className="grid grid-cols-3 gap-1.5 border-b border-[#EAE2D6] bg-white p-3">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-semibold transition ${
                  activeTab === t.id
                    ? 'bg-[#24211E] text-white shadow-sm'
                    : 'bg-[#FAF8F4] text-[#5F564C] hover:bg-[#F1ECE4]'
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

        {/* RIGHT LIVE INTERACTIVE FLAT-LAY STAGE */}
        <section className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-[#EAE6DF] p-3 sm:p-6">
          {/* Quick Floating Toggle: Phong bì đóng / Nội dung thiệp + Chế độ kéo vị trí & Chìm/Nổi */}
          <div className="mb-3 flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/80 bg-white/92 px-2 py-1 text-[11px] font-semibold shadow-sm backdrop-blur">
            <button
              type="button"
              onClick={() => setEnvelopeOpen(false)}
              className={`cursor-pointer rounded-full px-3 py-1 transition ${
                !envelopeOpen ? 'bg-[#24211E] text-white' : 'text-[#6A6056] hover:text-[#24211E]'
              }`}
            >
              1. Bìa Phong Bì
            </button>
            <button
              type="button"
              onClick={() => setEnvelopeOpen(true)}
              className={`cursor-pointer rounded-full px-3 py-1 transition ${
                envelopeOpen ? 'bg-[#24211E] text-white' : 'text-[#6A6056] hover:text-[#24211E]'
              }`}
            >
              {isOliveVinyl ? '2. Nội Dung Thiệp Ô-Liu' : '2. Nội Dung Flat-Lay'}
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
                  ? 'bg-[#C5A059] text-[#181512] shadow-xs'
                  : 'bg-[#F5EFE3] text-[#785E32] hover:bg-[#EDE2CC]'
              }`}
              title="Bật để kéo vị trí ảnh, bó hoa, thẻ oval và bấm Nổi/Chìm đè lên nhau"
            >
              <Move className="h-3 w-3" />
              <span>{layerEditMode ? 'Đang kéo ảnh/hoa' : 'Kéo ảnh/hoa & Chìm/Nổi'}</span>
            </button>
          </div>

          {/* Realistic Phone Frame or Full Responsive Frame */}
          <div
            className={`relative flex min-h-0 flex-1 flex-col overflow-hidden bg-[#F7F5F2] shadow-[0_28px_80px_-20px_rgba(32,26,20,0.34)] transition-all ${
              previewDevice === 'mobile'
                ? 'w-full max-w-[412px] rounded-[34px] border-[8px] border-[#252220]'
                : 'w-full max-w-[540px] rounded-[24px] border border-white/90'
            }`}
          >
            <div ref={previewScrollRef} className="h-full w-full overflow-y-auto">
              <BespokeCardRenderer
                bespokeId={bespokeId}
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
                onInlinePatchBespoke={patchBespoke}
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
                onInlinePatchFamily={handleInlinePatchFamily}
                onInlinePatchStory={(text) =>
                  updateDraft((p) => ({ ...p, loveStoryText: text }))
                }
                onInlinePatchTimeline={updateTimelineItem}
                onInlinePatchCircleBlock={updateCircleBlock}
                onDirectUploadPhoto={(slot, file) => void handleImageUpload(slot, file)}
                onDirectUploadOlivePhoto={(slot, file) => void handleOliveImageUpload(slot, file)}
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
              className="flex h-[82dvh] w-full flex-col rounded-t-[24px] bg-[#FAF8F4] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#EAE2D6] bg-white px-4 py-3 rounded-t-[24px]">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#2C2420]">
                  Chỉnh Sửa Thiệp Flat-Lay
                </span>
                <button
                  type="button"
                  onClick={() => setMobilePanelOpen(false)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F3EFE8] text-[#4A4035]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex gap-1.5 overflow-x-auto border-b border-[#EAE2D6] bg-white px-3 py-2">
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                      activeTab === t.id
                        ? 'bg-[#24211E] text-white'
                        : 'bg-[#FAF8F4] text-[#5F564C]'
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
              className="relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-[#E6DDD1] bg-white p-6 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setPublishModalOpen(false)}
                className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F5F1EA] text-[#5C5349]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="text-center">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#FBF4E4] text-[#B89040]">
                  <Heart className="h-5 w-5 fill-current" />
                </span>
                <h2 className="mt-2 font-serif text-xl font-bold text-[#24211E]">
                  Thiệp Đã Sẵn Sàng Chia Sẻ!
                </h2>
                <p className="mt-1 text-xs text-[#7A7065]">
                  Gửi đường dẫn hoặc mã QR bên dưới tới người thân &amp; bạn bè ngay nhé.
                </p>
              </div>

              {/* Custom Slug Input */}
              <div className="mt-4">
                <label className="mb-1 block text-[11px] font-semibold text-[#5C5349]">
                  Đường dẫn thiệp của bạn
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={modalSlugInput}
                    onChange={(e) => setModalSlugInput(e.target.value)}
                    className="min-w-0 flex-1 rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => void handleSaveCustomSlug()}
                    disabled={slugSaving}
                    className="cursor-pointer rounded-xl bg-[#24211E] px-3 py-2 text-xs font-semibold text-white hover:bg-[#3A3530]"
                  >
                    {slugSaving ? '...' : 'Đổi link'}
                  </button>
                </div>
              </div>

              {/* Copy URL & Open Live */}
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#EAE2D6] bg-[#FAF8F4] p-2">
                <span className="min-w-0 flex-1 truncate px-1 text-xs font-medium text-[#3B352E]">
                  {publishedUrl}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard.writeText(publishedUrl);
                    setCopiedLink(true);
                    window.setTimeout(() => setCopiedLink(false), 2000);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#24211E] shadow-xs"
                >
                  {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedLink ? 'Đã chép' : 'Chép'}</span>
                </button>
                <a
                  href={publishedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-[#24211E] px-2.5 py-1.5 text-[11px] font-semibold text-white"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Mở</span>
                </a>
              </div>

              {/* Copy Zalo/Messenger Share Text */}
              <button
                type="button"
                onClick={() => {
                  const msg = buildMessengerZaloShareMessage(draft, '', publishedUrl, false);
                  void navigator.clipboard.writeText(msg);
                  setCopiedShareMsg(true);
                  window.setTimeout(() => setCopiedShareMsg(false), 2200);
                }}
                className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E2D9CC] bg-[#FAF8F4] py-2.5 text-xs font-semibold text-[#3B352E] hover:border-[#C5A059]"
              >
                {copiedShareMsg ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[#A5813E]" />
                )}
                <span>{copiedShareMsg ? 'Đã chép tin nhắn mời Zalo/FB!' : 'Chép lời mời gửi Zalo / Messenger'}</span>
              </button>

              {/* QR Code Preview + Download */}
              <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#EDE5D9] bg-[#FAF8F4] p-4">
                <div ref={qrWrapRef} className="rounded-xl bg-white p-3 shadow-sm">
                  <QRCodeSVG value={publishedUrl || window.location.origin} size={148} level="M" />
                </div>
                <button
                  type="button"
                  onClick={() => void handleDownloadQr()}
                  disabled={qrDownloading}
                  className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#2C2420] shadow-xs ring-1 ring-[#E2D9CC] hover:ring-[#C5A059]"
                >
                  <QrCode className="h-3.5 w-3.5 text-[#A5813E]" />
                  <span>{qrDownloading ? 'Đang tạo ảnh QR...' : 'Tải ảnh mã QR'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setPublishModalOpen(false);
                  setPrintModalOpen(true);
                }}
                className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#DFC79A] bg-[#FFFBF2] py-2.5 text-xs font-semibold text-[#8A6522] transition hover:bg-[#FAF0DC]"
              >
                <Printer className="h-3.5 w-3.5 text-[#A5813E]" />
                <span>Tạo mẫu in thiệp giấy đồng bộ (PDF / 300 DPI)</span>
              </button>

              {publishError && (
                <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {publishError}
                </p>
              )}

              {!isVip && !ownsRetailTemplate && (
                <button
                  type="button"
                  onClick={() => {
                    setPublishModalOpen(false);
                    setVipModalOpen(true);
                  }}
                  className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#FBF4E4] py-2 text-xs font-semibold text-[#8E6A28]"
                >
                  <Crown className="h-3.5 w-3.5" />
                  <span>Nâng cấp VIP để mở khóa toàn bộ đặc quyền</span>
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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

      <Suspense fallback={null}>
        {printModalOpen && (
          <PrintPaperStudioModal
            isOpen={printModalOpen}
            onClose={() => setPrintModalOpen(false)}
            card={draft}
          />
        )}
      </Suspense>

      <VipUpgradeModal
        isOpen={vipModalOpen}
        onClose={() => setVipModalOpen(false)}
        highlightFeature={vipHighlight}
      />
    </div>
  );
};
