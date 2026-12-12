import React, { useRef, useState } from 'react';
import { GripHorizontal, Maximize2, Minus, Pencil, Plus, Type, X } from 'lucide-react';
import { CanvasElement } from '../types/wedding';
import { getWeddingStickerById } from '../data/weddingStickers';
import { CARD_FONT_OPTIONS, resolveCardFontCss } from '../utils/fontCatalog';

export const DIY_DRAG_MIME = 'application/x-cuoionline-diy';

interface CanvasElementsLayerProps {
  elements?: CanvasElement[];
  interactive?: boolean;
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
  onMoveElement?: (id: string, x: number, y: number) => void;
  onResizeElement?: (id: string, scale: number) => void;
  onUpdateElement?: (id: string, patch: Partial<CanvasElement>) => void;
  onDropNewElement?: (
    payload: Omit<CanvasElement, 'id' | 'x' | 'y'>,
    x: number,
    y: number
  ) => void;
  onDeleteElement?: (id: string) => void;
}

function clampPercent(val: number, min = 6, max = 94): number {
  return Math.max(min, Math.min(max, Math.round(val * 10) / 10));
}

function clampScale(val: number, min = 0.5, max = 2.5): number {
  return Math.max(min, Math.min(max, Math.round(val * 100) / 100));
}

export const CanvasElementsLayer: React.FC<CanvasElementsLayerProps> = ({
  elements = [],
  interactive = false,
  selectedId = null,
  onSelect,
  onMoveElement,
  onResizeElement,
  onUpdateElement,
  onDropNewElement,
  onDeleteElement,
}) => {
  const layerRef = useRef<HTMLDivElement | null>(null);
  const [dragOverCanvas, setDragOverCanvas] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState('');

  if (!interactive && elements.length === 0) {
    return null;
  }

  const getCoordsPercent = (clientX: number, clientY: number) => {
    const rect = layerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) {
      return { x: 50, y: 50 };
    }
    const x = clampPercent(((clientX - rect.left) / rect.width) * 100);
    const y = clampPercent(((clientY - rect.top) / rect.height) * 100);
    return { x, y };
  };

  const handleElementPointerDown = (e: React.PointerEvent, el: CanvasElement) => {
    if (!interactive) return;
    e.stopPropagation();
    onSelect?.(el.id);

    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const rect = layerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;

    const handleMove = (moveEvt: PointerEvent) => {
      const dxPct = ((moveEvt.clientX - startClientX) / rect.width) * 100;
      const dyPct = ((moveEvt.clientY - startClientY) / rect.height) * 100;
      onMoveElement?.(el.id, clampPercent(el.x + dxPct), clampPercent(el.y + dyPct));
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const handleResizePointerDown = (e: React.PointerEvent, el: CanvasElement) => {
    if (!interactive) return;
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const startScale = el.scale;

    const handleMove = (moveEvt: PointerEvent) => {
      const delta = (moveEvt.clientX - startX + (moveEvt.clientY - startY)) / 95;
      onResizeElement?.(el.id, clampScale(startScale + delta));
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (!interactive) return;
    if (e.dataTransfer.types.includes(DIY_DRAG_MIME)) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      if (!dragOverCanvas) setDragOverCanvas(true);
    }
  };

  const handleDragLeave = () => {
    if (dragOverCanvas) setDragOverCanvas(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    if (!interactive) return;
    setDragOverCanvas(false);
    const raw = e.dataTransfer.getData(DIY_DRAG_MIME);
    if (!raw) return;
    e.preventDefault();
    try {
      const parsed = JSON.parse(raw) as Omit<CanvasElement, 'id' | 'x' | 'y'>;
      const { x, y } = getCoordsPercent(e.clientX, e.clientY);
      onDropNewElement?.(parsed, x, y);
    } catch {
      // Ignore invalid drag payload
    }
  };

  const getFontStyle = (el: CanvasElement) => {
    const resolved = resolveCardFontCss(el.fontFamily, el.fontStyle || 'handwriting');
    return {
      fontFamily: resolved || '"Dancing Script", "Playfair Display", cursive',
    };
  };

  const startInlineEdit = (el: CanvasElement) => {
    if (!interactive || el.kind !== 'text') return;
    setEditingId(el.id);
    setEditingValue(el.content);
  };

  const commitInlineEdit = (id: string) => {
    const trimmed = editingValue.trim();
    if (trimmed) {
      onUpdateElement?.(id, { content: trimmed });
    }
    setEditingId(null);
  };

  const cycleElementFont = (el: CanvasElement) => {
    const currentId = el.fontFamily || 'dancing-script';
    const idx = CARD_FONT_OPTIONS.findIndex((f) => f.id === currentId);
    const nextFont = CARD_FONT_OPTIONS[(idx + 1) % CARD_FONT_OPTIONS.length];
    onUpdateElement?.(el.id, { fontFamily: nextFont.id });
  };

  return (
    <div
      ref={layerRef}
      onClick={() => interactive && onSelect?.(null)}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`absolute inset-0 z-20 overflow-hidden ${
        interactive ? 'pointer-events-none' : 'pointer-events-none'
      } ${dragOverCanvas ? 'pointer-events-auto ring-4 ring-inset ring-[#C5A059]/75 bg-[#C5A059]/10' : ''}`}
    >
      {dragOverCanvas && (
        <div className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 rounded-full bg-[#1F1F1F]/85 px-3 py-1 text-[10px] font-semibold text-[#E8CFA0] shadow-lg backdrop-blur">
          Thả vào vị trí mong muốn trên bìa thiệp
        </div>
      )}

      {elements.map((el) => {
        const isSelected = interactive && selectedId === el.id;
        const isEditing = interactive && editingId === el.id;
        return (
          <div
            key={el.id}
            onPointerDown={(e) => {
              if (isEditing) {
                e.stopPropagation();
                return;
              }
              handleElementPointerDown(e, el);
            }}
            onDoubleClick={(e) => {
              if (el.kind === 'text' && interactive) {
                e.stopPropagation();
                startInlineEdit(el);
              }
            }}
            onClick={(e) => e.stopPropagation()}
            style={{
              left: `${el.x}%`,
              top: `${el.y}%`,
              transform: `translate(-50%, -50%) scale(${el.scale}) rotate(${el.rotation}deg)`,
              touchAction: interactive ? 'none' : 'auto',
            }}
            className={`group absolute select-none ${
              interactive
                ? isEditing
                  ? 'pointer-events-auto cursor-text'
                  : 'pointer-events-auto cursor-grab active:cursor-grabbing'
                : 'pointer-events-none'
            } ${
              isSelected
                ? 'rounded-xl ring-2 ring-[#C5A059] ring-offset-2 ring-offset-transparent'
                : interactive
                  ? 'hover:ring-1 hover:ring-dashed hover:ring-[#C5A059]/80 rounded-xl'
                  : ''
            }`}
          >
            {isSelected && (
              <>
                <div className="pointer-events-auto absolute -top-7 left-1/2 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-[#1F1F1F] px-2 py-0.5 text-[9px] font-semibold text-white shadow-lg">
                  <GripHorizontal className="h-2.5 w-2.5 text-[#E8CFA0]" />
                  {el.kind === 'text' && onUpdateElement && (
                    <>
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          startInlineEdit(el);
                        }}
                        className="flex h-3.5 items-center gap-0.5 rounded-full bg-white/15 px-1.5 text-[8px] hover:bg-white/30"
                        title="Sửa chữ trực tiếp (hoặc nhấp đúp)"
                      >
                        <Pencil className="h-2 w-2" /> Sửa
                      </button>
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          cycleElementFont(el);
                        }}
                        className="flex h-3.5 items-center gap-0.5 rounded-full bg-white/15 px-1.5 text-[8px] text-[#E8CFA0] hover:bg-white/30"
                        title="Đổi nhanh phông chữ"
                      >
                        <Type className="h-2 w-2" /> Font
                      </button>
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateElement(el.id, { transparentBg: !el.transparentBg });
                        }}
                        className="flex h-3.5 items-center rounded-full bg-white/15 px-1.5 text-[8px] hover:bg-white/30"
                        title="Bật/tắt nền chữ"
                      >
                        {el.transparentBg ? 'Có nền' : 'Trong suốt'}
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onResizeElement?.(el.id, clampScale(el.scale - 0.15));
                    }}
                    className="flex h-3.5 w-3.5 cursor-pointer items-center justify-center rounded-full bg-white/15 hover:bg-white/30"
                    title="Thu nhỏ"
                  >
                    <Minus className="h-2.5 w-2.5" />
                  </button>
                  <span className="px-0.5 tabular-nums text-[8px] text-[#E8CFA0]">
                    {Math.round(el.scale * 100)}%
                  </span>
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onResizeElement?.(el.id, clampScale(el.scale + 0.15));
                    }}
                    className="flex h-3.5 w-3.5 cursor-pointer items-center justify-center rounded-full bg-white/15 hover:bg-white/30"
                    title="Phóng to"
                  >
                    <Plus className="h-2.5 w-2.5" />
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteElement?.(el.id);
                    }}
                    className="ml-0.5 flex h-3.5 w-3.5 cursor-pointer items-center justify-center rounded-full bg-rose-500 text-white hover:bg-rose-600"
                    aria-label="Xóa phần tử"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </div>

                {/* Bottom-Right Corner Drag-to-Resize Handle */}
                <button
                  type="button"
                  onPointerDown={(e) => handleResizePointerDown(e, el)}
                  onClick={(e) => e.stopPropagation()}
                  title="Kéo góc để phóng to / thu nhỏ"
                  className="pointer-events-auto absolute -bottom-2 -right-2 flex h-4 w-4 cursor-nwse-resize items-center justify-center rounded-full border border-white bg-[#C5A059] text-white shadow"
                >
                  <Maximize2 className="h-2.5 w-2.5" />
                </button>
              </>
            )}

            {el.kind === 'sticker' && (() => {
              const svgSticker = getWeddingStickerById(el.content);
              if (svgSticker) {
                const isWideBadge = svgSticker.category === 'genz';
                return (
                  <img
                    src={svgSticker.dataUri}
                    alt={svgSticker.label}
                    draggable={false}
                    className={`${
                      isWideBadge ? 'h-14 w-36' : 'h-20 w-20'
                    } object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.24)]`}
                  />
                );
              }
              return (
                <span className="inline-block text-4xl leading-none drop-shadow-[0_4px_10px_rgba(0,0,0,0.28)]">
                  {el.content}
                </span>
              );
            })()}

            {el.kind === 'text' &&
              (isEditing ? (
                <input
                  type="text"
                  autoFocus
                  value={editingValue}
                  onChange={(e) => setEditingValue(e.target.value)}
                  onBlur={() => commitInlineEdit(el.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      commitInlineEdit(el.id);
                    } else if (e.key === 'Escape') {
                      setEditingId(null);
                    }
                  }}
                  style={{
                    color: el.color || '#1F1F1F',
                    backgroundColor: el.transparentBg
                      ? 'rgba(255,255,255,0.85)'
                      : el.bgColor || 'rgba(255,255,255,0.95)',
                    fontWeight: el.fontWeight || 'bold',
                    fontStyle: el.italic ? 'italic' : 'normal',
                    ...getFontStyle(el),
                  }}
                  className="min-w-[140px] rounded-full border-2 border-[#C5A059] px-3.5 py-1 text-center text-sm outline-none shadow-lg"
                />
              ) : (
                <div
                  style={{
                    color: el.color || '#1F1F1F',
                    backgroundColor: el.transparentBg
                      ? 'transparent'
                      : el.bgColor || 'rgba(255,255,255,0.9)',
                    fontWeight: el.fontWeight || 'bold',
                    fontStyle: el.italic ? 'italic' : 'normal',
                    textShadow: el.transparentBg ? '0 2px 10px rgba(0,0,0,0.42)' : undefined,
                    ...getFontStyle(el),
                  }}
                  className={`whitespace-nowrap px-3.5 py-1 text-sm ${
                    el.transparentBg ? '' : 'rounded-full shadow-md backdrop-blur-sm'
                  }`}
                >
                  {el.content}
                </div>
              ))}

            {el.kind === 'image' && (
              <div className="h-20 w-20 overflow-hidden rounded-2xl border-2 border-white bg-white p-0.5 shadow-xl">
                <img
                  src={el.content}
                  alt="Sticker ảnh"
                  draggable={false}
                  className="h-full w-full rounded-xl object-cover"
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
