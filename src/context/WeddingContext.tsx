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
import { ALL_SEED_CARDS } from '../data/templateCatalog';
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
  RSVPS: 'cuoi_online_rsvps_v2',
  WISHES: 'cuoi_online_wishes_v2',
  PLAN: 'cuoi_online_plan_v2',
};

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

function normalizeCardData(raw?: Partial<WeddingCardData> | null): WeddingCardData {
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
  loadPublicCard: (slug: string) => Promise<WeddingCardData | undefined>;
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

  const cardsRef = useRef(cards);
  cardsRef.current = cards;

  const [draft, setDraft] = useState<WeddingCardData>(() =>
    normalizeCardData(loadFromStorage<WeddingCardData>(STORAGE_KEYS.DRAFT, DEFAULT_WEDDING_CARD))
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
      return;
    }
    setPlanTier(user.planTier === 'vip' ? 'vip' : 'free');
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
      // Ignore quota errors
    }
  }, [cards]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEYS.DRAFT, JSON.stringify(draft));
      } catch {
        // Ignore quota errors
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
        const groomShort = template.preset.groom?.shortName || prev.groom.shortName;
        const brideShort = template.preset.bride?.shortName || prev.bride.shortName;
        const nextSlug = template.preset.slug || slugifyVietnamese(`${groomShort}-${brideShort}`);
        const tplIsVip = Boolean(template.isVip) || accountIsVip;
        const isBdayTpl = template.category === 'birthday';
        const nextCustomDesign = {
          ...(template.preset.customDesign || {}),
          coverLayout: template.coverLayout,
          cardType: isBdayTpl ? ('birthday' as const) : ('wedding' as const),
        };
        const nextMusic = template.preset.music
          ? normalizeMusicConfig(template.preset.music)
          : normalizeMusicConfig(prev.music);
        return {
          ...prev,
          ...template.preset,
          music: nextMusic,
          customDesign: nextCustomDesign,
          themeId: template.themeId,
          templateName: template.name,
          isVip: tplIsVip,
          hideBranding: tplIsVip ? Boolean(template.preset.hideBranding ?? true) : false,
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
        const vipRestriction = getCardVipRestriction(normalizedDraft);
        if (vipRestriction && !isVipUser) {
          throw new Error(
            isAuthenticated
              ? `Tài khoản Thường không thể xuất bản ${vipRestriction}. Vui lòng nâng cấp Gói VIP (99.000đ) để xuất bản hoặc chọn mẫu thiệp Miễn phí.`
              : `Bạn đang chọn ${vipRestriction} thuộc Gói VIP. Vui lòng đăng nhập và nâng cấp Gói VIP (99.000đ) để xuất bản, hoặc đổi sang mẫu thiệp Miễn phí.`
          );
        }
      }

      const hasFullPrivilege = isVipUser || ownsRetailTemplate;

      const buildPayload = (slugValue: string): WeddingCardData => ({
        ...normalizedDraft,
        slug: slugValue,
        isVip: hasFullPrivilege,
        hideBranding: hasFullPrivilege ? Boolean(normalizedDraft.hideBranding ?? true) : false,
        gallery: hasFullPrivilege ? normalizedDraft.gallery : normalizedDraft.gallery.slice(0, 6),
        isPublished: true,
        updatedAt: new Date().toISOString(),
      });

      let publishedCard = buildPayload(baseSlug);
      let savedToServer = false;

      try {
        publishedCard = await apiClient.upsertCard(publishedCard);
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
          }
        } else if (err instanceof ApiError && err.status >= 400 && err.status < 500) {
          throw new Error(err.message);
        }
        // Retail-exclusive templates MUST be verified & saved by the server — never fake-publish locally!
        if (requiresRetailPurchase && !savedToServer) {
          throw new Error(
            err instanceof Error
              ? err.message
              : 'Không thể xác thực quyền sở hữu mẫu thiệp bán lẻ với máy chủ. Vui lòng thử lại sau ít giây.'
          );
        }
      }

      publishedCard = normalizeCardData(publishedCard);
      setDraft(publishedCard);
      setCards((prev) => ({
        ...prev,
        [publishedCard.slug]: publishedCard,
      }));

      return { ...publishedCard, savedToServer };
    },
    [draft, isAuthenticated, planTier, hasPurchasedRetailTemplate]
  );

  const getCardBySlug = useCallback(
    (slug: string): WeddingCardData | undefined => {
      return cards[slug];
    },
    [cards]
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

  const loadPublicCard = useCallback(async (slug: string): Promise<WeddingCardData | undefined> => {
    try {
      const [remoteCard, remoteRsvps, remoteWishes] = await Promise.all([
        apiClient.getPublicCardBySlug(slug).catch(() => null),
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

      if (remoteCard) {
        const normalizedRemote = normalizeCardData(remoteCard);
        setCards((prev) => ({ ...prev, [slug]: normalizedRemote }));
        return normalizedRemote;
      }
    } catch {
      // Fallback to local state
    }
    return cardsRef.current[slug];
  }, []);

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
        const guestOptimized = await optimizeImageForUpload(file, { maxDim: 1200, quality: 0.82 });
        return guestOptimized.dataUrl;
      }

      let preparedName = file.name;
      let preparedDataUrl: string;

      if (file.type.startsWith('image/')) {
        const optimized = await optimizeImageForUpload(file, { maxDim: 1600, quality: 0.84 });
        preparedName = optimized.fileName;
        preparedDataUrl = optimized.dataUrl;
      } else {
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
