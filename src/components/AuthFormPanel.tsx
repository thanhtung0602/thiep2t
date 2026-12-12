import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Phone,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../services/apiClient';
import { loadGoogleIdentityScript } from '../utils/googleAuth';

interface AuthFormPanelProps {
  initialMode?: 'login' | 'register';
  onSuccess?: () => void;
  compact?: boolean;
}

export const AuthFormPanel: React.FC<AuthFormPanelProps> = ({
  initialMode = 'login',
  onSuccess,
  compact = false,
}) => {
  const { login, register, loginWithGoogleCredential } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);

  // Google Sign-In state
  const [googleClientId, setGoogleClientId] = useState<string | null>(
    () => (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim() || null
  );
  const [googleReady, setGoogleReady] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [showGoogleSetupHint, setShowGoogleSetupHint] = useState(false);
  const googleBtnRef = useRef<HTMLDivElement | null>(null);
  const onSuccessRef = useRef(onSuccess);
  onSuccessRef.current = onSuccess;

  // Login state
  const [loginId, setLoginId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    apiClient
      .getAuthProviders()
      .then((res) => {
        if (active && res.google?.enabled && res.google.clientId) {
          setGoogleClientId(res.google.clientId);
        }
      })
      .catch(() => {
        // Keep Vite env fallback if providers endpoint is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!googleClientId) {
      setGoogleReady(false);
      return;
    }

    let cancelled = false;
    loadGoogleIdentityScript()
      .then(() => {
        if (cancelled || !window.google?.accounts?.id || !googleBtnRef.current) return;

        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: async (response) => {
            if (!response.credential) {
              setErrorMsg('Không nhận được mã xác thực từ Google.');
              return;
            }
            setErrorMsg(null);
            setInfoMsg(null);
            setGoogleSubmitting(true);
            const result = await loginWithGoogleCredential(response.credential);
            setGoogleSubmitting(false);
            if (!result.ok) {
              setErrorMsg(result.error || 'Đăng nhập Google thất bại.');
              return;
            }
            onSuccessRef.current?.();
          },
          cancel_on_tap_outside: true,
        });

        googleBtnRef.current.innerHTML = '';
        const containerWidth = Math.min(380, Math.max(240, googleBtnRef.current.offsetWidth || 320));
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          text: 'continue_with',
          locale: 'vi',
          width: containerWidth,
        });
        setGoogleReady(true);
      })
      .catch(() => {
        if (!cancelled) {
          setGoogleReady(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [googleClientId, loginWithGoogleCredential, compact]);

  const handleModeSwitch = (next: 'login' | 'register') => {
    setMode(next);
    setErrorMsg(null);
    setInfoMsg(null);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);
    const res = await login(loginId, loginPassword);
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.error || 'Đăng nhập thất bại.');
      return;
    }
    onSuccess?.();
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (regPassword !== regConfirm) {
      setErrorMsg('Mật khẩu xác nhận không khớp.');
      return;
    }

    setSubmitting(true);
    const res = await register({
      fullName: regName,
      email: regEmail,
      phone: regPhone,
      password: regPassword,
    });
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.error || 'Đăng ký thất bại.');
      return;
    }
    onSuccess?.();
  };

  const inputWrap =
    'flex items-center gap-2.5 rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] px-3.5 py-2.5 transition focus-within:border-[#C5A059] focus-within:bg-white';
  const inputCls = 'w-full min-w-0 bg-transparent text-sm text-[#1F1F1F] outline-none placeholder:text-[#9A9188]';

  return (
    <div className="w-full">
      {/* Mode Switcher Tabs */}
      <div className="grid grid-cols-2 rounded-full bg-[#F3ECE7] p-1">
        <button
          type="button"
          onClick={() => handleModeSwitch('login')}
          className={`cursor-pointer rounded-full py-2.5 text-xs font-semibold transition sm:text-sm ${
            mode === 'login'
              ? 'bg-[#1F1F1F] text-white shadow-sm'
              : 'text-[#6B645C] hover:text-[#1F1F1F]'
          }`}
        >
          Đăng nhập
        </button>
        <button
          type="button"
          onClick={() => handleModeSwitch('register')}
          className={`cursor-pointer rounded-full py-2.5 text-xs font-semibold transition sm:text-sm ${
            mode === 'register'
              ? 'bg-[#1F1F1F] text-white shadow-sm'
              : 'text-[#6B645C] hover:text-[#1F1F1F]'
          }`}
        >
          Đăng ký miễn phí
        </button>
      </div>

      {errorMsg && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {infoMsg && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-700">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{infoMsg}</span>
        </div>
      )}

      {mode === 'login' ? (
        <form onSubmit={handleLoginSubmit} className="mt-5 space-y-3.5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#1F1F1F]">
              Email hoặc Số điện thoại
            </label>
            <div className={inputWrap}>
              <Mail className="h-4 w-4 shrink-0 text-[#8F6E2C]" />
              <input
                type="text"
                required
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="email@thiep2t.vn hoặc 0912..."
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-medium text-[#1F1F1F]">Mật khẩu</label>
              <button
                type="button"
                onClick={() =>
                  setInfoMsg(
                    'Vui lòng liên hệ hỗ trợ Zalo hoặc chuyển sang tab Đăng ký miễn phí để tạo tài khoản mới.'
                  )
                }
                className="cursor-pointer text-[11px] font-medium text-[#8F6E2C] hover:underline"
              >
                Quên mật khẩu?
              </button>
            </div>
            <div className={inputWrap}>
              <Lock className="h-4 w-4 shrink-0 text-[#8F6E2C]" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Nhập mật khẩu..."
                className={inputCls}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="cursor-pointer text-[#6B645C] hover:text-[#1F1F1F]"
                aria-label="Hiện hoặc ẩn mật khẩu"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1F1F1F] py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#333333] disabled:opacity-60"
          >
            <span>{submitting ? 'Đang đăng nhập...' : 'Đăng Nhập'}</span>
          </button>
        </form>
      ) : (
        <form onSubmit={handleRegisterSubmit} className="mt-5 space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#1F1F1F]">
              Họ và tên Cô dâu / Chú rể *
            </label>
            <div className={inputWrap}>
              <User className="h-4 w-4 shrink-0 text-[#8F6E2C]" />
              <input
                type="text"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="Ví dụ: Phạm Minh Anh"
                className={inputCls}
              />
            </div>
          </div>

          <div className={`grid ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'} gap-3`}>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#1F1F1F]">Email *</label>
              <div className={inputWrap}>
                <Mail className="h-4 w-4 shrink-0 text-[#8F6E2C]" />
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="tenban@gmail.com"
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#1F1F1F]">
                Số điện thoại (Zalo)
              </label>
              <div className={inputWrap}>
                <Phone className="h-4 w-4 shrink-0 text-[#8F6E2C]" />
                <input
                  type="tel"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="0912 xxx xxx"
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          <div className={`grid ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'} gap-3`}>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#1F1F1F]">
                Mật khẩu (tối thiểu 6 ký tự) *
              </label>
              <div className={inputWrap}>
                <Lock className="h-4 w-4 shrink-0 text-[#8F6E2C]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="••••••"
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#1F1F1F]">
                Xác nhận mật khẩu *
              </label>
              <div className={inputWrap}>
                <Lock className="h-4 w-4 shrink-0 text-[#8F6E2C]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={regConfirm}
                  onChange={(e) => setRegConfirm(e.target.value)}
                  placeholder="••••••"
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#C5A059] py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#A6823D] disabled:opacity-60"
          >
            <span>{submitting ? 'Đang tạo tài khoản...' : 'Tạo Tài Khoản Miễn Phí'}</span>
          </button>
        </form>
      )}

      {/* Divider */}
      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-[#E6DDD3]" />
        <span className="text-[11px] font-medium text-[#6B645C]">Hoặc tiếp tục với Google</span>
        <span className="h-px flex-1 bg-[#E6DDD3]" />
      </div>

      {/* Google Sign-In */}
      <div className="space-y-2.5">
        {googleClientId && (
          <div className="relative flex min-h-[44px] w-full items-center justify-center">
            <div
              ref={googleBtnRef}
              className={`flex w-full justify-center ${googleSubmitting ? 'pointer-events-none opacity-50' : ''}`}
            />
            {googleSubmitting && (
              <div className="absolute inset-0 flex items-center justify-center gap-2 rounded-full bg-white/85 text-xs font-semibold text-[#1F1F1F]">
                <Loader2 className="h-4 w-4 animate-spin text-[#C5A059]" />
                <span>Đang xác thực tài khoản Google...</span>
              </div>
            )}
          </div>
        )}

        {(!googleClientId || !googleReady) && (
          <button
            type="button"
            disabled={googleSubmitting}
            onClick={() => {
              if (googleClientId && window.google?.accounts?.id) {
                window.google.accounts.id.prompt();
                return;
              }
              setShowGoogleSetupHint((prev) => !prev);
            }}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#E6DDD3] bg-white px-4 py-2.5 text-xs font-semibold text-[#1F1F1F] shadow-xs transition hover:border-[#C5A059] hover:bg-[#FAF8F5] disabled:opacity-60 sm:text-sm"
          >
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>Tiếp tục với Google</span>
          </button>
        )}

        {showGoogleSetupHint && !googleClientId && (
          <div className="rounded-xl border border-[#C5A059]/45 bg-[#FFFBF2] px-3.5 py-3 text-[11px] leading-relaxed text-[#5E5243]">
            <p className="font-semibold text-[#1F1F1F]">
              Đăng nhập Google cần cấu hình <code className="rounded bg-[#F3ECE7] px-1">GOOGLE_CLIENT_ID</code>
            </p>
            <ol className="mt-1.5 list-decimal space-y-1 pl-4">
              <li>Tạo OAuth 2.0 Client ID (Web application) tại Google Cloud Console.</li>
              <li>
                Thêm địa chỉ web của bạn (vd <code className="rounded bg-[#F3ECE7] px-1">{typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173'}</code>) vào <strong>Authorized JavaScript origins</strong>.
              </li>
              <li>
                Điền <code className="rounded bg-[#F3ECE7] px-1">GOOGLE_CLIENT_ID=...</code> vào file <code className="rounded bg-[#F3ECE7] px-1">.env</code> và khởi động lại server.
              </li>
            </ol>
          </div>
        )}
      </div>

      {/* Security note */}
      <p className="mt-4 rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] px-3.5 py-2.5 text-center text-[11px] leading-relaxed text-[#6B645C]">
        Mỗi tài khoản được xác thực độc lập bằng Email/Mật khẩu hoặc Google OAuth để bảo vệ thiệp cưới và trạng thái VIP.
      </p>
    </div>
  );
};
