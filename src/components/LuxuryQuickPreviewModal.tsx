import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Crown,
  Eye,
  ExternalLink,
  Heart,
  Images,
  MailOpen,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { TemplateCoverLayout, TemplateItem } from '../types/wedding';
import { LuxuryTemplateMetadata } from '../utils/luxuryGalleryMeta';
import { resolveTemplateEnvelopeSignature } from '../utils/templateEnvelopeSignatures';
import {
  GALLERY_STYLE_OPTIONS,
  resolveTemplateGallerySignature,
} from '../utils/templateGallerySignatures';
import { ENVELOPE_3D_STYLE_OPTIONS } from './Envelope3DStage';
import { TemplateCoverPreview } from './TemplateCoverPreview';
import { THEME_TOKENS } from './ThemeTokens';

export function resolveBespokeFeatureLabels(
  coverLayout: TemplateCoverLayout | undefined,
  fallbackEnvelope: string,
  fallbackGallery: string
): { envelopeLabel: string; galleryLabel: string } {
  switch (coverLayout) {
    case 'vn-lua-hong-phan-dau-sap-ruou-vang':
      return {
        envelopeLabel: 'Tháo dải ruy-băng lụa rượu vang & dấu sáp đôi thiên nga, hé mở phong bì lụa hồng lót Toile Pháp để quạt 3 ảnh cưới (chú rể, ảnh vòm đôi, cô dâu) trồi nhẹ nhàng',
        galleryLabel: 'Nền giấy Toile hồng phấn liền mạch không khung, dải đếm ngược nhung đỏ rượu, lịch trình nét đứt & bộ icon đôi thiên nga thuần SVG',
      };
    case 'vn-vuon-suong-hong-tranh-khac-reu':
      return {
        envelopeLabel: 'Bìa giấy cotton kem mở cánh đôi 2D chân thật đóng dấu sáp xanh rêu thủ công, hé lộ lớp lót tranh khắc Toile de Jouy & 2 ảnh cô dâu chú rể',
        galleryLabel: 'Nền giấy cotton kem & dải tranh khắc Toile rêu xé mép liền mạch không khung, chữ viết tay hồng sương, Dress Code 2 hàng & đồng hồ viên thuốc mảnh',
      };
    case 'vn-phong-bi-o-liu-giay-kem-editorial':
      return {
        envelopeLabel: 'Phong bì giấy xanh ô-liu lì 5 lớp nếp gấp thật đóng dấu sáp vàng đồng dập nổi, lật nắp bản lề rút thiệp phẳng chữ in letterpress',
        galleryLabel: 'Nền giấy cotton trắng ngà liền mạch không khung, thanh nhạc trên nền giấy, huy hiệu tròn tiệc cưới ô-liu & ảnh Polaroid nghiêng nhẹ',
      };
    case 'vn-to-duyen-xanh-hoa-rum-lua':
      return {
        envelopeLabel: 'Phong bì giấy cotton xanh ngọc bích nếp gấp thật đóng dấu sáp hoa nổi, mở nắp lộ thiệp can mờ & 2 ảnh cô dâu chú rể trượt nhẹ ra ngoài',
        galleryLabel: 'Nền giấy cotton kem sứ liền mạch không khung, dải lụa satin xanh uốn lượn, hoa rum trắng & lịch tháng không khung',
      };
    case 'vn-o-liu-nhung-do-italian-old-money':
      return {
        envelopeLabel: 'Phong bì lụa ô-liu nếp gấp thật đóng dấu sáp đỏ rượu vang, mở nắp lật lộ 2 ảnh chân dung cô dâu & chú rể trượt nhẹ ra ngoài',
        galleryLabel: 'Nền giấy toile chim hoa liền mạch không khung, khung vòm biệt thự Ý viền vàng mảnh điểm hoa hồng nhung & lịch trình uốn lượn nét đỏ rượu',
      };
    case 'vn-so-tay-ve-tay-lets-get-married':
      return {
        envelopeLabel: 'Phong bì giấy cotton 600gsm nếp gấp thật đóng dấu sáp rượu vang & mở nắp 2D nhẹ nhàng',
        galleryLabel: 'Nền giấy cotton vẽ tay liền mạch, cô dâu chú rể cầm khung ảnh thật & dải lịch khoanh trái tim',
      };
    case 'vn-lua-nang-nhan-kim-cuong':
      return {
        envelopeLabel: 'Màn rèm lụa nắng kem champagne rẽ đôi 2D mượt mà & nhẫn kim cương solitaire bay thẳng vào thiệp',
        galleryLabel: 'Chiếc nhẫn kim cương du hành uốn lượn 120fps qua cả 8 trạm nội dung thiệp trên nền lụa nắng liền mạch',
      };
    case 'vn-ngoc-trai-anh-nang-save-our-date':
      return {
        envelopeLabel: 'Bộ thiệp giấy ngọc trai nghiêng lớp đặt trên vải voan lanh nắng sớm, dấu sáp đồng cổ & trượt mở 2D mượt mà',
        galleryLabel: 'Nền giấy cotton trắng ngọc trai ánh nắng liền mạch không khung & bộ icon nét mảnh thuần SVG',
      };
    case 'vn-khien-hoang-gia-tua-rua-lua':
      return {
        envelopeLabel: 'Bao thiệp cắt khuôn huy hiệu khiên đỏ nhung, dây tua rua lụa đỏ & hiệu ứng kéo rút ruột thiệp mượt mà',
        galleryLabel: 'Nền giấy cotton trắng ngà liền mạch không khung, hoa tulip trắng & bộ icon hoàng gia thiết kế riêng',
      };
    case 'vn-kraft-day-day-we-say-yes':
      return {
        envelopeLabel: 'Phong bì giấy kraft buộc nơ dây đay thật, thẻ chữ cái lồng hoa nét mảnh & rẽ mở mượt mà',
        galleryLabel: 'Nền giấy cotton kem hạnh nhân liền mạch không khung & Album ảnh cưới',
      };
    case 'vn-hong-dao-hoa-anemone-luc-giac':
      return {
        envelopeLabel: 'Phong bì hồng đào nắp V buộc dải lụa đào, dấu cụm hoa anemone & rẽ mở dọc 2D mượt mà',
        galleryLabel: 'Nền giấy hồng đào liền mạch không khung & Album ảnh cưới',
      };
    case 'vn-bao-cuoi-the-wedding-post':
      return {
        envelopeLabel: 'Áo thư bưu thiếp 2 cánh giấy cotton đóng dấu đỏ đất & rẽ mở 1:1 siêu mượt',
        galleryLabel: 'Nền giấy báo cổ điển liền mạch không khung & Album Coverflow',
      };
    case 'vn-no-lua-trang-co-hoa-toi-gian':
      return {
        envelopeLabel: 'Tháo nơ lụa organza trắng 2D chân thật & rẽ đôi tà giấy cotton ngà mượt mà',
        galleryLabel: 'Nền giấy mỹ thuật liền mạch không khung & Album quạt Coverflow',
      };
    case 'vn-do-ruou-khung-da-giac-hoa-hong':
      return {
        envelopeLabel: 'Phong bì giấy cotton đỏ rượu buộc voan lụa vàng hồng & dấu sáp nhẫn cưới thật',
        galleryLabel: 'Nền đỏ rượu liền mạch không khung & Album quạt Coverflow',
      };
    case 'vn-thach-anh-ngoc-trai-cam-thach':
      return {
        envelopeLabel: 'Phong bì giấy cotton xé mép thủ công & dấu sáp đồng thật giấu kín thiệp',
        galleryLabel: 'Album quạt 3D Coverflow & xem phóng to Lightbox',
      };
    case 'vn-nhung-do-hop-nhan-3d':
      return {
        envelopeLabel: 'Hộp nhẫn nhung đỏ bật nắp 3D & tia kim cương lấp lánh',
        galleryLabel: 'Album tạp chí bất đối xứng & Lightbox toàn màn hình',
      };
    case 'vn-vuon-hong-nang-mai':
      return {
        envelopeLabel: 'Mở cổng vòm vườn hồng nắng mai & cánh hoa bay nhẹ',
        galleryLabel: 'Khung vòm lớn kết hợp lưới đôi đồng điệu',
      };
    case 'vn-vom-hoa-hong-dao-anh-kim':
      return {
        envelopeLabel: 'Tháo nơ nở 4 cánh lụa Ngọc Bích Sương Mai chậm rãi',
        galleryLabel: 'Vòm ánh kim lớn kết hợp lưới album cân đối',
      };
    default:
      return {
        envelopeLabel: fallbackEnvelope,
        galleryLabel: fallbackGallery,
      };
  }
}

interface LuxuryQuickPreviewModalProps {
  template: TemplateItem | null;
  meta: LuxuryTemplateMetadata | null;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (template: TemplateItem) => void;
  onUseTemplate: (template: TemplateItem) => void;
}

export const LuxuryQuickPreviewModal: React.FC<LuxuryQuickPreviewModalProps> = ({
  template,
  meta,
  isFavorite,
  onClose,
  onToggleFavorite,
  onUseTemplate,
}) => {
  const [activeFace, setActiveFace] = useState<'cover' | 'inside'>('cover');

  // Reset face to cover whenever a new template is opened
  useEffect(() => {
    setActiveFace('cover');
  }, [template?.id]);

  // Support Escape key + lock background scroll cleanly while open
  useEffect(() => {
    if (!template) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [template, onClose]);

  const envelopeSig = template ? resolveTemplateEnvelopeSignature(template.coverLayout) : null;
  const rawEnvelopeLabel =
    ENVELOPE_3D_STYLE_OPTIONS.find((opt) => opt.id === envelopeSig?.architecture)?.label ||
    'Phong bì 3D tương tác';
  const gallerySig = template ? resolveTemplateGallerySignature(template.coverLayout) : null;
  const rawGalleryLabel =
    GALLERY_STYLE_OPTIONS.find((opt) => opt.id === gallerySig?.stageMode)?.label ||
    'Album ảnh 3D chuyển mượt';
  const { envelopeLabel, galleryLabel } = resolveBespokeFeatureLabels(
    template?.coverLayout,
    rawEnvelopeLabel,
    rawGalleryLabel
  );
  const themeTokens = template ? THEME_TOKENS[template.themeId] : null;
  const isDarkTheme = Boolean(themeTokens?.isDark);
  const insideBgColor = themeTokens?.swatchPrimary || '#F7F4ED';
  const insideAccentColor = themeTokens?.swatchAccent || '#C6A35B';
  const insideTextColor = isDarkTheme ? '#F7F4ED' : '#493C30';
  const groomShort = template?.preset.groom?.shortName || 'Hoàng Nam';
  const brideShort = template?.preset.bride?.shortName || 'Minh Anh';
  const weddingDateText = template?.preset.weddingDateDisplay || '28.03.2027';
  const lunarDateText = template?.preset.lunarDateDisplay || '';
  const venueText = template?.preset.events?.[0]?.venueName || 'Trung Tâm Tiệc Cưới';
  const quoteText =
    template?.preset.loveStoryText ||
    'Sự hiện diện của Quý khách là niềm vinh hạnh lớn lao của gia đình chúng tôi.';

  return (
    <AnimatePresence>
      {template && meta && (
        <motion.div
          key="luxury-quick-preview-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-preview-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-2.5 backdrop-blur-[3px] sm:p-5"
        >
          <motion.div
            key={`luxury-quick-preview-card-${template.id}`}
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', stiffness: 330, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-y-auto rounded-[24px] border border-[#EDE5D8] bg-[#FFFFFF] shadow-[0_32px_80px_-18px_rgba(32,24,18,0.42)] md:grid md:max-h-[90dvh] md:grid-cols-12 md:grid-rows-[minmax(0,1fr)] md:overflow-hidden"
          >
            {/* Top-Right Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng xem trước"
              className="absolute right-3.5 top-3.5 z-30 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#EDE5D8] bg-white/95 text-[#493C30] shadow-sm transition hover:border-[#C6A35B] hover:bg-[#F7F4ED]"
            >
              <X className="h-4 w-4" />
            </button>

            {/* LEFT SHOWCASE STAGE: LARGE FULL-PROPORTION MULTI-FACE INVITATION ARTWORK */}
            <div className="relative flex min-h-0 flex-col items-center justify-center bg-gradient-to-br from-[#F7F4ED] via-[#FAF7F1] to-[#EDE5D8] p-4 sm:p-6 md:col-span-6 md:max-h-[90dvh] md:overflow-y-auto">
              <div className="w-full max-w-[240px] overflow-hidden rounded-[18px] border border-[#DFC79A]/70 bg-white p-2 shadow-[0_24px_56px_-16px_rgba(73,60,48,0.28)] sm:max-w-[276px]">
                <div className="relative overflow-hidden rounded-[12px]">
                  <AnimatePresence mode="wait">
                    {activeFace === 'cover' ? (
                      <motion.div
                        key="face-cover"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.24 }}
                      >
                        <TemplateCoverPreview template={template} hideBadge />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="face-inside"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.24 }}
                        className="relative flex aspect-[9/14] w-full flex-col justify-between overflow-hidden p-4 text-center"
                        style={{
                          backgroundColor: insideBgColor,
                          color: insideTextColor,
                        }}
                      >
                        {/* Delicate Inner Stationery Frame */}
                        <div
                          className="pointer-events-none absolute inset-2.5 rounded-[10px] border opacity-55"
                          style={{ borderColor: insideAccentColor }}
                        />

                        <div className="relative z-10 pt-2">
                          <p
                            className="text-[8.5px] font-semibold uppercase tracking-[0.26em] opacity-85"
                            style={{ color: insideAccentColor }}
                          >
                            {meta.isBirthday ? 'INVITATION INSIDE' : 'TRÂN TRỌNG KÍNH MỜI'}
                          </p>
                          <h3
                            style={{
                              fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                            }}
                            className="mt-1.5 text-xl font-semibold leading-tight"
                          >
                            {meta.isBirthday ? template.name : `${groomShort} & ${brideShort}`}
                          </h3>
                        </div>

                        {/* Authentic Full-Proportion Editorial Photo Preview */}
                        <div className="relative z-10 mx-auto my-2 aspect-[3/4] w-[72%] overflow-hidden rounded-[10px] border border-white/60 shadow-sm">
                          <img
                            src={template.previewImage}
                            alt={`Mặt trong ${template.name}`}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover object-top"
                          />
                        </div>

                        <div className="relative z-10 space-y-1.5 pb-1.5">
                          <p
                            className="text-[11px] font-semibold tracking-wider"
                            style={{ color: insideAccentColor }}
                          >
                            {weddingDateText}
                          </p>
                          {lunarDateText && (
                            <p className="text-[9.5px] opacity-75">({lunarDateText})</p>
                          )}
                          <p className="line-clamp-1 text-[10px] font-medium opacity-85">
                            {venueText}
                          </p>
                          <div
                            className="mx-auto my-1.5 h-px w-10 opacity-55"
                            style={{ backgroundColor: insideAccentColor }}
                          />
                          <p className="line-clamp-2 px-1 text-[9.5px] italic leading-relaxed opacity-85">
                            “{quoteText}”
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Multi-Face Switcher Pills + Instant Live Card Pill */}
              <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
                <div className="inline-flex items-center rounded-full border border-[#DFC79A]/70 bg-white/90 p-1 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setActiveFace('cover')}
                    className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      activeFace === 'cover'
                        ? 'bg-[#493C30] text-[#F7F4ED]'
                        : 'text-[#8D7650] hover:text-[#493C30]'
                    }`}
                  >
                    Mặt bìa thiệp
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveFace('inside')}
                    className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      activeFace === 'inside'
                        ? 'bg-[#493C30] text-[#F7F4ED]'
                        : 'text-[#8D7650] hover:text-[#493C30]'
                    }`}
                  >
                    Mặt trong thiệp
                  </button>
                </div>

                <Link
                  to={`/cuoi/${template.slug}?mau=1`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1 rounded-full border border-[#C6A35B]/80 bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-[#493C30] shadow-2xs transition hover:bg-[#493C30] hover:text-[#F7F4ED]"
                >
                  <Eye className="h-3.5 w-3.5 text-[#C6A35B]" />
                  <span>Xem thiệp thật</span>
                </Link>
              </div>
            </div>

            {/* RIGHT EDITORIAL DETAIL PANEL: SCROLLABLE BODY + ALWAYS-PINNED ACTION FOOTER */}
            <div className="flex min-h-0 flex-col md:col-span-6 md:max-h-[90dvh] md:overflow-hidden">
              <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4 pt-5 sm:px-7 sm:pt-6">
                <div className="flex flex-wrap items-center gap-2 pr-10">
                  <span className="rounded-full border border-[#EDE5D8] bg-[#F7F4ED] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#8D7650]">
                    {meta.code}
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8D7650]">
                    {meta.displayCategory}
                  </span>
                  {template.isVip ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#C6A35B] to-[#A6823B] px-2.5 py-0.5 text-[10px] font-bold text-white">
                      <Crown className="h-2.5 w-2.5" />
                      <span>VIP</span>
                    </span>
                  ) : (
                    <span className="rounded-full border border-[#DFC79A] bg-[#FAF6ED] px-2.5 py-0.5 text-[10px] font-bold text-[#6E5632]">
                      MIỄN PHÍ
                    </span>
                  )}
                </div>

                <h2
                  id="quick-preview-title"
                  style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
                  className="mt-2.5 text-2xl font-semibold leading-tight text-[#493C30] sm:text-[28px]"
                >
                  {template.name}
                </h2>

                <div className="my-3 h-px w-14 bg-gradient-to-r from-[#C6A35B] to-transparent" />

                <p className="text-xs leading-relaxed text-[#6E5F51] sm:text-[13px]">
                  {template.subtitle}
                </p>

                {/* Real Interactive Signature Highlights */}
                <div className="mt-4 space-y-2 rounded-2xl border border-[#EDE5D8] bg-[#F7F4ED]/70 p-3.5">
                  <div className="flex items-start gap-2.5 text-xs text-[#493C30]">
                    <MailOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A35B]" />
                    <div>
                      <p className="font-semibold">Hiệu ứng mở thiệp đi kèm</p>
                      <p className="text-[11px] text-[#8D7650]">{envelopeLabel}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-[#493C30]">
                    <Images className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A35B]" />
                    <div>
                      <p className="font-semibold">Phong cách Album ảnh</p>
                      <p className="text-[11px] text-[#8D7650]">{galleryLabel}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-[#493C30]">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A35B]" />
                    <div>
                      <p className="font-semibold">Tiện ích tích hợp sẵn</p>
                      <p className="text-[11px] text-[#8D7650]">
                        Tự đổi Âm lịch, nhạc hôn lễ iOS, Google Maps, lưu lịch .ics, RSVP &amp; VietQR
                      </p>
                    </div>
                  </div>
                </div>

                {/* Tags */}
                {template.tags.length > 0 && (
                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {template.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-full border border-[#EDE5D8] bg-white px-2.5 py-0.5 text-[10.5px] font-medium text-[#6E5F51]"
                      >
                        <Check className="h-2.5 w-2.5 text-[#C6A35B]" />
                        <span>{tag}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* ALWAYS-VISIBLE PINNED ACTION FOOTER (NEVER CLIPPED ON ANY SCREEN HEIGHT) */}
              <div className="shrink-0 space-y-2 border-t border-[#EDE5D8] bg-white px-5 py-3.5 sm:px-7 sm:py-4">
                <div className="flex items-center gap-2">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      onClose();
                      onUseTemplate(template);
                    }}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C6A35B] to-[#A6823B] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-md transition hover:brightness-105 sm:py-3 sm:text-[13px]"
                  >
                    <Wand2 className="h-4 w-4" />
                    <span>Sử dụng mẫu này</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.88 }}
                    onClick={() => onToggleFavorite(template)}
                    aria-label={isFavorite ? 'Bỏ yêu thích' : 'Yêu thích mẫu này'}
                    title={isFavorite ? 'Bỏ yêu thích' : 'Lưu vào yêu thích'}
                    className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border transition sm:h-11 sm:w-11 ${
                      isFavorite
                        ? 'border-rose-200 bg-rose-50 text-rose-500'
                        : 'border-[#EDE5D8] bg-[#F7F4ED] text-[#8D7650] hover:border-[#C6A35B] hover:text-rose-500'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${isFavorite ? 'fill-rose-500' : ''}`} />
                  </motion.button>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/cuoi/${template.slug}?mau=1`}
                    onClick={onClose}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#C6A35B]/80 bg-[#FAF6ED] py-2.5 text-xs font-semibold text-[#493C30] transition hover:border-[#493C30] hover:bg-[#493C30] hover:text-white"
                  >
                    <Eye className="h-3.5 w-3.5 text-[#C6A35B]" />
                    <span>Xem thiệp tương tác đầy đủ</span>
                    <ExternalLink className="h-3 w-3 opacity-70" />
                  </Link>
                  <button
                    type="button"
                    onClick={onClose}
                    className="cursor-pointer rounded-full border border-[#EDE5D8] bg-white px-4 py-2.5 text-xs font-semibold text-[#8D7650] transition hover:border-[#C6A35B] hover:text-[#493C30]"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
