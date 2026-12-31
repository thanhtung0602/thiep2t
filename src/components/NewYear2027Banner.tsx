import React, { useEffect, useState } from "react";
import { ArrowRight, Mail, X } from "lucide-react";
import { triggerNewYear2027Fireworks } from "./NewYear2027Overlay";

/**
 * Công tắc bật/tắt giao diện chủ đề Chúc Mừng Năm Mới 2027 trên trang chủ.
 * Đổi về `false` sau Tết Dương lịch để khôi phục sạch giao diện mùa cưới gốc
 * mà không làm thay đổi bố cục hay bất kỳ luồng tương tác nào.
 */
export const ENABLE_NEW_YEAR_2027_THEME = true;

// 00:00:00 ngày 01/01/2027 theo múi giờ Việt Nam (Asia/Ho_Chi_Minh, UTC+07:00)
const NEW_YEAR_2027_VN_MS = Date.parse("2027-01-01T00:00:00+07:00");
const BANNER_DISMISSED_KEY = "thiep2t_ny2027_banner_dismissed";

type PreviewOverride = "pre" | "post" | null;

function readPreviewOverride(): PreviewOverride {
  if (typeof window === "undefined") return null;
  try {
    const param = new URLSearchParams(window.location.search)
      .get("ny2027")
      ?.trim()
      .toLowerCase();
    if (param === "pre" || param === "countdown") return "pre";
    if (param === "post" || param === "celebrate") return "post";
  } catch {
    // Ignore malformed query string
  }
  return null;
}

interface CountdownSnapshot {
  isNewYearArrived: boolean;
  hours: string;
  minutes: string;
  seconds: string;
  days: number;
}

function computeVietnamCountdown(
  nowMs: number,
  override: PreviewOverride,
): CountdownSnapshot {
  if (override === "post") {
    return {
      isNewYearArrived: true,
      hours: "00",
      minutes: "00",
      seconds: "00",
      days: 0,
    };
  }

  // Khi test `?ny2027=pre` sau Giao thừa, mô phỏng còn 03 giờ 45 phút 18 giây
  const diffMs =
    override === "pre"
      ? (3 * 3600 + 45 * 60 + 18) * 1000 - (nowMs % 60_000)
      : NEW_YEAR_2027_VN_MS - nowMs;

  if (diffMs <= 0) {
    return {
      isNewYearArrived: true,
      hours: "00",
      minutes: "00",
      seconds: "00",
      days: 0,
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const displayHours =
    days >= 2
      ? Math.floor((totalSeconds % 86400) / 3600)
      : Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    isNewYearArrived: false,
    days: days >= 2 ? days : 0,
    hours: String(displayHours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
  };
}

/** 5-petal Vietnamese peach blossom flat inline SVG icon (transparent, zero square box) */
const PeachBlossomGlyph: React.FC<{ className?: string }> = ({
  className = "h-3.5 w-3.5 shrink-0",
}) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
    <path
      d="M12 2.4C13.8 2.4 14.9 4.5 14 6.5C15.9 5.3 18.2 6.1 18.7 7.8C19.3 9.5 17.8 11.4 15.8 11.6C17.7 12.6 18 15 16.8 16.4C15.6 17.8 13.4 17.4 12.2 15.8C11.1 17.6 8.8 18 7.5 16.6C6.2 15.2 6.6 12.8 8.3 11.7C6.3 11.4 4.8 9.6 5.4 7.8C5.9 6.1 8.2 5.4 10.1 6.5C9.2 4.5 10.2 2.4 12 2.4Z"
      fill="#F4AFC4"
      stroke="#E6C27A"
      strokeWidth="0.9"
    />
    <circle cx="12" cy="11.2" r="1.9" fill="#F2D17A" />
  </svg>
);

const SPRING_BLESSINGS_2027: readonly { title: string; line: string }[] = [
  {
    title: "Khai Xuân Như Ý · Trăm Năm Hạnh Phúc",
    line: "Hoa đào nở thắm đầu xuân, chúc hai bạn bước vào năm 2027 với ngập tràn yêu thương và một đám cưới viên mãn như mơ.",
  },
  {
    title: "Đào Thắm Đón Xuân · Duyên Lành Kết Đôi",
    line: "Mùa xuân 2027 mở ra hành trình chung đôi rực rỡ — chúc cô dâu chú rể luôn đồng điệu, ấm êm và trọn vẹn tiếng cười.",
  },
  {
    title: "Tân Niên An Khang · Hỷ Sự Viên Mãn",
    line: "Gửi lời chúc bình an và thịnh vượng tới hai bên gia đình, để ngày trọng đại năm 2027 khởi đầu thật trang trọng và đáng nhớ.",
  },
  {
    title: "Xuân Mới Bình An · Mãi Bên Nhau Trọn Đời",
    line: "Từng cánh hoa đào đầu năm gửi gắm lời chúc trăm năm hòa hợp — chúc tình yêu của hai bạn luôn nồng nàn như thuở ban đầu.",
  },
];

interface NewYear2027BannerProps {
  onExploreTemplates: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export const NewYear2027Banner: React.FC<NewYear2027BannerProps> = React.memo(
  ({ onExploreTemplates }) => {
    const [dismissed, setDismissed] = useState<boolean>(() => {
      if (typeof window === "undefined") return false;
      if (readPreviewOverride()) return false;
      try {
        return window.sessionStorage.getItem(BANNER_DISMISSED_KEY) === "1";
      } catch {
        return false;
      }
    });

    const [previewOverride] = useState<PreviewOverride>(() =>
      readPreviewOverride(),
    );
    const [snapshot, setSnapshot] = useState<CountdownSnapshot>(() =>
      computeVietnamCountdown(Date.now(), readPreviewOverride()),
    );

    useEffect(() => {
      if (dismissed) return;
      const tick = () => {
        setSnapshot(computeVietnamCountdown(Date.now(), previewOverride));
      };
      tick();
      const timerId = window.setInterval(tick, 1000);
      return () => window.clearInterval(timerId);
    }, [dismissed, previewOverride]);

    if (!ENABLE_NEW_YEAR_2027_THEME || dismissed) return null;

    const handleDismiss = () => {
      setDismissed(true);
      try {
        window.sessionStorage.setItem(BANNER_DISMISSED_KEY, "1");
      } catch {
        // Ignore private browsing storage error
      }
    };

    return (
      <div
        role="region"
        aria-label="Thông báo chào đón năm mới 2027"
        className="relative z-40 border-b border-[#D8B467]/50 bg-gradient-to-r from-[#661420] via-[#831E2D] to-[#661420] text-[#FAF6F0]"
        style={{
          paddingTop: "env(safe-area-inset-top, 0px)",
        }}
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-2 px-3 py-2 sm:px-6 lg:px-8">
          <div className="hidden w-7 shrink-0 sm:block" aria-hidden="true" />

          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-center">
            {!snapshot.isNewYearArrived ? (
              <>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F2DA9C] sm:text-[11.5px]">
                  <PeachBlossomGlyph className="h-3.5 w-3.5 shrink-0" />
                  <span>Đếm Ngược Giao Thừa 2027</span>
                </span>

                <span
                  aria-live="off"
                  className="inline-flex items-center gap-1 rounded-full border border-[#D8B467]/60 bg-[#52101A]/90 px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums tracking-wider text-[#FAF6F0] sm:text-xs"
                >
                  {snapshot.days > 0 && (
                    <>
                      <span>{snapshot.days}d</span>
                      <span className="text-[#E3C173]">·</span>
                    </>
                  )}
                  <span>{snapshot.hours}</span>
                  <span className="text-[#E3C173]">:</span>
                  <span>{snapshot.minutes}</span>
                  <span className="text-[#E3C173]">:</span>
                  <span>{snapshot.seconds}</span>
                </span>

                <p className="text-[11.5px] leading-[1.35] text-[#FAF6F0]/95 sm:text-xs">
                  Đếm ngược chào Xuân 2027 — Mở mùa cưới mới cùng Thiệp 2T
                </p>
              </>
            ) : (
              <>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C57B]/45 bg-[#5A111C]/75 px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#F6DFA2]">
                  <PeachBlossomGlyph className="h-3.5 w-3.5 shrink-0" />
                  <span>Chúc Mừng Năm Mới 2027</span>
                </span>

                <p className="text-[11.5px] leading-[1.38] text-[#FAF6F0]/95 sm:text-xs">
                  Khai Xuân Như Ý · Chúc các cặp đôi một năm 2027 trọn vẹn yêu
                  thương &amp; hạnh phúc trăm năm
                </p>

                <a
                  href="#mau-thiep"
                  onClick={onExploreTemplates}
                  className="inline-flex min-h-[26px] cursor-pointer items-center gap-1 rounded-full border border-[#E3C173]/70 bg-[#FAF6F0]/14 px-2.5 py-0.5 text-[11px] font-semibold text-[#F9E6B8] transition duration-200 hover:border-[#F7E0A3] hover:bg-[#FAF6F0]/24 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2DA9C]"
                >
                  <span>Kho mẫu cưới Xuân 2027</span>
                  <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Đóng thanh chào năm mới 2027"
            title="Đóng"
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#FAF6F0]/75 transition duration-200 hover:bg-white/15 hover:text-[#FAF6F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2DA9C]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  },
);

interface NewYear2027GreetingCardProps {
  onExploreTemplates: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export const NewYear2027GreetingCard: React.FC<NewYear2027GreetingCardProps> =
  React.memo(({ onExploreTemplates }) => {
    const [blessingIdx, setBlessingIdx] = useState(0);

    if (!ENABLE_NEW_YEAR_2027_THEME) return null;

    const currentBlessing =
      SPRING_BLESSINGS_2027[blessingIdx % SPRING_BLESSINGS_2027.length];

    const handleDrawBlessing = () => {
      setBlessingIdx((prev) => (prev + 1) % SPRING_BLESSINGS_2027.length);
      triggerNewYear2027Fireworks(4);
    };

    return (
      <section
        aria-label="Lời chúc đầu năm 2027 từ Thiệp 2T"
        className="relative z-10 px-4 pt-10 sm:px-6 sm:pt-14 lg:px-8"
      >
        <div className="mx-auto max-w-[1140px]">
          <div className="ny2027-cotton-note relative overflow-hidden rounded-[28px] border border-[#C8A25A]/55 bg-gradient-to-br from-[#FFFBF5]/94 via-[#FBF2EB]/93 to-[#F7EAE3]/94 px-5 py-6 shadow-[0_24px_56px_-28px_rgba(92,26,36,0.28)] backdrop-blur-xl sm:px-9 sm:py-8">
            {/* Delicate gold double hairline border like luxury Vietnamese Tet stationery */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[8px] rounded-[21px] border border-[#C8A25A]/28"
            />

            {/* Subtle top-right festive peach corner glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(236,134,167,0.18)_0%,transparent_70%)]"
            />

            <div className="relative z-10 grid grid-cols-1 items-center gap-6 md:grid-cols-12">
              {/* REAL PHOTOGRAPHED POTTED VIETNAMESE PEACH BLOSSOM TREE (CÂY ĐÀO NHẬT TÂN) */}
              <div className="relative flex flex-col items-center justify-center md:col-span-3">
                <div className="relative flex items-center justify-center">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-1 h-5 w-32 rounded-full bg-[#5A2029]/14 blur-md"
                  />
                  <img
                    src="/images/newyear-2027/peach-blossom-tree-rgba.webp"
                    alt="Cây đào Nhật Tân nở hoa chúc mừng năm mới 2027"
                    loading="lazy"
                    decoding="async"
                    className="ny2027-tree-breathe relative z-10 h-44 w-auto object-contain drop-shadow-[0_14px_22px_rgba(68,24,32,0.18)] sm:h-52 md:h-56"
                  />
                </div>
              </div>

              {/* EDITORIAL NEW YEAR BLESSING & CALLIGRAPHY COPY */}
              <div className="text-center md:col-span-6 md:text-left">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#C8A25A]/55 bg-[#7A1E2C]/8 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#7A1E2C]">
                  <PeachBlossomGlyph className="h-3.5 w-3.5 shrink-0" />
                  <span>Tân Niên 2027 · Khởi Đầu Mùa Cưới Mới</span>
                </div>

                <h2
                  style={{
                    fontFamily:
                      '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                  }}
                  className="mt-2.5 text-2xl font-semibold leading-[1.32] text-[#261816] sm:text-[1.75rem]"
                >
                  {currentBlessing.title}
                </h2>

                <p className="mt-2 text-xs leading-[1.6] text-[#4C3B34] sm:text-[14px]">
                  {currentBlessing.line}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 md:justify-start">
                  <button
                    type="button"
                    onClick={handleDrawBlessing}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[#C8A25A]/75 bg-[#7A1E2C] px-4 py-1.5 text-xs font-semibold text-[#FAF6F0] shadow-[0_10px_22px_-12px_rgba(122,30,44,0.55)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#641622] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A25A]"
                  >
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 text-[#F3D892]"
                    >
                      <path
                        d="M8 1.5V4.2M8 11.8V14.5M1.5 8H4.2M11.8 8H14.5M3.4 3.4L5.3 5.3M10.7 10.7L12.6 12.6M12.6 3.4L10.7 5.3M5.3 10.7L3.4 12.6"
                        stroke="currentColor"
                        strokeWidth="1.35"
                        strokeLinecap="round"
                      />
                      <circle cx="8" cy="8" r="1.4" fill="currentColor" />
                    </svg>
                    <span>Rút lời chúc Xuân &amp; Bắn pháo hoa</span>
                  </button>

                  <span className="text-[11px] font-medium text-[#866850]">
                    Lời chúc {blessingIdx + 1}/{SPRING_BLESSINGS_2027.length}
                  </span>
                </div>
              </div>

              {/* RIGHT EDITORIAL SEAL + CTA */}
              <div className="flex flex-col items-center gap-3 md:col-span-3 md:items-end">
                {/* Traditional Vietnamese Red-Gold Year Seal */}
                <div
                  aria-hidden="true"
                  className="flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 border-[#C8A25A]/75 bg-gradient-to-b from-[#8A1F30] to-[#681421] text-[#FAF6F0] shadow-[inset_0_0_0_3px_rgba(242,212,146,0.22),0_12px_24px_-12px_rgba(104,20,33,0.55)]"
                >
                  <span className="text-[8px] font-semibold uppercase tracking-[0.22em] text-[#F2D492]">
                    XUÂN
                  </span>
                  <span
                    style={{
                      fontFamily:
                        '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                    }}
                    className="text-lg font-bold leading-none tracking-wider text-[#FFF7E6]"
                  >
                    2027
                  </span>
                </div>

                <a
                  href="#mau-thiep"
                  onClick={onExploreTemplates}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#C8A25A]/80 bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-[#7A1E2C] transition duration-200 hover:-translate-y-0.5 hover:border-[#B58E47] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A25A]"
                >
                  <span>Xem mẫu mùa cưới 2027</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>

                <a
                  href="mailto:lienhe@thiep2t.id.vn"
                  className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#6C5B4D] transition hover:text-[#7A1E2C]"
                >
                  <Mail className="h-3 w-3 text-[#B58E47]" aria-hidden="true" />
                  <span>lienhe@thiep2t.id.vn</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  });
