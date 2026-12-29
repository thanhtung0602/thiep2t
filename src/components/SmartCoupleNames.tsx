import React, { useLayoutEffect, useRef, useState } from 'react';
import { getLivingMotionCssClass, useCardTextMotion } from './KineticTextMotion';

export interface ParsedCoupleName {
  left: string;
  sep: string;
  right: string;
}

const COUPLE_SEP_REGEX = /^(.+?)\s+(&|♥|❤|囍|×|—|\+)\s+(.+)$/;
const HEADLINE_EXCLUDE_REGEX = /\b(SAY|I DO|WEDDING|BIRTHDAY|EDITION|INVITES?)\b/i;

/**
 * Parses a wedding couple string like "Quốc Huy & Bảo Ngọc" or "Bảo Long 囍 Tường Vy".
 * Returns null for multi-line manual text, sentences/headlines, or single names.
 */
export function parseCoupleNamePair(raw: string): ParsedCoupleName | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes('\n')) return null;
  if (HEADLINE_EXCLUDE_REGEX.test(trimmed)) return null;

  const match = trimmed.match(COUPLE_SEP_REGEX);
  if (!match) return null;

  const left = match[1].trim();
  const sep = match[2].trim();
  const right = match[3].trim();

  if (!left || !right) return null;
  // Exclude long prose sentences; real Vietnamese full names are at most 5-6 words per person
  if (left.split(/\s+/).length > 6 || right.split(/\s+/).length > 6) return null;

  return { left, sep, right };
}

let sharedProbeEl: HTMLSpanElement | null = null;

function getSharedProbe(): HTMLSpanElement {
  if (!sharedProbeEl || !document.body.contains(sharedProbeEl)) {
    sharedProbeEl = document.createElement('span');
    sharedProbeEl.setAttribute('aria-hidden', 'true');
    sharedProbeEl.style.position = 'fixed';
    sharedProbeEl.style.left = '-99999px';
    sharedProbeEl.style.top = '-99999px';
    sharedProbeEl.style.visibility = 'hidden';
    sharedProbeEl.style.pointerEvents = 'none';
    sharedProbeEl.style.whiteSpace = 'nowrap';
    sharedProbeEl.style.margin = '0';
    sharedProbeEl.style.padding = '0';
    document.body.appendChild(sharedProbeEl);
  }
  return sharedProbeEl;
}

function measureStyledTextWidth(styleSource: HTMLElement, text: string): number {
  const cs = window.getComputedStyle(styleSource);
  const probe = getSharedProbe();
  probe.style.fontFamily = cs.fontFamily;
  probe.style.fontSize = cs.fontSize;
  probe.style.fontWeight = cs.fontWeight;
  probe.style.fontStyle = cs.fontStyle;
  probe.style.fontVariant = cs.fontVariant;
  probe.style.letterSpacing = cs.letterSpacing;
  probe.style.textTransform = cs.textTransform;
  probe.textContent = text;
  return probe.getBoundingClientRect().width;
}

function findContainingBlock(el: HTMLElement | null): HTMLElement | null {
  let cur = el?.parentElement || null;
  while (cur && cur !== document.body) {
    const cs = window.getComputedStyle(cur);
    const isEditableWrapper =
      cur.hasAttribute('data-editable-slot') ||
      cur.hasAttribute('data-editable-content');
    if (
      !isEditableWrapper &&
      cs.display !== 'inline' &&
      cs.display !== 'inline-block' &&
      cs.display !== 'inline-flex' &&
      cur.clientWidth > 0
    ) {
      return cur;
    }
    cur = cur.parentElement;
  }
  return document.documentElement;
}

interface SmartCoupleNamesProps {
  left: string;
  sep?: React.ReactNode;
  sepText?: string;
  right: string;
  align?: 'center' | 'left' | 'right';
}

/**
 * Keeps groom & bride names on ONE clean single line whenever they fit,
 * and automatically stacks them into THREE balanced lines (Groom / & / Bride)
 * whenever 1 line would wrap awkwardly (e.g. never "Quốc Huy & Bảo / Ngọc").
 */
export const SmartCoupleNames: React.FC<SmartCoupleNamesProps> = ({
  left,
  sep = '&',
  sepText = '&',
  right,
  align = 'center',
}) => {
  const rootRef = useRef<HTMLSpanElement | null>(null);
  const textMotion = useCardTextMotion();
  const [layout, setLayout] = useState<{
    stacked: boolean;
    leftFits: boolean;
    rightFits: boolean;
  }>({
    stacked: false,
    leftFits: true,
    rightFits: true,
  });

  useLayoutEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const container = findContainingBlock(node);
    const styleSource = node.parentElement || node;
    if (!container) return;

    const compute = () => {
      if (node.closest('[data-studio-single-line="1"]')) {
        setLayout((prev) =>
          !prev.stacked && prev.leftFits && prev.rightFits
            ? prev
            : { stacked: false, leftFits: true, rightFits: true }
        );
        return;
      }
      const widthOverrideEl = node.closest('[data-studio-width="1"]') as HTMLElement | null;
      const measureBox = widthOverrideEl || container;
      const containerStyle = window.getComputedStyle(measureBox);
      const padX =
        (parseFloat(containerStyle.paddingLeft) || 0) +
        (parseFloat(containerStyle.paddingRight) || 0);
      const borderX =
        (parseFloat(containerStyle.borderLeftWidth) || 0) +
        (parseFloat(containerStyle.borderRightWidth) || 0);
      const styleCs = window.getComputedStyle(styleSource);
      const italicSafety =
        styleCs.fontStyle === 'italic' || /script|vibes|dancing/i.test(styleCs.fontFamily)
          ? 28
          : 20;
      const available = Math.max(0, measureBox.clientWidth - padX - borderX - italicSafety);
      if (available <= 0) return;

      const fullWidth = measureStyledTextWidth(styleSource, `${left} ${sepText} ${right}`);
      if (fullWidth <= available) {
        setLayout((prev) =>
          !prev.stacked && prev.leftFits && prev.rightFits
            ? prev
            : { stacked: false, leftFits: true, rightFits: true }
        );
      } else {
        const leftWidth = measureStyledTextWidth(styleSource, left);
        const rightWidth = measureStyledTextWidth(styleSource, right);
        const next = {
          stacked: true,
          leftFits: leftWidth <= available,
          rightFits: rightWidth <= available,
        };
        setLayout((prev) =>
          prev.stacked === next.stacked &&
          prev.leftFits === next.leftFits &&
          prev.rightFits === next.rightFits
            ? prev
            : next
        );
      }
    };

    compute();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(compute);
      ro.observe(container);
      const contentSlot = node.closest('[data-editable-content="true"]') as HTMLElement | null;
      if (contentSlot && contentSlot !== container) {
        ro.observe(contentSlot);
      }
    }

    let mo: MutationObserver | null = null;
    const contentSlotForAttr = node.closest('[data-editable-content="true"]') as HTMLElement | null;
    if (typeof MutationObserver !== 'undefined' && contentSlotForAttr) {
      mo = new MutationObserver(compute);
      mo.observe(contentSlotForAttr, {
        attributes: true,
        attributeFilter: ['data-studio-single-line', 'data-studio-width', 'style'],
      });
    }

    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) compute();
      });
    }

    return () => {
      cancelled = true;
      ro?.disconnect();
      mo?.disconnect();
    };
  }, [left, sepText, right]);

  const alignItemsClass =
    align === 'left' ? 'items-start' : align === 'right' ? 'items-end' : 'items-center';

  // Keep couple names crisp, steady, and effortlessly legible (no perpetual waving/bobbing)
  void textMotion;
  void getLivingMotionCssClass;
  const groomClass = '';
  const sepClass = '';
  const brideClass = '';
  const mkStyle = (_delaySec: number): React.CSSProperties | undefined => undefined;

  if (layout.stacked) {
    return (
      <span
        ref={rootRef}
        className={`inline-flex max-w-full flex-col ${alignItemsClass} px-1 leading-[1.18]`}
      >
        <span
          style={mkStyle(0)}
          className={`${
            layout.leftFits ? 'whitespace-nowrap px-0.5' : 'max-w-full break-words text-balance px-0.5'
          } ${groomClass}`}
        >
          {left}
        </span>
        <span
          style={mkStyle(0.24)}
          className={`my-[0.08em] inline-block text-[0.76em] leading-none opacity-90 ${sepClass}`}
        >
          {sep}
        </span>
        <span
          style={mkStyle(0.46)}
          className={`${
            layout.rightFits ? 'whitespace-nowrap px-0.5' : 'max-w-full break-words text-balance px-0.5'
          } ${brideClass}`}
        >
          {right}
        </span>
      </span>
    );
  }

  return (
    <span
      ref={rootRef}
      className="inline-flex max-w-full items-baseline justify-center whitespace-nowrap px-1"
    >
      <span style={mkStyle(0)} className={`inline-block px-0.5 ${groomClass}`}>
        {left}
      </span>
      <span style={mkStyle(0.24)} className={`mx-[0.2em] inline-block ${sepClass}`}>
        {sep}
      </span>
      <span style={mkStyle(0.46)} className={`inline-block px-0.5 ${brideClass}`}>
        {right}
      </span>
    </span>
  );
};
