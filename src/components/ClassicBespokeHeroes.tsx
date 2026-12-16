import React from 'react';
import { Crown, Heart, MapPin, Sparkles, Star } from 'lucide-react';
import { TemplateCoverLayout, WeddingCardData } from '../types/wedding';
import { EditableSlot, SubElementControls } from './EditableSlot';

export type ClassicBespokeLayout =
  | 'envelope-olive'
  | 'arch-crimson'
  | 'minimal-lily'
  | 'song-hy-arch'
  | 'heritage-gold'
  | 'arch-ivory'
  | 'polaroid-editorial'
  | 'calligraphy-crimson'
  | 'sage-lotus'
  | 'calligraphy-emerald'
  | 'midnight-gala'
  | 'santorini-arch';

export const CLASSIC_BESPOKE_LAYOUTS = new Set<TemplateCoverLayout>([
  'envelope-olive',
  'arch-crimson',
  'minimal-lily',
  'song-hy-arch',
  'heritage-gold',
  'arch-ivory',
  'polaroid-editorial',
  'calligraphy-crimson',
  'sage-lotus',
  'calligraphy-emerald',
  'midnight-gala',
  'santorini-arch',
]);

interface ClassicBespokeHeroProps {
  layout: ClassicBespokeLayout;
  card: WeddingCardData;
  topOffset: string;
  isMobileFrame: boolean;
  freeWatermark: React.ReactNode;
  subElementControls?: SubElementControls;
}

export const ClassicBespokeHero: React.FC<ClassicBespokeHeroProps> = ({
  layout,
  card,
  topOffset,
  isMobileFrame,
  freeWatermark,
  subElementControls,
}) => {
  const groom = card.groom.shortName || card.groom.fullName;
  const bride = card.bride.shortName || card.bride.fullName;
  const secondaryPhoto = card.gallery[1] || card.bride.avatarUrl || card.heroPhotoUrl;
  const tertiaryPhoto = card.gallery[2] || card.groom.avatarUrl || card.heroPhotoUrl;
  const primaryVenue = card.events[card.events.length - 1]?.venueName || card.events[0]?.venueName || '';
  const heroFocalPoint = card.customDesign?.heroImageFocalPoint || { x: 50, y: 50 };
  const photoStyle: React.CSSProperties = {
    objectPosition: `${heroFocalPoint.x}% ${heroFocalPoint.y}%`,
  };
  const gInit = groom.trim().charAt(0).toUpperCase() || 'G';
  const bInit = bride.trim().charAt(0).toUpperCase() || 'B';

  // 1. ENVELOPE OLIVE — Olive Pocket Envelope with Twin Tilted Polaroids + Gold Heart Seal
  if (layout === 'envelope-olive') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-16 pt-16 text-center text-[#3E4C34] sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-lg">
          {freeWatermark}
          <EditableSlot slotId="hero-kicker" label="Tiêu đề Save The Date" defaultText="SAVE THE DATE • GARDEN INVITATION" editableText controls={subElementControls}>
            {({ text, color }) => (
              <p style={color ? { color } : undefined} className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#6B705C]">
                {text}
              </p>
            )}
          </EditableSlot>

          {/* Twin Tilted Polaroids tucked inside an Olive Pocket Envelope */}
          <div className="relative mx-auto mt-8 max-w-[330px] sm:max-w-[390px]">
            <div className="relative z-10 flex justify-center -space-x-6 px-3">
              <div className="aspect-[3/4] w-[52%] -rotate-6 overflow-hidden rounded-sm border-[6px] border-white bg-white pb-5 shadow-xl">
                <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={groom} className="h-full w-full object-cover" />
              </div>
              <div className="aspect-[3/4] w-[52%] translate-y-3 rotate-6 overflow-hidden rounded-sm border-[6px] border-white bg-white pb-5 shadow-xl">
                <img src={secondaryPhoto} alt={bride} className="h-full w-full object-cover" />
              </div>
            </div>

            {/* Sculpted Olive Linen Pocket Front */}
            <div className="relative z-20 -mt-16 rounded-b-2xl rounded-t-md bg-gradient-to-b from-[#7E966C] to-[#5E744F] px-6 pb-7 pt-10 text-white shadow-2xl">
              <div className="mx-auto -mt-15 mb-4 flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#FAF5EC] bg-gradient-to-br from-[#DFC07D] to-[#9E782E] shadow-lg">
                <Heart className="h-5 w-5 fill-white text-white" />
              </div>
              <EditableSlot slotId="hero-groom" label="Tên chú rể" defaultText={groom} editableText controls={subElementControls}>
                {({ text, color }) => (
                  <h1 style={color ? { color } : undefined} className={`font-serif italic leading-tight ${isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'}`}>
                    {text}
                  </h1>
                )}
              </EditableSlot>
              <span className="my-1 block font-serif text-base italic text-[#E9DFC8]">&amp;</span>
              <EditableSlot slotId="hero-bride" label="Tên cô dâu" defaultText={bride} editableText controls={subElementControls}>
                {({ text, color }) => (
                  <h2 style={color ? { color } : undefined} className={`font-serif italic leading-tight ${isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'}`}>
                    {text}
                  </h2>
                )}
              </EditableSlot>
              <EditableSlot slotId="hero-date" label="Ngày cưới" defaultText={`${card.weddingDateDisplay} • ${card.weddingTimeDisplay}`} editableText controls={subElementControls}>
                {({ text, color }) => (
                  <p style={color ? { color } : undefined} className="mt-4 inline-block border-t border-white/35 pt-2.5 text-xs font-semibold tracking-[0.2em] text-[#F5F2E9]">
                    {text}
                  </p>
                )}
              </EditableSlot>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 2. ARCH CRIMSON — Velvet Imperial Keyhole Arch + Gold Corner Brackets + Song Hỷ Crest
  if (layout === 'arch-crimson') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#6C0E16]/72 via-[#4A070D]/46 to-transparent px-4 pb-16 pt-16 text-center text-[#FAF0DC] sm:px-8 sm:pt-20`}>
        <div className="pointer-events-none absolute inset-3 rounded-2xl border border-[#E2C275]/35 sm:inset-5" />
        <div className="relative z-10 mx-auto max-w-lg">
          {freeWatermark}
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#F2D68A] bg-[#8B1721] font-serif text-xl font-bold text-[#F9E5A9] shadow-[0_0_25px_rgba(242,214,138,0.4)]">
            囍
          </div>
          <EditableSlot slotId="hero-kicker" label="Tiêu đề Lễ Thành Hôn" defaultText="TRÂN TRỌNG KÍNH MỜI • LỄ THÀNH HÔN" editableText controls={subElementControls}>
            {({ text, color }) => (
              <p style={color ? { color } : undefined} className="mt-3 text-[10px] font-bold uppercase tracking-[0.3em] text-[#F2D68A]">
                {text}
              </p>
            )}
          </EditableSlot>

          {/* Royal Crimson Gold-Trimmed Archway */}
          <div className="relative mx-auto mt-6 max-w-[290px] rounded-t-full border-2 border-[#E2C275] bg-[#2C0407] p-2.5 shadow-[0_24px_65px_rgba(0,0,0,0.65)] sm:max-w-[330px]">
            <div className="aspect-[3/4] overflow-hidden rounded-t-full border border-[#F2D68A]/50">
              <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
            </div>
          </div>

          <div className="mx-auto mt-7 max-w-md border-y border-[#E2C275]/45 py-4">
            <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} & ${bride}`} editableText controls={subElementControls}>
              {({ text, color }) => (
                <h1 style={color ? { color } : undefined} className={`font-serif font-semibold text-[#FFF7E8] ${isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'}`}>
                  {text}
                </h1>
              )}
            </EditableSlot>
            <EditableSlot slotId="hero-date" label="Ngày giờ cưới" defaultText={`${card.weddingDateDisplay} • ${card.weddingTimeDisplay}`} editableText controls={subElementControls}>
              {({ text, color }) => (
                <p style={color ? { color } : undefined} className="mt-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#F2D68A]">
                  {text}
                </p>
              )}
            </EditableSlot>
            {card.lunarDateDisplay && <p className="mt-1 text-[11px] italic text-[#FAF0DC]/75">({card.lunarDateDisplay})</p>}
          </div>
        </div>
      </section>
    );
  }

  // 3. MINIMAL LILY — Asymmetric Swiss Fine-Art Spread (Giant Monogram Left + Floating Portrait Right)
  if (layout === 'minimal-lily') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-16 pt-16 text-[#252420] sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-3xl">
          {freeWatermark}
          <div className={`grid items-center gap-6 ${isMobileFrame ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-12 sm:gap-8'}`}>
            {/* Left Fine-Art Editorial Typography Spine */}
            <div className={`${isMobileFrame ? 'text-center' : 'text-center sm:col-span-5 sm:text-left'}`}>
              <EditableSlot slotId="hero-kicker" label="Nhãn Fine Art" defaultText="THE WEDDING INVITATION" editableText controls={subElementControls}>
                {({ text, color }) => (
                  <p style={color ? { color } : undefined} className="text-[9.5px] font-bold uppercase tracking-[0.34em] text-[#7D7A70]">
                    {text}
                  </p>
                )}
              </EditableSlot>
              <div className="my-4 font-serif text-7xl font-light leading-none tracking-tighter text-[#D6D1C4] sm:text-8xl">
                {gInit}<span className="text-4xl italic text-[#A9A292]">&amp;</span>{bInit}
              </div>
              <EditableSlot slotId="hero-groom" label="Tên chú rể" defaultText={card.groom.fullName} editableText controls={subElementControls}>
                {({ text, color }) => (
                  <h1 style={color ? { color } : undefined} className="font-serif text-2xl font-medium tracking-wide text-[#1F1E1B] sm:text-3xl">
                    {text}
                  </h1>
                )}
              </EditableSlot>
              <EditableSlot slotId="hero-bride" label="Tên cô dâu" defaultText={card.bride.fullName} editableText controls={subElementControls}>
                {({ text, color }) => (
                  <h2 style={color ? { color } : undefined} className="mt-1 font-serif text-2xl font-medium tracking-wide text-[#1F1E1B] sm:text-3xl">
                    {text}
                  </h2>
                )}
              </EditableSlot>
              <div className={`mt-5 h-px w-16 bg-[#252420] ${isMobileFrame ? 'mx-auto' : 'mx-auto sm:mx-0'}`} />
              <EditableSlot slotId="hero-date" label="Ngày cưới" defaultText={card.weddingDateDisplay} editableText controls={subElementControls}>
                {({ text, color }) => (
                  <p style={color ? { color } : undefined} className="mt-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#5C5950]">
                    {text}
                  </p>
                )}
              </EditableSlot>
              {primaryVenue && <p className="mt-1 text-[11px] text-[#7D7A70]">{primaryVenue}</p>}
            </div>

            {/* Right Framed Gallery Portrait with Minimal Lily Stem Line-Art */}
            <div className={`relative ${isMobileFrame ? '' : 'sm:col-span-7'}`}>
              <div className="relative border border-[#D8D3C8] bg-white p-3 shadow-[0_24px_55px_rgba(37,36,32,0.08)] sm:p-4">
                <div className="aspect-[4/5] w-full overflow-hidden">
                  <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
                </div>
                <div className="mt-3 flex items-center justify-between text-[9.5px] uppercase tracking-[0.24em] text-[#7D7A70]">
                  <span>VOL. 01</span>
                  <span>{card.weddingTimeDisplay}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 4. SONG HỶ ARCH — Scarlet Vermilion Gate with Giant Translucent 囍 Backdrop & Twin Circular Cameos
  if (layout === 'song-hy-arch') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#9B1822]/72 via-[#9B1822]/45 to-transparent px-4 pb-16 pt-16 text-center text-[#FFF6E5] sm:px-8 sm:pt-20`}>
        {/* Giant Architectural 囍 Watermark */}
        <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-serif text-[260px] font-bold leading-none text-[#F2D68A]/10 select-none sm:text-[360px]">
          囍
        </span>
        <div className="relative z-10 mx-auto max-w-xl rounded-2xl border-2 border-[#F2D68A]/55 bg-[#7E111A]/42 p-6 shadow-xl backdrop-blur-[6px] sm:p-9">
          {freeWatermark}
          <EditableSlot slotId="hero-kicker" label="Tiêu đề Song Hỷ" defaultText="SONG HỶ LÂM MÔN • BÁCH NIÊN GIAI LÃO" editableText controls={subElementControls}>
            {({ text, color }) => (
              <p style={color ? { color } : undefined} className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#F2D68A]">
                {text}
              </p>
            )}
          </EditableSlot>

          {/* Main Panoramic Center Portrait + Twin Side Circular Cameos */}
          <div className="relative mx-auto mt-6 max-w-md">
            <div className="aspect-[16/11] overflow-hidden rounded-xl border-2 border-[#F2D68A] shadow-xl">
              <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
            </div>
            <div className="-mt-7 flex items-center justify-center gap-3">
              <div className="h-14 w-14 overflow-hidden rounded-full border-2 border-[#F2D68A] bg-[#5C0B12] shadow-lg sm:h-16 sm:w-16">
                <img src={card.groom.avatarUrl} alt={groom} className="h-full w-full object-cover" />
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#FFF6E5] bg-[#C81E2B] font-serif text-lg font-bold text-[#FFF6E5] shadow-md">
                囍
              </span>
              <div className="h-14 w-14 overflow-hidden rounded-full border-2 border-[#F2D68A] bg-[#5C0B12] shadow-lg sm:h-16 sm:w-16">
                <img src={card.bride.avatarUrl} alt={bride} className="h-full w-full object-cover" />
              </div>
            </div>
          </div>

          <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${card.groom.fullName} ♥ ${card.bride.fullName}`} editableText controls={subElementControls}>
            {({ text, color }) => (
              <h1 style={color ? { color } : undefined} className={`mt-5 font-serif font-bold text-[#FFF6E5] ${isMobileFrame ? 'text-2xl' : 'text-2xl sm:text-3xl md:text-4xl'}`}>
                {text}
              </h1>
            )}
          </EditableSlot>
          <EditableSlot slotId="hero-date" label="Ngày cưới" defaultText={`${card.weddingTimeDisplay} • ${card.weddingDateDisplay}`} editableText controls={subElementControls}>
            {({ text, color }) => (
              <p style={color ? { color } : undefined} className="mt-2 inline-block rounded-full border border-[#F2D68A]/60 bg-[#5C0B12]/70 px-4 py-1 text-xs font-semibold tracking-[0.18em] text-[#F2D68A]">
                {text}
              </p>
            )}
          </EditableSlot>
        </div>
      </section>
    );
  }

  // 5. HERITAGE GOLD — Embossed Antique Brass Relief Plaque with Octagonal Medallion
  if (layout === 'heritage-gold') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#1D150E]/72 via-[#1D150E]/44 to-transparent px-4 pb-16 pt-16 text-center text-[#F6E5BE] sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-xl rounded-xl border border-[#C5A059]/50 bg-gradient-to-b from-[#2A1F14]/48 via-[#21170E]/38 to-[#17100A]/44 p-6 shadow-xl backdrop-blur-[6px] sm:p-10">
          {freeWatermark}
          <div className="flex items-center justify-center gap-3 text-[#D4AF37]">
            <span className="h-px w-10 bg-[#D4AF37]/60" />
            <Crown className="h-5 w-5" />
            <span className="h-px w-10 bg-[#D4AF37]/60" />
          </div>
          <EditableSlot slotId="hero-kicker" label="Tiêu đề Hoàng Kim" defaultText="HERITAGE GOLD EDITION • ĐẠI LỄ THÀNH HÔN" editableText controls={subElementControls}>
            {({ text, color }) => (
              <p style={color ? { color } : undefined} className="mt-3 text-[10px] font-bold uppercase tracking-[0.3em] text-[#E5C158]">
                {text}
              </p>
            )}
          </EditableSlot>

          {/* Octagonal Cutout Brass Portrait Medallion */}
          <div className="mx-auto mt-7 w-[250px] p-1.5 sm:w-[290px]" style={{ background: 'linear-gradient(135deg, #F5DFA9, #9A7228, #F5DFA9)', clipPath: 'polygon(14% 0%, 86% 0%, 100% 14%, 100% 86%, 86% 100%, 14% 100%, 0% 86%, 0% 14%)' }}>
            <div className="aspect-square w-full overflow-hidden bg-[#17100A]" style={{ clipPath: 'polygon(14% 0%, 86% 0%, 100% 14%, 100% 86%, 86% 100%, 14% 100%, 0% 86%, 0% 14%)' }}>
              <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
            </div>
          </div>

          <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} & ${bride}`} editableText controls={subElementControls}>
            {({ text, color }) => (
              <h1 style={color ? { color } : undefined} className={`mt-6 font-serif font-semibold tracking-wider text-[#FAF0D7] ${isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'}`}>
                {text}
              </h1>
            )}
          </EditableSlot>
          <div className={`mt-4 grid grid-cols-1 gap-3 border-t border-[#C5A059]/35 pt-4 text-[11px] text-[#E5C158] ${isMobileFrame ? '' : 'sm:grid-cols-2'}`}>
            <div className="min-w-0">
              <p className="text-[9px] uppercase tracking-[0.22em] text-[#B89B6A]">Thời gian</p>
              <p className="mt-0.5 break-words font-semibold">{card.weddingTimeDisplay} • {card.weddingDateDisplay}</p>
            </div>
            <div className="min-w-0 border-t border-[#C5A059]/30 pt-3 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
              <p className="text-[9px] uppercase tracking-[0.22em] text-[#B89B6A]">Địa điểm</p>
              <p className="mt-0.5 break-words font-semibold leading-snug">{primaryVenue || card.groom.familyAddress}</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 6. ARCH IVORY — Neo-Classical Marble Cathedral Archway with Floating Ivory Ribbon Banner
  if (layout === 'arch-ivory') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-16 pt-16 text-center text-[#2E2722] sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-lg">
          {freeWatermark}
          <EditableSlot slotId="hero-kicker" label="Tiêu đề Thánh Đường" defaultText="TOGETHER FOREVER • TRÂN TRỌNG KÍNH MỜI" editableText controls={subElementControls}>
            {({ text, color }) => (
              <p style={color ? { color } : undefined} className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#9A8568]">
                {text}
              </p>
            )}
          </EditableSlot>

          {/* Tall Cathedral Double-Rim Arch */}
          <div className="relative mx-auto mt-6 max-w-[300px] sm:max-w-[350px]">
            <div className="rounded-t-[190px] rounded-b-lg border border-[#D8CBB8] bg-white p-3 shadow-[0_24px_60px_rgba(46,39,34,0.1)]">
              <div className="aspect-[3/4.1] overflow-hidden rounded-t-[178px] rounded-b-sm">
                <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
              </div>
            </div>
            {/* Floating Ivory Ribbon Nameplate Overlapping Bottom of Arch */}
            <div className="relative z-10 mx-4 -mt-12 rounded-xl border border-[#D8CBB8] bg-[#FFFDF9]/96 px-5 py-4 shadow-xl backdrop-blur-xs">
              <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} & ${bride}`} editableText controls={subElementControls}>
                {({ text, color }) => (
                  <h1 style={{ fontFamily: '"Playfair Display", Georgia, serif', ...(color ? { color } : {}) }} className={`italic text-[#2C2420] ${isMobileFrame ? 'text-2xl' : 'text-2xl sm:text-3xl md:text-4xl'}`}>
                    {text}
                  </h1>
                )}
              </EditableSlot>
              <EditableSlot slotId="hero-date" label="Ngày cưới" defaultText={`${card.weddingDateDisplay} • ${card.weddingTimeDisplay}`} editableText controls={subElementControls}>
                {({ text, color }) => (
                  <p style={color ? { color } : undefined} className="mt-1.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#8F7A5D]">
                    {text}
                  </p>
                )}
              </EditableSlot>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 7. POLAROID EDITORIAL — Kinfolk Tactile Collage Desk with Washi-Taped Polaroid Stack
  if (layout === 'polaroid-editorial') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-16 pt-16 text-[#23201D] sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-2xl text-center">
          {freeWatermark}
          <EditableSlot slotId="hero-kicker" label="Nhãn Polaroid" defaultText="INSTANT LOVE ARCHIVE • KINFOLK STORY" editableText controls={subElementControls}>
            {({ text, color }) => (
              <p style={color ? { color } : undefined} className="font-mono text-[10px] font-bold uppercase tracking-[0.28em] text-[#7A7267]">
                {text}
              </p>
            )}
          </EditableSlot>

          {/* 3-Card Washi-Taped Polaroid Collage */}
          <div className="relative mx-auto mt-8 flex max-w-lg items-center justify-center">
            <div className={`hidden aspect-[4/5] w-36 -rotate-12 overflow-hidden bg-white p-2 pb-7 shadow-lg ${isMobileFrame ? '' : 'sm:block'}`}>
              <img src={secondaryPhoto} alt="Kỷ niệm 1" className="h-full w-full object-cover" />
            </div>
            <div className="relative z-20 -mx-4 w-[270px] -rotate-2 bg-white p-3 pb-10 shadow-[0_24px_55px_rgba(0,0,0,0.18)] sm:w-[310px]">
              {/* Translucent Washi Tape Strip */}
              <span className="pointer-events-none absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-2 bg-[#DFD3BE]/85 shadow-xs" />
              <div className="aspect-[4/4.3] w-full overflow-hidden bg-[#F5F2EC]">
                <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
              </div>
              <EditableSlot slotId="hero-names" label="Chữ viết tay dưới ảnh" defaultText={`${groom} & ${bride}`} editableText controls={subElementControls}>
                {({ text, color }) => (
                  <h1 style={{ fontFamily: '"Dancing Script", cursive', ...(color ? { color } : {}) }} className="mt-3 text-3xl font-bold text-[#23201D] sm:text-4xl">
                    {text}
                  </h1>
                )}
              </EditableSlot>
              <EditableSlot slotId="hero-date" label="Ngày ghi chú" defaultText={card.weddingDateDisplay} editableText controls={subElementControls}>
                {({ text, color }) => (
                  <p style={color ? { color } : undefined} className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#7A7267]">
                    {text}
                  </p>
                )}
              </EditableSlot>
            </div>
            <div className={`hidden aspect-[4/5] w-36 rotate-12 overflow-hidden bg-white p-2 pb-7 shadow-lg ${isMobileFrame ? '' : 'sm:block'}`}>
              <img src={tertiaryPhoto} alt="Kỷ niệm 2" className="h-full w-full object-cover" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 8. CALLIGRAPHY CRIMSON — Vertical Hanging Silk Banner (Trướng Cưới Thư Pháp)
  if (layout === 'calligraphy-crimson') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-16 pt-16 text-[#6B121A] sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-2xl">
          {freeWatermark}
          <div className={`grid items-stretch gap-5 overflow-hidden rounded-2xl border border-[#9B1C26]/35 bg-white/30 shadow-lg backdrop-blur-[6px] ${isMobileFrame ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-12'}`}>
            {/* Left Vertical Calligraphy Banner Strip */}
            <div className={`flex flex-col items-center justify-between bg-gradient-to-b from-[#8E1620] to-[#630D14] px-5 py-8 text-center text-[#FBE8C8] ${isMobileFrame ? '' : 'sm:col-span-5'}`}>
              <span className="rounded-sm border border-[#F2D68A]/70 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.28em] text-[#F2D68A]">
                THƯ PHÁP HỶ SỰ
              </span>
              <div className="my-6">
                <EditableSlot slotId="hero-groom" label="Tên chú rể" defaultText={groom} editableText controls={subElementControls}>
                  {({ text, color }) => (
                    <h1 style={{ fontFamily: '"Great Vibes", "Dancing Script", cursive', ...(color ? { color } : {}) }} className="text-4xl leading-tight text-[#FFF7E8] sm:text-5xl">
                      {text}
                    </h1>
                  )}
                </EditableSlot>
                <span className="my-2 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F2D68A] font-serif text-sm text-[#F2D68A]">
                  囍
                </span>
                <EditableSlot slotId="hero-bride" label="Tên cô dâu" defaultText={bride} editableText controls={subElementControls}>
                  {({ text, color }) => (
                    <h2 style={{ fontFamily: '"Great Vibes", "Dancing Script", cursive', ...(color ? { color } : {}) }} className="text-4xl leading-tight text-[#FFF7E8] sm:text-5xl">
                      {text}
                    </h2>
                  )}
                </EditableSlot>
              </div>
              <EditableSlot slotId="hero-date" label="Ngày cưới" defaultText={card.weddingDateDisplay} editableText controls={subElementControls}>
                {({ text, color }) => (
                  <p style={color ? { color } : undefined} className="border-t border-[#F2D68A]/40 pt-3 text-[11px] font-semibold tracking-[0.18em] text-[#F2D68A]">
                    {text}
                  </p>
                )}
              </EditableSlot>
            </div>

            {/* Right Framed Couple Portrait & Seal */}
            <div className={`relative flex flex-col justify-between p-4 ${isMobileFrame ? '' : 'sm:col-span-7 sm:p-5'}`}>
              <div className="aspect-[4/4.6] w-full overflow-hidden rounded-xl border border-[#E6C7B8]">
                <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
              </div>
              <p className="mt-3 text-center text-xs italic text-[#8C4A50]">
                “Trăm năm tình viên mãn — Bạc đầu nghĩa phu thê”
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 9. SAGE LOTUS — Pressed-Paper Oval Cameo Window Framed by Soft Botanical Mist
  if (layout === 'sage-lotus') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-16 pt-16 text-center text-[#2B4031] sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-lg rounded-[36px] border border-[#C6D6C5]/75 bg-white/30 px-6 py-9 shadow-[0_18px_45px_rgba(43,64,49,0.1)] backdrop-blur-[6px] sm:px-10 sm:py-11">
          {freeWatermark}
          <EditableSlot slotId="hero-kicker" label="Tiêu đề Sen Xanh" defaultText="BOTANICAL LOTUS • SAVE THE DATE" editableText controls={subElementControls}>
            {({ text, color }) => (
              <p style={color ? { color } : undefined} className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#5B7A63]">
                {text}
              </p>
            )}
          </EditableSlot>

          {/* Oval Cameo Portrait Frame */}
          <div className="mx-auto mt-6 w-[230px] rounded-full border-2 border-dashed border-[#8EA894] p-2.5 sm:w-[270px]">
            <div className="aspect-[4/5] w-full overflow-hidden rounded-full shadow-lg">
              <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
            </div>
          </div>

          <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} & ${bride}`} editableText controls={subElementControls}>
            {({ text, color }) => (
              <h1 style={{ fontFamily: '"Playfair Display", Georgia, serif', ...(color ? { color } : {}) }} className={`mt-6 italic text-[#233829] ${isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'}`}>
                {text}
              </h1>
            )}
          </EditableSlot>
          <EditableSlot slotId="hero-date" label="Ngày giờ cưới" defaultText={`${card.weddingDateDisplay} • ${card.weddingTimeDisplay}`} editableText controls={subElementControls}>
            {({ text, color }) => (
              <p style={color ? { color } : undefined} className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#EDF3EC] px-4 py-1 text-xs font-semibold text-[#3C5C45]">
                <Sparkles className="h-3.5 w-3.5" /> {text}
              </p>
            )}
          </EditableSlot>
        </div>
      </section>
    );
  }

  // 10. CALLIGRAPHY EMERALD — Deep Emerald Velvet Jewelry Frame + Diamond Bevel Portrait
  if (layout === 'calligraphy-emerald') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#0E2F26]/72 via-[#133C31]/44 to-transparent px-4 pb-16 pt-16 text-center text-[#F4EFE4] sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-lg rounded-3xl border border-[#D4B675]/45 bg-[#0D2B23]/42 px-6 py-9 shadow-xl backdrop-blur-[6px] sm:px-10">
          {freeWatermark}
          <EditableSlot slotId="hero-kicker" label="Tiêu đề Lục Bảo" defaultText="EMERALD COUTURE • WEDDING INVITATION" editableText controls={subElementControls}>
            {({ text, color }) => (
              <p style={color ? { color } : undefined} className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#E3C888]">
                {text}
              </p>
            )}
          </EditableSlot>

          {/* Beveled Diamond Portrait Window */}
          <div className="relative mx-auto my-8 flex h-[240px] w-[240px] items-center justify-center sm:h-[280px] sm:w-[280px]">
            <div className="absolute inset-2 rotate-45 rounded-2xl border-2 border-[#D4B675]/80" />
            <div className="relative h-[205px] w-[205px] rotate-45 overflow-hidden rounded-2xl border-2 border-[#F5E0A8] shadow-2xl sm:h-[240px] sm:w-[240px]">
              <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full -rotate-45 scale-[1.42] object-cover" />
            </div>
          </div>

          <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} & ${bride}`} editableText controls={subElementControls}>
            {({ text, color }) => (
              <h1 style={{ fontFamily: '"Great Vibes", "Dancing Script", cursive', ...(color ? { color } : {}) }} className="mt-4 text-3xl font-normal text-[#FAF2DE] sm:text-5xl md:text-6xl">
                {text}
              </h1>
            )}
          </EditableSlot>
          <EditableSlot slotId="hero-date" label="Ngày cưới" defaultText={`${card.weddingDateDisplay} • ${card.weddingTimeDisplay}`} editableText controls={subElementControls}>
            {({ text, color }) => (
              <p style={color ? { color } : undefined} className="mt-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#D4B675]">
                {text}
              </p>
            )}
          </EditableSlot>
        </div>
      </section>
    );
  }

  // 11. MIDNIGHT GALA — Cinema Red-Carpet Premiere Poster with Starry Spotlight
  if (layout === 'midnight-gala') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#080C18]/72 via-[#080C18]/44 to-transparent px-4 pb-16 pt-16 text-center text-[#FAF3E6] sm:px-8 sm:pt-20`}>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,rgba(226,194,117,0.22),transparent_70%)]" />
        <div className="relative z-10 mx-auto max-w-2xl">
          {freeWatermark}
          <div className="flex items-center justify-center gap-2 text-[#E5C158]">
            <Star className="h-3.5 w-3.5 fill-current" />
            <EditableSlot slotId="hero-kicker" label="Tiêu đề Gala" defaultText="THE GRAND EVENING GALA • PREMIERE" editableText controls={subElementControls}>
              {({ text, color }) => (
                <p style={color ? { color } : undefined} className="text-[10px] font-bold uppercase tracking-[0.34em]">
                  {text}
                </p>
              )}
            </EditableSlot>
            <Star className="h-3.5 w-3.5 fill-current" />
          </div>

          {/* Wide Cinema 16:10 Poster Frame */}
          <div className="relative mt-6 overflow-hidden rounded-2xl border border-[#E2C275]/55 bg-[#0F1629] shadow-[0_30px_80px_rgba(0,0,0,0.75)]">
            <div className="relative aspect-[16/11] w-full overflow-hidden">
              <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080C18] via-[#080C18]/25 to-transparent" />
            </div>
            <div className="relative -mt-14 px-6 pb-8 pt-4">
              <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} & ${bride}`} editableText controls={subElementControls}>
                {({ text, color }) => (
                  <h1 style={color ? { color } : undefined} className={`font-serif font-semibold uppercase tracking-[0.08em] text-[#FFF8E7] sm:tracking-[0.16em] ${isMobileFrame ? 'text-2xl' : 'text-2xl sm:text-4xl md:text-5xl'}`}>
                    {text}
                  </h1>
                )}
              </EditableSlot>
              <div className="mx-auto mt-4 flex max-w-md flex-wrap items-center justify-center gap-3 border-t border-[#E2C275]/35 pt-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E5C158]">
                <span>{card.weddingDateDisplay}</span>
                <span>•</span>
                <span>{card.weddingTimeDisplay}</span>
                {primaryVenue && (
                  <>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {primaryVenue}</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 12. SANTORINI ARCH — Aegean Whitewashed Dome Window + Cobalt Mediterranean Tile Accent
  return (
    <section className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#0E4D8A]/45 via-[#1C6FB8]/22 to-transparent px-4 pb-16 pt-16 text-center text-[#0F355C] sm:px-8 sm:pt-20`}>
      <div className="mx-auto max-w-lg">
        {freeWatermark}
        <EditableSlot slotId="hero-kicker" label="Tiêu đề Santorini" defaultText="DESTINATION WEDDING • AEGEAN BLUE" editableText controls={subElementControls}>
          {({ text, color }) => (
            <p style={color ? { color } : undefined} className="text-[10px] font-bold uppercase tracking-[0.34em] text-[#E0F2FE]">
              {text}
            </p>
          )}
        </EditableSlot>

        {/* Whitewashed Santorini Domed Card */}
        <div className="mt-5 overflow-hidden rounded-t-[200px] rounded-b-3xl border-4 border-white bg-white shadow-[0_26px_65px_rgba(14,77,138,0.28)]">
          <div className="p-3 pb-0">
            <div className="aspect-[4/4.3] w-full overflow-hidden rounded-t-[188px]">
              <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
            </div>
          </div>
          {/* Mediterranean Tile Band */}
          <div
            className="h-3 w-full"
            style={{
              backgroundImage: 'repeating-linear-gradient(90deg, #1E5F8A 0 12px, #FFFFFF 12px 16px, #60A5FA 16px 24px, #FFFFFF 24px 28px)',
            }}
          />
          <div className="px-6 py-7">
            <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} & ${bride}`} editableText controls={subElementControls}>
              {({ text, color }) => (
                <h1 style={{ fontFamily: '"Playfair Display", Georgia, serif', ...(color ? { color } : {}) }} className={`italic text-[#0E4D8A] ${isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'}`}>
                  {text}
                </h1>
              )}
            </EditableSlot>
            <EditableSlot slotId="hero-date" label="Ngày giờ cưới" defaultText={`${card.weddingDateDisplay} • ${card.weddingTimeDisplay}`} editableText controls={subElementControls}>
              {({ text, color }) => (
                <p style={color ? { color } : undefined} className="mt-2.5 text-xs font-bold uppercase tracking-[0.22em] text-[#1E5F8A]">
                  {text}
                </p>
              )}
            </EditableSlot>
            {primaryVenue && <p className="mt-1 text-xs text-[#5A7A99]">{primaryVenue}</p>}
          </div>
        </div>
      </div>
    </section>
  );
};
