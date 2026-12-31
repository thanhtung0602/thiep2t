import React, { useEffect, useRef, useState } from "react";
import { Music2, Pause, Sparkles, Volume2, VolumeX } from "lucide-react";
import { fireworkAudio } from "../utils/fireworkAudio";
import { musicPlayer } from "../utils/musicPlayer";

const FIREWORK_EVENT_NAME = "thiep2t:ny2027-fireworks";

export function triggerNewYear2027Fireworks(count = 7): void {
  if (typeof window === "undefined") return;
  // Unlock Web Audio synchronously inside the user's click/tap gesture (critical for iOS Safari)
  fireworkAudio.unlock();
  window.dispatchEvent(
    new CustomEvent<{ count: number; grand: boolean }>(FIREWORK_EVENT_NAME, {
      detail: { count, grand: true },
    }),
  );
}

type ShellType =
  | "chrysanthemum"
  | "willow"
  | "double-ring"
  | "crossette"
  | "palm"
  | "heart";

interface TrailPoint {
  x: number;
  y: number;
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

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  drag: number;
  gravity: number;
  life: number;
  maxLife: number;
  color: string;
  coreColor: string;
  size: number;
  trail: TrailPoint[];
  maxTrail: number;
  strobe: boolean;
  strobeOffset: number;
  splitAt?: number;
  hasSplit?: boolean;
  isSubSpark?: boolean;
}

interface RisingRocket {
  x: number;
  y: number;
  targetY: number;
  vx: number;
  vy: number;
  trail: TrailPoint[];
  shellType: ShellType;
  palette: readonly string[];
  scale: "normal" | "grand";
}

interface ExplosionFlash {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  tint: string;
}

interface SmokePuff {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  alpha: number;
}

const PETAL_PALETTES: readonly { fill: string; tip: string }[] = [
  { fill: "#F7B5C8", tip: "#E46E93" },
  { fill: "#FBCAD8", tip: "#EC86A7" },
  { fill: "#F29CB7", tip: "#D4537B" },
  { fill: "#FDE0E9", tip: "#F19BB6" },
  { fill: "#EE8AA9", tip: "#C94772" },
];

// High-saturation pyrotechnic palettes that POP dramatically even over warm ivory-cream daylight surfaces
const PYRO_PALETTES: readonly (readonly string[])[] = [
  ["#D91636", "#FF3B30", "#F59E0B", "#FDE047"], // Tết Crimson & Imperial Gold
  ["#EA580C", "#F59E0B", "#FACC15", "#FFF7CC"], // Brocade Golden Willow
  ["#BE123C", "#EC4899", "#F472B6", "#FDE68A"], // Đào Nhật Tân Rose & Champagne
  ["#C2410C", "#DC2626", "#F59E0B", "#10B981"], // Festive Five-Element Emerald & Gold
  ["#9333EA", "#E11D48", "#FB7185", "#FCD34D"], // Royal Violet-Ruby Gala
  ["#B91C1C", "#F97316", "#FACC15", "#38BDF8"], // Midnight Sky Sapphire & Amber
];

const SHELL_ROTATION: readonly ShellType[] = [
  "chrysanthemum",
  "willow",
  "double-ring",
  "crossette",
  "palm",
  "heart",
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
    y: spawnFromTop ? -14 - Math.random() * 55 : Math.random() * height,
    size: 5.2 + Math.random() * 6.2,
    vx: 0.16 + Math.random() * 0.42,
    vy: 0.44 + Math.random() * 0.65,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.03,
    tumblePhase: Math.random() * Math.PI * 2,
    tumbleSpeed: 0.024 + Math.random() * 0.03,
    swayPhase: Math.random() * Math.PI * 2,
    swayAmp: 0.32 + Math.random() * 0.52,
    alpha: 0.48 + Math.random() * 0.32,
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

  const grad = ctx.createLinearGradient(0, -s, 0, s);
  grad.addColorStop(0, p.tipFill);
  grad.addColorStop(0.55, p.fill);
  grad.addColorStop(1, "#FFF5F8");

  ctx.beginPath();
  ctx.moveTo(0, s * 0.92);
  ctx.bezierCurveTo(
    -s * 0.85,
    s * 0.42,
    -s * 0.92,
    -s * 0.52,
    -s * 0.24,
    -s * 0.95,
  );
  ctx.quadraticCurveTo(0, -s * 0.74, s * 0.24, -s * 0.95);
  ctx.bezierCurveTo(
    s * 0.92,
    -s * 0.52,
    s * 0.85,
    s * 0.42,
    0,
    s * 0.92,
  );
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = "rgba(198, 72, 112, 0.22)";
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.75);
  ctx.lineTo(0, -s * 0.42);
  ctx.stroke();

  ctx.restore();
}

interface NewYear2027OverlayProps {
  enabled: boolean;
  reducedMotion: boolean;
  soundEnabled?: boolean;
}

/**
 * Hệ thống Pháo Hoa Giao Thừa 2027 + Cánh Hoa Đào Rơi toàn màn hình (Fixed Viewport):
 * - Hiển thị rõ nét, cỡ lớn với 6 kiểu pháo chân thật (Hoa Cúc đuôi dài, Liễu rủ vàng kim,
 *   Mẫu đơn 2 tầng, Pháo nổ chùm lách tách Crossette, Cây cọ chùm lớn & Pháo trái tim mùa cưới)
 * - Tự phủ vầng khói tương phản nhẹ quanh tâm nổ và màn bầu trời tối thoáng qua khi bắn loạt lớn
 *   để tia pháo rực rỡ, sắc nét ngay cả trên nền kem sáng
 * - Đồng bộ âm thanh Web Audio chân thật (tiếng pháo rít vút lên, tiếng nổ bùm trầm & lách tách)
 * - Tự tạm dừng khi ẩn tab hoặc bật prefers-reduced-motion; pointer-events: none không che nút bấm
 */
export const NewYear2027Overlay: React.FC<NewYear2027OverlayProps> = React.memo(
  ({ enabled, reducedMotion, soundEnabled = true }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const soundEnabledRef = useRef(soundEnabled);

    useEffect(() => {
      soundEnabledRef.current = soundEnabled;
      fireworkAudio.setEnabled(soundEnabled);
    }, [soundEnabled]);

    useEffect(() => {
      if (!enabled || reducedMotion) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      let rafId = 0;
      let width = 0;
      let height = 0;
      let isDocumentHidden =
        typeof document !== "undefined" ? document.hidden : false;
      let lastFrameTs = 0;
      let shellIndex = 0;
      let autoLaunchCooldown = 95;
      // Smoothly eases up to 0.24 during Grand Volley so fireworks shine vividly on bright cream UI
      let skyContrastVeil = 0;
      let targetSkyVeil = 0;
      let veilResetTimer: number | null = null;
      const pendingTimeouts: number[] = [];

      const resize = () => {
        width = Math.max(1, window.innerWidth);
        height = Math.max(1, window.innerHeight);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      resize();

      const isCompact = width < 640;
      const petalCount = isCompact ? 12 : 20;

      const petals: PeachPetal[] = Array.from({ length: petalCount }, () =>
        createPeachPetal(width, height, false),
      );

      const rockets: RisingRocket[] = [];
      const sparks: FireworkSpark[] = [];
      const flashes: ExplosionFlash[] = [];
      const smokes: SmokePuff[] = [];

      // Unlock firework audio silently on first user interaction anywhere on the page
      const unlockOnGesture = () => {
        if (soundEnabledRef.current) {
          fireworkAudio.unlock();
        }
        window.removeEventListener("pointerdown", unlockOnGesture, {
          capture: true,
        });
        window.removeEventListener("keydown", unlockOnGesture, {
          capture: true,
        });
      };
      window.addEventListener("pointerdown", unlockOnGesture, {
        capture: true,
        passive: true,
      });
      window.addEventListener("keydown", unlockOnGesture, {
        capture: true,
        passive: true,
      });

      const addSpark = (s: FireworkSpark) => {
        sparks.push(s);
        if (sparks.length > 720) {
          sparks.splice(0, sparks.length - 720);
        }
      };

      const detonateShell = (
        cx: number,
        cy: number,
        shellType: ShellType,
        palette: readonly string[],
        scale: "normal" | "grand",
      ) => {
        const sizeBoost =
          (isCompact ? 0.74 : 1.04) * (scale === "grand" ? 1.24 : 0.96);

        // 1. Bright core flash + subtle dark-ruby atmospheric smoke halo behind burst for high daylight contrast
        flashes.push({
          x: cx,
          y: cy,
          radius: 12,
          maxRadius: (scale === "grand" ? 175 : 132) * (isCompact ? 0.75 : 1),
          life: 0,
          maxLife: 24,
          tint: palette[0],
        });

        for (let s = 0; s < 3; s += 1) {
          smokes.push({
            x: cx + (Math.random() - 0.5) * 32,
            y: cy + (Math.random() - 0.5) * 26,
            r: (42 + Math.random() * 38) * (scale === "grand" ? 1.25 : 1),
            vx: (Math.random() - 0.5) * 0.28,
            vy: -0.18 - Math.random() * 0.22,
            life: 0,
            maxLife: 76 + Math.floor(Math.random() * 26),
            alpha: scale === "grand" ? 0.24 : 0.17,
          });
        }
        if (smokes.length > 26) {
          smokes.splice(0, smokes.length - 26);
        }

        // 2. Authentic procedural detonation sound
        const hasCrackle =
          shellType === "willow" ||
          shellType === "crossette" ||
          scale === "grand";
        if (soundEnabledRef.current) {
          fireworkAudio.playShellExplosion(scale, hasCrackle);
        }

        // 3. Build shell-specific realistic pyrotechnic geometry
        if (shellType === "chrysanthemum") {
          const count = isCompact ? 54 : 80;
          for (let i = 0; i < count; i += 1) {
            const angle =
              (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.08;
            const layer = i % 3 === 0 ? 0.62 : 1;
            const speed =
              (4.2 + Math.random() * 3.4) * sizeBoost * layer;
            addSpark({
              x: cx,
              y: cy,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              drag: 0.962,
              gravity: 0.068,
              life: 0,
              maxLife: 58 + Math.floor(Math.random() * 28),
              color: palette[i % palette.length],
              coreColor: "#FFFDF2",
              size: (2.2 + Math.random() * 1.1) * (scale === "grand" ? 1.15 : 1),
              trail: [{ x: cx, y: cy }],
              maxTrail: 10,
              strobe: i % 4 === 0,
              strobeOffset: Math.random() * 12,
            });
          }
        } else if (shellType === "willow") {
          // Lush golden brocade willow drooping long glowing filaments
          const willowPalette = ["#D97706", "#F59E0B", "#FACC15", "#EA580C"];
          const count = isCompact ? 48 : 72;
          for (let i = 0; i < count; i += 1) {
            const angle =
              (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.1;
            const speed = (3.4 + Math.random() * 3.5) * sizeBoost;
            addSpark({
              x: cx,
              y: cy,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 0.6,
              drag: 0.955,
              gravity: 0.105, // Heavy graceful golden droop
              life: 0,
              maxLife: 82 + Math.floor(Math.random() * 34),
              color: willowPalette[i % willowPalette.length],
              coreColor: "#FFFBEB",
              size: 2.1 + Math.random() * 0.9,
              trail: [{ x: cx, y: cy }],
              maxTrail: 14,
              strobe: true,
              strobeOffset: Math.random() * 16,
            });
          }
        } else if (shellType === "double-ring") {
          const outerCount = isCompact ? 44 : 64;
          const innerCount = isCompact ? 24 : 34;
          const outerColor = palette[0];
          const outerAlt = palette[1];
          const innerColor = palette[2];
          for (let i = 0; i < outerCount; i += 1) {
            const angle = (Math.PI * 2 * i) / outerCount;
            const speed = (5.6 + Math.random() * 0.9) * sizeBoost;
            addSpark({
              x: cx,
              y: cy,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              drag: 0.96,
              gravity: 0.062,
              life: 0,
              maxLife: 56 + Math.floor(Math.random() * 18),
              color: i % 2 === 0 ? outerColor : outerAlt,
              coreColor: "#FFFDF5",
              size: 2.5,
              trail: [{ x: cx, y: cy }],
              maxTrail: 9,
              strobe: false,
              strobeOffset: 0,
            });
          }
          for (let i = 0; i < innerCount; i += 1) {
            const angle = (Math.PI * 2 * i) / innerCount + 0.08;
            const speed = (2.8 + Math.random() * 0.55) * sizeBoost;
            addSpark({
              x: cx,
              y: cy,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              drag: 0.955,
              gravity: 0.055,
              life: 0,
              maxLife: 48 + Math.floor(Math.random() * 16),
              color: innerColor,
              coreColor: "#FFFFFF",
              size: 2.2,
              trail: [{ x: cx, y: cy }],
              maxTrail: 7,
              strobe: true,
              strobeOffset: i,
            });
          }
        } else if (shellType === "crossette") {
          // Splitting multi-cluster crackle shell
          const clusters = isCompact ? 12 : 16;
          for (let i = 0; i < clusters; i += 1) {
            const angle =
              (Math.PI * 2 * i) / clusters + (Math.random() - 0.5) * 0.14;
            const speed = (4.6 + Math.random() * 1.9) * sizeBoost;
            addSpark({
              x: cx,
              y: cy,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              drag: 0.964,
              gravity: 0.064,
              life: 0,
              maxLife: 42,
              color: palette[i % palette.length],
              coreColor: "#FFFBEB",
              size: 3.1,
              trail: [{ x: cx, y: cy }],
              maxTrail: 10,
              strobe: false,
              strobeOffset: 0,
              splitAt: 20 + Math.floor(Math.random() * 8),
              hasSplit: false,
            });
          }
        } else if (shellType === "palm") {
          // Dramatic thick golden-crimson palm tree arcs
          const fronds = isCompact ? 10 : 14;
          for (let i = 0; i < fronds; i += 1) {
            const angle =
              (Math.PI * 2 * i) / fronds + (Math.random() - 0.5) * 0.12;
            const baseSpeed = (5.4 + Math.random() * 1.6) * sizeBoost;
            // Thick comet frond + 2 companion trailing embers
            for (let k = 0; k < 3; k += 1) {
              const sMult = 1 - k * 0.18;
              addSpark({
                x: cx,
                y: cy,
                vx: Math.cos(angle) * baseSpeed * sMult,
                vy: Math.sin(angle) * baseSpeed * sMult - 0.5,
                drag: 0.958,
                gravity: 0.092,
                life: 0,
                maxLife: 66 + Math.floor(Math.random() * 20),
                color: k === 0 ? "#F59E0B" : palette[k % palette.length],
                coreColor: "#FFFBEB",
                size: k === 0 ? 3.4 : 2.1,
                trail: [{ x: cx, y: cy }],
                maxTrail: k === 0 ? 14 : 9,
                strobe: k > 0,
                strobeOffset: i * 2 + k,
              });
            }
          }
        } else {
          // Romantic Wedding Heart Shell (Pháo Hoa Trái Tim Mùa Cưới)
          const heartCount = isCompact ? 46 : 66;
          const heartColors = ["#E11D48", "#F43F5E", "#FB7185", "#F59E0B"];
          for (let i = 0; i < heartCount; i += 1) {
            const t = (Math.PI * 2 * i) / heartCount;
            const hx = 16 * Math.pow(Math.sin(t), 3);
            const hy = -(
              13 * Math.cos(t) -
              5 * Math.cos(2 * t) -
              2 * Math.cos(3 * t) -
              Math.cos(4 * t)
            );
            const speedScale = 0.34 * sizeBoost;
            addSpark({
              x: cx,
              y: cy,
              vx: hx * speedScale,
              vy: hy * speedScale,
              drag: 0.958,
              gravity: 0.042,
              life: 0,
              maxLife: 64 + Math.floor(Math.random() * 16),
              color: heartColors[i % heartColors.length],
              coreColor: "#FFF1F5",
              size: 2.5,
              trail: [{ x: cx, y: cy }],
              maxTrail: 9,
              strobe: i % 3 === 0,
              strobeOffset: i,
            });
          }
        }
      };

      const launchRocket = (
        zone: "left" | "right" | "center",
        scale: "normal" | "grand" = "normal",
        explicitType?: ShellType,
      ) => {
        const startX =
          zone === "left"
            ? width * (0.12 + Math.random() * 0.22)
            : zone === "right"
              ? width * (0.66 + Math.random() * 0.22)
              : width * (0.36 + Math.random() * 0.28);
        const targetY =
          height *
          (scale === "grand"
            ? 0.14 + Math.random() * 0.24
            : 0.15 + Math.random() * 0.25);

        const shellType =
          explicitType ??
          SHELL_ROTATION[shellIndex % SHELL_ROTATION.length];
        shellIndex += 1;

        const palette =
          PYRO_PALETTES[Math.floor(Math.random() * PYRO_PALETTES.length)];

        const travelDist = Math.max(220, height * 0.92 - targetY);
        const initialVy = -Math.sqrt(2 * 0.18 * travelDist) * 1.02;

        rockets.push({
          x: startX,
          y: height * 0.94,
          targetY,
          vx: (Math.random() - 0.5) * 1.4,
          vy: initialVy,
          trail: [{ x: startX, y: height * 0.94 }],
          shellType,
          palette,
          scale,
        });

        if (soundEnabledRef.current) {
          fireworkAudio.playLaunchWhoosh(scale === "grand" ? 0.34 : 0.2);
        }
      };

      const triggerSkyContrastMoment = (durationMs: number) => {
        targetSkyVeil = 0.26;
        if (veilResetTimer !== null) {
          window.clearTimeout(veilResetTimer);
        }
        veilResetTimer = window.setTimeout(() => {
          targetSkyVeil = 0;
          veilResetTimer = null;
        }, durationMs);
      };

      const onCelebrateFireworks = (ev: Event) => {
        const detail = (ev as CustomEvent<{ count?: number; grand?: boolean }>)
          .detail;
        const volleyCount = Math.min(10, Math.max(4, detail?.count ?? 7));
        triggerSkyContrastMoment(volleyCount * 340 + 1800);

        const choreography: {
          zone: "left" | "right" | "center";
          type: ShellType;
        }[] = [
          { zone: "left", type: "chrysanthemum" },
          { zone: "right", type: "willow" },
          { zone: "center", type: "heart" },
          { zone: "left", type: "crossette" },
          { zone: "right", type: "double-ring" },
          { zone: "center", type: "palm" },
          { zone: "left", type: "willow" },
          { zone: "right", type: "chrysanthemum" },
        ];

        for (let i = 0; i < volleyCount; i += 1) {
          const item = choreography[i % choreography.length];
          const tId = window.setTimeout(() => {
            if (!isDocumentHidden) {
              launchRocket(item.zone, "grand", item.type);
            }
          }, i * 260);
          pendingTimeouts.push(tId);
        }

        // Release celebratory flurry of peach petals
        for (let k = 0; k < 8; k += 1) {
          if (petals.length < petalCount + 12) {
            petals.push(createPeachPetal(width, height, true));
          }
        }
      };

      // Opening welcome salvo shortly after mount so New Year fireworks are immediately obvious!
      pendingTimeouts.push(
        window.setTimeout(() => {
          if (!isDocumentHidden) {
            launchRocket("left", "grand", "chrysanthemum");
          }
        }, 400),
      );
      pendingTimeouts.push(
        window.setTimeout(() => {
          if (!isDocumentHidden) {
            launchRocket("right", "grand", "willow");
          }
        }, 950),
      );

      const drawFrame = (ts: number) => {
        if (isDocumentHidden) {
          rafId = 0;
          return;
        }
        // Smooth ~50-60fps for crisp pyrotechnic trails
        if (ts - lastFrameTs >= 16) {
          lastFrameTs = ts;
          ctx.clearRect(0, 0, width, height);

          // 0. Brief twilight sky-contrast gradient veil during Grand Volley (leaves lower content clear)
          skyContrastVeil += (targetSkyVeil - skyContrastVeil) * 0.06;
          if (skyContrastVeil > 0.004) {
            const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.72);
            skyGrad.addColorStop(
              0,
              `rgba(26, 8, 16, ${(skyContrastVeil * 1.15).toFixed(3)})`,
            );
            skyGrad.addColorStop(
              0.6,
              `rgba(38, 12, 22, ${(skyContrastVeil * 0.65).toFixed(3)})`,
            );
            skyGrad.addColorStop(1, "rgba(38, 12, 22, 0)");
            ctx.fillStyle = skyGrad;
            ctx.fillRect(0, 0, width, height * 0.72);
          }

          // 1. Periodic ambient celebratory launches (1 big shell every ~2.8–4.4s)
          autoLaunchCooldown -= 1;
          if (autoLaunchCooldown <= 0 && rockets.length < 2 && sparks.length < 360) {
            const zone = Math.random() < 0.5 ? "left" : "right";
            launchRocket(zone, "normal");
            autoLaunchCooldown = 165 + Math.floor(Math.random() * 110);
          }

          // 2. Soft atmospheric smoke & daylight contrast halos behind bursts
          for (let i = smokes.length - 1; i >= 0; i -= 1) {
            const sm = smokes[i];
            sm.x += sm.vx;
            sm.y += sm.vy;
            sm.r += 0.45;
            sm.life += 1;
            if (sm.life >= sm.maxLife) {
              smokes.splice(i, 1);
              continue;
            }
            const progress = sm.life / sm.maxLife;
            const a = sm.alpha * Math.sin(progress * Math.PI);
            const g = ctx.createRadialGradient(sm.x, sm.y, 0, sm.x, sm.y, sm.r);
            g.addColorStop(0, `rgba(42, 16, 24, ${(a * 0.92).toFixed(3)})`);
            g.addColorStop(0.55, `rgba(68, 28, 36, ${(a * 0.42).toFixed(3)})`);
            g.addColorStop(1, "rgba(68, 28, 36, 0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2);
            ctx.fill();
          }

          // 3. Expanding core detonation flash + shockwave ring
          for (let i = flashes.length - 1; i >= 0; i -= 1) {
            const fl = flashes[i];
            fl.life += 1;
            if (fl.life >= fl.maxLife) {
              flashes.splice(i, 1);
              continue;
            }
            const p = fl.life / fl.maxLife;
            const ease = 1 - Math.pow(1 - p, 3);
            const curR = fl.maxRadius * ease;
            const a = (1 - p) * 0.72;

            // Warm luminous bloom
            const g = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, curR);
            g.addColorStop(0, `rgba(255, 252, 232, ${(a * 0.95).toFixed(3)})`);
            g.addColorStop(0.28, `rgba(251, 191, 36, ${(a * 0.55).toFixed(3)})`);
            g.addColorStop(0.65, `rgba(225, 29, 72, ${(a * 0.18).toFixed(3)})`);
            g.addColorStop(1, "rgba(225, 29, 72, 0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(fl.x, fl.y, curR, 0, Math.PI * 2);
            ctx.fill();

            // Crisp shockwave hairline ring
            if (p < 0.6) {
              ctx.save();
              ctx.strokeStyle = `rgba(255, 244, 200, ${((1 - p / 0.6) * 0.45).toFixed(3)})`;
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.arc(fl.x, fl.y, curR * 0.78, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }
          }

          // 4. Rising firework rockets with fiery exhaust trails
          for (let i = rockets.length - 1; i >= 0; i -= 1) {
            const rk = rockets[i];
            rk.x += rk.vx;
            rk.y += rk.vy;
            rk.vy += 0.18; // Realistic gravity slowdown toward apex
            rk.trail.push({ x: rk.x, y: rk.y });
            if (rk.trail.length > 14) rk.trail.shift();

            // Draw fiery tapered tail
            if (rk.trail.length >= 2) {
              for (let j = 1; j < rk.trail.length; j += 1) {
                const ratio = j / rk.trail.length;
                ctx.beginPath();
                ctx.moveTo(rk.trail[j - 1].x, rk.trail[j - 1].y);
                ctx.lineTo(rk.trail[j].x, rk.trail[j].y);
                ctx.strokeStyle = `rgba(234, 88, 12, ${(ratio * 0.75).toFixed(3)})`;
                ctx.lineWidth = 1.2 + ratio * 2.4;
                ctx.lineCap = "round";
                ctx.stroke();
              }
            }

            // Blazing rocket nose
            ctx.beginPath();
            ctx.arc(rk.x, rk.y, 3.2, 0, Math.PI * 2);
            ctx.fillStyle = "#FFFBEB";
            ctx.fill();

            if (rk.y <= rk.targetY || rk.vy >= -0.8) {
              detonateShell(rk.x, rk.y, rk.shellType, rk.palette, rk.scale);
              rockets.splice(i, 1);
            }
          }

          // 5. Multi-segment curved pyrotechnic trails + incandescent spark heads
          for (let i = sparks.length - 1; i >= 0; i -= 1) {
            const sp = sparks[i];
            sp.vx *= sp.drag;
            sp.vy = sp.vy * sp.drag + sp.gravity;
            sp.x += sp.vx;
            sp.y += sp.vy;
            sp.life += 1;

            sp.trail.push({ x: sp.x, y: sp.y });
            if (sp.trail.length > sp.maxTrail) {
              sp.trail.shift();
            }

            // Crossette mid-air split into mini crackle stars!
            if (sp.splitAt && !sp.hasSplit && sp.life >= sp.splitAt) {
              sp.hasSplit = true;
              const subCount = 6;
              for (let k = 0; k < subCount; k += 1) {
                const a = (Math.PI * 2 * k) / subCount + Math.random() * 0.25;
                const spd = 2.0 + Math.random() * 1.4;
                addSpark({
                  x: sp.x,
                  y: sp.y,
                  vx: Math.cos(a) * spd,
                  vy: Math.sin(a) * spd,
                  drag: 0.94,
                  gravity: 0.075,
                  life: 0,
                  maxLife: 24 + Math.floor(Math.random() * 12),
                  color: k % 2 === 0 ? "#FACC15" : sp.color,
                  coreColor: "#FFFFFF",
                  size: 1.7,
                  trail: [{ x: sp.x, y: sp.y }],
                  maxTrail: 6,
                  strobe: true,
                  strobeOffset: k * 2,
                  isSubSpark: true,
                });
              }
            }

            if (sp.life >= sp.maxLife) {
              sparks.splice(i, 1);
              continue;
            }

            const progress = sp.life / sp.maxLife;
            let alpha = Math.max(0, 1 - progress * progress);
            if (sp.strobe && progress > 0.35) {
              const blink = Math.sin((sp.life + sp.strobeOffset) * 0.85);
              alpha *= blink > -0.15 ? 1 : 0.22;
            }

            if (sp.trail.length >= 2) {
              // Pass A: Soft rich colored aura trail (gives vivid visibility on light cream!)
              ctx.beginPath();
              ctx.moveTo(sp.trail[0].x, sp.trail[0].y);
              for (let t = 1; t < sp.trail.length; t += 1) {
                ctx.lineTo(sp.trail[t].x, sp.trail[t].y);
              }
              ctx.strokeStyle = sp.color;
              ctx.globalAlpha = alpha * 0.36;
              ctx.lineWidth = sp.size * 2.5 * (1 - progress * 0.35);
              ctx.lineCap = "round";
              ctx.lineJoin = "round";
              ctx.stroke();

              // Pass B: Crisp saturated pyrotechnic core streak
              ctx.globalAlpha = alpha * 0.95;
              ctx.lineWidth = sp.size * (1 - progress * 0.45);
              ctx.stroke();
            }

            // Blazing white-gold tip ember
            ctx.globalAlpha = Math.min(1, alpha * 1.05);
            ctx.fillStyle = progress < 0.45 ? sp.coreColor : sp.color;
            ctx.beginPath();
            ctx.arc(
              sp.x,
              sp.y,
              Math.max(0.9, sp.size * 0.82 * (1 - progress * 0.3)),
              0,
              Math.PI * 2,
            );
            ctx.fill();
            ctx.globalAlpha = 1;
          }

          // 6. Graceful drifting Vietnamese peach blossom petals
          for (let i = 0; i < petals.length; i += 1) {
            const p = petals[i];
            p.swayPhase += 0.02;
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
        if (!rafId && !isDocumentHidden) {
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

      document.addEventListener("visibilitychange", onVisibilityChange);
      window.addEventListener("resize", resize, { passive: true });
      window.addEventListener(FIREWORK_EVENT_NAME, onCelebrateFireworks);
      startLoop();

      return () => {
        stopLoop();
        if (veilResetTimer !== null) window.clearTimeout(veilResetTimer);
        pendingTimeouts.forEach((id) => window.clearTimeout(id));
        window.removeEventListener("pointerdown", unlockOnGesture, {
          capture: true,
        });
        window.removeEventListener("keydown", unlockOnGesture, {
          capture: true,
        });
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
        className="pointer-events-none fixed inset-0 z-[36] h-full w-full"
      />
    );
  },
);

interface NewYear2027AtmosphereToggleProps {
  enabled: boolean;
  soundEnabled: boolean;
  reducedMotion: boolean;
  onToggle: () => void;
  onToggleSound: () => void;
  onTriggerFireworks: () => void;
}

export const NewYear2027AtmosphereToggle: React.FC<NewYear2027AtmosphereToggleProps> =
  React.memo(
    ({
      enabled,
      soundEnabled,
      reducedMotion,
      onToggle,
      onToggleSound,
      onTriggerFireworks,
    }) => {
      if (reducedMotion) return null;

      return (
        <div className="inline-flex flex-wrap items-center justify-center gap-2">
          {enabled && (
            <button
              type="button"
              onClick={onTriggerFireworks}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[#E2BA68]/85 bg-gradient-to-r from-[#8E1C2D] via-[#7A1E2C] to-[#982032] px-4 py-1 text-[11.5px] font-semibold text-[#FAF6F0] shadow-[0_10px_24px_-10px_rgba(122,30,44,0.65)] backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:from-[#7A1625] hover:to-[#821828] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A25A]"
            >
              <svg
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-[#F7DC8C]"
              >
                <path
                  d="M8 1.2V4.2M8 11.8V14.8M1.2 8H4.2M11.8 8H14.8M3.2 3.2L5.3 5.3M10.7 10.7L12.8 12.8M12.8 3.2L10.7 5.3M5.3 10.7L3.2 12.8"
                  stroke="currentColor"
                  strokeWidth="1.45"
                  strokeLinecap="round"
                />
                <circle cx="8" cy="8" r="1.5" fill="currentColor" />
              </svg>
              <span>Bắn pháo hoa 2027</span>
            </button>
          )}

          {enabled && (
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              aria-label={
                soundEnabled ? "Tắt tiếng pháo hoa" : "Bật tiếng pháo hoa"
              }
              title={soundEnabled ? "Tắt tiếng pháo hoa" : "Bật tiếng pháo hoa"}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[#C8A25A]/55 bg-[#FAF6F0]/88 px-3 py-1 text-[11px] font-medium text-[#5A493C] shadow-2xs backdrop-blur-md transition duration-200 hover:border-[#B58E47] hover:bg-white hover:text-[#231B16] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A25A]"
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-[#8E1C2D]" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[#8E7C6D]" aria-hidden="true" />
              )}
              <span>{soundEnabled ? "Tiếng pháo: Bật" : "Tiếng pháo: Tắt"}</span>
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
            title={
              enabled ? "Chuyển sang chế độ tĩnh" : "Bật hiệu ứng Xuân 2027"
            }
            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[#C8A25A]/55 bg-[#FAF6F0]/88 px-3 py-1 text-[11px] font-medium text-[#5A493C] shadow-2xs backdrop-blur-md transition duration-200 hover:border-[#B58E47] hover:bg-white hover:text-[#231B16] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A25A]"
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
    },
  );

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

      const unsubscribe = musicPlayer.subscribe((playing, trackId) => {
        setIsPlaying(playing && trackId === NY2027_MUSIC_TRACK_ID);
      });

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
