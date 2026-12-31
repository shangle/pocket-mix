import type { Cartridge, CinemaActor, CinemaScene } from '../types/cartridge';
import type { ActColors, RGB } from './rigRenderer';

export interface CinemaState {
  lastSceneIdx: number;
  trTimer: number;
  trKind: string;
  particles: { x: number; y: number; vx: number; vy: number; s: number; p: number; c: number }[];
  lastWx: string;
  pathCache: Map<string, Path2D>;
}

export function createCinemaState(): CinemaState {
  return {
    lastSceneIdx: -1,
    trTimer: 0,
    trKind: 'cut',
    particles: [],
    lastWx: '',
    pathCache: new Map()
  };
}

function rgb(c: RGB, a = 1): string {
  return `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${a})`;
}

function resolveColor(tok: string | undefined, act: ActColors, fallback: RGB, alpha = 1): string {
  if (!tok) return rgb(fallback, alpha);
  if (tok === 'c1') return rgb(act.c1, alpha);
  if (tok === 'c2') return rgb(act.c2, alpha);
  if (tok === 'c3') return rgb(act.c3, alpha);
  if (tok.startsWith('#')) {
    if (alpha >= 0.99) return tok;
    const h = tok.slice(1);
    const f = h.length === 3 ? h.split('').map((x) => x + x).join('') : h;
    const n = parseInt(f, 16) || 0;
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
  }
  return rgb(fallback, alpha);
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function easeOut(x: number): number {
  const c = clamp(x, 0, 1);
  return 1 - (1 - c) * (1 - c);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/* ============================================================================
   1. ENVIRONMENTS (20 distinct layered illustrated sets over the WebGL sky!)
   ============================================================================ */
function drawEnvironment(
  ctx: CanvasRenderingContext2D,
  env: string,
  W: number,
  H: number,
  t: number,
  beat: number,
  ve: [number, number, number, number],
  act: ActColors
): void {
  const pulse = Math.max(ve[1], ve[3]);
  const c1 = rgb(act.c1, 1);
  const c2 = rgb(act.c2, 1);
  const c3 = rgb(act.c3, 1);

  if (env === 'none') return;

  if (env === 'highway' || env === 'racetrack') {
    const hz = H * 0.5;
    // Distant skyline / mountains
    ctx.fillStyle = 'rgba(12,14,22,0.82)';
    ctx.beginPath();
    ctx.moveTo(0, hz);
    for (let i = 0; i <= 10; i++) {
      const px = (W * i) / 10;
      const py = hz - (20 + Math.abs(Math.sin(i * 1.9 + 0.4)) * 58);
      ctx.lineTo(px, py);
    }
    ctx.lineTo(W, hz);
    ctx.closePath();
    ctx.fill();

    // Asphalt road perspective trapezoid
    ctx.fillStyle = env === 'racetrack' ? '#1c2333' : '#14171f';
    ctx.beginPath();
    ctx.moveTo(W * 0.38, hz);
    ctx.lineTo(W * 0.62, hz);
    ctx.lineTo(W * 1.15, H);
    ctx.lineTo(-W * 0.15, H);
    ctx.closePath();
    ctx.fill();

    // Curbs / guardrails
    const scroll = (t * 4.2) % 1;
    for (let i = 0; i < 10; i++) {
      const z0 = (i + scroll) / 10;
      const z1 = (i + scroll + 0.55) / 10;
      const p0 = z0 * z0;
      const p1 = z1 * z1;
      const y0 = hz + p0 * (H - hz);
      const y1 = hz + p1 * (H - hz);
      const lw0 = W * (0.12 + p0 * 0.53);
      const lw1 = W * (0.12 + p1 * 0.53);
      ctx.fillStyle = env === 'racetrack' ? (i % 2 === 0 ? c2 : '#ffffff') : rgb(act.c2, 0.72);
      ctx.beginPath();
      ctx.moveTo(W * 0.5 - lw0 - 6 * p0, y0);
      ctx.lineTo(W * 0.5 - lw0, y0);
      ctx.lineTo(W * 0.5 - lw1, y1);
      ctx.lineTo(W * 0.5 - lw1 - 6 * p1, y1);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + lw0, y0);
      ctx.lineTo(W * 0.5 + lw0 + 6 * p0, y0);
      ctx.lineTo(W * 0.5 + lw1 + 6 * p1, y1);
      ctx.lineTo(W * 0.5 + lw1, y1);
      ctx.closePath();
      ctx.fill();

      // Center lane dashes
      ctx.fillStyle = env === 'racetrack' ? 'rgba(255,255,255,0.75)' : rgb(act.c3, 0.85);
      const cw = 3 + p0 * 6;
      ctx.fillRect(W * 0.5 - cw * 0.5, y0, cw, (y1 - y0) * 0.65);
    }

    // Passing streetlights
    for (let s = 0; s < 4; s++) {
      const z = ((s / 4) + t * 0.55) % 1;
      const p = z * z;
      const ly = hz + p * (H - hz);
      const lxL = W * 0.5 - W * (0.16 + p * 0.5);
      const lxR = W * 0.5 + W * (0.16 + p * 0.5);
      const ph = 18 + p * 95;
      ctx.strokeStyle = 'rgba(20,24,32,0.9)';
      ctx.lineWidth = 2 + p * 3;
      ctx.beginPath();
      ctx.moveTo(lxL, ly); ctx.lineTo(lxL, ly - ph);
      ctx.moveTo(lxR, ly); ctx.lineTo(lxR, ly - ph);
      ctx.stroke();
      ctx.fillStyle = rgb(act.c3, 0.85);
      ctx.beginPath();
      ctx.arc(lxL, ly - ph, 2 + p * 5, 0, Math.PI * 2);
      ctx.arc(lxR, ly - ph, 2 + p * 5, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (env === 'city' || env === 'rooftop' || env === 'alley') {
    const baseY = env === 'rooftop' ? H * 0.72 : H * 0.78;
    // Back skyline
    const cols = 9;
    const bw = W / cols;
    for (let i = 0; i < cols; i++) {
      const bh = H * (0.22 + ((i * 37) % 10) * 0.032);
      const bx = i * bw;
      const by = baseY - bh;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(14,16,26,0.88)' : 'rgba(22,25,38,0.84)';
      ctx.fillRect(bx, by, bw + 1, bh + H * 0.3);
      // Lit windows
      const colsW = 2;
      for (let wy = 0; wy < 5; wy++) {
        for (let wx = 0; wx < colsW; wx++) {
          const on = ((i * 13 + wy * 7 + wx * 3 + Math.floor(beat * 0.5)) % 4) !== 0;
          if (!on) continue;
          ctx.fillStyle = wy % 2 === 0 ? rgb(act.c3, 0.65) : rgb(act.c2, 0.55);
          ctx.fillRect(bx + 8 + wx * (bw * 0.38), by + 12 + wy * 22, bw * 0.22, 9);
        }
      }
    }
    // Foreground ledge / street
    ctx.fillStyle = '#0d0f14';
    ctx.fillRect(0, baseY, W, H - baseY);
    ctx.strokeStyle = rgb(act.c2, 0.7 + pulse * 0.3);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    ctx.lineTo(W, baseY);
    ctx.stroke();

    if (env === 'alley') {
      // Brick wall side framing + hanging wires
      ctx.fillStyle = 'rgba(18,16,24,0.75)';
      ctx.fillRect(0, 0, W * 0.09, H);
      ctx.fillRect(W * 0.91, 0, W * 0.09, H);
      ctx.strokeStyle = 'rgba(0,0,0,0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, H * 0.24);
      ctx.quadraticCurveTo(W * 0.5, H * 0.32, W, H * 0.22);
      ctx.stroke();
      for (let k = 1; k <= 5; k++) {
        const u = k / 6;
        const bx = W * u;
        const by = H * 0.24 + Math.sin(u * Math.PI) * (H * 0.04);
        ctx.fillStyle = k % 2 ? c2 : c3;
        ctx.beginPath();
        ctx.arc(bx, by + 3, 4 + pulse * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return;
  }

  if (env === 'rain_window') {
    // Cozy warm room frame around a huge rainy window
    ctx.fillStyle = 'rgba(20,16,26,0.55)';
    ctx.fillRect(0, H * 0.72, W, H * 0.28);
    // Distant city bokeh silhouettes inside window
    for (let i = 0; i < 7; i++) {
      const bx = (W * i) / 7;
      const bh = H * (0.14 + ((i * 19) % 7) * 0.03);
      ctx.fillStyle = 'rgba(12,14,24,0.68)';
      ctx.fillRect(bx, H * 0.72 - bh, W / 6.5, bh);
    }
    // Window mullions
    ctx.strokeStyle = '#1b141a';
    ctx.lineWidth = Math.max(8, W * 0.025);
    ctx.strokeRect(0, 0, W, H * 0.72);
    ctx.beginPath();
    ctx.moveTo(W * 0.5, 0);
    ctx.lineTo(W * 0.5, H * 0.72);
    ctx.moveTo(0, H * 0.42);
    ctx.lineTo(W, H * 0.42);
    ctx.stroke();
    // Wooden desk sill
    ctx.fillStyle = '#3b261e';
    ctx.fillRect(0, H * 0.71, W, H * 0.06);
    ctx.fillStyle = '#261813';
    ctx.fillRect(0, H * 0.77, W, H * 0.23);
    // Desk lamp warm glow cone
    const lg = ctx.createRadialGradient(W * 0.8, H * 0.65, 8, W * 0.76, H * 0.7, W * 0.48);
    lg.addColorStop(0, rgb(act.c2, 0.32 + ve[0] * 0.14));
    lg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, H * 0.25, W, H * 0.65);
    return;
  }

  if (env === 'boss_arena' || env === 'dungeon') {
    const fl = H * 0.72;
    // Stone arches
    ctx.fillStyle = 'rgba(18,12,20,0.82)';
    for (let i = 0; i < 4; i++) {
      const px = W * (0.06 + i * 0.29);
      ctx.fillRect(px, H * 0.1, W * 0.09, fl);
    }
    if (env === 'boss_arena') {
      // Glowing lava pit floor
      const lg = ctx.createLinearGradient(0, fl - 20, 0, H);
      lg.addColorStop(0, rgb(act.c2, 0.88));
      lg.addColorStop(1, '#5a0e06');
      ctx.fillStyle = lg;
      ctx.fillRect(0, fl, W, H - fl);
      // Obsidian battle platform
      ctx.fillStyle = '#1b141e';
      roundRect(ctx, W * 0.06, fl - 12, W * 0.88, 32, 10);
      ctx.fill();
      ctx.strokeStyle = rgb(act.c3, 0.7);
      ctx.lineWidth = 3;
      ctx.stroke();
    } else {
      ctx.fillStyle = '#1a1520';
      ctx.fillRect(0, fl, W, H - fl);
      // Flickering wall torches
      for (const tx of [W * 0.2, W * 0.8]) {
        const ty = H * 0.42;
        const flk = 10 + Math.sin(t * 16 + tx) * 3 + pulse * 5;
        const tg = ctx.createRadialGradient(tx, ty, 2, tx, ty, flk * 4.5);
        tg.addColorStop(0, 'rgba(255,230,120,0.65)');
        tg.addColorStop(0.5, rgb(act.c2, 0.22));
        tg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.arc(tx, ty, flk * 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffdf6b';
        ctx.beginPath();
        ctx.arc(tx, ty, flk * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return;
  }

  if (env === 'beach') {
    const seaY = H * 0.52;
    const sandY = H * 0.68;
    // Ocean
    ctx.fillStyle = '#068fa3';
    ctx.fillRect(0, seaY, W, sandY - seaY + 14);
    // Animated foam waves
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3;
    for (let r = 0; r < 3; r++) {
      const wy = seaY + 12 + r * 20 + Math.sin(t * 2.2 + r) * 5;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 24) {
        const y = wy + Math.sin(x * 0.03 + t * 2.5 + r) * 4;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // Warm sand beach curve
    ctx.fillStyle = '#f6d28b';
    ctx.beginPath();
    ctx.moveTo(0, sandY + 10);
    ctx.quadraticCurveTo(W * 0.5, sandY - 22, W, sandY + 8);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    return;
  }

  if (env === 'cafe') {
    const fl = H * 0.7;
    // Striped cafe awning
    const sw = W / 8;
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? c2 : '#faf6ee';
      ctx.fillRect(i * sw, 0, sw + 1, H * 0.14);
      ctx.beginPath();
      ctx.arc(i * sw + sw * 0.5, H * 0.14, sw * 0.5, 0, Math.PI);
      ctx.fill();
    }
    // Warm sidewalk floor & bistro table edge
    ctx.fillStyle = '#d9cbb6';
    ctx.fillRect(0, fl, W, H - fl);
    ctx.fillStyle = '#5c3a28';
    ctx.fillRect(W * 0.12, fl + 10, W * 0.76, 18);
    ctx.fillRect(W * 0.48, fl + 28, W * 0.04, H - fl);
    return;
  }

  if (env === 'space') {
    // Twinkling starfield + subtle nebula ribbon
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    for (let i = 0; i < 28; i++) {
      const sx = ((i * 73) % 100) * 0.01 * W;
      const sy = ((i * 41) % 88) * 0.01 * H;
      const r = 1 + (i % 3) * 0.65 + (Math.sin(t * 3 + i) * 0.5 + 0.5) * 0.8;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (env === 'cathedral' || env === 'palace') {
    const fl = H * 0.76;
    // Grand stained-glass rose window / palace arch
    const wx = W * 0.5;
    const wy = H * 0.34;
    const wr = Math.min(W, H) * 0.23;
    ctx.save();
    ctx.fillStyle = rgb(act.c2, 0.22 + pulse * 0.25);
    ctx.beginPath();
    ctx.arc(wx, wy, wr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = env === 'palace' ? '#e8c14f' : rgb(act.c3, 0.75);
    ctx.lineWidth = 4;
    ctx.stroke();
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + t * 0.15;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + Math.cos(a) * wr, wy + Math.sin(a) * wr);
      ctx.stroke();
    }
    ctx.restore();
    // Side columns
    ctx.fillStyle = env === 'palace' ? '#2e2218' : '#12101c';
    ctx.fillRect(0, 0, W * 0.11, fl);
    ctx.fillRect(W * 0.89, 0, W * 0.11, fl);
    // Checkered marble floor
    ctx.fillStyle = env === 'palace' ? '#3d2c1e' : '#171426';
    ctx.fillRect(0, fl, W, H - fl);
    ctx.strokeStyle = rgb(act.c2, 0.35);
    ctx.lineWidth = 2;
    for (let i = 0; i <= 6; i++) {
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + (i - 3) * W * 0.08, fl);
      ctx.lineTo(W * 0.5 + (i - 3) * W * 0.28, H);
      ctx.stroke();
    }
    return;
  }

  if (env === 'stage' || env === 'studio') {
    const fl = H * 0.74;
    // Sweeping concert spotlights
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const sx = W * (0.2 + i * 0.3);
      const sw = Math.sin(t * (1.2 + i * 0.4) + i * 2) * W * 0.2;
      ctx.fillStyle = i % 2 === 0 ? rgb(act.c2, 0.16 + pulse * 0.14) : rgb(act.c3, 0.14 + pulse * 0.12);
      ctx.beginPath();
      ctx.moveTo(sx - 12, 0);
      ctx.lineTo(sx + 12, 0);
      ctx.lineTo(sx + sw + W * 0.16, fl + 20);
      ctx.lineTo(sx + sw - W * 0.16, fl + 20);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    // Stage deck
    ctx.fillStyle = '#14171e';
    ctx.fillRect(0, fl, W, H - fl);
    ctx.fillStyle = rgb(act.c2, 0.85);
    ctx.fillRect(0, fl, W, 4);
    return;
  }

  if (env === 'circus') {
    const fl = H * 0.75;
    // Red/cream draped curtains on left & right
    ctx.fillStyle = '#b91c2b';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(W * 0.26, 0);
    ctx.quadraticCurveTo(W * 0.12, H * 0.42, W * 0.18, fl);
    ctx.lineTo(0, fl); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(W, 0); ctx.lineTo(W * 0.74, 0);
    ctx.quadraticCurveTo(W * 0.88, H * 0.42, W * 0.82, fl);
    ctx.lineTo(W, fl); ctx.closePath(); ctx.fill();
    // Stage ring floor
    ctx.fillStyle = '#f8e6bd';
    ctx.fillRect(0, fl, W, H - fl);
    ctx.fillStyle = c2;
    ctx.fillRect(0, fl, W, 8);
    return;
  }

  if (env === 'clockwork') {
    ctx.save();
    ctx.strokeStyle = rgb(act.c2, 0.65);
    ctx.lineWidth = 5;
    const gears: [number, number, number, number][] = [
      [W * 0.2, H * 0.34, Math.min(W, H) * 0.22, 0.35],
      [W * 0.82, H * 0.56, Math.min(W, H) * 0.26, -0.28],
      [W * 0.48, H * 0.82, Math.min(W, H) * 0.2, 0.42]
    ];
    for (const [gx, gy, gr, spd] of gears) {
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(t * spd);
      ctx.beginPath();
      ctx.arc(0, 0, gr, 0, Math.PI * 2);
      ctx.stroke();
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2;
        ctx.fillStyle = rgb(act.c2, 0.6);
        ctx.fillRect(Math.cos(a) * gr - 5, Math.sin(a) * gr - 5, 10, 10);
      }
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  if (env === 'subway') {
    const fl = H * 0.72;
    // Tile wall + passing windows
    ctx.fillStyle = '#18212b';
    ctx.fillRect(0, H * 0.16, W, fl - H * 0.16);
    const wScroll = (t * 240) % (W * 0.45);
    for (let i = -1; i < 4; i++) {
      const wx = i * (W * 0.45) - wScroll;
      ctx.fillStyle = '#090d14';
      roundRect(ctx, wx + 18, H * 0.26, W * 0.32, H * 0.28, 14);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 3;
      ctx.stroke();
      // Passing tunnel lights
      ctx.fillStyle = rgb(act.c3, 0.5);
      ctx.fillRect(wx + 32, H * 0.38, W * 0.24, 5);
    }
    // Handrail & hanging straps
    ctx.strokeStyle = '#c8cdd4';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, H * 0.22); ctx.lineTo(W, H * 0.22);
    ctx.stroke();
    // Train floor
    ctx.fillStyle = '#252a33';
    ctx.fillRect(0, fl, W, H - fl);
    ctx.fillStyle = c2;
    ctx.fillRect(0, fl, W, 4);
    return;
  }

  if (env === 'snow_village') {
    const fl = H * 0.72;
    // Rolling snowy hills
    ctx.fillStyle = '#e7eff7';
    ctx.beginPath();
    ctx.moveTo(0, fl);
    ctx.quadraticCurveTo(W * 0.28, fl - 52, W * 0.6, fl - 12);
    ctx.quadraticCurveTo(W * 0.85, fl + 10, W, fl - 30);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    // Cozy cottages with glowing yellow windows
    for (const [cx, cw, ch] of [[W * 0.14, 56, 42], [W * 0.68, 66, 48], [W * 0.42, 46, 36]]) {
      const cy = fl - ch * 0.6;
      ctx.fillStyle = '#1b263b';
      ctx.fillRect(cx, cy, cw, ch);
      ctx.fillStyle = '#33415c';
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy); ctx.lineTo(cx + cw * 0.5, cy - 26); ctx.lineTo(cx + cw + 8, cy);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = `rgba(255,224,102,${0.65 + pulse * 0.35})`;
      ctx.fillRect(cx + cw * 0.32, cy + 12, cw * 0.36, 14);
    }
    return;
  }

  if (env === 'poster') {
    // Clean bold Swiss / Playdate ground stripe
    ctx.fillStyle = c1;
    ctx.fillRect(0, H * 0.72, W, H * 0.28);
    ctx.fillStyle = c3;
    ctx.fillRect(0, H * 0.72, W, 6);
    ctx.strokeStyle = rgb(act.c3, 0.2);
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, W - 28, H - 28);
  }
}

/* ============================================================================
   2. ARTICULATED VECTOR CHARACTERS & PROPS (39+ charming expressive sprites!)
   ============================================================================ */
function drawSprite(
  ctx: CanvasRenderingContext2D,
  s: string,
  col: string,
  col2: string,
  t: number,
  beat: number,
  energy: number,
  prog: number,
  actor: CinemaActor,
  cart: Cartridge,
  pathCache: Map<string, Path2D>
): void {
  const bSin = Math.sin(beat * Math.PI);
  const bAbs = Math.abs(bSin);
  const ink = '#121418';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (s === 'hero') {
    // Hooded Free-Signal synth rebel with visor & flowing scarf!
    ctx.strokeStyle = col2;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-4, -14);
    ctx.quadraticCurveTo(-24 - energy * 10, -10 + Math.sin(t * 10) * 9, -36 - bAbs * 8, 2 + Math.cos(t * 8) * 6);
    ctx.stroke();

    // Legs striding
    const leg = Math.sin(beat * Math.PI * 2) * (actor.a === 'run' ? 16 : actor.a === 'walk' ? 9 : 3);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-6, 12); ctx.lineTo(-6 - leg, 34);
    ctx.moveTo(6, 12); ctx.lineTo(6 + leg, 34);
    ctx.stroke();

    // Hoodie torso
    ctx.fillStyle = col;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    roundRect(ctx, -15, -16, 30, 32, 10);
    ctx.fill(); ctx.stroke();

    // Hood & head
    ctx.beginPath();
    ctx.arc(0, -28, 16, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Visor face
    ctx.fillStyle = '#0d1016';
    roundRect(ctx, -9, -35, 22, 14, 6);
    ctx.fill();
    ctx.fillStyle = col2;
    roundRect(ctx, -5, -31, 15, 5, 2);
    ctx.fill();
    // Headphones
    ctx.fillStyle = '#faf8f2';
    roundRect(ctx, -19, -35, 6, 14, 3);
    ctx.fill(); ctx.stroke();
    return;
  }

  if (s === 'dj') {
    // Turntable table
    ctx.fillStyle = '#1b1f28';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    roundRect(ctx, -38, 6, 76, 26, 6);
    ctx.fill(); ctx.stroke();
    // Spinning twin decks
    for (const dx of [-18, 18]) {
      ctx.fillStyle = col2;
      ctx.beginPath();
      ctx.arc(dx, 14, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // DJ torso & bobbing head
    const bob = bAbs * 6;
    ctx.fillStyle = col;
    roundRect(ctx, -16, -24 + bob, 32, 30, 9);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -36 + bob, 14, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Headphones
    ctx.strokeStyle = col2;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -36 + bob, 16, Math.PI, 0);
    ctx.stroke();
    // Shades
    ctx.fillStyle = '#111';
    ctx.fillRect(-10, -40 + bob, 20, 6);
    return;
  }

  if (s === 'cat') {
    const tail = Math.sin(t * 4) * 10;
    const blink = Math.sin(t * 1.9) > 0.94;
    // Curling tail
    ctx.strokeStyle = col;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-18, 10);
    ctx.quadraticCurveTo(-36, 4 + tail, -30, -18 + tail * 0.5);
    ctx.stroke();
    // Body
    ctx.fillStyle = col;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 6, 22, 18, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Head
    ctx.beginPath();
    ctx.arc(0, -18, 17, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Ears
    for (const ex of [-11, 11]) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(ex - 6, -26);
      ctx.lineTo(ex + (ex > 0 ? 5 : -5), -42);
      ctx.lineTo(ex + 6, -28);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    // Eyes
    ctx.fillStyle = col2;
    if (blink) {
      ctx.fillRect(-9, -20, 6, 2);
      ctx.fillRect(3, -20, 6, 2);
    } else {
      ctx.beginPath();
      ctx.arc(-6, -19, 3.2, 0, Math.PI * 2);
      ctx.arc(6, -19, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Cute headphones
    ctx.strokeStyle = col2;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, -18, 19, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    return;
  }

  if (s === 'car') {
    // Sleek JDM/Outrun coupe with headlights & glowing tail strip!
    ctx.fillStyle = col;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    // Lower body
    roundRect(ctx, -46, -6, 92, 24, 7);
    ctx.fill(); ctx.stroke();
    // Cabin roof
    ctx.beginPath();
    ctx.moveTo(-26, -6); ctx.lineTo(-14, -24); ctx.lineTo(18, -24); ctx.lineTo(30, -6);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Windshield
    ctx.fillStyle = '#101524';
    ctx.beginPath();
    ctx.moveTo(-21, -7); ctx.lineTo(-11, -21); ctx.lineTo(15, -21); ctx.lineTo(24, -7);
    ctx.closePath(); ctx.fill();
    // Headlight beam
    const hg = ctx.createLinearGradient(44, 0, 96, 10);
    hg.addColorStop(0, 'rgba(255,244,180,0.65)');
    hg.addColorStop(1, 'rgba(255,244,180,0)');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(46, 0); ctx.lineTo(100, -10); ctx.lineTo(100, 22); ctx.lineTo(46, 12);
    ctx.closePath(); ctx.fill();
    // Glowing tail bar
    ctx.fillStyle = col2;
    ctx.fillRect(-46, 2, 10, 7);
    // Spinning wheels
    for (const wx of [-26, 26]) {
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(wx, 18, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d4d8dc';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(wx, 18, 5, t * 14, t * 14 + Math.PI * 1.4);
      ctx.stroke();
    }
    return;
  }

  if (s === 'kart') {
    // Turbo exhaust flame
    ctx.fillStyle = col2;
    ctx.beginPath();
    ctx.moveTo(-34, 8);
    ctx.lineTo(-56 - energy * 18 - Math.random() * 8, 2);
    ctx.lineTo(-34, -2);
    ctx.closePath(); ctx.fill();
    // Chassis
    ctx.fillStyle = col;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    roundRect(ctx, -32, -4, 64, 18, 6);
    ctx.fill(); ctx.stroke();
    // Driver helmet
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-4, -16, 14, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = col2;
    roundRect(ctx, 0, -21, 11, 7, 3);
    ctx.fill();
    // Wheels
    for (const wx of [-19, 20]) {
      ctx.fillStyle = '#14161a';
      ctx.beginPath();
      ctx.arc(wx, 15, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (s === 'knight') {
    const swing = actor.a === 'play' || actor.a === 'run' ? Math.sin(beat * Math.PI * 2) * 0.7 : 0;
    // Flowing cape
    ctx.fillStyle = col2;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-6, -12); ctx.lineTo(-28 - bAbs * 8, 18); ctx.lineTo(-8, 16);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Body armor
    ctx.fillStyle = col;
    roundRect(ctx, -13, -12, 26, 28, 7);
    ctx.fill(); ctx.stroke();
    // Helmet & visor
    roundRect(ctx, -14, -36, 28, 24, 8);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#111';
    ctx.fillRect(-9, -26, 18, 6);
    // Plume
    ctx.fillStyle = col2;
    ctx.beginPath();
    ctx.arc(-2, -40, 8, Math.PI * 0.9, Math.PI * 2.1);
    ctx.fill();
    // Sword
    ctx.save();
    ctx.translate(15, 0);
    ctx.rotate(-0.6 + swing);
    ctx.fillStyle = '#eef4ff';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-3, 0); ctx.lineTo(-3, -34); ctx.lineTo(0, -42); ctx.lineTo(3, -34); ctx.lineTo(3, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f0b000';
    ctx.fillRect(-8, -2, 16, 5);
    ctx.restore();
    return;
  }

  if (s === 'dragon') {
    const flap = Math.sin(t * 7) * 16;
    // Wings
    ctx.fillStyle = col2;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -10); ctx.lineTo(-56, -42 + flap); ctx.lineTo(-42, 6 + flap * 0.4); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -10); ctx.lineTo(56, -42 + flap); ctx.lineTo(42, 6 + flap * 0.4); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Body & horned head
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(0, 6, 30, 28, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, -24, 24, 18, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Horns
    ctx.fillStyle = '#ffe066';
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sx * 12, -36); ctx.lineTo(sx * 24, -56); ctx.lineTo(sx * 4, -40);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // Fierce eyes
    ctx.fillStyle = '#ffe033';
    ctx.fillRect(-14, -28, 10, 5);
    ctx.fillRect(4, -28, 10, 5);
    // Bass-triggered fire breath cone!
    if (energy > 0.35 || actor.a === 'shake') {
      ctx.fillStyle = 'rgba(255,140,20,0.82)';
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(-22, 34 + energy * 18);
      ctx.lineTo(22, 34 + energy * 18);
      ctx.closePath(); ctx.fill();
    }
    return;
  }

  if (s === 'drone') {
    // Sweeping red surveillance scanner cone!
    const sweep = Math.sin(t * 2.5) * 28;
    ctx.fillStyle = 'rgba(255,40,60,0.28)';
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(-36 + sweep, 108);
    ctx.lineTo(36 + sweep, 108);
    ctx.closePath(); ctx.fill();
    // Metallic orb body
    ctx.fillStyle = '#1f232c';
    ctx.strokeStyle = '#ff334b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Rotor blades
    ctx.strokeStyle = '#cfd5dd';
    ctx.lineWidth = 3;
    const rw = 16 + Math.sin(t * 40) * 6;
    ctx.beginPath();
    ctx.moveTo(-22 - rw * 0.5, -18); ctx.lineTo(-22 + rw * 0.5, -18);
    ctx.moveTo(22 - rw * 0.5, -18); ctx.lineTo(22 + rw * 0.5, -18);
    ctx.stroke();
    // Glowing red eye
    ctx.fillStyle = '#ff334b';
    ctx.beginPath();
    ctx.arc(sweep * 0.14, 2, 6 + energy * 2.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (s === 'suit') {
    // Corporate EULA enforcer
    ctx.fillStyle = '#1c1f26';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    roundRect(ctx, -16, -14, 32, 36, 6);
    ctx.fill(); ctx.stroke();
    // Red tie
    ctx.fillStyle = '#e03131';
    ctx.beginPath();
    ctx.moveTo(-3, -12); ctx.lineTo(3, -12); ctx.lineTo(5, 10); ctx.lineTo(0, 16); ctx.lineTo(-5, 10);
    ctx.closePath(); ctx.fill();
    // Head + dark shades
    ctx.fillStyle = '#e8dfd5';
    ctx.beginPath();
    ctx.arc(0, -28, 13, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#111';
    ctx.fillRect(-10, -32, 20, 6);
    return;
  }

  if (s === 'bot') {
    const hop = bAbs * 5;
    // Antenna
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -30 - hop); ctx.lineTo(0, -44 - hop); ctx.stroke();
    ctx.fillStyle = col2;
    ctx.beginPath();
    ctx.arc(0, -46 - hop, 5, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Chassis box
    ctx.fillStyle = col;
    roundRect(ctx, -20, -28 - hop, 40, 36, 9);
    ctx.fill(); ctx.stroke();
    // Glowing OLED face
    ctx.fillStyle = '#0d1115';
    roundRect(ctx, -14, -20 - hop, 28, 16, 4);
    ctx.fill();
    ctx.fillStyle = col2;
    const wink = Math.sin(beat * Math.PI) > 0.7;
    ctx.fillRect(-9, -15 - hop, 6, wink ? 2 : 6);
    ctx.fillRect(3, -15 - hop, 6, 6);
    // Feet
    ctx.fillStyle = '#222';
    ctx.fillRect(-14, 10, 10, 8);
    ctx.fillRect(4, 10, 10, 8);
    return;
  }

  if (s === 'king') {
    ctx.fillStyle = col;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 6, 20, 22, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Golden crown
    ctx.fillStyle = '#ffd43b';
    ctx.beginPath();
    ctx.moveTo(-16, -14); ctx.lineTo(-16, -34); ctx.lineTo(-6, -24); ctx.lineTo(0, -38);
    ctx.lineTo(6, -24); ctx.lineTo(16, -34); ctx.lineTo(16, -14);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Sneaky glowing eyes
    ctx.fillStyle = col2;
    ctx.beginPath();
    ctx.arc(-6, -2, 3.5, 0, Math.PI * 2);
    ctx.arc(6, -2, 3.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (s === 'ghost') {
    ctx.fillStyle = col;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    const wv = Math.sin(t * 9) * 4;
    ctx.beginPath();
    ctx.arc(0, -10, 18, Math.PI, 0);
    ctx.lineTo(18, 18 + wv);
    ctx.lineTo(9, 10 - wv);
    ctx.lineTo(0, 18 + wv);
    ctx.lineTo(-9, 10 - wv);
    ctx.lineTo(-18, 18 + wv);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(-6, -10, 3.5, 0, Math.PI * 2);
    ctx.arc(6, -10, 3.5, 0, Math.PI * 2);
    ctx.ellipse(0, -1, 4, 5 + energy * 3, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (s === 'dancer' || s === 'musician') {
    const sway = Math.sin(beat * Math.PI * 2) * 8;
    ctx.strokeStyle = col;
    ctx.lineWidth = 7;
    // Waving arms
    ctx.beginPath();
    ctx.moveTo(-10, -8); ctx.lineTo(-26, -24 + sway);
    ctx.moveTo(10, -8); ctx.lineTo(26, -24 - sway);
    // Kicking legs
    ctx.moveTo(-6, 12); ctx.lineTo(-14 - sway * 0.6, 34);
    ctx.moveTo(6, 12); ctx.lineTo(14 + sway * 0.6, 34);
    ctx.stroke();
    // Body + head
    ctx.fillStyle = col;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    roundRect(ctx, -12, -16, 24, 28, 8);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = col2;
    ctx.beginPath();
    ctx.arc(0, -29, 12, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    if (s === 'musician') {
      // Instrument silhouette across chest
      ctx.fillStyle = '#ffd43b';
      ctx.save();
      ctx.rotate(-0.35);
      roundRect(ctx, -20, -2, 40, 10, 4);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (s === 'astro') {
    // Jetpack flame
    ctx.fillStyle = col2;
    ctx.beginPath();
    ctx.moveTo(-22, 10); ctx.lineTo(-26, 26 + energy * 10); ctx.lineTo(-14, 10);
    ctx.closePath(); ctx.fill();
    // Suit body
    ctx.fillStyle = '#f2f4f8';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    roundRect(ctx, -16, -12, 32, 30, 10);
    ctx.fill(); ctx.stroke();
    // Helmet & reflective gold visor
    ctx.beginPath();
    ctx.arc(0, -24, 18, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f5b027';
    roundRect(ctx, -11, -32, 22, 15, 7);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillRect(-7, -29, 9, 4);
    return;
  }

  if (s === 'skull') {
    const jaw = energy * 8;
    ctx.fillStyle = col;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -8, 20, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    roundRect(ctx, -12, 6 + jaw, 24, 12, 4);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(-8, -8, 5, 0, Math.PI * 2);
    ctx.arc(8, -8, 5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (s === 'bird') {
    const fl = Math.sin(t * 11) * 14;
    ctx.fillStyle = col;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Wing
    ctx.fillStyle = col2;
    ctx.beginPath();
    ctx.moveTo(-4, -2); ctx.lineTo(-16, -18 + fl); ctx.lineTo(10, -4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Beak
    ctx.fillStyle = '#ff922b';
    ctx.beginPath();
    ctx.moveTo(14, -4); ctx.lineTo(28, 1); ctx.lineTo(14, 5);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    return;
  }

  if (s === 'crowd') {
    ctx.fillStyle = col;
    for (let i = -3; i <= 3; i++) {
      const x = i * 38;
      const bounce = Math.abs(Math.sin(beat * Math.PI + i * 0.9)) * (10 + energy * 10);
      ctx.beginPath();
      ctx.arc(x, -16 - bounce, 14, 0, Math.PI * 2);
      ctx.fill();
      roundRect(ctx, x - 16, -4 - bounce, 32, 34, 8);
      ctx.fill();
    }
    return;
  }

  /* ==================== PROPS ==================== */
  if (s === 'boombox') {
    const bump = 1 + energy * 0.14;
    ctx.fillStyle = col;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    roundRect(ctx, -36, -18, 72, 36, 7);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-20, -18); ctx.lineTo(-20, -28); ctx.lineTo(20, -28); ctx.lineTo(20, -18);
    ctx.stroke();
    for (const sx of [-19, 19]) {
      ctx.fillStyle = '#15181e';
      ctx.beginPath();
      ctx.arc(sx, 2, 12 * bump, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = col2;
      ctx.beginPath();
      ctx.arc(sx, 2, 4.5 * bump, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (s === 'speaker') {
    const bump = 1 + energy * 0.15;
    ctx.fillStyle = '#191d24';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    roundRect(ctx, -22, -40, 44, 80, 7);
    ctx.fill(); ctx.stroke();
    for (const sy of [-18, 18]) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, sy, 14 * bump, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(0, sy, 5 * bump, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (s === 'tower') {
    // Pirate radio mast + pulsing broadcast rings!
    ctx.strokeStyle = '#dde4ee';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-18, 42); ctx.lineTo(0, -40); ctx.lineTo(18, 42);
    ctx.moveTo(-12, 18); ctx.lineTo(12, 18);
    ctx.moveTo(-7, -8); ctx.lineTo(7, -8);
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(0, -42, 7 + energy * 3, 0, Math.PI * 2);
    ctx.fill();
    for (let k = 0; k < 3; k++) {
      const rp = ((t * 1.1 + k * 0.33) % 1);
      ctx.strokeStyle = resolveColor(actor.c || 'c2', { actIndex: 0, c1: [1, 0.3, 0], c2: [1, 0.3, 0], c3: [1, 0.9, 0.3] }, [1, 0.4, 0], (1 - rp) * 0.85);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -42, 12 + rp * 54, 0, Math.PI * 2);
      ctx.stroke();
    }
    return;
  }

  if (s === 'hpbar') {
    // Boss health bar draining smoothly from 100% -> 0% over the track!
    const hp = clamp(1 - prog * 1.05, 0, 1);
    ctx.fillStyle = '#11141a';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    roundRect(ctx, -64, -10, 128, 20, 6);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = hp > 0.35 ? col : '#ff2a2a';
    roundRect(ctx, -60, -6, 120 * hp, 12, 4);
    ctx.fill();
    return;
  }

  if (s === 'sign') {
    ctx.fillStyle = '#14171f';
    ctx.strokeStyle = col;
    ctx.lineWidth = 3.5;
    roundRect(ctx, -58, -18, 116, 36, 8);
    ctx.fill(); ctx.stroke();
    if (actor.say) {
      ctx.fillStyle = col2;
      ctx.font = '800 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(actor.say.toUpperCase(), 0, 0);
    }
    return;
  }

  if (s === 'coffee' || s === 'ramen') {
    // Rising steam lines
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2.5;
    for (const sx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(sx, -16);
      ctx.quadraticCurveTo(sx + Math.sin(t * 4 + sx) * 6, -28, sx, -40);
      ctx.stroke();
    }
    ctx.fillStyle = col;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-22, -10); ctx.lineTo(22, -10); ctx.lineTo(15, 16); ctx.lineTo(-15, 16);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    return;
  }

  if (s === 'vinyl') {
    ctx.save();
    ctx.rotate(t * 2.4);
    ctx.fillStyle = '#14161a';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (s === 'piano' || s === 'organ') {
    ctx.fillStyle = '#1c1824';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    if (s === 'organ') {
      for (let i = -3; i <= 3; i++) {
        const ph = 42 + (3 - Math.abs(i)) * 12 + energy * 6;
        ctx.fillStyle = col;
        roundRect(ctx, i * 11 - 4, -ph, 8, ph + 8, 3);
        ctx.fill(); ctx.stroke();
      }
    }
    roundRect(ctx, -38, -8, 76, 26, 5);
    ctx.fill(); ctx.stroke();
    for (let k = 0; k < 8; k++) {
      ctx.fillStyle = '#faf8f2';
      ctx.fillRect(-34 + k * 8.6, 2, 7.2, 12);
    }
    return;
  }

  if (s === 'palm') {
    ctx.strokeStyle = '#6c4829';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(0, 40);
    ctx.quadraticCurveTo(-12, 0, 4, -26);
    ctx.stroke();
    ctx.fillStyle = col;
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI + (k / 4) * Math.PI * 1.15 + Math.sin(t * 2 + k) * 0.08;
      ctx.beginPath();
      ctx.moveTo(4, -26);
      ctx.quadraticCurveTo(4 + Math.cos(a) * 24, -36 + Math.sin(a) * 14, 4 + Math.cos(a) * 44, -20 + Math.sin(a) * 22);
      ctx.strokeStyle = col;
      ctx.lineWidth = 7;
      ctx.stroke();
    }
    return;
  }

  if (s === 'trophy' || s === 'crown') {
    ctx.fillStyle = '#ffd43b';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    if (s === 'crown') {
      ctx.beginPath();
      ctx.moveTo(-20, 10); ctx.lineTo(-22, -14); ctx.lineTo(-8, -2); ctx.lineTo(0, -18);
      ctx.lineTo(8, -2); ctx.lineTo(22, -14); ctx.lineTo(20, 10);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      roundRect(ctx, -18, -22, 36, 24, 8);
      ctx.fill(); ctx.stroke();
      ctx.fillRect(-5, 2, 10, 14);
      ctx.fillRect(-16, 14, 32, 8);
      ctx.strokeRect(-16, 14, 32, 8);
    }
    return;
  }

  if (s === 'chest') {
    ctx.fillStyle = '#8d4f20';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    roundRect(ctx, -24, -14, 48, 30, 6);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd43b';
    ctx.fillRect(-24, -2, 48, 5);
    ctx.fillRect(-5, -6, 10, 12);
    return;
  }

  if (s === 'portal' || s === 'planet' || s === 'ufo') {
    if (s === 'planet') {
      ctx.fillStyle = col;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = col2;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 44, 11, -0.25, 0, Math.PI * 2);
      ctx.stroke();
    } else if (s === 'ufo') {
      ctx.fillStyle = 'rgba(110,255,210,0.22)';
      ctx.beginPath();
      ctx.moveTo(-14, 8); ctx.lineTo(-34, 62); ctx.lineTo(34, 62); ctx.lineTo(14, 8);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = col2;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -4, 14, Math.PI, 0);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(0, 2, 32, 10, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else {
      for (let k = 3; k >= 1; k--) {
        ctx.strokeStyle = k % 2 ? col : col2;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(0, 0, (12 + k * 11) * (1 + energy * 0.1), (18 + k * 14) * (1 + energy * 0.1), 0, t * 2, t * 2 + Math.PI * 1.8);
        ctx.stroke();
      }
    }
    return;
  }

  if (s === 'bell') {
    ctx.save();
    ctx.rotate(Math.sin(beat * Math.PI) * 0.35);
    ctx.fillStyle = col;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-12, -20);
    ctx.quadraticCurveTo(-20, 6, -26, 18);
    ctx.lineTo(26, 18);
    ctx.quadraticCurveTo(20, 6, 12, -20);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff5cc';
    ctx.beginPath();
    ctx.arc(0, 20, 6, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.restore();
    return;
  }

  if (s === 'sword' || s === 'heart' || s === 'bolt') {
    ctx.fillStyle = col;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    if (s === 'sword') {
      ctx.beginPath();
      ctx.moveTo(-4, 14); ctx.lineTo(-4, -24); ctx.lineTo(0, -34); ctx.lineTo(4, -24); ctx.lineTo(4, 14);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd43b';
      ctx.fillRect(-12, 10, 24, 6);
    } else if (s === 'heart') {
      ctx.beginPath();
      ctx.moveTo(0, -6); ctx.bezierCurveTo(14, -26, 30, -2, 0, 22);
      ctx.bezierCurveTo(-30, -2, -14, -26, 0, -6);
      ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(4, -24); ctx.lineTo(-14, 2); ctx.lineTo(-1, 2); ctx.lineTo(-6, 24); ctx.lineTo(15, -4); ctx.lineTo(1, -4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    return;
  }

  // Fallback: custom SVG Path2D from cart.shapes
  const rawPath = cart.shapes?.[s];
  if (rawPath) {
    let p = pathCache.get(rawPath);
    if (!p) {
      try {
        p = new Path2D(rawPath);
        pathCache.set(rawPath, p);
      } catch {
        return;
      }
    }
    ctx.fillStyle = col;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.5;
    ctx.fill(p);
    ctx.stroke(p);
  }
}

/* ============================================================================
   3. WEATHER PARTICLES
   ============================================================================ */
function stepWeather(
  ctx: CanvasRenderingContext2D,
  wx: string,
  W: number,
  H: number,
  dt: number,
  act: ActColors,
  state: CinemaState
): void {
  if (!wx || wx === 'none') {
    state.particles.length = 0;
    state.lastWx = '';
    return;
  }
  const count = wx === 'rain' || wx === 'speed' ? 28 : 18;
  if (state.lastWx !== wx || state.particles.length < count) {
    state.lastWx = wx;
    state.particles = [];
    for (let i = 0; i < count; i++) {
      state.particles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: wx === 'rain' ? -45 : wx === 'speed' ? -360 : (Math.random() - 0.5) * 42,
        vy: wx === 'rain' ? 380 + Math.random() * 140 : wx === 'snow' || wx === 'petals' ? 42 + Math.random() * 44 : wx === 'embers' || wx === 'hearts' || wx === 'notes' || wx === 'smoke' ? -48 - Math.random() * 40 : wx === 'confetti' ? 75 + Math.random() * 65 : 0,
        s: 2 + Math.random() * 3.5,
        p: Math.random() * Math.PI * 2,
        c: i % 3
      });
    }
  }
  ctx.save();
  for (const pt of state.particles) {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.p += dt * 3;
    if (pt.y > H + 12) { pt.y = -10; pt.x = Math.random() * W; }
    if (pt.y < -16) { pt.y = H + 10; pt.x = Math.random() * W; }
    if (pt.x < -20) pt.x = W + 16;
    if (pt.x > W + 20) pt.x = -16;

    const col = pt.c === 0 ? rgb(act.c2, 0.85) : pt.c === 1 ? rgb(act.c3, 0.85) : 'rgba(255,255,255,0.85)';
    if (wx === 'rain') {
      ctx.strokeStyle = 'rgba(210,235,255,0.52)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x - 4, pt.y + 18);
      ctx.stroke();
    } else if (wx === 'speed') {
      ctx.strokeStyle = rgb(act.c3, 0.55);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x + 42, pt.y);
      ctx.stroke();
    } else if (wx === 'notes') {
      ctx.fillStyle = col;
      ctx.font = `700 ${Math.round(12 + pt.s)}px sans-serif`;
      ctx.fillText(pt.c === 0 ? '♪' : '♫', pt.x, pt.y);
    } else if (wx === 'hearts') {
      ctx.fillStyle = '#ff4da6';
      ctx.font = `700 ${Math.round(10 + pt.s)}px sans-serif`;
      ctx.fillText('♥', pt.x, pt.y);
    } else if (wx === 'confetti') {
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.p);
      ctx.fillStyle = col;
      ctx.fillRect(-pt.s, -pt.s * 0.5, pt.s * 2, pt.s);
      ctx.restore();
    } else {
      ctx.fillStyle = wx === 'smoke' ? 'rgba(220,220,230,0.35)' : col;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/* ============================================================================
   4. FILM LOOK, CAPTIONS & TRANSITIONS
   ============================================================================ */
function drawFilmFx(ctx: CanvasRenderingContext2D, fx: string | undefined, W: number, H: number, t: number): void {
  if (!fx || fx === 'clean') return;
  ctx.save();
  if (fx === 'cinema') {
    const bar = Math.round(H * 0.065);
    ctx.fillStyle = '#050608';
    ctx.fillRect(0, 0, W, bar);
    ctx.fillRect(0, H - bar, W, bar);
  } else if (fx === 'vhs') {
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1.5);
    if (Math.sin(t * 6) > -0.2) {
      ctx.fillStyle = '#ff3b30';
      ctx.beginPath();
      ctx.arc(22, Math.max(66, H * 0.11), 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '800 10px "JetBrains Mono", monospace';
      ctx.fillText(`REC  ${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t) % 60).padStart(2, '0')}`, 32, Math.max(69, H * 0.11 + 3));
    }
  } else if (fx === 'noir') {
    const vg = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.25, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.62)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  } else if (fx === 'crt' || fx === '8bit') {
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = fx === '8bit' ? 6 : 2;
    ctx.strokeRect(3, 3, W - 6, H - 6);
  }
  ctx.restore();
}

function drawCaption(
  ctx: CanvasRenderingContext2D,
  sc: CinemaScene,
  localP: number,
  W: number,
  H: number,
  act: ActColors,
  isCompact: boolean
): void {
  if (!sc.txt && !sc.sub) return;
  const pop = easeOut(Math.min(1, localP * 6.5));
  const style = sc.ts || 'title';
  const yBase = style === 'sub' ? H * 0.73 : isCompact ? H * 0.22 : H * 0.19;
  const fs = isCompact ? Math.max(11, Math.min(17, W * 0.055)) : Math.max(16, Math.min(27, W * 0.068));

  ctx.save();
  ctx.translate(W * 0.5, yBase);
  ctx.scale(0.86 + pop * 0.14, 0.86 + pop * 0.14);
  ctx.globalAlpha = pop;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (sc.txt) {
    ctx.font = `800 ${fs}px "Space Grotesk", sans-serif`;
    const txt = sc.txt.toUpperCase();
    const tw = ctx.measureText(txt).width;
    if (style === 'comic') {
      ctx.fillStyle = rgb(act.c2, 1);
      ctx.strokeStyle = '#111317';
      ctx.lineWidth = 3;
      roundRect(ctx, -tw * 0.5 - 12, -fs * 0.72, tw + 24, fs * 1.44, 10);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillText(txt, 0, 1);
    } else if (style === 'hud') {
      ctx.fillStyle = 'rgba(10,12,18,0.72)';
      ctx.strokeStyle = rgb(act.c3, 0.85);
      ctx.lineWidth = 1.6;
      roundRect(ctx, -tw * 0.5 - 10, -fs * 0.65, tw + 20, fs * 1.3, 4);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = rgb(act.c3, 1);
      ctx.fillText(txt, 0, 1);
    } else {
      ctx.lineWidth = Math.max(3, fs * 0.18);
      ctx.strokeStyle = '#0d0f14';
      ctx.strokeText(txt, 0, 0);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(txt, 0, 0);
    }
  }

  if (sc.sub && !isCompact) {
    const sfs = Math.max(11, Math.min(15, W * 0.036));
    ctx.font = `700 ${sfs}px "JetBrains Mono", monospace`;
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(0,0,0,0.85)';
    ctx.strokeText(sc.sub, 0, fs * 1.15);
    ctx.fillStyle = rgb(act.c3, 0.95);
    ctx.fillText(sc.sub, 0, fs * 1.15);
  }
  ctx.restore();
}

function drawBubble(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, W: number, isCompact: boolean): void {
  const fs = isCompact ? 9 : 11;
  ctx.save();
  ctx.font = `800 ${fs}px "JetBrains Mono", monospace`;
  const tw = ctx.measureText(text).width;
  const bw = tw + 14;
  const bh = fs + 10;
  const bx = clamp(x, bw * 0.5 + 8, W - bw * 0.5 - 8);
  const by = Math.max(bh + 8, y);

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = 2;
  roundRect(ctx, bx - bw * 0.5, by - bh, bw, bh, 7);
  ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#111317';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bx, by - bh * 0.5 + 0.5);
  ctx.restore();
}

function drawTransition(ctx: CanvasRenderingContext2D, state: CinemaState, W: number, H: number): void {
  if (state.trTimer <= 0 || state.trKind === 'cut') return;
  const a = clamp(state.trTimer / 0.34, 0, 1);
  ctx.save();
  if (state.trKind === 'flash') {
    ctx.fillStyle = `rgba(255,255,255,${a * 0.88})`;
    ctx.fillRect(0, 0, W, H);
  } else if (state.trKind === 'fade') {
    ctx.fillStyle = `rgba(8,10,14,${a})`;
    ctx.fillRect(0, 0, W, H);
  } else if (state.trKind === 'wipe') {
    ctx.fillStyle = '#ff5000';
    ctx.fillRect(0, 0, W * a, H);
  } else if (state.trKind === 'glitch') {
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? `rgba(255,40,120,${a * 0.7})` : `rgba(0,240,255,${a * 0.7})`;
      ctx.fillRect(Math.random() * W * 0.4, (i / 6) * H, W * 0.6, H * 0.1);
    }
  } else if (state.trKind === 'iris') {
    const r = (1 - a) * Math.hypot(W, H) * 0.65;
    ctx.fillStyle = '#080a0e';
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.arc(W * 0.5, H * 0.5, Math.max(1, r), 0, Math.PI * 2, true);
    ctx.fill();
  }
  ctx.restore();
}

/* ============================================================================
   5. MAIN ENTRY POINT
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
  isCompact = false
): void {
  const scenes = cart.mv;
  if (!scenes || scenes.length === 0) return;

  const safeDur = Math.max(1, duration);
  const prog = (((t % safeDur) + safeDur) % safeDur) / safeDur;
  const beat = t * (bpm / 60);

  let sIdx = 0;
  for (let i = 0; i < scenes.length; i++) {
    if (prog >= scenes[i].t) sIdx = i;
  }
  const sc = scenes[sIdx];
  const nextT = sIdx + 1 < scenes.length ? scenes[sIdx + 1].t : 1.0;
  const localP = clamp((prog - sc.t) / Math.max(0.01, nextT - sc.t), 0, 1);

  if (state.lastSceneIdx !== -1 && state.lastSceneIdx !== sIdx) {
    state.trKind = sc.tr || 'flash';
    state.trTimer = 0.34;
  }
  state.lastSceneIdx = sIdx;
  if (state.trTimer > 0) state.trTimer = Math.max(0, state.trTimer - dt);

  ctx.save();
  // Camera choreography
  const cam = sc.cam || 'static';
  let cx = W * 0.5;
  let cy = H * 0.5;
  let cz = 1.0;
  let crot = 0;
  if (cam === 'zoom_in') cz = 1.0 + localP * 0.16;
  else if (cam === 'zoom_out') cz = 1.16 - localP * 0.16;
  else if (cam === 'pan_r') { cz = 1.12; cx += (localP - 0.5) * -W * 0.08; }
  else if (cam === 'pan_l') { cz = 1.12; cx += (localP - 0.5) * W * 0.08; }
  else if (cam === 'dolly') { cz = 1.02 + localP * 0.2; cy += localP * H * 0.04; }
  else if (cam === 'handheld') { cx += Math.sin(t * 1.9) * 6; cy += Math.cos(t * 2.4) * 5; }
  else if (cam === 'tilt_beat') { crot = Math.sin(beat * Math.PI * 0.5) * 0.045 * (0.5 + ve[3] * 0.5); cz = 1.06; }
  else if (cam === 'shake') { const sh = 3 + ve[3] * 8; cx += (Math.random() - 0.5) * sh; cy += (Math.random() - 0.5) * sh; cz = 1.04; }

  ctx.translate(cx, cy);
  ctx.rotate(crot);
  ctx.scale(cz, cz);
  ctx.translate(-W * 0.5, -H * 0.5);

  // Set / Environment backdrop
  drawEnvironment(ctx, sc.env || 'stage', W, H, t, beat, ve, act);

  // Actors & Props
  const baseScale = Math.min(1.25, Math.max(0.45, Math.min(W, H) / 360));
  for (const actor of sc.cast || []) {
    const eP = actor.a === 'run' || actor.a === 'drift' ? localP : easeOut(localP);
    const ax = W * (actor.p[0] + ((actor.to ? actor.to[0] : actor.p[0]) - actor.p[0]) * eP);
    let ay = H * (actor.p[1] + ((actor.to ? actor.to[1] : actor.p[1]) - actor.p[1]) * eP);
    const en = ve[clamp(actor.v ?? 0, 0, 3)];
    const zBase = (actor.z ?? 1) + ((actor.z2 ?? actor.z ?? 1) - (actor.z ?? 1)) * eP;
    let scX = baseScale * zBase;
    let scY = baseScale * zBase;
    let rot = ((actor.r ?? 0) * Math.PI) / 180;
    let dx = 0;

    // Expressive animation behaviors
    const anim = actor.a || 'idle';
    if (anim === 'bounce') {
      const b = Math.abs(Math.sin(beat * Math.PI));
      ay -= b * (14 + en * 14) * baseScale;
      scX *= 1 + (1 - b) * 0.08;
      scY *= 1 - (1 - b) * 0.06;
    } else if (anim === 'dance') {
      const sw = Math.sin(beat * Math.PI);
      dx = sw * 6 * baseScale;
      ay -= Math.abs(sw) * 8 * baseScale;
      rot += sw * 0.14;
    } else if (anim === 'walk') {
      ay -= Math.abs(Math.sin(beat * Math.PI * 2)) * 6 * baseScale;
      rot += Math.sin(beat * Math.PI * 2) * 0.06;
    } else if (anim === 'run') {
      ay -= Math.abs(Math.sin(beat * Math.PI * 2)) * 10 * baseScale;
      rot += 0.12;
    } else if (anim === 'drift') {
      rot -= 0.08 + Math.sin(t * 5) * 0.05;
      ay += Math.sin(t * 14) * 2;
    } else if (anim === 'fly') {
      ay += Math.sin(t * 3.8 + actor.p[0] * 5) * 14 * baseScale;
      rot += Math.cos(t * 3.8) * 0.1;
    } else if (anim === 'shake') {
      dx = (Math.random() - 0.5) * (4 + en * 10);
      ay += (Math.random() - 0.5) * (3 + en * 6);
    } else if (anim === 'spin') {
      rot += t * 3.2;
    } else if (anim === 'stalk') {
      const st = Math.floor(beat * 0.5);
      ay -= Math.abs(Math.sin(beat * Math.PI * 0.5)) * 7 * baseScale;
      rot += (st % 2 ? 1 : -1) * 0.09;
    } else if (anim === 'play') {
      const k = 1 + en * 0.18;
      scX *= k;
      scY *= k;
      rot += Math.sin(beat * Math.PI) * 0.08;
    }

    const col = resolveColor(actor.c, act, act.c2);
    const col2 = resolveColor(actor.c2, act, act.c3);

    ctx.save();
    ctx.translate(ax + dx, ay);
    ctx.rotate(rot);
    ctx.scale(actor.fl ? -scX : scX, scY);
    drawSprite(ctx, actor.s, col, col2, t, beat, en, prog, actor, cart, state.pathCache);
    ctx.restore();

    if (actor.say && actor.s !== 'sign') {
      drawBubble(ctx, actor.say, ax + dx, ay - 52 * Math.max(0.65, scY), W, isCompact);
    }
  }

  ctx.restore();

  // Weather, Film Grading, Story Captions & Scene Transitions
  stepWeather(ctx, sc.wx || '', W, H, dt, act, state);
  drawFilmFx(ctx, sc.fx, W, H, t);
  drawCaption(ctx, sc, localP, W, H, act, isCompact);
  drawTransition(ctx, state, W, H);
}
