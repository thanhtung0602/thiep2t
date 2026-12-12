import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Cake, Crown, Disc3, Heart, Lock, Sparkles, Star } from 'lucide-react';
import { THEME_TOKENS } from './ThemeTokens';
import { ThemeId } from '../types/wedding';

interface EnvelopeOverlayProps {
  isOpen: boolean;
  onOpen: () => void;
  groomName: string;
  brideName: string;
  groomAvatarUrl?: string;
  brideAvatarUrl?: string;
  weddingDateDisplay: string;
  themeId: ThemeId;
  isVip?: boolean;
  isBirthday?: boolean;
  birthdayAge?: string;
  contained?: boolean;
  guestName?: string;
  vipPasscode?: string;
}

export const EnvelopeOverlay: React.FC<EnvelopeOverlayProps> = ({
  isOpen,
  onOpen,
  groomName,
  brideName,
  groomAvatarUrl,
  brideAvatarUrl,
  weddingDateDisplay,
  themeId,
  isVip = false,
  isBirthday = false,
  birthdayAge,
  contained = false,
  guestName,
  vipPasscode,
}) => {
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  const normalizedPasscode = !contained && isVip && vipPasscode ? vipPasscode.trim() : '';

  const handleVipUnlockAttempt = () => {
    if (normalizedPasscode) {
      if (pinInput.trim().toLowerCase() !== normalizedPasscode.toLowerCase()) {
        setPinError(true);
        return;
      }
      setPinError(false);
    }
    onOpen();
  };
  const tokens = THEME_TOKENS[themeId];
  const isCrimson = themeId === 'royal-crimson';
  const isMidnight = themeId === 'midnight-velvet';
  const isSakura = themeId === 'anime-sakura';
  const isChibi = themeId === 'chibi-pastel';
  const isY2k = themeId === 'genz-y2k-pop';
  const isNoir = themeId === 'monochrome-noir';
  const isDarkEnvelope =
    isCrimson || isMidnight || themeId === 'espresso-brown' || isNoir || isY2k;

  const initials = `${groomName.trim().charAt(0) || 'N'} & ${brideName.trim().charAt(0) || 'A'}`;

  // FREE ENVELOPE: Clean, minimal flat 2D invitation cover
  if (!isVip) {
    return (
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="envelope-free"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.4 } }}
            className={`${
              contained ? 'absolute inset-0 z-40' : 'fixed inset-0 z-50'
            } flex items-center justify-center bg-[#1F1B18]/75 p-4 backdrop-blur-sm`}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              className="w-full max-w-sm rounded-2xl border border-[#E6DDD3] bg-white p-6 text-center shadow-xl"
            >
              <span className="inline-block rounded-full bg-[#F3ECE7] px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-[#6B645C]">
                {isBirthday ? 'Thiệp Sinh Nhật Miễn Phí' : 'Thiệp Cưới Miễn Phí'}
              </span>

              <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#6B645C]">
                {isBirthday ? 'Happy Birthday • Trân Trọng Kính Mời' : 'Trân Trọng Kính Mời'}
              </p>

              <h2 className="mt-2 font-serif text-2xl font-semibold text-[#1F1F1F] sm:text-3xl">
                {isBirthday ? (
                  <>
                    {groomName}
                    {birthdayAge && (
                      <span className="mt-1 block text-sm font-semibold text-[#C5A059]">
                        {birthdayAge}
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    {groomName} &amp; {brideName}
                  </>
                )}
              </h2>

              <p className="mt-2 text-xs text-[#6B645C]">{weddingDateDisplay}</p>

              <div className="my-5 h-px bg-[#E6DDD3]" />

              <button
                type="button"
                onClick={onOpen}
                className="w-full cursor-pointer rounded-xl bg-[#1F1F1F] py-3 text-xs font-semibold text-white transition hover:bg-[#333333]"
              >
                {isBirthday ? 'Mở Thiệp Sinh Nhật' : 'Mở Thiệp Cưới'}
              </button>

              <p className="mt-3 text-[10px] text-[#9A9188]">Thiệp 2T • Bản Cơ Bản</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // VIP COUTURE ENVELOPE: Authentic 3D V-Fold Flap, Theme-Bespoke Filigree & Wax Seal
  const backdropClass = isCrimson
    ? 'bg-gradient-to-b from-[#2B0609]/96 via-[#1B0305]/96 to-[#120203]/98'
    : isMidnight
      ? 'bg-gradient-to-b from-[#060913]/96 via-[#0B1120]/96 to-[#05070E]/98'
      : isY2k
        ? 'bg-gradient-to-b from-[#100622]/96 via-[#1E0B3B]/95 to-[#0B0418]/98'
        : isSakura
          ? 'bg-gradient-to-b from-[#2A1021]/88 via-[#3B162C]/88 to-[#1D0A16]/94'
          : isNoir
            ? 'bg-[#0C0C0C]/95'
            : 'bg-[#171411]/90';

  const cardSurfaceClass = isCrimson
    ? 'border-[#E2C275]/75 bg-gradient-to-b from-[#7B131C] via-[#640D14] to-[#4A070C] text-[#FFF5E4]'
    : isMidnight
      ? 'border-[#D4AF37]/70 bg-gradient-to-b from-[#121B2E] via-[#0C1222] to-[#080C17] text-[#F7F1E3]'
      : isY2k
        ? 'border-[#FF3D9A]/80 bg-gradient-to-b from-[#1C0F38] via-[#150B2C] to-[#0F0721] text-[#FDF4FF]'
        : isSakura
          ? 'border-[#F472B6]/65 bg-gradient-to-b from-[#FFF5F9] via-[#FFF9FC] to-[#FFE7F1] text-[#5B1D3B]'
          : isChibi
            ? 'border-[#3B2F2F] bg-[#FFFBF0] text-[#3B2F2F]'
            : isNoir
              ? 'border-white/30 bg-[#141414] text-[#FAF8F5]'
              : `border-[#C5A059]/75 ${tokens.envelopeBg} ${tokens.envelopeText}`;

  const flapFill = isCrimson
    ? '#8E1822'
    : isMidnight
      ? '#18243D'
      : isY2k
        ? '#2B1654'
        : isSakura
          ? '#FDE0ED'
          : isChibi
            ? '#FEF08A'
            : isNoir
              ? '#1E1E1E'
              : '#ECE2D4';

  const flapStroke = isY2k
    ? '#22D3EE'
    : isSakura
      ? '#EC4899'
      : isChibi
        ? '#3B2F2F'
        : '#D4AF37';

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key="envelope-vip"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.7, ease: 'easeInOut' } }}
          className={`${
            contained ? 'absolute inset-0 z-40' : 'fixed inset-0 z-50'
          } flex items-center justify-center overflow-y-auto p-3 sm:p-5 ${backdropClass} backdrop-blur-md`}
        >
          {/* Ambient Luxury Glow */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className={`absolute left-1/2 top-1/3 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[130px] ${
                isY2k
                  ? 'bg-[#FF3D9A]/35'
                  : isSakura
                    ? 'bg-[#F472B6]/35'
                    : isMidnight
                      ? 'bg-[#D4AF37]/30'
                      : 'bg-[#C5A059]/35'
              }`}
            />
          </div>

          <motion.div
            initial={{ scale: 0.91, opacity: 0, y: 24 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 1.07, opacity: 0, y: -28 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className={`relative my-auto w-full max-w-md overflow-hidden border-2 shadow-[0_32px_90px_rgba(0,0,0,0.6)] ${
              isNoir ? 'rounded-none' : isChibi ? 'rounded-[30px]' : 'rounded-[28px]'
            } ${cardSurfaceClass}`}
          >
            {/* Inner Gold Hairline Frame + Corner Filigree */}
            <div
              className={`pointer-events-none absolute inset-2.5 z-10 border ${
                isNoir ? 'rounded-none border-white/20' : 'rounded-[20px] border-[#D4AF37]/35'
              }`}
            />
            {!isChibi && !isY2k && (
              <>
                <div className="pointer-events-none absolute left-4 top-4 z-20 h-4 w-4 border-l-2 border-t-2 border-[#E2C275]/80" />
                <div className="pointer-events-none absolute right-4 top-4 z-20 h-4 w-4 border-r-2 border-t-2 border-[#E2C275]/80" />
                <div className="pointer-events-none absolute bottom-4 left-4 z-20 h-4 w-4 border-b-2 border-l-2 border-[#E2C275]/80" />
                <div className="pointer-events-none absolute bottom-4 right-4 z-20 h-4 w-4 border-b-2 border-r-2 border-[#E2C275]/80" />
              </>
            )}

            {/* VIP Couture Badge */}
            <div className="absolute right-4 top-4 z-30 inline-flex items-center gap-1 rounded-full border border-[#F5DFA9]/60 bg-[#141414]/85 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-[#F5DFA9] shadow backdrop-blur">
              <Crown className="h-2.5 w-2.5 text-[#E5C158]" />
              <span>VIP Couture</span>
            </div>

            {/* Authentic Sculpted V-Fold Envelope Flap */}
            <motion.div
              exit={{ rotateX: -125, opacity: 0 }}
              transition={{ duration: 0.55 }}
              style={{ transformOrigin: 'top center' }}
              className="relative z-10"
            >
              <div
                className={`relative text-center ${
                  contained ? 'px-5 pb-12 pt-8' : 'px-7 pb-14 pt-10'
                }`}
              >
                {/* SVG V-Fold Envelope Flap Backdrop */}
                <svg
                  viewBox="0 0 400 170"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  <polygon points="0,0 400,0 400,62 200,165 0,62" fill={flapFill} />
                  <polyline
                    points="0,62 200,165 400,62"
                    fill="none"
                    stroke={flapStroke}
                    strokeWidth="2"
                    strokeOpacity="0.7"
                  />
                </svg>

                <div className="relative z-10">
                  <div className="mx-auto mb-2 flex items-center justify-center gap-2">
                    <span className="h-px w-8 bg-[#D4AF37]/75" />
                    {isMidnight ? (
                      <Star className="h-3 w-3 fill-[#E5C158] text-[#E5C158]" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
                    )}
                    <span className="h-px w-8 bg-[#D4AF37]/75" />
                  </div>

                  <p
                    className={`text-[10px] font-bold uppercase tracking-[0.3em] ${
                      isY2k
                        ? 'text-[#22D3EE]'
                        : isSakura
                          ? 'text-[#DB2777]'
                          : isChibi
                            ? 'text-[#BE123C]'
                            : isDarkEnvelope
                              ? 'text-[#F3D78B]'
                              : 'text-[#8F6E2C]'
                    }`}
                  >
                    {isBirthday
                      ? 'Happy Birthday • Thiệp Mời Sinh Nhật VIP'
                      : isCrimson
                        ? 'Hỷ Thiệp Hoàng Gia • Trân Trọng Kính Mời'
                        : isMidnight
                          ? 'Gala Night • Save The Date'
                          : isY2k
                            ? 'VIP ACCESS // LOVE 2027'
                            : 'Trân Trọng Kính Mời'}
                  </p>
                  <p className="mt-1 text-[11px] opacity-80">
                    {isBirthday
                      ? 'Cùng chung vui trong buổi tiệc sinh nhật của'
                      : 'Cùng chung vui trong Lễ Thành Hôn của'}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* 3D Embossed Wax Seal Button seated right at the V-flap vertex */}
            <div className="relative z-20 -mt-9 flex justify-center">
              <motion.button
                type="button"
                onClick={onOpen}
                whileHover={{ scale: 1.09 }}
                whileTap={{ scale: 0.94 }}
                animate={{ scale: [1, 1.045, 1] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                className={`group relative flex h-16 w-16 cursor-pointer items-center justify-center rounded-full shadow-[0_10px_32px_rgba(0,0,0,0.45)] ring-4 sm:h-[70px] sm:w-[70px] ${
                  isY2k
                    ? 'bg-gradient-to-tr from-[#FF3D9A] via-[#A855F7] to-[#22D3EE] text-white ring-[#22D3EE]/35'
                    : isSakura
                      ? 'bg-gradient-to-br from-[#F472B6] to-[#BE185D] text-white ring-[#FBCFE8]/60'
                      : isChibi
                        ? 'border-2 border-[#3B2F2F] bg-[#FF6B8B] text-white ring-[#FEF08A]/70'
                        : 'bg-gradient-to-br from-[#F4DC94] via-[#C59B3F] to-[#8C661A] text-[#2A1B05] ring-[#D4AF37]/35'
                }`}
                aria-label="Chạm dấu sáp để mở thiệp cưới VIP"
              >
                <span className="absolute inset-1.5 rounded-full border border-dashed border-white/55" />
                {isBirthday ? (
                  <Cake className="h-6 w-6 transition-transform duration-300 group-hover:scale-110" />
                ) : isCrimson ? (
                  <span className="font-serif text-2xl font-bold leading-none drop-shadow-sm">
                    囍
                  </span>
                ) : isY2k ? (
                  <Disc3 className="h-7 w-7 animate-spin-slow" />
                ) : (
                  <Heart className="h-6 w-6 fill-current transition-transform duration-300 group-hover:scale-110" />
                )}
              </motion.button>
            </div>

            {/* Envelope Body: Couple Portrait Vignettes + Typography */}
            <div className={`relative z-10 ${contained ? 'px-5 pb-7 pt-4' : 'px-7 pb-9 pt-5'} text-center`}>
              {(groomAvatarUrl || brideAvatarUrl) && (
                <div className="mb-3 flex items-center justify-center -space-x-3">
                  {groomAvatarUrl && (
                    <div className="h-14 w-14 overflow-hidden rounded-full border-2 border-[#E2C275] bg-white p-0.5 shadow-lg sm:h-16 sm:w-16">
                      <img
                        src={groomAvatarUrl}
                        alt={groomName}
                        className="h-full w-full rounded-full object-cover"
                      />
                    </div>
                  )}
                  {!isBirthday && brideAvatarUrl && (
                    <div className="h-12 w-12 overflow-hidden rounded-full border-2 border-[#E2C275] bg-white p-0.5 shadow-lg sm:h-14 sm:w-14">
                      <img
                        src={brideAvatarUrl}
                        alt={brideName}
                        className="h-full w-full rounded-full object-cover"
                      />
                    </div>
                  )}
                </div>
              )}

              <p
                className={`text-[11px] font-semibold uppercase tracking-[0.26em] ${
                  isY2k
                    ? 'text-[#FF9CE3]'
                    : isSakura
                      ? 'text-[#DB2777]'
                      : isDarkEnvelope
                        ? 'text-[#E8CFA0]'
                        : 'text-[#9C7B3C]'
                }`}
              >
                {isBirthday ? birthdayAge || 'HAPPY BIRTHDAY' : initials}
              </p>

              <h2
                className={`mt-1.5 font-serif font-semibold tracking-tight ${
                  contained ? 'text-2xl' : 'text-3xl sm:text-[34px]'
                }`}
              >
                {isBirthday ? (
                  groomName
                ) : (
                  <>
                    {groomName}
                    <span className="mx-2 font-normal italic text-[#D4AF37]">&amp;</span>
                    {brideName}
                  </>
                )}
              </h2>

              <div className="mt-2.5 flex items-center justify-center gap-2.5 text-xs opacity-85">
                <span className="h-px w-6 bg-current opacity-35" />
                <span>{weddingDateDisplay}</span>
                <span className="h-px w-6 bg-current opacity-35" />
              </div>

              {/* VIP Exclusive Personalized Guest Name Plaque */}
              {guestName && guestName.trim().length > 0 && (
                <div
                  className={`mt-4 rounded-2xl border px-3.5 py-2 text-center ${
                    isDarkEnvelope
                      ? 'border-[#E2C275]/45 bg-white/8 text-[#FAF3E6]'
                      : 'border-[#C5A059]/45 bg-[#FFF9EC] text-[#1F1F1F]'
                  }`}
                >
                  <p className="text-[9px] font-bold uppercase tracking-[0.24em] text-[#C5A059]">
                    Trân Trọng Kính Mời Riêng
                  </p>
                  <p className="mt-0.5 font-serif text-base font-bold">{guestName.trim()}</p>
                </div>
              )}

              {/* VIP Exclusive Private Invitation PIN Lock */}
              {normalizedPasscode && (
                <div className="mt-4">
                  <div
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${
                      pinError
                        ? 'border-rose-400 bg-rose-500/15'
                        : isDarkEnvelope
                          ? 'border-[#E2C275]/45 bg-white/10'
                          : 'border-[#C5A059]/45 bg-white'
                    }`}
                  >
                    <Lock className="h-3.5 w-3.5 shrink-0 text-[#C5A059]" />
                    <input
                      type="password"
                      value={pinInput}
                      onChange={(e) => {
                        setPinInput(e.target.value);
                        if (pinError) setPinError(false);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleVipUnlockAttempt();
                        }
                      }}
                      placeholder="Nhập mã khóa thiệp riêng tư..."
                      className={`w-full bg-transparent text-xs outline-none ${
                        isDarkEnvelope
                          ? 'text-white placeholder:text-white/55'
                          : 'text-[#1F1F1F] placeholder:text-[#8E847A]'
                      }`}
                    />
                  </div>
                  {pinError && (
                    <p className="mt-1 text-[10px] font-semibold text-rose-400">
                      Mã khóa chưa đúng — vui lòng kiểm tra lại với gia chủ.
                    </p>
                  )}
                </div>
              )}

              <motion.button
                type="button"
                onClick={handleVipUnlockAttempt}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                className={`mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 px-5 py-3 text-xs font-bold tracking-wide shadow-xl transition sm:text-sm ${
                  isNoir
                    ? 'rounded-none border border-white/80 bg-white text-[#111111] hover:bg-[#EAE6DC]'
                    : isY2k
                      ? 'rounded-xl bg-gradient-to-r from-[#FF3D9A] via-[#C026D3] to-[#06B6D4] text-white'
                      : isSakura
                        ? 'rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] text-white'
                        : isChibi
                          ? 'rounded-full border-2 border-[#3B2F2F] bg-[#FF6B8B] text-white shadow-[3px_3px_0_#3B2F2F]'
                          : 'rounded-full bg-gradient-to-r from-[#C59B3F] via-[#F0D58A] to-[#C59B3F] text-[#241604] hover:brightness-105'
                }`}
              >
                {normalizedPasscode ? (
                  <Lock className="h-3.5 w-3.5" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                <span>
                  {normalizedPasscode
                    ? 'Mở Khóa Thiệp VIP & Phát Nhạc'
                    : isBirthday
                      ? 'Chạm Mở Thiệp Sinh Nhật & Phát Nhạc'
                      : 'Chạm Mở Thiệp Độc Bản & Phát Nhạc'}
                </span>
              </motion.button>

              <p className="mt-3 text-[11px] opacity-65">
                Âm nhạc hòa tấu sẽ vang lên ngay khi bạn mở dấu sáp
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
