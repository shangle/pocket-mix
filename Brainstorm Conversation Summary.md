## **Project Brief: Pocket URL Studio (Antigravity Handoff)**

A zero-server, browser-based musical instrument, modular studio, and vertical Mixtape player where an entire 30–32 second audiovisual performance—**music, reactive visuals, and the custom instrument rig used to play it**—compresses into a single shareable URL \#fragment.

## **Core Architecture (Locked Decisions)**

| Layer | Decision | Why It Won |
| :---- | :---- | :---- |
| **Transport & Privacy** | Static client app \+ \#v1. (deflate-raw \+ Base64URL) and optional \#e1. (Web Crypto AES-256-GCM) | \#fragments never hit a server—uncensored, unmonitored, unkillable cartridges; optional real encryption. |
| **Audio Engine** | **ZzFXM+ Hybrid** (keithclark/ZzFXM) | Live play uses real-time Web Audio \+ sensors, then records into ZzFXM tracker patterns \+ micro-timing/breath curves (**\~250–480 chars** for 32s, 4 voices). |
| **Visual Engine** | **TWGL (WebGL) \+ Generic Primitive Engine** | Base app stays 100% generic (SVG path drawer, arc/row/grid/ring layouts, pendulum/bounce/spin physics, lookahead comets, ribbons, particles, shader runner). Zero hardcoded song art—shapes, palettes, voice bindings, and optional custom GLSL travel in the URL. |
| **Studio Primitives** | **6×4 Snap Grid \+ Band Decks \+ Code Flip** | Tactile thumb-friendly pads/faders stacked across synced track tabs (Drums/Bass/Lead/FX); flipping any rig exposes its editable JSON/DSL/GLSL recipe. |
| **Sensors & Skill Scaling** | **Progressive Layers** backed by a Sensor Matrix / Formula Engine | Routes mic breath, gyro tilt, shake/accel, multi-touch, and camera light to any audio or visual parameter; scales smoothly from Novice → Tinkerer → Vibe Coder → Programmer → Musician. |
| **Look & Feel** | Light-mode default styled with **Kenney UI Pack** (CC0) | Playful Mario Maker / pocket-gadget feel at 1 byte per skin; expandable to WinAmp-style themes. |

## **Validated URL Weight Benchmarks (32s, 4 Voices)**

* **Audio only (ZzFXM+):** \~250–350 chars  
* **Audio \+ Declarative Visual Rig (SVG paths, layouts, physics, note triggers):** \~935 chars  
* **Audio \+ Rig \+ Custom GLSL Backdrop Shader:** \~1,518 chars  
* **Target Cap:** Keep Pocket/QR tier **under 2,000 chars** with a live **URL Golf Meter** (larger payloads still work for pasted Mixtapes).  
* **Note on Photos/Webcam (Deferred to Phase 2+):** We benchmarked 1-bit Bayer+XOR, 2-bit Riso, Y2K JPEG sprites, Headerless 8×8 DCT, and PS2 3D/face puppets. Best future fit is feeding 3–6 compressed webcam/photo keyframes into TWGL as a reactive texture (uTex) so every re-recording is personally stamped.

## **Phased Build Plan**

> 1. **Phase 1 — Pure Viewer & Generic Primitive Engine:** Minimal light-mode 9:16 vertical Mixtape player (paste lists of \#v1./\#e1. URLs to scroll/loop seamlessly), ZzFXM+ playback, generic TWGL \+ 2D note-activated visual renderer, and a discreet URL inspector/golf meter.  
> 2. **Phase 2 — Playable Instrument & Live Recorder:** Horizontal "pocket harmonica" play mode (Kenney UI skin), foolproof note layouts (e.g., 3-key riff \+ Flip Set / ChordBuddy style), mic breath \+ phone sensor inputs, live 30s recording to ZzFXM+ and visual triggers, plus optional webcam snapshot textures (uTex).  
> 3. **Phase 3 — Full Modular Studio:** 6×4 Snap Grid editor, 4-Deck Band Looper, DAW-style section-looping choreography editor, Sensor Patch Matrix, and 1-tap Code Flip (JSON/DSL \+ custom GLSL) so viewers can tap **Play This Rig** to clone, remix, or code-golf any cartridge.