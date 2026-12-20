import React, { useEffect, useState } from 'react';
import {
  AlignCenterHorizontal,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  FlipHorizontal2,
  GripVertical,
  ImagePlus,
  Layers,
  Lock,
  Maximize2,
  Minus,
  Move,
  Palette,
  Plus,
  RotateCcw,
  Sparkles,
  Sticker,
  Trash2,
  Type,
  Unlock,
} from 'lucide-react';
import {
  BlockTransform,
  CanvasElement,
  CardAnimationPreset,
  CardCanvasMode,
  CardFontId,
  CardSectionKey,
  CustomDesignConfig,
  Envelope3DStyleOption,
  GalleryStyleOption,
} from '../types/wedding';
import { CARD_ANIMATION_PRESETS } from '../utils/cardAnimations';
import { DEFAULT_SECTION_ORDER, getSectionLabel } from '../utils/cardDesignSystem';
import { CARD_CANVAS_MODE_OPTIONS } from '../utils/templateBodyBlueprints';
import { GALLERY_STYLE_OPTIONS } from '../utils/templateGallerySignatures';
import { getWeddingStickerById, StickerCategory, WEDDING_STICKER_PACK } from '../data/weddingStickers';
import {
  CARD_FONT_CATEGORIES,
  CARD_FONT_OPTIONS,
  CardFontCategory,
  ensureAllStudioFontsLoaded,
  ensureCardFontLoaded,
} from '../utils/fontCatalog';
import { DIY_DRAG_MIME } from './CanvasElementsLayer';
import { ENVELOPE_3D_STYLE_OPTIONS } from './Envelope3DStage';

interface DiyDesignerPanelProps {
  customDesign?: CustomDesignConfig;
  selectedCanvasId: string | null;
  onSelectCanvasId: (id: string | null) => void;
  selectedBlockId: string | null;
  onSelectBlockId: (id: string | null) => void;
  blockEditEnabled: boolean;
  onToggleBlockEdit: () => void;
  onChangeCustomDesign: (updater: (prev: CustomDesignConfig) => CustomDesignConfig) => void;
  onUploadImageSticker: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onEnsurePreviewVisible?: () => void;
  onReplayOpeningAnimation?: () => void;
  onPreviewEnvelope3D?: () => void;
}

const STICKER_PRESETS = ['💍', '囍', '🌸', '💖', '✨', '🥂', '🎀', '💌', '🕊️', '🎂', '🌷', '🪩'];

const QUICK_TEXT_PRESETS = [
  'Hết ế rồi mấy ní ơi! 💍',
  'Chốt đơn — Không đổi trả ✅',
  '10 điểm không có nhưng 💯',
  'Tới công chuyện luôn! 🎉',
  'Over hợp • Over yêu ✨',
  'Sít rịt: Tháng này tui cưới 🤫',
  'Không đi là giận tới kiếp sau! 😤💖',
  'Slay từ lễ đường tới bàn tiệc 🪩',
  'Save The Date',
  'Mãi Bên Nhau Nhé 💖',
];

const BG_COLOR_PRESETS = [
  { label: 'Mặc định', value: '' },
  { label: 'Kem Sữa', value: '#FAF8F5' },
  { label: 'Hồng Sakura', value: '#FFF1F6' },
  { label: 'Vàng Bơ', value: '#FFFBEB' },
  { label: 'Xanh Bạc Hà', value: '#F0FDF4' },
  { label: 'Tím Pastel', value: '#F5F3FF' },
];

const ACCENT_COLOR_PRESETS = [
  { label: 'Mặc định', value: '' },
  { label: 'Vàng Gold', value: '#C5A059' },
  { label: 'Đỏ Nhung', value: '#8B1E24' },
  { label: 'Hồng Đào', value: '#EC4899' },
  { label: 'Xanh Olive', value: '#5F6F52' },
  { label: 'Tím Neon', value: '#7C3AED' },
];

export const DiyDesignerPanel: React.FC<DiyDesignerPanelProps> = ({
  customDesign,
  selectedCanvasId,
  onSelectCanvasId,
  selectedBlockId,
  onSelectBlockId,
  blockEditEnabled,
  onToggleBlockEdit,
  onChangeCustomDesign,
  onUploadImageSticker,
  onEnsurePreviewVisible,
  onReplayOpeningAnimation,
  onPreviewEnvelope3D,
}) => {
  const [subTab, setSubTab] = useState<'canvas' | 'layout' | 'style'>('canvas');
  const [fontCategoryFilter, setFontCategoryFilter] = useState<'Tất cả' | CardFontCategory>('Tất cả');
  const [stickerCat, setStickerCat] = useState<StickerCategory>('all');

  useEffect(() => {
    if (subTab === 'style' || subTab === 'canvas') {
      ensureAllStudioFontsLoaded();
    }
  }, [subTab]);
  const [newText, setNewText] = useState('');
  const [newTextFont, setNewTextFont] = useState<CardFontId>('dancing-script');
  const [draggedSection, setDraggedSection] = useState<CardSectionKey | null>(null);

  const elements = customDesign?.canvasElements || [];
  const selectedElement = elements.find((el) => el.id === selectedCanvasId) || null;

  const getBlockTransform = (id: 'hero' | CardSectionKey): BlockTransform => {
    if (id === 'hero') {
      return customDesign?.heroTransform || { scale: 1, offsetX: 0, offsetY: 0 };
    }
    return customDesign?.sectionTransforms?.[id] || { scale: 1, offsetX: 0, offsetY: 0 };
  };

  const updateBlockTransform = (id: 'hero' | CardSectionKey, next: BlockTransform) => {
    onChangeCustomDesign((prev) => {
      if (id === 'hero') {
        return { ...prev, heroTransform: next };
      }
      return {
        ...prev,
        sectionTransforms: {
          ...(prev.sectionTransforms || {}),
          [id]: next,
        },
      };
    });
  };

  const resetBlockTransform = (id: 'hero' | CardSectionKey) => {
    onChangeCustomDesign((prev) => {
      if (id === 'hero') {
        return { ...prev, heroTransform: undefined };
      }
      const nextMap = { ...(prev.sectionTransforms || {}) };
      delete nextMap[id];
      return { ...prev, sectionTransforms: nextMap };
    });
  };

  const isBirthday = customDesign?.cardType === 'birthday';
  const activeBlockId =
    selectedBlockId === 'hero' ||
    (selectedBlockId && DEFAULT_SECTION_ORDER.includes(selectedBlockId as CardSectionKey))
      ? (selectedBlockId as 'hero' | CardSectionKey)
      : null;
  const activeBlockTransform = activeBlockId ? getBlockTransform(activeBlockId) : null;
  const activeBlockTitle =
    activeBlockId === 'hero'
      ? 'Ô Bìa Thiệp Chính'
      : activeBlockId
        ? getSectionLabel(activeBlockId, isBirthday).title
        : '';

  const currentOrder: CardSectionKey[] = (() => {
    const customOrder = customDesign?.sectionOrder || [];
    return [
      ...customOrder.filter((k) => DEFAULT_SECTION_ORDER.includes(k)),
      ...DEFAULT_SECTION_ORDER.filter((k) => !customOrder.includes(k)),
    ];
  })();
  const hiddenSet = new Set(customDesign?.hiddenSections || []);

  const addCanvasElement = (payload: Omit<CanvasElement, 'id' | 'x' | 'y'>) => {
    onEnsurePreviewVisible?.();
    const id = `diy-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const nextEl: CanvasElement = {
      ...payload,
      scope: 'card',
      id,
      x: 50 + (Math.random() * 14 - 7),
      y: 12 + (Math.random() * 6 - 3),
    };
    onChangeCustomDesign((prev) => ({
      ...prev,
      canvasElements: [...(prev.canvasElements || []), nextEl],
    }));
    onSelectCanvasId(id);
  };

  const handlePaletteDragStart = (
    e: React.DragEvent,
    payload: Omit<CanvasElement, 'id' | 'x' | 'y'>
  ) => {
    onEnsurePreviewVisible?.();
    e.dataTransfer.setData(DIY_DRAG_MIME, JSON.stringify(payload));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const updateSelectedElement = (patch: Partial<CanvasElement>) => {
    if (!selectedElement) return;
    onChangeCustomDesign((prev) => ({
      ...prev,
      canvasElements: (prev.canvasElements || []).map((el) =>
        el.id === selectedElement.id ? { ...el, ...patch } : el
      ),
    }));
  };

  const deleteElementById = (id: string) => {
    onChangeCustomDesign((prev) => ({
      ...prev,
      canvasElements: (prev.canvasElements || []).filter((el) => el.id !== id),
    }));
    if (selectedCanvasId === id) {
      onSelectCanvasId(null);
    }
  };

  const duplicateSelectedElement = () => {
    if (!selectedElement) return;
    const id = `diy-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const cloned: CanvasElement = {
      ...selectedElement,
      id,
      x: Math.min(92, Math.round((selectedElement.x + 5) * 10) / 10),
      y: Math.min(92, Math.round((selectedElement.y + 5) * 10) / 10),
      locked: false,
    };
    onChangeCustomDesign((prev) => ({
      ...prev,
      canvasElements: [...(prev.canvasElements || []), cloned],
    }));
    onSelectCanvasId(id);
  };

  const moveSelectedElementLayer = (delta: -1 | 1) => {
    if (!selectedElement) return;
    onChangeCustomDesign((prev) => {
      const list = [...(prev.canvasElements || [])];
      const idx = list.findIndex((el) => el.id === selectedElement.id);
      const nextIdx = idx + delta;
      if (idx === -1 || nextIdx < 0 || nextIdx >= list.length) return prev;
      const [moved] = list.splice(idx, 1);
      list.splice(nextIdx, 0, moved);
      return { ...prev, canvasElements: list };
    });
  };

  const moveSectionOrder = (index: number, delta: -1 | 1) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= currentOrder.length) return;
    const next = [...currentOrder];
    const [removed] = next.splice(index, 1);
    next.splice(targetIdx, 0, removed);
    onChangeCustomDesign((prev) => ({ ...prev, sectionOrder: next }));
  };

  const handleSectionDrop = (targetKey: CardSectionKey) => {
    if (!draggedSection || draggedSection === targetKey) return;
    const fromIdx = currentOrder.indexOf(draggedSection);
    const toIdx = currentOrder.indexOf(targetKey);
    if (fromIdx === -1 || toIdx === -1) return;
    const next = [...currentOrder];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    onChangeCustomDesign((prev) => ({ ...prev, sectionOrder: next }));
    setDraggedSection(null);
  };

  const toggleSectionVisibility = (key: CardSectionKey) => {
    onChangeCustomDesign((prev) => {
      const prevHidden = new Set(prev.hiddenSections || []);
      if (prevHidden.has(key)) {
        prevHidden.delete(key);
      } else {
        prevHidden.add(key);
      }
      return { ...prev, hiddenSections: Array.from(prevHidden) };
    });
  };

  return (
    <div className="space-y-3.5">
      {/* Direct Built-in Block Drag & Resize Mode Toggle */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#C5A059]/45 bg-[#FFF9EC] px-3 py-2">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-[#7A5D24]">
            <Move className="h-3.5 w-3.5 shrink-0 text-[#C5A059]" />
            <span>Kéo thả &amp; Phóng to / Thu nhỏ các ô có sẵn</span>
          </p>
          <p className="text-[10px] text-[#8F6E2C]">
            Trên điện thoại: qua tab <strong>Xem trước</strong> rồi <strong>nhấn giữ một lát</strong> vào bất kỳ ô/sticker nào để kéo ngay!
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onEnsurePreviewVisible?.();
            onToggleBlockEdit();
          }}
          className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition ${
            blockEditEnabled ? 'bg-[#C5A059]' : 'bg-[#D1C9C0]'
          }`}
          aria-label="Bật chế độ kéo thả ô có sẵn"
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
              blockEditEnabled ? 'left-5.5' : 'left-0.5'
            }`}
          />
        </button>
      </div>

      {/* Selected Built-in Block Inspector */}
      {activeBlockId && activeBlockTransform && (
        <div className="space-y-2 rounded-2xl border border-[#C5A059]/55 bg-[#FAF8F5] p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1F1F1F]">
              <Maximize2 className="h-3.5 w-3.5 text-[#C5A059]" />
              <span>Đang chỉnh: {activeBlockTitle}</span>
            </span>
            <button
              type="button"
              onClick={() => resetBlockTransform(activeBlockId)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E6DDD3] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#6B645C] hover:text-[#1F1F1F]"
            >
              <RotateCcw className="h-2.5 w-2.5" /> Đặt lại ô
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-2">
            <div>
              <div className="flex justify-between text-[10px] text-[#6B645C]">
                <span>Tỉ lệ</span>
                <span className="font-semibold text-[#1F1F1F]">
                  {Math.round(activeBlockTransform.scale * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0.65"
                max="1.35"
                step="0.05"
                value={activeBlockTransform.scale}
                onChange={(e) =>
                  updateBlockTransform(activeBlockId, {
                    ...activeBlockTransform,
                    scale: Number(e.target.value),
                  })
                }
                className="w-full accent-[#C5A059]"
              />
            </div>
            <div>
              <div className="flex justify-between text-[10px] text-[#6B645C]">
                <span>Ngang X</span>
                <span>{activeBlockTransform.offsetX}px</span>
              </div>
              <input
                type="range"
                min="-120"
                max="120"
                step="4"
                value={activeBlockTransform.offsetX}
                onChange={(e) =>
                  updateBlockTransform(activeBlockId, {
                    ...activeBlockTransform,
                    offsetX: Number(e.target.value),
                  })
                }
                className="w-full accent-[#C5A059]"
              />
            </div>
            <div>
              <div className="flex justify-between text-[10px] text-[#6B645C]">
                <span>Dọc Y</span>
                <span>{activeBlockTransform.offsetY}px</span>
              </div>
              <input
                type="range"
                min="-120"
                max="120"
                step="4"
                value={activeBlockTransform.offsetY}
                onChange={(e) =>
                  updateBlockTransform(activeBlockId, {
                    ...activeBlockTransform,
                    offsetY: Number(e.target.value),
                  })
                }
                className="w-full accent-[#C5A059]"
              />
            </div>
          </div>
        </div>
      )}

      {/* DIY Mode Sub-Navigation */}
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#FAF8F5] p-1">
        <button
          type="button"
          onClick={() => setSubTab('canvas')}
          className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-semibold transition ${
            subTab === 'canvas'
              ? 'bg-[#1F1F1F] text-white shadow-sm'
              : 'text-[#6B645C] hover:text-[#1F1F1F]'
          }`}
        >
          <Sticker className="h-3 w-3 text-[#C5A059]" />
          <span>Kéo thả bìa</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('layout')}
          className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-semibold transition ${
            subTab === 'layout'
              ? 'bg-[#1F1F1F] text-white shadow-sm'
              : 'text-[#6B645C] hover:text-[#1F1F1F]'
          }`}
        >
          <Layers className="h-3 w-3 text-[#C5A059]" />
          <span>Xếp khối</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('style')}
          className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-semibold transition ${
            subTab === 'style'
              ? 'bg-[#1F1F1F] text-white shadow-sm'
              : 'text-[#6B645C] hover:text-[#1F1F1F]'
          }`}
        >
          <Palette className="h-3 w-3 text-[#C5A059]" />
          <span>Font &amp; Màu</span>
        </button>
      </div>

      {/* TAB 1: FREEFORM DRAG & DROP CANVAS */}
      {subTab === 'canvas' && (
        <div className="space-y-3.5">
          <div className="rounded-xl border border-[#C5A059]/35 bg-[#FFF9EC] px-3 py-2 text-[11px] leading-relaxed text-[#7A5D24]">
            <strong>Mẹo nhanh:</strong> Chạm vào chữ/sticker bên dưới để thêm lên thiệp. Trên điện thoại, mở tab <strong>Xem trước</strong> và <strong>nhấn giữ một lát</strong> vào phần tử để kéo vị trí dễ dàng!
          </div>

          {/* Add Custom Text */}
          <div>
            <label className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-[#1F1F1F]">
              <span className="inline-flex items-center gap-1.5">
                <Type className="h-3.5 w-3.5 text-[#C5A059]" />
                <span>Thêm chữ kéo thả tự do</span>
              </span>
              <select
                value={newTextFont}
                onChange={(e) => setNewTextFont(e.target.value as CardFontId)}
                className="rounded-lg border border-[#E6DDD3] bg-white px-2 py-0.5 text-[10px] font-medium text-[#1F1F1F]"
                title="Chọn phông chữ cho chữ mới"
              >
                {CARD_FONT_OPTIONS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    const trimmed = newText.trim();
                    if (!trimmed) return;
                    addCanvasElement({
                      kind: 'text',
                      content: trimmed,
                      scale: 1,
                      rotation: 0,
                      color: '#1F1F1F',
                      bgColor: '#FFFFFF',
                      fontFamily: newTextFont,
                      fontWeight: 'bold',
                    });
                    setNewText('');
                  }
                }}
                placeholder="Nhập chữ (vd: Forever Love 💍)..."
                className="min-w-0 flex-1 rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] px-3 py-2 text-xs text-[#1F1F1F] outline-none focus:border-[#C5A059] focus:bg-white"
              />
              <button
                type="button"
                onClick={() => {
                  const trimmed = newText.trim();
                  if (!trimmed) return;
                  addCanvasElement({
                    kind: 'text',
                    content: trimmed,
                    scale: 1,
                    rotation: 0,
                    color: '#1F1F1F',
                    bgColor: '#FFFFFF',
                    fontFamily: newTextFont,
                    fontWeight: 'bold',
                  });
                  setNewText('');
                }}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-[#1F1F1F] px-3 py-2 text-[11px] font-semibold text-white hover:bg-[#333333]"
              >
                <Plus className="h-3.5 w-3.5" /> Thêm
              </button>
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_TEXT_PRESETS.map((txt) => {
                const payload: Omit<CanvasElement, 'id' | 'x' | 'y'> = {
                  kind: 'text',
                  content: txt,
                  scale: 1,
                  rotation: -4,
                  color: '#8B1E24',
                  bgColor: '#FFFDF7',
                  fontFamily: newTextFont,
                  fontWeight: 'bold',
                };
                return (
                  <button
                    key={txt}
                    type="button"
                    draggable
                    onDragStart={(e) => handlePaletteDragStart(e, payload)}
                    onClick={() => addCanvasElement(payload)}
                    className="cursor-grab rounded-full border border-[#E6DDD3] bg-white px-2.5 py-1 text-[10px] font-semibold text-[#1F1F1F] shadow-xs transition hover:border-[#C5A059] active:cursor-grabbing"
                  >
                    + {txt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bespoke SVG Stickers Library */}
          <div>
            <label className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-[#1F1F1F]">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#C5A059]" />
                <span>Kho Sticker Thiết Kế ({WEDDING_STICKER_PACK.length} mẫu)</span>
              </span>
              <span className="text-[10px] font-normal text-[#6B645C]">Kéo hoặc bấm để thêm</span>
            </label>

            <div className="no-scrollbar mb-2 flex gap-1 overflow-x-auto pb-0.5">
              {(
                [
                  { id: 'all', label: 'Tất cả' },
                  { id: 'icons', label: 'Icon rời ✨' },
                  { id: 'genz', label: 'Câu nói Gen Z 🔥' },
                  { id: 'cartoon', label: 'Hoạt hình • Anime' },
                  { id: 'royal', label: 'Truyền thống' },
                  { id: 'floral', label: 'Hoa lá & Sáp' },
                  { id: 'cute', label: 'Cute • Gen Z' },
                  { id: 'birthday', label: 'Sinh nhật' },
                ] as { id: StickerCategory; label: string }[]
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setStickerCat(cat.id)}
                  className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                    stickerCat === cat.id
                      ? 'bg-[#1F1F1F] text-[#F5DFA9]'
                      : 'border border-[#E6DDD3] bg-[#FAF8F5] text-[#6B645C] hover:border-[#C5A059]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="grid max-h-56 grid-cols-3 gap-2 overflow-y-auto pr-0.5 sm:grid-cols-4 sm:gap-1.5">
              {WEDDING_STICKER_PACK.filter(
                (st) => stickerCat === 'all' || st.category === stickerCat
              ).map((sticker) => {
                const payload: Omit<CanvasElement, 'id' | 'x' | 'y'> = {
                  kind: 'sticker',
                  content: sticker.id,
                  scale: 1,
                  rotation: 0,
                };
                return (
                  <button
                    key={sticker.id}
                    type="button"
                    draggable
                    onDragStart={(e) => handlePaletteDragStart(e, payload)}
                    onClick={() => addCanvasElement(payload)}
                    className="group flex flex-col items-center justify-center rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] p-1.5 transition hover:-translate-y-0.5 hover:border-[#C5A059] hover:bg-white hover:shadow-sm active:cursor-grabbing cursor-grab"
                    title={`Kéo hoặc bấm để thêm: ${sticker.label}`}
                  >
                    <img
                      src={sticker.dataUri}
                      alt={sticker.label}
                      draggable={false}
                      className="h-11 w-11 object-contain transition group-hover:scale-110"
                    />
                    <span className="mt-0.5 w-full truncate text-center text-[9px] font-medium text-[#6B645C]">
                      {sticker.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Quick Mini Emoji Strip */}
            <div className="mt-2 flex items-center gap-1 overflow-x-auto pb-0.5">
              <span className="shrink-0 text-[9px] font-medium text-[#9A9188]">Icon nhanh:</span>
              {STICKER_PRESETS.map((emoji) => {
                const payload: Omit<CanvasElement, 'id' | 'x' | 'y'> = {
                  kind: 'sticker',
                  content: emoji,
                  scale: 1,
                  rotation: 0,
                };
                return (
                  <button
                    key={emoji}
                    type="button"
                    draggable
                    onDragStart={(e) => handlePaletteDragStart(e, payload)}
                    onClick={() => addCanvasElement(payload)}
                    className="flex h-7 w-7 shrink-0 cursor-grab items-center justify-center rounded-lg border border-[#E6DDD3] bg-white text-sm transition hover:border-[#C5A059]"
                    title="Kéo thả lên bìa thiệp"
                  >
                    {emoji}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Upload Floating Photo Sticker */}
          <div className="flex items-center justify-between gap-2 rounded-xl border border-dashed border-[#C5A059]/60 bg-[#FAF8F5] p-2.5">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#1F1F1F]">
                Thêm ảnh sticker nổi từ máy
              </p>
              <p className="text-[10px] text-[#6B645C]">
                Kéo đặt ảnh kỷ niệm nhỏ lên bất kỳ góc nào của bìa
              </p>
            </div>
            <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#1F1F1F] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#333333]">
              <ImagePlus className="h-3 w-3 text-[#C5A059]" />
              <span>Chọn ảnh</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  onEnsurePreviewVisible?.();
                  onUploadImageSticker(e);
                }}
              />
            </label>
          </div>

          {/* Selected Canvas Element Inspector */}
          {selectedElement && (
            <div className="space-y-2.5 rounded-2xl border border-[#C5A059]/50 bg-[#FAF8F5] p-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#8F6E2C]">
                  Đang chỉnh phần tử trên bìa
                </span>
                <button
                  type="button"
                  onClick={() => deleteElementById(selectedElement.id)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="h-3 w-3" /> Xóa
                </button>
              </div>

              {selectedElement.kind === 'text' && (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={selectedElement.content}
                    onChange={(e) => updateSelectedElement({ content: e.target.value })}
                    className="w-full rounded-lg border border-[#E6DDD3] bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#C5A059]"
                  />
                  <div className="flex flex-wrap items-center gap-1.5">
                    <label className="text-[10px] text-[#6B645C]">Chữ:</label>
                    <input
                      type="color"
                      value={selectedElement.color || '#1F1F1F'}
                      onChange={(e) => updateSelectedElement({ color: e.target.value })}
                      className="h-6 w-7 cursor-pointer rounded border border-[#E6DDD3]"
                    />
                    {!selectedElement.transparentBg && (
                      <>
                        <label className="ml-1 text-[10px] text-[#6B645C]">Nền:</label>
                        <input
                          type="color"
                          value={selectedElement.bgColor || '#FFFFFF'}
                          onChange={(e) => updateSelectedElement({ bgColor: e.target.value })}
                          className="h-6 w-7 cursor-pointer rounded border border-[#E6DDD3]"
                        />
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        updateSelectedElement({ transparentBg: !selectedElement.transparentBg })
                      }
                      className={`cursor-pointer rounded-lg border px-2 py-1 text-[10px] font-semibold ${
                        selectedElement.transparentBg
                          ? 'border-[#C5A059] bg-[#1F1F1F] text-[#E8CFA0]'
                          : 'border-[#E6DDD3] bg-white text-[#6B645C]'
                      }`}
                      title="Bật tắt nền trong suốt"
                    >
                      {selectedElement.transparentBg ? 'Không nền' : 'Có nền'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateSelectedElement({
                          fontWeight:
                            (selectedElement.fontWeight || 'bold') === 'bold' ? 'normal' : 'bold',
                        })
                      }
                      className={`h-6 w-6 cursor-pointer rounded-lg border text-[11px] font-bold ${
                        (selectedElement.fontWeight || 'bold') === 'bold'
                          ? 'border-[#C5A059] bg-[#1F1F1F] text-[#E8CFA0]'
                          : 'border-[#E6DDD3] bg-white text-[#6B645C]'
                      }`}
                      title="In đậm"
                    >
                      B
                    </button>
                    <button
                      type="button"
                      onClick={() => updateSelectedElement({ italic: !selectedElement.italic })}
                      className={`h-6 w-6 cursor-pointer rounded-lg border text-[11px] italic ${
                        selectedElement.italic
                          ? 'border-[#C5A059] bg-[#1F1F1F] text-[#E8CFA0]'
                          : 'border-[#E6DDD3] bg-white text-[#6B645C]'
                      }`}
                      title="In nghiêng"
                    >
                      I
                    </button>
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] font-medium text-[#6B645C]">
                      Phông chữ của ô chữ này
                    </label>
                    <select
                      value={selectedElement.fontFamily || 'dancing-script'}
                      onChange={(e) =>
                        updateSelectedElement({
                          fontFamily: e.target.value as CardFontId,
                        })
                      }
                      className="w-full rounded-lg border border-[#E6DDD3] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1F1F1F]"
                    >
                      {CARD_FONT_OPTIONS.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.label} ({f.category})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <div className="flex justify-between text-[10px] text-[#6B645C]">
                    <span>Kích thước</span>
                    <span>{selectedElement.scale.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.45"
                    max="2.5"
                    step="0.05"
                    value={selectedElement.scale}
                    onChange={(e) => updateSelectedElement({ scale: Number(e.target.value) })}
                    className="w-full accent-[#C5A059]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[10px] text-[#6B645C]">
                    <span>Xoay góc</span>
                    <span>{selectedElement.rotation}°</span>
                  </div>
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    step="1"
                    value={selectedElement.rotation}
                    onChange={(e) => updateSelectedElement({ rotation: Number(e.target.value) })}
                    className="w-full accent-[#C5A059]"
                  />
                </div>
              </div>

              {/* Opacity Slider */}
              <div>
                <div className="flex justify-between text-[10px] text-[#6B645C]">
                  <span>Độ rõ nét</span>
                  <span>{Math.round((selectedElement.opacity ?? 1) * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="1"
                  step="0.05"
                  value={selectedElement.opacity ?? 1}
                  onChange={(e) => updateSelectedElement({ opacity: Number(e.target.value) })}
                  className="w-full accent-[#C5A059]"
                />
              </div>

              {/* Pro Studio Actions: Center, Flip, Duplicate, Layer Z-Order, Lock & Fine Nudge */}
              <div className="flex flex-wrap items-center gap-1.5 border-t border-[#E6DDD3] pt-2">
                <button
                  type="button"
                  onClick={() => updateSelectedElement({ x: 50 })}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E6DDD3] bg-white px-2 py-1 text-[10px] font-semibold text-[#1F1F1F] hover:border-[#C5A059]"
                  title="Căn giữa ngang"
                >
                  <AlignCenterHorizontal className="h-3 w-3 text-[#C5A059]" /> Căn giữa
                </button>
                <button
                  type="button"
                  onClick={() => updateSelectedElement({ flipX: !selectedElement.flipX })}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-semibold ${
                    selectedElement.flipX
                      ? 'border-[#C5A059] bg-[#1F1F1F] text-[#E8CFA0]'
                      : 'border-[#E6DDD3] bg-white text-[#1F1F1F] hover:border-[#C5A059]'
                  }`}
                  title="Lật ngang"
                >
                  <FlipHorizontal2 className="h-3 w-3" /> Lật
                </button>
                <button
                  type="button"
                  onClick={duplicateSelectedElement}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E6DDD3] bg-white px-2 py-1 text-[10px] font-semibold text-[#1F1F1F] hover:border-[#C5A059]"
                  title="Nhân bản"
                >
                  <Copy className="h-3 w-3 text-[#C5A059]" /> Nhân bản
                </button>
                <button
                  type="button"
                  onClick={() => moveSelectedElementLayer(1)}
                  className="inline-flex cursor-pointer items-center gap-0.5 rounded-lg border border-[#E6DDD3] bg-white px-2 py-1 text-[10px] font-semibold text-[#1F1F1F] hover:border-[#C5A059]"
                  title="Đưa lên lớp trên"
                >
                  <ArrowUp className="h-3 w-3" /> Lớp trên
                </button>
                <button
                  type="button"
                  onClick={() => moveSelectedElementLayer(-1)}
                  className="inline-flex cursor-pointer items-center gap-0.5 rounded-lg border border-[#E6DDD3] bg-white px-2 py-1 text-[10px] font-semibold text-[#1F1F1F] hover:border-[#C5A059]"
                  title="Đưa xuống lớp dưới"
                >
                  <ArrowDown className="h-3 w-3" /> Lớp dưới
                </button>
                <button
                  type="button"
                  onClick={() => updateSelectedElement({ locked: !selectedElement.locked })}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-semibold ${
                    selectedElement.locked
                      ? 'border-amber-400 bg-amber-100 text-amber-900'
                      : 'border-[#E6DDD3] bg-white text-[#1F1F1F] hover:border-[#C5A059]'
                  }`}
                  title="Khóa / Mở khóa vị trí"
                >
                  {selectedElement.locked ? (
                    <>
                      <Unlock className="h-3 w-3" /> Đã khóa
                    </>
                  ) : (
                    <>
                      <Lock className="h-3 w-3" /> Khóa
                    </>
                  )}
                </button>
              </div>

              {/* 4-Way Micro Nudge Controls */}
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E6DDD3] bg-white px-2.5 py-1.5">
                <span className="text-[10px] font-medium text-[#6B645C]">
                  Dịch tinh chỉnh ({selectedElement.x}%, {selectedElement.y}%)
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={selectedElement.locked}
                    onClick={() =>
                      updateSelectedElement({
                        x: Math.max(4, Math.round((selectedElement.x - 1.5) * 10) / 10),
                      })
                    }
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-[#E6DDD3] bg-[#FAF8F5] text-[#1F1F1F] hover:border-[#C5A059] disabled:opacity-40"
                    title="Sang trái"
                  >
                    <ArrowLeft className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    disabled={selectedElement.locked}
                    onClick={() =>
                      updateSelectedElement({
                        y: Math.max(4, Math.round((selectedElement.y - 1.5) * 10) / 10),
                      })
                    }
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-[#E6DDD3] bg-[#FAF8F5] text-[#1F1F1F] hover:border-[#C5A059] disabled:opacity-40"
                    title="Lên trên"
                  >
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    disabled={selectedElement.locked}
                    onClick={() =>
                      updateSelectedElement({
                        y: Math.min(96, Math.round((selectedElement.y + 1.5) * 10) / 10),
                      })
                    }
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-[#E6DDD3] bg-[#FAF8F5] text-[#1F1F1F] hover:border-[#C5A059] disabled:opacity-40"
                    title="Xuống dưới"
                  >
                    <ArrowDown className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    disabled={selectedElement.locked}
                    onClick={() =>
                      updateSelectedElement({
                        x: Math.min(96, Math.round((selectedElement.x + 1.5) * 10) / 10),
                      })
                    }
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-[#E6DDD3] bg-[#FAF8F5] text-[#1F1F1F] hover:border-[#C5A059] disabled:opacity-40"
                    title="Sang phải"
                  >
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Layer List */}
          {elements.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-[#6B645C]">
                <span>Phần tử đang gắn trên bìa ({elements.length})</span>
                <button
                  type="button"
                  onClick={() => {
                    onChangeCustomDesign((prev) => ({ ...prev, canvasElements: [] }));
                    onSelectCanvasId(null);
                  }}
                  className="cursor-pointer text-rose-600 hover:underline"
                >
                  Xóa hết
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {elements.map((el) => (
                  <button
                    key={el.id}
                    type="button"
                    onClick={() => onSelectCanvasId(el.id)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-medium transition ${
                      selectedCanvasId === el.id
                        ? 'border-[#C5A059] bg-[#1F1F1F] text-[#E8CFA0]'
                        : 'border-[#E6DDD3] bg-white text-[#1F1F1F] hover:border-[#C5A059]'
                    }`}
                  >
                    <span>
                      {el.kind === 'image'
                        ? '🖼️ Ảnh sticker'
                        : el.kind === 'sticker'
                          ? (getWeddingStickerById(el.content)?.label || el.content).slice(0, 20)
                          : el.content.slice(0, 18)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: DRAG & DROP SECTION REORDERING + SCALE */}
      {subTab === 'layout' && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] text-[#6B645C]">
              Kéo thả hàng, đổi kích thước từng ô hoặc bật/tắt hiển thị:
            </p>
            <button
              type="button"
              onClick={() =>
                onChangeCustomDesign((prev) => ({
                  ...prev,
                  sectionOrder: DEFAULT_SECTION_ORDER,
                  hiddenSections: [],
                  heroTransform: undefined,
                  sectionTransforms: {},
                }))
              }
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-[10px] font-semibold text-[#8F6E2C] hover:underline"
            >
              <RotateCcw className="h-3 w-3" /> Đặt lại tất cả
            </button>
          </div>

          {/* Built-in Hero Block Quick Control */}
          <div
            onClick={() => onSelectBlockId('hero')}
            className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-2.5 py-2 transition ${
              selectedBlockId === 'hero'
                ? 'border-[#C5A059] bg-[#FFF9EC]'
                : 'border-[#E6DDD3] bg-white hover:border-[#C5A059]'
            }`}
          >
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#1F1F1F]">0. Ô Bìa Thiệp Chính</p>
              <p className="truncate text-[10px] text-[#6B645C]">
                Phóng to / Thu nhỏ &amp; dịch vị trí ảnh bìa
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  const cur = getBlockTransform('hero');
                  updateBlockTransform('hero', {
                    ...cur,
                    scale: Math.max(0.65, Math.round((cur.scale - 0.05) * 100) / 100),
                  });
                }}
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg border border-[#E6DDD3] bg-[#FAF8F5] text-[#1F1F1F]"
                title="Thu nhỏ bìa"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="min-w-[34px] text-center text-[10px] font-semibold tabular-nums text-[#8F6E2C]">
                {Math.round(getBlockTransform('hero').scale * 100)}%
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  const cur = getBlockTransform('hero');
                  updateBlockTransform('hero', {
                    ...cur,
                    scale: Math.min(1.35, Math.round((cur.scale + 0.05) * 100) / 100),
                  });
                }}
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg border border-[#E6DDD3] bg-[#FAF8F5] text-[#1F1F1F]"
                title="Phóng to bìa"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            {currentOrder.map((key, idx) => {
              const info = getSectionLabel(key, isBirthday);
              const isHidden = hiddenSet.has(key);
              const blockTf = getBlockTransform(key);
              return (
                <div
                  key={key}
                  draggable
                  onClick={() => onSelectBlockId(key)}
                  onDragStart={() => setDraggedSection(key)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleSectionDrop(key)}
                  onDragEnd={() => setDraggedSection(null)}
                  className={`flex flex-wrap cursor-pointer items-center justify-between gap-2 rounded-xl border px-2.5 py-2 transition sm:flex-nowrap ${
                    draggedSection === key || selectedBlockId === key
                      ? 'border-[#C5A059] bg-[#FFF9EC]'
                      : isHidden
                        ? 'border-[#E6DDD3] bg-[#FAF8F5] opacity-60'
                        : 'border-[#E6DDD3] bg-white hover:border-[#C5A059]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-[#9A9188]" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#1F1F1F]">
                        {idx + 1}. {info.title}
                      </p>
                      <p className="truncate text-[10px] text-[#6B645C]">
                        Tỉ lệ {Math.round(blockTf.scale * 100)}% • {info.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateBlockTransform(key, {
                          ...blockTf,
                          scale: Math.max(0.65, Math.round((blockTf.scale - 0.05) * 100) / 100),
                        });
                      }}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#E6DDD3] bg-[#FAF8F5] text-[#1F1F1F] sm:h-6 sm:w-6"
                      title="Thu nhỏ ô"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateBlockTransform(key, {
                          ...blockTf,
                          scale: Math.min(1.35, Math.round((blockTf.scale + 0.05) * 100) / 100),
                        });
                      }}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#E6DDD3] bg-[#FAF8F5] text-[#1F1F1F] sm:h-6 sm:w-6"
                      title="Phóng to ô"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveSectionOrder(idx, -1);
                      }}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#E6DDD3] bg-[#FAF8F5] text-[#1F1F1F] disabled:opacity-35 sm:h-6 sm:w-6"
                      title="Đưa lên"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === currentOrder.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveSectionOrder(idx, 1);
                      }}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#E6DDD3] bg-[#FAF8F5] text-[#1F1F1F] disabled:opacity-35 sm:h-6 sm:w-6"
                      title="Đưa xuống"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSectionVisibility(key);
                      }}
                      className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border sm:h-6 sm:w-6 ${
                        isHidden
                          ? 'border-rose-200 bg-rose-50 text-rose-600'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      }`}
                      title={isHidden ? 'Hiện khối này' : 'Ẩn khối này'}
                    >
                      {isHidden ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: TYPOGRAPHY, RADIUS & CUSTOM COLORS */}
      {subTab === 'style' && (
        <div className="space-y-3.5">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-[11px] font-semibold text-[#1F1F1F]">
                Phông chữ thiệp cưới ({CARD_FONT_OPTIONS.length} kiểu)
              </label>
              {customDesign?.fontFamily && (
                <button
                  type="button"
                  onClick={() =>
                    onChangeCustomDesign((prev) => ({
                      ...prev,
                      fontFamily: undefined,
                      fontStyle: undefined,
                      fontScope: undefined,
                    }))
                  }
                  className="cursor-pointer text-[10px] font-medium text-[#8F6E2C] hover:underline"
                >
                  Mặc định mẫu
                </button>
              )}
            </div>
            <div className="mb-2 flex flex-wrap gap-1">
              {CARD_FONT_CATEGORIES.map((cat) => {
                const active = fontCategoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFontCategoryFilter(cat)}
                    className={`cursor-pointer rounded-full border px-2.5 py-1 text-[10px] font-semibold transition ${
                      active
                        ? 'border-[#C5A059] bg-[#1F1F1F] text-[#E8CFA0]'
                        : 'border-[#E6DDD3] bg-white text-[#5C534A] hover:border-[#C5A059]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
            <div className="grid max-h-[300px] grid-cols-2 gap-1.5 overflow-y-auto pr-0.5">
              {CARD_FONT_OPTIONS.filter(
                (font) => fontCategoryFilter === 'Tất cả' || font.category === fontCategoryFilter
              ).map((font) => {
                const isSelected = customDesign?.fontFamily === font.id;
                return (
                  <button
                    key={font.id}
                    type="button"
                    onClick={() => {
                      ensureCardFontLoaded(font.id);
                      onChangeCustomDesign((prev) => ({
                        ...prev,
                        fontFamily: font.id,
                        fontStyle:
                          font.category === 'Thư pháp' || font.category === 'Trẻ trung'
                            ? 'handwriting'
                            : font.category === 'Hiện đại'
                              ? 'sans'
                              : 'serif',
                      }));
                    }}
                    className={`cursor-pointer rounded-xl border px-2.5 py-2 text-left transition ${
                      isSelected
                        ? 'border-[#C5A059] bg-[#1F1F1F] text-[#E8CFA0] ring-1 ring-[#C5A059]'
                        : 'border-[#E6DDD3] bg-[#FAF8F5] text-[#1F1F1F] hover:border-[#C5A059]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate text-[10px] font-semibold">{font.label}</span>
                      <span
                        className={`shrink-0 rounded px-1 py-0.5 text-[8px] ${
                          isSelected ? 'bg-white/10 text-[#E8CFA0]' : 'bg-[#EFEAE4] text-[#6B645C]'
                        }`}
                      >
                        {font.category}
                      </span>
                    </div>
                    <p
                      style={{ fontFamily: font.cssFamily }}
                      className="mt-0.5 truncate text-sm leading-snug"
                    >
                      {font.sample}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-[10px] font-semibold text-[#1F1F1F]">
                Phạm vi đổi phông
              </label>
              <div className="grid grid-cols-2 gap-1">
                {(
                  [
                    { id: 'headings', label: 'Tiêu đề' },
                    { id: 'all', label: 'Toàn thiệp' },
                  ] as const
                ).map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() =>
                      onChangeCustomDesign((prev) => ({ ...prev, fontScope: sc.id }))
                    }
                    className={`cursor-pointer rounded-lg border py-1.5 text-[10px] font-semibold transition ${
                      (customDesign?.fontScope || 'headings') === sc.id
                        ? 'border-[#C5A059] bg-[#1F1F1F] text-[#E8CFA0]'
                        : 'border-[#E6DDD3] bg-[#FAF8F5] text-[#6B645C]'
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-semibold text-[#1F1F1F]">
                Cỡ chữ tổng thể
              </label>
              <div className="grid grid-cols-3 gap-1">
                {[
                  { val: 0.92, label: 'Nhỏ' },
                  { val: 1, label: 'Chuẩn' },
                  { val: 1.12, label: 'Lớn' },
                ].map((sz) => (
                  <button
                    key={sz.label}
                    type="button"
                    onClick={() =>
                      onChangeCustomDesign((prev) => ({ ...prev, fontSizeScale: sz.val }))
                    }
                    className={`cursor-pointer rounded-lg border py-1.5 text-[10px] font-semibold transition ${
                      (customDesign?.fontSizeScale || 1) === sz.val
                        ? 'border-[#C5A059] bg-[#1F1F1F] text-[#E8CFA0]'
                        : 'border-[#E6DDD3] bg-[#FAF8F5] text-[#6B645C]'
                    }`}
                  >
                    {sz.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold text-[#1F1F1F]">
              Kiểu bo góc các thẻ nội dung
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'default', label: 'Theo mẫu' },
                  { id: 'sharp', label: 'Vuông' },
                  { id: 'soft', label: 'Bo vừa' },
                  { id: 'playful', label: 'Tròn mềm' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onChangeCustomDesign((prev) => ({ ...prev, cardRadius: opt.id }))
                  }
                  className={`cursor-pointer rounded-xl border py-1.5 text-[10px] font-semibold transition ${
                    (customDesign?.cardRadius || 'default') === opt.id
                      ? 'border-[#C5A059] bg-[#1F1F1F] text-[#E8CFA0]'
                      : 'border-[#E6DDD3] bg-[#FAF8F5] text-[#6B645C] hover:border-[#C5A059]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold text-[#1F1F1F]">
              Màu nền trang tự chọn
            </label>
            <div className="flex flex-wrap items-center gap-1.5">
              {BG_COLOR_PRESETS.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onClick={() =>
                    onChangeCustomDesign((prev) => ({ ...prev, customBgColor: c.value }))
                  }
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-medium ${
                    (customDesign?.customBgColor || '') === c.value
                      ? 'border-[#1F1F1F] bg-[#1F1F1F] text-white'
                      : 'border-[#E6DDD3] bg-white text-[#1F1F1F]'
                  }`}
                >
                  {c.value && (
                    <span
                      className="h-3 w-3 rounded-full border border-black/15"
                      style={{ backgroundColor: c.value }}
                    />
                  )}
                  <span>{c.label}</span>
                </button>
              ))}
              <input
                type="color"
                value={customDesign?.customBgColor || '#FAF8F5'}
                onChange={(e) =>
                  onChangeCustomDesign((prev) => ({ ...prev, customBgColor: e.target.value }))
                }
                title="Chọn màu nền tùy ý"
                className="h-6 w-8 cursor-pointer rounded border border-[#E6DDD3]"
              />
            </div>
          </div>

          {/* FULL-CARD CONTINUOUS CANVAS MODE SELECTOR (Ảnh bìa tràn nền / Tấm thiệp liền khối) */}
          <div className="rounded-2xl border border-[#C5A059]/45 bg-gradient-to-b from-[#FFFDF9] to-[#FBF5EA] p-3">
            <p className="text-[11px] font-bold text-[#1F1F1F]">
              Kiểu nền &amp; bố cục tổng thể toàn thiệp
            </p>
            <p className="mt-0.5 text-[10px] text-[#6B645C]">
              Dùng ảnh bìa làm nền xuyên suốt toàn bộ thiệp hoặc gộp tất cả vào 1 tấm thiệp liền khối sang trọng
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {CARD_CANVAS_MODE_OPTIONS.map((opt) => {
                const active = (customDesign?.canvasMode || 'auto') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onChangeCustomDesign((prev) => ({
                        ...prev,
                        canvasMode: opt.id as CardCanvasMode,
                        ...(opt.id !== 'auto' ? { customBgColor: '' } : {}),
                      }))
                    }
                    className={`flex cursor-pointer items-start gap-2 rounded-xl border p-2 text-left transition ${
                      active
                        ? 'border-[#C5A059] bg-white shadow-sm ring-2 ring-[#C5A059]/25'
                        : 'border-[#E6DDD3] bg-white/85 hover:border-[#C5A059] hover:bg-white'
                    }`}
                  >
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#FAF5EC] text-xs leading-none">
                      {opt.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <p className="truncate text-[10.5px] font-bold text-[#1F1F1F]">{opt.label}</p>
                        {active && (
                          <span className="shrink-0 rounded-full bg-[#C5A059] px-1.5 py-0.5 text-[8px] font-bold text-white">
                            Đang chọn
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[9.5px] leading-snug text-[#6B645C]">{opt.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* AUTO-SCROLL CINEMA SPEED SELECTOR */}
          <div className="rounded-2xl border border-[#E6DDD3] bg-[#FDFBF8] p-3">
            <p className="text-[11px] font-bold text-[#1F1F1F]">
              Tự động cuộn thiệp chậm rãi khi khách mở
            </p>
            <p className="mt-0.5 text-[10px] text-[#6B645C]">
              Thiệp tự trượt xuống nhẹ nhàng để khách ngắm ảnh &amp; lời mời (tự dừng ngay khi khách chạm vuốt)
            </p>
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'slow', label: 'Êm nhẹ' },
                  { id: 'gentle', label: 'Vừa nhanh' },
                  { id: 'fast', label: 'Nhanh mượt' },
                  { id: 'off', label: 'Tắt' },
                ] as const
              ).map((opt) => {
                const active = (customDesign?.autoScrollSpeed || 'slow') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onChangeCustomDesign((prev) => ({ ...prev, autoScrollSpeed: opt.id }))
                    }
                    className={`cursor-pointer rounded-xl border px-2 py-1.5 text-[10.5px] font-semibold transition ${
                      active
                        ? 'border-[#C5A059] bg-[#C5A059] text-white shadow-xs'
                        : 'border-[#E6DDD3] bg-white text-[#4A413A] hover:border-[#C5A059]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3D ENVELOPE OPENING STYLE SELECTOR (16 STYLES + LIVE 3D PREVIEW) */}
          <div className="rounded-2xl border border-[#C5A059]/50 bg-gradient-to-b from-[#FFFDF7] to-[#FAF4E8] p-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold text-[#1F1F1F]">
                  Kiểu mở thiệp &amp; phong bì ({ENVELOPE_3D_STYLE_OPTIONS.length - 1} phong cách)
                </p>
                <p className="text-[10px] text-[#6B645C]">
                  Bìa thiệp mời toàn màn hình hoa rơi có nút “Mở thiệp”, màn lụa êm ái &amp; phong bì 3D tương tác...
                </p>
              </div>
              {onPreviewEnvelope3D && (
                <button
                  type="button"
                  onClick={onPreviewEnvelope3D}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#1F1F1F] px-2.5 py-1 text-[10px] font-semibold text-[#F5DFA9] shadow-xs hover:bg-[#333]"
                >
                  <Eye className="h-3 w-3 text-[#E8CFA0]" />
                  <span>Xem phong bì</span>
                </button>
              )}
            </div>

            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {ENVELOPE_3D_STYLE_OPTIONS.map((opt) => {
                const active = (customDesign?.envelopeStyle || 'auto') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onChangeCustomDesign((prev) => ({
                        ...prev,
                        envelopeStyle: opt.id as Envelope3DStyleOption,
                      }));
                      onPreviewEnvelope3D?.();
                    }}
                    className={`group flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                      active
                        ? 'border-[#C5A059] bg-white shadow-sm ring-2 ring-[#C5A059]/25'
                        : 'border-[#E6DDD3] bg-white/85 hover:-translate-y-0.5 hover:border-[#C5A059] hover:bg-white'
                    }`}
                  >
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FAF5EC] text-sm leading-none">
                      {opt.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <p className="truncate text-[11px] font-bold text-[#1F1F1F]">{opt.label}</p>
                        {active && (
                          <span className="shrink-0 rounded-full bg-[#C5A059] px-1.5 py-0.5 text-[8.5px] font-bold text-white">
                            Đang chọn
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[9.5px] leading-snug text-[#6B645C]">{opt.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CREATIVE & LUXURY MODERN PHOTO ALBUM STYLE SELECTOR (22 STYLES) */}
          <div className="rounded-2xl border border-[#C5A059]/50 bg-gradient-to-b from-[#FFFDF7] to-[#FAF4E8] p-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold text-[#1F1F1F]">
                  Kiểu Album Ảnh Cưới (22 phong cách hiện đại &amp; sang trọng)
                </p>
                <p className="text-[10px] text-[#6B645C]">
                  Spotlight thanh ảnh, Tạp chí đôi Vogue, Phòng kính nổi, Màn ảnh rộng điện ảnh, Sàn gương, Dây đèn kẹp gỗ, Đĩa Vinyl...
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-[#1F1F1F] px-2.5 py-1 text-[9.5px] font-semibold text-[#F5DFA9]">
                22 kiểu
              </span>
            </div>

            <div className="mt-2.5 grid max-h-[340px] grid-cols-1 gap-2 overflow-y-auto pr-0.5 sm:grid-cols-2">
              {GALLERY_STYLE_OPTIONS.map((opt) => {
                const active = (customDesign?.galleryStyle || 'auto') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onChangeCustomDesign((prev) => ({
                        ...prev,
                        galleryStyle: opt.id as GalleryStyleOption,
                      }));
                    }}
                    className={`group flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                      active
                        ? 'border-[#C5A059] bg-white shadow-sm ring-2 ring-[#C5A059]/25'
                        : 'border-[#E6DDD3] bg-white/85 hover:-translate-y-0.5 hover:border-[#C5A059] hover:bg-white'
                    }`}
                  >
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FAF5EC] text-sm leading-none">
                      {opt.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <p className="truncate text-[11px] font-bold text-[#1F1F1F]">{opt.label}</p>
                        {active && (
                          <span className="shrink-0 rounded-full bg-[#C5A059] px-1.5 py-0.5 text-[8.5px] font-bold text-white">
                            Đang chọn
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[9.5px] leading-snug text-[#6B645C]">{opt.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ANIMATION PRESET SELECTOR & 1-CLICK REPLAY */}
          <div className="rounded-2xl border border-[#C5A059]/40 bg-[#FAF8F5] p-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold text-[#1F1F1F]">
                  Hiệu ứng mở thiệp &amp; chuyển động ra vào
                </p>
                <p className="text-[10px] text-[#6B645C]">
                  Chọn kiểu mở cổng hoàng gia, mờ → rõ dần, lên xuống, trượt trái phải hoặc bung nảy
                </p>
              </div>
              {onReplayOpeningAnimation && (
                <button
                  type="button"
                  onClick={onReplayOpeningAnimation}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#1F1F1F] px-2.5 py-1 text-[10px] font-semibold text-[#F5DFA9] shadow-xs hover:bg-[#333]"
                >
                  <Sparkles className="h-3 w-3 text-[#E8CFA0]" />
                  <span>Xem thử</span>
                </button>
              )}
            </div>

            <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {CARD_ANIMATION_PRESETS.map((opt) => {
                const active = (customDesign?.animationPreset || 'auto') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onChangeCustomDesign((prev) => ({
                        ...prev,
                        animationPreset: opt.id as CardAnimationPreset,
                      }));
                      onReplayOpeningAnimation?.();
                    }}
                    className={`flex cursor-pointer items-start gap-2 rounded-xl border p-2 text-left transition ${
                      active
                        ? 'border-[#C5A059] bg-white ring-2 ring-[#C5A059]/25'
                        : 'border-[#E6DDD3] bg-white/75 hover:border-[#C5A059]'
                    }`}
                  >
                    <span className="mt-0.5 text-sm leading-none">{opt.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-bold text-[#1F1F1F]">{opt.label}</p>
                      <p className="mt-0.5 text-[9.5px] leading-snug text-[#6B645C]">{opt.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold text-[#1F1F1F]">
              Màu nhấn tiêu đề &amp; nút bấm
            </label>
            <div className="flex flex-wrap items-center gap-1.5">
              {ACCENT_COLOR_PRESETS.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onClick={() =>
                    onChangeCustomDesign((prev) => ({ ...prev, customAccentColor: c.value }))
                  }
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-medium ${
                    (customDesign?.customAccentColor || '') === c.value
                      ? 'border-[#1F1F1F] bg-[#1F1F1F] text-white'
                      : 'border-[#E6DDD3] bg-white text-[#1F1F1F]'
                  }`}
                >
                  {c.value && (
                    <span
                      className="h-3 w-3 rounded-full border border-black/15"
                      style={{ backgroundColor: c.value }}
                    />
                  )}
                  <span>{c.label}</span>
                </button>
              ))}
              <input
                type="color"
                value={customDesign?.customAccentColor || '#C5A059'}
                onChange={(e) =>
                  onChangeCustomDesign((prev) => ({ ...prev, customAccentColor: e.target.value }))
                }
                title="Chọn màu nhấn tùy ý"
                className="h-6 w-8 cursor-pointer rounded border border-[#E6DDD3]"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
