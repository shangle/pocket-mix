import type { Cartridge } from '../types/cartridge';

/**
 * PACK 2: ARCADE — 3D Mode-7 Highways, Raymarched Dungeons, Pixel Bosses & Vector CRTs
 */
export const PACK_ARCADE: Cartridge[] = [
  /* 7. BOSS FIGHT 8-BIT — Chunky Pixel-Art Voxel Lava Arena + Pulsing Boss Core */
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
      [0.0, '#1a0714', '#ff3d2e', '#ffe033'],
      [0.5, '#0b1829', '#00f5ff', '#ff5000']
    ],
    shapes: {
      pix: 'M-10,-10 L10,-10 L10,10 L-10,10 Z'
    },
    rigs: [
      { v: 0, n: 6, shape: 'pix', col: 'c3', size: 0.95, layout: ['grid', 3, 0.28, 0.72, 0.34, 0.52], phys: ['bounce', 16, 0.38, 10.0], fx: ['solid'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);vec2 q=floor(p*14.0)/14.0;float r=length(q);float lava=sin(q.x*9.0+u_time*3.0)*cos(q.y*9.0-u_time*4.0);float core=step(r,0.22+u_v0*0.1);float ring=step(abs(r-0.36-u_v1*0.12),0.06);vec3 col=mix(u_c1*0.5,u_c2*0.65,step(0.35,lava));col=mix(col,u_c3,ring);col=mix(col,vec3(1.0),core*0.85);col+=u_c2*step(-0.35,-q.y)*(0.3+0.5*u_v3);gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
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

  /* 8. KOROBEINIKI ARCADE — Green/Cyan Vector CRT Wireframe Falling Blocks + Perspective Grid */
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
      [0.0, '#041214', '#29ffb3', '#00e5ff'],
      [0.5, '#120829', '#ff2a85', '#29ffb3']
    ],
    shapes: {
      blk: 'M-11,-11 L11,-11 L11,11 L-11,11 Z'
    },
    rigs: [
      { v: 0, n: 8, shape: 'blk', col: 'c2', size: 1.0, layout: ['grid', 4, 0.22, 0.78, 0.34, 0.56], phys: ['bounce', 16, 0.35, 9.0], fx: ['wire', 'comet'] }
    ],
    g: `float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}void main(){vec2 uv=gl_FragCoord.xy/u_res;vec2 g=vec2(uv.x*10.0,uv.y*16.0+u_time*3.5);vec2 f=abs(fract(g)-0.5);float cell=step(0.62,h(floor(g)));float edge=1.0-smoothstep(0.06,0.12,min(0.5-f.x,0.5-f.y));float wire=smoothstep(0.05,0.01,min(f.x,f.y))*0.2;vec3 col=u_c1*0.4+u_c2*wire+u_c3*cell*edge*(0.45+0.55*u_v0+0.3*u_k0);col*=0.82+0.18*sin(gl_FragCoord.y*1.6);gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'strip', x: 0, y: 0, w: 4, h: 1, v: 0, m: 'scale', n: [69, 71, 72, 76], l: '8-BIT', c: 'd' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'CRT' },
      { k: 'pad', x: 0, y: 1, w: 1, h: 1, v: 3, m: 'note', n: 36, l: 'KICK', c: 'd' },
      { k: 'pad', x: 1, y: 1, w: 1, h: 1, m: 'perf_stutter', l: 'STTR', c: 'o' },
      { k: 'pad', x: 2, y: 1, w: 2, h: 1, v: 0, m: 'step', l: 'RIFF', c: 'o' },
      { k: 'toggle', x: 4, y: 1, w: 1, h: 1, v: 2, m: 'groove', l: 'ARP', c: 'g', val: 1 },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: 'BEAT', c: 'y', val: 1 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'k0', l: 'VECTOR', val: 0.65 },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.66 }
    ]
  },

  /* 9. RAINBOW KART TURBO — 3D Mode-7 Banking S-Curve Highway + Checkered Curbs */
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
      arr: 'M-11,6 L0,-8 L11,6 L5,6 L0,-1 L-5,6 Z'
    },
    rigs: [
      { v: 1, n: 4, shape: 'arr', col: 'c2', size: 1.05, layout: ['row', 0.22, 0.78, 0.85], phys: ['bounce', 20, 0.35, 9.0], fx: ['solid'] }
    ],
    g: `void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);vec3 col=mix(u_c1*0.6,vec3(0.45,0.75,1.0),smoothstep(-0.1,0.8,p.y));if(p.y<0.12){float z=1.0/max(0.05,0.12-p.y);float cx=sin(z*0.25+u_time*1.3)*0.45;float rx=(p.x-cx)*z;float road=step(abs(rx),2.2);float curb=step(2.0,abs(rx))*step(abs(rx),2.55);float dash=step(0.45,fract(z*0.5-u_time*4.5));vec3 rb=0.55+0.45*cos(z*0.8-u_time*5.0+rx*1.2+vec3(0.0,2.1,4.2));vec3 curbCol=mix(vec3(1.0),vec3(0.95,0.15,0.2),step(0.5,fract(z*0.7-u_time*4.5)));col=mix(u_c1*0.5,rb*(0.75+0.25*u_v0),road);col=mix(col,curbCol,curb);col=mix(col,vec3(1.0),road*step(abs(rx),0.1)*dash);}gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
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

  /* 10. DUNGEON 16-BIT — Pure 3D Raymarched Torchlit Stone Corridor (Wolf3D/Doom wall projection!) */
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
      [0.0, '#140b0d', '#ff7b29', '#ffd166'],
      [0.5, '#0e071c', '#9d4edd', '#ff4d6d']
    ],
    shapes: {},
    rigs: [],
    g: `float map(vec3 p){float z=p.z+u_time*2.8;float pil=length(vec2(abs(p.x)-1.25,mod(z,3.0)-1.5))-0.22;float hall=min(1.55-abs(p.x),1.25-abs(p.y));return min(hall,pil);}void main(){vec2 uv=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);vec3 ro=vec3(sin(u_time*0.7)*0.22,0.0,0.0),rd=normalize(vec3(uv,1.1));float t=0.0;for(int i=0;i<24;i++){float d=map(ro+rd*t);if(d<0.01||t>14.0)break;t+=d*0.9;}vec3 p=ro+rd*t;vec2 bp=vec2((p.z+u_time*2.8)*2.0,p.y*3.2+p.x*0.8);bp.x+=step(1.0,mod(floor(bp.y),2.0))*0.5;float mort=smoothstep(0.05,0.12,min(abs(fract(bp.x)-0.5),abs(fract(bp.y)-0.5)));float torch=sin(u_time*14.0)*0.12+0.88+u_v0*0.4;float fog=exp(-t*0.28);vec3 col=(u_c1*1.1+u_c2*0.45*torch)*mort*fog;col+=u_c3*exp(-abs(mod(p.z+u_time*2.8,3.0)-1.5)*4.0)*smoothstep(0.4,1.3,abs(p.x))*fog*(0.45+0.4*u_k0);gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'strip', x: 0, y: 0, w: 4, h: 1, v: 0, m: 'scale', n: [72, 74, 75, 79], l: 'SPELL', c: 'd' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'DOOM' },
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

  /* 11. CYBER RUNNER — 3D Raymarched Megacity Trench Flythrough + Cockpit HUD Reticle */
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
      dot: 'M0,-2 A2,2 0 1,0 0,2 Z'
    },
    rigs: [
      { v: 0, n: 1, shape: 'dot', col: 'c3', size: 0.01, layout: ['row', 0.5, 0.5, 0.5], phys: ['pulse', 0.1, 4], fx: ['hud'] }
    ],
    g: `float h(float n){return fract(sin(n)*43758.5);}float map(vec3 p){float z=p.z+u_time*7.5;vec2 id=floor(vec2(sign(p.x)*2.0,z*0.5));float bh=0.9+h(id.x*7.1+id.y*13.3)*1.8;float bx=abs(p.x)-(1.45+0.4*h(id.y));float bz=abs(mod(z,2.0)-1.0)-0.78;return min(p.y+0.8,max(bx,max(bz,p.y-bh)));}void main(){vec2 uv=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);vec3 ro=vec3(sin(u_time*0.5)*0.25,0.2,0.0),rd=normalize(vec3(uv,1.1));float t=0.0;for(int i=0;i<24;i++){float d=map(ro+rd*t);if(d<0.015||t>18.0)break;t+=d*0.85;}vec3 p=ro+rd*t;vec2 win=fract(vec2((p.z+u_time*7.5)*3.0,p.y*5.0));float lit=step(0.65,h(floor((p.z+u_time*7.5)*3.0)+floor(p.y*5.0)*17.0))*step(0.2,win.x)*step(win.x,0.8)*step(0.25,win.y)*step(win.y,0.75);float fog=exp(-t*0.16);vec3 col=mix(u_c1*1.4,u_c1*0.35,fog);col+=u_c2*lit*step(0.9,abs(p.x))*fog*(0.65+0.5*u_v0+0.3*u_k0);col+=u_c3*smoothstep(0.2,0.0,abs(p.x))*exp(-t*0.12)*0.25*(0.5+u_v1);gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'strip', x: 0, y: 0, w: 4, h: 1, v: 0, m: 'scale', n: [64, 67, 71, 76], l: 'CYBER', c: 'd' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'SYS' },
      { k: 'pad', x: 0, y: 1, w: 2, h: 1, v: 0, m: 'step', l: 'GLITCH', c: 'g' },
      { k: 'pad', x: 2, y: 1, w: 1, h: 1, m: 'perf_drop', l: 'DROP', c: 'b' },
      { k: 'pad', x: 3, y: 1, w: 1, h: 1, m: 'perf_crush', l: 'CRUSH', c: 'd' },
      { k: 'toggle', x: 4, y: 1, w: 1, h: 1, v: 1, m: 'groove', l: 'BASS', c: 'b', val: 1 },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: 'BEAT', c: 'y', val: 1 },
      { k: 'knob', x: 0, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.56 },
      { k: 'knob', x: 1, y: 2, w: 1, h: 1, m: 'k0', l: 'NEON', val: 0.65 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'FILT', val: 0.88 }
    ]
  },

  /* 12. 8-BIT VICTORY! — Hyperspace Starfield Warp + Spiral Solid Victory Stars */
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
      st: 'M0,-12 L3,-3 L12,0 L3,3 L0,12 L-3,3 L-12,0 L-3,-3 Z'
    },
    rigs: [
      { v: 0, n: 8, shape: 'st', col: 'c2', size: 1.0, layout: ['spiral', 0.5, 0.5, 0.08, 0.42, 1.3, 0.65], phys: ['spin', 14, 3.0, 0.9], fx: ['solid', 'sparks'] }
    ],
    g: `float h(float n){return fract(sin(n)*43758.5);}void main(){vec2 p=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);float a=atan(p.y,p.x),r=max(0.03,length(p));vec3 col=u_c1*0.4;for(int i=0;i<14;i++){float fi=float(i);float z=fract(h(fi*3.1)-u_time*0.75);float ang=h(fi*7.7)*6.283;vec2 sp=vec2(cos(ang),sin(ang))*(1.0-z)*0.75;float d=length(p-sp);col+=mix(u_c2,u_c3,h(fi*1.7))*(0.008/(d+0.012))*(1.0-z);}col+=u_c2*smoothstep(0.3,0.9,cos(a*10.0-u_time*2.0))*exp(-r*2.4)*0.3*(0.5+u_v0+0.4*u_k0);gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`,
    deck: [
      { k: 'strip', x: 0, y: 0, w: 4, h: 1, v: 0, m: 'scale', n: [72, 76, 79, 84], l: 'WIN', c: 'y' },
      { k: 'oled', x: 4, y: 0, w: 2, h: 1, m: 'scope', l: 'GG!' },
      { k: 'pad', x: 0, y: 1, w: 2, h: 2, v: 0, m: 'step', l: 'HERO', c: 'o' },
      { k: 'pad', x: 2, y: 1, w: 2, h: 2, v: 2, m: 'harm', l: 'FANFARE', c: 'y' },
      { k: 'toggle', x: 4, y: 1, w: 1, h: 1, m: 'fx', l: 'SPARK', c: 'o', val: 1 },
      { k: 'toggle', x: 5, y: 1, w: 1, h: 1, v: 3, m: 'groove', l: 'BEAT', c: 'y', val: 1 },
      { k: 'knob', x: 4, y: 2, w: 1, h: 1, m: 'bpm', l: 'SPEED', val: 0.62 },
      { k: 'fader', x: 5, y: 2, w: 1, h: 2, m: 'tone', l: 'TONE', val: 0.9 }
    ]
  }
];
