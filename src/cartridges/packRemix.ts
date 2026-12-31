import type { Cartridge } from '../types/cartridge';

/**
 * PACK 4: REMIX — Iconic Public-Domain Classical Masterpieces Remixed for Pocket Mix (6 unique cartridges)
 */
export const PACK_REMIX: Cartridge[] = [
  /* 19. HALL OF THE MOUNTAIN KING (Grieg) — B Minor Sneak-to-Roar, 136 BPM (~28.2s) */
  {
    t: 'Hall of Mt. King',
    skin: 1,
    bpm: 136,
    spb: 4,
    i: [
      [0.92, 220, 0.002, 0.05, 0.14, 2, 1.25, 0, 0, 0, 0.02, 0.72, 0.03],
      [0.96, 110, 0.003, 0.1, 0.18, 1, 1.35, 0, 0, 0, 0, 0.82, 0.04],
      [0.62, 440, 0.003, 0.05, 0.16, 4, 1.0, 0, 0, 0, 0.04, 0.6, 0.02],
      [0.8, -1400, 0.001, 0.02, 0.1, 3, 1.0, 0, 0.9, 0, 0, 0.52, 0.02]
    ],
    p: [
      [[59, 0, 61, 0, 62, 0, 64, 0, 66, 0, 62, 0, 66, -1, 0, 0], [35, 0, 0, 0, 42, 0, 0, 0, 35, 0, 0, 0, 42, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 66, 0, 62, 0], [36, 0, 42, 0, 36, 0, 42, 0, 36, 0, 42, 0, 38, 0, 42, 0]],
      [[65, 0, 61, 0, 65, -1, 0, 0, 64, 0, 60, 0, 64, -1, 0, 0], [37, 0, 0, 0, 42, 0, 0, 0, 36, 0, 0, 0, 42, 0, 0, 0], [65, 0, 0, 0, 61, 0, 0, 0, 64, 0, 0, 0, 60, 0, 0, 0], [36, 0, 42, 0, 38, 0, 42, 0, 36, 0, 42, 0, 38, 0, 42, 46]],
      [[71, 0, 73, 0, 74, 0, 76, 0, 78, 0, 74, 0, 78, 0, 83, 0], [35, 0, 47, 0, 35, 0, 47, 0, 35, 0, 47, 0, 35, 0, 47, 0], [66, 0, 71, 0, 66, 0, 74, 0, 66, 0, 71, 0, 66, 0, 78, 0], [36, 42, 38, 42, 36, 42, 38, 42, 36, 36, 38, 42, 36, 38, 39, 46]],
      [[81, 0, 78, 0, 74, 0, 78, 0, 81, -1, 0, 0, 78, 0, 71, 0], [42, 0, 54, 0, 42, 0, 54, 0, 35, 0, 47, 0, 35, 0, 35, 0], [69, 0, 66, 0, 62, 0, 66, 0, 69, -1, 0, 0, 66, 0, 59, 0], [36, 42, 38, 42, 36, 42, 38, 42, 36, 38, 36, 38, 39, 39, 36, 46]]
    ],
    s: [0, 1, 0, 1, 2, 3, 2, 3, 0, 1, 2, 3, 2, 3, 2, 3],
    acts: [
      [0.0, '#120f17', '#ff7b29', '#ffd166'],
      [0.5, '#2b0a0f', '#ff2a2a', '#ffe600']
    ],
    shapes: {
      spk: 'M-10,12 L0,-14 L10,12 Z',
      crn: 'M-12,10 L-12,-4 L-5,2 L0,-10 L5,2 L12,-4 L12,10 Z'
    },
    rigs: [
      { v: 0, n: 6, shape: 'spk', col: 'c2', size: 1.05, layout: ['stairs', 0.14, 0.86, 0.68, 0.36], phys: ['bounce', 24, 0.4, 8.5], fx: ['comet', 'ribbon', 'sparks'] },
      { v: 1, n: 4, shape: 'crn', col: 'c3', size: 1.2, layout: ['row', 0.2, 0.8, 0.85], phys: ['pulse', 0.55, 7.5], fx: ['ring', 'zoom'] },
      { v: 3, n: 1, shape: 'spk', col: 'c2', size: 0.01, layout: ['row', 0.5, 0.5, 0.5], phys: ['pulse', 0.1, 4], fx: ['burst'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float cave=abs(p.x)*0.4+sin(p.x*9.0)*0.08;vec3 col=mix(u_c1*0.4,u_c1*1.3,smoothstep(-0.8,0.8,p.y));col+=u_c2*exp(-length(p-vec2(0.0,-0.25))*2.2)*(0.5+0.6*u_v0+0.35*u_k0);col+=u_c3*smoothstep(0.16,0.0,abs(p.y-0.52+cave))*0.4;gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'pad', x: 0, y: 0, w: 2, h: 2, v: 0, m: 'step', l: 'SNEAK', c: 'o' },
      { k: 'pad', x: 2, y: 0, w: 2, h: 2, v: 2, m: 'harm', l: 'ROAR', c: 'd' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'KING' },
      { k: 'pad', x: 4, y: 1, w: 1, h: 1, v: 3, m: 'note', n: 36, l: 'STOMP', c: 'd' },
      { k: 'pad', x: 5, y: 1, w: 1, h: 1, m: 'perf_stop', l: 'STOP', c: 'y' },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.58 },
      { k: 'toggle', x: 1, y: 2, w: 1, h: 1, v: 1, m: 'groove', l: 'BASS', c: 'b', val: 1 },
      { k: 'toggle', x: 2, y: 2, w: 1, h: 1, v: 3, m: 'groove', l: 'DRUM', c: 'y', val: 1 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'TONE', val: 0.86 }
    ]
  },

  /* 20. FÜR ELISE LO-FI (Beethoven) — A Minor, 114 BPM, spb: 3 (~25.3s) */
  {
    t: 'Fur Elise Lo-Fi',
    skin: 0,
    bpm: 114,
    spb: 3,
    i: [
      [0.86, 220, 0.008, 0.14, 0.36, 1, 0.9, 0, 0, 1.8, 0.04, 0.72, 0.06],
      [0.9, 110, 0.012, 0.24, 0.34, 0, 1.08, 0, 0, 0, 0, 0.82, 0.06],
      [0.58, 330, 0.01, 0.16, 0.4, 4, 0.88, 0, 0, 0, 0.05, 0.65, 0.06],
      [0.44, -3400, 0.002, 0.015, 0.08, 3, 1.0, 0, 0.92, 0, 0, 0.38, 0.015]
    ],
    p: [
      [[76, 75, 76, 75, 76, 71, 74, 72, 69, -1, 0, 0], [45, 0, 52, 0, 57, 0, 45, 0, 52, 0, 57, 0], [60, 0, 64, 0, 69, 0, 60, 0, 64, 0, 69, 0], [36, 0, 42, 0, 38, 0, 36, 0, 42, 0, 38, 42]],
      [[60, 64, 69, 71, -1, 0, 64, 68, 71, 72, -1, 0], [40, 0, 47, 0, 52, 0, 45, 0, 52, 0, 57, 0], [64, 0, 68, 0, 71, 0, 64, 0, 69, 0, 72, 0], [36, 0, 42, 0, 38, 0, 36, 0, 42, 0, 38, 0]],
      [[76, 75, 76, 75, 76, 71, 74, 72, 69, -1, 0, 0], [45, 0, 52, 0, 57, 0, 45, 0, 52, 0, 57, 0], [60, 0, 64, 0, 69, 0, 60, 0, 64, 0, 69, 0], [36, 0, 42, 0, 38, 0, 36, 0, 42, 0, 38, 42]],
      [[60, 64, 69, 71, -1, 0, 64, 72, 71, 69, -1, 0], [40, 0, 47, 0, 52, 0, 45, -1, 0, 0, 0, 0], [64, 0, 68, 0, 71, 0, 69, -1, 0, 0, 0, 0], [36, 0, 42, 0, 38, 0, 36, 0, 42, 0, 46, 0]]
    ],
    s: [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3],
    acts: [
      [0.0, '#1e1f38', '#f2a65a', '#f7ede2'],
      [0.5, '#192a38', '#84a98c', '#ffe8d6']
    ],
    shapes: {
      key: 'M-11,-7 L11,-7 L11,7 L-11,7 Z',
      orb: 'M0,-10 A10,10 0 1,0 0,10 A10,10 0 1,0 0,-10 Z'
    },
    rigs: [
      { v: 0, n: 8, shape: 'key', col: 'c3', size: 1.0, layout: ['stairs', 0.14, 0.86, 0.64, 0.3], phys: ['bounce', 20, 0.32, 6.0], fx: ['comet', 'ribbon', 'ring'] },
      { v: 1, n: 4, shape: 'orb', col: 'c2', size: 1.2, layout: ['row', 0.2, 0.8, 0.84], phys: ['pulse', 0.45, 4.0], fx: ['ring'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float r=length(p-vec2(0.0,0.16));float rip=sin(r*18.0-u_time*2.2)*exp(-r*1.8);vec3 col=mix(u_c1*0.5,u_c1*1.15,smoothstep(-0.8,0.8,p.y));col+=u_c3*smoothstep(0.24,0.21,r)*0.55;col+=u_c2*max(0.0,rip)*(0.45+0.5*u_v0+0.3*u_k0);gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'pad', x: 0, y: 0, w: 2, h: 2, v: 0, m: 'step', l: 'ELISE', c: 'o' },
      { k: 'strip', x: 2, y: 0, w: 4, h: 1, v: 0, m: 'scale', n: [69, 71, 72, 76], l: 'PIANO', c: 'c' },
      { k: 'oled', x: 2, y: 1, w: 2, h: 1, m: 'scope', l: 'LO-FI' },
      { k: 'toggle', x: 4, y: 1, w: 1, h: 1, v: 1, m: 'groove', l: 'BASS', c: 'b', val: 1 },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: 'BEAT', c: 'y', val: 1 },
      { k: 'pad', x: 0, y: 2, w: 2, h: 1, m: 'perf_dub', l: 'ECHO', c: 'g' },
      { k: 'knob', x: 0, y: 3, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.37 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'WARM', val: 0.62 }
    ]
  },

  /* 21. TURKISH MARCH TRAP (Mozart) — A Minor + 808s, 138 BPM (~27.8s) */
  {
    t: 'Turkish March Trap',
    skin: 2,
    bpm: 138,
    spb: 4,
    i: [
      [0.92, 220, 0.002, 0.05, 0.14, 4, 1.25, 0, 0, 0, 0.02, 0.72, 0.03],
      [1.0, 110, 0.003, 0.16, 0.22, 1, 1.48, -1.5, 0, 0, 0, 0.88, 0.05],
      [0.62, 440, 0.002, 0.04, 0.14, 2, 1.1, 0, 0, 0, 0.03, 0.6, 0.02],
      [0.82, -1800, 0.001, 0.02, 0.09, 3, 1.0, 0, 0.9, 0, 0, 0.52, 0.02]
    ],
    p: [
      [[71, 69, 68, 69, 72, 0, 0, 0, 74, 72, 71, 72, 76, 0, 0, 0], [45, -1, 0, 45, 45, 0, 0, 0, 45, -1, 0, 45, 45, 0, 0, 0], [64, 0, 69, 0, 72, 0, 69, 0, 64, 0, 69, 0, 72, 0, 69, 0], [36, 42, 42, 42, 38, 42, 36, 42, 36, 42, 42, 46, 38, 42, 42, 42]],
      [[77, 76, 75, 76, 83, 81, 80, 81, 83, 81, 80, 81, 84, -1, 0, 0], [41, -1, 0, 0, 40, -1, 0, 0, 45, -1, 0, 0, 45, 0, 43, 0], [65, 0, 69, 0, 64, 0, 68, 0, 69, 0, 72, 0, 76, 0, 72, 0], [36, 42, 42, 36, 38, 42, 42, 42, 36, 36, 42, 42, 38, 39, 39, 46]]
    ],
    s: [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
    acts: [
      [0.0, '#1f1407', '#ffd166', '#ff4d6d'],
      [0.5, '#190a2b', '#c77dff', '#00f5d4']
    ],
    shapes: {
      dm: 'M0,-13 L10,0 L0,13 L-10,0 Z',
      st: 'M0,-12 L3,-3 L12,0 L3,3 L0,12 L-3,3 L-12,0 L-3,-3 Z'
    },
    rigs: [
      { v: 0, n: 8, shape: 'dm', col: 'c2', size: 1.0, layout: ['ring', 0.5, 0.44, 0.34, 0.2, 0.5], phys: ['spin', 14, 3.8, 0.7], fx: ['comet', 'ribbon', 'sparks', 'ring'] },
      { v: 1, n: 4, shape: 'st', col: 'c3', size: 1.2, layout: ['row', 0.2, 0.8, 0.85], phys: ['pulse', 0.6, 8.0], fx: ['zoom'] },
      { v: 3, n: 1, shape: 'dm', col: 'c2', size: 0.01, layout: ['row', 0.5, 0.5, 0.5], phys: ['pulse', 0.1, 4], fx: ['burst'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float a=atan(p.y,p.x),r=length(p);float tile=abs(sin(a*8.0+u_time)*cos(r*12.0-u_time*2.5));vec3 col=mix(u_c1*0.45,u_c1*1.2,tile);col+=u_c2*pow(tile,3.0)*(0.45+0.55*u_v0+0.35*u_k0);col+=u_c3*smoothstep(0.24+u_v1*0.14,0.04,r)*0.45;gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'pad', x: 0, y: 0, w: 2, h: 2, v: 0, m: 'step', l: 'MOZART', c: 'o' },
      { k: 'pad', x: 2, y: 0, w: 2, h: 1, v: 1, m: 'note', n: 45, l: '808', c: 'd' },
      { k: 'pad', x: 2, y: 1, w: 1, h: 1, m: 'perf_stutter', l: 'STTR', c: 'o' },
      { k: 'pad', x: 3, y: 1, w: 1, h: 1, m: 'perf_drop', l: 'DROP', c: 'b' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'TRAP' },
      { k: 'toggle', x: 4, y: 1, w: 1, h: 1, v: 1, m: 'groove', l: '808', c: 'b', val: 1 },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: 'TRAP', c: 'y', val: 1 },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.6 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'TONE', val: 0.88 }
    ]
  },

  /* 22. CAN-CAN CHAOS (Offenbach) — D Major Party Toy, 160 BPM (~24.0s) */
  {
    t: 'Can-Can Chaos',
    skin: 2,
    bpm: 160,
    spb: 4,
    i: [
      [0.92, 220, 0.002, 0.06, 0.16, 2, 1.1, 0, 0, 0, 0.02, 0.72, 0.03],
      [0.95, 110, 0.003, 0.08, 0.14, 1, 1.2, 0, 0, 0, 0, 0.82, 0.03],
      [0.64, 440, 0.003, 0.05, 0.15, 3, 0.9, 0, 0, 0, 0.03, 0.6, 0.02],
      [0.75, -1800, 0.001, 0.015, 0.08, 3, 1.0, 0, 0.9, 0, 0, 0.48, 0.015]
    ],
    p: [
      [[62, 0, 62, 0, 64, 67, 66, 64, 69, 0, 69, 0, 69, 71, 66, 67], [38, 0, 50, 0, 38, 0, 50, 0, 45, 0, 57, 0, 45, 0, 57, 0], [62, 0, 66, 0, 69, 0, 66, 0, 64, 0, 69, 0, 73, 0, 69, 0], [36, 42, 38, 42, 36, 42, 38, 42, 36, 42, 38, 42, 36, 38, 39, 46]],
      [[64, 0, 64, 0, 64, 67, 66, 64, 62, 74, 73, 71, 69, 67, 66, 64], [43, 0, 55, 0, 45, 0, 57, 0, 38, 0, 50, 0, 45, 0, 38, 0], [67, 0, 71, 0, 69, 0, 73, 0, 62, 0, 66, 0, 69, 0, 74, 0], [36, 42, 38, 42, 36, 42, 38, 42, 36, 36, 38, 38, 39, 39, 36, 46]]
    ],
    s: [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
    acts: [
      [0.0, '#2e0824', '#ff2a6d', '#ffe600'],
      [0.5, '#0b2545', '#00f5d4', '#ff6b35']
    ],
    shapes: {
      bal: 'M0,-12 A9,11 0 1,0 0,10 L0,14 Z',
      st: 'M0,-13 L3,-3 L13,0 L3,3 L0,13 L-3,3 L-13,0 L-3,-3 Z'
    },
    rigs: [
      { v: 0, n: 6, shape: 'bal', col: 'c2', size: 1.05, layout: ['arc', 0.5, 0.44, 0.36, 0.14, 3.3, 6.1], phys: ['bounce', 30, 0.45, 8.0], fx: ['comet', 'ribbon', 'sparks', 'burst'] },
      { v: 2, n: 5, shape: 'st', col: 'c3', size: 0.9, layout: ['row', 0.16, 0.84, 0.24], phys: ['spin', 16, 3.5, 1.0], fx: ['sparks'] },
      { v: 3, n: 1, shape: 'st', col: 'c2', size: 0.01, layout: ['row', 0.5, 0.5, 0.5], phys: ['pulse', 0.1, 4], fx: ['burst', 'zoom'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float a=atan(p.y,p.x),r=length(p);float ray=smoothstep(0.2,0.8,sin(a*14.0+u_time*2.8));vec3 col=mix(u_c1*0.5,u_c1*1.3,ray*0.6+0.4);col+=u_c2*ray*exp(-r*1.6)*(0.4+0.5*u_v0+0.3*u_k0);col+=u_c3*smoothstep(0.26,0.02,r)*0.55;gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'pad', x: 0, y: 0, w: 2, h: 2, v: 0, m: 'step', l: 'CAN-CAN', c: 'o' },
      { k: 'pad', x: 2, y: 0, w: 2, h: 2, v: 2, m: 'harm', l: 'BRASS', c: 'y' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'PARTY' },
      { k: 'pad', x: 4, y: 1, w: 1, h: 1, m: 'perf_stop', l: 'STOP', c: 'd' },
      { k: 'pad', x: 5, y: 1, w: 1, h: 1, m: 'perf_stutter', l: 'STTR', c: 'o' },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.8 },
      { k: 'toggle', x: 1, y: 2, w: 1, h: 1, v: 1, m: 'groove', l: 'BASS', c: 'b', val: 1 },
      { k: 'toggle', x: 2, y: 2, w: 1, h: 1, v: 3, m: 'groove', l: 'DRUM', c: 'y', val: 1 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'TONE', val: 0.9 }
    ]
  },

  /* 23. CAROL OF THE BELLS — E Minor FM Carillon, 150 BPM (~24.0s) */
  {
    t: 'Carol of the Bells',
    skin: 1,
    bpm: 150,
    spb: 2,
    i: [
      [0.95, 220, 0.003, 0.05, 0.45, 4, 1.0, 0, 0, 0, 0.04, 0.7, 0.04],
      [0.9, 110, 0.015, 0.25, 0.4, 1, 1.1, 0, 0, 0, 0, 0.8, 0.06],
      [0.55, 440, 0.004, 0.06, 0.35, 0, 1.0, 0, 0, 0, 0.05, 0.6, 0.03],
      [0.48, -4200, 0.001, 0.01, 0.08, 3, 1.0, 0, 0.85, 0, 0, 0.4, 0.02]
    ],
    p: [
      [[71, 0, 70, 71, 67, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 42, 0]],
      [[71, 0, 70, 71, 67, 0], [40, 0, 0, 0, 0, 0], [79, 0, 0, 76, 0, 0], [36, 0, 42, 0, 38, 0]],
      [[71, 0, 70, 71, 67, 0], [38, 0, 0, 0, 0, 0], [78, 0, 0, 74, 0, 0], [36, 0, 42, 0, 38, 0]],
      [[76, 0, 76, 76, 74, 72], [40, 0, 0, 43, 0, 0], [83, 79, 83, 88, 83, 79], [36, 42, 38, 42, 36, 46]],
      [[71, 0, 71, 71, 69, 67], [38, 0, 0, 42, 0, 0], [81, 78, 86, 84, 81, 78], [36, 42, 38, 42, 39, 42]]
    ],
    s: [0, 0, 1, 2, 1, 2, 3, 4, 3, 4, 1, 2, 3, 4, 1, 2, 3, 4, 3, 4],
    acts: [
      [0.0, '#0a1936', '#7ce8ff', '#eef8ff'],
      [0.5, '#240822', '#ff4d6d', '#ffe27a']
    ],
    shapes: {
      bell: 'M-5,-12 Q-9,2 -14,12 Q0,16 14,12 Q9,2 5,-12 Z',
      clap: 'M-2,6 L2,6 L3,16 A3,3 0 1,1 -3,16 Z',
      prism: 'M0,-12 L7,0 L0,12 L-7,0 Z'
    },
    rigs: [
      { v: 0, n: 8, shape: 'bell', sub: 'clap', col: 'c2', size: 1.0, taper: 1, layout: ['arc', 0.5, 0.5, 0.4, 0.14, 3.35, 6.08], phys: ['pendulum', 44, 5.2, 6.8], fx: ['comet', 'ribbon', 'ring', 'sparks'] },
      { v: 1, n: 5, shape: 'prism', col: 'c2', size: 1.1, layout: ['row', 0.16, 0.84, 0.88], phys: ['rise', 72, 1.5], fx: ['beam', 'zoom'] },
      { v: 2, n: 6, shape: 'prism', col: 'c3', size: 0.85, layout: ['arc', 0.5, 0.22, 0.34, 0.08, 3.3, 6.12], phys: ['spin', 10, 3.5, 0.3], fx: ['beam', 'sparks'] },
      { v: 3, n: 1, shape: 'prism', col: 'c3', size: 0.01, layout: ['row', 0.5, 0.5, 0.5], phys: ['pulse', 0.1, 4], fx: ['burst'] }
    ],
    g: `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float g=0.5+u_k0*0.8;vec3 col=mix(u_c1*0.4,u_c1*1.15,smoothstep(-0.9,0.9,p.y));col+=u_c2*exp(-abs(p.y-0.18-sin(p.x*4.2+u_time*1.3)*0.16)*4.5)*(0.45+0.55*u_v0)*g;vec2 s=p*7.0+vec2(sin(u_time*0.6)*0.5,u_time*0.8);col+=u_c3*smoothstep(0.08,0.01,length(fract(s)-0.5))*step(0.65,h(floor(s)))*0.7;gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'pad', x: 0, y: 0, w: 2, h: 2, v: 0, m: 'step', l: 'BELL', c: 'o' },
      { k: 'strip', x: 2, y: 0, w: 4, h: 1, v: 0, m: 'scale', n: [67, 70, 71, 76], l: 'CHIME', c: 'c' },
      { k: 'oled', x: 2, y: 1, w: 2, h: 1, m: 'scope', l: 'SCOPE' },
      { k: 'toggle', x: 4, y: 1, w: 1, h: 1, v: 1, m: 'groove', l: 'ORGAN', c: 'b', val: 1 },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: 'SLEIGH', c: 'y', val: 1 },
      { k: 'pad', x: 0, y: 2, w: 2, h: 1, v: 2, m: 'harm', l: 'HARMONY', c: 'g' },
      { k: 'knob', x: 0, y: 3, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.71 },
      { k: 'knob', x: 1, y: 3, w: 1, h: 1, m: 'k0', l: 'SNOW', val: 0.6 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'TONE', val: 0.9 }
    ]
  },

  /* 24. TOCCATA VILLAIN (Bach) — D Minor Gothic Pipe Organ, 132 BPM (~29.1s) */
  {
    t: 'Toccata Villain',
    skin: 1,
    bpm: 132,
    spb: 4,
    i: [
      [0.95, 220, 0.005, 0.09, 0.28, 2, 1.0, 0, 0, 0, 0.04, 0.75, 0.04],
      [1.0, 110, 0.015, 0.3, 0.45, 1, 1.2, 0, 0, 0, 0, 0.85, 0.05],
      [0.65, 440, 0.004, 0.05, 0.22, 4, 1.0, 0, 0, 0, 0.05, 0.65, 0.03],
      [0.82, -120, 0.001, 0.04, 0.2, 0, 1.2, -18, 0.2, 0, 0, 0.55, 0.03]
    ],
    p: [
      [[81, 79, 81, 0, 0, 0, 0, 0, 79, 77, 76, 74, 73, 0, 74, 0], [38, 0, 0, 0, 0, 0, 0, 0, 38, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 69, 0, 74, 0], [36, 0, 0, 0, 0, 0, 0, 0, 36, 0, 0, 0, 36, 0, 0, 0]],
      [[74, 77, 81, 77, 74, 77, 81, 86, 85, 81, 79, 76, 73, 76, 79, 81], [38, 0, 0, 0, 41, 0, 0, 0, 45, 0, 0, 0, 37, 0, 0, 0], [62, 65, 69, 74, 65, 69, 74, 77, 69, 73, 76, 81, 73, 76, 81, 85], [36, 0, 42, 0, 38, 0, 36, 0, 36, 0, 42, 0, 38, 0, 36, 46]]
    ],
    s: [0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0],
    acts: [
      [0.0, '#121324', '#d4a72c', '#d8f3ff'],
      [0.5, '#1f0d2e', '#9d4edd', '#ffbe0b']
    ],
    shapes: {
      gear: 'M-4,-13 L4,-13 L5,-9 L9,-8 L12,-10 L14,-5 L10,-2 L10,2 L14,5 L12,10 L9,8 L5,9 L4,13 L-4,13 L-5,9 L-9,8 L-12,10 L-14,5 L-10,2 L-10,-2 L-14,-5 L-12,-10 L-9,-8 L-5,-9 Z',
      spire: 'M-8,14 L-8,-6 L0,-16 L8,-6 L8,14 Z'
    },
    rigs: [
      { v: 0, n: 8, shape: 'gear', col: 'c2', size: 1.0, layout: ['ring', 0.5, 0.48, 0.34, 0.21, 0.18], phys: ['spin', 11, 3.8, 0.25], fx: ['comet', 'ribbon', 'ring', 'sparks'] },
      { v: 1, n: 6, shape: 'spire', col: 'c2', size: 1.05, layout: ['row', 0.15, 0.85, 0.9], phys: ['rise', 78, 1.5], fx: ['beam', 'zoom'] },
      { v: 2, n: 6, shape: 'spire', col: 'c3', size: 0.8, layout: ['arc', 0.5, 0.22, 0.34, 0.08, 3.3, 6.1], phys: ['pulse', 0.48, 5.5], fx: ['beam'] },
      { v: 3, n: 1, shape: 'spire', col: 'c3', size: 0.01, layout: ['row', 0.5, 0.5, 0.5], phys: ['pulse', 0.1, 4], fx: ['burst', 'zoom'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float g=0.5+u_k0*0.8;float r=length(p),a=atan(p.y,p.x);vec3 col=mix(u_c1*0.4,u_c1*1.15,sin(a*8.0+r*9.0-u_time*2.2)*0.5+0.5);col+=u_c2*pow(abs(cos(a*6.0-u_time*0.35)),5.0)*exp(-r*1.9)*(0.45+0.6*u_v0)*g;col+=u_c3*(0.06/(r+0.07))*(0.4+0.65*u_v1+0.5*u_v3)*g;gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'pad', x: 0, y: 0, w: 2, h: 2, v: 0, m: 'step', l: 'PIPE', c: 'o' },
      { k: 'pad', x: 2, y: 0, w: 2, h: 1, v: 3, m: 'note', n: 36, l: 'THUNDER', c: 'd' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'SCOPE' },
      { k: 'pad', x: 2, y: 1, w: 1, h: 1, v: 2, m: 'harm', l: 'CHORD', c: 'g' },
      { k: 'pad', x: 3, y: 1, w: 1, h: 1, m: 'perf_stop', l: 'STOP', c: 'y' },
      { k: 'toggle', x: 4, y: 1, w: 1, h: 1, v: 1, m: 'groove', l: 'PEDAL', c: 'b', val: 1 },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: 'TIMP', c: 'y', val: 1 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, v: 0, m: 'decay', l: 'REVERB', val: 0.55 },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.54 },
      { k: 'knob', x: 1, y: 2, w: 1, h: 1, m: 'k0', l: 'ROSE', val: 0.6 }
    ]
  }
];
