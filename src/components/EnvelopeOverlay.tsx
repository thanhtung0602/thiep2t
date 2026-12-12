import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Crown, Heart, Sparkles } from 'lucide-react';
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
  contained?: boolean;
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
  contained = false,
}) => {
  const tokens = THEME_TOKENS[themeId];
  const isDarkEnvelope =
    themeId === 'royal-crimson' ||
    themeId === 'midnight-velvet' ||
    themeId === 'espresso-brown' ||
    themeId === 'monochrome-noir' ||
    themeId === 'genz-y2k-pop';

  const initials = `${groomName.trim().charAt(0) || 'N'} & ${brideName.trim().charAt(0) || 'A'}`;

  // FREE ENVELOPE: Simple, clean flat 2D invitation cover without wax seal, avatars, or gold animations
  if (!isVip) {
    return (
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="envelope-free"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.45 } }}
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
                Thiệp Cưới Cơ Bản
              </span>

              <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#6B645C]">
                Trân Trọng Kính Mời
              </p>

              <h2 className="mt-2 font-serif text-2xl font-semibold text-[#1F1F1F] sm:text-3xl">
                {groomName} &amp; {brideName}
              </h2>

              <p className="mt-2 text-xs text-[#6B645C]">{weddingDateDisplay}</p>

              <div className="my-5 h-px bg-[#E6DDD3]" />

              <button
                type="button"
                onClick={onOpen}
                className="w-full cursor-pointer rounded-xl bg-[#1F1F1F] py-3 text-xs font-semibold text-white transition hover:bg-[#333333]"
              >
                Mở Thiệp Cưới
              </button>

              <p className="mt-3 text-[10px] text-[#9A9188]">
                Phiên bản Miễn phí • Thiệp 2T
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // VIP ENVELOPE: Luxury 3D flap, gold wax seal, overlapping couple portraits, ambient glow
  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key="envelope-vip"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.75, ease: 'easeInOut' } }}
          className={`${
            contained ? 'absolute inset-0 z-40' : 'fixed inset-0 z-50'
          } flex items-center justify-center overflow-y-auto p-3 sm:p-4 ${
            themeId === 'royal-crimson'
              ? 'bg-[#2A080B]/95'
              : themeId === 'midnight-velvet'
                ? 'bg-[#080B12]/95'
                : themeId === 'genz-y2k-pop'
                  ? 'bg-[#120826]/95'
                  : 'bg-[#141210]/90'
          } backdrop-blur-md`}
        >
          {/* Decorative Ambient Gold Glow */}
          <div className="pointer-events-none absolute inset-0 opacity-35">
            <div className="absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C5A059] blur-[120px]" />
          </div>

          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 1.08, opacity: 0, y: -24 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className={`relative my-auto w-full max-w-md overflow-hidden rounded-3xl border-2 border-[#C5A059]/60 ${tokens.envelopeBg} shadow-[0_25px_70px_rgba(0,0,0,0.5)]`}
          >
            {/* VIP Edition Tag */}
            <div className="absolute right-3 top-3 z-20 inline-flex items-center gap-1 rounded-full bg-[#C5A059] px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#141414] shadow">
              <Crown className="h-2.5 w-2.5" /> VIP Edition
            </div>

            {/* Top Envelope Flap */}
            <motion.div
              exit={{ rotateX: -120, opacity: 0 }}
              transition={{ duration: 0.55 }}
              style={{ transformOrigin: 'top center' }}
              className={`relative border-b border-[#C5A059]/35 ${tokens.envelopeFlapBg} ${
                contained ? 'px-4 pb-8 pt-7' : 'px-6 pb-10 pt-9'
              } text-center`}
            >
              <div className="mx-auto mb-2.5 flex items-center justify-center gap-2">
                <span className="h-px w-8 bg-[#C5A059]/70" />
                <Sparkles className="h-3.5 w-3.5 text-[#C5A059]" />
                <span className="h-px w-8 bg-[#C5A059]/70" />
              </div>

              <p
                className={`text-[11px] font-semibold uppercase tracking-[0.26em] ${
                  isDarkEnvelope ? 'text-[#E8CFA0]' : tokens.accentText
                }`}
              >
                Trân Trọng Kính Mời
              </p>

              <p
                className={`mt-1 text-xs ${
                  isDarkEnvelope ? 'text-[#FAF3E6]/75' : tokens.mutedColor
                }`}
              >
                Tham dự Lễ Thành Hôn của
              </p>
            </motion.div>

            {/* Wax Seal Button */}
            <div className="relative -mt-7 flex justify-center">
              <motion.button
                type="button"
                onClick={onOpen}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                className="group relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br from-[#E5C158] to-[#9E7728] text-[#1F1406] shadow-[0_8px_28px_rgba(197,160,89,0.5)] ring-4 ring-[#C5A059]/35 sm:h-16 sm:w-16"
                aria-label="Mở thiệp cưới VIP"
              >
                <span className="absolute inset-1 rounded-full border border-dashed border-white/50" />
                <Heart className="h-5 w-5 fill-current transition-transform duration-300 group-hover:scale-110" />
              </motion.button>
            </div>

            {/* Envelope Body with Couple Avatars */}
            <div className={`${contained ? 'px-4 pb-6 pt-4' : 'px-6 pb-8 pt-5'} text-center`}>
              {(groomAvatarUrl || brideAvatarUrl) && (
                <div className="mb-3 flex items-center justify-center -space-x-3">
                  {groomAvatarUrl && (
                    <div className="h-12 w-12 overflow-hidden rounded-full border-2 border-[#C5A059] bg-white shadow-md sm:h-14 sm:w-14">
                      <img
                        src={groomAvatarUrl}
                        alt={groomName}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  {brideAvatarUrl && (
                    <div className="h-12 w-12 overflow-hidden rounded-full border-2 border-[#C5A059] bg-white shadow-md sm:h-14 sm:w-14">
                      <img
                        src={brideAvatarUrl}
                        alt={brideName}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                </div>
              )}

              <p
                className={`text-xs font-medium uppercase tracking-[0.22em] ${
                  isDarkEnvelope ? 'text-[#E8CFA0]/85' : tokens.accentText
                }`}
              >
                {initials}
              </p>

              <h2
                className={`mt-2 font-serif font-semibold tracking-tight ${
                  contained ? 'text-2xl' : 'text-2xl sm:text-3xl'
                } ${tokens.envelopeText}`}
              >
                {groomName}
                <span className="mx-2 font-normal italic text-[#C5A059]">&amp;</span>
                {brideName}
              </h2>

              <p
                className={`mt-2.5 text-xs sm:text-sm ${
                  isDarkEnvelope ? 'text-[#FAF3E6]/80' : tokens.mutedColor
                }`}
              >
                {weddingDateDisplay}
              </p>

              <motion.button
                type="button"
                onClick={onOpen}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C5A059] via-[#E2C275] to-[#C5A059] px-5 py-3 text-xs font-semibold tracking-wide text-[#141414] shadow-lg transition sm:text-sm"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Mở Thiệp Độc Bản (Phát Nhạc)</span>
              </motion.button>

              <p
                className={`mt-3 text-[11px] ${
                  isDarkEnvelope ? 'text-[#FAF3E6]/60' : tokens.mutedColor
                }`}
              >
                Âm nhạc hòa tấu sẽ tự động vang lên khi bạn mở thiệp
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
