import React from 'react';
import { Coffee, Compass, Film, Heart, Sparkles, Star } from 'lucide-react';
import { TemplateCoverLayout, WeddingCardData } from '../types/wedding';
import { EditableSlot, SubElementControls } from './EditableSlot';

export type EditorialBespokeLayout =
  | 'newspaper-vogue'
  | 'wax-seal-kraft'
  | 'window-frame-cream'
  | 'terracotta-boho'
  | 'lavender-blush'
  | 'double-happiness-ivory'
  | 'split-vertical-noir'
  | 'ribbon-champagne'
  | 'golden-circle-velvet'
  | 'tropical-palm'
  | 'film-strip-retro'
  | 'royal-blue-silver'
  | 'peach-blossom-tet'
  | 'coffee-espresso'
  | 'glass-blur-modern';

export const EDITORIAL_BESPOKE_LAYOUTS = new Set<TemplateCoverLayout>([
  'newspaper-vogue',
  'wax-seal-kraft',
  'window-frame-cream',
  'terracotta-boho',
  'lavender-blush',
  'double-happiness-ivory',
  'split-vertical-noir',
  'ribbon-champagne',
  'golden-circle-velvet',
  'tropical-palm',
  'film-strip-retro',
  'royal-blue-silver',
  'peach-blossom-tet',
  'coffee-espresso',
  'glass-blur-modern',
]);

interface EditorialBespokeHeroProps {
  layout: EditorialBespokeLayout;
  card: WeddingCardData;
  topOffset: string;
  isMobileFrame: boolean;
  freeWatermark: React.ReactNode;
  subElementControls?: SubElementControls;
}

export const EditorialBespokeHero: React.FC<EditorialBespokeHeroProps> = ({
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

  // 1. NEWSPAPER VOGUE — Authentic Broadsheet Front Page
  if (layout === 'newspaper-vogue') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-3 pb-14 pt-14 text-[#161513] sm:px-6 sm:pt-18`}>
        <div className="mx-auto max-w-2xl border-y-4 border-double border-[#161513]/75 bg-[#FAF8F3]/32 px-4 py-6 shadow-lg backdrop-blur-[6px] sm:px-8 sm:py-8">
          {freeWatermark}
          <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-[#161513] pb-2 font-mono text-[9px] uppercase tracking-wider sm:text-[9.5px] sm:tracking-widest">
            <span>VOL. 2027 • NO. 01</span>
            <span className="font-bold">SPECIAL EDITION</span>
            <span>{card.weddingTimeDisplay}</span>
          </div>
          <EditableSlot slotId="hero-kicker" label="Tên tờ báo" defaultText="THE WEDDING TIMES" editableText controls={subElementControls}>
            {({ text, color }) => (
              <p style={color ? { color } : undefined} className={`mt-2 text-center font-serif font-black tracking-[0.04em] sm:tracking-[0.08em] ${isMobileFrame ? 'text-2xl' : 'text-2xl sm:text-4xl md:text-5xl'}`}>
                {text}
              </p>
            )}
          </EditableSlot>
          <div className="mt-2 border-y-2 border-[#161513] py-1.5 text-center text-[10px] font-bold uppercase tracking-[0.26em]">
            {card.weddingDateDisplay} • {primaryVenue || 'CHÍNH THỨC VỀ CHUNG MỘT NHÀ'}
          </div>

          {/* Broadsheet Headline + Full Photo + 2-Column Editorial Caption */}
          <EditableSlot slotId="hero-names" label="Tiêu đề chính báo" defaultText={`${groom.toUpperCase()} & ${bride.toUpperCase()} SAY “I DO”`} editableText controls={subElementControls}>
            {({ text, color }) => (
              <h1 style={color ? { color } : undefined} className={`mt-5 text-center font-serif font-bold leading-tight ${isMobileFrame ? 'text-2xl' : 'text-2xl sm:text-3xl md:text-4xl'}`}>
                {text}
              </h1>
            )}
          </EditableSlot>
          <div className="mt-4 border border-[#161513] bg-white p-1.5">
            <div className="aspect-[16/10] w-full overflow-hidden">
              <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover grayscale-[18%] contrast-105" />
            </div>
          </div>
          <div className={`mt-4 grid grid-cols-1 gap-3 border-t border-[#161513]/30 pt-3 text-left text-xs leading-relaxed text-[#383530] ${isMobileFrame ? '' : 'sm:grid-cols-2'}`}>
            <p className="first-letter:float-left first-letter:mr-2 first-letter:font-serif first-letter:text-3xl first-letter:font-bold first-letter:leading-none">
              {card.loveStoryText || 'Sau hành trình dài đồng hành cùng nhau, hai gia đình trân trọng báo tin lễ thành hôn của chúng mình.'}
            </p>
            <div className="border-t border-[#161513]/20 pt-2 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest">THÔNG TIN SỰ KIỆN</p>
              <p className="mt-1 font-serif font-bold">{card.weddingDateDisplay}</p>
              <p className="text-[11px]">{primaryVenue || card.groom.familyAddress}</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 2. WAX SEAL KRAFT — Handmade Kraft Paper Mailer + Twine Ribbon + Red Wax Stamp
  if (layout === 'wax-seal-kraft') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-16 pt-16 text-center text-[#3F2E1E] sm:px-8 sm:pt-20`}>
        <div className="relative mx-auto max-w-lg rounded-sm border-2 border-dashed border-[#8D6E4C]/75 bg-[#EFE3CF]/34 p-6 shadow-lg backdrop-blur-[6px] sm:p-9">
          {/* Vintage Postage Stamp Top Right */}
          <div className="absolute right-2.5 top-2.5 flex h-11 w-10 flex-col items-center justify-center border-2 border-dotted border-[#8D6E4C] bg-[#FAF3E6] text-[7.5px] font-bold uppercase text-[#8D6E4C] sm:right-4 sm:top-4 sm:h-14 sm:w-12 sm:text-[8px]">
            <span>POST</span>
            <Heart className="my-0.5 h-3 w-3 fill-[#A42429] text-[#A42429] sm:h-3.5 sm:w-3.5" />
            <span>2027</span>
          </div>
          {freeWatermark}
          <EditableSlot slotId="hero-kicker" label="Tiêu đề giấy Kraft" defaultText="HANDMADE WITH LOVE • THƯ MỜI CƯỚI" editableText controls={subElementControls}>
            {({ text, color }) => (
              <p style={color ? { color } : undefined} className="px-10 text-[10px] font-bold uppercase tracking-[0.18em] text-[#7A5B3E] sm:px-0 sm:tracking-[0.26em]">
                {text}
              </p>
            )}
          </EditableSlot>

          {/* Twine-Wrapped Vintage Photo Card */}
          <div className="relative mx-auto mt-6 max-w-[300px] border-4 border-[#FAF5EB] bg-white shadow-lg">
            <div className="aspect-[4/4.4] w-full overflow-hidden">
              <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover sepia-[12%]" />
            </div>
            {/* Horizontal Twine Line + Red Wax Seal */}
            <div className="pointer-events-none absolute inset-x-0 bottom-6 h-0.5 bg-[#8D6E4C]/80" />
            <span className="absolute -bottom-5 left-1/2 flex h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full border-2 border-[#E6B8B8] bg-gradient-to-br from-[#B91C28] to-[#7D1119] font-serif text-sm font-bold text-white shadow-lg">
              {groom.charAt(0)}{bride.charAt(0)}
            </span>
          </div>

          <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} & ${bride}`} editableText controls={subElementControls}>
            {({ text, color }) => (
              <h1 style={{ fontFamily: '"Dancing Script", cursive', ...(color ? { color } : {}) }} className="mt-9 text-3xl font-bold text-[#3F2E1E] sm:text-5xl">
                {text}
              </h1>
            )}
          </EditableSlot>
          <EditableSlot slotId="hero-date" label="Ngày cưới" defaultText={`${card.weddingDateDisplay} • ${card.weddingTimeDisplay}`} editableText controls={subElementControls}>
            {({ text, color }) => (
              <p style={color ? { color } : undefined} className="mt-2 font-mono text-xs font-semibold tracking-[0.18em] text-[#7A5B3E]">
                {text}
              </p>
            )}
          </EditableSlot>
        </div>
      </section>
    );
  }

  // 3. WINDOW FRAME CREAM — French Mullioned Courtyard Window Opening
  if (layout === 'window-frame-cream') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-16 pt-16 text-center text-[#3D3127] sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-lg">
          {freeWatermark}
          <EditableSlot slotId="hero-kicker" label="Tiêu đề Khung Cửa Sổ" defaultText="OPEN THE WINDOW TO OUR FOREVER" editableText controls={subElementControls}>
            {({ text, color }) => (
              <p style={color ? { color } : undefined} className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#9A846A]">
                {text}
              </p>
            )}
          </EditableSlot>

          {/* Arched French Window with Mullion Crossbars */}
          <div className="relative mx-auto mt-6 max-w-[320px] rounded-t-[170px] border-[8px] border-[#EAE0D0] bg-white p-2 shadow-2xl sm:max-w-[360px]">
            <div className="relative aspect-[3/3.8] w-full overflow-hidden rounded-t-[158px]">
              <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
              {/* Subtle Window Pane Mullions */}
              <div className="pointer-events-none absolute inset-y-0 left-1/2 w-1.5 -translate-x-1/2 bg-[#F7F1E7]/70" />
              <div className="pointer-events-none absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 bg-[#F7F1E7]/70" />
            </div>
            {/* Window Sill Ledge */}
            <div className="-mx-4 mt-2 rounded-md border border-[#D8CBB8] bg-[#FFFDF9] px-5 py-4 shadow-md">
              <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} & ${bride}`} editableText controls={subElementControls}>
                {({ text, color }) => (
                  <h1 style={color ? { color } : undefined} className={`font-serif font-semibold text-[#3D3127] ${isMobileFrame ? 'text-2xl' : 'text-2xl sm:text-3xl md:text-4xl'}`}>
                    {text}
                  </h1>
                )}
              </EditableSlot>
              <EditableSlot slotId="hero-date" label="Ngày giờ" defaultText={`${card.weddingDateDisplay} • ${card.weddingTimeDisplay}`} editableText controls={subElementControls}>
                {({ text, color }) => (
                  <p style={color ? { color } : undefined} className="mt-1 text-xs font-medium tracking-[0.18em] text-[#8F785D]">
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

  // 4. TERRACOTTA BOHO — Sun-Baked Desert Clay Half-Sun Arch
  if (layout === 'terracotta-boho') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-16 pt-16 text-[#6B3222] sm:px-8 sm:pt-20`}>
        {/* Warm Terracotta Rising Sun Semi-Circle */}
        <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-[#D97757]/25" />
        <div className="relative z-10 mx-auto max-w-2xl">
          {freeWatermark}
          <div className={`grid items-center gap-6 rounded-3xl border border-[#E4C2AE]/75 bg-[#FFFBF7]/32 p-5 shadow-lg backdrop-blur-[6px] sm:p-8 ${isMobileFrame ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-12'}`}>
            <div className={`${isMobileFrame ? '' : 'sm:col-span-6'}`}>
              <div className="aspect-[4/5] w-full overflow-hidden rounded-t-full rounded-b-2xl border-4 border-[#E8B89E]">
                <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
              </div>
            </div>
            <div className={`text-center ${isMobileFrame ? '' : 'sm:col-span-6 sm:text-left'}`}>
              <EditableSlot slotId="hero-kicker" label="Tiêu đề Boho" defaultText="BOHO SUNSET • SAVE THE DATE" editableText controls={subElementControls}>
                {({ text, color }) => (
                  <p style={color ? { color } : undefined} className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#C25D3E]">
                    {text}
                  </p>
                )}
              </EditableSlot>
              <EditableSlot slotId="hero-groom" label="Tên chú rể" defaultText={groom} editableText controls={subElementControls}>
                {({ text, color }) => (
                  <h1 style={color ? { color } : undefined} className="mt-3 font-serif text-3xl font-semibold leading-tight text-[#5E2A1B] sm:text-5xl">
                    {text}
                  </h1>
                )}
              </EditableSlot>
              <span className="my-1 block font-serif text-xl italic text-[#C25D3E]">&amp;</span>
              <EditableSlot slotId="hero-bride" label="Tên cô dâu" defaultText={bride} editableText controls={subElementControls}>
                {({ text, color }) => (
                  <h2 style={color ? { color } : undefined} className="font-serif text-3xl font-semibold leading-tight text-[#5E2A1B] sm:text-5xl">
                    {text}
                  </h2>
                )}
              </EditableSlot>
              <div className={`mt-5 rounded-2xl bg-[#F9EAE0] p-3.5 text-xs font-semibold text-[#7E3A25]`}>
                <p>{card.weddingDateDisplay}</p>
                <p className="mt-0.5 opacity-80">{card.weddingTimeDisplay} • {primaryVenue || card.groom.familyAddress}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 5. LAVENDER BLUSH — Scalloped Provence Cameo & Watercolor Lavender Mist
  if (layout === 'lavender-blush') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-16 pt-16 text-center text-[#4C2F5E] sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-lg rounded-[40px] border border-[#DFC9EE]/80 bg-white/30 px-6 py-9 shadow-[0_18px_45px_rgba(76,47,94,0.1)] backdrop-blur-[6px] sm:px-10">
          {freeWatermark}
          <EditableSlot slotId="hero-kicker" label="Tiêu đề Lavender" defaultText="PROVENCE LAVENDER • ROMANTIC WEDDING" editableText controls={subElementControls}>
            {({ text, color }) => (
              <p style={color ? { color } : undefined} className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#8E62A8]">
                {text}
              </p>
            )}
          </EditableSlot>
          <div className="mx-auto mt-6 w-[250px] rounded-[46%] border-4 border-[#E8D5F5] bg-[#FAF4FD] p-2 shadow-inner sm:w-[290px]">
            <div className="aspect-[4/4.6] w-full overflow-hidden rounded-[46%]">
              <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
            </div>
          </div>
          <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} & ${bride}`} editableText controls={subElementControls}>
            {({ text, color }) => (
              <h1 style={{ fontFamily: '"Great Vibes", "Dancing Script", cursive', ...(color ? { color } : {}) }} className="mt-6 text-3xl text-[#4C2F5E] sm:text-5xl">
                {text}
              </h1>
            )}
          </EditableSlot>
          <EditableSlot slotId="hero-date" label="Ngày cưới" defaultText={`${card.weddingDateDisplay} • ${card.weddingTimeDisplay}`} editableText controls={subElementControls}>
            {({ text, color }) => (
              <p style={color ? { color } : undefined} className="mt-2 inline-block rounded-full bg-[#F3E8FA] px-4 py-1 text-xs font-semibold text-[#6F4489]">
                {text}
              </p>
            )}
          </EditableSlot>
        </div>
      </section>
    );
  }

  // 6. DOUBLE HAPPINESS IVORY — Sculptural Ivory Card with Bold Vermilion 囍 Cutout
  if (layout === 'double-happiness-ivory') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-16 pt-16 text-center text-[#2F251E] sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-xl rounded-xl border border-[#DFD2BC]/75 bg-white/28 px-6 py-10 shadow-lg backdrop-blur-[6px] sm:px-10">
          {freeWatermark}
          <div className="flex items-center justify-center gap-4">
            <span className="h-px flex-1 bg-[#B91C28]/35" />
            <span className="font-serif text-4xl font-bold text-[#B91C28]">囍</span>
            <span className="h-px flex-1 bg-[#B91C28]/35" />
          </div>
          <EditableSlot slotId="hero-kicker" label="Tiêu đề Hỷ Ngà" defaultText="LỄ THÀNH HÔN • TỐI GIẢN Á ĐÔNG" editableText controls={subElementControls}>
            {({ text, color }) => (
              <p style={color ? { color } : undefined} className="mt-2 text-[10px] font-bold uppercase tracking-[0.3em] text-[#9E1B24]">
                {text}
              </p>
            )}
          </EditableSlot>

          {/* Pill Capsule Portrait */}
          <div className="mx-auto mt-6 max-w-[260px] rounded-full border-2 border-[#B91C28]/35 p-2 sm:max-w-[295px]">
            <div className="aspect-[3/4] w-full overflow-hidden rounded-full">
              <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
            </div>
          </div>

          <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${card.groom.fullName} — ${card.bride.fullName}`} editableText controls={subElementControls}>
            {({ text, color }) => (
              <h1 style={color ? { color } : undefined} className={`mt-6 font-serif font-semibold text-[#2B221B] ${isMobileFrame ? 'text-2xl' : 'text-2xl sm:text-3xl md:text-4xl'}`}>
                {text}
              </h1>
            )}
          </EditableSlot>
          <p className="mt-2 text-xs font-bold uppercase tracking-[0.22em] text-[#B91C28]">
            {card.weddingDateDisplay} • {card.weddingTimeDisplay}
          </p>
        </div>
      </section>
    );
  }

  // 7. SPLIT VERTICAL NOIR — High-Fashion 50/50 Vertical Split (Obsidian Spine Left + Monochrome Photo Right)
  if (layout === 'split-vertical-noir') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#111111]/74 via-[#111111]/48 to-transparent text-white`}>
        <div className={`mx-auto grid max-w-5xl ${isMobileFrame ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
          {/* Left Stark Obsidian Editorial Panel */}
          <div className="flex flex-col justify-between px-6 py-14 text-left sm:px-12 sm:py-18">
            <div>
              {freeWatermark}
              <EditableSlot slotId="hero-kicker" label="Nhãn Couture Noir" defaultText="EDITION NOIR • WEDDING INVITE" editableText controls={subElementControls}>
                {({ text, color }) => (
                  <p style={color ? { color } : undefined} className="font-mono text-[10px] uppercase tracking-[0.34em] text-white/60">
                    {text}
                  </p>
                )}
              </EditableSlot>
            </div>
            <div className="my-10">
              <EditableSlot slotId="hero-groom" label="Tên chú rể" defaultText={groom.toUpperCase()} editableText controls={subElementControls}>
                {({ text, color }) => (
                  <h1 style={color ? { color } : undefined} className="font-serif text-3xl font-light tracking-[0.08em] sm:text-6xl sm:tracking-[0.14em]">
                    {text}
                  </h1>
                )}
              </EditableSlot>
              <span className="my-3 block h-px w-16 bg-white/40" />
              <EditableSlot slotId="hero-bride" label="Tên cô dâu" defaultText={bride.toUpperCase()} editableText controls={subElementControls}>
                {({ text, color }) => (
                  <h2 style={color ? { color } : undefined} className="font-serif text-3xl font-light tracking-[0.08em] sm:text-6xl sm:tracking-[0.14em]">
                    {text}
                  </h2>
                )}
              </EditableSlot>
            </div>
            <div className="border-t border-white/20 pt-4 font-mono text-xs tracking-[0.2em] text-white/80">
              <p>{card.weddingDateDisplay}</p>
              <p className="mt-1 text-white/55">{card.weddingTimeDisplay} • {primaryVenue || card.groom.familyAddress}</p>
            </div>
          </div>

          {/* Right Full-Bleed High-Contrast Portrait */}
          <div className="relative min-h-[360px] overflow-hidden md:min-h-[540px]">
            <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover grayscale-[25%]" />
          </div>
        </div>
      </section>
    );
  }

  // 8. RIBBON CHAMPAGNE — Couture Satin Ribbon Sash Tying Vertical Portrait
  if (layout === 'ribbon-champagne') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-16 pt-16 text-center text-[#3D2E20] sm:px-8 sm:pt-20`}>
        <div className="relative mx-auto max-w-lg overflow-hidden rounded-3xl border border-[#DFCBB0]/75 bg-[#FFFDF9]/30 px-6 py-10 shadow-lg backdrop-blur-[6px] sm:px-10">
          {/* Vertical Champagne Satin Ribbon Accent */}
          <div className="pointer-events-none absolute inset-y-0 left-1/2 w-12 -translate-x-1/2 bg-gradient-to-r from-[#EDE0CB]/55 via-[#F6ECDC]/85 to-[#EDE0CB]/55" />
          <div className="relative z-10">
            {freeWatermark}
            <EditableSlot slotId="hero-kicker" label="Tiêu đề Ruy-băng" defaultText="CHAMPAGNE COUTURE • SAVE THE DATE" editableText controls={subElementControls}>
              {({ text, color }) => (
                <p style={color ? { color } : undefined} className="inline-block rounded-full border border-[#D4B990] bg-white px-4 py-1 text-[10px] font-bold uppercase tracking-[0.26em] text-[#9A7A4E]">
                  {text}
                </p>
              )}
            </EditableSlot>
            <div className="mx-auto mt-6 max-w-[290px] rounded-2xl border-2 border-[#D4B990] bg-white p-2 shadow-xl">
              <div className="aspect-[4/4.6] overflow-hidden rounded-xl">
                <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
              </div>
            </div>
            {/* Satin Ribbon Bow Knot */}
            <div className="mx-auto -mt-4 inline-flex items-center gap-1 rounded-full border border-[#D4B990] bg-[#F5E8D3] px-4 py-1 text-xs font-bold text-[#7C5E35] shadow">
              🎀 {groom.charAt(0)} &amp; {bride.charAt(0)}
            </div>
            <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} & ${bride}`} editableText controls={subElementControls}>
              {({ text, color }) => (
                <h1 style={{ fontFamily: '"Playfair Display", Georgia, serif', ...(color ? { color } : {}) }} className="mt-4 text-3xl italic text-[#3D2E20] sm:text-5xl">
                  {text}
                </h1>
              )}
            </EditableSlot>
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#9A7A4E]">
              {card.weddingDateDisplay} • {card.weddingTimeDisplay}
            </p>
          </div>
        </div>
      </section>
    );
  }

  // 9. GOLDEN CIRCLE VELVET — Art-Deco Midnight Concentric Sunburst Rings
  if (layout === 'golden-circle-velvet') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#12101A]/72 via-[#12101A]/44 to-transparent px-4 pb-16 pt-16 text-center text-[#FAF3E0] sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-lg">
          {freeWatermark}
          <EditableSlot slotId="hero-kicker" label="Tiêu đề Vòng Tròn Vàng" defaultText="ART DECO VELVET • GOLDEN HALO" editableText controls={subElementControls}>
            {({ text, color }) => (
              <p style={color ? { color } : undefined} className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#E5C158] sm:tracking-[0.34em]">
                {text}
              </p>
            )}
          </EditableSlot>

          {/* Concentric Gold Halo Circles */}
          <div className="relative mx-auto mt-7 flex h-[244px] w-[244px] items-center justify-center sm:h-[320px] sm:w-[320px]">
            <span className="pointer-events-none absolute inset-0 rounded-full border border-[#E5C158]/30" />
            <span className="pointer-events-none absolute inset-3 rounded-full border border-dashed border-[#E5C158]/55" />
            <div className="relative h-[196px] w-[196px] overflow-hidden rounded-full border-4 border-[#E5C158] shadow-[0_0_50px_rgba(229,193,88,0.28)] sm:h-[264px] sm:w-[264px]">
              <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
            </div>
          </div>

          <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} & ${bride}`} editableText controls={subElementControls}>
            {({ text, color }) => (
              <h1 style={color ? { color } : undefined} className={`mt-6 font-serif font-semibold tracking-wider text-[#FFF7E0] ${isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'}`}>
                {text}
              </h1>
            )}
          </EditableSlot>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#E5C158]">
            {card.weddingDateDisplay} • {card.weddingTimeDisplay}
          </p>
        </div>
      </section>
    );
  }

  // 10. TROPICAL PALM — Resort Destination Postcard with Emerald Border & Travel Stamp
  if (layout === 'tropical-palm') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-16 pt-16 text-[#183C2E] sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-2xl overflow-hidden rounded-3xl border-[4px] border-[#1E5641]/75 bg-white/30 shadow-xl backdrop-blur-[6px]">
          <div className="relative aspect-[16/10] w-full overflow-hidden">
            <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
            <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#1E5641]/90 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#ECFDF5] backdrop-blur-xs">
              <Compass className="h-3.5 w-3.5" /> TROPICAL DESTINATION
            </div>
          </div>
          <div className="p-6 text-center sm:p-8">
            {freeWatermark}
            <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} & ${bride}`} editableText controls={subElementControls}>
              {({ text, color }) => (
                <h1 style={color ? { color } : undefined} className={`font-serif font-bold text-[#15392B] ${isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'}`}>
                  {text}
                </h1>
              )}
            </EditableSlot>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-[#2D6A4F]">
              <span className="rounded-full bg-[#E6F4EC] px-4 py-1.5">{card.weddingDateDisplay}</span>
              <span className="rounded-full bg-[#E6F4EC] px-4 py-1.5">{card.weddingTimeDisplay}</span>
            </div>
            {primaryVenue && <p className="mt-3 text-xs font-medium text-[#52796F]">{primaryVenue}</p>}
          </div>
        </div>
      </section>
    );
  }

  // 11. FILM STRIP RETRO — 35mm Analog Contact Sheet with Sprocket Holes
  if (layout === 'film-strip-retro') {
    const SprocketRow = () => (
      <div className="flex justify-between gap-2 px-3 py-2">
        {Array.from({ length: 12 }).map((_, i) => (
          <span key={i} className="h-3 w-4 rounded-[2px] bg-[#2D2A26]" />
        ))}
      </div>
    );
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#181614]/72 via-[#181614]/44 to-transparent px-3 pb-16 pt-16 text-[#F5ECE0] sm:px-6 sm:pt-20`}>
        <div className="mx-auto max-w-2xl rounded-xl border border-[#3A352E]/70 bg-[#0F0E0C]/44 shadow-xl backdrop-blur-[6px]">
          <SprocketRow />
          <div className="px-4 py-3 text-center">
            {freeWatermark}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-1 font-mono text-[10px] tracking-[0.14em] text-[#F59E0B] sm:tracking-[0.22em]">
              <span className="inline-flex items-center gap-1"><Film className="h-3.5 w-3.5" /> KODAK PORTRA 400</span>
              <span>FRAME 24A</span>
            </div>
            {/* 3-Frame Film Strip */}
            <div className={`grid grid-cols-1 gap-2.5 ${isMobileFrame ? '' : 'sm:grid-cols-12'}`}>
              <div className={`relative aspect-[16/11] overflow-hidden border border-[#3A352E] ${isMobileFrame ? '' : 'sm:col-span-8'}`}>
                <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
                <span className="absolute bottom-2 right-2.5 font-mono text-xs font-bold tracking-widest text-[#FF8A3D] drop-shadow">
                  ’27 • {card.weddingTimeDisplay}
                </span>
              </div>
              <div className={`grid grid-cols-2 gap-2.5 ${isMobileFrame ? '' : 'sm:col-span-4 sm:grid-cols-1'}`}>
                <div className="aspect-[4/3] overflow-hidden border border-[#3A352E] sm:aspect-auto">
                  <img src={secondaryPhoto} alt="Film 2" className="h-full w-full object-cover" />
                </div>
                <div className="aspect-[4/3] overflow-hidden border border-[#3A352E] sm:aspect-auto">
                  <img src={tertiaryPhoto} alt="Film 3" className="h-full w-full object-cover" />
                </div>
              </div>
            </div>
            <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} & ${bride}`} editableText controls={subElementControls}>
              {({ text, color }) => (
                <h1 style={color ? { color } : undefined} className={`mt-5 font-serif font-semibold tracking-wider text-[#FAF3E6] ${isMobileFrame ? 'text-2xl' : 'text-2xl sm:text-4xl'}`}>
                  {text}
                </h1>
              )}
            </EditableSlot>
            <p className="mt-1 font-mono text-xs uppercase tracking-[0.22em] text-[#F59E0B]">
              {card.weddingDateDisplay}
            </p>
          </div>
          <SprocketRow />
        </div>
      </section>
    );
  }

  // 12. ROYAL BLUE SILVER — Starlight Sapphire Shield & Sterling Silver Constellation
  if (layout === 'royal-blue-silver') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#0A1931]/72 via-[#12294D]/44 to-transparent px-4 pb-16 pt-16 text-center text-[#F1F5F9] sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-lg rounded-3xl border border-[#CBD5E1]/35 bg-[#0F2342]/40 px-6 py-9 shadow-xl backdrop-blur-[6px] sm:px-10">
          {freeWatermark}
          <div className="flex items-center justify-center gap-2 text-[#CBD5E1]">
            <Star className="h-3.5 w-3.5 fill-current" />
            <EditableSlot slotId="hero-kicker" label="Tiêu đề Sapphire" defaultText="ROYAL SAPPHIRE • SILVER EDITION" editableText controls={subElementControls}>
              {({ text, color }) => (
                <p style={color ? { color } : undefined} className="text-[10px] font-bold uppercase tracking-[0.32em]">
                  {text}
                </p>
              )}
            </EditableSlot>
            <Star className="h-3.5 w-3.5 fill-current" />
          </div>
          {/* Crest Shield Portrait */}
          <div className="mx-auto mt-6 w-[250px] overflow-hidden rounded-t-3xl rounded-b-[120px] border-2 border-[#E2E8F0] p-2 shadow-xl sm:w-[290px]">
            <div className="aspect-[4/4.6] w-full overflow-hidden rounded-t-2xl rounded-b-[112px]">
              <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
            </div>
          </div>
          <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} & ${bride}`} editableText controls={subElementControls}>
            {({ text, color }) => (
              <h1 style={color ? { color } : undefined} className={`mt-6 font-serif font-semibold tracking-wider text-white ${isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'}`}>
                {text}
              </h1>
            )}
          </EditableSlot>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#CBD5E1]">
            {card.weddingDateDisplay} • {card.weddingTimeDisplay}
          </p>
        </div>
      </section>
    );
  }

  // 13. PEACH BLOSSOM TET — Spring Crimson-Blush Scroll Panel
  if (layout === 'peach-blossom-tet') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-16 pt-16 text-center text-[#7E162B] sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-lg rounded-3xl border border-[#E11D48]/35 bg-white/30 px-6 py-9 shadow-lg backdrop-blur-[6px] sm:px-10">
          {freeWatermark}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE4EA] px-4 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-[#BE123C]">
            🌸 XUÂN HỶ ĐOÀN VIÊN
          </span>
          <div className="mx-auto mt-6 max-w-[290px] rounded-2xl border-2 border-[#FDA4AF] bg-[#FFF5F7] p-2.5 shadow-md">
            <div className="aspect-[4/4.5] overflow-hidden rounded-xl">
              <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
            </div>
          </div>
          <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} ♥ ${bride}`} editableText controls={subElementControls}>
            {({ text, color }) => (
              <h1 style={{ fontFamily: '"Dancing Script", cursive', ...(color ? { color } : {}) }} className="mt-5 text-3xl font-bold text-[#9F1239] sm:text-5xl">
                {text}
              </h1>
            )}
          </EditableSlot>
          <p className="mt-2 text-xs font-bold uppercase tracking-[0.2em] text-[#BE123C]">
            {card.weddingDateDisplay} • {card.weddingTimeDisplay}
          </p>
          {card.lunarDateDisplay && <p className="mt-1 text-[11px] italic text-[#9F5566]">({card.lunarDateDisplay})</p>}
        </div>
      </section>
    );
  }

  // 14. COFFEE ESPRESSO — Artisan Roastery Menu Card
  if (layout === 'coffee-espresso') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#2E1E14]/72 via-[#2E1E14]/44 to-transparent px-4 pb-16 pt-16 text-[#F5EAD9] sm:px-8 sm:pt-20`}>
        <div className="mx-auto max-w-xl rounded-2xl border border-[#C8A27A]/45 bg-[#3B271B]/44 p-6 shadow-xl backdrop-blur-[6px] sm:p-9">
          {freeWatermark}
          <div className="flex flex-wrap items-center justify-between gap-1 border-b border-[#C8A27A]/35 pb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#DFC094] sm:tracking-[0.26em]">
            <span className="inline-flex items-center gap-1.5"><Coffee className="h-3.5 w-3.5" /> BREWED FOR LOVE</span>
            <span>EST. 2027</span>
          </div>
          <div className={`mt-6 grid items-center gap-6 ${isMobileFrame ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-12'}`}>
            <div className={isMobileFrame ? '' : 'sm:col-span-6'}>
              <div className="aspect-[4/5] overflow-hidden rounded-xl border-2 border-[#C8A27A]/70 shadow-lg">
                <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="h-full w-full object-cover" />
              </div>
            </div>
            <div className={`text-center ${isMobileFrame ? '' : 'sm:col-span-6 sm:text-left'}`}>
              <p className="text-[10px] uppercase tracking-[0.26em] text-[#C8A27A]">Warm Espresso Blend</p>
              <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} & ${bride}`} editableText controls={subElementControls}>
                {({ text, color }) => (
                  <h1 style={color ? { color } : undefined} className="mt-2 font-serif text-3xl font-semibold text-[#FAF3E6] sm:text-4xl">
                    {text}
                  </h1>
                )}
              </EditableSlot>
              <div className="mt-4 space-y-1 border-t border-[#C8A27A]/30 pt-3 text-xs text-[#E8D5BD]">
                <p className="font-semibold">{card.weddingDateDisplay}</p>
                <p>{card.weddingTimeDisplay} • {primaryVenue || card.groom.familyAddress}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 15. GLASS BLUR MODERN — Translucent Frosted Acrylic Floating Card Over Full-Bleed Backdrop
  return (
    <section className={`relative ${topOffset} flex min-h-[540px] items-center justify-center overflow-hidden px-4 pb-16 pt-16 text-center text-white sm:min-h-[620px] sm:px-8 sm:pt-20`}>
      <img src={card.heroPhotoUrl} data-image-asset="hero" style={photoStyle} alt={`${groom} & ${bride}`} className="absolute inset-0 h-full w-full object-cover" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-black/20 to-black/55" />
      <div className="relative z-10 mx-auto w-full max-w-md rounded-3xl border border-white/40 bg-white/18 px-6 py-9 shadow-[0_28px_70px_rgba(0,0,0,0.35)] backdrop-blur-md sm:px-10">
        {freeWatermark}
        <EditableSlot slotId="hero-kicker" label="Tiêu đề Hiện Đại" defaultText="MODERN GLASS • WEDDING INVITATION" editableText controls={subElementControls}>
          {({ text, color }) => (
            <p style={color ? { color } : undefined} className="inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-white/15 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.26em]">
              <Sparkles className="h-3 w-3" /> {text}
            </p>
          )}
        </EditableSlot>
        <EditableSlot slotId="hero-names" label="Tên cặp đôi" defaultText={`${groom} & ${bride}`} editableText controls={subElementControls}>
          {({ text, color }) => (
            <h1 style={color ? { color } : undefined} className={`mt-5 font-serif font-semibold tracking-wide text-white drop-shadow ${isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'}`}>
              {text}
            </h1>
          )}
        </EditableSlot>
        <div className="mx-auto my-4 h-px w-20 bg-white/55" />
        <EditableSlot slotId="hero-date" label="Ngày giờ cưới" defaultText={`${card.weddingDateDisplay} • ${card.weddingTimeDisplay}`} editableText controls={subElementControls}>
          {({ text, color }) => (
            <p style={color ? { color } : undefined} className="text-xs font-semibold uppercase tracking-[0.22em] text-white/95">
              {text}
            </p>
          )}
        </EditableSlot>
        {primaryVenue && <p className="mt-1.5 text-xs text-white/85">{primaryVenue}</p>}
      </div>
    </section>
  );
};
