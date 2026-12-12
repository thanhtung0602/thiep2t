import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Crown,
  Eye,
  Gift,
  Heart,
  Layers,
  MapPin,
  Menu,
  MessageCircleHeart,
  Music,
  QrCode,
  Search,
  Sparkles,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthModal } from '../components/AuthModal';
import { BrandLogo } from '../components/BrandLogo';
import { TemplateCoverPreview } from '../components/TemplateCoverPreview';
import { THEME_LIST, THEME_TOKENS } from '../components/ThemeTokens';
import { VipUpgradeModal } from '../components/VipUpgradeModal';
import { useAuth } from '../context/AuthContext';
import { useWedding } from '../context/WeddingContext';
import { DEFAULT_WEDDING_CARD } from '../data/sampleData';
import { FULL_TEMPLATE_CATALOG } from '../data/templateCatalog';
import { TemplateCategory, TemplateItem, ThemeId } from '../types/wedding';

const CATEGORY_TABS: { id: TemplateCategory; label: string }[] = [
  { id: 'all', label: `Tất cả (${FULL_TEMPLATE_CATALOG.length})` },
  { id: 'genz-anime', label: 'Chibi • Anime • Gen Z' },
  { id: 'modern', label: 'Hiện đại Tối giản' },
  { id: 'traditional', label: 'Truyền thống Đỏ Vàng' },
  { id: 'floral', label: 'Sân vườn / Floral' },
  { id: 'luxury-dark', label: 'Dạ tiệc Sang trọng' },
  { id: 'destination', label: 'Biển & Du lịch' },
];

const MARQUEE_ITEMS = [
  `${FULL_TEMPLATE_CATALOG.length} MẪU THIỆP ĐỘC BẢN`,
  `${THEME_LIST.length} PHONG CÁCH NGHỆ THUẬT`,
  'BỘ SƯU TẬP CHIBI • ANIME • GEN Z',
  'MỪNG CƯỚI VIETQR 24/7',
  'XÁC NHẬN RSVP TỰ ĐỘNG',
  'KHO NHẠC KHÔNG BẢN QUYỀN & TẢI MP3',
  'LỊCH TRÌNH TIMELINE CHI TIẾT',
  'XUẤT EXCEL KHÁCH MỜI',
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { applyTemplateToDraft, isVip } = useWedding();
  const { user, isAuthenticated, logout } = useAuth();

  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory>('all');
  const [tierFilter, setTierFilter] = useState<'all' | 'free' | 'vip'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [heroTheme, setHeroTheme] = useState<ThemeId>('modern-ivory');
  const [heroEnvelopeOpen, setHeroEnvelopeOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [vipModalOpen, setVipModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredTemplates = FULL_TEMPLATE_CATALOG.filter((tpl) => {
    if (selectedCategory !== 'all' && tpl.category !== selectedCategory) return false;
    if (tierFilter === 'vip' && !tpl.isVip) return false;
    if (tierFilter === 'free' && tpl.isVip) return false;
    if (normalizedQuery) {
      const matchName = tpl.name.toLowerCase().includes(normalizedQuery);
      const matchTags = tpl.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery));
      if (!matchName && !matchTags) return false;
    }
    return true;
  });

  const freeTemplateCount = FULL_TEMPLATE_CATALOG.filter((tpl) => !tpl.isVip).length;
  const vipTemplateCount = FULL_TEMPLATE_CATALOG.length - freeTemplateCount;

  const handleUseTemplate = (tpl: TemplateItem) => {
    applyTemplateToDraft(tpl);
    navigate('/create');
  };

  const heroTokens = THEME_TOKENS[heroTheme];
  const isDarkHeroEnvelope =
    heroTheme === 'royal-crimson' ||
    heroTheme === 'midnight-velvet' ||
    heroTheme === 'espresso-brown' ||
    heroTheme === 'monochrome-noir' ||
    heroTheme === 'genz-y2k-pop';

  return (
    <div className="min-h-screen overflow-x-hidden bg-luxury-paper text-[#1F1F1F]">
      {/* 1. MODERN ARCHITECTURAL TOP BAR */}
      <header className="sticky top-0 z-40 border-b border-[#1F1F1F]/10 bg-[#FAF8F5]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <BrandLogo />

          <nav className="hidden items-center gap-1 rounded-full border border-[#E2D9CE] bg-white/80 p-1 text-xs font-medium text-[#6B645C] backdrop-blur md:flex">
            <a
              href="#mau-thiep"
              className="rounded-full px-3.5 py-1.5 transition hover:bg-[#FAF8F5] hover:text-[#1F1F1F]"
            >
              Lookbook {FULL_TEMPLATE_CATALOG.length} Mẫu
            </a>
            <a
              href="#tinh-nang"
              className="rounded-full px-3.5 py-1.5 transition hover:bg-[#FAF8F5] hover:text-[#1F1F1F]"
            >
              Trải nghiệm
            </a>
            <a
              href="#bang-gia"
              className="rounded-full px-3.5 py-1.5 transition hover:bg-[#FAF8F5] hover:text-[#1F1F1F]"
            >
              Bảng giá
            </a>
            <Link
              to="/cuoi/hoang-nam-minh-anh"
              className="rounded-full px-3.5 py-1.5 font-semibold text-[#8F6E2C] transition hover:bg-[#FAF8F5]"
            >
              Thiệp mẫu Live
            </Link>
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <button
              type="button"
              onClick={() => setVipModalOpen(true)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                isVip
                  ? 'bg-[#141414] text-[#E8CFA0]'
                  : 'border border-[#C5A059]/60 bg-white text-[#8F6E2C] hover:bg-[#C5A059] hover:text-white'
              }`}
            >
              <Crown className="h-3.5 w-3.5" />
              <span>{isVip ? 'VIP' : 'Nâng cấp VIP'}</span>
            </button>

            {isAuthenticated && user ? (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-full border border-[#E2D9CE] bg-white px-3 py-1.5 text-xs font-semibold text-[#1F1F1F] transition hover:border-[#1F1F1F]"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#141414] text-[10px] font-bold text-[#E8CFA0]">
                    {user.fullName.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[100px] truncate">{user.fullName}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                      isVip
                        ? 'bg-[#141414] text-[#E8CFA0]'
                        : 'bg-[#F3ECE7] text-[#6B645C]'
                    }`}
                  >
                    {isVip ? 'VIP' : 'Thường'}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="cursor-pointer rounded-full border border-[#E2D9CE] bg-white px-3 py-2 text-xs font-medium text-[#6B645C] hover:border-red-300 hover:text-[#8B1E24]"
                >
                  Thoát
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setAuthModalMode('login');
                    setAuthModalOpen(true);
                  }}
                  className="cursor-pointer rounded-full px-3.5 py-2 text-xs font-semibold text-[#1F1F1F] transition hover:bg-black/5"
                >
                  Đăng nhập
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthModalMode('register');
                    setAuthModalOpen(true);
                  }}
                  className="cursor-pointer rounded-full border border-[#E2D9CE] bg-white px-3.5 py-2 text-xs font-semibold text-[#1F1F1F] transition hover:border-[#1F1F1F]"
                >
                  Đăng ký
                </button>
              </div>
            )}

            <Link
              to="/create"
              className="inline-flex items-center gap-2 rounded-full bg-[#141414] px-4 py-2 text-xs font-semibold text-[#FAF8F5] shadow-sm transition hover:bg-[#2A2A2A]"
            >
              <span>Mở Studio</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#E8CFA0]" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#E2D9CE] bg-white text-[#1F1F1F] md:hidden"
            aria-label="Mở menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#E2D9CE] bg-[#FAF8F5] px-4 py-4 md:hidden">
            <div className="flex flex-col gap-2.5 text-sm font-medium">
              <a
                href="#mau-thiep"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-[#1F1F1F] hover:bg-white"
              >
                Lookbook {FULL_TEMPLATE_CATALOG.length} mẫu thiệp
              </a>
              <a
                href="#tinh-nang"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-[#1F1F1F] hover:bg-white"
              >
                Trải nghiệm Studio
              </a>
              <a
                href="#bang-gia"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-[#1F1F1F] hover:bg-white"
              >
                Bảng giá
              </a>
              <Link
                to="/cuoi/hoang-nam-minh-anh"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-[#8F6E2C] hover:bg-white"
              >
                Xem thiệp mẫu Live
              </Link>
              {isAuthenticated && user ? (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center rounded-full border border-[#E2D9CE] bg-white py-2.5 text-xs font-semibold text-[#1F1F1F]"
                  >
                    Thiệp của tôi
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="cursor-pointer rounded-full border border-red-200 bg-white py-2.5 text-xs font-semibold text-[#8B1E24]"
                  >
                    Đăng xuất
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link
                    to="/auth?mode=login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center rounded-full border border-[#E2D9CE] bg-white py-2.5 text-xs font-semibold text-[#1F1F1F]"
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    to="/auth?mode=register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center rounded-full border border-[#C5A059] bg-white py-2.5 text-xs font-semibold text-[#8F6E2C]"
                  >
                    Đăng ký
                  </Link>
                </div>
              )}
              <Link
                to="/create"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#141414] py-3 text-sm font-semibold text-white"
              >
                <span>Bắt đầu thiết kế ngay</span>
                <ArrowUpRight className="h-4 w-4 text-[#E8CFA0]" />
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* 2. AVANT-GARDE EDITORIAL HERO + INTERACTIVE BENTO STAGE */}
      <section className="relative pb-16 pt-8 sm:pt-14 lg:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Editorial Meta Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1F1F1F]/12 pb-4 text-[11px] font-medium uppercase tracking-[0.2em] text-[#6B645C]">
            <span className="inline-flex items-center gap-2 text-[#1F1F1F]">
              <span className="h-2 w-2 rounded-full bg-[#C5A059]" />
              ATELIER THIỆP CƯỚI ĐIỆN TỬ • EDITION 2027
            </span>
            <span className="hidden sm:inline">
              {FULL_TEMPLATE_CATALOG.length} THIẾT KẾ ĐỘC BẢN • CHIBI / ANIME / GEN Z
            </span>
          </div>

          {/* Monumental Typography + Action Bar */}
          <div className="mt-8 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-8"
            >
              <h1 className="font-serif text-4xl font-semibold leading-[1.06] tracking-tight text-[#141414] sm:text-6xl lg:text-[4.25rem]">
                Thiệp Cưới{' '}
                <span className="italic font-normal text-[#A6823D]">Độc Bản</span>
                <br />
                Cho Thế Hệ Trẻ Tinh Tế.
              </h1>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="space-y-5 lg:col-span-4"
            >
              <p className="text-sm leading-relaxed text-[#5C554E]">
                Không còn những mẫu thiệp rập khuôn. Tự do phối {THEME_LIST.length} phong cách nghệ
                thuật (từ Sang Trọng Truyền Thống đến Chibi, Anime, Gen Z), nhạc nền MP3, RSVP &amp;
                VietQR chỉ trong 3 phút.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/create"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#141414] px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#2A2A2A] sm:flex-none"
                >
                  <Wand2 className="h-4 w-4 text-[#E8CFA0]" />
                  <span>Tạo thiệp miễn phí</span>
                </Link>
                <Link
                  to="/create?mode=diy"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#C5A059] bg-[#FFF9EC] px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#8F6E2C] transition hover:bg-[#C5A059] hover:text-white sm:flex-none"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Tự thiết kế kéo thả</span>
                </Link>
                <Link
                  to="/cuoi/hoang-nam-minh-anh"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#141414]/20 bg-white px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#141414] transition hover:border-[#141414] sm:flex-none"
                >
                  <Eye className="h-4 w-4 text-[#C5A059]" />
                  <span>Xem mẫu Live</span>
                </Link>
              </div>
            </motion.div>
          </div>

          {/* MODERN INTERACTIVE BENTO SHOWCASE STAGE */}
          <div className="mt-10 grid grid-cols-1 gap-4 lg:mt-12 lg:grid-cols-12">
            {/* Left Bento (5 cols): Editorial Photography + Live RSVP & Countdown Tiles */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
              <div className="relative overflow-hidden rounded-3xl border border-[#1F1F1F]/10 bg-[#141414] p-6 text-white shadow-xl">
                <img
                  src="https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1000&q=80"
                  alt="Editorial Couple"
                  className="absolute inset-0 h-full w-full object-cover opacity-55"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/45 to-transparent" />
                <div className="relative z-10 flex h-full min-h-[250px] flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full border border-white/25 bg-black/30 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest backdrop-blur-md">
                      Trải nghiệm tức thì
                    </span>
                    <span className="font-serif text-lg italic text-[#E8CFA0]">No. 01</span>
                  </div>
                  <div>
                    <p className="font-serif text-2xl font-semibold leading-snug">
                      Mở Link Trên Zalo &amp; Messenger Siêu Nhanh
                    </p>
                    <p className="mt-1.5 text-xs text-white/80">
                      Tự động co giãn hoàn hảo trên mọi kích thước màn hình điện thoại &amp; máy tính.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Mini Bento: Audio Equalizer */}
                <div className="flex flex-col justify-between rounded-3xl border border-[#E2D9CE] bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#F3ECE7] text-[#8F6E2C]">
                      <Music className="h-4 w-4" />
                    </div>
                    <div className="flex h-5 items-end gap-1">
                      <span className="h-4 w-1 rounded-full bg-[#C5A059] animate-eq-1" />
                      <span className="h-5 w-1 rounded-full bg-[#141414] animate-eq-2" />
                      <span className="h-3 w-1 rounded-full bg-[#C5A059] animate-eq-3" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <p className="font-serif text-lg font-semibold text-[#141414]">
                      8+ Nhạc Nền
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#6B645C]">
                      Kho nhạc không bản quyền &amp; tải MP3 riêng
                    </p>
                  </div>
                </div>

                {/* Mini Bento: VietQR */}
                <div className="flex flex-col justify-between rounded-3xl border border-[#E2D9CE] bg-[#F3ECE7]/70 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white text-[#8B1E24] shadow-sm">
                      <QrCode className="h-4 w-4" />
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#141414]">
                      24/7
                    </span>
                  </div>
                  <div className="mt-4">
                    <p className="font-serif text-lg font-semibold text-[#141414]">
                      VietQR Kép
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#6B645C]">
                      Tách riêng mừng cưới Chú rể &amp; Cô dâu
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Bento (7 cols): Live Interactive Theme & Envelope Studio Stage */}
            <div className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[#E2D9CE] bg-white p-5 shadow-sm sm:p-7 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0EAE2] pb-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A6823D]">
                    Bản Xem Thử Tương Tác
                  </p>
                  <h2 className="font-serif text-xl font-semibold text-[#141414]">
                    Chuyển Đổi {THEME_LIST.length} Phong Cách Tức Thì
                  </h2>
                </div>
                <Link
                  to="/create"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#141414] underline-offset-4 hover:underline"
                >
                  <span>Tùy biến toàn bộ trong Studio</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* 8 Theme Swatch Pills */}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {THEME_LIST.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setHeroTheme(t.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                      heroTheme === t.id
                        ? 'bg-[#141414] text-white shadow-sm'
                        : 'border border-[#E2D9CE] bg-[#FAF8F5] text-[#6B645C] hover:border-[#141414] hover:text-[#141414]'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/20"
                      style={{ backgroundColor: t.swatchPrimary }}
                    />
                    <span>{t.shortLabel}</span>
                  </button>
                ))}
              </div>

              {/* Interactive Card Stage */}
              <div className="mt-5 grid grid-cols-1 items-center gap-5 rounded-2xl bg-studio-dots p-4 sm:grid-cols-12 sm:p-6">
                <div className="sm:col-span-7">
                  <div
                    className={`overflow-hidden rounded-2xl border border-[#141414]/15 shadow-xl transition-colors duration-300 ${heroTokens.pageBg}`}
                  >
                    {!heroEnvelopeOpen ? (
                      <div
                        className={`flex min-h-[270px] flex-col justify-between p-5 text-center ${heroTokens.envelopeBg} ${heroTokens.envelopeText}`}
                      >
                        <div>
                          <p
                            className={`text-[9px] font-semibold uppercase tracking-[0.26em] ${
                              isDarkHeroEnvelope ? 'text-[#E8CFA0]' : heroTokens.accentText
                            }`}
                          >
                            Trân Trọng Kính Mời
                          </p>
                          <div className="mt-3 flex items-center justify-center -space-x-2">
                            <img
                              src={DEFAULT_WEDDING_CARD.groom.avatarUrl}
                              alt="Chú rể"
                              className="h-10 w-10 rounded-full border-2 border-[#C5A059] object-cover"
                            />
                            <img
                              src={DEFAULT_WEDDING_CARD.bride.avatarUrl}
                              alt="Cô dâu"
                              className="h-10 w-10 rounded-full border-2 border-[#C5A059] object-cover"
                            />
                          </div>
                          <h3 className="mt-2 font-serif text-2xl font-semibold">
                            Hoàng Nam &amp; Minh Anh
                          </h3>
                          <p className="mt-1 text-[11px] opacity-80">
                            {DEFAULT_WEDDING_CARD.weddingDateDisplay}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setHeroEnvelopeOpen(true)}
                          className={`mx-auto mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full ${heroTokens.accentBg} ${heroTokens.accentBgHover} px-6 py-2.5 text-xs font-semibold ${heroTokens.buttonTextOnAccent} shadow-md transition`}
                        >
                          <Heart className="h-3.5 w-3.5 fill-current" />
                          <span>Chạm Mở Phong Bì</span>
                        </button>
                      </div>
                    ) : (
                      <div className={`min-h-[270px] p-4 ${heroTokens.bodyColor}`}>
                        <div className="relative h-32 overflow-hidden rounded-xl">
                          <img
                            src={DEFAULT_WEDDING_CARD.heroPhotoUrl}
                            alt="Hero"
                            className="h-full w-full object-cover"
                          />
                          <div className={`absolute inset-0 bg-gradient-to-t ${heroTokens.heroOverlay}`} />
                          <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between text-white">
                            <div>
                              <p className="text-[8px] uppercase tracking-[0.2em] text-[#E8CFA0]">
                                Lễ Thành Hôn
                              </p>
                              <p className="font-serif text-lg font-semibold">
                                Hoàng Nam &amp; Minh Anh
                              </p>
                            </div>
                            <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] backdrop-blur-sm">
                              14.02.2027
                            </span>
                          </div>
                        </div>

                        <div className={`mt-3 rounded-xl border ${heroTokens.cardBorder} ${heroTokens.cardBg} p-3`}>
                          <div className="flex items-center justify-between text-[11px]">
                            <span className={`font-semibold ${heroTokens.headingColor}`}>
                              Lịch trình: Metropole Hà Nội
                            </span>
                            <span className={heroTokens.accentText}>11:30</span>
                          </div>
                          <p className={`mt-1 text-[10px] ${heroTokens.mutedColor}`}>
                            Kèm bản đồ Google Maps, RSVP, Sổ lưu bút &amp; VietQR
                          </p>
                        </div>

                        <div className="mt-3 flex gap-2">
                          <button
                            type="button"
                            onClick={() => setHeroEnvelopeOpen(false)}
                            className="flex-1 cursor-pointer rounded-full border border-[#E2D9CE] bg-white py-1.5 text-[11px] font-medium text-[#6B645C]"
                          >
                            Đóng lại
                          </button>
                          <Link
                            to="/cuoi/hoang-nam-minh-anh"
                            className={`inline-flex flex-1 items-center justify-center rounded-full ${heroTokens.accentBg} py-1.5 text-[11px] font-semibold ${heroTokens.buttonTextOnAccent}`}
                          >
                            Mở bản full
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Stage Specs Column */}
                <div className="space-y-3 sm:col-span-5">
                  <div className="rounded-2xl border border-white/60 bg-white/85 p-3.5 backdrop-blur">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-[#8F6E2C]">
                      Phong cách đang chọn
                    </p>
                    <p className="mt-1 font-serif text-base font-semibold text-[#141414]">
                      {heroTokens.label}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#6B645C]">
                      {heroTokens.description}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/60 bg-white/85 p-3.5 backdrop-blur">
                    <div className="flex items-center justify-between text-xs font-semibold text-[#141414]">
                      <span>Tạo nhanh từ mẫu này</span>
                      <ArrowUpRight className="h-4 w-4 text-[#C5A059]" />
                    </div>
                    <p className="mt-1 text-[11px] text-[#6B645C]">
                      Mọi màu sắc, ảnh đại diện, lịch trình đều chỉnh sửa trực tiếp không cần biết code.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* EDITORIAL MARQUEE TICKER */}
      <div className="overflow-hidden border-y border-[#1F1F1F]/12 bg-[#141414] py-3.5 text-[#FAF8F5]">
        <div className="animate-marquee items-center gap-8 text-[11px] font-semibold uppercase tracking-[0.24em]">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((text, idx) => (
            <span key={`${text}-${idx}`} className="inline-flex items-center gap-8">
              <span>{text}</span>
              <Sparkles className="h-3 w-3 text-[#E8CFA0]" />
            </span>
          ))}
        </div>
      </div>

      {/* 3. LOOKBOOK GALLERY */}
      <section id="mau-thiep" className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-[#E2D9CE] pb-7 lg:flex-row lg:items-end">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#A6823D]">
                01 / Bộ Sưu Tập Độc Bản
              </span>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-[#141414] sm:text-5xl">
                {FULL_TEMPLATE_CATALOG.length} Thiết Kế Bìa Thiệp Khác Biệt
              </h2>
              <p className="mt-2.5 max-w-2xl text-sm text-[#6B645C]">
                Mỗi mẫu là một bố cục bìa riêng biệt: từ Báo cưới đen trắng, Song Hỷ truyền thống đến
                bộ sưu tập Chibi, Anime Hoa Anh Đào &amp; Gen Z Y2K cực chất.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 lg:w-auto lg:items-end">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 sm:w-56 sm:flex-none">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9A9188]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm tên mẫu, phong cách..."
                    className="w-full rounded-full border border-[#E2D9CE] bg-white py-1.5 pl-8 pr-8 text-xs text-[#141414] placeholder:text-[#9A9188] focus:border-[#C5A059] focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Xóa từ khóa"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#9A9188] hover:text-[#141414]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                <div className="inline-flex items-center rounded-full border border-[#E2D9CE] bg-white p-0.5 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setTierFilter('all')}
                    className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      tierFilter === 'all'
                        ? 'bg-[#141414] text-white'
                        : 'text-[#6B645C] hover:text-[#141414]'
                    }`}
                  >
                    Tất cả
                  </button>
                  <button
                    type="button"
                    onClick={() => setTierFilter('free')}
                    className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      tierFilter === 'free'
                        ? 'bg-emerald-600 text-white'
                        : 'text-[#6B645C] hover:text-emerald-700'
                    }`}
                  >
                    Miễn phí ({freeTemplateCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTierFilter('vip')}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      tierFilter === 'vip'
                        ? 'bg-[#C5A059] text-white'
                        : 'text-[#8F6E2C] hover:text-[#141414]'
                    }`}
                  >
                    <Crown className="h-3 w-3" />
                    <span>VIP ({vipTemplateCount})</span>
                  </button>
                </div>
              </div>

              <div className="no-scrollbar flex w-full gap-2 overflow-x-auto pb-1 lg:w-auto">
                {CATEGORY_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedCategory(tab.id)}
                    className={`shrink-0 cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      selectedCategory === tab.id
                        ? 'bg-[#141414] text-white shadow-sm'
                        : 'border border-[#E2D9CE] bg-white text-[#6B645C] hover:border-[#141414] hover:text-[#141414]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-[#6B645C]">
            <span>
              Đang hiển thị <strong className="text-[#141414]">{filteredTemplates.length}</strong> /{' '}
              {FULL_TEMPLATE_CATALOG.length} mẫu thiệp
            </span>
            {(selectedCategory !== 'all' || tierFilter !== 'all' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setTierFilter('all');
                  setSearchQuery('');
                }}
                className="cursor-pointer font-medium text-[#A6823D] hover:underline"
              >
                Đặt lại bộ lọc
              </button>
            )}
          </div>

          {filteredTemplates.length === 0 ? (
            <div className="mt-8 rounded-3xl border border-dashed border-[#DFD5CA] bg-white/80 p-10 text-center">
              <Sparkles className="mx-auto h-8 w-8 text-[#C5A059]" />
              <h3 className="mt-3 font-serif text-xl font-semibold text-[#141414]">
                Không tìm thấy mẫu thiệp phù hợp
              </h3>
              <p className="mt-1 text-xs text-[#6B645C]">
                Thử đổi từ khóa tìm kiếm hoặc chọn lại danh mục miễn phí / VIP bên trên.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setTierFilter('all');
                  setSearchQuery('');
                }}
                className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#141414] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#2F2F2F]"
              >
                Xem toàn bộ {FULL_TEMPLATE_CATALOG.length} mẫu
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-5">
              {filteredTemplates.map((tpl) => (
                <motion.div
                  key={tpl.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35 }}
                  className="luxury-card-shadow luxury-card-shadow-hover group relative flex flex-col overflow-hidden rounded-2xl border border-[#E2D9CE] bg-white transition duration-300 hover:-translate-y-1.5 hover:border-[#C5A059]/60"
                >
                  <div className="relative overflow-hidden">
                    <div className="transition duration-500 group-hover:scale-[1.03]">
                      <TemplateCoverPreview template={tpl} />
                    </div>

                    <div className="absolute right-2 top-2 z-10">
                      {tpl.isVip ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#C5A059]/70 bg-[#141414]/88 px-2.5 py-0.5 text-[10px] font-semibold text-[#F5DFA9] shadow-sm backdrop-blur-md">
                          <Crown className="h-2.5 w-2.5 text-[#E8CFA0]" />
                          VIP
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full border border-emerald-200/90 bg-white/92 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 shadow-sm backdrop-blur-md">
                          Miễn phí
                        </span>
                      )}
                    </div>

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />

                    <div className="absolute inset-x-2.5 bottom-2.5 z-10">
                      <h3 className="truncate text-xs font-semibold text-white drop-shadow-sm sm:text-[13px]">
                        {tpl.name}
                      </h3>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {tpl.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded border border-white/25 bg-black/40 px-1.5 py-0.5 text-[9px] font-medium text-white/95 backdrop-blur-sm"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 border-t border-[#F3ECE7] bg-white p-2">
                    <Link
                      to={`/cuoi/${tpl.slug}`}
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#E2D9CE] bg-[#FAF8F5] py-1.5 text-[11px] font-semibold text-[#141414] transition hover:border-[#C5A059]"
                    >
                      <Eye className="h-3 w-3 text-[#C5A059]" />
                      <span>Xem thử</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleUseTemplate(tpl)}
                      className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#141414] py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#2F2F2F]"
                    >
                      <Wand2 className="h-3 w-3 text-[#E8CFA0]" />
                      <span>Dùng mẫu</span>
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. MODERN BENTO CAPABILITIES & WORKFLOW */}
      <section id="tinh-nang" className="border-t border-[#E2D9CE] bg-[#F3ECE7]/55 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#A6823D]">
              02 / Trải Nghiệm Khác Biệt
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#141414] sm:text-5xl">
              Mọi Công Cụ Trong Một Studio Trực Quan
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-12">
            {/* Bento 1: No-code Live Split Editor */}
            <div className="flex flex-col justify-between rounded-3xl border border-[#E2D9CE] bg-white p-7 shadow-sm md:col-span-7">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3ECE7] px-3 py-1 text-[11px] font-semibold text-[#8F6E2C]">
                    <Layers className="h-3.5 w-3.5" /> Trình chỉnh sửa trực tiếp
                  </span>
                  <span className="font-serif text-2xl text-[#C5A059]/45">01</span>
                </div>
                <h3 className="mt-5 font-serif text-2xl font-semibold text-[#141414]">
                  Nhập Thông Tin &amp; Xem Trước Tức Thì
                </h3>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#6B645C]">
                  Chỉnh sửa tên hai họ, ảnh đại diện Cô dâu / Chú rể, album ảnh và xuất bản đường dẫn cá nhân hóa cùng mã QR chỉ trong 3 phút.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {['Ảnh đại diện cặp đôi', 'Tải MP3 từ máy', 'Khung 390px tự co giãn', 'QR Code tức thì'].map(
                  (chip) => (
                    <span
                      key={chip}
                      className="rounded-full border border-[#E2D9CE] bg-[#FAF8F5] px-3 py-1 text-xs font-medium text-[#141414]"
                    >
                      {chip}
                    </span>
                  )
                )}
              </div>
            </div>

            {/* Bento 2: Timeline */}
            <div className="flex flex-col justify-between rounded-3xl border border-[#141414] bg-[#141414] p-7 text-white shadow-xl md:col-span-5">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#E8CFA0]">
                    <Clock className="h-3.5 w-3.5" /> Lịch trình ngày cưới
                  </span>
                  <span className="font-serif text-2xl text-white/25">02</span>
                </div>
                <h3 className="mt-5 font-serif text-2xl font-semibold">
                  Timeline Chi Tiết Từng Mốc Giờ
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-white/75">
                  Hiển thị rõ giờ đón dâu, làm lễ gia tiên, cắt bánh, khai tiệc kèm chỉ đường Google Maps.
                </p>
              </div>
              <div className="mt-5 space-y-2 border-l border-[#C5A059]/50 pl-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#E8CFA0]">18:30</span>
                  <span className="text-white/90">Đón khách &amp; chụp ảnh</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#E8CFA0]">19:00</span>
                  <span className="text-white/90">Nghi thức thành hôn</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#E8CFA0]">19:30</span>
                  <span className="text-white/90">Rót rượu giao bôi &amp; Khai tiệc</span>
                </div>
              </div>
            </div>

            {/* Bento 3: RSVP & Guestbook */}
            <div className="flex flex-col justify-between rounded-3xl border border-[#E2D9CE] bg-white p-7 shadow-sm md:col-span-5">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F3ECE7] text-[#8B1E24]">
                  <Users className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-serif text-xl font-semibold text-[#141414]">
                  RSVP &amp; Sổ Lưu Bút Trực Tuyến
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#6B645C]">
                  Thống kê khách mời Nhà Trai / Nhà Gái tham dự chính xác, xuất file Excel/CSV một chạm.
                </p>
              </div>
            </div>

            {/* Bento 4: VietQR & Maps */}
            <div className="flex flex-col justify-between rounded-3xl border border-[#E2D9CE] bg-white p-7 shadow-sm md:col-span-7">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F3ECE7] text-[#8F6E2C]">
                    <Gift className="h-5 w-5" />
                  </div>
                  <h4 className="mt-4 font-serif text-xl font-semibold text-[#141414]">
                    Hộp Mừng Cưới VietQR
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#6B645C]">
                    Tự động sinh mã VietQR chuẩn cho cả tài khoản Chú rể và Cô dâu.
                  </p>
                </div>
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F3ECE7] text-[#141414]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <h4 className="mt-4 font-serif text-xl font-semibold text-[#141414]">
                    Bản Đồ Google Maps
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#6B645C]">
                    Phân tách địa điểm Lễ Vu Quy, Lễ Thành Hôn và Tiệc Cưới rõ ràng.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PRICING SECTION */}
      <section id="bang-gia" className="py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#A6823D]">
              03 / Chi Phí Minh Bạch
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#141414] sm:text-5xl">
              Thanh Toán Một Lần — Dùng Trọn Đời
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
            {/* Free Plan */}
            <div className="flex flex-col justify-between rounded-3xl border border-[#E2D9CE] bg-white p-8 shadow-sm">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-2xl font-semibold text-[#141414]">
                    Gói Cơ Bản
                  </h3>
                  <span className="rounded-full bg-[#FAF8F5] px-3 py-1 text-xs font-semibold text-[#6B645C]">
                    Trải nghiệm
                  </span>
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="font-serif text-4xl font-semibold text-[#141414]">
                    Miễn phí
                  </span>
                  <span className="text-xs text-[#6B645C]">/ 0đ trọn đời</span>
                </div>
                <p className="mt-2 text-xs text-[#6B645C]">
                  Đầy đủ tính năng cốt lõi để tạo và gửi thiệp cưới đẹp mắt cho bạn bè.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-[#2D2A26]">
                  {[
                    'Phong bì mở thiệp 2D phẳng tối giản (không sáp vàng 3D)',
                    'Bố cục tiêu chuẩn — Lịch trình dạng danh sách đơn giản',
                    'Không phát nhạc nền tự động & tối đa 6 ảnh album',
                    'Hộp mừng cưới VietQR & xác nhận RSVP cơ bản (50 lượt)',
                    'Hiển thị chữ ký "Bản Miễn Phí — Thiệp 2T"',
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A059]" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 space-y-2.5">
                <Link
                  to="/create"
                  className="inline-flex w-full items-center justify-center rounded-full border border-[#141414] py-3.5 text-sm font-semibold text-[#141414] transition hover:bg-[#141414] hover:text-white"
                >
                  Bắt đầu miễn phí
                </Link>
                <Link
                  to="/cuoi/hoang-nam-minh-anh?tier=free"
                  className="inline-flex w-full items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-[#6B645C] underline-offset-4 hover:text-[#141414] hover:underline"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Xem thử giao diện Thiệp Free</span>
                </Link>
              </div>
            </div>

            {/* VIP Plan */}
            <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-[#C5A059] bg-[#141414] p-8 text-[#FAF8F5] shadow-2xl">
              <div className="absolute right-6 top-6 inline-flex items-center gap-1 rounded-full bg-[#C5A059] px-3 py-1 text-[11px] font-semibold text-[#141414]">
                <Crown className="h-3.5 w-3.5" /> Khuyên dùng
              </div>

              <div>
                <h3 className="font-serif text-2xl font-semibold text-white">Gói VIP</h3>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="font-serif text-4xl font-semibold text-[#E8CFA0]">
                    99.000đ
                  </span>
                  <span className="text-xs text-white/65 line-through">350.000đ</span>
                </div>
                <p className="mt-2 text-xs text-white/75">
                  Khác biệt hoàn toàn về thẩm mỹ, chuyển động &amp; quyền lợi không giới hạn.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-white/90">
                  {[
                    'Phong bì 3D dấu sáp vàng, ánh kim & cặp ảnh đại diện đôi',
                    'Khung viền kép ánh kim, Chân dung đôi & Lịch trình Timeline Độc bản',
                    'Thanh Dock kính mờ + Đĩa nhạc xoay Equalizer tự phát nhạc MP3',
                    'Xóa hoàn toàn logo Thiệp 2T & mở khóa toàn bộ 35+ mẫu VIP',
                    'Không giới hạn ảnh HD, RSVP & xuất file Excel khách mời',
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#E8CFA0]" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (isVip) {
                      navigate('/create');
                    } else {
                      setVipModalOpen(true);
                    }
                  }}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#C5A059] py-3.5 text-sm font-semibold text-[#141414] shadow-lg transition hover:bg-[#D5B26E]"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{isVip ? 'Tạo thiệp VIP ngay (Đã mở khóa)' : 'Tạo thiệp VIP ngay'}</span>
                </button>
                <Link
                  to="/cuoi/hoang-nam-minh-anh?tier=vip"
                  className="inline-flex w-full items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-[#E8CFA0] underline-offset-4 hover:underline"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Xem thử giao diện Thiệp VIP</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <VipUpgradeModal
        isOpen={vipModalOpen}
        onClose={() => setVipModalOpen(false)}
        onActivated={() => navigate('/create')}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authModalMode}
      />

      {/* FOOTER */}
      <footer className="border-t border-[#E2D9CE] bg-white py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <div>
            <BrandLogo />
            <p className="mt-2 text-xs text-[#6B645C]">
              Atelier thiết kế thiệp cưới điện tử độc bản tại Việt Nam.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#6B645C]">
            <a href="#mau-thiep" className="hover:text-[#141414]">
              Lookbook {FULL_TEMPLATE_CATALOG.length} mẫu
            </a>
            <Link to="/create" className="hover:text-[#141414]">
              Studio thiết kế
            </Link>
            <Link to="/cuoi/hoang-nam-minh-anh" className="hover:text-[#141414]">
              Thiệp mẫu Hoàng Nam &amp; Minh Anh
            </Link>
            <span className="inline-flex items-center gap-1 text-[#8B1E24]">
              <MessageCircleHeart className="h-3.5 w-3.5" /> Hỗ trợ Zalo 24/7
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
