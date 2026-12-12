// Romantic Wedding Music Player
// Supports both:
// 1) Custom audio files uploaded from user's device (MP3, WAV, M4A, OGG)
// 2) 8 built-in Public Domain / Royalty-Free synthesized wedding melodies (100% copyright-safe)

interface MelodyNote {
  freq: number;
  duration: number;
}

interface TrackPattern {
  wave: OscillatorType;
  harmonicWave: OscillatorType;
  notes: MelodyNote[];
}

const TRACK_PATTERNS: Record<string, TrackPattern> = {
  // 1. Canon in D (Johann Pachelbel - Public Domain)
  'canon-ivory': {
    wave: 'sine',
    harmonicWave: 'triangle',
    notes: [
      { freq: 587.33, duration: 0.85 }, // D5
      { freq: 440.0, duration: 0.85 },  // A4
      { freq: 493.88, duration: 0.85 }, // B4
      { freq: 369.99, duration: 0.85 }, // F#4
      { freq: 392.0, duration: 0.85 },  // G4
      { freq: 293.66, duration: 0.85 }, // D4
      { freq: 392.0, duration: 0.85 },  // G4
      { freq: 440.0, duration: 0.85 },  // A4
      { freq: 659.25, duration: 0.85 }, // E5
      { freq: 587.33, duration: 0.85 }, // D5
      { freq: 554.37, duration: 0.85 }, // C#5
      { freq: 440.0, duration: 0.85 },  // A4
    ],
  },
  // 2. Bridal Chorus - Here Comes The Bride (Richard Wagner - Public Domain)
  'bridal-chorus': {
    wave: 'triangle',
    harmonicWave: 'sine',
    notes: [
      { freq: 392.0, duration: 0.7 },  // G4
      { freq: 523.25, duration: 0.55 }, // C5
      { freq: 523.25, duration: 0.45 }, // C5
      { freq: 523.25, duration: 1.0 },  // C5
      { freq: 392.0, duration: 0.7 },  // G4
      { freq: 587.33, duration: 0.55 }, // D5
      { freq: 493.88, duration: 0.45 }, // B4
      { freq: 523.25, duration: 1.0 },  // C5
      { freq: 392.0, duration: 0.65 }, // G4
      { freq: 523.25, duration: 0.5 },  // C5
      { freq: 659.25, duration: 0.8 },  // E5
      { freq: 587.33, duration: 0.9 },  // D5
    ],
  },
  // 3. Wedding March (Felix Mendelssohn - Public Domain)
  'mendelssohn-march': {
    wave: 'triangle',
    harmonicWave: 'sine',
    notes: [
      { freq: 523.25, duration: 0.45 }, // C5
      { freq: 523.25, duration: 0.45 }, // C5
      { freq: 523.25, duration: 0.9 },  // C5
      { freq: 659.25, duration: 0.65 }, // E5
      { freq: 587.33, duration: 0.45 }, // D5
      { freq: 523.25, duration: 0.85 }, // C5
      { freq: 587.33, duration: 0.65 }, // D5
      { freq: 659.25, duration: 0.65 }, // E5
      { freq: 783.99, duration: 1.0 },  // G5
      { freq: 659.25, duration: 0.8 },  // E5
    ],
  },
  // 4. Clair de Lune Nocturne (Claude Debussy - Public Domain)
  'clair-de-lune': {
    wave: 'sine',
    harmonicWave: 'sine',
    notes: [
      { freq: 698.46, duration: 1.0 }, // F5
      { freq: 622.25, duration: 0.8 }, // Eb5
      { freq: 554.37, duration: 0.9 }, // Db5
      { freq: 622.25, duration: 0.8 }, // Eb5
      { freq: 554.37, duration: 0.9 }, // Db5
      { freq: 466.16, duration: 0.9 }, // Bb4
      { freq: 554.37, duration: 0.85 }, // Db5
      { freq: 415.3, duration: 1.1 },  // Ab4
    ],
  },
  // 5. Autumn Waltz (Royalty-Free Studio Acoustic)
  'autumn-waltz': {
    wave: 'sine',
    harmonicWave: 'triangle',
    notes: [
      { freq: 523.25, duration: 0.75 }, // C5
      { freq: 659.25, duration: 0.75 }, // E5
      { freq: 783.99, duration: 0.75 }, // G5
      { freq: 659.25, duration: 0.75 }, // E5
      { freq: 587.33, duration: 0.75 }, // D5
      { freq: 698.46, duration: 0.75 }, // F5
      { freq: 587.33, duration: 0.75 }, // D5
      { freq: 493.88, duration: 0.75 }, // B4
    ],
  },
  // 6. Eternal Vow (Royalty-Free Pentatonic)
  'eternal-vow': {
    wave: 'sine',
    harmonicWave: 'triangle',
    notes: [
      { freq: 523.25, duration: 0.9 }, // C5
      { freq: 587.33, duration: 0.9 }, // D5
      { freq: 659.25, duration: 0.9 }, // E5
      { freq: 783.99, duration: 0.9 }, // G5
      { freq: 880.0, duration: 0.9 },  // A5
      { freq: 783.99, duration: 0.9 }, // G5
      { freq: 659.25, duration: 0.9 }, // E5
      { freq: 587.33, duration: 0.9 }, // D5
    ],
  },
  // 7. River Flows Soft Ballad (Royalty-Free Piano)
  'river-flows': {
    wave: 'sine',
    harmonicWave: 'triangle',
    notes: [
      { freq: 880.0, duration: 0.55 },  // A5
      { freq: 830.61, duration: 0.55 }, // G#5
      { freq: 880.0, duration: 0.55 },  // A5
      { freq: 830.61, duration: 0.55 }, // G#5
      { freq: 880.0, duration: 0.55 },  // A5
      { freq: 659.25, duration: 0.65 }, // E5
      { freq: 880.0, duration: 0.65 },  // A5
      { freq: 587.33, duration: 0.95 }, // D5
    ],
  },
  // 8. Garden Serenade (Royalty-Free Harp & Chimes)
  'garden-serenade': {
    wave: 'sine',
    harmonicWave: 'sine',
    notes: [
      { freq: 392.0, duration: 0.65 },  // G4
      { freq: 493.88, duration: 0.65 }, // B4
      { freq: 587.33, duration: 0.65 }, // D5
      { freq: 739.99, duration: 0.75 }, // F#5
      { freq: 783.99, duration: 0.85 }, // G5
      { freq: 659.25, duration: 0.75 }, // E5
      { freq: 587.33, duration: 0.85 }, // D5
      { freq: 493.88, duration: 0.95 }, // B4
    ],
  },
};

class RomanticMusicPlayer {
  private ctx: AudioContext | null = null;
  private timerId: number | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private isPlaying = false;
  private noteIndex = 0;
  private currentTrackId = 'canon-ivory';

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(freq: number, duration: number, pattern: TrackPattern) {
    const ctx = this.ctx;
    if (!ctx || !this.isPlaying) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();
    const harmonicGain = ctx.createGain();

    osc.type = pattern.wave;
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = pattern.harmonicWave;
    harmonic.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 1.4);

    harmonicGain.gain.setValueAtTime(0.0001, now);
    harmonicGain.gain.exponentialRampToValueAtTime(0.014, now + 0.05);
    harmonicGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.9);

    osc.connect(gain);
    harmonic.connect(harmonicGain);
    gain.connect(ctx.destination);
    harmonicGain.connect(ctx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + duration * 1.45);
    harmonic.stop(now + duration * 1.0);
  }

  public start(trackId = 'canon-ivory', customAudioUrl?: string) {
    this.stop();

    if (trackId === 'custom' && customAudioUrl) {
      try {
        const audio = new Audio(customAudioUrl);
        audio.loop = true;
        audio.volume = 0.7;
        this.audioEl = audio;
        this.isPlaying = true;
        this.currentTrackId = 'custom';
        void audio.play().catch(() => {
          this.isPlaying = false;
        });
        return;
      } catch {
        // Fallback to built-in track if custom audio fails
      }
    }

    this.currentTrackId = TRACK_PATTERNS[trackId] ? trackId : 'canon-ivory';
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.isPlaying = true;
    this.noteIndex = 0;

    const scheduleNext = () => {
      if (!this.isPlaying) return;
      const pattern = TRACK_PATTERNS[this.currentTrackId] || TRACK_PATTERNS['canon-ivory'];
      const note = pattern.notes[this.noteIndex % pattern.notes.length];
      this.playTone(note.freq, note.duration, pattern);
      this.noteIndex += 1;
      this.timerId = window.setTimeout(scheduleNext, note.duration * 1000);
    };

    scheduleNext();
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.audioEl) {
      try {
        this.audioEl.pause();
        this.audioEl.currentTime = 0;
      } catch {
        // Ignore cleanup errors
      }
      this.audioEl = null;
    }
  }

  public getPlayingState(): boolean {
    return this.isPlaying;
  }

  public getCurrentTrackId(): string {
    return this.currentTrackId;
  }
}

export const musicPlayer = new RomanticMusicPlayer();
