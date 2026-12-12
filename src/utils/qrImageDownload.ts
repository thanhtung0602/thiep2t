// High-resolution PNG QR image exporter for Desktop, Android Gallery & iOS Photos

export interface QrCardRenderOptions {
  title?: string;
  subtitle?: string;
  size?: number;
}

function isIosDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

/**
 * Converts a rendered <svg> QR element into a crisp, high-res PNG Blob + Data URL
 * formatted as a clean white card so phone Photo Galleries & banking/camera apps scan it instantly.
 */
export async function renderQrSvgToPng(
  svgEl: SVGSVGElement,
  options: QrCardRenderOptions = {}
): Promise<{ blob: Blob; dataUrl: string }> {
  const { title, subtitle, size = 1024 } = options;
  const hasFooter = Boolean(title || subtitle);
  const padding = Math.round(size * 0.11);
  const qrSize = size - padding * 2;
  const footerHeight = hasFooter ? Math.round(size * 0.17) : 0;
  const totalHeight = size + footerHeight;

  const clonedSvg = svgEl.cloneNode(true) as SVGSVGElement;
  if (!clonedSvg.getAttribute('xmlns')) {
    clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  }
  clonedSvg.setAttribute('width', String(qrSize));
  clonedSvg.setAttribute('height', String(qrSize));

  const svgString = new XMLSerializer().serializeToString(clonedSvg);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Không thể chuyển đổi mã QR sang ảnh PNG'));
      el.src = svgUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = totalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Trình duyệt không hỗ trợ xuất ảnh PNG');
    }

    // Crisp pure white background (essential for scanners & Photos gallery)
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, totalHeight);

    // Subtle luxury champagne border
    ctx.strokeStyle = '#E5D3B3';
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, size - 48, totalHeight - 48);

    // Draw high-res QR code centered
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, padding, padding, qrSize, qrSize);

    // Optional couple / caption footer
    if (hasFooter) {
      ctx.imageSmoothingEnabled = true;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (title) {
        ctx.fillStyle = '#2C2420';
        ctx.font = `700 ${Math.round(size * 0.042)}px Georgia, "Times New Roman", serif`;
        ctx.fillText(title, size / 2, size + Math.round(footerHeight * 0.22), size - padding * 1.4);
      }

      if (subtitle) {
        ctx.fillStyle = '#8F6E2C';
        ctx.font = `600 ${Math.round(size * 0.026)}px system-ui, -apple-system, sans-serif`;
        ctx.fillText(
          subtitle,
          size / 2,
          size + Math.round(footerHeight * (title ? 0.62 : 0.42)),
          size - padding * 1.4
        );
      }
    }

    const dataUrl = canvas.toDataURL('image/png');
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => {
        if (b) resolve(b);
        else reject(new Error('Không thể tạo tệp ảnh PNG'));
      }, 'image/png');
    });

    return { blob, dataUrl };
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

/**
 * Fetches an external QR image URL (e.g. VietQR) and converts it into a clean local PNG Blob.
 */
export async function fetchImageUrlToPngBlob(imageUrl: string): Promise<Blob | null> {
  try {
    const res = await fetch(imageUrl, { mode: 'cors' });
    if (!res.ok) return null;
    const rawBlob = await res.blob();
    if (rawBlob.type === 'image/png' || rawBlob.type === 'image/jpeg') {
      return rawBlob;
    }
    // Re-encode to PNG via canvas if format differs
    const objUrl = URL.createObjectURL(rawBlob);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = objUrl;
      });
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || 900;
      canvas.height = img.naturalHeight || 900;
      const ctx = canvas.getContext('2d');
      if (!ctx) return rawBlob;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    } finally {
      URL.revokeObjectURL(objUrl);
    }
  } catch {
    return null;
  }
}

/**
 * Saves a PNG Blob so it lands in the user's Photos/Gallery library:
 * - iOS (iPhone/iPad): uses native Web Share Sheet with PNG file so "Lưu hình ảnh / Save Image"
 *   writes directly into Apple Photos (instead of Files app).
 * - Android & Desktop: triggers a real image/png download (Android MediaStore indexes .png
 *   downloads directly into Gallery / Thư viện ảnh).
 */
export async function saveQrPngBlob(
  blob: Blob,
  fileName: string,
  shareTitle = 'Mã QR Thiệp 2T'
): Promise<'shared' | 'downloaded'> {
  const safeName = fileName.endsWith('.png') ? fileName : `${fileName}.png`;

  // On iOS, Web Share with a File is the only web API that lets users tap "Lưu hình ảnh" into Photos
  if (
    isIosDevice() &&
    typeof navigator !== 'undefined' &&
    typeof File !== 'undefined' &&
    typeof navigator.share === 'function'
  ) {
    try {
      const file = new File([blob], safeName, { type: 'image/png' });
      const navWithCanShare = navigator as Navigator & {
        canShare?: (data: ShareData) => boolean;
      };
      if (!navWithCanShare.canShare || navWithCanShare.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: shareTitle,
        });
        return 'shared';
      }
    } catch (err) {
      // If user dismissed share sheet, don't force an extra download
      if (err instanceof Error && err.name === 'AbortError') {
        return 'shared';
      }
      // Otherwise fall through to standard PNG download
    }
  }

  // Standard PNG file download (Android Gallery & Desktop)
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = safeName;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'downloaded';
}
