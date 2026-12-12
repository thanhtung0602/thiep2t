import React, { useEffect, useRef, useState } from 'react';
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
  onLongPressActivate?: (id: string) => void;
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

const LONG_PRESS_RING_DELAY_MS = 200;
const LONG_PRESS_ACTIVATE_MS = 1000;
const MOVE_CANCEL_THRESHOLD_PX = 12;

export const CanvasElementsLayer: React.FC<CanvasElementsLayerProps> = ({
  elements = [],
  interactive = false,
  selectedId = null,
  onSelect,
  onLongPressActivate,
  onMoveElement,
  onResizeElement,
  onUpdateElement,
  onDropNewElement,
  onDeleteElement,
}) => {
  const layerRef = useRef<HTMLDivElement | null>(null);
  const [dragOverCanvas, setDragOverCanvas] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState('');
  const [holdIndicator, setHoldIndicator] = useState<{ x: number; y: number } | null>(null);

  const ringTimerRef = useRef<number | null>(null);
  const activateTimerRef = useRef<number | null>(null);
  const cleanupHoldRef = useRef<(() => void) | null>(null);

  const clearHoldTimers = () => {
    if (ringTimerRef.current !== null) {
      window.clearTimeout(ringTimerRef.current);
      ringTimerRef.current = null;
    }
    if (activateTimerRef.current !== null) {
      window.clearTimeout(activateTimerRef.current);
      activateTimerRef.current = null;
    }
    if (cleanupHoldRef.current) {
      cleanupHoldRef.current();
      cleanupHoldRef.current = null;
    }
    setHoldIndicator(null);
  };

  useEffect(() => {
    return () => {
      clearHoldTimers();
    };
  }, []);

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

  const startElementDrag = (el: CanvasElement, startClientX: number, startClientY: number) => {
    const rect = layerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;

    setDraggingId(el.id);

    const preventTouchScroll = (te: TouchEvent) => {
      if (te.cancelable) te.preventDefault();
    };

    const handleMove = (moveEvt: PointerEvent) => {
      const dxPct = ((moveEvt.clientX - startClientX) / rect.width) * 100;
      const dyPct = ((moveEvt.clientY - startClientY) / rect.height) * 100;
      onMoveElement?.(el.id, clampPercent(el.x + dxPct), clampPercent(el.y + dyPct));
    };

    const handleEnd = () => {
      setDraggingId(null);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleEnd);
      window.removeEventListener('pointercancel', handleEnd);
      window.removeEventListener('touchmove', preventTouchScroll);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
    window.addEventListener('touchmove', preventTouchScroll, { passive: false });
  };

  const handleElementPointerDown = (e: React.PointerEvent, el: CanvasElement) => {
    if (!interactive) return;
    e.stopPropagation();

    const isSelected = selectedId === el.id;
    const isTouch = e.pointerType === 'touch';

    // Desktop mouse OR already-selected touch element: start dragging immediately
    if (!isTouch || isSelected) {
      onSelect?.(el.id);
      startElementDrag(el, e.clientX, e.clientY);
      return;
    }

    // Touch on unselected element: tap selects it; holding 1s auto-activates drag-and-drop and starts dragging!
    clearHoldTimers();
    const startX = e.clientX;
    const startY = e.clientY;
    let currentX = startX;
    let currentY = startY;
    let movedTooMuch = false;
    let activated = false;

    const handleWatchMove = (mv: PointerEvent) => {
      currentX = mv.clientX;
      currentY = mv.clientY;
      if (
        !activated &&
        Math.hypot(mv.clientX - startX, mv.clientY - startY) > MOVE_CANCEL_THRESHOLD_PX
      ) {
        movedTooMuch = true;
        clearHoldTimers();
      }
    };

    const handleWatchEnd = () => {
      if (!activated) {
        clearHoldTimers();
        if (!movedTooMuch) {
          onSelect?.(el.id);
        }
      }
    };

    window.addEventListener('pointermove', handleWatchMove);
    window.addEventListener('pointerup', handleWatchEnd);
    window.addEventListener('pointercancel', handleWatchEnd);

    cleanupHoldRef.current = () => {
      window.removeEventListener('pointermove', handleWatchMove);
      window.removeEventListener('pointerup', handleWatchEnd);
      window.removeEventListener('pointercancel', handleWatchEnd);
    };

    ringTimerRef.current = window.setTimeout(() => {
      setHoldIndicator({ x: currentX, y: currentY });
    }, LONG_PRESS_RING_DELAY_MS);

    activateTimerRef.current = window.setTimeout(() => {
      activated = true;
      clearHoldTimers();
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(35);
        } catch {
          // Ignore unsupported vibration
        }
      }
      if (onLongPressActivate) {
        onLongPressActivate(el.id);
      } else {
        onSelect?.(el.id);
      }
      startElementDrag(el, currentX, currentY);
    }, LONG_PRESS_ACTIVATE_MS);
  };

  const handleResizePointerDown = (e: React.PointerEvent, el: CanvasElement) => {
    if (!interactive) return;
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const startScale = el.scale;

    const preventTouchScroll = (te: TouchEvent) => {
      if (te.cancelable) te.preventDefault();
    };

    const handleMove = (moveEvt: PointerEvent) => {
      const delta = (moveEvt.clientX - startX + (moveEvt.clientY - startY)) / 95;
      onResizeElement?.(el.id, clampScale(startScale + delta));
    };

    const handleEnd = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleEnd);
      window.removeEventListener('pointercancel', handleEnd);
      window.removeEventListener('touchmove', preventTouchScroll);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
    window.addEventListener('touchmove', preventTouchScroll, { passive: false });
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
      className={`absolute inset-0 z-20 overflow-hidden pointer-events-none ${
        dragOverCanvas ? 'pointer-events-auto ring-4 ring-inset ring-[#C5A059]/75 bg-[#C5A059]/10' : ''
      }`}
    >
      {holdIndicator && (
        <div
          style={{ left: holdIndicator.x, top: holdIndicator.y }}
          className="pointer-events-none fixed z-[90] -translate-x-1/2 -translate-y-1/2"
        >
          <div className="relative flex flex-col items-center">
            <svg className="h-14 w-14 -rotate-90 drop-shadow-lg" viewBox="0 0 48 48">
              <circle
                cx="24"
                cy="24"
                r="20"
                fill="rgba(20,20,20,0.68)"
                stroke="rgba(255,255,255,0.25)"
                strokeWidth="3.5"
              />
              <circle
                cx="24"
                cy="24"
                r="20"
                fill="none"
                stroke="#E8CFA0"
                strokeWidth="3.5"
                strokeLinecap="round"
                className="animate-long-press-ring"
              />
            </svg>
            <span className="mt-1 whitespace-nowrap rounded-full bg-[#1F1F1F]/90 px-2.5 py-0.5 text-[10px] font-semibold text-[#F5DFA9] shadow">
              Giữ 1s kéo phần tử...
            </span>
          </div>
        </div>
      )}

      {dragOverCanvas && (
        <div className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 rounded-full bg-[#1F1F1F]/85 px-3 py-1 text-[10px] font-semibold text-[#E8CFA0] shadow-lg backdrop-blur">
          Thả vào vị trí mong muốn trên bìa thiệp
        </div>
      )}

      {elements.map((el) => {
        const isSelected = interactive && selectedId === el.id;
        const isEditing = interactive && editingId === el.id;
        const isDraggingThis = draggingId === el.id;
        const placeToolbarBelow = el.y < 24;
        return (
          <div
            key={el.id}
            data-canvas-element="true"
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
            onContextMenu={(e) => {
              if (interactive) e.preventDefault();
            }}
            onClick={(e) => e.stopPropagation()}
            style={{
              left: `${el.x}%`,
              top: `${el.y}%`,
              transform: `translate(-50%, -50%) scale(${el.scale}) rotate(${el.rotation}deg)`,
              touchAction: isSelected || isDraggingThis ? 'none' : 'pan-y',
            }}
            className={`group absolute select-none ${
              interactive
                ? isEditing
                  ? 'pointer-events-auto cursor-text'
                  : 'pointer-events-auto cursor-grab active:cursor-grabbing'
                : 'pointer-events-none'
            } ${
              isSelected
                ? 'z-30 rounded-xl ring-2 ring-[#C5A059] ring-offset-2 ring-offset-transparent'
                : interactive
                  ? 'rounded-xl hover:ring-1 hover:ring-dashed hover:ring-[#C5A059]/80'
                  : ''
            }`}
          >
            {isSelected && (
              <>
                <div
                  className={`pointer-events-auto absolute left-1/2 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-[#1F1F1F]/95 px-2 py-1 text-[10px] font-semibold text-white shadow-xl ${
                    placeToolbarBelow ? 'top-full mt-2.5' : '-top-10'
                  }`}
                >
                  <GripHorizontal className="h-3 w-3 text-[#E8CFA0]" />
                  {el.kind === 'text' && onUpdateElement && (
                    <>
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          startInlineEdit(el);
                        }}
                        className="flex h-6 items-center gap-0.5 rounded-full bg-white/15 px-2 text-[9px] hover:bg-white/30 sm:h-5"
                        title="Sửa chữ trực tiếp"
                      >
                        <Pencil className="h-2.5 w-2.5" /> Sửa
                      </button>
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          cycleElementFont(el);
                        }}
                        className="flex h-6 items-center gap-0.5 rounded-full bg-white/15 px-2 text-[9px] text-[#E8CFA0] hover:bg-white/30 sm:h-5"
                        title="Đổi nhanh phông chữ"
                      >
                        <Type className="h-2.5 w-2.5" /> Font
                      </button>
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateElement(el.id, { transparentBg: !el.transparentBg });
                        }}
                        className="hidden h-5 items-center rounded-full bg-white/15 px-1.5 text-[8px] hover:bg-white/30 sm:flex"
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
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/15 hover:bg-white/30 sm:h-5 sm:w-5"
                    title="Thu nhỏ"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="px-0.5 tabular-nums text-[9px] text-[#E8CFA0]">
                    {Math.round(el.scale * 100)}%
                  </span>
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onResizeElement?.(el.id, clampScale(el.scale + 0.15));
                    }}
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/15 hover:bg-white/30 sm:h-5 sm:w-5"
                    title="Phóng to"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteElement?.(el.id);
                    }}
                    className="ml-0.5 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-rose-500 text-white hover:bg-rose-600 sm:h-5 sm:w-5"
                    aria-label="Xóa phần tử"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>

                {/* Bottom-Right Corner Drag-to-Resize Handle (Thumb-friendly) */}
                <button
                  type="button"
                  onPointerDown={(e) => handleResizePointerDown(e, el)}
                  onClick={(e) => e.stopPropagation()}
                  style={{ touchAction: 'none' }}
                  title="Kéo góc để phóng to / thu nhỏ"
                  className="pointer-events-auto absolute -bottom-3 -right-3 flex h-7 w-7 cursor-nwse-resize items-center justify-center rounded-full border-2 border-white bg-[#C5A059] text-white shadow-lg sm:-bottom-2 sm:-right-2 sm:h-5 sm:w-5"
                >
                  <Maximize2 className="h-3.5 w-3.5 sm:h-2.5 sm:w-2.5" />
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
