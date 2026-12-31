# PM-06 Pocket Mix // FREE SIGNAL

**No platform. No server. No EULA. A pirate-signal, Teenage Engineering × Snap Circuits–inspired 6×4 modular synth deck and full-screen vertical broadcast feed where every song, demoscene visual world, hardware skin, and playable instrument rig compresses into a single shareable URL.**

**Live app:** https://shangle.me/pocket-mix/ • **Origin Lore & Control Glossary:** [FIELD_MANUAL.md](FIELD_MANUAL.md)

---

## What It Does

Every **Pocket Mix cartridge** is completely self-contained inside the URL fragment (`#v1.` or `#e1.`)—no backend, no database, no accounts, and no asset downloads. Music, knowledge, and life should be free.

- **Full-Screen Mobile-First Broadcast Feed**: Edge-to-edge vertical 9:16 visuals on phones with a clean floating icon-only rail (`DECK`, `QR`, `MIX`, `SND`, `HELP`) and a smooth GPU-accelerated transition directly into the playable PM-06 hardware deck.
- **Zero-Bloat URL-Native Procedural Cinema (`mv`)**: All 24 tracks are individually directed 4-scene visual poems & short-form films packed completely inside the `#v1.` URL (**1,313–1,906 chars**, QR-scannable)—with **zero hardcoded clipart sprites or stock backgrounds**. Each film defines its own compact SVG `shapes` + 6 pure math primitives (`ring`, `orb`, `line`, `arc`, `beam`, `wave`) rendered through cached 128×128 procedural textures (`grain`, `halftone`, `paper`, `chrome`, `water`, `chalk`, `crt`), multi-pass filters (`glow`, `chroma`, `echo`, `duotone`, `ink`, `glass`, `neon`, `ripple`, `wake`), rack-focus blur, billowing smoke wakes, and motif-driven color shifting over WebGL1 shaders (`u_pat`, `u_vel`, `u_note`).
- **24 Distinct Hardware Decks**: Every cartridge ships with its own unique 6×4 modular pegboard archetype—from a 2-button toy deck and calm lullaby chime bar to a 6-key piano, handheld D-pad gamepad, 8-pad MPC, DJ crossfader console, 5-knob modular skiff, and cathedral pipe organ.
- **Real-time Web Audio Synthesizer (`ZzFXM+`)**: Four voice sub-buses with stereo panning, phone-audible saturated bass, kick-to-bass micro-sidechain ducking, low-pass pluck envelopes, stereo chorus, multi-kit percussion, and momentary **Punch-In FX** (`stutter`, `stop`, `sweep`, `drop`, `crush`, `dub`).
- **3 Physical Hardware Editions**:
  - `0` — **TE Stone** (warm light industrial chassis)
  - `1` — **Pocket GT Charcoal** (dark anodized shell with satin aluminum QR inlay)
  - `2` — **Playdate Signal Yellow** (bold yellow pocket edition)
- **Tactile Zero-Asset Foley & Haptics**: Synthesized mechanical clicks, snap-lock thuds, toggle switches, dial ticks, and safe `navigator.vibrate` haptics.
- **Interactive Field Boot Guide (`TOUR | MANUAL`)**: First-run 5-step guided tour (replayable anytime via `?` / `HELP`) plus an embedded `MANUAL` tab with Origin Lore and the canonical Control Glossary (`FEED`, `DECK`, `▶ RUN` / `■ STOP`, `JAM | BUILD`, `REC`, `EXPAND`, `SHARE`, `HATCH`—zero duplicate `PLAY` buttons).

---

## 24 Built-In Cartridges (4 Mixtape Channels)

Browse the interleaved `ALL` feed, jump into a dedicated channel (`🔥 VIRAL`, `🎮 ARCADE`, `🧸 CHILL`, `🎻 REMIX`), or hit `🎲 MIX` to shuffle.

| # | Track | Channel | BPM | Skin |
| ---: | :--- | :--- | ---: | :--- |
| 01 | Drift Phonk 808 | 🔥 VIRAL | 130 | Charcoal |
| 02 | Pocket Pop (2-Btn) | 🧸 CHILL | 124 | Stone |
| 03 | Boss Fight 8-Bit | 🎮 ARCADE | 152 | Yellow |
| 04 | Hall of Mt. King | 🎻 REMIX | 136 | Charcoal |
| 05 | Baile Funk 135 | 🔥 VIRAL | 135 | Yellow |
| 06 | Lo-Fi Rainy Cat | 🧸 CHILL | 84 | Stone |
| 07 | Rainbow Kart Turbo | 🎮 ARCADE | 148 | Stone |
| 08 | Turkish March Trap | 🎻 REMIX | 138 | Yellow |
| 09 | Hyperpop Glitch | 🔥 VIRAL | 162 | Stone |
| 10 | Tropical Steelpan | 🧸 CHILL | 114 | Yellow |
| 11 | Korobeiniki Arcade | 🎮 ARCADE | 144 | Yellow |
| 12 | Fur Elise Lo-Fi | 🎻 REMIX | 114 | Stone |
| 13 | Neon Outrun 1984 | 🔥 VIRAL | 118 | Charcoal |
| 14 | Music Box Lullaby | 🧸 CHILL | 96 | Stone |
| 15 | Dungeon 16-Bit | 🎮 ARCADE | 138 | Charcoal |
| 16 | Can-Can Chaos | 🎻 REMIX | 160 | Yellow |
| 17 | Pocket Beatbox MPC | 🔥 VIRAL | 112 | Charcoal |
| 18 | Bossa Café | 🧸 CHILL | 116 | Stone |
| 19 | Cyber Runner | 🎮 ARCADE | 134 | Charcoal |
| 20 | Carol of the Bells | 🎻 REMIX | 150 | Charcoal |
| 21 | Jungle DnB Break | 🔥 VIRAL | 170 | Yellow |
| 22 | Space Ambient Lab | 🧸 CHILL | 76 | Charcoal |
| 23 | 8-Bit Victory! | 🎮 ARCADE | 140 | Yellow |
| 24 | Toccata Villain | 🎻 REMIX | 132 | Charcoal |

---

## 6×4 Locking Pegboard, Zero-Rescale Build Mode & Expand

The playable instrument sits directly on a **6×4 modular pegboard**:

- **Zero-Rescale `BUILD` Workbench**: Toggle `JAM | BUILD` to light up open **`+` pegs** directly on the board. A fixed-footprint Workbench Dock (`+ ADD PARTS` / `⚙ EDIT BLOCK`) slides cleanly over the monitor so the physical 6×4 chassis never shifts or rescales.
- **Snap, Rotate & Resize**: Tap any `+` peg to target it, then tap or drag any part from the tray to snap it in. Select any placed module to rename, recolor, rewire its voice (`V1–V4`), or tap **`↻ ROT / SIZE`** to rotate rectangular faders/pads and cycle pad cap sizes physically.
- **Full-Screen Chrome-Free Expand (`⤢`)**: Strip away all top/bottom bezels and monitor chrome so the 6×4 instrument grid takes up the entire screen.
- **Junior Mode & Smart Harmony**: Bar-locked melody stepping and bass-root chord-aware harmony voices so every tap sounds musical right away.
- **Safe Editing**: Copy-on-write pattern isolation, `{p, s}` undo support, pattern deduplication, audible-playhead quantization, and bar-synced count-in.
- **Golf Meter**: 10-LED payload meter tracking how compact your `#v1.` cartridge URL is against the 2,000-character target.

---

## Rear Plate Dead-Drop Share & Service Hatch

Flip the PM-06 over to reveal the hardware backplate (`PM-06 UNLICENSED SIGNAL DECK • MUSIC SHOULD BE FREE • SHANGLE.ME/LOVE`):

- **Laser-Engraved QR Matrix**: Single-`<path>` 2-layer SVG etched into the rear plate—tap to open a full-screen high-contrast scan modal for phone-to-phone sharing.
- **Direct Signal Links**: Copy your `#v1.` signal URL, lock it with a passcode (`#e1.` AES-256-GCM), or paste incoming signal URLs directly into your feed.
- **Optional Service Hatch**: Slide open the rear hatch for the live FR-4 PCB Code Flip editor (`GLSL`, `6×4 DECK`, `CART JSON`, `MIXTAPE`) plus experimental AA/9V power and DIP switch mods.

---

## URL Cartridge Codec

All cartridge data stays in the browser URL hash—never sent to a server:

| Prefix | Format | Description |
| :--- | :--- | :--- |
| `#v1.d.` | `deflate-raw` + Base64URL | Default compressed cartridge payload (built-in 24 tracks sit around 1.2k–1.6k chars) |
| `#v1.r.` | Raw JSON + Base64URL | Uncompressed fallback encoding |
| `#e1.` | Web Crypto AES-256-GCM | Passcode-encrypted cartridge link |

---

## Local Development

**Requirements:** Node.js 20+ and npm.

```bash
npm install
npm run dev      # Start local Vite dev server (http://localhost:5173)
npm run build    # Type-check with tsc and build production bundle to dist/
npm run preview  # Preview the production dist/ bundle locally
```

---

## Project Structure

```text
src/
├── audio/       # ZzFXM+ Web Audio synth engine (zzfxmEngine.ts) & tactile foley (foley.ts)
├── cartridges/  # 24 built-in tracks across packViral, packArcade, packChill, packRemix, and presets.ts
├── codec/       # #v1./#e1. URL codec (cartridgeCodec.ts) & laser-engraved QR SVG generator (qr.ts)
├── deck/        # 6×4 pegboard controller, Smart Harmony / module defs, and OLED phosphor scope
├── styles/      # Teenage Engineering skeuomorphic hardware CSS across all 3 skins & mobile layouts
├── types/       # Shared Cartridge, DeckModule, FX, DIP, and GolfStats types
├── ui/          # 3D-flip chassis shell, full-screen broadcast feed & interactive Field Boot tutorial
├── visual/      # Shared offscreen WebGL1 sky runner, Pocket Cinema 2D story engine & rig renderer
└── main.ts      # App bootstrap, URL fragment loading, and state orchestration
```

Also included in the repo:
- `Proof of Concept/` — the original single-file HTML prototype
- `Brainstorm Conversation Summary.md` — design notes and architecture summary

---

## Deployment

This project deploys automatically to **GitHub Pages** via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) on every push to `main`. Vite is configured with `base: './'` so assets resolve cleanly on both custom domains and project subpaths.

---

Designed at [shangle.me/love](https://shangle.me/love) • Released under the [MIT License](LICENSE).
