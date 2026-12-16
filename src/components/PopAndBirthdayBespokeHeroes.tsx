import React from 'react';
import { Cake, Crown, Disc3, Heart, MessageCircle, Music, Play, SkipBack, SkipForward, Sparkles } from 'lucide-react';
import { STICKER_IMG } from '../data/themeStickerPacks';
import { TemplateCoverLayout, WeddingCardData } from '../types/wedding';
import { EditableSlot, SubElementControls } from './EditableSlot';

export type PopBirthdayBespokeLayout =
  | 'chibi-couple-sticker'
  | 'anime-sakura-sky'
  | 'manga-panel-story'
  | 'genz-y2k-cd'
  | 'genz-ig-story'
  | 'chibi-tea-ceremony'
  | 'webtoon-pastel-chat'
  | 'genz-vinyl-playlist'
  | 'birthday-pastel-balloon'
  | 'birthday-kids-chibi'
  | 'birthday-floral-brunch'
  | 'birthday-champagne-gala'
  | 'birthday-rose-couture'
  | 'birthday-y2k-neon';

export const POP_BIRTHDAY_BESPOKE_LAYOUTS = new Set<TemplateCoverLayout>([
  'chibi-couple-sticker',
  'anime-sakura-sky',
  'manga-panel-story',
  'genz-y2k-cd',
  'genz-ig-story',
  'chibi-tea-ceremony',
  'webtoon-pastel-chat',
  'genz-vinyl-playlist',
  'birthday-pastel-balloon',
  'birthday-kids-chibi',
  'birthday-floral-brunch',
  'birthday-champagne-gala',
  'birthday-rose-couture',
  'birthday-y2k-neon',
]);

interface PopAndBirthdayBespokeHeroProps {
  layout: PopBirthdayBespokeLayout;
  card: WeddingCardData;
  topOffset: string;
  isMobileFrame: boolean;
  freeWatermark: React.ReactNode;
  subElementControls?: SubElementControls;
}

export const PopAndBirthdayBespokeHero: React.FC<PopAndBirthdayBespokeHeroProps> = ({
  layout,
  card,
  topOffset,
  isMobileFrame,
  freeWatermark,
  subElementControls,
}) => {
  const groom = card.groom.shortName || card.groom.fullName;
  const bride = card.bride.shortName || card.bride.fullName;
  const bdayAge = card.customDesign?.birthdayAge || card.groom.roleTitle || 'HAPPY BIRTHDAY';
  const secondaryPhoto = card.gallery[1] || card.bride.avatarUrl || card.heroPhotoUrl;
  const tertiaryPhoto = card.gallery[2] || card.groom.avatarUrl || card.heroPhotoUrl;
  const primaryVenue = card.events[card.events.length - 1]?.venueName || card.events[0]?.venueName || '';
  const headingSize = isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-5xl';
  const heroFocalPoint = card.customDesign?.heroImageFocalPoint || { x: 50, y: 50 };
  const photoStyle: React.CSSProperties = {
    objectPosition: `${heroFocalPoint.x}% ${heroFocalPoint.y}%`,
  };

  // 1. CHIBI COUPLE STICKER — Pastel Scrapbook Sticker Board
  if (layout === 'chibi-couple-sticker') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-16 pt-16 text-center text-[#3B2F2F] sm:px-8 sm:pt-20`}>
        <div className="relative mx-auto max-w-lg rounded-[32px] border-2 border-[#3B2F2F]/75 bg-white/32 p-6 shadow-[6px_6px_0_rgba(255,107,139,0.55)] backdrop-blur-[6px] sm:p-8">
          {freeWatermark}
          <span className="inline-block rounded-full border-2 border-[#3B2F2F] bg-[#FEF08A] px-4 py-1 text-[10px] font-black uppercase tracking-wider">
            ✨ STICKER WEDDING SCRAPBOOK ✨
          </span>
          <div className="relative mx-auto mt-6 max-w-[290px]">
            <div className="aspect-[4/4.4] overflow-hidden rounded-[26px] border-[3px] border-[#3B2F2F] shadow-md">
              <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
            </div>
            <img src={STICKER_IMG.weddingChibi} alt="Chibi cưới" className="pointer-events-none absolute -bottom-7 -right-5 h-24 w-24 object-contain drop-shadow-lg sm:h-28 sm:w-28" />
          </div>
            <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} ♥ ${bride}`} editableText controls={subElementControls}>
            {({ text, color }) => (
              <h1 style={color ? { color } : undefined} className={`mt-7 font-serif font-extrabold text-[#3B2F2F] ${headingSize}`}>
                {text}
              </h1>
            )}
          </EditableSlot>
          <p className="mt-2 inline-block rounded-full bg-[#FFE4EC] px-4 py-1 text-xs font-bold text-[#BE123C]">
            {card.weddingDateDisplay} • {card.weddingTimeDisplay}
          </p>
        </div>
      </section>
    );
  }

  // 2. ANIME SAKURA SKY — Shinkai Sunset Widescreen Cinema Frame + Subtitle Bar
  if (layout === 'anime-sakura-sky') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#38BDF8]/36 via-[#F9A8D4]/20 to-transparent px-4 pb-16 pt-16 text-center text-[#4C1D42] sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-2xl">
          {freeWatermark}
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-white drop-shadow sm:tracking-[0.34em]">
            🌸 SAKURA SKY CINEMA • YOUR WEDDING NAME 🌸
          </p>
          {/* Widescreen Anime Film Letterbox */}
          <div className="mt-5 overflow-hidden rounded-2xl border-4 border-white bg-[#1B1226] shadow-[0_24px_60px_rgba(76,29,66,0.28)]">
            <div className="h-6 bg-[#140D1E]" />
            <div className="relative aspect-[16/10] w-full overflow-hidden">
              <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-4 pb-4 pt-10 text-white">
                <p className="text-xs italic tracking-wider text-[#FBCFE8]">
                  “Dưới bầu trời hoa anh đào, chúng ta viết tiếp chương mới.”
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between bg-[#140D1E] px-4 py-2 font-mono text-[9.5px] uppercase tracking-widest text-[#F9A8D4]">
              <span>SCENE 01 — FOREVER</span>
              <span>{card.weddingTimeDisplay}</span>
            </div>
          </div>
          <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} & ${bride}`} editableText controls={subElementControls}>
            {({ text, color }) => (
              <h1 style={color ? { color } : undefined} className="mt-6 font-serif text-3xl font-bold text-[#4C1D42] sm:text-5xl">
                {text}
              </h1>
            )}
          </EditableSlot>
          <p className="mt-2 text-xs font-bold uppercase tracking-[0.22em] text-[#BE185D]">
            {card.weddingDateDisplay}
          </p>
        </div>
      </section>
    );
  }

  // 3. MANGA PANEL STORY — Dynamic 3-Panel Black-Ink Manga Page
  if (layout === 'manga-panel-story') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-3 pb-14 pt-14 text-[#111111] sm:px-6 sm:pt-18`}>
        <div className="mx-auto max-w-2xl border-[3px] border-[#111111]/75 bg-white/32 p-3 shadow-[6px_6px_0_rgba(17,17,17,0.5)] backdrop-blur-[6px] sm:p-5">
          {freeWatermark}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-1.5 border-b-2 border-[#111111] pb-2 font-mono text-[10px] font-black uppercase tracking-widest">
            <span>CHAP. 999 — FINAL ARC</span>
            <span className="bg-[#111111] px-2 py-0.5 text-white">THE WEDDING MANGA</span>
          </div>
          {/* 3-Panel Asymmetric Manga Grid */}
          <div className="grid grid-cols-12 gap-2.5">
            <div className={`relative col-span-12 aspect-[16/10] overflow-hidden border-[3px] border-[#111111] ${isMobileFrame ? '' : 'sm:col-span-8 sm:aspect-auto sm:min-h-[290px]'}`}>
              <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
              <div className="absolute left-3 top-3 rounded-2xl border-2 border-[#111111] bg-white px-3 py-1.5 text-xs font-black shadow-[3px_3px_0_#111111]">
                “CHỐT ĐƠN TRĂM NĂM!!” 💥
              </div>
            </div>
            <div className={`col-span-12 grid grid-cols-2 gap-2.5 ${isMobileFrame ? '' : 'sm:col-span-4 sm:grid-cols-1'}`}>
              <div className="aspect-square overflow-hidden border-[3px] border-[#111111] sm:aspect-[4/3]">
                <img src={secondaryPhoto} alt="Panel 2" className="h-full w-full object-cover" />
              </div>
              <div className="flex min-w-0 flex-col items-center justify-center border-[3px] border-[#111111] bg-[#FEF08A] px-2 py-2.5 text-center sm:p-3">
                <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} × ${bride}`} editableText controls={subElementControls}>
                  {({ text, color }) => (
                    <h1 style={color ? { color } : undefined} className="font-serif text-base font-black leading-tight text-[#111111] sm:text-xl">
                      {text}
                    </h1>
                  )}
                </EditableSlot>
                <p className="mt-1.5 font-mono text-[9px] font-bold leading-snug sm:text-[10px]">{card.weddingDateDisplay}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 4. GENZ Y2K CD — Iridescent Chrome Jewel-Case CD Cover
  if (layout === 'genz-y2k-cd') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#16082E]/74 via-[#220B45]/46 to-transparent px-4 pb-16 pt-16 text-center text-white sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-lg">
          {freeWatermark}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/50 bg-[#22D3EE]/15 px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-[#67E8F9]">
            <Disc3 className="h-3.5 w-3.5 animate-spin-slow" /> Y2K CHROME ALBUM • 2027
          </span>

          {/* Jewel Case with Peeking Iridescent CD Disc */}
          <div className="relative mx-auto mt-8 flex max-w-[270px] items-center justify-center sm:max-w-[360px]">
            {/* Peeking Chrome Disc on Right */}
            <div
              className="pointer-events-none absolute -right-2 h-44 w-44 rounded-full border-2 border-white/40 opacity-90 shadow-[0_0_40px_rgba(34,211,238,0.4)] sm:-right-6 sm:h-60 sm:w-60"
              style={{
                background: 'conic-gradient(from 0deg, #E2E8F0, #22D3EE, #F472B6, #FDE047, #A855F7, #E2E8F0)',
              }}
            >
              <span className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white/80 bg-[#16082E] sm:h-14 sm:w-14" />
            </div>
            {/* Square Translucent Jewel Case Cover */}
            <div className="relative z-10 w-[215px] overflow-hidden rounded-2xl border-2 border-[#FF3D9A] bg-[#1E0B38] p-2.5 shadow-[0_24px_60px_rgba(255,61,154,0.35)] sm:w-[275px]">
              <div className="aspect-square w-full overflow-hidden rounded-xl">
                <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
              </div>
              <div className="mt-2.5 flex items-center justify-between px-1 font-mono text-[9.5px] text-[#67E8F9]">
                <span>TRACK 01: MARRY ME</span>
                <span>★ VIP</span>
              </div>
            </div>
          </div>

          <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} × ${bride}`} editableText controls={subElementControls}>
            {({ text, color }) => (
              <h1 style={color ? { color } : undefined} className="mt-7 font-serif text-3xl font-black tracking-wide text-white sm:text-5xl">
                {text}
              </h1>
            )}
          </EditableSlot>
          <p className="mt-2 font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#F472B6]">
            {card.weddingDateDisplay} • {card.weddingTimeDisplay}
          </p>
        </div>
      </section>
    );
  }

  // 5. GENZ IG STORY — Full-Screen Social Story UI Card
  if (layout === 'genz-ig-story') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#FDE2E4]/38 via-[#FCE7F3]/20 to-transparent px-4 pb-16 pt-16 sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-[370px] overflow-hidden rounded-[34px] border-[5px] border-[#1F1F1F] bg-[#111111] shadow-2xl">
          <div className="relative aspect-[9/14] w-full overflow-hidden">
            <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80" />
            {/* Top Story Progress Bars & User Handle */}
            <div className="absolute inset-x-3 top-3 z-10">
              <div className="grid grid-cols-3 gap-1">
                <span className="h-1 rounded-full bg-white" />
                <span className="h-1 rounded-full bg-white/80" />
                <span className="h-1 rounded-full bg-white/35" />
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-2 text-white">
                <div className="flex min-w-0 items-center gap-2">
                  <img src={card.bride.avatarUrl} alt="avatar" className="h-7 w-7 shrink-0 rounded-full border-2 border-[#EC4899] object-cover" />
                  <span className="truncate text-xs font-bold">@{groom.toLowerCase().replace(/\s+/g, '')}_{bride.toLowerCase().replace(/\s+/g, '')}</span>
                </div>
                <span className="shrink-0 rounded-full bg-[#EC4899] px-2 py-0.5 text-[9px] font-black uppercase">LIVE</span>
              </div>
            </div>
            {/* Bottom Story Sticker Overlay */}
            <div className="absolute inset-x-4 bottom-5 z-10 text-center text-white">
              {freeWatermark}
              <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} ♥ ${bride}`} editableText controls={subElementControls}>
                {({ text, color }) => (
                  <h1 style={color ? { color } : undefined} className="font-serif text-3xl font-bold drop-shadow">
                    {text}
                  </h1>
                )}
              </EditableSlot>
              <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 text-xs font-bold backdrop-blur-md">
                <span>📅 {card.weddingDateDisplay}</span>
              </div>
              <div className="mt-3 flex justify-center gap-2 text-lg">
                <span>😍</span><span>💍</span><span>🥂</span><span>🔥</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 6. CHIBI TEA CEREMONY — Festive Red-Gold Chibi Vu Quy Card
  if (layout === 'chibi-tea-ceremony') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#991B1B]/66 via-[#B91C1C]/36 to-transparent px-4 pb-16 pt-16 text-center text-[#7F1D1D] sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-lg rounded-[30px] border-2 border-[#FACC15]/80 bg-[#FFFBEB]/34 p-6 shadow-xl backdrop-blur-[6px] sm:p-8">
          {freeWatermark}
          <div className="inline-flex items-center gap-2 rounded-full bg-[#B91C1C] px-4 py-1 text-[10px] font-black uppercase tracking-[0.22em] text-[#FEF08A]">
            🏮 LỄ GIA TIÊN • CHIBI SONG HỶ 🏮
          </div>
          <div className="relative mx-auto mt-6 max-w-[285px]">
            <div className="aspect-[4/4.3] overflow-hidden rounded-3xl border-4 border-[#DC2626] bg-white p-1.5 shadow-lg">
              <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full rounded-2xl object-cover" />
            </div>
            <img src={STICKER_IMG.weddingChibi} alt="Chibi Áo Dài" className="pointer-events-none absolute -bottom-6 -left-5 h-24 w-24 object-contain drop-shadow-lg sm:h-28 sm:w-28" />
          </div>
          <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} & ${bride}`} editableText controls={subElementControls}>
            {({ text, color }) => (
              <h1 style={color ? { color } : undefined} className="mt-7 font-serif text-3xl font-bold text-[#991B1B] sm:text-4xl">
                {text}
              </h1>
            )}
          </EditableSlot>
          <p className="mt-2 text-xs font-bold uppercase tracking-[0.2em] text-[#B45309]">
            {card.weddingDateDisplay} • {card.weddingTimeDisplay}
          </p>
        </div>
      </section>
    );
  }

  // 7. WEBTOON PASTEL CHAT — K-Webtoon Phone Chat Thread
  if (layout === 'webtoon-pastel-chat') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-16 pt-16 text-[#3B1E54] sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-md overflow-hidden rounded-[32px] border-2 border-[#C4B5FD]/80 bg-white/32 shadow-xl backdrop-blur-[6px]">
          <div className="flex items-center justify-between bg-gradient-to-r from-[#A855F7] to-[#EC4899] px-5 py-3.5 text-white">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4" />
              <span className="text-xs font-bold">Tin Nhắn Báo Hỷ 💌</span>
            </div>
            <span className="text-[10px] font-semibold opacity-90">Online</span>
          </div>
          <div className="space-y-3 p-5 text-left">
            {freeWatermark}
            <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-[#F3E8FF] px-4 py-2.5 text-xs font-semibold text-[#4C1D95]">
              Alo bạn thân ơi! Tụi mình chính thức chốt lịch rồi nè 💍✨
            </div>
            <div className="ml-auto max-w-[88%] overflow-hidden rounded-2xl rounded-tr-sm border-2 border-[#F472B6] bg-[#FDF2F8] p-2 shadow-sm">
              <div className="aspect-[4/3.6] overflow-hidden rounded-xl">
                <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
              </div>
              <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} ♥ ${bride}`} editableText controls={subElementControls}>
                {({ text, color }) => (
                  <h1 style={color ? { color } : undefined} className="mt-2.5 text-center font-serif text-2xl font-bold text-[#831843]">
                    {text}
                  </h1>
                )}
              </EditableSlot>
            </div>
            <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-[#FFE4E6] px-4 py-2.5 text-xs font-bold text-[#9F1239]">
              📅 {card.weddingDateDisplay} • {card.weddingTimeDisplay} — Nhớ đến chung vui nha!! 🥂
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 8. GENZ VINYL PLAYLIST — Streaming Music Player Now-Playing Card
  if (layout === 'genz-vinyl-playlist') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#111827]/74 via-[#1E1B4B]/46 to-transparent px-4 pb-16 pt-16 text-white sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-md rounded-[30px] border border-white/15 bg-white/8 p-6 shadow-2xl backdrop-blur-md">
          {freeWatermark}
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.24em] text-[#A5B4FC]">
            <span className="inline-flex items-center gap-1.5"><Music className="h-3.5 w-3.5" /> NOW PLAYING</span>
            <span>LOVE PLAYLIST</span>
          </div>
          <div className="mt-5 aspect-square w-full overflow-hidden rounded-2xl border border-white/20 shadow-xl">
            <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
          </div>
          <div className="mt-5 flex items-center justify-between gap-3 text-left">
            <div className="min-w-0 flex-1">
              <EditableSlot slotId="hero-names" label="Tên bài hát / Cặp đôi" defaultText={`${groom} & ${bride}`} editableText controls={subElementControls}>
                {({ text, color }) => (
                  <h1 style={color ? { color } : undefined} className="font-serif text-2xl font-bold text-white sm:text-3xl">
                    {text}
                  </h1>
                )}
              </EditableSlot>
              <p className="mt-0.5 text-xs text-white/70">{card.weddingDateDisplay} • {card.weddingTimeDisplay}</p>
            </div>
            <Heart className="h-6 w-6 shrink-0 fill-[#F43F5E] text-[#F43F5E]" />
          </div>
          {/* Player Scrubber & Controls */}
          <div className="mt-4">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
              <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#F43F5E] to-[#A855F7]" />
            </div>
            <div className="mt-1 flex justify-between font-mono text-[9.5px] text-white/60">
              <span>02:14</span>
              <span>∞ : ∞</span>
            </div>
            <div className="mt-3 flex items-center justify-center gap-6">
              <SkipBack className="h-5 w-5 text-white/75" />
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#111827] shadow-lg">
                <Play className="ml-0.5 h-5 w-5 fill-current" />
              </span>
              <SkipForward className="h-5 w-5 text-white/75" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 9. BIRTHDAY PASTEL BALLOON — Floating Pastel Bunting & Balloon Celebration
  if (layout === 'birthday-pastel-balloon') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#FCE7F3]/42 via-[#FEF9C3]/22 to-transparent px-4 pb-16 pt-16 text-center text-[#4A1D4B] sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-lg rounded-[34px] border-2 border-white/75 bg-white/30 p-6 shadow-xl backdrop-blur-[6px] sm:p-9">
          {freeWatermark}
          <div className="flex justify-center gap-2 text-2xl">🎈 🎉 🎂 🎊 🎈</div>
          <span className="mt-2 inline-block rounded-full bg-gradient-to-r from-[#EC4899] to-[#F59E0B] px-4 py-1 text-[10px] font-black uppercase tracking-[0.24em] text-white shadow">
            {bdayAge}
          </span>
          <div className="mx-auto mt-6 w-[220px] rounded-full border-4 border-[#F472B6] p-2 shadow-lg sm:w-[285px]">
            <div className="aspect-square overflow-hidden rounded-full">
              <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={groom} className="h-full w-full object-cover" />
            </div>
          </div>
          <EditableSlot slotId="hero-names" label="Tên chủ tiệc" defaultText={`Happy Birthday ${groom}!`} editableText controls={subElementControls}>
            {({ text, color }) => (
              <h1 style={{ fontFamily: '"Dancing Script", cursive', ...(color ? { color } : {}) }} className="mt-5 text-3xl font-bold text-[#9D174D] sm:text-5xl">
                {text}
              </h1>
            )}
          </EditableSlot>
          <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-[#6B21A8]">
            {card.weddingDateDisplay} • {card.weddingTimeDisplay}
          </p>
        </div>
      </section>
    );
  }

  // 10. BIRTHDAY KIDS CHIBI — Storybook Pop-Up Party Ticket
  if (layout === 'birthday-kids-chibi') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-16 pt-16 text-center text-[#431407] sm:px-8 sm:pt-20`}>
        <div className="relative mx-auto max-w-lg rounded-[30px] border-2 border-dashed border-[#F97316]/80 bg-white/32 p-6 shadow-[6px_6px_0_rgba(253,224,71,0.65)] backdrop-blur-[6px] sm:p-8">
          {freeWatermark}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF08A] px-4 py-1 text-[10px] font-black uppercase tracking-[0.22em] text-[#9A3412]">
            <Cake className="h-3.5 w-3.5" /> {bdayAge} • KIDS PARTY TICKET
          </span>
          <div className="relative mx-auto mt-6 max-w-[285px]">
            <div className="aspect-[4/4.2] overflow-hidden rounded-[28px] border-4 border-[#38BDF8] shadow-md">
              <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={groom} className="h-full w-full object-cover" />
            </div>
            <img src={STICKER_IMG.bdayRobocat} alt="Chibi sinh nhật" className="pointer-events-none absolute -bottom-7 -right-5 h-24 w-24 object-contain drop-shadow-lg sm:h-28 sm:w-28" />
          </div>
          <EditableSlot slotId="hero-names" label="Tên bé" defaultText={`Tiệc Sinh Nhật Bé ${groom}`} editableText controls={subElementControls}>
            {({ text, color }) => (
              <h1 style={color ? { color } : undefined} className="mt-7 font-serif text-3xl font-extrabold text-[#C2410C] sm:text-4xl">
                {text}
              </h1>
            )}
          </EditableSlot>
          <p className="mt-2 text-xs font-bold text-[#0369A1]">
            {card.weddingDateDisplay} • {card.weddingTimeDisplay}
          </p>
        </div>
      </section>
    );
  }

  // 11. BIRTHDAY FLORAL BRUNCH — Garden Tea-Party Brunch Arch Card
  if (layout === 'birthday-floral-brunch') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-16 pt-16 text-center text-[#5C2B33] sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-lg rounded-t-[200px] rounded-b-3xl border border-[#EBC9C2]/80 bg-white/30 px-6 pb-9 pt-10 shadow-lg backdrop-blur-[6px] sm:px-10">
          {freeWatermark}
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#B85D6E]">
            GARDEN FLORAL BRUNCH • {bdayAge}
          </p>
          <div className="mx-auto mt-5 max-w-[270px] overflow-hidden rounded-t-[160px] rounded-b-2xl border-2 border-[#EBC9C2] p-2">
            <div className="aspect-[3/3.6] overflow-hidden rounded-t-[150px] rounded-b-xl">
              <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={groom} className="h-full w-full object-cover" />
            </div>
          </div>
          <EditableSlot slotId="hero-names" label="Tên chủ tiệc" defaultText={groom} editableText controls={subElementControls}>
            {({ text, color }) => (
              <h1 style={{ fontFamily: '"Playfair Display", Georgia, serif', ...(color ? { color } : {}) }} className="mt-5 text-3xl italic text-[#5C2B33] sm:text-5xl">
                {text}
              </h1>
            )}
          </EditableSlot>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#A25563]">
            {card.weddingDateDisplay} • {card.weddingTimeDisplay}
          </p>
        </div>
      </section>
    );
  }

  // 12. BIRTHDAY CHAMPAGNE GALA — Black-Tie Champagne Tower VIP Gala
  if (layout === 'birthday-champagne-gala') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#0D0B0E]/74 via-[#0D0B0E]/44 to-transparent px-4 pb-16 pt-16 text-center text-[#FAF1DC] sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-lg rounded-3xl border border-[#E5C158]/50 bg-gradient-to-b from-[#1B161C]/44 to-[#0D0B0E]/38 px-6 py-10 shadow-xl backdrop-blur-[6px] sm:px-10">
          {freeWatermark}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C158]/60 bg-[#E5C158]/15 px-4 py-1 text-[10px] font-bold uppercase tracking-[0.28em] text-[#F2D68A]">
            <Crown className="h-3.5 w-3.5" /> CHAMPAGNE GALA • {bdayAge}
          </span>
          <div className="mx-auto mt-6 max-w-[290px] rounded-t-full border-2 border-[#E5C158] p-2">
            <div className="aspect-[3/3.8] overflow-hidden rounded-t-full">
              <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={groom} className="h-full w-full object-cover" />
            </div>
          </div>
          <EditableSlot slotId="hero-names" label="Tên chủ tiệc" defaultText={groom} editableText controls={subElementControls}>
            {({ text, color }) => (
              <h1 style={color ? { color } : undefined} className="mt-6 font-serif text-3xl font-semibold uppercase tracking-[0.08em] text-[#FFF7E2] sm:text-5xl sm:tracking-[0.14em]">
                {text}
              </h1>
            )}
          </EditableSlot>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#E5C158]">
            {card.weddingDateDisplay} • {card.weddingTimeDisplay}
          </p>
        </div>
      </section>
    );
  }

  // 13. BIRTHDAY ROSE COUTURE — Haute Couture Birthday Magazine Cover
  if (layout === 'birthday-rose-couture') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-16 pt-16 text-center text-[#4A1828] sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-lg overflow-hidden border-2 border-[#C85A78]/70 bg-white/30 p-4 shadow-xl backdrop-blur-[6px] sm:p-6">
          {freeWatermark}
          <p className="font-serif text-3xl font-black tracking-[0.12em] text-[#B83B60] sm:text-5xl sm:tracking-[0.16em]">
            COUTURE
          </p>
          <div className="mt-1 flex justify-between border-y border-[#EBC5D0] py-1 text-[9.5px] font-bold uppercase tracking-[0.24em] text-[#8E4B5E]">
            <span>BIRTHDAY ISSUE</span>
            <span>{bdayAge}</span>
          </div>
          <div className="relative mt-4 aspect-[4/5] w-full overflow-hidden">
            <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={groom} className="h-full w-full object-cover" />
            <div className="absolute inset-x-4 bottom-4 bg-white/92 px-4 py-3 shadow-lg backdrop-blur-xs">
              <EditableSlot slotId="hero-names" label="Tên chủ tiệc" defaultText={groom} editableText controls={subElementControls}>
                {({ text, color }) => (
                  <h1 style={color ? { color } : undefined} className="font-serif text-3xl italic font-semibold text-[#4A1828]">
                    {text}
                  </h1>
                )}
              </EditableSlot>
              <p className="mt-1 text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#B83B60]">
                {card.weddingDateDisplay} • {card.weddingTimeDisplay}
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 14. BIRTHDAY Y2K NEON — Cyber Club VIP Pass + Neon Grid
  return (
    <section className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#0B041A]/74 via-[#0B041A]/46 to-transparent px-4 pb-16 pt-16 text-center text-white sm:px-8 sm:pt-20`}>
      <div className="mx-auto max-w-lg rounded-3xl border-2 border-[#22D3EE]/70 bg-gradient-to-b from-[#1C0938]/46 to-[#0E0520]/38 p-6 shadow-[0_0_40px_rgba(34,211,238,0.22)] backdrop-blur-[6px] sm:p-8">
        {freeWatermark}
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FF3D9A] to-[#22D3EE] px-4 py-1 font-mono text-[10px] font-black uppercase tracking-[0.24em] text-white">
          <Sparkles className="h-3.5 w-3.5" /> NEON VIP PASS • {bdayAge}
        </span>
        <div className="mt-6 grid grid-cols-12 gap-2.5">
          <div className="col-span-8 aspect-[4/4.6] overflow-hidden rounded-2xl border-2 border-[#FF3D9A]">
            <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={groom} className="h-full w-full object-cover" />
          </div>
          <div className="col-span-4 flex flex-col gap-2.5">
            <div className="flex-1 overflow-hidden rounded-2xl border border-[#22D3EE]/60">
              <img src={secondaryPhoto} alt="Party 1" className="h-full w-full object-cover" />
            </div>
            <div className="flex-1 overflow-hidden rounded-2xl border border-[#A855F7]/60">
              <img src={tertiaryPhoto} alt="Party 2" className="h-full w-full object-cover" />
            </div>
          </div>
        </div>
        <EditableSlot slotId="hero-names" label="Tên chủ tiệc" defaultText={`${groom}’s B-DAY`} editableText controls={subElementControls}>
          {({ text, color }) => (
            <h1 style={color ? { color } : undefined} className="mt-6 font-serif text-3xl font-black uppercase tracking-wider text-white sm:text-5xl">
              {text}
            </h1>
          )}
        </EditableSlot>
        <p className="mt-2 font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#22D3EE]">
          {card.weddingDateDisplay} • {card.weddingTimeDisplay} {primaryVenue ? `• ${primaryVenue}` : ''}
        </p>
      </div>
    </section>
  );
};
