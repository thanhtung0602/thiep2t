import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  BadgeDollarSign,
  Check,
  Clock,
  Copy,
  CreditCard,
  FileText,
  Globe,
  Heart,
  Info,
  Mail,
  MapPin,
  MessageCircleHeart,
  Phone,
  Printer,
  RotateCcw,
  Scale,
  Send,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import {
  FULL_TEMPLATE_CATALOG,
  RETAIL_EXCLUSIVE_TEMPLATES,
} from '../data/templateCatalog';
import { apiClient } from '../services/apiClient';
import { usePageSeo } from '../utils/seo';

type InfoPageKind =
  | 'about'
  | 'privacy'
  | 'complaints'
  | 'pricing'
  | 'payment'
  | 'limitations'
  | 'refund'
  | 'terms'
  | 'contact';

const INFO_NAV_ITEMS: { kind: InfoPageKind; label: string; to: string }[] = [
  { kind: 'about', label: 'Giới thiệu', to: '/gioi-thieu' },
  { kind: 'privacy', label: 'Chính sách bảo mật', to: '/chinh-sach-bao-mat' },
  { kind: 'complaints', label: 'Giải quyết khiếu nại', to: '/giai-quyet-khieu-nai' },
  { kind: 'pricing', label: 'Chính sách giá', to: '/chinh-sach-gia' },
  { kind: 'payment', label: 'Chính sách thanh toán', to: '/chinh-sach-thanh-toan' },
  { kind: 'limitations', label: 'Điều kiện & hạn chế', to: '/dieu-kien-han-che-dich-vu' },
  { kind: 'refund', label: 'Cung cấp & hoàn tiền', to: '/chinh-sach-hoan-tien' },
  { kind: 'terms', label: 'Điều khoản sử dụng', to: '/dieu-khoan-su-dung' },
  { kind: 'contact', label: 'Liên hệ', to: '/lien-he' },
];

const OWNER_INFO = {
  brand: 'Thiệp 2T',
  domain: 'thiep2t.id.vn',
  ownerName: 'Lê Thanh Tùng',
  address: 'Khu 7, thị trấn Mường Tè, Mường Tè, Lai Châu',
  phone: '0902185697',
  email: 'lienhe@thiep2t.id.vn',
} as const;

const POLICY_UPDATED_DATE = '31/12/2026';

function formatVnd(amount: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(amount)} VNĐ`;
}

const OwnerIdentityBox: React.FC = () => (
  <section className="policy-print-owner-box mt-6 rounded-2xl border border-[#DFC79A]/80 bg-[#FFFDF8]/90 p-5 text-xs leading-relaxed text-[#3A302A] sm:text-sm">
    <h2 className="font-serif text-base font-semibold text-[#1E1713] sm:text-lg">
      Thông tin chủ sở hữu &amp; đầu mối tiếp nhận chính thức
    </h2>
    <div className="mt-3 grid gap-2 sm:grid-cols-2">
      <p>
        <strong className="text-[#1E1713]">Website:</strong> {OWNER_INFO.brand} ({OWNER_INFO.domain})
      </p>
      <p>
        <strong className="text-[#1E1713]">Chủ sở hữu:</strong> {OWNER_INFO.ownerName}
      </p>
      <p className="sm:col-span-2">
        <strong className="text-[#1E1713]">Địa chỉ liên hệ:</strong> {OWNER_INFO.address}
      </p>
      <p>
        <strong className="text-[#1E1713]">Điện thoại / Zalo:</strong>{' '}
        <a
          href={`tel:${OWNER_INFO.phone}`}
          className="font-semibold text-[#8A6522] underline underline-offset-2"
        >
          {OWNER_INFO.phone}
        </a>
      </p>
      <p>
        <strong className="text-[#1E1713]">Email:</strong>{' '}
        <a
          href={`mailto:${OWNER_INFO.email}`}
          className="font-semibold text-[#8A6522] underline underline-offset-2"
        >
          {OWNER_INFO.email}
        </a>
      </p>
    </div>
  </section>
);

const InfoPageShell: React.FC<{
  activeKind: InfoPageKind;
  eyebrow: string;
  title: string;
  subtitle: string;
  updatedAt?: string;
  showOwnerBox?: boolean;
  showPrintButton?: boolean;
  icon: React.ReactNode;
  children: React.ReactNode;
}> = ({
  activeKind,
  eyebrow,
  title,
  subtitle,
  updatedAt,
  showOwnerBox = true,
  showPrintButton = true,
  icon,
  children,
}) => {
  return (
    <div className="policy-print-page relative min-h-[100dvh] overflow-x-clip text-[#2C2420]">
      {/* Fixed festive scenic backdrop matching the main LandingPage (hidden when printing to A4 PDF) */}
      <div aria-hidden="true" className="policy-print-bg pointer-events-none fixed inset-0 z-0">
        <img
          src="/images/landing-newyear-2027-bg.webp"
          alt=""
          className="h-full w-full scale-105 object-cover object-center blur-[5px]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FAF5EC]/82 via-[#FDFBF7]/78 to-[#F7EFE4]/88" />
      </div>

      {/* Top Glass Header (hidden when printing) */}
      <header className="policy-print-hide sticky top-0 z-30 border-b border-white/60 bg-white/65 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/75 bg-white/75 px-3 py-1.5 text-xs font-medium text-[#3E342E] transition hover:bg-white hover:text-[#8A6522]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Trang chủ</span>
            </Link>
            <div className="hidden sm:inline-flex">
              <BrandLogo compact />
            </div>
          </div>

          <div className="flex items-center gap-2">
            {showPrintButton && (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DFC79A] bg-white/85 px-3.5 py-2 text-xs font-semibold text-[#6E4F1A] transition hover:bg-[#FAF4E8]"
              >
                <Printer className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">In / Lưu PDF</span>
              </button>
            )}
            <Link
              to="/create"
              className="btn-bridal-gold inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition hover:-translate-y-0.5"
            >
              <Wand2 className="h-3.5 w-3.5 text-white" />
              <span>Tạo thiệp ngay</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Editorial Glass Card */}
      <main className="policy-print-main relative z-10 mx-auto max-w-4xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
        {/* Quick Tab Switcher across Info & Policy Pages (hidden when printing) */}
        <nav
          aria-label="Điều hướng trang thông tin và chính sách"
          className="policy-print-hide mb-6 flex flex-wrap items-center justify-center gap-2"
        >
          {INFO_NAV_ITEMS.map((item) => {
            const isActive = item.kind === activeKind;
            return (
              <Link
                key={item.kind}
                to={item.to}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? 'border-[#C5A059] bg-[#2C2420] text-[#FFFDF9] shadow-md'
                    : 'border-white/80 bg-white/65 text-[#4A4039] backdrop-blur-md hover:bg-white hover:text-[#8A6522]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Formal A4 Print-Only Brand Header */}
        <div className="mb-4 hidden items-center justify-between border-b border-[#D9C7A6] pb-3 print:flex">
          <div>
            <p className="font-serif text-lg font-bold tracking-wide text-[#1E1713]">
              THIỆP 2T — BRIDAL WEDDING ATELIER
            </p>
            <p className="text-[10pt] text-[#4A4039]">
              Website: https://thiep2t.id.vn • Email: {OWNER_INFO.email} • SĐT: {OWNER_INFO.phone}
            </p>
          </div>
          {updatedAt && (
            <p className="text-[9.5pt] font-medium text-[#4A4039]">Cập nhật: {updatedAt}</p>
          )}
        </div>

        {/* Hero Title Card */}
        <article className="policy-print-article overflow-hidden rounded-[28px] border border-white/85 bg-white/78 shadow-[0_24px_60px_-24px_rgba(36,27,22,0.22)] backdrop-blur-xl">
          <div className="policy-print-hero border-b border-[#E8D9BF]/60 bg-gradient-to-b from-white/80 to-white/40 px-6 py-8 text-center sm:px-10 sm:py-10">
            <div className="policy-print-hide mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#DFC79A]/80 bg-white/90 text-[#8A6522] shadow-sm">
              {icon}
            </div>
            <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#8A6522]">
              {eyebrow}
            </p>
            <h1 className="mt-2 font-serif text-2xl font-semibold text-[#1E1713] sm:text-4xl">
              {title}
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#4A4039] print:mx-0 print:max-w-none">
              {subtitle}
            </p>
            {updatedAt && (
              <p className="mt-3 text-[11px] font-medium text-[#7B6E64]">
                Ngày cập nhật gần nhất: {updatedAt}
              </p>
            )}
          </div>

          <div className="policy-print-body space-y-7 px-6 py-7 text-sm leading-relaxed text-[#3A302A] sm:px-10 sm:py-9">
            {children}
            {showOwnerBox && <OwnerIdentityBox />}
          </div>
        </article>

        {/* Compact Footer (hidden when printing) */}
        <footer className="policy-print-hide mt-10 text-center text-xs text-[#5C5149]">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <Link to="/" className="transition hover:text-[#8A6522]">
              Trang chủ
            </Link>
            {INFO_NAV_ITEMS.map((item) => (
              <Link key={item.kind} to={item.to} className="transition hover:text-[#8A6522]">
                {item.label}
              </Link>
            ))}
          </div>
          <p className="mt-3 text-[11px] opacity-85">
            © 2026 Thiệp 2T (thiep2t.id.vn) — Chủ sở hữu: {OWNER_INFO.ownerName}.
          </p>
        </footer>
      </main>
    </div>
  );
};

/* ============================================================================
   0. GIỚI THIỆU (/gioi-thieu)
   ============================================================================ */
export const AboutPage: React.FC = () => {
  usePageSeo({
    title: 'Giới Thiệu Thiệp 2T — Studio Thiết Kế Thiệp Cưới Online Cao Cấp',
    description: `Tìm hiểu về Thiệp 2T (thiep2t.id.vn) — nền tảng thiết kế thiệp cưới điện tử tinh tế tại Việt Nam với ${FULL_TEMPLATE_CATALOG.length} mẫu thiệp cưới tinh tuyển & thiệp bán lẻ độc bản.`,
    canonicalPath: '/gioi-thieu',
  });

  return (
    <InfoPageShell
      activeKind="about"
      eyebrow="Về Thiệp 2T • Bridal Stationery Atelier"
      title="Giới Thiệu Về Thiệp 2T"
      subtitle="Nền tảng cung cấp dịch vụ thiết kế thiệp cưới điện tử trực tuyến tại Việt Nam, giúp các cặp đôi tự tay tạo tấm thiệp tinh tế ngay trên điện thoại và máy tính."
      updatedAt={POLICY_UPDATED_DATE}
      icon={<Info className="h-6 w-6" />}
    >
      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold text-[#1E1713]">1. Câu chuyện của Thiệp 2T</h2>
        <p>
          <strong>Thiệp 2T (thiep2t.id.vn)</strong> là nền tảng thương mại điện tử cung cấp trực tiếp
          dịch vụ số thiết kế thiệp cưới điện tử trực tuyến. Mỗi thiết kế tại Thiệp 2T được chăm chút từ
          phông chữ, sắc màu, bố cục cho đến trải nghiệm mở phong bì tương tác sống động, giúp dâu rể gửi
          lời mời trang trọng qua Zalo, Messenger và mạng xã hội một cách nhanh gọn.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold text-[#1E1713]">
          2. Điểm nổi bật dành cho dâu rể &amp; gia đình
        </h2>
        <div className="grid gap-3.5 sm:grid-cols-2">
          {[
            {
              title: `${FULL_TEMPLATE_CATALOG.length} Mẫu Bố Cục Tinh Tuyển`,
              desc: 'Đa dạng từ phong cách Truyền thống Việt Nam, Hiện đại tối giản, Sân vườn hoa lá đến Bộ sưu tập VIP và Thiệp Bán Lẻ Độc Bản.',
            },
            {
              title: '50+ Kiểu Mở Thiệp & 30 Kiểu Album 3D',
              desc: 'Tùy chọn phong bì giấy cotton, nơ lụa satin, dấu sáp nổi và nhiều bố cục album ảnh cưới mượt mà trên di động.',
            },
            {
              title: 'Tiện Ích Cưới Thông Minh 1 Chạm',
              desc: 'Tự động quy đổi ngày Âm lịch, lưu sự kiện vào lịch (.ics), mở chỉ đường Google Maps, nhạc nền và hộp mừng cưới VietQR.',
            },
            {
              title: 'Quản Lý Khách Mời RSVP & Xuất Excel',
              desc: 'Cá nhân hóa lời mời theo tên từng khách mời (Gói VIP), thu thập xác nhận tham dự & lời chúc phúc và xuất file Excel (.xlsx).',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-[#E8D9BF]/70 bg-white/70 p-4 shadow-xs"
            >
              <h3 className="flex items-center gap-1.5 font-serif text-base font-semibold text-[#1E1713]">
                <Sparkles className="h-4 w-4 text-[#C5A059]" />
                {item.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4A4039]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold text-[#1E1713]">3. Cam kết dịch vụ số minh bạch</h2>
        <p>
          Thiệp 2T hoạt động hoàn toàn trên nền tảng web (không yêu cầu cài ứng dụng, không cung cấp dịch vụ
          in ấn hay giao nhận thiệp giấy vật lý). Chúng tôi công khai minh bạch chính sách giá, thanh toán,
          bảo mật dữ liệu, giải quyết khiếu nại và điều kiện hoàn tiền để bảo vệ tối đa quyền lợi của khách
          hàng.
        </p>
        <div className="policy-print-hide pt-2">
          <Link
            to="/create"
            className="btn-bridal-gold inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-wider transition hover:-translate-y-0.5"
          >
            <Wand2 className="h-4 w-4 text-white" />
            <span>Bắt đầu tự thiết kế thiệp miễn phí</span>
          </Link>
        </div>
      </section>
    </InfoPageShell>
  );
};

/* ============================================================================
   1/6. CHÍNH SÁCH BẢO MẬT (/chinh-sach-bao-mat)
   ============================================================================ */
export const PrivacyPolicyPage: React.FC = () => {
  usePageSeo({
    title: 'Chính Sách Bảo Mật Thông Tin — Thiệp 2T',
    description:
      'Chính sách bảo mật thông tin cá nhân, hình ảnh cưới, dữ liệu xác nhận tham dự RSVP và quyền riêng tư của người dùng tại Thiệp 2T (thiep2t.id.vn).',
    canonicalPath: '/chinh-sach-bao-mat',
  });

  return (
    <InfoPageShell
      activeKind="privacy"
      eyebrow="Chính Sách 01 / 06 • Bảo Mật Thông Tin"
      title="Chính Sách Bảo Mật Thông Tin"
      subtitle="Quy định chi tiết về việc thu thập, sử dụng, lưu trữ, bảo vệ dữ liệu cá nhân và quyền của khách hàng khi sử dụng dịch vụ thiệp cưới điện tử tại thiep2t.id.vn."
      updatedAt={POLICY_UPDATED_DATE}
      icon={<ShieldCheck className="h-6 w-6" />}
    >
      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          1. Các loại dữ liệu cá nhân thu thập
        </h2>
        <p>
          Khi khách hàng đăng ký tài khoản, thiết kế thiệp cưới điện tử hoặc khách mời tương tác trên
          đường link thiệp tại <strong>thiep2t.id.vn</strong>, hệ thống chỉ thu thập những thông tin do
          người dùng chủ động cung cấp:
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            <strong>Thông tin tài khoản &amp; liên hệ:</strong> Họ tên, địa chỉ email, số điện thoại liên
            hệ (nếu cung cấp) hoặc thông tin xác thực tài khoản đăng nhập.
          </li>
          <li>
            <strong>Nội dung thiệp cưới điện tử:</strong> Tên cô dâu, chú rể, thông tin gia đình hai bên,
            ảnh cưới, ngày giờ và địa điểm tổ chức lễ/tiệc cưới, lời mời, câu chuyện tình yêu, lịch trình
            và thông tin mã QR mừng cưới do khách hàng tự nhập.
          </li>
          <li>
            <strong>Dữ liệu khách mời (RSVP &amp; Sổ lưu bút):</strong> Họ tên khách mời, số điện thoại
            (không bắt buộc), trạng thái tham dự, số lượng người đi cùng, khách Nhà Trai/Nhà Gái và lời
            chúc phúc do khách mời tự nguyện gửi trên trang thiệp.
          </li>
          <li>
            <strong>Dữ liệu giao dịch nâng cấp dịch vụ:</strong> Mã đơn hàng (dạng{' '}
            <code className="font-mono text-xs font-semibold">VIPXXXXXX</code> hoặc{' '}
            <code className="font-mono text-xs font-semibold">RTLXXXXXX</code>), số tiền thanh toán, thời
            gian ghi nhận và trạng thái kích hoạt gói. Thiệp 2T <strong>tuyệt đối không thu thập hay lưu
            trữ</strong> mật khẩu ngân hàng, mã PIN, mã OTP hoặc số thẻ thanh toán của khách hàng.
          </li>
          <li>
            <strong>Dữ liệu kỹ thuật trình duyệt:</strong> Thông tin cơ bản về thiết bị, trình duyệt và
            bộ nhớ tạm (<code className="font-mono text-xs">localStorage</code> / cookie phiên) để lưu
            bản nháp thiệp và duy trì trạng thái đăng nhập.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          2. Mục đích và phạm vi sử dụng thông tin
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>Khởi tạo, lưu trữ và hiển thị đường link thiệp cưới điện tử để khách hàng chia sẻ tới khách mời.</li>
          <li>Ghi nhận, thống kê danh sách xác nhận tham dự (RSVP), lời chúc phúc và hỗ trợ xuất tệp Excel (.xlsx) cho chủ thiệp.</li>
          <li>Xác thực tài khoản, đối soát thanh toán VietQR, kích hoạt Gói VIP hoặc mẫu Thiệp Bán Lẻ Độc Bản.</li>
          <li>Tiếp nhận và giải quyết yêu cầu hỗ trợ kỹ thuật, phản ánh, khiếu nại từ khách hàng.</li>
          <li>Ngăn chặn spam, gian lận và bảo vệ an toàn hạ tầng kỹ thuật của website.</li>
        </ul>
        <p>
          Phạm vi sử dụng dữ liệu chỉ giới hạn trong hoạt động cung cấp dịch vụ trực tiếp của{' '}
          <strong>thiep2t.id.vn</strong> và hiển thị nội dung thiệp tại đường link do chính khách hàng
          xuất bản.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          3. Thời gian lưu trữ thông tin
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            Dữ liệu tài khoản, nội dung thiệp điện tử, ảnh cưới và danh sách RSVP được lưu trữ trong suốt
            thời gian tài khoản/thiệp còn hoạt động trên hệ thống để khách hàng và khách mời truy cập, lưu
            giữ kỷ niệm.
          </li>
          <li>
            Khi khách hàng chủ động xóa thiệp hoặc gửi yêu cầu xóa tài khoản/dữ liệu cá nhân, hệ thống sẽ
            tiến hành xóa dữ liệu khỏi cơ sở dữ liệu hoạt động trong vòng <strong>03 ngày làm việc</strong>{' '}
            kể từ khi xác minh chính chủ (trừ các chứng từ đối soát giao dịch cần lưu giữ theo quy định
            pháp luật hiện hành).
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          4. Biện pháp bảo vệ dữ liệu &amp; cam kết không chia sẻ trái phép
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            Toàn bộ kết nối truy cập và truyền tải dữ liệu trên <strong>thiep2t.id.vn</strong> được mã hóa
            bằng giao thức <strong>HTTPS/TLS</strong>.
          </li>
          <li>
            Mật khẩu người dùng được băm mã hóa một chiều; phiên đăng nhập sử dụng mã thông báo bảo mật và
            phân quyền chỉ cho phép chủ sở hữu tài khoản chỉnh sửa hoặc xem danh sách RSVP của thiệp mình.
          </li>
          <li>
            Khách hàng sử dụng Gói VIP có thể bật thêm tính năng <strong>khóa mã PIN riêng tư</strong> để
            giới hạn người xem thiệp.
          </li>
          <li>
            <strong>Cam kết bảo mật:</strong> Thiệp 2T <strong>không bán, không cho thuê, không trao đổi
            hoặc tiết lộ trái phép</strong> thông tin cá nhân, hình ảnh cưới hay danh sách khách mời cho
            bất kỳ bên thứ ba nào, trừ trường hợp có yêu cầu hợp pháp từ cơ quan nhà nước có thẩm quyền.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          5. Dịch vụ hạ tầng &amp; nội dung nhúng từ bên thứ ba
        </h2>
        <p>
          Một số tiện ích kỹ thuật trên website có thể tương tác với dịch vụ độc lập của bên thứ ba như
          hạ tầng lưu trữ/CDN, Google Fonts (phông chữ), Google Maps (mở chỉ đường), VietQR (hiển thị mã
          QR chuyển khoản) hoặc trình phát nhúng (iframe) của YouTube, Spotify nếu khách hàng chủ động dán
          liên kết nhạc nền vào thiệp. Thiệp 2T hoạt động độc lập, <strong>không phải đối tác chính thức
          hay đại diện của YouTube, Spotify hay các nền tảng bên thứ ba này</strong>; dữ liệu kỹ thuật phát
          sinh tại trình phát nhúng (nếu có) tuân theo chính sách quyền riêng tư riêng của từng nền tảng đó.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          6. Quyền xem, chỉnh sửa và yêu cầu xóa dữ liệu cá nhân
        </h2>
        <p>
          Phù hợp với Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân, khách hàng có toàn quyền tự xem,
          cập nhật nội dung thiệp, xuất danh sách RSVP hoặc xóa thiệp ngay trong trang quản lý tài khoản.
          Trường hợp cần hỗ trợ tra cứu, chỉnh sửa hoặc xóa vĩnh viễn toàn bộ dữ liệu tài khoản và hình ảnh,
          vui lòng gửi yêu cầu tới email{' '}
          <a
            href={`mailto:${OWNER_INFO.email}`}
            className="font-semibold text-[#8A6522] underline underline-offset-2"
          >
            {OWNER_INFO.email}
          </a>{' '}
          hoặc liên hệ số điện thoại{' '}
          <a
            href={`tel:${OWNER_INFO.phone}`}
            className="font-semibold text-[#8A6522] underline underline-offset-2"
          >
            {OWNER_INFO.phone}
          </a>
          . Chúng tôi xác nhận tiếp nhận trong vòng 24 giờ và hoàn tất xử lý trong 1 – 3 ngày làm việc.
        </p>
      </section>
    </InfoPageShell>
  );
};

/* ============================================================================
   2/6. PHƯƠNG THỨC TIẾP NHẬN & GIẢI QUYẾT PHẢN ÁNH, KHIẾU NẠI (/giai-quyet-khieu-nai)
   ============================================================================ */
export const ComplaintPolicyPage: React.FC = () => {
  usePageSeo({
    title: 'Phương Thức Tiếp Nhận & Giải Quyết Phản Ánh, Khiếu Nại — Thiệp 2T',
    description:
      'Kênh tiếp nhận, quy trình 4 bước và thời gian giải quyết phản ánh, yêu cầu hỗ trợ, khiếu nại của khách hàng tại Thiệp 2T (thiep2t.id.vn).',
    canonicalPath: '/giai-quyet-khieu-nai',
  });

  return (
    <InfoPageShell
      activeKind="complaints"
      eyebrow="Chính Sách 02 / 06 • Giải Quyết Khiếu Nại"
      title="Phương Thức Tiếp Nhận & Giải Quyết Phản Ánh, Yêu Cầu, Khiếu Nại"
      subtitle="Quy trình tiếp nhận minh bạch, rõ ràng và cam kết thời hạn xử lý đối với mọi phản ánh, góp ý, yêu cầu kỹ thuật hoặc khiếu nại phát sinh khi sử dụng dịch vụ tại thiep2t.id.vn."
      updatedAt={POLICY_UPDATED_DATE}
      icon={<Scale className="h-6 w-6" />}
    >
      <section className="space-y-3">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          1. Kênh tiếp nhận chính thức
        </h2>
        <p>
          Khách hàng có thể gửi phản ánh, yêu cầu hỗ trợ, đối soát giao dịch hoặc khiếu nại thông qua bất kỳ
          kênh chính thức nào dưới đây của <strong>Thiệp 2T</strong>:
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            <strong>Email chính thức:</strong>{' '}
            <a
              href={`mailto:${OWNER_INFO.email}`}
              className="font-semibold text-[#8A6522] underline underline-offset-2"
            >
              {OWNER_INFO.email}
            </a>
          </li>
          <li>
            <strong>Điện thoại / Zalo:</strong>{' '}
            <a
              href={`tel:${OWNER_INFO.phone}`}
              className="font-semibold text-[#8A6522] underline underline-offset-2"
            >
              {OWNER_INFO.phone}
            </a>
          </li>
          <li>
            <strong>Biểu mẫu trực tuyến trên website:</strong>{' '}
            <Link to="/lien-he" className="font-semibold text-[#8A6522] underline underline-offset-2">
              https://thiep2t.id.vn/lien-he
            </Link>
          </li>
          <li>
            <strong>Địa chỉ tiếp nhận văn bản trực tiếp / bưu điện:</strong> {OWNER_INFO.ownerName} —{' '}
            {OWNER_INFO.address}
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          2. Thông tin cần cung cấp khi gửi yêu cầu / khiếu nại
        </h2>
        <p>Để việc xác minh và khắc phục diễn ra nhanh chóng, khách hàng vui lòng đính kèm:</p>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>Họ tên và email/số điện thoại đã đăng ký tài khoản trên thiep2t.id.vn.</li>
          <li>Đường dẫn thiệp cưới điện tử (nếu có) hoặc mã đơn hàng (<code className="font-mono text-xs">VIPXXXXXX</code> / <code className="font-mono text-xs">RTLXXXXXX</code>).</li>
          <li>Mô tả chi tiết vấn đề gặp phải, ảnh chụp màn hình lỗi hoặc biên lai chuyển khoản (đối với khiếu nại thanh toán).</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          3. Quy trình giải quyết 4 bước
        </h2>
        <ol className="list-decimal space-y-2.5 pl-5 text-[#4A4039]">
          <li>
            <strong>Bước 1 — Tiếp nhận:</strong> Bộ phận hỗ trợ tiếp nhận yêu cầu qua Email, Điện thoại/Zalo
            hoặc trang Liên hệ, ghi nhận đầy đủ nội dung và phản hồi xác nhận đã tiếp nhận tới khách hàng.
          </li>
          <li>
            <strong>Bước 2 — Xác minh:</strong> Chủ sở hữu / bộ phận kỹ thuật kiểm tra lịch sử tài khoản,
            dữ liệu thiệp, nhật ký hệ thống hoặc đối soát sao kê giao dịch ngân hàng liên quan đến phản ánh.
          </li>
          <li>
            <strong>Bước 3 — Khắc phục &amp; phản hồi:</strong> Thông báo rõ nguyên nhân và thực hiện phương
            án giải quyết cụ thể (kích hoạt/mở khóa gói dịch vụ, sửa lỗi hiển thị, gỡ nội dung vi phạm hoặc
            hoàn tiền theo{' '}
            <Link to="/chinh-sach-hoan-tien" className="font-semibold text-[#8A6522] underline underline-offset-2">
              Chính sách cung cấp &amp; hoàn tiền
            </Link>
            ).
          </li>
          <li>
            <strong>Bước 4 — Xác nhận &amp; đóng yêu cầu:</strong> Khách hàng kiểm tra kết quả khắc phục;
            sau khi hai bên thống nhất hoàn tất, yêu cầu được ghi nhận đóng hồ sơ.
          </li>
        </ol>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          4. Thời gian tiếp nhận và thời gian xử lý dự kiến
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            <strong>Thời gian tiếp nhận phản hồi ban đầu:</strong> Trong vòng <strong>24 giờ</strong> kể từ
            khi nhận được email, tin nhắn hoặc cuộc gọi của khách hàng.
          </li>
          <li>
            <strong>Thời gian xử lý &amp; giải quyết:</strong> Từ <strong>1 – 3 ngày làm việc</strong> tùy
            theo mức độ phức tạp của sự cố (các yêu cầu kích hoạt thủ công khi chuyển khoản sai nội dung
            thường được ưu tiên xử lý trong 15 – 30 phút sau khi có biên lai hợp lệ).
          </li>
          <li>
            Trường hợp phát sinh yếu tố khách quan cần đối soát với ngân hàng hoặc đơn vị cung cấp hạ tầng
            bên thứ ba, thời gian xử lý có thể kéo dài tối đa <strong>05 ngày làm việc</strong> và Thiệp 2T
            sẽ chủ động thông báo tiến độ tới khách hàng.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          5. Giải quyết tranh chấp
        </h2>
        <p>
          Mọi tranh chấp phát sinh giữa khách hàng và Thiệp 2T sẽ được ưu tiên giải quyết trên tinh thần
          thương lượng, thiện chí và tôn trọng quyền lợi hợp pháp của người tiêu dùng. Trường hợp không đạt
          được thỏa thuận chung, một trong hai bên có quyền đưa vụ việc ra cơ quan nhà nước có thẩm quyền
          giải quyết theo quy định của pháp luật Việt Nam.
        </p>
      </section>
    </InfoPageShell>
  );
};

/* ============================================================================
   3/6. CHÍNH SÁCH GIÁ (/chinh-sach-gia)
   ============================================================================ */
export const PricingPolicyPage: React.FC = () => {
  const { freeCount, vipStandardCount, retailItems } = useMemo(() => {
    const retail = RETAIL_EXCLUSIVE_TEMPLATES;
    const free = FULL_TEMPLATE_CATALOG.filter((tpl) => !tpl.isVip).length;
    const vipStd = FULL_TEMPLATE_CATALOG.length - free - retail.length;
    return {
      freeCount: free,
      vipStandardCount: vipStd,
      retailItems: retail,
    };
  }, []);

  usePageSeo({
    title: 'Chính Sách Giá Dịch Vụ — Thiệp 2T',
    description:
      'Bảng giá niêm yết minh bạch bằng VNĐ cho Gói Cơ Bản, Gói VIP Độc Bản và Bộ sưu tập Thiệp Bán Lẻ Độc Bản tại Thiệp 2T (thiep2t.id.vn).',
    canonicalPath: '/chinh-sach-gia',
  });

  return (
    <InfoPageShell
      activeKind="pricing"
      eyebrow="Chính Sách 03 / 06 • Bảng Giá Minh Bạch"
      title="Chính Sách Giá Dịch Vụ"
      subtitle="Công bố chi tiết mức giá niêm yết bằng Đồng Việt Nam (VNĐ), phạm vi quyền lợi theo từng gói dịch vụ số và nguyên tắc áp dụng ưu đãi trên thiep2t.id.vn."
      updatedAt={POLICY_UPDATED_DATE}
      icon={<BadgeDollarSign className="h-6 w-6" />}
    >
      <section className="space-y-3">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          1. Bảng giá niêm yết hiện hành (Đồng bộ trực tiếp từ hệ thống)
        </h2>
        <p>
          Hệ thống <strong>thiep2t.id.vn</strong> hiện cung cấp <strong>{FULL_TEMPLATE_CATALOG.length} mẫu
          thiệp điện tử</strong> phân chia minh bạch thành 03 nhóm gói dịch vụ sau:
        </p>

        <div className="policy-print-table overflow-x-auto rounded-2xl border border-[#DFC79A]/80 bg-white/90">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#E8D9BF] bg-[#FAF4E8] text-[#1E1713]">
                <th className="px-4 py-3 font-semibold">Gói dịch vụ</th>
                <th className="px-4 py-3 font-semibold">Mức giá (VNĐ)</th>
                <th className="px-4 py-3 font-semibold">Quyền lợi &amp; thời hạn duy trì</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE5D4] text-[#3A302A]">
              <tr>
                <td className="px-4 py-3 font-semibold text-[#1E1713]">Gói Cơ Bản (Miễn phí)</td>
                <td className="px-4 py-3 font-semibold text-[#2E5A36]">0 VNĐ</td>
                <td className="px-4 py-3">
                  Sử dụng <strong>{freeCount} mẫu thiệp miễn phí</strong>; tối đa 6 ảnh album, tối đa 50
                  lượt xác nhận RSVP; tích hợp Âm lịch, Google Maps, nhạc nền, hộp mừng VietQR; hiển thị
                  dòng chữ ký nhỏ <em>&ldquo;Bản Miễn Phí — Thiệp 2T&rdquo;</em>. Duy trì link trực tuyến
                  không giới hạn thời gian khi tài khoản còn hoạt động.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-[#1E1713]">Gói VIP Độc Bản</td>
                <td className="px-4 py-3">
                  <span className="font-bold text-[#8A6522]">99.000 VNĐ</span>
                  <span className="block text-[11px] text-[#7B6E64]">
                    (Thanh toán 01 lần duy nhất; giá gốc niêm yết 169.000 VNĐ)
                  </span>
                </td>
                <td className="px-4 py-3">
                  Mở khóa toàn bộ <strong>{vipStandardCount} mẫu VIP tiêu chuẩn</strong> (tổng{' '}
                  {freeCount + vipStandardCount} mẫu, không bao gồm {retailItems.length} mẫu Bán Lẻ Độc
                  Bản); cá nhân hóa tên từng khách mời, khóa mã PIN, xóa logo thương hiệu, tải nhạc riêng,
                  không giới hạn ảnh trong Studio, tối đa 5.000 lượt RSVP &amp; xuất Excel (.xlsx). Kích hoạt
                  trọn đời trên tài khoản, <strong>không thu phí gia hạn định kỳ</strong>.
                </td>
              </tr>
              {retailItems.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-semibold text-[#1E1713]">
                    Thiệp Bán Lẻ Độc Bản: {item.name}
                  </td>
                  <td className="px-4 py-3 font-bold text-[#8A6522]">
                    {formatVnd(item.retailPriceVnd ?? 0)}
                    <span className="block text-[11px] font-normal text-[#7B6E64]">
                      (Mua lẻ 01 lần / mẫu)
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    Mở khóa vĩnh viễn mẫu thiết kế riêng biệt này trên tài khoản (tách biệt với Gói VIP
                    99.000 VNĐ), tích hợp đầy đủ quyền lợi cao cấp (xóa logo, cá nhân hóa tên khách mời,
                    nhạc nền, xuất Excel) cho mẫu đã mua.
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          2. Đơn vị tính, thuế và cam kết không phụ phí ẩn
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            <strong>Đơn vị tiền tệ:</strong> Toàn bộ giá dịch vụ trên thiep2t.id.vn được niêm yết rõ ràng
            bằng <strong>Đồng Việt Nam (VNĐ)</strong>.
          </li>
          <li>
            <strong>Giá thanh toán cuối cùng:</strong> Mức giá hiển thị tại bảng giá và hộp thoại thanh toán
            VietQR là số tiền cuối cùng khách hàng cá nhân cần thanh toán cho gói dịch vụ số đã chọn;{' '}
            <strong>không phát sinh phụ phí ẩn, không phí vận chuyển</strong> (vì là sản phẩm số) và{' '}
            <strong>không tự động trừ tiền gia hạn</strong>.
          </li>
          <li>
            <strong>Nghĩa vụ thuế:</strong> Chủ sở hữu thực hiện nghĩa vụ thuế đối với hoạt động kinh doanh
            cá nhân theo quy định pháp luật thuế hiện hành của Việt Nam. Mức giá niêm yết phục vụ khách hàng
            cá nhân không tách riêng phụ phí thuế giá trị gia tăng ngoài số tiền hiển thị khi thanh toán.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          3. Thời hạn duy trì đường link thiệp
        </h2>
        <p>
          Các gói dịch vụ trả phí (Gói VIP 99.000 VNĐ và Thiệp Bán Lẻ Độc Bản) được thanh toán 01 lần duy
          nhất và duy trì đường link thiệp trực tuyến liên tục trong suốt thời gian hệ thống vận hành,
          không yêu cầu gia hạn hàng tháng/hàng năm (trừ trường hợp khách hàng tự yêu cầu xóa thiệp hoặc vi
          phạm{' '}
          <Link to="/dieu-khoan-su-dung" className="font-semibold text-[#8A6522] underline underline-offset-2">
            Điều khoản sử dụng
          </Link>
          ).
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          4. Nguyên tắc áp dụng ưu đãi &amp; khuyến mại
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            Mọi chương trình ưu đãi, giảm giá hoặc mã khuyến mại (nếu có) đều được công bố minh bạch điều
            kiện áp dụng và mức giá sau ưu đãi ngay trước bước tạo mã thanh toán.
          </li>
          <li>
            Thiệp 2T cam kết thực hiện chương trình khuyến mại tuân thủ đầy đủ quy định của Luật Thương mại
            và Nghị định 81/2018/NĐ-CP (mức giảm giá công bố không vượt quá 50% giá niêm yết trước khi
            giảm giá; hiện tại mức ưu đãi Gói VIP từ 169.000 VNĐ còn 99.000 VNĐ tương đương mức giảm khoảng
            41,4%).
          </li>
          <li>
            Trong trường hợp điều chỉnh bảng giá trong tương lai, mức giá mới chỉ áp dụng cho đơn hàng phát
            sinh sau thời điểm công bố, không truy thu đối với các tài khoản đã thanh toán trước đó.
          </li>
        </ul>
      </section>
    </InfoPageShell>
  );
};

/* ============================================================================
   4/6. CHÍNH SÁCH VỀ THANH TOÁN (/chinh-sach-thanh-toan)
   ============================================================================ */
export const PaymentPolicyPage: React.FC = () => {
  usePageSeo({
    title: 'Chính Sách Thanh Toán — Thiệp 2T',
    description:
      'Chính sách thanh toán qua chuyển khoản ngân hàng VietQR (MB Bank) đối soát tự động SePay, thời điểm kích hoạt và hướng xử lý sự cố chuyển khoản tại Thiệp 2T.',
    canonicalPath: '/chinh-sach-thanh-toan',
  });

  return (
    <InfoPageShell
      activeKind="payment"
      eyebrow="Chính Sách 04 / 06 • Thanh Toán Minh Bạch"
      title="Chính Sách Về Thanh Toán"
      subtitle="Quy định chi tiết về phương thức thanh toán chuyển khoản ngân hàng qua mã VietQR, quy trình xác nhận đơn hàng, kích hoạt dịch vụ và xử lý giao dịch sai lệch tại thiep2t.id.vn."
      updatedAt={POLICY_UPDATED_DATE}
      icon={<CreditCard className="h-6 w-6" />}
    >
      <section className="space-y-3">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          1. Phương thức thanh toán đang áp dụng
        </h2>
        <p>
          Hiện tại, <strong>thiep2t.id.vn</strong> chỉ áp dụng duy nhất phương thức{' '}
          <strong>chuyển khoản ngân hàng trực tiếp qua mã VietQR</strong> (hỗ trợ quét QR bằng ứng dụng
          ngân hàng tại Việt Nam). Website không áp dụng hình thức thu tiền mặt khi giao hàng (COD), không
          thu thông tin thẻ tín dụng/ghi nợ quốc tế trực tiếp trên web.
        </p>
        <div className="rounded-2xl border border-[#DFC79A]/80 bg-[#FFFDF8]/90 p-4 text-xs sm:text-sm">
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <span className="text-[#7B6E64]">Ngân hàng thụ hưởng:</span>{' '}
              <strong className="text-[#1E1713]">MB Bank (Ngân hàng TMCP Quân Đội)</strong>
            </div>
            <div>
              <span className="text-[#7B6E64]">Số tài khoản:</span>{' '}
              <strong className="font-mono text-[#1E1713]">0969856119</strong>
            </div>
            <div>
              <span className="text-[#7B6E64]">Chủ tài khoản:</span>{' '}
              <strong className="text-[#1E1713]">LE THANH TUNG</strong>
            </div>
            <div>
              <span className="text-[#7B6E64]">Đơn vị thanh toán:</span>{' '}
              <strong className="text-[#8A6522]">VNĐ (Đúng theo bảng giá công bố)</strong>
            </div>
          </div>
          <p className="mt-2.5 border-t border-[#EDE2CF] pt-2.5 text-xs text-[#4A4039]">
            <strong>Nội dung chuyển khoản:</strong> Mã đơn tự động do hệ thống cấp dạng{' '}
            <code className="rounded bg-[#F4EAD8] px-1.5 py-0.5 font-mono font-bold text-[#6E4F1A]">
              VIPXXXXXX
            </code>{' '}
            (Gói VIP) hoặc{' '}
            <code className="rounded bg-[#F4EAD8] px-1.5 py-0.5 font-mono font-bold text-[#6E4F1A]">
              RTLXXXXXX
            </code>{' '}
            (Thiệp Bán Lẻ Độc Bản). Khi quét mã VietQR trên màn hình, số tiền và nội dung chuyển khoản đã
            được điền sẵn chính xác.
          </p>
        </div>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          2. Quy trình xác nhận đơn hàng &amp; thời điểm kích hoạt gói
        </h2>
        <ol className="list-decimal space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            Khách hàng đăng nhập tài khoản trên <strong>thiep2t.id.vn</strong>, chọn Gói VIP hoặc mẫu
            Thiệp Bán Lẻ Độc Bản muốn mở khóa để hệ thống khởi tạo mã đơn hàng kèm mã VietQR (mã đơn chờ
            thanh toán có hiệu lực trong <strong>15 phút</strong>).
          </li>
          <li>
            Khách hàng kiểm tra lại số tiền, tên tài khoản thụ hưởng <strong>LE THANH TUNG</strong> và
            thực hiện chuyển khoản trên ứng dụng ngân hàng của mình.
          </li>
          <li>
            Hệ thống đồng bộ biến động số dư tự động (tích hợp qua dịch vụ đối soát giao dịch{' '}
            <strong>SePay</strong>) kiểm tra mã đơn và tự động kích hoạt quyền lợi trên tài khoản ngay
            sau khi ngân hàng ghi có — thời gian kích hoạt thông thường từ <strong>5 – 30 giây</strong>.
          </li>
        </ol>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          3. Hướng xử lý khi chuyển sai nội dung hoặc nhầm số tiền
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            <strong>Chuyển đúng số tiền nhưng sai hoặc thiếu mã nội dung:</strong> Hệ thống tự động sẽ
            không nhận diện được mã đơn. Khách hàng vui lòng gửi ảnh biên lai chuyển khoản kèm email tài
            khoản tới{' '}
            <a
              href={`mailto:${OWNER_INFO.email}`}
              className="font-semibold text-[#8A6522] underline underline-offset-2"
            >
              {OWNER_INFO.email}
            </a>{' '}
            hoặc Zalo/SĐT{' '}
            <a
              href={`tel:${OWNER_INFO.phone}`}
              className="font-semibold text-[#8A6522] underline underline-offset-2"
            >
              {OWNER_INFO.phone}
            </a>
            ; chúng tôi sẽ kiểm tra sao kê và kích hoạt thủ công trong vòng <strong>15 – 30 phút</strong>{' '}
            (tối đa không quá 24 giờ).
          </li>
          <li>
            <strong>Chuyển thừa số tiền hoặc chuyển trùng 02 lần cho cùng một gói:</strong> Sau khi đối
            soát xác minh, Thiệp 2T kích hoạt gói theo đúng đơn hàng và <strong>hoàn trả 100% số tiền
            thừa / giao dịch trùng</strong> về tài khoản ngân hàng của khách hàng trong vòng 1 – 3 ngày làm
            việc (miễn phí chuyển khoản).
          </li>
          <li>
            <strong>Chuyển thiếu số tiền so với giá niêm yết:</strong> Gói dịch vụ chưa được kích hoạt tự
            động. Khách hàng có thể chuyển bổ sung phần còn thiếu (ghi đúng mã đơn) để hoàn tất kích hoạt,
            hoặc liên hệ yêu cầu hoàn lại toàn bộ số tiền đã chuyển nếu không còn nhu cầu sử dụng.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          4. Bảo mật thông tin thanh toán
        </h2>
        <p>
          Khách hàng thực hiện chuyển khoản hoàn toàn trên ứng dụng ngân hàng cá nhân của mình. Thiệp 2T{' '}
          <strong>không bao giờ yêu cầu</strong> cung cấp mật khẩu Internet Banking, mã PIN hay mã OTP.
          Xem thêm chi tiết bảng giá tại{' '}
          <Link to="/chinh-sach-gia" className="font-semibold text-[#8A6522] underline underline-offset-2">
            Chính sách giá
          </Link>{' '}
          và điều kiện hoàn tiền tại{' '}
          <Link to="/chinh-sach-hoan-tien" className="font-semibold text-[#8A6522] underline underline-offset-2">
            Chính sách cung cấp &amp; hoàn tiền
          </Link>
          .
        </p>
      </section>
    </InfoPageShell>
  );
};

/* ============================================================================
   5/6. CÁC ĐIỀU KIỆN HOẶC HẠN CHẾ TRONG VIỆC CUNG CẤP DỊCH VỤ (/dieu-kien-han-che-dich-vu)
   ============================================================================ */
export const ServiceLimitationsPage: React.FC = () => {
  const freeCount = useMemo(
    () => FULL_TEMPLATE_CATALOG.filter((tpl) => !tpl.isVip).length,
    []
  );

  usePageSeo({
    title: 'Điều Kiện & Hạn Chế Trong Việc Cung Cấp Dịch Vụ — Thiệp 2T',
    description:
      'Phạm vi cung cấp dịch vụ số thiệp cưới điện tử, giới hạn kỹ thuật theo từng gói và nội dung bị nghiêm cấm tại Thiệp 2T (thiep2t.id.vn).',
    canonicalPath: '/dieu-kien-han-che-dich-vu',
  });

  return (
    <InfoPageShell
      activeKind="limitations"
      eyebrow="Chính Sách 05 / 06 • Điều Kiện & Hạn Chế Dịch Vụ"
      title="Các Điều Kiện Hoặc Hạn Chế Trong Việc Cung Cấp Dịch Vụ"
      subtitle="Quy định rõ bản chất dịch vụ số trực tuyến, phạm vi phục vụ, giới hạn kỹ thuật theo từng gói và các nội dung bị nghiêm cấm trên hệ thống thiep2t.id.vn."
      updatedAt={POLICY_UPDATED_DATE}
      icon={<AlertTriangle className="h-6 w-6" />}
    >
      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          1. Bản chất sản phẩm &amp; phạm vi dịch vụ
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            <strong>Dịch vụ số trực tuyến (Digital Service):</strong> Thiệp 2T cung cấp nền tảng thiết kế,
            lưu trữ và chia sẻ <strong>thiệp cưới điện tử trực tuyến</strong> thông qua đường link trên
            tên miền <strong>thiep2t.id.vn</strong>. Dịch vụ <strong>không bao gồm</strong> in ấn, gia công
            hay giao nhận thiệp giấy vật lý (tính năng xem/xuất bố cục in mẫu giấy trên trình duyệt chỉ hỗ
            trợ tệp tham khảo điện tử để khách hàng tự sử dụng nếu có nhu cầu).
          </li>
          <li>
            <strong>Phạm vi địa lý &amp; ngôn ngữ:</strong> Dịch vụ hoạt động trực tuyến phục vụ khách hàng
            trên toàn lãnh thổ Việt Nam và người Việt ở nước ngoài có kết nối Internet. Giao diện quản trị
            và các mẫu thiệp được thiết kế mặc định bằng <strong>tiếng Việt</strong>.
          </li>
          <li>
            <strong>Yêu cầu thiết bị:</strong> Khách hàng và khách mời sử dụng trình duyệt web phổ biến
            (Chrome, Safari, Edge, Zalo/Facebook in-app browser) trên điện thoại hoặc máy tính có kết nối
            mạng ổn định.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          2. Giới hạn tính năng, dung lượng &amp; lưu trữ theo từng gói
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            <strong>Gói Cơ Bản (0 VNĐ):</strong> Sử dụng {freeCount} mẫu thiệp miễn phí; tối đa{' '}
            <strong>06 ảnh</strong> trong album ảnh cưới; tối đa <strong>50 lượt xác nhận tham dự (RSVP)</strong>{' '}
            trên mỗi thiệp; hiển thị dòng chữ ký thương hiệu <em>&ldquo;Bản Miễn Phí — Thiệp 2T&rdquo;</em>;
            không bao gồm tính năng cá nhân hóa tên từng khách mời, khóa mã PIN, tải tệp âm thanh riêng và
            xuất tệp Excel.
          </li>
          <li>
            <strong>Gói VIP Độc Bản (99.000 VNĐ):</strong> Mở khóa toàn bộ mẫu VIP tiêu chuẩn (không bao
            gồm các mẫu thuộc Bộ sưu tập Thiệp Bán Lẻ Độc Bản); không giới hạn số lượng ảnh tải lên trong
            Studio; giới hạn kỹ thuật chống spam tối đa <strong>5.000 lượt RSVP</strong> mỗi thiệp; cho
            phép chỉnh sửa nội dung không giới hạn số lần sau khi xuất bản.
          </li>
          <li>
            <strong>Thiệp Bán Lẻ Độc Bản (139.000 VNĐ – 349.000 VNĐ / mẫu):</strong> Áp dụng trọn bộ tính
            năng cao cấp riêng cho đúng mẫu thiết kế đã thanh toán mua lẻ.
          </li>
          <li>
            <strong>Giới hạn dung lượng tải lên:</strong> Mỗi lần tải tệp/dữ liệu lên máy chủ có giới hạn
            kỹ thuật tối đa <strong>15 MB</strong> (hệ thống tự động tối ưu kích thước ảnh nhằm đảm bảo tốc
            độ mở thiệp mượt mà trên mạng di động).
          </li>
          <li>
            <strong>Thời hạn lưu trữ:</strong> Đường link thiệp được duy trì liên tục trong quá trình vận
            hành dịch vụ cho đến khi khách hàng chủ động xóa hoặc tài khoản bị chấm dứt do vi phạm quy định.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          3. Hạn chế khách quan từ hạ tầng &amp; dịch vụ bên thứ ba
        </h2>
        <p>
          Khi khách hàng tự nhúng liên kết bên ngoài (như trình phát YouTube, Spotify hoặc đường dẫn Google
          Maps), khả năng hiển thị và phát âm thanh phụ thuộc vào trạng thái khả dụng của liên kết nguồn và
          chính sách trình duyệt của thiết bị người xem (ví dụ: trình duyệt di động có thể yêu cầu thao tác
          chạm của người dùng trước khi phát âm thanh, hoặc video nguồn bị chủ kênh xóa/chặn nhúng). Thiệp
          2T hoạt động độc lập, không phải đối tác chính thức của các nền tảng bên thứ ba này và không đảm
          bảo tính khả dụng vĩnh viễn cho nội dung nằm ngoài máy chủ của Thiệp 2T.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          4. Các nội dung và hành vi bị nghiêm cấm
        </h2>
        <p>
          Khách hàng sử dụng dịch vụ tại <strong>thiep2t.id.vn</strong> cam kết tuyệt đối không đăng tải
          hoặc sử dụng thiệp điện tử cho các mục đích sau:
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            Nội dung vi phạm pháp luật nước Cộng hòa Xã hội Chủ nghĩa Việt Nam, kích động bạo lực, xuyên
            tạc, vu khống hoặc trái với thuần phong mỹ tục.
          </li>
          <li>
            Hình ảnh, âm thanh, văn bản xâm phạm quyền sở hữu trí tuệ, bản quyền hoặc quyền hình ảnh cá nhân
            của tổ chức, cá nhân khác khi chưa được phép.
          </li>
          <li>
            Giả mạo thông tin hôn lễ hoặc lợi dụng tính năng hiển thị mã QR mừng cưới để thực hiện hành vi
            lừa đảo, chiếm đoạt tài sản.
          </li>
          <li>
            Can thiệp mã nguồn, gửi lưu lượng truy cập bất thường (spam/DDoS) hoặc khai thác lỗ hổng bảo
            mật của hệ thống.
          </li>
        </ul>
        <p>
          Thiệp 2T có quyền tạm ẩn hoặc xóa bỏ ngay lập tức các trang thiệp vi phạm các quy định trên mà
          không cần thông báo trước.
        </p>
      </section>
    </InfoPageShell>
  );
};

/* ============================================================================
   6/6. PHƯƠNG THỨC CUNG CẤP DỊCH VỤ, CHẤM DỨT DỊCH VỤ & HOÀN TIỀN (/chinh-sach-hoan-tien)
   ============================================================================ */
export const RefundPolicyPage: React.FC = () => {
  usePageSeo({
    title: 'Phương Thức Cung Cấp Dịch Vụ, Chấm Dứt Dịch Vụ & Hoàn Tiền — Thiệp 2T',
    description:
      'Quy định bàn giao dịch vụ số trực tuyến, thời gian kích hoạt, các trường hợp chấm dứt dịch vụ và điều kiện hoàn tiền tại Thiệp 2T (thiep2t.id.vn).',
    canonicalPath: '/chinh-sach-hoan-tien',
  });

  return (
    <InfoPageShell
      activeKind="refund"
      eyebrow="Chính Sách 06 / 06 • Cung Cấp Dịch Vụ & Hoàn Tiền"
      title="Phương Thức Cung Cấp Dịch Vụ, Chính Sách Chấm Dứt Dịch Vụ & Hoàn Tiền"
      subtitle="Quy định minh bạch về quy trình bàn giao dịch vụ số trực tuyến (không giao nhận vật lý), điều kiện tạm ngưng/chấm dứt dịch vụ và các trường hợp hủy đơn, hoàn tiền tại thiep2t.id.vn."
      updatedAt={POLICY_UPDATED_DATE}
      icon={<RotateCcw className="h-6 w-6" />}
    >
      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          1. Phương thức cung cấp &amp; bàn giao dịch vụ số
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            <strong>Không có giao nhận vật lý:</strong> Toàn bộ sản phẩm tại <strong>thiep2t.id.vn</strong>{' '}
            là dịch vụ số (thiệp cưới điện tử trực tuyến), vì vậy <strong>không phát sinh giao nhận hay
            vận chuyển hàng hóa vật lý</strong>.
          </li>
          <li>
            <strong>Hình thức bàn giao:</strong> Ngay khi hoàn tất thiết kế và xuất bản, khách hàng nhận
            trực tiếp <strong>đường link thiệp cưới riêng</strong> trên tên miền{' '}
            <code className="font-mono text-xs font-semibold">https://thiep2t.id.vn/cuoi/[ten-thiep]</code>{' '}
            trong tài khoản cá nhân để chia sẻ cho khách mời; trường hợp cần hỗ trợ bàn giao hoặc gửi lại
            thông tin đơn hàng, hệ thống hỗ trợ qua email{' '}
            <a
              href={`mailto:${OWNER_INFO.email}`}
              className="font-semibold text-[#8A6522] underline underline-offset-2"
            >
              {OWNER_INFO.email}
            </a>
            .
          </li>
          <li>
            <strong>Thời gian kích hoạt / bàn giao sau thanh toán:</strong> Quyền lợi Gói VIP hoặc mẫu Thiệp
            Bán Lẻ Độc Bản được kích hoạt tự động trong vòng <strong>5 – 30 giây</strong> sau khi hệ thống
            đối soát VietQR/SePay ghi nhận thanh toán thành công (hoặc trong vòng <strong>15 – 30 phút</strong>{' '}
            nếu cần đối soát thủ công do khách chuyển khoản sai nội dung).
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          2. Các trường hợp tạm ngưng hoặc chấm dứt dịch vụ
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            <strong>Chấm dứt theo yêu cầu của khách hàng:</strong> Vì dịch vụ chỉ thanh toán 01 lần (không
            tự động gia hạn), khách hàng có thể chủ động ngừng sử dụng, gỡ bỏ đường link thiệp hoặc yêu cầu
            xóa tài khoản bất kỳ lúc nào mà không phát sinh phí hủy.
          </li>
          <li>
            <strong>Tạm ngưng / chấm dứt do vi phạm:</strong> Thiệp 2T có quyền tạm khóa hiển thị hoặc chấm
            dứt cung cấp dịch vụ nếu phát hiện tài khoản đăng tải nội dung trái pháp luật, vi phạm bản
            quyền, giả mạo hoặc lợi dụng mã QR để lừa đảo tài chính.
          </li>
          <li>
            <strong>Bảo trì kỹ thuật:</strong> Trong trường hợp cần nâng cấp hoặc bảo trì hệ thống đột xuất,
            Thiệp 2T nỗ lực khôi phục dịch vụ trong thời gian ngắn nhất để không ảnh hưởng tới ngày lễ của
            khách hàng.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          3. Điều kiện hủy đơn và chính sách hoàn tiền
        </h2>
        <p>
          Trước khi thanh toán, khách hàng luôn có thể <strong>dùng thử miễn phí toàn bộ trình chỉnh sửa
          Studio và xem trước trực tiếp 100% mẫu thiệp</strong>. Chính sách hủy đơn và hoàn tiền được phân
          tách rõ theo 03 trường hợp sau:
        </p>

        <div className="space-y-3">
          <div className="rounded-xl border border-[#DFC79A]/70 bg-white/80 p-4">
            <h3 className="font-serif text-base font-semibold text-[#1E1713]">
              a) Hủy đơn trước khi bàn giao / lỗi giao dịch thanh toán (Hoàn tiền 100%)
            </h3>
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs text-[#4A4039] sm:text-sm">
              <li>Khách hàng hủy yêu cầu trước khi gói dịch vụ số được kích hoạt trên tài khoản.</li>
              <li>Khách hàng thanh toán trùng từ 02 lần trở lên cho cùng một gói (hoàn 100% giao dịch trùng).</li>
              <li>Khách hàng chuyển khoản thừa số tiền niêm yết (hoàn 100% phần chênh lệch).</li>
            </ul>
          </div>

          <div className="rounded-xl border border-[#DFC79A]/70 bg-white/80 p-4">
            <h3 className="font-serif text-base font-semibold text-[#1E1713]">
              b) Lỗi kỹ thuật nghiêm trọng từ hệ thống Thiệp 2T (Hoàn tiền 100%)
            </h3>
            <p className="mt-1.5 text-xs text-[#4A4039] sm:text-sm">
              Hoàn trả 100% số tiền đã thanh toán nếu tài khoản đã thanh toán thành công nhưng không thể
              kích hoạt gói, không thể xuất bản đường link thiệp hoặc không sử dụng được tính năng đã cam
              kết và bộ phận kỹ thuật Thiệp 2T không khắc phục được trong vòng <strong>24 giờ</strong> kể
              từ thời điểm tiếp nhận báo lỗi.
            </p>
          </div>

          <div className="rounded-xl border border-[#E8D9BF] bg-[#FAF7F2]/80 p-4">
            <h3 className="font-serif text-base font-semibold text-[#1E1713]">
              c) Sau khi thiệp đã kích hoạt &amp; bàn giao theo dữ liệu cá nhân hóa (Không áp dụng hoàn tiền)
            </h3>
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs text-[#4A4039] sm:text-sm">
              <li>
                Do đặc thù sản phẩm số đã được mở khóa quyền sử dụng ngay lập tức và bàn giao đường link
                thiệp theo nội dung cá nhân hóa của khách hàng, Thiệp 2T không áp dụng hoàn tiền khi gói
                dịch vụ đã kích hoạt đầy đủ, hoạt động bình thường nhưng khách hàng tự thay đổi nhu cầu cá
                nhân.
              </li>
              <li>
                Các giới hạn khách quan từ nền tảng bên thứ ba (như video YouTube bị xóa/chặn nhúng, quảng
                cáo của YouTube hoặc trình phát Spotify chỉ phát đoạn nghe thử khi người xem chưa đăng nhập)
                không phải lỗi kỹ thuật từ hệ thống Thiệp 2T và không thuộc diện hoàn tiền.
              </li>
              <li>
                Tài khoản bị chấm dứt do vi phạm nghiêm trọng pháp luật hoặc điều khoản sử dụng không thuộc
                diện hoàn tiền.
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          4. Quy trình &amp; thời gian hoàn tiền
        </h2>
        <ol className="list-decimal space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            Gửi yêu cầu hoàn tiền trong vòng <strong>07 ngày</strong> kể từ thời điểm giao dịch về email{' '}
            <a
              href={`mailto:${OWNER_INFO.email}`}
              className="font-semibold text-[#8A6522] underline underline-offset-2"
            >
              {OWNER_INFO.email}
            </a>{' '}
            hoặc SĐT/Zalo{' '}
            <a
              href={`tel:${OWNER_INFO.phone}`}
              className="font-semibold text-[#8A6522] underline underline-offset-2"
            >
              {OWNER_INFO.phone}
            </a>
            , kèm email tài khoản, mã đơn hàng, ảnh biên lai chuyển khoản và số tài khoản ngân hàng nhận
            hoàn trả.
          </li>
          <li>
            Thiệp 2T xác nhận tiếp nhận và kiểm tra đối soát trong vòng <strong>24 giờ</strong>.
          </li>
          <li>
            Sau khi xác nhận đủ điều kiện, tiền hoàn được chuyển khoản trực tiếp về tài khoản ngân hàng của
            khách hàng trong vòng <strong>1 – 3 ngày làm việc</strong> (khách hàng không phải chịu phí giao
            dịch hoàn tiền).
          </li>
        </ol>
      </section>
    </InfoPageShell>
  );
};

/* ============================================================================
   ĐIỀU KHOẢN SỬ DỤNG (/dieu-khoan-su-dung)
   ============================================================================ */
export const TermsOfServicePage: React.FC = () => {
  usePageSeo({
    title: 'Điều Khoản Sử Dụng — Thiệp 2T',
    description:
      'Điều khoản và quy định sử dụng dịch vụ thiết kế thiệp cưới điện tử trực tuyến tại Thiệp 2T (thiep2t.id.vn).',
    canonicalPath: '/dieu-khoan-su-dung',
  });

  return (
    <InfoPageShell
      activeKind="terms"
      eyebrow="Terms of Service • Quy Định Sử Dụng"
      title="Điều Khoản Sử Dụng"
      subtitle="Các quy định chung về quyền và nghĩa vụ của người dùng khi truy cập, tạo tài khoản và sử dụng dịch vụ thiệp cưới điện tử tại thiep2t.id.vn."
      updatedAt={POLICY_UPDATED_DATE}
      icon={<FileText className="h-6 w-6" />}
    >
      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          1. Chấp nhận điều khoản
        </h2>
        <p>
          Bằng việc truy cập, đăng ký tài khoản hoặc khởi tạo thiệp điện tử tại{' '}
          <strong>thiep2t.id.vn</strong>, khách hàng đồng ý tuân thủ Điều khoản sử dụng này cùng các chính
          sách công bố kèm theo gồm:{' '}
          <Link to="/chinh-sach-bao-mat" className="font-semibold text-[#8A6522] underline underline-offset-2">
            Chính sách bảo mật
          </Link>
          ,{' '}
          <Link to="/chinh-sach-gia" className="font-semibold text-[#8A6522] underline underline-offset-2">
            Chính sách giá
          </Link>
          ,{' '}
          <Link to="/chinh-sach-thanh-toan" className="font-semibold text-[#8A6522] underline underline-offset-2">
            Chính sách thanh toán
          </Link>
          ,{' '}
          <Link
            to="/dieu-kien-han-che-dich-vu"
            className="font-semibold text-[#8A6522] underline underline-offset-2"
          >
            Điều kiện &amp; hạn chế dịch vụ
          </Link>{' '}
          và{' '}
          <Link to="/chinh-sach-hoan-tien" className="font-semibold text-[#8A6522] underline underline-offset-2">
            Chính sách cung cấp &amp; hoàn tiền
          </Link>
          .
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          2. Tài khoản &amp; trách nhiệm người dùng
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>Khách hàng chịu trách nhiệm bảo mật thông tin đăng nhập và mọi thao tác phát sinh từ tài khoản của mình.</li>
          <li>
            Khách hàng đảm bảo thông tin hôn lễ, hình ảnh, âm thanh và mã QR ngân hàng nhập lên thiệp là
            chính xác, hợp pháp và thuộc quyền sử dụng của mình.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          3. Quyền sở hữu trí tuệ &amp; bản quyền
        </h2>
        <p>
          <strong>Nội dung do khách hàng tải lên:</strong> Khách hàng giữ nguyên quyền sở hữu đối với ảnh
          cưới, lời mời và thông tin cá nhân của mình; khách hàng cấp quyền cho Thiệp 2T lưu trữ và hiển
          thị nội dung đó nhằm phục vụ hoạt động của trang thiệp điện tử.
        </p>
        <p>
          <strong>Tài sản của Thiệp 2T:</strong> Mã nguồn, thiết kế giao diện, bố cục mẫu thiệp, hình minh
          họa độc quyền và thương hiệu Thiệp 2T thuộc quyền sở hữu của chủ sở hữu website; nghiêm cấm sao
          chép, trích xuất hoặc tái phân phối thương mại khi chưa có chấp thuận bằng văn bản.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          4. Nhạc nền &amp; liên kết nhúng từ bên thứ ba
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            Thiệp 2T không lưu trữ hay phân phối tệp nhạc có bản quyền trái phép. Với tùy chọn dán liên kết
            YouTube hoặc Spotify, hệ thống chỉ nhúng trình phát trực tiếp từ nền tảng nguồn.
          </li>
          <li>
            Thiệp 2T hoạt động độc lập, <strong>không liên kết đối tác, không được tài trợ hay đại diện
            chính thức</strong> cho YouTube, Spotify hay bất kỳ nền tảng âm nhạc bên thứ ba nào.
          </li>
          <li>
            Khách hàng tự chịu trách nhiệm về quyền sử dụng hợp pháp đối với liên kết ngoài hoặc tệp âm
            thanh riêng do mình chủ động tải lên thiệp.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          5. Sửa đổi điều khoản
        </h2>
        <p>
          Thiệp 2T có thể cập nhật nội dung Điều khoản sử dụng phù hợp với thực tế vận hành và quy định
          pháp luật, đồng thời công bố rõ ngày cập nhật mới nhất ở đầu trang.
        </p>
      </section>
    </InfoPageShell>
  );
};

/* ============================================================================
   LIÊN HỆ (/lien-he)
   ============================================================================ */
export const ContactPage: React.FC = () => {
  usePageSeo({
    title: 'Liên Hệ & Hỗ Trợ Khách Hàng — Thiệp 2T',
    description:
      'Liên hệ chủ sở hữu Thiệp 2T (thiep2t.id.vn) qua email lienhe@thiep2t.id.vn hoặc điện thoại/Zalo 0902185697 để được hỗ trợ thiết kế thiệp cưới online, kích hoạt VIP và giải đáp thắc mắc.',
    canonicalPath: '/lien-he',
  });

  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [topic, setTopic] = useState('Hỗ trợ thiết kế thiệp cưới');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(OWNER_INFO.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError(null);
    setSubmittedNotice(false);
    const trimmedName = name.trim();
    const trimmedContact = contact.trim();
    const trimmedMessage = message.trim();
    if (!trimmedName || !trimmedContact || !trimmedMessage) {
      setSubmitError('Vui lòng nhập đầy đủ họ tên, thông tin liên hệ và nội dung tin nhắn.');
      return;
    }

    setIsSubmitting(true);
    try {
      await apiClient.submitContactMessage({
        name: trimmedName,
        contact: trimmedContact,
        topic,
        message: trimmedMessage,
        website: honeypot,
      });

      setSubmittedNotice(true);
      setName('');
      setContact('');
      setMessage('');
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : `Không thể gửi tin nhắn lúc này. Vui lòng thử lại hoặc gửi email trực tiếp tới ${OWNER_INFO.email}.`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <InfoPageShell
      activeKind="contact"
      eyebrow="Contact & Support • Đồng Hành Cùng Dâu Rể"
      title="Liên Hệ Với Thiệp 2T"
      subtitle="Bạn cần hỗ trợ thiết kế thiệp, đối soát kích hoạt gói VIP, gửi phản ánh hoặc yêu cầu về quyền riêng tư? Hãy liên hệ trực tiếp qua các kênh chính thức bên dưới."
      updatedAt={POLICY_UPDATED_DATE}
      showOwnerBox={false}
      showPrintButton={false}
      icon={<MessageCircleHeart className="h-6 w-6" />}
    >
      {/* Contact Info Grid */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E8D9BF]/75 bg-white/75 p-4">
          <div className="flex items-center gap-2 text-[#8A6522]">
            <Mail className="h-4 w-4" />
            <span className="text-[11px] font-bold uppercase tracking-wider">Email chính thức</span>
          </div>
          <p className="mt-2 break-all font-semibold text-[#1E1713]">{OWNER_INFO.email}</p>
          <button
            type="button"
            onClick={handleCopyEmail}
            className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#DFC79A] bg-[#FAF4E8] px-3 py-1 text-[11px] font-semibold text-[#8A6522] transition hover:bg-[#F3E6CC]"
          >
            {copiedEmail ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            <span>{copiedEmail ? 'Đã sao chép' : 'Sao chép email'}</span>
          </button>
        </div>

        <div className="rounded-2xl border border-[#E8D9BF]/75 bg-white/75 p-4">
          <div className="flex items-center gap-2 text-[#8A6522]">
            <Phone className="h-4 w-4" />
            <span className="text-[11px] font-bold uppercase tracking-wider">Điện thoại / Zalo</span>
          </div>
          <p className="mt-2 font-semibold text-[#1E1713]">
            <a href={`tel:${OWNER_INFO.phone}`} className="hover:text-[#8A6522]">
              {OWNER_INFO.phone}
            </a>
          </p>
          <p className="mt-1 text-xs text-[#5C5149]">Chủ sở hữu: {OWNER_INFO.ownerName}</p>
        </div>

        <div className="rounded-2xl border border-[#E8D9BF]/75 bg-white/75 p-4">
          <div className="flex items-center gap-2 text-[#8A6522]">
            <MapPin className="h-4 w-4" />
            <span className="text-[11px] font-bold uppercase tracking-wider">Địa chỉ liên hệ</span>
          </div>
          <p className="mt-2 text-xs font-medium leading-relaxed text-[#1E1713] sm:text-sm">
            {OWNER_INFO.address}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E8D9BF]/75 bg-white/75 p-4">
          <div className="flex items-center gap-2 text-[#8A6522]">
            <Clock className="h-4 w-4" />
            <span className="text-[11px] font-bold uppercase tracking-wider">Thời gian phản hồi</span>
          </div>
          <p className="mt-2 font-semibold text-[#1E1713]">Tiếp nhận trong vòng 24 giờ</p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-[#5C5149]">
            <Globe className="h-3.5 w-3.5 shrink-0 text-[#8A6522]" />
            <span>Website chính thức: {OWNER_INFO.domain}</span>
          </p>
        </div>
      </div>

      {/* Contact Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-[#E8D9BF]/80 bg-white/70 p-5 sm:p-6"
      >
        <div>
          <h2 className="font-serif text-lg font-semibold text-[#1E1713]">Gửi tin nhắn cho Thiệp 2T</h2>
          <p className="mt-0.5 text-xs text-[#5C5149]">
            Điền thông tin bên dưới để gửi yêu cầu hỗ trợ hoặc phản ánh trực tiếp tới hộp thư{' '}
            {OWNER_INFO.email}.
          </p>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#3E342E]">Họ và tên *</span>
            <input
              type="text"
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: Nguyễn Minh Anh"
              className="w-full rounded-xl border border-[#DFC79A]/80 bg-white/90 px-3.5 py-2.5 text-sm text-[#1E1713] outline-none transition focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#3E342E]">Email hoặc số Zalo liên hệ *</span>
            <input
              type="text"
              required
              maxLength={120}
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="VD: email@gmail.com hoặc 09xx..."
              className="w-full rounded-xl border border-[#DFC79A]/80 bg-white/90 px-3.5 py-2.5 text-sm text-[#1E1713] outline-none transition focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20"
            />
          </label>
        </div>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-[#3E342E]">Chủ đề cần hỗ trợ</span>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full rounded-xl border border-[#DFC79A]/80 bg-white/90 px-3.5 py-2.5 text-sm text-[#1E1713] outline-none transition focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20"
          >
            <option>Hỗ trợ thiết kế thiệp cưới</option>
            <option>Hỗ trợ kích hoạt Gói VIP / Đối soát thanh toán</option>
            <option>Phản ánh, khiếu nại &amp; Yêu cầu hoàn tiền</option>
            <option>Báo lỗi kỹ thuật / Góp ý tính năng</option>
            <option>Yêu cầu về Chính sách bảo mật &amp; Xóa dữ liệu</option>
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-[#3E342E]">Nội dung chi tiết *</span>
          <textarea
            required
            rows={4}
            maxLength={2000}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Mô tả nội dung cần hỗ trợ (kèm link thiệp hoặc mã đơn nếu có để chúng tôi xử lý nhanh nhất)..."
            className="w-full rounded-xl border border-[#DFC79A]/80 bg-white/90 px-3.5 py-2.5 text-sm text-[#1E1713] outline-none transition focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20"
          />
        </label>

        {/* Hidden anti-spam honeypot field */}
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          aria-hidden="true"
          className="hidden"
        />

        {submitError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50/90 px-4 py-2.5 text-xs font-medium text-rose-700">
            {submitError}
          </div>
        )}

        {submittedNotice && (
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-xs font-medium text-emerald-800">
            <Heart className="mt-0.5 h-4 w-4 shrink-0 fill-emerald-500 text-emerald-600" />
            <span>
              <strong>Gửi yêu cầu thành công!</strong> Tin nhắn của bạn đã được chuyển trực tiếp tới
              đội ngũ Thiệp 2T ({OWNER_INFO.email}). Chúng tôi sẽ phản hồi trong vòng 24 giờ.
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-bridal-gold inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-wider transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-65"
          >
            <Send className="h-3.5 w-3.5 text-white" />
            <span>{isSubmitting ? 'Đang gửi tin nhắn...' : 'Gửi yêu cầu hỗ trợ'}</span>
          </button>
        </div>
      </form>
    </InfoPageShell>
  );
};
