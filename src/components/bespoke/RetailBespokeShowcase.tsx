import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  CheckCircle2,
  Eye,
  ShoppingBag,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { RETAIL_EXCLUSIVE_TEMPLATES } from '../../data/templateCatalog';
import { TemplateItem } from '../../types/wedding';
import {
  BESPOKE_TEMPLATE_REGISTRY,
  formatVndPrice,
  formatVndShort,
  resolveBespokeTemplateId,
} from '../../utils/bespokeTemplates';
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
 * Dedicated homepage showcase section for individual retail bespoke templates (e.g. 349.000đ).
 * Automatically renders a flagship editorial spotlight when 1 item exists and scales cleanly
 * into a multi-column exhibition grid as more retail templates are added in the future.
 */
export const RetailBespokeShowcase: React.FC<RetailBespokeShowcaseProps> = ({
  onUseTemplate,
  onPrefetchStudio,
}) => {
  const prefersReduced = useReducedMotion();
  const [buyingTemplate, setBuyingTemplate] = useState<TemplateItem | null>(null);

  if (RETAIL_EXCLUSIVE_TEMPLATES.length === 0) return null;

  const isSingleSpotlight = RETAIL_EXCLUSIVE_TEMPLATES.length === 1;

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
      className="relative z-10 border-t border-white/50 bg-transparent py-10 sm:py-14"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Compact Editorial Header */}
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D8BE84]/80 bg-[#24211E] px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#F4D993] shadow-xs">
            <Sparkles className="h-3 w-3 text-[#E5C26F]" />
            <span>Atelier Couture • Thiệp Bán Lẻ Độc Bản</span>
          </span>
          <h2
            style={EDITORIAL_SERIF_STYLE}
            className="mt-2.5 text-2xl font-semibold tracking-tight text-[#493C30] sm:text-4xl"
          >
            Bộ Sưu Tập Thiệp Thiết Kế Riêng
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#6B5B4A] sm:text-sm">
            Thiết kế độc lập với Studio chạm sửa trực tiếp riêng • Mua lẻ từng mẫu trọn đời, không cần gói VIP.
          </p>
        </motion.div>

        {/* Flagship Single-Item Spotlight OR Multi-Item Exhibition Grid */}
        {isSingleSpotlight ? (
          (() => {
            const tpl = RETAIL_EXCLUSIVE_TEMPLATES[0];
            const bespokeId = resolveBespokeTemplateId({
              templateName: tpl.name,
              slug: tpl.slug,
              customDesign: tpl.preset.customDesign,
            });
            const meta = bespokeId ? BESPOKE_TEMPLATE_REGISTRY[bespokeId] : null;
            const priceVnd = tpl.retailPriceVnd ?? meta?.retailPriceVnd ?? 349000;
            const highlights = meta?.highlights || [
              'Thiết kế độc lập hoàn toàn với bộ thiệp tiêu chuẩn',
              'Trình chỉnh sửa riêng chạm trực tiếp từng chữ & ảnh',
              'Tải nhạc nền MP3 riêng, RSVP & hộp quà VietQR trọn đời',
            ];

            return (
              <motion.article
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="mx-auto mt-10 grid max-w-5xl grid-cols-1 items-center gap-8 rounded-[28px] border border-white/85 bg-white/78 p-5 shadow-[0_26px_70px_-24px_rgba(73,60,48,0.22)] backdrop-blur-xl sm:p-8 lg:grid-cols-[340px_1fr] lg:gap-10"
              >
                {/* Left Visual Cover Stage */}
                <Link
                  to={`/cuoi/${tpl.slug}?mau=1`}
                  className="group relative mx-auto block w-full max-w-[310px] overflow-hidden rounded-[22px] border border-[#EAE2D6] bg-[#F7F5F2] shadow-[0_18px_40px_-14px_rgba(36,30,24,0.24)] transition hover:-translate-y-1"
                >
                  <div className="aspect-[9/14] w-full">
                    <TemplateCoverPreview template={tpl} hideBadge />
                  </div>
                  <div className="pointer-events-none absolute left-3 top-3 z-40 flex items-center gap-1.5">
                    <span className="rounded-full bg-[#24211E] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#F4D993] shadow">
                      {meta?.code || 'COUTURE'} • BÁN LẺ {formatVndShort(priceVnd)}
                    </span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 z-40 flex items-center justify-center bg-gradient-to-t from-[#24211E]/75 via-[#24211E]/25 to-transparent pb-4 pt-10 opacity-0 transition group-hover:opacity-100">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#24211E] shadow">
                      <Eye className="h-3.5 w-3.5 text-[#9A7432]" />
                      <span>Mở xem thực tế</span>
                    </span>
                  </div>
                </Link>

                {/* Right Editorial Details & Pricing */}
                <div className="flex flex-col">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-[#E5D5B4] bg-[#FBF6EA] px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#8E6A28]">
                      Studio Riêng • Chạm Sửa Trực Tiếp
                    </span>
                    <span className="rounded-full border border-[#E8E1D6] bg-white px-3 py-1 text-[10.5px] font-semibold text-[#6E6357]">
                      Mua lẻ không cần gói VIP
                    </span>
                  </div>

                  <h3
                    style={EDITORIAL_SERIF_STYLE}
                    className="mt-3 text-2xl font-semibold text-[#2C2420] sm:text-4xl"
                  >
                    {tpl.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#64574A]">{tpl.subtitle}</p>

                  {/* Price Block */}
                  <div className="mt-5 flex flex-wrap items-baseline gap-3 rounded-2xl border border-[#ECE2D2] bg-[#FAF7F1] px-4 py-3.5">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8D7650]">
                        Giá bán lẻ trọn gói mẫu này
                      </p>
                      <div className="mt-0.5 flex items-baseline gap-2.5">
                        <span className="text-3xl font-extrabold tracking-tight text-[#24211E]">
                          {formatVndPrice(priceVnd)}
                        </span>
                        <span className="text-xs font-medium text-[#7A7065]">
                          / 1 lần • Sở hữu link trọn đời
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Feature Checklist */}
                  <ul className="mt-4 space-y-2 text-xs text-[#4A4035] sm:text-[13px]">
                    {highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A059]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {/* 3 Action Buttons */}
                  <div className="mt-6 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setBuyingTemplate(tpl)}
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#24211E] px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#F4D993] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#3A3530]"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      <span>Mua mẫu {formatVndShort(priceVnd)}</span>
                    </button>

                    <button
                      type="button"
                      onMouseEnter={onPrefetchStudio}
                      onFocus={onPrefetchStudio}
                      onClick={() => onUseTemplate(tpl)}
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C6A35B] to-[#A6823B] px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] text-white shadow-md transition hover:-translate-y-0.5 hover:brightness-105"
                    >
                      <Wand2 className="h-3.5 w-3.5" />
                      <span>Thử chỉnh sửa ngay</span>
                    </button>

                    <Link
                      to={`/cuoi/${tpl.slug}?mau=1`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#DFD5C5] bg-white px-5 py-3 text-xs font-semibold text-[#493C30] transition hover:border-[#C6A35B]"
                    >
                      <Eye className="h-3.5 w-3.5 text-[#8D7650]" />
                      <span>Xem trực tiếp</span>
                    </Link>
                  </div>
                </div>
              </motion.article>
            );
          })()
        ) : (
          <div className="mx-auto mt-7 grid max-w-[1140px] grid-cols-1 gap-5 lg:grid-cols-2">
            {RETAIL_EXCLUSIVE_TEMPLATES.map((tpl, idx) => {
              const isLastOddCard =
                RETAIL_EXCLUSIVE_TEMPLATES.length % 2 === 1 &&
                idx === RETAIL_EXCLUSIVE_TEMPLATES.length - 1;
              const bespokeId = resolveBespokeTemplateId({
                templateName: tpl.name,
                slug: tpl.slug,
                customDesign: tpl.preset.customDesign,
              });
              const meta = bespokeId ? BESPOKE_TEMPLATE_REGISTRY[bespokeId] : null;
              const priceVnd = tpl.retailPriceVnd ?? meta?.retailPriceVnd ?? 349000;
              const highlights = meta?.highlights?.slice(0, 3) || [];

              return (
                <article
                  key={tpl.id}
                  className={`grid grid-cols-1 items-center gap-4 overflow-hidden rounded-[22px] border border-white/85 bg-white/86 p-4 shadow-[0_18px_46px_-20px_rgba(73,60,48,0.2)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-[#C6A35B] sm:grid-cols-[185px_1fr] sm:gap-5 sm:p-4 ${
                    isLastOddCard ? 'lg:col-span-2 lg:mx-auto lg:w-full lg:max-w-[560px]' : ''
                  }`}
                >
                  {/* Compact Crisp 9:14 Preview Thumbnail */}
                  <Link
                    to={`/cuoi/${tpl.slug}?mau=1`}
                    className="group relative mx-auto block w-[190px] shrink-0 overflow-hidden rounded-[16px] border border-[#EAE2D6] bg-[#F7F5F2] shadow-sm sm:w-full"
                  >
                    <div className="aspect-[9/14] w-full">
                      <TemplateCoverPreview template={tpl} compact hideBadge />
                    </div>
                    <span className="absolute left-2 top-2 z-40 rounded-full bg-[#24211E]/92 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#F4D993] shadow">
                      {meta?.code || 'COUTURE'}
                    </span>
                    <div className="absolute inset-x-0 bottom-0 z-40 flex items-center justify-center bg-gradient-to-t from-[#24211E]/75 via-[#24211E]/20 to-transparent pb-3 pt-8 opacity-0 transition group-hover:opacity-100">
                      <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[10.5px] font-semibold text-[#24211E] shadow">
                        <Eye className="h-3 w-3 text-[#9A7432]" />
                        <span>Xem mẫu</span>
                      </span>
                    </div>
                  </Link>

                  {/* Compact Right Editorial Specs & Actions */}
                  <div className="flex min-w-0 flex-col">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full border border-[#E5D5B4] bg-[#FBF6EA] px-2.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-[#8E6A28]">
                        Studio Riêng • Chạm Sửa
                      </span>
                      <span className="text-lg font-extrabold tracking-tight text-[#24211E]">
                        {formatVndPrice(priceVnd)}
                      </span>
                    </div>

                    <h3
                      style={EDITORIAL_SERIF_STYLE}
                      className="mt-2 text-xl font-semibold leading-snug text-[#2C2420]"
                    >
                      {tpl.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-[#6E6052]">
                      {tpl.subtitle}
                    </p>

                    {highlights.length > 0 && (
                      <ul className="mt-2.5 space-y-1 text-[11px] leading-snug text-[#4A4035]">
                        {highlights.map((item) => (
                          <li key={item} className="flex items-start gap-1.5">
                            <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-[#C5A059]" />
                            <span className="line-clamp-1">{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-[#F0E9DD] pt-3">
                      <button
                        type="button"
                        onClick={() => setBuyingTemplate(tpl)}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#24211E] px-3 py-2 text-[11px] font-bold text-[#F4D993] transition hover:bg-[#3A3530]"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        <span>Mua {formatVndShort(priceVnd)}</span>
                      </button>
                      <button
                        type="button"
                        onMouseEnter={onPrefetchStudio}
                        onFocus={onPrefetchStudio}
                        onClick={() => onUseTemplate(tpl)}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-full bg-gradient-to-r from-[#C6A35B] to-[#A6823B] px-3 py-2 text-[11px] font-bold text-white transition hover:brightness-105"
                      >
                        <Wand2 className="h-3 w-3" />
                        <span>Chỉnh sửa</span>
                      </button>
                      <Link
                        to={`/cuoi/${tpl.slug}?mau=1`}
                        aria-label={`Xem mẫu ${tpl.name}`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#DFD5C5] bg-white text-[#493C30] transition hover:border-[#C6A35B]"
                      >
                        <Eye className="h-3.5 w-3.5 text-[#8D7650]" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Dedicated Retail Purchase Modal */}
      {buyingTemplate && (
        <RetailTemplatePurchaseModal
          isOpen={Boolean(buyingTemplate)}
          onClose={() => setBuyingTemplate(null)}
          templateId={buyingBespokeId || 'flatlay-pearl-couture'}
          templateName={buyingTemplate.name}
          templateCode={buyingMeta?.code || buyingTemplate.id.toUpperCase()}
          priceVnd={buyingTemplate.retailPriceVnd ?? buyingMeta?.retailPriceVnd ?? 349000}
          cardSlug={buyingTemplate.slug}
          highlights={buyingMeta?.highlights}
        />
      )}
    </section>
  );
};
