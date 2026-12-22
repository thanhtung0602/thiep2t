import React, { useMemo, useState } from 'react';
import { GalleryStyleOption } from '../types/wedding';
import {
  GALLERY_STYLE_OPTIONS,
  GalleryStyleGroup,
} from '../utils/templateGallerySignatures';

type FilterTab = 'all' | GalleryStyleGroup;

interface GalleryStylePickerProps {
  value?: GalleryStyleOption;
  onChange: (style: GalleryStyleOption) => void;
  /** Compact mode for narrower Studio sidebars */
  compact?: boolean;
  /** Optional quick action button in the header (e.g. jump preview to gallery) */
  onPreviewGallery?: () => void;
}

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'grid-modern', label: 'Mới & Lưới ảnh' },
  { id: 'editorial', label: 'Editorial' },
  { id: 'stage-3d', label: 'Sân khấu 3D' },
];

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
          <rect x="12" y="7" width="12" height="17" rx="2" fill="#FFFDF9" opacity="0.25" />
        </svg>
      );
    case 'film-reel-marquee':
      return (
        <svg viewBox="0 0 36 28" className="h-7 w-9 shrink-0" fill="none" aria-hidden="true">
          <rect x="1.5" y="4" width="33" height="20" rx="2.5" fill="#231D18" />
          <rect x="4" y="5.5" width="3" height="1.5" rx="0.5" fill="#FAF2E3" />
          <rect x="10" y="5.5" width="3" height="1.5" rx="0.5" fill="#FAF2E3" />
          <rect x="16" y="5.5" width="3" height="1.5" rx="0.5" fill="#FAF2E3" />
          <rect x="22" y="5.5" width="3" height="1.5" rx="0.5" fill="#FAF2E3" />
          <rect x="28" y="5.5" width="3" height="1.5" rx="0.5" fill="#FAF2E3" />
          <rect x="3.5" y="8.5" width="9" height="11" rx="1" fill={fillSoft} />
          <rect x="13.5" y="8.5" width="9" height="11" rx="1" fill={fillAccent} />
          <rect x="23.5" y="8.5" width="9" height="11" rx="1" fill={fillSoft} />
          <rect x="4" y="21" width="3" height="1.5" rx="0.5" fill="#FAF2E3" />
          <rect x="10" y="21" width="3" height="1.5" rx="0.5" fill="#FAF2E3" />
          <rect x="16" y="21" width="3" height="1.5" rx="0.5" fill="#FAF2E3" />
          <rect x="22" y="21" width="3" height="1.5" rx="0.5" fill="#FAF2E3" />
          <rect x="28" y="21" width="3" height="1.5" rx="0.5" fill="#FAF2E3" />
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
          <line x1="7" y1="19" x2="18" y2="19" stroke="#FFFDF9" strokeWidth="1.2" strokeLinecap="round" />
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
      // 3D Stage / Carousel Wireframe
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
  onChange,
  compact = false,
  onPreviewGallery,
}) => {
  const [activeTab, setActiveTab] = useState<FilterTab>('all');

  const currentOption = useMemo(
    () => GALLERY_STYLE_OPTIONS.find((item) => item.id === value) || GALLERY_STYLE_OPTIONS[0],
    [value]
  );

  const filteredOptions = useMemo(() => {
    if (activeTab === 'all') return GALLERY_STYLE_OPTIONS;
    return GALLERY_STYLE_OPTIONS.filter((opt) => opt.id === 'auto' || opt.group === activeTab);
  }, [activeTab]);

  const totalCount = GALLERY_STYLE_OPTIONS.length - 1; // excluding 'auto'

  return (
    <div className="rounded-2xl border border-[#C5A059]/45 bg-gradient-to-b from-[#FFFDF7] to-[#FAF4E8] p-3">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="text-[11.5px] font-bold text-[#1F1F1F]">
              Kiểu hiển thị Album Ảnh
            </p>
            <span className="rounded-full bg-[#1F1F1F] px-2 py-0.5 text-[9px] font-semibold text-[#F5DFA9]">
              {totalCount} kiểu
            </span>
          </div>
          <p className="mt-0.5 text-[10px] leading-snug text-[#6B645C]">
            Đang dùng:{' '}
            <span className="font-semibold text-[#8F6E2C]">
              {currentOption.emoji} {currentOption.label}
            </span>
          </p>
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

      {/* Category Filter Pills */}
      <div className="no-scrollbar mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {FILTER_TABS.map((tab) => {
          const isTabActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                isTabActive
                  ? 'bg-[#1F1F1F] text-[#F5DFA9] shadow-2xs'
                  : 'border border-[#E6DDD3] bg-white/85 text-[#5D534A] hover:border-[#C5A059]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Style Cards Grid */}
      <div
        className={`mt-2.5 grid max-h-[340px] gap-2 overflow-y-auto pr-0.5 ${
          compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
        }`}
      >
        {filteredOptions.map((opt) => {
          const active = value === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange(opt.id)}
              className={`group flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                active
                  ? 'border-[#C5A059] bg-white shadow-sm ring-2 ring-[#C5A059]/25'
                  : 'border-[#E6DDD3] bg-white/85 hover:-translate-y-0.5 hover:border-[#C5A059] hover:bg-white'
              }`}
            >
              <div
                className={`mt-0.5 flex shrink-0 items-center justify-center rounded-lg border p-1 ${
                  active
                    ? 'border-[#C5A059]/50 bg-[#FFF9EB]'
                    : 'border-[#EDE4D8] bg-[#FAF6F0]'
                }`}
              >
                <AlbumLayoutWireframe id={opt.id} active={active} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <p className="text-[11px] font-bold leading-snug text-[#1F1F1F]">
                    {opt.label}
                  </p>
                  <div className="flex shrink-0 items-center gap-1">
                    {opt.isNew && !active && (
                      <span className="rounded-full bg-[#8B1E24]/10 px-1.5 py-0.5 text-[8.5px] font-bold text-[#8B1E24]">
                        Mới
                      </span>
                    )}
                    {active && (
                      <span className="rounded-full bg-[#C5A059] px-1.5 py-0.5 text-[8.5px] font-bold text-white">
                        Đang chọn
                      </span>
                    )}
                  </div>
                </div>
                <p className="mt-0.5 text-[9.5px] leading-snug text-[#6B645C]">{opt.desc}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
