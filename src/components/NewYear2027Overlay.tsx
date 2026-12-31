import React, { useEffect, useRef, useState } from "react";
import { Music2, Pause, Sparkles, VolumeX } from "lucide-react";
import { musicPlayer } from "../utils/musicPlayer";

const FIREWORK_EVENT_NAME = "thiep2t:ny2027-fireworks";

export function triggerNewYear2027Fireworks(count = 4): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<{ count: number }>(FIREWORK_EVENT_NAME, {
      detail: { count },
    }),
  );
}

interface PeachPetal {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  tumblePhase: number;
  tumbleSpeed: number;
  swayPhase: number;
  swayAmp: number;
  alpha: number;
  fill: string;
  tipFill: string;
}

interface GoldSparkle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  speed: number;
  baseAlpha: number;
  color: string;
}

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  trailX: number;
  trailY: number;
}

interface RisingRocket {
  x: number;
  y: number;
  targetY: number;
  vy: number;
  vx: number;
  palette: readonly string[];
}

const PETAL_PALETTES: readonly { fill: string; tip: string }[] = [
  { fill: "#F7B5C8", tip: "#E46E93" },
  { fill: "#FBCAD8", tip: "#EC86A7" },
  { fill: "#F29CB7", tip: "#D4537B" },
  { fill: "#FDE0E9", tip: "#F19BB6" },
  { fill: "#EE8AA9", tip: "#C94772" },
];

const FIREWORK_PALETTES: readonly (readonly string[])[] = [
  ["#D89A32", "#F1C96B", "#FFF1C1", "#C67D24"],
  ["#C73A53", "#EB7A96", "#F7C5D3", "#E2B157"],
  ["#E0A842", "#F7D98C", "#F6A8BE", "#B92B45"],
  ["#D48836", "#F4C578", "#FFE6B3", "#E46B8E"],
];

function createPeachPetal(
  width: number,
  height: number,
  spawnFromTop: boolean,
): PeachPetal {
  const palette =
    PETAL_PALETTES[Math.floor(Math.random() * PETAL_PALETTES.length)];
  return {
    x: Math.random() * (width + 80) - 40,
    y: spawnFromTop ? -14 - Math.random() * 60 : Math.random() * height,
    size: 5.5 + Math.random() * 6.5,
    vx: 0.18 + Math.random() * 0.45,
    vy: 0.48 + Math.random() * 0.72,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.032,
    tumblePhase: Math.random() * Math.PI * 2,
    tumbleSpeed: 0.025 + Math.random() * 0.032,
    swayPhase: Math.random() * Math.PI * 2,
    swayAmp: 0.35 + Math.random() * 0.55,
    alpha: 0.55 + Math.random() * 0.34,
    fill: palette.fill,
    tipFill: palette.tip,
  };
}

function drawOrganicPeachPetal(
  ctx: CanvasRenderingContext2D,
  p: PeachPetal,
): void {
  const squash = 0.38 + 0.62 * Math.abs(Math.cos(p.tumblePhase));
  const s = p.size;

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  ctx.scale(1, squash);
  ctx.globalAlpha = p.alpha;

  // Authentic notched Vietnamese peach blossom petal shape (notched tip + slender base)
  const grad = ctx.createLinearGradient(0, -s, 0, s);
  grad.addColorStop(0, p.tipFill);
  grad.addColorStop(0.55, p.fill);
  grad.addColorStop(1, "#FFF5F8");

  ctx.beginPath();
  ctx.moveTo(0, s * 0.92);
  ctx.bezierCurveTo(-s * 0.85, s * 0.42, -s * 0.92, -s * 0.52, -s * 0.24, -s * 0.95);
  ctx.quadraticCurveTo(0, -s * 0.74, s * 0.24, -s * 0.95);
  ctx.bezierCurveTo(s * 0.92, -s * 0.52, s * 0.85, s * 0.42, 0, s * 0.92);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Delicate blush petal vein
  ctx.strokeStyle = "rgba(198, 72, 112, 0.24)";
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.75);
  ctx.lineTo(0, -s * 0.42);
  ctx.stroke();

  ctx.restore();
}

interface NewYear2027OverlayProps {
  enabled: boolean;
  reducedMotion: boolean;
}

/**
 * Hiệu ứng không khí Xuân 2027 chân thật & rực rỡ nhưng tinh tế trên vùng Hero:
 * - Cánh hoa đào phai & đào bích rơi lượn tự nhiên (Bezier petal + tumble)
 * - Pháo hoa giao thừa 2027 (vệt pháo bay lên -> nở chùm ánh kim, hồng đào & đỏ son rủ mềm)
 * - Hạt bụi vàng champagne lung linh
 * - Lắng nghe sự kiện `thiep2t:ny2027-fireworks` để bắn loạt pháo hoa chúc mừng khi bấm nút
 * - Tự động tạm dừng khi ẩn tab, cuộn khỏi vùng hiển thị, hoặc bật prefers-reduced-motion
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
      let autoFireworkCooldown = 48;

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

      const isCompact = width < 640;
      const petalCount = isCompact ? 18 : 28;
      const sparkleCount = isCompact ? 14 : 22;

      const petals: PeachPetal[] = Array.from({ length: petalCount }, () =>
        createPeachPetal(width, height, false),
      );

      const sparkles: GoldSparkle[] = Array.from(
        { length: sparkleCount },
        (_, i) => ({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.1 + (i % 4) * 0.55,
          vy: -(0.12 + (i % 4) * 0.045),
          vx: (i % 2 === 0 ? 1 : -1) * (0.05 + (i % 3) * 0.025),
          phase: (i * 1.13) % (Math.PI * 2),
          speed: 0.02 + (i % 4) * 0.006,
          baseAlpha: 0.34 + (i % 4) * 0.1,
          color:
            i % 5 === 0
              ? "rgba(218, 74, 108,"
              : i % 3 === 0
                ? "rgba(244, 214, 146,"
                : "rgba(206, 154, 58,",
        }),
      );

      const rockets: RisingRocket[] = [];
      const sparks: FireworkSpark[] = [];

      const detonateBurst = (
        cx: number,
        cy: number,
        palette: readonly string[],
        intensity: "normal" | "grand" = "normal",
      ) => {
        const ringCount = intensity === "grand" ? 34 : 22;
        const speedBase = intensity === "grand" ? 3.2 : 2.25;
        for (let i = 0; i < ringCount; i += 1) {
          const angle =
            (Math.PI * 2 * i) / ringCount + (Math.random() - 0.5) * 0.14;
          const speed = speedBase * (0.55 + Math.random() * 0.65);
          const color = palette[i % palette.length];
          sparks.push({
            x: cx,
            y: cy,
            trailX: cx,
            trailY: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 0,
            maxLife: 44 + Math.floor(Math.random() * 24),
            color,
            size: intensity === "grand" ? 1.85 : 1.45,
          });
        }
        // Inner golden core ring
        const coreCount = intensity === "grand" ? 14 : 10;
        for (let i = 0; i < coreCount; i += 1) {
          const angle = (Math.PI * 2 * i) / coreCount;
          const speed = speedBase * 0.38;
          sparks.push({
            x: cx,
            y: cy,
            trailX: cx,
            trailY: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 0,
            maxLife: 30 + Math.floor(Math.random() * 14),
            color: "#FFF4CC",
            size: 1.25,
          });
        }
        // Keep spark buffer bounded
        if (sparks.length > 260) {
          sparks.splice(0, sparks.length - 260);
        }
      };

      const launchRocket = (zone?: "left" | "right" | "center") => {
        const pick =
          zone ??
          (Math.random() < 0.44
            ? "left"
            : Math.random() < 0.88
              ? "right"
              : "center");
        const x =
          pick === "left"
            ? width * (0.09 + Math.random() * 0.24)
            : pick === "right"
              ? width * (0.67 + Math.random() * 0.24)
              : width * (0.36 + Math.random() * 0.28);
        const targetY = height * (0.12 + Math.random() * 0.24);
        const palette =
          FIREWORK_PALETTES[
            Math.floor(Math.random() * FIREWORK_PALETTES.length)
          ];
        rockets.push({
          x,
          y: height * (0.46 + Math.random() * 0.14),
          targetY,
          vy: -(4.2 + Math.random() * 1.4),
          vx: (Math.random() - 0.5) * 0.45,
          palette,
        });
      };

      const onCelebrateFireworks = (ev: Event) => {
        const detail = (ev as CustomEvent<{ count?: number }>).detail;
        const volleyCount = Math.min(6, Math.max(2, detail?.count ?? 4));
        const zones: ("left" | "right" | "center")[] = [
          "left",
          "right",
          "center",
        ];
        for (let i = 0; i < volleyCount; i += 1) {
          const z = zones[i % zones.length];
          const cx =
            z === "left"
              ? width * (0.14 + Math.random() * 0.18)
              : z === "right"
                ? width * (0.68 + Math.random() * 0.18)
                : width * (0.38 + Math.random() * 0.24);
          const cy = height * (0.14 + Math.random() * 0.26);
          const pal = FIREWORK_PALETTES[i % FIREWORK_PALETTES.length];
          window.setTimeout(() => {
            if (!isDocumentHidden) {
              detonateBurst(cx, cy, pal, "grand");
            }
          }, i * 190);
        }
        // Release 6 extra celebratory peach petals from top
        for (let k = 0; k < 6; k += 1) {
          if (petals.length < petalCount + 12) {
            petals.push(createPeachPetal(width, height, true));
          }
        }
      };

      // Gentle welcome firework pair shortly after mount so festive mood is immediately noticeable
      const welcomeTimer1 = window.setTimeout(() => {
        if (!isDocumentHidden && isInView) {
          detonateBurst(
            width * 0.16,
            height * 0.2,
            FIREWORK_PALETTES[0],
            "normal",
          );
        }
      }, 450);
      const welcomeTimer2 = window.setTimeout(() => {
        if (!isDocumentHidden && isInView) {
          detonateBurst(
            width * 0.84,
            height * 0.18,
            FIREWORK_PALETTES[1],
            "normal",
          );
        }
      }, 1150);

      const drawFrame = (ts: number) => {
        if (isDocumentHidden || !isInView) {
          rafId = 0;
          return;
        }
        if (ts - lastFrameTs >= 24) {
          lastFrameTs = ts;
          ctx.clearRect(0, 0, width, height);

          // 1. Ambient festive golden stardust motes
          for (const s of sparkles) {
            s.phase += s.speed;
            s.y += s.vy;
            s.x += s.vx + Math.sin(s.phase) * 0.14;
            if (s.y < -10) {
              s.y = height + 10;
              s.x = Math.random() * width;
            }
            if (s.x < -10) s.x = width + 10;
            if (s.x > width + 10) s.x = -10;

            const twinkle = 0.45 + 0.55 * Math.sin(s.phase * 1.8);
            const alpha = Math.min(0.7, s.baseAlpha * twinkle);

            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fillStyle = `${s.color}${alpha.toFixed(3)})`;
            ctx.fill();
          }

          // 2. Periodic festive fireworks rockets & willow sparks
          autoFireworkCooldown -= 1;
          if (autoFireworkCooldown <= 0 && rockets.length < 2) {
            launchRocket();
            autoFireworkCooldown = 88 + Math.floor(Math.random() * 68);
          }

          for (let i = rockets.length - 1; i >= 0; i -= 1) {
            const rk = rockets[i];
            const prevX = rk.x;
            const prevY = rk.y;
            rk.x += rk.vx;
            rk.y += rk.vy;
            rk.vy *= 0.985;

            ctx.save();
            ctx.strokeStyle = "rgba(214, 158, 56, 0.55)";
            ctx.lineWidth = 1.4;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(prevX, prevY);
            ctx.lineTo(rk.x, rk.y);
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(rk.x, rk.y, 1.8, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(255, 240, 186, 0.85)";
            ctx.fill();
            ctx.restore();

            if (rk.y <= rk.targetY || rk.vy > -1.1) {
              detonateBurst(rk.x, rk.y, rk.palette, "normal");
              rockets.splice(i, 1);
            }
          }

          for (let i = sparks.length - 1; i >= 0; i -= 1) {
            const sp = sparks[i];
            sp.trailX = sp.x;
            sp.trailY = sp.y;
            sp.x += sp.vx;
            sp.y += sp.vy;
            sp.vx *= 0.965;
            sp.vy = sp.vy * 0.965 + 0.042; // Gentle golden willow droop
            sp.life += 1;

            if (sp.life >= sp.maxLife) {
              sparks.splice(i, 1);
              continue;
            }

            const progress = sp.life / sp.maxLife;
            const alpha = Math.max(0, (1 - progress * progress) * 0.82);

            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = sp.color;
            ctx.lineWidth = sp.size * (1 - progress * 0.4);
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(sp.trailX, sp.trailY);
            ctx.lineTo(sp.x, sp.y);
            ctx.stroke();

            // Crisp pinpoint star head
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, sp.size * 0.72, 0, Math.PI * 2);
            ctx.fillStyle = sp.color;
            ctx.fill();
            ctx.restore();
          }

          // 3. Falling Vietnamese peach blossom petals
          for (let i = 0; i < petals.length; i += 1) {
            const p = petals[i];
            p.swayPhase += 0.022;
            p.tumblePhase += p.tumbleSpeed;
            p.angle += p.spin;
            p.x += p.vx + Math.sin(p.swayPhase) * p.swayAmp;
            p.y += p.vy;

            if (p.y > height + 22 || p.x > width + 45) {
              if (petals.length > petalCount) {
                petals.splice(i, 1);
                i -= 1;
                continue;
              }
              petals[i] = createPeachPetal(width, height, true);
              continue;
            }

            drawOrganicPeachPetal(ctx, p);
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
        if (isDocumentHidden) stopLoop();
        else startLoop();
      };

      const observer =
        typeof IntersectionObserver !== "undefined"
          ? new IntersectionObserver(
              (entries) => {
                isInView = Boolean(entries[0]?.isIntersecting);
                if (isInView) startLoop();
                else stopLoop();
              },
              { threshold: 0.01 },
            )
          : null;

      observer?.observe(canvas);
      document.addEventListener("visibilitychange", onVisibilityChange);
      window.addEventListener("resize", resize, { passive: true });
      window.addEventListener(FIREWORK_EVENT_NAME, onCelebrateFireworks);
      startLoop();

      return () => {
        window.clearTimeout(welcomeTimer1);
        window.clearTimeout(welcomeTimer2);
        stopLoop();
        observer?.disconnect();
        document.removeEventListener("visibilitychange", onVisibilityChange);
        window.removeEventListener("resize", resize);
        window.removeEventListener(FIREWORK_EVENT_NAME, onCelebrateFireworks);
        ctx.clearRect(0, 0, width, height);
      };
    }, [enabled, reducedMotion]);

    if (!enabled || reducedMotion) return null;

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[12] h-full w-full"
      />
    );
  },
);

/**
 * Lớp cánh hoa đào nhẹ toàn màn hình (chỉ 12 cánh hoa ở mép, pointer-events: none)
 * giúp người dùng khi cuộn xuống kho mẫu vẫn cảm nhận trọn vẹn không khí Xuân 2027.
 */
export const NewYear2027AmbientPetals: React.FC<NewYear2027OverlayProps> =
  React.memo(({ enabled, reducedMotion }) => {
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
      let lastFrameTs = 0;
      let isDocumentHidden =
        typeof document !== "undefined" ? document.hidden : false;

      const resize = () => {
        width = Math.max(1, window.innerWidth);
        height = Math.max(1, window.innerHeight);
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      resize();

      const count = width < 640 ? 7 : 12;
      const petals: PeachPetal[] = Array.from({ length: count }, (_, idx) => {
        const p = createPeachPetal(width, height, false);
        // Bias toward left & right margins so central text & cards remain unobstructed
        p.x =
          idx % 2 === 0
            ? Math.random() * width * 0.28
            : width * 0.72 + Math.random() * width * 0.28;
        p.alpha = 0.42 + Math.random() * 0.24;
        p.vy = 0.36 + Math.random() * 0.42;
        return p;
      });

      const draw = (ts: number) => {
        if (isDocumentHidden) {
          rafId = 0;
          return;
        }
        if (ts - lastFrameTs >= 32) {
          lastFrameTs = ts;
          ctx.clearRect(0, 0, width, height);
          for (let i = 0; i < petals.length; i += 1) {
            const p = petals[i];
            p.swayPhase += 0.018;
            p.tumblePhase += p.tumbleSpeed;
            p.angle += p.spin;
            p.x += p.vx * 0.7 + Math.sin(p.swayPhase) * p.swayAmp;
            p.y += p.vy;

            if (p.y > height + 20 || p.x > width + 36) {
              const next = createPeachPetal(width, height, true);
              next.x =
                i % 2 === 0
                  ? Math.random() * width * 0.3
                  : width * 0.7 + Math.random() * width * 0.3;
              next.alpha = 0.42 + Math.random() * 0.24;
              next.vy = 0.36 + Math.random() * 0.42;
              petals[i] = next;
              continue;
            }
            drawOrganicPeachPetal(ctx, p);
          }
        }
        rafId = window.requestAnimationFrame(draw);
      };

      const start = () => {
        if (!rafId && !isDocumentHidden) {
          lastFrameTs = 0;
          rafId = window.requestAnimationFrame(draw);
        }
      };

      const stop = () => {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      };

      const onVisibilityChange = () => {
        isDocumentHidden = document.hidden;
        if (isDocumentHidden) stop();
        else start();
      };

      document.addEventListener("visibilitychange", onVisibilityChange);
      window.addEventListener("resize", resize, { passive: true });
      start();

      return () => {
        stop();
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
        className="pointer-events-none fixed inset-0 z-[15] h-full w-full"
      />
    );
  });

interface NewYear2027AtmosphereToggleProps {
  enabled: boolean;
  reducedMotion: boolean;
  onToggle: () => void;
  onTriggerFireworks: () => void;
}

export const NewYear2027AtmosphereToggle: React.FC<NewYear2027AtmosphereToggleProps> =
  React.memo(({ enabled, reducedMotion, onToggle, onTriggerFireworks }) => {
    if (reducedMotion) return null;

    return (
      <div className="inline-flex flex-wrap items-center justify-center gap-2">
        {enabled && (
          <button
            type="button"
            onClick={onTriggerFireworks}
            className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-full border border-[#C8A25A]/70 bg-[#7A1E2C]/92 px-3.5 py-1 text-[11px] font-semibold text-[#FAF6F0] shadow-[0_8px_20px_-10px_rgba(122,30,44,0.55)] backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:bg-[#641622] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A25A]"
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
            <span>Bắn pháo hoa 2027</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggle}
          aria-pressed={enabled}
          aria-label={
            enabled
              ? "Tắt hiệu ứng hoa đào rơi và pháo hoa 2027"
              : "Bật hiệu ứng hoa đào rơi và pháo hoa 2027"
          }
          title={enabled ? "Chuyển sang chế độ tĩnh" : "Bật hiệu ứng Xuân 2027"}
          className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-full border border-[#C8A25A]/55 bg-[#FAF6F0]/88 px-3 py-1 text-[11px] font-medium text-[#5A493C] shadow-2xs backdrop-blur-md transition duration-200 hover:border-[#B58E47] hover:bg-white hover:text-[#231B16] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A25A]"
        >
          {enabled ? (
            <Sparkles className="h-3 w-3 text-[#B58E47]" aria-hidden="true" />
          ) : (
            <Pause className="h-3 w-3 text-[#8E7C6D]" aria-hidden="true" />
          )}
          <span>{enabled ? "Hiệu ứng Xuân: Bật" : "Hiệu ứng Xuân: Tĩnh"}</span>
        </button>
      </div>
    );
  });

const NY2027_MUSIC_TRACK_ID = "ny-happy-new-year";
const NY2027_MUSIC_PRIMARY_YT_ID = "3Uo0JAUWijM"; // ABBA - Happy New Year (Official Video)
const NY2027_MUSIC_MUTED_KEY = "thiep2t_ny2027_music_muted";

/**
 * Nút bật/tắt nhạc nền "Happy New Year" nhỏ gọn ở góc trái dưới trang chủ:
 * - Tự động pre-warm YouTube Player để chạm phát mượt trên iOS Safari & Zalo Webview
 * - Bắt đầu phát nhẹ ở thao tác chạm/click đầu tiên (trừ khi khách đã chủ động tắt)
 * - Dừng sạch khi rời khỏi trang chủ để không xung đột với nhạc trong thiệp cưới
 */
export const NewYear2027MusicButton: React.FC<{ reducedMotion?: boolean }> =
  React.memo(({ reducedMotion = false }) => {
    const [isPlaying, setIsPlaying] = useState<boolean>(
      () =>
        musicPlayer.getPlayingState() &&
        musicPlayer.getCurrentTrackId() === NY2027_MUSIC_TRACK_ID,
    );
    const userMutedRef = useRef<boolean>(false);

    useEffect(() => {
      try {
        userMutedRef.current =
          window.sessionStorage.getItem(NY2027_MUSIC_MUTED_KEY) === "1";
      } catch {
        userMutedRef.current = false;
      }

      // Sync React button state with global musicPlayer
      const unsubscribe = musicPlayer.subscribe((playing, trackId) => {
        setIsPlaying(playing && trackId === NY2027_MUSIC_TRACK_ID);
      });

      // Pre-warm official YouTube player silently so first tap / click starts synchronously on iOS
      if (!userMutedRef.current) {
        musicPlayer.prepare(
          NY2027_MUSIC_TRACK_ID,
          undefined,
          NY2027_MUSIC_PRIMARY_YT_ID,
        );
      }

      const handleFirstInteraction = (ev: Event) => {
        if (userMutedRef.current) {
          removeGestureListeners();
          return;
        }
        const target = ev.target as HTMLElement | null;
        // Let the music button's own onClick handle toggle directly without double-firing
        if (target?.closest?.("[data-ny-music-toggle='true']")) {
          removeGestureListeners();
          return;
        }
        removeGestureListeners();
        if (!musicPlayer.getPlayingState()) {
          musicPlayer.start(
            NY2027_MUSIC_TRACK_ID,
            undefined,
            NY2027_MUSIC_PRIMARY_YT_ID,
          );
        }
      };

      const removeGestureListeners = () => {
        window.removeEventListener("pointerdown", handleFirstInteraction, {
          capture: true,
        });
        window.removeEventListener("keydown", handleFirstInteraction, {
          capture: true,
        });
      };

      if (!userMutedRef.current) {
        window.addEventListener("pointerdown", handleFirstInteraction, {
          capture: true,
          passive: true,
        });
        window.addEventListener("keydown", handleFirstInteraction, {
          capture: true,
          passive: true,
        });
      }

      return () => {
        removeGestureListeners();
        unsubscribe();
        // Stop homepage New Year music cleanly when navigating to Studio or an invitation card
        if (musicPlayer.getCurrentTrackId() === NY2027_MUSIC_TRACK_ID) {
          musicPlayer.stop();
        }
      };
    }, []);

    const handleToggleMusic = () => {
      if (isPlaying) {
        userMutedRef.current = true;
        try {
          window.sessionStorage.setItem(NY2027_MUSIC_MUTED_KEY, "1");
        } catch {
          // Ignore storage error
        }
        musicPlayer.stop();
        setIsPlaying(false);
      } else {
        userMutedRef.current = false;
        try {
          window.sessionStorage.setItem(NY2027_MUSIC_MUTED_KEY, "0");
        } catch {
          // Ignore storage error
        }
        musicPlayer.start(
          NY2027_MUSIC_TRACK_ID,
          undefined,
          NY2027_MUSIC_PRIMARY_YT_ID,
        );
        setIsPlaying(true);
      }
    };

    return (
      <button
        type="button"
        data-ny-music-toggle="true"
        onClick={handleToggleMusic}
        aria-pressed={isPlaying}
        aria-label={
          isPlaying
            ? "Tắt nhạc nền Happy New Year"
            : "Bật nhạc nền Happy New Year"
        }
        title={
          isPlaying
            ? "Đang phát: Happy New Year — Nhấn để tắt"
            : "Bật nhạc nền Happy New Year"
        }
        className={`fixed bottom-[max(1.1rem,env(safe-area-inset-bottom))] left-3.5 z-40 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-semibold shadow-[0_12px_28px_-10px_rgba(74,20,28,0.34)] backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A25A] sm:bottom-5 sm:left-5 sm:px-3 ${
          isPlaying
            ? "border-[#D8B467]/75 bg-[#7A1E2C]/92 text-[#FAF6F0] hover:bg-[#641622]"
            : "border-[#C8A25A]/55 bg-[#FAF6F0]/86 text-[#5B4738] hover:border-[#B58E47] hover:bg-white hover:text-[#231B16]"
        }`}
      >
        <span
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
            isPlaying
              ? "bg-[#FAF6F0]/15 text-[#F5DA95]"
              : "bg-[#7A1E2C]/10 text-[#7A1E2C]"
          }`}
        >
          {isPlaying ? (
            <Music2
              className={`h-3 w-3 ${reducedMotion ? "" : "ny2027-disc-spin"}`}
              aria-hidden="true"
            />
          ) : (
            <VolumeX className="h-3 w-3" aria-hidden="true" />
          )}
        </span>

        {isPlaying && !reducedMotion && (
          <span
            aria-hidden="true"
            className="inline-flex h-3 items-end gap-[2px]"
          >
            <span className="ny2027-eq-bar w-[2px] rounded-full bg-[#F5DA95]" />
            <span className="ny2027-eq-bar ny2027-eq-bar-2 w-[2px] rounded-full bg-[#F5DA95]" />
            <span className="ny2027-eq-bar ny2027-eq-bar-3 w-[2px] rounded-full bg-[#F5DA95]" />
          </span>
        )}

        <span className="hidden max-w-[112px] truncate sm:inline">
          {isPlaying ? "Happy New Year" : "Nhạc Xuân"}
        </span>
      </button>
    );
  });
