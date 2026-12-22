import React, { useEffect, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpToLine,
  ChevronsDown,
  Eye,
  Layers,
  Move,
  RotateCcw,
  SlidersHorizontal,
  Type,
} from 'lucide-react';
import {
  CardAutoScrollSpeed,
  CardFontId,
  CustomDesignConfig,
  SubElementOverride,
} from '../types/wedding';
import {
  CARD_FONT_CATEGORIES,
  CARD_FONT_OPTIONS,
  CardFontCategory,
  ensureAllStudioFontsLoaded,
  ensureCardFontLoaded,
} from '../utils/fontCatalog';

export interface BespokeLayerSlotMeta {
  slotId: string;
  label: string;
  isPhoto?: boolean;
}

interface StudioFontAndScrollPanelProps {
  customDesign?: CustomDesignConfig;
  accentVariant?: 'gold' | 'olive';
  layerEditMode: boolean;
  onToggleLayerEditMode: (next: boolean) => void;
  selectedLayerId: string | null;
  onSelectLayerId: (slotId: string | null) => void;
  layerSlots: BespokeLayerSlotMeta[];
  onPatchDesign: (patch: Partial<CustomDesignConfig>) => void;
  onUpdateLayerOverride: (slotId: string, patch: Partial<SubElementOverride>) => void;
  onResetLayerOverride: (slotId: string) => void;
  onResetAllLayers: () => void;
}

const AUTO_SCROLL_OPTIONS: Array<{
  id: CardAutoScrollSpeed;
  label: string;
  hint: string;
}> = [
  { id: 'gentle', label: 'Vừa phải', hint: 'Mượt mà' },
  { id: 'slow', label: 'Chậm', hint: 'Lãng mạn' },
  { id: 'fast', label: 'Nhanh', hint: 'Năng động' },
  { id: 'off', label: 'Tắt', hint: 'Tự vuốt' },
];

export const StudioFontAndScrollPanel: React.FC<StudioFontAndScrollPanelProps> = ({
  customDesign,
  accentVariant = 'gold',
  layerEditMode,
  onToggleLayerEditMode,
  selectedLayerId,
  onSelectLayerId,
  layerSlots,
  onPatchDesign,
  onUpdateLayerOverride,
  onResetLayerOverride,
  onResetAllLayers,
}) => {
  const [fontTarget, setFontTarget] = useState<'script' | 'body'>('script');
  const [fontCategory, setFontCategory] = useState<'Tất cả' | CardFontCategory>('Tất cả');

  useEffect(() => {
    ensureAllStudioFontsLoaded();
  }, []);

  const isOlive = accentVariant === 'olive';
  const activeBg = isOlive ? 'bg-[#3D502E] text-white' : 'bg-[#24211E] text-white';
  const activeBorder = isOlive ? 'border-[#3D502E] bg-[#EEF3E8]' : 'border-[#C5A059] bg-[#FCF7ED]';
  const cardCls = isOlive
    ? 'rounded-2xl border border-[#DCE3D5] bg-white p-3.5 shadow-xs space-y-3'
    : 'rounded-2xl border border-[#E7E0D5] bg-white p-3.5 shadow-xs space-y-3';
  const headingCls = isOlive
    ? 'text-[11px] font-bold uppercase tracking-[0.14em] text-[#354629]'
    : 'text-[11px] font-bold uppercase tracking-[0.14em] text-[#8F7441]';

  const overrides = customDesign?.subElementOverrides || {};
  const selectedOverride = selectedLayerId ? overrides[selectedLayerId] || {} : null;
  const selectedMeta = layerSlots.find((s) => s.slotId === selectedLayerId) || null;
  const hiddenSlots = layerSlots.filter((s) => overrides[s.slotId]?.hidden);
  const modifiedCount = Object.keys(overrides).length;

  const currentScriptFont = customDesign?.scriptFontFamily || customDesign?.fontFamily;
  const currentBodyFont = customDesign?.bodyFontFamily;
  const activeFontId = fontTarget === 'script' ? currentScriptFont : currentBodyFont;
  const fontScale = customDesign?.fontSizeScale ?? 1;
  const autoScrollSpeed: CardAutoScrollSpeed = customDesign?.autoScrollSpeed || 'gentle';

  const filteredFonts = CARD_FONT_OPTIONS.filter(
    (f) => fontCategory === 'Tất cả' || f.category === fontCategory
  );

  const handleSelectFont = (fontId: CardFontId) => {
    ensureCardFontLoaded(fontId);
    if (fontTarget === 'script') {
      onPatchDesign({ scriptFontFamily: fontId, fontFamily: fontId });
    } else {
      onPatchDesign({ bodyFontFamily: fontId });
    }
  };

  return (
    <div className="space-y-3.5">
      {/* 1. CHẾ ĐỘ DI CHUYỂN ẢNH, HOA & CHÌM/NỔI LỚP */}
      <div className={cardCls}>
        <div className="flex items-center justify-between gap-2">
          <p className={`${headingCls} flex items-center gap-1.5`}>
            <Layers className="h-3.5 w-3.5" />
            <span>Di chuyển &amp; Chìm/Nổi Lớp</span>
          </p>
          <button
            type="button"
            onClick={() => onToggleLayerEditMode(!layerEditMode)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[10.5px] font-bold transition ${
              layerEditMode
                ? activeBg
                : 'border border-dashed border-[#B7A689] bg-[#FAF6EE] text-[#5B4D36] hover:bg-[#F2E9D7]'
            }`}
          >
            <Move className="h-3 w-3" />
            <span>{layerEditMode ? 'Đang bật kéo vị trí' : 'Bật kéo vị trí'}</span>
          </button>
        </div>

        <p className="text-[11px] leading-relaxed text-[#6E675F]">
          Bật chế độ này rồi chạm trực tiếp vào <strong>ảnh Polaroid, bông hoa, đĩa than, thẻ chữ</strong> trên thiệp để kéo đi bất cứ đâu, phóng to/nhỏ, xoay góc hoặc bấm <strong>Nổi / Chìm</strong> để đặt đè lên hay luồn xuống dưới phần tử khác.
        </p>

        {/* Quick Layer Selector Pills */}
        <div>
          <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-[#7A7268]">
            Chọn nhanh phần tử để chỉnh ({layerSlots.length} lớp)
          </label>
          <div className="flex flex-wrap gap-1.5">
            {layerSlots.map((slot) => {
              const isHidden = Boolean(overrides[slot.slotId]?.hidden);
              const isActive = selectedLayerId === slot.slotId;
              return (
                <button
                  key={slot.slotId}
                  type="button"
                  onClick={() => {
                    if (!layerEditMode) onToggleLayerEditMode(true);
                    if (isHidden) {
                      onUpdateLayerOverride(slot.slotId, { hidden: false });
                    }
                    onSelectLayerId(slot.slotId);
                  }}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[10.5px] font-semibold transition ${
                    isActive
                      ? activeBg
                      : isHidden
                        ? 'border-dashed border-rose-300 bg-rose-50 text-rose-700'
                        : 'border-[#E5DDD0] bg-[#FAF8F4] text-[#453E36] hover:border-[#C5A059]'
                  }`}
                >
                  {isHidden && <Eye className="h-2.5 w-2.5" />}
                  <span>{slot.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Fine-Grained Controls for Selected Layer */}
        {selectedMeta && selectedOverride && (
          <div className={`space-y-2.5 rounded-xl border p-3 ${activeBorder}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#24211E]">
                Đang chỉnh: {selectedMeta.label}
              </span>
              <button
                type="button"
                onClick={() => onResetLayerOverride(selectedMeta.slotId)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#6E675F] shadow-xs hover:text-[#1F1F1F]"
              >
                <RotateCcw className="h-2.5 w-2.5" />
                <span>Mặc định</span>
              </button>
            </div>

            {/* Z-Index Layer Order */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() =>
                  onUpdateLayerOverride(selectedMeta.slotId, {
                    zIndex: Math.min(85, (selectedOverride.zIndex ?? 20) + 6),
                  })
                }
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-50"
              >
                <ArrowUpToLine className="h-3.5 w-3.5" />
                <span>Nổi lên trên</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateLayerOverride(selectedMeta.slotId, {
                    zIndex: Math.max(-5, (selectedOverride.zIndex ?? 20) - 6),
                  })
                }
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-sky-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-sky-700 hover:bg-sky-50"
              >
                <ArrowDownToLine className="h-3.5 w-3.5" />
                <span>Chìm xuống dưới</span>
              </button>
            </div>

            {/* Sliders: Scale, Rotation, X, Y */}
            <div className="grid grid-cols-2 gap-2.5 text-[10.5px]">
              <div>
                <div className="mb-0.5 flex justify-between font-semibold text-[#5E574E]">
                  <span>Kích thước</span>
                  <span>{Math.round((selectedOverride.scale ?? 1) * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={1.9}
                  step={0.05}
                  value={selectedOverride.scale ?? 1}
                  onChange={(e) =>
                    onUpdateLayerOverride(selectedMeta.slotId, {
                      scale: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#C5A059]"
                />
              </div>
              <div>
                <div className="mb-0.5 flex justify-between font-semibold text-[#5E574E]">
                  <span>Xoay góc</span>
                  <span>{selectedOverride.rotation ?? 0}°</span>
                </div>
                <input
                  type="range"
                  min={-45}
                  max={45}
                  step={1}
                  value={selectedOverride.rotation ?? 0}
                  onChange={(e) =>
                    onUpdateLayerOverride(selectedMeta.slotId, {
                      rotation: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#C5A059]"
                />
              </div>
              <div>
                <div className="mb-0.5 flex justify-between font-semibold text-[#5E574E]">
                  <span>Trái / Phải</span>
                  <span>{selectedOverride.offsetX ?? 0}px</span>
                </div>
                <input
                  type="range"
                  min={-160}
                  max={160}
                  step={2}
                  value={selectedOverride.offsetX ?? 0}
                  onChange={(e) =>
                    onUpdateLayerOverride(selectedMeta.slotId, {
                      offsetX: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#C5A059]"
                />
              </div>
              <div>
                <div className="mb-0.5 flex justify-between font-semibold text-[#5E574E]">
                  <span>Lên / Xuống</span>
                  <span>{selectedOverride.offsetY ?? 0}px</span>
                </div>
                <input
                  type="range"
                  min={-220}
                  max={220}
                  step={2}
                  value={selectedOverride.offsetY ?? 0}
                  onChange={(e) =>
                    onUpdateLayerOverride(selectedMeta.slotId, {
                      offsetY: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#C5A059]"
                />
              </div>
            </div>

            {/* Smart Photo Framing Controls (when a Photo Layer is selected!) */}
            {selectedMeta.isPhoto && (
              <div className="space-y-2 border-t border-black/10 pt-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-bold text-[#3C352E]">
                    Căn khung ảnh thông minh
                  </span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateLayerOverride(selectedMeta.slotId, { imageFit: 'cover' })
                      }
                      className={`cursor-pointer rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        (selectedOverride.imageFit || 'cover') === 'cover'
                          ? activeBg
                          : 'bg-white text-[#5C544B]'
                      }`}
                    >
                      Đầy khung
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateLayerOverride(selectedMeta.slotId, {
                          imageFit: 'contain',
                          imageZoom: 1,
                        })
                      }
                      className={`cursor-pointer rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        selectedOverride.imageFit === 'contain'
                          ? activeBg
                          : 'bg-white text-[#5C544B]'
                      }`}
                    >
                      Hiện đủ ảnh
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-[10px]">
                  <div>
                    <div className="mb-0.5 flex justify-between font-medium text-[#5E574E]">
                      <span>Zoom</span>
                      <span>{Math.round((selectedOverride.imageZoom ?? 1) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={2.2}
                      step={0.05}
                      value={selectedOverride.imageZoom ?? 1}
                      onChange={(e) =>
                        onUpdateLayerOverride(selectedMeta.slotId, {
                          imageZoom: Number(e.target.value),
                        })
                      }
                      className="w-full accent-[#C5A059]"
                    />
                  </div>
                  <div>
                    <div className="mb-0.5 flex justify-between font-medium text-[#5E574E]">
                      <span>Tâm X</span>
                      <span>{selectedOverride.imagePosX ?? 50}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={2}
                      value={selectedOverride.imagePosX ?? 50}
                      onChange={(e) =>
                        onUpdateLayerOverride(selectedMeta.slotId, {
                          imagePosX: Number(e.target.value),
                        })
                      }
                      className="w-full accent-[#C5A059]"
                    />
                  </div>
                  <div>
                    <div className="mb-0.5 flex justify-between font-medium text-[#5E574E]">
                      <span>Tâm Y</span>
                      <span>{selectedOverride.imagePosY ?? 24}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={2}
                      value={selectedOverride.imagePosY ?? 24}
                      onChange={(e) =>
                        onUpdateLayerOverride(selectedMeta.slotId, {
                          imagePosY: Number(e.target.value),
                        })
                      }
                      className="w-full accent-[#C5A059]"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {(modifiedCount > 0 || hiddenSlots.length > 0) && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EFE8DC] pt-2">
            <span className="text-[10.5px] text-[#7A7268]">
              Đã tùy chỉnh {modifiedCount} lớp
              {hiddenSlots.length > 0 ? ` (${hiddenSlots.length} đang ẩn)` : ''}
            </span>
            <button
              type="button"
              onClick={onResetAllLayers}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E5DDD0] bg-[#FAF8F4] px-2.5 py-1 text-[10.5px] font-semibold text-[#5B534A] hover:bg-[#F2ECE0]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Đặt lại tất cả vị trí</span>
            </button>
          </div>
        )}
      </div>

      {/* 2. TỰ ĐỘNG CUỘN XUỐNG KHI KHÁCH MỞ THIỆP */}
      <div className={cardCls}>
        <p className={`${headingCls} flex items-center gap-1.5`}>
          <ChevronsDown className="h-3.5 w-3.5" />
          <span>Tự động cuộn xuống khi mở thiệp</span>
        </p>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {AUTO_SCROLL_OPTIONS.map((opt) => {
            const active = autoScrollSpeed === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onPatchDesign({ autoScrollSpeed: opt.id })}
                className={`cursor-pointer rounded-xl border px-2 py-2 text-center transition ${
                  active
                    ? `${activeBg} border-transparent shadow-xs`
                    : 'border-[#E6DFD3] bg-[#FAF8F4] text-[#453E36] hover:border-[#C5A059]'
                }`}
              >
                <p className="text-[11px] font-bold">{opt.label}</p>
                <p className={`text-[9.5px] ${active ? 'text-white/80' : 'text-[#847B71]'}`}>
                  {opt.hint}
                </p>
              </button>
            );
          })}
        </div>
        <p className="text-[10.5px] text-[#7A7268]">
          Sau khi khách mở phong bì, thiệp tự động lướt nhẹ xuống như phim và tự tạm dừng khi khách chạm tay hoặc cuộn trang.
        </p>
      </div>

      {/* 3. CHỌN PHÔNG CHỮ (36 PHÔNG VIỆT HÓA ĐẸP) & CỠ CHỮ */}
      <div className={cardCls}>
        <div className="flex items-center justify-between gap-2">
          <p className={`${headingCls} flex items-center gap-1.5`}>
            <Type className="h-3.5 w-3.5" />
            <span>Phông chữ ({CARD_FONT_OPTIONS.length} kiểu)</span>
          </p>
          {(currentScriptFont || currentBodyFont || fontScale !== 1) && (
            <button
              type="button"
              onClick={() =>
                onPatchDesign({
                  scriptFontFamily: undefined,
                  bodyFontFamily: undefined,
                  fontFamily: undefined,
                  fontSizeScale: 1,
                })
              }
              className="cursor-pointer text-[10px] font-semibold text-[#8A7B68] underline hover:text-[#24211E]"
            >
              Phông mặc định
            </button>
          )}
        </div>

        {/* Toggle Target: Script Names vs Body Text */}
        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#F4EFE6] p-1">
          <button
            type="button"
            onClick={() => setFontTarget('script')}
            className={`cursor-pointer rounded-lg py-1.5 text-[11px] font-bold transition ${
              fontTarget === 'script' ? activeBg : 'text-[#5C544B] hover:text-[#1F1F1F]'
            }`}
          >
            Chữ Tên &amp; Thư pháp
          </button>
          <button
            type="button"
            onClick={() => setFontTarget('body')}
            className={`cursor-pointer rounded-lg py-1.5 text-[11px] font-bold transition ${
              fontTarget === 'body' ? activeBg : 'text-[#5C544B] hover:text-[#1F1F1F]'
            }`}
          >
            Chữ Nội dung &amp; Ngày
          </button>
        </div>

        {/* Category Filter Chips */}
        <div className="flex flex-wrap gap-1">
          {CARD_FONT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFontCategory(cat)}
              className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition ${
                fontCategory === cat
                  ? activeBg
                  : 'bg-[#F5F1E9] text-[#665E54] hover:bg-[#ECE4D6]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Visual Font List */}
        <div className="grid max-h-[250px] grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
          {filteredFonts.map((font) => {
            const isActive = activeFontId === font.id;
            return (
              <button
                key={font.id}
                type="button"
                onClick={() => handleSelectFont(font.id)}
                className={`cursor-pointer rounded-xl border px-3 py-2 text-left transition ${
                  isActive
                    ? `${activeBorder} shadow-xs`
                    : 'border-[#EAE2D6] bg-[#FCFBF8] hover:border-[#C5A059]'
                }`}
              >
                <p
                  style={{ fontFamily: font.cssFamily }}
                  className="truncate text-[15px] leading-snug text-[#1F1D1A]"
                >
                  {font.sample}
                </p>
                <div className="mt-0.5 flex items-center justify-between text-[9.5px] text-[#857C72]">
                  <span className="truncate font-semibold">{font.label}</span>
                  <span>{font.category}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Global Font Size Scale */}
        <div className="border-t border-[#EFE8DC] pt-2.5">
          <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-[#574F46]">
            <span className="inline-flex items-center gap-1">
              <SlidersHorizontal className="h-3 w-3" />
              Cỡ chữ tổng thể
            </span>
            <span>{Math.round(fontScale * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.85}
            max={1.2}
            step={0.05}
            value={fontScale}
            onChange={(e) => onPatchDesign({ fontSizeScale: Number(e.target.value) })}
            className="w-full accent-[#C5A059]"
          />
        </div>
      </div>
    </div>
  );
};
