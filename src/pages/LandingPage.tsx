import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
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
  Images,
  Layers,
  MailOpen,
  MapPin,
  Menu,
  MessageCircleHeart,
  Moon,
  Music,
  QrCode,
  Share2,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Atelier3DEditorialGallery } from '../components/Atelier3DEditorialGallery';
import { BrandLogo } from '../components/BrandLogo';
import { InteractiveThemeShowcaseCard } from '../components/InteractiveThemeShowcaseCard';
import { THEME_LIST, THEME_TOKENS } from '../components/ThemeTokens';
import { useAuth } from '../context/AuthContext';
import { useWedding } from '../context/WeddingContext';
import { FULL_TEMPLATE_CATALOG } from '../data/templateCatalog';
import { apiClient } from '../services/apiClient';
import { TemplateItem, ThemeId } from '../types/wedding';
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
      className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#EDE5D8] bg-[#FFFFFF]/92 text-[#8D7650] shadow-[0_10px_28px_rgba(73,60,48,0.16)] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#C6A35B] hover:bg-white active:scale-95 sm:bottom-6 sm:right-6"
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

const EDITORIAL_SERIF_STYLE = {
  fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
} as const;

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
  const prefersReducedMotion = useReducedMotion();
  const { applyTemplateToDraft, isVip } = useWedding();
  const { user, isAuthenticated, logout } = useAuth();

  const [heroTheme, setHeroTheme] = useState<ThemeId>('modern-ivory');
  const [heroEnvelopeOpen, setHeroEnvelopeOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [vipModalOpen, setVipModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  usePageSeo({
    title: `Thiệp 2T — Luxury Wedding Gallery & Tạo Thiệp Cưới Online Đẹp, Miễn Phí (${FULL_TEMPLATE_CATALOG.length} Mẫu)`,
    description:
      `Khám phá showroom ${FULL_TEMPLATE_CATALOG.length} mẫu thiệp cưới online và thiệp sinh nhật điện tử độc bản tại Thiệp 2T (thiep2t.id.vn). 16 kiểu mở phong bì 3D, 22 kiểu Album ảnh 3D, tự đổi ngày Âm lịch, lưu lịch .ics, nhạc nền iOS, Google Maps, RSVP xuất Excel & lì xì VietQR.`,
    canonicalPath: '/',
  });

  // Quietly wake Render backend on idle so Login/Publish responds fast when clicked
  useEffect(() => {
    apiClient.warmUp();
  }, []);

  const { freeTemplateCount, vipTemplateCount } = useMemo(() => {
    const freeCount = FULL_TEMPLATE_CATALOG.filter((tpl) => !tpl.isVip).length;
    return {
      freeTemplateCount: freeCount,
      vipTemplateCount: FULL_TEMPLATE_CATALOG.length - freeCount,
    };
  }, []);

  const scrollToGallery = (e?: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
    if (e) e.preventDefault();
    const el = document.getElementById('mau-thiep');
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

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
    <div className="relative min-h-screen overflow-x-clip bg-[#F4EDE3] text-[#493C30]">
      {/* CONTINUOUS FULL-PAGE SOFT-BLURRED WEDDING VENUE BACKGROUND (TRANSPARENT EDITORIAL DEPTH) */}
      <motion.div
        aria-hidden="true"
        initial={prefersReducedMotion ? { scale: 1.04 } : { scale: 1.1 }}
        animate={{ scale: 1.04 }}
        transition={{ duration: prefersReducedMotion ? 0 : 2.1, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden will-change-transform"
      >
        <img
          src="/images/landing-wedding-venue-bg.webp"
          alt=""
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover object-center blur-[4px]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FAF7F1]/58 via-[#F7F4ED]/46 to-[#F2EAE0]/62" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.28)_0%,rgba(237,229,216,0.2)_78%)]" />
      </motion.div>

      {/* 1. TRANSLUCENT FROSTED GLASS NAVIGATION HEADER */}
      <header className="sticky top-0 z-40 border-b border-white/55 bg-[#FAF7F1]/58 shadow-[0_8px_28px_-14px_rgba(73,60,48,0.12)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-8">
          <BrandLogo />

          <nav
            aria-label="Điều hướng chính"
            className="hidden items-center gap-1 rounded-full border border-white/70 bg-white/52 p-1 text-xs font-medium text-[#5A4C3E] backdrop-blur-md md:flex"
          >
            <a
              href="#mau-thiep"
              onClick={scrollToGallery}
              className="rounded-full px-3.5 py-1.5 transition hover:bg-[#F7F4ED] hover:text-[#493C30]"
            >
              {FULL_TEMPLATE_CATALOG.length} Mẫu thiệp
            </a>
            <a
              href="#tinh-nang"
              className="rounded-full px-3.5 py-1.5 transition hover:bg-[#F7F4ED] hover:text-[#493C30]"
            >
              Tính năng
            </a>
            <a
              href="#bang-gia"
              className="rounded-full px-3.5 py-1.5 transition hover:bg-[#F7F4ED] hover:text-[#493C30]"
            >
              Bảng giá
            </a>
            <Link
              to="/thu-moi-facebook"
              className="rounded-full px-3.5 py-1.5 transition hover:bg-[#F7F4ED] hover:text-[#8D7650]"
            >
              Thư mời FB
            </Link>
            <Link
              to="/cuoi/hoang-nam-minh-anh?mau=1"
              className="rounded-full px-3.5 py-1.5 font-semibold text-[#8D7650] transition hover:bg-[#F7F4ED]"
            >
              Thiệp mẫu
            </Link>
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            {isAuthenticated && user ? (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-full border border-[#EDE5D8] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#493C30] transition hover:border-[#C6A35B]"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#F7F4ED] text-[10px] font-bold text-[#8D7650] ring-1 ring-[#C6A35B]/50">
                    {user.fullName.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[100px] truncate">{user.fullName}</span>
                  {isVip && (
                    <span className="rounded-full bg-[#C6A35B] px-1.5 py-0.5 text-[9px] font-bold text-white">
                      VIP
                    </span>
                  )}
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="cursor-pointer rounded-full px-2.5 py-2 text-xs font-medium text-[#7A6855] transition hover:text-rose-700"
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
                className="cursor-pointer rounded-full border border-[#EDE5D8] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#493C30] transition hover:border-[#C6A35B] hover:text-[#8D7650]"
              >
                Đăng nhập
              </button>
            )}

            <Link
              to="/create"
              onMouseEnter={prefetchStudioRoute}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#C6A35B] to-[#9E7D3F] px-4 py-2 text-xs font-semibold text-white shadow-[0_8px_20px_-8px_rgba(198,163,91,0.7)] transition hover:brightness-105 active:scale-[0.98]"
            >
              <span>Tạo thiệp miễn phí</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-white" />
            </Link>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <Link
              to="/create"
              className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#C6A35B] to-[#9E7D3F] px-3.5 py-2 text-xs font-semibold text-white shadow-sm"
            >
              <Wand2 className="h-3.5 w-3.5 text-white" />
              <span>Tạo thiệp</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#EDE5D8] bg-[#FFFFFF] text-[#493C30]"
              aria-label="Mở menu điều hướng"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#EDE5D8] bg-[#F7F4ED]/98 px-4 py-4 backdrop-blur-xl md:hidden">
            <div className="flex flex-col gap-1.5 text-sm font-medium">
              <a
                href="#mau-thiep"
                onClick={(e) => {
                  setMobileMenuOpen(false);
                  scrollToGallery(e);
                }}
                className="rounded-xl px-3 py-2 text-[#493C30] hover:bg-white"
              >
                Kho {FULL_TEMPLATE_CATALOG.length} mẫu thiệp
              </a>
              <a
                href="#tinh-nang"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-[#493C30] hover:bg-white"
              >
                Tính năng nổi bật
              </a>
              <a
                href="#bang-gia"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-[#493C30] hover:bg-white"
              >
                Bảng giá
              </a>
              <Link
                to="/thu-moi-facebook"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-[#493C30] hover:bg-white"
              >
                Soạn thư mời đăng Facebook
              </Link>
              <Link
                to="/cuoi/hoang-nam-minh-anh?mau=1"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 font-semibold text-[#8D7650] hover:bg-white"
              >
                Xem thiệp mẫu trực tiếp
              </Link>
              {isAuthenticated && user ? (
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center rounded-full border border-[#EDE5D8] bg-white py-2.5 text-xs font-semibold text-[#493C30]"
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
                    className="inline-flex items-center justify-center rounded-full border border-[#EDE5D8] bg-white py-2.5 text-xs font-semibold text-[#493C30]"
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    to="/auth?mode=register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center rounded-full border border-[#C6A35B] bg-[#FFFFFF] py-2.5 text-xs font-semibold text-[#8D7650]"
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
        {/* 2. CINEMATIC TRANSLUCENT LUXURY HERO SECTION (~2s CHOREOGRAPHY) */}
        <section className="relative flex min-h-[520px] items-center justify-center overflow-hidden bg-transparent py-16 sm:min-h-[580px] sm:py-24 lg:min-h-[620px]">
          {/* Subtle Decorative Botanical Floral Accents (Left Top & Right Bottom) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 240 240"
            fill="none"
            className="pointer-events-none absolute -left-8 -top-6 z-0 h-52 w-52 text-[#C6A35B]/28 sm:left-2 sm:top-2 sm:h-64 sm:w-64"
          >
            <path
              d="M20 220 C52 150, 96 102, 188 42"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <path
              d="M68 156 C46 132, 48 106, 72 96 C82 118, 80 140, 68 156 Z"
              stroke="currentColor"
              strokeWidth="1"
              fill="currentColor"
              fillOpacity="0.08"
            />
            <path
              d="M112 110 C98 84, 108 60, 134 56 C136 78, 128 96, 112 110 Z"
              stroke="currentColor"
              strokeWidth="1"
              fill="currentColor"
              fillOpacity="0.08"
            />
            <path
              d="M92 142 C118 148, 142 138, 152 116 C128 114, 108 124, 92 142 Z"
              stroke="currentColor"
              strokeWidth="1"
              fill="currentColor"
              fillOpacity="0.06"
            />
            <circle cx="192" cy="40" r="3" fill="currentColor" fillOpacity="0.4" />
            <circle cx="152" cy="72" r="2" fill="currentColor" fillOpacity="0.35" />
          </svg>

          <svg
            aria-hidden="true"
            viewBox="0 0 240 240"
            fill="none"
            className="pointer-events-none absolute -bottom-8 -right-8 z-0 h-52 w-52 rotate-180 text-[#C6A35B]/28 sm:bottom-2 sm:right-2 sm:h-64 sm:w-64"
          >
            <path
              d="M20 220 C52 150, 96 102, 188 42"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <path
              d="M68 156 C46 132, 48 106, 72 96 C82 118, 80 140, 68 156 Z"
              stroke="currentColor"
              strokeWidth="1"
              fill="currentColor"
              fillOpacity="0.08"
            />
            <path
              d="M112 110 C98 84, 108 60, 134 56 C136 78, 128 96, 112 110 Z"
              stroke="currentColor"
              strokeWidth="1"
              fill="currentColor"
              fillOpacity="0.08"
            />
            <path
              d="M92 142 C118 148, 142 138, 152 116 C128 114, 108 124, 92 142 Z"
              stroke="currentColor"
              strokeWidth="1"
              fill="currentColor"
              fillOpacity="0.06"
            />
            <circle cx="192" cy="40" r="3" fill="currentColor" fillOpacity="0.4" />
          </svg>

          {/* Hero Editorial Content */}
          <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <motion.p
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#8D7650] sm:text-xs"
            >
              A COLLECTION OF LOVE STORIES
            </motion.p>

            <motion.h1
              style={EDITORIAL_SERIF_STYLE}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.72, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 text-[2.65rem] font-medium italic leading-[1.06] tracking-tight text-[#493C30] sm:text-6xl lg:text-[4.5rem]"
            >
              Discover Your Invitation
            </motion.h1>

            <motion.p
              style={EDITORIAL_SERIF_STYLE}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.65, delay: 0.62, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3 text-xl font-semibold tracking-tight text-[#493C30] sm:text-3xl"
            >
              Khám phá thiết kế dành riêng cho ngày hạnh phúc.
            </motion.p>

            {/* Champagne Gold Line Drawn Left to Right */}
            <div className="mx-auto my-6 flex max-w-[220px] items-center justify-center gap-2.5">
              <motion.span
                initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.78, delay: 0.88, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'left center' }}
                className="block h-px flex-1 bg-gradient-to-r from-transparent via-[#C6A35B] to-[#C6A35B]"
              />
              <motion.span
                initial={prefersReducedMotion ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.35, delay: 1.18 }}
                className="h-1.5 w-1.5 rotate-45 bg-[#C6A35B]"
              />
              <motion.span
                initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.78, delay: 0.88, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'left center' }}
                className="block h-px flex-1 bg-gradient-to-r from-[#C6A35B] via-[#C6A35B] to-transparent"
              />
            </div>

            <motion.p
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.62, delay: 1.06, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto max-w-xl text-sm leading-relaxed text-[#6B5B4A] sm:text-base"
            >
              Mỗi thiết kế là một dấu ấn riêng, được tạo nên để lưu giữ những khoảnh khắc đáng nhớ.
            </motion.p>

            {/* Real Dynamic Catalog Count Ribbon */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.5, delay: 1.24 }}
              className="mt-5 inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full border border-[#EDE5D8] bg-[#FFFFFF]/82 px-4 py-1.5 text-[11.5px] font-medium text-[#6B5B4A] shadow-2xs backdrop-blur-md"
            >
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#493C30]">
                <Sparkles className="h-3.5 w-3.5 text-[#C6A35B]" />
                {FULL_TEMPLATE_CATALOG.length} Mẫu Thiệp Độc Bản
              </span>
              <span className="text-[#C6A35B]">•</span>
              <span>{freeTemplateCount} Miễn phí</span>
              <span className="text-[#C6A35B]">•</span>
              <span className="text-[#8D7650]">{vipTemplateCount} Mẫu VIP</span>
            </motion.div>

            {/* CTA Buttons (Fade + Scale at ~1.4s -> finishes ~2.0s) */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.6, delay: 1.4, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 flex flex-wrap items-center justify-center gap-3"
            >
              <a
                href="#mau-thiep"
                onClick={scrollToGallery}
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#493C30] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FFFFFF] shadow-[0_14px_32px_-12px_rgba(73,60,48,0.48)] transition hover:-translate-y-0.5 hover:bg-[#3A2F25] active:scale-[0.98] sm:px-8 sm:text-[13px]"
              >
                <span>Khám phá bộ sưu tập</span>
                <ArrowRight className="h-4 w-4 text-[#C6A35B] transition-transform duration-300 group-hover:translate-x-1" />
              </a>

              <Link
                to="/create"
                onMouseEnter={prefetchStudioRoute}
                onFocus={prefetchStudioRoute}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#C6A35B]/65 bg-[#FFFFFF]/88 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#493C30] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#C6A35B] hover:bg-[#FFFFFF] active:scale-[0.98] sm:text-[13px]"
              >
                <Wand2 className="h-3.5 w-3.5 text-[#C6A35B]" />
                <span>Tạo thiệp miễn phí</span>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* 3. THE WEDDING ATELIER — ORIGINAL 3D EDITORIAL GALLERY + ALL TEMPLATES GRID */}
        <Atelier3DEditorialGallery
          onUseTemplate={handleUseTemplate}
          onPrefetchStudio={prefetchStudioRoute}
        />

        {/* 4. INTERACTIVE 3D ENVELOPE SHOWCASE */}
        <section className="border-t border-white/45 bg-transparent py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            {/* Compact 4-Metric Trust Strip */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mb-10 grid max-w-4xl grid-cols-2 divide-y divide-white/65 overflow-hidden rounded-2xl border border-white/75 bg-white/56 shadow-[0_14px_34px_-20px_rgba(73,60,48,0.16)] backdrop-blur-xl sm:grid-cols-4 sm:divide-x sm:divide-y-0"
            >
              {[
                { value: `${FULL_TEMPLATE_CATALOG.length} Mẫu`, label: 'Bố cục độc bản 0 trùng lặp' },
                { value: '16 Kiểu', label: 'Mở phong bì 3D tương tác' },
                { value: '22 Kiểu', label: 'Album ảnh cưới 3D sáng tạo' },
                { value: 'Miễn phí', label: 'Tạo xong trong 3 phút' },
              ].map((stat) => (
                <div key={stat.label} className="px-4 py-3.5 text-center">
                  <p
                    style={EDITORIAL_SERIF_STYLE}
                    className="text-xl font-semibold text-[#8D7650] sm:text-2xl"
                  >
                    {stat.value}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-[#6B5B4A]">{stat.label}</p>
                </div>
              ))}
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto max-w-5xl"
            >
              <div className="overflow-hidden rounded-[26px] border border-white/75 bg-white/56 p-4 shadow-[0_24px_60px_-24px_rgba(73,60,48,0.18)] backdrop-blur-xl sm:p-6 lg:p-7">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8D7650]">
                      INTERACTIVE 3D ENVELOPE
                    </p>
                    <h2
                      style={EDITORIAL_SERIF_STYLE}
                      className="mt-1 text-2xl font-semibold text-[#493C30] sm:text-3xl"
                    >
                      Chạm Thử {THEME_LIST.length} Phong Cách &amp; Mở Phong Bì 3D
                    </h2>
                    <p className="mt-0.5 text-xs text-[#7A6855]">
                      Chọn bảng màu yêu thích và tương tác trực tiếp với phong bì bên dưới
                    </p>
                  </div>
                  <Link
                    to="/cuoi/hoang-nam-minh-anh?mau=1"
                    className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-[#EDE5D8] bg-[#F7F4ED] px-3.5 py-1.5 text-xs font-semibold text-[#8D7650] transition hover:border-[#C6A35B] hover:bg-white"
                  >
                    <Eye className="h-3.5 w-3.5 text-[#C6A35B]" />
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
                          ? 'bg-gradient-to-r from-[#C6A35B] to-[#A6823B] text-white shadow-sm'
                          : 'border border-[#EDE5D8] bg-[#F7F4ED] text-[#493C30] hover:border-[#C6A35B] hover:bg-white'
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
                <div className="mt-5 grid grid-cols-1 items-center gap-5 border-t border-[#EDE5D8] pt-5 lg:grid-cols-12 lg:gap-7">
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
                              ? 'bg-gradient-to-r from-[#C6A35B] to-[#A6823B] text-white'
                              : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                          }`}
                        >
                          {matchedHeroTemplate.isVip && <Crown className="h-2.5 w-2.5" />}
                          {matchedHeroTemplate.isVip ? 'Bản VIP' : 'Miễn phí'}
                        </span>
                        <span className="truncate text-[11px] font-medium text-[#8D7650]">
                          {matchedHeroTemplate.name}
                        </span>
                      </div>

                      <h3
                        style={EDITORIAL_SERIF_STYLE}
                        className="mt-2 text-2xl font-semibold leading-snug text-[#493C30]"
                      >
                        {heroTokens.label}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#6B5B4A] sm:text-[13px]">
                        {heroTokens.description}
                      </p>
                    </div>

                    <ul className="space-y-2 border-y border-[#EDE5D8] py-3.5 text-xs text-[#493C30]">
                      <li className="flex items-center gap-2.5">
                        <MailOpen className="h-3.5 w-3.5 shrink-0 text-[#C6A35B]" />
                        <span>Mở phong bì 3D tương tác &amp; tự động cuộn mượt</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Music className="h-3.5 w-3.5 shrink-0 text-[#8D7650]" />
                        <span>Nhạc nền có lời tự phát mượt trên iPhone &amp; Android</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <CalendarPlus className="h-3.5 w-3.5 shrink-0 text-[#C6A35B]" />
                        <span>Tự đổi Âm lịch, Google Maps &amp; lưu lịch .ics 1 chạm</span>
                      </li>
                    </ul>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                      <button
                        type="button"
                        onClick={handleQuickCreateFromHeroTheme}
                        onMouseEnter={prefetchStudioRoute}
                        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C6A35B] to-[#9E7D3F] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white shadow-md transition hover:-translate-y-0.5 hover:brightness-105"
                      >
                        <Wand2 className="h-3.5 w-3.5 text-white" />
                        <span>Dùng phong cách này</span>
                      </button>

                      <Link
                        to={`/cuoi/${matchedHeroTemplate.slug}?mau=1`}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#EDE5D8] bg-[#F7F4ED] px-4 py-2.5 text-xs font-semibold text-[#493C30] transition hover:border-[#C6A35B] hover:bg-white hover:text-[#8D7650]"
                      >
                        <Eye className="h-3.5 w-3.5 text-[#C6A35B]" />
                        <span>Xem chi tiết mẫu này</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 5. CLEAN 6-CARD FEATURE BENTO + 3-STEP JOURNEY */}
        <section id="tinh-nang" className="border-t border-white/45 bg-transparent py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto max-w-2xl text-center"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/75 bg-white/60 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8D7650] backdrop-blur-md">
                <Sparkles className="h-3 w-3 text-[#C6A35B]" />
                <span>Trải Nghiệm Khác Biệt</span>
              </span>
              <h2
                style={EDITORIAL_SERIF_STYLE}
                className="mt-3 text-3xl font-semibold text-[#493C30] sm:text-4xl"
              >
                Đầy Đủ Tiện Ích Cho Ngày Trọng Đại
              </h2>
              <p className="mt-2 text-sm text-[#5A4C3E]">
                Mọi tính năng được thiết kế tinh gọn — dễ tùy chỉnh cho dâu rể và mở thiệp mượt mà cho khách mời.
              </p>
            </motion.div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featureCards.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.title}
                    className="rounded-[22px] border border-white/75 bg-white/56 p-5 shadow-[0_14px_34px_-18px_rgba(73,60,48,0.14)] backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:border-[#C6A35B] hover:bg-white/72 sm:p-6"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/80 bg-white/80 shadow-2xs">
                      <Icon className={`h-5 w-5 ${item.accent}`} />
                    </div>
                    <h3
                      style={EDITORIAL_SERIF_STYLE}
                      className="mt-4 text-xl font-semibold text-[#493C30]"
                    >
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#5A4C3E] sm:text-[13px]">
                      {item.desc}
                    </p>
                  </article>
                );
              })}
            </div>

            {/* Compact 3-Step Horizontal Strip + Facebook Invite Banner */}
            <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="rounded-[22px] border border-white/75 bg-white/56 p-5 shadow-[0_14px_34px_-18px_rgba(73,60,48,0.14)] backdrop-blur-xl sm:p-6 lg:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3
                    style={EDITORIAL_SERIF_STYLE}
                    className="text-2xl font-semibold text-[#493C30]"
                  >
                    Chỉ 3 Bước Gửi Trọn Thiệp Hồng
                  </h3>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#8D7650]">
                    <FileSpreadsheet className="h-3.5 w-3.5 text-[#C6A35B]" />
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
                      className="rounded-2xl border border-white/75 bg-white/58 p-3.5"
                    >
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#FFFFFF] font-serif text-[11px] font-bold text-[#8D7650] ring-1 ring-[#C6A35B]/50">
                        {s.step}
                      </span>
                      <p className="mt-2 font-serif text-sm font-semibold text-[#493C30]">
                        {s.title}
                      </p>
                      <p className="mt-1 text-[11.5px] leading-relaxed text-[#6B5B4A]">{s.desc}</p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-col justify-between rounded-[22px] border border-[#C6A35B]/55 bg-gradient-to-br from-white/64 to-[#FAF1E0]/66 p-5 shadow-[0_14px_34px_-18px_rgba(73,60,48,0.14)] backdrop-blur-xl sm:p-6 lg:col-span-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EDE5D8] bg-[#F7F4ED] px-3 py-1 text-[10.5px] font-semibold text-[#8D7650]">
                    <Share2 className="h-3 w-3 text-[#C6A35B]" /> Công cụ miễn phí
                  </span>
                  <h3
                    style={EDITORIAL_SERIF_STYLE}
                    className="mt-3 text-2xl font-semibold text-[#493C30]"
                  >
                    Soạn Thư Mời Cưới Đăng Facebook &amp; Zalo
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#6B5B4A]">
                    Tự động tạo đoạn lời mời trang trọng, ấm áp hoặc Gen Z kèm ngày Âm lịch, địa điểm &amp;
                    gắn sẵn link thiệp online.
                  </p>
                </div>
                <Link
                  to="/thu-moi-facebook"
                  className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#493C30] px-4 py-2.5 text-xs font-semibold text-[#F5DFA9] transition hover:bg-[#3A2F25]"
                >
                  <span>Soạn thư mời miễn phí</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 6. CLEAN TRANSPARENT PRICING SECTION */}
        <section id="bang-gia" className="border-t border-white/45 bg-transparent py-14 sm:py-20">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto max-w-2xl text-center"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/75 bg-white/60 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8D7650] backdrop-blur-md">
                <Crown className="h-3 w-3 text-[#C6A35B]" />
                <span>Chi Phí Minh Bạch</span>
              </span>
              <h2
                style={EDITORIAL_SERIF_STYLE}
                className="mt-3 text-3xl font-semibold text-[#493C30] sm:text-4xl"
              >
                Thanh Toán Một Lần — Dùng Trọn Đời
              </h2>
              <p className="mt-2 text-sm text-[#5A4C3E]">
                Thiết kế thử thoải mái hoàn toàn miễn phí. Chỉ nâng cấp VIP khi bạn muốn mở khóa toàn bộ đặc quyền.
              </p>
            </motion.div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Free Plan */}
              <div className="flex flex-col justify-between rounded-[26px] border border-white/75 bg-white/58 p-6 shadow-[0_16px_40px_-20px_rgba(73,60,48,0.16)] backdrop-blur-xl sm:p-7">
                <div>
                  <div className="flex items-center justify-between">
                    <h3
                      style={EDITORIAL_SERIF_STYLE}
                      className="text-2xl font-semibold text-[#493C30]"
                    >
                      Gói Cơ Bản
                    </h3>
                    <span className="rounded-full border border-[#EDE5D8] bg-[#F7F4ED] px-3 py-1 text-xs font-semibold text-[#6B5B4A]">
                      Miễn phí
                    </span>
                  </div>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="font-serif text-4xl font-semibold text-[#493C30]">0đ</span>
                    <span className="text-xs text-[#8D7650]">/ trọn đời</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#6B5B4A]">
                    Đầy đủ tính năng cốt lõi để tạo và gửi thiệp cưới online đẹp mắt ngay hôm nay.
                  </p>

                  <ul className="mt-5 space-y-2.5 text-sm text-[#493C30]">
                    {[
                      `Sử dụng miễn phí ${freeTemplateCount} mẫu thiệp cưới & sinh nhật tinh tế`,
                      'Tự đổi Âm lịch, dán link Google Maps rút gọn & nút Lưu lịch .ics',
                      'Kho nhạc hôn lễ có lời vượt chặn iOS Safari & tối đa 6 ảnh album',
                      'Lì xì mừng cưới VietQR hai họ & xác nhận RSVP cơ bản (50 lượt)',
                      'Hiển thị dòng chữ ký nhỏ "Bản Miễn Phí — Thiệp 2T"',
                    ].map((line) => (
                      <li key={line} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A35B]" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 space-y-2">
                  <Link
                    to="/create"
                    onMouseEnter={prefetchStudioRoute}
                    className="inline-flex w-full items-center justify-center rounded-full border border-[#C6A35B] bg-[#F7F4ED] py-3 text-sm font-semibold text-[#8D7650] transition hover:bg-white"
                  >
                    Bắt đầu miễn phí
                  </Link>
                  <Link
                    to="/cuoi/hoang-nam-minh-anh?tier=free&mau=1"
                    className="inline-flex w-full items-center justify-center gap-1.5 py-1 text-xs font-semibold text-[#6B5B4A] underline-offset-4 hover:text-[#493C30] hover:underline"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Xem thử Thiệp Free</span>
                  </Link>
                </div>
              </div>

              {/* VIP Plan */}
              <div className="flex flex-col justify-between rounded-[26px] border-2 border-[#C6A35B]/85 bg-gradient-to-b from-white/70 via-[#FFFDF9]/64 to-[#F7F0E2]/68 p-6 text-[#493C30] shadow-[0_20px_50px_-18px_rgba(198,163,91,0.32)] backdrop-blur-xl sm:p-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3
                      style={EDITORIAL_SERIF_STYLE}
                      className="text-2xl font-semibold text-[#493C30]"
                    >
                      Gói VIP Độc Bản
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#C6A35B] to-[#9E7D3F] px-3 py-1 text-[11px] font-semibold text-white shadow-sm">
                      <Crown className="h-3.5 w-3.5" /> Khuyên dùng
                    </span>
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="bridal-foil-text font-serif text-4xl font-semibold">
                      99.000đ
                    </span>
                    <span className="text-xs text-[#8D7650] line-through">350.000đ</span>
                    <span className="text-xs font-medium text-[#8D7650]">/ trọn đời</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#6B5B4A]">
                    Mở khóa toàn bộ bộ sưu tập VIP, cá nhân hóa tên từng vị khách &amp; quyền lợi không giới hạn.
                  </p>

                  <ul className="mt-5 space-y-2.5 text-sm text-[#493C30]">
                    {[
                      `Mở khóa trọn bộ ${FULL_TEMPLATE_CATALOG.length} mẫu VIP, 16 phong bì 3D & 22 kiểu Album 3D`,
                      'Cá nhân hóa tên từng khách mời trên link Zalo/Messenger, phong bì & đầu thiệp',
                      'Nhúng Video Pre-Wedding HD, Bảng màu Dress Code & hiệu ứng rơi độc quyền',
                      'Khóa thiệp bằng Mã PIN + Xóa hoàn toàn logo Thiệp 2T + Tải MP3 riêng',
                      'Không giới hạn ảnh HD, RSVP, lời chúc phúc & xuất file Excel (.xlsx) 1 chạm',
                    ].map((line) => (
                      <li key={line} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A35B]" />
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
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C6A35B] to-[#9E7D3F] py-3 text-sm font-semibold text-white shadow-[0_12px_26px_-10px_rgba(198,163,91,0.65)] transition hover:brightness-105"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>{isVip ? 'Tạo thiệp VIP ngay (Đã mở khóa)' : 'Nâng cấp VIP — 99.000đ'}</span>
                  </button>
                  <Link
                    to="/cuoi/hoang-nam-minh-anh?tier=vip&khach=Anh+Tu%E1%BA%A5n+%26+Gia+%C4%90%C3%ACnh"
                    className="inline-flex w-full items-center justify-center gap-1.5 py-1 text-xs font-semibold text-[#8D7650] underline-offset-4 hover:underline"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Xem thử Thiệp VIP cá nhân hóa</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. SEO-CRAWLABLE FAQ ACCORDION */}
        <section id="cau-hoi-thuong-gap" className="border-t border-white/45 bg-transparent py-14 sm:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto max-w-2xl text-center"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/75 bg-white/60 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8D7650] backdrop-blur-md">
                Giải đáp nhanh
              </span>
              <h2
                style={EDITORIAL_SERIF_STYLE}
                className="mt-3 text-3xl font-semibold text-[#493C30] sm:text-4xl"
              >
                Câu Hỏi Thường Gặp Về Thiệp Cưới Online
              </h2>
            </motion.div>

            <div className="mt-7 space-y-2.5">
              {faqItems.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={item.q}
                    className="overflow-hidden rounded-2xl border border-white/75 bg-white/56 shadow-2xs backdrop-blur-xl transition hover:border-[#C6A35B] hover:bg-white/72"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left"
                    >
                      <h3 className="font-serif text-base font-semibold text-[#493C30] sm:text-[17px]">
                        {item.q}
                      </h3>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#8D7650] transition-transform duration-200 ${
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
                        <p className="border-t border-[#EDE5D8] px-5 pb-4 pt-3 text-sm leading-relaxed text-[#6B5B4A]">
                          {item.a}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 8. FOOTER COLLECTION SECTION — THE ART OF LOVE (FROSTED GLASS OVER TRANSPARENT BACKDROP) */}
        <section className="relative overflow-hidden border-t border-white/45 bg-transparent py-14 sm:py-20">
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.72, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8"
          >
            <div className="rounded-[28px] border border-white/75 bg-white/52 px-6 py-10 shadow-[0_22px_56px_-22px_rgba(73,60,48,0.18)] backdrop-blur-xl sm:px-12 sm:py-14">
            <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#8D7650]">
              THE ART OF LOVE
            </p>
            <h2
              style={EDITORIAL_SERIF_STYLE}
              className="mt-3 text-4xl font-medium italic tracking-tight text-[#493C30] sm:text-5xl lg:text-6xl"
            >
              Your Love, Your Story.
            </h2>

            {/* Decorative Champagne Gold Line Draw */}
            <div className="mx-auto my-6 flex max-w-[180px] items-center justify-center gap-2.5">
              <motion.span
                initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'left center' }}
                className="block h-px flex-1 bg-gradient-to-r from-transparent via-[#C6A35B] to-[#C6A35B]"
              />
              <span className="h-1.5 w-1.5 rotate-45 bg-[#C6A35B]" />
              <motion.span
                initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'left center' }}
                className="block h-px flex-1 bg-gradient-to-r from-[#C6A35B] via-[#C6A35B] to-transparent"
              />
            </div>

            <p className="mx-auto max-w-lg text-sm leading-relaxed text-[#6B5B4A] sm:text-base">
              Mỗi tấm thiệp là một dấu ấn riêng trong hành trình hạnh phúc.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/create"
                onMouseEnter={prefetchStudioRoute}
                className="inline-flex items-center gap-2 rounded-full bg-[#493C30] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FFFFFF] shadow-[0_14px_32px_-12px_rgba(73,60,48,0.45)] transition hover:-translate-y-0.5 hover:bg-[#3A2F25] active:scale-[0.98] sm:text-[13px]"
              >
                <Wand2 className="h-4 w-4 text-[#C6A35B]" />
                <span>Bắt đầu tạo thiệp</span>
              </Link>
              <Link
                to="/thu-moi-facebook"
                className="inline-flex items-center gap-2 rounded-full border border-[#C6A35B]/70 bg-[#FFFFFF]/88 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#493C30] transition hover:border-[#C6A35B] hover:bg-[#FFFFFF] active:scale-[0.98] sm:text-[13px]"
              >
                <Share2 className="h-3.5 w-3.5 text-[#8D7650]" />
                <span>Soạn thư mời Facebook</span>
              </Link>
            </div>
            </div>
          </motion.div>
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

      {/* TRANSLUCENT FROSTED GLASS FOOTER */}
      <footer className="relative z-10 border-t border-white/55 bg-white/48 py-10 backdrop-blur-xl">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 text-center sm:grid-cols-2 sm:text-left lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="flex justify-center sm:justify-start">
                <BrandLogo />
              </div>
              <p className="mx-auto mt-3 max-w-md text-xs leading-relaxed text-[#6B5B4A] sm:mx-0">
                Nền tảng thiết kế thiệp cưới online &amp; thiệp sinh nhật điện tử độc bản tại Việt Nam —{' '}
                {FULL_TEMPLATE_CATALOG.length} mẫu thiệp không trùng lặp, 16 phong bì 3D &amp; 22 kiểu Album 3D.
              </p>
              <div className="mt-3.5 flex items-center justify-center gap-2 sm:justify-start">
                <Link
                  to="/lien-he"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#EDE5D8] bg-[#F7F4ED] px-3.5 py-1.5 text-[11px] font-semibold text-[#8D7650] transition hover:border-[#C6A35B] hover:bg-white"
                >
                  <MessageCircleHeart className="h-3.5 w-3.5 text-[#C6A35B]" /> Hỗ trợ dâu rể 08:00 – 22:00
                </Link>
              </div>
            </div>

            <nav aria-label="Khám phá Thiệp 2T" className="lg:col-span-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8D7650]">
                Khám phá
              </p>
              <ul className="mt-3 space-y-2 text-xs font-medium text-[#493C30]">
                <li>
                  <a
                    href="#mau-thiep"
                    onClick={scrollToGallery}
                    className="transition hover:text-[#8D7650]"
                  >
                    Kho {FULL_TEMPLATE_CATALOG.length} mẫu thiệp cưới &amp; sinh nhật
                  </a>
                </li>
                <li>
                  <Link to="/create" className="transition hover:text-[#8D7650]">
                    Tạo thiệp cưới online miễn phí
                  </Link>
                </li>
                <li>
                  <Link to="/thu-moi-facebook" className="transition hover:text-[#8D7650]">
                    Soạn thư mời cưới đăng Facebook
                  </Link>
                </li>
                <li>
                  <Link to="/cuoi/hoang-nam-minh-anh?mau=1" className="transition hover:text-[#8D7650]">
                    Xem thiệp cưới mẫu trực tiếp
                  </Link>
                </li>
                <li>
                  <a href="#cau-hoi-thuong-gap" className="transition hover:text-[#8D7650]">
                    Câu hỏi thường gặp
                  </a>
                </li>
              </ul>
            </nav>

            <nav aria-label="Thông tin và chính sách" className="lg:col-span-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8D7650]">
                Thông tin &amp; Chính sách
              </p>
              <ul className="mt-3 space-y-2 text-xs font-medium text-[#493C30]">
                <li>
                  <Link to="/gioi-thieu" className="transition hover:text-[#8D7650]">
                    Giới thiệu
                  </Link>
                </li>
                <li>
                  <Link to="/chinh-sach-bao-mat" className="transition hover:text-[#8D7650]">
                    Chính sách bảo mật (Privacy Policy)
                  </Link>
                </li>
                <li>
                  <Link to="/dieu-khoan-su-dung" className="transition hover:text-[#8D7650]">
                    Điều khoản sử dụng (Terms)
                  </Link>
                </li>
                <li>
                  <Link to="/lien-he" className="transition hover:text-[#8D7650]">
                    Liên hệ
                  </Link>
                </li>
              </ul>
            </nav>
          </div>

          <div className="mt-7 flex flex-col items-center justify-between gap-3 border-t border-[#EDE5D8] pt-5 text-[11px] text-[#7A6855] sm:flex-row">
            <span>© {new Date().getFullYear()} Thiệp 2T (thiep2t.id.vn) — Gửi trọn yêu thương ngày chung đôi.</span>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
              <Link to="/gioi-thieu" className="transition hover:text-[#8D7650]">
                Giới thiệu
              </Link>
              <Link to="/chinh-sach-bao-mat" className="transition hover:text-[#8D7650]">
                Chính sách bảo mật
              </Link>
              <Link to="/dieu-khoan-su-dung" className="transition hover:text-[#8D7650]">
                Điều khoản sử dụng
              </Link>
              <Link to="/lien-he" className="transition hover:text-[#8D7650]">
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
