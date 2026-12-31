import type { Cartridge, DipState, GolfStats, PowerMode } from '../types/cartridge';
import { POCKET_CAP_CHARS, VOICE_COLORS, VOICE_NAMES } from '../types/cartridge';
import { ZzfxmEngine } from '../audio/zzfxmEngine';
import { DeckController } from '../deck/deckController';
import { generateHighContrastQrSvg, generateQrSvg } from '../codec/qr';
import { encodeE1, ensureDeck, normalizeCartridge } from '../codec/cartridgeCodec';

export interface ChassisCallbacks {
  onExitToViewer: () => void;
  onCartridgeMutated: () => void;
  onFxToggle: (on: boolean) => void;
  onLiveHit: (voice: number, beatPhase: number) => void;
  onDipChanged: (dips: DipState) => void;
  onImportMixtapeHashes: (rawText: string) => void;
  onShowToast: (msg: string) => void;
  onHotReloadShader: (glsl: string) => { ok: boolean; error?: string };
  onHotReloadCartridge: (cart: Cartridge) => void;
  onOpenGuide: () => void;
}

type PcbTab = 'glsl' | 'deck' | 'json' | 'paste';

const PCB_ARTWORK_SVG = `<svg class="pcb-artwork" viewBox="0 0 600 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <g fill="none" stroke="var(--pcb-trace)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M22,60 L72,60 L96,84 L96,240 L124,268"/>
    <path d="M40,340 L110,340 L142,308 L290,308 L322,340 L520,340"/>
    <path d="M560,40 L515,40 L482,73 L482,190 L510,218 L510,310"/>
    <path d="M18,160 L54,160 L72,178 L72,290 L108,326"/>
    <path d="M240,18 L240,42 L264,66 L410,66 L438,38 L540,38"/>
    <path d="M540,120 L512,120 L495,137 L495,280 L470,305 L380,305"/>
  </g>
  <g fill="var(--pcb-gold)">
    <circle cx="22" cy="60" r="4"/><circle cx="124" cy="268" r="4"/><circle cx="40" cy="340" r="4"/>
    <circle cx="520" cy="340" r="4"/><circle cx="560" cy="40" r="4"/><circle cx="510" cy="310" r="4"/>
    <circle cx="18" cy="160" r="4"/><circle cx="108" cy="326" r="4"/><circle cx="240" cy="18" r="4"/>
    <circle cx="540" cy="38" r="4"/><circle cx="540" cy="120" r="4"/><circle cx="380" cy="305" r="4"/>
  </g>
  <g fill="#050a08">
    <circle cx="22" cy="60" r="1.7"/><circle cx="124" cy="268" r="1.7"/><circle cx="40" cy="340" r="1.7"/>
    <circle cx="520" cy="340" r="1.7"/><circle cx="560" cy="40" r="1.7"/><circle cx="510" cy="310" r="1.7"/>
    <circle cx="18" cy="160" r="1.7"/><circle cx="108" cy="326" r="1.7"/><circle cx="240" cy="18" r="1.7"/>
    <circle cx="540" cy="38" r="1.7"/><circle cx="540" cy="120" r="1.7"/><circle cx="380" cy="305" r="1.7"/>
  </g>
  <g fill="var(--pcb-gold)" opacity="0.9">
    <rect x="546" y="102" width="14" height="9" rx="1.5"/>
    <rect x="546" y="116" width="14" height="9" rx="1.5"/>
    <rect x="546" y="130" width="14" height="9" rx="1.5"/>
    <rect x="546" y="144" width="14" height="9" rx="1.5"/>
    <rect x="546" y="158" width="14" height="9" rx="1.5"/>
    <rect x="546" y="172" width="14" height="9" rx="1.5"/>
  </g>
  <text x="540" y="96" font-family="monospace" font-size="8" fill="var(--pcb-silk)" opacity="0.72" text-anchor="end">J1 BUS</text>
  <text x="300" y="18" font-family="monospace" font-size="7.5" fill="var(--pcb-silk)" opacity="0.58" text-anchor="middle">REV 6.4 • R1 10K • C4 100nF • SHANGLE.ME/LOVE</text>
</svg>`;

/**
 * The physical PM-06 Pocket Mix outer hardware shell:
 * - Supports 3 complete physical editions via cart.skin (0 Stone / 1 Pocket GT Charcoal / 2 Signal Yellow)
 * - Front: Top Bezel (← MIX, PM-06, 4 Voice LEDs, 10-LED Golf Meter), 6x4 Pegboard, Bottom Bezel
 * - Back: Sliding Battery-Door Cover with LASER-ENGRAVED QR matrix (tap to enlarge full-screen!)
 *         revealing a SECRET TOY COMPARTMENT underneath:
 *           • 2 removable AA batteries (pop out for LOW BATT pitch-drop!) + 9V TURBO Nightcore swap!
 *           • 4 miniature red/white PCB DIP cheat switches (HYPER, SLOW, CRUSH, MIRROR)
 *           • Live FR-4 PCB Code Flip editor (GLSL, 6×4 DECK, CART JSON, MIXTAPE)
 *         + debossed rear shell engraving featuring SHANGLE.ME/LOVE.
 */
export class ChassisShell {
  public root: HTMLElement;
  public stageCanvas!: HTMLCanvasElement;
  public stageProgFill!: HTMLElement;
  public deck!: DeckController;

  private engine: ZzfxmEngine;
  private callbacks: ChassisCallbacks;

  private flipCard!: HTMLElement;
  private batteryDoor!: HTMLElement;
  private btnPlay!: HTMLButtonElement;
  private btnExpandPlay!: HTMLButtonElement;
  private btnExpand!: HTMLButtonElement;
  private btnRec!: HTMLButtonElement;
  private btnUndo!: HTMLButtonElement;
  private btnLock!: HTMLButtonElement;
  private workbenchDock!: HTMLElement;
  private golfLedsEl!: HTMLElement;
  private golfTxtEl!: HTMLElement;
  private voiceBtns: HTMLButtonElement[] = [];
  private qrBox!: HTMLElement;
  private qrModal!: HTMLElement;
  private specHeading!: HTMLElement;
  private specBars!: HTMLElement;
  private specLegend!: HTMLElement;
  private pcbEditor!: HTMLTextAreaElement;
  private pcbErr!: HTMLElement;
  private stageTag!: HTMLElement;

  private cart: Cartridge | null = null;
  private currentHash = '';
  private activeVoice = 0;
  public isFlipped = false;
  public isExpanded = false;
  private doorOpen = false;
  private activePcbTab: PcbTab = 'glsl';

  // Secret Toy Bay state
  private aa1Popped = false;
  private turbo9v = false;
  private dips: DipState = { hyper: false, slow: false, crush: false, mirror: false };

  constructor(root: HTMLElement, engine: ZzfxmEngine, callbacks: ChassisCallbacks) {
    this.root = root;
    this.engine = engine;
    this.callbacks = callbacks;
    this.buildDom();
    this.bindEvents();
  }

  private getShareUrl(hash: string): string {
    return window.location.href.split('#')[0] + hash;
  }

  private buildDom(): void {
    const voiceButtonsHtml = [0, 1, 2, 3]
      .map(
        (v) =>
          `<button type="button" class="voice-btn ${v === 0 ? 'is-active' : ''}" data-voice="${v}" style="--vc:${VOICE_COLORS[v]}" title="Select/Mute V${v + 1} ${VOICE_NAMES[v]}">
            <span class="voice-led"></span><span>V${v + 1}</span>
          </button>`
      )
      .join('');

    const golfLedsHtml = Array.from({ length: 10 }, () => `<span class="golf-led"></span>`).join('');

    this.root.innerHTML = `
      <div class="expand-exit-pill" data-role="expand-exit">
        <button type="button" class="exp-mini-btn" data-role="expand-play" title="Run / Stop sequence">▶</button>
        <button type="button" class="exp-mini-btn exp-mini-close" data-role="expand-close" title="Exit full-screen grid">⤡ EXIT</button>
      </div>

      <div class="play-stage-col">
        <div class="play-stage-bezel">
          <span class="torx torx-tl"></span><span class="torx torx-tr"></span>
          <span class="torx torx-bl"></span><span class="torx torx-br"></span>
          <div class="stage-frame">
            <canvas class="stage-canvas single-layer" data-role="stage-canvas"></canvas>
            <div class="progress-track"><div class="progress-fill" data-role="stage-prog"></div></div>
          </div>
          <!-- Fixed-footprint BUILD Workbench Dock slides over the monitor so the 6x4 chassis NEVER rescales! -->
          <div class="workbench-dock" data-role="workbench-dock"></div>
        </div>
        <div class="play-stage-tag" data-role="stage-tag">PM-06 MONITOR • FREE SIGNAL</div>
      </div>

      <div class="chassis-scene">
        <div class="flip-card" data-role="flip-card">
          <!-- ================= FRONT FACE ================= -->
          <div class="chassis-face chassis-front">
            <span class="torx torx-tl"></span><span class="torx torx-tr"></span>
            <span class="torx torx-bl"></span><span class="torx torx-br"></span>

            <div class="chassis-top">
              <div class="bezel-left">
                <button type="button" class="hw-btn-back" data-role="exit" title="Back to Signal Feed">← FEED</button>
                <div class="model-stamp">
                  <span class="model-code">PM-06</span>
                  <span class="model-name">FREE SIGNAL</span>
                </div>
              </div>
              <div class="voice-cluster">${voiceButtonsHtml}</div>
              <div class="bezel-right">
                <div class="golf-meter" title="Cartridge URL Memory Meter (Target <= 2,000 ch)">
                  <div class="golf-leds" data-role="golf-leds">${golfLedsHtml}</div>
                  <div class="golf-txt" data-role="golf-txt">0 / 2,000</div>
                </div>
                <button type="button" class="hw-icon-btn" data-role="expand" title="Expand 6×4 grid full-screen" aria-label="Expand instrument full-screen">
                  <svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>
                </button>
                <button type="button" class="hw-icon-btn" data-role="guide" title="Open Field Boot Guide" aria-label="Open tutorial guide">?</button>
              </div>
            </div>

            <div class="deck-mount" data-role="deck-mount"></div>

            <div class="chassis-bottom">
              <div class="transport-cluster">
                <button type="button" class="tr-btn tr-play" data-role="play" title="Run or stop the sequencer">▶ RUN</button>
                <button type="button" class="tr-btn tr-rec" data-role="rec"><span class="rec-dot"></span><span>REC</span></button>
                <button type="button" class="tr-btn" data-role="undo" title="Undo last change">UNDO</button>
                <button type="button" class="tr-btn" data-role="clr" title="Clear active voice">CLR</button>
              </div>
              <div class="speaker-grille" aria-hidden="true"></div>
              <div class="mode-right">
                <button type="button" class="lock-switch" data-role="lock" title="Switch between Jam and Build mode">
                  <span class="lock-opt lock-play">JAM</span>
                  <span class="lock-opt lock-edit">BUILD</span>
                </button>
                <button type="button" class="tr-btn tr-flip" data-role="flip" title="Flip to Rear QR Plate & Share">↻ SHARE</button>
              </div>
            </div>
          </div>

          <!-- ================= BACK FACE: QR PLATE + SERVICE HATCH ================= -->
          <div class="chassis-face chassis-back">
            <span class="torx torx-tl"></span><span class="torx torx-tr"></span>
            <span class="torx torx-bl"></span><span class="torx torx-br"></span>

            <div class="back-header">
              <span class="back-title">REAR PLATE • DEAD-DROP SHARE</span>
              <div class="back-hdr-actions">
                <div class="skin-dots" title="Shell Finish Edition">
                  <button type="button" class="skin-dot" data-skin-pick="0" style="background:#e5e2d9" title="TE Stone"></button>
                  <button type="button" class="skin-dot" data-skin-pick="1" style="background:#26292e" title="Pocket GT Charcoal"></button>
                  <button type="button" class="skin-dot" data-skin-pick="2" style="background:#f7c918" title="Signal Yellow"></button>
                </div>
                <button type="button" class="hw-btn-back" data-role="door-btn">OPEN HATCH</button>
                <button type="button" class="hw-btn-back" data-role="flip-back">↻ FRONT</button>
              </div>
            </div>

            <div class="back-bay">
              <div class="bay-rail bay-rail-top" aria-hidden="true"></div>
              <div class="bay-rail bay-rail-bot" aria-hidden="true"></div>

              <!-- SERVICE BAY: PCB EDITOR + MODDED POWER/DIP TOYS (tucked behind closed hatch!) -->
              <div class="pcb-cavity">
                ${PCB_ARTWORK_SVG}

                <div class="secret-hw-strip">
                  <div class="batt-bay">
                    <button type="button" class="aa-cell" data-role="aa-pop" title="Pop battery out for LOW-BATT pitch drop!">
                      <span class="aa-nub"></span>
                      <span class="aa-wrap"><b>PM</b><span>1.5V</span></span>
                    </button>
                    <button type="button" class="turbo-cell" data-role="turbo-9v" title="Swap in 9V TURBO battery (1.28× Hyper!)">
                      <span>9V</span><b>TURBO</b>
                    </button>
                  </div>

                  <div class="dip-bank" aria-label="Service DIP Switches">
                    <button type="button" class="dip-sw" data-dip="hyper"><span class="dip-slot"><i class="dip-nub"></i></span><b>HYPR</b></button>
                    <button type="button" class="dip-sw" data-dip="slow"><span class="dip-slot"><i class="dip-nub"></i></span><b>SLOW</b></button>
                    <button type="button" class="dip-sw" data-dip="crush"><span class="dip-slot"><i class="dip-nub"></i></span><b>8BIT</b></button>
                    <button type="button" class="dip-sw" data-dip="mirror"><span class="dip-slot"><i class="dip-nub"></i></span><b>MIRR</b></button>
                  </div>
                </div>

                <div class="pcb-silk-top">
                  <div class="pcb-tabs">
                    <button type="button" class="pcb-tab active" data-tab="glsl">GLSL</button>
                    <button type="button" class="pcb-tab" data-tab="deck">6×4</button>
                    <button type="button" class="pcb-tab" data-tab="json">JSON</button>
                    <button type="button" class="pcb-tab" data-tab="paste">PASTE</button>
                  </div>
                  <span class="pcb-chip-label">DEV • U1 ZzFXM+</span>
                </div>
                <textarea class="pcb-editor" data-role="pcb-editor" spellcheck="false"></textarea>
                <div class="pcb-err" data-role="pcb-err"></div>
                <div class="pcb-actions">
                  <span class="pcb-chip-label" data-role="pcb-hint">LIVE SHADER</span>
                  <div class="pcb-btn-row">
                    <button type="button" class="pcb-btn pcb-btn-ghost" data-role="pcb-reset">RESET</button>
                    <button type="button" class="pcb-btn" data-role="pcb-apply">FLASH</button>
                  </div>
                </div>
              </div>

              <!-- SLIDING COVER WITH LASER-ENGRAVED QR CODE -->
              <div class="battery-door" data-role="battery-door">
                <div class="door-grip" data-role="door-grip" title="Click or drag to open service hatch">
                  <span class="grip-ridges">
                    <span class="grip-rib"></span><span class="grip-rib"></span><span class="grip-rib"></span>
                    <span class="grip-rib"></span><span class="grip-rib"></span><span class="grip-rib"></span>
                  </span>
                  <span class="grip-arrow">▸ HATCH</span>
                </div>
                <div class="door-content">
                  <button type="button" class="qr-engraved-well" data-role="qr-box" title="Tap to enlarge QR for instant phone-to-phone scanning">
                    <div class="qr-caption">LASER MATRIX • TAP TO SCAN</div>
                  </button>
                  <div class="spec-col">
                    <div class="spec-heading" data-role="spec-heading">Pocket Mix</div>
                    <div class="spec-bars" data-role="spec-bars"></div>
                    <div class="spec-legend" data-role="spec-legend"></div>
                    <div class="spec-btns">
                      <button type="button" class="spec-btn spec-btn-primary" data-role="copy-v1">COPY SIGNAL URL</button>
                      <div class="encrypt-row">
                        <input type="password" class="encrypt-input" data-role="enc-pass" placeholder="Passcode lock..." />
                        <button type="button" class="spec-btn" data-role="copy-e1">LOCK</button>
                      </div>
                      <button type="button" class="spec-btn" data-role="open-pcb-paste">PASTE SIGNAL →</button>
                    </div>
                    <div class="batt-polarity" aria-hidden="true"><span>NO PLATFORM • NO EULA</span><span>ZERO-SERVER CART</span></div>
                  </div>
                </div>
              </div>
            </div>

            <div class="rear-engraving" aria-label="Hardware specification engraving">
              <span>PM-06 UNLICENSED SIGNAL DECK</span>
              <span class="engraved-mark">MUSIC SHOULD BE FREE • SHANGLE.ME/LOVE</span>
              <span>ZERO-SERVER CART</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Tap-to-Enlarge High-Contrast QR Scan Modal -->
      <div class="qr-modal" data-role="qr-modal">
        <div class="qr-modal-card">
          <div class="qr-modal-title" data-role="qr-modal-title">SCAN SIGNAL</div>
          <div class="qr-modal-svg" data-role="qr-modal-svg"></div>
          <div class="qr-modal-sub" data-role="qr-modal-sub">Point any phone camera to load this cartridge</div>
          <button type="button" class="pill-btn pill-btn-play" data-role="qr-modal-close">DONE</button>
        </div>
      </div>
    `;

    this.stageCanvas = this.root.querySelector('[data-role="stage-canvas"]')!;
    this.stageProgFill = this.root.querySelector('[data-role="stage-prog"]')!;
    this.stageTag = this.root.querySelector('[data-role="stage-tag"]')!;
    this.workbenchDock = this.root.querySelector('[data-role="workbench-dock"]')!;
    this.flipCard = this.root.querySelector('[data-role="flip-card"]')!;
    this.batteryDoor = this.root.querySelector('[data-role="battery-door"]')!;
    this.btnPlay = this.root.querySelector('[data-role="play"]')!;
    this.btnExpandPlay = this.root.querySelector('[data-role="expand-play"]')!;
    this.btnExpand = this.root.querySelector('[data-role="expand"]')!;
    this.btnRec = this.root.querySelector('[data-role="rec"]')!;
    this.btnUndo = this.root.querySelector('[data-role="undo"]')!;
    this.btnLock = this.root.querySelector('[data-role="lock"]')!;
    this.golfLedsEl = this.root.querySelector('[data-role="golf-leds"]')!;
    this.golfTxtEl = this.root.querySelector('[data-role="golf-txt"]')!;
    this.qrBox = this.root.querySelector('[data-role="qr-box"]')!;
    this.qrModal = this.root.querySelector('[data-role="qr-modal"]')!;
    this.specHeading = this.root.querySelector('[data-role="spec-heading"]')!;
    this.specBars = this.root.querySelector('[data-role="spec-bars"]')!;
    this.specLegend = this.root.querySelector('[data-role="spec-legend"]')!;
    this.pcbEditor = this.root.querySelector('[data-role="pcb-editor"]')!;
    this.pcbErr = this.root.querySelector('[data-role="pcb-err"]')!;
    this.voiceBtns = Array.from(this.root.querySelectorAll<HTMLButtonElement>('[data-voice]'));

    const deckMount = this.root.querySelector<HTMLElement>('[data-role="deck-mount"]')!;
    this.deck = new DeckController(deckMount, this.engine, {
      onDeckChanged: () => this.callbacks.onCartridgeMutated(),
      onKnobParam: () => {},
      onFxToggle: (_mode, on) => this.callbacks.onFxToggle(on),
      onVoiceMuteChanged: () => this.syncVoiceButtons(),
      onLiveHit: (voice, beatPhase) => this.callbacks.onLiveHit(voice, beatPhase),
      onBpmChanged: (bpm) => this.updateStageTag(bpm),
      onShowToast: (m) => this.callbacks.onShowToast(m)
    });
    this.deck.mountDock(this.workbenchDock);
  }

  private updateStageTag(bpm?: number): void {
    if (!this.cart) return;
    this.stageTag.textContent = `${this.cart.t.toUpperCase()} • ${Math.round(bpm ?? this.engine.getEffectiveBpm())} BPM`;
  }

  public applySkin(skinId: number): void {
    const clean = Math.max(0, Math.min(2, Math.round(skinId)));
    this.root.dataset.skin = String(clean);
    this.root.querySelectorAll<HTMLButtonElement>('[data-skin-pick]').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.skinPick) === clean);
    });
  }

  public loadCartridge(cart: Cartridge): void {
    this.cart = cart;
    this.applySkin(cart.skin ?? 0);
    // Always reset Build lock & Expand mode when opening a cartridge
    this.setExpanded(false);
    this.setBuildMode(false, true);

    // Reset battery/DIP toys for clean cartridge feel
    this.aa1Popped = false;
    this.turbo9v = false;
    this.dips = { hyper: false, slow: false, crush: false, mirror: false };
    this.syncSecretHardwareUi();
    this.engine.setPowerMode('normal');
    this.engine.setDipSwitches(this.dips);
    this.callbacks.onDipChanged(this.dips);

    const deckMods = ensureDeck(cart);
    this.deck.setCartridge(cart, deckMods);
    this.updateStageTag(cart.bpm);
    this.syncVoiceButtons();
    this.syncTransportState();
    this.refreshPcbEditor();
  }

  private syncSecretHardwareUi(): void {
    this.root.querySelector('[data-role="aa-pop"]')?.classList.toggle('is-popped', this.aa1Popped);
    this.root.querySelector('[data-role="turbo-9v"]')?.classList.toggle('is-on', this.turbo9v);
    this.root.querySelectorAll<HTMLButtonElement>('[data-dip]').forEach((btn) => {
      const k = btn.dataset.dip as keyof DipState;
      btn.classList.toggle('is-on', Boolean(this.dips[k]));
    });
    const powerMode: PowerMode = this.turbo9v ? 'turbo9v' : this.aa1Popped ? 'dying' : 'normal';
    this.engine.setPowerMode(powerMode);
    this.updateStageTag();
  }

  public updateUrlTelemetry(hash: string, stats: GolfStats): void {
    this.currentHash = hash;
    const pct = Math.min(1, stats.totalChars / POCKET_CAP_CHARS);
    const litCount = Math.max(1, Math.ceil(pct * 10));
    const leds = this.golfLedsEl.querySelectorAll('.golf-led');
    leds.forEach((led, idx) => {
      const lit = idx < litCount;
      led.classList.toggle('lit', lit);
      led.classList.toggle('warn', lit && stats.totalChars > 1650 && stats.totalChars <= POCKET_CAP_CHARS);
      led.classList.toggle('over', lit && stats.totalChars > POCKET_CAP_CHARS);
    });
    this.golfTxtEl.textContent = `${stats.totalChars.toLocaleString()} / 2,000`;
    this.golfTxtEl.classList.toggle('is-over', stats.overPocketCap);

    if (this.cart) {
      this.specHeading.textContent = this.cart.t;
    }
    const shareUrl = this.getShareUrl(hash);
    const qr = generateQrSvg(shareUrl);
    if (qr.ok) {
      this.qrBox.innerHTML = `${qr.svg}<div class="qr-caption">LASER v${qr.version} • TAP TO ZOOM</div>`;
    } else {
      this.qrBox.innerHTML = `<div class="qr-over">OVER QR LIMIT<br/>(${qr.byteCount.toLocaleString()} B)<br/>COPY URL</div><div class="qr-caption">POCKET MIX</div>`;
    }

    const sum = Math.max(1, stats.audioCh + stats.rigCh + stats.glslCh + stats.deckCh);
    this.specBars.innerHTML = `
      <span class="spec-seg" style="width:${(stats.audioCh / sum) * 100}%;background:#12b886"></span>
      <span class="spec-seg" style="width:${(stats.rigCh / sum) * 100}%;background:#2563eb"></span>
      <span class="spec-seg" style="width:${(stats.glslCh / sum) * 100}%;background:#8250df"></span>
      <span class="spec-seg" style="width:${(stats.deckCh / sum) * 100}%;background:#ff5000"></span>
    `;
    this.specLegend.innerHTML = `
      <span>● AUD ${stats.audioCh}</span>
      <span>● RIG ${stats.rigCh}</span>
      <span>● GLSL ${stats.glslCh}</span>
      <span>● 6×4 ${stats.deckCh}</span>
    `;
  }

  public setBuildMode(nextEdit: boolean, silent = false): void {
    if (nextEdit && this.isExpanded) this.setExpanded(false);
    this.deck.setStudioMode(nextEdit);
    this.root.classList.toggle('is-edit-mode', nextEdit);
    this.btnLock.classList.toggle('is-edit', nextEdit);
    if (!silent) {
      this.engine.foley.playToggleClack(nextEdit);
      this.callbacks.onShowToast(nextEdit ? 'BUILD MODE — Tap + Peg or Part' : 'JAM MODE — PEGS LOCKED');
    }
  }

  public setExpanded(on: boolean): void {
    if (this.isExpanded === on) return;
    if (on && this.isFlipped) this.setFlipped(false);
    if (on && this.deck.studioMode) this.setBuildMode(false, true);
    this.isExpanded = on;
    this.root.classList.toggle('is-expanded', on);
    this.btnExpand.classList.toggle('is-on', on);
    this.engine.foley.playKeyClick(false);
  }

  public setFlipped(flipped: boolean, openDoor = false): void {
    if (flipped && this.isExpanded) this.setExpanded(false);
    this.isFlipped = flipped;
    this.deck.isChassisFlipped = flipped;
    if (flipped) {
      this.engine.releaseAllGates();
      this.engine.setPerfFx(null);
      this.deck.clearAllVisualPresses();
    }
    this.flipCard.classList.toggle('flipped', flipped);
    this.engine.foley.playFlipWhoosh();
    if (flipped) {
      this.refreshPcbEditor();
      if (openDoor) {
        window.setTimeout(() => this.setDoorOpen(true), 240);
      }
    }
  }

  public setDoorOpen(open: boolean): void {
    if (this.doorOpen === open) return;
    this.doorOpen = open;
    this.batteryDoor.classList.toggle('is-open', open);
    this.engine.foley.playBatterySlide(open);
    const btn = this.root.querySelector('[data-role="door-btn"]')!;
    btn.textContent = open ? 'CLOSE HATCH' : 'OPEN HATCH';
    btn.setAttribute('aria-label', open ? 'Close service hatch' : 'Open service hatch');
    const gripArrow = this.root.querySelector('.grip-arrow');
    if (gripArrow) {
      const isPortraitPhone = window.innerWidth <= 680;
      gripArrow.textContent = isPortraitPhone ? (open ? '▾ CLOSE' : '▴ HATCH') : open ? '◂ CLOSE' : '▸ HATCH';
    }
  }

  public syncTransportState(): void {
    this.btnPlay.classList.toggle('is-on', this.engine.isPlaying);
    this.btnPlay.textContent = this.engine.isPlaying ? '■ STOP' : '▶ RUN';
    this.btnExpandPlay.classList.toggle('is-on', this.engine.isPlaying);
    this.btnExpandPlay.textContent = this.engine.isPlaying ? '■' : '▶';
    this.btnRec.classList.toggle('is-countin', this.engine.recState === 'count-in');
    this.btnRec.classList.toggle('is-rec', this.engine.recState === 'recording');
    this.btnUndo.disabled = !this.engine.canUndo();
  }

  public setCountInLabel(beatsLeft: number): void {
    const label = this.btnRec.querySelector('span:last-child')!;
    if (beatsLeft > 0) label.textContent = `${beatsLeft}...`;
    else if (this.engine.recState === 'recording') label.textContent = 'LIVE';
    else label.textContent = 'REC';
  }

  public syncVoiceButtons(): void {
    this.voiceBtns.forEach((btn, v) => {
      btn.classList.toggle('is-muted', this.engine.voiceMuted[v]);
      btn.classList.toggle('is-active', this.activeVoice === v);
    });
  }

  private refreshPcbEditor(): void {
    if (!this.cart) return;
    this.pcbErr.classList.remove('show');
    const hint = this.root.querySelector('[data-role="pcb-hint"]')!;
    if (this.activePcbTab === 'glsl') {
      this.pcbEditor.value = this.cart.g;
      hint.textContent = 'u_time u_v0..3 u_k0..3 u_c1..3';
    } else if (this.activePcbTab === 'deck') {
      const strip = (this.cart.deck || []).map((m) => {
        const { id: _, ...rest } = m;
        return rest;
      });
      this.pcbEditor.value = JSON.stringify(strip, null, 2);
      hint.textContent = 'EDIT 6×4 BLOCKS';
    } else if (this.activePcbTab === 'json') {
      const { deck, ...rest } = this.cart;
      this.pcbEditor.value = JSON.stringify({ ...rest, deck: (deck || []).map(({ id: _, ...m }) => m) }, null, 2);
      hint.textContent = 'FULL CARTRIDGE JSON';
    } else {
      this.pcbEditor.value = '';
      this.pcbEditor.placeholder = 'Paste #v1. or #e1. URLs here...';
      hint.textContent = 'IMPORT MIXTAPE URLs';
    }
  }

  private async copyText(text: string): Promise<boolean> {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fallback below
      }
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  private bindEvents(): void {
    this.root.querySelector('[data-role="exit"]')!.addEventListener('click', () => {
      this.engine.foley.playKeyClick(false);
      this.callbacks.onExitToViewer();
    });

    this.btnPlay.addEventListener('click', async () => {
      this.engine.unlock().catch(() => {});
      this.engine.foley.playKeyClick(true);
      if (this.engine.isPlaying) this.engine.pause();
      else await this.engine.play();
      this.syncTransportState();
    });

    this.btnRec.addEventListener('click', async () => {
      this.engine.unlock().catch(() => {});
      this.engine.foley.playKeyClick(true);
      await this.engine.toggleRecord();
      this.syncTransportState();
    });

    this.btnUndo.addEventListener('click', () => {
      if (this.engine.undo()) {
        this.engine.foley.playToggleClack(false);
        this.callbacks.onShowToast('Undid pattern change');
        this.syncTransportState();
      }
    });

    this.root.querySelector('[data-role="clr"]')!.addEventListener('click', () => {
      this.engine.foley.playToggleClack(false);
      this.engine.clearVoice(this.activeVoice);
      this.callbacks.onShowToast(`Cleared V${this.activeVoice + 1} ${VOICE_NAMES[this.activeVoice]}`);
      this.syncTransportState();
    });

    this.btnLock.addEventListener('click', () => {
      this.setBuildMode(!this.deck.studioMode);
    });

    this.btnExpand.addEventListener('click', () => {
      this.setExpanded(!this.isExpanded);
    });
    this.root.querySelector('[data-role="expand-close"]')!.addEventListener('click', () => {
      this.setExpanded(false);
    });
    this.btnExpandPlay.addEventListener('click', async () => {
      this.engine.unlock().catch(() => {});
      this.engine.foley.playKeyClick(true);
      if (this.engine.isPlaying) this.engine.pause();
      else await this.engine.play();
      this.syncTransportState();
    });
    this.root.querySelector('[data-role="guide"]')!.addEventListener('click', () => {
      this.engine.foley.playKeyClick(false);
      this.callbacks.onOpenGuide();
    });

    this.voiceBtns.forEach((btn, v) => {
      btn.addEventListener('click', () => {
        if (this.activeVoice === v) {
          this.engine.voiceMuted[v] = !this.engine.voiceMuted[v];
          this.deck.syncVoiceMuteToggle(v, this.engine.voiceMuted[v]);
        } else {
          this.activeVoice = v;
        }
        this.engine.foley.playKeyClick(false);
        this.syncVoiceButtons();
      });
    });

    // Shell Finish Skin switcher
    this.root.querySelectorAll<HTMLButtonElement>('[data-skin-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!this.cart) return;
        const s = Number(btn.dataset.skinPick);
        this.cart.skin = s;
        this.applySkin(s);
        this.engine.foley.playSnapLock();
        this.callbacks.onCartridgeMutated();
      });
    });

    // Secret AA Battery & 9V Turbo swap
    this.root.querySelector('[data-role="aa-pop"]')!.addEventListener('click', () => {
      this.engine.unlock().catch(() => {});
      this.aa1Popped = !this.aa1Popped;
      if (this.aa1Popped) this.turbo9v = false;
      this.engine.foley.playBatteryPop(this.aa1Popped);
      this.syncSecretHardwareUi();
      this.callbacks.onShowToast(this.aa1Popped ? 'LOW BATTERY — Dying Pitch!' : 'Battery Seated OK');
    });

    this.root.querySelector('[data-role="turbo-9v"]')!.addEventListener('click', () => {
      this.engine.unlock().catch(() => {});
      this.turbo9v = !this.turbo9v;
      if (this.turbo9v) this.aa1Popped = false;
      this.engine.foley.playSnapLock();
      this.syncSecretHardwareUi();
      this.callbacks.onShowToast(this.turbo9v ? '⚡ 9V TURBO ENGAGED!' : 'Back to 3V AA');
    });

    // Secret PCB DIP Cheat Switches
    this.root.querySelectorAll<HTMLButtonElement>('[data-dip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.engine.unlock().catch(() => {});
        const k = btn.dataset.dip as keyof DipState;
        this.dips[k] = !this.dips[k];
        this.engine.foley.playDipClick(this.dips[k]);
        this.engine.setDipSwitches(this.dips);
        this.callbacks.onDipChanged(this.dips);
        this.syncSecretHardwareUi();
        this.callbacks.onShowToast(`DIP ${k.toUpperCase()} ${this.dips[k] ? 'ON' : 'OFF'}`);
      });
    });

    // Tap-to-Enlarge High-Contrast QR Scan Modal
    this.qrBox.addEventListener('click', () => {
      const shareUrl = this.getShareUrl(this.currentHash);
      const bigQr = generateHighContrastQrSvg(shareUrl);
      if (!bigQr.ok) {
        this.callbacks.onShowToast('Too large for QR — use Copy URL');
        return;
      }
      this.qrModal.querySelector('[data-role="qr-modal-title"]')!.textContent = this.cart?.t || 'SCAN CARTRIDGE';
      this.qrModal.querySelector('[data-role="qr-modal-svg"]')!.innerHTML = bigQr.svg;
      this.qrModal.querySelector('[data-role="qr-modal-sub"]')!.textContent = `QR v${bigQr.version} • ${bigQr.byteCount.toLocaleString()} bytes • Point camera here`;
      this.qrModal.classList.add('open');
      this.engine.foley.playKeyClick(false);
    });
    this.qrModal.addEventListener('click', (e) => {
      if (e.target === this.qrModal || (e.target as HTMLElement).closest('[data-role="qr-modal-close"]')) {
        this.qrModal.classList.remove('open');
      }
    });

    this.root.querySelector('[data-role="flip"]')!.addEventListener('click', () => this.setFlipped(!this.isFlipped));
    this.root.querySelector('[data-role="flip-back"]')!.addEventListener('click', () => this.setFlipped(false));
    this.root.querySelector('[data-role="door-btn"]')!.addEventListener('click', () => this.setDoorOpen(!this.doorOpen));

    // Tactile click + drag on ribbed battery-door grip (touch-cancel safe!)
    const grip = this.root.querySelector<HTMLElement>('[data-role="door-grip"]')!;
    let gripDragging = false;
    let gripStartX = 0;
    let gripStartY = 0;
    let gripMoved = false;
    grip.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try {
        grip.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      gripDragging = true;
      gripStartX = e.clientX;
      gripStartY = e.clientY;
      gripMoved = false;
    });
    grip.addEventListener('pointermove', (e) => {
      if (!gripDragging) return;
      const dx = e.clientX - gripStartX;
      const dy = e.clientY - gripStartY;
      if (Math.hypot(dx, dy) > 10) gripMoved = true;
      if ((dx > 44 || dy < -44) && !this.doorOpen) {
        this.setDoorOpen(true);
        gripDragging = false;
      } else if ((dx < -44 || dy > 44) && this.doorOpen) {
        this.setDoorOpen(false);
        gripDragging = false;
      }
    });
    const endGrip = () => {
      if (gripDragging && !gripMoved) this.setDoorOpen(!this.doorOpen);
      gripDragging = false;
    };
    grip.addEventListener('pointerup', endGrip);
    grip.addEventListener('pointercancel', () => {
      gripDragging = false;
    });
    grip.addEventListener('lostpointercapture', () => {
      gripDragging = false;
    });

    // Share / Encrypt buttons
    this.root.querySelector('[data-role="copy-v1"]')!.addEventListener('click', async () => {
      const ok = await this.copyText(this.getShareUrl(this.currentHash));
      this.engine.foley.playSnapLock();
      this.callbacks.onShowToast(
        ok ? `Copied ${this.currentHash.length.toLocaleString()} ch link!` : 'Clipboard blocked — tap QR to share'
      );
    });

    this.root.querySelector('[data-role="copy-e1"]')!.addEventListener('click', async () => {
      if (!this.cart) return;
      const passEl = this.root.querySelector<HTMLInputElement>('[data-role="enc-pass"]')!;
      const pass = passEl.value.trim();
      if (!pass) {
        this.callbacks.onShowToast('Enter a secret code first');
        passEl.focus();
        return;
      }
      try {
        const e1 = await encodeE1(this.cart, pass);
        const ok = await this.copyText(this.getShareUrl(e1));
        this.engine.foley.playSnapLock();
        this.callbacks.onShowToast(ok ? `Locked & copied #e1. (${e1.length} ch)` : 'Encrypted! Clipboard blocked');
      } catch (err) {
        this.callbacks.onShowToast(`Lock failed: ${(err as Error).message}`);
      }
    });

    this.root.querySelector('[data-role="open-pcb-paste"]')!.addEventListener('click', () => {
      this.activePcbTab = 'paste';
      this.root.querySelectorAll('.pcb-tab').forEach((t) => t.classList.toggle('active', (t as HTMLElement).dataset.tab === 'paste'));
      this.refreshPcbEditor();
      this.setDoorOpen(true);
    });

    this.root.querySelectorAll<HTMLButtonElement>('.pcb-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        this.activePcbTab = tab.dataset.tab as PcbTab;
        this.root.querySelectorAll('.pcb-tab').forEach((t) => t.classList.toggle('active', t === tab));
        this.engine.foley.playKeyClick(false);
        this.refreshPcbEditor();
      });
    });

    this.root.querySelector('[data-role="pcb-reset"]')!.addEventListener('click', () => this.refreshPcbEditor());

    this.root.querySelector('[data-role="pcb-apply"]')!.addEventListener('click', () => {
      if (!this.cart) return;
      this.pcbErr.classList.remove('show');
      const raw = this.pcbEditor.value;

      if (this.activePcbTab === 'paste') {
        this.callbacks.onImportMixtapeHashes(raw);
        return;
      }
      if (this.activePcbTab === 'glsl') {
        const res = this.callbacks.onHotReloadShader(raw);
        if (!res.ok) {
          this.pcbErr.textContent = `GLSL: ${res.error}`;
          this.pcbErr.classList.add('show');
          return;
        }
        this.cart.g = raw;
        this.engine.foley.playSnapLock();
        this.callbacks.onCartridgeMutated();
        this.callbacks.onShowToast('Shader flashed live!');
        return;
      }
      if (this.activePcbTab === 'deck') {
        try {
          const parsed = JSON.parse(raw);
          if (!Array.isArray(parsed)) throw new Error('Deck must be a JSON array');
          this.cart.deck = parsed;
          const mods = ensureDeck(this.cart);
          this.deck.setCartridge(this.cart, mods);
          this.engine.foley.playSnapLock();
          this.callbacks.onCartridgeMutated();
          this.callbacks.onShowToast('6×4 Deck flashed live!');
        } catch (err) {
          this.pcbErr.textContent = `DECK: ${(err as Error).message}`;
          this.pcbErr.classList.add('show');
        }
        return;
      }
      if (this.activePcbTab === 'json') {
        try {
          const next = normalizeCartridge(JSON.parse(raw));
          this.callbacks.onHotReloadCartridge(next);
          this.engine.foley.playSnapLock();
          this.callbacks.onShowToast('Cartridge flashed live!');
        } catch (err) {
          this.pcbErr.textContent = `JSON: ${(err as Error).message}`;
          this.pcbErr.classList.add('show');
        }
      }
    });
  }
}
