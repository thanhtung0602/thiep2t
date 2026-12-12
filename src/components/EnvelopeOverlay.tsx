import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Cake, Crown, Disc3, Heart, Lock, Plane, Sparkles, Star } from 'lucide-react';
import { STICKER_IMG } from '../data/themeStickerPacks';
import { THEME_TOKENS } from './ThemeTokens';
import { ThemeId } from '../types/wedding';

interface EnvelopeOverlayProps {
  isOpen: boolean;
  onOpen: () => void;
  groomName: string;
  brideName: string;
  groomAvatarUrl?: string;
  brideAvatarUrl?: string;
  heroPhotoUrl?: string;
  weddingDateDisplay: string;
  weddingTimeDisplay?: string;
  targetIsoDate?: string;
  themeId: ThemeId;
  isVip?: boolean;
  isBirthday?: boolean;
  birthdayAge?: string;
  contained?: boolean;
  guestName?: string;
  vipPasscode?: string;
  heroFrame?: string;
  venueAddress?: string;
}

export const EnvelopeOverlay: React.FC<EnvelopeOverlayProps> = ({
  isOpen,
  onOpen,
  groomName,
  brideName,
  groomAvatarUrl,
  brideAvatarUrl,
  heroPhotoUrl,
  weddingDateDisplay,
  weddingTimeDisplay = '17:00',
  targetIsoDate,
  themeId,
  isVip = false,
  isBirthday = false,
  birthdayAge,
  contained = false,
  guestName,
  vipPasscode,
  heroFrame,
  venueAddress,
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

  const shortDate = (() => {
    if (targetIsoDate) {
      const d = new Date(targetIsoDate);
      if (!Number.isNaN(d.getTime())) {
        const dd = String(d.getDate()).padStart(2, '0');
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        return `${dd}.${mm}.${d.getFullYear()}`;
      }
    }
    return weddingDateDisplay;
  })();

  const coverPhoto =
    heroPhotoUrl ||
    groomAvatarUrl ||
    'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80';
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
  const isOcean = themeId === 'ocean-azure';
  const isGarden = themeId === 'garden-floral';
  const isLotus = themeId === 'lotus-pastel';
  const isEspresso = themeId === 'espresso-brown';
  const isPirateWanted = heroFrame === 'pirate-wanted';
  const isCharacterFrame = Boolean(heroFrame && heroFrame !== 'none');
  const oceanRouteLabel = (() => {
    const addr = (venueAddress || '').toLowerCase();
    if (addr.includes('hạ long')) return 'HAN ✈ HẠ LONG';
    if (addr.includes('đà nẵng')) return 'HAN ✈ ĐÀ NẴNG';
    if (addr.includes('nha trang')) return 'SGN ✈ NHA TRANG';
    if (addr.includes('vũng tàu')) return 'SGN ✈ VŨNG TÀU';
    return 'HAN ✈ PHÚ QUỐC';
  })();

  // DEDICATED PIRATE WANTED BOUNTY POSTER ENVELOPE (100% separate from Ocean Blue Boarding Pass!)
  if (isPirateWanted && !isBirthday) {
    return (
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="envelope-pirate-wanted"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.45 } }}
            className={`${
              contained ? 'absolute inset-0 z-40' : 'fixed inset-0 z-50'
            } flex items-center justify-center overflow-y-auto bg-gradient-to-b from-[#2A1405]/88 via-[#451A03]/84 to-[#1F0E03]/92 p-3 backdrop-blur-md sm:p-4`}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 18 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 1.04, opacity: 0, y: -16 }}
              transition={{ duration: 0.4 }}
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

                {/* Couple Photo framed with persistent Straw Hat & Pirate Medallion */}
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

                {isVip && guestName && guestName.trim().length > 0 && (
                  <div className="mt-3 rounded-xl border border-[#78350F]/45 bg-[#FFFBEB]/85 px-3 py-2">
                    <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#9A3412]">
                      Thư Mời Riêng Đồng Đội
                    </p>
                    <p className="mt-0.5 font-serif text-sm font-bold text-[#451A03]">
                      {guestName.trim()}
                    </p>
                  </div>
                )}

                {normalizedPasscode && (
                  <div className="mt-3">
                    <div
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${
                        pinError
                          ? 'border-rose-500 bg-rose-50'
                          : 'border-[#78350F]/55 bg-[#FFFDF7]'
                      }`}
                    >
                      <Lock className="h-3.5 w-3.5 shrink-0 text-[#9A3412]" />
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
                        placeholder="Nhập mã khóa kho báu..."
                        className="w-full bg-transparent text-xs text-[#451A03] outline-none placeholder:text-[#78350F]/60"
                      />
                    </div>
                    {pinError && (
                      <p className="mt-1 text-[10px] font-semibold text-rose-600">
                        Mã khóa chưa đúng — vui lòng kiểm tra lại.
                      </p>
                    )}
                  </div>
                )}

                <motion.button
                  type="button"
                  onClick={handleVipUnlockAttempt}
                  whileHover={{ y: -1 }}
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

  // OCEAN AZURE BOARDING PASS COVER (Matches the signature Boarding Pass preview for BOTH Free & VIP!)
  if (isOcean && !isBirthday && !isCharacterFrame) {
    return (
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="envelope-ocean-boarding"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.45 } }}
            className={`${
              contained ? 'absolute inset-0 z-40' : 'fixed inset-0 z-50'
            } flex items-center justify-center overflow-y-auto bg-gradient-to-b from-[#082F49]/85 via-[#0C4A6E]/80 to-[#082F49]/90 p-4 backdrop-blur-md`}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 18 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 1.04, opacity: 0, y: -16 }}
              transition={{ duration: 0.4 }}
              className="relative my-auto max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-[24px] border-2 border-[#7DD3FC]/70 bg-white text-left text-[#0C4A6E] shadow-[0_28px_80px_rgba(8,47,73,0.5)] sm:rounded-[26px]"
            >
              {/* Ocean Boarding Pass Header */}
              <div className="flex items-center justify-between bg-gradient-to-r from-[#0369A1] via-[#0284C7] to-[#0EA5E9] px-4 py-3.5 text-white sm:px-5 sm:py-4">
                <div className="min-w-0">
                  <p className="truncate text-[9px] font-bold uppercase tracking-[0.22em] text-cyan-100 sm:tracking-[0.26em]">
                    {isVip ? 'VIP FIRST CLASS • WEDDING BOARDING PASS' : 'WEDDING BOARDING PASS'}
                  </p>
                  <p className="mt-0.5 text-base font-extrabold tracking-wider sm:text-lg">
                    {oceanRouteLabel}
                  </p>
                </div>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm sm:h-10 sm:w-10">
                  <Plane className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
              </div>

              {/* Ticket Body */}
              <div className="grid grid-cols-12 items-center gap-3 px-4 py-4 sm:gap-4 sm:px-5 sm:py-5">
                <div className="col-span-7 flex min-w-0 flex-col justify-center">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#0284C7] sm:tracking-[0.2em]">
                    Hành khách danh dự
                  </p>
                  <h2 className="mt-1 font-serif text-xl font-bold leading-tight text-[#082F49] sm:mt-1.5 sm:text-3xl">
                    {groomName} &amp; {brideName}
                  </h2>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-wider text-[#64748B]">
                        Ngày bay
                      </p>
                      <p className="mt-0.5 font-bold text-[#0C4A6E]">{shortDate}</p>
                    </div>
                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-wider text-[#64748B]">
                        Cổng tiệc
                      </p>
                      <p className="mt-0.5 font-bold text-[#0C4A6E]">{weddingTimeDisplay}</p>
                    </div>
                  </div>
                </div>

                <div className="col-span-5 overflow-hidden rounded-2xl border-2 border-[#E0F2FE] bg-[#F0F9FF] shadow-md">
                  <div className="aspect-square w-full overflow-hidden">
                    <img
                      src={coverPhoto}
                      alt={`${groomName} & ${brideName}`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* VIP Guest Name Plaque or PIN if enabled */}
              {isVip && guestName && guestName.trim().length > 0 && (
                <div className="mx-5 mb-3 rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] px-3.5 py-2 text-center">
                  <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#0284C7]">
                    Trân Trọng Kính Mời Riêng
                  </p>
                  <p className="mt-0.5 font-serif text-sm font-bold text-[#082F49]">
                    {guestName.trim()}
                  </p>
                </div>
              )}

              {normalizedPasscode && (
                <div className="mx-5 mb-3">
                  <div
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${
                      pinError ? 'border-rose-400 bg-rose-50' : 'border-[#7DD3FC] bg-[#F0F9FF]'
                    }`}
                  >
                    <Lock className="h-3.5 w-3.5 shrink-0 text-[#0284C7]" />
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
                      className="w-full bg-transparent text-xs text-[#082F49] outline-none placeholder:text-[#64748B]"
                    />
                  </div>
                  {pinError && (
                    <p className="mt-1 text-[10px] font-semibold text-rose-500">
                      Mã khóa chưa đúng — vui lòng kiểm tra lại.
                    </p>
                  )}
                </div>
              )}

              {/* Dashed Ticket Tear-Line + Check-in Button */}
              <div className="relative border-t-2 border-dashed border-[#BAE6FD] bg-[#F0F9FF] px-5 py-4 text-center">
                <span className="pointer-events-none absolute -left-3 -top-3 h-6 w-6 rounded-full bg-[#0C4A6E]/80" />
                <span className="pointer-events-none absolute -right-3 -top-3 h-6 w-6 rounded-full bg-[#0C4A6E]/80" />

                <motion.button
                  type="button"
                  onClick={handleVipUnlockAttempt}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] py-3 text-xs font-bold text-white shadow-lg transition hover:brightness-105 sm:text-sm"
                >
                  <Plane className="h-4 w-4" />
                  <span>Check-in &amp; Mở Thiệp Biển</span>
                </motion.button>

                {!isVip && (
                  <p className="mt-2 text-[10px] text-[#64748B]">Thiệp 2T • Bản Miễn Phí</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // THEME-BESPOKE FREE ENVELOPE COVERS (Matches the Landing Page 11-Style Showcase!)
  if (!isVip) {
    return (
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="envelope-free-themed"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.4 } }}
            className={`${
              contained ? 'absolute inset-0 z-40' : 'fixed inset-0 z-50'
            } flex items-center justify-center overflow-y-auto bg-[#1F1B18]/78 p-4 backdrop-blur-md`}
          >
            {/* A. CHIBI CUTE SCRAPBOOK COVER */}
            {isChibi && !isBirthday ? (
              <motion.div
                initial={{ scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.03, opacity: 0 }}
                className="relative my-auto w-full max-w-sm overflow-hidden rounded-[28px] border-2 border-[#3B2F2F] bg-[#FFFBF0] p-6 text-center text-[#3B2F2F] shadow-[7px_7px_0_#3B2F2F]"
              >
                <div className="pointer-events-none absolute -left-3 top-3 h-4 w-16 -rotate-12 bg-[#FDE68A]/85" />
                <div className="pointer-events-none absolute -right-3 top-3 h-4 w-16 rotate-12 bg-[#FBCFE8]/85" />

                <span className="inline-block rounded-full border-2 border-[#3B2F2F] bg-[#FEF08A] px-3.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                  ★ We&apos;re Getting Married! ★
                </span>

                <div className="mt-4 flex items-center justify-center gap-2">
                  <img
                    src={groomAvatarUrl || coverPhoto}
                    alt={groomName}
                    className="h-16 w-16 -rotate-6 rounded-2xl border-2 border-[#3B2F2F] bg-white object-cover shadow-[3px_3px_0_#3B2F2F]"
                  />
                  <img
                    src={STICKER_IMG.weddingChibi}
                    alt="Sticker Chibi 3D"
                    className="z-10 -mx-2 h-20 w-20 object-contain drop-shadow-md"
                  />
                  <img
                    src={brideAvatarUrl || coverPhoto}
                    alt={brideName}
                    className="h-16 w-16 rotate-6 rounded-2xl border-2 border-[#3B2F2F] bg-white object-cover shadow-[3px_3px_0_#3B2F2F]"
                  />
                </div>

                <h2 className="mt-3 font-sans text-2xl font-extrabold tracking-tight text-[#3B2F2F]">
                  {groomName} &amp; {brideName}
                </h2>
                <p className="mt-1 inline-block rounded-full bg-[#FFE4E6] px-3 py-0.5 text-[11px] font-bold text-[#BE123C]">
                  {shortDate} • Hẹn gặp bạn nhé!
                </p>

                <button
                  type="button"
                  onClick={onOpen}
                  className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-[#3B2F2F] bg-[#FF6B8B] py-3 text-xs font-extrabold text-white shadow-[3px_3px_0_#3B2F2F] transition hover:translate-y-0.5 hover:shadow-none"
                >
                  <Heart className="h-3.5 w-3.5 fill-current" />
                  <span>Bóc Sticker Mở Thiệp</span>
                </button>
                <p className="mt-2.5 text-[10px] text-[#7A6855]">Thiệp 2T • Bản Miễn Phí</p>
              </motion.div>
            ) : isGarden && !isBirthday ? (
              /* B. GARDEN FLORAL OLIVE POSTCARD COVER */
              <motion.div
                initial={{ scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.03, opacity: 0 }}
                className="relative my-auto w-full max-w-sm overflow-hidden rounded-[26px] border border-[#C8D4BE] bg-gradient-to-b from-[#F5F8F2] to-[#E8F0E3] p-6 text-center text-[#2F3E2E] shadow-2xl"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#5F6F52]">
                  GARDEN WEDDING INVITATION
                </p>
                <div className="mx-auto mt-4 flex max-w-[230px] items-center justify-center -space-x-4">
                  <div className="w-28 -rotate-6 rounded-sm border-2 border-white bg-white p-1 pb-3 shadow-md">
                    <div className="aspect-[3/3.6] overflow-hidden">
                      <img src={coverPhoto} alt="Couple" className="h-full w-full object-cover" />
                    </div>
                  </div>
                  <div className="w-24 translate-y-2 rotate-6 rounded-sm border-2 border-white bg-white p-1 pb-3 shadow-md">
                    <div className="aspect-[3/3.6] overflow-hidden">
                      <img
                        src={brideAvatarUrl || coverPhoto}
                        alt={brideName}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                </div>
                <h2 className="mt-5 font-serif italic text-2xl font-semibold text-[#2F3E2E] sm:text-3xl">
                  {groomName} &amp; {brideName}
                </h2>
                <p className="mt-1 text-xs text-[#5F6F52]">{weddingDateDisplay}</p>
                <button
                  type="button"
                  onClick={onOpen}
                  className="mt-5 w-full cursor-pointer rounded-full bg-[#5F6F52] py-3 text-xs font-semibold text-white shadow-md transition hover:bg-[#4A583F]"
                >
                  Mở Thư Mời Vườn Hoa
                </button>
                <p className="mt-2.5 text-[10px] text-[#7A8A6E]">Thiệp 2T • Bản Miễn Phí</p>
              </motion.div>
            ) : isLotus && !isBirthday ? (
              /* C. LOTUS PASTEL EASTERN MOON GATE COVER */
              <motion.div
                initial={{ scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.03, opacity: 0 }}
                className="relative my-auto w-full max-w-sm overflow-hidden rounded-[26px] border border-[#F2CFD7] bg-gradient-to-b from-[#FFF8FA] to-[#FCEEF2] p-6 text-center text-[#5A2936] shadow-2xl"
              >
                <div className="pointer-events-none absolute right-3 top-4 rounded-full border border-[#D87A90]/40 bg-white/85 px-1.5 py-2 text-[8px] font-bold tracking-widest text-[#B84A66] [writing-mode:vertical-rl]">
                  HỶ SỰ • 2027
                </div>
                <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#C8647D]">
                  LỄ THÀNH HÔN
                </p>
                <div className="mx-auto mt-4 h-28 w-28 overflow-hidden rounded-full border-2 border-[#E4A5B5] bg-white p-1 shadow-md">
                  <img
                    src={coverPhoto}
                    alt={`${groomName} & ${brideName}`}
                    className="h-full w-full rounded-full object-cover"
                  />
                </div>
                <h2 className="mt-4 font-serif text-2xl font-semibold text-[#5A2936] sm:text-3xl">
                  {groomName} &amp; {brideName}
                </h2>
                <p className="mt-1 text-xs text-[#9C5266]">{weddingDateDisplay}</p>
                <button
                  type="button"
                  onClick={onOpen}
                  className="mt-5 w-full cursor-pointer rounded-full bg-[#C8647D] py-3 text-xs font-semibold text-white shadow-md transition hover:bg-[#B24E67]"
                >
                  Mở Thiệp Sen Hồng
                </button>
                <p className="mt-2.5 text-[10px] text-[#A87584]">Thiệp 2T • Bản Miễn Phí</p>
              </motion.div>
            ) : isEspresso && !isBirthday ? (
              /* D. ESPRESSO BROWN VINTAGE KRAFT COVER */
              <motion.div
                initial={{ scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.03, opacity: 0 }}
                className="relative my-auto w-full max-w-sm overflow-hidden rounded-2xl border-2 border-[#C5A059]/60 bg-gradient-to-b from-[#4E3829] to-[#36251A] p-6 text-center text-[#FAF3E6] shadow-2xl"
              >
                <div className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#E8CFA0]/30" />
                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#E8CFA0]">
                  VINTAGE KRAFT EDITION
                </p>
                <div className="mx-auto mt-4 h-28 w-24 overflow-hidden rounded-t-full border-2 border-[#E8CFA0]/75 bg-[#2A1C13] p-1 shadow-lg">
                  <img
                    src={coverPhoto}
                    alt={`${groomName} & ${brideName}`}
                    className="h-full w-full rounded-t-full object-cover"
                  />
                </div>
                <h2 className="mt-4 font-serif italic text-2xl font-semibold text-[#FFF7E8] sm:text-3xl">
                  {groomName} &amp; {brideName}
                </h2>
                <p className="mt-1 text-xs text-[#E8CFA0]/85">{weddingDateDisplay}</p>
                <button
                  type="button"
                  onClick={onOpen}
                  className="mt-5 w-full cursor-pointer rounded-full bg-[#C5A059] py-3 text-xs font-bold text-[#241604] shadow-md transition hover:bg-[#D5B26E]"
                >
                  Mở Phong Bì Cổ Điển
                </button>
                <p className="mt-2.5 text-[10px] text-[#FAF3E6]/60">Thiệp 2T • Bản Miễn Phí</p>
              </motion.div>
            ) : isSakura && !isBirthday ? (
              /* E. ANIME SAKURA COVER */
              <motion.div
                initial={{ scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.03, opacity: 0 }}
                className="relative my-auto w-full max-w-sm overflow-hidden rounded-3xl border-2 border-[#F472B6]/60 bg-gradient-to-b from-[#FFF0F6] via-[#FFF9FC] to-[#FFE2EE] p-5 text-center text-[#5B1D3B] shadow-2xl"
              >
                <div className="flex items-center justify-between text-[10px] font-bold">
                  <span className="rounded-full bg-[#F472B6] px-2.5 py-0.5 text-white">
                    ✿ Sakura Chapter
                  </span>
                  <span className="text-[#DB2777]">桜 • 2027</span>
                </div>
                <div className="relative mt-4 overflow-hidden rounded-2xl border-2 border-white shadow-md">
                  <img
                    src={coverPhoto}
                    alt={`${groomName} & ${brideName}`}
                    className="h-36 w-full object-cover"
                  />
                </div>
                <h2 className="mt-4 font-serif text-2xl font-bold text-[#831843]">
                  {groomName} ♡ {brideName}
                </h2>
                <p className="mt-1 text-xs text-[#BE185D]">{weddingDateDisplay}</p>
                <button
                  type="button"
                  onClick={onOpen}
                  className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] py-3 text-xs font-bold text-white shadow-md"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Mở Thiệp Anime Đào</span>
                </button>
                <p className="mt-2.5 text-[10px] text-[#9D5B79]">Thiệp 2T • Bản Miễn Phí</p>
              </motion.div>
            ) : (
              /* F. MODERN IVORY ARCH / BIRTHDAY FREE COVER */
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.02, opacity: 0 }}
                className="relative my-auto w-full max-w-sm overflow-hidden rounded-[26px] border border-[#E6D5BA] bg-[#FFFDF9] p-6 text-center text-[#2C2420] shadow-2xl"
              >
                <div className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-[#C5A059]/30" />
                <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#A6823D]">
                  {isBirthday ? 'Happy Birthday • Trân Trọng Kính Mời' : 'Save The Date'}
                </p>

                <div className="mx-auto mt-4 h-28 w-24 overflow-hidden rounded-t-full border-2 border-[#C5A059]/65 bg-white p-1 shadow-sm">
                  <img
                    src={coverPhoto}
                    alt={groomName}
                    className="h-full w-full rounded-t-full object-cover"
                  />
                </div>

                <h2 className="mt-4 font-serif text-2xl font-semibold text-[#2C2420] sm:text-3xl">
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
                      {groomName} <span className="italic text-[#C5A059]">&amp;</span> {brideName}
                    </>
                  )}
                </h2>

                <p className="mt-1.5 text-xs text-[#756A61]">{weddingDateDisplay}</p>

                <button
                  type="button"
                  onClick={onOpen}
                  className="btn-bridal-gold mt-5 w-full cursor-pointer rounded-full py-3 text-xs font-semibold transition"
                >
                  {isBirthday ? 'Mở Thiệp Sinh Nhật' : 'Chạm Mở Thiệp Cưới'}
                </button>

                <p className="mt-2.5 text-[10px] text-[#9A9188]">Thiệp 2T • Bản Miễn Phí</p>
              </motion.div>
            )}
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
                    ? 'Mở Khóa Thiệp VIP'
                    : isBirthday
                      ? 'Chạm Mở Thiệp Sinh Nhật'
                      : 'Chạm Mở Thiệp Độc Bản'}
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
