import type { Cartridge, ExtractedSong, GolfStats } from '../types/cartridge';
import { POCKET_CAP_CHARS } from '../types/cartridge';
import { MIXTAPE_CHANNELS, type MixChannelId } from '../cartridges/presets';
import { escapeHtml } from '../codec/cartridgeCodec';
import { extractNotesFromCartridge, ZzfxmEngine } from '../audio/zzfxmEngine';
import { createRigInstance, getInterpolatedActColors, renderGenericRig2D, type RigInstance } from '../visual/rigRenderer';
import { sharedWebGL } from '../visual/webglRunner';

export interface ViewerTrack {
  id: number;
  channel: Exclude<MixChannelId, 'all'> | 'custom';
  hash: string;
  cart: Cartridge;
  extracted: ExtractedSong;
  rigInst: RigInstance;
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
}

export interface ViewerCallbacks {
  onPlayThisRig: (trackId: number) => void;
  onInspectQr: (trackId: number) => void;
}

/**
 * Zero-server TikTok-style vertical 9:16 Mixtape Viewer Feed.
 * - Supports 24+ unique cartridges with curated Mixtape Channels (ALL, VIRAL, ARCADE, CHILL, REMIX) + Shuffle
 * - Windowed nav rail (01/24 counter + up to 7 dots) so large libraries stay sleek on phones
 * - Single shared offscreen WebGL context blitted onto each visible slide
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
  public activeIndex = 0; // Index inside `visibleTracks`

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
        <span class="desk-brand-sub">POCKET MIX</span>
      </div>
      <nav class="channel-bar" data-role="channel-bar" aria-label="Mixtape Channels">
        ${channelBtns}
        <button type="button" class="ch-pill ch-shuffle" data-role="shuffle" title="Shuffle active mix">🎲 MIX</button>
      </nav>
      <div class="mixtape-scroller" data-role="scroller" aria-label="Pocket Mix Vertical Mixtape Feed"></div>
      <aside class="nav-rail" aria-label="Track Navigation">
        <button data-role="prev" class="nav-arrow" type="button" title="Previous Track">&#9650;</button>
        <div data-role="counter" class="nav-counter">01/01</div>
        <div data-role="dots" class="nav-dots"></div>
        <button data-role="next" class="nav-arrow" type="button" title="Next Track">&#9660;</button>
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
    const skin = cart.skin ?? 0;

    const slide = document.createElement('section');
    slide.className = 'slide';
    slide.dataset.skin = String(skin);
    slide.innerHTML = `
      <div class="phone-column">
        <div class="stage-bezel">
          <span class="torx torx-tl"></span><span class="torx torx-tr"></span>
          <span class="torx torx-bl"></span><span class="torx torx-br"></span>
          <div class="stage-frame">
            <canvas class="stage-canvas single-layer"></canvas>
            <div class="play-overlay ${this.audioUnlocked ? 'hidden' : ''}">
              <div class="attract-chip">PM-06 • ${channel.toUpperCase()}</div>
              <div class="play-circle" aria-hidden="true">
                <svg class="play-triangle" viewBox="0 0 24 24">
                  <path d="M6 4.75a1.25 1.25 0 0 1 1.9-.1l12.2 7.25a1.25 1.25 0 0 1 0 2.15L7.9 21.3A1.25 1.25 0 0 1 6 20.25V4.75z"/>
                </svg>
              </div>
              <div class="play-label">${escapeHtml(cart.t)}</div>
              <div class="attract-cta">TAP TO DROP BEAT</div>
              <div class="swipe-cue">SWIPE ▲▼ TO EXPLORE</div>
            </div>
            <div class="tap-flash" aria-hidden="true"><svg viewBox="0 0 24 24"></svg></div>
            <button class="mute-btn" type="button" aria-label="Toggle mute"><svg viewBox="0 0 24 24"></svg></button>
            <div class="progress-track"><div class="progress-fill"></div></div>
          </div>
        </div>
        <div class="meta-pill">
          <div class="meta-info">
            <span class="meta-title">${escapeHtml(cart.t)}</span>
            <span class="meta-sub ${stats.totalChars > POCKET_CAP_CHARS ? 'over' : ''}">${Math.round(cart.bpm)} BPM • ${stats.totalChars.toLocaleString()} ch</span>
          </div>
          <div class="meta-actions">
            <button class="pill-btn pill-btn-play" data-act="play" type="button">JAM / REMIX</button>
            <button class="pill-btn pill-btn-qr" data-act="qr" type="button">FLIP / SHARE</button>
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
      canvas,
      ctx,
      stats,
      slide,
      overlay: slide.querySelector('.play-overlay')!,
      playLabelEl: slide.querySelector('.play-label')!,
      flash: slide.querySelector('.tap-flash')!,
      flashIcon: slide.querySelector('.tap-flash svg')!,
      muteIcon: slide.querySelector('.mute-btn svg')!,
      progFill: slide.querySelector('.progress-fill')!,
      titleEl: slide.querySelector('.meta-title')!,
      subEl: slide.querySelector('.meta-sub')!
    };
    this.tracks.push(track);

    stage.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).closest('.mute-btn')) return;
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

    slide.querySelector('.mute-btn')!.addEventListener('click', (e) => {
      e.stopPropagation();
      this.engine.unlock().catch(() => {});
      this.engine.setMuted(!this.engine.isMuted);
      this.updateMuteIcons();
    });

    slide.querySelector('[data-act="play"]')!.addEventListener('click', () => {
      this.engine.unlock().catch(() => {});
      const vIdx = this.visibleTracks.indexOf(track);
      if (vIdx >= 0) this.activeIndex = vIdx;
      this.markAudioUnlocked();
      this.callbacks.onPlayThisRig(track.id);
    });

    slide.querySelector('[data-act="qr"]')!.addEventListener('click', () => {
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
    // Fisher-Yates shuffle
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
    tr.titleEl.textContent = cart.t;
    tr.playLabelEl.textContent = cart.t;
    tr.subEl.textContent = `${Math.round(cart.bpm)} BPM • ${stats.totalChars.toLocaleString()} ch`;
    tr.subEl.classList.toggle('over', stats.totalChars > POCKET_CAP_CHARS);
  }

  public scrollToTrackId(trackId: number, instant = false): void {
    let idx = this.visibleTracks.findIndex((t) => t.id === trackId);
    if (idx === -1) {
      this.setChannel('all', false);
      idx = this.visibleTracks.findIndex((t) => t.id === trackId);
    }
    if (idx >= 0) this.scrollToVisibleIndex(idx, instant);
  }

  public scrollToVisibleIndex(idx: number, instant = false): void {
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
      ? `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="#fff" stroke="none"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line>`
      : `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="#fff" stroke="none"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>`;
    this.tracks.forEach((tr) => (tr.muteIcon.innerHTML = svg));
  }

  private updateNav(): void {
    const total = this.visibleTracks.length;
    const pad = (n: number) => String(n).padStart(2, '0');
    this.navCounter.textContent = total > 0 ? `${pad(this.activeIndex + 1)}/${pad(total)}` : '00/00';

    // Windowed dot rail (max 7 dots so 24+ tracks look crisp & sleek!)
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

    this.channelBar.querySelector('[data-role="shuffle"]')!.addEventListener('click', () => {
      this.engine.unlock().catch(() => {});
      this.engine.foley.playSnapLock();
      this.shuffleActiveMix();
    });

    let scrollTimer: number | null = null;
    this.scroller.addEventListener(
      'scroll',
      () => {
        if (scrollTimer !== null) clearTimeout(scrollTimer);
        scrollTimer = window.setTimeout(() => {
          if (performance.now() < this.progScrollLockUntil) return;
          const h = this.scroller.clientHeight || 1;
          const idx = Math.round(this.scroller.scrollTop / h);
          if (idx !== this.activeIndex && idx >= 0 && idx < this.visibleTracks.length) {
            this.activeIndex = idx;
            this.updateNav();
            if (this.audioUnlocked && !document.body.classList.contains('mode-play')) {
              this.engine.pause();
              this.engine.loadCartridge(this.visibleTracks[idx].cart, true);
              this.engine.play(0);
            }
          }
        }, 90);
      },
      { passive: true }
    );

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

      tr.ctx.save();
      tr.ctx.scale(dpr, dpr);
      sharedWebGL.renderTo2D(tr.ctx, cssW, cssH, dpr, tr.cart.g, {
        time: t,
        beat: t * (tr.cart.bpm / 60),
        prog,
        act: actColors.actIndex,
        energy: Math.max(ve[0], ve[1], ve[2], ve[3]),
        v0: ve[0],
        v1: ve[1],
        v2: ve[2],
        v3: ve[3],
        k0: 0.55,
        k1: 0.5,
        k2: 0.5,
        k3: 0.5,
        mirror: 0,
        c1: actColors.c1,
        c2: actColors.c2,
        c3: actColors.c3
      });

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
