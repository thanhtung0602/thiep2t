import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Loader2,
  LogIn,
  Mail,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useWedding } from '../../context/WeddingContext';
import { apiClient, ApiError, VipOrderRecord } from '../../services/apiClient';
import { formatVndPrice } from '../../utils/bespokeTemplates';
import { fetchImageUrlToPngBlob, saveQrPngBlob } from '../../utils/qrImageDownload';
import { buildVietQrUrl, copyTextSafely } from '../../utils/slugify';
import { AuthFormPanel } from '../AuthFormPanel';

const RETAIL_MERCHANT_BANK = {
  bankId: 'MB',
  bankName: 'MB Bank (Ngân hàng Quân Đội)',
  accountNumber: '0969856119',
  accountHolder: 'LE THANH TUNG',
  supportEmail: 'lienhe@thiep2t.id.vn',
};

function formatCountdown(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mm = String(Math.floor(safe / 60)).padStart(2, '0');
  const ss = String(safe % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export interface RetailTemplatePurchaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  templateId: string;
  templateName: string;
  templateCode: string;
  priceVnd: number;
  cardSlug?: string;
  highlights?: string[];
  onPurchased?: () => void;
}

export const RetailTemplatePurchaseModal: React.FC<RetailTemplatePurchaseModalProps> = ({
  isOpen,
  onClose,
  templateId,
  templateName,
  templateCode,
  priceVnd,
  cardSlug,
  highlights = [],
  onPurchased,
}) => {
  const { user, isAuthenticated, refreshUser } = useAuth();
  const { hasPurchasedRetailTemplate, refreshPurchasedTemplates } = useWedding();

  const [order, setOrder] = useState<VipOrderRecord | null>(null);
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [checkingPayment, setCheckingPayment] = useState(false);
  const [justUnlocked, setJustUnlocked] = useState(false);
  const [backendRoutePendingDeploy, setBackendRoutePendingDeploy] = useState(false);
  const [errorNote, setErrorNote] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [qrImgError, setQrImgError] = useState(false);
  const [downloadingQr, setDownloadingQr] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);

  const onPurchasedRef = useRef(onPurchased);
  onPurchasedRef.current = onPurchased;

  const alreadyOwned = hasPurchasedRetailTemplate(templateId) || justUnlocked;

  const fallbackMemo = useMemo(() => {
    const cleanCode = templateCode.replace(/[^A-Z0-9]/gi, '').toUpperCase() || 'T2T019';
    const userTag = (user?.phone && user.phone !== 'Chưa cập nhật' ? user.phone : user?.email || 'KHACH')
      .replace(/[^a-zA-Z0-9]/g, '')
      .slice(0, 18)
      .toUpperCase();
    return `THIEP2T LE ${cleanCode} ${userTag}`.trim();
  }, [templateCode, user?.phone, user?.email]);

  const fallbackQrUrl = useMemo(
    () =>
      buildVietQrUrl(
        RETAIL_MERCHANT_BANK.bankId,
        RETAIL_MERCHANT_BANK.accountNumber,
        RETAIL_MERCHANT_BANK.accountHolder,
        priceVnd,
        fallbackMemo
      ),
    [priceVnd, fallbackMemo]
  );

  const initRetailOrder = useCallback(async () => {
    if (!isAuthenticated || !user?.id || !templateId) return;
    setCreatingOrder(true);
    setErrorNote(null);
    setStatusNote(null);
    setBackendRoutePendingDeploy(false);
    try {
      // Refresh owned retail templates first so inline login doesn't fire a redundant order for an already-owned template
      const latestOwned = await refreshPurchasedTemplates();
      if (latestOwned.includes(templateId)) {
        setOrder(null);
        setJustUnlocked(true);
        onPurchasedRef.current?.();
        return;
      }
      const created = await apiClient.createRetailOrder(templateId, cardSlug);
      setOrder(created);
      if (created.expiresAt) {
        const diffSec = Math.max(
          0,
          Math.floor((new Date(created.expiresAt).getTime() - Date.now()) / 1000)
        );
        setSecondsLeft(diffSec);
      } else {
        setSecondsLeft(15 * 60);
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        await refreshUser();
        await refreshPurchasedTemplates();
        setJustUnlocked(true);
        onPurchasedRef.current?.();
      } else if (err instanceof ApiError && err.status === 404) {
        // Render API hasn't finished deploying the new /billing/retail-orders route yet:
        // gracefully fall back to direct MB Bank VietQR so QR ALWAYS loads cleanly!
        setOrder(null);
        setBackendRoutePendingDeploy(true);
      } else {
        setOrder(null);
        setErrorNote(
          err instanceof Error
            ? err.message
            : 'Không thể kết nối máy chủ thanh toán để tạo mã VietQR MB Bank. Vui lòng thử lại.'
        );
      }
    } finally {
      setCreatingOrder(false);
    }
  }, [isAuthenticated, user?.id, templateId, cardSlug, refreshUser, refreshPurchasedTemplates]);

  // Reset modal state & auto-create real pending MB Bank order ONCE when opened
  useEffect(() => {
    if (!isOpen) {
      setJustUnlocked(false);
      setErrorNote(null);
      setStatusNote(null);
      setBackendRoutePendingDeploy(false);
      return;
    }
    if (isAuthenticated && !alreadyOwned) {
      void initRetailOrder();
    }
  }, [isOpen, isAuthenticated, alreadyOwned, initRetailOrder]);

  const orderId = order?.id ?? null;
  const orderStatus = order?.status ?? null;
  const isOrderPending = orderStatus === 'pending' && secondsLeft > 0;

  // Countdown timer for active pending order (depends on primitive orderId/status so 4s polling doesn't drift timer)
  useEffect(() => {
    if (!isOpen || !orderId || orderStatus !== 'pending' || alreadyOwned) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, orderId, orderStatus, alreadyOwned]);

  // Automatic 4-second live polling against MB Bank / SePay / Casso webhook status + focus refresh
  useEffect(() => {
    if (!isOpen || !isAuthenticated || !orderId || !isOrderPending || alreadyOwned) {
      return;
    }
    let active = true;
    const poll = async () => {
      try {
        const res = await apiClient.getVipOrderStatus(orderId, cardSlug);
        if (!active) return;
        setOrder(res);
        const nowOwns =
          res.status === 'paid' ||
          (Array.isArray(res.purchasedTemplates) && res.purchasedTemplates.includes(templateId));
        if (nowOwns) {
          await refreshUser();
          await refreshPurchasedTemplates();
          if (active) {
            setJustUnlocked(true);
            setStatusNote('Đã xác nhận thanh toán MB Bank thành công! Mẫu thiệp đã mở khóa vĩnh viễn.');
            onPurchasedRef.current?.();
          }
        }
      } catch {
        // Transient network hiccup; keep polling quietly
      }
    };

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void poll();
      }
    };

    const intervalId = window.setInterval(() => void poll(), 4000);
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [
    isOpen,
    isAuthenticated,
    orderId,
    isOrderPending,
    alreadyOwned,
    cardSlug,
    templateId,
    refreshUser,
    refreshPurchasedTemplates,
  ]);

  const handleCheckPaymentNow = async () => {
    if (!order || checkingPayment) return;
    setCheckingPayment(true);
    setErrorNote(null);
    setStatusNote(null);
    try {
      const res = await apiClient.confirmVipOrder(order.id, cardSlug);
      const nowOwns =
        res.status === 'paid' ||
        (Array.isArray(res.purchasedTemplates) && res.purchasedTemplates.includes(templateId));
      if (nowOwns) {
        await refreshUser();
        await refreshPurchasedTemplates();
        setJustUnlocked(true);
        setStatusNote('Đã xác nhận chuyển khoản thành công! Bạn có thể xuất bản thiệp ngay bây giờ.');
        onPurchasedRef.current?.();
      } else {
        setStatusNote(
          res.message ||
            'Hệ thống đang kiểm tra giao dịch vào MB Bank 0969856119. Vui lòng đợi vài giây sau khi chuyển khoản đúng mã nội dung.'
        );
      }
    } catch (err) {
      setErrorNote(
        err instanceof Error ? err.message : 'Chưa thể kiểm tra giao dịch lúc này. Vui lòng thử lại.'
      );
    } finally {
      setCheckingPayment(false);
    }
  };

  const copyText = async (key: string, value: string) => {
    const ok = await copyTextSafely(value);
    if (!ok) return;
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleDownloadQr = async () => {
    const activeQrUrl = order?.qrImageUrl || (backendRoutePendingDeploy ? fallbackQrUrl : '');
    if (downloadingQr || !activeQrUrl) return;
    setDownloadingQr(true);
    setStatusNote(null);
    try {
      const blob = await fetchImageUrlToPngBlob(activeQrUrl);
      if (blob) {
        const tag = (order?.transferContent || templateCode).toLowerCase().replace(/[^a-z0-9]/g, '');
        await saveQrPngBlob(blob, `vietqr-${tag}-${order?.amountVnd || priceVnd}.png`);
        setStatusNote('Đã tải ảnh mã VietQR MB Bank về máy!');
      } else {
        setStatusNote('Bạn có thể nhấn giữ trực tiếp vào mã QR để lưu ảnh.');
      }
    } finally {
      setDownloadingQr(false);
    }
  };

  const bankAccount = order?.accountNumber || RETAIL_MERCHANT_BANK.accountNumber;
  const bankHolder = order?.accountHolder || RETAIL_MERCHANT_BANK.accountHolder;
  const bankName = order?.bankName || RETAIL_MERCHANT_BANK.bankName;
  const finalAmount = order?.amountVnd || priceVnd;
  const activeQrUrl = order?.qrImageUrl || (backendRoutePendingDeploy ? fallbackQrUrl : '');
  const activeTransferMemo = order?.transferContent || fallbackMemo;
  const isExpired = order ? order.status === 'expired' || (order.status === 'pending' && secondsLeft <= 0) : false;

  useEffect(() => {
    setQrImgError(false);
  }, [activeQrUrl]);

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

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Thanh toán mở khóa ${templateName}`}
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90dvh] w-full max-w-[540px] overflow-y-auto overscroll-contain rounded-[24px] border border-[#E6DDD1] bg-[#FAF8F4] p-5 text-[#24211E] shadow-2xl sm:p-6"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#E5DDD2] bg-white text-[#5C5349] hover:bg-[#F3EFE8]"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Header */}
            <div className="pr-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#24211E] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F4D993]">
                <Sparkles className="h-3 w-3 text-[#E5C26F]" />
                <span>
                  {templateCode} • Thiệp Bán Lẻ Độc Bản
                </span>
              </span>
              <h2 className="mt-2.5 font-serif text-xl font-bold text-[#24211E] sm:text-2xl">
                {templateName}
              </h2>
              <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                <span className="text-2xl font-extrabold text-[#9A7432]">
                  {formatVndPrice(finalAmount)}
                </span>
                <span className="text-xs text-[#7A7065]">
                  / mua lẻ 1 lần • mở khóa vĩnh viễn cho tài khoản của bạn
                </span>
              </div>
            </div>

            {/* STATE A: ALREADY OWNED / JUST PAID SUCCESSFULLY */}
            {alreadyOwned ? (
              <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/90 p-6 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
                <h3 className="mt-3 font-serif text-xl font-bold text-emerald-950">
                  Đã Mở Khóa Mẫu Thiệp Thành Công!
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-emerald-800">
                  Tài khoản <strong>{user?.email || user?.fullName}</strong> đã sở hữu vĩnh viễn mẫu{' '}
                  <strong>{templateName}</strong> (kèm nhạc MP3 riêng, xóa logo &amp; xuất bản không
                  giới hạn).
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-5 inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-emerald-700 px-6 py-2.5 text-xs font-bold text-white shadow-md hover:bg-emerald-800"
                >
                  <Check className="h-4 w-4" />
                  <span>Quay lại xuất bản thiệp ngay</span>
                </button>
              </div>
            ) : !isAuthenticated ? (
              /* STATE B: NOT LOGGED IN — REQUIRE LOGIN SO PURCHASE BINDS TO REAL ACCOUNT */
              <div className="mt-4">
                <div className="mb-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/90 px-3.5 py-2.5 text-xs text-amber-950">
                  <LogIn className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  <span>
                    Vui lòng <strong>đăng nhập hoặc tạo tài khoản</strong> trước khi thanh toán{' '}
                    <strong>{formatVndPrice(priceVnd)}</strong> để hệ thống tự động gắn quyền sở hữu
                    mẫu thiệp vào đúng tài khoản của bạn.
                  </span>
                </div>
                <div className="rounded-2xl border border-[#EAE2D6] bg-white p-4">
                  <AuthFormPanel
                    onSuccess={() => {
                      void refreshUser();
                      void refreshPurchasedTemplates();
                    }}
                  />
                </div>
              </div>
            ) : (
              /* STATE C: LOGGED IN — REAL MB BANK VIETQR ORDER WITH AUTO-VERIFICATION */
              <>
                {highlights.length > 0 && (
                  <ul className="mt-4 space-y-1.5 rounded-2xl border border-[#EAE2D6] bg-white p-3.5 text-xs text-[#4A4035]">
                    {highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B89042]" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {errorNote && (
                  <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <div className="flex-1">
                      <p>{errorNote}</p>
                      <button
                        type="button"
                        onClick={() => void initRetailOrder()}
                        className="mt-1.5 inline-flex cursor-pointer items-center gap-1 font-bold underline"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>Tạo lại mã thanh toán VietQR</span>
                      </button>
                    </div>
                  </div>
                )}

                {creatingOrder ? (
                  <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-[#E6DDD1] bg-white py-12 text-center">
                    <Loader2 className="h-8 w-8 animate-spin text-[#C5A059]" />
                    <p className="mt-3 text-xs font-semibold text-[#4A4035]">
                      Đang tạo mã VietQR MB Bank ({formatVndPrice(priceVnd)})...
                    </p>
                  </div>
                ) : order || backendRoutePendingDeploy ? (
                  <div className="mt-4 rounded-2xl border border-[#E6DDD1] bg-white p-4">
                    {backendRoutePendingDeploy && !order && (
                      <div className="mb-3 flex items-start justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-900">
                        <span>
                          Máy chủ thanh toán tự động đang cập nhật bản mới. Bạn có thể quét mã
                          VietQR MB Bank bên dưới hoặc bấm thử kết nối lại sau 1–2 phút.
                        </span>
                        <button
                          type="button"
                          onClick={() => void initRetailOrder()}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-amber-900 shadow-xs"
                        >
                          <RefreshCw className="h-3 w-3" />
                          <span>Thử lại</span>
                        </button>
                      </div>
                    )}

                    {/* Live Status & Timer Strip */}
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF8F4] px-3 py-2 text-[11px]">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#5C5349]">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                        <span>Tài khoản mua: {user?.email}</span>
                      </span>
                      {order && (
                        <span
                          className={`inline-flex items-center gap-1 font-mono font-bold ${
                            isExpired ? 'text-rose-600' : 'text-[#9A7432]'
                          }`}
                        >
                          <Clock className="h-3.5 w-3.5" />
                          <span>{isExpired ? 'Đã hết hạn' : formatCountdown(secondsLeft)}</span>
                        </span>
                      )}
                    </div>

                    {isExpired ? (
                      <div className="py-6 text-center">
                        <p className="text-xs text-[#6B6257]">
                          Mã thanh toán đã hết hạn sau 15 phút. Nhấn bên dưới để tạo mã mới nhé.
                        </p>
                        <button
                          type="button"
                          onClick={() => void initRetailOrder()}
                          className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#24211E] px-5 py-2 text-xs font-bold text-white"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          <span>Tạo mã VietQR mới</span>
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[175px_1fr]">
                        <div className="flex flex-col items-center">
                          <div className="overflow-hidden rounded-xl border border-[#EFE7DC] bg-white p-1.5 shadow-xs">
                            {qrImgError ? (
                              <div className="flex h-42 w-42 flex-col items-center justify-center rounded-lg bg-[#FAF8F4] px-3 text-center">
                                <AlertCircle className="h-6 w-6 text-[#B89042]" />
                                <p className="mt-2 text-[11px] font-semibold text-[#3C332B]">
                                  Tạm thời chưa tải được ảnh QR
                                </p>
                                <p className="mt-1 text-[10px] leading-relaxed text-[#7A7065]">
                                  Bạn vui lòng sao chép STK, số tiền và nội dung chuyển khoản bên cạnh nhé.
                                </p>
                              </div>
                            ) : (
                              <img
                                src={activeQrUrl}
                                alt={`Mã VietQR thanh toán ${formatVndPrice(finalAmount)}`}
                                onLoad={() => setQrImgError(false)}
                                onError={() => setQrImgError(true)}
                                className="h-42 w-42 object-contain"
                              />
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleDownloadQr()}
                            disabled={downloadingQr || qrImgError}
                            className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-1 text-[10.5px] font-semibold text-[#3C332B] hover:border-[#C5A059] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {downloadingQr ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Download className="h-3 w-3" />
                            )}
                            <span>Tải ảnh QR</span>
                          </button>
                        </div>

                        <div className="space-y-2 text-xs">
                          <div className="rounded-xl bg-[#FAF8F4] px-3 py-2">
                            <p className="text-[10px] uppercase tracking-wider text-[#857A6E]">
                              Ngân hàng nhận
                            </p>
                            <p className="font-semibold text-[#24211E]">{bankName}</p>
                          </div>

                          <div className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF8F4] px-3 py-2">
                            <div>
                              <p className="text-[10px] uppercase tracking-wider text-[#857A6E]">
                                Số tài khoản
                              </p>
                              <p className="font-mono font-bold text-[#24211E]">{bankAccount}</p>
                              <p className="text-[10px] text-[#6B6156]">{bankHolder}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => copyText('acc', bankAccount)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-[10.5px] font-semibold text-[#24211E] shadow-xs"
                            >
                              {copiedKey === 'acc' ? (
                                <Check className="h-3 w-3 text-emerald-600" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                              <span>{copiedKey === 'acc' ? 'Đã chép' : 'Chép'}</span>
                            </button>
                          </div>

                          <div className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF8F4] px-3 py-2">
                            <div>
                              <p className="text-[10px] uppercase tracking-wider text-[#857A6E]">
                                Số tiền chính xác
                              </p>
                              <p className="font-mono text-sm font-extrabold text-[#9A7432]">
                                {formatVndPrice(finalAmount)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => copyText('amt', String(finalAmount))}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-[10.5px] font-semibold text-[#24211E] shadow-xs"
                            >
                              {copiedKey === 'amt' ? (
                                <Check className="h-3 w-3 text-emerald-600" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                              <span>{copiedKey === 'amt' ? 'Đã chép' : 'Chép'}</span>
                            </button>
                          </div>

                          <div className="flex items-center justify-between gap-2 rounded-xl bg-[#FBF6EA] px-3 py-2 ring-1 ring-[#E8D5AE]">
                            <div className="min-w-0">
                              <p className="text-[10px] uppercase tracking-wider text-[#8D7650]">
                                Nội dung bắt buộc
                              </p>
                              <p className="truncate font-mono text-sm font-extrabold text-[#24211E]">
                                {activeTransferMemo}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => copyText('memo', activeTransferMemo)}
                              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-[10.5px] font-semibold text-[#24211E] shadow-xs"
                            >
                              {copiedKey === 'memo' ? (
                                <Check className="h-3 w-3 text-emerald-600" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                              <span>{copiedKey === 'memo' ? 'Đã chép' : 'Chép'}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {statusNote && (
                      <p className="mt-3 rounded-xl bg-[#FBF6EA] px-3 py-2 text-center text-[11px] font-medium text-[#7C602D]">
                        {statusNote}
                      </p>
                    )}

                    {!isExpired && order && (
                      <button
                        type="button"
                        onClick={() => void handleCheckPaymentNow()}
                        disabled={checkingPayment}
                        className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#24211E] px-5 py-3 text-xs font-bold text-[#F4D993] shadow-md transition hover:bg-[#3A3530] disabled:opacity-60"
                      >
                        {checkingPayment ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" />
                        )}
                        <span>
                          {checkingPayment
                            ? 'Đang đối soát giao dịch MB Bank...'
                            : 'Tôi đã chuyển khoản — Kích hoạt ngay'}
                        </span>
                      </button>
                    )}

                    {backendRoutePendingDeploy && !order && (
                      <div className="mt-4 space-y-2 rounded-2xl border border-[#E8D5AE] bg-[#FBF6EA] p-3">
                        <a
                          href={`mailto:${RETAIL_MERCHANT_BANK.supportEmail}?subject=${encodeURIComponent(
                            `[Thiệp 2T] Hỗ trợ kích hoạt mẫu ${templateName} (${templateCode}) - ${activeTransferMemo}`
                          )}&body=${encodeURIComponent(
                            `Chào Thiệp 2T,\n\nMình vừa chuyển khoản ${formatVndPrice(finalAmount)} mua mẫu ${templateName} (${templateCode}) cho tài khoản ${user?.email || ''}.\nNội dung chuyển khoản: ${activeTransferMemo}\n\nNhờ Thiệp 2T đối soát và kích hoạt giúp mình nhé.`
                          )}`}
                          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#24211E] px-5 py-3 text-xs font-bold text-[#F4D993] shadow-md transition hover:bg-[#3A3530]"
                        >
                          <Mail className="h-4 w-4" />
                          <span>Gửi email đối soát ({RETAIL_MERCHANT_BANK.supportEmail})</span>
                        </a>
                        <div className="flex items-center justify-between gap-2 rounded-xl bg-white/90 px-3 py-2 text-[11px]">
                          <span className="truncate font-mono font-semibold text-[#24211E]">
                            {RETAIL_MERCHANT_BANK.supportEmail}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyText('support-email', RETAIL_MERCHANT_BANK.supportEmail)}
                            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[#E2D9CC] bg-[#FAF8F4] px-2.5 py-1 text-[10.5px] font-semibold text-[#24211E] hover:border-[#C5A059]"
                          >
                            {copiedKey === 'support-email' ? (
                              <Check className="h-3 w-3 text-emerald-600" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                            <span>
                              {copiedKey === 'support-email' ? 'Đã sao chép' : 'Sao chép email'}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : null}

                <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-[10.5px] text-[#7A7065]">
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#B89042]" />
                    <span>
                      Hệ thống tự động đối soát MB Bank 0969856119 trong 5–15 giây. Cần hỗ trợ gửi email:
                    </span>
                  </span>
                  <a
                    href={`mailto:${RETAIL_MERCHANT_BANK.supportEmail}?subject=${encodeURIComponent(
                      `[Thiệp 2T] Hỗ trợ đơn mua mẫu ${templateName} (${templateCode}) - ${activeTransferMemo}`
                    )}`}
                    className="font-semibold text-[#8A6522] underline underline-offset-2 hover:text-[#24211E]"
                  >
                    {RETAIL_MERCHANT_BANK.supportEmail}
                  </a>
                  <button
                    type="button"
                    onClick={() => copyText('footer-email', RETAIL_MERCHANT_BANK.supportEmail)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E2D9CC] bg-[#FAF8F4] px-2 py-0.5 text-[10px] font-semibold text-[#3C332B] hover:border-[#C5A059]"
                  >
                    {copiedKey === 'footer-email' ? (
                      <Check className="h-2.5 w-2.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-2.5 w-2.5" />
                    )}
                    <span>{copiedKey === 'footer-email' ? 'Đã chép' : 'Sao chép email'}</span>
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') return modalContent;
  return createPortal(modalContent, document.body);
};
