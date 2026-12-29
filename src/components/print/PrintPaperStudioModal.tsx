import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Download,
  FileText,
  Layers,
  Loader2,
  Mail,
  Printer,
  QrCode,
  Scissors,
  Sparkles,
  X,
} from 'lucide-react';
import { WeddingCardData } from '../../types/wedding';
import { isBirthdayCard } from '../../utils/cardDesignSystem';
import { resolveSyncedCardCouple } from '../../utils/coupleNameSync';
import { ensureCardFontLoaded } from '../../utils/fontCatalog';
import {
  DEFAULT_PRINT_CARD_OPTIONS,
  PRINT_PAPER_SIZES,
  PrintCardOptions,
  PrintHostSide,
  PrintInkMode,
  PrintLayoutMode,
  PrintPaperSizeId,
  PrintPdfImposition,
  resolvePrintPaperProfile,
} from '../../utils/printPaperProfile';
import {
  exportPrintSheet300DpiPng,
  printPaperSheetsVectorPdf,
} from '../../utils/printPaperExport';
import { PrintPaperSheet, PrintSheetKind } from './PrintPaperSheet';

interface PrintPaperStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  card: WeddingCardData;
}

interface SheetTabSpec {
  kind: PrintSheetKind;
  label: string;
  shortLabel: string;
  fileSuffix: string;
}

function getSheetTabs(layoutMode: PrintLayoutMode): SheetTabSpec[] {
  if (layoutMode === 'bifold') {
    return [
      { kind: 'bifold-outer', label: 'Mặt Ngoài (Bìa + Sau)', shortLabel: 'Mặt Ngoài', fileSuffix: 'mat-ngoai' },
      { kind: 'bifold-inner', label: 'Mặt Trong (Báo Tin + Mời Tiệc)', shortLabel: 'Mặt Trong', fileSuffix: 'mat-trong' },
    ];
  }
  if (layoutMode === 'envelope') {
    return [
      { kind: 'envelope', label: 'Phong Bì Đựng Thiệp', shortLabel: 'Phong Bì', fileSuffix: 'phong-bi' },
    ];
  }
  return [
    { kind: 'cover', label: 'Tờ 1: Bìa Ngoài', shortLabel: 'Tờ 1: Bìa', fileSuffix: 'to-1-bia' },
    { kind: 'ceremony', label: 'Tờ 2: Báo Tin Hai Họ', shortLabel: 'Tờ 2: Báo Tin', fileSuffix: 'to-2-bao-tin' },
    { kind: 'reception', label: 'Tờ 3: Mời Tiệc & QR', shortLabel: 'Tờ 3: Mời Tiệc', fileSuffix: 'to-3-moi-tiec' },
  ];
}

export const PrintPaperStudioModal: React.FC<PrintPaperStudioModalProps> = ({
  isOpen,
  onClose,
  card: rawCard,
}) => {
  const card = useMemo(() => resolveSyncedCardCouple(rawCard), [rawCard]);
  const [options, setOptions] = useState<PrintCardOptions>(DEFAULT_PRINT_CARD_OPTIONS);
  const [activeSheetIdx, setActiveSheetIdx] = useState(0);
  const [showAllGrid, setShowAllGrid] = useState(false);
  const [isPrintingPdf, setIsPrintingPdf] = useState(false);
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  const hiddenPrintStageRef = useRef<HTMLDivElement | null>(null);

  const isBirthday = useMemo(() => isBirthdayCard(card), [card]);
  const profile = useMemo(
    () => resolvePrintPaperProfile(card, options.inkMode),
    [card, options.inkMode]
  );
  const tabs = useMemo(() => getSheetTabs(options.layoutMode), [options.layoutMode]);
  const activeTab = tabs[activeSheetIdx] || tabs[0];
  const sizeSpec = PRINT_PAPER_SIZES[options.paperSize];

  useEffect(() => {
    setActiveSheetIdx(0);
  }, [options.layoutMode]);

  useEffect(() => {
    if (isOpen) {
      setStatusNotice(null);
      setErrorNotice(null);
    }
  }, [isOpen, card.slug]);

  useEffect(() => {
    if (!isOpen) return;
    ensureCardFontLoaded(card.customDesign?.fontFamily);
    ensureCardFontLoaded(card.customDesign?.scriptFontFamily);
    ensureCardFontLoaded(card.customDesign?.bodyFontFamily);
  }, [
    isOpen,
    card.customDesign?.fontFamily,
    card.customDesign?.scriptFontFamily,
    card.customDesign?.bodyFontFamily,
  ]);

  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const handlePrintVectorPdf = async () => {
    if (!hiddenPrintStageRef.current || isPrintingPdf) return;
    setIsPrintingPdf(true);
    setErrorNotice(null);
    setStatusNotice(null);
    try {
      const title = isBirthday
        ? `Thiep-Sinh-Nhat-${card.groom.shortName}`
        : `Thiep-Giay-${card.groom.shortName}-${card.bride.shortName}`;
      await printPaperSheetsVectorPdf(hiddenPrintStageRef.current, options, title);
      setStatusNotice(
        'Đã mở hộp thoại In / Lưu PDF sắc nét! Chọn "Lưu dưới dạng PDF" để gửi tiệm in hoặc in trực tiếp.'
      );
    } catch (err) {
      setErrorNotice(
        err instanceof Error ? err.message : 'Không thể mở trang in lúc này. Vui lòng thử lại.'
      );
    } finally {
      setIsPrintingPdf(false);
    }
  };

  const handleDownloadActivePng = async () => {
    if (!hiddenPrintStageRef.current || isExportingPng) return;
    setIsExportingPng(true);
    setErrorNotice(null);
    setStatusNotice(null);
    try {
      const targetEl = hiddenPrintStageRef.current.querySelector<HTMLElement>(
        `[data-print-sheet="${activeTab.kind}"]`
      );
      const fileName = `thiep-giay-${card.slug}-${activeTab.fileSuffix}-300dpi.png`;
      const mode = await exportPrintSheet300DpiPng(
        targetEl,
        card,
        profile,
        options,
        activeTab.kind,
        fileName
      );
      setStatusNotice(
        mode === 'shared'
          ? `Đã tạo ảnh "${activeTab.shortLabel}" (300 DPI) — chọn Lưu hình ảnh!`
          : `Đã tải "${activeTab.shortLabel}" độ phân giải 300 DPI (.PNG) vào máy!`
      );
    } catch (err) {
      setErrorNotice(
        err instanceof Error ? err.message : 'Không thể xuất ảnh PNG 300 DPI lúc này.'
      );
    } finally {
      setIsExportingPng(false);
    }
  };

  const handleDownloadAllPngs = async () => {
    if (!hiddenPrintStageRef.current || isExportingPng) return;
    setIsExportingPng(true);
    setErrorNotice(null);
    setStatusNotice(null);
    try {
      for (const tab of tabs) {
        const targetEl = hiddenPrintStageRef.current.querySelector<HTMLElement>(
          `[data-print-sheet="${tab.kind}"]`
        );
        const fileName = `thiep-giay-${card.slug}-${tab.fileSuffix}-300dpi.png`;
        await exportPrintSheet300DpiPng(targetEl, card, profile, options, tab.kind, fileName);
        await new Promise((r) => window.setTimeout(r, 250));
      }
      setStatusNotice(`Đã xuất trọn bộ ${tabs.length} tệp ảnh 300 DPI (.PNG) chuẩn xưởng in!`);
    } catch (err) {
      setErrorNotice(
        err instanceof Error ? err.message : 'Không thể tải trọn bộ ảnh PNG lúc này.'
      );
    } finally {
      setIsExportingPng(false);
    }
  };

  const isWidePreview =
    activeTab.kind === 'bifold-outer' ||
    activeTab.kind === 'bifold-inner' ||
    activeTab.kind === 'envelope';

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Xưởng Tạo Mẫu In Thiệp Giấy"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[115] flex items-center justify-center bg-[#1A1512]/72 p-2.5 backdrop-blur-sm sm:p-5"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[94dvh] w-full max-w-6xl flex-col overflow-hidden rounded-[26px] border border-[#DFD2BE] bg-[#FAF7F2] text-[#261E19] shadow-[0_32px_90px_-20px_rgba(18,12,8,0.65)]"
          >
            {/* Modal Header */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E7DCCB] bg-white px-5 py-3.5 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C5A059] to-[#98722E] text-white shadow-sm">
                  <Printer className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="truncate font-serif text-lg font-bold text-[#1E1815] sm:text-xl">
                    Tạo Mẫu In Thiệp Giấy Chuẩn Xưởng In
                  </h2>
                  <p className="truncate text-[11px] text-[#7A6E63]">
                    Đồng bộ 100% nội dung &amp; phong cách:{' '}
                    <strong className="text-[#8A6522]">{profile.styleLabel}</strong>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng cửa sổ tạo mẫu in"
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E7DCCB] bg-[#FAF7F2] text-[#5C5149] transition hover:border-[#C5A059] hover:text-[#1E1815]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body: Responsive Split Preview + Print Controls */}
            <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12 lg:overflow-hidden">
              {/* LEFT: LIVE PAPER PRINT PREVIEW STAGE */}
              <div className="flex flex-col bg-[#EAE3D8] p-4 sm:p-6 lg:col-span-7 lg:overflow-y-auto">
                {/* Sheet Switcher Bar */}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {tabs.map((tab, idx) => (
                      <button
                        key={tab.kind}
                        type="button"
                        onClick={() => {
                          setShowAllGrid(false);
                          setActiveSheetIdx(idx);
                        }}
                        className={`cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                          !showAllGrid && activeSheetIdx === idx
                            ? 'bg-[#1E1815] text-[#F5DFA9] shadow-xs'
                            : 'bg-white/85 text-[#5A4F46] hover:bg-white'
                        }`}
                      >
                        {tab.shortLabel}
                      </button>
                    ))}
                    {tabs.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setShowAllGrid((v) => !v)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                          showAllGrid
                            ? 'bg-[#8A6522] text-white shadow-xs'
                            : 'bg-white/75 text-[#6B5D50] hover:bg-white'
                        }`}
                      >
                        <Layers className="h-3 w-3" />
                        <span>Xem cả bộ ({tabs.length})</span>
                      </button>
                    )}
                  </div>

                  <span className="rounded-full border border-[#D4C5AE] bg-white/85 px-2.5 py-1 text-[10.5px] font-semibold text-[#5C4F43]">
                    {options.layoutMode === 'bifold'
                      ? `${sizeSpec.widthMm * 2} × ${sizeSpec.heightMm} mm (Gấp đôi)`
                      : options.layoutMode === 'envelope'
                        ? `${sizeSpec.heightMm + 10} × ${sizeSpec.widthMm + 10} mm`
                        : `${sizeSpec.widthMm} × ${sizeSpec.heightMm} mm`}{' '}
                    • 300 DPI
                  </span>
                </div>

                {/* Rendered Paper Sheet Mockup */}
                <div className="flex flex-1 items-center justify-center py-2">
                  {showAllGrid ? (
                    <div className="flex flex-wrap items-start justify-center gap-5">
                      {tabs.map((tab) => (
                        <div key={tab.kind} className="flex flex-col items-center gap-2">
                          <PrintPaperSheet
                            card={card}
                            profile={profile}
                            options={options}
                            sheetKind={tab.kind}
                            previewWidthPx={
                              options.layoutMode === 'bifold' ? 420 : 210
                            }
                          />
                          <span className="rounded-full bg-white/85 px-2.5 py-0.5 text-[10px] font-semibold text-[#4B4036]">
                            {tab.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex max-w-full flex-col items-center overflow-x-auto pb-1">
                      <PrintPaperSheet
                        card={card}
                        profile={profile}
                        options={options}
                        sheetKind={activeTab.kind}
                        previewWidthPx={isWidePreview ? 500 : 320}
                      />
                      <p className="mt-3 text-[11px] font-medium text-[#5E5247]">
                        {activeTab.label} —{' '}
                        {options.showCropMarks
                          ? 'Đã gắn dấu cắt xén 3mm chuẩn xưởng in'
                          : 'Không dấu cắt xén'}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT: PRINT-SHOP CONTROLS & EXPORT ACTIONS */}
              <div className="flex flex-col justify-between border-t border-[#E7DCCB] bg-white p-5 lg:col-span-5 lg:overflow-y-auto lg:border-l lg:border-t-0">
                <div className="space-y-4">
                  {/* 1. Kiểu thiệp giấy */}
                  <div>
                    <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#7A6E63]">
                      1. Kiểu bố cục thiệp giấy
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: '3-sheets', label: 'Bộ 3 tờ rời', icon: FileText },
                          { id: 'bifold', label: 'Gấp đôi 2 mặt', icon: Layers },
                          { id: 'envelope', label: 'Phong bì', icon: Mail },
                        ] as Array<{ id: PrintLayoutMode; label: string; icon: typeof FileText }>
                      ).map((m) => {
                        const Icon = m.icon;
                        const active = options.layoutMode === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setOptions((p) => ({ ...p, layoutMode: m.id }))}
                            className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-[11px] font-semibold transition ${
                              active
                                ? 'border-[#C5A059] bg-[#FFFBF2] text-[#8A6522] shadow-2xs'
                                : 'border-[#E6DDD3] bg-[#FAF8F5] text-[#5C5149] hover:border-[#C5A059]/60'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                            <span>{m.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2. Khổ giấy & Nghi lễ */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#7A6E63]">
                        2. Khổ giấy in
                      </label>
                      <select
                        value={options.paperSize}
                        onChange={(e) =>
                          setOptions((p) => ({
                            ...p,
                            paperSize: e.target.value as PrintPaperSizeId,
                          }))
                        }
                        className="w-full rounded-xl border border-[#E2D6C5] bg-[#FAF8F5] px-3 py-2 text-xs font-semibold text-[#1E1815] outline-none focus:border-[#C5A059]"
                      >
                        {Object.values(PRINT_PAPER_SIZES).map((sz) => (
                          <option key={sz.id} value={sz.id}>
                            {sz.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {!isBirthday && (
                      <div>
                        <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#7A6E63]">
                          3. Nghi lễ đứng tên
                        </label>
                        <select
                          value={options.hostSide}
                          onChange={(e) =>
                            setOptions((p) => ({
                              ...p,
                              hostSide: e.target.value as PrintHostSide,
                            }))
                          }
                          className="w-full rounded-xl border border-[#E2D6C5] bg-[#FAF8F5] px-3 py-2 text-xs font-semibold text-[#1E1815] outline-none focus:border-[#C5A059]"
                        >
                          <option value="groom-first">Lễ Thành Hôn (Nhà Trai trước)</option>
                          <option value="bride-first">Lễ Vu Quy (Nhà Gái trước)</option>
                        </select>
                      </div>
                    )}
                  </div>

                  {/* 4. Màu giấy & Khổ xuất PDF */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#7A6E63]">
                        4. Nền màu giấy in
                      </label>
                      <div className="grid grid-cols-2 gap-1 rounded-xl border border-[#E2D6C5] bg-[#FAF8F5] p-1">
                        {(
                          [
                            { id: 'original', label: 'Màu gốc' },
                            { id: 'paper-saving', label: 'Giấy kem nhẹ' },
                          ] as Array<{ id: PrintInkMode; label: string }>
                        ).map((im) => (
                          <button
                            key={im.id}
                            type="button"
                            onClick={() => setOptions((p) => ({ ...p, inkMode: im.id }))}
                            className={`cursor-pointer rounded-lg py-1.5 text-[11px] font-semibold transition ${
                              options.inkMode === im.id
                                ? 'bg-[#1E1815] text-[#F5DFA9]'
                                : 'text-[#6B5E52] hover:text-[#1E1815]'
                            }`}
                          >
                            {im.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#7A6E63]">
                        5. Xếp trang khi lưu PDF
                      </label>
                      <div className="grid grid-cols-2 gap-1 rounded-xl border border-[#E2D6C5] bg-[#FAF8F5] p-1">
                        {(
                          [
                            { id: 'exact-card', label: 'Đúng khổ' },
                            { id: 'a4-2up', label: 'Ghép A4' },
                          ] as Array<{ id: PrintPdfImposition; label: string }>
                        ).map((imp) => (
                          <button
                            key={imp.id}
                            type="button"
                            onClick={() => setOptions((p) => ({ ...p, pdfImposition: imp.id }))}
                            className={`cursor-pointer rounded-lg py-1.5 text-[11px] font-semibold transition ${
                              options.pdfImposition === imp.id
                                ? 'bg-[#1E1815] text-[#F5DFA9]'
                                : 'text-[#6B5E52] hover:text-[#1E1815]'
                            }`}
                          >
                            {imp.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 6. Tên khách mời (viết tay hoặc in sẵn) */}
                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#7A6E63]">
                      6. Tên khách mời trên thiệp (tùy chọn)
                    </label>
                    <input
                      type="text"
                      maxLength={64}
                      value={options.customGuestName}
                      onChange={(e) =>
                        setOptions((p) => ({ ...p, customGuestName: e.target.value }))
                      }
                      placeholder="Để trống để in dòng chấm viết tay (VD: Anh Minh & Gia đình)"
                      className="w-full rounded-xl border border-[#E2D6C5] bg-[#FAF8F5] px-3 py-2 text-xs text-[#1E1815] placeholder:text-[#9A8E82] outline-none focus:border-[#C5A059]"
                    />
                  </div>

                  {/* 7. Tùy chọn nhanh */}
                  <div className="space-y-2 rounded-2xl border border-[#EFE6DA] bg-[#FAF8F5] p-3">
                    <label className="flex cursor-pointer items-center justify-between gap-2 text-xs font-medium text-[#2C2420]">
                      <span className="inline-flex items-center gap-2">
                        <Sparkles className="h-3.5 w-3.5 text-[#C5A059]" />
                        <span>In ảnh cưới trên tờ bìa</span>
                      </span>
                      <input
                        type="checkbox"
                        checked={options.showCoverPhoto}
                        onChange={(e) =>
                          setOptions((p) => ({ ...p, showCoverPhoto: e.target.checked }))
                        }
                        className="h-4 w-4 accent-[#8A6522]"
                      />
                    </label>

                    <label className="flex cursor-pointer items-center justify-between gap-2 text-xs font-medium text-[#2C2420]">
                      <span className="inline-flex items-center gap-2">
                        <QrCode className="h-3.5 w-3.5 text-[#C5A059]" />
                        <span>Gắn mã QR Thiệp Online &amp; Google Maps</span>
                      </span>
                      <input
                        type="checkbox"
                        checked={options.showOnlineQr}
                        onChange={(e) =>
                          setOptions((p) => ({ ...p, showOnlineQr: e.target.checked }))
                        }
                        className="h-4 w-4 accent-[#8A6522]"
                      />
                    </label>

                    <label className="flex cursor-pointer items-center justify-between gap-2 text-xs font-medium text-[#2C2420]">
                      <span className="inline-flex items-center gap-2">
                        <Scissors className="h-3.5 w-3.5 text-[#C5A059]" />
                        <span>Dấu cắt xén &amp; đường gấp xưởng in (3mm)</span>
                      </span>
                      <input
                        type="checkbox"
                        checked={options.showCropMarks}
                        onChange={(e) =>
                          setOptions((p) => ({ ...p, showCropMarks: e.target.checked }))
                        }
                        className="h-4 w-4 accent-[#8A6522]"
                      />
                    </label>
                  </div>

                  {statusNotice && (
                    <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11.5px] font-medium text-emerald-800">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{statusNotice}</span>
                    </div>
                  )}

                  {errorNotice && (
                    <div
                      role="alert"
                      className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11.5px] font-medium text-rose-700"
                    >
                      {errorNotice}
                    </div>
                  )}
                </div>

                {/* Export CTA Buttons */}
                <div className="mt-5 space-y-2 border-t border-[#EFE6DA] pt-4">
                  <button
                    type="button"
                    disabled={isPrintingPdf}
                    onClick={() => void handlePrintVectorPdf()}
                    className="btn-bridal-gold flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider shadow-md transition hover:brightness-105 disabled:opacity-60"
                  >
                    {isPrintingPdf ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Printer className="h-4 w-4" />
                    )}
                    <span>
                      {isPrintingPdf
                        ? 'Đang chuẩn bị trang in PDF...'
                        : 'In ngay / Lưu PDF chuẩn xưởng in (Vector)'}
                    </span>
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={isExportingPng}
                      onClick={() => void handleDownloadActivePng()}
                      className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#DFD2BE] bg-[#FAF8F5] px-3 py-2 text-[11px] font-semibold text-[#261E19] transition hover:border-[#C5A059] hover:bg-white disabled:opacity-60"
                    >
                      {isExportingPng ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Download className="h-3.5 w-3.5 text-[#8A6522]" />
                      )}
                      <span>Tải PNG tờ này</span>
                    </button>

                    <button
                      type="button"
                      disabled={isExportingPng}
                      onClick={() => void handleDownloadAllPngs()}
                      className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#1E1815] bg-[#1E1815] px-3 py-2 text-[11px] font-semibold text-[#F5DFA9] transition hover:bg-[#312823] disabled:opacity-60"
                    >
                      {isExportingPng ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Download className="h-3.5 w-3.5" />
                      )}
                      <span>Tải cả bộ ({tabs.length} PNG)</span>
                    </button>
                  </div>

                  <p className="text-center text-[10px] leading-relaxed text-[#8A7D72]">
                    Gợi ý giấy in đẹp: Giấy mỹ thuật Conqueror / Mỹ thuật gân 250–300gsm. File PDF giữ
                    nguyên chữ Vector sắc nét ở mọi xưởng in.
                  </p>
                </div>
              </div>
            </div>

            {/* Off-screen Full-Set DOM Stage used by Vector PDF Printer & QR extraction */}
            <div
              ref={hiddenPrintStageRef}
              aria-hidden="true"
              className="pointer-events-none fixed -left-[9999px] top-0 opacity-0"
            >
              {tabs.map((tab) => (
                <PrintPaperSheet
                  key={`stage-${tab.kind}`}
                  card={card}
                  profile={profile}
                  options={options}
                  sheetKind={tab.kind}
                />
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalContent, document.body);
  }
  return modalContent;
};
