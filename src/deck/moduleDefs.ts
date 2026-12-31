import type { Cartridge, DeckModule } from '../types/cartridge';
import { GRID_COLS, GRID_ROWS } from '../types/cartridge';
import { canPlaceModule } from '../codec/cartridgeCodec';

interface CachedMusicAnalysis {
  fullMelody: number[];
  barPhrases: number[][];
  scalePcs: number[];
}

const analysisCache = new WeakMap<Cartridge, CachedMusicAnalysis>();

/** Clears cached analysis after recording/editing a cartridge's patterns */
export function invalidateCartAnalysis(cart: Cartridge): void {
  analysisCache.delete(cart);
}

export function getCartMusicAnalysis(cart: Cartridge): CachedMusicAnalysis {
  const hit = analysisCache.get(cart);
  if (hit) return hit;

  const fullMelody: number[] = [];
  const barPhrases: number[][] = [];
  const pcCounts = new Map<number, number>();
  let totalNotes = 0;

  for (let pi = 0; pi < cart.p.length; pi++) {
    const pat = cart.p[pi];
    const phrase: number[] = [];
    const ch0 = pat?.[0] || [];
    for (const val of ch0) {
      if (val > 0) phrase.push(val);
    }
    if (phrase.length === 0) {
      // Fallback to chord/bass notes in this bar if V0 rests
      for (const v of [2, 1]) {
        for (const val of pat?.[v] || []) {
          if (val > 0) phrase.push(Math.min(84, val + (v === 1 ? 24 : 0)));
        }
      }
    }
    barPhrases.push(phrase.length > 0 ? phrase : [60, 64, 67]);

    for (let v = 0; v < 3; v++) {
      for (const midi of pat?.[v] || []) {
        if (midi > 0) {
          const pc = ((midi % 12) + 12) % 12;
          pcCounts.set(pc, (pcCounts.get(pc) || 0) + 1);
          totalNotes++;
        }
      }
    }
  }

  for (const patIdx of cart.s) {
    const ch = cart.p[patIdx]?.[0];
    if (!ch) continue;
    for (const val of ch) {
      if (val > 0) fullMelody.push(val);
    }
  }

  // Filter chromatic passing tones (< 8% occurrence) so Smart Harmony never hits sour notes!
  let scalePcs = Array.from(pcCounts.entries())
    .filter(([, cnt]) => totalNotes < 12 || cnt / totalNotes >= 0.08)
    .map(([pc]) => pc)
    .sort((a, b) => a - b);

  if (scalePcs.length < 5) {
    scalePcs = Array.from(pcCounts.keys()).sort((a, b) => a - b);
  }
  if (scalePcs.length < 4) {
    scalePcs = [0, 2, 4, 5, 7, 9, 11];
  }

  const out: CachedMusicAnalysis = {
    fullMelody: fullMelody.length > 0 ? fullMelody : [60, 62, 64, 67, 69, 72],
    barPhrases,
    scalePcs
  };
  analysisCache.set(cart, out);
  return out;
}

export function extractMelodySequence(cart: Cartridge, custom?: number | number[]): number[] {
  if (Array.isArray(custom) && custom.length > 0) return custom;
  return getCartMusicAnalysis(cart).fullMelody;
}

export function detectScalePitchClasses(cart: Cartridge): number[] {
  return getCartMusicAnalysis(cart).scalePcs;
}

function quantizeToScale(midi: number, scalePcs: number[]): number {
  let best = midi;
  let bestDist = 99;
  for (let d = -2; d <= 2; d++) {
    const cand = midi + d;
    const pc = ((cand % 12) + 12) % 12;
    if (scalePcs.includes(pc) && Math.abs(d) < bestDist) {
      bestDist = Math.abs(d);
      best = cand;
    }
  }
  return best;
}

/**
 * Bass-root & chord-aware Smart Harmony generator for Junior Mode:
 * - Anchors triad/7th voicings above the active bass root while rejecting minor-2nd clashes
 * - Supports rhythmic comping (repeats same crisp chord when tapped rapidly within 380ms!)
 */
export function computeSmartHarmony(
  cart: Cartridge,
  anchorMidi: number,
  pressCount: number,
  bassMidi?: number
): number[] {
  const { scalePcs } = getCartMusicAnalysis(cart);
  const rootMidi = bassMidi && bassMidi > 0 ? bassMidi + 12 : anchorMidi - 12;
  const clampedRoot = Math.max(48, Math.min(67, rootMidi));
  const rootPc = ((clampedRoot % 12) + 12) % 12;
  const rootIdx = Math.max(0, scalePcs.indexOf(rootPc));

  const scaleDegree = (offset: number, octaveAdd = 0): number => {
    const pc = scalePcs[(rootIdx + offset) % scalePcs.length];
    let note = clampedRoot - rootPc + pc + octaveAdd * 12;
    if (note < clampedRoot) note += 12;
    while (note > Math.max(66, anchorMidi - 2)) note -= 12;
    return Math.max(46, note);
  };

  const voicings: number[][] = [
    [scaleDegree(2), scaleDegree(4)],                         // Warm diatonic 3rd + 5th
    [quantizeToScale(anchorMidi - 4, scalePcs)],               // Classic 3rd below melody
    [scaleDegree(0), scaleDegree(2)],                         // Root + 3rd cozy pad
    [scaleDegree(2), scaleDegree(4), scaleDegree(6)],         // Lush 7th chord bed
    [quantizeToScale(anchorMidi - 7, scalePcs), scaleDegree(2)] // Open 5th + color tone
  ];

  const chosen = voicings[pressCount % voicings.length];
  const anchorPc = ((anchorMidi % 12) + 12) % 12;

  // Filter out harsh minor-2nd clashes against active melody pitch
  const safe = chosen.filter((n) => {
    const pcDiff = Math.abs((((n % 12) + 12) % 12) - anchorPc);
    return pcDiff !== 1 && pcDiff !== 11;
  });

  const finalNotes = Array.from(new Set(safe.length > 0 ? safe : [quantizeToScale(anchorMidi - 7, scalePcs)]));
  return finalNotes;
}

export function findFirstFreeSlot(modules: DeckModule[], w: number, h: number): { x: number; y: number } | null {
  for (let y = 0; y <= GRID_ROWS - h; y++) {
    for (let x = 0; x <= GRID_COLS - w; x++) {
      if (canPlaceModule(modules, x, y, w, h)) return { x, y };
    }
  }
  return null;
}

/**
 * Rotates a rectangular module (e.g. 1×2 V-Fader <-> 2×1 H-Fader, 2×1 <-> 1×2 Pad)
 * or cycles physical cap size on square pads (1×1 -> 2×1 -> 2×2 -> 1×1), nudging
 * inside grid bounds if needed so the user feels physical snap-on modularity.
 */
export function rotateOrCycleModule(
  modules: DeckModule[],
  mod: DeckModule
): { x: number; y: number; w: number; h: number } | null {
  const candidates: [number, number][] = [];
  if (mod.w !== mod.h) {
    candidates.push([mod.h, mod.w]);
  } else if (mod.k === 'pad') {
    if (mod.w === 1 && mod.h === 1) candidates.push([2, 1], [1, 2], [2, 2]);
    else if (mod.w === 2 && mod.h === 2) candidates.push([1, 1]);
    else candidates.push([1, 1]);
  } else if (mod.k === 'strip') {
    candidates.push(mod.w >= 4 ? [3, 1] : [4, 1]);
  } else {
    return null;
  }

  for (const [nw, nh] of candidates) {
    if (nw > GRID_COLS || nh > GRID_ROWS) continue;
    const baseX = Math.max(0, Math.min(GRID_COLS - nw, mod.x));
    const baseY = Math.max(0, Math.min(GRID_ROWS - nh, mod.y));
    if (canPlaceModule(modules, baseX, baseY, nw, nh, mod.id)) {
      return { x: baseX, y: baseY, w: nw, h: nh };
    }
    for (let y = 0; y <= GRID_ROWS - nh; y++) {
      for (let x = 0; x <= GRID_COLS - nw; x++) {
        if (canPlaceModule(modules, x, y, nw, nh, mod.id)) {
          return { x, y, w: nw, h: nh };
        }
      }
    }
  }
  return null;
}

export interface TrayItemDef {
  id: string;
  label: string;
  sizeTag: string;
  desc: string;
  template: Omit<DeckModule, 'x' | 'y' | 'id'>;
}

export const STUDIO_PARTS_TRAY: TrayItemDef[] = [
  {
    id: 'big-melody',
    label: 'BIG MELODY',
    sizeTag: '2×2',
    desc: 'Next note on tap',
    template: { k: 'pad', w: 2, h: 2, v: 0, m: 'step', l: 'MELODY', c: 'o' }
  },
  {
    id: 'big-harm',
    label: 'SMART HARM',
    sizeTag: '2×2',
    desc: 'Auto chord pad',
    template: { k: 'pad', w: 2, h: 2, v: 2, m: 'harm', l: 'HARM', c: 'g' }
  },
  {
    id: 'kick-808',
    label: '808 KICK',
    sizeTag: '1×1',
    desc: 'Punch drum pad',
    template: { k: 'pad', w: 1, h: 1, v: 3, m: 'note', n: 36, l: 'KICK', c: 'd' }
  },
  {
    id: 'key-pad',
    label: 'KEY PAD',
    sizeTag: '1×1',
    desc: 'Single note pad',
    template: { k: 'pad', w: 1, h: 1, v: 0, m: 'note', n: 60, l: 'PAD', c: 'c' }
  },
  {
    id: 'fx-stutter',
    label: 'STUTTER',
    sizeTag: '1×1',
    desc: '1/16 beat repeat',
    template: { k: 'pad', w: 1, h: 1, m: 'perf_stutter', l: 'STTR', c: 'o' }
  },
  {
    id: 'fx-stop',
    label: 'TAPE STOP',
    sizeTag: '1×1',
    desc: 'Brake slowdown',
    template: { k: 'pad', w: 1, h: 1, m: 'perf_stop', l: 'STOP', c: 'y' }
  },
  {
    id: 'fx-crush',
    label: 'BITCRUSH',
    sizeTag: '1×1',
    desc: 'Gritty lo-fi FX',
    template: { k: 'pad', w: 1, h: 1, m: 'perf_crush', l: 'CRUSH', c: 'd' }
  },
  {
    id: 'fx-dub',
    label: 'DUB ECHO',
    sizeTag: '1×1',
    desc: 'Tape delay FX',
    template: { k: 'pad', w: 1, h: 1, m: 'perf_dub', l: 'ECHO', c: 'b' }
  },
  {
    id: 'scale-strip-3',
    label: '3-KEYS',
    sizeTag: '3×1',
    desc: '3-note riff strip',
    template: { k: 'strip', w: 3, h: 1, v: 0, m: 'scale', n: [60, 64, 67], l: 'KEYS', c: 'c' }
  },
  {
    id: 'scale-strip-4',
    label: '4-KEYS',
    sizeTag: '4×1',
    desc: '4-note melody bar',
    template: { k: 'strip', w: 4, h: 1, v: 0, m: 'scale', n: [60, 64, 67, 72], l: 'KEYS', c: 'c' }
  },
  {
    id: 'rotary-knob',
    label: 'KNOB',
    sizeTag: '1×1',
    desc: 'Speed/Glow/Tail',
    template: { k: 'knob', w: 1, h: 1, m: 'k0', l: 'GLOW', val: 0.5 }
  },
  {
    id: 'fader-v',
    label: 'V-FADER',
    sizeTag: '1×2',
    desc: 'Vertical slider',
    template: { k: 'fader', w: 1, h: 2, m: 'tone', l: 'TONE', val: 0.8 }
  },
  {
    id: 'fader-h',
    label: 'H-FADER',
    sizeTag: '2×1',
    desc: 'Horizontal slider',
    template: { k: 'fader', w: 2, h: 1, m: 'tone', l: 'TONE', val: 0.8 }
  },
  {
    id: 'toggle-sw',
    label: 'SWITCH',
    sizeTag: '1×1',
    desc: 'Groove / FX bat',
    template: { k: 'toggle', w: 1, h: 1, v: 3, m: 'groove', l: 'DRUM', c: 'y', val: 1 }
  },
  {
    id: 'oled-scope',
    label: 'OLED',
    sizeTag: '2×1',
    desc: 'Live CRT scope',
    template: { k: 'oled', w: 2, h: 1, m: 'scope', l: 'SCOPE' }
  }
];
