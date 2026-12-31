/**
 * Realistic Procedural Web Audio Firework Sound Engine (Zero external MP3s, 0ms latency).
 * Synthesizes:
 *  1) Rising aerial mortar launch whoosh + faint whistle
 *  2) Deep booming aerial shell detonation (sub-bass thump + pressure crack + sky reverb tail)
 *  3) Crisp multi-pop crackle & glitter sizzle for Willow / Crossette shells
 * Mixes cleanly alongside background music without interrupting YouTube/Audio playback.
 */

class FireworkAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private masterGain: GainNode | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (this.masterGain && this.ctx) {
      try {
        this.masterGain.gain.setTargetAtTime(
          enabled ? 0.55 : 0.0001,
          this.ctx.currentTime,
          0.03,
        );
      } catch {
        // Ignore AudioParam error
      }
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx || this.ctx.state === "closed") {
      try {
        const ctx = new AudioCtx();
        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -12;
        compressor.ratio.value = 4;

        const master = ctx.createGain();
        master.gain.value = this.enabled ? 0.55 : 0.0001;

        master.connect(compressor);
        compressor.connect(ctx.destination);

        this.ctx = ctx;
        this.masterGain = master;
        this.noiseBuffer = this.createWhiteNoiseBuffer(ctx);
      } catch {
        return null;
      }
    }
    return this.ctx;
  }

  private createWhiteNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * 2.2);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    // Warm pink-tinted noise gives much more natural explosions than harsh raw white noise
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.52) * 0.72));
    }
    return buffer;
  }

  /** Must be called synchronously inside a user tap/click to unlock iOS Safari & Chrome audio. */
  public unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }
  }

  /** Plays a rising firework shell whoosh & faint shrill tail. */
  public playLaunchWhoosh(volume = 0.28): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer || ctx.state !== "running") {
      return;
    }

    const now = ctx.currentTime;
    const duration = 0.58 + Math.random() * 0.22;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 3.2;
    filter.frequency.setValueAtTime(520 + Math.random() * 140, now);
    filter.frequency.exponentialRampToValueAtTime(
      1750 + Math.random() * 450,
      now + duration * 0.85,
    );

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume * 0.42, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    src.start(now, Math.random() * 0.4, duration + 0.04);

    // Subtle rising rocket whistle harmonic (30% of launches for variety)
    if (Math.random() < 0.45) {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = "sine";
      const baseFreq = 1150 + Math.random() * 380;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.48, now + duration * 0.78);

      oscGain.gain.setValueAtTime(0.0001, now);
      oscGain.gain.linearRampToValueAtTime(volume * 0.08, now + 0.06);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.82);

      osc.connect(oscGain);
      oscGain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + duration);
    }
  }

  /** Plays a realistic aerial firework shell explosion (sub-bass thump + shock crack + echoing rumble). */
  public playShellExplosion(
    scale: "normal" | "grand" = "normal",
    hasCrackle = false,
  ): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer || ctx.state !== "running") {
      return;
    }

    const now = ctx.currentTime;
    const amp = scale === "grand" ? 0.92 : 0.62;

    // 1. Sub-bass aerial mortar thump
    const bassOsc = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bassOsc.type = "triangle";
    bassOsc.frequency.setValueAtTime(scale === "grand" ? 132 : 148, now);
    bassOsc.frequency.exponentialRampToValueAtTime(32, now + 0.36);

    bassGain.gain.setValueAtTime(0.001, now);
    bassGain.gain.linearRampToValueAtTime(amp * 0.75, now + 0.009);
    bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);

    const bassFilter = ctx.createBiquadFilter();
    bassFilter.type = "lowpass";
    bassFilter.frequency.value = 240;

    bassOsc.connect(bassFilter);
    bassFilter.connect(bassGain);
    bassGain.connect(this.masterGain);
    bassOsc.start(now);
    bassOsc.stop(now + 0.48);

    // 2. Sharp mid-air detonation burst + rolling sky echo
    const burstSrc = ctx.createBufferSource();
    burstSrc.buffer = this.noiseBuffer;

    const burstFilter = ctx.createBiquadFilter();
    burstFilter.type = "lowpass";
    burstFilter.frequency.setValueAtTime(scale === "grand" ? 2600 : 1950, now);
    burstFilter.frequency.exponentialRampToValueAtTime(280, now + 0.95);

    const burstGain = ctx.createGain();
    burstGain.gain.setValueAtTime(0.001, now);
    burstGain.gain.linearRampToValueAtTime(amp * 0.88, now + 0.007);
    burstGain.gain.exponentialRampToValueAtTime(amp * 0.24, now + 0.22);
    burstGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

    burstSrc.connect(burstFilter);
    burstFilter.connect(burstGain);
    burstGain.connect(this.masterGain);
    burstSrc.start(now, Math.random() * 0.3, 1.25);

    // 3. Optional secondary crackle & glitter pops (for Willow / Crossette / Grand shells)
    if (hasCrackle) {
      const popCount = scale === "grand" ? 14 : 8;
      for (let i = 0; i < popCount; i += 1) {
        const delay = 0.22 + Math.random() * 0.72;
        this.scheduleCracklePop(ctx, now + delay, amp * (0.22 + Math.random() * 0.22));
      }
    }
  }

  private scheduleCracklePop(
    ctx: AudioContext,
    startTime: number,
    volume: number,
  ): void {
    if (!this.masterGain || !this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = "bandpass";
    hp.frequency.value = 2400 + Math.random() * 2600;
    hp.Q.value = 1.6;

    const g = ctx.createGain();
    const len = 0.022 + Math.random() * 0.028;
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(volume, startTime + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + len);

    src.connect(hp);
    hp.connect(g);
    g.connect(this.masterGain);
    src.start(startTime, Math.random() * 0.8, len + 0.02);
  }
}

export const fireworkAudio = new FireworkAudioEngine();
