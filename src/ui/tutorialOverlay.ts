export interface TutorialCallbacks {
  openFeed: () => void;
  openPlayDeck: () => void;
  setBuildMode: (on: boolean) => void;
  setFlipped: (flipped: boolean) => void;
  setExpanded: (on: boolean) => void;
  onFinish?: () => void;
}

interface TutStep {
  code: string;
  title: string;
  body: string;
  hint: string;
  spotlight?: string;
  enter: (cb: TutorialCallbacks) => void;
}

type GuideTab = 'tour' | 'manual';

const GUIDE_KEY = 'pm06_guide_v1';

const STEPS: TutStep[] = [
  {
    code: '01 // FREE SIGNAL',
    title: 'After the Licensing Lock, We Built Our Own.',
    body: 'PM-06 is a field-repairable pirate deck with no platform, no server, and no EULA. Every song, its procedural film, its shapes, and its custom 6×4 instrument live inside one tiny URL. Swipe ▲▼ through 24 broadcasts or switch channels at the top.',
    hint: 'Tap anywhere on the screen to tune audio on or pause.',
    spotlight: '.channel-bar',
    enter: (cb) => {
      cb.openFeed();
    }
  },
  {
    code: '02 // DECK',
    title: 'Open the PM-06 Instrument Deck',
    body: 'Tap the orange DECK icon on the right edge to slide up this track’s physical 6×4 modular synth. Each song ships with its own unique pegboard layout—from 2-button toys to 6-key pianos, MPCs, and DJ crossfaders.',
    hint: 'QR flips to share • MIX shuffles • SND mutes • HELP opens this guide.',
    spotlight: '.slide .rail-icon-btn.is-primary',
    enter: (cb) => {
      cb.openFeed();
    }
  },
  {
    code: '03 // RUN & EXPAND',
    title: 'Jam Live. Run the Clock. Go Full-Screen.',
    body: 'Use ▶ RUN / ■ STOP to control the sequencer clock—separate from live jamming on pads and keys. In JAM mode pegs stay locked so taps trigger notes cleanly. Hit ⤢ EXPAND to strip all chrome so the 6×4 grid fills your screen.',
    hint: 'REC overdubs on top of the bar • UNDO reverts • CLR wipes active voice V1–V4.',
    spotlight: '[data-role="expand"]',
    enter: (cb) => {
      cb.openPlayDeck();
      cb.setExpanded(false);
      cb.setFlipped(false);
      cb.setBuildMode(false);
    }
  },
  {
    code: '04 // JAM | BUILD',
    title: 'Rebuild the Face Without Rescaling',
    body: 'Flip the JAM | BUILD switch to unlock open + pegs. The workbench dock slides over the monitor so the 6×4 chassis never shifts. Tap any + peg to drop in a part, drag to move, recolor, rewire V1–V4, or tap ↻ ROT / SIZE.',
    hint: 'Every change re-encodes live into the URL Golf Meter (target <= 2,000 ch).',
    spotlight: '[data-role="lock"]',
    enter: (cb) => {
      cb.openPlayDeck();
      cb.setExpanded(false);
      cb.setFlipped(false);
      cb.setBuildMode(true);
    }
  },
  {
    code: '05 // SHARE & HATCH',
    title: 'Pass It Off-Grid via Laser QR',
    body: 'Tap ↻ SHARE to flip the chassis and reveal the rear laser-etched QR code. Tap the QR to zoom for phone-to-phone scanning, copy your #v1. signal URL, or lock it with a passcode (#e1.). Slide open HATCH only when you want raw PCB code.',
    hint: 'Music, knowledge, and life should be free. • SHANGLE.ME/LOVE',
    spotlight: '[data-role="qr-box"]',
    enter: (cb) => {
      cb.openPlayDeck();
      cb.setExpanded(false);
      cb.setBuildMode(false);
      cb.setFlipped(true);
    }
  }
];

const GLOSSARY: [string, string][] = [
  ['FEED', 'Return from the 6×4 deck to the full-screen vertical broadcast feed.'],
  ['DECK', 'Slide up the PM-06 modular instrument for the current signal.'],
  ['RUN / STOP', 'Start or pause the sequencer clock (separate from live tapping).'],
  ['JAM | BUILD', 'JAM locks pegs for tapping; BUILD unlocks + pegs & workbench.'],
  ['REC', 'Bar-synced non-destructive overdub recorder (UNDO reverts take).'],
  ['EXPAND (⤢)', 'Hide chrome so the 6×4 pegboard fills the entire screen.'],
  ['SHARE / HATCH', 'SHARE flips to the QR backplate; HATCH opens the raw PCB bay.']
];

/**
 * Interactive Field Boot overlay with TOUR (5-step live walkthrough)
 * and MANUAL (Origin Lore + canonical 1-to-1 Control Glossary).
 */
export class TutorialOverlay {
  private el: HTMLElement;
  private cb: TutorialCallbacks;
  private idx = 0;
  private activeTab: GuideTab = 'tour';
  private isOpen = false;
  private activeSpot: HTMLElement | null = null;

  private tabTour!: HTMLButtonElement;
  private tabManual!: HTMLButtonElement;
  private tourBody!: HTMLElement;
  private manualBody!: HTMLElement;
  private tourFoot!: HTMLElement;
  private cardCode!: HTMLElement;
  private cardTitle!: HTMLElement;
  private cardBody!: HTMLElement;
  private cardHint!: HTMLElement;
  private pipsEl!: HTMLElement;
  private btnPrev!: HTMLButtonElement;
  private btnNext!: HTMLButtonElement;

  constructor(callbacks: TutorialCallbacks) {
    this.cb = callbacks;
    this.el = document.createElement('div');
    this.el.className = 'tut-root';
    this.el.setAttribute('role', 'dialog');
    this.el.setAttribute('aria-modal', 'true');
    this.el.setAttribute('aria-label', 'Pocket Mix Field Boot Guide');

    const glossaryRows = GLOSSARY.map(
      ([term, desc]) =>
        `<div class="tut-gloss-row"><span class="tut-gloss-term">${term}</span><span class="tut-gloss-desc">${desc}</span></div>`
    ).join('');

    this.el.innerHTML = `
      <div class="tut-card">
        <div class="tut-top">
          <div class="tut-tabs" role="tablist">
            <button type="button" class="tut-tab active" data-tab="tour" role="tab" aria-selected="true">TOUR</button>
            <button type="button" class="tut-tab" data-tab="manual" role="tab" aria-selected="false">MANUAL</button>
          </div>
          <button type="button" class="tut-skip" data-r="skip">SKIP</button>
        </div>

        <div class="tut-tour-body" data-r="tour-body">
          <span class="tut-code" data-r="code"></span>
          <h2 class="tut-title" data-r="title"></h2>
          <p class="tut-body" data-r="body"></p>
          <div class="tut-hint" data-r="hint"></div>
        </div>

        <div class="tut-manual-body" data-r="manual-body" hidden>
          <span class="tut-code">ORIGIN LORE // PM-06</span>
          <p class="tut-body">After the <strong>Great Licensing Lock</strong> sealed music behind subscriptions and EULAs, fringe builders salvaged parts into the unlicensed, repairable <strong>PM-06</strong>. Torx screws, Snap-Circuit pegs, three salvage shells (Field Bone, Blackout GT, Signal Yellow), a laser-etched rear QR, and optional <code>#e1.</code> dead-drop encryption let anyone own and pass songs off-grid—stamped <code>SHANGLE.ME/LOVE</code>.</p>
          <span class="tut-code" style="margin-top:4px">CONTROL GLOSSARY</span>
          <div class="tut-gloss-list">${glossaryRows}</div>
        </div>

        <div class="tut-foot" data-r="tour-foot">
          <div class="tut-pips" data-r="pips"></div>
          <div class="tut-btns">
            <button type="button" class="tut-btn" data-r="prev">BACK</button>
            <button type="button" class="tut-btn tut-btn-go" data-r="next">NEXT</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(this.el);

    this.tabTour = this.el.querySelector('[data-tab="tour"]')!;
    this.tabManual = this.el.querySelector('[data-tab="manual"]')!;
    this.tourBody = this.el.querySelector('[data-r="tour-body"]')!;
    this.manualBody = this.el.querySelector('[data-r="manual-body"]')!;
    this.tourFoot = this.el.querySelector('[data-r="tour-foot"]')!;
    this.cardCode = this.el.querySelector('[data-r="code"]')!;
    this.cardTitle = this.el.querySelector('[data-r="title"]')!;
    this.cardBody = this.el.querySelector('[data-r="body"]')!;
    this.cardHint = this.el.querySelector('[data-r="hint"]')!;
    this.pipsEl = this.el.querySelector('[data-r="pips"]')!;
    this.btnPrev = this.el.querySelector('[data-r="prev"]')!;
    this.btnNext = this.el.querySelector('[data-r="next"]')!;

    this.pipsEl.innerHTML = STEPS.map(() => `<span class="tut-pip"></span>`).join('');

    this.tabTour.addEventListener('click', () => this.setTab('tour'));
    this.tabManual.addEventListener('click', () => this.setTab('manual'));
    this.el.querySelector('[data-r="skip"]')!.addEventListener('click', () => this.close(true));
    this.btnPrev.addEventListener('click', () => this.go(this.idx - 1));
    this.btnNext.addEventListener('click', () => {
      if (this.idx >= STEPS.length - 1) this.close(true);
      else this.go(this.idx + 1);
    });

    window.addEventListener('keydown', (e) => {
      if (!this.isOpen) return;
      if (e.key === 'Escape') this.close(true);
      else if (this.activeTab === 'tour' && e.key === 'ArrowRight') this.go(this.idx + 1);
      else if (this.activeTab === 'tour' && e.key === 'ArrowLeft') this.go(this.idx - 1);
    });
  }

  private setTab(tab: GuideTab): void {
    this.activeTab = tab;
    const isTour = tab === 'tour';
    this.tabTour.classList.toggle('active', isTour);
    this.tabTour.setAttribute('aria-selected', String(isTour));
    this.tabManual.classList.toggle('active', !isTour);
    this.tabManual.setAttribute('aria-selected', String(!isTour));
    this.tourBody.hidden = !isTour;
    this.tourFoot.hidden = !isTour;
    this.manualBody.hidden = isTour;
    if (!isTour) {
      this.clearSpotlight();
    } else {
      this.go(this.idx);
    }
  }

  public shouldAutoOpen(): boolean {
    try {
      return window.localStorage.getItem(GUIDE_KEY) !== 'done';
    } catch {
      return false;
    }
  }

  public open(startIdx = 0, tab: GuideTab = 'tour'): void {
    this.isOpen = true;
    this.el.classList.add('open');
    this.idx = Math.max(0, Math.min(STEPS.length - 1, startIdx));
    this.setTab(tab);
  }

  public close(markDone: boolean): void {
    this.clearSpotlight();
    this.isOpen = false;
    this.el.classList.remove('open');
    if (markDone) {
      try {
        window.localStorage.setItem(GUIDE_KEY, 'done');
      } catch {
        // Ignore storage errors in sandboxed iframes
      }
    }
    this.cb.setFlipped(false);
    this.cb.setBuildMode(false);
    this.cb.openFeed();
    this.cb.onFinish?.();
  }

  private clearSpotlight(): void {
    if (this.activeSpot) {
      this.activeSpot.classList.remove('tut-spotlight');
      this.activeSpot = null;
    }
  }

  private go(target: number): void {
    this.idx = Math.max(0, Math.min(STEPS.length - 1, target));
    const step = STEPS[this.idx];
    this.clearSpotlight();
    step.enter(this.cb);

    this.cardCode.textContent = step.code;
    this.cardTitle.textContent = step.title;
    this.cardBody.textContent = step.body;
    this.cardHint.textContent = step.hint;
    this.btnPrev.disabled = this.idx === 0;
    this.btnNext.textContent = this.idx >= STEPS.length - 1 ? 'ENTER FEED' : 'NEXT →';

    this.pipsEl.querySelectorAll('.tut-pip').forEach((p, i) => {
      p.classList.toggle('active', i === this.idx);
      p.classList.toggle('done', i < this.idx);
    });

    if (step.spotlight) {
      window.setTimeout(() => {
        if (!this.isOpen || this.activeTab !== 'tour' || STEPS[this.idx] !== step) return;
        const found = document.querySelector<HTMLElement>(step.spotlight!);
        if (found) {
          this.activeSpot = found;
          found.classList.add('tut-spotlight');
        }
      }, 220);
    }
  }
}
