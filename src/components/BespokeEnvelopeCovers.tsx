import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import { HeroCharacterFrame, STICKER_IMG } from '../data/themeStickerPacks';
import { TemplateCoverLayout } from '../types/wedding';

export type BespokeEnvelopeVariant =
  | Exclude<HeroCharacterFrame, 'none'>
  | 'genz-playlist'
  | 'manga-panel'
  | 'genz-story'
  | 'webtoon-chat';

export function resolveBespokeEnvelopeVariant(
  heroFrame?: HeroCharacterFrame,
  coverLayout?: TemplateCoverLayout
): BespokeEnvelopeVariant | null {
  if (heroFrame && heroFrame !== 'none') {
    return heroFrame;
  }
  if (coverLayout === 'genz-vinyl-playlist') return 'genz-playlist';
  if (coverLayout === 'manga-panel-story') return 'manga-panel';
  if (coverLayout === 'genz-ig-story') return 'genz-story';
  if (coverLayout === 'webtoon-pastel-chat') return 'webtoon-chat';
  return null;
}

export interface BespokeEnvelopeCoverProps {
  variant: BespokeEnvelopeVariant;
  isOpen: boolean;
  contained: boolean;
  isVip: boolean;
  isBirthday: boolean;
  birthdayAge?: string;
  groomName: string;
  brideName: string;
  coverPhoto: string;
  shortDate: string;
  weddingTimeDisplay: string;
  guestName?: string;
  normalizedPasscode: string;
  pinInput: string;
  pinError: boolean;
  onPinChange: (val: string) => void;
  onUnlock: () => void;
}

export const BespokeEnvelopeCovers: React.FC<BespokeEnvelopeCoverProps> = ({
  variant: heroFrame,
  isOpen,
  contained,
  isVip,
  birthdayAge,
  groomName,
  brideName,
  coverPhoto,
  shortDate,
  weddingTimeDisplay,
  guestName,
  normalizedPasscode,
  pinInput,
  pinError,
  onPinChange,
  onUnlock,
}) => {
  const positionClass = contained ? 'absolute inset-0 z-40' : 'fixed inset-0 z-50';

  const renderPinField = (dark = false) => {
    if (!normalizedPasscode) return null;
    return (
      <div className="mt-3">
        <div
          className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${
            pinError
              ? 'border-rose-500 bg-rose-50 text-rose-800'
              : dark
                ? 'border-white/25 bg-white/10 text-white'
                : 'border-black/20 bg-white text-[#1F1F1F]'
          }`}
        >
          <Lock className="h-3.5 w-3.5 shrink-0 opacity-80" />
          <input
            type="password"
            value={pinInput}
            onChange={(e) => onPinChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onUnlock();
              }
            }}
            placeholder="Nhập mã khóa thiệp riêng tư..."
            className="w-full bg-transparent text-xs outline-none placeholder:opacity-60"
          />
        </div>
        {pinError && (
          <p className="mt-1 text-[10px] font-semibold text-rose-500">
            Mã khóa chưa đúng — vui lòng kiểm tra lại.
          </p>
        )}
      </div>
    );
  };

  const renderGuestPlaque = (dark = false, label = 'Trân Trọng Kính Mời Riêng') => {
    if (!isVip || !guestName || !guestName.trim()) return null;
    return (
      <div
        className={`mt-3 rounded-xl border px-3 py-2 text-center ${
          dark
            ? 'border-white/25 bg-white/10 text-white'
            : 'border-black/15 bg-white/85 text-[#1F1F1F]'
        }`}
      >
        <p className="text-[9px] font-bold uppercase tracking-[0.22em] opacity-75">{label}</p>
        <p className="mt-0.5 font-serif text-sm font-bold">{guestName.trim()}</p>
      </div>
    );
  };

  // 1. GEN Z TIN NÓNG HẾT Ế (BREAKING NEWS 24H)
  if (heroFrame === 'genz-news') {
    return (
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="envelope-genz-news"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            style={{ perspective: 1100, willChange: 'opacity' }}
            className={`${positionClass} flex items-center justify-center overflow-y-auto bg-[#0F172A]/88 p-3 backdrop-blur-md sm:p-4`}
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 40, rotateX: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0 }}
              exit={{ scale: 1.07, opacity: 0, y: -32, transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] } }}
              transition={{ duration: 0.92, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              style={{ willChange: 'transform, opacity' }}
              className="relative my-auto max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-[22px] border-[3px] border-[#FACC15] bg-[#111827] text-center text-white shadow-[0_28px_80px_rgba(0,0,0,0.65)]"
            >
              {/* Red Breaking News Header Bar */}
              <div className="flex items-center justify-between bg-[#DC2626] px-4 py-2.5 text-white">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.18em]">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                  LIVE • TIN NÓNG HẾT Ế 24H
                </span>
                <span className="rounded bg-[#FACC15] px-2 py-0.5 text-[9px] font-black text-[#111827]">
                  KHẨN CẤP
                </span>
              </div>

              <div className="p-4 sm:p-5">
                <div className="relative overflow-hidden rounded-2xl border-2 border-white/20 bg-black">
                  <div className="aspect-[16/10] w-full overflow-hidden">
                    <img
                      src={coverPhoto}
                      alt={`${groomName} & ${brideName}`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent px-3 pb-2.5 pt-8 text-left">
                    <span className="inline-block rounded bg-[#DC2626] px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-white">
                      CHẤN ĐỘNG
                    </span>
                    <p className="mt-1 text-sm font-black uppercase tracking-wide text-[#FACC15]">
                      10 ĐIỂM KHÔNG CÓ NHƯNG — CƯỚI LUÔN!
                    </p>
                  </div>
                </div>

                <h2 className="mt-4 font-serif text-2xl font-extrabold text-white sm:text-3xl">
                  {groomName} <span className="text-[#FACC15]">&amp;</span> {brideName}
                </h2>
                <p className="mt-1 text-xs font-semibold text-white/80">
                  Phát sóng: {shortDate} • {weddingTimeDisplay}
                </p>

                <div className="mt-3 rounded-xl bg-[#FACC15] px-3 py-1.5 text-[11px] font-black text-[#111827]">
                  📺 “Tới công chuyện luôn — Không đi là giận tới kiếp sau!”
                </div>

                {renderGuestPlaque(true, 'Khán Giả VIP Được Mời Riêng')}
                {renderPinField(true)}

                <motion.button
                  type="button"
                  onClick={onUnlock}
                  whileTap={{ scale: 0.98 }}
                  className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#DC2626] py-3 text-xs font-black uppercase tracking-wider text-white shadow-lg transition hover:bg-[#B91C1C] sm:text-sm"
                >
                  <span>📺 Mở Bản Tin Hết Ế</span>
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // 2. GEN Z HÓA ĐƠN CHỐT ĐƠN (RECEIPT BILL)
  if (heroFrame === 'genz-bill') {
    return (
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="envelope-genz-bill"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            style={{ perspective: 1100, willChange: 'opacity' }}
            className={`${positionClass} flex items-center justify-center overflow-y-auto bg-[#1F1B18]/82 p-3 backdrop-blur-md sm:p-4`}
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 40, rotateX: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0 }}
              exit={{ scale: 1.07, opacity: 0, y: -32, transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] } }}
              transition={{ duration: 0.92, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              style={{ willChange: 'transform, opacity' }}
              className="relative my-auto max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-[22px] border-2 border-dashed border-[#3B2F2F] bg-[#FFFDF5] p-5 text-center text-[#1F1F1F] shadow-[0_26px_70px_rgba(0,0,0,0.45)]"
            >
              <span className="inline-flex items-center gap-1 rounded-full border-2 border-[#1F1F1F] bg-[#FEF08A] px-3.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#1F1F1F]">
                🧾 HÓA ĐƠN CHỐT ĐƠN #2027
              </span>

              <div className="relative mx-auto mt-4 max-w-[230px] overflow-hidden rounded-2xl border-2 border-[#1F1F1F] bg-white p-1.5 shadow-[4px_4px_0_#1F1F1F]">
                <div className="aspect-[4/3] overflow-hidden rounded-xl">
                  <img
                    src={coverPhoto}
                    alt={`${groomName} & ${brideName}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              <h2 className="mt-4 font-serif text-2xl font-black text-[#1F1F1F] sm:text-3xl">
                {groomName} <span className="text-[#E11D48]">♥</span> {brideName}
              </h2>

              <div className="mt-3 space-y-1 border-y-2 border-dashed border-[#1F1F1F]/25 py-2.5 text-left font-mono text-[11px]">
                <div className="flex justify-between">
                  <span>• Trạng thái:</span>
                  <strong className="text-emerald-700">HẾT Ế 100% ✅</strong>
                </div>
                <div className="flex justify-between">
                  <span>• Bảo hành:</span>
                  <strong>KHÔNG HOÀN — KHÔNG ĐỔI TRẢ</strong>
                </div>
                <div className="flex justify-between">
                  <span>• Ngày nhận cỗ:</span>
                  <strong>
                    {shortDate} • {weddingTimeDisplay}
                  </strong>
                </div>
              </div>

              {renderGuestPlaque(false, 'Khách Hàng VIP')}
              {renderPinField(false)}

              <motion.button
                type="button"
                onClick={onUnlock}
                whileTap={{ scale: 0.98 }}
                className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#1F1F1F] bg-[#F43F5E] py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-[3px_3px_0_#1F1F1F] transition hover:brightness-105 sm:text-sm"
              >
                <span>🧾 Xác Nhận Chốt Đơn &amp; Mở Thiệp</span>
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // 3. GEN Z HỘI BẠN THÂN & SÍT RỊT (GROUP CHAT)
  if (heroFrame === 'genz-groupchat') {
    return (
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="envelope-genz-groupchat"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            style={{ perspective: 1100, willChange: 'opacity' }}
            className={`${positionClass} flex items-center justify-center overflow-y-auto bg-[#1E1B4B]/82 p-3 backdrop-blur-md sm:p-4`}
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 40, rotateX: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0 }}
              exit={{ scale: 1.07, opacity: 0, y: -32, transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] } }}
              transition={{ duration: 0.92, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              style={{ willChange: 'transform, opacity' }}
              className="relative my-auto max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-[26px] border-2 border-[#C4B5FD] bg-[#F5F3FF] text-left text-[#1E1B4B] shadow-[0_26px_70px_rgba(30,27,75,0.5)]"
            >
              <div className="flex items-center justify-between bg-gradient-to-r from-[#7C3AED] to-[#EC4899] px-4 py-3 text-white">
                <div>
                  <p className="text-xs font-extrabold">💬 Hội Bạn Thân Không Giấu Gì</p>
                  <p className="text-[10px] text-white/80">Đang hoạt động • 99+ tin nhắn mới</p>
                </div>
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold">
                  SÍT RỊT 🤫
                </span>
              </div>

              <div className="space-y-2.5 p-4 sm:p-5">
                <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-3.5 py-2 text-xs font-semibold shadow-sm">
                  🤫 Sít rịt: Tháng này tụi tui cưới nha mấy ní ơi!
                </div>
                <div className="ml-auto max-w-[82%] rounded-2xl rounded-tr-sm bg-[#7C3AED] px-3.5 py-2 text-xs font-semibold text-white shadow-sm">
                  🥹 Gì cơ?! Chốt lịch ăn cỗ liền tay!!
                </div>

                <div className="overflow-hidden rounded-2xl border-2 border-white bg-white p-1.5 shadow-md">
                  <div className="aspect-[16/10] overflow-hidden rounded-xl">
                    <img
                      src={coverPhoto}
                      alt={`${groomName} & ${brideName}`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="px-2 pb-1 pt-2 text-center">
                    <h2 className="font-serif text-xl font-bold text-[#1E1B4B] sm:text-2xl">
                      {groomName} &amp; {brideName}
                    </h2>
                    <p className="text-[11px] font-semibold text-[#7C3AED]">
                      {shortDate} • {weddingTimeDisplay}
                    </p>
                  </div>
                </div>

                {renderGuestPlaque(false, 'Gửi Riêng Chiến Hữu')}
                {renderPinField(false)}

                <motion.button
                  type="button"
                  onClick={onUnlock}
                  whileTap={{ scale: 0.98 }}
                  className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#EC4899] py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition hover:brightness-105 sm:text-sm"
                >
                  <span>💬 Mở Thiệp Sít Rịt Ngay</span>
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // 4. GEN Z WORLD TOUR & SLAY TỚI NÓC (CONCERT VIP PASS)
  if (heroFrame === 'genz-tour') {
    return (
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="envelope-genz-tour"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            style={{ perspective: 1100, willChange: 'opacity' }}
            className={`${positionClass} flex items-center justify-center overflow-y-auto bg-[#070312]/90 p-3 backdrop-blur-md sm:p-4`}
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 40, rotateX: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0 }}
              exit={{ scale: 1.07, opacity: 0, y: -32, transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] } }}
              transition={{ duration: 0.92, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              style={{ willChange: 'transform, opacity' }}
              className="relative my-auto max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-[26px] border-2 border-[#FF3D9A]/80 bg-gradient-to-b from-[#140A29] via-[#1B0F38] to-[#0D0620] p-5 text-center text-white shadow-[0_0_55px_rgba(255,61,154,0.42)]"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/70 bg-[#22D3EE]/15 px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#22D3EE]">
                🪩 WEDDING WORLD TOUR • ALL ACCESS
              </span>

              <div className="relative mx-auto mt-4 max-w-[240px] overflow-hidden rounded-2xl border-2 border-[#22D3EE]/70 p-1 shadow-[0_0_24px_rgba(34,211,238,0.28)]">
                <div className="aspect-[4/3.2] overflow-hidden rounded-xl">
                  <img
                    src={coverPhoto}
                    alt={`${groomName} & ${brideName}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              <h2 className="mt-4 font-serif text-2xl font-black tracking-wide text-[#FDE047] sm:text-3xl">
                {groomName} × {brideName}
              </h2>
              <p className="mt-1 text-[11px] font-extrabold uppercase tracking-wider text-[#F472B6]">
                SLAY TỪ LỄ ĐƯỜNG TỚI BÀN TIỆC ✨
              </p>
              <p className="mt-1 font-mono text-xs text-[#22D3EE]">
                {shortDate} • {weddingTimeDisplay}
              </p>

              {renderGuestPlaque(true, 'VIP Backstage Pass')}
              {renderPinField(true)}

              <motion.button
                type="button"
                onClick={onUnlock}
                whileTap={{ scale: 0.98 }}
                className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FF3D9A] via-[#A855F7] to-[#22D3EE] py-3 text-xs font-black uppercase tracking-wider text-white shadow-lg transition hover:brightness-110 sm:text-sm"
              >
                <span>🪩 Quét Vé Vào Tiệc World Tour</span>
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // 5. MÈO MÁY CÁNH CỬA HẠNH PHÚC (ROBOT CAT + PINK MAGIC DOOR)
  if (heroFrame === 'robocat-door') {
    return (
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="envelope-robocat-door"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            style={{ perspective: 1100, willChange: 'opacity' }}
            className={`${positionClass} flex items-center justify-center overflow-y-auto bg-[#0C4A6E]/80 p-3 backdrop-blur-md sm:p-4`}
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 40, rotateX: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0 }}
              exit={{ scale: 1.07, opacity: 0, y: -32, transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] } }}
              transition={{ duration: 0.92, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              style={{ willChange: 'transform, opacity' }}
              className="relative my-auto max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-[28px] border-[4px] border-white bg-gradient-to-b from-[#38BDF8] via-[#BAE6FD] to-[#FCE7F3] p-5 text-center text-[#0C4A6E] shadow-[0_28px_75px_rgba(14,165,233,0.45)]"
            >
              <span className="inline-flex items-center gap-1 rounded-full border-2 border-white bg-[#EC4899] px-3.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow">
                🔔 Cánh Cửa Hạnh Phúc
              </span>

              <div className="relative mx-auto mt-5 max-w-[215px]">
                <div className="rounded-t-[110px] rounded-b-2xl border-[5px] border-[#F472B6] bg-white p-1.5 shadow-xl">
                  <div className="aspect-[3/3.4] overflow-hidden rounded-t-[100px] rounded-b-xl">
                    <img
                      src={coverPhoto}
                      alt={`${groomName} & ${brideName}`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
                <img
                  src={STICKER_IMG.robocat}
                  alt="Mèo Máy"
                  className="pointer-events-none absolute -bottom-5 -left-6 h-22 w-22 object-contain drop-shadow-lg"
                />
                <img
                  src={STICKER_IMG.robocatDoor}
                  alt="Cánh Cửa Thần Kỳ"
                  className="pointer-events-none absolute -right-5 -top-5 h-16 w-16 object-contain drop-shadow-md"
                />
              </div>

              <h2 className="mt-7 font-sans text-2xl font-extrabold text-[#0369A1]">
                {groomName} <span className="text-[#EC4899]">♥</span> {brideName}
              </h2>
              <p className="mt-1 text-xs font-bold text-[#0284C7]">
                {shortDate} • {weddingTimeDisplay}
              </p>

              {renderGuestPlaque(false, 'Thư Mời Cánh Cửa Thần Kỳ')}
              {renderPinField(false)}

              <motion.button
                type="button"
                onClick={onUnlock}
                whileTap={{ scale: 0.98 }}
                className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-white bg-gradient-to-r from-[#0284C7] to-[#EC4899] py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition hover:brightness-105 sm:text-sm"
              >
                <span>🔔 Mở Cánh Cửa Hạnh Phúc</span>
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // 6. HẢI TẶC MŨ RƠM WANTED BOUNTY POSTER
  if (heroFrame === 'pirate-wanted') {
    return (
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="envelope-pirate-wanted"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            style={{ perspective: 1100, willChange: 'opacity' }}
            className={`${positionClass} flex items-center justify-center overflow-y-auto bg-gradient-to-b from-[#2A1405]/88 via-[#451A03]/84 to-[#1F0E03]/92 p-3 backdrop-blur-md sm:p-4`}
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 40, rotateX: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0 }}
              exit={{ scale: 1.07, opacity: 0, y: -32, transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] } }}
              transition={{ duration: 0.92, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              style={{ willChange: 'transform, opacity' }}
              className="relative my-auto max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-[22px] border-[4px] border-[#78350F] bg-gradient-to-b from-[#F6E3BC] via-[#ECD09B] to-[#DFBC7B] p-4 text-center text-[#451A03] shadow-[0_28px_80px_rgba(30,12,2,0.65)] sm:p-5"
            >
              <div className="pointer-events-none absolute inset-2 rounded-[14px] border border-dashed border-[#78350F]/45" />
              <div className="relative z-10">
                <div className="border-y-[3px] border-double border-[#78350F] py-1.5">
                  <p className="font-serif text-3xl font-black tracking-[0.26em] text-[#78350F] sm:text-4xl">
                    WANTED
                  </p>
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.24em] text-[#9A3412]">
                    HAPPILY EVER AFTER • DEAD OR ALIVE IN LOVE
                  </p>
                </div>

                <div className="relative mx-auto mt-5 max-w-[235px] sm:max-w-[260px]">
                  <div className="border-[3px] border-[#78350F] bg-[#FFFDF7] p-1.5 shadow-[0_14px_30px_rgba(69,26,3,0.3)]">
                    <div className="aspect-[4/3.2] overflow-hidden border border-[#78350F]/45">
                      <img
                        src={coverPhoto}
                        alt={`${groomName} & ${brideName}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                  <img
                    src={STICKER_IMG.pirateHat}
                    alt="Mũ Rơm Hải Tặc"
                    className="pointer-events-none absolute -left-5 -top-6 z-20 h-18 w-18 -rotate-12 object-contain drop-shadow-[0_10px_14px_rgba(69,26,3,0.4)] sm:h-20 sm:w-20"
                  />
                  <div className="pointer-events-none absolute -bottom-4 -right-4 z-20 h-15 w-15 overflow-hidden rounded-full border-2 border-white bg-[#78350F] p-0.5 shadow-xl ring-2 ring-[#78350F] sm:h-16 sm:w-16">
                    <img
                      src={STICKER_IMG.pirateMedallion}
                      alt="Huy hiệu Hải Tặc"
                      className="h-full w-full rounded-full object-cover"
                    />
                  </div>
                </div>

                <h2 className="mt-6 font-serif text-2xl font-black uppercase tracking-wide text-[#451A03] sm:text-3xl">
                  {groomName} <span className="text-[#B45309]">&amp;</span> {brideName}
                </h2>
                <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border-2 border-[#78350F] bg-[#FFFBEB]/90 px-3.5 py-0.5 text-[11px] font-black tracking-widest text-[#9A3412]">
                  <span>⚓ BOUNTY: ∞ LOVE</span>
                </div>
                <p className="mt-2 text-xs font-bold text-[#78350F]">
                  {shortDate} • {weddingTimeDisplay}
                </p>

                {renderGuestPlaque(false, 'Thư Mời Riêng Đồng Đội')}
                {renderPinField(false)}

                <motion.button
                  type="button"
                  onClick={onUnlock}
                  whileTap={{ scale: 0.98 }}
                  className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#FEF08A]/70 bg-gradient-to-r from-[#78350F] via-[#9A3412] to-[#78350F] py-3 text-xs font-extrabold uppercase tracking-wider text-[#FEF9C3] shadow-lg transition hover:brightness-110 sm:text-sm"
                >
                  <span>⚓ Mở Thiệp Hải Tặc &amp; Ra Khơi</span>
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // 7. KHU RỪNG THẦN TIÊN GHIBLI (FOREST SPIRIT)
  if (heroFrame === 'forest-spirit') {
    return (
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="envelope-forest-spirit"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            style={{ perspective: 1100, willChange: 'opacity' }}
            className={`${positionClass} flex items-center justify-center overflow-y-auto bg-[#022C22]/88 p-3 backdrop-blur-md sm:p-4`}
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 40, rotateX: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0 }}
              exit={{ scale: 1.07, opacity: 0, y: -32, transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] } }}
              transition={{ duration: 0.92, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              style={{ willChange: 'transform, opacity' }}
              className="relative my-auto max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-[28px] border-2 border-[#A7F3D0]/70 bg-gradient-to-b from-[#064E3B] via-[#0F5132] to-[#134E4A] p-5 text-center text-[#ECFDF5] shadow-[0_28px_75px_rgba(2,44,34,0.65)]"
            >
              <span className="inline-flex items-center gap-1 rounded-full border border-[#A7F3D0]/55 bg-white/10 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#FEF08A]">
                🍃 Khu Rừng Thần Tiên
              </span>

              <div className="relative mx-auto mt-5 max-w-[215px]">
                <div className="rounded-t-full rounded-b-2xl border-2 border-[#A7F3D0]/85 bg-[#042F2E] p-1.5 shadow-xl">
                  <div className="aspect-[3/3.4] overflow-hidden rounded-t-full rounded-b-xl">
                    <img
                      src={coverPhoto}
                      alt={`${groomName} & ${brideName}`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
                <img
                  src={STICKER_IMG.forestSpirit}
                  alt="Thần Rừng"
                  className="pointer-events-none absolute -bottom-5 -left-6 h-22 w-22 object-contain drop-shadow-xl"
                />
              </div>

              <h2 className="mt-7 font-serif text-2xl italic font-semibold text-[#FEF9C3] sm:text-3xl">
                {groomName} <span className="text-[#6EE7B7]">&amp;</span> {brideName}
              </h2>
              <p className="mt-1 text-xs font-semibold text-[#A7F3D0]">
                {shortDate} • {weddingTimeDisplay}
              </p>

              {renderGuestPlaque(true)}
              {renderPinField(true)}

              <motion.button
                type="button"
                onClick={onUnlock}
                whileTap={{ scale: 0.98 }}
                className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#FEF08A] py-3 text-xs font-extrabold uppercase tracking-wider text-[#064E3B] shadow-lg transition hover:brightness-105 sm:text-sm"
              >
                <span>🍃 Bước Vào Khu Rừng Thần Tiên</span>
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // 8. ÁNH TRĂNG PHÉP THUẬT (MAGIC MOON)
  if (heroFrame === 'magic-moon') {
    return (
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="envelope-magic-moon"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            style={{ perspective: 1100, willChange: 'opacity' }}
            className={`${positionClass} flex items-center justify-center overflow-y-auto bg-[#1E1B4B]/88 p-3 backdrop-blur-md sm:p-4`}
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 40, rotateX: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0 }}
              exit={{ scale: 1.07, opacity: 0, y: -32, transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] } }}
              transition={{ duration: 0.92, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              style={{ willChange: 'transform, opacity' }}
              className="relative my-auto max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-[28px] border-2 border-[#FEF08A]/70 bg-gradient-to-b from-[#1E1B4B] via-[#4C1D95] to-[#9D174D] p-5 text-center text-white shadow-[0_28px_75px_rgba(76,29,149,0.55)]"
            >
              <span className="inline-flex items-center gap-1 rounded-full border border-[#FEF08A]/55 bg-white/10 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#FEF08A]">
                🌙 Ánh Trăng Phép Thuật
              </span>

              <div className="relative mx-auto mt-5 max-w-[215px]">
                <div className="rounded-t-full rounded-b-2xl border-2 border-[#FEF08A]/85 bg-[#1E1B4B] p-1.5 shadow-xl">
                  <div className="aspect-[3/3.4] overflow-hidden rounded-t-full rounded-b-xl">
                    <img
                      src={coverPhoto}
                      alt={`${groomName} & ${brideName}`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
                <img
                  src={STICKER_IMG.magicMoon}
                  alt="Vầng Trăng Phép Thuật"
                  className="pointer-events-none absolute -right-6 -top-6 h-22 w-22 object-contain drop-shadow-[0_10px_20px_rgba(253,224,71,0.45)]"
                />
              </div>

              <h2 className="mt-6 font-serif text-2xl font-bold text-[#FEF9C3] sm:text-3xl">
                {groomName} <span className="text-[#F9A8D4]">✦</span> {brideName}
              </h2>
              <p className="mt-1 text-xs font-semibold text-[#FBCFE8]">
                {shortDate} • {weddingTimeDisplay}
              </p>

              {renderGuestPlaque(true)}
              {renderPinField(true)}

              <motion.button
                type="button"
                onClick={onUnlock}
                whileTap={{ scale: 0.98 }}
                className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FDE047] to-[#F472B6] py-3 text-xs font-extrabold uppercase tracking-wider text-[#1E1B4B] shadow-lg transition hover:brightness-105 sm:text-sm"
              >
                <span>🌙 Mở Thiệp Ánh Trăng</span>
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // 9. CẶP ĐÔI ĐIỆN QUANG (TRADING CARD HP 9999)
  if (heroFrame === 'electric-card') {
    return (
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="envelope-electric-card"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            style={{ perspective: 1100, willChange: 'opacity' }}
            className={`${positionClass} flex items-center justify-center overflow-y-auto bg-[#422006]/85 p-3 backdrop-blur-md sm:p-4`}
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 40, rotateX: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0 }}
              exit={{ scale: 1.07, opacity: 0, y: -32, transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] } }}
              transition={{ duration: 0.92, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              style={{ willChange: 'transform, opacity' }}
              className="relative my-auto max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-[26px] border-[4px] border-[#3B2F2F] bg-gradient-to-b from-[#FACC15] via-[#FEF08A] to-[#FEF9C3] p-5 text-center text-[#3B2F2F] shadow-[0_26px_70px_rgba(250,204,21,0.35)]"
            >
              <div className="flex items-center justify-between border-b-2 border-[#3B2F2F]/20 pb-2 text-xs font-black">
                <span className="rounded-full bg-[#3B2F2F] px-3 py-0.5 text-[10px] text-[#FEF08A]">
                  ⚡ LOVE CARD
                </span>
                <span className="text-[#DC2626]">HP 9999 ♥</span>
              </div>

              <div className="relative mx-auto mt-4 max-w-[235px]">
                <div className="overflow-hidden rounded-2xl border-[3px] border-[#3B2F2F] bg-white p-1.5 shadow-[4px_4px_0_#3B2F2F]">
                  <div className="aspect-[4/3.1] overflow-hidden rounded-xl">
                    <img
                      src={coverPhoto}
                      alt={`${groomName} & ${brideName}`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
                <img
                  src={STICKER_IMG.electricMascot}
                  alt="Linh vật Điện Quang"
                  className="pointer-events-none absolute -bottom-5 -right-5 h-22 w-22 object-contain drop-shadow-lg"
                />
              </div>

              <h2 className="mt-6 font-sans text-2xl font-black text-[#3B2F2F]">
                {groomName} ⚡ {brideName}
              </h2>
              <p className="mt-1 text-xs font-bold text-[#854D0E]">
                {shortDate} • {weddingTimeDisplay}
              </p>

              {renderGuestPlaque(false)}
              {renderPinField(false)}

              <motion.button
                type="button"
                onClick={onUnlock}
                whileTap={{ scale: 0.98 }}
                className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#3B2F2F] bg-[#EF4444] py-3 text-xs font-black uppercase tracking-wider text-white shadow-[3px_3px_0_#3B2F2F] transition hover:brightness-105 sm:text-sm"
              >
                <span>⚡ Mở Thẻ Bài Tình Yêu</span>
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // 11. GEN Z PLAYLIST TÌNH YÊU & CASSETTE
  if (heroFrame === 'genz-playlist') {
    return (
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="envelope-genz-playlist"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            style={{ perspective: 1100, willChange: 'opacity' }}
            className={`${positionClass} flex items-center justify-center overflow-y-auto bg-gradient-to-b from-[#1E1035]/90 via-[#3B175E]/86 to-[#140A24]/92 p-3 backdrop-blur-md sm:p-4`}
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 40, rotateX: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0 }}
              exit={{ scale: 1.07, opacity: 0, y: -32, transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] } }}
              transition={{ duration: 0.92, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              style={{ willChange: 'transform, opacity' }}
              className="relative my-auto max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-[28px] border-2 border-[#E9D5FF] bg-gradient-to-b from-[#FAF5FF] via-[#FDF2F8] to-[#EEF2FF] p-5 text-center text-[#3B0764] shadow-[0_28px_80px_rgba(30,16,53,0.55)]"
            >
              <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-[#9333EA]">
                <span>♪ WEDDING PLAYLIST</span>
                <span className="rounded-full bg-[#F3E8FF] px-2.5 py-0.5 text-[#7E22CE]">
                  SIDE A • 2027
                </span>
              </div>

              <div className="mx-auto mt-4 max-w-[210px] overflow-hidden rounded-2xl border-2 border-white bg-white p-1.5 shadow-lg">
                <div className="aspect-square overflow-hidden rounded-xl">
                  <img
                    src={coverPhoto}
                    alt={`${groomName} & ${brideName}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.22em] text-[#A855F7]">
                Now Playing • Giai Điệu Chung Đôi
              </p>
              <h2 className="mt-1 font-sans text-2xl font-extrabold text-[#3B0764]">
                {groomName} &amp; {brideName}
              </h2>
              <p className="mt-1 text-xs font-medium text-[#7E22CE]">
                {shortDate} • {weddingTimeDisplay}
              </p>

              {/* Mini Cassette Progress Bar */}
              <div className="mx-auto mt-3 max-w-[240px]">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E9D5FF]">
                  <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#EC4899] to-[#8B5CF6]" />
                </div>
                <div className="mt-1 flex justify-between text-[9px] font-bold text-[#9333EA]/75">
                  <span>01:24</span>
                  <span>∞:∞</span>
                </div>
              </div>

              {renderGuestPlaque(false, 'Khách Mời Playlist Tình Yêu')}
              {renderPinField(false)}

              <motion.button
                type="button"
                onClick={onUnlock}
                whileTap={{ scale: 0.98 }}
                className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#D946EF] to-[#EC4899] py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition hover:brightness-105 sm:text-sm"
              >
                <span>▶ Mở Thiệp Playlist Tình Yêu</span>
              </motion.button>
              {!isVip && <p className="mt-2.5 text-[10px] text-[#7E22CE]/70">Thiệp 2T • Bản Miễn Phí</p>}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // 12. TRUYỆN TRANH MANGA 3 KHUNG
  if (heroFrame === 'manga-panel') {
    return (
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="envelope-manga-panel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            style={{ perspective: 1100, willChange: 'opacity' }}
            className={`${positionClass} flex items-center justify-center overflow-y-auto bg-[#111111]/86 p-3 backdrop-blur-md sm:p-4`}
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 40, rotateX: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0 }}
              exit={{ scale: 1.07, opacity: 0, y: -32, transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] } }}
              transition={{ duration: 0.92, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              style={{ willChange: 'transform, opacity' }}
              className="relative my-auto max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-lg border-[3px] border-[#111111] bg-[#FAFAFA] p-5 text-center text-[#111111] shadow-[8px_8px_0_#111111]"
            >
              <div className="flex items-center justify-between border-b-2 border-[#111111] pb-2 text-[10px] font-black uppercase tracking-widest">
                <span className="bg-[#111111] px-2 py-0.5 text-white">VOL. 01</span>
                <span>SPECIAL WEDDING CHAPTER</span>
                <span>★ 2027</span>
              </div>

              <div className="mt-4 border-[3px] border-[#111111] bg-white p-1.5 shadow-[4px_4px_0_#111111]">
                <div className="aspect-[16/10] overflow-hidden border border-[#111111]">
                  <img
                    src={coverPhoto}
                    alt={`${groomName} & ${brideName}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              <div className="mt-3 inline-block rounded-full border-2 border-[#111111] bg-[#FEF08A] px-3 py-0.5 text-[10px] font-black uppercase tracking-wider">
                “Tập cuối độc thân — Tập 1 hôn nhân!”
              </div>

              <h2 className="mt-3 font-sans text-2xl font-black uppercase tracking-tight text-[#111111]">
                {groomName} &amp; {brideName}
              </h2>
              <p className="mt-1 text-xs font-bold text-[#525252]">
                {shortDate} • {weddingTimeDisplay}
              </p>

              {renderGuestPlaque(false, 'Độc Giả Đặc Biệt')}
              {renderPinField(false)}

              <motion.button
                type="button"
                onClick={onUnlock}
                whileTap={{ scale: 0.98 }}
                className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border-2 border-[#111111] bg-[#111111] py-3 text-xs font-black uppercase tracking-wider text-white shadow-[3px_3px_0_#F43F5E] transition hover:bg-[#262626] sm:text-sm"
              >
                <span>⚡ Mở Truyện Tranh Tình Yêu</span>
              </motion.button>
              {!isVip && <p className="mt-2.5 text-[10px] text-[#737373]">Thiệp 2T • Bản Miễn Phí</p>}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // 13. GEN Z STORY CHECK-IN & TIM BAY
  if (heroFrame === 'genz-story') {
    return (
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="envelope-genz-story"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            style={{ perspective: 1100, willChange: 'opacity' }}
            className={`${positionClass} flex items-center justify-center overflow-y-auto bg-gradient-to-b from-[#2A0E24]/88 via-[#4A1238]/84 to-[#1A0816]/92 p-3 backdrop-blur-md sm:p-4`}
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 40, rotateX: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0 }}
              exit={{ scale: 1.07, opacity: 0, y: -32, transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] } }}
              transition={{ duration: 0.92, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              style={{ willChange: 'transform, opacity' }}
              className="relative my-auto max-h-[92dvh] w-full max-w-sm overflow-y-auto rounded-[28px] border-2 border-[#FBCFE8] bg-gradient-to-b from-[#FFF5F9] via-white to-[#FFF1F2] p-5 text-center text-[#3B1D2E] shadow-[0_28px_80px_rgba(74,18,56,0.5)]"
            >
              {/* Story Progress Bars */}
              <div className="mb-3 grid grid-cols-3 gap-1.5">
                <span className="h-1 rounded-full bg-[#EC4899]" />
                <span className="h-1 rounded-full bg-[#EC4899]/40" />
                <span className="h-1 rounded-full bg-[#EC4899]/25" />
              </div>

              <div className="flex items-center justify-between text-left">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 overflow-hidden rounded-full border-2 border-[#EC4899] p-0.5">
                    <img
                      src={coverPhoto}
                      alt={groomName}
                      className="h-full w-full rounded-full object-cover"
                    />
                  </div>
                  <p className="text-xs font-extrabold text-[#831843]">
                    @{groomName.toLowerCase().replace(/\s+/g, '')} ❤️
                  </p>
                </div>
                <span className="rounded-full bg-[#FCE7F3] px-2.5 py-0.5 text-[10px] font-bold text-[#BE185D]">
                  Vừa xong
                </span>
              </div>

              <div className="relative mt-3.5 overflow-hidden rounded-2xl border-2 border-white shadow-md">
                <img
                  src={coverPhoto}
                  alt={`${groomName} & ${brideName}`}
                  className="aspect-[4/3.6] w-full object-cover"
                />
                <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/95 px-3 py-1 text-[10px] font-extrabold text-[#BE185D] shadow">
                  📍 Hôm nay tụi mình cưới!
                </span>
              </div>

              <h2 className="mt-4 font-sans text-xl font-extrabold text-[#3B1D2E] sm:text-2xl">
                {groomName} &amp; {brideName}
              </h2>
              <p className="mt-1 text-xs font-semibold text-[#9D174D]">
                {shortDate} • {weddingTimeDisplay}
              </p>

              {renderGuestPlaque(false, 'Gửi Story Riêng Tới')}
              {renderPinField(false)}

              <motion.button
                type="button"
                onClick={onUnlock}
                whileTap={{ scale: 0.98 }}
                className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F43F5E] via-[#EC4899] to-[#FB7185] py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition hover:brightness-105 sm:text-sm"
              >
                <span>❤️ Thả Tim &amp; Mở Thiệp Story</span>
              </motion.button>
              {!isVip && <p className="mt-2.5 text-[10px] text-[#9D174D]/65">Thiệp 2T • Bản Miễn Phí</p>}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // 14. WEBTOON TÌNH ĐẦU KHUNG CHAT
  if (heroFrame === 'webtoon-chat') {
    return (
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="envelope-webtoon-chat"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            style={{ perspective: 1100, willChange: 'opacity' }}
            className={`${positionClass} flex items-center justify-center overflow-y-auto bg-[#2D1426]/86 p-3 backdrop-blur-md sm:p-4`}
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 40, rotateX: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0 }}
              exit={{ scale: 1.07, opacity: 0, y: -32, transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] } }}
              transition={{ duration: 0.92, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              style={{ willChange: 'transform, opacity' }}
              className="relative my-auto max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-[28px] border-2 border-[#F9A8D4] bg-gradient-to-b from-[#FFF7FB] via-white to-[#FDF2F8] p-5 text-center text-[#500724] shadow-[0_28px_80px_rgba(80,7,36,0.45)]"
            >
              <div className="space-y-2 text-left text-xs">
                <div className="max-w-[82%] rounded-2xl rounded-tl-sm border border-[#FBCFE8] bg-white px-3.5 py-2 font-semibold text-[#831843] shadow-sm">
                  Ê cậu ơi, tháng này đi ăn cưới tụi mình nha? 💌
                </div>
                <div className="ml-auto max-w-[75%] rounded-2xl rounded-tr-sm bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-3.5 py-2 font-bold text-white shadow-sm">
                  Okelaaa! Chốt lịch liền tay luôn! 💖
                </div>
              </div>

              <div className="mx-auto mt-4 max-w-[235px] overflow-hidden rounded-2xl border-2 border-[#FBCFE8] bg-white p-1.5 shadow-md">
                <div className="aspect-[4/3.3] overflow-hidden rounded-xl">
                  <img
                    src={coverPhoto}
                    alt={`${groomName} & ${brideName}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              <h2 className="mt-4 font-sans text-2xl font-extrabold text-[#831843]">
                {groomName} ✨ {brideName}
              </h2>
              <p className="mt-1 text-xs font-semibold text-[#BE185D]">
                {shortDate} • {weddingTimeDisplay}
              </p>

              {renderGuestPlaque(false, 'Thư Mời Webtoon Riêng')}
              {renderPinField(false)}

              <motion.button
                type="button"
                onClick={onUnlock}
                whileTap={{ scale: 0.98 }}
                className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#DB2777] to-[#EC4899] py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition hover:brightness-105 sm:text-sm"
              >
                <span>💌 Mở Thiệp Webtoon Tình Đầu</span>
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // 10. SINH NHẬT MÈO MÁY & BÁNH KEM (CARTOON BIRTHDAY)
  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key="envelope-cartoon-birthday"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
          transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
          style={{ perspective: 1100, willChange: 'opacity' }}
          className={`${positionClass} flex items-center justify-center overflow-y-auto bg-[#0369A1]/80 p-3 backdrop-blur-md sm:p-4`}
        >
          <motion.div
            initial={{ scale: 0.88, opacity: 0, y: 40, rotateX: 8 }}
            animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0 }}
            exit={{ scale: 1.07, opacity: 0, y: -32, transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] } }}
            transition={{ duration: 0.92, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            style={{ willChange: 'transform, opacity' }}
            className="relative my-auto max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-[28px] border-[4px] border-white bg-gradient-to-b from-[#38BDF8] via-[#E0F2FE] to-[#FEF9C3] p-5 text-center text-[#0C4A6E] shadow-[0_28px_75px_rgba(3,105,161,0.45)]"
          >
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F59E0B] px-3.5 py-1 text-[10px] font-black uppercase tracking-wider text-white shadow">
              🎂 HAPPY BIRTHDAY • {birthdayAge || 'PARTY'}
            </span>

            <div className="relative mx-auto mt-5 max-w-[225px]">
              <div className="overflow-hidden rounded-3xl border-[4px] border-white bg-white p-1.5 shadow-xl">
                <div className="aspect-[4/3.3] overflow-hidden rounded-2xl">
                  <img
                    src={coverPhoto}
                    alt={groomName}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <img
                src={STICKER_IMG.bdayRobocat}
                alt="Mèo Máy Sinh Nhật"
                className="pointer-events-none absolute -bottom-5 -left-5 h-22 w-22 object-contain drop-shadow-lg"
              />
            </div>

            <h2 className="mt-6 font-sans text-2xl font-black text-[#0369A1]">
              Sinh Nhật {groomName} 🎉
            </h2>
            <p className="mt-1 text-xs font-bold text-[#0284C7]">
              {shortDate} • {weddingTimeDisplay}
            </p>

            {renderGuestPlaque(false, 'Thư Mời Tiệc Sinh Nhật')}
            {renderPinField(false)}

            <motion.button
              type="button"
              onClick={onUnlock}
              whileTap={{ scale: 0.98 }}
              className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-white bg-gradient-to-r from-[#F59E0B] to-[#EC4899] py-3 text-xs font-black uppercase tracking-wider text-white shadow-lg transition hover:brightness-105 sm:text-sm"
            >
              <span>🎂 Mở Thiệp Sinh Nhật Mèo Máy</span>
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
