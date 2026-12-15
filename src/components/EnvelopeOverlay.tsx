import React, { useState } from 'react';
import { HeroCharacterFrame, STICKER_IMG } from '../data/themeStickerPacks';
import { Envelope3DStyleOption, TemplateCoverLayout, ThemeId } from '../types/wedding';
import { resolveBespokeEnvelopeVariant } from './BespokeEnvelopeCovers';
import { Envelope3DStage } from './Envelope3DStage';

interface EnvelopeOverlayProps {
  isOpen: boolean;
  onStartOpen?: () => void;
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
    'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80';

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
          subtitle: '🔔 Hộp Quà Cánh Cửa Hạnh Phúc 3D',
          badge: 'CÁNH CỬA THẦN KỲ',
          sticker: STICKER_IMG.robocat,
          buttonLabel: 'Mở Nơ Hộp Quà Cánh Cửa 3D',
        };
      case 'pirate-wanted':
        return {
          subtitle: '⚓ Thẻ Bài Hải Tặc 3D',
          badge: 'WANTED • DEAD OR MARRIED',
          sticker: STICKER_IMG.pirateHat,
          buttonLabel: 'Lật Thẻ Truy Nã Hải Tặc 3D',
        };
      case 'forest-spirit':
        return {
          subtitle: '🍃 Hộp Quà Khu Rừng Thần Tiên 3D',
          badge: 'FOREST WEDDING STORY',
          sticker: STICKER_IMG.forestSpirit,
          buttonLabel: 'Mở Hộp Quà Khu Rừng 3D',
        };
      case 'magic-moon':
        return {
          subtitle: '🌙 Thẻ Bài Ánh Trăng Phép Thuật 3D',
          badge: 'MAGIC MOONLIGHT INVITE',
          sticker: STICKER_IMG.magicMoon,
          buttonLabel: 'Lật Thẻ Bài Ánh Trăng 3D',
        };
      case 'electric-card':
        return {
          subtitle: '⚡ Thẻ Bài Điện Quang 3D • HP 9999',
          badge: 'RARE WEDDING CARD',
          sticker: STICKER_IMG.electricMascot,
          buttonLabel: 'Lật Thẻ Bài Điện Quang 3D',
        };
      case 'cartoon-birthday':
        return {
          subtitle: '🎂 Hộp Quà Sinh Nhật Hoạt Hình 3D',
          badge: birthdayAge || 'HAPPY BIRTHDAY',
          sticker: STICKER_IMG.bdayRobocat,
          buttonLabel: 'Mở Nơ Hộp Quà Sinh Nhật 3D',
        };
      case 'genz-news':
        return {
          subtitle: '🔴 LIVE • THẺ TIN NÓNG HẾT Ế 3D',
          badge: 'CHÍNH THỨC THOÁT Ế',
          sticker: STICKER_IMG.weddingChibi,
          buttonLabel: 'Lật Thẻ Tin Nóng Hết Ế 3D',
        };
      case 'genz-bill':
        return {
          subtitle: '🧾 BAO HÓA ĐƠN CHỐT ĐƠN 3D',
          badge: 'PAID IN FULL • 100% YÊU',
          sticker: STICKER_IMG.weddingChibi,
          buttonLabel: 'Rút Hóa Đơn Chốt Đơn 3D',
        };
      case 'genz-groupchat':
        return {
          subtitle: '💬 THẺ NHÓM CHAT HỘI BẠN THÂN 3D',
          badge: 'KÈO THƠM CƯỚI NGAY',
          sticker: STICKER_IMG.weddingChibi,
          buttonLabel: 'Lật Thẻ Kèo Cưới 3D',
        };
      case 'genz-tour':
        return {
          subtitle: '🪩 BAO VÉ WORLD TOUR SLAY 3D',
          badge: 'VIP ALL-ACCESS PASS',
          sticker: STICKER_IMG.magicMoon,
          buttonLabel: 'Rút Vé VIP World Tour 3D',
        };
      case 'genz-playlist':
        return {
          subtitle: '🎵 VỎ ĐĨA NHẠC LOVE PLAYLIST 3D',
          badge: 'NOW PLAYING • FOREVER',
          sticker: STICKER_IMG.magicMoon,
          buttonLabel: 'Rút Đĩa Nhạc Tình Yêu 3D',
        };
      case 'manga-panel':
        return {
          subtitle: '📖 SỔ TRUYỆN TRANH MANGA 3D',
          badge: 'CHAPTER FINAL • MARRIED',
          sticker: STICKER_IMG.weddingChibi,
          buttonLabel: 'Lật Trang Truyện Tranh 3D',
        };
      case 'genz-story':
        return {
          subtitle: '📸 THẺ CLOSE FRIENDS STORY 3D',
          badge: 'SAVE THE DATE',
          sticker: STICKER_IMG.weddingChibi,
          buttonLabel: 'Lật Thẻ Story Hôm Nay 3D',
        };
      case 'webtoon-chat':
        return {
          subtitle: '💌 THẺ WEBTOON ROMANCE 3D',
          badge: 'NEW EPISODE • WEDDING',
          sticker: STICKER_IMG.weddingChibi,
          buttonLabel: 'Lật Thẻ Webtoon 3D',
        };
      default:
        return null;
    }
  })();

  const bespokeInnerCard = bespokeMeta ? (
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
        {isBirthday ? groomName : `${groomName} & ${brideName}`}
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
      customSubtitle={bespokeMeta?.subtitle}
      customButtonLabel={bespokeMeta?.buttonLabel}
    />
  );
};
