import './styles/te-hardware.css';
import type { Cartridge, DipState } from './types/cartridge';
import { PRESET_ENTRIES } from './cartridges/presets';
import {
  decodeE1,
  decodeV1,
  encodeV1,
  extractHashesFromText,
  measureGolfStats
} from './codec/cartridgeCodec';
import { ZzfxmEngine } from './audio/zzfxmEngine';
import { sharedWebGL } from './visual/webglRunner';
import {
  createRigInstance,
  getInterpolatedActColors,
  registerLiveHit,
  renderGenericRig2D,
  triggerRigNote,
  type RigInstance
} from './visual/rigRenderer';
import { createCinemaState, renderCinema2D } from './visual/cinemaRenderer';
import { ViewerFeed } from './ui/viewerFeed';
import { ChassisShell } from './ui/chassisShell';
import { TutorialOverlay } from './ui/tutorialOverlay';

const appEl = document.getElementById('app')!;
appEl.innerHTML = `
  <div class="viewer-root" id="viewerRoot"></div>
  <div class="studio-root" id="studioRoot"></div>
  <div class="unlock-modal" id="unlockModal">
    <div class="unlock-card">
      <div class="unlock-title">🔒 SECRET #e1. CARTRIDGE</div>
      <div class="unlock-sub">Enter the secret code to unlock this AES-256-GCM cartridge right in your browser.</div>
      <input type="password" id="unlockPassInput" class="encrypt-input" placeholder="Secret code..." />
      <div id="unlockErr" class="unlock-err"></div>
      <div class="unlock-actions">
        <button type="button" id="unlockCancel" class="hw-btn-back">CANCEL</button>
        <button type="button" id="unlockSubmit" class="pill-btn pill-btn-play">UNLOCK</button>
      </div>
    </div>
  </div>
  <div class="toast" id="toast"></div>
`;

const toastEl = document.getElementById('toast')!;
let toastTimer: number | null = null;
function showToast(msg: string): void {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  if (toastTimer !== null) clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), 1900);
}

const engine = new ZzfxmEngine();

let playMode = false;
let transitionUntil = 0;
let activePlayTrackId = -1;
let playRigInst: RigInstance | null = null;
let playCinemaState = createCinemaState();
let playSparkFx = false;
let playDips: DipState = { hyper: false, slow: false, crush: false, mirror: false };
let encodeDebounce: number | null = null;
let encodeSeq = 0;

let tutorial!: TutorialOverlay;

const viewer = new ViewerFeed(document.getElementById('viewerRoot')!, engine, {
  onPlayThisRig: (trackId) => enterPlayMode(trackId, false),
  onInspectQr: (trackId) => enterPlayMode(trackId, true),
  onOpenGuide: () => tutorial.open(0)
});

const chassis = new ChassisShell(document.getElementById('studioRoot')!, engine, {
  onExitToViewer: () => exitPlayMode(),
  onCartridgeMutated: () => scheduleEncodeSync(),
  onFxToggle: (on) => {
    playSparkFx = on;
  },
  onLiveHit: (voice, beatPhase) => {
    if (playRigInst) {
      registerLiveHit(playRigInst, voice, beatPhase, engine.isPlaying);
      chassis.deck.setComboDisplay(playRigInst.combo);
    }
  },
  onDipChanged: (dips) => {
    playDips = { ...dips };
  },
  onImportMixtapeHashes: (raw) => importMixtapeHashes(raw),
  onShowToast: showToast,
  onHotReloadShader: (glsl) => sharedWebGL.validateShader(glsl),
  onHotReloadCartridge: (next) => {
    const tr = viewer.getTrackById(activePlayTrackId);
    if (!tr) return;
    tr.cart = next;
    mountPlayCartridge(next);
    scheduleEncodeSync();
  },
  onOpenGuide: () => tutorial.open(0)
});

tutorial = new TutorialOverlay({
  openFeed: () => {
    if (playMode) exitPlayMode();
  },
  openPlayDeck: () => {
    if (!playMode) {
      const tr = viewer.getActiveTrack() || viewer.tracks[0];
      if (tr) enterPlayMode(tr.id, false);
    }
  },
  setBuildMode: (on) => chassis.setBuildMode(on, true),
  setFlipped: (flipped) => chassis.setFlipped(flipped, false),
  setExpanded: (on) => chassis.setExpanded(on)
});

engine.setCallbacks({
  onNoteEvent: ({ voice, note }) => {
    if (playMode && playRigInst) {
      const tr = viewer.getTrackById(activePlayTrackId);
      if (!tr) return;
      const p = engine.getProgress();
      const actColors = getInterpolatedActColors(tr.cart, p.time, p.duration);
      triggerRigNote(playRigInst, voice, note, playRigInst.lastW, playRigInst.lastH, p.time, actColors, playSparkFx);
    } else if (!playMode) {
      const tr = viewer.getActiveTrack();
      if (!tr) return;
      const p = engine.getProgress();
      const actColors = getInterpolatedActColors(tr.cart, p.time, p.duration);
      triggerRigNote(tr.rigInst, voice, note, tr.rigInst.lastW, tr.rigInst.lastH, p.time, actColors, false);
    }
  },
  onCountIn: (beatsLeft) => chassis.setCountInLabel(beatsLeft),
  onRecState: () => chassis.syncTransportState(),
  onCartridgeMutated: () => {
    chassis.syncTransportState();
    scheduleEncodeSync();
  },
  onActiveNotesChanged: (notes) => chassis.deck.setActiveNotesDisplay(notes)
});

function mountPlayCartridge(cart: Cartridge): void {
  engine.loadCartridge(cart, true);
  chassis.loadCartridge(cart);
  playRigInst = createRigInstance(cart, engine.getExtracted());
  playCinemaState = createCinemaState();
  chassis.deck.setComboDisplay(0);
}

function enterPlayMode(trackId: number, openQrFlip: boolean): void {
  const tr = viewer.getTrackById(trackId);
  if (!tr) return;
  engine.unlock().catch(() => {});
  activePlayTrackId = trackId;
  playMode = true;
  transitionUntil = performance.now() + 450;
  document.body.classList.add('mode-play');
  mountPlayCartridge(tr.cart);
  chassis.updateUrlTelemetry(tr.hash, tr.stats);
  chassis.setDoorOpen(false);
  chassis.setFlipped(openQrFlip, false);
  chassis.syncTransportState();
}

function exitPlayMode(): void {
  if (encodeDebounce !== null) {
    clearTimeout(encodeDebounce);
    encodeDebounce = null;
    const tr = viewer.getTrackById(activePlayTrackId);
    if (tr) {
      void encodeV1(tr.cart).then(async (hash) => {
        const stats = await measureGolfStats(tr.cart, hash);
        viewer.syncTrackById(tr.id, tr.cart, hash, stats);
      });
    }
  }
  playMode = false;
  transitionUntil = performance.now() + 450;
  engine.pause();
  chassis.setExpanded(false);
  chassis.setFlipped(false);
  document.body.classList.remove('mode-play');
  if (activePlayTrackId >= 0) {
    viewer.scrollToTrackId(activePlayTrackId, true);
  }
}

function scheduleEncodeSync(): void {
  if (encodeDebounce !== null) clearTimeout(encodeDebounce);
  const targetId = activePlayTrackId;
  const targetCart = viewer.getTrackById(targetId)?.cart;
  if (!targetCart) return;
  const seq = ++encodeSeq;

  encodeDebounce = window.setTimeout(async () => {
    try {
      const hash = await encodeV1(targetCart);
      if (seq !== encodeSeq) return;
      const stats = await measureGolfStats(targetCart, hash);
      if (seq !== encodeSeq) return;
      viewer.syncTrackById(targetId, targetCart, hash, stats);
      if (playMode && activePlayTrackId === targetId) {
        chassis.updateUrlTelemetry(hash, stats);
        try {
          window.history.replaceState(null, '', hash);
        } catch {
          // Ignore in sandboxed contexts
        }
      }
    } catch (err) {
      showToast(`Encode error: ${(err as Error).message}`);
    }
  }, 180);
}

function promptUnlockE1(hash: string): Promise<Cartridge | null> {
  return new Promise((resolve) => {
    const modal = document.getElementById('unlockModal')!;
    const input = document.getElementById('unlockPassInput') as HTMLInputElement;
    const err = document.getElementById('unlockErr')!;
    const btnOk = document.getElementById('unlockSubmit')!;
    const btnCancel = document.getElementById('unlockCancel')!;

    input.value = '';
    err.style.display = 'none';
    modal.classList.add('open');
    input.focus();

    const cleanup = () => {
      modal.classList.remove('open');
      btnOk.onclick = null;
      btnCancel.onclick = null;
      input.onkeydown = null;
    };

    const submit = async () => {
      try {
        const cart = await decodeE1(hash, input.value.trim());
        cleanup();
        resolve(cart);
      } catch (e) {
        err.textContent = (e as Error).message;
        err.style.display = 'block';
      }
    };

    btnCancel.onclick = () => {
      cleanup();
      resolve(null);
    };
    btnOk.onclick = submit;
    input.onkeydown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        void submit();
      } else if (e.key === 'Escape') {
        cleanup();
        resolve(null);
      }
    };
  });
}

async function importMixtapeHashes(rawText: string): Promise<void> {
  const hashes = extractHashesFromText(rawText);
  if (!hashes.length) {
    showToast('No #v1. or #e1. URLs found');
    return;
  }
  let added = 0;
  let firstNewId = -1;
  for (const h of hashes) {
    try {
      const cart = h.startsWith('#e1.') ? await promptUnlockE1(h) : await decodeV1(h);
      if (!cart) continue;
      const reHash = await encodeV1(cart);
      const stats = await measureGolfStats(cart, reHash);
      const newId = viewer.addTrack(cart, reHash, stats, 'custom', true);
      if (firstNewId === -1) firstNewId = newId;
      added++;
    } catch {
      // Skip invalid link
    }
  }
  if (added > 0) {
    showToast(`Imported ${added} cartridge(s)!`);
    if (firstNewId >= 0) {
      if (playMode) exitPlayMode();
      viewer.setChannel('all', false);
      viewer.scrollToTrackId(firstNewId, true);
    }
  } else {
    showToast('Could not decode pasted links');
  }
}

async function loadHashIntoApp(urlHash: string): Promise<void> {
  if (!urlHash || (!urlHash.startsWith('#v1.') && !urlHash.startsWith('#e1.'))) return;
  try {
    const customCart = urlHash.startsWith('#e1.') ? await promptUnlockE1(urlHash) : await decodeV1(urlHash);
    if (customCart) {
      const reHash = await encodeV1(customCart);
      const stats = await measureGolfStats(customCart, reHash);
      const newId = viewer.addTrack(customCart, reHash, stats, 'custom', true);
      if (playMode) exitPlayMode();
      viewer.setChannel('all', false);
      viewer.scrollToTrackId(newId, true);
      showToast(`Loaded shared cartridge: ${customCart.t}`);
    }
  } catch {
    showToast('Could not decode URL cartridge');
  }
}

window.addEventListener('blur', () => {
  engine.releaseAllGates();
  engine.setPerfFx(null);
  chassis.deck.clearAllVisualPresses();
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    engine.releaseAllGates();
    engine.setPerfFx(null);
    chassis.deck.clearAllVisualPresses();
    if (engine.isPlaying) {
      engine.pause();
      chassis.syncTransportState();
    }
  }
});

window.addEventListener('hashchange', () => {
  const h = window.location.hash;
  if (h && (h.startsWith('#v1.') || h.startsWith('#e1.'))) {
    if (viewer.tracks.some((t) => t.hash === h)) return;
    void loadHashIntoApp(h);
  }
});

let lastMs = 0;
const playCtx = chassis.stageCanvas.getContext('2d')!;

function frame(nowMs: number): void {
  requestAnimationFrame(frame);
  if (document.hidden) return;
  const dt = lastMs ? Math.min(0.05, (nowMs - lastMs) * 0.001) : 0.016;
  lastMs = nowMs;

  for (let v = 0; v < 4; v++) {
    engine.voiceEnergy[v] = Math.max(0, engine.voiceEnergy[v] - dt * 2.6);
  }

  if (!playMode || nowMs < transitionUntil) {
    viewer.renderFrame(nowMs, dt);
  }
  if (!playMode && nowMs >= transitionUntil) {
    return;
  }

  const tr = viewer.getTrackById(activePlayTrackId);
  if (tr && playRigInst) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const stageEl = chassis.stageCanvas.parentElement!;
    const cssW = stageEl.clientWidth;
    const cssH = stageEl.clientHeight;
    if (cssW > 0 && cssH > 0) {
      const pxW = Math.floor(cssW * dpr);
      const pxH = Math.floor(cssH * dpr);
      if (chassis.stageCanvas.width !== pxW || chassis.stageCanvas.height !== pxH) {
        chassis.stageCanvas.width = pxW;
        chassis.stageCanvas.height = pxH;
      }

      const p = engine.getProgress();
      const t = engine.isPlaying ? p.time : (nowMs * 0.00055) % Math.max(1, p.duration);
      const prog = engine.isPlaying ? p.progress : t / Math.max(1, p.duration);
      chassis.stageProgFill.style.width = (prog * 100).toFixed(2) + '%';

      const actColors = getInterpolatedActColors(tr.cart, t, p.duration);
      const knobs = chassis.deck.getVisualKnobs();
      const ve = playRigInst.voiceEnergy;
      const maxE = Math.max(ve[0], ve[1], ve[2], ve[3]);
      const patInfo = engine.getCurrentPatternInfo();
      const noteNorm = Math.max(0, Math.min(1, (patInfo.lastMelodyMidi - 36) / 48));

      playCtx.save();
      playCtx.scale(dpr, dpr);
      sharedWebGL.renderTo2D(playCtx, cssW, cssH, dpr, tr.cart.g, {
        time: t,
        beat: t * (engine.getEffectiveBpm() / 60),
        prog,
        act: actColors.actIndex,
        energy: maxE,
        v0: ve[0],
        v1: ve[1],
        v2: ve[2],
        v3: ve[3],
        k0: knobs.k0,
        k1: knobs.k1,
        k2: knobs.k2,
        k3: knobs.k3,
        pat: patInfo.patIdx,
        vel: maxE,
        note: noteNorm,
        mirror: playDips.mirror ? 1.0 : 0.0,
        c1: actColors.c1,
        c2: actColors.c2,
        c3: actColors.c3
      });

      if (tr.cart.mv && tr.cart.mv.length > 0) {
        renderCinema2D(
          playCtx,
          cssW,
          cssH,
          t,
          dt,
          p.duration,
          engine.getEffectiveBpm(),
          tr.cart,
          actColors,
          ve,
          playCinemaState,
          cssH < 280,
          { patIdx: patInfo.patIdx, vel: maxE, noteNorm }
        );
      }

      renderGenericRig2D(playCtx, cssW, cssH, t, dt, playRigInst, engine.getExtracted(), actColors, {
        isIdle: false,
        externalTriggers: true,
        glowBoost: knobs.k0,
        clearFirst: false,
        showCombo: true
      });
      playCtx.restore();
    }
  }

  if (!chassis.isFlipped) {
    chassis.deck.tickOleds();
  }
}

async function boot(): Promise<void> {
  // Parallel round-trip of all 24 cartridges through real #v1.d. compression!
  const encodedList = await Promise.all(
    PRESET_ENTRIES.map(async (entry) => {
      const hash = await encodeV1(entry.cart);
      const decoded = await decodeV1(hash);
      const stats = await measureGolfStats(decoded, hash);
      return { channel: entry.channel, decoded, hash, stats };
    })
  );

  for (const item of encodedList) {
    viewer.addTrack(item.decoded, item.hash, item.stats, item.channel, false);
  }
  viewer.rebuildVisibleSlides(true);

  const urlHash = window.location.hash;
  if (urlHash && (urlHash.startsWith('#v1.') || urlHash.startsWith('#e1.'))) {
    await loadHashIntoApp(urlHash);
  } else if (tutorial.shouldAutoOpen()) {
    window.setTimeout(() => tutorial.open(0), 260);
  }

  requestAnimationFrame(frame);
}

boot();
