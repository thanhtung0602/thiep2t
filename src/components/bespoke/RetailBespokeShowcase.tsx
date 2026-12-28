import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Eye, ShieldCheck, ShoppingBag, Sparkles, Wand2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { RETAIL_EXCLUSIVE_TEMPLATES } from '../../data/templateCatalog';
import { TemplateItem } from '../../types/wedding';
import {
  BESPOKE_TEMPLATE_REGISTRY,
  formatVndPrice,
  formatVndShort,
  resolveBespokeTemplateId,
} from '../../utils/bespokeTemplates';
import { getLuxuryTemplateMeta } from '../../utils/luxuryGalleryMeta';
import { TemplateCoverPreview } from '../TemplateCoverPreview';
import { RetailTemplatePurchaseModal } from './RetailTemplatePurchaseModal';

interface RetailBespokeShowcaseProps {
  onUseTemplate: (template: TemplateItem) => void;
  onPrefetchStudio?: () => void;
}

const EDITORIAL_SERIF_STYLE: React.CSSProperties = {
  fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
};

/**
 * Luxury Boutique Exhibition Showcase for standalone retail bespoke templates.
 * Uses a symmetrically centered gallery grid with framed portrait mats, clean typographic
 * hierarchy, and minimal two-action footers so every edition breathes like haute couture stationery.
 */
export const RetailBespokeShowcase: React.FC<RetailBespokeShowcaseProps> = ({
  onUseTemplate,
  onPrefetchStudio,
}) => {
  const prefersReduced = useReducedMotion();
  const [buyingTemplate, setBuyingTemplate] = useState<TemplateItem | null>(null);

  if (RETAIL_EXCLUSIVE_TEMPLATES.length === 0) return null;

  const buyingBespokeId = buyingTemplate
    ? resolveBespokeTemplateId({
        templateName: buyingTemplate.name,
        slug: buyingTemplate.slug,
        customDesign: buyingTemplate.preset.customDesign,
      })
    : null;
  const buyingMeta = buyingBespokeId ? BESPOKE_TEMPLATE_REGISTRY[buyingBespokeId] : null;

  return (
    <section
      id="thiep-ban-le"
      className="relative z-10 border-t border-white/60 bg-transparent py-16 sm:py-22"
    >
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
        {/* Refined Atelier Couture Section Header */}
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-2xl text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D8BE84]/75 bg-[#1F1B18]/88 px-4 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#F2D99B] shadow-xs backdrop-blur-md">
            <Sparkles className="h-3 w-3 text-[#DFBA67]" />
            <span>Atelier Couture • Phiên Bản Bán Lẻ Độc Bản</span>
          </div>

          <h2
            style={EDITORIAL_SERIF_STYLE}
            className="mt-3.5 text-3xl font-semibold tracking-tight text-[#211914] drop-shadow-[0_1px_12px_rgba(255,255,255,0.75)] sm:text-[42px] sm:leading-[1.12]"
          >
            Bộ Sưu Tập Thiết Kế Riêng
          </h2>

          <p className="mx-auto mt-2 max-w-xl text-xs font-medium leading-relaxed text-[#46392F] sm:text-sm">
            Mỗi mẫu là một ấn phẩm độc lập với hiệu ứng mở thiệp &amp; bố cục riêng biệt — mua lẻ một lần, sử dụng trọn đời không cần gói VIP.
          </p>

          {/* Subtle Frosted Luxury Assurance Strip */}
          <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 rounded-full border border-white/75 bg-white/52 px-5 py-2 text-[11px] font-medium text-[#4A3D32] backdrop-blur-xl">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1 w-1 rounded-full bg-[#C5A059]" />
              Chạm sửa trực tiếp từng chữ &amp; ảnh
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1 w-1 rounded-full bg-[#C5A059]" />
              Nhạc YouTube / Spotify &amp; VietQR riêng
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#B68F47]" />
              Mở khóa trọn đời theo tài khoản
            </span>
          </div>
        </motion.div>

        {/* Symmetrically Centered Luxury Portrait Exhibition Grid (3 cols on lg, bottom row auto-centered) */}
        <div className="mt-10 flex flex-wrap justify-center gap-6 sm:mt-12">
          {RETAIL_EXCLUSIVE_TEMPLATES.map((tpl) => {
            const bespokeId = resolveBespokeTemplateId({
              templateName: tpl.name,
              slug: tpl.slug,
              customDesign: tpl.preset.customDesign,
            });
            const meta = bespokeId ? BESPOKE_TEMPLATE_REGISTRY[bespokeId] : null;
            const syncedCode = getLuxuryTemplateMeta(tpl).code || meta?.code || 'COUTURE';
            const priceVnd = tpl.retailPriceVnd ?? meta?.retailPriceVnd ?? 349000;
            const shortTitle = tpl.name.split('—')[0].trim();
            const editionTag = tpl.name.includes('—')
              ? tpl.name.split('—')[1].trim()
              : tpl.categoryLabel;

            return (
              <article
                key={tpl.id}
                className="atelier-glass-surface group flex w-full max-w-[360px] flex-col overflow-hidden rounded-[24px] border transition duration-300 hover:-translate-y-1 hover:border-[#C9A55C] hover:bg-white/78 hover:shadow-[0_28px_64px_-24px_rgba(46,36,24,0.3)] sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
              >
                {/* Framed Translucent Glass Mat Portrait Stage */}
                <Link
                  to={`/cuoi/${tpl.slug}?mau=1`}
                  className="relative block overflow-hidden bg-gradient-to-b from-white/45 via-white/25 to-white/40 px-5 pb-4 pt-5"
                >
                  {/* Minimalist Top Metadata Bar: Edition Code + Price Pill */}
                  <div className="relative z-30 mb-3 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#1F1B18] px-2.5 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#F2D99B] shadow-xs">
                      {syncedCode}
                    </span>
                    <span className="rounded-full border border-[#DFD2BA] bg-white/92 px-3 py-0.5 text-xs font-extrabold tracking-tight text-[#241E1A] shadow-2xs">
                      {formatVndPrice(priceVnd)}
                    </span>
                  </div>

                  {/* Centered Elevated 9:13 Invitation Sheet Preview */}
                  <div className="relative mx-auto aspect-[9/13] w-[82%] overflow-hidden rounded-[16px] border border-white/90 bg-[#FBF8F3] shadow-[0_18px_36px_-14px_rgba(36,28,20,0.32)] transition duration-500 ease-out group-hover:scale-[1.02]">
                    <TemplateCoverPreview template={tpl} compact hideBadge />

                    {/* Subtle Hover Quick-Preview Pill */}
                    <div className="absolute inset-x-0 bottom-0 z-40 flex items-center justify-center bg-gradient-to-t from-[#1F1B18]/72 via-[#1F1B18]/18 to-transparent pb-3.5 pt-10 opacity-0 transition duration-300 group-hover:opacity-100">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/96 px-3.5 py-1.5 text-[11px] font-semibold text-[#1F1B18] shadow-md">
                        <Eye className="h-3.5 w-3.5 text-[#A47E35]" />
                        <span>Xem thiệp thực tế</span>
                      </span>
                    </div>
                  </div>
                </Link>

                {/* Clean Editorial Card Footer */}
                <div className="flex flex-1 flex-col justify-between px-5 pb-5 pt-4 text-center">
                  <div>
                    <p className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#A27E3B]">
                      {editionTag}
                    </p>
                    <h3
                      style={EDITORIAL_SERIF_STYLE}
                      className="mt-1 line-clamp-1 text-[22px] font-semibold leading-snug text-[#261F1A]"
                    >
                      {shortTitle}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-relaxed text-[#716457]">
                      {meta?.tagline || tpl.subtitle}
                    </p>
                  </div>

                  {/* Minimalist 2-Action Luxury Footer */}
                  <div className="mt-4 flex items-center gap-2 border-t border-[#F0E9DC] pt-4">
                    <button
                      type="button"
                      onClick={() => setBuyingTemplate(tpl)}
                      className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#1F1B18] px-3.5 py-2 text-[11.5px] font-semibold tracking-wide text-[#F3DA9C] shadow-xs transition hover:bg-[#332D28] active:scale-[0.98]"
                    >
                      <ShoppingBag className="h-3.5 w-3.5 text-[#E5C26F]" />
                      <span>Mua {formatVndShort(priceVnd)}</span>
                    </button>

                    <button
                      type="button"
                      onMouseEnter={onPrefetchStudio}
                      onFocus={onPrefetchStudio}
                      onClick={() => onUseTemplate(tpl)}
                      className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#D8C5A0] bg-[#FBF7EF] px-3.5 py-2 text-[11.5px] font-semibold text-[#4B3D2C] transition hover:border-[#B99246] hover:bg-[#F5ECD9] active:scale-[0.98]"
                    >
                      <Wand2 className="h-3.5 w-3.5 text-[#A47E35]" />
                      <span>Thử chỉnh sửa</span>
                    </button>

                    <Link
                      to={`/cuoi/${tpl.slug}?mau=1`}
                      aria-label={`Xem trực tiếp mẫu ${tpl.name}`}
                      title="Xem thiệp mẫu"
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E7DEC9] bg-white text-[#5B4D3D] transition hover:border-[#C5A059] hover:text-[#1F1B18]"
                    >
                      <Eye className="h-4 w-4 text-[#9B7A3B]" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Dedicated Retail Purchase Modal */}
      {buyingTemplate && (
        <RetailTemplatePurchaseModal
          isOpen={Boolean(buyingTemplate)}
          onClose={() => setBuyingTemplate(null)}
          templateId={buyingBespokeId || 'flatlay-pearl-couture'}
          templateName={buyingTemplate.name}
          templateCode={
            getLuxuryTemplateMeta(buyingTemplate).code ||
            buyingMeta?.code ||
            buyingTemplate.id.toUpperCase()
          }
          priceVnd={buyingTemplate.retailPriceVnd ?? buyingMeta?.retailPriceVnd ?? 349000}
          cardSlug={buyingTemplate.slug}
          highlights={buyingMeta?.highlights}
        />
      )}
    </section>
  );
};
