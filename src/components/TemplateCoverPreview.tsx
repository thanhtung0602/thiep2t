import React from 'react';
import { Cake, Crown, Heart, Sparkles } from 'lucide-react';
import { STICKER_IMG } from '../data/themeStickerPacks';
import { TemplateItem } from '../types/wedding';
import {
  FloralEnvelopeLinerPattern,
  GoldSilkTassel,
  IvorySilkRibbonDivider,
  PearlWaxSeal,
  WhiteJasmineSprig,
} from './FlatLayStationeryProps';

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
      {/* Signature VIP Haute-Couture Gold Hairline Inner Frame (omitted on bespoke retail stationery cards to preserve pure edges) */}
      {template.isVip &&
        !compact &&
        layout !== 'vn-thiep-giay-lua-ngoc-trai' &&
        layout !== 'vn-thiep-olive-dia-than' && (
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
        <div className="relative flex h-full w-full flex-col items-center justify-between bg-[#FFFFFF] px-3 py-4 text-center">
          <p className="text-[7px] font-semibold uppercase tracking-[0.26em] text-[#6E7A65]">
            SAVE THE DATE • OLIVE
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
            <div className="relative z-20 -mt-9 h-16 w-full rounded-xl border border-[#C7CEBC] bg-[#F7F8F3] shadow-sm">
              <div className="mx-auto -mt-3 flex h-6 w-6 items-center justify-center rounded-full border border-white bg-[#4F6342] text-white shadow">
                <Heart className="h-2.5 w-2.5 fill-current" />
              </div>
            </div>
          </div>
          <div className="pb-1">
            <p className={`font-serif italic text-[#2C3A23] ${compact ? 'text-xs' : 'text-sm'}`}>
              {groomName} &amp; {brideName}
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

      {/* 3. Hoa Rum Trắng - Fine-Art Editorial Pure White */}
      {layout === 'minimal-lily' && (
        <div className="relative flex h-full w-full flex-col justify-between bg-[#FFFFFF] px-3 py-3.5 text-left text-[#1F1E1B]">
          <div className="flex items-center justify-between border-b border-[#D4D3CC] pb-1.5 text-[6px] font-semibold uppercase tracking-[0.24em] text-[#737068]">
            <span>FINE ART</span>
            <span>VOL. 01</span>
          </div>
          <div className="my-1.5 grid flex-1 grid-cols-12 items-center gap-2">
            <div className="col-span-5 flex flex-col justify-center">
              <span className="font-serif text-xl font-light leading-none text-[#C6C5BD]">
                {groomName.charAt(0)}&amp;{brideName.charAt(0)}
              </span>
              <p className={`mt-2 font-serif font-semibold leading-tight text-[#1F1E1B] ${compact ? 'text-[10px]' : 'text-xs'}`}>
                {groomName}
              </p>
              <p className={`font-serif font-semibold leading-tight text-[#1F1E1B] ${compact ? 'text-[10px]' : 'text-xs'}`}>
                {brideName}
              </p>
            </div>
            <div className="col-span-7 h-full overflow-hidden border border-[#D4D3CC] bg-white p-0.5 shadow-xs">
              <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
            </div>
          </div>
          <div className="border-t border-[#D4D3CC] pt-1 text-[6px] font-semibold uppercase tracking-[0.2em] text-[#5C584F]">
            HOA RUM TỐI GIẢN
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

      {/* 11. Dạ Tiệc Đêm Sao — Porcelain White & Deep Navy Starlight Constellation */}
      {layout === 'midnight-gala' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between bg-[#FFFFFF] px-3 pt-3 ${bottomSafe || 'pb-3'} text-center text-[#132245]`}
        >
          <div className="relative z-10 flex h-full w-full flex-col items-center justify-between rounded-xl border border-[#C6A35B]/55 px-2.5 py-2.5">
            <div className="flex items-center gap-1 text-[6.5px] font-bold uppercase tracking-[0.26em] text-[#9B7832]">
              <Sparkles className="h-2.5 w-2.5" />
              <span>STARLIGHT GALA</span>
            </div>
            <div className="my-1.5 aspect-[16/11] w-[92%] overflow-hidden rounded-lg border border-[#C6A35B]/60 bg-white p-0.5 shadow-sm">
              <img loading="lazy" decoding="async"
                src={photo}
                alt={template.name}
                className="h-full w-full rounded object-cover"
              />
            </div>
            <div>
              <p className={`font-serif font-semibold uppercase tracking-wider text-[#132245] ${compact ? 'text-[10.5px]' : 'text-xs'}`}>
                {groomName} &amp; {brideName}
              </p>
              <p className="mt-0.5 text-[5.5px] font-semibold uppercase tracking-[0.22em] text-[#5C6E8F]">
                PORCELAIN NAVY EDITION
              </p>
            </div>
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

      {/* 14. Thư Tay Hiện Đại — Pure White Linen & Terracotta Wax Seal */}
      {layout === 'wax-seal-kraft' && (
        <div className="relative flex h-full w-full flex-col items-center justify-between bg-[#FFFFFF] p-3 text-center text-[#42281A]">
          <div className="flex h-full w-full flex-col items-center justify-between rounded-lg border border-[#D8C7B2] bg-[#FFFDFB] p-2.5">
            <p className="text-[6.5px] font-bold uppercase tracking-[0.24em] text-[#7A4C32]">
              LETTERPRESS
            </p>
            <div className="relative w-[82%] overflow-hidden border border-[#D8C7B2] bg-white p-0.5 shadow-sm">
              <div className="aspect-[4/4.2] w-full overflow-hidden">
                <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-3 h-px bg-[#9C6C4E]/60" />
            </div>
            <div className="relative -mt-4 flex h-6 w-6 items-center justify-center rounded-full border border-white bg-[#8F3F2B] text-[#FFFDFB] shadow">
              <Heart className="h-2.5 w-2.5 fill-current" />
            </div>
            <p className={`font-serif italic font-semibold text-[#42281A] ${compact ? 'text-xs' : 'text-sm'}`}>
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

      {/* 19. Tạp Chí Chia Đôi — Pure White & Architectural Ink Split */}
      {layout === 'split-vertical-noir' && (
        <div className="relative grid h-full w-full grid-cols-[46%_54%] overflow-hidden bg-[#FFFFFF]">
          <div
            className={`flex flex-col justify-between border-r border-[#18181B]/20 bg-[#FFFFFF] px-2.5 pt-3 ${bottomSafe || 'pb-3'} text-left text-[#141417]`}
          >
            <p className="border-l-2 border-[#18181B] pl-1.5 font-mono text-[6px] font-bold uppercase tracking-[0.22em] text-[#6B6B73]">
              NOIR 2027
            </p>
            <div className="space-y-1">
              <p className={`font-serif font-semibold leading-tight text-[#141417] ${compact ? 'text-xs' : 'text-sm'}`}>
                {groomName}
              </p>
              <span className="block h-px w-6 bg-[#18181B]" />
              <p className={`font-serif font-semibold leading-tight text-[#141417] ${compact ? 'text-xs' : 'text-sm'}`}>
                {brideName}
              </p>
            </div>
            <p className="font-mono text-[6px] font-semibold uppercase tracking-[0.2em] text-[#8C6D32]">
              EDITORIAL
            </p>
          </div>
          <div className="h-full w-full overflow-hidden p-1.5">
            <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover grayscale-[20%]" />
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

      {/* 23. Cuộn Phim 35mm — Pure White Gallery Contact Sheet */}
      {layout === 'film-strip-retro' && (
        <div className="relative flex h-full w-full flex-col justify-between bg-[#FFFFFF] px-4 py-2.5 text-center text-[#2E241C]">
          {/* Subtle Architectural Sprocket Ticks */}
          <div className="pointer-events-none absolute inset-y-2 left-1 flex flex-col justify-between">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <span key={i} className="h-2 w-1.5 rounded-[1px] border border-[#C6BCB0] bg-[#F5F2ED]" />
            ))}
          </div>
          <div className="pointer-events-none absolute inset-y-2 right-1 flex flex-col justify-between">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <span key={i} className="h-2 w-1.5 rounded-[1px] border border-[#C6BCB0] bg-[#F5F2ED]" />
            ))}
          </div>

          <p className="font-mono text-[6.5px] font-bold uppercase tracking-[0.22em] text-[#7A6D61]">PORTRA • 35MM</p>
          <div className="my-1.5 flex flex-1 flex-col gap-1.5">
            <div className="flex-1 overflow-hidden border border-[#D4CCC2] bg-white p-0.5">
              <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
            </div>
            <div className="flex-1 overflow-hidden border border-[#D4CCC2] bg-white p-0.5">
              <img loading="lazy" decoding="async"
                src="/images/vn-wedding/couple-studio-ivory.webp"
                alt={template.name}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
          <p className={`font-serif font-semibold text-[#2E241C] ${compact ? 'text-[11px]' : 'text-xs'}`}>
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

      {/* 27. Toàn Cảnh Biển Xanh — Pure White Coastal Horizon */}
      {layout === 'glass-blur-modern' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-[#FFFFFF] px-3 pt-3 ${bottomSafe || 'pb-3'} text-center text-[#133A54]`}
        >
          <p className="text-[6.5px] font-bold uppercase tracking-[0.26em] text-[#1F5C82]">
            COASTAL HORIZON
          </p>
          <div className="my-1.5 w-full flex-1 overflow-hidden rounded-2xl border border-[#B8D4E6] bg-white p-1 shadow-xs">
            <img loading="lazy" decoding="async"
              src={photo}
              alt={template.name}
              className="h-full w-full rounded-xl object-cover"
            />
          </div>
          <div>
            <p className={`font-serif font-semibold text-[#133A54] ${compact ? 'text-xs' : 'text-sm'}`}>
              {groomName} &amp; {brideName}
            </p>
            <p className="text-[5.5px] font-semibold uppercase tracking-[0.22em] text-[#58798F]">
              BIỂN XANH HIỆN ĐẠI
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

      {/* 32. Nhật Ký Story Gen Z — Pure White Editorial Dot-Grid Journal */}
      {layout === 'genz-ig-story' && (
        <div className="relative flex h-full w-full flex-col justify-between bg-[#FFFFFF] p-2.5 text-[#1E293B]">
          <div className="space-y-1.5">
            <div className="grid grid-cols-3 gap-1">
              <span className="h-0.5 rounded-full bg-[#E11D48]" />
              <span className="h-0.5 rounded-full bg-[#E11D48]/55" />
              <span className="h-0.5 rounded-full bg-[#CBD5E1]" />
            </div>
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex min-w-0 items-center gap-1.5">
                <div className="h-4.5 w-4.5 shrink-0 overflow-hidden rounded-full border border-[#E11D48]">
                  <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
                </div>
                <span className="truncate font-mono text-[7px] font-semibold text-[#334155]">
                  @{groomName.toLowerCase().replace(/\s+/g, '')}
                </span>
              </div>
              <span className="rounded-full bg-[#FFF1F2] px-1.5 py-0.5 font-mono text-[6px] font-bold text-[#E11D48]">
                STORY
              </span>
            </div>
          </div>

          <div className="relative my-1.5 flex-1 overflow-hidden rounded-xl border border-[#CBD5E1] bg-white p-1">
            <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full rounded-lg object-cover" />
          </div>

          <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-1.5 text-[9px]">
            <span className="font-serif font-semibold text-[#1E293B]">{groomName} &amp; {brideName}</span>
            <span className="font-mono text-[6.5px] font-bold text-[#E11D48]">2027</span>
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

      {/* 48. Hóa Đơn Chốt Đơn — Crisp Swiss White Minimalist Receipt */}
      {layout === 'genz-het-e-bill' && (
        <div
          className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#FFFFFF] px-3 pt-3 ${bottomSafe || 'pb-3'} text-center text-[#181818]`}
        >
          <div className="border-b border-dashed border-[#181818]/35 pb-1.5 font-mono">
            <p className="text-[6.5px] font-bold uppercase tracking-[0.22em] text-[#BE123C]">
              RECEIPT #2027 • CHỐT ĐƠN
            </p>
            <p className="mt-0.5 text-[6px] uppercase tracking-wider text-[#6E6A63]">
              KHÔNG HOÀN • KHÔNG ĐỔI TRẢ
            </p>
          </div>

          <div className="my-1.5 flex-1 overflow-hidden border border-[#D4D0C8] bg-white p-1">
            <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full object-cover" />
          </div>

          <div className="border-t border-dashed border-[#181818]/35 pt-1.5">
            <p className={`font-serif font-semibold text-[#181818] ${compact ? 'text-[11px]' : 'text-xs'}`}>
              {groomName} <span className="text-[#BE123C]">&amp;</span> {brideName}
            </p>
            <div className="mx-auto mt-1 flex h-2.5 max-w-[90px] items-stretch justify-center gap-[1.5px] opacity-65">
              {[2, 1, 3, 1, 2, 3, 1, 2, 1, 3, 2, 1, 2].map((w, i) => (
                <span key={i} style={{ width: `${w * 1.4}px` }} className="h-full bg-[#181818]" />
              ))}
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

      {/* VN-2 (FREE): Sen Hồng Tối Giản — Pure White & Fine-Line Monoline Lotus */}
      {layout === 'vn-sen-hong-thuan-viet' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-[#FFFFFF] px-3 pt-3 ${bottomSafe || 'pb-3'} text-center text-[#6E2542]`}
        >
          <div className="pointer-events-none absolute left-1.5 top-1/2 -translate-y-1/2 text-[5.5px] font-semibold tracking-[0.24em] text-[#A13A62]/45 [writing-mode:vertical-rl]">
            BÁCH NIÊN GIAI LÃO
          </div>
          <div className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 text-[5.5px] font-semibold tracking-[0.24em] text-[#A13A62]/45 [writing-mode:vertical-rl]">
            SEN HỒNG TỐI GIẢN
          </div>

          <div className="relative z-10 flex flex-col items-center">
            <svg viewBox="0 0 80 30" className="h-5 w-14 text-[#A13A62]" fill="none" stroke="currentColor" strokeWidth="1.2">
              <path d="M40 3 C45 12 45 20 40 26 C35 20 35 12 40 3 Z" />
              <path d="M40 25 C30 22 22 15 20 8 C28 10 35 16 40 25 Z" />
              <path d="M40 25 C50 22 58 15 60 8 C52 10 45 16 40 25 Z" />
            </svg>
            <p className="mt-0.5 text-[6px] font-semibold uppercase tracking-[0.24em] text-[#A13A62]">
              HƯƠNG SEN TỐI GIẢN
            </p>
          </div>

          <div className="relative z-10 my-1.5 flex aspect-square w-[68%] items-center justify-center rounded-full border border-[#D9AEC0] bg-white p-1.5 shadow-sm">
            <img
              loading="lazy"
              decoding="async"
              src={photo}
              alt={template.name}
              className="h-full w-full rounded-full object-cover"
            />
          </div>

          <div className="relative z-10">
            <p className={`font-serif font-semibold text-[#6E2542] ${compact ? 'text-[11px]' : 'text-xs'}`}>
              {groomName} &amp; {brideName}
            </p>
            <p className="text-[5.5px] font-semibold uppercase tracking-[0.22em] text-[#A13A62]/80">
              LỄ VU QUY HIỆN ĐẠI
            </p>
          </div>
        </div>
      )}

      {/* VN-3 (FREE): Áo Dài Đỏ Son — Pure White & Vermilion Architectural Split */}
      {layout === 'vn-ao-dai-do-son' && (
        <div className="relative grid h-full w-full grid-cols-12 overflow-hidden bg-[#FFFFFF]">
          {/* Left Porcelain White Editorial Column with Thin Vermilion Rail */}
          <div className="col-span-5 flex flex-col items-center justify-between border-r border-[#DEC2C4] px-2 py-3.5 text-center text-[#4F1016]">
            <div className="flex h-7 w-7 items-center justify-center rounded-full border border-[#8E1D26]/65 font-serif text-sm font-bold text-[#8E1D26]">
              囍
            </div>
            <p className="font-serif text-[7px] font-bold uppercase tracking-[0.26em] text-[#8E1D26]/80 [writing-mode:vertical-rl]">
              LỄ THÀNH HÔN
            </p>
            <div className="w-full border-t border-[#DEC2C4] pt-1.5">
              <p className={`truncate font-serif font-semibold leading-tight text-[#4F1016] ${compact ? 'text-[9.5px]' : 'text-[10.5px]'}`}>
                {groomName}
              </p>
              <p className="text-[7px] text-[#8E1D26]">&amp;</p>
              <p className={`truncate font-serif font-semibold leading-tight text-[#4F1016] ${compact ? 'text-[9.5px]' : 'text-[10.5px]'}`}>
                {brideName}
              </p>
            </div>
          </div>

          {/* Right Framed Portrait */}
          <div className="relative col-span-7 h-full overflow-hidden p-1.5">
            <img
              loading="lazy"
              decoding="async"
              src={photo}
              alt={template.name}
              className="h-full w-full rounded-lg object-cover"
            />
          </div>
        </div>
      )}

      {/* VN-4 (FREE): Trúc Xanh Tối Giản — Pure White Zen Ink Minimalist */}
      {layout === 'vn-tre-ngoc-lang-que' && (
        <div
          className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#FFFFFF] p-3 ${bottomSafe || 'pb-3'} text-[#1F3A2C]`}
        >
          <p className="text-center text-[6px] font-bold uppercase tracking-[0.26em] text-[#2D5942]">
            TRÚC XANH TỐI GIẢN
          </p>
          <div className="relative z-10 my-1.5 h-[56%] w-full overflow-hidden rounded-xl border border-[#C2CFC3] bg-white p-1">
            <img
              loading="lazy"
              decoding="async"
              src={photo}
              alt={template.name}
              className="h-full w-full rounded-lg object-cover"
            />
          </div>
          <div className="relative z-10 text-center">
            <p className={`font-serif font-semibold text-[#1F3A2C] ${compact ? 'text-[11px]' : 'text-xs'}`}>
              {groomName} &amp; {brideName}
            </p>
            <div className="mx-auto my-1 h-px w-10 bg-[#C2CFC3]" />
            <p className="text-[6px] italic text-[#63786C]">
              Bình yên trăm năm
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

      {/* T2T-010: Cánh Lượn Tinh Khôi — Poster Tạp Chí Vogue Tràn Viền Không Khung */}
      {layout === 'vn-canh-luon-tinh-khoi' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-2.5 pt-3 ${bottomSafe || 'pb-3'} text-center text-[#241F1C]`}
        >
          <img
            loading="lazy"
            decoding="async"
            src={photo}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover blur-[1.5px] brightness-[1.02]"
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-white/8" />
          <div className="relative z-10 flex w-full flex-1 flex-col justify-between overflow-hidden rounded-[14px] border border-white/75 bg-[#FFFDF9]/54 p-2.5 shadow-[0_14px_30px_-10px_rgba(24,18,14,0.3)] backdrop-blur-[4px]">
            <div className="flex items-center justify-between border-b border-[#241F1C]/15 pb-1 text-[4.8px] font-semibold uppercase tracking-[0.22em] text-[#6B5D4D]">
              <span>SAVE THE DATE</span>
              <span>28·03·27</span>
            </div>
            <div className="relative my-1.5 flex-1 overflow-hidden rounded-[10px]">
              <img
                loading="lazy"
                decoding="async"
                src={photo}
                alt={template.name}
                className="wedding-photo-vivid h-full w-full object-cover object-top"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#FAF7F2]/95 via-[#FAF7F2]/60 to-transparent" />
              <p
                style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                className={`absolute inset-x-1 bottom-1.5 italic font-medium leading-none text-[#241F1C] ${compact ? 'text-[13px]' : 'text-[15.5px]'}`}
              >
                {groomName} &amp; {brideName}
              </p>
            </div>
            <p className="text-[4.8px] font-semibold uppercase tracking-[0.2em] text-[#7A6A56]">
              11:30 · RIVERSIDE PALACE
            </p>
          </div>
        </div>
      )}

      {/* T2T-012: Rừng Thông Đà Lạt — Kính Khói Lục Sâu Điện Ảnh Widescreen */}
      {layout === 'vn-kinh-mo-rung-thong' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-2.5 pt-3 ${bottomSafe || 'pb-3'} text-left text-[#F2F7F3]`}
        >
          <img
            loading="lazy"
            decoding="async"
            src={photo}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover blur-[1.5px] brightness-[0.82]"
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#081610]/38" />
          <div className="relative z-10 flex w-full flex-1 flex-col justify-between overflow-hidden rounded-[15px] border border-[#E6CE97]/28 bg-[#0C1F17]/62 p-2.5 shadow-[0_14px_30px_-10px_rgba(0,0,0,0.55)] backdrop-blur-[4px]">
            <div className="relative aspect-[16/10.8] w-full overflow-hidden rounded-[9px] shadow-md">
              <img
                loading="lazy"
                decoding="async"
                src={photo}
                alt={template.name}
                className="wedding-photo-vivid h-full w-full object-cover object-center"
              />
              <span className="absolute bottom-1 left-1.5 text-[4.5px] font-bold uppercase tracking-[0.24em] text-[#E6CE97]">
                DALAT · 2027
              </span>
            </div>
            <div className="mt-2 flex items-end justify-between gap-1.5 border-b border-[#E6CE97]/25 pb-1.5">
              <div>
                <p
                  style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                  className="text-[19px] font-light leading-none text-[#E6CE97]"
                >
                  02/05
                </p>
                <p className="mt-0.5 text-[4.5px] font-semibold uppercase tracking-[0.18em] text-[#C8DFCE]/80">
                  16:30 · CN
                </p>
              </div>
              <div className="text-right">
                <p
                  style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                  className={`font-medium leading-tight text-[#F7FBF8] ${compact ? 'text-[10.5px]' : 'text-[12px]'}`}
                >
                  {groomName}
                </p>
                <p
                  style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                  className={`font-medium leading-tight text-[#F7FBF8] ${compact ? 'text-[10.5px]' : 'text-[12px]'}`}
                >
                  <span className="italic text-[#E6CE97]">&amp;</span> {brideName}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* T2T-013: Hoàng Hôn Áo Dài — Cửa Sổ Ảnh Kép So Le Không Khung */}
      {layout === 'vn-kinh-mo-hoang-hon' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-2.5 pt-3 ${bottomSafe || 'pb-3'} text-center text-[#342618]`}
        >
          <img
            loading="lazy"
            decoding="async"
            src={photo}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover blur-[1.5px] brightness-[1.03]"
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#FFF9EE]/10" />
          <div className="relative z-10 flex w-full flex-1 flex-col items-center justify-between overflow-hidden rounded-[15px] border border-white/80 bg-[#FEFAF2]/52 px-2.5 py-2.5 shadow-[0_14px_30px_-10px_rgba(92,64,24,0.28)] backdrop-blur-[4px]">
            <div>
              <p
                style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                className="text-[11px] font-light tracking-[0.28em] text-[#946A2A]"
              >
                {groomName.charAt(0)} — {brideName.charAt(0)}
              </p>
              <p className="text-[4.8px] font-semibold uppercase tracking-[0.24em] text-[#7D6138]">
                20 · 06 · 2027
              </p>
            </div>
            <div className="my-1 grid w-full grid-cols-2 items-start gap-1.5">
              <div className="aspect-[3/4.4] w-full overflow-hidden rounded-t-full rounded-b-[5px] shadow-sm">
                <img
                  loading="lazy"
                  decoding="async"
                  src={photo}
                  alt={template.name}
                  className="wedding-photo-vivid h-full w-full object-cover object-top"
                />
              </div>
              <div className="mt-2.5 aspect-[3/4.4] w-full overflow-hidden rounded-t-[5px] rounded-b-full shadow-sm">
                <img
                  loading="lazy"
                  decoding="async"
                  src={optimizeThumbUrl(template.preset.gallery?.[1] || template.previewImage)}
                  alt=""
                  className="wedding-photo-vivid h-full w-full object-cover object-top"
                />
              </div>
            </div>
            <div>
              <p
                style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                className={`font-semibold uppercase tracking-[0.12em] leading-tight text-[#342618] ${compact ? 'text-[10px]' : 'text-[11.5px]'}`}
              >
                {groomName} &amp; {brideName}
              </p>
              <p className="mt-0.5 text-[4.5px] font-semibold uppercase tracking-[0.2em] text-[#8E6830]">
                11:30 · JW MARRIOTT
              </p>
            </div>
          </div>
        </div>
      )}

      {/* VN-15: Mẫu Đơn Hồng Phấn — Pure White Rose-Blush Editorial (Zero Duplicate Peony Clipart) */}
      {layout === 'vn-hoa-mau-don-vuon-xuan' && (
        <div
          className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#FFFFFF] px-3 pt-3 ${bottomSafe || 'pb-3'} text-center text-[#5C2432]`}
        >
          <div className="relative h-[48%] w-full overflow-hidden rounded-xl border border-[#E6C2CA] bg-white p-0.5">
            <img
              loading="lazy"
              decoding="async"
              src={photo}
              alt={template.name}
              className="h-full w-full rounded-lg object-cover"
            />
          </div>

          <div className="flex items-center justify-center gap-2 text-[#9E4B5E]">
            <span className="h-px w-6 bg-[#DCB3BC]" />
            <svg viewBox="0 0 40 20" className="h-3.5 w-7" fill="none" stroke="currentColor" strokeWidth="1.3">
              <circle cx="15" cy="10" r="6" />
              <circle cx="25" cy="10" r="6" />
            </svg>
            <span className="h-px w-6 bg-[#DCB3BC]" />
          </div>

          <div className="relative z-10 flex flex-col items-center">
            <p className="text-[5.5px] font-semibold uppercase tracking-[0.22em] text-[#87626A]">
              TRÂN TRỌNG KÍNH MỜI
            </p>
            <p
              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              className={`mt-0.5 italic leading-tight text-[#5C2432] ${compact ? 'text-xs' : 'text-[14px]'}`}
            >
              {groomName} <span className="text-[9px] text-[#9E4B5E]">&amp;</span> {brideName}
            </p>
            <div className="mt-1.5 flex items-center gap-1.5 border-y border-[#E6C2CA] px-2 py-0.5 text-[6px] font-bold uppercase tracking-[0.12em] text-[#9E4B5E]">
              <span>15 · 06 · 2027</span>
              <span className="h-2 w-px bg-[#DCB3BC]" />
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

      {/* VN-16: Bách Hợp Trắng — Architectural Gold Octagon Wireframe (Zero Duplicate Lily) */}
      {layout === 'vn-bach-hop-khung-vang' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#FFFFFF] p-2.5 ${bottomSafe || 'pb-2.5'} text-center text-[#243B2B]`}
        >
          <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-3 py-3">
            {/* Geometric Gold Polygon SVG Frame */}
            <svg
              viewBox="0 0 180 260"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
              fill="none"
            >
              <polygon
                points="34,4 146,4 176,38 176,222 146,256 34,256 4,222 4,38"
                stroke="#C5A059"
                strokeWidth="1.2"
              />
              <polygon
                points="42,9 138,9 171,44 171,216 138,251 42,251 9,216 9,44"
                stroke="#D4B97B"
                strokeWidth="0.65"
                opacity="0.7"
              />
            </svg>

            <div className="relative z-20 pt-2">
              <p className="text-[5.5px] font-bold uppercase tracking-[0.24em] text-[#8B6828]">
                OCTAGON GOLD SUITE
              </p>
              <p className={`mt-1 font-serif font-semibold uppercase tracking-wider text-[#203829] ${compact ? 'text-[10.5px]' : 'text-xs'}`}>
                {groomName} <span className="italic text-[#B8934A]">&amp;</span> {brideName}
              </p>
            </div>

            <div className="relative z-20 my-1.5 aspect-[16/11] w-[86%] overflow-hidden rounded-lg border border-[#CFD8CE] bg-white p-0.5">
              <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full rounded object-cover" />
            </div>

            <div className="relative z-20 flex items-center gap-1.5 pb-1 text-[6px] font-bold uppercase tracking-[0.16em] text-[#2E4C38]">
              <span>23 · 05 · 2027</span>
              <span className="h-2 w-px bg-[#C5A059]" />
              <span>17:00</span>
            </div>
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

      {/* B2 (T2T-002 Redesigned): French Château Emerald & Antique Gold Architectural Editorial */}
      {layout === 'vn-khuynh-diep-suong-mai' && (
        <div
          style={{
            background: 'linear-gradient(180deg, #FCFBF7 0%, #F7F3E9 58%, #EFE9DA 100%)',
          }}
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-3 pt-3.5 ${
            bottomSafe || 'pb-3'
          } text-center text-[#1B3B2E]`}
        >
          {/* Architectural Outer Emerald & Inner Gold Hairline Frame */}
          <div className="pointer-events-none absolute inset-2 rounded-[4px] border border-[#1B3B2E]/25" />
          <div className="pointer-events-none absolute inset-[11px] rounded-[2px] border border-[#C49D52]/50" />

          {/* Top Monogram Heritage Crest */}
          <div className="relative z-10 flex flex-col items-center pt-0.5">
            <div className="flex items-center gap-1.5">
              <span className="h-px w-4 bg-[#C49D52]" />
              <span
                style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                className="flex h-6 w-6 items-center justify-center rounded-full border border-[#C49D52] bg-[#1B3B2E] text-[8px] font-semibold italic text-[#F8E7BA] shadow-xs"
              >
                {groomName.charAt(0)}&amp;{brideName.charAt(0)}
              </span>
              <span className="h-px w-4 bg-[#C49D52]" />
            </div>
            <p className="mt-1 text-[5px] font-bold uppercase tracking-[0.28em] text-[#8E6D2F]">
              CHÂTEAU BOTANICAL
            </p>
          </div>

          {/* Recessed Emerald-Matted Cathedral Arch Portrait with Brushed Gold Fillet */}
          <div className="relative z-10 my-1.5 w-[74%] flex-1">
            <div className="h-full w-full rounded-t-[90px] rounded-b-[4px] border border-[#C49D52] bg-[#1B3B2E] p-1 shadow-[0_12px_24px_-10px_rgba(20,42,32,0.45)]">
              <div className="h-full w-full overflow-hidden rounded-t-[84px] rounded-b-[2px] border border-[#E5C985]/60 bg-[#FAF7F0] p-[2px]">
                <img
                  loading="lazy"
                  decoding="async"
                  src={photo}
                  alt={template.name}
                  className="h-full w-full rounded-t-[82px] rounded-b-[1px] object-cover object-top"
                />
              </div>
            </div>
          </div>

          {/* Classical Editorial Names & 3-Column Date Ledger */}
          <div className="relative z-10 w-[86%] border-t border-[#C49D52]/45 pt-1.5">
            <p
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className={`font-semibold leading-tight tracking-tight text-[#173327] ${
                compact ? 'text-[11px]' : 'text-[14px]'
              }`}
            >
              {groomName}{' '}
              <span className="italic font-normal text-[#A8823A]">&amp;</span> {brideName}
            </p>
            <div className="mt-1 flex items-center justify-center gap-1.5 text-[5.5px] font-semibold uppercase tracking-[0.18em] text-[#3B5B4B]">
              <span>CHỦ NHẬT</span>
              <span className="h-2 w-px bg-[#C49D52]/70" />
              <span className="text-[7px] font-bold text-[#1B3B2E]">09.08.2026</span>
              <span className="h-2 w-px bg-[#C49D52]/70" />
              <span>ĐÀ LẠT</span>
            </div>
          </div>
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

      {/* B4: Sương Tím Ngọc Trai — Pure White Pearl Crescent Rings (Zero Duplicate Flowers) */}
      {layout === 'vn-suong-tim-oai-huong' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-[#FFFFFF] px-3 pt-3 ${bottomSafe || 'pb-3'} text-center text-[#442960]`}
        >
          <p className="relative z-10 text-[5.5px] font-semibold uppercase tracking-[0.26em] text-[#7D5AA3]">
            NGUYỆT VIÊN NGỌC TRAI
          </p>

          <div className="relative z-10 my-1 flex items-center justify-center p-2">
            <span className="pointer-events-none absolute inset-0 rounded-full border border-[#C5A9DF]/70" />
            <span className="pointer-events-none absolute inset-1 rounded-full border border-dashed border-[#A685C7]/55" />
            <div className="relative h-26 w-26 overflow-hidden rounded-full border-2 border-[#B694D6] bg-white p-1 shadow-sm">
              <img loading="lazy" decoding="async" src={photo} alt={template.name} className="h-full w-full rounded-full object-cover" />
            </div>
            <span className="pointer-events-none absolute right-0.5 top-3 h-1.5 w-1.5 rounded-full bg-[#B694D6]" />
            <span className="pointer-events-none absolute bottom-3 left-0.5 h-1.5 w-1.5 rounded-full bg-[#C5A9DF]" />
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

      {/* B5: Thanh Âm Xanh Sứ — Exclusive White Lily Watercolor & Triple-Pane Window */}
      {layout === 'vn-thanh-am-xanh-su' && (
        <div
          className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#FFFFFF] via-[#FAFDFE] to-[#F2F7FC] px-2.5 pt-2.5 ${bottomSafe || 'pb-2.5'} text-center text-[#173550]`}
        >
          <img
            loading="lazy"
            decoding="async"
            src="/images/stickers/vn-white-lily.webp"
            alt=""
            className="pointer-events-none absolute -right-4 -top-3 z-0 w-20 select-none object-contain opacity-75"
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

      {/* M1: Hoàng Gia Đỏ Rượu Vang & Vàng Kim (Metallic Gold Gradient + Layered Florals) */}
      {layout === 'vn-hoang-gia-do-ruou' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#640E1D] via-[#4C0915] to-[#34050E] px-3 pt-3 ${bottomSafe || 'pb-3'} text-center text-[#FAE8C4]`}
        >
          <div className="relative z-10 flex flex-col items-center">
            <span className="metallic-gold-frame flex h-6 w-6 items-center justify-center rounded-full p-[1px]">
              <span className="flex h-full w-full items-center justify-center rounded-full bg-[#4A0814] font-serif text-[10px] font-bold text-[#FBE6A6]">
                囍
              </span>
            </span>
            <p className="mt-1 text-[5.5px] font-bold uppercase tracking-[0.26em] text-[#F2D382]">
              ĐỎ RƯỢU VANG • ÁNH KIM
            </p>
          </div>

          <div className="relative z-10 my-1.5 w-[76%] flex-1 overflow-visible">
            <div className="metallic-gold-frame colored-shadow-wine h-full w-full rounded-t-[82px] rounded-b-lg p-[2px]">
              <div className="h-full w-full overflow-hidden rounded-t-[80px] rounded-b-[6px] bg-[#3B0610] p-0.5">
                <img
                  loading="lazy"
                  decoding="async"
                  src={photo}
                  alt={template.name}
                  className="wedding-photo-vivid h-full w-full rounded-t-[76px] rounded-b object-cover"
                />
              </div>
            </div>
            <img
              loading="lazy"
              decoding="async"
              src="/images/covers/floral-champagne-rose.webp"
              alt=""
              className="pointer-events-none absolute -left-4 top-3 z-20 w-12 select-none object-contain"
            />
            <img
              loading="lazy"
              decoding="async"
              src="/images/covers/floral-blush-peony.webp"
              alt=""
              className="pointer-events-none absolute -bottom-2 -right-2.5 z-20 w-12 rotate-[178deg] select-none object-contain"
            />
          </div>

          <div className="relative z-30">
            <p className={`metallic-gold-text-light font-serif font-semibold leading-tight ${compact ? 'text-[11px]' : 'text-[13px]'}`}>
              {groomName} &amp; {brideName}
            </p>
            <p className="mt-0.5 text-[5.5px] font-semibold uppercase tracking-[0.22em] text-[#E8C46A]">
              18 · 10 · 2026
            </p>
          </div>
        </div>
      )}

      {/* M2: Ngọc Lục Bảo & Vàng Đồng Hoàng Kim */}
      {layout === 'vn-luc-bao-vang-dong' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#114536] via-[#0C352A] to-[#08241C] px-3 pt-3 ${bottomSafe || 'pb-3'} text-center text-[#ECF4EE]`}
        >
          <div className="relative z-30">
            <p className="text-[5.5px] font-bold uppercase tracking-[0.26em] text-[#E6C175]">
              LỤC BẢO • VÀNG ĐỒNG
            </p>
            <p className={`metallic-gold-text-light mt-0.5 font-serif font-semibold leading-tight ${compact ? 'text-[11px]' : 'text-[13px]'}`}>
              {groomName} &amp; {brideName}
            </p>
          </div>

          <div className="relative z-10 my-1.5 w-[78%] flex-1 overflow-visible">
            <div className="metallic-bronze-frame colored-shadow-emerald h-full w-full rounded-2xl p-[2px]">
              <div className="h-full w-full overflow-hidden rounded-[14px] bg-[#0B2D23] p-0.5">
                <img
                  loading="lazy"
                  decoding="async"
                  src={photo}
                  alt={template.name}
                  className="wedding-photo-vivid h-full w-full rounded-xl object-cover"
                />
              </div>
            </div>
            <img
              loading="lazy"
              decoding="async"
              src="/images/covers/floral-nordic-sage.webp"
              alt=""
              className="pointer-events-none absolute -bottom-2 -right-2.5 z-20 w-12 -rotate-90 select-none object-contain"
            />
            <div className="metallic-bronze-frame absolute -bottom-2 -left-2 z-20 h-9 w-9 rounded-full p-[1.5px] shadow">
              <img
                loading="lazy"
                decoding="async"
                src={optimizeThumbUrl(template.preset.gallery?.[1] || template.previewImage)}
                alt={template.name}
                className="wedding-photo-vivid h-full w-full rounded-full object-cover"
              />
            </div>
          </div>

          <p className="relative z-10 text-[5.5px] font-semibold uppercase tracking-[0.22em] text-[#EDC478]">
            14 · 11 · 2026
          </p>
        </div>
      )}

      {/* M3: Hồng Đào Đậm & Kem Ánh Nhũ */}
      {layout === 'vn-hong-dao-anh-nhu' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#FFFBF8] via-[#FFF1EA] to-[#FCE0E4] px-3 pt-3 ${bottomSafe || 'pb-3'} text-center text-[#6B1D31]`}
        >
          <p className="relative z-30 text-[5.5px] font-bold uppercase tracking-[0.26em] text-[#B53852]">
            HỒNG ĐÀO • KEM ÁNH NHŨ
          </p>

          <div className="relative z-10 my-1.5 w-[74%] flex-1 overflow-visible">
            <div className="metallic-rosegold-frame colored-shadow-peach h-full w-full rounded-[90px] p-[2px]">
              <div className="h-full w-full overflow-hidden rounded-[88px] bg-[#FFF8F4] p-0.5">
                <img
                  loading="lazy"
                  decoding="async"
                  src={photo}
                  alt={template.name}
                  className="wedding-photo-vivid h-full w-full rounded-[84px] object-cover"
                />
              </div>
            </div>
            <img
              loading="lazy"
              decoding="async"
              src="/images/covers/floral-blush-peony.webp"
              alt=""
              className="pointer-events-none absolute -bottom-2 -left-2.5 z-20 w-12 -rotate-90 select-none object-contain"
            />
            <img
              loading="lazy"
              decoding="async"
              src="/images/covers/floral-champagne-rose.webp"
              alt=""
              className="pointer-events-none absolute -right-2.5 top-2.5 z-20 w-11 rotate-[90deg] select-none object-contain"
            />
          </div>

          <div className="relative z-30">
            <p className={`metallic-rosegold-text font-serif font-semibold leading-tight ${compact ? 'text-[11px]' : 'text-[13px]'}`}>
              {groomName} &amp; {brideName}
            </p>
            <p className="mt-0.5 text-[5.5px] font-semibold uppercase tracking-[0.22em] text-[#B53852]">
              06 · 12 · 2026
            </p>
          </div>
        </div>
      )}

      {/* Y1: Hiện Đại 01 — Ký Ức Phim Nhựa 35mm (Modern Youth Editorial) */}
      {layout === 'vn-hien-dai-ky-uc-film' && (
        <div
          className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#F7F4EE] px-4 py-3.5 text-[#1C1B19] ${bottomSafe || ''}`}
        >
          {/* Left & Right 35mm Film Sprocket Rails */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
            fill="none"
          >
            <defs>
              <pattern id="cover-film-rail" width="12" height="18" patternUnits="userSpaceOnUse">
                <rect x="3" y="4" width="5" height="8" rx="1" stroke="#B88469" strokeWidth="0.7" fill="#B88469" fillOpacity="0.14" />
              </pattern>
            </defs>
            <rect x="2" y="0" width="12" height="100%" fill="url(#cover-film-rail)" />
            <rect x="calc(100% - 14px)" y="0" width="12" height="100%" fill="url(#cover-film-rail)" />
          </svg>

          <div className="relative z-10 flex items-center justify-between border-y border-[#1C1B19]/15 py-1 font-mono text-[5.5px] font-bold uppercase tracking-[0.2em] text-[#73685E]">
            <span>ISSUE 01</span>
            <span className="text-[#C85A3A]">35MM FILM</span>
            <span>2027</span>
          </div>

          <div className="relative z-10 my-1.5 rounded-[7px] bg-[#1C1B19] p-1.5 shadow-md">
            <div className="mb-1 flex items-center justify-between px-0.5 font-mono text-[5px] tracking-[0.18em] text-[#E6B89C]/80">
              <span>◀ 24A</span>
              <span>KODAK LOVE</span>
              <span>25 ▶</span>
            </div>
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[3px]">
              <img
                src={template.previewImage}
                alt={template.name}
                loading="lazy"
                decoding="async"
                className="wedding-photo-vivid h-full w-full object-cover object-top"
              />
              <span className="absolute bottom-1.5 right-1.5 rounded bg-black/60 px-1.5 py-0.5 font-mono text-[5.5px] text-[#F5C5A3]">
                18.04.27
              </span>
            </div>
          </div>

          <div className="relative z-10 text-center">
            <p
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className={`font-semibold leading-none text-[#1C1B19] ${compact ? 'text-[13px]' : 'text-[15.5px]'}`}
            >
              {groomName}{' '}
              <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#C85A3A] font-sans text-[7px] italic text-white">
                &amp;
              </span>{' '}
              {brideName}
            </p>
            <p className="mt-1 font-mono text-[5.5px] font-semibold uppercase tracking-[0.22em] text-[#C85A3A]">
              18 · 04 · 2027 — SAIGON
            </p>
          </div>
        </div>
      )}

      {/* Y2: Hiện Đại 02 — Bờ Biển Xanh Mát (Modern Youth Editorial) */}
      {layout === 'vn-hien-dai-bo-bien-xanh' && (
        <div
          className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#F9FBFE] px-3.5 py-3.5 text-[#0F234A] ${bottomSafe || ''}`}
        >
          {/* Architectural Coastal Wave Contours & Dot-Grid */}
          <svg
            aria-hidden="true"
            viewBox="0 0 240 360"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
            fill="none"
          >
            <defs>
              <pattern id="cover-coastal-dots" width="14" height="14" patternUnits="userSpaceOnUse">
                <circle cx="7" cy="7" r="0.65" fill="#6B97E8" fillOpacity="0.4" />
              </pattern>
            </defs>
            <rect width="240" height="360" fill="url(#cover-coastal-dots)" />
            <path d="M-10 72 C60 50, 120 94, 180 62 S230 82, 250 66" stroke="#6B97E8" strokeWidth="1" strokeOpacity="0.55" />
            <path d="M-10 296 C60 274, 120 318, 180 286 S230 306, 250 290" stroke="#6B97E8" strokeWidth="1" strokeOpacity="0.55" />
          </svg>

          <div className="relative z-10 flex items-center justify-between border-y border-[#1E4DB7]/20 py-1 font-mono text-[5.5px] font-bold uppercase tracking-[0.2em] text-[#5C739C]">
            <span>ISSUE 02</span>
            <span className="text-[#1E4DB7]">COASTAL</span>
            <span>2027</span>
          </div>

          <div className="relative z-10 my-1.5 rounded-[12px] border border-[#BFDBFE] bg-white p-1.5 shadow-[0_14px_28px_-14px_rgba(30,77,183,0.32)]">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[8px]">
              <img
                src={template.previewImage}
                alt={template.name}
                loading="lazy"
                decoding="async"
                className="wedding-photo-vivid h-full w-full object-cover object-top"
              />
              <span className="absolute left-1.5 top-1.5 rounded-full bg-white/90 px-2 py-0.5 font-mono text-[5px] font-bold uppercase tracking-[0.16em] text-[#1E4DB7]">
                GATE 01A
              </span>
            </div>
          </div>

          <div className="relative z-10 text-center">
            <p
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className={`font-semibold leading-none text-[#0F234A] ${compact ? 'text-[13px]' : 'text-[15.5px]'}`}
            >
              {groomName}{' '}
              <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#1E4DB7] font-sans text-[7px] italic text-white">
                &amp;
              </span>{' '}
              {brideName}
            </p>
            <p className="mt-1 font-mono text-[5.5px] font-semibold uppercase tracking-[0.22em] text-[#1E4DB7]">
              22 · 05 · 2027 — DANANG
            </p>
          </div>
        </div>
      )}

      {/* Y3: Hiện Đại 03 — Đĩa Than Tình Yêu (Modern Youth Editorial) */}
      {layout === 'vn-hien-dai-dia-than-tinh-yeu' && (
        <div
          className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#F8F7FC] px-3.5 py-3.5 text-[#1E1B2E] ${bottomSafe || ''}`}
        >
          {/* Concentric Vinyl Grooves & Swiss Micro-Grid */}
          <svg
            aria-hidden="true"
            viewBox="0 0 240 360"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
            fill="none"
          >
            <defs>
              <pattern id="cover-vinyl-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M24 0 H0 V24" stroke="#9486C4" strokeWidth="0.4" strokeOpacity="0.35" />
              </pattern>
            </defs>
            <rect width="240" height="360" fill="url(#cover-vinyl-grid)" />
            {[36, 54, 72, 90].map((r, i) => (
              <circle key={i} cx="210" cy="84" r={r} stroke="#9486C4" strokeWidth="0.7" strokeOpacity={0.5 - i * 0.08} />
            ))}
          </svg>

          <div className="relative z-10 flex items-center justify-between border-y border-[#6B5CA5]/22 py-1 font-mono text-[5.5px] font-bold uppercase tracking-[0.2em] text-[#6D6785]">
            <span>ISSUE 03</span>
            <span className="text-[#6B5CA5]">VINYL LP</span>
            <span>SIDE A</span>
          </div>

          {/* Square Album Sleeve + Peeking Black Vinyl Disc */}
          <div className="relative z-10 my-2 flex items-center justify-center pr-5">
            <div
              aria-hidden="true"
              style={{
                background:
                  'repeating-radial-gradient(circle at 50% 50%, #161422 0px, #161422 1.5px, #27223B 2.5px, #14121F 4px)',
              }}
              className="pointer-events-none absolute right-0.5 top-1/2 flex aspect-square w-[64%] -translate-y-1/2 items-center justify-center rounded-full shadow-md"
            >
              <div className="flex h-[34%] w-[34%] items-center justify-center rounded-full bg-gradient-to-br from-[#9D8FD1] to-[#5B4C94]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#161422]" />
              </div>
            </div>
            <div className="relative z-10 w-[82%] rounded-[9px] border border-[#D4CEE8] bg-white p-1.5 shadow-[0_14px_26px_-12px_rgba(30,27,46,0.34)]">
              <div className="relative aspect-square w-full overflow-hidden rounded-[6px]">
                <img
                  src={template.previewImage}
                  alt={template.name}
                  loading="lazy"
                  decoding="async"
                  className="wedding-photo-vivid h-full w-full object-cover object-top"
                />
                <span className="absolute bottom-1 left-1 rounded-full bg-[#1E1B2E]/80 px-1.5 py-0.5 font-mono text-[4.5px] font-bold uppercase tracking-[0.16em] text-[#E6E0FA]">
                  33 RPM
                </span>
              </div>
            </div>
          </div>

          <div className="relative z-10 text-center">
            <p
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className={`font-semibold leading-none text-[#1E1B2E] ${compact ? 'text-[13px]' : 'text-[15.5px]'}`}
            >
              {groomName}{' '}
              <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#6B5CA5] font-sans text-[7px] italic text-white">
                &amp;
              </span>{' '}
              {brideName}
            </p>
            <p className="mt-1 font-mono text-[5.5px] font-semibold uppercase tracking-[0.22em] text-[#6B5CA5]">
              12 · 06 · 2027 — HANOI
            </p>
          </div>
        </div>
      )}

      {/* ART-3 (T2T-016): Đôi Thiên Nga — Khung Rococo Vườn Hồng */}
      {layout === 'vn-doi-thien-nga-rococo' && (
        <div className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden ${bottomSafe || ''}`}>
          <img
            loading="lazy"
            decoding="async"
            src="/images/backgrounds/bg-swan-rococo.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-fill"
          />
          <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-[12%] pb-[13%] pt-[20%] text-center text-[#42342A]">
            <span className="text-[5px] font-bold uppercase tracking-[0.26em] text-[#9E7940]">
              LỄ THÀNH HÔN
            </span>
            <p
              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              className={`mt-1 italic font-medium leading-tight text-[#42342A] ${compact ? 'text-[12px]' : 'text-[14.5px]'}`}
            >
              {groomName} &amp; {brideName}
            </p>
            <div className="my-2 aspect-[3/3.8] w-[58%] overflow-hidden rounded-[999px] border border-[#C9A96E] bg-white/80 p-0.5 shadow-sm">
              <img
                loading="lazy"
                decoding="async"
                src={photo}
                alt={template.name}
                className="wedding-photo-vivid h-full w-full rounded-[999px] object-cover object-top"
              />
            </div>
            <p className="font-serif text-[8.5px] font-semibold tracking-[0.18em] text-[#9E7940]">
              07 · 11 · 2027
            </p>
          </div>
        </div>
      )}

      {/* ART-9: Lụa Trắng Hoa Bi — Dấu Sáp Hoàng Kim */}
      {layout === 'vn-lua-trang-hoa-bi' && (
        <div className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden ${bottomSafe || ''}`}>
          <img
            loading="lazy"
            decoding="async"
            src="/images/backgrounds/bg-silk-wax-seal.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-fill"
          />
          <div className="relative z-10 flex h-full w-full flex-col items-center justify-center pl-[25%] pr-[12%] py-[16%] text-center text-[#3A2E23]">
            <span className="text-[4.6px] font-bold uppercase tracking-[0.22em] text-[#8B6A37]">
              TRÂN TRỌNG KÍNH MỜI
            </span>
            <div className="my-1.5 aspect-[3/3.8] w-[72%] overflow-hidden rounded-[3px] border border-[#C5A059] bg-[#FFFDF8]/90 p-0.5 shadow-sm">
              <img
                loading="lazy"
                decoding="async"
                src={photo}
                alt={template.name}
                className="wedding-photo-vivid h-full w-full rounded-[1.5px] object-cover object-top"
              />
            </div>
            <p
              style={{ fontFamily: '"Great Vibes", cursive' }}
              className={`leading-tight text-[#3A2E23] ${compact ? 'text-[14px]' : 'text-[17px]'}`}
            >
              {groomName} &amp; {brideName}
            </p>
            <p className="mt-0.5 font-serif text-[8px] font-semibold tracking-[0.14em] text-[#8B6A37]">
              08 · 01 · 2028
            </p>
          </div>
        </div>
      )}

      {/* FLAT-LAY COUTURE: Thiệp Giấy Lụa Ngọc Trai — Exact Proportional Flat-Lay Miniature (Zero Edge Clipping) */}
      {layout === 'vn-thiep-giay-lua-ngoc-trai' && (
        <div
          style={{
            backgroundColor: '#F7F5F2',
            backgroundImage:
              'radial-gradient(rgba(165,152,135,0.1) 0.7px, transparent 0.7px), radial-gradient(rgba(255,255,255,0.7) 0.7px, #F7F5F2 0.7px)',
            backgroundSize: '14px 14px',
            backgroundPosition: '0 0, 7px 7px',
            fontFamily: '"Montserrat", "Be Vietnam Pro", sans-serif',
          }}
          className="relative h-full w-full overflow-hidden text-[#24211E]"
        >
          {/* 1. Top Open White Envelope with Botanical Watercolor Liner + Peeking Polaroid (z-10, BEHIND Main Arch) */}
          <div className="pointer-events-none absolute left-[6%] top-[6%] z-10 h-[29%] w-[82%]">
            {/* Pointed Open V-Flap */}
            <div className="relative h-[48%] w-full">
              <div
                className="absolute inset-0 bg-white shadow-xs"
                style={{ clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)' }}
              />
              <div
                className="absolute inset-x-[3%] bottom-0 top-[7%] overflow-hidden"
                style={{ clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)' }}
              >
                <FloralEnvelopeLinerPattern />
              </div>
            </div>
            {/* Envelope Pocket + Peeking Bridal Polaroid 1 (raised so both couple faces show cleanly!) */}
            <div className="relative -mt-px h-[52%] w-full bg-gradient-to-b from-[#FAF8F5] to-[#F1EDE6] shadow-[0_8px_18px_-8px_rgba(36,30,24,0.18)]">
              <div className="absolute -top-[58%] left-[7%] z-10 w-[44%] -rotate-[6deg] bg-white p-[2.4%] pb-[6.5%] shadow-[0_6px_14px_rgba(34,28,22,0.18)]">
                <div className="aspect-[4/3.5] w-full overflow-hidden bg-[#EAE5DD]">
                  <img
                    loading="lazy"
                    decoding="async"
                    src={photo}
                    alt={template.name}
                    className="h-full w-full object-cover object-[50%_20%]"
                  />
                </div>
              </div>
              <div
                className="absolute inset-0 z-20 bg-gradient-to-br from-[#FFFFFF] via-[#FAF8F4] to-[#F1EDE6]"
                style={{ clipPath: 'polygon(0 0, 56% 52%, 100% 24%, 100% 100%, 0 100%)' }}
              />
            </div>
          </div>

          {/* 2. Top-Right Oval Ivory Tag + Gold Silk Tassel (z-30, safely inside right margin) */}
          <div className="pointer-events-none absolute right-[4%] top-[13%] z-30 w-[33%] rotate-[8deg]">
            <div className="relative flex aspect-[0.76/1] flex-col items-center justify-center rounded-full bg-[#F4F1EA] px-1.5 text-center shadow-[0_10px_20px_-6px_rgba(36,30,24,0.22)]">
              <div className="absolute inset-[4px] rounded-full border border-white/95" />
              <span className={`${compact ? 'text-[3.2px]' : 'text-[4.6px]'} uppercase tracking-[0.16em] text-[#322D28]`}>
                BÊN NHAU LÀ
              </span>
              <span
                style={{ fontFamily: '"Alex Brush", "Great Vibes", cursive' }}
                className={`${compact ? 'text-[9.5px]' : 'text-[14px]'} leading-none text-[#1E1C1A]`}
              >
                hạnh phúc
              </span>
              <span className={`${compact ? 'text-[3.2px]' : 'text-[4.6px]'} uppercase tracking-[0.16em] text-[#322D28]`}>
                TRỌN VẸN
              </span>
              <div className="absolute -bottom-[34%] left-1/2 -translate-x-1/2 -rotate-[8deg]">
                <GoldSilkTassel className={compact ? 'h-6 w-2.5' : 'h-10 w-3.5'} />
              </div>
            </div>
          </div>

          {/* 3. Upper-Right Tilted Polaroid (z-10, 100% inside right edge — ZERO corner clipping!) */}
          <div className="pointer-events-none absolute right-[4%] top-[33%] z-10 w-[36%] rotate-[11deg]">
            <div className="bg-white p-[4.5%] pb-[13%] shadow-[0_10px_22px_-6px_rgba(34,28,22,0.2)]">
              <div className="aspect-[4/3.6] w-full overflow-hidden bg-[#EAE5DD]">
                <img
                  loading="lazy"
                  decoding="async"
                  src={template.preset.gallery?.[1] || '/images/vn-wedding/couple-garden-sunlight.webp'}
                  alt=""
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>
          </div>

          {/* 4. Tall Main Arched White Debossed Invitation Card (z-20, IN FRONT of envelope & upper Polaroid!) */}
          <div className="pointer-events-none absolute left-[4.5%] top-[28%] z-20 flex h-[49%] w-[60%] flex-col items-center rounded-t-[120px] bg-[#FFFFFF] px-2 pt-[12%] text-center shadow-[0_16px_34px_-10px_rgba(36,30,24,0.2),0_3px_8px_rgba(36,30,24,0.06)]">
            {/* Embossed Recessed Inner Arch Frame */}
            <div className="absolute inset-[5px] rounded-t-[115px] border border-[#EAE5DC]" />

            {/* Haute Couture White Rose, Calla Lily & Trailing Olive Amaranthus Bouquet (cleanly inside left edge!) */}
            <img
              loading="lazy"
              decoding="async"
              src="/images/covers/couture-white-rose-bouquet.webp"
              alt=""
              aria-hidden="true"
              className="absolute -left-[9%] -top-[10%] z-20 w-[50%] -scale-x-100 rotate-[-4deg] object-contain drop-shadow-[0_8px_14px_rgba(32,26,20,0.2)]"
            />

            <span
              className={`relative z-10 uppercase tracking-[0.18em] text-[#3C3630] ${
                compact ? 'text-[3.8px]' : 'text-[5.5px]'
              }`}
            >
              LỄ THÀNH HÔN CỦA
            </span>

            <div className="relative z-10 mt-[4.5%] flex flex-col items-center leading-[0.92] text-[#1D1B19]">
              <span
                style={{ fontFamily: '"Alex Brush", "Great Vibes", cursive' }}
                className={`whitespace-nowrap ${compact ? 'text-[14px]' : 'text-[22px]'}`}
              >
                {groomName}
              </span>
              <span
                style={{ fontFamily: '"Alex Brush", "Great Vibes", cursive' }}
                className={`text-[#3C3630] ${compact ? 'text-[9.5px]' : 'text-[14px]'}`}
              >
                và
              </span>
              <span
                style={{ fontFamily: '"Alex Brush", "Great Vibes", cursive' }}
                className={`whitespace-nowrap ${compact ? 'text-[14px]' : 'text-[22px]'}`}
              >
                {brideName}
              </span>
            </div>

            <div className="relative z-10 mt-[7%] space-y-0.5">
              <p
                className={`font-normal uppercase tracking-[0.16em] text-[#262320] ${
                  compact ? 'text-[4.2px]' : 'text-[6.5px]'
                }`}
              >
                08 THÁNG 08, 2027
              </p>
              <p
                className={`font-light uppercase tracking-[0.16em] text-[#5B534A] ${
                  compact ? 'text-[3.8px]' : 'text-[5.5px]'
                }`}
              >
                VÀO LÚC 15:30
              </p>
            </div>

            <p
              className={`relative z-10 mt-[5.5%] max-w-[90%] uppercase leading-[1.45] tracking-[0.12em] text-[#4A443E] ${
                compact ? 'text-[3.3px]' : 'text-[4.8px]'
              }`}
            >
              ROSEWOOD PAVILION
              <br />
              THẢO ĐIỀN, TP. HCM
            </p>
          </div>

          {/* 5. Delicate White Jasmine Sprig between Polaroids */}
          <div className="pointer-events-none absolute right-[4%] top-[49.5%] z-30">
            <WhiteJasmineSprig className={compact ? 'w-5' : 'w-8'} />
          </div>

          {/* 6. Lower-Right Tilted Polaroid (100% inside right edge — all 4 white borders intact!) */}
          <div className="pointer-events-none absolute right-[4.5%] top-[55.5%] z-30 w-[36%] -rotate-[9deg]">
            <div className="bg-white p-[4.5%] pb-[13%] shadow-[0_14px_26px_-8px_rgba(34,28,22,0.24)]">
              <div className="aspect-[4/3.6] w-full overflow-hidden bg-[#EAE5DD]">
                <img
                  loading="lazy"
                  decoding="async"
                  src={template.preset.gallery?.[3] || '/images/vn-wedding/couple-dalat-pine.webp'}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 7. Flowing Ivory Silk Satin Ribbon sweeping across lower flat-lay */}
          <div className="pointer-events-none absolute bottom-[8%] right-[7%] z-20 w-[60%]">
            <IvorySilkRibbonDivider className="w-full -rotate-[12deg]" withBlossom />
          </div>

          {/* 8. Bottom-Left Oval Ivory Tag (positioned cleanly above hover CTA zone) */}
          <div className="pointer-events-none absolute bottom-[8%] left-[7.5%] z-30 w-[30%] -rotate-[4deg]">
            <div className="relative flex aspect-[0.76/1] flex-col items-center justify-center rounded-full bg-[#F4F1EA] px-1.5 text-center shadow-[0_12px_22px_-6px_rgba(36,30,24,0.22)]">
              <div className="absolute inset-[4px] rounded-full border border-white/95" />
              <span className={`${compact ? 'text-[3px]' : 'text-[4.4px]'} uppercase tracking-[0.14em] text-[#322D28]`}>
                CÙNG ĐÓN CHÀO
              </span>
              <span
                style={{ fontFamily: '"Alex Brush", "Great Vibes", cursive' }}
                className={`${compact ? 'text-[9px]' : 'text-[13.5px]'} leading-none text-[#1E1C1A]`}
              >
                khởi đầu
              </span>
              <span className={`${compact ? 'text-[3px]' : 'text-[4.4px]'} uppercase tracking-[0.14em] text-[#322D28]`}>
                CỦA MÃI MÃI
              </span>
            </div>
          </div>

          {/* 9. Embossed Matte Pearl-Ivory Botanical Wax Seal */}
          <div className="pointer-events-none absolute bottom-[6%] right-[7%] z-30">
            <PearlWaxSeal className={compact ? 'h-5 w-5' : 'h-9 w-9'} />
          </div>
        </div>
      )}

      {/* T2T-020. Phong Bì Ô-Liu & Đĩa Than — Botanical Vinyl (Bán lẻ 139K) */}
      {layout === 'vn-thiep-olive-dia-than' && (
        <div
          style={{
            background: 'linear-gradient(180deg, #FCF9F3 0%, #F7F1E5 100%)',
          }}
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-2.5 pt-6 ${
            bottomSafe || 'pb-3.5'
          } text-center`}
        >
          {/* Subtle cotton paper dot-grain */}
          <div
            aria-hidden="true"
            className="physical-paper-grain pointer-events-none absolute inset-0 opacity-85"
          />

          {/* Opened Olive Envelope Assembly with 2 Polaroids + Vinyl Record + Visible Torn Save The Date Note */}
          <div className="relative z-10 mt-1 w-[86%] pt-[30%]">
            {/* Top Opened Olive Triangular Flap */}
            <div
              aria-hidden="true"
              style={{
                clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
                background: 'linear-gradient(180deg, #3D502E 0%, #4E653C 82%, #354727 100%)',
              }}
              className="pointer-events-none absolute inset-x-0 top-0 h-[38%]"
            />

            {/* Peeking Black Vinyl Disc on Right */}
            <div
              style={{
                background:
                  'repeating-radial-gradient(circle at 50% 50%, #141414 0px, #141414 1.5px, #2A2A2A 2px, #121212 3.2px)',
              }}
              className="pointer-events-none absolute right-[-2%] top-[10%] z-[5] flex aspect-square w-[34%] items-center justify-center rounded-full border border-[#3B3B3B] shadow-md"
            >
              <div className="h-[38%] w-[38%] overflow-hidden rounded-full border border-[#E0C89B]">
                <img
                  loading="lazy"
                  decoding="async"
                  src={photo}
                  alt=""
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>

            {/* 2 Angled Polaroids Rising Inside Envelope */}
            <div className="relative z-10 -mt-[22%] flex items-end justify-center px-[7%]">
              <div className="w-[48%] -rotate-[7deg] bg-white p-[3%] pb-[9%] shadow-md">
                <div className="aspect-[3/3.3] w-full overflow-hidden bg-[#EAE5DC]">
                  <img
                    loading="lazy"
                    decoding="async"
                    src={template.preset.groom?.avatarUrl || '/images/vn-wedding/groom-vest-ivory.webp'}
                    alt=""
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </div>
              <div className="-ml-[6%] w-[48%] rotate-[7deg] bg-white p-[3%] pb-[9%] shadow-md">
                <div className="aspect-[3/3.3] w-full overflow-hidden bg-[#EAE5DC]">
                  <img
                    loading="lazy"
                    decoding="async"
                    src={template.preset.bride?.avatarUrl || '/images/vn-wedding/bride-gown-classic.webp'}
                    alt=""
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </div>
            </div>

            {/* Torn-Paper Save The Date Slip (Cleanly visible overlapping lower Polaroids & pocket rim!) */}
            <div
              style={{
                background: 'linear-gradient(175deg, #FFFDF8 0%, #F4ECE0 100%)',
                boxShadow: '0 6px 14px -4px rgba(38, 32, 20, 0.26)',
              }}
              className="relative z-20 mx-auto -mt-[14%] w-[82%] -rotate-[6deg] rounded-[2px] px-1.5 py-1 text-center"
            >
              <p
                style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                className={`font-semibold uppercase tracking-[0.16em] text-[#5B4F3B] ${
                  compact ? 'text-[5.5px]' : 'text-[8px]'
                }`}
              >
                SAVE THE DATE
              </p>
              <p
                style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                className={`font-bold leading-tight tracking-[0.12em] text-[#3F4F31] ${
                  compact ? 'text-[6.5px]' : 'text-[9.5px]'
                }`}
              >
                19.07.2026
              </p>
            </div>

            {/* Front Moss-Olive Pocket + Antique Bronze Wax Seal */}
            <div
              style={{
                background: 'linear-gradient(155deg, #4E653C 0%, #415531 60%, #344726 100%)',
              }}
              className="relative z-30 -mt-[5%] flex aspect-[2.35/1] w-full items-center justify-center overflow-hidden rounded-b-[4px] shadow-[0_12px_22px_-8px_rgba(32,44,22,0.45)]"
            >
              <svg viewBox="0 0 220 94" className="pointer-events-none absolute inset-0 h-full w-full">
                <polygon points="0,0 110,56 0,94" fill="#526940" />
                <polygon points="220,0 110,56 220,94" fill="#465C36" />
                <polygon points="0,94 110,40 220,94" fill="#587045" />
              </svg>
              <div
                style={{
                  background:
                    'radial-gradient(circle at 32% 28%, #E5C282 0%, #B78942 45%, #734E1D 100%)',
                }}
                className={`relative z-10 flex items-center justify-center rounded-full border border-[#F5DDA9]/70 font-serif italic text-[#FFF4DA] shadow-md ${
                  compact ? 'h-5 w-5 text-[5.5px]' : 'h-7 w-7 text-[8.5px]'
                }`}
              >
                {groomName.charAt(0)}&amp;{brideName.charAt(0)}
              </div>
            </div>
          </div>

          {/* Lower Calligraphy Couple Names & Olive Vinyl Badge */}
          <div className="relative z-10 mt-1 flex flex-col items-center">
            <p
              style={{ fontFamily: '"Great Vibes", cursive' }}
              className={`leading-tight text-[#2E3826] ${compact ? 'text-[13px]' : 'text-[19px]'}`}
            >
              {groomName} – {brideName}
            </p>
            <p
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className={`font-semibold tracking-[0.14em] text-[#4B5E3A] ${
                compact ? 'text-[7px]' : 'text-[10px]'
              }`}
            >
              19.07.2026
            </p>
            <span
              className={`mt-1 inline-flex items-center rounded-full bg-[#465B36] px-2.5 py-0.5 font-serif italic text-[#FAF6EE] shadow-xs ${
                compact ? 'text-[5.5px]' : 'text-[8px]'
              }`}
            >
              Thiệp Mời Cưới • Đĩa Than
            </span>
          </div>
        </div>
      )}

      {/* T2T-001 VIP: Sculptural Dark Velvet Luxury — Hộp Nhẫn Nhung Đỏ 3D */}
      {layout === 'vn-nhung-do-hop-nhan-3d' && (
        <div
          style={{
            background: 'radial-gradient(ellipse at 50% 24%, #4A1220 0%, #260910 74%, #18050A 100%)',
          }}
          className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-3 py-3 text-center text-[#F4ECE1]"
        >
          {/* Gold Hairline Inner Perimeter */}
          <div className="pointer-events-none absolute inset-2 rounded-[12px] border border-[#D4AF6A]/40" />

          {/* Top Eyebrow */}
          <div className="relative z-10 mt-1 flex flex-col items-center">
            <p
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className={`font-semibold uppercase tracking-[0.26em] text-[#D4AF6A] ${
                compact ? 'text-[5.5px]' : 'text-[7.5px]'
              }`}
            >
              LỄ THÀNH HÔN • DARK VELVET
            </p>
          </div>

          {/* Center Double-Hairline Gold Arch Portrait + Mini Solitaire Ring Seal */}
          <div className="relative z-10 my-1 flex w-[78%] flex-col items-center">
            <div className="relative w-full rounded-t-[999px] rounded-b-[10px] border border-[#D4AF6A]/85 bg-black/25 p-1 shadow-[0_14px_30px_-10px_rgba(0,0,0,0.7)]">
              <div className="relative aspect-[3/3.8] w-full overflow-hidden rounded-t-[999px] rounded-b-[7px] border border-[#D4AF6A]/45 bg-[#22070E]">
                <img
                  loading="lazy"
                  decoding="async"
                  src={template.previewImage || '/images/vn-wedding/couple-aodai-red.webp'}
                  alt=""
                  className="h-full w-full object-cover object-top"
                />
                <div
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(24,5,10,0) 52%, rgba(24,5,10,0.75) 100%)',
                  }}
                  className="absolute inset-0"
                />
                <div className="absolute inset-x-1 bottom-2 text-center">
                  <p
                    style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                    className={`font-semibold leading-tight text-[#F4ECE1] ${
                      compact ? 'text-[10px]' : 'text-[14px]'
                    }`}
                  >
                    {groomName}{' '}
                    <span
                      style={{ fontFamily: '"Dancing Script", cursive' }}
                      className="text-[#D4AF6A]"
                    >
                      &amp;
                    </span>{' '}
                    {brideName}
                  </p>
                </div>
              </div>

              {/* Mini 3D Ring Box Emblem Overlapping Arch Base */}
              <div
                style={{
                  background: 'linear-gradient(145deg, #5E182A 0%, #2D0812 100%)',
                  boxShadow: '0 6px 14px rgba(0,0,0,0.65)',
                }}
                className={`absolute -bottom-3 left-1/2 flex -translate-x-1/2 items-center justify-center rounded-lg border border-[#D4AF6A]/85 ${
                  compact ? 'h-5 w-6' : 'h-7 w-8'
                }`}
              >
                <svg viewBox="0 0 28 28" fill="none" className="h-4 w-4" aria-hidden="true">
                  <circle cx="14" cy="17" r="6.5" stroke="#F1D69C" strokeWidth="1.9" />
                  <polygon points="14,5 17.5,8.5 16,12 12,12 10.5,8.5" fill="#FFFFFF" />
                </svg>
              </div>
            </div>

            {/* Miniature Warm Cream Stationery Card Peek */}
            <div className="mt-4 w-[90%] rounded-[8px] border border-[#D4AF6A]/55 bg-[#F4ECE1] px-2 py-1 text-center shadow-sm">
              <p
                style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                className={`font-bold uppercase tracking-[0.16em] text-[#2B1D1B] ${
                  compact ? 'text-[5.5px]' : 'text-[8px]'
                }`}
              >
                20 . 12 . 2026
              </p>
            </div>
          </div>

          {/* Bottom Signature Pill */}
          <div className="relative z-10 flex flex-col items-center">
            <span
              style={{
                background: 'linear-gradient(135deg, #F1D69C 0%, #D4AF6A 55%, #B89352 100%)',
              }}
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-semibold text-[#251314] shadow-xs ${
                compact ? 'text-[5.5px]' : 'text-[8px]'
              }`}
            >
              Hộp Nhẫn Nhung 3D • VIP
            </span>
          </div>
        </div>
      )}

      {/* VIP Độc Quyền: Vườn Hồng Nắng Mai — Sunlit Garden Gazebo Editorial */}
      {layout === 'vn-vuon-hong-nang-mai' && (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#FAF6EF] text-center text-[#4A3828]">
          {/* Full-Bleed Sunlit Garden Gazebo Portrait */}
          <img
            loading="lazy"
            decoding="async"
            src={template.previewImage || '/images/vn-wedding/sunlit-garden-gazebo-hero.jpg'}
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            style={{
              background:
                'linear-gradient(180deg, rgba(250,246,239,0.94) 0%, rgba(250,246,239,0.72) 24%, rgba(250,246,239,0) 48%)',
            }}
            className="pointer-events-none absolute inset-x-0 top-0 h-[48%]"
          />
          <div
            style={{
              background:
                'linear-gradient(0deg, #FAF6EF 0%, rgba(250,246,239,0.94) 30%, rgba(250,246,239,0) 72%)',
            }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[40%]"
          />
          {/* Hairline Editorial Border */}
          <div className="pointer-events-none absolute inset-1.5 border border-[#9B8366]/45" />

          {/* Top Twin Hearts + Title + Signature Calligraphy */}
          <div className="relative z-10 flex flex-col items-center px-2 pt-2.5">
            <svg viewBox="0 0 64 42" fill="none" className={compact ? 'h-3 w-5' : 'h-4 w-6'} aria-hidden="true">
              <path
                d="M24.5 34.5 C24.5 34.5 11.5 25.5 11.5 16.8 C11.5 12.2 15.1 9 19.3 9 C22 9 24.3 10.6 25.4 12.9 C26.6 10.4 29 8.8 31.8 8.8 C36 8.8 39.2 12 39.2 16.5 C39.2 25 24.5 34.5 24.5 34.5 Z"
                stroke="#6C553E"
                strokeWidth="2"
              />
              <path
                d="M39.5 28.5 C39.5 28.5 51.5 20.5 51.5 13 C51.5 9.1 48.5 6.4 45 6.4 C42.6 6.4 40.6 7.8 39.6 9.8"
                stroke="#856B50"
                strokeWidth="1.8"
              />
            </svg>
            <p
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className={`mt-0.5 font-semibold uppercase tracking-[0.22em] text-[#5C4A38] ${
                compact ? 'text-[5px]' : 'text-[6.5px]'
              }`}
            >
              LỄ THÀNH HÔN
            </p>
            <p
              style={{ fontFamily: '"Dancing Script", cursive' }}
              className={`leading-[1.08] text-[#4A3625] ${
                compact ? 'text-[14px]' : 'text-[19px]'
              }`}
            >
              {groomName} ♡ {brideName}
            </p>
          </div>

          {/* Bottom 3-Column Editorial Strip */}
          <div className="relative z-10 px-2 pb-2.5">
            <div className="grid grid-cols-3 items-center border-b border-[#C6B196]/60 pb-1.5 text-center">
              <div style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }} className="leading-none">
                <p className={compact ? 'text-[4.5px] uppercase text-[#76604B]' : 'text-[5.5px] uppercase text-[#76604B]'}>
                  THỨ BẢY
                </p>
                <p className={compact ? 'text-[12px] font-semibold text-[#4A3625]' : 'text-[16px] font-semibold text-[#4A3625]'}>
                  24
                </p>
                <p className={compact ? 'text-[4.5px] text-[#76604B]' : 'text-[5.5px] text-[#76604B]'}>
                  10 • 2026
                </p>
              </div>
              <div
                style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                className="border-x border-[#9A8266]/55 px-1 leading-tight"
              >
                <p className={compact ? 'text-[5px] font-semibold text-[#4A3625]' : 'text-[6.5px] font-semibold text-[#4A3625]'}>
                  16H30
                </p>
                <p className={compact ? 'mt-0.5 text-[4.5px] uppercase text-[#6A5745]' : 'mt-0.5 text-[5.5px] uppercase text-[#6A5745]'}>
                  Villa Giardino
                </p>
              </div>
              <p
                style={{ fontFamily: '"Dancing Script", cursive' }}
                className={compact ? 'px-0.5 text-[6px] leading-tight text-[#594430]' : 'px-1 text-[7.5px] leading-tight text-[#594430]'}
              >
                Sự hiện diện của bạn thật quý giá ♡
              </p>
            </div>
            <div
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className={`mt-1 flex items-center justify-around uppercase tracking-[0.1em] text-[#6B5642] ${
                compact ? 'text-[4.5px]' : 'text-[5.5px]'
              }`}
            >
              <span>Trang phục</span>
              <span>•</span>
              <span>Mừng cưới</span>
              <span>•</span>
              <span>Xác nhận</span>
            </div>
          </div>
        </div>
      )}

      {/* T2T-001 (MIỄN PHÍ — ĐỘC BẢN MỚI): Thạch Anh & Ngọc Trai — Cẩm Thạch Liền Khối */}
      {layout === 'vn-thach-anh-ngoc-trai-cam-thach' && (
        <div
          style={{
            backgroundColor: '#F2F0E8',
            backgroundImage: "url('/images/vn-wedding/alabaster-marble-bg.jpg')",
            backgroundSize: 'cover',
          }}
          className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-3 py-3 text-center text-[#58613B]"
        >
          {/* Top-Left Translucent Faceted Quartz Crystal & Gold-Beaded Sprig SVG */}
          <svg
            viewBox="0 0 120 130"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute -left-2.5 -top-2 z-10 w-16 opacity-90 drop-shadow-[0_4px_8px_rgba(74,80,56,0.14)]"
          >
            <defs>
              <linearGradient id="qzPreviewFacetA" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
                <stop offset="55%" stopColor="#EDEBE2" stopOpacity="0.68" />
                <stop offset="100%" stopColor="#D6D3C4" stopOpacity="0.46" />
              </linearGradient>
              <linearGradient id="qzPreviewFacetB" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FAFAF6" stopOpacity="0.86" />
                <stop offset="100%" stopColor="#C9C7B7" stopOpacity="0.38" />
              </linearGradient>
              <radialGradient id="qzPreviewMoss" cx="40%" cy="40%" r="65%">
                <stop offset="0%" stopColor="#8A9C78" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#556649" stopOpacity="0.78" />
              </radialGradient>
            </defs>
            {/* Translucent main quartz prism */}
            <polygon
              points="10,76 38,10 58,24 46,90 16,94"
              fill="url(#qzPreviewFacetA)"
              stroke="#FFFFFF"
              strokeOpacity="0.85"
              strokeWidth="0.8"
            />
            <polygon points="38,10 58,24 43,54 25,46" fill="#FFFFFF" fillOpacity="0.52" />
            <line x1="38" y1="10" x2="31" y2="91" stroke="#FFFFFF" strokeOpacity="0.75" strokeWidth="0.7" />
            {/* Secondary side quartz point */}
            <polygon
              points="28,88 66,36 80,50 56,104 32,102"
              fill="url(#qzPreviewFacetB)"
              stroke="#FFFFFF"
              strokeOpacity="0.75"
              strokeWidth="0.7"
            />
            <line x1="66" y1="36" x2="45" y2="102" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="0.6" />
            {/* Soft organic sage-moss mineral cluster at base */}
            <path
              d="M2,88 C8,76 22,72 34,79 C43,84 46,96 39,107 C31,116 14,117 4,108 Z"
              fill="url(#qzPreviewMoss)"
            />
            <circle cx="22" cy="88" r="4" fill="#B69F66" fillOpacity="0.38" />
            <circle cx="64" cy="22" r="5.5" fill="#FFFFFF" fillOpacity="0.65" stroke="#E4E1D5" strokeWidth="0.6" />
          </svg>

          {/* Right Eucalyptus, Gold-Rimmed Sage Agate Geode & Pearls */}
          <img
            loading="lazy"
            decoding="async"
            src="/images/vn-wedding/agate-pearl-right.png"
            alt=""
            className="pointer-events-none absolute -right-2 top-0 z-10 w-28"
          />

          {/* Top SAVE THE DATE */}
          <p
            style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
            className={`relative z-20 font-medium uppercase tracking-[0.24em] text-[#73775E] ${
              compact ? 'text-[5px]' : 'text-[6.5px]'
            }`}
          >
            SAVE THE DATE
          </p>

          {/* Center Overlapping Tilted Gold-Bordered Groom & Bride Portraits */}
          <div className="relative z-20 my-1 w-full max-w-[170px]">
            <div className="flex items-start justify-between">
              <div className="ml-1 w-[49%] -rotate-[11deg] border border-[#B69F66] bg-white shadow-md">
                <div className="aspect-[3/4.1] w-full overflow-hidden">
                  <img
                    loading="lazy"
                    decoding="async"
                    src="/images/vn-wedding/groom-vest-classic.webp"
                    alt=""
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </div>
              <div className="mt-3 w-[45%] text-center">
                <p className={`italic text-[#767A62] ${compact ? 'text-[5px]' : 'text-[6px]'}`}>
                  Chú Rể
                </p>
                <p
                  style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                  className={`font-semibold uppercase text-[#58613B] ${
                    compact ? 'text-[6.5px]' : 'text-[8px]'
                  }`}
                >
                  {groomName}
                </p>
              </div>
            </div>

            <div className="-mt-5 flex items-end justify-between">
              <div className="mb-3 w-[45%] text-center">
                <p className={`italic text-[#767A62] ${compact ? 'text-[5px]' : 'text-[6px]'}`}>
                  Cô Dâu
                </p>
                <p
                  style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                  className={`font-semibold uppercase text-[#58613B] ${
                    compact ? 'text-[6.5px]' : 'text-[8px]'
                  }`}
                >
                  {brideName}
                </p>
              </div>
              <div className="z-10 mr-1 w-[50%] rotate-[10deg] border border-[#B69F66] bg-white shadow-md">
                <div className="aspect-[3/4.1] w-full overflow-hidden">
                  <img
                    loading="lazy"
                    decoding="async"
                    src="/images/vn-wedding/bride-gown-garden.webp"
                    alt=""
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Ceremony Date Summary */}
          <div className="relative z-20 flex flex-col items-center pb-0.5">
            <p
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className={`font-bold uppercase tracking-[0.1em] text-[#59623A] ${
                compact ? 'text-[5.5px]' : 'text-[7px]'
              }`}
            >
              THÔNG TIN LỄ CƯỚI
            </p>
            <div
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className="mt-0.5 flex items-center gap-1.5 text-[#5B653C]"
            >
              <span className={`font-semibold leading-none ${compact ? 'text-[13px]' : 'text-[16px]'}`}>
                29
              </span>
              <span className="h-3 w-px bg-[#757E58]" />
              <span className={`text-left leading-tight ${compact ? 'text-[4.8px]' : 'text-[5.8px]'}`}>
                THÁNG 01
                <br />
                2027
              </span>
            </div>
          </div>
        </div>
      )}

      {/* T2T-001 MỚI (MIỄN PHÍ): Hoa Hồng Đỏ Rượu — Khung Đa Giác Vàng Hồng Liền Mạch */}
      {layout === 'vn-do-ruou-khung-da-giac-hoa-hong' && (
        <div
          style={{
            backgroundColor: '#470A14',
            backgroundImage:
              'radial-gradient(ellipse at 50% 48%, rgba(126,22,42,0.34) 0%, rgba(71,10,20,0) 68%)',
          }}
          className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-3 py-4 text-center text-[#FFF9F8]"
        >
          {/* Double Intersecting 7-Faceted Rose-Gold Geometric Polygon Wireframe */}
          <svg
            viewBox="0 0 240 340"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-2 z-10 h-[calc(100%-16px)] w-[calc(100%-16px)]"
          >
            <polygon
              points="92,16 158,16 216,84 202,276 92,324 24,278 38,72"
              stroke="#E5BC9B"
              strokeWidth="1.25"
            />
            <polygon
              points="46,58 150,18 208,110 222,244 148,320 30,260 18,136"
              stroke="#D29E7C"
              strokeOpacity="0.88"
              strokeWidth="1"
            />
          </svg>

          {/* Top Metallic Rose-Gold Interlocking Wedding Rings Crest */}
          <div className="pointer-events-none absolute left-1/2 top-2.5 z-20 -translate-x-1/2 rounded-full bg-[#470A14] px-1.5">
            <svg
              viewBox="0 0 120 44"
              fill="none"
              aria-hidden="true"
              className={compact ? 'h-4 w-11' : 'h-5 w-14'}
            >
              <path d="M14 24 H35 M85 24 H106" stroke="#E5BC9B" strokeWidth="1" strokeOpacity="0.75" />
              <circle cx="53.5" cy="24" r="10.5" stroke="#E5BC9B" strokeWidth="1.6" />
              <circle cx="66.5" cy="24" r="10.5" stroke="#E5BC9B" strokeWidth="1.6" />
              <polygon points="60,5 63.5,9.5 60,13.5 56.5,9.5" stroke="#FCE6CF" strokeWidth="1.2" fill="#E5BC9B" fillOpacity="0.3" />
            </svg>
          </div>

          {/* Bottom Sculptural Ivory Calla Lily & Champagne Silk Ribbon Bouquet */}
          <img
            loading="lazy"
            decoding="async"
            src="/images/vn-wedding/burgundy-calla-bouquet.webp"
            alt=""
            className={`pointer-events-none absolute bottom-1.5 left-1/2 z-20 -translate-x-1/2 object-contain ${
              compact ? 'w-24' : 'w-36'
            }`}
          />

          {/* Center Frameless Calligraphy & Venue Info */}
          <div className={`relative z-30 flex flex-col items-center px-2 ${compact ? 'pb-5' : 'pb-9'}`}>
            <p
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className={`font-semibold uppercase tracking-[0.3em] text-[#E5BC9B] ${
                compact ? 'text-[5.5px]' : 'text-[7.5px]'
              }`}
            >
              SAVE THE DATE
            </p>

            <div
              style={{ fontFamily: '"Great Vibes", "Dancing Script", cursive' }}
              className="mt-2.5 flex flex-col items-center leading-[1.18] text-[#FFF9F8]"
            >
              <span className={compact ? 'text-[14px]' : 'text-[20px]'}>{brideName}</span>
              <span className={`text-[#E5BC9B] ${compact ? 'text-[10px]' : 'text-[14px]'}`}>
                &amp;
              </span>
              <span className={compact ? 'text-[14px]' : 'text-[20px]'}>{groomName}</span>
            </div>

            <div className="mt-3 space-y-0.5">
              <p
                className={`font-bold uppercase tracking-[0.08em] text-[#FFFDFC] ${
                  compact ? 'text-[4.8px]' : 'text-[6.2px]'
                }`}
              >
                TRỐNG ĐỒNG PALACE
              </p>
              <p
                style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                className={`font-semibold tracking-[0.12em] text-[#FFF9F8] ${
                  compact ? 'text-[7.5px]' : 'text-[10px]'
                }`}
              >
                25/04/2027
              </p>
            </div>
          </div>
        </div>
      )}

      {/* T2T-001 MỚI NHẤT (MIỄN PHÍ): Nơ Lụa Trắng & Hoa Cỏ Ép — Tối Giản Giấy Mỹ Thuật */}
      {layout === 'vn-no-lua-trang-co-hoa-toi-gian' && (
        <div
          style={{
            backgroundColor: '#ECE9E2',
            backgroundImage:
              'radial-gradient(ellipse at 50% 34%, rgba(255,254,250,0.68) 0%, rgba(236,233,226,0) 68%)',
          }}
          className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-3.5 py-4 text-center text-[#1F211E]"
        >
          {/* Top Minimalist Stationery Header */}
          <p
            style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
            className={`relative z-20 font-semibold uppercase tracking-[0.22em] text-[#2B2D28] ${
              compact ? 'text-[6px]' : 'text-[8.5px]'
            }`}
          >
            — THIỆP MỜI —
          </p>

          {/* Center Pressed Meadow Botanical Sprig & Photorealistic White Organza Ribbon Bow */}
          <div
            className={`relative z-20 flex w-full items-center justify-center ${
              compact ? 'my-0.5 h-20' : 'my-1 h-28'
            }`}
          >
            <img
              loading="lazy"
              decoding="async"
              src="/images/vn-wedding/ivory-meadow-sprig.webp"
              alt=""
              className={`pointer-events-none object-contain ${
                compact ? 'h-20 w-auto' : 'h-28 w-auto'
              }`}
            />
            <img
              loading="lazy"
              decoding="async"
              src="/images/vn-wedding/ivory-organza-bow-full.webp"
              alt=""
              className={`pointer-events-none absolute top-[47%] object-contain ${
                compact ? 'w-16' : 'w-24'
              }`}
            />
          </div>

          {/* Couple Names & Twin-Hairline Date Strip matching Reference Stationery */}
          <div className="relative z-20 flex w-full flex-col items-center">
            <p
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className={`font-semibold uppercase tracking-[0.14em] text-[#1A1C19] ${
                compact ? 'text-[8.5px]' : 'text-[11.5px]'
              }`}
            >
              {groomName.toUpperCase()} &amp; {brideName.toUpperCase()}
            </p>

            {/* Twin Hairline Horizontal Date Strip */}
            <div className="mt-1.5 w-[88%] border-y border-[#1F211E]/45 py-1">
              <div
                style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                className="flex items-center justify-center gap-1.5 text-[#1A1C19]"
              >
                <span className={compact ? 'text-[5px] tracking-[0.1em]' : 'text-[6.5px] tracking-[0.12em]'}>
                  THỨ NĂM
                </span>
                <span
                  className={`font-bold leading-none ${
                    compact ? 'text-[9px]' : 'text-[12.5px]'
                  }`}
                >
                  07.01
                </span>
                <span className={compact ? 'text-[5px] tracking-[0.08em]' : 'text-[6.5px] tracking-[0.1em]'}>
                  NĂM 2027
                </span>
              </div>
            </div>

            <p
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className={`mt-2 font-semibold uppercase tracking-[0.16em] text-[#222420] ${
                compact ? 'text-[5.5px]' : 'text-[7.2px]'
              }`}
            >
              TRÂN TRỌNG KÍNH MỜI
            </p>
            <div className="mt-1.5 w-[82%] border-b border-dotted border-[#222420]/55" />
          </div>
        </div>
      )}

      {/* T2T-002 (MIỄN PHÍ): The Wedding Post — Tờ Báo Cưới Cổ Điển & Bưu Thiếp */}
      {layout === 'vn-bao-cuoi-the-wedding-post' && (
        <div
          style={{
            backgroundColor: '#F4F1EA',
            backgroundImage:
              'radial-gradient(ellipse at 50% 18%, rgba(255,253,248,0.75) 0%, rgba(244,241,234,0) 68%)',
          }}
          className="relative flex h-full w-full flex-col justify-between overflow-hidden px-3 py-3 text-center text-[#181715]"
        >
          {/* Running Editorial Dateline + Double Newspaper Rules */}
          <div className="relative z-20 w-full">
            <div className="flex items-center justify-between text-[4.5px] font-semibold uppercase tracking-[0.14em] text-[#5B564E]">
              <span>PARK HYATT SAIGON</span>
              <span>JAN 21, 2027</span>
            </div>
            <div className="mt-0.5 h-[1px] w-full bg-[#181715]" />
            <div className="mt-[1.5px] h-[0.5px] w-full bg-[#181715]/80" />

            <p
              style={{ fontFamily: '"UnifrakturMaguntia", "Playfair Display", Georgia, serif' }}
              className={`mt-1 leading-none text-[#181715] ${
                compact ? 'text-[14px]' : 'text-[20px]'
              }`}
            >
              The Wedding Post
            </p>
            <p
              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              className={`mt-0.5 font-bold uppercase tracking-[0.16em] text-[#181715] ${
                compact ? 'text-[5.5px]' : 'text-[7.5px]'
              }`}
            >
              THE BEST DAY EVER
            </p>
            <div className="mt-1 h-[0.75px] w-full bg-[#181715]/80" />
          </div>

          {/* Center Editorial Couple Photograph with Front-Page Headline Overlay */}
          <div className="relative z-10 my-1.5 flex-1 overflow-hidden bg-[#E9E4DA]">
            <img
              loading="lazy"
              decoding="async"
              src={photo}
              alt={template.name}
              className="h-full w-full object-cover object-top"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/72 via-black/26 to-transparent px-1.5 pb-1.5 pt-5 text-center">
              <p
                style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                className={`font-bold uppercase tracking-[0.1em] text-[#FAF8F4] ${
                  compact ? 'text-[7.5px]' : 'text-[10.5px]'
                }`}
              >
                {groomName} &amp; {brideName}
              </p>
            </div>
          </div>

          {/* Photographed White Orchid Corner Accent (Upper-right edge, clear of couple names) */}
          <img
            loading="lazy"
            decoding="async"
            src="/images/vn-wedding/newspaper-orchid-blossom.webp"
            alt=""
            className={`pointer-events-none absolute -right-2 z-20 object-contain ${
              compact ? 'top-[46px] w-10' : 'top-[62px] w-14'
            }`}
          />

          {/* Bottom Editorial Caption & Mini Terracotta Postmark */}
          <div className="relative z-20 flex items-center justify-between border-t border-[#181715]/30 pt-1 text-[4.8px] font-semibold uppercase tracking-[0.14em] text-[#4C4944]">
            <span>SAVE THE DATE</span>
            <span className="text-[#8C2D2B]">★ 21.01.2027 ★</span>
          </div>
        </div>
      )}

      {/* T2T-001 MỚI NHẤT (MIỄN PHÍ): Hồng Đào Hoa Anemone — Khung Lục Giác & Lụa Đào */}
      {layout === 'vn-hong-dao-hoa-anemone-luc-giac' && (
        <div
          style={{
            backgroundColor: '#FCEAE2',
            backgroundImage: 'url("/images/vn-wedding/peach-apricot-cotton-bg.webp")',
            backgroundSize: 'cover',
            backgroundPosition: 'top center',
          }}
          className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-3 py-3 text-center text-[#3F332E]"
        >
          {/* Top-Right Crisp Champagne-Gold Starlight & Heart Filigree Icon (Zero Corner Wreath!) */}
          <svg
            viewBox="0 0 80 80"
            fill="none"
            aria-hidden="true"
            className={`pointer-events-none absolute right-1 top-1.5 z-20 opacity-90 ${
              compact ? 'h-9 w-9' : 'h-12 w-12'
            }`}
          >
            <path
              d="M46 10 L48.8 22.2 L61 25 L48.8 27.8 L46 40 L43.2 27.8 L31 25 L43.2 22.2 Z"
              fill="#E8C588"
              fillOpacity="0.48"
              stroke="#C89348"
              strokeWidth="1.2"
            />
            <path
              d="M24 16 L25.6 21.4 L31 23 L25.6 24.6 L24 30 L22.4 24.6 L17 23 L22.4 21.4 Z"
              fill="#E4A394"
              fillOpacity="0.55"
            />
            <path
              d="M58 56 C58 56, 51 51, 51 46.5 C51 44.2, 52.8 42.5, 55 42.5 C56.3 42.5, 57.3 43.2, 58 44.2 C58.7 43.2, 59.7 42.5, 61 42.5 C63.2 42.5, 65 44.2, 65 46.5 C65 51, 58 56, 58 56 Z"
              fill="#F1B7A7"
              fillOpacity="0.4"
              stroke="#C23F42"
              strokeWidth="1.1"
              strokeOpacity="0.72"
            />
            <circle cx="67" cy="17" r="1.8" fill="#C89348" />
          </svg>

          {/* Elongated Geometric Hexagon Frame Directly on Peach Paper */}
          <svg
            viewBox="0 0 200 265"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 z-10 h-[calc(100%-20px)] w-[calc(100%-20px)]"
          >
            <polygon
              points="100,8 186,60 186,205 100,257 14,205 14,60"
              fill="rgba(255,253,250,0.62)"
              stroke="#D9B4A1"
              strokeWidth="1.25"
            />
            <polygon
              points="100,14 180,63 180,202 100,251 20,202 20,63"
              stroke="#E6C9B9"
              strokeWidth="0.75"
            />
          </svg>

          {/* Bottom-Left Sculptural Apricot Tulip & Ivory Sweet-Pea Stem */}
          <img
            loading="lazy"
            decoding="async"
            src="/images/vn-wedding/peach-tulip-stem-accent.webp"
            alt=""
            className={`pointer-events-none absolute -bottom-1 left-0 z-20 -rotate-[12deg] object-contain drop-shadow-[0_4px_8px_rgba(148,74,56,0.16)] ${
              compact ? 'w-11' : 'w-16'
            }`}
          />

          {/* Center Typography Inside Hexagon */}
          <div className="relative z-30 flex flex-col items-center px-2">
            <svg viewBox="0 0 48 26" fill="none" aria-hidden="true" className={compact ? 'mb-0.5 h-3.5 w-7' : 'mb-1 h-4.5 w-9'}>
              <circle cx="19" cy="15" r="7.5" stroke="#C89348" strokeWidth="1.7" />
              <circle cx="29" cy="15" r="7.5" stroke="#C89348" strokeWidth="1.7" />
              <polygon points="19,4.5 21.5,7 19,9.2 16.5,7" fill="#FFFDF8" stroke="#C89348" strokeWidth="1" />
            </svg>

            <p
              style={{ fontFamily: '"Great Vibes", "Dancing Script", cursive' }}
              className={`leading-none text-[#4A3C37] ${compact ? 'text-[11px]' : 'text-[15.5px]'}`}
            >
              Save the Date
            </p>

            <p
              style={{ fontFamily: '"Great Vibes", "Dancing Script", cursive' }}
              className={`mt-1 leading-[1.08] text-[#C23F42] ${compact ? 'text-[13.5px]' : 'text-[19px]'}`}
            >
              {brideName}
            </p>
            <span className={`leading-none text-[#C23F42] ${compact ? 'text-[7px]' : 'text-[9px]'}`}>
              ♥
            </span>
            <p
              style={{ fontFamily: '"Great Vibes", "Dancing Script", cursive' }}
              className={`leading-[1.08] text-[#C23F42] ${compact ? 'text-[13.5px]' : 'text-[19px]'}`}
            >
              {groomName}
            </p>

            <p
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className={`mt-1 font-bold tracking-[0.18em] text-[#5B443C] ${
                compact ? 'text-[6px]' : 'text-[8.5px]'
              }`}
            >
              24.12.2027
            </p>

            <p
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className={`mt-1.5 font-bold uppercase tracking-[0.16em] text-[#4E3D37] ${
                compact ? 'text-[4.6px]' : 'text-[6px]'
              }`}
            >
              TRÂN TRỌNG KÍNH MỜI
            </p>
            <p
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className={`mt-0.5 font-bold text-[#C23F42] ${compact ? 'text-[5.5px]' : 'text-[7.5px]'}`}
            >
              Quý Khách &amp; Gia Đình
            </p>
            <div className={`mt-0.5 border-b border-dotted border-[#C49682] ${compact ? 'w-14' : 'w-20'}`} />
          </div>
        </div>
      )}

      {/* T2T-001 MỚI NHẤT (MIỄN PHÍ): Hồng Phấn Ánh Ngọc Trai — Nơ Lụa Satin & Cô Dâu Màu Nước */}
      {layout === 'vn-hong-phan-co-dau-mau-nuoc' && (
        <div
          style={{
            backgroundColor: '#E5D0C6',
            backgroundImage: 'url("/images/vn-wedding/blush-pearl-champagne-bg-v2.webp")',
            backgroundSize: 'cover',
            backgroundPosition: 'top center',
          }}
          className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-3 py-3 text-center text-[#5B2230]"
        >
          {/* Soft Pearl Arch Inner Outline Letting Natural Pearlescent Embossed Shell Paper Shine Through */}
          <div className="pointer-events-none absolute inset-x-3 inset-y-3 z-10 rounded-[999px] border border-[#BFA095]/85 bg-[#FFF9F6]/14" />

          {/* Top-Center Couture Blush Satin Silk Bow & Magnolia Pearl Bud */}
          <img
            loading="lazy"
            decoding="async"
            src="/images/vn-wedding/blush-pearl-satin-bow.webp"
            alt=""
            className={`pointer-events-none absolute left-1/2 top-1 z-30 -translate-x-1/2 object-contain drop-shadow-[0_3px_6px_rgba(91,34,48,0.16)] ${
              compact ? 'w-7' : 'w-10'
            }`}
          />

          {/* Top-Right Airy Champagne-Gold Butterflies & Slender Lily Sprig */}
          <img
            loading="lazy"
            decoding="async"
            src="/images/vn-wedding/blush-butterfly-lily.webp"
            alt=""
            className={`pointer-events-none absolute -right-1 top-2 z-20 object-contain opacity-90 ${
              compact ? 'w-11' : 'w-16'
            }`}
          />

          {/* Top "THE WEDDING OF" + "THIỆP MỜI" + Script Couple Names + Date */}
          <div className={`relative z-30 flex flex-col items-center ${compact ? 'mt-5' : 'mt-7'}`}>
            <p
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className={`font-semibold uppercase tracking-[0.22em] text-[#A26578] ${
                compact ? 'text-[4.8px]' : 'text-[6.2px]'
              }`}
            >
              THE WEDDING OF
            </p>
            <p
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className={`mt-0.5 font-bold uppercase tracking-[0.18em] text-[#C86B82] ${
                compact ? 'text-[8px]' : 'text-[11px]'
              }`}
            >
              THIỆP MỜI
            </p>
            <p
              style={{ fontFamily: '"Great Vibes", "Dancing Script", cursive' }}
              className={`mt-1.5 leading-[1.1] text-[#5B2230] ${
                compact ? 'text-[13.5px]' : 'text-[19px]'
              }`}
            >
              {brideName}
            </p>
            <span
              style={{ fontFamily: '"Great Vibes", "Dancing Script", cursive' }}
              className={`leading-none text-[#C5768C] ${compact ? 'text-[9px]' : 'text-[12.5px]'}`}
            >
              &amp;
            </span>
            <p
              style={{ fontFamily: '"Great Vibes", "Dancing Script", cursive' }}
              className={`leading-[1.1] text-[#5B2230] ${
                compact ? 'text-[13.5px]' : 'text-[19px]'
              }`}
            >
              {groomName}
            </p>
            <p
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className={`mt-1 font-bold tracking-[0.18em] text-[#8E3449] ${
                compact ? 'text-[6px]' : 'text-[8.5px]'
              }`}
            >
              18.05.2027
            </p>
          </div>

          {/* Signature Watercolor Bride in Billowing Blush Gown & Groom at Bottom-Right */}
          <img
            loading="lazy"
            decoding="async"
            src="/images/vn-wedding/blush-watercolor-couple.webp"
            alt=""
            className={`pointer-events-none absolute -bottom-1 right-0 z-30 object-contain ${
              compact ? 'w-[86px]' : 'w-[120px]'
            }`}
          />

          {/* Bottom-Left Filled "Kính mời" Greeting (Never Empty!) */}
          <div className="relative z-30 mb-3 self-start pl-3.5 text-left">
            <p className={`text-[#7E525E] ${compact ? 'text-[4.8px]' : 'text-[6.2px]'}`}>
              Kính mời:
            </p>
            <p
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className={`font-bold leading-tight text-[#5B2230] ${
                compact ? 'text-[5.5px]' : 'text-[7.5px]'
              }`}
            >
              Quý Khách &amp; Gia Đình
            </p>
            <div className={`mt-0.5 border-b border-dotted border-[#C08295] ${compact ? 'w-14' : 'w-20'}`} />
          </div>
        </div>
      )}

      {/* T2T-001 (NEWEST FREE): Save Our Date — Giấy Ngọc Trai Ánh Nắng (Exact Angled Pearl Stationery Stack from Image 1!) */}
      {layout === 'vn-ngoc-trai-anh-nang-save-our-date' && (
        <div
          style={{
            backgroundColor: '#EAE6E1',
            backgroundImage: 'url("/images/save-our-date-pearl/sunlit-linen-drape.webp")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
          className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-3 pt-3 ${
            bottomSafe || 'pb-3'
          } text-center text-[#262321]`}
        >
          {/* Diagonal Morning Sunlight Shaft Matching Image 1 */}
          <div
            aria-hidden="true"
            style={{
              background:
                'linear-gradient(142deg, rgba(64,56,48,0.12) 0%, transparent 30%, rgba(255,253,247,0.46) 50%, transparent 72%, rgba(72,62,52,0.14) 100%)',
            }}
            className="pointer-events-none absolute inset-0"
          />

          {/* Overlapping Minimalist Pearl-White Stationery Stack */}
          <div className="relative z-10 flex w-[90%] flex-col items-center">
            {/* Lower Card Peeking Beneath */}
            <div
              style={{
                backgroundColor: '#F9F8F5',
                backgroundImage: 'url("/images/save-our-date-pearl/alabaster-sunlit-cotton.webp")',
                backgroundSize: 'cover',
              }}
              className="absolute -bottom-5 left-2 right-1 z-10 flex flex-col items-center rounded-[4px] border border-[#E2DDD4] px-2 pb-2.5 pt-7 shadow-[0_12px_22px_-10px_rgba(38,32,24,0.28)]"
            >
              <p
                style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                className="whitespace-nowrap text-[6px] font-semibold uppercase tracking-[0.2em] text-[#352F2A]"
              >
                {brideName} <span className="text-[#8E6E3B]">♥</span> {groomName}
              </p>
            </div>

            {/* Upper Angled Sunlit Pearl Card (Exact Image 1 Composition!) */}
            <div
              style={{
                backgroundColor: '#F7F6F3',
                backgroundImage: 'url("/images/save-our-date-pearl/alabaster-sunlit-cotton.webp")',
                backgroundSize: 'cover',
              }}
              className="relative z-20 flex w-full -rotate-[5.5deg] flex-col items-center overflow-hidden rounded-[4px] border border-[#E4DFD6] px-2.5 py-3.5 shadow-[0_16px_28px_-10px_rgba(38,32,24,0.32)]"
            >
              <div
                aria-hidden="true"
                style={{
                  background:
                    'linear-gradient(138deg, transparent 26%, rgba(255,254,250,0.72) 50%, transparent 74%)',
                }}
                className="pointer-events-none absolute inset-0"
              />
              <div className="relative z-10 flex flex-col items-center leading-none text-[#8B6A37]">
                <span
                  style={{ fontFamily: '"Great Vibes", "Dancing Script", cursive' }}
                  className={`-translate-x-2.5 -rotate-[7deg] ${compact ? 'text-[17px]' : 'text-[22px]'}`}
                >
                  Save
                </span>
                <div className="relative -mt-1 translate-x-2">
                  <span
                    style={{ fontFamily: '"Great Vibes", "Dancing Script", cursive' }}
                    className={`-rotate-[6deg] ${compact ? 'text-[18px]' : 'text-[23px]'}`}
                  >
                    Date
                  </span>
                  <span
                    style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                    className="absolute -top-0.5 right-0 text-[4.5px] font-bold uppercase tracking-[0.2em] text-[#7D5E2F]"
                  >
                    OUR
                  </span>
                </div>
              </div>

              <p
                style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                className="relative z-10 mt-1.5 whitespace-nowrap text-[6.5px] font-semibold uppercase tracking-[0.18em] text-[#262321]"
              >
                {brideName} <span className="text-[#8E6E3B]">&amp;</span> {groomName}
              </p>

              {/* Architectural Date Lockup: CHỦ NHẬT | 04 | THÁNG 09 */}
              <div
                style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                className="relative z-10 mt-1.5 flex flex-col items-center"
              >
                <span className="text-[4.5px] font-semibold uppercase tracking-[0.2em] text-[#7A6A55]">
                  NGÀY
                </span>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <span className="border-y border-[#8E744B]/55 px-1 py-0.5 text-[4.8px] font-semibold uppercase tracking-[0.1em]">
                    CHỦ NHẬT
                  </span>
                  <span className={`font-bold leading-none ${compact ? 'text-[12px]' : 'text-[14px]'}`}>
                    04
                  </span>
                  <span className="border-y border-[#8E744B]/55 px-1 py-0.5 text-[4.8px] font-semibold uppercase tracking-[0.1em]">
                    THÁNG 09
                  </span>
                </div>
                <span className="mt-0.5 text-[5px] font-semibold tracking-[0.22em] text-[#5B4F40]">
                  2027
                </span>
              </div>
            </div>

            {/* Real Photographed Antique Brass Wax Seal Tucked at Corner */}
            <img
              loading="lazy"
              decoding="async"
              src="/images/champagne-classic/champagne-wax-seal-rgba.webp"
              alt=""
              aria-hidden="true"
              className={`pointer-events-none absolute -bottom-2 -right-2 z-30 object-contain drop-shadow-[0_6px_10px_rgba(48,34,14,0.34)] ${
                compact ? 'h-8 w-8' : 'h-10 w-10'
              }`}
            />
          </div>
        </div>
      )}

      {/* T2T-001 (NEW FREE): Huy Hiệu Khiên & Tua Rua Lụa — Imperial Crest */}
      {layout === 'vn-khien-hoang-gia-tua-rua-lua' && (
        <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-[#2E2019] text-[#FBF7EE]">
          <img
            loading="lazy"
            decoding="async"
            src="/images/vn-wedding/shield-crest-cover-thumb.webp"
            alt={template.name}
            className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
          />

          {/* Subtle bottom readability scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_58%,rgba(34,20,16,0.68)_100%)]"
          />

          {/* Live Monogram Initials Centered Inside the Deep Ruby Die-Cut Shield Window */}
          <div
            className={`pointer-events-none absolute inset-x-0 z-20 flex flex-col items-center text-center ${
              compact ? 'top-[42.5%]' : 'top-[43%]'
            }`}
          >
            <span
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className={`font-medium leading-none tracking-tight text-[#FBF7EE] drop-shadow-[0_1px_4px_rgba(32,4,8,0.55)] ${
                compact ? 'text-[14px]' : 'text-[20px]'
              }`}
            >
              {groomName.split(/\s+/).pop()?.charAt(0) || 'K'}
              <span
                style={{ fontFamily: '"Great Vibes", cursive' }}
                className={`mx-0.5 text-[#EAD196] ${compact ? 'text-[10px]' : 'text-[14px]'}`}
              >
                &amp;
              </span>
              {brideName.split(/\s+/).pop()?.charAt(0) || 'A'}
            </span>
          </div>

          {/* Lower Editorial Caption */}
          <div className="relative z-20 mt-auto flex w-full flex-col items-center px-3 pb-3 text-center">
            <p
              style={{ fontFamily: '"Great Vibes", "Dancing Script", cursive' }}
              className={`leading-none text-[#FFF7EC] drop-shadow-[0_2px_6px_rgba(24,10,8,0.6)] ${
                compact ? 'text-[15px]' : 'text-[20px]'
              }`}
            >
              Thiệp Mời
            </p>
            <p
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className={`mt-1 font-semibold uppercase tracking-[0.18em] text-[#F7ECE0] drop-shadow-[0_1px_4px_rgba(24,10,8,0.65)] ${
                compact ? 'text-[6.5px]' : 'text-[8.5px]'
              }`}
            >
              {groomName} &amp; {brideName} · 18.10.2027
            </p>
          </div>
        </div>
      )}

      {/* T2T-002 (VIP): Giấy Kraft & Dây Đay — We Say Yes (Brand-New Editorial Flat-Lay Cover!) */}
      {layout === 'vn-kraft-day-day-we-say-yes' && (
        <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-[#DFD2C4] text-[#452E20]">
          {/* Bespoke Vogue/Kinfolk Editorial Flat-Lay Photography Backdrop */}
          <img
            loading="lazy"
            decoding="async"
            src="/images/vn-wedding/kraft-we-say-yes-cover-thumb.webp"
            alt={template.name}
            className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
          />

          {/* Subtle Warm Sunlit Top & Bottom Readability Veils */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(69,46,32,0.16)_0%,transparent_26%,transparent_66%,rgba(54,35,23,0.58)_100%)]"
          />

          {/* Angled Live Vietnamese Calligraphy Printed Right Onto the Handmade Deckled Cotton Card! */}
          <div
            style={{ transform: 'rotate(8deg)' }}
            className={`pointer-events-none absolute z-20 flex flex-col items-center text-center ${
              compact
                ? 'right-[12%] top-[36%] w-[44%]'
                : 'right-[13%] top-[36%] w-[44%]'
            }`}
          >
            <p
              style={{ fontFamily: '"Great Vibes", "Dancing Script", cursive' }}
              className={`leading-[0.9] text-[#4A3224] ${compact ? 'text-[13px]' : 'text-[18px]'}`}
            >
              We say yes
            </p>
            <p
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className={`mt-0.5 font-semibold uppercase tracking-[0.14em] text-[#5C4030] ${
                compact ? 'text-[4.5px]' : 'text-[6px]'
              }`}
            >
              {groomName} &amp; {brideName}
            </p>
          </div>

          {/* Lower Editorial Showcase Ribbon on Flat-Lay */}
          <div className="relative z-20 mt-auto flex w-full flex-col items-center px-3 pb-3 text-center text-[#FAF3EB]">
            <p
              style={{ fontFamily: '"Great Vibes", "Dancing Script", cursive' }}
              className={`leading-none text-[#FFF6EC] drop-shadow-[0_2px_6px_rgba(40,24,14,0.45)] ${
                compact ? 'text-[16px]' : 'text-[22px]'
              }`}
            >
              We say yes
            </p>
            <p
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className={`mt-1 font-semibold uppercase tracking-[0.2em] text-[#F7EADF] drop-shadow-[0_1px_4px_rgba(40,24,14,0.55)] ${
                compact ? 'text-[6.5px]' : 'text-[8.5px]'
              }`}
            >
              {groomName} &amp; {brideName} · 11.04.2027
            </p>
          </div>
        </div>
      )}

      {/* T2T-001 (LEGACY COMPAT): Ngọc Bích Sương Mai — Vòm Hoa Hồng Đào Ánh Kim */}
      {layout === 'vn-vom-hoa-hong-dao-anh-kim' && (
        <div
          style={{
            background:
              'radial-gradient(ellipse 68% 52% at 50% 48%, rgba(255,252,246,0.92) 0%, rgba(242,216,174,0.34) 44%, rgba(230,239,234,0) 76%), #E6EFEA',
          }}
          className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-3 py-3 text-center text-[#17382F]"
        >
          {/* Top & Bottom Emerald Couture Accent Bars (High contrast against ivory website!) */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-1 bg-gradient-to-r from-[#17382F] via-[#CCA767] to-[#17382F]" />

          {/* Stepped Champagne-Gold Geometric Arch & Outer Emerald Perimeter */}
          <svg
            viewBox="0 0 240 360"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          >
            <rect
              x="8"
              y="8"
              width="224"
              height="344"
              rx="10"
              stroke="#1E443A"
              strokeWidth="1"
              strokeOpacity="0.34"
            />
            <path
              d="M 18 102 A 102 102 0 0 1 222 102 L 222 110 L 227 114 L 222 118 L 222 338 L 32 338 L 26 332 L 18 332 Z"
              stroke="#C19A59"
              strokeWidth="1.25"
            />
            <path
              d="M 22 328 L 22 336 L 30 336 L 36 342 L 136 342"
              stroke="#C19A59"
              strokeWidth="0.9"
              strokeOpacity="0.88"
            />
            <polygon points="18,220 22,225 18,230 14,225" stroke="#B89151" strokeWidth="0.9" fill="#E6EFEA" />
          </svg>

          {/* Peach-Blush Austin Rose Corner Bouquets & Lower-Left Sage Sprig */}
          <img
            loading="lazy"
            decoding="async"
            src="/images/vn-wedding/peach-arch-floral-br.jpg"
            alt=""
            className="pointer-events-none absolute -left-3 -top-3 z-20 w-24 rotate-180 mix-blend-multiply"
          />
          <img
            loading="lazy"
            decoding="async"
            src="/images/vn-wedding/peach-arch-floral-bl.jpg"
            alt=""
            className="pointer-events-none absolute bottom-5 left-0 z-20 w-12 opacity-88 mix-blend-multiply"
          />
          <img
            loading="lazy"
            decoding="async"
            src="/images/vn-wedding/peach-arch-floral-br.jpg"
            alt=""
            className="pointer-events-none absolute -bottom-3 -right-3 z-20 w-24 mix-blend-multiply"
          />

          {/* Top Forest Jade & Antique Gold Calligraphy Stack */}
          <div className="relative z-30 mt-2 flex flex-col items-center">
            <p
              style={{ fontFamily: '"Dancing Script", cursive' }}
              className={`leading-tight text-[#355A50] ${compact ? 'text-[6.5px]' : 'text-[8.5px]'}`}
            >
              Cùng gia đình hai bên
            </p>
            <p
              style={{ fontFamily: '"Dancing Script", cursive' }}
              className={`leading-[1.08] text-[#17382F] ${
                compact ? 'text-[14px]' : 'text-[19px]'
              }`}
            >
              {groomName}{' '}
              <span className="text-[#B68F50]">&amp;</span> {brideName}
            </p>
            <p
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              className={`mt-0.5 font-semibold uppercase tracking-[0.2em] text-[#A27B3F] ${
                compact ? 'text-[6.5px]' : 'text-[9.5px]'
              }`}
            >
              LỄ THÀNH HÔN
            </p>
          </div>

          {/* Center Softly Feathered Dreamy Bridal Couple Portrait */}
          <div
            style={{
              WebkitMaskImage:
                'radial-gradient(ellipse 84% 84% at 50% 48%, #000 54%, rgba(0,0,0,0.8) 70%, transparent 96%)',
              maskImage:
                'radial-gradient(ellipse 84% 84% at 50% 48%, #000 54%, rgba(0,0,0,0.8) 70%, transparent 96%)',
            }}
            className="relative z-20 -my-1 aspect-[3/3.4] w-[74%] overflow-hidden"
          >
            <img
              loading="lazy"
              decoding="async"
              src={template.previewImage || '/images/vn-wedding/peach-arch-couple-portrait.jpg'}
              alt=""
              className="h-full w-full object-cover object-center"
            />
          </div>

          {/* Bottom Deep Jade Pill Date & Venue */}
          <div className="relative z-30 flex flex-col items-center pb-1">
            <p
              style={{ fontFamily: '"Dancing Script", cursive' }}
              className={`leading-tight text-[#17382F] ${compact ? 'text-[7.5px]' : 'text-[10px]'}`}
            >
              Chủ Nhật, 15 Tháng 09, 2026
            </p>
            <span
              className={`mt-0.5 inline-flex rounded-full bg-[#17382F] px-2 py-0.5 font-semibold tracking-[0.12em] text-[#F7E5BF] ${
                compact ? 'text-[4.5px]' : 'text-[5.8px]'
              }`}
            >
              NGỌC BÍCH • HỒNG ĐÀO
            </span>
          </div>
        </div>
      )}

      {/* Lụa Nắng — Nhẫn Kim Cương Du Hành (Free, Traveling Solitaire Diamond Ring) */}
      {layout === 'vn-lua-nang-nhan-kim-cuong' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-3 pt-4 ${bottomSafe || 'pb-3'} text-center`}
          style={{
            backgroundColor: '#FAF0E2',
            backgroundImage: 'url(/images/lua-nang-ring/lua-nang-silk-paper.webp)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {/* Warm Sunlit Diagonal Silk Glow */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 85% 60% at 24% 16%, rgba(255,253,247,0.72) 0%, rgba(250,240,226,0.18) 54%, rgba(232,213,183,0.34) 100%)',
            }}
          />

          {/* Subtle Dashed Golden S-Trail Suggesting Ring Travel Path */}
          <svg
            viewBox="0 0 180 280"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
          >
            <path
              d="M90 66 C 148 112, 34 156, 94 206 C 122 230, 108 252, 90 264"
              stroke="#B88E4A"
              strokeWidth="0.85"
              strokeDasharray="3 4.5"
              strokeLinecap="round"
            />
            <circle cx="90" cy="66" r="2.2" fill="#C9A05B" opacity="0.7" />
            <circle cx="94" cy="206" r="2" fill="#C9A05B" opacity="0.55" />
          </svg>

          {/* Top Editorial Eyebrow & Title */}
          <div className="relative z-10 flex flex-col items-center">
            <p className="text-[6px] font-semibold uppercase tracking-[0.34em] text-[#9C763B]">
              LỤA NẮNG • SAVE THE DATE
            </p>
            <p
              style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
              className={`mt-1 italic leading-none text-[#4A3521] ${compact ? 'text-[13px]' : 'text-[18px]'}`}
            >
              Lụa Nắng
            </p>
          </div>

          {/* Center Photorealistic Solitaire Diamond Ring with Prism Glint */}
          <div className="relative z-10 my-auto flex flex-col items-center">
            <div className="relative flex items-center justify-center">
              <div
                className="pointer-events-none absolute h-20 w-20 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(255,250,238,0.92) 0%, rgba(212,175,106,0.22) 52%, transparent 74%)',
                }}
              />
              <img
                loading="lazy"
                decoding="async"
                src="/images/lua-nang-ring/solitaire-diamond-ring-rgba.webp"
                alt="Nhẫn kim cương Lụa Nắng"
                className={`relative z-10 object-contain drop-shadow-[0_12px_18px_rgba(92,66,34,0.22)] ${
                  compact ? 'h-16 w-16' : 'h-24 w-24'
                }`}
              />
              {/* 4-Point Diamond Glint */}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute right-2 top-1 z-20 h-5 w-5 text-[#FFFDF7] drop-shadow-[0_0_6px_rgba(214,174,102,0.95)]"
              >
                <path
                  d="M12 1 L13.8 10.2 L23 12 L13.8 13.8 L12 23 L10.2 13.8 L1 12 L10.2 10.2 Z"
                  fill="currentColor"
                />
              </svg>
            </div>

            <div className="mt-2.5 flex items-center gap-1.5">
              <span className="h-px w-5 bg-[#B89151]/60" />
              <span className="h-1 w-1 rotate-45 bg-[#B89151]" />
              <span className="h-px w-5 bg-[#B89151]/60" />
            </div>

            <p
              style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
              className={`mt-2 font-semibold leading-tight tracking-[0.04em] text-[#3B2A1A] ${
                compact ? 'text-[11px]' : 'text-[15px]'
              }`}
            >
              {groomName} <span className="italic font-normal text-[#A1783B]">&amp;</span> {brideName}
            </p>
            <p className="mt-0.5 text-[6.5px] font-medium tracking-[0.22em] text-[#7D6344]">
              21 • 11 • 2027
            </p>
          </div>

          {/* Bottom Motion Tag */}
          <div className="relative z-10 pb-0.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full border border-[#B89151]/45 bg-[#FFFDF8]/80 px-2.5 py-0.5 font-medium tracking-[0.14em] text-[#7A5B2C] backdrop-blur-xs ${
                compact ? 'text-[4.8px]' : 'text-[6px]'
              }`}
            >
              NHẪN KIM CƯƠNG DU HÀNH
            </span>
          </div>
        </div>
      )}

      {/* Let's Get Married — Sổ Tay Nét Vẽ Tay & Phong Bì Cotton (Envelope Flat-Lay Preview) */}
      {layout === 'vn-so-tay-ve-tay-lets-get-married' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-2.5 pt-3 text-center ${bottomSafe || 'pb-3'}`}
          style={{
            backgroundColor: '#FAF3E7',
            backgroundImage: 'url(/images/sketchbook-love/sketch-ivory-cotton.webp)',
            backgroundSize: '200px 200px',
            backgroundRepeat: 'repeat',
          }}
        >
          {/* Soft Pastel Watercolor Light Wash */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 18% 16%, rgba(247,232,190,0.65) 0%, transparent 48%), radial-gradient(circle at 86% 24%, rgba(212,222,252,0.55) 0%, transparent 48%), radial-gradient(circle at 50% 86%, rgba(248,220,226,0.55) 0%, transparent 52%)',
            }}
          />

          {/* Top Editorial Header */}
          <div className="relative z-10 flex flex-col items-center">
            <p className="text-[5.5px] font-semibold uppercase tracking-[0.28em] text-[#7D4A3F]">
              SAVE THE DATE
            </p>
            <p
              style={{
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                fontWeight: 800,
                color: '#FFFDF8',
                WebkitTextStroke: '0.75px #4E1D15',
                paintOrder: 'stroke fill',
              }}
              className={`mt-0.5 leading-none tracking-[0.04em] ${compact ? 'text-[9.5px]' : 'text-[12px]'}`}
            >
              LET&apos;S GET MARRIED
            </p>
            <p
              style={{ fontFamily: '"Great Vibes", cursive' }}
              className={`mt-0.5 leading-tight text-[#4E1D15] ${compact ? 'text-[12px]' : 'text-[16px]'}`}
            >
              {groomName} <span className="text-[0.76em] text-[#8E4B3E]">&amp;</span> {brideName}
            </p>
          </div>

          {/* Centerpiece: Photorealistic Open Cotton Envelope With Groom & Bride Prints Tucked Inside */}
          <div className="relative z-10 my-auto w-[92%] pt-5">
            <div className="relative aspect-[3/2] w-full">
              {/* Open Top Cotton Flap Connected Seamlessly Behind Photos */}
              <img
                loading="lazy"
                decoding="async"
                src="/images/sketchbook-love/sketch-env-flap.webp"
                alt=""
                style={{ transformOrigin: 'top center', transform: 'scaleY(-1)' }}
                className="pointer-events-none absolute inset-x-0 top-0 z-[4] w-full object-contain"
              />
              {/* Inner Cotton Cavity */}
              <img
                loading="lazy"
                decoding="async"
                src="/images/sketchbook-love/sketch-env-cavity.webp"
                alt=""
                className="pointer-events-none absolute inset-0 z-[5] h-full w-full rounded-[3px] object-cover shadow-[0_12px_24px_-12px_rgba(78,29,21,0.34)]"
              />
              {/* Two Real Groom & Bride Prints Tucked Inside Cotton V-Pocket */}
              <div
                style={{ clipPath: 'inset(-220% -35% 0% -35%)' }}
                className="pointer-events-none absolute inset-0 z-[15] flex items-center justify-center"
              >
                <div
                  style={{ transform: 'translate3d(-32%, -42%, 0) rotate(-8deg)' }}
                  className="absolute w-[42%] rounded-[1.5px] border border-[#C9B8A3]/80 bg-[#FFFDF9] p-[2px] pb-1.5 shadow-sm"
                >
                  <div className="aspect-[3/4] w-full overflow-hidden bg-[#EFE7DA]">
                    <img
                      loading="lazy"
                      decoding="async"
                      src={template.preset.groom?.avatarUrl || '/images/vn-wedding/groom-vest-classic.webp'}
                      alt={groomName}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>
                <div
                  style={{ transform: 'translate3d(32%, -36%, 0) rotate(8deg)' }}
                  className="absolute w-[42%] rounded-[1.5px] border border-[#C9B8A3]/80 bg-[#FFFDF9] p-[2px] pb-1.5 shadow-sm"
                >
                  <div className="aspect-[3/4] w-full overflow-hidden bg-[#EFE7DA]">
                    <img
                      loading="lazy"
                      decoding="async"
                      src={template.preset.bride?.avatarUrl || '/images/vn-wedding/bride-gown-classic.webp'}
                      alt={brideName}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>
              </div>
              {/* Front V-Cut Cotton Pocket */}
              <img
                loading="lazy"
                decoding="async"
                src="/images/sketchbook-love/sketch-env-front-pocket-v2.webp"
                alt="Phong bì cotton"
                className="pointer-events-none relative z-20 h-full w-full rounded-[3px] object-cover"
              />
              {/* Espresso-Burgundy Wax Seal */}
              <img
                loading="lazy"
                decoding="async"
                src="/images/sketchbook-love/espresso-wax-seal-rgba.webp"
                alt=""
                className={`pointer-events-none absolute left-1/2 top-[56%] z-30 -translate-x-1/2 -translate-y-1/2 object-contain drop-shadow-[0_4px_6px_rgba(64,20,14,0.32)] ${
                  compact ? 'h-6 w-6' : 'h-8 w-8'
                }`}
              />
            </div>
          </div>

          {/* Bottom Date & Tag */}
          <div className="relative z-10 flex flex-col items-center pb-0.5">
            <p className="text-[6.5px] font-semibold tracking-[0.22em] text-[#7D4A3F]">
              10 · 07 · 2027
            </p>
            <span
              className={`mt-1 inline-flex rounded-full bg-[#561A14] px-2.5 py-0.5 font-semibold tracking-[0.14em] text-[#FDFBF4] ${
                compact ? 'text-[4.5px]' : 'text-[5.5px]'
              }`}
            >
              PHONG BÌ COTTON · VẼ TAY
            </span>
          </div>
        </div>
      )}

      {/* Hương Lụa Ô-Liu & Dấu Sáp Đỏ Rượu — Italian Old Money (VIP Envelope Flat-Lay Preview) */}
      {layout === 'vn-o-liu-nhung-do-italian-old-money' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-2.5 pt-3 text-center ${bottomSafe || 'pb-3'}`}
          style={{
            backgroundColor: '#F6F3EB',
            backgroundImage: 'url(/images/italian-olive-velvet/italian-toile-seamless.webp)',
            backgroundSize: '210px 210px',
            backgroundRepeat: 'repeat',
          }}
        >
          {/* Soft Warm Ivory Glow */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 84% 66% at 50% 48%, rgba(252,249,242,0.52) 0%, rgba(246,243,235,0.18) 65%, rgba(226,222,208,0.3) 100%)',
            }}
          />

          {/* Top Editorial Header */}
          <div className="relative z-10 flex flex-col items-center">
            <p className="text-[5.5px] font-semibold uppercase tracking-[0.26em] text-[#5B663D]">
              WE&apos;RE GETTING MARRIED
            </p>
            <p
              style={{ fontFamily: '"Great Vibes", cursive' }}
              className={`mt-0.5 leading-tight text-[#2F2A22] ${compact ? 'text-[13px]' : 'text-[17px]'}`}
            >
              {groomName} <span className="text-[0.74em] text-[#6F1224]">&amp;</span> {brideName}
            </p>
          </div>

          {/* Centerpiece: Real Photographed Moss-Olive Silk Envelope + Burgundy Wax Seal + Rose & Calla Sprigs */}
          <div className="relative z-10 my-auto w-[92%] pt-1">
            <div className="relative aspect-[1.39/1] w-full">
              <img
                loading="lazy"
                decoding="async"
                src="/images/italian-olive-velvet/olive-env-closed.webp"
                alt="Phong bì lụa ô-liu"
                className="pointer-events-none h-full w-full object-contain drop-shadow-[0_10px_18px_rgba(40,36,24,0.3)]"
              />
              <img
                loading="lazy"
                decoding="async"
                src="/images/italian-olive-velvet/burgundy-calla-nosegay-rgba.webp"
                alt=""
                className="pointer-events-none absolute -left-2.5 -top-2.5 z-20 w-[34%] object-contain"
              />
              <img
                loading="lazy"
                decoding="async"
                src="/images/italian-olive-velvet/burgundy-calla-nosegay-rgba.webp"
                alt=""
                style={{ transform: 'rotate(180deg)' }}
                className="pointer-events-none absolute -bottom-2.5 -right-2.5 z-20 w-[32%] object-contain"
              />
              <img
                loading="lazy"
                decoding="async"
                src="/images/italian-olive-velvet/burgundy-wax-seal-rgba.webp"
                alt=""
                className={`pointer-events-none absolute left-1/2 top-[66%] z-30 -translate-x-1/2 -translate-y-1/2 object-contain drop-shadow-[0_4px_7px_rgba(52,8,16,0.42)] ${
                  compact ? 'h-6 w-6' : 'h-8 w-8'
                }`}
              />
            </div>
          </div>

          {/* Bottom Date & VIP Pill */}
          <div className="relative z-10 flex flex-col items-center pb-0.5">
            <p className="text-[6.5px] font-semibold tracking-[0.22em] text-[#5B663D]">
              17 · 07 · 2027
            </p>
            <span
              className={`mt-1 inline-flex rounded-full bg-[#6F1224] px-2.5 py-0.5 font-semibold tracking-[0.14em] text-[#FAF6ED] ${
                compact ? 'text-[4.5px]' : 'text-[5.5px]'
              }`}
            >
              ITALIAN OLD MONEY · VIP
            </span>
          </div>
        </div>
      )}

      {/* Tơ Duyên Xanh — Lụa Ngọc Bích & Hoa Rum Trắng (VIP Envelope Flat-Lay Preview) */}
      {layout === 'vn-to-duyen-xanh-hoa-rum-lua' && (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-2.5 pt-3 text-center ${bottomSafe || 'pb-3'}`}
          style={{
            backgroundColor: '#FAFBF7',
            backgroundImage: 'url(/images/to-duyen-xanh/ivory-cotton-seamless.webp)',
            backgroundSize: '192px 192px',
            backgroundRepeat: 'repeat',
          }}
        >
          {/* Soft Celadon Morning Glow */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 84% 66% at 50% 48%, rgba(255,255,252,0.68) 0%, rgba(235,243,228,0.24) 65%, rgba(215,227,204,0.34) 100%)',
            }}
          />

          {/* Flowing Sage Satin Silk Ribbon Across Lower Backdrop */}
          <img
            loading="lazy"
            decoding="async"
            src="/images/to-duyen-xanh/sage-silk-ribbon-rgba.webp"
            alt=""
            className="pointer-events-none absolute -left-2 bottom-[14%] z-[5] w-[108%] max-w-none object-contain opacity-90"
          />

          {/* Top Editorial Header */}
          <div className="relative z-10 flex flex-col items-center">
            <p className="text-[5.5px] font-semibold uppercase tracking-[0.28em] text-[#5B7547]">
              TƠ DUYÊN TRĂM NĂM
            </p>
            <p
              style={{ fontFamily: '"Great Vibes", cursive' }}
              className={`mt-0.5 leading-tight text-[#283E27] ${compact ? 'text-[13px]' : 'text-[17px]'}`}
            >
              {groomName} <span className="text-[0.74em] text-[#6E8559]">&amp;</span> {brideName}
            </p>
          </div>

          {/* Centerpiece: Real Photographed Celadon-Sage Cotton Envelope + Pearl Wax Seal + Fresh White Calla Lilies */}
          <div className="relative z-10 my-auto w-[90%] pt-1">
            <div className="relative aspect-[1.36/1] w-full">
              <img
                loading="lazy"
                decoding="async"
                src="/images/to-duyen-xanh/sage-env-closed-rgba.webp"
                alt="Phong bì cotton xanh ngọc bích"
                className="pointer-events-none h-full w-full object-contain drop-shadow-[0_12px_20px_rgba(38,56,34,0.24)]"
              />
              <img
                loading="lazy"
                decoding="async"
                src="/images/to-duyen-xanh/white-calla-pair-rgba.webp"
                alt=""
                style={{ transform: 'rotate(16deg)' }}
                className="pointer-events-none absolute -right-3 -top-7 z-20 w-[36%] object-contain drop-shadow-[0_6px_12px_rgba(38,54,32,0.18)]"
              />
              <img
                loading="lazy"
                decoding="async"
                src="/images/to-duyen-xanh/pearl-celadon-wax-seal-rgba.webp"
                alt=""
                className={`pointer-events-none absolute left-1/2 top-[62%] z-30 -translate-x-1/2 -translate-y-1/2 object-contain drop-shadow-[0_4px_8px_rgba(34,50,28,0.34)] ${
                  compact ? 'h-6 w-6' : 'h-8 w-8'
                }`}
              />
            </div>
          </div>

          {/* Bottom Date & VIP Pill */}
          <div className="relative z-10 flex flex-col items-center pb-0.5">
            <p className="text-[6.5px] font-semibold tracking-[0.22em] text-[#4C6142]">
              19 · 12 · 2026
            </p>
            <span
              className={`mt-1 inline-flex rounded-full bg-[#5B7547] px-2.5 py-0.5 font-semibold tracking-[0.14em] text-[#FAFBF7] ${
                compact ? 'text-[4.5px]' : 'text-[5.5px]'
              }`}
            >
              TƠ DUYÊN XANH · VIP
            </span>
          </div>
        </div>
      )}

    </div>
  );
});
