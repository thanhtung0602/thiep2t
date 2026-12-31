import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Download, Loader2, QrCode, Sparkles, X } from 'lucide-react';
import { BankAccountInfo, ThemeId } from '../types/wedding';
import { fetchImageUrlToPngBlob, saveQrPngBlob } from '../utils/qrImageDownload';
import { buildVietQrUrl, copyTextSafely } from '../utils/slugify';

interface DigitalGiftModalProps {
  isOpen: boolean;
  onClose: () => void;
  bankGroom: BankAccountInfo;
  bankBride: BankAccountInfo;
  groomShortName: string;
  brideShortName: string;
  themeId: ThemeId;
  isBirthday?: boolean;
  initialTab?: 'groom' | 'bride';
}

export const DigitalGiftModal: React.FC<DigitalGiftModalProps> = ({
  isOpen,
  onClose,
  bankGroom,
  bankBride,
  groomShortName,
  brideShortName,
  themeId: _themeId,
  isBirthday = false,
  initialTab = 'groom',
}) => {
  const [activeTab, setActiveTab] = useState<'groom' | 'bride'>(initialTab);
  const [copied, setCopied] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [savingQr, setSavingQr] = useState(false);
  const [qrSaveNote, setQrSaveNote] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const noteTimerRef = useRef<number | null>(null);
  const headingId = useId();
  void _themeId;

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setCopied(false);
      setQrSaveNote(null);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (noteTimerRef.current !== null) window.clearTimeout(noteTimerRef.current);
    };
  }, []);

  const currentBank = isBirthday || activeTab === 'groom' ? bankGroom : bankBride;
  const customQrUrl = currentBank.customQrImageUrl?.trim() || '';
  const hasAutoBank = Boolean(currentBank.accountNumber?.trim());
  const qrUrl = customQrUrl
    ? customQrUrl
    : hasAutoBank
      ? buildVietQrUrl(
          currentBank.bankId,
          currentBank.accountNumber,
          currentBank.accountHolder,
          undefined,
          isBirthday
            ? `Chuc mung sinh nhat ${groomShortName || ''}`.trim()
            : 'Mung cuoi tram nam hanh phuc'
        )
      : '';

  useEffect(() => {
    setImgError(false);
  }, [qrUrl]);

  const handleDownloadVietQr = async () => {
    if (savingQr || imgError || !qrUrl) return;
    setSavingQr(true);
    setQrSaveNote(null);
    try {
      const blob = await fetchImageUrlToPngBlob(qrUrl);
      if (!blob) {
        setQrSaveNote('Hãy nhấn giữ trực tiếp vào ảnh mã QR -> Lưu hình ảnh.');
        if (noteTimerRef.current !== null) window.clearTimeout(noteTimerRef.current);
        noteTimerRef.current = window.setTimeout(() => setQrSaveNote(null), 4000);
        return;
      }
      const mode = await saveQrPngBlob(
        blob,
        `vietqr-${isBirthday || activeTab === 'groom' ? groomShortName : brideShortName}.png`,
        isBirthday
          ? `VietQR Quà Sinh Nhật ${currentBank.accountHolder}`
          : `VietQR Mừng Cưới ${currentBank.accountHolder}`
      );
      setQrSaveNote(
        mode === 'shared'
          ? 'Chọn "Lưu hình ảnh" để lưu vào Thư viện ảnh!'
          : 'Đã tải ảnh VietQR (.PNG) vào máy!'
      );
      if (noteTimerRef.current !== null) window.clearTimeout(noteTimerRef.current);
      noteTimerRef.current = window.setTimeout(() => setQrSaveNote(null), 3500);
    } finally {
      setSavingQr(false);
    }
  };

  const handleCopyAccount = async () => {
    const ok = await copyTextSafely(currentBank.accountNumber);
    if (!ok) return;
    setCopied(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
  };

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby={headingId}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{ perspective: '1200px' }}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/65 p-3 backdrop-blur-sm sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.88, opacity: 0, y: 42, rotateX: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 24, rotateX: -8 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-[28px] border-2 border-[#E5C16A] bg-[#FFFDF8] shadow-[0_28px_70px_rgba(92,6,13,0.45)]"
          >
            {/* Festive Crimson-Gold Lì Xì Header */}
            <div
              style={{
                background: 'linear-gradient(135deg, #C81924 0%, #960D17 65%, #720811 100%)',
              }}
              className="relative flex items-center justify-between overflow-hidden border-b-2 border-[#E5C16A]/75 px-5 py-4 text-[#FFF7E2]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[#F5D688]/15 blur-xl"
              />
              <div className="relative z-10 flex items-center gap-3">
                <div
                  style={{
                    background:
                      'radial-gradient(circle at 30% 30%, #FFF7D6 0%, #F2C96B 52%, #B47B1B 100%)',
                  }}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#FFF3C4] font-serif text-lg font-black text-[#8B0E18] shadow-md"
                >
                  {isBirthday ? '福' : '囍'}
                </div>
                <div>
                  <h3 id={headingId} className="font-serif text-lg font-bold tracking-wide text-[#FFF7E2]">
                    {isBirthday ? 'Lì Xì Mừng Sinh Nhật' : 'Lì Xì Mừng Cưới'}
                  </h3>
                  <p className="text-[11px] text-[#F9DF9B]/90">
                    {isBirthday
                      ? 'Gửi lộc chúc mừng tuổi mới qua VietQR 24/7'
                      : 'Gửi lộc chúc phúc trăm năm qua VietQR 24/7'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="relative z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/15 text-[#FFF7E2] transition hover:bg-white/25"
                aria-label={isBirthday ? 'Đóng bao lì xì sinh nhật' : 'Đóng bao lì xì mừng cưới'}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tabs (Wedding has Groom/Bride tabs; Birthday has single recipient pill) */}
            {isBirthday ? (
              <div className="px-4 pt-4 text-center sm:px-6 sm:pt-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#C81924] to-[#9E0E1A] px-4 py-1.5 text-xs font-semibold text-[#FFF7E2] shadow-sm">
                  <Sparkles className="h-3.5 w-3.5 text-[#F5D688]" />
                  <span>Gửi lì xì sinh nhật tới {groomShortName}</span>
                </span>
              </div>
            ) : (
              <div className="px-4 pt-4 sm:px-6 sm:pt-5">
                <div className="grid grid-cols-2 gap-1 rounded-full border border-[#E6D5B8] bg-[#FBF3E4] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('groom');
                      setImgError(false);
                      setCopied(false);
                    }}
                    className={`cursor-pointer truncate rounded-full px-2 py-2 text-[11px] font-semibold transition-all sm:text-xs ${
                      activeTab === 'groom'
                        ? 'bg-gradient-to-r from-[#C81924] to-[#9E0E1A] text-[#FFF7E2] shadow-sm'
                        : 'text-[#7A5B47] hover:text-[#4A1418]'
                    }`}
                  >
                    Chú Rể ({groomShortName})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('bride');
                      setImgError(false);
                      setCopied(false);
                    }}
                    className={`cursor-pointer truncate rounded-full px-2 py-2 text-[11px] font-semibold transition-all sm:text-xs ${
                      activeTab === 'bride'
                        ? 'bg-gradient-to-r from-[#C81924] to-[#9E0E1A] text-[#FFF7E2] shadow-sm'
                        : 'text-[#7A5B47] hover:text-[#4A1418]'
                    }`}
                  >
                    Cô Dâu ({brideShortName})
                  </button>
                </div>
              </div>
            )}

            {/* QR & Bank Details */}
            <div className="p-4 text-center sm:p-6">
              <div className="mx-auto flex w-48 flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#E6DDD3] bg-white p-3 shadow-sm sm:w-56">
                {!imgError && qrUrl ? (
                  <img
                    src={qrUrl}
                    alt={`Mã QR ${currentBank.accountHolder || groomShortName}`}
                    onError={() => setImgError(true)}
                    className="max-h-56 h-auto w-full rounded-lg object-contain"
                  />
                ) : (
                  <div className="flex h-44 w-full flex-col items-center justify-center rounded-xl bg-[#FAF8F5] p-4 text-[#6B645C]">
                    <QrCode className="mb-2 h-10 w-10 text-[#C5A059]" />
                    <p className="text-xs font-medium">VietQR {currentBank.bankId}</p>
                    <p className="mt-1 text-[11px] opacity-80">
                      STK: {currentBank.accountNumber || 'Chưa cập nhật'}
                    </p>
                  </div>
                )}
              </div>

              {!imgError && qrUrl && (
                <div className="mt-3 flex flex-col items-center">
                  <button
                    type="button"
                    disabled={savingQr}
                    onClick={() => void handleDownloadVietQr()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#C5A059]/60 bg-white px-4 py-1.5 text-xs font-semibold text-[#8F6E2C] shadow-2xs transition hover:bg-[#FFFBF2] disabled:opacity-60"
                  >
                    {savingQr ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Download className="h-3.5 w-3.5 text-[#C5A059]" />
                    )}
                    <span>
                      {savingQr
                        ? 'Đang tải ảnh QR...'
                        : customQrUrl
                          ? 'Tải ảnh mã QR (.PNG)'
                          : 'Tải ảnh VietQR (.PNG)'}
                    </span>
                  </button>
                  {qrSaveNote && (
                    <p className="mt-1.5 text-[11px] font-medium text-emerald-700">{qrSaveNote}</p>
                  )}
                </div>
              )}

              <div className="mt-4 space-y-1.5 rounded-2xl border border-[#E6DDD3] bg-white p-3.5 text-left sm:p-4">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="shrink-0 text-[#6B645C]">Ngân hàng</span>
                  <span className="truncate font-semibold text-[#1F1F1F]">
                    {currentBank.bankName} ({currentBank.bankId})
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="shrink-0 text-[#6B645C]">Chủ tài khoản</span>
                  <span className="truncate font-semibold uppercase text-[#1F1F1F]">
                    {currentBank.accountHolder}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F3ECE7] pt-2 text-xs">
                  <span className="text-[#6B645C]">Số tài khoản</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold tracking-wider text-[#1F1F1F]">
                      {currentBank.accountNumber}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyAccount}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                        copied
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-[#F3ECE7] text-[#1F1F1F] hover:bg-[#E6DDD3]'
                      }`}
                    >
                      {copied ? (
                        <>
                          <Check className="h-3 w-3" /> Đã chép
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" /> Sao chép
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-[11px] leading-relaxed text-[#6B645C]">
                Quét mã QR bằng ứng dụng Ngân hàng hoặc MoMo / ZaloPay để chuyển khoản nhanh chóng và chính xác.
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalContent, document.body);
  }
  return modalContent;
};
