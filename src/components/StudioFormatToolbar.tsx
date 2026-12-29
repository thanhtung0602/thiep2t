import React, { useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Check,
  EyeOff,
  Italic,
  Minus,
  MoveHorizontal,
  PaintBucket,
  Palette,
  Pencil,
  Plus,
  RotateCcw,
  RotateCw,
  Sparkles,
  Underline,
  X,
} from 'lucide-react';
import { CardFontId, SubElementOverride } from '../types/wedding';
import { CARD_FONT_OPTIONS } from '../utils/fontCatalog';
import { SelectedSubElementMeta } from './EditableSlot';

interface StudioFormatToolbarProps {
  selectedMeta: SelectedSubElementMeta;
  override: SubElementOverride;
  onUpdate: (slotId: string, patch: Partial<SubElementOverride>) => void;
  onReset: (slotId: string) => void;
  onStartInlineEdit: () => void;
  onHide: () => void;
  onClose: () => void;
}

const TEXT_COLOR_SWATCHES = [
  '#1F1F1F',
  '#FFFFFF',
  '#8B1E24',
  '#C5A059',
  '#7C3AED',
  '#EC4899',
  '#0284C7',
  '#059669',
  '#FEF08A',
  '#22D3EE',
];

const BG_COLOR_SWATCHES = [
  '',
  '#FFFFFF',
  '#FAF8F5',
  '#1F1F1F',
  '#8B1E24',
  '#C5A059',
  '#FDF2F8',
  '#EEF2FF',
];

export const StudioFormatToolbar: React.FC<StudioFormatToolbarProps> = ({
  selectedMeta,
  override,
  onUpdate,
  onReset,
  onStartInlineEdit,
  onHide,
  onClose,
}) => {
  const [openColorMenu, setOpenColorMenu] = useState<'text' | 'bg' | null>(null);
  const slotId = selectedMeta.slotId;
  const isText = Boolean(selectedMeta.editableText);
  const scale = override.scale ?? 1;
  const rotation = override.rotation || 0;
  const currentText =
    override.text !== undefined ? override.text : selectedMeta.defaultText || '';
  const opacityPct = Math.round((override.opacity ?? 1) * 100);

  const cycleAlign = () => {
    const order: Array<'left' | 'center' | 'right'> = ['left', 'center', 'right'];
    const cur = override.textAlign || 'center';
    const next = order[(order.indexOf(cur) + 1) % order.length];
    onUpdate(slotId, { textAlign: next });
  };

  const cycleOpacity = () => {
    const steps = [1, 0.8, 0.6, 0.4];
    const cur = override.opacity ?? 1;
    const idx = steps.findIndex((s) => Math.abs(s - cur) < 0.08);
    const next = steps[(idx + 1) % steps.length];
    onUpdate(slotId, { opacity: next });
  };

  const cycleLetterSpacing = () => {
    const steps: Array<number | undefined> = [undefined, -0.02, 0.04, 0.1, 0.18, 0.26];
    const cur = override.letterSpacing;
    const idx =
      cur === undefined
        ? 0
        : steps.findIndex((s) => typeof s === 'number' && Math.abs(s - cur) < 0.015);
    const next = steps[(idx + 1) % steps.length];
    onUpdate(slotId, { letterSpacing: next });
  };

  const trackingLabel =
    override.letterSpacing === undefined
      ? 'Giãn chữ'
      : override.letterSpacing < 0
        ? 'Sát chữ'
        : `Giãn +${Math.round(override.letterSpacing * 100)}%`;

  const controlPillBtn =
    'inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xl border border-[#E7E2F3] bg-[#FAF9FC] px-2.5 text-[11px] font-semibold text-[#1F1F1F] transition-colors hover:border-[#7C3AED] hover:bg-[#F5F3FF] hover:text-[#6D28D9]';

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      className="relative w-full border-t border-[#E5E0F5] bg-white/96 px-3 py-2.5 shadow-[0_-12px_36px_-8px_rgba(30,27,46,0.18)] backdrop-blur-xl lg:w-auto lg:max-w-[min(92vw,760px)] lg:rounded-2xl lg:border lg:px-3.5 lg:py-2.5 lg:shadow-[0_18px_48px_-12px_rgba(30,27,46,0.26)]"
    >
      {/* Floating Upward Color Picker Popover (Zero Height Shift!) */}
      {isText && openColorMenu && (
        <div className="absolute bottom-full left-1/2 z-50 mb-2 flex w-[min(94vw,430px)] -translate-x-1/2 flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-[#DDD6FE] bg-white/98 px-3 py-2.5 shadow-2xl backdrop-blur-xl">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#6D28D9]">
            <Palette className="h-3 w-3" />
            {openColorMenu === 'text' ? 'Màu chữ:' : 'Màu nền:'}
          </span>

          {openColorMenu === 'text' ? (
            <>
              <button
                type="button"
                onClick={() => onUpdate(slotId, { color: undefined })}
                className="cursor-pointer rounded-full border border-[#D1D5DB] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#4B5563] hover:border-[#7C3AED]"
              >
                Mặc định
              </button>
              {TEXT_COLOR_SWATCHES.map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => onUpdate(slotId, { color: col })}
                  style={{ backgroundColor: col }}
                  className={`h-5 w-5 cursor-pointer rounded-full border transition-transform ${
                    override.color === col
                      ? 'scale-115 border-[#7C3AED] ring-2 ring-[#7C3AED]/40'
                      : 'border-black/20 hover:scale-105'
                  }`}
                  title={col}
                />
              ))}
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#DDD6FE] bg-[#F5F3FF] px-2 py-0.5 text-[10px] font-semibold text-[#6D28D9]">
                <span>Tự chọn</span>
                <input
                  type="color"
                  value={override.color || '#1F1F1F'}
                  onChange={(e) => onUpdate(slotId, { color: e.target.value })}
                  className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
                />
              </label>
            </>
          ) : (
            <>
              {BG_COLOR_SWATCHES.map((col) => (
                <button
                  key={col || 'transparent'}
                  type="button"
                  onClick={() => onUpdate(slotId, { bgColor: col || undefined })}
                  style={col ? { backgroundColor: col } : undefined}
                  className={`flex h-5 cursor-pointer items-center justify-center rounded-full border px-2 text-[10px] font-semibold transition-transform ${
                    col ? 'w-5 px-0' : 'bg-white text-[#4B5563]'
                  } ${
                    (override.bgColor || '') === col
                      ? 'border-[#7C3AED] ring-2 ring-[#7C3AED]/40'
                      : 'border-black/20'
                  }`}
                  title={col || 'Trong suốt'}
                >
                  {!col && 'Không nền'}
                </button>
              ))}
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#DDD6FE] bg-[#F5F3FF] px-2 py-0.5 text-[10px] font-semibold text-[#6D28D9]">
                <span>Tự chọn</span>
                <input
                  type="color"
                  value={override.bgColor || '#FFFFFF'}
                  onChange={(e) => onUpdate(slotId, { bgColor: e.target.value })}
                  className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
                />
              </label>
            </>
          )}
        </div>
      )}

      {/* STICKER / IMAGE MODE: Ultra-clean single-row floating pill (no text-only clutter!) */}
      {!isText ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-[#F5F3FF] px-2.5 py-1 text-[11px] font-bold text-[#5B21B6]">
              <Sparkles className="h-3 w-3 shrink-0 text-[#7C3AED]" />
              <span className="max-w-[200px] truncate">{selectedMeta.label}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#7C3AED] px-3 py-1 text-[11px] font-semibold text-white shadow-xs transition-colors hover:bg-[#6D28D9]"
            >
              <Check className="h-3 w-3" />
              <span>Xong</span>
            </button>
          </div>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {/* Size Stepper */}
            <div className="flex h-8 shrink-0 items-center overflow-hidden rounded-xl border border-[#E7E2F3] bg-[#FAF9FC]">
              <button
                type="button"
                onClick={() =>
                  onUpdate(slotId, {
                    scale: Math.max(0.45, Math.round((scale - 0.1) * 100) / 100),
                  })
                }
                className="flex h-full w-8 cursor-pointer items-center justify-center text-[#1F1F1F] hover:bg-[#EDE9FE] hover:text-[#6D28D9]"
                title="Thu nhỏ"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[44px] border-x border-[#E7E2F3] bg-white px-1.5 py-1 text-center text-[11px] font-bold tabular-nums text-[#1F1F1F]">
                {Math.round(scale * 100)}%
              </span>
              <button
                type="button"
                onClick={() =>
                  onUpdate(slotId, {
                    scale: Math.min(2.4, Math.round((scale + 0.1) * 100) / 100),
                  })
                }
                className="flex h-full w-8 cursor-pointer items-center justify-center text-[#1F1F1F] hover:bg-[#EDE9FE] hover:text-[#6D28D9]"
                title="Phóng to"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Rotate */}
            <button
              type="button"
              onClick={() =>
                onUpdate(slotId, {
                  rotation: rotation >= 30 ? -30 : rotation + 10,
                })
              }
              title="Xoay nhanh +10°"
              className={controlPillBtn}
            >
              <RotateCw className="h-3.5 w-3.5 text-[#7C3AED]" />
              <span className="tabular-nums">{rotation}°</span>
            </button>

            {/* Opacity */}
            <button
              type="button"
              onClick={cycleOpacity}
              title="Độ trong suốt"
              className={controlPillBtn}
            >
              <span className="tabular-nums">Mờ {opacityPct}%</span>
            </button>

            {/* Reset */}
            <button
              type="button"
              onClick={() => onReset(slotId)}
              title="Đặt lại vị trí & kích thước gốc"
              className={controlPillBtn}
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#7C3AED]" />
              <span>Đặt lại</span>
            </button>

            {/* Hide */}
            <button
              type="button"
              onClick={onHide}
              title="Ẩn sticker này"
              className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 text-[11px] font-semibold text-rose-600 transition-colors hover:bg-rose-100"
            >
              <EyeOff className="h-3.5 w-3.5" />
              <span>Ẩn</span>
            </button>
          </div>
        </div>
      ) : (
        /* TEXT MODE: Full Studio Typography Floating Bar */
        <div className="space-y-2">
          {/* Row 1: Element Badge + Direct Text Input + Inline Edit + Done */}
          <div className="flex items-center gap-1.5">
            <span className="hidden shrink-0 items-center gap-1 rounded-full bg-[#F5F3FF] px-2.5 py-1 text-[10px] font-bold text-[#6D28D9] sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#7C3AED]" />
              <span className="max-w-[110px] truncate">{selectedMeta.label}</span>
            </span>

            <div className="flex min-w-0 flex-1 items-center gap-1.5">
              <input
                type="text"
                value={currentText}
                onChange={(e) => onUpdate(slotId, { text: e.target.value })}
                placeholder="Gõ để sửa nội dung chữ..."
                className="min-w-0 flex-1 rounded-xl border border-[#DDD6FE] bg-[#FAF9FF] px-2.5 py-1.5 text-xs font-medium text-[#1F1F1F] outline-none transition-colors focus:border-[#7C3AED] focus:bg-white"
              />
              <button
                type="button"
                onClick={onStartInlineEdit}
                title="Gõ trực tiếp ngay trên thiệp"
                className="hidden shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] px-2.5 py-1.5 text-[11px] font-semibold text-[#6D28D9] hover:bg-[#EDE9FE] sm:inline-flex"
              >
                <Pencil className="h-3 w-3" />
                <span>Sửa tại chỗ</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#7C3AED] px-3 py-1.5 text-[11px] font-semibold text-white shadow-xs transition-colors hover:bg-[#6D28D9]"
            >
              <Check className="h-3 w-3" />
              <span>Xong</span>
            </button>
          </div>

          {/* Row 2: Studio Typography Formatting Controls */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {/* Font Picker */}
            <select
              value={override.fontFamily || ''}
              onChange={(e) =>
                onUpdate(slotId, {
                  fontFamily: (e.target.value || undefined) as CardFontId | undefined,
                })
              }
              title="Đổi phông chữ"
              className="h-8 max-w-[132px] shrink-0 cursor-pointer rounded-xl border border-[#E7E2F3] bg-[#FAF9FC] px-2 text-[11px] font-semibold text-[#1F1F1F] outline-none hover:border-[#7C3AED] focus:border-[#7C3AED]"
            >
              <option value="">Font mặc định</option>
              {CARD_FONT_OPTIONS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>

            {/* Size Stepper */}
            <div className="flex h-8 shrink-0 items-center overflow-hidden rounded-xl border border-[#E7E2F3] bg-[#FAF9FC]">
              <button
                type="button"
                onClick={() =>
                  onUpdate(slotId, {
                    scale: Math.max(0.45, Math.round((scale - 0.1) * 100) / 100),
                  })
                }
                className="flex h-full w-7 cursor-pointer items-center justify-center text-[#1F1F1F] hover:bg-[#EDE9FE]"
                title="Thu nhỏ"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="min-w-[38px] border-x border-[#E7E2F3] bg-white px-1 py-1 text-center text-[11px] font-bold tabular-nums text-[#1F1F1F]">
                {Math.round(scale * 100)}%
              </span>
              <button
                type="button"
                onClick={() =>
                  onUpdate(slotId, {
                    scale: Math.min(2.4, Math.round((scale + 0.1) * 100) / 100),
                  })
                }
                className="flex h-full w-7 cursor-pointer items-center justify-center text-[#1F1F1F] hover:bg-[#EDE9FE]"
                title="Phóng to"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>

            {/* Text Color Trigger */}
            <button
              type="button"
              onClick={() => setOpenColorMenu((m) => (m === 'text' ? null : 'text'))}
              title="Đổi màu chữ"
              className={`flex h-8 shrink-0 cursor-pointer flex-col items-center justify-center rounded-xl border px-2 text-[11px] font-bold transition-colors ${
                openColorMenu === 'text'
                  ? 'border-[#7C3AED] bg-[#F5F3FF] text-[#6D28D9]'
                  : 'border-[#E7E2F3] bg-[#FAF9FC] text-[#1F1F1F] hover:border-[#7C3AED]'
              }`}
            >
              <span className="leading-none">A</span>
              <span
                className="mt-0.5 h-1 w-4 rounded-full border border-black/15"
                style={{ backgroundColor: override.color || '#1F1F1F' }}
              />
            </button>

            {/* Background Color Trigger */}
            <button
              type="button"
              onClick={() => setOpenColorMenu((m) => (m === 'bg' ? null : 'bg'))}
              title="Đổi màu nền chữ"
              className={`flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-xl border px-2 text-[11px] font-semibold transition-colors ${
                openColorMenu === 'bg' || override.bgColor
                  ? 'border-[#7C3AED] bg-[#F5F3FF] text-[#6D28D9]'
                  : 'border-[#E7E2F3] bg-[#FAF9FC] text-[#1F1F1F] hover:border-[#7C3AED]'
              }`}
            >
              <PaintBucket className="h-3.5 w-3.5" />
              <span
                className="h-3 w-3 rounded-full border border-black/20"
                style={{ backgroundColor: override.bgColor || 'transparent' }}
              />
            </button>

            {/* Bold / Italic / Underline */}
            <div className="flex h-8 shrink-0 items-center overflow-hidden rounded-xl border border-[#E7E2F3] bg-[#FAF9FC]">
              <button
                type="button"
                onClick={() =>
                  onUpdate(slotId, {
                    fontWeight: override.fontWeight === 'bold' ? 'normal' : 'bold',
                  })
                }
                title="In đậm"
                className={`flex h-full w-7 cursor-pointer items-center justify-center transition-colors ${
                  override.fontWeight === 'bold'
                    ? 'bg-[#7C3AED] text-white'
                    : 'text-[#1F1F1F] hover:bg-[#EDE9FE]'
                }`}
              >
                <Bold className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onUpdate(slotId, { italic: !override.italic })}
                title="In nghiêng"
                className={`flex h-full w-7 cursor-pointer items-center justify-center border-x border-[#E7E2F3] transition-colors ${
                  override.italic
                    ? 'bg-[#7C3AED] text-white'
                    : 'text-[#1F1F1F] hover:bg-[#EDE9FE]'
                }`}
              >
                <Italic className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onUpdate(slotId, { underline: !override.underline })}
                title="Gạch chân"
                className={`flex h-full w-7 cursor-pointer items-center justify-center transition-colors ${
                  override.underline
                    ? 'bg-[#7C3AED] text-white'
                    : 'text-[#1F1F1F] hover:bg-[#EDE9FE]'
                }`}
              >
                <Underline className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Align */}
            <button
              type="button"
              onClick={cycleAlign}
              title="Căn lề (Trái / Giữa / Phải)"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#E7E2F3] bg-[#FAF9FC] text-[#1F1F1F] hover:border-[#7C3AED] hover:bg-[#F5F3FF]"
            >
              {override.textAlign === 'left' ? (
                <AlignLeft className="h-3.5 w-3.5" />
              ) : override.textAlign === 'right' ? (
                <AlignRight className="h-3.5 w-3.5" />
              ) : (
                <AlignCenter className="h-3.5 w-3.5" />
              )}
            </button>

            {/* 1-Line Toggle (Force Single Line / Prevent Awkward Wrapping) */}
            <button
              type="button"
              onClick={() =>
                onUpdate(slotId, {
                  singleLine: !override.singleLine,
                  widthPx: undefined,
                })
              }
              title={
                override.singleLine
                  ? 'Tắt khóa 1 dòng (cho phép tự xuống dòng)'
                  : 'Ép chữ nằm gọn trên 1 dòng (không xuống dòng)'
              }
              className={`inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xl border px-2.5 text-[11px] font-semibold transition-colors ${
                override.singleLine
                  ? 'border-emerald-500 bg-emerald-500 text-white shadow-xs hover:bg-emerald-600'
                  : 'border-[#E7E2F3] bg-[#FAF9FC] text-[#1F1F1F] hover:border-[#7C3AED] hover:bg-[#F5F3FF] hover:text-[#6D28D9]'
              }`}
            >
              <MoveHorizontal className="h-3.5 w-3.5" />
              <span>1 dòng</span>
            </button>

            {/* Custom Width Reset Pill (shown when user dragged side width handles) */}
            {!override.singleLine && typeof override.widthPx === 'number' && (
              <button
                type="button"
                onClick={() => onUpdate(slotId, { widthPx: undefined })}
                title="Đặt lại độ rộng khung chữ về tự động"
                className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] px-2 text-[11px] font-semibold text-[#6D28D9] hover:bg-[#EDE9FE]"
              >
                <span className="tabular-nums">Rộng {override.widthPx}px</span>
                <X className="h-3 w-3" />
              </button>
            )}

            {/* Letter Spacing / Tracking */}
            <button
              type="button"
              onClick={cycleLetterSpacing}
              title="Điều chỉnh khoảng cách giữa các chữ cái"
              className={`inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xl border px-2.5 text-[11px] font-semibold transition-colors ${
                override.letterSpacing !== undefined
                  ? 'border-[#7C3AED] bg-[#F5F3FF] text-[#6D28D9]'
                  : 'border-[#E7E2F3] bg-[#FAF9FC] text-[#1F1F1F] hover:border-[#7C3AED] hover:bg-[#F5F3FF] hover:text-[#6D28D9]'
              }`}
            >
              <span className="tabular-nums">{trackingLabel}</span>
            </button>

            {/* Opacity */}
            <button
              type="button"
              onClick={cycleOpacity}
              title="Độ mờ"
              className={controlPillBtn}
            >
              <span className="tabular-nums">Mờ {opacityPct}%</span>
            </button>

            {/* Rotate */}
            <button
              type="button"
              onClick={() =>
                onUpdate(slotId, {
                  rotation: rotation >= 30 ? -30 : rotation + 10,
                })
              }
              title="Xoay nhanh +10°"
              className={controlPillBtn}
            >
              <RotateCw className="h-3.5 w-3.5 text-[#7C3AED]" />
              <span className="tabular-nums">{rotation}°</span>
            </button>

            {/* Reset */}
            <button
              type="button"
              onClick={() => onReset(slotId)}
              title="Khôi phục nguyên bản"
              className={controlPillBtn}
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#7C3AED]" />
              <span>Gốc</span>
            </button>

            {/* Hide */}
            <button
              type="button"
              onClick={onHide}
              title="Ẩn dòng chữ này"
              className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 text-[11px] font-semibold text-rose-600 transition-colors hover:bg-rose-100"
            >
              <EyeOff className="h-3.5 w-3.5" />
              <span>Ẩn</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
