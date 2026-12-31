import type { Cartridge } from '../types/cartridge';

/**
 * PACK 4: REMIX — Classical Masterpieces Reimagined with Demoscene Fractals, Ink, Lightning & Monoliths
 */
export const PACK_REMIX: Cartridge[] = [
  /* 19. HALL OF THE MOUNTAIN KING — 3D Gothic Monolith Cavern + Wireframe Spears */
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
      spk: 'M-8,12 L0,-14 L8,12 Z'
    },
    rigs: [
      { v: 0, n: 6, shape: 'spk', col: 'c3', size: 1.0, layout: ['stairs', 0.14, 0.86, 0.68, 0.36], phys: ['bounce', 22, 0.38, 8.5], fx: ['wire', 'comet'] }
    ],
    g: `float map(vec3 p){float z=mod(p.z+u_time*2.6,3.0)-1.5;float x=abs(p.x)-1.4;float arch=1.4-abs(p.y);float pil=max(abs(x)-0.32,abs(z)-0.32);return min(arch,pil);}void main(){vec2 uv=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);vec3 ro=vec3(0.0,-0.1,0.0),rd=normalize(vec3(uv,1.1));float t=0.0;for(int i=0;i<22;i++){float d=map(ro+rd*t);if(d<0.015||t>12.0)break;t+=d*0.9;}vec3 p=ro+rd*t;float shaft=pow(max(0.0,sin(uv.x*7.0+uv.y*2.0+u_time*0.6)),8.0);float fog=exp(-t*0.26);vec3 col=u_c1*(0.4+0.6*fog)+u_c2*shaft*(0.35+0.4*u_v0+0.3*u_k0)+u_c3*exp(-length(uv-vec2(0.0,-0.15))*3.5)*(0.25+0.4*u_v1);gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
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

  /* 20. FÜR ELISE LO-FI — Domain-Warped Sumi-e Liquid Ink Marble + Solid Ivory Piano Bars */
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
      [0.0, '#eae6dc', '#f2a65a', '#1d2438'],
      [0.5, '#e2e8e4', '#6b9080', '#1b2638']
    ],
    shapes: {
      key: 'M-10,-6 L10,-6 L10,6 L-10,6 Z'
    },
    rigs: [
      { v: 0, n: 6, shape: 'key', col: 'c3', size: 0.9, layout: ['stairs', 0.16, 0.84, 0.68, 0.34], phys: ['bounce', 16, 0.28, 6.0], fx: ['solid'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y)*2.4;for(int i=1;i<5;i++){float fi=float(i);p+=vec2(sin(p.y*fi+u_time*0.45),cos(p.x*fi-u_time*0.35))/fi*0.65;}float ink=smoothstep(-0.3,0.9,sin(p.x+p.y));vec3 col=mix(u_c1,u_c3,ink*0.72);col=mix(col,u_c2,smoothstep(0.75,0.98,sin(p.x*1.5-u_time))*0.42*(0.6+0.5*u_v0));gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'pad', x: 0, y: 0, w: 2, h: 2, v: 0, m: 'step', l: 'ELISE', c: 'o' },
      { k: 'strip', x: 2, y: 0, w: 4, h: 1, v: 0, m: 'scale', n: [69, 71, 72, 76], l: 'PIANO', c: 'c' },
      { k: 'oled', x: 2, y: 1, w: 2, h: 1, m: 'scope', l: 'INK' },
      { k: 'toggle', x: 4, y: 1, w: 1, h: 1, v: 1, m: 'groove', l: 'BASS', c: 'b', val: 1 },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: 'BEAT', c: 'y', val: 1 },
      { k: 'pad', x: 0, y: 2, w: 2, h: 1, m: 'perf_dub', l: 'ECHO', c: 'g' },
      { k: 'knob', x: 0, y: 3, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.37 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'WARM', val: 0.62 }
    ]
  },

  /* 21. TURKISH MARCH TRAP — Shattering Voronoi Gold & Ruby Stained-Glass Cellular Fractal */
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
      [0.0, '#1f1006', '#ffd166', '#ff3b5c'],
      [0.5, '#170829', '#c77dff', '#00f5d4']
    ],
    shapes: {
      dm: 'M0,-12 L9,0 L0,12 L-9,0 Z'
    },
    rigs: [
      { v: 0, n: 8, shape: 'dm', col: 'c2', size: 1.0, layout: ['ring', 0.5, 0.48, 0.34, 0.2, 0.55], phys: ['spin', 14, 3.8, 0.7], fx: ['wire', 'sparks'] }
    ],
    g: `vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y)*4.0;vec2 n=floor(p),f=fract(p);float d1=8.0,d2=8.0;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 o=h2(n+g);o=0.5+0.42*sin(u_time*1.8+6.28*o);float d=length(g+o-f);if(d<d1){d2=d1;d1=d;}else if(d<d2){d2=d;}}float edge=smoothstep(0.08,0.0,d2-d1);vec3 col=mix(u_c1,u_c3,clamp(d1*0.9,0.0,1.0)*(0.5+0.4*u_v1))+u_c2*edge*(0.8+0.5*u_v0+0.3*u_k0);gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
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

  /* 22. CAN-CAN CHAOS — Optical-Illusion Circus Pinwheel Sunburst Spiral + Solid Bursts */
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
      [0.0, '#fff3db', '#ff2a6d', '#1b263b'],
      [0.5, '#0b2545', '#00f5d4', '#ffe600']
    ],
    shapes: {
      st: 'M0,-12 L3,-3 L12,0 L3,3 L0,12 L-3,3 L-12,0 L-3,-3 Z'
    },
    rigs: [
      { v: 0, n: 6, shape: 'st', col: 'c3', size: 1.0, layout: ['spiral', 0.5, 0.5, 0.1, 0.38, 1.2, 0.9], phys: ['spin', 16, 3.5, 1.0], fx: ['solid'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float a=atan(p.y,p.x),r=length(p);float dir=sin(u_beat*0.785)*2.0;float sp=step(0.0,sin(a*12.0+r*10.0-u_time*3.2+dir));float rings=step(0.5,fract(r*8.0-u_time*2.2));vec3 col=mix(u_c1,u_c2,sp);col=mix(col,u_c3,step(0.9,abs(sp-rings))*0.28);col=mix(col,u_c3,step(r,0.12+u_v0*0.06));gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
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

  /* 23. CAROL OF THE BELLS — Zooming Julia Fractal Ice Crystal Snowflake + Wire Bell Ring */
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
      [0.0, '#07142b', '#7ce8ff', '#eef8ff'],
      [0.5, '#1f0620', '#ff4d6d', '#ffe27a']
    ],
    shapes: {
      bell: 'M-5,-11 Q-9,2 -13,11 Q0,15 13,11 Q9,2 5,-11 Z'
    },
    rigs: [
      { v: 0, n: 6, shape: 'bell', col: 'c3', size: 0.95, layout: ['arc', 0.5, 0.48, 0.36, 0.14, 3.35, 6.08], phys: ['pendulum', 44, 5.2, 6.8], fx: ['wire', 'ghost', 'comet'] }
    ],
    g: `void main(){vec2 z=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y)*2.1;vec2 c=vec2(-0.74+sin(u_time*0.4)*0.08,0.18+cos(u_time*0.35)*0.08);float it=0.0;for(int i=0;i<22;i++){z=vec2(z.x*z.x-z.y*z.y,2.0*z.x*z.y)+c;if(dot(z,z)>4.0)break;it+=1.0;}float v=it/22.0;vec3 col=mix(u_c1*0.45,u_c2,smoothstep(0.15,0.85,v));col+=u_c3*pow(v,2.5)*(0.6+0.6*u_v0+0.3*u_k0);gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'pad', x: 0, y: 0, w: 2, h: 2, v: 0, m: 'step', l: 'BELL', c: 'o' },
      { k: 'strip', x: 2, y: 0, w: 4, h: 1, v: 0, m: 'scale', n: [67, 70, 71, 76], l: 'CHIME', c: 'c' },
      { k: 'oled', x: 2, y: 1, w: 2, h: 1, m: 'scope', l: 'JULIA' },
      { k: 'toggle', x: 4, y: 1, w: 1, h: 1, v: 1, m: 'groove', l: 'ORGAN', c: 'b', val: 1 },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: 'SLEIGH', c: 'y', val: 1 },
      { k: 'pad', x: 0, y: 2, w: 2, h: 1, v: 2, m: 'harm', l: 'HARMONY', c: 'g' },
      { k: 'knob', x: 0, y: 3, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.71 },
      { k: 'knob', x: 1, y: 3, w: 1, h: 1, m: 'k0', l: 'ICE', val: 0.6 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'TONE', val: 0.9 }
    ]
  },

  /* 24. TOCCATA VILLAIN — Procedural Cathedral Organ Pipe Array + Plasma Lightning + Osc */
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
      [0.0, '#120e21', '#d4a72c', '#d8f3ff'],
      [0.5, '#1d072b', '#b5179e', '#ffe066']
    ],
    shapes: {
      dot: 'M0,-2 A2,2 0 1,0 0,2 Z'
    },
    rigs: [
      { v: 0, n: 1, shape: 'dot', col: 'c3', size: 0.01, layout: ['row', 0.5, 0.5, 0.5], phys: ['pulse', 0.1, 4], fx: ['osc'] }
    ],
    g: `void main(){vec2 uv=gl_FragCoord.xy/u_res;float pX=fract(uv.x*11.0);float id=abs(floor(uv.x*11.0)-5.0);float hTop=0.92-id*0.09;float pipe=step(0.14,pX)*step(pX,0.86)*step(uv.y,hTop);float cyl=sin(clamp((pX-0.14)/0.72,0.0,1.0)*3.14159);float boltX=sin(uv.y*16.0+u_time*18.0)*0.08+sin(uv.y*34.0-u_time*24.0)*0.03;float bolt=0.012/(abs(uv.x-0.5-boltX)+0.01)*(0.35+u_v3*1.1+u_v1*0.6);vec3 col=u_c1*0.5+u_c2*pipe*(cyl*cyl)*(0.55+0.4*u_v0)+u_c3*bolt*(0.5+0.4*u_k0);gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'strip', x: 0, y: 0, w: 4, h: 1, v: 0, m: 'scale', n: [74, 76, 77, 81], l: 'ORGAN', c: 'd' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'PIPE' },
      { k: 'pad', x: 0, y: 1, w: 2, h: 1, v: 2, m: 'harm', l: 'CHORD', c: 'g' },
      { k: 'pad', x: 2, y: 1, w: 2, h: 1, v: 3, m: 'note', n: 36, l: 'THUNDER', c: 'd' },
      { k: 'toggle', x: 4, y: 1, w: 1, h: 1, v: 1, m: 'groove', l: 'PEDAL', c: 'b', val: 1 },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: 'TIMP', c: 'y', val: 1 },
      { k: 'pad', x: 0, y: 2, w: 2, h: 1, v: 0, m: 'step', l: 'BACH', c: 'o' },
      { k: 'pad', x: 2, y: 2, w: 1, h: 1, m: 'perf_stop', l: 'STOP', c: 'y' },
      { k: 'knob', x: 3, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.54 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, v: 0, m: 'decay', l: 'REVERB', val: 0.55 }
    ]
  }
];
