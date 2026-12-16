import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QrCode, Sparkles } from 'lucide-react';

interface LuckyEnvelope3DCardProps {
  coupleTitle: string;
  isBirthday?: boolean;
  isMobileFrame?: boolean;
  accentColor?: string;
  onOpened: () => void;
}

type PacketPhase = 'sealed' | 'unsealing' | 'opening' | 'revealed';

const BURST_PARTICLES = [
  { id: 0, x: -92, y: -78, rotate: -48, scale: 1.05, kind: 'coin' as const, delay: 0.02 },
  { id: 1, x: 96, y: -74, rotate: 52, scale: 1.0, kind: 'coin' as const, delay: 0.05 },
  { id: 2, x: -64, y: -118, rotate: -26, scale: 0.9, kind: 'spark' as const, delay: 0.04 },
  { id: 3, x: 68, y: -116, rotate: 30, scale: 0.92, kind: 'spark' as const, delay: 0.07 },
  { id: 4, x: 0, y: -132, rotate: 0, scale: 1.1, kind: 'coin' as const, delay: 0.01 },
  { id: 5, x: -108, y: -22, rotate: -65, scale: 0.85, kind: 'petal' as const, delay: 0.06 },
  { id: 6, x: 110, y: -24, rotate: 64, scale: 0.85, kind: 'petal' as const, delay: 0.08 },
  { id: 7, x: -36, y: -96, rotate: -18, scale: 0.82, kind: 'petal' as const, delay: 0.03 },
  { id: 8, x: 38, y: -94, rotate: 22, scale: 0.82, kind: 'petal' as const, delay: 0.05 },
  { id: 9, x: -84, y: 24, rotate: -40, scale: 0.78, kind: 'spark' as const, delay: 0.09 },
  { id: 10, x: 86, y: 20, rotate: 44, scale: 0.78, kind: 'spark' as const, delay: 0.1 },
  { id: 11, x: -16, y: -124, rotate: -12, scale: 0.76, kind: 'spark' as const, delay: 0.06 },
];

export const LuckyEnvelope3DCard: React.FC<LuckyEnvelope3DCardProps> = ({
  coupleTitle,
  isBirthday = false,
  isMobileFrame = false,
  accentColor,
  onOpened,
}) => {
  const [phase, setPhase] = useState<PacketPhase>('sealed');
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const timersRef = useRef<number[]>([]);

  const clearAllTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearAllTimers();
  }, []);

  const triggerOpen = () => {
    if (phase !== 'sealed') return;
    clearAllTimers();
    setTilt({ rx: 0, ry: 0 });
    setPhase('unsealing');

    const t1 = window.setTimeout(() => {
      setPhase('opening');
    }, 180);

    const t2 = window.setTimeout(() => {
      setPhase('revealed');
    }, 520);

    const t3 = window.setTimeout(() => {
      onOpened();
    }, 980);

    // Smoothly reset back to sealed once the modal is already open on top
    const t4 = window.setTimeout(() => {
      setPhase('sealed');
    }, 1550);

    timersRef.current = [t1, t2, t3, t4];
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'sealed' || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Math.max(-12, Math.min(12, -ny * 20)),
      ry: Math.max(-14, Math.min(14, nx * 24)),
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const isStarted = phase !== 'sealed';
  const isFlapOpen = phase === 'opening' || phase === 'revealed';
  const isCardRising = phase === 'revealed';

  const packetWidthClass = isMobileFrame
    ? 'w-[202px] h-[272px]'
    : 'w-[206px] h-[278px] sm:w-[232px] sm:h-[312px]';

  return (
    <div className="flex flex-col items-center">
      {/* 3D Interactive Stage */}
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ perspective: '1150px' }}
        className="relative mx-auto flex items-center justify-center pb-5 pt-10"
      >
        {/* Warm Radiant Golden Halo Behind Packet */}
        <motion.div
          aria-hidden="true"
          animate={
            isCardRising
              ? { scale: 1.32, opacity: 0.92 }
              : isStarted
                ? { scale: 1.18, opacity: 0.75 }
                : { scale: [0.96, 1.06, 0.96], opacity: [0.45, 0.7, 0.45] }
          }
          transition={
            isStarted
              ? { duration: 0.55, ease: 'easeOut' }
              : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
          }
          style={{
            background:
              'radial-gradient(circle, rgba(245,196,81,0.42) 0%, rgba(217,30,42,0.18) 46%, transparent 72%)',
          }}
          className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto h-64 w-64 -translate-y-1/2 rounded-full blur-2xl"
        />

        {/* Golden Coins, Sparkles & Petals Burst on Unseal */}
        <AnimatePresence>
          {isStarted && (
            <div className="pointer-events-none absolute left-1/2 top-[38%] z-50 -translate-x-1/2 -translate-y-1/2">
              {BURST_PARTICLES.map((p) => (
                <motion.span
                  key={p.id}
                  initial={{ x: 0, y: 0, scale: 0.2, opacity: 0, rotate: 0 }}
                  animate={{
                    x: p.x,
                    y: p.y,
                    scale: [0.2, p.scale, p.scale * 0.75],
                    opacity: [0, 1, 1, 0],
                    rotate: p.rotate,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: 0.92,
                    delay: p.delay,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2"
                >
                  {p.kind === 'coin' ? (
                    <span
                      style={{
                        background:
                          'radial-gradient(circle at 32% 30%, #FFF7D1 0%, #F3C969 48%, #B47B1B 100%)',
                        boxShadow: '0 4px 12px rgba(180,123,27,0.55)',
                      }}
                      className="flex h-6 w-6 items-center justify-center rounded-full border border-[#FFF3BF] text-[9px] font-black text-[#7C141B]"
                    >
                      {isBirthday ? '★' : '囍'}
                    </span>
                  ) : p.kind === 'petal' ? (
                    <span
                      style={{
                        background: 'linear-gradient(135deg, #FF6B81 0%, #D91E2A 100%)',
                      }}
                      className="block h-3.5 w-2.5 rounded-full opacity-90 shadow-sm"
                    />
                  ) : (
                    <span className="block text-sm font-bold text-[#F5C451] drop-shadow-[0_0_8px_rgba(245,196,81,0.9)]">
                      ✦
                    </span>
                  )}
                </motion.span>
              ))}
            </div>
          )}
        </AnimatePresence>

        {/* 3D Lì Xì Assembly */}
        <motion.div
          role="button"
          tabIndex={0}
          aria-label={isBirthday ? 'Chạm mở bao lì xì sinh nhật 3D' : 'Chạm mở bao lì xì mừng cưới 3D'}
          onClick={triggerOpen}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              triggerOpen();
            }
          }}
          animate={
            isCardRising
              ? { rotateX: 8, rotateY: 0, y: 12, scale: 1.02 }
              : isFlapOpen
                ? { rotateX: 11, rotateY: 0, y: 4, scale: 1.03 }
                : isStarted
                  ? { rotateX: 5, rotateY: 0, y: -4, scale: 1.04 }
                  : {
                      rotateX: tilt.rx,
                      rotateY: tilt.ry,
                      y: [0, -6, 0],
                      scale: 1,
                    }
          }
          whileTap={phase === 'sealed' ? { scale: 0.97 } : undefined}
          transition={
            isStarted
              ? { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
              : {
                  y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' },
                  rotateX: { type: 'spring', stiffness: 210, damping: 18 },
                  rotateY: { type: 'spring', stiffness: 210, damping: 18 },
                }
          }
          style={{ transformStyle: 'preserve-3d' }}
          className={`relative select-none ${packetWidthClass} ${
            phase === 'sealed' ? 'cursor-pointer' : 'pointer-events-none'
          }`}
        >
          {/* Soft Ground Contact Shadow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-4 left-1/2 h-5 w-[78%] -translate-x-1/2 rounded-full bg-[#4A070D]/30 blur-md"
          />

          {/* LAYER 1 (Back Interior Crimson Wall) */}
          <div
            style={{
              background: 'linear-gradient(180deg, #6B0811 0%, #8E0F1B 45%, #5C060D 100%)',
              boxShadow:
                '0 22px 46px -10px rgba(107, 8, 17, 0.52), 0 8px 18px rgba(0, 0, 0, 0.2)',
            }}
            className="absolute inset-0 z-10 rounded-[22px] border border-[#F5D688]/65"
          >
            {/* Subtle Gold Silk Inner Pattern */}
            <div
              className="pointer-events-none absolute inset-2 rounded-[16px] border border-[#F5D688]/25"
              style={{
                background:
                  'radial-gradient(circle at 50% 18%, rgba(251,226,154,0.22) 0%, transparent 62%)',
              }}
            />
          </div>

          {/* LAYER 2 (Emerging Golden VietQR Blessing Card inside the pocket!) */}
          <motion.div
            initial={false}
            animate={
              isCardRising
                ? { y: -86, scale: 1.04, opacity: 1 }
                : isFlapOpen
                  ? { y: -26, scale: 0.98, opacity: 1 }
                  : { y: 14, scale: 0.92, opacity: 0.95 }
            }
            transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
            style={{
              background:
                'linear-gradient(160deg, #FFFDF7 0%, #FAF0D7 55%, #F2D897 100%)',
              boxShadow: isCardRising
                ? '0 20px 42px rgba(139, 17, 28, 0.38), 0 0 28px rgba(245, 196, 81, 0.65)'
                : '0 6px 16px rgba(0, 0, 0, 0.2)',
            }}
            className="pointer-events-none absolute inset-x-3.5 bottom-6 top-6 z-20 flex flex-col items-center justify-start overflow-hidden rounded-2xl border-2 border-[#D4A446] px-3 pt-3.5 text-center text-[#7A121B]"
          >
            <div className="pointer-events-none absolute inset-1.5 rounded-xl border border-[#C59338]/40" />
            <span className="relative z-10 inline-flex items-center gap-1 rounded-full bg-[#9E141E]/10 px-2.5 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.2em] text-[#9E141E]">
              <Sparkles className="h-2.5 w-2.5 text-[#C58E2A]" />
              {isBirthday ? 'LÌ XÌ SINH NHẬT' : 'LÌ XÌ HỶ SỰ'}
            </span>
            <p className="relative z-10 mt-1.5 max-w-full truncate font-serif text-sm font-bold text-[#6E0D15]">
              {coupleTitle}
            </p>
            <div className="relative z-10 mt-2.5 flex h-14 w-14 items-center justify-center rounded-xl border border-[#C59338]/55 bg-white/90 shadow-inner">
              <QrCode className="h-9 w-9 text-[#8E111B]" />
            </div>
            <p className="relative z-10 mt-1.5 text-[9px] font-semibold tracking-wider text-[#9A6E24]">
              QUÉT MÃ VIETQR 24/7
            </p>
          </motion.div>

          {/* LAYER 3 (Front Lower Crimson Silk Pocket — masks the lower half of the rising gold card) */}
          <div
            style={{
              background:
                'linear-gradient(162deg, #D81F2B 0%, #B4121E 48%, #820B15 100%)',
              clipPath: 'polygon(0 28%, 50% 42%, 100% 28%, 100% 100%, 0 100%)',
            }}
            className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[22px] border border-[#F5D688]/65"
          >
            {/* Animated Silk Metallic Shimmer */}
            <motion.div
              aria-hidden="true"
              animate={{ x: ['-140%', '220%'] }}
              transition={{ duration: 3.6, repeat: Infinity, repeatDelay: 1.6, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#FFE8A3]/20 to-transparent"
            />

            {/* Traditional Vietnamese Gold-Foil Decorative Frame & Cloud Motifs */}
            <svg
              viewBox="0 0 220 300"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
            >
              {/* Inner gold hairline border */}
              <rect
                x="11"
                y="11"
                width="198"
                height="278"
                rx="14"
                stroke="#F5D688"
                strokeWidth="1.15"
                strokeOpacity="0.65"
              />
              {/* Bottom-left ornamental corner */}
              <path
                d="M18 258 L18 280 L40 280 M24 265 L24 274 L33 274"
                stroke="#F5D688"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              {/* Bottom-right ornamental corner */}
              <path
                d="M202 258 L202 280 L180 280 M196 265 L196 274 L187 274"
                stroke="#F5D688"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              {/* Stylized Lucky Clouds at Bottom */}
              <path
                d="M66 268 C72 258, 86 258, 92 266 C98 256, 122 256, 128 266 C134 258, 148 258, 154 268"
                stroke="#F5D688"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeOpacity="0.7"
              />
            </svg>

            {/* Front Gold-Foil Typography on Lower Crimson Body */}
            <div className="absolute inset-x-4 bottom-7 z-10 text-center">
              <p className="text-[9px] font-bold uppercase tracking-[0.26em] text-[#F9DF9B]/90">
                {isBirthday ? 'CHÚC MỪNG TUỔI MỚI' : 'TRĂM NĂM HẠNH PHÚC'}
              </p>
              <p className="mt-1 font-serif text-base font-bold tracking-wide text-[#FFF4D1] drop-shadow-xs sm:text-lg">
                {isBirthday ? 'Lì Xì Sinh Nhật' : 'Lì Xì Mừng Cưới'}
              </p>
              <div className="mx-auto mt-1.5 flex items-center justify-center gap-1.5 text-[9.5px] font-medium text-[#F5D688]/85">
                <span className="h-px w-4 bg-[#F5D688]/60" />
                <span className="max-w-[140px] truncate">{coupleTitle}</span>
                <span className="h-px w-4 bg-[#F5D688]/60" />
              </div>
            </div>
          </div>

          {/* Gold Scalloped V-Seam Accent */}
          <svg
            viewBox="0 0 220 140"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-[32] h-[48%] w-full"
          >
            <path
              d="M2 82 Q110 134 218 82"
              fill="none"
              stroke="#F5D688"
              strokeWidth="2"
              strokeOpacity="0.85"
            />
          </svg>

          {/* LAYER 4 (Hinged 3D Curved Top Flap — folds smoothly backward 175deg on open!) */}
          <motion.div
            initial={false}
            animate={{
              rotateX: isFlapOpen ? 175 : 0,
            }}
            transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
            style={{
              transformOrigin: 'top center',
              transformStyle: 'preserve-3d',
              zIndex: isCardRising ? 15 : 40,
            }}
            className="pointer-events-none absolute inset-x-0 top-0 h-[44%]"
          >
            {/* Outer Crimson Curved Flap Face */}
            <div
              style={{
                background:
                  'linear-gradient(180deg, #E52532 0%, #B8121E 68%, #930C16 100%)',
                borderBottomLeftRadius: '52% 48%',
                borderBottomRightRadius: '52% 48%',
                borderTopLeftRadius: '22px',
                borderTopRightRadius: '22px',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                boxShadow: '0 8px 18px rgba(74, 7, 13, 0.38)',
              }}
              className="absolute inset-0 border border-[#F5D688]/75 border-b-[2.5px] border-b-[#F7DB91]"
            >
              {/* Inner Gold Arc on Flap */}
              <div
                style={{
                  borderBottomLeftRadius: '50% 46%',
                  borderBottomRightRadius: '50% 46%',
                  borderTopLeftRadius: '18px',
                  borderTopRightRadius: '18px',
                }}
                className="pointer-events-none absolute inset-1.5 border border-[#F5D688]/40"
              />
            </div>

            {/* Inner Satin Champagne-Gold Flap Lining (visible when opened backward!) */}
            <div
              style={{
                background:
                  'linear-gradient(180deg, #F7E1A4 0%, #DFB55B 55%, #B88428 100%)',
                borderBottomLeftRadius: '52% 48%',
                borderBottomRightRadius: '52% 48%',
                borderTopLeftRadius: '22px',
                borderTopRightRadius: '22px',
                transform: 'rotateX(180deg)',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
              className="absolute inset-0 border border-[#FFF2C6]/80"
            />
          </motion.div>

          {/* LAYER 5 (3D Embossed Gold Medallion Seal at Flap Tip) */}
          <motion.div
            initial={false}
            animate={
              isStarted
                ? { scale: [1, 1.24, 0], rotate: [0, 20, 65], opacity: [1, 1, 0] }
                : { scale: [1, 1.06, 1], rotate: 0, opacity: 1 }
            }
            transition={
              isStarted
                ? { duration: 0.34, ease: 'easeInOut' }
                : { duration: 2.3, repeat: Infinity, ease: 'easeInOut' }
            }
            style={{
              background:
                'radial-gradient(circle at 30% 28%, #FFF7D6 0%, #F2C96B 46%, #B47B1B 100%)',
              boxShadow:
                '0 10px 24px rgba(74, 7, 13, 0.48), 0 0 20px rgba(245, 196, 81, 0.62)',
            }}
            className="pointer-events-none absolute left-1/2 top-[40%] z-50 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#FFF6D6] sm:h-16 sm:w-16"
          >
            {/* Inner Ring */}
            <span className="flex h-11 w-11 flex-col items-center justify-center rounded-full border border-[#8E111B]/35 bg-gradient-to-b from-[#FFEAA7]/50 to-transparent sm:h-12 sm:w-12">
              <span className="font-serif text-lg font-black leading-none text-[#8B0E18] sm:text-xl">
                {isBirthday ? '福' : '囍'}
              </span>
              <span className="mt-0.5 text-[7px] font-black uppercase tracking-[0.14em] text-[#7A1018]">
                MỞ
              </span>
            </span>
          </motion.div>

          {/* Hanging Crimson & Gold Silk Tassel at Bottom */}
          <motion.div
            aria-hidden="true"
            animate={{ rotate: [-3, 3, -3] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: 'top center' }}
            className="pointer-events-none absolute -bottom-7 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center"
          >
            <span className="h-2.5 w-2.5 rounded-full border border-[#FFF2C6] bg-gradient-to-b from-[#F5D688] to-[#B07A1C] shadow" />
            <span className="h-5 w-2 rounded-b-full bg-gradient-to-b from-[#DC2626] via-[#B91C1C] to-[#7F1D1D] shadow-sm" />
          </motion.div>
        </motion.div>
      </div>

      {/* Interactive CTA Button matching the Lì Xì experience */}
      <motion.button
        type="button"
        disabled={phase !== 'sealed'}
        onClick={triggerOpen}
        whileHover={phase === 'sealed' ? { scale: 1.03 } : undefined}
        whileTap={phase === 'sealed' ? { scale: 0.97 } : undefined}
        style={
          accentColor
            ? {
                background: `linear-gradient(135deg, #C81E2B 0%, ${accentColor} 100%)`,
                color: '#FFFFFF',
              }
            : {
                background: 'linear-gradient(135deg, #D41C28 0%, #9E0E1A 100%)',
                color: '#FFF8E6',
              }
        }
        className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#F5D688]/75 px-6 py-3 text-xs font-bold tracking-wide shadow-[0_12px_28px_rgba(158,14,26,0.34)] transition hover:brightness-110 disabled:cursor-wait disabled:opacity-85 sm:px-7 sm:text-sm"
      >
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#F5D688]/25 font-serif text-xs font-bold text-[#FCE29F]">
          {isBirthday ? '福' : '囍'}
        </span>
        <span>
          {phase !== 'sealed'
            ? 'Đang mở bao lì xì...'
            : isBirthday
              ? 'Mở Bao Lì Xì Sinh Nhật (VietQR)'
              : 'Mở Bao Lì Xì Mừng Cưới (VietQR)'}
        </span>
      </motion.button>
      <p className="mt-2 text-[11px] font-medium opacity-70">
        Chạm vào bao lì xì hoặc nút bên trên để mở mã VietQR
      </p>
    </div>
  );
};
