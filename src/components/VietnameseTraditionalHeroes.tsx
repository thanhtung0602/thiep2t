import React from 'react';
import { VN_TRADITIONAL_TEMPLATE_ITEMS } from '../data/vietnameseTraditionalTemplates';
import { TemplateCoverLayout, WeddingCardData } from '../types/wedding';
import { EditableSlot, SubElementControls } from './EditableSlot';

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
  | 'vn-hoa-xanh-navy';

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
        className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#EFECE6] via-[#F5F3EE] to-[#EEF2F6] px-3 pb-14 pt-14 text-[#1E293B] sm:px-6 sm:pb-18 sm:pt-18`}
      >
        <div className="mx-auto max-w-2xl">
          {freeWatermark}

          {/* Authentic 3-Tier Folded Paper Sheet (exact vertical trifold proportions from photo) */}
          <div className="relative overflow-hidden rounded-sm border border-[#E2E8F0] bg-white shadow-[0_22px_55px_rgba(30,58,95,0.16)]">
            {/* ==================== TIER 1: TOP CALLIGRAPHY FLAP ==================== */}
            <div className="relative overflow-hidden px-5 pb-8 pt-9 sm:px-10 sm:pb-12 sm:pt-12">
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
                      className={`font-normal leading-tight text-[#1E3A5F] ${
                        isMobileFrame ? 'text-4xl' : 'text-5xl sm:text-6xl'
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
            <div className="relative overflow-hidden bg-gradient-to-b from-[#FFFFFF] via-[#FBFDFF] to-[#FFFFFF] px-5 py-9 text-center sm:px-10 sm:py-11">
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
            <div className="relative overflow-hidden bg-white px-5 py-8 text-center sm:px-10 sm:py-10">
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

                {/* Horizontal 4-Milestone Thin-Line Icon Timeline (exact match to reference photo!) */}
                <div className="mt-6">
                  <div className="grid grid-cols-4 gap-2">
                    {/* Milestone 1: Glasses / Welcome */}
                    <div className="flex flex-col items-center">
                      <svg viewBox="0 0 32 32" className="h-7 w-7 text-[#1E3A5F]" fill="none" stroke="currentColor" strokeWidth="1.4">
                        <path d="M9 6h6l-1 9a2 2 0 0 1-4 0L9 6Z" />
                        <path d="M12 17v8M9 25h6" />
                        <path d="M19 8h5l-1 8a2 2 0 0 1-3.5 0L19 8Z" />
                        <path d="M21.5 18v7M19 25h5" />
                      </svg>
                    </div>
                    {/* Milestone 2: Wedding Rings */}
                    <div className="flex flex-col items-center">
                      <svg viewBox="0 0 32 32" className="h-7 w-7 text-[#1E3A5F]" fill="none" stroke="currentColor" strokeWidth="1.4">
                        <circle cx="12.5" cy="18" r="5.5" />
                        <circle cx="20" cy="18" r="5.5" />
                        <path d="M10.5 11.5L12.5 9l2 2.5" />
                      </svg>
                    </div>
                    {/* Milestone 3: Banquet Plate & Cutlery */}
                    <div className="flex flex-col items-center">
                      <svg viewBox="0 0 32 32" className="h-7 w-7 text-[#1E3A5F]" fill="none" stroke="currentColor" strokeWidth="1.4">
                        <circle cx="14" cy="17" r="6" />
                        <circle cx="14" cy="17" r="3.5" />
                        <path d="M24 10v14M22 10v4a2 2 0 0 0 4 0v-4" />
                      </svg>
                    </div>
                    {/* Milestone 4: Polaroid Photos */}
                    <div className="flex flex-col items-center">
                      <svg viewBox="0 0 32 32" className="h-7 w-7 text-[#1E3A5F]" fill="none" stroke="currentColor" strokeWidth="1.4">
                        <rect x="7" y="10" width="10" height="12" rx="1.5" transform="rotate(-8 7 10)" />
                        <rect x="15" y="10" width="10" height="12" rx="1.5" transform="rotate(8 15 10)" />
                      </svg>
                    </div>
                  </div>

                  {/* Crisp Horizontal Rule with Vertical Ticks */}
                  <div className="my-2.5 h-px w-full bg-[#334155]/75" />

                  <div className="grid grid-cols-4 divide-x divide-[#CBD5E1] text-center">
                    {timelineItems.map((item) => (
                      <div key={item.id} className="px-1">
                        <p className="text-[10.5px] font-bold text-[#1E3A5F]">{item.time}</p>
                        <p className="mt-0.5 text-[8.5px] font-semibold uppercase leading-tight tracking-wide text-[#475569] sm:text-[9.5px]">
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
      <div className="relative flex flex-col items-center justify-between bg-white px-4 pb-0 pt-14 text-center sm:px-6 sm:pt-16">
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
      <div className="relative flex flex-col justify-between bg-white px-4 pb-6 pt-14 text-center text-[#1F242B] sm:px-7 sm:pt-16">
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
        className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#FAF3F0] via-[#FFF6F4] to-[#FAF3F0] px-2.5 pb-12 pt-14 sm:px-6 sm:pb-16 sm:pt-18`}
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
        className={`relative ${topOffset} overflow-hidden bg-[#FAF6ED] px-4 pb-16 pt-16 text-center text-[#1B4332] sm:px-8 sm:pt-20`}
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
                  isMobileFrame ? 'text-3xl' : 'text-4xl sm:text-5xl'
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
        className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#FFF5F8] via-[#FFEBF1] to-[#FFF9FB] px-4 pb-16 pt-16 text-center text-[#831843] sm:px-8 sm:pt-20`}
      >
        <div className="pointer-events-none absolute left-3 top-1/2 hidden -translate-y-1/2 text-[11px] font-bold tracking-[0.32em] text-[#BE185D]/55 [writing-mode:vertical-rl] sm:block">
          BÁCH NIÊN GIAI LÃO
        </div>
        <div className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 text-[11px] font-bold tracking-[0.32em] text-[#BE185D]/55 [writing-mode:vertical-rl] sm:block">
          TÌNH THẮM SEN HỒNG
        </div>

        <div className="relative z-10 mx-auto max-w-xl">
          {freeWatermark}

          <svg viewBox="0 0 120 44" className="mx-auto h-10 w-28" fill="none">
            <path d="M60 4C67 17 67 28 60 38C53 28 53 17 60 4Z" fill="#EC4899" />
            <path d="M60 36C45 32 34 22 30 11C42 14 52 23 60 36Z" fill="#F472B6" />
            <path d="M60 36C75 32 86 22 90 11C78 14 68 23 60 36Z" fill="#F472B6" />
            <path d="M60 38C38 38 22 32 12 22C28 22 44 27 60 38Z" fill="#F9A8D4" />
            <path d="M60 38C82 38 98 32 108 22C92 22 76 27 60 38Z" fill="#F9A8D4" />
          </svg>

          <EditableSlot
            slotId="hero-vn-eyebrow"
            label="Nhãn Sen Hồng"
            defaultText="LỄ VU QUY • HƯƠNG SEN ĐỒNG THÁP"
            editableText
            controls={subElementControls}
            className="mt-2 inline-block"
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#BE185D]"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          <div
            data-image-asset="hero"
            className="mx-auto mt-6 flex h-64 w-64 items-center justify-center rounded-full border-[3px] border-[#EC4899]/75 bg-white p-2.5 shadow-[0_14px_40px_rgba(236,72,153,0.2)] sm:h-72 sm:w-72"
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
            defaultText={`${groom} ♡ ${bride}`}
            editableText
            controls={subElementControls}
            className="mt-6 inline-block"
          >
            {({ text, color }) => (
              <h1
                style={color ? { color } : undefined}
                className={`font-serif font-bold text-[#831843] ${
                  isMobileFrame ? 'text-3xl' : 'text-4xl sm:text-5xl'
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
                className="inline-block rounded-full border border-[#F9A8D4] bg-white/90 px-4 py-1 text-xs font-semibold text-[#BE185D]"
              >
                {text}
              </p>
            )}
          </EditableSlot>
        </div>
      </section>
    );
  }

  // 3. FREE — ÁO DÀI ĐỎ SON (CHIA 2 CỘT BẤT ĐỐI XỨNG)
  if (layout === 'vn-ao-dai-do-son') {
    return (
      <section className={`relative ${topOffset} overflow-hidden bg-[#FAF4EB]`}>
        <div
          className={`grid min-h-[540px] ${
            isMobileFrame ? 'grid-cols-12' : 'grid-cols-12 sm:min-h-[600px]'
          }`}
        >
          {/* Left Ceremonial Crimson Pillar */}
          <div className="col-span-5 flex flex-col items-center justify-between bg-gradient-to-b from-[#991B1B] via-[#7F1D1D] to-[#5B0E0E] px-3 pb-12 pt-16 text-center text-[#FDE68A] sm:px-6">
            <div className="flex flex-col items-center gap-3">
              {freeWatermark}
              <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#FDE68A]/75 font-serif text-2xl font-bold text-[#FDE68A] shadow">
                囍
              </div>
              <EditableSlot
                slotId="hero-vn-eyebrow"
                label="Nhãn Cột Đỏ"
                defaultText="LỄ THÀNH HÔN"
                editableText
                controls={subElementControls}
              >
                {({ text, color }) => (
                  <p
                    style={color ? { color } : undefined}
                    className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#FDE68A]"
                  >
                    {text}
                  </p>
                )}
              </EditableSlot>
            </div>

            <div className="my-4 space-y-2">
              <EditableSlot
                slotId="hero-names"
                label="Tên Cặp Đôi"
                defaultText={`${groom}\n&\n${bride}`}
                editableText
                controls={subElementControls}
              >
                {({ text, color }) => (
                  <h1
                    style={color ? { color } : undefined}
                    className={`whitespace-pre-line font-serif font-bold leading-snug text-white ${
                      isMobileFrame ? 'text-2xl' : 'text-3xl sm:text-4xl'
                    }`}
                  >
                    {text}
                  </h1>
                )}
              </EditableSlot>
            </div>

            <div className="w-full border-t border-[#FDE68A]/35 pt-3">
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
                    className="text-[11px] font-semibold text-[#FDE68A]"
                  >
                    {text}
                  </p>
                )}
              </EditableSlot>
              <p className="mt-1 text-[10px] text-[#FDE68A]/80">{card.weddingTimeDisplay}</p>
            </div>
          </div>

          {/* Right Full-Bleed Portrait */}
          <div data-image-asset="hero" className="relative col-span-7 overflow-hidden">
            <img
              src={card.heroPhotoUrl}
              alt={`${groom} & ${bride}`}
              data-image-asset="hero"
              style={photoStyle}
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-[#D4AF37] to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/60 to-transparent" />
          </div>
        </div>
      </section>
    );
  }

  // 4. FREE — TRÚC XANH PHỐ CỔ (GIẤY DÓ SONG GỖ)
  if (layout === 'vn-tre-ngoc-lang-que') {
    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-[#F5EFE2] px-4 pb-16 pt-16 text-center text-[#3E2723] sm:px-8 sm:pt-20`}
      >
        <div className="relative z-10 mx-auto max-w-xl">
          {freeWatermark}

          {/* Wooden Window Frame Photo */}
          <div
            data-image-asset="hero"
            className="relative overflow-hidden rounded-2xl border-[5px] border-[#5C4033] bg-[#3E2723] p-1.5 shadow-xl"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
              <img
                src={card.heroPhotoUrl}
                alt={`${groom} & ${bride}`}
                data-image-asset="hero"
                style={photoStyle}
                className="h-full w-full object-cover"
              />
              <svg
                viewBox="0 0 90 90"
                className="pointer-events-none absolute -right-2 -top-2 h-20 w-20"
                fill="none"
              >
                <path d="M84 6C62 18 48 34 42 54C56 42 72 28 84 6Z" fill="#2D6A4F" opacity="0.9" />
                <path d="M78 34C56 38 40 48 30 64C48 56 64 48 78 34Z" fill="#40916C" opacity="0.88" />
              </svg>
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-[#5C4033]/35 bg-[#FAF6EC] px-5 py-6 shadow-sm">
            <EditableSlot
              slotId="hero-vn-eyebrow"
              label="Nhãn Giấy Dó"
              defaultText="✦ GIẤY DÓ TRÚC XANH • LỄ GIA TIÊN ✦"
              editableText
              controls={subElementControls}
            >
              {({ text, color }) => (
                <p
                  style={color ? { color } : undefined}
                  className="text-[10.5px] font-bold uppercase tracking-[0.26em] text-[#2D6A4F]"
                >
                  {text}
                </p>
              )}
            </EditableSlot>

            <EditableSlot
              slotId="hero-names"
              label="Tên Cặp Đôi"
              defaultText={`${groom} & ${bride}`}
              editableText
              controls={subElementControls}
              className="mt-3 inline-block"
            >
              {({ text, color }) => (
                <h1
                  style={color ? { color } : undefined}
                  className={`font-serif font-bold text-[#3E2723] ${
                    isMobileFrame ? 'text-3xl' : 'text-4xl sm:text-5xl'
                  }`}
                >
                  {text}
                </h1>
              )}
            </EditableSlot>

            <div className="mx-auto my-3 h-px w-24 bg-[#5C4033]/30" />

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
                  className="text-xs font-semibold text-[#5C4033] sm:text-sm"
                >
                  {text}
                </p>
              )}
            </EditableSlot>
            <p className="mt-1 text-xs italic text-[#795548]">{card.lunarDateDisplay}</p>
          </div>
        </div>
      </section>
    );
  }

  // 5. FREE — VU QUY HOA MAI VÀNG (NAM BỘ)
  if (layout === 'vn-hoa-mai-nam-bo') {
    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#B91C1C] via-[#DC2626] to-[#991B1B] px-4 pb-16 pt-14 text-center text-[#FEF3C7] sm:px-8 sm:pt-18`}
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
                  isMobileFrame ? 'text-3xl' : 'text-4xl sm:text-5xl'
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

  // 6. VIP — TRỐNG ĐỒNG ĐÔNG SƠN (HÀO KHÍ LẠC VIỆT)
  if (layout === 'vn-dong-son-lac-viet') {
    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#3A0A0D] via-[#5E1216] to-[#260608] px-4 pb-16 pt-16 text-center text-[#F5DFA9] sm:px-8 sm:pt-20`}
      >
        {/* Monumental Dong Son Bronze Drum Sun SVG */}
        <svg
          viewBox="0 0 360 360"
          className="pointer-events-none absolute left-1/2 top-[43%] h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 opacity-40 sm:h-[440px] sm:w-[440px]"
          fill="none"
        >
          <circle cx="180" cy="180" r="170" stroke="#E5C158" strokeWidth="1.5" strokeDasharray="6 6" />
          <circle cx="180" cy="180" r="146" stroke="#E5C158" strokeWidth="2" />
          <circle cx="180" cy="180" r="122" stroke="#F5DFA9" strokeWidth="1" strokeDasharray="3 5" />
          {Array.from({ length: 12 }, (_, i) => {
            const ang = (i * 30 * Math.PI) / 180;
            const x1 = 180 + Math.cos(ang) * 105;
            const y1 = 180 + Math.sin(ang) * 105;
            const x2 = 180 + Math.cos(ang) * 144;
            const y2 = 180 + Math.sin(ang) * 144;
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#FDE68A" strokeWidth="2" />;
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
                className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#F5DFA9]"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          <div
            data-image-asset="hero"
            className="mx-auto mt-6 flex h-64 w-64 items-center justify-center rounded-full border-[4px] border-[#E5C158] bg-[#2B090C] p-2 shadow-[0_0_45px_rgba(229,193,88,0.45)] sm:h-72 sm:w-72"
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
                className={`font-serif font-bold text-[#FDE68A] ${
                  isMobileFrame ? 'text-3xl' : 'text-4xl sm:text-5xl'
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
                className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F5DFA9]"
              >
                {text}
              </p>
            )}
          </EditableSlot>
          <p className="mt-1 text-xs italic text-[#E5C158]/80">{card.lunarDateDisplay}</p>
        </div>
      </section>
    );
  }

  // 7. VIP — HOÀNG THÀNH CỐ ĐÔ HUẾ (PHÁP LAM NGŨ SẮC)
  if (layout === 'vn-cung-dinh-hue') {
    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#0E223D] via-[#143154] to-[#0A182D] px-4 pb-16 pt-14 text-center text-[#F5DFA9] sm:px-8 sm:pt-18`}
      >
        <div className="pointer-events-none absolute inset-3 rounded-[28px] border border-[#C5A059]/60" />

        <div className="relative z-10 mx-auto max-w-xl">
          <svg viewBox="0 0 240 48" className="mx-auto h-11 w-56" fill="none">
            <path d="M16 40Q60 34 120 8Q180 34 224 40H16Z" fill="#991B1B" stroke="#E5C158" strokeWidth="2" />
            <path d="M48 40Q84 35 120 18Q156 35 192 40" stroke="#F5DFA9" strokeWidth="1.2" />
            <circle cx="120" cy="8" r="4.5" fill="#FDE047" />
          </svg>

          <EditableSlot
            slotId="hero-vn-eyebrow"
            label="Nhãn Cố Đô Huế"
            defaultText="HOÀNG THÀNH CỐ ĐÔ HUẾ • PHÁP LAM NGŨ SẮC"
            editableText
            controls={subElementControls}
            className="mt-1 inline-block"
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="text-[10.5px] font-bold uppercase tracking-[0.26em] text-[#F5DFA9]"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          <div className="mt-5 flex items-center justify-center gap-3 sm:gap-5">
            <span className="hidden text-[11px] font-bold tracking-[0.28em] text-[#E5C158] [writing-mode:vertical-rl] sm:inline">
              PHÁP LAM CỐ ĐÔ
            </span>
            <div
              data-image-asset="hero"
              className="w-full max-w-[300px] overflow-hidden rounded-t-[150px] border-[3px] border-[#E5C158] bg-[#7F1D1D] p-2 shadow-2xl"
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
            <span className="hidden text-[11px] font-bold tracking-[0.28em] text-[#E5C158] [writing-mode:vertical-rl] sm:inline">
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
                className={`font-serif font-bold text-white ${
                  isMobileFrame ? 'text-3xl' : 'text-4xl sm:text-5xl'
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
                className="text-xs font-semibold uppercase tracking-[0.2em] text-[#93C5FD]"
              >
                {text}
              </p>
            )}
          </EditableSlot>
        </div>
      </section>
    );
  }

  // 8. VIP — LONG PHỤNG SUM VẦY (SƠN MÀI ĐEN DÁT VÀNG 24K)
  if (layout === 'vn-long-phung-son-mai') {
    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#0C0A09] via-[#1C1412] to-[#090707] px-4 pb-16 pt-16 text-center text-[#F5C451] sm:px-8 sm:pt-20`}
      >
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(245,196,81,0.2) 0%, transparent 70%)' }}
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
                  className="text-[10.5px] font-bold uppercase tracking-[0.26em] text-[#F5C451]"
                >
                  {text}
                </p>
              )}
            </EditableSlot>
            <span className="flex h-7 w-7 items-center justify-center rounded-sm bg-[#B91C1C] font-serif text-sm font-bold text-[#FEF08A] shadow">
              囍
            </span>
          </div>

          {/* Octagonal Gold-Leaf Lacquer Frame */}
          <div
            data-image-asset="hero"
            className="mx-auto mt-6 max-w-[310px] bg-gradient-to-br from-[#FDE047] via-[#C5A059] to-[#92400E] p-[3px] shadow-[0_0_40px_rgba(245,196,81,0.28)]"
            style={{
              clipPath:
                'polygon(12% 0%, 88% 0%, 100% 12%, 100% 88%, 88% 100%, 12% 100%, 0% 88%, 0% 12%)',
            }}
          >
            <div
              className="aspect-[4/4.6] w-full overflow-hidden bg-[#0C0A09]"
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
                className={`font-serif font-bold text-[#FEF08A] ${
                  isMobileFrame ? 'text-3xl' : 'text-4xl sm:text-5xl'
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
                className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4AF37]"
              >
                {text}
              </p>
            )}
          </EditableSlot>
        </div>
      </section>
    );
  }

  // 9. VIP — ĐÊM HỘI AN ĐÈN LỒNG (PHỐ HỘI LÃNG MẠN)
  if (layout === 'vn-den-long-hoi-an') {
    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#2B1208] via-[#4E1F0C] to-[#240F06] px-4 pb-16 pt-12 text-center text-[#FEF3C7] sm:px-8 sm:pt-14`}
      >
        <div className="relative z-10 mx-auto max-w-xl">
          {/* Silk Hoi An Lantern Garland */}
          <svg viewBox="0 0 280 68" className="mx-auto h-16 w-full max-w-sm" fill="none">
            <path d="M0 10Q140 34 280 10" stroke="#F59E0B" strokeWidth="1.6" opacity="0.8" />
            <g>
              <line x1="42" y1="18" x2="42" y2="26" stroke="#F59E0B" strokeWidth="1.4" />
              <ellipse cx="42" cy="39" rx="14" ry="12" fill="#DC2626" stroke="#FDE047" strokeWidth="1.4" />
              <line x1="42" y1="51" x2="42" y2="62" stroke="#FDE047" strokeWidth="1.6" />
            </g>
            <g>
              <line x1="106" y1="23" x2="106" y2="32" stroke="#F59E0B" strokeWidth="1.4" />
              <ellipse cx="106" cy="45" rx="15" ry="13" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.4" />
              <line x1="106" y1="58" x2="106" y2="67" stroke="#FEF08A" strokeWidth="1.6" />
            </g>
            <g>
              <line x1="174" y1="23" x2="174" y2="32" stroke="#F59E0B" strokeWidth="1.4" />
              <ellipse cx="174" cy="45" rx="15" ry="13" fill="#EC4899" stroke="#FDE68A" strokeWidth="1.4" />
              <line x1="174" y1="58" x2="174" y2="67" stroke="#FDE68A" strokeWidth="1.6" />
            </g>
            <g>
              <line x1="238" y1="18" x2="238" y2="26" stroke="#F59E0B" strokeWidth="1.4" />
              <ellipse cx="238" cy="39" rx="14" ry="12" fill="#0D9488" stroke="#FDE047" strokeWidth="1.4" />
              <line x1="238" y1="51" x2="238" y2="62" stroke="#FDE047" strokeWidth="1.6" />
            </g>
          </svg>

          <EditableSlot
            slotId="hero-vn-eyebrow"
            label="Nhãn Hội An"
            defaultText="ĐÊM HỘI AN ĐÈN LỒNG • LỄ THÀNH HÔN"
            editableText
            controls={subElementControls}
            className="mt-1 inline-block"
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#FDBA74]"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          <div
            data-image-asset="hero"
            className="mx-auto mt-5 max-w-[320px] overflow-hidden rounded-t-[140px] rounded-b-2xl border-[3px] border-[#F59E0B]/85 bg-[#1F0C05] p-2 shadow-[0_0_38px_rgba(245,158,11,0.3)]"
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
                className={`font-serif font-bold text-[#FDE68A] ${
                  isMobileFrame ? 'text-3xl' : 'text-4xl sm:text-5xl'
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
                className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FDBA74]"
              >
                {text}
              </p>
            )}
          </EditableSlot>
        </div>
      </section>
    );
  }

  // 10. VIP — CHIẾU THƯ PHƯỢNG HOÀNG (SẮC PHONG ĐẾ ĐÔ)
  return (
    <section
      className={`relative ${topOffset} overflow-hidden bg-[#2C1810] px-4 pb-16 pt-16 text-center sm:px-8 sm:pt-20`}
    >
      <div className="relative z-10 mx-auto max-w-lg">
        {/* Top Ebony & Gold Roller */}
        <div className="flex h-5 w-full items-center justify-between rounded-full bg-gradient-to-r from-[#C5A059] via-[#1C120E] to-[#C5A059] px-1.5 shadow-xl">
          <span className="h-4 w-4 rounded-full bg-[#F5DFA9]" />
          <span className="h-4 w-4 rounded-full bg-[#F5DFA9]" />
        </div>

        {/* Golden Silk Brocade Scroll */}
        <div className="mx-auto w-[92%] border-x-[3px] border-[#C5A059] bg-gradient-to-b from-[#FBF1D4] via-[#F4E1B2] to-[#EDD293] px-5 py-7 text-[#7F1D1D] shadow-2xl">
          <EditableSlot
            slotId="hero-vn-eyebrow"
            label="Nhãn Chiếu Thư"
            defaultText="CHIẾU THƯ ĐẠI HỶ • SẮC PHONG DUYÊN PHẬN"
            editableText
            controls={subElementControls}
          >
            {({ text, color }) => (
              <p
                style={color ? { color } : undefined}
                className="text-[10.5px] font-extrabold uppercase tracking-[0.24em] text-[#991B1B]"
              >
                {text}
              </p>
            )}
          </EditableSlot>

          <div
            data-image-asset="hero"
            className="relative mx-auto mt-5 max-w-[280px] overflow-hidden rounded-2xl border-[3px] border-[#991B1B]/80 bg-white p-1.5 shadow-lg"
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
            <span className="pointer-events-none absolute -bottom-1 -right-1 flex h-10 w-10 items-center justify-center rounded-md border-2 border-[#FDE68A] bg-[#991B1B] font-serif text-lg font-bold text-[#FEF08A] shadow-lg">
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
                className={`font-serif font-bold text-[#7F1D1D] ${
                  isMobileFrame ? 'text-3xl' : 'text-4xl'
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
                className="text-xs font-bold uppercase tracking-[0.18em] text-[#9A3412]"
              >
                {text}
              </p>
            )}
          </EditableSlot>
          <p className="mt-1 text-xs italic text-[#7C2D12]">{card.lunarDateDisplay}</p>
        </div>

        {/* Bottom Ebony & Gold Roller */}
        <div className="flex h-5 w-full items-center justify-between rounded-full bg-gradient-to-r from-[#C5A059] via-[#1C120E] to-[#C5A059] px-1.5 shadow-xl">
          <span className="h-4 w-4 rounded-full bg-[#F5DFA9]" />
          <span className="h-4 w-4 rounded-full bg-[#F5DFA9]" />
        </div>
      </div>
    </section>
  );
};
