import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  Download,
  Loader2,
  Lock,
  LogIn,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWedding } from '../context/WeddingContext';
import { apiClient, ApiError, VipOrderRecord } from '../services/apiClient';
import { fetchImageUrlToPngBlob, saveQrPngBlob } from '../utils/qrImageDownload';
import { copyTextSafely } from '../utils/slugify';
import { AuthFormPanel } from './AuthFormPanel';

interface VipUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onActivated?: () => void;
  highlightFeature?: string;
}

const VIP_MB_BANK = {
  bankId: 'MB',
  bankName: 'MB Bank (Quân Đội)',
  accountNumber: '0969856119',
  accountHolder: 'LE THANH TUNG',
  amountVnd: 99000,
};

function formatCountdown(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mm = String(Math.floor(safe / 60)).padStart(2, '0');
  const ss = String(safe % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export const VipUpgradeModal: React.FC<VipUpgradeModalProps> = ({
  isOpen,
  onClose,
  onActivated,
  highlightFeature,
}) => {
  const { user, isAuthenticated, refreshUser } = useAuth();
  const { isVip, draft, activateVipPlan } = useWedding();

  const [showAuthStep, setShowAuthStep] = useState(false);
  const [order, setOrder] = useState<VipOrderRecord | null>(null);
  const [loadingOrder, setLoadingOrder] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [justVerified, setJustVerified] = useState(false);
  const [qrImgError, setQrImgError] = useState(false);
  const [downloadingQr, setDownloadingQr] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [remainingSec, setRemainingSec] = useState(15 * 60);

  const createOrLoadOrder = useCallback(async () => {
    if (!isAuthenticated || isVip) return;
    setLoadingOrder(true);
    setErrorMsg(null);
    setStatusNote(null);
    setQrImgError(false);
    try {
      const created = await apiClient.createVipOrder(draft.slug);
      setOrder(created);
      if (created.expiresAt) {
        const diff = Math.floor((new Date(created.expiresAt).getTime() - Date.now()) / 1000);
        setRemainingSec(Math.max(0, diff));
      } else {
        setRemainingSec(15 * 60);
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setShowAuthStep(true);
      } else if (err instanceof ApiError && err.status === 409) {
        await refreshUser();
      } else {
        setOrder(null);
        setErrorMsg(
          err instanceof ApiError
            ? err.message
            : 'Không thể kết nối máy chủ thanh toán để tạo mã VietQR. Vui lòng thử lại.'
        );
      }
    } finally {
      setLoadingOrder(false);
    }
  }, [isAuthenticated, isVip, draft.slug, refreshUser]);

  // Reset modal state on close, and create pending VietQR order automatically when opened for logged-in Free user
  useEffect(() => {
    if (!isOpen) {
      setJustVerified(false);
      setErrorMsg(null);
      setStatusNote(null);
      setShowAuthStep(false);
      return;
    }

    if (isAuthenticated && !isVip) {
      void createOrLoadOrder();
    }
  }, [isOpen, isAuthenticated, isVip, createOrLoadOrder]);

  // Escape key & body scroll lock while modal is open
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  // Automatic countdown + polling (every 4s + immediate check on tab focus) to detect paid transactions
  useEffect(() => {
    if (!isOpen || !isAuthenticated || isVip || justVerified || !order || order.status !== 'pending') {
      return;
    }
    let active = true;

    const checkOrderStatusNow = () => {
      void apiClient
        .getVipOrderStatus(order.id, draft.slug)
        .then(async (statusRes) => {
          if (!active) return;
          if (statusRes.status === 'paid' || statusRes.planTier === 'vip') {
            setOrder((prev) => (prev ? { ...prev, status: 'paid', paidAt: statusRes.paidAt } : prev));
            await activateVipPlan(statusRes.vipActivatedAt || statusRes.paidAt || new Date().toISOString());
            await refreshUser();
            if (!active) return;
            setJustVerified(true);
            setStatusNote(null);
          } else if (statusRes.status === 'expired') {
            setOrder((prev) => (prev ? { ...prev, status: 'expired' } : prev));
          }
        })
        .catch(() => {
          // Ignore transient polling failures
        });
    };

    const countdownTimer = window.setInterval(() => {
      setRemainingSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    const pollTimer = window.setInterval(checkOrderStatusNow, 4000);
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        checkOrderStatusNow();
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      active = false;
      window.clearInterval(countdownTimer);
      window.clearInterval(pollTimer);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [isOpen, isAuthenticated, isVip, justVerified, order, draft.slug, activateVipPlan, refreshUser]);

  useEffect(() => {
    if (remainingSec <= 0 && order?.status === 'pending') {
      setOrder((cur) => (cur && cur.status === 'pending' ? { ...cur, status: 'expired' } : cur));
    }
  }, [remainingSec, order?.status]);

  const handleConfirmTransfer = async () => {
    if (!isAuthenticated) {
      setShowAuthStep(true);
      return;
    }

    if (!order) {
      await createOrLoadOrder();
      return;
    }

    setErrorMsg(null);
    setStatusNote(null);
    setVerifying(true);
    try {
      const res = await apiClient.confirmVipOrder(order.id, draft.slug);
      if (res.status === 'paid' || res.planTier === 'vip') {
        await activateVipPlan(res.vipActivatedAt || res.paidAt || new Date().toISOString());
        await refreshUser();
        setJustVerified(true);
        return;
      }
      setStatusNote(
        res.message ||
          'Chưa tìm thấy giao dịch khớp nội dung. Hệ thống vẫn đang tự động theo dõi...'
      );
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setShowAuthStep(true);
      } else if (err instanceof ApiError && err.status === 410) {
        setOrder((prev) => (prev ? { ...prev, status: 'expired' } : prev));
        setErrorMsg(err.message);
      } else if (err instanceof Error) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg('Không thể kết nối máy chủ thanh toán. Vui lòng thử lại sau ít giây.');
      }
    } finally {
      setVerifying(false);
    }
  };

  const handleDownloadOrderQr = async () => {
    if (!activeQrUrl || downloadingQr) return;
    setDownloadingQr(true);
    try {
      const blob = await fetchImageUrlToPngBlob(activeQrUrl);
      if (blob) {
        const mode = await saveQrPngBlob(
          blob,
          `vietqr-vip-${bankInfo.transferContent || 'thiep2t'}.png`,
          'Mã VietQR Nâng Cấp VIP Thiệp 2T'
        );
        setStatusNote(
          mode === 'shared'
            ? 'Chọn "Lưu hình ảnh" để lưu mã VietQR vào Thư viện ảnh rồi mở app ngân hàng quét nhé!'
            : 'Đã tải ảnh mã VietQR (.PNG) về máy!'
        );
      } else {
        setStatusNote('Hãy nhấn giữ trực tiếp vào ảnh VietQR -> Lưu hình ảnh.');
      }
    } finally {
      setDownloadingQr(false);
    }
  };

  const handleCopy = async (label: string, text: string) => {
    const ok = await copyTextSafely(text);
    if (!ok) return;
    setCopiedField(label);
    window.setTimeout(() => setCopiedField(null), 2000);
  };

  const bankInfo = {
    bankId: order?.bankId || VIP_MB_BANK.bankId,
    bankName: order?.bankName || VIP_MB_BANK.bankName,
    accountNumber: order?.accountNumber || VIP_MB_BANK.accountNumber,
    accountHolder: order?.accountHolder || VIP_MB_BANK.accountHolder,
    amountVnd: order?.amountVnd || VIP_MB_BANK.amountVnd,
    transferContent: order?.transferContent || '',
  };

  const activeQrUrl = order?.qrImageUrl || '';

  const modal = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/65 p-3 backdrop-blur-sm sm:p-4"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Nâng cấp gói VIP Thiệp 2T"
            initial={{ scale: 0.94, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 16 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#C5A059]/45 ${
              showAuthStep && !isAuthenticated
                ? 'bg-white text-[#1F1F1F]'
                : 'bg-[#191919] text-[#FAF8F5]'
            } shadow-2xl`}
          >
            <button
              type="button"
              onClick={() => {
                setShowAuthStep(false);
                setErrorMsg(null);
                onClose();
              }}
              className={`absolute right-4 top-4 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition ${
                showAuthStep && !isAuthenticated
                  ? 'bg-black/5 text-[#6B645C] hover:text-[#1F1F1F]'
                  : 'bg-white/10 text-white/80 hover:bg-white/20 hover:text-white'
              }`}
              aria-label="Đóng"
            >
              <X className="h-4 w-4" />
            </button>

            {showAuthStep && !isAuthenticated ? (
              <div className="p-6 sm:p-7">
                <button
                  type="button"
                  onClick={() => setShowAuthStep(false)}
                  className="mb-4 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#6B645C] hover:text-[#1F1F1F]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Quay lại thông tin Gói VIP</span>
                </button>

                <div className="mb-4">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F3ECE7] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#8F6E2C]">
                    <Crown className="h-3 w-3 text-[#C5A059]" /> Bước 1/2: Xác thực tài khoản
                  </span>
                  <h2 className="mt-2 font-serif text-2xl font-semibold text-[#1F1F1F]">
                    Đăng Nhập Để Nâng Cấp VIP
                  </h2>
                  <p className="mt-1 text-xs text-[#6B645C]">
                    Giao dịch VietQR sẽ tự động gắn và mở khóa Gói VIP vĩnh viễn cho tài khoản của bạn.
                  </p>
                </div>

                <AuthFormPanel
                  initialMode="login"
                  compact
                  onSuccess={() => {
                    setShowAuthStep(false);
                  }}
                />
              </div>
            ) : justVerified ? (
              <div className="p-7 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300 ring-2 ring-emerald-400/40">
                  <CheckCircle2 className="h-9 w-9" />
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#C5A059]/20 px-3 py-1 text-[11px] font-semibold text-[#E8CFA0]">
                  <Crown className="h-3.5 w-3.5" /> TÀI KHOẢN VIP TRỌN ĐỜI
                </span>
                <h2 className="mt-3 font-serif text-2xl font-semibold text-white sm:text-3xl">
                  Giao Dịch Thành Công!
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-white/80">
                  Hệ thống đã xác nhận thanh toán VietQR{' '}
                  <strong className="text-[#E8CFA0]">99.000đ</strong> và tự động mở khóa toàn bộ
                  quyền lợi VIP cho tài khoản{' '}
                  <strong className="text-white">{user?.fullName}</strong>.
                </p>

                <div className="mt-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-left text-xs text-emerald-200">
                  <p className="font-semibold text-emerald-300">Quyền lợi đã được kích hoạt:</p>
                  <ul className="mt-2 space-y-1.5">
                    <li>✓ Mở khóa toàn bộ kho mẫu VIP tiêu chuẩn, phong bì dấu sáp cao cấp &amp; xóa logo Thiệp 2T (không gồm mẫu Bán lẻ 139K–349K)</li>
                    <li>✓ Cá nhân hóa tên từng khách mời, tạo link Zalo hàng loạt &amp; khóa PIN riêng tư</li>
                    <li>✓ Nhúng Video Pre-Wedding, Dress Code, 5 hiệu ứng rơi, nhạc MP3 &amp; xuất Excel</li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onActivated?.();
                    onClose();
                  }}
                  className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#C5A059] py-3.5 text-sm font-semibold text-[#141414] shadow-lg transition hover:bg-[#D5B26E]"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Sử Dụng Đặc Quyền VIP Ngay</span>
                </button>
              </div>
            ) : (
              <div className="p-6 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#C5A059]/20 px-3 py-1 text-[11px] font-semibold text-[#E8CFA0]">
                    <Crown className="h-3.5 w-3.5" />
                    <span>{isVip ? 'Tài Khoản Đang Dùng VIP' : 'Nâng Cấp Gói VIP Trọn Đời'}</span>
                  </div>
                  {isAuthenticated && user && (
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        isVip
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'border border-white/20 bg-white/10 text-white/80'
                      }`}
                    >
                      {isVip ? 'Hạng: Tài khoản VIP' : 'Hạng hiện tại: Tài khoản Thường'}
                    </span>
                  )}
                </div>

                <h2 className="mt-3 font-serif text-2xl font-semibold text-white sm:text-3xl">
                  {isVip ? 'Đặc Quyền VIP Đang Hoạt Động' : 'Thanh Toán VietQR — Tự Động Mở VIP'}
                </h2>

                {highlightFeature && !isVip && (
                  <div className="mt-3 rounded-2xl border border-[#C5A059]/40 bg-[#C5A059]/10 px-3.5 py-2.5 text-xs text-[#E8CFA0]">
                    Tính năng đang chọn: <strong>{highlightFeature}</strong> thuộc Gói VIP.
                  </div>
                )}

                {!isAuthenticated && (
                  <div className="mt-3 flex items-start gap-2.5 rounded-2xl border border-amber-400/35 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <span>
                      Thiệp Miễn phí xuất bản không cần tài khoản. Để thanh toán VietQR và{' '}
                      <strong>nâng cấp tài khoản VIP</strong>, vui lòng đăng nhập trước.
                    </span>
                  </div>
                )}

                {isAuthenticated && user && (
                  <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs text-white/85">
                    <div className="flex min-w-0 items-center gap-2">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-[#E8CFA0]" />
                      <span className="truncate">
                        <strong>{user.fullName}</strong> ({user.email})
                      </span>
                    </div>
                    <span className="shrink-0 text-[11px] font-semibold text-[#E8CFA0]">
                      {isVip ? 'VIP' : 'Free'}
                    </span>
                  </div>
                )}

                {errorMsg && (
                  <div className="mt-3 flex items-start gap-2 rounded-2xl border border-red-400/40 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {statusNote && (
                  <div className="mt-3 flex items-start gap-2 rounded-2xl border border-amber-400/40 bg-amber-500/15 px-3.5 py-2.5 text-xs text-amber-200">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{statusNote}</span>
                  </div>
                )}

                <div className="mt-4 flex items-baseline gap-2.5">
                  <span className="font-serif text-3xl font-semibold text-[#E8CFA0] sm:text-4xl">
                    99.000đ
                  </span>
                  <span className="text-sm text-white/50 line-through">169.000đ</span>
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    Thanh toán 1 lần
                  </span>
                </div>

                {/* Guest (not authenticated) shows perks + login CTA */}
                {!isAuthenticated ? (
                  <>
                    <ul className="mt-5 space-y-2.5 text-xs text-white/90 sm:text-sm">
                      {[
                        'Cá nhân hóa tên từng khách mời & tạo link Zalo hàng loạt',
                        'Nhúng Video Pre-Wedding YouTube HD & Bảng màu Dress Code khách mời',
                        'Chọn 5 hiệu ứng rơi độc quyền VIP + Khóa thiệp riêng tư bằng Mã PIN',
                        'Xóa hoàn toàn logo Thiệp 2T, tải nhạc MP3 riêng & mở khóa trọn bộ kho mẫu VIP',
                        'Không giới hạn ảnh HD, RSVP (>50 lượt) & xuất file Excel khách mời',
                      ].map((perk) => (
                        <li key={perk} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#E8CFA0]" />
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      onClick={() => setShowAuthStep(true)}
                      className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#C5A059] py-3.5 text-sm font-semibold text-[#141414] shadow-lg transition hover:bg-[#D5B26E]"
                    >
                      <LogIn className="h-4 w-4" />
                      <span>Đăng Nhập Để Thanh Toán VietQR &amp; Lên VIP</span>
                    </button>
                  </>
                ) : !isVip ? (
                  <>
                    {/* Authenticated Free User -> Direct MB Bank VietQR Checkout + Auto-Polling */}
                    <div className="mt-4 rounded-2xl border border-[#C5A059]/35 bg-white p-4 text-[#1F1F1F]">
                      <div className="flex items-center justify-between gap-2 border-b border-[#EFEAE4] pb-2.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F]">
                          <QrCode className="h-4 w-4 text-[#C5A059]" />
                          <span>Chuyển khoản nhanh VietQR 24/7</span>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF8F5] px-2.5 py-0.5 text-[11px] font-semibold text-[#8F6E2C]">
                          <Clock className="h-3 w-3" /> {formatCountdown(remainingSec)}
                        </span>
                      </div>

                      {loadingOrder ? (
                        <div className="flex h-48 flex-col items-center justify-center gap-2 text-xs text-[#6B645C]">
                          <Loader2 className="h-6 w-6 animate-spin text-[#C5A059]" />
                          <span>Đang tạo mã VietQR thanh toán...</span>
                        </div>
                      ) : !order ? (
                        <div className="flex h-44 flex-col items-center justify-center gap-3 text-center">
                          <p className="text-xs font-medium text-[#6B645C]">
                            Chưa thể tải mã VietQR thanh toán từ máy chủ.
                          </p>
                          <button
                            type="button"
                            onClick={() => void createOrLoadOrder()}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#1F1F1F] px-4 py-2 text-xs font-semibold text-white"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            <span>Thử lại tạo mã VietQR</span>
                          </button>
                        </div>
                      ) : order.status === 'expired' ? (
                        <div className="flex h-44 flex-col items-center justify-center gap-3 text-center">
                          <p className="text-xs font-medium text-[#6B645C]">
                            Mã giao dịch đã hết hiệu lực 15 phút.
                          </p>
                          <button
                            type="button"
                            onClick={() => void createOrLoadOrder()}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#1F1F1F] px-4 py-2 text-xs font-semibold text-white"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            <span>Tạo mã VietQR mới</span>
                          </button>
                        </div>
                      ) : (
                        <div className="mt-3 grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
                          <div className="flex flex-col items-center sm:col-span-5">
                            <div className="flex w-44 items-center justify-center overflow-hidden rounded-xl border border-[#E6DDD3] bg-white p-1.5 shadow-sm">
                              {!qrImgError ? (
                                <img
                                  src={activeQrUrl}
                                  alt="VietQR MB Bank LE THANH TUNG"
                                  onError={() => setQrImgError(true)}
                                  className="h-auto w-full object-contain"
                                />
                              ) : (
                                <div className="flex h-36 flex-col items-center justify-center px-2 text-center text-[#6B645C]">
                                  <QrCode className="mb-1 h-8 w-8 text-[#C5A059]" />
                                  <span className="text-[11px] font-semibold text-[#1F1F1F]">
                                    MB • {bankInfo.accountNumber}
                                  </span>
                                  <span className="text-[10px]">LE THANH TUNG • 99.000đ</span>
                                </div>
                              )}
                            </div>
                            {!qrImgError && activeQrUrl && (
                              <button
                                type="button"
                                disabled={downloadingQr}
                                onClick={() => void handleDownloadOrderQr()}
                                className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#C5A059]/60 bg-[#FFFBF2] px-3 py-1 text-[11px] font-semibold text-[#8F6E2C] transition hover:bg-[#C5A059] hover:text-white disabled:opacity-60"
                              >
                                {downloadingQr ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <Download className="h-3 w-3" />
                                )}
                                <span>{downloadingQr ? 'Đang tải...' : 'Tải ảnh QR (.PNG)'}</span>
                              </button>
                            )}
                          </div>

                          <div className="space-y-2 text-xs sm:col-span-7">
                            <div className="rounded-xl bg-[#FAF8F5] p-2.5">
                              <p className="text-[10px] text-[#6B645C]">Ngân hàng thụ hưởng</p>
                              <p className="font-semibold text-[#1F1F1F]">{bankInfo.bankName}</p>
                            </div>

                            <div className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF8F5] p-2.5">
                              <div>
                                <p className="text-[10px] text-[#6B645C]">Số tài khoản</p>
                                <p className="font-mono text-sm font-bold text-[#1F1F1F]">
                                  {bankInfo.accountNumber}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleCopy('stk', bankInfo.accountNumber)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E6DDD3] bg-white px-2 py-1 text-[10px] font-semibold text-[#1F1F1F] hover:border-[#C5A059]"
                              >
                                {copiedField === 'stk' ? (
                                  <>
                                    <Check className="h-3 w-3 text-emerald-600" /> Đã chép
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" /> Chép
                                  </>
                                )}
                              </button>
                            </div>

                            <div className="rounded-xl bg-[#FAF8F5] p-2.5">
                              <p className="text-[10px] text-[#6B645C]">Chủ tài khoản</p>
                              <p className="font-semibold uppercase text-[#1F1F1F]">
                                {bankInfo.accountHolder}
                              </p>
                            </div>

                            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#C5A059]/45 bg-[#FFF9EC] p-2.5">
                              <div className="min-w-0">
                                <p className="text-[10px] text-[#8F6E2C]">
                                  Nội dung chuyển khoản (bắt buộc)
                                </p>
                                <p className="break-all font-mono text-sm font-bold text-[#8B1E24]">
                                  {bankInfo.transferContent}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleCopy('memo', bankInfo.transferContent)}
                                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[#C5A059]/40 bg-white px-2.5 py-1.5 text-[10px] font-semibold text-[#8F6E2C]"
                              >
                                {copiedField === 'memo' ? (
                                  <>
                                    <Check className="h-3 w-3 text-emerald-600" /> Đã chép
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" /> Chép
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-[11px] font-medium text-emerald-800">
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600" />
                        <span>
                          Hệ thống đang tự động kiểm tra giao dịch để mở khóa VIP ngay sau khi chuyển...
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={verifying || loadingOrder || !order || order.status === 'expired'}
                      onClick={handleConfirmTransfer}
                      className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#C5A059] py-3.5 text-sm font-semibold text-[#141414] shadow-lg transition hover:bg-[#D5B26E] disabled:opacity-60"
                    >
                      {verifying ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Sparkles className="h-4 w-4" />
                      )}
                      <span>
                        {verifying
                          ? 'Đang xác nhận giao dịch...'
                          : 'Tôi Đã Chuyển Khoản — Xác Nhận & Mở VIP'}
                      </span>
                    </button>

                    <p className="mt-3 text-center text-[10.5px] leading-relaxed text-white/60">
                      Khi thanh toán, bạn đồng ý với{' '}
                      <a
                        href="/chinh-sach-thanh-toan"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#E8CFA0] underline underline-offset-2 hover:text-white"
                      >
                        Chính sách thanh toán
                      </a>
                      ,{' '}
                      <a
                        href="/chinh-sach-hoan-tien"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#E8CFA0] underline underline-offset-2 hover:text-white"
                      >
                        Chính sách hoàn tiền
                      </a>{' '}
                      &amp;{' '}
                      <a
                        href="/dieu-khoan-su-dung"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#E8CFA0] underline underline-offset-2 hover:text-white"
                      >
                        Điều khoản sử dụng
                      </a>
                      .
                    </p>
                  </>
                ) : (
                  <div className="mt-5 space-y-3">
                    <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/15 p-4 text-xs text-emerald-200">
                      <div className="flex items-center gap-2 font-semibold text-emerald-300">
                        <ShieldCheck className="h-4 w-4 shrink-0" />
                        <span>Gói VIP Độc Bản đang hoạt động trên tài khoản của bạn</span>
                      </div>
                      {user?.vipActivatedAt && (
                        <p className="mt-1.5 text-[11px] text-emerald-200/80">
                          Kích hoạt lúc:{' '}
                          {new Date(user.vipActivatedAt).toLocaleString('vi-VN')}
                        </p>
                      )}
                    </div>

                    <ul className="space-y-2 text-xs text-white/85">
                      {[
                        'Đã mở khóa trọn bộ kho mẫu VIP, cá nhân hóa tên khách & tạo link Zalo hàng loạt',
                        'Đã bật Video Pre-Wedding, Dress Code, 5 hiệu ứng rơi & khóa PIN riêng tư',
                        'Đã bật xóa logo Thiệp 2T, nhạc MP3 riêng, không giới hạn ảnh & xuất Excel',
                      ].map((perk) => (
                        <li key={perk} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E8CFA0]" />
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      onClick={onClose}
                      className="w-full cursor-pointer rounded-full border border-white/15 py-2.5 text-xs font-semibold text-white/85 transition hover:bg-white/10 hover:text-white"
                    >
                      Đóng cửa sổ
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') return modal;
  return createPortal(modal, document.body);
};
