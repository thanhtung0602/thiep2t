import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpDown,
  Crown,
  Heart,
  LayoutGrid,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import { FULL_TEMPLATE_CATALOG } from '../data/templateCatalog';
import { TemplateItem } from '../types/wedding';
import {
  getLuxuryTemplateMeta,
  LUXURY_CATEGORY_TABS,
  LUXURY_COLOR_OPTIONS,
  LUXURY_LAYOUT_OPTIONS,
  LUXURY_SORT_OPTIONS,
  LUXURY_STYLE_OPTIONS,
  LuxuryCardTypeFilter,
  LuxuryCategoryId,
  LuxuryColorFilter,
  LuxuryLayoutFilter,
  LuxurySortOption,
  LuxuryStyleFilter,
  LuxuryTierFilter,
  matchesLuxuryCategory,
  readFavoriteTemplateIds,
  writeFavoriteTemplateIds,
} from '../utils/luxuryGalleryMeta';
import { LuxuryQuickPreviewModal } from './LuxuryQuickPreviewModal';
import { LuxuryTemplateCard } from './LuxuryTemplateCard';

interface LuxuryWeddingShowroomProps {
  onUseTemplate: (template: TemplateItem) => void;
  onPrefetchStudio?: () => void;
  sectionId?: string;
}

export const LuxuryWeddingShowroom: React.FC<LuxuryWeddingShowroomProps> = ({
  onUseTemplate,
  onPrefetchStudio,
  sectionId = 'mau-thiep',
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<LuxuryCategoryId>('all');
  const [colorFilter, setColorFilter] = useState<LuxuryColorFilter>('all');
  const [layoutFilter, setLayoutFilter] = useState<LuxuryLayoutFilter>('all');
  const [styleFilter, setStyleFilter] = useState<LuxuryStyleFilter>('all');
  const [cardTypeFilter, setCardTypeFilter] = useState<LuxuryCardTypeFilter>('all');
  const [tierFilter, setTierFilter] = useState<LuxuryTierFilter>('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [sortBy, setSortBy] = useState<LuxurySortOption>('featured');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [mobileSingleCol, setMobileSingleCol] = useState(false);
  const [visibleCount, setVisibleCount] = useState(16);

  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => readFavoriteTemplateIds());
  const [previewTemplate, setPreviewTemplate] = useState<TemplateItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const handleToggleFavorite = useCallback(
    (tpl: TemplateItem) => {
      setFavoriteIds((prev) => {
        const exists = prev.includes(tpl.id);
        const next = exists ? prev.filter((id) => id !== tpl.id) : [...prev, tpl.id];
        writeFavoriteTemplateIds(next);
        showToast(
          exists
            ? `Đã bỏ "${tpl.name}" khỏi yêu thích`
            : `Đã lưu "${tpl.name}" vào mục yêu thích`
        );
        return next;
      });
    },
    [showToast]
  );

  const activeAdvancedCount =
    (colorFilter !== 'all' ? 1 : 0) +
    (layoutFilter !== 'all' ? 1 : 0) +
    (styleFilter !== 'all' ? 1 : 0) +
    (cardTypeFilter !== 'all' ? 1 : 0) +
    (tierFilter !== 'all' ? 1 : 0) +
    (onlyFavorites ? 1 : 0);

  const hasAnyFilter =
    searchQuery.trim().length > 0 || activeCategory !== 'all' || activeAdvancedCount > 0;

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setActiveCategory('all');
    setColorFilter('all');
    setLayoutFilter('all');
    setStyleFilter('all');
    setCardTypeFilter('all');
    setTierFilter('all');
    setOnlyFavorites(false);
    setSortBy('featured');
    showToast('Đã đặt lại toàn bộ bộ lọc mẫu thiệp');
  }, [showToast]);

  const filteredAndSortedTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matched = FULL_TEMPLATE_CATALOG.filter((tpl) => {
      const meta = getLuxuryTemplateMeta(tpl);

      if (!matchesLuxuryCategory(tpl, activeCategory)) return false;
      if (colorFilter !== 'all' && meta.colorGroup !== colorFilter) return false;
      if (layoutFilter !== 'all' && meta.layoutGroup !== layoutFilter) return false;
      if (styleFilter !== 'all' && tpl.category !== styleFilter) return false;
      if (cardTypeFilter === 'wedding' && meta.isBirthday) return false;
      if (cardTypeFilter === 'birthday' && !meta.isBirthday) return false;
      if (tierFilter === 'vip' && !tpl.isVip) return false;
      if (tierFilter === 'free' && tpl.isVip) return false;
      if (onlyFavorites && !favoriteSet.has(tpl.id)) return false;

      if (q) {
        const matchName = tpl.name.toLowerCase().includes(q);
        const matchCode = meta.code.toLowerCase().includes(q) || tpl.id.toLowerCase().includes(q);
        const matchTags = tpl.tags.some((t) => t.toLowerCase().includes(q));
        const matchCat = meta.displayCategory.toLowerCase().includes(q);
        if (!matchName && !matchCode && !matchTags && !matchCat) return false;
      }

      return true;
    });

    const sorted = [...matched];
    sorted.sort((a, b) => {
      const metaA = getLuxuryTemplateMeta(a);
      const metaB = getLuxuryTemplateMeta(b);
      if (sortBy === 'name-asc') {
        return a.name.localeCompare(b.name, 'vi');
      }
      if (sortBy === 'newest') {
        const newDiff = Number(metaB.isNew) - Number(metaA.isNew);
        if (newDiff !== 0) return newDiff;
        const badgeDiff = Number(b.badge === 'Mới') - Number(a.badge === 'Mới');
        if (badgeDiff !== 0) return badgeDiff;
        return metaA.catalogIndex - metaB.catalogIndex;
      }
      if (sortBy === 'popular') {
        const favDiff = Number(favoriteSet.has(b.id)) - Number(favoriteSet.has(a.id));
        if (favDiff !== 0) return favDiff;
        return metaB.popularityScore - metaA.popularityScore;
      }
      // featured
      const badgeA = a.badge === 'Mới' ? 2 : a.badge ? 1 : 0;
      const badgeB = b.badge === 'Mới' ? 2 : b.badge ? 1 : 0;
      if (badgeB !== badgeA) return badgeB - badgeA;
      return metaA.catalogIndex - metaB.catalogIndex;
    });

    return sorted;
  }, [
    searchQuery,
    activeCategory,
    colorFilter,
    layoutFilter,
    styleFilter,
    cardTypeFilter,
    tierFilter,
    onlyFavorites,
    favoriteSet,
    sortBy,
  ]);

  const displayedTemplates = useMemo(
    () =>
      hasAnyFilter
        ? filteredAndSortedTemplates
        : filteredAndSortedTemplates.slice(0, visibleCount),
    [hasAnyFilter, filteredAndSortedTemplates, visibleCount]
  );

  const remainingCount = Math.max(0, filteredAndSortedTemplates.length - displayedTemplates.length);
  const previewMeta = previewTemplate ? getLuxuryTemplateMeta(previewTemplate) : null;

  return (
    <section
      id={sectionId}
      className="relative z-10 border-t border-white/45 bg-transparent py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* EDITORIAL SHOWROOM SECTION HEADER */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#8D7650]">
            THE WEDDING GALLERY SHOWROOM
          </p>
          <h2
            style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
            className="mt-2.5 text-3xl font-semibold tracking-tight text-[#493C30] sm:text-5xl"
          >
            Bộ Sưu Tập {FULL_TEMPLATE_CATALOG.length} Mẫu Thiệp Độc Bản
          </h2>
          <div className="mx-auto my-3.5 h-px w-20 bg-gradient-to-r from-transparent via-[#C6A35B] to-transparent" />
          <p className="text-sm leading-relaxed text-[#7A6855]">
            Mỗi thiết kế là một tác phẩm nghệ thuật riêng biệt — chạm xem trước hoặc mở trực tiếp vào
            Studio để cá nhân hóa trong 3 phút.
          </p>
        </motion.div>

        {/* COMPACT LUXURY SEARCH, CATEGORIES & FILTER BAR (Non-blocking on mobile/narrow viewports, ultra-slim sticky on wide desktop) */}
        <div className="relative z-30 mt-6 rounded-[18px] border border-white/80 bg-[#FAF7F1]/82 px-3 py-2.5 shadow-[0_10px_28px_-18px_rgba(73,60,48,0.18)] backdrop-blur-xl sm:px-4 lg:sticky lg:top-[64px] lg:mt-8 lg:rounded-[20px] lg:px-5 lg:py-3">
          {/* Row 1: Single Compact Inline Control Row */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Search Input */}
            <div className="relative min-w-0 flex-1 lg:max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8D7650]" />
              <input
                type="search"
                aria-label="Tìm kiếm mẫu thiệp theo tên hoặc mã mẫu"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm tên mẫu hoặc mã T2T-001..."
                className="h-9 w-full rounded-full border border-[#E5DAC7] bg-white pl-9 pr-8 text-xs text-[#493C30] placeholder:text-[#9E8B73] shadow-2xs transition focus:border-[#C6A35B] focus:outline-none focus:ring-2 focus:ring-[#C6A35B]/20 sm:text-[13px]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-[#8D7650] transition hover:bg-[#F7F4ED] hover:text-[#493C30]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Compact Right Actions (All stay cleanly on ONE row!) */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {/* Advanced Filters Toggle */}
              <button
                type="button"
                onClick={() => setShowAdvancedFilters((v) => !v)}
                aria-label="Mở bộ lọc nâng cao"
                title="Bộ lọc nâng cao"
                className={`relative inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-2.5 text-xs font-semibold transition sm:px-3.5 ${
                  showAdvancedFilters || activeAdvancedCount > 0
                    ? 'border-[#C6A35B] bg-white text-[#493C30] shadow-2xs'
                    : 'border-[#E5DAC7] bg-white/85 text-[#6E5F51] hover:border-[#C6A35B] hover:bg-white'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-[#C6A35B]" />
                <span className="hidden md:inline">Bộ lọc</span>
                {activeAdvancedCount > 0 && (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C6A35B] px-1 text-[10px] font-bold text-white">
                    {activeAdvancedCount}
                  </span>
                )}
              </button>

              {/* Favorites Filter Chip */}
              <button
                type="button"
                onClick={() => setOnlyFavorites((v) => !v)}
                aria-label="Lọc mẫu đã yêu thích"
                title="Chỉ hiển thị các mẫu đã yêu thích"
                className={`inline-flex h-9 cursor-pointer items-center justify-center gap-1 rounded-full border px-2.5 text-xs font-semibold transition sm:px-3 ${
                  onlyFavorites
                    ? 'border-rose-300 bg-rose-50 text-rose-600'
                    : 'border-[#E5DAC7] bg-white/85 text-[#6E5F51] hover:border-[#C6A35B] hover:bg-white'
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 shrink-0 ${
                    onlyFavorites ? 'fill-rose-500 text-rose-500' : 'text-[#8D7650]'
                  }`}
                />
                <span className="hidden xl:inline">Yêu thích</span>
                {favoriteIds.length > 0 && (
                  <span className="font-mono text-[10.5px]">{favoriteIds.length}</span>
                )}
              </button>

              {/* Sort Select (Inline on sm+, also inside Filter drawer on narrow mobile) */}
              <div className="relative hidden h-9 items-center rounded-full border border-[#E5DAC7] bg-white px-2.5 shadow-2xs sm:inline-flex">
                <ArrowUpDown className="mr-1 h-3.5 w-3.5 shrink-0 text-[#8D7650]" />
                <select
                  aria-label="Sắp xếp danh sách mẫu thiệp"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as LuxurySortOption)}
                  className="cursor-pointer bg-transparent pr-1 text-xs font-semibold text-[#493C30] outline-none"
                >
                  {LUXURY_SORT_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Desktop Match Count Pill */}
              <span className="hidden whitespace-nowrap rounded-full bg-[#EDE5D8]/80 px-3 py-1.5 text-[11px] font-medium text-[#6E5F51] md:inline-block">
                <strong className="font-bold text-[#493C30]">
                  {filteredAndSortedTemplates.length}
                </strong>
                /{FULL_TEMPLATE_CATALOG.length} mẫu
              </span>

              {/* Mobile 1/2-Col Switch */}
              <button
                type="button"
                onClick={() => setMobileSingleCol((v) => !v)}
                aria-label={mobileSingleCol ? 'Chuyển lưới 2 cột' : 'Chuyển xem lớn 1 cột'}
                title={mobileSingleCol ? 'Lưới 2 cột' : 'Xem ảnh lớn 1 cột'}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E5DAC7] bg-white text-[#8D7650] sm:hidden"
              >
                {mobileSingleCol ? (
                  <LayoutGrid className="h-3.5 w-3.5" />
                ) : (
                  <Square className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Row 2: Ultra-Slim Editorial Categories Strip + Compact Mobile Count */}
          <div className="mt-2 flex items-center gap-2 border-t border-[#EDE5D8]/90 pt-1.5">
            <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto lg:justify-center">
              {LUXURY_CATEGORY_TABS.map((tab) => {
                const isActive = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveCategory(tab.id)}
                    className={`relative shrink-0 cursor-pointer whitespace-nowrap px-2.5 py-1.5 text-[11.5px] font-semibold transition-colors sm:px-3.5 sm:text-xs ${
                      isActive ? 'text-[#493C30]' : 'text-[#8D7650] hover:text-[#493C30]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1">
                      {tab.id === 'vip' && <Crown className="h-3 w-3 text-[#C6A35B]" />}
                      <span>{tab.label}</span>
                    </span>
                    {isActive && (
                      <motion.span
                        layoutId="luxuryCategoryUnderline"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-[#C6A35B] via-[#DFC285] to-[#C6A35B]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
            <span className="shrink-0 whitespace-nowrap rounded-full bg-[#EDE5D8]/75 px-2 py-0.5 text-[10px] font-semibold text-[#6E5F51] md:hidden">
              {filteredAndSortedTemplates.length} mẫu
            </span>
          </div>

          {/* Collapsible Advanced Filter Drawer (Sắp xếp mobile + Màu sắc, Bố cục, Phong cách, Loại thiệp, Gói sử dụng) */}
          <AnimatePresence initial={false}>
            {showAdvancedFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="mt-2.5 grid grid-cols-1 gap-3 border-t border-[#EDE5D8] pt-3 sm:grid-cols-2 lg:grid-cols-5">
                  {/* Mobile Sort Selector inside Drawer */}
                  <div className="sm:hidden">
                    <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.16em] text-[#8D7650]">
                      Sắp xếp
                    </label>
                    <select
                      aria-label="Sắp xếp danh sách mẫu thiệp"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as LuxurySortOption)}
                      className="w-full cursor-pointer rounded-xl border border-[#E5DAC7] bg-white px-3 py-2 text-xs font-medium text-[#493C30] outline-none focus:border-[#C6A35B]"
                    >
                      {LUXURY_SORT_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  {/* 1. Màu sắc */}
                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.16em] text-[#8D7650]">
                      Màu sắc
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {LUXURY_COLOR_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setColorFilter(opt.id)}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[10.5px] font-medium transition ${
                            colorFilter === opt.id
                              ? 'border-[#C6A35B] bg-white font-semibold text-[#493C30] shadow-2xs'
                              : 'border-[#E6DDD0] bg-white/60 text-[#7A6855] hover:bg-white'
                          }`}
                        >
                          <span
                            className="h-2.5 w-2.5 rounded-full border border-black/15"
                            style={{ background: opt.swatch }}
                          />
                          <span>{opt.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2. Bố cục */}
                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.16em] text-[#8D7650]">
                      Bố cục
                    </label>
                    <select
                      value={layoutFilter}
                      onChange={(e) => setLayoutFilter(e.target.value as LuxuryLayoutFilter)}
                      className="w-full cursor-pointer rounded-xl border border-[#E5DAC7] bg-white px-3 py-2 text-xs font-medium text-[#493C30] outline-none focus:border-[#C6A35B]"
                    >
                      {LUXURY_LAYOUT_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 3. Phong cách */}
                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.16em] text-[#8D7650]">
                      Phong cách
                    </label>
                    <select
                      value={styleFilter}
                      onChange={(e) => setStyleFilter(e.target.value as LuxuryStyleFilter)}
                      className="w-full cursor-pointer rounded-xl border border-[#E5DAC7] bg-white px-3 py-2 text-xs font-medium text-[#493C30] outline-none focus:border-[#C6A35B]"
                    >
                      {LUXURY_STYLE_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 4. Loại thiệp */}
                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.16em] text-[#8D7650]">
                      Loại thiệp
                    </label>
                    <div className="grid grid-cols-3 gap-1 rounded-xl border border-[#E5DAC7] bg-white p-1 text-[11px]">
                      {[
                        { id: 'all', label: 'Tất cả' },
                        { id: 'wedding', label: 'Cưới' },
                        { id: 'birthday', label: 'Sinh nhật' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setCardTypeFilter(opt.id as LuxuryCardTypeFilter)}
                          className={`cursor-pointer rounded-lg py-1 font-semibold transition ${
                            cardTypeFilter === opt.id
                              ? 'bg-[#493C30] text-[#F7F4ED]'
                              : 'text-[#8D7650] hover:text-[#493C30]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 5. Gói sử dụng + Reset */}
                  <div className="flex flex-col justify-between gap-2">
                    <div>
                      <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.16em] text-[#8D7650]">
                        Gói sử dụng
                      </label>
                      <div className="grid grid-cols-3 gap-1 rounded-xl border border-[#E5DAC7] bg-white p-1 text-[11px]">
                        {[
                          { id: 'all', label: 'Tất cả' },
                          { id: 'free', label: 'Free' },
                          { id: 'vip', label: 'VIP' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setTierFilter(opt.id as LuxuryTierFilter)}
                            className={`cursor-pointer rounded-lg py-1 font-semibold transition ${
                              tierFilter === opt.id
                                ? 'bg-[#C6A35B] text-white'
                                : 'text-[#8D7650] hover:text-[#493C30]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {hasAnyFilter && (
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-full border border-[#DFC79A] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#8D7650] transition hover:border-[#C6A35B] hover:text-[#493C30]"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Xóa toàn bộ bộ lọc</span>
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* SHOWROOM GALLERY GRID OR LUXURY EMPTY STATE */}
        {filteredAndSortedTemplates.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto mt-10 max-w-lg rounded-[24px] border border-dashed border-[#DFC79A] bg-white/65 p-10 text-center shadow-xs backdrop-blur-xl"
          >
            <Sparkles className="mx-auto h-8 w-8 text-[#C6A35B]" />
            <h3
              style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
              className="mt-3 text-2xl font-semibold text-[#493C30]"
            >
              Chưa tìm thấy mẫu thiệp phù hợp
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#8D7650]">
              Hãy thử từ khóa khác hoặc đặt lại bộ lọc để chiêm ngưỡng trọn bộ{' '}
              {FULL_TEMPLATE_CATALOG.length} thiết kế độc bản của Thiệp 2T.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#C6A35B] to-[#A6823B] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-sm transition hover:brightness-105"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Xem toàn bộ {FULL_TEMPLATE_CATALOG.length} mẫu</span>
            </button>
          </motion.div>
        ) : (
          <>
            <motion.div
              layout
              className={`mt-8 grid gap-4 sm:gap-5 ${
                mobileSingleCol
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                  : 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4'
              } lg:gap-6`}
            >
              <AnimatePresence mode="popLayout">
                {displayedTemplates.map((tpl, idx) => (
                  <LuxuryTemplateCard
                    key={tpl.id}
                    template={tpl}
                    meta={getLuxuryTemplateMeta(tpl)}
                    index={idx}
                    isFavorite={favoriteSet.has(tpl.id)}
                    onToggleFavorite={handleToggleFavorite}
                    onQuickPreview={setPreviewTemplate}
                    onUseTemplate={onUseTemplate}
                    onPrefetchStudio={onPrefetchStudio}
                  />
                ))}
              </AnimatePresence>
            </motion.div>

            {/* Load More / Show All Pagination (Keeps initial render fast & smooth!) */}
            {remainingCount > 0 && (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setVisibleCount((c) => c + 16)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#C6A35B] to-[#A6823B] px-7 py-3 text-xs font-semibold uppercase tracking-wider text-white shadow-md transition hover:-translate-y-0.5 hover:brightness-105"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Xem thêm 16 mẫu ({remainingCount} mẫu còn lại)</span>
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setVisibleCount(FULL_TEMPLATE_CATALOG.length)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DFC79A] bg-white px-5 py-3 text-xs font-semibold text-[#493C30] transition hover:border-[#C6A35B] hover:bg-[#FAF6ED]"
                >
                  <span>Hiển thị tất cả {FULL_TEMPLATE_CATALOG.length} mẫu</span>
                </motion.button>
              </div>
            )}
          </>
        )}
      </div>

      {/* QUICK PREVIEW MODAL */}
      <LuxuryQuickPreviewModal
        template={previewTemplate}
        meta={previewMeta}
        isFavorite={previewTemplate ? favoriteSet.has(previewTemplate.id) : false}
        onClose={() => setPreviewTemplate(null)}
        onToggleFavorite={handleToggleFavorite}
        onUseTemplate={onUseTemplate}
      />

      {/* LUXURY TOAST NOTIFICATION */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#DFC79A] bg-[#493C30] px-5 py-2.5 text-xs font-semibold text-[#F7F4ED] shadow-[0_14px_36px_rgba(36,27,22,0.34)]"
          >
            <span className="inline-flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[#C6A35B]" />
              <span>{toastMessage}</span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
