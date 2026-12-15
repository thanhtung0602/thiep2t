import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Crown,
  Download,
  ExternalLink,
  Film,
  Lock,
  MessageSquareText,
  Palette,
  QrCode,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { CustomDesignConfig, WeddingCardData } from '../types/wedding';
import { isBirthdayCard } from '../utils/cardDesignSystem';
import { renderQrSvgToPng, saveQrPngBlob } from '../utils/qrImageDownload';
import {
  buildPersonalizedGuestUrl,
  buildZaloInviteMessage,
  DRESS_CODE_PRESETS,
  extractYouTubeVideoId,
  sanitizeVipPasscode,
  VIP_EFFECT_OPTIONS,
} from '../utils/vipFeatures';

interface VipFeaturesPanelProps {
  card: WeddingCardData;
  isVip: boolean;
  onUpdateCustomDesign: (updater: (prev: CustomDesignConfig) => CustomDesignConfig) => void;
  onOpenVipUpgrade: (highlightFeature: string) => void;
  onEnableVipPreview: () => void;
}

export const VipFeaturesPanel: React.FC<VipFeaturesPanelProps> = ({
  card,
  isVip,
  onUpdateCustomDesign,
  onOpenVipUpgrade,
  onEnableVipPreview,
}) => {
  const customDesign = card.customDesign || {};
  const isBirthday = isBirthdayCard(card);

  const [bulkGuestText, setBulkGuestText] = useState(
    'Anh Tuấn & Chị Mai\nGia đình Bác Hùng\nHội bạn đại học thân thiết'
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [downloadingVipQr, setDownloadingVipQr] = useState(false);
  const vipQrRef = useRef<HTMLDivElement | null>(null);

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://thiep2t.id.vn';
  const baseShareUrl = `${origin}/cuoi/${card.slug}`;

  const guestNames = bulkGuestText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 30);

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
        // Ignore clipboard fallback restriction
      }
      document.body.removeChild(textarea);
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
  };

  const activeEffect = customDesign.vipEffect || 'auto';
  const videoInput = customDesign.vipVideoUrl || '';
  const validVideoId = extractYouTubeVideoId(videoInput);
  const activeDressCode = customDesign.vipDressCode;
  const activePasscode = customDesign.vipPasscode || '';
  const previewGuest = customDesign.vipGuestPreviewName || '';

  return (
    <div className="space-y-4">
      {/* Top VIP Banner */}
      {!isVip ? (
        <div className="rounded-2xl border border-[#C5A059]/55 bg-gradient-to-br from-[#1B1713] to-[#2B2216] p-3.5 text-[#FAF3E6] shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#C5A059]/25 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F2D68A]">
                <Crown className="h-3 w-3" /> Bộ Công Cụ VIP Độc Bản
              </span>
              <p className="mt-1.5 text-[11px] leading-relaxed text-white/85">
                Bạn có thể <strong>dùng thử &amp; xem trước trực tiếp</strong> toàn bộ 5 đặc quyền VIP bên dưới. Nâng cấp <strong>99.000đ (trọn đời)</strong> khi xuất bản!
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenVipUpgrade('Bộ 5 Đặc Quyền VIP Độc Bản')}
              className="shrink-0 cursor-pointer rounded-full bg-[#C5A059] px-3 py-1.5 text-[10px] font-bold text-[#141414] shadow transition hover:bg-[#D8B66E]"
            >
              Lên VIP
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-[11px] font-semibold text-emerald-800">
          <Crown className="h-4 w-4 shrink-0 text-[#C5A059]" />
          <span>Tài khoản VIP đã mở khóa toàn bộ 5 đặc quyền độc bản dưới đây!</span>
        </div>
      )}

      {/* 1. PERSONALIZED GUEST NAME LINKS (?khach=...) */}
      <div className="space-y-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FAF8F5] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F]">
            <UserCheck className="h-4 w-4 text-[#C5A059]" />
            <span>1. Cá nhân hóa tên từng khách mời</span>
          </p>
          <span className="rounded-full bg-[#1F1F1F] px-2 py-0.5 text-[9px] font-bold text-[#F2D68A]">
            VIP
          </span>
        </div>
        <p className="text-[11px] leading-relaxed text-[#6B645C]">
          Hiển thị <strong>“Trân trọng kính mời riêng: [Tên khách]”</strong> ngay trên phong bì 3D &amp; đầu thiệp khi gửi link riêng cho từng người.
        </p>

        <div>
          <label className="mb-1 block text-[10px] font-semibold text-[#6B645C]">
            Xem thử tên khách trên khung thiệp bên phải:
          </label>
          <input
            type="text"
            value={previewGuest}
            onChange={(e) => {
              onEnableVipPreview();
              onUpdateCustomDesign((prev) => ({
                ...prev,
                vipGuestPreviewName: e.target.value.slice(0, 64),
              }));
            }}
            placeholder="Ví dụ: Anh Tuấn & Gia Đình"
            className="w-full rounded-xl border border-[#E6DDD3] bg-white px-3 py-2 text-xs text-[#1F1F1F] outline-none focus:border-[#C5A059]"
          />
        </div>

        <div>
          <label className="mb-1 block text-[10px] font-semibold text-[#6B645C]">
            Tạo link &amp; lời mời Zalo hàng loạt (mỗi dòng 1 khách):
          </label>
          <textarea
            rows={3}
            value={bulkGuestText}
            onChange={(e) => setBulkGuestText(e.target.value)}
            placeholder={'Anh Tuấn & Chị Mai\nGia đình Bác Hùng'}
            className="w-full resize-none rounded-xl border border-[#E6DDD3] bg-white px-3 py-2 text-xs text-[#1F1F1F] outline-none focus:border-[#C5A059]"
          />
        </div>

        {!card.isPublished && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-2 text-[10px] leading-relaxed text-amber-800">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
            <span>
              Bạn hãy bấm <strong>Xuất bản thiệp</strong> ở góc trên trước khi gửi link mời riêng
              để khách mở đúng thiệp của bạn.
            </span>
          </div>
        )}

        {guestNames.length > 0 && (
          <div className="max-h-48 space-y-1.5 overflow-y-auto pr-0.5">
            {guestNames.map((guest, idx) => {
              const personalizedUrl = buildPersonalizedGuestUrl(origin, card.slug, guest);
              const zaloMsg = buildZaloInviteMessage(card, guest, personalizedUrl, isBirthday);
              const linkKey = `link-${idx}`;
              const msgKey = `msg-${idx}`;
              return (
                <div
                  key={`${guest}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#E6DDD3] bg-white px-2.5 py-1.5"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onEnableVipPreview();
                      onUpdateCustomDesign((prev) => ({
                        ...prev,
                        vipGuestPreviewName: guest.slice(0, 64),
                      }));
                    }}
                    className="min-w-0 flex-1 cursor-pointer text-left"
                    title="Chạm để xem thử tên khách này trên khung thiệp"
                  >
                    <p className="truncate text-[11px] font-semibold text-[#1F1F1F] hover:text-[#9A7432]">
                      {guest}
                    </p>
                    <p className="truncate text-[9px] text-[#8E847A]">
                      Chạm để xem thử • Link mời riêng
                    </p>
                  </button>
                  <div className="flex shrink-0 items-center gap-1">
                    {card.isPublished && isVip && (
                      <a
                        href={personalizedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-6.5 w-6.5 items-center justify-center rounded-lg border border-[#E6DDD3] bg-[#FAF8F5] text-[#6B645C] hover:border-[#C5A059] hover:text-[#1F1F1F]"
                        title="Mở thử thiệp mời riêng này"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (!isVip) {
                          onOpenVipUpgrade('Tạo link mời cá nhân hóa theo tên từng khách');
                          return;
                        }
                        void copyText(linkKey, personalizedUrl);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E6DDD3] bg-[#FAF8F5] px-2 py-1 text-[10px] font-semibold text-[#1F1F1F] hover:border-[#C5A059]"
                      title="Sao chép link mời riêng"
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
                      onClick={() => {
                        if (!isVip) {
                          onOpenVipUpgrade('Sao chép lời mời Zalo cá nhân hóa hàng loạt');
                          return;
                        }
                        void copyText(msgKey, zaloMsg);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#1F1F1F] px-2 py-1 text-[10px] font-semibold text-[#F2D68A] hover:bg-[#333]"
                      title="Sao chép lời mời Zalo có sẵn tên khách & link"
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

      {/* 2. VIP EXCLUSIVE FALLING EFFECTS */}
      <div className="space-y-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FAF8F5] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F]">
            <Sparkles className="h-4 w-4 text-[#C5A059]" />
            <span>2. Hiệu ứng rơi độc quyền VIP</span>
          </p>
          <span className="rounded-full bg-[#1F1F1F] px-2 py-0.5 text-[9px] font-bold text-[#F2D68A]">
            VIP
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {VIP_EFFECT_OPTIONS.map((opt) => {
            const selected = activeEffect === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  if (opt.id !== 'auto') onEnableVipPreview();
                  onUpdateCustomDesign((prev) => ({
                    ...prev,
                    vipEffect: opt.id === 'auto' ? undefined : opt.id,
                  }));
                }}
                className={`flex cursor-pointer items-center gap-2 rounded-xl border p-2 text-left transition ${
                  selected
                    ? 'border-[#C5A059] bg-[#1F1F1F] text-white shadow-sm'
                    : 'border-[#E6DDD3] bg-white text-[#1F1F1F] hover:border-[#C5A059]'
                }`}
              >
                <span className="text-base">{opt.emoji}</span>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-bold">{opt.label}</p>
                  <p className={`truncate text-[9px] ${selected ? 'text-white/70' : 'text-[#6B645C]'}`}>
                    {opt.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. PRE-WEDDING YOUTUBE VIDEO EMBED */}
      <div className="space-y-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FAF8F5] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F]">
            <Film className="h-4 w-4 text-[#C5A059]" />
            <span>3. Nhúng Video Pre-Wedding / Kỷ niệm</span>
          </p>
          <span className="rounded-full bg-[#1F1F1F] px-2 py-0.5 text-[9px] font-bold text-[#F2D68A]">
            VIP
          </span>
        </div>
        <p className="text-[11px] text-[#6B645C]">
          Dán link YouTube hoặc YouTube Shorts để hiển thị rạp phim HD ngay trong thiệp.
        </p>
        <div className="flex gap-1.5">
          <input
            type="url"
            value={videoInput}
            onChange={(e) => {
              if (e.target.value.trim()) onEnableVipPreview();
              onUpdateCustomDesign((prev) => ({
                ...prev,
                vipVideoUrl: e.target.value.trim() || undefined,
              }));
            }}
            placeholder="https://www.youtube.com/watch?v=..."
            className="min-w-0 flex-1 rounded-xl border border-[#E6DDD3] bg-white px-3 py-2 text-xs text-[#1F1F1F] outline-none focus:border-[#C5A059]"
          />
          {videoInput && (
            <button
              type="button"
              onClick={() =>
                onUpdateCustomDesign((prev) => ({ ...prev, vipVideoUrl: undefined }))
              }
              className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-rose-200 bg-rose-50 px-2.5 text-rose-600 hover:bg-rose-100"
              title="Gỡ video"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        {videoInput && (
          <p
            className={`text-[10px] font-semibold ${
              validVideoId ? 'text-emerald-700' : 'text-rose-600'
            }`}
          >
            {validVideoId
              ? `✓ Đã nhận diện Video YouTube (${validVideoId}) — Xem ngay tại mục Album!`
              : 'Link YouTube chưa đúng định dạng (hỗ trợ youtube.com/watch?v=..., youtu.be/..., shorts/...).'}
          </p>
        )}
      </div>

      {/* 4. DRESS CODE COLOR PALETTE */}
      <div className="space-y-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FAF8F5] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F]">
            <Palette className="h-4 w-4 text-[#C5A059]" />
            <span>4. Bảng màu Dress Code khách mời</span>
          </p>
          {activeDressCode ? (
            <button
              type="button"
              onClick={() =>
                onUpdateCustomDesign((prev) => ({ ...prev, vipDressCode: undefined }))
              }
              className="cursor-pointer text-[10px] font-semibold text-rose-600 hover:underline"
            >
              Tắt Dress Code
            </button>
          ) : (
            <span className="rounded-full bg-[#1F1F1F] px-2 py-0.5 text-[9px] font-bold text-[#F2D68A]">
              VIP
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {DRESS_CODE_PRESETS.map((preset) => {
            const isSelected = activeDressCode?.title === preset.label;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  onEnableVipPreview();
                  onUpdateCustomDesign((prev) => ({
                    ...prev,
                    vipDressCode: {
                      title: preset.label,
                      note: preset.note,
                      colors: preset.colors,
                    },
                  }));
                }}
                className={`cursor-pointer rounded-xl border p-2.5 text-left transition ${
                  isSelected
                    ? 'border-[#C5A059] bg-white ring-2 ring-[#C5A059]/25'
                    : 'border-[#E6DDD3] bg-white hover:border-[#C5A059]'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  {preset.colors.map((c) => (
                    <span
                      key={c}
                      style={{ backgroundColor: c }}
                      className="h-4 w-4 rounded-full border border-black/15 shadow-xs"
                    />
                  ))}
                </div>
                <p className="mt-1.5 text-[11px] font-bold text-[#1F1F1F]">{preset.label}</p>
              </button>
            );
          })}
        </div>

        {activeDressCode && (
          <input
            type="text"
            value={activeDressCode.note || ''}
            onChange={(e) =>
              onUpdateCustomDesign((prev) => ({
                ...prev,
                vipDressCode: prev.vipDressCode
                  ? { ...prev.vipDressCode, note: e.target.value }
                  : undefined,
              }))
            }
            placeholder="Lời nhắn Dress Code cho khách mời..."
            className="w-full rounded-xl border border-[#E6DDD3] bg-white px-3 py-2 text-xs text-[#1F1F1F] outline-none focus:border-[#C5A059]"
          />
        )}
      </div>

      {/* 5. PRIVATE PIN PASSCODE & PRINTABLE QR CARD */}
      <div className="space-y-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FAF8F5] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F]">
            <Lock className="h-4 w-4 text-[#C5A059]" />
            <span>5. Khóa thiệp riêng tư (PIN) &amp; Mã QR in ấn</span>
          </p>
          <span className="rounded-full bg-[#1F1F1F] px-2 py-0.5 text-[9px] font-bold text-[#F2D68A]">
            VIP
          </span>
        </div>

        <div>
          <label className="mb-1 block text-[10px] font-semibold text-[#6B645C]">
            Mã PIN bảo vệ thiệp (4–8 ký tự, để trống nếu mở công khai):
          </label>
          <div className="flex gap-1.5">
            <input
              type="text"
              value={activePasscode}
              maxLength={8}
              onChange={(e) => {
                const clean = sanitizeVipPasscode(e.target.value);
                if (clean) onEnableVipPreview();
                onUpdateCustomDesign((prev) => ({
                  ...prev,
                  vipPasscode: clean || undefined,
                }));
              }}
              placeholder="Ví dụ: 1402 hoặc 2027"
              className="min-w-0 flex-1 rounded-xl border border-[#E6DDD3] bg-white px-3 py-2 font-mono text-xs font-bold tracking-widest text-[#1F1F1F] outline-none focus:border-[#C5A059]"
            />
            {activePasscode && (
              <button
                type="button"
                onClick={() =>
                  onUpdateCustomDesign((prev) => ({ ...prev, vipPasscode: undefined }))
                }
                className="inline-flex cursor-pointer items-center rounded-xl border border-rose-200 bg-rose-50 px-2.5 text-[10px] font-semibold text-rose-600"
              >
                Tắt PIN
              </button>
            )}
          </div>
          {activePasscode && (
            <p className="mt-1 text-[10px] text-amber-700">
              🔒 Khi xuất bản, khách cần nhập mã <strong>{activePasscode}</strong> trên phong bì 3D để mở thiệp.
            </p>
          )}
        </div>

        {/* Printable QR Mini Card */}
        <div className="flex items-center gap-3 rounded-xl border border-[#C5A059]/35 bg-white p-2.5">
          <div
            ref={vipQrRef}
            className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E6DDD3] bg-white p-1"
          >
            <QRCodeSVG value={baseShareUrl} size={56} level="M" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1F1F1F]">
              <QrCode className="h-3.5 w-3.5 text-[#C5A059]" />
              <span>Mã QR đặt bàn lễ tân / Chia sẻ nhanh</span>
            </p>
            <p className="mt-0.5 truncate font-mono text-[9px] text-[#6B645C]">{baseShareUrl}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (!isVip) {
                    onOpenVipUpgrade('Sao chép link & mã QR thiệp mời VIP');
                    return;
                  }
                  void copyText('qr-base-url', baseShareUrl);
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#1F1F1F] px-3 py-1 text-[10px] font-semibold text-[#F2D68A] hover:bg-[#333]"
              >
                {copiedKey === 'qr-base-url' ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-400" /> Đã chép link
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" /> Chép link
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={downloadingVipQr}
                onClick={async () => {
                  if (!isVip) {
                    onOpenVipUpgrade('Tải ảnh mã QR đặt bàn lễ tân (.PNG)');
                    return;
                  }
                  const svg = vipQrRef.current?.querySelector('svg');
                  if (!svg) return;
                  setDownloadingVipQr(true);
                  try {
                    const { blob } = await renderQrSvgToPng(svg, {
                      title: `${card.groom.shortName} & ${card.bride.shortName}`,
                      subtitle: baseShareUrl.replace(/^https?:\/\//, ''),
                    });
                    await saveQrPngBlob(
                      blob,
                      `qr-thiep-vip-${card.slug}.png`,
                      `Mã QR Thiệp ${card.groom.shortName} & ${card.bride.shortName}`
                    );
                  } finally {
                    setDownloadingVipQr(false);
                  }
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#C5A059]/60 bg-[#FFFBF2] px-2.5 py-1 text-[10px] font-semibold text-[#8F6E2C] hover:bg-[#C5A059] hover:text-white disabled:opacity-60"
              >
                <Download className="h-3 w-3" />
                <span>{downloadingVipQr ? 'Đang lưu...' : 'Tải ảnh (.PNG)'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
