import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Gift,
  LayoutTemplate,
  Move,
  Music,
  Share2,
  Sparkles,
  Type,
  X,
} from 'lucide-react';

export type StudioTourSectionId = 'diy' | 'theme' | 'couple' | 'schedule' | 'media' | 'vietqr' | 'guests' | 'vip';

interface TourStep {
  id: string;
  badge: string;
  title: string;
  description: string;
  tips: string[];
  sectionId: StudioTourSectionId;
  actionLabel: string;
  icon: React.FC<{ className?: string }>;
  accentBg: string;
}

const STUDIO_TOUR_STEPS: TourStep[] = [
  {
    id: 'welcome-theme',
    badge: 'Bước 1 / 6 • Chọn mẫu thiệp',
    title: 'Chọn phong cách & xem trước trực tiếp',
    description:
      'Khám phá 67 mẫu thiệp cưới & sinh nhật độc bản. Mọi thay đổi ở cột bên trái sẽ hiển thị ngay lập tức trên khung xem trước.',
    tips: [
      'Chuyển nhanh giữa khung Điện thoại & Máy tính ở thanh trên cùng.',
      'Bấm nút "Xem phong bì" để xem thử hiệu ứng mở phong bì 3D trước khi gửi khách.',
      'Dùng nút Free / VIP để so sánh trực tiếp quyền lợi của từng mẫu.',
    ],
    sectionId: 'theme',
    actionLabel: 'Mở kho mẫu thiệp',
    icon: LayoutTemplate,
    accentBg: 'from-[#C5A059] to-[#9E7830]',
  },
  {
    id: 'direct-edit',
    badge: 'Bước 2 / 6 • Chạm sửa trực tiếp',
    title: 'Chạm thẳng vào chữ & ảnh trên thiệp để sửa',
    description:
      'Không cần tìm kiếm phức tạp — bạn có thể tương tác trực tiếp ngay trên tấm thiệp xem trước.',
    tips: [
      'Chạm vào dòng chữ bất kỳ → bấm nút "Sửa chữ" (hoặc chạm đúp) để nhập nội dung, đổi font và màu sắc.',
      'Chạm trực tiếp vào ảnh chính, ảnh đại diện Cô dâu/Chú rể hoặc ảnh trong Album để thay ảnh mới từ máy.',
      'Chạm vào lịch cưới ngay trên thiệp để đổi ngày cưới tức thì.',
    ],
    sectionId: 'couple',
    actionLabel: 'Mở thông tin Cô dâu & Chú rể',
    icon: Type,
    accentBg: 'from-[#8B5CF6] to-[#6D28D9]',
  },
  {
    id: 'drag-diy',
    badge: 'Bước 3 / 6 • Tự thiết kế & kéo thả',
    title: 'Kéo thả, xoay góc & tùy chỉnh hiệu ứng',
    description:
      'Cá nhân hóa thiệp theo gu riêng với bộ công cụ thiết kế kéo thả mượt mà trên cả máy tính lẫn điện thoại.',
    tips: [
      'Trên điện thoại: chạm chọn phần tử rồi giữ nút "Kéo" màu vàng (hoặc giữ 1 giây) để di chuyển, tránh kéo nhầm khi đang cuộn.',
      'Dùng 4 chấm tròn ở góc để phóng to/thu nhỏ và nút xoay bên dưới để xoay tự do.',
      'Vào mục "Tự thiết kế" để thêm Sticker, đổi kiểu mở phong bì 3D, đổi tốc độ tự động cuộn.',
    ],
    sectionId: 'diy',
    actionLabel: 'Mở bảng Tự thiết kế',
    icon: Move,
    accentBg: 'from-[#D97706] to-[#B45309]',
  },
  {
    id: 'schedule-maps',
    badge: 'Bước 4 / 6 • Ngày giờ & Bản đồ',
    title: 'Tự động đổi Âm lịch & dán link Google Maps',
    description:
      'Thiết lập thời gian tổ chức lễ, lịch trình chi tiết và chỉ đường chuẩn xác cho khách mời.',
    tips: [
      'Khi bạn chọn ngày Dương lịch, hệ thống tự động quy đổi ngày/tháng/năm Âm lịch tương ứng (vẫn chỉnh tay được).',
      'Dán thẳng link chia sẻ rút gọn từ ứng dụng Google Maps (maps.app.goo.gl/...) mà không cần nhập tọa độ.',
      'Khách mời có thể bấm "Lưu vào lịch" (Google Calendar hoặc file .ics) ngay trên thiệp.',
    ],
    sectionId: 'schedule',
    actionLabel: 'Mở Lịch trình & Địa điểm',
    icon: Calendar,
    accentBg: 'from-[#0D9488] to-[#0F766E]',
  },
  {
    id: 'album-music',
    badge: 'Bước 5 / 6 • Album 3D & Nhạc có lời',
    title: 'Album ảnh 3D tự lướt & kho nhạc thu âm thật',
    description:
      'Tạo cảm xúc trọn vẹn khi khách mở thiệp bằng album ảnh 3D chuyển mượt và nhạc nền tự động phát.',
    tips: [
      'Chọn nhiều ảnh cưới cùng lúc để tải lên nhanh — album sẽ tự động chuyển ảnh 3D mỗi 4–5 giây.',
      'Kho nhạc miễn phí gồm 24 bản thu âm thật (có cả 14 bài hát có lời giọng nam/nữ & hòa tấu lễ đường).',
      'Tài khoản VIP có thể tải lên file MP3 yêu thích từ máy và gắn video Pre-Wedding.',
    ],
    sectionId: 'media',
    actionLabel: 'Mở Album ảnh & Nhạc nền',
    icon: Music,
    accentBg: 'from-[#E11D48] to-[#BE123C]',
  },
  {
    id: 'gift-publish',
    badge: 'Bước 6 / 6 • Lì xì VietQR & Xuất bản',
    title: 'Hộp quà / Lì xì 3D VietQR & gửi thiệp mời riêng',
    description:
      'Hoàn thiện mã chuyển khoản mừng cưới và xuất bản đường link đẹp để gửi bạn bè qua Zalo, Facebook.',
    tips: [
      'Nhập số tài khoản ngân hàng (hoặc tải sẵn ảnh mã QR từ máy) để tạo bao lì xì / hộp quà 3D có hiệu ứng mở cực đẹp.',
      'Bấm "Xuất bản thiệp" ở góc phải trên cùng để lấy link thiep2t.id.vn và tải ảnh mã QR về máy.',
      'Vào mục "Khách mời" để tạo link thiệp ghi tên riêng từng người và xuất danh sách xác nhận RSVP ra file Excel.',
    ],
    sectionId: 'vietqr',
    actionLabel: 'Mở Lì xì VietQR',
    icon: Gift,
    accentBg: 'from-[#C81924] to-[#960D17]',
  },
];

export const STUDIO_TOUR_STORAGE_KEY = 'thiep2t_studio_tour_seen_v1';

interface StudioOnboardingTourProps {
  isOpen: boolean;
  onClose: (dontShowAgain: boolean) => void;
  onJumpToSection?: (sectionId: StudioTourSectionId) => void;
}

export const StudioOnboardingTour: React.FC<StudioOnboardingTourProps> = ({
  isOpen,
  onClose,
  onJumpToSection,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [dontShowAgain, setDontShowAgain] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setStepIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose(dontShowAgain);
      } else if (e.key === 'ArrowRight') {
        setStepIndex((i) => Math.min(STUDIO_TOUR_STEPS.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setStepIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, dontShowAgain, onClose]);

  const step = STUDIO_TOUR_STEPS[stepIndex];
  const Icon = step.icon;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === STUDIO_TOUR_STEPS.length - 1;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={() => onClose(dontShowAgain)}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#14110E]/60 p-3 backdrop-blur-xs sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-[28px] border border-[#E6D5B8] bg-[#FFFDF9] shadow-[0_28px_75px_rgba(20,17,14,0.38)]"
          >
            {/* Top Progress Rail */}
            <div className="flex gap-1 px-6 pt-5">
              {STUDIO_TOUR_STEPS.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStepIndex(idx)}
                  aria-label={`Chuyển đến bước ${idx + 1}`}
                  className="group relative h-1.5 flex-1 cursor-pointer overflow-hidden rounded-full bg-[#EFE6D7]"
                >
                  <span
                    className={`absolute inset-0 rounded-full transition-all duration-300 ${
                      idx <= stepIndex
                        ? 'bg-gradient-to-r from-[#C5A059] to-[#E2C275]'
                        : 'opacity-0 group-hover:bg-[#C5A059]/30 group-hover:opacity-100'
                    }`}
                  />
                </button>
              ))}
            </div>

            {/* Close Button */}
            <button
              type="button"
              onClick={() => onClose(dontShowAgain)}
              aria-label="Đóng hướng dẫn Studio"
              className="absolute right-4 top-8 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#E6DDD3] bg-white text-[#6B645C] transition hover:border-[#C5A059] hover:text-[#1F1F1F]"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Step Content */}
            <div className="px-5 pb-5 pt-4 sm:px-7 sm:pb-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                >
                  <div className="flex items-center gap-3 pr-8">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${step.accentBg} text-white shadow-md`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="min-w-0">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF4E8] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#9A7432]">
                        <Sparkles className="h-2.5 w-2.5 text-[#C5A059]" />
                        {step.badge}
                      </span>
                      <h3 className="mt-1 font-serif text-lg font-bold leading-snug text-[#1F1F1F] sm:text-xl">
                        {step.title}
                      </h3>
                    </div>
                  </div>

                  <p className="mt-3.5 text-xs leading-relaxed text-[#5C5349] sm:text-sm">
                    {step.description}
                  </p>

                  {/* Actionable Tips Card */}
                  <div className="mt-4 space-y-2.5 rounded-2xl border border-[#EFE6D7] bg-[#FAF7F1] p-3.5 sm:p-4">
                    {step.tips.map((tip, tIdx) => (
                      <div key={tIdx} className="flex items-start gap-2.5 text-left">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C5A059]/18 text-[10px] font-bold text-[#8F6E2C]">
                          <Check className="h-3 w-3" />
                        </span>
                        <p className="text-xs leading-relaxed text-[#2C2420]">{tip}</p>
                      </div>
                    ))}
                  </div>

                  {/* Optional Quick Jump to This Studio Section */}
                  {onJumpToSection && (
                    <div className="mt-3.5 flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          onJumpToSection(step.sectionId);
                          onClose(dontShowAgain);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#C5A059]/55 bg-white px-3.5 py-1.5 text-[11px] font-semibold text-[#8F6E2C] transition hover:bg-[#FFFBF2]"
                      >
                        <Share2 className="h-3 w-3" />
                        <span>{step.actionLabel} ngay</span>
                      </button>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Footer Controls */}
              <div className="mt-5 flex flex-col gap-3 border-t border-[#EFE6D7] pt-4 sm:flex-row sm:items-center sm:justify-between">
                <label className="inline-flex cursor-pointer items-center gap-2 text-[11px] font-medium text-[#6B645C] select-none">
                  <input
                    type="checkbox"
                    checked={dontShowAgain}
                    onChange={(e) => setDontShowAgain(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-[#D4C5AE] accent-[#C5A059]"
                  />
                  <span>Không tự hiện lại lần sau</span>
                </label>

                <div className="flex items-center justify-between gap-2 sm:justify-end">
                  {isFirst ? (
                    <button
                      type="button"
                      onClick={() => onClose(dontShowAgain)}
                      className="cursor-pointer rounded-full px-3.5 py-2 text-xs font-medium text-[#756A61] transition hover:bg-[#F3ECE7] hover:text-[#1F1F1F]"
                    >
                      Bỏ qua
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E6DDD3] bg-white px-3.5 py-2 text-xs font-semibold text-[#1F1F1F] transition hover:border-[#C5A059]"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      <span>Quay lại</span>
                    </button>
                  )}

                  {isLast ? (
                    <button
                      type="button"
                      onClick={() => onClose(dontShowAgain)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#C5A059] to-[#A67E34] px-5 py-2 text-xs font-bold text-white shadow-md transition hover:brightness-105"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Bắt đầu thiết kế</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setStepIndex((i) => Math.min(STUDIO_TOUR_STEPS.length - 1, i + 1))
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#1F1F1F] px-4 py-2 text-xs font-semibold text-[#F5DFA9] shadow-sm transition hover:bg-[#333333]"
                    >
                      <span>Tiếp theo</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
