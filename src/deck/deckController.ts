import type { CapColorToken, Cartridge, DeckModule } from '../types/cartridge';
import { CAP_COLOR_MAP, GRID_COLS, GRID_ROWS, PERF_FX_MAP, VOICE_COLORS, VOICE_NAMES } from '../types/cartridge';
import { assignModuleIds, canPlaceModule, escapeHtml } from '../codec/cartridgeCodec';
import { ZzfxmEngine, midiToName } from '../audio/zzfxmEngine';
import {
  computeSmartHarmony,
  findFirstFreeSlot,
  getCartMusicAnalysis,
  invalidateCartAnalysis,
  rotateOrCycleModule,
  STUDIO_PARTS_TRAY
} from './moduleDefs';
import { renderOledScope } from './oledScope';

export interface DeckCallbacks {
  onDeckChanged: () => void;
  onKnobParam: (mode: string, norm: number) => void;
  onFxToggle: (mode: string, on: boolean) => void;
  onVoiceMuteChanged: (voice: number, muted: boolean) => void;
  onLiveHit: (voice: number, beatPhase: number) => void;
  onBpmChanged: (bpm: number) => void;
  onShowToast: (msg: string) => void;
}

const CAP_CLASS: Record<CapColorToken, string> = {
  o: 'cap-o',
  c: 'cap-c',
  d: 'cap-d',
  g: 'cap-g',
  b: 'cap-b',
  y: 'cap-y'
};

/**
 * Interactive 6x4 Snap-Circuits × Teenage Engineering Pegboard Controller.
 * - XSS-safe HTML escaping for every untrusted URL label/mode
 * - Multi-touch safe per-element active pointer tracking & stuck-note protection
 * - Junior Mode bar-locked phrase stepping + bass-root chord-aware Smart Harmony + anti-soup comping
 * - Momentary Punch-In FX pads (stutter / stop / sweep / drop / crush / dub)
 * - Decoupled stationary-light knurled rotary knobs, tick-ruled saddle faders, I/O bat switches
 * - True drag-from-tray AND 1-tap snap-in onto open pegs in Studio Edit Mode
 */
export class DeckController {
  private container: HTMLElement;
  private gridEl!: HTMLDivElement;
  private traceSvg!: SVGSVGElement;
  private modulesLayer!: HTMLDivElement;
  private ghostEl!: HTMLDivElement;
  private trayEl!: HTMLDivElement;
  private inspectorEl!: HTMLDivElement;
  private dockHost: HTMLElement | null = null;
  private dockTab: 'parts' | 'wire' = 'parts';
  private dockTabBtns: HTMLButtonElement[] = [];
  private dockPanels: Record<'parts' | 'wire', HTMLElement | null> = { parts: null, wire: null };
  private dockCueEl: HTMLElement | null = null;
  private targetPeg: { x: number; y: number } | null = null;
  private pegCells: HTMLDivElement[] = [];
  private animSnapId: string | null = null;
  private animRotateId: string | null = null;

  private cart: Cartridge | null = null;
  private modules: DeckModule[] = [];
  private engine: ZzfxmEngine;
  private callbacks: DeckCallbacks;

  public studioMode = false;
  public isChassisFlipped = false;
  private selectedId: string | null = null;
  private oledCanvases: { canvas: HTMLCanvasElement; mode?: string }[] = [];
  private knobValues: Record<string, number> = { k0: 0.5, k1: 0.5, k2: 0.5, k3: 0.5 };
  private sparkFxOn = false;
  private activeCombo = 0;

  // Junior Mode stateful cursors
  private stepCursor = 0;
  private barCursor = 0;
  private lastPatIdx = -1;
  private lastStepTapMs = 0;
  private harmCursor = 0;
  private lastHarmTapMs = 0;
  private activeNotesDisplay: number[] = [];

  // Multi-touch active pointer tracking per pad element
  private padPointers = new WeakMap<HTMLElement, Set<string>>();
  private activeKeyGates = new Map<string, { modId: string; el: HTMLElement | null }>();

  constructor(container: HTMLElement, engine: ZzfxmEngine, callbacks: DeckCallbacks) {
    this.container = container;
    this.engine = engine;
    this.callbacks = callbacks;
    this.buildShell();
    this.bindKeyboard();
  }

  private buildShell(): void {
    this.container.innerHTML = `
      <div class="pegboard-frame">
        <div class="peg-coords-top">
          <span>A</span><span>B</span><span>C</span><span>D</span><span>E</span><span>F</span>
        </div>
        <div class="peg-coords-left">
          <span>1</span><span>2</span><span>3</span><span>4</span>
        </div>
        <div class="pegboard-grid" data-role="grid">
          <div class="peg-holes"></div>
          <svg class="trace-svg" data-role="traces" viewBox="0 0 600 400" preserveAspectRatio="none"></svg>
          <div class="modules-layer" data-role="modules"></div>
          <div class="snap-ghost" data-role="ghost"></div>
        </div>
      </div>
    `;
    this.gridEl = this.container.querySelector('[data-role="grid"]')!;
    this.traceSvg = this.container.querySelector('[data-role="traces"]')!;
    this.modulesLayer = this.container.querySelector('[data-role="modules"]')!;
    this.ghostEl = this.container.querySelector('[data-role="ghost"]')!;

    const holes = this.container.querySelector('.peg-holes')!;
    this.pegCells = [];
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        const cell = document.createElement('div');
        cell.className = 'peg-cell';
        cell.dataset.x = String(x);
        cell.dataset.y = String(y);
        cell.innerHTML = `<span class="peg-stud"></span><span class="peg-plus" aria-hidden="true">+</span>`;
        cell.addEventListener('click', () => {
          if (!this.studioMode || !cell.classList.contains('is-open')) return;
          this.targetPeg = { x, y };
          this.selectedId = null;
          this.engine.foley.playKeyClick(false);
          this.setDockTab('parts');
          this.updatePegOpenStates();
          this.renderTraces();
          this.renderInspector();
          this.modulesLayer.querySelectorAll('.mod-slot').forEach((n) => n.classList.remove('selected'));
        });
        holes.appendChild(cell);
        this.pegCells.push(cell);
      }
    }
  }

  /**
   * Mounts the fixed-height BUILD Workbench Dock into an external container (over the monitor stage)
   * so toggling BUILD or selecting widgets NEVER rescales or shifts the physical 6x4 chassis!
   */
  public mountDock(hostEl: HTMLElement): void {
    this.dockHost = hostEl;
    hostEl.innerHTML = `
      <div class="wb-head">
        <div class="wb-tabs">
          <button type="button" class="wb-tab active" data-wbtab="parts">+ ADD PARTS</button>
          <button type="button" class="wb-tab" data-wbtab="wire">⚙ EDIT BLOCK</button>
        </div>
        <span class="wb-cue" data-role="wb-cue">TAP + PEG OR PART</span>
      </div>
      <div class="wb-body">
        <div class="wb-panel active" data-wbpanel="parts">
          <div class="parts-tray" data-role="tray"></div>
        </div>
        <div class="wb-panel" data-wbpanel="wire">
          <div class="inspector-strip" data-role="inspector"></div>
        </div>
      </div>
    `;
    this.dockTabBtns = Array.from(hostEl.querySelectorAll<HTMLButtonElement>('[data-wbtab]'));
    this.dockPanels = {
      parts: hostEl.querySelector('[data-wbpanel="parts"]'),
      wire: hostEl.querySelector('[data-wbpanel="wire"]')
    };
    this.dockCueEl = hostEl.querySelector('[data-role="wb-cue"]');
    this.trayEl = hostEl.querySelector('[data-role="tray"]')!;
    this.inspectorEl = hostEl.querySelector('[data-role="inspector"]')!;

    this.dockTabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.engine.foley.playKeyClick(false);
        this.setDockTab(btn.dataset.wbtab as 'parts' | 'wire');
      });
    });

    this.renderPartsTray();
    this.renderInspector();
    this.setDockTab(this.dockTab);
  }

  public setDockTab(tab: 'parts' | 'wire'): void {
    this.dockTab = tab;
    this.dockTabBtns.forEach((b) => b.classList.toggle('active', b.dataset.wbtab === tab));
    this.dockPanels.parts?.classList.toggle('active', tab === 'parts');
    this.dockPanels.wire?.classList.toggle('active', tab === 'wire');
    this.updateDockCue();
  }

  private updateDockCue(): void {
    if (!this.dockCueEl) return;
    if (this.dockTab === 'parts') {
      this.dockCueEl.textContent = this.targetPeg
        ? `TARGET ${String.fromCharCode(65 + this.targetPeg.x)}${this.targetPeg.y + 1} • TAP PART`
        : 'TAP OR DRAG ONTO PEGS';
    } else {
      const mod = this.modules.find((m) => m.id === this.selectedId);
      this.dockCueEl.textContent = mod ? `${(mod.l || mod.k).toUpperCase()} • ${mod.w}×${mod.h}` : 'SELECT A BLOCK';
    }
  }

  private updatePegOpenStates(): void {
    const occupied = new Set<string>();
    for (const m of this.modules) {
      for (let dy = 0; dy < m.h; dy++) {
        for (let dx = 0; dx < m.w; dx++) {
          occupied.add(`${m.x + dx},${m.y + dy}`);
        }
      }
    }
    if (this.targetPeg && occupied.has(`${this.targetPeg.x},${this.targetPeg.y}`)) {
      this.targetPeg = null;
    }
    for (const cell of this.pegCells) {
      const key = `${cell.dataset.x},${cell.dataset.y}`;
      const isOpen = !occupied.has(key);
      cell.classList.toggle('is-open', isOpen);
      cell.classList.toggle(
        'is-target',
        Boolean(this.studioMode && isOpen && this.targetPeg && key === `${this.targetPeg.x},${this.targetPeg.y}`)
      );
    }
  }

  public setCartridge(cart: Cartridge, modules: DeckModule[]): void {
    this.engine.releaseAllGates();
    this.activeKeyGates.clear();
    invalidateCartAnalysis(cart);
    this.cart = cart;
    this.modules = assignModuleIds(modules);
    this.cart.deck = this.modules;
    this.selectedId = null;
    this.stepCursor = 0;
    this.barCursor = 0;
    this.lastPatIdx = -1;
    this.harmCursor = 0;
    this.sparkFxOn = false;
    this.knobValues = { k0: 0.5, k1: 0.5, k2: 0.5, k3: 0.5 };

    for (const m of this.modules) {
      if (m.k === 'toggle' && (m.m === 'groove' || m.m === 'mute') && m.v !== undefined) {
        this.engine.voiceMuted[m.v] = (m.val ?? 1) < 0.5;
      } else if (m.k === 'toggle' && m.m === 'fx') {
        this.sparkFxOn = (m.val ?? 0) >= 0.5;
        this.callbacks.onFxToggle('fx', this.sparkFxOn);
      } else if ((m.k === 'knob' || m.k === 'fader') && m.m && m.val !== undefined) {
        this.applyKnobValue(m, m.val, false);
      }
    }

    this.renderModules();
    this.renderInspector();
  }

  public getModules(): DeckModule[] {
    return this.modules;
  }

  public setStudioMode(on: boolean): void {
    this.studioMode = on;
    this.container.classList.toggle('is-studio', on);
    if (!on) {
      this.selectedId = null;
      this.targetPeg = null;
      this.ghostEl.classList.remove('show', 'bad');
    } else {
      this.engine.releaseAllGates();
      this.engine.setPerfFx(null);
      this.activeKeyGates.clear();
      this.setDockTab('parts');
    }
    this.renderTraces();
    this.renderInspector();
    this.renderModules();
  }

  public clearAllVisualPresses(): void {
    this.activeKeyGates.clear();
    this.modulesLayer.querySelectorAll('.is-pressed').forEach((el) => el.classList.remove('is-pressed'));
  }

  public syncVoiceMuteToggle(voice: number, muted: boolean): void {
    for (const mod of this.modules) {
      if (mod.k === 'toggle' && (mod.m === 'groove' || mod.m === 'mute') && mod.v === voice && mod.id) {
        mod.val = muted ? 0 : 1;
        const btn = this.modulesLayer.querySelector<HTMLElement>(`.mod-slot[data-id="${mod.id}"] .te-toggle`);
        if (btn) {
          btn.classList.toggle('is-on', !muted);
          btn.querySelector('.mod-led')?.classList.toggle('lit', !muted);
        }
      }
    }
  }

  public setActiveNotesDisplay(notes: number[]): void {
    this.activeNotesDisplay = notes;
  }

  public setComboDisplay(combo: number): void {
    this.activeCombo = combo;
  }

  public getVisualKnobs(): { k0: number; k1: number; k2: number; k3: number } {
    return {
      k0: this.knobValues.k0 ?? 0.5,
      k1: this.knobValues.k1 ?? 0.5,
      k2: this.knobValues.k2 ?? 0.5,
      k3: this.knobValues.k3 ?? 0.5
    };
  }

  public tickOleds(): void {
    for (const entry of this.oledCanvases) {
      renderOledScope(entry.canvas, {
        analyser: this.engine.analyser,
        bpm: this.engine.getEffectiveBpm(),
        voiceEnergy: this.engine.voiceEnergy,
        activeNotes: this.activeNotesDisplay,
        isPlaying: this.engine.isPlaying,
        recState: this.engine.recState,
        powerMode: this.engine.powerMode,
        combo: this.activeCombo,
        mode: entry.mode
      });
    }
  }

  private applyKnobValue(mod: DeckModule, norm: number, notify = true): void {
    const v = Math.max(0, Math.min(1, norm));
    mod.val = v;
    const mode = mod.m || 'k0';
    if (mode === 'bpm') {
      const bpm = Math.round(75 + v * 105);
      this.engine.setBpm(bpm);
      if (notify) this.callbacks.onBpmChanged(bpm);
    } else if (mode === 'tone') {
      this.engine.setTone(v);
    } else if (mode === 'decay') {
      this.engine.decayScale = 0.45 + v * 1.9;
    } else if (mode === 'pitch') {
      this.engine.pitchShift = Math.round((v - 0.5) * 24);
    } else {
      this.knobValues[mode] = v;
    }
    if (notify) {
      this.callbacks.onKnobParam(mode, v);
      this.callbacks.onDeckChanged();
    }
  }

  private renderTraces(): void {
    const byVoice: Record<number, DeckModule[]> = { 0: [], 1: [], 2: [], 3: [] };
    for (const m of this.modules) {
      if (m.v !== undefined && m.v >= 0 && m.v <= 3) {
        byVoice[m.v].push(m);
      }
    }
    const selected = this.modules.find((m) => m.id === this.selectedId);
    const lines: string[] = [];

    for (let v = 0; v < 4; v++) {
      const list = byVoice[v];
      if (list.length < 2) continue;
      const highlight = selected && selected.v === v;
      const col = VOICE_COLORS[v];
      const op = highlight ? 0.92 : this.studioMode ? 0.52 : 0.22;
      const sw = highlight ? 6 : this.studioMode ? 4 : 3;
      for (let i = 0; i < list.length - 1; i++) {
        const a = list[i];
        const b = list[i + 1];
        const ax = (a.x + a.w * 0.5) * 100;
        const ay = (a.y + a.h * 0.5) * 100;
        const bx = (b.x + b.w * 0.5) * 100;
        const by = (b.y + b.h * 0.5) * 100;
        const midX = (ax + bx) * 0.5;
        const pathD = `M${ax},${ay} L${midX},${ay} L${midX},${by} L${bx},${by}`;
        // Double-stroked Snap-Circuit physical copper bus bar + annular pads
        lines.push(
          `<path d="${pathD}" transform="translate(0,2)" fill="none" stroke="rgba(0,0,0,0.22)" stroke-width="${sw + 2}" stroke-linecap="round" stroke-linejoin="round"/>`,
          `<path d="${pathD}" fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`,
          `<circle cx="${ax}" cy="${ay}" r="${highlight ? 8 : 6}" fill="${col}" fill-opacity="${op}" stroke="rgba(255,255,255,0.5)" stroke-width="1.5"/>`,
          `<circle cx="${bx}" cy="${by}" r="${highlight ? 8 : 6}" fill="${col}" fill-opacity="${op}" stroke="rgba(255,255,255,0.5)" stroke-width="1.5"/>`
        );
      }
    }
    this.traceSvg.innerHTML = lines.join('');
  }

  private renderModules(): void {
    this.engine.releaseAllGates();
    this.activeKeyGates.clear();
    this.oledCanvases = [];
    this.modulesLayer.innerHTML = '';

    for (const mod of this.modules) {
      const el = document.createElement('div');
      const capClass = CAP_CLASS[mod.c || 'c'] || 'cap-c';
      const snapCls = this.animSnapId === mod.id ? ' is-snapping' : '';
      const rotCls = this.animRotateId === mod.id ? ' is-rotating' : '';
      el.className = `mod-slot mod-${mod.k} ${capClass}` + (this.selectedId === mod.id ? ' selected' : '') + snapCls + rotCls;
      el.dataset.id = mod.id || '';
      el.style.gridColumn = `${mod.x + 1} / span ${mod.w}`;
      el.style.gridRow = `${mod.y + 1} / span ${mod.h}`;
      const voiceCol = mod.v !== undefined ? VOICE_COLORS[mod.v] : 'transparent';
      el.style.setProperty('--vcol', voiceCol);

      const safeLabel = escapeHtml(mod.l || 'PAD');

      if (mod.k === 'pad') {
        const isBig = mod.w >= 2 && mod.h >= 2;
        const isPerf = Boolean(mod.m && Object.hasOwn(PERF_FX_MAP, mod.m));
        const drumNames: Record<number, string> = { 36: 'KICK', 38: 'SNARE', 39: 'CLAP', 42: 'HAT', 46: 'OPEN', 56: 'BELL' };
        const subHint = isPerf
          ? 'HOLD FX'
          : mod.m === 'step'
            ? 'HOLD • NEXT'
            : mod.m === 'harm'
              ? 'AUTO CHORD'
              : mod.m === 'chord'
                ? 'CHORD'
                : mod.v === 3 && typeof mod.n === 'number' && drumNames[mod.n]
                  ? drumNames[mod.n]
                  : midiToName(typeof mod.n === 'number' ? mod.n : 60);

        el.innerHTML = `
          <button class="te-pad ${isBig ? 'is-big' : ''} ${isPerf ? 'is-perf' : ''}" type="button" data-pad="1">
            <span class="mod-led"></span>
            <span class="pad-cap">
              <span class="pad-label">${safeLabel}</span>
              <span class="pad-sub">${escapeHtml(subHint)}</span>
              ${mod.m === 'step' ? '<span class="step-dots"><i></i><i></i><i></i><i></i></span>' : ''}
            </span>
          </button>
        `;
        const btn = el.querySelector<HTMLButtonElement>('[data-pad]')!;
        this.bindPadPlay(btn, mod);
      } else if (mod.k === 'strip') {
        const notes = Array.isArray(mod.n) && mod.n.length > 0 ? mod.n : [60, 62, 64, 67];
        const keysHtml = notes
          .map(
            (midi, idx) =>
              `<button class="strip-key" type="button" data-midi="${midi}" data-idx="${idx}">
                <span class="strip-led"></span>
                <span class="strip-note">${escapeHtml(midiToName(midi).replace(/\d/, ''))}</span>
              </button>`
          )
          .join('');
        el.innerHTML = `
          <div class="te-strip">
            <div class="mod-micro-hdr"><span class="voice-dot" style="background:${voiceCol}"></span>${escapeHtml(mod.l || 'KEYS')}</div>
            <div class="strip-keys">${keysHtml}</div>
          </div>
        `;
        el.querySelectorAll<HTMLButtonElement>('.strip-key').forEach((keyEl) => {
          const midi = Number(keyEl.dataset.midi);
          this.bindStripKeyPlay(keyEl, mod, midi);
        });
      } else if (mod.k === 'knob') {
        const val = mod.val ?? 0.5;
        const deg = -135 + val * 270;
        const readout = this.formatKnobReadout(mod, val);
        const knobLbl = escapeHtml(mod.l || (mod.m || 'DIAL').toUpperCase());
        el.innerHTML = `
          <div class="te-knob" data-knob="1">
            <div class="knob-well">
              <svg class="knob-ticks" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="26" fill="none" stroke="var(--knob-track)" stroke-width="2.6" stroke-dasharray="122 60" stroke-dashoffset="-15" transform="rotate(135 32 32)" stroke-linecap="round"/>
                <circle class="knob-arc" cx="32" cy="32" r="26" fill="none" stroke="var(--signal)" stroke-width="2.8" stroke-dasharray="${(val * 122).toFixed(1)} 200" transform="rotate(135 32 32)" stroke-linecap="round"/>
              </svg>
              <div class="knob-body">
                <div class="knob-rotor" style="transform:rotate(${deg.toFixed(1)}deg)">
                  <span class="knob-knurl"></span>
                  <span class="knob-notch"></span>
                </div>
                <span class="knob-light-dome" aria-hidden="true"></span>
              </div>
            </div>
            <div class="mod-micro-lbl knob-lbl"><span class="knob-name">${knobLbl}</span> <span class="knob-val">${readout}</span></div>
          </div>
        `;
        this.bindKnobPlay(el.querySelector('[data-knob]')!, mod);
      } else if (mod.k === 'fader') {
        const isVert = mod.h > mod.w;
        const val = mod.val ?? 0.8;
        const pct = Math.round(val * 100);
        el.innerHTML = `
          <div class="te-fader ${isVert ? 'is-vert' : 'is-horiz'}" data-fader="1">
            <div class="fader-slot-wrap">
              <span class="fader-scale" aria-hidden="true"></span>
              <div class="fader-track">
                <div class="fader-fill" style="${isVert ? `height:${pct}%` : `width:${pct}%`}"></div>
                <div class="fader-thumb" style="${isVert ? `bottom:${pct}%` : `left:${pct}%`}">
                  <span class="fader-groove"></span>
                </div>
              </div>
              <span class="fader-scale" aria-hidden="true"></span>
            </div>
            <div class="mod-micro-lbl">${escapeHtml(mod.l || 'FADE')}</div>
          </div>
        `;
        this.bindFaderPlay(el.querySelector('[data-fader]')!, mod, isVert);
      } else if (mod.k === 'toggle') {
        const on = (mod.val ?? 1) >= 0.5;
        el.innerHTML = `
          <button class="te-toggle ${on ? 'is-on' : ''}" type="button" data-toggle="1">
            <span class="mod-led ${on ? 'lit' : ''}"></span>
            <span class="toggle-body">
              <span class="toggle-io" aria-hidden="true"><b>I</b><b>O</b></span>
              <span class="toggle-well"><span class="toggle-lever"></span></span>
            </span>
            <span class="mod-micro-lbl">${escapeHtml(mod.l || 'SW')}</span>
          </button>
        `;
        this.bindTogglePlay(el.querySelector('[data-toggle]')!, mod);
      } else if (mod.k === 'oled') {
        el.innerHTML = `
          <div class="te-oled">
            <canvas class="oled-canvas"></canvas>
            <div class="oled-glare"></div>
          </div>
        `;
        const cvs = el.querySelector<HTMLCanvasElement>('.oled-canvas')!;
        this.oledCanvases.push({ canvas: cvs, mode: mod.m });
      }

      if (this.studioMode) {
        const badge = document.createElement('div');
        badge.className = 'studio-overlay';
        badge.innerHTML = `<span class="studio-grip">${mod.w}×${mod.h}</span>`;
        this.bindStudioDrag(badge, mod);
        el.appendChild(badge);
      }

      this.modulesLayer.appendChild(el);
    }

    if (this.animSnapId || this.animRotateId) {
      this.animSnapId = null;
      this.animRotateId = null;
    }
    this.updatePegOpenStates();
    this.renderTraces();
  }

  private formatKnobReadout(mod: DeckModule, val: number): string {
    if (mod.m === 'bpm') return `${Math.round(75 + val * 105)}`;
    if (mod.m === 'pitch') {
      const s = Math.round((val - 0.5) * 24);
      return `${s > 0 ? '+' : ''}${s}`;
    }
    return `${Math.round(val * 100)}`;
  }

  private addPointerPressed(el: HTMLElement | null, token: string): void {
    if (!el) return;
    let set = this.padPointers.get(el);
    if (!set) {
      set = new Set();
      this.padPointers.set(el, set);
    }
    set.add(token);
    el.classList.add('is-pressed');
  }

  private removePointerPressed(el: HTMLElement | null, token: string): void {
    if (!el) return;
    const set = this.padPointers.get(el);
    if (set) {
      set.delete(token);
      if (set.size === 0) el.classList.remove('is-pressed');
    } else {
      el.classList.remove('is-pressed');
    }
  }

  private triggerPadPress(mod: DeckModule, el: HTMLElement | null, gateId: string): void {
    if (!this.cart) return;
    const isBig = mod.w >= 2 && mod.h >= 2;
    this.engine.foley.playKeyClick(isBig);
    this.addPointerPressed(el, gateId);

    // Momentary Punch-In FX pads (stutter, tape stop, sweep, drop, crush, dub)
    if (mod.m && Object.hasOwn(PERF_FX_MAP, mod.m)) {
      this.engine.setPerfFx(PERF_FX_MAP[mod.m]);
      const pInfo = this.engine.getCurrentPatternInfo();
      this.callbacks.onLiveHit(3, pInfo.beatPhase);
      return;
    }

    const pInfo = this.engine.getCurrentPatternInfo();
    const voice = mod.v ?? 0;

    if (mod.m === 'step') {
      const nowMs = performance.now();
      if (nowMs - this.lastStepTapMs < 35) return; // debounce accidental double-taps
      this.lastStepTapMs = nowMs;

      const analysis = getCartMusicAnalysis(this.cart);
      let midi: number;
      if (this.engine.isPlaying && !Array.isArray(mod.n)) {
        // Bar-Locked Phrase Step: always matches the currently playing bar's harmony!
        if (pInfo.patIdx !== this.lastPatIdx) {
          this.lastPatIdx = pInfo.patIdx;
          this.barCursor = 0;
        }
        const phrase = analysis.barPhrases[pInfo.patIdx] || analysis.fullMelody;
        midi = phrase[this.barCursor % phrase.length];
        this.barCursor = (this.barCursor + 1) % phrase.length;
      } else {
        // Classic paused Wii Music magic + soft auto-bass every 4th note!
        const mel = Array.isArray(mod.n) && mod.n.length > 0 ? mod.n : analysis.fullMelody;
        midi = mel[this.stepCursor % mel.length];
        if (!this.engine.isPlaying && this.stepCursor % 4 === 0) {
          const bassNote = Math.max(36, Math.min(55, midi - 24));
          this.engine.noteOn(1, bassNote, `${gateId}_autobass`, false, 0.52);
        }
        this.stepCursor = (this.stepCursor + 1) % mel.length;
      }
      this.engine.noteOn(voice, midi, gateId, true);
      this.callbacks.onLiveHit(voice, pInfo.beatPhase);
      if (el) {
        const dots = el.querySelectorAll('.step-dots i');
        const idx = this.engine.isPlaying ? this.barCursor % 4 : this.stepCursor % 4;
        dots.forEach((d, i) => d.classList.toggle('lit', i === idx));
      }
    } else if (mod.m === 'harm') {
      const nowMs = performance.now();
      const rapidTap = nowMs - this.lastHarmTapMs < 380;
      this.lastHarmTapMs = nowMs;
      if (!rapidTap) this.harmCursor++;
      const notes = computeSmartHarmony(this.cart, pInfo.lastMelodyMidi, this.harmCursor, pInfo.lastBassMidi);
      notes.forEach((n, idx) => {
        // Record only the root harmony note so monophonic V2 stays clean
        this.engine.noteOn(voice, n, `${gateId}_${idx}`, idx === 0);
      });
      this.callbacks.onLiveHit(voice, pInfo.beatPhase);
    } else if (mod.m === 'chord' && Array.isArray(mod.n)) {
      mod.n.forEach((n, idx) => {
        this.engine.noteOn(voice, n, `${gateId}_${idx}`, idx === 0);
      });
      this.callbacks.onLiveHit(voice, pInfo.beatPhase);
    } else {
      const midi = typeof mod.n === 'number' ? mod.n : voice === 3 ? 36 : 60;
      this.engine.noteOn(voice, midi, gateId, true);
      this.callbacks.onLiveHit(voice, pInfo.beatPhase);
    }
  }

  private triggerPadRelease(mod: DeckModule, el: HTMLElement | null, gateId: string): void {
    this.removePointerPressed(el, gateId);
    if (mod.m && Object.hasOwn(PERF_FX_MAP, mod.m)) {
      this.engine.setPerfFx(null);
      return;
    }
    if (mod.m === 'harm' || mod.m === 'chord') {
      for (let i = 0; i < 6; i++) this.engine.noteOff(`${gateId}_${i}`);
    } else {
      this.engine.noteOff(gateId);
      this.engine.noteOff(`${gateId}_autobass`);
    }
  }

  private safeCapture(el: Element, pointerId: number): void {
    try {
      el.setPointerCapture(pointerId);
    } catch {
      // Ignore rapid touch-cancel capture errors
    }
  }

  private bindPadPlay(btn: HTMLButtonElement, mod: DeckModule): void {
    btn.addEventListener('pointerdown', (e) => {
      if (this.studioMode) return;
      e.preventDefault();
      this.safeCapture(btn, e.pointerId);
      const gateId = `pad_${mod.id}_${e.pointerId}`;
      this.triggerPadPress(mod, btn, gateId);
    });
    const end = (e: PointerEvent) => {
      const gateId = `pad_${mod.id}_${e.pointerId}`;
      this.triggerPadRelease(mod, btn, gateId);
    };
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointercancel', end);
    btn.addEventListener('lostpointercapture', end);
  }

  private bindStripKeyPlay(keyEl: HTMLButtonElement, mod: DeckModule, midi: number): void {
    keyEl.addEventListener('pointerdown', (e) => {
      if (this.studioMode) return;
      e.preventDefault();
      this.safeCapture(keyEl, e.pointerId);
      this.engine.foley.playKeyClick(false);
      const gateId = `strip_${mod.id}_${e.pointerId}`;
      this.addPointerPressed(keyEl, gateId);
      this.engine.noteOn(mod.v ?? 0, midi, gateId, true);
      this.callbacks.onLiveHit(mod.v ?? 0, this.engine.getCurrentPatternInfo().beatPhase);
    });
    const end = (e: PointerEvent) => {
      const gateId = `strip_${mod.id}_${e.pointerId}`;
      this.removePointerPressed(keyEl, gateId);
      this.engine.noteOff(gateId);
    };
    keyEl.addEventListener('pointerup', end);
    keyEl.addEventListener('pointercancel', end);
    keyEl.addEventListener('lostpointercapture', end);
  }

  private bindKnobPlay(el: HTMLElement, mod: DeckModule): void {
    const rotor = el.querySelector<HTMLElement>('.knob-rotor')!;
    const arc = el.querySelector<SVGCircleElement>('.knob-arc')!;
    const valEl = el.querySelector<HTMLElement>('.knob-val')!;
    let dragging = false;
    let startY = 0;
    let startVal = 0.5;
    let lastTickStep = -1;

    const updateVisual = (v: number) => {
      rotor.style.transform = `rotate(${(-135 + v * 270).toFixed(1)}deg)`;
      arc.setAttribute('stroke-dasharray', `${(v * 122).toFixed(1)} 200`);
      valEl.textContent = this.formatKnobReadout(mod, v);
      const step = Math.round(v * 20);
      if (step !== lastTickStep) {
        lastTickStep = step;
        this.engine.foley.playDialTick();
      }
    };

    el.addEventListener('pointerdown', (e) => {
      if (this.studioMode) return;
      e.preventDefault();
      this.safeCapture(el, e.pointerId);
      dragging = true;
      startY = e.clientY;
      startVal = mod.val ?? 0.5;
      lastTickStep = Math.round(startVal * 20);
    });
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dy = startY - e.clientY;
      const next = Math.max(0, Math.min(1, startVal + dy / 130));
      this.applyKnobValue(mod, next, true);
      updateVisual(next);
    });
    const end = () => {
      dragging = false;
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end);
    el.addEventListener(
      'wheel',
      (e) => {
        if (this.studioMode) return;
        e.preventDefault();
        const next = Math.max(0, Math.min(1, (mod.val ?? 0.5) - Math.sign(e.deltaY) * 0.04));
        this.applyKnobValue(mod, next, true);
        updateVisual(next);
      },
      { passive: false }
    );
  }

  private bindFaderPlay(el: HTMLElement, mod: DeckModule, isVert: boolean): void {
    const track = el.querySelector<HTMLElement>('.fader-track')!;
    const fill = el.querySelector<HTMLElement>('.fader-fill')!;
    const thumb = el.querySelector<HTMLElement>('.fader-thumb')!;
    let dragging = false;

    const updateFromEvent = (e: PointerEvent) => {
      const rect = track.getBoundingClientRect();
      const norm = isVert
        ? 1 - (e.clientY - rect.top) / Math.max(1, rect.height)
        : (e.clientX - rect.left) / Math.max(1, rect.width);
      const v = Math.max(0, Math.min(1, norm));
      this.applyKnobValue(mod, v, true);
      const pct = Math.round(v * 100);
      if (isVert) {
        fill.style.height = `${pct}%`;
        thumb.style.bottom = `${pct}%`;
      } else {
        fill.style.width = `${pct}%`;
        thumb.style.left = `${pct}%`;
      }
      this.engine.foley.playDialTick();
    };

    el.addEventListener('pointerdown', (e) => {
      if (this.studioMode) return;
      e.preventDefault();
      this.safeCapture(el, e.pointerId);
      dragging = true;
      updateFromEvent(e);
    });
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      updateFromEvent(e);
    });
    const end = () => {
      dragging = false;
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end);
  }

  private bindTogglePlay(btn: HTMLButtonElement, mod: DeckModule): void {
    btn.addEventListener('click', (e) => {
      if (this.studioMode) return;
      e.preventDefault();
      const nextOn = (mod.val ?? 1) < 0.5;
      mod.val = nextOn ? 1 : 0;
      btn.classList.toggle('is-on', nextOn);
      btn.querySelector('.mod-led')?.classList.toggle('lit', nextOn);
      this.engine.foley.playToggleClack(nextOn);

      if (mod.m === 'groove' || mod.m === 'mute') {
        const v = mod.v ?? 3;
        this.engine.voiceMuted[v] = !nextOn;
        this.callbacks.onVoiceMuteChanged(v, !nextOn);
      } else if (mod.m === 'fx') {
        this.sparkFxOn = nextOn;
        this.callbacks.onFxToggle('fx', nextOn);
      }
      this.callbacks.onDeckChanged();
    });
  }

  /* =========================================================================
     STUDIO MODE: SNAP-IN DRAG, TRUE DRAG-FROM-TRAY & TOY-FIRST INSPECTOR
     ========================================================================= */
  private bindStudioDrag(handle: HTMLElement, mod: DeckModule): void {
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let targetX = mod.x;
    let targetY = mod.y;

    handle.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.safeCapture(handle, e.pointerId);
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      targetX = mod.x;
      targetY = mod.y;
      this.selectedId = mod.id || null;
      this.targetPeg = null;
      this.setDockTab('wire');
      this.updatePegOpenStates();
      this.renderTraces();
      this.renderInspector();
      this.modulesLayer.querySelectorAll('.mod-slot').forEach((n) => {
        n.classList.toggle('selected', (n as HTMLElement).dataset.id === this.selectedId);
      });
    });

    handle.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6) moved = true;
      if (!moved) return;

      const rect = this.gridEl.getBoundingClientRect();
      const cellW = rect.width / GRID_COLS;
      const cellH = rect.height / GRID_ROWS;
      const gx = Math.round((e.clientX - rect.left) / cellW - mod.w * 0.5);
      const gy = Math.round((e.clientY - rect.top) / cellH - mod.h * 0.5);
      targetX = Math.max(0, Math.min(GRID_COLS - mod.w, gx));
      targetY = Math.max(0, Math.min(GRID_ROWS - mod.h, gy));

      const ok = canPlaceModule(this.modules, targetX, targetY, mod.w, mod.h, mod.id);
      this.ghostEl.style.gridColumn = `${targetX + 1} / span ${mod.w}`;
      this.ghostEl.style.gridRow = `${targetY + 1} / span ${mod.h}`;
      this.ghostEl.classList.add('show');
      this.ghostEl.classList.toggle('bad', !ok);
    });

    const end = () => {
      if (!dragging) return;
      dragging = false;
      this.ghostEl.classList.remove('show', 'bad');
      if (moved && (targetX !== mod.x || targetY !== mod.y)) {
        if (canPlaceModule(this.modules, targetX, targetY, mod.w, mod.h, mod.id)) {
          mod.x = targetX;
          mod.y = targetY;
          this.animSnapId = mod.id || null;
          this.engine.foley.playSnapLock();
          this.callbacks.onDeckChanged();
          this.renderModules();
          this.renderInspector();
        } else {
          this.callbacks.onShowToast('Peg slot occupied');
        }
      }
    };
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
    handle.addEventListener('lostpointercapture', end);
  }

  private renderPartsTray(): void {
    this.trayEl.innerHTML = '';
    for (const item of STUDIO_PARTS_TRAY) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tray-item';
      btn.innerHTML = `
        <span class="tray-size">${item.sizeTag}</span>
        <span class="tray-name">${item.label}</span>
        <span class="tray-desc">${item.desc}</span>
      `;

      // Support BOTH 1-tap auto-snap AND dragging directly onto open pegs!
      let startY = 0;
      let pullingOntoGrid = false;
      let justDragged = false;
      let targetX = -1;
      let targetY = -1;

      btn.addEventListener('pointerdown', (e) => {
        startY = e.clientY;
        pullingOntoGrid = false;
        justDragged = false;
        targetX = -1;
        targetY = -1;
      });
      btn.addEventListener('pointermove', (e) => {
        if (e.buttons === 0 && e.pointerType === 'mouse') return;
        const dy = startY - e.clientY;
        if (dy > 18 && !pullingOntoGrid) {
          pullingOntoGrid = true;
          this.safeCapture(btn, e.pointerId);
        }
        if (!pullingOntoGrid) return;
        const rect = this.gridEl.getBoundingClientRect();
        if (e.clientY >= rect.top - 24 && e.clientY <= rect.bottom + 24 && e.clientX >= rect.left - 24 && e.clientX <= rect.right + 24) {
          const cellW = rect.width / GRID_COLS;
          const cellH = rect.height / GRID_ROWS;
          targetX = Math.max(0, Math.min(GRID_COLS - item.template.w, Math.round((e.clientX - rect.left) / cellW - item.template.w * 0.5)));
          targetY = Math.max(0, Math.min(GRID_ROWS - item.template.h, Math.round((e.clientY - rect.top) / cellH - item.template.h * 0.5)));
          const ok = canPlaceModule(this.modules, targetX, targetY, item.template.w, item.template.h);
          this.ghostEl.style.gridColumn = `${targetX + 1} / span ${item.template.w}`;
          this.ghostEl.style.gridRow = `${targetY + 1} / span ${item.template.h}`;
          this.ghostEl.classList.add('show');
          this.ghostEl.classList.toggle('bad', !ok);
        } else {
          targetX = -1;
          this.ghostEl.classList.remove('show', 'bad');
        }
      });

      const finish = () => {
        this.ghostEl.classList.remove('show', 'bad');
        if (pullingOntoGrid) {
          pullingOntoGrid = false;
          justDragged = true;
          if (targetX >= 0 && targetY >= 0 && canPlaceModule(this.modules, targetX, targetY, item.template.w, item.template.h)) {
            this.snapNewModule(item.template, item.label, targetX, targetY);
          }
        }
      };
      btn.addEventListener('pointerup', finish);
      btn.addEventListener('pointercancel', finish);

      btn.addEventListener('click', () => {
        if (justDragged) {
          justDragged = false;
          return;
        }
        let slot: { x: number; y: number } | null = null;
        if (this.targetPeg) {
          const tx = Math.max(0, Math.min(GRID_COLS - item.template.w, this.targetPeg.x));
          const ty = Math.max(0, Math.min(GRID_ROWS - item.template.h, this.targetPeg.y));
          if (canPlaceModule(this.modules, tx, ty, item.template.w, item.template.h)) {
            slot = { x: tx, y: ty };
          }
        }
        if (!slot) {
          slot = findFirstFreeSlot(this.modules, item.template.w, item.template.h);
        }
        if (!slot) {
          this.callbacks.onShowToast(`No open ${item.sizeTag} pegs!`);
          return;
        }
        this.snapNewModule(item.template, item.label, slot.x, slot.y);
      });

      this.trayEl.appendChild(btn);
    }
  }

  private snapNewModule(template: Omit<DeckModule, 'x' | 'y' | 'id'>, label: string, x: number, y: number): void {
    const added: DeckModule = {
      ...JSON.parse(JSON.stringify(template)),
      x,
      y,
      id: `m_${Date.now()}_${Math.floor(Math.random() * 999)}`
    };
    this.modules.push(added);
    this.selectedId = added.id || null;
    this.targetPeg = null;
    this.animSnapId = added.id || null;
    this.engine.foley.playSnapLock();
    this.callbacks.onDeckChanged();
    this.renderModules();
    this.setDockTab('wire');
    this.renderInspector();
    this.callbacks.onShowToast(`Snapped ${label} at ${String.fromCharCode(65 + x)}${y + 1}`);
  }

  private renderInspector(): void {
    if (!this.dockHost) return;
    if (!this.studioMode) {
      this.inspectorEl.innerHTML = '';
      return;
    }
    this.updateDockCue();
    const mod = this.modules.find((m) => m.id === this.selectedId);
    if (!mod) {
      this.inspectorEl.innerHTML = `<div class="insp-empty">TAP ANY BLOCK ON THE 6×4 BOARD TO MOVE, ROTATE, COLOR, OR REWIRE</div>`;
      return;
    }

    const canRotate = mod.w !== mod.h || mod.k === 'pad' || mod.k === 'strip';

    const modeOptions: { id: string; lbl: string }[] =
      mod.k === 'pad'
        ? [
            { id: 'step', lbl: 'NEXT' },
            { id: 'harm', lbl: 'CHORD+' },
            { id: 'note', lbl: 'NOTE' },
            { id: 'chord', lbl: 'CHORD' },
            { id: 'perf_stutter', lbl: 'STTR' },
            { id: 'perf_stop', lbl: 'STOP' },
            { id: 'perf_crush', lbl: 'CRUSH' },
            { id: 'perf_dub', lbl: 'ECHO' }
          ]
        : mod.k === 'toggle'
          ? [
              { id: 'groove', lbl: 'GROOVE' },
              { id: 'fx', lbl: 'SPARK' }
            ]
          : mod.k === 'knob' || mod.k === 'fader'
            ? [
                { id: 'bpm', lbl: 'SPEED' },
                { id: 'k0', lbl: 'GLOW' },
                { id: 'tone', lbl: 'TONE' },
                { id: 'decay', lbl: 'TAIL' },
                { id: 'pitch', lbl: 'PITCH' }
              ]
            : mod.k === 'strip'
              ? [{ id: 'scale', lbl: 'KEYS' }]
              : [{ id: 'scope', lbl: 'SCOPE' }];

    const modeChips = modeOptions
      .map(
        (o) =>
          `<button type="button" class="insp-chip ${mod.m === o.id ? 'active' : ''}" data-mode="${o.id}" style="--cc:var(--signal)">${o.lbl}</button>`
      )
      .join('');

    const voiceBtns = [0, 1, 2, 3]
      .map(
        (v) =>
          `<button type="button" class="insp-chip ${mod.v === v ? 'active' : ''}" data-voice="${v}" style="--cc:${VOICE_COLORS[v]}">V${v + 1} ${VOICE_NAMES[v]}</button>`
      )
      .join('');

    const colorSwatches = (Object.keys(CAP_COLOR_MAP) as CapColorToken[])
      .map(
        (tok) =>
          `<button type="button" class="insp-swatch ${(mod.c || 'c') === tok ? 'active' : ''}" data-col="${tok}" title="${CAP_COLOR_MAP[tok].name}" style="background:${CAP_COLOR_MAP[tok].hex}"></button>`
      )
      .join('');

    this.inspectorEl.innerHTML = `
      <div class="insp-row insp-row-top">
        <input type="text" maxlength="8" value="${escapeHtml(mod.l || '')}" data-field="l" class="insp-input" placeholder="LABEL" aria-label="Module label" />
        <div class="insp-group insp-modes">${modeChips}</div>
        ${canRotate ? `<button type="button" class="insp-rot" data-rot="1" title="Rotate or cycle block size">↻ ${mod.w !== mod.h ? 'ROT' : 'SIZE'}</button>` : ''}
        <button type="button" class="insp-del" data-del="1" title="Remove module">×</button>
      </div>
      <div class="insp-row">
        <div class="insp-group">${voiceBtns}</div>
        <div class="insp-group insp-swatches">${colorSwatches}</div>
      </div>
    `;

    this.inspectorEl.querySelector<HTMLInputElement>('[data-field="l"]')?.addEventListener('input', (e) => {
      mod.l = (e.target as HTMLInputElement).value.toUpperCase().slice(0, 8);
      this.callbacks.onDeckChanged();
      this.renderModules();
      this.updateDockCue();
    });
    this.inspectorEl.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((b) => {
      b.addEventListener('click', () => {
        const nextMode = b.dataset.mode!;
        mod.m = nextMode;
        if (nextMode === 'chord' && !Array.isArray(mod.n)) {
          mod.n = [60, 64, 67];
        } else if (nextMode === 'note' && typeof mod.n !== 'number') {
          mod.n = mod.v === 3 ? 36 : 60;
        }
        this.engine.foley.playToggleClack(true);
        this.callbacks.onDeckChanged();
        this.renderModules();
        this.renderInspector();
      });
    });
    this.inspectorEl.querySelectorAll<HTMLButtonElement>('[data-voice]').forEach((b) => {
      b.addEventListener('click', () => {
        mod.v = Number(b.dataset.voice);
        this.engine.foley.playKeyClick(false);
        this.callbacks.onDeckChanged();
        this.renderModules();
        this.renderInspector();
      });
    });
    this.inspectorEl.querySelectorAll<HTMLButtonElement>('[data-col]').forEach((b) => {
      b.addEventListener('click', () => {
        mod.c = b.dataset.col as CapColorToken;
        this.engine.foley.playKeyClick(false);
        this.callbacks.onDeckChanged();
        this.renderModules();
        this.renderInspector();
      });
    });
    this.inspectorEl.querySelector<HTMLButtonElement>('[data-rot]')?.addEventListener('click', () => {
      const next = rotateOrCycleModule(this.modules, mod);
      if (!next) {
        this.callbacks.onShowToast('No room to rotate/resize');
        return;
      }
      mod.x = next.x;
      mod.y = next.y;
      mod.w = next.w;
      mod.h = next.h;
      this.animRotateId = mod.id || null;
      this.engine.foley.playSnapLock();
      this.callbacks.onDeckChanged();
      this.renderModules();
      this.renderInspector();
      this.callbacks.onShowToast(`Snapped to ${mod.w}×${mod.h}`);
    });
    this.inspectorEl.querySelector<HTMLButtonElement>('[data-del]')?.addEventListener('click', () => {
      this.modules = this.modules.filter((m) => m.id !== mod.id);
      if (this.cart) this.cart.deck = this.modules;
      this.selectedId = null;
      this.engine.foley.playSnapLock();
      this.callbacks.onDeckChanged();
      this.renderModules();
      this.setDockTab('parts');
      this.renderInspector();
    });
  }

  private bindKeyboard(): void {
    const keyMap: Record<string, (mods: DeckModule[]) => DeckModule | undefined> = {
      ' ': (mods) => mods.find((m) => m.k === 'pad' && m.m === 'step') || mods.find((m) => m.k === 'pad'),
      z: (mods) => mods.find((m) => m.k === 'pad' && m.m === 'step'),
      x: (mods) => mods.find((m) => m.k === 'pad' && (m.m === 'harm' || m.m === 'chord')),
      c: (mods) => mods.find((m) => m.k === 'pad' && (m.v === 3 || (m.m && m.m.startsWith('perf_'))))
    };

    window.addEventListener('keydown', (e) => {
      if (e.repeat || this.studioMode || this.isChassisFlipped) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!document.body.classList.contains('mode-play')) return;

      const k = e.key.toLowerCase();
      if (keyMap[k]) {
        const mod = keyMap[k](this.modules);
        if (!mod || !mod.id) return;
        e.preventDefault();
        const el = this.modulesLayer.querySelector<HTMLElement>(`.mod-slot[data-id="${mod.id}"] .te-pad`);
        this.triggerPadPress(mod, el, `kbd_${k}`);
        this.activeKeyGates.set(k, { modId: mod.id, el });
        return;
      }

      const stripKeys = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k'];
      const idx = stripKeys.indexOf(k);
      if (idx !== -1) {
        const strip = this.modules.find((m) => m.k === 'strip');
        if (!strip || !strip.id) return;
        const notes = Array.isArray(strip.n) && strip.n.length > 0 ? strip.n : [60, 62, 64, 67];
        if (idx >= notes.length) return;
        e.preventDefault();
        const el = this.modulesLayer.querySelector<HTMLElement>(`.mod-slot[data-id="${strip.id}"] .strip-key[data-idx="${idx}"]`);
        this.engine.foley.playKeyClick(false);
        const gateId = `kbd_${k}`;
        this.addPointerPressed(el, gateId);
        this.engine.noteOn(strip.v ?? 0, notes[idx], gateId, true);
        this.callbacks.onLiveHit(strip.v ?? 0, this.engine.getCurrentPatternInfo().beatPhase);
        this.activeKeyGates.set(k, { modId: strip.id, el });
      }
    });

    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      const entry = this.activeKeyGates.get(k);
      if (!entry) return;
      this.activeKeyGates.delete(k);
      const mod = this.modules.find((m) => m.id === entry.modId);
      if (!mod) return;
      if (mod.k === 'pad') this.triggerPadRelease(mod, entry.el, `kbd_${k}`);
      else {
        this.removePointerPressed(entry.el, `kbd_${k}`);
        this.engine.noteOff(`kbd_${k}`);
      }
    });
  }
}
