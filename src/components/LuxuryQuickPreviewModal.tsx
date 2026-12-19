import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Crown,
  ExternalLink,
  Heart,
  Images,
  MailOpen,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { TemplateItem } from '../types/wedding';
import { LuxuryTemplateMetadata } from '../utils/luxuryGalleryMeta';
import { resolveTemplateEnvelopeSignature } from '../utils/templateEnvelopeSignatures';
import {
  GALLERY_STYLE_OPTIONS,
  resolveTemplateGallerySignature,
} from '../utils/templateGallerySignatures';
import { ENVELOPE_3D_STYLE_OPTIONS } from './Envelope3DStage';
import { TemplateCoverPreview } from './TemplateCoverPreview';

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
  const envelopeLabel =
    ENVELOPE_3D_STYLE_OPTIONS.find((opt) => opt.id === envelopeSig?.architecture)?.label ||
    'Phong bì 3D tương tác';
  const gallerySig = template ? resolveTemplateGallerySignature(template.coverLayout) : null;
  const galleryLabel =
    GALLERY_STYLE_OPTIONS.find((opt) => opt.id === gallerySig?.stageMode)?.label ||
    'Album ảnh 3D chuyển mượt';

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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 backdrop-blur-[3px] sm:p-6"
        >
          <motion.div
            key={`luxury-quick-preview-card-${template.id}`}
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', stiffness: 330, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative grid max-h-[92dvh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-[24px] border border-[#EDE5D8] bg-[#FFFFFF] shadow-[0_32px_80px_-18px_rgba(32,24,18,0.42)] md:grid-cols-12 md:overflow-hidden"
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

            {/* LEFT SHOWCASE STAGE: LARGE FULL-PROPORTION INVITATION ARTWORK */}
            <div className="relative flex items-center justify-center bg-gradient-to-br from-[#F7F4ED] via-[#FAF7F1] to-[#EDE5D8] p-5 sm:p-7 md:col-span-6">
              <div className="w-full max-w-[260px] overflow-hidden rounded-[18px] border border-[#DFC79A]/70 bg-white p-2 shadow-[0_24px_56px_-16px_rgba(73,60,48,0.28)] sm:max-w-[300px]">
                <div className="overflow-hidden rounded-[12px]">
                  <TemplateCoverPreview template={template} hideBadge />
                </div>
              </div>
            </div>

            {/* RIGHT EDITORIAL DETAIL PANEL */}
            <div className="flex flex-col justify-between p-5 sm:p-7 md:col-span-6 md:overflow-y-auto">
              <div>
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
                  className="mt-3 text-2xl font-semibold leading-tight text-[#493C30] sm:text-3xl"
                >
                  {template.name}
                </h2>

                <div className="my-3.5 h-px w-14 bg-gradient-to-r from-[#C6A35B] to-transparent" />

                <p className="text-xs leading-relaxed text-[#6E5F51] sm:text-[13.5px]">
                  {template.subtitle}
                </p>

                {/* Real Interactive Signature Highlights */}
                <div className="mt-5 space-y-2.5 rounded-2xl border border-[#EDE5D8] bg-[#F7F4ED]/70 p-3.5">
                  <div className="flex items-start gap-2.5 text-xs text-[#493C30]">
                    <MailOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A35B]" />
                    <div>
                      <p className="font-semibold">Phong bì 3D đi kèm</p>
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
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {template.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-full border border-[#EDE5D8] bg-white px-2.5 py-1 text-[10.5px] font-medium text-[#6E5F51]"
                      >
                        <Check className="h-2.5 w-2.5 text-[#C6A35B]" />
                        <span>{tag}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-6 space-y-2.5 border-t border-[#EDE5D8] pt-4">
                <div className="flex items-center gap-2">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      onClose();
                      onUseTemplate(template);
                    }}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C6A35B] to-[#A6823B] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white shadow-md transition hover:brightness-105 sm:text-[13px]"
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
                    className={`flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border transition ${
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
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#EDE5D8] bg-[#F7F4ED] py-2.5 text-xs font-semibold text-[#493C30] transition hover:border-[#C6A35B] hover:bg-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-[#8D7650]" />
                    <span>Mở xem thiệp tương tác đầy đủ</span>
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
