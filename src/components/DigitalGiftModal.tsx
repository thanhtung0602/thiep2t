import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Download, Gift, Loader2, QrCode, X } from 'lucide-react';
import { BankAccountInfo, ThemeId } from '../types/wedding';
import { fetchImageUrlToPngBlob, saveQrPngBlob } from '../utils/qrImageDownload';
import { buildVietQrUrl } from '../utils/slugify';
import { THEME_TOKENS } from './ThemeTokens';

interface DigitalGiftModalProps {
  isOpen: boolean;
  onClose: () => void;
  bankGroom: BankAccountInfo;
  bankBride: BankAccountInfo;
  groomShortName: string;
  brideShortName: string;
  themeId: ThemeId;
  isBirthday?: boolean;
}

export const DigitalGiftModal: React.FC<DigitalGiftModalProps> = ({
  isOpen,
  onClose,
  bankGroom,
  bankBride,
  groomShortName,
  brideShortName,
  themeId,
  isBirthday = false,
}) => {
  const [activeTab, setActiveTab] = useState<'groom' | 'bride'>('groom');
  const [copied, setCopied] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [savingQr, setSavingQr] = useState(false);
  const [qrSaveNote, setQrSaveNote] = useState<string | null>(null);
  const tokens = THEME_TOKENS[themeId];

  const currentBank = isBirthday || activeTab === 'groom' ? bankGroom : bankBride;
  const customQrUrl = currentBank.customQrImageUrl?.trim() || '';
  const hasAutoBank = Boolean(currentBank.accountNumber?.trim());
  const qrUrl = customQrUrl
    ? customQrUrl
    : hasAutoBank
      ? buildVietQrUrl(
          currentBank.bankId,
          currentBank.accountNumber,
          currentBank.accountHolder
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
        window.setTimeout(() => setQrSaveNote(null), 4000);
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
      window.setTimeout(() => setQrSaveNote(null), 3500);
    } finally {
      setSavingQr(false);
    }
  };

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(currentBank.accountNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 16 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-[#C5A059]/30 bg-[#FAF8F5] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E6DDD3] bg-[#F3ECE7]/70 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${tokens.accentBg} ${tokens.buttonTextOnAccent}`}
                >
                  <Gift className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-semibold text-[#1F1F1F]">
                    {isBirthday ? 'Hộp Quà Sinh Nhật' : 'Hộp Mừng Cưới'}
                  </h3>
                  <p className="text-xs text-[#6B645C]">
                    {isBirthday
                      ? 'Gửi quà chúc mừng sinh nhật qua VietQR 24/7'
                      : 'Gửi trao yêu thương qua VietQR 24/7'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#6B645C] transition hover:bg-black/5 hover:text-[#1F1F1F]"
                aria-label={isBirthday ? 'Đóng hộp quà sinh nhật' : 'Đóng hộp mừng cưới'}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tabs (Wedding has Groom/Bride tabs; Birthday has single recipient pill) */}
            {isBirthday ? (
              <div className="px-4 pt-4 text-center sm:px-6 sm:pt-5">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold ${tokens.accentBg} ${tokens.buttonTextOnAccent} shadow-sm`}
                >
                  <Gift className="h-3.5 w-3.5" />
                  <span>Gửi quà sinh nhật tới {groomShortName}</span>
                </span>
              </div>
            ) : (
              <div className="px-4 pt-4 sm:px-6 sm:pt-5">
                <div className="grid grid-cols-2 gap-1 rounded-full bg-[#F3ECE7] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('groom');
                      setImgError(false);
                      setCopied(false);
                    }}
                    className={`cursor-pointer truncate rounded-full px-2 py-2 text-[11px] font-semibold transition-all sm:text-xs ${
                      activeTab === 'groom'
                        ? `${tokens.accentBg} ${tokens.buttonTextOnAccent} shadow-sm`
                        : 'text-[#6B645C] hover:text-[#1F1F1F]'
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
                        ? `${tokens.accentBg} ${tokens.buttonTextOnAccent} shadow-sm`
                        : 'text-[#6B645C] hover:text-[#1F1F1F]'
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
};
