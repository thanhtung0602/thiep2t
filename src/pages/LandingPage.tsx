import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  CalendarPlus,
  Check,
  ChevronDown,
  Crown,
  Eye,
  FileSpreadsheet,
  Heart,
  Images,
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
      className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/75 bg-white/70 text-[#8A6522] shadow-[0_8px_24px_rgba(36,27,22,0.18)] backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white/95 active:scale-95 sm:bottom-6 sm:right-6"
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
  { id: 'traditional', label: 'Truyền thống Việt' },
  { id: 'modern', label: 'Hiện đại Tối giản' },
  { id: 'floral', label: 'Sân vườn & Hoa lá' },
  { id: 'luxury-dark', label: 'Dạ tiệc Sang trọng' },
  { id: 'destination', label: 'Biển & Du lịch' },
  { id: 'genz-anime', label: 'Chibi • Anime • Gen Z' },
  { id: 'birthday', label: 'Thiệp Sinh Nhật 🎂' },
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
  const [visibleTemplateCount, setVisibleTemplateCount] = useState(12);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  usePageSeo({
    title: `Thiệp 2T — Tạo Thiệp Cưới Online & Thiệp Sinh Nhật Điện Tử Đẹp, Miễn Phí (${FULL_TEMPLATE_CATALOG.length} Mẫu)`,
    description:
      `Tạo thiệp cưới online và thiệp sinh nhật điện tử đẹp miễn phí tại Thiệp 2T (thiep2t.id.vn) chỉ trong 3 phút. ${FULL_TEMPLATE_CATALOG.length} bố cục độc bản, 16 kiểu mở phong bì 3D, 16 kiểu Album ảnh 3D, tự đổi ngày Âm lịch, lưu lịch .ics, nhạc nền iOS, Google Maps, RSVP xuất Excel & lì xì VietQR.`,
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

  const featureCards = [
    {
      icon: Layers,
      accent: 'text-[#A67C2E]',
      title: `${FULL_TEMPLATE_CATALOG.length} Bố Cục Thiệp Độc Bản`,
      desc: 'Từ Truyền thống Đỏ Son, Tối giản Châu Âu, Sân vườn đến Gen Z, Chibi & Sinh nhật — chạm trực tiếp để sửa trên điện thoại.',
    },
    {
      icon: MailOpen,
      accent: 'text-[#B84A62]',
      title: '16 Kiểu Mở Phong Bì 3D',
      desc: 'Kéo xé tem, vén rèm nhung, mở cánh bướm, hộp quà bung, cuốn thư lụa… cảm giác bóc thiệp thật đầy bất ngờ ngay giây đầu.',
    },
    {
      icon: Images,
      accent: 'text-[#8A6522]',
      title: '16 Kiểu Album Ảnh Cưới 3D',
      desc: 'Dây đèn kẹp gỗ, đĩa than Vinyl xoay nhạc, xấp ảnh lật tung, tạp chí mở đôi, vòng quay ký ức… chuyển ảnh mượt tự động.',
    },
    {
      icon: Moon,
      accent: 'text-[#9A7432]',
      title: 'Tự Đổi Âm Lịch & Lưu Lịch .ics',
      desc: 'Chọn ngày Dương lịch tự tính chuẩn Can Chi Âm lịch, kèm nút 1 chạm lưu thẳng ngày cưới vào iPhone Calendar & Google Calendar.',
    },
    {
      icon: MapPin,
      accent: 'text-[#B84A62]',
      title: 'Google Maps 1 Chạm & Nhạc iOS',
      desc: 'Dán trực tiếp link rút gọn maps.app.goo.gl từ điện thoại và phát nhạc nền hôn lễ có lời mượt mà, vượt chặn iOS Safari.',
    },
    {
      icon: QrCode,
      accent: 'text-[#8A6522]',
      title: 'RSVP Xuất Excel & Lì Xì VietQR',
      desc: 'Thu thập xác nhận tham dự, sổ lời chúc phúc tức thì xuất Excel (.xlsx), lì xì VietQR 3D hai họ và link cá nhân hóa gửi Zalo.',
    },
  ];

  const faqItems = [
    {
      q: 'Tạo thiệp cưới online tại Thiệp 2T có miễn phí không?',
      a: `Có. Bạn có thể thiết kế và xuất bản thiệp cưới online hoặc thiệp sinh nhật hoàn toàn miễn phí với Gói Cơ Bản (${freeTemplateCount} mẫu miễn phí, tự đổi ngày Âm lịch, dán link Google Maps rút gọn, lưu lịch .ics, nhạc nền, RSVP và lì xì mừng cưới VietQR). Nếu muốn mở khóa toàn bộ ${FULL_TEMPLATE_CATALOG.length} mẫu độc bản, cá nhân hóa tên từng khách mời, xóa logo và xuất Excel không giới hạn, bạn có thể nâng cấp Gói VIP trọn đời chỉ 99.000đ.`,
    },
    {
      q: 'Thiệp cưới điện tử có gắn mã QR mừng cưới (VietQR) và bản đồ Google Maps không?',
      a: 'Có. Thiệp 2T tích hợp lì xì mừng cưới 3D VietQR tách riêng Nhà Trai và Nhà Gái (hỗ trợ tạo mã QR ngân hàng tự động hoặc tải trực tiếp ảnh QR từ máy lên). Về bản đồ, bạn chỉ cần sao chép và dán thẳng link chia sẻ rút gọn từ ứng dụng Google Maps (maps.app.goo.gl/...) mà không cần nhập tọa độ.',
    },
    {
      q: 'Khách mời mở thiệp trên iPhone có nghe được nhạc nền và lưu ngày cưới vào lịch không?',
      a: 'Hoàn toàn được. Nhạc nền hôn lễ có lời được kích hoạt ngay khoảnh khắc khách chạm mở phong bì để vượt chặn Autoplay trên iOS Safari, kèm nút tắt/mở nhạc gọn gàng ở góc màn hình. Ngay dưới thời gian tiệc có sẵn nút Lưu vào lịch tương thích cả Google Calendar lẫn Apple Calendar (.ics).',
    },
    {
      q: 'Làm sao gửi link thiệp cưới cá nhân hóa theo tên từng khách mời qua Zalo & Messenger?',
      a: 'Trong mục Đặc Quyền VIP tại Studio, bạn chỉ cần dán danh sách tên khách mời (mỗi dòng 1 khách). Hệ thống tự động tạo link riêng kèm lời mời sẵn và hiển thị trang trọng "Trân trọng kính mời [Tên khách]" ngay trên khung xem trước Zalo/Messenger, phong bì 3D và đầu thiệp.',
    },
    {
      q: 'Khách mời xác nhận tham dự (RSVP) và lời chúc phúc có xuất được ra file Excel không?',
      a: 'Có. Mọi lượt xác nhận tham dự (họ tên, số điện thoại, số người đi cùng, khách Nhà Trai/Nhà Gái, ghi chú) và sổ lời chúc phúc đều cập nhật theo thời gian thực không cần tải lại trang và xuất ra file Excel (.xlsx) chuẩn chỉ với 1 chạm.',
    },
    {
      q: 'Tôi có thể tự chỉnh sửa ảnh, chữ, kiểu Album 3D và ngày Âm lịch trên điện thoại không?',
      a: 'Hoàn toàn được. Studio Thiệp 2T tối ưu trực tiếp cho điện thoại: chạm vào bất kỳ ảnh hay dòng chữ nào để sửa ngay, chọn 1 trong 16 kiểu mở phong bì 3D & 16 kiểu Album ảnh 3D, tự động tính ngày Âm lịch và tải nhiều ảnh cưới cùng lúc.',
    },
  ];

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#F6EFE6] text-[#1F1814]">
      {/* FULL-PAGE CONTINUOUS SOFT-BLURRED WEDDING VENUE BACKGROUND (NO PEOPLE) */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <img
          src="/images/landing-wedding-venue-bg.webp"
          alt=""
          fetchPriority="high"
          decoding="async"
          className="h-full w-full scale-105 object-cover object-center blur-[3px]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FFFDF9]/58 via-[#FFFBF5]/46 to-[#FAF4EA]/60" />
      </div>

      {/* 1. CLEAN STREAMLINED GLASS NAVIGATION HEADER */}
      <header className="sticky top-0 z-40 border-b border-white/55 bg-white/48 shadow-[0_8px_28px_-14px_rgba(36,27,22,0.12)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-8">
          <BrandLogo />

          <nav
            aria-label="Điều hướng chính"
            className="hidden items-center gap-1 rounded-full border border-white/65 bg-white/48 p-1 text-xs font-medium text-[#4A4039] backdrop-blur-md md:flex"
          >
            <a
              href="#mau-thiep"
              className="rounded-full px-3.5 py-1.5 transition hover:bg-white/80 hover:text-[#1F1814]"
            >
              {FULL_TEMPLATE_CATALOG.length} Mẫu thiệp
            </a>
            <a
              href="#tinh-nang"
              className="rounded-full px-3.5 py-1.5 transition hover:bg-white/80 hover:text-[#1F1814]"
            >
              Tính năng
            </a>
            <a
              href="#bang-gia"
              className="rounded-full px-3.5 py-1.5 transition hover:bg-white/80 hover:text-[#1F1814]"
            >
              Bảng giá
            </a>
            <Link
              to="/thu-moi-facebook"
              className="rounded-full px-3.5 py-1.5 transition hover:bg-white/80 hover:text-[#8F6824]"
            >
              Thư mời FB
            </Link>
            <Link
              to="/cuoi/hoang-nam-minh-anh?mau=1"
              className="rounded-full px-3.5 py-1.5 font-semibold text-[#8F6824] transition hover:bg-white/80"
            >
              Thiệp mẫu
            </Link>
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            {isAuthenticated && user ? (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/60 px-3 py-1.5 text-xs font-semibold text-[#1F1814] backdrop-blur-md transition hover:border-[#C5A059] hover:bg-white"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FBF4E4] text-[10px] font-bold text-[#9A7432] ring-1 ring-[#D8BE84]">
                    {user.fullName.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[100px] truncate">{user.fullName}</span>
                  {isVip && (
                    <span className="rounded-full bg-[#C5A059] px-1.5 py-0.5 text-[9px] font-bold text-white">
                      VIP
                    </span>
                  )}
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="cursor-pointer rounded-full px-2.5 py-2 text-xs font-medium text-[#5C524B] transition hover:text-rose-700"
                >
                  Thoát
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthModalMode('login');
                  setAuthModalOpen(true);
                }}
                className="cursor-pointer rounded-full border border-white/70 bg-white/55 px-3.5 py-2 text-xs font-semibold text-[#1F1814] backdrop-blur-md transition hover:border-[#C5A059] hover:bg-white"
              >
                Đăng nhập
              </button>
            )}

            <Link
              to="/create"
              onMouseEnter={prefetchStudioRoute}
              className="btn-bridal-gold inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition"
            >
              <span>Tạo thiệp miễn phí</span>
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
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/70 bg-white/60 text-[#1F1814] backdrop-blur-md"
              aria-label="Mở menu điều hướng"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-white/55 bg-white/90 px-4 py-4 backdrop-blur-xl md:hidden">
            <div className="flex flex-col gap-1.5 text-sm font-medium">
              <a
                href="#mau-thiep"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-[#2C2420] hover:bg-[#FDFBF8]"
              >
                Kho {FULL_TEMPLATE_CATALOG.length} mẫu thiệp
              </a>
              <a
                href="#tinh-nang"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-[#2C2420] hover:bg-[#FDFBF8]"
              >
                Tính năng nổi bật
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
                className="rounded-xl px-3 py-2 text-[#2C2420] hover:bg-[#FDFBF8]"
              >
                Soạn thư mời đăng Facebook
              </Link>
              <Link
                to="/cuoi/hoang-nam-minh-anh?mau=1"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 font-semibold text-[#9A7432] hover:bg-[#FDFBF8]"
              >
                Xem thiệp mẫu trực tiếp
              </Link>
              {isAuthenticated && user ? (
                <div className="grid grid-cols-2 gap-2 pt-2">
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
                <div className="grid grid-cols-2 gap-2 pt-2">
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
            </div>
          </div>
        )}
      </header>

      <main className="relative z-10">
        {/* 2. FOCUSED AIRY HERO & LIVE 3D SHOWCASE */}
        <section className="pb-10 pt-8 sm:pb-14 sm:pt-12 lg:pb-16 lg:pt-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="mx-auto max-w-2xl text-center"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/62 px-3.5 py-1 text-[11px] font-semibold tracking-wide text-[#8A6522] shadow-2xs backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-[#C5A059]" />
                <span>Thiệp 2T • {FULL_TEMPLATE_CATALOG.length} Mẫu Thiệp Độc Bản</span>
              </span>

              <h1 className="mt-4 font-serif text-[2rem] font-semibold leading-[1.15] tracking-tight text-[#1E1713] sm:text-5xl lg:text-[3.5rem]">
                Tạo Thiệp Cưới Online{' '}
                <span className="bridal-foil-text font-normal italic">Tinh Tế</span> Trong 3 Phút
              </h1>

              <p className="mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-[#463B34] sm:text-[15px]">
                Phong bì 3D, Album ảnh chuyển động mượt, tự đổi Âm lịch, nhạc nền iOS, Google Maps &amp; lì xì
                VietQR — thiết kế trực tiếp trên điện thoại và gửi ngay qua Zalo, Messenger.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/create"
                  onMouseEnter={prefetchStudioRoute}
                  onFocus={prefetchStudioRoute}
                  className="btn-bridal-gold inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-xs font-semibold uppercase tracking-wider shadow-md transition hover:-translate-y-0.5 sm:text-[13px]"
                >
                  <Wand2 className="h-4 w-4 text-white" />
                  <span>Tạo thiệp miễn phí</span>
                </Link>
                <a
                  href="#mau-thiep"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/85 bg-white/68 px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#2C2420] shadow-xs backdrop-blur-md transition hover:border-[#C5A059] hover:bg-white sm:text-[13px]"
                >
                  <span>Khám phá {FULL_TEMPLATE_CATALOG.length} mẫu</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#C5A059]" />
                </a>
              </div>
            </motion.div>

            {/* Compact 4-Metric Trust Strip */}
            <div className="mx-auto mt-8 grid max-w-4xl grid-cols-2 divide-y divide-white/65 overflow-hidden rounded-2xl border border-white/80 bg-white/58 shadow-[0_14px_34px_-18px_rgba(36,27,22,0.14)] backdrop-blur-xl sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              {[
                { value: `${FULL_TEMPLATE_CATALOG.length} Mẫu`, label: 'Bố cục độc bản 0 trùng lặp' },
                { value: '16 Kiểu', label: 'Mở phong bì 3D tương tác' },
                { value: '16 Kiểu', label: 'Album ảnh cưới 3D sáng tạo' },
                { value: 'Miễn phí', label: 'Tạo xong trong 3 phút' },
              ].map((stat) => (
                <div key={stat.label} className="px-4 py-3 text-center">
                  <p className="font-serif text-lg font-semibold text-[#8A6522] sm:text-xl">
                    {stat.value}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-[#4A4039]">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Streamlined Interactive 3D Envelope Preview Stage */}
            <div className="mx-auto mt-8 max-w-5xl">
              <div className="overflow-hidden rounded-[28px] border border-white/80 bg-white/60 p-4 shadow-[0_24px_60px_-24px_rgba(36,27,22,0.16)] backdrop-blur-2xl sm:p-6 lg:p-7">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="font-serif text-lg font-semibold text-[#1E1713] sm:text-2xl">
                      Chạm Thử {THEME_LIST.length} Phong Cách &amp; Mở Phong Bì 3D
                    </h2>
                    <p className="mt-0.5 text-xs text-[#594D44]">
                      Chọn bảng màu yêu thích và tương tác trực tiếp với phong bì bên dưới
                    </p>
                  </div>
                  <Link
                    to="/cuoi/hoang-nam-minh-anh?mau=1"
                    className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-white/85 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-[#8A6522] transition hover:border-[#C5A059] hover:bg-white"
                  >
                    <Eye className="h-3.5 w-3.5 text-[#C5A059]" />
                    <span>Xem thiệp mẫu Full</span>
                  </Link>
                </div>

                {/* Theme Swatch Pill Strip */}
                <div className="no-scrollbar -mx-1 mt-4 flex flex-nowrap gap-1.5 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
                  {THEME_LIST.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setHeroTheme(t.id);
                        setHeroEnvelopeOpen(false);
                      }}
                      className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        heroTheme === t.id
                          ? 'bg-gradient-to-r from-[#C5A059] to-[#B0873B] text-white shadow-sm'
                          : 'border border-white/80 bg-white/75 text-[#463C35] hover:border-[#C5A059] hover:bg-white hover:text-[#1E1713]'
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

                {/* Clean 2-Column Interactive Stage */}
                <div className="mt-5 grid grid-cols-1 items-center gap-5 border-t border-white/65 pt-5 lg:grid-cols-12 lg:gap-7">
                  <div className="lg:col-span-7">
                    <InteractiveThemeShowcaseCard
                      themeId={heroTheme}
                      isOpen={heroEnvelopeOpen}
                      onOpenChange={setHeroEnvelopeOpen}
                      fullPreviewSlug={matchedHeroTemplate.slug}
                      template={matchedHeroTemplate}
                    />
                  </div>

                  <div className="flex flex-col justify-between space-y-4 text-left lg:col-span-5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            matchedHeroTemplate.isVip
                              ? 'bg-gradient-to-r from-[#C5A059] to-[#A67E34] text-white'
                              : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                          }`}
                        >
                          {matchedHeroTemplate.isVip && <Crown className="h-2.5 w-2.5" />}
                          {matchedHeroTemplate.isVip ? 'Bản VIP' : 'Miễn phí'}
                        </span>
                        <span className="truncate text-[11px] font-medium text-[#6B5F56]">
                          {matchedHeroTemplate.name}
                        </span>
                      </div>

                      <h3 className="mt-2 font-serif text-2xl font-semibold leading-snug text-[#1E1713]">
                        {heroTokens.label}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#4E443D] sm:text-[13px]">
                        {heroTokens.description}
                      </p>
                    </div>

                    <ul className="space-y-2 border-y border-white/70 py-3.5 text-xs text-[#2C2420]">
                      <li className="flex items-center gap-2.5">
                        <MailOpen className="h-3.5 w-3.5 shrink-0 text-[#A67C2E]" />
                        <span>Mở phong bì 3D tương tác &amp; tự động cuộn mượt</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Music className="h-3.5 w-3.5 shrink-0 text-[#B84A62]" />
                        <span>Nhạc nền có lời tự phát mượt trên iPhone &amp; Android</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <CalendarPlus className="h-3.5 w-3.5 shrink-0 text-[#8A6522]" />
                        <span>Tự đổi Âm lịch, Google Maps &amp; lưu lịch .ics 1 chạm</span>
                      </li>
                    </ul>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                      <button
                        type="button"
                        onClick={handleQuickCreateFromHeroTheme}
                        onMouseEnter={prefetchStudioRoute}
                        className="btn-bridal-gold inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-semibold uppercase tracking-wider shadow-md transition hover:-translate-y-0.5"
                      >
                        <Wand2 className="h-3.5 w-3.5 text-white" />
                        <span>Dùng phong cách này</span>
                      </button>

                      <Link
                        to={`/cuoi/${matchedHeroTemplate.slug}?mau=1`}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/85 bg-white/80 px-4 py-2.5 text-xs font-semibold text-[#1E1713] transition hover:border-[#C5A059] hover:bg-white hover:text-[#8A6522]"
                      >
                        <Eye className="h-3.5 w-3.5 text-[#C5A059]" />
                        <span>Xem chi tiết mẫu này</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. LOOKBOOK GALLERY — 67 TEMPLATES */}
        <section id="mau-thiep" className="border-t border-white/45 py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/75 bg-white/60 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8A6522] backdrop-blur-md">
                <Heart className="h-3 w-3 fill-[#F0C4CE] text-[#C5A059]" />
                <span>Bộ Sưu Tập Độc Bản</span>
              </span>
              <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#1E1713] sm:text-4xl">
                Kho {FULL_TEMPLATE_CATALOG.length} Mẫu Thiệp Cưới &amp; Sinh Nhật Online
              </h2>
              <p className="mt-2 text-sm text-[#4A4039]">
                Mỗi mẫu là một bố cục riêng biệt — xem trực tiếp hoặc tùy chỉnh ảnh, nhạc và lời mời chỉ trong vài chạm.
              </p>
            </div>

            {/* Clean 2-Row Glass Filter Dock */}
            <div className="mt-7 rounded-[22px] border border-white/70 bg-white/54 p-3 shadow-[0_14px_36px_-18px_rgba(36,27,22,0.14)] backdrop-blur-xl sm:p-4">
              <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between">
                <div className="relative flex-1 md:max-w-sm">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A6E65]" />
                  <input
                    type="search"
                    aria-label="Tìm kiếm mẫu thiệp cưới"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm mẫu thiệp (Song Hỷ, Hoa sen, Tối giản, Gen Z...)"
                    className="w-full rounded-full border border-white/80 bg-white/78 py-2.5 pl-10 pr-9 text-xs text-[#1F1814] placeholder:text-[#7A6E65] transition focus:border-[#C5A059] focus:bg-white focus:outline-none sm:text-[13px]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Xóa từ khóa tìm kiếm"
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-0.5 text-[#7A6E65] hover:bg-black/5 hover:text-[#1F1814]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 md:justify-end">
                  <div className="inline-flex items-center rounded-full border border-white/80 bg-white/65 p-1 backdrop-blur-md">
                    <button
                      type="button"
                      onClick={() => setTierFilter('all')}
                      className={`cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        tierFilter === 'all'
                          ? 'bg-[#1F1814] text-white shadow-xs'
                          : 'text-[#4A4039] hover:text-[#1F1814]'
                      }`}
                    >
                      Tất cả
                    </button>
                    <button
                      type="button"
                      onClick={() => setTierFilter('free')}
                      className={`cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition ${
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
                      className={`inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        tierFilter === 'vip'
                          ? 'bg-gradient-to-r from-[#C5A059] to-[#A67E34] text-white shadow-xs'
                          : 'text-[#8A6522] hover:text-[#1F1814]'
                      }`}
                    >
                      <Crown className="h-3 w-3" />
                      <span>VIP ({vipTemplateCount})</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-[#4E443D]">
                    <span className="whitespace-nowrap font-medium">
                      <strong className="text-[#1E1713]">{filteredTemplates.length}</strong> /{' '}
                      {FULL_TEMPLATE_CATALOG.length}
                    </span>
                    {isFilteredView && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategory('all');
                          setTierFilter('all');
                          setSearchQuery('');
                        }}
                        className="cursor-pointer whitespace-nowrap rounded-full border border-[#D8BE84] bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-[#8A6522] hover:bg-white"
                      >
                        Đặt lại
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="no-scrollbar mt-2.5 flex items-center gap-1.5 overflow-x-auto border-t border-white/60 pt-2.5 md:flex-wrap md:justify-center md:overflow-visible">
                {CATEGORY_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedCategory(tab.id)}
                    className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      selectedCategory === tab.id
                        ? 'bg-gradient-to-r from-[#C5A059] to-[#B0873B] text-white shadow-sm'
                        : 'border border-white/80 bg-white/65 text-[#3E342E] hover:border-[#C5A059] hover:bg-white hover:text-[#8A6522]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredTemplates.length === 0 ? (
              <div className="mt-7 rounded-3xl border border-dashed border-white/75 bg-white/55 p-10 text-center backdrop-blur-xl">
                <Sparkles className="mx-auto h-7 w-7 text-[#C5A059]" />
                <h3 className="mt-2.5 font-serif text-xl font-semibold text-[#1E1713]">
                  Không tìm thấy mẫu thiệp phù hợp
                </h3>
                <p className="mt-1 text-xs text-[#4E443D]">
                  Thử đổi từ khóa tìm kiếm hoặc chọn lại danh mục bên trên.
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
                <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
                  {displayedTemplates.map((tpl) => (
                    <article
                      key={tpl.id}
                      className="cv-auto-card group relative flex flex-col overflow-hidden rounded-[22px] border border-white/75 bg-white/55 p-2 shadow-[0_12px_30px_-16px_rgba(32,24,18,0.16)] backdrop-blur-lg transition-all duration-300 hover:-translate-y-1 hover:border-[#D8BE84] hover:bg-white/80 hover:shadow-[0_22px_44px_-18px_rgba(32,24,18,0.22)] sm:p-2.5"
                    >
                      <Link
                        to={`/cuoi/${tpl.slug}?mau=1`}
                        aria-label={`Xem thử mẫu thiệp ${tpl.name}`}
                        className="relative block overflow-hidden rounded-[16px] border border-black/5 bg-white/40"
                      >
                        <div className="transition-transform duration-500 ease-out group-hover:scale-[1.03]">
                          <TemplateCoverPreview template={tpl} hideBadge />
                        </div>

                        <div className="absolute right-2 top-2 z-10">
                          {tpl.isVip ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#B89042] to-[#D4B063] px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-white shadow-sm">
                              <Crown className="h-2.5 w-2.5" />
                              VIP
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full border border-emerald-200/80 bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 shadow-xs backdrop-blur-md">
                              Miễn phí
                            </span>
                          )}
                        </div>

                        <div className="pointer-events-none absolute inset-0 hidden items-center justify-center bg-black/15 opacity-0 backdrop-blur-[1px] transition-opacity duration-300 group-hover:opacity-100 md:flex">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-4 py-2 text-xs font-semibold text-[#1E1713] shadow-lg">
                            <Eye className="h-3.5 w-3.5 text-[#B68D40]" />
                            <span>Xem trực tiếp</span>
                          </span>
                        </div>
                      </Link>

                      <div className="flex flex-1 flex-col justify-between px-1 pb-0.5 pt-2.5">
                        <div>
                          <h3
                            title={tpl.name}
                            className="truncate font-serif text-[13.5px] font-semibold leading-snug text-[#1E1713] sm:text-[15px]"
                          >
                            {tpl.name}
                          </h3>
                          <p className="mt-0.5 truncate text-[10.5px] text-[#6A5E55] sm:text-[11px]">
                            {tpl.tags.slice(0, 2).join(' · ')}
                          </p>
                        </div>

                        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                          <Link
                            to={`/cuoi/${tpl.slug}?mau=1`}
                            className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-full border border-white/85 bg-white/80 px-2 py-2 text-[10.5px] font-semibold text-[#2C2420] transition hover:border-[#C5A059] hover:bg-white sm:text-xs"
                          >
                            <Eye className="h-3 w-3 shrink-0 text-[#B68D40]" />
                            <span>Xem thử</span>
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleUseTemplate(tpl)}
                            onMouseEnter={prefetchStudioRoute}
                            className="inline-flex cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-full bg-gradient-to-r from-[#C5A059] to-[#B0873B] px-2 py-2 text-[10.5px] font-semibold text-white shadow-xs transition hover:brightness-105 sm:text-xs"
                          >
                            <Wand2 className="h-3 w-3 shrink-0 text-white" />
                            <span>Dùng mẫu</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                {remainingTemplatesCount > 0 && (
                  <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setVisibleTemplateCount((c) => c + 16)}
                      className="btn-bridal-gold inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-wider shadow-md transition hover:-translate-y-0.5"
                    >
                      <Sparkles className="h-4 w-4 text-white" />
                      <span>Xem thêm ({remainingTemplatesCount} mẫu còn lại)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisibleTemplateCount(FULL_TEMPLATE_CATALOG.length)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-5 py-3 text-xs font-semibold text-[#8A6522] backdrop-blur-md transition hover:bg-white"
                    >
                      <span>Hiện tất cả {FULL_TEMPLATE_CATALOG.length} mẫu</span>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* 4. CLEAN 6-CARD FEATURE BENTO + 3-STEP JOURNEY */}
        <section id="tinh-nang" className="border-t border-white/45 py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/75 bg-white/60 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8A6522] backdrop-blur-md">
                <Sparkles className="h-3 w-3 text-[#C5A059]" />
                <span>Trải Nghiệm Khác Biệt</span>
              </span>
              <h2 className="mt-3 font-serif text-3xl font-semibold text-[#1E1713] sm:text-4xl">
                Đầy Đủ Tiện Ích Cho Ngày Trọng Đại
              </h2>
              <p className="mt-2 text-sm text-[#4A4039]">
                Mọi tính năng được thiết kế tinh gọn — dễ tùy chỉnh cho dâu rể và mở thiệp mượt mà cho khách mời.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featureCards.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.title}
                    className="rounded-[24px] border border-white/75 bg-white/56 p-5 shadow-[0_14px_34px_-18px_rgba(36,27,22,0.14)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-[#D8BE84] hover:bg-white/75 sm:p-6"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/80 bg-white/85 shadow-2xs">
                      <Icon className={`h-5 w-5 ${item.accent}`} />
                    </div>
                    <h3 className="mt-4 font-serif text-lg font-semibold text-[#1E1713]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#4A4039] sm:text-[13px]">
                      {item.desc}
                    </p>
                  </article>
                );
              })}
            </div>

            {/* Compact 3-Step Horizontal Strip + Facebook Invite Banner */}
            <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="rounded-[24px] border border-white/75 bg-white/56 p-5 shadow-[0_14px_34px_-18px_rgba(36,27,22,0.14)] backdrop-blur-xl sm:p-6 lg:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif text-xl font-semibold text-[#1E1713]">
                    Chỉ 3 Bước Gửi Trọn Thiệp Hồng
                  </h3>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#6B5F56]">
                    <FileSpreadsheet className="h-3.5 w-3.5 text-[#C5A059]" />
                    <span>Làm trực tiếp trên điện thoại</span>
                  </span>
                </div>

                <ol className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  {[
                    {
                      step: '01',
                      title: 'Chọn Mẫu & Đổi Ảnh',
                      desc: `Chọn 1 trong ${FULL_TEMPLATE_CATALOG.length} mẫu độc bản, tải ảnh cưới & album nhiều ảnh cùng lúc.`,
                    },
                    {
                      step: '02',
                      title: 'Điền Thông Tin Nhanh',
                      desc: 'Tự đổi ngày Âm lịch, dán link Google Maps rút gọn, chọn nhạc nền & bật VietQR.',
                    },
                    {
                      step: '03',
                      title: 'Xuất Bản & Gửi Zalo',
                      desc: 'Gửi link hiển thị đẹp trên Zalo/Messenger, theo dõi RSVP & xuất Excel 1 chạm.',
                    },
                  ].map((s) => (
                    <li
                      key={s.step}
                      className="rounded-2xl border border-white/75 bg-white/62 p-3.5"
                    >
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#FAF4E8] font-serif text-[11px] font-bold text-[#8A6522] ring-1 ring-[#DFC79A]">
                        {s.step}
                      </span>
                      <p className="mt-2 font-serif text-sm font-semibold text-[#1E1713]">
                        {s.title}
                      </p>
                      <p className="mt-1 text-[11.5px] leading-relaxed text-[#4A4039]">{s.desc}</p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-col justify-between rounded-[24px] border border-[#DFC79A]/85 bg-gradient-to-br from-white/66 to-[#FAF1E0]/72 p-5 shadow-[0_14px_34px_-18px_rgba(36,27,22,0.14)] backdrop-blur-xl sm:p-6 lg:col-span-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-[10.5px] font-semibold text-[#8A6522]">
                    <Share2 className="h-3 w-3 text-[#C5A059]" /> Công cụ miễn phí
                  </span>
                  <h3 className="mt-3 font-serif text-xl font-semibold text-[#1E1713]">
                    Soạn Thư Mời Cưới Đăng Facebook &amp; Zalo
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4A4039]">
                    Tự động tạo đoạn lời mời trang trọng, ấm áp hoặc Gen Z kèm ngày Âm lịch, địa điểm &amp;
                    gắn sẵn link thiệp online.
                  </p>
                </div>
                <Link
                  to="/thu-moi-facebook"
                  className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1F1814] px-4 py-2.5 text-xs font-semibold text-[#F5DFA9] transition hover:bg-[#332A24]"
                >
                  <span>Soạn thư mời miễn phí</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 5. CLEAN TRANSPARENT PRICING SECTION */}
        <section id="bang-gia" className="border-t border-white/45 py-12 sm:py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/75 bg-white/60 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8A6522] backdrop-blur-md">
                <Crown className="h-3 w-3 text-[#C5A059]" />
                <span>Chi Phí Minh Bạch</span>
              </span>
              <h2 className="mt-3 font-serif text-3xl font-semibold text-[#1E1713] sm:text-4xl">
                Thanh Toán Một Lần — Dùng Trọn Đời
              </h2>
              <p className="mt-2 text-sm text-[#4A4039]">
                Thiết kế thử thoải mái hoàn toàn miễn phí. Chỉ nâng cấp VIP khi bạn muốn mở khóa toàn bộ đặc quyền.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Free Plan */}
              <div className="flex flex-col justify-between rounded-[26px] border border-white/75 bg-white/56 p-6 shadow-[0_16px_40px_-20px_rgba(36,27,22,0.16)] backdrop-blur-xl sm:p-7">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-2xl font-semibold text-[#1E1713]">Gói Cơ Bản</h3>
                    <span className="rounded-full border border-white/80 bg-white/75 px-3 py-1 text-xs font-semibold text-[#4E443D]">
                      Miễn phí
                    </span>
                  </div>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="font-serif text-4xl font-semibold text-[#1E1713]">0đ</span>
                    <span className="text-xs text-[#594D44]">/ trọn đời</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#4E443D]">
                    Đầy đủ tính năng cốt lõi để tạo và gửi thiệp cưới online đẹp mắt ngay hôm nay.
                  </p>

                  <ul className="mt-5 space-y-2.5 text-sm text-[#2C2420]">
                    {[
                      `Sử dụng miễn phí ${freeTemplateCount} mẫu thiệp cưới & sinh nhật tinh tế`,
                      'Tự đổi Âm lịch, dán link Google Maps rút gọn & nút Lưu lịch .ics',
                      'Kho nhạc hôn lễ có lời vượt chặn iOS Safari & tối đa 6 ảnh album',
                      'Lì xì mừng cưới VietQR hai họ & xác nhận RSVP cơ bản (50 lượt)',
                      'Hiển thị dòng chữ ký nhỏ "Bản Miễn Phí — Thiệp 2T"',
                    ].map((line) => (
                      <li key={line} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#B68D40]" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 space-y-2">
                  <Link
                    to="/create"
                    onMouseEnter={prefetchStudioRoute}
                    className="inline-flex w-full items-center justify-center rounded-full border border-[#D8BE84] bg-white/85 py-3 text-sm font-semibold text-[#8A6522] transition hover:bg-white"
                  >
                    Bắt đầu miễn phí
                  </Link>
                  <Link
                    to="/cuoi/hoang-nam-minh-anh?tier=free&mau=1"
                    className="inline-flex w-full items-center justify-center gap-1.5 py-1 text-xs font-semibold text-[#4A4039] underline-offset-4 hover:text-[#1E1713] hover:underline"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Xem thử Thiệp Free</span>
                  </Link>
                </div>
              </div>

              {/* VIP Plan */}
              <div className="flex flex-col justify-between rounded-[26px] border-2 border-[#D4AF5F]/85 bg-gradient-to-b from-white/70 via-[#FFFDF7]/64 to-[#FAF0DC]/68 p-6 text-[#1E1713] shadow-[0_20px_50px_-18px_rgba(197,160,89,0.32)] backdrop-blur-xl sm:p-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-serif text-2xl font-semibold text-[#1E1713]">
                      Gói VIP Độc Bản
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#C5A059] to-[#B0873B] px-3 py-1 text-[11px] font-semibold text-white shadow-sm">
                      <Crown className="h-3.5 w-3.5" /> Khuyên dùng
                    </span>
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="bridal-foil-text font-serif text-4xl font-semibold">
                      99.000đ
                    </span>
                    <span className="text-xs text-[#6E635B] line-through">350.000đ</span>
                    <span className="text-xs font-medium text-[#8A6522]">/ trọn đời</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#4A4039]">
                    Mở khóa toàn bộ bộ sưu tập VIP, cá nhân hóa tên từng vị khách &amp; quyền lợi không giới hạn.
                  </p>

                  <ul className="mt-5 space-y-2.5 text-sm text-[#2C2420]">
                    {[
                      `Mở khóa trọn bộ ${FULL_TEMPLATE_CATALOG.length} mẫu VIP, 16 phong bì 3D & 16 kiểu Album 3D`,
                      'Cá nhân hóa tên từng khách mời trên link Zalo/Messenger, phong bì & đầu thiệp',
                      'Nhúng Video Pre-Wedding HD, Bảng màu Dress Code & hiệu ứng rơi độc quyền',
                      'Khóa thiệp bằng Mã PIN + Xóa hoàn toàn logo Thiệp 2T + Tải MP3 riêng',
                      'Không giới hạn ảnh HD, RSVP, lời chúc phúc & xuất file Excel (.xlsx) 1 chạm',
                    ].map((line) => (
                      <li key={line} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#9A7432]" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (isVip) {
                        navigate('/create');
                      } else {
                        setVipModalOpen(true);
                      }
                    }}
                    className="btn-bridal-gold inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold transition"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>{isVip ? 'Tạo thiệp VIP ngay (Đã mở khóa)' : 'Nâng cấp VIP — 99.000đ'}</span>
                  </button>
                  <Link
                    to="/cuoi/hoang-nam-minh-anh?tier=vip&khach=Anh+Tu%E1%BA%A5n+%26+Gia+%C4%90%C3%ACnh"
                    className="inline-flex w-full items-center justify-center gap-1.5 py-1 text-xs font-semibold text-[#8A6522] underline-offset-4 hover:underline"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Xem thử Thiệp VIP cá nhân hóa</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. SEO-CRAWLABLE FAQ ACCORDION & CONCISE FINAL CTA */}
        <section id="cau-hoi-thuong-gap" className="border-t border-white/45 py-12 sm:py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/75 bg-white/60 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8A6522] backdrop-blur-md">
                Giải đáp nhanh
              </span>
              <h2 className="mt-3 font-serif text-3xl font-semibold text-[#1E1713] sm:text-4xl">
                Câu Hỏi Thường Gặp Về Thiệp Cưới Online
              </h2>
            </div>

            <div className="mt-7 space-y-2.5">
              {faqItems.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={item.q}
                    className="overflow-hidden rounded-2xl border border-white/70 bg-white/56 shadow-xs backdrop-blur-xl transition hover:border-[#D8BE84] hover:bg-white/72"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left"
                    >
                      <h3 className="font-serif text-base font-semibold text-[#1E1713] sm:text-[17px]">
                        {item.q}
                      </h3>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#8A6522] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {/* Keep all FAQ answers mounted in DOM so Google indexes 100% of Q&A content */}
                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="border-t border-white/60 px-5 pb-4 pt-3 text-sm leading-relaxed text-[#3E342E]">
                          {item.a}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Clean Final CTA Card */}
            <div className="mt-10 rounded-[28px] border border-[#DFC79A]/85 bg-gradient-to-b from-white/64 via-[#FFFDF9]/58 to-[#FAF2E3]/65 px-6 py-9 text-center shadow-[0_20px_48px_-20px_rgba(36,27,22,0.18)] backdrop-blur-xl sm:px-10 sm:py-11">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#8A6522]">
                Khởi Đầu Hành Trình Trăm Năm
              </p>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-[#1E1713] sm:text-3xl">
                Sẵn Sàng Tự Tay Tạo Tấm Thiệp Của Riêng Hai Bạn?
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm text-[#4A4039]">
                Chỉ 3 phút trên điện thoại để sở hữu tấm thiệp cưới online tinh khôi, đầy đủ phong bì 3D,
                nhạc hôn lễ, lưu lịch .ics, Google Maps &amp; VietQR.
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
                  className="inline-flex items-center gap-2 rounded-full border border-[#D8BE84] bg-white/80 px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#8A6522] transition hover:bg-white"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Soạn thư mời Facebook</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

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

      {/* CLEAN FROSTED GLASS FOOTER */}
      <footer className="relative z-10 border-t border-white/55 bg-white/52 py-10 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 text-center sm:grid-cols-2 sm:text-left lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="flex justify-center sm:justify-start">
                <BrandLogo />
              </div>
              <p className="mx-auto mt-3 max-w-md text-xs leading-relaxed text-[#4A4039] sm:mx-0">
                Nền tảng thiết kế thiệp cưới online &amp; thiệp sinh nhật điện tử độc bản tại Việt Nam —{' '}
                {FULL_TEMPLATE_CATALOG.length} mẫu thiệp không trùng lặp, 16 phong bì 3D &amp; 16 kiểu Album 3D.
              </p>
              <div className="mt-3.5 flex items-center justify-center gap-2 sm:justify-start">
                <Link
                  to="/lien-he"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DFC79A]/85 bg-white/75 px-3.5 py-1.5 text-[11px] font-semibold text-[#B84A62] transition hover:bg-white"
                >
                  <MessageCircleHeart className="h-3.5 w-3.5" /> Hỗ trợ dâu rể 08:00 – 22:00
                </Link>
              </div>
            </div>

            <nav aria-label="Khám phá Thiệp 2T" className="lg:col-span-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8A6522]">
                Khám phá
              </p>
              <ul className="mt-3 space-y-2 text-xs font-medium text-[#3E342E]">
                <li>
                  <a href="#mau-thiep" className="transition hover:text-[#8A6522]">
                    Kho {FULL_TEMPLATE_CATALOG.length} mẫu thiệp cưới &amp; sinh nhật
                  </a>
                </li>
                <li>
                  <Link to="/create" className="transition hover:text-[#8A6522]">
                    Tạo thiệp cưới online miễn phí
                  </Link>
                </li>
                <li>
                  <Link to="/thu-moi-facebook" className="transition hover:text-[#8A6522]">
                    Soạn thư mời cưới đăng Facebook
                  </Link>
                </li>
                <li>
                  <Link to="/cuoi/hoang-nam-minh-anh?mau=1" className="transition hover:text-[#8A6522]">
                    Xem thiệp cưới mẫu trực tiếp
                  </Link>
                </li>
                <li>
                  <a href="#cau-hoi-thuong-gap" className="transition hover:text-[#8A6522]">
                    Câu hỏi thường gặp
                  </a>
                </li>
              </ul>
            </nav>

            <nav aria-label="Thông tin và chính sách" className="lg:col-span-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8A6522]">
                Thông tin &amp; Chính sách
              </p>
              <ul className="mt-3 space-y-2 text-xs font-medium text-[#3E342E]">
                <li>
                  <Link to="/gioi-thieu" className="transition hover:text-[#8A6522]">
                    Giới thiệu
                  </Link>
                </li>
                <li>
                  <Link to="/chinh-sach-bao-mat" className="transition hover:text-[#8A6522]">
                    Chính sách bảo mật (Privacy Policy)
                  </Link>
                </li>
                <li>
                  <Link to="/dieu-khoan-su-dung" className="transition hover:text-[#8A6522]">
                    Điều khoản sử dụng (Terms)
                  </Link>
                </li>
                <li>
                  <Link to="/lien-he" className="transition hover:text-[#8A6522]">
                    Liên hệ
                  </Link>
                </li>
              </ul>
            </nav>
          </div>

          <div className="mt-7 flex flex-col items-center justify-between gap-3 border-t border-white/60 pt-5 text-[11px] text-[#5C5149] sm:flex-row">
            <span>© {new Date().getFullYear()} Thiệp 2T (thiep2t.id.vn) — Gửi trọn yêu thương ngày chung đôi.</span>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
              <Link to="/gioi-thieu" className="transition hover:text-[#8A6522]">
                Giới thiệu
              </Link>
              <Link to="/chinh-sach-bao-mat" className="transition hover:text-[#8A6522]">
                Chính sách bảo mật
              </Link>
              <Link to="/dieu-khoan-su-dung" className="transition hover:text-[#8A6522]">
                Điều khoản sử dụng
              </Link>
              <Link to="/lien-he" className="transition hover:text-[#8A6522]">
                Liên hệ
              </Link>
            </div>
          </div>
        </div>
      </footer>

      <LandingBackToTopButton />
    </div>
  );
};
