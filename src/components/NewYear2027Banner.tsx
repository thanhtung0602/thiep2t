import React, { useEffect, useState } from "react";
import { ArrowRight, Mail, X } from "lucide-react";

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
  // Hiển thị tổng số giờ khi dưới 48h để đồng hồ Giờ : Phút : Giây gọn nhất
  const displayHours =
    days >= 2 ? Math.floor((totalSeconds % 86400) / 3600) : Math.floor(totalSeconds / 3600);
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

interface NewYear2027BannerProps {
  onExploreTemplates: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export const NewYear2027Banner: React.FC<NewYear2027BannerProps> = React.memo(
  ({ onExploreTemplates }) => {
    const [dismissed, setDismissed] = useState<boolean>(() => {
      if (typeof window === "undefined") return false;
      // Khi đang truyền ?ny2027=... để test, luôn hiện thanh chào
      if (readPreviewOverride()) return false;
      try {
        return window.sessionStorage.getItem(BANNER_DISMISSED_KEY) === "1";
      } catch {
        return false;
      }
    });

    const [previewOverride] = useState<PreviewOverride>(() => readPreviewOverride());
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
        className="relative z-40 border-b border-[#C8A25A]/40 bg-[#7A1E2C] text-[#FAF6F0]"
        style={{
          paddingTop: "env(safe-area-inset-top, 0px)",
        }}
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-2 px-3 py-2 sm:px-6 lg:px-8">
          <div className="hidden w-7 shrink-0 sm:block" aria-hidden="true" />

          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-center">
            {!snapshot.isNewYearArrived ? (
              <>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-[#EAD39C] uppercase sm:text-[11.5px]">
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                    className="h-3 w-3 shrink-0"
                  >
                    <path
                      d="M8 1L9.3 6.7L15 8L9.3 9.3L8 15L6.7 9.3L1 8L6.7 6.7L8 1Z"
                      fill="#E5C886"
                    />
                  </svg>
                  <span>Giao Thừa 2027</span>
                </span>

                <span
                  aria-live="off"
                  className="inline-flex items-center gap-1 rounded-full border border-[#C8A25A]/55 bg-[#5F1521]/85 px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums tracking-wider text-[#FAF6F0] sm:text-xs"
                >
                  {snapshot.days > 0 && (
                    <>
                      <span>{snapshot.days}d</span>
                      <span className="text-[#C8A25A]">·</span>
                    </>
                  )}
                  <span>{snapshot.hours}</span>
                  <span className="text-[#C8A25A]">:</span>
                  <span>{snapshot.minutes}</span>
                  <span className="text-[#C8A25A]">:</span>
                  <span>{snapshot.seconds}</span>
                </span>

                <p className="text-[11.5px] leading-[1.35] text-[#FAF6F0]/95 sm:text-xs">
                  Đếm ngược chào 2027 — Mở mùa cưới mới cùng Thiệp 2T
                </p>
              </>
            ) : (
              <>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] text-[#EAD39C] uppercase">
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                    className="h-3 w-3 shrink-0"
                  >
                    <path
                      d="M8 1L9.3 6.7L15 8L9.3 9.3L8 15L6.7 9.3L1 8L6.7 6.7L8 1Z"
                      fill="#E5C886"
                    />
                  </svg>
                  <span>Happy New Year 2027</span>
                </span>

                <p className="text-[11.5px] leading-[1.35] text-[#FAF6F0]/95 sm:text-xs">
                  Chúc Mừng Năm Mới 2027 — Chúc các cặp đôi một năm trọn vẹn yêu
                  thương
                </p>

                <a
                  href="#mau-thiep"
                  onClick={onExploreTemplates}
                  className="inline-flex min-h-[26px] cursor-pointer items-center gap-1 rounded-full border border-[#C8A25A]/65 bg-[#FAF6F0]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#F6E4BA] transition duration-200 hover:border-[#EAD39C] hover:bg-[#FAF6F0]/22 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAD39C]"
                >
                  <span>Kho mẫu cưới 2027</span>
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
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#FAF6F0]/75 transition duration-200 hover:bg-white/15 hover:text-[#FAF6F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAD39C]"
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
    if (!ENABLE_NEW_YEAR_2027_THEME) return null;

    return (
      <section
        aria-label="Lời chúc đầu năm 2027 từ Thiệp 2T"
        className="relative z-10 px-4 pt-10 sm:px-6 sm:pt-12 lg:px-8"
      >
        <div className="mx-auto max-w-[1040px]">
          <div className="ny2027-cotton-note relative overflow-hidden rounded-[26px] border border-[#C8A25A]/45 bg-gradient-to-br from-[#FAF6F0]/95 via-[#F7F1E8]/94 to-[#F4EDE4]/95 px-5 py-6 shadow-[0_20px_48px_-28px_rgba(62,36,24,0.22)] backdrop-blur-xl sm:px-9 sm:py-7">
            {/* Delicate inner hairline frame like letterpress cotton stationery */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[7px] rounded-[20px] border border-[#C8A25A]/22"
            />

            <div className="relative z-10 flex flex-col items-center justify-between gap-5 text-center md:flex-row md:text-left">
              <div className="flex flex-col items-center gap-4 md:flex-row md:items-start">
                {/* Editorial Wax-Paper Crest Monogram (Flat Letterpress, Zero 3D) */}
                <div
                  aria-hidden="true"
                  className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-full border border-[#C8A25A]/55 bg-[#FAF6F0] text-[#7A1E2C] shadow-[inset_0_0_0_3px_rgba(200,162,90,0.12)]"
                >
                  <span
                    style={{
                      fontFamily:
                        '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                    }}
                    className="text-sm font-semibold leading-none tracking-wider"
                  >
                    2027
                  </span>
                  <span className="mt-0.5 text-[7px] font-semibold uppercase tracking-[0.22em] text-[#9E7A38]">
                    2T
                  </span>
                </div>

                <div className="max-w-2xl">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#9A7432]">
                    Lời Chúc Đầu Năm · Khởi Đầu Mùa Cưới 2027
                  </p>
                  <h2
                    style={{
                      fontFamily:
                        '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                    }}
                    className="mt-1 text-xl font-semibold leading-[1.35] text-[#231B16] sm:text-2xl"
                  >
                    Chúc Các Cặp Đôi Một Năm Mới Bình An &amp; Viên Mãn Hạnh Phúc
                  </h2>
                  <p className="mt-1.5 text-xs leading-[1.55] text-[#4E4239] sm:text-[13.5px]">
                    Bước sang 2027, Thiệp 2T trân trọng gửi lời chúc tốt đẹp nhất
                    tới các cô dâu chú rể đang chuẩn bị cho ngày trọng đại. Chúc
                    hành trình chung đôi của hai bạn luôn nhẹ nhàng, ấm áp và khởi
                    đầu thật chỉn chu từ tấm thiệp cưới đầu tiên.
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-center gap-2 md:items-end">
                <a
                  href="#mau-thiep"
                  onClick={onExploreTemplates}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#C8A25A]/75 bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-[#7A1E2C] transition duration-200 hover:-translate-y-0.5 hover:border-[#B58E47] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A25A]"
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
