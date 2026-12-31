import type { Cartridge } from '../types/cartridge';

/**
 * PACK 3: CHILL — Cozy Toybox, Lo-Fi, Music Box, Island & Ambient Space (6 unique cartridges)
 */
export const PACK_CHILL: Cartridge[] = [
  /* 13. POCKET POP (2-BTN JUNIOR TOY) — C Major, 124 BPM (~23.2s) */
  {
    t: 'Pocket Pop (2-Btn)',
    skin: 0,
    bpm: 124,
    spb: 2,
    i: [
      [0.92, 220, 0.004, 0.08, 0.3, 4, 1.0, 0, 0, 0, 0.03, 0.72, 0.04],
      [0.95, 110, 0.006, 0.14, 0.2, 1, 1.2, 0, 0, 0, 0, 0.8, 0.05],
      [0.64, 330, 0.008, 0.14, 0.34, 1, 0.9, 0, 0, 0, 0.04, 0.7, 0.05],
      [0.68, -2200, 0.001, 0.015, 0.08, 3, 1.0, 0, 0.88, 0, 0, 0.45, 0.02]
    ],
    p: [
      [[72, -1, 76, 0, 79, -1, 76, 0], [48, 0, 0, 0, 48, 0, 43, 0], [64, -1, 0, 0, 67, -1, 0, 0], [36, 42, 38, 42, 36, 42, 38, 42]],
      [[74, -1, 72, 0, 69, -1, 67, 0], [45, 0, 0, 0, 45, 0, 41, 0], [60, -1, 0, 0, 64, -1, 0, 0], [36, 42, 38, 42, 36, 36, 39, 42]],
      [[69, 0, 72, 0, 74, 0, 76, 0], [41, 0, 41, 0, 43, 0, 43, 0], [65, -1, 0, 0, 67, -1, 0, 0], [36, 42, 38, 42, 36, 42, 38, 46]],
      [[79, -1, 76, 0, 72, -1, -1, 0], [43, 0, 43, 0, 48, 0, 0, 0], [67, -1, 0, 0, 64, -1, -1, 0], [36, 36, 38, 42, 36, 42, 39, 42]]
    ],
    s: [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3],
    acts: [
      [0.0, '#18242e', '#ff6422', '#fff4e0'],
      [0.33, '#102e28', '#14d49a', '#ffe8a3'],
      [0.66, '#261e2e', '#ffaa22', '#d6f8ef']
    ],
    shapes: {
      cap: 'M-11,-11 Q0,-14 11,-11 Q14,0 11,11 Q0,14 -11,11 Q-14,0 -11,-11 Z',
      dot: 'M0,-12 A12,12 0 1,0 0,12 A12,12 0 1,0 0,-12 Z',
      star: 'M0,-12 L3,-3 L12,0 L3,3 L0,12 L-3,3 L-12,0 L-3,-3 Z'
    },
    rigs: [
      { v: 0, n: 8, shape: 'cap', col: 'c2', size: 1.05, layout: ['arc', 0.5, 0.48, 0.36, 0.14, 3.3, 6.1], phys: ['bounce', 26, 0.35, 7.5], fx: ['comet', 'ribbon', 'ring', 'sparks'] },
      { v: 1, n: 5, shape: 'dot', col: 'c3', size: 1.2, layout: ['row', 0.18, 0.82, 0.84], phys: ['pulse', 0.55, 6.0], fx: ['ring', 'zoom'] },
      { v: 2, n: 6, shape: 'star', col: 'c2', size: 0.95, layout: ['arc', 0.5, 0.22, 0.34, 0.08, 3.3, 6.1], phys: ['spin', 11, 3.5, 0.4], fx: ['beam', 'sparks'] },
      { v: 3, n: 1, shape: 'dot', col: 'c3', size: 0.01, layout: ['row', 0.5, 0.5, 0.5], phys: ['pulse', 0.1, 4], fx: ['burst'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float g=0.45+u_k0*0.85;vec3 col=mix(u_c1*0.6,u_c1*1.25,smoothstep(-0.85,0.85,p.y));float r=sin(length(p)*14.0-u_time*2.2)*0.5+0.5;col+=u_c2*pow(r,4.0)*exp(-length(p)*1.5)*g*(0.3+0.55*u_v0);col+=u_c3*smoothstep(0.45+u_v1*0.12,0.08,length(p-vec2(0.0,-0.08)))*0.26*g;gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'pad', x: 0, y: 0, w: 2, h: 2, v: 0, m: 'step', l: 'MELODY', c: 'o' },
      { k: 'pad', x: 2, y: 0, w: 2, h: 2, v: 2, m: 'harm', l: 'HARM', c: 'g' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'SCOPE' },
      { k: 'toggle', x: 4, y: 1, w: 1, h: 1, v: 1, m: 'groove', l: 'BASS', c: 'b', val: 1 },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: 'DRUM', c: 'y', val: 1 },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.47 },
      { k: 'knob', x: 1, y: 2, w: 1, h: 1, m: 'k0', l: 'GLOW', val: 0.52 },
      { k: 'knob', x: 2, y: 2, w: 1, h: 1, v: 0, m: 'decay', l: 'TAIL', val: 0.35 },
      { k: 'pad', x: 3, y: 2, w: 1, h: 1, m: 'perf_stutter', l: 'STTR', c: 'o' },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'TONE', val: 0.85 }
    ]
  },

  /* 14. LO-FI RAINY CAT — F Maj9 / D Min7, 84 BPM (~22.9s) */
  {
    t: 'Lo-Fi Rainy Cat',
    skin: 0,
    bpm: 84,
    spb: 4,
    i: [
      [0.85, 220, 0.012, 0.16, 0.42, 1, 0.9, 0, 0, 2.5, 0.04, 0.72, 0.08],
      [0.9, 110, 0.015, 0.25, 0.35, 0, 1.1, 0, 0, 0, 0, 0.82, 0.06],
      [0.65, 330, 0.018, 0.26, 0.55, 1, 0.85, 0, 0.05, 1.8, 0.06, 0.68, 0.09],
      [0.52, -3200, 0.002, 0.02, 0.09, 3, 1.0, 0, 0.92, 0, 0, 0.4, 0.02]
    ],
    p: [
      [[69, 0, 0, 72, 76, -1, 0, 0, 72, 0, 69, 0, 65, -1, 0, 0], [41, -1, -1, 0, 0, 0, 41, 0, 38, -1, -1, 0, 0, 0, 45, 0], [64, -1, 0, 0, 69, -1, 0, 0, 60, -1, 0, 0, 65, -1, 0, 0], [36, 0, 42, 0, 38, 0, 42, 42, 36, 0, 36, 0, 38, 0, 42, 0]],
      [[67, 0, 72, 0, 74, -1, 0, 0, 72, 0, 67, 0, 64, -1, 0, 0], [43, -1, -1, 0, 0, 0, 43, 0, 48, -1, -1, 0, 0, 0, 43, 0], [62, -1, 0, 0, 67, -1, 0, 0, 64, -1, 0, 0, 67, -1, 0, 0], [36, 0, 42, 0, 38, 0, 42, 0, 36, 0, 42, 36, 38, 0, 46, 0]]
    ],
    s: [0, 1, 0, 1, 0, 1, 0, 1],
    acts: [
      [0.0, '#1e1b2e', '#ffbe76', '#a8dadc'],
      [0.5, '#1b263b', '#f4a261', '#e9c46a']
    ],
    shapes: {
      drop: 'M0,-12 Q9,0 7,9 A7,7 0 1,1 -7,9 Q-9,0 0,-12 Z',
      orb: 'M0,-11 A11,11 0 1,0 0,11 A11,11 0 1,0 0,-11 Z'
    },
    rigs: [
      { v: 0, n: 6, shape: 'orb', col: 'c2', size: 1.0, layout: ['arc', 0.5, 0.45, 0.34, 0.14, 3.3, 6.1], phys: ['bounce', 16, 0.28, 4.5], fx: ['ribbon', 'ring'] },
      { v: 1, n: 4, shape: 'orb', col: 'c3', size: 1.3, layout: ['row', 0.2, 0.8, 0.82], phys: ['pulse', 0.4, 3.5], fx: ['ring'] },
      { v: 2, n: 5, shape: 'drop', col: 'c2', size: 0.9, layout: ['row', 0.16, 0.84, 0.22], phys: ['rise', 50, 1.0], fx: ['beam'] },
      { v: 3, n: 1, shape: 'drop', col: 'c3', size: 0.01, layout: ['row', 0.5, 0.5, 0.5], phys: ['pulse', 0.1, 4], fx: ['burst'] }
    ],
    g: `float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float g=0.4+u_k0*0.8;vec3 col=mix(u_c1*0.5,u_c1*1.15,smoothstep(-0.8,0.8,p.y));vec2 r=vec2(p.x*10.0,p.y*4.0+u_time*3.2);float rn=smoothstep(0.06,0.01,abs(fract(r.x)-0.5))*smoothstep(0.85,0.2,fract(r.y))*step(0.55,h(floor(r)));col+=u_c3*rn*0.42*g;col+=u_c2*exp(-length(p-vec2(0.0,0.05))*2.2)*0.45*g*(0.4+0.6*u_v0);gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'strip', x: 0, y: 0, w: 4, h: 1, v: 0, m: 'scale', n: [65, 69, 72, 74], l: 'RHODES', c: 'c' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'SCOPE' },
      { k: 'pad', x: 0, y: 1, w: 2, h: 1, v: 2, m: 'harm', l: 'COZY', c: 'g' },
      { k: 'pad', x: 2, y: 1, w: 2, h: 1, m: 'perf_dub', l: 'ECHO', c: 'o' },
      { k: 'toggle', x: 4, y: 1, w: 1, h: 1, v: 1, m: 'groove', l: 'BASS', c: 'b', val: 1 },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: 'BEAT', c: 'y', val: 1 },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.09 },
      { k: 'knob', x: 1, y: 2, w: 1, h: 1, m: 'k0', l: 'LAMP', val: 0.55 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'WARM', val: 0.58 }
    ]
  },

  /* 15. MUSIC BOX LULLABY — Delicate G Major Waltz, 96 BPM (~22.5s) */
  {
    t: 'Music Box Lullaby',
    skin: 0,
    bpm: 96,
    spb: 3,
    i: [
      [0.88, 220, 0.002, 0.08, 0.55, 4, 1.0, 0, 0, 0, 0.05, 0.72, 0.04],
      [0.72, 110, 0.015, 0.28, 0.45, 0, 1.0, 0, 0, 0, 0, 0.75, 0.06],
      [0.52, 440, 0.004, 0.08, 0.45, 4, 1.0, 0, 0, 0, 0.06, 0.65, 0.04],
      [0.24, -4200, 0.001, 0.01, 0.06, 3, 1.0, 0, 0.85, 0, 0, 0.3, 0.015]
    ],
    p: [
      [[79, 0, 83, 0, 86, 0, 83, 0, 81, 0, 79, 0], [43, -1, 0, 0, 0, 0, 50, -1, 0, 0, 0, 0], [71, 0, 0, 74, 0, 0, 67, 0, 0, 71, 0, 0], [42, 0, 0, 42, 0, 0, 42, 0, 0, 42, 0, 0]],
      [[84, 0, 83, 0, 81, 0, 79, -1, -1, 0, 74, 0], [48, -1, 0, 0, 0, 0, 43, -1, 0, 0, 0, 0], [72, 0, 0, 76, 0, 0, 71, 0, 0, 74, 0, 0], [42, 0, 0, 42, 0, 0, 42, 0, 0, 42, 0, 0]]
    ],
    s: [0, 1, 0, 1, 0, 1, 0, 1, 0],
    acts: [
      [0.0, '#101836', '#c8b6ff', '#fff8d6'],
      [0.5, '#191038', '#90e0ef', '#ffd6ff']
    ],
    shapes: {
      moon: 'M4,-12 A12,12 0 1,0 4,12 A9,10 0 1,1 4,-12 Z',
      orb: 'M0,-8 A8,8 0 1,0 0,8 A8,8 0 1,0 0,-8 Z'
    },
    rigs: [
      { v: 0, n: 7, shape: 'orb', col: 'c3', size: 1.0, layout: ['arc', 0.5, 0.44, 0.36, 0.14, 3.3, 6.1], phys: ['pendulum', 38, 4.5, 6.0], fx: ['comet', 'ribbon', 'ring', 'sparks'] },
      { v: 2, n: 3, shape: 'moon', col: 'c2', size: 1.25, layout: ['row', 0.25, 0.75, 0.24], phys: ['pendulum', 24, 3.5, 4.0], fx: ['beam'] },
      { v: 3, n: 1, shape: 'orb', col: 'c3', size: 0.01, layout: ['row', 0.5, 0.5, 0.5], phys: ['pulse', 0.1, 4], fx: ['burst'] }
    ],
    g: `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);vec3 col=mix(u_c1*0.4,u_c1*1.2,smoothstep(-0.9,0.9,p.y));vec2 s=p*9.0+vec2(u_time*0.18,0.0);float tw=sin(u_time*3.0+h(floor(s))*20.0)*0.5+0.5;col+=u_c3*smoothstep(0.11,0.01,length(fract(s)-0.5))*step(0.62,h(floor(s)))*(0.4+0.6*tw);col+=u_c2*exp(-length(p-vec2(0.0,0.2))*2.0)*0.45*(0.4+0.6*u_v0+0.3*u_k0);gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'pad', x: 0, y: 0, w: 2, h: 2, v: 0, m: 'step', l: 'WIND-UP', c: 'c' },
      { k: 'pad', x: 2, y: 0, w: 2, h: 2, v: 2, m: 'harm', l: 'CHIME', c: 'g' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'WALTZ' },
      { k: 'pad', x: 4, y: 1, w: 1, h: 1, m: 'perf_dub', l: 'ECHO', c: 'b' },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 1, m: 'groove', l: 'BASS', c: 'b', val: 1 },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.2 },
      { k: 'knob', x: 1, y: 2, w: 1, h: 1, v: 0, m: 'decay', l: 'TAIL', val: 0.72 },
      { k: 'knob', x: 2, y: 2, w: 1, h: 1, m: 'k0', l: 'STARS', val: 0.6 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'SOFT', val: 0.72 }
    ]
  },

  /* 16. TROPICAL STEELPAN — Sunlit F Major Calypso, 114 BPM (~25.3s) */
  {
    t: 'Tropical Steelpan',
    skin: 2,
    bpm: 114,
    spb: 4,
    i: [
      [0.92, 220, 0.002, 0.09, 0.3, 4, 1.08, 0.4, 0, 0, 0.03, 0.7, 0.04],
      [0.9, 110, 0.005, 0.14, 0.22, 1, 1.15, 0, 0, 0, 0, 0.8, 0.05],
      [0.58, 330, 0.005, 0.09, 0.25, 1, 0.9, 0, 0, 0, 0.04, 0.62, 0.04],
      [0.62, -3200, 0.001, 0.015, 0.07, 3, 1.0, 0, 0.88, 0, 0, 0.42, 0.015]
    ],
    p: [
      [[77, 0, 0, 81, 0, 0, 84, 0, 81, 0, 79, 0, 77, -1, 0, 0], [41, 0, 0, 48, 0, 0, 41, 0, 43, 0, 0, 50, 0, 0, 43, 0], [65, 0, 0, 69, 0, 0, 72, 0, 67, 0, 0, 71, 0, 0, 74, 0], [36, 42, 42, 39, 42, 42, 36, 42, 36, 42, 42, 39, 42, 42, 56, 42]],
      [[82, 0, 0, 81, 0, 0, 79, 0, 76, 0, 79, 0, 77, -1, 0, 0], [46, 0, 0, 53, 0, 0, 48, 0, 41, 0, 0, 48, 0, 0, 41, 0], [70, 0, 0, 74, 0, 0, 72, 0, 65, 0, 0, 69, 0, 0, 72, 0], [36, 42, 39, 42, 36, 42, 46, 42, 36, 42, 39, 42, 36, 56, 39, 42]]
    ],
    s: [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
    acts: [
      [0.0, '#073b4c', '#ffd166', '#06d6a0'],
      [0.5, '#0b4f6c', '#ff9f1c', '#cbf3f0']
    ],
    shapes: {
      disc: 'M0,-12 A12,12 0 1,0 0,12 A12,12 0 1,0 0,-12 Z',
      diam: 'M0,-11 L11,0 L0,11 L-11,0 Z'
    },
    rigs: [
      { v: 0, n: 6, shape: 'disc', col: 'c2', size: 1.05, layout: ['arc', 0.5, 0.42, 0.36, 0.14, 3.3, 6.1], phys: ['bounce', 26, 0.38, 7.2], fx: ['comet', 'ribbon', 'ring', 'sparks'] },
      { v: 1, n: 5, shape: 'diam', col: 'c3', size: 1.05, layout: ['row', 0.18, 0.82, 0.84], phys: ['pulse', 0.5, 6.0], fx: ['ring'] },
      { v: 3, n: 1, shape: 'diam', col: 'c2', size: 0.01, layout: ['row', 0.5, 0.5, 0.5], phys: ['pulse', 0.1, 4], fx: ['burst'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float w=sin(p.x*6.0+u_time*2.6)*0.08+cos(p.x*10.0-u_time*1.8)*0.04;vec3 col=mix(u_c1*0.6,u_c3*0.7,smoothstep(-0.7,0.7,p.y));col+=u_c2*smoothstep(0.32,0.1,length(p-vec2(0.0,0.22)))*0.75;col+=u_c3*smoothstep(0.06,0.0,abs(p.y+0.15-w))*(0.45+0.5*u_v0+0.3*u_k0);gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'strip', x: 0, y: 0, w: 4, h: 1, v: 0, m: 'scale', n: [77, 79, 81, 84], l: 'PAN', c: 'y' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'SUN' },
      { k: 'pad', x: 0, y: 1, w: 2, h: 1, v: 0, m: 'step', l: 'CALYPSO', c: 'o' },
      { k: 'pad', x: 2, y: 1, w: 2, h: 1, m: 'perf_dub', l: 'ECHO', c: 'g' },
      { k: 'toggle', x: 4, y: 1, w: 1, h: 1, v: 1, m: 'groove', l: 'BASS', c: 'b', val: 1 },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: 'SHKR', c: 'y', val: 1 },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.37 },
      { k: 'knob', x: 1, y: 2, w: 1, h: 1, m: 'k0', l: 'WAVE', val: 0.6 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'TONE', val: 0.85 }
    ]
  },

  /* 17. BOSSA CAFÉ — Smooth Cmaj7 Lounge, 116 BPM (~24.8s) */
  {
    t: 'Bossa Café',
    skin: 0,
    bpm: 116,
    spb: 4,
    i: [
      [0.86, 220, 0.008, 0.16, 0.36, 1, 0.9, 0, 0, 1.5, 0.04, 0.72, 0.06],
      [0.92, 110, 0.01, 0.24, 0.3, 0, 1.08, 0, 0, 0, 0, 0.82, 0.06],
      [0.62, 330, 0.01, 0.18, 0.4, 1, 0.85, 0, 0, 0, 0.05, 0.65, 0.06],
      [0.42, -3600, 0.001, 0.015, 0.06, 3, 1.0, 0, 0.92, 0, 0, 0.38, 0.015]
    ],
    p: [
      [[76, 0, 0, 74, 0, 0, 72, 0, 0, 71, 0, 0, 69, -1, 0, 0], [48, -1, 0, 0, 43, 0, 0, 0, 50, -1, 0, 0, 45, 0, 0, 0], [64, 0, 0, 64, 0, 0, 67, 0, 65, 0, 0, 65, 0, 0, 69, 0], [36, 0, 42, 36, 42, 0, 39, 0, 42, 36, 0, 42, 39, 0, 42, 0]],
      [[74, 0, 0, 72, 0, 0, 71, 0, 0, 69, 0, 0, 67, -1, 0, 0], [43, -1, 0, 0, 50, 0, 0, 0, 48, -1, 0, 0, 43, 0, 0, 0], [62, 0, 0, 65, 0, 0, 67, 0, 64, 0, 0, 67, 0, 0, 71, 0], [36, 0, 42, 0, 39, 0, 42, 36, 42, 0, 39, 0, 42, 0, 42, 0]]
    ],
    s: [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
    acts: [
      [0.0, '#2b1e1a', '#e07a5f', '#f4f1de'],
      [0.5, '#1f2d2a', '#81b29a', '#f2cc8f']
    ],
    shapes: {
      key: 'M-11,-7 L11,-7 L11,7 L-11,7 Z',
      cup: 'M-10,-8 L10,-8 L8,10 Q0,13 -8,10 Z'
    },
    rigs: [
      { v: 0, n: 6, shape: 'key', col: 'c2', size: 1.05, layout: ['stairs', 0.16, 0.84, 0.62, 0.34], phys: ['bounce', 20, 0.32, 6.5], fx: ['ribbon', 'ring'] },
      { v: 1, n: 4, shape: 'cup', col: 'c3', size: 1.15, layout: ['row', 0.2, 0.8, 0.84], phys: ['pulse', 0.42, 4.5], fx: ['ring'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float a=smoothstep(0.45,0.43,length(p-vec2(0.0,-0.1)))*step(-0.1,p.y);float a2=smoothstep(0.28,0.26,length(p-vec2(0.0,-0.1)))*step(-0.1,p.y);vec3 col=mix(u_c1*0.55,u_c1*1.15,smoothstep(-0.8,0.8,p.y));col=mix(col,u_c2,a*(0.65+0.3*u_v0));col=mix(col,u_c3,a2*(0.6+0.3*u_k0));gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'strip', x: 0, y: 0, w: 4, h: 1, v: 0, m: 'scale', n: [64, 67, 71, 74], l: 'KEYS', c: 'c' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'CAFÉ' },
      { k: 'pad', x: 0, y: 1, w: 2, h: 1, v: 2, m: 'harm', l: 'VAMP', c: 'g' },
      { k: 'pad', x: 2, y: 1, w: 2, h: 1, v: 0, m: 'step', l: 'MELODY', c: 'o' },
      { k: 'toggle', x: 4, y: 1, w: 1, h: 1, v: 1, m: 'groove', l: 'BASS', c: 'b', val: 1 },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: 'BRUSH', c: 'y', val: 1 },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.39 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'WARM', val: 0.65 }
    ]
  },

  /* 18. SPACE AMBIENT LAB — D Dorian Floating Nebula, 76 BPM (~25.3s) */
  {
    t: 'Space Ambient Lab',
    skin: 1,
    bpm: 76,
    spb: 4,
    i: [
      [0.82, 220, 0.04, 0.25, 0.75, 4, 0.95, 0, 0, 1.5, 0.08, 0.7, 0.12],
      [0.78, 110, 0.08, 0.45, 0.85, 0, 1.0, 0, 0, 0.8, 0, 0.82, 0.15],
      [0.58, 330, 0.05, 0.35, 0.8, 1, 0.85, 0, 0.08, 1.2, 0.09, 0.65, 0.14],
      [0.2, -4600, 0.002, 0.02, 0.1, 3, 1.0, 0, 0.9, 0, 0, 0.25, 0.02]
    ],
    p: [
      [[74, -1, 0, 0, 81, -1, 0, 0, 76, -1, 0, 0, 72, -1, -1, 0], [38, -1, -1, -1, -1, -1, -1, -1, 41, -1, -1, -1, -1, -1, -1, -1], [62, -1, -1, 0, 69, -1, -1, 0, 64, -1, -1, 0, 60, -1, -1, 0], [42, 0, 0, 0, 0, 0, 0, 0, 42, 0, 0, 0, 0, 0, 0, 0]],
      [[79, -1, 0, 0, 76, -1, 0, 0, 74, -1, 0, 0, 69, -1, -1, 0], [43, -1, -1, -1, -1, -1, -1, -1, 38, -1, -1, -1, -1, -1, -1, -1], [67, -1, -1, 0, 64, -1, -1, 0, 62, -1, -1, 0, 57, -1, -1, 0], [42, 0, 0, 0, 0, 0, 0, 0, 46, 0, 0, 0, 0, 0, 0, 0]]
    ],
    s: [0, 1, 0, 1, 0, 1, 0, 1],
    acts: [
      [0.0, '#070b21', '#48bfe3', '#c77dff'],
      [0.5, '#0c1f2e', '#64dfdf', '#ffb703']
    ],
    shapes: {
      pl: 'M0,-10 A10,10 0 1,0 0,10 A10,10 0 1,0 0,-10 Z',
      rng: 'M-15,0 A15,5 0 1,0 15,0 A15,5 0 1,0 -15,0 Z'
    },
    rigs: [
      { v: 0, n: 6, shape: 'pl', sub: 'rng', col: 'c2', size: 1.0, layout: ['ring', 0.5, 0.46, 0.34, 0.2, 0.22], phys: ['pulse', 0.42, 3.0], fx: ['ribbon', 'ring', 'sparks'] },
      { v: 1, n: 3, shape: 'pl', col: 'c3', size: 1.4, layout: ['row', 0.25, 0.75, 0.84], phys: ['pulse', 0.38, 2.2], fx: ['ring'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float n=sin(p.x*3.0+u_time*0.4)*cos(p.y*3.2-u_time*0.3)+sin(length(p)*4.0-u_time*0.6)*0.5;vec3 col=u_c1*0.6+u_c2*smoothstep(-0.3,1.1,n)*0.55*(0.6+0.4*u_k0)+u_c3*exp(-length(p)*2.2)*0.45*(0.4+0.5*u_v0);gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'pad', x: 0, y: 0, w: 2, h: 2, v: 0, m: 'step', l: 'ORBIT', c: 'b' },
      { k: 'pad', x: 2, y: 0, w: 2, h: 2, v: 2, m: 'harm', l: 'COSMOS', c: 'g' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'LAB' },
      { k: 'pad', x: 4, y: 1, w: 1, h: 1, m: 'perf_dub', l: 'ECHO', c: 'b' },
      { k: 'pad', x: 5, y: 1, w: 1, h: 1, m: 'perf_sweep', l: 'DRIFT', c: 'o' },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'pitch', l: 'PITCH', val: 0.5 },
      { k: 'knob', x: 1, y: 2, w: 1, h: 1, v: 0, m: 'decay', l: 'TAIL', val: 0.8 },
      { k: 'knob', x: 2, y: 2, w: 1, h: 1, m: 'k0', l: 'NEBULA', val: 0.65 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'DARK', val: 0.62 }
    ]
  }
];
