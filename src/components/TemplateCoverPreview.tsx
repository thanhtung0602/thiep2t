import React from 'react';
import { Cake, Crown, Heart, Sparkles } from 'lucide-react';
import { STICKER_IMG } from '../data/themeStickerPacks';
import { TemplateItem } from '../types/wedding';

interface TemplateCoverPreviewProps {
  template: TemplateItem;
  compact?: boolean;
  hideBadge?: boolean;
}

function optimizeThumbUrl(url: string): string {
  if (!url || !url.includes('images.unsplash.com')) return url;
  return url.replace(/([?&])w=\d+/g, '$1w=480').replace(/([?&])q=\d+/g, '$1q=72');
}

export const TemplateCoverPreview: React.FC<TemplateCoverPreviewProps> = React.memo(({
  template,
  compact = false,
  hideBadge = false,
}) => {
  const groomName = template.preset.groom?.shortName || 'Hoàng Nam';
  const brideName = template.preset.bride?.shortName || 'Minh Anh';
  const photo = optimizeThumbUrl(template.previewImage);
  const layout = template.coverLayout;
  const bottomSafe = compact ? '' : 'pb-12';

  const renderBadge = () => {
    if (template.badge === 'Mới') {
      return (
        <span className="rounded-full bg-[#E11D48] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white shadow">
          MỚI
        </span>
      );
    }
    if (template.isVip) {
      return (
        <span className="inline-flex items-center gap-0.5 rounded-full bg-[#C5A059] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white shadow">
          <Crown className="h-2.5 w-2.5" /> VIP
        </span>
      );
    }
    return null;
  };

  return (
    <div className="relative aspect-[9/14] w-full overflow-hidden select-none">
      {/* Signature VIP Haute-Couture Gold Hairline Inner Frame */}
      {template.isVip && !compact && (
        <div className="pointer-events-none absolute inset-1.5 z-[15] rounded-xl border border-[#E5C67E]/45">
          <span className="absolute -left-px -top-px h-2.5 w-2.5 border-l-[1.5px] border-t-[1.5px] border-[#E8C97E]" />
          <span className="absolute -right-px -top-px h-2.5 w-2.5 border-r-[1.5px] border-t-[1.5px] border-[#E8C97E]" />
          <span className="absolute -bottom-px -left-px h-2.5 w-2.5 border-b-[1.5px] border-l-[1.5px] border-[#E8C97E]" />
          <span className="absolute -bottom-px -right-px h-2.5 w-2.5 border-b-[1.5px] border-r-[1.5px] border-[#E8C97E]" />
        </div>
      )}

      {!compact && !hideBadge && (
        <div className="absolute right-2.5 top-2.5 z-20">{renderBadge()}</div>
      )}

      {/* 1. Phong Bì Xanh Olive - Ảnh Đôi */}
      {layout === 'envelope-olive' && (
        <div className="relative flex h-full w-full flex-col items-center justify-between bg-[#F7F6F2] px-3 py-4 text-center">
          <p className="text-[8px] font-medium uppercase tracking-[0.25em] text-[#6B705C]">
            SAVE THE DATE
          </p>
          <div className="relative mt-2 flex w-full max-w-[82%] flex-col items-center">
            <div className="relative z-10 flex w-full justify-center -space-x-3">
              <div className="aspect-[3/4] w-[48%] -rotate-6 overflow-hidden border-2 border-white bg-white shadow-md">
                <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
              </div>
              <div className="aspect-[3/4] w-[48%] translate-y-2 rotate-6 overflow-hidden border-2 border-white bg-white shadow-md">
                <img loading="lazy" decoding="async"
                  src="/images/vn-wedding/couple-garden-sunlight.webp"
                  alt={template.name}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
            <div className="relative z-20 -mt-10 h-20 w-full rounded-b-lg bg-[#7A9468] shadow-md">
              <div className="mx-auto -mt-3 flex h-6 w-6 items-center justify-center rounded-full bg-[#C5A059] text-white shadow">
                <Heart className="h-2.5 w-2.5 fill-current" />
              </div>
            </div>
          </div>
          <div className="pb-1">
            <p className={`font-serif italic text-[#4F6342] ${compact ? 'text-sm' : 'text-lg'}`}>
              {groomName}
            </p>
            <p className={`font-serif italic text-[#4F6342] ${compact ? 'text-sm' : 'text-lg'}`}>
              {brideName}
            </p>
          </div>
        </div>
      )}

      {/* 2. Vòm Đỏ Nhung - Truyền Thống (VIP Couture) */}
      {layout === 'arch-crimson' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between bg-gradient-to-b from-[#6C0E16] via-[#4F080F] to-[#320408] px-3 pt-4 ${bottomSafe || 'pb-3'} text-center text-[#FAF0DC]`}
        >
          <div className="pointer-events-none absolute inset-2 rounded-lg border border-[#E2C275]/35" />
          <div className="pointer-events-none absolute left-3 top-3 h-3 w-3 border-l border-t border-[#F2D68A]" />
          <div className="pointer-events-none absolute right-3 top-3 h-3 w-3 border-r border-t border-[#F2D68A]" />

          <div className="relative z-10 flex h-7 w-7 items-center justify-center rounded-full border border-[#F2D68A] bg-[#8B1721] font-serif text-xs font-bold text-[#F9E5A9] shadow-md">
            囍
          </div>

          <div className="relative z-10 my-1.5 w-[78%] overflow-hidden rounded-t-full border-2 border-[#E2C275]/80 bg-[#2C0407] p-1 shadow-xl">
            <div className="aspect-[3/3.5] w-full overflow-hidden rounded-t-full">
              <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
            </div>
          </div>

          <div className="relative z-10 w-[88%] border-y border-[#E2C275]/45 py-1">
            <p className="text-[6px] font-semibold uppercase tracking-[0.26em] text-[#F2D68A]">
              LỄ THÀNH HÔN
            </p>
            <p className={`mt-0.5 font-serif font-semibold text-[#FFF7E8] ${compact ? 'text-xs' : 'text-sm'}`}>
              {groomName} &amp; {brideName}
            </p>
          </div>
        </div>
      )}

      {/* 3. Hoa Rum Trắng - Kem Ngà */}
      {layout === 'minimal-lily' && (
        <div className="relative flex h-full w-full flex-col items-center justify-between bg-[#F7F6F1] px-3 py-5 text-center text-[#2E2D29]">
          <svg
            viewBox="0 0 120 120"
            className="pointer-events-none absolute right-0 top-0 h-28 w-28 opacity-25"
            fill="none"
          >
            <path d="M95 10C75 25 65 50 72 78C86 62 98 40 95 10Z" fill="#B9C0AD" />
            <path d="M65 20C48 35 45 58 58 76C68 58 70 38 65 20Z" fill="#D4D9C8" />
          </svg>
          <div className="relative z-10 mt-auto">
            <p className="text-[7px] uppercase tracking-[0.25em] text-[#6B645C]">
              SAVE THE DATE
            </p>
            <h4 className={`mt-2 font-serif italic text-[#2B2B2B] ${compact ? 'text-sm' : 'text-lg'}`}>
              {groomName}
            </h4>
            <span className="font-serif text-xs italic text-[#8F6E2C]">&amp;</span>
            <h4 className={`font-serif italic text-[#2B2B2B] ${compact ? 'text-sm' : 'text-lg'}`}>
              {brideName}
            </h4>
          </div>
          <div className="mt-auto border-t border-[#D8D3C8] pt-2">
            <p className="text-[7px] font-semibold uppercase tracking-[0.2em] text-[#4A463F]">
              THÔNG TIN LỄ CƯỚI
            </p>
          </div>
        </div>
      )}

      {/* 4. Song Hỷ Đỏ Kem - Khung Vòm (VIP Couture) */}
      {layout === 'song-hy-arch' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between bg-[#FAF4EB] ${bottomSafe || 'pb-3'} text-center`}
        >
          <div className="relative w-full rounded-b-[46%] border-b-2 border-[#E2C275] bg-gradient-to-b from-[#7E121B] to-[#5D0A12] px-2 pb-5 pt-3.5 text-[#FAF3E6] shadow-md">
            <p className="text-[6px] font-semibold uppercase tracking-[0.26em] text-[#F2D68A]">
              SONG HỶ LÂM MÔN
            </p>
            <div className="mt-1 flex items-center justify-center gap-1.5">
              <span className="font-serif text-[10px] font-semibold">{groomName}</span>
              <span className="font-serif text-base font-bold leading-none text-[#F2D68A]">囍</span>
              <span className="font-serif text-[10px] font-semibold">{brideName}</span>
            </div>
          </div>
          <div className="relative -mt-4 w-[76%] flex-1 overflow-hidden rounded-t-full border-2 border-[#C5A059]/75 bg-white p-1 shadow-xl">
            <div className="h-full w-full overflow-hidden rounded-t-full">
              <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
            </div>
          </div>
        </div>
      )}

      {/* 5. Đỏ Son Họa Tiết Hạc Vàng (VIP Couture) */}
      {layout === 'heritage-gold' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between bg-gradient-to-b from-[#780E16] via-[#5B0810] to-[#3B0409] px-3 pt-4 ${bottomSafe || 'pb-4'} text-center text-[#FAF3E6]`}
        >
          <div className="pointer-events-none absolute inset-2 rounded-xl border border-[#E2C275]/40" />
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: 'radial-gradient(circle, rgba(226,194,117,0.28) 0%, transparent 70%)' }} />

          <div className="relative z-10 space-y-0.5">
            <div className="font-serif text-lg font-bold text-[#F5DC93]">囍</div>
            <p className="font-serif text-[11px] font-semibold tracking-wide text-[#FFF7E8]">
              {groomName} <span className="italic text-[#E2C275]">&amp;</span> {brideName}
            </p>
          </div>

          <div className="relative z-10 my-auto flex h-28 w-28 items-center justify-center rounded-full border-2 border-[#F2D68A] bg-[#3E050A] p-1.5 shadow-[0_12px_30px_rgba(0,0,0,0.45)]">
            <img loading="lazy" decoding="async"
              src={photo}
              alt={template.name}
              className="h-full w-full rounded-full object-cover"
            />
            <span className="pointer-events-none absolute -inset-2 rounded-full border border-[#E2C275]/45" />
          </div>

          <p className="relative z-10 text-[7px] font-semibold uppercase tracking-[0.26em] text-[#F2D68A]">
            TRĂM NĂM HẠNH PHÚC
          </p>
        </div>
      )}

      {/* 6. Khung Vòm Viền Vàng - Kem Ngà */}
      {layout === 'arch-ivory' && (
        <div className="relative flex h-full w-full flex-col items-center justify-center bg-[#F8F5EE] p-3 text-center text-[#2B2823]">
          <div className="flex h-full w-full flex-col items-center justify-between rounded-t-full border border-[#C5A059]/70 px-3 py-5">
            <p className="text-[7px] uppercase tracking-[0.22em] text-[#8F6E2C]">THE WEDDING OF</p>
            <div className="my-2 h-20 w-20 overflow-hidden rounded-full border border-[#C5A059]/60">
              <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
            </div>
            <div>
              <p className={`font-serif italic ${compact ? 'text-sm' : 'text-lg'}`}>{groomName}</p>
              <p className="font-serif text-xs italic text-[#C5A059]">&amp;</p>
              <p className={`font-serif italic ${compact ? 'text-sm' : 'text-lg'}`}>{brideName}</p>
            </div>
          </div>
        </div>
      )}

      {/* 7. Tạp Chí Polaroid - Ảnh Nghiêng (VIP Couture) */}
      {layout === 'polaroid-editorial' && (
        <div
          className={`relative flex h-full w-full flex-col justify-between bg-gradient-to-b from-[#F7F2E9] to-[#EDE5D8] px-3 pt-3 ${bottomSafe || 'pb-3'} text-[#2B2722]`}
        >
          <div className="flex items-center justify-between border-b border-[#C5A059]/35 pb-1.5 text-[7px] font-semibold uppercase tracking-[0.24em] text-[#8F6E2C]">
            <span>EDITION 2027</span>
            <span>POLAROID</span>
          </div>
          <div className="relative my-auto flex flex-col items-center">
            <div className="w-[66%] -translate-x-3 -rotate-6 rounded-[2px] border border-[#E5DEC9] bg-white p-1.5 pb-4 shadow-lg">
              <div className="aspect-[4/4.6] overflow-hidden">
                <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
              </div>
              <p className="mt-1 text-center font-serif text-[7px] italic text-[#7B7267]">
                {groomName} &amp; {brideName}
              </p>
            </div>
            <div className="relative -mt-9 w-[48%] translate-x-6 rotate-6 rounded-[2px] border border-[#E5DEC9] bg-white p-1 pb-3 shadow-xl">
              <div className="aspect-square overflow-hidden">
                <img loading="lazy" decoding="async"
                  src="/images/vn-wedding/couple-garden-sunlight.webp"
                  alt={template.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="absolute -left-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-[#D9B664] to-[#987222] text-white shadow">
                <Heart className="h-2.5 w-2.5 fill-current" />
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 8. Chữ Vàng Nền Đỏ Thẫm (VIP Couture Silk & Foil Medallion) */}
      {layout === 'calligraphy-crimson' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between bg-gradient-to-b from-[#630B13] via-[#4A070D] to-[#2F0307] px-3 pt-4 ${bottomSafe || 'pb-4'} text-center text-[#F3D999]`}
        >
          <div className="pointer-events-none absolute inset-2 rounded-xl border border-[#E2C275]/45" />
          <div className="pointer-events-none absolute inset-3.5 rounded-lg border border-[#E2C275]/20" />
          <div className="pointer-events-none absolute left-1/2 top-1/3 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: 'radial-gradient(circle, rgba(226,194,117,0.28) 0%, transparent 70%)' }} />

          <p className="relative z-10 text-[7px] font-bold uppercase tracking-[0.28em] text-[#F2D68A]">
            LỄ THÀNH HÔN
          </p>

          <div className="relative z-10 my-1.5 h-20 w-16 overflow-hidden rounded-full border-2 border-[#E2C275]/80 bg-[#2F0307] p-0.5 shadow-lg">
            <img loading="lazy" decoding="async"
              src={photo}
              alt={template.name}
              className="h-full w-full rounded-full object-cover"
            />
          </div>

          <div className="relative z-10 space-y-0.5">
            <p className={`font-serif italic font-semibold text-[#FFF4DC] ${compact ? 'text-sm' : 'text-lg'}`}>
              {groomName}
            </p>
            <div className="flex items-center justify-center gap-1.5">
              <span className="h-px w-5 bg-[#E2C275]/60" />
              <span className="font-serif text-[10px] italic text-[#F2D68A]">&amp;</span>
              <span className="h-px w-5 bg-[#E2C275]/60" />
            </div>
            <p className={`font-serif italic font-semibold text-[#FFF4DC] ${compact ? 'text-sm' : 'text-lg'}`}>
              {brideName}
            </p>
          </div>
        </div>
      )}

      {/* 9. Khung Xanh Ngọc & Hoa Sen */}
      {layout === 'sage-lotus' && (
        <div className="relative flex h-full w-full flex-col items-center justify-between bg-[#E3ECDF] px-3 pt-4 text-center text-[#455A44]">
          <div>
            <p className={`font-serif italic font-semibold ${compact ? 'text-xs' : 'text-sm'}`}>
              {groomName.toUpperCase()}
            </p>
            <p className={`font-serif italic font-semibold ${compact ? 'text-xs' : 'text-sm'}`}>
              {brideName.toUpperCase()}
            </p>
          </div>
          <div className="mt-3 w-[88%] flex-1 overflow-hidden rounded-t-[28px] border-2 border-white bg-white shadow-md">
            <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
          </div>
        </div>
      )}

      {/* 10. Chữ Vàng Nền Xanh Rêu Đậm */}
      {layout === 'calligraphy-emerald' && (
        <div className="relative flex h-full w-full flex-col items-center justify-center bg-[#152E1E] px-3 py-5 text-center text-[#E8CFA0]">
          <div className="pointer-events-none absolute inset-2 rounded-xl border border-[#E8CFA0]/25" />
          <p className="text-[7px] uppercase tracking-[0.24em] text-[#E8CFA0]/75">
            TRÂN TRỌNG KÍNH MỜI
          </p>
          <div className="my-4 space-y-1">
            <p className={`font-serif italic ${compact ? 'text-base' : 'text-xl'}`}>{groomName}</p>
            <p className="font-serif text-sm italic">&amp;</p>
            <p className={`font-serif italic ${compact ? 'text-base' : 'text-xl'}`}>{brideName}</p>
          </div>
          <span className="h-px w-10 bg-[#E8CFA0]/50" />
        </div>
      )}

      {/* 11. Dạ Tiệc Đêm Sao - Viền Vàng (VIP Art Deco Gala) */}
      {layout === 'midnight-gala' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between bg-gradient-to-b from-[#0F172A] via-[#0A1020] to-[#050811] px-3 pt-3 ${bottomSafe || 'pb-3'} text-center text-[#FAF5EC]`}
        >
          <div className="pointer-events-none absolute left-1/2 top-10 h-36 w-36 -translate-x-1/2 rounded-full" style={{ background: 'radial-gradient(circle, rgba(229,193,88,0.3) 0%, transparent 70%)' }} />
          <div className="relative z-10 flex h-full w-full flex-col items-center justify-between rounded-xl border border-[#E2C275]/65 px-2.5 py-3">
            <div className="flex items-center gap-1 text-[7px] font-bold uppercase tracking-[0.26em] text-[#F2D68A]">
              <Sparkles className="h-2.5 w-2.5" />
              <span>MIDNIGHT GALA</span>
            </div>
            <div className="my-1.5 aspect-[4/4.6] w-[78%] overflow-hidden rounded-t-full border-2 border-[#E2C275]/75 bg-[#0A1020] p-0.5 shadow-xl">
              <img loading="lazy" decoding="async"
                src={photo}
                alt={template.name}
                className="h-full w-full rounded-t-full object-cover"
              />
            </div>
            <p className={`font-serif font-semibold text-[#F5DC93] ${compact ? 'text-xs' : 'text-sm'}`}>
              {groomName} &amp; {brideName}
            </p>
          </div>
        </div>
      )}

      {/* 12. Biển Xanh Khung Vòm Trắng */}
      {layout === 'santorini-arch' && (
        <div className="relative flex h-full w-full flex-col items-center justify-between bg-[#EBF3F9] p-3 text-center text-[#133B5C]">
          <p className="pt-1 text-[7px] font-semibold uppercase tracking-[0.22em] text-[#1E5F8A]">
            SAVE THE DATE
          </p>
          <div className="my-2 w-[80%] flex-1 overflow-hidden rounded-t-full border-4 border-white shadow-md">
            <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
          </div>
          <p className={`pb-1 font-serif font-semibold ${compact ? 'text-xs' : 'text-sm'}`}>
            {groomName} &amp; {brideName}
          </p>
        </div>
      )}

      {/* 13. Báo Cưới Đen Trắng - Cổ Điển (VIP Parisian Ivory & Gold Foil) */}
      {layout === 'newspaper-vogue' && (
        <div
          className={`relative flex h-full w-full flex-col justify-between bg-gradient-to-b from-[#FBF9F4] to-[#F2EDE4] px-3 pt-3 ${bottomSafe || 'pb-3'} text-[#141414]`}
        >
          <div className="border-y-2 border-[#141414] py-1 text-center">
            <p className="font-serif text-[9px] font-bold uppercase tracking-[0.2em]">
              THE WEDDING TIMES
            </p>
            <p className="text-[6px] font-semibold uppercase tracking-[0.22em] text-[#9B752E]">
              COUTURE EDITION • 2027
            </p>
          </div>
          <div className="my-2 flex-1 overflow-hidden border border-[#141414] bg-white p-0.5 shadow-sm">
            <img loading="lazy" decoding="async"
              src={photo}
              alt={template.name}
              className="h-full w-full object-cover grayscale contrast-115"
            />
          </div>
          <div className="border-t border-[#C5A059] pt-1.5 text-center">
            <p className={`font-serif font-bold uppercase leading-tight ${compact ? 'text-[10px]' : 'text-xs'}`}>
              {groomName} &amp; {brideName}
            </p>
          </div>
        </div>
      )}

      {/* 14. Giấy Kraft Nâu & Sáp Đỏ */}
      {layout === 'wax-seal-kraft' && (
        <div className="relative flex h-full w-full flex-col items-center justify-between bg-[#D7BFA3] p-3 text-center text-[#3D2B1F]">
          <div className="flex h-full w-full flex-col items-center justify-between rounded-lg border border-dashed border-[#6E4F3A]/45 bg-[#E6D3BA] p-2.5">
            <p className="text-[7px] font-semibold uppercase tracking-[0.2em] text-[#6E4F3A]">
              INVITATION
            </p>
            <div className="relative w-[80%] rotate-2 overflow-hidden border-2 border-white shadow">
              <div className="aspect-square w-full">
                <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
              </div>
            </div>
            <div className="relative -mt-4 flex h-7 w-7 items-center justify-center rounded-full bg-[#9E1C20] text-[#F6E4D1] shadow-md ring-2 ring-[#9E1C20]/30">
              <Heart className="h-3 w-3 fill-current" />
            </div>
            <p className={`font-serif font-semibold ${compact ? 'text-xs' : 'text-sm'}`}>
              {groomName} &amp; {brideName}
            </p>
          </div>
        </div>
      )}

      {/* 15. Khung Cửa Sổ 4 Ô - Kem Sữa */}
      {layout === 'window-frame-cream' && (
        <div className="relative flex h-full w-full flex-col items-center justify-between bg-[#FAF5EC] p-3 text-center text-[#3D352E]">
          <p className="text-[7px] uppercase tracking-[0.22em] text-[#8F6E2C]">FOUR SEASONS</p>
          <div className="my-2 grid w-full flex-1 grid-cols-2 grid-rows-2 gap-1.5">
            <div className="overflow-hidden rounded-tl-full border border-[#C5A059]/40">
              <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
            </div>
            <div className="overflow-hidden rounded-tr-full border border-[#C5A059]/40">
              <img loading="lazy" decoding="async"
                src="/images/vn-wedding/couple-studio-ivory.webp"
                alt={template.name}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="overflow-hidden rounded-bl-lg border border-[#C5A059]/40">
              <img loading="lazy" decoding="async"
                src="/images/vn-wedding/couple-garden-sunlight.webp"
                alt={template.name}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="overflow-hidden rounded-br-lg border border-[#C5A059]/40">
              <img loading="lazy" decoding="async"
                src="/images/vn-wedding/couple-dalat-pine.webp"
                alt={template.name}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
          <p className={`font-serif font-semibold ${compact ? 'text-xs' : 'text-sm'}`}>
            {groomName} &amp; {brideName}
          </p>
        </div>
      )}

      {/* 16. Đất Nung Cam Cháy - Boho */}
      {layout === 'terracotta-boho' && (
        <div className="relative flex h-full w-full flex-col items-center justify-between bg-[#B95D43] p-3 text-center text-[#FAF3EC]">
          <div className="mt-1 flex items-center gap-1 text-[7px] uppercase tracking-[0.2em] text-[#F9DFD0]">
            <span>BOHO SUNSET</span>
          </div>
          <div className="my-2 w-[84%] flex-1 overflow-hidden rounded-t-full border-2 border-[#F4DEC9]/75 shadow-md">
            <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
          </div>
          <div className="w-full rounded-xl bg-[#9F4830] px-2 py-1.5">
            <p className={`font-serif italic ${compact ? 'text-xs' : 'text-sm'}`}>
              {groomName} &amp; {brideName}
            </p>
          </div>
        </div>
      )}

      {/* 17. Tím Oải Hương - Khung Oval */}
      {layout === 'lavender-blush' && (
        <div className="relative flex h-full w-full flex-col items-center justify-between bg-[#EFEAF4] p-3 text-center text-[#4B3B5E]">
          <p className="pt-1 text-[7px] uppercase tracking-[0.22em] text-[#7A6491]">
            TRÂN TRỌNG KÍNH MỜI
          </p>
          <div className="my-2 aspect-[3/4] w-[72%] overflow-hidden rounded-full border-2 border-[#B39DC7] bg-white p-1 shadow-sm">
            <img loading="lazy" decoding="async"
              src={photo}
              alt={template.name}
              className="h-full w-full rounded-full object-cover"
            />
          </div>
          <p className={`pb-1 font-serif italic ${compact ? 'text-sm' : 'text-base'}`}>
            {groomName} &amp; {brideName}
          </p>
        </div>
      )}

      {/* 18. Chữ Hỷ Lớn Nền Kem - Tối Giản (VIP Alabaster Silk & Gold-Garnet Seal) */}
      {layout === 'double-happiness-ivory' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between bg-gradient-to-b from-[#FFFDF9] via-[#FAF5EC] to-[#F3E9DA] px-3 pt-3.5 ${bottomSafe || 'pb-3'} text-center text-[#2E1818]`}
        >
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center pb-8">
            <span className="font-serif text-[122px] font-bold leading-none text-[#A31F28]/[0.09]">
              囍
            </span>
          </div>
          <p className="relative z-10 text-[6.5px] font-bold uppercase tracking-[0.28em] text-[#9E7227]">
            ✦ SONG HỶ LÂM MÔN ✦
          </p>
          <div className="relative z-10 my-1">
            <p className={`font-serif font-semibold text-[#3A1718] ${compact ? 'text-base' : 'text-lg'}`}>
              {groomName}
            </p>
            <div className="my-0.5 flex items-center justify-center gap-1.5">
              <span className="h-px w-4 bg-[#C8A157]/70" />
              <span className="font-serif text-xs italic text-[#A31F28]">&amp;</span>
              <span className="h-px w-4 bg-[#C8A157]/70" />
            </div>
            <p className={`font-serif font-semibold text-[#3A1718] ${compact ? 'text-base' : 'text-lg'}`}>
              {brideName}
            </p>
          </div>
          <div className="relative z-10 h-16 w-16 overflow-hidden rounded-full border-2 border-[#C8A157] bg-white p-0.5 shadow-md">
            <img loading="lazy" decoding="async"
              src={photo}
              alt={template.name}
              className="h-full w-full rounded-full object-cover"
            />
          </div>
        </div>
      )}

      {/* 19. Chia Đôi Dọc Đen & Kem (VIP Tuxedo Noir & Champagne Foil) */}
      {layout === 'split-vertical-noir' && (
        <div className="relative grid h-full w-full grid-cols-[46%_54%] overflow-hidden bg-[#FCFAF7]">
          <div
            className={`flex flex-col justify-between border-r border-[#C8A35A]/60 bg-gradient-to-b from-[#1A1A1E] via-[#131317] to-[#0B0B0E] px-2.5 pt-3 ${bottomSafe || 'pb-3'} text-[#FAF7F2]`}
          >
            <p className="text-[6.5px] font-bold uppercase tracking-[0.24em] text-[#E6C77E]">
              ✦ 2027 ✦
            </p>
            <div className="space-y-1">
              <p className={`font-serif font-semibold leading-tight text-[#FFFBF4] ${compact ? 'text-xs' : 'text-sm'}`}>
                {groomName}
              </p>
              <p className="font-serif text-[11px] italic text-[#E6C77E]">&amp;</p>
              <p className={`font-serif font-semibold leading-tight text-[#FFFBF4] ${compact ? 'text-xs' : 'text-sm'}`}>
                {brideName}
              </p>
            </div>
            <p className="text-[6px] font-semibold uppercase tracking-[0.22em] text-[#C8A35A]">
              COUTURE
            </p>
          </div>
          <div className="h-full w-full overflow-hidden">
            <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
          </div>
        </div>
      )}

      {/* 20. Nơ Lụa Champagne & Ngọc Trai (VIP Pearl Blush & Satin Silk) */}
      {layout === 'ribbon-champagne' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between bg-gradient-to-b from-[#FFFDFB] via-[#FCF3F1] to-[#F6E8E2] px-3 pt-3.5 ${bottomSafe || 'pb-3'} text-center text-[#422B30]`}
        >
          <div className="relative z-10 flex w-full flex-col items-center">
            <div className="flex items-center gap-1">
              <span className="h-3 w-5 -rotate-6 rounded-full border border-[#C9A258] bg-gradient-to-r from-[#F9EFE0] to-[#EAD3A6] shadow-2xs" />
              <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-br from-[#DFBE77] to-[#A67D33] shadow-2xs" />
              <span className="h-3 w-5 rotate-6 rounded-full border border-[#C9A258] bg-gradient-to-l from-[#F9EFE0] to-[#EAD3A6] shadow-2xs" />
            </div>
            <p className="mt-1.5 text-[6.5px] font-bold uppercase tracking-[0.28em] text-[#A27932]">
              PEARL &amp; CHAMPAGNE
            </p>
          </div>
          <div className="relative z-10 my-1.5 w-[78%] flex-1 overflow-hidden rounded-t-full rounded-b-xl border-2 border-[#D9B87A] bg-white p-1 shadow-lg">
            <img loading="lazy" decoding="async"
              src={photo}
              alt={template.name}
              className="h-full w-full rounded-t-full rounded-b-lg object-cover"
            />
          </div>
          <p className={`relative z-10 font-serif italic font-semibold text-[#422B30] ${compact ? 'text-xs' : 'text-sm'}`}>
            {groomName} &amp; {brideName}
          </p>
        </div>
      )}

      {/* 21. Vòng Tròn Vàng - Đỏ Rượu Vang (VIP Couture) */}
      {layout === 'golden-circle-velvet' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between bg-gradient-to-b from-[#600E19] via-[#430811] to-[#2A040A] px-3 pt-3.5 ${bottomSafe || 'pb-3.5'} text-center text-[#F9E7C4]`}
        >
          <div className="pointer-events-none absolute inset-2 rounded-xl border border-[#E5C158]/30" />
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: 'radial-gradient(circle, rgba(229,193,88,0.28) 0%, transparent 70%)' }} />
          <p className="relative z-10 text-[7px] font-bold uppercase tracking-[0.28em] text-[#F2D68A]">
            VELVET BORDEAUX
          </p>
          <div className="relative z-10 my-auto flex aspect-square w-[74%] items-center justify-center rounded-full border-2 border-[#F2D68A] p-1.5 shadow-[0_12px_30px_rgba(0,0,0,0.45)]">
            <span className="pointer-events-none absolute -inset-1.5 rounded-full border border-[#E5C158]/40" />
            <div className="h-full w-full overflow-hidden rounded-full border border-[#E5C158]/60">
              <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
            </div>
          </div>
          <p className={`relative z-10 font-serif font-semibold text-[#FFF4DC] ${compact ? 'text-xs' : 'text-sm'}`}>
            {groomName} &amp; {brideName}
          </p>
        </div>
      )}

      {/* 22. Lá Cọ Nhiệt Đới - Resort Biển */}
      {layout === 'tropical-palm' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between bg-[#FFFFFF] px-3 pt-3 ${bottomSafe || 'pb-3'} text-center text-[#134E4A]`}
        >
          <svg
            viewBox="0 0 80 80"
            className="pointer-events-none absolute left-0 top-0 h-16 w-16 opacity-30"
            fill="none"
          >
            <path d="M5 5C30 8 48 25 55 55C32 45 12 28 5 5Z" fill="#0F766E" />
          </svg>
          <p className="relative z-10 pt-1 text-[7px] font-semibold uppercase tracking-[0.22em] text-[#0F766E]">
            TROPICAL RESORT
          </p>
          <div className="relative z-10 my-1.5 w-[84%] flex-1 overflow-hidden rounded-2xl shadow-md">
            <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
          </div>
          <p className={`relative z-10 font-serif font-semibold ${compact ? 'text-xs' : 'text-sm'}`}>
            {groomName} &amp; {brideName}
          </p>
        </div>
      )}

      {/* 23. Cuộn Phim 35mm - Hoài Niệm */}
      {layout === 'film-strip-retro' && (
        <div className="relative flex h-full w-full flex-col justify-between bg-[#1D1B19] px-4 py-2.5 text-center text-[#F5EFE6]">
          {/* Film sprocket holes */}
          <div className="pointer-events-none absolute inset-y-2 left-1 flex flex-col justify-between">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <span key={i} className="h-2 w-1.5 rounded-[1px] bg-[#FAF8F5]/25" />
            ))}
          </div>
          <div className="pointer-events-none absolute inset-y-2 right-1 flex flex-col justify-between">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <span key={i} className="h-2 w-1.5 rounded-[1px] bg-[#FAF8F5]/25" />
            ))}
          </div>

          <p className="text-[7px] uppercase tracking-[0.22em] text-[#E8CFA0]">KODAK • 35MM</p>
          <div className="my-1.5 flex flex-1 flex-col gap-1.5">
            <div className="flex-1 overflow-hidden rounded-sm border border-white/20">
              <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
            </div>
            <div className="flex-1 overflow-hidden rounded-sm border border-white/20">
              <img loading="lazy" decoding="async"
                src="/images/vn-wedding/couple-studio-ivory.webp"
                alt={template.name}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
          <p className={`font-serif italic text-[#E8CFA0] ${compact ? 'text-[11px]' : 'text-xs'}`}>
            {groomName} &amp; {brideName}
          </p>
        </div>
      )}

      {/* 24. Xanh Sapphire & Viền Ánh Bạc (VIP Royal Sapphire Arch) */}
      {layout === 'royal-blue-silver' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between bg-gradient-to-b from-[#132952] via-[#0D1E3F] to-[#08132A] px-3 pt-3 ${bottomSafe || 'pb-3'} text-center text-[#E2E8F0]`}
        >
          <div className="pointer-events-none absolute left-1/2 top-10 h-36 w-36 -translate-x-1/2 rounded-full" style={{ background: 'radial-gradient(circle, rgba(147,197,253,0.28) 0%, transparent 70%)' }} />
          <div className="relative z-10 flex h-full w-full flex-col items-center justify-between rounded-xl border border-[#CBD5E1]/50 px-2.5 py-3">
            <p className="text-[7px] font-bold uppercase tracking-[0.28em] text-[#E2E8F0]">
              ✦ ROYAL SAPPHIRE ✦
            </p>
            <div className="my-1.5 aspect-[3/3.6] w-[78%] overflow-hidden rounded-t-full border-2 border-[#E2E8F0]/80 bg-[#08132A] p-0.5 shadow-xl">
              <img loading="lazy" decoding="async"
                src={photo}
                alt={template.name}
                className="h-full w-full rounded-t-full object-cover"
              />
            </div>
            <p className={`font-serif font-semibold text-white ${compact ? 'text-xs' : 'text-sm'}`}>
              {groomName} &amp; {brideName}
            </p>
          </div>
        </div>
      )}

      {/* 25. Hoa Đào Hồng Phấn - Khung Oval */}
      {layout === 'peach-blossom-tet' && (
        <div className="relative flex h-full w-full flex-col items-center justify-between bg-[#FDEFF2] p-3 text-center text-[#702438]">
          <svg
            viewBox="0 0 90 60"
            className="pointer-events-none absolute left-0 top-0 h-14 w-20 opacity-70"
            fill="none"
          >
            <circle cx="18" cy="18" r="7" fill="#F4A4B8" />
            <circle cx="34" cy="12" r="5" fill="#F8C2D0" />
            <circle cx="48" cy="22" r="4" fill="#F4A4B8" />
          </svg>
          <p className="relative z-10 pt-2 text-[7px] font-semibold uppercase tracking-[0.2em] text-[#B55365]">
            XUÂN HỶ SỰ
          </p>
          <div className="my-2 aspect-[3/4] w-[72%] overflow-hidden rounded-[48%] border-2 border-[#E49BAE] shadow-sm">
            <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
          </div>
          <p className={`font-serif italic ${compact ? 'text-xs' : 'text-sm'}`}>
            {groomName} &amp; {brideName}
          </p>
        </div>
      )}

      {/* 26. Nâu Cà Phê Trầm - Khung Vuông (VIP Cashmere Latte & Espresso Foil) */}
      {layout === 'coffee-espresso' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between bg-gradient-to-b from-[#FAF5EE] via-[#F2E8DC] to-[#E9DAC8] px-3 pt-3.5 ${bottomSafe || 'pb-3'} text-center text-[#382115]`}
        >
          <div className="relative z-10 flex h-full w-full flex-col items-center justify-between rounded-xl border border-[#C79B56]/60 bg-white/65 px-2.5 py-3 shadow-inner">
            <p className="text-[6.5px] font-bold uppercase tracking-[0.26em] text-[#9B6D2E]">
              ✦ ESPRESSO VELVET ✦
            </p>
            <div className="my-1.5 aspect-square w-[80%] overflow-hidden rounded-lg border-2 border-[#C79B56]/75 bg-white p-0.5 shadow-md">
              <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full rounded object-cover" />
            </div>
            <p className={`font-serif font-semibold text-[#362014] ${compact ? 'text-xs' : 'text-sm'}`}>
              {groomName} &amp; {brideName}
            </p>
          </div>
        </div>
      )}

      {/* 27. Kính Mờ Toàn Cảnh - Hiện Đại */}
      {layout === 'glass-blur-modern' && (
        <div className="relative flex h-full w-full flex-col justify-end overflow-hidden bg-[#1F2937]">
          <img loading="lazy" decoding="async"
            src={photo}
            alt={template.name}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
          <div className="relative z-10 m-2.5 mb-14 rounded-xl border border-white/35 bg-black/35 p-2.5 text-center text-white">
            <p className="text-[6px] uppercase tracking-[0.24em] text-white/85">SAVE THE DATE</p>
            <p className={`mt-0.5 font-serif font-semibold ${compact ? 'text-xs' : 'text-sm'}`}>
              {groomName} &amp; {brideName}
            </p>
          </div>
        </div>
      )}

      {/* 28. Chibi Cặp Đôi & Sticker Trái Tim */}
      {layout === 'chibi-couple-sticker' && (
        <div className="relative flex h-full w-full flex-col items-center justify-between bg-[#FFFDF0] p-3 text-center text-[#3F2E1E]">
          <div className="pointer-events-none absolute -left-2 top-3 h-3.5 w-12 -rotate-12 bg-[#FDA4AF]/75" />
          <div className="pointer-events-none absolute -right-2 top-3 h-3.5 w-12 rotate-12 bg-[#93C5FD]/75" />
          <span className="relative z-10 mt-1 inline-flex items-center gap-1 rounded-full bg-[#FFE4E6] px-2.5 py-0.5 text-[7px] font-bold text-[#E11D48]">
            Chốt đơn nhé! 💍
          </span>
          <div className="relative my-1.5 w-[88%]">
            <div className="aspect-[4/3.6] overflow-hidden rounded-2xl border-2 border-dashed border-[#FB7185] bg-white p-1 shadow-sm">
              <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full rounded-xl object-cover" />
            </div>
            <img loading="lazy" decoding="async"
              src={STICKER_IMG.weddingChibi}
              alt="Sticker Chibi Cặp Đôi"
              className="pointer-events-none absolute -bottom-3 -right-2.5 h-14 w-14 object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.24)]"
            />
          </div>
          <div className="mb-10 rounded-xl border border-[#FDE68A] bg-white px-2.5 py-1 shadow-sm">
            <p className={`font-bold text-[#E11D48] ${compact ? 'text-[11px]' : 'text-xs'}`}>
              {groomName} ♡ {brideName}
            </p>
          </div>
        </div>
      )}

      {/* 29. Anime Bầu Trời Hoa Anh Đào (VIP Shinkai Pastel) */}
      {layout === 'anime-sakura-sky' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#BFDBFE] via-[#FCE7F3] to-[#FDE2EE] px-3 pt-3.5 ${bottomSafe || 'pb-3'} text-center text-[#5B1D3B]`}
        >
          <p className="relative z-10 text-[7px] font-extrabold uppercase tracking-[0.24em] text-[#BE185D]">
            SAKURA CHAPTER • 桜
          </p>
          <div className="relative z-10 my-1.5 w-[82%]">
            <div className="aspect-[3/3.4] overflow-hidden rounded-t-full border-2 border-white bg-white p-0.5 shadow-lg">
              <img loading="lazy" decoding="async"
                src={photo}
                alt={template.name}
                className="h-full w-full rounded-t-full object-cover"
              />
            </div>
            <img loading="lazy" decoding="async"
              src={STICKER_IMG.magicMoon}
              alt="Sticker Trăng Hoa Anh Đào"
              className="pointer-events-none absolute -right-3 -top-3 h-13 w-13 object-contain drop-shadow-[0_6px_12px_rgba(236,72,153,0.35)]"
            />
          </div>
          <div className="relative z-10 rounded-full border border-white/90 bg-white/92 px-3 py-0.5 shadow-sm">
            <p className={`font-serif font-bold text-[#831843] ${compact ? 'text-[11px]' : 'text-xs'}`}>
              {groomName} ♡ {brideName}
            </p>
          </div>
        </div>
      )}

      {/* 30. Truyện Tranh Manga 3 Khung */}
      {layout === 'manga-panel-story' && (
        <div className="relative flex h-full w-full flex-col gap-1.5 bg-white p-2.5 text-[#1F1F1F]">
          <div className="flex items-center justify-between border-2 border-[#1F1F1F] bg-[#FCE7F3] px-2 py-1">
            <span className="text-[7px] font-black uppercase tracking-wider">CHAP 01</span>
            <span className="rounded bg-[#1F1F1F] px-1.5 py-0.5 text-[6px] font-bold text-white">
              CƯỚI THÔI!!
            </span>
          </div>
          <div className="relative flex-1 overflow-hidden border-2 border-[#1F1F1F] bg-[#FFF1F5]">
            <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
            <img loading="lazy" decoding="async"
              src={STICKER_IMG.pirateHat}
              alt="Sticker Anime"
              className="pointer-events-none absolute bottom-1 right-1 h-12 w-12 object-contain drop-shadow-[0_4px_8px_rgba(0,0,0,0.28)]"
            />
          </div>
          <div className="mb-10 border-2 border-[#1F1F1F] bg-[#1F1F1F] px-2 py-1 text-center text-white">
            <p className={`font-bold uppercase tracking-wide ${compact ? 'text-[10px]' : 'text-xs'}`}>
              {groomName} ⚡ {brideName}
            </p>
          </div>
        </div>
      )}

      {/* 31. Gen Z Y2K Đĩa CD & Hologram (VIP Jewel Case) */}
      {layout === 'genz-y2k-cd' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-br from-[#120726] via-[#260C4E] to-[#4A0D4E] pl-5 pr-3 pt-3 ${bottomSafe || 'pb-3'} text-center text-white`}
        >
          {/* Metallic CD Jewel Case Spine */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-3 border-r border-white/25 bg-gradient-to-b from-white/25 via-white/10 to-white/25" />
          <div className="flex w-full items-center justify-between font-mono text-[7px] font-bold tracking-widest text-[#22D3EE]">
            <span>● REC 2027</span>
            <span className="rounded border border-[#22D3EE]/50 px-1">CD-R</span>
          </div>
          <div className="relative my-1 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-tr from-[#22D3EE] via-[#FF3D9A] to-[#A3E635] p-1 shadow-[0_0_26px_rgba(255,61,154,0.6)]">
            <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full rounded-full object-cover" />
            <div className="absolute h-6 w-6 rounded-full border-2 border-white/90 bg-[#120726] ring-2 ring-[#22D3EE]/60" />
          </div>
          <div className="w-full rounded-xl border border-[#FF3D9A]/55 bg-black/65 px-2 py-1">
            <p className={`font-bold tracking-wide text-[#FDE047] ${compact ? 'text-[10px]' : 'text-xs'}`}>
              {groomName} × {brideName}
            </p>
          </div>
        </div>
      )}

      {/* 32. Gen Z Story Check-in & Tim Bay */}
      {layout === 'genz-ig-story' && (
        <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-b from-[#FDF2F8] to-[#EFF6FF] p-2.5 text-[#1F1F1F]">
          <div className="space-y-1.5">
            <div className="grid grid-cols-3 gap-1">
              <span className="h-0.5 rounded-full bg-[#F43F5E]" />
              <span className="h-0.5 rounded-full bg-[#F43F5E]" />
              <span className="h-0.5 rounded-full bg-[#F43F5E]/35" />
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-5 w-5 overflow-hidden rounded-full border border-[#F43F5E]">
                <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
              </div>
              <span className="truncate text-[8px] font-bold">
                @{groomName.toLowerCase().replace(/\s+/g, '')} ❤️
              </span>
            </div>
          </div>

          <div className="relative my-1.5 flex-1">
            <div className="h-full w-full overflow-hidden rounded-2xl border-2 border-white shadow-md">
              <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
            </div>
            <span className="absolute bottom-2 left-2 whitespace-nowrap rounded-full bg-white/92 px-2 py-0.5 text-[7px] font-bold text-[#E11D48] shadow">
              📍 Hôm nay tụi mình cưới!
            </span>
            <img loading="lazy" decoding="async"
              src={STICKER_IMG.robocat}
              alt="Sticker Mèo Máy"
              className="pointer-events-none absolute -bottom-2 -right-2 h-13 w-13 object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.26)]"
            />
          </div>

          <div className="mb-10 flex items-center justify-between rounded-full bg-white px-2.5 py-1 text-[9px] shadow-sm">
            <span className="font-semibold text-[#1F1F1F]">{groomName} &amp; {brideName}</span>
            <span>😍🥂💍</span>
          </div>
        </div>
      )}

      {/* 33. Chibi Áo Dài Cưới Việt Nam (VIP Heritage 3D Chibi) */}
      {layout === 'chibi-tea-ceremony' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between bg-gradient-to-b from-[#7E121B] via-[#660C14] to-[#4A070D] px-3 pt-3.5 ${bottomSafe || 'pb-3'} text-center text-[#FAF0DC]`}
        >
          <div className="pointer-events-none absolute inset-2 rounded-2xl border border-[#F2D68A]/45" />
          <div className="relative z-10 flex items-center gap-1 rounded-full border border-[#F2D68A]/60 bg-[#961923] px-2.5 py-0.5 text-[7px] font-bold uppercase tracking-wider text-[#F9E5A9]">
            <span>囍</span>
            <span>ÁO DÀI CHIBI</span>
          </div>
          <div className="relative z-10 my-1.5 w-[80%]">
            <div className="aspect-square overflow-hidden rounded-full border-2 border-[#F2D68A] bg-[#FFF8EC] p-1 shadow-xl">
              <img loading="lazy" decoding="async"
                src={photo}
                alt={template.name}
                className="h-full w-full rounded-full object-cover"
              />
            </div>
            <img loading="lazy" decoding="async"
              src={STICKER_IMG.weddingChibi}
              alt="Sticker Chibi Áo Dài Cưới"
              className="pointer-events-none absolute -bottom-3 -right-3 h-16 w-16 object-contain drop-shadow-[0_8px_14px_rgba(0,0,0,0.45)]"
            />
          </div>
          <div className="relative z-10 rounded-full border border-[#F2D68A]/55 bg-[#4A070D]/90 px-3 py-0.5">
            <p className={`font-serif font-semibold text-[#F9E5A9] ${compact ? 'text-[10px]' : 'text-xs'}`}>
              {groomName} ♡ {brideName}
            </p>
          </div>
        </div>
      )}

      {/* 34. Webtoon Tình Đầu Khung Chat (VIP Cute 3D Sticker) */}
      {layout === 'webtoon-pastel-chat' && (
        <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-b from-[#FDF2F8] to-[#FCE7F3] p-2.5 text-[#4C1D42]">
          <div className="space-y-1 pt-1 text-[7px]">
            <div className="max-w-[82%] rounded-2xl rounded-tl-sm bg-white px-2 py-1 font-medium shadow-sm">
              Đi ăn cưới tụi mình nha? 💌
            </div>
            <div className="ml-auto max-w-[78%] rounded-2xl rounded-tr-sm bg-[#EC4899] px-2 py-1 font-semibold text-white shadow-sm">
              Okelaaa! Chốt lịch liền 💖
            </div>
          </div>
          <div className="relative my-1.5 flex-1">
            <div className="h-full w-full overflow-hidden rounded-2xl border-2 border-[#F9A8D4] bg-white p-0.5 shadow-sm">
              <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full rounded-xl object-cover" />
            </div>
            <img loading="lazy" decoding="async"
              src={STICKER_IMG.electricMascot}
              alt="Sticker Cặp Đôi Dễ Thương"
              className="pointer-events-none absolute -bottom-2.5 -right-2 h-14 w-14 object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.24)]"
            />
          </div>
          <p className={`mb-10 text-center font-bold text-[#BE185D] ${compact ? 'text-[10px]' : 'text-xs'}`}>
            {groomName} ✨ {brideName}
          </p>
        </div>
      )}

      {/* 35. Gen Z Playlist Tình Yêu & Cassette */}
      {layout === 'genz-vinyl-playlist' && (
        <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#FFE4F1] via-[#F3E8FF] to-[#DBEAFE] p-3 text-[#31102B]">
          <p className="text-center text-[7px] font-bold uppercase tracking-[0.2em] text-[#9333EA]">
            ♪ WEDDING PLAYLIST
          </p>
          <div className="relative mx-auto w-[78%]">
            <div className="aspect-square overflow-hidden rounded-2xl border-2 border-white shadow-lg">
              <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
            </div>
            <img loading="lazy" decoding="async"
              src={STICKER_IMG.magicMoon}
              alt="Sticker Trăng Hoa Anh Đào"
              className="pointer-events-none absolute -right-3 -top-3 h-12 w-12 object-contain drop-shadow-[0_5px_10px_rgba(147,51,234,0.3)]"
            />
          </div>
          <div className="mb-10 rounded-xl bg-white/94 p-2 shadow-sm">
            <p className={`truncate font-bold ${compact ? 'text-[10px]' : 'text-xs'}`}>
              {groomName} &amp; {brideName}
            </p>
            <div className="mt-1.5 flex items-center gap-1.5">
              <span className="h-1 flex-1 overflow-hidden rounded-full bg-[#FBCFE8]">
                <span className="block h-full w-2/3 rounded-full bg-[#EC4899]" />
              </span>
              <span className="text-[7px] font-bold text-[#DB2777]">▶ PLAY</span>
            </div>
          </div>
        </div>
      )}

      {/* 36. Sinh Nhật Pastel Bóng Bay & Bánh Kem (Free) */}
      {layout === 'birthday-pastel-balloon' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#FFF5F8] via-[#FFF9FC] to-[#FEF3C7]/70 px-3 pt-3.5 ${bottomSafe || 'pb-3'} text-center text-[#5B2142]`}
        >
          <div className="pointer-events-none absolute -left-2 top-3 h-10 w-8 rounded-full bg-[#FDA4AF]/55" />
          <div className="pointer-events-none absolute -right-2 top-5 h-10 w-8 rounded-full bg-[#FDE047]/60" />

          <span className="relative z-10 inline-flex items-center gap-1 rounded-full bg-[#FFE4E6] px-2.5 py-0.5 text-[7px] font-extrabold uppercase tracking-widest text-[#E11D48]">
            <Cake className="h-2.5 w-2.5" /> HAPPY BIRTHDAY
          </span>

          <div className="relative z-10 my-1.5 aspect-[3/3.4] w-[78%] overflow-hidden rounded-t-full border-2 border-white bg-white p-0.5 shadow-lg">
            <img loading="lazy" decoding="async"
              src={photo}
              alt={template.name}
              className="h-full w-full rounded-t-full object-cover"
            />
          </div>

          <div className="relative z-10">
            <p className={`font-serif font-bold text-[#831843] ${compact ? 'text-xs' : 'text-sm'}`}>
              {groomName}
            </p>
            <p className="text-[8px] font-bold uppercase tracking-widest text-[#DB2777]">
              {brideName}
            </p>
          </div>
        </div>
      )}

      {/* 37. Sinh Nhật Bé Yêu Thôi Nôi & Đầy Tháng (Free) */}
      {layout === 'birthday-kids-chibi' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-[#FFFDF2] px-3 pt-3.5 ${bottomSafe || 'pb-3'} text-center text-[#3B2F2F]`}
        >
          <div className="pointer-events-none absolute -left-2 top-3 h-3.5 w-12 -rotate-12 bg-[#FDE047]/80" />
          <div className="pointer-events-none absolute -right-2 top-3 h-3.5 w-12 rotate-12 bg-[#93C5FD]/75" />

          <span className="relative z-10 inline-flex items-center gap-1 rounded-full border border-[#3B2F2F] bg-[#FEF08A] px-2.5 py-0.5 text-[7px] font-extrabold uppercase tracking-wider">
            ★ {brideName} ★
          </span>

          <div className="relative z-10 my-1.5 aspect-square w-[82%] overflow-hidden rounded-3xl border-2 border-[#3B2F2F] bg-white p-1 shadow-[3px_3px_0_#3B2F2F]">
            <img loading="lazy" decoding="async"
              src={photo}
              alt={template.name}
              className="h-full w-full rounded-2xl object-cover"
            />
          </div>

          <div className="relative z-10 rounded-full border border-[#3B2F2F] bg-[#FFE4E6] px-3 py-0.5">
            <p className={`font-extrabold text-[#BE123C] ${compact ? 'text-[11px]' : 'text-xs'}`}>
              {groomName} 🎂
            </p>
          </div>
        </div>
      )}

      {/* 38. Sinh Nhật Vườn Hoa & Tiệc Trà Chiều (Free) */}
      {layout === 'birthday-floral-brunch' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-[#F5F7F1] px-3 pt-3.5 ${bottomSafe || 'pb-3'} text-center text-[#364831]`}
        >
          <p className="text-[7px] font-bold uppercase tracking-[0.24em] text-[#637B5A]">
            GARDEN BIRTHDAY TEA
          </p>

          <div className="my-1.5 aspect-[3/3.6] w-[78%] overflow-hidden rounded-t-[60px] rounded-b-2xl border-2 border-white bg-white p-0.5 shadow-md">
            <img loading="lazy" decoding="async"
              src={photo}
              alt={template.name}
              className="h-full w-full rounded-t-[56px] rounded-b-xl object-cover"
            />
          </div>

          <div>
            <p className={`font-serif italic font-semibold ${compact ? 'text-xs' : 'text-sm'}`}>
              {groomName}
            </p>
            <p className="text-[7px] font-semibold uppercase tracking-widest text-[#637B5A]">
              {brideName}
            </p>
          </div>
        </div>
      )}

      {/* 39. Tiệc Sinh Nhật Dạ Tiệc Vàng Kim (VIP Couture) */}
      {layout === 'birthday-champagne-gala' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#0E1322] via-[#090D18] to-[#05070D] px-3 pt-3.5 ${bottomSafe || 'pb-3'} text-center text-[#FAF3E6]`}
        >
          <div className="pointer-events-none absolute left-1/2 top-10 h-36 w-36 -translate-x-1/2 rounded-full" style={{ background: 'radial-gradient(circle, rgba(229,193,88,0.32) 0%, transparent 70%)' }} />
          <div className="relative z-10 flex h-full w-full flex-col items-center justify-between rounded-xl border border-[#E2C275]/65 px-2.5 py-3">
            <div className="flex items-center gap-1 text-[7px] font-bold uppercase tracking-[0.26em] text-[#F2D68A]">
              <Sparkles className="h-2.5 w-2.5" />
              <span>BIRTHDAY GALA</span>
            </div>
            <div className="my-1.5 aspect-[3/3.4] w-[78%] overflow-hidden rounded-t-full border-2 border-[#E2C275]/80 bg-[#090D18] p-0.5 shadow-xl">
              <img loading="lazy" decoding="async"
                src={photo}
                alt={template.name}
                className="h-full w-full rounded-t-full object-cover"
              />
            </div>
            <div>
              <p className={`font-serif font-semibold text-[#F9E5A9] ${compact ? 'text-xs' : 'text-sm'}`}>
                {groomName}
              </p>
              <p className="text-[7px] font-bold uppercase tracking-[0.24em] text-[#E2C275]">
                {brideName}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 40. Sinh Nhật Hoa Hồng & Ngọc Trai Couture (VIP Couture) */}
      {layout === 'birthday-rose-couture' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#FCF7F2] via-[#FAF1EB] to-[#F4E6DD] px-3 pt-3.5 ${bottomSafe || 'pb-3'} text-center text-[#3D252B]`}
        >
          <div className="pointer-events-none absolute inset-2 rounded-xl border border-[#C5A059]/45" />
          <p className="relative z-10 text-[7px] font-bold uppercase tracking-[0.28em] text-[#A6823D]">
            PEARL BIRTHDAY COUTURE
          </p>
          <div className="relative z-10 my-1.5 aspect-[3/3.5] w-[76%] overflow-hidden rounded-full border-2 border-[#D4AF37]/80 bg-white p-1 shadow-xl">
            <img loading="lazy" decoding="async"
              src={photo}
              alt={template.name}
              className="h-full w-full rounded-full object-cover"
            />
          </div>
          <div className="relative z-10">
            <p className={`font-serif italic font-semibold text-[#3D252B] ${compact ? 'text-xs' : 'text-sm'}`}>
              {groomName}
            </p>
            <p className="text-[7px] font-bold uppercase tracking-[0.24em] text-[#A6823D]">
              ✦ {brideName} ✦
            </p>
          </div>
        </div>
      )}

      {/* 41. Sinh Nhật Gen Z Neon Party & Disco (VIP Iridescent Aurora Velvet) */}
      {layout === 'birthday-y2k-neon' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-br from-[#17102E] via-[#2B174D] to-[#4A1C54] px-3 pt-3.5 ${bottomSafe || 'pb-3'} text-center text-white`}
        >
          <div className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full bg-[#67E8F9]/25 blur-xl" />
          <div className="pointer-events-none absolute -bottom-6 -left-6 h-28 w-28 rounded-full bg-[#F472B6]/25 blur-xl" />
          <div className="relative z-10 flex w-full items-center justify-between font-mono text-[6.5px] font-bold text-[#A5F3FC]">
            <span>✦ AURORA PASS</span>
            <span className="rounded-full border border-[#F9A8D4]/60 bg-[#F472B6]/20 px-1.5 text-[#FBCFE8]">
              {brideName}
            </span>
          </div>
          <div className="relative z-10 my-1.5 aspect-square w-[78%] overflow-hidden rounded-2xl border-2 border-[#F9A8D4]/80 bg-white/10 p-0.5 shadow-[0_0_24px_rgba(244,114,182,0.35)]">
            <img loading="lazy" decoding="async"
              src={photo}
              alt={template.name}
              className="h-full w-full rounded-xl object-cover"
            />
          </div>
          <div className="relative z-10 w-full rounded-xl border border-[#A5F3FC]/40 bg-[#120B24]/70 px-2 py-1">
            <p className={`font-serif font-bold tracking-wide text-[#F6E2AE] ${compact ? 'text-[10.5px]' : 'text-xs'}`}>
              {groomName} ✦ BDAY
            </p>
          </div>
        </div>
      )}

      {/* 42. Thiệp Mèo Máy Cánh Cửa Hạnh Phúc (Cartoon Robot Cat Stickers) */}
      {layout === 'cartoon-robocat-door' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#0EA5E9] via-[#38BDF8] to-[#E0F2FE] px-3 pt-3 ${bottomSafe || 'pb-3'} text-center text-[#0C4A6E]`}
        >
          <span className="relative z-10 inline-flex items-center gap-1 rounded-full border-2 border-white bg-[#F472B6] px-2.5 py-0.5 text-[7px] font-extrabold uppercase tracking-wider text-white shadow">
            🔔 CÁNH CỬA HẠNH PHÚC
          </span>
          <div className="relative z-10 my-1.5 w-[82%]">
            <div className="aspect-[4/4.2] overflow-hidden rounded-t-full rounded-b-2xl border-[3px] border-[#F472B6] bg-white p-0.5 shadow-lg">
              <img loading="lazy" decoding="async"
                src={photo}
                alt={template.name}
                className="h-full w-full rounded-t-full rounded-b-xl object-cover"
              />
            </div>
            <img loading="lazy" decoding="async"
              src={STICKER_IMG.robocat}
              alt="Sticker Mèo Máy"
              className="pointer-events-none absolute -bottom-3 -left-3 h-14 w-14 object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.28)]"
            />
            <img loading="lazy" decoding="async"
              src={STICKER_IMG.robocatDoor}
              alt="Sticker Cánh Cửa Thần Kỳ"
              className="pointer-events-none absolute -right-3 -top-2 h-12 w-12 object-contain drop-shadow-[0_5px_8px_rgba(0,0,0,0.22)]"
            />
          </div>
          <div className="relative z-10 rounded-full border-2 border-[#0284C7] bg-white px-3 py-0.5 shadow-sm">
            <p className={`font-extrabold text-[#0369A1] ${compact ? 'text-[10px]' : 'text-xs'}`}>
              {groomName} ♥ {brideName}
            </p>
          </div>
        </div>
      )}

      {/* 43. Thiệp Hải Tặc Mũ Rơm WANTED (VIP Pirate Bounty Poster + Stickers) */}
      {layout === 'cartoon-pirate-wanted' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#F5E1B9] via-[#ECD19D] to-[#DFBC7E] px-3 pt-3 ${bottomSafe || 'pb-3'} text-center text-[#451A03]`}
        >
          <div className="pointer-events-none absolute inset-1.5 border-2 border-[#78350F]/60" />
          <div className="relative z-10 w-full border-b-2 border-[#78350F] pb-0.5">
            <p className="font-serif text-sm font-black tracking-[0.24em] text-[#78350F]">
              WANTED
            </p>
            <p className="text-[6px] font-extrabold uppercase tracking-[0.2em] text-[#92400E]">
              HAPPILY EVER AFTER
            </p>
          </div>
          <div className="relative z-10 my-1.5 w-[88%]">
            <div className="aspect-[4/3.4] overflow-hidden border-2 border-[#78350F] bg-white shadow-md">
              <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
            </div>
            <img loading="lazy" decoding="async"
              src={STICKER_IMG.pirateHat}
              alt="Sticker Mũ Rơm"
              className="pointer-events-none absolute -left-3 -top-3 h-12 w-12 -rotate-12 object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.3)]"
            />
            <div className="pointer-events-none absolute -bottom-2.5 -right-2 h-11 w-11 overflow-hidden rounded-full border-2 border-white bg-[#78350F] shadow-md">
              <img loading="lazy" decoding="async"
                src={STICKER_IMG.pirateMedallion}
                alt="Huy hiệu Hải Tặc"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
          <div className="relative z-10 w-full">
            <p className={`font-serif font-black uppercase tracking-wider text-[#451A03] ${compact ? 'text-[10px]' : 'text-xs'}`}>
              {groomName} &amp; {brideName}
            </p>
            <p className="text-[7px] font-bold tracking-widest text-[#9A3412]">
              BOUNTY ♥ ∞ LOVE
            </p>
          </div>
        </div>
      )}

      {/* 44. Thiệp Khu Rừng Thần Tiên Ghibli (VIP Forest Spirit Sticker) */}
      {layout === 'cartoon-forest-spirit' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#064E3B] via-[#0F766E] to-[#115E59] px-3 pt-3.5 ${bottomSafe || 'pb-3'} text-center text-[#ECFDF5]`}
        >
          <div className="pointer-events-none absolute inset-2 rounded-xl border border-[#A7F3D0]/35" />
          <p className="relative z-10 text-[7px] font-bold uppercase tracking-[0.26em] text-[#FEF08A]">
            ✦ FOREST SPIRIT ✦
          </p>
          <div className="relative z-10 my-1.5 w-[82%]">
            <div className="aspect-[4/4] overflow-hidden rounded-t-full border-2 border-[#A7F3D0]/80 bg-[#064E3B] p-0.5 shadow-xl">
              <img loading="lazy" decoding="async"
                src={photo}
                alt={template.name}
                className="h-full w-full rounded-t-full object-cover"
              />
            </div>
            <img loading="lazy" decoding="async"
              src={STICKER_IMG.forestSpirit}
              alt="Sticker Thần Rừng"
              className="pointer-events-none absolute -bottom-3 -left-3 h-14 w-14 object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.4)]"
            />
          </div>
          <p className={`relative z-10 font-serif font-semibold text-[#FEF9C3] ${compact ? 'text-[11px]' : 'text-xs'}`}>
            {groomName} &amp; {brideName}
          </p>
        </div>
      )}

      {/* 45. Thiệp Ánh Trăng Phép Thuật & Nơ Đỏ (Anime Magic Moon Sticker) */}
      {layout === 'cartoon-magic-moon' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#1E1B4B] via-[#4C1D95] to-[#831843] px-3 pt-3.5 ${bottomSafe || 'pb-3'} text-center text-white`}
        >
          <div className="pointer-events-none absolute inset-2 rounded-xl border border-[#FEF08A]/40" />
          <p className="relative z-10 text-[7px] font-bold uppercase tracking-[0.24em] text-[#FEF08A]">
            🌙 MAGIC STARLIGHT
          </p>
          <div className="relative z-10 my-1.5 w-[82%]">
            <div className="aspect-[4/4] overflow-hidden rounded-2xl border-2 border-[#FEF08A]/80 bg-[#1E1B4B] p-0.5 shadow-lg">
              <img loading="lazy" decoding="async"
                src={photo}
                alt={template.name}
                className="h-full w-full rounded-xl object-cover"
              />
            </div>
            <img loading="lazy" decoding="async"
              src={STICKER_IMG.magicMoon}
              alt="Sticker Trăng Khuyết Sakura"
              className="pointer-events-none absolute -right-3 -top-3 h-14 w-14 object-contain drop-shadow-[0_6px_14px_rgba(253,224,71,0.45)]"
            />
          </div>
          <p className={`relative z-10 font-serif font-semibold text-[#FDE047] ${compact ? 'text-[11px]' : 'text-xs'}`}>
            {groomName} ✦ {brideName}
          </p>
        </div>
      )}

      {/* 46. Thiệp Cặp Đôi Điện Quang Siêu Cưng (VIP Collectible Card + Mascot Sticker) */}
      {layout === 'cartoon-electric-cute' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#FEF08A] via-[#FDE047] to-[#FACC15] px-3 pt-3 ${bottomSafe || 'pb-3'} text-center text-[#422006]`}
        >
          <div className="pointer-events-none absolute inset-1.5 rounded-xl border-[3px] border-[#CA8A04]" />
          <div className="relative z-10 flex w-full items-center justify-between px-1 text-[7px] font-black uppercase">
            <span>⚡ LOVE CARD</span>
            <span className="rounded bg-[#EF4444] px-1.5 py-0.5 text-white">HP 9999</span>
          </div>
          <div className="relative z-10 my-1.5 w-[86%]">
            <div className="aspect-[4/3.6] overflow-hidden rounded-xl border-2 border-[#78350F] bg-white p-0.5 shadow-md">
              <img loading="lazy" decoding="async"
                src={photo}
                alt={template.name}
                className="h-full w-full rounded-lg object-cover"
              />
            </div>
            <img loading="lazy" decoding="async"
              src={STICKER_IMG.electricMascot}
              alt="Sticker Cặp Đôi Điện Quang"
              className="pointer-events-none absolute -bottom-3 -right-2.5 h-14 w-14 object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.28)]"
            />
          </div>
          <div className="relative z-10 w-full rounded-lg border border-[#78350F] bg-white/90 px-2 py-0.5">
            <p className={`font-extrabold text-[#78350F] ${compact ? 'text-[10px]' : 'text-xs'}`}>
              {groomName} ♥ {brideName}
            </p>
          </div>
        </div>
      )}

      {/* 47. Thiệp Sinh Nhật Mèo Máy & Bánh Kem Vui Nhộn (Sticker Framed) */}
      {layout === 'cartoon-birthday-party' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#BAE6FD] via-[#FDF2F8] to-[#FEF3C7] px-3 pt-3 ${bottomSafe || 'pb-3'} text-center text-[#0C4A6E]`}
        >
          <span className="relative z-10 inline-flex items-center gap-1 rounded-full bg-[#F43F5E] px-2.5 py-0.5 text-[7px] font-extrabold uppercase tracking-wider text-white shadow">
            🎂 {brideName}
          </span>
          <div className="relative z-10 my-1.5 w-[84%]">
            <div className="aspect-[4/3.8] overflow-hidden rounded-2xl border-2 border-white bg-white p-0.5 shadow-lg">
              <img loading="lazy" decoding="async"
                src={photo}
                alt={template.name}
                className="h-full w-full rounded-xl object-cover"
              />
            </div>
            <img loading="lazy" decoding="async"
              src={STICKER_IMG.bdayRobocat}
              alt="Sticker Mèo Máy Bánh Kem"
              className="pointer-events-none absolute -bottom-3 -right-3 h-14 w-14 object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.26)]"
            />
          </div>
          <div className="relative z-10 rounded-full border border-[#38BDF8] bg-white px-3 py-0.5 shadow-sm">
            <p className={`font-extrabold text-[#0284C7] ${compact ? 'text-[10px]' : 'text-xs'}`}>
              Happy Bday {groomName}!
            </p>
          </div>
        </div>
      )}

      {/* 48. Thiệp Gen Z Hóa Đơn Chốt Đơn (Hết Ế Rồi Mấy Ní!) */}
      {layout === 'genz-het-e-bill' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#FFF7D6] via-[#FFFDF7] to-[#FFE4E6] px-2.5 pt-2.5 ${bottomSafe || 'pb-2.5'} text-center text-[#1F1F1F]`}
        >
          <div className="relative z-10 flex h-full w-full flex-col justify-between rounded-xl border-2 border-dashed border-[#1F1F1F] bg-white px-2.5 py-2 shadow-[4px_4px_0_#1F1F1F]">
            <div className="border-b border-dashed border-[#1F1F1F]/40 pb-1 font-mono">
              <p className="text-[7px] font-black uppercase tracking-widest text-[#E11D48]">
                🧾 HÓA ĐƠN CHỐT ĐƠN #2027
              </p>
              <p className="mt-0.5 text-[7px] font-bold text-[#1F1F1F]">
                “HẾT Ế RỒI MẤY NÍ ƠI! 💍”
              </p>
            </div>

            <div className="relative my-1.5 flex-1">
              <div className="h-full w-full overflow-hidden rounded-lg border-2 border-[#1F1F1F]">
                <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
              </div>
              <span className="absolute -left-1.5 -top-1.5 -rotate-6 rounded-full border border-[#1F1F1F] bg-[#FEF08A] px-2 py-0.5 text-[6px] font-black text-[#1F1F1F] shadow-xs">
                KHÔNG ĐỔI TRẢ ✅
              </span>
              <img loading="lazy" decoding="async"
                src={STICKER_IMG.electricMascot}
                alt="Sticker Gen Z"
                className="pointer-events-none absolute -bottom-2 -right-2 h-12 w-12 object-contain drop-shadow-[0_4px_8px_rgba(0,0,0,0.24)]"
              />
            </div>

            <div className="border-t border-dashed border-[#1F1F1F]/40 pt-1">
              <p className={`font-extrabold text-[#1F1F1F] ${compact ? 'text-[10px]' : 'text-xs'}`}>
                {groomName} ♥ {brideName}
              </p>
              <p className="font-mono text-[6px] font-bold text-[#6B645C]">
                GIÁ VÉ: CHỈ CẦN MANG BỤNG ĐÓI 🍽️
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 49. Thiệp Gen Z Tin Nóng Hết Ế (Breaking News) */}
      {layout === 'genz-breaking-news' && (
        <div
          className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#0F172A] via-[#1E1B4B] to-[#312E81] px-2.5 pt-2.5 ${bottomSafe || 'pb-2.5'} text-white`}
        >
          <div className="relative z-10 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 rounded bg-[#DC2626] px-2 py-0.5 text-[7px] font-black uppercase tracking-wider text-white shadow">
              ● LIVE • TIN NÓNG
            </span>
            <span className="rounded bg-[#FACC15] px-1.5 py-0.5 text-[6px] font-black text-[#111]">
              10/10 KHÔNG NHƯNG
            </span>
          </div>

          <div className="relative z-10 my-1.5 flex-1">
            <div className="h-full w-full overflow-hidden rounded-xl border-2 border-[#FACC15] shadow-lg">
              <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
            </div>
            <img loading="lazy" decoding="async"
              src={STICKER_IMG.robocat}
              alt="Phóng viên Mèo Máy"
              className="pointer-events-none absolute -bottom-2 -right-2 h-12 w-12 object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.4)]"
            />
          </div>

          <div className="relative z-10 overflow-hidden rounded-lg border border-white/25 bg-[#DC2626] text-left shadow-md">
            <div className="bg-[#FACC15] px-2 py-0.5 text-[6px] font-black uppercase tracking-wider text-[#111]">
              ⚡ CHẤN ĐỘNG: CHÍNH THỨC HẾT Ế!
            </div>
            <div className="px-2 py-1">
              <p className={`truncate font-black text-white ${compact ? 'text-[10px]' : 'text-xs'}`}>
                {groomName} &amp; {brideName}
              </p>
              <p className="truncate text-[6px] font-semibold text-white/90">
                Tới công chuyện luôn mấy bạn ơi! 🎉
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 50. Thiệp Gen Z Hội Bạn Thân & Sít Rịt Đám Cưới (VIP) */}
      {layout === 'genz-meme-groupchat' && (
        <div
          className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#EDE9FE] via-[#FDF2F8] to-[#FEF9C3] px-2.5 pt-2.5 ${bottomSafe || 'pb-2.5'} text-[#1F1F1F]`}
        >
          <div className="relative z-10 rounded-xl border-2 border-[#1F1F1F] bg-white px-2 py-1 text-left shadow-[2px_2px_0_#1F1F1F]">
            <p className="truncate text-[6px] font-black uppercase text-[#7C3AED]">
              💬 Hội Ăn Cưới Không Trượt Phát Nào (99+)
            </p>
            <p className="mt-0.5 text-[7px] font-bold text-[#1F1F1F]">
              “Ê mấy ní, sít rịt tháng này tui cưới nha 🤫”
            </p>
          </div>

          <div className="relative z-10 my-1.5 flex-1">
            <div className="h-full w-full overflow-hidden rounded-2xl border-2 border-[#1F1F1F] bg-white p-0.5 shadow-[4px_4px_0_#EC4899]">
              <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full rounded-xl object-cover" />
            </div>
            <span className="absolute -bottom-1.5 left-1.5 -rotate-2 rounded-full border border-[#1F1F1F] bg-[#F472B6] px-2 py-0.5 text-[6px] font-black text-white shadow-xs">
              Không đi là giận á! 😤💖
            </span>
            <img loading="lazy" decoding="async"
              src={STICKER_IMG.weddingChibi}
              alt="Sticker Chibi"
              className="pointer-events-none absolute -bottom-2 -right-2 h-13 w-13 object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.28)]"
            />
          </div>

          <div className="relative z-10 rounded-full border-2 border-[#1F1F1F] bg-[#FEF08A] px-2.5 py-0.5 text-center shadow-[2px_2px_0_#1F1F1F]">
            <p className={`font-black text-[#1F1F1F] ${compact ? 'text-[10px]' : 'text-xs'}`}>
              {groomName} ♡ {brideName}
            </p>
          </div>
        </div>
      )}

      {/* 51. Thiệp Gen Z World Tour & Slay Tới Nóc (VIP) */}
      {layout === 'genz-concert-slay' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-br from-[#0F0524] via-[#2E0854] to-[#701A75] px-2.5 pt-2.5 ${bottomSafe || 'pb-2.5'} text-center text-white`}
        >
          <div className="pointer-events-none absolute -left-6 top-8 h-24 w-24 rounded-full bg-[#22D3EE]/30 blur-xl" />
          <div className="pointer-events-none absolute -right-6 bottom-12 h-24 w-24 rounded-full bg-[#FF3D9A]/35 blur-xl" />

          <div className="relative z-10 w-full">
            <span className="inline-block rounded-full border border-[#22D3EE]/70 bg-[#22D3EE]/15 px-2.5 py-0.5 font-mono text-[6px] font-black uppercase tracking-[0.2em] text-[#A3E635]">
              ★ THE HẾT Ế WORLD TOUR ★
            </span>
          </div>

          <div className="relative z-10 my-1.5 w-[88%] flex-1">
            <div className="h-full w-full overflow-hidden rounded-2xl border-2 border-[#FF3D9A] p-0.5 shadow-[0_0_22px_rgba(255,61,154,0.55)]">
              <img loading="lazy" decoding="async"
                src={photo}
                alt={template.name}
                className="h-full w-full rounded-xl object-cover"
              />
            </div>
            <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#FF3D9A] to-[#22D3EE] px-2.5 py-0.5 text-[6px] font-black uppercase tracking-wider text-white shadow">
              SLAY TỪ LỄ ĐƯỜNG TỚI BÀN TIỆC 🪩
            </span>
            <img loading="lazy" decoding="async"
              src={STICKER_IMG.magicMoon}
              alt="Sticker Neon Moon"
              className="pointer-events-none absolute -right-2.5 -top-2.5 h-11 w-11 object-contain drop-shadow-[0_4px_10px_rgba(34,211,238,0.45)]"
            />
          </div>

          <div className="relative z-10 mt-1 w-full rounded-xl border border-[#22D3EE]/50 bg-black/70 px-2 py-1">
            <p className={`font-black tracking-wide text-[#FDE047] ${compact ? 'text-[10px]' : 'text-xs'}`}>
              {groomName} × {brideName}
            </p>
            <p className="font-mono text-[6px] font-bold text-[#22D3EE]">
              VIP PASS • KHÔNG SAY KHÔNG VỀ 🥂
            </p>
          </div>
        </div>
      )}

      {/* ==================== 10 MẪU TRUYỀN THỐNG VIỆT NAM ĐỘC BẢN ==================== */}

      {/* VN-1 (FREE): Trầu Cau Xanh Lá - Quê Hương Bắc Bộ */}
      {layout === 'vn-trau-cau-xanh' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-[#FAF6ED] px-3 pt-3 ${bottomSafe || 'pb-3'} text-center text-[#1B4332]`}
        >
          <div className="pointer-events-none absolute inset-2 rounded-xl border border-[#2D6A4F]/45" />
          <div className="pointer-events-none absolute inset-3 rounded-lg border border-dashed border-[#991B1B]/35" />
          {/* Betel leaf & Areca nut botanical SVG crest */}
          <div className="relative z-10 flex flex-col items-center">
            <svg viewBox="0 0 120 34" className="h-7 w-24" fill="none">
              <path d="M58 26C44 26 28 19 18 9C33 8 49 12 58 26Z" fill="#2D6A4F" opacity="0.88" />
              <path d="M62 26C76 26 92 19 102 9C87 8 71 12 62 26Z" fill="#40916C" opacity="0.88" />
              <circle cx="60" cy="18" r="7" fill="#991B1B" />
              <circle cx="60" cy="18" r="4" fill="#F5DFA9" opacity="0.35" />
            </svg>
            <p className="text-[6.5px] font-bold uppercase tracking-[0.26em] text-[#991B1B]">
              TRẦU CAU NÊN DUYÊN
            </p>
          </div>

          <div className="relative z-10 my-1.5 w-[76%] flex-1 overflow-hidden rounded-t-[60px] rounded-b-xl border-2 border-[#2D6A4F] bg-white p-1 shadow-md">
            <img
              loading="lazy"
              decoding="async"
              src={photo}
              alt={template.name}
              className="h-full w-full rounded-t-[54px] rounded-b-lg object-cover"
            />
          </div>

          <div className="relative z-10 w-full px-1">
            <p className={`font-serif font-bold text-[#1B4332] ${compact ? 'text-[11px]' : 'text-xs'}`}>
              {groomName} <span className="text-[#991B1B]">&amp;</span> {brideName}
            </p>
            <p className="text-[6px] font-semibold uppercase tracking-[0.2em] text-[#52796F]">
              LỄ THÀNH HÔN • QUÊ HƯƠNG BẮC BỘ
            </p>
          </div>
        </div>
      )}

      {/* VN-2 (FREE): Sen Hồng Đồng Tháp - Cửa Trăng Thuần Việt */}
      {layout === 'vn-sen-hong-thuan-viet' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#FFF5F8] via-[#FFEBF1] to-[#FFF9FB] px-3 pt-3 ${bottomSafe || 'pb-3'} text-center text-[#831843]`}
        >
          {/* Vertical Vietnamese Couple Blessings */}
          <div className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[6.5px] font-bold tracking-[0.22em] text-[#BE185D]/60 [writing-mode:vertical-rl]">
            BÁCH NIÊN GIAI LÃO
          </div>
          <div className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[6.5px] font-bold tracking-[0.22em] text-[#BE185D]/60 [writing-mode:vertical-rl]">
            TÌNH THẮM SEN HỒNG
          </div>

          <div className="relative z-10 flex flex-col items-center">
            <svg viewBox="0 0 80 30" className="h-6 w-16" fill="none">
              <path d="M40 3C45 12 45 20 40 26C35 20 35 12 40 3Z" fill="#EC4899" />
              <path d="M40 25C30 22 22 15 20 8C28 10 35 16 40 25Z" fill="#F472B6" />
              <path d="M40 25C50 22 58 15 60 8C52 10 45 16 40 25Z" fill="#F472B6" />
              <path d="M40 26C25 26 14 22 8 16C18 16 29 19 40 26Z" fill="#F9A8D4" />
              <path d="M40 26C55 26 66 22 72 16C62 16 51 19 40 26Z" fill="#F9A8D4" />
            </svg>
            <p className="text-[6.5px] font-bold uppercase tracking-[0.24em] text-[#BE185D]">
              HƯƠNG SEN ĐỒNG THÁP
            </p>
          </div>

          {/* Moon-Gate Circular Frame */}
          <div className="relative z-10 my-1.5 flex aspect-square w-[70%] items-center justify-center rounded-full border-2 border-[#EC4899]/75 bg-white p-1.5 shadow-[0_8px_20px_rgba(236,72,153,0.18)]">
            <img
              loading="lazy"
              decoding="async"
              src={photo}
              alt={template.name}
              className="h-full w-full rounded-full object-cover"
            />
          </div>

          <div className="relative z-10">
            <p className={`font-serif font-bold text-[#831843] ${compact ? 'text-[11px]' : 'text-xs'}`}>
              {groomName} ♡ {brideName}
            </p>
            <p className="text-[6px] font-semibold uppercase tracking-[0.22em] text-[#BE185D]/80">
              LỄ VU QUY THUẦN VIỆT
            </p>
          </div>
        </div>
      )}

      {/* VN-3 (FREE): Áo Dài Đỏ Son - Bố Cục Hai Cột Cổ Điển */}
      {layout === 'vn-ao-dai-do-son' && (
        <div className="relative grid h-full w-full grid-cols-12 overflow-hidden bg-[#FAF4EB]">
          {/* Left Vermilion Ceremonial Column */}
          <div className="col-span-5 flex flex-col items-center justify-between bg-gradient-to-b from-[#991B1B] via-[#7F1D1D] to-[#631111] px-2 py-4 text-center text-[#FDE68A]">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#FDE68A]/70 font-serif text-base font-bold text-[#FDE68A]">
              囍
            </div>
            <p className="font-serif text-[8px] font-bold uppercase tracking-[0.28em] text-[#FDE68A]/90 [writing-mode:vertical-rl]">
              LỄ THÀNH HÔN • TRĂM NĂM
            </p>
            <div className="w-full border-t border-[#FDE68A]/35 pt-1.5">
              <p className={`truncate font-serif font-bold leading-tight text-white ${compact ? 'text-[9.5px]' : 'text-[10.5px]'}`}>
                {groomName}
              </p>
              <p className="text-[7px] text-[#FDE68A]">&amp;</p>
              <p className={`truncate font-serif font-bold leading-tight text-white ${compact ? 'text-[9.5px]' : 'text-[10.5px]'}`}>
                {brideName}
              </p>
            </div>
          </div>

          {/* Right Full-Height Wedding Portrait */}
          <div className="relative col-span-7 h-full overflow-hidden">
            <img
              loading="lazy"
              decoding="async"
              src={photo}
              alt={template.name}
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-[#D4AF37]/80 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/65 to-transparent" />
          </div>
        </div>
      )}

      {/* VN-4 (FREE): Trúc Xanh Phố Cổ - Giấy Dó Song Gỗ */}
      {layout === 'vn-tre-ngoc-lang-que' && (
        <div
          className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#F5EFE2] p-3 ${bottomSafe || 'pb-3'} text-[#3E2723]`}
        >
          {/* Traditional Wooden Lattice Window Frame */}
          <div className="relative z-10 flex h-[54%] w-full flex-col overflow-hidden rounded-lg border-[3px] border-[#5C4033] bg-[#3E2723] p-1 shadow-md">
            <div className="relative h-full w-full overflow-hidden rounded-sm">
              <img
                loading="lazy"
                decoding="async"
                src={photo}
                alt={template.name}
                className="h-full w-full object-cover"
              />
              {/* Subtle bamboo leaf corner SVG */}
              <svg viewBox="0 0 60 60" className="pointer-events-none absolute -right-1 -top-1 h-12 w-12" fill="none">
                <path d="M55 5C42 12 34 22 30 34C38 26 48 18 55 5Z" fill="#2D6A4F" opacity="0.88" />
                <path d="M52 22C38 24 28 30 22 40C33 36 44 31 52 22Z" fill="#40916C" opacity="0.85" />
              </svg>
            </div>
          </div>

          <div className="relative z-10 mt-2 flex flex-1 flex-col items-center justify-center rounded-lg border border-[#5C4033]/35 bg-[#FAF6EC] px-2 py-1.5 text-center">
            <span className="text-[6px] font-bold uppercase tracking-[0.26em] text-[#2D6A4F]">
              ✦ GIẤY DÓ • TRÚC XANH ✦
            </span>
            <p className={`mt-0.5 font-serif font-bold text-[#3E2723] ${compact ? 'text-[11px]' : 'text-xs'}`}>
              {groomName} &amp; {brideName}
            </p>
            <div className="my-1 h-px w-12 bg-[#5C4033]/30" />
            <p className="text-[6px] italic text-[#6D4C41]">
              Trăm năm gắn kết • Bình yên mái nhà
            </p>
          </div>
        </div>
      )}

      {/* VN-5 (FREE): Vu Quy Hoa Mai Vàng - Rộn Ràng Nam Bộ */}
      {layout === 'vn-hoa-mai-nam-bo' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#B91C1C] via-[#DC2626] to-[#991B1B] px-3 pt-2.5 ${bottomSafe || 'pb-3'} text-center text-[#FEF3C7]`}
        >
          {/* Yellow Apricot Blossom Branch SVG */}
          <svg viewBox="0 0 180 42" className="relative z-10 h-9 w-full shrink-0" fill="none">
            <path d="M8 10C48 14 102 6 172 22" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="34" cy="12" r="7" fill="#FACC15" />
            <circle cx="34" cy="12" r="2.2" fill="#B45309" />
            <circle cx="72" cy="11" r="5.5" fill="#FDE047" />
            <circle cx="72" cy="11" r="1.8" fill="#B45309" />
            <circle cx="116" cy="14" r="7.5" fill="#FACC15" />
            <circle cx="116" cy="14" r="2.4" fill="#B45309" />
            <circle cx="152" cy="20" r="5" fill="#FDE047" />
            <circle cx="152" cy="20" r="1.6" fill="#B45309" />
          </svg>

          {/* Traditional Chamfered Diamond/Khánh Frame */}
          <div
            className="relative z-10 my-1 w-[78%] flex-1 overflow-hidden border-2 border-[#FACC15] bg-[#FEF3C7] p-1 shadow-lg"
            style={{ borderRadius: '24px 6px 24px 6px' }}
          >
            <img
              loading="lazy"
              decoding="async"
              src={photo}
              alt={template.name}
              className="h-full w-full object-cover"
              style={{ borderRadius: '20px 4px 20px 4px' }}
            />
            <span className="absolute right-1.5 top-1.5 rounded-full bg-[#B91C1C] px-2 py-0.5 text-[6px] font-bold text-[#FDE047]">
              VU QUY
            </span>
          </div>

          <div className="relative z-10 w-full">
            <p className={`font-serif font-bold text-[#FEF08A] ${compact ? 'text-[11px]' : 'text-xs'}`}>
              {groomName} &amp; {brideName}
            </p>
            <p className="text-[6px] font-semibold uppercase tracking-[0.22em] text-[#FDE68A]/85">
              MAI VÀNG RỘN RÀNG • NAM BỘ
            </p>
          </div>
        </div>
      )}

      {/* VN-6 (VIP): Trống Đồng Đông Sơn - Imperial Ivory Silk & 24K Antique Bronze */}
      {layout === 'vn-dong-son-lac-viet' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#FFFDF8] via-[#FAF2E1] to-[#F1E1C2] px-3 pt-3.5 ${bottomSafe || 'pb-3'} text-center text-[#5A151B]`}
        >
          {/* Dong Son 12-Ray Sun & Lac Bird Concentric Gold Foil SVG Background */}
          <svg
            viewBox="0 0 200 200"
            className="pointer-events-none absolute left-1/2 top-[46%] h-48 w-48 -translate-x-1/2 -translate-y-1/2 opacity-45"
            fill="none"
          >
            <circle cx="100" cy="100" r="92" stroke="#C59B43" strokeWidth="1.2" strokeDasharray="4 4" />
            <circle cx="100" cy="100" r="78" stroke="#B68934" strokeWidth="1.4" />
            <circle cx="100" cy="100" r="64" stroke="#C59B43" strokeWidth="0.9" strokeDasharray="2 3" />
            {Array.from({ length: 12 }, (_, i) => {
              const ang = (i * 30 * Math.PI) / 180;
              const x1 = 100 + Math.cos(ang) * 52;
              const y1 = 100 + Math.sin(ang) * 52;
              const x2 = 100 + Math.cos(ang) * 76;
              const y2 = 100 + Math.sin(ang) * 76;
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#C59B43" strokeWidth="1.3" />;
            })}
          </svg>

          <div className="relative z-10 w-full">
            <p className="text-[6.5px] font-bold uppercase tracking-[0.28em] text-[#9E7022]">
              ✦ TRỐNG ĐỒNG ĐÔNG SƠN ✦
            </p>
          </div>

          <div className="relative z-10 my-1.5 flex aspect-square w-[68%] items-center justify-center rounded-full border-2 border-[#C89E4C] bg-white p-1 shadow-[0_10px_28px_rgba(168,123,40,0.28)]">
            <img
              loading="lazy"
              decoding="async"
              src={photo}
              alt={template.name}
              className="h-full w-full rounded-full object-cover"
            />
          </div>

          <div className="relative z-10 w-full">
            <p className={`font-serif font-bold text-[#661419] ${compact ? 'text-[11px]' : 'text-xs'}`}>
              {groomName} &amp; {brideName}
            </p>
            <p className="text-[6px] font-semibold uppercase tracking-[0.22em] text-[#9E7022]">
              ĐẠI LỄ THÀNH HÔN • LẠC VIỆT
            </p>
          </div>
        </div>
      )}

      {/* VN-7 (VIP): Hoàng Thành Cố Đô Huế - Royal Midnight Sapphire & Champagne Gold */}
      {layout === 'vn-cung-dinh-hue' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#0E1E38] via-[#13294B] to-[#0A1528] px-3 pt-2.5 ${bottomSafe || 'pb-3'} text-center text-[#F2D99B]`}
        >
          <div className="pointer-events-none absolute left-1/2 top-1/3 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: 'radial-gradient(circle, rgba(230,201,131,0.22) 0%, transparent 70%)' }} />
          {/* Ngo Mon Imperial Roof Crest SVG */}
          <div className="relative z-10 flex w-full flex-col items-center">
            <svg viewBox="0 0 160 32" className="h-7 w-36" fill="none">
              <path d="M12 26Q40 22 80 6Q120 22 148 26H12Z" fill="#7F1D24" stroke="#E6C983" strokeWidth="1.4" />
              <path d="M30 26Q55 23 80 12Q105 23 130 26" stroke="#F5E1AF" strokeWidth="1" />
              <circle cx="80" cy="6" r="2.8" fill="#F5E1AF" />
            </svg>
            <p className="text-[6px] font-bold uppercase tracking-[0.26em] text-[#F2D99B]">
              HOÀNG THÀNH CỐ ĐÔ HUẾ
            </p>
          </div>

          {/* Arched Imperial Gate Frame with Dual Pillars */}
          <div className="relative z-10 my-1 flex w-full flex-1 items-center justify-center gap-1.5 px-1">
            <span className="text-[6px] font-semibold tracking-[0.2em] text-[#DFC27E]/85 [writing-mode:vertical-rl]">
              PHÁP LAM CỐ ĐÔ
            </span>
            <div className="h-full w-[72%] overflow-hidden rounded-t-[60px] border-2 border-[#E6C983] bg-[#0B172B] p-1 shadow-xl">
              <img
                loading="lazy"
                decoding="async"
                src={photo}
                alt={template.name}
                className="h-full w-full rounded-t-[54px] object-cover"
              />
            </div>
            <span className="text-[6px] font-semibold tracking-[0.2em] text-[#DFC27E]/85 [writing-mode:vertical-rl]">
              DUYÊN ĐỊNH TRĂM NĂM
            </span>
          </div>

          <div className="relative z-10 w-full">
            <p className={`font-serif font-bold text-[#FAF5EB] ${compact ? 'text-[11px]' : 'text-xs'}`}>
              {groomName} <span className="text-[#E6C983]">囍</span> {brideName}
            </p>
            <p className="text-[6px] uppercase tracking-[0.22em] text-[#C8D6E8]">
              CUNG ĐÌNH HOÀNG GIA
            </p>
          </div>
        </div>
      )}

      {/* VN-8 (VIP): Long Phụng Sum Vầy - Obsidian Lacquer & Brushed 24K Champagne */}
      {layout === 'vn-long-phung-son-mai' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#171311] via-[#211A16] to-[#110D0B] px-3 pt-3 ${bottomSafe || 'pb-3'} text-center text-[#E8C980]`}
        >
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(232,201,128,0.22) 0%, transparent 70%)' }}
          />
          <div className="relative z-10 flex w-full items-center justify-between px-1">
            <span className="text-[6px] font-bold uppercase tracking-[0.24em] text-[#E8C980]">
              SƠN MÀI DÁT VÀNG
            </span>
            <span className="flex h-5 w-5 items-center justify-center rounded-sm border border-[#E8C980]/60 bg-[#7A1820] font-serif text-[10px] font-bold text-[#F8E7BE] shadow">
              囍
            </span>
          </div>

          {/* Octagonal Lacquer Champagne-Leaf Frame */}
          <div
            className="relative z-10 my-1.5 w-[78%] flex-1 bg-gradient-to-br from-[#F3DC9E] via-[#C8A152] to-[#8C6726] p-[2px] shadow-[0_0_24px_rgba(232,201,128,0.25)]"
            style={{ clipPath: 'polygon(14% 0%, 86% 0%, 100% 14%, 100% 86%, 86% 100%, 14% 100%, 0% 86%, 0% 14%)' }}
          >
            <div
              className="h-full w-full overflow-hidden bg-[#14100E]"
              style={{ clipPath: 'polygon(14% 0%, 86% 0%, 100% 14%, 100% 86%, 86% 100%, 14% 100%, 0% 86%, 0% 14%)' }}
            >
              <img
                loading="lazy"
                decoding="async"
                src={photo}
                alt={template.name}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="relative z-10 w-full">
            <p className={`font-serif font-bold text-[#F6E4B8] ${compact ? 'text-[11px]' : 'text-xs'}`}>
              {groomName} &amp; {brideName}
            </p>
            <p className="text-[6px] uppercase tracking-[0.24em] text-[#C2B097]">
              LONG PHỤNG SUM VẦY • 24K
            </p>
          </div>
        </div>
      )}

      {/* VN-9 (VIP): Đêm Hội An Đèn Lồng - Warm Silk Ivory & Glowing Rosewood Lanterns */}
      {layout === 'vn-den-long-hoi-an' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#FFFDF9] via-[#FBF1E3] to-[#F3E1CA] px-3 pt-1.5 ${bottomSafe || 'pb-3'} text-center text-[#4F1F16]`}
        >
          {/* Hanging Pastel-Gold & Silk Hoi An Lanterns SVG */}
          <svg viewBox="0 0 180 46" className="relative z-10 h-10 w-full shrink-0" fill="none">
            <path d="M0 6Q90 22 180 6" stroke="#C59142" strokeWidth="1.2" opacity="0.75" />
            <g>
              <line x1="28" y1="11" x2="28" y2="17" stroke="#C59142" strokeWidth="1" />
              <ellipse cx="28" cy="25" rx="9" ry="8" fill="#B5383B" stroke="#EED29A" strokeWidth="1" />
              <line x1="28" y1="33" x2="28" y2="39" stroke="#C59142" strokeWidth="1.2" />
            </g>
            <g>
              <line x1="68" y1="15" x2="68" y2="21" stroke="#C59142" strokeWidth="1" />
              <ellipse cx="68" cy="29" rx="10" ry="8.5" fill="#D99B38" stroke="#FAF0D1" strokeWidth="1" />
              <line x1="68" y1="37.5" x2="68" y2="44" stroke="#C59142" strokeWidth="1.2" />
            </g>
            <g>
              <line x1="112" y1="15" x2="112" y2="21" stroke="#C59142" strokeWidth="1" />
              <ellipse cx="112" cy="29" rx="10" ry="8.5" fill="#C96F7C" stroke="#FAF0D1" strokeWidth="1" />
              <line x1="112" y1="37.5" x2="112" y2="44" stroke="#C59142" strokeWidth="1.2" />
            </g>
            <g>
              <line x1="152" y1="11" x2="152" y2="17" stroke="#C59142" strokeWidth="1" />
              <ellipse cx="152" cy="25" rx="9" ry="8" fill="#3D7A6E" stroke="#EED29A" strokeWidth="1" />
              <line x1="152" y1="33" x2="152" y2="39" stroke="#C59142" strokeWidth="1.2" />
            </g>
          </svg>

          <div className="relative z-10 my-1 w-[80%] flex-1 overflow-hidden rounded-t-[48px] rounded-b-lg border-2 border-[#D49E50] bg-white p-1 shadow-[0_10px_24px_rgba(180,115,40,0.22)]">
            <img
              loading="lazy"
              decoding="async"
              src={photo}
              alt={template.name}
              className="h-full w-full rounded-t-[42px] rounded-b object-cover"
            />
          </div>

          <div className="relative z-10 w-full">
            <p className={`font-serif font-bold text-[#4F1F16] ${compact ? 'text-[11px]' : 'text-xs'}`}>
              {groomName} &amp; {brideName}
            </p>
            <p className="text-[6px] font-semibold uppercase tracking-[0.22em] text-[#A86220]">
              PHỐ HỘI ĐÈN LỒNG • LỤA VÀNG
            </p>
          </div>
        </div>
      )}

      {/* VN-10 (VIP): Chiếu Thư Phượng Hoàng - Luminous Imperial Ivory Brocade */}
      {layout === 'vn-cuon-thu-hoang-gia' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#3A1914] to-[#26100D] px-2.5 pt-2 ${bottomSafe || 'pb-2'} text-center`}
        >
          {/* Top Ebony & Champagne Scroll Roller */}
          <div className="relative z-10 flex h-3 w-full items-center justify-between rounded-full bg-gradient-to-r from-[#D4B062] via-[#2C1511] to-[#D4B062] px-1 shadow">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F6E4B8]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#F6E4B8]" />
          </div>

          {/* Luminous Porcelain Ivory Silk Scroll Body */}
          <div className="relative z-10 flex w-[90%] flex-1 flex-col items-center justify-between border-x-2 border-[#D4B062] bg-gradient-to-b from-[#FFFDF9] via-[#FCF6E8] to-[#F4E7CC] px-2.5 py-2 text-[#6E141B] shadow-inner">
            <div className="flex items-center gap-1 text-[6px] font-extrabold uppercase tracking-[0.24em] text-[#9A6E24]">
              <span>✦ CHIẾU THƯ ĐẠI HỶ ✦</span>
            </div>

            <div className="relative my-1 w-full flex-1 overflow-hidden rounded-lg border-2 border-[#C8A152] bg-white p-0.5 shadow-sm">
              <img
                loading="lazy"
                decoding="async"
                src={photo}
                alt={template.name}
                className="h-full w-full rounded object-cover"
              />
              {/* Red Imperial Stamp Seal */}
              <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-sm border border-[#F5E1AF] bg-[#8C1D24] font-serif text-[10px] font-bold text-[#FBF2DC] shadow">
                Hỷ
              </span>
            </div>

            <div className="w-full pt-0.5">
              <p className={`font-serif font-bold text-[#6E141B] ${compact ? 'text-[10.5px]' : 'text-xs'}`}>
                {groomName} &amp; {brideName}
              </p>
              <p className="text-[5.5px] font-bold uppercase tracking-[0.2em] text-[#9A6E24]">
                SẮC PHONG DUYÊN PHẬN
              </p>
            </div>
          </div>

          {/* Bottom Ebony & Champagne Scroll Roller */}
          <div className="relative z-10 flex h-3 w-full items-center justify-between rounded-full bg-gradient-to-r from-[#D4B062] via-[#2C1511] to-[#D4B062] px-1 shadow">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F6E4B8]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#F6E4B8]" />
          </div>
        </div>
      )}

      {/* VN-11 (ĐẶC BIỆT): Thiệp Gập Song Hỷ Hoa Hồng Đỏ Trắng — Bố cục 2 trang Lễ Vu Quy */}
      {layout === 'vn-vu-quy-hoa-hong' && (
        <div
          className={`relative flex h-full w-full flex-col overflow-hidden bg-[#D62828] p-2 ${bottomSafe || 'pb-2'} text-center`}
        >
          {/* Left folded red flap strip hint with white Song Hy */}
          <div className="relative flex h-full w-full overflow-hidden rounded-sm bg-white shadow-inner">
            <div className="flex w-[16%] shrink-0 flex-col items-center justify-center border-r border-[#B91C1C]/40 bg-[#D62828] text-white">
              <span className="font-serif text-base font-light leading-none tracking-tight text-white/95">
                囍
              </span>
            </div>

            <div className="relative flex flex-1 flex-col items-center justify-between overflow-hidden bg-white px-2 pb-2 pt-8 text-center">
              {/* Watercolor Red & Blush Rose Garland overlapping top edge */}
              <img
                loading="lazy"
                decoding="async"
                src="/images/stickers/vn-rose-garland.webp"
                alt="Hoa hồng đỏ trắng"
                className="pointer-events-none absolute inset-x-0 top-0 z-10 w-full object-cover object-top"
              />

              <div className="relative z-20 mt-2 flex flex-col items-center">
                <span className="inline-block bg-[#5A3E36] px-2.5 py-0.5 text-[6px] font-bold uppercase tracking-[0.2em] text-white shadow-xs">
                  LỄ VU QUY
                </span>
                <p
                  style={{ fontFamily: '"Dancing Script", cursive' }}
                  className={`mt-1 font-bold leading-tight text-[#C81E2B] ${compact ? 'text-[11px]' : 'text-[13px]'}`}
                >
                  {brideName} ♡ {groomName}
                </p>
                <p className="mt-0.5 text-[5.5px] font-medium text-[#4B5563]">
                  Chủ Nhật * 28 - 03 - 2027
                </p>
              </div>

              <div className="relative z-10 mt-1.5 w-[88%] flex-1 overflow-hidden rounded-md bg-[#FAF8F5]">
                <img
                  loading="lazy"
                  decoding="async"
                  src={photo}
                  alt={template.name}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VN-12 (ĐẶC BIỆT): Thiệp Gập Ba Hoa Xanh Navy Tinh Khôi */}
      {layout === 'vn-hoa-xanh-navy' && (
        <div
          className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#F8FAFC] p-2.5 ${bottomSafe || 'pb-2.5'} text-center text-[#1E3A5F]`}
        >
          {/* Top-right watercolor navy floral spray */}
          <img
            loading="lazy"
            decoding="async"
            src="/images/stickers/vn-navy-floral.webp"
            alt="Hoa xanh Navy"
            className="pointer-events-none absolute -right-3 -top-2 z-10 h-28 w-28 object-contain opacity-95"
          />
          {/* Bottom-left watercolor navy floral spray */}
          <img
            loading="lazy"
            decoding="async"
            src="/images/stickers/vn-navy-floral.webp"
            alt="Hoa xanh Navy"
            className="pointer-events-none absolute -bottom-3 -left-4 z-10 h-24 w-24 rotate-180 object-contain opacity-90"
          />

          {/* Tier 1: Calligraphy Signature */}
          <div className="relative z-20 flex flex-col items-start border-b border-[#CBD5E1]/70 pb-2 pt-2 text-left">
            <span className="text-[5.5px] font-semibold uppercase tracking-[0.28em] text-[#64748B]">
              WEDDING INVITATION
            </span>
            <p
              style={{ fontFamily: '"Great Vibes", "Dancing Script", cursive' }}
              className={`mt-1 leading-none text-[#1E3A5F] ${compact ? 'text-lg' : 'text-2xl'}`}
            >
              {groomName} <span className="text-xs text-[#64748B]">♡</span> {brideName}
            </p>
          </div>

          {/* Tier 2: Formal Navy Center Typography */}
          <div className="relative z-20 my-1 flex flex-1 flex-col items-center justify-center border-b border-[#CBD5E1]/70 py-1.5">
            <p className="text-[5.5px] font-bold uppercase tracking-[0.22em] text-[#334155]">
              TRÂN TRỌNG KÍNH MỜI
            </p>
            <div className="my-1.5 border-y border-[#1E3A5F]/65 px-3 py-0.5 font-serif text-xs font-bold tracking-[0.14em] text-[#0F172A]">
              19.12.2027
            </div>
            <p className="text-[5.5px] uppercase tracking-[0.16em] text-[#475569]">
              WEDDING TIMELINE • 4 MỐC LỄ
            </p>
          </div>

          {/* Tier 3: Envelope Flap Accent with Tiny Red Double Hearts */}
          <div className="relative z-20 flex flex-col items-center pt-1.5">
            <div className="flex items-center gap-0.5 text-[10px] leading-none text-[#DC2626]">
              <span>♥</span>
              <span className="-ml-1 text-[8px] opacity-85">♥</span>
            </div>
            <p className="mt-1 text-[5.5px] italic text-[#475569]">
              Rất hân hạnh được đón tiếp !
            </p>
          </div>
        </div>
      )}

      {/* VN-13: Hồng Nhung Gập Ba - Hạnh Phúc Viên Mãn */}
      {layout === 'vn-do-hong-gap-ba' && (
        <div
          className={`relative flex h-full w-full flex-col overflow-hidden bg-[#9E1B24] p-1.5 ${bottomSafe || 'pb-1.5'} text-center`}
        >
          {/* Top Burgundy Flap */}
          <div className="relative flex h-[28%] w-full items-center justify-between overflow-hidden rounded-t-md bg-gradient-to-br from-[#7D121B] via-[#9E1B24] to-[#690D14] px-2.5 text-left text-white">
            <p
              style={{ fontFamily: '"Great Vibes", "Dancing Script", cursive' }}
              className={`relative z-10 leading-none text-white/95 ${compact ? 'text-base' : 'text-xl'}`}
            >
              Cảm Ơn
            </p>
            <img
              loading="lazy"
              decoding="async"
              src="/images/stickers/vn-rose-garland.webp"
              alt="Hoa hồng đỏ"
              className="pointer-events-none absolute -right-2 -top-1 h-14 w-24 object-cover opacity-90"
            />
          </div>

          {/* Middle White Panel: Monogram + Heart 囍 + Bữa Cơm Thân Mật */}
          <div className="relative flex h-[34%] w-full items-center justify-between border-b border-dashed border-[#E6C3C5] bg-white px-2 py-1.5 text-[#9E1B24]">
            <div className="flex w-[40%] flex-col items-center justify-center border-r border-[#F3D8DA] pr-1">
              <span className="font-serif text-[10px] font-bold tracking-wider text-[#9E1B24]">
                {groomName.charAt(0)}♥{brideName.charAt(0)}
              </span>
              <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#B91C28] text-[9px] font-bold text-white">
                囍
              </span>
              <span className="mt-0.5 text-[5px] italic text-[#9E1B24]/80">Hạnh Phúc</span>
            </div>
            <div className="flex w-[58%] flex-col items-center justify-center pl-1">
              <p className="text-[5px] font-bold uppercase tracking-[0.14em] text-[#9E1B24]">
                TRÂN TRỌNG KÍNH MỜI
              </p>
              <p className="mt-0.5 text-[5.5px] leading-tight text-[#6E262C]">
                Bữa cơm thân mật
              </p>
              <p className="mt-0.5 text-[5.5px] font-bold text-[#9E1B24]">21 · 03 · 2027</p>
            </div>
          </div>

          {/* Bottom White Panel: Lễ Thành Hôn */}
          <div className="relative flex flex-1 flex-col items-center justify-center rounded-b-md bg-white px-2 py-1.5 text-[#9E1B24]">
            <div className="pointer-events-none absolute inset-1 rounded-sm border border-[#E6C3C5]" />
            <p className="text-[5px] font-bold uppercase tracking-[0.18em] text-[#9E1B24]/85">
              LỄ THÀNH HÔN
            </p>
            <p className={`mt-0.5 font-serif font-bold leading-tight text-[#7D131B] ${compact ? 'text-[10px]' : 'text-xs'}`}>
              {groomName} &amp; {brideName}
            </p>
            <div className="mt-1 flex w-full justify-around border-t border-[#F3D8DA] pt-1 text-[5px] font-semibold uppercase tracking-wider text-[#8C5B60]">
              <span>Nhà Trai</span>
              <span>•</span>
              <span>Nhà Gái</span>
            </div>
          </div>
        </div>
      )}

      {/* VN-17: Duyên Trăm Năm — Kem Sữa Vàng Nhạt Tối Giản */}
      {layout === 'vn-duyen-tram-nam' && (
        <div
          className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#FFFDF8] via-[#FCF7EC] to-[#F6EBD6] px-3.5 pt-3.5 ${bottomSafe || 'pb-3.5'} text-[#7D4F1D]`}
        >
          {/* Delicate inner pale-gold frame */}
          <div className="pointer-events-none absolute inset-1.5 rounded-lg border border-[#E2CCA2]/65" />

          {/* Top-right fine-line botanical floral SVG */}
          <svg
            viewBox="0 0 120 120"
            className="pointer-events-none absolute -right-2 -top-2 h-20 w-20 text-[#C6A77B] opacity-85"
            fill="none"
            aria-hidden="true"
          >
            <g stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
              <path d="M8 8 C38 18, 72 44, 108 86" />
              <circle cx="78" cy="36" r="14" />
              <circle cx="78" cy="36" r="7" />
              <ellipse cx="42" cy="18" rx="3" ry="7" />
              <ellipse cx="42" cy="18" rx="7" ry="3" />
              <path d="M82 54 C96 52, 106 58, 112 68 C100 70, 90 66, 82 54 Z" />
            </g>
          </svg>

          {/* Bottom-left mirrored fine-line botanical floral SVG */}
          <svg
            viewBox="0 0 120 120"
            className="pointer-events-none absolute -bottom-2 -left-2 h-20 w-20 rotate-180 text-[#C6A77B] opacity-85"
            fill="none"
            aria-hidden="true"
          >
            <g stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
              <path d="M8 8 C38 18, 72 44, 108 86" />
              <circle cx="78" cy="36" r="14" />
              <circle cx="78" cy="36" r="7" />
              <ellipse cx="42" cy="18" rx="3" ry="7" />
              <ellipse cx="42" cy="18" rx="7" ry="3" />
              <path d="M82 54 C96 52, 106 58, 112 68 C100 70, 90 66, 82 54 Z" />
            </g>
          </svg>

          {/* Top-left traditional geometric round medallion + prominent couple names */}
          <div className="relative z-10 text-left">
            <svg
              viewBox="0 0 100 100"
              className={`${compact ? 'h-9 w-9' : 'h-11 w-11'} text-[#8B5823]`}
              fill="none"
              aria-hidden="true"
            >
              <circle cx="50" cy="50" r="44" stroke="currentColor" strokeWidth="3.5" />
              <path
                d="M30 20 V32 H44 V18 M70 20 V32 H56 V18 M18 42 H82 M18 52 H36 V62 H20 M82 52 H64 V62 H80 M39 42 V66 M61 42 V66 M30 66 H70 M40 52 H60 M28 76 H72 M38 76 V84 M62 76 V84"
                stroke="currentColor"
                strokeWidth="3.6"
                strokeLinecap="round"
              />
            </svg>

            <p className="mt-2 text-[5.5px] font-semibold uppercase leading-relaxed tracking-[0.18em] text-[#8C6D46]">
              TRÂN TRỌNG KÍNH MỜI BẠN
              <br />
              THAM DỰ LỄ CƯỚI CỦA
            </p>

            <div
              style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
              className={`mt-1.5 font-semibold uppercase leading-[1.06] tracking-[0.05em] text-[#83521E] ${
                compact ? 'text-base' : 'text-[19px]'
              }`}
            >
              <p className="truncate">{groomName}</p>
              <p className="truncate">&amp; {brideName}</p>
            </div>
          </div>

          {/* Bottom-right date, lunar & closing grace line */}
          <div className="relative z-10 ml-auto mt-auto text-right">
            <p className="text-[9.5px] font-bold tracking-[0.14em] text-[#7D4F1D]">
              10h30 | 25.11.2030
            </p>
            <p className="mt-0.5 text-[5px] uppercase tracking-[0.12em] text-[#8D714D]">
              (NHẰM NGÀY 01 THÁNG 11 ÂM LỊCH)
            </p>
            <div className="my-1.5 flex items-center justify-end gap-1 text-[#C4A060]">
              <span className="h-px w-10 bg-[#C4A060]/60" />
              <span className="text-[6px]">❖</span>
              <span className="h-px w-5 bg-[#C4A060]/60" />
            </div>
            <p className="text-[5px] font-medium uppercase leading-relaxed tracking-[0.12em] text-[#7E613E]">
              SỰ HIỆN DIỆN CỦA BẠN LÀ NIỀM VINH HẠNH
            </p>
          </div>
        </div>
      )}

      {/* VN-14: Cánh Lượn Tinh Khôi - Gập Ba Đương Đại (VIP) */}
      {layout === 'vn-canh-luon-tinh-khoi' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#ECE8E1] px-2 pt-3 ${bottomSafe || 'pb-3'} text-center text-[#2B2521]`}
        >
          {/* Minimalist 3-panel scalloped card preview */}
          <div className="relative flex w-full flex-1 flex-col justify-between overflow-hidden rounded-xl border border-[#DFD8CE] bg-white px-2.5 py-2.5 shadow-md">
            {/* Scallop side accent dots */}
            <div
              className="pointer-events-none absolute inset-y-2 left-0 w-1.5 opacity-60"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 0 50%, #ECE8E1 3.5px, transparent 4px)',
                backgroundSize: '6px 12px',
              }}
            />
            <div
              className="pointer-events-none absolute inset-y-2 right-0 w-1.5 opacity-60"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 100% 50%, #ECE8E1 3.5px, transparent 4px)',
                backgroundSize: '6px 12px',
              }}
            />

            {/* Top circular monogram */}
            <div className="flex flex-col items-center">
              <div className="flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-[#82776E] font-serif text-[8px] tracking-widest text-[#3B342F]">
                {groomName.charAt(0)}/{brideName.charAt(0)}
              </div>
              <p
                style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                className={`mt-1 italic leading-tight text-[#241F1C] ${compact ? 'text-xs' : 'text-sm'}`}
              >
                {groomName} &amp; {brideName}
              </p>
            </div>

            {/* Center crisp square photo */}
            <div className="mx-auto my-1.5 aspect-square w-[74%] overflow-hidden border border-[#E5DFD7] bg-[#F5F2ED] p-0.5 shadow-sm">
              <img
                loading="lazy"
                decoding="async"
                src={photo}
                alt={template.name}
                className="h-full w-full object-cover"
              />
            </div>

            {/* Bottom minimal editorial date */}
            <div>
              <p className="text-[5.5px] uppercase tracking-[0.2em] text-[#82776E]">
                TRÂN TRỌNG KÍNH MỜI
              </p>
              <p className="mt-0.5 font-serif text-[10px] font-semibold tracking-[0.14em] text-[#2B2521]">
                11:30 · 28.03.2027
              </p>
            </div>
          </div>
        </div>
      )}

      {/* VN-15: Mẫu Đơn Hồng Phấn - Vườn Xuân Lãng Mạn */}
      {layout === 'vn-hoa-mau-don-vuon-xuan' && (
        <div
          className={`relative flex h-full w-full flex-col overflow-hidden bg-[#FDF3F1] ${bottomSafe || 'pb-2'} text-center text-[#5C2A34]`}
        >
          {/* Full-bleed Top Photo */}
          <div className="relative h-[44%] w-full overflow-hidden">
            <img
              loading="lazy"
              decoding="async"
              src={photo}
              alt={template.name}
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#FDF3F1] to-transparent" />
          </div>

          {/* Overlapping Horizontal Blush Peony Garland */}
          <img
            loading="lazy"
            decoding="async"
            src="/images/stickers/vn-peony-blush.webp"
            alt="Hoa mẫu đơn hồng phấn"
            className="pointer-events-none relative z-20 -mt-6 w-full scale-105 object-contain drop-shadow-sm"
          />

          {/* Framed Blush Card Body */}
          <div className="relative z-10 mx-2 -mt-1 flex flex-1 flex-col items-center justify-center rounded-b-lg border border-t-0 border-[#E8C5C0] bg-[#FDF4F2]/95 px-2 pb-2 pt-1">
            <p className="text-[5.5px] font-semibold uppercase tracking-[0.22em] text-[#8C686E]">
              TRÂN TRỌNG KÍNH MỜI
            </p>
            <p
              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              className={`mt-0.5 italic leading-tight text-[#5C2A34] ${compact ? 'text-xs' : 'text-[15px]'}`}
            >
              {groomName}
            </p>
            <span className="font-serif text-[8px] italic text-[#B85D6E]">và</span>
            <p
              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              className={`italic leading-tight text-[#5C2A34] ${compact ? 'text-xs' : 'text-[15px]'}`}
            >
              {brideName}
            </p>
            <div className="mt-1.5 flex items-center gap-1.5 border-y border-[#E8C5C0] px-2 py-0.5 text-[6px] font-bold uppercase tracking-[0.12em] text-[#7D3A47]">
              <span>CN</span>
              <span className="h-2.5 w-px bg-[#D9AAA2]" />
              <span>15 · 06 · 2027</span>
              <span className="h-2.5 w-px bg-[#D9AAA2]" />
              <span>18:00</span>
            </div>
          </div>
        </div>
      )}

      {/* VN-19: Sương Rêu Bắc Âu — Thiệp Giấy Tối Giản Liền Mạch (Nordic Mist Sage & Deep Pine) */}
      {layout === 'vn-giay-moc-toi-gian' && (
        <div
          className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#F5F8F3] via-[#EEF3EC] to-[#E5EDE3] px-3.5 pt-3.5 ${bottomSafe || 'pb-3.5'} text-left text-[#192B23]`}
        >
          {/* Subtle Pressed Eucalyptus Line Branch on right margin */}
          <svg
            viewBox="0 0 110 160"
            className="pointer-events-none absolute -right-2 top-3 z-[1] h-28 w-20 text-[#688777] opacity-40"
            fill="none"
            aria-hidden="true"
          >
            <path d="M90 8 C74 44, 56 90, 28 150" stroke="currentColor" strokeWidth="1.2" />
            <ellipse cx="72" cy="36" rx="13" ry="6.5" transform="rotate(-32 72 36)" stroke="currentColor" strokeWidth="0.9" fill="currentColor" fillOpacity="0.12" />
            <ellipse cx="86" cy="58" rx="12" ry="6" transform="rotate(24 86 58)" stroke="currentColor" strokeWidth="0.9" fill="currentColor" fillOpacity="0.1" />
            <ellipse cx="58" cy="76" rx="14" ry="6.5" transform="rotate(-26 58 76)" stroke="currentColor" strokeWidth="0.9" fill="currentColor" fillOpacity="0.12" />
            <ellipse cx="72" cy="100" rx="12" ry="5.5" transform="rotate(22 72 100)" stroke="currentColor" strokeWidth="0.9" fill="currentColor" fillOpacity="0.1" />
          </svg>

          {/* Top Nordic Hairline Masthead */}
          <div className="relative z-10 w-full">
            <div className="flex items-center justify-between border-b border-[#B9C8BD] pb-1.5">
              <p className="text-[6px] font-semibold uppercase tracking-[0.24em] text-[#4E6B5C]">
                NORDIC EDITION
              </p>
              <span className="font-serif text-[6.5px] font-medium tracking-[0.16em] text-[#4E6B5C]">
                {template.preset.weddingDateDisplay}
              </span>
            </div>
            <h4
              style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
              className="mt-2 text-[15px] font-medium leading-[1.12] tracking-[-0.01em] text-[#192B23]"
            >
              {groomName} <span className="italic text-[#4E6B5C]">&amp;</span> {brideName}
            </h4>
          </div>

          {/* Frameless Arch-Top Portrait */}
          <div className="relative z-10 my-2 w-full flex-1 overflow-hidden rounded-t-[90px]">
            <img
              loading="lazy"
              decoding="async"
              src={photo}
              alt={`${groomName} & ${brideName}`}
              className="h-full w-full object-cover"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-1.5 rounded-t-[84px] border border-white/50"
            />
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-[#B9C8BD] pt-1.5 text-[6.5px] font-medium tracking-[0.14em] text-[#4E6B5C]">
            <span>SƯƠNG RÊU BẮC ÂU</span>
            <span className="font-serif italic text-[#192B23]">Thiệp giấy liền mạch</span>
          </div>
        </div>
      )}

      {/* VN-18: Cẩm Thạch Hoàng Kim — Ảnh Nghiêng Đôi Hiện Đại (Original Editorial) */}
      {layout === 'vn-cam-thach-hoang-kim' && (
        <div
          className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#FBF7EE] via-[#FFFDF8] to-[#F3E9D7] px-2.5 pt-3.5 ${bottomSafe || 'pb-3'} text-center text-[#26201A]`}
        >
          {/* Subtle Warm Golden Marble Veins (Original SVG) */}
          <svg
            viewBox="0 0 240 360"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M-20 74 C45 58, 92 108, 168 88 C210 76, 232 52, 265 44"
              stroke="#DCC8A2"
              strokeWidth="1.4"
              strokeOpacity="0.65"
            />
            <path
              d="M-10 218 C64 202, 114 252, 186 226 C222 212, 240 198, 260 190"
              stroke="#E2D1AE"
              strokeWidth="1.2"
              strokeOpacity="0.55"
            />
            <path
              d="M14 316 C86 290, 152 332, 250 296"
              stroke="#D5BD91"
              strokeWidth="1"
              strokeOpacity="0.45"
            />
          </svg>

          {/* Upper-Right Botanical Gold Leaf Sprig (Original SVG) */}
          <svg
            viewBox="0 0 120 140"
            className="pointer-events-none absolute -right-4 top-5 z-[2] h-24 w-24 text-[#C6A772] opacity-65"
            fill="none"
            aria-hidden="true"
          >
            <path d="M108 12 C74 34, 48 64, 24 118" stroke="currentColor" strokeWidth="1.4" />
            <path d="M90 26 C64 16, 46 24, 42 40 C60 44, 78 38, 90 26 Z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="0.9" />
            <path d="M72 48 C46 42, 30 54, 28 70 C48 72, 64 62, 72 48 Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="0.9" />
            <path d="M84 44 C98 62, 94 82, 76 92 C70 74, 72 58, 84 44 Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="0.9" />
            <path d="M54 74 C34 74, 22 86, 22 102 C40 100, 50 90, 54 74 Z" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="0.9" />
          </svg>

          {/* Lower-Left Botanical Gold Leaf Sprig (Original SVG) */}
          <svg
            viewBox="0 0 120 140"
            className="pointer-events-none absolute -bottom-3 -left-5 z-[2] h-24 w-24 rotate-[172deg] text-[#C6A772] opacity-60"
            fill="none"
            aria-hidden="true"
          >
            <path d="M108 12 C74 34, 48 64, 24 118" stroke="currentColor" strokeWidth="1.4" />
            <path d="M90 26 C64 16, 46 24, 42 40 C60 44, 78 38, 90 26 Z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="0.9" />
            <path d="M72 48 C46 42, 30 54, 28 70 C48 72, 64 62, 72 48 Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="0.9" />
            <path d="M84 44 C98 62, 94 82, 76 92 C70 74, 72 58, 84 44 Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="0.9" />
          </svg>

          {/* Top Editorial Heading */}
          <div className="relative z-10 pt-0.5">
            <p
              style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
              className="text-[9px] font-medium uppercase tracking-[0.22em] text-[#241E18]"
            >
              SAVE THE DATE
            </p>
            <div className="mx-auto mt-1 h-px w-8 bg-[#C6A35B]/60" />
          </div>

          {/* Diagonal Staggered Dual-Portrait & Cross-Quadrant Names Stage */}
          <div className="relative z-10 my-1 flex-1">
            {/* Upper-Right Bride Name Plate */}
            <div className="absolute right-[3%] top-[16%] z-30 w-[44%] text-center">
              <p className="font-serif text-[7px] italic tracking-wide text-[#A78555]">Cô Dâu</p>
              <p
                style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
                className={`mt-0.5 truncate font-semibold uppercase tracking-[0.04em] text-[#A78555] ${
                  compact ? 'text-[10px]' : 'text-[12.5px]'
                }`}
              >
                {brideName}
              </p>
            </div>

            {/* Upper-Left Tilted Portrait (-14deg) */}
            <div
              style={{ transform: 'translate(-50%, -50%) rotate(-14deg)' }}
              className="absolute left-[34%] top-[38%] z-20 aspect-[2/3] w-[39%] overflow-hidden border-[2px] border-[#A78555] bg-[#FFFDF8] p-[1.5px] shadow-[0_8px_18px_rgba(73,60,48,0.18)]"
            >
              <img
                loading="lazy"
                decoding="async"
                src={photo}
                alt={template.name}
                className="h-full w-full object-cover"
              />
            </div>

            {/* Lower-Right Tilted Portrait (+11.5deg) */}
            <div
              style={{ transform: 'translate(-50%, -50%) rotate(11.5deg)' }}
              className="absolute left-[67%] top-[68%] z-20 aspect-[2/3] w-[39%] overflow-hidden border-[2px] border-[#A78555] bg-[#FFFDF8] p-[1.5px] shadow-[0_8px_18px_rgba(73,60,48,0.18)]"
            >
              <img
                loading="lazy"
                decoding="async"
                src={optimizeThumbUrl(template.preset.gallery?.[0] || template.previewImage)}
                alt={template.name}
                className="h-full w-full object-cover"
              />
            </div>

            {/* Lower-Left Groom Name Plate */}
            <div className="absolute bottom-[10%] left-[2%] z-30 w-[44%] text-center">
              <p className="font-serif text-[7px] italic tracking-wide text-[#A78555]">Chú Rể</p>
              <p
                style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
                className={`mt-0.5 truncate font-semibold uppercase tracking-[0.04em] text-[#A78555] ${
                  compact ? 'text-[10px]' : 'text-[12.5px]'
                }`}
              >
                {groomName}
              </p>
            </div>
          </div>

          {/* Bottom Date Hairline */}
          <div className="relative z-10 pb-0.5">
            <p className="text-[7px] font-semibold uppercase tracking-[0.2em] text-[#8E6F44]">
              22 · 11 · 2026
            </p>
          </div>
        </div>
      )}

      {/* VN-16: Bách Hợp Trắng - Khung Đa Giác Ánh Kim (VIP) */}
      {layout === 'vn-bach-hop-khung-vang' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#F1F5EF] p-2 ${bottomSafe || 'pb-2'} text-center text-[#243B2B]`}
        >
          <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-xl border border-[#DCE3D2] bg-white px-2.5 py-3 shadow-sm">
            {/* Geometric Gold Polygon SVG Frame */}
            <svg
              viewBox="0 0 180 260"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-1.5 h-[calc(100%-12px)] w-[calc(100%-12px)]"
              fill="none"
            >
              <polygon
                points="36,4 144,4 176,42 176,218 144,256 36,256 4,218 4,42"
                stroke="#C5A059"
                strokeWidth="1.2"
              />
              <polygon
                points="44,8 136,8 171,48 171,212 136,252 44,252 9,212 9,48"
                stroke="#D4B97B"
                strokeWidth="0.7"
                opacity="0.7"
              />
            </svg>

            {/* White Lily Watercolor at Bottom Right */}
            <img
              loading="lazy"
              decoding="async"
              src="/images/stickers/vn-white-lily.webp"
              alt="Hoa bách hợp trắng"
              className="pointer-events-none absolute -bottom-2 -right-2 z-10 h-24 w-24 -scale-x-100 object-contain"
            />

            <div className="relative z-20 pt-2">
              <p className="text-[5.5px] font-bold uppercase tracking-[0.22em] text-[#8C6B28]">
                LỄ THÀNH HÔN
              </p>
              <p className={`mt-1 font-serif font-bold uppercase tracking-wider text-[#243B2B] ${compact ? 'text-[11px]' : 'text-xs'}`}>
                {groomName}
              </p>
              <span className="font-serif text-[8px] italic text-[#B8934A]">&amp;</span>
              <p className={`font-serif font-bold uppercase tracking-wider text-[#243B2B] ${compact ? 'text-[11px]' : 'text-xs'}`}>
                {brideName}
              </p>
            </div>

            <div className="relative z-20 my-1 flex items-center gap-1.5 rounded bg-white/85 px-2 py-1 backdrop-blur-[1px]">
              <div className="border-x border-[#3D5A45]/40 px-1.5 text-center">
                <p className="text-[5px] font-bold uppercase text-[#6B7D6F]">CN</p>
                <p className="font-serif text-sm font-bold leading-none text-[#243B2B]">23</p>
                <p className="text-[5px] font-semibold uppercase text-[#6B7D6F]">05·2027</p>
              </div>
              <div className="text-left text-[5.5px] leading-tight text-[#3D5A45]">
                <p className="font-bold">17:00</p>
                <p className="text-[#6B7D6F]">Bách Hợp</p>
              </div>
            </div>

            <div className="relative z-20 h-4" />
          </div>
        </div>
      )}

      {/* B1: Vườn Hoa Hồng Phai — Tranh Màu Nước Đôi */}
      {layout === 'vn-vuon-hoa-hong-phai' && (
        <div
          className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#FFFBF8] via-[#FFF6F2] to-[#FCEEE9] px-3 pt-3 ${bottomSafe || 'pb-3'} text-[#844C44]`}
        >
          <img
            loading="lazy"
            decoding="async"
            src="/images/covers/floral-blush-peony.webp"
            alt=""
            className="pointer-events-none absolute -left-5 -top-4 z-0 w-24 select-none object-contain opacity-90"
          />
          <img
            loading="lazy"
            decoding="async"
            src="/images/covers/floral-blush-peony.webp"
            alt=""
            className="pointer-events-none absolute -bottom-5 -right-5 z-0 w-24 rotate-180 select-none object-contain opacity-80"
          />

          <div className="relative z-10 ml-auto text-right">
            <p className="text-[5.5px] font-semibold uppercase tracking-[0.24em] text-[#B37970]">
              HỒNG PHAI MÀU NƯỚC
            </p>
            <p className={`mt-0.5 font-serif font-semibold leading-tight ${compact ? 'text-[11px]' : 'text-[13px]'}`}>
              {groomName}
            </p>
            <p className={`font-serif font-semibold leading-tight ${compact ? 'text-[11px]' : 'text-[13px]'}`}>
              {brideName}
            </p>
          </div>

          <div className="relative z-10 mx-auto my-1 h-28 w-full max-w-[136px]">
            <div className="absolute right-1 top-0 z-10 aspect-[2/3] w-[54%] rotate-[9deg] overflow-hidden rounded-[2px] border-[3px] border-[#F2C6C9] bg-white shadow-md">
              <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
            </div>
            <div className="absolute bottom-0 left-1 z-20 aspect-[2/3] w-[54%] -rotate-[10deg] overflow-hidden rounded-[2px] border-[3px] border-[#D8C5CF] bg-white shadow-lg">
              <img
                loading="lazy"
                decoding="async"
                src={optimizeThumbUrl(template.preset.gallery?.[1] || template.previewImage)}
                alt={template.name}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <p className="relative z-10 text-center text-[6px] font-semibold uppercase tracking-[0.2em] text-[#9A5D54]">
            18 · 07 · 2026
          </p>
        </div>
      )}

      {/* B2: Khuynh Diệp Sương Mai — Cổng Vòm Thảo Mộc */}
      {layout === 'vn-khuynh-diep-suong-mai' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#F8FBF7] via-[#F1F6F0] to-[#E7EFE6] px-3 pt-3 ${bottomSafe || 'pb-3'} text-center text-[#1D382C]`}
        >
          <img
            loading="lazy"
            decoding="async"
            src="/images/covers/floral-nordic-sage.webp"
            alt=""
            className="pointer-events-none absolute -right-5 -top-4 z-0 w-24 rotate-[90deg] select-none object-contain opacity-80"
          />
          <div className="relative z-10">
            <p className="text-[5.5px] font-semibold uppercase tracking-[0.26em] text-[#557B67]">
              GARDEN ARCH
            </p>
            <p className={`mt-0.5 font-serif font-semibold leading-tight ${compact ? 'text-[11px]' : 'text-[13px]'}`}>
              {groomName} <span className="italic text-[#678E78]">&amp;</span> {brideName}
            </p>
          </div>

          <div className="relative z-10 my-1.5 w-[76%] flex-1">
            <div className="h-full w-full overflow-hidden rounded-t-[80px] rounded-b-lg border-2 border-[#82A38F]/70 bg-white p-0.5 shadow-md">
              <img
                loading="lazy"
                decoding="async"
                src={photo}
                alt={template.name}
                className="h-full w-full rounded-t-[76px] rounded-b object-cover"
              />
            </div>
            <img
              loading="lazy"
              decoding="async"
              src="/images/covers/floral-nordic-sage.webp"
              alt=""
              className="pointer-events-none absolute -left-4 -top-3 z-20 w-16 select-none object-contain"
            />
            <div className="absolute -bottom-2 -right-2 z-20 h-10 w-10 overflow-hidden rounded-full border-2 border-[#F8FBF7] bg-white shadow">
              <img
                loading="lazy"
                decoding="async"
                src={optimizeThumbUrl(template.preset.gallery?.[1] || template.previewImage)}
                alt={template.name}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <p className="relative z-10 text-[6px] font-semibold uppercase tracking-[0.2em] text-[#355E4B]">
            09 · 08 · 2026
          </p>
        </div>
      )}

      {/* B3: Nắng Sớm Champagne — Tạp Chí Bìa Đôi */}
      {layout === 'vn-nang-som-champagne' && (
        <div
          className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#FFFDF7] via-[#FCF6E9] to-[#F5E9D2] px-2.5 pt-2.5 ${bottomSafe || 'pb-2.5'} text-left text-[#4A341B]`}
        >
          <img
            loading="lazy"
            decoding="async"
            src="/images/covers/floral-champagne-rose.webp"
            alt=""
            className="pointer-events-none absolute -right-5 -top-4 z-0 w-24 rotate-[90deg] select-none object-contain opacity-80"
          />
          <div className="relative z-10 flex items-center justify-between border-b border-[#C8A04F]/45 pb-1 text-[5.5px] font-semibold uppercase tracking-[0.2em] text-[#9C7430]">
            <span>CHAMPAGNE</span>
            <span>19.09.2026</span>
          </div>

          <div className="relative z-10 my-1.5 grid flex-1 grid-cols-12 gap-1.5">
            <div className="col-span-7 overflow-hidden rounded-xl border border-[#D4B066]/70 bg-white p-0.5 shadow-sm">
              <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full rounded-lg object-cover" />
            </div>
            <div className="col-span-5 flex flex-col justify-between py-0.5">
              <div>
                <p className={`font-serif font-semibold leading-tight ${compact ? 'text-[10px]' : 'text-[11.5px]'}`}>
                  {groomName}
                </p>
                <p className="font-serif text-[8px] italic text-[#B88B38]">&amp;</p>
                <p className={`font-serif font-semibold leading-tight ${compact ? 'text-[10px]' : 'text-[11.5px]'}`}>
                  {brideName}
                </p>
              </div>
              <div className="aspect-square w-full overflow-hidden rounded-lg border border-[#D4B066]/65 bg-white p-0.5 shadow-xs">
                <img
                  loading="lazy"
                  decoding="async"
                  src={optimizeThumbUrl(template.preset.gallery?.[1] || template.previewImage)}
                  alt={template.name}
                  className="h-full w-full rounded object-cover"
                />
              </div>
            </div>
          </div>

          <p className="relative z-10 border-t border-[#C8A04F]/35 pt-1 text-center text-[5.5px] font-semibold uppercase tracking-[0.2em] text-[#8D6E42]">
            NẮNG SỚM EDITORIAL
          </p>
        </div>
      )}

      {/* B4: Sương Tím Ngọc Trai — Khung Tròn Nguyệt Viên */}
      {layout === 'vn-suong-tim-oai-huong' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#FDFBFF] via-[#F7F1FC] to-[#EFE5F8] px-3 pt-3 ${bottomSafe || 'pb-3'} text-center text-[#442960]`}
        >
          <p className="relative z-10 text-[5.5px] font-semibold uppercase tracking-[0.26em] text-[#8360A8]">
            NGUYỆT VIÊN NGỌC TRAI
          </p>

          <div className="relative z-10 my-1 flex items-center justify-center">
            <div className="relative h-28 w-28 overflow-hidden rounded-full border-2 border-[#C5A9DF] bg-white p-1 shadow-md ring-2 ring-[#F3EAFA]">
              <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full rounded-full object-cover" />
            </div>
            <img
              loading="lazy"
              decoding="async"
              src="/images/covers/floral-blush-peony.webp"
              alt=""
              className="pointer-events-none absolute -left-4 -top-4 z-20 w-16 select-none object-contain"
            />
            <img
              loading="lazy"
              decoding="async"
              src="/images/stickers/vn-white-lily.webp"
              alt=""
              className="pointer-events-none absolute -bottom-4 -right-4 z-20 w-16 rotate-180 select-none object-contain"
            />
          </div>

          <div className="relative z-10">
            <p className={`font-serif font-semibold leading-tight ${compact ? 'text-[11px]' : 'text-[13px]'}`}>
              {groomName} <span className="italic text-[#9670BD]">&amp;</span> {brideName}
            </p>
            <p className="mt-0.5 text-[5.5px] font-semibold uppercase tracking-[0.2em] text-[#7B5D9C]">
              11 · 10 · 2026
            </p>
          </div>
        </div>
      )}

      {/* B5: Thanh Âm Xanh Sứ — Khung Cửa Sổ Cổ Điển */}
      {layout === 'vn-thanh-am-xanh-su' && (
        <div
          className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#F9FCFF] via-[#F1F7FC] to-[#E7F0F8] px-2.5 pt-2.5 ${bottomSafe || 'pb-2.5'} text-center text-[#173550]`}
        >
          <img
            loading="lazy"
            decoding="async"
            src="/images/stickers/vn-navy-floral.webp"
            alt=""
            className="pointer-events-none absolute -right-4 -top-3 z-0 w-20 select-none object-contain opacity-80"
          />
          <div className="relative z-10">
            <p className="text-[5.5px] font-semibold uppercase tracking-[0.24em] text-[#4B7599]">
              PORCELAIN SUITE
            </p>
            <p className={`mt-0.5 font-serif font-semibold leading-tight ${compact ? 'text-[11px]' : 'text-[12.5px]'}`}>
              {groomName} <span className="italic text-[#5A85AA]">&amp;</span> {brideName}
            </p>
          </div>

          <div className="relative z-10 my-1.5 flex flex-1 flex-col gap-1">
            <div className="h-[52%] w-full overflow-hidden rounded-t-xl rounded-b-sm border border-[#7FA3C2]/60 bg-white p-0.5 shadow-xs">
              <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full rounded-t-lg object-cover" />
            </div>
            <div className="grid flex-1 grid-cols-2 gap-1">
              <div className="overflow-hidden rounded-bl-xl rounded-sm border border-[#7FA3C2]/60 bg-white p-0.5">
                <img
                  loading="lazy"
                  decoding="async"
                  src={optimizeThumbUrl(template.preset.groom?.avatarUrl || template.previewImage)}
                  alt={groomName}
                  className="h-full w-full rounded-bl-lg object-cover"
                />
              </div>
              <div className="overflow-hidden rounded-br-xl rounded-sm border border-[#7FA3C2]/60 bg-white p-0.5">
                <img
                  loading="lazy"
                  decoding="async"
                  src={optimizeThumbUrl(template.preset.bride?.avatarUrl || template.previewImage)}
                  alt={brideName}
                  className="h-full w-full rounded-br-lg object-cover"
                />
              </div>
            </div>
            <span className="pointer-events-none absolute left-1/2 top-[50%] z-20 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#C4A25D] bg-[#1C3B57] font-serif text-[7px] font-semibold text-[#F9F4E8] shadow">
              {groomName.charAt(0)}&amp;{brideName.charAt(0)}
            </span>
          </div>

          <p className="relative z-10 text-[5.5px] font-semibold uppercase tracking-[0.2em] text-[#2B5578]">
            24 · 10 · 2026
          </p>
        </div>
      )}
    </div>
  );
});
