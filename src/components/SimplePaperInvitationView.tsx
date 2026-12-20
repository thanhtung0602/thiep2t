import React, { useId, useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  CardSectionKey,
  GuestbookWish,
  WeddingCardData,
} from '../types/wedding';
import { ResolvedAnimationPreset } from '../utils/cardAnimations';
import { getSectionLabel } from '../utils/cardDesignSystem';
import { resolveCardFontCss } from '../utils/fontCatalog';
import { buildVietQrUrl } from '../utils/slugify';
import { CanvasElementsLayer } from './CanvasElementsLayer';
import { HeroCanvasOverlayProps } from './CardHeroSection';
import { CardMotionReveal, ScrollRevealItem } from './CardMotionReveal';
import { EditableSlot, SubElementControls } from './EditableSlot';
import { CalendarDateSelection } from './EventCalendarCard';
import { InteractiveBlockControls, InteractiveSectionBlock } from './InteractiveSectionBlock';
import { KineticTextBlock } from './KineticTextMotion';

export interface SimplePaperInvitationViewProps {
  card: WeddingCardData;
  isPreview?: boolean;
  isVipCard?: boolean;
  guestName?: string;
  wishes: GuestbookWish[];
  orderedSections: CardSectionKey[];
  resolvedAnimPreset: ResolvedAnimationPreset;
  enableBidirectionalScroll: boolean;
  animationReplayNonce: number;
  canvasOverlay?: HeroCanvasOverlayProps;
  blockControls?: InteractiveBlockControls;
  subElementControls?: SubElementControls;
  onOpenLightbox: (index: number) => void;
  onOpenGiftModal: () => void;
  onCalendarDateChange?: (next: CalendarDateSelection) => void;
  onSelectImageAsset?: (
    asset: 'hero' | 'groom-avatar' | 'bride-avatar' | `gallery:${number}`
  ) => void;
  onSubmitRsvpAndWish: (payload: {
    guestName: string;
    guestCount: number;
    status: 'attending' | 'declined';
    wishMessage: string;
  }) => Promise<void>;
}

const WEEKDAY_NAMES = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
];

const DEFAULT_TIMELINE = [
  { id: 'tl-1', time: '10:00', title: 'Đón khách', desc: 'Đón tiếp và chụp ảnh lưu niệm' },
  { id: 'tl-2', time: '11:00', title: 'Lễ thành hôn', desc: 'Nghi thức dành cho hai họ' },
  { id: 'tl-3', time: '12:00', title: 'Khai tiệc', desc: 'Cùng nâng ly chúc mừng' },
];

const POLAROID_LEFT_META = [
  { aspect: '3 / 4', rotate: -2 },
  { aspect: '1 / 1', rotate: 1.5 },
  { aspect: '3 / 4', rotate: -1 },
  { aspect: '1 / 1', rotate: 1.5 },
];

const POLAROID_RIGHT_META = [
  { aspect: '1 / 1', rotate: 2 },
  { aspect: '3 / 4', rotate: -1.5 },
  { aspect: '1 / 1', rotate: 2 },
  { aspect: '3 / 4', rotate: -1.5 },
];

const FOIL_STYLE: React.CSSProperties = {
  background:
    'linear-gradient(120deg,#7A5C1E 0%,#C9A24E 28%,#F0DCA0 48%,#B08A38 68%,#7A5C1E 100%)',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
};

const SHEET_SHADOW =
  '0 1px 1px rgba(0,0,0,0.08), 0 14px 28px -12px rgba(40,30,20,0.4)';

function stripPrefix(name: string, prefix: string): string {
  const trimmed = name.trim();
  if (!trimmed) return '';
  const regex = new RegExp(`^${prefix}\\s+`, 'i');
  return trimmed.replace(regex, '').trim();
}

function parseCardTargetDate(isoDate?: string): Date {
  if (isoDate) {
    const parsed = new Date(isoDate);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date(2027, 2, 20, 11, 0, 0);
}

function buildGoogleMapEmbedUrl(query: string): string {
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
}

export const SimplePaperInvitationView: React.FC<SimplePaperInvitationViewProps> = ({
  card,
  isPreview = false,
  isVipCard = false,
  guestName,
  wishes,
  orderedSections,
  resolvedAnimPreset,
  enableBidirectionalScroll,
  animationReplayNonce,
  canvasOverlay,
  blockControls,
  subElementControls,
  onOpenLightbox,
  onOpenGiftModal,
  onCalendarDateChange,
  onSelectImageAsset,
  onSubmitRsvpAndWish,
}) => {
  const rawUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const uid = rawUid || 'pdg';

  const customDesign = card.customDesign;
  const accent = customDesign?.customAccentColor || '#26402F';
  const deskBg = customDesign?.customBgColor || '#D3C9B7';
  const customFontCss = resolveCardFontCss(
    customDesign?.fontFamily,
    customDesign?.fontStyle
  );
  const scriptFont = customFontCss || "'Great Vibes', cursive";
  const serifFont =
    customDesign?.fontScope === 'all' && customFontCss
      ? customFontCss
      : "'Cormorant Garamond', serif";
  const bodyFont =
    customDesign?.fontScope === 'all' && customFontCss
      ? customFontCss
      : "'Be Vietnam Pro', system-ui, sans-serif";

  const sheetRadius =
    customDesign?.cardRadius === 'soft'
      ? '16px'
      : customDesign?.cardRadius === 'playful'
        ? '26px'
        : '0px';

  const targetDate = useMemo(
    () => parseCardTargetDate(card.targetIsoDate),
    [card.targetIsoDate]
  );

  const dayNum = targetDate.getDate();
  const monthNum = targetDate.getMonth() + 1;
  const yearNum = targetDate.getFullYear();
  const dd = String(dayNum).padStart(2, '0');
  const mm = String(monthNum).padStart(2, '0');
  const weekdayLabel = WEEKDAY_NAMES[targetDate.getDay()] || 'Thứ Bảy';
  const timeShort =
    (card.weddingTimeDisplay || '11:00').match(/\d{1,2}:\d{2}/)?.[0] || '11:00';

  const daysRemaining = useMemo(() => {
    const diff = targetDate.getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / 86400000));
  }, [targetDate]);

  // Accurate Monday-first calendar grid for target month
  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(yearNum, monthNum - 1, 1);
    const daysInMonth = new Date(yearNum, monthNum, 0).getDate();
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
    const cells: Array<{ day: number | null; label: string; isEvent: boolean }> = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push({ day: null, label: '', isEvent: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, label: String(d), isEvent: d === dayNum });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ day: null, label: '', isEvent: false });
    }
    return cells;
  }, [yearNum, monthNum, dayNum]);

  // Confirmation deadline: 7 days before wedding date
  const rsvpDeadlineLabel = useMemo(() => {
    const dl = new Date(targetDate.getTime() - 7 * 86400000);
    const dStr = String(dl.getDate()).padStart(2, '0');
    const mStr = String(dl.getMonth() + 1).padStart(2, '0');
    return `${dStr}/${mStr}/${dl.getFullYear()}`;
  }, [targetDate]);

  const primaryEvent = card.events[0];
  const secondaryEvents = card.events.slice(1);
  const mapQuery =
    primaryEvent?.address || primaryEvent?.venueName || 'Hà Nội, Việt Nam';
  const mapDirectionsUrl =
    primaryEvent?.mapUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;

  const timelineRows = useMemo(() => {
    if (card.timeline && card.timeline.length > 0) {
      return card.timeline.map((item) => {
        const parts = item.title.split(' - ');
        return {
          id: item.id,
          time: item.time,
          title: parts[0] || item.title,
          desc: parts.slice(1).join(' - ') || '',
        };
      });
    }
    return DEFAULT_TIMELINE;
  }, [card.timeline]);

  // Gallery photos split into 2 staggered Polaroid columns
  const galleryPhotos = useMemo(() => {
    const list = (card.gallery || []).filter(Boolean);
    if (list.length > 0) return list.slice(0, 8);
    return [card.heroPhotoUrl].filter(Boolean);
  }, [card.gallery, card.heroPhotoUrl]);

  const leftPhotos = galleryPhotos
    .map((url, index) => ({ url, index }))
    .filter((_, i) => i % 2 === 0);
  const rightPhotos = galleryPhotos
    .map((url, index) => ({ url, index }))
    .filter((_, i) => i % 2 === 1);

  // RSVP + Wish local state
  const [guestFullName, setGuestFullName] = useState(guestName || '');
  const [guestCount, setGuestCount] = useState('1');
  const [attend, setAttend] = useState<'yes' | 'no'>('yes');
  const [wishText, setWishText] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<'groom' | 'bride' | null>(null);

  const handleCopyAccount = async (side: 'groom' | 'bride', accountNumber: string) => {
    if (!accountNumber.trim()) return;
    try {
      await navigator.clipboard.writeText(accountNumber.trim());
    } catch {
      // ignore clipboard fallback
    }
    setCopiedKey(side);
    window.setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = guestFullName.trim();
    if (!cleanName) {
      setFormError('Vui lòng nhập họ và tên của bạn.');
      return;
    }
    setFormError(null);
    setSubmitting(true);
    try {
      const parsedCount = Math.max(1, Math.min(20, Math.floor(Number(guestCount) || 1)));
      await onSubmitRsvpAndWish({
        guestName: cleanName,
        guestCount: attend === 'yes' ? parsedCount : 0,
        status: attend === 'yes' ? 'attending' : 'declined',
        wishMessage: wishText.trim(),
      });
      setSent(true);
      setWishText('');
    } catch {
      setFormError('Có lỗi nhỏ khi gửi, vui lòng thử lại sau giây lát.');
    } finally {
      setSubmitting(false);
    }
  };

  const groomQrUrl = card.bankGroom.customQrImageUrl?.trim()
    ? card.bankGroom.customQrImageUrl.trim()
    : card.bankGroom.accountNumber?.trim()
      ? buildVietQrUrl(
          card.bankGroom.bankId,
          card.bankGroom.accountNumber,
          card.bankGroom.accountHolder
        )
      : '';

  const brideQrUrl = card.bankBride.customQrImageUrl?.trim()
    ? card.bankBride.customQrImageUrl.trim()
    : card.bankBride.accountNumber?.trim()
      ? buildVietQrUrl(
          card.bankBride.bankId,
          card.bankBride.accountNumber,
          card.bankBride.accountHolder
        )
      : '';

  const groomShort = card.groom.shortName || card.groom.fullName || 'Chú Rể';
  const brideShort = card.bride.shortName || card.bride.fullName || 'Cô Dâu';

  const groomFatherClean = stripPrefix(card.groom.fatherName || '', 'Ông');
  const groomMotherClean = stripPrefix(card.groom.motherName || '', 'Bà');
  const brideFatherClean = stripPrefix(card.bride.fatherName || '', 'Ông');
  const brideMotherClean = stripPrefix(card.bride.motherName || '', 'Bà');

  const isYes = attend === 'yes';

  // Unique SVG symbol IDs
  const grainId = `pdg-grain-${uid}`;
  const wcId = `pdg-wc-${uid}`;
  const blushId = `pdg-blush-${uid}`;
  const blush2Id = `pdg-blush2-${uid}`;
  const leafId = `pdg-leaf-${uid}`;
  const wcLeafId = `pdg-wc-leaf-${uid}`;
  const wcPeonyId = `pdg-wc-peony-${uid}`;
  const wcBouquetId = `pdg-wc-bouquet-${uid}`;

  const heroCanvasElements = useMemo(
    () => (customDesign?.canvasElements || []).filter((el) => el.scope !== 'card'),
    [customDesign?.canvasElements]
  );

  // Distinct GPU-composited living text motion (auto-pauses on the active slot while editing in Studio)
  const liveClass = (slotId: string, animClass: string) =>
    subElementControls?.selectedSlotId === slotId ? '' : animClass;

  const renderSection = (sectionKey: CardSectionKey, sectionIndex: number) => {
    const wrapInteractive = (content: React.ReactNode) => (
      <InteractiveSectionBlock
        key={sectionKey}
        blockId={sectionKey}
        label={getSectionLabel(sectionKey, false).title}
        transform={customDesign?.sectionTransforms?.[sectionKey]}
        controls={blockControls}
        allowReorder
        sectionIndex={sectionIndex}
        sectionCount={orderedSections.length}
      >
        {content}
      </InteractiveSectionBlock>
    );

    if (sectionKey === 'story') {
      return wrapInteractive(
        <CardMotionReveal
          preset={resolvedAnimPreset}
          role="fade-blur"
          bidirectional={enableBidirectionalScroll}
          replayNonce={animationReplayNonce}
        >
          <section data-card-section="story" style={{ padding: '20px 16px' }}>
            <div
              style={{
                position: 'relative',
                background: '#FBF8F1',
                borderRadius: sheetRadius,
                boxShadow: SHEET_SHADOW,
                padding: '64px 28px 56px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '18px',
                overflow: 'hidden',
              }}
            >
              <svg
                width="200"
                height="150"
                viewBox="0 0 320 240"
                aria-hidden="true"
                className="floral-wind-sway-alt"
                style={{
                  position: 'absolute',
                  top: '-26px',
                  right: '-48px',
                  transform: 'scaleX(-1)',
                  opacity: 0.9,
                  pointerEvents: 'none',
                }}
              >
                <use href={`#${wcBouquetId}`} />
              </svg>

              <EditableSlot
                slotId="story-eyebrow"
                label="Nhãn lời mời"
                defaultText="Trân trọng kính mời"
                editableText
                controls={subElementControls}
              >
                {(slot) => (
                  <p
                    className={liveClass('story-eyebrow', 'thiep-live-ribbon-drift')}
                    style={{
                      position: 'relative',
                      margin: 0,
                      fontSize: '12px',
                      letterSpacing: '0.28em',
                      textTransform: 'uppercase',
                      color: slot.color || '#7A5C1E',
                      fontWeight: 600,
                    }}
                  >
                    {slot.text}
                  </p>
                )}
              </EditableSlot>

              <EditableSlot
                slotId="story-title"
                label="Tiêu đề Lễ Thành Hôn"
                defaultText={card.loveStoryTitle || 'Lễ Thành Hôn'}
                editableText
                controls={subElementControls}
              >
                {(slot) => (
                  <h2
                    className={liveClass('story-title', 'thiep-live-gold-shimmer')}
                    style={{
                      position: 'relative',
                      margin: 0,
                      fontFamily: scriptFont,
                      fontWeight: 400,
                      fontSize: '52px',
                      lineHeight: 1.2,
                      color: slot.color || accent,
                    }}
                  >
                    {slot.text}
                  </h2>
                )}
              </EditableSlot>

              <EditableSlot
                slotId="story-text"
                label="Lời mời trân trọng"
                defaultText={
                  card.loveStoryText ||
                  'Hân hạnh được đón tiếp quý khách đến chung vui và chứng kiến giây phút trọng đại của đôi trẻ cùng gia đình chúng tôi.'
                }
                editableText
                inline={false}
                controls={subElementControls}
              >
                {(slot) => (
                  <p
                    className={liveClass('story-text', 'thiep-live-breath-bloom')}
                    style={{
                      position: 'relative',
                      margin: 0,
                      fontFamily: serifFont,
                      fontStyle: 'italic',
                      fontSize: '20px',
                      lineHeight: 1.55,
                      color: slot.color || '#3E3C30',
                    }}
                  >
                    {slot.text}
                  </p>
                )}
              </EditableSlot>

              <ScrollRevealItem
                variant="line-draw"
                bidirectional={enableBidirectionalScroll}
                replayNonce={animationReplayNonce}
                style={{ position: 'relative', width: '100%', margin: '8px 0' }}
              >
                <div
                  style={{
                    width: '100%',
                    height: '1px',
                    background: 'linear-gradient(90deg, transparent, #B79B5C, transparent)',
                  }}
                />
              </ScrollRevealItem>

              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '28px',
                }}
              >
                <ScrollRevealItem
                  variant="slide-left"
                  delay={0.06}
                  bidirectional={enableBidirectionalScroll}
                  replayNonce={animationReplayNonce}
                  style={{
                    flex: '1 1 150px',
                    minWidth: 0,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '2px',
                    }}
                  >
                    <EditableSlot
                      slotId="story-groom-eyebrow"
                      label="Nhãn Nhà trai"
                      defaultText="Nhà trai"
                      editableText
                      controls={subElementControls}
                    >
                      {(slot) => (
                        <p
                          className={liveClass('story-groom-eyebrow', 'thiep-live-wave-float')}
                          style={{
                            margin: '0 0 8px',
                            fontSize: '12px',
                            letterSpacing: '0.24em',
                            textTransform: 'uppercase',
                            color: slot.color || '#7A5C1E',
                            fontWeight: 600,
                          }}
                        >
                          {slot.text}
                        </p>
                      )}
                    </EditableSlot>
                    {groomFatherClean && (
                      <KineticTextBlock role="detail" delay={0.08}>
                        <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.7 }}>
                          Ông {groomFatherClean}
                        </p>
                      </KineticTextBlock>
                    )}
                    {groomMotherClean && (
                      <KineticTextBlock role="detail" delay={0.14}>
                        <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.7 }}>
                          Bà {groomMotherClean}
                        </p>
                      </KineticTextBlock>
                    )}
                    {card.groom.familyAddress && (
                      <p
                        style={{
                          margin: '2px 0 0',
                          fontSize: '14px',
                          lineHeight: 1.7,
                          color: '#4A4636',
                        }}
                      >
                        {card.groom.familyAddress}
                      </p>
                    )}
                  </div>
                </ScrollRevealItem>

                <ScrollRevealItem
                  variant="slide-right"
                  delay={0.12}
                  bidirectional={enableBidirectionalScroll}
                  replayNonce={animationReplayNonce}
                  style={{
                    flex: '1 1 150px',
                    minWidth: 0,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '2px',
                    }}
                  >
                    <EditableSlot
                      slotId="story-bride-eyebrow"
                      label="Nhãn Nhà gái"
                      defaultText="Nhà gái"
                      editableText
                      controls={subElementControls}
                    >
                      {(slot) => (
                        <p
                          className={liveClass('story-bride-eyebrow', 'thiep-live-wave-counter')}
                          style={{
                            margin: '0 0 8px',
                            fontSize: '12px',
                            letterSpacing: '0.24em',
                            textTransform: 'uppercase',
                            color: slot.color || '#7A5C1E',
                            fontWeight: 600,
                          }}
                        >
                          {slot.text}
                        </p>
                      )}
                    </EditableSlot>
                    {brideFatherClean && (
                      <KineticTextBlock role="detail" delay={0.1}>
                        <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.7 }}>
                          Ông {brideFatherClean}
                        </p>
                      </KineticTextBlock>
                    )}
                    {brideMotherClean && (
                      <KineticTextBlock role="detail" delay={0.16}>
                        <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.7 }}>
                          Bà {brideMotherClean}
                        </p>
                      </KineticTextBlock>
                    )}
                    {card.bride.familyAddress && (
                      <p
                        style={{
                          margin: '2px 0 0',
                          fontSize: '14px',
                          lineHeight: 1.7,
                          color: '#4A4636',
                        }}
                      >
                        {card.bride.familyAddress}
                      </p>
                    )}
                  </div>
                </ScrollRevealItem>
              </div>
            </div>
          </section>
        </CardMotionReveal>
      );
    }

    if (sectionKey === 'couple') {
      return wrapInteractive(
        <CardMotionReveal
          preset={resolvedAnimPreset}
          role="slide-up"
          tallSection
          bidirectional={enableBidirectionalScroll}
          replayNonce={animationReplayNonce}
        >
          <section data-card-section="couple" style={{ padding: '20px 16px' }}>
            <div
              style={{
                position: 'relative',
                background: '#FBF8F1',
                borderRadius: sheetRadius,
                boxShadow: SHEET_SHADOW,
                padding: '56px 24px 64px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '16px',
              }}
            >
              <EditableSlot
                slotId="couple-eyebrow"
                label="Nhãn cặp đôi"
                defaultText="Hai chúng tôi"
                editableText
                controls={subElementControls}
              >
                {(slot) => (
                  <p
                    className={liveClass('couple-eyebrow', 'thiep-live-breath-bloom')}
                    style={{
                      margin: 0,
                      fontSize: '12px',
                      letterSpacing: '0.28em',
                      textTransform: 'uppercase',
                      color: slot.color || '#7A5C1E',
                      fontWeight: 600,
                    }}
                  >
                    {slot.text}
                  </p>
                )}
              </EditableSlot>

              <EditableSlot
                slotId="couple-title"
                label="Tiêu đề Chú rể & Cô dâu"
                defaultText="Chú rể & Cô dâu"
                editableText
                controls={subElementControls}
              >
                {(slot) => (
                  <h2
                    className={liveClass('couple-title', 'thiep-live-calligraphy-brush')}
                    style={{
                      margin: 0,
                      fontFamily: scriptFont,
                      fontWeight: 400,
                      fontSize: '52px',
                      lineHeight: 1.2,
                      color: slot.color || accent,
                    }}
                  >
                    {slot.text}
                  </h2>
                )}
              </EditableSlot>

              <div
                style={{
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '52px',
                  marginTop: '28px',
                }}
              >
                {/* Polaroid Chú Rể — xuất hiện mượt từ trái khi cuộn tới */}
                <ScrollRevealItem
                  variant="slide-left"
                  duration={0.86}
                  bidirectional={enableBidirectionalScroll}
                  replayNonce={animationReplayNonce}
                  style={{ width: '250px', maxWidth: '100%' }}
                >
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '12px 12px 20px',
                    background: '#FFFFFF',
                    boxShadow:
                      '0 2px 3px rgba(0,0,0,0.12), 0 12px 22px -8px rgba(40,30,20,0.45)',
                    transform: 'rotate(-2.5deg)',
                  }}
                >
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      top: '-14px',
                      left: '50%',
                      width: '84px',
                      height: '26px',
                      marginLeft: '-42px',
                      background: 'rgba(226,208,160,0.75)',
                      transform: 'rotate(3deg)',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.15)',
                    }}
                  />
                  <div
                    data-image-asset="groom-avatar"
                    onClick={
                      isPreview && onSelectImageAsset
                        ? (e) => {
                            e.stopPropagation();
                            onSelectImageAsset('groom-avatar');
                          }
                        : undefined
                    }
                    className={`group relative ${isPreview ? 'cursor-pointer' : ''}`}
                    style={{
                      width: '100%',
                      aspectRatio: '4 / 5',
                      background: '#E6E2D6',
                      overflow: 'hidden',
                    }}
                  >
                    {card.groom.avatarUrl ? (
                      <img
                        src={card.groom.avatarUrl}
                        data-image-asset="groom-avatar"
                        alt={card.groom.fullName}
                        loading="lazy"
                        className="wedding-photo-vivid h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-sm text-[#4A4636]">
                        Ảnh chú rể
                      </div>
                    )}
                    {isPreview && (
                      <div className="pointer-events-none absolute inset-x-2 bottom-2 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-medium text-white opacity-0 transition group-hover:opacity-100">
                        Chạm để đổi ảnh chú rể
                      </div>
                    )}
                  </div>
                  <EditableSlot
                    slotId="couple-groom-role-eyebrow"
                    label="Vai trò Chú rể"
                    defaultText={card.groom.roleTitle || 'Chú rể'}
                    editableText
                    controls={subElementControls}
                  >
                    {(slot) => (
                      <p
                        style={{
                          margin: '14px 0 0',
                          fontSize: '11px',
                          letterSpacing: '0.24em',
                          textTransform: 'uppercase',
                          color: slot.color || '#7A5C1E',
                          fontWeight: 600,
                        }}
                      >
                        {slot.text}
                      </p>
                    )}
                  </EditableSlot>
                  <EditableSlot
                    slotId="couple-groom-name"
                    label="Tên Chú rể"
                    defaultText={groomShort}
                    editableText
                    controls={subElementControls}
                  >
                    {(slot) => (
                      <p
                        className={liveClass('couple-groom-name', 'thiep-live-silk-sway')}
                        style={{
                          margin: '2px 0 0',
                          fontFamily: scriptFont,
                          fontSize: '40px',
                          lineHeight: 1.2,
                          color: slot.color || '#2A2A24',
                        }}
                      >
                        {slot.text}
                      </p>
                    )}
                  </EditableSlot>
                  {(groomFatherClean || groomMotherClean) && (
                    <p
                      style={{
                        margin: '4px 0 0',
                        fontSize: '13px',
                        lineHeight: 1.5,
                        color: '#4A4636',
                      }}
                    >
                      Con trai ông {groomFatherClean}
                      {groomMotherClean ? (
                        <>
                          <br />
                          và bà {groomMotherClean}
                        </>
                      ) : null}
                    </p>
                  )}
                </div>
                </ScrollRevealItem>

                {/* Polaroid Cô Dâu — xuất hiện mượt từ phải khi cuộn tới */}
                <ScrollRevealItem
                  variant="slide-right"
                  duration={0.86}
                  bidirectional={enableBidirectionalScroll}
                  replayNonce={animationReplayNonce}
                  style={{ width: '250px', maxWidth: '100%' }}
                >
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '12px 12px 20px',
                    background: '#FFFFFF',
                    boxShadow:
                      '0 2px 3px rgba(0,0,0,0.12), 0 12px 22px -8px rgba(40,30,20,0.45)',
                    transform: 'rotate(2deg)',
                  }}
                >
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      top: '-14px',
                      left: '50%',
                      width: '84px',
                      height: '26px',
                      marginLeft: '-42px',
                      background: 'rgba(226,208,160,0.75)',
                      transform: 'rotate(-3deg)',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.15)',
                    }}
                  />
                  <div
                    data-image-asset="bride-avatar"
                    onClick={
                      isPreview && onSelectImageAsset
                        ? (e) => {
                            e.stopPropagation();
                            onSelectImageAsset('bride-avatar');
                          }
                        : undefined
                    }
                    className={`group relative ${isPreview ? 'cursor-pointer' : ''}`}
                    style={{
                      width: '100%',
                      aspectRatio: '4 / 5',
                      background: '#E6E2D6',
                      overflow: 'hidden',
                    }}
                  >
                    {card.bride.avatarUrl ? (
                      <img
                        src={card.bride.avatarUrl}
                        data-image-asset="bride-avatar"
                        alt={card.bride.fullName}
                        loading="lazy"
                        className="wedding-photo-vivid h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-sm text-[#4A4636]">
                        Ảnh cô dâu
                      </div>
                    )}
                    {isPreview && (
                      <div className="pointer-events-none absolute inset-x-2 bottom-2 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-medium text-white opacity-0 transition group-hover:opacity-100">
                        Chạm để đổi ảnh cô dâu
                      </div>
                    )}
                  </div>
                  <EditableSlot
                    slotId="couple-bride-role-eyebrow"
                    label="Vai trò Cô dâu"
                    defaultText={card.bride.roleTitle || 'Cô dâu'}
                    editableText
                    controls={subElementControls}
                  >
                    {(slot) => (
                      <p
                        style={{
                          margin: '14px 0 0',
                          fontSize: '11px',
                          letterSpacing: '0.24em',
                          textTransform: 'uppercase',
                          color: slot.color || '#7A5C1E',
                          fontWeight: 600,
                        }}
                      >
                        {slot.text}
                      </p>
                    )}
                  </EditableSlot>
                  <EditableSlot
                    slotId="couple-bride-name"
                    label="Tên Cô dâu"
                    defaultText={brideShort}
                    editableText
                    controls={subElementControls}
                  >
                    {(slot) => (
                      <p
                        className={liveClass('couple-bride-name', 'thiep-live-wave-counter')}
                        style={{
                          margin: '2px 0 0',
                          fontFamily: scriptFont,
                          fontSize: '40px',
                          lineHeight: 1.2,
                          color: slot.color || '#2A2A24',
                        }}
                      >
                        {slot.text}
                      </p>
                    )}
                  </EditableSlot>
                  {(brideFatherClean || brideMotherClean) && (
                    <p
                      style={{
                        margin: '4px 0 0',
                        fontSize: '13px',
                        lineHeight: 1.5,
                        color: '#4A4636',
                      }}
                    >
                      Con gái ông {brideFatherClean}
                      {brideMotherClean ? (
                        <>
                          <br />
                          và bà {brideMotherClean}
                        </>
                      ) : null}
                    </p>
                  )}
                </div>
                </ScrollRevealItem>
              </div>
            </div>
          </section>
        </CardMotionReveal>
      );
    }

    if (sectionKey === 'countdown') {
      return wrapInteractive(
        <CardMotionReveal
          preset={resolvedAnimPreset}
          role="zoom-blur"
          bidirectional={enableBidirectionalScroll}
          replayNonce={animationReplayNonce}
        >
          <section data-card-section="countdown" style={{ padding: '20px 16px' }}>
            <div
              style={{
                position: 'relative',
                background: accent,
                borderRadius: sheetRadius,
                boxShadow: '0 14px 28px -12px rgba(20,25,20,0.55)',
                padding: '48px 28px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '6px',
              }}
            >
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: '-14px',
                  top: '50%',
                  width: '28px',
                  height: '28px',
                  marginTop: '-14px',
                  borderRadius: '50%',
                  background: deskBg,
                }}
              />
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  right: '-14px',
                  top: '50%',
                  width: '28px',
                  height: '28px',
                  marginTop: '-14px',
                  borderRadius: '50%',
                  background: deskBg,
                }}
              />
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: '10px',
                  right: '10px',
                  bottom: '10px',
                  left: '10px',
                  border: '1px dashed rgba(227,201,140,0.6)',
                  pointerEvents: 'none',
                }}
              />

              <EditableSlot
                slotId="countdown-eyebrow"
                label="Nhãn đếm ngược"
                defaultText="Đếm ngược"
                editableText
                controls={subElementControls}
              >
                {(slot) => (
                  <p
                    className={liveClass('countdown-eyebrow', 'thiep-live-ribbon-drift')}
                    style={{
                      position: 'relative',
                      margin: 0,
                      fontSize: '12px',
                      letterSpacing: '0.28em',
                      textTransform: 'uppercase',
                      color: slot.color || '#E3C98C',
                      fontWeight: 600,
                    }}
                  >
                    {slot.text}
                  </p>
                )}
              </EditableSlot>

              <KineticTextBlock role="subheading" delay={0.1}>
                <p
                  className="thiep-live-heartbeat-pulse"
                  style={{
                    position: 'relative',
                    margin: 0,
                    fontFamily: serifFont,
                    fontStyle: 'italic',
                    fontWeight: 500,
                    fontSize: '104px',
                    lineHeight: 1.05,
                    color: '#FBF8F1',
                  }}
                >
                  {daysRemaining}
                </p>
              </KineticTextBlock>

              <EditableSlot
                slotId="countdown-note"
                label="Dòng mô tả đếm ngược"
                defaultText={
                  daysRemaining > 0
                    ? 'ngày nữa là đến ngày trọng đại'
                    : 'Ngày trọng đại đã tới — Chung vui cùng chúng tôi!'
                }
                editableText
                controls={subElementControls}
              >
                {(slot) => (
                  <p
                    className={liveClass('countdown-note', 'thiep-live-breath-bloom')}
                    style={{
                      position: 'relative',
                      margin: 0,
                      fontSize: '15px',
                      color: slot.color || '#FBF8F1',
                    }}
                  >
                    {slot.text}
                  </p>
                )}
              </EditableSlot>
            </div>
          </section>
        </CardMotionReveal>
      );
    }

    if (sectionKey === 'events') {
      return wrapInteractive(
        <div data-card-section="events">
          {/* LỊCH & CHƯƠNG TRÌNH */}
          <CardMotionReveal
            preset={resolvedAnimPreset}
            role="slide-up"
            tallSection
            bidirectional={enableBidirectionalScroll}
            replayNonce={animationReplayNonce}
          >
            <section style={{ padding: '20px 16px' }}>
              <div
                style={{
                  position: 'relative',
                  background: '#FBF8F1',
                  borderRadius: sheetRadius,
                  boxShadow: SHEET_SHADOW,
                  padding: '0 28px 56px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  overflow: 'hidden',
                }}
              >
                <div
                  aria-hidden="true"
                  style={{
                    width: 'calc(100% + 56px)',
                    height: '34px',
                    margin: '0 -28px 28px',
                    background: '#2F3A30',
                    display: 'flex',
                    justifyContent: 'space-around',
                    alignItems: 'center',
                    padding: '0 18px',
                    boxSizing: 'border-box',
                  }}
                >
                  {[0, 1, 2, 3, 4].map((dot) => (
                    <span
                      key={dot}
                      style={{
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        background: deskBg,
                        boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.5)',
                      }}
                    />
                  ))}
                </div>

                <EditableSlot
                  slotId="events-eyebrow"
                  label="Nhãn lịch cưới"
                  defaultText="Ngày vui của chúng tôi"
                  editableText
                  controls={subElementControls}
                >
                  {(slot) => (
                    <p
                      className={liveClass('events-eyebrow', 'thiep-live-ribbon-drift')}
                      style={{
                        margin: 0,
                        fontSize: '12px',
                        letterSpacing: '0.28em',
                        textTransform: 'uppercase',
                        color: slot.color || '#7A5C1E',
                        fontWeight: 600,
                      }}
                    >
                      {slot.text}
                    </p>
                  )}
                </EditableSlot>

                <KineticTextBlock role="subheading" delay={0.1}>
                  <p
                    className="thiep-live-wave-float"
                    style={{
                      margin: '6px 0 20px',
                      fontFamily: serifFont,
                      fontWeight: 500,
                      fontSize: '40px',
                      lineHeight: 1.15,
                      color: '#2A2A24',
                    }}
                  >
                    Tháng {mm} · {yearNum}
                  </p>
                </KineticTextBlock>

                {/* 7-Column Calendar with Hand-Drawn Crimson Circle (clickable in Studio to change date!) */}
                <ScrollRevealItem
                  variant="zoom-in"
                  duration={0.8}
                  bidirectional={enableBidirectionalScroll}
                  replayNonce={animationReplayNonce}
                  style={{ width: '100%' }}
                >
                <div style={{ width: '100%' }}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
                      marginBottom: '8px',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: '#4A4636',
                      lineHeight: '24px',
                    }}
                  >
                    <span>T2</span>
                    <span>T3</span>
                    <span>T4</span>
                    <span>T5</span>
                    <span>T6</span>
                    <span>T7</span>
                    <span>CN</span>
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
                      rowGap: '4px',
                    }}
                  >
                    {calendarCells.map((cell, idx) => {
                      const canPick = Boolean(isPreview && onCalendarDateChange && cell.day);
                      return (
                        <div
                          key={`cal-${idx}`}
                          onClick={
                            canPick && cell.day
                              ? (e) => {
                                  e.stopPropagation();
                                  onCalendarDateChange?.({
                                    year: yearNum,
                                    month: monthNum,
                                    day: cell.day!,
                                  });
                                }
                              : undefined
                          }
                          title={canPick ? `Chọn ngày ${cell.day}/${monthNum}/${yearNum}` : undefined}
                          className={canPick ? 'cursor-pointer rounded-full hover:bg-[#8E2431]/10' : ''}
                          style={{
                            position: 'relative',
                            minHeight: '44px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {cell.isEvent ? (
                            <>
                              <svg
                                width="46"
                                height="42"
                                viewBox="0 0 46 42"
                                aria-hidden="true"
                                style={{
                                  position: 'absolute',
                                  left: '50%',
                                  top: '50%',
                                  margin: '-21px 0 0 -23px',
                                }}
                              >
                                <path
                                  d="M23 3C35 2 44 10 43 21C42 33 32 40 21 39C9 38 2 30 3 20C4 10 13 4 25 4C30 4 34 5 36 7"
                                  fill="none"
                                  stroke="#8E2431"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                />
                              </svg>
                              <span
                                style={{
                                  position: 'relative',
                                  fontSize: '17px',
                                  fontWeight: 600,
                                  color: '#8E2431',
                                }}
                              >
                                {cell.label}
                              </span>
                            </>
                          ) : (
                            <span style={{ fontSize: '15px', color: '#2A2A24' }}>
                              {cell.label}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
                </ScrollRevealItem>

                {card.lunarDateDisplay && (
                  <KineticTextBlock role="detail" delay={0.14}>
                    <p
                      style={{
                        margin: '14px 0 0',
                        fontFamily: serifFont,
                        fontStyle: 'italic',
                        fontSize: '16px',
                        color: '#4A4636',
                      }}
                    >
                      (Nhằm {card.lunarDateDisplay})
                    </p>
                  </KineticTextBlock>
                )}

                <ScrollRevealItem
                  variant="line-draw"
                  bidirectional={enableBidirectionalScroll}
                  replayNonce={animationReplayNonce}
                  style={{ width: '100%', margin: '36px 0 28px' }}
                >
                  <div
                    style={{
                      width: '100%',
                      height: '1px',
                      background: 'linear-gradient(90deg, transparent, #B79B5C, transparent)',
                    }}
                  />
                </ScrollRevealItem>

                <EditableSlot
                  slotId="events-title"
                  label="Tiêu đề Chương trình"
                  defaultText="Chương trình"
                  editableText
                  controls={subElementControls}
                >
                  {(slot) => (
                    <h3
                      className={liveClass('events-title', 'thiep-live-silk-sway')}
                      style={{
                        margin: '0 0 24px',
                        fontFamily: scriptFont,
                        fontWeight: 400,
                        fontSize: '44px',
                        lineHeight: 1.2,
                        color: slot.color || accent,
                      }}
                    >
                      {slot.text}
                    </h3>
                  )}
                </EditableSlot>

                <div
                  style={{
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '22px',
                    textAlign: 'left',
                  }}
                >
                  {timelineRows.map((item, idx) => (
                    <ScrollRevealItem
                      key={item.id}
                      variant={idx % 2 === 0 ? 'slide-left' : 'slide-right'}
                      delay={0.04}
                      duration={0.76}
                      bidirectional={enableBidirectionalScroll}
                      replayNonce={animationReplayNonce}
                    >
                      <div
                        style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}
                      >
                        <KineticTextBlock role="subheading" delay={0.04}>
                          <p
                            className="thiep-live-gold-shimmer"
                            style={{
                              margin: 0,
                              width: '68px',
                              flex: 'none',
                              fontFamily: serifFont,
                              fontWeight: 600,
                              fontSize: '26px',
                              lineHeight: 1.2,
                              color: '#7A5C1E',
                            }}
                          >
                            {item.time}
                          </p>
                        </KineticTextBlock>
                        <div
                          style={{
                            borderLeft: '1px solid #B79B5C',
                            paddingLeft: '20px',
                            minWidth: 0,
                          }}
                        >
                          <KineticTextBlock role="detail" delay={0.08}>
                            <p style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>
                              {item.title}
                            </p>
                          </KineticTextBlock>
                          {item.desc && (
                            <p style={{ margin: 0, fontSize: '14px', color: '#4A4636' }}>
                              {item.desc}
                            </p>
                          )}
                        </div>
                      </div>
                    </ScrollRevealItem>
                  ))}
                </div>
              </div>
            </section>
          </CardMotionReveal>

          {/* ĐỊA ĐIỂM & BẢN ĐỒ */}
          {primaryEvent && (
            <CardMotionReveal
              preset={resolvedAnimPreset}
              role="fade-blur"
              bidirectional={enableBidirectionalScroll}
              replayNonce={animationReplayNonce}
            >
              <section style={{ padding: '20px 16px' }}>
                <div
                  style={{
                    position: 'relative',
                    background: '#FBF8F1',
                    borderRadius: sheetRadius,
                    boxShadow: SHEET_SHADOW,
                    padding: '48px 24px 36px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    gap: '14px',
                  }}
                >
                  <EditableSlot
                    slotId="venue-eyebrow"
                    label="Nhãn Địa điểm"
                    defaultText="Địa điểm"
                    editableText
                    controls={subElementControls}
                  >
                    {(slot) => (
                      <p
                        className={liveClass('venue-eyebrow', 'thiep-live-breath-bloom')}
                        style={{
                          margin: 0,
                          fontSize: '12px',
                          letterSpacing: '0.28em',
                          textTransform: 'uppercase',
                          color: slot.color || '#7A5C1E',
                          fontWeight: 600,
                        }}
                      >
                        {slot.text}
                      </p>
                    )}
                  </EditableSlot>

                  <EditableSlot
                    slotId="venue-title"
                    label="Tên trung tâm tiệc cưới"
                    defaultText={primaryEvent.venueName}
                    editableText
                    controls={subElementControls}
                  >
                    {(slot) => (
                      <h2
                        className={liveClass('venue-title', 'thiep-live-orbital-glide')}
                        style={{
                          margin: 0,
                          fontFamily: serifFont,
                          fontStyle: 'italic',
                          fontWeight: 500,
                          fontSize: '34px',
                          lineHeight: 1.2,
                          color: slot.color || accent,
                        }}
                      >
                        {slot.text}
                      </h2>
                    )}
                  </EditableSlot>

                  <KineticTextBlock role="detail" delay={0.12}>
                    <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.7, color: '#3E3C30' }}>
                      {primaryEvent.address}
                      <br />
                      Lúc {primaryEvent.time || timeShort} ·{' '}
                      {primaryEvent.date || `${weekdayLabel}, ${dd}/${mm}/${yearNum}`}
                    </p>
                  </KineticTextBlock>

                  {/* White Polaroid-Bordered Map Frame with Crimson Pin */}
                  <ScrollRevealItem
                    variant="zoom-in"
                    duration={0.82}
                    bidirectional={enableBidirectionalScroll}
                    replayNonce={animationReplayNonce}
                    style={{ width: '100%', marginTop: '10px' }}
                  >
                  <div
                    style={{
                      position: 'relative',
                      width: '100%',
                      padding: '10px',
                      boxSizing: 'border-box',
                      background: '#FFFFFF',
                      boxShadow:
                        '0 2px 3px rgba(0,0,0,0.12), 0 10px 18px -8px rgba(40,30,20,0.4)',
                    }}
                  >
                    <div
                      style={{
                        position: 'relative',
                        width: '100%',
                        height: '200px',
                        background: '#E6E2D6',
                        overflow: 'hidden',
                      }}
                    >
                      <iframe
                        title={`Bản đồ ${primaryEvent.venueName}`}
                        src={buildGoogleMapEmbedUrl(mapQuery)}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        style={{ width: '100%', height: '100%', border: 0 }}
                      />
                    </div>
                    <svg
                      width="34"
                      height="44"
                      viewBox="0 0 34 44"
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        left: '50%',
                        top: '50%',
                        margin: '-40px 0 0 -17px',
                        filter: 'drop-shadow(0 3px 3px rgba(0,0,0,0.35))',
                        pointerEvents: 'none',
                      }}
                    >
                      <path
                        d="M17 43C17 43 32 28 32 16C32 7.7 25.3 1 17 1C8.7 1 2 7.7 2 16C2 28 17 43 17 43Z"
                        fill="#8E2431"
                      />
                      <circle cx="17" cy="16" r="6" fill="#FBF8F1" />
                    </svg>
                  </div>
                  </ScrollRevealItem>

                  <ScrollRevealItem
                    variant="fade-up"
                    delay={0.08}
                    bidirectional={enableBidirectionalScroll}
                    replayNonce={animationReplayNonce}
                    style={{ width: '100%' }}
                  >
                  <a
                    href={mapDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      boxSizing: 'border-box',
                      width: '100%',
                      minHeight: '52px',
                      marginTop: '6px',
                      background: accent,
                      color: '#FBF8F1',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      fontSize: '13px',
                      fontWeight: 600,
                      letterSpacing: '0.16em',
                      textTransform: 'uppercase',
                      textDecoration: 'none',
                    }}
                    className="transition hover:brightness-110"
                  >
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path
                        d="M10 18s6-5.2 6-9.5a6 6 0 10-12 0C4 12.8 10 18 10 18z"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinejoin="round"
                      />
                      <circle cx="10" cy="8.5" r="2" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                    Chỉ đường
                  </a>
                  </ScrollRevealItem>

                  {secondaryEvents.length > 0 && (
                    <div
                      style={{
                        width: '100%',
                        marginTop: '14px',
                        paddingTop: '18px',
                        borderTop: '1px solid rgba(183,155,92,0.45)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px',
                      }}
                    >
                      {secondaryEvents.map((ev) => (
                        <div key={ev.id} style={{ textAlign: 'center' }}>
                          <p
                            style={{
                              margin: 0,
                              fontSize: '11px',
                              letterSpacing: '0.2em',
                              textTransform: 'uppercase',
                              color: '#7A5C1E',
                              fontWeight: 600,
                            }}
                          >
                            {ev.title}
                          </p>
                          <p
                            style={{
                              margin: '2px 0 0',
                              fontFamily: serifFont,
                              fontStyle: 'italic',
                              fontSize: '21px',
                              color: accent,
                            }}
                          >
                            {ev.venueName}
                          </p>
                          <p style={{ margin: '2px 0 0', fontSize: '13px', color: '#4A4636' }}>
                            {ev.time} · {ev.date} — {ev.address}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            </CardMotionReveal>
          )}
        </div>
      );
    }

    if (sectionKey === 'gallery' && galleryPhotos.length > 0) {
      return wrapInteractive(
        <CardMotionReveal
          preset={resolvedAnimPreset}
          role="slide-up"
          tallSection
          bidirectional={enableBidirectionalScroll}
          replayNonce={animationReplayNonce}
        >
          <section data-card-section="gallery" style={{ padding: '20px 16px' }}>
            <div
              style={{
                position: 'relative',
                background: '#FBF8F1',
                borderRadius: sheetRadius,
                boxShadow: SHEET_SHADOW,
                padding: '52px 20px 56px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '12px',
              }}
            >
              <EditableSlot
                slotId="gallery-eyebrow"
                label="Nhãn Album ảnh"
                defaultText="Khoảnh khắc"
                editableText
                controls={subElementControls}
              >
                {(slot) => (
                  <p
                    className={liveClass('gallery-eyebrow', 'thiep-live-ribbon-drift')}
                    style={{
                      margin: 0,
                      fontSize: '12px',
                      letterSpacing: '0.28em',
                      textTransform: 'uppercase',
                      color: slot.color || '#7A5C1E',
                      fontWeight: 600,
                    }}
                  >
                    {slot.text}
                  </p>
                )}
              </EditableSlot>

              <EditableSlot
                slotId="gallery-title"
                label="Tiêu đề Album hình cưới"
                defaultText="Album hình cưới"
                editableText
                controls={subElementControls}
              >
                {(slot) => (
                  <h2
                    className={liveClass('gallery-title', 'thiep-live-calligraphy-brush')}
                    style={{
                      margin: 0,
                      fontFamily: scriptFont,
                      fontWeight: 400,
                      fontSize: '52px',
                      lineHeight: 1.2,
                      color: slot.color || accent,
                    }}
                  >
                    {slot.text}
                  </h2>
                )}
              </EditableSlot>

              <div
                style={{
                  width: '100%',
                  display: 'flex',
                  gap: '14px',
                  marginTop: '20px',
                  alignItems: 'flex-start',
                }}
              >
                {/* Left Column */}
                <div
                  style={{
                    flex: '1 1 0',
                    minWidth: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '22px',
                  }}
                >
                  {leftPhotos.map((photo, idx) => {
                    const meta = POLAROID_LEFT_META[idx % POLAROID_LEFT_META.length];
                    return (
                      <ScrollRevealItem
                        key={`left-${photo.index}`}
                        variant="slide-left"
                        delay={0.04}
                        duration={0.82}
                        bidirectional={enableBidirectionalScroll}
                        replayNonce={animationReplayNonce}
                      >
                        <button
                          type="button"
                          data-image-asset={`gallery:${photo.index}`}
                          onClick={(e) => {
                            if (isPreview && onSelectImageAsset) {
                              e.stopPropagation();
                              onSelectImageAsset(`gallery:${photo.index}`);
                              return;
                            }
                            onOpenLightbox(photo.index);
                          }}
                          style={{
                            padding: '8px 8px 22px',
                            background: '#FFFFFF',
                            border: 0,
                            boxShadow:
                              '0 2px 3px rgba(0,0,0,0.12), 0 10px 18px -8px rgba(40,30,20,0.4)',
                            transform: `rotate(${meta.rotate}deg)`,
                            cursor: 'pointer',
                          }}
                          className="group relative block w-full transition duration-300 hover:scale-[1.03]"
                        >
                          <div
                            style={{
                              width: '100%',
                              aspectRatio: meta.aspect,
                              background: '#E6E2D6',
                              overflow: 'hidden',
                            }}
                          >
                            <img
                              src={photo.url}
                              data-image-asset={`gallery:${photo.index}`}
                              alt={`Ảnh cưới ${photo.index + 1}`}
                              loading="lazy"
                              className="wedding-photo-vivid h-full w-full object-cover"
                            />
                          </div>
                          {isPreview && (
                            <span className="pointer-events-none absolute inset-x-2 bottom-1 text-[9px] font-semibold text-[#7A5C1E] opacity-0 transition group-hover:opacity-100">
                              Đổi ảnh #{photo.index + 1}
                            </span>
                          )}
                        </button>
                      </ScrollRevealItem>
                    );
                  })}
                </div>

                {/* Right Staggered Column */}
                {rightPhotos.length > 0 && (
                  <div
                    style={{
                      flex: '1 1 0',
                      minWidth: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '22px',
                      marginTop: '36px',
                    }}
                  >
                    {rightPhotos.map((photo, idx) => {
                      const meta = POLAROID_RIGHT_META[idx % POLAROID_RIGHT_META.length];
                      return (
                        <ScrollRevealItem
                          key={`right-${photo.index}`}
                          variant="slide-right"
                          delay={0.08}
                          duration={0.82}
                          bidirectional={enableBidirectionalScroll}
                          replayNonce={animationReplayNonce}
                        >
                          <button
                            type="button"
                            data-image-asset={`gallery:${photo.index}`}
                            onClick={(e) => {
                              if (isPreview && onSelectImageAsset) {
                                e.stopPropagation();
                                onSelectImageAsset(`gallery:${photo.index}`);
                                return;
                              }
                              onOpenLightbox(photo.index);
                            }}
                            style={{
                              padding: '8px 8px 22px',
                              background: '#FFFFFF',
                              border: 0,
                              boxShadow:
                                '0 2px 3px rgba(0,0,0,0.12), 0 10px 18px -8px rgba(40,30,20,0.4)',
                              transform: `rotate(${meta.rotate}deg)`,
                              cursor: 'pointer',
                            }}
                            className="group relative block w-full transition duration-300 hover:scale-[1.03]"
                          >
                            <div
                              style={{
                                width: '100%',
                                aspectRatio: meta.aspect,
                                background: '#E6E2D6',
                                overflow: 'hidden',
                              }}
                            >
                              <img
                                src={photo.url}
                                data-image-asset={`gallery:${photo.index}`}
                                alt={`Ảnh cưới ${photo.index + 1}`}
                                loading="lazy"
                                className="wedding-photo-vivid h-full w-full object-cover"
                              />
                            </div>
                            {isPreview && (
                              <span className="pointer-events-none absolute inset-x-2 bottom-1 text-[9px] font-semibold text-[#7A5C1E] opacity-0 transition group-hover:opacity-100">
                                Đổi ảnh #{photo.index + 1}
                              </span>
                            )}
                          </button>
                        </ScrollRevealItem>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </section>
        </CardMotionReveal>
      );
    }

    if (sectionKey === 'rsvp') {
      return wrapInteractive(
        <CardMotionReveal
          preset={resolvedAnimPreset}
          role="fade-blur"
          tallSection
          bidirectional={enableBidirectionalScroll}
          replayNonce={animationReplayNonce}
        >
          <section data-card-section="rsvp" style={{ padding: '20px 16px' }}>
            <div
              style={{
                position: 'relative',
                background: '#FBF8F1',
                borderRadius: sheetRadius,
                boxShadow: SHEET_SHADOW,
                padding: '52px 24px 40px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '14px',
                overflow: 'hidden',
              }}
            >
              <svg
                width="190"
                height="143"
                viewBox="0 0 320 240"
                aria-hidden="true"
                className="floral-wind-sway"
                style={{
                  position: 'absolute',
                  top: '-22px',
                  left: '-44px',
                  opacity: 0.9,
                  pointerEvents: 'none',
                }}
              >
                <use href={`#${wcBouquetId}`} />
              </svg>

              <EditableSlot
                slotId="rsvp-eyebrow"
                label="Nhãn RSVP"
                defaultText="RSVP"
                editableText
                controls={subElementControls}
              >
                {(slot) => (
                  <p
                    className={liveClass('rsvp-eyebrow', 'thiep-live-breath-bloom')}
                    style={{
                      position: 'relative',
                      margin: 0,
                      fontSize: '12px',
                      letterSpacing: '0.28em',
                      textTransform: 'uppercase',
                      color: slot.color || '#7A5C1E',
                      fontWeight: 600,
                    }}
                  >
                    {slot.text}
                  </p>
                )}
              </EditableSlot>

              <EditableSlot
                slotId="rsvp-title"
                label="Tiêu đề Xác nhận tham dự"
                defaultText="Xác nhận tham dự"
                editableText
                controls={subElementControls}
              >
                {(slot) => (
                  <h2
                    className={liveClass('rsvp-title', 'thiep-live-wave-float')}
                    style={{
                      position: 'relative',
                      margin: 0,
                      fontFamily: scriptFont,
                      fontWeight: 400,
                      fontSize: '48px',
                      lineHeight: 1.2,
                      color: slot.color || accent,
                    }}
                  >
                    {slot.text}
                  </h2>
                )}
              </EditableSlot>

              <EditableSlot
                slotId="rsvp-desc"
                label="Lời nhắn xác nhận tham dự"
                defaultText={`Vui lòng xác nhận trước ngày ${rsvpDeadlineLabel} để gia đình chuẩn bị chu đáo.`}
                editableText
                inline={false}
                controls={subElementControls}
              >
                {(slot) => (
                  <p
                    style={{
                      position: 'relative',
                      margin: 0,
                      fontFamily: serifFont,
                      fontStyle: 'italic',
                      fontSize: '19px',
                      lineHeight: 1.5,
                      color: slot.color || '#3E3C30',
                    }}
                  >
                    {slot.text}
                  </p>
                )}
              </EditableSlot>

              <ScrollRevealItem
                variant="fade-up"
                delay={0.08}
                bidirectional={enableBidirectionalScroll}
                replayNonce={animationReplayNonce}
                style={{
                  position: 'relative',
                  boxSizing: 'border-box',
                  width: '100%',
                  marginTop: '12px',
                  textAlign: 'left',
                }}
              >
              <div style={{ width: '100%' }}>
                {!sent ? (
                  <form
                    onSubmit={handleSubmit}
                    style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <label
                        htmlFor={`rsvp-name-${uid}`}
                        style={{ fontSize: '13px', fontWeight: 600, color: '#4A4636' }}
                      >
                        Họ và tên
                      </label>
                      <input
                        id={`rsvp-name-${uid}`}
                        type="text"
                        autoComplete="name"
                        value={guestFullName}
                        onChange={(e) => setGuestFullName(e.target.value)}
                        placeholder="Nhập họ và tên của bạn"
                        style={{
                          boxSizing: 'border-box',
                          width: '100%',
                          height: '48px',
                          padding: '0 2px',
                          border: 0,
                          borderBottom: '1px solid #6B6A5E',
                          borderRadius: 0,
                          fontFamily: 'inherit',
                          fontSize: '16px',
                          color: '#2A2A24',
                          background: 'transparent',
                          outline: 'none',
                        }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <label
                        htmlFor={`rsvp-count-${uid}`}
                        style={{ fontSize: '13px', fontWeight: 600, color: '#4A4636' }}
                      >
                        Số người tham dự
                      </label>
                      <input
                        id={`rsvp-count-${uid}`}
                        type="number"
                        min={1}
                        max={20}
                        value={guestCount}
                        onChange={(e) => setGuestCount(e.target.value)}
                        placeholder="Ví dụ: 2"
                        style={{
                          boxSizing: 'border-box',
                          width: '100%',
                          height: '48px',
                          padding: '0 2px',
                          border: 0,
                          borderBottom: '1px solid #6B6A5E',
                          borderRadius: 0,
                          fontFamily: 'inherit',
                          fontSize: '16px',
                          color: '#2A2A24',
                          background: 'transparent',
                          outline: 'none',
                        }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: '#4A4636' }}>
                        Bạn sẽ đến chứ?
                      </span>
                      <div style={{ display: 'flex', gap: '12px' }}>
                        <button
                          type="button"
                          onClick={() => setAttend('yes')}
                          aria-pressed={isYes}
                          style={{
                            flex: '1 1 0',
                            minWidth: 0,
                            minHeight: '48px',
                            border: `1px solid ${accent}`,
                            borderRadius: 0,
                            fontFamily: 'inherit',
                            fontSize: '15px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            background: isYes ? accent : 'transparent',
                            color: isYes ? '#FBF8F1' : accent,
                          }}
                        >
                          Tôi sẽ đến
                        </button>
                        <button
                          type="button"
                          onClick={() => setAttend('no')}
                          aria-pressed={!isYes}
                          style={{
                            flex: '1 1 0',
                            minWidth: 0,
                            minHeight: '48px',
                            border: `1px solid ${accent}`,
                            borderRadius: 0,
                            fontFamily: 'inherit',
                            fontSize: '15px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            background: !isYes ? accent : 'transparent',
                            color: !isYes ? '#FBF8F1' : accent,
                          }}
                        >
                          Rất tiếc, tôi bận
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label
                        htmlFor={`rsvp-wish-${uid}`}
                        style={{ fontSize: '13px', fontWeight: 600, color: '#4A4636' }}
                      >
                        Lời chúc
                      </label>
                      <textarea
                        id={`rsvp-wish-${uid}`}
                        value={wishText}
                        onChange={(e) => setWishText(e.target.value)}
                        placeholder="Gửi đôi lời chúc đến cô dâu chú rể"
                        style={{
                          boxSizing: 'border-box',
                          width: '100%',
                          height: '120px',
                          padding: '12px 14px',
                          border: '1px solid #6B6A5E',
                          borderRadius: 0,
                          fontFamily: 'inherit',
                          fontSize: '16px',
                          lineHeight: 1.5,
                          color: '#2A2A24',
                          background: 'transparent',
                          resize: 'none',
                          outline: 'none',
                        }}
                      />
                    </div>

                    {formError && (
                      <p style={{ margin: '-10px 0 0', fontSize: '13px', color: '#8E2431' }}>
                        {formError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      style={{
                        width: '100%',
                        minHeight: '56px',
                        border: 0,
                        borderRadius: 0,
                        background: accent,
                        color: '#FBF8F1',
                        fontFamily: 'inherit',
                        fontSize: '13px',
                        fontWeight: 600,
                        letterSpacing: '0.18em',
                        textTransform: 'uppercase',
                        cursor: submitting ? 'wait' : 'pointer',
                        opacity: submitting ? 0.75 : 1,
                      }}
                    >
                      {submitting ? 'Đang gửi...' : 'Gửi lời chúc'}
                    </button>
                  </form>
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      textAlign: 'center',
                      gap: '12px',
                      padding: '16px 0',
                    }}
                  >
                    <KineticTextBlock role="heading" delay={0.05}>
                      <p
                        style={{
                          margin: 0,
                          fontFamily: scriptFont,
                          fontSize: '56px',
                          lineHeight: 1.2,
                          color: accent,
                        }}
                      >
                        Cảm ơn bạn!
                      </p>
                    </KineticTextBlock>
                    <p
                      style={{
                        margin: 0,
                        fontSize: '16px',
                        lineHeight: 1.7,
                        color: '#3E3C30',
                      }}
                    >
                      Lời chúc của bạn đã được ghi nhận. Hẹn gặp bạn trong ngày vui của chúng tôi.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSent(false)}
                      style={{
                        minHeight: '48px',
                        padding: '0 24px',
                        marginTop: '8px',
                        border: `1px solid ${accent}`,
                        borderRadius: 0,
                        background: 'transparent',
                        color: accent,
                        fontFamily: 'inherit',
                        fontSize: '15px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Gửi lời chúc khác
                    </button>
                  </div>
                )}

                {wishes.length > 0 && (
                  <div
                    style={{
                      marginTop: '28px',
                      paddingTop: '20px',
                      borderTop: '1px solid rgba(183,155,92,0.45)',
                    }}
                  >
                    <p
                      style={{
                        margin: '0 0 12px',
                        fontSize: '11px',
                        letterSpacing: '0.24em',
                        textTransform: 'uppercase',
                        color: '#7A5C1E',
                        fontWeight: 600,
                        textAlign: 'center',
                      }}
                    >
                      Sổ lưu bút ({wishes.length})
                    </p>
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                        maxHeight: '260px',
                        overflowY: 'auto',
                        paddingRight: '4px',
                      }}
                    >
                      {wishes.slice(0, 12).map((w) => (
                        <div
                          key={w.id}
                          style={{
                            borderLeft: '2px solid #B79B5C',
                            background: 'rgba(211,201,183,0.18)',
                            padding: '10px 14px',
                          }}
                        >
                          <p
                            style={{
                              margin: 0,
                              fontSize: '13px',
                              fontWeight: 600,
                              color: accent,
                            }}
                          >
                            {w.authorName}
                          </p>
                          <p
                            style={{
                              margin: '3px 0 0',
                              fontSize: '13.5px',
                              lineHeight: 1.55,
                              color: '#3E3C30',
                            }}
                          >
                            {w.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              </ScrollRevealItem>
            </div>
          </section>
        </CardMotionReveal>
      );
    }

    if (sectionKey === 'gift') {
      return wrapInteractive(
        <CardMotionReveal
          preset={resolvedAnimPreset}
          role="zoom-blur"
          tallSection
          bidirectional={enableBidirectionalScroll}
          replayNonce={animationReplayNonce}
        >
          <section data-card-section="gift" style={{ padding: '20px 16px' }}>
            <div
              style={{
                position: 'relative',
                background: '#FBF8F1',
                borderRadius: sheetRadius,
                boxShadow: SHEET_SHADOW,
                padding: '52px 20px 48px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '14px',
              }}
            >
              <EditableSlot
                slotId="gift-eyebrow"
                label="Nhãn Hộp mừng cưới"
                defaultText="Gửi yêu thương"
                editableText
                controls={subElementControls}
              >
                {(slot) => (
                  <p
                    className={liveClass('gift-eyebrow', 'thiep-live-ribbon-drift')}
                    style={{
                      margin: 0,
                      fontSize: '12px',
                      letterSpacing: '0.28em',
                      textTransform: 'uppercase',
                      color: slot.color || '#7A5C1E',
                      fontWeight: 600,
                    }}
                  >
                    {slot.text}
                  </p>
                )}
              </EditableSlot>

              <EditableSlot
                slotId="gift-title"
                label="Tiêu đề Hộp mừng cưới"
                defaultText="Hộp mừng cưới"
                editableText
                controls={subElementControls}
              >
                {(slot) => (
                  <h2
                    className={liveClass('gift-title', 'thiep-live-gold-shimmer')}
                    style={{
                      margin: 0,
                      fontFamily: scriptFont,
                      fontWeight: 400,
                      fontSize: '52px',
                      lineHeight: 1.2,
                      color: slot.color || accent,
                    }}
                  >
                    {slot.text}
                  </h2>
                )}
              </EditableSlot>

              <EditableSlot
                slotId="gift-desc"
                label="Lời nhắn hộp mừng cưới"
                defaultText="Sự hiện diện của bạn là niềm vui lớn nhất của chúng tôi. Nếu muốn gửi lời chúc mừng, bạn có thể dùng thông tin bên dưới."
                editableText
                inline={false}
                controls={subElementControls}
              >
                {(slot) => (
                  <p
                    style={{
                      margin: '0 0 8px',
                      fontFamily: serifFont,
                      fontStyle: 'italic',
                      fontSize: '19px',
                      lineHeight: 1.5,
                      color: slot.color || '#3E3C30',
                    }}
                  >
                    {slot.text}
                  </p>
                )}
              </EditableSlot>

              <div
                style={{
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '20px',
                }}
              >
                {/* Groom Bank Card — trượt mượt từ trái */}
                <ScrollRevealItem
                  variant="slide-left"
                  duration={0.82}
                  bidirectional={enableBidirectionalScroll}
                  replayNonce={animationReplayNonce}
                >
                <div
                  style={{
                    position: 'relative',
                    boxSizing: 'border-box',
                    width: '100%',
                    padding: '22px',
                    borderRadius: '14px',
                    background: 'linear-gradient(135deg, #2F4A3A, #17261E)',
                    boxShadow: '0 12px 22px -10px rgba(10,20,15,0.7)',
                    display: 'flex',
                    gap: '14px',
                    alignItems: 'stretch',
                    textAlign: 'left',
                    color: '#FBF8F1',
                  }}
                >
                  <div
                    style={{
                      flex: '1 1 0',
                      minWidth: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '18px',
                    }}
                  >
                    <div>
                      <p
                        style={{
                          margin: 0,
                          fontSize: '11px',
                          letterSpacing: '0.24em',
                          textTransform: 'uppercase',
                          color: '#E3C98C',
                          fontWeight: 600,
                        }}
                      >
                        Chú rể
                      </p>
                      <svg
                        width="38"
                        height="28"
                        viewBox="0 0 38 28"
                        aria-hidden="true"
                        style={{ marginTop: '10px', display: 'block' }}
                      >
                        <rect
                          x="1"
                          y="1"
                          width="36"
                          height="26"
                          rx="5"
                          fill="#D9BE7E"
                          stroke="#9A7A2E"
                        />
                        <path
                          d="M1 10H37M1 18H37M14 1V27M24 1V27"
                          stroke="#9A7A2E"
                          strokeWidth="1"
                          fill="none"
                        />
                      </svg>
                    </div>
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyAccount('groom', card.bankGroom.accountNumber || '')
                        }
                        title="Sao chép số tài khoản"
                        style={{
                          margin: 0,
                          padding: 0,
                          border: 0,
                          background: 'transparent',
                          color: '#FBF8F1',
                          fontFamily: 'inherit',
                          fontSize: '15px',
                          letterSpacing: '0.1em',
                          lineHeight: 1.5,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          cursor: 'pointer',
                        }}
                      >
                        <span>{card.bankGroom.accountNumber || 'Chưa cập nhật STK'}</span>
                        {copiedKey === 'groom' ? (
                          <Check className="h-3.5 w-3.5 text-[#E3C98C]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5 opacity-70" />
                        )}
                      </button>
                      <p
                        style={{
                          margin: '2px 0 0',
                          fontSize: '13px',
                          lineHeight: 1.5,
                          color: '#E8E2D0',
                        }}
                      >
                        {card.bankGroom.accountHolder || card.groom.fullName} ·{' '}
                        {card.bankGroom.bankName || 'Ngân hàng'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenGiftModal}
                    title="Phóng to mã QR chú rể"
                    style={{
                      flex: 'none',
                      width: '104px',
                      height: '104px',
                      padding: '4px',
                      border: 0,
                      background: '#FFFFFF',
                      borderRadius: '6px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      alignSelf: 'center',
                    }}
                  >
                    {groomQrUrl ? (
                      <img
                        src={groomQrUrl}
                        alt="Mã QR chú rể"
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <span style={{ fontSize: '12px', color: '#4A4636' }}>Mã QR chú rể</span>
                    )}
                  </button>
                </div>
                </ScrollRevealItem>

                {/* Bride Bank Card — trượt mượt từ phải */}
                <ScrollRevealItem
                  variant="slide-right"
                  delay={0.08}
                  duration={0.82}
                  bidirectional={enableBidirectionalScroll}
                  replayNonce={animationReplayNonce}
                >
                <div
                  style={{
                    position: 'relative',
                    boxSizing: 'border-box',
                    width: '100%',
                    padding: '22px',
                    borderRadius: '14px',
                    background: 'linear-gradient(135deg, #5A2430, #2F1018)',
                    boxShadow: '0 12px 22px -10px rgba(30,10,15,0.7)',
                    display: 'flex',
                    gap: '14px',
                    alignItems: 'stretch',
                    textAlign: 'left',
                    color: '#FBF8F1',
                  }}
                >
                  <div
                    style={{
                      flex: '1 1 0',
                      minWidth: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '18px',
                    }}
                  >
                    <div>
                      <p
                        style={{
                          margin: 0,
                          fontSize: '11px',
                          letterSpacing: '0.24em',
                          textTransform: 'uppercase',
                          color: '#E3C98C',
                          fontWeight: 600,
                        }}
                      >
                        Cô dâu
                      </p>
                      <svg
                        width="38"
                        height="28"
                        viewBox="0 0 38 28"
                        aria-hidden="true"
                        style={{ marginTop: '10px', display: 'block' }}
                      >
                        <rect
                          x="1"
                          y="1"
                          width="36"
                          height="26"
                          rx="5"
                          fill="#D9BE7E"
                          stroke="#9A7A2E"
                        />
                        <path
                          d="M1 10H37M1 18H37M14 1V27M24 1V27"
                          stroke="#9A7A2E"
                          strokeWidth="1"
                          fill="none"
                        />
                      </svg>
                    </div>
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyAccount('bride', card.bankBride.accountNumber || '')
                        }
                        title="Sao chép số tài khoản"
                        style={{
                          margin: 0,
                          padding: 0,
                          border: 0,
                          background: 'transparent',
                          color: '#FBF8F1',
                          fontFamily: 'inherit',
                          fontSize: '15px',
                          letterSpacing: '0.1em',
                          lineHeight: 1.5,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          cursor: 'pointer',
                        }}
                      >
                        <span>{card.bankBride.accountNumber || 'Chưa cập nhật STK'}</span>
                        {copiedKey === 'bride' ? (
                          <Check className="h-3.5 w-3.5 text-[#E3C98C]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5 opacity-70" />
                        )}
                      </button>
                      <p
                        style={{
                          margin: '2px 0 0',
                          fontSize: '13px',
                          lineHeight: 1.5,
                          color: '#F0E4DC',
                        }}
                      >
                        {card.bankBride.accountHolder || card.bride.fullName} ·{' '}
                        {card.bankBride.bankName || 'Ngân hàng'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenGiftModal}
                    title="Phóng to mã QR cô dâu"
                    style={{
                      flex: 'none',
                      width: '104px',
                      height: '104px',
                      padding: '4px',
                      border: 0,
                      background: '#FFFFFF',
                      borderRadius: '6px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      alignSelf: 'center',
                    }}
                  >
                    {brideQrUrl ? (
                      <img
                        src={brideQrUrl}
                        alt="Mã QR cô dâu"
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <span style={{ fontSize: '12px', color: '#4A4636' }}>Mã QR cô dâu</span>
                    )}
                  </button>
                </div>
                </ScrollRevealItem>
              </div>
            </div>
          </section>
        </CardMotionReveal>
      );
    }

    return null;
  };

  return (
    <div
      style={{
        width: '100%',
        background: deskBg,
        fontFamily: bodyFont,
        color: '#2A2A24',
        lineHeight: 1.6,
      }}
      className="relative min-h-screen"
    >
      <div
        style={{
          position: 'relative',
          maxWidth: '480px',
          margin: '0 auto',
          background: deskBg,
          overflow: 'hidden',
        }}
      >
        {/* Shared SVG Definitions: Paper Grain, Watercolor Displacement, Blush Peony & Eucalyptus Bouquet */}
        <svg
          width="0"
          height="0"
          style={{ position: 'absolute' }}
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <filter id={grainId} x="0" y="0" width="100%" height="100%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.85"
                numOctaves={2}
                seed={4}
              />
              <feColorMatrix
                type="matrix"
                values="0 0 0 0 0.42  0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0.5 0"
              />
            </filter>
            <filter id={wcId} x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.03"
                numOctaves={3}
                seed={7}
                result="n"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="n"
                scale={9}
                xChannelSelector="R"
                yChannelSelector="G"
                result="d"
              />
              <feGaussianBlur in="d" stdDeviation="0.5" />
            </filter>
            <radialGradient id={blushId} cx="50%" cy="85%" r="85%">
              <stop offset="0" stopColor="#EBA9A2" />
              <stop offset="1" stopColor="#F8DDD6" />
            </radialGradient>
            <radialGradient id={blush2Id} cx="50%" cy="80%" r="80%">
              <stop offset="0" stopColor="#D98C88" />
              <stop offset="1" stopColor="#F0BBB3" />
            </radialGradient>
            <linearGradient id={leafId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#5E7D5C" />
              <stop offset="1" stopColor="#9DB693" />
            </linearGradient>
            <g id={wcLeafId}>
              <path
                d="M0 0C18-24 54-24 72 0C54 24 18 24 0 0Z"
                fill={`url(#${leafId})`}
                opacity="0.85"
              />
              <path d="M4 0H62" stroke="#4A6849" strokeWidth="1" opacity="0.5" />
            </g>
            <g id={wcPeonyId}>
              <g fill={`url(#${blushId})`} opacity="0.7">
                <ellipse cx="0" cy="-36" rx="30" ry="40" />
                <ellipse cx="0" cy="-36" rx="30" ry="40" transform="rotate(60)" />
                <ellipse cx="0" cy="-36" rx="30" ry="40" transform="rotate(120)" />
                <ellipse cx="0" cy="-36" rx="30" ry="40" transform="rotate(180)" />
                <ellipse cx="0" cy="-36" rx="30" ry="40" transform="rotate(240)" />
                <ellipse cx="0" cy="-36" rx="30" ry="40" transform="rotate(300)" />
              </g>
              <g fill={`url(#${blush2Id})`} opacity="0.75">
                <ellipse cx="0" cy="-20" rx="20" ry="27" transform="rotate(30)" />
                <ellipse cx="0" cy="-20" rx="20" ry="27" transform="rotate(102)" />
                <ellipse cx="0" cy="-20" rx="20" ry="27" transform="rotate(174)" />
                <ellipse cx="0" cy="-20" rx="20" ry="27" transform="rotate(246)" />
                <ellipse cx="0" cy="-20" rx="20" ry="27" transform="rotate(318)" />
              </g>
              <circle r="9" fill="#E3B24F" opacity="0.85" />
              <circle r="4" fill="#C98A2E" opacity="0.9" />
            </g>
            <g id={wcBouquetId}>
              <g filter={`url(#${wcId})`}>
                <path
                  d="M20 230C80 170 130 120 210 40"
                  fill="none"
                  stroke="#6E8B6A"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M90 238C120 180 180 140 270 120"
                  fill="none"
                  stroke="#6E8B6A"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <use href={`#${wcLeafId}`} transform="translate(40 200) rotate(-70) scale(1.1)" />
                <use href={`#${wcLeafId}`} transform="translate(70 170) rotate(-120) scale(1)" />
                <use href={`#${wcLeafId}`} transform="translate(110 130) rotate(-30) scale(1.2)" />
                <use href={`#${wcLeafId}`} transform="translate(150 95) rotate(-130) scale(0.95)" />
                <use href={`#${wcLeafId}`} transform="translate(120 215) rotate(-20) scale(1)" />
                <use href={`#${wcLeafId}`} transform="translate(190 160) rotate(10) scale(0.9)" />
                <use href={`#${wcPeonyId}`} transform="translate(110 90) scale(0.95)" />
                <use href={`#${wcPeonyId}`} transform="translate(205 60) scale(0.62)" />
                <use href={`#${wcPeonyId}`} transform="translate(190 150) scale(0.7)" />
                <circle cx="60" cy="110" r="9" fill="#F0BBB3" opacity="0.8" />
                <circle cx="250" cy="100" r="7" fill="#F0BBB3" opacity="0.8" />
                <circle cx="35" cy="150" r="6" fill="#EBA9A2" opacity="0.8" />
              </g>
            </g>
          </defs>
        </svg>

        {/* 1. BÌA THIỆP */}
        <InteractiveSectionBlock
          blockId="hero"
          label="Bìa Thiệp Chính"
          transform={customDesign?.heroTransform}
          controls={blockControls}
        >
          <CardMotionReveal
            preset={resolvedAnimPreset}
            role="hero"
            bidirectional={enableBidirectionalScroll}
            delay={0.06}
            replayNonce={animationReplayNonce}
          >
            <section data-card-section="hero" style={{ padding: '20px 16px 28px' }}>
              <div
                style={{
                  position: 'relative',
                  background: '#FBF8F1',
                  borderRadius: sheetRadius,
                  boxShadow:
                    '0 1px 1px rgba(0,0,0,0.08), 0 18px 34px -12px rgba(40,30,20,0.45)',
                  minHeight: '720px',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    bottom: '12px',
                    left: '12px',
                    border: '1px solid #B79B5C',
                    pointerEvents: 'none',
                  }}
                />
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    top: '17px',
                    right: '17px',
                    bottom: '17px',
                    left: '17px',
                    border: '1px solid rgba(183,155,92,0.5)',
                    pointerEvents: 'none',
                  }}
                />

                {/* Top-Left & Bottom-Right Watercolor Peony Bouquets with gentle breeze sway */}
                <svg
                  width="300"
                  height="225"
                  viewBox="0 0 320 240"
                  aria-hidden="true"
                  className="floral-wind-sway"
                  style={{ position: 'absolute', top: '6px', left: '-34px', pointerEvents: 'none' }}
                >
                  <use href={`#${wcBouquetId}`} />
                </svg>
                <svg
                  width="300"
                  height="225"
                  viewBox="0 0 320 240"
                  aria-hidden="true"
                  className="floral-wind-sway-alt"
                  style={{
                    position: 'absolute',
                    bottom: '6px',
                    right: '-34px',
                    transform: 'rotate(180deg)',
                    pointerEvents: 'none',
                  }}
                >
                  <use href={`#${wcBouquetId}`} />
                </svg>

                <div
                  style={{
                    position: 'relative',
                    zIndex: 2,
                    boxSizing: 'border-box',
                    padding: '198px 24px 190px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    textAlign: 'center',
                    gap: '26px',
                  }}
                >
                  <EditableSlot
                    slotId="hero-eyebrow"
                    label="Dòng mở đầu bìa thiệp"
                    defaultText="Thiệp mời cưới"
                    editableText
                    controls={subElementControls}
                  >
                    {(slot) => (
                      <p
                        className={liveClass('hero-eyebrow', 'thiep-live-breath-bloom')}
                        style={{
                          margin: 0,
                          fontSize: '12px',
                          letterSpacing: '0.32em',
                          textTransform: 'uppercase',
                          color: slot.color || '#7A5C1E',
                          fontWeight: 600,
                        }}
                      >
                        {slot.text}
                      </p>
                    )}
                  </EditableSlot>

                  {guestName?.trim() && (
                    <KineticTextBlock role="detail" delay={0.12}>
                      <p
                        style={{
                          margin: '-12px 0 -8px',
                          fontFamily: serifFont,
                          fontStyle: 'italic',
                          fontSize: '17px',
                          color: '#4A4636',
                        }}
                      >
                        Trân trọng kính mời:{' '}
                        <strong style={{ color: accent }}>{guestName.trim()}</strong>
                      </p>
                    </KineticTextBlock>
                  )}

                  <h1
                    style={{
                      margin: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      fontWeight: 400,
                    }}
                  >
                    <EditableSlot
                      slotId="hero-groom-name"
                      label="Tên Chú rể (Bìa)"
                      defaultText={groomShort}
                      editableText
                      controls={subElementControls}
                    >
                      {(slot) => (
                        <span
                          className={liveClass('hero-groom-name', 'thiep-live-calligraphy-brush')}
                          style={{
                            ...(slot.color ? { color: slot.color } : FOIL_STYLE),
                            fontFamily: scriptFont,
                            fontSize: 'clamp(52px, 15vw, 76px)',
                            lineHeight: 1.15,
                            padding: '0 8px',
                            display: 'inline-block',
                          }}
                        >
                          {slot.text}
                        </span>
                      )}
                    </EditableSlot>

                    <KineticTextBlock role="subheading" delay={0.18}>
                      <span
                        className="thiep-live-heartbeat-pulse"
                        style={{
                          fontFamily: serifFont,
                          fontStyle: 'italic',
                          fontSize: '30px',
                          lineHeight: 1.1,
                          color: '#2A2A24',
                          display: 'inline-block',
                        }}
                      >
                        &amp;
                      </span>
                    </KineticTextBlock>

                    <EditableSlot
                      slotId="hero-bride-name"
                      label="Tên Cô dâu (Bìa)"
                      defaultText={brideShort}
                      editableText
                      controls={subElementControls}
                    >
                      {(slot) => (
                        <span
                          className={liveClass('hero-bride-name', 'thiep-live-silk-sway')}
                          style={{
                            ...(slot.color ? { color: slot.color } : FOIL_STYLE),
                            fontFamily: scriptFont,
                            fontSize: 'clamp(52px, 15vw, 76px)',
                            lineHeight: 1.15,
                            padding: '0 8px',
                            display: 'inline-block',
                          }}
                        >
                          {slot.text}
                        </span>
                      )}
                    </EditableSlot>
                  </h1>

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '2px',
                    }}
                  >
                    <EditableSlot
                      slotId="hero-date"
                      label="Ngày cưới (Bìa)"
                      defaultText={`${dd} · ${mm} · ${yearNum}`}
                      editableText
                      controls={subElementControls}
                    >
                      {(slot) => (
                        <p
                          className={liveClass('hero-date', 'thiep-live-wave-float')}
                          style={{
                            margin: 0,
                            fontFamily: serifFont,
                            fontSize: '34px',
                            lineHeight: 1.2,
                            letterSpacing: '0.08em',
                            color: slot.color || '#2A2A24',
                          }}
                        >
                          {slot.text}
                        </p>
                      )}
                    </EditableSlot>

                    <EditableSlot
                      slotId="hero-time-monogram"
                      label="Thứ & Giờ (Bìa)"
                      defaultText={`${weekdayLabel} · ${timeShort}`}
                      editableText
                      controls={subElementControls}
                    >
                      {(slot) => (
                        <p
                          className={liveClass('hero-time-monogram', 'thiep-live-ribbon-drift')}
                          style={{
                            margin: 0,
                            fontSize: '12px',
                            letterSpacing: '0.22em',
                            textTransform: 'uppercase',
                            color: slot.color || '#7A5C1E',
                            fontWeight: 500,
                          }}
                        >
                          {slot.text}
                        </p>
                      )}
                    </EditableSlot>
                  </div>
                </div>

                {/* Hero-scoped DIY Canvas Elements (Stickers / Custom Text / Floating Photos from Studio) */}
                <CanvasElementsLayer
                  elements={heroCanvasElements}
                  interactive={Boolean(canvasOverlay?.interactive)}
                  instantTouchDrag={Boolean(canvasOverlay?.instantTouchDrag)}
                  selectedId={canvasOverlay?.selectedId}
                  onSelect={canvasOverlay?.onSelect}
                  onLongPressActivate={canvasOverlay?.onLongPressActivate}
                  onMoveElement={canvasOverlay?.onMoveElement}
                  onResizeElement={canvasOverlay?.onResizeElement}
                  onUpdateElement={canvasOverlay?.onUpdateElement}
                  onDuplicateElement={canvasOverlay?.onDuplicateElement}
                  onDropNewElement={canvasOverlay?.onDropNewElement}
                  onDeleteElement={canvasOverlay?.onDeleteElement}
                />
              </div>
            </section>
          </CardMotionReveal>
        </InteractiveSectionBlock>

        {/* DYNAMIC REORDERABLE & EDITABLE BODY SECTIONS */}
        {orderedSections.map((sectionKey, idx) => renderSection(sectionKey, idx))}

        {/* 10. LỜI CẢM ƠN */}
        <CardMotionReveal
          preset={resolvedAnimPreset}
          role="fade-blur"
          bidirectional={enableBidirectionalScroll}
          replayNonce={animationReplayNonce}
        >
          <section
            data-card-section="footer"
            style={{ padding: isPreview ? '20px 16px 56px' : '20px 16px 92px' }}
          >
            <div
              style={{
                position: 'relative',
                background: '#FBF8F1',
                borderRadius: sheetRadius,
                boxShadow: SHEET_SHADOW,
                padding: '52px 24px 190px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '10px',
                overflow: 'hidden',
              }}
            >
              <EditableSlot
                slotId="footer-thanks-title"
                label="Lời cảm ơn"
                defaultText="Cảm ơn bạn"
                editableText
                controls={subElementControls}
              >
                {(slot) => (
                  <p
                    className={liveClass('footer-thanks-title', 'thiep-live-calligraphy-brush')}
                    style={{
                      ...(slot.color ? { color: slot.color } : FOIL_STYLE),
                      position: 'relative',
                      margin: 0,
                      fontFamily: scriptFont,
                      fontSize: '64px',
                      lineHeight: 1.25,
                      padding: '0 8px',
                    }}
                  >
                    {slot.text}
                  </p>
                )}
              </EditableSlot>

              <EditableSlot
                slotId="footer-note"
                label="Lời chúc kết thiệp"
                defaultText="Rất mong được đón tiếp bạn trong ngày vui của chúng tôi."
                editableText
                inline={false}
                controls={subElementControls}
              >
                {(slot) => (
                  <p
                    className={liveClass('footer-note', 'thiep-live-breath-bloom')}
                    style={{
                      position: 'relative',
                      margin: 0,
                      fontFamily: serifFont,
                      fontStyle: 'italic',
                      fontSize: '20px',
                      lineHeight: 1.55,
                      color: slot.color || '#3E3C30',
                    }}
                  >
                    {slot.text}
                  </p>
                )}
              </EditableSlot>

              <EditableSlot
                slotId="footer-couple-names"
                label="Tên cặp đôi cuối thiệp"
                defaultText={`${groomShort} & ${brideShort}`}
                editableText
                controls={subElementControls}
              >
                {(slot) => (
                  <p
                    className={liveClass('footer-couple-names', 'thiep-live-silk-sway')}
                    style={{
                      position: 'relative',
                      margin: '10px 0 0',
                      fontFamily: serifFont,
                      fontSize: '24px',
                      lineHeight: 1.3,
                      letterSpacing: '0.06em',
                      color: slot.color || '#2A2A24',
                    }}
                  >
                    {slot.text}
                  </p>
                )}
              </EditableSlot>

              {!(isVipCard && card.hideBranding) && (
                <p
                  style={{
                    position: 'relative',
                    margin: '12px 0 0',
                    fontSize: '12px',
                    letterSpacing: '0.12em',
                    color: '#7A5C1E',
                  }}
                >
                  Thiệp cưới online · thiep2t.id.vn
                </p>
              )}

              <svg
                width="260"
                height="195"
                viewBox="0 0 320 240"
                aria-hidden="true"
                className="floral-wind-sway"
                style={{
                  position: 'absolute',
                  bottom: '-20px',
                  left: '-30px',
                  pointerEvents: 'none',
                }}
              >
                <use href={`#${wcBouquetId}`} />
              </svg>
              <svg
                width="260"
                height="195"
                viewBox="0 0 320 240"
                aria-hidden="true"
                className="floral-wind-sway-alt"
                style={{
                  position: 'absolute',
                  bottom: '-20px',
                  right: '-30px',
                  transform: 'scaleX(-1)',
                  pointerEvents: 'none',
                }}
              >
                <use href={`#${wcBouquetId}`} />
              </svg>
            </div>
          </section>
        </CardMotionReveal>

        {/* Full-Page Kraft Paper Grain Overlay */}
        <svg
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            opacity: 0.55,
            mixBlendMode: 'multiply',
            zIndex: 5,
          }}
        >
          <rect width="100%" height="100%" filter={`url(#${grainId})`} />
        </svg>
      </div>
    </div>
  );
};
