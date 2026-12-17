import React from 'react';
import { motion } from 'framer-motion';
import { Disc3, Heart, MapPin, Plane, Sparkles, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  ANIME_SAKURA_HERO,
  CHIBI_BRIDE_AVATAR,
  CHIBI_COUPLE_HERO,
  CHIBI_GROOM_AVATAR,
  Y2K_GENZ_HERO,
} from '../data/chibiArtwork';
import { DEFAULT_WEDDING_CARD } from '../data/sampleData';
import { STICKER_IMG } from '../data/themeStickerPacks';
import { TemplateItem, ThemeId } from '../types/wedding';
import { THEME_TOKENS } from './ThemeTokens';

interface InteractiveThemeShowcaseCardProps {
  themeId: ThemeId;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  fullPreviewSlug: string;
  template?: TemplateItem;
}

const SECONDARY_WEDDING_PHOTO =
  'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=480&q=75';
const COASTAL_WEDDING_PHOTO =
  'https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=520&q=75';

function toShowcaseThumb(url: string): string {
  if (!url || !url.includes('images.unsplash.com')) return url;
  return url.replace(/([?&])w=\d+/g, '$1w=520').replace(/([?&])q=\d+/g, '$1q=75');
}

export const InteractiveThemeShowcaseCard: React.FC<InteractiveThemeShowcaseCardProps> = React.memo(({
  themeId,
  isOpen,
  onOpenChange,
  fullPreviewSlug,
  template,
}) => {
  const tokens = THEME_TOKENS[themeId];
  const preset = template?.preset;
  const groom = preset?.groom?.shortName || DEFAULT_WEDDING_CARD.groom.shortName;
  const bride = preset?.bride?.shortName || DEFAULT_WEDDING_CARD.bride.shortName;
  const dateDisplay = preset?.weddingDateDisplay || DEFAULT_WEDDING_CARD.weddingDateDisplay;
  const timeDisplay = preset?.weddingTimeDisplay || DEFAULT_WEDDING_CARD.weddingTimeDisplay;
  const venueName =
    preset?.events?.[preset.events.length - 1]?.venueName || 'Metropole Hà Nội';
  const heroPhoto = toShowcaseThumb(
    preset?.heroPhotoUrl || template?.previewImage || DEFAULT_WEDDING_CARD.heroPhotoUrl
  );
  const monogram = `${groom.trim().charAt(0) || 'N'} • ${bride.trim().charAt(0) || 'A'}`;
  const shortDate = (() => {
    const iso = preset?.targetIsoDate;
    if (iso) {
      const d = new Date(iso);
      if (!Number.isNaN(d.getTime())) {
        const dd = String(d.getDate()).padStart(2, '0');
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        return `${dd}.${mm}.${d.getFullYear()}`;
      }
    }
    return '14.02.2027';
  })();

  const getOpenedBannerPhoto = () => {
    if (preset?.heroPhotoUrl) return toShowcaseThumb(preset.heroPhotoUrl);
    if (themeId === 'anime-sakura') return ANIME_SAKURA_HERO;
    if (themeId === 'chibi-pastel') return CHIBI_COUPLE_HERO;
    if (themeId === 'genz-y2k-pop') return Y2K_GENZ_HERO;
    if (themeId === 'ocean-azure') return COASTAL_WEDDING_PHOTO;
    return heroPhoto;
  };

  // OPENED STATE — Each style family keeps its own layout geometry & visual language
  if (isOpen) {
    const isNewspaper = themeId === 'monochrome-noir';
    const isScrapbook = themeId === 'chibi-pastel';
    const isY2k = themeId === 'genz-y2k-pop';
    const isTicket = themeId === 'ocean-azure';
    const isArchStyle =
      themeId === 'royal-crimson' || themeId === 'modern-ivory' || themeId === 'lotus-pastel';

    return (
      <motion.div
        key={`open-${themeId}`}
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.28 }}
        className={`min-h-[300px] overflow-hidden border shadow-xl ${
          isNewspaper
            ? 'rounded-none border-2 border-[#111111] bg-[#F7F5F0] text-[#111111]'
            : isScrapbook
              ? 'rounded-[26px] border-2 border-[#3B2F2F] bg-[#FFFBF0] text-[#3B2F2F] shadow-[5px_5px_0_#3B2F2F]'
              : isY2k
                ? 'rounded-2xl border-2 border-[#FF3D9A]/80 bg-[#140A29] text-[#FDF4FF] shadow-[0_0_28px_rgba(255,61,154,0.28)]'
                : `rounded-2xl border-[#141414]/15 ${tokens.pageBg} ${tokens.bodyColor}`
        } p-4`}
      >
        {/* Opened Top Masthead / Hero varies per theme */}
        {isNewspaper ? (
          <div>
            <div className="border-y-2 border-[#111111] py-1 text-center font-serif text-[10px] font-bold uppercase tracking-[0.26em]">
              THE WEDDING TIMES • EDITION 2027
            </div>
            <div className="mt-2.5 grid grid-cols-12 gap-2.5">
              <div className="col-span-5 overflow-hidden border border-[#111111]">
                <img
                  src={heroPhoto}
                  alt="Couple"
                  className="h-28 w-full object-cover grayscale contrast-125"
                />
              </div>
              <div className="col-span-7 flex flex-col justify-between">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-widest text-[#525252]">
                    Breaking News
                  </p>
                  <p className="mt-0.5 font-serif text-lg font-bold leading-tight">
                    {groom} &amp; {bride}
                  </p>
                  <p className="mt-1 text-[10px] text-[#404040]">
                    {timeDisplay} • {venueName} • {shortDate}
                  </p>
                </div>
                <p className="border-t border-[#111111]/25 pt-1 text-[9px] italic text-[#525252]">
                  “Trăm năm tình viên mãn, bạc đầu nghĩa phu thê.”
                </p>
              </div>
            </div>
          </div>
        ) : isTicket ? (
          <div>
            <div className="flex items-center justify-between rounded-t-xl bg-[#0F7694] px-3 py-2 text-white">
              <span className="text-[9px] font-bold uppercase tracking-[0.2em]">
                BOARDING PASS • VIP
              </span>
              <Plane className="h-3.5 w-3.5" />
            </div>
            <div className="relative h-24 overflow-hidden border-x border-[#0F7694]/25">
              <img
                src={getOpenedBannerPhoto()}
                alt="Coastal wedding"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#083B4A]/85 via-transparent to-transparent" />
              <div className="absolute bottom-2 left-3 right-3 flex items-end justify-between text-white">
                <span className="font-serif text-base font-semibold">
                  {groom} &amp; {bride}
                </span>
                <span className="text-[10px] font-semibold">HAN ✈ PQC</span>
              </div>
            </div>
            <div className="rounded-b-xl border border-t-0 border-dashed border-[#0F7694]/40 bg-white px-3 py-2 text-[10px] text-[#114B5F]">
              <div className="flex justify-between font-semibold">
                <span>CỔNG: BIỂN HOÀNG HÔN</span>
                <span>17:00 • 14/02</span>
              </div>
            </div>
          </div>
        ) : (
          <div
            className={`relative h-32 overflow-hidden ${
              isArchStyle
                ? 'rounded-t-[80px] rounded-b-xl border border-[#C5A059]/40'
                : isScrapbook
                  ? 'rounded-2xl border-2 border-[#3B2F2F]'
                  : 'rounded-xl'
            }`}
          >
            <img
              src={getOpenedBannerPhoto()}
              alt="Hero"
              className="h-full w-full object-cover"
            />
            <div className={`absolute inset-0 bg-gradient-to-t ${tokens.heroOverlay}`} />
            <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between text-white">
              <div>
                <p className="text-[8px] uppercase tracking-[0.2em] text-[#F5DFA9]">
                  {isY2k ? 'LOVE.EXE // LIVE' : 'Lễ Thành Hôn'}
                </p>
                <p className="font-serif text-lg font-semibold">
                  {groom} &amp; {bride}
                </p>
              </div>
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] backdrop-blur-sm">
                {shortDate}
              </span>
            </div>
          </div>
        )}

        {/* Schedule Mini Card */}
        <div
          className={`mt-3 p-3 ${
            isNewspaper
              ? 'border border-[#111111] bg-white'
              : isScrapbook
                ? 'rounded-2xl border-2 border-[#3B2F2F] bg-[#FFF4D2]'
                : isY2k
                  ? 'rounded-xl border border-[#22D3EE]/40 bg-[#221445]'
                  : `rounded-xl border ${tokens.cardBorder} ${tokens.cardBg}`
          }`}
        >
          <div className="flex items-center justify-between text-[11px]">
            <span className={`inline-flex min-w-0 items-center gap-1 font-semibold ${tokens.headingColor}`}>
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{venueName}</span>
            </span>
            <span className={`shrink-0 font-semibold ${tokens.accentText}`}>{timeDisplay}</span>
          </div>
          <p className={`mt-1 text-[10px] ${tokens.mutedColor}`}>
            Kèm bản đồ Google Maps, xác nhận RSVP, Sổ lưu bút &amp; VietQR mừng cưới
          </p>
        </div>

        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className={`flex-1 cursor-pointer py-1.5 text-[11px] font-medium transition ${
              isNewspaper
                ? 'rounded-none border border-[#111111] bg-white text-[#111111] hover:bg-[#EAE6DC]'
                : isY2k
                  ? 'rounded-full border border-[#FF3D9A]/50 bg-[#24164A] text-[#F5D0FE]'
                  : 'rounded-full border border-[#E2D9CE] bg-white text-[#6B645C] hover:text-[#141414]'
            }`}
          >
            Đóng lại
          </button>
          <Link
            to={`/cuoi/${fullPreviewSlug}?mau=1`}
            className={`inline-flex flex-1 items-center justify-center py-1.5 text-[11px] font-semibold transition ${
              isNewspaper
                ? 'rounded-none bg-[#111111] text-white hover:bg-[#333333]'
                : isScrapbook
                  ? 'rounded-full border-2 border-[#3B2F2F] bg-[#FF6B8B] text-white'
                  : `rounded-full ${tokens.accentBg} ${tokens.accentBgHover} ${tokens.buttonTextOnAccent}`
            }`}
          >
            Mở bản full
          </Link>
        </div>
      </motion.div>
    );
  }

  // CLOSED COVER STATE — 11 GENUINELY DISTINCT ARCHITECTURAL LAYOUTS
  return (
    <motion.div
      key={`cover-${themeId}`}
      initial={{ opacity: 0, y: 8, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.28 }}
    >
      {/* 1. KEM NGÀ — Editorial Minimalist Arch & Monogram */}
      {themeId === 'modern-ivory' && (
        <div className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-2xl border border-[#DFD2C0] bg-[#FAF6F0] p-4 text-center text-[#1F1F1F] shadow-xl">
          <div className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#C5A059]/35" />
          <div className="relative z-10 flex items-center justify-between px-2 pt-1 text-[9px] font-semibold uppercase tracking-[0.24em] text-[#9C7B3C]">
            <span>{monogram}</span>
            <span>{shortDate}</span>
          </div>

          <div className="relative z-10 mx-auto my-2 flex flex-col items-center">
            <div className="h-24 w-20 overflow-hidden rounded-t-full border-2 border-[#C5A059]/70 bg-white p-0.5 shadow-sm">
              <img src={heroPhoto} alt="Couple" className="h-full w-full rounded-t-full object-cover" />
            </div>
            <p className="mt-2.5 text-[9px] font-semibold uppercase tracking-[0.28em] text-[#A6823D]">
              Save The Date
            </p>
            <h3 className="mt-1 font-serif text-2xl font-semibold tracking-tight text-[#1F1F1F]">
              {groom} &amp; {bride}
            </h3>
            <div className="mt-1.5 flex items-center gap-2 text-[10px] text-[#7D7368]">
              <span className="h-px w-6 bg-[#C5A059]/60" />
              <span>{dateDisplay}</span>
              <span className="h-px w-6 bg-[#C5A059]/60" />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenChange(true)}
            className="relative z-10 mx-auto inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#C5A059] px-6 py-2 text-xs font-semibold text-white shadow-md transition hover:bg-[#A6823D]"
          >
            <Heart className="h-3.5 w-3.5 fill-current" />
            <span>Chạm Mở Phong Bì</span>
          </button>
        </div>
      )}

      {/* 2. ĐỎ NHUNG — Song Hỷ Hoàng Gia & Khung Góc Vàng Son */}
      {themeId === 'royal-crimson' && (
        <div className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#D4AF37]/70 bg-gradient-to-b from-[#7B141C] via-[#660E15] to-[#4A080D] p-5 text-center text-[#FAF0DC] shadow-xl">
          {/* Ornate Gold Corner Brackets */}
          <div className="pointer-events-none absolute left-3 top-3 h-5 w-5 border-l-2 border-t-2 border-[#E2C275]" />
          <div className="pointer-events-none absolute right-3 top-3 h-5 w-5 border-r-2 border-t-2 border-[#E2C275]" />
          <div className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 border-b-2 border-l-2 border-[#E2C275]" />
          <div className="pointer-events-none absolute bottom-3 right-3 h-5 w-5 border-b-2 border-r-2 border-[#E2C275]" />

          <div className="relative z-10">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#E2C275]/80 bg-[#8F1922] text-xl font-bold text-[#F3D78B] shadow-inner">
              囍
            </div>
            <p className="mt-2.5 text-[9px] font-semibold uppercase tracking-[0.32em] text-[#E8CFA0]">
              Lễ Thành Hôn • Thiệp Hỷ
            </p>
          </div>

          <div className="relative z-10 my-2 border-y border-[#E2C275]/35 py-3">
            <p className="font-serif text-[26px] font-semibold leading-tight text-[#FFF6E5]">
              {groom}
            </p>
            <p className="my-0.5 font-serif text-sm italic text-[#E2C275]">&amp; kết duyên cùng &amp;</p>
            <p className="font-serif text-[26px] font-semibold leading-tight text-[#FFF6E5]">
              {bride}
            </p>
            <p className="mt-1.5 text-[10px] tracking-wider text-[#E8CFA0]/90">{dateDisplay}</p>
          </div>

          <button
            type="button"
            onClick={() => onOpenChange(true)}
            className="relative z-10 mx-auto inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#F3D78B] bg-gradient-to-r from-[#C5A059] to-[#E2C275] px-6 py-2 text-xs font-bold text-[#3D0A0E] shadow-lg transition hover:brightness-105"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Mở Thiệp Song Hỷ</span>
          </button>
        </div>
      )}

      {/* 3. SÂN VƯỜN — Phong Bì Olive & 2 Ảnh Polaroid Đan Chéo */}
      {themeId === 'garden-floral' && (
        <div className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-2xl border border-[#D8DFCF] bg-[#F6F5EE] p-4 text-center text-[#35442D] shadow-xl">
          <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#687D58]">
            Botanical Garden Wedding
          </p>

          {/* Tilted Polaroids tucked into Olive Envelope Pocket */}
          <div className="relative mx-auto my-2 flex w-full max-w-[230px] flex-col items-center">
            <div className="relative z-10 flex w-full justify-center -space-x-3">
              <div className="h-24 w-20 -rotate-6 overflow-hidden border-2 border-white bg-white p-0.5 shadow-md">
                <img src={heroPhoto} alt="Photo 1" className="h-full w-full object-cover" />
              </div>
              <div className="h-24 w-20 translate-y-1.5 rotate-6 overflow-hidden border-2 border-white bg-white p-0.5 shadow-md">
                <img src={SECONDARY_WEDDING_PHOTO} alt="Photo 2" className="h-full w-full object-cover" />
              </div>
            </div>
            <div className="relative z-20 -mt-9 w-full rounded-b-2xl rounded-t-sm bg-[#627753] px-3 pb-3 pt-4 text-white shadow-md">
              <div className="mx-auto -mt-7 mb-1.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#F6F5EE] bg-[#C5A059] text-white shadow">
                <Heart className="h-3 w-3 fill-current" />
              </div>
              <h3 className="font-serif text-xl font-semibold italic">
                {groom} &amp; {bride}
              </h3>
              <p className="text-[10px] text-white/85">{dateDisplay}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenChange(true)}
            className="mx-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#4E6141] px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#3F5034]"
          >
            <Heart className="h-3.5 w-3.5 fill-current" />
            <span>Mở Phong Bì Lá Olive</span>
          </button>
        </div>
      )}

      {/* 4. ĐÊM SAO — Art Deco Gatsby Gala & Khung Kim Cương */}
      {themeId === 'midnight-velvet' && (
        <div className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-2xl border border-[#C5A059]/55 bg-[#0A0F1D] p-5 text-center text-[#F5EFE2] shadow-2xl">
          {/* Starlight Ambient Glow */}
          <div className="pointer-events-none absolute -top-12 left-1/2 h-36 w-56 -translate-x-1/2 rounded-full bg-[#C5A059]/25 blur-3xl" />
          <div className="pointer-events-none absolute inset-2 rounded-xl border border-[#C5A059]/30" />
          <div className="pointer-events-none absolute inset-3.5 rounded-lg border border-dashed border-[#C5A059]/25" />

          <div className="relative z-10 flex items-center justify-center gap-2 text-[#E8CFA0]">
            <Star className="h-2.5 w-2.5 fill-current" />
            <span className="text-[9px] font-semibold uppercase tracking-[0.34em]">
              Midnight Gala 2027
            </span>
            <Star className="h-2.5 w-2.5 fill-current" />
          </div>

          <div className="relative z-10 my-2">
            <p className="font-serif text-3xl font-semibold tracking-wide text-white">{groom}</p>
            <div className="my-1.5 flex items-center justify-center gap-3">
              <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#E2C275]" />
              <span className="font-serif text-lg italic text-[#E2C275]">&amp;</span>
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#E2C275]" />
            </div>
            <p className="font-serif text-3xl font-semibold tracking-wide text-white">{bride}</p>
            <p className="mt-2 text-[10px] uppercase tracking-[0.22em] text-[#B8C4DC]">
              14 • 02 • 2027 — HÀ NỘI
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenChange(true)}
            className="relative z-10 mx-auto inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E2C275]/80 bg-[#C5A059]/20 px-6 py-2 text-xs font-semibold text-[#F6DFA5] backdrop-blur transition hover:bg-[#C5A059] hover:text-[#0A0F1D]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Mở Thiệp Dạ Tiệc</span>
          </button>
        </div>
      )}

      {/* 5. BIỂN XANH — Vé Máy Bay Destination Boarding Pass */}
      {themeId === 'ocean-azure' && (
        <div className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-2xl border border-[#0E7490]/30 bg-white text-left text-[#0C4A6E] shadow-xl">
          <div className="flex items-center justify-between bg-gradient-to-r from-[#0284C7] to-[#0E7490] px-4 py-3 text-white">
            <div>
              <p className="text-[8px] font-bold uppercase tracking-[0.26em] text-cyan-100">
                Wedding Boarding Pass
              </p>
              <p className="text-sm font-bold tracking-wider">HAN ✈ PHÚ QUỐC</p>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
              <Plane className="h-4 w-4" />
            </div>
          </div>

          <div className="grid grid-cols-12 gap-3 px-4 py-3">
            <div className="col-span-7 flex flex-col justify-center">
              <p className="text-[9px] font-semibold uppercase tracking-widest text-[#0284C7]">
                Hành khách danh dự
              </p>
              <h3 className="mt-1 font-serif text-xl font-bold leading-tight text-[#082F49]">
                {groom} &amp; {bride}
              </h3>
              <div className="mt-2.5 grid grid-cols-2 gap-2 text-[10px]">
                <div>
                  <p className="text-[8px] uppercase text-[#64748B]">Ngày bay</p>
                  <p className="font-bold text-[#0C4A6E]">{shortDate}</p>
                </div>
                <div>
                  <p className="text-[8px] uppercase text-[#64748B]">Cổng tiệc</p>
                  <p className="font-bold text-[#0C4A6E]">{timeDisplay}</p>
                </div>
              </div>
            </div>
            <div className="col-span-5 overflow-hidden rounded-xl border border-cyan-100">
              <img src={heroPhoto} alt="Beach" className="h-28 w-full object-cover" />
            </div>
          </div>

          <div className="border-t-2 border-dashed border-[#BAE6FD] bg-[#F0F9FF] px-4 py-3">
            <button
              type="button"
              onClick={() => onOpenChange(true)}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0284C7] py-2 text-xs font-semibold text-white shadow transition hover:bg-[#0369A1]"
            >
              <Plane className="h-3.5 w-3.5" />
              <span>Check-in &amp; Mở Thiệp Biển</span>
            </button>
          </div>
        </div>
      )}

      {/* 6. SEN HỒNG — Vòng Tròn Nguyệt Môn Á Đông & Nhãn Dọc */}
      {themeId === 'lotus-pastel' && (
        <div className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-2xl border border-[#F2CFD7] bg-gradient-to-b from-[#FFF8FA] to-[#FCEEF2] p-5 text-center text-[#5A2936] shadow-xl">
          {/* Vertical Eastern Tag */}
          <div className="pointer-events-none absolute right-3 top-4 rounded-full border border-[#D87A90]/40 bg-white/80 px-1.5 py-2 text-[8px] font-bold tracking-widest text-[#B84A66] [writing-mode:vertical-rl]">
            HỶ SỰ • 2027
          </div>

          <p className="text-[9px] font-semibold uppercase tracking-[0.26em] text-[#C85A78]">
            Liên Hoa Hỷ Duyên
          </p>

          {/* Circular Moon Gate */}
          <div className="mx-auto my-2 flex h-40 w-40 flex-col items-center justify-center rounded-full border border-[#D87A90]/60 bg-white/85 p-3 shadow-inner ring-4 ring-[#F9DDE4]/60">
            <img
              src={heroPhoto}
              alt="Lotus couple"
              className="h-14 w-14 rounded-full border-2 border-[#E69CB0] object-cover"
            />
            <h3 className="mt-2 font-serif text-lg font-semibold leading-tight text-[#5A2936]">
              {groom}
              <span className="block text-xs italic text-[#C85A78]">&amp;</span>
              {bride}
            </h3>
            <p className="mt-1 text-[9px] text-[#8E5B69]">14 • 02 • 2027</p>
          </div>

          <button
            type="button"
            onClick={() => onOpenChange(true)}
            className="mx-auto inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#C85A78] px-6 py-2 text-xs font-semibold text-white shadow transition hover:bg-[#AA4360]"
          >
            <Heart className="h-3.5 w-3.5 fill-current" />
            <span>Mở Thiệp Sen Hồng</span>
          </button>
        </div>
      )}

      {/* 7. NÂU ĐẬM — Tạp Chí Kinfolk Chia Đôi Bất Đối Xứng */}
      {themeId === 'espresso-brown' && (
        <div className="grid min-h-[300px] grid-cols-12 overflow-hidden rounded-2xl border border-[#5B4030] bg-[#241913] text-[#F4ECE3] shadow-xl">
          <div className="relative col-span-5 overflow-hidden">
            <img
              src={heroPhoto}
              alt="Editorial couple"
              className="h-full w-full object-cover sepia-[0.22]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#241913]/60" />
            <span className="absolute bottom-2.5 left-2.5 rounded bg-black/50 px-1.5 py-0.5 text-[8px] uppercase tracking-widest text-[#E4C9A7] backdrop-blur-sm">
              Vol. 02
            </span>
          </div>

          <div className="col-span-7 flex flex-col justify-between p-4 text-left">
            <div className="flex items-center justify-between border-b border-[#D4B595]/25 pb-2 text-[9px] uppercase tracking-[0.2em] text-[#D4B595]">
              <span>Kinfolk</span>
              <span>2027</span>
            </div>

            <div className="my-2">
              <p className="text-[9px] uppercase tracking-[0.2em] text-[#B89D82]">
                Trân trọng kính mời
              </p>
              <h3 className="mt-1 font-serif text-2xl font-semibold leading-snug text-[#FFF8F0]">
                {groom}
                <span className="block text-sm font-normal italic text-[#D4B595]">and</span>
                {bride}
              </h3>
              <p className="mt-2 text-[10px] text-[#CBB59D]">{dateDisplay}</p>
            </div>

            <button
              type="button"
              onClick={() => onOpenChange(true)}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#C9A477] py-2 text-xs font-semibold text-[#241913] transition hover:bg-[#DBBA90]"
            >
              <span>Mở Ấn Phẩm Cưới</span>
            </button>
          </div>
        </div>
      )}

      {/* 8. ĐEN TRẮNG — Báo Cưới Cổ Điển "THE WEDDING TIMES" */}
      {themeId === 'monochrome-noir' && (
        <div className="flex min-h-[300px] flex-col justify-between overflow-hidden rounded-none border-2 border-[#111111] bg-[#F7F5F0] p-4 text-[#111111] shadow-xl">
          <div>
            <div className="border-y-2 border-[#111111] py-1 text-center font-serif text-base font-black uppercase tracking-[0.18em]">
              THE WEDDING TIMES
            </div>
            <div className="mt-1 flex justify-between border-b border-[#111111]/40 pb-1 text-[8px] font-bold uppercase tracking-wider text-[#404040]">
              <span>NO. 14 • HÀ NỘI</span>
              <span>14 THÁNG 02, 2027</span>
              <span>SPECIAL</span>
            </div>
          </div>

          <div className="my-2.5 grid grid-cols-12 items-center gap-3">
            <div className="col-span-6 overflow-hidden border border-[#111111]">
              <img
                src={heroPhoto}
                alt="Noir couple"
                className="h-32 w-full object-cover grayscale contrast-125"
              />
            </div>
            <div className="col-span-6 text-left">
              <p className="font-serif text-xl font-black uppercase leading-none">
                {groom} &amp; {bride}
              </p>
              <p className="mt-1.5 border-t border-[#111111] pt-1.5 text-[10px] leading-snug text-[#333333]">
                Chính thức về chung một nhà. Trân trọng kính mời bạn tới dự tiệc chung vui!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenChange(true)}
            className="w-full cursor-pointer rounded-none bg-[#111111] py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-[#333333]"
          >
            Đọc Toàn Bộ Số Báo
          </button>
        </div>
      )}

      {/* 9. ANIME ĐÀO — Khung Truyện Tranh Manga & Hoa Anh Đào */}
      {themeId === 'anime-sakura' && (
        <div className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#F472B6]/60 bg-gradient-to-br from-[#FFF0F6] via-[#FFF9FC] to-[#FFE2EE] p-4 text-[#5B1D3B] shadow-xl">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-[#F472B6] px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
              ✿ Sakura Chapter
            </span>
            <span className="rounded border border-[#F472B6]/50 bg-white/80 px-1.5 py-0.5 text-[9px] font-bold text-[#DB2777]">
              桜 • 2027
            </span>
          </div>

          <div className="relative my-2 rounded-2xl border-2 border-white bg-white/85 shadow-sm">
            <div className="overflow-hidden rounded-t-xl">
              <img
                src={ANIME_SAKURA_HERO}
                alt="Anime Sakura couple"
                className="h-32 w-full object-cover"
              />
            </div>
            <img
              src={STICKER_IMG.magicMoon}
              alt="Sticker Trăng Hoa Anh Đào"
              className="pointer-events-none absolute -right-2 -top-4 h-14 w-14 object-contain drop-shadow-[0_6px_12px_rgba(236,72,153,0.4)]"
            />
            <div className="rounded-b-xl bg-white/95 px-3 py-2 text-center">
              <h3 className="font-serif text-xl font-bold text-[#831843]">
                {groom} ♡ {bride}
              </h3>
              <p className="text-[10px] font-medium text-[#BE185D]">{dateDisplay}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenChange(true)}
            className="mx-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-6 py-2 text-xs font-bold text-white shadow-md transition hover:brightness-105"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Mở Thiệp Anime Đào</span>
          </button>
        </div>
      )}

      {/* 10. CHIBI CUTE — Sổ Dán Sticker & Washi Tape */}
      {themeId === 'chibi-pastel' && (
        <div className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-[26px] border-2 border-[#3B2F2F] bg-[#FFFBF0] p-4 text-center text-[#3B2F2F] shadow-[5px_5px_0_#3B2F2F]">
          {/* Pastel Washi Tape Strips */}
          <div className="pointer-events-none absolute -left-3 top-3 h-4 w-16 -rotate-12 bg-[#FDE68A]/85" />
          <div className="pointer-events-none absolute -right-3 top-3 h-4 w-16 rotate-12 bg-[#FBCFE8]/85" />

          <div className="relative z-10 pt-1">
            <span className="inline-block rounded-full border-2 border-[#3B2F2F] bg-[#FEF08A] px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
              ★ We&apos;re Getting Married! ★
            </span>
          </div>

          <div className="relative z-10 my-2 flex flex-col items-center">
            <div className="relative flex items-center justify-center gap-2">
              <img
                src={CHIBI_GROOM_AVATAR}
                alt="Chú Rể"
                className="h-16 w-16 -rotate-6 rounded-2xl border-2 border-[#3B2F2F] bg-white object-cover shadow-[3px_3px_0_#3B2F2F]"
              />
              <img
                src={STICKER_IMG.weddingChibi}
                alt="Sticker Chibi Cặp Đôi"
                className="z-10 -mx-2 h-18 w-18 object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.22)]"
              />
              <img
                src={CHIBI_BRIDE_AVATAR}
                alt="Cô Dâu"
                className="h-16 w-16 rotate-6 rounded-2xl border-2 border-[#3B2F2F] bg-white object-cover shadow-[3px_3px_0_#3B2F2F]"
              />
            </div>
            <h3 className="mt-2.5 text-xl font-extrabold tracking-tight text-[#3B2F2F]">
              {groom} &amp; {bride}
            </h3>
            <p className="mt-0.5 rounded-full bg-[#FFE4E6] px-3 py-0.5 text-[10px] font-bold text-[#BE123C]">
              {shortDate} • Hẹn gặp bạn nhé!
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenChange(true)}
            className="relative z-10 mx-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#3B2F2F] bg-[#FF6B8B] px-6 py-2 text-xs font-extrabold text-white shadow-[3px_3px_0_#3B2F2F] transition hover:translate-y-0.5 hover:shadow-none"
          >
            <Heart className="h-3.5 w-3.5 fill-current" />
            <span>Bóc Sticker Mở Thiệp</span>
          </button>
        </div>
      )}

      {/* 11. GEN Z Y2K — Cyber Chrome CD Case & Neon Ticket */}
      {themeId === 'genz-y2k-pop' && (
        <div className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#FF3D9A] bg-[#140A29] p-4 text-left text-[#FDF4FF] shadow-[0_0_26px_rgba(255,61,154,0.3)]">
          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#22D3EE]/25 blur-2xl" />

          <div className="relative z-10 flex items-center justify-between font-mono text-[9px] text-[#22D3EE]">
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF3D9A]" />
              REC ● LOVE_2027.MP3
            </span>
            <span className="rounded border border-[#22D3EE]/50 px-1.5 py-0.5">VIP PASS</span>
          </div>

          <div className="relative z-10 my-2.5 flex items-center gap-3 rounded-xl border border-white/15 bg-white/5 p-3 backdrop-blur">
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-[#22D3EE] bg-gradient-to-tr from-[#FF3D9A] via-[#A855F7] to-[#22D3EE] p-1 shadow-lg">
              <Disc3 className="h-10 w-10 animate-spin-slow text-white" />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[9px] uppercase tracking-widest text-[#FF9CE3]">
                #SAVE_THE_DATE
              </p>
              <h3 className="truncate text-xl font-black tracking-tight text-white">
                {groom} × {bride}
              </h3>
              <p className="mt-0.5 font-mono text-[10px] text-[#22D3EE]">14/02/2027 • HANOI</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenChange(true)}
            className="relative z-10 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF3D9A] via-[#C026D3] to-[#06B6D4] py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition hover:brightness-110"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Unlock Cyber Invite</span>
          </button>
        </div>
      )}
    </motion.div>
  );
});
