import type { Cartridge } from '../types/cartridge';

/**
 * PACK 1: VIRAL — High-energy Pirate Club, Phonk & Electronic Broadcasts
 * Every track pushes a completely different WebGL1 demoscene visual & instrument layout.
 */
export const PACK_VIRAL: Cartridge[] = [
  /* 1. DRIFT PHONK 808 — 3D Raymarched Infinite Cyber Tunnel + Rotating SDF Octahedron (pure shader!) */
  {
    t: 'Drift Phonk 808',
    skin: 1,
    bpm: 130,
    spb: 4,
    i: [
      [0.95, 220, 0.002, 0.07, 0.16, 4, 1.35, 0, 0, 0, 0.02, 0.72, 0.03],
      [1.0, 110, 0.004, 0.18, 0.24, 1, 1.45, -1.5, 0, 0, 0, 0.85, 0.06],
      [0.62, 330, 0.004, 0.06, 0.16, 2, 1.15, 0, 0, 0, 0.03, 0.6, 0.03],
      [0.75, -1800, 0.001, 0.02, 0.1, 3, 1.0, 0, 0.9, 0, 0, 0.5, 0.02]
    ],
    p: [
      [[78, 0, 78, 0, 79, 0, 78, 0, 73, 0, 78, 0, 81, 0, 78, 0], [42, -1, 0, 0, 42, -1, 0, 0, 42, -1, 0, 0, 43, 0, 42, 0], [66, 0, 0, 0, 67, 0, 0, 0, 66, 0, 0, 0, 73, 0, 0, 0], [36, 42, 42, 42, 38, 42, 36, 42, 36, 42, 42, 46, 38, 42, 42, 42]],
      [[81, 0, 79, 0, 78, 0, 76, 0, 73, 0, 76, 0, 78, -1, 0, 0], [42, -1, 0, 42, 40, -1, 0, 0, 38, -1, 0, 0, 40, 0, 42, 0], [69, 0, 0, 0, 66, 0, 0, 0, 64, 0, 0, 0, 66, 0, 0, 0], [36, 42, 42, 36, 38, 42, 42, 42, 36, 42, 42, 42, 38, 56, 39, 42]],
      [[78, 0, 78, 79, 78, 0, 73, 0, 78, 0, 81, 82, 81, 0, 78, 0], [42, 0, 0, 42, 42, -1, 0, 0, 37, -1, 0, 0, 42, -1, 0, 0], [66, 0, 66, 0, 67, 0, 66, 0, 61, 0, 66, 0, 69, 0, 66, 0], [36, 42, 42, 42, 38, 42, 42, 42, 36, 36, 42, 42, 38, 42, 39, 46]]
    ],
    s: [0, 1, 0, 2, 0, 1, 2, 1, 0, 2, 0, 1, 2, 2, 0, 1],
    acts: [
      [0.0, '#120309', '#ff1f4b', '#ffd166'],
      [0.33, '#0d0420', '#ff2a85', '#00f5d4'],
      [0.66, '#1a0902', '#ff5500', '#ffe600']
    ],
    shapes: {},
    rigs: [],
    g: `mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}float map(vec3 p){vec3 q=p;q.z=mod(q.z+u_time*7.0,4.0)-2.0;q.xy*=r2(u_time*0.7);float oct=(abs(q.x)+abs(q.y)+abs(q.z)-0.58-u_v0*0.22)*0.58;float tun=1.75+0.25*sin(p.z*0.8+u_time)-length(p.xy);return min(oct,tun);}void main(){vec2 uv=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);vec3 ro=vec3(0.0,0.0,-2.6),rd=normalize(vec3(uv,1.15));float t=0.0,gl=0.0;for(int i=0;i<24;i++){vec3 p=ro+rd*t;float d=map(p);gl+=0.018/(0.04+abs(d));if(d<0.01||t>16.0)break;t+=d*0.85;}vec3 p=ro+rd*t;float rib=smoothstep(0.08,0.0,abs(fract(p.z*0.6+u_time*2.1)-0.5));vec3 col=u_c1*0.3+u_c2*gl*(0.45+0.4*u_k0+0.45*u_v1)+u_c3*rib*exp(-t*0.18)*(0.5+u_v0);gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'pad', x: 0, y: 0, w: 2, h: 2, v: 0, m: 'step', l: 'COWBELL', c: 'o' },
      { k: 'pad', x: 2, y: 0, w: 2, h: 1, v: 1, m: 'note', n: 42, l: '808 SLAM', c: 'd' },
      { k: 'pad', x: 2, y: 1, w: 1, h: 1, m: 'perf_stutter', l: 'STTR', c: 'o' },
      { k: 'pad', x: 3, y: 1, w: 1, h: 1, m: 'perf_stop', l: 'STOP', c: 'y' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'SCOPE' },
      { k: 'toggle', x: 4, y: 1, w: 1, h: 1, v: 1, m: 'groove', l: '808', c: 'b', val: 1 },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: 'TRAP', c: 'y', val: 1 },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.52 },
      { k: 'knob', x: 1, y: 2, w: 1, h: 1, m: 'k0', l: 'GLOW', val: 0.65 },
      { k: 'pad', x: 2, y: 2, w: 1, h: 1, v: 3, m: 'note', n: 36, l: 'KICK', c: 'd' },
      { k: 'pad', x: 3, y: 2, w: 1, h: 1, v: 3, m: 'note', n: 56, l: 'BELL', c: 'g' },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'TONE', val: 0.88 }
    ]
  },

  /* 2. BAILE FUNK 135 — Amiga Copper Bars + High-Speed Rotozoomer Checkerboard + Solid Bolts */
  {
    t: 'Baile Funk 135',
    skin: 2,
    bpm: 135,
    spb: 4,
    i: [
      [0.95, 220, 0.002, 0.05, 0.14, 2, 1.4, -0.5, 0, 0, 0.02, 0.72, 0.03],
      [1.0, 110, 0.003, 0.16, 0.2, 1, 1.5, -2.0, 0, 0, 0, 0.88, 0.05],
      [0.7, 330, 0.002, 0.04, 0.12, 3, 1.2, 0, 0, 0, 0.03, 0.6, 0.02],
      [0.85, -1600, 0.001, 0.02, 0.09, 3, 1.0, 0, 0.9, 0, 0, 0.55, 0.02]
    ],
    p: [
      [[64, 0, 0, 64, 0, 0, 65, 0, 64, 0, 0, 67, 0, 65, 64, 0], [40, 0, 0, 40, 0, 0, 41, 0, 40, 0, 0, 40, 0, 43, 40, 0], [76, 0, 0, 0, 77, 0, 0, 0, 76, 0, 0, 0, 79, 0, 76, 0], [36, 0, 0, 39, 0, 0, 36, 0, 39, 0, 56, 0, 36, 42, 39, 56]],
      [[71, 0, 0, 72, 0, 0, 71, 0, 67, 0, 0, 65, 0, 64, 65, 0], [40, 0, 0, 40, 0, 0, 40, 0, 41, 0, 0, 41, 0, 40, 43, 0], [76, 0, 79, 0, 76, 0, 0, 0, 77, 0, 76, 0, 72, 0, 71, 0], [36, 0, 0, 39, 0, 0, 36, 36, 39, 0, 56, 42, 36, 39, 56, 46]]
    ],
    s: [0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1],
    acts: [
      [0.0, '#072219', '#00f59b', '#ffe600'],
      [0.5, '#29071a', '#ff2a6d', '#00f5d4']
    ],
    shapes: {
      bolt: 'M2,-14 L-8,2 L-1,2 L-4,14 L9,-3 L1,-3 Z'
    },
    rigs: [
      { v: 0, n: 6, shape: 'bolt', col: 'c3', size: 1.15, layout: ['wave', 0.12, 0.88, 0.5, 0.12, 1.4], phys: ['bounce', 26, 0.42, 9.0], fx: ['solid', 'sparks'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float a=u_time*0.65+sin(u_time*0.9)*0.5;float z=2.8+sin(u_time*1.3)*1.1-u_v1*0.6;vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*p*z;float chk=mod(floor(q.x)+floor(q.y),2.0);vec3 col=mix(u_c1*0.5,u_c1*1.45,chk);float cop=pow(max(0.0,cos(p.y*9.0+u_time*5.0+sin(p.x*2.0)*1.6)),6.0);float cop2=pow(max(0.0,cos(p.y*11.0-u_time*4.2)),8.0);col=mix(col,u_c2,cop*(0.55+0.4*u_k0));col=mix(col,u_c3,cop2*(0.35+0.45*u_v0));gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'pad', x: 0, y: 0, w: 1, h: 1, v: 3, m: 'note', n: 36, l: 'KICK', c: 'd' },
      { k: 'pad', x: 1, y: 0, w: 1, h: 1, v: 3, m: 'note', n: 39, l: 'CLAP', c: 'y' },
      { k: 'pad', x: 0, y: 1, w: 1, h: 1, v: 3, m: 'note', n: 56, l: 'BELL', c: 'g' },
      { k: 'pad', x: 1, y: 1, w: 1, h: 1, v: 3, m: 'note', n: 46, l: 'OPEN', c: 'c' },
      { k: 'pad', x: 2, y: 0, w: 2, h: 2, v: 0, m: 'step', l: 'BAILE', c: 'o' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'AMIGA' },
      { k: 'pad', x: 4, y: 1, w: 1, h: 1, m: 'perf_drop', l: 'DROP', c: 'b' },
      { k: 'pad', x: 5, y: 1, w: 1, h: 1, m: 'perf_stutter', l: 'STTR', c: 'o' },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.57 },
      { k: 'knob', x: 1, y: 2, w: 1, h: 1, m: 'k0', l: 'BARS', val: 0.65 },
      { k: 'toggle', x: 2, y: 2, w: 1, h: 1, v: 3, m: 'groove', l: 'BEAT', c: 'y', val: 1 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'TONE', val: 0.88 }
    ]
  },

  /* 3. HYPERPOP GLITCH — VHS Chromatic Aberration + Pixel-Sort Acid Plasma + Wireframe Ghost Shards */
  {
    t: 'Hyperpop Glitch',
    skin: 0,
    bpm: 162,
    spb: 4,
    i: [
      [0.9, 220, 0.002, 0.05, 0.16, 4, 1.2, 1.2, 0, 0, 0.02, 0.72, 0.03],
      [0.98, 110, 0.002, 0.14, 0.18, 2, 1.4, 0, 0, 0, 0, 0.85, 0.04],
      [0.72, 440, 0.003, 0.08, 0.22, 2, 1.0, 0, 0, 3.0, 0.03, 0.68, 0.03],
      [0.8, -2800, 0.001, 0.015, 0.07, 3, 1.0, 0, 0.92, 0, 0, 0.5, 0.015]
    ],
    p: [
      [[85, 0, 82, 85, 89, 0, 87, 0, 85, 0, 80, 0, 82, 85, 87, 0], [49, 0, 49, 0, 49, 0, 49, 0, 44, 0, 44, 0, 46, 0, 46, 0], [73, -1, 0, 0, 77, -1, 0, 0, 68, -1, 0, 0, 70, -1, 0, 0], [36, 42, 39, 42, 36, 36, 39, 46, 36, 42, 39, 42, 36, 39, 39, 46]],
      [[89, 0, 87, 85, 92, 0, 89, 0, 87, 0, 85, 82, 80, 0, 85, 0], [49, 0, 0, 49, 46, 0, 0, 46, 42, 0, 0, 42, 44, 0, 44, 0], [77, -1, 0, 0, 73, -1, 0, 0, 70, -1, 0, 0, 75, -1, 0, 0], [36, 42, 39, 46, 36, 42, 39, 42, 36, 36, 39, 42, 38, 39, 36, 46]]
    ],
    s: [0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1],
    acts: [
      [0.0, '#1f0b2e', '#ff4da6', '#72efdd'],
      [0.5, '#07222b', '#48bfe3', '#ffe600']
    ],
    shapes: {
      shd: 'M0,-14 L6,-3 L14,0 L5,4 L0,14 L-6,3 L-14,0 L-5,-4 Z'
    },
    rigs: [
      { v: 0, n: 8, shape: 'shd', col: 'c3', size: 1.05, layout: ['spiral', 0.5, 0.5, 0.08, 0.4, 1.5, 0.7], phys: ['spin', 16, 3.5, 1.0], fx: ['wire', 'ghost', 'sparks'] }
    ],
    g: `float h(float n){return fract(sin(n)*43758.5);}void main(){vec2 uv=gl_FragCoord.xy/u_res;float row=floor(uv.y*28.0);float jit=(h(row+floor(u_time*14.0))-0.5)*0.16*step(0.68,h(row*2.1+floor(u_time*9.0)));vec2 p=vec2(uv.x+jit,uv.y)*2.0-1.0;float ab=0.04+u_v0*0.08+u_k0*0.04;float plR=sin((p.x+ab)*6.0+u_time*4.0)+cos(p.y*5.0-u_time*3.0);float plG=sin(p.x*6.0+u_time*4.0)+cos((p.y+ab)*5.0-u_time*3.0);float plB=sin((p.x-ab)*6.0+u_time*4.0)+cos(p.y*5.0-u_time*3.0);vec3 col=mix(u_c1*0.45,u_c2,smoothstep(-1.0,1.2,vec3(plR,plG,plB)));col=mix(col,u_c3,0.22*step(0.7,fract(uv.y*90.0+u_time*2.0)));gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'pad', x: 0, y: 0, w: 2, h: 2, v: 0, m: 'step', l: 'CHOP', c: 'o' },
      { k: 'pad', x: 2, y: 0, w: 2, h: 1, v: 2, m: 'harm', l: 'SPARK', c: 'g' },
      { k: 'pad', x: 2, y: 1, w: 1, h: 1, m: 'perf_crush', l: 'CRUSH', c: 'd' },
      { k: 'pad', x: 3, y: 1, w: 1, h: 1, m: 'perf_stutter', l: 'STTR', c: 'o' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'VHS' },
      { k: 'pad', x: 4, y: 1, w: 1, h: 1, m: 'perf_sweep', l: 'SWEEP', c: 'b' },
      { k: 'pad', x: 5, y: 1, w: 1, h: 1, m: 'perf_stop', l: 'STOP', c: 'y' },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.82 },
      { k: 'toggle', x: 1, y: 2, w: 1, h: 1, v: 1, m: 'groove', l: 'BASS', c: 'b', val: 1 },
      { k: 'toggle', x: 2, y: 2, w: 1, h: 1, v: 3, m: 'groove', l: 'BEAT', c: 'y', val: 1 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'k0', l: 'GLITCH', val: 0.7 }
    ]
  },

  /* 4. NEON OUTRUN 1984 — Pure 3D Synthwave Sliced Sunset + Scrolling Mountains + Laser Grid */
  {
    t: 'Neon Outrun 1984',
    skin: 1,
    bpm: 118,
    spb: 4,
    i: [
      [0.92, 220, 0.008, 0.14, 0.34, 2, 1.15, 0, 0, 2.2, 0.04, 0.72, 0.05],
      [0.98, 110, 0.003, 0.08, 0.14, 2, 1.25, 0, 0, 0, 0, 0.82, 0.03],
      [0.58, 440, 0.005, 0.07, 0.22, 1, 0.95, 0, 0, 0, 0.05, 0.65, 0.03],
      [0.75, -1800, 0.001, 0.02, 0.12, 3, 1.0, 0, 0.9, 0, 0, 0.5, 0.02]
    ],
    p: [
      [[69, -1, 72, 0, 76, -1, -1, 0, 74, -1, 72, 0, 71, -1, -1, 0], [45, 57, 45, 57, 45, 57, 45, 57, 41, 53, 41, 53, 41, 53, 41, 53], [69, 72, 76, 81, 69, 72, 76, 81, 65, 69, 72, 77, 65, 69, 72, 77], [36, 0, 42, 0, 38, 0, 42, 0, 36, 0, 42, 0, 38, 0, 42, 46]],
      [[72, -1, 76, 0, 79, -1, -1, 0, 76, -1, 74, 0, 71, -1, -1, 0], [48, 60, 48, 60, 48, 60, 48, 60, 43, 55, 43, 55, 43, 55, 43, 55], [72, 76, 79, 84, 72, 76, 79, 84, 67, 71, 74, 79, 67, 71, 74, 79], [36, 0, 42, 0, 38, 0, 42, 0, 36, 0, 42, 0, 38, 38, 42, 46]]
    ],
    s: [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
    acts: [
      [0.0, '#120524', '#ff2a85', '#ffbe0b'],
      [0.5, '#091233', '#00f5ff', '#ff2a85']
    ],
    shapes: {},
    rigs: [],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float hz=p.y+0.08;vec3 col=mix(u_c1*0.35,u_c1*1.45,smoothstep(-0.5,0.6,hz));float sunD=length(p-vec2(0.0,0.16));float sun=smoothstep(0.32,0.3,sunD);float cut=step(0.22,fract(hz*14.0-u_time*0.4));col=mix(col,mix(u_c2,u_c3,smoothstep(-0.08,0.44,p.y)),sun*(p.y>0.12?1.0:cut));float mtn=abs(sin(p.x*5.2+0.6))*0.14+abs(sin(p.x*13.0-1.2))*0.06+0.02;float isM=step(hz,mtn)*step(0.0,hz);col=mix(col,vec3(0.05,0.02,0.12)+u_c2*0.25*smoothstep(0.025,0.0,abs(hz-mtn)),isM);if(hz<0.0){float y=max(0.04,-hz);vec2 gr=vec2(p.x/y,0.85/y+u_time*2.6);vec2 f=abs(fract(gr)-0.5);float ln=1.0-smoothstep(0.02,0.08,min(f.x,f.y));col=mix(vec3(0.04,0.01,0.1),u_c2,ln*(0.55+0.45*u_v1+0.3*u_k0));col+=u_c3*exp(-y*9.0)*(0.35+0.45*u_v0);}gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'strip', x: 0, y: 0, w: 4, h: 1, v: 0, m: 'scale', n: [69, 71, 72, 76], l: 'LEAD', c: 'o' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: '1984' },
      { k: 'pad', x: 0, y: 1, w: 2, h: 1, v: 2, m: 'harm', l: 'ARP', c: 'g' },
      { k: 'pad', x: 2, y: 1, w: 2, h: 1, m: 'perf_sweep', l: 'SWEEP', c: 'b' },
      { k: 'toggle', x: 4, y: 1, w: 1, h: 1, v: 1, m: 'groove', l: 'BASS', c: 'b', val: 1 },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: '80S', c: 'y', val: 1 },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.41 },
      { k: 'knob', x: 1, y: 2, w: 1, h: 1, m: 'k0', l: 'GRID', val: 0.6 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'FILT', val: 0.8 }
    ]
  },

  /* 5. POCKET BEATBOX MPC — Pro Analog Spectrum Analyzer + Oscilloscope + HUD (8-pad Finger Drum MPC) */
  {
    t: 'Pocket Beatbox MPC',
    skin: 1,
    bpm: 112,
    spb: 4,
    i: [
      [0.88, 220, 0.002, 0.05, 0.16, 2, 1.3, 4.0, 0, 0, 0.03, 0.65, 0.03],
      [1.0, 110, 0.003, 0.18, 0.24, 0, 1.4, -2.0, 0, 0, 0, 0.86, 0.05],
      [0.65, 330, 0.003, 0.06, 0.15, 3, 1.0, 0, 0, 0, 0.03, 0.6, 0.02],
      [0.9, -1500, 0.001, 0.02, 0.1, 3, 1.0, 0, 0.9, 0, 0, 0.55, 0.02]
    ],
    p: [
      [[0, 0, 72, 0, 0, 0, 75, 0, 0, 0, 70, 0, 0, 0, 67, 0], [36, 0, 0, 36, 0, 0, 39, 0, 36, 0, 0, 0, 34, 0, 36, 0], [60, 0, 0, 0, 63, 0, 0, 0, 67, 0, 0, 0, 62, 0, 0, 0], [36, 42, 42, 42, 38, 42, 36, 46, 36, 36, 42, 42, 39, 42, 56, 42]],
      [[72, 0, 0, 75, 79, 0, 0, 0, 75, 0, 72, 0, 67, 0, 70, 0], [36, 0, 36, 0, 0, 0, 39, 0, 41, 0, 0, 0, 39, 0, 36, 0], [0, 0, 67, 0, 0, 0, 72, 0, 0, 0, 67, 0, 0, 0, 65, 0], [36, 42, 36, 42, 38, 42, 46, 42, 36, 42, 39, 42, 38, 56, 39, 46]]
    ],
    s: [0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1],
    acts: [
      [0.0, '#0f1215', '#ff5000', '#f4f2ec'],
      [0.5, '#07171f', '#00e5ff', '#ffbe0b']
    ],
    shapes: {
      dot: 'M0,-2 A2,2 0 1,0 0,2 Z'
    },
    rigs: [
      { v: 3, n: 1, shape: 'dot', col: 'c2', size: 0.01, layout: ['row', 0.5, 0.5, 0.5], phys: ['pulse', 0.1, 4], fx: ['osc', 'hud'] }
    ],
    g: `void main(){vec2 uv=gl_FragCoord.xy/u_res;float bars=16.0;float id=floor(uv.x*bars);float fx=fract(uv.x*bars);float fy=fract(uv.y*22.0);float en=0.22+0.5*abs(sin(id*0.9+u_time*3.2))*max(0.35,u_v3+u_v1*0.8)+u_v0*0.28*abs(cos(id*1.4-u_time*5.0));float mask=step(0.18,fx)*step(fx,0.82)*step(0.24,fy)*step(uv.y,en);vec3 grid=u_c1*1.4+vec3(0.05)*step(0.92,fract(uv.x*8.0));vec3 barCol=mix(u_c2,u_c3,smoothstep(0.25,0.85,uv.y));vec3 col=mix(grid,barCol*(0.75+0.4*u_k0),mask);gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'pad', x: 0, y: 0, w: 1, h: 1, v: 3, m: 'note', n: 36, l: 'KICK', c: 'd' },
      { k: 'pad', x: 1, y: 0, w: 1, h: 1, v: 3, m: 'note', n: 38, l: 'SNARE', c: 'o' },
      { k: 'pad', x: 2, y: 0, w: 1, h: 1, v: 3, m: 'note', n: 39, l: 'CLAP', c: 'y' },
      { k: 'pad', x: 3, y: 0, w: 1, h: 1, v: 3, m: 'note', n: 42, l: 'HAT', c: 'c' },
      { k: 'pad', x: 0, y: 1, w: 1, h: 1, v: 3, m: 'note', n: 46, l: 'OPEN', c: 'g' },
      { k: 'pad', x: 1, y: 1, w: 1, h: 1, v: 3, m: 'note', n: 56, l: 'BELL', c: 'b' },
      { k: 'pad', x: 2, y: 1, w: 1, h: 1, m: 'perf_stutter', l: 'STTR', c: 'o' },
      { k: 'pad', x: 3, y: 1, w: 1, h: 1, m: 'perf_dub', l: 'ECHO', c: 'b' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'MPC' },
      { k: 'pad', x: 4, y: 1, w: 2, h: 1, v: 0, m: 'step', l: 'ZAP', c: 'o' },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.35 },
      { k: 'toggle', x: 1, y: 2, w: 1, h: 1, v: 3, m: 'groove', l: 'BEAT', c: 'y', val: 1 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'TONE', val: 0.9 }
    ]
  },

  /* 6. JUNGLE DNB BREAK — Acid Lissajous Scope + Waterfall Spectrogram (Breakbeat FX Wall) */
  {
    t: 'Jungle DnB Break',
    skin: 2,
    bpm: 170,
    spb: 4,
    i: [
      [0.86, 220, 0.008, 0.2, 0.4, 1, 0.95, 0, 0, 2.0, 0.05, 0.72, 0.06],
      [0.96, 110, 0.005, 0.3, 0.35, 2, 1.35, 0, 0, 1.4, 0, 0.85, 0.06],
      [0.64, 330, 0.015, 0.28, 0.5, 1, 0.85, 0, 0.05, 1.2, 0.06, 0.68, 0.08],
      [0.82, -2200, 0.001, 0.015, 0.08, 3, 1.0, 0, 0.92, 0, 0, 0.52, 0.015]
    ],
    p: [
      [[72, -1, 0, 0, 75, -1, 0, 0, 77, -1, 0, 0, 75, 0, 72, 0], [41, -1, -1, -1, -1, -1, 0, 0, 39, -1, -1, -1, -1, -1, 0, 0], [65, -1, -1, 0, 68, -1, -1, 0, 63, -1, -1, 0, 67, -1, 0, 0], [36, 42, 42, 42, 38, 42, 42, 38, 42, 38, 36, 42, 38, 42, 46, 42]],
      [[79, -1, 0, 0, 77, -1, 0, 0, 75, -1, 72, 0, 70, -1, 0, 0], [37, -1, -1, -1, -1, -1, 0, 0, 39, -1, -1, -1, -1, -1, 0, 0], [61, -1, -1, 0, 65, -1, -1, 0, 63, -1, -1, 0, 67, -1, 0, 0], [36, 42, 36, 42, 38, 42, 46, 38, 42, 38, 36, 36, 38, 42, 46, 38]]
    ],
    s: [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
    acts: [
      [0.0, '#051c19', '#00f5d4', '#ffd166'],
      [0.5, '#19062e', '#ff2a85', '#00bbf9']
    ],
    shapes: {
      dash: 'M-14,-2 L14,-2 L14,2 L-14,2 Z'
    },
    rigs: [
      { v: 3, n: 6, shape: 'dash', col: 'c3', size: 1.0, layout: ['ring', 0.5, 0.5, 0.36, 0.24, 1.5], phys: ['spin', 22, 5.0, 1.2], fx: ['wire', 'osc'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float wf=sin(p.x*18.0+u_time*2.0)*sin(p.y*22.0-u_time*8.0)*0.5+0.5;vec3 col=u_c1*0.4+u_c2*pow(wf,4.0)*0.35;float d=9.0;for(int i=0;i<16;i++){float f=float(i)*0.39+u_time*2.2;vec2 lp=vec2(sin(f*3.0+u_v0),sin(f*2.0+u_time*0.7+u_v1))*0.42;d=min(d,length(p-lp));}col+=u_c3*0.02/(d+0.015)*(0.6+0.6*u_k0+0.5*u_v3);gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'pad', x: 0, y: 0, w: 1, h: 1, m: 'perf_stutter', l: 'STTR', c: 'o' },
      { k: 'pad', x: 1, y: 0, w: 1, h: 1, m: 'perf_stop', l: 'STOP', c: 'y' },
      { k: 'pad', x: 2, y: 0, w: 1, h: 1, m: 'perf_crush', l: 'CRUSH', c: 'd' },
      { k: 'pad', x: 3, y: 0, w: 1, h: 1, m: 'perf_drop', l: 'DROP', c: 'b' },
      { k: 'pad', x: 0, y: 1, w: 1, h: 1, m: 'perf_sweep', l: 'SWEEP', c: 'g' },
      { k: 'pad', x: 1, y: 1, w: 1, h: 1, m: 'perf_dub', l: 'ECHO', c: 'c' },
      { k: 'pad', x: 2, y: 1, w: 1, h: 1, v: 3, m: 'note', n: 36, l: 'KICK', c: 'd' },
      { k: 'pad', x: 3, y: 1, w: 1, h: 1, v: 3, m: 'note', n: 38, l: 'SNARE', c: 'o' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'AMEN' },
      { k: 'toggle', x: 4, y: 1, w: 1, h: 1, v: 1, m: 'groove', l: 'BASS', c: 'b', val: 1 },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: 'DRUM', c: 'y', val: 1 },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.9 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'FILT', val: 0.85 }
    ]
  }
];
