import React, { useMemo, useState } from 'react';
import { LayoutGrid, Shapes, Sparkles } from 'lucide-react';
import {
  GalleryPhotoShapeOption,
  GalleryStyleOption,
  GalleryTransitionOption,
} from '../types/wedding';
import {
  GALLERY_PHOTO_SHAPE_OPTIONS,
  GALLERY_STYLE_OPTIONS,
  GALLERY_TRANSITION_OPTIONS,
  GalleryStyleGroup,
} from '../utils/templateGallerySignatures';

type DesignerSectionTab = 'layout' | 'shape' | 'transition';
type LayoutFilterTab = 'all' | GalleryStyleGroup;

interface GalleryStylePickerProps {
  value?: GalleryStyleOption;
  photoShape?: GalleryPhotoShapeOption;
  transition?: GalleryTransitionOption;
  onChange: (style: GalleryStyleOption) => void;
  onChangePhotoShape?: (shape: GalleryPhotoShapeOption) => void;
  onChangeTransition?: (transition: GalleryTransitionOption) => void;
  /** Compact mode for narrower Studio sidebars */
  compact?: boolean;
  /** Optional quick action button in the header (e.g. jump preview to gallery) */
  onPreviewGallery?: () => void;
}

const LAYOUT_FILTER_TABS: { id: LayoutFilterTab; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'grid-modern', label: 'Lưới & Hiện đại' },
  { id: 'editorial', label: 'Tạp chí' },
  { id: 'stage-3d', label: 'Sân khấu 3D' },
];

/** Crisp SVG silhouette icon showing the exact artistic photo shape at a glance */
const PhotoShapeSilhouetteSvg: React.FC<{ id: GalleryPhotoShapeOption; active: boolean }> = ({
  id,
  active,
}) => {
  const stroke = active ? '#8F6E2C' : '#7B6D5D';
  const fill = active ? '#E8CFA0' : '#EFE8DD';
  const accent = active ? '#C5A059' : '#B9A791';

  switch (id) {
    case 'cathedral-arch':
      return (
        <svg viewBox="0 0 36 40" className="h-9 w-8 shrink-0" fill="none" aria-hidden="true">
          <path d="M5 18C5 10.2 10.8 4 18 4C25.2 4 31 10.2 31 18V36H5V18Z" fill={fill} stroke={stroke} strokeWidth="1.6" />
          <path d="M9 18.5C9 12.8 13 8 18 8C23 8 27 12.8 27 18.5V32H9V18.5Z" fill={accent} opacity="0.55" />
        </svg>
      );
    case 'oval-cameo':
      return (
        <svg viewBox="0 0 36 40" className="h-9 w-8 shrink-0" fill="none" aria-hidden="true">
          <ellipse cx="18" cy="20" rx="13" ry="16" fill={fill} stroke={stroke} strokeWidth="1.6" />
          <ellipse cx="18" cy="20" rx="9.5" ry="12.5" fill={accent} opacity="0.55" />
        </svg>
      );
    case 'heart-locket':
      return (
        <svg viewBox="0 0 36 36" className="h-9 w-8 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M18 32C18 32 4 22.8 4 13.5C4 8.8 7.6 5.5 11.8 5.5C14.5 5.5 16.8 7 18 9.2C19.2 7 21.5 5.5 24.2 5.5C28.4 5.5 32 8.8 32 13.5C32 22.8 18 32 18 32Z"
            fill={active ? '#F2B8C6' : '#F3DFE4'}
            stroke={active ? '#B84A69' : stroke}
            strokeWidth="1.6"
          />
        </svg>
      );
    case 'diamond-octagon':
      return (
        <svg viewBox="0 0 36 40" className="h-9 w-8 shrink-0" fill="none" aria-hidden="true">
          <polygon points="10,4 26,4 32,10 32,30 26,36 10,36 4,30 4,10" fill={fill} stroke={stroke} strokeWidth="1.6" />
          <polygon points="12,8 24,8 28,12 28,28 24,32 12,32 8,28 8,12" fill={accent} opacity="0.55" />
        </svg>
      );
    case 'petal-bloom':
      return (
        <svg viewBox="0 0 36 40" className="h-9 w-8 shrink-0" fill="none" aria-hidden="true">
          <path d="M5 18C5 8 11 4 21 4H30C31.1 4 32 4.9 32 6V22C32 32 25 36 15 36H6C4.9 36 4 35.1 4 34V18Z" fill={fill} stroke={stroke} strokeWidth="1.6" />
        </svg>
      );
    case 'scallop-stamp':
      return (
        <svg viewBox="0 0 36 40" className="h-9 w-8 shrink-0" fill="none" aria-hidden="true">
          <rect x="4" y="4" width="28" height="32" rx="2" fill={fill} stroke={stroke} strokeWidth="1.6" strokeDasharray="3 2" />
          <rect x="8.5" y="8.5" width="19" height="23" rx="1" fill={accent} opacity="0.6" />
        </svg>
      );
    case 'polaroid-print':
      return (
        <svg viewBox="0 0 36 40" className="h-9 w-8 shrink-0" fill="none" aria-hidden="true">
          <rect x="4" y="4" width="28" height="32" rx="2" fill="#FFFFFF" stroke={stroke} strokeWidth="1.5" />
          <rect x="7" y="7" width="22" height="20" rx="1" fill={accent} opacity="0.7" />
          <line x1="12" y1="31.5" x2="24" y2="31.5" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'film-cinema':
      return (
        <svg viewBox="0 0 36 40" className="h-9 w-8 shrink-0" fill="none" aria-hidden="true">
          <rect x="4" y="4" width="28" height="32" rx="3" fill="#231D18" stroke={stroke} strokeWidth="1.2" />
          <rect x="7" y="6" width="3" height="2" rx="0.5" fill="#FAF2E3" />
          <rect x="16.5" y="6" width="3" height="2" rx="0.5" fill="#FAF2E3" />
          <rect x="26" y="6" width="3" height="2" rx="0.5" fill="#FAF2E3" />
          <rect x="7" y="10" width="22" height="20" rx="1" fill={accent} />
          <rect x="7" y="32" width="3" height="2" rx="0.5" fill="#FAF2E3" />
          <rect x="16.5" y="32" width="3" height="2" rx="0.5" fill="#FAF2E3" />
          <rect x="26" y="32" width="3" height="2" rx="0.5" fill="#FAF2E3" />
        </svg>
      );
    case 'clover-quatrefoil':
      return (
        <svg viewBox="0 0 36 40" className="h-9 w-8 shrink-0" fill="none" aria-hidden="true">
          <rect x="4.5" y="4.5" width="27" height="31" rx="13" fill={fill} stroke={stroke} strokeWidth="1.6" />
          <rect x="8.5" y="8.5" width="19" height="23" rx="9" fill={accent} opacity="0.55" />
        </svg>
      );
    case 'torn-paper':
      return (
        <svg viewBox="0 0 36 40" className="h-9 w-8 shrink-0" fill="none" aria-hidden="true">
          <polygon
            points="5,6 10,4 16,6 22,4 28,6 32,5 31,18 32,33 27,36 20,34 13,36 6,34 4,22"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.5"
          />
          <rect x="8.5" y="9" width="19" height="21" fill={accent} opacity="0.55" />
        </svg>
      );
    case 'auto':
    default:
      return (
        <svg viewBox="0 0 36 40" className="h-9 w-8 shrink-0" fill="none" aria-hidden="true">
          <rect x="5" y="5" width="26" height="30" rx="5" fill={fill} stroke={stroke} strokeWidth="1.4" strokeDasharray="3 2" />
          <path d="M18 12L19.8 17.5L25 19.3L19.8 21.1L18 26.6L16.2 21.1L11 19.3L16.2 17.5L18 12Z" fill={accent} />
        </svg>
      );
  }
};

/** Minimal crisp SVG wireframe icon so users visually recognize each album architecture at a glance */
const AlbumLayoutWireframe: React.FC<{ id: GalleryStyleOption; active: boolean }> = ({
  id,
  active,
}) => {
  const stroke = active ? '#8F6E2C' : '#7A6C5D';
  const fillSoft = active ? '#F5E6C4' : '#EFE8DD';
  const fillAccent = active ? '#C5A059' : '#B9A791';

  switch (id) {
    case 'editorial-masonry-grid':
      return (
        <svg viewBox="0 0 36 28" className="h-7 w-9 shrink-0" fill="none" aria-hidden="true">
          <rect x="2" y="2" width="10" height="14" rx="2" fill={fillAccent} />
          <rect x="2" y="18" width="10" height="8" rx="2" fill={fillSoft} stroke={stroke} strokeWidth="1" />
          <rect x="13.5" y="4" width="9" height="10" rx="2" fill={fillSoft} stroke={stroke} strokeWidth="1" />
          <rect x="13.5" y="16" width="9" height="10" rx="2" fill={fillAccent} />
          <rect x="24" y="2" width="10" height="12" rx="2" fill={fillSoft} stroke={stroke} strokeWidth="1" />
          <rect x="24" y="16" width="10" height="10" rx="2" fill={fillSoft} stroke={stroke} strokeWidth="1" />
        </svg>
      );
    case 'bento-collage-luxury':
      return (
        <svg viewBox="0 0 36 28" className="h-7 w-9 shrink-0" fill="none" aria-hidden="true">
          <rect x="2" y="2" width="18" height="15" rx="2.5" fill={fillAccent} />
          <rect x="22" y="2" width="12" height="6.8" rx="2" fill={fillSoft} stroke={stroke} strokeWidth="1" />
          <rect x="22" y="10.2" width="12" height="6.8" rx="2" fill={fillSoft} stroke={stroke} strokeWidth="1" />
          <rect x="2" y="19" width="10" height="7" rx="2" fill={fillSoft} stroke={stroke} strokeWidth="1" />
          <rect x="13.5" y="19" width="9.5" height="7" rx="2" fill={fillSoft} stroke={stroke} strokeWidth="1" />
          <rect x="24.5" y="19" width="9.5" height="7" rx="2" fill={fillSoft} stroke={stroke} strokeWidth="1" />
        </svg>
      );
    case 'arch-gallery-colonade':
      return (
        <svg viewBox="0 0 36 28" className="h-7 w-9 shrink-0" fill="none" aria-hidden="true">
          <path d="M3 10C3 6.7 5.2 4.5 7.5 4.5C9.8 4.5 12 6.7 12 10V24H3V10Z" fill={fillSoft} stroke={stroke} strokeWidth="1.1" />
          <path d="M13.5 8C13.5 4.7 15.7 2.5 18 2.5C20.3 2.5 22.5 4.7 22.5 8V24H13.5V8Z" fill={fillAccent} />
          <path d="M24 10C24 6.7 26.2 4.5 28.5 4.5C30.8 4.5 33 6.7 33 10V24H24V10Z" fill={fillSoft} stroke={stroke} strokeWidth="1.1" />
        </svg>
      );
    case 'polaroid-scrapbook-wall':
      return (
        <svg viewBox="0 0 36 28" className="h-7 w-9 shrink-0" fill="none" aria-hidden="true">
          <g transform="rotate(-6 9 14)">
            <rect x="3" y="5" width="12" height="17" rx="1.5" fill="#FFFDF9" stroke={stroke} strokeWidth="1" />
            <rect x="4.5" y="6.8" width="9" height="10.5" fill={fillSoft} />
          </g>
          <g transform="rotate(5 25 14)">
            <rect x="20" y="5" width="12" height="17" rx="1.5" fill="#FFFDF9" stroke={stroke} strokeWidth="1" />
            <rect x="21.5" y="6.8" width="9" height="10.5" fill={fillAccent} />
          </g>
          <rect x="13" y="3" width="10" height="3" rx="0.8" fill="#E5C88B" />
        </svg>
      );
    case 'split-showcase-grid':
      return (
        <svg viewBox="0 0 36 28" className="h-7 w-9 shrink-0" fill="none" aria-hidden="true">
          <rect x="2" y="2" width="19" height="24" rx="2.5" fill={fillAccent} />
          <rect x="23" y="2" width="11" height="7" rx="1.8" fill={fillSoft} stroke={stroke} strokeWidth="1" />
          <rect x="23" y="10.5" width="11" height="7" rx="1.8" fill={fillSoft} stroke={stroke} strokeWidth="1" />
          <rect x="23" y="19" width="11" height="7" rx="1.8" fill={fillSoft} stroke={stroke} strokeWidth="1" />
        </svg>
      );
    case 'panoramic-ribbon-scroll':
      return (
        <svg viewBox="0 0 36 28" className="h-7 w-9 shrink-0" fill="none" aria-hidden="true">
          <rect x="1" y="5" width="9" height="17" rx="2" fill={fillSoft} stroke={stroke} strokeWidth="1" />
          <rect x="12" y="7" width="12" height="15" rx="2" fill={fillAccent} />
          <rect x="26" y="4" width="9" height="18" rx="2" fill={fillSoft} stroke={stroke} strokeWidth="1" />
          <line x1="8" y1="25" x2="28" y2="25" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" strokeDasharray="3 2" />
        </svg>
      );
    case 'vertical-story-reel':
      return (
        <svg viewBox="0 0 36 28" className="h-7 w-9 shrink-0" fill="none" aria-hidden="true">
          <rect x="10" y="2" width="4.5" height="1.4" rx="0.7" fill={fillAccent} />
          <rect x="15.8" y="2" width="4.5" height="1.4" rx="0.7" fill={stroke} opacity="0.4" />
          <rect x="21.5" y="2" width="4.5" height="1.4" rx="0.7" fill={stroke} opacity="0.4" />
          <rect x="10" y="5" width="16" height="21" rx="3.5" fill={fillAccent} />
        </svg>
      );
    case 'film-reel-marquee':
      return (
        <svg viewBox="0 0 36 28" className="h-7 w-9 shrink-0" fill="none" aria-hidden="true">
          <rect x="1.5" y="4" width="33" height="20" rx="2.5" fill="#231D18" />
          <rect x="3.5" y="8.5" width="9" height="11" rx="1" fill={fillSoft} />
          <rect x="13.5" y="8.5" width="9" height="11" rx="1" fill={fillAccent} />
          <rect x="23.5" y="8.5" width="9" height="11" rx="1" fill={fillSoft} />
        </svg>
      );
    case 'luxury-spotlight-stage':
      return (
        <svg viewBox="0 0 36 28" className="h-7 w-9 shrink-0" fill="none" aria-hidden="true">
          <rect x="8" y="2" width="20" height="17" rx="2.5" fill={fillAccent} />
          <rect x="7" y="21.5" width="4.5" height="4.5" rx="1" fill={fillAccent} />
          <rect x="13" y="21.5" width="4.5" height="4.5" rx="1" fill={fillSoft} stroke={stroke} strokeWidth="0.8" />
          <rect x="19" y="21.5" width="4.5" height="4.5" rx="1" fill={fillSoft} stroke={stroke} strokeWidth="0.8" />
          <rect x="25" y="21.5" width="4.5" height="4.5" rx="1" fill={fillSoft} stroke={stroke} strokeWidth="0.8" />
        </svg>
      );
    case 'editorial-split-duo':
      return (
        <svg viewBox="0 0 36 28" className="h-7 w-9 shrink-0" fill="none" aria-hidden="true">
          <rect x="2.5" y="2.5" width="17" height="22" rx="2.5" fill={fillAccent} />
          <rect x="21.5" y="7" width="12" height="16.5" rx="2.2" fill={fillSoft} stroke={stroke} strokeWidth="1" />
        </svg>
      );
    case 'cinema-widescreen-kenburns':
      return (
        <svg viewBox="0 0 36 28" className="h-7 w-9 shrink-0" fill="none" aria-hidden="true">
          <rect x="2" y="4.5" width="32" height="19" rx="3" fill="#1A1613" />
          <rect x="4" y="6.5" width="28" height="15" rx="1.8" fill={fillAccent} />
        </svg>
      );
    case 'auto':
      return (
        <svg viewBox="0 0 36 28" className="h-7 w-9 shrink-0" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="30" height="22" rx="4" fill={fillSoft} stroke={stroke} strokeWidth="1" strokeDasharray="2.5 2" />
          <path d="M18 7.5L19.6 12.4L24.5 14L19.6 15.6L18 20.5L16.4 15.6L11.5 14L16.4 12.4L18 7.5Z" fill={fillAccent} />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 36 28" className="h-7 w-9 shrink-0" fill="none" aria-hidden="true">
          <rect x="2" y="7" width="8.5" height="14" rx="1.8" fill={fillSoft} stroke={stroke} strokeWidth="0.9" opacity="0.85" />
          <rect x="25.5" y="7" width="8.5" height="14" rx="1.8" fill={fillSoft} stroke={stroke} strokeWidth="0.9" opacity="0.85" />
          <rect x="11" y="3.5" width="14" height="21" rx="2.5" fill={fillAccent} />
        </svg>
      );
  }
};

export const GalleryStylePicker: React.FC<GalleryStylePickerProps> = ({
  value = 'auto',
  photoShape = 'auto',
  transition = 'auto',
  onChange,
  onChangePhotoShape,
  onChangeTransition,
  compact = false,
  onPreviewGallery,
}) => {
  const [sectionTab, setSectionTab] = useState<DesignerSectionTab>('layout');
  const [layoutFilter, setLayoutFilter] = useState<LayoutFilterTab>('all');

  const currentLayout = useMemo(
    () => GALLERY_STYLE_OPTIONS.find((item) => item.id === value) || GALLERY_STYLE_OPTIONS[0],
    [value]
  );
  const currentShape = useMemo(
    () =>
      GALLERY_PHOTO_SHAPE_OPTIONS.find((item) => item.id === photoShape) ||
      GALLERY_PHOTO_SHAPE_OPTIONS[0],
    [photoShape]
  );
  const currentTransition = useMemo(
    () =>
      GALLERY_TRANSITION_OPTIONS.find((item) => item.id === transition) ||
      GALLERY_TRANSITION_OPTIONS[0],
    [transition]
  );

  const filteredLayouts = useMemo(() => {
    if (layoutFilter === 'all') return GALLERY_STYLE_OPTIONS;
    return GALLERY_STYLE_OPTIONS.filter(
      (opt) => opt.id === 'auto' || opt.group === layoutFilter
    );
  }, [layoutFilter]);

  return (
    <div className="rounded-2xl border border-[#C5A059]/45 bg-gradient-to-b from-[#FFFDF7] to-[#FAF4E8] p-3">
      {/* Header + Live Active Combo Summary */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-[11.5px] font-bold text-[#1F1F1F]">
            Thiết kế Album Ảnh Sáng Tạo
          </p>
          <div className="mt-1 flex flex-wrap gap-1 text-[9.5px] font-semibold">
            <span className="rounded-full bg-[#1F1F1F] px-2 py-0.5 text-[#F5DFA9]">
              {currentLayout.label}
            </span>
            <span className="rounded-full border border-[#D8BE84] bg-white px-2 py-0.5 text-[#7D5E24]">
              Dáng: {currentShape.label}
            </span>
            <span className="rounded-full border border-[#D8BE84] bg-white px-2 py-0.5 text-[#7D5E24]">
              Chuyển: {currentTransition.label}
            </span>
          </div>
        </div>

        {onPreviewGallery && (
          <button
            type="button"
            onClick={onPreviewGallery}
            className="shrink-0 cursor-pointer rounded-full border border-[#C5A059]/60 bg-white px-2.5 py-1 text-[10px] font-semibold text-[#8F6E2C] transition hover:bg-[#C5A059] hover:text-white"
          >
            Xem Album
          </button>
        )}
      </div>

      {/* Primary 3-Axis Creative Switcher: Bố cục • Hình dáng ảnh • Cách chuyển ảnh */}
      <div className="mt-2.5 grid grid-cols-3 gap-1 rounded-xl bg-[#EFE7D8] p-1">
        <button
          type="button"
          onClick={() => setSectionTab('layout')}
          className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg py-1.5 text-[10.5px] font-bold transition ${
            sectionTab === 'layout'
              ? 'bg-[#1F1F1F] text-[#F5DFA9] shadow-xs'
              : 'text-[#5C5349] hover:text-[#1F1F1F]'
          }`}
        >
          <LayoutGrid className="h-3 w-3" />
          <span>Bố cục</span>
        </button>
        <button
          type="button"
          onClick={() => setSectionTab('shape')}
          className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg py-1.5 text-[10.5px] font-bold transition ${
            sectionTab === 'shape'
              ? 'bg-[#1F1F1F] text-[#F5DFA9] shadow-xs'
              : 'text-[#5C5349] hover:text-[#1F1F1F]'
          }`}
        >
          <Shapes className="h-3 w-3" />
          <span>Hình dáng</span>
        </button>
        <button
          type="button"
          onClick={() => setSectionTab('transition')}
          className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg py-1.5 text-[10.5px] font-bold transition ${
            sectionTab === 'transition'
              ? 'bg-[#1F1F1F] text-[#F5DFA9] shadow-xs'
              : 'text-[#5C5349] hover:text-[#1F1F1F]'
          }`}
        >
          <Sparkles className="h-3 w-3" />
          <span>Chuyển ảnh</span>
        </button>
      </div>

      {/* TAB 1: ALBUM LAYOUT ARCHITECTURE */}
      {sectionTab === 'layout' && (
        <>
          <div className="no-scrollbar mt-2 flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {LAYOUT_FILTER_TABS.map((tab) => {
              const isTabActive = layoutFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLayoutFilter(tab.id)}
                  className={`shrink-0 cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition ${
                    isTabActive
                      ? 'bg-[#8F6E2C] text-white'
                      : 'border border-[#E6DDD3] bg-white/85 text-[#5D534A] hover:border-[#C5A059]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div
            className={`mt-2 grid max-h-[300px] gap-2 overflow-y-auto pr-0.5 ${
              compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
            }`}
          >
            {filteredLayouts.map((opt) => {
              const isSelected = value === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange(opt.id)}
                  className={`group flex cursor-pointer items-start gap-2.5 rounded-xl border p-2 text-left transition ${
                    isSelected
                      ? 'border-[#C5A059] bg-white shadow-sm ring-1 ring-[#C5A059]/35'
                      : 'border-[#EAE1D3] bg-white/75 hover:border-[#C5A059]/70 hover:bg-white'
                  }`}
                >
                  <div className="mt-0.5">
                    <AlbumLayoutWireframe id={opt.id} active={isSelected} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-[11px] font-bold text-[#1F1F1F]">
                        {opt.label}
                      </span>
                      {opt.isNew && (
                        <span className="shrink-0 rounded-full bg-[#C5A059]/18 px-1.5 py-0.2 text-[8.5px] font-bold text-[#8F6E2C]">
                          Mới
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-[9.5px] leading-snug text-[#6E655C]">
                      {opt.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* TAB 2: ARTISTIC PHOTO SHAPE SILHOUETTES (11 SHAPES) */}
      {sectionTab === 'shape' && (
        <div className="mt-2.5 grid max-h-[320px] grid-cols-2 gap-2 overflow-y-auto pr-0.5 sm:grid-cols-3">
          {GALLERY_PHOTO_SHAPE_OPTIONS.map((opt) => {
            const isSelected = photoShape === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangePhotoShape?.(opt.id)}
                className={`flex cursor-pointer flex-col items-center rounded-xl border p-2.5 text-center transition ${
                  isSelected
                    ? 'border-[#C5A059] bg-white shadow-sm ring-1 ring-[#C5A059]/40'
                    : 'border-[#EAE1D3] bg-white/80 hover:border-[#C5A059]/70 hover:bg-white'
                }`}
              >
                <PhotoShapeSilhouetteSvg id={opt.id} active={isSelected} />
                <p className="mt-1.5 text-[10.5px] font-bold leading-tight text-[#1F1F1F]">
                  {opt.label}
                </p>
                <p className="mt-0.5 text-[9px] leading-tight text-[#766C61]">
                  {opt.shortDesc}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* TAB 3: CREATIVE TRANSITION CHOREOGRAPHY (12 TRANSITIONS) */}
      {sectionTab === 'transition' && (
        <div className="mt-2.5 grid max-h-[320px] grid-cols-1 gap-1.5 overflow-y-auto pr-0.5 sm:grid-cols-2">
          {GALLERY_TRANSITION_OPTIONS.map((opt) => {
            const isSelected = transition === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeTransition?.(opt.id)}
                className={`flex cursor-pointer flex-col items-start rounded-xl border p-2.5 text-left transition ${
                  isSelected
                    ? 'border-[#C5A059] bg-white shadow-sm ring-1 ring-[#C5A059]/40'
                    : 'border-[#EAE1D3] bg-white/80 hover:border-[#C5A059]/70 hover:bg-white'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-1.5">
                  <span className="truncate text-[11px] font-bold text-[#1F1F1F]">
                    {opt.label}
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-1.5 py-0.5 text-[8.5px] font-bold ${
                      isSelected
                        ? 'bg-[#1F1F1F] text-[#F5DFA9]'
                        : 'bg-[#F2EAE0] text-[#7D6538]'
                    }`}
                  >
                    {opt.tag}
                  </span>
                </div>
                <p className="mt-0.5 text-[9.5px] leading-snug text-[#6E655C]">
                  {opt.shortDesc}
                </p>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
