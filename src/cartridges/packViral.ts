import type { Cartridge } from '../types/cartridge';

/**
 * PACK 1: VIRAL — High-energy TikTok, Club & Electronic Bangers (6 unique cartridges, ~22–32s)
 */
export const PACK_VIRAL: Cartridge[] = [
  /* 1. DRIFT PHONK 808 — F# Phrygian, 130 BPM, 16 bars (~29.5s) */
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
      [0.0, '#18050d', '#ff1f4b', '#ffd166'],
      [0.33, '#120826', '#b5179e', '#00f5d4'],
      [0.66, '#1f0b05', '#ff5000', '#ffe600']
    ],
    shapes: {
      hex: 'M0,-13 L11,-6.5 L11,6.5 L0,13 L-11,6.5 L-11,-6.5 Z',
      bar: 'M-8,-14 L8,-14 L8,14 L-8,14 Z',
      tri: 'M0,-13 L12,10 L-12,10 Z'
    },
    rigs: [
      { v: 0, n: 6, shape: 'hex', col: 'c2', size: 1.08, layout: ['arc', 0.5, 0.44, 0.36, 0.14, 3.25, 6.18], phys: ['bounce', 26, 0.4, 9.0], fx: ['comet', 'ribbon', 'ring', 'sparks'] },
      { v: 1, n: 5, shape: 'bar', col: 'c3', size: 1.15, layout: ['row', 0.16, 0.84, 0.86], phys: ['rise', 78, 2.0], fx: ['beam', 'zoom'] },
      { v: 2, n: 6, shape: 'tri', col: 'c2', size: 0.9, layout: ['ring', 0.5, 0.44, 0.32, 0.18, 0.55], phys: ['spin', 14, 3.5, 0.8], fx: ['sparks'] },
      { v: 3, n: 1, shape: 'tri', col: 'c3', size: 0.01, layout: ['row', 0.5, 0.5, 0.5], phys: ['pulse', 0.1, 4], fx: ['burst', 'zoom'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float g=0.5+u_k0*0.9;float r=max(0.08,length(p));float a=atan(p.y,p.x);float t=sin(0.8/r+u_time*5.0)*sin(a*6.0+u_time)*0.5+0.5;vec3 col=mix(u_c1*0.35,u_c1*1.3,smoothstep(0.1,0.9,t));col+=u_c2*exp(-abs(p.y+0.1)*10.0)*g*(0.4+0.7*u_v1);col+=u_c3*smoothstep(0.38+u_v0*0.14,0.06,r)*0.32*g;gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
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

  /* 2. BAILE FUNK 135 — Brazilian Phonk Bounce, E Phrygian, 135 BPM (~28.4s) */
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
      bolt: 'M2,-14 L-8,2 L-1,2 L-4,14 L9,-3 L1,-3 Z',
      ring: 'M0,-12 A12,12 0 1,0 0,12 A12,12 0 1,0 0,-12 Z'
    },
    rigs: [
      { v: 0, n: 6, shape: 'bolt', col: 'c2', size: 1.1, layout: ['row', 0.14, 0.86, 0.45], phys: ['bounce', 28, 0.45, 9.0], fx: ['comet', 'sparks', 'ring'] },
      { v: 1, n: 4, shape: 'ring', col: 'c3', size: 1.35, layout: ['row', 0.2, 0.8, 0.84], phys: ['pulse', 0.65, 8.0], fx: ['ring', 'zoom'] },
      { v: 3, n: 1, shape: 'ring', col: 'c2', size: 0.01, layout: ['row', 0.5, 0.5, 0.5], phys: ['pulse', 0.1, 4], fx: ['burst'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float a=atan(p.y,p.x),r=length(p);float sw=smoothstep(0.4,1.0,cos(a*2.0-u_time*5.0))*exp(-r*1.6);vec3 col=mix(u_c1*0.4,u_c1*1.2,sin(r*12.0-u_time*4.0)*0.5+0.5);col+=u_c2*sw*(0.5+0.7*u_v0+0.4*u_k0);col+=u_c3*smoothstep(0.18,0.02,abs(r-0.36-u_v1*0.14))*0.7;gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'pad', x: 0, y: 0, w: 2, h: 2, v: 0, m: 'step', l: 'BAILE', c: 'o' },
      { k: 'pad', x: 2, y: 0, w: 1, h: 1, v: 3, m: 'note', n: 36, l: 'KICK', c: 'd' },
      { k: 'pad', x: 3, y: 0, w: 1, h: 1, v: 3, m: 'note', n: 39, l: 'CLAP', c: 'y' },
      { k: 'pad', x: 2, y: 1, w: 1, h: 1, v: 3, m: 'note', n: 56, l: 'BELL', c: 'g' },
      { k: 'pad', x: 3, y: 1, w: 1, h: 1, m: 'perf_drop', l: 'DROP', c: 'b' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'SCOPE' },
      { k: 'pad', x: 4, y: 1, w: 1, h: 1, m: 'perf_stutter', l: 'STTR', c: 'o' },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: 'BEAT', c: 'y', val: 1 },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.57 },
      { k: 'knob', x: 1, y: 2, w: 1, h: 1, m: 'k0', l: 'LASER', val: 0.6 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'TONE', val: 0.88 }
    ]
  },

  /* 3. HYPERPOP GLITCH — C# Major, 162 BPM (~23.7s) */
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
      hrt: 'M0,-5 Q6,-13 12,-5 Q14,4 0,13 Q-14,4 -12,-5 Q-6,-13 0,-5 Z',
      sp: 'M0,-13 L3,-3 L13,0 L3,3 L0,13 L-3,3 L-13,0 L-3,-3 Z'
    },
    rigs: [
      { v: 0, n: 8, shape: 'sp', col: 'c2', size: 1.05, layout: ['arc', 0.5, 0.44, 0.38, 0.16, 3.2, 6.2], phys: ['spin', 16, 3.5, 0.9], fx: ['comet', 'ribbon', 'sparks', 'ring'] },
      { v: 2, n: 6, shape: 'hrt', col: 'c3', size: 0.95, layout: ['row', 0.16, 0.84, 0.78], phys: ['bounce', 26, 0.5, 7.5], fx: ['beam', 'zoom'] },
      { v: 3, n: 1, shape: 'sp', col: 'c3', size: 0.01, layout: ['row', 0.5, 0.5, 0.5], phys: ['pulse', 0.1, 4], fx: ['burst'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float s=0.05+u_v0*0.1+u_k0*0.05;float d=length(p);vec3 col=u_c1*0.6;col.r+=u_c2.r*smoothstep(0.45,0.1,length(p-vec2(s,0.0)))*0.9;col.g+=u_c3.g*smoothstep(0.45,0.1,d)*0.85;col.b+=u_c2.b*smoothstep(0.45,0.1,length(p+vec2(s,0.0)))*0.9;col+=u_c3*pow(abs(sin(p.x*10.0+u_time*4.0)*cos(p.y*10.0-u_time*3.0)),6.0)*0.55;gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'pad', x: 0, y: 0, w: 2, h: 2, v: 0, m: 'step', l: 'CHOP', c: 'o' },
      { k: 'pad', x: 2, y: 0, w: 2, h: 2, v: 2, m: 'harm', l: 'SPARK', c: 'g' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'SCOPE' },
      { k: 'pad', x: 4, y: 1, w: 1, h: 1, m: 'perf_crush', l: 'CRUSH', c: 'd' },
      { k: 'pad', x: 5, y: 1, w: 1, h: 1, m: 'perf_stutter', l: 'STTR', c: 'o' },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.82 },
      { k: 'pad', x: 1, y: 2, w: 1, h: 1, m: 'perf_sweep', l: 'SWEEP', c: 'b' },
      { k: 'toggle', x: 2, y: 2, w: 1, h: 1, v: 1, m: 'groove', l: 'BASS', c: 'b', val: 1 },
      { k: 'toggle', x: 3, y: 2, w: 1, h: 1, v: 3, m: 'groove', l: 'BEAT', c: 'y', val: 1 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'k0', l: 'PRISM', val: 0.7 }
    ]
  },

  /* 4. NEON OUTRUN 1984 — A Minor Synthwave, 118 BPM (~32.5s) */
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
      [0.0, '#120826', '#ff2a85', '#ffbe0b'],
      [0.5, '#0c1638', '#00f5ff', '#ff2a85']
    ],
    shapes: {
      sun: 'M-13,0 A13,13 0 1,1 13,0 Z',
      chev: 'M-12,6 L0,-8 L12,6 L7,6 L0,-2 L-7,6 Z'
    },
    rigs: [
      { v: 0, n: 6, shape: 'chev', col: 'c3', size: 1.0, layout: ['arc', 0.5, 0.36, 0.36, 0.14, 3.3, 6.1], phys: ['bounce', 22, 0.38, 6.0], fx: ['comet', 'ribbon', 'ring'] },
      { v: 1, n: 6, shape: 'chev', col: 'c2', size: 1.05, layout: ['row', 0.14, 0.86, 0.86], phys: ['rise', 65, 2.2], fx: ['beam', 'zoom'] },
      { v: 3, n: 1, shape: 'sun', col: 'c3', size: 0.01, layout: ['row', 0.5, 0.5, 0.5], phys: ['pulse', 0.1, 4], fx: ['burst'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);vec3 col=mix(u_c1*0.35,u_c1*1.3,smoothstep(-0.7,0.8,p.y));float sun=smoothstep(0.32,0.3,length(p-vec2(0.0,0.18)));float cut=step(0.18,fract((p.y+0.1)*14.0-u_time*0.4));col=mix(col,mix(u_c2,u_c3,smoothstep(-0.1,0.45,p.y)),sun*(p.y>0.12?1.0:cut));float y=max(0.05,abs(p.y+0.1));vec2 gr=vec2(p.x/y,0.8/y+u_time*2.2);vec2 f=abs(fract(gr)-0.5);float ln=1.0-smoothstep(0.03,0.1,min(f.x,f.y));col+=u_c2*ln*smoothstep(0.0,-0.8,p.y)*(0.55+0.5*u_v1+0.4*u_k0);gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'pad', x: 0, y: 0, w: 2, h: 2, v: 0, m: 'step', l: 'LASER', c: 'o' },
      { k: 'pad', x: 2, y: 0, w: 2, h: 2, v: 2, m: 'harm', l: 'ARP', c: 'g' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'SCOPE' },
      { k: 'toggle', x: 4, y: 1, w: 1, h: 1, v: 1, m: 'groove', l: 'BASS', c: 'b', val: 1 },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: '80S', c: 'y', val: 1 },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.41 },
      { k: 'pad', x: 1, y: 2, w: 1, h: 1, m: 'perf_sweep', l: 'SWEEP', c: 'b' },
      { k: 'knob', x: 2, y: 2, w: 1, h: 1, m: 'k0', l: 'GRID', val: 0.6 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'FILT', val: 0.8 }
    ]
  },

  /* 5. POCKET BEATBOX MPC — Finger-Drumming Toy, C Minor, 112 BPM (~25.7s) */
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
      [0.0, '#14171c', '#ff5000', '#f4f2ec'],
      [0.5, '#0b1c24', '#00e5ff', '#ffbe0b']
    ],
    shapes: {
      cone: 'M0,-14 A14,14 0 1,0 0,14 A14,14 0 1,0 0,-14 Z',
      sq: 'M-10,-10 L10,-10 L10,10 L-10,10 Z'
    },
    rigs: [
      { v: 3, n: 1, shape: 'cone', col: 'c2', size: 3.4, layout: ['row', 0.5, 0.5, 0.52], phys: ['pulse', 0.45, 9.0], fx: ['ring', 'zoom', 'burst'] },
      { v: 1, n: 4, shape: 'cone', col: 'c3', size: 1.0, layout: ['row', 0.18, 0.82, 0.85], phys: ['pulse', 0.55, 7.0], fx: ['ring'] },
      { v: 0, n: 6, shape: 'sq', col: 'c2', size: 0.9, layout: ['arc', 0.5, 0.22, 0.36, 0.08, 3.25, 6.18], phys: ['spin', 12, 4.0, 0.5], fx: ['sparks'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float r=length(p);float wave=sin(r*24.0-u_time*8.0)*exp(-r*2.4);vec3 col=mix(u_c1*0.5,u_c1*1.3,smoothstep(0.6,0.0,r));col+=u_c2*max(0.0,wave)*(0.35+0.9*u_v3+0.3*u_k0);col+=u_c3*smoothstep(0.32+u_v1*0.14,0.28,r)*0.3;gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'pad', x: 0, y: 0, w: 1, h: 1, v: 3, m: 'note', n: 36, l: 'KICK', c: 'd' },
      { k: 'pad', x: 1, y: 0, w: 1, h: 1, v: 3, m: 'note', n: 38, l: 'SNARE', c: 'o' },
      { k: 'pad', x: 2, y: 0, w: 1, h: 1, v: 3, m: 'note', n: 39, l: 'CLAP', c: 'y' },
      { k: 'pad', x: 3, y: 0, w: 1, h: 1, v: 3, m: 'note', n: 42, l: 'HAT', c: 'c' },
      { k: 'pad', x: 0, y: 1, w: 1, h: 1, v: 3, m: 'note', n: 46, l: 'OPEN', c: 'g' },
      { k: 'pad', x: 1, y: 1, w: 1, h: 1, v: 3, m: 'note', n: 56, l: 'BELL', c: 'b' },
      { k: 'pad', x: 2, y: 1, w: 2, h: 1, v: 0, m: 'step', l: 'ZAP', c: 'o' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'SCOPE' },
      { k: 'pad', x: 4, y: 1, w: 1, h: 1, m: 'perf_stutter', l: 'STTR', c: 'o' },
      { k: 'pad', x: 5, y: 1, w: 1, h: 1, m: 'perf_stop', l: 'STOP', c: 'y' },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.35 },
      { k: 'toggle', x: 1, y: 2, w: 1, h: 1, v: 3, m: 'groove', l: 'BEAT', c: 'y', val: 1 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'TONE', val: 0.9 }
    ]
  },

  /* 6. JUNGLE DNB BREAK — Liquid Amen Break, F Minor, 170 BPM (~22.6s) */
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
      [0.0, '#091f2c', '#00f5d4', '#ffd166'],
      [0.5, '#190b2e', '#9b5de5', '#00bbf9']
    ],
    shapes: {
      dash: 'M-14,-3 L14,-3 L14,3 L-14,3 Z',
      ring: 'M0,-12 A12,12 0 1,0 0,12 A12,12 0 1,0 0,-12 Z'
    },
    rigs: [
      { v: 3, n: 6, shape: 'dash', col: 'c3', size: 1.0, layout: ['ring', 0.5, 0.48, 0.36, 0.24, 1.4], phys: ['spin', 22, 5.0, 1.2], fx: ['sparks'] },
      { v: 0, n: 6, shape: 'ring', col: 'c2', size: 1.0, layout: ['arc', 0.5, 0.42, 0.34, 0.14, 3.25, 6.18], phys: ['bounce', 22, 0.35, 7.0], fx: ['comet', 'ribbon', 'ring'] },
      { v: 1, n: 4, shape: 'ring', col: 'c3', size: 1.25, layout: ['row', 0.2, 0.8, 0.86], phys: ['pulse', 0.55, 6.5], fx: ['zoom'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float a=atan(p.y,p.x),r=max(0.05,length(p));float streak=pow(abs(sin(a*18.0+u_time*0.5)),8.0)*sin(1.2/r+u_time*9.0);vec3 col=mix(u_c1*0.4,u_c1*1.2,smoothstep(0.0,0.8,r));col+=u_c2*max(0.0,streak)*(0.5+0.6*u_v3+0.4*u_k0);col+=u_c3*exp(-r*3.0)*(0.4+0.6*u_v1);gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'pad', x: 0, y: 0, w: 2, h: 2, v: 0, m: 'step', l: 'BREAK', c: 'o' },
      { k: 'strip', x: 2, y: 0, w: 4, h: 1, v: 2, m: 'scale', n: [65, 68, 70, 72], l: 'LIQUID', c: 'g' },
      { k: 'oled', x: 2, y: 1, w: 2, h: 1, m: 'scope', l: 'SCOPE' },
      { k: 'toggle', x: 4, y: 1, w: 1, h: 1, v: 1, m: 'groove', l: 'BASS', c: 'b', val: 1 },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: 'DRUM', c: 'y', val: 1 },
      { k: 'pad', x: 0, y: 2, w: 1, h: 1, m: 'perf_stutter', l: 'STTR', c: 'o' },
      { k: 'pad', x: 1, y: 2, w: 1, h: 1, m: 'perf_drop', l: 'DROP', c: 'b' },
      { k: 'knob', x: 2, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.9 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'FILT', val: 0.85 }
    ]
  }
];
