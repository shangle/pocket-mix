import type { Cartridge, ExtractedSong, GolfStats } from '../types/cartridge';
import { POCKET_CAP_CHARS } from '../types/cartridge';
import { MIXTAPE_CHANNELS, type MixChannelId } from '../cartridges/presets';
import { escapeHtml } from '../codec/cartridgeCodec';
import { extractNotesFromCartridge, ZzfxmEngine } from '../audio/zzfxmEngine';
import { createRigInstance, getInterpolatedActColors, renderGenericRig2D, type RigInstance } from '../visual/rigRenderer';
import { createCinemaState, renderCinema2D, type CinemaState } from '../visual/cinemaRenderer';
import { sharedWebGL } from '../visual/webglRunner';

export interface ViewerTrack {
  id: number;
  channel: Exclude<MixChannelId, 'all'> | 'custom';
  hash: string;
  cart: Cartridge;
  extracted: ExtractedSong;
  rigInst: RigInstance;
  cinemaState: CinemaState;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  stats: GolfStats;
  slide: HTMLElement;
  overlay: HTMLElement;
  playLabelEl: HTMLElement;
  flash: HTMLElement;
  flashIcon: SVGElement;
  muteIcon: SVGElement;
  progFill: HTMLElement;
  titleEl: HTMLElement;
  subEl: HTMLElement;
  cntEl: HTMLElement;
}

export interface ViewerCallbacks {
  onPlayThisRig: (trackId: number) => void;
  onInspectQr: (trackId: number) => void;
  onOpenGuide: () => void;
}

const DECK_ICON_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="7" height="7" rx="1.5"/><rect x="14" y="4" width="7" height="4" rx="1.2"/><rect x="14" y="10" width="7" height="4" rx="1.2"/><rect x="3" y="13" width="4" height="7" rx="1.2"/><rect x="9" y="13" width="3" height="7" rx="1.2"/><rect x="14" y="16" width="7" height="4" rx="1.2"/></svg>`;
const QR_ICON_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v6H4V4zm2 2v2h2V6H6zm8-2h6v6h-6V4zm2 2v2h2V6h-2zM4 14h6v6H4v-6zm2 2v2h2v-2H6zm8-1h2v2h-2v-2zm2 2h2v3h-2v-3zm2-2h2v2h-2v-2zm0 3h2v2h-2v-2zm-4 1h2v1h-2v-1z"/></svg>`;
const SHUFFLE_ICON_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>`;
const GUIDE_ICON_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 5 0c0 1.6-2.5 2-2.5 3.5"/><circle cx="12" cy="16.5" r="0.8" fill="currentColor" stroke="none"/></svg>`;

/**
 * Full-screen mobile-first vertical signal feed (zero-server, icon-only floating HUD).
 * - On phones (<= 680px): 100% edge-to-edge full-bleed visuals with floating translucent icons!
 * - On desktop (> 680px): centered 9:16 monolith floating on a dark cutting-mat desk.
 */
export class ViewerFeed {
  private root: HTMLElement;
  private scroller: HTMLElement;
  private navDots: HTMLElement;
  private navCounter: HTMLElement;
  private btnPrev: HTMLButtonElement;
  private btnNext: HTMLButtonElement;
  private channelBar: HTMLElement;

  public tracks: ViewerTrack[] = [];
  private visibleTracks: ViewerTrack[] = [];
  public activeChannel: MixChannelId = 'all';
  public activeIndex = 0;

  private nextTrackId = 0;
  private audioUnlocked = false;
  private engine: ZzfxmEngine;
  private callbacks: ViewerCallbacks;
  private wheelLock = false;
  private wheelResetTimer: number | null = null;
  private progScrollLockUntil = 0;

  constructor(root: HTMLElement, engine: ZzfxmEngine, callbacks: ViewerCallbacks) {
    this.root = root;
    this.engine = engine;
    this.callbacks = callbacks;

    const channelBtns = MIXTAPE_CHANNELS.map(
      (ch) =>
        `<button type="button" class="ch-pill ${ch.id === 'all' ? 'active' : ''}" data-ch="${ch.id}">${ch.label}</button>`
    ).join('');

    this.root.innerHTML = `
      <div class="desk-brand">
        <span class="desk-brand-led"></span>
        <span class="desk-brand-txt">PM-06</span>
        <span class="desk-brand-sub">FREE SIGNAL</span>
      </div>
      <nav class="channel-bar" data-role="channel-bar" aria-label="Signal Channels">
        ${channelBtns}
      </nav>
      <div class="mixtape-scroller" data-role="scroller" aria-label="Pocket Mix Vertical Signal Feed"></div>
      <aside class="nav-rail" aria-label="Track Navigation">
        <button data-role="prev" class="nav-arrow" type="button" title="Previous Broadcast">&#9650;</button>
        <div data-role="counter" class="nav-counter">01/01</div>
        <div data-role="dots" class="nav-dots"></div>
        <button data-role="next" class="nav-arrow" type="button" title="Next Broadcast">&#9660;</button>
      </aside>
    `;

    this.channelBar = this.root.querySelector('[data-role="channel-bar"]')!;
    this.scroller = this.root.querySelector('[data-role="scroller"]')!;
    this.navDots = this.root.querySelector('[data-role="dots"]')!;
    this.navCounter = this.root.querySelector('[data-role="counter"]')!;
    this.btnPrev = this.root.querySelector('[data-role="prev"]')!;
    this.btnNext = this.root.querySelector('[data-role="next"]')!;

    this.bindEvents();
  }

  public getTrackById(id: number): ViewerTrack | undefined {
    return this.tracks.find((t) => t.id === id);
  }

  public getActiveTrack(): ViewerTrack | undefined {
    return this.visibleTracks[this.activeIndex];
  }

  public addTrack(
    cart: Cartridge,
    hash: string,
    stats: GolfStats,
    channel: Exclude<MixChannelId, 'all'> | 'custom' = 'custom',
    refreshDom = true
  ): number {
    const id = this.nextTrackId++;
    const extracted = extractNotesFromCartridge(cart);
    const rigInst = createRigInstance(cart, extracted);
    const cinemaState = createCinemaState();
    const skin = cart.skin ?? 0;

    const slide = document.createElement('section');
    slide.className = 'slide';
    slide.dataset.skin = String(skin);
    slide.innerHTML = `
      <div class="phone-column">
        <div class="stage-bezel">
          <div class="stage-frame">
            <canvas class="stage-canvas single-layer"></canvas>
            <div class="stage-scrim" aria-hidden="true"></div>

            <div class="play-overlay ${this.audioUnlocked ? 'hidden' : ''}">
              <div class="attract-chip">FREE SIGNAL • ${channel.toUpperCase()}</div>
              <div class="play-circle" aria-hidden="true">
                <svg class="play-triangle" viewBox="0 0 24 24">
                  <path d="M6 4.75a1.25 1.25 0 0 1 1.9-.1l12.2 7.25a1.25 1.25 0 0 1 0 2.15L7.9 21.3A1.25 1.25 0 0 1 6 20.25V4.75z"/>
                </svg>
              </div>
              <div class="play-label">${escapeHtml(cart.t)}</div>
              <div class="attract-cta">TAP TO TUNE IN</div>
            </div>

            <div class="tap-flash" aria-hidden="true"><svg viewBox="0 0 24 24"></svg></div>

            <!-- Floating Right-Edge Icon-Only Action Rail -->
            <div class="slide-icon-rail">
              <button class="rail-icon-btn is-primary" data-act="play" type="button" aria-label="Open 6x4 instrument deck" title="Play & Remix on PM-06 Deck">
                ${DECK_ICON_SVG}
                <span>DECK</span>
              </button>
              <button class="rail-icon-btn" data-act="qr" type="button" aria-label="Flip for QR share" title="Share QR / Link">
                ${QR_ICON_SVG}
                <span>QR</span>
              </button>
              <button class="rail-icon-btn" data-act="shuffle" type="button" aria-label="Shuffle mix" title="Shuffle broadcasts">
                ${SHUFFLE_ICON_SVG}
                <span>MIX</span>
              </button>
              <button class="rail-icon-btn" data-act="mute" type="button" aria-label="Toggle mute" title="Mute / Unmute">
                <svg class="mute-svg" viewBox="0 0 24 24"></svg>
                <span>SND</span>
              </button>
              <button class="rail-icon-btn" data-act="guide" type="button" aria-label="Open tutorial guide" title="Field Boot Guide">
                ${GUIDE_ICON_SVG}
                <span>HELP</span>
              </button>
            </div>

            <!-- Minimal Floating Bottom-Left Broadcast HUD -->
            <div class="slide-hud-bottom">
              <div class="hud-title">${escapeHtml(cart.t)}</div>
              <div class="hud-meta">
                <span class="hud-chip">${channel.toUpperCase()}</span>
                <span class="hud-sub ${stats.totalChars > POCKET_CAP_CHARS ? 'over' : ''}">${Math.round(cart.bpm)} BPM • ${stats.totalChars.toLocaleString()} ch</span>
                <span class="hud-cnt">01/01</span>
              </div>
            </div>

            <div class="progress-track"><div class="progress-fill"></div></div>
          </div>
        </div>
      </div>
    `;

    const stage = slide.querySelector<HTMLElement>('.stage-frame')!;
    const canvas = slide.querySelector<HTMLCanvasElement>('.stage-canvas')!;
    const ctx = canvas.getContext('2d')!;

    const track: ViewerTrack = {
      id,
      channel,
      hash,
      cart,
      extracted,
      rigInst,
      cinemaState,
      canvas,
      ctx,
      stats,
      slide,
      overlay: slide.querySelector('.play-overlay')!,
      playLabelEl: slide.querySelector('.play-label')!,
      flash: slide.querySelector('.tap-flash')!,
      flashIcon: slide.querySelector('.tap-flash svg')!,
      muteIcon: slide.querySelector('.mute-svg')!,
      progFill: slide.querySelector('.progress-fill')!,
      titleEl: slide.querySelector('.hud-title')!,
      subEl: slide.querySelector('.hud-sub')!,
      cntEl: slide.querySelector('.hud-cnt')!
    };
    this.tracks.push(track);

    stage.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).closest('.slide-icon-rail')) return;
      this.engine.unlock().catch(() => {});
      const vIdx = this.visibleTracks.indexOf(track);
      if (vIdx >= 0) {
        this.activeIndex = vIdx;
        this.updateNav();
      }
      if (!this.audioUnlocked) {
        this.markAudioUnlocked();
        this.engine.loadCartridge(track.cart, true);
        this.engine.play(0);
        return;
      }
      if (this.engine.isPlaying) {
        this.engine.pause();
        this.flashIcon(track, false);
      } else {
        const same = this.engine.isSameCartridge(track.cart);
        this.engine.loadCartridge(track.cart, !same);
        this.engine.play(same ? undefined : 0);
        this.flashIcon(track, true);
      }
    });

    slide.querySelector('[data-act="mute"]')!.addEventListener('click', (e) => {
      e.stopPropagation();
      this.engine.unlock().catch(() => {});
      this.engine.setMuted(!this.engine.isMuted);
      this.updateMuteIcons();
    });

    slide.querySelector('[data-act="shuffle"]')!.addEventListener('click', (e) => {
      e.stopPropagation();
      this.engine.unlock().catch(() => {});
      this.engine.foley.playSnapLock();
      this.shuffleActiveMix();
    });

    slide.querySelector('[data-act="guide"]')!.addEventListener('click', (e) => {
      e.stopPropagation();
      this.engine.foley.playKeyClick(false);
      this.callbacks.onOpenGuide();
    });

    slide.querySelector('[data-act="play"]')!.addEventListener('click', (e) => {
      e.stopPropagation();
      this.engine.unlock().catch(() => {});
      const vIdx = this.visibleTracks.indexOf(track);
      if (vIdx >= 0) this.activeIndex = vIdx;
      this.markAudioUnlocked();
      this.callbacks.onPlayThisRig(track.id);
    });

    slide.querySelector('[data-act="qr"]')!.addEventListener('click', (e) => {
      e.stopPropagation();
      this.engine.unlock().catch(() => {});
      const vIdx = this.visibleTracks.indexOf(track);
      if (vIdx >= 0) this.activeIndex = vIdx;
      this.markAudioUnlocked();
      this.callbacks.onInspectQr(track.id);
    });

    if (refreshDom) {
      this.rebuildVisibleSlides(false);
    }
    this.updateMuteIcons();
    return id;
  }

  public setChannel(ch: MixChannelId, autoPlayFirst = false): void {
    this.activeChannel = ch;
    this.channelBar.querySelectorAll<HTMLButtonElement>('[data-ch]').forEach((b) => {
      b.classList.toggle('active', b.dataset.ch === ch);
    });
    this.rebuildVisibleSlides(true);
    if (autoPlayFirst && this.audioUnlocked && this.visibleTracks[0] && !document.body.classList.contains('mode-play')) {
      this.engine.pause();
      this.engine.loadCartridge(this.visibleTracks[0].cart, true);
      this.engine.play(0);
    }
  }

  public shuffleActiveMix(): void {
    if (this.visibleTracks.length < 2) return;
    for (let i = this.visibleTracks.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = this.visibleTracks[i];
      this.visibleTracks[i] = this.visibleTracks[j];
      this.visibleTracks[j] = tmp;
    }
    this.mountVisibleOrder(true);
    if (this.audioUnlocked && this.visibleTracks[0] && !document.body.classList.contains('mode-play')) {
      this.engine.pause();
      this.engine.loadCartridge(this.visibleTracks[0].cart, true);
      this.engine.play(0);
    }
  }

  public rebuildVisibleSlides(resetScroll = true): void {
    if (this.activeChannel === 'all') {
      this.visibleTracks = this.tracks.slice();
    } else {
      this.visibleTracks = this.tracks.filter((t) => t.channel === this.activeChannel);
    }
    this.mountVisibleOrder(resetScroll);
  }

  private mountVisibleOrder(resetScroll: boolean): void {
    const frag = document.createDocumentFragment();
    for (const tr of this.visibleTracks) {
      frag.appendChild(tr.slide);
    }
    this.scroller.innerHTML = '';
    this.scroller.appendChild(frag);
    if (resetScroll) {
      this.progScrollLockUntil = performance.now() + 260;
      this.scroller.scrollTop = 0;
      this.activeIndex = 0;
    } else if (this.activeIndex >= this.visibleTracks.length) {
      this.activeIndex = Math.max(0, this.visibleTracks.length - 1);
    }
    this.updateNav();
  }

  public markAudioUnlocked(): void {
    this.audioUnlocked = true;
    this.tracks.forEach((t) => t.overlay.classList.add('hidden'));
  }

  public syncTrackById(id: number, cart: Cartridge, hash: string, stats: GolfStats): void {
    const tr = this.getTrackById(id);
    if (!tr) return;
    tr.cart = cart;
    tr.hash = hash;
    tr.stats = stats;
    tr.slide.dataset.skin = String(cart.skin ?? 0);
    tr.extracted = extractNotesFromCartridge(cart);
    tr.rigInst = createRigInstance(cart, tr.extracted);
    tr.cinemaState = createCinemaState();
    tr.titleEl.textContent = cart.t;
    tr.playLabelEl.textContent = cart.t;
    tr.subEl.textContent = `${Math.round(cart.bpm)} BPM • ${stats.totalChars.toLocaleString()} ch`;
    tr.subEl.classList.toggle('over', stats.totalChars > POCKET_CAP_CHARS);
  }

  private syncAudioToVisibleIndex(idx: number): void {
    if (!this.audioUnlocked || document.body.classList.contains('mode-play')) return;
    const tr = this.visibleTracks[idx];
    if (!tr) return;
    if (!this.engine.isSameCartridge(tr.cart) || !this.engine.isPlaying) {
      this.engine.pause();
      this.engine.loadCartridge(tr.cart, true);
      void this.engine.play(0);
    }
  }

  public scrollToTrackId(trackId: number, instant = false): void {
    let idx = this.visibleTracks.findIndex((t) => t.id === trackId);
    if (idx === -1) {
      this.setChannel('all', false);
      idx = this.visibleTracks.findIndex((t) => t.id === trackId);
    }
    if (idx >= 0) this.scrollToVisibleIndex(idx, instant, false);
  }

  public scrollToVisibleIndex(idx: number, instant = false, syncAudio = true): void {
    if (!this.visibleTracks.length) return;
    const clamped = Math.max(0, Math.min(this.visibleTracks.length - 1, idx));
    const slide = this.visibleTracks[clamped]?.slide;
    if (!slide) return;
    if (instant) {
      this.progScrollLockUntil = performance.now() + 260;
      this.scroller.scrollTop = clamped * (this.scroller.clientHeight || window.innerHeight);
      this.activeIndex = clamped;
      this.updateNav();
    } else {
      this.progScrollLockUntil = performance.now() + 700;
      this.activeIndex = clamped;
      this.updateNav();
      slide.scrollIntoView({ behavior: 'smooth' });
    }
    if (syncAudio) {
      this.syncAudioToVisibleIndex(clamped);
    }
  }

  private flashIcon(tr: ViewerTrack, playing: boolean): void {
    tr.flashIcon.innerHTML = playing
      ? '<path d="M8 5v14l11-7z"/>'
      : '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>';
    tr.flash.classList.add('show');
    window.setTimeout(() => tr.flash.classList.remove('show'), 420);
  }

  public updateMuteIcons(): void {
    const svg = this.engine.isMuted
      ? `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"></polygon><line x1="22" y1="9" x2="16" y2="15" stroke="currentColor" stroke-width="2" stroke-linecap="round"></line><line x1="16" y1="9" x2="22" y2="15" stroke="currentColor" stroke-width="2" stroke-linecap="round"></line>`
      : `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"></polygon><path d="M15.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path><path d="M19 5a10 10 0 0 1 0 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path>`;
    this.tracks.forEach((tr) => (tr.muteIcon.innerHTML = svg));
  }

  private updateNav(): void {
    const total = this.visibleTracks.length;
    const pad = (n: number) => String(n).padStart(2, '0');
    this.navCounter.textContent = total > 0 ? `${pad(this.activeIndex + 1)}/${pad(total)}` : '00/00';
    this.visibleTracks.forEach((tr, i) => {
      tr.cntEl.textContent = `${pad(i + 1)}/${pad(total)}`;
    });

    const maxDots = 7;
    let start = Math.max(0, this.activeIndex - Math.floor(maxDots / 2));
    let end = Math.min(total, start + maxDots);
    if (end - start < maxDots) start = Math.max(0, end - maxDots);

    this.navDots.innerHTML = '';
    for (let i = start; i < end; i++) {
      const tr = this.visibleTracks[i];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'nav-dot' + (i === this.activeIndex ? ' active' : '');
      b.title = tr.cart.t;
      b.onclick = () => this.scrollToVisibleIndex(i);
      this.navDots.appendChild(b);
    }
    this.btnPrev.disabled = this.activeIndex <= 0;
    this.btnNext.disabled = this.activeIndex >= total - 1;
  }

  private bindEvents(): void {
    this.channelBar.querySelectorAll<HTMLButtonElement>('[data-ch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.engine.unlock().catch(() => {});
        this.engine.foley.playToggleClack(true);
        this.setChannel(btn.dataset.ch as MixChannelId, true);
      });
    });

    let scrollTimer: number | null = null;
    const onScrollSettled = () => {
      if (performance.now() < this.progScrollLockUntil) return;
      const h = this.scroller.clientHeight || 1;
      const idx = Math.round(this.scroller.scrollTop / h);
      if (idx >= 0 && idx < this.visibleTracks.length) {
        if (idx !== this.activeIndex) {
          this.activeIndex = idx;
          this.updateNav();
        }
        this.syncAudioToVisibleIndex(idx);
      }
    };
    this.scroller.addEventListener(
      'scroll',
      () => {
        if (scrollTimer !== null) clearTimeout(scrollTimer);
        scrollTimer = window.setTimeout(onScrollSettled, 90);
      },
      { passive: true }
    );
    this.scroller.addEventListener('scrollend', onScrollSettled, { passive: true });

    this.scroller.addEventListener(
      'wheel',
      (e) => {
        if (document.body.classList.contains('mode-play')) return;
        if (Math.abs(e.deltaY) < 16) return;
        e.preventDefault();
        if (this.wheelResetTimer !== null) clearTimeout(this.wheelResetTimer);
        this.wheelResetTimer = window.setTimeout(() => {
          this.wheelLock = false;
        }, 160);
        if (this.wheelLock) return;
        this.wheelLock = true;
        this.scrollToVisibleIndex(this.activeIndex + (e.deltaY > 0 ? 1 : -1));
      },
      { passive: false }
    );

    this.btnPrev.onclick = () => this.scrollToVisibleIndex(this.activeIndex - 1);
    this.btnNext.onclick = () => this.scrollToVisibleIndex(this.activeIndex + 1);

    window.addEventListener('keydown', (e) => {
      if (document.body.classList.contains('mode-play')) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        this.scrollToVisibleIndex(this.activeIndex + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        this.scrollToVisibleIndex(this.activeIndex - 1);
      }
    });
  }

  public renderFrame(nowMs: number, dt: number): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (let i = 0; i < this.visibleTracks.length; i++) {
      if (Math.abs(i - this.activeIndex) > 1) continue;
      const tr = this.visibleTracks[i];
      const stage = tr.canvas.parentElement;
      if (!stage) continue;
      const cssW = stage.clientWidth;
      const cssH = stage.clientHeight;
      if (!cssW || !cssH) continue;

      const pxW = Math.floor(cssW * dpr);
      const pxH = Math.floor(cssH * dpr);
      if (tr.canvas.width !== pxW || tr.canvas.height !== pxH) {
        tr.canvas.width = pxW;
        tr.canvas.height = pxH;
      }

      const activePlaying = i === this.activeIndex && this.engine.isPlaying;
      const progInfo = activePlaying ? this.engine.getProgress() : null;
      const t = progInfo ? progInfo.time : (nowMs * 0.00065) % Math.max(1, tr.extracted.duration);
      const prog = progInfo ? progInfo.progress : t / Math.max(1, tr.extracted.duration);

      if (i === this.activeIndex) {
        tr.progFill.style.width = (prog * 100).toFixed(2) + '%';
      }

      const actColors = getInterpolatedActColors(tr.cart, t, tr.extracted.duration);
      const ve = tr.rigInst.voiceEnergy;
      const maxE = Math.max(ve[0], ve[1], ve[2], ve[3]);
      const seqLen = Math.max(1, tr.cart.s.length);
      const patIdx = tr.cart.s[Math.min(seqLen - 1, Math.floor(prog * seqLen))] ?? 0;
      const noteNorm = ((tr.rigInst.voicePitchMaps[0]?.[Math.floor(prog * 16) % Math.max(1, tr.rigInst.voicePitchMaps[0]?.length || 1)] ?? 60) - 36) / 48;

      tr.ctx.save();
      tr.ctx.scale(dpr, dpr);
      sharedWebGL.renderTo2D(tr.ctx, cssW, cssH, dpr, tr.cart.g, {
        time: t,
        beat: t * (tr.cart.bpm / 60),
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
        pat: patIdx,
        vel: maxE,
        note: Math.max(0, Math.min(1, noteNorm)),
        mirror: 0,
        c1: actColors.c1,
        c2: actColors.c2,
        c3: actColors.c3
      });

      if (tr.cart.mv && tr.cart.mv.length > 0) {
        renderCinema2D(
          tr.ctx,
          cssW,
          cssH,
          t,
          dt,
          tr.extracted.duration,
          tr.cart.bpm,
          tr.cart,
          actColors,
          ve,
          tr.cinemaState,
          false,
          { patIdx, vel: maxE, noteNorm: Math.max(0, Math.min(1, noteNorm)) }
        );
      }

      renderGenericRig2D(tr.ctx, cssW, cssH, t, dt, tr.rigInst, tr.extracted, actColors, {
        isIdle: false,
        externalTriggers: activePlaying,
        glowBoost: 0.55,
        clearFirst: false,
        showCombo: false
      });
      tr.ctx.restore();
    }
  }
}
