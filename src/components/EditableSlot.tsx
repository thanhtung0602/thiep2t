import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpToLine,
  Move,
  MoveHorizontal,
  Pencil,
  RotateCw,
  Trash2,
} from 'lucide-react';
import { SubElementOverride } from '../types/wedding';
import { resolveCardFontCss } from '../utils/fontCatalog';
import { createDragAutoScroller } from '../utils/longPressDrag';
import { KineticTextBlock, KineticTextRole } from './KineticTextMotion';
import { parseCoupleNamePair, SmartCoupleNames } from './SmartCoupleNames';

function enhanceCoupleNameElement(node: React.ReactNode): {
  node: React.ReactNode;
  isSplitCouple: boolean;
} {
  if (!React.isValidElement<{ children?: React.ReactNode; className?: string }>(node)) {
    return { node, isSplitCouple: false };
  }
  const elProps = node.props;
  const cls = typeof elProps.className === 'string' ? elProps.className : '';
  const align: 'center' | 'left' | 'right' = /\btext-left\b/.test(cls)
    ? 'left'
    : /\btext-right\b/.test(cls)
      ? 'right'
      : 'center';

  if (typeof elProps.children === 'string') {
    const parsed = parseCoupleNamePair(elProps.children);
    if (parsed) {
      return {
        node: React.cloneElement(
          node,
          undefined,
          <SmartCoupleNames
            left={parsed.left}
            sep={parsed.sep}
            sepText={parsed.sep}
            right={parsed.right}
            align={align}
          />
        ),
        isSplitCouple: true,
      };
    }
    return { node, isSplitCouple: false };
  }

  const rawArr = React.Children.toArray(elProps.children).filter(
    (c) => !(typeof c === 'string' && c.trim() === '')
  );
  if (rawArr.length === 3 && typeof rawArr[0] === 'string' && typeof rawArr[2] === 'string') {
    const left = rawArr[0].trim();
    const right = rawArr[2].trim();
    let sepText = '';
    if (typeof rawArr[1] === 'string') {
      sepText = rawArr[1].trim();
    } else if (React.isValidElement<{ children?: React.ReactNode }>(rawArr[1])) {
      const inner = rawArr[1].props.children;
      if (typeof inner === 'string') sepText = inner.trim();
    }
    if (left && right && /^(&|♥|❤|囍|×|—|\+)$/.test(sepText)) {
      return {
        node: React.cloneElement(
          node,
          undefined,
          <SmartCoupleNames
            left={left}
            sep={rawArr[1]}
            sepText={sepText}
            right={right}
            align={align}
          />
        ),
        isSplitCouple: true,
      };
    }
  }

  return { node, isSplitCouple: false };
}

export interface SelectedSubElementMeta {
  slotId: string;
  label: string;
  defaultText?: string;
  editableText?: boolean;
  isAutoText?: boolean;
}

export interface SubElementControls {
  enabled: boolean;
  selectedSlotId: string | null;
  editingSlotId?: string | null;
  overrides: Record<string, SubElementOverride>;
  onSelect: (meta: SelectedSubElementMeta | null) => void;
  onSetEditingSlotId?: (slotId: string | null) => void;
  onUpdate: (slotId: string, patch: Partial<SubElementOverride>) => void;
  onReset: (slotId: string) => void;
}

interface EditableSlotProps {
  slotId: string;
  label: string;
  defaultText?: string;
  editableText?: boolean;
  controls?: SubElementControls;
  className?: string;
  inline?: boolean;
  children:
    | React.ReactNode
    | ((resolved: {
        text: string;
        color?: string;
        bgColor?: string;
      }) => React.ReactNode);
}

function snapAngle(deg: number): number {
  const normalized = (((deg + 180) % 360) + 360) % 360 - 180;
  for (const t of [0, 45, -45, 90, -90, 180, -180]) {
    if (Math.abs(normalized - t) <= 4) {
      return t === -180 ? 180 : t;
    }
  }
  return Math.round(normalized);
}

function getZoomScale(el: HTMLElement | null): number {
  const rootCard = el?.closest('[data-studio-card-root="true"]') as HTMLElement | null;
  if (rootCard && rootCard.offsetWidth > 0) {
    const ratio = rootCard.getBoundingClientRect().width / rootCard.offsetWidth;
    if (ratio > 0.1) return ratio;
  }
  return 1;
}

function buildTransform(x: number, y: number, s: number, r: number): string {
  return `translate3d(${x}px, ${y}px, 0) scale(${s}) rotate(${r}deg)`;
}

export const EditableSlot: React.FC<EditableSlotProps> = ({
  slotId,
  label,
  defaultText = '',
  editableText = false,
  controls,
  className = '',
  inline = true,
  children,
}) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const centerGuideRef = useRef<HTMLDivElement | null>(null);
  const angleBadgeRef = useRef<HTMLDivElement | null>(null);
  const inlineInputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [rotating, setRotating] = useState(false);
  const [resizingWidth, setResizingWidth] = useState<number | null>(null);
  const [localEditing, setLocalEditing] = useState(false);
  const [detectedText, setDetectedText] = useState('');
  const [autoEditable, setAutoEditable] = useState(false);

  const override = controls?.overrides?.[slotId];
  const isHidden = Boolean(override?.hidden);
  const isEnabled = Boolean(controls?.enabled);
  const isSelected = isEnabled && controls?.selectedSlotId === slotId;
  const effectiveEditableText = editableText || autoEditable;
  const effectiveDefaultText = defaultText || detectedText;
  const isInlineEditing =
    isEnabled &&
    effectiveEditableText &&
    (localEditing || (controls?.editingSlotId === slotId && isSelected));

  useEffect(() => {
    if (editableText || autoEditable || !contentRef.current || override?.text !== undefined) {
      return;
    }
    const hasImage = Boolean(contentRef.current.querySelector('img'));
    const txt = (contentRef.current.textContent || '').replace(/\s+/g, ' ').trim();
    if (!hasImage && txt.length > 0) {
      setAutoEditable(true);
      setDetectedText(txt);
    }
  }, [editableText, autoEditable, override?.text]);

  useEffect(() => {
    if (!isSelected && localEditing) {
      setLocalEditing(false);
    }
  }, [isSelected, localEditing]);

  useEffect(() => {
    if (isInlineEditing) {
      window.requestAnimationFrame(() => {
        inlineInputRef.current?.focus();
        inlineInputRef.current?.select();
      });
    }
  }, [isInlineEditing]);

  if (isHidden) {
    return null;
  }

  const offsetX = override?.offsetX || 0;
  const offsetY = override?.offsetY || 0;
  const scale = override?.scale ?? 1;
  const rotation = override?.rotation || 0;
  const resolvedText =
    override?.text !== undefined && override.text !== '' ? override.text : effectiveDefaultText;
  const rawInputValue = override?.text !== undefined ? override.text : effectiveDefaultText;
  const hasTransform = offsetX !== 0 || offsetY !== 0 || scale !== 1 || rotation !== 0;

  const fontCss = resolveCardFontCss(override?.fontFamily);
  const resolvedOpacity =
    typeof override?.opacity === 'number' ? Math.max(0.15, Math.min(1, override.opacity)) : undefined;

  const startInlineEdit = () => {
    if (!isEnabled || !effectiveEditableText || !controls) return;
    controls.onSelect({
      slotId,
      label,
      defaultText: effectiveDefaultText,
      editableText: effectiveEditableText,
    });
    setLocalEditing(true);
    controls.onSetEditingSlotId?.(slotId);
  };

  const stopInlineEdit = () => {
    setLocalEditing(false);
    if (controls?.editingSlotId === slotId) {
      controls.onSetEditingSlotId?.(null);
    }
  };

  const rawRenderedChildren =
    typeof children === 'function'
      ? children({
          text: resolvedText,
          color: override?.color,
          bgColor: override?.bgColor,
        })
      : override?.text !== undefined && override.text !== '' && React.isValidElement(children)
        ? React.cloneElement(children, undefined, override.text)
        : children;

  const isCoupleNameSlot =
    slotId === 'hero-names' ||
    slotId === 'hero-navy-fullnames' ||
    slotId === 'hero-vn-right-names' ||
    slotId.endsWith('-couple-names');

  const enhancedCouple = isCoupleNameSlot
    ? enhanceCoupleNameElement(rawRenderedChildren)
    : { node: rawRenderedChildren, isSplitCouple: false };
  const renderedChildren = enhancedCouple.node;

  const startSlotDrag = (
    startX: number,
    startY: number,
    options?: {
      immediate?: boolean;
      captureTarget?: HTMLElement | null;
      pointerId?: number;
      onTapNoMove?: () => void;
    }
  ) => {
    if (!controls) return;
    const node = wrapperRef.current;
    const baseOffsetX = offsetX;
    const baseOffsetY = offsetY;
    const zoomScale = getZoomScale(node);
    const immediate = options?.immediate ?? true;
    let liveX = baseOffsetX;
    let liveY = baseOffsetY;
    let moved = false;
    let rafId: number | null = null;

    if (options?.captureTarget && options.pointerId !== undefined) {
      try {
        options.captureTarget.setPointerCapture(options.pointerId);
      } catch {
        // Ignore capture errors
      }
    }

    if (immediate) {
      setDragging(true);
      if (node) node.style.willChange = 'transform';
    }

    const preventTouchScroll = (te: TouchEvent) => {
      if (te.cancelable) te.preventDefault();
    };

    const flushGpuTransform = () => {
      rafId = null;
      if (!node) return;
      node.style.transform = buildTransform(liveX, liveY, scale, rotation);
      if (centerGuideRef.current) {
        centerGuideRef.current.style.opacity = liveX === 0 ? '1' : '0';
      }
    };

    const applyPointer = (clientX: number, clientY: number) => {
      const scrollDeltaY = autoScroller.getScrollTop() - startScrollTop;
      const dx = (clientX - startX) / zoomScale;
      const dy = (clientY - startY + scrollDeltaY) / zoomScale;
      if (!moved && !immediate && Math.hypot(dx, dy) < 4) return;
      if (!moved) {
        moved = true;
        setDragging(true);
        if (node) node.style.willChange = 'transform';
      }
      let nextX = Math.max(-360, Math.min(360, Math.round(baseOffsetX + dx)));
      const nextY = Math.max(-900, Math.min(900, Math.round(baseOffsetY + dy)));
      if (Math.abs(nextX) <= 4) nextX = 0;
      liveX = nextX;
      liveY = nextY;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(flushGpuTransform);
      }
    };

    const autoScroller = createDragAutoScroller(node, (cx, cy) => {
      applyPointer(cx, cy);
    });
    const startScrollTop = autoScroller.getScrollTop();

    const handleMove = (mv: PointerEvent) => {
      autoScroller.updatePointer(mv.clientX, mv.clientY);
      applyPointer(mv.clientX, mv.clientY);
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
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (node) node.style.willChange = '';
      if (centerGuideRef.current) centerGuideRef.current.style.opacity = '0';
      setDragging(false);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleEnd);
      window.removeEventListener('pointercancel', handleEnd);
      window.removeEventListener('touchmove', preventTouchScroll);

      if (moved) {
        // Commit final position ONCE to React state (zero re-render stutter during drag!)
        controls.onUpdate(slotId, { offsetX: liveX, offsetY: liveY });
      } else {
        options?.onTapNoMove?.();
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
    window.addEventListener('touchmove', preventTouchScroll, { passive: false });
  };

  const handleDragHandleDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!isEnabled || !controls || isInlineEditing) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.stopPropagation();
    e.preventDefault();
    startSlotDrag(e.clientX, e.clientY, {
      immediate: true,
      captureTarget: e.currentTarget,
      pointerId: e.pointerId,
    });
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!isEnabled || !controls || isInlineEditing) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    const wasAlreadySelected = isSelected;
    let curDefaultText = effectiveDefaultText;
    let curEditable = effectiveEditableText;
    if (!curEditable && contentRef.current) {
      const hasImage = Boolean(contentRef.current.querySelector('img'));
      const txt = (contentRef.current.textContent || '').replace(/\s+/g, ' ').trim();
      if (!hasImage && txt.length > 0) {
        curEditable = true;
        curDefaultText = txt;
        setAutoEditable(true);
        setDetectedText(txt);
      }
    }

    // Desktop mouse OR already-selected non-text sticker (touchAction: none set BEFORE touchstart):
    // Drag immediately at 120fps with zero pointercancel!
    const isDirectDrag = e.pointerType === 'mouse' || (wasAlreadySelected && !curEditable);
    if (!isDirectDrag) {
      // Mobile touch on unselected slot or selected text:
      // ZERO listeners on pointerdown -> 100% native 120fps vertical scroll! Selection happens cleanly onClick.
      return;
    }

    e.stopPropagation();
    e.preventDefault();
    if (!wasAlreadySelected) {
      controls.onSelect({
        slotId,
        label,
        defaultText: curDefaultText,
        editableText: curEditable,
      });
    }
    startSlotDrag(e.clientX, e.clientY, {
      immediate: false,
      captureTarget: e.currentTarget as HTMLElement,
      pointerId: e.pointerId,
      onTapNoMove: wasAlreadySelected && curEditable ? startInlineEdit : undefined,
    });
  };

  const handleSlotClick = (e: React.MouseEvent) => {
    if (!isEnabled || !controls || isInlineEditing) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('[data-studio-chrome="true"], input, textarea, [data-image-asset]')) {
      return;
    }
    e.stopPropagation();

    let curDefaultText = effectiveDefaultText;
    let curEditable = effectiveEditableText;
    if (!curEditable && contentRef.current) {
      const hasImage = Boolean(contentRef.current.querySelector('img'));
      const txt = (contentRef.current.textContent || '').replace(/\s+/g, ' ').trim();
      if (!hasImage && txt.length > 0) {
        curEditable = true;
        curDefaultText = txt;
        setAutoEditable(true);
        setDetectedText(txt);
      }
    }

    if (!isSelected) {
      controls.onSelect({
        slotId,
        label,
        defaultText: curDefaultText,
        editableText: curEditable,
      });
    } else if (curEditable) {
      startInlineEdit();
    }
  };

  const handleCornerResizeDown = (e: React.PointerEvent) => {
    if (!isEnabled || !controls || !wrapperRef.current) return;
    e.stopPropagation();
    e.preventDefault();

    const node = wrapperRef.current;
    const rect = node.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const startDist = Math.max(16, Math.hypot(e.clientX - centerX, e.clientY - centerY));
    const baseScale = scale;
    let liveScale = baseScale;
    let rafId: number | null = null;
    node.style.willChange = 'transform';

    const preventTouchScroll = (te: TouchEvent) => {
      if (te.cancelable) te.preventDefault();
    };

    const flushScale = () => {
      rafId = null;
      node.style.transform = buildTransform(offsetX, offsetY, liveScale, rotation);
    };

    const handleMove = (mv: PointerEvent) => {
      const dist = Math.max(10, Math.hypot(mv.clientX - centerX, mv.clientY - centerY));
      liveScale = Math.max(
        0.45,
        Math.min(2.4, Math.round(baseScale * (dist / startDist) * 100) / 100)
      );
      if (rafId === null) {
        rafId = window.requestAnimationFrame(flushScale);
      }
    };

    const handleEnd = () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      node.style.willChange = '';
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleEnd);
      window.removeEventListener('pointercancel', handleEnd);
      window.removeEventListener('touchmove', preventTouchScroll);
      if (liveScale !== baseScale) {
        controls.onUpdate(slotId, { scale: liveScale });
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
    window.addEventListener('touchmove', preventTouchScroll, { passive: false });
  };

  const handleSideWidthDown = (side: 'left' | 'right', e: React.PointerEvent) => {
    if (!isEnabled || !controls || !contentRef.current) return;
    e.stopPropagation();
    e.preventDefault();

    const targetEl = contentRef.current;
    const zoomScale = getZoomScale(wrapperRef.current);
    const scaleDivisor = Math.max(0.45, scale);
    const startX = e.clientX;
    const rect = targetEl.getBoundingClientRect();
    const baseWidth = Math.max(
      80,
      Math.min(460, Math.round(override?.widthPx ?? rect.width / (zoomScale * scaleDivisor)))
    );
    const computedAlign = window.getComputedStyle(targetEl).textAlign;
    const isCentered = computedAlign === 'center' || !override?.textAlign;
    let liveWidth = baseWidth;
    let rafId: number | null = null;

    delete targetEl.dataset.studioSingleLine;
    targetEl.dataset.studioWidth = '1';
    targetEl.style.setProperty('--studio-width', `${liveWidth}px`);
    setResizingWidth(liveWidth);

    const preventTouchScroll = (te: TouchEvent) => {
      if (te.cancelable) te.preventDefault();
    };

    const flushWidth = () => {
      rafId = null;
      targetEl.style.setProperty('--studio-width', `${liveWidth}px`);
      setResizingWidth(liveWidth);
    };

    const handleMove = (mv: PointerEvent) => {
      const dx = (mv.clientX - startX) / (zoomScale * scaleDivisor);
      const signed = side === 'right' ? dx : -dx;
      const mult = isCentered ? 2 : 1;
      liveWidth = Math.max(80, Math.min(460, Math.round(baseWidth + signed * mult)));
      if (rafId === null) rafId = window.requestAnimationFrame(flushWidth);
    };

    const handleEnd = () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      setResizingWidth(null);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleEnd);
      window.removeEventListener('pointercancel', handleEnd);
      window.removeEventListener('touchmove', preventTouchScroll);
      controls.onUpdate(slotId, { widthPx: liveWidth, singleLine: false });
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
    window.addEventListener('touchmove', preventTouchScroll, { passive: false });
  };

  const handleRotateDown = (e: React.PointerEvent) => {
    if (!isEnabled || !controls || !wrapperRef.current) return;
    e.stopPropagation();
    e.preventDefault();

    const node = wrapperRef.current;
    const rect = node.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const startPointerAngle =
      (Math.atan2(e.clientY - centerY, e.clientX - centerX) * 180) / Math.PI;
    const baseRotation = rotation;
    let liveAngle = baseRotation;
    let rafId: number | null = null;
    node.style.willChange = 'transform';
    setRotating(true);

    const preventTouchScroll = (te: TouchEvent) => {
      if (te.cancelable) te.preventDefault();
    };

    const flushRotate = () => {
      rafId = null;
      node.style.transform = buildTransform(offsetX, offsetY, scale, liveAngle);
      if (angleBadgeRef.current) {
        angleBadgeRef.current.textContent = `${liveAngle}°`;
      }
    };

    const handleMove = (mv: PointerEvent) => {
      const currentAngle =
        (Math.atan2(mv.clientY - centerY, mv.clientX - centerX) * 180) / Math.PI;
      liveAngle = snapAngle(baseRotation + (currentAngle - startPointerAngle));
      if (rafId === null) {
        rafId = window.requestAnimationFrame(flushRotate);
      }
    };

    const handleEnd = () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      node.style.willChange = '';
      setRotating(false);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleEnd);
      window.removeEventListener('pointercancel', handleEnd);
      window.removeEventListener('touchmove', preventTouchScroll);
      if (liveAngle !== baseRotation) {
        controls.onUpdate(slotId, { rotation: liveAngle });
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
    window.addEventListener('touchmove', preventTouchScroll, { passive: false });
  };

  const transformStyle: React.CSSProperties = {
    ...(hasTransform
      ? {
          transform: buildTransform(offsetX, offsetY, scale, rotation),
        }
      : {}),
    ...(typeof override?.zIndex === 'number' ? { zIndex: override.zIndex } : {}),
    ...(isEnabled && !isInlineEditing
      ? { touchAction: isSelected && !effectiveEditableText ? 'none' : 'pan-y' }
      : {}),
  };

  const contentStyle: React.CSSProperties & Record<string, string | number | undefined> = {
    ...(override?.color ? { '--studio-color': override.color } : {}),
    ...(override?.bgColor
      ? {
          '--studio-bg': override.bgColor,
          borderRadius: '10px',
          padding: '2px 8px',
        }
      : {}),
    ...(fontCss ? { '--studio-font': fontCss } : {}),
    ...(override?.fontWeight
      ? { '--studio-weight': override.fontWeight === 'bold' ? '700' : '400' }
      : {}),
    ...(override?.textAlign ? { '--studio-align': override.textAlign } : {}),
    ...(!override?.singleLine && typeof override?.widthPx === 'number'
      ? { '--studio-width': `${Math.max(80, Math.min(460, Math.round(override.widthPx)))}px` }
      : {}),
    ...(typeof override?.letterSpacing === 'number'
      ? { '--studio-tracking': `${override.letterSpacing}em` }
      : {}),
    ...(resolvedOpacity !== undefined ? { opacity: resolvedOpacity } : {}),
  };
  const hasExpandedBox = Boolean(override?.singleLine || typeof override?.widthPx === 'number');

  const useMultiline = rawInputValue.length > 42 || rawInputValue.includes('\n');

  const kineticRole: KineticTextRole =
    isCoupleNameSlot
      ? 'hero-name'
      : /groom/i.test(slotId)
        ? 'groom-name'
        : /bride/i.test(slotId)
          ? 'bride-name'
          : /kicker|eyebrow|top|badge|tag|pass|masthead|emblem|lv|hp/i.test(slotId)
            ? 'eyebrow'
            : /title|headline|heading/i.test(slotId)
              ? 'heading'
              : /ribbon|skill|bounty|age|monogram/i.test(slotId)
                ? 'subheading'
                : 'detail';
  const kineticDelay =
    kineticRole === 'eyebrow'
      ? 0.04
      : kineticRole === 'heading'
        ? 0.1
        : kineticRole === 'hero-name' || kineticRole === 'groom-name'
          ? 0.14
          : kineticRole === 'bride-name'
            ? 0.22
            : 0.2;

  return (
    <div
      ref={wrapperRef}
      data-editable-slot={slotId}
      onDragStart={isEnabled ? (e) => e.preventDefault() : undefined}
      onPointerDown={isEnabled ? handlePointerDown : undefined}
      onDoubleClick={
        isEnabled && effectiveEditableText
          ? (e) => {
              e.stopPropagation();
              startInlineEdit();
            }
          : undefined
      }
      onClick={isEnabled ? handleSlotClick : undefined}
      onContextMenu={isEnabled ? (e) => e.preventDefault() : undefined}
      style={transformStyle}
      className={`${
        hasExpandedBox
          ? 'inline-block max-w-none'
          : inline
            ? 'inline-block max-w-full'
            : 'block w-full max-w-full'
      } relative ${
        isEnabled
          ? `pointer-events-auto ${
              isInlineEditing
                ? 'cursor-text'
                : dragging
                  ? 'cursor-grabbing select-none'
                  : 'cursor-pointer select-none'
            } ${
              dragging
                ? 'z-50 rounded-lg ring-2 ring-[#C5A059] ring-offset-2 ring-offset-transparent'
                : isSelected
                  ? 'z-40 rounded-lg ring-2 ring-[#7C3AED] ring-offset-2 ring-offset-transparent'
                  : 'rounded-lg transition-shadow hover:ring-1 hover:ring-dashed hover:ring-[#8B5CF6]'
            }`
          : ''
      } ${dragging ? 'z-50' : ''} ${className}`}
    >
      {dragging && (
        <div
          data-studio-chrome="true"
          className="pointer-events-none absolute -top-8 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#1F1F1F]/95 px-2.5 py-0.5 text-[10px] font-semibold text-[#F5DFA9] shadow-lg"
        >
          Đang kéo • Đưa sát mép để cuộn
        </div>
      )}
      {/* Subtle Center-Snap Guide when dragged back to horizontal center (toggled directly via ref for 0 re-renders!) */}
      {isEnabled && (
        <div
          ref={centerGuideRef}
          data-studio-chrome="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute -bottom-10 -top-10 left-1/2 z-50 w-px -translate-x-1/2 border-l border-dashed border-[#7C3AED] transition-opacity duration-75"
        />
      )}

      {/* Live Rotation Angle Pill (updated directly via ref at 120fps) */}
      {rotating && (
        <div
          ref={angleBadgeRef}
          data-studio-chrome="true"
          className="pointer-events-none absolute -top-9 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#7C3AED] px-2 py-0.5 text-[10px] font-bold text-white shadow-md"
        >
          {rotation}°
        </div>
      )}

      {/* Live Width Resize Pill */}
      {resizingWidth !== null && (
        <div
          data-studio-chrome="true"
          className="pointer-events-none absolute -top-9 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#7C3AED] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-md"
        >
          Rộng {resizingWidth}px
        </div>
      )}

      {/* Selection Bounding Box Chrome (Floating Mini Pill + Side Width Handles + 4 White Corner Handles + Bottom Rotate Handle) */}
      {isSelected && !isInlineEditing && !dragging && (
        <div data-studio-chrome="true" className="pointer-events-none absolute inset-0 z-50">
          {/* Quick Floating Pill Above Element — Dedicated touch-action:none Drag Handle for 120fps mobile dragging! */}
          {resizingWidth === null && (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="pointer-events-auto absolute -top-10 left-1/2 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-[#1E1B2E]/95 px-2 py-1 text-[10px] font-semibold text-white shadow-xl"
            >
              <button
                type="button"
                onPointerDown={handleDragHandleDown}
                onClick={(e) => e.stopPropagation()}
                style={{ touchAction: 'none' }}
                title="Giữ và kéo nút này để di chuyển mượt mọi hướng"
                className="inline-flex h-6 cursor-grab items-center gap-1 rounded-full bg-[#C5A059] px-2.5 text-[10px] font-bold text-[#141414] shadow-xs active:cursor-grabbing"
              >
                <Move className="h-3 w-3" />
                <span>Kéo</span>
              </button>
              {effectiveEditableText && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    startInlineEdit();
                  }}
                  className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-full bg-[#7C3AED] px-2.5 text-[10px] font-semibold text-white hover:bg-[#6D28D9]"
                >
                  <Pencil className="h-2.5 w-2.5" />
                  <span>Sửa chữ</span>
                </button>
              )}
              {effectiveEditableText && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    controls?.onUpdate(slotId, {
                      singleLine: !override?.singleLine,
                      widthPx: undefined,
                    });
                  }}
                  title={
                    override?.singleLine
                      ? 'Cho phép tự xuống dòng lại'
                      : 'Kéo chữ thành 1 dòng thẳng hàng (không xuống dòng)'
                  }
                  className={`inline-flex h-6 cursor-pointer items-center gap-1 rounded-full px-2 text-[10px] font-semibold transition-colors ${
                    override?.singleLine
                      ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                      : 'bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  <MoveHorizontal className="h-2.5 w-2.5" />
                  <span>1 dòng</span>
                </button>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  const curZ = typeof override?.zIndex === 'number' ? override.zIndex : 20;
                  controls?.onUpdate(slotId, { zIndex: Math.min(90, curZ + 6) });
                }}
                className="inline-flex h-6 cursor-pointer items-center gap-0.5 rounded-full bg-emerald-500/25 px-2 text-[10px] font-semibold text-emerald-200 hover:bg-emerald-500/45"
                title="Nổi lên trên các phần tử khác"
              >
                <ArrowUpToLine className="h-2.5 w-2.5" />
                <span>Nổi</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  const curZ = typeof override?.zIndex === 'number' ? override.zIndex : 20;
                  controls?.onUpdate(slotId, { zIndex: Math.max(-20, curZ - 6) });
                }}
                className="inline-flex h-6 cursor-pointer items-center gap-0.5 rounded-full bg-sky-500/25 px-2 text-[10px] font-semibold text-sky-200 hover:bg-sky-500/45"
                title="Chìm xuống dưới các phần tử khác"
              >
                <ArrowDownToLine className="h-2.5 w-2.5" />
                <span>Chìm</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  controls?.onUpdate(slotId, { hidden: true });
                  controls?.onSelect(null);
                }}
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/15 text-rose-300 hover:bg-rose-500 hover:text-white"
                title="Ẩn phần tử này"
              >
                <Trash2 className="h-2.5 w-2.5" />
              </button>
            </div>
          )}

          {/* Left & Right Canva-style Horizontal Width Drag Handles (for text slots) */}
          {effectiveEditableText && (
            <>
              <button
                type="button"
                onPointerDown={(e) => handleSideWidthDown('left', e)}
                onClick={(e) => e.stopPropagation()}
                style={{ touchAction: 'none' }}
                title="Kéo ngang để mở rộng thành 1 dòng hoặc thu hẹp dòng chữ"
                className="pointer-events-auto absolute -left-1.5 top-1/2 h-6 w-2 -translate-y-1/2 cursor-ew-resize rounded-full border-[1.5px] border-[#7C3AED] bg-white shadow-md transition-transform hover:scale-x-125 hover:bg-[#F5F3FF]"
              />
              <button
                type="button"
                onPointerDown={(e) => handleSideWidthDown('right', e)}
                onClick={(e) => e.stopPropagation()}
                style={{ touchAction: 'none' }}
                title="Kéo ngang để mở rộng thành 1 dòng hoặc thu hẹp dòng chữ"
                className="pointer-events-auto absolute -right-1.5 top-1/2 h-6 w-2 -translate-y-1/2 cursor-ew-resize rounded-full border-[1.5px] border-[#7C3AED] bg-white shadow-md transition-transform hover:scale-x-125 hover:bg-[#F5F3FF]"
              />
            </>
          )}

          {/* 4 White Circular Corner Resize Handles */}
          {(
            [
              '-top-2 -left-2 cursor-nwse-resize',
              '-top-2 -right-2 cursor-nesw-resize',
              '-bottom-2 -left-2 cursor-nesw-resize',
              '-bottom-2 -right-2 cursor-nwse-resize',
            ] as const
          ).map((posClass, idx) => (
            <button
              key={idx}
              type="button"
              onPointerDown={handleCornerResizeDown}
              onClick={(e) => e.stopPropagation()}
              style={{ touchAction: 'none' }}
              title="Kéo góc để phóng to / thu nhỏ"
              className={`pointer-events-auto absolute ${posClass} h-3.5 w-3.5 rounded-full border-2 border-[#7C3AED] bg-white shadow-md transition-transform hover:scale-125`}
            />
          ))}

          {/* Bottom Rotation Handle */}
          <button
            type="button"
            onPointerDown={handleRotateDown}
            onClick={(e) => e.stopPropagation()}
            style={{ touchAction: 'none' }}
            title="Kéo để xoay tự do"
            className="pointer-events-auto absolute -bottom-8 left-1/2 flex h-6 w-6 -translate-x-1/2 cursor-grab items-center justify-center rounded-full border border-[#7C3AED]/45 bg-white text-[#7C3AED] shadow-md hover:bg-[#7C3AED] hover:text-white active:cursor-grabbing"
          >
            <RotateCw className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* Direct Inline Text Editor OR Styled Content */}
      {isInlineEditing ? (
        <div
          data-studio-chrome="true"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className="relative z-50 min-w-[140px]"
        >
          {useMultiline ? (
            <textarea
              ref={inlineInputRef as React.RefObject<HTMLTextAreaElement>}
              rows={2}
              value={rawInputValue}
              onChange={(e) => controls?.onUpdate(slotId, { text: e.target.value })}
              onBlur={stopInlineEdit}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault();
                  stopInlineEdit();
                }
              }}
              style={{
                fontFamily: fontCss,
                color: '#1F1F1F',
              }}
              className="w-full min-w-[190px] rounded-xl border-2 border-[#7C3AED] bg-white/95 px-2.5 py-1.5 text-center text-sm font-semibold shadow-xl outline-none"
            />
          ) : (
            <input
              ref={inlineInputRef as React.RefObject<HTMLInputElement>}
              type="text"
              value={rawInputValue}
              onChange={(e) => controls?.onUpdate(slotId, { text: e.target.value })}
              onBlur={stopInlineEdit}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === 'Escape') {
                  e.preventDefault();
                  stopInlineEdit();
                }
              }}
              style={{
                fontFamily: fontCss,
                color: '#1F1F1F',
              }}
              className="w-full min-w-[150px] rounded-xl border-2 border-[#7C3AED] bg-white/95 px-2.5 py-1 text-center text-sm font-semibold shadow-xl outline-none"
            />
          )}
        </div>
      ) : (
        <div
          ref={contentRef}
          data-editable-content="true"
          data-studio-color={override?.color ? '1' : undefined}
          data-studio-bg={override?.bgColor ? '1' : undefined}
          data-studio-font={fontCss ? '1' : undefined}
          data-studio-weight={override?.fontWeight ? '1' : undefined}
          data-studio-italic={override?.italic ? '1' : undefined}
          data-studio-underline={override?.underline ? '1' : undefined}
          data-studio-align={override?.textAlign ? '1' : undefined}
          data-studio-single-line={override?.singleLine ? '1' : undefined}
          data-studio-width={
            !override?.singleLine && typeof override?.widthPx === 'number' ? '1' : undefined
          }
          data-studio-tracking={typeof override?.letterSpacing === 'number' ? '1' : undefined}
          style={contentStyle}
          className={
            hasExpandedBox
              ? 'mx-auto inline-block max-w-none'
              : inline
                ? 'inline-block max-w-full'
                : 'block w-full max-w-full'
          }
        >
          {isSelected || dragging || rotating ? (
            renderedChildren
          ) : (
            <KineticTextBlock
              role={kineticRole}
              delay={kineticDelay}
              inline={inline}
              skipLivingWrapper={enhancedCouple.isSplitCouple}
            >
              {renderedChildren}
            </KineticTextBlock>
          )}
        </div>
      )}
    </div>
  );
};
