import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Lock,
  MessageSquareText,
  QrCode,
  Share2,
  UserCheck,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { CustomDesignConfig, WeddingCardData } from '../../types/wedding';
import { renderQrSvgToPng, saveQrPngBlob } from '../../utils/qrImageDownload';
import {
  buildPersonalizedGuestUrl,
  buildZaloInviteMessage,
  sanitizeVipPasscode,
} from '../../utils/vipFeatures';

export interface RetailPersonalizedInvitePanelProps {
  card: WeddingCardData;
  accentVariant?: 'pearl' | 'olive' | 'gold';
  onUpdateCustomDesign: (updater: (prev: CustomDesignConfig) => CustomDesignConfig) => void;
  /** Optional helper to switch Studio preview back to closed envelope so user sees guest greeting right away */
  onPreviewEnvelope?: () => void;
}

const ACCENT_STYLES: Record<
  'pearl' | 'olive' | 'gold',
  {
    cardBorder: string;
    headingText: string;
    subText: string;
    inputBorder: string;
    inputBg: string;
    inputFocus: string;
    primaryBtn: string;
    softBadge: string;
    iconColor: string;
  }
> = {
  pearl: {
    cardBorder: 'border-[#EAE2D6]',
    headingText: 'text-[#4A4035]',
    subText: 'text-[#6C6257]',
    inputBorder: 'border-[#E2D9CC]',
    inputBg: 'bg-[#FAF8F4]',
    inputFocus: 'focus:border-[#C5A059]',
    primaryBtn: 'bg-[#24211E] text-[#F5DFA9] hover:bg-[#3A3530]',
    softBadge: 'bg-[#F5EFE3] text-[#7D6133]',
    iconColor: 'text-[#B8924C]',
  },
  olive: {
    cardBorder: 'border-[#DFE6D8]',
    headingText: 'text-[#3B4E2D]',
    subText: 'text-[#5E6A52]',
    inputBorder: 'border-[#DCE3D5]',
    inputBg: 'bg-[#FAFBF8]',
    inputFocus: 'focus:border-[#4A5E39]',
    primaryBtn: 'bg-[#3D502E] text-[#F5DFA9] hover:bg-[#2F3F22]',
    softBadge: 'bg-[#EEF3E8] text-[#3B4E2D]',
    iconColor: 'text-[#4A5E39]',
  },
  gold: {
    cardBorder: 'border-[#E7DEC8]',
    headingText: 'text-[#8F6520]',
    subText: 'text-[#6C5D49]',
    inputBorder: 'border-[#E2D6BE]',
    inputBg: 'bg-[#FAF8F4]',
    inputFocus: 'focus:border-[#C69C4B]',
    primaryBtn: 'bg-[#2B231D] text-[#F5DFA9] hover:bg-[#433428]',
    softBadge: 'bg-[#FAF4E8] text-[#8A611E]',
    iconColor: 'text-[#B58939]',
  },
};

export const RetailPersonalizedInvitePanel: React.FC<RetailPersonalizedInvitePanelProps> = ({
  card,
  accentVariant = 'pearl',
  onUpdateCustomDesign,
  onPreviewEnvelope,
}) => {
  const s = ACCENT_STYLES[accentVariant];
  const customDesign = card.customDesign || {};

  const [bulkGuestText, setBulkGuestText] = useState(
    'Anh Tuấn & Chị Mai\nGia đình Bác Hùng\nHội bạn đại học thân thiết'
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [downloadingQr, setDownloadingQr] = useState(false);
  const qrBoxRef = useRef<HTMLDivElement | null>(null);

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://thiep2t.id.vn';
  const baseShareUrl = `${origin}/cuoi/${card.slug}`;

  const guestNames = bulkGuestText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 50);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore clipboard fallback errors
      }
      document.body.removeChild(textarea);
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2200);
  };

  const previewGuest = customDesign.vipGuestPreviewName || '';
  const activePasscode = customDesign.vipPasscode || '';
  const shareTitle = customDesign.sharePreviewTitle || '';
  const shareDesc = customDesign.sharePreviewDescription || '';

  return (
    <div className="space-y-4">
      {/* 1. MỜI TỪNG KHÁCH CÁ NHÂN HÓA (?khach=...) */}
      <div className={`space-y-3 rounded-2xl border ${s.cardBorder} bg-white p-4 shadow-xs`}>
        <div className="flex items-center justify-between gap-2">
          <h3
            className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] ${s.headingText}`}
          >
            <UserCheck className={`h-4 w-4 ${s.iconColor}`} />
            <span>Mời Từng Người (Cá Nhân Hóa)</span>
          </h3>
          <span className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold ${s.softBadge}`}>
            Đã mở khóa
          </span>
        </div>

        <p className={`text-[11px] leading-relaxed ${s.subText}`}>
          Hiển thị trang trọng <strong>“Kính mời: [Tên khách]”</strong> ngay trên phong bì &amp; tự
          điền sẵn tên vào mục RSVP khi gửi link riêng cho từng vị khách.
        </p>

        {/* Live Preview Guest Name */}
        <div>
          <div className="mb-1 flex items-center justify-between gap-2">
            <label className={`text-[11px] font-medium ${s.subText}`}>
              Xem thử tên khách trên phong bì:
            </label>
            {onPreviewEnvelope && (
              <button
                type="button"
                onClick={onPreviewEnvelope}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${s.softBadge} hover:brightness-95`}
              >
                <Eye className="h-3 w-3" />
                <span>Xem phong bì</span>
              </button>
            )}
          </div>
          <div className="flex gap-1.5">
            <input
              type="text"
              value={previewGuest}
              maxLength={64}
              onChange={(e) =>
                onUpdateCustomDesign((prev) => ({
                  ...prev,
                  vipGuestPreviewName: e.target.value.slice(0, 64),
                }))
              }
              placeholder="Ví dụ: Anh Tuấn & Gia Đình"
              className={`min-w-0 flex-1 rounded-xl border ${s.inputBorder} ${s.inputBg} px-3 py-2 text-xs outline-none ${s.inputFocus}`}
            />
            {previewGuest && (
              <button
                type="button"
                onClick={() =>
                  onUpdateCustomDesign((prev) => ({
                    ...prev,
                    vipGuestPreviewName: '',
                  }))
                }
                className="cursor-pointer rounded-xl border border-[#E5DDD0] bg-[#FAF8F4] px-2.5 text-[10.5px] font-semibold text-[#6E6357] hover:bg-[#F1EAE0]"
              >
                Xóa
              </button>
            )}
          </div>
        </div>

        {/* Bulk Guest List Textarea */}
        <div>
          <div className="mb-1 flex items-center justify-between gap-2">
            <label className={`text-[11px] font-medium ${s.subText}`}>
              Danh sách khách mời (mỗi dòng 1 người, tối đa 50):
            </label>
            {guestNames.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  const allLines = guestNames
                    .map(
                      (g) => `${g}: ${buildPersonalizedGuestUrl(origin, card.slug, g)}`
                    )
                    .join('\n');
                  void copyText('bulk-all', allLines);
                }}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${s.softBadge} hover:brightness-95`}
              >
                {copiedKey === 'bulk-all' ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-600" />
                    <span>Đã chép {guestNames.length} link</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Chép tất cả ({guestNames.length})</span>
                  </>
                )}
              </button>
            )}
          </div>
          <textarea
            rows={3}
            value={bulkGuestText}
            onChange={(e) => setBulkGuestText(e.target.value)}
            placeholder={'Anh Tuấn & Chị Mai\nGia đình Bác Hùng\nEm Lan'}
            className={`w-full resize-none rounded-xl border ${s.inputBorder} ${s.inputBg} px-3 py-2 text-xs outline-none ${s.inputFocus}`}
          />
        </div>

        {!card.isPublished && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-2 text-[10.5px] leading-relaxed text-amber-800">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
            <span>
              Hãy bấm <strong>Xuất bản thiệp</strong> ở góc trên trước khi gửi link mời riêng để
              khách mở đúng thiệp của bạn nhé.
            </span>
          </div>
        )}

        {/* Per-Guest Copy Link & Personalized Zalo Message */}
        {guestNames.length > 0 && (
          <div className="max-h-52 space-y-1.5 overflow-y-auto pr-0.5">
            {guestNames.map((guest, idx) => {
              const personalizedUrl = buildPersonalizedGuestUrl(origin, card.slug, guest);
              const zaloMsg = buildZaloInviteMessage(card, guest, personalizedUrl, false);
              const linkKey = `retail-link-${idx}`;
              const msgKey = `retail-msg-${idx}`;
              return (
                <div
                  key={`${guest}-${idx}`}
                  className={`flex items-center justify-between gap-2 rounded-xl border ${s.inputBorder} ${s.inputBg} px-2.5 py-1.5`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateCustomDesign((prev) => ({
                        ...prev,
                        vipGuestPreviewName: guest.slice(0, 64),
                      }));
                      onPreviewEnvelope?.();
                    }}
                    className="min-w-0 flex-1 cursor-pointer text-left"
                    title="Chạm để xem thử tên khách này trên phong bì thiệp"
                  >
                    <p className="truncate text-[11.5px] font-semibold text-[#24211E]">
                      {guest}
                    </p>
                    <p className="truncate text-[9.5px] text-[#7F756A]">
                      Chạm để xem thử • Link mời riêng
                    </p>
                  </button>

                  <div className="flex shrink-0 items-center gap-1">
                    {card.isPublished && (
                      <a
                        href={personalizedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Mở thử link thiệp riêng của khách này"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#E2D9CC] bg-white text-[#6B645C] hover:border-[#C5A059] hover:text-[#1F1F1F]"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => void copyText(linkKey, personalizedUrl)}
                      title="Sao chép link mời riêng"
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2D9CC] bg-white px-2 py-1 text-[10px] font-semibold text-[#24211E] hover:border-[#C5A059]"
                    >
                      {copiedKey === linkKey ? (
                        <Check className="h-3 w-3 text-emerald-600" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      <span>Link</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void copyText(msgKey, zaloMsg)}
                      title="Sao chép lời mời Zalo/Messenger kèm sẵn tên khách & link"
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold transition ${s.primaryBtn}`}
                    >
                      {copiedKey === msgKey ? (
                        <Check className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <MessageSquareText className="h-3 w-3" />
                      )}
                      <span>Zalo</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. KHÓA MÃ PIN RIÊNG TƯ & MÃ QR ĐẶT BÀN */}
      <div className={`space-y-3 rounded-2xl border ${s.cardBorder} bg-white p-4 shadow-xs`}>
        <h3
          className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] ${s.headingText}`}
        >
          <Lock className={`h-4 w-4 ${s.iconColor}`} />
          <span>Khóa Mã PIN &amp; Mã QR Đặt Bàn</span>
        </h3>

        <div>
          <label className={`mb-1 block text-[11px] font-medium ${s.subText}`}>
            Mã PIN mở thiệp (4–8 ký tự, để trống nếu mở công khai):
          </label>
          <div className="flex gap-1.5">
            <input
              type="text"
              value={activePasscode}
              maxLength={8}
              onChange={(e) => {
                const clean = sanitizeVipPasscode(e.target.value);
                onUpdateCustomDesign((prev) => ({
                  ...prev,
                  vipPasscode: clean || undefined,
                }));
              }}
              placeholder="Ví dụ: 1402 hoặc 2027"
              className={`min-w-0 flex-1 rounded-xl border ${s.inputBorder} ${s.inputBg} px-3 py-2 font-mono text-xs font-bold tracking-widest outline-none ${s.inputFocus}`}
            />
            {activePasscode && (
              <button
                type="button"
                onClick={() =>
                  onUpdateCustomDesign((prev) => ({ ...prev, vipPasscode: undefined }))
                }
                className="cursor-pointer rounded-xl border border-rose-200 bg-rose-50 px-3 text-[10.5px] font-semibold text-rose-600"
              >
                Tắt PIN
              </button>
            )}
          </div>
          {activePasscode && (
            <p className="mt-1 text-[10.5px] text-amber-700">
              🔒 Khi xuất bản, khách cần nhập mã <strong>{activePasscode}</strong> để mở thiệp.
            </p>
          )}
        </div>

        {/* Printable QR Mini Card */}
        <div className={`flex items-center gap-3 rounded-xl border ${s.inputBorder} ${s.inputBg} p-2.5`}>
          <div
            ref={qrBoxRef}
            className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E6DDD3] bg-white p-1"
          >
            <QRCodeSVG value={baseShareUrl} size={56} level="M" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="inline-flex items-center gap-1 text-[11px] font-bold text-[#24211E]">
              <QrCode className={`h-3.5 w-3.5 ${s.iconColor}`} />
              <span>Mã QR in thiệp / đặt bàn lễ tân</span>
            </p>
            <p className="mt-0.5 truncate font-mono text-[9.5px] text-[#6B645C]">{baseShareUrl}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => void copyText('retail-qr-url', baseShareUrl)}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[10px] font-semibold transition ${s.primaryBtn}`}
              >
                {copiedKey === 'retail-qr-url' ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-400" />
                    <span>Đã chép</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Chép link</span>
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={downloadingQr}
                onClick={async () => {
                  const svg = qrBoxRef.current?.querySelector('svg');
                  if (!svg) return;
                  setDownloadingQr(true);
                  try {
                    const { blob } = await renderQrSvgToPng(svg, {
                      title: `${card.groom.shortName} & ${card.bride.shortName}`,
                      subtitle: baseShareUrl.replace(/^https?:\/\//, ''),
                    });
                    await saveQrPngBlob(
                      blob,
                      `qr-thiep-${card.slug}.png`,
                      `Mã QR Thiệp ${card.groom.shortName} & ${card.bride.shortName}`
                    );
                  } finally {
                    setDownloadingQr(false);
                  }
                }}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full border ${s.inputBorder} bg-white px-2.5 py-1 text-[10px] font-semibold text-[#4A4035] hover:border-[#C5A059] disabled:opacity-60`}
              >
                <Download className="h-3 w-3" />
                <span>{downloadingQr ? 'Đang lưu...' : 'Tải ảnh (.PNG)'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. TÙY CHỈNH HIỂN THỊ KHI CHIA SẺ ZALO / MESSENGER */}
      <div className={`space-y-2.5 rounded-2xl border ${s.cardBorder} bg-white p-4 shadow-xs`}>
        <h3
          className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] ${s.headingText}`}
        >
          <Share2 className={`h-4 w-4 ${s.iconColor}`} />
          <span>Tiêu Đề Khi Gửi Link Zalo / Messenger</span>
        </h3>
        <input
          type="text"
          value={shareTitle}
          maxLength={110}
          onChange={(e) =>
            onUpdateCustomDesign((prev) => ({
              ...prev,
              sharePreviewTitle: e.target.value,
            }))
          }
          placeholder={`VD: 💌 Thiệp Mời Cưới ${card.groom.shortName} & ${card.bride.shortName}`}
          className={`w-full rounded-xl border ${s.inputBorder} ${s.inputBg} px-3 py-2 text-xs outline-none ${s.inputFocus}`}
        />
        <textarea
          rows={2}
          value={shareDesc}
          maxLength={220}
          onChange={(e) =>
            onUpdateCustomDesign((prev) => ({
              ...prev,
              sharePreviewDescription: e.target.value,
            }))
          }
          placeholder="Mô tả ngắn hiện dưới ảnh xem trước khi dán link lên Zalo / Facebook..."
          className={`w-full resize-none rounded-xl border ${s.inputBorder} ${s.inputBg} px-3 py-2 text-xs outline-none ${s.inputFocus}`}
        />
      </div>
    </div>
  );
};
