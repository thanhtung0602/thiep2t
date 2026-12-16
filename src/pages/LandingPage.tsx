import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUp,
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
import { BrandLogo } from '../components/BrandLogo';
import { InteractiveThemeShowcaseCard } from '../components/InteractiveThemeShowcaseCard';
import { TemplateCoverPreview } from '../components/TemplateCoverPreview';
import { THEME_LIST, THEME_TOKENS } from '../components/ThemeTokens';
import { useAuth } from '../context/AuthContext';
import { useWedding } from '../context/WeddingContext';
import { FULL_TEMPLATE_CATALOG } from '../data/templateCatalog';
import { apiClient } from '../services/apiClient';
import { TemplateCategory, TemplateItem, ThemeId } from '../types/wedding';
import { usePageSeo } from '../utils/seo';

const AuthModal = lazy(() =>
  import('../components/AuthModal').then((m) => ({ default: m.AuthModal }))
);
const VipUpgradeModal = lazy(() =>
  import('../components/VipUpgradeModal').then((m) => ({ default: m.VipUpgradeModal }))
);

const LandingBackToTopButton: React.FC = React.memo(() => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 640;
      setVisible((prev) => (prev === next ? prev : next));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Lên đầu trang"
      title="Lên đầu trang"
      className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#D8BE84] bg-white/95 text-[#9A7432] shadow-[0_8px_24px_rgba(184,142,65,0.22)] transition hover:-translate-y-0.5 hover:bg-[#FFFBF2] active:scale-95 sm:bottom-6 sm:right-6"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
});

let studioPrefetched = false;
function prefetchStudioRoute() {
  if (studioPrefetched) return;
  studioPrefetched = true;
  void import('./CreateEditorPage');
}

const CATEGORY_TABS: { id: TemplateCategory; label: string }[] = [
  { id: 'all', label: `Tất cả (${FULL_TEMPLATE_CATALOG.length})` },
  { id: 'birthday', label: 'Thiệp Sinh Nhật 🎂' },
  { id: 'genz-anime', label: 'Chibi • Anime • Gen Z' },
  { id: 'modern', label: 'Hiện đại Tối giản' },
  { id: 'traditional', label: 'Truyền thống Đỏ Vàng' },
  { id: 'floral', label: 'Sân vườn / Floral' },
  { id: 'luxury-dark', label: 'Dạ tiệc Sang trọng' },
  { id: 'destination', label: 'Biển & Du lịch' },
];

const MARQUEE_ITEMS = [
  `${FULL_TEMPLATE_CATALOG.length} MẪU THIỆP ĐỘC BẢN`,
  'BỘ SƯU TẬP THIỆP SINH NHẬT 🎂',
  `${THEME_LIST.length} PHONG CÁCH NGHỆ THUẬT`,
  'BỘ SƯU TẬP CHIBI • ANIME • GEN Z',
  'MỪNG CƯỚI VIETQR 24/7',
  'XÁC NHẬN RSVP TỰ ĐỘNG',
  'KHO NHẠC KHÔNG BẢN QUYỀN & TẢI MP3',
  'LỊCH TRÌNH TIMELINE CHI TIẾT',
  'XUẤT EXCEL KHÁCH MỜI',
];

const HERO_SHOWCASE_TEMPLATE_SLUG: Record<ThemeId, string> = {
  'modern-ivory': 'van-long-thu-ha',
  'royal-crimson': 'gia-bao-thanh-truc',
  'garden-floral': 'duc-anh-thao-vy',
  'midnight-velvet': 'minh-khoi-khanh-linh',
  'ocean-azure': 'quoc-huy-bao-ngoc',
  'lotus-pastel': 'bao-duy-khanh-vy',
  'espresso-brown': 'nhat-minh-hong-nhung',
  'monochrome-noir': 'trung-kien-phuong-thao',
  'anime-sakura': 'khanh-hung-yuri-anime',
  'chibi-pastel': 'minh-nhat-tra-my-chibi',
  'genz-y2k-pop': 'hoang-son-mie-y2k',
};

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
  const [visibleTemplateCount, setVisibleTemplateCount] = useState(15);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  usePageSeo({
    title: 'Thiệp 2T — Tạo Thiệp Cưới Online & Thiệp Sinh Nhật Điện Tử Đẹp, Miễn Phí',
    description:
      'Tạo thiệp cưới online và thiệp sinh nhật điện tử sang trọng tại Thiệp 2T (thiep2t.id.vn) chỉ trong 3 phút. Hơn 50 mẫu thiệp tinh tế, phong bì mở sống động, nhạc hôn lễ, bản đồ Google Maps, xác nhận RSVP xuất Excel và hộp mừng cưới VietQR.',
    canonicalPath: '/',
  });

  // Quietly wake Render backend on idle so Login/Publish responds fast when clicked
  useEffect(() => {
    apiClient.warmUp();
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isFilteredView =
    selectedCategory !== 'all' || tierFilter !== 'all' || normalizedQuery.length > 0;
  const filteredTemplates = useMemo(
    () =>
      FULL_TEMPLATE_CATALOG.filter((tpl) => {
        if (selectedCategory !== 'all' && tpl.category !== selectedCategory) return false;
        if (tierFilter === 'vip' && !tpl.isVip) return false;
        if (tierFilter === 'free' && tpl.isVip) return false;
        if (normalizedQuery) {
          const matchName = tpl.name.toLowerCase().includes(normalizedQuery);
          const matchTags = tpl.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery));
          if (!matchName && !matchTags) return false;
        }
        return true;
      }),
    [selectedCategory, tierFilter, normalizedQuery]
  );
  const displayedTemplates = useMemo(
    () => (isFilteredView ? filteredTemplates : filteredTemplates.slice(0, visibleTemplateCount)),
    [isFilteredView, filteredTemplates, visibleTemplateCount]
  );
  const remainingTemplatesCount = Math.max(0, filteredTemplates.length - displayedTemplates.length);

  const { freeTemplateCount, vipTemplateCount } = useMemo(() => {
    const freeCount = FULL_TEMPLATE_CATALOG.filter((tpl) => !tpl.isVip).length;
    return {
      freeTemplateCount: freeCount,
      vipTemplateCount: FULL_TEMPLATE_CATALOG.length - freeCount,
    };
  }, []);

  const handleUseTemplate = (tpl: TemplateItem) => {
    applyTemplateToDraft(tpl);
    navigate('/create');
  };

  const heroTokens = THEME_TOKENS[heroTheme];
  const matchedHeroTemplate =
    FULL_TEMPLATE_CATALOG.find((tpl) => tpl.slug === HERO_SHOWCASE_TEMPLATE_SLUG[heroTheme]) ||
    FULL_TEMPLATE_CATALOG.find(
      (tpl) => tpl.themeId === heroTheme && tpl.category !== 'birthday'
    ) ||
    FULL_TEMPLATE_CATALOG[0];

  const handleQuickCreateFromHeroTheme = () => {
    applyTemplateToDraft(matchedHeroTemplate);
    navigate('/create');
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-luxury-paper text-[#2C2420]">
      {/* 1. PURE BRIDAL WHITE GLASS HEADER */}
      <header className="sticky top-0 z-40 border-b border-[#EFE6DA] bg-white/97 md:bg-white/92 md:backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <BrandLogo />

          <nav className="hidden items-center gap-1 rounded-full border border-[#EFE6DA] bg-[#FDFBF8] p-1 text-xs font-medium text-[#756A61] md:flex">
            <a
              href="#mau-thiep"
              className="rounded-full px-3.5 py-1.5 transition hover:bg-white hover:text-[#2C2420] hover:shadow-2xs"
            >
              Lookbook {FULL_TEMPLATE_CATALOG.length} Mẫu
            </a>
            <a
              href="#tinh-nang"
              className="rounded-full px-3.5 py-1.5 transition hover:bg-white hover:text-[#2C2420] hover:shadow-2xs"
            >
              Trải nghiệm
            </a>
            <a
              href="#bang-gia"
              className="rounded-full px-3.5 py-1.5 transition hover:bg-white hover:text-[#2C2420] hover:shadow-2xs"
            >
              Bảng giá
            </a>
            <Link
              to="/thu-moi-facebook"
              className="rounded-full px-3.5 py-1.5 font-semibold text-[#2C2420] transition hover:bg-white hover:text-[#A6823D] hover:shadow-2xs"
            >
              Thư mời Facebook
            </Link>
            <Link
              to="/cuoi/hoang-nam-minh-anh"
              className="rounded-full px-3.5 py-1.5 font-semibold text-[#A6823D] transition hover:bg-white hover:shadow-2xs"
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
                  ? 'border border-[#D8BE84] bg-[#FFFBF2] text-[#9A7432]'
                  : 'border border-[#D8BE84] bg-white text-[#9A7432] hover:bg-[#FFFBF2]'
              }`}
            >
              <Crown className="h-3.5 w-3.5 text-[#C5A059]" />
              <span>{isVip ? 'VIP Độc Bản' : 'Nâng cấp VIP'}</span>
            </button>

            {isAuthenticated && user ? (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-full border border-[#EFE6DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#2C2420] transition hover:border-[#C5A059]"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FBF4E4] text-[10px] font-bold text-[#9A7432] ring-1 ring-[#D8BE84]">
                    {user.fullName.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[100px] truncate">{user.fullName}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                      isVip
                        ? 'bg-[#C5A059] text-white'
                        : 'bg-[#F8F3EC] text-[#756A61]'
                    }`}
                  >
                    {isVip ? 'VIP' : 'Thường'}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="cursor-pointer rounded-full border border-[#EFE6DA] bg-white px-3 py-2 text-xs font-medium text-[#756A61] hover:border-rose-200 hover:text-rose-700"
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
                  className="cursor-pointer rounded-full px-3.5 py-2 text-xs font-semibold text-[#2C2420] transition hover:bg-[#FDF8F2]"
                >
                  Đăng nhập
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthModalMode('register');
                    setAuthModalOpen(true);
                  }}
                  className="cursor-pointer rounded-full border border-[#EFE6DA] bg-white px-3.5 py-2 text-xs font-semibold text-[#2C2420] transition hover:border-[#C5A059]"
                >
                  Đăng ký
                </button>
              </div>
            )}

            <Link
              to="/create"
              className="btn-bridal-gold inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition"
            >
              <span>Mở Studio</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-white" />
            </Link>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <Link
              to="/create"
              className="btn-bridal-gold inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-semibold"
            >
              <Wand2 className="h-3.5 w-3.5 text-white" />
              <span>Tạo thiệp</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#EFE6DA] bg-white text-[#2C2420]"
              aria-label="Mở menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#EFE6DA] bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-2.5 text-sm font-medium">
              <a
                href="#mau-thiep"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-[#2C2420] hover:bg-[#FDFBF8]"
              >
                Lookbook {FULL_TEMPLATE_CATALOG.length} mẫu thiệp
              </a>
              <a
                href="#tinh-nang"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-[#2C2420] hover:bg-[#FDFBF8]"
              >
                Trải nghiệm Studio
              </a>
              <a
                href="#bang-gia"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-[#2C2420] hover:bg-[#FDFBF8]"
              >
                Bảng giá
              </a>
              <Link
                to="/thu-moi-facebook"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 font-semibold text-[#2C2420] hover:bg-[#FDFBF8]"
              >
                Tạo thư mời đăng Facebook
              </Link>
              <Link
                to="/cuoi/hoang-nam-minh-anh"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-[#9A7432] hover:bg-[#FDFBF8]"
              >
                Xem thiệp mẫu Live
              </Link>
              {isAuthenticated && user ? (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center rounded-full border border-[#EFE6DA] bg-white py-2.5 text-xs font-semibold text-[#2C2420]"
                  >
                    Thiệp của tôi
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="cursor-pointer rounded-full border border-rose-200 bg-white py-2.5 text-xs font-semibold text-rose-700"
                  >
                    Đăng xuất
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link
                    to="/auth?mode=login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center rounded-full border border-[#EFE6DA] bg-white py-2.5 text-xs font-semibold text-[#2C2420]"
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    to="/auth?mode=register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center rounded-full border border-[#D8BE84] bg-[#FFFBF2] py-2.5 text-xs font-semibold text-[#9A7432]"
                  >
                    Đăng ký
                  </Link>
                </div>
              )}
              <Link
                to="/create"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-bridal-gold mt-1 inline-flex items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold"
              >
                <span>Bắt đầu thiết kế ngay</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* 2. PURE BRIDAL WHITE COUTURE HERO + INTERACTIVE STAGE */}
      <section className="relative overflow-hidden bg-white pb-16 pt-8 sm:pt-14 lg:pb-24">
        {/* Whisper-soft Bridal Floral Corner Silhouettes */}
        <svg
          viewBox="0 0 220 220"
          className="pointer-events-none absolute -left-8 -top-6 h-56 w-56 opacity-[0.14]"
          fill="none"
        >
          <path d="M18 18C76 28 118 70 132 136C80 116 38 78 18 18Z" fill="#C5A059" />
          <path d="M40 110C86 105 122 132 150 182C100 176 62 152 40 110Z" fill="#E6B8C2" />
          <circle cx="94" cy="76" r="10" fill="#F4D5DC" />
        </svg>
        <svg
          viewBox="0 0 220 220"
          className="pointer-events-none absolute -right-8 top-4 h-56 w-56 -scale-x-100 opacity-[0.12]"
          fill="none"
        >
          <path d="M18 18C76 28 118 70 132 136C80 116 38 78 18 18Z" fill="#C5A059" />
          <path d="M40 110C86 105 122 132 150 182C100 176 62 152 40 110Z" fill="#E6B8C2" />
        </svg>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Romantic Bridal Crest Meta Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE6DA] pb-4 text-[11px] font-medium uppercase tracking-[0.22em] text-[#8E8176]">
            <span className="inline-flex items-center gap-2 text-[#9A7432]">
              <Heart className="h-3 w-3 fill-[#E8B4BE] text-[#C5A059]" />
              BRIDAL WEDDING ATELIER • BỘ SƯU TẬP 2027
            </span>
            <span className="hidden sm:inline">
              {FULL_TEMPLATE_CATALOG.length} THIẾT KẾ CƯỚI &amp; SINH NHẬT • SANG TRỌNG • GEN Z
            </span>
          </div>

          {/* Monumental Bridal Serif Typography + Action Bar */}
          <div className="mt-8 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-8"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F2DCE0] bg-[#FFF8F9] px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B06374]">
                <Sparkles className="h-3 w-3 text-[#C5A059]" />
                <span>Thiết kế tinh khôi cho ngày chung đôi</span>
              </span>
              <h1 className="mt-4 font-serif text-[2.1rem] font-semibold leading-[1.12] tracking-tight text-[#2C2420] sm:text-6xl lg:text-[4.15rem]">
                Gửi Trọn Lời Hẹn Ước
                <br />
                Trong Tấm Thiệp{' '}
                <span className="font-normal italic text-[#B68D40]">Tinh Khôi.</span>
              </h1>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="space-y-4 sm:space-y-5 lg:col-span-4"
            >
              <p className="text-sm leading-relaxed text-[#6E635B]">
                Tự tay tạo thiệp cưới điện tử mang dấu ấn riêng từ {THEME_LIST.length} phong cách nghệ
                thuật — kèm phong bì dấu sáp, nhạc hôn lễ du dương, RSVP tự động &amp; VietQR chỉ trong 3 phút.
              </p>
              <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
                <Link
                  to="/create"
                  onMouseEnter={prefetchStudioRoute}
                  onFocus={prefetchStudioRoute}
                  className="btn-bridal-gold col-span-2 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-xs font-semibold uppercase tracking-wider transition hover:-translate-y-0.5 sm:col-span-1 sm:flex-none"
                >
                  <Wand2 className="h-4 w-4 text-white" />
                  <span>Tạo thiệp miễn phí</span>
                </Link>
                <Link
                  to="/create?mode=diy"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D8BE84] bg-[#FFFDF9] px-3.5 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#9A7432] transition hover:bg-[#FFF8EC] sm:px-5 sm:py-3.5 sm:text-xs"
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#C5A059] sm:h-4 sm:w-4" />
                  <span>Kéo thả DIY</span>
                </Link>
                <Link
                  to="/cuoi/hoang-nam-minh-anh"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#EFE6DA] bg-white px-3.5 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#2C2420] transition hover:border-[#C5A059] sm:px-5 sm:py-3.5 sm:text-xs"
                >
                  <Eye className="h-3.5 w-3.5 shrink-0 text-[#C5A059] sm:h-4 sm:w-4" />
                  <span>Xem mẫu Live</span>
                </Link>
              </div>
            </motion.div>
          </div>

          {/* PURE WHITE BRIDAL BENTO SHOWCASE STAGE */}
          <div className="mt-10 grid grid-cols-1 gap-5 lg:mt-12 lg:grid-cols-12">
            {/* Left Bento (5 cols): Luminous White-Silk Bridal Portrait Card + Mini Features */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
              <div className="luxury-card-shadow relative overflow-hidden rounded-[28px] border border-[#EFE6DA] bg-white p-3">
                <div className="relative h-full min-h-[260px] overflow-hidden rounded-[22px]">
                  <img
                    src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80"
                    alt="Khoảnh khắc cưới tinh khôi"
                    fetchPriority="high"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-white via-white/30 to-transparent" />
                  <div className="relative z-10 flex h-full min-h-[260px] flex-col justify-between p-5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-[#9A7432] shadow-sm backdrop-blur-md">
                        <Heart className="h-3 w-3 fill-[#E8B4BE] text-[#C5A059]" />
                        <span>Trải nghiệm tinh tế</span>
                      </span>
                      <span className="rounded-full bg-white/85 px-2.5 py-0.5 font-serif text-sm italic text-[#9A7432] shadow-xs backdrop-blur">
                        No. 01
                      </span>
                    </div>
                    <div className="rounded-2xl border border-[#EFE6DA] bg-white/92 p-4 shadow-sm backdrop-blur-md">
                      <p className="font-serif text-xl font-semibold leading-snug text-[#2C2420]">
                        Gửi Link Thiệp Cưới Qua Zalo &amp; Messenger Siêu Nhanh
                      </p>
                      <p className="mt-1 text-xs text-[#6E635B]">
                        Hiển thị chuẩn đẹp mọi dòng điện thoại, cá nhân hóa tên từng vị khách mời.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {/* Mini Bento: Audio Equalizer */}
                <div className="luxury-card-shadow flex flex-col justify-between rounded-2xl border border-[#EFE6DA] bg-white p-3.5 sm:rounded-3xl sm:p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#F3E9D8] bg-[#FFFBF2] text-[#B68D40] sm:h-9 sm:w-9 sm:rounded-2xl">
                      <Music className="h-4 w-4" />
                    </div>
                    <div className="flex h-5 items-end gap-1">
                      <span className="h-4 w-1 rounded-full bg-[#C5A059] animate-eq-1" />
                      <span className="h-5 w-1 rounded-full bg-[#E6B8C2] animate-eq-2" />
                      <span className="h-3 w-1 rounded-full bg-[#C5A059] animate-eq-3" />
                    </div>
                  </div>
                  <div className="mt-3 sm:mt-4">
                    <p className="font-serif text-base font-semibold text-[#2C2420] sm:text-lg">
                      13+ Nhạc Hôn Lễ
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#756A61]">
                      Hòa tấu Piano du dương &amp; tải MP3 riêng
                    </p>
                  </div>
                </div>

                {/* Mini Bento: VietQR */}
                <div className="luxury-card-shadow flex flex-col justify-between rounded-2xl border border-[#F5E1E5] bg-gradient-to-br from-white to-[#FFF8F9] p-3.5 sm:rounded-3xl sm:p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#F5DCE1] bg-white text-[#B84A62] shadow-2xs sm:h-9 sm:w-9 sm:rounded-2xl">
                      <QrCode className="h-4 w-4" />
                    </div>
                    <span className="rounded-full border border-[#F2DCE0] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#B06374] sm:px-2.5">
                      24/7
                    </span>
                  </div>
                  <div className="mt-3 sm:mt-4">
                    <p className="font-serif text-base font-semibold text-[#2C2420] sm:text-lg">
                      VietQR Kép
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#756A61]">
                      Tách riêng hộp mừng cưới Chú rể &amp; Cô dâu
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Bento (7 cols): Pure White Interactive Theme & Envelope Stage */}
            <div className="luxury-card-shadow flex flex-col justify-between overflow-hidden rounded-[28px] border border-[#EFE6DA] bg-white p-5 sm:p-7 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F4EDE4] pb-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#B68D40]">
                    Bản Xem Thử Tương Tác
                  </p>
                  <h2 className="font-serif text-xl font-semibold text-[#2C2420]">
                    Chuyển Đổi {THEME_LIST.length} Phong Cách Tức Thì
                  </h2>
                </div>
                <Link
                  to="/create"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A7432] underline-offset-4 hover:underline"
                >
                  <span>Tùy biến toàn bộ trong Studio</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* Theme Swatch Pills — Horizontal scroll on mobile so the showcase card stays visible above the fold */}
              <div className="no-scrollbar -mx-1 mt-4 flex flex-nowrap gap-1.5 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
                {THEME_LIST.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setHeroTheme(t.id);
                      setHeroEnvelopeOpen(false);
                    }}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                      heroTheme === t.id
                        ? 'bg-[#C5A059] text-white shadow-sm'
                        : 'border border-[#EFE6DA] bg-[#FDFBF8] text-[#756A61] hover:border-[#C5A059] hover:text-[#2C2420]'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/15"
                      style={{ backgroundColor: t.swatchPrimary }}
                    />
                    <span>{t.shortLabel}</span>
                  </button>
                ))}
              </div>

              {/* Interactive Card Stage — Pure Pearl White Canvas */}
              <div className="mt-5 grid grid-cols-1 items-center gap-5 rounded-2xl border border-[#F3ECE2] bg-studio-dots p-4 sm:grid-cols-12 sm:p-6">
                <div className="sm:col-span-7">
                  <InteractiveThemeShowcaseCard
                    themeId={heroTheme}
                    isOpen={heroEnvelopeOpen}
                    onOpenChange={setHeroEnvelopeOpen}
                    fullPreviewSlug={matchedHeroTemplate.slug}
                    template={matchedHeroTemplate}
                  />
                </div>

                {/* Stage Specs Column */}
                <div className="space-y-3 sm:col-span-5">
                  <div className="rounded-2xl border border-[#EFE6DA] bg-white p-3.5 shadow-2xs">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-[#B68D40]">
                      Phong cách đang chọn
                    </p>
                    <p className="mt-1 font-serif text-base font-semibold text-[#2C2420]">
                      {heroTokens.label}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#756A61]">
                      {heroTokens.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleQuickCreateFromHeroTheme}
                    className="group block w-full cursor-pointer rounded-2xl border border-[#E6D3B0] bg-[#FFFDF8] p-3.5 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-[#C5A059] hover:shadow-md"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-[#9A7432]">
                      <span>Tạo nhanh từ mẫu này</span>
                      <ArrowUpRight className="h-4 w-4 text-[#C5A059] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                    <p className="mt-1 text-[11px] text-[#756A61]">
                      Áp dụng ngay bố cục &amp; màu sắc {heroTokens.shortLabel} vào Studio để chỉnh sửa trực tiếp.
                    </p>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BRIDAL CHAMPAGNE SILK RIBBON MARQUEE */}
      <div className="overflow-hidden border-y border-[#EFE2CC] bg-gradient-to-r from-[#FFFFFF] via-[#FDF8EE] to-[#FFFFFF] py-3.5 text-[#9A7432]">
        <div className="animate-marquee items-center gap-8 text-[11px] font-semibold uppercase tracking-[0.24em]">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((text, idx) => (
            <span key={`${text}-${idx}`} className="inline-flex items-center gap-8">
              <span>{text}</span>
              <Heart className="h-3 w-3 fill-[#E8B4BE] text-[#C5A059]" />
            </span>
          ))}
        </div>
      </div>

      {/* 3. LOOKBOOK GALLERY ON PURE WHITE */}
      <section id="mau-thiep" className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-[#EFE6DA] pb-7 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#B68D40]">
                <Heart className="h-3 w-3 fill-[#F0C4CE] text-[#C5A059]" />
                <span>01 / Bộ Sưu Tập Độc Bản</span>
              </span>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-[#2C2420] sm:text-5xl">
                {FULL_TEMPLATE_CATALOG.length} Thiết Kế Bìa Thiệp Khác Biệt
              </h2>
              <p className="mt-2.5 max-w-2xl text-sm text-[#756A61]">
                Mỗi mẫu là một bố cục bìa riêng biệt: từ Thiệp cưới Song Hỷ, Báo cưới cổ điển, Chibi
                Anime Gen Z cho tới bộ sưu tập Thiệp Sinh Nhật lung linh kèm nhạc Happy Birthday.
              </p>
            </div>

            <div className="flex w-full flex-col gap-2.5 lg:w-auto lg:items-end">
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                <div className="relative w-full sm:w-56">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A89B8E]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm tên mẫu, phong cách..."
                    className="w-full rounded-full border border-[#EFE6DA] bg-[#FDFBF8] py-1.5 pl-8 pr-8 text-xs text-[#2C2420] placeholder:text-[#A89B8E] focus:border-[#C5A059] focus:bg-white focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Xóa từ khóa"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#A89B8E] hover:text-[#2C2420]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                <div className="inline-flex items-center rounded-full border border-[#EFE6DA] bg-[#FDFBF8] p-0.5 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setTierFilter('all')}
                    className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      tierFilter === 'all'
                        ? 'bg-[#C5A059] text-white shadow-xs'
                        : 'text-[#756A61] hover:text-[#2C2420]'
                    }`}
                  >
                    Tất cả
                  </button>
                  <button
                    type="button"
                    onClick={() => setTierFilter('free')}
                    className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      tierFilter === 'free'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-[#756A61] hover:text-emerald-700'
                    }`}
                  >
                    Miễn phí ({freeTemplateCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTierFilter('vip')}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      tierFilter === 'vip'
                        ? 'bg-[#B68D40] text-white shadow-xs'
                        : 'text-[#9A7432] hover:text-[#2C2420]'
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
                        ? 'bg-[#C5A059] text-white shadow-sm'
                        : 'border border-[#EFE6DA] bg-white text-[#756A61] hover:border-[#C5A059] hover:text-[#9A7432]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-[#756A61]">
            <span>
              Đang hiển thị <strong className="text-[#2C2420]">{filteredTemplates.length}</strong> /{' '}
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
                className="cursor-pointer font-medium text-[#B68D40] hover:underline"
              >
                Đặt lại bộ lọc
              </button>
            )}
          </div>

          {filteredTemplates.length === 0 ? (
            <div className="mt-8 rounded-3xl border border-dashed border-[#E6D8C5] bg-[#FDFBF8] p-10 text-center">
              <Sparkles className="mx-auto h-8 w-8 text-[#C5A059]" />
              <h3 className="mt-3 font-serif text-xl font-semibold text-[#2C2420]">
                Không tìm thấy mẫu thiệp phù hợp
              </h3>
              <p className="mt-1 text-xs text-[#756A61]">
                Thử đổi từ khóa tìm kiếm hoặc chọn lại danh mục miễn phí / VIP bên trên.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setTierFilter('all');
                  setSearchQuery('');
                }}
                className="btn-bridal-gold mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold transition"
              >
                Xem toàn bộ {FULL_TEMPLATE_CATALOG.length} mẫu
              </button>
            </div>
          ) : (
            <>
              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 lg:gap-5">
              {displayedTemplates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="cv-auto-card luxury-card-shadow luxury-card-shadow-hover group relative flex flex-col overflow-hidden rounded-2xl border border-[#EFE6DA] bg-white transition-transform duration-300 hover:-translate-y-1.5 hover:border-[#C5A059]/75"
                  >
                    <div className="relative overflow-hidden">
                      <div className="transition-transform duration-500 group-hover:scale-[1.03]">
                        <TemplateCoverPreview template={tpl} hideBadge />
                      </div>

                      <div className="absolute right-2 top-2 z-10">
                        {tpl.isVip ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#E5C989] bg-gradient-to-r from-[#B89042] to-[#D4B063] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
                            <Crown className="h-2.5 w-2.5" />
                            VIP
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full border border-emerald-200/90 bg-white/96 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 shadow-sm">
                            Miễn phí
                          </span>
                        )}
                      </div>

                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

                      <div className="absolute inset-x-2.5 bottom-2.5 z-10">
                        <h3 className="truncate text-xs font-semibold text-white drop-shadow-sm sm:text-[13px]">
                          {tpl.name}
                        </h3>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {tpl.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded border border-white/25 bg-black/55 px-1.5 py-0.5 text-[9px] font-medium text-white/95"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                  <div className="grid grid-cols-2 gap-1 border-t border-[#F6EFE7] bg-white p-1.5 sm:gap-1.5 sm:p-2">
                    <Link
                      to={`/cuoi/${tpl.slug}`}
                      className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-[#EFE6DA] bg-[#FDFBF8] px-1 py-1.5 text-[10px] font-semibold text-[#2C2420] transition hover:border-[#C5A059] hover:bg-white sm:rounded-xl sm:text-[11px]"
                    >
                      <Eye className="h-3 w-3 shrink-0 text-[#C5A059]" />
                      <span>Xem thử</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleUseTemplate(tpl)}
                      onMouseEnter={prefetchStudioRoute}
                      className="inline-flex cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-lg bg-gradient-to-r from-[#C5A059] to-[#B0873B] px-1 py-1.5 text-[10px] font-semibold text-white shadow-2xs transition hover:brightness-105 sm:rounded-xl sm:text-[11px]"
                    >
                      <Wand2 className="h-3 w-3 shrink-0 text-white" />
                      <span>Dùng mẫu</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {remainingTemplatesCount > 0 && (
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setVisibleTemplateCount((c) => c + 15)}
                  className="btn-bridal-gold inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-wider transition"
                >
                  <Sparkles className="h-4 w-4 text-white" />
                  <span>Xem thêm 15 mẫu ({remainingTemplatesCount} mẫu còn lại)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleTemplateCount(FULL_TEMPLATE_CATALOG.length)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D8BE84] bg-white px-5 py-3 text-xs font-semibold text-[#9A7432] transition hover:bg-[#FFFBF2]"
                >
                  <span>Hiển thị tất cả {FULL_TEMPLATE_CATALOG.length} mẫu</span>
                </button>
              </div>
            )}
            </>
          )}
        </div>
      </section>

      {/* 4. BRIDAL WHITE SILK BENTO CAPABILITIES */}
      <section
        id="tinh-nang"
        className="border-t border-[#EFE6DA] bg-gradient-to-b from-[#FDFBF8] via-[#FFFFFF] to-[#FDFBF8] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#B68D40]">
              <Heart className="h-3 w-3 fill-[#F0C4CE] text-[#C5A059]" />
              <span>02 / Trải Nghiệm Khác Biệt</span>
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#2C2420] sm:text-5xl">
              Mọi Công Cụ Trong Một Studio Tinh Tế
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-12">
            {/* Bento 1: No-code Live Split Editor */}
            <div className="luxury-card-shadow flex flex-col justify-between rounded-3xl border border-[#EFE6DA] bg-white p-7 md:col-span-7">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EFE6DA] bg-[#FFFBF2] px-3 py-1 text-[11px] font-semibold text-[#9A7432]">
                    <Layers className="h-3.5 w-3.5 text-[#C5A059]" /> Trình chỉnh sửa trực tiếp
                  </span>
                  <span className="font-serif text-2xl text-[#C5A059]/45">01</span>
                </div>
                <h3 className="mt-5 font-serif text-2xl font-semibold text-[#2C2420]">
                  Nhập Thông Tin &amp; Xem Trước Tức Thì
                </h3>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#756A61]">
                  Chỉnh sửa tên hai họ, ảnh đại diện Cô dâu / Chú rể, kéo thả sticker tinh xảo, chọn hiệu ứng rơi và xuất bản đường dẫn cá nhân hóa chỉ trong 3 phút.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {['Cá nhân hóa tên khách', 'Tải MP3 từ máy', 'Video Pre-Wedding', 'QR Code tức thì'].map(
                  (chip) => (
                    <span
                      key={chip}
                      className="rounded-full border border-[#EFE6DA] bg-[#FDFBF8] px-3 py-1 text-xs font-medium text-[#2C2420]"
                    >
                      {chip}
                    </span>
                  )
                )}
              </div>
            </div>

            {/* Bento 2: Luminous Champagne Silk Wedding Timeline Card */}
            <div className="luxury-card-shadow flex flex-col justify-between rounded-3xl border border-[#E6D2AE] bg-gradient-to-br from-[#FFFFFF] via-[#FFFBF2] to-[#FFF5F7] p-7 text-[#2C2420] md:col-span-5">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6D2AE] bg-white px-3 py-1 text-[11px] font-semibold text-[#9A7432]">
                    <Clock className="h-3.5 w-3.5 text-[#C5A059]" /> Lịch trình ngày cưới
                  </span>
                  <span className="font-serif text-2xl text-[#C5A059]/45">02</span>
                </div>
                <h3 className="mt-5 font-serif text-2xl font-semibold text-[#2C2420]">
                  Timeline Chi Tiết Từng Mốc Giờ
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#756A61]">
                  Hiển thị rõ giờ đón dâu, làm lễ gia tiên, cắt bánh, khai tiệc kèm Dress Code &amp; chỉ đường Google Maps.
                </p>
              </div>
              <div className="mt-5 space-y-2.5 border-l-2 border-[#D8BE84] pl-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#B68D40]">18:30</span>
                  <span className="text-[#2C2420]">Đón khách &amp; chụp ảnh lưu niệm</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#B68D40]">19:00</span>
                  <span className="text-[#2C2420]">Nghi thức thành hôn &amp; trao nhẫn</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#B68D40]">19:30</span>
                  <span className="text-[#2C2420]">Rót rượu giao bôi &amp; Khai tiệc</span>
                </div>
              </div>
            </div>

            {/* Bento 3: RSVP & Guestbook */}
            <div className="luxury-card-shadow flex flex-col justify-between rounded-3xl border border-[#F5E1E5] bg-gradient-to-br from-white to-[#FFF9FA] p-7 md:col-span-5">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#F5DCE1] bg-white text-[#B84A62] shadow-2xs">
                  <Users className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-serif text-xl font-semibold text-[#2C2420]">
                  RSVP &amp; Sổ Lưu Bút Trực Tuyến
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#756A61]">
                  Thống kê khách mời Nhà Trai / Nhà Gái tham dự chính xác, xuất file Excel một chạm.
                </p>
              </div>
            </div>

            {/* Bento 4: VietQR & Maps */}
            <div className="luxury-card-shadow flex flex-col justify-between rounded-3xl border border-[#EFE6DA] bg-white p-7 md:col-span-7">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#F3E9D8] bg-[#FFFBF2] text-[#B68D40]">
                    <Gift className="h-5 w-5" />
                  </div>
                  <h4 className="mt-4 font-serif text-xl font-semibold text-[#2C2420]">
                    Hộp Mừng Cưới VietQR
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#756A61]">
                    Tự động sinh mã VietQR chuẩn cho cả tài khoản Chú rể và Cô dâu.
                  </p>
                </div>
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#EFE6DA] bg-[#FDFBF8] text-[#9A7432]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <h4 className="mt-4 font-serif text-xl font-semibold text-[#2C2420]">
                    Bản Đồ Google Maps
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#756A61]">
                    Phân tách địa điểm Lễ Vu Quy, Lễ Thành Hôn và Tiệc Cưới rõ ràng.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PRICING SECTION — PURE WHITE & BRIDAL CHAMPAGNE COUTURE */}
      <section id="bang-gia" className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="mb-2 flex items-center justify-center gap-2.5 text-[#C5A059]">
              <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#C5A059]" />
              <Heart className="h-3.5 w-3.5 fill-[#F0C4CE] text-[#C5A059]" />
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#C5A059]" />
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#B68D40]">
              03 / Chi Phí Minh Bạch
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#2C2420] sm:text-5xl">
              Thanh Toán Một Lần — Dùng Trọn Đời
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
            {/* Free Plan — Pure White Pearl */}
            <div className="luxury-card-shadow flex flex-col justify-between rounded-3xl border border-[#EFE6DA] bg-white p-5 sm:p-8">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-2xl font-semibold text-[#2C2420]">
                    Gói Cơ Bản
                  </h3>
                  <span className="rounded-full border border-[#EFE6DA] bg-[#FDFBF8] px-3 py-1 text-xs font-semibold text-[#756A61]">
                    Trải nghiệm
                  </span>
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="font-serif text-4xl font-semibold text-[#2C2420]">
                    Miễn phí
                  </span>
                  <span className="text-xs text-[#756A61]">/ 0đ trọn đời</span>
                </div>
                <p className="mt-2 text-xs text-[#756A61]">
                  Đầy đủ tính năng cốt lõi để tạo và gửi thiệp cưới đẹp mắt cho bạn bè.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-[#4A413A]">
                  {[
                    'Phong bì mở thiệp tối giản (không dấu sáp vàng)',
                    'Bố cục tiêu chuẩn — Lịch trình dạng danh sách đơn giản',
                    'Kho nhạc hòa tấu có sẵn & tối đa 6 ảnh album cưới',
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
                  className="inline-flex w-full items-center justify-center rounded-full border border-[#D8BE84] bg-white py-3.5 text-sm font-semibold text-[#9A7432] transition hover:bg-[#FFFBF2]"
                >
                  Bắt đầu miễn phí
                </Link>
                <Link
                  to="/cuoi/hoang-nam-minh-anh?tier=free"
                  className="inline-flex w-full items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-[#756A61] underline-offset-4 hover:text-[#2C2420] hover:underline"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Xem thử giao diện Thiệp Free</span>
                </Link>
              </div>
            </div>

            {/* VIP Plan — Luminous Bridal White & Champagne Couture Card */}
            <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-[#D4AF5F] bg-gradient-to-b from-[#FFFFFF] via-[#FFFDF7] to-[#FAF1E0] p-5 text-[#2C2420] shadow-[0_24px_60px_-18px_rgba(197,160,89,0.38)] sm:p-8">
              <div className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-[#E5CFA0]/55" />

              <div className="relative z-10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif text-2xl font-semibold text-[#2C2420]">
                    Gói VIP Độc Bản
                  </h3>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gradient-to-r from-[#C5A059] to-[#B0873B] px-3 py-1 text-[11px] font-semibold text-white shadow-sm">
                    <Crown className="h-3.5 w-3.5" /> Khuyên dùng
                  </span>
                </div>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="font-serif text-4xl font-semibold text-[#A67E33]">
                    99.000đ
                  </span>
                  <span className="text-xs text-[#9C9084] line-through">350.000đ</span>
                </div>
                <p className="mt-2 text-xs text-[#6E635B]">
                  Khác biệt hoàn toàn về thẩm mỹ cưới sang trọng, cá nhân hóa từng khách mời &amp; quyền lợi không giới hạn.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-[#3B322C]">
                  {[
                    'Cá nhân hóa tên từng khách mời trên phong bì & tạo link Zalo hàng loạt',
                    'Nhúng Video Pre-Wedding / Kỷ niệm HD & Bảng màu Dress Code sang trọng',
                    'Chọn 5 hiệu ứng rơi độc quyền (Hoa rơi, Bụi sao vàng, Mưa tim, Tuyết, Pháo giấy)',
                    'Khóa thiệp riêng tư bằng Mã PIN + Xóa logo Thiệp 2T + Tải nhạc MP3 riêng',
                    'Mở khóa toàn bộ 50+ mẫu VIP, không giới hạn ảnh HD, RSVP & xuất Excel',
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#B68D40]" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative z-10 mt-8 space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (isVip) {
                      navigate('/create');
                    } else {
                      setVipModalOpen(true);
                    }
                  }}
                  className="btn-bridal-gold inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold transition"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{isVip ? 'Tạo thiệp VIP ngay (Đã mở khóa)' : 'Nâng cấp VIP ngay — 99.000đ'}</span>
                </button>
                <Link
                  to="/cuoi/hoang-nam-minh-anh?tier=vip&khach=Anh+Tu%E1%BA%A5n+%26+Gia+%C4%90%C3%ACnh"
                  className="inline-flex w-full items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-[#9A7432] underline-offset-4 hover:underline"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Xem thử giao diện Thiệp VIP</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Suspense fallback={null}>
        {vipModalOpen && (
          <VipUpgradeModal
            isOpen={vipModalOpen}
            onClose={() => setVipModalOpen(false)}
            onActivated={() => navigate('/create')}
          />
        )}
        {authModalOpen && (
          <AuthModal
            isOpen={authModalOpen}
            onClose={() => setAuthModalOpen(false)}
            initialMode={authModalMode}
          />
        )}
      </Suspense>

      {/* SEO FAQ SECTION — Matches FAQPage JSON-LD for Google Rich Results */}
      <section
        id="cau-hoi-thuong-gap"
        className="border-t border-[#F2EAE0] bg-gradient-to-b from-white to-[#FDFBF8] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EFE6DA] bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7432]">
              Giải đáp nhanh
            </span>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-[#2C2420] sm:text-4xl">
              Câu Hỏi Thường Gặp Về Thiệp Cưới Online
            </h2>
            <p className="mx-auto mt-2.5 max-w-2xl text-sm text-[#756A61]">
              Mọi thông tin cô dâu chú rể cần biết trước khi tự tay tạo thiệp cưới điện tử &amp; thiệp sinh nhật tại Thiệp 2T.
            </p>
          </div>

          <div className="mt-10 space-y-3">
            {[
              {
                q: 'Tạo thiệp cưới online tại Thiệp 2T có miễn phí không?',
                a: 'Có. Bạn có thể thiết kế và xuất bản thiệp cưới online hoặc thiệp sinh nhật hoàn toàn miễn phí với Gói Cơ Bản (hỗ trợ album ảnh, Google Maps, nhạc nền, xác nhận RSVP và hộp mừng cưới VietQR). Nếu muốn mở khóa 50+ mẫu VIP, cá nhân hóa tên từng khách mời, xóa logo và xuất Excel không giới hạn, bạn có thể nâng cấp Gói VIP trọn đời chỉ 99.000đ.',
              },
              {
                q: 'Thiệp cưới điện tử có gắn mã QR mừng cưới (VietQR) và bản đồ Google Maps không?',
                a: 'Có. Thiệp 2T tích hợp sẵn hộp mừng cưới VietQR hỗ trợ tự động tạo mã QR theo ngân hàng của Nhà Trai và Nhà Gái hoặc tải trực tiếp ảnh mã QR từ máy lên, kèm nút chỉ đường Google Maps 1 chạm đến đúng sảnh tiệc.',
              },
              {
                q: 'Làm sao gửi link thiệp cưới cá nhân hóa theo tên từng khách mời qua Zalo?',
                a: 'Trong mục Đặc Quyền VIP tại Studio thiết kế, bạn chỉ cần dán danh sách tên khách mời (mỗi dòng 1 khách). Hệ thống tự động tạo link riêng kèm lời mời sẵn để gửi Zalo, hiển thị trang trọng dòng Trân trọng kính mời riêng [Tên khách] ngay trên phong bì và đầu thiệp.',
              },
              {
                q: 'Khách mời xác nhận tham dự (RSVP) có xuất được ra file Excel không?',
                a: 'Có. Mọi lượt xác nhận tham dự (họ tên, số điện thoại, số người đi cùng, khách Nhà Trai/Nhà Gái, ghi chú) và sổ lời chúc phúc đều được lưu tự động theo thời gian thực và xuất ra file Excel (.xlsx) chuẩn chỉ với 1 chạm.',
              },
              {
                q: 'Ngoài thiệp cưới, Thiệp 2T có mẫu thiệp sinh nhật và mẫu Gen Z / hoạt hình không?',
                a: 'Có. Kho mẫu của Thiệp 2T có hơn 50 thiết kế đa dạng gồm thiệp cưới hiện đại tối giản, truyền thống Đỏ Vàng Song Hỷ, sân vườn hoa lá, dạ tiệc sang trọng, phong cách Gen Z bắt trend, hoạt hình Chibi và bộ sưu tập thiệp sinh nhật riêng biệt.',
              },
              {
                q: 'Tôi có thể tự chỉnh sửa từng câu chữ, ảnh và nhạc nền trên điện thoại không?',
                a: 'Hoàn toàn được. Studio Thiệp 2T tối ưu riêng cho điện thoại: bạn có thể vuốt lướt mượt mọi vị trí, chạm vào bất kỳ dòng chữ hay sticker nào để chọn/sửa nội dung/màu/font chữ, dùng nút Kéo chuyên dụng để di chuyển vị trí, tải nhiều ảnh album cùng lúc và chọn kho nhạc đám cưới hoặc tải file MP3 riêng.',
              },
            ].map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-[#EFE6DA] bg-white shadow-2xs transition hover:border-[#D8BE84]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <h3 className="font-serif text-base font-semibold text-[#2C2420] sm:text-lg">
                      {item.q}
                    </h3>
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#EFE6DA] text-sm font-semibold text-[#9A7432] transition-transform ${
                        isOpen ? 'rotate-45 bg-[#FFFBF2]' : 'bg-white'
                      }`}
                    >
                      +
                    </span>
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#F5EFE6] px-5 pb-4 pt-3 text-sm leading-relaxed text-[#6E635B]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* BRIDAL WHITE SILK FOOTER */}
      <footer className="border-t border-[#EFE6DA] bg-[#FDFCFB] py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <div>
            <BrandLogo />
            <p className="mt-2 text-xs text-[#756A61]">
              Atelier thiết kế thiệp cưới điện tử &amp; thiệp sinh nhật online tinh khôi, độc bản tại Việt Nam.
            </p>
          </div>
          <nav
            aria-label="Liên kết chân trang"
            className="flex flex-wrap items-center justify-center gap-5 text-xs text-[#756A61]"
          >
            <a href="#mau-thiep" className="transition hover:text-[#9A7432]">
              Lookbook {FULL_TEMPLATE_CATALOG.length} mẫu
            </a>
            <Link to="/create" className="transition hover:text-[#9A7432]">
              Tạo thiệp miễn phí
            </Link>
            <Link to="/thu-moi-facebook" className="transition hover:text-[#9A7432]">
              Thư mời đăng Facebook
            </Link>
            <Link to="/cuoi/hoang-nam-minh-anh" className="transition hover:text-[#9A7432]">
              Thiệp cưới mẫu
            </Link>
            <a href="#cau-hoi-thuong-gap" className="transition hover:text-[#9A7432]">
              Hỏi đáp
            </a>
            <span className="inline-flex items-center gap-1 font-medium text-[#B84A62]">
              <MessageCircleHeart className="h-3.5 w-3.5" /> Hỗ trợ Zalo 24/7
            </span>
          </nav>
        </div>
      </footer>

      <LandingBackToTopButton />
    </div>
  );
};
