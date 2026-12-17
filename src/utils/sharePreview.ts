import { WeddingCardData } from '../types/wedding';
import { isBirthdayCard } from './cardDesignSystem';
import { DEFAULT_OG_IMAGE, SITE_ORIGIN } from './seo';

export interface InvitationPreviewMeta {
  title: string;
  description: string;
  siteName: string;
  image: string;
  canonicalPath: string;
}

export interface SharePreviewPreset {
  id: 'warm-formal' | 'romantic-sweet' | 'trendy-fun' | 'curious-envelope';
  emoji: string;
  label: string;
  build: (
    card: Pick<
      WeddingCardData,
      'groom' | 'bride' | 'weddingDateDisplay' | 'weddingTimeDisplay' | 'events' | 'customDesign'
    >,
    isBirthday: boolean
  ) => { title: string; description: string };
}

function getPrimaryVenue(
  card: Pick<WeddingCardData, 'events'>
): string {
  const first = card.events?.[0];
  return (first?.venueName || first?.address || '').trim();
}

function formatDateTimeSnippet(
  card: Pick<WeddingCardData, 'weddingDateDisplay' | 'weddingTimeDisplay'>
): string {
  const time = (card.weddingTimeDisplay || '').trim();
  const date = (card.weddingDateDisplay || '').trim();
  if (time && date) return `${time} • ${date}`;
  return date || time;
}

export const SHARE_PREVIEW_PRESETS: SharePreviewPreset[] = [
  {
    id: 'warm-formal',
    emoji: '💌',
    label: 'Ấm áp & Sang trọng',
    build: (card, isBirthday) => {
      const when = formatDateTimeSnippet(card);
      const venue = getPrimaryVenue(card);
      const whenVenue = [when, venue ? `tại ${venue}` : ''].filter(Boolean).join(' ');
      if (isBirthday) {
        return {
          title: `🎂 Thiệp Mời Sinh Nhật ${card.groom.shortName} • Chạm Mở Quà Ngay!`,
          description: `🎉 Chạm mở thiệp & nghe nhạc chúc mừng sinh nhật! Tiệc diễn ra${whenVenue ? ` ${whenVenue}` : ''} — Xem album kỷ niệm & gửi lời chúc nhé 🎈`,
        };
      }
      return {
        title: `💌 Thiệp Mời Cưới ${card.groom.shortName} & ${card.bride.shortName} • Chạm Mở Phong Bì`,
        description: `✨ Chạm bóc phong bì 3D & nghe nhạc cưới! Hôn lễ${whenVenue ? ` ${whenVenue}` : ''} — Xem album ảnh, bản đồ & gửi lời chúc phúc nhé 💕`,
      };
    },
  },
  {
    id: 'romantic-sweet',
    emoji: '💍',
    label: 'Lãng mạn & Ngọt ngào',
    build: (card, isBirthday) => {
      const when = formatDateTimeSnippet(card);
      const venue = getPrimaryVenue(card);
      const whenVenue = [when, venue ? `tại ${venue}` : ''].filter(Boolean).join(' ');
      if (isBirthday) {
        return {
          title: `🎈 Mời bạn chung vui sinh nhật ${card.groom.shortName} nhé!`,
          description: `✨ Bấm mở tấm thiệp nhỏ đầy bất ngờ dành riêng cho bạn${whenVenue ? ` (${whenVenue})` : ''}. Có nhạc hay & khoảnh khắc đáng yêu đang chờ 🎂`,
        };
      }
      return {
        title: `💍 Chúng mình cưới rồi! Mời bạn mở thiệp ${card.groom.shortName} & ${card.bride.shortName} 💕`,
        description: `🥂 Ngày chung đôi đã điểm${whenVenue ? ` • ${whenVenue}` : ''}! Nhấn bóc phong bì để xem câu chuyện tình yêu, nghe nhạc cưới & chung vui cùng tụi mình nhé 💌`,
      };
    },
  },
  {
    id: 'trendy-fun',
    emoji: '🎉',
    label: 'Trẻ trung & Bắt trend',
    build: (card, isBirthday) => {
      const when = formatDateTimeSnippet(card);
      const venue = getPrimaryVenue(card);
      const whenVenue = [when, venue ? `tại ${venue}` : ''].filter(Boolean).join(' ');
      if (isBirthday) {
        return {
          title: `🥳 Lên đồ đi tiệc sinh nhật ${card.groom.shortName} thôi! Bấm mở thiệp`,
          description: `🎊 Hẹn bạn${whenVenue ? ` ${whenVenue}` : ''} — Bấm xem ngay thiệp mời siêu xinh, bản đồ chỉ đường & xác nhận có mặt nhé 🎁`,
        };
      }
      return {
        title: `🔥 Chốt đơn rồi! ${card.groom.shortName} & ${card.bride.shortName} mời bạn mở thiệp cưới 💌`,
        description: `✨ Cuối cùng ngày này cũng tới${whenVenue ? ` (${whenVenue})` : ''}! Chạm xé phong bì 3D, nghe nhạc xịn, xem ảnh đẹp & giữ chỗ ngay nha 🥂`,
      };
    },
  },
  {
    id: 'curious-envelope',
    emoji: '✨',
    label: 'Gợi tò mò muốn bấm',
    build: (card, isBirthday) => {
      const when = formatDateTimeSnippet(card);
      if (isBirthday) {
        return {
          title: `🎁 Có một tấm thiệp bí mật từ ${card.groom.shortName} gửi riêng bạn — Chạm mở!`,
          description: `🎈 Nhấn mở phong bì để khám phá thời gian${when ? ` (${when})` : ''}, địa điểm tiệc vui & những khoảnh khắc đặc biệt đang chờ bạn ✨`,
        };
      }
      return {
        title: `💌 Có phong bì đặc biệt từ ${card.groom.shortName} & ${card.bride.shortName} — Chạm mở nhé!`,
        description: `✨ Bấm bóc phong bì cưới 3D để xem ngày giờ hôn lễ${when ? ` (${when})` : ''}, album ảnh ngọt ngào & gửi lời chúc yêu thương đến tụi mình 💕`,
      };
    },
  },
];

export function resolveShareableOgImage(rawUrl?: string): string {
  const cleaned = (rawUrl || '').trim();
  if (!cleaned || cleaned.startsWith('data:') || cleaned.startsWith('blob:')) {
    return DEFAULT_OG_IMAGE;
  }
  if (/^https?:\/\//i.test(cleaned)) {
    return cleaned;
  }
  if (cleaned.startsWith('/')) {
    return `${SITE_ORIGIN}${cleaned}`;
  }
  return DEFAULT_OG_IMAGE;
}

/**
 * Generates high-CTR Messenger / Zalo / social link-preview metadata
 * (both for client-side SEO sync and live Studio preview cards).
 */
export function buildInvitationPreviewMeta(
  card: WeddingCardData,
  guestName?: string
): InvitationPreviewMeta {
  const isBday = isBirthdayCard(card);
  const cleanGuest = (guestName || '').trim().slice(0, 64);
  const when = formatDateTimeSnippet(card);
  const venue = getPrimaryVenue(card);
  const whenVenue = [when, venue ? `tại ${venue}` : ''].filter(Boolean).join(' ');

  const customTitle = card.customDesign?.sharePreviewTitle?.trim();
  const customDesc = card.customDesign?.sharePreviewDescription?.trim();

  let title: string;
  let description: string;

  if (cleanGuest) {
    if (isBday) {
      title = `🎂 Kính mời ${cleanGuest} mở thiệp sinh nhật ${card.groom.shortName}!`;
      description =
        customDesc ||
        `🎉 Chạm mở thiệp & nghe nhạc chúc mừng! Tiệc sinh nhật${whenVenue ? ` ${whenVenue}` : ''} — Rất mong được đón ${cleanGuest} đến chung vui 🎈`;
    } else {
      title = `💌 Kính mời ${cleanGuest} mở thiệp cưới ${card.groom.shortName} & ${card.bride.shortName}`;
      description =
        customDesc ||
        `✨ Chạm bóc phong bì 3D & nghe nhạc cưới! Hôn lễ${whenVenue ? ` ${whenVenue}` : ''} — Rất mong được đón ${cleanGuest} chung vui cùng hai gia đình 💕`;
    }
  } else {
    const defaultPreset = SHARE_PREVIEW_PRESETS[0].build(card, isBday);
    title = customTitle || defaultPreset.title;
    description = customDesc || defaultPreset.description;
  }

  const canonicalPath = cleanGuest
    ? `/cuoi/${encodeURIComponent(card.slug)}?khach=${encodeURIComponent(cleanGuest)}`
    : `/cuoi/${encodeURIComponent(card.slug)}`;

  const siteName = card.hideBranding
    ? isBday
      ? 'Thiệp Mời Sinh Nhật'
      : 'Thiệp Mời Hôn Lễ'
    : isBday
      ? 'Thiệp Sinh Nhật Online • Thiệp 2T'
      : 'Thiệp Cưới Online • Thiệp 2T';

  return {
    title,
    description,
    siteName,
    image: resolveShareableOgImage(card.heroPhotoUrl),
    canonicalPath,
  };
}

/**
 * Generates an engaging ready-to-send Messenger / Zalo invitation message
 * designed to make recipients smile and immediately tap the link card.
 */
export function buildMessengerZaloShareMessage(
  card: Pick<
    WeddingCardData,
    'groom' | 'bride' | 'weddingDateDisplay' | 'weddingTimeDisplay' | 'events'
  >,
  guestName: string,
  inviteUrl: string,
  isBirthday: boolean
): string {
  const cleanGuest = guestName.trim();
  const greeting = cleanGuest ? `Trân trọng kính mời ${cleanGuest}` : 'Trân trọng kính mời bạn';
  const when = formatDateTimeSnippet(card);
  const venue = getPrimaryVenue(card);
  const venueLine = venue ? `\n📍 Địa điểm: ${venue}` : '';

  if (isBirthday) {
    return `🎂 ${greeting},\n\nRất vui được gửi đến ${cleanGuest || 'bạn'} tấm thiệp mời dự tiệc sinh nhật của ${card.groom.shortName}${when ? ` vào lúc ${when}` : ''}!${venueLine}\n\n✨ Chạm vào link bên dưới để mở thiệp, nghe nhạc và xem chi tiết buổi tiệc nhé:\n👉 ${inviteUrl}\n\nRất mong được đón ${cleanGuest || 'bạn'} đến chung vui 🎈`;
  }

  return `💌 ${greeting},\n\nChúng mình rất hạnh phúc khi được gửi đến ${cleanGuest || 'bạn'} tấm thiệp mời dự lễ thành hôn của ${card.groom.shortName} & ${card.bride.shortName}${when ? ` vào lúc ${when}` : ''}.${venueLine}\n\n✨ Chạm vào link bên dưới để bóc phong bì 3D, nghe nhạc cưới, xem album ảnh và chỉ đường nhé:\n👉 ${inviteUrl}\n\nSự hiện diện của ${cleanGuest || 'bạn'} là niềm vinh hạnh lớn của hai gia đình 💕`;
}
