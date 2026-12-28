import { WeddingCardData } from '../types/wedding';
import { PrintSheetKind } from '../components/print/PrintPaperSheet';
import {
  extractPrintWeddingDetails,
  PRINT_PAPER_SIZES,
  PrintCardOptions,
  PrintPaperProfile,
} from './printPaperProfile';
import { saveQrPngBlob } from './qrImageDownload';

/**
 * Opens the browser's native Print / Save-as-PDF dialog using a hidden iframe
 * containing ONLY the exact print sheets at real millimeter dimensions (`@page`).
 * Preserves 100% vector text, loaded Google Fonts, images, and SVG QR codes.
 */
export async function printPaperSheetsVectorPdf(
  printStageEl: HTMLElement,
  options: PrintCardOptions,
  docTitle: string
): Promise<void> {
  const sheetNodes = Array.from(
    printStageEl.querySelectorAll<HTMLElement>('[data-print-sheet]')
  );
  if (sheetNodes.length === 0) {
    throw new Error('Không tìm thấy mẫu tờ in để xuất.');
  }

  const firstW = Number(sheetNodes[0].dataset.widthMm || 120);
  const firstH = Number(sheetNodes[0].dataset.heightMm || 170);
  const isWideSheet = firstW > firstH;
  const useA4TwoUp = options.pdfImposition === 'a4-2up' && !isWideSheet;
  const useA4Single = options.pdfImposition === 'a4-2up' && isWideSheet;

  // Collect stylesheets & font links from parent document
  const headStyles = Array.from(
    document.querySelectorAll<HTMLLinkElement | HTMLStyleElement>(
      'link[rel="stylesheet"], style'
    )
  )
    .map((el) => {
      if (el.tagName === 'LINK') {
        const link = el as HTMLLinkElement;
        return `<link rel="stylesheet" href="${link.href}" />`;
      }
      return `<style>${el.textContent || ''}</style>`;
    })
    .join('\n');

  // Clone sheets and convert relative image paths to absolute URLs
  const origin = window.location.origin;
  const clonedSheetsHtml = sheetNodes.map((node) => {
    const clone = node.cloneNode(true) as HTMLElement;
    const wMm = node.dataset.widthMm || String(firstW);
    const hMm = node.dataset.heightMm || String(firstH);
    clone.style.width = `${wMm}mm`;
    clone.style.height = `${hMm}mm`;
    clone.style.boxShadow = 'none';
    clone.style.margin = '0';

    clone.querySelectorAll<HTMLImageElement>('img').forEach((img) => {
      const rawSrc = img.getAttribute('src') || '';
      if (rawSrc.startsWith('/')) {
        img.setAttribute('src', `${origin}${rawSrc}`);
      }
    });
    return clone.outerHTML;
  });

  // Group sheets into printable pages
  let pagesHtml = '';
  if (useA4TwoUp) {
    for (let i = 0; i < clonedSheetsHtml.length; i += 2) {
      const pair = clonedSheetsHtml.slice(i, i + 2).join('\n');
      pagesHtml += `<div class="print-page print-page-a4-2up">${pair}</div>`;
    }
  } else if (useA4Single) {
    pagesHtml = clonedSheetsHtml
      .map((html) => `<div class="print-page print-page-a4-single">${html}</div>`)
      .join('\n');
  } else {
    pagesHtml = clonedSheetsHtml
      .map((html) => `<div class="print-page print-page-exact">${html}</div>`)
      .join('\n');
  }

  const pageRule =
    useA4TwoUp || useA4Single
      ? '@page { size: A4 landscape; margin: 6mm; }'
      : `@page { size: ${firstW}mm ${firstH}mm; margin: 0; }`;

  const printDocHtml = `<!doctype html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>${docTitle.replace(/[<>&"]/g, '')}</title>
  ${headStyles}
  <style>
    ${pageRule}
    * {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
      box-sizing: border-box;
    }
    html, body {
      margin: 0 !important;
      padding: 0 !important;
      background: #ffffff !important;
    }
    .print-page {
      page-break-after: always;
      break-after: page;
    }
    .print-page:last-child {
      page-break-after: auto;
      break-after: auto;
    }
    .print-page-exact {
      width: ${firstW}mm;
      height: ${firstH}mm;
      overflow: hidden;
    }
    .print-page-a4-2up {
      width: 285mm;
      height: 198mm;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10mm;
    }
    .print-page-a4-single {
      width: 285mm;
      height: 198mm;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  </style>
</head>
<body>
  ${pagesHtml}
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '1px';
  iframe.style.height = '1px';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  let cleaned = false;
  let fallbackTimer: number | null = null;
  const removeIframe = () => {
    if (cleaned) return;
    cleaned = true;
    if (fallbackTimer !== null) {
      window.clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
    if (iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
  };

  try {
    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc || !iframe.contentWindow) {
      removeIframe();
      throw new Error('Trình duyệt không hỗ trợ tạo trang in.');
    }
    doc.open();
    doc.write(printDocHtml);
    doc.close();

    // Wait for fonts & images to settle cleanly (max 2.5s)
    await Promise.race([
      (async () => {
        if (doc.fonts?.ready) {
          await doc.fonts.ready;
        }
        const imgs = Array.from(doc.querySelectorAll('img'));
        await Promise.all(
          imgs.map(
            (img) =>
              img.complete
                ? Promise.resolve()
                : new Promise<void>((resolve) => {
                    img.onload = () => resolve();
                    img.onerror = () => resolve();
                  })
          )
        );
      })(),
      new Promise<void>((resolve) => window.setTimeout(resolve, 2500)),
    ]);

    const printWin = iframe.contentWindow;
    const onAfterPrint = () => {
      printWin.removeEventListener('afterprint', onAfterPrint);
      window.removeEventListener('afterprint', onAfterPrint);
      window.setTimeout(removeIframe, 500);
    };
    printWin.addEventListener('afterprint', onAfterPrint);
    window.addEventListener('afterprint', onAfterPrint);
    // Keep iframe alive up to 90s while user configures printer / Save as PDF dialog
    fallbackTimer = window.setTimeout(removeIframe, 90000);

    printWin.focus();
    printWin.print();
  } catch (err) {
    removeIframe();
    throw err;
  }
}

function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src.startsWith('/') ? `${window.location.origin}${src}` : src;
  });
}

function svgToImageSafe(svgEl: SVGSVGElement | null): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!svgEl) {
      resolve(null);
      return;
    }
    try {
      const cloned = svgEl.cloneNode(true) as SVGSVGElement;
      if (!cloned.getAttribute('xmlns')) {
        cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      }
      const xml = new XMLSerializer().serializeToString(cloned);
      const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    } catch {
      resolve(null);
    }
  });
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 3
): number {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return startY;
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length >= maxLines - 1) {
        current = [current, ...words.slice(i + 1)].join(' ');
        break;
      }
    }
  }
  lines.push(current);
  lines.slice(0, maxLines).forEach((line, idx) => {
    ctx.fillText(line, centerX, startY + idx * lineHeight, maxWidth);
  });
  return startY + Math.min(lines.length, maxLines) * lineHeight;
}

function drawFrameOnCanvas(
  ctx: CanvasRenderingContext2D,
  profile: PrintPaperProfile,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.save();
  ctx.translate(x, y);
  const pad = Math.round(w * 0.055);
  const innerPad = Math.round(w * 0.072);

  ctx.strokeStyle = profile.goldFoilColor;
  ctx.lineWidth = Math.max(2, Math.round(w * 0.0032));

  if (profile.frameStyle === 'hexagon') {
    const drawHex = (inset: number, lw: number, alpha: number, color: string) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      const topY = inset;
      const botY = h - inset;
      const shoulderY = inset + h * 0.14;
      const hipY = h - inset - h * 0.14;
      ctx.beginPath();
      ctx.moveTo(w / 2, topY);
      ctx.lineTo(w - inset, shoulderY);
      ctx.lineTo(w - inset, hipY);
      ctx.lineTo(w / 2, botY);
      ctx.lineTo(inset, hipY);
      ctx.lineTo(inset, shoulderY);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    };
    drawHex(pad, Math.max(3, w * 0.0035), 0.9, profile.goldFoilColor);
    drawHex(innerPad, Math.max(1.8, w * 0.002), 0.65, profile.borderColor);
  } else if (profile.frameStyle === 'polygon-gold') {
    const drawOct = (inset: number, lw: number, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = profile.goldFoilColor;
      ctx.lineWidth = lw;
      const cut = w * 0.11;
      ctx.beginPath();
      ctx.moveTo(inset + cut, inset);
      ctx.lineTo(w - inset - cut, inset);
      ctx.lineTo(w - inset, inset + cut);
      ctx.lineTo(w - inset, h - inset - cut);
      ctx.lineTo(w - inset - cut, h - inset);
      ctx.lineTo(inset + cut, h - inset);
      ctx.lineTo(inset, h - inset - cut);
      ctx.lineTo(inset, inset + cut);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    };
    drawOct(pad, Math.max(3, w * 0.0035), 0.88);
    drawOct(innerPad, Math.max(1.5, w * 0.0018), 0.52);
  } else if (
    profile.frameStyle === 'capsule-arch' ||
    profile.frameStyle === 'couture-arch' ||
    profile.frameStyle === 'velvet-arch'
  ) {
    const drawArch = (inset: number, lw: number, alpha: number, color: string) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      const archR = (w - inset * 2) / 2;
      const archCenterY = inset + archR;
      ctx.beginPath();
      ctx.arc(w / 2, archCenterY, archR, Math.PI, 0, false);
      ctx.lineTo(w - inset, h - inset);
      ctx.lineTo(inset, h - inset);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    };
    drawArch(pad, Math.max(3, w * 0.0032), 0.85, profile.goldFoilColor);
    drawArch(innerPad, Math.max(1.6, w * 0.0018), 0.55, profile.borderColor);
  } else {
    ctx.strokeStyle = profile.borderColor;
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
    ctx.save();
    ctx.globalAlpha = 0.6;
    ctx.strokeStyle = profile.goldFoilColor;
    ctx.lineWidth = Math.max(1.5, w * 0.0018);
    ctx.strokeRect(innerPad, innerPad, w - innerPad * 2, h - innerPad * 2);
    ctx.restore();
  }
  ctx.restore();
}

function drawCropMarksOnCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  isDark: boolean,
  showFoldCenter: boolean
) {
  ctx.save();
  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.45)' : 'rgba(40,32,26,0.42)';
  ctx.lineWidth = 2;
  const m = 34;
  // 4 corners
  const corners = [
    [m, 0, m, m],
    [0, m, m, m],
    [w - m, 0, w - m, m],
    [w - m, m, w, m],
    [m, h - m, m, h],
    [0, h - m, m, h - m],
    [w - m, h - m, w - m, h],
    [w - m, h - m, w, h - m],
  ];
  corners.forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  });
  if (showFoldCenter) {
    ctx.setLineDash([12, 12]);
    ctx.beginPath();
    ctx.moveTo(w / 2, m);
    ctx.lineTo(w / 2, h - m);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPanelContent300Dpi(
  ctx: CanvasRenderingContext2D,
  panelKind: 'cover' | 'ceremony' | 'reception' | 'back-cover' | 'envelope',
  card: WeddingCardData,
  profile: PrintPaperProfile,
  options: PrintCardOptions,
  x: number,
  y: number,
  w: number,
  h: number,
  assets: {
    heroImg: HTMLImageElement | null;
    illustImg: HTMLImageElement | null;
    qrImg: HTMLImageElement | null;
  }
) {
  const details = extractPrintWeddingDetails(card, options.hostSide);
  const cx = x + w / 2;
  const guestLabel = options.customGuestName.trim();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (panelKind === 'cover') {
    const firstShort = options.hostSide === 'bride-first' ? details.brideShort : details.groomShort;
    const secondShort = options.hostSide === 'bride-first' ? details.groomShort : details.brideShort;

    // Eyebrow
    ctx.fillStyle = profile.accentColor;
    ctx.font = `600 ${Math.round(w * 0.032)}px ${profile.headingFont}`;
    ctx.fillText(
      (details.isBirthday ? 'SAVE THE BIRTHDAY' : profile.saveTheDateHeading).toUpperCase(),
      cx,
      y + h * 0.14
    );

    // Optional Hero Photo or Illustration
    let nameStartY = y + h * 0.45;
    if (options.showCoverPhoto && assets.heroImg) {
      const pw = w * 0.42;
      const ph = h * 0.34;
      const px = cx - pw / 2;
      const py = y + h * 0.19;
      ctx.save();
      ctx.beginPath();
      const radius = pw / 2;
      ctx.arc(cx, py + radius, radius, Math.PI, 0, false);
      ctx.lineTo(px + pw, py + ph);
      ctx.lineTo(px, py + ph);
      ctx.closePath();
      ctx.clip();
      const imgRatio = assets.heroImg.width / assets.heroImg.height;
      const boxRatio = pw / ph;
      let drawW = pw;
      let drawH = ph;
      let drawX = px;
      let drawY = py;
      if (imgRatio > boxRatio) {
        drawW = ph * imgRatio;
        drawX = px - (drawW - pw) / 2;
      } else {
        drawH = pw / imgRatio;
        drawY = py;
      }
      ctx.drawImage(assets.heroImg, drawX, drawY, drawW, drawH);
      ctx.restore();

      ctx.strokeStyle = profile.goldFoilColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, py + radius, radius, Math.PI, 0, false);
      ctx.lineTo(px + pw, py + ph);
      ctx.lineTo(px, py + ph);
      ctx.closePath();
      ctx.stroke();
      nameStartY = y + h * 0.61;
    } else if (assets.illustImg) {
      const iw = w * 0.44;
      const ih = iw * (assets.illustImg.height / assets.illustImg.width);
      ctx.drawImage(assets.illustImg, cx - iw / 2, y + h * 0.21, iw, Math.min(ih, h * 0.32));
      nameStartY = y + h * 0.60;
    }

    // Names
    if (details.isBirthday) {
      ctx.fillStyle = profile.accentColor;
      ctx.font = `700 ${Math.round(w * 0.034)}px ${profile.headingFont}`;
      ctx.fillText(details.birthdayAge.toUpperCase(), cx, nameStartY + h * 0.01, w * 0.8);
      ctx.fillStyle = profile.inkPrimary;
      ctx.font = `400 ${Math.round(w * 0.105)}px ${profile.scriptFont}`;
      ctx.fillText(details.groomShort, cx, nameStartY + h * 0.075, w * 0.84);
    } else {
      ctx.fillStyle = profile.inkPrimary;
      ctx.font = `400 ${Math.round(w * 0.095)}px ${profile.scriptFont}`;
      ctx.fillText(firstShort, cx, nameStartY);
      ctx.fillStyle = profile.accentColor;
      ctx.font = `italic 500 ${Math.round(w * 0.042)}px ${profile.headingFont}`;
      ctx.fillText('&', cx, nameStartY + h * 0.045);
      ctx.fillStyle = profile.inkPrimary;
      ctx.font = `400 ${Math.round(w * 0.095)}px ${profile.scriptFont}`;
      ctx.fillText(secondShort, cx, nameStartY + h * 0.092);
    }

    // Date bar
    const dateY = nameStartY + h * 0.155;
    ctx.strokeStyle = profile.goldFoilColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.22, dateY - h * 0.018);
    ctx.lineTo(cx + w * 0.22, dateY - h * 0.018);
    ctx.moveTo(cx - w * 0.22, dateY + h * 0.018);
    ctx.lineTo(cx + w * 0.22, dateY + h * 0.018);
    ctx.stroke();
    ctx.fillStyle = profile.inkSecondary;
    ctx.font = `600 ${Math.round(w * 0.032)}px ${profile.bodyFont}`;
    ctx.fillText(`${details.dayPadded}  •  ${details.monthPadded}  •  ${details.yearFull}`, cx, dateY);

    // Guest line
    ctx.fillStyle = profile.inkMuted;
    ctx.font = `600 ${Math.round(w * 0.024)}px ${profile.bodyFont}`;
    ctx.fillText('TRÂN TRỌNG KÍNH MỜI', cx, y + h * 0.855);
    if (guestLabel) {
      ctx.fillStyle = profile.inkPrimary;
      ctx.font = `700 ${Math.round(w * 0.04)}px ${profile.headingFont}`;
      ctx.fillText(guestLabel, cx, y + h * 0.895, w * 0.72);
    } else {
      ctx.save();
      ctx.strokeStyle = profile.inkMuted;
      ctx.setLineDash([4, 8]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.3, y + h * 0.895);
      ctx.lineTo(cx + w * 0.3, y + h * 0.895);
      ctx.stroke();
      ctx.restore();
    }
  } else if (panelKind === 'ceremony') {
    if (details.isBirthday) {
      ctx.fillStyle = profile.accentColor;
      ctx.font = `700 ${Math.round(w * 0.028)}px ${profile.bodyFont}`;
      ctx.fillText('HAPPY BIRTHDAY CELEBRATION', cx, y + h * 0.14);
      ctx.fillStyle = profile.inkPrimary;
      ctx.font = `700 ${Math.round(w * 0.044)}px ${profile.headingFont}`;
      ctx.fillText(details.birthdayAge.toUpperCase(), cx, y + h * 0.19, w * 0.8);

      ctx.fillStyle = profile.inkPrimary;
      ctx.font = `400 ${Math.round(w * 0.088)}px ${profile.scriptFont}`;
      ctx.fillText(details.groomFull, cx, y + h * 0.41, w * 0.84);

      ctx.fillStyle = profile.inkSecondary;
      ctx.font = `400 ${Math.round(w * 0.028)}px ${profile.bodyFont}`;
      drawWrappedText(
        ctx,
        details.storyNote ||
          'Rất vui và hạnh phúc khi được đón những người thân yêu nhất đến chung vui, thổi nến và lưu giữ kỷ niệm đáng nhớ!',
        cx,
        y + h * 0.51,
        w * 0.72,
        h * 0.034,
        4
      );

      ctx.fillStyle = profile.inkSecondary;
      ctx.font = `600 ${Math.round(w * 0.025)}px ${profile.bodyFont}`;
      ctx.fillText(`TỔ CHỨC TẠI ${details.banquetVenue.toUpperCase()}`, cx, y + h * 0.75, w * 0.78);
      ctx.fillStyle = profile.inkPrimary;
      ctx.font = `700 ${Math.round(w * 0.038)}px ${profile.headingFont}`;
      ctx.fillText(
        `Vào lúc ${details.banquetTime}  |  ${details.dayPadded}.${details.monthPadded}.${details.yearFull}`,
        cx,
        y + h * 0.80
      );
      if (details.banquetAddress) {
        ctx.fillStyle = profile.inkMuted;
        ctx.font = `400 ${Math.round(w * 0.023)}px ${profile.bodyFont}`;
        drawWrappedText(ctx, details.banquetAddress, cx, y + h * 0.86, w * 0.74, h * 0.025, 2);
      }
      ctx.restore();
      return;
    }

    const leftSide =
      options.hostSide === 'bride-first'
        ? { label: 'NHÀ GÁI', father: details.brideFather, mother: details.brideMother, address: details.brideAddress }
        : { label: 'NHÀ TRAI', father: details.groomFather, mother: details.groomMother, address: details.groomAddress };
    const rightSide =
      options.hostSide === 'bride-first'
        ? { label: 'NHÀ TRAI', father: details.groomFather, mother: details.groomMother, address: details.groomAddress }
        : { label: 'NHÀ GÁI', father: details.brideFather, mother: details.brideMother, address: details.brideAddress };

    // 2 columns parents
    [
      { fam: leftSide, colX: x + w * 0.29 },
      { fam: rightSide, colX: x + w * 0.71 },
    ].forEach(({ fam, colX }) => {
      ctx.fillStyle = profile.accentColor;
      ctx.font = `700 ${Math.round(w * 0.025)}px ${profile.bodyFont}`;
      ctx.fillText(fam.label, colX, y + h * 0.13);
      ctx.fillStyle = profile.inkPrimary;
      ctx.font = `600 ${Math.round(w * 0.027)}px ${profile.bodyFont}`;
      ctx.fillText(fam.father, colX, y + h * 0.16, w * 0.36);
      ctx.fillText(fam.mother, colX, y + h * 0.185, w * 0.36);
      ctx.fillStyle = profile.inkMuted;
      ctx.font = `400 ${Math.round(w * 0.021)}px ${profile.bodyFont}`;
      drawWrappedText(ctx, fam.address, colX, y + h * 0.215, w * 0.35, h * 0.022, 2);
    });

    ctx.fillStyle = profile.inkMuted;
    ctx.font = `600 ${Math.round(w * 0.025)}px ${profile.bodyFont}`;
    ctx.fillText('TRÂN TRỌNG BÁO TIN', cx, y + h * 0.31);
    ctx.fillStyle = profile.accentColor;
    ctx.font = `700 ${Math.round(w * 0.038)}px ${profile.headingFont}`;
    ctx.fillText(`${details.ceremonyTitle} CỦA CON CHÚNG TÔI`, cx, y + h * 0.345, w * 0.78);

    const firstP = options.hostSide === 'bride-first'
      ? { name: details.brideFull, role: details.brideRole }
      : { name: details.groomFull, role: details.groomRole };
    const secondP = options.hostSide === 'bride-first'
      ? { name: details.groomFull, role: details.groomRole }
      : { name: details.brideFull, role: details.brideRole };

    ctx.fillStyle = profile.inkPrimary;
    ctx.font = `400 ${Math.round(w * 0.075)}px ${profile.scriptFont}`;
    ctx.fillText(firstP.name, cx, y + h * 0.44, w * 0.8);
    ctx.fillStyle = profile.inkMuted;
    ctx.font = `500 ${Math.round(w * 0.024)}px ${profile.bodyFont}`;
    ctx.fillText(firstP.role.toUpperCase(), cx, y + h * 0.485);

    ctx.fillStyle = profile.accentColor;
    ctx.font = `700 ${Math.round(w * 0.048)}px Georgia, serif`;
    ctx.fillText(profile.emblemType === 'song-hy' ? '囍' : '&', cx, y + h * 0.545);

    ctx.fillStyle = profile.inkPrimary;
    ctx.font = `400 ${Math.round(w * 0.075)}px ${profile.scriptFont}`;
    ctx.fillText(secondP.name, cx, y + h * 0.61, w * 0.8);
    ctx.fillStyle = profile.inkMuted;
    ctx.font = `500 ${Math.round(w * 0.024)}px ${profile.bodyFont}`;
    ctx.fillText(secondP.role.toUpperCase(), cx, y + h * 0.655);

    // Ceremony time & venue
    ctx.fillStyle = profile.inkSecondary;
    ctx.font = `600 ${Math.round(w * 0.025)}px ${profile.bodyFont}`;
    ctx.fillText(`HÔN LỄ ĐƯỢC CỬ HÀNH TẠI ${details.ceremonyVenue.toUpperCase()}`, cx, y + h * 0.75, w * 0.78);
    ctx.fillStyle = profile.inkPrimary;
    ctx.font = `700 ${Math.round(w * 0.038)}px ${profile.headingFont}`;
    ctx.fillText(`Vào lúc ${details.ceremonyTime}  |  ${details.dayPadded}.${details.monthPadded}.${details.yearFull}`, cx, y + h * 0.795);
    if (details.ceremonyLunar) {
      ctx.fillStyle = profile.inkMuted;
      ctx.font = `italic 400 ${Math.round(w * 0.025)}px ${profile.bodyFont}`;
      ctx.fillText(`(${details.ceremonyLunar})`, cx, y + h * 0.835, w * 0.78);
    }
    if (details.ceremonyAddress) {
      ctx.fillStyle = profile.inkMuted;
      ctx.font = `400 ${Math.round(w * 0.023)}px ${profile.bodyFont}`;
      drawWrappedText(ctx, details.ceremonyAddress, cx, y + h * 0.87, w * 0.74, h * 0.025, 2);
    }
  } else if (panelKind === 'reception') {
    ctx.fillStyle = profile.accentColor;
    ctx.font = `700 ${Math.round(w * 0.038)}px ${profile.headingFont}`;
    ctx.fillText('TRÂN TRỌNG KÍNH MỜI', cx, y + h * 0.14);

    if (guestLabel) {
      ctx.fillStyle = profile.inkPrimary;
      ctx.font = `700 ${Math.round(w * 0.042)}px ${profile.headingFont}`;
      ctx.fillText(guestLabel, cx, y + h * 0.19, w * 0.75);
    } else {
      ctx.save();
      ctx.strokeStyle = profile.inkMuted;
      ctx.setLineDash([4, 8]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.3, y + h * 0.2);
      ctx.lineTo(cx + w * 0.3, y + h * 0.2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = profile.inkSecondary;
    ctx.font = `400 ${Math.round(w * 0.027)}px ${profile.bodyFont}`;
    drawWrappedText(
      ctx,
      details.isBirthday
        ? `Đến dự buổi tiệc mừng sinh nhật chung vui cùng ${details.groomShort} tại`
        : 'Đến dự buổi tiệc rượu chung vui cùng gia đình chúng tôi tại',
      cx,
      y + h * 0.255,
      w * 0.7,
      h * 0.03,
      2
    );

    ctx.fillStyle = profile.inkPrimary;
    ctx.font = `700 ${Math.round(w * 0.052)}px ${profile.headingFont}`;
    drawWrappedText(ctx, details.banquetVenue, cx, y + h * 0.355, w * 0.76, h * 0.042, 2);
    if (details.banquetAddress) {
      ctx.fillStyle = profile.inkMuted;
      ctx.font = `400 ${Math.round(w * 0.025)}px ${profile.bodyFont}`;
      drawWrappedText(ctx, details.banquetAddress, cx, y + h * 0.43, w * 0.72, h * 0.028, 2);
    }

    // Time/Date Box
    const boxX = x + w * 0.13;
    const boxY = y + h * 0.50;
    const boxW = w * 0.74;
    const boxH = h * 0.175;
    ctx.save();
    ctx.fillStyle = profile.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.58)';
    ctx.strokeStyle = profile.goldFoilColor;
    ctx.lineWidth = 2;
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeRect(boxX, boxY, boxW, boxH);
    ctx.restore();

    ctx.fillStyle = profile.inkPrimary;
    ctx.font = `700 ${Math.round(w * 0.042)}px ${profile.headingFont}`;
    ctx.fillText(
      `${details.banquetTime}   |   ${details.weekdayVi}, ${details.dayPadded}/${details.monthPadded}/${details.yearFull}`,
      cx,
      boxY + boxH * 0.35,
      boxW * 0.92
    );
    if (details.banquetLunar) {
      ctx.fillStyle = profile.inkMuted;
      ctx.font = `italic 400 ${Math.round(w * 0.025)}px ${profile.bodyFont}`;
      ctx.fillText(`(${details.banquetLunar})`, cx, boxY + boxH * 0.62, boxW * 0.92);
    }
    ctx.fillStyle = profile.inkSecondary;
    ctx.font = `500 ${Math.round(w * 0.024)}px ${profile.bodyFont}`;
    ctx.fillText(`Đón khách: ${details.welcomeTime}  •  Khai tiệc: ${details.banquetTime}`, cx, boxY + boxH * 0.83);

    // Bottom QR + Closing
    if (options.showOnlineQr && assets.qrImg) {
      const qrSize = Math.round(w * 0.18);
      const qrX = x + w * 0.70;
      const qrY = y + h * 0.74;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(qrX - 12, qrY - 12, qrSize + 24, qrSize + 24);
      ctx.drawImage(assets.qrImg, qrX, qrY, qrSize, qrSize);

      ctx.textAlign = 'left';
      ctx.fillStyle = profile.inkSecondary;
      ctx.font = `italic 400 ${Math.round(w * 0.025)}px ${profile.bodyFont}`;
      drawWrappedText(
        ctx,
        'Sự hiện diện của Quý khách là niềm vinh hạnh lớn của gia đình chúng tôi!',
        x + w * 0.13,
        y + h * 0.76,
        w * 0.50,
        h * 0.028,
        3
      );
      ctx.fillStyle = profile.accentColor;
      ctx.font = `400 ${Math.round(w * 0.055)}px ${profile.scriptFont}`;
      ctx.fillText('Rất hân hạnh đón tiếp!', x + w * 0.13, y + h * 0.845);
      ctx.fillStyle = profile.inkMuted;
      ctx.font = `400 ${Math.round(w * 0.021)}px ${profile.bodyFont}`;
      ctx.fillText('Quét mã QR xem thiệp online & Google Maps', x + w * 0.13, y + h * 0.885);
    } else {
      ctx.fillStyle = profile.inkSecondary;
      ctx.font = `italic 400 ${Math.round(w * 0.027)}px ${profile.bodyFont}`;
      drawWrappedText(
        ctx,
        'Sự hiện diện của Quý khách là niềm vinh hạnh lớn cho gia đình chúng tôi!',
        cx,
        y + h * 0.77,
        w * 0.72,
        h * 0.032,
        2
      );
      ctx.fillStyle = profile.accentColor;
      ctx.font = `400 ${Math.round(w * 0.065)}px ${profile.scriptFont}`;
      ctx.fillText('Rất hân hạnh được đón tiếp!', cx, y + h * 0.86);
    }
  } else if (panelKind === 'back-cover') {
    ctx.fillStyle = profile.inkMuted;
    ctx.font = `600 ${Math.round(w * 0.024)}px ${profile.bodyFont}`;
    ctx.fillText('THANK YOU FOR CELEBRATING WITH US', cx, y + h * 0.14);

    ctx.fillStyle = profile.inkPrimary;
    ctx.font = `400 ${Math.round(w * 0.072)}px ${profile.scriptFont}`;
    ctx.fillText(
      details.isBirthday ? details.groomShort : `${details.groomShort} & ${details.brideShort}`,
      cx,
      y + h * 0.43,
      w * 0.82
    );

    ctx.fillStyle = profile.inkMuted;
    ctx.font = `500 ${Math.round(w * 0.028)}px ${profile.bodyFont}`;
    ctx.fillText(`${details.dayPadded} • ${details.monthPadded} • ${details.yearFull}`, cx, y + h * 0.49);

    if (options.showOnlineQr && assets.qrImg) {
      const qrSize = Math.round(w * 0.22);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx - qrSize / 2 - 14, y + h * 0.56 - 14, qrSize + 28, qrSize + 28);
      ctx.drawImage(assets.qrImg, cx - qrSize / 2, y + h * 0.56, qrSize, qrSize);
      ctx.fillStyle = profile.inkMuted;
      ctx.font = `400 ${Math.round(w * 0.022)}px ${profile.bodyFont}`;
      ctx.fillText('Quét mã QR xem bản đồ & thiệp online', cx, y + h * 0.56 + qrSize + 44);
    }

    ctx.fillStyle = profile.inkMuted;
    ctx.font = `italic 400 ${Math.round(w * 0.025)}px ${profile.bodyFont}`;
    ctx.fillText('Trân trọng cảm ơn!', cx, y + h * 0.88);
  } else if (panelKind === 'envelope') {
    ctx.textAlign = 'left';
    ctx.fillStyle = profile.accentColor;
    ctx.font = `700 ${Math.round(h * 0.028)}px ${profile.bodyFont}`;
    ctx.fillText(details.isBirthday ? 'THIỆP MỜI SINH NHẬT' : 'THIỆP MỜI CƯỚI', x + w * 0.1, y + h * 0.18);
    ctx.fillStyle = profile.inkPrimary;
    ctx.font = `400 ${Math.round(h * 0.085)}px ${profile.scriptFont}`;
    ctx.fillText(
      details.isBirthday ? details.groomShort : `${details.groomShort} & ${details.brideShort}`,
      x + w * 0.1,
      y + h * 0.27
    );
    ctx.fillStyle = profile.inkMuted;
    ctx.font = `500 ${Math.round(h * 0.03)}px ${profile.bodyFont}`;
    ctx.fillText(`${details.dayPadded}.${details.monthPadded}.${details.yearFull}`, x + w * 0.1, y + h * 0.34);

    // Bottom right recipient
    const rx = x + w * 0.34;
    ctx.fillStyle = profile.accentColor;
    ctx.font = `700 ${Math.round(h * 0.034)}px ${profile.headingFont}`;
    ctx.fillText('TRÂN TRỌNG KÍNH MỜI:', rx, y + h * 0.64);
    if (guestLabel) {
      ctx.fillStyle = profile.inkPrimary;
      ctx.font = `700 ${Math.round(h * 0.052)}px ${profile.headingFont}`;
      ctx.fillText(guestLabel, rx, y + h * 0.74, w * 0.56);
    } else {
      ctx.save();
      ctx.strokeStyle = profile.inkMuted;
      ctx.setLineDash([5, 10]);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(rx, y + h * 0.74);
      ctx.lineTo(x + w * 0.88, y + h * 0.74);
      ctx.moveTo(rx, y + h * 0.83);
      ctx.lineTo(x + w * 0.78, y + h * 0.83);
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.restore();
}

/**
 * Renders a crisp 300-DPI PNG file directly via HTML5 Canvas 2D
 * (immune to Safari/iOS SVG foreignObject taint bugs) and saves/shares it.
 */
export async function exportPrintSheet300DpiPng(
  sheetDomEl: HTMLElement | null,
  card: WeddingCardData,
  profile: PrintPaperProfile,
  options: PrintCardOptions,
  sheetKind: PrintSheetKind,
  fileName: string
): Promise<'shared' | 'downloaded'> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const sizeSpec = PRINT_PAPER_SIZES[options.paperSize];
  const isBifold = sheetKind === 'bifold-outer' || sheetKind === 'bifold-inner';
  const isEnvelope = sheetKind === 'envelope';

  const canvasW = isBifold
    ? sizeSpec.widthPx300 * 2
    : isEnvelope
      ? sizeSpec.heightPx300 + 118
      : sizeSpec.widthPx300;
  const canvasH = isEnvelope ? sizeSpec.widthPx300 + 118 : sizeSpec.heightPx300;

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Không thể khởi tạo bộ xuất ảnh 300 DPI.');
  }

  // Preload optional assets (use explicit data-qr="true" marker on <QRCodeSVG>)
  const actualQrSvg =
    sheetDomEl?.querySelector<SVGSVGElement>('svg[data-qr="true"]') || null;

  const [bgImg, cornerImg, heroImg, illustImg, qrImg] = await Promise.all([
    profile.paperBgImageUrl ? loadImageSafe(profile.paperBgImageUrl) : Promise.resolve(null),
    profile.cornerOrnamentUrl ? loadImageSafe(profile.cornerOrnamentUrl) : Promise.resolve(null),
    options.showCoverPhoto && card.heroPhotoUrl ? loadImageSafe(card.heroPhotoUrl) : Promise.resolve(null),
    profile.coverIllustrationUrl ? loadImageSafe(profile.coverIllustrationUrl) : Promise.resolve(null),
    options.showOnlineQr ? svgToImageSafe(actualQrSvg) : Promise.resolve(null),
  ]);

  // 1. Background paper fill
  const grad = ctx.createLinearGradient(0, 0, 0, canvasH);
  grad.addColorStop(0, profile.paperBg);
  grad.addColorStop(1, profile.paperBgSecondary);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvasW, canvasH);

  if (bgImg) {
    ctx.save();
    ctx.globalAlpha = 0.24;
    ctx.drawImage(bgImg, 0, 0, canvasW, canvasH);
    ctx.restore();
  }

  // 2. Corner ornaments (for single sheets & envelope)
  if (cornerImg && !isBifold) {
    const oSize = Math.round(Math.min(canvasW, canvasH) * 0.22);
    ctx.save();
    ctx.globalAlpha = 0.78;
    ctx.drawImage(cornerImg, canvasW - oSize + 20, -20, oSize, oSize);
    ctx.translate(oSize - 20, canvasH + 20);
    ctx.rotate(Math.PI);
    ctx.drawImage(cornerImg, 0, 0, oSize, oSize);
    ctx.restore();
  }

  // 3. Draw frames & panel content
  const assets = { heroImg, illustImg, qrImg };
  if (isBifold) {
    const halfW = canvasW / 2;
    drawFrameOnCanvas(ctx, profile, 0, 0, halfW, canvasH);
    drawFrameOnCanvas(ctx, profile, halfW, 0, halfW, canvasH);
    if (sheetKind === 'bifold-outer') {
      drawPanelContent300Dpi(ctx, 'back-cover', card, profile, options, 0, 0, halfW, canvasH, assets);
      drawPanelContent300Dpi(ctx, 'cover', card, profile, options, halfW, 0, halfW, canvasH, assets);
    } else {
      drawPanelContent300Dpi(ctx, 'ceremony', card, profile, options, 0, 0, halfW, canvasH, assets);
      drawPanelContent300Dpi(ctx, 'reception', card, profile, options, halfW, 0, halfW, canvasH, assets);
    }
  } else if (isEnvelope) {
    ctx.strokeStyle = profile.borderColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(54, 54, canvasW - 108, canvasH - 108);
    drawPanelContent300Dpi(ctx, 'envelope', card, profile, options, 0, 0, canvasW, canvasH, assets);
  } else {
    drawFrameOnCanvas(ctx, profile, 0, 0, canvasW, canvasH);
    drawPanelContent300Dpi(ctx, sheetKind, card, profile, options, 0, 0, canvasW, canvasH, assets);
  }

  // 4. Optional Crop Marks
  if (options.showCropMarks) {
    drawCropMarksOnCanvas(ctx, canvasW, canvasH, profile.isDark, isBifold);
  }

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Không thể xuất ảnh PNG 300 DPI.'))),
      'image/png',
      1
    );
  });

  return saveQrPngBlob(blob, fileName, `Mẫu in thiệp cưới 300 DPI`);
}
