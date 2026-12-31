# PM-06 Pocket Mix // FIELD MANUAL

> *"No platform. No server. No EULA. Music, knowledge, and life should be free."*

---

## 1. Origin Lore — The Great Licensing Lock

After the **Great Licensing Lock**, every mainstream streaming feed, DAW, and instrument got welded behind subscription gates, biometric EULAs, and algorithmic takedowns. Songs were leased, never owned; sharing a beat required permission from a platform that could vanish or demonetize it overnight.

On the fringes, builders salvaged dead consumer electronics and printed an unlicensed, field-repairable pocket deck: the **PM-06 Pocket Mix**. Every physical detail on the hardware exists because of that world:

- **Exposed Torx T6 Screws**: No glued glass, no warranty-void stickers. Anyone with a driver can open the shell and repair their own unit.
- **Snap-Circuit 6×4 Pegboard**: Standardized brass/chrome studs let players rebuild the face of the instrument—two giant toy buttons for a kid, a 6-key piano for a busker, or an 8-pad MPC with twin faders for a breakbeat crew.
- **Three Salvage Shell Editions**:
  - `0` **Field Bone** (TE Stone) — recycled clinic/terminal ABS plastic.
  - `1` **Blackout GT** (Charcoal) — night-market matte anodized casing.
  - `2` **Hazard Yellow** (Signal) — high-vis municipal utility salvage.
- **Laser-Etched Rear QR Plate**: Because wireless networks are monitored or down, every song, visual world, procedural shape, shader, and 6×4 deck layout packs into a single URL fragment (`#v1.`) laser-etched onto the backplate. Point a camera at a friend's deck and you own the cartridge immediately.
- **Dead-Drop Lock (`#e1.`)**: Optional AES-256-GCM passcode encryption for passing unreleased mixes or private signals across hostile channels—decrypted strictly in the browser.
- **Service Hatch & Maker Mark**: Slide the rear hatch open to access raw FR-4 PCB internals (`GLSL`, `6×4`, `JSON`, `PASTE`), experimental AA/9V power taps, and the 4 cheat DIP switches. Every board carries the workshop stamp: **`MUSIC SHOULD BE FREE • SHANGLE.ME/LOVE`**.

There is no cloud. There is no feed algorithm. **They simply play and share.**

---

## 2. Canonical Control Definition Sheet

To eliminate ambiguous buttons (no duplicate `"PLAY"` labels), every control in PM-06 has **one unique name** and **one clear job**:

| Label | Where | Exact Action | Distinct From |
| :--- | :--- | :--- | :--- |
| **FEED** | Top-left bezel (`← FEED`) | Return from the PM-06 instrument deck to the full-screen vertical broadcast feed. | Does **not** erase edits; syncs changes into the feed slide. |
| **DECK** | Right-edge feed rail (orange icon) | Slide up the PM-06 6×4 modular instrument deck for the currently tuned signal. | Does **not** start/stop the sequence; opens the physical hardware. |
| **RUN / STOP** | Bottom-left transport (`▶ RUN` / `■ STOP`) & Expand mini-bar (`▶` / `■`) | Start or pause the track's 4-voice sequencer clock (auto-looping 32-second broadcast). | Never labeled `PLAY`. Separate from live pad tapping and `JAM \| BUILD`. |
| **JAM \| BUILD** | Bottom-right toggle switch | **`JAM`** locks every snap-on module so taps trigger audio & FX cleanly. **`BUILD`** unlocks open `+` pegs and opens the fixed Workbench Dock to add, move, rotate, recolor, or rewire blocks. | Never labeled `PLAY`. Does **not** affect the sequencer clock. |
| **REC** | Bottom-left transport | Bar-synced overdub recorder (4-beat count-in when stopped, beat-locked when running). Writes live pad hits non-destructively via Copy-on-Write patterns. | Distinct from `RUN / STOP`—`UNDO` reverts the last overdub take; `CLR` clears the active voice (`V1–V4`). |
| **EXPAND** | Top-right icon (`⤢`) / Exit pill (`⤡ EXIT`) | Hide all monitor and bezel chrome so the 6×4 instrument pegboard fills the entire viewport. | Distinct from `BUILD`—entering `EXPAND` locks pegs into `JAM` mode. |
| **SHARE** | Bottom-right (`↻ SHARE`) & feed rail (`QR`) | Flip the physical chassis 180° to expose the laser-engraved QR matrix, `COPY SIGNAL URL` (`#v1.`), passcode `LOCK` (`#e1.`), and shell color picker. | Distinct from `HATCH`—the QR plate is on the outside; raw code stays inside the hatch. |
| **HATCH** | Rear plate grip (`▸ HATCH` / `OPEN HATCH`) | Slide open the rear service door to expose the FR-4 PCB editor (`GLSL`, `6×4`, `JSON`, `PASTE`), AA/9V battery bay, and 4 DIP switches (`HYPR`, `SLOW`, `8BIT`, `MIRR`). | Experimental workbench only; everyday listening and sharing never require opening it. |
| **?** / **HELP** | Top-right bezel (`?`) & feed rail (`HELP`) | Open the Field Boot dialog with two tabs: **`TOUR`** (5-step live guided walkthrough) and **`MANUAL`** (Origin Lore + this Control Glossary). | Replayable anytime without resetting saved tracks. |

---

## 3. URL-Native Pocket Cinema (`mv`) & Composition Method

Every broadcast video is **100% self-contained inside the `#v1.` URL** (`<= 2,000` chars target, QR-scannable `< 2,953` B). The app ships **zero hardcoded clipart sprites or stock backgrounds**—every visual film is composed from:

1. **Custom Cartridge Shapes (`cart.shapes`)**: Ultra-compact inline SVG path strings defined right inside the song URL.
2. **6 Pure Math Primitives**: `ring`, `orb`, `line`, `arc`, `beam`, `wave`.
3. **Procedural Texture & Filter Pipeline**: Runtime-generated noise/surface patterns (`grain`, `halftone`, `paper`, `chrome`, `water`, `chalk`, `crt`), multi-pass SVG-style filters (`glow`, `chroma`, `echo`, `duotone`, `ink`, `glass`, `neon`, `ripple`, `wake`), rack-focus depth blur (`bl` → `bl2`), opacity fading (`op` → `op2`), and motif-driven color shifting (`mc: 1`).
4. **GLSL Sky Shaders (`cart.g`)**: Audio-reactive WebGL1 backdrops driven by `u_v0..3`, `u_pat`, `u_vel`, `u_note`, and shared `h21`/`n2`/`fbm`/`rot` helpers.

### Human-First Visual Process (Per Song)

Each of the 24 tracks was directed individually using a 5-step human brief rather than a generic visualizer template:

1. **Meaning** — What does the piece feel like emotionally?
2. **Cultural Origin & Influences** — Where does it come from, and what does it evoke for a listener?
3. **Extracted Themes** — Symbolic motifs (abstract fluids, smoke, silhouettes, posters, or poetic vignettes) instead of literal cartoon mascots.
4. **Musical Mapping** — Strong beats drive pulse/growth/camera; two voices become two distinct layers; motif changes (`patIdx`) shift palette, blur, and form; quiet passages move softly.
5. **Seamless Loop** — Elements emerge from mist or distance, transform across the song's arc, and dissolve or streak away on the final swell to clear the frame cleanly for loop point `0.00`.

---

## 4. Deck Diversity

No two tracks should feel like the same box. The 24 cartridges span distinct **6×4 pegboard archetypes**: 2-button toy decks, 6-key pianos, left-hand MPC pad clusters with twin faders, DJ crossfader consoles, 5-knob modular skiffs, handheld gamepads, dual-manual organs, centered-OLED tape decks, and split duet boards.

Open **`BUILD`** mode on any song to snap, move, rotate, recolor, or rewire its layout—your custom instrument rides inside the same shareable `#v1.` URL.
