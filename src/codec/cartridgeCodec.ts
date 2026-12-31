import {
  type CapColorToken,
  type Cartridge,
  type CinemaActor,
  type CinemaScene,
  type DeckModule,
  type GolfStats,
  type LayoutTuple,
  type ModuleKind,
  type RigLayerDef,
  CAP_COLOR_MAP,
  GRID_COLS,
  GRID_ROWS,
  POCKET_CAP_CHARS,
  WrongPassphraseError
} from '../types/cartridge';

const ALLOWED_MODULE_KINDS: ReadonlySet<string> = new Set<ModuleKind>(['pad', 'strip', 'knob', 'fader', 'toggle', 'oled']);
const HEX_COLOR_RE = /^#[0-9a-fA-F]{3,6}$/;

/** Escape untrusted text from #v1./#e1. URLs before inserting into HTML */
export function escapeHtml(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + 0x8000)));
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array {
  let s = str.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function deflateBytes(raw: Uint8Array): Promise<{ compressed: boolean; bytes: Uint8Array }> {
  if (typeof CompressionStream !== 'undefined') {
    try {
      const cs = new CompressionStream('deflate-raw');
      const writer = cs.writable.getWriter();
      writer.write(new Uint8Array(raw) as unknown as BufferSource);
      writer.close();
      const buf = await new Response(cs.readable).arrayBuffer();
      return { compressed: true, bytes: new Uint8Array(buf) };
    } catch {
      // Fallback to uncompressed
    }
  }
  return { compressed: false, bytes: raw };
}

async function inflateBytes(compressed: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('DecompressionStream is not supported in this browser');
  }
  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  writer.write(new Uint8Array(compressed) as unknown as BufferSource);
  writer.close();
  const buf = await new Response(ds.readable).arrayBuffer();
  return new Uint8Array(buf);
}

function r2(n: number): number {
  return Math.round(n * 100) / 100;
}

function compactCinemaForEncode(mv: CinemaScene[]): CinemaScene[] {
  return mv.map((sc) => {
    const out: CinemaScene = { t: r2(sc.t), cast: [] };
    if (sc.env) out.env = sc.env;
    if (sc.cam && sc.cam !== 'static') out.cam = sc.cam;
    if (sc.tr && sc.tr !== 'cut') out.tr = sc.tr;
    if (sc.gr && sc.gr !== 'clean') out.gr = sc.gr;
    if (sc.fx && sc.fx !== 'clean' && !out.gr) out.gr = sc.fx;
    if (sc.txt) out.txt = sc.txt;
    if (sc.sub) out.sub = sc.sub;
    if (sc.ts) out.ts = sc.ts;
    if (sc.wx) out.wx = sc.wx;
    out.cast = (sc.cast || []).map((a) => {
      const ca: CinemaActor = { s: a.s, p: [r2(a.p[0]), r2(a.p[1])] };
      if (a.to) ca.to = [r2(a.to[0]), r2(a.to[1])];
      if (a.z !== undefined && a.z !== 1) ca.z = r2(a.z);
      if (a.z2 !== undefined) ca.z2 = r2(a.z2);
      if (a.op !== undefined && a.op !== 1) ca.op = r2(a.op);
      if (a.op2 !== undefined) ca.op2 = r2(a.op2);
      if (a.bl !== undefined && a.bl !== 0) ca.bl = r2(a.bl);
      if (a.bl2 !== undefined) ca.bl2 = r2(a.bl2);
      if (a.r !== undefined && a.r !== 0) ca.r = Math.round(a.r);
      if (a.r2 !== undefined) ca.r2 = Math.round(a.r2);
      if (a.fl) ca.fl = 1;
      if (a.c) ca.c = a.c;
      if (a.c2) ca.c2 = a.c2;
      if (a.v !== undefined && a.v !== 0) ca.v = a.v;
      if (a.mat) ca.mat = a.mat;
      if (a.flt) ca.flt = a.flt;
      if (a.a && a.a !== 'drift') ca.a = a.a;
      if (a.mc) ca.mc = 1;
      if (a.say) ca.say = a.say;
      return ca;
    });
    return out;
  });
}

/** Strip runtime-only keys (like module `id`) before serializing into compact URL payloads */
export function sanitizeCartridgeForEncode(cart: Cartridge): Cartridge {
  const clean: Cartridge = {
    t: cart.t,
    bpm: Math.round(cart.bpm * 10) / 10,
    spb: cart.spb,
    i: cart.i,
    p: cart.p,
    s: cart.s,
    acts: cart.acts,
    shapes: cart.shapes,
    rigs: cart.rigs,
    g: cart.g
  };
  if (cart.skin !== undefined && cart.skin !== 0) {
    clean.skin = cart.skin;
  }
  if (cart.deck && cart.deck.length > 0) {
    clean.deck = cart.deck.map((mod) => {
      const m: DeckModule = { k: mod.k, x: mod.x, y: mod.y, w: mod.w, h: mod.h };
      if (mod.v !== undefined) m.v = mod.v;
      if (mod.m !== undefined) m.m = mod.m;
      if (mod.n !== undefined) m.n = mod.n;
      if (mod.l !== undefined && mod.l !== '') m.l = mod.l;
      if (mod.c !== undefined) m.c = mod.c;
      if (mod.val !== undefined) m.val = r2(mod.val);
      return m;
    });
  }
  if (cart.mv && cart.mv.length > 0) {
    clean.mv = compactCinemaForEncode(cart.mv);
  }
  return clean;
}

function sanitizeFiniteNumber(v: unknown, fallback: number, min: number, max: number): number {
  const n = typeof v === 'number' && Number.isFinite(v) ? v : fallback;
  return Math.max(min, Math.min(max, n));
}

function sanitizeHex(v: unknown, fallback: string): string {
  return typeof v === 'string' && HEX_COLOR_RE.test(v.trim()) ? v.trim() : fallback;
}

function sanitizeLayout(raw: unknown): LayoutTuple {
  if (!Array.isArray(raw) || typeof raw[0] !== 'string') return ['row', 0.15, 0.85, 0.5];
  const type = raw[0];
  const nums = (idx: number, fb: number) => (typeof raw[idx] === 'number' && Number.isFinite(raw[idx]) ? raw[idx] : fb);
  if (type === 'arc') return ['arc', nums(1, 0.5), nums(2, 0.5), nums(3, 0.35), nums(4, 0.15), nums(5, 3.2), nums(6, 6.2)];
  if (type === 'row') return ['row', nums(1, 0.15), nums(2, 0.85), nums(3, 0.5)];
  if (type === 'ring') return ['ring', nums(1, 0.5), nums(2, 0.5), nums(3, 0.32), nums(4, 0.2), nums(5, 0.15)];
  if (type === 'stairs') return ['stairs', nums(1, 0.15), nums(2, 0.85), nums(3, 0.65), nums(4, 0.35)];
  if (type === 'grid') return ['grid', Math.max(1, Math.min(16, Math.round(nums(1, 4)))), nums(2, 0.2), nums(3, 0.8), nums(4, 0.3), nums(5, 0.7)];
  if (type === 'spiral') return ['spiral', nums(1, 0.5), nums(2, 0.5), nums(3, 0.08), nums(4, 0.4), nums(5, 1.5), nums(6, 0.6)];
  if (type === 'wave') return ['wave', nums(1, 0.14), nums(2, 0.86), nums(3, 0.5), nums(4, 0.1), nums(5, 1.2)];
  return ['row', 0.15, 0.85, 0.5];
}

function sanitizeToken(v: unknown, maxLen = 18): string | undefined {
  if (typeof v !== 'string') return undefined;
  const clean = v.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, maxLen);
  return clean || undefined;
}

function sanitizeActorColor(v: unknown): string | undefined {
  if (typeof v !== 'string') return undefined;
  const s = v.trim();
  if (s === 'c1' || s === 'c2' || s === 'c3') return s;
  return HEX_COLOR_RE.test(s) ? s : undefined;
}

function sanitizeFilterTokens(v: unknown): string | undefined {
  if (typeof v !== 'string') return undefined;
  const clean = v
    .replace(/[^a-zA-Z0-9_,\-\s]/g, '')
    .trim()
    .slice(0, 32);
  return clean || undefined;
}

function sanitizeCinema(raw: unknown): CinemaScene[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out: CinemaScene[] = [];
  for (const item of raw.slice(0, 8)) {
    if (!item || typeof item !== 'object') continue;
    const sc = item as Partial<CinemaScene>;
    const cast: CinemaActor[] = [];
    if (Array.isArray(sc.cast)) {
      for (const act of sc.cast.slice(0, 10)) {
        if (!act || typeof act !== 'object') continue;
        const a = act as Partial<CinemaActor>;
        const s = sanitizeToken(a.s, 18);
        if (!s || !Array.isArray(a.p) || a.p.length < 2) continue;
        const cleanA: CinemaActor = {
          s,
          p: [sanitizeFiniteNumber(a.p[0], 0.5, -0.5, 1.5), sanitizeFiniteNumber(a.p[1], 0.5, -0.5, 1.5)]
        };
        if (Array.isArray(a.to) && a.to.length >= 2) {
          cleanA.to = [sanitizeFiniteNumber(a.to[0], cleanA.p[0], -0.5, 1.5), sanitizeFiniteNumber(a.to[1], cleanA.p[1], -0.5, 1.5)];
        }
        if (typeof a.z === 'number' && Number.isFinite(a.z)) cleanA.z = sanitizeFiniteNumber(a.z, 1, 0.08, 5);
        if (typeof a.z2 === 'number' && Number.isFinite(a.z2)) cleanA.z2 = sanitizeFiniteNumber(a.z2, 1, 0.08, 5);
        if (typeof a.op === 'number' && Number.isFinite(a.op)) cleanA.op = sanitizeFiniteNumber(a.op, 1, 0, 1);
        if (typeof a.op2 === 'number' && Number.isFinite(a.op2)) cleanA.op2 = sanitizeFiniteNumber(a.op2, 1, 0, 1);
        if (typeof a.bl === 'number' && Number.isFinite(a.bl)) cleanA.bl = sanitizeFiniteNumber(a.bl, 0, 0, 24);
        if (typeof a.bl2 === 'number' && Number.isFinite(a.bl2)) cleanA.bl2 = sanitizeFiniteNumber(a.bl2, 0, 0, 24);
        if (typeof a.r === 'number' && Number.isFinite(a.r)) cleanA.r = sanitizeFiniteNumber(a.r, 0, -720, 720);
        if (typeof a.r2 === 'number' && Number.isFinite(a.r2)) cleanA.r2 = sanitizeFiniteNumber(a.r2, 0, -1080, 1080);
        if (a.fl) cleanA.fl = 1;
        const c = sanitizeActorColor(a.c);
        if (c) cleanA.c = c;
        const c2 = sanitizeActorColor(a.c2);
        if (c2) cleanA.c2 = c2;
        if (typeof a.v === 'number' && Number.isFinite(a.v)) cleanA.v = Math.max(0, Math.min(3, Math.round(a.v)));
        const mat = sanitizeToken(a.mat, 14);
        if (mat) cleanA.mat = mat;
        const flt = sanitizeFilterTokens(a.flt);
        if (flt) cleanA.flt = flt;
        const anim = sanitizeToken(a.a, 14);
        if (anim) cleanA.a = anim;
        if (a.mc) cleanA.mc = 1;
        if (typeof a.say === 'string' && a.say.trim()) cleanA.say = a.say.trim().slice(0, 22);
        cast.push(cleanA);
      }
    }
    const cleanSc: CinemaScene = {
      t: sanitizeFiniteNumber(sc.t, 0, 0, 1),
      cast
    };
    const env = sanitizeToken(sc.env, 18);
    if (env) cleanSc.env = env;
    const cam = sanitizeToken(sc.cam, 14);
    if (cam) cleanSc.cam = cam;
    const tr = sanitizeToken(sc.tr, 14);
    if (tr) cleanSc.tr = tr;
    const gr = sanitizeToken(sc.gr || sc.fx, 14);
    if (gr) cleanSc.gr = gr;
    const ts = sanitizeToken(sc.ts, 12);
    if (ts) cleanSc.ts = ts;
    const wx = sanitizeToken(sc.wx, 14);
    if (wx) cleanSc.wx = wx;
    if (typeof sc.txt === 'string' && sc.txt.trim()) cleanSc.txt = sc.txt.trim().slice(0, 28);
    if (typeof sc.sub === 'string' && sc.sub.trim()) cleanSc.sub = sc.sub.trim().slice(0, 34);
    out.push(cleanSc);
  }
  if (out.length === 0) return undefined;
  out.sort((a, b) => a.t - b.t);
  return out;
}

function sanitizeDeck(raw: unknown): DeckModule[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out: DeckModule[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const m = item as Partial<DeckModule>;
    if (typeof m.k !== 'string' || !ALLOWED_MODULE_KINDS.has(m.k)) continue;
    const x = Math.round(sanitizeFiniteNumber(m.x, 0, 0, GRID_COLS - 1));
    const y = Math.round(sanitizeFiniteNumber(m.y, 0, 0, GRID_ROWS - 1));
    const w = Math.round(sanitizeFiniteNumber(m.w, 1, 1, GRID_COLS - x));
    const h = Math.round(sanitizeFiniteNumber(m.h, 1, 1, GRID_ROWS - y));
    if (!canPlaceModule(out, x, y, w, h)) continue;

    const clean: DeckModule = { k: m.k as ModuleKind, x, y, w, h };
    if (typeof m.v === 'number' && Number.isFinite(m.v)) clean.v = Math.max(0, Math.min(3, Math.round(m.v)));
    if (typeof m.m === 'string') clean.m = m.m.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 18);
    if (typeof m.n === 'number' && Number.isFinite(m.n)) {
      clean.n = Math.max(12, Math.min(108, Math.round(m.n)));
    } else if (Array.isArray(m.n)) {
      const arr = m.n.filter((x): x is number => typeof x === 'number' && Number.isFinite(x)).slice(0, 16).map((x) => Math.max(12, Math.min(108, Math.round(x))));
      if (arr.length > 0) clean.n = arr;
    }
    if (typeof m.l === 'string') clean.l = m.l.trim().slice(0, 12);
    if (typeof m.c === 'string' && Object.hasOwn(CAP_COLOR_MAP, m.c)) clean.c = m.c as CapColorToken;
    if (typeof m.val === 'number' && Number.isFinite(m.val)) clean.val = Math.max(0, Math.min(1, m.val));
    out.push(clean);
  }
  return out.length > 0 ? out : undefined;
}

export function normalizeCartridge(raw: unknown): Cartridge {
  if (!raw || typeof raw !== 'object') throw new Error('Invalid cartridge JSON');
  const c = raw as Partial<Cartridge>;
  if (!Array.isArray(c.i) || !Array.isArray(c.p) || !Array.isArray(c.s)) {
    throw new Error('Cartridge missing audio arrays (i, p, s)');
  }

  // Sanitize 4 instrument parameter arrays
  const defaultInst = [0.85, 220, 0.005, 0.08, 0.22, 1, 1.0, 0, 0, 0, 0, 0.7, 0.04];
  const instruments: number[][] = [];
  for (let v = 0; v < 4; v++) {
    const src = Array.isArray(c.i[v]) ? c.i[v] : defaultInst;
    instruments.push(
      src.slice(0, 13).map((x, idx) => (typeof x === 'number' && Number.isFinite(x) ? x : defaultInst[idx] ?? 0))
    );
  }

  // Sanitize patterns
  const patterns: number[][][] = c.p.slice(0, 64).map((pat) => {
    if (!Array.isArray(pat)) return [[0], [0], [0], [0]];
    const outPat: number[][] = [];
    for (let v = 0; v < 4; v++) {
      const ch = Array.isArray(pat[v]) ? pat[v] : [0];
      outPat.push(
        ch.slice(0, 128).map((val) => {
          if (typeof val !== 'number' || !Number.isFinite(val)) return 0;
          if (val === -1) return -1;
          if (val <= 0) return 0;
          return Math.max(12, Math.min(108, Math.round(val)));
        })
      );
    }
    return outPat;
  });
  if (patterns.length === 0) patterns.push([[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]);

  // Sanitize sequence indices
  const maxPat = patterns.length - 1;
  const seq = c.s
    .slice(0, 64)
    .map((idx) => (typeof idx === 'number' && Number.isFinite(idx) ? Math.max(0, Math.min(maxPat, Math.round(idx))) : 0));
  if (seq.length === 0) seq.push(0);

  // Sanitize acts
  const acts: [number, string, string, string][] = [];
  if (Array.isArray(c.acts)) {
    for (const a of c.acts.slice(0, 8)) {
      if (Array.isArray(a) && a.length >= 4) {
        acts.push([
          sanitizeFiniteNumber(a[0], 0, 0, 1),
          sanitizeHex(a[1], '#101418'),
          sanitizeHex(a[2], '#ff5000'),
          sanitizeHex(a[3], '#f4f2ec')
        ]);
      }
    }
  }
  if (acts.length === 0) acts.push([0, '#101418', '#ff5000', '#f4f2ec']);
  acts.sort((a, b) => a[0] - b[0]);

  // Sanitize SVG shapes
  const shapes: Record<string, string> = {};
  if (c.shapes && typeof c.shapes === 'object') {
    for (const k of Object.keys(c.shapes).slice(0, 24)) {
      const val = (c.shapes as Record<string, unknown>)[k];
      if (typeof val === 'string' && val.length <= 2000) {
        shapes[k] = val;
      }
    }
  }
  if (Object.keys(shapes).length === 0) shapes.box = 'M-8,-8 L8,-8 L8,8 L-8,8 Z';

  // Sanitize rig layers (cap `n` to 64 to prevent untrusted DoS)
  const rigs: RigLayerDef[] = [];
  if (Array.isArray(c.rigs)) {
    for (const r of c.rigs.slice(0, 16)) {
      if (!r || typeof r !== 'object') continue;
      const rd = r as Partial<RigLayerDef>;
      if (typeof rd.shape !== 'string') continue;
      rigs.push({
        v: Math.max(0, Math.min(3, Math.round(sanitizeFiniteNumber(rd.v, 0, 0, 3)))),
        n: Math.max(1, Math.min(64, Math.round(sanitizeFiniteNumber(rd.n, 1, 1, 64)))),
        shape: rd.shape,
        sub: typeof rd.sub === 'string' ? rd.sub : undefined,
        col: rd.col === 'c1' || rd.col === 'c2' || rd.col === 'c3' ? rd.col : 'c2',
        size: sanitizeFiniteNumber(rd.size, 1, 0.01, 4),
        taper: rd.taper ? 1 : undefined,
        layout: sanitizeLayout(rd.layout),
        phys: Array.isArray(rd.phys) ? (rd.phys as RigLayerDef['phys']) : ['pulse', 0.35, 4],
        fx: Array.isArray(rd.fx) ? rd.fx.filter((f): f is string => typeof f === 'string').slice(0, 10) : []
      });
    }
  }

  const skinVal = typeof c.skin === 'number' && Number.isFinite(c.skin) ? Math.max(0, Math.min(2, Math.round(c.skin))) : 0;

  return {
    t: typeof c.t === 'string' && c.t.trim() ? c.t.trim().slice(0, 40) : 'Untitled Cartridge',
    bpm: sanitizeFiniteNumber(c.bpm, 120, 40, 260),
    spb: Math.round(sanitizeFiniteNumber(c.spb, 4, 1, 8)),
    i: instruments,
    p: patterns,
    s: seq,
    acts,
    shapes,
    rigs,
    g: typeof c.g === 'string' ? c.g.slice(0, 12000) : 'void main(){gl_FragColor=vec4(u_c1,1.0);}',
    skin: skinVal,
    deck: sanitizeDeck(c.deck),
    mv: sanitizeCinema(c.mv)
  };
}

export async function encodeV1(cart: Cartridge): Promise<string> {
  const clean = sanitizeCartridgeForEncode(cart);
  const raw = new TextEncoder().encode(JSON.stringify(clean));
  const res = await deflateBytes(raw);
  return (res.compressed ? '#v1.d.' : '#v1.r.') + toBase64Url(res.bytes);
}

export async function decodeV1(hashStr: string): Promise<Cartridge> {
  const clean = (hashStr || '').trim();
  const idx = clean.indexOf('#v1.');
  if (idx === -1) throw new Error('Missing #v1. prefix');
  const frag = clean.slice(idx).split(/\s/)[0];
  if (frag.startsWith('#v1.d.')) {
    const compressed = fromBase64Url(frag.slice(6));
    const raw = await inflateBytes(compressed);
    return normalizeCartridge(JSON.parse(new TextDecoder().decode(raw)));
  }
  if (frag.startsWith('#v1.r.')) {
    const raw = fromBase64Url(frag.slice(6));
    return normalizeCartridge(JSON.parse(new TextDecoder().decode(raw)));
  }
  throw new Error('Unsupported #v1. format');
}

function assertSubtleCrypto(): void {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('Encryption requires HTTPS or localhost');
  }
}

async function deriveAesKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  assertSubtleCrypto();
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase) as unknown as BufferSource,
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: new Uint8Array(salt) as unknown as BufferSource,
      iterations: 100000,
      hash: 'SHA-256'
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encodeE1(cart: Cartridge, passphrase: string): Promise<string> {
  assertSubtleCrypto();
  if (!passphrase) throw new Error('Passphrase required for #e1. encryption');
  const clean = sanitizeCartridgeForEncode(cart);
  const jsonBytes = new TextEncoder().encode(JSON.stringify(clean));
  const payload = await deflateBytes(jsonBytes);
  const framed = new Uint8Array(1 + payload.bytes.length);
  framed[0] = payload.compressed ? 1 : 0;
  framed.set(payload.bytes, 1);

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(passphrase, salt);
  const cipher = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv as unknown as BufferSource }, key, framed as unknown as BufferSource)
  );

  const packed = new Uint8Array(16 + 12 + cipher.length);
  packed.set(salt, 0);
  packed.set(iv, 16);
  packed.set(cipher, 28);
  return '#e1.' + toBase64Url(packed);
}

export async function decodeE1(hashStr: string, passphrase: string): Promise<Cartridge> {
  assertSubtleCrypto();
  const clean = (hashStr || '').trim();
  const idx = clean.indexOf('#e1.');
  if (idx === -1) throw new Error('Missing #e1. prefix');
  const b64 = clean.slice(idx + 4).split(/\s/)[0];
  const packed = fromBase64Url(b64);
  if (packed.length < 44) throw new WrongPassphraseError('Encrypted #e1. payload too short');

  const salt = packed.subarray(0, 16);
  const iv = packed.subarray(16, 28);
  const cipher = packed.subarray(28);
  const key = await deriveAesKey(passphrase, salt);

  let plainBuf: ArrayBuffer;
  try {
    plainBuf = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: new Uint8Array(iv) as unknown as BufferSource },
      key,
      new Uint8Array(cipher) as unknown as BufferSource
    );
  } catch {
    throw new WrongPassphraseError();
  }

  const framed = new Uint8Array(plainBuf);
  const isDeflated = framed[0] === 1;
  const body = framed.subarray(1);
  const raw = isDeflated ? await inflateBytes(body) : body;
  return normalizeCartridge(JSON.parse(new TextDecoder().decode(raw)));
}

export function extractHashesFromText(text: string): string[] {
  const matches = (text || '').match(/(?:#v1\.[dr]\.[A-Za-z0-9\-_]+|#e1\.[A-Za-z0-9\-_]+)/g);
  return matches ? Array.from(new Set(matches)) : [];
}

async function measureSectionChars(obj: unknown): Promise<number> {
  const raw = new TextEncoder().encode(JSON.stringify(obj));
  const res = await deflateBytes(raw);
  return Math.ceil((res.bytes.length * 4) / 3);
}

export async function measureGolfStats(cart: Cartridge, hashStr: string): Promise<GolfStats> {
  const clean = sanitizeCartridgeForEncode(cart);
  const [audioCh, rigCh, glslCh, deckCh] = await Promise.all([
    measureSectionChars({ bpm: clean.bpm, spb: clean.spb, i: clean.i, p: clean.p, s: clean.s }),
    measureSectionChars({ t: clean.t, acts: clean.acts, shapes: clean.shapes, rigs: clean.rigs, mv: clean.mv }),
    measureSectionChars({ g: clean.g }),
    clean.deck && clean.deck.length ? measureSectionChars({ deck: clean.deck }) : Promise.resolve(0)
  ]);
  const totalChars = hashStr.length;
  return {
    totalChars,
    audioCh,
    rigCh,
    glslCh,
    deckCh,
    overPocketCap: totalChars > POCKET_CAP_CHARS
  };
}

let moduleIdCounter = 1;
export function assignModuleIds(modules: DeckModule[]): DeckModule[] {
  return modules.map((m) => ({
    ...m,
    id: m.id || `m_${moduleIdCounter++}`
  }));
}

export function extractUniqueVoiceNotes(cart: Cartridge, voice: number, fallback: number[]): number[] {
  const set = new Set<number>();
  for (const pat of cart.p) {
    const ch = pat?.[voice];
    if (!ch) continue;
    for (const val of ch) {
      if (val > 0) set.add(val);
    }
  }
  const sorted = Array.from(set).sort((a, b) => a - b);
  return sorted.length > 0 ? sorted : fallback;
}

export function canPlaceModule(
  modules: DeckModule[],
  x: number,
  y: number,
  w: number,
  h: number,
  ignoreId?: string
): boolean {
  if (!Number.isInteger(x) || !Number.isInteger(y) || !Number.isInteger(w) || !Number.isInteger(h)) {
    return false;
  }
  if (x < 0 || y < 0 || w < 1 || h < 1 || x + w > GRID_COLS || y + h > GRID_ROWS) return false;
  for (const m of modules) {
    if (ignoreId && m.id === ignoreId) continue;
    const overlapX = x < m.x + m.w && x + w > m.x;
    const overlapY = y < m.y + m.h && y + h > m.y;
    if (overlapX && overlapY) return false;
  }
  return true;
}

/** Ensures any PoC cartridge without an explicit `deck` gets a smart, playable 6x4 pegboard rig */
export function ensureDeck(cart: Cartridge): DeckModule[] {
  if (cart.deck && cart.deck.length > 0) {
    const valid: DeckModule[] = [];
    for (const mod of cart.deck) {
      if (canPlaceModule(valid, mod.x, mod.y, mod.w, mod.h)) {
        valid.push({ ...mod });
      }
    }
    if (valid.length > 0) return assignModuleIds(valid);
  }

  const v0Notes = extractUniqueVoiceNotes(cart, 0, [60, 62, 64, 67, 69, 72]);
  const stripNotes = v0Notes.slice(0, 4);
  while (stripNotes.length < 4) stripNotes.push(stripNotes[stripNotes.length - 1] + 2);
  const bassNotes = extractUniqueVoiceNotes(cart, 1, [36, 43]);

  const autoDeck: DeckModule[] = [
    { k: 'pad', x: 0, y: 0, w: 2, h: 2, v: 0, m: 'step', l: 'MELODY', c: 'o' },
    { k: 'pad', x: 2, y: 0, w: 2, h: 2, v: 2, m: 'harm', l: 'HARM', c: 'g' },
    { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'SCOPE' },
    { k: 'toggle', x: 4, y: 1, w: 1, h: 1, v: 1, m: 'groove', l: 'BASS', c: 'b', val: 1 },
    { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: 'DRUM', c: 'y', val: 1 },
    { k: 'strip', x: 0, y: 2, w: 4, h: 1, v: 0, m: 'scale', n: stripNotes, l: 'KEYS', c: 'c' },
    { k: 'knob', x: 0, y: 3, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: Math.max(0, Math.min(1, (cart.bpm - 75) / 105)) },
    { k: 'knob', x: 1, y: 3, w: 1, h: 1, m: 'k0', l: 'GLOW', val: 0.5 },
    { k: 'pad', x: 2, y: 3, w: 1, h: 1, v: 1, m: 'note', n: bassNotes[0], l: 'BASS', c: 'b' },
    { k: 'pad', x: 3, y: 3, w: 1, h: 1, m: 'perf_stutter', l: 'STTR', c: 'o' },
    { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'TONE', val: 0.78 }
  ];
  return assignModuleIds(autoDeck);
}
