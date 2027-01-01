import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { DEFAULT_WEDDING_CARD } from '../data/sampleData';
import { ALL_SEED_CARDS, FULL_TEMPLATE_CATALOG } from '../data/templateCatalog';
import { apiClient, ApiError, getStoredJwt } from '../services/apiClient';
import {
  GuestbookWish,
  PlanTier,
  RsvpSubmission,
  TemplateItem,
  WeddingCardData,
} from '../types/wedding';
import { slugifyVietnamese } from '../utils/slugify';
import { getCardVipRestriction } from '../utils/vipRules';
import { normalizeMusicConfig } from '../utils/officialMusicEmbed';
import { reconcileCardData } from '../utils/cardDataIntegrity';
import {
  BESPOKE_TEMPLATE_REGISTRY,
  formatVndPrice,
  resolveBespokeTemplateId,
} from '../utils/bespokeTemplates';
import { useAuth } from './AuthContext';

const STORAGE_KEYS = {
  CARDS: 'cuoi_online_cards_v2',
  DRAFT: 'cuoi_online_draft_v2',
  TEMPLATE_PHOTOS: 'cuoi_online_template_photos_v1',
  RSVPS: 'cuoi_online_rsvps_v2',
  WISHES: 'cuoi_online_wishes_v2',
  PLAN: 'cuoi_online_plan_v2',
};

interface TemplatePhotoSnapshot {
  heroPhotoUrl: string;
  groomAvatarUrl: string;
  brideAvatarUrl: string;
  gallery: string[];
  heroImageFocalPoint?: { x: number; y: number };
  galleryImageFocalPoints?: Record<string, { x: number; y: number }>;
}

function resolveCardLayoutKey(card: Partial<WeddingCardData>): string {
  const layout = card.customDesign?.coverLayout?.trim();
  if (layout) return layout;
  const matched = FULL_TEMPLATE_CATALOG.find(
    (t) =>
      (card.templateName && t.name === card.templateName) ||
      (card.slug && t.slug === card.slug)
  );
  return matched?.coverLayout || card.templateName || card.slug || 'default';
}

function extractPhotoSnapshot(card: WeddingCardData): TemplatePhotoSnapshot {
  return {
    heroPhotoUrl: card.heroPhotoUrl || '',
    groomAvatarUrl: card.groom?.avatarUrl || '',
    brideAvatarUrl: card.bride?.avatarUrl || '',
    gallery: Array.isArray(card.gallery) ? [...card.gallery] : [],
    heroImageFocalPoint: card.customDesign?.heroImageFocalPoint
      ? { ...card.customDesign.heroImageFocalPoint }
      : undefined,
    galleryImageFocalPoints: card.customDesign?.galleryImageFocalPoints
      ? { ...card.customDesign.galleryImageFocalPoints }
      : undefined,
  };
}

function persistTemplatePhotosMap(map: Record<string, TemplatePhotoSnapshot>): void {
  try {
    localStorage.setItem(STORAGE_KEYS.TEMPLATE_PHOTOS, JSON.stringify(map));
  } catch {
    // Fallback: keep lightweight URL-only snapshots if base64 uploads exceed quota
    try {
      const compact: Record<string, TemplatePhotoSnapshot> = {};
      for (const [k, snap] of Object.entries(map)) {
        const isSmall = (u: string) => !u.startsWith('data:') || u.length < 32_000;
        compact[k] = {
          heroPhotoUrl: isSmall(snap.heroPhotoUrl) ? snap.heroPhotoUrl : '',
          groomAvatarUrl: isSmall(snap.groomAvatarUrl) ? snap.groomAvatarUrl : '',
          brideAvatarUrl: isSmall(snap.brideAvatarUrl) ? snap.brideAvatarUrl : '',
          gallery: snap.gallery.filter(isSmall),
          heroImageFocalPoint: snap.heroImageFocalPoint,
          galleryImageFocalPoints: snap.galleryImageFocalPoints,
        };
      }
      localStorage.setItem(STORAGE_KEYS.TEMPLATE_PHOTOS, JSON.stringify(compact));
    } catch {
      // Ignore storage quota errors; in-memory ref still keeps session snapshots
    }
  }
}

const SEED_CARDS: Record<string, WeddingCardData> = ALL_SEED_CARDS;

const LEGACY_MOCK_RSVP_IDS = new Set(['rsvp-1', 'rsvp-2']);
const LEGACY_MOCK_WISH_IDS = new Set(['wish-1', 'wish-2', 'wish-3']);

function isLegacyMockRsvp(item: RsvpSubmission): boolean {
  if (LEGACY_MOCK_RSVP_IDS.has(item.id)) return true;
  if (
    item.slug === 'hoang-nam-minh-anh' &&
    item.createdAt === '2026-11-28T14:32:00+07:00' &&
    item.guestName === 'Trần Ngọc Huyền'
  ) {
    return true;
  }
  return false;
}

function isLegacyMockWish(item: GuestbookWish): boolean {
  if (LEGACY_MOCK_WISH_IDS.has(item.id)) return true;
  if (
    item.slug === 'hoang-nam-minh-anh' &&
    item.createdAt === '2026-11-28T14:30:00+07:00' &&
    item.authorName === 'Ngọc Huyền & Minh Đức'
  ) {
    return true;
  }
  return false;
}

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function normalizeCardData(raw?: Partial<WeddingCardData> | null): WeddingCardData {
  if (!raw) return DEFAULT_WEDDING_CARD;
  return reconcileCardData({
    ...DEFAULT_WEDDING_CARD,
    ...raw,
    groom: {
      ...DEFAULT_WEDDING_CARD.groom,
      ...(raw.groom || {}),
    },
    bride: {
      ...DEFAULT_WEDDING_CARD.bride,
      ...(raw.bride || {}),
    },
    music: normalizeMusicConfig({
      ...DEFAULT_WEDDING_CARD.music,
      ...(raw.music || {}),
    }),
    bankGroom: {
      ...DEFAULT_WEDDING_CARD.bankGroom,
      ...(raw.bankGroom || {}),
    },
    bankBride: {
      ...DEFAULT_WEDDING_CARD.bankBride,
      ...(raw.bankBride || {}),
    },
    events:
      Array.isArray(raw.events) && raw.events.length > 0
        ? raw.events
        : DEFAULT_WEDDING_CARD.events,
    timeline:
      Array.isArray(raw.timeline) && raw.timeline.length > 0
        ? raw.timeline
        : DEFAULT_WEDDING_CARD.timeline,
    gallery: Array.isArray(raw.gallery) ? raw.gallery : DEFAULT_WEDDING_CARD.gallery,
    customDesign: raw.customDesign
      ? {
          ...raw.customDesign,
          canvasElements: Array.isArray(raw.customDesign.canvasElements)
            ? raw.customDesign.canvasElements
            : undefined,
          sectionOrder: Array.isArray(raw.customDesign.sectionOrder)
            ? raw.customDesign.sectionOrder
            : undefined,
          hiddenSections: Array.isArray(raw.customDesign.hiddenSections)
            ? raw.customDesign.hiddenSections
            : undefined,
          heroTransform: raw.customDesign.heroTransform,
          sectionTransforms: raw.customDesign.sectionTransforms,
        }
      : undefined,
  });
}

export interface PublishDraftResult extends WeddingCardData {
  savedToServer?: boolean;
}

interface WeddingContextValue {
  planTier: PlanTier;
  isVip: boolean;
  purchasedTemplates: string[];
  hasPurchasedRetailTemplate: (templateId: string) => boolean;
  refreshPurchasedTemplates: () => Promise<string[]>;
  activateVipPlan: (verifiedPaidAt?: string | null) => Promise<void>;
  switchPlanTier: (tier: PlanTier) => Promise<void>;
  cards: Record<string, WeddingCardData>;
  userCards: WeddingCardData[];
  draft: WeddingCardData;
  rsvps: RsvpSubmission[];
  wishes: GuestbookWish[];
  refreshUserCards: () => Promise<void>;
  updateDraft: (updater: Partial<WeddingCardData> | ((prev: WeddingCardData) => WeddingCardData)) => void;
  replaceDraft: (card: WeddingCardData) => void;
  applyTemplateToDraft: (template: TemplateItem) => void;
  resetDraft: () => void;
  publishDraft: (
    customSlug?: string,
    options?: { strictSlug?: boolean }
  ) => Promise<PublishDraftResult>;
  getCardBySlug: (slug: string) => WeddingCardData | undefined;
  loadPublicCard: (
    slug: string,
    options?: { throwOnError?: boolean }
  ) => Promise<WeddingCardData | undefined>;
  storageWarning: string | null;
  clearStorageWarning: () => void;
  syncCardFeedback: (slug: string) => Promise<void>;
  uploadMediaFile: (file: File) => Promise<string>;
  submitRsvp: (payload: Omit<RsvpSubmission, 'id' | 'createdAt'>) => Promise<RsvpSubmission>;
  submitWish: (payload: Omit<GuestbookWish, 'id' | 'createdAt'>) => Promise<GuestbookWish>;
  deleteRsvp: (slug: string, rsvpId: string) => Promise<void>;
  deleteWish: (slug: string, wishId: string) => Promise<void>;
  getRsvpsBySlug: (slug: string) => RsvpSubmission[];
  getWishesBySlug: (slug: string) => GuestbookWish[];
}

const globalWeddingCtxHolder = globalThis as {
  __THIEP2T_WEDDING_CTX__?: React.Context<WeddingContextValue | undefined>;
};
const WeddingContext =
  globalWeddingCtxHolder.__THIEP2T_WEDDING_CTX__ ||
  (globalWeddingCtxHolder.__THIEP2T_WEDDING_CTX__ = createContext<WeddingContextValue | undefined>(
    undefined
  ));

export const WeddingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated, setUserPlanTier } = useAuth();

  const [planTier, setPlanTier] = useState<PlanTier>(() =>
    loadFromStorage<PlanTier>(STORAGE_KEYS.PLAN, 'free')
  );

  const [purchasedTemplates, setPurchasedTemplates] = useState<string[]>([]);

  const [cards, setCards] = useState<Record<string, WeddingCardData>>(() => {
    const stored = loadFromStorage<Record<string, WeddingCardData>>(STORAGE_KEYS.CARDS, {});
    return { ...SEED_CARDS, ...stored };
  });

  // Separate in-memory cache for viewed public invitations (NEVER saved into userCards / localStorage)
  const [publicCardCache, setPublicCardCache] = useState<Record<string, WeddingCardData>>({});
  const publicCardCacheRef = useRef(publicCardCache);
  publicCardCacheRef.current = publicCardCache;

  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const clearStorageWarning = useCallback(() => setStorageWarning(null), []);
  const activateVipInFlightRef = useRef(false);

  const cardsRef = useRef(cards);
  cardsRef.current = cards;

  const [draft, setDraft] = useState<WeddingCardData>(() =>
    normalizeCardData(loadFromStorage<WeddingCardData>(STORAGE_KEYS.DRAFT, DEFAULT_WEDDING_CARD))
  );

  // Per-template photo isolation map keyed by coverLayout so editing photos in one template (e.g. 004)
  // NEVER bleeds into another template (e.g. 003), while keeping each template's own edited photos intact.
  const templatePhotosRef = useRef<Record<string, TemplatePhotoSnapshot>>(
    loadFromStorage<Record<string, TemplatePhotoSnapshot>>(STORAGE_KEYS.TEMPLATE_PHOTOS, {})
  );

  const [rsvps, setRsvps] = useState<RsvpSubmission[]>(() =>
    loadFromStorage<RsvpSubmission[]>(STORAGE_KEYS.RSVPS, []).filter((r) => !isLegacyMockRsvp(r))
  );

  const [wishes, setWishes] = useState<GuestbookWish[]>(() =>
    loadFromStorage<GuestbookWish[]>(STORAGE_KEYS.WISHES, []).filter((w) => !isLegacyMockWish(w))
  );

  const authEpochRef = useRef(0);

  // Sync planTier & purchasedTemplates strictly with authenticated user:
  // Guest / unauthenticated users are ALWAYS on 'free' tier with zero retail entitlements.
  useEffect(() => {
    authEpochRef.current += 1;
    if (!isAuthenticated || !user) {
      setPlanTier('free');
      setPurchasedTemplates([]);
      setDraft((prev) => (prev.hideBranding ? { ...prev, hideBranding: false } : prev));
      return;
    }
    const nextTier = user.planTier === 'vip' ? 'vip' : 'free';
    setPlanTier(nextTier);
    if (nextTier !== 'vip') {
      setDraft((prev) => (prev.hideBranding ? { ...prev, hideBranding: false } : prev));
    }
    if (Array.isArray(user.purchasedTemplates)) {
      setPurchasedTemplates(user.purchasedTemplates);
    }
  }, [isAuthenticated, user]);

  const refreshPurchasedTemplates = useCallback(async (): Promise<string[]> => {
    if (!isAuthenticated || !user?.id) {
      setPurchasedTemplates([]);
      return [];
    }
    const epoch = authEpochRef.current;
    try {
      const status = await apiClient.getBillingStatus();
      if (authEpochRef.current !== epoch) return [];
      const list = Array.isArray(status.purchasedTemplates)
        ? status.purchasedTemplates
        : Array.isArray(status.user?.purchasedTemplates)
          ? status.user.purchasedTemplates
          : [];
      setPurchasedTemplates(list);
      return list;
    } catch {
      if (authEpochRef.current !== epoch) return [];
      return Array.isArray(user.purchasedTemplates) ? user.purchasedTemplates : [];
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    void refreshPurchasedTemplates();
  }, [refreshPurchasedTemplates]);

  const hasPurchasedRetailTemplate = useCallback(
    (templateId: string): boolean => {
      if (!isAuthenticated || !templateId) return false;
      return purchasedTemplates.includes(templateId);
    },
    [isAuthenticated, purchasedTemplates]
  );

  const prevAuthUserIdRef = useRef<string | null>(user?.id || null);

  const refreshUserCards = useCallback(async () => {
    const prevUid = prevAuthUserIdRef.current;
    const currentUid = isAuthenticated && user?.id ? user.id : null;
    prevAuthUserIdRef.current = currentUid;
    const epoch = authEpochRef.current;

    if (!currentUid) {
      // Only wipe private state on explicit logout transition (logged-in -> logged-out).
      // On initial unauthenticated mount, preserve guest-owned local cards!
      if (prevUid) {
        setCards({ ...SEED_CARDS });
        setRsvps([]);
        setWishes([]);
        setDraft(DEFAULT_WEDDING_CARD);
        templatePhotosRef.current = {};
        try {
          localStorage.removeItem(STORAGE_KEYS.TEMPLATE_PHOTOS);
        } catch {
          // Ignore
        }
      }
      return;
    }
    try {
      const list = await apiClient.listUserCards();
      if (authEpochRef.current !== epoch || !Array.isArray(list)) return;
      setCards(() => {
        const next: Record<string, WeddingCardData> = { ...SEED_CARDS };
        for (const item of list) {
          next[item.slug] = normalizeCardData(item);
        }
        return next;
      });
    } catch {
      // Backend offline -> keep current cards gracefully
    }
  }, [isAuthenticated, user?.id]);

  // Hydrate saved cards from backend API ONLY when authenticated; reset private cards on logout
  useEffect(() => {
    void refreshUserCards();
  }, [refreshUserCards]);

  const userCards = useMemo(() => {
    const owned: WeddingCardData[] = [];
    for (const [slug, card] of Object.entries(cards)) {
      if (SEED_CARDS[slug] !== card) {
        owned.push(card);
      }
    }
    return owned.sort(
      (a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime()
    );
  }, [cards]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PLAN, JSON.stringify(planTier));
    } catch {
      // Ignore quota errors
    }
  }, [planTier]);

  useEffect(() => {
    try {
      const userCustomCards: Record<string, WeddingCardData> = {};
      for (const [slug, card] of Object.entries(cards)) {
        if (SEED_CARDS[slug] !== card) {
          userCustomCards[slug] = card;
        }
      }
      localStorage.setItem(STORAGE_KEYS.CARDS, JSON.stringify(userCustomCards));
    } catch {
      setStorageWarning(
        'Bộ nhớ trình duyệt đã đầy (thường do ảnh/GIF/MP3 dung lượng lớn khi chưa đăng nhập). Vui lòng đăng nhập để lưu lên máy chủ hoặc giảm bớt ảnh.'
      );
    }
  }, [cards]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEYS.DRAFT, JSON.stringify(draft));
      } catch {
        setStorageWarning(
          'Bộ nhớ trình duyệt đã đầy — bản nháp mới nhất chưa thể tự lưu cục bộ. Vui lòng đăng nhập tài khoản để lưu ảnh lên máy chủ hoặc dùng ảnh nhẹ hơn.'
        );
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [draft]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.RSVPS, JSON.stringify(rsvps));
    } catch {
      // Ignore quota errors
    }
  }, [rsvps]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.WISHES, JSON.stringify(wishes));
    } catch {
      // Ignore quota errors
    }
  }, [wishes]);

  const activateVipPlan = useCallback(
    async (verifiedPaidAt?: string | null) => {
      if (!isAuthenticated || !user) {
        throw new Error('Vui lòng đăng nhập tài khoản trước khi nâng cấp Gói VIP.');
      }
      if (activateVipInFlightRef.current) {
        return;
      }
      activateVipInFlightRef.current = true;
      try {
        let activatedTimestamp = verifiedPaidAt || new Date().toISOString();
        if (!verifiedPaidAt) {
          const order = await apiClient.createVipOrder(draft.slug);
          const confirmed = await apiClient.confirmVipOrder(order.id, draft.slug);
          if (confirmed.status !== 'paid' && confirmed.planTier !== 'vip') {
            throw new Error(
              confirmed.message ||
                'Hệ thống chưa nhận được giao dịch chuyển khoản. Vui lòng hoàn tất chuyển khoản trước khi xác nhận.'
            );
          }
          activatedTimestamp = confirmed.vipActivatedAt || confirmed.paidAt || activatedTimestamp;
        }

        setPlanTier('vip');
        setUserPlanTier('vip', activatedTimestamp);
        setDraft((prev) => ({
          ...prev,
          isVip: true,
          hideBranding: true,
          updatedAt: new Date().toISOString(),
        }));
      } finally {
        activateVipInFlightRef.current = false;
      }
    },
    [isAuthenticated, user, draft.slug, setUserPlanTier]
  );

  const switchPlanTier = useCallback(
    async (tier: PlanTier) => {
      if (tier === 'vip') {
        await activateVipPlan();
        return;
      }

      setPlanTier('free');
      if (user) {
        setUserPlanTier('free');
      }
      setDraft((prev) => ({
        ...prev,
        isVip: false,
        hideBranding: false,
        updatedAt: new Date().toISOString(),
      }));

      try {
        await apiClient.downgradePlan(draft.slug);
      } catch {
        // Offline downgrade tolerated in local state
      }
    },
    [activateVipPlan, user, draft.slug, setUserPlanTier]
  );

  const updateDraft = useCallback(
    (updater: Partial<WeddingCardData> | ((prev: WeddingCardData) => WeddingCardData)) => {
      setDraft((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
        return { ...next, updatedAt: new Date().toISOString() };
      });
    },
    []
  );

  const replaceDraft = useCallback((card: WeddingCardData) => {
    const clean = normalizeCardData(card);
    const layoutKey = resolveCardLayoutKey(clean);
    templatePhotosRef.current = {
      ...templatePhotosRef.current,
      [layoutKey]: extractPhotoSnapshot(clean),
    };
    persistTemplatePhotosMap(templatePhotosRef.current);
    setDraft({
      ...clean,
      locked: undefined,
      hasPasscode: undefined,
      updatedAt: clean.updatedAt || new Date().toISOString(),
    });
  }, []);

  const applyTemplateToDraft = useCallback(
    (template: TemplateItem) => {
      const accountIsVip = Boolean(isAuthenticated && planTier === 'vip');
      setDraft((prev) => {
        const prevLayoutKey = resolveCardLayoutKey(prev);
        const nextLayoutKey = template.coverLayout;

        // Snapshot current template's photo state under its own layout key before switching
        const updatedPhotoMap: Record<string, TemplatePhotoSnapshot> = {
          ...templatePhotosRef.current,
          [prevLayoutKey]: extractPhotoSnapshot(prev),
        };
        templatePhotosRef.current = updatedPhotoMap;
        persistTemplatePhotosMap(updatedPhotoMap);

        const prevTemplateSeed =
          FULL_TEMPLATE_CATALOG.find(
            (t) =>
              (prev.customDesign?.coverLayout &&
                t.coverLayout === prev.customDesign.coverLayout) ||
              t.name === prev.templateName
          )?.preset || SEED_CARDS[prev.slug];
        const prevSeed = prevTemplateSeed || DEFAULT_WEDDING_CARD;
        const wasBirthday = prev.customDesign?.cardType === 'birthday';
        const isBdayTpl = template.category === 'birthday';

        // STRICT PER-TEMPLATE PHOTO ISOLATION:
        // - Staying on the same template keeps prev's current photos.
        // - Switching to a different template restores ONLY that target template's own saved photos
        //   (if user edited that template earlier), otherwise uses the target template's fresh preset photos.
        //   NEVER copy heroPhotoUrl / avatarUrl / gallery / focalPoints from another template!
        const savedTargetPhotos =
          prevLayoutKey === nextLayoutKey
            ? extractPhotoSnapshot(prev)
            : updatedPhotoMap[nextLayoutKey];

        const nextHeroPhotoUrl =
          savedTargetPhotos?.heroPhotoUrl?.trim() ||
          template.preset.heroPhotoUrl ||
          DEFAULT_WEDDING_CARD.heroPhotoUrl;
        const nextGroomAvatarUrl =
          savedTargetPhotos?.groomAvatarUrl?.trim() ||
          template.preset.groom?.avatarUrl ||
          DEFAULT_WEDDING_CARD.groom.avatarUrl;
        const nextBrideAvatarUrl =
          savedTargetPhotos?.brideAvatarUrl?.trim() ||
          template.preset.bride?.avatarUrl ||
          DEFAULT_WEDDING_CARD.bride.avatarUrl;
        const nextGallery =
          savedTargetPhotos && savedTargetPhotos.gallery.length > 0
            ? [...savedTargetPhotos.gallery]
            : template.preset.gallery || DEFAULT_WEDDING_CARD.gallery;

        const isCustomizedStr = (
          val: string | undefined,
          seedVal: string | undefined,
          defaultVal: string | undefined
        ): boolean => {
          const clean = (val || '').trim();
          if (!clean) return false;
          return clean !== (seedVal || '').trim() && clean !== (defaultVal || '').trim();
        };

        const pickStr = (
          prevVal: string | undefined,
          prevSeedVal: string | undefined,
          defaultVal: string,
          nextPresetVal: string | undefined
        ): string => {
          if (isCustomizedStr(prevVal, prevSeedVal, defaultVal)) {
            return prevVal!;
          }
          return nextPresetVal ?? defaultVal;
        };

        const nextGroom = {
          fullName: pickStr(
            prev.groom.fullName,
            prevSeed.groom?.fullName,
            DEFAULT_WEDDING_CARD.groom.fullName,
            template.preset.groom?.fullName
          ),
          shortName: pickStr(
            prev.groom.shortName,
            prevSeed.groom?.shortName,
            DEFAULT_WEDDING_CARD.groom.shortName,
            template.preset.groom?.shortName
          ),
          roleTitle:
            wasBirthday && !isBdayTpl
              ? template.preset.groom?.roleTitle || DEFAULT_WEDDING_CARD.groom.roleTitle
              : pickStr(
                  prev.groom.roleTitle,
                  prevSeed.groom?.roleTitle,
                  DEFAULT_WEDDING_CARD.groom.roleTitle,
                  template.preset.groom?.roleTitle
                ),
          fatherName: pickStr(
            prev.groom.fatherName,
            prevSeed.groom?.fatherName,
            DEFAULT_WEDDING_CARD.groom.fatherName,
            template.preset.groom?.fatherName
          ),
          motherName: pickStr(
            prev.groom.motherName,
            prevSeed.groom?.motherName,
            DEFAULT_WEDDING_CARD.groom.motherName,
            template.preset.groom?.motherName
          ),
          familyAddress: pickStr(
            prev.groom.familyAddress,
            prevSeed.groom?.familyAddress,
            DEFAULT_WEDDING_CARD.groom.familyAddress,
            template.preset.groom?.familyAddress
          ),
          avatarUrl: nextGroomAvatarUrl,
        };

        const prevBirthdayAge = (prev.customDesign?.birthdayAge || '').trim();
        const brideContaminatedByBirthday =
          wasBirthday &&
          !isBdayTpl &&
          (prev.bride.shortName.trim() === prevBirthdayAge ||
            prev.bride.fullName.trim() === prev.groom.fullName.trim() ||
            prev.bride.avatarUrl === prev.groom.avatarUrl);

        const nextBride = brideContaminatedByBirthday
          ? {
              ...DEFAULT_WEDDING_CARD.bride,
              ...(template.preset.bride || {}),
              avatarUrl: nextBrideAvatarUrl,
            }
          : {
              fullName: pickStr(
                prev.bride.fullName,
                prevSeed.bride?.fullName,
                DEFAULT_WEDDING_CARD.bride.fullName,
                template.preset.bride?.fullName
              ),
              shortName: pickStr(
                prev.bride.shortName,
                prevSeed.bride?.shortName,
                DEFAULT_WEDDING_CARD.bride.shortName,
                template.preset.bride?.shortName
              ),
              roleTitle: pickStr(
                prev.bride.roleTitle,
                prevSeed.bride?.roleTitle,
                DEFAULT_WEDDING_CARD.bride.roleTitle,
                template.preset.bride?.roleTitle
              ),
              fatherName: pickStr(
                prev.bride.fatherName,
                prevSeed.bride?.fatherName,
                DEFAULT_WEDDING_CARD.bride.fatherName,
                template.preset.bride?.fatherName
              ),
              motherName: pickStr(
                prev.bride.motherName,
                prevSeed.bride?.motherName,
                DEFAULT_WEDDING_CARD.bride.motherName,
                template.preset.bride?.motherName
              ),
              familyAddress: pickStr(
                prev.bride.familyAddress,
                prevSeed.bride?.familyAddress,
                DEFAULT_WEDDING_CARD.bride.familyAddress,
                template.preset.bride?.familyAddress
              ),
              avatarUrl: nextBrideAvatarUrl,
            };

        const hasCustomSlug =
          Boolean(prev.slug) &&
          !SEED_CARDS[prev.slug] &&
          prev.slug !== DEFAULT_WEDDING_CARD.slug &&
          prev.slug !== prevSeed.slug;
        const nextSlug = hasCustomSlug
          ? prev.slug
          : template.preset.slug ||
            slugifyVietnamese(`${nextGroom.shortName}-${nextBride.shortName}`);

        const hasCustomEvents =
          JSON.stringify(prev.events) !== JSON.stringify(prevSeed.events || DEFAULT_WEDDING_CARD.events) &&
          JSON.stringify(prev.events) !== JSON.stringify(DEFAULT_WEDDING_CARD.events) &&
          !(wasBirthday && !isBdayTpl);
        const nextEvents = hasCustomEvents
          ? prev.events
          : template.preset.events || DEFAULT_WEDDING_CARD.events;

        const hasCustomTimeline =
          JSON.stringify(prev.timeline || []) !==
            JSON.stringify(prevSeed.timeline || DEFAULT_WEDDING_CARD.timeline) &&
          JSON.stringify(prev.timeline || []) !== JSON.stringify(DEFAULT_WEDDING_CARD.timeline) &&
          !(wasBirthday && !isBdayTpl);
        const nextTimeline = hasCustomTimeline
          ? prev.timeline
          : template.preset.timeline || DEFAULT_WEDDING_CARD.timeline;

        const hasCustomBankGroom =
          Boolean(prev.bankGroom?.accountNumber) &&
          prev.bankGroom.accountNumber !== (prevSeed.bankGroom?.accountNumber || '') &&
          prev.bankGroom.accountNumber !== DEFAULT_WEDDING_CARD.bankGroom.accountNumber;
        const hasCustomBankBride =
          Boolean(prev.bankBride?.accountNumber) &&
          prev.bankBride.accountNumber !== (prevSeed.bankBride?.accountNumber || '') &&
          prev.bankBride.accountNumber !== DEFAULT_WEDDING_CARD.bankBride.accountNumber;

        const hasCustomMusic =
          Boolean(prev.music?.trackId) &&
          prev.music.trackId !== (prevSeed.music?.trackId || '') &&
          prev.music.trackId !== DEFAULT_WEDDING_CARD.music.trackId &&
          !(wasBirthday && !isBdayTpl && prev.music.trackId === 'happy-birthday');

        const tplIsVip = Boolean(template.isVip) || accountIsVip;
        // Preserve cross-template user VIP settings while resetting template-specific customDesign & birthdayAge
        const preservedCrossTemplateDesign: Record<string, unknown> = {};
        if (prev.customDesign?.vipPasscode) {
          preservedCrossTemplateDesign.vipPasscode = prev.customDesign.vipPasscode;
        }
        if (prev.customDesign?.vipVideoUrl) {
          preservedCrossTemplateDesign.vipVideoUrl = prev.customDesign.vipVideoUrl;
        }
        if (prev.customDesign?.vipDressCode) {
          preservedCrossTemplateDesign.vipDressCode = prev.customDesign.vipDressCode;
        }
        if (prev.customDesign?.sharePreviewTitle) {
          preservedCrossTemplateDesign.sharePreviewTitle = prev.customDesign.sharePreviewTitle;
        }
        if (prev.customDesign?.sharePreviewDescription) {
          preservedCrossTemplateDesign.sharePreviewDescription =
            prev.customDesign.sharePreviewDescription;
        }

        const nextCustomDesign = {
          ...preservedCrossTemplateDesign,
          ...(template.preset.customDesign || {}),
          ...(savedTargetPhotos?.heroImageFocalPoint
            ? { heroImageFocalPoint: savedTargetPhotos.heroImageFocalPoint }
            : {}),
          ...(savedTargetPhotos?.galleryImageFocalPoints
            ? { galleryImageFocalPoints: savedTargetPhotos.galleryImageFocalPoints }
            : {}),
          coverLayout: template.coverLayout,
          cardType: isBdayTpl ? ('birthday' as const) : ('wedding' as const),
          ...(isBdayTpl ? {} : { birthdayAge: undefined }),
        };
        if (!isBdayTpl) {
          delete nextCustomDesign.birthdayAge;
        }

        const nextMusic = hasCustomMusic
          ? normalizeMusicConfig(prev.music)
          : template.preset.music
            ? normalizeMusicConfig(template.preset.music)
            : normalizeMusicConfig(prev.music);

        return {
          ...DEFAULT_WEDDING_CARD,
          ...template.preset,
          groom: nextGroom,
          bride: nextBride,
          heroPhotoUrl: nextHeroPhotoUrl,
          weddingDateDisplay: pickStr(
            prev.weddingDateDisplay,
            prevSeed.weddingDateDisplay,
            DEFAULT_WEDDING_CARD.weddingDateDisplay,
            template.preset.weddingDateDisplay
          ),
          weddingTimeDisplay: pickStr(
            prev.weddingTimeDisplay,
            prevSeed.weddingTimeDisplay,
            DEFAULT_WEDDING_CARD.weddingTimeDisplay,
            template.preset.weddingTimeDisplay
          ),
          lunarDateDisplay:
            wasBirthday && !isBdayTpl
              ? template.preset.lunarDateDisplay || DEFAULT_WEDDING_CARD.lunarDateDisplay
              : pickStr(
                  prev.lunarDateDisplay,
                  prevSeed.lunarDateDisplay,
                  DEFAULT_WEDDING_CARD.lunarDateDisplay,
                  template.preset.lunarDateDisplay
                ),
          targetIsoDate: pickStr(
            prev.targetIsoDate,
            prevSeed.targetIsoDate,
            DEFAULT_WEDDING_CARD.targetIsoDate,
            template.preset.targetIsoDate
          ),
          loveStoryTitle:
            wasBirthday && !isBdayTpl
              ? template.preset.loveStoryTitle || DEFAULT_WEDDING_CARD.loveStoryTitle
              : pickStr(
                  prev.loveStoryTitle,
                  prevSeed.loveStoryTitle,
                  DEFAULT_WEDDING_CARD.loveStoryTitle,
                  template.preset.loveStoryTitle
                ),
          loveStoryText:
            wasBirthday && !isBdayTpl
              ? template.preset.loveStoryText || DEFAULT_WEDDING_CARD.loveStoryText
              : pickStr(
                  prev.loveStoryText,
                  prevSeed.loveStoryText,
                  DEFAULT_WEDDING_CARD.loveStoryText,
                  template.preset.loveStoryText
                ),
          events: nextEvents,
          timeline: nextTimeline,
          gallery: nextGallery,
          bankGroom: hasCustomBankGroom
            ? prev.bankGroom
            : template.preset.bankGroom || DEFAULT_WEDDING_CARD.bankGroom,
          bankBride: hasCustomBankBride
            ? prev.bankBride
            : template.preset.bankBride || DEFAULT_WEDDING_CARD.bankBride,
          music: nextMusic,
          customDesign: nextCustomDesign,
          themeId: template.themeId,
          templateName: template.name,
          isVip: tplIsVip,
          hideBranding: accountIsVip ? Boolean(prev.hideBranding ?? template.preset.hideBranding ?? true) : false,
          isPublished: false,
          locked: undefined,
          hasPasscode: undefined,
          slug: nextSlug,
          updatedAt: new Date().toISOString(),
        };
      });
    },
    [isAuthenticated, planTier]
  );

  const resetDraft = useCallback(() => {
    templatePhotosRef.current = {};
    try {
      localStorage.removeItem(STORAGE_KEYS.TEMPLATE_PHOTOS);
    } catch {
      // Ignore
    }
    setDraft(DEFAULT_WEDDING_CARD);
  }, []);

  // Free cards publish immediately without login!
  // VIP cards require an authenticated VIP user.
  const publishDraft = useCallback(
    async (
      customSlug?: string,
      options?: { strictSlug?: boolean }
    ): Promise<PublishDraftResult> => {
      const normalizedDraft = normalizeCardData(draft);
      const coupleSlug = slugifyVietnamese(
        `${normalizedDraft.groom.shortName}-${normalizedDraft.bride.shortName}`
      );
      const seedMatch = SEED_CARDS[normalizedDraft.slug];
      const changedDefaultNames =
        Boolean(seedMatch) &&
        (normalizedDraft.groom.shortName.trim() !== seedMatch.groom.shortName ||
          normalizedDraft.bride.shortName.trim() !== seedMatch.bride.shortName ||
          normalizedDraft.groom.fullName.trim() !== seedMatch.groom.fullName ||
          normalizedDraft.bride.fullName.trim() !== seedMatch.bride.fullName);

      const preferredInput =
        customSlug ||
        (changedDefaultNames ? coupleSlug : normalizedDraft.slug) ||
        coupleSlug;

      const baseSlug = slugifyVietnamese(preferredInput) || `thiep-cuoi-${Date.now()}`;
      const isVipUser = Boolean(isAuthenticated && planTier === 'vip');

      // STRICT RETAIL-EXCLUSIVE CHECK (sold individually e.g. 349k — NOT unlocked by VIP 99k!)
      const bespokeId = resolveBespokeTemplateId(normalizedDraft);
      const bespokeMeta = bespokeId ? BESPOKE_TEMPLATE_REGISTRY[bespokeId] : null;
      const requiresRetailPurchase = Boolean(bespokeMeta && bespokeMeta.retailPriceVnd > 0);
      const ownsRetailTemplate = Boolean(bespokeId && hasPurchasedRetailTemplate(bespokeId));

      if (requiresRetailPurchase && !ownsRetailTemplate) {
        const priceLabel = formatVndPrice(bespokeMeta!.retailPriceVnd);
        throw new Error(
          isAuthenticated
            ? `Mẫu "${bespokeMeta!.name}" là thiệp bán lẻ độc bản (${priceLabel}). Tài khoản của bạn chưa mua mẫu này (không nằm trong gói VIP 99k), vui lòng thanh toán ${priceLabel} để xuất bản.`
            : `Mẫu "${bespokeMeta!.name}" là thiệp bán lẻ độc bản (${priceLabel}). Vui lòng đăng nhập và mua mẫu để xuất bản.`
        );
      }

      if (!ownsRetailTemplate) {
        const vipRestriction = getCardVipRestriction(normalizedDraft, {
          ignoreHideBranding: !isVipUser,
        });
        if (vipRestriction && !isVipUser) {
          throw new Error(
            isAuthenticated
              ? `Tài khoản Thường không thể xuất bản ${vipRestriction}. Vui lòng nâng cấp Gói VIP (99.000đ) để xuất bản hoặc chọn mẫu thiệp Miễn phí.`
              : `Bạn đang chọn ${vipRestriction} thuộc Gói VIP. Vui lòng đăng nhập và nâng cấp Gói VIP (99.000đ) để xuất bản, hoặc đổi sang mẫu thiệp Miễn phí.`
          );
        }
      }

      const hasFullPrivilege = isVipUser || ownsRetailTemplate;

      const cleanedCustomDesign = normalizedDraft.customDesign
        ? (() => {
            const { vipGuestPreviewName: _previewOnly, ...rest } = normalizedDraft.customDesign;
            return rest;
          })()
        : undefined;

      const buildPayload = (slugValue: string): WeddingCardData => ({
        ...normalizedDraft,
        customDesign: cleanedCustomDesign,
        slug: slugValue,
        isVip: hasFullPrivilege,
        hideBranding: hasFullPrivilege ? Boolean(normalizedDraft.hideBranding ?? true) : false,
        gallery: hasFullPrivilege ? normalizedDraft.gallery : normalizedDraft.gallery.slice(0, 6),
        isPublished: true,
        updatedAt: new Date().toISOString(),
      });

      let publishedCard: WeddingCardData | null = null;
      let savedToServer = false;

      try {
        publishedCard = await apiClient.upsertCard(buildPayload(baseSlug));
        savedToServer = true;
      } catch (err) {
        if (err instanceof ApiError && err.status === 409 && !options?.strictSlug) {
          const uniqueSlug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;
          try {
            publishedCard = await apiClient.upsertCard(buildPayload(uniqueSlug));
            savedToServer = true;
          } catch (retryErr) {
            if (retryErr instanceof ApiError && retryErr.status >= 400 && retryErr.status < 500) {
              throw new Error(retryErr.message);
            }
            throw new Error(
              'Không thể lưu thiệp lên máy chủ sau khi đổi đường dẫn tự động do lỗi kết nối. Dữ liệu nháp vẫn được giữ nguyên — vui lòng bấm Thử lại.'
            );
          }
        } else if (err instanceof ApiError && err.status >= 400 && err.status < 500) {
          throw new Error(err.message);
        } else {
          throw new Error(
            requiresRetailPurchase
              ? 'Không thể xác thực quyền sở hữu mẫu thiệp bán lẻ với máy chủ. Vui lòng thử lại sau ít giây.'
              : 'Không thể kết nối máy chủ để xuất bản thiệp. Dữ liệu nháp vẫn an toàn trên thiết bị — vui lòng kiểm tra mạng và bấm Thử lại.'
          );
        }
      }

      if (!savedToServer || !publishedCard) {
        throw new Error('Xuất bản chưa hoàn tất trên máy chủ. Vui lòng thử lại.');
      }

      const normalizedPublished = normalizeCardData(publishedCard);
      setDraft(normalizedPublished);
      setCards((prev) => ({
        ...prev,
        [normalizedPublished.slug]: normalizedPublished,
      }));

      return { ...normalizedPublished, savedToServer: true };
    },
    [draft, isAuthenticated, planTier, hasPurchasedRetailTemplate]
  );

  const getCardBySlug = useCallback(
    (slug: string): WeddingCardData | undefined => {
      return cards[slug] || publicCardCache[slug];
    },
    [cards, publicCardCache]
  );

  const syncCardFeedback = useCallback(async (slug: string): Promise<void> => {
    if (!slug) return;
    try {
      const [remoteRsvps, remoteWishes] = await Promise.all([
        apiClient.listRsvpsForCard(slug).catch(() => null),
        apiClient.listWishesForCard(slug).catch(() => null),
      ]);

      if (Array.isArray(remoteRsvps)) {
        const cleanRsvps = remoteRsvps.filter((r) => !isLegacyMockRsvp(r));
        setRsvps((prev) => {
          const others = prev.filter((r) => r.slug !== slug);
          return [...cleanRsvps, ...others];
        });
      }

      if (Array.isArray(remoteWishes)) {
        const cleanWishes = remoteWishes.filter((w) => !isLegacyMockWish(w));
        setWishes((prev) => {
          const others = prev.filter((w) => w.slug !== slug);
          return [...cleanWishes, ...others];
        });
      }
    } catch {
      // Ignore transient network errors
    }
  }, []);

  const loadPublicCard = useCallback(
    async (
      slug: string,
      options?: { throwOnError?: boolean }
    ): Promise<WeddingCardData | undefined> => {
      try {
        const [cardResult, remoteRsvps, remoteWishes] = await Promise.all([
          apiClient.getPublicCardBySlug(slug).then(
            (card) => ({ ok: true as const, card }),
            (err) => ({ ok: false as const, err })
          ),
          apiClient.listRsvpsForCard(slug).catch(() => null),
          apiClient.listWishesForCard(slug).catch(() => null),
        ]);

        if (Array.isArray(remoteRsvps)) {
          const cleanRsvps = remoteRsvps.filter((r) => !isLegacyMockRsvp(r));
          setRsvps((prev) => {
            const others = prev.filter((r) => r.slug !== slug);
            return [...cleanRsvps, ...others];
          });
        }

        if (Array.isArray(remoteWishes)) {
          const cleanWishes = remoteWishes.filter((w) => !isLegacyMockWish(w));
          setWishes((prev) => {
            const others = prev.filter((w) => w.slug !== slug);
            return [...cleanWishes, ...others];
          });
        }

        if (cardResult.ok && cardResult.card) {
          const normalizedRemote = normalizeCardData(cardResult.card);
          // Store in isolated public cache ONLY — never pollute userCards / localStorage
          setPublicCardCache((prev) => ({ ...prev, [slug]: normalizedRemote }));
          return normalizedRemote;
        }

        if (!cardResult.ok) {
          const err = cardResult.err;
          if (err instanceof ApiError && err.status === 404) {
            return undefined;
          }
          if (options?.throwOnError) {
            throw err instanceof Error
              ? err
              : new Error('Không thể kết nối máy chủ để tải thiệp cưới.');
          }
        }
      } catch (err) {
        if (options?.throwOnError) {
          throw err instanceof Error
            ? err
            : new Error('Không thể kết nối máy chủ để tải thiệp cưới.');
        }
      }
      return publicCardCacheRef.current[slug] || cardsRef.current[slug];
    },
    []
  );

  const optimizeImageForUpload = useCallback(
    (
      file: File,
      options: { maxDim: number; quality: number }
    ): Promise<{ dataUrl: string; fileName: string }> => {
      const readRawDataUrl = () =>
        new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              resolve(reader.result);
            } else {
              reject(new Error('Không thể đọc tệp'));
            }
          };
          reader.onerror = () => reject(new Error('Lỗi đọc tệp'));
          reader.readAsDataURL(file);
        });

      return (async () => {
        if (!file.type.startsWith('image/')) {
          throw new Error('Chỉ hỗ trợ tối ưu hóa tệp hình ảnh.');
        }

        // Reject SVG files on client (matches server security policy & prevents script injection)
        if (file.type === 'image/svg+xml' || /\.svg$/i.test(file.name)) {
          throw new Error('Không hỗ trợ tải tệp SVG. Vui lòng chọn ảnh JPG, PNG, WEBP hoặc GIF.');
        }

        // Preserve animated GIFs without rasterizing
        if (file.type === 'image/gif') {
          return { dataUrl: await readRawDataUrl(), fileName: file.name };
        }

        const objectUrl = URL.createObjectURL(file);
        try {
          const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const imageEl = new Image();
            imageEl.onload = () => resolve(imageEl);
            imageEl.onerror = () => reject(new Error('Tệp ảnh không hợp lệ.'));
            imageEl.src = objectUrl;
          });

          const srcW = img.width || 1;
          const srcH = img.height || 1;
          const scale = Math.min(1, options.maxDim / Math.max(srcW, srcH));
          const targetW = Math.max(1, Math.round(srcW * scale));
          const targetH = Math.max(1, Math.round(srcH * scale));

          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            return { dataUrl: await readRawDataUrl(), fileName: file.name };
          }

          ctx.drawImage(img, 0, 0, targetW, targetH);

          let compressedUrl = canvas.toDataURL('image/webp', options.quality);
          let nextExt = '.webp';
          if (!compressedUrl.startsWith('data:image/webp')) {
            compressedUrl = canvas.toDataURL('image/jpeg', options.quality);
            nextExt = '.jpg';
          }

          const needsResize = scale < 1;
          if (!needsResize && file.size <= 350 * 1024) {
            const rawUrl = await readRawDataUrl();
            if (rawUrl.length <= compressedUrl.length) {
              return { dataUrl: rawUrl, fileName: file.name };
            }
          }

          const baseName = file.name.replace(/\.[^.]+$/, '') || 'photo';
          return { dataUrl: compressedUrl, fileName: `${baseName}${nextExt}` };
        } finally {
          URL.revokeObjectURL(objectUrl);
        }
      })();
    },
    []
  );

  const uploadMediaFile = useCallback(
    async (file: File): Promise<string> => {
      const hasJwt = Boolean(getStoredJwt());

      if (!hasJwt) {
        if (!file.type.startsWith('image/')) {
          throw new Error('Vui lòng đăng nhập tài khoản trước khi tải nhạc nền lên máy chủ.');
        }
        if (file.type === 'image/gif' && file.size > 1.5 * 1024 * 1024) {
          throw new Error(
            'Ảnh động GIF vượt quá 1.5 MB khi chưa đăng nhập (dễ làm đầy bộ nhớ trình duyệt). Vui lòng đăng nhập tài khoản hoặc chọn ảnh nhẹ hơn.'
          );
        }
        const guestOptimized = await optimizeImageForUpload(file, { maxDim: 1000, quality: 0.78 });
        if (guestOptimized.dataUrl.length > 1.4 * 1024 * 1024) {
          throw new Error(
            'Ảnh sau khi nén vẫn còn lớn khi chưa đăng nhập. Vui lòng đăng nhập tài khoản để tải ảnh lên máy chủ miễn phí.'
          );
        }
        return guestOptimized.dataUrl;
      }

      let preparedName = file.name;
      let preparedDataUrl: string;

      if (file.type.startsWith('image/')) {
        const optimized = await optimizeImageForUpload(file, { maxDim: 1600, quality: 0.84 });
        preparedName = optimized.fileName;
        preparedDataUrl = optimized.dataUrl;
      } else {
        if (file.size > 10 * 1024 * 1024) {
          throw new Error('Tệp nhạc vượt quá giới hạn tối đa 10 MB.');
        }
        preparedDataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              resolve(reader.result);
            } else {
              reject(new Error('Không thể đọc tệp'));
            }
          };
          reader.onerror = () => reject(new Error('Lỗi đọc tệp'));
          reader.readAsDataURL(file);
        });
      }

      try {
        const uploaded = await apiClient.uploadMedia(preparedName, preparedDataUrl);
        return uploaded.publicUrl;
      } catch (err) {
        if (err instanceof ApiError && err.status >= 400 && err.status < 500) {
          throw new Error(err.message);
        }
        if (file.type.startsWith('image/') && preparedDataUrl.length <= 2 * 1024 * 1024) {
          return preparedDataUrl;
        }
        throw new Error('Không thể tải tệp lên máy chủ. Vui lòng thử lại.');
      }
    },
    [optimizeImageForUpload]
  );

  const submitRsvp = useCallback(
    async (payload: Omit<RsvpSubmission, 'id' | 'createdAt'>): Promise<RsvpSubmission> => {
      try {
        const entry = await apiClient.submitRsvp(payload);
        setRsvps((prev) => [entry, ...prev]);
        return entry;
      } catch (err) {
        if (err instanceof ApiError) {
          throw new Error(err.message);
        }
        throw new Error(
          'Không thể gửi xác nhận tham dự do lỗi kết nối máy chủ. Bạn vui lòng thử lại sau ít giây nhé!'
        );
      }
    },
    []
  );

  const submitWish = useCallback(
    async (payload: Omit<GuestbookWish, 'id' | 'createdAt'>): Promise<GuestbookWish> => {
      try {
        const entry = await apiClient.submitWish(payload);
        setWishes((prev) => [entry, ...prev]);
        return entry;
      } catch (err) {
        if (err instanceof ApiError) {
          throw new Error(err.message);
        }
        throw new Error(
          'Không thể gửi lời chúc do lỗi kết nối máy chủ. Bạn vui lòng thử lại sau ít giây nhé!'
        );
      }
    },
    []
  );

  const deleteRsvp = useCallback(async (slug: string, rsvpId: string): Promise<void> => {
    await apiClient.deleteRsvp(slug, rsvpId);
    setRsvps((prev) => prev.filter((item) => item.id !== rsvpId));
  }, []);

  const deleteWish = useCallback(async (slug: string, wishId: string): Promise<void> => {
    await apiClient.deleteWish(slug, wishId);
    setWishes((prev) => prev.filter((item) => item.id !== wishId));
  }, []);

  const getRsvpsBySlug = useCallback(
    (slug: string) => rsvps.filter((item) => item.slug === slug && !isLegacyMockRsvp(item)),
    [rsvps]
  );

  const getWishesBySlug = useCallback(
    (slug: string) => wishes.filter((item) => item.slug === slug && !isLegacyMockWish(item)),
    [wishes]
  );

  return (
    <WeddingContext.Provider
      value={{
        planTier,
        isVip: Boolean(isAuthenticated && planTier === 'vip'),
        purchasedTemplates,
        hasPurchasedRetailTemplate,
        refreshPurchasedTemplates,
        activateVipPlan,
        switchPlanTier,
        cards,
        userCards,
        draft,
        rsvps,
        wishes,
        refreshUserCards,
        updateDraft,
        replaceDraft,
        applyTemplateToDraft,
        resetDraft,
        publishDraft,
        getCardBySlug,
        loadPublicCard,
        storageWarning,
        clearStorageWarning,
        syncCardFeedback,
        uploadMediaFile,
        submitRsvp,
        submitWish,
        deleteRsvp,
        deleteWish,
        getRsvpsBySlug,
        getWishesBySlug,
      }}
    >
      {children}
    </WeddingContext.Provider>
  );
};

export function useWedding(): WeddingContextValue {
  const ctx = useContext(WeddingContext);
  if (!ctx) {
    throw new Error('useWedding must be used within a WeddingProvider');
  }
  return ctx;
}
