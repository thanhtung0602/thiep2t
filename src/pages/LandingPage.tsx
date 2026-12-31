import React, { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crown,
  Eye,
  FileSpreadsheet,
  Layers,
  MailOpen,
  MapPin,
  Menu,
  MessageCircleHeart,
  Moon,
  Music,
  QrCode,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Wand2,
  X,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Atelier3DEditorialGallery } from "../components/Atelier3DEditorialGallery";
import { RetailBespokeShowcase } from "../components/bespoke/RetailBespokeShowcase";
import { BrandLogo } from "../components/BrandLogo";
import {
  ENABLE_NEW_YEAR_2027_THEME,
  NewYear2027Banner,
  NewYear2027GreetingCard,
} from "../components/NewYear2027Banner";
import {
  NewYear2027AtmosphereToggle,
  NewYear2027MusicButton,
  NewYear2027Overlay,
  triggerNewYear2027Fireworks,
} from "../components/NewYear2027Overlay";
import { TemplateCoverPreview } from "../components/TemplateCoverPreview";
import { useAuth } from "../context/AuthContext";
import { useWedding } from "../context/WeddingContext";
import {
  FULL_TEMPLATE_CATALOG,
  RETAIL_EXCLUSIVE_TEMPLATES,
} from "../data/templateCatalog";
import { apiClient } from "../services/apiClient";
import { TemplateItem } from "../types/wedding";
import { getLuxuryTemplateMeta } from "../utils/luxuryGalleryMeta";
import { usePageSeo } from "../utils/seo";

const AuthModal = lazy(() =>
  import("../components/AuthModal").then((m) => ({ default: m.AuthModal })),
);
const VipUpgradeModal = lazy(() =>
  import("../components/VipUpgradeModal").then((m) => ({
    default: m.VipUpgradeModal,
  })),
);

const LandingBackToTopButton: React.FC = React.memo(() => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 640;
      setVisible((prev) => (prev === next ? prev : next));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Lên đầu trang"
      title="Lên đầu trang"
      className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/85 bg-white/65 text-[#7A5E2B] shadow-[0_14px_32px_-8px_rgba(38,30,25,0.26)] backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 hover:border-[#C5A059] hover:bg-white/90 active:scale-95 sm:bottom-6 sm:right-6"
    >
      <ArrowUp className="h-4 w-4" aria-hidden="true" />
    </button>
  );
});

let studioPrefetched = false;
function prefetchStudioRoute() {
  if (studioPrefetched) return;
  studioPrefetched = true;
  void import("./CreateEditorPage");
}

const EDITORIAL_SERIF_STYLE = {
  fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
} as const;

const NY2027_ATMOSPHERE_PREF_KEY = "thiep2t_ny2027_atmosphere_static";
const NY2027_FW_SOUND_PREF_KEY = "thiep2t_ny2027_fw_sound_muted";

interface TestimonialItem {
  monogram: string;
  couple: string;
  eventMeta: string;
  templateTag: string;
  quote: string;
}

const COUPLE_TESTIMONIALS: TestimonialItem[] = [
  {
    monogram: "M·A",
    couple: "Minh Quân & Lan Anh",
    eventMeta: "Lễ Thành Hôn · TP. Hồ Chí Minh",
    templateTag: "Gói VIP Độc Bản",
    quote:
      "Khách mời mở link trên Zalo ai cũng khen hiệu ứng mở phong bì mượt và sang như thiệp in cao cấp. Phần cá nhân hóa tên từng vị khách giúp gia đình hai bên gửi thiệp cực kỳ trang trọng và nhanh gọn.",
  },
  {
    monogram: "H·T",
    couple: "Hoàng Huy & Thảo Vy",
    eventMeta: "Tiệc Cưới Sân Vườn · Đà Lạt",
    templateTag: "Thiệp Bán Lẻ Độc Bản",
    quote:
      "Mình tự sửa toàn bộ ảnh cưới, ngày Âm lịch và dán link Google Maps trên điện thoại chưa tới 10 phút. Nhạc nền mở lên rất êm trên iPhone, danh sách RSVP xuất Excel giúp đặt bàn tiệc chuẩn xác.",
  },
  {
    monogram: "Đ·N",
    couple: "Đức Anh & Ngọc Hân",
    eventMeta: "Lễ Vu Quy · Hà Nội",
    templateTag: "Mẫu Miễn Phí",
    quote:
      "Bất ngờ vì ngay cả các mẫu miễn phí cũng được trau chuốt rất tinh tế, có sẵn lì xì VietQR tách riêng hai họ và nút lưu ngày cưới vào lịch. Bạn bè ở xa gửi lời chúc phúc trên thiệp đọc rất ấm lòng.",
  },
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const { applyTemplateToDraft, isVip } = useWedding();
  const { user, isAuthenticated, logout } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [vipModalOpen, setVipModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"login" | "register">(
    "login",
  );
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [heroFocusIdx, setHeroFocusIdx] = useState(0);
  const [reviewIdx, setReviewIdx] = useState(0);
  const [atmosphereEnabled, setAtmosphereEnabled] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    try {
      return window.sessionStorage.getItem(NY2027_ATMOSPHERE_PREF_KEY) !== "1";
    } catch {
      return true;
    }
  });
  const [fireworkSoundEnabled, setFireworkSoundEnabled] = useState<boolean>(
    () => {
      if (typeof window === "undefined") return true;
      try {
        return window.sessionStorage.getItem(NY2027_FW_SOUND_PREF_KEY) !== "1";
      } catch {
        return true;
      }
    },
  );

  const handleToggleAtmosphere = () => {
    setAtmosphereEnabled((prev) => {
      const next = !prev;
      try {
        window.sessionStorage.setItem(
          NY2027_ATMOSPHERE_PREF_KEY,
          next ? "0" : "1",
        );
      } catch {
        // Ignore storage error
      }
      return next;
    });
  };

  const handleToggleFireworkSound = () => {
    setFireworkSoundEnabled((prev) => {
      const next = !prev;
      try {
        window.sessionStorage.setItem(
          NY2027_FW_SOUND_PREF_KEY,
          next ? "0" : "1",
        );
      } catch {
        // Ignore storage error
      }
      return next;
    });
  };

  usePageSeo({
    title: `Thiệp 2T — Luxury Wedding Gallery & Tạo Thiệp Cưới Online Đẹp, Miễn Phí (${FULL_TEMPLATE_CATALOG.length} Mẫu)`,
    description: `Khám phá showroom ${FULL_TEMPLATE_CATALOG.length} mẫu thiệp cưới online & thiệp bán lẻ độc bản tại Thiệp 2T (thiep2t.id.vn). 50+ kiểu mở thiệp nghệ thuật, 30 kiểu Album ảnh cưới 3D, tự đổi ngày Âm lịch, lưu lịch .ics, nhạc nền iOS, Google Maps, RSVP xuất Excel & hộp mừng cưới VietQR.`,
    canonicalPath: "/",
  });

  // Quietly wake Render backend on idle so Login/Publish responds fast when clicked
  useEffect(() => {
    apiClient.warmUp();
  }, []);

  const { freeTemplateCount, vipCatalogTemplateCount, retailTemplateCount } = useMemo(() => {
    const retailCount = FULL_TEMPLATE_CATALOG.filter(
      (tpl) => Boolean(tpl.isRetailExclusive || (tpl.retailPriceVnd && tpl.retailPriceVnd > 0))
    ).length;
    const freeCount = FULL_TEMPLATE_CATALOG.filter((tpl) => !tpl.isVip).length;
    return {
      freeTemplateCount: freeCount,
      vipCatalogTemplateCount: FULL_TEMPLATE_CATALOG.length - freeCount - retailCount,
      retailTemplateCount: retailCount,
    };
  }, []);

  const heroShowcaseTemplates = useMemo(
    () => FULL_TEMPLATE_CATALOG.slice(0, 3),
    [],
  );

  const activeHeroTemplate =
    heroShowcaseTemplates[heroFocusIdx] || heroShowcaseTemplates[0];
  const activeHeroMeta = activeHeroTemplate
    ? getLuxuryTemplateMeta(activeHeroTemplate)
    : null;

  const scrollToSection = (
    sectionId: string,
    e?: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
  ) => {
    if (e) e.preventDefault();
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    }
  };

  const handleUseTemplate = (tpl: TemplateItem) => {
    applyTemplateToDraft(tpl);
    navigate("/create");
  };

  const capabilityRibbon = [
    { icon: MailOpen, label: "50+ Kiểu mở thiệp chân thật" },
    { icon: Moon, label: "Tự đổi Âm lịch & Lưu .ics" },
    { icon: Music, label: "Nhạc nền vượt chặn iOS" },
    { icon: MapPin, label: "Google Maps 1 chạm" },
    { icon: QrCode, label: "Hộp mừng VietQR hai họ" },
    { icon: FileSpreadsheet, label: "RSVP & Lời chúc xuất Excel" },
  ];

  const featureCards = [
    {
      index: "01",
      icon: Layers,
      accent: "text-[#9A7432]",
      featured: true,
      title: `${FULL_TEMPLATE_CATALOG.length} Thiết Kế Thiệp Độc Bản`,
      desc: "Từ Hồng Phấn Màu Nước, Tờ Báo Cưới The Wedding Post, Truyền Thống Đỏ Son đến Nơ Lụa Tối Giản & Couture Bán Lẻ — chạm trực tiếp để sửa từng dòng chữ, ảnh cưới ngay trên điện thoại.",
      tag: `${freeTemplateCount} miễn phí · ${vipCatalogTemplateCount} VIP · ${retailTemplateCount} bán lẻ`,
    },
    {
      index: "02",
      icon: MailOpen,
      accent: "text-[#9E3B52]",
      featured: true,
      title: "50+ Kiểu Mở Thiệp Nghệ Thuật & 22+ Album 3D",
      desc: "Mở bìa thiệp giấy cotton, tháo nơ lụa organza, xé tem bưu thiếp, hoa sen nở rộ hay trượt cửa lễ đường êm ái — đi cùng album ảnh cưới 3D lật trang, đĩa than Vinyl và lưới tạp chí vừa vặn mọi khung ảnh.",
      tag: "Chuyển động 60fps · Hỗ trợ Reduced Motion",
    },
    {
      index: "03",
      icon: Moon,
      accent: "text-[#8C6A2D]",
      featured: false,
      title: "Tự Đổi Âm Lịch & Lưu Lịch .ics",
      desc: "Chọn ngày Dương lịch tự tính chuẩn Can Chi Âm lịch, kèm nút 1 chạm lưu thẳng ngày vui vào iPhone Calendar & Google Calendar.",
    },
    {
      index: "04",
      icon: MapPin,
      accent: "text-[#9E3B52]",
      featured: false,
      title: "Google Maps 1 Chạm & Nhạc Nền iOS",
      desc: "Dán trực tiếp link maps.app.goo.gl từ điện thoại và phát nhạc nền hôn lễ có lời mượt mà ngay khi khách chạm mở thiệp.",
    },
    {
      index: "05",
      icon: QrCode,
      accent: "text-[#8C6A2D]",
      featured: false,
      title: "Hộp Mừng Cưới VietQR Tinh Tế",
      desc: "Ẩn mã QR lịch sự bên trong phong bì quà tặng riêng biệt Nhà Trai & Nhà Gái — khách chạm mở nhẹ nhàng khi cần gửi lời chúc.",
    },
    {
      index: "06",
      icon: FileSpreadsheet,
      accent: "text-[#5A4B3D]",
      featured: false,
      title: "RSVP Thời Gian Thực & Xuất Excel",
      desc: "Thu thập xác nhận tham dự, số người đi cùng, sổ lời chúc phúc tức thì, xuất Excel (.xlsx) và tạo link mời riêng tên từng khách qua Zalo.",
    },
  ];

  const faqItems = [
    {
      q: "Tạo thiệp cưới online tại Thiệp 2T có miễn phí không?",
      a: `Có. Bạn có thể thiết kế và xuất bản thiệp cưới online hoàn toàn miễn phí với Gói Cơ Bản (${freeTemplateCount} mẫu miễn phí, tự đổi ngày Âm lịch, dán link Google Maps rút gọn, lưu lịch .ics, nhạc nền, RSVP và hộp mừng cưới VietQR). Nếu muốn mở khóa toàn bộ ${vipCatalogTemplateCount} mẫu VIP tiêu chuẩn, cá nhân hóa tên từng khách mời, xóa logo và xuất Excel không giới hạn, bạn có thể nâng cấp Gói VIP trọn đời chỉ 99.000đ (riêng ${retailTemplateCount} mẫu Thiệp Bán Lẻ Độc Bản 139K–349K được mua lẻ tách biệt).`,
    },
    {
      q: "Thiệp cưới điện tử có gắn mã QR mừng cưới (VietQR) và bản đồ Google Maps không?",
      a: "Có. Thiệp 2T tích hợp hộp mừng cưới VietQR tinh tế tách riêng Nhà Trai và Nhà Gái (hỗ trợ tạo mã QR ngân hàng tự động hoặc tải trực tiếp ảnh QR từ máy lên). Về bản đồ, bạn chỉ cần sao chép và dán thẳng link chia sẻ rút gọn từ ứng dụng Google Maps (maps.app.goo.gl/...) mà không cần nhập tọa độ.",
    },
    {
      q: "Khách mời mở thiệp trên iPhone có nghe được nhạc nền và lưu ngày cưới vào lịch không?",
      a: "Hoàn toàn được. Nhạc nền hôn lễ có lời được kích hoạt ngay khoảnh khắc khách chạm mở phong bì để vượt chặn Autoplay trên iOS Safari, kèm nút tắt/mở nhạc và tự động cuộn gọn gàng ở góc màn hình. Ngay dưới thời gian tiệc có sẵn nút Lưu vào lịch tương thích cả Google Calendar lẫn Apple Calendar (.ics).",
    },
    {
      q: "Làm sao gửi link thiệp cưới cá nhân hóa theo tên từng khách mời qua Zalo & Messenger?",
      a: 'Trong mục Cá nhân hóa khách mời tại Studio, bạn chỉ cần dán danh sách tên khách mời (mỗi dòng 1 khách). Hệ thống tự động tạo link riêng kèm lời mời sẵn và hiển thị trang trọng "Trân trọng kính mời [Tên khách]" ngay trên khung xem trước Zalo/Messenger, phong bì và đầu thiệp.',
    },
    {
      q: "Khách mời xác nhận tham dự (RSVP) và lời chúc phúc có xuất được ra file Excel không?",
      a: "Có. Mọi lượt xác nhận tham dự (họ tên, số điện thoại, số người đi cùng, khách Nhà Trai/Nhà Gái, ghi chú) và sổ lời chúc phúc đều cập nhật theo thời gian thực không cần tải lại trang và xuất ra file Excel (.xlsx) chuẩn chỉ với 1 chạm.",
    },
    {
      q: "Tôi có thể tự chỉnh sửa ảnh, chữ, kiểu Album 3D và ngày Âm lịch trên điện thoại không?",
      a: "Hoàn toàn được. Studio Thiệp 2T tối ưu trực tiếp cho điện thoại: chạm vào bất kỳ ảnh hay dòng chữ nào để sửa ngay, chọn 50+ kiểu mở thiệp & 22+ kiểu Album ảnh cưới 3D, tự động tính ngày Âm lịch và tải nhiều ảnh cưới cùng lúc.",
    },
  ];

  const activeReview = COUPLE_TESTIMONIALS[reviewIdx] || COUPLE_TESTIMONIALS[0];

  const handlePrevReview = () =>
    setReviewIdx(
      (prev) =>
        (prev - 1 + COUPLE_TESTIMONIALS.length) % COUPLE_TESTIMONIALS.length,
    );

  const handleNextReview = () =>
    setReviewIdx((prev) => (prev + 1) % COUPLE_TESTIMONIALS.length);

  return (
    <div className="relative min-h-[100dvh] overflow-x-clip text-[#231B16]">
      {/* FULL-VIEWPORT FIXED EDITORIAL SCENIC BACKDROP (Switched cleanly via ENABLE_NEW_YEAR_2027_THEME) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        style={{ transform: "translateZ(0)" }}
      >
        <img
          src={
            ENABLE_NEW_YEAR_2027_THEME
              ? "/images/landing-newyear-2027-bg.webp"
              : "/images/landing-wedding-venue-bg.webp"
          }
          alt=""
          fetchPriority="high"
          decoding="async"
          className="h-full w-full scale-[1.02] object-cover object-center brightness-[1.01] saturate-[1.02]"
        />
        {/* Soft Ivory & Warm Cream Scrim — lets festive New Year courtyard lanterns, blossoms & fireworks shine while keeping glass cards >= 4.5:1 contrast */}
        <div
          className={
            ENABLE_NEW_YEAR_2027_THEME
              ? "absolute inset-0 bg-gradient-to-b from-[#FAF3E9]/46 via-[#F7EEE5]/44 to-[#F3E8DE]/64"
              : "absolute inset-0 bg-gradient-to-b from-[#FAF6F0]/68 via-[#F7F1E8]/58 to-[#F4EDE4]/72"
          }
        />
        {ENABLE_NEW_YEAR_2027_THEME && (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_12%_10%,rgba(220,96,128,0.16)_0%,transparent_48%),radial-gradient(ellipse_at_88%_12%,rgba(206,158,64,0.18)_0%,transparent_48%),radial-gradient(ellipse_at_50%_0%,rgba(122,30,44,0.11)_0%,transparent_42%)]" />
        )}
      </div>

      {/* FULL-VIEWPORT REALISTIC 2027 FIREWORKS + FALLING PEACH PETALS + AUDIO ENGINE */}
      {ENABLE_NEW_YEAR_2027_THEME && (
        <NewYear2027Overlay
          enabled={atmosphereEnabled}
          soundEnabled={fireworkSoundEnabled}
          reducedMotion={Boolean(prefersReducedMotion)}
        />
      )}

      {/* COMPACT FLOATING "HAPPY NEW YEAR" MUSIC TOGGLE BUTTON (Bottom-left, iOS/Zalo-safe) */}
      {ENABLE_NEW_YEAR_2027_THEME && (
        <NewYear2027MusicButton reducedMotion={Boolean(prefersReducedMotion)} />
      )}

      {/* SMART VIETNAM-TIME NEW YEAR 2027 ANNOUNCEMENT / COUNTDOWN BAR (Dismissible -> sessionStorage) */}
      {ENABLE_NEW_YEAR_2027_THEME && (
        <NewYear2027Banner
          onExploreTemplates={(e) => scrollToSection("mau-thiep", e)}
        />
      )}

      {/* 1. LUMINOUS FROSTED GLASS NAVIGATION HEADER */}
      <header className="sticky top-0 z-40 border-b border-[#F2DFBA]/80 bg-[#FFFDF8]/62 shadow-[inset_0_1px_0_rgba(255,255,255,0.88),0_10px_30px_-14px_rgba(74,28,22,0.2)] backdrop-blur-2xl">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <BrandLogo />

          <nav
            aria-label="Điều hướng chính"
            className="hidden items-center gap-1 rounded-full border border-white/80 bg-white/55 p-1 text-xs font-medium text-[#4A3E35] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl md:flex"
          >
            <a
              href="#mau-thiep"
              onClick={(e) => scrollToSection("mau-thiep", e)}
              className="rounded-full px-3.5 py-1.5 transition hover:bg-white/80 hover:text-[#231B16]"
            >
              {FULL_TEMPLATE_CATALOG.length} Mẫu thiệp
            </a>
            <a
              href="#thiep-ban-le"
              onClick={(e) => scrollToSection("thiep-ban-le", e)}
              className="rounded-full px-3.5 py-1.5 font-semibold text-[#8A6627] transition hover:bg-white/80"
            >
              Thiệp bán lẻ
            </a>
            <a
              href="#tinh-nang"
              onClick={(e) => scrollToSection("tinh-nang", e)}
              className="rounded-full px-3.5 py-1.5 transition hover:bg-white/80 hover:text-[#231B16]"
            >
              Tính năng
            </a>
            <a
              href="#bang-gia"
              onClick={(e) => scrollToSection("bang-gia", e)}
              className="rounded-full px-3.5 py-1.5 transition hover:bg-white/80 hover:text-[#231B16]"
            >
              Bảng giá
            </a>
            <Link
              to="/thu-moi-facebook"
              className="rounded-full px-3.5 py-1.5 transition hover:bg-white/80 hover:text-[#8A6627]"
            >
              Thư mời FB
            </Link>
            <Link
              to={`/cuoi/${FULL_TEMPLATE_CATALOG[0]?.slug || "hoang-nam-minh-anh"}?mau=1`}
              className="rounded-full px-3.5 py-1.5 font-semibold text-[#8A6627] transition hover:bg-white/80"
            >
              Thiệp mẫu
            </Link>
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            {isAuthenticated && user ? (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/65 px-3 py-1.5 text-xs font-semibold text-[#231B16] backdrop-blur-xl transition hover:border-[#C5A059] hover:bg-white/90"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FAF7F2] text-[10px] font-bold text-[#8C6A2D] ring-1 ring-[#C5A059]/50">
                    {user.fullName.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[100px] truncate">
                    {user.fullName}
                  </span>
                  {isVip && (
                    <span className="rounded-full bg-[#C5A059] px-1.5 py-0.5 text-[9px] font-bold text-white">
                      VIP
                    </span>
                  )}
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="cursor-pointer rounded-full px-2.5 py-2 text-xs font-medium text-[#544639] transition hover:text-rose-700"
                >
                  Thoát
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthModalMode("login");
                  setAuthModalOpen(true);
                }}
                className="cursor-pointer rounded-full border border-white/80 bg-white/65 px-4 py-2 text-xs font-semibold text-[#231B16] backdrop-blur-xl transition hover:border-[#C5A059] hover:bg-white/90 hover:text-[#8C6A2D]"
              >
                Đăng nhập
              </button>
            )}

            <Link
              to="/create"
              onMouseEnter={prefetchStudioRoute}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold shadow-[0_10px_24px_-10px_rgba(62,24,28,0.45)] backdrop-blur-md transition active:scale-[0.98] ${
                ENABLE_NEW_YEAR_2027_THEME
                  ? "bg-[#7A1E2C] text-[#FAF6F0] hover:bg-[#641622]"
                  : "bg-[#1E1815] text-[#F5DFA9] hover:bg-[#312823]"
              }`}
            >
              <span>Tạo thiệp miễn phí</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 text-[#E5C886]"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <Link
              to="/create"
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold shadow-xs ${
                ENABLE_NEW_YEAR_2027_THEME
                  ? "bg-[#7A1E2C] text-[#FAF6F0]"
                  : "bg-[#1E1815] text-[#F5DFA9]"
              }`}
            >
              <Wand2 className="h-3.5 w-3.5 text-[#E5C886]" aria-hidden="true" />
              <span>Tạo thiệp</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/80 bg-white/65 text-[#231B16] backdrop-blur-xl"
              aria-label="Mở menu điều hướng"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Glass Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-white/70 bg-white/82 px-4 py-4 backdrop-blur-2xl md:hidden">
            <div className="flex flex-col gap-1 text-sm font-medium">
              <a
                href="#mau-thiep"
                onClick={(e) => {
                  setMobileMenuOpen(false);
                  scrollToSection("mau-thiep", e);
                }}
                className="rounded-xl px-3.5 py-2.5 text-[#261E19] hover:bg-white"
              >
                Kho {FULL_TEMPLATE_CATALOG.length} mẫu thiệp
              </a>
              <a
                href="#thiep-ban-le"
                onClick={(e) => {
                  setMobileMenuOpen(false);
                  scrollToSection("thiep-ban-le", e);
                }}
                className="rounded-xl px-3.5 py-2.5 font-semibold text-[#8C6A2D] hover:bg-white"
              >
                Thiệp Bán Lẻ Độc Bản
              </a>
              <a
                href="#tinh-nang"
                onClick={(e) => {
                  setMobileMenuOpen(false);
                  scrollToSection("tinh-nang", e);
                }}
                className="rounded-xl px-3.5 py-2.5 text-[#261E19] hover:bg-white"
              >
                Tính năng nổi bật
              </a>
              <a
                href="#bang-gia"
                onClick={(e) => {
                  setMobileMenuOpen(false);
                  scrollToSection("bang-gia", e);
                }}
                className="rounded-xl px-3.5 py-2.5 text-[#261E19] hover:bg-white"
              >
                Bảng giá
              </a>
              <Link
                to="/thu-moi-facebook"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-[#261E19] hover:bg-white"
              >
                Soạn thư mời đăng Facebook
              </Link>
              <Link
                to={`/cuoi/${FULL_TEMPLATE_CATALOG[0]?.slug || "hoang-nam-minh-anh"}?mau=1`}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3.5 py-2.5 font-semibold text-[#8C6A2D] hover:bg-white"
              >
                Xem thiệp mẫu trực tiếp
              </Link>
              {isAuthenticated && user ? (
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#E5DACB] bg-white text-xs font-semibold text-[#261E19]"
                  >
                    Thiệp của tôi
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="min-h-[44px] cursor-pointer rounded-full border border-rose-200 bg-white text-xs font-semibold text-rose-700"
                  >
                    Đăng xuất
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <Link
                    to="/auth?mode=login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#E5DACB] bg-white text-xs font-semibold text-[#261E19]"
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    to="/auth?mode=register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#C5A059] bg-white text-xs font-semibold text-[#8C6A2D]"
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
        {/* 2. EDITORIAL SPLIT-STAGE FROSTED GLASS HERO OVER SCENIC BACKDROP (100dvh-aware) */}
        <section className="relative flex min-h-[calc(100dvh-5.5rem)] items-center overflow-hidden bg-transparent pb-12 pt-10 sm:pb-16 sm:pt-14 lg:pb-20 lg:pt-16">
          {/* REAL PHOTOGRAPHED OVERHANGING NHẬT TÂN PEACH BLOSSOM BRANCHES & SILK LANTERNS (Top Canopy Frame) */}
          {ENABLE_NEW_YEAR_2027_THEME && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-[14] overflow-hidden"
              style={{ height: "420px" }}
            >
              {/* Left Overhanging Peach Branch */}
              <img
                src="/images/newyear-2027/peach-branch-left-rgba.webp"
                alt=""
                decoding="async"
                className="ny2027-branch-sway-left absolute -left-2 -top-2 w-[168px] select-none object-contain opacity-95 drop-shadow-[0_12px_20px_rgba(74,22,34,0.18)] sm:-left-1 sm:-top-1 sm:w-[270px] lg:w-[355px] xl:w-[410px]"
              />

              {/* Right Overhanging Peach Branch */}
              <img
                src="/images/newyear-2027/peach-branch-right-rgba.webp"
                alt=""
                decoding="async"
                className="ny2027-branch-sway-right absolute -right-2 -top-2 w-[168px] select-none object-contain opacity-95 drop-shadow-[0_12px_20px_rgba(74,22,34,0.18)] sm:-right-1 sm:-top-1 sm:w-[270px] lg:w-[355px] xl:w-[410px]"
              />

              {/* Hanging Palace Crimson Silk Lantern — Left */}
              <div className="ny2027-lantern-sway absolute left-2 top-0 hidden sm:block lg:left-7">
                <div className="pointer-events-none absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F5B952]/30 blur-xl" />
                <img
                  src="/images/newyear-2027/red-lantern-tassel-rgba.webp"
                  alt=""
                  decoding="async"
                  className="relative h-[120px] w-auto select-none object-contain drop-shadow-[0_12px_18px_rgba(92,18,28,0.28)] lg:h-[152px]"
                />
              </div>

              {/* Hanging Palace Crimson Silk Lantern — Right */}
              <div className="ny2027-lantern-sway-alt absolute right-2 top-0 hidden sm:block lg:right-7">
                <div className="pointer-events-none absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F5B952]/30 blur-xl" />
                <img
                  src="/images/newyear-2027/red-lantern-tassel-rgba.webp"
                  alt=""
                  decoding="async"
                  className="relative h-[112px] w-auto select-none object-contain drop-shadow-[0_12px_18px_rgba(92,18,28,0.28)] lg:h-[144px]"
                />
              </div>
            </div>
          )}

          <div className="relative z-20 mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
            {/* Festive Controls: Interactive Fireworks Trigger + Sound Toggle + Static/Motion Toggle */}
            {ENABLE_NEW_YEAR_2027_THEME && (
              <div className="mb-5 flex justify-center sm:mb-6">
                <NewYear2027AtmosphereToggle
                  enabled={atmosphereEnabled}
                  soundEnabled={fireworkSoundEnabled}
                  reducedMotion={Boolean(prefersReducedMotion)}
                  onToggle={handleToggleAtmosphere}
                  onToggleSound={handleToggleFireworkSound}
                  onTriggerFireworks={() => triggerNewYear2027Fireworks(7)}
                />
              </div>
            )}

            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
              {/* LEFT COLUMN: FROSTED GLASS EDITORIAL HERO CARD WITH CHAMPAGNE HAIRLINE FRAME */}
              <div
                className={`atelier-glass-surface relative rounded-[30px] border p-6 text-center sm:p-9 lg:col-span-6 lg:p-10 lg:text-left ${
                  ENABLE_NEW_YEAR_2027_THEME
                    ? "border-[#C8A25A]/55 bg-[#FFFBF6]/84"
                    : ""
                }`}
              >
                {ENABLE_NEW_YEAR_2027_THEME && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[8px] rounded-[23px] border border-[#C8A25A]/28"
                  />
                )}

                <div className="relative z-10">
                  <motion.div
                    initial={
                      prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.5,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={
                      ENABLE_NEW_YEAR_2027_THEME
                        ? "inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-[#C8A25A]/75 bg-gradient-to-r from-[#851E2E] via-[#7A1E2C] to-[#8E2233] px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#FAF6F0] shadow-[0_10px_24px_-12px_rgba(122,30,44,0.6),inset_0_0_0_1px_rgba(244,214,146,0.28)] sm:text-[10.5px] sm:tracking-[0.18em]"
                        : "inline-flex items-center gap-2 rounded-full border border-[#DFD2BE] bg-white/82 px-3.5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#8C6A2D] shadow-2xs backdrop-blur-md"
                    }
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0"
                    >
                      <path
                        d="M12 2.4C13.8 2.4 14.9 4.5 14 6.5C15.9 5.3 18.2 6.1 18.7 7.8C19.3 9.5 17.8 11.4 15.8 11.6C17.7 12.6 18 15 16.8 16.4C15.6 17.8 13.4 17.4 12.2 15.8C11.1 17.6 8.8 18 7.5 16.6C6.2 15.2 6.6 12.8 8.3 11.7C6.3 11.4 4.8 9.6 5.4 7.8C5.9 6.1 8.2 5.4 10.1 6.5C9.2 4.5 10.2 2.4 12 2.4Z"
                        fill={ENABLE_NEW_YEAR_2027_THEME ? "#F7B5C8" : "#C8A25A"}
                        stroke={ENABLE_NEW_YEAR_2027_THEME ? "#F2D492" : "#B58E47"}
                        strokeWidth="0.9"
                      />
                      <circle cx="12" cy="11.2" r="1.9" fill="#F6DF9C" />
                    </svg>
                    <span className="leading-[1.35]">
                      {ENABLE_NEW_YEAR_2027_THEME
                        ? "Chúc Mừng Năm Mới 2027 · Xuân Khởi Đầu Mùa Cưới"
                        : "Thiệp 2T · Bridal Wedding Atelier"}
                    </span>
                  </motion.div>

                  <motion.h1
                    style={EDITORIAL_SERIF_STYLE}
                    initial={
                      prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.62,
                      delay: 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="mt-5 text-[2.25rem] font-semibold leading-[1.3] tracking-tight text-[#211914] sm:text-[3.25rem] sm:leading-[1.24] lg:text-[3.8rem] lg:leading-[1.22]"
                  >
                    Mỗi Tấm Thiệp Là Một{" "}
                    <span className="bridal-foil-text block py-0.5 font-medium italic">
                      Kiệt Tác Hạnh Phúc
                    </span>
                  </motion.h1>

                  <motion.p
                    initial={
                      prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.56,
                      delay: 0.18,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="mx-auto mt-4 max-w-xl text-sm leading-[1.55] text-[#43372E] sm:text-base lg:mx-0"
                  >
                    Tự tay thiết kế thiệp cưới online sang trọng ngay trên điện
                    thoại — mở phong bì chân thật, nhạc nền mượt trên iPhone, tự
                    đổi ngày Âm lịch, Google Maps 1 chạm, hộp mừng VietQR &amp;
                    xuất danh sách RSVP ra Excel.
                  </motion.p>

                  {/* Primary & Secondary Editorial Actions */}
                  <motion.div
                    initial={
                      prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.55,
                      delay: 0.28,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start"
                  >
                    <a
                      href="#mau-thiep"
                      onClick={(e) => scrollToSection("mau-thiep", e)}
                      className={`group inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-full px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] transition duration-200 hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A25A] sm:text-[13px] ${
                        ENABLE_NEW_YEAR_2027_THEME
                          ? "ny2027-cta-shimmer border border-[#C8A25A]/45 bg-[#7A1E2C] text-[#FAF6F0] shadow-[0_14px_30px_-14px_rgba(122,30,44,0.55)] hover:bg-[#641622]"
                          : "bg-[#1E1815] text-[#FAF6F0] shadow-[0_14px_30px_-14px_rgba(30,24,21,0.45)] hover:bg-[#312823]"
                      }`}
                    >
                      <span>Khám phá bộ sưu tập</span>
                      <ArrowRight
                        className="h-4 w-4 text-[#E8CF96] transition-transform duration-300 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </a>

                    <Link
                      to="/create"
                      onMouseEnter={prefetchStudioRoute}
                      onFocus={prefetchStudioRoute}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#C8A25A] bg-[#FAF6F0]/90 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#231B16] shadow-2xs backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:border-[#B58E47] hover:bg-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A25A] sm:text-[13px]"
                    >
                      <Wand2
                        className="h-4 w-4 text-[#B58E47]"
                        aria-hidden="true"
                      />
                      <span>Tạo thiệp miễn phí</span>
                    </Link>
                  </motion.div>

                  {/* Clean 3-Column Editorial Metrics Hairline Bar (Real Catalog Numbers Only) */}
                  <motion.div
                    initial={
                      prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.55,
                      delay: 0.38,
                    }}
                    className="mx-auto mt-8 grid max-w-lg grid-cols-3 divide-x divide-[#C8A25A]/35 border-t border-[#C8A25A]/35 pt-5 text-center lg:mx-0 lg:text-left"
                  >
                  <div className="pr-3">
                    <p
                      style={EDITORIAL_SERIF_STYLE}
                      className="text-2xl font-semibold text-[#211914] sm:text-3xl"
                    >
                      {FULL_TEMPLATE_CATALOG.length}+
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-[#544639]">
                      Mẫu thiệp độc bản
                    </p>
                  </div>
                  <div className="px-3 sm:px-5">
                    <p
                      style={EDITORIAL_SERIF_STYLE}
                      className="text-2xl font-semibold text-[#211914] sm:text-3xl"
                    >
                      {freeTemplateCount}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-[#544639]">
                      Mẫu dùng miễn phí
                    </p>
                  </div>
                  <div className="pl-3 sm:pl-5">
                    <p
                      style={EDITORIAL_SERIF_STYLE}
                      className="text-2xl font-semibold text-[#846022] sm:text-3xl"
                    >
                      5 phút
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-[#544639]">
                      Hoàn thiện &amp; gửi Zalo
                    </p>
                  </div>
                </motion.div>
                </div>
              </div>

              {/* RIGHT COLUMN: LIVE INTERACTIVE 3-INVITATION CRYSTAL GLASS PEDESTAL */}
              <motion.div
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.7,
                  delay: 0.16,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative lg:col-span-6"
              >
                <div className="relative mx-auto max-w-[540px]">
                  {/* Luminous Translucent Frosted-Glass Arch Pedestal */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-6 bottom-8 top-4 rounded-t-[240px] rounded-b-[28px] border border-white/85 bg-white/38 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_32px_70px_-28px_rgba(38,30,25,0.28)] backdrop-blur-2xl"
                  />

                  {/* Interactive 3-Card Fanned Live Invitation Stage */}
                  <div className="relative flex h-[365px] items-center justify-center sm:h-[430px]">
                    {heroShowcaseTemplates.map((tpl, idx) => {
                      const totalHero = heroShowcaseTemplates.length;
                      // Compute relative slot: -1 (left), 0 (center), +1 (right)
                      let rel = idx - heroFocusIdx;
                      if (rel > 1) rel -= totalHero;
                      if (rel < -1) rel += totalHero;
                      const isCenter = rel === 0;

                      const xOffset =
                        rel === 0 ? 0 : rel < 0 ? -128 : 128;
                      const yOffset = rel === 0 ? -8 : 18;
                      const rotateDeg = rel === 0 ? 0 : rel < 0 ? -7 : 7;
                      const scaleVal = rel === 0 ? 1 : 0.84;

                      return (
                        <motion.button
                          key={tpl.id}
                          type="button"
                          onClick={() => {
                            if (isCenter) {
                              navigate(`/cuoi/${tpl.slug}?mau=1`);
                            } else {
                              setHeroFocusIdx(idx);
                            }
                          }}
                          animate={{
                            x: xOffset,
                            y: yOffset,
                            rotate: prefersReducedMotion ? 0 : rotateDeg,
                            scale: scaleVal,
                            opacity: isCenter ? 1 : 0.82,
                          }}
                          transition={
                            prefersReducedMotion
                              ? { duration: 0.01 }
                              : {
                                  duration: 0.48,
                                  ease: [0.22, 1, 0.36, 1],
                                }
                          }
                          style={{
                            zIndex: isCenter ? 30 : 15,
                          }}
                          aria-label={
                            isCenter
                              ? `Xem trực tiếp mẫu ${tpl.name}`
                              : `Chọn xem trước mẫu ${tpl.name}`
                          }
                          className={`group absolute w-[195px] cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A059] sm:w-[232px] ${
                            isCenter ? "drop-shadow-[0_26px_42px_rgba(38,30,25,0.26)]" : "drop-shadow-[0_14px_26px_rgba(38,30,25,0.14)]"
                          }`}
                        >
                          <div
                            className={`overflow-hidden rounded-[20px] bg-white p-2 transition-colors duration-300 ${
                              isCenter
                                ? "border-2 border-[#C5A059]/90"
                                : "border border-[#E5DACB] hover:border-[#C5A059]/70"
                            }`}
                          >
                            <div className="relative aspect-[9/13] overflow-hidden rounded-[13px] bg-[#FAF7F2]">
                              <TemplateCoverPreview
                                template={tpl}
                                compact
                                hideBadge
                              />
                              {isCenter && (
                                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-[#1E1815]/68 via-[#1E1815]/15 to-transparent pb-3 pt-8 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                                  <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1 text-[10.5px] font-semibold text-[#1E1815] shadow-sm">
                                    <Eye
                                      className="h-3 w-3 text-[#A47E35]"
                                      aria-hidden="true"
                                    />
                                    Xem thiệp thật
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        </motion.button>
                      );
                    })}

                    {/* REAL PHOTOGRAPHED POTTED VIETNAMESE PEACH BLOSSOM TREE (CÂY ĐÀO THẾ NHẬT TÂN) FLANKING HERO STAGE */}
                    {ENABLE_NEW_YEAR_2027_THEME && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-4 bottom-2 z-[22] sm:-right-8 sm:bottom-3 lg:-right-10"
                      >
                        <div className="pointer-events-none absolute bottom-1 left-1/2 h-4 w-24 -translate-x-1/2 rounded-full bg-[#5A2029]/18 blur-md" />
                        <img
                          src="/images/newyear-2027/peach-blossom-tree-rgba.webp"
                          alt=""
                          decoding="async"
                          className="ny2027-tree-breathe relative h-[154px] w-auto select-none object-contain drop-shadow-[0_14px_24px_rgba(68,24,32,0.22)] sm:h-[218px] lg:h-[248px]"
                        />
                      </div>
                    )}

                    {/* Floating Clean Editorial Micro-Tag (Top Left) */}
                    <div className="pointer-events-none absolute left-2 top-6 z-40 hidden items-center gap-2 rounded-full border border-white/85 bg-white/78 px-3.5 py-1.5 text-[11px] font-semibold text-[#231B16] shadow-[0_12px_28px_-12px_rgba(38,30,25,0.25)] backdrop-blur-xl sm:inline-flex">
                      <span className="h-2 w-2 rounded-full bg-[#C5A059]" />
                      <span>
                        {activeHeroTemplate?.retailPriceVnd
                          ? "Thiết kế riêng • Bán lẻ"
                          : activeHeroTemplate?.isVip
                            ? "Tuyển chọn • Gói VIP"
                            : "Mới nhất • Miễn phí"}
                      </span>
                    </div>

                    {/* Floating Clean Feature Tag (Moved to Bottom Left when New Year 2027 Peach Tree occupies Bottom Right) */}
                    <div
                      className={`pointer-events-none absolute z-40 hidden items-center gap-1.5 rounded-full border border-[#DFC07D]/45 bg-[#1E1815]/84 px-3.5 py-1.5 text-[11px] font-semibold text-[#F5DFA9] shadow-[0_14px_30px_-10px_rgba(30,24,21,0.45)] backdrop-blur-xl sm:inline-flex ${
                        ENABLE_NEW_YEAR_2027_THEME
                          ? "bottom-11 left-1"
                          : "bottom-12 right-1"
                      }`}
                    >
                      <Music
                        className="h-3.5 w-3.5 text-[#DFC07D]"
                        aria-hidden="true"
                      />
                      <span>Nhạc nền iOS &amp; VietQR</span>
                    </div>
                  </div>

                  {/* Active Hero Template Caption + Switcher Bar */}
                  {activeHeroTemplate && (
                    <div className="atelier-glass-surface relative z-30 mx-auto -mt-2 flex max-w-[440px] flex-col items-center justify-between gap-3 rounded-2xl border px-4 py-3 sm:flex-row">
                      <div className="min-w-0 text-center sm:text-left">
                        <div className="flex items-center justify-center gap-2 sm:justify-start">
                          <span className="font-mono text-[10px] font-bold tracking-wider text-[#8C6A2D]">
                            {activeHeroMeta?.code || "T2T-001"}
                          </span>
                          <span className="rounded-full border border-[#E6DAC7] bg-[#FAF7F2] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-[#261E19]">
                            {activeHeroTemplate.isVip ? "VIP" : "FREE"}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate font-serif text-sm font-semibold text-[#261E19]">
                          {activeHeroTemplate.name.split("—")[0].trim()}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <div
                          className="flex items-center gap-1"
                          role="tablist"
                          aria-label="Chọn mẫu nổi bật"
                        >
                          {heroShowcaseTemplates.map((tpl, idx) => (
                            <button
                              key={tpl.id}
                              type="button"
                              role="tab"
                              aria-selected={heroFocusIdx === idx}
                              aria-label={`Xem mẫu ${tpl.name}`}
                              onClick={() => setHeroFocusIdx(idx)}
                              className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                                heroFocusIdx === idx
                                  ? "w-5 bg-[#C5A059]"
                                  : "w-2 bg-[#DFD3C1] hover:bg-[#8C6A2D]"
                              }`}
                            />
                          ))}
                        </div>

                        <Link
                          to={`/cuoi/${activeHeroTemplate.slug}?mau=1`}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#DFD2BE] bg-[#FAF7F2] px-3 py-1.5 text-[11px] font-semibold text-[#261E19] transition hover:border-[#C5A059] hover:bg-white"
                        >
                          <Eye
                            className="h-3 w-3 text-[#8C6A2D]"
                            aria-hidden="true"
                          />
                          <span>Xem</span>
                        </Link>

                        <button
                          type="button"
                          onMouseEnter={prefetchStudioRoute}
                          onClick={() => handleUseTemplate(activeHeroTemplate)}
                          className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-full bg-[#1E1815] px-3 py-1.5 text-[11px] font-semibold text-[#F5DFA9] transition hover:bg-[#312823]"
                        >
                          <span>Dùng mẫu</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 3. REFINED FROSTED-GLASS CAPABILITY HAIRLINE RIBBON */}
        <section
          aria-label="Điểm nổi bật của Thiệp 2T"
          className="border-y border-white/70 bg-white/48 py-4 backdrop-blur-xl"
        >
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 lg:grid-cols-6">
              {capabilityRibbon.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-center justify-center gap-2 text-center lg:justify-start lg:text-left"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/78 text-[#967028] ring-1 ring-white/90 shadow-2xs">
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="text-[11.5px] font-semibold text-[#2A211B]">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3B. EDITORIAL NEW YEAR 2027 COTTON-PAPER GREETING CARD FOR COUPLES */}
        {ENABLE_NEW_YEAR_2027_THEME && (
          <NewYear2027GreetingCard
            onExploreTemplates={(e) => scrollToSection("mau-thiep", e)}
          />
        )}

        {/* 4. DEDICATED RETAIL COUTURE SHOWCASE (BESPOKE INDIVIDUAL EDITIONS) */}
        <RetailBespokeShowcase
          onUseTemplate={handleUseTemplate}
          onPrefetchStudio={prefetchStudioRoute}
        />

        {/* 5. THE WEDDING ATELIER — 3D EDITORIAL GALLERY + ALL TEMPLATES GRID */}
        <Atelier3DEditorialGallery
          onUseTemplate={handleUseTemplate}
          onPrefetchStudio={prefetchStudioRoute}
        />

        {/* 6. ARCHITECTURAL FROSTED-GLASS FEATURE BENTO + 3-STEP JOURNEY + FACEBOOK COMPOSER */}
        <section
          id="tinh-nang"
          className="border-t border-white/60 bg-transparent py-16 sm:py-24"
        >
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={
                prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }
              }
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.55,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex flex-col items-center justify-between gap-4 text-center md:flex-row md:items-end md:text-left"
            >
              <div className="max-w-2xl">
                <p className="inline-flex rounded-full border border-white/80 bg-white/60 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.26em] text-[#846022] backdrop-blur-md">
                  TRẢI NGHIỆM CHẾ TÁC TOÀN DIỆN
                </p>
                <h2
                  style={EDITORIAL_SERIF_STYLE}
                  className="mt-2.5 text-3xl font-semibold tracking-tight text-[#211914] drop-shadow-[0_1px_12px_rgba(255,255,255,0.7)] sm:text-4xl lg:text-[2.75rem]"
                >
                  Đầy Đủ Tiện Ích Cho Ngày Trọng Đại
                </h2>
              </div>
              <p className="max-w-md rounded-2xl border border-white/70 bg-white/48 px-4 py-3 text-sm leading-relaxed text-[#3E322A] backdrop-blur-lg">
                Mọi tính năng được tinh giản đến từng thao tác chạm — dâu rể dễ
                dàng tự hoàn thiện và khách mời mở thiệp mượt mà trên mọi thiết
                bị.
              </p>
            </motion.div>

            {/* Asymmetric Architectural 12-Col Glass Bento Grid */}
            <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-12">
              {featureCards.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.title}
                    className={`group flex flex-col justify-between rounded-[24px] border p-6 transition duration-300 hover:-translate-y-0.5 hover:border-[#C5A059] sm:p-7 ${
                      item.featured
                        ? "atelier-glass-surface hover:bg-white/78 md:col-span-6"
                        : "atelier-glass-subtle hover:bg-white/74 md:col-span-6 lg:col-span-3"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/90 bg-white/78 shadow-2xs">
                          <Icon
                            className={`h-5 w-5 ${item.accent}`}
                            aria-hidden="true"
                          />
                        </div>
                        <span className="font-mono text-xs font-semibold tracking-widest text-[#8C6D3F]">
                          {item.index}
                        </span>
                      </div>

                      <h3
                        style={EDITORIAL_SERIF_STYLE}
                        className={`mt-5 font-semibold leading-snug text-[#211914] ${
                          item.featured ? "text-2xl sm:text-[26px]" : "text-xl"
                        }`}
                      >
                        {item.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#43372E] sm:text-[13.5px]">
                        {item.desc}
                      </p>
                    </div>

                    {item.tag && (
                      <div className="mt-5 border-t border-white/75 pt-3.5">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#846022]">
                          <Sparkles
                            className="h-3 w-3 text-[#C5A059]"
                            aria-hidden="true"
                          />
                          {item.tag}
                        </span>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>

            {/* 3-Step Journey + Smoked Obsidian Glass Facebook Invite Spotlight */}
            <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="atelier-glass-surface rounded-[24px] border p-6 sm:p-8 lg:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#846022]">
                      QUY TRÌNH TINH GỌN
                    </p>
                    <h3
                      style={EDITORIAL_SERIF_STYLE}
                      className="mt-1 text-2xl font-semibold text-[#211914] sm:text-[28px]"
                    >
                      Chỉ 3 Bước Gửi Trọn Thiệp Hồng
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/85 bg-white/72 px-3 py-1 text-[11px] font-semibold text-[#4B3D32]">
                    <ShieldCheck
                      className="h-3.5 w-3.5 text-[#B89047]"
                      aria-hidden="true"
                    />
                    <span>Chỉnh sửa trực tiếp trên điện thoại</span>
                  </span>
                </div>

                <ol className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {[
                    {
                      step: "01",
                      title: "Chọn Mẫu & Đổi Ảnh",
                      desc: `Chọn 1 trong ${FULL_TEMPLATE_CATALOG.length} mẫu độc bản, tải ảnh cưới & thay cả bộ album cùng lúc.`,
                    },
                    {
                      step: "02",
                      title: "Điền Thông Tin Nhanh",
                      desc: "Tự đổi ngày Âm lịch, dán link Google Maps rút gọn, chọn nhạc nền & bật hộp mừng VietQR.",
                    },
                    {
                      step: "03",
                      title: "Xuất Bản & Gửi Zalo",
                      desc: "Gửi link hiển thị sắc nét trên Zalo/Messenger, theo dõi RSVP & xuất Excel chỉ với 1 chạm.",
                    },
                  ].map((s) => (
                    <li
                      key={s.step}
                      className="rounded-2xl border border-white/85 bg-white/70 p-4 shadow-2xs backdrop-blur-md"
                    >
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#1E1815] font-mono text-[11px] font-bold text-[#F5DFA9]">
                        {s.step}
                      </span>
                      <p className="mt-3 font-serif text-base font-semibold text-[#211914]">
                        {s.title}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#43372E]">
                        {s.desc}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="atelier-glass-dark flex flex-col justify-between rounded-[24px] border border-[#DFC07D]/45 p-6 text-[#FAF7F2] sm:p-8 lg:col-span-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A059]/40 bg-white/8 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#F2D99B]">
                    <Share2
                      className="h-3 w-3 text-[#DFC07D]"
                      aria-hidden="true"
                    />
                    <span>Công cụ miễn phí</span>
                  </span>
                  <h3
                    style={EDITORIAL_SERIF_STYLE}
                    className="mt-4 text-2xl font-semibold leading-snug text-white sm:text-[27px]"
                  >
                    Soạn Thư Mời Cưới Đăng Facebook &amp; Zalo
                  </h3>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#D8CEC0] sm:text-[13px]">
                    Tự động tạo đoạn lời mời trang trọng, ấm áp hoặc trẻ trung
                    kèm ngày Âm lịch, địa điểm &amp; gắn sẵn đường dẫn thiệp
                    online của hai bạn.
                  </p>
                </div>
                <Link
                  to="/thu-moi-facebook"
                  className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D5B269] to-[#B78F42] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#1E1815] shadow-md transition hover:brightness-105"
                >
                  <span>Soạn thư mời miễn phí</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 7. EDITORIAL FROSTED-GLASS COUPLE REFLECTIONS */}
        <section
          aria-label="Cảm nhận từ các cặp đôi"
          className="border-t border-white/60 bg-transparent py-16 sm:py-20"
        >
          <div className="mx-auto max-w-[1100px] px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:items-end sm:text-left">
              <div>
                <p className="inline-flex rounded-full border border-white/80 bg-white/60 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.26em] text-[#846022] backdrop-blur-md">
                  NHẬT KÝ HẠNH PHÚC
                </p>
                <h2
                  style={EDITORIAL_SERIF_STYLE}
                  className="mt-2 text-3xl font-semibold text-[#211914] drop-shadow-[0_1px_12px_rgba(255,255,255,0.7)] sm:text-4xl"
                >
                  Cảm Nhận Từ Các Cặp Đôi
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <span
                  aria-live="polite"
                  className="mr-2 rounded-full border border-white/75 bg-white/58 px-3 py-1 font-mono text-xs font-semibold text-[#4B3D32] backdrop-blur-md"
                >
                  0{reviewIdx + 1} / 0{COUPLE_TESTIMONIALS.length}
                </span>
                <button
                  type="button"
                  onClick={handlePrevReview}
                  aria-label="Xem cảm nhận trước"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/85 bg-white/68 text-[#231B16] backdrop-blur-xl transition hover:border-[#C5A059] hover:bg-white hover:text-[#8C6A2D]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleNextReview}
                  aria-label="Xem cảm nhận tiếp theo"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/85 bg-white/68 text-[#231B16] backdrop-blur-xl transition hover:border-[#C5A059] hover:bg-white hover:text-[#8C6A2D]"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* Highlighted Editorial Frosted Quote Card */}
              <div className="atelier-glass-surface flex flex-col justify-between rounded-[26px] border p-7 sm:p-9 lg:col-span-8">
                <div>
                  <div
                    className="flex items-center gap-1 text-[#C5A059]"
                    aria-label="Đánh giá 5 trên 5 sao"
                  >
                    {[0, 1, 2, 3, 4].map((starIdx) => (
                      <Star
                        key={starIdx}
                        className="h-4 w-4 fill-[#C5A059]"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <blockquote
                    style={EDITORIAL_SERIF_STYLE}
                    className="mt-5 text-2xl font-medium italic leading-relaxed text-[#211914] sm:text-[26px]"
                  >
                    “{activeReview.quote}”
                  </blockquote>
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/75 pt-5">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C5A059]/60 bg-white/80 font-serif text-xs font-bold tracking-wider text-[#8C6A2D]">
                      {activeReview.monogram}
                    </div>
                    <div>
                      <p className="font-serif text-base font-semibold text-[#211914]">
                        {activeReview.couple}
                      </p>
                      <p className="text-xs text-[#4B3D32]">
                        {activeReview.eventMeta}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-white/85 bg-white/75 px-3 py-1 text-[11px] font-semibold text-[#846022]">
                    {activeReview.templateTag}
                  </span>
                </div>
              </div>

              {/* Quick Selector Cards for All 3 Stories */}
              <div className="flex flex-col gap-3 lg:col-span-4">
                {COUPLE_TESTIMONIALS.map((item, idx) => {
                  const isCurrent = idx === reviewIdx;
                  return (
                    <button
                      key={item.couple}
                      type="button"
                      onClick={() => setReviewIdx(idx)}
                      aria-pressed={isCurrent}
                      className={`flex flex-1 cursor-pointer items-center gap-3.5 rounded-2xl border p-4 text-left backdrop-blur-xl transition ${
                        isCurrent
                          ? "border-[#C5A059] bg-white/78 shadow-md"
                          : "border-white/75 bg-white/46 hover:border-[#C5A059]/70 hover:bg-white/68"
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-serif text-[11px] font-bold ${
                          isCurrent
                            ? "bg-[#1E1815] text-[#F5DFA9]"
                            : "border border-white/85 bg-white/75 text-[#5E4E3F]"
                        }`}
                      >
                        {item.monogram}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-serif text-sm font-semibold text-[#211914]">
                          {item.couple}
                        </p>
                        <p className="truncate text-[11.5px] text-[#4B3D32]">
                          {item.eventMeta}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 8. TRANSPARENT HAUTE-COUTURE PRICING SECTION */}
        <section
          id="bang-gia"
          className="border-t border-white/60 bg-transparent py-16 sm:py-24"
        >
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={
                prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }
              }
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.55,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mx-auto max-w-2xl text-center"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/85 bg-white/65 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#846022] backdrop-blur-md">
                <Crown className="h-3 w-3 text-[#C5A059]" aria-hidden="true" />
                <span>Chi Phí Minh Bạch</span>
              </span>
              <h2
                style={EDITORIAL_SERIF_STYLE}
                className="mt-3 text-3xl font-semibold text-[#211914] drop-shadow-[0_1px_12px_rgba(255,255,255,0.7)] sm:text-4xl lg:text-[2.75rem]"
              >
                Thanh Toán Một Lần — Dùng Trọn Đời
              </h2>
              <p className="mt-2.5 text-sm font-medium text-[#3E322A]">
                Thiết kế thử thoải mái hoàn toàn miễn phí. Chỉ nâng cấp VIP khi
                bạn muốn mở khóa toàn bộ đặc quyền cao cấp.
              </p>
            </motion.div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Free Plan — Frosted Crystal Glass Stationery Card */}
              <div className="atelier-glass-surface flex flex-col justify-between rounded-[28px] border p-7 sm:p-8">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3
                      style={EDITORIAL_SERIF_STYLE}
                      className="text-2xl font-semibold text-[#211914] sm:text-[28px]"
                    >
                      Gói Cơ Bản
                    </h3>
                    <span className="rounded-full border border-white/85 bg-white/75 px-3 py-1 text-xs font-semibold text-[#4B3D32]">
                      Miễn phí
                    </span>
                  </div>
                  <div className="mt-4 flex items-baseline gap-1.5">
                    <span className="font-serif text-4xl font-semibold text-[#211914] sm:text-[44px]">
                      0đ
                    </span>
                    <span className="text-xs font-medium text-[#544639]">
                      / trọn đời
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#43372E] sm:text-[13px]">
                    Đầy đủ tính năng cốt lõi để tạo và gửi thiệp cưới online đẹp
                    mắt ngay hôm nay.
                  </p>

                  <ul className="mt-6 space-y-3 border-t border-white/80 pt-6 text-sm text-[#211914]">
                    {[
                      `Sử dụng miễn phí ${freeTemplateCount} mẫu thiệp cưới & sinh nhật tinh tế`,
                      "Tự đổi Âm lịch, dán link Google Maps rút gọn & nút Lưu lịch .ics",
                      "Kho nhạc hôn lễ có lời vượt chặn iOS Safari & tối đa 6 ảnh album",
                      "Hộp mừng cưới VietQR hai họ & xác nhận RSVP cơ bản (50 lượt)",
                      'Hiển thị dòng chữ ký nhỏ "Bản Miễn Phí — Thiệp 2T"',
                    ].map((line) => (
                      <li key={line} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#B89047]"
                          aria-hidden="true"
                        />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 space-y-2.5">
                  <Link
                    to="/create"
                    onMouseEnter={prefetchStudioRoute}
                    className="inline-flex min-h-[46px] w-full items-center justify-center rounded-full border border-[#C5A059] bg-white/78 py-3 text-sm font-semibold text-[#211914] backdrop-blur-md transition hover:bg-white"
                  >
                    Bắt đầu miễn phí
                  </Link>
                  <Link
                    to={`/cuoi/${
                      FULL_TEMPLATE_CATALOG.find(
                        (tpl) => !tpl.isVip && !(tpl.retailPriceVnd && tpl.retailPriceVnd > 0)
                      )?.slug || "hoang-nam-minh-anh"
                    }?tier=free&mau=1`}
                    className="inline-flex w-full items-center justify-center gap-1.5 py-1 text-xs font-semibold text-[#4B3D32] underline-offset-4 hover:text-[#211914] hover:underline"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Xem thử Thiệp Free</span>
                  </Link>
                </div>
              </div>

              {/* VIP Plan — Smoked Espresso Glass & Champagne Gold Foil Card */}
              <div className="atelier-glass-dark relative flex flex-col justify-between overflow-hidden rounded-[28px] border-2 border-[#D4B063]/85 p-7 text-[#FAF7F2] sm:p-8">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(201,164,92,0.22)_0%,transparent_70%)]"
                />

                <div className="relative z-10">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3
                      style={EDITORIAL_SERIF_STYLE}
                      className="text-2xl font-semibold text-white sm:text-[28px]"
                    >
                      Gói VIP Độc Bản
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#D5B269] to-[#B78F42] px-3 py-1 text-[11px] font-bold text-[#1E1815] shadow-sm">
                      <Crown className="h-3.5 w-3.5" aria-hidden="true" />{" "}
                      Khuyên dùng
                    </span>
                  </div>
                  <div className="mt-4 flex items-baseline gap-2.5">
                    <span className="font-serif text-4xl font-semibold text-[#F2D99B] sm:text-[44px]">
                      99.000đ
                    </span>
                    <span className="text-xs text-[#9C8D7B] line-through">
                      169.000đ
                    </span>
                    <span className="text-xs font-medium text-[#D2C5B4]">
                      / trọn đời
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#D8CEC0] sm:text-[13px]">
                    Mở khóa toàn bộ bộ sưu tập VIP, cá nhân hóa tên từng vị
                    khách &amp; quyền lợi không giới hạn.
                  </p>

                  <ul className="mt-6 space-y-3 border-t border-white/12 pt-6 text-sm text-[#F4EFE7]">
                    {[
                      `Mở khóa toàn bộ ${vipCatalogTemplateCount} mẫu VIP tiêu chuẩn (tổng ${freeTemplateCount + vipCatalogTemplateCount} mẫu, không gồm ${retailTemplateCount} mẫu Bán lẻ 139K–349K)`,
                      "Cá nhân hóa tên từng khách mời trên link Zalo/Messenger, phong bì & đầu thiệp",
                      "Nhúng Video Pre-Wedding HD, Bảng màu Dress Code & hiệu ứng rơi độc quyền",
                      "Khóa thiệp bằng Mã PIN + Xóa hoàn toàn logo Thiệp 2T + Tải MP3 riêng",
                      "Không giới hạn ảnh HD, RSVP, lời chúc phúc & xuất file Excel (.xlsx) 1 chạm",
                    ].map((line) => (
                      <li key={line} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#DFC07D]"
                          aria-hidden="true"
                        />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="relative z-10 mt-7 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (isVip) {
                        navigate("/create");
                      } else {
                        setVipModalOpen(true);
                      }
                    }}
                    className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D5B269] to-[#B78F42] py-3 text-sm font-bold text-[#1E1815] shadow-[0_14px_28px_-10px_rgba(201,164,92,0.58)] transition hover:brightness-105"
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {isVip
                        ? "Tạo thiệp VIP ngay (Đã mở khóa)"
                        : "Nâng cấp VIP — 99.000đ"}
                    </span>
                  </button>
                  <Link
                    to="/cuoi/hoang-nam-minh-anh?tier=vip&khach=Anh+Tu%E1%BA%A5n+%26+Gia+%C4%90%C3%ACnh"
                    className="inline-flex w-full items-center justify-center gap-1.5 py-1 text-xs font-semibold text-[#E5C989] underline-offset-4 hover:underline"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Xem thử Thiệp VIP cá nhân hóa</span>
                  </Link>
                </div>
              </div>
            </div>

            {RETAIL_EXCLUSIVE_TEMPLATES.length > 0 && (
              <div className="atelier-glass-surface mt-6 flex flex-col items-center justify-between gap-3 rounded-2xl border px-5 py-4 text-center sm:flex-row sm:text-left">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1E1815] text-[#F2D99B]">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <p className="text-xs leading-relaxed text-[#43372E] sm:text-[13px]">
                    <strong className="font-semibold text-[#211914]">
                      Bạn muốn thiết kế phiên bản Couture riêng biệt?
                    </strong>{" "}
                    Khám phá {RETAIL_EXCLUSIVE_TEMPLATES.length} mẫu bán lẻ độc
                    bản — mua lẻ 1 lần, không cần nâng cấp gói VIP.
                  </p>
                </div>
                <a
                  href="#thiep-ban-le"
                  onClick={(e) => scrollToSection("thiep-ban-le", e)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#C5A059] bg-white/75 px-4 py-2 text-xs font-semibold text-[#846022] transition hover:bg-white"
                >
                  <span>Xem bộ sưu tập bán lẻ</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        </section>

        {/* 9. TWO-COLUMN FROSTED-GLASS FAQ ACCORDION (100% SEO-CRAWLABLE DOM) */}
        <section
          id="cau-hoi-thuong-gap"
          className="border-t border-white/60 bg-transparent py-16 sm:py-24"
        >
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="text-center lg:sticky lg:top-24 lg:col-span-4 lg:self-start lg:text-left">
                <p className="inline-flex rounded-full border border-white/80 bg-white/60 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#846022] backdrop-blur-md">
                  GIẢI ĐÁP NHANH
                </p>
                <h2
                  style={EDITORIAL_SERIF_STYLE}
                  className="mt-2.5 text-3xl font-semibold leading-tight text-[#211914] drop-shadow-[0_1px_12px_rgba(255,255,255,0.7)] sm:text-4xl"
                >
                  Câu Hỏi Thường Gặp Về Thiệp Cưới Online
                </h2>
                <p className="mt-3 text-sm font-medium leading-relaxed text-[#3E322A]">
                  Mọi thắc mắc về cách tạo thiệp, nhạc nền iPhone, hộp mừng
                  VietQR và gói VIP trọn đời.
                </p>

                <div className="atelier-glass-surface mt-6 rounded-2xl border p-5 text-left">
                  <p className="font-serif text-base font-semibold text-[#211914]">
                    Cần hỗ trợ thiết kế trực tiếp?
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#43372E]">
                    Đội ngũ Thiệp 2T luôn sẵn sàng đồng hành cùng dâu rể trước
                    ngày trọng đại.
                  </p>
                  <Link
                    to="/lien-he"
                    className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#846022] hover:underline"
                  >
                    <MessageCircleHeart
                      className="h-3.5 w-3.5 text-[#C5A059]"
                      aria-hidden="true"
                    />
                    <span>Liên hệ hỗ trợ 24/7</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="atelier-glass-surface divide-y divide-[#DFD2BE]/80 rounded-[28px] border px-6 py-2 sm:px-8 lg:col-span-8">
                {faqItems.map((item, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={item.q} className="py-1">
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left transition hover:text-[#846022]"
                      >
                        <h3 className="font-serif text-base font-semibold text-[#211914] sm:text-[18px]">
                          {item.q}
                        </h3>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#846022] transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {/* Keep all FAQ answers mounted in DOM so Google indexes 100% of Q&A content */}
                      <div
                        className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                          isOpen
                            ? "grid-rows-[1fr] opacity-100"
                            : "grid-rows-[0fr] opacity-0"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <p className="pb-5 pr-6 text-sm leading-relaxed text-[#43372E]">
                            {item.a}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 10. CLOSING SMOKED-GLASS ARCHITECTURAL CTA BANNER — THE ART OF LOVE */}
        <section className="relative overflow-hidden border-t border-[#DFC07D]/35 bg-[#1E1815]/78 py-16 text-[#FAF7F2] backdrop-blur-2xl sm:py-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(201,164,92,0.22)_0%,transparent_65%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 rounded-[28px] border border-[#C9A45C]/22 sm:inset-6"
          />

          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.65,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative z-10 mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#DFC07D]">
              THE ART OF LOVE
            </p>
            <h2
              style={EDITORIAL_SERIF_STYLE}
              className="mt-3 text-4xl font-medium italic tracking-tight text-white sm:text-5xl lg:text-6xl"
            >
              Your Love, Your Story.
            </h2>

            <div className="mx-auto my-6 flex max-w-[180px] items-center justify-center gap-2.5">
              <span className="block h-px flex-1 bg-gradient-to-r from-transparent via-[#C9A45C] to-[#C9A45C]" />
              <span className="h-1.5 w-1.5 rotate-45 bg-[#DFC07D]" />
              <span className="block h-px flex-1 bg-gradient-to-r from-[#C9A45C] via-[#C9A45C] to-transparent" />
            </div>

            <p className="mx-auto max-w-lg text-sm leading-relaxed text-[#D8CEC0] sm:text-base">
              Mỗi tấm thiệp là lời mở đầu ngọt ngào cho hành trình trăm năm. Bắt
              đầu tạo thiệp cưới mang dấu ấn riêng của hai bạn ngay hôm nay.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/create"
                onMouseEnter={prefetchStudioRoute}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-gradient-to-r from-[#D5B269] to-[#B78F42] px-8 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#1E1815] shadow-[0_14px_34px_-10px_rgba(201,164,92,0.55)] transition hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.98] sm:text-[13px]"
              >
                <Wand2 className="h-4 w-4" aria-hidden="true" />
                <span>Bắt đầu tạo thiệp miễn phí</span>
              </Link>
              <Link
                to="/thu-moi-facebook"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#C9A45C]/55 bg-white/8 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF7F2] transition hover:border-[#DFC07D] hover:bg-white/14 active:scale-[0.98] sm:text-[13px]"
              >
                <Share2
                  className="h-3.5 w-3.5 text-[#DFC07D]"
                  aria-hidden="true"
                />
                <span>Soạn thư mời Facebook</span>
              </Link>
            </div>
          </motion.div>
        </section>
      </main>

      <Suspense fallback={null}>
        {vipModalOpen && (
          <VipUpgradeModal
            isOpen={vipModalOpen}
            onClose={() => setVipModalOpen(false)}
            onActivated={() => navigate("/create")}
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

      {/* 11. FROSTED ALABASTER GLASS EDITORIAL FOOTER */}
      <footer className="relative z-10 border-t border-white/75 bg-white/62 py-12 backdrop-blur-2xl">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 text-center sm:grid-cols-2 sm:text-left lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="flex justify-center sm:justify-start">
                <BrandLogo />
              </div>
              <p className="mx-auto mt-3.5 max-w-md text-xs leading-relaxed text-[#5E5146] sm:mx-0">
                Nền tảng thiết kế thiệp cưới online độc bản tại Việt Nam —{" "}
                {FULL_TEMPLATE_CATALOG.length} mẫu thiệp tinh tuyển, 50+ kiểu mở
                thiệp nghệ thuật &amp; 30 kiểu Album ảnh cưới 3D.
              </p>

              {/* Khối thông tin định danh chủ sở hữu website theo quy định TMĐT */}
              <div className="mx-auto mt-4 max-w-md space-y-1 border-t border-[#E5DACB]/80 pt-3.5 text-[11.5px] leading-relaxed text-[#4B3F35] sm:mx-0">
                <p>
                  <span className="font-semibold text-[#231B16]">Chủ sở hữu:</span>{" "}
                  Lê Thanh Tùng
                </p>
                <p>
                  <span className="font-semibold text-[#231B16]">Địa chỉ:</span>{" "}
                  Khu 7, thị trấn Mường Tè, Mường Tè, Lai Châu
                </p>
                <p>
                  <span className="font-semibold text-[#231B16]">Điện thoại:</span>{" "}
                  <a
                    href="tel:0902185697"
                    className="transition hover:text-[#8C6A2D]"
                  >
                    0902185697
                  </a>
                </p>
                <p>
                  <span className="font-semibold text-[#231B16]">Email:</span>{" "}
                  <a
                    href="mailto:lienhe@thiep2t.id.vn"
                    className="transition hover:text-[#8C6A2D]"
                  >
                    lienhe@thiep2t.id.vn
                  </a>
                </p>
                {/* [BỘ CÔNG THƯƠNG] Gắn mã nhúng logo "Đã thông báo Bộ Công Thương" từ online.gov.vn tại đây sau khi hồ sơ được duyệt */}
              </div>

              <div className="mt-4 flex items-center justify-center gap-2 sm:justify-start">
                <Link
                  to="/lien-he"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DACB] bg-white px-3.5 py-1.5 text-[11px] font-semibold text-[#8C6A2D] transition hover:border-[#C5A059]"
                >
                  <MessageCircleHeart
                    className="h-3.5 w-3.5 text-[#C5A059]"
                    aria-hidden="true"
                  />{" "}
                  Hỗ trợ dâu rể 24/7
                </Link>
              </div>
            </div>

            <nav aria-label="Khám phá Thiệp 2T" className="lg:col-span-3">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#8C6A2D]">
                Khám phá
              </p>
              <ul className="mt-3.5 space-y-2 text-xs font-medium text-[#3C3129]">
                <li>
                  <a
                    href="#mau-thiep"
                    onClick={(e) => scrollToSection("mau-thiep", e)}
                    className="transition hover:text-[#8C6A2D]"
                  >
                    Kho {FULL_TEMPLATE_CATALOG.length} mẫu thiệp cưới &amp; sinh
                    nhật
                  </a>
                </li>
                <li>
                  <Link
                    to="/create"
                    className="transition hover:text-[#8C6A2D]"
                  >
                    Tạo thiệp cưới online miễn phí
                  </Link>
                </li>
                <li>
                  <Link
                    to="/thu-moi-facebook"
                    className="transition hover:text-[#8C6A2D]"
                  >
                    Soạn thư mời cưới đăng Facebook
                  </Link>
                </li>
                <li>
                  <Link
                    to={`/cuoi/${FULL_TEMPLATE_CATALOG[0]?.slug || "hoang-nam-minh-anh"}?mau=1`}
                    className="transition hover:text-[#8C6A2D]"
                  >
                    Xem thiệp cưới mẫu trực tiếp
                  </Link>
                </li>
                <li>
                  <a
                    href="#cau-hoi-thuong-gap"
                    onClick={(e) => scrollToSection("cau-hoi-thuong-gap", e)}
                    className="transition hover:text-[#8C6A2D]"
                  >
                    Câu hỏi thường gặp
                  </a>
                </li>
              </ul>
            </nav>

            <nav aria-label="Thông tin và chính sách" className="lg:col-span-4">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#8C6A2D]">
                Thông tin &amp; Chính sách
              </p>
              <ul className="mt-3.5 space-y-2 text-xs font-medium text-[#3C3129]">
                <li>
                  <Link
                    to="/gioi-thieu"
                    className="transition hover:text-[#8C6A2D]"
                  >
                    Giới thiệu
                  </Link>
                </li>
                <li>
                  <Link
                    to="/chinh-sach-bao-mat"
                    className="transition hover:text-[#8C6A2D]"
                  >
                    Chính sách bảo mật
                  </Link>
                </li>
                <li>
                  <Link
                    to="/giai-quyet-khieu-nai"
                    className="transition hover:text-[#8C6A2D]"
                  >
                    Giải quyết phản ánh &amp; khiếu nại
                  </Link>
                </li>
                <li>
                  <Link
                    to="/chinh-sach-gia"
                    className="transition hover:text-[#8C6A2D]"
                  >
                    Chính sách giá
                  </Link>
                </li>
                <li>
                  <Link
                    to="/chinh-sach-thanh-toan"
                    className="transition hover:text-[#8C6A2D]"
                  >
                    Chính sách thanh toán
                  </Link>
                </li>
                <li>
                  <Link
                    to="/dieu-kien-han-che-dich-vu"
                    className="transition hover:text-[#8C6A2D]"
                  >
                    Điều kiện &amp; hạn chế dịch vụ
                  </Link>
                </li>
                <li>
                  <Link
                    to="/chinh-sach-hoan-tien"
                    className="transition hover:text-[#8C6A2D]"
                  >
                    Cung cấp, chấm dứt dịch vụ &amp; hoàn tiền
                  </Link>
                </li>
                <li>
                  <Link
                    to="/dieu-khoan-su-dung"
                    className="transition hover:text-[#8C6A2D]"
                  >
                    Điều khoản sử dụng
                  </Link>
                </li>
                <li>
                  <Link
                    to="/lien-he"
                    className="transition hover:text-[#8C6A2D]"
                  >
                    Liên hệ
                  </Link>
                </li>
              </ul>
            </nav>
          </div>

          <div className="mt-8 flex flex-col items-center justify-center border-t border-[#E7DEC9] pt-6 text-center text-[11px] text-[#6B5B4A]">
            <span>
              © {new Date().getFullYear()} Thiệp 2T (thiep2t.id.vn) — Gửi trọn yêu thương ngày chung
              đôi.
            </span>
          </div>
        </div>
      </footer>

      <LandingBackToTopButton />
    </div>
  );
};
