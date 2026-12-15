import React, { useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Check,
  Italic,
  Minus,
  PaintBucket,
  Palette,
  Pencil,
  Plus,
  RotateCcw,
  RotateCw,
  Trash2,
  Underline,
} from 'lucide-react';
import { CardFontId, SubElementOverride } from '../types/wedding';
import { CARD_FONT_OPTIONS } from '../utils/fontCatalog';
import { SelectedSubElementMeta } from './EditableSlot';

interface CanvaFormatToolbarProps {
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

export const CanvaFormatToolbar: React.FC<CanvaFormatToolbarProps> = ({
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

  return (
    <div className="z-40 w-full max-w-4xl shrink-0 border-t border-[#7C3AED]/30 bg-white px-2.5 py-2 shadow-[0_-10px_28px_rgba(124,58,237,0.12)] sm:px-3 lg:mb-2 lg:rounded-2xl lg:border lg:shadow-lg">
      {/* Row 1: Element Label + Direct Text Input + Inline Edit + Done */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#F5F3FF] px-2.5 py-1 text-[10px] font-bold text-[#6D28D9]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#7C3AED]" />
          <span className="max-w-[120px] truncate">{selectedMeta.label}</span>
        </span>

        {selectedMeta.editableText && (
          <div className="flex min-w-[160px] flex-1 items-center gap-1.5">
            <input
              type="text"
              value={currentText}
              onChange={(e) => onUpdate(slotId, { text: e.target.value })}
              placeholder="Gõ để sửa nội dung chữ ngay lập tức..."
              className="min-w-0 flex-1 rounded-xl border border-[#DDD6FE] bg-[#FAF9FF] px-2.5 py-1 text-xs font-medium text-[#1F1F1F] outline-none transition focus:border-[#7C3AED] focus:bg-white"
            />
            <button
              type="button"
              onClick={onStartInlineEdit}
              title="Gõ trực tiếp ngay trên vị trí chữ ở thiệp"
              className="hidden shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] px-2.5 py-1 text-[11px] font-semibold text-[#6D28D9] hover:bg-[#EDE9FE] sm:inline-flex"
            >
              <Pencil className="h-3 w-3" />
              <span>Sửa tại chỗ</span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="ml-auto inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#7C3AED] px-3 py-1 text-[11px] font-semibold text-white shadow-xs hover:bg-[#6D28D9]"
        >
          <Check className="h-3 w-3" />
          <span>Xong</span>
        </button>
      </div>

      {/* Row 2: Canva Contextual Formatting Controls */}
      <div className="no-scrollbar mt-2 flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {/* Font Picker (Canva style select) */}
        <select
          value={override.fontFamily || ''}
          onChange={(e) =>
            onUpdate(slotId, {
              fontFamily: (e.target.value || undefined) as CardFontId | undefined,
            })
          }
          title="Đổi phông chữ"
          className="h-8 max-w-[138px] shrink-0 cursor-pointer rounded-lg border border-[#E5E7EB] bg-white px-2 text-[11px] font-semibold text-[#1F1F1F] outline-none hover:border-[#7C3AED] focus:border-[#7C3AED]"
        >
          <option value="">Font mặc định</option>
          {CARD_FONT_OPTIONS.map((f) => (
            <option key={f.id} value={f.id}>
              {f.label}
            </option>
          ))}
        </select>

        {/* Size Stepper (Canva style pill) */}
        <div className="flex h-8 shrink-0 items-center overflow-hidden rounded-lg border border-[#E5E7EB] bg-white">
          <button
            type="button"
            onClick={() =>
              onUpdate(slotId, {
                scale: Math.max(0.45, Math.round((scale - 0.1) * 100) / 100),
              })
            }
            className="flex h-full w-7 cursor-pointer items-center justify-center text-[#1F1F1F] hover:bg-[#F5F3FF]"
            title="Thu nhỏ"
          >
            <Minus className="h-3 w-3" />
          </button>
          <span className="min-w-[38px] border-x border-[#E5E7EB] px-1.5 text-center text-[11px] font-semibold tabular-nums text-[#1F1F1F]">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={() =>
              onUpdate(slotId, {
                scale: Math.min(2.4, Math.round((scale + 0.1) * 100) / 100),
              })
            }
            className="flex h-full w-7 cursor-pointer items-center justify-center text-[#1F1F1F] hover:bg-[#F5F3FF]"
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
          className={`flex h-8 shrink-0 cursor-pointer flex-col items-center justify-center rounded-lg border px-2 text-[11px] font-bold transition ${
            openColorMenu === 'text'
              ? 'border-[#7C3AED] bg-[#F5F3FF] text-[#6D28D9]'
              : 'border-[#E5E7EB] bg-white text-[#1F1F1F] hover:border-[#7C3AED]'
          }`}
        >
          <span className="leading-none">A</span>
          <span
            className="mt-0.5 h-1 w-4 rounded-full border border-black/10"
            style={{ backgroundColor: override.color || '#1F1F1F' }}
          />
        </button>

        {/* Background Highlight Color Trigger */}
        <button
          type="button"
          onClick={() => setOpenColorMenu((m) => (m === 'bg' ? null : 'bg'))}
          title="Đổi màu nền ô chữ"
          className={`flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg border px-2 text-[11px] font-semibold transition ${
            openColorMenu === 'bg' || override.bgColor
              ? 'border-[#7C3AED] bg-[#F5F3FF] text-[#6D28D9]'
              : 'border-[#E5E7EB] bg-white text-[#1F1F1F] hover:border-[#7C3AED]'
          }`}
        >
          <PaintBucket className="h-3.5 w-3.5" />
          <span
            className="h-3 w-3 rounded-full border border-black/20"
            style={{ backgroundColor: override.bgColor || 'transparent' }}
          />
        </button>

        {/* Bold / Italic / Underline */}
        <div className="flex h-8 shrink-0 items-center overflow-hidden rounded-lg border border-[#E5E7EB] bg-white">
          <button
            type="button"
            onClick={() =>
              onUpdate(slotId, {
                fontWeight: override.fontWeight === 'bold' ? 'normal' : 'bold',
              })
            }
            title="In đậm"
            className={`flex h-full w-7 cursor-pointer items-center justify-center transition ${
              override.fontWeight === 'bold'
                ? 'bg-[#7C3AED] text-white'
                : 'text-[#1F1F1F] hover:bg-[#F5F3FF]'
            }`}
          >
            <Bold className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onUpdate(slotId, { italic: !override.italic })}
            title="In nghiêng"
            className={`flex h-full w-7 cursor-pointer items-center justify-center border-x border-[#E5E7EB] transition ${
              override.italic
                ? 'bg-[#7C3AED] text-white'
                : 'text-[#1F1F1F] hover:bg-[#F5F3FF]'
            }`}
          >
            <Italic className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onUpdate(slotId, { underline: !override.underline })}
            title="Gạch chân"
            className={`flex h-full w-7 cursor-pointer items-center justify-center transition ${
              override.underline
                ? 'bg-[#7C3AED] text-white'
                : 'text-[#1F1F1F] hover:bg-[#F5F3FF]'
            }`}
          >
            <Underline className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Text Align */}
        <button
          type="button"
          onClick={cycleAlign}
          title="Căn lề (Trái / Giữa / Phải)"
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#1F1F1F] hover:border-[#7C3AED] hover:bg-[#F5F3FF]"
        >
          {override.textAlign === 'left' ? (
            <AlignLeft className="h-3.5 w-3.5" />
          ) : override.textAlign === 'right' ? (
            <AlignRight className="h-3.5 w-3.5" />
          ) : (
            <AlignCenter className="h-3.5 w-3.5" />
          )}
        </button>

        {/* Opacity */}
        <button
          type="button"
          onClick={cycleOpacity}
          title="Độ mờ (100% / 80% / 60% / 40%)"
          className="h-8 shrink-0 cursor-pointer rounded-lg border border-[#E5E7EB] bg-white px-2 text-[10px] font-semibold tabular-nums text-[#1F1F1F] hover:border-[#7C3AED]"
        >
          Mờ {opacityPct}%
        </button>

        {/* Quick Rotate */}
        <button
          type="button"
          onClick={() =>
            onUpdate(slotId, {
              rotation: rotation >= 30 ? -30 : rotation + 10,
            })
          }
          title="Xoay nhanh +10°"
          className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[#E5E7EB] bg-white px-2 text-[11px] font-semibold text-[#1F1F1F] hover:border-[#7C3AED]"
        >
          <RotateCw className="h-3.5 w-3.5 text-[#7C3AED]" />
          <span className="tabular-nums">{rotation}°</span>
        </button>

        {/* Reset */}
        <button
          type="button"
          onClick={() => onReset(slotId)}
          title="Khôi phục nguyên bản"
          className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[#E5E7EB] bg-white px-2 text-[11px] font-semibold text-[#1F1F1F] hover:border-[#7C3AED]"
        >
          <RotateCcw className="h-3.5 w-3.5 text-[#7C3AED]" />
          <span>Gốc</span>
        </button>

        {/* Hide / Delete */}
        <button
          type="button"
          onClick={onHide}
          title="Ẩn chữ/ô này"
          className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-rose-50 px-2.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-100"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Ẩn</span>
        </button>
      </div>

      {/* Expandable Canva Color Palette Tray */}
      {openColorMenu && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#EDE9FE] bg-[#FAF9FF] px-2.5 py-2">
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
                  className={`h-5 w-5 cursor-pointer rounded-full border transition ${
                    override.color === col
                      ? 'scale-110 border-[#7C3AED] ring-2 ring-[#7C3AED]/40'
                      : 'border-black/20 hover:scale-105'
                  }`}
                  title={col}
                />
              ))}
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#DDD6FE] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#6D28D9]">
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
                  className={`flex h-5 cursor-pointer items-center justify-center rounded-full border px-2 text-[10px] font-semibold transition ${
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
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#DDD6FE] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#6D28D9]">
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
    </div>
  );
};
