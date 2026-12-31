import type { Cartridge, DipState, ExtractedSong, NoteEvent, PerfFxId, PowerMode } from '../types/cartridge';
import { FoleyEngine } from './foley';

export function midiToFreq(m: number): number {
  return 440.0 * Math.pow(2.0, (m - 69) / 12.0);
}

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export function midiToName(m: number): string {
  if (!m || m <= 0) return '—';
  const name = NOTE_NAMES[((m % 12) + 12) % 12];
  const oct = Math.floor(m / 12) - 1;
  return `${name}${oct}`;
}

function makeSoftDriveCurve(amount: number): Float32Array<ArrayBuffer> {
  const n = 256;
  const buf = new ArrayBuffer(n * 4);
  const curve = new Float32Array(buf);
  const k = Math.max(0.5, amount);
  const norm = Math.tanh(k);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / (n - 1) - 1;
    curve[i] = Math.tanh(x * k) / norm;
  }
  return curve;
}

function makeCrushCurve(levels: number): Float32Array<ArrayBuffer> {
  const n = 256;
  const buf = new ArrayBuffer(n * 4);
  const curve = new Float32Array(buf);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / (n - 1) - 1;
    curve[i] = Math.round(x * levels) / levels;
  }
  return curve;
}

/**
 * Extracts timed note events from a cartridge's tracker patterns,
 * honoring `-1` sustain/tie tokens so held notes carry their full duration.
 */
export function extractNotesFromCartridge(cart: Cartridge): ExtractedSong {
  const bpm = cart.bpm || 120;
  const spb = cart.spb || 4;
  const stepSec = 60.0 / (bpm * spb);
  const flatByVoice: number[][] = [[], [], [], []];

  for (let si = 0; si < cart.s.length; si++) {
    const pat = cart.p[cart.s[si]];
    if (!pat) continue;
    let patLen = 0;
    for (let v = 0; v < pat.length; v++) {
      if (pat[v] && pat[v].length > patLen) patLen = pat[v].length;
    }
    for (let v = 0; v < 4; v++) {
      const ch = pat[v] || [];
      for (let st = 0; st < patLen; st++) {
        flatByVoice[v].push(ch[st] ?? 0);
      }
    }
  }

  const totalSteps = flatByVoice[0].length;
  const notes: NoteEvent[] = [];

  for (let v = 0; v < 4; v++) {
    const track = flatByVoice[v];
    for (let st = 0; st < totalSteps; st++) {
      const midi = track[st];
      if (midi > 0) {
        let len = 1;
        for (let k = 1; k < totalSteps; k++) {
          const nextVal = track[(st + k) % totalSteps];
          if (nextVal === -1) len++;
          else break;
        }
        notes.push({
          time: st * stepSec,
          voice: v,
          note: midi,
          step: st,
          durationSteps: len
        });
      }
    }
  }

  notes.sort((a, b) => a.time - b.time || a.voice - b.voice);
  const duration = Math.max(0.5, totalSteps * stepSec);
  return { notes, duration, stepSec, totalSteps };
}

interface ActiveGate {
  stopAt: (releaseTime?: number) => void;
  voice: number;
  midi: number;
  live: boolean;
}

interface RecordingHold {
  voice: number;
  midi: number;
  startStep: number;
  startTime: number;
}

interface StepSlot {
  seqIdx: number;
  patIdx: number;
  localStep: number;
}

interface UndoSnap {
  p: number[][][];
  s: number[];
}

export interface AudioCallbacks {
  onNoteEvent?: (ev: { voice: number; note: number; live: boolean }) => void;
  onCountIn?: (beatLeft: number) => void;
  onRecState?: (state: 'idle' | 'count-in' | 'recording') => void;
  onCartridgeMutated?: () => void;
  onActiveNotesChanged?: (notes: number[]) => void;
}

/**
 * OP-1 / Pocket Operator–grade Real-Time Web Audio ZzFXM+ Synthesizer Engine:
 * - 4 persistent voice sub-buses (stereo pan, V1 phone-audible bass saturation, kick sidechain ducking)
 * - Per-voice dynamic LP filter envelopes, curve saturation, mod vibrato, LFO stereo chorus shimmer
 * - Multi-kit percussion on Voice 3 (36 kick, 38 snare, 39 clap, 42 hat, 46 open, 56 cowbell, 60 legacy)
 * - Momentary Punch-In FX (stutter, tape stop, sweep, drop, crush, dub) + Battery & DIP cheat mods
 * - Junior Mode smart voice takeover + bar-locked melody context
 * - Copy-on-Write (CoW) overdub looper with pattern dedup & audible-playhead quantization
 */
export class ZzfxmEngine {
  public ctx: AudioContext | null = null;
  public foley = new FoleyEngine();
  public analyser: AnalyserNode | null = null;

  private voiceBuses: GainNode[] = [];
  private duckBus: GainNode | null = null;
  private masterFilter: BiquadFilterNode | null = null;
  private warmthShaper: WaveShaperNode | null = null;
  private crushShaper: WaveShaperNode | null = null;
  private crushDryGain: GainNode | null = null;
  private crushWetGain: GainNode | null = null;
  private tapeDelay: DelayNode | null = null;
  private stutterDelay: DelayNode | null = null;
  private stutterDry: GainNode | null = null;
  private stutterWet: GainNode | null = null;
  private stutterFb: GainNode | null = null;
  private shimmerL: DelayNode | null = null;
  private shimmerR: DelayNode | null = null;
  private shimmerFbL: GainNode | null = null;
  private shimmerFbR: GainNode | null = null;
  private shimmerWetGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private linearCurve: Float32Array<ArrayBuffer>;
  private crushCurve: Float32Array<ArrayBuffer>;
  private warmthCurve: Float32Array<ArrayBuffer>;

  private cart: Cartridge | null = null;
  private loadedCartRef: Cartridge | null = null;
  private extracted: ExtractedSong = { notes: [], duration: 1, stepSec: 0.125, totalSteps: 0 };
  private stepGrid: StepSlot[] = [];

  public isPlaying = false;
  public isMuted = false;
  public voiceMuted: boolean[] = [false, false, false, false];
  public voiceEnergy: number[] = [0, 0, 0, 0];

  // Live modulation controls
  public bpmOverride: number | null = null;
  public toneNorm = 0.88;
  public decayScale = 1.0;
  public pitchShift = 0;

  // Toy secrets: Punch-In FX, Battery Power Mode, PCB DIP switches
  public activePerfFx: PerfFxId | null = null;
  public powerMode: PowerMode = 'normal';
  public dips: DipState = { hyper: false, slow: false, crush: false, mirror: false };

  // Scheduler & anti-stale session state
  private timerId: number | null = null;
  private playSessionId = 0;
  private nextStepTime = 0;
  private currentStep = 0;
  private lastScheduledStep = 0;
  private lastScheduledTime = 0;
  private pendingCountInBeats = 0;

  // Musical context for Junior Mode
  public lastBassMidi = 48;
  public lastMelodyMidi = 72;
  private voiceTakeoverUntil: number[] = [0, 0, 0, 0];
  private activeSeqVoiceGates: (ActiveGate | null)[] = [null, null, null, null];
  private openHatGate: ActiveGate | null = null;

  // Live held gates (multi-touch, keyboard, & stuck-note protected!)
  private activeGates = new Map<string, ActiveGate>();
  private activeMidiSet = new Map<string, number>();
  private pendingCancelledGates = new Set<string>();
  private liveVoiceGateIds: string[][] = [[], [], [], []];

  // Overdub Looper state
  public recState: 'idle' | 'count-in' | 'recording' = 'idle';
  private countInTimer: number | null = null;
  private undoStack: UndoSnap[] = [];
  private activeRecHolds = new Map<string, RecordingHold>();
  private recStartSnapTaken = false;
  private recNotesWritten = 0;
  private recentlyRecordedSteps = new Set<string>();

  private callbacks: AudioCallbacks;

  constructor(callbacks: AudioCallbacks = {}) {
    this.callbacks = callbacks;
    this.linearCurve = makeSoftDriveCurve(0.01);
    this.warmthCurve = makeSoftDriveCurve(1.45);
    this.crushCurve = makeCrushCurve(6);
  }

  public setCallbacks(cb: AudioCallbacks): void {
    this.callbacks = { ...this.callbacks, ...cb };
  }

  /** Synchronously creates the AudioContext inside a user gesture and resumes even from iOS 'interrupted' state */
  public unlock(): Promise<AudioContext> {
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AC();
      this.ctx = ctx;
      this.foley.attachContext(ctx);

      // Build cached white noise buffer
      const nLen = Math.floor(ctx.sampleRate * 1.5);
      this.noiseBuf = ctx.createBuffer(1, nLen, ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < nLen; i++) data[i] = Math.random() * 2 - 1;

      // Persistent master chain:
      // VoiceBuses[0..3] -> (V1/V2 via duckBus) -> masterFilter -> warmthShaper ->
      // crushBlend -> tapeDelay -> stutterBlend -> comp -> masterGain -> analyser -> destination
      this.masterFilter = ctx.createBiquadFilter();
      this.masterFilter.type = 'lowpass';
      this.masterFilter.Q.value = 0.85;

      this.duckBus = ctx.createGain();
      this.duckBus.gain.value = 1.0;
      this.duckBus.connect(this.masterFilter);

      this.voiceBuses = [];
      for (let v = 0; v < 4; v++) {
        const bus = ctx.createGain();
        bus.gain.value = 1.0;
        if (v === 1) {
          // Bass bus: 32Hz HPF + subtle tanh saturation so bass reads clearly on phone speakers!
          const hpf = ctx.createBiquadFilter();
          hpf.type = 'highpass';
          hpf.frequency.value = 32;
          const bassDrive = ctx.createWaveShaper();
          bassDrive.curve = makeSoftDriveCurve(1.85);
          bus.connect(hpf);
          hpf.connect(bassDrive);
          bassDrive.connect(this.duckBus);
        } else if (v === 2) {
          bus.connect(this.duckBus);
        } else {
          bus.connect(this.masterFilter);
        }
        this.voiceBuses.push(bus);
      }

      this.warmthShaper = ctx.createWaveShaper();
      this.warmthShaper.curve = this.warmthCurve;

      this.crushShaper = ctx.createWaveShaper();
      this.crushShaper.curve = this.crushCurve;
      this.crushDryGain = ctx.createGain();
      this.crushDryGain.gain.value = 1.0;
      this.crushWetGain = ctx.createGain();
      this.crushWetGain.gain.value = 0.0;
      const crushMix = ctx.createGain();

      this.tapeDelay = ctx.createDelay(0.6);
      this.tapeDelay.delayTime.value = 0.0;

      // 1/16 Beat-repeat stutter loop
      this.stutterDelay = ctx.createDelay(0.5);
      this.stutterDelay.delayTime.value = 0.125;
      this.stutterFb = ctx.createGain();
      this.stutterFb.gain.value = 0.0;
      this.stutterDry = ctx.createGain();
      this.stutterDry.gain.value = 1.0;
      this.stutterWet = ctx.createGain();
      this.stutterWet.gain.value = 0.0;
      const stutterMix = ctx.createGain();

      // Modulated stereo chorus / shimmer cross-delay (LFO 0.45Hz ±1.8ms)
      this.shimmerL = ctx.createDelay(0.5);
      this.shimmerR = ctx.createDelay(0.5);
      this.shimmerL.delayTime.value = 0.071;
      this.shimmerR.delayTime.value = 0.107;
      this.shimmerFbL = ctx.createGain();
      this.shimmerFbR = ctx.createGain();
      this.shimmerFbL.gain.value = 0.24;
      this.shimmerFbR.gain.value = 0.24;
      this.shimmerWetGain = ctx.createGain();
      this.shimmerWetGain.gain.value = 0.2;

      const chorusLfo = ctx.createOscillator();
      chorusLfo.type = 'sine';
      chorusLfo.frequency.value = 0.45;
      const lfoGainL = ctx.createGain();
      lfoGainL.gain.value = 0.0018;
      const lfoGainR = ctx.createGain();
      lfoGainR.gain.value = -0.0018;
      chorusLfo.connect(lfoGainL);
      chorusLfo.connect(lfoGainR);
      lfoGainL.connect(this.shimmerL.delayTime);
      lfoGainR.connect(this.shimmerR.delayTime);
      chorusLfo.start();

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 14;
      comp.ratio.value = 4.2;
      comp.attack.value = 0.004;
      comp.release.value = 0.12;

      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.9;

      this.analyser = ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.72;

      // Wire master graph
      this.masterFilter.connect(this.warmthShaper);
      this.warmthShaper.connect(this.crushDryGain);
      this.warmthShaper.connect(this.crushShaper);
      this.crushShaper.connect(this.crushWetGain);
      this.crushDryGain.connect(crushMix);
      this.crushWetGain.connect(crushMix);

      crushMix.connect(this.tapeDelay);
      this.tapeDelay.connect(this.stutterDry);
      this.tapeDelay.connect(this.stutterDelay);
      this.stutterDelay.connect(this.stutterFb);
      this.stutterFb.connect(this.stutterDelay);
      this.stutterDelay.connect(this.stutterWet);
      this.stutterDry.connect(stutterMix);
      this.stutterWet.connect(stutterMix);

      const merger = ctx.createChannelMerger(2);
      stutterMix.connect(comp);
      stutterMix.connect(this.shimmerL);
      stutterMix.connect(this.shimmerR);
      this.shimmerL.connect(this.shimmerFbL);
      this.shimmerFbL.connect(this.shimmerR);
      this.shimmerR.connect(this.shimmerFbR);
      this.shimmerFbR.connect(this.shimmerL);
      this.shimmerL.connect(merger, 0, 0);
      this.shimmerR.connect(merger, 0, 1);
      merger.connect(this.shimmerWetGain);
      this.shimmerWetGain.connect(comp);

      comp.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(ctx.destination);

      this.applyModState();
    }

    if (this.ctx.state !== 'running') {
      return this.ctx.resume().then(() => this.ctx!);
    }
    return Promise.resolve(this.ctx);
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    this.foley.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.9, this.ctx.currentTime, 0.02);
    }
  }

  public setTone(norm: number): void {
    this.toneNorm = Math.max(0, Math.min(1, norm));
    this.applyModState();
  }

  public setPowerMode(mode: PowerMode): void {
    this.powerMode = mode;
    this.applyModState();
  }

  public setDipSwitches(next: DipState): void {
    this.dips = { ...next };
    this.applyModState();
  }

  public setPerfFx(fx: PerfFxId | null): void {
    if (this.activePerfFx === fx) return;
    this.activePerfFx = fx;
    this.applyModState();
  }

  private applyModState(): void {
    if (!this.ctx || !this.masterFilter) return;
    const t = this.ctx.currentTime;
    const fx = this.activePerfFx;

    // Master filter cutoff & Q
    let hz = 420 * Math.pow(42, this.toneNorm);
    let q = 0.85;
    if (this.powerMode === 'dying') hz = Math.min(hz, 2400);
    if (this.dips.slow) hz = Math.min(hz, 5200);
    if (fx === 'drop') hz = 920;
    if (fx === 'sweep') {
      q = 6.2;
      this.masterFilter.Q.setTargetAtTime(q, t, 0.04);
      this.masterFilter.frequency.cancelScheduledValues(t);
      this.masterFilter.frequency.setValueAtTime(320, t);
      this.masterFilter.frequency.exponentialRampToValueAtTime(9800, t + 1.1);
    } else {
      this.masterFilter.Q.setTargetAtTime(q, t, 0.04);
      this.masterFilter.frequency.setTargetAtTime(Math.max(180, Math.min(18500, hz)), t, 0.03);
    }

    // Crush blend (DIP crush OR momentary perf_crush)
    const crushOn = this.dips.crush || fx === 'crush';
    this.crushDryGain?.gain.setTargetAtTime(crushOn ? 0.1 : 1.0, t, 0.015);
    this.crushWetGain?.gain.setTargetAtTime(crushOn ? 0.92 : 0.0, t, 0.015);

    // Tape Stop Doppler brake
    if (this.tapeDelay) {
      if (fx === 'stop') {
        this.tapeDelay.delayTime.cancelScheduledValues(t);
        this.tapeDelay.delayTime.setValueAtTime(this.tapeDelay.delayTime.value, t);
        this.tapeDelay.delayTime.linearRampToValueAtTime(0.38, t + 0.42);
        this.masterGain?.gain.setTargetAtTime(this.isMuted ? 0 : 0.12, t + 0.34, 0.06);
      } else {
        this.tapeDelay.delayTime.cancelScheduledValues(t);
        this.tapeDelay.delayTime.setTargetAtTime(0.0, t, 0.02);
        this.masterGain?.gain.setTargetAtTime(this.isMuted ? 0 : 0.9, t, 0.025);
      }
    }

    // Stutter 1/16 repeat
    if (this.stutterDelay && this.stutterFb && this.stutterDry && this.stutterWet) {
      if (fx === 'stutter') {
        const dt = Math.max(0.045, Math.min(0.24, this.getStepSec() * 0.5));
        this.stutterDelay.delayTime.setValueAtTime(dt, t);
        this.stutterFb.gain.setTargetAtTime(0.92, t, 0.01);
        this.stutterDry.gain.setTargetAtTime(0.0, t, 0.01);
        this.stutterWet.gain.setTargetAtTime(1.0, t, 0.01);
      } else {
        this.stutterFb.gain.setTargetAtTime(0.0, t, 0.015);
        this.stutterDry.gain.setTargetAtTime(1.0, t, 0.015);
        this.stutterWet.gain.setTargetAtTime(0.0, t, 0.015);
      }
    }

    // Space echo dub throw / slow-reverb lushness
    const dubOn = fx === 'dub';
    const slowLush = this.dips.slow;
    this.shimmerFbL?.gain.setTargetAtTime(dubOn ? 0.78 : slowLush ? 0.52 : 0.24, t, 0.04);
    this.shimmerFbR?.gain.setTargetAtTime(dubOn ? 0.78 : slowLush ? 0.52 : 0.24, t, 0.04);
    this.shimmerWetGain?.gain.setTargetAtTime(dubOn ? 0.58 : slowLush ? 0.36 : 0.2, t, 0.04);
  }

  public setBpm(bpm: number): void {
    this.bpmOverride = Math.max(55, Math.min(220, bpm));
    if (this.cart) {
      this.cart.bpm = Math.round(this.bpmOverride);
      this.rebuildIndex();
    }
  }

  public getEffectiveBpm(): number {
    let base = this.bpmOverride ?? this.cart?.bpm ?? 120;
    if (this.powerMode === 'dying') base *= 0.78;
    else if (this.powerMode === 'turbo9v') base *= 1.28;
    if (this.dips.hyper) base *= 1.25;
    if (this.dips.slow) base *= 0.78;
    return Math.max(40, Math.min(260, base));
  }

  private getEffectivePitchOffset(): number {
    let off = this.pitchShift;
    if (this.powerMode === 'dying') off -= 3;
    else if (this.powerMode === 'turbo9v') off += 2;
    if (this.dips.slow) off -= 2;
    if (this.activePerfFx === 'drop') off -= 12;
    return off;
  }

  public getStepSec(): number {
    const bpm = this.getEffectiveBpm();
    const spb = this.cart?.spb || 4;
    return 60.0 / (bpm * spb);
  }

  public loadCartridge(cart: Cartridge, resetOverrides = true): void {
    const isNewCart = this.loadedCartRef !== cart;
    this.cart = cart;
    this.loadedCartRef = cart;
    if (resetOverrides || isNewCart) {
      this.playSessionId++;
      this.releaseAllGates();
      this.bpmOverride = cart.bpm;
      this.toneNorm = 0.88;
      this.decayScale = 1.0;
      this.pitchShift = 0;
      this.activePerfFx = null;
      this.voiceMuted = [false, false, false, false];
      this.voiceTakeoverUntil = [0, 0, 0, 0];
      this.undoStack = [];
      this.stopRecording(false);
      this.currentStep = 0;
      this.applyModState();
    }
    this.rebuildIndex();
    // Initialize smart musical context from the first notes of the song
    const firstMel = this.extracted.notes.find((n) => n.voice === 0);
    const firstBass = this.extracted.notes.find((n) => n.voice === 1);
    if (firstMel) this.lastMelodyMidi = firstMel.note;
    if (firstBass) this.lastBassMidi = firstBass.note;
  }

  public isSameCartridge(cart: Cartridge): boolean {
    return this.loadedCartRef === cart;
  }

  public rebuildIndex(): void {
    if (!this.cart) return;
    this.extracted = extractNotesFromCartridge(this.cart);
    const grid: StepSlot[] = [];
    for (let si = 0; si < this.cart.s.length; si++) {
      const patIdx = this.cart.s[si];
      const pat = this.cart.p[patIdx];
      let len = 0;
      if (pat) {
        for (let v = 0; v < pat.length; v++) {
          if (pat[v] && pat[v].length > len) len = pat[v].length;
        }
      }
      for (let st = 0; st < len; st++) {
        grid.push({ seqIdx: si, patIdx, localStep: st });
      }
    }
    this.stepGrid = grid;
    if (grid.length > 0 && this.currentStep >= grid.length) {
      this.currentStep = 0;
    }
  }

  public getExtracted(): ExtractedSong {
    return this.extracted;
  }

  public getCurrentPatternInfo(): {
    patIdx: number;
    localStep: number;
    beatPhase: number;
    lastBassMidi: number;
    lastMelodyMidi: number;
  } {
    const total = Math.max(1, this.stepGrid.length);
    const stepSec = this.getStepSec();
    let stepIdx = this.currentStep % total;
    let beatPhase = 0;
    if (this.isPlaying && this.ctx) {
      const stepsBack = (this.nextStepTime - this.ctx.currentTime) / Math.max(0.01, stepSec);
      const exactStep = (((this.currentStep - stepsBack) % total) + total) % total;
      stepIdx = Math.floor(exactStep) % total;
      const spb = this.cart?.spb || 4;
      beatPhase = exactStep / spb;
    }
    const slot = this.stepGrid[stepIdx] || { patIdx: 0, localStep: 0 };
    return {
      patIdx: slot.patIdx,
      localStep: slot.localStep,
      beatPhase,
      lastBassMidi: this.lastBassMidi,
      lastMelodyMidi: this.lastMelodyMidi
    };
  }

  public getProgress(): { time: number; duration: number; progress: number; step: number } {
    const total = Math.max(1, this.stepGrid.length);
    const stepSec = this.getStepSec();
    const duration = total * stepSec;
    if (!this.isPlaying || !this.ctx) {
      const t = (this.currentStep % total) * stepSec;
      return { time: t, duration, progress: t / duration, step: this.currentStep % total };
    }
    const stepsBack = (this.nextStepTime - this.ctx.currentTime) / Math.max(0.01, stepSec);
    const exactStep = (((this.currentStep - stepsBack) % total) + total) % total;
    const t = exactStep * stepSec;
    return {
      time: t,
      duration,
      progress: Math.max(0, Math.min(1, t / duration)),
      step: Math.floor(exactStep) % total
    };
  }

  public async play(fromStep?: number): Promise<void> {
    await this.unlock();
    if (!this.cart || !this.stepGrid.length) return;
    if (this.isPlaying) return;
    if (fromStep !== undefined) this.currentStep = fromStep % this.stepGrid.length;
    this.playSessionId++;
    this.isPlaying = true;
    this.foley.isMusicPlaying = true;
    this.nextStepTime = this.ctx!.currentTime + 0.03;
    this.lastScheduledTime = this.nextStepTime;
    this.lastScheduledStep = this.currentStep;
    this.timerId = window.setInterval(() => this.schedulerTick(), 22);
  }

  public pause(): void {
    this.playSessionId++;
    this.isPlaying = false;
    this.foley.isMusicPlaying = false;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.recState !== 'idle') {
      // Commit recorded notes on STOP so URL/QR/UI never desync!
      this.stopRecording(true);
    }
    this.releaseAllGates();
  }

  public stop(): void {
    this.pause();
    this.currentStep = 0;
  }

  public releaseAllGates(): void {
    for (const gate of this.activeGates.values()) {
      gate.stopAt();
    }
    this.activeGates.clear();
    this.activeMidiSet.clear();
    this.liveVoiceGateIds = [[], [], [], []];
    for (let v = 0; v < 4; v++) {
      this.activeSeqVoiceGates[v]?.stopAt();
      this.activeSeqVoiceGates[v] = null;
    }
    this.openHatGate?.stopAt();
    this.openHatGate = null;
    this.emitActiveNotes();
  }

  private schedulerTick(): void {
    if (!this.isPlaying || !this.ctx || !this.cart || !this.stepGrid.length) return;
    const lookahead = 0.1;
    while (this.nextStepTime < this.ctx.currentTime + lookahead) {
      this.scheduleStep(this.currentStep, this.nextStepTime);
      const stepSec = this.getStepSec();
      this.lastScheduledStep = this.currentStep;
      this.lastScheduledTime = this.nextStepTime;
      this.nextStepTime += stepSec;
      this.currentStep = (this.currentStep + 1) % this.stepGrid.length;
    }
  }

  private scheduleStep(globalStep: number, when: number): void {
    if (!this.cart || !this.stepGrid.length || !this.ctx) return;
    const total = this.stepGrid.length;
    const loc = this.stepGrid[globalStep % total];
    const pat = this.cart.p[loc.patIdx];
    if (!pat) return;

    const spb = this.cart.spb || 4;
    const stepSec = this.getStepSec();
    const session = this.playSessionId;

    // Bar-synced count-in when already playing!
    if (this.recState === 'count-in' && this.pendingCountInBeats > 0 && loc.localStep % spb === 0) {
      const accent = this.pendingCountInBeats === 4 || loc.localStep === 0;
      this.foley.playMetronomeClick(accent);
      const beatsLeft = this.pendingCountInBeats;
      this.pendingCountInBeats--;
      const delayMs = Math.max(0, (when - this.ctx.currentTime) * 1000);
      window.setTimeout(() => {
        if (session !== this.playSessionId) return;
        this.callbacks.onCountIn?.(beatsLeft);
        if (this.pendingCountInBeats === 0 && this.recState === 'count-in') {
          this.armRecording();
        }
      }, delayMs);
    }

    for (let v = 0; v < 4; v++) {
      // Clear anti-flam marker after scheduler passes the recorded step
      const recKey = `${v}:${globalStep % total}`;
      if (this.recentlyRecordedSteps.has(recKey)) {
        this.recentlyRecordedSteps.delete(recKey);
        continue;
      }

      if (this.voiceMuted[v]) continue;

      // Smart Junior Mode Voice Takeover: skip automated voice while jamming,
      // and resume cleanly on next bar downbeat (`localStep === 0`) after grace window!
      if (when < this.voiceTakeoverUntil[v]) continue;
      if (this.voiceTakeoverUntil[v] > 0 && loc.localStep === 0) {
        this.voiceTakeoverUntil[v] = 0;
      } else if (this.voiceTakeoverUntil[v] > 0) {
        continue;
      }

      const ch = pat[v];
      if (!ch) continue;
      const midi = ch[loc.localStep] ?? 0;
      if (midi > 0) {
        if (v === 1) this.lastBassMidi = midi;
        if (v === 0) this.lastMelodyMidi = midi;

        let tieCount = 1;
        for (let k = 1; k < total; k++) {
          const nextLoc = this.stepGrid[(globalStep + k) % total];
          const nextCh = this.cart.p[nextLoc.patIdx]?.[v];
          if (nextCh && nextCh[nextLoc.localStep] === -1) tieCount++;
          else break;
        }
        const holdDur = tieCount > 1 ? tieCount * stepSec : undefined;
        const gate = this.triggerSynthVoice(v, midi, when, holdDur, false);
        if (gate) this.activeSeqVoiceGates[v] = gate;

        const delayMs = Math.max(0, (when - this.ctx.currentTime) * 1000);
        const noteCopy = midi;
        window.setTimeout(() => {
          if (!this.isPlaying || session !== this.playSessionId) return;
          this.voiceEnergy[v] = 1.0;
          this.callbacks.onNoteEvent?.({ voice: v, note: noteCopy, live: false });
        }, delayMs);
      }
    }
  }

  /**
   * Real-time hold-to-sustain note trigger with stuck-note protection,
   * Junior Mode smart voice takeover, monophonic V0 legato, and audible-playhead recording!
   */
  public noteOn(voice: number, midi: number, gateId: string, recordLive = true, velocityScale = 1.0): void {
    this.pendingCancelledGates.delete(gateId);
    const startNow = (ctx: AudioContext) => {
      if (this.pendingCancelledGates.has(gateId)) {
        this.pendingCancelledGates.delete(gateId);
        return;
      }
      // Clean previous gate using same ID
      if (this.activeGates.has(gateId)) {
        this.activeGates.get(gateId)!.stopAt();
        this.activeGates.delete(gateId);
      }

      // Monophonic legato on live Voice 0 (clean rapid synth playing)
      if (voice === 0) {
        for (const prevId of this.liveVoiceGateIds[0]) {
          if (prevId !== gateId && this.activeGates.has(prevId)) {
            this.activeGates.get(prevId)!.stopAt();
            this.activeGates.delete(prevId);
            this.activeMidiSet.delete(prevId);
          }
        }
        this.liveVoiceGateIds[0] = [gateId];
        this.lastMelodyMidi = midi;
      } else if (voice === 2) {
        // Cap live Voice 2 harmony polyphony at 4 to prevent mud
        const list = this.liveVoiceGateIds[2];
        while (list.length >= 4) {
          const oldId = list.shift()!;
          this.activeGates.get(oldId)?.stopAt();
          this.activeGates.delete(oldId);
          this.activeMidiSet.delete(oldId);
        }
        list.push(gateId);
      } else if (voice === 1) {
        this.lastBassMidi = midi;
      }

      const now = ctx.currentTime;

      // Smart voice takeover when jamming live over playing track (V0 melody / V2 harmony)
      if (this.isPlaying && (voice === 0 || voice === 2)) {
        const spb = this.cart?.spb || 4;
        this.voiceTakeoverUntil[voice] = now + Math.max(1.8, this.getStepSec() * spb * 4);
        this.activeSeqVoiceGates[voice]?.stopAt(now);
        this.activeSeqVoiceGates[voice] = null;
      }

      const gate = this.triggerSynthVoice(voice, midi, now, undefined, true, velocityScale);
      if (gate) {
        this.activeGates.set(gateId, gate);
        this.activeMidiSet.set(gateId, midi);
        this.emitActiveNotes();
      }
      this.voiceEnergy[voice] = 1.0;
      this.callbacks.onNoteEvent?.({ voice, note: midi, live: true });

      // Record live note onset at exact AUDIBLE playhead step (no +100ms lookahead delay!)
      if (recordLive && this.recState === 'recording' && this.stepGrid.length > 0) {
        const total = this.stepGrid.length;
        const stepSec = this.getStepSec();
        const elapsedSinceSched = (now - this.lastScheduledTime) / Math.max(0.01, stepSec);
        const audibleFloat = (((this.lastScheduledStep + elapsedSinceSched) % total) + total) % total;
        const startStep = Math.round(audibleFloat) % total;
        this.activeRecHolds.set(gateId, { voice, midi, startStep, startTime: now });
        this.clearOrphanTiesAfter(voice, startStep);
        this.writeStepValueCoW(voice, startStep, midi);
        this.recentlyRecordedSteps.add(`${voice}:${startStep}`);
        this.recNotesWritten++;
      }
    };

    if (this.ctx && this.ctx.state === 'running') {
      startNow(this.ctx);
    } else {
      this.unlock().then(startNow).catch(() => {});
    }
  }

  public noteOff(gateId: string): void {
    if (!this.activeGates.has(gateId)) {
      this.pendingCancelledGates.add(gateId);
    } else {
      const gate = this.activeGates.get(gateId)!;
      gate.stopAt();
      this.activeGates.delete(gateId);
      this.activeMidiSet.delete(gateId);
      this.liveVoiceGateIds[gate.voice] = this.liveVoiceGateIds[gate.voice].filter((x) => x !== gateId);
      this.emitActiveNotes();
    }

    const recHold = this.activeRecHolds.get(gateId);
    if (recHold && this.ctx && this.stepGrid.length > 0 && this.cart) {
      const inst = this.cart.i[recHold.voice];
      const isPerc = inst && inst[1] < 0;
      if (!isPerc) {
        const heldSec = this.ctx.currentTime - recHold.startTime;
        const stepLen = Math.max(1, Math.min(16, Math.round(heldSec / this.getStepSec())));
        for (let k = 1; k < stepLen; k++) {
          const sIdx = (recHold.startStep + k) % this.stepGrid.length;
          const loc = this.stepGrid[sIdx];
          const cur = this.cart.p[loc.patIdx]?.[recHold.voice]?.[loc.localStep] ?? 0;
          if (cur === 0) {
            this.writeStepValueCoW(recHold.voice, sIdx, -1);
          } else {
            break;
          }
        }
      }
      this.activeRecHolds.delete(gateId);
    }
  }

  private emitActiveNotes(): void {
    this.callbacks.onActiveNotesChanged?.(Array.from(this.activeMidiSet.values()));
  }

  /* =========================================================================
     MULTI-KIT PERCUSSION + WARM ZzFXM+ SYNTHESIS
     ========================================================================= */
  private triggerSidechainDuck(when: number): void {
    if (!this.duckBus || !this.ctx) return;
    this.duckBus.gain.cancelScheduledValues(when);
    this.duckBus.gain.setValueAtTime(0.72, when);
    this.duckBus.gain.setTargetAtTime(1.0, when + 0.018, 0.055);
  }

  private triggerDrumMultiKit(midi: number, legacyFreq: number, when: number, vol: number, bus: GainNode): ActiveGate | null {
    const ctx = this.ctx!;
    // Resolve legacy midi === 60 into authentic kick / snare / hat by frequency
    let drumType: 'kick' | 'snare' | 'clap' | 'hatC' | 'hatO' | 'cowbell' = 'hatC';
    if (midi === 36) drumType = 'kick';
    else if (midi === 38) drumType = 'snare';
    else if (midi === 39) drumType = 'clap';
    else if (midi === 42) drumType = 'hatC';
    else if (midi === 46) drumType = 'hatO';
    else if (midi === 56) drumType = 'cowbell';
    else if (legacyFreq < 220) drumType = 'kick';
    else if (legacyFreq < 2600) drumType = 'snare';
    else drumType = 'hatC';

    const nodes: AudioScheduledSourceNode[] = [];
    const env = ctx.createGain();
    env.connect(bus);

    if (drumType === 'kick') {
      this.triggerSidechainDuck(when);
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(165, when);
      osc.frequency.exponentialRampToValueAtTime(48, when + 0.042);
      osc.frequency.exponentialRampToValueAtTime(38, when + 0.21);

      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(Math.min(1.0, vol * 1.6), when + 0.003);
      env.gain.exponentialRampToValueAtTime(0.0001, when + 0.24);
      osc.connect(env);
      osc.start(when);
      osc.stop(when + 0.26);
      nodes.push(osc);

      // 4ms transient beater click so kick cuts through phone speakers!
      if (this.noiseBuf) {
        const clk = ctx.createBufferSource();
        clk.buffer = this.noiseBuf;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 2400;
        const cg = ctx.createGain();
        cg.gain.setValueAtTime(vol * 0.45, when);
        cg.gain.exponentialRampToValueAtTime(0.0001, when + 0.012);
        clk.connect(hp);
        hp.connect(cg);
        cg.connect(bus);
        clk.start(when);
        clk.stop(when + 0.02);
        nodes.push(clk);
      }
    } else if (drumType === 'snare') {
      const body = ctx.createOscillator();
      body.type = 'triangle';
      body.frequency.setValueAtTime(205, when);
      body.frequency.exponentialRampToValueAtTime(118, when + 0.055);
      const bg = ctx.createGain();
      bg.gain.setValueAtTime(vol * 0.85, when);
      bg.gain.exponentialRampToValueAtTime(0.0001, when + 0.09);
      body.connect(bg);
      bg.connect(bus);
      body.start(when);
      body.stop(when + 0.11);
      nodes.push(body);

      if (this.noiseBuf) {
        const sn = ctx.createBufferSource();
        sn.buffer = this.noiseBuf;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 1650;
        env.gain.setValueAtTime(0.0001, when);
        env.gain.linearRampToValueAtTime(vol * 1.1, when + 0.002);
        env.gain.exponentialRampToValueAtTime(0.0001, when + 0.13);
        sn.connect(hp);
        hp.connect(env);
        sn.start(when);
        sn.stop(when + 0.15);
        nodes.push(sn);
      }
    } else if (drumType === 'clap') {
      if (this.noiseBuf) {
        [0, 0.011, 0.022].forEach((off, idx) => {
          const src = ctx.createBufferSource();
          src.buffer = this.noiseBuf!;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = 1280;
          bp.Q.value = 1.6;
          const cg = ctx.createGain();
          cg.gain.setValueAtTime(vol * 0.85, when + off);
          cg.gain.exponentialRampToValueAtTime(0.0001, when + off + (idx === 2 ? 0.11 : 0.014));
          src.connect(bp);
          bp.connect(cg);
          cg.connect(bus);
          src.start(when + off);
          src.stop(when + off + 0.13);
          nodes.push(src);
        });
      }
    } else if (drumType === 'cowbell') {
      // Classic 808 Phonk cowbell (540Hz + 800Hz detuned squares -> BPF 800Hz)
      const o1 = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      o1.type = 'square';
      o2.type = 'square';
      o1.frequency.setValueAtTime(540, when);
      o2.frequency.setValueAtTime(800, when);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 820;
      bp.Q.value = 2.8;
      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(vol * 1.1, when + 0.002);
      env.gain.exponentialRampToValueAtTime(0.0001, when + 0.18);
      o1.connect(bp);
      o2.connect(bp);
      bp.connect(env);
      o1.start(when);
      o2.start(when);
      o1.stop(when + 0.2);
      o2.stop(when + 0.2);
      nodes.push(o1, o2);
    } else {
      // Closed (42) / Open (46) metallic hi-hat cluster
      const isOpen = drumType === 'hatO';
      if (!isOpen && this.openHatGate) {
        this.openHatGate.stopAt(when);
        this.openHatGate = null;
      }
      const dur = isOpen ? 0.25 : 0.048;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 6800;
      hp.connect(env);

      [420, 420 * 1.447, 420 * 1.617].forEach((f) => {
        const o = ctx.createOscillator();
        o.type = 'square';
        o.frequency.value = f * 2;
        const g = ctx.createGain();
        g.gain.value = 0.28;
        o.connect(g);
        g.connect(hp);
        o.start(when);
        o.stop(when + dur + 0.02);
        nodes.push(o);
      });
      if (this.noiseBuf) {
        const ns = ctx.createBufferSource();
        ns.buffer = this.noiseBuf;
        const ng = ctx.createGain();
        ng.gain.value = 0.55;
        ns.connect(ng);
        ng.connect(hp);
        ns.start(when);
        ns.stop(when + dur + 0.02);
        nodes.push(ns);
      }

      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(vol * 0.65, when + 0.002);
      env.gain.exponentialRampToValueAtTime(0.0001, when + dur);

      if (isOpen) {
        const gate: ActiveGate = {
          voice: 3,
          midi,
          live: false,
          stopAt: (relTime) => {
            const rt = Math.max(ctx.currentTime, relTime ?? ctx.currentTime);
            env.gain.cancelScheduledValues(rt);
            env.gain.setTargetAtTime(0.0001, rt, 0.012);
          }
        };
        this.openHatGate = gate;
        return gate;
      }
    }

    window.setTimeout(() => {
      try {
        env.disconnect();
      } catch {
        // ignore
      }
    }, 350);
    return null;
  }

  private triggerSynthVoice(
    voice: number,
    midi: number,
    when: number,
    scheduledHoldSec?: number,
    isLiveGate = false,
    velocityScale = 1.0
  ): ActiveGate | null {
    if (!this.ctx || !this.cart || !this.voiceBuses.length) return null;
    const p = this.cart.i[voice] || this.cart.i[0];
    if (!p) return null;

    const ctx = this.ctx;
    const safeBus = this.voiceBuses[Math.max(0, Math.min(3, voice))];
    const vol = Math.min(1.0, Math.max(0.05, (p[0] ?? 0.8) * 0.42 * velocityScale));
    const isPerc = (p[1] ?? 220) < 0;

    if (isPerc) {
      return this.triggerDrumMultiKit(midi, Math.abs(p[1]), when, vol, safeBus);
    }

    const pitchOff = this.getEffectivePitchOffset();
    const baseFreq = midiToFreq(Math.max(12, Math.min(108, midi + pitchOff)));
    const att = Math.max(0.002, p[2] ?? 0.005);
    const dec = Math.max(0.012, p[12] ?? 0.04);
    const baseSus = Math.max(0.015, p[3] ?? 0.08);
    const baseRel = Math.max(0.028, p[4] ?? 0.16);
    const shape = p[5] ?? 0;
    const curve = p[6] ?? 1.0;
    const slide = p[7] ?? 0;
    const noiseMix = Math.max(0, Math.min(1, p[8] ?? 0));
    const modHz = p[9] ?? 0;
    const susVol = Math.max(0.1, Math.min(1, p[11] ?? 0.68));
    const decayMult = this.decayScale;
    const susLevel = Math.max(0.0001, vol * susVol);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(vol, when + att);
    env.gain.linearRampToValueAtTime(susLevel, when + att + dec);

    // Optional stereo pitch panning for V0 & V2 (matching PoC spaciousness!)
    let voiceOut: AudioNode = env;
    if ((voice === 0 || voice === 2) && typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      const spread = voice === 0 ? ((midi % 12) / 11 - 0.5) * 0.45 : (((midi + 5) % 12) / 11 - 0.5) * 0.6;
      panner.pan.value = Math.max(-0.7, Math.min(0.7, spread));
      env.connect(panner);
      panner.connect(safeBus);
      voiceOut = panner;
    } else {
      env.connect(safeBus);
    }

    // Per-voice dynamic lowpass pluck envelope for saw (2) & square (3) warmth!
    let oscDest: AudioNode = env;
    if (shape === 2 || shape === 3) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.value = shape === 2 ? 1.8 : 1.1;
      const peakCut = Math.min(12000, Math.max(400, baseFreq * 7.5));
      const settleCut = Math.min(4800, Math.max(260, baseFreq * 2.35));
      lp.frequency.setValueAtTime(peakCut, when);
      lp.frequency.exponentialRampToValueAtTime(settleCut, when + att + dec * 2.5);
      lp.connect(env);
      oscDest = lp;
    }

    // Optional p[6] curve drive shaper when curve > 1.05
    if (curve > 1.05) {
      const ws = ctx.createWaveShaper();
      ws.curve = curve > 1.25 ? this.warmthCurve : this.linearCurve;
      ws.connect(oscDest);
      oscDest = ws;
    }

    const stopNodes: AudioScheduledSourceNode[] = [];

    const osc = ctx.createOscillator();
    osc.type = shape === 0 ? 'sine' : shape === 1 ? 'triangle' : shape === 2 ? 'sawtooth' : shape === 3 ? 'square' : 'sine';
    osc.frequency.setValueAtTime(Math.max(24, baseFreq), when);
    if (slide !== 0) {
      const endFreq = Math.max(24, Math.min(12000, baseFreq + slide * 18));
      osc.frequency.exponentialRampToValueAtTime(endFreq, when + Math.min(0.25, att + dec + baseSus));
    }

    // Honor p[9] vibrato modulation if present
    if (modHz > 0.2) {
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = Math.min(18, modHz);
      const lfoG = ctx.createGain();
      lfoG.gain.value = 14;
      lfo.connect(lfoG);
      lfoG.connect(osc.detune);
      lfo.start(when);
      stopNodes.push(lfo);
    }

    const oscGain = ctx.createGain();
    oscGain.gain.value = 1 - noiseMix * 0.65;
    osc.connect(oscGain);
    oscGain.connect(oscDest);
    osc.start(when);
    stopNodes.push(osc);

    // Subtle unison warmth on V0 saw/triangle leads
    if (voice === 0 && (shape === 2 || shape === 1)) {
      const uni = ctx.createOscillator();
      uni.type = osc.type;
      uni.frequency.setValueAtTime(Math.max(24, baseFreq), when);
      uni.detune.value = 7;
      const ug = ctx.createGain();
      ug.gain.value = 0.28;
      uni.connect(ug);
      ug.connect(oscDest);
      uni.start(when);
      stopNodes.push(uni);
    }

    // Metallic FM bell harmonic shimmer for shape === 4
    if (shape === 4) {
      const mod = ctx.createOscillator();
      mod.type = 'sine';
      mod.frequency.setValueAtTime(baseFreq * 2.756, when);
      const modGain = ctx.createGain();
      modGain.gain.setValueAtTime(baseFreq * 0.55, when);
      modGain.gain.exponentialRampToValueAtTime(0.001, when + 0.14 * decayMult);
      mod.connect(modGain);
      modGain.connect(osc.frequency);
      mod.start(when);
      stopNodes.push(mod);

      const over = ctx.createOscillator();
      over.type = 'sine';
      over.frequency.setValueAtTime(baseFreq * 2.0, when);
      const overG = ctx.createGain();
      overG.gain.setValueAtTime(0.26, when);
      overG.gain.exponentialRampToValueAtTime(0.001, when + 0.28 * decayMult);
      over.connect(overG);
      overG.connect(oscDest);
      over.start(when);
      stopNodes.push(over);
    }

    if (noiseMix > 0.02 && this.noiseBuf) {
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = this.noiseBuf;
      nSrc.loop = true;
      const nFlt = ctx.createBiquadFilter();
      nFlt.type = 'highpass';
      nFlt.frequency.setValueAtTime(2800, when);
      const nGain = ctx.createGain();
      nGain.gain.value = noiseMix * 0.35;
      nSrc.connect(nFlt);
      nFlt.connect(nGain);
      nGain.connect(oscDest);
      nSrc.start(when);
      stopNodes.push(nSrc);
    }

    let released = false;
    const stopAt = (relTime?: number) => {
      if (released) return;
      released = true;
      const relDur = Math.max(0.025, baseRel * decayMult);
      const t = Math.max(when + att + 0.004, relTime ?? ctx.currentTime);
      try {
        if (isLiveGate) {
          if (typeof (env.gain as unknown as { cancelAndHoldAtTime?: (t: number) => void }).cancelAndHoldAtTime === 'function') {
            (env.gain as unknown as { cancelAndHoldAtTime: (t: number) => void }).cancelAndHoldAtTime(t);
          } else {
            env.gain.cancelScheduledValues(t);
            env.gain.setValueAtTime(Math.max(0.0001, susLevel), t);
          }
          env.gain.exponentialRampToValueAtTime(0.0001, t + relDur);
        } else {
          // Click-free future-scheduled release: ramp directly from known susLevel (never read env.gain.value!)
          env.gain.setValueAtTime(susLevel, t);
          env.gain.exponentialRampToValueAtTime(0.0001, t + relDur);
        }
      } catch {
        // Ignore teardown races
      }
      const end = t + relDur + 0.05;
      for (const n of stopNodes) {
        try {
          n.stop(end);
        } catch {
          // ignore
        }
      }
      window.setTimeout(() => {
        try {
          env.disconnect();
          if (voiceOut !== env) voiceOut.disconnect();
        } catch {
          // ignore
        }
      }, Math.max(80, (end - ctx.currentTime) * 1000 + 80));
    };

    if (scheduledHoldSec !== undefined) {
      stopAt(when + Math.max(baseSus, scheduledHoldSec - 0.015));
    } else if (!isLiveGate) {
      stopAt(when + att + dec + baseSus);
    }

    return { stopAt, voice, midi, live: isLiveGate };
  }

  /* =========================================================================
     BAR-SYNCED OVERDUB LOOPER (Copy-on-Write Isolation + URL Dedup!)
     ========================================================================= */
  private clonePatterns(p: number[][][]): number[][][] {
    return p.map((pat) => pat.map((ch) => ch.slice()));
  }

  private clearOrphanTiesAfter(voice: number, globalStep: number): void {
    if (!this.cart || !this.stepGrid.length) return;
    const total = this.stepGrid.length;
    for (let k = 1; k < total; k++) {
      const slot = this.stepGrid[(globalStep + k) % total];
      const val = this.cart.p[slot.patIdx]?.[voice]?.[slot.localStep] ?? 0;
      if (val === -1) this.writeStepValueCoW(voice, (globalStep + k) % total, 0);
      else break;
    }
  }

  private writeStepValueCoW(voice: number, globalStep: number, value: number): void {
    if (!this.cart || !this.stepGrid.length) return;
    const slot = this.stepGrid[globalStep % this.stepGrid.length];
    let patIdx = slot.patIdx;

    // Copy-on-Write: isolate shared pattern indices so overdubbing bar 5 never corrupts bar 1!
    const refCount = this.cart.s.filter((x) => x === patIdx).length;
    if (refCount > 1) {
      const cloned = this.cart.p[patIdx].map((ch) => ch.slice());
      patIdx = this.cart.p.push(cloned) - 1;
      this.cart.s[slot.seqIdx] = patIdx;
      for (const gs of this.stepGrid) {
        if (gs.seqIdx === slot.seqIdx) gs.patIdx = patIdx;
      }
    }

    const pat = this.cart.p[patIdx];
    if (!pat || !pat[voice]) return;
    pat[voice][slot.localStep] = value;
  }

  /** Deduplicates identical patterns and prunes unreferenced ones to keep `#v1.` golf-tiny! */
  private deduplicatePatterns(): void {
    if (!this.cart) return;
    const sigToNewIdx = new Map<string, number>();
    const newP: number[][][] = [];
    const newS: number[] = [];
    for (const oldIdx of this.cart.s) {
      const pat = this.cart.p[oldIdx];
      if (!pat) {
        newS.push(0);
        continue;
      }
      const sig = JSON.stringify(pat);
      let mapped = sigToNewIdx.get(sig);
      if (mapped === undefined) {
        mapped = newP.length;
        sigToNewIdx.set(sig, mapped);
        newP.push(pat);
      }
      newS.push(mapped);
    }
    if (newP.length > 0) {
      this.cart.p = newP;
      this.cart.s = newS;
    }
  }

  private armRecording(): void {
    if (!this.cart) return;
    if (!this.recStartSnapTaken) {
      this.undoStack.push({ p: this.clonePatterns(this.cart.p), s: this.cart.s.slice() });
      if (this.undoStack.length > 20) this.undoStack.shift();
      this.recStartSnapTaken = true;
    }
    this.recNotesWritten = 0;
    this.recentlyRecordedSteps.clear();
    this.recState = 'recording';
    this.callbacks.onCountIn?.(0);
    this.callbacks.onRecState?.('recording');
  }

  public async toggleRecord(): Promise<void> {
    if (this.recState === 'idle') {
      await this.startRecording();
    } else {
      this.stopRecording(true);
    }
  }

  public async startRecording(): Promise<void> {
    if (!this.cart || !this.stepGrid.length) return;
    await this.unlock();

    if (this.isPlaying) {
      // Bar-synced count-in driven inside schedulerTick!
      const spb = this.cart.spb || 4;
      this.recState = 'count-in';
      this.pendingCountInBeats = Math.max(2, Math.min(4, spb));
      this.callbacks.onRecState?.('count-in');
      this.callbacks.onCountIn?.(this.pendingCountInBeats);
      return;
    }

    // Stopped: crisp 4-beat count-in, then start beat 1 cleanly
    this.recState = 'count-in';
    this.callbacks.onRecState?.('count-in');
    let beatsLeft = 4;
    this.callbacks.onCountIn?.(beatsLeft);
    this.foley.playMetronomeClick(true);
    const beatMs = (60 / this.getEffectiveBpm()) * 1000;
    if (this.countInTimer !== null) clearInterval(this.countInTimer);
    this.countInTimer = window.setInterval(async () => {
      beatsLeft--;
      if (beatsLeft > 0) {
        this.foley.playMetronomeClick(false);
        this.callbacks.onCountIn?.(beatsLeft);
      } else {
        if (this.countInTimer !== null) {
          clearInterval(this.countInTimer);
          this.countInTimer = null;
        }
        this.armRecording();
        await this.play(0);
      }
    }, beatMs);
  }

  public stopRecording(commit = true): void {
    if (this.countInTimer !== null) {
      clearInterval(this.countInTimer);
      this.countInTimer = null;
    }
    this.pendingCountInBeats = 0;
    this.activeRecHolds.clear();
    const wasRec = this.recState === 'recording';
    this.recState = 'idle';
    this.recStartSnapTaken = false;
    this.callbacks.onCountIn?.(0);
    this.callbacks.onRecState?.('idle');

    if (wasRec) {
      if (commit && this.recNotesWritten > 0) {
        this.deduplicatePatterns();
        this.rebuildIndex();
        this.callbacks.onCartridgeMutated?.();
      } else if (this.recNotesWritten === 0 && this.undoStack.length > 0) {
        // Don't pollute undo stack with empty no-op takes
        this.undoStack.pop();
      }
      this.recNotesWritten = 0;
    }
  }

  public canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  public undo(): boolean {
    if (!this.cart || this.undoStack.length === 0) return false;
    const prev = this.undoStack.pop()!;
    this.cart.p = prev.p;
    this.cart.s = prev.s;
    this.rebuildIndex();
    this.callbacks.onCartridgeMutated?.();
    return true;
  }

  public clearVoice(voice: number): void {
    if (!this.cart) return;
    this.undoStack.push({ p: this.clonePatterns(this.cart.p), s: this.cart.s.slice() });
    if (this.undoStack.length > 20) this.undoStack.shift();
    for (const pat of this.cart.p) {
      if (pat[voice]) {
        for (let i = 0; i < pat[voice].length; i++) pat[voice][i] = 0;
      }
    }
    this.deduplicatePatterns();
    this.rebuildIndex();
    this.callbacks.onCartridgeMutated?.();
  }
}
