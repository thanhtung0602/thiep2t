import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Loader2,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { formatVndPrice } from '../../utils/bespokeTemplates';
import { fetchImageUrlToPngBlob, saveQrPngBlob } from '../../utils/qrImageDownload';
import { buildVietQrUrl } from '../../utils/slugify';

const RETAIL_MERCHANT_BANK = {
  bankId: 'MB',
  bankName: 'MB Bank (Quân Đội)',
  accountNumber: '0969856119',
  accountHolder: 'LE THANH TUNG',
  zaloPhone: '0969856119',
};

export interface RetailTemplatePurchaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  templateName: string;
  templateCode: string;
  priceVnd: number;
  highlights?: string[];
}

export const RetailTemplatePurchaseModal: React.FC<RetailTemplatePurchaseModalProps> = ({
  isOpen,
  onClose,
  templateName,
  templateCode,
  priceVnd,
  highlights = [],
}) => {
  const { user } = useAuth();
  const [contactInput, setContactInput] = useState(user?.phone || user?.email || '');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [downloadingQr, setDownloadingQr] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const cleanCode = templateCode.replace(/[^A-Z0-9]/gi, '').toUpperCase() || 'T2T019';
  const cleanContact = (contactInput || user?.phone || user?.email || 'KHACH')
    .replace(/[^a-zA-Z0-9@.]/g, '')
    .slice(0, 26);

  const transferMemo = useMemo(
    () => `THIEP2T LE ${cleanCode} ${cleanContact}`.trim(),
    [cleanCode, cleanContact]
  );

  const vietQrUrl = useMemo(
    () =>
      buildVietQrUrl(
        RETAIL_MERCHANT_BANK.bankId,
        RETAIL_MERCHANT_BANK.accountNumber,
        RETAIL_MERCHANT_BANK.accountHolder,
        priceVnd,
        transferMemo
      ),
    [priceVnd, transferMemo]
  );

  const copyText = (key: string, value: string) => {
    void navigator.clipboard.writeText(value);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleDownloadQr = async () => {
    if (downloadingQr) return;
    setDownloadingQr(true);
    setStatusNote(null);
    try {
      const blob = await fetchImageUrlToPngBlob(vietQrUrl);
      if (blob) {
        await saveQrPngBlob(blob, `vietqr-${cleanCode.toLowerCase()}-${priceVnd}.png`);
        setStatusNote('Đã tải ảnh mã VietQR thanh toán về máy!');
      } else {
        setStatusNote('Bạn có thể nhấn giữ trực tiếp vào mã QR để lưu ảnh.');
      }
    } finally {
      setDownloadingQr(false);
    }
  };

  const zaloMessage = encodeURIComponent(
    `Chào Thiệp 2T, mình muốn mua lẻ mẫu ${templateName} (${templateCode}) giá ${formatVndPrice(priceVnd)}. Nội dung chuyển khoản: ${transferMemo}`
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/55 p-3 backdrop-blur-xs sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92dvh] w-full max-w-[540px] overflow-y-auto rounded-[24px] border border-[#E6DDD1] bg-[#FAF8F4] p-5 text-[#24211E] shadow-2xl sm:p-6"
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
                <span>Thiết Kế Độc Bản • Bán Lẻ Theo Mẫu</span>
              </span>
              <h2 className="mt-2.5 font-serif text-xl font-bold text-[#24211E] sm:text-2xl">
                {templateName}
              </h2>
              <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                <span className="text-2xl font-extrabold text-[#9A7432]">
                  {formatVndPrice(priceVnd)}
                </span>
                <span className="text-xs text-[#7A7065]">
                  / mua lẻ 1 lần • dùng trọn đời (đã gồm toàn bộ quyền lợi cao cấp)
                </span>
              </div>
            </div>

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

            {/* Contact input to embed into transfer memo */}
            <div className="mt-4">
              <label className="mb-1 block text-[11px] font-semibold text-[#5C5349]">
                Số Zalo hoặc Email nhận kích hoạt nhanh
              </label>
              <input
                type="text"
                value={contactInput}
                onChange={(e) => setContactInput(e.target.value)}
                placeholder="VD: 0912345678 hoặc email@gmail.com"
                className="w-full rounded-xl border border-[#DFD6C9] bg-white px-3.5 py-2 text-xs text-[#24211E] outline-none focus:border-[#C5A059]"
              />
            </div>

            {/* VietQR + Bank Info Grid */}
            <div className="mt-4 grid grid-cols-1 gap-4 rounded-2xl border border-[#E6DDD1] bg-white p-4 sm:grid-cols-[170px_1fr]">
              <div className="flex flex-col items-center">
                <div className="overflow-hidden rounded-xl border border-[#EFE7DC] bg-white p-1.5 shadow-xs">
                  <img
                    src={vietQrUrl}
                    alt={`Mã VietQR thanh toán ${formatVndPrice(priceVnd)}`}
                    className="h-40 w-40 object-contain"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => void handleDownloadQr()}
                  disabled={downloadingQr}
                  className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E2D9CC] bg-[#FAF8F4] px-3 py-1 text-[10.5px] font-semibold text-[#3C332B] hover:border-[#C5A059]"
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
                  <p className="text-[10px] uppercase tracking-wider text-[#857A6E]">Ngân hàng</p>
                  <p className="font-semibold text-[#24211E]">{RETAIL_MERCHANT_BANK.bankName}</p>
                </div>
                <div className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF8F4] px-3 py-2">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[#857A6E]">Số tài khoản</p>
                    <p className="font-mono font-bold text-[#24211E]">
                      {RETAIL_MERCHANT_BANK.accountNumber}
                    </p>
                    <p className="text-[10px] text-[#6B6156]">{RETAIL_MERCHANT_BANK.accountHolder}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText('acc', RETAIL_MERCHANT_BANK.accountNumber)}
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

                <div className="flex items-center justify-between gap-2 rounded-xl bg-[#FBF6EA] px-3 py-2 ring-1 ring-[#E8D5AE]">
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-[#8D7650]">
                      Nội dung chuyển khoản
                    </p>
                    <p className="truncate font-mono text-[11px] font-bold text-[#24211E]">
                      {transferMemo}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText('memo', transferMemo)}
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

            {statusNote && (
              <p className="mt-2.5 text-center text-[11px] font-medium text-emerald-700">
                {statusNote}
              </p>
            )}

            {/* Instant 24/7 Zalo Activation Support */}
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <a
                href={`https://zalo.me/${RETAIL_MERCHANT_BANK.zaloPhone}?text=${zaloMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#24211E] px-5 py-3 text-xs font-bold text-white shadow-md transition hover:bg-[#3A3530]"
              >
                <MessageCircle className="h-4 w-4 text-[#F4D993]" />
                <span>Gửi bill Zalo kích hoạt ngay (24/7)</span>
              </a>
            </div>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[10.5px] text-[#7A7065]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#B89042]" />
              <span>Hỗ trợ kích hoạt tài khoản &amp; hỗ trợ thiết kế 24/7 sau khi chuyển khoản.</span>
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
