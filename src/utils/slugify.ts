export function slugifyVietnamese(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '');
}

export function buildVietQrUrl(
  bankId: string,
  accountNumber: string,
  accountHolder?: string,
  amount?: number,
  addInfo?: string
): string {
  const cleanAcc = accountNumber.replace(/[^a-zA-Z0-9]/g, '');
  const base = `https://img.vietqr.io/image/${encodeURIComponent(bankId)}-${encodeURIComponent(cleanAcc)}-compact2.png`;
  const params = new URLSearchParams();
  if (amount && amount > 0) {
    params.set('amount', String(Math.round(amount)));
  }
  params.set('addInfo', addInfo || 'Mung cuoi tram nam hanh phuc');
  if (accountHolder) {
    params.set('accountName', accountHolder);
  }
  return `${base}?${params.toString()}`;
}

export function formatRelativeDateVi(isoString: string): string {
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) {
      return 'Vừa xong';
    }
    return date.toLocaleDateString('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return 'Vừa xong';
  }
}

export function sanitizeExternalUrl(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '#';
  const trimmed = raw.trim();
  if (!trimmed) return '#';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;

  // Smartly extract shortened Google Maps share links (e.g. maps.app.goo.gl/... or multi-line app share text)
  const mapsShareMatch = trimmed.match(
    /(?:https?:\/\/)?((?:maps\.app\.goo\.gl|goo\.gl\/maps|maps\.google\.[a-z.]+|www\.google\.[a-z.]+\/maps|google\.[a-z.]+\/maps)[^\s"'<>]*)/i
  );
  const candidate = mapsShareMatch
    ? (/^https?:\/\//i.test(mapsShareMatch[0]) ? mapsShareMatch[0] : `https://${mapsShareMatch[0]}`).replace(
        /[),.;]+$/,
        ''
      )
    : trimmed;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // Reject malformed or dangerous URLs (e.g. javascript:, data:)
  }
  return '#';
}

/** Same validation as sanitizeExternalUrl, but returns '' instead of '#' for clean empty-URL fallbacks. */
export function sanitizeExternalUrlOrEmpty(raw?: string | null): string {
  const cleaned = sanitizeExternalUrl(raw);
  return cleaned === '#' ? '' : cleaned;
}

export async function copyTextSafely(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea fallback
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
