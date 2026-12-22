import React from 'react';
import { VN_TRADITIONAL_TEMPLATE_ITEMS } from '../data/vietnameseTraditionalTemplates';
import { TemplateCoverLayout, WeddingCardData } from '../types/wedding';
import { EditableSlot, SubElementControls } from './EditableSlot';
import {
  GoldSilkTassel,
  IvorySilkRibbonDivider,
  PearlWaxSeal,
} from './FlatLayStationeryProps';
import { SmartCoupleNames } from './SmartCoupleNames';

export type VnTraditionalLayout =
  | 'vn-trau-cau-xanh'
  | 'vn-sen-hong-thuan-viet'
  | 'vn-ao-dai-do-son'
  | 'vn-tre-ngoc-lang-que'
  | 'vn-hoa-mai-nam-bo'
  | 'vn-dong-son-lac-viet'
  | 'vn-cung-dinh-hue'
  | 'vn-long-phung-son-mai'
  | 'vn-den-long-hoi-an'
  | 'vn-cuon-thu-hoang-gia'
  | 'vn-vu-quy-hoa-hong'
  | 'vn-hoa-xanh-navy'
  | 'vn-do-hong-gap-ba'
  | 'vn-canh-luon-tinh-khoi'
  | 'vn-hoa-mau-don-vuon-xuan'
  | 'vn-bach-hop-khung-vang'
  | 'vn-duyen-tram-nam'
  | 'vn-cam-thach-hoang-kim'
  | 'vn-giay-moc-toi-gian'
  | 'vn-vuon-hoa-hong-phai'
  | 'vn-khuynh-diep-suong-mai'
  | 'vn-nang-som-champagne'
  | 'vn-suong-tim-oai-huong'
  | 'vn-thanh-am-xanh-su'
  | 'vn-hoang-gia-do-ruou'
  | 'vn-luc-bao-vang-dong'
  | 'vn-hong-dao-anh-nhu'
  | 'vn-phong-cach-don-gian'
  | 'vn-hien-dai-ky-uc-film'
  | 'vn-hien-dai-bo-bien-xanh'
  | 'vn-hien-dai-dia-than-tinh-yeu'
  | 'vn-kinh-mo-suong-hong'
  | 'vn-kinh-mo-rung-thong'
  | 'vn-kinh-mo-hoang-hon'
  | 'vn-thu-tinh-hoa-sao'
  | 'vn-ngoi-nha-ren-hong'
  | 'vn-doi-thien-nga-rococo'
  | 'vn-vuon-hong-nhung-co-dien'
  | 'vn-khung-truc-hoa-dao'
  | 'vn-giay-mau-nuoc-suong-mai'
  | 'vn-vom-da-dia-trung-hai'
  | 'vn-cong-hoa-trang-bau-troi'
  | 'vn-lua-trang-hoa-bi'
  | 'vn-thiep-giay-lua-ngoc-trai';

const VN_LAYOUT_SET = new Set<TemplateCoverLayout>([
  'vn-trau-cau-xanh',
  'vn-sen-hong-thuan-viet',
  'vn-ao-dai-do-son',
  'vn-tre-ngoc-lang-que',
  'vn-hoa-mai-nam-bo',
  'vn-dong-son-lac-viet',
  'vn-cung-dinh-hue',
  'vn-long-phung-son-mai',
  'vn-den-long-hoi-an',
  'vn-cuon-thu-hoang-gia',
  'vn-vu-quy-hoa-hong',
  'vn-hoa-xanh-navy',
  'vn-do-hong-gap-ba',
  'vn-canh-luon-tinh-khoi',
  'vn-hoa-mau-don-vuon-xuan',
  'vn-bach-hop-khung-vang',
  'vn-duyen-tram-nam',
  'vn-cam-thach-hoang-kim',
  'vn-giay-moc-toi-gian',
  'vn-vuon-hoa-hong-phai',
  'vn-khuynh-diep-suong-mai',
  'vn-nang-som-champagne',
  'vn-suong-tim-oai-huong',
  'vn-thanh-am-xanh-su',
  'vn-hoang-gia-do-ruou',
  'vn-luc-bao-vang-dong',
  'vn-hong-dao-anh-nhu',
  'vn-phong-cach-don-gian',
  'vn-hien-dai-ky-uc-film',
  'vn-hien-dai-bo-bien-xanh',
  'vn-hien-dai-dia-than-tinh-yeu',
  'vn-kinh-mo-suong-hong',
  'vn-kinh-mo-rung-thong',
  'vn-kinh-mo-hoang-hon',
  'vn-thu-tinh-hoa-sao',
  'vn-ngoi-nha-ren-hong',
  'vn-doi-thien-nga-rococo',
  'vn-vuon-hong-nhung-co-dien',
  'vn-khung-truc-hoa-dao',
  'vn-giay-mau-nuoc-suong-mai',
  'vn-vom-da-dia-trung-hai',
  'vn-cong-hoa-trang-bau-troi',
  'vn-lua-trang-hoa-bi',
  'vn-thiep-giay-lua-ngoc-trai',
]);

export function resolveVnTraditionalHeroLayout(card: WeddingCardData): VnTraditionalLayout | null {
  const matched = VN_TRADITIONAL_TEMPLATE_ITEMS.find(
    (tpl) => tpl.name === card.templateName || tpl.slug === card.slug
  );
  if (matched && VN_LAYOUT_SET.has(matched.coverLayout)) {
    return matched.coverLayout as VnTraditionalLayout;
  }
  return null;
}

interface VietnameseTraditionalHeroProps {
  layout: VnTraditionalLayout;
  card: WeddingCardData;
  topOffset: string;
  isMobileFrame: boolean;
  freeWatermark: React.ReactNode;
  subElementControls?: SubElementControls;
}

export const VietnameseTraditionalHero: React.FC<VietnameseTraditionalHeroProps> = ({
  layout,
  card,
  topOffset,
  isMobileFrame,
  freeWatermark,
  subElementControls,
}) => {
  const groom = card.groom.shortName || card.groom.fullName;
  const bride = card.bride.shortName || card.bride.fullName;
  const heroFocalPoint = card.customDesign?.heroImageFocalPoint || { x: 50, y: 50 };
  const photoStyle: React.CSSProperties = {
    objectPosition: `${heroFocalPoint.x}% ${heroFocalPoint.y}%`,
  };
  const secondPhoto = card.gallery?.[1] || card.bride.avatarUrl || card.heroPhotoUrl;
  const parsedHeroDate = new Date(card.targetIsoDate);
  const heroDateObj = !Number.isNaN(parsedHeroDate.getTime())
    ? parsedHeroDate
    : new Date('2026-09-19T18:00:00+07:00');
  const heroDay = String(heroDateObj.getDate()).padStart(2, '0');
  const heroMonth = String(heroDateObj.getMonth() + 1).padStart(2, '0');
  const heroYear = heroDateObj.getFullYear();
  const heroWeekdays = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const heroWeekday = heroWeekdays[heroDateObj.getDay()];

  // FLAT-LAY COUTURE. THIỆP GIẤY LỤA NGỌC TRAI — FLAT-LAY HOA TRẮNG & PHONG BÌ MỞ SÁP NGỌC TRAI
  if (layout === 'vn-thiep-giay-lua-ngoc-trai') {
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];
    const timeShort =
      (card.weddingTimeDisplay || '15:30').match(/\d{1,2}:\d{2}/)?.[0] ||
      card.weddingTimeDisplay ||
      '15:30';
    const thirdPhoto = card.gallery?.[2] || secondPhoto;

    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-3 pb-8 pt-6 text-[#242220] sm:px-6 sm:pb-12 sm:pt-10`}>
        <div className={`relative mx-auto ${isMobileFrame ? 'max-w-[390px]' : 'max-w-[600px]'}`}>
          {/* LAYER 1: TOP OPEN FLAT-LAY ENVELOPE WITH BOTANICAL LINER, PEEKING POLAROID & OVAL TASSEL TAG */}
          <div className="relative mx-auto w-[92%] max-w-[460px] pt-8 sm:pt-12">
            {/* Open Triangular Botanical Envelope Flap */}
            <div
              aria-hidden="true"
              style={{
                clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
                background: 'linear-gradient(180deg, #FBF9F5 0%, #EFECE5 100%)',
              }}
              className="relative mx-auto h-24 w-full overflow-hidden border-t border-[#E6E0D7] shadow-xs sm:h-32"
            >
              <img
                src="/images/covers/floral-nordic-sage.webp"
                alt=""
                className="pointer-events-none absolute left-1/2 top-2 w-[72%] -translate-x-1/2 rotate-90 opacity-75"
              />
            </div>

            {/* Peeking Tilted Couple Polaroid Inside Open Envelope */}
            <div className="hero-image-frame absolute left-[8%] top-12 z-10 w-[40%] -rotate-[6deg] rounded-[3px] border border-[#EAE4DC] bg-white p-1.5 pb-4 shadow-[0_14px_28px_-10px_rgba(36,32,26,0.22)] sm:top-16">
              <div className="aspect-[4/3.6] w-full overflow-hidden bg-[#F1EEE9]">
                <img
                  src={card.heroPhotoUrl}
                  alt={`${groom} & ${bride}`}
                  data-image-asset="hero"
                  style={photoStyle}
                  className="wedding-photo-vivid h-full w-full object-cover"
                />
              </div>
            </div>

            {/* Floating Oval Ivory Tag ("CÙNG NHAU LÀ NƠI ĐẸP NHẤT") + Gold Silk Tassel */}
            <div className="absolute right-[2%] top-10 z-20 flex flex-col items-center sm:top-14">
              <div className="flex h-32 w-26 flex-col items-center justify-center rounded-[999px] border border-[#E5DFD6] bg-[#FAF8F4] px-3 text-center shadow-[0_14px_28px_-10px_rgba(36,32,26,0.18)] ring-1 ring-inset ring-white sm:h-38 sm:w-30">
                <span className="text-[7px] font-medium uppercase tracking-[0.22em] text-[#5D564E] sm:text-[8px]">
                  CÙNG NHAU LÀ
                </span>
                <span
                  style={{ fontFamily: '"Great Vibes", cursive' }}
                  className="my-0.5 text-lg leading-none text-[#242220] sm:text-xl"
                >
                  nơi đẹp nhất
                </span>
                <span className="text-[7px] font-medium uppercase tracking-[0.22em] text-[#5D564E] sm:text-[8px]">
                  TRỌN ĐỜI NÀY
                </span>
              </div>
              <GoldSilkTassel className="-mt-3.5 h-14 w-5 sm:h-16 sm:w-6" />
            </div>

            {/* Envelope Pocket Body Base */}
            <div className="relative z-0 h-20 w-full rounded-b-[4px] border border-[#E7E2D9] bg-gradient-to-b from-[#FAF8F4] to-[#F1EDE6] shadow-[0_18px_36px_-16px_rgba(36,32,26,0.2)] sm:h-24" />
          </div>

          {/* LAYER 2: MAIN ARCHED EMBOSSED WHITE PAPER INVITATION CARD + OVERLAPPING POLAROIDS */}
          <div className="relative z-10 -mt-10 flex items-start justify-center sm:-mt-12">
            {/* Main Arched White Card (Left-Weighted on Wide View for Overlapping Polaroids!) */}
            <div className="relative w-[84%] max-w-[380px] -translate-x-4 rounded-t-[999px] rounded-b-[10px] border border-[#E9E4DC] bg-white p-2.5 shadow-[0_24px_54px_-18px_rgba(36,32,26,0.22)] sm:w-[76%] sm:-translate-x-8 sm:p-3">
              {/* White Rose & Sage Botanical Cluster Draping Top-Left Edge */}
              <img
                src="/images/covers/floral-nordic-sage.webp"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -left-8 -top-6 z-20 w-32 rotate-[-12deg] drop-shadow-[0_10px_14px_rgba(36,32,26,0.12)] sm:-left-10 sm:w-40"
              />

              {/* Debossed Double Hairline Inner Frame */}
              <div className="relative flex flex-col items-center rounded-t-[999px] rounded-b-[6px] border border-[#EBE6DE] bg-[#FFFEFC] px-5 pb-9 pt-16 text-center sm:px-8 sm:pb-11 sm:pt-20">
                <p className="text-[9.5px] font-medium uppercase tracking-[0.28em] text-[#6B645C] sm:text-[10.5px]">
                  LỄ THÀNH HÔN CỦA
                </p>

                <div className="mt-4 flex w-full flex-col items-center">
                  <EditableSlot
                    slotId="hero-groom"
                    label="Tên chú rể"
                    defaultText={groom}
                    editableText
                    controls={subElementControls}
                  >
                    {({ text, color }) => (
                      <h1
                        style={{
                          fontFamily: '"Great Vibes", "Cormorant Garamond", cursive',
                          color: color || '#1F1D1B',
                        }}
                        className="max-w-full break-words px-2 text-[2.45rem] leading-[1.06] sm:text-[3.1rem]"
                      >
                        {text}
                      </h1>
                    )}
                  </EditableSlot>
                  <span
                    style={{ fontFamily: '"Great Vibes", cursive' }}
                    className="my-0.5 text-xl text-[#6A635B] sm:text-2xl"
                  >
                    &amp;
                  </span>
                  <EditableSlot
                    slotId="hero-bride"
                    label="Tên cô dâu"
                    defaultText={bride}
                    editableText
                    controls={subElementControls}
                  >
                    {({ text, color }) => (
                      <h2
                        style={{
                          fontFamily: '"Great Vibes", "Cormorant Garamond", cursive',
                          color: color || '#1F1D1B',
                        }}
                        className="max-w-full break-words px-2 text-[2.45rem] leading-[1.06] sm:text-[3.1rem]"
                      >
                        {text}
                      </h2>
                    )}
                  </EditableSlot>
                </div>

                {/* Crisp Uppercase Geometric Date, Time & Venue */}
                <EditableSlot
                  slotId="hero-date"
                  label="Ngày giờ cưới"
                  defaultText={`${heroDay} THÁNG ${heroMonth}, ${heroYear}`}
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color }) => (
                    <p
                      style={color ? { color } : undefined}
                      className="mt-6 text-xs font-medium uppercase tracking-[0.24em] text-[#242220] sm:text-[13px]"
                    >
                      {text}
                    </p>
                  )}
                </EditableSlot>
                <p className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#6E675E]">
                  LÚC {timeShort} · {heroWeekday}
                </p>

                {primaryEvent && (
                  <EditableSlot
                    slotId="hero-venue"
                    label="Địa điểm"
                    defaultText={primaryEvent.venueName}
                    editableText
                    controls={subElementControls}
                  >
                    {({ text, color }) => (
                      <p
                        style={color ? { color } : undefined}
                        className="mt-4 max-w-full break-words text-[10px] font-medium uppercase leading-relaxed tracking-[0.18em] text-[#4E4842] sm:text-[11px]"
                      >
                        {text}
                      </p>
                    )}
                  </EditableSlot>
                )}
              </div>
            </div>

            {/* Right-Side Overlapping Tilted Bridal Polaroids (Signature Video Detail!) */}
            <div className="pointer-events-none absolute right-0 top-10 z-20 flex w-[34%] max-w-[165px] flex-col gap-3 sm:right-2 sm:top-12">
              <div className="rotate-[10deg] rounded-[3px] border border-[#EAE4DC] bg-white p-1.5 pb-4 shadow-[0_14px_26px_-10px_rgba(36,32,26,0.22)]">
                <div className="aspect-[4/3.6] w-full overflow-hidden bg-[#EFECE7]">
                  <img
                    src={secondPhoto}
                    alt={`${groom} & ${bride}`}
                    className="wedding-photo-vivid h-full w-full object-cover"
                  />
                </div>
              </div>
              <div className="-rotate-[7deg] rounded-[3px] border border-[#EAE4DC] bg-white p-1.5 pb-4 shadow-[0_16px_28px_-10px_rgba(36,32,26,0.24)]">
                <div className="aspect-[4/3.8] w-full overflow-hidden bg-[#EFECE7]">
                  <img
                    src={thirdPhoto}
                    alt={`${groom} & ${bride}`}
                    className="wedding-photo-vivid h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* LAYER 3: OVAL WELCOME TAG + GOLD TASSEL + PEARL WAX SEAL + CURLING IVORY SILK RIBBON */}
          <div className="relative z-20 -mt-6 flex items-center justify-between px-4 sm:px-10">
            <div className="flex flex-col items-center">
              <div className="flex h-36 w-30 flex-col items-center justify-center rounded-[999px] border border-[#E5DFD6] bg-[#FAF8F4] px-3 text-center shadow-[0_16px_30px_-12px_rgba(36,32,26,0.2)] ring-1 ring-inset ring-white sm:h-42 sm:w-34">
                <span className="text-[7px] font-medium uppercase tracking-[0.2em] text-[#5D564E] sm:text-[8px]">
                  CHUNG VUI CÙNG
                </span>
                <span
                  style={{ fontFamily: '"Great Vibes", cursive' }}
                  className="my-1 text-xl leading-none text-[#242220] sm:text-2xl"
                >
                  khởi đầu
                </span>
                <span className="text-[7px] font-medium uppercase tracking-[0.2em] text-[#5D564E] sm:text-[8px]">
                  MÃI MÃI BÊN NHAU
                </span>
              </div>
              <GoldSilkTassel className="-mt-3.5 h-14 w-5 sm:h-16 sm:w-6" />
            </div>

            <div className="flex flex-col items-end gap-2">
              <PearlWaxSeal className="h-12 w-12 sm:h-14 sm:w-14" />
              <IvorySilkRibbonDivider className="w-40 sm:w-56" />
            </div>
          </div>

          <div className="mt-2 flex justify-center">{freeWatermark}</div>
        </div>
      </section>
    );
  }

  // ART-4. VƯỜN HỒNG NHUNG — CỔ ĐIỂN ANH QUỐC (Royal Oval Rose Medallion Hero)
  if (layout === 'vn-vuon-hong-nhung-co-dien') {
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];
    const timeShort =
      (card.weddingTimeDisplay || '11:30').match(/\d{1,2}:\d{2}/)?.[0] ||
      card.weddingTimeDisplay ||
      '11:30';
    return (
      <section className="relative bg-transparent px-1 pb-5 pt-2 text-center text-[#4A1C24]">
        <div className="mx-auto flex max-w-[420px] flex-col items-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8B1E2B]">
            TRÂN TRỌNG KÍNH MỜI
          </p>

          {/* Classical Serif Couple Names Above Portrait */}
          <div className="mt-3 flex w-full flex-col items-center">
            <EditableSlot
              slotId="hero-groom"
              label="Tên chú rể"
              defaultText={groom}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <h1
                  style={{
                    fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                    color: color || '#4A1C24',
                  }}
                  className="max-w-full break-words px-2 text-[2.25rem] font-semibold leading-[1.08] tracking-wide sm:text-[2.85rem]"
                >
                  {text}
                </h1>
              )}
            </EditableSlot>
            <span
              style={{ fontFamily: '"Great Vibes", cursive' }}
              className="my-0.5 text-2xl text-[#8B1E2B]"
            >
              &amp;
            </span>
            <EditableSlot
              slotId="hero-bride"
              label="Tên cô dâu"
              defaultText={bride}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <h2
                  style={{
                    fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                    color: color || '#4A1C24',
                  }}
                  className="max-w-full break-words px-2 text-[2.25rem] font-semibold leading-[1.08] tracking-wide sm:text-[2.85rem]"
                >
                  {text}
                </h2>
              )}
            </EditableSlot>
          </div>

          {/* Gilded English Rose Oval Cameo Portrait */}
          <div className="hero-image-frame relative mx-auto mt-5 w-[74%] max-w-[260px] rounded-[999px] border border-[#C69386] bg-[#FFFBF7]/85 p-2 shadow-[0_20px_42px_-16px_rgba(104,26,38,0.34)]">
            <div className="aspect-[3/3.9] w-full overflow-hidden rounded-[999px] border border-[#8B1E2B]/25">
              <img
                src={card.heroPhotoUrl}
                alt={`${groom} & ${bride}`}
                data-image-asset="hero"
                style={photoStyle}
                className="wedding-photo-vivid h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Classic Double-Rule Date Bar */}
          <EditableSlot
            slotId="hero-date"
            label="Ngày giờ cưới"
            defaultText={`${heroDay} · ${heroMonth} · ${heroYear}`}
            editableText
            controls={subElementControls}
          >
            {({ text, color }) => (
              <div
                style={color ? { color } : undefined}
                className="mt-5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 border-y border-[#C69386]/80 px-4 py-2 font-serif text-base font-semibold tracking-[0.16em] text-[#4A1C24]"
              >
                <span className="text-[10.5px] font-sans font-semibold uppercase tracking-[0.14em] text-[#8B1E2B]">
                  {heroWeekday}
                </span>
                <span className="text-[#C69386]">❖</span>
                <span>{text}</span>
                <span className="text-[#C69386]">❖</span>
                <span className="text-[10.5px] font-sans font-semibold text-[#8B1E2B]">
                  {timeShort}
                </span>
              </div>
            )}
          </EditableSlot>

          {primaryEvent && (
            <EditableSlot
              slotId="hero-venue"
              label="Địa điểm"
              defaultText={primaryEvent.venueName}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <p
                  style={color ? { color } : undefined}
                  className="mt-3 max-w-full break-words px-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#7D3A42]"
                >
                  {text}
                </p>
              )}
            </EditableSlot>
          )}
          <div className="mt-3.5 flex justify-center">{freeWatermark}</div>
        </div>
      </section>
    );
  }

  // ART-5. KHUNG TRÚC HOA ĐÀO — BƯỚM VÀNG NGHỆ THUẬT (Art Nouveau Editorial Portrait Hero)
  if (layout === 'vn-khung-truc-hoa-dao') {
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];
    const timeShort =
      (card.weddingTimeDisplay || '18:00').match(/\d{1,2}:\d{2}/)?.[0] ||
      card.weddingTimeDisplay ||
      '18:00';
    return (
      <section className="relative bg-transparent px-1 pb-5 pt-2 text-center text-[#4D3427]">
        <div className="mx-auto flex max-w-[420px] flex-col items-center">
          <span className="rounded-full border border-[#C69E60]/65 bg-[#FFFDF6]/80 px-3.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.26em] text-[#9E6B47]">
            SAVE THE DATE · {heroYear}
          </span>

          {/* Art Nouveau Beveled Arch Portrait */}
          <div className="hero-image-frame relative mx-auto mt-4 w-[78%] max-w-[272px] rounded-t-[140px] rounded-b-[14px] border-[1.5px] border-[#C69E60] bg-[#FFFDF8]/85 p-1.5 shadow-[0_18px_38px_-14px_rgba(128,82,52,0.28)]">
            <div className="aspect-[4/4.85] w-full overflow-hidden rounded-t-[134px] rounded-b-[10px]">
              <img
                src={card.heroPhotoUrl}
                alt={`${groom} & ${bride}`}
                data-image-asset="hero"
                style={photoStyle}
                className="wedding-photo-vivid h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Warm Peach-Gold Script Couple Names */}
          <div className="mt-5 flex w-full flex-col items-center">
            <EditableSlot
              slotId="hero-groom"
              label="Tên chú rể"
              defaultText={groom}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <h1
                  style={{
                    fontFamily: '"Great Vibes", "Playfair Display", cursive',
                    color: color || '#4D3427',
                  }}
                  className="max-w-full break-words px-3 py-0.5 text-[2.45rem] leading-[1.14] sm:text-[3rem]"
                >
                  {text}
                </h1>
              )}
            </EditableSlot>
            <div className="my-1 flex items-center gap-3">
              <span className="h-px w-8 bg-[#C69E60]/75" />
              <span className="font-serif text-base italic text-[#B96452]">&amp;</span>
              <span className="h-px w-8 bg-[#C69E60]/75" />
            </div>
            <EditableSlot
              slotId="hero-bride"
              label="Tên cô dâu"
              defaultText={bride}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <h2
                  style={{
                    fontFamily: '"Great Vibes", "Playfair Display", cursive',
                    color: color || '#4D3427',
                  }}
                  className="max-w-full break-words px-3 py-0.5 text-[2.45rem] leading-[1.14] sm:text-[3rem]"
                >
                  {text}
                </h2>
              )}
            </EditableSlot>
          </div>

          <EditableSlot
            slotId="hero-date"
            label="Ngày giờ cưới"
            defaultText={`${heroDay} . ${heroMonth} . ${heroYear}`}
            editableText
            controls={subElementControls}
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="mt-4 font-serif text-lg font-semibold tracking-[0.2em] text-[#B96452]"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          <p className="mt-1 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#7D604E]">
            {heroWeekday} · {timeShort}
          </p>

          {primaryEvent && (
            <EditableSlot
              slotId="hero-venue"
              label="Địa điểm"
              defaultText={primaryEvent.venueName}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <p
                  style={color ? { color } : undefined}
                  className="mt-2 max-w-full break-words px-2 text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#6B5041]"
                >
                  {text}
                </p>
              )}
            </EditableSlot>
          )}
          <div className="mt-3.5 flex justify-center">{freeWatermark}</div>
        </div>
      </section>
    );
  }

  // ART-6. SƯƠNG MAI MÀU NƯỚC — GIẤY KHÂU CHỈ TỐI GIẢN (Kinfolk Fine-Art Stitched Hero)
  if (layout === 'vn-giay-mau-nuoc-suong-mai') {
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];
    const timeShort =
      (card.weddingTimeDisplay || '11:00').match(/\d{1,2}:\d{2}/)?.[0] ||
      card.weddingTimeDisplay ||
      '11:00';
    return (
      <section className="relative bg-transparent px-1 pb-5 pt-3 text-center text-[#2C3E38]">
        <div className="mx-auto flex max-w-[430px] flex-col items-center">
          <div className="flex w-full items-center justify-between border-b border-dashed border-[#9BB0A7] pb-2 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#4E6E64]">
            <span>THIỆP MỜI CƯỚI</span>
            <span className="shrink-0 whitespace-nowrap">
              {heroDay}.{heroMonth}.{heroYear}
            </span>
          </div>

          {/* Airy Minimalist Fine-Art Square-Portrait Frame */}
          <div className="hero-image-frame relative mx-auto mt-5 w-[84%] max-w-[300px] overflow-hidden rounded-[6px] border border-[#C4CFC7] bg-white/85 p-2 shadow-[0_18px_38px_-18px_rgba(44,62,56,0.28)]">
            <div className="aspect-[4/4.35] w-full overflow-hidden rounded-[3px]">
              <img
                src={card.heroPhotoUrl}
                alt={`${groom} & ${bride}`}
                data-image-asset="hero"
                style={photoStyle}
                className="wedding-photo-vivid h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Crisp Editorial Serif Couple Names */}
          <div className="mt-5 flex w-full flex-col items-center">
            <EditableSlot
              slotId="hero-groom"
              label="Tên chú rể"
              defaultText={groom}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <h1
                  style={{
                    fontFamily: '"Playfair Display", Georgia, serif',
                    color: color || '#2C3E38',
                  }}
                  className="max-w-full break-words px-2 text-[2rem] font-medium italic leading-[1.14] sm:text-[2.55rem]"
                >
                  {text}
                </h1>
              )}
            </EditableSlot>
            <span className="my-1 font-serif text-sm uppercase tracking-[0.35em] text-[#6A887E]">
              — &amp; —
            </span>
            <EditableSlot
              slotId="hero-bride"
              label="Tên cô dâu"
              defaultText={bride}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <h2
                  style={{
                    fontFamily: '"Playfair Display", Georgia, serif',
                    color: color || '#2C3E38',
                  }}
                  className="max-w-full break-words px-2 text-[2rem] font-medium italic leading-[1.14] sm:text-[2.55rem]"
                >
                  {text}
                </h2>
              )}
            </EditableSlot>
          </div>

          <EditableSlot
            slotId="hero-date"
            label="Ngày giờ cưới"
            defaultText={`${timeShort} · ${heroWeekday}, ${heroDay}/${heroMonth}/${heroYear}`}
            editableText
            controls={subElementControls}
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="mt-4 border-t border-dashed border-[#9BB0A7] pt-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4E6E64]"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          {primaryEvent && (
            <EditableSlot
              slotId="hero-venue"
              label="Địa điểm"
              defaultText={primaryEvent.venueName}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <p
                  style={color ? { color } : undefined}
                  className="mt-1.5 max-w-full break-words px-2 text-[10.5px] font-medium tracking-[0.14em] text-[#647871]"
                >
                  {text}
                </p>
              )}
            </EditableSlot>
          )}
          <div className="mt-3.5 flex justify-center">{freeWatermark}</div>
        </div>
      </section>
    );
  }

  // ART-7. VÒM ĐÁ Ý — VƯỜN HOA ĐỊA TRUNG HẢI (Tuscan Balcony Romantic Arch Hero)
  if (layout === 'vn-vom-da-dia-trung-hai') {
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];
    const timeShort =
      (card.weddingTimeDisplay || '17:30').match(/\d{1,2}:\d{2}/)?.[0] ||
      card.weddingTimeDisplay ||
      '17:30';
    return (
      <section className="relative bg-transparent px-1 pb-5 pt-1 text-center text-[#3E2F31]">
        <div className="mx-auto flex max-w-[420px] flex-col items-center">
          <p className="text-[9.5px] font-semibold uppercase tracking-[0.3em] text-[#A44B63]">
            LỄ THÀNH HÔN · WE ARE GETTING MARRIED
          </p>

          {/* Romantic Script Couple Heading Nestled Under Tuscan Arch */}
          <div className="mt-3 flex w-full flex-col items-center">
            <EditableSlot
              slotId="hero-groom"
              label="Tên chú rể"
              defaultText={groom}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <h1
                  style={{
                    fontFamily: '"Great Vibes", "Cormorant Garamond", cursive',
                    color: color || '#3E2F31',
                  }}
                  className="max-w-full break-words px-3 py-0.5 text-[2.5rem] leading-[1.12] sm:text-[3.1rem]"
                >
                  {text}
                </h1>
              )}
            </EditableSlot>
            <span className="font-serif text-base italic text-[#A44B63]">cùng sánh đôi</span>
            <EditableSlot
              slotId="hero-bride"
              label="Tên cô dâu"
              defaultText={bride}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <h2
                  style={{
                    fontFamily: '"Great Vibes", "Cormorant Garamond", cursive',
                    color: color || '#3E2F31',
                  }}
                  className="max-w-full break-words px-3 py-0.5 text-[2.5rem] leading-[1.12] sm:text-[3.1rem]"
                >
                  {text}
                </h2>
              )}
            </EditableSlot>
          </div>

          {/* Soft Rounded Landscape-Portrait Window Frame */}
          <div className="hero-image-frame relative mx-auto mt-4 w-[84%] max-w-[304px] rounded-[24px] border border-[#D8B6BE]/90 bg-white/80 p-1.5 shadow-[0_20px_42px_-16px_rgba(88,46,56,0.28)]">
            <div className="aspect-[4/4.3] w-full overflow-hidden rounded-[18px]">
              <img
                src={card.heroPhotoUrl}
                alt={`${groom} & ${bride}`}
                data-image-asset="hero"
                style={photoStyle}
                className="wedding-photo-vivid h-full w-full object-cover"
              />
            </div>
          </div>

          {/* 3-Part Tuscan Date Ribbon */}
          <EditableSlot
            slotId="hero-date"
            label="Ngày giờ cưới"
            defaultText={`${heroDay} · ${heroMonth} · ${heroYear}`}
            editableText
            controls={subElementControls}
          >
            {({ text, color }) => (
              <div
                style={color ? { color } : undefined}
                className="mt-4 inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 rounded-full border border-[#D8B6BE] bg-[#FFFDFB]/85 px-4 py-1.5 font-serif text-sm font-semibold tracking-[0.16em] text-[#3E2F31] shadow-2xs"
              >
                <span className="text-[10px] font-sans uppercase tracking-[0.14em] text-[#A44B63]">
                  {heroWeekday}
                </span>
                <span className="opacity-45">|</span>
                <span>{text}</span>
                <span className="opacity-45">|</span>
                <span className="text-[10px] font-sans text-[#A44B63]">{timeShort}</span>
              </div>
            )}
          </EditableSlot>

          {primaryEvent && (
            <EditableSlot
              slotId="hero-venue"
              label="Địa điểm"
              defaultText={primaryEvent.venueName}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <p
                  style={color ? { color } : undefined}
                  className="mt-2.5 max-w-full break-words px-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#6B5457]"
                >
                  {text}
                </p>
              )}
            </EditableSlot>
          )}
          <div className="mt-3.5 flex justify-center">{freeWatermark}</div>
        </div>
      </section>
    );
  }

  // ART-8. CỔNG HOA TRẮNG — BẦU TRỜI XANH MÂY (Impressionist Sky Garden Hero)
  if (layout === 'vn-cong-hoa-trang-bau-troi') {
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];
    const timeShort =
      (card.weddingTimeDisplay || '15:30').match(/\d{1,2}:\d{2}/)?.[0] ||
      card.weddingTimeDisplay ||
      '15:30';
    return (
      <section className="relative bg-transparent px-1 pb-5 pt-2 text-center text-[#1E3A29]">
        <div className="mx-auto flex max-w-[420px] flex-col items-center">
          <span className="text-[9.5px] font-bold uppercase tracking-[0.28em] text-[#2F593D]">
            THE WEDDING CELEBRATION
          </span>

          {/* Floating Double-Bordered Sky Sanctuary Portrait */}
          <div className="hero-image-frame relative mx-auto mt-4 w-[78%] max-w-[274px] rounded-[20px] border border-white/90 bg-white/75 p-2 shadow-[0_20px_44px_-16px_rgba(30,58,41,0.28)] backdrop-blur-[2px]">
            <div className="aspect-[3/3.85] w-full overflow-hidden rounded-[14px] border border-[#9FB9A6]/70">
              <img
                src={card.heroPhotoUrl}
                alt={`${groom} & ${bride}`}
                data-image-asset="hero"
                style={photoStyle}
                className="wedding-photo-vivid h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Airy Uppercase Editorial Serif Couple Names */}
          <div className="mt-5 flex w-full flex-col items-center">
            <EditableSlot
              slotId="hero-groom"
              label="Tên chú rể"
              defaultText={groom}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <h1
                  style={{
                    fontFamily: '"Cormorant Garamond", Georgia, serif',
                    color: color || '#1E3A29',
                  }}
                  className="max-w-full break-words px-2 text-[2.2rem] font-semibold uppercase leading-[1.1] tracking-[0.08em] sm:text-[2.7rem]"
                >
                  {text}
                </h1>
              )}
            </EditableSlot>
            <span
              style={{ fontFamily: '"Great Vibes", cursive' }}
              className="my-0.5 text-2xl text-[#3C647D]"
            >
              &amp;
            </span>
            <EditableSlot
              slotId="hero-bride"
              label="Tên cô dâu"
              defaultText={bride}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <h2
                  style={{
                    fontFamily: '"Cormorant Garamond", Georgia, serif',
                    color: color || '#1E3A29',
                  }}
                  className="max-w-full break-words px-2 text-[2.2rem] font-semibold uppercase leading-[1.1] tracking-[0.08em] sm:text-[2.7rem]"
                >
                  {text}
                </h2>
              )}
            </EditableSlot>
          </div>

          <EditableSlot
            slotId="hero-date"
            label="Ngày giờ cưới"
            defaultText={`${heroDay} · ${heroMonth} · ${heroYear}`}
            editableText
            controls={subElementControls}
          >
            {({ text, color }) => (
              <div
                style={color ? { color } : undefined}
                className="mt-4 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 border-y border-[#88A893]/75 px-4 py-2 font-serif text-base font-semibold tracking-[0.18em] text-[#1E3A29]"
              >
                <span className="text-[10px] font-sans font-semibold uppercase tracking-[0.14em] text-[#2F593D]">
                  {heroWeekday}
                </span>
                <span className="text-[#4E7D5E]">✿</span>
                <span>{text}</span>
                <span className="text-[#4E7D5E]">✿</span>
                <span className="text-[10px] font-sans font-semibold text-[#2F593D]">
                  {timeShort}
                </span>
              </div>
            )}
          </EditableSlot>

          {primaryEvent && (
            <EditableSlot
              slotId="hero-venue"
              label="Địa điểm"
              defaultText={primaryEvent.venueName}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <p
                  style={color ? { color } : undefined}
                  className="mt-2.5 max-w-full break-words px-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#3B5E49]"
                >
                  {text}
                </p>
              )}
            </EditableSlot>
          )}
          <div className="mt-3.5 flex justify-center">{freeWatermark}</div>
        </div>
      </section>
    );
  }

  // ART-9. LỤA TRẮNG HOA BI — DẤU SÁP HOÀNG KIM (Haute Couture Wax-Seal Cotton Stationery Hero)
  if (layout === 'vn-lua-trang-hoa-bi') {
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];
    const timeShort =
      (card.weddingTimeDisplay || '18:00').match(/\d{1,2}:\d{2}/)?.[0] ||
      card.weddingTimeDisplay ||
      '18:00';
    return (
      <section className="relative bg-transparent px-1 pb-5 pt-2 text-center text-[#3A2E23]">
        <div className="mx-auto flex max-w-[400px] flex-col items-center">
          <p className="text-[9.5px] font-semibold uppercase tracking-[0.28em] text-[#8B6A37]">
            TRÂN TRỌNG KÍNH MỜI · {heroYear}
          </p>

          {/* Haute Couture Gold-Hairline Vertical Portrait */}
          <div className="hero-image-frame relative mx-auto mt-4 w-[80%] max-w-[266px] rounded-[4px] border border-[#C5A059] bg-[#FFFDF8]/90 p-2 shadow-[0_18px_40px_-16px_rgba(68,50,26,0.28)]">
            <div className="aspect-[3/3.85] w-full overflow-hidden rounded-[2px]">
              <img
                src={card.heroPhotoUrl}
                alt={`${groom} & ${bride}`}
                data-image-asset="hero"
                style={photoStyle}
                className="wedding-photo-vivid h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Refined Calligraphy & Serif Pairing */}
          <div className="mt-5 flex w-full flex-col items-center">
            <EditableSlot
              slotId="hero-groom"
              label="Tên chú rể"
              defaultText={groom}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <h1
                  style={{
                    fontFamily: '"Great Vibes", "Cormorant Garamond", cursive',
                    color: color || '#3A2E23',
                  }}
                  className="max-w-full break-words px-3 py-0.5 text-[2.45rem] leading-[1.14] sm:text-[3rem]"
                >
                  {text}
                </h1>
              )}
            </EditableSlot>
            <span className="font-serif text-xs uppercase tracking-[0.38em] text-[#8B6A37]">
              &amp;
            </span>
            <EditableSlot
              slotId="hero-bride"
              label="Tên cô dâu"
              defaultText={bride}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <h2
                  style={{
                    fontFamily: '"Great Vibes", "Cormorant Garamond", cursive',
                    color: color || '#3A2E23',
                  }}
                  className="max-w-full break-words px-3 py-0.5 text-[2.45rem] leading-[1.14] sm:text-[3rem]"
                >
                  {text}
                </h2>
              )}
            </EditableSlot>
          </div>

          <EditableSlot
            slotId="hero-date"
            label="Ngày giờ cưới"
            defaultText={`${heroDay} · ${heroMonth} · ${heroYear}`}
            editableText
            controls={subElementControls}
          >
            {({ text, color }) => (
              <div
                style={color ? { color } : undefined}
                className="mt-4 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 border-y border-[#C5A059]/75 px-4 py-2 font-serif text-base font-semibold tracking-[0.18em] text-[#3A2E23]"
              >
                <span className="text-[10px] font-sans font-semibold uppercase tracking-[0.14em] text-[#8B6A37]">
                  {heroWeekday}
                </span>
                <span className="text-[#C5A059]">◆</span>
                <span>{text}</span>
                <span className="text-[#C5A059]">◆</span>
                <span className="text-[10px] font-sans font-semibold text-[#8B6A37]">
                  {timeShort}
                </span>
              </div>
            )}
          </EditableSlot>

          {primaryEvent && (
            <EditableSlot
              slotId="hero-venue"
              label="Địa điểm"
              defaultText={primaryEvent.venueName}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <p
                  style={color ? { color } : undefined}
                  className="mt-2.5 max-w-full break-words px-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#785E37]"
                >
                  {text}
                </p>
              )}
            </EditableSlot>
          )}
          <div className="mt-3.5 flex justify-center">{freeWatermark}</div>
        </div>
      </section>
    );
  }

  // ART-1. THƯ TÌNH CỔ TÍCH — HOA XANH & SAO VÀNG (Clean Airy Botanical Letter Hero on Extended Scroll)
  if (layout === 'vn-thu-tinh-hoa-sao') {
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];
    const timeShort =
      (card.weddingTimeDisplay || '11:00').match(/\d{1,2}:\d{2}/)?.[0] ||
      card.weddingTimeDisplay ||
      '11:00';
    return (
      <section className="relative bg-transparent px-1 pb-5 pt-2 text-center text-[#36402B]">
        <div className="mx-auto flex max-w-[390px] flex-col items-center">
          <div className="flex items-center gap-2 text-[9.5px] font-semibold uppercase tracking-[0.28em] text-[#5D7447]">
            <span className="text-[#D4A942]">★</span>
            <span>THƯ MỜI LỄ THÀNH HÔN</span>
            <span className="text-[#D4A942]">★</span>
          </div>

          {/* Clean Arched Watercolor Portrait */}
          <div className="hero-image-frame relative mx-auto mt-4 w-[78%] max-w-[264px] overflow-hidden rounded-t-full rounded-b-[18px] shadow-[0_18px_36px_-16px_rgba(54,64,43,0.38)] ring-2 ring-[#A7B88E]/70 ring-offset-2 ring-offset-[#F5F1E5]">
            <div className="aspect-[4/4.9] w-full overflow-hidden">
              <img
                src={card.heroPhotoUrl}
                alt={`${groom} & ${bride}`}
                data-image-asset="hero"
                style={photoStyle}
                className="wedding-photo-vivid h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Handwritten Script Couple Names Directly on Parchment */}
          <div className="mt-5 flex flex-col items-center">
            <EditableSlot
              slotId="hero-groom"
              label="Tên chú rể"
              defaultText={groom}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <h1
                  style={{
                    fontFamily: '"Great Vibes", "Playfair Display", cursive',
                    color: color || '#36402B',
                  }}
                  className="text-[2.55rem] leading-[1.06] sm:text-[3rem]"
                >
                  {text}
                </h1>
              )}
            </EditableSlot>
            <span className="my-0.5 font-serif text-lg italic text-[#C96C80]">&amp;</span>
            <EditableSlot
              slotId="hero-bride"
              label="Tên cô dâu"
              defaultText={bride}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <h2
                  style={{
                    fontFamily: '"Great Vibes", "Playfair Display", cursive',
                    color: color || '#36402B',
                  }}
                  className="text-[2.55rem] leading-[1.06] sm:text-[3rem]"
                >
                  {text}
                </h2>
              )}
            </EditableSlot>
          </div>

          {/* Crisp Hairline Date Ribbon */}
          <EditableSlot
            slotId="hero-date"
            label="Ngày giờ cưới"
            defaultText={`${heroDay} · ${heroMonth} · ${heroYear}`}
            editableText
            controls={subElementControls}
          >
            {({ text, color }) => (
              <div
                style={color ? { color } : undefined}
                className="mt-4 flex items-center justify-center gap-2.5 border-y border-[#9DAE82]/70 px-4 py-2 font-serif text-base font-semibold tracking-[0.16em] text-[#36402B]"
              >
                <span className="text-[10.5px] font-sans font-semibold uppercase tracking-[0.14em] text-[#5D7447]">
                  {heroWeekday}
                </span>
                <span className="text-[#D4A942]">✦</span>
                <span>{text}</span>
                <span className="text-[#D4A942]">✦</span>
                <span className="text-[10.5px] font-sans font-semibold text-[#5D7447]">
                  {timeShort}
                </span>
              </div>
            )}
          </EditableSlot>

          {primaryEvent && (
            <EditableSlot
              slotId="hero-venue"
              label="Tên địa điểm ngắn"
              defaultText={primaryEvent.venueName}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <p
                  style={color ? { color } : undefined}
                  className="mt-3 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#5D7447]"
                >
                  {text}
                </p>
              )}
            </EditableSlot>
          )}

          <div className="mt-3.5 flex justify-center">{freeWatermark}</div>
        </div>
      </section>
    );
  }

  // ART-2. NGÔI NHÀ CỔ TÍCH — REN KEM & NƠ HỒNG (Clean Storybook Hero inside Scrollable Cream Lace)
  if (layout === 'vn-ngoi-nha-ren-hong') {
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];
    const timeShort =
      (card.weddingTimeDisplay || '18:00').match(/\d{1,2}:\d{2}/)?.[0] ||
      card.weddingTimeDisplay ||
      '18:00';
    return (
      <section className="relative bg-transparent px-1 pb-4 pt-1 text-center text-[#523E38]">
        <div className="mx-auto flex max-w-[310px] flex-col items-center">
          <p className="text-[8.5px] font-bold uppercase tracking-[0.26em] text-[#C46C84]">
            ✿ THIỆP MỜI CỔ TÍCH ✿
          </p>

          {/* Soft Storybook Circular Portrait */}
          <div className="hero-image-frame relative mx-auto mt-3.5 h-[168px] w-[168px] overflow-hidden rounded-full shadow-[0_14px_28px_-12px_rgba(164,86,109,0.36)] ring-2 ring-[#E7B9C7] ring-offset-2 ring-offset-[#F6F1DF] sm:h-[192px] sm:w-[192px]">
            <img
              src={card.heroPhotoUrl}
              alt={`${groom} & ${bride}`}
              data-image-asset="hero"
              style={photoStyle}
              className="wedding-photo-vivid h-full w-full object-cover"
            />
          </div>

          <div className="mt-4">
            <EditableSlot
              slotId="hero-groom"
              label="Tên chú rể"
              defaultText={groom}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <h1
                  style={{
                    fontFamily: '"Playfair Display", Georgia, serif',
                    color: color || '#523E38',
                  }}
                  className="text-[1.85rem] italic font-semibold leading-tight sm:text-[2.15rem]"
                >
                  {text}
                </h1>
              )}
            </EditableSlot>
            <div className="my-0.5 flex items-center justify-center gap-2 text-[#C46C84]">
              <span className="h-px w-6 bg-[#E2B7C4]" />
              <span className="text-xs">♥</span>
              <span className="h-px w-6 bg-[#E2B7C4]" />
            </div>
            <EditableSlot
              slotId="hero-bride"
              label="Tên cô dâu"
              defaultText={bride}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <h2
                  style={{
                    fontFamily: '"Playfair Display", Georgia, serif',
                    color: color || '#523E38',
                  }}
                  className="text-[1.85rem] italic font-semibold leading-tight sm:text-[2.15rem]"
                >
                  {text}
                </h2>
              )}
            </EditableSlot>
          </div>

          <EditableSlot
            slotId="hero-date"
            label="Ngày giờ cưới"
            defaultText={`${timeShort} · ${heroDay}.${heroMonth}.${heroYear}`}
            editableText
            controls={subElementControls}
          >
            {({ text, color }) => (
              <div
                style={color ? { color } : undefined}
                className="mt-3.5 inline-flex items-center gap-1.5 rounded-full border border-[#DFB5C2] bg-[#FFFBF5]/85 px-3.5 py-1 font-serif text-xs font-bold tracking-[0.14em] text-[#9E4F66]"
              >
                <span>{heroWeekday}</span>
                <span>·</span>
                <span>{text}</span>
              </div>
            )}
          </EditableSlot>

          {primaryEvent && (
            <EditableSlot
              slotId="hero-venue"
              label="Tên sảnh tiệc ngắn"
              defaultText={primaryEvent.venueName}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <p
                  style={color ? { color } : undefined}
                  className="mt-2.5 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#8A6760]"
                >
                  {text}
                </p>
              )}
            </EditableSlot>
          )}

          <div className="mt-3 flex justify-center">{freeWatermark}</div>
        </div>
      </section>
    );
  }

  // ART-3. ĐÔI THIÊN NGA — KHUNG ROCOCO VƯỜN HỒNG (Regal Clean Hero beneath Twin White Swans)
  if (layout === 'vn-doi-thien-nga-rococo') {
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];
    const timeShort =
      (card.weddingTimeDisplay || '11:30').match(/\d{1,2}:\d{2}/)?.[0] ||
      card.weddingTimeDisplay ||
      '11:30';
    return (
      <section className="relative bg-transparent px-1 pb-5 pt-2 text-center text-[#42342A]">
        <div className="mx-auto flex max-w-[390px] flex-col items-center">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.32em] text-[#9E7940]">
            LỄ THÀNH HÔN · SAVE THE DATE
          </p>

          {/* Classical Aristocratic Names Right Below Twin White Swans */}
          <div className="mt-3">
            <EditableSlot
              slotId="hero-groom"
              label="Tên chú rể"
              defaultText={groom}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <h1
                  style={{
                    fontFamily: '"Playfair Display", Georgia, serif',
                    color: color || '#42342A',
                  }}
                  className="text-[2.1rem] italic font-medium leading-tight sm:text-[2.55rem]"
                >
                  {text}
                </h1>
              )}
            </EditableSlot>
            <div className="my-1 flex items-center justify-center gap-3">
              <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#C4A060]" />
              <span className="font-serif text-base italic text-[#9E7940]">&amp;</span>
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#C4A060]" />
            </div>
            <EditableSlot
              slotId="hero-bride"
              label="Tên cô dâu"
              defaultText={bride}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <h2
                  style={{
                    fontFamily: '"Playfair Display", Georgia, serif',
                    color: color || '#42342A',
                  }}
                  className="text-[2.1rem] italic font-medium leading-tight sm:text-[2.55rem]"
                >
                  {text}
                </h2>
              )}
            </EditableSlot>
          </div>

          {/* Rococo Cameo Oval Couple Portrait */}
          <div className="hero-image-frame relative mx-auto mt-4 w-[74%] max-w-[248px] overflow-hidden rounded-[999px] shadow-[0_20px_38px_-16px_rgba(66,52,42,0.36)] ring-2 ring-[#C9A96E] ring-offset-2 ring-offset-[#FBF3E4]">
            <div className="aspect-[3/3.9] w-full overflow-hidden">
              <img
                src={card.heroPhotoUrl}
                alt={`${groom} & ${bride}`}
                data-image-asset="hero"
                style={photoStyle}
                className="wedding-photo-vivid h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Classical 3-Column Hairline Date Strip */}
          <EditableSlot
            slotId="hero-date"
            label="Ngày giờ lễ cưới"
            defaultText={`${heroDay} · ${heroMonth}`}
            editableText
            controls={subElementControls}
          >
            {({ text, color }) => (
              <div className="mt-5 grid w-full grid-cols-3 items-center divide-x divide-[#D4BC92]/75 border-y border-[#D4BC92]/75 py-2.5 text-center">
                <div className="px-1">
                  <p className="text-[8.5px] font-bold uppercase tracking-[0.2em] text-[#9E7940]">
                    THỨ
                  </p>
                  <p className="mt-0.5 font-serif text-xs font-semibold text-[#42342A]">
                    {heroWeekday}
                  </p>
                </div>
                <div className="px-1">
                  <p
                    style={{
                      fontFamily: '"Cormorant Garamond", Georgia, serif',
                      color: color || '#9E7940',
                    }}
                    className="text-2xl font-bold leading-none"
                  >
                    {text}
                  </p>
                  <p className="mt-0.5 text-[9.5px] font-semibold tracking-[0.2em] text-[#7D6A5B]">
                    {heroYear}
                  </p>
                </div>
                <div className="px-1">
                  <p className="text-[8.5px] font-bold uppercase tracking-[0.2em] text-[#9E7940]">
                    GIỜ TIỆC
                  </p>
                  <p className="mt-0.5 font-serif text-xs font-semibold text-[#42342A]">
                    {timeShort}
                  </p>
                </div>
              </div>
            )}
          </EditableSlot>

          {primaryEvent && (
            <EditableSlot
              slotId="hero-venue"
              label="Tên sảnh tiệc ngắn"
              defaultText={primaryEvent.venueName}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <p
                  style={color ? { color } : undefined}
                  className="mt-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8E6C34]"
                >
                  {text}
                </p>
              )}
            </EditableSlot>
          )}

          <div className="mt-3.5 flex justify-center">{freeWatermark}</div>
        </div>
      </section>
    );
  }

  // Y1–Y3. MODERN YOUTH EDITORIAL SUITE — 3 templates sharing 1 crisp modern editorial system
  //        with 3 distinct background motifs (35mm Film Sprockets, Coastal Contours, Vinyl Grooves)
  if (
    layout === 'vn-hien-dai-ky-uc-film' ||
    layout === 'vn-hien-dai-bo-bien-xanh' ||
    layout === 'vn-hien-dai-dia-than-tinh-yeu'
  ) {
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];
    const timeShort =
      (card.weddingTimeDisplay || '18:00').match(/\d{1,2}:\d{2}/)?.[0] ||
      card.weddingTimeDisplay ||
      '18:00';
    const isFilm = layout === 'vn-hien-dai-ky-uc-film';
    const isCoastal = layout === 'vn-hien-dai-bo-bien-xanh';

    const palette = isFilm
      ? {
          bg: 'bg-[#F7F4EE]/92',
          ink: '#1C1B19',
          accent: '#C85A3A',
          muted: '#73685E',
          border: 'rgba(28, 27, 25, 0.16)',
          pillBg: 'rgba(200, 90, 58, 0.1)',
          issueLeft: 'ISSUE 01 · 35MM FILM',
          issueRight: `EXP 24A · ${heroYear}`,
          kicker: 'THE WEDDING FILM EDITION',
          frameBadge: 'KODAK · LOVE 400',
          ampBg: '#C85A3A',
        }
      : isCoastal
        ? {
            bg: 'bg-[#FAFCFF]/92',
            ink: '#0F234A',
            accent: '#1E4DB7',
            muted: '#5C739C',
            border: 'rgba(30, 77, 183, 0.2)',
            pillBg: 'rgba(30, 77, 183, 0.09)',
            issueLeft: 'ISSUE 02 · COASTAL',
            issueRight: `GATE 01A · ${heroYear}`,
            kicker: 'THE MODERN COASTAL EDITION',
            frameBadge: 'SEA BREEZE · BOARDING',
            ampBg: '#1E4DB7',
          }
        : {
            bg: 'bg-[#F8F7FC]/92',
            ink: '#1E1B2E',
            accent: '#6B5CA5',
            muted: '#6D6785',
            border: 'rgba(107, 92, 165, 0.22)',
            pillBg: 'rgba(107, 92, 165, 0.1)',
            issueLeft: 'ISSUE 03 · VINYL LP',
            issueRight: `SIDE A · ${heroYear}`,
            kicker: 'THE INDIE VINYL EDITION',
            frameBadge: '33 RPM · FOREVER TRACK',
            ampBg: '#6B5CA5',
          };

    return (
      <section
        style={{ color: palette.ink }}
        className={`relative overflow-hidden ${palette.bg} ${topOffset} px-5 py-10 sm:px-9 sm:py-14`}
      >
        {/* Top Contemporary Editorial Masthead Bar */}
        <div
          style={{ borderColor: palette.border, color: palette.muted }}
          className="relative z-10 mx-auto flex max-w-[540px] flex-wrap items-center justify-between gap-x-2 gap-y-1 border-y py-2 font-mono text-[8.5px] font-semibold uppercase tracking-[0.16em] sm:text-[9.5px] sm:tracking-[0.22em]"
        >
          <span>{palette.issueLeft}</span>
          <span style={{ color: palette.accent }}>●</span>
          <span className="shrink-0 whitespace-nowrap">{palette.issueRight}</span>
        </div>

        {/* Clean Modern Typography Header (Shared Youth Editorial Hierarchy) */}
        <div className="relative z-10 mx-auto mt-7 max-w-[520px] text-center">
          <EditableSlot slotId="heroSubtitle" label="Tiêu đề mở đầu" controls={subElementControls}>
            <span
              style={{
                backgroundColor: palette.pillBg,
                color: palette.accent,
              }}
              className="inline-block rounded-full px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] sm:tracking-[0.26em]"
            >
              {palette.kicker}
            </span>
          </EditableSlot>

          <EditableSlot slotId="heroNames" label="Tên cô dâu chú rể" controls={subElementControls}>
            <h1
              style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', color: palette.ink }}
              className={`mt-4 break-words font-semibold leading-[1.08] tracking-tight ${
                isMobileFrame ? 'text-[2.15rem]' : 'text-[2.2rem] sm:text-[3.4rem]'
              }`}
            >
              <SmartCoupleNames
                left={groom}
                sep={
                  <span
                    style={{ backgroundColor: palette.ampBg }}
                    className="mx-2.5 inline-flex h-7 w-7 -translate-y-1.5 items-center justify-center rounded-full font-sans text-xs font-bold italic text-white sm:h-8 sm:w-8 sm:text-sm"
                  >
                    &amp;
                  </span>
                }
                sepText="&"
                right={bride}
              />
            </h1>
          </EditableSlot>
        </div>

        {/* Modern Editorial Framed Portrait (Customised per Motif: 35mm Film / Coastal Frame / Vinyl Sleeve) */}
        <div className="relative z-10 mx-auto mt-7 max-w-[440px]">
          {isFilm ? (
            /* Y1: 35mm Analog Contact-Sheet Film Frame */
            <div className="mx-auto max-w-[360px] rounded-[10px] bg-[#1C1B19] p-2.5 shadow-[0_24px_52px_-20px_rgba(28,27,25,0.45)]">
              <div className="mb-1.5 flex items-center justify-between px-1 font-mono text-[8.5px] tracking-[0.2em] text-[#E6B89C]/80">
                <span>◀ 24A</span>
                <span>{palette.frameBadge}</span>
                <span>25 ▶</span>
              </div>
              <div className="hero-image-frame relative aspect-[4/5] w-full overflow-hidden rounded-[4px] bg-[#2D2A27]">
                <img
                  src={card.heroPhotoUrl}
                  alt={`${groom} & ${bride}`}
                  style={photoStyle}
                  className="wedding-photo-vivid h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute bottom-2.5 right-2.5 rounded bg-black/55 px-2 py-0.5 font-mono text-[9px] tracking-[0.18em] text-[#F5C5A3] backdrop-blur-xs">
                  {heroDay}.{heroMonth}.{heroYear}
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between px-1 font-mono text-[8px] uppercase tracking-[0.22em] text-white/55">
                <span>FILM ARCHIVE</span>
                <span>{groom} + {bride}</span>
              </div>
            </div>
          ) : isCoastal ? (
            /* Y2: Crisp Modern Coastal Art-Gallery Poster Card */
            <div className="relative mx-auto max-w-[360px] rounded-[20px] border border-[#BFDBFE] bg-white p-2.5 shadow-[0_26px_54px_-22px_rgba(30,77,183,0.28)]">
              <div className="hero-image-frame relative aspect-[4/5] w-full overflow-hidden rounded-[14px] bg-[#E8F1FC]">
                <img
                  src={card.heroPhotoUrl}
                  alt={`${groom} & ${bride}`}
                  style={photoStyle}
                  className="wedding-photo-vivid h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 font-mono text-[8.5px] font-bold uppercase tracking-[0.2em] text-[#1E4DB7] shadow-xs backdrop-blur-sm">
                  {palette.frameBadge}
                </div>
              </div>
              <div className="mt-2.5 flex items-center justify-between px-2 pb-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1E4DB7]">
                <span>{heroWeekday}</span>
                <span className="font-mono text-[#0F234A]">
                  {heroDay} · {heroMonth} · {heroYear}
                </span>
              </div>
            </div>
          ) : (
            /* Y3: Indie Vinyl Album Cover with Peeking Grooved Vinyl Disc */
            <div className="relative mx-auto flex max-w-[370px] items-center justify-center pr-7 sm:pr-10">
              {/* Peeking Glossy Grooved Vinyl Disc */}
              <div
                aria-hidden="true"
                style={{
                  background:
                    'repeating-radial-gradient(circle at 50% 50%, #161422 0px, #161422 2px, #242038 3px, #14121F 5px)',
                  boxShadow: '0 16px 34px rgba(30,27,46,0.34)',
                }}
                className="pointer-events-none absolute right-0 top-1/2 flex aspect-square w-[68%] -translate-y-1/2 items-center justify-center rounded-full border border-white/10"
              >
                <div className="flex h-[34%] w-[34%] flex-col items-center justify-center rounded-full border border-white/35 bg-gradient-to-br from-[#9D8FD1] to-[#5B4C94] text-center text-white">
                  <span className="font-mono text-[7px] font-bold tracking-widest">LP</span>
                  <span className="mt-0.5 h-2 w-2 rounded-full bg-[#161422]" />
                </div>
              </div>

              {/* Front Square Album Jacket */}
              <div className="relative z-10 w-[84%] rounded-[14px] border border-[#D4CEE8] bg-white p-2 shadow-[0_24px_48px_-18px_rgba(30,27,46,0.32)]">
                <div className="hero-image-frame relative aspect-square w-full overflow-hidden rounded-[9px] bg-[#ECEAF5]">
                  <img
                    src={card.heroPhotoUrl}
                    alt={`${groom} & ${bride}`}
                    style={photoStyle}
                    className="wedding-photo-vivid h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-full bg-[#1E1B2E]/80 px-2.5 py-0.5 font-mono text-[8.5px] font-semibold uppercase tracking-[0.2em] text-[#E6E0FA] backdrop-blur-xs">
                    {palette.frameBadge}
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between px-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-[#6B5CA5]">
                  <span>TRACK 01</span>
                  <span className="text-[#1E1B2E]">
                    {heroDay}.{heroMonth}.{heroYear}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Shared Clean Modern Editorial Date & Venue Strip */}
        <EditableSlot slotId="heroDate" label="Ngày giờ cưới" controls={subElementControls}>
          <div
            style={{ borderColor: palette.border }}
            className="relative z-10 mx-auto mt-8 grid max-w-[460px] grid-cols-3 items-center divide-x border-y py-3.5 text-center"
          >
            <div className="min-w-0 px-1.5 sm:px-2">
              <p style={{ color: palette.muted }} className="font-mono text-[8.5px] uppercase tracking-[0.14em] sm:text-[9px] sm:tracking-[0.22em]">
                NGÀY CƯỚI
              </p>
              <p className="mt-1 text-xs font-bold sm:text-sm">{heroWeekday}</p>
            </div>
            <div className="min-w-0 px-1.5 sm:px-2">
              <p
                style={{ color: palette.accent, fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                className="text-xl font-bold leading-none sm:text-3xl"
              >
                {heroDay}.{heroMonth}
              </p>
              <p style={{ color: palette.muted }} className="mt-0.5 font-mono text-[9.5px] tracking-[0.16em] sm:text-[10px] sm:tracking-[0.2em]">
                {heroYear}
              </p>
            </div>
            <div className="min-w-0 px-1.5 sm:px-2">
              <p style={{ color: palette.muted }} className="font-mono text-[8.5px] uppercase tracking-[0.14em] sm:text-[9px] sm:tracking-[0.22em]">
                GIỜ TIỆC
              </p>
              <p className="mt-1 text-xs font-bold sm:text-sm">{timeShort}</p>
            </div>
          </div>
        </EditableSlot>

        {primaryEvent && (
          <div className="relative z-10 mx-auto mt-4 max-w-[420px] text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em]">{primaryEvent.venueName}</p>
            <p style={{ color: palette.muted }} className="mt-1 text-xs leading-relaxed">
              {primaryEvent.address}
            </p>
          </div>
        )}

        {freeWatermark}
      </section>
    );
  }

  // M4. PHONG CÁCH ĐƠN GIẢN — Thiệp Giấy Kem Viền Vàng Kép & Hoa Mẫu Đơn Màu Nước
  if (layout === 'vn-phong-cach-don-gian') {
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];
    const foilStyle: React.CSSProperties = {
      background:
        'linear-gradient(120deg,#7A5C1E 0%,#C9A24E 28%,#F0DCA0 48%,#B08A38 68%,#7A5C1E 100%)',
      WebkitBackgroundClip: 'text',
      backgroundClip: 'text',
      color: 'transparent',
    };
    const timeShort =
      (card.weddingTimeDisplay || '11:00').match(/\d{1,2}:\d{2}/)?.[0] ||
      card.weddingTimeDisplay ||
      '11:00';
    return (
      <section
        className={`relative overflow-hidden bg-[#FBF8F1] ${topOffset} px-5 py-12 text-center text-[#2A2A24] sm:px-8 sm:py-16`}
      >
        {/* Shared Watercolor Peony & Eucalyptus SVG Defs */}
        <svg
          width="0"
          height="0"
          style={{ position: 'absolute' }}
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <filter id="pdg-hero-wc" x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.03"
                numOctaves={3}
                seed={7}
                result="n"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="n"
                scale={9}
                xChannelSelector="R"
                yChannelSelector="G"
                result="d"
              />
              <feGaussianBlur in="d" stdDeviation="0.5" />
            </filter>
            <radialGradient id="pdg-hero-blush" cx="50%" cy="85%" r="85%">
              <stop offset="0" stopColor="#EBA9A2" />
              <stop offset="1" stopColor="#F8DDD6" />
            </radialGradient>
            <radialGradient id="pdg-hero-blush2" cx="50%" cy="80%" r="80%">
              <stop offset="0" stopColor="#D98C88" />
              <stop offset="1" stopColor="#F0BBB3" />
            </radialGradient>
            <linearGradient id="pdg-hero-leaf" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#5E7D5C" />
              <stop offset="1" stopColor="#9DB693" />
            </linearGradient>
            <g id="pdg-hero-leaf-sym">
              <path
                d="M0 0C18-24 54-24 72 0C54 24 18 24 0 0Z"
                fill="url(#pdg-hero-leaf)"
                opacity="0.85"
              />
              <path d="M4 0H62" stroke="#4A6849" strokeWidth="1" opacity="0.5" />
            </g>
            <g id="pdg-hero-peony-sym">
              <g fill="url(#pdg-hero-blush)" opacity="0.7">
                <ellipse cx="0" cy="-36" rx="30" ry="40" />
                <ellipse cx="0" cy="-36" rx="30" ry="40" transform="rotate(60)" />
                <ellipse cx="0" cy="-36" rx="30" ry="40" transform="rotate(120)" />
                <ellipse cx="0" cy="-36" rx="30" ry="40" transform="rotate(180)" />
                <ellipse cx="0" cy="-36" rx="30" ry="40" transform="rotate(240)" />
                <ellipse cx="0" cy="-36" rx="30" ry="40" transform="rotate(300)" />
              </g>
              <g fill="url(#pdg-hero-blush2)" opacity="0.75">
                <ellipse cx="0" cy="-20" rx="20" ry="27" transform="rotate(30)" />
                <ellipse cx="0" cy="-20" rx="20" ry="27" transform="rotate(102)" />
                <ellipse cx="0" cy="-20" rx="20" ry="27" transform="rotate(174)" />
                <ellipse cx="0" cy="-20" rx="20" ry="27" transform="rotate(246)" />
                <ellipse cx="0" cy="-20" rx="20" ry="27" transform="rotate(318)" />
              </g>
              <circle r="9" fill="#E3B24F" opacity="0.85" />
              <circle r="4" fill="#C98A2E" opacity="0.9" />
            </g>
            <g id="pdg-hero-bouquet">
              <g filter="url(#pdg-hero-wc)">
                <path
                  d="M20 230C80 170 130 120 210 40"
                  fill="none"
                  stroke="#6E8B6A"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M90 238C120 180 180 140 270 120"
                  fill="none"
                  stroke="#6E8B6A"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <use href="#pdg-hero-leaf-sym" transform="translate(40 200) rotate(-70) scale(1.1)" />
                <use href="#pdg-hero-leaf-sym" transform="translate(70 170) rotate(-120) scale(1)" />
                <use href="#pdg-hero-leaf-sym" transform="translate(110 130) rotate(-30) scale(1.2)" />
                <use href="#pdg-hero-leaf-sym" transform="translate(150 95) rotate(-130) scale(0.95)" />
                <use href="#pdg-hero-leaf-sym" transform="translate(120 215) rotate(-20) scale(1)" />
                <use href="#pdg-hero-leaf-sym" transform="translate(190 160) rotate(10) scale(0.9)" />
                <use href="#pdg-hero-peony-sym" transform="translate(110 90) scale(0.95)" />
                <use href="#pdg-hero-peony-sym" transform="translate(205 60) scale(0.62)" />
                <use href="#pdg-hero-peony-sym" transform="translate(190 150) scale(0.7)" />
                <circle cx="60" cy="110" r="9" fill="#F0BBB3" opacity="0.8" />
                <circle cx="250" cy="100" r="7" fill="#F0BBB3" opacity="0.8" />
                <circle cx="35" cy="150" r="6" fill="#EBA9A2" opacity="0.8" />
              </g>
            </g>
          </defs>
        </svg>

        {/* Double Gold Inset Frames */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 border border-[#B79B5C]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[17px] border border-[#B79B5C]/50"
        />

        {/* Top-Left & Bottom-Right Watercolor Peony Bouquets (tucked cleanly into corners, never overlapping text) */}
        <svg
          width="240"
          height="180"
          viewBox="0 0 320 240"
          aria-hidden="true"
          className="pointer-events-none absolute -left-10 -top-4 z-0 w-[205px] opacity-85 sm:-left-8 sm:-top-2 sm:w-[260px]"
        >
          <use href="#pdg-hero-bouquet" />
        </svg>
        <svg
          width="240"
          height="180"
          viewBox="0 0 320 240"
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-4 -right-10 z-0 w-[205px] rotate-180 opacity-85 sm:-bottom-2 sm:-right-8 sm:w-[260px]"
        >
          <use href="#pdg-hero-bouquet" />
        </svg>

        <div className="relative z-20 mx-auto flex min-h-[540px] max-w-[460px] flex-col items-center justify-between py-24 sm:min-h-[600px] sm:py-28">
          <EditableSlot
            slotId="hero-eyebrow"
            label="Dòng mở đầu bìa thiệp"
            defaultText="THIỆP MỜI CƯỚI"
            editableText
            controls={subElementControls}
          >
            {(slot) => (
              <p
                style={slot.color ? { color: slot.color } : undefined}
                className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#7A5C1E]"
              >
                {slot.text}
              </p>
            )}
          </EditableSlot>

          <div className="my-6 flex flex-col items-center">
            <EditableSlot
              slotId="hero-groom-name"
              label="Tên Chú rể (Bìa)"
              defaultText={groom}
              editableText
              controls={subElementControls}
            >
              {(slot) => (
                <span
                  style={{
                    ...(slot.color ? { color: slot.color } : foilStyle),
                    fontFamily: "'Great Vibes', cursive",
                  }}
                  className={`inline-block max-w-full break-words px-3 py-1 leading-[1.18] ${
                    isMobileFrame ? 'text-[44px]' : 'text-[44px] sm:text-[68px]'
                  }`}
                >
                  {slot.text}
                </span>
              )}
            </EditableSlot>

            <span
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              className="my-0.5 text-[28px] italic leading-none text-[#2A2A24]"
            >
              &amp;
            </span>

            <EditableSlot
              slotId="hero-bride-name"
              label="Tên Cô dâu (Bìa)"
              defaultText={bride}
              editableText
              controls={subElementControls}
            >
              {(slot) => (
                <span
                  style={{
                    ...(slot.color ? { color: slot.color } : foilStyle),
                    fontFamily: "'Great Vibes', cursive",
                  }}
                  className={`inline-block max-w-full break-words px-3 py-1 leading-[1.18] ${
                    isMobileFrame ? 'text-[44px]' : 'text-[44px] sm:text-[68px]'
                  }`}
                >
                  {slot.text}
                </span>
              )}
            </EditableSlot>
          </div>

          <div className="flex flex-col items-center gap-1">
            <EditableSlot
              slotId="hero-date"
              label="Ngày cưới (Bìa)"
              defaultText={`${heroDay} · ${heroMonth} · ${heroYear}`}
              editableText
              controls={subElementControls}
            >
              {(slot) => (
                <p
                  style={{
                    fontFamily: "'Cormorant Garamond', Georgia, serif",
                    ...(slot.color ? { color: slot.color } : undefined),
                  }}
                  className="text-[30px] leading-tight tracking-[0.08em] text-[#2A2A24] sm:text-[34px]"
                >
                  {slot.text}
                </p>
              )}
            </EditableSlot>

            <EditableSlot
              slotId="hero-time"
              label="Thứ & Giờ (Bìa)"
              defaultText={`${heroWeekday} · ${timeShort}`}
              editableText
              controls={subElementControls}
            >
              {(slot) => (
                <p
                  style={slot.color ? { color: slot.color } : undefined}
                  className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#7A5C1E]"
                >
                  {slot.text}
                </p>
              )}
            </EditableSlot>

            {primaryEvent?.venueName && (
              <p className="mt-1.5 text-xs italic text-[#4A4636]">{primaryEvent.venueName}</p>
            )}

            {freeWatermark}
          </div>
        </div>
      </section>
    );
  }

  // M1. HOÀNG GIA ĐỎ RƯỢU VANG & VÀNG KIM (Rich Bordeaux Wine + Metallic Gold Gradient + Layered Florals)
  if (layout === 'vn-hoang-gia-do-ruou') {
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];
    return (
      <section
        className={`relative overflow-hidden bg-transparent ${topOffset} px-4 pb-12 pt-8 text-center text-[#FAE8C4] sm:px-8 sm:pb-14 sm:pt-12`}
      >
        {/* Slowly wind-swaying corner botanical gold sprays (strictly behind text & tucked into outer corners) */}
        <img
          src="/images/covers/floral-champagne-rose.webp"
          alt=""
          aria-hidden="true"
          className="floral-wind-sway pointer-events-none absolute -right-14 -top-10 z-0 w-40 rotate-[92deg] select-none object-contain opacity-45 sm:-right-16 sm:w-52"
        />
        <img
          src="/images/covers/floral-champagne-rose.webp"
          alt=""
          aria-hidden="true"
          className="floral-wind-sway-alt pointer-events-none absolute -bottom-12 -left-14 z-0 w-40 -rotate-[12deg] select-none object-contain opacity-45 sm:-left-16 sm:w-52"
        />

        <div className="relative z-10 mx-auto max-w-[520px]">
          <div className="relative z-30">
            {/* Imperial Song Hỷ Metallic Seal */}
            <div className="metallic-gold-frame colored-shadow-wine mx-auto flex h-12 w-12 items-center justify-center rounded-full p-[1.5px]">
              <div className="flex h-full w-full items-center justify-center rounded-full bg-[#4A0814] font-serif text-xl font-bold text-[#FBE6A6]">
                囍
              </div>
            </div>

            <EditableSlot
              slotId="hero-eyebrow"
              label="Lời mở đầu Hoàng Gia"
              defaultText="ROYAL BORDEAUX • LỄ THÀNH HÔN"
              controls={subElementControls}
            >
              {(slot) => (
                <p
                  style={slot.color ? { color: slot.color } : undefined}
                  className="mt-3 text-[10px] font-semibold uppercase tracking-[0.32em] text-[#EED08B]"
                >
                  {slot.text}
                </p>
              )}
            </EditableSlot>
          </div>

          {/* Layered Arch Photo Frame with Metallic Gold Gradient Border & Overflowing Florals */}
          <div className="relative z-10 mx-auto mt-6 w-[84%] max-w-[330px] overflow-visible sm:max-w-[365px]">
            <div className="metallic-gold-frame colored-shadow-wine luxury-shimmer-surface rounded-t-[185px] rounded-b-2xl p-[3px]">
              <div
                data-image-asset="hero"
                className="hero-image-frame aspect-[3/4] w-full overflow-hidden rounded-t-[182px] rounded-b-[13px] bg-[#3B0610] p-1"
              >
                <img
                  src={card.heroPhotoUrl}
                  alt={`${groom} & ${bride}`}
                  style={photoStyle}
                  className="wedding-photo-vivid h-full w-full rounded-t-[176px] rounded-b-[10px] object-cover"
                />
              </div>
            </div>

            {/* Layered Watercolor Florals hugging the arch frame sides — well clear of all text */}
            <img
              src="/images/covers/floral-champagne-rose.webp"
              alt=""
              aria-hidden="true"
              className="floral-wind-sway pointer-events-none absolute -left-7 top-8 z-20 w-24 select-none object-contain drop-shadow-[0_10px_18px_rgba(32,4,9,0.5)] sm:-left-9 sm:w-28"
            />
            <img
              src="/images/covers/floral-blush-peony.webp"
              alt=""
              aria-hidden="true"
              className="floral-wind-sway-alt pointer-events-none absolute -bottom-4 -right-5 z-20 w-24 rotate-[178deg] select-none object-contain drop-shadow-[0_10px_18px_rgba(32,4,9,0.5)] sm:-bottom-5 sm:-right-6 sm:w-28"
            />
          </div>

          {/* Metallic Gold Gradient Couple Nameplate with Shimmer Sweep */}
          <div className="luxury-shimmer-surface colored-shadow-wine relative z-30 mx-auto mt-9 max-w-[440px] rounded-2xl border border-[#E8C46A]/45 bg-[#3D0711]/75 px-5 py-5">
            <div
              style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
              className={`metallic-gold-text-light font-semibold leading-[1.12] ${
                isMobileFrame ? 'text-[2rem]' : 'text-[2.25rem] sm:text-[2.85rem]'
              }`}
            >
              <SmartCoupleNames
                left={groom}
                sep={<span className="mx-2 italic font-normal">&amp;</span>}
                sepText="&"
                right={bride}
              />
            </div>

            <div className="mx-auto my-3 h-px w-28 bg-gradient-to-r from-transparent via-[#F2D382] to-transparent" />

            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#FAE6AD]">
              {card.weddingTimeDisplay} · {heroWeekday}, {heroDay}.{heroMonth}.{heroYear}
            </p>
            <p className="mt-1 text-[11px] italic text-[#E3C6A2]">({card.lunarDateDisplay})</p>
            {primaryEvent?.venueName && (
              <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#F5DFA9]/90">
                {primaryEvent.venueName}
              </p>
            )}
          </div>

          {freeWatermark}
        </div>
      </section>
    );
  }

  // M2. NGỌC LỤC BẢO & VÀNG ĐỒNG HOÀNG KIM (Deep Velvet Emerald + Metallic Bronze-Gold + Layered Botanicals)
  if (layout === 'vn-luc-bao-vang-dong') {
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];
    return (
      <section
        className={`relative overflow-hidden bg-transparent ${topOffset} px-4 pb-12 pt-8 text-center text-[#ECF4EE] sm:px-8 sm:pb-14 sm:pt-12`}
      >
        <img
          src="/images/covers/floral-nordic-sage.webp"
          alt=""
          aria-hidden="true"
          className="floral-wind-sway pointer-events-none absolute -left-14 -top-10 z-0 w-40 select-none object-contain opacity-45 sm:-left-16 sm:w-52"
        />
        <img
          src="/images/covers/floral-nordic-sage.webp"
          alt=""
          aria-hidden="true"
          className="floral-wind-sway-alt pointer-events-none absolute -bottom-12 -right-14 z-0 w-40 rotate-180 select-none object-contain opacity-45 sm:-right-16 sm:w-52"
        />

        <div className="relative z-10 mx-auto max-w-[530px]">
          <div className="relative z-30">
            <EditableSlot
              slotId="hero-eyebrow"
              label="Lời mở đầu Lục Bảo"
              defaultText="EMERALD VELVET • BRONZE EDITION"
              controls={subElementControls}
            >
              {(slot) => (
                <p
                  style={slot.color ? { color: slot.color } : undefined}
                  className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#E6C175]"
                >
                  {slot.text}
                </p>
              )}
            </EditableSlot>

            {/* Metallic Gold-Bronze Couple Typography Above Layered Frame */}
            <div
              style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
              className={`metallic-gold-text-light mt-2.5 font-semibold leading-[1.1] ${
                isMobileFrame ? 'text-[2.05rem]' : 'text-[2.35rem] sm:text-[2.95rem]'
              }`}
            >
              <SmartCoupleNames
                left={groom}
                sep={<span className="mx-2 italic font-normal">&amp;</span>}
                sepText="&"
                right={bride}
              />
            </div>
          </div>

          {/* Asymmetric Layered Twin Frames with Metallic Bronze Gradient Border & Overflowing Eucalyptus */}
          <div className="relative z-10 mx-auto mt-7 w-[86%] max-w-[350px] overflow-visible sm:max-w-[390px]">
            <div className="metallic-bronze-frame colored-shadow-emerald luxury-shimmer-surface rounded-[26px] p-[3px]">
              <div
                data-image-asset="hero"
                className="hero-image-frame aspect-[4/4.8] w-full overflow-hidden rounded-[23px] bg-[#0B2D23] p-1"
              >
                <img
                  src={card.heroPhotoUrl}
                  alt={`${groom} & ${bride}`}
                  style={photoStyle}
                  className="wedding-photo-vivid h-full w-full rounded-[19px] object-cover"
                />
              </div>
            </div>

            {/* Layered Botanical Cluster tucked cleanly at Bottom-Right Corner of Frame — NEVER overlaps top names! */}
            <img
              src="/images/covers/floral-nordic-sage.webp"
              alt=""
              aria-hidden="true"
              className="floral-wind-sway pointer-events-none absolute -bottom-4 -right-5 z-20 w-24 -rotate-90 select-none object-contain drop-shadow-[0_10px_20px_rgba(4,24,18,0.55)] sm:-bottom-5 sm:-right-6 sm:w-28"
            />

            {/* Floating Metallic-Framed Circular Secondary Portrait Breaking Lower-Left Edge */}
            <div className="metallic-bronze-frame colored-shadow-emerald absolute -bottom-6 -left-4 z-20 h-24 w-24 rounded-full p-[2.5px] sm:-left-6 sm:h-28 sm:w-28">
              <div
                data-image-asset="gallery:1"
                className="h-full w-full overflow-hidden rounded-full bg-[#0B2D23]"
              >
                <img
                  src={secondPhoto}
                  alt={bride}
                  className="wedding-photo-vivid h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Tinted Emerald-Bronze Floating Date Plinth */}
          <div className="colored-shadow-emerald relative z-30 mx-auto mt-10 max-w-[420px] rounded-2xl border border-[#DDA95B]/45 bg-[#09281F]/80 px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#F5DB9A]">
              {card.weddingTimeDisplay} · {heroWeekday}, {heroDay}.{heroMonth}.{heroYear}
            </p>
            <p className="mt-1 text-[11px] italic text-[#BDD6C9]">({card.lunarDateDisplay})</p>
            {primaryEvent?.venueName && (
              <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.15em] text-[#E6C175]">
                {primaryEvent.venueName}
              </p>
            )}
          </div>

          {freeWatermark}
        </div>
      </section>
    );
  }

  // M3. HỒNG ĐÀO ĐẬM & KEM ÁNH NHŨ (Deep Coral-Peach + Shimmering Pearl Cream + Metallic Rose-Gold)
  if (layout === 'vn-hong-dao-anh-nhu') {
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];
    return (
      <section
        className={`relative overflow-hidden bg-transparent ${topOffset} px-4 pb-12 pt-8 text-center text-[#6B1D31] sm:px-8 sm:pb-14 sm:pt-12`}
      >
        <img
          src="/images/covers/floral-blush-peony.webp"
          alt=""
          aria-hidden="true"
          className="floral-wind-sway pointer-events-none absolute -left-14 -top-10 z-0 w-40 select-none object-contain opacity-55 sm:-left-16 sm:w-52"
        />
        <img
          src="/images/covers/floral-blush-peony.webp"
          alt=""
          aria-hidden="true"
          className="floral-wind-sway-alt pointer-events-none absolute -bottom-12 -right-14 z-0 w-40 rotate-180 select-none object-contain opacity-50 sm:-right-16 sm:w-52"
        />

        <div className="relative z-10 mx-auto max-w-[520px]">
          <div className="relative z-30">
            <EditableSlot
              slotId="hero-eyebrow"
              label="Lời mở đầu Hồng Đào"
              defaultText="PEACH COUTURE • SHIMMER EDITION"
              controls={subElementControls}
            >
              {(slot) => (
                <p
                  style={slot.color ? { color: slot.color } : undefined}
                  className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#B53852]"
                >
                  {slot.text}
                </p>
              )}
            </EditableSlot>
          </div>

          {/* Layered Oval-Arch Portrait with Metallic Rose-Gold Border & Overflowing Peonies */}
          <div className="relative z-10 mx-auto mt-6 w-[82%] max-w-[325px] overflow-visible sm:max-w-[355px]">
            <div className="metallic-rosegold-frame colored-shadow-peach luxury-shimmer-surface rounded-[180px] p-[3px]">
              <div
                data-image-asset="hero"
                className="hero-image-frame aspect-[3/3.9] w-full overflow-hidden rounded-[177px] bg-[#FFF8F4] p-1.5"
              >
                <img
                  src={card.heroPhotoUrl}
                  alt={`${groom} & ${bride}`}
                  style={photoStyle}
                  className="wedding-photo-vivid h-full w-full rounded-[170px] object-cover"
                />
              </div>
            </div>

            {/* Layered Peony Bouquet hugging the oval frame sides without touching any text */}
            <img
              src="/images/covers/floral-blush-peony.webp"
              alt=""
              aria-hidden="true"
              className="floral-wind-sway-alt pointer-events-none absolute -bottom-4 -left-5 z-20 w-24 -rotate-90 select-none object-contain drop-shadow-[0_10px_22px_rgba(181,56,82,0.28)] sm:-bottom-5 sm:-left-6 sm:w-28"
            />
            <img
              src="/images/covers/floral-champagne-rose.webp"
              alt=""
              aria-hidden="true"
              className="floral-wind-sway pointer-events-none absolute -right-5 top-5 z-20 w-24 rotate-[90deg] select-none object-contain drop-shadow-[0_8px_18px_rgba(181,56,82,0.22)] sm:-right-6 sm:top-6 sm:w-28"
            />
          </div>

          {/* Shimmering Peach-Cream Floating Nameplate with Colored Peach Shadow */}
          <div className="luxury-shimmer-surface colored-shadow-peach relative z-30 mx-auto mt-9 max-w-[440px] rounded-2xl border border-[#E5A5B4]/65 bg-[#FFFBF8]/92 px-5 py-5">
            <div
              style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
              className={`metallic-rosegold-text font-semibold leading-[1.12] ${
                isMobileFrame ? 'text-[2rem]' : 'text-[2.3rem] sm:text-[2.85rem]'
              }`}
            >
              <SmartCoupleNames
                left={groom}
                sep={<span className="mx-2 italic font-normal">&amp;</span>}
                sepText="&"
                right={bride}
              />
            </div>

            <div className="mx-auto my-3 h-px w-24 bg-gradient-to-r from-transparent via-[#C75B72] to-transparent" />

            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#B53852]">
              {card.weddingTimeDisplay} · {heroWeekday}, {heroDay}.{heroMonth}.{heroYear}
            </p>
            <p className="mt-1 text-[11px] italic text-[#965B68]">({card.lunarDateDisplay})</p>
            {primaryEvent?.venueName && (
              <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A1E34]">
                {primaryEvent.venueName}
              </p>
            )}
          </div>

          {freeWatermark}
        </div>
      </section>
    );
  }

  // B1. VƯỜN HOA HỒNG PHAI — TRANH MÀU NƯỚC ĐÔI (Asymmetric Twin Tilted Portraits + Blush Peonies)
  if (layout === 'vn-vuon-hoa-hong-phai') {
    return (
      <section
        className={`relative overflow-hidden bg-transparent ${topOffset} px-4 pb-10 text-center text-[#8C5249] sm:px-8 sm:pb-12`}
      >
        {/* Top-left & lower-right painterly blush peony sprays */}
        <img
          src="/images/covers/floral-blush-peony.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -left-10 -top-6 z-0 w-52 select-none object-contain opacity-90 sm:-left-12 sm:-top-8 sm:w-72"
        />
        <img
          src="/images/covers/floral-blush-peony.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 -right-12 z-0 w-52 rotate-180 select-none object-contain opacity-75 sm:-right-14 sm:w-68"
        />

        <div className="relative z-10 mx-auto max-w-[540px]">
          {/* Top-Right Editorial Stacked Couple Role & Names */}
          <div className="ml-auto flex max-w-[230px] flex-col items-end pt-4 text-right sm:max-w-[280px] sm:pt-6">
            <EditableSlot
              slotId="hero-eyebrow"
              label="Lời mở đầu"
              defaultText="SAVE THE DATE"
              controls={subElementControls}
            >
              {(slot) => (
                <p
                  style={slot.color ? { color: slot.color } : undefined}
                  className="text-[9.5px] font-semibold uppercase tracking-[0.28em] text-[#B37970]"
                >
                  {slot.text}
                </p>
              )}
            </EditableSlot>
            <div className="mt-2.5 space-y-2">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#9E6E66]">
                  {card.groom.roleTitle || 'Trưởng Nam'}
                </p>
                <EditableSlot
                  slotId="hero-groom-name"
                  label="Tên chú rể"
                  defaultText={groom}
                  controls={subElementControls}
                >
                  {(slot) => (
                    <h1
                      style={{
                        fontFamily: '"Playfair Display", Georgia, serif',
                        ...(slot.color ? { color: slot.color } : {}),
                      }}
                      className={`font-semibold leading-tight text-[#844C44] ${
                        isMobileFrame ? 'text-[1.65rem]' : 'text-[1.85rem] sm:text-[2.25rem]'
                      }`}
                    >
                      {slot.text}
                    </h1>
                  )}
                </EditableSlot>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#9E6E66]">
                  {card.bride.roleTitle || 'Trưởng Nữ'}
                </p>
                <EditableSlot
                  slotId="hero-bride-name"
                  label="Tên cô dâu"
                  defaultText={bride}
                  controls={subElementControls}
                >
                  {(slot) => (
                    <h1
                      style={{
                        fontFamily: '"Playfair Display", Georgia, serif',
                        ...(slot.color ? { color: slot.color } : {}),
                      }}
                      className={`font-semibold leading-tight text-[#844C44] ${
                        isMobileFrame ? 'text-[1.65rem]' : 'text-[1.85rem] sm:text-[2.25rem]'
                      }`}
                    >
                      {slot.text}
                    </h1>
                  )}
                </EditableSlot>
              </div>
            </div>
          </div>

          {/* Staggered Diagonal Twin Portrait Frames */}
          <div
            className={`relative mx-auto mt-6 ${
              isMobileFrame ? 'h-[310px] w-[280px]' : 'h-[340px] w-[300px] sm:h-[420px] sm:w-[400px]'
            }`}
          >
            {/* Upper-Right Tilted Photo (+9deg) */}
            <div
              data-image-asset="hero"
              className={`hero-image-frame absolute right-2 top-0 z-10 rotate-[9deg] overflow-hidden rounded-sm border-[5px] border-[#F2C6C9] bg-white shadow-[0_14px_34px_rgba(124,72,64,0.18)] ${
                isMobileFrame ? 'w-[146px]' : 'w-[158px] sm:w-[205px]'
              } aspect-[2/3]`}
            >
              <img
                src={card.heroPhotoUrl}
                alt={groom}
                style={photoStyle}
                className="h-full w-full object-cover"
              />
            </div>

            {/* Lower-Left Tilted Photo (-10deg) */}
            <div
              data-image-asset="gallery:1"
              className={`absolute bottom-0 left-2 z-20 -rotate-[10deg] overflow-hidden rounded-sm border-[5px] border-[#D8C5CF] bg-white shadow-[0_16px_36px_rgba(124,72,64,0.22)] ${
                isMobileFrame ? 'w-[146px]' : 'w-[158px] sm:w-[205px]'
              } aspect-[2/3]`}
            >
              <img
                src={secondPhoto}
                alt={bride}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Clean Continuous Editorial Date Ribbon */}
          <div className="mt-8 flex flex-col items-center">
            <div className="flex items-center gap-4 text-[#844C44]">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em]">
                {heroWeekday}
              </span>
              <span className="h-5 w-px bg-[#C78F86]" />
              <span
                style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                className="text-2xl font-bold leading-none sm:text-3xl"
              >
                {heroDay}
              </span>
              <span className="h-5 w-px bg-[#C78F86]" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em]">
                Tháng {heroMonth} · {heroYear}
              </span>
            </div>
            <p className="mt-2 text-[11px] italic tracking-wide text-[#9A6A62]">
              ({card.lunarDateDisplay})
            </p>
          </div>

          {freeWatermark}
        </div>
      </section>
    );
  }

  // B2 (T2T-002 Redesigned): FRENCH CHÂTEAU EMERALD & ANTIQUE GOLD ARCHITECTURAL EDITION
  if (layout === 'vn-khuynh-diep-suong-mai') {
    const monogramInitials = `${groom.trim().charAt(0).toUpperCase() || 'H'} & ${
      bride.trim().charAt(0).toUpperCase() || 'C'
    }`;
    const primaryVenue = card.events?.[0]?.venueName || card.groom.familyAddress;

    return (
      <section
        className={`relative overflow-hidden bg-transparent ${topOffset} px-4 pb-10 pt-5 text-center text-[#1B3B2E] sm:px-8 sm:pb-12 sm:pt-7`}
      >
        {/* Subtle Symmetrical Architectural Double-Hairline Pillars */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 bottom-4 top-3 rounded-[6px] border border-[#1B3B2E]/16 sm:inset-x-6"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 bottom-5 top-4 rounded-[3px] border border-[#C49D52]/38 sm:inset-x-7"
        />

        <div className="relative z-10 mx-auto max-w-[500px] px-2 pt-3">
          {/* 1. HERITAGE MONOGRAM CREST & ENGRAVED LAUREL FLOURISH */}
          <div className="flex flex-col items-center">
            <div className="flex items-center justify-center gap-3">
              <svg
                viewBox="0 0 64 20"
                aria-hidden="true"
                className="h-4 w-14 text-[#B69044]"
                fill="none"
              >
                <path d="M4 10 H58" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.65" />
                <path
                  d="M28 10 C22 4, 15 4, 12 10 C15 16, 22 16, 28 10 Z"
                  stroke="currentColor"
                  strokeWidth="0.9"
                  fill="currentColor"
                  fillOpacity="0.14"
                />
                <path
                  d="M46 10 C41 6, 36 6, 34 10 C36 14, 41 14, 46 10 Z"
                  stroke="currentColor"
                  strokeWidth="0.9"
                  fill="currentColor"
                  fillOpacity="0.14"
                />
              </svg>

              <div
                style={{
                  background: 'linear-gradient(145deg, #244C3B 0%, #163226 100%)',
                  boxShadow:
                    '0 8px 18px -6px rgba(18, 40, 30, 0.45), inset 0 1px 0 rgba(255, 244, 210, 0.35)',
                }}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#D4B062] ring-4 ring-[#C49D52]/18"
              >
                <span
                  style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                  className="text-sm font-semibold italic tracking-wider text-[#FAF0D4]"
                >
                  {monogramInitials}
                </span>
              </div>

              <svg
                viewBox="0 0 64 20"
                aria-hidden="true"
                className="h-4 w-14 -scale-x-100 text-[#B69044]"
                fill="none"
              >
                <path d="M4 10 H58" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.65" />
                <path
                  d="M28 10 C22 4, 15 4, 12 10 C15 16, 22 16, 28 10 Z"
                  stroke="currentColor"
                  strokeWidth="0.9"
                  fill="currentColor"
                  fillOpacity="0.14"
                />
                <path
                  d="M46 10 C41 6, 36 6, 34 10 C36 14, 41 14, 46 10 Z"
                  stroke="currentColor"
                  strokeWidth="0.9"
                  fill="currentColor"
                  fillOpacity="0.14"
                />
              </svg>
            </div>

            <EditableSlot
              slotId="hero-eyebrow"
              label="Lời mở đầu"
              defaultText="LỄ THÀNH HÔN • CHÂTEAU BOTANICAL EDITION"
              controls={subElementControls}
            >
              {(slot) => (
                <p
                  style={slot.color ? { color: slot.color } : undefined}
                  className="mt-3 text-[9.5px] font-bold uppercase tracking-[0.28em] text-[#8E6C2D]"
                >
                  {slot.text}
                </p>
              )}
            </EditableSlot>
          </div>

          {/* 2. RECESSED EMERALD-MATTED CATHEDRAL ARCH PORTRAIT WITH BRUSHED GOLD DOUBLE FILLET */}
          <div className="relative z-10 mx-auto mt-5 w-[84%] max-w-[330px] sm:max-w-[356px]">
            <div
              style={{
                background: 'linear-gradient(160deg, #244B3B 0%, #163327 62%, #0F241B 100%)',
                boxShadow:
                  '0 24px 48px -18px rgba(16, 36, 26, 0.44), 0 6px 14px -4px rgba(16, 36, 26, 0.2), inset 0 1px 0 rgba(255, 242, 206, 0.35)',
              }}
              className="rounded-t-[188px] rounded-b-[10px] border border-[#C8A252] p-2.5 sm:p-3"
            >
              <div className="rounded-t-[178px] rounded-b-[6px] border border-[#E6CA86]/65 bg-[#FCF9F2] p-1.5">
                <div
                  data-image-asset="hero"
                  className="hero-image-frame aspect-[3/3.9] w-full overflow-hidden rounded-t-[172px] rounded-b-[4px] bg-[#E8E2D6]"
                >
                  <img
                    src={card.heroPhotoUrl}
                    alt={`${groom} & ${bride}`}
                    style={photoStyle}
                    className="wedding-photo-vivid h-full w-full object-cover object-top"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 3. ARCHITECTURAL EDITORIAL PLAQUE — COUPLE NAMES & 3-COLUMN CLASSICAL DATE LEDGER */}
          <div className="relative z-20 mx-auto -mt-5 max-w-[420px] rounded-[8px] border border-[#D4B678]/75 bg-[#FFFDF8]/96 px-5 py-5 shadow-[0_18px_38px_-14px_rgba(22,46,36,0.22)]">
            {/* Fine Inner Corner Gold Hairline */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-1.5 rounded-[5px] border border-[#1B3B2E]/14"
            />

            <p className="text-[9px] font-semibold uppercase tracking-[0.26em] text-[#537061]">
              Trân Trọng Báo Tin Hỷ Sự
            </p>

            <div
              style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
              className={`mt-1.5 font-semibold leading-[1.08] tracking-tight text-[#143024] ${
                isMobileFrame ? 'text-[1.95rem]' : 'text-[2.25rem] sm:text-[2.7rem]'
              }`}
            >
              <SmartCoupleNames
                left={groom}
                sep={
                  <span className="mx-2 italic font-normal text-[#B0883C]">&amp;</span>
                }
                sepText="&"
                right={bride}
              />
            </div>

            {/* Symmetrical 3-Column Classical Date Ledger */}
            <div className="mx-auto mt-4 grid max-w-[320px] grid-cols-[1fr_auto_1fr] items-center gap-3 border-y border-[#C8A45A]/50 py-2.5">
              <div className="text-right">
                <p className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#355948]">
                  {heroWeekday}
                </p>
                <p className="mt-0.5 text-[10px] font-medium text-[#7A6A4B]">
                  Lúc {card.weddingTimeDisplay}
                </p>
              </div>

              <div className="flex flex-col items-center border-x border-[#C8A45A]/55 px-4">
                <span
                  style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                  className="text-3xl font-bold leading-none text-[#163427] sm:text-4xl"
                >
                  {heroDay}
                </span>
              </div>

              <div className="text-left">
                <p className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#355948]">
                  THÁNG {heroMonth}
                </p>
                <p className="mt-0.5 text-[10px] font-semibold tracking-[0.16em] text-[#7A6A4B]">
                  {heroYear}
                </p>
              </div>
            </div>

            <p className="mt-2.5 text-[11px] italic text-[#526B5D]">({card.lunarDateDisplay})</p>
            {primaryVenue && (
              <p className="mt-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#8E6C2D]">
                {primaryVenue}
              </p>
            )}
          </div>

          {freeWatermark}
        </div>
      </section>
    );
  }

  // B3. PHONG CÁCH CỔ ĐIỂN 02 — NẮNG SỚM CHAMPAGNE (Metallic Gold Editorial + Swaying Champagne Roses)
  if (layout === 'vn-nang-som-champagne') {
    return (
      <section
        className={`relative overflow-hidden bg-transparent ${topOffset} px-4 pb-10 text-left text-[#573E23] sm:px-8 sm:pb-12`}
      >
        <img
          src="/images/covers/floral-champagne-rose.webp"
          alt=""
          aria-hidden="true"
          className="floral-wind-sway pointer-events-none absolute -right-14 -top-12 z-0 w-36 rotate-[92deg] select-none object-contain opacity-38 sm:-right-16 sm:w-48"
        />
        <img
          src="/images/covers/floral-champagne-rose.webp"
          alt=""
          aria-hidden="true"
          className="floral-wind-sway-alt pointer-events-none absolute -bottom-12 -left-14 z-0 w-36 -rotate-[10deg] select-none object-contain opacity-40 sm:-left-16 sm:w-48"
        />

        <div className="relative z-10 mx-auto max-w-[540px]">
          {/* Editorial Top Hairline Masthead */}
          <div className="relative z-30 mb-5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-b border-[#C8A04F]/45 pb-2 text-[8.5px] font-semibold uppercase tracking-[0.16em] text-[#9C7430] sm:text-[9.5px] sm:tracking-[0.26em]">
            <EditableSlot
              slotId="hero-eyebrow"
              label="Lời mở đầu"
              defaultText="CLASSIC CHAMPAGNE • PHONG CÁCH CỔ ĐIỂN"
              controls={subElementControls}
            >
              {(slot) => (
                <span style={slot.color ? { color: slot.color } : undefined}>{slot.text}</span>
              )}
            </EditableSlot>
            <span className="shrink-0 whitespace-nowrap">
              {heroDay} · {heroMonth} · {heroYear}
            </span>
          </div>

          {/* Asymmetric 2-Column Editorial Split with Metallic Gold Frames & Layered Florals */}
          <div className="grid grid-cols-12 items-stretch gap-3 sm:gap-5">
            {/* Left Tall Portrait Pill (7 cols) with Overlapping Corner Rose */}
            <div className="relative z-10 col-span-7 min-w-0 overflow-visible">
              <div className="metallic-gold-frame colored-shadow-gold luxury-shimmer-surface rounded-[24px] p-[2.5px]">
                <div
                  data-image-asset="hero"
                  className="hero-image-frame aspect-[3/4.3] w-full overflow-hidden rounded-[22px] bg-white p-1"
                >
                  <img
                    src={card.heroPhotoUrl}
                    alt={`${groom} & ${bride}`}
                    style={photoStyle}
                    className="wedding-photo-vivid h-full w-full rounded-[17px] object-cover"
                  />
                </div>
              </div>
              <img
                src="/images/covers/floral-champagne-rose.webp"
                alt=""
                aria-hidden="true"
                className="floral-wind-sway-alt pointer-events-none absolute -bottom-4 -left-5 z-20 w-20 -rotate-90 select-none object-contain drop-shadow-md sm:-bottom-5 sm:-left-6 sm:w-26"
              />
            </div>

            {/* Right Stacked Metallic Gold Typography + Secondary Square Portrait (5 cols) */}
            <div className="relative z-30 col-span-5 flex min-w-0 flex-col justify-between py-1">
              <div className="min-w-0">
                <p className="text-[8.5px] font-semibold uppercase tracking-[0.18em] text-[#A27B37] sm:text-[9px] sm:tracking-[0.24em]">
                  THE WEDDING OF
                </p>
                <EditableSlot
                  slotId="hero-groom-name"
                  label="Tên chú rể"
                  defaultText={groom}
                  controls={subElementControls}
                >
                  {(slot) => (
                    <h1
                      style={{
                        fontFamily: '"Playfair Display", Georgia, serif',
                        ...(slot.color ? { color: slot.color } : {}),
                      }}
                      className={`mt-2 break-words font-semibold leading-[1.15] ${
                        slot.color ? '' : 'metallic-gold-text'
                      } ${isMobileFrame ? 'text-lg' : 'text-lg sm:text-[1.85rem]'}`}
                    >
                      {slot.text}
                    </h1>
                  )}
                </EditableSlot>
                <div className="my-1.5 flex items-center gap-2">
                  <span className="h-px w-6 bg-[#C8A04F]/70" />
                  <span className="font-serif text-base italic text-[#B88B38]">&amp;</span>
                </div>
                <EditableSlot
                  slotId="hero-bride-name"
                  label="Tên cô dâu"
                  defaultText={bride}
                  controls={subElementControls}
                >
                  {(slot) => (
                    <h1
                      style={{
                        fontFamily: '"Playfair Display", Georgia, serif',
                        ...(slot.color ? { color: slot.color } : {}),
                      }}
                      className={`break-words font-semibold leading-[1.15] ${
                        slot.color ? '' : 'metallic-gold-text'
                      } ${isMobileFrame ? 'text-lg' : 'text-lg sm:text-[1.85rem]'}`}
                    >
                      {slot.text}
                    </h1>
                  )}
                </EditableSlot>
              </div>

              <div className="metallic-gold-frame colored-shadow-gold mt-4 rounded-[18px] p-[2px]">
                <div
                  data-image-asset="gallery:1"
                  className="aspect-square w-full overflow-hidden rounded-[16px] bg-white p-1"
                >
                  <img
                    src={secondPhoto}
                    alt={bride}
                    className="wedding-photo-vivid h-full w-full rounded-xl object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Editorial Date Strip with Warm Gold Shadow */}
          <div className="colored-shadow-gold mt-7 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DFC79A]/60 bg-white/85 px-4 py-3 text-[#6E512B]">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em]">
              {card.weddingTimeDisplay} · {heroWeekday}
            </span>
            <span className="text-[11px] italic text-[#8D6E42]">{card.lunarDateDisplay}</span>
          </div>

          {freeWatermark}
        </div>
      </section>
    );
  }

  // B4. SƯƠNG TÍM NGỌC TRAI — KHUNG TRÒN NGUYỆT VIÊN (Minimalist Lilac Crescent Medallion — Zero Duplicate Flowers)
  if (layout === 'vn-suong-tim-oai-huong') {
    return (
      <section
        className={`relative overflow-hidden bg-transparent ${topOffset} px-4 pb-10 text-center text-[#4B3068] sm:px-8 sm:pb-12`}
      >
        <div className="relative z-10 mx-auto max-w-[500px]">
          <EditableSlot
            slotId="hero-eyebrow"
            label="Lời mở đầu"
            defaultText="TRÂN TRỌNG BÁO TIN HỶ SỰ"
            controls={subElementControls}
          >
            {(slot) => (
              <p
                style={slot.color ? { color: slot.color } : undefined}
                className="text-[9.5px] font-semibold uppercase tracking-[0.28em] text-[#7D5AA3]"
              >
                {slot.text}
              </p>
            )}
          </EditableSlot>

          {/* Circular Moon-Gate Pearl Ring Stage with Vertical Labels */}
          <div className="relative mx-auto mt-6 flex items-center justify-center gap-2 sm:gap-4">
            <span className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#7D5AA3]/80 [writing-mode:vertical-rl]">
              {card.groom.roleTitle || 'CHÚ RỂ'} · {groom}
            </span>

            <div className="relative p-3">
              {/* Architectural double hairline crescent ring */}
              <span className="pointer-events-none absolute inset-0 rounded-full border border-[#C5A9DF]/70" />
              <span className="pointer-events-none absolute inset-1.5 rounded-full border border-dashed border-[#A685C7]/55" />
              <div
                data-image-asset="hero"
                className={`hero-image-frame relative overflow-hidden rounded-full border-2 border-[#B694D6] bg-white p-1.5 shadow-[0_14px_34px_rgba(75,48,104,0.12)] ${
                  isMobileFrame ? 'h-52 w-52' : 'h-56 w-56 sm:h-68 sm:w-68'
                }`}
              >
                <img
                  src={card.heroPhotoUrl}
                  alt={`${groom} & ${bride}`}
                  style={photoStyle}
                  className="h-full w-full rounded-full object-cover"
                />
              </div>
              {/* Fine-line Lilac Star Accents */}
              <span className="pointer-events-none absolute -right-1 top-6 h-2 w-2 rounded-full bg-[#B694D6]" />
              <span className="pointer-events-none absolute -left-1 bottom-8 h-1.5 w-1.5 rounded-full bg-[#C5A9DF]" />
            </div>

            <span className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#7D5AA3]/80 [writing-mode:vertical-rl]">
              {card.bride.roleTitle || 'CÔ DÂU'} · {bride}
            </span>
          </div>

          {/* Centered Grand Typography Below Medallion */}
          <div className="mt-7">
            <div
              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              className={`font-semibold leading-tight text-[#442960] ${
                isMobileFrame ? 'text-[1.75rem]' : 'text-[2rem] sm:text-[2.45rem]'
              }`}
            >
              <SmartCoupleNames
                left={groom}
                sep={<span className="mx-2 italic font-normal text-[#9670BD]">&amp;</span>}
                sepText="&"
                right={bride}
              />
            </div>

            <div className="mt-3 inline-flex items-center gap-3 border-y border-[#C7ACE0]/60 px-5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6A488E]">
              <span>{heroWeekday}</span>
              <span>•</span>
              <span>
                {heroDay} . {heroMonth} . {heroYear}
              </span>
              <span>•</span>
              <span>{card.weddingTimeDisplay}</span>
            </div>
            <p className="mt-2 text-[11px] italic text-[#7B5D9C]">({card.lunarDateDisplay})</p>
          </div>

          {freeWatermark}
        </div>
      </section>
    );
  }

  // B5. THANH ÂM XANH SỨ — KHUNG CỬA SỔ CỔ ĐIỂN (Exclusive White Lily Watercolor + Triple-Pane Window)
  if (layout === 'vn-thanh-am-xanh-su') {
    const monogram = `${groom.trim().charAt(0).toUpperCase() || 'T'}&${bride.trim().charAt(0).toUpperCase() || 'C'}`;
    return (
      <section
        className={`relative overflow-hidden bg-transparent ${topOffset} px-4 pb-10 text-center text-[#1C3B57] sm:px-8 sm:pb-12`}
      >
        <img
          src="/images/stickers/vn-white-lily.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-6 z-0 w-44 select-none object-contain opacity-75 sm:-right-12 sm:w-60"
        />
        <img
          src="/images/stickers/vn-white-lily.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 -left-10 z-0 w-44 rotate-180 select-none object-contain opacity-65 sm:-left-12 sm:w-60"
        />

        <div className="relative z-10 mx-auto max-w-[520px]">
          <EditableSlot
            slotId="hero-eyebrow"
            label="Lời mở đầu"
            defaultText="PORCELAIN WEDDING SUITE"
            controls={subElementControls}
          >
            {(slot) => (
              <p
                style={slot.color ? { color: slot.color } : undefined}
                className="text-[9.5px] font-semibold uppercase tracking-[0.3em] text-[#4B7599]"
              >
                {slot.text}
              </p>
            )}
          </EditableSlot>

          <div
            style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
            className={`mt-2 font-semibold leading-[1.1] text-[#173550] ${
              isMobileFrame ? 'text-[1.9rem]' : 'text-[2.15rem] sm:text-[2.65rem]'
            }`}
          >
            <SmartCoupleNames
              left={groom}
              sep={<span className="mx-2 italic font-normal text-[#5A85AA]">&amp;</span>}
              sepText="&"
              right={bride}
            />
          </div>

          {/* Triple-Pane Editorial Window Grid + Centered Porcelain Monogram Seal */}
          <div className="relative mx-auto mt-5 max-w-[420px] space-y-2.5">
            {/* Top Wide Panoramic Pane */}
            <div
              data-image-asset="hero"
              className="hero-image-frame aspect-[16/10] w-full overflow-hidden rounded-t-2xl rounded-b-md border-2 border-[#7FA3C2]/55 bg-white p-1 shadow-[0_14px_34px_rgba(28,59,87,0.14)]"
            >
              <img
                src={card.heroPhotoUrl}
                alt={`${groom} & ${bride}`}
                style={photoStyle}
                className="h-full w-full rounded-t-xl rounded-b-sm object-cover"
              />
            </div>

            {/* Bottom Twin Vertical Panes */}
            <div className="grid grid-cols-2 gap-2.5">
              <div
                data-image-asset="groom-avatar"
                className="aspect-[4/4.6] overflow-hidden rounded-bl-2xl rounded-tr-md rounded-tl-md rounded-br-md border-2 border-[#7FA3C2]/55 bg-white p-1 shadow-md"
              >
                <img
                  src={card.groom.avatarUrl || secondPhoto}
                  alt={groom}
                  className="h-full w-full rounded-bl-xl rounded-sm object-cover"
                />
              </div>
              <div
                data-image-asset="bride-avatar"
                className="aspect-[4/4.6] overflow-hidden rounded-br-2xl rounded-tl-md rounded-tr-md rounded-bl-md border-2 border-[#7FA3C2]/55 bg-white p-1 shadow-md"
              >
                <img
                  src={card.bride.avatarUrl || secondPhoto}
                  alt={bride}
                  className="h-full w-full rounded-br-xl rounded-sm object-cover"
                />
              </div>
            </div>

            {/* Floating Porcelain Monogram Seal at Intersection of the 3 Panes */}
            <div className="pointer-events-none absolute left-1/2 top-[48%] z-20 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#C4A25D] bg-[#1C3B57] font-serif text-xs font-semibold tracking-wider text-[#F9F4E8] shadow-[0_8px_20px_rgba(28,59,87,0.38)] ring-4 ring-[#F9FCFF]">
              {monogram}
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#2B5578]">
              {heroWeekday} · {heroDay} Tháng {heroMonth}, {heroYear} · {card.weddingTimeDisplay}
            </p>
            <p className="mt-1 text-[11px] italic text-[#4E7596]">({card.lunarDateDisplay})</p>
          </div>

          {freeWatermark}
        </div>
      </section>
    );
  }

  // 00. MẪU MỚI — SƯƠNG RÊU BẮC ÂU (THIỆP GIẤY MỸ THUẬT XANH RÊU SƯƠNG LIỀN MẠCH, PHONG CÁCH EDITORIAL BẮC ÂU KHÔNG Ô KHUNG)
  if (layout === 'vn-giay-moc-toi-gian') {
    const parsedDate = new Date(card.targetIsoDate);
    const validDate = !Number.isNaN(parsedDate.getTime())
      ? parsedDate
      : new Date('2026-11-15T17:30:00+07:00');
    const dd = String(validDate.getDate()).padStart(2, '0');
    const mm = String(validDate.getMonth() + 1).padStart(2, '0');
    const yyyy = validDate.getFullYear();
    const weekdayNames = [
      'Chủ Nhật',
      'Thứ Hai',
      'Thứ Ba',
      'Thứ Tư',
      'Thứ Năm',
      'Thứ Sáu',
      'Thứ Bảy',
    ];
    const weekday = weekdayNames[validDate.getDay()];
    const timeFormatted = (card.weddingTimeDisplay || '17:30').replace(':', 'h');
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];

    return (
      <section
        className={`relative overflow-hidden bg-transparent ${topOffset} pb-8 text-left text-[#192B23] sm:pb-12`}
      >
        {/* Subtle Pressed Eucalyptus Line Branch floating delicately on the right paper margin */}
        <svg
          viewBox="0 0 180 260"
          className="pointer-events-none absolute -right-4 top-6 z-0 h-52 w-36 text-[#688777] opacity-35 sm:right-2 sm:h-64 sm:w-44"
          fill="none"
          aria-hidden="true"
        >
          <path d="M148 10 C122 68, 92 142, 46 244" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <ellipse cx="116" cy="54" rx="22" ry="11" transform="rotate(-34 116 54)" stroke="currentColor" strokeWidth="1" fill="currentColor" fillOpacity="0.1" />
          <ellipse cx="140" cy="86" rx="20" ry="10" transform="rotate(26 140 86)" stroke="currentColor" strokeWidth="1" fill="currentColor" fillOpacity="0.08" />
          <ellipse cx="94" cy="112" rx="24" ry="11.5" transform="rotate(-28 94 112)" stroke="currentColor" strokeWidth="1" fill="currentColor" fillOpacity="0.1" />
          <ellipse cx="118" cy="148" rx="21" ry="10" transform="rotate(24 118 148)" stroke="currentColor" strokeWidth="1" fill="currentColor" fillOpacity="0.08" />
          <ellipse cx="70" cy="176" rx="22" ry="10.5" transform="rotate(-24 70 176)" stroke="currentColor" strokeWidth="1" fill="currentColor" fillOpacity="0.09" />
          <ellipse cx="92" cy="208" rx="18" ry="9" transform="rotate(22 92 208)" stroke="currentColor" strokeWidth="1" fill="currentColor" fillOpacity="0.07" />
        </svg>

        <div
          className={`relative z-10 mx-auto max-w-[560px] ${
            isMobileFrame ? 'px-5 pt-7' : 'px-6 pt-9 sm:px-10 sm:pt-12'
          }`}
        >
          {/* Nordic Minimalist Editorial Top Hairline Masthead */}
          <div className="flex items-center justify-between border-b border-[#B9C8BD] pb-3">
            <EditableSlot
              slotId="hero-eyebrow"
              label="Lời mở đầu"
              defaultText="THIỆP CƯỚI · NORDIC EDITION"
              controls={subElementControls}
            >
              {(slot) => (
                <p
                  style={slot.color ? { color: slot.color } : undefined}
                  className="text-[9.5px] font-semibold uppercase tracking-[0.28em] text-[#4E6B5C] sm:text-[10.5px]"
                >
                  {slot.text}
                </p>
              )}
            </EditableSlot>
            <span className="font-serif text-xs font-medium tracking-[0.22em] text-[#4E6B5C]">
              {dd}.{mm}.{yyyy}
            </span>
          </div>

          {/* Asymmetric Sculptural Couple Typography directly printed on cool sage-mist paper */}
          <div className="mt-7 sm:mt-9">
            <p className="font-serif text-xs italic tracking-[0.12em] text-[#5B7768]">
              Trân trọng kính mời tới lễ thành hôn của
            </p>
            <EditableSlot
              slotId="hero-couple-names"
              label="Tên cô dâu chú rể"
              defaultText={`${groom} & ${bride}`}
              controls={subElementControls}
              className="mt-2.5 w-full"
            >
              {(slot) => {
                const isDefault = slot.text === `${groom} & ${bride}`;
                return (
                  <h1
                    style={{
                      fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                      ...(slot.color ? { color: slot.color } : {}),
                    }}
                    className={`font-medium leading-[1.1] tracking-[-0.01em] text-[#192B23] ${
                      isMobileFrame ? 'text-[2.25rem]' : 'text-[2.45rem] sm:text-[3.5rem]'
                    }`}
                  >
                    {isDefault ? (
                      <SmartCoupleNames
                        align="left"
                        left={groom}
                        sep={
                          <span className="mx-2 font-serif italic font-normal text-[#4E6B5C]">
                            &amp;
                          </span>
                        }
                        sepText="&"
                        right={bride}
                      />
                    ) : (
                      slot.text
                    )}
                  </h1>
                );
              }}
            </EditableSlot>
          </div>

          {/* Frameless Nordic Arch-Top Editorial Portrait directly on the continuous sheet */}
          <div className="hero-image-frame relative mt-7 w-full overflow-hidden rounded-t-[200px] sm:mt-8">
            <img
              src={card.heroPhotoUrl}
              data-image-asset="hero"
              alt={`${groom} & ${bride}`}
              style={photoStyle}
              className="aspect-[4/5] w-full object-cover transition-transform duration-700"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-t-[190px] border border-white/45"
            />
          </div>

          {/* Clean Two-Column Hairline Date & Venue Strip (Zero Boxes!) */}
          <div className="mt-7 grid grid-cols-1 gap-4 border-y border-[#B9C8BD] py-4 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-7">
            <div className="flex items-baseline gap-3 sm:border-r sm:border-[#B9C8BD] sm:pr-7">
              <span
                style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
                className="text-4xl font-medium leading-none tracking-tight text-[#192B23]"
              >
                {dd}
              </span>
              <div className="space-y-0.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#4E6B5C]">
                  {weekday} · Tháng {mm}, {yyyy}
                </p>
                <p className="text-[11px] font-medium text-[#5A7265]">
                  Lúc {timeFormatted}
                  {card.lunarDateDisplay ? ` · ${card.lunarDateDisplay}` : ''}
                </p>
              </div>
            </div>

            {primaryEvent && (
              <div className="space-y-0.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#192B23]">
                  {primaryEvent.venueName}
                </p>
                <p className="text-[11px] leading-relaxed text-[#5A7265]">{primaryEvent.address}</p>
              </div>
            )}
          </div>

          {/* Understated Poetic Invitation Footnote */}
          <EditableSlot
            slotId="hero-subtitle"
            label="Lời kính mời"
            defaultText="Sự hiện diện của Quý khách là niềm hạnh phúc trọn vẹn nhất trong ngày chung đôi của chúng tôi."
            controls={subElementControls}
            className="mt-5"
          >
            {(slot) => (
              <p
                style={slot.color ? { color: slot.color } : undefined}
                className="font-serif text-sm italic leading-relaxed text-[#425B4E] sm:text-[15px]"
              >
                {slot.text}
              </p>
            )}
          </EditableSlot>

          {freeWatermark}
        </div>
      </section>
    );
  }

  // 0A. MẪU MỚI — CẨM THẠCH HOÀNG KIM (NỀN CẨM THẠCH KEM VÀNG, HAI KHUNG ẢNH NGHIÊNG CHÉO & TÊN ĐỐI XỨNG)
  if (layout === 'vn-cam-thach-hoang-kim') {
    const parsedDate = new Date(card.targetIsoDate);
    const validDate = !Number.isNaN(parsedDate.getTime())
      ? parsedDate
      : new Date('2026-11-22T18:00:00+07:00');
    const dd = String(validDate.getDate()).padStart(2, '0');
    const mm = String(validDate.getMonth() + 1).padStart(2, '0');
    const yyyy = validDate.getFullYear();
    const dotDate = `${dd}.${mm}.${yyyy}`;
    const timeFormatted = (card.weddingTimeDisplay || '18:00').replace(':', 'h');
    const secondPhotoUrl = card.gallery?.[0] || card.heroPhotoUrl;
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];

    const MarbleGoldLeafSprig: React.FC<{ className?: string }> = ({ className = '' }) => (
      <svg
        viewBox="0 0 220 260"
        className={`pointer-events-none select-none text-[#C3A36E] ${className}`}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M196 14 C138 56, 88 118, 36 236"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M162 42 C112 24, 78 40, 68 72 C106 80, 140 66, 162 42 Z"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M132 82 C82 72, 48 94, 44 128 C84 132, 114 112, 132 82 Z"
          fill="currentColor"
          fillOpacity="0.14"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M150 76 C180 112, 174 152, 140 174 C126 140, 130 106, 150 76 Z"
          fill="currentColor"
          fillOpacity="0.14"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M98 134 C58 136, 32 162, 34 194 C68 190, 90 168, 98 134 Z"
          fill="currentColor"
          fillOpacity="0.12"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M114 148 C144 176, 140 212, 112 234 C98 206, 100 174, 114 148 Z"
          fill="currentColor"
          fillOpacity="0.12"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        {/* Delicate gold leaf veins */}
        <path
          d="M150 48 L88 64 M120 92 L62 114 M144 92 L148 156"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.55"
        />
      </svg>
    );

    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-8 pt-10 text-center text-[#241E18] sm:px-8 sm:pb-12 sm:pt-14`}
      >
        {/* Botanical Gold-Olive Corner Leaves (Upper-Right & Lower-Left) */}
        <MarbleGoldLeafSprig className="thiep-float-gentle absolute -right-10 top-12 z-[1] h-52 w-44 opacity-75 sm:-right-6 sm:top-16 sm:h-64 sm:w-56" />
        <MarbleGoldLeafSprig className="thiep-float-gentle absolute -left-10 bottom-10 z-[1] h-52 w-44 rotate-[172deg] opacity-70 sm:-left-6 sm:bottom-12 sm:h-64 sm:w-56" />

        <div className="relative z-10 mx-auto max-w-[460px]">
          {/* TOP EDITORIAL HEADING: SAVE THE DATE */}
          <EditableSlot
            slotId="hero-vn-eyebrow"
            label="Tiêu đề Save The Date"
            defaultText="SAVE THE DATE"
            editableText
            controls={subElementControls}
            className="inline-block"
          >
            {({ text, color }) => (
              <p
                style={{
                  fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                  ...(color ? { color } : {}),
                }}
                className="text-[18px] font-medium uppercase tracking-[0.16em] text-[#1F1B17] sm:text-[22px]"
              >
                {text}
              </p>
            )}
          </EditableSlot>
          <div className="mx-auto mt-2.5 flex items-center justify-center gap-2">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#B7945E]" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#B7945E]" />
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#B7945E]" />
          </div>

          {/* DIAGONAL STAGGERED DUAL-PORTRAIT & CROSS-QUADRANT NAME PLATES */}
          <div className="relative mx-auto mt-4 aspect-[1/1.24] w-full max-w-[430px]">
            {/* UPPER-RIGHT QUADRANT: CÔ DÂU */}
            <div className="absolute right-[2%] top-[13%] z-30 flex w-[45%] flex-col items-center text-center">
              <span className="font-serif text-[13px] italic tracking-wide text-[#A78555] sm:text-[15px]">
                Cô Dâu
              </span>
              <EditableSlot
                slotId="hero-bride-name"
                label="Tên Cô Dâu"
                defaultText={bride}
                editableText
                controls={subElementControls}
                className="mt-1 inline-block max-w-full"
              >
                {({ text, color }) => (
                  <h2
                    style={{
                      fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                      ...(color ? { color } : {}),
                    }}
                    className={`font-semibold uppercase leading-[1.2] tracking-[0.04em] text-[#A78555] ${
                      isMobileFrame ? 'text-[22px]' : 'text-[23px] sm:text-[29px]'
                    }`}
                  >
                    {text}
                  </h2>
                )}
              </EditableSlot>
            </div>

            {/* UPPER-LEFT TILTED PORTRAIT FRAME (-14.5deg) */}
            <div
              data-image-asset="hero"
              style={{ transform: 'translate(-50%, -50%) rotate(-14.5deg)' }}
              className="absolute left-[34%] top-[36%] z-20 aspect-[2/3] w-[39%] overflow-hidden border-[3px] border-[#A78555] bg-[#FFFDF8] p-1 shadow-[0_18px_38px_-14px_rgba(73,60,48,0.28)]"
            >
              <img
                src={card.heroPhotoUrl}
                alt={`${groom} & ${bride}`}
                data-image-asset="hero"
                style={photoStyle}
                className="h-full w-full object-cover"
              />
            </div>

            {/* LOWER-RIGHT TILTED PORTRAIT FRAME (+11.5deg) */}
            <div
              data-image-asset="gallery-0"
              style={{ transform: 'translate(-50%, -50%) rotate(11.5deg)' }}
              className="absolute left-[67%] top-[67%] z-20 aspect-[2/3] w-[39%] overflow-hidden border-[3px] border-[#A78555] bg-[#FFFDF8] p-1 shadow-[0_18px_38px_-14px_rgba(73,60,48,0.28)]"
            >
              <img
                src={secondPhotoUrl}
                alt={`Ảnh cưới ${groom} & ${bride}`}
                data-image-asset="gallery-0"
                className="h-full w-full object-cover"
              />
            </div>

            {/* LOWER-LEFT QUADRANT: CHÚ RỂ */}
            <div className="absolute bottom-[10%] left-[2%] z-30 flex w-[45%] flex-col items-center text-center">
              <span className="font-serif text-[13px] italic tracking-wide text-[#A78555] sm:text-[15px]">
                Chú Rể
              </span>
              <EditableSlot
                slotId="hero-groom-name"
                label="Tên Chú Rể"
                defaultText={groom}
                editableText
                controls={subElementControls}
                className="mt-1 inline-block max-w-full"
              >
                {({ text, color }) => (
                  <h1
                    style={{
                      fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                      ...(color ? { color } : {}),
                    }}
                    className={`font-semibold uppercase leading-[1.2] tracking-[0.04em] text-[#A78555] ${
                      isMobileFrame ? 'text-[22px]' : 'text-[23px] sm:text-[29px]'
                    }`}
                  >
                    {text}
                  </h1>
                )}
              </EditableSlot>
            </div>
          </div>

          {/* BOTTOM EDITORIAL DATE, LUNAR & VENUE STRIP (Blends seamlessly into the continuous marble sheet) */}
          <div className="relative z-20 mt-4 pt-3">
            <div className="mx-auto mb-4 flex items-center justify-center gap-2">
              <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#C8AD7A]" />
              <span className="h-1.5 w-1.5 rotate-45 bg-[#C8AD7A]" />
              <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#C8AD7A]" />
            </div>
            <EditableSlot
              slotId="hero-date"
              label="Giờ & Ngày Cưới"
              defaultText={`${timeFormatted} | ${dotDate}`}
              editableText
              controls={subElementControls}
              className="inline-block"
            >
              {({ text, color }) => (
                <p
                  style={color ? { color } : undefined}
                  className="text-[15px] font-bold tracking-[0.18em] text-[#8F6D3F] sm:text-[17px]"
                >
                  {text}
                </p>
              )}
            </EditableSlot>

            {card.lunarDateDisplay && (
              <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[#8C7557]">
                ({card.lunarDateDisplay})
              </p>
            )}

            {primaryEvent?.venueName && (
              <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C4A35]">
                {primaryEvent.venueName}
              </p>
            )}

            {freeWatermark && <div className="mt-4 flex justify-center">{freeWatermark}</div>}
          </div>
        </div>
      </section>
    );
  }

  // 0. MẪU MỚI — DUYÊN TRĂM NĂM (KEM SỮA, VÀNG NHẠT, HOA VĂN TRUYỀN THỐNG TỐI GIẢN, TÊN DÂU RỂ NỔI BẬT)
  if (layout === 'vn-duyen-tram-nam') {
    const parsedDate = new Date(card.targetIsoDate);
    const validDate = !Number.isNaN(parsedDate.getTime())
      ? parsedDate
      : new Date('2030-11-25T10:30:00+07:00');
    const dd = String(validDate.getDate()).padStart(2, '0');
    const mm = String(validDate.getMonth() + 1).padStart(2, '0');
    const yyyy = validDate.getFullYear();
    const dotDate = `${dd}.${mm}.${yyyy}`;
    const timeFormatted = (card.weddingTimeDisplay || '10:30').replace(':', 'h');
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];
    const lunarUpper = (card.lunarDateDisplay || 'NHẰM NGÀY 01 THÁNG 11 ÂM LỊCH').toUpperCase();

    const DuyenCrestSvg = () => (
      <svg
        viewBox="0 0 120 120"
        className="thiep-emblem-pulse h-20 w-20 text-[#8B5823] sm:h-24 sm:w-24"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="60" cy="60" r="54" stroke="currentColor" strokeWidth="3.5" />
        <circle cx="60" cy="60" r="46" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.45" />
        {/* Stylized Minimalist Vietnamese Traditional Longevity / Song Hy Geometric Fretwork */}
        <path
          d="M36 22 V36 H52 V20 M84 22 V36 H68 V20 M22 48 H98 M20 60 H42 V72 H24 M100 60 H78 V72 H96 M46 48 V76 M74 48 V76 M36 76 H84 M48 60 H72 M32 88 H88 M44 88 V99 M76 88 V99 M60 36 V48 M60 76 V88"
          stroke="currentColor"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );

    const MinimalBotanicalCorner: React.FC<{ className?: string }> = ({ className = '' }) => (
      <svg
        viewBox="0 0 220 220"
        className={`pointer-events-none select-none text-[#C4A57B] ${className}`}
        fill="none"
        aria-hidden="true"
      >
        {/* Delicate Fine-Line Botanical Rose & Blossom Branch */}
        <g stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
          {/* Main arching stem */}
          <path d="M12 12 C62 28, 118 68, 182 142" strokeOpacity="0.7" />
          <path d="M44 10 C84 36, 134 52, 206 86" strokeOpacity="0.55" />
          {/* Blossom 1 (Large line-art rose) */}
          <g transform="translate(136 62)">
            <path d="M0 -24 C14 -22, 24 -10, 22 4 C20 18, 6 26, -8 22 C-22 18, -28 4, -22 -10 C-18 -20, -8 -25, 0 -24 Z" />
            <path d="M-2 -14 C8 -14, 14 -6, 12 4 C10 12, 0 16, -8 12 C-14 8, -16 -2, -10 -10 C-7 -13, -4 -14, -2 -14 Z" />
            <path d="M-3 -5 C3 -6, 7 -1, 5 4 C3 8, -3 8, -5 4 C-7 0, -5 -4, -3 -5 Z" />
            <path d="M-16 -18 C-26 -24, -32 -14, -24 -6" />
            <path d="M18 -16 C28 -20, 34 -8, 24 0" />
            <path d="M16 14 C24 24, 12 34, 2 24" />
          </g>
          {/* Blossom 2 (Delicate 6-petal star flower) */}
          <g transform="translate(68 28)">
            <ellipse cx="0" cy="-12" rx="4" ry="10" />
            <ellipse cx="0" cy="12" rx="4" ry="10" />
            <ellipse cx="-12" cy="0" rx="10" ry="4" />
            <ellipse cx="12" cy="0" rx="10" ry="4" />
            <ellipse cx="-8.5" cy="-8.5" rx="4" ry="9" transform="rotate(-45 -8.5 -8.5)" />
            <ellipse cx="8.5" cy="8.5" rx="4" ry="9" transform="rotate(-45 8.5 8.5)" />
            <circle cx="0" cy="0" r="3" fill="currentColor" fillOpacity="0.45" />
          </g>
          {/* Blossom 3 (Side accent flower) */}
          <g transform="translate(178 128) scale(0.78)">
            <ellipse cx="0" cy="-11" rx="3.8" ry="9.5" />
            <ellipse cx="0" cy="11" rx="3.8" ry="9.5" />
            <ellipse cx="-11" cy="0" rx="9.5" ry="3.8" />
            <ellipse cx="11" cy="0" rx="9.5" ry="3.8" />
            <circle cx="0" cy="0" r="2.8" fill="currentColor" fillOpacity="0.45" />
          </g>
          {/* Fine veined leaves */}
          <path d="M96 38 C108 18, 126 12, 140 16 C132 30, 114 40, 96 38 Z" />
          <path d="M100 35 L132 19" strokeOpacity="0.55" />
          <path d="M148 92 C170 86, 192 92, 206 106 C188 112, 166 108, 148 92 Z" />
          <path d="M154 94 L198 104" strokeOpacity="0.55" />
          <path d="M122 104 C132 124, 148 140, 166 146 C158 128, 144 112, 122 104 Z" />
          <circle cx="156" cy="164" r="4" fill="currentColor" fillOpacity="0.4" />
          <circle cx="192" cy="160" r="2.8" fill="currentColor" fillOpacity="0.35" />
        </g>
      </svg>
    );

    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-transparent px-3 pb-12 pt-6 sm:px-6 sm:pb-16 sm:pt-10`}
      >
        <div
          className={`relative z-10 mx-auto ${isMobileFrame ? 'max-w-[390px]' : 'max-w-[660px]'}`}
        >
          {/* Seamless Pure-White Minimalist Heritage Stationery Layout (No nested card box) */}
          <div className="relative overflow-hidden bg-transparent">
            {/* Top-Right Minimalist Fine-Line Floral Etching */}
            <MinimalBotanicalCorner className="absolute -right-6 -top-6 h-40 w-40 opacity-55 sm:h-52 sm:w-52" />

            {/* Bottom-Left Mirrored Minimalist Fine-Line Floral Etching */}
            <MinimalBotanicalCorner className="absolute -bottom-6 -left-6 h-40 w-40 rotate-180 opacity-55 sm:h-52 sm:w-52" />

            <div className="relative z-10 flex min-h-[540px] flex-col justify-between px-4 py-7 sm:min-h-[620px] sm:px-8 sm:py-10">
              {/* UPPER-LEFT FOCAL ZONE: TRADITIONAL CREST + INVITATION EYEBROW + BOLD COUPLE NAMES */}
              <div className="max-w-[88%] text-left">
                <div className="mb-5 inline-flex items-center gap-3">
                  <DuyenCrestSvg />
                </div>

                <EditableSlot
                  slotId="hero-eyebrow"
                  label="Lời mở đầu thiệp"
                  defaultText="TRÂN TRỌNG KÍNH MỜI BẠN\nTHAM DỰ LỄ CƯỚI CỦA"
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color }) => (
                    <p
                      style={color ? { color } : undefined}
                      className="whitespace-pre-line text-[11px] font-medium uppercase leading-relaxed tracking-[0.2em] text-[#7D5830] sm:text-xs"
                    >
                      {text}
                    </p>
                  )}
                </EditableSlot>

                <div className="mt-4 space-y-1">
                  <EditableSlot
                    slotId="hero-groom"
                    label="Tên chú rể"
                    defaultText={groom.toUpperCase()}
                    editableText
                    controls={subElementControls}
                  >
                    {({ text, color }) => (
                      <h1
                        style={{
                          fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                          ...(color ? { color } : {}),
                        }}
                        className="text-[2.35rem] font-semibold uppercase leading-[1.06] tracking-[0.06em] text-[#83521E] sm:text-[3.35rem]"
                      >
                        {text}
                      </h1>
                    )}
                  </EditableSlot>

                  <EditableSlot
                    slotId="hero-bride"
                    label="Tên cô dâu"
                    defaultText={`& ${bride.toUpperCase()}`}
                    editableText
                    controls={subElementControls}
                  >
                    {({ text, color }) => (
                      <p
                        style={{
                          fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                          ...(color ? { color } : {}),
                        }}
                        className="text-[2.35rem] font-semibold uppercase leading-[1.06] tracking-[0.06em] text-[#83521E] sm:text-[3.35rem]"
                      >
                        {text}
                      </p>
                    )}
                  </EditableSlot>
                </div>
              </div>

              {/* SUBTLE CLICKABLE COUPLE PORTRAIT MEDALLION (Balanced in middle-right breathing space) */}
              {card.heroPhotoUrl && (
                <div className="my-6 flex justify-end sm:my-7">
                  <div
                    data-image-asset="hero"
                    className="hero-image-frame relative w-[168px] overflow-hidden rounded-t-[90px] rounded-b-[20px] border-2 border-[#DFC79A] bg-[#FFFDF8] p-1.5 shadow-[0_14px_34px_-12px_rgba(122,78,29,0.28)] sm:w-[208px]"
                  >
                    <div className="aspect-[3/3.7] w-full overflow-hidden rounded-t-[82px] rounded-b-[14px]">
                      <img
                        src={card.heroPhotoUrl}
                        data-image-asset="hero"
                        alt={`${groom} & ${bride}`}
                        style={photoStyle}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* LOWER-RIGHT DIAGONAL BALANCE ZONE: TIME, DATE, LUNAR, VENUE & CLOSING NOTE */}
              <div className="ml-auto max-w-[92%] text-right sm:max-w-[82%]">
                <EditableSlot
                  slotId="hero-date"
                  label="Ngày giờ cử hành hôn lễ"
                  defaultText={`${timeFormatted}  |  ${dotDate}`}
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color }) => (
                    <p
                      style={color ? { color } : undefined}
                      className="text-lg font-bold tracking-[0.16em] text-[#7D4F1D] sm:text-2xl"
                    >
                      {text}
                    </p>
                  )}
                </EditableSlot>

                <p className="mt-1 text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#8D714D] sm:text-xs">
                  ({lunarUpper})
                </p>

                {primaryEvent && (
                  <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6E4922] sm:text-xs">
                    {primaryEvent.venueName}
                    {primaryEvent.address ? (
                      <span className="font-normal text-[#8D714D]"> | {primaryEvent.address}</span>
                    ) : null}
                  </p>
                )}

                {/* Minimalist Pale Gold Hairline & Diamond Divider */}
                <div className="my-3.5 flex items-center justify-end gap-2 text-[#B8904D]">
                  <span className="h-px w-20 bg-gradient-to-l from-[#C4A060] to-transparent sm:w-28" />
                  <span className="text-[10px]">❖ ❖</span>
                  <span className="h-px w-10 bg-gradient-to-r from-[#C4A060] to-transparent sm:w-14" />
                </div>

                <EditableSlot
                  slotId="hero-subtitle"
                  label="Lời cảm ơn cuối trang bìa"
                  defaultText="SỰ HIỆN DIỆN CỦA BẠN LÀ NIỀM VINH HẠNH\nCỦA GIA ĐÌNH CHÚNG TÔI !"
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color }) => (
                    <p
                      style={color ? { color } : undefined}
                      className="whitespace-pre-line text-[10.5px] font-medium uppercase leading-relaxed tracking-[0.14em] text-[#7E613E] sm:text-[11.5px]"
                    >
                      {text}
                    </p>
                  )}
                </EditableSlot>
              </div>
            </div>
          </div>

          {freeWatermark}
        </div>
      </section>
    );
  }

  // 0C. MẪU MỚI 1 — HỒNG NHUNG GẬP BA - HẠNH PHÚC VIÊN MÃN (3-TIER RED VELVET VERTICAL FOLDOUT)
  if (layout === 'vn-do-hong-gap-ba') {
    const parsedDate = new Date(card.targetIsoDate);
    const validDate = !Number.isNaN(parsedDate.getTime())
      ? parsedDate
      : new Date('2027-03-21T11:00:00+07:00');
    const weekdaysUpper = ['CHỦ NHẬT', 'THỨ HAI', 'THỨ BA', 'THỨ TƯ', 'THỨ NĂM', 'THỨ SÁU', 'THỨ BẢY'];
    const weekdayUpper = weekdaysUpper[validDate.getDay()];
    const dd = String(validDate.getDate()).padStart(2, '0');
    const mm = String(validDate.getMonth() + 1).padStart(2, '0');
    const yyyy = validDate.getFullYear();
    const fullUpperDate = `${weekdayUpper}, NGÀY ${dd} THÁNG ${mm} NĂM ${yyyy}`;
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];
    const [hourPart = '11', minutePart = '00'] = (card.weddingTimeDisplay || '11:00').split(':');
    const banquetHour = String(Math.max(8, Number(hourPart) - 1)).padStart(2, '0');
    const gInitial = (groom.trim().split(' ').pop() || 'T').charAt(0).toUpperCase();
    const bInitial = (bride.trim().split(' ').pop() || 'M').charAt(0).toUpperCase();

    const CornerScroll: React.FC<{ className?: string }> = ({ className = '' }) => (
      <svg
        viewBox="0 0 40 40"
        className={`pointer-events-none h-7 w-7 text-[#C81E2B]/75 ${className}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      >
        <path d="M2 2 H28 C20 2 16 6 16 12 C16 16 20 18 24 16 C27 14 27 10 23 9" />
        <path d="M2 2 V28 C2 20 6 16 12 16 C16 16 18 20 16 24 C14 27 10 27 9 23" />
        <circle cx="8" cy="8" r="2.2" fill="currentColor" opacity="0.6" />
      </svg>
    );

    return (
      <section className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#690D14]/68 via-[#8E1621]/40 to-transparent px-3 pb-12 pt-5 sm:px-6 sm:pb-16 sm:pt-8`}>
        <div
          className={`relative z-10 mx-auto ${isMobileFrame ? 'max-w-[390px]' : 'max-w-[560px]'}`}
        >
          {/* Outer Crimson Velvet 3-Fold Card Sheet */}
          <div className="overflow-hidden rounded-2xl border-2 border-[#C81E2B]/60 bg-[#9E1B24] p-2.5 shadow-[0_26px_70px_rgba(30,4,7,0.55)] sm:p-3.5">
            {/* ===== TIER 1: BURGUNDY VELVET TOP FLAP ===== */}
            <div className="relative overflow-hidden rounded-t-xl bg-gradient-to-br from-[#7A1018] via-[#9E1B24] to-[#690D14] px-5 py-7 text-white sm:px-8 sm:py-9">
              {/* Subtle damask floral texture overlay */}
              <div
                className="pointer-events-none absolute inset-0 opacity-15"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 20% 30%, #FDA4AF 1px, transparent 1.5px), radial-gradient(circle at 80% 70%, #FDE68A 1px, transparent 1.5px)',
                  backgroundSize: '24px 24px',
                }}
              />
              {/* Original watercolor rose cluster on top right */}
              <img
                src="/images/stickers/vn-rose-garland.webp"
                alt="Hoa hồng đỏ"
                className="pointer-events-none absolute -right-6 -top-2 h-28 w-48 object-cover opacity-95 drop-shadow-md sm:h-36 sm:w-60"
              />
              <div className="relative z-10 max-w-[60%] text-left">
                <EditableSlot
                  slotId="hero-kicker"
                  label="Lời cảm ơn nắp thiệp"
                  defaultText="Cảm Ơn"
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color }) => (
                    <p
                      style={{
                        fontFamily: '"Great Vibes", "Dancing Script", cursive',
                        ...(color ? { color } : {}),
                      }}
                      className="text-4xl leading-none text-white drop-shadow sm:text-5xl"
                    >
                      {text}
                    </p>
                  )}
                </EditableSlot>
                <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#FDE2E4]/90">
                  HẠNH PHÚC TRĂM NĂM
                </p>
              </div>
            </div>

            {/* Fold Crease 1 */}
            <div className="h-1.5 bg-gradient-to-b from-black/25 via-white/30 to-black/15" />

            {/* ===== TIER 2: MIDDLE WHITE PANEL — BỮA CƠM THÂN MẬT ===== */}
            <div className="relative bg-white/36 px-4 py-6 text-[#9E1B24] backdrop-blur-[6px] sm:px-6 sm:py-7">
              <CornerScroll className="absolute bottom-2 left-2 -rotate-90" />
              <CornerScroll className="absolute bottom-2 right-2 rotate-180" />

              <div className={`grid grid-cols-1 items-center gap-5 ${isMobileFrame ? '' : 'sm:grid-cols-12'}`}>
                {/* Left Column: Monogram + Heart 囍 + Original Minimalist Couple Line Art */}
                <div className={`flex flex-col items-center justify-center border-b border-[#F3D8DA] pb-4 ${isMobileFrame ? '' : 'sm:col-span-5 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-4'}`}>
                  <div className="flex items-center gap-1.5 font-serif text-2xl font-bold tracking-wider text-[#9E1B24]">
                    <span>{gInitial}</span>
                    <span className="text-sm text-[#E11D48]">♥</span>
                    <span>{bInitial}</span>
                  </div>
                  <p
                    style={{ fontFamily: '"Dancing Script", cursive' }}
                    className="mt-0.5 text-sm font-semibold text-[#B91C28]"
                  >
                    Hạnh Phúc
                  </p>
                  {/* Red Heart Crest holding 囍 */}
                  <div className="relative mt-2.5 flex flex-col items-center">
                    <svg viewBox="0 0 64 58" className="h-12 w-14 text-[#C81E2B]" fill="currentColor">
                      <path d="M32 54 C32 54 6 38 6 19 C6 10 13 4 21 4 C26 4 30 7 32 11 C34 7 38 4 43 4 C51 4 58 10 58 19 C58 38 32 54 32 54 Z" />
                    </svg>
                    <span className="absolute top-2.5 font-serif text-lg font-bold leading-none text-white">
                      囍
                    </span>
                    {/* Original minimalist couple silhouette line art */}
                    <svg
                      viewBox="0 0 80 46"
                      className="-mt-1 h-10 w-20 text-[#9E1B24]/80"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="32" cy="10" r="4.5" />
                      <circle cx="48" cy="11" r="4.2" />
                      <path d="M25 42 L27 20 C27 17 30 16 32 16 C35 16 37 18 37 21 L37 42" />
                      <path d="M48 16 C45 16 43 19 42 24 L37 42 H58 L53 24 C52 19 51 16 48 16 Z" />
                      <path d="M37 24 C39 25 41 25 43 24" />
                    </svg>
                  </div>
                </div>

                {/* Right Column: Bữa Cơm Thân Mật Details */}
                <div className={`text-center ${isMobileFrame ? '' : 'sm:col-span-7'}`}>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9E1B24]">
                    TRÂN TRỌNG KÍNH MỜI
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#6E262C]">
                    Tới dự bữa cơm thân mật chung vui cùng gia đình chúng tôi vào hồi{' '}
                    <span className="font-bold text-[#9E1B24]">
                      {banquetHour} giờ {minutePart} phút
                    </span>
                  </p>
                  <p className="mt-2 font-serif text-[12px] font-bold tracking-wide text-[#9E1B24]">
                    {fullUpperDate}
                  </p>
                  <p className="mt-0.5 text-[11px] italic text-[#8C5B60]">
                    ({card.lunarDateDisplay})
                  </p>
                  <p className="mt-2 text-[11px] font-medium leading-relaxed text-[#6E262C]">
                    Tại: {primaryEvent?.address || card.groom.familyAddress}
                  </p>
                </div>
              </div>
            </div>

            {/* Fold Crease 2 */}
            <div className="h-1.5 bg-gradient-to-b from-black/20 via-white/50 to-black/15" />

            {/* ===== TIER 3: BOTTOM WHITE PANEL — LỄ THÀNH HÔN ===== */}
            <div className="relative rounded-b-xl bg-white/36 px-5 py-7 text-center text-[#9E1B24] backdrop-blur-[6px] sm:px-8 sm:py-8">
              <CornerScroll className="absolute left-2 top-2" />
              <CornerScroll className="absolute right-2 top-2 rotate-90" />
              <CornerScroll className="absolute bottom-2 left-2 -rotate-90" />
              <CornerScroll className="absolute bottom-2 right-2 rotate-180" />

              <div className="relative z-10">
                <EditableSlot
                  slotId="hero-subtitle"
                  label="Tiêu đề kính mời"
                  defaultText="TRÂN TRỌNG KÍNH MỜI"
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color }) => (
                    <p
                      style={color ? { color } : undefined}
                      className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#9E1B24]"
                    >
                      {text}
                    </p>
                  )}
                </EditableSlot>
                <p className="mt-1 text-xs text-[#6E262C]">
                  Tới dự <span className="font-bold text-[#9E1B24]">{primaryEvent?.title || 'Lễ Thành Hôn'}</span> của hai con chúng tôi
                </p>

                {/* Couple Full Names */}
                <div className="my-4 flex flex-wrap items-center justify-center gap-2 border-y border-[#F3D8DA] py-3">
                  <EditableSlot
                    slotId="hero-groom"
                    label="Tên chú rể"
                    defaultText={card.groom.fullName}
                    editableText
                    controls={subElementControls}
                  >
                    {({ text, color }) => (
                      <h1
                        style={{
                          fontFamily: '"Dancing Script", cursive',
                          ...(color ? { color } : {}),
                        }}
                        className="text-3xl font-bold text-[#9E1B24] sm:text-4xl"
                      >
                        {text}
                      </h1>
                    )}
                  </EditableSlot>
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#FDF2F2] text-sm text-[#E11D48]">
                    ♥
                  </span>
                  <EditableSlot
                    slotId="hero-bride"
                    label="Tên cô dâu"
                    defaultText={card.bride.fullName}
                    editableText
                    controls={subElementControls}
                  >
                    {({ text, color }) => (
                      <h2
                        style={{
                          fontFamily: '"Dancing Script", cursive',
                          ...(color ? { color } : {}),
                        }}
                        className="text-3xl font-bold text-[#9E1B24] sm:text-4xl"
                      >
                        {text}
                      </h2>
                    )}
                  </EditableSlot>
                </div>

                <EditableSlot
                  slotId="hero-date"
                  label="Giờ cử hành hôn lễ"
                  defaultText={`Hôn lễ được tổ chức vào hồi ${hourPart} giờ ${minutePart} phút`}
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color }) => (
                    <p style={color ? { color } : undefined} className="text-xs font-medium text-[#6E262C]">
                      {text}
                    </p>
                  )}
                </EditableSlot>

                <p className="mt-1.5 font-serif text-sm font-bold tracking-wide text-[#9E1B24]">
                  {fullUpperDate}
                </p>
                <p className="mt-0.5 text-[11px] italic text-[#8C5B60]">
                  ({card.lunarDateDisplay})
                </p>

                <EditableSlot
                  slotId="hero-venue"
                  label="Địa điểm tổ chức"
                  defaultText={`Tại: ${primaryEvent?.venueName || 'Tư gia Nhà Trai'} — ${primaryEvent?.address || card.groom.familyAddress}`}
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color }) => (
                    <p
                      style={color ? { color } : undefined}
                      className="mt-2.5 text-xs font-semibold leading-relaxed text-[#6E262C]"
                    >
                      {text}
                    </p>
                  )}
                </EditableSlot>

                <p
                  style={{ fontFamily: '"Dancing Script", cursive' }}
                  className="mt-3 text-xl font-bold text-[#9E1B24]"
                >
                  Rất hân hạnh được đón tiếp !
                </p>

                {/* Nhà Trai | Nhà Gái Footer */}
                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#F3D8DA] pt-4 text-[11px] leading-snug text-[#6E262C]">
                  <div>
                    <p className="font-bold uppercase tracking-wider text-[#9E1B24]">Nhà Trai</p>
                    <p className="mt-1 font-medium">{card.groom.fatherName}</p>
                    <p className="font-medium">{card.groom.motherName}</p>
                  </div>
                  <div className="border-l border-[#F3D8DA] pl-2">
                    <p className="font-bold uppercase tracking-wider text-[#9E1B24]">Nhà Gái</p>
                    <p className="mt-1 font-medium">{card.bride.fatherName}</p>
                    <p className="font-medium">{card.bride.motherName}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Clean Editable Couple Photo Frame */}
          <div className="mt-4 overflow-hidden rounded-2xl border-2 border-[#E6C3C5]/50 bg-white/95 p-2 shadow-xl">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl">
              <img
                src={card.heroPhotoUrl}
                alt={`${groom} & ${bride}`}
                data-image-asset="hero"
                style={photoStyle}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="mt-5 flex justify-center">{freeWatermark}</div>
        </div>
      </section>
    );
  }

  // 0D-1. T2T-011 — SƯƠNG HỒNG ANH ĐÀO: CHỮ VIẾT TAY LỆCH NHỊP & ẢNH BO HỮU CƠ KHÔNG KHUNG
  if (layout === 'vn-kinh-mo-suong-hong') {
    const parsedDate = new Date(card.targetIsoDate);
    const validDate = !Number.isNaN(parsedDate.getTime())
      ? parsedDate
      : new Date('2027-04-11T18:00:00+07:00');
    const dd = String(validDate.getDate()).padStart(2, '0');
    const mm = String(validDate.getMonth() + 1).padStart(2, '0');
    const yyyy = validDate.getFullYear();
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];
    const timeShort =
      (card.weddingTimeDisplay || '18:00').match(/\d{1,2}:\d{2}/)?.[0] ||
      card.weddingTimeDisplay ||
      '18:00';

    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-transparent px-5 pb-8 pt-7 text-center text-[#45242D] sm:px-10 sm:pb-12 sm:pt-11`}
      >
        <div className={`relative z-10 mx-auto ${isMobileFrame ? 'max-w-[360px]' : 'max-w-[500px]'}`}>
          {/* Airy Asymmetric Oversized Calligraphy Couple Names (Zero Boxes) */}
          <div className="mb-6 flex flex-col">
            <EditableSlot
              slotId="hero-groom"
              label="Tên chú rể"
              defaultText={groom}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <h1
                  style={{
                    fontFamily: '"Great Vibes", "Playfair Display", cursive',
                    color: color || '#45242D',
                  }}
                  className="max-w-full self-start break-words px-2 py-1 text-[2.4rem] leading-[1.08] sm:pl-6 sm:text-[3.65rem]"
                >
                  {text}
                </h1>
              )}
            </EditableSlot>

            <div className="my-0.5 flex items-center justify-center gap-3">
              <span className="h-px w-10 bg-[#C97B8D]/45" />
              <span className="font-serif text-xl italic text-[#B85D72]">&amp;</span>
              <span className="h-px w-10 bg-[#C97B8D]/45" />
            </div>

            <EditableSlot
              slotId="hero-bride"
              label="Tên cô dâu"
              defaultText={bride}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <h2
                  style={{
                    fontFamily: '"Great Vibes", "Playfair Display", cursive',
                    color: color || '#45242D',
                  }}
                  className="max-w-full self-end break-words px-2 py-1 text-[2.4rem] leading-[1.08] sm:pr-6 sm:text-[3.65rem]"
                >
                  {text}
                </h2>
              )}
            </EditableSlot>
          </div>

          {/* Frameless Organic-Petal Silhouette Portrait + Whisper Vertical Date Ribbon */}
          <div className="relative mx-auto flex items-center justify-center">
            <div className="hero-image-frame relative aspect-[4/4.85] w-[78%] max-w-[330px] overflow-hidden rounded-[48%_52%_44%_56%/34%_36%_64%_66%] shadow-[0_26px_54px_-22px_rgba(128,48,72,0.42)] sm:w-[82%]">
              <img
                src={card.heroPhotoUrl}
                alt={`${groom} & ${bride}`}
                data-image-asset="hero"
                style={photoStyle}
                className="wedding-photo-vivid h-full w-full object-cover"
              />
            </div>

            <EditableSlot
              slotId="hero-date"
              label="Ngày cưới"
              defaultText={`${dd} · ${mm} · ${yyyy}`}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <p
                  style={{
                    writingMode: 'vertical-rl',
                    color: color || '#9E4B5E',
                  }}
                  className="ml-2 shrink-0 whitespace-nowrap font-serif text-[10.5px] font-semibold tracking-[0.24em] opacity-90 sm:ml-4 sm:text-xs sm:tracking-[0.28em]"
                >
                  {text}
                </p>
              )}
            </EditableSlot>
          </div>

          {/* Single Minimalist Whisper Footer Line */}
          <EditableSlot
            slotId="hero-venue"
            label="Giờ & địa điểm ngắn"
            defaultText={`${timeShort} · ${primaryEvent?.venueName || 'GEM CENTER'}`}
            editableText
            controls={subElementControls}
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="mt-6 text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#8E4354]"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          <div className="mt-4 flex justify-center">{freeWatermark}</div>
        </div>
      </section>
    );
  }

  // 0D-2. T2T-012 — RỪNG THÔNG ĐÀ LẠT: KÍNH KHÓI LỤC SÂU ĐIỆN ẢNH WIDESCREEN KHÔNG KHUNG
  if (layout === 'vn-kinh-mo-rung-thong') {
    const parsedDate = new Date(card.targetIsoDate);
    const validDate = !Number.isNaN(parsedDate.getTime())
      ? parsedDate
      : new Date('2027-05-02T16:30:00+07:00');
    const dd = String(validDate.getDate()).padStart(2, '0');
    const mm = String(validDate.getMonth() + 1).padStart(2, '0');
    const yyyy = validDate.getFullYear();
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];
    const timeShort =
      (card.weddingTimeDisplay || '16:30').match(/\d{1,2}:\d{2}/)?.[0] ||
      card.weddingTimeDisplay ||
      '16:30';

    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-8 pt-6 text-[#F2F7F3] sm:px-8 sm:pb-12 sm:pt-10`}
      >
        <div className={`relative z-10 mx-auto ${isMobileFrame ? 'max-w-[380px]' : 'max-w-[660px]'}`}>
          {/* Frameless 16:10 Cinema Widescreen Hero Photo */}
          <div className="hero-image-frame relative aspect-[16/10.5] w-full overflow-hidden rounded-[18px] shadow-[0_28px_60px_-24px_rgba(0,0,0,0.65)]">
            <img
              src={card.heroPhotoUrl}
              alt={`${groom} & ${bride}`}
              data-image-asset="hero"
              style={photoStyle}
              className="wedding-photo-vivid h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#091811]/65 via-transparent to-transparent"
            />
            <span className="pointer-events-none absolute bottom-3 left-4 text-[9.5px] font-semibold uppercase tracking-[0.3em] text-[#E6CE97]/90">
              DALAT · {yyyy}
            </span>
          </div>

          {/* Minimalist Architectural Split Bar: Giant Date Numeral Left + Crisp Couple Names Right */}
          <div className="mt-6 flex items-end justify-between gap-3 border-b border-[#DFC48C]/25 pb-5 text-left sm:gap-4">
            <EditableSlot
              slotId="hero-date"
              label="Ngày cưới"
              defaultText={`${dd}/${mm}`}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <div className="shrink-0">
                  <p
                    style={{
                      fontFamily: '"Cormorant Garamond", Georgia, serif',
                      color: color || '#E6CE97',
                    }}
                    className="text-[2.15rem] font-light leading-none tracking-tight sm:text-[3.5rem]"
                  >
                    {text}
                  </p>
                  <p className="mt-1 whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.2em] text-[#C8DFCE]/80 sm:text-[9.5px] sm:tracking-[0.26em]">
                    {timeShort} · {heroWeekday}
                  </p>
                </div>
              )}
            </EditableSlot>

            <div className="min-w-0 flex-1 text-right">
              <div className="flex flex-col items-end">
                <EditableSlot
                  slotId="hero-groom"
                  label="Tên chú rể"
                  defaultText={groom}
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color }) => (
                    <h1
                      style={{
                        fontFamily: '"Playfair Display", Georgia, serif',
                        color: color || '#F7FBF8',
                      }}
                      className="break-words text-xl font-medium leading-tight tracking-wide sm:text-[2.1rem]"
                    >
                      {text}
                    </h1>
                  )}
                </EditableSlot>
                <EditableSlot
                  slotId="hero-bride"
                  label="Tên cô dâu"
                  defaultText={bride}
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color }) => (
                    <h2
                      style={{
                        fontFamily: '"Playfair Display", Georgia, serif',
                        color: color || '#F7FBF8',
                      }}
                      className="break-words text-xl font-medium leading-tight tracking-wide sm:text-[2.1rem]"
                    >
                      <span className="mr-1.5 font-serif text-base italic text-[#E6CE97] sm:text-lg">&amp;</span>
                      {text}
                    </h2>
                  )}
                </EditableSlot>
              </div>
              {primaryEvent && (
                <EditableSlot
                  slotId="hero-venue"
                  label="Địa điểm ngắn"
                  defaultText={primaryEvent.venueName}
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color }) => (
                    <p
                      style={color ? { color } : undefined}
                      className="mt-1.5 break-words text-[9.5px] uppercase leading-snug tracking-[0.16em] text-[#C8DFCE]/80 sm:text-[10px] sm:tracking-[0.2em]"
                    >
                      {text}
                    </p>
                  )}
                </EditableSlot>
              )}
            </div>
          </div>

          <div className="mt-4 flex justify-center">{freeWatermark}</div>
        </div>
      </section>
    );
  }

  // 0D-3. T2T-013 — HOÀNG HÔN ÁO DÀI: CỬA SỔ ẢNH KÉP SO LE KHÔNG KHUNG & MONOGRAM VÀNG NẮNG
  if (layout === 'vn-kinh-mo-hoang-hon') {
    const parsedDate = new Date(card.targetIsoDate);
    const validDate = !Number.isNaN(parsedDate.getTime())
      ? parsedDate
      : new Date('2027-06-20T11:30:00+07:00');
    const dd = String(validDate.getDate()).padStart(2, '0');
    const mm = String(validDate.getMonth() + 1).padStart(2, '0');
    const yyyy = validDate.getFullYear();
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];
    const timeShort =
      (card.weddingTimeDisplay || '11:30').match(/\d{1,2}:\d{2}/)?.[0] ||
      card.weddingTimeDisplay ||
      '11:30';
    const gInitial = (groom.trim().split(' ').pop() || 'H').charAt(0).toUpperCase();
    const bInitial = (bride.trim().split(' ').pop() || 'C').charAt(0).toUpperCase();

    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-8 pt-7 text-center text-[#342618] sm:px-9 sm:pb-12 sm:pt-11`}
      >
        <div className={`relative z-10 mx-auto ${isMobileFrame ? 'max-w-[380px]' : 'max-w-[600px]'}`}>
          {/* Sculpted Minimal Champagne Monogram + Date Whisper */}
          <div className="flex flex-col items-center">
            <span
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className="text-2xl font-light tracking-[0.34em] text-[#946A2A] sm:text-3xl"
            >
              {gInitial} — {bInitial}
            </span>
            <EditableSlot
              slotId="hero-date"
              label="Ngày cưới"
              defaultText={`${dd} · ${mm} · ${yyyy}`}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <p
                  style={color ? { color } : undefined}
                  className="mt-1 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#7D6138]"
                >
                  {text}
                </p>
              )}
            </EditableSlot>
          </div>

          {/* Staggered Frameless Twin-Pane Vertical Diptych (Zero Heavy Frames!) */}
          <div className="mx-auto mt-6 grid max-w-[500px] grid-cols-2 items-start gap-3 sm:gap-5">
            <div className="hero-image-frame aspect-[3/4.5] w-full overflow-hidden rounded-t-[110px] rounded-b-[14px] shadow-[0_24px_48px_-20px_rgba(92,64,24,0.38)]">
              <img
                src={card.heroPhotoUrl}
                alt={`${groom} & ${bride}`}
                data-image-asset="hero"
                style={photoStyle}
                className="wedding-photo-vivid h-full w-full object-cover"
              />
            </div>

            <div className="mt-7 aspect-[3/4.5] w-full overflow-hidden rounded-t-[14px] rounded-b-[110px] shadow-[0_24px_48px_-20px_rgba(92,64,24,0.34)] sm:mt-10">
              <img
                src={secondPhoto}
                alt="Khoảnh khắc hoàng hôn"
                data-image-asset="gallery:1"
                className="wedding-photo-vivid h-full w-full object-cover object-top"
              />
            </div>
          </div>

          {/* Monumental Uppercase Editorial Serif Names */}
          <div className="mt-7 flex flex-wrap items-baseline justify-center gap-x-2.5 gap-y-1">
            <EditableSlot
              slotId="hero-groom"
              label="Tên chú rể"
              defaultText={groom}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <h1
                  style={{
                    fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                    color: color || '#342618',
                  }}
                  className="text-[1.85rem] font-semibold uppercase tracking-[0.14em] sm:text-[2.45rem]"
                >
                  {text}
                </h1>
              )}
            </EditableSlot>
            <span className="font-serif text-xl italic text-[#A87D37]">&amp;</span>
            <EditableSlot
              slotId="hero-bride"
              label="Tên cô dâu"
              defaultText={bride}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <h2
                  style={{
                    fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                    color: color || '#342618',
                  }}
                  className="text-[1.85rem] font-semibold uppercase tracking-[0.14em] sm:text-[2.45rem]"
                >
                  {text}
                </h2>
              )}
            </EditableSlot>
          </div>

          <EditableSlot
            slotId="hero-venue"
            label="Giờ & địa điểm ngắn"
            defaultText={`${timeShort} · ${primaryEvent?.venueName || 'JW MARRIOTT HANOI'}`}
            editableText
            controls={subElementControls}
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="mt-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8E6830]"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          <div className="mt-4 flex justify-center">{freeWatermark}</div>
        </div>
      </section>
    );
  }

  // 0D. T2T-010 — CÁNH LƯỢN TINH KHÔI: POSTER TẠP CHÍ VOGUE TRÀN VIỀN KHÔNG KHUNG
  if (layout === 'vn-canh-luon-tinh-khoi') {
    const parsedDate = new Date(card.targetIsoDate);
    const validDate = !Number.isNaN(parsedDate.getTime())
      ? parsedDate
      : new Date('2027-03-28T11:30:00+07:00');
    const dd = String(validDate.getDate()).padStart(2, '0');
    const mm = String(validDate.getMonth() + 1).padStart(2, '0');
    const yyyy = validDate.getFullYear();
    const dotDate = `${dd} · ${mm} · ${yyyy}`;
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];
    const timeShort =
      (card.weddingTimeDisplay || '11:30').match(/\d{1,2}:\d{2}/)?.[0] ||
      card.weddingTimeDisplay ||
      '11:30';

    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-8 pt-6 text-center text-[#241F1C] sm:px-8 sm:pb-12 sm:pt-9`}
      >
        <div
          className={`relative z-10 mx-auto ${isMobileFrame ? 'max-w-[380px]' : 'max-w-[540px]'}`}
        >
          {/* Minimalist Whisper Top Bar */}
          <div className="mb-4 flex items-center justify-between border-b border-[#241F1C]/15 pb-2.5 text-[9.5px] font-semibold uppercase tracking-[0.28em] text-[#6B5D4D]">
            <EditableSlot
              slotId="hero-subtitle"
              label="Nhãn đầu trang"
              defaultText="SAVE THE DATE"
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <span style={color ? { color } : undefined}>{text}</span>
              )}
            </EditableSlot>
            <EditableSlot
              slotId="hero-date"
              label="Ngày cưới"
              defaultText={dotDate}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <span style={color ? { color } : undefined}>{text}</span>
              )}
            </EditableSlot>
          </div>

          {/* Frameless Full-Width Vogue Editorial Photo with Soft Ivory Mist Fade & Floating Couple Names */}
          <div className="hero-image-frame relative aspect-[4/4.9] w-full overflow-hidden rounded-[22px] shadow-[0_26px_60px_-26px_rgba(32,24,18,0.34)]">
            <img
              src={card.heroPhotoUrl}
              alt={`${groom} & ${bride}`}
              data-image-asset="hero"
              style={photoStyle}
              className="wedding-photo-vivid h-full w-full object-cover"
            />
            {/* Soft Luminous Ivory Bottom Mist Fade */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#FAF7F2]/95 via-[#FAF7F2]/62 to-transparent"
            />

            {/* Floating Editorial Italic Couple Names Right Over the Soft Mist */}
            <div className="absolute inset-x-4 bottom-5 z-20 flex flex-col items-center">
              <div className="flex flex-wrap items-baseline justify-center gap-x-2.5">
                <EditableSlot
                  slotId="hero-groom"
                  label="Tên chú rể"
                  defaultText={groom}
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color }) => (
                    <h1
                      style={{
                        fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                        color: color || '#241F1C',
                      }}
                      className="text-[2.25rem] italic font-medium leading-none sm:text-[3.1rem]"
                    >
                      {text}
                    </h1>
                  )}
                </EditableSlot>
                <span className="font-serif text-xl italic text-[#8B7344]">&amp;</span>
                <EditableSlot
                  slotId="hero-bride"
                  label="Tên cô dâu"
                  defaultText={bride}
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color }) => (
                    <h2
                      style={{
                        fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                        color: color || '#241F1C',
                      }}
                      className="text-[2.25rem] italic font-medium leading-none sm:text-[3.1rem]"
                    >
                      {text}
                    </h2>
                  )}
                </EditableSlot>
              </div>
            </div>
          </div>

          {/* Single Clean Whisper Line Underneath */}
          <EditableSlot
            slotId="hero-venue"
            label="Giờ & địa điểm ngắn"
            defaultText={`${timeShort} · ${primaryEvent?.venueName || 'RIVERSIDE PALACE'}`}
            editableText
            controls={subElementControls}
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="mt-4 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#7A6A56]"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          <div className="mt-4 flex justify-center">{freeWatermark}</div>
        </div>
      </section>
    );
  }

  // 0E. MẪU MỚI 3 — MẪU ĐƠN HỒNG PHẤN - VƯỜN XUÂN LÃNG MẠN (PHOTO TOP + PEONY ARCH + BLUSH CARD)
  if (layout === 'vn-hoa-mau-don-vuon-xuan') {
    const parsedDate = new Date(card.targetIsoDate);
    const validDate = !Number.isNaN(parsedDate.getTime())
      ? parsedDate
      : new Date('2027-06-15T18:00:00+07:00');
    const weekdaysUpper = ['CHỦ NHẬT', 'THỨ HAI', 'THỨ BA', 'THỨ TƯ', 'THỨ NĂM', 'THỨ SÁU', 'THỨ BẢY'];
    const weekdayUpper = weekdaysUpper[validDate.getDay()];
    const dd = String(validDate.getDate()).padStart(2, '0');
    const mm = String(validDate.getMonth() + 1).padStart(2, '0');
    const yyyy = validDate.getFullYear();
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];

    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-10 pt-5 sm:px-8 sm:pb-12 sm:pt-8`}>
        <div
          className={`relative z-10 mx-auto ${isMobileFrame ? 'max-w-[390px]' : 'max-w-[540px]'}`}
        >
          {/* Seamless Pure-White Rose Blush Editorial Layout (No nested boxes, no repeated floral clipart) */}
          <div className="relative text-center text-[#5C2432]">
            {/* ===== TOP FRAMED COUPLE PORTRAIT ===== */}
            <div className="mx-auto overflow-hidden rounded-2xl border border-[#E6C2CA] bg-white p-1.5 shadow-[0_14px_34px_rgba(92,36,50,0.1)]">
              <div className="relative aspect-[16/11] w-full overflow-hidden rounded-xl">
                <img
                  src={card.heroPhotoUrl}
                  alt={`${groom} & ${bride}`}
                  data-image-asset="hero"
                  style={photoStyle}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            {/* ===== DELICATE DOUBLE WEDDING RINGS HAIRLINE EMBLEM ===== */}
            <div className="mt-6 flex items-center justify-center gap-3 text-[#9E4B5E]">
              <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#DCB3BC]" />
              <svg
                viewBox="0 0 48 24"
                className="h-6 w-12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
              >
                <circle cx="18" cy="12" r="8" />
                <circle cx="30" cy="12" r="8" />
              </svg>
              <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#DCB3BC]" />
            </div>

            {/* ===== PURE-WHITE EDITORIAL INVITATION TYPOGRAPHY ===== */}
            <div className="relative px-2 pb-4 pt-4 sm:px-6">
              <div className="relative z-10">
                <EditableSlot
                  slotId="hero-kicker"
                  label="Tiêu đề kính mời"
                  defaultText="TRÂN TRỌNG KÍNH MỜI"
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color }) => (
                    <p
                      style={color ? { color } : undefined}
                      className="text-[10.5px] font-semibold uppercase tracking-[0.28em] text-[#87626A]"
                    >
                      {text}
                    </p>
                  )}
                </EditableSlot>

                {/* Large Romantic Italic Couple Names */}
                <div className="mt-4">
                  <EditableSlot
                    slotId="hero-groom"
                    label="Tên chú rể"
                    defaultText={card.groom.fullName}
                    editableText
                    controls={subElementControls}
                  >
                    {({ text, color }) => (
                      <h1
                        style={{
                          fontFamily: '"Playfair Display", Georgia, serif',
                          ...(color ? { color } : {}),
                        }}
                        className="text-3xl italic font-normal leading-tight text-[#5C2432] sm:text-5xl"
                      >
                        {text}
                      </h1>
                    )}
                  </EditableSlot>
                  <p
                    style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                    className="my-1.5 text-lg italic text-[#9E4B5E] sm:text-xl"
                  >
                    và
                  </p>
                  <EditableSlot
                    slotId="hero-bride"
                    label="Tên cô dâu"
                    defaultText={card.bride.fullName}
                    editableText
                    controls={subElementControls}
                  >
                    {({ text, color }) => (
                      <h2
                        style={{
                          fontFamily: '"Playfair Display", Georgia, serif',
                          ...(color ? { color } : {}),
                        }}
                        className="text-3xl italic font-normal leading-tight text-[#5C2432] sm:text-5xl"
                      >
                        {text}
                      </h2>
                    )}
                  </EditableSlot>
                </div>

                {/* Classic 3-Column Date Block */}
                <EditableSlot
                  slotId="hero-date"
                  label="Khối ngày giờ cưới"
                  defaultText={`${weekdayUpper} | ${dd} · ${mm} · ${yyyy} | ${card.weddingTimeDisplay}`}
                  controls={subElementControls}
                >
                  {({ color }) => (
                    <div
                      style={color ? { color } : undefined}
                      className="mx-auto mt-6 grid max-w-[340px] grid-cols-[1fr_auto_1fr] items-center text-[#5C2432]"
                    >
                      <div className="min-w-0 pr-2.5 text-right sm:pr-3">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] sm:text-[11px] sm:tracking-[0.16em]">
                          {weekdayUpper}
                        </p>
                      </div>
                      <div className="border-x border-[#DCB3BC] px-3 py-0.5 text-center sm:px-4">
                        <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#87626A] sm:tracking-[0.2em]">
                          THÁNG {mm}
                        </p>
                        <p className="font-serif text-3xl font-bold leading-none text-[#5C2432]">
                          {dd}
                        </p>
                        <p className="mt-0.5 text-[10px] font-semibold tracking-[0.16em] text-[#87626A] sm:tracking-[0.18em]">
                          {yyyy}
                        </p>
                      </div>
                      <div className="min-w-0 pl-2.5 text-left sm:pl-3">
                        <p className="text-[11px] font-semibold tracking-[0.1em] sm:text-[12px] sm:tracking-[0.12em]">
                          {card.weddingTimeDisplay}
                        </p>
                      </div>
                    </div>
                  )}
                </EditableSlot>

                <p className="mt-2.5 text-[11px] italic text-[#87626A]">
                  ({card.lunarDateDisplay})
                </p>

                {/* Venue & Address */}
                <div className="mt-5 space-y-1">
                  <EditableSlot
                    slotId="hero-venue"
                    label="Địa điểm tổ chức"
                    defaultText={primaryEvent?.venueName || 'Rose Garden Pavilion'}
                    editableText
                    controls={subElementControls}
                  >
                    {({ text, color }) => (
                      <p
                        style={color ? { color } : undefined}
                        className="font-serif text-sm font-bold uppercase tracking-[0.14em] text-[#5C2432]"
                      >
                        {text}
                      </p>
                    )}
                  </EditableSlot>
                  <p className="text-xs italic leading-relaxed text-[#7D575E]">
                    {primaryEvent?.address || card.groom.familyAddress}
                  </p>
                </div>

                <p className="mt-5 font-serif text-xs font-medium tracking-[0.16em] text-[#9E4B5E]">
                  Rất hân hạnh được đón tiếp
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-center">{freeWatermark}</div>
        </div>
      </section>
    );
  }

  // 0F. MẪU MỚI 4 — BÁCH HỢP TRẮNG - KHUNG ĐA GIÁC ÁNH KIM (DUAL WHITE CARDS + GOLD POLYGON + ORIENTAL LILIES)
  if (layout === 'vn-bach-hop-khung-vang') {
    const parsedDate = new Date(card.targetIsoDate);
    const validDate = !Number.isNaN(parsedDate.getTime())
      ? parsedDate
      : new Date('2027-05-23T17:00:00+07:00');
    const weekdaysUpper = ['CHỦ NHẬT', 'THỨ HAI', 'THỨ BA', 'THỨ TƯ', 'THỨ NĂM', 'THỨ SÁU', 'THỨ BẢY'];
    const weekdayUpper = weekdaysUpper[validDate.getDay()];
    const dd = String(validDate.getDate()).padStart(2, '0');
    const mm = String(validDate.getMonth() + 1).padStart(2, '0');
    const yyyy = validDate.getFullYear();
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];
    const [hourPart = '17', minutePart = '00'] = (card.weddingTimeDisplay || '17:00').split(':');

    const splitTwoTierName = (full: string) => {
      const parts = full.trim().split(/\s+/);
      if (parts.length <= 1) return { top: '', bottom: full };
      return {
        top: parts.slice(0, -1).join(' ').toUpperCase(),
        bottom: parts[parts.length - 1],
      };
    };

    const groomSplit = splitTwoTierName(card.groom.fullName);
    const brideSplit = splitTwoTierName(card.bride.fullName);

    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-3 pb-12 pt-6 sm:px-6 sm:pb-16 sm:pt-10`}>
        <div
          className={`relative z-10 mx-auto ${isMobileFrame ? 'max-w-[390px]' : 'max-w-[880px]'}`}
        >
          {/* Dual Architectural White Columns directly on pure white paper (Zero duplicate floral stickers) */}
          <div className={`grid grid-cols-1 gap-6 ${isMobileFrame ? '' : 'md:grid-cols-2'}`}>
            {/* ===== PANEL 1: THIỆP MỜI TIỆC — KHUNG ĐA GIÁC ÁNH KIM ===== */}
            <div className="relative overflow-hidden bg-transparent px-6 pb-12 pt-10 text-center text-[#243B2B] sm:px-8 sm:pb-14 sm:pt-12">
              {/* Thin Champagne Gold Polygon SVG Frame */}
              <svg
                viewBox="0 0 320 460"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-2 h-[calc(100%-16px)] w-[calc(100%-16px)]"
                fill="none"
              >
                <polygon
                  points="62,6 258,6 314,72 314,388 258,454 62,454 6,388 6,72"
                  stroke="#C5A059"
                  strokeWidth="1.2"
                />
                <polygon
                  points="74,14 246,14 306,82 306,378 246,446 74,446 14,378 14,82"
                  stroke="#D8BD82"
                  strokeWidth="0.7"
                  opacity="0.75"
                />
              </svg>

              <div className="relative z-20">
                {/* Signature Two-Tier Typography: Uppercase Serif Surname + Script Given Name */}
                <EditableSlot
                  slotId="hero-groom"
                  label="Tên chú rể"
                  defaultText={card.groom.fullName}
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color }) => {
                    const split = splitTwoTierName(text);
                    return (
                      <div className="flex flex-col items-center">
                        {split.top && (
                          <span
                            style={color ? { color } : undefined}
                            className="font-serif text-lg font-semibold uppercase tracking-[0.22em] text-[#243B2B] sm:text-xl"
                          >
                            {split.top}
                          </span>
                        )}
                        <h1
                          style={{
                            fontFamily: '"Great Vibes", "Dancing Script", cursive',
                            ...(color ? { color } : {}),
                          }}
                          className="-mt-1 text-4xl font-normal leading-none text-[#3D5A45] sm:text-5xl"
                        >
                          {split.bottom}
                        </h1>
                      </div>
                    );
                  }}
                </EditableSlot>

                <EditableSlot
                  slotId="hero-bride"
                  label="Tên cô dâu"
                  defaultText={card.bride.fullName}
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color }) => {
                    const split = splitTwoTierName(text);
                    return (
                      <div className="mt-2.5 flex flex-col items-center">
                        {split.top && (
                          <span
                            style={color ? { color } : undefined}
                            className="font-serif text-lg font-semibold uppercase tracking-[0.22em] text-[#243B2B] sm:text-xl"
                          >
                            {split.top}
                          </span>
                        )}
                        <h2
                          style={{
                            fontFamily: '"Great Vibes", "Dancing Script", cursive',
                            ...(color ? { color } : {}),
                          }}
                          className="-mt-1 text-4xl font-normal leading-none text-[#3D5A45] sm:text-5xl"
                        >
                          {split.bottom}
                        </h2>
                      </div>
                    );
                  }}
                </EditableSlot>

                <EditableSlot
                  slotId="hero-subtitle"
                  label="Tiêu đề kính mời"
                  defaultText="TRÂN TRỌNG KÍNH MỜI"
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color }) => (
                    <p
                      style={color ? { color } : undefined}
                      className="mt-5 text-[10px] font-bold uppercase tracking-[0.26em] text-[#8C6B28]"
                    >
                      {text}
                    </p>
                  )}
                </EditableSlot>
                <div className="mx-auto my-2.5 h-px w-36 bg-[#E5DEC9]" />
                <p className="text-[10px] font-semibold uppercase leading-relaxed tracking-[0.14em] text-[#556B5B]">
                  Đến dự buổi tiệc rượu chung vui cùng gia đình chúng tôi tại
                </p>

                <EditableSlot
                  slotId="hero-venue"
                  label="Tên trung tâm tiệc cưới"
                  defaultText={primaryEvent?.venueName || 'Grand Lotus Center'}
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color }) => (
                    <p
                      style={{
                        fontFamily: '"Great Vibes", "Dancing Script", cursive',
                        ...(color ? { color } : {}),
                      }}
                      className="mt-2 text-2xl text-[#243B2B] sm:text-3xl"
                    >
                      {text}
                    </p>
                  )}
                </EditableSlot>

                {/* Vertical-Rule Date & Address Block */}
                <div className="mx-auto mt-4 flex max-w-[290px] items-center justify-center gap-3 text-left">
                  <div className="border-x border-[#243B2B]/55 px-3 py-1 text-center">
                    <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#556B5B]">
                      {weekdayUpper}
                    </p>
                    <p className="font-serif text-3xl font-bold leading-none text-[#243B2B]">
                      {dd}
                    </p>
                    <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#556B5B]">
                      TH.{mm} · {yyyy}
                    </p>
                  </div>
                  <div className="text-[10.5px] leading-relaxed text-[#334638]">
                    <p className="font-bold text-[#243B2B]">
                      VÀO LÚC: {hourPart} GIỜ {minutePart}
                    </p>
                    <p className="mt-0.5 text-[#556B5B]">
                      {primaryEvent?.address || card.groom.familyAddress}
                    </p>
                  </div>
                </div>

                <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6B7D6F]">
                  Hân hạnh được đón tiếp!
                </p>
              </div>
            </div>

            {/* ===== PANEL 2: THIỆP BÁO HỶ — KHUNG ĐÔI TỐI GIẢN ===== */}
            <div className="relative overflow-hidden bg-transparent px-6 pb-12 pt-10 text-center text-[#243B2B] sm:px-8 sm:pt-12">
              {/* Rounded Champagne Gold Double Frame */}
              <div className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#C5A059]/75" />
              <div className="pointer-events-none absolute inset-4 rounded-lg border border-[#E5D2A3]/55" />

              <div className="relative z-20">
                <EditableSlot
                  slotId="hero-kicker"
                  label="Tiêu đề báo tin"
                  defaultText="TRÂN TRỌNG BÁO TIN"
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color }) => (
                    <p
                      style={color ? { color } : undefined}
                      className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#8C6B28]"
                    >
                      {text}
                    </p>
                  )}
                </EditableSlot>
                <p className="mt-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#3D5A45]">
                  Lễ Thành Hôn của con chúng tôi
                </p>

                <div className="mt-4 space-y-2">
                  <div>
                    {groomSplit.top && (
                      <p className="font-serif text-base font-semibold uppercase tracking-[0.22em] text-[#243B2B]">
                        {groomSplit.top}
                      </p>
                    )}
                    <p
                      style={{ fontFamily: '"Great Vibes", "Dancing Script", cursive' }}
                      className="-mt-1 text-3xl text-[#3D5A45] sm:text-4xl"
                    >
                      {groomSplit.bottom}
                    </p>
                  </div>
                  <div>
                    {brideSplit.top && (
                      <p className="font-serif text-base font-semibold uppercase tracking-[0.22em] text-[#243B2B]">
                        {brideSplit.top}
                      </p>
                    )}
                    <p
                      style={{ fontFamily: '"Great Vibes", "Dancing Script", cursive' }}
                      className="-mt-1 text-3xl text-[#3D5A45] sm:text-4xl"
                    >
                      {brideSplit.bottom}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#556B5B]">
                  Hôn lễ được cử hành tại tư gia
                </p>

                {/* Horizontal 3-Cell Gold-Ruled Date Block */}
                <EditableSlot
                  slotId="hero-date"
                  label="Khối ngày giờ báo hỷ"
                  defaultText={`${hourPart}h${minutePart} | ${dd}.${mm}.${yyyy}`}
                  controls={subElementControls}
                >
                  {({ color }) => (
                    <div style={color ? { color } : undefined} className="mx-auto mt-3.5 max-w-[270px]">
                      <p className="text-[9.5px] font-bold uppercase tracking-[0.22em] text-[#6B7D6F]">
                        {weekdayUpper}
                      </p>
                      <div className="mt-1 grid grid-cols-3 items-center border-y border-[#C5A059]/60 py-1.5">
                        <span className="font-serif text-sm font-bold text-[#243B2B]">
                          {hourPart}h{minutePart}
                        </span>
                        <span className="font-serif text-2xl font-bold text-[#243B2B]">{dd}</span>
                        <span className="font-serif text-sm font-bold text-[#243B2B]">{yyyy}</span>
                      </div>
                      <p className="mt-1 text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#6B7D6F]">
                        THÁNG {Number(mm)}
                      </p>
                    </div>
                  )}
                </EditableSlot>

                <p className="mt-1.5 text-[10.5px] italic text-[#6B7D6F]">
                  ({card.lunarDateDisplay})
                </p>

                {/* Nhà Trai | Nhà Gái */}
                <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[#E5DEC9] pt-4 text-[10px] leading-snug text-[#334638] sm:gap-3">
                  <div className="min-w-0 break-words px-0.5">
                    <p className="font-bold uppercase tracking-[0.14em] text-[#8C6B28] sm:tracking-[0.16em]">NHÀ TRAI</p>
                    <p className="mt-1 font-semibold">{card.groom.fatherName}</p>
                    <p className="font-semibold">{card.groom.motherName}</p>
                  </div>
                  <div className="min-w-0 break-words border-l border-[#E5DEC9] pl-2.5 sm:pl-3">
                    <p className="font-bold uppercase tracking-[0.14em] text-[#8C6B28] sm:tracking-[0.16em]">NHÀ GÁI</p>
                    <p className="mt-1 font-semibold">{card.bride.fatherName}</p>
                    <p className="font-semibold">{card.bride.motherName}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Clean Champagne-Gold Framed Couple Photo Strip (1-tap editable) */}
          <div className="mt-5 overflow-hidden rounded-2xl border border-[#D4B97B]/70 bg-white p-2.5 shadow-md">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl sm:aspect-[21/9]">
              <img
                src={card.heroPhotoUrl}
                alt={`${groom} & ${bride}`}
                data-image-asset="hero"
                style={photoStyle}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-center">{freeWatermark}</div>
        </div>
      </section>
    );
  }

  // 0B. MẪU ĐẶC BIỆT — THIỆP GẬP BA HOA XANH NAVY TINH KHÔI (3-TIER ACCORDION FOLD)
  if (layout === 'vn-hoa-xanh-navy') {
    const parsedDate = new Date(card.targetIsoDate);
    const validDate = !Number.isNaN(parsedDate.getTime())
      ? parsedDate
      : new Date('2027-12-19T11:00:00+07:00');
    const weekdaysUpper = ['CHỦ NHẬT', 'THỨ HAI', 'THỨ BA', 'THỨ TƯ', 'THỨ NĂM', 'THỨ SÁU', 'THỨ BẢY'];
    const weekdayUpper = weekdaysUpper[validDate.getDay()];
    const dd = String(validDate.getDate()).padStart(2, '0');
    const mm = String(validDate.getMonth() + 1).padStart(2, '0');
    const yyyy = validDate.getFullYear();
    const dotDate = `${dd}.${mm}.${yyyy}`;
    const spacedDate = `${dd} · ${mm} · ${yyyy}`;
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];
    const hourOnly = (card.weddingTimeDisplay || '11:00').split(':')[0] || '11';

    const timelineItems =
      card.timeline && card.timeline.length >= 4
        ? card.timeline.slice(0, 4)
        : [
            { id: 'nv-1', time: '10:30', title: 'ĐÓN KHÁCH' },
            { id: 'nv-2', time: '11:00', title: 'NGHI THỨC THÀNH HÔN' },
            { id: 'nv-3', time: '11:30', title: 'KHAI TIỆC' },
            { id: 'nv-4', time: '12:30', title: 'CHỤP ẢNH' },
          ];

    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-transparent pb-6 text-[#1E293B] sm:pb-8`}
      >
        <div className="mx-auto w-full">
          {freeWatermark}

          {/* Unified Pure-White Porcelain Paper Sheet (no nested box-inside-box!) */}
          <div className="relative overflow-hidden bg-transparent">
            {/* ==================== TIER 1: TOP CALLIGRAPHY FLAP ==================== */}
            <div className="relative overflow-hidden px-5 pb-8 pt-6 sm:px-10 sm:pb-10 sm:pt-9">
              {/* Top-Right Watercolor Navy Floral Cluster draping across Fold 1 */}
              <img
                src="/images/stickers/vn-navy-floral.webp"
                alt="Hoa hồng xanh Navy"
                className="pointer-events-none absolute -right-5 -top-3 z-10 h-40 w-40 object-contain sm:-right-4 sm:-top-2 sm:h-56 sm:w-56"
              />

              <div className="relative z-20 max-w-[68%] text-left">
                <EditableSlot
                  slotId="hero-navy-eyebrow"
                  label="Nhãn Wedding Invitation"
                  defaultText="WEDDING INVITATION"
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color }) => (
                    <p
                      style={color ? { color } : undefined}
                      className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#64748B]"
                    >
                      {text}
                    </p>
                  )}
                </EditableSlot>

                <EditableSlot
                  slotId="hero-names"
                  label="Chữ ký Chú Rể ♡ Cô Dâu"
                  defaultText={`${groom}  ♡  ${bride}`}
                  editableText
                  controls={subElementControls}
                  className="mt-2 block"
                >
                  {({ text, color }) => (
                    <h1
                      style={{
                        fontFamily: '"Great Vibes", "Dancing Script", cursive',
                        ...(color ? { color } : {}),
                      }}
                      className={`px-1 font-normal leading-tight text-[#1E3A5F] ${
                        isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-5xl md:text-6xl'
                      }`}
                    >
                      {text}
                    </h1>
                  )}
                </EditableSlot>

                <div className="mt-2 inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-[#475569]">
                  <span>{dotDate}</span>
                  <span className="inline-flex items-center text-sm leading-none text-[#DC2626]">
                    ♥<span className="-ml-1 text-[11px] opacity-85">♥</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Fold Crease 1 */}
            <div className="h-px w-full bg-gradient-to-r from-[#E2E8F0] via-[#CBD5E1] to-[#E2E8F0] shadow-[0_3px_8px_rgba(30,58,95,0.12)]" />

            {/* ==================== TIER 2: FORMAL INVITATION & DUAL FAMILY PANEL ==================== */}
            <div className="relative overflow-hidden bg-transparent px-5 py-8 text-center sm:px-10 sm:py-10">
              {/* Soft Left-Bottom Counterbalancing Navy Floral Spray */}
              <img
                src="/images/stickers/vn-navy-floral.webp"
                alt="Hoa xanh Navy góc trái"
                className="pointer-events-none absolute -bottom-6 -left-8 z-0 h-36 w-36 rotate-180 object-contain opacity-85 sm:h-48 sm:w-48"
              />
              {/* Soft Top-Right Continuation Accent */}
              <img
                src="/images/stickers/vn-navy-floral.webp"
                alt="Hoa xanh Navy góc phải"
                className="pointer-events-none absolute -right-10 -top-12 z-0 h-32 w-32 object-contain opacity-65 sm:h-44 sm:w-44"
              />

              <div className="relative z-10 mx-auto max-w-md space-y-2.5">
                <EditableSlot
                  slotId="hero-navy-kính-mời"
                  label="Trân Trọng Kính Mời"
                  defaultText="TRÂN TRỌNG KÍNH MỜI"
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color }) => (
                    <p
                      style={color ? { color } : undefined}
                      className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#1E3A5F]"
                    >
                      {text}
                    </p>
                  )}
                </EditableSlot>

                <div className="mx-auto w-3/4 border-b border-dotted border-[#94A3B8] pb-1 text-xs italic text-[#475569]">
                  Quý Khách &amp; Gia Đình
                </div>

                <EditableSlot
                  slotId="hero-navy-sub"
                  label="Lời mời lễ thành hôn"
                  defaultText="TỚI DỰ TIỆC MỪNG LỄ THÀNH HÔN CÙNG GIA ĐÌNH CHÚNG TÔI"
                  editableText
                  controls={subElementControls}
                  className="pt-1 block"
                >
                  {({ text, color }) => (
                    <p
                      style={color ? { color } : undefined}
                      className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#334155] sm:text-[11px]"
                    >
                      {text}
                    </p>
                  )}
                </EditableSlot>

                <EditableSlot
                  slotId="hero-navy-fullnames"
                  label="Họ tên đầy đủ Chú Rể & Cô Dâu"
                  defaultText={`${card.groom.fullName}  •  ${card.bride.fullName}`}
                  editableText
                  controls={subElementControls}
                  className="py-1 block"
                >
                  {({ text, color }) => (
                    <p
                      style={{
                        fontFamily: '"Dancing Script", "Great Vibes", cursive',
                        ...(color ? { color } : {}),
                      }}
                      className="text-xl font-bold text-[#1E3A5F] sm:text-2xl"
                    >
                      {text}
                    </p>
                  )}
                </EditableSlot>

                <div className="pt-1">
                  <EditableSlot
                    slotId="hero-navy-hour"
                    label="Giờ & Thứ"
                    defaultText={`VÀO LÚC ${hourOnly} GIỜ | ${weekdayUpper}`}
                    editableText
                    controls={subElementControls}
                  >
                    {({ text, color }) => (
                      <p
                        style={color ? { color } : undefined}
                        className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#334155]"
                      >
                        {text}
                      </p>
                    )}
                  </EditableSlot>

                  {/* Iconic Double-Ruled Editorial Date */}
                  <EditableSlot
                    slotId="hero-date"
                    label="Ngày cưới nổi bật"
                    defaultText={dotDate}
                    editableText
                    controls={subElementControls}
                    className="my-2 inline-block"
                  >
                    {({ text, color }) => (
                      <p
                        style={color ? { color } : undefined}
                        className="border-y border-[#1E3A5F]/65 px-5 py-1 font-serif text-xl font-bold tracking-[0.16em] text-[#0F172A] sm:text-2xl"
                      >
                        {text}
                      </p>
                    )}
                  </EditableSlot>

                  <p className="text-[11px] italic text-[#475569]">({card.lunarDateDisplay})</p>
                </div>

                <div className="pt-1.5">
                  <EditableSlot
                    slotId="hero-navy-venue"
                    label="Địa điểm tổ chức"
                    defaultText={`TẠI ${primaryEvent?.venueName || 'KHÁCH SẠN SÀI GÒN - HẠ LONG'}`}
                    editableText
                    controls={subElementControls}
                  >
                    {({ text, color }) => (
                      <p
                        style={color ? { color } : undefined}
                        className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#1E3A5F]"
                      >
                        {text}
                      </p>
                    )}
                  </EditableSlot>
                  <EditableSlot
                    slotId="hero-navy-address"
                    label="Địa chỉ chi tiết"
                    defaultText={primaryEvent?.address || card.groom.familyAddress}
                    editableText
                    controls={subElementControls}
                    className="mt-0.5 block"
                  >
                    {({ text, color }) => (
                      <p
                        style={color ? { color } : undefined}
                        className="text-[10.5px] font-medium uppercase tracking-[0.06em] text-[#475569]"
                      >
                        {text}
                      </p>
                    )}
                  </EditableSlot>
                </div>

                <p
                  style={{ fontFamily: '"Dancing Script", cursive' }}
                  className="pt-1 text-base font-semibold text-[#1E3A5F]"
                >
                  Rất hân hạnh được đón tiếp !
                </p>

                {/* Dual Family Footer (NHÀ TRAI | NHÀ GÁI) */}
                <div className="mt-4 grid grid-cols-2 gap-4 border-t border-[#E2E8F0] pt-3.5 text-center text-[9.5px] uppercase tracking-wide text-[#334155] sm:text-[10px]">
                  <div>
                    <p className="font-bold text-[#1E3A5F]">NHÀ TRAI</p>
                    {card.groom.fatherName && <p className="mt-1 font-semibold">{card.groom.fatherName}</p>}
                    {card.groom.motherName && <p className="mt-0.5 font-semibold">{card.groom.motherName}</p>}
                  </div>
                  <div>
                    <p className="font-bold text-[#1E3A5F]">NHÀ GÁI</p>
                    {card.bride.fatherName && <p className="mt-1 font-semibold">{card.bride.fatherName}</p>}
                    {card.bride.motherName && <p className="mt-0.5 font-semibold">{card.bride.motherName}</p>}
                  </div>
                </div>
              </div>
            </div>

            {/* Fold Crease 2 */}
            <div className="h-px w-full bg-gradient-to-r from-[#E2E8F0] via-[#CBD5E1] to-[#E2E8F0] shadow-[0_3px_8px_rgba(30,58,95,0.12)]" />

            {/* ==================== TIER 3: MINIMALIST WEDDING TIMELINE & COUPLE PORTRAIT ==================== */}
            <div className="relative overflow-hidden bg-transparent px-5 py-8 text-center sm:px-10 sm:py-10">
              {/* Bottom-Right Watercolor Navy Floral Corner */}
              <img
                src="/images/stickers/vn-navy-floral.webp"
                alt="Hoa xanh Navy góc dưới"
                className="pointer-events-none absolute -bottom-6 -right-6 z-0 h-36 w-36 rotate-90 object-contain opacity-90 sm:h-48 sm:w-48"
              />

              <div className="relative z-10 mx-auto max-w-lg">
                <p className="font-serif text-sm font-semibold text-[#1E3A5F]">
                  {groom} &amp; {bride}
                </p>
                <div className="mt-1 flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.2em] text-[#334155]">
                  <span className="h-px w-8 bg-[#94A3B8]" />
                  <span>{spacedDate}</span>
                  <span className="h-px w-8 bg-[#94A3B8]" />
                </div>

                <EditableSlot
                  slotId="hero-navy-timeline-label"
                  label="Tiêu đề Timeline"
                  defaultText="— wedding timeline —"
                  editableText
                  controls={subElementControls}
                  className="mt-2.5 block"
                >
                  {({ text, color }) => (
                    <p
                      style={color ? { color } : undefined}
                      className="font-serif text-xs italic tracking-[0.18em] text-[#475569]"
                    >
                      {text}
                    </p>
                  )}
                </EditableSlot>

                {/* Responsive 4-Milestone Thin-Line Icon Timeline (2x2 clean grid on mobile, 4-col editorial row on sm+) */}
                <div className="mt-6">
                  <div
                    className={`grid text-center ${
                      isMobileFrame
                        ? 'grid-cols-2 gap-2.5'
                        : 'grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-[#CBD5E1]'
                    }`}
                  >
                    {timelineItems.map((item, idx) => (
                      <div
                        key={item.id}
                        className={`flex min-w-0 flex-col items-center px-2 py-2.5 ${
                          isMobileFrame
                            ? 'rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/80'
                            : 'rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/80 sm:rounded-none sm:border-0 sm:bg-transparent sm:px-1.5 sm:py-0'
                        }`}
                      >
                        <div className="flex h-8 items-center justify-center text-[#1E3A5F]">
                          {idx === 0 && (
                            <svg viewBox="0 0 32 32" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.4">
                              <path d="M9 6h6l-1 9a2 2 0 0 1-4 0L9 6Z" />
                              <path d="M12 17v8M9 25h6" />
                              <path d="M19 8h5l-1 8a2 2 0 0 1-3.5 0L19 8Z" />
                              <path d="M21.5 18v7M19 25h5" />
                            </svg>
                          )}
                          {idx === 1 && (
                            <svg viewBox="0 0 32 32" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.4">
                              <circle cx="12.5" cy="18" r="5.5" />
                              <circle cx="20" cy="18" r="5.5" />
                              <path d="M10.5 11.5L12.5 9l2 2.5" />
                            </svg>
                          )}
                          {idx === 2 && (
                            <svg viewBox="0 0 32 32" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.4">
                              <circle cx="14" cy="17" r="6" />
                              <circle cx="14" cy="17" r="3.5" />
                              <path d="M24 10v14M22 10v4a2 2 0 0 0 4 0v-4" />
                            </svg>
                          )}
                          {idx >= 3 && (
                            <svg viewBox="0 0 32 32" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.4">
                              <rect x="7" y="10" width="10" height="12" rx="1.5" transform="rotate(-8 7 10)" />
                              <rect x="15" y="10" width="10" height="12" rx="1.5" transform="rotate(8 15 10)" />
                            </svg>
                          )}
                        </div>
                        <div className="my-2 h-px w-full bg-[#334155]/35 sm:bg-[#334155]/65" />
                        <p className="text-[11px] font-bold text-[#1E3A5F]">{item.time}</p>
                        <p className="mt-0.5 break-words text-[9.5px] font-semibold uppercase leading-snug tracking-wide text-[#475569]">
                          {item.title}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Clean Editorial Couple Portrait Frame (1-tap editable in Studio!) */}
                <div
                  data-image-asset="hero"
                  className="mx-auto mt-7 max-w-[300px] overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-2 shadow-sm"
                >
                  <div className="aspect-[4/3] overflow-hidden rounded-lg">
                    <img
                      src={card.heroPhotoUrl}
                      alt={`${groom} & ${bride}`}
                      data-image-asset="hero"
                      style={photoStyle}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 0. MẪU ĐẶC BIỆT — THIỆP GẬP SONG HỶ HOA HỒNG ĐỎ TRẮNG (BỐ CỤC 2 TRANG LỄ VU QUY)
  if (layout === 'vn-vu-quy-hoa-hong') {
    const parsedDate = new Date(card.targetIsoDate);
    const validDate = !Number.isNaN(parsedDate.getTime())
      ? parsedDate
      : new Date('2027-03-28T11:00:00+07:00');
    const weekdaysVi = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
    const weekdayText = weekdaysVi[validDate.getDay()];
    const dd = String(validDate.getDate()).padStart(2, '0');
    const mm = String(validDate.getMonth() + 1).padStart(2, '0');
    const yyyy = validDate.getFullYear();
    const primaryEvent = card.events[card.events.length - 1] || card.events[0];
    const [hhRaw, minRaw] = (card.weddingTimeDisplay || '11:00').split(':');
    const timeTextVi = `${hhRaw || '11'} giờ ${minRaw || '00'} phút`;

    const leftPanel = (
      <div className="relative flex flex-col items-center justify-between bg-white/28 px-4 pb-0 pt-14 text-center backdrop-blur-[6px] sm:px-6 sm:pt-16">
        {/* Top Rose Garland overlapping this panel */}
        <img
          src="/images/stickers/vn-rose-garland.webp"
          alt="Hoa hồng đỏ trắng"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 w-full object-cover object-top"
        />

        <div className="relative z-20 mt-4 w-full sm:mt-6">
          {/* Dark Brown-Crimson Ceremonial Ribbon */}
          <EditableSlot
            slotId="hero-vn-ribbon"
            label="Dải Ruy-băng Lễ Cưới"
            defaultText="LỄ VU QUY"
            editableText
            controls={subElementControls}
            className="inline-block"
          >
            {({ text, color, bgColor }) => (
              <div className="relative inline-flex items-center">
                <span
                  style={{
                    ...(color ? { color } : {}),
                    ...(bgColor ? { backgroundColor: bgColor } : {}),
                    clipPath: 'polygon(6% 0%, 94% 0%, 100% 50%, 94% 100%, 6% 100%, 0% 50%)',
                  }}
                  className="inline-block bg-[#5B4037] px-7 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-white shadow-sm"
                >
                  {text}
                </span>
              </div>
            )}
          </EditableSlot>

          {/* Script Couple Names with Heart */}
          <EditableSlot
            slotId="hero-names"
            label="Tên Cô Dâu & Chú Rể"
            defaultText={`${bride}  ♡  ${groom}`}
            editableText
            controls={subElementControls}
            className="mt-2.5 block"
          >
            {({ text, color }) => (
              <h1
                style={{
                  fontFamily: '"Dancing Script", "Great Vibes", cursive',
                  ...(color ? { color } : {}),
                }}
                className={`font-bold leading-snug text-[#C81E2B] ${
                  isMobileFrame ? 'text-[1.9rem]' : 'text-3xl sm:text-[2.15rem]'
                }`}
              >
                {text}
              </h1>
            )}
          </EditableSlot>

          <EditableSlot
            slotId="hero-vn-time-line"
            label="Giờ tổ chức"
            defaultText={`Được tổ chức vào Lúc ${timeTextVi}`}
            editableText
            controls={subElementControls}
            className="mt-1 block"
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="text-[11.5px] font-medium text-[#2C2C2C] sm:text-xs"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          <EditableSlot
            slotId="hero-date"
            label="Ngày cưới chính"
            defaultText={`${weekdayText} * ${dd} - ${mm} - ${yyyy}`}
            editableText
            controls={subElementControls}
            className="mt-0.5 block"
          >
            {({ text, color }) => (
              <p
                style={{
                  fontFamily: '"Playfair Display", Georgia, serif',
                  ...(color ? { color } : {}),
                }}
                className="text-base font-bold italic tracking-wide text-[#C81E2B] sm:text-lg"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          <EditableSlot
            slotId="hero-vn-lunar"
            label="Ngày Âm lịch"
            defaultText={`(${card.lunarDateDisplay})`}
            editableText
            controls={subElementControls}
            className="mt-0.5 block"
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="text-[10.5px] italic text-[#4B5563]"
              >
                {text}
              </p>
            )}
          </EditableSlot>
        </div>

        {/* Couple Portrait cleanly framed at bottom of Left Page (just like printed card) */}
        <div
          data-image-asset="hero"
          className="relative z-10 mt-4 w-full overflow-hidden rounded-t-xl bg-[#FAF8F5]"
        >
          <div className="aspect-[4/4.4] w-full overflow-hidden">
            <img
              src={card.heroPhotoUrl}
              alt={`${bride} & ${groom}`}
              data-image-asset="hero"
              style={photoStyle}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    );

    const rightPanel = (
      <div className="relative flex flex-col justify-between bg-white/28 px-4 pb-6 pt-14 text-center text-[#1F242B] backdrop-blur-[6px] sm:px-7 sm:pt-16">
        {/* Top Rose Garland continuing across Right Page */}
        <img
          src="/images/stickers/vn-rose-garland.webp"
          alt="Hoa hồng đỏ trắng"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 w-full -scale-x-100 object-cover object-top"
        />

        <div className="relative z-20 mt-4 space-y-2 sm:mt-6">
          <EditableSlot
            slotId="hero-vn-invite-head"
            label="Dòng Trân Trọng Kính Mời"
            defaultText="TRÂN TRỌNG KÍNH MỜI"
            editableText
            controls={subElementControls}
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2C2C2C]"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          <div className="mx-auto w-4/5 border-b border-dotted border-[#9CA3AF] pb-1 text-xs font-semibold italic text-[#C81E2B]">
            Quý Khách &amp; Gia Đình
          </div>

          <EditableSlot
            slotId="hero-vn-invite-body"
            label="Lời mời dự tiệc"
            defaultText="Tới dự bữa cơm thân mật mừng Lễ Vu Quy"
            editableText
            controls={subElementControls}
            className="pt-1.5 block"
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="text-xs font-medium text-[#2C2C2C] sm:text-[13px]"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          <EditableSlot
            slotId="hero-vn-invite-sub"
            label="Dòng của hai con"
            defaultText="của hai con chúng tôi"
            editableText
            controls={subElementControls}
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="text-xs text-[#374151]"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          <EditableSlot
            slotId="hero-vn-right-names"
            label="Tên Cô Dâu & Chú Rể (Trang Phải)"
            defaultText={`${bride}  &  ${groom}`}
            editableText
            controls={subElementControls}
            className="py-1 block"
          >
            {({ text, color }) => (
              <p
                style={{
                  fontFamily: '"Dancing Script", "Great Vibes", cursive',
                  ...(color ? { color } : {}),
                }}
                className="text-2xl font-bold text-[#C81E2B] sm:text-[1.9rem]"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          <div className="pt-0.5">
            <p className="text-[11.5px] text-[#2C2C2C]">Vào Lúc {timeTextVi}</p>
            <p
              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              className="mt-0.5 text-base font-bold italic text-[#C81E2B] sm:text-lg"
            >
              {weekdayText} | {dd} - {mm} - {yyyy}
            </p>
            <p className="text-[10.5px] italic text-[#4B5563]">({card.lunarDateDisplay})</p>
          </div>

          <div className="pt-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1F242B]">
              TẠI:
            </p>
            <EditableSlot
              slotId="hero-vn-venue-name"
              label="Tên Địa Điểm Tổ Chức"
              defaultText={primaryEvent?.venueName || 'GIA ĐÌNH NHÀ GÁI'}
              editableText
              controls={subElementControls}
              className="mt-0.5 block"
            >
              {({ text, color }) => (
                <p
                  style={color ? { color } : undefined}
                  className="text-xs font-bold uppercase tracking-[0.14em] text-[#C81E2B]"
                >
                  {text}
                </p>
              )}
            </EditableSlot>
            <EditableSlot
              slotId="hero-vn-venue-addr"
              label="Địa chỉ chi tiết"
              defaultText={primaryEvent?.address || card.bride.familyAddress}
              editableText
              controls={subElementControls}
              className="mt-1 block"
            >
              {({ text, color }) => (
                <p
                  style={color ? { color } : undefined}
                  className="mx-auto max-w-[260px] font-serif text-sm font-bold leading-snug text-[#1F242B] sm:text-base"
                >
                  {text}
                </p>
              )}
            </EditableSlot>
          </div>

          <EditableSlot
            slotId="hero-vn-closing"
            label="Câu chúc kính mời"
            defaultText="Sự hiện diện của Quý khách là niềm vinh hạnh cho gia đình chúng tôi !"
            editableText
            controls={subElementControls}
            className="pt-2 block"
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="mx-auto max-w-[260px] font-serif text-[11px] italic leading-relaxed text-[#374151]"
              >
                {text}
              </p>
            )}
          </EditableSlot>
        </div>

        {/* Dual Family Footer (Nhà Gái | Nhà Trai) just like authentic Vietnamese card */}
        <div className="relative z-20 mt-5 grid grid-cols-2 gap-3 border-t border-[#F3E4E4] pt-3 text-center text-[10px] text-[#1F242B]">
          <div>
            <p className="font-serif text-[11px] font-bold text-[#1F242B]">Nhà Gái</p>
            {card.bride.fatherName && (
              <p className="mt-1 font-bold uppercase leading-tight">{card.bride.fatherName}</p>
            )}
            {card.bride.motherName && (
              <p className="mt-0.5 font-bold uppercase leading-tight">{card.bride.motherName}</p>
            )}
          </div>
          <div>
            <p className="font-serif text-[11px] font-bold text-[#1F242B]">Nhà Trai</p>
            {card.groom.fatherName && (
              <p className="mt-1 font-bold uppercase leading-tight">{card.groom.fatherName}</p>
            )}
            {card.groom.motherName && (
              <p className="mt-0.5 font-bold uppercase leading-tight">{card.groom.motherName}</p>
            )}
          </div>
        </div>
      </div>
    );

    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-transparent px-2.5 pb-12 pt-14 sm:px-6 sm:pb-16 sm:pt-18`}
      >
        <div className="mx-auto max-w-5xl">
          {freeWatermark}

          {isMobileFrame ? (
            /* Mobile Stacked Folded Card: Preserves Red Flap with White Song Hy + Both Traditional Pages crisply readable */
            <div className="space-y-4">
              {/* Page 1: Red Border + Left Song Hy Strip + Left Panel */}
              <div className="flex overflow-hidden rounded-lg bg-[#D62828] p-2.5 shadow-[0_14px_34px_rgba(185,28,28,0.22)]">
                <div className="flex w-9 shrink-0 flex-col items-center justify-center border-r border-[#B91C1C]/45 bg-[#D62828] pr-1.5 text-white">
                  <span className="font-serif text-2xl font-light text-white/95">囍</span>
                </div>
                <div className="min-w-0 flex-1 overflow-hidden rounded-sm bg-white">
                  {leftPanel}
                </div>
              </div>

              {/* Page 2: Red Border + Right Invitation Page */}
              <div className="overflow-hidden rounded-lg bg-[#D62828] p-2.5 shadow-[0_14px_34px_rgba(185,28,28,0.22)]">
                <div className="overflow-hidden rounded-sm bg-white">{rightPanel}</div>
              </div>
            </div>
          ) : (
            /* Desktop / Tablet Authentic 3-Part Open Folded Vietnamese Wedding Card (Trapezoid Flap + 2 Inner Pages) */
            <div className="flex flex-col md:flex-row md:items-stretch">
              {/* Left Trapezoid Folded Flap with White Song Hy */}
              <div
                style={{
                  clipPath: 'polygon(100% 0%, 100% 100%, 38% 100%, 0% 50%, 38% 0%)',
                }}
                className="hidden w-20 shrink-0 items-center justify-end bg-gradient-to-r from-[#C81E2B] to-[#DC2626] pr-3.5 text-white shadow-xl md:flex lg:w-24 lg:pr-5"
              >
                <span className="font-serif text-4xl font-light tracking-tight text-white/95 drop-shadow-sm lg:text-5xl">
                  囍
                </span>
              </div>

              {/* Dual-Page Crimson-Bordered Folded Spread */}
              <div className="relative flex-1 bg-[#D62828] p-3 shadow-[0_20px_50px_rgba(153,27,27,0.28)] sm:p-4">
                <div className="relative grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-0">
                  {/* Left Page */}
                  <div className="relative overflow-hidden bg-white md:border-r-[10px] md:border-[#D62828]">
                    {leftPanel}
                  </div>
                  {/* Right Page */}
                  <div className="relative overflow-hidden bg-white md:border-l-[6px] md:border-[#C81E2B]">
                    {rightPanel}
                  </div>
                  {/* Center Fold Shadow Crease on Desktop */}
                  <div className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-4 -translate-x-1/2 bg-gradient-to-r from-black/10 via-black/20 to-transparent md:block" />
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  // 1. FREE — TRẦU CAU XANH LÁ (BẮC BỘ)
  if (layout === 'vn-trau-cau-xanh') {
    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-16 pt-16 text-center text-[#1B4332] sm:px-8 sm:pt-20`}
      >
        <div className="pointer-events-none absolute inset-3 rounded-[28px] border-2 border-[#2D6A4F]/40" />
        <div className="pointer-events-none absolute inset-5 rounded-[22px] border border-dashed border-[#991B1B]/35" />

        <div className="relative z-10 mx-auto max-w-xl">
          {freeWatermark}

          <svg viewBox="0 0 180 48" className="mx-auto h-11 w-40" fill="none">
            <path d="M87 38C65 38 40 28 24 12C48 11 72 17 87 38Z" fill="#2D6A4F" opacity="0.9" />
            <path d="M93 38C115 38 140 28 156 12C132 11 108 17 93 38Z" fill="#40916C" opacity="0.9" />
            <circle cx="90" cy="24" r="10" fill="#991B1B" />
            <circle cx="90" cy="24" r="5" fill="#F5DFA9" opacity="0.4" />
          </svg>

          <EditableSlot
            slotId="hero-vn-eyebrow"
            label="Tiêu đề Trầu Cau"
            defaultText="TRẦU CAU NÊN DUYÊN • LỄ THÀNH HÔN"
            editableText
            controls={subElementControls}
            className="mt-2 inline-block"
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#991B1B]"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          <div
            data-image-asset="hero"
            className="mx-auto mt-5 max-w-[310px] overflow-hidden rounded-t-[150px] rounded-b-2xl border-[3px] border-[#2D6A4F] bg-white p-2 shadow-xl"
          >
            <div className="aspect-[3/4] overflow-hidden rounded-t-[140px] rounded-b-xl">
              <img
                src={card.heroPhotoUrl}
                alt={`${groom} & ${bride}`}
                data-image-asset="hero"
                style={photoStyle}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <EditableSlot
            slotId="hero-names"
            label="Tên Chú Rể & Cô Dâu"
            defaultText={`${groom} & ${bride}`}
            editableText
            controls={subElementControls}
            className="mt-6 inline-block"
          >
            {({ text, color }) => (
              <h1
                style={color ? { color } : undefined}
                className={`font-serif font-bold tracking-tight text-[#1B4332] ${
                  isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'
                }`}
              >
                {text}
              </h1>
            )}
          </EditableSlot>

          <EditableSlot
            slotId="hero-date"
            label="Ngày & Giờ Cưới"
            defaultText={`${card.weddingDateDisplay} • ${card.weddingTimeDisplay}`}
            editableText
            controls={subElementControls}
            className="mt-3 block"
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="text-xs font-semibold uppercase tracking-[0.2em] text-[#991B1B] sm:text-sm"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          <p className="mt-1.5 text-xs italic text-[#52796F]">{card.lunarDateDisplay}</p>
        </div>
      </section>
    );
  }

  // 2. FREE — SEN HỒNG ĐỒNG THÁP (CỬA TRĂNG MOON GATE)
  if (layout === 'vn-sen-hong-thuan-viet') {
    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-12 pt-12 text-center text-[#6E2542] sm:px-8 sm:pt-16`}
      >
        {!isMobileFrame && (
          <>
            <div className="pointer-events-none absolute left-4 top-1/2 hidden -translate-y-1/2 text-[10px] font-semibold tracking-[0.34em] text-[#A13A62]/50 [writing-mode:vertical-rl] sm:block">
              BÁCH NIÊN GIAI LÃO
            </div>
            <div className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 text-[10px] font-semibold tracking-[0.34em] text-[#A13A62]/50 [writing-mode:vertical-rl] sm:block">
              TÌNH THẮM SEN HỒNG
            </div>
          </>
        )}

        <div className="relative z-10 mx-auto max-w-xl">
          {freeWatermark}

          {/* Refined Fine-Line Monoline Lotus Crest */}
          <svg viewBox="0 0 120 44" className="mx-auto h-9 w-24 text-[#A13A62]" fill="none" stroke="currentColor" strokeWidth="1.25">
            <path d="M60 5 C68 18 68 30 60 39 C52 30 52 18 60 5 Z" />
            <path d="M60 37 C45 33 34 22 30 11 C43 15 53 24 60 37 Z" />
            <path d="M60 37 C75 33 86 22 90 11 C77 15 67 24 60 37 Z" />
            <path d="M60 39 C39 39 22 32 13 22 C29 22 45 28 60 39 Z" strokeOpacity="0.65" />
            <path d="M60 39 C81 39 98 32 107 22 C91 22 75 28 60 39 Z" strokeOpacity="0.65" />
          </svg>

          <EditableSlot
            slotId="hero-vn-eyebrow"
            label="Nhãn Sen Hồng"
            defaultText="LỄ VU QUY • HƯƠNG SEN TỐI GIẢN"
            editableText
            controls={subElementControls}
            className="mt-2.5 inline-block"
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="text-[10.5px] font-semibold uppercase tracking-[0.28em] text-[#A13A62]"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          <div
            data-image-asset="hero"
            className="mx-auto mt-6 flex h-60 w-60 items-center justify-center rounded-full border border-[#D9AEC0] bg-white p-2 shadow-[0_14px_34px_rgba(110,37,66,0.12)] sm:h-72 sm:w-72"
          >
            <img
              src={card.heroPhotoUrl}
              alt={`${groom} & ${bride}`}
              data-image-asset="hero"
              style={photoStyle}
              className="h-full w-full rounded-full object-cover"
            />
          </div>

          <EditableSlot
            slotId="hero-names"
            label="Tên Cặp Đôi"
            defaultText={`${groom} & ${bride}`}
            editableText
            controls={subElementControls}
            className="mt-6 inline-block"
          >
            {({ text, color }) => (
              <h1
                style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', ...(color ? { color } : {}) }}
                className={`font-semibold text-[#6E2542] ${
                  isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'
                }`}
              >
                {text}
              </h1>
            )}
          </EditableSlot>

          <EditableSlot
            slotId="hero-date"
            label="Ngày & Giờ Cưới"
            defaultText={`${card.weddingDateDisplay} • ${card.weddingTimeDisplay}`}
            editableText
            controls={subElementControls}
            className="mt-3 block"
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="inline-block border-y border-[#E4C0CE] px-5 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#A13A62]"
              >
                {text}
              </p>
            )}
          </EditableSlot>
        </div>
      </section>
    );
  }

  // 3. FREE — ÁO DÀI ĐỎ SON (2026 PORCELAIN WHITE & VERMILION EDITORIAL SPLIT)
  if (layout === 'vn-ao-dai-do-son') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-10 pt-8 sm:px-8 sm:pt-12`}>
        <div
          className={`mx-auto grid max-w-2xl items-center gap-6 ${
            isMobileFrame ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-12'
          }`}
        >
          {/* Left Porcelain-White Editorial Typography Column with Thin Vermilion Spine */}
          <div
            className={`${
              isMobileFrame ? '' : 'sm:col-span-5'
            } flex flex-col items-center border-l-2 border-[#8E1D26] pl-5 text-center text-[#66151C] sm:items-start sm:text-left`}
          >
            {freeWatermark}
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#8E1D26]/65 font-serif text-base font-bold text-[#8E1D26]">
                囍
              </span>
              <EditableSlot
                slotId="hero-vn-eyebrow"
                label="Nhãn Áo Dài Đỏ Son"
                defaultText="LỄ THÀNH HÔN"
                editableText
                controls={subElementControls}
              >
                {({ text, color }) => (
                  <p
                    style={color ? { color } : undefined}
                    className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#8E1D26]"
                  >
                    {text}
                  </p>
                )}
              </EditableSlot>
            </div>

            <div className="my-6">
              <EditableSlot
                slotId="hero-names"
                label="Tên Cặp Đôi"
                defaultText={`${groom}\n&\n${bride}`}
                editableText
                controls={subElementControls}
              >
                {({ text, color }) => (
                  <h1
                    style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', ...(color ? { color } : {}) }}
                    className={`whitespace-pre-line font-semibold leading-[1.12] text-[#4F1016] ${
                      isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl'
                    }`}
                  >
                    {text}
                  </h1>
                )}
              </EditableSlot>
            </div>

            <div className="w-full border-t border-[#DEC2C4] pt-3">
              <EditableSlot
                slotId="hero-date"
                label="Ngày Cưới"
                defaultText={card.weddingDateDisplay}
                editableText
                controls={subElementControls}
              >
                {({ text, color }) => (
                  <p
                    style={color ? { color } : undefined}
                    className="text-xs font-bold uppercase tracking-[0.18em] text-[#8E1D26]"
                  >
                    {text}
                  </p>
                )}
              </EditableSlot>
              <p className="mt-1 text-[11px] font-medium text-[#7D585C]">{card.weddingTimeDisplay}</p>
            </div>
          </div>

          {/* Right Framed Editorial Portrait */}
          <div
            data-image-asset="hero"
            className={`relative overflow-hidden rounded-2xl border border-[#DEC2C4] bg-white p-1.5 shadow-[0_14px_34px_rgba(102,21,28,0.1)] ${
              isMobileFrame ? '' : 'sm:col-span-7'
            }`}
          >
            <div className="aspect-[4/5] w-full overflow-hidden rounded-xl">
              <img
                src={card.heroPhotoUrl}
                alt={`${groom} & ${bride}`}
                data-image-asset="hero"
                style={photoStyle}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 4. FREE — TRÚC XANH TỐI GIẢN (2026 ZEN PURE-WHITE INK EDITORIAL)
  if (layout === 'vn-tre-ngoc-lang-que') {
    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-12 pt-10 text-center text-[#1F3A2C] sm:px-8 sm:pt-14`}
      >
        <div className="relative z-10 mx-auto max-w-xl">
          {freeWatermark}

          <EditableSlot
            slotId="hero-vn-eyebrow"
            label="Nhãn Trúc Xanh"
            defaultText="TRÚC XANH TỐI GIẢN • LỄ GIA TIÊN"
            editableText
            controls={subElementControls}
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#2D5942]"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          {/* Crisp Framed Landscape Portrait directly on Pure White Paper */}
          <div
            data-image-asset="hero"
            className="relative mt-5 overflow-hidden rounded-2xl border border-[#C2CFC3] bg-white p-2 shadow-[0_14px_34px_rgba(31,58,44,0.1)]"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
              <img
                src={card.heroPhotoUrl}
                alt={`${groom} & ${bride}`}
                data-image-asset="hero"
                style={photoStyle}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="mt-7 px-2">
            <EditableSlot
              slotId="hero-names"
              label="Tên Cặp Đôi"
              defaultText={`${groom} & ${bride}`}
              editableText
              controls={subElementControls}
              className="inline-block"
            >
              {({ text, color }) => (
                <h1
                  style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', ...(color ? { color } : {}) }}
                  className={`font-semibold text-[#1F3A2C] ${
                    isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'
                  }`}
                >
                  {text}
                </h1>
              )}
            </EditableSlot>

            <div className="mx-auto my-3.5 h-px w-20 bg-[#C2CFC3]" />

            <EditableSlot
              slotId="hero-date"
              label="Ngày & Giờ"
              defaultText={`${card.weddingDateDisplay} • ${card.weddingTimeDisplay}`}
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <p
                  style={color ? { color } : undefined}
                  className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2D5942]"
                >
                  {text}
                </p>
              )}
            </EditableSlot>
            <p className="mt-1.5 text-xs italic text-[#63786C]">({card.lunarDateDisplay})</p>
          </div>
        </div>
      </section>
    );
  }

  // 5. FREE — VU QUY HOA MAI VÀNG (NAM BỘ)
  if (layout === 'vn-hoa-mai-nam-bo') {
    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#B91C1C]/70 via-[#DC2626]/42 to-transparent px-4 pb-16 pt-14 text-center text-[#FEF3C7] sm:px-8 sm:pt-18`}
      >
        <div className="relative z-10 mx-auto max-w-xl">
          {freeWatermark}

          <svg viewBox="0 0 260 54" className="mx-auto h-12 w-full max-w-xs" fill="none">
            <path d="M10 14C70 20 148 8 250 30" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="48" cy="17" r="10" fill="#FACC15" />
            <circle cx="48" cy="17" r="3" fill="#B45309" />
            <circle cx="106" cy="14" r="8" fill="#FDE047" />
            <circle cx="106" cy="14" r="2.5" fill="#B45309" />
            <circle cx="168" cy="19" r="11" fill="#FACC15" />
            <circle cx="168" cy="19" r="3.2" fill="#B45309" />
            <circle cx="220" cy="27" r="7.5" fill="#FDE047" />
            <circle cx="220" cy="27" r="2.2" fill="#B45309" />
          </svg>

          <EditableSlot
            slotId="hero-vn-eyebrow"
            label="Nhãn Hoa Mai"
            defaultText="LỄ TÂN HÔN • SẮC MAI VÀNG PHƯƠNG NAM"
            editableText
            controls={subElementControls}
            className="mt-1 inline-block"
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#FEF08A]"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          <div
            data-image-asset="hero"
            className="mx-auto mt-5 max-w-[320px] overflow-hidden border-[3px] border-[#FACC15] bg-[#FEF3C7] p-2 shadow-2xl"
            style={{ borderRadius: '44px 10px 44px 10px' }}
          >
            <div
              className="aspect-[4/4.6] overflow-hidden"
              style={{ borderRadius: '36px 6px 36px 6px' }}
            >
              <img
                src={card.heroPhotoUrl}
                alt={`${groom} & ${bride}`}
                data-image-asset="hero"
                style={photoStyle}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <EditableSlot
            slotId="hero-names"
            label="Tên Cặp Đôi"
            defaultText={`${groom} & ${bride}`}
            editableText
            controls={subElementControls}
            className="mt-6 inline-block"
          >
            {({ text, color }) => (
              <h1
                style={color ? { color } : undefined}
                className={`font-serif font-bold text-[#FEF08A] drop-shadow ${
                  isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'
                }`}
              >
                {text}
              </h1>
            )}
          </EditableSlot>

          <EditableSlot
            slotId="hero-date"
            label="Ngày & Giờ"
            defaultText={`${card.weddingDateDisplay} • ${card.weddingTimeDisplay}`}
            editableText
            controls={subElementControls}
            className="mt-3 block"
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FDE68A]"
              >
                {text}
              </p>
            )}
          </EditableSlot>
        </div>
      </section>
    );
  }

  // 6. VIP — TRỐNG ĐỒNG ĐÔNG SƠN (IMPERIAL IVORY SILK & ANTIQUE 24K BRONZE)
  if (layout === 'vn-dong-son-lac-viet') {
    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-16 pt-16 text-center text-[#5A151B] sm:px-8 sm:pt-20`}
      >
        {/* Monumental Dong Son Bronze Drum Sun Gold Foil SVG */}
        <svg
          viewBox="0 0 360 360"
          className="pointer-events-none absolute left-1/2 top-[44%] h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 opacity-40 sm:h-[440px] sm:w-[440px]"
          fill="none"
        >
          <circle cx="180" cy="180" r="170" stroke="#C59B43" strokeWidth="1.4" strokeDasharray="6 6" />
          <circle cx="180" cy="180" r="146" stroke="#B68934" strokeWidth="1.8" />
          <circle cx="180" cy="180" r="122" stroke="#C59B43" strokeWidth="1" strokeDasharray="3 5" />
          {Array.from({ length: 12 }, (_, i) => {
            const ang = (i * 30 * Math.PI) / 180;
            const x1 = 180 + Math.cos(ang) * 105;
            const y1 = 180 + Math.sin(ang) * 105;
            const x2 = 180 + Math.cos(ang) * 144;
            const y2 = 180 + Math.sin(ang) * 144;
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#C89E4C" strokeWidth="1.8" />;
          })}
        </svg>

        <div className="relative z-10 mx-auto max-w-xl">
          <EditableSlot
            slotId="hero-vn-eyebrow"
            label="Nhãn Đông Sơn"
            defaultText="✦ TRỐNG ĐỒNG ĐÔNG SƠN • ĐẠI LỄ THÀNH HÔN ✦"
            editableText
            controls={subElementControls}
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#9E7022]"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          <div
            data-image-asset="hero"
            className="mx-auto mt-6 flex h-64 w-64 items-center justify-center rounded-full border-[3px] border-[#C89E4C] bg-white p-2 shadow-[0_18px_46px_rgba(168,123,40,0.28)] sm:h-72 sm:w-72"
          >
            <img
              src={card.heroPhotoUrl}
              alt={`${groom} & ${bride}`}
              data-image-asset="hero"
              style={photoStyle}
              className="h-full w-full rounded-full object-cover"
            />
          </div>

          <EditableSlot
            slotId="hero-names"
            label="Tên Cặp Đôi"
            defaultText={`${groom} & ${bride}`}
            editableText
            controls={subElementControls}
            className="mt-7 inline-block"
          >
            {({ text, color }) => (
              <h1
                style={color ? { color } : undefined}
                className={`font-serif font-bold text-[#661419] ${
                  isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'
                }`}
              >
                {text}
              </h1>
            )}
          </EditableSlot>

          <EditableSlot
            slotId="hero-date"
            label="Ngày & Giờ"
            defaultText={`${card.weddingDateDisplay} • ${card.weddingTimeDisplay}`}
            editableText
            controls={subElementControls}
            className="mt-3 block"
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9E7022]"
              >
                {text}
              </p>
            )}
          </EditableSlot>
          <p className="mt-1 text-xs italic text-[#7F6248]">{card.lunarDateDisplay}</p>
        </div>
      </section>
    );
  }

  // 7. VIP — HOÀNG THÀNH CỐ ĐÔ HUẾ (ROYAL MIDNIGHT SAPPHIRE & CHAMPAGNE)
  if (layout === 'vn-cung-dinh-hue') {
    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#0E1E38]/74 via-[#13294B]/46 to-transparent px-4 pb-16 pt-14 text-center text-[#F2D99B] sm:px-8 sm:pt-18`}
      >
        <div className="pointer-events-none absolute inset-3 rounded-[28px] border border-[#E6C983]/45" />

        <div className="relative z-10 mx-auto max-w-xl">
          <svg viewBox="0 0 240 48" className="mx-auto h-11 w-56" fill="none">
            <path d="M16 40Q60 34 120 8Q180 34 224 40H16Z" fill="#7A1822" stroke="#E6C983" strokeWidth="1.8" />
            <path d="M48 40Q84 35 120 18Q156 35 192 40" stroke="#F5E1AF" strokeWidth="1.1" />
            <circle cx="120" cy="8" r="4" fill="#F5E1AF" />
          </svg>

          <EditableSlot
            slotId="hero-vn-eyebrow"
            label="Nhãn Cố Đô Huế"
            defaultText="HOÀNG THÀNH CỐ ĐÔ HUẾ • PHÁP LAM CUNG ĐÌNH"
            editableText
            controls={subElementControls}
            className="mt-1 inline-block"
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="text-[10.5px] font-bold uppercase tracking-[0.26em] text-[#F2D99B]"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          <div className="mt-5 flex items-center justify-center gap-3 sm:gap-5">
            <span className="hidden text-[11px] font-semibold tracking-[0.28em] text-[#DFC27E]/85 [writing-mode:vertical-rl] sm:inline">
              PHÁP LAM CỐ ĐÔ
            </span>
            <div
              data-image-asset="hero"
              className="w-full max-w-[300px] overflow-hidden rounded-t-[150px] border-[3px] border-[#E6C983] bg-[#0B172B] p-2 shadow-2xl"
            >
              <div className="aspect-[3/4] overflow-hidden rounded-t-[140px]">
                <img
                  src={card.heroPhotoUrl}
                  alt={`${groom} & ${bride}`}
                  data-image-asset="hero"
                  style={photoStyle}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
            <span className="hidden text-[11px] font-semibold tracking-[0.28em] text-[#DFC27E]/85 [writing-mode:vertical-rl] sm:inline">
              DUYÊN ĐỊNH TRĂM NĂM
            </span>
          </div>

          <EditableSlot
            slotId="hero-names"
            label="Tên Cặp Đôi"
            defaultText={`${groom} 囍 ${bride}`}
            editableText
            controls={subElementControls}
            className="mt-6 inline-block"
          >
            {({ text, color }) => (
              <h1
                style={color ? { color } : undefined}
                className={`font-serif font-bold text-[#FAF5EB] ${
                  isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'
                }`}
              >
                {text}
              </h1>
            )}
          </EditableSlot>

          <EditableSlot
            slotId="hero-date"
            label="Ngày & Giờ"
            defaultText={`${card.weddingDateDisplay} • ${card.weddingTimeDisplay}`}
            editableText
            controls={subElementControls}
            className="mt-3 block"
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C8D6E8]"
              >
                {text}
              </p>
            )}
          </EditableSlot>
        </div>
      </section>
    );
  }

  // 8. VIP — LONG PHỤNG SUM VẦY (OBSIDIAN LACQUER & BRUSHED 24K CHAMPAGNE)
  if (layout === 'vn-long-phung-son-mai') {
    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#171311]/74 via-[#211A16]/46 to-transparent px-4 pb-16 pt-16 text-center text-[#E8C980] sm:px-8 sm:pt-20`}
      >
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(232,201,128,0.2) 0%, transparent 70%)' }}
        />

        <div className="relative z-10 mx-auto max-w-xl">
          <div className="flex items-center justify-center gap-3">
            <EditableSlot
              slotId="hero-vn-eyebrow"
              label="Nhãn Sơn Mài"
              defaultText="SƠN MÀI DÁT VÀNG • LONG PHỤNG SUM VẦY"
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <p
                  style={color ? { color } : undefined}
                  className="text-[10.5px] font-bold uppercase tracking-[0.26em] text-[#E8C980]"
                >
                  {text}
                </p>
              )}
            </EditableSlot>
            <span className="flex h-7 w-7 items-center justify-center rounded-sm border border-[#E8C980]/60 bg-[#7A1820] font-serif text-sm font-bold text-[#F8E7BE] shadow">
              囍
            </span>
          </div>

          {/* Octagonal Champagne-Leaf Lacquer Frame */}
          <div
            data-image-asset="hero"
            className="mx-auto mt-6 max-w-[310px] bg-gradient-to-br from-[#F3DC9E] via-[#C8A152] to-[#8C6726] p-[3px] shadow-[0_0_40px_rgba(232,201,128,0.24)]"
            style={{
              clipPath:
                'polygon(12% 0%, 88% 0%, 100% 12%, 100% 88%, 88% 100%, 12% 100%, 0% 88%, 0% 12%)',
            }}
          >
            <div
              className="aspect-[4/4.6] w-full overflow-hidden bg-[#14100E]"
              style={{
                clipPath:
                  'polygon(12% 0%, 88% 0%, 100% 12%, 100% 88%, 88% 100%, 12% 100%, 0% 88%, 0% 12%)',
              }}
            >
              <img
                src={card.heroPhotoUrl}
                alt={`${groom} & ${bride}`}
                data-image-asset="hero"
                style={photoStyle}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <EditableSlot
            slotId="hero-names"
            label="Tên Cặp Đôi"
            defaultText={`${groom} & ${bride}`}
            editableText
            controls={subElementControls}
            className="mt-6 inline-block"
          >
            {({ text, color }) => (
              <h1
                style={color ? { color } : undefined}
                className={`font-serif font-bold text-[#F6E4B8] ${
                  isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'
                }`}
              >
                {text}
              </h1>
            )}
          </EditableSlot>

          <EditableSlot
            slotId="hero-date"
            label="Ngày & Giờ"
            defaultText={`${card.weddingDateDisplay} • ${card.weddingTimeDisplay}`}
            editableText
            controls={subElementControls}
            className="mt-3 block"
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C2B097]"
              >
                {text}
              </p>
            )}
          </EditableSlot>
        </div>
      </section>
    );
  }

  // 9. VIP — ĐÊM HỘI AN ĐÈN LỒNG (WARM SILK IVORY & ROSEWOOD LANTERNS)
  if (layout === 'vn-den-long-hoi-an') {
    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-transparent px-4 pb-16 pt-12 text-center text-[#4F1F16] sm:px-8 sm:pt-14`}
      >
        <div className="relative z-10 mx-auto max-w-xl">
          {/* Silk Hoi An Lantern Garland */}
          <svg viewBox="0 0 280 68" className="mx-auto h-16 w-full max-w-sm" fill="none">
            <path d="M0 10Q140 34 280 10" stroke="#C59142" strokeWidth="1.6" opacity="0.8" />
            <g>
              <line x1="42" y1="18" x2="42" y2="26" stroke="#C59142" strokeWidth="1.4" />
              <ellipse cx="42" cy="39" rx="14" ry="12" fill="#B5383B" stroke="#EED29A" strokeWidth="1.4" />
              <line x1="42" y1="51" x2="42" y2="62" stroke="#C59142" strokeWidth="1.6" />
            </g>
            <g>
              <line x1="106" y1="23" x2="106" y2="32" stroke="#C59142" strokeWidth="1.4" />
              <ellipse cx="106" cy="45" rx="15" ry="13" fill="#D99B38" stroke="#FAF0D1" strokeWidth="1.4" />
              <line x1="106" y1="58" x2="106" y2="67" stroke="#C59142" strokeWidth="1.6" />
            </g>
            <g>
              <line x1="174" y1="23" x2="174" y2="32" stroke="#C59142" strokeWidth="1.4" />
              <ellipse cx="174" cy="45" rx="15" ry="13" fill="#C96F7C" stroke="#FAF0D1" strokeWidth="1.4" />
              <line x1="174" y1="58" x2="174" y2="67" stroke="#C59142" strokeWidth="1.6" />
            </g>
            <g>
              <line x1="238" y1="18" x2="238" y2="26" stroke="#C59142" strokeWidth="1.4" />
              <ellipse cx="238" cy="39" rx="14" ry="12" fill="#3D7A6E" stroke="#EED29A" strokeWidth="1.4" />
              <line x1="238" y1="51" x2="238" y2="62" stroke="#C59142" strokeWidth="1.6" />
            </g>
          </svg>

          <EditableSlot
            slotId="hero-vn-eyebrow"
            label="Nhãn Hội An"
            defaultText="PHỐ HỘI ĐÈN LỒNG • LỄ THÀNH HÔN"
            editableText
            controls={subElementControls}
            className="mt-1 inline-block"
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#A8601E]"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          <div
            data-image-asset="hero"
            className="mx-auto mt-5 max-w-[320px] overflow-hidden rounded-t-[140px] rounded-b-2xl border-[3px] border-[#D49E50] bg-white p-2 shadow-[0_18px_42px_rgba(180,115,40,0.22)]"
          >
            <div className="aspect-[3/3.8] overflow-hidden rounded-t-[130px] rounded-b-xl">
              <img
                src={card.heroPhotoUrl}
                alt={`${groom} & ${bride}`}
                data-image-asset="hero"
                style={photoStyle}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <EditableSlot
            slotId="hero-names"
            label="Tên Cặp Đôi"
            defaultText={`${groom} & ${bride}`}
            editableText
            controls={subElementControls}
            className="mt-6 inline-block"
          >
            {({ text, color }) => (
              <h1
                style={color ? { color } : undefined}
                className={`font-serif font-bold text-[#4F1F16] ${
                  isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'
                }`}
              >
                {text}
              </h1>
            )}
          </EditableSlot>

          <EditableSlot
            slotId="hero-date"
            label="Ngày & Giờ"
            defaultText={`${card.weddingDateDisplay} • ${card.weddingTimeDisplay}`}
            editableText
            controls={subElementControls}
            className="mt-3 block"
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A8601E]"
              >
                {text}
              </p>
            )}
          </EditableSlot>
        </div>
      </section>
    );
  }

  // 10. VIP — CHIẾU THƯ PHƯỢNG HOÀNG (PORCELAIN IVORY SILK & GOLD FOIL)
  return (
    <section
      className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#3A1914]/72 via-[#26100D]/44 to-transparent px-4 pb-16 pt-16 text-center sm:px-8 sm:pt-20`}
    >
      <div className="relative z-10 mx-auto max-w-lg">
        {/* Top Ebony & Champagne Roller */}
        <div className="flex h-5 w-full items-center justify-between rounded-full bg-gradient-to-r from-[#D4B062] via-[#2C1511] to-[#D4B062] px-1.5 shadow-xl">
          <span className="h-4 w-4 rounded-full bg-[#F6E4B8]" />
          <span className="h-4 w-4 rounded-full bg-[#F6E4B8]" />
        </div>

        {/* Luminous Porcelain Silk Brocade Scroll */}
        <div className="mx-auto w-[92%] border-x-[3px] border-[#D4B062] bg-gradient-to-b from-[#FFFDF9] via-[#FCF6E8] to-[#F4E7CC] px-5 py-7 text-[#6E141B] shadow-2xl">
          <EditableSlot
            slotId="hero-vn-eyebrow"
            label="Nhãn Chiếu Thư"
            defaultText="✦ CHIẾU THƯ ĐẠI HỶ • SẮC PHONG DUYÊN PHẬN ✦"
            editableText
            controls={subElementControls}
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="text-[10.5px] font-extrabold uppercase tracking-[0.24em] text-[#9A6E24]"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          <div
            data-image-asset="hero"
            className="relative mx-auto mt-5 max-w-[280px] overflow-hidden rounded-2xl border-[3px] border-[#C8A152] bg-white p-1.5 shadow-lg"
          >
            <div className="aspect-[3/3.6] overflow-hidden rounded-xl">
              <img
                src={card.heroPhotoUrl}
                alt={`${groom} & ${bride}`}
                data-image-asset="hero"
                style={photoStyle}
                className="h-full w-full object-cover"
              />
            </div>
            <span className="pointer-events-none absolute -bottom-1 -right-1 flex h-10 w-10 items-center justify-center rounded-md border-2 border-[#F5E1AF] bg-[#8C1D24] font-serif text-lg font-bold text-[#FBF2DC] shadow-lg">
              Hỷ
            </span>
          </div>

          <EditableSlot
            slotId="hero-names"
            label="Tên Cặp Đôi"
            defaultText={`${groom} & ${bride}`}
            editableText
            controls={subElementControls}
            className="mt-6 inline-block"
          >
            {({ text, color }) => (
              <h1
                style={color ? { color } : undefined}
                className={`font-serif font-bold text-[#6E141B] ${
                  isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl'
                }`}
              >
                {text}
              </h1>
            )}
          </EditableSlot>

          <EditableSlot
            slotId="hero-date"
            label="Ngày & Giờ"
            defaultText={`${card.weddingDateDisplay} • ${card.weddingTimeDisplay}`}
            editableText
            controls={subElementControls}
            className="mt-2.5 block"
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="text-xs font-bold uppercase tracking-[0.18em] text-[#9A6E24]"
              >
                {text}
              </p>
            )}
          </EditableSlot>
          <p className="mt-1 text-xs italic text-[#7D5B3B]">{card.lunarDateDisplay}</p>
        </div>

        {/* Bottom Ebony & Champagne Roller */}
        <div className="flex h-5 w-full items-center justify-between rounded-full bg-gradient-to-r from-[#D4B062] via-[#2C1511] to-[#D4B062] px-1.5 shadow-xl">
          <span className="h-4 w-4 rounded-full bg-[#F6E4B8]" />
          <span className="h-4 w-4 rounded-full bg-[#F6E4B8]" />
        </div>
      </div>
    </section>
  );
};
