import { sitePath } from '../sitePath';
export type SpriteCue =
  | 'powerOn'
  | 'powerOff'
  | 'bassHit'
  | 'tick'
  | 'press'
  | 'scrambleTick'
  | 'scrambleLock'
  | 'sweep'
  | 'sectionTick'
  | 'turnItUp';

interface CueRegion {
  offset: number;
  duration: number;
}

// Sample-accurate offsets from public/audio/oddly-sprite.{webm,m4a}
const SPRITE_MANIFEST: Record<SpriteCue, CueRegion> = {
  powerOn: { offset: 0.05, duration: 0.4 },
  powerOff: { offset: 0.49, duration: 0.2 },
  bassHit: { offset: 0.73, duration: 0.36 },
  tick: { offset: 1.13, duration: 0.03 },
  press: { offset: 1.2, duration: 0.12 },
  scrambleTick: { offset: 1.36, duration: 0.03 },
  scrambleLock: { offset: 1.43, duration: 0.06 },
  sweep: { offset: 1.53, duration: 0.42 },
  sectionTick: { offset: 1.99, duration: 0.035 },
  turnItUp: { offset: 2.065, duration: 1.2 },
};

// A minor pentatonic multipliers for rising scramble ticks (A, C, D, E, G, A)
const PENTATONIC_RATIOS = [0.75, 0.891, 1.0, 1.189, 1.335, 1.498, 1.782, 2.0];

class OddlySoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private spriteBuffer: AudioBuffer | null = null;
  private loadPromise: Promise<AudioBuffer | null> | null = null;
  private enabled = false;
  private volume = 0.4;
  private lastTickAt = 0;
  private lastSweepAt = 0;
  private activeMotifSrc: AudioBufferSourceNode | null = null;

  constructor() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        this.syncMasterGain();
      });
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.74;
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
      this.syncMasterGain();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private syncMasterGain() {
    if (!this.ctx || !this.masterGain) return;
    const mutedByTab = typeof document !== 'undefined' && document.hidden;
    const target = this.enabled && !mutedByTab ? this.volume : 0;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.015);
  }

  private pickAudioUrl(): string {
    const probe = document.createElement('audio');
    const canOpus =
      probe.canPlayType('audio/webm; codecs="opus"') ||
      probe.canPlayType('audio/webm');
    return canOpus ? sitePath('/audio/oddly-sprite.webm') : sitePath('/audio/oddly-sprite.m4a');
  }

  async unlockAndLoad(): Promise<void> {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.spriteBuffer) return;
    if (!this.loadPromise) {
      this.loadPromise = (async () => {
        const primary = this.pickAudioUrl();
        const fallback = primary.endsWith('.webm')
          ? sitePath('/audio/oddly-sprite.m4a')
          : sitePath('/audio/oddly-sprite.webm');
        for (const url of [primary, fallback]) {
          try {
            const resp = await fetch(url);
            if (!resp.ok) continue;
            const ab = await resp.arrayBuffer();
            const decoded = await ctx.decodeAudioData(ab);
            this.spriteBuffer = decoded;
            return decoded;
          } catch {
            // Try fallback format or silent synth fallback
          }
        }
        return null;
      })();
    }
    await this.loadPromise;
  }

  setEnabled(next: boolean) {
    this.enabled = next;
    this.syncMasterGain();
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    this.syncMasterGain();
  }

  getVolume() {
    return this.volume;
  }

  getAnalyserData(out: Uint8Array<ArrayBuffer>): boolean {
    if (!this.analyser || !this.enabled) return false;
    this.analyser.getByteFrequencyData(out);
    return true;
  }

  private playSynthFallback(cue: SpriteCue, playbackRate = 1, pan = 0) {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;

    if (panner) {
      panner.pan.value = Math.max(-0.85, Math.min(0.85, pan));
      gain.connect(panner);
      panner.connect(this.masterGain);
    } else {
      gain.connect(this.masterGain);
    }

    if (cue === 'powerOn' || cue === 'powerOff') {
      const notes = cue === 'powerOn' ? [220, 329.63] : [329.63, 220];
      const dur = cue === 'powerOn' ? 0.18 : 0.09;
      notes.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = f;
        g.gain.setValueAtTime(0.001, now + idx * dur);
        g.gain.linearRampToValueAtTime(0.14, now + idx * dur + 0.005);
        g.gain.exponentialRampToValueAtTime(0.001, now + (idx + 1) * dur);
        osc.connect(g);
        g.connect(gain);
        osc.start(now + idx * dur);
        osc.stop(now + (idx + 1) * dur + 0.01);
      });
      return;
    }

    if (cue === 'bassHit') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(55, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.26, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 0.36);
      return;
    }

    if (cue === 'turnItUp') {
      const motif = [220, 261.63, 329.63];
      const times = [0, 0.34, 0.68];
      const durs = [0.32, 0.32, 0.5];
      motif.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = f;
        g.gain.setValueAtTime(0.001, now + times[i]);
        g.gain.linearRampToValueAtTime(0.16, now + times[i] + 0.008);
        g.gain.exponentialRampToValueAtTime(0.001, now + times[i] + durs[i]);
        osc.connect(g);
        g.connect(gain);
        osc.start(now + times[i]);
        osc.stop(now + times[i] + durs[i] + 0.02);
      });
      return;
    }

    // Dry mechanical click / tick / press / sweep fallback
    const osc = ctx.createOscillator();
    osc.type = cue === 'press' || cue === 'scrambleLock' ? 'sine' : 'triangle';
    const baseFreq =
      cue === 'press'
        ? 110
        : cue === 'scrambleLock'
          ? 220
          : cue === 'sectionTick'
            ? 329.63
            : cue === 'sweep'
              ? 440
              : 880 * playbackRate;
    osc.frequency.setValueAtTime(baseFreq, now);
    const dur = cue === 'sweep' ? 0.35 : cue === 'press' ? 0.1 : 0.028;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(cue === 'sweep' ? 0.05 : 0.12, now + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  private playSpriteCue(
    cue: SpriteCue,
    opts: { playbackRate?: number; pan?: number; gainScale?: number; force?: boolean } = {},
  ) {
    if (!this.enabled && !opts.force) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const rate = opts.playbackRate ?? 1;
    const pan = opts.pan ?? 0;
    const scale = opts.gainScale ?? 1;

    if (!this.spriteBuffer) {
      this.playSynthFallback(cue, rate, pan);
      return;
    }

    const region = SPRITE_MANIFEST[cue];
    const src = ctx.createBufferSource();
    src.buffer = this.spriteBuffer;
    src.playbackRate.value = rate;

    const cueGain = ctx.createGain();
    cueGain.gain.value = scale;

    if (ctx.createStereoPanner && pan !== 0) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-0.85, Math.min(0.85, pan));
      src.connect(cueGain);
      cueGain.connect(panner);
      panner.connect(this.masterGain);
    } else {
      src.connect(cueGain);
      cueGain.connect(this.masterGain);
    }

    if (cue === 'turnItUp') {
      if (this.activeMotifSrc) {
        try {
          this.activeMotifSrc.stop();
        } catch {
          // ignore
        }
      }
      this.activeMotifSrc = src;
    }

    src.start(0, region.offset, region.duration / rate);
  }

  async playPowerOn() {
    this.enabled = true;
    await this.unlockAndLoad();
    this.syncMasterGain();
    this.playSpriteCue('powerOn', { force: true });
  }

  playPowerOff() {
    if (!this.ctx || !this.masterGain) {
      this.enabled = false;
      return;
    }
    this.playSpriteCue('powerOff', { force: true });
    // Fade master down right after 200ms descending pair finishes
    window.setTimeout(() => {
      this.enabled = false;
      this.syncMasterGain();
    }, 220);
  }

  playBassHit() {
    this.playSpriteCue('bassHit');
  }

  playTick() {
    const now = performance.now();
    if (now - this.lastTickAt < 80) return;
    this.lastTickAt = now;
    // +-2 semitones randomized pitch
    const semis = Math.random() * 4 - 2;
    const rate = Math.pow(2, semis / 12);
    this.playSpriteCue('tick', { playbackRate: rate });
  }

  playPress() {
    this.playSpriteCue('press');
  }

  playScrambleTick(stepIndex: number) {
    const ratio = PENTATONIC_RATIOS[stepIndex % PENTATONIC_RATIOS.length];
    this.playSpriteCue('scrambleTick', { playbackRate: ratio, gainScale: 0.75 });
  }

  playScrambleLock() {
    this.playSpriteCue('scrambleLock', { gainScale: 0.85 });
  }

  playSweep(pan = 0) {
    const now = performance.now();
    if (now - this.lastSweepAt < 500) return;
    this.lastSweepAt = now;
    this.playSpriteCue('sweep', { pan });
  }

  playSectionTick() {
    this.playSpriteCue('sectionTick');
  }

  async playTurnItUp(playbackRate = 1): Promise<number> {
    this.enabled = true;
    await this.unlockAndLoad();
    this.syncMasterGain();
    this.playSpriteCue('turnItUp', { force: true, playbackRate });
    return Math.round(1220 / playbackRate);
  }
}

export const soundEngine = new OddlySoundEngine();
