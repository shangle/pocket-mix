import type { Cartridge } from '../types/cartridge';

/**
 * PACK 2: ARCADE — Boss Battles, Retro Classics, Racing & Chiptune Energy (6 unique cartridges)
 */
export const PACK_ARCADE: Cartridge[] = [
  /* 7. BOSS FIGHT 8-BIT — E Minor, 152 BPM (~25.3s) */
  {
    t: 'Boss Fight 8-Bit',
    skin: 2,
    bpm: 152,
    spb: 4,
    i: [
      [0.86, 220, 0.002, 0.05, 0.1, 3, 1.0, 0, 0, 0, 0.02, 0.72, 0.02],
      [0.95, 110, 0.002, 0.06, 0.12, 2, 1.25, 0, 0, 0, 0, 0.78, 0.02],
      [0.58, 440, 0.002, 0.04, 0.1, 1, 1.0, 0, 0, 0, 0.03, 0.62, 0.02],
      [0.72, -1600, 0.001, 0.015, 0.07, 3, 1.0, 0, 0.9, 0, 0, 0.45, 0.015]
    ],
    p: [
      [[76, 0, 76, 0, 79, 0, 78, 0, 76, 0, 71, 0, 74, 0, 76, 0], [40, 0, 52, 0, 40, 0, 52, 0, 36, 0, 48, 0, 38, 0, 50, 0], [64, 67, 71, 76, 64, 67, 71, 76, 60, 64, 67, 72, 62, 66, 69, 74], [36, 42, 38, 42, 36, 42, 38, 42, 36, 42, 38, 42, 36, 38, 38, 46]],
      [[83, 0, 81, 0, 79, 0, 78, 0, 76, 0, 74, 0, 71, -1, 0, 0], [43, 0, 55, 0, 43, 0, 55, 0, 45, 0, 57, 0, 47, 0, 59, 0], [67, 71, 74, 79, 67, 71, 74, 79, 69, 72, 76, 81, 71, 74, 78, 83], [36, 42, 38, 42, 36, 36, 38, 42, 36, 42, 38, 42, 38, 38, 39, 46]],
      [[76, 79, 83, 79, 76, 79, 83, 88, 86, 83, 81, 79, 78, 0, 71, 0], [40, 0, 40, 0, 36, 0, 36, 0, 38, 0, 38, 0, 47, 47, 47, 0], [64, 0, 67, 0, 60, 0, 64, 0, 62, 0, 66, 0, 63, 0, 71, 0], [36, 42, 38, 42, 36, 42, 38, 42, 36, 36, 38, 38, 39, 39, 39, 46]]
    ],
    s: [0, 1, 0, 2, 0, 1, 2, 1, 0, 1, 0, 2, 0, 1, 2, 1],
    acts: [
      [0.0, '#171029', '#ff3d6e', '#ffe033'],
      [0.5, '#0b1e2d', '#00f5ff', '#ff5000']
    ],
    shapes: {
      pix: 'M-11,-11 L11,-11 L11,11 L-11,11 Z',
      sh: 'M0,-13 L12,-5 L8,11 L0,14 L-8,11 L-12,-5 Z'
    },
    rigs: [
      { v: 0, n: 8, shape: 'pix', col: 'c2', size: 1.05, layout: ['grid', 4, 0.22, 0.78, 0.34, 0.56], phys: ['bounce', 18, 0.4, 9.5], fx: ['comet', 'ribbon', 'ring', 'sparks'] },
      { v: 1, n: 6, shape: 'pix', col: 'c3', size: 1.0, layout: ['row', 0.14, 0.86, 0.86], phys: ['rise', 72, 2.2], fx: ['beam', 'zoom'] },
      { v: 2, n: 6, shape: 'sh', col: 'c2', size: 0.9, layout: ['arc', 0.5, 0.2, 0.36, 0.07, 3.3, 6.1], phys: ['spin', 16, 4.0, 0.7], fx: ['sparks'] },
      { v: 3, n: 1, shape: 'pix', col: 'c3', size: 0.01, layout: ['row', 0.5, 0.5, 0.5], phys: ['pulse', 0.1, 4], fx: ['burst'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float g=0.5+u_k0*0.85;vec2 q=floor(p*12.0)/12.0;float r=length(q);vec3 col=mix(u_c1*0.45,u_c1*1.25,step(0.0,sin(q.x*6.0+u_time*2.0)*cos(q.y*6.0-u_time*2.0))*0.45+0.25);col+=u_c2*smoothstep(0.45+u_v1*0.14,0.34,r)*exp(-abs(r-0.36)*8.0)*g;col+=u_c3*exp(-abs(p.y)*16.0)*(0.2+0.5*u_v0)*g;gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'pad', x: 0, y: 0, w: 2, h: 2, v: 0, m: 'step', l: 'ATTACK', c: 'o' },
      { k: 'pad', x: 2, y: 0, w: 2, h: 2, v: 2, m: 'harm', l: 'SHIELD', c: 'b' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'HP' },
      { k: 'toggle', x: 4, y: 1, w: 1, h: 1, v: 1, m: 'groove', l: 'BASS', c: 'b', val: 1 },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: 'BEAT', c: 'y', val: 1 },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.73 },
      { k: 'pad', x: 1, y: 2, w: 1, h: 1, m: 'perf_crush', l: 'CRUSH', c: 'd' },
      { k: 'pad', x: 2, y: 2, w: 1, h: 1, m: 'perf_stutter', l: 'STTR', c: 'o' },
      { k: 'pad', x: 3, y: 2, w: 1, h: 1, v: 3, m: 'note', n: 36, l: 'BOOM', c: 'd' },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'TONE', val: 0.85 }
    ]
  },

  /* 8. KOROBEINIKI ARCADE — A Minor, 144 BPM (~26.7s) */
  {
    t: 'Korobeiniki Arcade',
    skin: 2,
    bpm: 144,
    spb: 4,
    i: [
      [0.85, 220, 0.002, 0.06, 0.1, 3, 1.0, 0, 0, 0, 0.02, 0.7, 0.02],
      [0.95, 110, 0.002, 0.07, 0.11, 2, 1.1, 0, 0, 0, 0, 0.75, 0.02],
      [0.55, 440, 0.002, 0.04, 0.1, 1, 1.0, 0, 0, 0, 0.03, 0.6, 0.02],
      [0.68, -2400, 0.001, 0.015, 0.07, 3, 1.0, 0, 0.9, 0, 0, 0.45, 0.015]
    ],
    p: [
      [[76, 0, 0, 0, 71, 0, 72, 0, 74, 0, 0, 0, 72, 0, 71, 0], [40, 0, 52, 0, 40, 0, 52, 0, 40, 0, 52, 0, 40, 0, 52, 0], [64, 68, 71, 76, 64, 68, 71, 76, 64, 68, 71, 76, 64, 68, 71, 76], [36, 0, 38, 0, 36, 0, 38, 0, 36, 0, 38, 0, 36, 0, 38, 42]],
      [[69, 0, 0, 0, 69, 0, 72, 0, 76, 0, 0, 0, 74, 0, 72, 0], [45, 0, 57, 0, 45, 0, 57, 0, 45, 0, 57, 0, 45, 0, 57, 0], [69, 72, 76, 81, 69, 72, 76, 81, 69, 72, 76, 81, 69, 72, 76, 81], [36, 0, 38, 0, 36, 0, 38, 0, 36, 0, 38, 0, 36, 38, 38, 46]],
      [[71, 0, 0, 0, 0, 0, 72, 0, 74, 0, 0, 0, 76, 0, 0, 0], [40, 0, 52, 0, 40, 0, 52, 0, 40, 0, 52, 0, 40, 0, 52, 0], [68, 71, 76, 80, 68, 71, 76, 80, 68, 71, 76, 80, 68, 71, 76, 80], [36, 0, 38, 0, 36, 0, 38, 0, 36, 0, 38, 0, 36, 0, 38, 0]],
      [[72, 0, 0, 0, 69, 0, 0, 0, 69, 0, 0, 0, 0, 0, 0, 0], [45, 0, 57, 0, 45, 0, 57, 0, 45, 0, 43, 0, 41, 0, 40, 0], [69, 72, 76, 81, 69, 72, 76, 81, 69, 72, 76, 81, 76, 74, 72, 71], [36, 0, 38, 0, 36, 0, 38, 0, 38, 0, 38, 0, 36, 38, 39, 0]]
    ],
    s: [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3],
    acts: [
      [0.0, '#100c2b', '#00e5ff', '#ff2a85'],
      [0.5, '#1a0933', '#ff2a85', '#ffe600']
    ],
    shapes: {
      tile: 'M-11,-11 L11,-11 L11,11 L-11,11 Z',
      eq: 'M-7,-12 L7,-12 L7,12 L-7,12 Z'
    },
    rigs: [
      { v: 0, n: 8, shape: 'tile', col: 'c2', size: 1.05, layout: ['grid', 4, 0.22, 0.78, 0.34, 0.58], phys: ['bounce', 16, 0.35, 9.0], fx: ['comet', 'ribbon', 'ring'] },
      { v: 1, n: 6, shape: 'eq', col: 'c3', size: 1.0, layout: ['row', 0.14, 0.86, 0.88], phys: ['rise', 68, 2.2], fx: ['beam', 'zoom'] },
      { v: 2, n: 6, shape: 'tile', col: 'c2', size: 0.75, layout: ['arc', 0.5, 0.2, 0.36, 0.06, 3.3, 6.1], phys: ['spin', 14, 4.0, 0.6], fx: ['sparks'] },
      { v: 3, n: 1, shape: 'tile', col: 'c3', size: 0.01, layout: ['row', 0.5, 0.5, 0.5], phys: ['pulse', 0.1, 4], fx: ['burst'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float g=0.45+u_k0*0.9;vec3 col=mix(u_c1*0.45,u_c1*1.2,smoothstep(-0.8,0.8,p.y));float y=max(0.06,abs(p.y+0.12));vec2 gr=vec2(p.x/y,0.75/y+u_time*2.6);vec2 f=abs(fract(gr)-0.5);float ln=1.0-smoothstep(0.03,0.11,min(f.x,f.y));col+=u_c2*ln*smoothstep(0.15,-0.85,p.y)*(0.55+0.5*u_v1)*g;col+=u_c3*exp(-abs(p.y+0.12)*16.0)*(0.6+0.6*u_v0)*g;gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'strip', x: 0, y: 0, w: 4, h: 1, v: 0, m: 'scale', n: [69, 71, 72, 76], l: '8-BIT', c: 'd' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'SCOPE' },
      { k: 'pad', x: 0, y: 1, w: 1, h: 1, v: 3, m: 'note', n: 36, l: 'KICK', c: 'd' },
      { k: 'pad', x: 1, y: 1, w: 1, h: 1, m: 'perf_stutter', l: 'STTR', c: 'o' },
      { k: 'pad', x: 2, y: 1, w: 2, h: 1, v: 0, m: 'step', l: 'RIFF', c: 'o' },
      { k: 'toggle', x: 4, y: 1, w: 1, h: 1, v: 2, m: 'groove', l: 'ARP', c: 'g', val: 1 },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: 'BEAT', c: 'y', val: 1 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'k0', l: 'NEON', val: 0.65 },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.66 }
    ]
  },

  /* 9. RAINBOW KART TURBO — Joyful Bb Major Racing Anthem, 148 BPM (~25.9s) */
  {
    t: 'Rainbow Kart Turbo',
    skin: 0,
    bpm: 148,
    spb: 4,
    i: [
      [0.92, 220, 0.004, 0.08, 0.2, 2, 1.1, 0, 0, 0, 0.02, 0.72, 0.03],
      [0.95, 110, 0.003, 0.09, 0.14, 1, 1.25, 0, 0, 0, 0, 0.8, 0.03],
      [0.62, 440, 0.004, 0.06, 0.18, 4, 1.0, 0, 0, 0, 0.03, 0.62, 0.02],
      [0.72, -2000, 0.001, 0.015, 0.08, 3, 1.0, 0, 0.88, 0, 0, 0.45, 0.015]
    ],
    p: [
      [[70, 0, 74, 0, 77, 0, 82, -1, 79, 0, 77, 0, 74, 0, 70, 0], [46, 0, 58, 0, 46, 0, 58, 0, 43, 0, 55, 0, 43, 0, 55, 0], [62, 0, 65, 0, 70, 0, 74, 0, 67, 0, 70, 0, 74, 0, 79, 0], [36, 42, 38, 42, 36, 42, 38, 46, 36, 42, 38, 42, 36, 36, 39, 42]],
      [[75, 0, 77, 0, 79, 0, 82, 0, 84, -1, 82, 0, 79, 0, 77, 0], [39, 0, 51, 0, 39, 0, 51, 0, 41, 0, 53, 0, 41, 0, 53, 0], [63, 0, 67, 0, 70, 0, 75, 0, 65, 0, 69, 0, 72, 0, 77, 0], [36, 42, 38, 42, 36, 42, 38, 42, 36, 38, 36, 38, 39, 39, 36, 46]]
    ],
    s: [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
    acts: [
      [0.0, '#102247', '#ffe033', '#ff4d94'],
      [0.5, '#0b3838', '#2de2aa', '#70a1ff']
    ],
    shapes: {
      star: 'M0,-13 L3.6,-4 L13,-3 L6,3 L8,12 L0,7 L-8,12 L-6,3 L-13,-3 L-3.6,-4 Z',
      arr: 'M-11,6 L0,-8 L11,6 L5,6 L0,-1 L-5,6 Z'
    },
    rigs: [
      { v: 0, n: 6, shape: 'star', col: 'c2', size: 1.05, layout: ['arc', 0.5, 0.36, 0.36, 0.14, 3.3, 6.1], phys: ['spin', 15, 3.2, 0.9], fx: ['comet', 'ribbon', 'sparks'] },
      { v: 1, n: 4, shape: 'arr', col: 'c3', size: 1.15, layout: ['row', 0.2, 0.8, 0.86], phys: ['bounce', 26, 0.4, 8.5], fx: ['beam', 'zoom'] },
      { v: 3, n: 1, shape: 'star', col: 'c2', size: 0.01, layout: ['row', 0.5, 0.5, 0.5], phys: ['pulse', 0.1, 4], fx: ['burst'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float curve=sin(u_time*1.2)*(p.y+0.2)*0.7;float track=abs(p.x-curve);float rb=sin(track*18.0-u_time*6.0)*0.5+0.5;vec3 col=mix(u_c1*0.5,u_c1*1.3,smoothstep(-0.8,0.8,p.y));vec3 rainbow=0.5+0.5*cos(u_time*2.0+track*7.0+vec3(0.0,2.1,4.2));col+=rainbow*smoothstep(0.42,0.08,track)*smoothstep(0.3,-0.8,p.y)*(0.55+0.45*u_k0);col+=u_c2*step(0.7,rb)*exp(-length(p)*2.2)*0.4*u_v0;gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'pad', x: 0, y: 0, w: 2, h: 2, v: 0, m: 'step', l: 'BOOST', c: 'o' },
      { k: 'pad', x: 2, y: 0, w: 2, h: 2, v: 2, m: 'harm', l: 'DRIFT', c: 'g' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'LAP' },
      { k: 'pad', x: 4, y: 1, w: 1, h: 1, m: 'perf_stutter', l: 'STTR', c: 'y' },
      { k: 'pad', x: 5, y: 1, w: 1, h: 1, m: 'perf_sweep', l: 'TURBO', c: 'b' },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.7 },
      { k: 'toggle', x: 1, y: 2, w: 1, h: 1, v: 1, m: 'groove', l: 'BASS', c: 'b', val: 1 },
      { k: 'toggle', x: 2, y: 2, w: 1, h: 1, v: 3, m: 'groove', l: 'DRUM', c: 'y', val: 1 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'TONE', val: 0.88 }
    ]
  },

  /* 10. DUNGEON 16-BIT — C Minor Baroque Harpsichord Castle Theme, 138 BPM (~27.8s) */
  {
    t: 'Dungeon 16-Bit',
    skin: 1,
    bpm: 138,
    spb: 4,
    i: [
      [0.9, 220, 0.002, 0.05, 0.14, 3, 1.1, 0, 0, 0, 0.02, 0.7, 0.03],
      [0.96, 110, 0.003, 0.08, 0.16, 2, 1.25, 0, 0, 0, 0, 0.8, 0.03],
      [0.65, 440, 0.002, 0.04, 0.12, 4, 1.0, 0, 0, 0, 0.04, 0.6, 0.02],
      [0.72, -1700, 0.001, 0.02, 0.09, 3, 1.0, 0, 0.9, 0, 0, 0.5, 0.02]
    ],
    p: [
      [[72, 0, 75, 0, 79, 77, 75, 74, 72, 0, 67, 0, 71, 0, 74, 0], [36, 36, 48, 36, 36, 36, 48, 36, 36, 36, 48, 36, 35, 35, 47, 35], [60, 63, 67, 72, 60, 63, 67, 72, 60, 63, 67, 72, 59, 62, 67, 71], [36, 0, 38, 0, 36, 0, 38, 42, 36, 0, 38, 0, 36, 38, 38, 46]],
      [[80, 0, 79, 0, 77, 75, 74, 72, 74, 0, 71, 0, 72, -1, 0, 0], [32, 32, 44, 32, 34, 34, 46, 34, 31, 31, 43, 31, 36, 0, 36, 0], [63, 68, 72, 75, 62, 65, 70, 74, 62, 67, 71, 74, 60, 63, 67, 72], [36, 42, 38, 42, 36, 42, 38, 42, 36, 36, 38, 38, 36, 42, 39, 46]]
    ],
    s: [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
    acts: [
      [0.0, '#1a0c0e', '#ff7b29', '#ffd166'],
      [0.5, '#120a24', '#9d4edd', '#ff4d6d']
    ],
    shapes: {
      swd: 'M0,-15 L4,-4 L2,6 L7,6 L7,9 L2,9 L2,14 L-2,14 L-2,9 L-7,9 L-7,6 L-2,6 L-4,-4 Z',
      flm: 'M0,-14 Q9,-2 7,8 A7,7 0 1,1 -7,8 Q-9,-2 0,-14 Z'
    },
    rigs: [
      { v: 0, n: 6, shape: 'swd', col: 'c3', size: 1.0, layout: ['arc', 0.5, 0.44, 0.34, 0.14, 3.3, 6.1], phys: ['bounce', 22, 0.35, 8.0], fx: ['comet', 'ribbon', 'sparks'] },
      { v: 2, n: 4, shape: 'flm', col: 'c2', size: 1.15, layout: ['row', 0.18, 0.82, 0.84], phys: ['rise', 60, 2.0], fx: ['beam', 'zoom'] },
      { v: 3, n: 1, shape: 'flm', col: 'c2', size: 0.01, layout: ['row', 0.5, 0.5, 0.5], phys: ['pulse', 0.1, 4], fx: ['burst'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);vec2 b=p*vec2(5.0,9.0);b.x+=step(1.0,mod(floor(b.y),2.0))*0.5;float mortar=smoothstep(0.06,0.12,min(abs(fract(b.x)-0.5),abs(fract(b.y)-0.5)));vec3 col=u_c1*(0.45+0.55*mortar);float torch=exp(-length(p-vec2(0.0,-0.05))*(2.2-sin(u_time*14.0)*0.15));col+=u_c2*torch*(0.55+0.5*u_v0+0.35*u_k0);col+=u_c3*exp(-length(p-vec2(0.0,-0.1))*5.0)*0.5;gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'strip', x: 0, y: 0, w: 4, h: 1, v: 0, m: 'scale', n: [72, 74, 75, 79], l: 'SPELL', c: 'd' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'SCOPE' },
      { k: 'pad', x: 0, y: 1, w: 2, h: 1, v: 0, m: 'step', l: 'SWORD', c: 'o' },
      { k: 'pad', x: 2, y: 1, w: 1, h: 1, m: 'perf_crush', l: 'CRUSH', c: 'd' },
      { k: 'pad', x: 3, y: 1, w: 1, h: 1, m: 'perf_dub', l: 'ECHO', c: 'g' },
      { k: 'toggle', x: 4, y: 1, w: 1, h: 1, v: 1, m: 'groove', l: 'BASS', c: 'b', val: 1 },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: 'BEAT', c: 'y', val: 1 },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.6 },
      { k: 'knob', x: 1, y: 2, w: 1, h: 1, m: 'k0', l: 'TORCH', val: 0.6 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'TONE', val: 0.85 }
    ]
  },

  /* 11. CYBER RUNNER — Dark Matrix E Minor, 134 BPM (~28.6s) */
  {
    t: 'Cyber Runner',
    skin: 1,
    bpm: 134,
    spb: 4,
    i: [
      [0.88, 220, 0.002, 0.06, 0.14, 3, 1.3, 0, 0, 0, 0.02, 0.68, 0.03],
      [1.0, 110, 0.002, 0.08, 0.12, 2, 1.4, 0, 0, 0, 0, 0.85, 0.02],
      [0.6, 440, 0.002, 0.04, 0.1, 2, 1.1, 0, 0, 0, 0.04, 0.58, 0.02],
      [0.8, -1900, 0.001, 0.02, 0.09, 3, 1.0, 0, 0.9, 0, 0, 0.52, 0.02]
    ],
    p: [
      [[64, 67, 71, 76, 64, 67, 71, 76, 67, 71, 74, 79, 66, 69, 74, 78], [40, 40, 0, 40, 40, 40, 0, 40, 36, 36, 0, 36, 38, 38, 0, 38], [52, 0, 55, 0, 59, 0, 64, 0, 55, 0, 59, 0, 54, 0, 57, 0], [36, 42, 36, 42, 38, 42, 36, 42, 36, 42, 36, 42, 38, 42, 39, 46]],
      [[76, 0, 79, 0, 78, 0, 74, 0, 76, 0, 71, 0, 69, 0, 71, 0], [40, 40, 40, 0, 40, 40, 40, 0, 35, 35, 35, 0, 33, 33, 38, 0], [64, 0, 0, 0, 62, 0, 0, 0, 59, 0, 0, 0, 57, 0, 62, 0], [36, 42, 38, 42, 36, 42, 38, 42, 36, 36, 38, 42, 39, 39, 38, 46]]
    ],
    s: [0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 1, 0],
    acts: [
      [0.0, '#041a10', '#00ff88', '#00e5ff'],
      [0.5, '#071422', '#00d9ff', '#ff2a85']
    ],
    shapes: {
      bar: 'M-5,-14 L5,-14 L5,14 L-5,14 Z',
      chip: 'M-11,-11 L11,-11 L11,11 L-11,11 Z'
    },
    rigs: [
      { v: 0, n: 8, shape: 'bar', col: 'c2', size: 1.0, layout: ['row', 0.14, 0.86, 0.45], phys: ['rise', 82, 2.6], fx: ['beam', 'sparks'] },
      { v: 1, n: 5, shape: 'chip', col: 'c3', size: 1.0, layout: ['row', 0.18, 0.82, 0.84], phys: ['pulse', 0.52, 7.0], fx: ['ring', 'zoom'] },
      { v: 3, n: 1, shape: 'chip', col: 'c2', size: 0.01, layout: ['row', 0.5, 0.5, 0.5], phys: ['pulse', 0.1, 4], fx: ['burst'] }
    ],
    g: `float h(vec2 p){return fract(sin(dot(p,vec2(12.7,311.7)))*43758.5);}void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);vec2 c=vec2(p.x*18.0,p.y*10.0+u_time*5.5);float colId=floor(c.x);float drop=fract(c.y*0.18+h(vec2(colId,1.0)));float cell=step(0.35,h(floor(c)))*smoothstep(0.95,0.2,drop);vec3 col=u_c1*0.45+u_c2*cell*(0.45+0.6*u_v0+0.4*u_k0);col+=u_c3*exp(-abs(p.y+0.15)*14.0)*(0.3+0.5*u_v1);gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'strip', x: 0, y: 0, w: 4, h: 1, v: 0, m: 'scale', n: [64, 67, 71, 76], l: 'CYBER', c: 'd' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'SYS' },
      { k: 'pad', x: 0, y: 1, w: 2, h: 1, v: 0, m: 'step', l: 'GLITCH', c: 'g' },
      { k: 'pad', x: 2, y: 1, w: 1, h: 1, m: 'perf_drop', l: 'DROP', c: 'b' },
      { k: 'pad', x: 3, y: 1, w: 1, h: 1, m: 'perf_crush', l: 'CRUSH', c: 'd' },
      { k: 'toggle', x: 4, y: 1, w: 1, h: 1, v: 1, m: 'groove', l: 'BASS', c: 'b', val: 1 },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: 'BEAT', c: 'y', val: 1 },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.56 },
      { k: 'knob', x: 1, y: 2, w: 1, h: 1, m: 'k0', l: 'RAIN', val: 0.65 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'FILT', val: 0.88 }
    ]
  },

  /* 12. 8-BIT VICTORY! — C Major Triumphant RPG Fanfare, 140 BPM (~20.6s) */
  {
    t: '8-Bit Victory!',
    skin: 2,
    bpm: 140,
    spb: 4,
    i: [
      [0.92, 220, 0.002, 0.07, 0.2, 3, 1.0, 0, 0, 0, 0.03, 0.75, 0.03],
      [0.94, 110, 0.003, 0.1, 0.18, 1, 1.2, 0, 0, 0, 0, 0.82, 0.04],
      [0.64, 440, 0.002, 0.06, 0.18, 4, 1.0, 0, 0, 0, 0.04, 0.68, 0.03],
      [0.7, -2200, 0.001, 0.015, 0.08, 3, 1.0, 0, 0.88, 0, 0, 0.45, 0.015]
    ],
    p: [
      [[72, 0, 72, 0, 72, 0, 72, -1, 68, -1, 0, 0, 70, -1, 0, 0], [48, 0, 0, 0, 48, 0, 48, -1, 44, -1, 0, 0, 46, -1, 0, 0], [64, 0, 64, 0, 64, 0, 64, -1, 60, -1, 0, 0, 62, -1, 0, 0], [36, 0, 38, 0, 36, 0, 36, 0, 38, 0, 38, 0, 39, 39, 46, 0]],
      [[72, -1, 70, 72, 76, -1, 79, -1, 84, -1, -1, 0, 79, 0, 84, 0], [48, 0, 55, 0, 48, 0, 55, 0, 48, 0, 43, 0, 41, 0, 43, 0], [64, 67, 72, 76, 67, 72, 76, 79, 72, 76, 79, 84, 79, 76, 72, 79], [36, 42, 38, 42, 36, 42, 38, 42, 36, 36, 38, 42, 36, 38, 39, 46]]
    ],
    s: [0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1],
    acts: [
      [0.0, '#10243d', '#ffd43b', '#ffffff'],
      [0.5, '#1f1238', '#ff6b6b', '#51cf66']
    ],
    shapes: {
      crn: 'M-12,10 L-12,-4 L-5,2 L0,-10 L5,2 L12,-4 L12,10 Z',
      st: 'M0,-12 L3,-3 L12,0 L3,3 L0,12 L-3,3 L-12,0 L-3,-3 Z'
    },
    rigs: [
      { v: 0, n: 6, shape: 'crn', col: 'c2', size: 1.05, layout: ['arc', 0.5, 0.44, 0.34, 0.14, 3.3, 6.1], phys: ['bounce', 28, 0.42, 7.5], fx: ['comet', 'ring', 'sparks', 'burst'] },
      { v: 2, n: 6, shape: 'st', col: 'c3', size: 0.9, layout: ['ring', 0.5, 0.4, 0.35, 0.18, 0.65], phys: ['spin', 14, 3.0, 0.8], fx: ['sparks'] },
      { v: 3, n: 1, shape: 'st', col: 'c2', size: 0.01, layout: ['row', 0.5, 0.5, 0.5], phys: ['pulse', 0.1, 4], fx: ['burst', 'zoom'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float a=atan(p.y,p.x),r=length(p);float rays=smoothstep(0.25,0.85,cos(a*12.0-u_time*1.8));vec3 col=mix(u_c1*0.5,u_c1*1.25,smoothstep(0.8,0.0,r));col+=u_c2*rays*exp(-r*1.8)*(0.45+0.55*u_v0+0.4*u_k0);col+=u_c3*smoothstep(0.18,0.02,r)*0.65;gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'pad', x: 0, y: 0, w: 2, h: 2, v: 0, m: 'step', l: 'HERO', c: 'o' },
      { k: 'pad', x: 2, y: 0, w: 2, h: 2, v: 2, m: 'harm', l: 'FANFARE', c: 'y' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'WIN!' },
      { k: 'toggle', x: 4, y: 1, w: 1, h: 1, m: 'fx', l: 'SPARK', c: 'o', val: 1 },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: 'BEAT', c: 'y', val: 1 },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.62 },
      { k: 'knob', x: 1, y: 2, w: 1, h: 1, m: 'k0', l: 'GLOW', val: 0.7 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'TONE', val: 0.9 }
    ]
  }
];
