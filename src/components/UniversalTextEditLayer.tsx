import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Move, MoveHorizontal, Pencil, RotateCw, Trash2 } from 'lucide-react';
import { SubElementOverride } from '../types/wedding';
import { resolveCardFontCss } from '../utils/fontCatalog';
import { createDragAutoScroller } from '../utils/longPressDrag';
import { SubElementControls } from './EditableSlot';

const ALLOWED_TEXT_TAGS = new Set([
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'P',
  'SPAN',
  'A',
  'BUTTON',
  'LABEL',
  'LI',
  'DIV',
  'STRONG',
  'EM',
  'SMALL',
  'TIME',
  'BLOCKQUOTE',
]);

const IGNORE_ANCESTOR_SELECTOR =
  '[data-editable-slot], [data-canvas-element="true"], [data-block-control="true"], [data-studio-ignore="true"], [data-studio-overlay="true"], [data-studio-chrome="true"], [data-image-asset]';

function getDirectTextNodes(el: HTMLElement): Text[] {
  const nodes: Text[] = [];
  for (let i = 0; i < el.childNodes.length; i++) {
    const child = el.childNodes[i];
    if (child.nodeType === Node.TEXT_NODE) {
      nodes.push(child as Text);
    }
  }
  return nodes;
}

export function getElementDirectText(el: HTMLElement): string {
  const nodes = getDirectTextNodes(el);
  const joined = nodes
    .map((n) => n.nodeValue || '')
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
  return joined;
}

function setElementDirectText(el: HTMLElement, nextText: string) {
  const nodes = getDirectTextNodes(el);
  const primary = nodes.find((n) => (n.nodeValue || '').trim().length > 0) || nodes[0];
  if (primary) {
    const hasLeadingIcon =
      primary.previousSibling &&
      primary.previousSibling.nodeType === Node.ELEMENT_NODE &&
      (primary.previousSibling as HTMLElement).tagName === 'SVG';
    primary.nodeValue = hasLeadingIcon && nextText && !nextText.startsWith(' ') ? ` ${nextText}` : nextText;
    for (const other of nodes) {
      if (other !== primary && (other.nodeValue || '').trim().length > 0) {
        other.nodeValue = '';
      }
    }
  } else {
    el.appendChild(document.createTextNode(nextText));
  }
}

export function isEligibleAutoTextElement(el: HTMLElement): boolean {
  if (!ALLOWED_TEXT_TAGS.has(el.tagName)) return false;
  if (el.closest(IGNORE_ANCESTOR_SELECTOR)) return false;
  if (el.dataset.studioOrigText !== undefined) return true;
  const text = getElementDirectText(el);
  return text.length > 0;
}

export function findAutoTextTarget(
  root: HTMLElement,
  rawTarget: EventTarget | null
): HTMLElement | null {
  if (!(rawTarget instanceof Node)) return null;
  let cur: HTMLElement | null =
    rawTarget instanceof HTMLElement ? rawTarget : rawTarget.parentElement;

  if (!cur || !root.contains(cur)) return null;
  if (
    cur.closest(
      `${IGNORE_ANCESTOR_SELECTOR}, input, textarea, select, option`
    )
  ) {
    return null;
  }

  while (cur && cur !== root) {
    if (isEligibleAutoTextElement(cur)) {
      return cur;
    }
    cur = cur.parentElement;
  }
  return null;
}

function escapeCssAttrValue(raw: string): string {
  if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
    return CSS.escape(raw);
  }
  return raw.replace(/["\\]/g, '\\$&');
}

function getScopedCandidates(
  root: HTMLElement,
  secEl: HTMLElement | null,
  tag: string
): HTMLElement[] {
  const safeTag = tag.trim().toLowerCase();
  if (!safeTag || !ALLOWED_TEXT_TAGS.has(safeTag.toUpperCase())) {
    return [];
  }
  const scope = secEl && root.contains(secEl) ? secEl : root;
  let raw: HTMLElement[] = [];
  try {
    raw = Array.from(scope.querySelectorAll(safeTag)) as HTMLElement[];
  } catch {
    return [];
  }
  return raw.filter((cand) => {
    if (!isEligibleAutoTextElement(cand)) return false;
    const candSec = cand.closest('[data-card-section]') as HTMLElement | null;
    const normalizedCandSec = candSec && root.contains(candSec) ? candSec : null;
    return normalizedCandSec === (secEl && root.contains(secEl) ? secEl : null);
  });
}

export function computeAutoTextSlotId(root: HTMLElement, el: HTMLElement): string | null {
  const secEl = el.closest('[data-card-section]') as HTMLElement | null;
  const validSec = secEl && root.contains(secEl) ? secEl : null;
  const secKey = validSec ? validSec.getAttribute('data-card-section') || 'root' : 'root';
  const tag = el.tagName.toLowerCase();
  const candidates = getScopedCandidates(root, validSec, tag);
  const idx = candidates.indexOf(el);
  if (idx < 0) return null;
  return `auto:${secKey}:${tag}:${idx}`;
}

export function resolveAutoTextElements(root: HTMLElement, slotId: string): HTMLElement[] {
  if (!slotId.startsWith('auto:')) return [];
  const parts = slotId.split(':');
  if (parts.length !== 4) return [];
  const secKey = parts[1];
  const tag = parts[2].trim().toLowerCase();
  const idx = Number(parts[3]);
  if (!secKey || !ALLOWED_TEXT_TAGS.has(tag.toUpperCase()) || !Number.isInteger(idx) || idx < 0) {
    return [];
  }

  if (secKey === 'root') {
    const candidates = getScopedCandidates(root, null, tag);
    return candidates[idx] ? [candidates[idx]] : [];
  }

  let sections: HTMLElement[] = [];
  try {
    sections = Array.from(
      root.querySelectorAll(`[data-card-section="${escapeCssAttrValue(secKey)}"]`)
    ) as HTMLElement[];
  } catch {
    return [];
  }
  if (sections.length === 0) return [];

  const matched: HTMLElement[] = [];
  for (const secEl of sections) {
    const candidates = getScopedCandidates(root, secEl, tag);
    if (candidates[idx]) {
      matched.push(candidates[idx]);
    }
  }
  return matched;
}

export function resolveAutoTextElement(root: HTMLElement, slotId: string): HTMLElement | null {
  return resolveAutoTextElements(root, slotId)[0] || null;
}

function resetAutoElementDom(el: HTMLElement, restoreText = true) {
  if (restoreText && el.dataset.studioTextOverridden === '1' && el.dataset.studioOrigText !== undefined) {
    setElementDirectText(el, el.dataset.studioOrigText);
  }
  delete el.dataset.studioTextOverridden;
  delete el.dataset.studioOrigText;
  delete el.dataset.studioAutoId;
  delete el.dataset.studioColor;
  delete el.dataset.studioBg;
  delete el.dataset.studioFont;
  delete el.dataset.studioWeight;
  delete el.dataset.studioItalic;
  delete el.dataset.studioUnderline;
  delete el.dataset.studioAlign;
  delete el.dataset.studioSingleLine;
  delete el.dataset.studioWidth;
  delete el.dataset.studioTracking;

  el.style.removeProperty('--studio-color');
  el.style.removeProperty('--studio-bg');
  el.style.removeProperty('--studio-font');
  el.style.removeProperty('--studio-weight');
  el.style.removeProperty('--studio-align');
  el.style.removeProperty('--studio-width');
  el.style.removeProperty('--studio-tracking');
  el.style.removeProperty('transform');
  el.style.removeProperty('opacity');
  if (el.dataset.studioPrevDisplay !== undefined) {
    el.style.display = el.dataset.studioPrevDisplay;
    delete el.dataset.studioPrevDisplay;
  } else {
    el.style.removeProperty('display');
  }
  if (el.dataset.studioAddedBgPad === '1') {
    el.style.removeProperty('border-radius');
    el.style.removeProperty('padding');
    delete el.dataset.studioAddedBgPad;
  }
}

function applyAutoOverrideToDom(
  el: HTMLElement,
  slotId: string,
  ov: SubElementOverride,
  syncKeyChanged = false
) {
  el.dataset.studioAutoId = slotId;

  // Text content — only capture/restore studioOrigText when an explicit text override was applied,
  // and never clobber freshly-synced React props (e.g. updated groom/bride names) when syncKey changes!
  if (ov.text !== undefined) {
    if (el.dataset.studioOrigText === undefined) {
      el.dataset.studioOrigText = getElementDirectText(el);
    }
    el.dataset.studioTextOverridden = '1';
    const desired = ov.text;
    if (getElementDirectText(el) !== desired) {
      setElementDirectText(el, desired);
    }
  } else {
    if (!syncKeyChanged && el.dataset.studioTextOverridden === '1' && el.dataset.studioOrigText !== undefined) {
      if (getElementDirectText(el) !== el.dataset.studioOrigText) {
        setElementDirectText(el, el.dataset.studioOrigText);
      }
    }
    delete el.dataset.studioTextOverridden;
    delete el.dataset.studioOrigText;
  }

  // Hidden / display
  if (ov.hidden) {
    if (el.dataset.studioPrevDisplay === undefined) {
      el.dataset.studioPrevDisplay = el.style.display || '';
    }
    el.style.display = 'none';
  } else {
    if (el.dataset.studioPrevDisplay !== undefined) {
      el.style.display = el.dataset.studioPrevDisplay;
      delete el.dataset.studioPrevDisplay;
    }
    const offsetX = ov.offsetX || 0;
    const offsetY = ov.offsetY || 0;
    const scale = ov.scale ?? 1;
    const rotation = ov.rotation || 0;
    const hasTransform = offsetX !== 0 || offsetY !== 0 || scale !== 1 || rotation !== 0;
    const needsBoxDisplay = hasTransform || Boolean(ov.singleLine) || typeof ov.widthPx === 'number';

    if (needsBoxDisplay) {
      const computedDisplay = window.getComputedStyle(el).display;
      if (computedDisplay === 'inline') {
        if (el.dataset.studioPrevDisplay === undefined) {
          el.dataset.studioPrevDisplay = el.style.display || '';
        }
        el.style.display = 'inline-block';
      }
    }
    if (hasTransform) {
      el.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0) scale(${scale}) rotate(${rotation}deg)`;
    } else {
      el.style.removeProperty('transform');
    }
  }

  // Color
  if (ov.color) {
    el.dataset.studioColor = '1';
    el.style.setProperty('--studio-color', ov.color);
  } else {
    delete el.dataset.studioColor;
    el.style.removeProperty('--studio-color');
  }

  // Background
  if (ov.bgColor) {
    el.dataset.studioBg = '1';
    el.style.setProperty('--studio-bg', ov.bgColor);
    el.style.borderRadius = '8px';
    el.style.padding = '2px 8px';
    el.dataset.studioAddedBgPad = '1';
  } else {
    delete el.dataset.studioBg;
    el.style.removeProperty('--studio-bg');
    if (el.dataset.studioAddedBgPad === '1') {
      el.style.removeProperty('border-radius');
      el.style.removeProperty('padding');
      delete el.dataset.studioAddedBgPad;
    }
  }

  // Font family
  const fontCss = resolveCardFontCss(ov.fontFamily);
  if (fontCss) {
    el.dataset.studioFont = '1';
    el.style.setProperty('--studio-font', fontCss);
  } else {
    delete el.dataset.studioFont;
    el.style.removeProperty('--studio-font');
  }

  // Weight
  if (ov.fontWeight) {
    el.dataset.studioWeight = '1';
    el.style.setProperty('--studio-weight', ov.fontWeight === 'bold' ? '700' : '400');
  } else {
    delete el.dataset.studioWeight;
    el.style.removeProperty('--studio-weight');
  }

  // Italic
  if (ov.italic) {
    el.dataset.studioItalic = '1';
  } else {
    delete el.dataset.studioItalic;
  }

  // Underline
  if (ov.underline) {
    el.dataset.studioUnderline = '1';
  } else {
    delete el.dataset.studioUnderline;
  }

  // Text Align
  if (ov.textAlign) {
    el.dataset.studioAlign = '1';
    el.style.setProperty('--studio-align', ov.textAlign);
  } else {
    delete el.dataset.studioAlign;
    el.style.removeProperty('--studio-align');
  }

  // Single-line / Custom box width
  if (ov.singleLine) {
    el.dataset.studioSingleLine = '1';
    delete el.dataset.studioWidth;
    el.style.removeProperty('--studio-width');
  } else if (typeof ov.widthPx === 'number' && Number.isFinite(ov.widthPx)) {
    delete el.dataset.studioSingleLine;
    el.dataset.studioWidth = '1';
    el.style.setProperty('--studio-width', `${Math.max(80, Math.min(460, Math.round(ov.widthPx)))}px`);
  } else {
    delete el.dataset.studioSingleLine;
    delete el.dataset.studioWidth;
    el.style.removeProperty('--studio-width');
  }

  // Custom letter-spacing
  if (typeof ov.letterSpacing === 'number' && Number.isFinite(ov.letterSpacing)) {
    el.dataset.studioTracking = '1';
    el.style.setProperty('--studio-tracking', `${ov.letterSpacing}em`);
  } else {
    delete el.dataset.studioTracking;
    el.style.removeProperty('--studio-tracking');
  }

  // Opacity
  if (typeof ov.opacity === 'number' && ov.opacity < 1) {
    el.style.opacity = String(Math.max(0.15, Math.min(1, ov.opacity)));
  } else {
    el.style.removeProperty('opacity');
  }
}

/**
 * Syncs all `auto:*` text overrides into the real card DOM on BOTH Studio preview AND live `/cuoi/:slug` cards.
 */
export function useAutoTextSync(
  rootRef: React.RefObject<HTMLDivElement | null>,
  overrides: Record<string, SubElementOverride> | undefined,
  syncKey: string
) {
  const prevSyncKeyRef = useRef(syncKey);
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const syncKeyChanged = prevSyncKeyRef.current !== syncKey;
    prevSyncKeyRef.current = syncKey;
    const map = overrides || {};

    // Restore any previously modified elements whose override was deleted/reset
    // (skip restoring old studioOrigText if syncKey changed because React already painted fresh props!)
    const prevTouched = Array.from(root.querySelectorAll('[data-studio-auto-id]')) as HTMLElement[];
    for (const el of prevTouched) {
      const id = el.dataset.studioAutoId;
      if (!id || !map[id]) {
        resetAutoElementDom(el, !syncKeyChanged);
      }
    }

    // Apply all current `auto:*` overrides across all matching sections
    for (const [slotId, ov] of Object.entries(map)) {
      if (!slotId.startsWith('auto:') || !ov) continue;
      const els = resolveAutoTextElements(root, slotId);
      for (const el of els) {
        applyAutoOverrideToDom(el, slotId, ov, syncKeyChanged);
      }
    }
  }, [rootRef, overrides, syncKey]);
}

function getZoomScale(root: HTMLElement): number {
  if (root.offsetWidth > 0) {
    const ratio = root.getBoundingClientRect().width / root.offsetWidth;
    if (ratio > 0.1) return ratio;
  }
  return 1;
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

interface OverlayBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

function measureRelativeBox(root: HTMLElement, el: HTMLElement): OverlayBox | null {
  const rootRect = root.getBoundingClientRect();
  const elRect = el.getBoundingClientRect();
  if (elRect.width === 0 && elRect.height === 0) return null;
  const zoom = getZoomScale(root);
  return {
    left: (elRect.left - rootRect.left) / zoom,
    top: (elRect.top - rootRect.top) / zoom,
    width: elRect.width / zoom,
    height: elRect.height / zoom,
  };
}

function buildReadableLabel(el: HTMLElement, text: string): string {
  const snippet = text.trim().slice(0, 24);
  if (snippet) return snippet.length < text.trim().length ? `${snippet}…` : snippet;
  const tagMap: Record<string, string> = {
    H1: 'Tiêu đề chính',
    H2: 'Tiêu đề mục',
    H3: 'Tiêu đề phụ',
    P: 'Đoạn văn',
    BUTTON: 'Nút bấm',
    A: 'Liên kết',
  };
  return tagMap[el.tagName] || 'Dòng chữ';
}

interface UniversalTextEditLayerProps {
  rootRef: React.RefObject<HTMLDivElement | null>;
  controls?: SubElementControls;
  syncKey: string;
}

export const UniversalTextEditLayer: React.FC<UniversalTextEditLayerProps> = ({
  rootRef,
  controls,
  syncKey,
}) => {
  const enabled = Boolean(controls?.enabled);
  const selectedSlotId = controls?.selectedSlotId || null;
  const isAutoSelected = Boolean(enabled && selectedSlotId && selectedSlotId.startsWith('auto:'));
  const editingSlotId = controls?.editingSlotId || null;
  const isInlineEditing = Boolean(isAutoSelected && editingSlotId === selectedSlotId);

  const [hoverBox, setHoverBox] = useState<OverlayBox | null>(null);
  const [selectedBox, setSelectedBox] = useState<OverlayBox | null>(null);
  const [dragging, setDragging] = useState(false);
  const [snappedCenter, setSnappedCenter] = useState(false);
  const [rotatingAngle, setRotatingAngle] = useState<number | null>(null);
  const [resizingWidth, setResizingWidth] = useState<number | null>(null);
  const [inlineDraft, setInlineDraft] = useState('');

  const inlineInputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const selectedBoxRef = useRef<HTMLDivElement | null>(null);
  const hoveredElRef = useRef<HTMLElement | null>(null);
  const lastHandledDownAtRef = useRef<number>(0);
  const tapCleanupRef = useRef<(() => void) | null>(null);
  const activeGestureCleanupRef = useRef<(() => void) | null>(null);
  const controlsRef = useRef(controls);
  controlsRef.current = controls;

  useEffect(() => {
    return () => {
      tapCleanupRef.current?.();
      tapCleanupRef.current = null;
      activeGestureCleanupRef.current?.();
      activeGestureCleanupRef.current = null;
    };
  }, []);

  const refreshSelectedBox = useCallback(() => {
    const root = rootRef.current;
    if (!root || !isAutoSelected || !selectedSlotId) {
      setSelectedBox(null);
      return;
    }
    const el = resolveAutoTextElement(root, selectedSlotId);
    if (!el || controls?.overrides?.[selectedSlotId]?.hidden) {
      setSelectedBox(null);
      return;
    }
    setSelectedBox(measureRelativeBox(root, el));
  }, [rootRef, isAutoSelected, selectedSlotId, controls?.overrides]);

  useLayoutEffect(() => {
    refreshSelectedBox();
  }, [refreshSelectedBox, syncKey]);

  useEffect(() => {
    if (!isAutoSelected) return;
    const onResizeOrScroll = () => refreshSelectedBox();
    window.addEventListener('resize', onResizeOrScroll);
    const raf = window.requestAnimationFrame(refreshSelectedBox);
    return () => {
      window.removeEventListener('resize', onResizeOrScroll);
      window.cancelAnimationFrame(raf);
    };
  }, [isAutoSelected, refreshSelectedBox]);

  // Sync draft text when entering inline editing
  useEffect(() => {
    if (!isInlineEditing || !selectedSlotId || !rootRef.current) return;
    const ov = controls?.overrides?.[selectedSlotId];
    const el = resolveAutoTextElement(rootRef.current, selectedSlotId);
    const currentText =
      ov?.text !== undefined
        ? ov.text
        : el?.dataset.studioOrigText ?? (el ? getElementDirectText(el) : '');
    setInlineDraft(currentText);
    window.requestAnimationFrame(() => {
      inlineInputRef.current?.focus();
      inlineInputRef.current?.select();
    });
  }, [isInlineEditing, selectedSlotId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Delegated capture listeners on the card root: desktop hover/drag + zero-overhead mobile click-to-select
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !enabled) {
      setHoverBox(null);
      return;
    }

    const supportsHover =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let hoverRafId: number | null = null;
    let scrollClearTimer: number | null = null;
    let isScrolling = false;

    const handleScrollPauseHover = () => {
      isScrolling = true;
      if (hoveredElRef.current !== null) {
        hoveredElRef.current = null;
        setHoverBox(null);
      }
      if (scrollClearTimer !== null) window.clearTimeout(scrollClearTimer);
      scrollClearTimer = window.setTimeout(() => {
        isScrolling = false;
        scrollClearTimer = null;
      }, 160);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || isScrolling) return;
      const targetEl = findAutoTextTarget(root, e.target);
      if (!targetEl) {
        if (hoveredElRef.current !== null) {
          hoveredElRef.current = null;
          setHoverBox(null);
        }
        return;
      }
      // Only re-measure & trigger state update when hovering onto a DIFFERENT element (zero per-pixel layout thrash!)
      if (hoveredElRef.current === targetEl) return;
      hoveredElRef.current = targetEl;
      if (hoverRafId !== null) window.cancelAnimationFrame(hoverRafId);
      hoverRafId = window.requestAnimationFrame(() => {
        hoverRafId = null;
        if (isScrolling || hoveredElRef.current !== targetEl) return;
        setHoverBox(measureRelativeBox(root, targetEl));
      });
    };

    const handlePointerLeave = () => {
      hoveredElRef.current = null;
      setHoverBox(null);
    };

    const handlePointerDownCapture = (e: PointerEvent) => {
      // Mobile touch: DO NOTHING on pointerdown! Zero listeners, zero stopPropagation -> 100% native 120fps scroll!
      // Mobile tap selection happens cleanly in handleClickCapture (browser never fires click after a scroll swipe).
      if (e.pointerType !== 'mouse') return;
      if (e.button !== 0) return;
      const ctrl = controlsRef.current;
      if (!ctrl?.enabled) return;

      const targetEl = findAutoTextTarget(root, e.target);
      if (!targetEl) return;

      const slotId = computeAutoTextSlotId(root, targetEl);
      if (!slotId) return;

      e.stopPropagation();
      e.preventDefault();
      const wasAlreadySelected = ctrl.selectedSlotId === slotId;
      const origText = targetEl.dataset.studioOrigText ?? getElementDirectText(targetEl);
      const label = buildReadableLabel(targetEl, origText);

      lastHandledDownAtRef.current = Date.now();
      if (!wasAlreadySelected) {
        ctrl.onSelect({
          slotId,
          label,
          defaultText: origText,
          editableText: true,
          isAutoText: true,
        });
      }
      const currentOv = ctrl.overrides?.[slotId];
      const baseOffsetX = currentOv?.offsetX || 0;
      const baseOffsetY = currentOv?.offsetY || 0;
      const baseScale = currentOv?.scale ?? 1;
      const baseRot = currentOv?.rotation || 0;
      const startX = e.clientX;
      const startY = e.clientY;
      const zoom = getZoomScale(root);
      let liveX = baseOffsetX;
      let liveY = baseOffsetY;
      let moved = false;
      let rafId: number | null = null;

      if (window.getComputedStyle(targetEl).display === 'inline') {
        if (targetEl.dataset.studioPrevDisplay === undefined) {
          targetEl.dataset.studioPrevDisplay = targetEl.style.display || '';
        }
        targetEl.style.display = 'inline-block';
      }

      const flushMove = () => {
        rafId = null;
        targetEl.style.transform = `translate3d(${liveX}px, ${liveY}px, 0) scale(${baseScale}) rotate(${baseRot}deg)`;
        if (selectedBoxRef.current) {
          selectedBoxRef.current.style.transform = `translate3d(${liveX - baseOffsetX}px, ${liveY - baseOffsetY}px, 0)`;
        }
      };

      const applyPointer = (clientX: number, clientY: number) => {
        const scrollDeltaY = autoScroller.getScrollTop() - startScrollTop;
        const dx = (clientX - startX) / zoom;
        const dy = (clientY - startY + scrollDeltaY) / zoom;
        if (!moved && Math.hypot(dx, dy) < 4) return;
        if (!moved) {
          moved = true;
          setDragging(true);
          targetEl.style.willChange = 'transform';
        }
        let nextX = Math.max(-360, Math.min(360, Math.round(baseOffsetX + dx)));
        const nextY = Math.max(-900, Math.min(900, Math.round(baseOffsetY + dy)));
        if (Math.abs(nextX) <= 4) nextX = 0;
        liveX = nextX;
        liveY = nextY;
        if (rafId === null) rafId = window.requestAnimationFrame(flushMove);
      };

      const autoScroller = createDragAutoScroller(root, (cx, cy) => applyPointer(cx, cy));
      const startScrollTop = autoScroller.getScrollTop();

      const onMove = (mv: PointerEvent) => {
        autoScroller.updatePointer(mv.clientX, mv.clientY);
        applyPointer(mv.clientX, mv.clientY);
      };
      const cleanupGesture = () => {
        autoScroller.stop();
        if (rafId !== null) window.cancelAnimationFrame(rafId);
        targetEl.style.willChange = '';
        if (selectedBoxRef.current) selectedBoxRef.current.style.transform = '';
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onEnd);
        window.removeEventListener('pointercancel', onEnd);
        if (activeGestureCleanupRef.current === cleanupGesture) {
          activeGestureCleanupRef.current = null;
        }
      };
      const onEnd = () => {
        cleanupGesture();
        setDragging(false);
        setSnappedCenter(false);
        if (moved) {
          lastHandledDownAtRef.current = Date.now();
          controlsRef.current?.onUpdate(slotId, { offsetX: liveX, offsetY: liveY });
        } else if (wasAlreadySelected) {
          controlsRef.current?.onSetEditingSlotId?.(slotId);
        }
      };

      activeGestureCleanupRef.current?.();
      activeGestureCleanupRef.current = cleanupGesture;
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onEnd);
      window.addEventListener('pointercancel', onEnd);
    };

    const handleClickCapture = (e: MouseEvent) => {
      const ctrl = controlsRef.current;
      if (!ctrl?.enabled) return;
      const targetNode = e.target as HTMLElement | null;
      // Never block clicks on our own overlay controls or direct image editing targets
      if (targetNode?.closest('[data-studio-overlay="true"], [data-image-asset]')) {
        return;
      }
      // Swallow stray synthetic click right after desktop mouse pointerdown handled it
      if (Date.now() - lastHandledDownAtRef.current < 450) {
        e.stopPropagation();
        e.preventDefault();
        return;
      }
      const targetEl = findAutoTextTarget(root, e.target);
      if (!targetEl) return;
      const slotId = computeAutoTextSlotId(root, targetEl);
      if (!slotId) return;
      // Clean mobile tap (browser guarantees no scroll happened!) -> select or start inline edit
      e.stopPropagation();
      e.preventDefault();
      const origText = targetEl.dataset.studioOrigText ?? getElementDirectText(targetEl);
      const label = buildReadableLabel(targetEl, origText);
      if (ctrl.selectedSlotId !== slotId) {
        ctrl.onSelect({
          slotId,
          label,
          defaultText: origText,
          editableText: true,
          isAutoText: true,
        });
      } else {
        ctrl.onSetEditingSlotId?.(slotId);
      }
    };

    const handleDoubleClickCapture = (e: MouseEvent) => {
      const ctrl = controlsRef.current;
      if (!ctrl?.enabled) return;
      const targetEl = findAutoTextTarget(root, e.target);
      if (!targetEl) return;
      const slotId = computeAutoTextSlotId(root, targetEl);
      if (!slotId) return;
      e.stopPropagation();
      e.preventDefault();
      const origText = targetEl.dataset.studioOrigText ?? getElementDirectText(targetEl);
      ctrl.onSelect({
        slotId,
        label: buildReadableLabel(targetEl, origText),
        defaultText: origText,
        editableText: true,
        isAutoText: true,
      });
      ctrl.onSetEditingSlotId?.(slotId);
    };

    if (supportsHover) {
      window.addEventListener('scroll', handleScrollPauseHover, { capture: true, passive: true });
      root.addEventListener('pointermove', handlePointerMove, { passive: true });
      root.addEventListener('pointerleave', handlePointerLeave);
    }
    root.addEventListener('pointerdown', handlePointerDownCapture, true);
    root.addEventListener('click', handleClickCapture, true);
    root.addEventListener('dblclick', handleDoubleClickCapture, true);

    return () => {
      if (hoverRafId !== null) window.cancelAnimationFrame(hoverRafId);
      if (scrollClearTimer !== null) window.clearTimeout(scrollClearTimer);
      if (supportsHover) {
        window.removeEventListener('scroll', handleScrollPauseHover, true);
        root.removeEventListener('pointermove', handlePointerMove);
        root.removeEventListener('pointerleave', handlePointerLeave);
      }
      root.removeEventListener('pointerdown', handlePointerDownCapture, true);
      root.removeEventListener('click', handleClickCapture, true);
      root.removeEventListener('dblclick', handleDoubleClickCapture, true);
    };
  }, [rootRef, enabled]);

  if (!enabled) return null;

  const activeOverride =
    isAutoSelected && selectedSlotId ? controls?.overrides?.[selectedSlotId] : undefined;
  const activeScale = activeOverride?.scale ?? 1;
  const activeRotation = activeOverride?.rotation || 0;
  const activeOffsetX = activeOverride?.offsetX || 0;
  const activeOffsetY = activeOverride?.offsetY || 0;
  const activeSingleLine = Boolean(activeOverride?.singleLine);

  const beginSelectedTextDrag = (
    startX: number,
    startY: number,
    options?: {
      immediate?: boolean;
      captureTarget?: HTMLElement | null;
      pointerId?: number;
      onTapNoMove?: () => void;
    }
  ) => {
    if (!controls || !selectedSlotId || !rootRef.current) return;
    const root = rootRef.current;
    const slotId = selectedSlotId;
    const baseOffsetX = activeOffsetX;
    const baseOffsetY = activeOffsetY;
    const scaleVal = activeScale;
    const rotVal = activeRotation;
    const targetEl = resolveAutoTextElement(root, slotId);
    const zoom = getZoomScale(root);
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

    if (targetEl && window.getComputedStyle(targetEl).display === 'inline') {
      if (targetEl.dataset.studioPrevDisplay === undefined) {
        targetEl.dataset.studioPrevDisplay = targetEl.style.display || '';
      }
      targetEl.style.display = 'inline-block';
    }

    if (immediate) {
      setDragging(true);
      if (targetEl) targetEl.style.willChange = 'transform';
    }

    const preventTouchScroll = (te: TouchEvent) => {
      if (te.cancelable) te.preventDefault();
    };

    const flushMove = () => {
      rafId = null;
      if (targetEl) {
        targetEl.style.transform = `translate3d(${liveX}px, ${liveY}px, 0) scale(${scaleVal}) rotate(${rotVal}deg)`;
      }
      if (selectedBoxRef.current) {
        selectedBoxRef.current.style.transform = `translate3d(${liveX - baseOffsetX}px, ${liveY - baseOffsetY}px, 0)`;
      }
    };

    const applyPointer = (clientX: number, clientY: number) => {
      const scrollDeltaY = autoScroller.getScrollTop() - startScrollTop;
      const dx = (clientX - startX) / zoom;
      const dy = (clientY - startY + scrollDeltaY) / zoom;
      if (!moved && !immediate && Math.hypot(dx, dy) < 4) return;
      if (!moved) {
        moved = true;
        setDragging(true);
        if (targetEl) targetEl.style.willChange = 'transform';
      }
      let nextX = Math.max(-360, Math.min(360, Math.round(baseOffsetX + dx)));
      const nextY = Math.max(-900, Math.min(900, Math.round(baseOffsetY + dy)));
      if (Math.abs(nextX) <= 4) nextX = 0;
      liveX = nextX;
      liveY = nextY;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(flushMove);
      }
    };

    const autoScroller = createDragAutoScroller(root, (cx, cy) => applyPointer(cx, cy));
    const startScrollTop = autoScroller.getScrollTop();

    const onMove = (mv: PointerEvent) => {
      autoScroller.updatePointer(mv.clientX, mv.clientY);
      applyPointer(mv.clientX, mv.clientY);
    };

    const cleanupGesture = () => {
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
      if (targetEl) targetEl.style.willChange = '';
      if (selectedBoxRef.current) selectedBoxRef.current.style.transform = '';
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
      window.removeEventListener('touchmove', preventTouchScroll);
      if (activeGestureCleanupRef.current === cleanupGesture) {
        activeGestureCleanupRef.current = null;
      }
    };

    const onEnd = () => {
      cleanupGesture();
      setDragging(false);
      setSnappedCenter(false);
      if (moved) {
        lastHandledDownAtRef.current = Date.now();
        controls.onUpdate(slotId, { offsetX: liveX, offsetY: liveY });
      } else {
        options?.onTapNoMove?.();
      }
    };

    activeGestureCleanupRef.current?.();
    activeGestureCleanupRef.current = cleanupGesture;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    window.addEventListener('touchmove', preventTouchScroll, { passive: false });
  };

  const handleDragHandleDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!controls || !selectedSlotId || !rootRef.current || isInlineEditing) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.stopPropagation();
    e.preventDefault();
    beginSelectedTextDrag(e.clientX, e.clientY, {
      immediate: true,
      captureTarget: e.currentTarget,
      pointerId: e.pointerId,
    });
  };

  const handleBoxDragDown = (e: React.PointerEvent) => {
    if (!controls || !selectedSlotId || !rootRef.current || isInlineEditing) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.stopPropagation();
    const slotId = selectedSlotId;

    // Desktop mouse: drag immediately or click to inline-edit
    if (e.pointerType === 'mouse') {
      e.preventDefault();
      beginSelectedTextDrag(e.clientX, e.clientY, {
        immediate: false,
        captureTarget: e.currentTarget as HTMLElement,
        pointerId: e.pointerId,
        onTapNoMove: () => controls.onSetEditingSlotId?.(slotId),
      });
      return;
    }

    // Mobile touch on selected text body: NEVER block scroll! Tap enters inline editing cleanly.
    tapCleanupRef.current?.();
    const startX = e.clientX;
    const startY = e.clientY;
    let cancelled = false;

    const cleanup = () => {
      window.removeEventListener('pointermove', onWatchMove);
      window.removeEventListener('pointerup', onWatchUp);
      window.removeEventListener('pointercancel', onWatchCancel);
      window.removeEventListener('scroll', onWatchCancel, true);
      tapCleanupRef.current = null;
    };
    const onWatchMove = (mv: PointerEvent) => {
      if (Math.hypot(mv.clientX - startX, mv.clientY - startY) > 8) {
        cancelled = true;
        cleanup();
      }
    };
    const onWatchCancel = () => {
      cancelled = true;
      cleanup();
    };
    const onWatchUp = () => {
      const wasTap = !cancelled;
      cleanup();
      if (wasTap) {
        lastHandledDownAtRef.current = Date.now();
        controls.onSetEditingSlotId?.(slotId);
      }
    };

    window.addEventListener('pointermove', onWatchMove, { passive: true });
    window.addEventListener('pointerup', onWatchUp, { passive: true });
    window.addEventListener('pointercancel', onWatchCancel, { passive: true });
    window.addEventListener('scroll', onWatchCancel, { capture: true, passive: true });
    tapCleanupRef.current = cleanup;
  };

  const handleCornerResizeDown = (e: React.PointerEvent) => {
    if (!controls || !selectedSlotId || !selectedBox || !rootRef.current) return;
    e.stopPropagation();
    e.preventDefault();

    const targetEl = resolveAutoTextElement(rootRef.current, selectedSlotId);
    const rootRect = rootRef.current.getBoundingClientRect();
    const zoom = getZoomScale(rootRef.current);
    const centerX = rootRect.left + (selectedBox.left + selectedBox.width / 2) * zoom;
    const centerY = rootRect.top + (selectedBox.top + selectedBox.height / 2) * zoom;
    const startDist = Math.max(16, Math.hypot(e.clientX - centerX, e.clientY - centerY));
    const baseScale = activeScale;
    let liveScale = baseScale;
    let rafId: number | null = null;
    if (targetEl) targetEl.style.willChange = 'transform';

    const preventTouchScroll = (te: TouchEvent) => {
      if (te.cancelable) te.preventDefault();
    };

    const flushScale = () => {
      rafId = null;
      if (targetEl) {
        targetEl.style.transform = `translate3d(${activeOffsetX}px, ${activeOffsetY}px, 0) scale(${liveScale}) rotate(${activeRotation}deg)`;
      }
    };

    const onMove = (mv: PointerEvent) => {
      const dist = Math.max(10, Math.hypot(mv.clientX - centerX, mv.clientY - centerY));
      liveScale = Math.max(
        0.45,
        Math.min(2.4, Math.round(baseScale * (dist / startDist) * 100) / 100)
      );
      if (rafId === null) rafId = window.requestAnimationFrame(flushScale);
    };

    const cleanupGesture = () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (targetEl) targetEl.style.willChange = '';
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
      window.removeEventListener('touchmove', preventTouchScroll);
      if (activeGestureCleanupRef.current === cleanupGesture) {
        activeGestureCleanupRef.current = null;
      }
    };

    const onEnd = () => {
      cleanupGesture();
      if (liveScale !== baseScale) {
        controls.onUpdate(selectedSlotId, { scale: liveScale });
      }
    };

    activeGestureCleanupRef.current?.();
    activeGestureCleanupRef.current = cleanupGesture;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    window.addEventListener('touchmove', preventTouchScroll, { passive: false });
  };

  const handleSideWidthDown = (side: 'left' | 'right', e: React.PointerEvent) => {
    if (!controls || !selectedSlotId || !selectedBox || !rootRef.current) return;
    e.stopPropagation();
    e.preventDefault();

    const root = rootRef.current;
    const slotId = selectedSlotId;
    const targetEl = resolveAutoTextElement(root, slotId);
    if (!targetEl) return;

    const zoom = getZoomScale(root);
    const startX = e.clientX;
    const computed = window.getComputedStyle(targetEl);
    const isCentered = computed.textAlign === 'center';
    const scaleDivisor = Math.max(0.45, activeScale);
    const baseWidth = Math.max(
      80,
      Math.min(460, Math.round(activeOverride?.widthPx ?? selectedBox.width / scaleDivisor))
    );
    let liveWidth = baseWidth;
    let rafId: number | null = null;

    if (computed.display === 'inline') {
      if (targetEl.dataset.studioPrevDisplay === undefined) {
        targetEl.dataset.studioPrevDisplay = targetEl.style.display || '';
      }
      targetEl.style.display = 'inline-block';
    }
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
      setSelectedBox(measureRelativeBox(root, targetEl));
    };

    const onMove = (mv: PointerEvent) => {
      const dx = (mv.clientX - startX) / (zoom * scaleDivisor);
      const signed = side === 'right' ? dx : -dx;
      const mult = isCentered ? 2 : 1;
      liveWidth = Math.max(80, Math.min(460, Math.round(baseWidth + signed * mult)));
      if (rafId === null) rafId = window.requestAnimationFrame(flushWidth);
    };

    const cleanupGesture = () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
      window.removeEventListener('touchmove', preventTouchScroll);
      if (activeGestureCleanupRef.current === cleanupGesture) {
        activeGestureCleanupRef.current = null;
      }
    };

    const onEnd = () => {
      cleanupGesture();
      setResizingWidth(null);
      lastHandledDownAtRef.current = Date.now();
      controls.onUpdate(slotId, { widthPx: liveWidth, singleLine: false });
      window.requestAnimationFrame(() => refreshSelectedBox());
    };

    activeGestureCleanupRef.current?.();
    activeGestureCleanupRef.current = cleanupGesture;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    window.addEventListener('touchmove', preventTouchScroll, { passive: false });
  };

  const handleRotateDown = (e: React.PointerEvent) => {
    if (!controls || !selectedSlotId || !selectedBox || !rootRef.current) return;
    e.stopPropagation();
    e.preventDefault();

    const targetEl = resolveAutoTextElement(rootRef.current, selectedSlotId);
    const rootRect = rootRef.current.getBoundingClientRect();
    const zoom = getZoomScale(rootRef.current);
    const centerX = rootRect.left + (selectedBox.left + selectedBox.width / 2) * zoom;
    const centerY = rootRect.top + (selectedBox.top + selectedBox.height / 2) * zoom;
    const startPointerAngle =
      (Math.atan2(e.clientY - centerY, e.clientX - centerX) * 180) / Math.PI;
    const baseRotation = activeRotation;
    let liveAngle = baseRotation;
    let rafId: number | null = null;
    if (targetEl) targetEl.style.willChange = 'transform';

    setRotatingAngle(baseRotation);

    const preventTouchScroll = (te: TouchEvent) => {
      if (te.cancelable) te.preventDefault();
    };

    const flushRot = () => {
      rafId = null;
      if (targetEl) {
        targetEl.style.transform = `translate3d(${activeOffsetX}px, ${activeOffsetY}px, 0) scale(${activeScale}) rotate(${liveAngle}deg)`;
      }
      setRotatingAngle(liveAngle);
    };

    const onMove = (mv: PointerEvent) => {
      const currentAngle =
        (Math.atan2(mv.clientY - centerY, mv.clientX - centerX) * 180) / Math.PI;
      liveAngle = snapAngle(baseRotation + (currentAngle - startPointerAngle));
      if (rafId === null) rafId = window.requestAnimationFrame(flushRot);
    };

    const cleanupGesture = () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (targetEl) targetEl.style.willChange = '';
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
      window.removeEventListener('touchmove', preventTouchScroll);
      if (activeGestureCleanupRef.current === cleanupGesture) {
        activeGestureCleanupRef.current = null;
      }
    };

    const onEnd = () => {
      cleanupGesture();
      setRotatingAngle(null);
      if (liveAngle !== baseRotation) {
        controls.onUpdate(selectedSlotId, { rotation: liveAngle });
      }
    };

    activeGestureCleanupRef.current?.();
    activeGestureCleanupRef.current = cleanupGesture;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    window.addEventListener('touchmove', preventTouchScroll, { passive: false });
  };

  const useMultiline = inlineDraft.length > 44 || inlineDraft.includes('\n');
  const placePillBelow = selectedBox ? selectedBox.top < 46 : false;

  return (
    <div
      data-studio-overlay="true"
      className="pointer-events-none absolute inset-0 z-40 overflow-visible"
    >
      {/* Crisp Hover Dashed Frame */}
      {hoverBox && !dragging && (
        <div
          style={{
            left: hoverBox.left - 3,
            top: hoverBox.top - 2,
            width: hoverBox.width + 6,
            height: hoverBox.height + 4,
          }}
          className="pointer-events-none absolute rounded-md border border-dashed border-[#8B5CF6]/90 bg-[#7C3AED]/[0.04]"
        />
      )}

      {/* Active Selection Bounding Box for ANY Text Element on the Card */}
      {isAutoSelected && selectedBox && selectedSlotId && (
        <div
          ref={selectedBoxRef}
          style={{
            left: selectedBox.left - 4,
            top: selectedBox.top - 3,
            width: Math.max(24, selectedBox.width + 8),
            height: Math.max(20, selectedBox.height + 6),
          }}
          className="pointer-events-none absolute z-50 rounded-md ring-2 ring-[#7C3AED]"
        >
          {/* Center-Snap Guide */}
          {dragging && snappedCenter && (
            <div className="pointer-events-none absolute -bottom-10 -top-10 left-1/2 w-px -translate-x-1/2 border-l border-dashed border-[#7C3AED]" />
          )}

          {/* Live Rotation Angle Pill */}
          {rotatingAngle !== null && (
            <div className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#7C3AED] px-2 py-0.5 text-[10px] font-bold text-white shadow-md">
              {rotatingAngle}°
            </div>
          )}

          {/* Live Horizontal Width Pill */}
          {resizingWidth !== null && (
            <div className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#7C3AED] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-md">
              Rộng {resizingWidth}px
            </div>
          )}

          {isInlineEditing ? (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              className="pointer-events-auto relative -mx-1 -my-1 z-50"
            >
              {useMultiline ? (
                <textarea
                  ref={inlineInputRef as React.RefObject<HTMLTextAreaElement>}
                  autoFocus
                  rows={3}
                  value={inlineDraft}
                  onChange={(e) => {
                    setInlineDraft(e.target.value);
                    controls?.onUpdate(selectedSlotId, { text: e.target.value });
                  }}
                  onBlur={() => controls?.onSetEditingSlotId?.(null)}
                  onKeyDown={(e) => {
                    e.stopPropagation();
                    if (e.key === 'Escape') {
                      e.preventDefault();
                      controls?.onSetEditingSlotId?.(null);
                    }
                  }}
                  className="w-full min-w-[200px] rounded-xl border-2 border-[#7C3AED] bg-white/98 px-2.5 py-1.5 text-sm font-medium text-[#1F1F1F] shadow-2xl outline-none"
                />
              ) : (
                <input
                  ref={inlineInputRef as React.RefObject<HTMLInputElement>}
                  autoFocus
                  type="text"
                  value={inlineDraft}
                  onChange={(e) => {
                    setInlineDraft(e.target.value);
                    controls?.onUpdate(selectedSlotId, { text: e.target.value });
                  }}
                  onBlur={() => controls?.onSetEditingSlotId?.(null)}
                  onKeyDown={(e) => {
                    e.stopPropagation();
                    if (e.key === 'Enter' || e.key === 'Escape') {
                      e.preventDefault();
                      controls?.onSetEditingSlotId?.(null);
                    }
                  }}
                  className="w-full min-w-[160px] rounded-xl border-2 border-[#7C3AED] bg-white/98 px-2.5 py-1 text-sm font-semibold text-[#1F1F1F] shadow-2xl outline-none"
                />
              )}
            </div>
          ) : (
            <>
              {/* Interior Hit Surface — keeps touch-action:pan-y on mobile so scrolling NEVER locks up! */}
              <div
                onPointerDown={handleBoxDragDown}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  controls?.onSetEditingSlotId?.(selectedSlotId);
                }}
                onContextMenu={(e) => e.preventDefault()}
                onClick={(e) => e.stopPropagation()}
                style={{ touchAction: 'pan-y' }}
                title="Bấm để sửa chữ • Kéo nút ✥ Kéo phía trên để di chuyển"
                className="pointer-events-auto absolute inset-0 cursor-pointer"
              />

              {dragging && (
                <div className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#1F1F1F]/95 px-2.5 py-0.5 text-[10px] font-semibold text-[#F5DFA9] shadow-lg">
                  Đang kéo • Đưa sát mép để cuộn
                </div>
              )}

              {/* Floating Mini Action Pill — Dedicated touch-action:none Drag Handle for 120fps mobile dragging! */}
              {!dragging && resizingWidth === null && (
                <div
                  onPointerDown={(e) => e.stopPropagation()}
                  className={`pointer-events-auto absolute left-1/2 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-[#1E1B2E]/95 px-2 py-1 text-[10px] font-semibold text-white shadow-xl ${
                    placePillBelow ? 'top-full mt-9' : '-top-10'
                  }`}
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
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      controls?.onSetEditingSlotId?.(selectedSlotId);
                    }}
                    className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-full bg-[#7C3AED] px-2.5 text-[10px] font-semibold text-white hover:bg-[#6D28D9]"
                  >
                    <Pencil className="h-2.5 w-2.5" />
                    <span>Sửa chữ</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      controls?.onUpdate(selectedSlotId, {
                        singleLine: !activeSingleLine,
                        widthPx: undefined,
                      });
                      window.requestAnimationFrame(() => refreshSelectedBox());
                    }}
                    title={
                      activeSingleLine
                        ? 'Cho phép tự xuống dòng lại'
                        : 'Kéo chữ thành 1 dòng thẳng hàng (không xuống dòng)'
                    }
                    className={`inline-flex h-6 cursor-pointer items-center gap-1 rounded-full px-2 text-[10px] font-semibold transition-colors ${
                      activeSingleLine
                        ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                        : 'bg-white/15 text-white hover:bg-white/25'
                    }`}
                  >
                    <MoveHorizontal className="h-2.5 w-2.5" />
                    <span>1 dòng</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      controls?.onUpdate(selectedSlotId, { hidden: true });
                      controls?.onSelect(null);
                    }}
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/15 text-rose-300 hover:bg-rose-500 hover:text-white"
                    title="Ẩn dòng chữ này"
                  >
                    <Trash2 className="h-2.5 w-2.5" />
                  </button>
                </div>
              )}

              {/* Left & Right Canva-style Horizontal Width Drag Handles */}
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
            </>
          )}
        </div>
      )}
    </div>
  );
};
