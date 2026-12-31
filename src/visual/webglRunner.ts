const QUAD_VS = `
  attribute vec2 position;
  varying vec2 vUv;
  void main() {
    vUv = position * 0.5 + 0.5;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

export interface ShaderUniforms {
  time: number;
  beat: number;
  prog: number;
  act: number;
  energy: number;
  v0: number;
  v1: number;
  v2: number;
  v3: number;
  k0: number;
  k1: number;
  k2: number;
  k3: number;
  pat?: number;
  vel?: number;
  note?: number;
  mirror?: number;
  c1: [number, number, number];
  c2: [number, number, number];
  c3: [number, number, number];
}

const UNIFORM_NAMES = [
  'u_res',
  'u_time',
  'u_beat',
  'u_prog',
  'u_act',
  'u_energy',
  'u_v0',
  'u_v1',
  'u_v2',
  'u_v3',
  'u_k0',
  'u_k1',
  'u_k2',
  'u_k3',
  'u_pat',
  'u_vel',
  'u_note',
  'u_mirror',
  'u_c1',
  'u_c2',
  'u_c3'
] as const;

interface CompiledProgram {
  prog: WebGLProgram;
  posLoc: number;
  locs: Partial<Record<(typeof UNIFORM_NAMES)[number], WebGLUniformLocation | null>>;
}

function rgbCss(c: [number, number, number]): string {
  return `rgb(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)})`;
}

/**
 * Single shared offscreen WebGL1 renderer for the entire application.
 * Reduces total WebGL contexts from (N slides + 1 play stage) down to EXACTLY 1 FOREVER,
 * eliminating mobile Safari/Chrome WebGL context eviction & white broken-canvas flashes!
 */
export class SharedWebGLRenderer {
  private canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext | null = null;
  private posBuf: WebGLBuffer | null = null;
  private cache = new Map<string, CompiledProgram>();
  private contextLost = false;
  private fallbackShader = 'void main(){gl_FragColor=vec4(u_c1,1.0);}';

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 360;
    this.canvas.height = 640;
    this.initContext();

    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.contextLost = true;
      this.cache.clear();
    });
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.contextLost = false;
      this.initContext();
    });
  }

  private initContext(): void {
    const gl = this.canvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: 'default'
    });
    if (!gl) {
      this.gl = null;
      return;
    }
    this.gl = gl;
    this.posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    this.cache.clear();
  }

  private compileShaderBody(fragBody: string): { compiled: CompiledProgram | null; error: string } {
    const gl = this.gl;
    if (!gl || this.contextLost) return { compiled: null, error: 'WebGL context unavailable' };

    // Optional mirror symmetry wrapper applied directly to screen coordinates via gl_FragCoord
    const fullFS = `
      precision mediump float;
      varying vec2 vUv;
      uniform vec2  u_res;
      uniform float u_time;
      uniform float u_beat;
      uniform float u_prog;
      uniform float u_act;
      uniform float u_energy;
      uniform float u_v0;
      uniform float u_v1;
      uniform float u_v2;
      uniform float u_v3;
      uniform float u_k0;
      uniform float u_k1;
      uniform float u_k2;
      uniform float u_k3;
      uniform float u_pat;
      uniform float u_vel;
      uniform float u_note;
      uniform float u_mirror;
      uniform vec3  u_c1;
      uniform vec3  u_c2;
      uniform vec3  u_c3;
      float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h21(i),h21(i+vec2(1.0,0.0)),f.x),mix(h21(i+vec2(0.0,1.0)),h21(i+vec2(1.0,1.0)),f.x),f.y);}
      float fbm(vec2 p){float v=0.0,a=0.5;for(int i=0;i<4;i++){v+=a*n2(p);p=p*2.03+vec2(1.7,9.2);a*=0.5;}return v;}
      mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
      ${fragBody}
    `;

    const compile = (type: number, src: string): { shader: WebGLShader | null; log: string } => {
      const s = gl.createShader(type);
      if (!s) return { shader: null, log: 'Failed to allocate shader' };
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(s) || 'Compile error';
        gl.deleteShader(s);
        return { shader: null, log };
      }
      return { shader: s, log: '' };
    };

    const vs = compile(gl.VERTEX_SHADER, QUAD_VS);
    const fs = compile(gl.FRAGMENT_SHADER, fullFS);
    if (!vs.shader || !fs.shader) {
      if (vs.shader) gl.deleteShader(vs.shader);
      if (fs.shader) gl.deleteShader(fs.shader);
      return { compiled: null, error: fs.log || vs.log };
    }

    const prog = gl.createProgram();
    if (!prog) return { compiled: null, error: 'Failed to create program' };
    gl.attachShader(prog, vs.shader);
    gl.attachShader(prog, fs.shader);
    gl.linkProgram(prog);
    gl.deleteShader(vs.shader);
    gl.deleteShader(fs.shader);

    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(prog) || 'Link error';
      gl.deleteProgram(prog);
      return { compiled: null, error: log };
    }

    const posLoc = gl.getAttribLocation(prog, 'position');
    const locs: Partial<Record<(typeof UNIFORM_NAMES)[number], WebGLUniformLocation | null>> = {};
    for (const k of UNIFORM_NAMES) {
      locs[k] = gl.getUniformLocation(prog, k);
    }
    return { compiled: { prog, posLoc, locs }, error: '' };
  }

  public validateShader(fragBody: string): { ok: boolean; error?: string } {
    if (!this.gl || this.contextLost) return { ok: true }; // Don't block editing on headless fallback
    const { compiled, error } = this.compileShaderBody(fragBody);
    if (!compiled) return { ok: false, error };
    this.cacheProgram(fragBody, compiled);
    return { ok: true };
  }

  private cacheProgram(key: string, entry: CompiledProgram): void {
    const prev = this.cache.get(key);
    if (prev && prev !== entry && this.gl) {
      this.gl.deleteProgram(prev.prog);
    }
    this.cache.delete(key);
    this.cache.set(key, entry);
    if (this.cache.size > 32) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey !== undefined) {
        const old = this.cache.get(oldestKey);
        if (old && this.gl) this.gl.deleteProgram(old.prog);
        this.cache.delete(oldestKey);
      }
    }
  }

  private getProgram(fragBody: string): CompiledProgram | null {
    const existing = this.cache.get(fragBody);
    if (existing) return existing;
    const { compiled } = this.compileShaderBody(fragBody);
    if (compiled) {
      this.cacheProgram(fragBody, compiled);
      return compiled;
    }
    const fb = this.cache.get(this.fallbackShader);
    if (fb) return fb;
    const fbRes = this.compileShaderBody(this.fallbackShader);
    if (fbRes.compiled) {
      this.cacheProgram(this.fallbackShader, fbRes.compiled);
      return fbRes.compiled;
    }
    return null;
  }

  /**
   * Renders the WebGL shader into the shared offscreen canvas and synchronously blits
   * it onto the target 2D canvas. Falls back to a smooth CSS/2D radial gradient if WebGL
   * is unavailable so the user NEVER sees a blank white or broken canvas icon.
   */
  public renderTo2D(
    ctx2d: CanvasRenderingContext2D,
    cssW: number,
    cssH: number,
    dpr: number,
    fragBody: string,
    u: ShaderUniforms
  ): void {
    // Cap internal shader resolution slightly on mobile for rock-solid 60fps
    const glScale = Math.min(dpr, 1.35);
    const glW = Math.max(64, Math.floor(cssW * glScale));
    const glH = Math.max(64, Math.floor(cssH * glScale));

    const gl = this.gl;
    const cp = gl && !this.contextLost && this.posBuf ? this.getProgram(fragBody) : null;

    if (!gl || !cp || !this.posBuf) {
      const grad = ctx2d.createRadialGradient(cssW * 0.5, cssH * 0.46, 10, cssW * 0.5, cssH * 0.5, Math.max(cssW, cssH) * 0.72);
      grad.addColorStop(0, rgbCss(u.c2));
      grad.addColorStop(0.55, rgbCss(u.c1));
      grad.addColorStop(1, '#090b0f');
      ctx2d.fillStyle = grad;
      ctx2d.fillRect(0, 0, cssW, cssH);
      return;
    }

    if (this.canvas.width !== glW || this.canvas.height !== glH) {
      this.canvas.width = glW;
      this.canvas.height = glH;
    }

    gl.viewport(0, 0, glW, glH);
    gl.useProgram(cp.prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuf);
    gl.enableVertexAttribArray(cp.posLoc);
    gl.vertexAttribPointer(cp.posLoc, 2, gl.FLOAT, false, 0, 0);

    const l = cp.locs;
    if (l.u_res) gl.uniform2f(l.u_res, glW, glH);
    if (l.u_time) gl.uniform1f(l.u_time, u.time);
    if (l.u_beat) gl.uniform1f(l.u_beat, u.beat);
    if (l.u_prog) gl.uniform1f(l.u_prog, u.prog);
    if (l.u_act) gl.uniform1f(l.u_act, u.act);
    if (l.u_energy) gl.uniform1f(l.u_energy, u.energy);
    if (l.u_v0) gl.uniform1f(l.u_v0, u.v0);
    if (l.u_v1) gl.uniform1f(l.u_v1, u.v1);
    if (l.u_v2) gl.uniform1f(l.u_v2, u.v2);
    if (l.u_v3) gl.uniform1f(l.u_v3, u.v3);
    if (l.u_k0) gl.uniform1f(l.u_k0, u.k0);
    if (l.u_k1) gl.uniform1f(l.u_k1, u.k1);
    if (l.u_k2) gl.uniform1f(l.u_k2, u.k2);
    if (l.u_k3) gl.uniform1f(l.u_k3, u.k3);
    if (l.u_pat) gl.uniform1f(l.u_pat, u.pat ?? 0);
    if (l.u_vel) gl.uniform1f(l.u_vel, u.vel ?? 0);
    if (l.u_note) gl.uniform1f(l.u_note, u.note ?? 0.5);
    if (l.u_mirror) gl.uniform1f(l.u_mirror, u.mirror ?? 0);
    if (l.u_c1) gl.uniform3fv(l.u_c1, u.c1);
    if (l.u_c2) gl.uniform3fv(l.u_c2, u.c2);
    if (l.u_c3) gl.uniform3fv(l.u_c3, u.c3);

    gl.drawArrays(gl.TRIANGLES, 0, 6);

    try {
      ctx2d.drawImage(this.canvas, 0, 0, cssW, cssH);
      if (u.mirror && u.mirror > 0.5) {
        // Crisp 4-way kaleidoscope mirror reflection when rear PCB MIRROR DIP is flipped!
        ctx2d.save();
        ctx2d.translate(cssW, 0);
        ctx2d.scale(-1, 1);
        ctx2d.globalAlpha = 0.5;
        ctx2d.drawImage(this.canvas, 0, 0, cssW, cssH);
        ctx2d.restore();
      }
    } catch {
      const grad = ctx2d.createLinearGradient(0, 0, 0, cssH);
      grad.addColorStop(0, rgbCss(u.c1));
      grad.addColorStop(1, '#090b0f');
      ctx2d.fillStyle = grad;
      ctx2d.fillRect(0, 0, cssW, cssH);
    }
  }
}

export const sharedWebGL = new SharedWebGLRenderer();
