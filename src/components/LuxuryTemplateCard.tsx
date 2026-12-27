import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { Crown, Eye, Heart, Sparkles, Wand2, ZoomIn } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TemplateItem } from '../types/wedding';
import { LuxuryTemplateMetadata } from '../utils/luxuryGalleryMeta';
import { TemplateCoverPreview } from './TemplateCoverPreview';

interface LuxuryTemplateCardProps {
  template: TemplateItem;
  meta: LuxuryTemplateMetadata;
  index: number;
  isFavorite: boolean;
  onToggleFavorite: (template: TemplateItem) => void;
  onQuickPreview: (template: TemplateItem) => void;
  onUseTemplate: (template: TemplateItem) => void;
  onPrefetchStudio?: () => void;
}

export const LuxuryTemplateCard: React.FC<LuxuryTemplateCardProps> = React.memo(
  ({
    template,
    meta,
    index,
    isFavorite,
    onToggleFavorite,
    onQuickPreview,
    onUseTemplate,
    onPrefetchStudio,
  }) => {
    const prefersReduced = useReducedMotion();
    const cardRef = useRef<HTMLDivElement | null>(null);
    const [isHovered, setIsHovered] = useState(false);

    // Smooth desktop-only 3D tilt (max ±4 degrees)
    const rawRotateX = useMotionValue(0);
    const rawRotateY = useMotionValue(0);
    const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 22, mass: 0.5 });
    const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 22, mass: 0.5 });

    const canDesktopTilt = () => {
      if (prefersReduced || typeof window === 'undefined') return false;
      return window.innerWidth >= 1024 && window.matchMedia('(hover: hover)').matches;
    };

    const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
      if (!canDesktopTilt() || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const relX = (e.clientX - rect.left) / rect.width - 0.5;
      const relY = (e.clientY - rect.top) / rect.height - 0.5;
      // Max 4deg subtle luxury tilt
      rawRotateY.set(relX * 8);
      rawRotateX.set(-relY * 8);
    };

    const handlePointerLeave = () => {
      setIsHovered(false);
      rawRotateX.set(0);
      rawRotateY.set(0);
    };

    const staggerDelay = Math.min((index % 4) * 0.07, 0.24);

    return (
      <motion.article
        layout={!prefersReduced ? 'position' : false}
        initial={
          prefersReduced
            ? { opacity: 1 }
            : { opacity: 0, y: 30, filter: 'blur(6px)' }
        }
        whileInView={
          prefersReduced
            ? { opacity: 1 }
            : { opacity: 1, y: 0, filter: 'blur(0px)' }
        }
        exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{
          duration: 0.58,
          delay: staggerDelay,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="cv-auto-card h-full"
      >
        <motion.div
          ref={cardRef}
          onMouseEnter={() => {
            setIsHovered(true);
            onPrefetchStudio?.();
          }}
          onMouseMove={handlePointerMove}
          onMouseLeave={handlePointerLeave}
          style={
            prefersReduced
              ? undefined
              : {
                  rotateX,
                  rotateY,
                  transformPerspective: 1000,
                }
          }
          className="group relative flex h-full flex-col rounded-[16px] border border-white/80 bg-white/74 p-2.5 shadow-[0_10px_28px_-14px_rgba(73,60,48,0.16)] backdrop-blur-md transition-[transform,border-color,box-shadow,background-color] duration-300 ease-out hover:-translate-y-[5px] hover:border-[#C6A35B] hover:bg-white/92 hover:shadow-[0_22px_46px_-18px_rgba(73,60,48,0.22)] sm:p-3"
        >
          {/* THUMBNAIL STAGE (Preserves exact 9:14 invitation aspect ratio + Skeleton shimmer backdrop) */}
          <div
            onClick={() => onQuickPreview(template)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onQuickPreview(template);
              }
            }}
            aria-label={`Xem trước nhanh mẫu ${template.name} (${meta.code})`}
            className="relative cursor-pointer overflow-hidden rounded-[12px] border border-[#F0E9DD] bg-[#F7F4ED]"
          >
            {/* Subtle ivory skeleton pulse visible only while thumbnail image loads */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 animate-pulse bg-gradient-to-br from-[#F7F4ED] via-[#EDE5D8]/60 to-[#F7F4ED]"
            />

            {/* Authentic Unique Template Cover (Scale 1.04 on hover, zero distortion!) */}
            <div className="relative z-[1] transition-transform duration-500 ease-out group-hover:scale-[1.04]">
              <TemplateCoverPreview template={template} hideBadge />
            </div>

            {/* Golden Champagne Shine Sweep — triggers ONCE per hover, resets cleanly on leave */}
            {!prefersReduced && (
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-y-0 left-[-65%] z-[14] w-[52%] -skew-x-18 bg-gradient-to-r from-transparent via-[#F7E7C4]/45 to-transparent ${
                  isHovered
                    ? 'translate-x-[360%] opacity-100 transition-transform duration-700 ease-out'
                    : 'translate-x-0 opacity-0 transition-none'
                }`}
              />
            )}

            {/* Top-Left Badges: RETAIL 349K / VIP / FREE + NEW */}
            <div className="pointer-events-none absolute left-2 top-2 z-20 flex flex-wrap items-center gap-1">
              {template.retailPriceVnd && template.retailPriceVnd > 0 ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#24211E] px-2.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-[#F4D993] shadow-xs ring-1 ring-[#C6A35B]/60">
                  <Sparkles className="h-2.5 w-2.5 text-[#E5C26F]" />
                  <span>Bán lẻ {Math.round(template.retailPriceVnd / 1000)}K</span>
                </span>
              ) : template.isVip ? (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-gradient-to-r from-[#B89042] to-[#D4B063] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-white shadow-xs">
                  <Crown className="h-2.5 w-2.5" />
                  <span>VIP</span>
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full border border-[#DFC79A]/70 bg-white/94 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-[#6E5632] shadow-xs">
                  FREE
                </span>
              )}
              {template.badge === 'Mới' && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-[#493C30] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#F7E7C4] shadow-xs">
                  <Sparkles className="h-2.5 w-2.5 text-[#C6A35B]" />
                  <span>NEW</span>
                </span>
              )}
            </div>

            {/* Top-Right Favorite Heart Button w/ Spring Bounce + Tooltip */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.82 }}
              animate={isFavorite ? { scale: [1, 1.24, 1] } : { scale: 1 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(template);
              }}
              aria-label={isFavorite ? `Bỏ yêu thích ${template.name}` : `Yêu thích ${template.name}`}
              title={isFavorite ? 'Bỏ khỏi mục yêu thích' : 'Lưu vào yêu thích'}
              className={`absolute right-2 top-2 z-20 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition ${
                isFavorite
                  ? 'border-rose-200 bg-rose-50/95 text-rose-500 shadow-sm'
                  : 'border-[#EDE5D8] bg-white/90 text-[#8D7650] hover:border-[#C6A35B] hover:text-rose-500'
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 transition-all ${
                  isFavorite ? 'fill-rose-500 text-rose-500' : ''
                }`}
              />
            </motion.button>

            {/* Desktop Hover Editorial Action Overlay (Buttons fade in cleanly) */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 hidden flex-col gap-1.5 bg-gradient-to-t from-[#241C16]/76 via-[#241C16]/32 to-transparent p-2.5 pt-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:flex">
              <div className="pointer-events-auto flex items-center gap-1.5">
                <Link
                  to={`/cuoi/${template.slug}?mau=1`}
                  onClick={(e) => e.stopPropagation()}
                  title="Mở xem trực tiếp toàn bộ thiệp và hiệu ứng mở thiệp"
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-white/95 px-2.5 py-2 text-[11px] font-semibold text-[#493C30] shadow-md transition hover:bg-white"
                >
                  <Eye className="h-3.5 w-3.5 text-[#8D7650]" />
                  <span>Xem thiệp</span>
                </Link>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onQuickPreview(template);
                  }}
                  title="Xem nhanh thông tin mẫu thiệp"
                  aria-label={`Xem nhanh thông tin mẫu ${template.name}`}
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/92 text-[#493C30] shadow-md transition hover:bg-white"
                >
                  <ZoomIn className="h-3.5 w-3.5 text-[#8D7650]" />
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onUseTemplate(template);
                  }}
                  title="Mở mẫu này trong Studio thiết kế"
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-full bg-gradient-to-r from-[#C6A35B] to-[#A6823B] px-2.5 py-2 text-[11px] font-semibold text-white shadow-md transition hover:brightness-105"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  <span>Dùng mẫu</span>
                </motion.button>
              </div>
            </div>
          </div>

          {/* EDITORIAL METADATA FOOTER */}
          <div className="flex flex-1 flex-col justify-between px-0.5 pb-0.5 pt-2.5 sm:pt-3">
            <div>
              <div className="flex items-center justify-between gap-1.5 text-[10px] font-semibold tracking-wider text-[#8D7650]">
                <span className="truncate uppercase">{meta.displayCategory}</span>
                <span className="shrink-0 font-mono text-[9.5px] text-[#A28C68]">
                  {meta.code}
                </span>
              </div>

              <h3
                title={template.name}
                style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
                className="mt-1 line-clamp-2 text-[15px] font-semibold leading-snug text-[#493C30] sm:text-[17px]"
              >
                {template.name}
              </h3>
            </div>

            {/* Always-Visible Crisp Action Bar (Accessible on Mobile & Desktop) */}
            <div className="mt-2.5 grid grid-cols-2 gap-1.5 border-t border-[#F4EFE6] pt-2.5">
              <Link
                to={`/cuoi/${template.slug}?mau=1`}
                title={`Xem thiệp thực tế: ${template.name}`}
                className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-full border border-[#DFC79A] bg-[#FAF6ED] px-2 py-1.5 text-[10.5px] font-semibold text-[#493C30] transition hover:border-[#C6A35B] hover:bg-white sm:text-[11px]"
              >
                <Eye className="h-3 w-3 shrink-0 text-[#8D7650]" />
                <span>Xem thiệp</span>
              </Link>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => onUseTemplate(template)}
                className="inline-flex cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-full bg-[#493C30] px-2 py-1.5 text-[10.5px] font-semibold text-[#F7F4ED] transition hover:bg-[#C6A35B] hover:text-white sm:text-[11px]"
              >
                <Wand2 className="h-3 w-3 shrink-0" />
                <span>Sử dụng mẫu</span>
              </motion.button>
            </div>
          </div>
        </motion.div>
      </motion.article>
    );
  }
);
