import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  Check,
  Copy,
  CreditCard,
  Crown,
  Edit3,
  ExternalLink,
  Heart,
  Lock,
  LogOut,
  MessageCircleHeart,
  Plus,
  QrCode,
  ShieldCheck,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { THEME_TOKENS } from '../components/ThemeTokens';
import { VipUpgradeModal } from '../components/VipUpgradeModal';
import { useAuth } from '../context/AuthContext';
import { useWedding } from '../context/WeddingContext';
import { apiClient, VipOrderRecord } from '../services/apiClient';
import { WeddingCardData } from '../types/wedding';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout, updateProfile } = useAuth();
  const { cards, draft, updateDraft, isVip, syncCardFeedback, getRsvpsBySlug, getWishesBySlug } =
    useWedding();

  const [vipModalOpen, setVipModalOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState(user?.fullName || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [savedToast, setSavedToast] = useState(false);
  const [billingOrders, setBillingOrders] = useState<VipOrderRecord[]>([]);
  const [vipActivatedAt, setVipActivatedAt] = useState<string | null>(user?.vipActivatedAt || null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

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

  useEffect(() => {
    if (!isAuthenticated || !user) return;
    const slugsToSync = new Set<string>();
    if (draft.isPublished && draft.slug) slugsToSync.add(draft.slug);
    for (const c of Object.values(cards)) {
      if (c.isPublished && c.slug) slugsToSync.add(c.slug);
      if (slugsToSync.size >= 6) break;
    }
    slugsToSync.forEach((slug) => {
      void syncCardFeedback(slug);
    });
  }, [isAuthenticated, user, draft.isPublished, draft.slug, cards, syncCardFeedback]);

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

  const cardList: WeddingCardData[] = [
    draft,
    ...Object.values(cards).filter((c) => c.slug !== draft.slug).slice(0, 5),
  ];

  const totalRsvpCount = cardList.reduce((acc, c) => acc + getRsvpsBySlug(c.slug).length, 0);
  const totalWishCount = cardList.reduce((acc, c) => acc + getWishesBySlug(c.slug).length, 0);
  const publishedCardCount = cardList.filter((c) => c.isPublished).length;

  const handleCopyCardLink = async (slug: string) => {
    const shareUrl = `${window.location.origin}/cuoi/${slug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Clipboard fallback skipped silently in restricted contexts
    }
    setCopiedSlug(slug);
    window.setTimeout(() => {
      setCopiedSlug((prev) => (prev === slug ? null : prev));
    }, 2200);
  };

  const handleEditCard = (card: WeddingCardData) => {
    updateDraft(card);
    navigate('/create');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      fullName: profileName.trim() || user.fullName,
      phone: profilePhone.trim() || user.phone,
    });
    setEditingProfile(false);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 3000);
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
                    Ngày tham gia: {new Date(user.createdAt).toLocaleDateString('vi-VN')}
                    {isVip && vipActivatedAt
                      ? ` • Kích hoạt VIP: ${new Date(vipActivatedAt).toLocaleString('vi-VN')}`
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
                  className="cursor-pointer rounded-xl bg-[#1F1F1F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#333333]"
                >
                  Lưu thay đổi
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
                      { label: 'Mẫu thiệp & Phong bì 3D', value: 'Mở khóa 50+ mẫu + sáp vàng', unlocked: true },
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
                  ? 'Tài khoản của bạn đã mở khóa toàn bộ đặc quyền VIP trọn đời: 50+ mẫu thiết kế độc bản, xóa logo thương hiệu, nhạc MP3 & RSVP không giới hạn.'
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

          <div className="luxury-card-shadow rounded-2xl border border-[#E6DDD3] bg-white p-4">
            <div className="flex items-center justify-between text-[11px] font-medium text-[#6B645C]">
              <span>Tổng xác nhận RSVP</span>
              <Users className="h-4 w-4 text-[#C5A059]" />
            </div>
            <p className="mt-2 font-serif text-2xl font-semibold text-[#1F1F1F]">
              {totalRsvpCount}
            </p>
            <p className="mt-0.5 text-[11px] text-[#6B645C]">Lượt khách phản hồi</p>
          </div>

          <div className="luxury-card-shadow rounded-2xl border border-[#E6DDD3] bg-white p-4">
            <div className="flex items-center justify-between text-[11px] font-medium text-[#6B645C]">
              <span>Tổng lời chúc phúc</span>
              <MessageCircleHeart className="h-4 w-4 text-[#8B1E24]" />
            </div>
            <p className="mt-2 font-serif text-2xl font-semibold text-[#1F1F1F]">
              {totalWishCount}
            </p>
            <p className="mt-0.5 text-[11px] text-[#6B645C]">Tin nhắn từ khách mời</p>
          </div>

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
              const isCurrentDraft = index === 0;
              const isCopied = copiedSlug === card.slug;

              return (
                <div
                  key={`${card.slug}-${index}`}
                  className="luxury-card-shadow luxury-card-shadow-hover group flex flex-col overflow-hidden rounded-3xl border border-[#E6DDD3] bg-white transition duration-300 hover:-translate-y-1 hover:border-[#C5A059]/60"
                >
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={card.heroPhotoUrl}
                      alt={`${card.groom.shortName} & ${card.bride.shortName}`}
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
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-[#C5A059]" />
                        {rsvpCount} RSVP
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MessageCircleHeart className="h-3.5 w-3.5 text-[#8B1E24]" />
                        {wishCount} lời chúc
                      </span>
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
                        onClick={() => handleCopyCardLink(card.slug)}
                        title="Sao chép đường dẫn thiệp"
                        className="inline-flex h-8.5 w-8.5 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E6DDD3] bg-white text-[#6B645C] transition hover:border-[#C5A059] hover:text-[#1F1F1F]"
                      >
                        {isCopied ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <Link
                        to={`/cuoi/${card.slug}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#1F1F1F] py-2 text-xs font-semibold text-white transition hover:bg-[#333333]"
                      >
                        <span>Xem thiệp</span>
                        <ExternalLink className="h-3.5 w-3.5 text-[#C5A059]" />
                      </Link>
                    </div>

                    <Link
                      to={`/thu-moi-facebook?slug=${encodeURIComponent(card.slug)}`}
                      className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#1877F2]/25 bg-[#F0F7FF] py-1.5 text-[11px] font-semibold text-[#1877F2] transition hover:bg-[#E1EFFF]"
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>Tạo bài mời đăng Facebook</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <VipUpgradeModal isOpen={vipModalOpen} onClose={() => setVipModalOpen(false)} />
    </div>
  );
};
