import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  CreditCard,
  FileText,
  Globe,
  Heart,
  Info,
  Mail,
  MessageCircleHeart,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { FULL_TEMPLATE_CATALOG } from '../data/templateCatalog';
import { apiClient } from '../services/apiClient';
import { usePageSeo } from '../utils/seo';

type InfoPageKind = 'about' | 'privacy' | 'payment' | 'refund' | 'terms' | 'contact';

const INFO_NAV_ITEMS: { kind: InfoPageKind; label: string; to: string }[] = [
  { kind: 'about', label: 'Giới thiệu', to: '/gioi-thieu' },
  { kind: 'privacy', label: 'Bảo mật thông tin', to: '/chinh-sach-bao-mat' },
  { kind: 'payment', label: 'Quy định thanh toán', to: '/quy-dinh-thanh-toan' },
  { kind: 'refund', label: 'Hoàn tiền & Hủy dịch vụ', to: '/chinh-sach-hoan-tien' },
  { kind: 'terms', label: 'Điều khoản sử dụng', to: '/dieu-khoan-su-dung' },
  { kind: 'contact', label: 'Liên hệ', to: '/lien-he' },
];

const SUPPORT_EMAIL = 'lienhe@thiep2t.id.vn';

const InfoPageShell: React.FC<{
  activeKind: InfoPageKind;
  eyebrow: string;
  title: string;
  subtitle: string;
  updatedAt?: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}> = ({ activeKind, eyebrow, title, subtitle, updatedAt, icon, children }) => {
  return (
    <div className="relative min-h-[100dvh] overflow-x-clip text-[#2C2420]">
      {/* Fixed dreamy wedding garden backdrop matching the main LandingPage */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        <img
          src="/images/landing-wedding-venue-bg.webp"
          alt=""
          className="h-full w-full scale-105 object-cover object-center blur-[5px]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FAF5EC]/78 via-[#FDFBF7]/72 to-[#F7EFE4]/84" />
      </div>

      {/* Top Glass Header */}
      <header className="sticky top-0 z-30 border-b border-white/60 bg-white/55 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/75 bg-white/70 px-3 py-1.5 text-xs font-medium text-[#3E342E] transition hover:bg-white hover:text-[#8A6522]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Trang chủ</span>
            </Link>
            <Link to="/" className="hidden sm:inline-flex">
              <BrandLogo compact />
            </Link>
          </div>

          <Link
            to="/create"
            className="btn-bridal-gold inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition hover:-translate-y-0.5"
          >
            <Wand2 className="h-3.5 w-3.5 text-white" />
            <span>Tạo thiệp ngay</span>
          </Link>
        </div>
      </header>

      {/* Main Editorial Glass Card */}
      <main className="relative z-10 mx-auto max-w-4xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
        {/* Quick Tab Switcher across 4 Info Pages */}
        <nav
          aria-label="Điều hướng trang thông tin"
          className="mb-6 flex flex-wrap items-center justify-center gap-2"
        >
          {INFO_NAV_ITEMS.map((item) => {
            const isActive = item.kind === activeKind;
            return (
              <Link
                key={item.kind}
                to={item.to}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  isActive
                    ? 'border-[#C5A059] bg-[#2C2420] text-[#FFFDF9] shadow-md'
                    : 'border-white/75 bg-white/60 text-[#4A4039] backdrop-blur-md hover:bg-white hover:text-[#8A6522]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Hero Title Card */}
        <article className="overflow-hidden rounded-[28px] border border-white/80 bg-white/72 shadow-[0_24px_60px_-24px_rgba(36,27,22,0.22)] backdrop-blur-xl">
          <div className="border-b border-[#E8D9BF]/60 bg-gradient-to-b from-white/75 to-white/35 px-6 py-8 text-center sm:px-10 sm:py-10">
            <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#DFC79A]/80 bg-white/85 text-[#8A6522] shadow-sm">
              {icon}
            </div>
            <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#8A6522]">
              {eyebrow}
            </p>
            <h1 className="mt-2 font-serif text-2xl font-semibold text-[#1E1713] sm:text-4xl">
              {title}
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#4A4039]">
              {subtitle}
            </p>
            {updatedAt && (
              <p className="mt-3 text-[11px] font-medium text-[#7B6E64]">
                Cập nhật lần cuối: {updatedAt}
              </p>
            )}
          </div>

          <div className="space-y-7 px-6 py-7 text-sm leading-relaxed text-[#3A302A] sm:px-10 sm:py-9">
            {children}
          </div>
        </article>

        {/* Compact Footer */}
        <footer className="mt-10 text-center text-xs text-[#5C5149]">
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
            © {new Date().getFullYear()} Thiệp 2T (thiep2t.id.vn) — Gửi trọn yêu thương ngày chung đôi.
          </p>
        </footer>
      </main>
    </div>
  );
};

export const AboutPage: React.FC = () => {
  usePageSeo({
    title: 'Giới Thiệu Thiệp 2T — Studio Thiết Kế Thiệp Cưới & Sinh Nhật Online',
    description:
      'Tìm hiểu về Thiệp 2T (thiep2t.id.vn) — nền tảng thiết kế thiệp cưới điện tử tinh tế tại Việt Nam với 5 bộ thiệp Cổ Điển & Hoàng Kim Ánh Kim tinh tuyển.',
    canonicalPath: '/gioi-thieu',
  });

  return (
    <InfoPageShell
      activeKind="about"
      eyebrow="Về Thiệp 2T • Bridal Stationery Atelier"
      title="Giới Thiệu Về Thiệp 2T"
      subtitle="Nền tảng thiết kế thiệp cưới điện tử & thiệp sinh nhật online hiện đại, giúp các cặp đôi tự tay tạo tấm thiệp tinh tế chỉ trong 3 phút ngay trên điện thoại."
      icon={<Info className="h-6 w-6" />}
    >
      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold text-[#1E1713]">1. Câu chuyện của Thiệp 2T</h2>
        <p>
          <strong>Thiệp 2T (thiep2t.id.vn)</strong> ra đời với mong muốn biến trải nghiệm gửi thiệp mời
          truyền thống trở nên tinh tế, tiết kiệm thời gian nhưng vẫn giữ trọn sự trang trọng và cảm xúc
          cho ngày trọng đại. Thay vì những mẫu thiệp rập khuôn, mỗi thiết kế tại Thiệp 2T được chăm chút
          từ phông chữ, sắc màu, bố cục cho đến trải nghiệm mở phong bì tương tác sống động.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold text-[#1E1713]">
          2. Điểm nổi bật dành cho dâu rể &amp; gia đình
        </h2>
        <div className="grid gap-3.5 sm:grid-cols-2">
          {[
            {
              title: `${FULL_TEMPLATE_CATALOG.length} Mẫu Bố Cục Độc Bản`,
              desc: 'Đa dạng từ Truyền thống Việt Nam (Song Hỷ, Lạc Việt, Sơn Mài), Hiện đại tối giản, Sân vườn hoa lá đến Gen Z, Chibi và Thiệp Sinh Nhật.',
            },
            {
              title: '40 Kiểu Mở Thiệp 3D & Full Màn Hình',
              desc: 'Từ màn lụa full màn hình nhẹ nhàng, cửa kính cẩm thạch, hộp nhẫn cưới, đồng hồ quả quýt, mành trúc đến hộp nhạc và xé tem hàng không.',
            },
            {
              title: 'Tiện Ích Cưới Thông Minh 1 Chạm',
              desc: 'Tự động quy đổi ngày Âm lịch, lưu sự kiện vào lịch iPhone/Google Calendar (.ics), chỉ đường Google Maps, phát nhạc hôn lễ và hộp lì xì VietQR.',
            },
            {
              title: 'Quản Lý Khách Mời RSVP & Xuất Excel',
              desc: 'Cá nhân hóa lời mời theo tên từng khách gửi qua Zalo/Messenger, thu thập xác nhận tham dự & lời chúc phúc và xuất file Excel (.xlsx) chuẩn.',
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
        <h2 className="font-serif text-xl font-semibold text-[#1E1713]">3. Cam kết trải nghiệm</h2>
        <p>
          Thiệp 2T hoạt động hoàn toàn trên nền tảng web, không cần cài ứng dụng, tối ưu mượt mà cho cả
          điện thoại iOS, Android và máy tính. Chúng tôi không ngừng cập nhật thêm mẫu thiệp mới, tối ưu
          tốc độ tải trang và bảo vệ an toàn dữ liệu của từng cặp đôi.
        </p>
        <div className="pt-2">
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

export const PrivacyPolicyPage: React.FC = () => {
  usePageSeo({
    title: 'Chính Sách Bảo Mật (Privacy Policy) — Thiệp 2T',
    description:
      'Chính sách bảo mật thông tin cá nhân, hình ảnh, danh sách khách mời RSVP và quyền riêng tư của người dùng tại Thiệp 2T (thiep2t.id.vn).',
    canonicalPath: '/chinh-sach-bao-mat',
  });

  return (
    <InfoPageShell
      activeKind="privacy"
      eyebrow="Privacy Policy • Bảo Mật Thông Tin"
      title="Chính Sách Bảo Mật Thông Tin"
      subtitle="Thiệp 2T tôn trọng và cam kết bảo vệ quyền riêng tư, hình ảnh cưới, thông tin giao dịch và dữ liệu khách mời theo quy định pháp luật Việt Nam."
      updatedAt="23/12/2026"
      icon={<ShieldCheck className="h-6 w-6" />}
    >
      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          1. Thông tin chúng tôi thu thập
        </h2>
        <p>Khi bạn sử dụng dịch vụ tại <strong>thiep2t.id.vn</strong>, chúng tôi có thể thu thập:</p>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            <strong>Thông tin tài khoản:</strong> Họ tên, địa chỉ email, số điện thoại hoặc thông tin đăng
            nhập Google do bạn chủ động cung cấp khi tạo tài khoản.
          </li>
          <li>
            <strong>Nội dung thiệp thiết kế:</strong> Tên cô dâu, chú rể, gia đình hai bên, thời gian/địa
            điểm tổ chức, album ảnh cưới, file nhạc hoặc mã QR mừng cưới mà bạn chủ động nhập và tải lên.
          </li>
          <li>
            <strong>Dữ liệu khách mời (RSVP &amp; Lời chúc):</strong> Họ tên, số điện thoại (nếu có),
            trạng thái tham dự, số người đi cùng và lời chúc phúc do khách mời tự nguyện gửi trên trang
            thiệp công khai.
          </li>
          <li>
            <strong>Dữ liệu giao dịch nâng cấp VIP:</strong> Mã đơn hàng (`VIPXXXXXX`), thời điểm thanh toán
            và trạng thái kích hoạt gói. Thiệp 2T <strong>không lưu trữ</strong> mật khẩu ngân hàng, mã PIN,
            OTP hay thông tin thẻ thanh toán của bạn.
          </li>
          <li>
            <strong>Dữ liệu kỹ thuật cơ bản:</strong> Loại trình duyệt, thiết bị và bộ nhớ tạm
            (`localStorage`/`sessionStorage`) nhằm lưu bản nháp thiết kế và tối ưu tốc độ hiển thị.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          2. Mục đích sử dụng thông tin
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>Khởi tạo, lưu trữ và hiển thị đường link thiệp online của bạn tới khách mời.</li>
          <li>Tổng hợp danh sách xác nhận tham dự (RSVP), lời chúc phúc và hỗ trợ xuất file Excel (.xlsx).</li>
          <li>Xác thực tài khoản, kích hoạt quyền lợi Gói VIP và hỗ trợ kỹ thuật khi bạn yêu cầu.</li>
          <li>Phòng chống spam, lạm dụng hệ thống và nâng cao chất lượng dịch vụ.</li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          3. Lưu trữ, bảo mật &amp; chia sẻ dữ liệu
        </h2>
        <p>
          Toàn bộ kết nối tới Thiệp 2T đều được mã hóa bằng giao thức bảo mật <strong>HTTPS/TLS</strong>.
          Mật khẩu người dùng được mã hóa một chiều và phiên đăng nhập được bảo vệ bằng mã xác thực an toàn.
        </p>
        <p>
          <strong>Cam kết tuyệt đối:</strong> Thiệp 2T <strong>không bán, cho thuê hoặc trao đổi</strong>{' '}
          thông tin cá nhân, hình ảnh cưới hay danh sách khách mời của bạn cho bất kỳ bên thứ ba nào vì
          mục đích quảng cáo trái phép. Dữ liệu thiệp chỉ hiển thị công khai tại đường link do chính bạn
          xuất bản và chia sẻ (bạn có thể bật thêm mật khẩu riêng tư cho thiệp VIP nếu cần).
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          4. Cookie &amp; dịch vụ tích hợp của bên thứ ba
        </h2>
        <p>
          Website sử dụng cookie / bộ nhớ trình duyệt để duy trì trạng thái đăng nhập và lưu bản nháp thiệp
          của bạn. Một số tính năng tiện ích có kết nối tới dịch vụ bên thứ ba đáng tin cậy như Cloudflare
          (tăng tốc &amp; bảo vệ CDN), Google Fonts (hiển thị phông chữ), Google Maps (mở chỉ đường) và
          VietQR (tạo hình mã QR ngân hàng). Bạn có thể quản lý hoặc xóa cookie bất kỳ lúc nào trong phần
          cài đặt trình duyệt.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          5. Nội dung nhúng từ bên thứ ba (YouTube / Spotify)
        </h2>
        <p>
          Khi người dùng lựa chọn nhúng nhạc nền qua trình phát của <strong>YouTube</strong> hoặc{' '}
          <strong>Spotify</strong> trên thiệp mời, trình phát nhúng (iframe) sẽ kết nối trực tiếp tới máy
          chủ của YouTube (Google) hoặc Spotify. Quá trình tải và phát nhạc này có thể tự động gửi các dữ
          liệu kỹ thuật (như địa chỉ IP, loại trình duyệt, thiết bị, trạng thái phát) cũng như đặt hoặc đọc
          cookie từ phía YouTube/Spotify theo chính sách quyền riêng tư riêng của từng nền tảng.
        </p>
        <p>
          Thiệp 2T không thu thập, không kiểm soát và không truy cập vào dữ liệu hay cookie do YouTube hoặc
          Spotify xử lý. Bạn và khách mời có thể tham khảo trực tiếp chính sách bảo mật của Google/YouTube
          và Spotify để quản lý quyền riêng tư trình duyệt của mình.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          6. Quyền của người dùng đối với dữ liệu cá nhân
        </h2>
        <p>
          Phù hợp với Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân, bạn có toàn quyền xem, chỉnh sửa nội
          dung thiệp, xuất danh sách khách mời ra file Excel hoặc yêu cầu xóa bỏ thiệp và dữ liệu tài khoản bất
          cứ lúc nào. Mọi yêu cầu liên quan đến quyền riêng tư vui lòng gửi về{' '}
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="font-semibold text-[#8A6522] underline underline-offset-2"
          >
            {SUPPORT_EMAIL}
          </a>{' '}
          hoặc qua trang{' '}
          <Link to="/lien-he" className="font-semibold text-[#8A6522] underline underline-offset-2">
            Liên hệ
          </Link>
          .
        </p>
      </section>
    </InfoPageShell>
  );
};

export const PaymentPolicyPage: React.FC = () => {
  usePageSeo({
    title: 'Quy Định Thanh Toán — Thiệp 2T',
    description:
      'Quy định thanh toán gói VIP, phương thức chuyển khoản VietQR MB Bank tự động, thời gian kích hoạt và quy trình đối soát tại Thiệp 2T (thiep2t.id.vn).',
    canonicalPath: '/quy-dinh-thanh-toan',
  });

  return (
    <InfoPageShell
      activeKind="payment"
      eyebrow="Payment Policy • Thanh Toán Minh Bạch"
      title="Quy Định Thanh Toán"
      subtitle="Hướng dẫn chi tiết phương thức thanh toán VietQR tự động, mức phí niêm yết minh bạch và cam kết kích hoạt Gói VIP nhanh chóng tại Thiệp 2T."
      updatedAt="20/12/2026"
      icon={<CreditCard className="h-6 w-6" />}
    >
      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          1. Bảng giá &amp; hình thức dịch vụ
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            <strong>Gói Cơ Bản (0đ — Miễn phí):</strong> Tạo, chỉnh sửa và xuất bản thiệp cưới / thiệp sinh nhật
            online với các mẫu miễn phí, đầy đủ tính năng RSVP, sổ lưu bút, chỉ đường Google Maps, nhạc nền và mã
            QR mừng cưới.
          </li>
          <li>
            <strong>Gói VIP Độc Bản (99.000đ — giá gốc 169.000đ):</strong> Thanh toán <strong>01 lần duy nhất</strong>{' '}
            cho toàn bộ quyền lợi VIP trọn đời trên tài khoản (mở khóa toàn bộ kho mẫu VIP, cá nhân hóa tên từng
            khách mời &amp; tạo link Zalo hàng loạt, Video Pre-Wedding, Dress Code, 5 hiệu ứng rơi VIP, khóa mã PIN
            riêng tư, xóa logo thương hiệu, tải nhạc MP3 riêng và xuất file Excel khách mời).
          </li>
          <li>
            <strong>Không tự động gia hạn:</strong> Thiệp 2T không thu phí định kỳ hàng tháng và không phát sinh
            bất kỳ chi phí ẩn nào sau khi nâng cấp.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          2. Phương thức thanh toán chính thức (VietQR tự động)
        </h2>
        <p>
          Toàn bộ giao dịch nâng cấp Gói VIP trên <strong>thiep2t.id.vn</strong> được thực hiện bằng hình thức{' '}
          <strong>chuyển khoản ngân hàng qua mã VietQR</strong> trực tiếp tới tài khoản chính chủ duy nhất:
        </p>
        <div className="rounded-2xl border border-[#DFC79A]/80 bg-[#FFFDF8]/90 p-4 text-xs sm:text-sm">
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <span className="text-[#7B6E64]">Ngân hàng:</span>{' '}
              <strong className="text-[#1E1713]">MB Bank (Ngân hàng Quân Đội)</strong>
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
              <span className="text-[#7B6E64]">Số tiền niêm yết:</span>{' '}
              <strong className="text-[#8A6522]">99.000đ / 1 lần</strong>
            </div>
          </div>
          <p className="mt-2.5 border-t border-[#EDE2CF] pt-2.5 text-xs text-[#4A4039]">
            <strong>Nội dung chuyển khoản:</strong> Mã đơn tự động dạng{' '}
            <code className="rounded bg-[#F4EAD8] px-1.5 py-0.5 font-mono font-bold text-[#6E4F1A]">
              VIPXXXXXX
            </code>{' '}
            hiển thị ngay trong hộp thoại nâng cấp VIP (mã QR đã điền sẵn số tiền và nội dung chính xác).
          </p>
        </div>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          3. Thời gian xác nhận &amp; kích hoạt dịch vụ
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            <strong>Kích hoạt tự động 24/7:</strong> Khi chuyển khoản đúng số tiền và đúng mã nội dung{' '}
            <code className="font-mono text-xs font-semibold">VIPXXXXXX</code>, hệ thống đối soát tự động (SePay /
            VietQR) sẽ kích hoạt Gói VIP ngay lập tức trong vòng <strong>5 – 30 giây</strong>.
          </li>
          <li>
            <strong>Hiệu lực mã QR thanh toán:</strong> Mỗi mã đơn chờ thanh toán có hiệu lực tối ưu trong{' '}
            <strong>15 phút</strong>. Nếu quá 15 phút chưa chuyển khoản, vui lòng tạo mã VietQR mới để đảm bảo
            đối soát tức thì.
          </li>
          <li>
            <strong>Đối soát thủ công hỗ trợ 24/7:</strong> Trường hợp bạn chuyển khoản đúng tiền nhưng ghi sai
            hoặc thiếu mã nội dung, hoặc đường truyền ngân hàng chậm trễ khiến gói chưa tự động mở khóa, đội ngũ
            Thiệp 2T sẽ kiểm tra và kích hoạt thủ công trong vòng <strong>15 – 30 phút</strong> ngay khi nhận được
            ảnh biên lai.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          4. Bảo mật thanh toán &amp; hỗ trợ sự cố
        </h2>
        <p>
          Thiệp 2T <strong>không yêu cầu cung cấp mật khẩu ngân hàng, mã OTP hay thông tin thẻ tín dụng</strong>.
          Khách hàng thanh toán trực tiếp trên ứng dụng ngân hàng chính thức của mình bằng quét mã VietQR.
        </p>
        <p>
          Mọi thắc mắc về thanh toán hoặc cần đối soát giao dịch, vui lòng gửi thông tin kèm ảnh biên lai qua{' '}
          <Link to="/lien-he" className="font-semibold text-[#8A6522] underline underline-offset-2">
            trang Liên hệ
          </Link>{' '}
          hoặc email{' '}
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="font-semibold text-[#8A6522] underline underline-offset-2"
          >
            {SUPPORT_EMAIL}
          </a>
          . Tham khảo thêm{' '}
          <Link to="/chinh-sach-hoan-tien" className="font-semibold text-[#8A6522] underline underline-offset-2">
            Chính sách hoàn tiền &amp; hủy dịch vụ
          </Link>
          .
        </p>
      </section>
    </InfoPageShell>
  );
};

export const RefundPolicyPage: React.FC = () => {
  usePageSeo({
    title: 'Chính Sách Hoàn Tiền & Hủy Dịch Vụ (Sản Phẩm Số) — Thiệp 2T',
    description:
      'Quy định hoàn tiền, hủy dịch vụ và xử lý sự cố thanh toán cho sản phẩm số thiệp cưới điện tử & Gói VIP tại Thiệp 2T (thiep2t.id.vn).',
    canonicalPath: '/chinh-sach-hoan-tien',
  });

  return (
    <InfoPageShell
      activeKind="refund"
      eyebrow="Refund & Cancellation • Sản Phẩm Số"
      title="Chính Sách Hoàn Tiền & Hủy Dịch Vụ"
      subtitle="Quy định minh bạch về hoàn tiền, đổi gói và hủy dịch vụ đối với sản phẩm số (thiệp điện tử & Gói VIP) nhằm bảo vệ quyền lợi chính đáng của khách hàng."
      updatedAt="23/12/2026"
      icon={<RotateCcw className="h-6 w-6" />}
    >
      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          1. Đặc thù của sản phẩm số (Digital Product)
        </h2>
        <p>
          Thiệp cưới điện tử và quyền lợi <strong>Gói VIP Độc Bản</strong> tại <strong>Thiệp 2T</strong> là sản
          phẩm số được bàn giao và mở khóa toàn bộ tính năng trực tuyến ngay lập tức sau khi hệ thống xác nhận
          thanh toán. Trước khi nâng cấp, người dùng luôn có thể <strong>dùng thử miễn phí toàn bộ trình chỉnh sửa
          Studio và xem trước trực tiếp 100% mẫu thiệp</strong> (bao gồm cả các mẫu VIP) để đảm bảo phù hợp với nhu
          cầu của mình.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          2. Các trường hợp được hoàn tiền 100%
        </h2>
        <p>Thiệp 2T cam kết <strong>hoàn tiền 100%</strong> giá trị thanh toán trong các trường hợp sau:</p>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            <strong>Thanh toán trùng lặp:</strong> Khách hàng vô tình chuyển khoản từ 02 lần trở lên cho cùng một
            tài khoản / đơn nâng cấp Gói VIP → hoàn lại 100% số tiền của các giao dịch bị trùng.
          </li>
          <li>
            <strong>Chuyển thừa số tiền:</strong> Khách hàng chuyển khoản cao hơn mức giá niêm yết (99.000đ) → hoàn
            lại 100% phần tiền chênh lệch.
          </li>
          <li>
            <strong>Lỗi kỹ thuật từ hệ thống Thiệp 2T:</strong> Tài khoản đã thanh toán thành công nhưng không thể
            kích hoạt Gói VIP, không thể xuất bản hoặc sử dụng tính năng VIP đã cam kết và đội ngũ kỹ thuật không
            thể khắc phục trong vòng <strong>24 giờ</strong> kể từ khi tiếp nhận báo lỗi.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          3. Các trường hợp không áp dụng hoàn tiền
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            Tài khoản đã được kích hoạt Gói VIP thành công và khách hàng đã sử dụng quyền lợi sản phẩm số (xuất bản
            thiệp VIP, tạo link mời cá nhân hóa, xóa logo thương hiệu, tải nhạc riêng hoặc xuất file Excel khách
            mời).
          </li>
          <li>
            Khách hàng thay đổi nhu cầu cá nhân, đổi ý hoặc chọn nhầm nền tảng sau khi gói dịch vụ số đã được kích
            hoạt đầy đủ và hoạt động bình thường.
          </li>
          <li>
            <strong>Giới hạn phát nhạc từ nền tảng bên thứ ba:</strong> Các tình huống phát sinh từ nguồn
            nhúng ngoài như video YouTube bị chủ kênh xóa/ẩn, bị chặn nhúng theo tên miền hoặc khu vực, hiển
            thị quảng cáo của YouTube, trình duyệt thiết bị chặn tự động phát âm thanh, hoặc trình phát
            Spotify chỉ phát đoạn nghe thử (preview) khi người xem chưa đăng nhập tài khoản Spotify{' '}
            <strong>không phải là lỗi kỹ thuật của hệ thống Thiệp 2T</strong> và không thuộc phạm vi hoàn
            tiền.
          </li>
          <li>
            Tài khoản bị tạm ngừng hoặc chấm dứt do vi phạm nghiêm trọng{' '}
            <Link to="/dieu-khoan-su-dung" className="font-semibold text-[#8A6522] underline underline-offset-2">
              Điều khoản sử dụng
            </Link>{' '}
            (lừa đảo tài chính, phát tán nội dung trái pháp luật).
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          4. Chính sách hủy dịch vụ &amp; xóa dữ liệu
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            <strong>Không ràng buộc gia hạn:</strong> Gói VIP chỉ thanh toán 01 lần duy nhất, không lưu thẻ và
            không tự động trừ tiền định kỳ, nên khách hàng không cần lo lắng về phí gia hạn.
          </li>
          <li>
            <strong>Chủ động ngừng hiển thị hoặc xóa tài khoản:</strong> Bạn có thể dừng sử dụng dịch vụ, chỉnh sửa
            nội dung hoặc yêu cầu xóa vĩnh viễn trang thiệp và tài khoản bất cứ lúc nào mà không mất bất kỳ khoản
            phí hủy nào.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          5. Quy trình &amp; thời gian xử lý hoàn tiền
        </h2>
        <ol className="list-decimal space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            Gửi yêu cầu trong vòng <strong>07 ngày</strong> kể từ thời điểm giao dịch qua{' '}
            <Link to="/lien-he" className="font-semibold text-[#8A6522] underline underline-offset-2">
              trang Liên hệ
            </Link>{' '}
            hoặc email{' '}
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="font-semibold text-[#8A6522] underline underline-offset-2"
            >
              {SUPPORT_EMAIL}
            </a>
            , kèm email tài khoản, mã đơn <code className="font-mono text-xs font-semibold">VIPXXXXXX</code>, ảnh
            biên lai chuyển khoản và thông tin tài khoản ngân hàng nhận hoàn tiền.
          </li>
          <li>
            Đội ngũ Thiệp 2T xác minh giao dịch và phản hồi kết quả trong vòng <strong>24 giờ</strong> (hỗ trợ
            24/7).
          </li>
          <li>
            Sau khi xác nhận đủ điều kiện, số tiền hoàn trả sẽ được chuyển trực tiếp về tài khoản ngân hàng của
            khách hàng trong vòng <strong>1 – 3 ngày làm việc</strong> (miễn phí giao dịch hoàn tiền).
          </li>
        </ol>
      </section>
    </InfoPageShell>
  );
};

export const TermsOfServicePage: React.FC = () => {
  usePageSeo({
    title: 'Điều Khoản Sử Dụng (Terms of Service) — Thiệp 2T',
    description:
      'Điều khoản và quy định sử dụng dịch vụ thiết kế thiệp cưới online và thiệp sinh nhật điện tử tại Thiệp 2T (thiep2t.id.vn).',
    canonicalPath: '/dieu-khoan-su-dung',
  });

  return (
    <InfoPageShell
      activeKind="terms"
      eyebrow="Terms of Service • Quy Định Sử Dụng"
      title="Điều Khoản Sử Dụng"
      subtitle="Các quy định cơ bản nhằm đảm bảo trải nghiệm an toàn, minh bạch và tôn trọng bản quyền cho mọi người dùng Thiệp 2T."
      updatedAt="23/12/2026"
      icon={<FileText className="h-6 w-6" />}
    >
      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          1. Chấp nhận điều khoản
        </h2>
        <p>
          Bằng việc truy cập, đăng ký tài khoản hoặc tạo thiệp tại <strong>thiep2t.id.vn</strong>, bạn
          đồng ý tuân thủ các Điều khoản sử dụng này cùng{' '}
          <Link
            to="/chinh-sach-bao-mat"
            className="font-semibold text-[#8A6522] underline underline-offset-2"
          >
            Chính sách bảo mật
          </Link>{' '}
          của Thiệp 2T.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          2. Tài khoản &amp; trách nhiệm người dùng
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>Bạn chịu trách nhiệm bảo mật thông tin đăng nhập và mọi hoạt động phát sinh từ tài khoản của mình.</li>
          <li>
            Bạn cam kết thông tin, hình ảnh, nhạc nền và mã QR ngân hàng đăng tải lên thiệp là chính xác,
            thuộc quyền sử dụng hợp pháp của bạn và không xâm phạm quyền lợi của tổ chức/cá nhân khác.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          3. Quyền sở hữu trí tuệ &amp; bản quyền
        </h2>
        <p>
          <strong>Nội dung của bạn:</strong> Bạn giữ toàn bộ quyền sở hữu đối với ảnh cưới, lời mời và
          thông tin cá nhân mà bạn tải lên Thiệp 2T. Bạn chỉ cấp phép cho hệ thống lưu trữ và hiển thị nội
          dung đó trên trang thiệp của bạn.
        </p>
        <p>
          <strong>Tài sản của Thiệp 2T:</strong> Giao diện, mã nguồn, bố cục mẫu thiệp, hiệu ứng hoạt ảnh
          và thương hiệu Thiệp 2T thuộc quyền sở hữu của Thiệp 2T; không được sao chép, trích xuất hoặc tái
          phân phối vì mục đích thương mại khi chưa có sự đồng ý bằng văn bản.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          4. Nhạc nền &amp; Nội dung nhúng từ bên thứ ba (YouTube / Spotify)
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            <strong>Không lưu trữ MP3 trái phép:</strong> Thiệp 2T không sao chép, lưu trữ hay phân phối các
            tệp MP3 có bản quyền trái phép trên máy chủ. Đối với nhạc nền từ YouTube hoặc Spotify, hệ thống
            chỉ cung cấp công cụ nhúng trực tiếp trình phát (embed) từ chính nền tảng nguồn.
          </li>
          <li>
            <strong>Độc lập với bên thứ ba:</strong> Thiệp 2T hoạt động độc lập, <strong>không liên kết đối
            tác, không được tài trợ hay đại diện chính thức</strong> cho YouTube (Google) hoặc Spotify.
          </li>
          <li>
            <strong>Trách nhiệm khi gắn liên kết ngoài:</strong> Khách hàng tự chịu hoàn toàn trách nhiệm
            khi chủ động dán liên kết YouTube/Spotify bên ngoài vào thiệp và cam kết tuân thủ điều khoản sử
            dụng của các nền tảng đó.
          </li>
          <li>
            <strong>Không đảm bảo khả dụng vĩnh viễn:</strong> Do nội dung thuộc quản lý của bên thứ ba,
            Thiệp 2T không đảm bảo liên kết YouTube/Spotify luôn phát được vĩnh viễn (có thể gián đoạn nếu
            video bị xóa, bị chủ sở hữu tắt tính năng nhúng, chèn quảng cáo, thay đổi cài đặt bản quyền hoặc
            chính sách trình duyệt).
          </li>
          <li>
            <strong>Tệp âm thanh riêng (tách biệt với nhúng link):</strong> Đối với các thiệp có sử dụng tệp
            âm thanh/MP3 riêng (nếu tính năng này được cung cấp hoặc còn lưu trên thiệp cũ), mục này tách
            biệt hoàn toàn với tính năng nhúng YouTube/Spotify; người dùng tự chịu trách nhiệm pháp lý và
            quyền sở hữu hợp pháp đối với tệp âm thanh mình tải lên.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          5. Gói Miễn Phí &amp; Gói VIP
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>
            <strong>Gói Cơ Bản (Miễn Phí):</strong> Cho phép tạo, chỉnh sửa và xuất bản thiệp online với
            các mẫu miễn phí cùng đầy đủ tính năng RSVP, Google Maps, nhạc nền và VietQR.
          </li>
          <li>
            <strong>Gói VIP Độc Bản:</strong> Mở khóa toàn bộ kho mẫu VIP, tính năng cá nhân hóa tên từng
            khách mời, mật khẩu riêng tư, xóa dấu thương hiệu và hỗ trợ ưu tiên.
          </li>
          <li>
            Quy trình thanh toán VietQR, kích hoạt gói và hoàn tiền sản phẩm số được quy định chi tiết tại{' '}
            <Link to="/quy-dinh-thanh-toan" className="font-semibold text-[#8A6522] underline underline-offset-2">
              Quy định thanh toán
            </Link>{' '}
            và{' '}
            <Link to="/chinh-sach-hoan-tien" className="font-semibold text-[#8A6522] underline underline-offset-2">
              Chính sách hoàn tiền &amp; hủy dịch vụ
            </Link>
            .
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          6. Hành vi bị nghiêm cấm
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[#4A4039]">
          <li>Sử dụng nền tảng để đăng tải nội dung trái pháp luật, phản cảm, xuyên tạc hoặc vi phạm thuần phong mỹ tục.</li>
          <li>Giả mạo danh tính hoặc lợi dụng tính năng QR mừng cưới vào mục đích lừa đảo tài chính.</li>
          <li>Can thiệp, tấn công, thu thập dữ liệu trái phép hoặc gây gián đoạn hoạt động máy chủ của Thiệp 2T.</li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-lg font-semibold text-[#1E1713]">
          7. Thay đổi điều khoản &amp; liên hệ
        </h2>
        <p>
          Thiệp 2T có thể cập nhật Điều khoản sử dụng theo từng giai đoạn phát triển dịch vụ và sẽ ghi rõ
          ngày cập nhật mới nhất ở đầu trang. Nếu có thắc mắc, vui lòng liên hệ qua{' '}
          <Link to="/lien-he" className="font-semibold text-[#8A6522] underline underline-offset-2">
            trang Liên hệ
          </Link>
          .
        </p>
      </section>
    </InfoPageShell>
  );
};

export const ContactPage: React.FC = () => {
  usePageSeo({
    title: 'Liên Hệ & Hỗ Trợ Khách Hàng — Thiệp 2T',
    description:
      'Liên hệ đội ngũ Thiệp 2T (thiep2t.id.vn) để được hỗ trợ thiết kế thiệp cưới online, kích hoạt VIP, góp ý tính năng hoặc yêu cầu bảo mật.',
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
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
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
    setIsSubmitting(true);
    try {
      const trimmedName = name.trim();
      const trimmedContact = contact.trim();
      const trimmedMessage = message.trim();

      const res = await apiClient.submitContactMessage({
        name: trimmedName,
        contact: trimmedContact,
        topic,
        message: trimmedMessage,
        website: honeypot,
      });

      // Web3Forms Free Plan requires client-side browser submission (public access key by design)
      if (!res.emailDelivered && res.clientWeb3FormsKey) {
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 8000);
        try {
          const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(trimmedContact);
          const sentAt = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
          await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({
              access_key: res.clientWeb3FormsKey,
              subject: `[Thiep 2T] ${topic} - ${trimmedName}`,
              from_name: `Thiep 2T - ${trimmedName}`,
              ...(isValidEmail ? { replyto: trimmedContact } : {}),
              'Khach hang': trimmedName,
              'Zalo / Email': trimmedContact,
              'Chu de': topic,
              'Noi dung': trimmedMessage,
              'Thoi gian': sentAt,
            }),
            signal: controller.signal,
          });
        } catch {
          // Message is already safely stored in database
        } finally {
          window.clearTimeout(timeoutId);
        }
      }

      setSubmittedNotice(true);
      setName('');
      setContact('');
      setMessage('');
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Không thể gửi tin nhắn lúc này. Vui lòng thử lại hoặc gửi email trực tiếp tới lienhe@thiep2t.id.vn.'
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
      subtitle="Bạn cần hỗ trợ thiết kế thiệp, kích hoạt gói VIP, góp ý tính năng hay yêu cầu về quyền riêng tư? Đội ngũ Thiệp 2T luôn sẵn sàng lắng nghe."
      icon={<MessageCircleHeart className="h-6 w-6" />}
    >
      {/* Contact Info Grid */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E8D9BF]/75 bg-white/75 p-4">
          <div className="flex items-center gap-2 text-[#8A6522]">
            <Mail className="h-4 w-4" />
            <span className="text-[11px] font-bold uppercase tracking-wider">Email hỗ trợ</span>
          </div>
          <p className="mt-2 break-all font-semibold text-[#1E1713]">{SUPPORT_EMAIL}</p>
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
            <Clock className="h-4 w-4" />
            <span className="text-[11px] font-bold uppercase tracking-wider">Giờ làm việc</span>
          </div>
          <p className="mt-2 font-semibold text-[#1E1713]">Hỗ trợ 24/7</p>
          <p className="mt-1 text-xs text-[#5C5149]">Luôn sẵn sàng tất cả các ngày trong tuần (kể cả Thứ 7, CN &amp; ngày lễ)</p>
        </div>

        <div className="rounded-2xl border border-[#E8D9BF]/75 bg-white/75 p-4">
          <div className="flex items-center gap-2 text-[#8A6522]">
            <Globe className="h-4 w-4" />
            <span className="text-[11px] font-bold uppercase tracking-wider">Website chính thức</span>
          </div>
          <p className="mt-2 font-semibold text-[#1E1713]">thiep2t.id.vn</p>
          <p className="mt-1 text-xs text-[#5C5149]">Hỗ trợ trực tuyến toàn quốc tại Việt Nam</p>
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
            Điền thông tin bên dưới để gửi yêu cầu trực tiếp tới hộp thư hỗ trợ của chúng tôi.
          </p>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#3E342E]">Họ và tên *</span>
            <input
              type="text"
              required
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
            <option>Hỗ trợ kích hoạt Gói VIP</option>
            <option>Báo lỗi kỹ thuật / Góp ý tính năng</option>
            <option>Yêu cầu về Chính sách bảo mật &amp; Dữ liệu</option>
            <option>Hợp tác &amp; Thiết kế riêng theo yêu cầu</option>
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-[#3E342E]">Nội dung chi tiết *</span>
          <textarea
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Mô tả nội dung cần hỗ trợ (kèm link thiệp nếu có để chúng tôi xử lý nhanh nhất)..."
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
              đội ngũ Thiệp 2T ({SUPPORT_EMAIL}). Chúng tôi sẽ phản hồi trong thời gian sớm nhất.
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
