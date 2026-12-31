export type LayoutTuple =
  | ['arc', number, number, number, number, number, number]
  | ['row', number, number, number]
  | ['ring', number, number, number, number, number]
  | ['stairs', number, number, number, number]
  | ['grid', number, number, number, number, number]
  | ['spiral', number, number, number, number, number, number]
  | ['wave', number, number, number, number, number];

export type PhysicsTuple =
  | ['pendulum', number, number, number]
  | ['bounce', number, number, number]
  | ['spin', number, number, number, number?]
  | ['rise', number, number]
  | ['pulse', number, number];

export interface RigLayerDef {
  v: number;
  n: number;
  shape: string;
  sub?: string;
  col: 'c1' | 'c2' | 'c3';
  size?: number;
  taper?: number;
  layout: LayoutTuple;
  phys?: PhysicsTuple;
  fx?: string[];
}

export type ModuleKind = 'pad' | 'strip' | 'knob' | 'fader' | 'toggle' | 'oled';

export type CapColorToken = 'o' | 'c' | 'd' | 'g' | 'b' | 'y';

export type PerfFxId = 'stutter' | 'stop' | 'sweep' | 'drop' | 'crush' | 'dub';

export type PowerMode = 'normal' | 'dying' | 'turbo9v';

export interface DipState {
  hyper: boolean;
  slow: boolean;
  crush: boolean;
  mirror: boolean;
}

export interface DeckModule {
  /** Runtime-only identifier, stripped before encoding into #v1. / #e1. URLs */
  id?: string;
  /** Module type */
  k: ModuleKind;
  /** Grid column (0..5) */
  x: number;
  /** Grid row (0..3) */
  y: number;
  /** Width in grid cells */
  w: number;
  /** Height in grid cells */
  h: number;
  /** Bound voice index (0..3) */
  v?: number;
  /**
   * Mode:
   * - pad: 'note' | 'chord' | 'step' | 'harm' | 'perf_stutter' | 'perf_stop' | 'perf_sweep' | 'perf_drop' | 'perf_crush' | 'perf_dub'
   * - strip: 'scale'
   * - toggle: 'mute' | 'groove' | 'flip' | 'fx'
   * - knob/fader: 'bpm' | 'decay' | 'pitch' | 'tone' | 'k0' | 'k1' | 'k2' | 'k3'
   * - oled: 'scope' | 'stage' | 'meter'
   */
  m?: string;
  /** MIDI note, chord array, scale note list, or optional custom melody list */
  n?: number | number[];
  /** Short silkscreen label */
  l?: string;
  /** Cap color token */
  c?: CapColorToken;
  /** Initial normalized value (0..1) or toggle state (0 | 1) */
  val?: number;
}

export interface CinemaActor {
  /** Custom SVG path key in cart.shapes OR math primitive: 'ring'|'orb'|'line'|'arc'|'beam'|'wave' */
  s: string;
  /** Start [x, y] normalized 0..1 */
  p: [number, number];
  /** Optional end [x, y] over the scene duration */
  to?: [number, number];
  /** Start scale multiplier (default 1) */
  z?: number;
  /** Optional end scale multiplier */
  z2?: number;
  /** Start opacity 0..1 (default 1) */
  op?: number;
  /** Optional end opacity 0..1 */
  op2?: number;
  /** Start rack-focus blur in px (default 0) */
  bl?: number;
  /** Optional end rack-focus blur in px */
  bl2?: number;
  /** Start rotation in degrees */
  r?: number;
  /** Optional end rotation in degrees */
  r2?: number;
  /** Optional horizontal flip (1 = flipped) */
  fl?: number;
  /** Primary color: 'c1' | 'c2' | 'c3' | '#hex' */
  c?: string;
  /** Secondary accent color */
  c2?: string;
  /** Voice reactivity 0..3 (default 0) */
  v?: number;
  /** Procedural surface texture: 'grain'|'halftone'|'paper'|'chrome'|'water'|'chalk'|'crt' */
  mat?: string;
  /** Multi-pass SVG-style filter(s): 'glow'|'chroma'|'echo'|'duotone'|'ink'|'glass'|'neon'|'ripple'|'wake' */
  flt?: string;
  /** Motion curve / behavior: 'drift'|'emerge'|'leap'|'pulse'|'breathe'|'orbit'|'sway'|'shake'|'spin'|'ripple'|'dissolve' */
  a?: string;
  /** Motif color-shift flag (1 = smoothly shifts hue on every pattern change) */
  mc?: number;
  /** Legacy optional short callout (kept for backwards compatibility with older URLs) */
  say?: string;
}

export interface CinemaScene {
  /** Scene start progress 0..1 */
  t: number;
  /** Optional legacy env key */
  env?: string;
  /** Camera move: 'static'|'pan_r'|'pan_l'|'pan_u'|'pan_d'|'zoom_in'|'zoom_out'|'orbit'|'dolly'|'handheld'|'tilt_beat'|'shake' */
  cam?: string;
  /** Transition into scene: 'cut'|'fade'|'flash'|'wipe'|'iris'|'glitch'|'smoke_wipe' */
  tr?: string;
  /** Film grade / grain: 'clean'|'grain'|'vhs'|'noir'|'cinema'|'8bit'|'riso'|'crt'|'bleach'|'warm'|'cold' */
  gr?: string;
  /** Legacy alias for gr */
  fx?: string;
  /** Minimal poetic caption / title (<= 28 chars) */
  txt?: string;
  /** Subtle subtitle (<= 34 chars) */
  sub?: string;
  /** Text style: 'title'|'sub'|'poster'|'hud' */
  ts?: string;
  /** Ambient atmosphere: 'smoke'|'mist'|'rain'|'snow'|'embers'|'sparks'|'dust'|'petals'|'stars'|'ripples'|'speed'|'notes'|'hearts'|'confetti' */
  wx?: string;
  /** Cast of URL-native shapes & math primitives (up to 10 per scene) */
  cast: CinemaActor[];
}

export interface Cartridge {
  /** Title */
  t: string;
  /** Beats per minute */
  bpm: number;
  /** Steps per beat */
  spb: number;
  /** 4 ZzFXM+ instrument parameter arrays */
  i: number[][];
  /** Tracker patterns: p[patternIdx][voiceIdx][stepIdx]; >0 MIDI, 0 rest, -1 sustain/tie */
  p: number[][][];
  /** Sequence of pattern indices */
  s: number[];
  /** Color act keyframes: [progress, c1Hex, c2Hex, c3Hex] */
  acts: [number, string, string, string][];
  /** SVG path dictionary */
  shapes: Record<string, string>;
  /** Declarative 2D visual rig layers */
  rigs: RigLayerDef[];
  /** GLSL fragment shader body */
  g: string;
  /** Optional 1-byte theme ID: 0 = TE Stone Light, 1 = Pocket GT Charcoal, 2 = Signal Yellow */
  skin?: number;
  /** Optional 6x4 pegboard modular deck definition */
  deck?: DeckModule[];
  /** Optional URL-native Pocket Cinema storyboard scenes */
  mv?: CinemaScene[];
}

export interface NoteEvent {
  time: number;
  voice: number;
  note: number;
  step: number;
  durationSteps: number;
}

export interface ExtractedSong {
  notes: NoteEvent[];
  duration: number;
  stepSec: number;
  totalSteps: number;
}

export interface GolfStats {
  totalChars: number;
  audioCh: number;
  rigCh: number;
  glslCh: number;
  deckCh: number;
  overPocketCap: boolean;
}

export class WrongPassphraseError extends Error {
  constructor(message = 'Incorrect passphrase or corrupted #e1. cartridge') {
    super(message);
    this.name = 'WrongPassphraseError';
  }
}

export const GRID_COLS = 6;
export const GRID_ROWS = 4;
export const POCKET_CAP_CHARS = 2000;
export const MAX_QR_BYTES = 2953;

export const VOICE_COLORS = ['#ff5000', '#2f80ed', '#00a878', '#e5a400'] as const;
export const VOICE_NAMES = ['LEAD', 'BASS', 'HARM', 'DRUM'] as const;
export const CAP_COLOR_MAP: Record<CapColorToken, { name: string; hex: string }> = {
  o: { name: 'Orange', hex: '#ff5000' },
  c: { name: 'Cream', hex: '#f4f2ec' },
  d: { name: 'Charcoal', hex: '#2a2d30' },
  g: { name: 'Mint', hex: '#14b885' },
  b: { name: 'Cobalt', hex: '#2563eb' },
  y: { name: 'Mustard', hex: '#f2b705' }
};

export const PERF_FX_MAP: Record<string, PerfFxId> = {
  perf_stutter: 'stutter',
  perf_stop: 'stop',
  perf_sweep: 'sweep',
  perf_drop: 'drop',
  perf_crush: 'crush',
  perf_dub: 'dub'
};
