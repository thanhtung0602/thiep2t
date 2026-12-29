import React, { useState } from 'react';
import { HeroCharacterFrame, STICKER_IMG } from '../data/themeStickerPacks';
import { Envelope3DStyleOption, TemplateCoverLayout, ThemeId } from '../types/wedding';
import { resolveBespokeEnvelopeVariant } from './BespokeEnvelopeCovers';
import { Envelope3DStage } from './Envelope3DStage';
import { SmartCoupleNames } from './SmartCoupleNames';

interface EnvelopeOverlayProps {
  isOpen: boolean;
  onStartOpen?: () => void;
  onFinishingStart?: () => void;
  onPeekChange?: (peeking: boolean) => void;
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
  envelopeStyle?: Envelope3DStyleOption;
  isVip?: boolean;
  isBirthday?: boolean;
  birthdayAge?: string;
  contained?: boolean;
  guestName?: string;
  vipPasscode?: string;
  heroFrame?: HeroCharacterFrame;
  coverLayout?: TemplateCoverLayout;
  venueAddress?: string;
}

export const EnvelopeOverlay: React.FC<EnvelopeOverlayProps> = ({
  isOpen,
  onStartOpen,
  onFinishingStart,
  onPeekChange,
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
  envelopeStyle,
  isVip = false,
  isBirthday = false,
  birthdayAge,
  contained = false,
  guestName,
  vipPasscode,
  heroFrame,
  coverLayout,
  venueAddress,
}) => {
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  const normalizedPasscode = !contained && isVip && vipPasscode ? vipPasscode.trim() : '';

  const validatePin = (): boolean => {
    if (normalizedPasscode) {
      if (pinInput.trim().toLowerCase() !== normalizedPasscode.toLowerCase()) {
        setPinError(true);
        return false;
      }
      setPinError(false);
    }
    return true;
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
    '/images/vn-wedding/couple-studio-ivory.webp';

  const bespokeVariant = resolveBespokeEnvelopeVariant(heroFrame, coverLayout);

  const oceanRouteLabel = (() => {
    const addr = (venueAddress || '').toLowerCase();
    if (addr.includes('hạ long')) return 'HAN ✈ HẠ LONG';
    if (addr.includes('đà nẵng')) return 'HAN ✈ ĐÀ NẴNG';
    if (addr.includes('nha trang')) return 'SGN ✈ NHA TRANG';
    if (addr.includes('vũng tàu')) return 'SGN ✈ VŨNG TÀU';
    return 'HAN ✈ PHÚ QUỐC';
  })();

  // Signature inner rising card artwork for bespoke Cartoon / Gen Z / Anime templates
  const bespokeMeta = (() => {
    if (!bespokeVariant) return null;
    switch (bespokeVariant) {
      case 'robocat-door':
        return {
          subtitle: '🔔 Hộp Quà Cánh Cửa Hạnh Phúc',
          badge: 'CÁNH CỬA THẦN KỲ',
          sticker: STICKER_IMG.robocat,
          buttonLabel: 'Mở Nơ Hộp Quà Cánh Cửa',
        };
      case 'pirate-wanted':
        return {
          subtitle: '⚓ Thẻ Bài Hải Tặc',
          badge: 'WANTED • DEAD OR MARRIED',
          sticker: STICKER_IMG.pirateHat,
          buttonLabel: 'Lật Thẻ Truy Nã Hải Tặc',
        };
      case 'forest-spirit':
        return {
          subtitle: '🍃 Hộp Quà Khu Rừng Thần Tiên',
          badge: 'FOREST WEDDING STORY',
          sticker: STICKER_IMG.forestSpirit,
          buttonLabel: 'Mở Hộp Quà Khu Rừng',
        };
      case 'magic-moon':
        return {
          subtitle: '🌙 Thẻ Bài Ánh Trăng Phép Thuật',
          badge: 'MAGIC MOONLIGHT INVITE',
          sticker: STICKER_IMG.magicMoon,
          buttonLabel: 'Lật Thẻ Bài Ánh Trăng',
        };
      case 'electric-card':
        return {
          subtitle: '⚡ Thẻ Bài Điện Quang • HP 9999',
          badge: 'RARE WEDDING CARD',
          sticker: STICKER_IMG.electricMascot,
          buttonLabel: 'Lật Thẻ Bài Điện Quang',
        };
      case 'cartoon-birthday':
        return {
          subtitle: '🎂 Hộp Quà Sinh Nhật Hoạt Hình',
          badge: birthdayAge || 'HAPPY BIRTHDAY',
          sticker: STICKER_IMG.bdayRobocat,
          buttonLabel: 'Mở Nơ Hộp Quà Sinh Nhật',
        };
      case 'genz-news':
        return {
          subtitle: '🔴 LIVE • THẺ TIN NÓNG HẾT Ế',
          badge: 'CHÍNH THỨC THOÁT Ế',
          sticker: STICKER_IMG.weddingChibi,
          buttonLabel: 'Lật Thẻ Tin Nóng Hết Ế',
        };
      case 'genz-bill':
        return {
          subtitle: '🧾 BAO HÓA ĐƠN CHỐT ĐƠN',
          badge: 'PAID IN FULL • 100% YÊU',
          sticker: STICKER_IMG.weddingChibi,
          buttonLabel: 'Rút Hóa Đơn Chốt Đơn',
        };
      case 'genz-groupchat':
        return {
          subtitle: '💬 THẺ NHÓM CHAT HỘI BẠN THÂN',
          badge: 'KÈO THƠM CƯỚI NGAY',
          sticker: STICKER_IMG.weddingChibi,
          buttonLabel: 'Lật Thẻ Kèo Cưới',
        };
      case 'genz-tour':
        return {
          subtitle: '🪩 BAO VÉ WORLD TOUR SLAY',
          badge: 'VIP ALL-ACCESS PASS',
          sticker: STICKER_IMG.magicMoon,
          buttonLabel: 'Rút Vé VIP World Tour',
        };
      case 'genz-playlist':
        return {
          subtitle: '🎵 VỎ ĐĨA NHẠC LOVE PLAYLIST',
          badge: 'NOW PLAYING • FOREVER',
          sticker: STICKER_IMG.magicMoon,
          buttonLabel: 'Rút Đĩa Nhạc Tình Yêu',
        };
      case 'manga-panel':
        return {
          subtitle: '📖 SỔ TRUYỆN TRANH MANGA',
          badge: 'CHAPTER FINAL • MARRIED',
          sticker: STICKER_IMG.weddingChibi,
          buttonLabel: 'Lật Trang Truyện Tranh',
        };
      case 'genz-story':
        return {
          subtitle: '📸 THẺ CLOSE FRIENDS STORY',
          badge: 'SAVE THE DATE',
          sticker: STICKER_IMG.weddingChibi,
          buttonLabel: 'Lật Thẻ Story Hôm Nay',
        };
      case 'webtoon-chat':
        return {
          subtitle: '💌 THẺ WEBTOON ROMANCE',
          badge: 'NEW EPISODE • WEDDING',
          sticker: STICKER_IMG.weddingChibi,
          buttonLabel: 'Lật Thẻ Webtoon',
        };
      default:
        return null;
    }
  })();

  // Bespoke envelope cards for newly designed Vietnamese & signature templates so NONE overlap legacy styles
  const vnCustomEnvelope = (() => {
    if (!coverLayout) return null;
    if (coverLayout === 'vn-do-hong-gap-ba') {
      return {
        subtitle: 'THIỆP ĐỎ NHUNG GẬP BA • HẠNH PHÚC VIÊN MÃN',
        buttonLabel: 'Mở Nắp Thiệp Hồng Nhung',
        cardContent: (
          <div className="relative flex w-full flex-col items-center overflow-hidden rounded-xl border border-[#A61C28]/40 bg-white text-center shadow-inner">
            <div className="relative flex w-full items-center justify-between overflow-hidden bg-gradient-to-r from-[#8E1621] via-[#A61C28] to-[#7D121C] px-3 py-2 text-white">
              <span
                style={{ fontFamily: '"Great Vibes", "Dancing Script", cursive' }}
                className="text-lg leading-none text-white/95"
              >
                Cảm Ơn
              </span>
              <img
                src="/images/stickers/vn-rose-garland.webp"
                alt="Hoa hồng đỏ"
                className="pointer-events-none h-7 w-16 object-cover opacity-90"
              />
            </div>
            <div className="flex w-full flex-col items-center px-3 py-2.5 text-[#9E1B24]">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#B91C28] text-[10px] font-bold text-white shadow-sm">
                囍
              </span>
              <h3 className="mt-1 font-serif text-base font-bold leading-tight text-[#8E1621]">
                <SmartCoupleNames left={groomName} sep="&" right={brideName} />
              </h3>
              <p className="mt-0.5 text-[10px] font-semibold text-[#8C5B60]">
                {shortDate} • {weddingTimeDisplay}
              </p>
            </div>
          </div>
        ),
      };
    }

    if (coverLayout === 'vn-giay-moc-toi-gian') {
      return {
        subtitle: 'SƯƠNG RÊU BẮC ÂU • THIỆP GIẤY TỐI GIẢN',
        buttonLabel: 'Mở Bìa Sổ Sương Rêu',
        cardContent: (
          <div className="relative flex w-full flex-col items-center overflow-hidden border border-[#B9C8BD] bg-[#F3F6F1] px-4 py-3.5 text-center text-[#192B23]">
            <span className="text-[7.5px] font-semibold uppercase tracking-[0.28em] text-[#4E6B5C]">
              NORDIC EDITION
            </span>
            <div className="my-1.5 h-px w-10 bg-[#B9C8BD]" />
            <h3
              style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
              className="text-lg font-medium tracking-[0.02em] text-[#192B23]"
            >
              <SmartCoupleNames
                left={groomName}
                sep={<span className="italic text-[#4E6B5C]">&amp;</span>}
                right={brideName}
              />
            </h3>
            <p className="mt-1 text-[9.5px] font-medium tracking-[0.18em] text-[#4E6B5C]">
              {weddingTimeDisplay.replace(':', 'h')} · {shortDate}
            </p>
          </div>
        ),
      };
    }

    if (coverLayout === 'vn-cam-thach-hoang-kim') {
      return {
        subtitle: 'CẨM THẠCH HOÀNG KIM • ẢNH NGHIÊNG ĐÔI HIỆN ĐẠI',
        buttonLabel: 'Mở Thiệp Cẩm Thạch Hoàng Kim',
        cardContent: (
          <div className="relative flex w-full flex-col items-center overflow-hidden rounded-xl border border-[#D8C094] bg-gradient-to-b from-[#FFFDF8] to-[#F5ECDB] px-3.5 py-3 text-center text-[#3A2E22]">
            <span className="text-[8px] font-semibold uppercase tracking-[0.24em] text-[#241E18]">
              SAVE THE DATE
            </span>
            <div className="my-1.5 h-px w-10 bg-[#C6A35B]" />
            <h3
              style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
              className="text-lg font-semibold uppercase tracking-[0.06em] text-[#A78555]"
            >
              <SmartCoupleNames left={groomName} sep="&" right={brideName} />
            </h3>
            <p className="mt-1 text-[9.5px] font-bold tracking-[0.16em] text-[#8D7650]">
              {weddingTimeDisplay.replace(':', 'h')} | {shortDate}
            </p>
          </div>
        ),
      };
    }

    if (coverLayout === 'vn-duyen-tram-nam') {
      return {
        subtitle: 'DUYÊN TRĂM NĂM • KEM SỮA VÀNG NHẠT TỐI GIẢN',
        buttonLabel: 'Mở Phong Bì Duyên Trăm Năm',
        cardContent: (
          <div className="relative flex w-full flex-col items-center overflow-hidden rounded-xl border border-[#DFC79A] bg-gradient-to-b from-[#FFFDF8] to-[#F7EEDB] px-3.5 py-3 text-center text-[#7D4F1D]">
            <svg
              viewBox="0 0 100 100"
              className="h-9 w-9 text-[#8B5823]"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="50" cy="50" r="44" stroke="currentColor" strokeWidth="3.5" />
              <path
                d="M30 20 V32 H44 V18 M70 20 V32 H56 V18 M18 42 H82 M18 52 H36 V62 H20 M82 52 H64 V62 H80 M39 42 V66 M61 42 V66 M30 66 H70 M40 52 H60 M28 76 H72"
                stroke="currentColor"
                strokeWidth="3.6"
                strokeLinecap="round"
              />
            </svg>
            <span className="mt-1.5 text-[7.5px] font-semibold uppercase tracking-[0.22em] text-[#8D714D]">
              TRÂN TRỌNG KÍNH MỜI
            </span>
            <h3
              style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
              className="mt-1 text-lg font-bold uppercase tracking-[0.06em] text-[#83521E]"
            >
              <SmartCoupleNames left={groomName} sep="&" right={brideName} />
            </h3>
            <p className="mt-1 text-[9.5px] font-bold tracking-[0.16em] text-[#8C6D46]">
              {weddingTimeDisplay.replace(':', 'h')} | {shortDate}
            </p>
          </div>
        ),
      };
    }

    if (coverLayout === 'vn-canh-luon-tinh-khoi') {
      const gInit = (groomName.trim().split(' ').pop() || 'G').charAt(0).toUpperCase();
      const bInit = (brideName.trim().split(' ').pop() || 'K').charAt(0).toUpperCase();
      return {
        subtitle: 'THIỆP CÁNH LƯỢN TINH KHÔI • GẬP BA ĐƯƠNG ĐẠI',
        buttonLabel: 'Mở Cánh Thiệp Tinh Khôi',
        cardContent: (
          <div className="relative flex w-full flex-col items-center overflow-hidden rounded-xl border border-[#E5DFD7] bg-white px-3 py-3 text-center text-[#2B2521]">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-dashed border-[#82776E]/70 font-serif text-xs tracking-widest text-[#3B342F]">
              {gInit}/{bInit}
            </div>
            <h3
              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              className="mt-1.5 text-lg italic leading-tight text-[#241F1C]"
            >
              <SmartCoupleNames left={groomName} sep="&" right={brideName} />
            </h3>
            <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#82776E]">
              {shortDate} • {weddingTimeDisplay}
            </p>
          </div>
        ),
      };
    }

    if (coverLayout === 'vn-hoa-mau-don-vuon-xuan') {
      return {
        subtitle: 'VƯỜN XUÂN MẪU ĐƠN HỒNG PHẤN • YOU ARE INVITED',
        buttonLabel: 'Mở Thiệp Mẫu Đơn Hồng Phấn',
        cardContent: (
          <div className="relative flex w-full flex-col items-center overflow-hidden rounded-xl border border-[#EED2CE] bg-[#FDF4F2] px-3 pb-3 pt-7 text-center text-[#5C2A34]">
            <img
              src="/images/stickers/vn-peony-blush.webp"
              alt="Hoa mẫu đơn hồng phấn"
              className="pointer-events-none absolute inset-x-0 top-0 h-9 w-full object-contain object-top"
            />
            <span className="relative z-10 text-[8px] font-bold uppercase tracking-[0.24em] text-[#8C686E]">
              TRÂN TRỌNG KÍNH MỜI
            </span>
            <h3
              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              className="relative z-10 mt-1 text-lg italic leading-tight text-[#5C2A34]"
            >
              <SmartCoupleNames left={groomName} sep="&" right={brideName} />
            </h3>
            <p className="relative z-10 mt-1 border-y border-[#B85D6E]/35 px-3 py-0.5 text-[10px] font-semibold tracking-[0.14em] text-[#9B4858]">
              {shortDate} • {weddingTimeDisplay}
            </p>
          </div>
        ),
      };
    }

    if (coverLayout === 'vn-bach-hop-khung-vang') {
      return {
        subtitle: 'BÁCH HỢP TRẮNG • KHUNG ĐA GIÁC ÁNH KIM',
        buttonLabel: 'Mở Thiệp Bách Hợp Ánh Kim',
        cardContent: (
          <div className="relative flex w-full flex-col items-center overflow-hidden rounded-xl border border-[#C5A059] bg-white px-3 py-3 text-center text-[#243B2B]">
            <img
              src="/images/stickers/vn-white-lily.webp"
              alt="Hoa bách hợp trắng"
              className="pointer-events-none absolute -bottom-3 -right-3 h-16 w-16 -scale-x-100 object-contain opacity-95"
            />
            <span className="relative z-10 text-[8px] font-bold uppercase tracking-[0.24em] text-[#8C6B28]">
              LỄ THÀNH HÔN
            </span>
            <h3 className="relative z-10 mt-1 font-serif text-base font-bold uppercase tracking-wider text-[#243B2B]">
              <SmartCoupleNames left={groomName} sep="&" right={brideName} />
            </h3>
            <p className="relative z-10 mt-1 border-t border-[#C5A059]/45 pt-1 text-[10px] font-semibold text-[#3D5A45]">
              {shortDate} • {weddingTimeDisplay}
            </p>
          </div>
        ),
      };
    }

    if (coverLayout === 'vn-hoa-xanh-navy') {
      return {
        subtitle: 'WEDDING INVITATION • HOA XANH NAVY TINH KHÔI',
        buttonLabel: 'Chạm Đôi Tim Mở Thiệp Hoa Xanh Navy',
        cardContent: (
          <div className="relative flex w-full flex-col items-center overflow-hidden rounded-xl bg-[#F8FAFC] px-3 py-2.5 text-center text-[#1E3A5F]">
            <img
              src="/images/stickers/vn-navy-floral.webp"
              alt="Hoa xanh Navy"
              className="pointer-events-none absolute -right-4 -top-4 h-20 w-20 object-contain opacity-90"
            />
            <img
              src="/images/stickers/vn-navy-floral.webp"
              alt="Hoa xanh Navy"
              className="pointer-events-none absolute -bottom-4 -left-4 h-16 w-16 rotate-180 object-contain opacity-85"
            />
            <span className="relative z-10 text-[8px] font-bold uppercase tracking-[0.26em] text-[#64748B]">
              WEDDING INVITATION
            </span>
            <h3
              style={{ fontFamily: '"Great Vibes", "Dancing Script", cursive' }}
              className="relative z-10 mt-1 text-2xl font-normal leading-tight text-[#1E3A5F]"
            >
              <SmartCoupleNames left={groomName} sep="♡" sepText="♡" right={brideName} />
            </h3>
            <span className="relative z-10 mt-1 border-y border-[#1E3A5F]/50 px-3 py-0.5 font-serif text-[11px] font-bold tracking-[0.16em] text-[#0F172A]">
              {shortDate}
            </span>
            <span className="relative z-10 mt-1 text-xs text-[#DC2626]">♥♥</span>
          </div>
        ),
      };
    }

    if (coverLayout === 'vn-vu-quy-hoa-hong') {
      return {
        subtitle: 'LỄ VU QUY • THIỆP GẬP SONG HỶ HOA HỒNG ĐỎ',
        buttonLabel: 'Mở Cánh Thiệp Song Hỷ Hoa Hồng',
        cardContent: (
          <div className="relative flex w-full flex-col items-center overflow-hidden rounded-xl border-2 border-[#D62828] bg-white px-3 pb-2.5 pt-7 text-center text-[#C81E2B]">
            <img
              src="/images/stickers/vn-rose-garland.webp"
              alt="Hoa hồng đỏ trắng"
              className="pointer-events-none absolute inset-x-0 top-0 h-10 w-full object-cover object-top"
            />
            <span className="relative z-10 bg-[#5B4037] px-3 py-0.5 text-[8px] font-bold uppercase tracking-[0.22em] text-white">
              LỄ VU QUY
            </span>
            <h3
              style={{ fontFamily: '"Dancing Script", cursive' }}
              className="relative z-10 mt-1 text-xl font-bold leading-tight text-[#C81E2B]"
            >
              <SmartCoupleNames left={brideName} sep="♡" sepText="♡" right={groomName} />
            </h3>
            <p className="relative z-10 mt-0.5 text-[10px] font-semibold text-[#4B5563]">
              {shortDate} • {weddingTimeDisplay}
            </p>
          </div>
        ),
      };
    }

    const vnHeritageMeta: Partial<
      Record<
        TemplateCoverLayout,
        {
          subtitle: string;
          buttonLabel: string;
          badge: string;
          bgClass: string;
          textClass: string;
          borderClass: string;
          emblem: string;
        }
      >
    > = {
      'vn-trau-cau-xanh': {
        subtitle: 'TRẦU CAU NÊN DUYÊN • QUÊ HƯƠNG BẮC BỘ',
        buttonLabel: 'Mở Thiệp Trầu Cau Xanh Lá',
        badge: 'LỄ THÀNH HÔN • TRẦU CAU',
        bgClass: 'bg-[#FAF6ED]',
        textClass: 'text-[#1B4332]',
        borderClass: 'border-[#2D6A4F]',
        emblem: '🍃',
      },
      'vn-sen-hong-thuan-viet': {
        subtitle: 'HƯƠNG SEN ĐỒNG THÁP • CỬA TRĂNG THUẦN VIỆT',
        buttonLabel: 'Mở Cánh Thiệp Sen Hồng',
        badge: 'LỄ VU QUY • SEN HỒNG',
        bgClass: 'bg-[#FFF5F8]',
        textClass: 'text-[#831843]',
        borderClass: 'border-[#EC4899]',
        emblem: '🪷',
      },
      'vn-ao-dai-do-son': {
        subtitle: 'ÁO DÀI ĐỎ SON • NGHĨA TÌNH TRĂM NĂM',
        buttonLabel: 'Mở Thiệp Áo Dài Đỏ Son',
        badge: 'SONG HỶ • ÁO DÀI VIỆT',
        bgClass: 'bg-[#991B1B]',
        textClass: 'text-[#FDE68A]',
        borderClass: 'border-[#FDE68A]/70',
        emblem: '囍',
      },
      'vn-tre-ngoc-lang-que': {
        subtitle: 'GIẤY DÓ TRÚC XANH • BÌNH YÊN MÁI NHÀ',
        buttonLabel: 'Trải Cuốn Thư Giấy Dó Trúc Xanh',
        badge: 'GIẤY DÓ • TRÚC XANH',
        bgClass: 'bg-[#F5EFE2]',
        textClass: 'text-[#3E2723]',
        borderClass: 'border-[#5C4033]',
        emblem: '🎋',
      },
      'vn-hoa-mai-nam-bo': {
        subtitle: 'SẮC MAI VÀNG PHƯƠNG NAM • LỄ TÂN HÔN',
        buttonLabel: 'Mở Thiệp Hoa Mai Vàng Nam Bộ',
        badge: 'VU QUY • MAI VÀNG',
        bgClass: 'bg-[#B91C1C]',
        textClass: 'text-[#FEF08A]',
        borderClass: 'border-[#FACC15]',
        emblem: '🌼',
      },
      'vn-dong-son-lac-viet': {
        subtitle: 'TRỐNG ĐỒNG ĐÔNG SƠN • HÀO KHÍ LẠC VIỆT',
        buttonLabel: 'Mở Cổng Hỷ Trống Đồng Đông Sơn',
        badge: 'ĐẠI LỄ THÀNH HÔN • LẠC VIỆT',
        bgClass: 'bg-[#3A0A0D]',
        textClass: 'text-[#F5DFA9]',
        borderClass: 'border-[#E5C158]',
        emblem: '☀️',
      },
      'vn-cung-dinh-hue': {
        subtitle: 'HOÀNG THÀNH CỐ ĐÔ HUẾ • PHÁP LAM NGŨ SẮC',
        buttonLabel: 'Mở Cổng Ngọ Môn Cố Đô Huế',
        badge: 'PHÁP LAM CUNG ĐÌNH HUẾ',
        bgClass: 'bg-[#0E223D]',
        textClass: 'text-[#F5DFA9]',
        borderClass: 'border-[#E5C158]',
        emblem: '🏛️',
      },
      'vn-long-phung-son-mai': {
        subtitle: 'SƠN MÀI DÁT VÀNG 24K • LONG PHỤNG SUM VẦY',
        buttonLabel: 'Mở Hộp Sơn Mài Dát Vàng',
        badge: 'SƠN MÀI DÁT VÀNG • 24K',
        bgClass: 'bg-[#0C0A09]',
        textClass: 'text-[#F5C451]',
        borderClass: 'border-[#F5C451]',
        emblem: '囍',
      },
      'vn-den-long-hoi-an': {
        subtitle: 'ĐÊM HỘI AN ĐÈN LỒNG • PHỐ HỘI HOA ĐĂNG',
        buttonLabel: 'Mở Cánh Thiệp Đêm Hội An',
        badge: 'PHỐ HỘI • ĐÈN LỒNG',
        bgClass: 'bg-[#2B1208]',
        textClass: 'text-[#FDE68A]',
        borderClass: 'border-[#F59E0B]',
        emblem: '🏮',
      },
      'vn-cuon-thu-hoang-gia': {
        subtitle: 'CHIẾU THƯ PHƯỢNG HOÀNG • SẮC PHONG ĐẾ ĐÔ',
        buttonLabel: 'Mở Dây Lụa Trải Chiếu Thư',
        badge: 'CHIẾU THƯ ĐẠI HỶ',
        bgClass: 'bg-[#FBF1D4]',
        textClass: 'text-[#7F1D1D]',
        borderClass: 'border-[#991B1B]',
        emblem: '📜',
      },
    };

    const m = vnHeritageMeta[coverLayout];
    if (!m) return null;
    return {
      subtitle: m.subtitle,
      buttonLabel: m.buttonLabel,
      cardContent: (
        <div
          className={`flex w-full flex-col items-center rounded-xl border-2 ${m.borderClass} ${m.bgClass} ${m.textClass} px-3 py-2.5 text-center`}
        >
          <span className="text-[8px] font-extrabold uppercase tracking-[0.22em] opacity-85">
            {m.emblem} {m.badge}
          </span>
          <img
            src={coverPhoto}
            alt={`${groomName} & ${brideName}`}
            className={`mt-1.5 h-12 w-12 rounded-full border-2 ${m.borderClass} object-cover shadow`}
          />
          <h3 className="mt-1.5 font-serif text-base font-bold leading-tight">
            <SmartCoupleNames left={groomName} sep="&" right={brideName} />
          </h3>
          <p className="mt-0.5 text-[10px] font-semibold opacity-80">
            {shortDate} • {weddingTimeDisplay}
          </p>
        </div>
      ),
    };
  })();

  const bespokeInnerCard = vnCustomEnvelope
    ? vnCustomEnvelope.cardContent
    : bespokeMeta ? (
    <div className="flex w-full flex-col items-center text-center">
      <span className="rounded-full bg-black/10 px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.2em]">
        {bespokeMeta.badge}
      </span>
      <div className="mt-2 flex items-center justify-center gap-2">
        <img
          src={coverPhoto}
          alt={`${groomName} ${brideName}`}
          className="h-14 w-20 rounded-xl border border-current/25 object-cover shadow-md sm:h-16 sm:w-24"
        />
        <img
          src={bespokeMeta.sticker}
          alt={bespokeMeta.badge}
          className="h-14 w-14 object-contain drop-shadow-md sm:h-16 sm:w-16"
        />
      </div>
      <h3 className="mt-2 font-serif text-lg font-bold leading-tight sm:text-xl">
        {isBirthday ? groomName : <SmartCoupleNames left={groomName} sep="&" right={brideName} />}
      </h3>
      <p className="mt-0.5 text-[11px] font-semibold opacity-80">
        {shortDate} • {weddingTimeDisplay}
      </p>
    </div>
  ) : undefined;

  return (
    <Envelope3DStage
      isOpen={isOpen}
      onStartOpen={onStartOpen}
      onFinishingStart={onFinishingStart}
      onPeekChange={onPeekChange}
      onOpen={onOpen}
      groomName={groomName}
      brideName={brideName}
      groomAvatarUrl={groomAvatarUrl}
      brideAvatarUrl={brideAvatarUrl}
      coverPhoto={coverPhoto}
      weddingDateDisplay={weddingDateDisplay}
      shortDate={shortDate}
      weddingTimeDisplay={weddingTimeDisplay}
      themeId={themeId}
      coverLayout={coverLayout}
      envelopeStyle={envelopeStyle}
      bespokeVariant={bespokeVariant}
      isVip={isVip}
      isBirthday={isBirthday}
      birthdayAge={birthdayAge}
      contained={contained}
      guestName={guestName}
      normalizedPasscode={normalizedPasscode}
      pinInput={pinInput}
      pinError={pinError}
      onPinChange={(val) => {
        setPinInput(val);
        if (pinError) setPinError(false);
      }}
      onValidatePin={validatePin}
      oceanRouteLabel={oceanRouteLabel}
      customCardContent={bespokeInnerCard}
      customSubtitle={vnCustomEnvelope?.subtitle || bespokeMeta?.subtitle}
      customButtonLabel={vnCustomEnvelope?.buttonLabel || bespokeMeta?.buttonLabel}
    />
  );
};
