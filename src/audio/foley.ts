/**
 * Tactile mechanical foley synthesizer + safe haptic feedback — zero external audio samples.
 * Generates subtle plastic keycaps, Snap-Circuit locks, bat-switch clacks, rotary detents,
 * battery-door slides, removable AA battery pops, and PCB DIP micro-switches.
 */
export class FoleyEngine {
  private ctx: AudioContext | null = null;
  private noiseBuf: AudioBuffer | null = null;
  public muted = false;
  public isMusicPlaying = false;
  private lastTickMs = 0;

  public attachContext(ctx: AudioContext): void {
    this.ctx = ctx;
    if (!this.noiseBuf) {
      const len = Math.floor(ctx.sampleRate * 0.25);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuf = buf;
    }
  }

  public haptic(ms = 10): void {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(ms);
      }
    } catch {
      // Haptics unavailable / disallowed
    }
  }

  private ready(): AudioContext | null {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return null;
    return this.ctx;
  }

  private burst(freq: number, q: number, dur: number, gainVal: number, delay = 0): void {
    const ctx = this.ready();
    if (!ctx || !this.noiseBuf) return;
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;

    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(freq, t);
    flt.Q.setValueAtTime(q, t);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    src.connect(flt);
    flt.connect(g);
    g.connect(ctx.destination);
    src.start(t);
    src.stop(t + dur + 0.01);
  }

  public playKeyClick(heavy = false): void {
    this.haptic(heavy ? 14 : 8);
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    // Soften low-end thock slightly during playback so taps never mask 808 kicks
    const duck = this.isMusicPlaying ? 0.55 : 1.0;
    const startFreq = heavy ? (this.isMusicPlaying ? 260 : 185) : 340;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(startFreq, t);
    osc.frequency.exponentialRampToValueAtTime(heavy ? 88 : 120, t + (heavy ? 0.036 : 0.022));

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime((heavy ? 0.085 : 0.05) * duck, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (heavy ? 0.04 : 0.026));

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.05);
    this.burst(heavy ? 1800 : 2900, 2.4, heavy ? 0.02 : 0.014, (heavy ? 0.04 : 0.025) * duck);
  }

  public playSnapLock(): void {
    this.haptic(18);
    this.burst(2400, 3.5, 0.016, 0.08, 0);
    this.burst(4200, 4.2, 0.022, 0.11, 0.028);
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime + 0.028;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, t);
    osc.frequency.exponentialRampToValueAtTime(210, t + 0.032);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.08, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.04);
  }

  public playToggleClack(on: boolean): void {
    this.haptic(12);
    this.burst(on ? 3200 : 1900, 3.8, 0.018, 0.095, 0);
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(on ? 540 : 340, t);
    osc.frequency.exponentialRampToValueAtTime(on ? 280 : 140, t + 0.022);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.032, t + 0.001);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.024);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.03);
  }

  public playDipClick(on: boolean): void {
    this.haptic(8);
    this.burst(on ? 4800 : 3600, 6.0, 0.011, 0.095, 0);
    this.burst(on ? 5600 : 2800, 5.0, 0.009, 0.06, 0.014);
  }

  public playBatteryPop(out: boolean): void {
    this.haptic(20);
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(out ? 290 : 150, t);
    osc.frequency.exponentialRampToValueAtTime(out ? 95 : 420, t + 0.065);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.09);
    // Metallic spring contact zing
    this.burst(out ? 3600 : 2400, 8.0, 0.055, 0.055, 0.02);
  }

  public playDialTick(): void {
    const now = performance.now();
    if (now - this.lastTickMs < 36) return;
    this.lastTickMs = now;
    this.burst(3800, 5.5, 0.009, 0.05, 0);
  }

  public playBatterySlide(open: boolean): void {
    this.haptic(16);
    const ctx = this.ready();
    if (!ctx || !this.noiseBuf) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;

    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(open ? 900 : 1650, t);
    flt.frequency.exponentialRampToValueAtTime(open ? 1900 : 760, t + 0.14);
    flt.Q.setValueAtTime(1.8, t);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.055, t + 0.02);
    g.gain.linearRampToValueAtTime(0.04, t + 0.11);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);

    src.connect(flt);
    flt.connect(g);
    g.connect(ctx.destination);
    src.start(t);
    src.stop(t + 0.17);

    this.burst(open ? 2900 : 2100, 4.0, 0.02, 0.1, 0.13);
  }

  public playFlipWhoosh(): void {
    this.haptic(10);
    this.burst(1100, 1.4, 0.16, 0.045, 0);
    this.burst(2200, 2.5, 0.03, 0.03, 0.14);
  }

  public playMetronomeClick(accent: boolean): void {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(accent ? 1320 : 880, t);
    osc.frequency.exponentialRampToValueAtTime(accent ? 660 : 440, t + 0.03);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(accent ? 0.14 : 0.08, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.04);
  }
}
