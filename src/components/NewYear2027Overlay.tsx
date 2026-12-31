import React, { useEffect, useRef } from "react";
import { Pause, Sparkles } from "lucide-react";

interface ChampagneMote {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  speed: number;
  baseAlpha: number;
  hue: "gold" | "ivory" | "burgundy";
}

interface HairlineBurst {
  x: number;
  y: number;
  progress: number;
  speed: number;
  maxRadius: number;
  rays: number;
  cooldown: number;
  rotation: number;
}

interface NewYear2027OverlayProps {
  enabled: boolean;
  reducedMotion: boolean;
}

/**
 * Lớp không khí giao thừa cực nhẹ chỉ nằm trong phạm vi khối Hero:
 * - Tối đa 22 phần tử (17 hạt ánh sáng vàng champagne + 5 tia pháo hoa nét mảnh mờ)
 * - Opacity thấp (0.25–0.45), pointer-events: none, không che nội dung
 * - Tự động dừng hoàn toàn khi tab ẩn (document.hidden), cuộn qua Hero, hoặc bật prefers-reduced-motion
 */
export const NewYear2027Overlay: React.FC<NewYear2027OverlayProps> = React.memo(
  ({ enabled, reducedMotion }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
      if (!enabled || reducedMotion) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      let rafId = 0;
      let width = 0;
      let height = 0;
      let isInView = true;
      let isDocumentHidden =
        typeof document !== "undefined" ? document.hidden : false;
      let lastFrameTs = 0;

      const resize = () => {
        const rect = canvas.getBoundingClientRect();
        width = Math.max(1, Math.floor(rect.width));
        height = Math.max(1, Math.floor(rect.height));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      resize();

      // 17 champagne light motes + 5 hairline firework bursts = 22 particles total
      const motes: ChampagneMote[] = Array.from({ length: 17 }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.9 + (i % 4) * 0.42,
        vy: -(0.09 + (i % 5) * 0.035),
        vx: (i % 2 === 0 ? 1 : -1) * (0.04 + (i % 3) * 0.025),
        phase: (i * 1.17) % (Math.PI * 2),
        speed: 0.012 + (i % 4) * 0.004,
        baseAlpha: 0.25 + (i % 4) * 0.05,
        hue: i % 7 === 0 ? "burgundy" : i % 3 === 0 ? "ivory" : "gold",
      }));

      const makeBurst = (idx: number, initialDelay: number): HairlineBurst => {
        // Place delicate hairline bursts near upper edges so hero copy stays crisp
        const leftZone = idx % 2 === 0;
        const x = leftZone
          ? width * (0.08 + Math.random() * 0.22)
          : width * (0.72 + Math.random() * 0.22);
        const y = height * (0.1 + Math.random() * 0.34);
        return {
          x,
          y,
          progress: 0,
          speed: 0.0065 + Math.random() * 0.003,
          maxRadius: 22 + Math.random() * 20,
          rays: 8 + (idx % 2) * 4,
          cooldown: initialDelay,
          rotation: Math.random() * Math.PI,
        };
      };

      const bursts: HairlineBurst[] = Array.from({ length: 5 }, (_, idx) =>
        makeBurst(idx, 35 + idx * 55),
      );

      const drawFrame = (ts: number) => {
        if (isDocumentHidden || !isInView) {
          rafId = 0;
          return;
        }
        // Gentle cap at ~36fps for ultra-low mobile CPU/battery usage
        if (ts - lastFrameTs >= 26) {
          lastFrameTs = ts;
          ctx.clearRect(0, 0, width, height);

          // 1. Delicate champagne motes
          for (const m of motes) {
            m.phase += m.speed;
            m.y += m.vy;
            m.x += m.vx + Math.sin(m.phase) * 0.12;

            if (m.y < -8) {
              m.y = height + 8;
              m.x = Math.random() * width;
            }
            if (m.x < -8) m.x = width + 8;
            if (m.x > width + 8) m.x = -8;

            const twinkle = 0.6 + 0.4 * Math.sin(m.phase * 1.6);
            const alpha = Math.min(0.45, Math.max(0.18, m.baseAlpha * twinkle));

            ctx.beginPath();
            ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
            if (m.hue === "burgundy") {
              ctx.fillStyle = `rgba(122, 30, 44, ${(alpha * 0.72).toFixed(3)})`;
            } else if (m.hue === "ivory") {
              ctx.fillStyle = `rgba(250, 246, 240, ${(alpha * 0.95).toFixed(3)})`;
            } else {
              ctx.fillStyle = `rgba(200, 162, 90, ${alpha.toFixed(3)})`;
            }
            ctx.fill();
          }

          // 2. Ultra-fine champagne hairline firework filaments (flat editorial stroke, no glow)
          for (let i = 0; i < bursts.length; i += 1) {
            const b = bursts[i];
            if (b.cooldown > 0) {
              b.cooldown -= 1;
              continue;
            }
            b.progress += b.speed;
            if (b.progress >= 1) {
              bursts[i] = makeBurst(i, 70 + Math.floor(Math.random() * 90));
              continue;
            }

            const ease = 1 - Math.pow(1 - b.progress, 3);
            const fade =
              b.progress < 0.25
                ? b.progress / 0.25
                : Math.max(0, 1 - (b.progress - 0.25) / 0.75);
            const alpha = fade * 0.36;
            const innerR = b.maxRadius * ease * 0.42;
            const outerR = b.maxRadius * ease;

            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(b.rotation);
            ctx.strokeStyle = `rgba(200, 162, 90, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.lineCap = "round";

            for (let r = 0; r < b.rays; r += 1) {
              const angle = (Math.PI * 2 * r) / b.rays;
              const cos = Math.cos(angle);
              const sin = Math.sin(angle);
              ctx.beginPath();
              ctx.moveTo(cos * innerR, sin * innerR);
              ctx.lineTo(cos * outerR, sin * outerR);
              ctx.stroke();

              // Tiny tip dot
              ctx.beginPath();
              ctx.arc(cos * (outerR + 2), sin * (outerR + 2), 0.75, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(181, 142, 71, ${(alpha * 0.9).toFixed(3)})`;
              ctx.fill();
            }
            ctx.restore();
          }
        }
        rafId = window.requestAnimationFrame(drawFrame);
      };

      const startLoop = () => {
        if (!rafId && !isDocumentHidden && isInView) {
          lastFrameTs = 0;
          rafId = window.requestAnimationFrame(drawFrame);
        }
      };

      const stopLoop = () => {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      };

      const onVisibilityChange = () => {
        isDocumentHidden = document.hidden;
        if (isDocumentHidden) {
          stopLoop();
        } else {
          startLoop();
        }
      };

      const observer =
        typeof IntersectionObserver !== "undefined"
          ? new IntersectionObserver(
              (entries) => {
                isInView = Boolean(entries[0]?.isIntersecting);
                if (isInView) startLoop();
                else stopLoop();
              },
              { threshold: 0.02 },
            )
          : null;

      observer?.observe(canvas);
      document.addEventListener("visibilitychange", onVisibilityChange);
      window.addEventListener("resize", resize, { passive: true });
      startLoop();

      return () => {
        stopLoop();
        observer?.disconnect();
        document.removeEventListener("visibilitychange", onVisibilityChange);
        window.removeEventListener("resize", resize);
        ctx.clearRect(0, 0, width, height);
      };
    }, [enabled, reducedMotion]);

    if (!enabled || reducedMotion) return null;

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
      />
    );
  },
);

interface NewYear2027AtmosphereToggleProps {
  enabled: boolean;
  reducedMotion: boolean;
  onToggle: () => void;
}

export const NewYear2027AtmosphereToggle: React.FC<NewYear2027AtmosphereToggleProps> =
  React.memo(({ enabled, reducedMotion, onToggle }) => {
    if (reducedMotion) return null;

    return (
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={enabled}
        aria-label={
          enabled
            ? "Tắt hiệu ứng ánh sáng giao thừa 2027"
            : "Bật hiệu ứng ánh sáng giao thừa 2027"
        }
        title={enabled ? "Chuyển sang chế độ tĩnh" : "Bật ánh sáng giao thừa"}
        className="inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-full border border-[#C8A25A]/50 bg-[#FAF6F0]/82 px-3 py-1 text-[10.5px] font-medium text-[#5A493C] shadow-2xs backdrop-blur-md transition duration-200 hover:border-[#B58E47] hover:bg-white hover:text-[#231B16] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A25A]"
      >
        {enabled ? (
          <Sparkles className="h-3 w-3 text-[#B58E47]" aria-hidden="true" />
        ) : (
          <Pause className="h-3 w-3 text-[#8E7C6D]" aria-hidden="true" />
        )}
        <span>{enabled ? "Ánh sáng 2027: Bật" : "Ánh sáng 2027: Tĩnh"}</span>
      </button>
    );
  });
