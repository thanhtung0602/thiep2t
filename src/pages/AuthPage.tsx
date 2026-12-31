import React, { useEffect } from 'react';
import { ArrowLeft, Check, Sparkles } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthFormPanel } from '../components/AuthFormPanel';
import { BrandLogo } from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { usePageSeo } from '../utils/seo';

export const AuthPage: React.FC = () => {
  usePageSeo({
    title: 'Đăng Nhập / Đăng Ký Tài Khoản — Thiệp 2T',
    description: 'Đăng nhập tài khoản Thiệp 2T để quản lý thiệp cưới online, danh sách khách mời RSVP và nâng cấp gói VIP.',
    canonicalPath: '/auth',
    noindex: true,
  });
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();

  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  return (
    <div className="min-h-screen bg-luxury-paper text-[#1F1F1F]">
      <div className="mx-auto grid min-h-screen max-w-7xl grid-cols-1 lg:grid-cols-12">
        {/* Left Bridal White Editorial Showcase (Desktop) */}
        <div className="relative hidden overflow-hidden border-r border-[#EFE6DA] bg-gradient-to-br from-[#FFFFFF] via-[#FFFDF9] to-[#FFF5F7] text-[#2C2420] lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:p-12">
          <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-[#F6DDE2]/45 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-10 h-64 w-64 rounded-full bg-[#EBD5A7]/35 blur-3xl" />

          <div className="relative z-10 flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full border border-[#EFE6DA] bg-white px-4 py-2 text-xs font-medium text-[#2C2420] shadow-2xs transition hover:border-[#C5A059]"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#C5A059]" />
              <span>Về trang chủ</span>
            </Link>
            <BrandLogo />
          </div>

          <div className="relative z-10 my-auto max-w-md py-8">
            <div className="mb-6 overflow-hidden rounded-t-[110px] rounded-b-3xl border-2 border-[#E8D5B0] bg-white p-2 shadow-[0_18px_45px_rgba(197,160,89,0.2)]">
              <div className="aspect-[16/9] overflow-hidden rounded-t-[100px] rounded-b-2xl">
                <img
                  src="/images/vn-wedding/couple-studio-ivory.webp"
                  alt="Ảnh cưới Thiệp 2T"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#F2DCE0] bg-[#FFF8F9] px-3.5 py-1 text-xs font-semibold text-[#B06374]">
              <Sparkles className="h-3.5 w-3.5 text-[#C5A059]" />
              <span>Dành cho Cô dâu &amp; Chú rể</span>
            </div>
            <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight text-[#2C2420] xl:text-4xl">
              Lưu Giữ Thiệp Cưới &amp; Quản Lý Khách Mời Trong Một Nơi
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#6E635B]">
              Đăng nhập để tạo link mời cá nhân hóa theo tên từng khách, theo dõi danh sách xác nhận tham dự (RSVP) và xuất file Excel chỉ với 1 chạm.
            </p>

            <ul className="mt-5 space-y-2.5 text-sm text-[#3B322C]">
              {[
                'Đồng bộ thiệp cưới đã tạo trên mọi thiết bị',
                'Theo dõi tổng số khách tham dự Nhà Trai / Nhà Gái',
                'Quản lý lời chúc phúc trong Sổ lưu bút trọn đời',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#C5A059]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="relative z-10 text-xs text-[#8E8176]">
            © {new Date().getFullYear()} Thiệp 2T — Bridal Wedding Atelier Việt Nam
          </p>
        </div>

        {/* Right Form Panel */}
        <div className="flex flex-col justify-between px-4 py-6 sm:px-8 lg:col-span-6 lg:px-14 lg:py-10">
          <div className="flex items-center justify-between lg:hidden">
            <BrandLogo />
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DDD3] bg-white px-3.5 py-1.5 text-xs font-medium text-[#1F1F1F]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Trang chủ</span>
            </Link>
          </div>

          <div className="mx-auto my-auto w-full max-w-md py-5 sm:py-8">
            <div className="mb-6 hidden lg:block">
              <BrandLogo />
            </div>

            <div className="rounded-3xl border border-[#E6DDD3] bg-white p-5 shadow-xl sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-[#1F1F1F] sm:text-3xl">
                Chào Mừng Trở Lại
              </h2>
              <p className="mt-1.5 text-xs text-[#6B645C] sm:text-sm">
                Đăng nhập hoặc tạo tài khoản mới để bắt đầu thiết kế thiệp cưới của bạn.
              </p>

              <div className="mt-6">
                <AuthFormPanel
                  initialMode={initialMode}
                  onSuccess={() => navigate('/dashboard')}
                />
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-[#6B645C]">
            Bằng việc tiếp tục, bạn đồng ý với{' '}
            <Link
              to="/dieu-khoan-su-dung"
              className="font-medium text-[#8A6522] underline underline-offset-2 hover:text-[#1F1F1F]"
            >
              Điều khoản sử dụng
            </Link>{' '}
            &amp;{' '}
            <Link
              to="/chinh-sach-bao-mat"
              className="font-medium text-[#8A6522] underline underline-offset-2 hover:text-[#1F1F1F]"
            >
              Chính sách bảo mật
            </Link>{' '}
            của Thiệp 2T.
          </p>
        </div>
      </div>
    </div>
  );
};
