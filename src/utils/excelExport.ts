import type { GuestbookWish, RsvpSubmission } from '../types/wedding';

interface ZipEntry {
  name: string;
  data: Uint8Array;
}

interface ExcelCell {
  value: string | number;
  style?: number;
  type?: 'string' | 'number';
}

interface ExcelSheetSpec {
  name: string;
  colWidths: number[];
  rows: Array<{ cells: ExcelCell[]; height?: number }>;
  merges?: string[];
  autoFilterRef?: string;
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function getDosDateTime(date: Date): { dosTime: number; dosDate: number } {
  const year = Math.max(1980, date.getFullYear());
  const dosTime =
    ((date.getHours() & 0x1f) << 11) |
    ((date.getMinutes() & 0x3f) << 5) |
    ((date.getSeconds() >> 1) & 0x1f);
  const dosDate =
    (((year - 1980) & 0x7f) << 9) |
    (((date.getMonth() + 1) & 0x0f) << 5) |
    (date.getDate() & 0x1f);
  return { dosTime, dosDate };
}

function buildZipStore(entries: ZipEntry[]): Uint8Array {
  const encoder = new TextEncoder();
  const { dosTime, dosDate } = getDosDateTime(new Date());

  const prepared = entries.map((entry) => {
    const nameBytes = encoder.encode(entry.name);
    const checksum = crc32(entry.data);
    return { nameBytes, data: entry.data, checksum };
  });

  let localTotal = 0;
  let centralTotal = 0;
  for (const item of prepared) {
    localTotal += 30 + item.nameBytes.length + item.data.length;
    centralTotal += 46 + item.nameBytes.length;
  }

  const out = new Uint8Array(localTotal + centralTotal + 22);
  const view = new DataView(out.buffer);
  const offsets: number[] = [];

  let offset = 0;
  for (const item of prepared) {
    offsets.push(offset);
    view.setUint32(offset, 0x04034b50, true); // Local file header signature
    view.setUint16(offset + 4, 20, true); // Version needed to extract (2.0)
    view.setUint16(offset + 6, 0x0800, true); // General purpose bit flag (UTF-8)
    view.setUint16(offset + 8, 0, true); // Compression method: STORE
    view.setUint16(offset + 10, dosTime, true);
    view.setUint16(offset + 12, dosDate, true);
    view.setUint32(offset + 14, item.checksum, true);
    view.setUint32(offset + 18, item.data.length, true);
    view.setUint32(offset + 22, item.data.length, true);
    view.setUint16(offset + 26, item.nameBytes.length, true);
    view.setUint16(offset + 28, 0, true); // Extra field length
    out.set(item.nameBytes, offset + 30);
    out.set(item.data, offset + 30 + item.nameBytes.length);
    offset += 30 + item.nameBytes.length + item.data.length;
  }

  const centralStart = offset;
  for (let i = 0; i < prepared.length; i++) {
    const item = prepared[i];
    view.setUint32(offset, 0x02014b50, true); // Central directory header signature
    view.setUint16(offset + 4, 20, true); // Version made by
    view.setUint16(offset + 6, 20, true); // Version needed
    view.setUint16(offset + 8, 0x0800, true); // UTF-8
    view.setUint16(offset + 10, 0, true); // STORE
    view.setUint16(offset + 12, dosTime, true);
    view.setUint16(offset + 14, dosDate, true);
    view.setUint32(offset + 16, item.checksum, true);
    view.setUint32(offset + 20, item.data.length, true);
    view.setUint32(offset + 24, item.data.length, true);
    view.setUint16(offset + 28, item.nameBytes.length, true);
    view.setUint16(offset + 30, 0, true); // Extra length
    view.setUint16(offset + 32, 0, true); // Comment length
    view.setUint16(offset + 34, 0, true); // Disk number start
    view.setUint16(offset + 36, 0, true); // Internal attributes
    view.setUint32(offset + 38, 0, true); // External attributes
    view.setUint32(offset + 42, offsets[i], true); // Relative offset
    out.set(item.nameBytes, offset + 46);
    offset += 46 + item.nameBytes.length;
  }

  const centralSize = offset - centralStart;
  view.setUint32(offset, 0x06054b50, true); // End of central directory signature
  view.setUint16(offset + 4, 0, true);
  view.setUint16(offset + 6, 0, true);
  view.setUint16(offset + 8, prepared.length, true);
  view.setUint16(offset + 10, prepared.length, true);
  view.setUint32(offset + 12, centralSize, true);
  view.setUint32(offset + 16, centralStart, true);
  view.setUint16(offset + 20, 0, true);

  return out;
}

function escapeXml(raw: string): string {
  // Strip invalid XML 1.0 control chars and escape XML entities
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function safeUserText(raw: string | undefined | null, options?: { isPhone?: boolean }): string {
  const str = String(raw ?? '').trim();
  if (!str) return '';
  // Allow legitimate international phone numbers (+84...) without prepending an ugly leading apostrophe in inlineStr cells
  if (options?.isPhone && /^\+[\d\s().-]{6,22}$/.test(str)) {
    return str;
  }
  // Prevent Excel formula injection if cell starts with formula trigger characters
  return /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
}

function formatExportDate(raw: string | undefined | null): string {
  if (!raw) return '';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw);
  return d.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
}

function colIndexToLetter(index: number): string {
  let col = '';
  let n = index + 1;
  while (n > 0) {
    const rem = (n - 1) % 26;
    col = String.fromCharCode(65 + rem) + col;
    n = Math.floor((n - 1) / 26);
  }
  return col;
}

function sanitizeSheetName(name: string): string {
  return name.replace(/[\\/?*[\]:]/g, ' ').trim().slice(0, 31) || 'Sheet1';
}

function buildStylesXml(): string {
  // Style indices:
  // 0: Default
  // 1: Title banner (bold 13pt, ivory #FAF4E8 fill, left)
  // 2: Subtitle / summary bar (italic 10pt, #6B645C text, ivory fill)
  // 3: Table header (bold 11pt white text, #1F1F1F fill, center, border)
  // 4: Data cell left (11pt, wrapText, thin border)
  // 5: Data cell center (11pt, center, wrapText, thin border)
  // 6: Attending badge (bold 11pt #047857 text, #ECFDF5 fill, center, thin border)
  // 7: Declined badge (bold 11pt #B91C1C text, #FEF2F2 fill, center, thin border)
  // 8: Total / footer row (bold 11pt #1F1F1F text, #F3ECE7 fill, thin border)
  // 9: Total / footer row center (bold 11pt #1F1F1F text, #F3ECE7 fill, center, thin border)
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="7">
    <font><sz val="11"/><color rgb="FF1F1F1F"/><name val="Calibri"/></font>
    <font><b/><sz val="13"/><color rgb="FF1F1F1F"/><name val="Calibri"/></font>
    <font><i/><sz val="10"/><color rgb="FF6B645C"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FF047857"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FFB91C1C"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FF1F1F1F"/><name val="Calibri"/></font>
  </fonts>
  <fills count="7">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFAF4E8"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF1F1F1F"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFECFDF5"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFEF2F2"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF3ECE7"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFE6DDD3"/></left>
      <right style="thin"><color rgb="FFE6DDD3"/></right>
      <top style="thin"><color rgb="FFE6DDD3"/></top>
      <bottom style="thin"><color rgb="FFE6DDD3"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="10">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <xf numFmtId="0" fontId="2" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <xf numFmtId="0" fontId="3" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="4" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="5" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="6" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <xf numFmtId="0" fontId="6" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
  </cellXfs>
</styleSheet>`;
}

function buildWorksheetXml(sheet: ExcelSheetSpec): string {
  const maxCols = Math.max(
    sheet.colWidths.length,
    ...sheet.rows.map((r) => r.cells.length),
    1
  );
  const maxRows = Math.max(sheet.rows.length, 1);
  const lastCol = colIndexToLetter(maxCols - 1);

  const colsXml = sheet.colWidths
    .map(
      (width, i) =>
        `<col min="${i + 1}" max="${i + 1}" width="${width}" customWidth="1"/>`
    )
    .join('');

  const rowsXml = sheet.rows
    .map((row, rowIndex) => {
      const rNum = rowIndex + 1;
      const htAttr = row.height ? ` ht="${row.height}" customHeight="1"` : '';
      const cellsXml = row.cells
        .map((cell, colIndex) => {
          const ref = `${colIndexToLetter(colIndex)}${rNum}`;
          const styleAttr = cell.style !== undefined ? ` s="${cell.style}"` : '';
          const isNum =
            cell.type === 'number' ||
            (cell.type !== 'string' && typeof cell.value === 'number' && Number.isFinite(cell.value));

          if (isNum) {
            return `<c r="${ref}"${styleAttr}><v>${cell.value}</v></c>`;
          }
          const text = escapeXml(String(cell.value ?? ''));
          return `<c r="${ref}" t="inlineStr"${styleAttr}><is><t xml:space="preserve">${text}</t></is></c>`;
        })
        .join('');
      return `<row r="${rNum}"${htAttr}>${cellsXml}</row>`;
    })
    .join('');

  const mergesXml =
    sheet.merges && sheet.merges.length > 0
      ? `<mergeCells count="${sheet.merges.length}">${sheet.merges
          .map((ref) => `<mergeCell ref="${ref}"/>`)
          .join('')}</mergeCells>`
      : '';

  const autoFilterXml = sheet.autoFilterRef
    ? `<autoFilter ref="${sheet.autoFilterRef}"/>`
    : '';

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <dimension ref="A1:${lastCol}${maxRows}"/>
  <sheetViews><sheetView workbookViewId="0"><pane ySplit="3" topLeftCell="A4" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
  <sheetFormatPr defaultRowHeight="20"/>
  <cols>${colsXml}</cols>
  <sheetData>${rowsXml}</sheetData>
  ${mergesXml}
  ${autoFilterXml}
  <pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/>
</worksheet>`;
}

export function buildXlsxBytes(sheets: ExcelSheetSpec[]): Uint8Array {
  const encoder = new TextEncoder();

  const contentTypesSheets = sheets
    .map(
      (_, i) =>
        `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
    )
    .join('');

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  ${contentTypesSheets}
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbookSheetsXml = sheets
    .map(
      (s, i) =>
        `<sheet name="${escapeXml(sanitizeSheetName(s.name))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`
    )
    .join('');

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>${workbookSheetsXml}</sheets>
</workbook>`;

  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${sheets
    .map(
      (_, i) =>
        `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`
    )
    .join('')}
  <Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const entries: ZipEntry[] = [
    { name: '[Content_Types].xml', data: encoder.encode(contentTypesXml) },
    { name: '_rels/.rels', data: encoder.encode(rootRelsXml) },
    { name: 'xl/workbook.xml', data: encoder.encode(workbookXml) },
    { name: 'xl/_rels/workbook.xml.rels', data: encoder.encode(workbookRelsXml) },
    { name: 'xl/styles.xml', data: encoder.encode(buildStylesXml()) },
    ...sheets.map((sheet, i) => ({
      name: `xl/worksheets/sheet${i + 1}.xml`,
      data: encoder.encode(buildWorksheetXml(sheet)),
    })),
  ];

  return buildZipStore(entries);
}

export interface GuestExcelExportOptions {
  slug: string;
  eventTitle: string;
  isBirthday?: boolean;
  rsvps: RsvpSubmission[];
  wishes: GuestbookWish[];
  cardTitleBySlug?: Record<string, string>;
}

export function exportGuestListToExcel({
  slug,
  eventTitle,
  isBirthday = false,
  rsvps,
  wishes,
  cardTitleBySlug,
}: GuestExcelExportOptions): void {
  const attending = rsvps.filter((r) => r.status === 'attending');
  const declined = rsvps.filter((r) => r.status !== 'attending');
  const totalGuests = attending.reduce((sum, r) => sum + (Number(r.guestCount) || 0), 0);
  const exportedAt = new Date().toLocaleString('vi-VN');
  const includeCardCol = Boolean(cardTitleBySlug && Object.keys(cardTitleBySlug).length > 0);

  const rsvpHeaders = [
    'STT',
    ...(includeCardCol ? ['Thiệp'] : []),
    'Họ và tên',
    'Số điện thoại',
    'Trạng thái',
    'Số người',
    ...(isBirthday ? [] : ['Khách của']),
    'Ghi chú',
    'Thời gian gửi',
  ];
  const rsvpColCount = rsvpHeaders.length;
  const rsvpLastCol = colIndexToLetter(rsvpColCount - 1);

  const padMergeRow = (text: string, style: number, cols: number): ExcelCell[] =>
    Array.from({ length: cols }, (_, idx) => ({
      value: idx === 0 ? text : '',
      style,
      type: 'string' as const,
    }));

  const rsvpRows: Array<{ cells: ExcelCell[]; height?: number }> = [
    {
      height: 28,
      cells: padMergeRow(
        `DANH SÁCH KHÁCH MỜI — ${eventTitle.toUpperCase()}`,
        1,
        rsvpColCount
      ),
    },
    {
      height: 22,
      cells: padMergeRow(
        `Xuất lúc: ${exportedAt} • Sẽ tham dự: ${attending.length} nhóm (${totalGuests} khách) • Không tham dự: ${declined.length} • Tổng phản hồi: ${rsvps.length}`,
        2,
        rsvpColCount
      ),
    },
    {
      height: 26,
      cells: rsvpHeaders.map((h) => ({ value: h, style: 3, type: 'string' })),
    },
    ...rsvps.map((r, idx) => {
      const isAttending = r.status === 'attending';
      const baseCells: ExcelCell[] = [{ value: idx + 1, style: 5, type: 'number' }];
      if (includeCardCol) {
        baseCells.push({
          value: safeUserText(cardTitleBySlug?.[r.slug] || r.slug),
          style: 4,
          type: 'string',
        });
      }
      baseCells.push(
        { value: safeUserText(r.guestName), style: 4, type: 'string' },
        { value: safeUserText(r.phone, { isPhone: true }), style: 5, type: 'string' },
        {
          value: isAttending ? 'Sẽ tham dự' : 'Không tham dự',
          style: isAttending ? 6 : 7,
          type: 'string',
        },
        { value: isAttending ? Number(r.guestCount) || 1 : 0, style: 5, type: 'number' }
      );
      if (!isBirthday) {
        baseCells.push({
          value: r.side === 'groom' ? 'Nhà Trai' : 'Nhà Gái',
          style: 5,
          type: 'string',
        });
      }
      baseCells.push(
        { value: safeUserText(r.note), style: 4, type: 'string' },
        {
          value: safeUserText(formatExportDate(r.createdAt)),
          style: 5,
          type: 'string',
        }
      );
      return { height: 22, cells: baseCells };
    }),
  ];

  // Summary total row
  const totalCells: ExcelCell[] = [{ value: '', style: 9, type: 'string' }];
  if (includeCardCol) {
    totalCells.push({ value: '', style: 8, type: 'string' });
  }
  totalCells.push(
    { value: `Tổng cộng (${rsvps.length} lượt xác nhận)`, style: 8, type: 'string' },
    { value: '', style: 8, type: 'string' },
    { value: `${attending.length} tham dự`, style: 9, type: 'string' },
    { value: totalGuests, style: 9, type: 'number' }
  );
  if (!isBirthday) {
    const groomCount = attending
      .filter((r) => r.side === 'groom')
      .reduce((s, r) => s + (Number(r.guestCount) || 0), 0);
    const brideCount = attending
      .filter((r) => r.side === 'bride')
      .reduce((s, r) => s + (Number(r.guestCount) || 0), 0);
    totalCells.push({
      value: `Trai: ${groomCount} • Gái: ${brideCount}`,
      style: 9,
      type: 'string',
    });
  }
  totalCells.push(
    { value: '', style: 8, type: 'string' },
    { value: '', style: 8, type: 'string' }
  );
  rsvpRows.push({ height: 24, cells: totalCells });

  const rsvpColWidths = [
    7,
    ...(includeCardCol ? [24] : []),
    26,
    16,
    16,
    11,
    ...(isBirthday ? [] : [16]),
    36,
    20,
  ];

  const rsvpSheet: ExcelSheetSpec = {
    name: 'Khách mời RSVP',
    colWidths: rsvpColWidths,
    rows: rsvpRows,
    merges: [`A1:${rsvpLastCol}1`, `A2:${rsvpLastCol}2`],
    // Bound autoFilter to actual RSVP data rows so the "Tổng cộng" summary row is excluded from filtering/sorting
    autoFilterRef: rsvps.length > 0 ? `A3:${rsvpLastCol}${3 + rsvps.length}` : undefined,
  };

  const wishHeaders = [
    'STT',
    ...(includeCardCol ? ['Thiệp'] : []),
    'Người gửi',
    'Mối quan hệ',
    'Lời chúc',
    'Thời gian gửi',
  ];
  const wishLastCol = colIndexToLetter(wishHeaders.length - 1);
  const wishRows: Array<{ cells: ExcelCell[]; height?: number }> = [
    {
      height: 28,
      cells: padMergeRow(
        `${isBirthday ? 'SỔ LỜI CHÚC SINH NHẬT' : 'SỔ LỜI CHÚC PHÚC'} — ${eventTitle.toUpperCase()}`,
        1,
        wishHeaders.length
      ),
    },
    {
      height: 22,
      cells: padMergeRow(
        `Xuất lúc: ${exportedAt} • Tổng số lời chúc: ${wishes.length}`,
        2,
        wishHeaders.length
      ),
    },
    {
      height: 26,
      cells: wishHeaders.map((h) => ({ value: h, style: 3, type: 'string' })),
    },
    ...wishes.map((w, idx) => ({
      height: 24,
      cells: [
        { value: idx + 1, style: 5, type: 'number' as const },
        ...(includeCardCol
          ? [
              {
                value: safeUserText(cardTitleBySlug?.[w.slug] || w.slug),
                style: 4,
                type: 'string' as const,
              },
            ]
          : []),
        { value: safeUserText(w.authorName), style: 4, type: 'string' as const },
        { value: safeUserText(w.relationship), style: 5, type: 'string' as const },
        { value: safeUserText(w.message), style: 4, type: 'string' as const },
        {
          value: safeUserText(formatExportDate(w.createdAt)),
          style: 5,
          type: 'string' as const,
        },
      ],
    })),
  ];

  const wishSheet: ExcelSheetSpec = {
    name: isBirthday ? 'Lời chúc sinh nhật' : 'Lời chúc phúc',
    colWidths: [7, ...(includeCardCol ? [24] : []), 24, 20, 52, 20],
    rows: wishRows,
    merges: [`A1:${wishLastCol}1`, `A2:${wishLastCol}2`],
    autoFilterRef: wishes.length > 0 ? `A3:${wishLastCol}${3 + wishes.length}` : undefined,
  };

  const xlsxBytes = buildXlsxBytes([rsvpSheet, wishSheet]);
  const arrayBuffer = xlsxBytes.buffer.slice(
    xlsxBytes.byteOffset,
    xlsxBytes.byteOffset + xlsxBytes.byteLength
  ) as ArrayBuffer;
  const blob = new Blob([arrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const safeSlug = (slug || (isBirthday ? 'thiep-sinh-nhat' : 'thiep-cuoi'))
    .replace(/[^a-zA-Z0-9-_]/g, '-')
    .replace(/-+/g, '-');
  link.download = `khach-moi-${safeSlug}.xlsx`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
