import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  Check,
  ChevronRight,
  Copy,
  CreditCard,
  Crown,
  Download,
  Edit3,
  ExternalLink,
  Heart,
  Lock,
  LogOut,
  MessageCircleHeart,
  Phone,
  Plus,
  Printer,
  QrCode,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { THEME_TOKENS } from '../components/ThemeTokens';
import { VipUpgradeModal } from '../components/VipUpgradeModal';
const PrintPaperStudioModal = lazy(() =>
  import('../components/print/PrintPaperStudioModal').then((m) => ({
    default: m.PrintPaperStudioModal,
  }))
);
import { useAuth } from '../context/AuthContext';
import { useWedding } from '../context/WeddingContext';
import { apiClient, VipOrderRecord } from '../services/apiClient';
import { WeddingCardData } from '../types/wedding';
import { copyTextSafely } from '../utils/slugify';
import { isBirthdayCard } from '../utils/cardDesignSystem';
import { exportGuestListToExcel } from '../utils/excelExport';
import { usePageSeo } from '../utils/seo';
import { buildMessengerZaloShareMessage } from '../utils/sharePreview';

export const DashboardPage: React.FC = () => {
  usePageSeo({
    title: 'Quản Lý Thiệp & Khách Mời — Thiệp 2T',
    description: 'Trang quản lý thiệp cưới, theo dõi xác nhận RSVP, sổ lời chúc phúc và xuất file Excel tại Thiệp 2T.',
    canonicalPath: '/dashboard',
    noindex: true,
  });
  const navigate = useNavigate();
  const { user, isAuthenticated, logout, updateProfile } = useAuth();
  const {
    userCards,
    draft,
    replaceDraft,
    isVip,
    refreshUserCards,
    syncCardFeedback,
    deleteRsvp,
    deleteWish,
    getRsvpsBySlug,
    getWishesBySlug,
  } = useWedding();

  const [vipModalOpen, setVipModalOpen] = useState(false);
  const [printCard, setPrintCard] = useState<WeddingCardData | null>(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState(user?.fullName || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [savedToast, setSavedToast] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [billingOrders, setBillingOrders] = useState<VipOrderRecord[]>([]);
  const [vipActivatedAt, setVipActivatedAt] = useState<string | null>(user?.vipActivatedAt || null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [copiedMsgSlug, setCopiedMsgSlug] = useState<string | null>(null);
  const [cardsLoading, setCardsLoading] = useState(false);
  const [cardsLoadError, setCardsLoadError] = useState<string | null>(null);
  const [deletingItemId, setDeletingItemId] = useState<string | null>(null);
  const [feedbackModalTab, setFeedbackModalTab] = useState<'rsvp' | 'wishes' | null>(null);
  const [feedbackCardSlug, setFeedbackCardSlug] = useState<string>('all');
  const [feedbackStatusFilter, setFeedbackStatusFilter] = useState<'all' | 'attending' | 'declined'>('all');
  const [feedbackSearch, setFeedbackSearch] = useState<string>('');
  const [isRefreshingFeedback, setIsRefreshingFeedback] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !user) return;
    let active = true;
    setCardsLoading(true);
    setCardsLoadError(null);
    Promise.resolve(refreshUserCards())
      .catch((err) => {
        if (active) {
          setCardsLoadError(
            err instanceof Error && err.message
              ? err.message
              : 'Không thể đồng bộ danh sách thiệp từ máy chủ. Đang hiển thị bản lưu cục bộ.'
          );
        }
      })
      .finally(() => {
        if (active) setCardsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated, user, refreshUserCards]);

  useEffect(() => {
    if (!isAuthenticated || !user) return;
    let active = true;
    apiClient
      .getBillingStatus()
      .then((res) => {
        if (!active) return;
        setBillingOrders(res.orders || []);
        setVipActivatedAt(res.vipActivatedAt || user.vipActivatedAt || null);
      })
      .catch(() => {
        // Offline fallback: keep local user state
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated, user, isVip]);

  const cardList = useMemo<WeddingCardData[]>(() => {
    const ownedSlugs = new Set(userCards.map((c) => c.slug));
    const list: WeddingCardData[] = [...userCards];
    const shouldIncludeDraft =
      !ownedSlugs.has(draft.slug) &&
      (userCards.length === 0 || draft.isPublished || draft.slug !== 'hoang-nam-minh-anh');
    if (shouldIncludeDraft) {
      list.unshift(draft);
    }
    return list;
  }, [userCards, draft]);

  const publishedSlugsKey = useMemo(
    () =>
      cardList
        .filter((c) => c.isPublished && c.slug)
        .map((c) => c.slug)
        .join('|'),
    [cardList]
  );

  useEffect(() => {
    if (!isAuthenticated || !user || !publishedSlugsKey) return;
    publishedSlugsKey.split('|').forEach((slug) => {
      if (slug) void syncCardFeedback(slug);
    });
  }, [isAuthenticated, user, publishedSlugsKey, syncCardFeedback]);

  useEffect(() => {
    if (!feedbackModalTab) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFeedbackModalTab(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [feedbackModalTab]);

  const getCardDisplayName = (card: WeddingCardData): string =>
    isBirthdayCard(card)
      ? `Sinh nhật ${card.groom.shortName || card.groom.fullName}`
      : `${card.groom.shortName || card.groom.fullName} & ${card.bride.shortName || card.bride.fullName}`;

  const cardTitleBySlug = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of cardList) {
      map[c.slug] = getCardDisplayName(c);
    }
    return map;
  }, [cardList]);

  const safeDateTimeMs = (raw?: string | null): number => {
    if (!raw) return 0;
    const ms = new Date(raw).getTime();
    return Number.isNaN(ms) ? 0 : ms;
  };

  const formatViDateSafe = (raw?: string | null): string => {
    if (!raw) return '—';
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
  };

  const formatViDateTimeSafe = (raw?: string | null): string => {
    if (!raw) return '—';
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
  };

  const allCardRsvps = useMemo(() => {
    const seen = new Set<string>();
    const combined = cardList.flatMap((c) => getRsvpsBySlug(c.slug));
    return combined
      .filter((r) => {
        if (seen.has(r.id)) return false;
        seen.add(r.id);
        return true;
      })
      .sort((a, b) => safeDateTimeMs(b.createdAt) - safeDateTimeMs(a.createdAt));
  }, [cardList, getRsvpsBySlug]);

  const allCardWishes = useMemo(() => {
    const seen = new Set<string>();
    const combined = cardList.flatMap((c) => getWishesBySlug(c.slug));
    return combined
      .filter((w) => {
        if (seen.has(w.id)) return false;
        seen.add(w.id);
        return true;
      })
      .sort((a, b) => safeDateTimeMs(b.createdAt) - safeDateTimeMs(a.createdAt));
  }, [cardList, getWishesBySlug]);

  const scopedRsvps = useMemo(() => {
    const byCard =
      feedbackCardSlug === 'all'
        ? allCardRsvps
        : allCardRsvps.filter((r) => r.slug === feedbackCardSlug);
    const byStatus =
      feedbackStatusFilter === 'all'
        ? byCard
        : byCard.filter((r) => r.status === feedbackStatusFilter);
    const q = feedbackSearch.trim().toLowerCase();
    if (!q) return byStatus;
    return byStatus.filter((r) =>
      [r.guestName, r.phone, r.note, cardTitleBySlug[r.slug] || '']
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [allCardRsvps, feedbackCardSlug, feedbackStatusFilter, feedbackSearch, cardTitleBySlug]);

  const scopedWishes = useMemo(() => {
    const byCard =
      feedbackCardSlug === 'all'
        ? allCardWishes
        : allCardWishes.filter((w) => w.slug === feedbackCardSlug);
    const q = feedbackSearch.trim().toLowerCase();
    if (!q) return byCard;
    return byCard.filter((w) =>
      [w.authorName, w.relationship, w.message, cardTitleBySlug[w.slug] || '']
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [allCardWishes, feedbackCardSlug, feedbackSearch, cardTitleBySlug]);

  const scopedRsvpsForStats = useMemo(
    () =>
      feedbackCardSlug === 'all'
        ? allCardRsvps
        : allCardRsvps.filter((r) => r.slug === feedbackCardSlug),
    [allCardRsvps, feedbackCardSlug]
  );

  const openFeedbackModal = (tab: 'rsvp' | 'wishes', slug: string = 'all') => {
    setFeedbackCardSlug(slug);
    setFeedbackStatusFilter('all');
    setFeedbackSearch('');
    setFeedbackModalTab(tab);
  };

  const handleRefreshFeedback = async () => {
    if (isRefreshingFeedback) return;
    setIsRefreshingFeedback(true);
    try {
      await refreshUserCards();
      const slugs = cardList.filter((c) => c.isPublished && c.slug).map((c) => c.slug);
      await Promise.all(slugs.map((s) => syncCardFeedback(s)));
    } finally {
      setIsRefreshingFeedback(false);
    }
  };

  const handleExportDashboardExcel = () => {
    if (!isVip) {
      setVipModalOpen(true);
      return;
    }

    const selectedCard =
      feedbackCardSlug === 'all'
        ? undefined
        : cardList.find((c) => c.slug === feedbackCardSlug);

    const exportRsvps =
      feedbackCardSlug === 'all'
        ? allCardRsvps
        : allCardRsvps.filter((r) => r.slug === feedbackCardSlug);
    const exportWishes =
      feedbackCardSlug === 'all'
        ? allCardWishes
        : allCardWishes.filter((w) => w.slug === feedbackCardSlug);

    exportGuestListToExcel({
      slug: selectedCard ? selectedCard.slug : 'tong-hop-thiep-2t',
      eventTitle: selectedCard
        ? getCardDisplayName(selectedCard)
        : `Tổng hợp ${cardList.length} thiệp (${user?.fullName || 'Thiệp 2T'})`,
      isBirthday: selectedCard ? isBirthdayCard(selectedCard) : false,
      rsvps: exportRsvps,
      wishes: exportWishes,
      cardTitleBySlug: selectedCard ? undefined : cardTitleBySlug,
    });
  };

  if (!isAuthenticated || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-luxury-paper px-4 text-center">
        <div className="max-w-md rounded-3xl border border-[#E6DDD3] bg-white p-8 shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F3ECE7] text-[#C5A059]">
            <User className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-semibold text-[#1F1F1F]">
            Vui Lòng Đăng Nhập
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#6B645C]">
            Đăng nhập tài khoản Thiệp 2T để quản lý các thiệp cưới của bạn, xem thống kê RSVP và lời chúc phúc.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link
              to="/auth"
              className="inline-flex items-center justify-center rounded-full bg-[#1F1F1F] px-6 py-3 text-xs font-semibold text-white hover:bg-[#333333]"
            >
              Đăng nhập / Đăng ký
            </Link>
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-full border border-[#E6DDD3] bg-[#FAF8F5] px-5 py-3 text-xs font-semibold text-[#1F1F1F]"
            >
              Về trang chủ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalRsvpCount = allCardRsvps.length;
  const totalWishCount = allCardWishes.length;
  const publishedCardCount = cardList.filter((c) => c.isPublished).length;

  const handleCopyCardLink = async (slug: string) => {
    const shareUrl = `${window.location.origin}/cuoi/${slug}`;
    const ok = await copyTextSafely(shareUrl);
    if (!ok) return;
    setCopiedSlug(slug);
    window.setTimeout(() => {
      setCopiedSlug((prev) => (prev === slug ? null : prev));
    }, 2200);
  };

  const handleCopyCardInviteMessage = async (card: WeddingCardData) => {
    const shareUrl = `${window.location.origin}/cuoi/${card.slug}`;
    const msg = buildMessengerZaloShareMessage(card, '', shareUrl, isBirthdayCard(card));
    const ok = await copyTextSafely(msg);
    if (!ok) return;
    setCopiedMsgSlug(card.slug);
    window.setTimeout(() => {
      setCopiedMsgSlug((prev) => (prev === card.slug ? null : prev));
    }, 2400);
  };

  const handleDeleteRsvpItem = async (slug: string, id: string) => {
    if (deletingItemId) return;
    setDeletingItemId(id);
    setActionError(null);
    try {
      await deleteRsvp(slug, id);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Không thể xóa phản hồi RSVP lúc này. Vui lòng thử lại.'
      );
    } finally {
      setDeletingItemId(null);
    }
  };

  const handleDeleteWishItem = async (slug: string, id: string) => {
    if (deletingItemId) return;
    setDeletingItemId(id);
    setActionError(null);
    try {
      await deleteWish(slug, id);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Không thể xóa lời chúc lúc này. Vui lòng thử lại.'
      );
    } finally {
      setDeletingItemId(null);
    }
  };

  const handleEditCard = (card: WeddingCardData) => {
    replaceDraft(card);
    navigate('/create');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingProfile) return;
    setSavingProfile(true);
    setActionError(null);
    try {
      const res = await updateProfile({
        fullName: profileName.trim() || user.fullName,
        phone: profilePhone.trim() || user.phone,
      });
      if (!res.ok) {
        setActionError(res.error || 'Không thể lưu thay đổi hồ sơ. Vui lòng thử lại.');
        return;
      }
      setEditingProfile(false);
      setSavedToast(true);
      window.setTimeout(() => setSavedToast(false), 3000);
    } finally {
      setSavingProfile(false);
    }
  };

  const initials = user.fullName
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('');

  return (
    <div className="min-h-screen bg-luxury-paper text-[#1F1F1F]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#E6DDD3] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3.5 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Link
              to="/"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E6DDD3] text-[#6B645C] hover:border-[#C5A059] hover:text-[#1F1F1F]"
              title="Về trang chủ"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="sm:hidden">
              <BrandLogo compact />
            </div>
            <div className="hidden sm:block">
              <BrandLogo />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/create"
              className="btn-bridal-gold inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition sm:px-4"
            >
              <Plus className="h-3.5 w-3.5 text-white" />
              <span className="sm:hidden">Tạo thiệp</span>
              <span className="hidden sm:inline">Tạo / Sửa thiệp</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#E6DDD3] bg-white px-2.5 text-xs font-medium text-[#6B645C] hover:border-red-300 hover:text-[#8B1E24] sm:px-3.5"
              title="Đăng xuất"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {cardsLoading && (
          <div className="mb-4 flex items-center gap-2 rounded-2xl border border-[#E6DDD3] bg-white px-4 py-2.5 text-xs font-medium text-[#6B645C]">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#C5A059] border-t-transparent" />
            <span>Đang đồng bộ danh sách thiệp từ máy chủ...</span>
          </div>
        )}
        {cardsLoadError && (
          <div
            role="status"
            className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-800"
          >
            <span>{cardsLoadError}</span>
            <button
              type="button"
              onClick={() => setCardsLoadError(null)}
              className="shrink-0 cursor-pointer rounded-full px-2 py-0.5 text-[11px] font-semibold hover:bg-amber-100"
            >
              Đóng
            </button>
          </div>
        )}
        {actionError && (
          <div
            role="alert"
            className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
          >
            <span>{actionError}</span>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="shrink-0 cursor-pointer rounded-full px-2 py-0.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
            >
              Đóng
            </button>
          </div>
        )}
        {/* Account Overview Card */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-3xl border border-[#E6DDD3] bg-white p-6 shadow-sm lg:col-span-2">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.fullName}
                    referrerPolicy="no-referrer"
                    className="h-14 w-14 shrink-0 rounded-full border border-[#E6DDD3] object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#1F1F1F] font-serif text-lg font-semibold text-[#E8CFA0]">
                    {initials || '2T'}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-serif text-xl font-semibold text-[#1F1F1F] sm:text-2xl">
                      {user.fullName}
                    </h1>
                    {isVip ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#1F1F1F] px-2.5 py-0.5 text-[10px] font-bold text-[#E8CFA0] ring-1 ring-[#C5A059]/60">
                        <Crown className="h-3 w-3 text-[#C5A059]" /> TÀI KHOẢN VIP
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#E6DDD3] bg-[#F3ECE7] px-2.5 py-0.5 text-[10px] font-semibold text-[#6B645C]">
                        TÀI KHOẢN THƯỜNG (FREE)
                      </span>
                    )}
                  </div>
                  <p className="mt-1 break-all text-xs text-[#6B645C]">
                    {user.email} • {user.phone}
                  </p>
                  <p className="mt-1 text-[11px] text-[#8E847A]">
                    Ngày tham gia: {formatViDateSafe(user.createdAt)}
                    {isVip && vipActivatedAt
                      ? ` • Kích hoạt VIP: ${formatViDateTimeSafe(vipActivatedAt)}`
                      : ''}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setProfileName(user.fullName);
                  setProfilePhone(user.phone);
                  setEditingProfile((v) => !v);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 self-start rounded-full border border-[#E6DDD3] bg-[#FAF8F5] px-4 py-2 text-xs font-semibold text-[#1F1F1F] hover:border-[#C5A059]"
              >
                <Edit3 className="h-3.5 w-3.5 text-[#C5A059]" />
                <span>Cập nhật hồ sơ</span>
              </button>
            </div>

            {savedToast && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs text-emerald-700">
                <Check className="h-4 w-4" />
                <span>Đã lưu thông tin hồ sơ tài khoản.</span>
              </div>
            )}

            {editingProfile && (
              <form
                onSubmit={handleSaveProfile}
                className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-[#E6DDD3] bg-[#FAF8F5] p-4 sm:grid-cols-3"
              >
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder="Họ và tên"
                  className="rounded-xl border border-[#E6DDD3] bg-white px-3 py-2 text-xs outline-none focus:border-[#C5A059]"
                />
                <input
                  type="tel"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  placeholder="Số điện thoại"
                  className="rounded-xl border border-[#E6DDD3] bg-white px-3 py-2 text-xs outline-none focus:border-[#C5A059]"
                />
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="cursor-pointer rounded-xl bg-[#1F1F1F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingProfile ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              </form>
            )}

            {/* Free vs VIP Account Entitlements Summary */}
            <div className="mt-5 rounded-2xl border border-[#E6DDD3] bg-[#FAF8F5] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F1F1F]">
                  <ShieldCheck className="h-4 w-4 text-[#C5A059]" />
                  <span>
                    {isVip
                      ? 'Quyền lợi Tài khoản VIP đang áp dụng'
                      : 'Thông số Tài khoản Thường (Miễn phí) hiện tại'}
                  </span>
                </span>
                <span className="text-[11px] font-medium text-[#6B645C]">
                  {isVip ? 'Hiệu lực: Vĩnh viễn' : 'Giới hạn gói cơ bản'}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {(isVip
                  ? [
                      { label: 'Mẫu thiệp & Phong bì cao cấp', value: 'Mở khóa toàn bộ kho mẫu VIP + dấu sáp vàng', unlocked: true },
                      { label: 'Album ảnh cưới HD', value: 'Không giới hạn số ảnh', unlocked: true },
                      { label: 'Xác nhận RSVP & Excel', value: 'Không giới hạn + Xuất Excel', unlocked: true },
                      { label: 'Nhạc MP3 & Xóa logo', value: 'Đã mở khóa toàn bộ', unlocked: true },
                    ]
                  : [
                      { label: 'Mẫu thiệp & Phong bì', value: 'Bản 2D tối giản • Có logo', unlocked: false },
                      { label: 'Album ảnh cưới', value: 'Tối đa 6 ảnh / thiệp', unlocked: false },
                      { label: 'Xác nhận RSVP', value: 'Tối đa 50 lượt / thiệp', unlocked: false },
                      { label: 'Nhạc MP3 & Xuất Excel', value: 'Chưa mở khóa (Thuộc VIP)', unlocked: false },
                    ]
                ).map((item) => (
                  <div
                    key={item.label}
                    className="flex flex-col items-start justify-between gap-1 rounded-xl border border-[#E6DDD3]/80 bg-white px-3 py-2 text-xs sm:flex-row sm:items-center sm:gap-2"
                  >
                    <span className="flex items-center gap-1.5 text-[#6B645C]">
                      {item.unlocked ? (
                        <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 shrink-0 text-[#C5A059]" />
                      )}
                      <span>{item.label}</span>
                    </span>
                    <span className="font-semibold text-[#1F1F1F]">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* VIP Status & VietQR Payment Card */}
          <div
            className={`flex flex-col justify-between rounded-3xl p-6 shadow-lg ${
              isVip
                ? 'border border-[#C5A059] bg-[#1F1F1F] text-white'
                : 'border border-[#C5A059]/60 bg-gradient-to-br from-[#1F1F1F] to-[#2C261F] text-white'
            }`}
          >
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#C5A059]/20 px-3 py-1 text-[11px] font-semibold text-[#E8CFA0]">
                <Crown className="h-3.5 w-3.5" />
                <span>{isVip ? 'Gói VIP Đang Hoạt Động' : 'Tài Khoản Thường • Nâng Cấp VIP'}</span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-white/80">
                {isVip
                  ? 'Tài khoản của bạn đã mở khóa toàn bộ đặc quyền VIP trọn đời: trọn bộ kho mẫu VIP tiêu chuẩn, xóa logo thương hiệu, nhạc MP3 & RSVP không giới hạn.'
                  : 'Thanh toán qua VietQR MB Bank (99.000đ) để hệ thống tự động xác nhận giao dịch và mở khóa Tài khoản VIP trọn đời.'}
              </p>

              {!isVip && (
                <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-3 text-[11px] text-white/85">
                  <p className="flex items-center gap-1.5 font-semibold text-[#E8CFA0]">
                    <QrCode className="h-3.5 w-3.5" />
                    <span>Liên kết thanh toán VietQR tự động:</span>
                  </p>
                  <p className="mt-1">MB Bank • STK: 0969856119 • LE THANH TUNG</p>
                </div>
              )}

              {billingOrders.length > 0 && (
                <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-3 text-[11px]">
                  <p className="flex items-center gap-1.5 font-semibold text-white/90">
                    <CreditCard className="h-3.5 w-3.5 text-[#E8CFA0]" />
                    <span>Giao dịch nâng cấp gần nhất</span>
                  </p>
                  {billingOrders.slice(0, 2).map((ord) => (
                    <div
                      key={ord.id}
                      className="mt-1.5 flex items-center justify-between text-white/75"
                    >
                      <span className="font-mono">{ord.transferContent}</span>
                      <span
                        className={
                          ord.status === 'paid' ? 'font-semibold text-emerald-300' : 'text-amber-300'
                        }
                      >
                        {ord.status === 'paid'
                          ? 'Đã thanh toán'
                          : ord.status === 'expired'
                            ? 'Hết hạn'
                            : 'Chờ chuyển khoản'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setVipModalOpen(true)}
              className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#C5A059] py-2.5 text-xs font-semibold text-[#1F1F1F] transition hover:bg-[#D5B26E]"
            >
              {isVip ? (
                <>
                  <CalendarClock className="h-3.5 w-3.5" />
                  <span>Xem thông tin Gói VIP</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Thanh toán VietQR &amp; Lên VIP (99k)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Quick KPI Overview Strip */}
        <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
          <div className="luxury-card-shadow rounded-2xl border border-[#E6DDD3] bg-white p-4">
            <div className="flex items-center justify-between text-[11px] font-medium text-[#6B645C]">
              <span>Thiệp của bạn</span>
              <Heart className="h-4 w-4 text-[#C5A059]" />
            </div>
            <p className="mt-2 font-serif text-2xl font-semibold text-[#1F1F1F]">
              {cardList.length}
            </p>
            <p className="mt-0.5 text-[11px] text-[#6B645C]">
              {publishedCardCount} thiệp đã xuất bản
            </p>
          </div>

          <button
            type="button"
            onClick={() => openFeedbackModal('rsvp', 'all')}
            className="luxury-card-shadow group cursor-pointer rounded-2xl border border-[#E6DDD3] bg-white p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:border-[#C5A059] hover:shadow-md"
          >
            <div className="flex items-center justify-between text-[11px] font-medium text-[#6B645C]">
              <span>Tổng xác nhận RSVP</span>
              <Users className="h-4 w-4 text-[#C5A059] transition group-hover:scale-110" />
            </div>
            <p className="mt-2 font-serif text-2xl font-semibold text-[#1F1F1F]">
              {totalRsvpCount}
            </p>
            <p className="mt-0.5 flex items-center justify-between gap-1 text-[11px] text-[#6B645C] group-hover:text-[#9A7432]">
              <span>Xem khách &amp; xuất Excel</span>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 transition group-hover:translate-x-0.5" />
            </p>
          </button>

          <button
            type="button"
            onClick={() => openFeedbackModal('wishes', 'all')}
            className="luxury-card-shadow group cursor-pointer rounded-2xl border border-[#E6DDD3] bg-white p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:border-[#8B1E24]/50 hover:shadow-md"
          >
            <div className="flex items-center justify-between text-[11px] font-medium text-[#6B645C]">
              <span>Tổng lời chúc phúc</span>
              <MessageCircleHeart className="h-4 w-4 text-[#8B1E24] transition group-hover:scale-110" />
            </div>
            <p className="mt-2 font-serif text-2xl font-semibold text-[#1F1F1F]">
              {totalWishCount}
            </p>
            <p className="mt-0.5 flex items-center justify-between gap-1 text-[11px] text-[#6B645C] group-hover:text-[#8B1E24]">
              <span>Xem lời chúc &amp; xuất Excel</span>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 transition group-hover:translate-x-0.5" />
            </p>
          </button>

          <div className="luxury-card-shadow rounded-2xl border border-[#E6DDD3] bg-white p-4">
            <div className="flex items-center justify-between text-[11px] font-medium text-[#6B645C]">
              <span>Gói tài khoản</span>
              <Crown className={`h-4 w-4 ${isVip ? 'text-[#C5A059]' : 'text-[#9A9188]'}`} />
            </div>
            <p className="mt-2 font-serif text-2xl font-semibold text-[#1F1F1F]">
              {isVip ? 'VIP Độc Bản' : 'Cơ Bản'}
            </p>
            <p className="mt-0.5 text-[11px] text-[#6B645C]">
              {isVip ? 'Đã mở khóa trọn bộ' : 'Giới hạn 6 ảnh • Có logo'}
            </p>
          </div>
        </div>

        {/* My Wedding Cards Section */}
        <div className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#1F1F1F]">
                Thiệp Cưới Của Tôi
              </h2>
              <p className="text-xs text-[#6B645C]">
                Bản nháp đang chỉnh sửa và các thiệp đã xuất bản gần đây
              </p>
            </div>
            <Link
              to="/create"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A059] bg-white px-4 py-2 text-xs font-semibold text-[#8F6E2C] hover:bg-[#F3ECE7]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Mở trình thiết kế</span>
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cardList.map((card, index) => {
              const rsvpCount = getRsvpsBySlug(card.slug).length;
              const wishCount = getWishesBySlug(card.slug).length;
              const theme = THEME_TOKENS[card.themeId] || THEME_TOKENS['modern-ivory'];
              const isCurrentDraft = card.slug === draft.slug;
              const isCopied = copiedSlug === card.slug;

              return (
                <div
                  key={`${card.slug}-${index}`}
                  className="luxury-card-shadow luxury-card-shadow-hover group flex flex-col overflow-hidden rounded-3xl border border-[#E6DDD3] bg-white transition duration-300 hover:-translate-y-1 hover:border-[#C5A059]/60"
                >
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={card.heroPhotoUrl || '/images/vn-wedding/couple-studio-ivory.webp'}
                      alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                      onError={(e) => {
                        const el = e.currentTarget;
                        if (el.dataset.fallbackApplied) return;
                        el.dataset.fallbackApplied = '1';
                        el.src = '/images/vn-wedding/couple-studio-ivory.webp';
                      }}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                    <div className="absolute left-3.5 top-3.5 flex flex-wrap items-center gap-1.5">
                      {isCurrentDraft && (
                        <span className="rounded-full bg-[#C5A059] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                          Đang chỉnh sửa
                        </span>
                      )}
                      <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold text-[#1F1F1F]">
                        {theme.shortLabel}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          card.isVip
                            ? 'bg-[#1F1F1F]/90 text-[#E8CFA0]'
                            : 'bg-emerald-600/90 text-white'
                        }`}
                      >
                        {card.isVip ? 'VIP' : 'Miễn phí'}
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-4 right-4 text-white">
                      <h3 className="font-serif text-xl font-semibold">
                        {card.groom.shortName} &amp; {card.bride.shortName}
                      </h3>
                      <p className="text-[11px] text-white/80">/cuoi/{card.slug}</p>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div className="flex items-center justify-between text-xs text-[#6B645C]">
                      <button
                        type="button"
                        onClick={() => openFeedbackModal('rsvp', card.slug)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full px-1.5 py-0.5 transition hover:bg-[#FAF4E8] hover:text-[#1F1F1F]"
                        title="Xem danh sách khách RSVP của thiệp này"
                      >
                        <Users className="h-3.5 w-3.5 text-[#C5A059]" />
                        <span>{rsvpCount} RSVP</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openFeedbackModal('wishes', card.slug)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full px-1.5 py-0.5 transition hover:bg-[#FFF5F5] hover:text-[#8B1E24]"
                        title="Xem danh sách lời chúc của thiệp này"
                      >
                        <MessageCircleHeart className="h-3.5 w-3.5 text-[#8B1E24]" />
                        <span>{wishCount} lời chúc</span>
                      </button>
                      <span className="inline-flex items-center gap-1">
                        <Heart className="h-3.5 w-3.5 text-[#C5A059]" />
                        {card.isPublished ? 'Đã xuất bản' : 'Bản nháp'}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleEditCard(card)}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#E6DDD3] bg-[#FAF8F5] py-2 text-xs font-semibold text-[#1F1F1F] transition hover:border-[#C5A059]"
                      >
                        <Edit3 className="h-3.5 w-3.5 text-[#C5A059]" />
                        <span>Chỉnh sửa</span>
                      </button>
                      <button
                        type="button"
                        disabled={!card.isPublished}
                        onClick={() => handleCopyCardLink(card.slug)}
                        title={
                          card.isPublished
                            ? 'Sao chép đường dẫn thiệp'
                            : 'Xuất bản thiệp trước khi chia sẻ'
                        }
                        className="inline-flex h-8.5 w-8.5 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E6DDD3] bg-white text-[#6B645C] transition hover:border-[#C5A059] hover:text-[#1F1F1F] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        {isCopied ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                      {card.isPublished ? (
                        <Link
                          to={`/cuoi/${card.slug}`}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#1F1F1F] py-2 text-xs font-semibold text-white transition hover:bg-[#333333]"
                        >
                          <span>Xem thiệp</span>
                          <ExternalLink className="h-3.5 w-3.5 text-[#C5A059]" />
                        </Link>
                      ) : (
                        <button
                          type="button"
                          disabled
                          title="Xuất bản thiệp trước khi chia sẻ"
                          className="inline-flex flex-1 cursor-not-allowed items-center justify-center gap-1.5 rounded-full bg-[#1F1F1F]/40 py-2 text-xs font-semibold text-white"
                        >
                          <span>Chưa xuất bản</span>
                        </button>
                      )}
                    </div>

                    <div className="mt-2 grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        disabled={!card.isPublished}
                        title={
                          card.isPublished
                            ? 'Chép lời mời gửi Zalo/Messenger'
                            : 'Xuất bản thiệp trước khi chia sẻ'
                        }
                        onClick={() => handleCopyCardInviteMessage(card)}
                        className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-full border py-1.5 text-[10.5px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-45 ${
                          copiedMsgSlug === card.slug
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-[#0068FF]/25 bg-[#EEF5FF] text-[#0068FF] hover:bg-[#DFECFF]'
                        }`}
                      >
                        {copiedMsgSlug === card.slug ? (
                          <>
                            <Check className="h-3 w-3" /> Đã chép lời mời
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" /> Chép gửi Zalo/Mes
                          </>
                        )}
                      </button>
                      <Link
                        to={`/thu-moi-facebook?slug=${encodeURIComponent(card.slug)}`}
                        className="inline-flex items-center justify-center gap-1 rounded-full border border-[#1877F2]/25 bg-[#F0F7FF] py-1.5 text-[10.5px] font-semibold text-[#1877F2] transition hover:bg-[#E1EFFF]"
                      >
                        <Sparkles className="h-3 w-3" />
                        <span>Đăng Facebook</span>
                      </Link>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPrintCard(card)}
                      className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#DFC79A] bg-[#FFFBF2] py-1.5 text-[11px] font-semibold text-[#8A6522] transition hover:border-[#C5A059] hover:bg-[#FAF0DC]"
                    >
                      <Printer className="h-3.5 w-3.5 text-[#B48836]" />
                      <span>Tạo mẫu in thiệp giấy (PDF / 300 DPI)</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {feedbackModalTab && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setFeedbackModalTab(null)}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl border border-[#E6DDD3] bg-[#FAF8F5] shadow-2xl sm:max-h-[86vh] sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6DDD3] bg-white px-5 py-4 sm:px-6">
              <div>
                <h2 className="font-serif text-xl font-semibold text-[#1F1F1F] sm:text-2xl">
                  Danh Sách Khách Mời &amp; Lời Chúc
                </h2>
                <p className="mt-0.5 text-xs text-[#6B645C]">
                  {feedbackCardSlug === 'all'
                    ? `Tổng hợp tất cả ${cardList.length} thiệp của bạn`
                    : `Thiệp: ${cardTitleBySlug[feedbackCardSlug] || feedbackCardSlug}`}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleRefreshFeedback()}
                  disabled={isRefreshingFeedback}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E6DDD3] bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-[#6B645C] transition hover:border-[#C5A059] hover:text-[#1F1F1F] disabled:opacity-60"
                  title="Tải lại dữ liệu mới nhất"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isRefreshingFeedback ? 'animate-spin' : ''}`} />
                  <span className="hidden sm:inline">Làm mới</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportDashboardExcel}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold shadow-xs transition ${
                    isVip
                      ? 'bg-[#1F1F1F] text-white hover:bg-[#333333]'
                      : 'border border-[#C5A059] bg-[#F3ECE7] text-[#8F6E2C] hover:bg-[#C5A059] hover:text-white'
                  }`}
                >
                  {isVip ? (
                    <Download className="h-3.5 w-3.5 text-[#C5A059]" />
                  ) : (
                    <Lock className="h-3.5 w-3.5" />
                  )}
                  <span>{isVip ? 'Xuất file Excel' : 'Xuất Excel (VIP)'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFeedbackModalTab(null)}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E6DDD3] bg-white text-[#6B645C] transition hover:border-[#1F1F1F] hover:text-[#1F1F1F]"
                  aria-label="Đóng"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Tabs + Filters */}
            <div className="space-y-3 border-b border-[#E6DDD3] bg-white/80 px-5 py-3.5 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="inline-flex rounded-full border border-[#E6DDD3] bg-[#FAF8F5] p-1">
                  <button
                    type="button"
                    onClick={() => setFeedbackModalTab('rsvp')}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      feedbackModalTab === 'rsvp'
                        ? 'bg-[#1F1F1F] text-white shadow-xs'
                        : 'text-[#6B645C] hover:text-[#1F1F1F]'
                    }`}
                  >
                    <Users className="h-3.5 w-3.5 text-[#C5A059]" />
                    <span>Khách mời RSVP ({scopedRsvpsForStats.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFeedbackModalTab('wishes')}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      feedbackModalTab === 'wishes'
                        ? 'bg-[#8B1E24] text-white shadow-xs'
                        : 'text-[#6B645C] hover:text-[#1F1F1F]'
                    }`}
                  >
                    <MessageCircleHeart className="h-3.5 w-3.5" />
                    <span>
                      Lời chúc phúc (
                      {feedbackCardSlug === 'all'
                        ? allCardWishes.length
                        : allCardWishes.filter((w) => w.slug === feedbackCardSlug).length}
                      )
                    </span>
                  </button>
                </div>

                {cardList.length > 1 && (
                  <select
                    value={feedbackCardSlug}
                    onChange={(e) => setFeedbackCardSlug(e.target.value)}
                    className="max-w-full rounded-full border border-[#E6DDD3] bg-white px-3.5 py-1.5 text-xs font-medium text-[#1F1F1F] outline-none focus:border-[#C5A059]"
                  >
                    <option value="all">Tất cả thiệp ({cardList.length})</option>
                    {cardList.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {getCardDisplayName(c)} ({getRsvpsBySlug(c.slug).length} RSVP •{' '}
                        {getWishesBySlug(c.slug).length} chúc)
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9A9188]" />
                  <input
                    type="text"
                    value={feedbackSearch}
                    onChange={(e) => setFeedbackSearch(e.target.value)}
                    placeholder={
                      feedbackModalTab === 'rsvp'
                        ? 'Tìm theo tên khách, số điện thoại, ghi chú...'
                        : 'Tìm theo tên người gửi, mối quan hệ, nội dung lời chúc...'
                    }
                    className="w-full rounded-xl border border-[#E6DDD3] bg-white py-2 pl-9 pr-3 text-xs text-[#1F1F1F] outline-none focus:border-[#C5A059]"
                  />
                </div>

                {feedbackModalTab === 'rsvp' && (
                  <div className="flex items-center gap-1.5">
                    {(
                      [
                        { id: 'all', label: 'Tất cả' },
                        { id: 'attending', label: 'Sẽ tham dự' },
                        { id: 'declined', label: 'Không tham dự' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setFeedbackStatusFilter(opt.id)}
                        className={`cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                          feedbackStatusFilter === opt.id
                            ? 'bg-[#C5A059] text-white'
                            : 'border border-[#E6DDD3] bg-white text-[#6B645C] hover:border-[#C5A059]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {feedbackModalTab === 'rsvp' && (() => {
                const attending = scopedRsvpsForStats.filter((r) => r.status === 'attending');
                const declinedCount = scopedRsvpsForStats.length - attending.length;
                const totalGuests = attending.reduce((sum, r) => sum + (Number(r.guestCount) || 0), 0);
                const groomGuests = attending
                  .filter((r) => r.side === 'groom')
                  .reduce((sum, r) => sum + (Number(r.guestCount) || 0), 0);
                const brideGuests = attending
                  .filter((r) => r.side === 'bride')
                  .reduce((sum, r) => sum + (Number(r.guestCount) || 0), 0);

                return (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/70 px-3 py-2">
                      <p className="text-[10px] font-medium text-emerald-700">Sẽ tham dự</p>
                      <p className="font-serif text-lg font-semibold text-emerald-800">
                        {attending.length} <span className="font-sans text-[11px] font-normal">nhóm</span>
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#E6DDD3] bg-[#FAF4E8] px-3 py-2">
                      <p className="text-[10px] font-medium text-[#8F6E2C]">Tổng số khách</p>
                      <p className="font-serif text-lg font-semibold text-[#1F1F1F]">
                        {totalGuests} <span className="font-sans text-[11px] font-normal text-[#6B645C]">người</span>
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#E6DDD3] bg-white px-3 py-2">
                      <p className="text-[10px] font-medium text-[#6B645C]">Nhà Trai / Nhà Gái</p>
                      <p className="font-serif text-lg font-semibold text-[#1F1F1F]">
                        {groomGuests} <span className="text-xs text-[#9A9188]">/</span> {brideGuests}
                      </p>
                    </div>
                    <div className="rounded-xl border border-red-200/60 bg-red-50/60 px-3 py-2">
                      <p className="text-[10px] font-medium text-red-700">Không tham dự</p>
                      <p className="font-serif text-lg font-semibold text-red-800">{declinedCount}</p>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Scrollable List Content */}
            <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6">
              {feedbackModalTab === 'rsvp' ? (
                scopedRsvps.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E6DDD3] bg-white px-6 py-12 text-center">
                    <Users className="h-9 w-9 text-[#C5A059]/60" />
                    <p className="mt-3 font-serif text-lg font-semibold text-[#1F1F1F]">
                      Chưa có khách mời xác nhận
                    </p>
                    <p className="mt-1 max-w-md text-xs leading-relaxed text-[#6B645C]">
                      Khi khách mời mở link thiệp và điền biểu mẫu xác nhận tham dự (RSVP), danh sách sẽ tự động cập nhật tại đây để bạn theo dõi và xuất ra file Excel.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {scopedRsvps.map((r) => {
                      const isAttending = r.status === 'attending';
                      return (
                        <div
                          key={r.id}
                          className="rounded-2xl border border-[#E6DDD3] bg-white p-4 shadow-2xs transition hover:border-[#C5A059]/60"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-sm font-semibold text-[#1F1F1F]">
                                  {r.guestName}
                                </h3>
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                    isAttending
                                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                                      : 'bg-red-50 text-red-700 ring-1 ring-red-200'
                                  }`}
                                >
                                  {isAttending ? `Sẽ tham dự • ${r.guestCount} khách` : 'Không tham dự'}
                                </span>
                                <span className="rounded-full bg-[#FAF4E8] px-2.5 py-0.5 text-[10px] font-medium text-[#8F6E2C]">
                                  {r.side === 'groom' ? 'Nhà Trai' : 'Nhà Gái'}
                                </span>
                              </div>
                              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#6B645C]">
                                {r.phone && (() => {
                                  const safeTel = r.phone.replace(/[^\d+*#-]/g, '');
                                  return safeTel ? (
                                    <a
                                      href={`tel:${safeTel}`}
                                      className="inline-flex items-center gap-1 font-medium text-[#1F1F1F] hover:text-[#C5A059]"
                                    >
                                      <Phone className="h-3 w-3 text-[#C5A059]" />
                                      {r.phone}
                                    </a>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 font-medium text-[#6B645C]">
                                      <Phone className="h-3 w-3 text-[#C5A059]" />
                                      {r.phone}
                                    </span>
                                  );
                                })()}
                                {feedbackCardSlug === 'all' && cardTitleBySlug[r.slug] && (
                                  <span className="rounded bg-[#F3ECE7] px-2 py-0.5 text-[10px] font-medium text-[#6B645C]">
                                    Thiệp: {cardTitleBySlug[r.slug]}
                                  </span>
                                )}
                                <span className="text-[#8E847A]">
                                  {formatViDateTimeSafe(r.createdAt)}
                                </span>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={deletingItemId === r.id}
                              onClick={() => void handleDeleteRsvpItem(r.slug, r.id)}
                              title="Xóa phản hồi RSVP này"
                              className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#9A9188] transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          {r.note && (
                            <p className="mt-2.5 rounded-xl bg-[#FAF8F5] px-3 py-2 text-xs italic leading-relaxed text-[#5C544D]">
                              “{r.note}”
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )
              ) : scopedWishes.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E6DDD3] bg-white px-6 py-12 text-center">
                  <MessageCircleHeart className="h-9 w-9 text-[#8B1E24]/50" />
                  <p className="mt-3 font-serif text-lg font-semibold text-[#1F1F1F]">
                    Chưa có lời chúc phúc nào
                  </p>
                  <p className="mt-1 max-w-md text-xs leading-relaxed text-[#6B645C]">
                    Khi khách mời gửi lời chúc trong sổ lưu bút trên thiệp, toàn bộ lời chúc sẽ xuất hiện tại đây và được xuất kèm vào trang tính riêng trong file Excel.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {scopedWishes.map((w) => (
                    <div
                      key={w.id}
                      className="rounded-2xl border border-[#E6DDD3] bg-white p-4 shadow-2xs transition hover:border-[#8B1E24]/30"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-[#1F1F1F]">{w.authorName}</h3>
                          {w.relationship && (
                            <span className="rounded-full bg-[#FFF5F5] px-2.5 py-0.5 text-[10px] font-medium text-[#8B1E24]">
                              {w.relationship}
                            </span>
                          )}
                          {feedbackCardSlug === 'all' && cardTitleBySlug[w.slug] && (
                            <span className="rounded bg-[#F3ECE7] px-2 py-0.5 text-[10px] font-medium text-[#6B645C]">
                              Thiệp: {cardTitleBySlug[w.slug]}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-[#8E847A]">
                            {formatViDateTimeSafe(w.createdAt)}
                          </span>
                          <button
                            type="button"
                            disabled={deletingItemId === w.id}
                            onClick={() => void handleDeleteWishItem(w.slug, w.id)}
                            title="Xóa lời chúc này"
                            className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#9A9188] transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-2.5 rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 text-xs leading-relaxed text-[#2F2A26]">
                        “{w.message}”
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DDD3] bg-white px-5 py-3 text-xs text-[#6B645C] sm:px-6">
              <span>
                File Excel (.xlsx) bao gồm cả 2 trang tính: <strong>Khách mời RSVP</strong> &amp;{' '}
                <strong>Lời chúc phúc</strong>.
              </span>
              <button
                type="button"
                onClick={handleExportDashboardExcel}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#1F1F1F] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#333333] sm:hidden"
              >
                <Download className="h-3.5 w-3.5 text-[#C5A059]" />
                <span>Xuất file Excel</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <Suspense fallback={null}>
        {printCard && (
          <PrintPaperStudioModal
            isOpen={Boolean(printCard)}
            onClose={() => setPrintCard(null)}
            card={printCard}
          />
        )}
      </Suspense>

      <VipUpgradeModal isOpen={vipModalOpen} onClose={() => setVipModalOpen(false)} />
    </div>
  );
};
