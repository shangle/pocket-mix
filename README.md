# PM-06 Pocket Mix

**A zero-server, Teenage Engineering × Snap Circuits–inspired 6×4 modular synth toy and vertical 9:16 mixtape player that fits an entire track, visual world, hardware skin, and playable instrument rig into a single shareable URL.**

**Live app:** https://shangle.me/pocket-mix/

---

## What It Does

Every **Pocket Mix cartridge** is self-contained inside the URL fragment (`#v1.` or `#e1.`)—no backend, no database, no accounts, and no audio/image asset downloads.

- **Real-time Web Audio Synthesizer (`ZzFXM+`)**: Four voice sub-buses with stereo panning, phone-audible saturated bass, kick-to-bass micro-sidechain ducking, low-pass pluck envelopes, stereo chorus, multi-kit percussion, and momentary **Punch-In FX** (`stutter`, `stop`, `sweep`, `drop`, `crush`, `dub`).
- **Reactive WebGL1 + 2D Visual Stage**: A single shared offscreen WebGL1 renderer (with program caching, context-loss recovery, and graceful 2D fallback) layered with a 2D rig renderer for combo counters, floating timing callouts, and kick micro-shake.
- **3 Physical Hardware Editions**:
  - `0` — **TE Stone** (warm light industrial chassis)
  - `1` — **Pocket GT Charcoal** (dark anodized shell with satin aluminum QR inlay)
  - `2` — **Playdate Signal Yellow** (bold yellow pocket edition)
- **Tactile Zero-Asset Foley & Haptics**: Synthesized mechanical clicks, snap-lock thuds, toggle switches, dial ticks, battery pop, DIP switch clicks, and safe `navigator.vibrate` haptics.
- **Mobile-First Layouts**: Tuned for portrait phone (`390×844`), zero-scroll 2-column landscape handheld (`844×390`), and desktop (`1280×800`).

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

## 6×4 Locking Pegboard & Studio Mode

The playable instrument sits directly on a **6×4 modular pegboard**. Open Studio Edit Mode to rearrange, customize, or build your own deck with drag-from-tray or 1-tap snap placement:

- **Junior Mode & Smart Harmony**: Bar-locked melody stepping and bass-root chord-aware harmony voices so every tap sounds musical right away.
- **Snap-In Controls**: Tactile pads, drum pads, step controls, knurled rotary knobs, dual-pass phosphor OLED scope, and momentary Punch-In FX.
- **Safe Editing**: Copy-on-write pattern isolation, `{p, s}` undo support, pattern deduplication, audible-playhead quantization, and bar-synced count-in.
- **Golf Meter**: 10-LED payload meter tracking how compact your `#v1.` cartridge URL is against the 2,000-character target.

---

## 3D Flip Rear Bay & Secret Toy Compartment

Flip the PM-06 over to inspect the hardware backplate:

- **Laser-Engraved QR Matrix**: Generated as a single-`<path>` 2-layer SVG etched into the sliding battery door—tap to open a full-screen high-contrast scan modal for sharing directly from phone to phone.
- **Sliding Battery Door**: Pop out an AA battery for a **LOW BATT** pitch-drop effect, or drop in the **9V TURBO** cell for Nightcore overdrive.
- **4 PCB DIP Cheat Switches**: Toggle `HYPER`, `SLOW`, `CRUSH`, and `MIRROR` directly on the board.
- **FR-4 PCB Code Flip Editor**: Live-edit **GLSL**, **6×4 DECK**, **CART JSON**, or import **MIXTAPE** hash lists right on the circuit board, complete with `REV 6.4 • R1 10K • C4 100nF • SHANGLE.ME/LOVE` silkscreen.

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
├── ui/          # 3D-flip chassis shell / battery bay / PCB editor & vertical Mixtape viewer feed
├── visual/      # Shared offscreen WebGL1 shader runner & 2D SVG/physics rig renderer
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
