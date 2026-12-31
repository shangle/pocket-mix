import './review.css';
import { PRESET_ENTRIES } from '../cartridges/presets';
import { encodeV1 } from '../codec/cartridgeCodec';
import { ZzfxmEngine } from '../audio/zzfxmEngine';
import { getInterpolatedActColors, createRigInstance, type RigInstance } from '../visual/rigRenderer';
import { sharedWebGL } from '../visual/webglRunner';
import { createCinemaState, renderCinema2D, type CinemaState } from '../visual/cinemaRenderer';
import { SONG_DOSSIERS } from './songDossiers';
import { ButterchurnBridge } from './butterchurnBridge';

type PreviewMode = 'cinema' | 'butterchurn' | 'hybrid';

interface TrackFeedback {
  enginePick?: string;
  vibeTags: string[];
  pinnedPreset?: string;
  notes: string;
  updatedAt?: string;
}

type FeedbackStore = Record<string, TrackFeedback>;

const STORAGE_KEY = 'pm06_art_feedback_v1';
const ENGINE_PICKS = ['URL Cinema', 'Butterchurn', 'Hybrid (BC + Shapes)', 'Total Rethink'];
const VIBE_TAGS = [
  'More Abstract / Fluid',
  'Tell a Story',
  'Slower / Dreamier',
  'Hit Beats Harder',
  'More Texture / Grain',
  'Too Busy',
  'Love This!'
];

interface ReviewTrack {
  idx: number;
  channel: string;
  title: string;
  bpm: number;
  urlLen: number;
  cart: (typeof PRESET_ENTRIES)[number]['cart'];
  rigInst: RigInstance;
  cinemaState: CinemaState;
}

const tracks: ReviewTrack[] = [];
const engine = new ZzfxmEngine();
const bc = new ButterchurnBridge();

let activeIdx = 0;
let previewMode: PreviewMode = 'cinema';
let overlayOpacity = 0.72;
let store: FeedbackStore = {};
let saveTimer: number | null = null;
let serverApiAvailable = false;
let toastTimer: number | null = null;

// DOM refs
let listEl!: HTMLElement;
let bcCanvas!: HTMLCanvasElement;
let cinemaCanvas!: HTMLCanvasElement;
let cinemaCtx!: CanvasRenderingContext2D;
let bcStatusEl!: HTMLElement;
let bcBarEl!: HTMLElement;
let mixRowEl!: HTMLElement;
let presetSelect!: HTMLSelectElement;
let btnPin!: HTMLButtonElement;
let btnRun!: HTMLButtonElement;
let btnMute!: HTMLButtonElement;
let timeEl!: HTMLElement;
let progFillEl!: HTMLElement;
let progressPillEl!: HTMLElement;
let saveStatusEl!: HTMLElement;
let songTitleEl!: HTMLElement;
let songChipEl!: HTMLElement;
let bulletsEl!: HTMLElement;
let engineGroupEl!: HTMLElement;
let vibeGroupEl!: HTMLElement;
let pinnedBoxEl!: HTMLElement;
let pinnedTextEl!: HTMLElement;
let notesEl!: HTMLTextAreaElement;
let toastEl!: HTMLElement;

function showToast(msg: string): void {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  if (toastTimer !== null) clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), 2100);
}

function getFeedback(title: string): TrackFeedback {
  if (!store[title]) {
    store[title] = { vibeTags: [], notes: '' };
  }
  return store[title];
}

function isReviewed(title: string): boolean {
  const f = store[title];
  if (!f) return false;
  return Boolean(f.enginePick || f.pinnedPreset || f.vibeTags.length > 0 || f.notes.trim().length > 0);
}

function updateProgressBadge(): void {
  const done = tracks.filter((t) => isReviewed(t.title)).length;
  progressPillEl.textContent = `${done} / ${tracks.length} reviewed`;
  listEl.querySelectorAll<HTMLButtonElement>('.rv-track-item').forEach((btn, i) => {
    const dot = btn.querySelector('.rv-dot');
    if (dot) dot.classList.toggle('done', isReviewed(tracks[i].title));
  });
}

async function loadFeedbackStore(): Promise<void> {
  try {
    const localRaw = window.localStorage.getItem(STORAGE_KEY);
    if (localRaw) store = JSON.parse(localRaw) || {};
  } catch {
    store = {};
  }
  try {
    const res = await fetch('/api/art-feedback');
    if (res.ok) {
      const serverData = (await res.json()) as FeedbackStore;
      serverApiAvailable = true;
      if (serverData && Object.keys(serverData).length > 0) {
        store = { ...store, ...serverData };
      }
      saveStatusEl.textContent = 'Auto-saves to workspace';
    } else {
      saveStatusEl.textContent = 'Saved in browser storage';
    }
  } catch {
    saveStatusEl.textContent = 'Saved in browser storage';
  }
}

function scheduleSave(): void {
  const tr = tracks[activeIdx];
  if (tr) {
    getFeedback(tr.title).updatedAt = new Date().toISOString();
  }
  updateProgressBadge();
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore
  }
  if (saveTimer !== null) clearTimeout(saveTimer);
  saveStatusEl.textContent = 'Saving...';
  saveTimer = window.setTimeout(async () => {
    if (serverApiAvailable) {
      try {
        const res = await fetch('/api/art-feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(store)
        });
        saveStatusEl.textContent = res.ok ? 'Saved to workspace ✓' : 'Saved locally ✓';
      } catch {
        saveStatusEl.textContent = 'Saved locally ✓';
      }
    } else {
      saveStatusEl.textContent = 'Saved locally ✓';
    }
  }, 240);
}

function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function buildMarkdownBrief(): string {
  const lines: string[] = ['# PM-06 Art Direction Brief', ''];
  let count = 0;
  for (const tr of tracks) {
    const f = store[tr.title];
    if (!f || !isReviewed(tr.title)) continue;
    count++;
    lines.push(`## ${String(tr.idx + 1).padStart(2, '0')}. ${tr.title} (${tr.bpm} BPM)`);
    if (f.enginePick) lines.push(`- **Engine:** ${f.enginePick}`);
    if (f.vibeTags.length) lines.push(`- **Vibe:** ${f.vibeTags.join(', ')}`);
    if (f.pinnedPreset) lines.push(`- **Butterchurn Preset:** \`${f.pinnedPreset}\``);
    if (f.notes.trim()) lines.push(`- **Notes:** ${f.notes.trim()}`);
    lines.push('');
  }
  if (count === 0) {
    lines.push('_No track feedback recorded yet._');
  }
  return lines.join('\n');
}

function populatePresetDropdown(): void {
  const names = bc.getPresetNames();
  presetSelect.innerHTML = names
    .map((n) => `<option value="${n.replace(/"/g, '&quot;')}">${n}</option>`)
    .join('');
  if (bc.getActivePreset()) {
    presetSelect.value = bc.getActivePreset();
  }
  syncPinButton();
}

function syncPinButton(): void {
  const tr = tracks[activeIdx];
  const f = tr ? getFeedback(tr.title) : null;
  const activePreset = bc.getActivePreset();
  const pinned = Boolean(f && f.pinnedPreset && f.pinnedPreset === activePreset);
  btnPin.classList.toggle('is-pinned', pinned);
  btnPin.textContent = pinned ? '★ PINNED' : '★ PIN';
}

async function ensureButterchurnReady(): Promise<boolean> {
  if (bc.isReady()) {
    bcStatusEl.hidden = true;
    return true;
  }
  bcStatusEl.hidden = false;
  bcStatusEl.textContent = 'Loading Butterchurn (WebGL2 MilkDrop)...';
  await engine.unlock();
  if (!engine.ctx || !engine.analyser) {
    bcStatusEl.textContent = 'Tap ▶ RUN once to initialize audio for Butterchurn.';
    return false;
  }
  const rect = bcCanvas.getBoundingClientRect();
  const ok = await bc.ensureInit(engine.ctx, engine.analyser, bcCanvas, rect.width || 310, rect.height || 551);
  if (!ok) {
    bcStatusEl.textContent = bc.unavailableReason || 'Butterchurn unavailable.';
    return false;
  }
  bcStatusEl.hidden = true;
  populatePresetDropdown();

  const tr = tracks[activeIdx];
  const f = getFeedback(tr.title);
  if (f.pinnedPreset) {
    bc.loadPreset(f.pinnedPreset, 0);
    presetSelect.value = f.pinnedPreset;
  } else {
    pickSuggestedPresetForTrack(tr, 0);
  }
  syncPinButton();
  return true;
}

function pickSuggestedPresetForTrack(tr: ReviewTrack, blendSec = 0.6): void {
  if (!bc.isReady()) return;
  const names = bc.getPresetNames();
  if (!names.length) return;
  const q = SONG_DOSSIERS[tr.title]?.suggestedBcQuery?.toLowerCase() || '';
  const match = q ? names.find((n) => n.toLowerCase().includes(q)) : undefined;
  const chosen = match || names[tr.idx % names.length];
  bc.loadPreset(chosen, blendSec);
  presetSelect.value = chosen;
  syncPinButton();
}

async function setPreviewMode(mode: PreviewMode): Promise<void> {
  previewMode = mode;
  document.querySelectorAll<HTMLButtonElement>('.rv-mode-tab').forEach((b) => {
    b.classList.toggle('active', b.dataset.mode === mode);
  });
  const usesBc = mode === 'butterchurn' || mode === 'hybrid';
  bcCanvas.style.display = usesBc ? 'block' : 'none';
  cinemaCanvas.style.display = mode === 'butterchurn' ? 'none' : 'block';
  bcBarEl.hidden = !usesBc;
  mixRowEl.hidden = mode !== 'hybrid';
  if (usesBc) {
    await ensureButterchurnReady();
  } else {
    bcStatusEl.hidden = true;
  }
}

function syncTransportUi(): void {
  btnRun.textContent = engine.isPlaying ? '■ STOP' : '▶ RUN';
  btnMute.textContent = engine.isMuted ? '🔇 MUTED' : '🔊 SND';
}

function renderFeedbackForm(): void {
  const tr = tracks[activeIdx];
  const f = getFeedback(tr.title);
  const d = SONG_DOSSIERS[tr.title];

  songTitleEl.textContent = `${String(tr.idx + 1).padStart(2, '0')} · ${tr.title}`;
  songChipEl.textContent = `${tr.channel.toUpperCase()} • ${Math.round(tr.bpm)} BPM • ${tr.urlLen.toLocaleString()} ch`;

  bulletsEl.innerHTML = d
    ? `
      <li><span class="rv-blbl">ORIGIN</span><span>${d.origin}</span></li>
      <li><span class="rv-blbl">MUSIC DNA</span><span>${d.musicalDna}</span></li>
      <li><span class="rv-blbl">CURRENT</span><span>${d.currentVisual}</span></li>
    `
    : `<li><span class="rv-blbl">TRACK</span><span>${tr.title} (${tr.bpm} BPM)</span></li>`;

  engineGroupEl.querySelectorAll<HTMLButtonElement>('.rv-chip').forEach((b) => {
    b.classList.toggle('active', f.enginePick === b.dataset.pick);
  });
  vibeGroupEl.querySelectorAll<HTMLButtonElement>('.rv-chip').forEach((b) => {
    b.classList.toggle('active', f.vibeTags.includes(b.dataset.tag || ''));
  });

  if (f.pinnedPreset) {
    pinnedBoxEl.hidden = false;
    pinnedTextEl.textContent = `★ ${f.pinnedPreset}`;
  } else {
    pinnedBoxEl.hidden = true;
  }

  notesEl.value = f.notes;
  syncPinButton();
}

async function selectTrack(idx: number, autoStart = false): Promise<void> {
  activeIdx = Math.max(0, Math.min(tracks.length - 1, idx));
  const tr = tracks[activeIdx];
  listEl.querySelectorAll<HTMLButtonElement>('.rv-track-item').forEach((btn, i) => {
    btn.classList.toggle('active', i === activeIdx);
    if (i === activeIdx) btn.scrollIntoView({ block: 'nearest' });
  });

  const wasPlaying = engine.isPlaying;
  engine.pause();
  engine.loadCartridge(tr.cart, true);
  tr.cinemaState = createCinemaState();
  renderFeedbackForm();

  if (bc.isReady() && (previewMode === 'butterchurn' || previewMode === 'hybrid')) {
    const f = getFeedback(tr.title);
    if (f.pinnedPreset) {
      bc.loadPreset(f.pinnedPreset, 0.5);
      presetSelect.value = f.pinnedPreset;
      syncPinButton();
    } else {
      pickSuggestedPresetForTrack(tr, 0.5);
    }
  }

  if (wasPlaying || autoStart) {
    try {
      await engine.play(0);
    } catch {
      // autoplay blocked until first gesture
    }
  }
  syncTransportUi();
}

function buildDom(): void {
  const root = document.getElementById('reviewApp')!;
  root.innerHTML = `
    <div class="rv-shell">
      <header class="rv-hdr">
        <div class="rv-hdr-left">
          <span class="rv-brand">PM-06 // ART DIRECTION STUDIO</span>
          <span class="rv-progress-pill" data-r="progress">0 / 24 reviewed</span>
          <span class="rv-save-status" data-r="save-status">Loading...</span>
        </div>
        <div class="rv-hdr-right">
          <a class="rv-btn" href="./">← Main App</a>
          <button type="button" class="rv-btn rv-btn-primary" data-r="copy-brief">COPY BRIEF FOR AGENT</button>
          <button type="button" class="rv-btn" data-r="download">JSON</button>
        </div>
      </header>

      <div class="rv-body">
        <aside class="rv-list" data-r="list" aria-label="24 tracks"></aside>

        <section class="rv-stage-col">
          <div class="rv-mode-tabs" role="tablist">
            <button type="button" class="rv-mode-tab active" data-mode="cinema">URL CINEMA</button>
            <button type="button" class="rv-mode-tab" data-mode="butterchurn">BUTTERCHURN</button>
            <button type="button" class="rv-mode-tab" data-mode="hybrid">HYBRID</button>
          </div>

          <div class="rv-stage-wrap">
            <canvas class="rv-canvas" data-r="bc-canvas" style="display:none"></canvas>
            <canvas class="rv-canvas" data-r="cinema-canvas"></canvas>
            <div class="rv-bc-status" data-r="bc-status" hidden></div>
          </div>

          <div class="rv-transport">
            <div class="rv-tr-row">
              <button type="button" class="rv-btn rv-btn-primary" data-r="run">▶ RUN</button>
              <button type="button" class="rv-btn" data-r="restart" title="Restart from 0:00">↺ 0:00</button>
              <button type="button" class="rv-btn" data-r="mute">🔊 SND</button>
              <span class="rv-time" data-r="time">0:00 / 0:32</span>
            </div>
            <div class="rv-prog"><div class="rv-prog-fill" data-r="prog-fill"></div></div>
          </div>

          <div class="rv-bc-bar" data-r="bc-bar" hidden>
            <select class="rv-select" data-r="preset-select" aria-label="Butterchurn preset"></select>
            <div class="rv-bc-btns">
              <button type="button" class="rv-btn" data-r="bc-prev">◀ PREV</button>
              <button type="button" class="rv-btn" data-r="bc-next">NEXT ▶</button>
              <button type="button" class="rv-btn" data-r="bc-rand">🎲</button>
              <button type="button" class="rv-btn rv-btn-pin" data-r="bc-pin">★ PIN</button>
            </div>
            <div class="rv-mix-row" data-r="mix-row" hidden>
              <span>SHAPES</span>
              <input type="range" min="0" max="1" step="0.02" value="0.72" data-r="mix-slider" />
              <span data-r="mix-val">72%</span>
            </div>
          </div>
        </section>

        <main class="rv-editor">
          <div class="rv-song-hdr">
            <h1 class="rv-song-title" data-r="song-title"></h1>
            <span class="rv-song-chip" data-r="song-chip"></span>
          </div>

          <div class="rv-card">
            <div class="rv-kicker">WHAT WE KNOW ABOUT THIS SONG</div>
            <ul class="rv-bullets" data-r="bullets"></ul>
          </div>

          <div class="rv-card">
            <div class="rv-kicker">VISUAL DIRECTION PICK</div>
            <div class="rv-chip-group" data-r="engine-group">
              ${ENGINE_PICKS.map((p) => `<button type="button" class="rv-chip" data-pick="${p}">${p}</button>`).join('')}
            </div>
            <div class="rv-kicker" style="margin-top:4px">QUICK VIBE TAGS</div>
            <div class="rv-chip-group" data-r="vibe-group">
              ${VIBE_TAGS.map((t) => `<button type="button" class="rv-chip is-vibe" data-tag="${t}">${t}</button>`).join('')}
            </div>
            <div class="rv-pinned-box" data-r="pinned-box" hidden>
              <span data-r="pinned-text"></span>
              <button type="button" class="rv-btn" data-r="unpin" style="padding:3px 7px;font-size:9px">CLEAR</button>
            </div>
          </div>

          <div class="rv-card" style="flex:1">
            <div class="rv-kicker">YOUR ART DIRECTION, STORY &amp; IDEAS</div>
            <textarea class="rv-textarea" data-r="notes" placeholder="Describe the vibe, story beats, colors, motion, or Butterchurn blend you imagine for this track..."></textarea>
          </div>

          <div class="rv-foot">
            <button type="button" class="rv-btn" data-r="prev-song">← Prev Song</button>
            <span class="rv-save-status">Tip: Alt+↑ / Alt+↓ switches tracks without leaving this box</span>
            <button type="button" class="rv-btn rv-btn-primary" data-r="next-song">Next Song →</button>
          </div>
        </main>
      </div>
    </div>
    <div class="rv-toast" data-r="toast"></div>
  `;

  listEl = root.querySelector('[data-r="list"]')!;
  bcCanvas = root.querySelector('[data-r="bc-canvas"]')!;
  cinemaCanvas = root.querySelector('[data-r="cinema-canvas"]')!;
  cinemaCtx = cinemaCanvas.getContext('2d')!;
  bcStatusEl = root.querySelector('[data-r="bc-status"]')!;
  bcBarEl = root.querySelector('[data-r="bc-bar"]')!;
  mixRowEl = root.querySelector('[data-r="mix-row"]')!;
  presetSelect = root.querySelector('[data-r="preset-select"]')!;
  btnPin = root.querySelector('[data-r="bc-pin"]')!;
  btnRun = root.querySelector('[data-r="run"]')!;
  btnMute = root.querySelector('[data-r="mute"]')!;
  timeEl = root.querySelector('[data-r="time"]')!;
  progFillEl = root.querySelector('[data-r="prog-fill"]')!;
  progressPillEl = root.querySelector('[data-r="progress"]')!;
  saveStatusEl = root.querySelector('[data-r="save-status"]')!;
  songTitleEl = root.querySelector('[data-r="song-title"]')!;
  songChipEl = root.querySelector('[data-r="song-chip"]')!;
  bulletsEl = root.querySelector('[data-r="bullets"]')!;
  engineGroupEl = root.querySelector('[data-r="engine-group"]')!;
  vibeGroupEl = root.querySelector('[data-r="vibe-group"]')!;
  pinnedBoxEl = root.querySelector('[data-r="pinned-box"]')!;
  pinnedTextEl = root.querySelector('[data-r="pinned-text"]')!;
  notesEl = root.querySelector('[data-r="notes"]')!;
  toastEl = root.querySelector('[data-r="toast"]')!;

  listEl.innerHTML = tracks
    .map(
      (tr) => `
        <button type="button" class="rv-track-item" data-idx="${tr.idx}">
          <span class="rv-track-num">${String(tr.idx + 1).padStart(2, '0')}</span>
          <span style="min-width:0">
            <div class="rv-track-name">${tr.title}</div>
            <div class="rv-track-meta">${tr.channel.toUpperCase()} • ${Math.round(tr.bpm)} BPM</div>
          </span>
          <span class="rv-dot"></span>
        </button>
      `
    )
    .join('');

  // Bind events
  listEl.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.rv-track-item');
    if (btn) void selectTrack(Number(btn.dataset.idx), true);
  });

  root.querySelectorAll<HTMLButtonElement>('.rv-mode-tab').forEach((b) => {
    b.addEventListener('click', () => void setPreviewMode(b.dataset.mode as PreviewMode));
  });

  btnRun.addEventListener('click', async () => {
    await engine.unlock();
    if (engine.isPlaying) engine.pause();
    else await engine.play();
    if (previewMode === 'butterchurn' || previewMode === 'hybrid') {
      await ensureButterchurnReady();
    }
    syncTransportUi();
  });

  root.querySelector('[data-r="restart"]')!.addEventListener('click', async () => {
    await engine.unlock();
    engine.pause();
    await engine.play(0);
    tracks[activeIdx].cinemaState = createCinemaState();
    syncTransportUi();
  });

  btnMute.addEventListener('click', () => {
    engine.setMuted(!engine.isMuted);
    syncTransportUi();
  });

  presetSelect.addEventListener('change', () => {
    if (bc.loadPreset(presetSelect.value, 0.7)) {
      syncPinButton();
    }
  });

  const stepPreset = (delta: number) => {
    const names = bc.getPresetNames();
    if (!names.length) return;
    const cur = names.indexOf(bc.getActivePreset());
    const next = names[(cur + delta + names.length) % names.length];
    bc.loadPreset(next, 0.6);
    presetSelect.value = next;
    syncPinButton();
  };
  root.querySelector('[data-r="bc-prev"]')!.addEventListener('click', () => stepPreset(-1));
  root.querySelector('[data-r="bc-next"]')!.addEventListener('click', () => stepPreset(1));
  root.querySelector('[data-r="bc-rand"]')!.addEventListener('click', () => {
    const names = bc.getPresetNames();
    if (!names.length) return;
    const next = names[Math.floor(Math.random() * names.length)];
    bc.loadPreset(next, 0.6);
    presetSelect.value = next;
    syncPinButton();
  });

  btnPin.addEventListener('click', () => {
    const name = bc.getActivePreset();
    if (!name) return;
    const f = getFeedback(tracks[activeIdx].title);
    f.pinnedPreset = f.pinnedPreset === name ? undefined : name;
    renderFeedbackForm();
    scheduleSave();
    showToast(f.pinnedPreset ? `Pinned: ${name}` : 'Unpinned preset');
  });

  root.querySelector('[data-r="unpin"]')!.addEventListener('click', () => {
    getFeedback(tracks[activeIdx].title).pinnedPreset = undefined;
    renderFeedbackForm();
    scheduleSave();
  });

  const mixSlider = root.querySelector<HTMLInputElement>('[data-r="mix-slider"]')!;
  const mixVal = root.querySelector<HTMLElement>('[data-r="mix-val"]')!;
  mixSlider.addEventListener('input', () => {
    overlayOpacity = Number(mixSlider.value);
    mixVal.textContent = `${Math.round(overlayOpacity * 100)}%`;
  });

  engineGroupEl.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.rv-chip');
    if (!btn || !btn.dataset.pick) return;
    const f = getFeedback(tracks[activeIdx].title);
    f.enginePick = f.enginePick === btn.dataset.pick ? undefined : btn.dataset.pick;
    renderFeedbackForm();
    scheduleSave();
  });

  vibeGroupEl.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.rv-chip');
    if (!btn || !btn.dataset.tag) return;
    const tag = btn.dataset.tag;
    const f = getFeedback(tracks[activeIdx].title);
    const i = f.vibeTags.indexOf(tag);
    if (i >= 0) f.vibeTags.splice(i, 1);
    else f.vibeTags.push(tag);
    renderFeedbackForm();
    scheduleSave();
  });

  notesEl.addEventListener('input', () => {
    getFeedback(tracks[activeIdx].title).notes = notesEl.value;
    scheduleSave();
  });

  root.querySelector('[data-r="prev-song"]')!.addEventListener('click', () => void selectTrack(activeIdx - 1, true));
  root.querySelector('[data-r="next-song"]')!.addEventListener('click', () => void selectTrack(activeIdx + 1, true));

  root.querySelector('[data-r="copy-brief"]')!.addEventListener('click', async () => {
    const md = buildMarkdownBrief();
    try {
      await navigator.clipboard.writeText(md);
      showToast('Copied Art Direction Brief to clipboard!');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = md;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('Copied Art Direction Brief!');
    }
  });

  root.querySelector('[data-r="download"]')!.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'art_direction_feedback.json';
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('Downloaded art_direction_feedback.json');
  });

  window.addEventListener('keydown', (e) => {
    if (e.altKey && e.key === 'ArrowDown') {
      e.preventDefault();
      void selectTrack(activeIdx + 1, true);
    } else if (e.altKey && e.key === 'ArrowUp') {
      e.preventDefault();
      void selectTrack(activeIdx - 1, true);
    }
  });

  window.addEventListener('resize', () => {
    if (bc.isReady()) {
      const r = bcCanvas.getBoundingClientRect();
      bc.resize(r.width, r.height);
    }
  });
}

let lastMs = 0;
function frame(nowMs: number): void {
  requestAnimationFrame(frame);
  const dt = lastMs ? Math.min(0.05, (nowMs - lastMs) * 0.001) : 0.016;
  lastMs = nowMs;

  const tr = tracks[activeIdx];
  if (!tr) return;

  for (let v = 0; v < 4; v++) {
    engine.voiceEnergy[v] = Math.max(0, engine.voiceEnergy[v] - dt * 2.6);
    tr.rigInst.voiceEnergy[v] = engine.voiceEnergy[v];
  }

  const p = engine.getProgress();
  const dur = Math.max(0.5, p.duration);
  const t = engine.isPlaying ? p.time : (nowMs * 0.0007) % dur;
  const prog = engine.isPlaying ? p.progress : t / dur;
  progFillEl.style.width = `${(prog * 100).toFixed(2)}%`;
  timeEl.textContent = `${fmtTime(t)} / ${fmtTime(dur)}`;

  if ((previewMode === 'butterchurn' || previewMode === 'hybrid') && bc.isReady()) {
    bc.render();
  }

  if (previewMode === 'cinema' || previewMode === 'hybrid') {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = cinemaCanvas.getBoundingClientRect();
    const cssW = Math.max(1, rect.width);
    const cssH = Math.max(1, rect.height);
    const pxW = Math.floor(cssW * dpr);
    const pxH = Math.floor(cssH * dpr);
    if (cinemaCanvas.width !== pxW || cinemaCanvas.height !== pxH) {
      cinemaCanvas.width = pxW;
      cinemaCanvas.height = pxH;
    }

    const actColors = getInterpolatedActColors(tr.cart, t, dur);
    const ve = tr.rigInst.voiceEnergy;
    const maxE = Math.max(ve[0], ve[1], ve[2], ve[3]);
    const patInfo = engine.getCurrentPatternInfo();
    const noteNorm = Math.max(0, Math.min(1, (patInfo.lastMelodyMidi - 36) / 48));

    cinemaCtx.save();
    cinemaCtx.scale(dpr, dpr);
    cinemaCtx.clearRect(0, 0, cssW, cssH);

    if (previewMode === 'cinema') {
      sharedWebGL.renderTo2D(cinemaCtx, cssW, cssH, dpr, tr.cart.g, {
        time: t,
        beat: t * (engine.getEffectiveBpm() / 60),
        prog,
        act: actColors.actIndex,
        energy: maxE,
        v0: ve[0],
        v1: ve[1],
        v2: ve[2],
        v3: ve[3],
        k0: 0.55,
        k1: 0.5,
        k2: 0.5,
        k3: 0.5,
        pat: patInfo.patIdx,
        vel: maxE,
        note: noteNorm,
        mirror: 0,
        c1: actColors.c1,
        c2: actColors.c2,
        c3: actColors.c3
      });
    } else {
      cinemaCtx.globalAlpha = overlayOpacity;
    }

    if (tr.cart.mv && tr.cart.mv.length > 0) {
      renderCinema2D(
        cinemaCtx,
        cssW,
        cssH,
        t,
        dt,
        dur,
        engine.getEffectiveBpm(),
        tr.cart,
        actColors,
        ve,
        tr.cinemaState,
        false,
        { patIdx: patInfo.patIdx, vel: maxE, noteNorm }
      );
    }
    cinemaCtx.restore();
  }
}

async function boot(): Promise<void> {
  for (let i = 0; i < PRESET_ENTRIES.length; i++) {
    const e = PRESET_ENTRIES[i];
    const hash = await encodeV1(e.cart);
    const extracted = engine.getExtracted();
    tracks.push({
      idx: i,
      channel: e.channel,
      title: e.cart.t,
      bpm: e.cart.bpm,
      urlLen: hash.length,
      cart: e.cart,
      rigInst: createRigInstance(e.cart, extracted),
      cinemaState: createCinemaState()
    });
  }

  engine.setCallbacks({
    onNoteEvent: ({ voice }) => {
      engine.voiceEnergy[voice] = 1.0;
    }
  });

  buildDom();
  await loadFeedbackStore();
  updateProgressBadge();
  await selectTrack(0, false);
  requestAnimationFrame(frame);
}

void boot();
