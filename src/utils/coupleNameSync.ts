import { SubElementOverride, WeddingCardData } from '../types/wedding';
import { isBirthdayCard } from './cardDesignSystem';

export type CoupleNameSlotRole =
  | 'groom-short'
  | 'bride-short'
  | 'groom-full'
  | 'bride-full'
  | 'couple-gb'
  | 'couple-bg'
  | 'couple-full-gb'
  | 'couple-full-bg'
  | 'birthday-host';

const COUPLE_SEP_REGEX = /\s*(?:&|♥|❤|♡|✦|囍|×|—|–|\+|and)\s*/i;

function normalizeText(value?: string | null): string {
  return (value || '').replace(/\s+/g, ' ').trim().toLowerCase();
}

export function deriveShortName(fullName: string): string {
  const parts = (fullName || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 2) return parts.join(' ');
  return parts.slice(-2).join(' ');
}

/**
 * Returns true when editing `fullName` should automatically sync `shortName`.
 * Matches empty shortName, exact deriveShortName(prevFull), or any clean suffix of prevFull
 * (e.g. fullName "Nguyễn Thùy Bảo Trâm" with shortName "Bảo Trâm" or "Thùy Bảo Trâm").
 */
export function shouldAutoSyncShortName(prevFull: string, prevShort: string): boolean {
  const cleanShort = normalizeText(prevShort);
  const cleanFull = normalizeText(prevFull);
  if (!cleanShort) return true;
  if (!cleanFull) return true;
  if (cleanShort === normalizeText(deriveShortName(prevFull))) return true;
  if (cleanFull === cleanShort) return true;
  if (cleanFull.endsWith(` ${cleanShort}`)) return true;
  return false;
}

/**
 * Replaces the trailing short-name suffix inside a fullName when the user renames shortName directly.
 * Example: fullName="Nguyễn Anh Khoa", prevShort="Anh Khoa", nextShort="Hoàng Nam" -> "Nguyễn Hoàng Nam".
 */
function updateFullNameWithNewShort(
  prevFull: string,
  prevShort: string,
  nextShort: string
): string {
  const cleanFull = (prevFull || '').trim();
  const cleanPrevShort = (prevShort || '').trim();
  const cleanNextShort = (nextShort || '').trim();
  if (!cleanNextShort) return cleanFull;
  if (!cleanFull) return cleanNextShort;

  const normFull = normalizeText(cleanFull);
  const normPrev = normalizeText(cleanPrevShort);
  if (normFull === normPrev) {
    return cleanNextShort;
  }
  if (normPrev && normFull.endsWith(` ${normPrev}`)) {
    const prefixLen = cleanFull.length - cleanPrevShort.length;
    const prefix = cleanFull.slice(0, prefixLen).trimEnd();
    return prefix ? `${prefix} ${cleanNextShort}` : cleanNextShort;
  }
  return cleanFull;
}

/**
 * Splits a combined couple display string ("Minh Tấn & Kim Anh", "Minh Tấn · Kim Anh", etc.)
 * into [left, right]. Returns null if not a plausible 2-name pair.
 */
export function splitCouplePairText(rawText: string): [string, string] | null {
  const cleaned = (rawText || '')
    .replace(/^(?:the wedding of|lễ thành hôn|thiệp cưới)\s+/i, '')
    .replace(/\s*[•·|]\s*\d{1,2}[./-]\d{1,2}[./-]\d{2,4}\s*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned || cleaned.length > 88) return null;

  const parts = cleaned.split(COUPLE_SEP_REGEX).map((p) => p.trim()).filter(Boolean);
  if (parts.length === 2 && parts[0].length <= 42 && parts[1].length <= 42) {
    // Reject obvious non-name strings (sentences, URLs, phone numbers, dates)
    if (/\d{4}|https?:|@|\./.test(parts[0]) || /\d{4}|https?:|@|\./.test(parts[1])) {
      return null;
    }
    return [parts[0], parts[1]];
  }
  return null;
}

/**
 * Detects whether a clicked/edited Studio slot (`hero-names` or `auto:*`) represents the groom name,
 * bride name, combined couple name, or birthday host name.
 */
export function detectCoupleNameSlotRole(
  card: Pick<WeddingCardData, 'groom' | 'bride' | 'templateName' | 'themeId' | 'customDesign'>,
  slotId: string,
  origText?: string
): CoupleNameSlotRole | null {
  const isBday = isBirthdayCard(card);
  const gShort = normalizeText(card.groom?.shortName);
  const bShort = normalizeText(card.bride?.shortName);
  const gFull = normalizeText(card.groom?.fullName);
  const bFull = normalizeText(card.bride?.fullName);
  const orig = normalizeText(origText);

  if (slotId === 'hero-names' || slotId === 'hero-couple-names') {
    if (isBday) return 'birthday-host';
    if (orig && bShort && gShort) {
      const idxB = orig.indexOf(bShort);
      const idxG = orig.indexOf(gShort);
      if (idxB !== -1 && idxG !== -1 && idxB < idxG) return 'couple-bg';
    }
    return 'couple-gb';
  }

  if (!orig) return null;

  if (isBday) {
    if (orig === gShort || orig === gFull || orig === `happy birthday ${gShort}` || orig === `sinh nhật ${gShort}`) {
      return 'birthday-host';
    }
    return null;
  }

  // 1. Exact individual match (check shortName first, then fullName)
  if (gShort && orig === gShort) return 'groom-short';
  if (bShort && orig === bShort) return 'bride-short';
  if (gFull && orig === gFull) return 'groom-full';
  if (bFull && orig === bFull) return 'bride-full';

  // 2. Combined couple pair match (with separator OR space-joined when `&` lives inside a child <span>)
  const strippedOrig = orig
    .replace(/^(?:the wedding of|lễ thành hôn|thiệp cưới)\s+/i, '')
    .replace(/\s*[•·|]\s*\d{1,2}[./-]\d{1,2}[./-]\d{2,4}\s*$/i, '')
    .trim();

  if (gShort && bShort) {
    const pair = splitCouplePairText(strippedOrig);
    if (pair) {
      const [l, r] = [normalizeText(pair[0]), normalizeText(pair[1])];
      if (l === gShort && r === bShort) return 'couple-gb';
      if (l === bShort && r === gShort) return 'couple-bg';
    }
    if (strippedOrig === `${gShort} ${bShort}`) return 'couple-gb';
    if (strippedOrig === `${bShort} ${gShort}`) return 'couple-bg';
  }

  if (gFull && bFull) {
    const pair = splitCouplePairText(strippedOrig);
    if (pair) {
      const [l, r] = [normalizeText(pair[0]), normalizeText(pair[1])];
      if (l === gFull && r === bFull) return 'couple-full-gb';
      if (l === bFull && r === gFull) return 'couple-full-bg';
    }
    if (strippedOrig === `${gFull} ${bFull}`) return 'couple-full-gb';
    if (strippedOrig === `${bFull} ${gFull}`) return 'couple-full-bg';
  }

  return null;
}

/**
 * Strips ONLY the `.text` property from `subElementOverrides` entries whose text was overriding
 * a couple name (while preserving font, color, scale, rotation, offsetX, offsetY).
 */
export function stripStaleCoupleTextOverrides(
  overrides: Record<string, SubElementOverride> | undefined,
  knownNames: Array<string | undefined | null>,
  extraSlotIdsToStrip: string[] = []
): Record<string, SubElementOverride> {
  if (!overrides) return {};
  const nameSet = new Set(knownNames.map((n) => normalizeText(n)).filter(Boolean));
  const extraSet = new Set(extraSlotIdsToStrip);
  const next: Record<string, SubElementOverride> = {};

  for (const [slotId, ov] of Object.entries(overrides)) {
    if (!ov) continue;
    let shouldStripText = extraSet.has(slotId);

    if (!shouldStripText && typeof ov.text === 'string' && ov.text.trim()) {
      if (slotId === 'hero-names' || slotId === 'hero-couple-names') {
        shouldStripText = true;
      } else {
        const normOv = normalizeText(ov.text);
        if (nameSet.has(normOv)) {
          shouldStripText = true;
        } else {
          const pair = splitCouplePairText(ov.text);
          if (pair && (nameSet.has(normalizeText(pair[0])) || nameSet.has(normalizeText(pair[1])))) {
            shouldStripText = true;
          }
        }
      }
    }

    if (shouldStripText && ov.text !== undefined) {
      const rest = { ...ov };
      delete rest.text;
      if (Object.keys(rest).length > 0) {
        next[slotId] = rest;
      }
    } else {
      next[slotId] = ov;
    }
  }

  return next;
}

/**
 * Applies an inline text edit from Studio (`subElementControls.onUpdate`) to `card.groom` / `card.bride`
 * whenever the edited slot corresponds to a couple name, keeping envelope, crest, hero, footer,
 * calendar, and sidebar form 100% synchronized.
 */
export function applyCoupleNameInlineSync(
  prev: WeddingCardData,
  slotId: string,
  patch: Partial<SubElementOverride>,
  role: CoupleNameSlotRole | null
): WeddingCardData {
  const prevOverrides = prev.customDesign?.subElementOverrides || {};
  const applyStandardOverride = (): WeddingCardData => ({
    ...prev,
    customDesign: {
      ...(prev.customDesign || {}),
      subElementOverrides: {
        ...prevOverrides,
        [slotId]: {
          ...(prevOverrides[slotId] || {}),
          ...patch,
        },
      },
    },
  });

  if (!role || patch.text === undefined) {
    return applyStandardOverride();
  }

  const nextText = patch.text;
  const trimmed = nextText.replace(/\s+/g, ' ').trim();
  const prevGroom = prev.groom;
  const prevBride = prev.bride;

  // Preserve any non-text style overrides included in the same patch
  const nonTextPatch = { ...patch };
  delete nonTextPatch.text;

  const knownOldNames = [
    prevGroom.shortName,
    prevGroom.fullName,
    prevBride.shortName,
    prevBride.fullName,
  ];

  let nextGroom = prevGroom;
  let nextBride = prevBride;
  let synced = false;

  if (role === 'birthday-host') {
    const cleanHost = trimmed.replace(/^(?:happy birthday|sinh nhật)\s+/i, '').trim() || trimmed;
    if (cleanHost) {
      const nextFull = updateFullNameWithNewShort(prevGroom.fullName, prevGroom.shortName, cleanHost);
      nextGroom = { ...prevGroom, shortName: cleanHost, fullName: nextFull };
      nextBride = { ...prevBride, fullName: nextFull };
      synced = true;
    }
  } else if (role === 'groom-short') {
    if (trimmed) {
      nextGroom = {
        ...prevGroom,
        shortName: trimmed,
        fullName: updateFullNameWithNewShort(prevGroom.fullName, prevGroom.shortName, trimmed),
      };
      synced = true;
    }
  } else if (role === 'bride-short') {
    if (trimmed) {
      nextBride = {
        ...prevBride,
        shortName: trimmed,
        fullName: updateFullNameWithNewShort(prevBride.fullName, prevBride.shortName, trimmed),
      };
      synced = true;
    }
  } else if (role === 'groom-full') {
    if (trimmed) {
      const syncShort = shouldAutoSyncShortName(prevGroom.fullName, prevGroom.shortName);
      nextGroom = {
        ...prevGroom,
        fullName: trimmed,
        shortName: syncShort ? deriveShortName(trimmed) : prevGroom.shortName,
      };
      synced = true;
    }
  } else if (role === 'bride-full') {
    if (trimmed) {
      const syncShort = shouldAutoSyncShortName(prevBride.fullName, prevBride.shortName);
      nextBride = {
        ...prevBride,
        fullName: trimmed,
        shortName: syncShort ? deriveShortName(trimmed) : prevBride.shortName,
      };
      synced = true;
    }
  } else if (role === 'couple-gb' || role === 'couple-bg') {
    const pair = splitCouplePairText(trimmed);
    if (pair) {
      const [gVal, bVal] = role === 'couple-gb' ? [pair[0], pair[1]] : [pair[1], pair[0]];
      nextGroom = {
        ...prevGroom,
        shortName: gVal,
        fullName: updateFullNameWithNewShort(prevGroom.fullName, prevGroom.shortName, gVal),
      };
      nextBride = {
        ...prevBride,
        shortName: bVal,
        fullName: updateFullNameWithNewShort(prevBride.fullName, prevBride.shortName, bVal),
      };
      synced = true;
    }
  } else if (role === 'couple-full-gb' || role === 'couple-full-bg') {
    const pair = splitCouplePairText(trimmed);
    if (pair) {
      const [gVal, bVal] = role === 'couple-full-gb' ? [pair[0], pair[1]] : [pair[1], pair[0]];
      nextGroom = {
        ...prevGroom,
        fullName: gVal,
        shortName: shouldAutoSyncShortName(prevGroom.fullName, prevGroom.shortName)
          ? deriveShortName(gVal)
          : prevGroom.shortName,
      };
      nextBride = {
        ...prevBride,
        fullName: bVal,
        shortName: shouldAutoSyncShortName(prevBride.fullName, prevBride.shortName)
          ? deriveShortName(bVal)
          : prevBride.shortName,
      };
      synced = true;
    }
  }

  if (!synced) {
    // User may still be mid-typing (e.g. cleared input or hasn't typed "&" yet); keep override temporarily
    return applyStandardOverride();
  }

  // Strip `.text` on this slot & any other stale couple-name override so the whole card + envelope
  // render strictly from the single source of truth (`groom` / `bride`), while preserving style overrides!
  const cleanedOverrides = stripStaleCoupleTextOverrides(prevOverrides, knownOldNames, [slotId]);
  if (Object.keys(nonTextPatch).length > 0) {
    cleanedOverrides[slotId] = {
      ...(cleanedOverrides[slotId] || {}),
      ...nonTextPatch,
    };
  }

  return {
    ...prev,
    groom: nextGroom,
    bride: nextBride,
    customDesign: {
      ...(prev.customDesign || {}),
      subElementOverrides: cleanedOverrides,
    },
  };
}

/**
 * Runtime safety net applied at card render time (`WeddingCardView`, `BespokeCardRenderer`,
 * `PrintPaperStudioModal`) so EVEN previously-saved/published cards whose couple names were edited
 * inline via `subElementOverrides` automatically reflect the updated names on their envelopes!
 */
export function resolveSyncedCardCouple(card: WeddingCardData): WeddingCardData {
  if (!card) return card;
  const rawGroomFull = (card.groom?.fullName || '').trim();
  const rawGroomShort = (card.groom?.shortName || '').trim();
  const rawBrideFull = (card.bride?.fullName || '').trim();
  const rawBrideShort = (card.bride?.shortName || '').trim();

  let groomFull = rawGroomFull || rawGroomShort || 'Chú Rể';
  let groomShort = rawGroomShort || deriveShortName(rawGroomFull) || 'Chú Rể';
  let brideFull = rawBrideFull || rawBrideShort || 'Cô Dâu';
  let brideShort = rawBrideShort || deriveShortName(rawBrideFull) || 'Cô Dâu';

  const overrides = card.customDesign?.subElementOverrides;
  const isBday = isBirthdayCard(card);

  if (overrides) {
    // 1. Explicit `hero-names` / `hero-couple-names` slot override (all standard templates)
    const heroNamesOv = overrides['hero-names']?.text || overrides['hero-couple-names']?.text;
    if (typeof heroNamesOv === 'string' && heroNamesOv.trim()) {
      if (isBday) {
        const cleanHost = heroNamesOv.replace(/^(?:happy birthday|sinh nhật)\s+/i, '').trim();
        if (cleanHost) {
          groomShort = cleanHost;
          groomFull = updateFullNameWithNewShort(groomFull, rawGroomShort, cleanHost);
        }
      } else {
        const pair = splitCouplePairText(heroNamesOv);
        if (pair) {
          groomShort = pair[0];
          brideShort = pair[1];
          groomFull = updateFullNameWithNewShort(groomFull, rawGroomShort, pair[0]);
          brideFull = updateFullNameWithNewShort(brideFull, rawBrideShort, pair[1]);
        }
      }
    } else if (!isBday) {
      // 2. Retroactive fallback for already-saved standalone templates that stored an inline
      // couple-pair override inside `auto:hero:h1:*` or `auto:hero:p:*`
      for (const [slotId, ov] of Object.entries(overrides)) {
        if (!ov || typeof ov.text !== 'string' || !ov.text.trim()) continue;
        if (!/^auto:hero:(?:h1|h2|p):/i.test(slotId)) continue;
        const pair = splitCouplePairText(ov.text);
        if (!pair) continue;
        // Skip if identical to current names
        const n0 = normalizeText(pair[0]);
        const n1 = normalizeText(pair[1]);
        if (
          (n0 === normalizeText(groomShort) && n1 === normalizeText(brideShort)) ||
          (n0 === normalizeText(brideShort) && n1 === normalizeText(groomShort))
        ) {
          break;
        }
        // Detect bride-first layouts so we preserve groom vs bride assignment cleanly
        const layout = card.customDesign?.coverLayout || '';
        const isBrideFirst =
          layout === 'vn-hong-dao-hoa-anemone-luc-giac' ||
          layout === 'vn-hong-phan-co-dau-mau-nuoc' ||
          layout === 'vn-do-ruou-khung-da-giac-hoa-hong';
        const [gVal, bVal] = isBrideFirst ? [pair[1], pair[0]] : [pair[0], pair[1]];
        groomShort = gVal;
        brideShort = bVal;
        groomFull = updateFullNameWithNewShort(groomFull, rawGroomShort, gVal);
        brideFull = updateFullNameWithNewShort(brideFull, rawBrideShort, bVal);
        break;
      }
    }
  }

  if (
    groomFull === card.groom?.fullName &&
    groomShort === card.groom?.shortName &&
    brideFull === card.bride?.fullName &&
    brideShort === card.bride?.shortName
  ) {
    return card;
  }

  return {
    ...card,
    groom: {
      ...card.groom,
      fullName: groomFull,
      shortName: groomShort,
    },
    bride: {
      ...card.bride,
      fullName: brideFull,
      shortName: brideShort,
    },
  };
}
