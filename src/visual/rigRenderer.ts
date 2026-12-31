import type { Cartridge, ExtractedSong, LayoutTuple, RigLayerDef } from '../types/cartridge';

export type RGB = [number, number, number];

export function hexToRgb01(hex: string): RGB {
  const clean = (hex || '#000000').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((ch) => ch + ch).join('') : clean;
  const n = parseInt(full, 16) || 0;
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function lerpColorHex(hexA: string, hexB: string, t: number): RGB {
  const a = hexToRgb01(hexA);
  const b = hexToRgb01(hexB);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function rgb01ToCss(c: RGB, alpha: number): string {
  return `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${alpha})`;
}

export interface ActColors {
  actIndex: number;
  c1: RGB;
  c2: RGB;
  c3: RGB;
}

export function getInterpolatedActColors(cart: Cartridge, t: number, duration: number): ActColors {
  const acts =
    cart.acts && cart.acts.length
      ? cart.acts
      : ([[0, '#0969da', '#ff5000', '#ffffff']] as [number, string, string, string][]);
  const safeDur = Math.max(0.5, duration);
  const prog = (((t % safeDur) + safeDur) % safeDur) / safeDur;
  let idx = 0;
  for (let i = 0; i < acts.length; i++) {
    if (prog >= acts[i][0]) idx = i;
  }
  const cur = acts[idx];
  const next = acts[(idx + 1) % acts.length];
  const startP = cur[0];
  const endP = idx + 1 < acts.length ? next[0] : 1.0;
  const localT = Math.max(0, Math.min(1, (prog - startP) / Math.max(0.001, endP - startP)));
  const blend = localT > 0.82 ? (localT - 0.82) / 0.18 : 0;
  return {
    actIndex: idx,
    c1: lerpColorHex(cur[1], next[1], blend),
    c2: lerpColorHex(cur[2], next[2], blend),
    c3: lerpColorHex(cur[3], next[3], blend)
  };
}

interface RigItemState {
  angle: number;
  vel: number;
  jump: number;
  scale: number;
  spin: number;
  spinVel: number;
  rise: number;
  glow: number;
  anticipation: number;
}

interface RigLayerState {
  def: RigLayerDef;
  items: RigItemState[];
  lastIdx: number;
  fxSet: Set<string>;
}

interface Shockwave {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  color: string;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface Ribbon {
  li: number;
  from: number;
  to: number;
  alpha: number;
  color: string;
}

interface JuicePopup {
  text: string;
  color: string;
  x: number;
  y: number;
  life: number;
  maxLife: number;
  scale: number;
}

export interface RigInstance {
  paths: Record<string, Path2D>;
  voicePitchMaps: number[][];
  layers: RigLayerState[];
  shockwaves: Shockwave[];
  sparks: Spark[];
  ribbons: Ribbon[];
  popups: JuicePopup[];
  voiceEnergy: [number, number, number, number];
  zoomPulse: number;
  shake: number;
  combo: number;
  comboTimer: number;
  lastTime: number;
  lastW: number;
  lastH: number;
}

function safePath2D(d: string): Path2D | null {
  try {
    return new Path2D(d);
  } catch {
    return null;
  }
}

export function createRigInstance(cart: Cartridge, extracted: ExtractedSong): RigInstance {
  const paths: Record<string, Path2D> = {};
  for (const k of Object.keys(cart.shapes)) {
    if (!Object.hasOwn(cart.shapes, k)) continue;
    const p = safePath2D(cart.shapes[k]);
    if (p) paths[k] = p;
  }

  const voicePitchMaps: number[][] = [[], [], [], []];
  for (let v = 0; v < 4; v++) {
    voicePitchMaps[v] = Array.from(new Set(extracted.notes.filter((n) => n.voice === v).map((n) => n.note))).sort(
      (a, b) => a - b
    );
  }

  const layers: RigLayerState[] = (cart.rigs || []).map((def) => {
    const n = Math.max(1, Math.min(64, def.n || 1));
    const items: RigItemState[] = [];
    for (let i = 0; i < n; i++) {
      items.push({ angle: 0, vel: 0, jump: 0, scale: 1, spin: 0, spinVel: 0, rise: 0, glow: 0, anticipation: 0 });
    }
    return { def, items, lastIdx: -1, fxSet: new Set(def.fx || []) };
  });

  return {
    paths,
    voicePitchMaps,
    layers,
    shockwaves: [],
    sparks: [],
    ribbons: [],
    popups: [],
    voiceEnergy: [0, 0, 0, 0],
    zoomPulse: 0,
    shake: 0,
    combo: 0,
    comboTimer: 0,
    lastTime: -0.01,
    lastW: 360,
    lastH: 640
  };
}

function mapNoteToElement(rigInst: RigInstance, voice: number, midi: number, n: number): number {
  const list = rigInst.voicePitchMaps[voice];
  if (!list || !list.length || n <= 1) return Math.abs(midi) % Math.max(1, n);
  const pos = list.indexOf(midi);
  if (pos === -1) return Math.abs(midi) % n;
  if (list.length === 1) return Math.floor(n / 2);
  return Math.min(n - 1, Math.round((pos / (list.length - 1)) * (n - 1)));
}

function computeLayoutPos(
  layout: LayoutTuple,
  i: number,
  n: number,
  W: number,
  H: number,
  t: number
): { x: number; y: number; u: number } {
  const type = layout[0];
  const u = n > 1 ? i / (n - 1) : 0.5;
  if (type === 'arc') {
    const [, cx, cy, rx, ry, a0, a1] = layout;
    const a = a0 + u * (a1 - a0);
    return { x: W * (cx + Math.cos(a) * rx), y: H * (cy + Math.sin(a) * ry), u };
  }
  if (type === 'row') {
    const [, x0, x1, y] = layout;
    return { x: W * (x0 + u * (x1 - x0)), y: H * y, u };
  }
  if (type === 'ring') {
    const [, cx, cy, rx, ry, rotSpeed] = layout;
    const a = (i / n) * Math.PI * 2 + t * (rotSpeed || 0);
    return { x: W * (cx + Math.cos(a) * rx), y: H * (cy + Math.sin(a) * ry), u };
  }
  if (type === 'stairs') {
    const [, x0, x1, y0, y1] = layout;
    return { x: W * (x0 + u * (x1 - x0)), y: H * (y0 + u * (y1 - y0)), u };
  }
  if (type === 'grid') {
    const cols = Math.max(1, layout[1]);
    const [, , x0, x1, y0, y1] = layout;
    const rows = Math.max(1, Math.ceil(n / cols));
    const col = i % cols;
    const row = Math.floor(i / cols);
    const ux = cols > 1 ? col / (cols - 1) : 0.5;
    const uy = rows > 1 ? row / (rows - 1) : 0.5;
    return { x: W * (x0 + ux * (x1 - x0)), y: H * (y0 + uy * (y1 - y0)), u };
  }
  if (type === 'spiral') {
    const [, cx, cy, r0, r1, turns, rotSpeed] = layout;
    const r = r0 + u * (r1 - r0);
    const a = u * Math.PI * 2 * (turns || 1.5) + t * (rotSpeed || 0);
    return { x: W * (cx + Math.cos(a) * r), y: H * (cy + Math.sin(a) * r), u };
  }
  if (type === 'wave') {
    const [, x0, x1, y, amp, freq] = layout;
    const wy = y + Math.sin(u * Math.PI * 2 * (freq || 1.2) + t * 3.1) * (amp || 0.08);
    return { x: W * (x0 + u * (x1 - x0)), y: H * wy, u };
  }
  return { x: W * 0.5, y: H * 0.5, u };
}

/**
 * Registers a live user hit for TikTok/rhythm-game juice:
 * increments streak combo, adds micro screen-shake, and fires crisp floating callouts!
 */
export function registerLiveHit(
  rigInst: RigInstance,
  voice: number,
  beatPhase: number,
  isPlaying: boolean
): void {
  rigInst.combo++;
  rigInst.comboTimer = 2.6;
  if (voice === 3 || voice === 1) {
    rigInst.shake = Math.min(6, rigInst.shake + 3.2);
  } else {
    rigInst.shake = Math.min(5, rigInst.shake + 1.6);
  }

  const distToHalfBeat = Math.min(
    Math.abs(beatPhase - Math.round(beatPhase)),
    Math.abs((beatPhase * 2) - Math.round(beatPhase * 2)) * 0.5
  );

  let text = '';
  let color = '#ffe066';
  let scale = 1.0;

  if (rigInst.combo > 0 && rigInst.combo % 16 === 0) {
    text = `UNSTOPPABLE ×${rigInst.combo}`;
    color = '#ff6b2b';
    scale = 1.28;
  } else if (rigInst.combo > 0 && rigInst.combo % 8 === 0) {
    text = `FIRE ×${rigInst.combo}`;
    color = '#2ce0a8';
    scale = 1.18;
  } else if (isPlaying && distToHalfBeat < 0.14) {
    text = 'PERFECT!';
    color = '#ffe066';
  } else if (isPlaying && distToHalfBeat < 0.24) {
    text = 'CLEAN!';
    color = '#7ce8ff';
  } else if (rigInst.combo === 1) {
    text = 'NICE!';
    color = '#fff4e0';
  }

  if (text && rigInst.lastH > 120) {
    rigInst.popups.push({
      text,
      color,
      x: rigInst.lastW * (0.38 + Math.random() * 0.24),
      y: rigInst.lastH * (0.2 + Math.random() * 0.08),
      life: 0,
      maxLife: 0.72,
      scale
    });
    if (rigInst.popups.length > 6) rigInst.popups.shift();
  }
}

export function triggerRigNote(
  rigInst: RigInstance,
  voice: number,
  midi: number,
  W: number,
  H: number,
  t: number,
  actColors: ActColors,
  sparkBoost = false
): void {
  const safeV = Math.max(0, Math.min(3, voice));
  rigInst.voiceEnergy[safeV] = 1.0;
  const accentCss = rgb01ToCss(safeV === 0 ? actColors.c2 : actColors.c3, 1);

  if (safeV === 3 && (midi === 36 || midi === 60)) {
    rigInst.shake = Math.min(5.5, rigInst.shake + (midi === 36 ? 3.5 : 1.2));
  }

  for (let li = 0; li < rigInst.layers.length; li++) {
    const layer = rigInst.layers[li];
    const def = layer.def;
    if (def.v !== safeV) continue;

    const idx = mapNoteToElement(rigInst, safeV, midi, layer.items.length);
    const item = layer.items[idx];
    const pos = computeLayoutPos(def.layout, idx, layer.items.length, W, H, t);
    item.glow = 1.0;

    const ph = def.phys || ['pulse', 0.35, 3.0];
    if (ph[0] === 'pendulum') {
      const dir = layer.lastIdx >= 0 && layer.lastIdx !== idx ? Math.sign(idx - layer.lastIdx) : idx % 2 ? -1 : 1;
      item.vel += dir * (ph[3] || 6.5);
    } else if (ph[0] === 'bounce') {
      item.jump = ph[1] || 22;
      item.scale = 1 + (ph[2] || 0.35);
    } else if (ph[0] === 'spin') {
      item.spinVel += (ph[1] || 12) * (idx % 2 ? -1 : 1);
      item.scale = 1.28;
    } else if (ph[0] === 'rise') {
      item.rise = 1.0;
    } else {
      item.scale = 1 + (ph[1] || 0.45);
    }

    if (layer.fxSet.has('ring') || sparkBoost) {
      rigInst.shockwaves.push({ x: pos.x, y: pos.y, r: 8, maxR: sparkBoost ? 98 : 68, alpha: 0.9, color: accentCss });
    }
    if (layer.fxSet.has('sparks') || sparkBoost) {
      const count = sparkBoost ? 14 : 7;
      for (let k = 0; k < count; k++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * (sparkBoost ? 170 : 120);
        rigInst.sparks.push({
          x: pos.x,
          y: pos.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 24,
          life: 0,
          maxLife: 0.42 + Math.random() * 0.34,
          size: 1.8 + Math.random() * (sparkBoost ? 3.2 : 2.2),
          color: accentCss
        });
      }
    }
    if (layer.fxSet.has('burst')) {
      for (let k = 0; k < 12; k++) {
        rigInst.sparks.push({
          x: Math.random() * W,
          y: Math.random() * H * 0.78,
          vx: (Math.random() - 0.5) * 60,
          vy: 20 + Math.random() * 55,
          life: 0,
          maxLife: 0.52 + Math.random() * 0.36,
          size: 2.0 + Math.random() * 2.5,
          color: accentCss
        });
      }
    }
    if (layer.fxSet.has('zoom')) {
      rigInst.zoomPulse = 0.065;
    }
    if (layer.fxSet.has('ribbon') && layer.lastIdx >= 0 && layer.lastIdx !== idx) {
      rigInst.ribbons.push({ li, from: layer.lastIdx, to: idx, alpha: 1.0, color: accentCss });
    }
    layer.lastIdx = idx;
  }

  if (rigInst.sparks.length > 220) rigInst.sparks.splice(0, rigInst.sparks.length - 220);
  if (rigInst.shockwaves.length > 32) rigInst.shockwaves.splice(0, rigInst.shockwaves.length - 32);
}

export interface RenderRigOptions {
  isIdle: boolean;
  /** When true, scheduled lookahead events are triggered externally by ZzfxmEngine */
  externalTriggers?: boolean;
  glowBoost?: number;
  clearFirst?: boolean;
  showCombo?: boolean;
}

export function renderGenericRig2D(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  dt: number,
  rigInst: RigInstance,
  extracted: ExtractedSong,
  actColors: ActColors,
  opts: RenderRigOptions
): void {
  rigInst.lastW = W;
  rigInst.lastH = H;
  if (opts.clearFirst) {
    ctx.clearRect(0, 0, W, H);
  }
  const safeDt = Math.min(0.05, Math.max(0.001, dt));
  const glowKnob = opts.glowBoost ?? 0.5;

  // 1. Trigger crossed notes when not driven externally by real-time sequencer
  if (!opts.isIdle && !opts.externalTriggers && extracted.notes.length) {
    const wrapped = t < rigInst.lastTime - 0.05;
    for (let i = 0; i < extracted.notes.length; i++) {
      const ev = extracted.notes[i];
      const hit = wrapped ? ev.time > rigInst.lastTime || ev.time <= t : ev.time > rigInst.lastTime && ev.time <= t;
      if (hit) triggerRigNote(rigInst, ev.voice, ev.note, W, H, t, actColors, false);
    }
    rigInst.lastTime = t;
  }

  // 2. 350ms Lookahead Comets
  const LOOKAHEAD = 0.35;
  const comets: { li: number; idx: number; prog: number }[] = [];
  for (let li = 0; li < rigInst.layers.length; li++) {
    const layer = rigInst.layers[li];
    for (let i = 0; i < layer.items.length; i++) layer.items[i].anticipation = 0;
    if (!opts.isIdle && layer.fxSet.has('comet')) {
      for (let i = 0; i < extracted.notes.length; i++) {
        const ev = extracted.notes[i];
        if (ev.voice !== layer.def.v) continue;
        let ahead = ev.time - t;
        if (ahead < 0) ahead += extracted.duration;
        if (ahead > 0.001 && ahead <= LOOKAHEAD) {
          const prog = 1 - ahead / LOOKAHEAD;
          const idx = mapNoteToElement(rigInst, ev.voice, ev.note, layer.items.length);
          if (prog > layer.items[idx].anticipation) layer.items[idx].anticipation = prog;
          comets.push({ li, idx, prog });
        }
      }
    }
  }

  // 3. Step generic physics + juice decays
  for (let v = 0; v < 4; v++) rigInst.voiceEnergy[v] = Math.max(0, rigInst.voiceEnergy[v] - safeDt * 2.4);
  rigInst.zoomPulse = Math.max(0, rigInst.zoomPulse - safeDt * 0.28);
  rigInst.shake = Math.max(0, rigInst.shake - safeDt * 24);
  if (rigInst.comboTimer > 0) {
    rigInst.comboTimer -= safeDt;
    if (rigInst.comboTimer <= 0) rigInst.combo = 0;
  }

  for (let li = 0; li < rigInst.layers.length; li++) {
    const layer = rigInst.layers[li];
    const ph = layer.def.phys || ['pulse', 0.35, 3.0];
    for (let i = 0; i < layer.items.length; i++) {
      const it = layer.items[i];
      it.glow = Math.max(0, it.glow - safeDt * 1.85);
      if (ph[0] === 'pendulum') {
        const acc = -(ph[1] || 42) * it.angle - (ph[2] || 5.2) * it.vel;
        it.vel += acc * safeDt;
        it.angle += it.vel * safeDt;
      } else if (ph[0] === 'bounce') {
        it.jump *= Math.exp(-safeDt * (ph[3] || 7.5));
        it.scale += (1 - it.scale) * Math.min(1, safeDt * 10);
      } else if (ph[0] === 'spin') {
        it.spin += (it.spinVel + (ph[3] || 0.35)) * safeDt;
        it.spinVel *= Math.exp(-safeDt * (ph[2] || 4.2));
        it.scale += (1 - it.scale) * Math.min(1, safeDt * 9);
      } else if (ph[0] === 'rise') {
        it.rise = Math.max(0, it.rise - safeDt * (ph[2] || 1.6));
      } else {
        it.scale += (1 - it.scale) * Math.min(1, safeDt * (ph[2] || 6.0));
      }
    }
  }

  ctx.save();
  // Micro kick screen-shake + stage zoom pulse
  const sx = rigInst.shake > 0.2 ? (Math.random() - 0.5) * rigInst.shake : 0;
  const sy = rigInst.shake > 0.2 ? (Math.random() - 0.5) * rigInst.shake : 0;
  const zTotal = 1 + rigInst.zoomPulse * (0.7 + glowKnob * 0.6);
  if (zTotal > 1.001 || sx !== 0 || sy !== 0) {
    ctx.translate(W * 0.5 + sx, H * 0.5 + sy);
    ctx.scale(zTotal, zTotal);
    ctx.translate(-W * 0.5, -H * 0.5);
  }

  // 4. Light Ribbons
  for (let i = rigInst.ribbons.length - 1; i >= 0; i--) {
    const r = rigInst.ribbons[i];
    r.alpha -= safeDt * 2.1;
    if (r.alpha <= 0) {
      rigInst.ribbons.splice(i, 1);
      continue;
    }
    const lay = rigInst.layers[r.li];
    if (!lay) continue;
    const p1 = computeLayoutPos(lay.def.layout, r.from, lay.items.length, W, H, t);
    const p2 = computeLayoutPos(lay.def.layout, r.to, lay.items.length, W, H, t);
    ctx.save();
    ctx.strokeStyle = r.color;
    ctx.globalAlpha = r.alpha * (0.55 + glowKnob * 0.35);
    ctx.lineWidth = 1.6 + r.alpha * 2.2;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.quadraticCurveTo((p1.x + p2.x) * 0.5, Math.min(p1.y, p2.y) - 36, p2.x, p2.y);
    ctx.stroke();
    ctx.restore();
  }

  // 5. Lookahead Comets
  for (let i = 0; i < comets.length; i++) {
    const cm = comets[i];
    const lay = rigInst.layers[cm.li];
    if (!lay) continue;
    const p = computeLayoutPos(lay.def.layout, cm.idx, lay.items.length, W, H, t);
    const eased = cm.prog * cm.prog;
    const cy = p.y - 72 + 72 * eased;
    ctx.save();
    ctx.strokeStyle = rgb01ToCss(actColors.c3, 0.35 + cm.prog * 0.65);
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(p.x, cy - 20);
    ctx.lineTo(p.x, cy);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(p.x, cy, 2.5 + cm.prog * 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 6. Declarative Rig Layers (supports pure raymarcher tracks with rigs: []!)
  let wantOsc = false;
  let wantHud = false;
  for (let li = 0; li < rigInst.layers.length; li++) {
    const layer = rigInst.layers[li];
    const def = layer.def;
    if (layer.fxSet.has('osc')) wantOsc = true;
    if (layer.fxSet.has('hud')) wantHud = true;
    const path = rigInst.paths[def.shape];
    const subPath = def.sub ? rigInst.paths[def.sub] : null;
    if (!path || (def.size !== undefined && def.size <= 0.02)) continue;

    const isWire = layer.fxSet.has('wire');
    const isSolid = layer.fxSet.has('solid');
    const hasGhost = layer.fxSet.has('ghost');

    const baseCol: RGB = def.col === 'c1' ? actColors.c1 : def.col === 'c2' ? actColors.c2 : actColors.c3;
    const scaleNorm = Math.min(1.15, Math.max(0.55, Math.min(W, H) / 300));

    for (let i = 0; i < layer.items.length; i++) {
      const it = layer.items[i];
      const pos = computeLayoutPos(def.layout, i, layer.items.length, W, H, t);
      const sz = (def.size || 1.0) * scaleNorm * (def.taper ? 1.18 - pos.u * 0.36 : 1.0);
      const riseH = def.phys && def.phys[0] === 'rise' ? it.rise * (def.phys[1] || 75) * scaleNorm : 0;

      if (layer.fxSet.has('beam') && (it.glow > 0.04 || it.rise > 0.04)) {
        const e = Math.max(it.glow, it.rise) * (0.65 + glowKnob * 0.6);
        const bg = ctx.createLinearGradient(pos.x, pos.y + 30, pos.x, pos.y - 110 * scaleNorm - riseH);
        bg.addColorStop(0, rgb01ToCss(baseCol, Math.min(0.85, e * 0.55)));
        bg.addColorStop(1, rgb01ToCss(baseCol, 0));
        ctx.fillStyle = bg;
        ctx.fillRect(pos.x - 10 * sz, pos.y - 110 * scaleNorm - riseH, 20 * sz, 140 * scaleNorm + riseH);
      }

      if (it.anticipation > 0.03) {
        ctx.save();
        ctx.strokeStyle = rgb01ToCss(actColors.c3, it.anticipation * 0.78);
        ctx.lineWidth = 1.5 + it.anticipation * 1.4;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, (18 + (1 - it.anticipation) * 18) * sz, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const drawX = pos.x;
      const drawY = pos.y - it.jump * scaleNorm - riseH * 0.5;
      const rot = it.angle + it.spin - it.anticipation * 0.12;
      const scX = sz * it.scale;
      const scY = def.phys && def.phys[0] === 'rise' ? sz * (1 + it.rise * 1.6) : sz * it.scale;

      // Optional trailing motion-echo silhouettes for high-speed demoscene feel
      if (hasGhost && (it.glow > 0.08 || Math.abs(it.spinVel) > 0.6 || it.jump > 2)) {
        for (let g = 2; g >= 1; g--) {
          ctx.save();
          ctx.translate(drawX - g * 4, drawY + g * 3);
          ctx.rotate(rot - g * 0.18);
          ctx.scale(scX * (1 + g * 0.05), scY * (1 + g * 0.05));
          ctx.strokeStyle = rgb01ToCss(actColors.c3, (0.28 / g) * Math.max(0.35, it.glow));
          ctx.lineWidth = 1.4 / Math.max(0.5, sz);
          ctx.stroke(path);
          ctx.restore();
        }
      }

      ctx.save();
      ctx.translate(drawX, drawY);
      ctx.rotate(rot);
      ctx.scale(scX, scY);

      if (subPath) {
        ctx.save();
        ctx.rotate(-it.angle * 0.55);
        if (isWire) {
          ctx.strokeStyle = it.glow > 0.25 ? '#ffffff' : rgb01ToCss(baseCol, 0.85);
          ctx.lineWidth = 1.3 / Math.max(0.5, sz);
          ctx.stroke(subPath);
        } else {
          ctx.fillStyle = it.glow > 0.25 ? '#ffffff' : rgb01ToCss(baseCol, 0.9);
          ctx.fill(subPath);
        }
        ctx.restore();
      }

      if (isWire) {
        ctx.save();
        ctx.strokeStyle =
          it.glow > 0.12
            ? rgb01ToCss(
                [
                  Math.min(1, baseCol[0] + it.glow * 0.55),
                  Math.min(1, baseCol[1] + it.glow * 0.55),
                  Math.min(1, baseCol[2] + it.glow * 0.55)
                ],
                0.96
              )
            : rgb01ToCss(baseCol, 0.68);
        ctx.lineWidth = (1.5 + it.glow * 1.4) / Math.max(0.5, sz);
        ctx.stroke(path);
        ctx.restore();
      } else if (isSolid) {
        // High-contrast Swiss/Playdate poster graphic: crisp hard offset shadow + opaque matte fill
        ctx.save();
        ctx.translate(3 / Math.max(0.5, sz), 3.5 / Math.max(0.5, sz));
        ctx.fillStyle = 'rgba(12,14,18,0.88)';
        ctx.fill(path);
        ctx.restore();
        ctx.fillStyle = it.glow > 0.22 ? rgb01ToCss(actColors.c3, 1.0) : rgb01ToCss(baseCol, 1.0);
        ctx.fill(path);
        ctx.strokeStyle = '#111317';
        ctx.lineWidth = 1.8 / Math.max(0.5, sz);
        ctx.stroke(path);
      } else {
        ctx.fillStyle =
          it.glow > 0.1
            ? rgb01ToCss(
                [
                  Math.min(1, baseCol[0] + it.glow * (0.35 + glowKnob * 0.3)),
                  Math.min(1, baseCol[1] + it.glow * (0.35 + glowKnob * 0.3)),
                  Math.min(1, baseCol[2] + it.glow * (0.35 + glowKnob * 0.3))
                ],
                0.94
              )
            : rgb01ToCss(baseCol, 0.54 + (opts.isIdle ? 0.16 : 0));
        ctx.fill(path);

        ctx.strokeStyle =
          it.glow > 0.1
            ? `rgba(255,255,255,${Math.min(1, 0.55 + it.glow * 0.45)})`
            : rgb01ToCss(actColors.c3, 0.38 + it.anticipation * 0.52);
        ctx.lineWidth = (1.2 + it.glow * 1.2) / Math.max(0.5, sz);
        ctx.stroke(path);
      }
      ctx.restore();
    }
  }

  // 6b. Audio-reactive Vector Oscilloscope beam ('osc' fx)
  if (wantOsc && H >= 64) {
    const midY = H * 0.5;
    const amp = Math.min(H * 0.19, 14 + (rigInst.voiceEnergy[0] * 38 + rigInst.voiceEnergy[1] * 30 + rigInst.voiceEnergy[3] * 18) * (0.7 + glowKnob * 0.5));
    const segs = 48;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath();
    for (let s = 0; s <= segs; s++) {
      const u = s / segs;
      const x = W * u;
      const env = Math.sin(u * Math.PI);
      const y =
        midY +
        (Math.sin(u * 16 + t * 14) * 0.55 +
          Math.sin(u * 38 - t * 22) * (0.25 + rigInst.voiceEnergy[3] * 0.35) +
          Math.cos(u * 7 + t * 5) * 0.2) *
          amp *
          env;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = rgb01ToCss(actColors.c2, 0.42);
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = rgb01ToCss(actColors.c3, 0.94);
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();
  }

  // 6c. Minimal Pirate-Broadcast Frequency Lock Reticle ('hud' fx)
  if (wantHud && W >= 140 && H >= 100) {
    const pad = Math.min(W, H) * (0.14 - rigInst.voiceEnergy[1] * 0.025);
    const arm = Math.min(24, Math.min(W, H) * 0.08);
    ctx.save();
    ctx.strokeStyle = rgb01ToCss(actColors.c3, 0.35 + rigInst.voiceEnergy[3] * 0.4);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    // TL
    ctx.moveTo(pad, pad + arm); ctx.lineTo(pad, pad); ctx.lineTo(pad + arm, pad);
    // TR
    ctx.moveTo(W - pad - arm, pad); ctx.lineTo(W - pad, pad); ctx.lineTo(W - pad, pad + arm);
    // BL
    ctx.moveTo(pad, H - pad - arm); ctx.lineTo(pad, H - pad); ctx.lineTo(pad + arm, H - pad);
    // BR
    ctx.moveTo(W - pad - arm, H - pad); ctx.lineTo(W - pad, H - pad); ctx.lineTo(W - pad, H - pad - arm);
    // Subtle center lock cross
    const cx = W * 0.5;
    const cy = H * 0.5;
    const cr = 10 + rigInst.voiceEnergy[0] * 14;
    ctx.moveTo(cx - cr, cy); ctx.lineTo(cx - 4, cy);
    ctx.moveTo(cx + 4, cy); ctx.lineTo(cx + cr, cy);
    ctx.moveTo(cx, cy - cr); ctx.lineTo(cx, cy - 4);
    ctx.moveTo(cx, cy + 4); ctx.lineTo(cx, cy + cr);
    ctx.stroke();
    ctx.restore();
  }

  // 7. Additive Shockwaves & Sparks
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = rigInst.shockwaves.length - 1; i >= 0; i--) {
    const s = rigInst.shockwaves[i];
    s.r += (s.maxR - s.r) * safeDt * 7.5;
    s.alpha -= safeDt * 2.1;
    if (s.alpha <= 0.01) {
      rigInst.shockwaves.splice(i, 1);
      continue;
    }
    ctx.strokeStyle = s.color;
    ctx.globalAlpha = s.alpha * (0.65 + glowKnob * 0.5);
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let i = rigInst.sparks.length - 1; i >= 0; i--) {
    const sp = rigInst.sparks[i];
    sp.life += safeDt;
    if (sp.life >= sp.maxLife) {
      rigInst.sparks.splice(i, 1);
      continue;
    }
    sp.x += sp.vx * safeDt;
    sp.y += sp.vy * safeDt;
    sp.vy += 110 * safeDt;
    const a = 1 - sp.life / sp.maxLife;
    ctx.fillStyle = sp.color;
    ctx.globalAlpha = a * (0.7 + glowKnob * 0.45);
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, sp.size * a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 8. Rhythm Combo Counter & Floating Callouts (only in active Play mode)
  if (opts.showCombo && rigInst.combo >= 2 && H >= 100) {
    ctx.save();
    const fade = Math.min(1, rigInst.comboTimer / 0.6);
    ctx.globalAlpha = fade;
    ctx.font = `800 ${Math.max(11, Math.min(18, H * 0.045))}px "JetBrains Mono", ui-monospace, monospace`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const label = `${rigInst.combo}× COMBO`;
    ctx.fillStyle = 'rgba(10,12,16,0.68)';
    const tw = ctx.measureText(label).width;
    ctx.fillRect(16, 16, tw + 14, 24);
    ctx.strokeStyle = rigInst.combo >= 16 ? '#ff6b2b' : rigInst.combo >= 8 ? '#2ce0a8' : '#ffe066';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(16, 16, tw + 14, 24);
    ctx.fillStyle = ctx.strokeStyle;
    ctx.fillText(label, 23, 21);
    ctx.restore();
  }

  for (let i = rigInst.popups.length - 1; i >= 0; i--) {
    const pop = rigInst.popups[i];
    pop.life += safeDt;
    if (pop.life >= pop.maxLife) {
      rigInst.popups.splice(i, 1);
      continue;
    }
    const p = pop.life / pop.maxLife;
    ctx.save();
    ctx.globalAlpha = 1 - p * p;
    const bounce = pop.scale * (1 + Math.sin(Math.min(1, p * 4) * Math.PI) * 0.22);
    ctx.translate(pop.x, pop.y - p * 34);
    ctx.scale(bounce, bounce);
    ctx.font = '800 14px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillText(pop.text, 0, 1.5);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, 0, 0);
    ctx.restore();
  }

  ctx.restore();
}
