import React, { useEffect, useRef, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpToLine,
  Copy,
  FlipHorizontal2,
  GripHorizontal,
  Lock,
  Maximize2,
  Minus,
  Move,
  Pencil,
  Plus,
  RotateCw,
  Type,
  Unlock,
  X,
} from "lucide-react";
import { CanvasElement } from "../types/wedding";
import { getWeddingStickerById } from "../data/weddingStickers";
import { CARD_FONT_OPTIONS, resolveCardFontCss } from "../utils/fontCatalog";
import { createDragAutoScroller } from "../utils/longPressDrag";

export const DIY_DRAG_MIME = "application/x-cuoionline-diy";

interface CanvasElementsLayerProps {
  elements?: CanvasElement[];
  interactive?: boolean;
  instantTouchDrag?: boolean;
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
  onLongPressActivate?: (id: string) => void;
  onMoveElement?: (id: string, x: number, y: number) => void;
  onResizeElement?: (id: string, scale: number) => void;
  onUpdateElement?: (id: string, patch: Partial<CanvasElement>) => void;
  onDuplicateElement?: (id: string) => void;
  onDropNewElement?: (
    payload: Omit<CanvasElement, "id" | "x" | "y">,
    x: number,
    y: number,
  ) => void;
  onDeleteElement?: (id: string) => void;
}

function clampPercent(val: number, min = 2, max = 98): number {
  return Math.max(min, Math.min(max, Math.round(val * 10) / 10));
}

function clampScale(val: number, min = 0.45, max = 2.6): number {
  return Math.max(min, Math.min(max, Math.round(val * 100) / 100));
}

function snapAngle(deg: number): number {
  const normalized = ((((deg + 180) % 360) + 360) % 360) - 180;
  const targets = [0, 45, -45, 90, -90, 180, -180];
  for (const t of targets) {
    if (Math.abs(normalized - t) <= 4) {
      return t === -180 ? 180 : t;
    }
  }
  return Math.round(normalized);
}

const MAGNETIC_SNAP_THRESHOLD = 1.8;

export const CanvasElementsLayer: React.FC<CanvasElementsLayerProps> = ({
  elements = [],
  interactive = false,
  selectedId = null,
  onSelect,
  onMoveElement,
  onResizeElement,
  onUpdateElement,
  onDuplicateElement,
  onDropNewElement,
  onDeleteElement,
}) => {
  const layerRef = useRef<HTMLDivElement | null>(null);
  const snapXRef = useRef<HTMLDivElement | null>(null);
  const snapYRef = useRef<HTMLDivElement | null>(null);
  const activeCleanupRef = useRef<(() => void) | null>(null);

  const [dragOverCanvas, setDragOverCanvas] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [rotatingInfo, setRotatingInfo] = useState<{
    id: string;
    angle: number;
  } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState("");

  const clearActiveInteraction = () => {
    if (activeCleanupRef.current) {
      activeCleanupRef.current();
      activeCleanupRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearActiveInteraction();
    };
  }, []);

  useEffect(() => {
    if (!interactive) {
      clearActiveInteraction();
    }
  }, [interactive]);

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

  const startElementDrag = (
    el: CanvasElement,
    startClientX: number,
    startClientY: number,
    elDomNode?: HTMLElement | null,
    options?: {
      immediate?: boolean;
      captureTarget?: HTMLElement | null;
      pointerId?: number;
      onTapNoMove?: () => void;
    },
  ) => {
    if (el.locked) return;
    const initRect = layerRef.current?.getBoundingClientRect();
    if (!initRect || initRect.width === 0 || initRect.height === 0) return;

    clearActiveInteraction();

    const targetNode =
      elDomNode ||
      (layerRef.current?.querySelector(
        `[data-canvas-id="${el.id}"]`,
      ) as HTMLElement | null);

    const immediate = options?.immediate ?? true;
    if (options?.captureTarget && options.pointerId !== undefined) {
      try {
        options.captureTarget.setPointerCapture(options.pointerId);
      } catch {
        // Ignore capture errors
      }
    }

    if (immediate) {
      setDraggingId(el.id);
      if (targetNode) targetNode.style.willChange = "left, top";
    }

    const grabOffsetXPct =
      el.x - ((startClientX - initRect.left) / initRect.width) * 100;
    const grabOffsetYPct =
      el.y - ((startClientY - initRect.top) / initRect.height) * 100;

    let liveX = el.x;
    let liveY = el.y;
    let liveSnapX = false;
    let liveSnapY = false;
    let moved = false;
    let rafId: number | null = null;

    const flushPos = () => {
      rafId = null;
      if (targetNode) {
        targetNode.style.left = `${liveX}%`;
        targetNode.style.top = `${liveY}%`;
      }
      if (snapXRef.current)
        snapXRef.current.style.opacity = liveSnapX ? "1" : "0";
      if (snapYRef.current)
        snapYRef.current.style.opacity = liveSnapY ? "1" : "0";
    };

    const applyClientPoint = (clientX: number, clientY: number) => {
      const curRect = layerRef.current?.getBoundingClientRect();
      if (!curRect || curRect.width === 0 || curRect.height === 0) return;

      if (
        !moved &&
        !immediate &&
        Math.hypot(clientX - startClientX, clientY - startClientY) < 4
      ) {
        return;
      }
      if (!moved) {
        moved = true;
        setDraggingId(el.id);
        if (targetNode) targetNode.style.willChange = "left, top";
      }

      let nextX = clampPercent(
        ((clientX - curRect.left) / curRect.width) * 100 + grabOffsetXPct,
      );
      let nextY = clampPercent(
        ((clientY - curRect.top) / curRect.height) * 100 + grabOffsetYPct,
      );

      liveSnapX = Math.abs(nextX - 50) <= MAGNETIC_SNAP_THRESHOLD;
      liveSnapY = Math.abs(nextY - 50) <= MAGNETIC_SNAP_THRESHOLD;
      if (liveSnapX) nextX = 50;
      if (liveSnapY) nextY = 50;

      liveX = nextX;
      liveY = nextY;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(flushPos);
      }
    };

    const autoScroller = createDragAutoScroller(layerRef.current, (cx, cy) => {
      applyClientPoint(cx, cy);
    });

    const handleMove = (moveEvt: PointerEvent) => {
      autoScroller.updatePointer(moveEvt.clientX, moveEvt.clientY);
      applyClientPoint(moveEvt.clientX, moveEvt.clientY);
    };

    const handleEnd = () => {
      autoScroller.stop();
      if (options?.captureTarget && options.pointerId !== undefined) {
        try {
          if (options.captureTarget.hasPointerCapture(options.pointerId)) {
            options.captureTarget.releasePointerCapture(options.pointerId);
          }
        } catch {
          // Ignore release errors
        }
      }
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (targetNode) targetNode.style.willChange = "";
      if (snapXRef.current) snapXRef.current.style.opacity = "0";
      if (snapYRef.current) snapYRef.current.style.opacity = "0";
      setDraggingId(null);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleEnd);
      window.removeEventListener("pointercancel", handleEnd);
      window.removeEventListener("blur", handleEnd);
      if (activeCleanupRef.current === handleEnd) {
        activeCleanupRef.current = null;
      }
      if (moved) {
        onMoveElement?.(el.id, liveX, liveY);
      } else {
        options?.onTapNoMove?.();
      }
    };

    activeCleanupRef.current = handleEnd;
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleEnd);
    window.addEventListener("pointercancel", handleEnd);
    window.addEventListener("blur", handleEnd);
  };

  const handleElementPointerDown = (
    e: React.PointerEvent,
    el: CanvasElement,
  ) => {
    if (!interactive) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;

    const isSelected = selectedId === el.id;
    const isMouse = e.pointerType === "mouse";
    const currentNode = e.currentTarget as HTMLElement;

    if (el.locked) {
      onSelect?.(el.id);
      return;
    }

    if (isMouse) {
      e.stopPropagation();
      e.preventDefault();
      if (!isSelected) onSelect?.(el.id);
      startElementDrag(el, e.clientX, e.clientY, currentNode, {
        immediate: false,
        captureTarget: currentNode,
        pointerId: e.pointerId,
        onTapNoMove:
          isSelected && el.kind === "text"
            ? () => startInlineEdit(el)
            : undefined,
      });
      return;
    }

    if (isSelected && el.kind === "text") {
      e.stopPropagation();
      startInlineEdit(el);
    }
  };

  const handleResizePointerDown = (
    e: React.PointerEvent,
    el: CanvasElement,
  ) => {
    if (!interactive || el.locked) return;
    e.stopPropagation();
    e.preventDefault();
    clearActiveInteraction();

    const captureTarget = e.currentTarget as HTMLElement;
    const pointerId = e.pointerId;
    try {
      captureTarget.setPointerCapture(pointerId);
    } catch {
      // Ignore capture errors
    }

    const targetNode = layerRef.current?.querySelector(
      `[data-canvas-id="${el.id}"]`,
    ) as HTMLElement | null;
    const startScale = el.scale;
    let liveScale = startScale;
    let rafId: number | null = null;
    if (targetNode) targetNode.style.willChange = "transform";
    const rect = layerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const centerX = rect.left + (el.x / 100) * rect.width;
    const centerY = rect.top + (el.y / 100) * rect.height;
    const startDistance = Math.max(
      24,
      Math.hypot(e.clientX - centerX, e.clientY - centerY),
    );

    const flushScale = () => {
      rafId = null;
      if (targetNode) {
        targetNode.style.transform = `translate(-50%, -50%) scale(${liveScale}) rotate(${el.rotation}deg)`;
      }
    };

    const handleMove = (moveEvt: PointerEvent) => {
      const distance = Math.hypot(
        moveEvt.clientX - centerX,
        moveEvt.clientY - centerY,
      );
      liveScale = clampScale(startScale * (distance / startDistance));
      if (rafId === null) {
        rafId = window.requestAnimationFrame(flushScale);
      }
    };

    const handleEnd = () => {
      try {
        if (captureTarget.hasPointerCapture(pointerId)) {
          captureTarget.releasePointerCapture(pointerId);
        }
      } catch {
        // Ignore release errors
      }
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (targetNode) targetNode.style.willChange = "";
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleEnd);
      window.removeEventListener("pointercancel", handleEnd);
      window.removeEventListener("blur", handleEnd);
      if (activeCleanupRef.current === handleEnd) {
        activeCleanupRef.current = null;
      }
      if (liveScale !== startScale) {
        onResizeElement?.(el.id, liveScale);
      }
    };

    activeCleanupRef.current = handleEnd;
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleEnd);
    window.addEventListener("pointercancel", handleEnd);
    window.addEventListener("blur", handleEnd);
  };

  const handleRotatePointerDown = (
    e: React.PointerEvent,
    el: CanvasElement,
  ) => {
    if (!interactive || el.locked) return;
    e.stopPropagation();
    e.preventDefault();
    clearActiveInteraction();

    const captureTarget = e.currentTarget as HTMLElement;
    const pointerId = e.pointerId;
    try {
      captureTarget.setPointerCapture(pointerId);
    } catch {
      // Ignore capture errors
    }

    const rect = layerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const targetNode = layerRef.current?.querySelector(
      `[data-canvas-id="${el.id}"]`,
    ) as HTMLElement | null;

    const centerX = rect.left + (el.x / 100) * rect.width;
    const centerY = rect.top + (el.y / 100) * rect.height;
    const startPointerAngle =
      (Math.atan2(e.clientY - centerY, e.clientX - centerX) * 180) / Math.PI;
    const baseRotation = el.rotation || 0;
    let liveAngle = baseRotation;
    let rafId: number | null = null;
    if (targetNode) targetNode.style.willChange = "transform";

    setRotatingInfo({ id: el.id, angle: baseRotation });

    const flushRot = () => {
      rafId = null;
      if (targetNode) {
        targetNode.style.transform = `translate(-50%, -50%) scale(${el.scale}) rotate(${liveAngle}deg)`;
      }
      setRotatingInfo((prev) =>
        prev && prev.angle === liveAngle
          ? prev
          : { id: el.id, angle: liveAngle },
      );
    };

    const handleMove = (moveEvt: PointerEvent) => {
      const currentAngle =
        (Math.atan2(moveEvt.clientY - centerY, moveEvt.clientX - centerX) *
          180) /
        Math.PI;
      liveAngle = snapAngle(baseRotation + (currentAngle - startPointerAngle));
      if (rafId === null) {
        rafId = window.requestAnimationFrame(flushRot);
      }
    };

    const handleEnd = () => {
      try {
        if (captureTarget.hasPointerCapture(pointerId)) {
          captureTarget.releasePointerCapture(pointerId);
        }
      } catch {
        // Ignore release errors
      }
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (targetNode) targetNode.style.willChange = "";
      setRotatingInfo(null);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleEnd);
      window.removeEventListener("pointercancel", handleEnd);
      window.removeEventListener("blur", handleEnd);
      if (activeCleanupRef.current === handleEnd) {
        activeCleanupRef.current = null;
      }
      if (liveAngle !== baseRotation) {
        onUpdateElement?.(el.id, { rotation: liveAngle });
      }
    };

    activeCleanupRef.current = handleEnd;
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleEnd);
    window.addEventListener("pointercancel", handleEnd);
    window.addEventListener("blur", handleEnd);
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (!interactive) return;
    if (e.dataTransfer.types.includes(DIY_DRAG_MIME)) {
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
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
      const parsed = JSON.parse(raw) as Omit<CanvasElement, "id" | "x" | "y">;
      const { x, y } = getCoordsPercent(e.clientX, e.clientY);
      onDropNewElement?.(parsed, x, y);
    } catch {
      // Ignore invalid drag payload
    }
  };

  const getFontStyle = (el: CanvasElement) => {
    const resolved = resolveCardFontCss(
      el.fontFamily,
      el.fontStyle || "handwriting",
    );
    return {
      fontFamily: resolved || '"Dancing Script", "Playfair Display", cursive',
    };
  };

  const startInlineEdit = (el: CanvasElement) => {
    if (!interactive || el.kind !== "text" || el.locked) return;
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
    const currentId = el.fontFamily || "dancing-script";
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
      className={`absolute inset-0 z-30 overflow-hidden pointer-events-none ${
        dragOverCanvas
          ? "pointer-events-auto ring-4 ring-inset ring-[#C5A059]/75 bg-[#C5A059]/10"
          : ""
      }`}
    >
      {/* Smart Magnetic Alignment Guides */}
      {interactive && (
        <>
          <div
            ref={snapXRef}
            style={{ opacity: 0 }}
            className="pointer-events-none absolute inset-y-0 left-1/2 z-40 w-px -translate-x-1/2 border-l-2 border-dashed border-[#E8CFA0] shadow-[0_0_8px_rgba(197,160,89,0.9)] transition-opacity duration-75"
          >
            <span className="absolute left-2 top-3 whitespace-nowrap rounded-full bg-[#1F1F1F]/90 px-2 py-0.5 text-[9px] font-bold text-[#F5DFA9] shadow">
              Căn giữa ngang
            </span>
          </div>
          <div
            ref={snapYRef}
            style={{ opacity: 0 }}
            className="pointer-events-none absolute inset-x-0 top-1/2 z-40 h-px -translate-y-1/2 border-t-2 border-dashed border-[#E8CFA0] shadow-[0_0_8px_rgba(197,160,89,0.9)] transition-opacity duration-75"
          />
        </>
      )}

      {dragOverCanvas && (
        <div className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 rounded-full bg-[#1F1F1F]/85 px-3 py-1 text-[10px] font-semibold text-[#E8CFA0] shadow-lg backdrop-blur">
          Thả vào vị trí mong muốn trên bìa thiệp
        </div>
      )}

      {elements.map((el, layerIdx) => {
        const isSelected = interactive && selectedId === el.id;
        const isEditing = interactive && editingId === el.id;
        const isDraggingThis = draggingId === el.id;
        const isRotatingThis = rotatingInfo?.id === el.id;
        const placeToolbarBelow = el.y < 24;
        const resolvedOpacity =
          typeof el.opacity === "number"
            ? Math.max(0.2, Math.min(1, el.opacity))
            : 1;

        const resolvedZ =
          typeof el.zIndex === "number" ? el.zIndex : 10 + layerIdx;

        return (
          <div
            key={el.id}
            data-canvas-element="true"
            data-canvas-id={el.id}
            onDragStart={(e) => e.preventDefault()}
            onPointerDown={(e) => {
              if (isEditing) {
                e.stopPropagation();
                return;
              }
              handleElementPointerDown(e, el);
            }}
            onDoubleClick={(e) => {
              if (el.kind === "text" && interactive && !el.locked) {
                e.stopPropagation();
                startInlineEdit(el);
              }
            }}
            onContextMenu={(e) => {
              if (interactive) e.preventDefault();
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (interactive && selectedId !== el.id) {
                onSelect?.(el.id);
              }
            }}
            style={{
              left: `${el.x}%`,
              top: `${el.y}%`,
              zIndex: isDraggingThis ? 65 : resolvedZ,
              transform: `translate(-50%, -50%) scale(${el.scale}) rotate(${el.rotation}deg)`,
              touchAction: "pan-y",
            }}
            className={`group absolute select-none ${
              interactive
                ? el.locked
                  ? "pointer-events-auto cursor-default"
                  : isEditing
                    ? "pointer-events-auto cursor-text"
                    : isDraggingThis
                      ? "pointer-events-auto cursor-grabbing"
                      : "pointer-events-auto cursor-pointer"
                : "pointer-events-none"
            } ${
              isDraggingThis
                ? "rounded-xl ring-2 ring-[#C5A059] ring-offset-2 ring-offset-transparent"
                : isSelected
                  ? el.locked
                    ? "rounded-xl ring-2 ring-amber-400 ring-offset-2 ring-offset-transparent"
                    : "rounded-xl ring-2 ring-[#7C3AED] ring-offset-2 ring-offset-transparent"
                  : interactive
                    ? "rounded-xl hover:ring-1 hover:ring-dashed hover:ring-[#8B5CF6]"
                    : ""
            }`}
          >
            {isDraggingThis && (
              <div className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#1F1F1F]/95 px-2.5 py-0.5 text-[10px] font-semibold text-[#F5DFA9] shadow-lg">
                Đang kéo • Đưa sát mép để cuộn
              </div>
            )}

            {isRotatingThis && (
              <div className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 rounded-full bg-[#C5A059] px-2 py-0.5 text-[10px] font-bold text-[#141414] shadow">
                {rotatingInfo.angle}°
              </div>
            )}

            {isSelected && !isDraggingThis && (
              <>
                {/* Desktop Toolbar */}
                <div
                  className={`pointer-events-auto absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-[#1F1F1F]/95 px-2 py-1 text-[10px] font-semibold text-white shadow-xl sm:flex ${
                    placeToolbarBelow ? "top-full mt-2.5" : "-top-10"
                  }`}
                >
                  <GripHorizontal className="h-3 w-3 text-[#E8CFA0]" />

                  {el.locked ? (
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdateElement?.(el.id, { locked: false });
                      }}
                      className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-full bg-amber-400 px-2.5 text-[9px] font-bold text-[#141414]"
                      title="Mở khóa để kéo & sửa"
                    >
                      <Unlock className="h-2.5 w-2.5" /> Mở khóa
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          startElementDrag(el, e.clientX, e.clientY, null, {
                            immediate: true,
                            captureTarget: e.currentTarget,
                            pointerId: e.pointerId,
                          });
                        }}
                        onClick={(e) => e.stopPropagation()}
                        style={{ touchAction: "none" }}
                        className="inline-flex h-6 cursor-grab items-center gap-1 rounded-full bg-[#C5A059] px-2.5 text-[10px] font-bold text-[#141414] active:cursor-grabbing sm:h-5"
                        title="Giữ và kéo để di chuyển tự do"
                      >
                        <Move className="h-2.5 w-2.5" /> Kéo
                      </button>
                      {el.kind === "text" && onUpdateElement && (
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
                        </>
                      )}

                      {el.kind !== "text" && onUpdateElement && (
                        <button
                          type="button"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdateElement(el.id, { flipX: !el.flipX });
                          }}
                          className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded-full sm:h-5 sm:w-5 ${
                            el.flipX
                              ? "bg-[#C5A059] text-[#141414]"
                              : "bg-white/15 text-white hover:bg-white/30"
                          }`}
                          title="Lật ngang"
                        >
                          <FlipHorizontal2 className="h-3 w-3" />
                        </button>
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

                      {onUpdateElement && (
                        <>
                          <button
                            type="button"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              onUpdateElement(el.id, {
                                zIndex: Math.min(90, resolvedZ + 6),
                              });
                            }}
                            className="inline-flex h-6 cursor-pointer items-center gap-0.5 rounded-full bg-emerald-500/25 px-1.5 text-[9px] font-semibold text-emerald-200 hover:bg-emerald-500/45 sm:h-5"
                            title={`Nổi lên trên (lớp ${resolvedZ})`}
                          >
                            <ArrowUpToLine className="h-2.5 w-2.5" /> Nổi
                          </button>
                          <button
                            type="button"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              onUpdateElement(el.id, {
                                zIndex: Math.max(-20, resolvedZ - 6),
                              });
                            }}
                            className="inline-flex h-6 cursor-pointer items-center gap-0.5 rounded-full bg-sky-500/25 px-1.5 text-[9px] font-semibold text-sky-200 hover:bg-sky-500/45 sm:h-5"
                            title={`Chìm xuống dưới (lớp ${resolvedZ})`}
                          >
                            <ArrowDownToLine className="h-2.5 w-2.5" /> Chìm
                          </button>
                        </>
                      )}

                      {onDuplicateElement && (
                        <button
                          type="button"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => {
                            e.stopPropagation();
                            onDuplicateElement(el.id);
                          }}
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/15 text-[#E8CFA0] hover:bg-white/30 sm:h-5 sm:w-5"
                          title="Nhân bản phần tử"
                        >
                          <Copy className="h-2.5 w-2.5" />
                        </button>
                      )}

                      {onUpdateElement && (
                        <button
                          type="button"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdateElement(el.id, { locked: true });
                          }}
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white/85 hover:bg-white/30 sm:h-5 sm:w-5"
                          title="Khóa vị trí"
                        >
                          <Lock className="h-2.5 w-2.5" />
                        </button>
                      )}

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
                    </>
                  )}
                </div>

                {/* Mobile Drag Handle — chỉ kéo được khi chạm đúng nút này */}
                {!el.locked && !isEditing && (
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      startElementDrag(el, e.clientX, e.clientY, null, {
                        immediate: true,
                        captureTarget: e.currentTarget,
                        pointerId: e.pointerId,
                      });
                    }}
                    onClick={(e) => e.stopPropagation()}
                    style={{ touchAction: "none" }}
                    className="pointer-events-auto absolute -bottom-5 left-1/2 flex h-8 -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-[#C5A059] px-3 text-[11px] font-bold text-[#141414] shadow-lg active:scale-105 sm:hidden"
                    aria-label="Giữ và kéo để di chuyển"
                  >
                    <Move className="h-3.5 w-3.5" /> Kéo
                  </button>
                )}

                {/* Bottom-Left Direct Drag-to-Rotate Handle (Desktop) */}
                {!el.locked && (
                  <button
                    type="button"
                    onPointerDown={(e) => handleRotatePointerDown(e, el)}
                    onClick={(e) => e.stopPropagation()}
                    style={{ touchAction: "none" }}
                    title="Kéo xoay góc tự do"
                    className="pointer-events-auto absolute -bottom-3 -left-3 hidden h-7 w-7 cursor-grab items-center justify-center rounded-full border-2 border-[#7C3AED] bg-white text-[#7C3AED] shadow-lg active:cursor-grabbing sm:flex sm:-bottom-2 sm:-left-2 sm:h-5 sm:w-5"
                  >
                    <RotateCw className="h-3.5 w-3.5 sm:h-2.5 sm:w-2.5" />
                  </button>
                )}

                {/* Bottom-Right Corner Drag-to-Resize Handle (Desktop) */}
                {!el.locked && (
                  <button
                    type="button"
                    onPointerDown={(e) => handleResizePointerDown(e, el)}
                    onClick={(e) => e.stopPropagation()}
                    style={{ touchAction: "none" }}
                    title="Kéo góc để phóng to / thu nhỏ"
                    className="pointer-events-auto absolute -bottom-3 -right-3 hidden h-7 w-7 cursor-nwse-resize items-center justify-center rounded-full border-2 border-[#7C3AED] bg-white text-[#7C3AED] shadow-lg sm:flex sm:-bottom-2 sm:-right-2 sm:h-5 sm:w-5"
                  >
                    <Maximize2 className="h-3.5 w-3.5 sm:h-2.5 sm:w-2.5" />
                  </button>
                )}
              </>
            )}

            <div
              style={{
                opacity: resolvedOpacity,
                transform: el.flipX ? "scaleX(-1)" : undefined,
              }}
            >
              {el.kind === "sticker" &&
                (() => {
                  const svgSticker = getWeddingStickerById(el.content);
                  if (svgSticker) {
                    const isWideBadge = svgSticker.category === "genz";
                    return (
                      <img
                        src={svgSticker.dataUri}
                        alt={svgSticker.label}
                        draggable={false}
                        className={`${
                          isWideBadge ? "h-14 w-36" : "h-20 w-20"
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

              {el.kind === "text" &&
                (isEditing ? (
                  <input
                    type="text"
                    autoFocus
                    value={editingValue}
                    onChange={(e) => setEditingValue(e.target.value)}
                    onBlur={() => commitInlineEdit(el.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        commitInlineEdit(el.id);
                      } else if (e.key === "Escape") {
                        setEditingId(null);
                      }
                    }}
                    style={{
                      color: el.color || "#1F1F1F",
                      backgroundColor: el.transparentBg
                        ? "rgba(255,255,255,0.85)"
                        : el.bgColor || "rgba(255,255,255,0.95)",
                      fontWeight: el.fontWeight || "bold",
                      fontStyle: el.italic ? "italic" : "normal",
                      ...getFontStyle(el),
                    }}
                    className="min-w-[140px] rounded-full border-2 border-[#C5A059] px-3.5 py-1 text-center text-base outline-none shadow-lg sm:text-sm"
                  />
                ) : (
                  <div
                    style={{
                      color: el.color || "#1F1F1F",
                      backgroundColor: el.transparentBg
                        ? "transparent"
                        : el.bgColor || "rgba(255,255,255,0.9)",
                      fontWeight: el.fontWeight || "bold",
                      fontStyle: el.italic ? "italic" : "normal",
                      textShadow: el.transparentBg
                        ? "0 2px 10px rgba(0,0,0,0.42)"
                        : undefined,
                      ...getFontStyle(el),
                    }}
                    className={`whitespace-nowrap px-3.5 py-1 text-sm ${
                      el.transparentBg
                        ? ""
                        : "rounded-full shadow-md backdrop-blur-sm"
                    }`}
                  >
                    {el.content}
                  </div>
                ))}

              {el.kind === "image" && (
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
          </div>
        );
      })}
    </div>
  );
};
