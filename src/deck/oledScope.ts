import { midiToName } from '../audio/zzfxmEngine';
import { type PowerMode, VOICE_COLORS } from '../types/cartridge';

const waveData = new Uint8Array(128);

export interface OledTelemetry {
  analyser: AnalyserNode | null;
  bpm: number;
  voiceEnergy: number[];
  activeNotes: number[];
  isPlaying: boolean;
  recState: 'idle' | 'count-in' | 'recording';
  powerMode?: PowerMode;
  combo?: number;
  mode?: string;
}

/**
 * Renders the recessed Teenage Engineering smoked-glass OLED mini monitor
 * with skin-matched dual-pass phosphor beam (no slow shadowBlur!), graticule ticks,
 * BPM readout, active note name, battery/turbo status, & 4 miniature voice meters.
 */
export function renderOledScope(canvas: HTMLCanvasElement, data: OledTelemetry): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssW = canvas.clientWidth || 120;
  const cssH = canvas.clientHeight || 56;
  const pxW = Math.max(2, Math.floor(cssW * dpr));
  const pxH = Math.max(2, Math.floor(cssH * dpr));
  if (canvas.width !== pxW || canvas.height !== pxH) {
    canvas.width = pxW;
    canvas.height = pxH;
  }

  // Read skin-matched phosphor color from CSS custom property
  const basePhosphor = getComputedStyle(canvas).getPropertyValue('--oled-phosphor').trim() || '#43f5b3';
  const lineCol =
    data.recState === 'recording'
      ? '#ff4d4d'
      : data.recState === 'count-in'
        ? '#ffbe3d'
        : data.powerMode === 'dying'
          ? '#ff7b54'
          : data.powerMode === 'turbo9v'
            ? '#ffe033'
            : basePhosphor;

  ctx.save();
  ctx.scale(dpr, dpr);

  // Smoked dark OLED glass
  ctx.fillStyle = '#0b0e10';
  ctx.fillRect(0, 0, cssW, cssH);

  // Dot-matrix graticule center crosshair & 25/50/75% ticks
  ctx.fillStyle = 'rgba(255,255,255,0.09)';
  const midY = Math.round(cssH * 0.5);
  for (let x = 8; x < cssW - 4; x += 12) {
    ctx.fillRect(x, midY, 1, 1);
  }
  ctx.fillRect(Math.round(cssW * 0.25), 14, 1, 3);
  ctx.fillRect(Math.round(cssW * 0.5), 14, 1, 4);
  ctx.fillRect(Math.round(cssW * 0.75), 14, 1, 3);

  const waveTop = 14;
  const waveH = Math.max(18, cssH - 24);
  const waveMid = waveTop + waveH * 0.5;

  if (data.analyser) {
    data.analyser.getByteTimeDomainData(waveData);
  } else {
    waveData.fill(128);
  }

  // Build waveform path once
  ctx.beginPath();
  for (let i = 0; i < waveData.length; i++) {
    const x = (i / (waveData.length - 1)) * cssW;
    const norm = (waveData[i] - 128) / 128;
    const y = waveMid + norm * (waveH * 0.88);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }

  // Dual-pass phosphor glow (fast on iOS Safari — zero shadowBlur!)
  ctx.save();
  ctx.strokeStyle = lineCol;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.globalAlpha = data.powerMode === 'dying' && Math.random() < 0.08 ? 0.14 : 0.26;
  ctx.lineWidth = 3.6;
  ctx.stroke();
  ctx.globalAlpha = data.powerMode === 'dying' && Math.random() < 0.08 ? 0.55 : 0.98;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();

  // Top telemetry bar
  ctx.font = '700 8.5px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillStyle = lineCol;
  ctx.textBaseline = 'top';
  ctx.fillText(`${Math.round(data.bpm)} BPM`, 5, 3);

  const statusStr = data.activeNotes.length
    ? data.activeNotes.slice(0, 2).map(midiToName).join('+')
    : data.recState === 'recording'
      ? '● REC'
      : data.powerMode === 'dying'
        ? 'LOW BAT'
        : data.powerMode === 'turbo9v'
          ? '9V!'
          : data.combo && data.combo >= 3
            ? `×${data.combo}`
            : data.isPlaying
              ? 'RUN'
              : 'RDY';

  ctx.textAlign = 'right';
  ctx.fillStyle = data.activeNotes.length ? '#ffffff' : lineCol;
  ctx.fillText(statusStr, cssW - 5, 3);
  ctx.textAlign = 'left';

  // Bottom 4 miniature voice LED bars
  const barGap = 4;
  const barW = (cssW - 10 - barGap * 3) / 4;
  const barY = cssH - 6;
  for (let v = 0; v < 4; v++) {
    const bx = 5 + v * (barW + barGap);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(bx, barY, barW, 3);
    const e = Math.max(0, Math.min(1, data.voiceEnergy[v] || 0));
    if (e > 0.02) {
      ctx.fillStyle = VOICE_COLORS[v];
      ctx.fillRect(bx, barY, barW * e, 3);
    }
  }

  ctx.restore();
}
