import type { Cartridge, CinemaActor, CinemaScene } from '../types/cartridge';
import type { ActColors, RGB } from './rigRenderer';

export const PURE_PRIMITIVES: ReadonlySet<string> = new Set([
  'ring',
  'orb',
  'line',
  'arc',
  'beam',
  'wave'
]);

export interface CinemaSignal {
  /** Active pattern index from cartridge sequence (for motif color shifts) */
  patIdx: number;
  /** Instantaneous hit energy 0..1 */
  vel: number;
  /** Active melody note normalized 0..1 */
  noteNorm: number;
}

interface WakePuff {
  x: number;
  y: number;
  r: number;
  alpha: number;
  col: string;
  vx: number;
  vy: number;
}

interface RippleRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  col: string;
}

interface AtmosParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  s: number;
  p: number;
  c: number;
}

export interface CinemaState {
  lastSceneIdx: number;
  trTimer: number;
  trKind: string;
  particles: AtmosParticle[];
  lastWx: string;
  wakes: WakePuff[];
  ripples: RippleRing[];
  lastVoiceHit: [number, number, number, number];
  lastActorPos: Map<string, [number, number]>;
  pathCache: Map<string, Path2D>;
}

export function createCinemaState(): CinemaState {
  return {
    lastSceneIdx: -1,
    trTimer: 0,
    trKind: 'cut',
    particles: [],
    lastWx: '',
    wakes: [],
    ripples: [],
    lastVoiceHit: [0, 0, 0, 0],
    lastActorPos: new Map(),
    pathCache: new Map()
  };
}

/* ============================================================================
   1. COLOR, MATH & NOISE HELPERS (ZERO HARDCODED SPRITES OR SETS)
   ============================================================================ */
function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(x: number): number {
  const c = clamp(x, 0, 1);
  return c * c * (3 - 2 * c);
}

function easeOutCubic(x: number): number {
  const c = clamp(x, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

function easeInExpo(x: number): number {
  const c = clamp(x, 0, 1);
  return c === 0 ? 0 : Math.pow(2, 8 * (c - 1));
}

function hexToRgbTuple(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const f = h.length === 3 ? h.split('').map((x) => x + x).join('') : h;
  const n = parseInt(f, 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return [h, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  h = ((h % 1) + 1) % 1;
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue = (t: number) => {
    t = ((t % 1) + 1) % 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [Math.round(hue(h + 1 / 3) * 255), Math.round(hue(h) * 255), Math.round(hue(h - 1 / 3) * 255)];
}

function shiftColorMotif(rgbTuple: [number, number, number], patIdx: number, amount = 1): [number, number, number] {
  if (!amount) return rgbTuple;
  const [h, s, l] = rgbToHsl(rgbTuple[0], rgbTuple[1], rgbTuple[2]);
  const shift = ((patIdx * 0.173) % 1) * amount;
  return hslToRgb(h + shift, clamp(s * 1.05, 0, 1), l);
}

function resolveColorTuple(tok: string | undefined, act: ActColors, fallback: RGB): [number, number, number] {
  if (!tok) return [Math.round(fallback[0] * 255), Math.round(fallback[1] * 255), Math.round(fallback[2] * 255)];
  if (tok === 'c1') return [Math.round(act.c1[0] * 255), Math.round(act.c1[1] * 255), Math.round(act.c1[2] * 255)];
  if (tok === 'c2') return [Math.round(act.c2[0] * 255), Math.round(act.c2[1] * 255), Math.round(act.c2[2] * 255)];
  if (tok === 'c3') return [Math.round(act.c3[0] * 255), Math.round(act.c3[1] * 255), Math.round(act.c3[2] * 255)];
  if (tok.startsWith('#')) return hexToRgbTuple(tok);
  return [Math.round(fallback[0] * 255), Math.round(fallback[1] * 255), Math.round(fallback[2] * 255)];
}

function rgba(t: [number, number, number], a = 1): string {
  return `rgba(${t[0]},${t[1]},${t[2]},${clamp(a, 0, 1).toFixed(3)})`;
}

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/* ============================================================================
   2. CACHED 128×128 PROCEDURAL TEXTURES (NO EXTERNAL IMAGES OR SPRITES!)
   ============================================================================ */
const TEXTURE_CACHE = new Map<string, CanvasPattern | null>();

function getProceduralCanvas(mat: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  if (!g) return null;

  if (mat === 'grain') {
    const img = g.createImageData(128, 128);
    for (let i = 0; i < img.data.length; i += 4) {
      const px = (i / 4) % 128;
      const py = Math.floor(i / 4 / 128);
      const n = hash2(px, py);
      const v = n > 0.5 ? 255 : 0;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = Math.floor(Math.abs(n - 0.5) * 150);
    }
    g.putImageData(img, 0, 0);
  } else if (mat === 'halftone') {
    g.fillStyle = 'rgba(0,0,0,0.08)';
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = 'rgba(255,255,255,0.42)';
    const step = 8;
    for (let y = 0; y < 128; y += step) {
      const off = (Math.floor(y / step) % 2) * (step * 0.5);
      for (let x = -step; x < 128 + step; x += step) {
        const r = 1.6 + hash2(x, y) * 1.4;
        g.beginPath();
        g.arc(x + off, y + step * 0.5, r, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.fillStyle = 'rgba(0,0,0,0.34)';
    for (let y = 0; y < 128; y += step) {
      const off = ((Math.floor(y / step) + 1) % 2) * (step * 0.5);
      for (let x = -step; x < 128 + step; x += step) {
        g.beginPath();
        g.arc(x + off, y + step * 0.5, 1.5, 0, Math.PI * 2);
        g.fill();
      }
    }
  } else if (mat === 'paper') {
    g.fillStyle = 'rgba(248,244,234,0.16)';
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 420; i++) {
      const x = hash2(i, 1.3) * 128;
      const y = hash2(i, 7.1) * 128;
      const len = 3 + hash2(i, 3.7) * 16;
      const ang = hash2(i, 9.2) * Math.PI * 2;
      g.strokeStyle = i % 2 === 0 ? 'rgba(255,250,240,0.22)' : 'rgba(60,50,38,0.16)';
      g.lineWidth = 0.8 + hash2(i, 5.5) * 0.8;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      g.stroke();
    }
  } else if (mat === 'chrome') {
    const grad = g.createLinearGradient(0, 0, 128, 128);
    grad.addColorStop(0, 'rgba(255,255,255,0.68)');
    grad.addColorStop(0.22, 'rgba(30,36,48,0.45)');
    grad.addColorStop(0.45, 'rgba(245,250,255,0.72)');
    grad.addColorStop(0.68, 'rgba(18,24,34,0.5)');
    grad.addColorStop(1, 'rgba(255,255,255,0.55)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = 'rgba(255,255,255,0.16)';
    for (let y = 0; y < 128; y += 3) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(128, y + (hash2(y, 2) - 0.5) * 2);
      g.stroke();
    }
  } else if (mat === 'water') {
    for (let y = 0; y < 128; y += 2) {
      for (let x = 0; x < 128; x += 2) {
        const w =
          Math.sin(x * 0.14 + Math.sin(y * 0.09) * 2.2) +
          Math.cos(y * 0.17 - Math.cos(x * 0.08) * 1.9);
        const lum = Math.max(0, w * 0.5);
        g.fillStyle = `rgba(220,248,255,${(lum * 0.36).toFixed(3)})`;
        g.fillRect(x, y, 2, 2);
      }
    }
  } else if (mat === 'chalk') {
    for (let i = 0; i < 650; i++) {
      const x = hash2(i, 2.1) * 128;
      const y = hash2(i, 4.9) * 128;
      const r = 0.6 + hash2(i, 6.7) * 2.2;
      g.fillStyle = i % 3 === 0 ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.28)';
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
  } else if (mat === 'crt') {
    for (let y = 0; y < 128; y += 4) {
      g.fillStyle = 'rgba(0,0,0,0.42)';
      g.fillRect(0, y, 128, 2);
    }
    for (let x = 0; x < 128; x += 6) {
      g.fillStyle = 'rgba(255,70,70,0.11)';
      g.fillRect(x, 0, 2, 128);
      g.fillStyle = 'rgba(70,255,110,0.11)';
      g.fillRect(x + 2, 0, 2, 128);
      g.fillStyle = 'rgba(70,130,255,0.11)';
      g.fillRect(x + 4, 0, 2, 128);
    }
  } else {
    return null;
  }

  return c;
}

function getTexturePattern(ctx: CanvasRenderingContext2D, mat: string): CanvasPattern | null {
  if (TEXTURE_CACHE.has(mat)) return TEXTURE_CACHE.get(mat) ?? null;
  const c = getProceduralCanvas(mat);
  if (!c) {
    TEXTURE_CACHE.set(mat, null);
    return null;
  }
  const pat = ctx.createPattern(c, 'repeat');
  TEXTURE_CACHE.set(mat, pat);
  return pat;
}

/* ============================================================================
   3. PURE MATH PRIMITIVES & URL-NATIVE `cart.shapes` RENDERER
   ============================================================================ */
function getCachedPath(state: CinemaState, key: string, d: string): Path2D | null {
  const hit = state.pathCache.get(key);
  if (hit) return hit;
  try {
    const p = new Path2D(d);
    state.pathCache.set(key, p);
    return p;
  } catch {
    return null;
  }
}

function drawPrimitiveGeometry(
  ctx: CanvasRenderingContext2D,
  kind: string,
  t: number,
  energy: number,
  fill: boolean,
  stroke: boolean,
  strokeW: number
): void {
  if (kind === 'ring') {
    ctx.beginPath();
    ctx.arc(0, 0, 36 + energy * 8, 0, Math.PI * 2);
    ctx.lineWidth = Math.max(2.5, strokeW * 2.1 + energy * 4);
    if (stroke) ctx.stroke();
    else if (fill) ctx.stroke();
  } else if (kind === 'orb') {
    ctx.beginPath();
    ctx.arc(0, 0, 34 + energy * 6, 0, Math.PI * 2);
    if (fill) ctx.fill();
    if (stroke) ctx.stroke();
  } else if (kind === 'line') {
    ctx.beginPath();
    ctx.moveTo(-48, 0);
    ctx.lineTo(48, 0);
    ctx.lineWidth = Math.max(2, strokeW * 1.4 + energy * 3);
    ctx.stroke();
  } else if (kind === 'arc') {
    const span = Math.PI * (0.65 + energy * 0.45);
    ctx.beginPath();
    ctx.arc(0, 0, 38, -span * 0.5, span * 0.5);
    ctx.lineWidth = Math.max(3, strokeW * 2.0 + energy * 3);
    ctx.stroke();
  } else if (kind === 'beam') {
    ctx.beginPath();
    const w = 10 + energy * 10;
    ctx.moveTo(-w * 0.35, -52);
    ctx.lineTo(w * 0.35, -52);
    ctx.lineTo(w * 1.65, 52);
    ctx.lineTo(-w * 1.65, 52);
    ctx.closePath();
    if (fill) ctx.fill();
    if (stroke) ctx.stroke();
  } else if (kind === 'wave') {
    ctx.beginPath();
    const amp = 10 + energy * 18;
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const x = -50 + u * 100;
      const y = Math.sin(u * Math.PI * 4 + t * 5.0) * amp * Math.sin(u * Math.PI);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineWidth = Math.max(2.4, strokeW * 1.7 + energy * 2.2);
    ctx.stroke();
  }
}

function renderGeometryPass(
  ctx: CanvasRenderingContext2D,
  actor: CinemaActor,
  path: Path2D | null,
  t: number,
  energy: number,
  fillStyle: string | CanvasPattern | null,
  strokeStyle: string | null,
  strokeW: number
): void {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (PURE_PRIMITIVES.has(actor.s)) {
    if (fillStyle) ctx.fillStyle = fillStyle;
    if (strokeStyle) ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = strokeW;
    drawPrimitiveGeometry(ctx, actor.s, t, energy, Boolean(fillStyle), Boolean(strokeStyle), strokeW);
    return;
  }
  if (!path) return;
  if (fillStyle) {
    ctx.fillStyle = fillStyle;
    ctx.fill(path);
  }
  if (strokeStyle) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = strokeW;
    ctx.stroke(path);
  }
}

function drawTextureOverlay(
  ctx: CanvasRenderingContext2D,
  actor: CinemaActor,
  path: Path2D | null,
  t: number,
  energy: number,
  mat: string
): void {
  const pat = getTexturePattern(ctx, mat);
  if (!pat) return;
  ctx.save();
  if (mat === 'grain' || mat === 'chalk') ctx.globalCompositeOperation = 'overlay';
  else if (mat === 'chrome' || mat === 'water') ctx.globalCompositeOperation = 'screen';
  else if (mat === 'halftone' || mat === 'crt') ctx.globalCompositeOperation = 'multiply';
  else ctx.globalCompositeOperation = 'soft-light';

  ctx.globalAlpha = mat === 'chrome' ? 0.55 : mat === 'water' ? 0.62 : 0.42;
  if (PURE_PRIMITIVES.has(actor.s)) {
    if (actor.s === 'orb' || actor.s === 'beam') {
      ctx.fillStyle = pat;
      drawPrimitiveGeometry(ctx, actor.s, t, energy, true, false, 2);
    }
  } else if (path) {
    ctx.fillStyle = pat;
    ctx.fill(path);
  }
  ctx.restore();
}

/* ============================================================================
   4. MULTI-PASS FILTERS, WAKES & RIPPLES
   ============================================================================ */
function parseFilters(flt: string | undefined): Set<string> {
  const out = new Set<string>();
  if (!flt) return out;
  for (const tok of flt.split(/[\s,|]+/)) {
    const k = tok.trim().toLowerCase();
    if (k) out.add(k);
  }
  return out;
}

function renderFilteredActor(
  ctx: CanvasRenderingContext2D,
  actor: CinemaActor,
  actorKey: string,
  state: CinemaState,
  path: Path2D | null,
  W: number,
  H: number,
  t: number,
  dt: number,
  beat: number,
  localP: number,
  ve: [number, number, number, number],
  act: ActColors,
  sig: CinemaSignal,
  isCompact: boolean
): void {
  const voice = clamp(actor.v ?? 0, 0, 3);
  const energy = ve[voice] ?? 0;
  const filters = parseFilters(actor.flt);
  const anim = actor.a || 'drift';

  // Interpolated motion curve along scene progress
  let moveP = smoothstep(localP);
  if (anim === 'emerge') moveP = easeOutCubic(localP);
  else if (anim === 'leap') moveP = easeInExpo(localP);
  else if (anim === 'dissolve') moveP = smoothstep(localP);

  let x = lerp(actor.p[0], actor.to ? actor.to[0] : actor.p[0], moveP) * W;
  let y = lerp(actor.p[1], actor.to ? actor.to[1] : actor.p[1], moveP) * H;
  let sc = lerp(actor.z ?? 1, actor.z2 ?? actor.z ?? 1, moveP);
  let op = lerp(actor.op ?? 1, actor.op2 ?? actor.op ?? 1, moveP);
  let bl = lerp(actor.bl ?? 0, actor.bl2 ?? actor.bl ?? 0, moveP);
  let rotDeg = lerp(actor.r ?? 0, actor.r2 ?? actor.r ?? 0, moveP);

  // Organic behavior modifiers tied to beat & voices
  const seed = hash2(actor.p[0] * 17.3, actor.p[1] * 29.1) * 10;
  if (anim === 'drift') {
    x += Math.sin(t * 0.75 + seed) * W * 0.025;
    y += Math.cos(t * 0.58 + seed) * H * 0.022;
  } else if (anim === 'emerge') {
    const fadeIn = smoothstep(localP / 0.35);
    op *= actor.op2 !== undefined ? 1 : fadeIn;
    bl += (1 - fadeIn) * 8;
  } else if (anim === 'leap') {
    y -= Math.pow(localP, 2.1) * H * 0.08 * (0.4 + energy);
    sc *= 1 + energy * 0.14;
  } else if (anim === 'pulse') {
    sc *= 1 + energy * 0.24 + Math.sin(beat * Math.PI * 2) * 0.025;
  } else if (anim === 'breathe') {
    sc *= 1 + Math.sin(t * 1.15 + seed) * 0.08 + energy * 0.08;
    op *= 0.85 + 0.15 * Math.sin(t * 1.15 + seed);
  } else if (anim === 'orbit') {
    const rad = Math.min(W, H) * 0.055;
    x += Math.cos(t * 1.4 + seed) * rad;
    y += Math.sin(t * 1.4 + seed) * rad * 0.75;
    rotDeg += Math.sin(t * 0.9 + seed) * 14;
  } else if (anim === 'sway') {
    rotDeg += Math.sin(t * 1.6 + seed) * (8 + energy * 10);
    x += Math.sin(t * 0.9 + seed) * W * 0.018;
  } else if (anim === 'shake') {
    const j = (0.3 + energy * 1.5) * 4.5;
    x += Math.sin(t * 43 + seed) * j;
    y += Math.cos(t * 37 + seed) * j;
  } else if (anim === 'spin') {
    rotDeg += t * (42 + energy * 38);
  } else if (anim === 'dissolve') {
    const out = smoothstep(clamp((localP - 0.55) / 0.45, 0, 1));
    op *= actor.op2 !== undefined ? 1 : 1 - out;
    bl += out * 10;
    sc *= 1 + out * 0.18;
  }

  // Subtle voice micro-kick on every actor
  if (anim !== 'pulse') sc *= 1 + energy * 0.09;

  // Color + optional motif color shift on pattern change (`mc: 1`)
  let cMain = resolveColorTuple(actor.c, act, act.c2);
  let cAlt = resolveColorTuple(actor.c2, act, act.c3);
  if (actor.mc) {
    cMain = shiftColorMotif(cMain, sig.patIdx, 1);
    cAlt = shiftColorMotif(cAlt, sig.patIdx + 2, 0.85);
  }

  // Track velocity for wake smoke trails & ripple spawns
  const prev = state.lastActorPos.get(actorKey);
  const vx = prev ? (x - prev[0]) / Math.max(0.01, dt) : 0;
  const vy = prev ? (y - prev[1]) / Math.max(0.01, dt) : 0;
  const speed = Math.hypot(vx, vy);
  state.lastActorPos.set(actorKey, [x, y]);

  const baseSize = Math.min(W, H) * (isCompact ? 0.24 : 0.215) * sc;
  const unitScale = baseSize / 50;

  if (filters.has('wake') && state.wakes.length < 90 && (speed > 28 || anim === 'leap' || energy > 0.35)) {
    const chance = anim === 'leap' ? 0.9 : 0.45;
    if (Math.random() < chance) {
      state.wakes.push({
        x: x + (Math.random() - 0.5) * baseSize * 0.35,
        y: y + (Math.random() - 0.5) * baseSize * 0.35,
        r: Math.max(6, baseSize * (0.18 + Math.random() * 0.16)),
        alpha: clamp(0.28 * op + (anim === 'leap' ? 0.16 : 0), 0.06, 0.42),
        col: rgba(cAlt, 1),
        vx: -vx * 0.08 + (Math.random() - 0.5) * 22,
        vy: -vy * 0.08 + (Math.random() - 0.5) * 18 - 8
      });
    }
  }

  if (filters.has('ripple') && energy > 0.48 && t - state.lastVoiceHit[voice] > 0.22 && state.ripples.length < 24) {
    state.lastVoiceHit[voice] = t;
    state.ripples.push({
      x,
      y,
      r: Math.max(8, baseSize * 0.45),
      maxR: Math.max(48, baseSize * (2.1 + energy * 1.1)),
      alpha: clamp(0.65 * op, 0.15, 0.72),
      col: rgba(cAlt, 1)
    });
  }

  if (op <= 0.01 || baseSize <= 1) return;

  // Apply rack-focus blur safely (clamped for smooth mobile FPS)
  const useBlur = bl >= 0.6 && typeof ctx.filter === 'string';
  const blurPx = Math.min(18, bl);

  const transformToActor = (ox = 0, oy = 0, scMul = 1) => {
    ctx.translate(x + ox, y + oy);
    ctx.rotate((rotDeg * Math.PI) / 180);
    if (actor.fl) ctx.scale(-1, 1);
    ctx.scale(unitScale * scMul, unitScale * scMul);
  };

  // Multi-pass ECHO motion ghosts
  if (filters.has('echo')) {
    const stepX = -clamp(vx * 0.055, -26, 26);
    const stepY = -clamp(vy * 0.055, -26, 26);
    for (let g = 3; g >= 1; g--) {
      ctx.save();
      ctx.globalAlpha = op * (0.11 * (4 - g));
      transformToActor(stepX * g + Math.sin(t * 2 + g) * 3, stepY * g, 1 - g * 0.05);
      renderGeometryPass(ctx, actor, path, t - g * 0.08, energy, rgba(cAlt, 1), rgba(cAlt, 0.8), 2.2);
      ctx.restore();
    }
  }

  ctx.save();
  if (useBlur) ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
  ctx.globalAlpha = clamp(op, 0, 1);

  // Soft aura GLOW pass
  if (filters.has('glow')) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.shadowColor = rgba(cAlt, 0.92);
    ctx.shadowBlur = 16 + energy * 24;
    transformToActor();
    renderGeometryPass(ctx, actor, path, t, energy, rgba(cMain, 0.85), rgba(cAlt, 0.9), 2.6);
    ctx.restore();
  }

  // CHROMATIC SPLIT pass (beat-reactive RGB/c2/c3 separation)
  if (filters.has('chroma')) {
    const sep = 2.5 + energy * 7.5;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = op * 0.62;
    transformToActor(-sep, -sep * 0.25);
    renderGeometryPass(ctx, actor, path, t, energy, rgba(cAlt, 1), rgba(cAlt, 1), 2.2);
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = op * 0.62;
    transformToActor(sep, sep * 0.25);
    renderGeometryPass(ctx, actor, path, t, energy, rgba([255, 68, 102], 1), rgba([255, 68, 102], 1), 2.2);
    ctx.restore();
  }

  // Main shape pass styled by selected filter tokens
  ctx.save();
  transformToActor();
  if (filters.has('duotone')) {
    ctx.save();
    ctx.translate(4.5, 5);
    renderGeometryPass(ctx, actor, path, t, energy, rgba(cAlt, 0.88), null, 0);
    ctx.restore();
    renderGeometryPass(ctx, actor, path, t, energy, rgba(cMain, 1), rgba([12, 14, 18], 0.92), 2.4);
  } else if (filters.has('glass')) {
    renderGeometryPass(ctx, actor, path, t, energy, rgba(cMain, 0.24), rgba([255, 255, 255], 0.82), 2.1);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.translate(-2.2, -2.5);
    renderGeometryPass(ctx, actor, path, t, energy, null, rgba(cAlt, 0.7), 1.3);
    ctx.restore();
  } else if (filters.has('neon')) {
    ctx.shadowColor = rgba(cMain, 0.98);
    ctx.shadowBlur = 18 + energy * 18;
    renderGeometryPass(ctx, actor, path, t, energy, null, rgba(cMain, 1), 4.8 + energy * 2.2);
    ctx.shadowBlur = 6;
    renderGeometryPass(ctx, actor, path, t, energy, null, rgba([255, 255, 255], 0.95), 1.8);
  } else if (filters.has('ink')) {
    renderGeometryPass(ctx, actor, path, t, energy, rgba(cMain, 0.92), rgba([10, 11, 15], 0.95), 4.2 + energy * 1.4);
    ctx.save();
    ctx.globalAlpha = 0.35;
    renderGeometryPass(ctx, actor, path, t, energy, null, rgba(cAlt, 0.9), 1.4);
    ctx.restore();
  } else {
    renderGeometryPass(ctx, actor, path, t, energy, rgba(cMain, 0.92), rgba(cAlt, 0.72), 2.0);
  }

  // Procedural material texture overlay (`mat`)
  if (actor.mat) {
    drawTextureOverlay(ctx, actor, path, t, energy, actor.mat);
  }
  ctx.restore();
  ctx.restore();
}

function stepWakesAndRipples(ctx: CanvasRenderingContext2D, state: CinemaState, dt: number): void {
  for (let i = state.wakes.length - 1; i >= 0; i--) {
    const w = state.wakes[i];
    w.x += w.vx * dt;
    w.y += w.vy * dt;
    w.r += dt * 34;
    w.alpha -= dt * 0.44;
    if (w.alpha <= 0.01) {
      state.wakes.splice(i, 1);
      continue;
    }
    const g = ctx.createRadialGradient(w.x, w.y, 0, w.x, w.y, w.r);
    g.addColorStop(0, w.col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalAlpha = w.alpha;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (let i = state.ripples.length - 1; i >= 0; i--) {
    const rp = state.ripples[i];
    rp.r += (rp.maxR - rp.r) * Math.min(1, dt * 4.5);
    rp.alpha -= dt * 0.72;
    if (rp.alpha <= 0.01) {
      state.ripples.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.globalAlpha = rp.alpha;
    ctx.strokeStyle = rp.col;
    ctx.lineWidth = Math.max(1.2, 3.2 * rp.alpha);
    ctx.beginPath();
    ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

/* ============================================================================
   5. ATMOSPHERIC PARTICLES (`wx`)
   ============================================================================ */
function ensureParticles(state: CinemaState, wx: string, W: number, H: number): void {
  if (state.lastWx === wx && state.particles.length > 0) return;
  state.lastWx = wx;
  const count =
    wx === 'smoke' || wx === 'mist'
      ? 22
      : wx === 'rain' || wx === 'speed'
        ? 44
        : wx === 'dust' || wx === 'stars'
          ? 36
          : 26;
  state.particles = Array.from({ length: count }, (_, idx) => ({
    x: hash2(idx, 1.7) * W,
    y: hash2(idx, 5.3) * H,
    vx: (hash2(idx, 9.1) - 0.5) * 40,
    vy: wx === 'rain' ? 320 + hash2(idx, 2.3) * 180 : (hash2(idx, 3.4) - 0.5) * 28,
    s: 1.5 + hash2(idx, 6.2) * 3.8,
    p: hash2(idx, 8.8) * Math.PI * 2,
    c: idx % 3
  }));
}

function drawAtmosphere(
  ctx: CanvasRenderingContext2D,
  wx: string,
  state: CinemaState,
  W: number,
  H: number,
  t: number,
  dt: number,
  energy: number,
  act: ActColors
): void {
  ensureParticles(state, wx, W, H);
  const c2: [number, number, number] = [Math.round(act.c2[0] * 255), Math.round(act.c2[1] * 255), Math.round(act.c2[2] * 255)];
  const c3: [number, number, number] = [Math.round(act.c3[0] * 255), Math.round(act.c3[1] * 255), Math.round(act.c3[2] * 255)];

  ctx.save();
  for (const pt of state.particles) {
    if (wx === 'smoke' || wx === 'mist') {
      pt.x += (12 + pt.vx * 0.45) * dt;
      pt.y += (wx === 'smoke' ? -18 : 4) * dt + Math.sin(t * 0.8 + pt.p) * 6 * dt;
      if (pt.x > W + 120) pt.x = -120;
      if (pt.x < -120) pt.x = W + 120;
      if (pt.y < -120) pt.y = H + 120;
      if (pt.y > H + 120) pt.y = -120;
      const rad = (wx === 'mist' ? 95 : 70) + pt.s * 22 + energy * 16;
      const grad = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, rad);
      grad.addColorStop(0, rgba(pt.c === 0 ? c3 : c2, wx === 'mist' ? 0.14 : 0.18));
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, rad, 0, Math.PI * 2);
      ctx.fill();
    } else if (wx === 'rain') {
      pt.y += pt.vy * dt * (1 + energy * 0.35);
      pt.x -= 48 * dt;
      if (pt.y > H + 20) {
        pt.y = -20;
        pt.x = Math.random() * W * 1.15;
      }
      ctx.strokeStyle = rgba(c3, 0.36);
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x - 4, pt.y + 18 + energy * 8);
      ctx.stroke();
    } else if (wx === 'snow' || wx === 'dust') {
      pt.y += (wx === 'snow' ? 28 + pt.s * 7 : -6 + Math.sin(t + pt.p) * 8) * dt;
      pt.x += Math.sin(t * 0.9 + pt.p) * 16 * dt;
      if (pt.y > H + 10) pt.y = -10;
      if (pt.y < -10) pt.y = H + 10;
      if (pt.x > W + 10) pt.x = -10;
      if (pt.x < -10) pt.x = W + 10;
      ctx.fillStyle = rgba(pt.c === 0 ? c3 : c2, wx === 'dust' ? 0.3 + 0.18 * Math.sin(t * 2 + pt.p) : 0.58);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, wx === 'dust' ? pt.s * 0.55 : pt.s * 0.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (wx === 'embers' || wx === 'sparks') {
      pt.y -= (48 + pt.s * 24) * dt * (1 + energy * 0.7);
      pt.x += Math.sin(t * 2.5 + pt.p) * 28 * dt;
      if (pt.y < -12) {
        pt.y = H + 12;
        pt.x = Math.random() * W;
      }
      ctx.fillStyle = rgba(pt.c === 0 ? [255, 224, 130] : c2, 0.72);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.s * 0.65, 0, Math.PI * 2);
      ctx.fill();
    } else if (wx === 'petals') {
      pt.y += (32 + pt.s * 8) * dt;
      pt.x += (22 + Math.sin(t * 1.4 + pt.p) * 26) * dt;
      if (pt.y > H + 16) pt.y = -16;
      if (pt.x > W + 16) pt.x = -16;
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(t * 1.4 + pt.p);
      ctx.fillStyle = rgba(pt.c === 0 ? c2 : c3, 0.58);
      ctx.beginPath();
      ctx.ellipse(0, 0, pt.s * 1.6, pt.s * 0.75, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (wx === 'stars') {
      const tw = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.6 + pt.p), 2);
      ctx.fillStyle = rgba(c3, tw * 0.8);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.s * 0.45 + energy * 0.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (wx === 'ripples') {
      const phase = ((t * 0.42 + pt.p * 0.2) % 1);
      const rad = phase * Math.min(W, H) * 0.26;
      ctx.strokeStyle = rgba(pt.c === 0 ? c3 : c2, (1 - phase) * (0.28 + energy * 0.25));
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, rad, 0, Math.PI * 2);
      ctx.stroke();
    } else if (wx === 'speed') {
      pt.x -= (480 + energy * 380) * dt;
      if (pt.x < -90) {
        pt.x = W + 40;
        pt.y = Math.random() * H;
      }
      ctx.strokeStyle = rgba(c3, 0.28 + energy * 0.24);
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x + 56 + energy * 45, pt.y);
      ctx.stroke();
    } else {
      // subtle drifting specks fallback for confetti/notes/hearts
      pt.y += (26 + pt.s * 6) * dt;
      pt.x += Math.sin(t * 1.5 + pt.p) * 18 * dt;
      if (pt.y > H + 10) pt.y = -10;
      ctx.fillStyle = rgba(pt.c === 0 ? c2 : c3, 0.5);
      ctx.fillRect(pt.x, pt.y, pt.s * 1.1, pt.s * 1.1);
    }
  }
  ctx.restore();
}

/* ============================================================================
   6. SCREEN FILM GRADE, GRAIN & TRANSITIONS (`gr`, `tr`)
   ============================================================================ */
function drawFilmGrade(
  ctx: CanvasRenderingContext2D,
  gr: string,
  W: number,
  H: number,
  t: number,
  energy: number
): void {
  if (!gr || gr === 'clean') return;
  ctx.save();
  if (gr === 'grain' || gr === 'cinema' || gr === 'riso') {
    const pat = getTexturePattern(ctx, gr === 'riso' ? 'halftone' : 'grain');
    if (pat) {
      ctx.save();
      ctx.globalAlpha = gr === 'riso' ? 0.16 : 0.18;
      ctx.translate((Math.floor(t * 24) * 37) % 128, (Math.floor(t * 24) * 53) % 128);
      ctx.fillStyle = pat;
      ctx.fillRect(-128, -128, W + 256, H + 256);
      ctx.restore();
    }
    if (gr === 'cinema') {
      const bar = Math.round(H * 0.085);
      ctx.fillStyle = 'rgba(0,0,0,0.92)';
      ctx.fillRect(0, 0, W, bar);
      ctx.fillRect(0, H - bar, W, bar);
    }
  } else if (gr === 'crt' || gr === '8bit') {
    const pat = getTexturePattern(ctx, 'crt');
    if (pat) {
      ctx.globalAlpha = gr === '8bit' ? 0.22 : 0.34;
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, W, H);
    }
  } else if (gr === 'vhs') {
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (let y = 0; y < H; y += 4) {
      ctx.fillRect(0, y, W, 1);
    }
    const tearY = ((t * 90) % (H + 60)) - 30;
    ctx.fillStyle = `rgba(255,255,255,${(0.08 + energy * 0.1).toFixed(3)})`;
    ctx.fillRect(0, tearY, W, 6);
  } else if (gr === 'noir' || gr === 'bleach') {
    ctx.fillStyle = gr === 'noir' ? 'rgba(8,10,14,0.22)' : 'rgba(218,224,232,0.14)';
    ctx.fillRect(0, 0, W, H);
    const pat = getTexturePattern(ctx, 'grain');
    if (pat) {
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, W, H);
    }
  } else if (gr === 'warm') {
    ctx.fillStyle = 'rgba(255,148,72,0.11)';
    ctx.fillRect(0, 0, W, H);
  } else if (gr === 'cold') {
    ctx.fillStyle = 'rgba(72,155,255,0.11)';
    ctx.fillRect(0, 0, W, H);
  }

  // Soft cinematic vignette
  const vig = ctx.createRadialGradient(W * 0.5, H * 0.48, Math.min(W, H) * 0.28, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.44)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

function drawTransition(
  ctx: CanvasRenderingContext2D,
  trKind: string,
  trTimer: number,
  W: number,
  H: number,
  act: ActColors
): void {
  if (trTimer <= 0 || trKind === 'cut') return;
  const k = clamp(trTimer / 0.48, 0, 1);
  ctx.save();
  if (trKind === 'flash') {
    ctx.fillStyle = `rgba(255,255,255,${(k * 0.85).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
  } else if (trKind === 'fade' || trKind === 'smoke_wipe') {
    const col: [number, number, number] =
      trKind === 'smoke_wipe'
        ? [Math.round(act.c1[0] * 255), Math.round(act.c1[1] * 255), Math.round(act.c1[2] * 255)]
        : [8, 10, 14];
    ctx.fillStyle = rgba(col, k * (trKind === 'smoke_wipe' ? 0.72 : 0.88));
    ctx.fillRect(0, 0, W, H);
  } else if (trKind === 'wipe') {
    ctx.fillStyle = rgba([Math.round(act.c2[0] * 255), Math.round(act.c2[1] * 255), Math.round(act.c2[2] * 255)], 0.9);
    ctx.fillRect(0, 0, W * k, H);
  } else if (trKind === 'iris') {
    const r = (1 - k) * Math.hypot(W, H) * 0.65;
    ctx.fillStyle = 'rgba(0,0,0,0.92)';
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.arc(W * 0.5, H * 0.5, Math.max(1, r), 0, Math.PI * 2, true);
    ctx.fill('evenodd');
  } else if (trKind === 'glitch') {
    for (let i = 0; i < 9; i++) {
      const y = hash2(i, Math.floor(k * 20)) * H;
      const h = 4 + hash2(i, 3.3) * 18;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.28)' : rgba([Math.round(act.c2[0] * 255), Math.round(act.c2[1] * 255), Math.round(act.c2[2] * 255)], 0.42);
      ctx.fillRect(0, y, W, h);
    }
  }
  ctx.restore();
}

function drawCaption(
  ctx: CanvasRenderingContext2D,
  sc: CinemaScene,
  W: number,
  H: number,
  localP: number,
  act: ActColors,
  isCompact: boolean
): void {
  if (!sc.txt && !sc.sub) return;
  const fadeIn = smoothstep(localP / 0.16);
  const fadeOut = 1 - smoothstep(clamp((localP - 0.82) / 0.18, 0, 1));
  const alpha = clamp(fadeIn * fadeOut, 0, 1);
  if (alpha <= 0.02) return;

  const ts = sc.ts || 'title';
  const yBase = ts === 'poster' ? H * 0.24 : ts === 'hud' ? H * 0.16 : isCompact ? H * 0.21 : H * 0.2;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (sc.txt) {
    const fSize = Math.round(
      clamp(W * (ts === 'poster' ? 0.082 : ts === 'hud' ? 0.042 : 0.062), 13, isCompact ? 22 : 34)
    );
    ctx.font = `${ts === 'hud' ? '700' : '800'} ${fSize}px ${ts === 'hud' ? 'ui-monospace, monospace' : 'system-ui, -apple-system, sans-serif'}`;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillText(sc.txt, W * 0.5, yBase + 2);
    ctx.fillStyle = ts === 'poster' ? rgba([Math.round(act.c3[0] * 255), Math.round(act.c3[1] * 255), Math.round(act.c3[2] * 255)], 0.96) : 'rgba(255,255,255,0.95)';
    ctx.fillText(sc.txt, W * 0.5, yBase);
  }
  if (sc.sub) {
    const sSize = Math.round(clamp(W * 0.032, 9, isCompact ? 13 : 16));
    ctx.font = `600 ${sSize}px ui-monospace, monospace`;
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.fillText(sc.sub, W * 0.5, yBase + (sc.txt ? (isCompact ? 18 : 28) : 0));
  }
  ctx.restore();
}

/* ============================================================================
   7. MAIN COMPOSITOR ENTRYPOINT
   ============================================================================ */
export function renderCinema2D(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  dt: number,
  duration: number,
  bpm: number,
  cart: Cartridge,
  act: ActColors,
  ve: [number, number, number, number],
  state: CinemaState,
  isCompact = false,
  signal: CinemaSignal = { patIdx: 0, vel: 0, noteNorm: 0.5 }
): void {
  const scenes = cart.mv;
  if (!scenes || scenes.length === 0) return;

  const safeDur = Math.max(0.5, duration);
  const prog = (((t % safeDur) + safeDur) % safeDur) / safeDur;
  const beat = t * (bpm / 60);
  const maxE = Math.max(ve[0], ve[1], ve[2], ve[3], signal.vel);

  let sIdx = 0;
  for (let i = 0; i < scenes.length; i++) {
    if (prog >= scenes[i].t) sIdx = i;
  }
  const sc = scenes[sIdx];
  const nextStart = sIdx + 1 < scenes.length ? scenes[sIdx + 1].t : 1.0;
  const localP = clamp((prog - sc.t) / Math.max(0.001, nextStart - sc.t), 0, 1);

  if (sIdx !== state.lastSceneIdx) {
    state.lastSceneIdx = sIdx;
    state.trKind = sc.tr || 'cut';
    state.trTimer = state.trKind === 'cut' ? 0 : 0.48;
  } else if (state.trTimer > 0) {
    state.trTimer = Math.max(0, state.trTimer - dt);
  }

  // Camera rig
  let camX = 0;
  let camY = 0;
  let camZ = 1;
  let camR = 0;
  const cam = sc.cam || 'static';
  if (cam === 'pan_r') camX = (localP - 0.5) * W * 0.09;
  else if (cam === 'pan_l') camX = (0.5 - localP) * W * 0.09;
  else if (cam === 'pan_u') camY = (0.5 - localP) * H * 0.07;
  else if (cam === 'pan_d') camY = (localP - 0.5) * H * 0.07;
  else if (cam === 'zoom_in') camZ = 1 + localP * 0.16;
  else if (cam === 'zoom_out') camZ = 1.16 - localP * 0.16;
  else if (cam === 'dolly') {
    camZ = 1.04 + Math.sin(localP * Math.PI) * 0.1;
    camY = Math.sin(localP * Math.PI) * H * -0.02;
  } else if (cam === 'orbit') {
    camX = Math.sin(localP * Math.PI * 2) * W * 0.035;
    camY = Math.cos(localP * Math.PI * 2) * H * 0.025;
    camR = Math.sin(localP * Math.PI * 2) * 0.035;
  } else if (cam === 'handheld') {
    camX = Math.sin(t * 2.7) * 5;
    camY = Math.cos(t * 3.1) * 4;
    camR = Math.sin(t * 1.9) * 0.015;
  } else if (cam === 'tilt_beat') {
    camR = Math.sin(beat * Math.PI) * (0.015 + ve[3] * 0.025);
    camZ = 1 + ve[1] * 0.04;
  } else if (cam === 'shake') {
    const j = (ve[3] + ve[1]) * 5;
    camX = Math.sin(t * 48) * j;
    camY = Math.cos(t * 41) * j;
  }

  ctx.save();
  ctx.translate(W * 0.5 + camX, H * 0.5 + camY);
  ctx.rotate(camR);
  ctx.scale(camZ, camZ);
  ctx.translate(-W * 0.5, -H * 0.5);

  if (sc.wx) {
    drawAtmosphere(ctx, sc.wx, state, W, H, t, dt, maxE, act);
  }

  // Persistent wake smoke trails & ripple rings sit right behind the shapes
  stepWakesAndRipples(ctx, state, dt);

  for (let i = 0; i < sc.cast.length; i++) {
    const actor = sc.cast[i];
    const path = PURE_PRIMITIVES.has(actor.s)
      ? null
      : cart.shapes[actor.s]
        ? getCachedPath(state, actor.s, cart.shapes[actor.s])
        : null;
    if (!PURE_PRIMITIVES.has(actor.s) && !path) continue;
    renderFilteredActor(
      ctx,
      actor,
      `${sIdx}_${i}_${actor.s}`,
      state,
      path,
      W,
      H,
      t,
      dt,
      beat,
      localP,
      ve,
      act,
      signal,
      isCompact
    );
  }
  ctx.restore();

  drawFilmGrade(ctx, sc.gr || sc.fx || 'clean', W, H, t, maxE);
  drawCaption(ctx, sc, W, H, localP, act, isCompact);
  drawTransition(ctx, state.trKind, state.trTimer, W, H, act);
}
