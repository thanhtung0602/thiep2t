import { AuthProviderType, UserAccount } from '../types/auth';
import { GuestbookWish, PlanTier, RsvpSubmission, WeddingCardData } from '../types/wedding';

export interface VipOrderRecord {
  id: string;
  userId: string;
  cardId?: string;
  orderKind?: 'vip' | 'retail-template';
  templateId?: string;
  amountVnd: number;
  transferContent: string;
  status: 'pending' | 'paid' | 'expired' | 'refunded';
  bankId?: string;
  bankName?: string;
  accountNumber?: string;
  accountHolder?: string;
  qrImageUrl?: string;
  autoVerifyMode?: 'bank-api' | 'instant';
  expiresAt?: string;
  createdAt: string;
  paidAt?: string;
}

export interface BillingStatusResponse {
  planTier: PlanTier;
  vipActivatedAt: string | null;
  purchasedTemplates?: string[];
  merchantBank: {
    bankId: string;
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    amountVnd: number;
  };
  orders: VipOrderRecord[];
  user: AuthApiUser;
}

export interface MediaUploadResponse {
  publicUrl: string;
  fileName: string;
}

export interface AuthApiUser extends UserAccount {
  planTier?: PlanTier;
}

const JWT_STORAGE_KEY = 'cuoi_online_jwt';
const CARD_EDIT_TOKENS_KEY = 'cuoi_online_card_edit_tokens';
const CARD_UNLOCK_TOKENS_KEY = 'cuoi_online_card_unlock_tokens';

function readCardEditTokens(): Record<string, string> {
  try {
    const raw = localStorage.getItem(CARD_EDIT_TOKENS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function getCardEditToken(slug: string): string | null {
  const map = readCardEditTokens();
  return map[slug.toLowerCase()] || map[slug] || null;
}

export function setCardEditToken(slug: string, token: string) {
  try {
    const map = readCardEditTokens();
    map[slug.toLowerCase()] = token;
    localStorage.setItem(CARD_EDIT_TOKENS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

export function clearCardEditTokens() {
  try {
    localStorage.removeItem(CARD_EDIT_TOKENS_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getCardUnlockToken(slug: string): string | null {
  try {
    const raw = sessionStorage.getItem(CARD_UNLOCK_TOKENS_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    return map[slug.toLowerCase()] || null;
  } catch {
    return null;
  }
}

export function setCardUnlockToken(slug: string, token: string) {
  try {
    const raw = sessionStorage.getItem(CARD_UNLOCK_TOKENS_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    map[slug.toLowerCase()] = token;
    sessionStorage.setItem(CARD_UNLOCK_TOKENS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

export function clearCardUnlockTokens() {
  try {
    sessionStorage.removeItem(CARD_UNLOCK_TOKENS_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getStoredJwt(): string | null {
  try {
    return localStorage.getItem(JWT_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredJwt(token: string | null) {
  try {
    if (token) {
      localStorage.setItem(JWT_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(JWT_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function normalizeApiBaseUrl(raw?: string): string {
  const trimmed = (raw || '/api/v1').trim().replace(/\/+$/, '');
  if (!trimmed) return '/api/v1';
  if (/^https?:\/\//i.test(trimmed) && !trimmed.endsWith('/api/v1')) {
    return `${trimmed}/api/v1`;
  }
  return trimmed;
}

export class RestWeddingApiClient {
  private baseUrl: string;
  private warmedUp = false;

  constructor(baseUrl = import.meta.env.VITE_API_BASE_URL) {
    this.baseUrl = normalizeApiBaseUrl(baseUrl);
  }

  /**
   * Fires a single silent background health ping so Render Free wakes up
   * while the visitor is browsing templates (mitigates cold-start latency).
   */
  warmUp() {
    if (this.warmedUp || typeof window === 'undefined') return;
    this.warmedUp = true;
    const trigger = () => {
      void fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        mode: 'cors',
        priority: 'low',
      } as RequestInit).catch(() => {
        // Ignore background warm-up errors
      });
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    if (typeof w.requestIdleCallback === 'function') {
      w.requestIdleCallback(trigger, { timeout: 2000 });
    } else {
      window.setTimeout(trigger, 1200);
    }
  }

  private async request<T>(
    path: string,
    init?: RequestInit & { timeoutMs?: number }
  ): Promise<T> {
    const token = getStoredJwt();
    const { timeoutMs, signal: externalSignal, ...fetchInit } = init || {};
    const effectiveTimeoutMs =
      typeof timeoutMs === 'number'
        ? timeoutMs
        : path.startsWith('/uploads')
          ? 45000
          : 20000;

    const controller = new AbortController();
    const onExternalAbort = () => controller.abort();
    if (externalSignal) {
      if (externalSignal.aborted) {
        controller.abort();
      } else {
        externalSignal.addEventListener('abort', onExternalAbort, { once: true });
      }
    }
    const timer =
      typeof window !== 'undefined'
        ? window.setTimeout(() => controller.abort(), effectiveTimeoutMs)
        : null;

    const hasJsonBody =
      fetchInit.body !== undefined &&
      fetchInit.body !== null &&
      !(typeof FormData !== 'undefined' && fetchInit.body instanceof FormData);

    let res: Response;
    try {
      res = await fetch(`${this.baseUrl}${path}`, {
        ...fetchInit,
        signal: controller.signal,
        headers: {
          ...(hasJsonBody ? { 'Content-Type': 'application/json' } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(fetchInit.headers || {}),
        },
      });
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        throw new ApiError(408, 'Kết nối máy chủ quá thời gian chờ. Vui lòng kiểm tra mạng và thử lại.');
      }
      throw err;
    } finally {
      if (timer !== null) window.clearTimeout(timer);
      if (externalSignal) {
        externalSignal.removeEventListener('abort', onExternalAbort);
      }
    }

    if (!res.ok) {
      let message = `HTTP ${res.status}`;
      try {
        const body = (await res.json()) as { error?: string };
        if (body.error) message = body.error;
      } catch {
        const text = await res.text().catch(() => '');
        if (text) message = text;
      }
      throw new ApiError(res.status, message);
    }

    return (await res.json()) as T;
  }

  healthCheck() {
    return this.request<{ ok: boolean; db: string; timestamp: string }>('/health');
  }

  login(identifier: string, password: string) {
    return this.request<{ user: AuthApiUser; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    });
  }

  register(payload: { fullName: string; email: string; phone: string; password: string }) {
    return this.request<{ user: AuthApiUser; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  getAuthProviders() {
    return this.request<{
      google: { enabled: boolean; clientId: string | null };
    }>('/auth/providers');
  }

  googleLogin(credential: string) {
    return this.request<{ user: AuthApiUser; token: string }>('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ credential }),
    });
  }

  oauthLogin(provider: Exclude<AuthProviderType, 'email'>) {
    return this.request<{ user: AuthApiUser; token: string }>('/auth/oauth', {
      method: 'POST',
      body: JSON.stringify({ provider }),
    });
  }

  getMe() {
    return this.request<{ user: AuthApiUser }>('/auth/me');
  }

  updateProfile(patch: Partial<Pick<UserAccount, 'fullName' | 'phone'>>) {
    return this.request<{ user: AuthApiUser }>('/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  }

  getPublicCardBySlug(slug: string) {
    const editToken = getCardEditToken(slug);
    const unlockToken = getCardUnlockToken(slug);
    const headers: Record<string, string> = {};
    if (editToken) headers['X-Card-Edit-Token'] = editToken;
    if (unlockToken) headers['X-Card-Unlock-Token'] = unlockToken;
    return this.request<WeddingCardData>(`/cards/public/${encodeURIComponent(slug)}`, {
      cache: 'no-store',
      headers: Object.keys(headers).length > 0 ? headers : undefined,
    });
  }

  async unlockPublicCard(slug: string, passcode: string) {
    const res = await this.request<{
      unlocked: boolean;
      unlockToken: string;
      card: WeddingCardData;
    }>(`/cards/public/${encodeURIComponent(slug)}/unlock`, {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    });
    if (res.unlockToken) {
      setCardUnlockToken(slug, res.unlockToken);
    }
    return res;
  }

  listUserCards() {
    return this.request<WeddingCardData[]>('/cards/mine', {
      cache: 'no-store',
    });
  }

  async upsertCard(card: WeddingCardData): Promise<WeddingCardData> {
    const existingEditToken = getCardEditToken(card.slug);
    const saved = await this.request<WeddingCardData & { editToken?: string }>(
      `/cards/${encodeURIComponent(card.slug)}`,
      {
        method: 'PUT',
        headers: existingEditToken ? { 'X-Card-Edit-Token': existingEditToken } : undefined,
        body: JSON.stringify(card),
      }
    );

    if (saved.editToken) {
      setCardEditToken(saved.slug, saved.editToken);
    }

    const { editToken: _discarded, ...cleanCard } = saved;
    return cleanCard;
  }

  listRsvpsForCard(slug: string) {
    const editToken = getCardEditToken(slug);
    return this.request<RsvpSubmission[]>(`/cards/${encodeURIComponent(slug)}/rsvps`, {
      headers: editToken ? { 'X-Card-Edit-Token': editToken } : undefined,
    });
  }

  submitRsvp(payload: Omit<RsvpSubmission, 'id' | 'createdAt'>) {
    const editToken = getCardEditToken(payload.slug);
    const unlockToken = getCardUnlockToken(payload.slug);
    const headers: Record<string, string> = {};
    if (editToken) headers['X-Card-Edit-Token'] = editToken;
    if (unlockToken) headers['X-Card-Unlock-Token'] = unlockToken;
    return this.request<RsvpSubmission>(`/cards/${encodeURIComponent(payload.slug)}/rsvps`, {
      method: 'POST',
      headers: Object.keys(headers).length > 0 ? headers : undefined,
      body: JSON.stringify(payload),
    });
  }

  deleteRsvp(slug: string, rsvpId: string) {
    const editToken = getCardEditToken(slug);
    return this.request<{ deleted: boolean; id: string }>(
      `/cards/${encodeURIComponent(slug)}/rsvps/${encodeURIComponent(rsvpId)}`,
      {
        method: 'DELETE',
        headers: editToken ? { 'X-Card-Edit-Token': editToken } : undefined,
      }
    );
  }

  listWishesForCard(slug: string) {
    const editToken = getCardEditToken(slug);
    const unlockToken = getCardUnlockToken(slug);
    const headers: Record<string, string> = {};
    if (editToken) headers['X-Card-Edit-Token'] = editToken;
    if (unlockToken) headers['X-Card-Unlock-Token'] = unlockToken;
    return this.request<GuestbookWish[]>(`/cards/${encodeURIComponent(slug)}/wishes`, {
      headers: Object.keys(headers).length > 0 ? headers : undefined,
    });
  }

  submitWish(payload: Omit<GuestbookWish, 'id' | 'createdAt'>) {
    const editToken = getCardEditToken(payload.slug);
    const unlockToken = getCardUnlockToken(payload.slug);
    const headers: Record<string, string> = {};
    if (editToken) headers['X-Card-Edit-Token'] = editToken;
    if (unlockToken) headers['X-Card-Unlock-Token'] = unlockToken;
    return this.request<GuestbookWish>(`/cards/${encodeURIComponent(payload.slug)}/wishes`, {
      method: 'POST',
      headers: Object.keys(headers).length > 0 ? headers : undefined,
      body: JSON.stringify(payload),
    });
  }

  deleteWish(slug: string, wishId: string) {
    const editToken = getCardEditToken(slug);
    return this.request<{ deleted: boolean; id: string }>(
      `/cards/${encodeURIComponent(slug)}/wishes/${encodeURIComponent(wishId)}`,
      {
        method: 'DELETE',
        headers: editToken ? { 'X-Card-Edit-Token': editToken } : undefined,
      }
    );
  }

  getBillingStatus() {
    return this.request<BillingStatusResponse>('/billing/status');
  }

  createVipOrder(cardSlug?: string) {
    return this.request<VipOrderRecord>('/billing/vip-orders', {
      method: 'POST',
      body: JSON.stringify({ cardSlug }),
    });
  }

  createRetailOrder(templateId: string, cardSlug?: string) {
    return this.request<VipOrderRecord>('/billing/retail-orders', {
      method: 'POST',
      body: JSON.stringify({ templateId, cardSlug }),
    });
  }

  getVipOrderStatus(orderId: string, cardSlug?: string) {
    const query = cardSlug ? `?cardSlug=${encodeURIComponent(cardSlug)}` : '';
    return this.request<
      VipOrderRecord & {
        planTier: PlanTier;
        vipActivatedAt?: string | null;
        purchasedTemplates?: string[];
        user?: AuthApiUser;
      }
    >(`/billing/vip-orders/${encodeURIComponent(orderId)}/status${query}`);
  }

  confirmVipOrder(orderId: string, cardSlug?: string) {
    return this.request<{
      id: string;
      status: 'pending' | 'paid' | 'expired' | 'refunded';
      planTier: PlanTier;
      paidAt?: string;
      vipActivatedAt?: string | null;
      purchasedTemplates?: string[];
      user?: AuthApiUser;
      message?: string;
    }>(
      `/billing/vip-orders/${encodeURIComponent(orderId)}/confirm`,
      {
        method: 'POST',
        body: JSON.stringify({ cardSlug }),
      }
    );
  }

  downgradePlan(cardSlug?: string) {
    return this.request<{ planTier: PlanTier; user?: AuthApiUser }>('/billing/downgrade', {
      method: 'POST',
      body: JSON.stringify({ cardSlug }),
    });
  }

  uploadMedia(fileName: string, dataUrl: string) {
    return this.request<MediaUploadResponse>('/media/upload', {
      method: 'POST',
      body: JSON.stringify({ fileName, dataUrl }),
    });
  }

  submitContactMessage(payload: {
    name: string;
    contact: string;
    topic: string;
    message: string;
    website?: string;
  }) {
    return this.request<{
      id: string;
      saved: boolean;
      emailDelivered: boolean;
      clientWeb3FormsKey?: string;
      createdAt: string;
    }>('/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }
}

export const apiClient = new RestWeddingApiClient();
