import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  CalendarPlus,
  Check,
  Crown,
  Eye,
  FileSpreadsheet,
  Gift,
  Heart,
  Layers,
  MailOpen,
  MapPin,
  Menu,
  MessageCircleHeart,
  Moon,
  Music,
  QrCode,
  Search,
  Share2,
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
      className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/75 bg-white/65 text-[#8A6522] shadow-[0_8px_24px_rgba(36,27,22,0.18)] backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white/90 active:scale-95 sm:bottom-6 sm:right-6"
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
  { id: 'traditional', label: 'Truyền thống Việt Nam' },
  { id: 'modern', label: 'Hiện đại Tối giản' },
  { id: 'floral', label: 'Sân vườn & Hoa lá' },
  { id: 'luxury-dark', label: 'Dạ tiệc Sang trọng' },
  { id: 'destination', label: 'Biển & Du lịch' },
  { id: 'genz-anime', label: 'Chibi • Anime • Gen Z' },
  { id: 'birthday', label: 'Thiệp Sinh Nhật 🎂' },
];

const MARQUEE_ITEMS = [
  `${FULL_TEMPLATE_CATALOG.length} BỐ CỤC THIỆP ĐỘC BẢN — 0 TRÙNG LẶP`,
  '16 KIỂU MỞ PHONG BÌ 3D NGHỆ THUẬT',
  'ẢNH BÌA LÀM NỀN TOÀN THIỆP',
  'TỰ ĐỘNG ĐỔI NGÀY ÂM LỊCH VIỆT NAM',
  'LƯU LỊCH GOOGLE CALENDAR & .ICS IPHONE',
  'DÁN LINK GOOGLE MAPS RÚT GỌN 1 CHẠM',
  'NHẠC HÔN LỄ VƯỢT CHẶN IOS SAFARI',
  'MỪNG CƯỚI VIETQR KÉP & XUẤT EXCEL RSVP',
];

const HERO_SHOWCASE_TEMPLATE_SLUG: Record<ThemeId, string> = {
  'modern-ivory': 'gia-huy-khanh-linh-canh-luon',
  'royal-crimson': 'tuan-anh-ngoc-mai-hong-nhung',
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

const ENVELOPE_3D_HIGHLIGHTS = [
  'Rèm nhung sân khấu',
  'Cánh bướm pha lê',
  'Ống kính máy ảnh',
  'Xếp đàn Z-Fold',
  'Hộp quà bung 4 vách',
  'Cuốn thư lụa vàng',
  'Sách bìa cứng 3D',
  'Gấp giấy Origami',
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
  const [visibleTemplateCount, setVisibleTemplateCount] = useState(15);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  usePageSeo({
    title: 'Thiệp 2T — Tạo Thiệp Cưới Online & Thiệp Sinh Nhật Điện Tử Đẹp, Miễn Phí',
    description:
      `Tạo thiệp cưới online và thiệp sinh nhật điện tử sang trọng tại Thiệp 2T (thiep2t.id.vn) chỉ trong 3 phút. ${FULL_TEMPLATE_CATALOG.length} bố cục thiệp độc bản không trùng lặp, 16 kiểu mở phong bì 3D, tự động đổi ngày Âm lịch, lưu lịch .ics/Google Calendar, nhạc hôn lễ iOS Safari, bản đồ Google Maps, xác nhận RSVP xuất Excel và hộp mừng cưới VietQR.`,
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
    <div className="relative min-h-screen overflow-x-clip bg-[#F6EFE6] text-[#1F1814]">
      {/* FULL-PAGE CONTINUOUS FINE-ART WEDDING PHOTO BACKGROUND CANVAS */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <img
          src="/images/landing-wedding-bg.webp"
          alt=""
          fetchPriority="high"
          decoding="async"
          className="h-full w-full scale-[1.02] object-cover object-[50%_30%]"
        />
        {/* Luminous warm champagne veil: preserves full clarity of bride, groom & floral arch while ensuring crisp text contrast */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#FFFDF9]/44 via-[#FFFBF5]/30 to-[#FAF4EA]/48" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 24%, rgba(255,253,249,0.16) 0%, rgba(250,244,234,0.34) 100%)',
          }}
        />
      </div>

      {/* 1. MODERN TRANSPARENT FROSTED GLASS HEADER */}
      <header className="sticky top-0 z-40 border-b border-white/50 bg-white/40 shadow-[0_8px_32px_-12px_rgba(36,27,22,0.12)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <BrandLogo />

          <nav className="hidden items-center gap-0.5 rounded-full border border-white/60 bg-white/42 p-1 text-xs font-medium text-[#4A4039] shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] backdrop-blur-md md:flex">
            <a
              href="#mau-thiep"
              className="rounded-full px-3.5 py-1.5 transition hover:bg-white/75 hover:text-[#1F1814] hover:shadow-2xs"
            >
              Lookbook {FULL_TEMPLATE_CATALOG.length} Mẫu
            </a>
            <a
              href="#tinh-nang"
              className="rounded-full px-3.5 py-1.5 transition hover:bg-white/75 hover:text-[#1F1814] hover:shadow-2xs"
            >
              Trải nghiệm
            </a>
            <a
              href="#bang-gia"
              className="rounded-full px-3.5 py-1.5 transition hover:bg-white/75 hover:text-[#1F1814] hover:shadow-2xs"
            >
              Bảng giá
            </a>
            <Link
              to="/thu-moi-facebook"
              className="rounded-full px-3.5 py-1.5 font-semibold text-[#1F1814] transition hover:bg-white/75 hover:text-[#9A7432] hover:shadow-2xs"
            >
              Thư mời Facebook
            </Link>
            <Link
              to="/cuoi/hoang-nam-minh-anh"
              className="rounded-full px-3.5 py-1.5 font-semibold text-[#8F6824] transition hover:bg-white/75 hover:shadow-2xs"
            >
              Thiệp mẫu Live
            </Link>
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <button
              type="button"
              onClick={() => setVipModalOpen(true)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold backdrop-blur-md transition ${
                isVip
                  ? 'border border-[#D8BE84]/80 bg-[#FFFBF2]/65 text-[#8A6522]'
                  : 'border border-white/65 bg-white/48 text-[#8A6522] hover:bg-white/75'
              }`}
            >
              <Crown className="h-3.5 w-3.5 text-[#B8903D]" />
              <span>{isVip ? 'VIP Độc Bản' : 'Nâng cấp VIP'}</span>
            </button>

            {isAuthenticated && user ? (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-full border border-white/65 bg-white/50 px-3 py-1.5 text-xs font-semibold text-[#1F1814] backdrop-blur-md transition hover:border-[#C5A059] hover:bg-white/75"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FBF4E4]/90 text-[10px] font-bold text-[#9A7432] ring-1 ring-[#D8BE84]">
                    {user.fullName.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[100px] truncate">{user.fullName}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                      isVip
                        ? 'bg-[#C5A059] text-white'
                        : 'bg-white/70 text-[#5C524B]'
                    }`}
                  >
                    {isVip ? 'VIP' : 'Thường'}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="cursor-pointer rounded-full border border-white/60 bg-white/45 px-3 py-2 text-xs font-medium text-[#4A4039] backdrop-blur-md hover:border-rose-200 hover:bg-white/75 hover:text-rose-700"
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
                  className="cursor-pointer rounded-full px-3.5 py-2 text-xs font-semibold text-[#1F1814] transition hover:bg-white/55"
                >
                  Đăng nhập
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthModalMode('register');
                    setAuthModalOpen(true);
                  }}
                  className="cursor-pointer rounded-full border border-white/65 bg-white/48 px-3.5 py-2 text-xs font-semibold text-[#1F1814] backdrop-blur-md transition hover:border-[#C5A059] hover:bg-white/75"
                >
                  Đăng ký
                </button>
              </div>
            )}

            <Link
              to="/create"
              onMouseEnter={prefetchStudioRoute}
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
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/65 bg-white/55 text-[#1F1814] backdrop-blur-md"
              aria-label="Mở menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-white/50 bg-white/86 px-4 py-4 backdrop-blur-xl md:hidden">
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
                    className="inline-flex items-center justify-center rounded-full border border-[#EFE3CE] bg-white py-2.5 text-xs font-semibold text-[#2C2420]"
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
                    className="inline-flex items-center justify-center rounded-full border border-[#EFE3CE] bg-white py-2.5 text-xs font-semibold text-[#2C2420]"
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

      {/* 2. MODERN TRANSPARENT GLASS HERO OVER FULL-BLEED WEDDING PHOTO */}
      <section className="relative z-10 overflow-hidden bg-transparent pb-14 pt-7 sm:pt-12 lg:pb-20">
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Editorial Bridal Invitation Crest Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/50 pb-3.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#4E4239] sm:text-[11px]">
            <span className="inline-flex items-center gap-2 text-[#7E5B1E]">
              <span className="h-px w-6 bg-[#C5A059]" />
              <Heart className="h-3 w-3 fill-[#E8B4BE] text-[#C5A059]" />
              <span>BRIDAL STATIONERY ATELIER • 2027</span>
            </span>
            <span className="hidden items-center gap-2 sm:inline-flex">
              <span>{FULL_TEMPLATE_CATALOG.length} BỐ CỤC ĐỘC BẢN</span>
              <span className="text-[#B8903D]">•</span>
              <span>16 PHONG BÌ 3D</span>
              <span className="text-[#B8903D]">•</span>
              <span>TRUYỀN THỐNG &amp; HIỆN ĐẠI</span>
            </span>
          </div>

          {/* Monumental Bridal Serif Headline & Invitation CTA Block */}
          <div className="mt-7 grid grid-cols-1 items-end gap-7 lg:mt-9 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-7"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-white/65 bg-white/48 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9A475B] shadow-xs backdrop-blur-md">
                <Sparkles className="h-3 w-3 text-[#C5A059]" />
                <span>Tấm thiệp tinh khôi cho ngày chung đôi</span>
              </span>
              <h1 className="mt-4 font-serif text-[2.2rem] font-semibold leading-[1.1] tracking-tight text-[#1E1713] drop-shadow-[0_2px_18px_rgba(255,253,249,0.9)] sm:text-5xl lg:text-[3.95rem]">
                Gửi Trọn Lời Hẹn Ước
                <br />
                Trong Tấm Thiệp{' '}
                <span className="bridal-foil-text font-normal italic">Tinh Khôi.</span>
              </h1>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="space-y-4 rounded-3xl border border-white/55 bg-white/38 p-5 shadow-[0_16px_42px_-16px_rgba(36,27,22,0.14)] backdrop-blur-xl lg:col-span-5"
            >
              <p className="text-sm leading-relaxed text-[#3A302A]">
                Tự tay kiến tạo thiệp cưới điện tử mang đậm dấu ấn cá nhân từ{' '}
                <strong className="font-semibold text-[#1E1713]">
                  {FULL_TEMPLATE_CATALOG.length} bố cục không trùng lặp
                </strong>{' '}
                &amp; <strong className="font-semibold text-[#1E1713]">16 kiểu mở phong bì 3D</strong> — tự động
                đổi ngày Âm lịch, lưu lịch iPhone/Google Calendar, nhạc hôn lễ &amp; VietQR chỉ trong 3 phút.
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
                <a
                  href="#mau-thiep"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D8BE84]/80 bg-white/55 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#8A6522] backdrop-blur-md transition hover:bg-white/80 sm:px-5 sm:py-3.5 sm:text-xs"
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#C5A059] sm:h-4 sm:w-4" />
                  <span>Xem {FULL_TEMPLATE_CATALOG.length} mẫu</span>
                </a>
                <Link
                  to="/cuoi/hoang-nam-minh-anh"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/65 bg-white/52 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#1F1814] backdrop-blur-md transition hover:border-[#C5A059] hover:bg-white/80 sm:px-5 sm:py-3.5 sm:text-xs"
                >
                  <Eye className="h-3.5 w-3.5 shrink-0 text-[#C5A059] sm:h-4 sm:w-4" />
                  <span>Thiệp mẫu Live</span>
                </Link>
              </div>
            </motion.div>
          </div>

          {/* TRANSLUCENT GLASS BRIDAL FOLIO SHOWCASE STAGE */}
          <div className="mt-9 grid grid-cols-1 gap-5 lg:mt-11 lg:grid-cols-12">
            {/* Left Folio (5 cols): Arched Bridal Keepsake Portrait + 2 Glass Stationery Tiles */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
              <div className="relative overflow-hidden rounded-[28px] border border-white/60 bg-white/34 p-3 shadow-[0_22px_55px_-20px_rgba(36,27,22,0.18)] backdrop-blur-xl">
                {/* Delicate inner bridal gold hairline frame */}
                <div className="pointer-events-none absolute inset-2 rounded-[22px] border border-white/55" />
                <div className="relative flex min-h-[272px] flex-col justify-between overflow-hidden rounded-[20px] bg-black/10 p-4 sm:p-5">
                  <img
                    src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80"
                    alt="Khoảnh khắc cưới tinh khôi"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#241B16]/72 via-[#241B16]/12 to-white/15" />

                  {/* Top Bridal Seal Row */}
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/65 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8A6522] shadow-sm backdrop-blur-md">
                      <Heart className="h-3 w-3 fill-[#E8B4BE] text-[#C5A059]" />
                      <span>Save The Date</span>
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F0D9A3] bg-gradient-to-br from-[#C5A059] to-[#9E7831] font-serif text-xs font-bold italic text-white shadow-md">
                      2T
                    </span>
                  </div>

                  {/* Bottom Frosted Wedding Stationery Overlay */}
                  <div className="relative z-10 mt-16 rounded-2xl border border-white/65 bg-white/68 p-4 shadow-[0_12px_28px_-12px_rgba(36,27,22,0.3)] backdrop-blur-md">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8F6824]">
                      <span>Ảnh bìa làm nền toàn thiệp</span>
                    </div>
                    <p className="mt-1 font-serif text-lg font-semibold leading-snug text-[#1E1713] sm:text-xl">
                      Gửi Thiệp Đẹp Chuẩn Rạp Qua Zalo &amp; Messenger
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {['16 phong bì 3D', 'Âm lịch tự động', 'Lưu lịch .ics'].map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-white/75 bg-white/65 px-2.5 py-0.5 text-[10px] font-medium text-[#4A4039]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {/* Stationery Tile 1: 16 3D Envelopes */}
                <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/60 bg-white/38 p-3.5 shadow-[0_16px_40px_-16px_rgba(36,27,22,0.14)] backdrop-blur-xl sm:rounded-3xl sm:p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-2xl border border-white/70 bg-white/60 text-[#A67C2E]">
                      <MailOpen className="h-4 w-4" />
                    </div>
                    <span className="rounded-full border border-white/65 bg-white/55 px-2 py-0.5 font-serif text-[11px] font-semibold text-[#8A6522]">
                      16 kiểu
                    </span>
                  </div>
                  <div className="mt-3 sm:mt-4">
                    <p className="font-serif text-base font-semibold text-[#1F1814] sm:text-lg">
                      Mở Phong Bì 3D
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#4E443D]">
                      Rèm nhung, cánh bướm, hộp quà, cuốn thư không trùng lặp
                    </p>
                  </div>
                </div>

                {/* Stationery Tile 2: Audio + Calendar */}
                <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/60 bg-white/38 p-3.5 shadow-[0_16px_40px_-16px_rgba(36,27,22,0.14)] backdrop-blur-xl sm:rounded-3xl sm:p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-2xl border border-white/70 bg-white/60 text-[#B84A62] shadow-2xs">
                      <Music className="h-4 w-4" />
                    </div>
                    <div className="flex h-5 items-end gap-1">
                      <span className="h-3.5 w-1 rounded-full bg-[#C5A059] animate-eq-1" />
                      <span className="h-5 w-1 rounded-full bg-[#E6B8C2] animate-eq-2" />
                      <span className="h-3 w-1 rounded-full bg-[#C5A059] animate-eq-3" />
                    </div>
                  </div>
                  <div className="mt-3 sm:mt-4">
                    <p className="font-serif text-base font-semibold text-[#1F1814] sm:text-lg">
                      Nhạc &amp; Lưu Lịch
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#4E443D]">
                      Tự phát trên iOS Safari &amp; 1 chạm lưu lịch iPhone
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Folio (7 cols): Frosted Glass Interactive Invitation & Envelope Stage */}
            <div className="relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-white/60 bg-white/36 p-5 shadow-[0_22px_55px_-20px_rgba(36,27,22,0.18)] backdrop-blur-xl sm:p-7 lg:col-span-7">
              {/* Subtle Gold Corner Ticks */}
              <div className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l border-t border-[#D8BE84]/85" />
              <div className="pointer-events-none absolute right-3 top-3 h-4 w-4 border-r border-t border-[#D8BE84]/85" />
              <div className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b border-l border-[#D8BE84]/85" />
              <div className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b border-r border-[#D8BE84]/85" />

              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/50 pb-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8F6824]">
                    Trải Nghiệm Trực Tiếp Trên Trang Chủ
                  </p>
                  <h2 className="mt-0.5 font-serif text-xl font-semibold text-[#1F1814] sm:text-2xl">
                    Chạm Thử {THEME_LIST.length} Phong Cách &amp; Mở Phong Bì
                  </h2>
                </div>
                <Link
                  to="/create"
                  onMouseEnter={prefetchStudioRoute}
                  className="inline-flex items-center gap-1 rounded-full border border-white/65 bg-white/55 px-3 py-1.5 text-xs font-semibold text-[#8A6522] backdrop-blur-md transition hover:border-[#C5A059] hover:bg-white/85"
                >
                  <span>Vào Studio</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* Theme Swatch Pills — Horizontal scroll on mobile */}
              <div className="no-scrollbar -mx-1 mt-4 flex flex-nowrap gap-1.5 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
                {THEME_LIST.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setHeroTheme(t.id);
                      setHeroEnvelopeOpen(false);
                    }}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold backdrop-blur-md transition ${
                      heroTheme === t.id
                        ? 'bg-gradient-to-r from-[#C5A059] to-[#B0873B] text-white shadow-sm'
                        : 'border border-white/60 bg-white/50 text-[#4A4039] hover:border-[#C5A059] hover:bg-white/80 hover:text-[#1F1814]'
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

              {/* Interactive Card Stage on Translucent Silk Glass Mat */}
              <div className="mt-4 grid grid-cols-1 items-center gap-5 rounded-2xl border border-white/55 bg-white/24 p-4 backdrop-blur-md sm:grid-cols-12 sm:p-5">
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
                  <div className="rounded-2xl border border-white/60 bg-white/55 p-3.5 shadow-2xs backdrop-blur-md">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-[#8F6824]">
                        Đang xem mẫu
                      </p>
                      <span className="rounded-full bg-[#FFF8EB]/85 px-2 py-0.5 text-[9px] font-bold text-[#8A6522]">
                        {matchedHeroTemplate.isVip ? 'VIP' : 'Miễn phí'}
                      </span>
                    </div>
                    <p className="mt-1 font-serif text-base font-semibold text-[#1F1814]">
                      {heroTokens.label}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#4E443D]">
                      {heroTokens.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleQuickCreateFromHeroTheme}
                    onMouseEnter={prefetchStudioRoute}
                    className="group block w-full cursor-pointer rounded-2xl border border-[#DFC79A]/85 bg-gradient-to-b from-white/70 to-[#FAF1E0]/75 p-3.5 text-left shadow-2xs backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#C5A059] hover:shadow-md"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-[#8A6522]">
                      <span>Dùng ngay phong cách này</span>
                      <ArrowUpRight className="h-4 w-4 text-[#C5A059] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                    <p className="mt-1 text-[11px] text-[#4E443D]">
                      Mở sẵn mẫu <strong className="font-medium text-[#1F1814]">{matchedHeroTemplate.name}</strong> để đổi ảnh &amp; ngày cưới.
                    </p>
                  </button>

                  <Link
                    to={`/cuoi/${matchedHeroTemplate.slug}`}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/65 bg-white/55 px-4 py-2 text-[11px] font-semibold text-[#1F1814] backdrop-blur-md transition hover:border-[#C5A059] hover:bg-white/85 hover:text-[#8A6522]"
                  >
                    <Eye className="h-3.5 w-3.5 text-[#C5A059]" />
                    <span>Xem thiệp đầy đủ &amp; mở 3D</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* EDITORIAL CRAFTSMANSHIP METRICS STRIP — FROSTED GLASS */}
          <div className="mt-7 grid grid-cols-2 divide-y divide-white/45 overflow-hidden rounded-2xl border border-white/60 bg-white/38 shadow-[0_14px_38px_-16px_rgba(36,27,22,0.16)] backdrop-blur-xl sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            {[
              { value: `${FULL_TEMPLATE_CATALOG.length}+`, label: 'Bố cục thiệp không trùng lặp' },
              { value: '16 Kiểu', label: 'Hiệu ứng mở phong bì 3D' },
              { value: '1 Chạm', label: 'Tự đổi Âm lịch & lưu lịch .ics' },
              { value: '3 Phút', label: 'Hoàn thiện & gửi ngay qua Zalo' },
            ].map((stat) => (
              <div key={stat.label} className="px-4 py-3.5 text-center sm:px-5 sm:py-4">
                <p className="font-serif text-xl font-semibold text-[#8A6522] sm:text-2xl">
                  {stat.value}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-[#4A4039]">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BRIDAL CHAMPAGNE FROSTED GLASS RIBBON MARQUEE */}
      <div className="relative z-10 overflow-hidden border-y border-white/50 bg-white/34 py-3.5 text-[#7E5B1E] backdrop-blur-md">
        <div className="animate-marquee items-center gap-8 text-[11px] font-semibold uppercase tracking-[0.24em]">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((text, idx) => (
            <span key={`${text}-${idx}`} className="inline-flex items-center gap-8">
              <span>{text}</span>
              <Heart className="h-3 w-3 fill-[#E8B4BE] text-[#C5A059]" />
            </span>
          ))}
        </div>
      </div>

      {/* 3. TRANSPARENT CRYSTAL-GLASS BRIDAL LOOKBOOK GALLERY */}
      <section id="mau-thiep" className="relative z-10 bg-transparent py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 rounded-[28px] border border-white/55 bg-white/36 p-5 shadow-[0_18px_48px_-18px_rgba(36,27,22,0.14)] backdrop-blur-xl sm:p-7 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8A6522]">
                <span className="h-px w-6 bg-[#C5A059]" />
                <Heart className="h-3 w-3 fill-[#F0C4CE] text-[#C5A059]" />
                <span>01 / Bộ Sưu Tập Độc Bản</span>
              </span>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1E1713] sm:text-5xl">
                {FULL_TEMPLATE_CATALOG.length} Thiết Kế Bìa &amp; Bố Cục Khác Biệt
              </h2>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#3E342E]">
                Mỗi mẫu sở hữu bìa thiệp, cách mở phong bì 3D và bố cục bên trong hoàn toàn riêng biệt: từ
                Truyền thống Việt Nam, Hiện đại tối giản, Sân vườn màu nước đến Gen Z &amp; Thiệp Sinh Nhật.
              </p>
            </div>

            <div className="flex w-full flex-col gap-2.5 lg:w-auto lg:items-end">
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                <div className="relative w-full sm:w-60">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7A6E65]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm tên mẫu, Song Hỷ, màu nước..."
                    className="w-full rounded-full border border-white/70 bg-white/60 py-2 pl-9 pr-8 text-xs text-[#1F1814] placeholder:text-[#7A6E65] backdrop-blur-md focus:border-[#C5A059] focus:bg-white/85 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Xóa từ khóa"
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#7A6E65] hover:text-[#1F1814]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                <div className="inline-flex items-center rounded-full border border-white/65 bg-white/50 p-0.5 shadow-2xs backdrop-blur-md">
                  <button
                    type="button"
                    onClick={() => setTierFilter('all')}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition ${
                      tierFilter === 'all'
                        ? 'bg-gradient-to-r from-[#C5A059] to-[#B0873B] text-white shadow-xs'
                        : 'text-[#4A4039] hover:text-[#1F1814]'
                    }`}
                  >
                    Tất cả
                  </button>
                  <button
                    type="button"
                    onClick={() => setTierFilter('free')}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition ${
                      tierFilter === 'free'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-[#4A4039] hover:text-emerald-700'
                    }`}
                  >
                    Miễn phí ({freeTemplateCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTierFilter('vip')}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition ${
                      tierFilter === 'vip'
                        ? 'bg-[#B68D40] text-white shadow-xs'
                        : 'text-[#8A6522] hover:text-[#1F1814]'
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
                    className={`shrink-0 cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold backdrop-blur-md transition ${
                      selectedCategory === tab.id
                        ? 'bg-gradient-to-r from-[#C5A059] to-[#B0873B] text-white shadow-sm'
                        : 'border border-white/65 bg-white/52 text-[#4A4039] hover:border-[#C5A059] hover:bg-white/80 hover:text-[#8A6522]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between px-1 text-xs font-medium text-[#3E342E]">
            <span className="rounded-full border border-white/55 bg-white/45 px-3 py-1 backdrop-blur-md">
              Đang hiển thị <strong className="text-[#1E1713]">{filteredTemplates.length}</strong> /{' '}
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
                className="cursor-pointer rounded-full border border-white/60 bg-white/55 px-3 py-1 font-semibold text-[#8A6522] backdrop-blur-md hover:bg-white/80"
              >
                Đặt lại bộ lọc
              </button>
            )}
          </div>

          {filteredTemplates.length === 0 ? (
            <div className="mt-8 rounded-3xl border border-dashed border-white/70 bg-white/45 p-10 text-center backdrop-blur-xl">
              <Sparkles className="mx-auto h-8 w-8 text-[#C5A059]" />
              <h3 className="mt-3 font-serif text-xl font-semibold text-[#1E1713]">
                Không tìm thấy mẫu thiệp phù hợp
              </h3>
              <p className="mt-1 text-xs text-[#4E443D]">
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
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 lg:gap-5">
                {displayedTemplates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="cv-auto-card group relative flex flex-col overflow-hidden rounded-[22px] border border-white/65 bg-white/40 p-1.5 shadow-[0_14px_34px_-14px_rgba(32,24,18,0.2)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 hover:border-[#D8BE84] hover:bg-white/60 sm:p-2"
                  >
                    <div className="relative overflow-hidden rounded-2xl border border-white/50">
                      <div className="transition-transform duration-500 group-hover:scale-[1.03]">
                        <TemplateCoverPreview template={tpl} hideBadge />
                      </div>

                      <div className="absolute right-2 top-2 z-10 flex items-center gap-1">
                        {tpl.badge && (
                          <span className="rounded-full border border-white/75 bg-white/88 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#B84A62] shadow-xs backdrop-blur-sm">
                            {tpl.badge}
                          </span>
                        )}
                        {tpl.isVip ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#E5C989] bg-gradient-to-r from-[#B89042] to-[#D4B063] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
                            <Crown className="h-2.5 w-2.5" />
                            VIP
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full border border-emerald-200/90 bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 shadow-sm backdrop-blur-sm">
                            Miễn phí
                          </span>
                        )}
                      </div>

                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/82 via-black/42 to-transparent" />

                      <div className="absolute inset-x-2.5 bottom-2.5 z-10">
                        <h3 className="truncate font-serif text-xs font-semibold text-white drop-shadow-sm sm:text-[13.5px]">
                          {tpl.name}
                        </h3>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {tpl.tags.slice(0, 2).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-white/25 bg-black/50 px-2 py-0.5 text-[9px] font-medium text-white/95"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:mt-2">
                      <Link
                        to={`/cuoi/${tpl.slug}`}
                        className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-xl border border-white/70 bg-white/65 px-1.5 py-2 text-[10px] font-semibold text-[#1F1814] transition hover:border-[#C5A059] hover:bg-white sm:text-[11px]"
                      >
                        <Eye className="h-3 w-3 shrink-0 text-[#B68D40]" />
                        <span>Xem thử</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleUseTemplate(tpl)}
                        onMouseEnter={prefetchStudioRoute}
                        className="inline-flex cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#C5A059] to-[#B0873B] px-1.5 py-2 text-[10px] font-semibold text-white shadow-2xs transition hover:brightness-105 sm:text-[11px]"
                      >
                        <Wand2 className="h-3 w-3 shrink-0 text-white" />
                        <span>Dùng mẫu</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {remainingTemplatesCount > 0 && (
                <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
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
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/70 bg-white/58 px-5 py-3 text-xs font-semibold text-[#8A6522] backdrop-blur-md transition hover:bg-white/85"
                  >
                    <span>Hiển thị tất cả {FULL_TEMPLATE_CATALOG.length} mẫu</span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* 4. BRIDAL ATELIER CAPABILITIES SHOWCASE — TRANSPARENT FROSTED GLASS SUITE */}
      <section
        id="tinh-nang"
        className="relative z-10 overflow-hidden border-t border-white/45 bg-transparent py-16 sm:py-24"
      >
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl rounded-3xl border border-white/55 bg-white/34 px-6 py-6 text-center shadow-sm backdrop-blur-lg">
            <div className="mb-2 flex items-center justify-center gap-2.5 text-[#C5A059]">
              <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#C5A059]" />
              <Heart className="h-3.5 w-3.5 fill-[#F0C4CE] text-[#C5A059]" />
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#C5A059]" />
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8A6522]">
              02 / Nghệ Thuật Thiệp Cưới Hiện Đại
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1E1713] sm:text-5xl">
              Tinh Xảo Từ Phong Bì Đến Từng Tiện Ích
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#3E342E]">
              Mỗi chi tiết đều được trau chuốt cho cả cô dâu chú rể lúc thiết kế lẫn trải nghiệm mở thiệp
              mượt mà của khách mời trên iPhone &amp; Android.
            </p>
          </div>

          <div className="mt-11 grid grid-cols-1 gap-5 md:grid-cols-12">
            {/* Suite I: 67 Unique Layouts + Full-Bleed Cover Photo Canvas + Direct Studio */}
            <div className="relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-white/60 bg-white/38 p-6 shadow-[0_20px_50px_-20px_rgba(36,27,22,0.16)] backdrop-blur-xl sm:p-8 md:col-span-7">
              <div className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l border-t border-[#D8BE84]/80" />
              <div className="pointer-events-none absolute right-3 top-3 h-4 w-4 border-r border-t border-[#D8BE84]/80" />
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/58 px-3.5 py-1 text-[11px] font-semibold text-[#8A6522] backdrop-blur-sm">
                    <Layers className="h-3.5 w-3.5 text-[#C5A059]" /> Studio Chỉnh Sửa Trực Tiếp
                  </span>
                  <span className="font-serif text-2xl italic text-[#B68D40]/70">I.</span>
                </div>
                <h3 className="mt-5 font-serif text-2xl font-semibold text-[#1E1713] sm:text-[1.7rem]">
                  {FULL_TEMPLATE_CATALOG.length} Bố Cục Riêng Biệt &amp; Ảnh Bìa Làm Nền Toàn Thiệp
                </h3>
                <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#3E342E]">
                  Chạm trực tiếp vào bất kỳ dòng chữ, ảnh cưới hay sticker nào trên thiệp để chỉnh sửa ngay
                  trên điện thoại. Chọn 4 chế độ nền nghệ thuật — đưa ảnh cưới của bạn làm nền xuyên suốt
                  tấm thiệp với lớp kính mờ sang trọng.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {[
                  'Ảnh bìa làm nền toàn thiệp',
                  'Chạm ảnh là đổi ảnh ngay',
                  'Chọn nhiều ảnh album 1 lúc',
                  'Cá nhân hóa tên từng khách',
                  'Sửa ngày trực tiếp trên lịch',
                ].map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-white/65 bg-white/55 px-3 py-1 text-xs font-medium text-[#2C2420] backdrop-blur-sm"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            {/* Suite II: 16 Distinct 3D Envelope Opening Animations */}
            <div className="relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-[#E5CFA2]/75 bg-gradient-to-br from-white/46 via-[#FFFBF2]/38 to-[#FFF4F6]/44 p-6 shadow-[0_20px_50px_-20px_rgba(36,27,22,0.16)] backdrop-blur-xl sm:p-8 md:col-span-5">
              <div className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-white/55" />
              <div className="relative z-10">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/62 px-3.5 py-1 text-[11px] font-semibold text-[#8A6522] backdrop-blur-sm">
                    <MailOpen className="h-3.5 w-3.5 text-[#C5A059]" /> Phong Bì 3D Độc Bản
                  </span>
                  <span className="font-serif text-2xl italic text-[#B68D40]/70">II.</span>
                </div>
                <h3 className="mt-5 font-serif text-2xl font-semibold text-[#1E1713]">
                  16 Kiểu Mở Phong Bì Không Trùng Lặp
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#3E342E]">
                  Ấn tượng ngay từ giây đầu tiên khách mời mở link: dấu sáp dập nổi, ánh sáng lụa vàng và
                  nhạc nền tự động cất lên mượt mà trên cả iOS Safari.
                </p>
              </div>
              <div className="relative z-10 mt-5 flex flex-wrap gap-1.5">
                {ENVELOPE_3D_HIGHLIGHTS.map((styleName) => (
                  <span
                    key={styleName}
                    className="rounded-full border border-white/70 bg-white/60 px-2.5 py-1 text-[11px] font-medium text-[#6B4E1C] backdrop-blur-sm"
                  >
                    {styleName}
                  </span>
                ))}
              </div>
            </div>

            {/* Suite III: Smart Vietnamese Wedding Tools (Lunar, Maps Short Link, .ics Calendar, iOS Music) */}
            <div className="rounded-[28px] border border-white/60 bg-gradient-to-br from-white/42 via-[#FFFCFD]/36 to-[#FFF6F8]/42 p-6 shadow-[0_20px_50px_-20px_rgba(36,27,22,0.16)] backdrop-blur-xl sm:p-8 md:col-span-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/60 px-3.5 py-1 text-[11px] font-semibold text-[#B84A62] backdrop-blur-sm">
                  <Sparkles className="h-3.5 w-3.5 text-[#C5A059]" /> Tiện Ích Thông Minh
                </span>
                <span className="font-serif text-2xl italic text-[#B68D40]/70">III.</span>
              </div>
              <h3 className="mt-4 font-serif text-2xl font-semibold text-[#1E1713]">
                Chuẩn Phong Tục Việt &amp; Trải Nghiệm Mobile Hoàn Hảo
              </h3>
              <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/65 bg-white/50 p-3.5 backdrop-blur-sm">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1E1713]">
                    <Moon className="h-4 w-4 text-[#C5A059]" />
                    <span>Tự động đổi ngày Âm lịch</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#4A4039]">
                    Chọn ngày Dương lịch là tự tính chuẩn ngày tháng năm Can Chi Âm lịch (vẫn sửa tay được).
                  </p>
                </div>
                <div className="rounded-2xl border border-white/65 bg-white/50 p-3.5 backdrop-blur-sm">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1E1713]">
                    <MapPin className="h-4 w-4 text-[#B84A62]" />
                    <span>Dán link Google Maps rút gọn</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#4A4039]">
                    Dán thẳng link <code className="text-[10px]">maps.app.goo.gl/...</code> từ app điện thoại, không cần nhập tọa độ.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/65 bg-white/50 p-3.5 backdrop-blur-sm">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1E1713]">
                    <CalendarPlus className="h-4 w-4 text-[#9A7432]" />
                    <span>Nút Lưu vào lịch (.ics &amp; Google)</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#4A4039]">
                    Khách mời lưu ngày cưới kèm nhắc lịch vào iPhone Calendar hoặc Google Calendar chỉ 1 chạm.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/65 bg-white/50 p-3.5 backdrop-blur-sm">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1E1713]">
                    <Music className="h-4 w-4 text-[#C5A059]" />
                    <span>Nhạc nền vượt chặn iOS Safari</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#4A4039]">
                    Tự bật nhạc hôn lễ đúng khoảnh khắc mở phong bì, kèm nút tắt/mở gọn gàng ở góc màn hình.
                  </p>
                </div>
              </div>
            </div>

            {/* Suite IV: RSVP, Excel, VietQR & Facebook Wedding Post Studio */}
            <div className="flex flex-col justify-between rounded-[28px] border border-white/60 bg-white/38 p-6 shadow-[0_20px_50px_-20px_rgba(36,27,22,0.16)] backdrop-blur-xl sm:p-8 md:col-span-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/60 px-3.5 py-1 text-[11px] font-semibold text-[#8A6522] backdrop-blur-sm">
                    <Gift className="h-3.5 w-3.5 text-[#C5A059]" /> Quản Lý Khách Mời &amp; Mừng Cưới
                  </span>
                  <span className="font-serif text-2xl italic text-[#B68D40]/70">IV.</span>
                </div>
                <h3 className="mt-4 font-serif text-2xl font-semibold text-[#1E1713]">
                  RSVP Xuất Excel, VietQR Kép &amp; Thư Mời Facebook
                </h3>
                <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/65 bg-white/50 p-3.5 backdrop-blur-sm">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#1E1713]">
                      <Users className="h-4 w-4 text-[#B84A62]" />
                      <span>RSVP &amp; Sổ lưu bút tức thì</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#4A4039]">
                      Gửi lời chúc hiện ngay không cần tải lại trang, lọc khách Nhà Trai / Nhà Gái chính xác.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/65 bg-white/50 p-3.5 backdrop-blur-sm">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#1E1713]">
                      <QrCode className="h-4 w-4 text-[#C5A059]" />
                      <span>VietQR kép &amp; tải ảnh QR riêng</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#4A4039]">
                      Tách riêng tài khoản Chú rể và Cô dâu, hỗ trợ tạo VietQR tự động hoặc tải ảnh QR từ máy.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8D5B3]/80 bg-gradient-to-r from-white/62 to-[#FAF1E0]/65 px-4 py-3.5 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/80 text-[#9A7432] shadow-2xs">
                    <Share2 className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#1E1713]">
                      Tạo đoạn thư mời cưới đăng Facebook cực nhanh
                    </p>
                    <p className="text-[11px] text-[#4E443D]">
                      Đa dạng văn phong trang trọng, ấm áp, Gen Z — chèn sẵn Âm lịch &amp; link thiệp.
                    </p>
                  </div>
                </div>
                <Link
                  to="/thu-moi-facebook"
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-[#8A6522] shadow-2xs ring-1 ring-[#DFC79A] transition hover:bg-white"
                >
                  <span>Soạn ngay</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* 3-STEP BRIDAL JOURNEY RIBBON — FROSTED GLASS */}
          <div className="mt-10 rounded-[28px] border border-white/60 bg-white/38 p-6 shadow-[0_18px_45px_-20px_rgba(36,27,22,0.16)] backdrop-blur-xl sm:p-8">
            <div className="flex flex-col items-start justify-between gap-2 border-b border-white/50 pb-5 sm:flex-row sm:items-end">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8A6522]">
                  Quy Trình Đơn Giản
                </p>
                <h3 className="mt-1 font-serif text-2xl font-semibold text-[#1E1713]">
                  Chỉ 3 Bước Gửi Trọn Thiệp Hồng
                </h3>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A4039]">
                <FileSpreadsheet className="h-3.5 w-3.5 text-[#C5A059]" />
                <span>Không cần biết thiết kế — làm trực tiếp trên điện thoại</span>
              </span>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
              {[
                {
                  step: '01',
                  title: 'Chọn Mẫu & Đổi Ảnh Cưới',
                  desc: `Lựa chọn 1 trong ${FULL_TEMPLATE_CATALOG.length} bố cục độc bản, tải ảnh bìa làm nền toàn thiệp và album nhiều ảnh cùng lúc.`,
                },
                {
                  step: '02',
                  title: 'Điền Thông Tin Siêu Nhanh',
                  desc: 'Chọn ngày cưới để tự đổi ngày Âm lịch, dán link Google Maps rút gọn, chọn nhạc nền & bật VietQR hai họ.',
                },
                {
                  step: '03',
                  title: 'Xuất Bản & Gửi Link Zalo',
                  desc: 'Tạo link cá nhân hóa tên từng khách mời, theo dõi xác nhận RSVP & lời chúc phúc và xuất file Excel 1 chạm.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="relative rounded-2xl border border-white/65 bg-white/50 p-5 backdrop-blur-sm"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#DFC79A] bg-white/85 font-serif text-xs font-bold text-[#8A6522]">
                    {item.step}
                  </span>
                  <h4 className="mt-3 font-serif text-lg font-semibold text-[#1E1713]">
                    {item.title}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4A4039]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. PRICING SECTION — TWO TRANSPARENT CRYSTAL BRIDAL SUITES */}
      <section id="bang-gia" className="relative z-10 border-t border-white/45 bg-transparent py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl rounded-3xl border border-white/55 bg-white/34 px-6 py-6 text-center shadow-sm backdrop-blur-lg">
            <div className="mb-2 flex items-center justify-center gap-2.5 text-[#C5A059]">
              <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#C5A059]" />
              <Heart className="h-3.5 w-3.5 fill-[#F0C4CE] text-[#C5A059]" />
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#C5A059]" />
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8A6522]">
              03 / Chi Phí Minh Bạch
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1E1713] sm:text-5xl">
              Thanh Toán Một Lần — Dùng Trọn Đời
            </h2>
            <p className="mx-auto mt-2.5 max-w-xl text-sm text-[#3E342E]">
              Tạo thử và chỉnh sửa thoải mái hoàn toàn miễn phí. Chỉ nâng cấp VIP khi bạn muốn mở khóa toàn bộ
              đặc quyền cưới sang trọng.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
            {/* Free Plan — Translucent Crystal Pearl */}
            <div className="relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-white/65 bg-white/40 p-6 shadow-[0_20px_50px_-20px_rgba(36,27,22,0.18)] backdrop-blur-xl sm:p-8">
              <div className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-white/50" />
              <div className="relative z-10">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-2xl font-semibold text-[#1E1713]">
                    Gói Cơ Bản
                  </h3>
                  <span className="rounded-full border border-white/70 bg-white/60 px-3 py-1 text-xs font-semibold text-[#4E443D]">
                    Trải nghiệm
                  </span>
                </div>
                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="font-serif text-4xl font-semibold text-[#1E1713]">
                    Miễn phí
                  </span>
                  <span className="text-xs text-[#4E443D]">/ 0đ trọn đời</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#4E443D]">
                  Đầy đủ tính năng cốt lõi để tạo và gửi thiệp cưới đẹp mắt cho bạn bè, người thân.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-[#2C2420]">
                  {[
                    `Sử dụng miễn phí ${freeTemplateCount} mẫu thiệp cưới & sinh nhật tinh tế`,
                    'Tự động đổi ngày Âm lịch, dán link Google Maps rút gọn & nút Lưu vào lịch (.ics)',
                    'Kho nhạc hôn lễ có sẵn vượt chặn iOS Safari & tối đa 6 ảnh album cưới',
                    'Hộp mừng cưới VietQR hai họ & xác nhận RSVP cơ bản (50 lượt)',
                    'Hiển thị chữ ký "Bản Miễn Phí — Thiệp 2T"',
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#B68D40]" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative z-10 mt-8 space-y-2.5">
                <Link
                  to="/create"
                  onMouseEnter={prefetchStudioRoute}
                  className="inline-flex w-full items-center justify-center rounded-full border border-[#D8BE84] bg-white/70 py-3.5 text-sm font-semibold text-[#8A6522] backdrop-blur-md transition hover:bg-white"
                >
                  Bắt đầu miễn phí
                </Link>
                <Link
                  to="/cuoi/hoang-nam-minh-anh?tier=free"
                  className="inline-flex w-full items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-[#4A4039] underline-offset-4 hover:text-[#1E1713] hover:underline"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Xem thử giao diện Thiệp Free</span>
                </Link>
              </div>
            </div>

            {/* VIP Plan — Luminous Frosted Champagne Glass Couture Card */}
            <div className="relative flex flex-col justify-between overflow-hidden rounded-[28px] border-2 border-[#D4AF5F]/85 bg-gradient-to-b from-white/54 via-[#FFFDF7]/46 to-[#FAF0DC]/54 p-6 text-[#1E1713] shadow-[0_24px_60px_-18px_rgba(197,160,89,0.34)] backdrop-blur-xl sm:p-8">
              <div className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-[#E5CFA0]/65" />
              <img
                src="/images/stickers/vn-peony-blush.webp"
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="pointer-events-none absolute -bottom-10 -right-10 w-44 select-none opacity-[0.16]"
              />

              <div className="relative z-10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif text-2xl font-semibold text-[#1E1713]">
                    Gói VIP Độc Bản
                  </h3>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gradient-to-r from-[#C5A059] to-[#B0873B] px-3 py-1 text-[11px] font-semibold text-white shadow-sm">
                    <Crown className="h-3.5 w-3.5" /> Khuyên dùng
                  </span>
                </div>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="bridal-foil-text font-serif text-4xl font-semibold">
                    99.000đ
                  </span>
                  <span className="text-xs text-[#6E635B] line-through">350.000đ</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#4A4039]">
                  Mở khóa toàn bộ tinh hoa thiệp cưới độc bản, cá nhân hóa từng vị khách mời &amp; quyền lợi
                  không giới hạn.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-[#2C2420]">
                  {[
                    `Mở khóa trọn bộ ${FULL_TEMPLATE_CATALOG.length} bố cục thiệp VIP & đủ 16 kiểu mở phong bì 3D`,
                    'Cá nhân hóa tên từng khách mời trên phong bì & tạo link gửi Zalo hàng loạt',
                    'Nhúng Video Pre-Wedding HD, Bảng màu Dress Code & 5 hiệu ứng hoa/sao rơi độc quyền',
                    'Khóa thiệp riêng tư bằng Mã PIN + Xóa logo Thiệp 2T + Tải nhạc MP3 riêng từ máy',
                    'Không giới hạn ảnh HD, xác nhận RSVP, sổ lời chúc & xuất file Excel (.xlsx) 1 chạm',
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#9A7432]" />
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
                  className="inline-flex w-full items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-[#8A6522] underline-offset-4 hover:underline"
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

      {/* SEO FAQ SECTION — TRANSPARENT FROSTED GLASS */}
      <section
        id="cau-hoi-thuong-gap"
        className="relative z-10 border-t border-white/45 bg-transparent py-16 sm:py-24"
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl rounded-3xl border border-white/55 bg-white/34 px-6 py-6 text-center shadow-sm backdrop-blur-lg">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/60 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6522]">
              Giải đáp nhanh
            </span>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-[#1E1713] sm:text-4xl">
              Câu Hỏi Thường Gặp Về Thiệp Cưới Online
            </h2>
            <p className="mx-auto mt-2.5 max-w-2xl text-sm text-[#3E342E]">
              Mọi thông tin cô dâu chú rể cần biết trước khi tự tay tạo thiệp cưới điện tử &amp; thiệp sinh nhật tại Thiệp 2T.
            </p>
          </div>

          <div className="mt-10 space-y-3">
            {[
              {
                q: 'Tạo thiệp cưới online tại Thiệp 2T có miễn phí không?',
                a: `Có. Bạn có thể thiết kế và xuất bản thiệp cưới online hoặc thiệp sinh nhật hoàn toàn miễn phí với Gói Cơ Bản (${freeTemplateCount} mẫu miễn phí, tự đổi ngày Âm lịch, dán link Google Maps rút gọn, lưu lịch .ics, nhạc nền, RSVP và hộp mừng cưới VietQR). Nếu muốn mở khóa toàn bộ ${FULL_TEMPLATE_CATALOG.length} bố cục độc bản, cá nhân hóa tên từng khách mời, xóa logo và xuất Excel không giới hạn, bạn có thể nâng cấp Gói VIP trọn đời chỉ 99.000đ.`,
              },
              {
                q: 'Thiệp cưới điện tử có gắn mã QR mừng cưới (VietQR) và dán link Google Maps rút gọn không?',
                a: 'Có. Thiệp 2T tích hợp hộp mừng cưới VietQR tách riêng Nhà Trai và Nhà Gái (hỗ trợ tạo QR ngân hàng tự động hoặc tải trực tiếp ảnh QR từ máy lên). Về bản đồ, bạn chỉ cần sao chép và dán thẳng link chia sẻ rút gọn từ ứng dụng Google Maps (maps.app.goo.gl/...) mà không cần nhập tọa độ phức tạp.',
              },
              {
                q: 'Khách mời mở thiệp trên iPhone có nghe được nhạc nền và lưu ngày cưới vào lịch không?',
                a: 'Hoàn toàn được. Nhạc nền hôn lễ được kích hoạt ngay khi khách chạm mở phong bì để vượt chặn Autoplay trên iOS Safari, kèm nút tắt/mở nhạc nhỏ gọn ở góc màn hình. Ngay dưới phần thời gian tiệc còn có sẵn nút Lưu vào lịch cho phép thêm thẳng vào Google Calendar hoặc tải file .ics tương thích cả iPhone và Android.',
              },
              {
                q: 'Làm sao gửi link thiệp cưới cá nhân hóa theo tên từng khách mời qua Zalo?',
                a: 'Trong mục Đặc Quyền VIP tại Studio thiết kế, bạn chỉ cần dán danh sách tên khách mời (mỗi dòng 1 khách). Hệ thống tự động tạo link riêng kèm lời mời sẵn để gửi Zalo, hiển thị trang trọng dòng Trân trọng kính mời riêng [Tên khách] ngay trên phong bì và đầu thiệp.',
              },
              {
                q: 'Khách mời xác nhận tham dự (RSVP) và lời chúc phúc có xuất được ra file Excel không?',
                a: 'Có. Mọi lượt xác nhận tham dự (họ tên, số điện thoại, số người đi cùng, khách Nhà Trai/Nhà Gái, ghi chú) và sổ lời chúc phúc đều cập nhật tức thì không cần tải lại trang và xuất ra file Excel (.xlsx) chuẩn chỉ với 1 chạm.',
              },
              {
                q: 'Tôi có thể tự chỉnh sửa từng câu chữ, ảnh bìa làm nền và ngày Âm lịch trên điện thoại không?',
                a: 'Hoàn toàn được. Studio Thiệp 2T tối ưu riêng cho điện thoại: chọn ngày Dương lịch là tự tính chuẩn ngày tháng năm Âm lịch tương ứng, chạm vào bất kỳ ảnh hay dòng chữ nào để sửa ngay, bật chế độ lấy ảnh bìa làm nền xuyên suốt tấm thiệp và tải nhiều ảnh album cùng lúc.',
              },
            ].map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-white/60 bg-white/40 shadow-xs backdrop-blur-xl transition hover:border-[#D8BE84] hover:bg-white/55"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <h3 className="font-serif text-base font-semibold text-[#1E1713] sm:text-lg">
                      {item.q}
                    </h3>
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/70 text-sm font-semibold text-[#8A6522] transition-transform ${
                        isOpen ? 'rotate-45 bg-white/85' : 'bg-white/60'
                      }`}
                    >
                      +
                    </span>
                  </button>
                  {isOpen && (
                    <div className="border-t border-white/50 px-5 pb-4 pt-3 text-sm leading-relaxed text-[#3E342E]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* FINAL ROMANTIC FROSTED GLASS CTA CARD */}
          <div className="relative mt-14 overflow-hidden rounded-[30px] border border-[#DFC79A]/80 bg-gradient-to-b from-white/48 via-[#FFFDF9]/42 to-[#FAF2E3]/48 px-6 py-10 text-center shadow-[0_22px_50px_-20px_rgba(36,27,22,0.22)] backdrop-blur-xl sm:px-12 sm:py-14">
            <div className="pointer-events-none absolute inset-3 rounded-[22px] border border-white/60" />
            <img
              src="/images/stickers/vn-peony-blush.webp"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="pointer-events-none mx-auto mb-3 w-44 select-none opacity-80 sm:w-56"
            />
            <div className="relative z-10">
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8A6522]">
                Khởi Đầu Hành Trình Trăm Năm
              </p>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-[#1E1713] sm:text-4xl">
                Sẵn Sàng Tự Tay Tạo Tấm Thiệp Của Riêng Hai Bạn?
              </h2>
              <p className="mx-auto mt-2.5 max-w-xl text-sm text-[#3E342E]">
                Chỉ mất 3 phút trên điện thoại để sở hữu tấm thiệp cưới online tinh khôi, đầy đủ nhạc hôn lễ,
                lưu lịch `.ics`, Google Maps &amp; VietQR.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/create"
                  onMouseEnter={prefetchStudioRoute}
                  className="btn-bridal-gold inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-xs font-semibold uppercase tracking-wider transition hover:-translate-y-0.5"
                >
                  <Wand2 className="h-4 w-4 text-white" />
                  <span>Tạo thiệp miễn phí ngay</span>
                </Link>
                <Link
                  to="/thu-moi-facebook"
                  className="inline-flex items-center gap-2 rounded-full border border-[#D8BE84] bg-white/70 px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#8A6522] backdrop-blur-md transition hover:bg-white"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Soạn thư mời Facebook</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRANSPARENT FROSTED GLASS ATELIER FOOTER */}
      <footer className="relative z-10 border-t border-white/50 bg-white/40 py-12 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">
            <div>
              <BrandLogo />
              <p className="mt-2 max-w-md text-xs leading-relaxed text-[#4A4039]">
                Atelier thiết kế thiệp cưới điện tử &amp; thiệp sinh nhật online tinh khôi, độc bản tại Việt Nam —{' '}
                {FULL_TEMPLATE_CATALOG.length} bố cục không trùng lặp &amp; 16 kiểu mở phong bì 3D.
              </p>
            </div>
            <nav
              aria-label="Liên kết chân trang"
              className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 text-xs font-medium text-[#3E342E]"
            >
              <a href="#mau-thiep" className="transition hover:text-[#8A6522]">
                Lookbook {FULL_TEMPLATE_CATALOG.length} mẫu
              </a>
              <Link to="/create" className="transition hover:text-[#8A6522]">
                Tạo thiệp miễn phí
              </Link>
              <Link to="/thu-moi-facebook" className="transition hover:text-[#8A6522]">
                Thư mời đăng Facebook
              </Link>
              <Link to="/cuoi/hoang-nam-minh-anh" className="transition hover:text-[#8A6522]">
                Thiệp cưới mẫu
              </Link>
              <a href="#cau-hoi-thuong-gap" className="transition hover:text-[#8A6522]">
                Hỏi đáp
              </a>
              <span className="inline-flex items-center gap-1 font-semibold text-[#B84A62]">
                <MessageCircleHeart className="h-3.5 w-3.5" /> Hỗ trợ Zalo 24/7
              </span>
            </nav>
          </div>
          <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-white/50 pt-6 text-[11px] text-[#5C5149] sm:flex-row">
            <span>© {new Date().getFullYear()} Thiệp 2T (thiep2t.id.vn) — Gửi trọn yêu thương ngày chung đôi.</span>
            <span className="inline-flex items-center gap-1.5 text-[#8A6522]">
              <Heart className="h-3 w-3 fill-[#E8B4BE] text-[#C5A059]" />
              <span>Bridal Glass Stationery Atelier</span>
            </span>
          </div>
        </div>
      </footer>

      <LandingBackToTopButton />
    </div>
  );
};
