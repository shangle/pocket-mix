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

const GUIDE_KEY = 'pm06_guide_v1';

const STEPS: TutStep[] = [
  {
    code: '01 // FREE SIGNAL',
    title: 'No Platform. No EULA. Just Play.',
    body: 'Every broadcast on Pocket Mix—the music, real-time WebGL visuals, and playable instrument—lives inside one tiny link. Swipe ▲▼ through 24 demoscene cartridges, or pick a channel at the top.',
    hint: 'TIP: Tap anywhere on the screen to tune audio on or pause.',
    spotlight: '.channel-bar',
    enter: (cb) => {
      cb.openFeed();
    }
  },
  {
    code: '02 // OPEN THE DECK',
    title: 'Pull Up the PM-06 Instrument',
    body: 'See the orange DECK button on the right edge? One tap slides up the physical 6×4 modular synth right over this track so you can jam, remix, or record on top of it.',
    hint: 'QR jumps to share • MIX shuffles • ? replays this guide.',
    spotlight: '.slide .rail-icon-btn.is-primary',
    enter: (cb) => {
      cb.openFeed();
    }
  },
  {
    code: '03 // JAM & EXPAND',
    title: 'Heavy Hardware. Full-Screen Grid.',
    body: 'Each song brings its own snap-on pads, keys, faders, knobs, and FX wired to 4 color-coded voices (V1–V4). Want zero distractions? Tap the ⤢ expand icon to stretch the 6×4 grid across your whole screen.',
    hint: 'Big buttons play bar-locked notes & auto chords so every tap fits.',
    spotlight: '[data-role="expand"]',
    enter: (cb) => {
      cb.openPlayDeck();
      cb.setExpanded(false);
      cb.setFlipped(false);
      cb.setBuildMode(false);
    }
  },
  {
    code: '04 // SNAP, ROTATE & BUILD',
    title: 'Build Your Own Instrument',
    body: 'Toggle BUILD to light up open + pegs. The workbench slides over the monitor so the 6×4 chassis never shifts or rescales. Tap any + peg to drop in a new part, drag blocks to move them, or tap ↻ ROT / SIZE.',
    hint: 'Color-coded copper bus bars show which controls drive each voice.',
    spotlight: '[data-role="lock"]',
    enter: (cb) => {
      cb.openPlayDeck();
      cb.setExpanded(false);
      cb.setFlipped(false);
      cb.setBuildMode(true);
    }
  },
  {
    code: '05 // DEAD-DROP SHARE',
    title: 'Record & Pass It Off-Grid',
    body: 'Flip the deck over to reveal the laser-engraved QR code. Tap the QR to zoom for phone-to-phone scanning, copy your #v1. signal URL, or lock it with a passcode (#e1.). Need raw PCB access? Slide open the hatch.',
    hint: 'Zero servers. Music, knowledge, and life should be free.',
    spotlight: '[data-role="qr-box"]',
    enter: (cb) => {
      cb.openPlayDeck();
      cb.setExpanded(false);
      cb.setBuildMode(false);
      cb.setFlipped(true);
    }
  }
];

/**
 * Interactive 5-step Field Boot tutorial that drives the live PM-06 UI
 * so new players understand every primitive in under 30 seconds.
 */
export class TutorialOverlay {
  private el: HTMLElement;
  private cb: TutorialCallbacks;
  private idx = 0;
  private isOpen = false;
  private activeSpot: HTMLElement | null = null;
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
    this.el.innerHTML = `
      <div class="tut-card">
        <div class="tut-top">
          <span class="tut-code" data-r="code"></span>
          <button type="button" class="tut-skip" data-r="skip">SKIP</button>
        </div>
        <h2 class="tut-title" data-r="title"></h2>
        <p class="tut-body" data-r="body"></p>
        <div class="tut-hint" data-r="hint"></div>
        <div class="tut-foot">
          <div class="tut-pips" data-r="pips"></div>
          <div class="tut-btns">
            <button type="button" class="tut-btn" data-r="prev">BACK</button>
            <button type="button" class="tut-btn tut-btn-go" data-r="next">NEXT</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(this.el);

    this.cardCode = this.el.querySelector('[data-r="code"]')!;
    this.cardTitle = this.el.querySelector('[data-r="title"]')!;
    this.cardBody = this.el.querySelector('[data-r="body"]')!;
    this.cardHint = this.el.querySelector('[data-r="hint"]')!;
    this.pipsEl = this.el.querySelector('[data-r="pips"]')!;
    this.btnPrev = this.el.querySelector('[data-r="prev"]')!;
    this.btnNext = this.el.querySelector('[data-r="next"]')!;

    this.pipsEl.innerHTML = STEPS.map(() => `<span class="tut-pip"></span>`).join('');

    this.el.querySelector('[data-r="skip"]')!.addEventListener('click', () => this.close(true));
    this.btnPrev.addEventListener('click', () => this.go(this.idx - 1));
    this.btnNext.addEventListener('click', () => {
      if (this.idx >= STEPS.length - 1) this.close(true);
      else this.go(this.idx + 1);
    });

    window.addEventListener('keydown', (e) => {
      if (!this.isOpen) return;
      if (e.key === 'Escape') this.close(true);
      else if (e.key === 'ArrowRight') this.go(this.idx + 1);
      else if (e.key === 'ArrowLeft') this.go(this.idx - 1);
    });
  }

  public shouldAutoOpen(): boolean {
    try {
      return window.localStorage.getItem(GUIDE_KEY) !== 'done';
    } catch {
      return false;
    }
  }

  public open(startIdx = 0): void {
    this.isOpen = true;
    this.el.classList.add('open');
    this.go(startIdx);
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
    this.btnNext.textContent = this.idx >= STEPS.length - 1 ? 'START JAMMING' : 'NEXT →';

    this.pipsEl.querySelectorAll('.tut-pip').forEach((p, i) => {
      p.classList.toggle('active', i === this.idx);
      p.classList.toggle('done', i < this.idx);
    });

    if (step.spotlight) {
      window.setTimeout(() => {
        if (!this.isOpen || STEPS[this.idx] !== step) return;
        const found = document.querySelector<HTMLElement>(step.spotlight!);
        if (found) {
          this.activeSpot = found;
          found.classList.add('tut-spotlight');
        }
      }, 220);
    }
  }
}
