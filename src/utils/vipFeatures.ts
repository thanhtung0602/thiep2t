import { VipAmbientEffect, VipDressCodeConfig, WeddingCardData } from '../types/wedding';

export interface DressCodePreset {
  id: string;
  label: string;
  note: string;
  colors: string[];
}

export const DRESS_CODE_PRESETS: DressCodePreset[] = [
  {
    id: 'ivory-champagne',
    label: 'Kem Ngà & Vàng Champagne',
    note: 'Ưu tiên tông trắng kem, be sữa hoặc vàng champagne nhẹ nhàng để ảnh tiệc thật đồng điệu.',
    colors: ['#FAF8F5', '#E8D5B7', '#C5A059', '#6B5B45'],
  },
  {
    id: 'royal-crimson',
    label: 'Đỏ Nhung & Vàng Son',
    note: 'Trang phục áo dài truyền thống hoặc dạ hội tông đỏ đô, kem ngà và ánh kim sang trọng.',
    colors: ['#8B1E24', '#D4AF37', '#FAF3E6', '#2B1B17'],
  },
  {
    id: 'garden-olive',
    label: 'Sân Vườn Olive & Be',
    note: 'Phong cách tự nhiên với sắc xanh lá sage, be cát, nâu gỗ và trắng tinh khôi.',
    colors: ['#5F6F52', '#A3B18A', '#F3EDE2', '#C5A059'],
  },
  {
    id: 'midnight-gala',
    label: 'Black Tie • Đêm Sao Gala',
    note: 'Tiệc tối sang trọng với gam đen huyền, xanh navy, bạc ánh kim và vàng champagne.',
    colors: ['#0F172A', '#1E293B', '#E2C275', '#F8FAFC'],
  },
  {
    id: 'pastel-sakura',
    label: 'Hồng Pastel & Trắng Ngọt Ngào',
    note: 'Nhẹ nhàng, trẻ trung với tông hồng phấn, kem sữa và xanh pastel.',
    colors: ['#FBCFE8', '#F472B6', '#FFFDF7', '#BAE6FD'],
  },
  {
    id: 'genz-slay',
    label: 'Gen Z Slay • Đen & Neon',
    note: 'Lên outfit thật cháy với tông đen cá tính, bạc ánh kim, hồng neon hoặc tím hologram!',
    colors: ['#140A29', '#FF3D9A', '#22D3EE', '#FDE047'],
  },
];

export const VIP_EFFECT_OPTIONS: { id: VipAmbientEffect; label: string; emoji: string; desc: string }[] = [
  { id: 'auto', label: 'Mặc định theo mẫu', emoji: '✨', desc: 'Tự động khớp màu thiệp' },
  { id: 'petals', label: 'Cánh Hoa Rơi', emoji: '🌸', desc: 'Hoa hồng & anh đào lãng mạn' },
  { id: 'gold-sparkle', label: 'Bụi Sao Vàng Kim', emoji: '🌟', desc: 'Ánh kim lấp lánh sang trọng' },
  { id: 'hearts', label: 'Mưa Trái Tim', emoji: '💖', desc: 'Tim hồng bay nhẹ ngọt ngào' },
  { id: 'snow', label: 'Tuyết Pha Lê', emoji: '❄️', desc: 'Bông tuyết trong veo cổ tích' },
  { id: 'confetti', label: 'Pháo Giấy Lễ Hội', emoji: '🎉', desc: 'Rộn ràng cho tiệc cưới & sinh nhật' },
];

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Strictly extracts an 11-char YouTube video ID from standard watch, short, embed, or youtu.be URLs.
 * Returns null for any untrusted URL to prevent XSS / open iframe injection.
 */
export function extractYouTubeVideoId(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  if (YOUTUBE_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();

    if (host === 'youtu.be') {
      const seg = parsed.pathname.split('/').filter(Boolean)[0] || '';
      return YOUTUBE_ID_REGEX.test(seg) ? seg : null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = parsed.searchParams.get('v');
      if (vParam && YOUTUBE_ID_REGEX.test(vParam)) {
        return vParam;
      }
      const parts = parsed.pathname.split('/').filter(Boolean);
      if ((parts[0] === 'shorts' || parts[0] === 'embed' || parts[0] === 'live') && parts[1]) {
        return YOUTUBE_ID_REGEX.test(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function toSafeYouTubeEmbedUrl(rawUrl?: string | null): string | null {
  const id = extractYouTubeVideoId(rawUrl);
  if (!id) return null;
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`;
}

export function sanitizeVipPasscode(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  return raw.replace(/[^a-zA-Z0-9]/g, '').slice(0, 8);
}

export function normalizeDressCode(cfg?: VipDressCodeConfig | null): VipDressCodeConfig | null {
  if (!cfg || !Array.isArray(cfg.colors) || cfg.colors.length === 0) return null;
  const safeColors = cfg.colors
    .filter((c) => typeof c === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(c.trim()))
    .slice(0, 6);
  if (safeColors.length === 0) return null;
  return {
    title: cfg.title?.trim() || 'Dress Code • Trang Phục Tham Dự',
    note: cfg.note?.trim() || '',
    colors: safeColors,
  };
}

export function buildPersonalizedGuestUrl(origin: string, slug: string, guestName: string): string {
  const cleanName = guestName.trim();
  const base = `${origin.replace(/\/$/, '')}/cuoi/${encodeURIComponent(slug)}`;
  if (!cleanName) return base;
  return `${base}?khach=${encodeURIComponent(cleanName)}`;
}

export function buildZaloInviteMessage(
  card: Pick<WeddingCardData, 'groom' | 'bride' | 'weddingDateDisplay' | 'weddingTimeDisplay'>,
  guestName: string,
  inviteUrl: string,
  isBirthday: boolean
): string {
  const greeting = guestName.trim() ? `Trân trọng kính mời ${guestName.trim()}` : 'Trân trọng kính mời bạn';
  if (isBirthday) {
    return `${greeting} đến chung vui buổi tiệc sinh nhật của ${card.groom.shortName} vào lúc ${card.weddingTimeDisplay}, ${card.weddingDateDisplay}!\nXem thiệp mời điện tử tại đây: ${inviteUrl}`;
  }
  return `${greeting} đến dự lễ thành hôn của ${card.groom.shortName} & ${card.bride.shortName} vào lúc ${card.weddingTimeDisplay}, ${card.weddingDateDisplay}.\nSự hiện diện của bạn là niềm vinh hạnh lớn của hai gia đình!\nXem thiệp mời riêng dành cho bạn tại đây: ${inviteUrl}`;
}
