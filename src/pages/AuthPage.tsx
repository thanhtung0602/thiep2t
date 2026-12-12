import React, { useEffect } from 'react';
import { ArrowLeft, Check, Sparkles } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthFormPanel } from '../components/AuthFormPanel';
import { BrandLogo } from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';

export const AuthPage: React.FC = () => {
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
        {/* Left Editorial Showcase (Desktop) */}
        <div className="relative hidden overflow-hidden bg-[#1F1F1F] text-[#FAF8F5] lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:p-12">
          <img
            src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=80"
            alt="Ảnh cưới Thiệp 2T"
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1F1F1F] via-[#1F1F1F]/65 to-[#1F1F1F]/80" />

          <div className="relative z-10 flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Về trang chủ</span>
            </Link>
            <span className="font-serif text-lg font-semibold text-[#E8CFA0]">
              Thiệp 2T
            </span>
          </div>

          <div className="relative z-10 my-auto max-w-md py-12">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#C5A059]/20 px-3.5 py-1 text-xs font-semibold text-[#E8CFA0]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Dành cho Cô dâu &amp; Chú rể</span>
            </div>
            <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight text-white">
              Lưu Giữ Thiệp Cưới &amp; Quản Lý Khách Mời Trong Một Nơi
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-white/80">
              Đăng nhập để quản lý nhiều mẫu thiệp, theo dõi danh sách xác nhận tham dự (RSVP) theo thời gian thực và xuất file Excel chỉ với 1 chạm.
            </p>

            <ul className="mt-7 space-y-3 text-sm text-white/90">
              {[
                'Đồng bộ thiệp cưới đã tạo trên mọi thiết bị',
                'Theo dõi tổng số khách tham dự Nhà Trai / Nhà Gái',
                'Quản lý lời chúc phúc trong Sổ lưu bút trọn đời',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#E8CFA0]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="relative z-10 text-xs text-white/55">
            © 2027 Thiệp 2T — Nền tảng thiệp cưới điện tử cao cấp Việt Nam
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

          <div className="mx-auto my-auto w-full max-w-md py-8">
            <div className="mb-6 hidden lg:block">
              <BrandLogo />
            </div>

            <div className="rounded-3xl border border-[#E6DDD3] bg-white p-6 shadow-xl sm:p-8">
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
            Bằng việc tiếp tục, bạn đồng ý với Điều khoản sử dụng &amp; Chính sách bảo mật của Thiệp 2T.
          </p>
        </div>
      </div>
    </div>
  );
};
