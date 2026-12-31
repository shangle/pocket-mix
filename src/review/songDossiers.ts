export interface SongDossier {
  origin: string;
  musicalDna: string;
  currentVisual: string;
  suggestedBcQuery: string;
}

export const SONG_DOSSIERS: Record<string, SongDossier> = {
  'Drift Phonk 808': {
    origin: '90s Memphis cowbell tapes mashed with Japanese mountain-pass drift culture & late-night street smoke.',
    musicalDna: '130 BPM • 3 patterns • V1 heavy 808 sub, V3 sharp cowbell & crisp trap kit drive the bounce.',
    currentVisual: 'Sweeping headlight beam & chrome chevron emerging from fog, glitch-shaking into smoke wake.',
    suggestedBcQuery: 'smoke'
  },
  'Pocket Pop (2-Btn)': {
    origin: 'Sunlit Bauhaus toy posters & effortless 2-button handheld synths meant for instant smile-inducing play.',
    musicalDna: '124 BPM • 4 upbeat patterns • bright pentatonic V0 lead over bouncy V2 chord stabs.',
    currentVisual: 'Paper-cutout geometric blocks rising from blur, shifting color per motif over cream plaster.',
    suggestedBcQuery: 'glow'
  },
  'Boss Fight 8-Bit': {
    origin: 'NES/SNES final boss chambers—flickering CRT alarms, crimson dread, and relentless forward pressure.',
    musicalDna: '152 BPM • 3 frantic patterns • relentless driving bass (V1), soaring minor lead (V0), rapid snare (V3).',
    currentVisual: 'Dark monolith & diamond eye trembling through ash/embers with CRT scanlines and chroma split.',
    suggestedBcQuery: 'fire'
  },
  'Hall of Mt. King': {
    origin: 'Edvard Grieg’s creeping Norwegian cavern suite & silent-film expressionist shadows.',
    musicalDna: '136 BPM • 4 escalating patterns • tiptoeing bass motif (V1) that climbs toward chaotic cavern climax.',
    currentVisual: 'Tiny distant spire emerging through chalky mist, looming larger and shaking into black smoke.',
    suggestedBcQuery: 'tunnel'
  },
  'Baile Funk 135': {
    origin: 'Carioca rooftop sound systems at dusk—stacked bass walls & sun-bleached risograph street flyers.',
    musicalDna: '135 BPM • 2 hypnotic patterns • syncopated tamborzão kick/bell (V3) locked to deep sub (V1).',
    currentVisual: 'Acoustic cone & sun-arch pulsing with halftone ripples on kick hits, leaping into flash haze.',
    suggestedBcQuery: 'pulse'
  },
  'Lo-Fi Rainy Cat': {
    origin: 'Late-night cassette study beats, wet apartment window glass, warm sodium bokeh & hot tea steam.',
    musicalDna: '84 BPM • 2 chill patterns • soft swinging chords (V2) & gentle brushed snare (V3).',
    currentVisual: 'Translucent raindrop sliding down blurred warm glass into gentle tea ripples & paper steam.',
    suggestedBcQuery: 'rain'
  },
  'Rainbow Kart Turbo': {
    origin: '16-bit Mode-7 space racetracks suspended above clouds—weightless neon speed & iridescent arcs.',
    musicalDna: '148 BPM • 2 euphoric patterns • racing octave bass (V1) pushing bright synth arpeggio leads (V0).',
    currentVisual: 'Chrome wing & prism chevron banking across starlight ribbons with neon wake trails.',
    suggestedBcQuery: 'rainbow'
  },
  'Turkish March Trap': {
    origin: 'Mozart’s Rondo Alla Turca filigree colliding with snappy modern 808 hi-hat rolls.',
    musicalDna: '138 BPM • 2 ornate patterns • crisp 16th-note classical lead (V0) snapped over booming 808s (V1/V3).',
    currentVisual: 'Gold-leaf star mandala & ottoman arch spinning on beat with halftone stamps and iris exit.',
    suggestedBcQuery: 'mandala'
  },
  'Hyperpop Glitch': {
    origin: 'PC Music sugar-rush overload—shattered CDs, glossy liquid 3D chrome, and 2000s flip-phones.',
    musicalDna: '162 BPM • 2 manic patterns • sparkling high-octave V0 melody chopping over clipped bass/drums.',
    currentVisual: 'Faceted chrome shards splitting into RGB chroma ghosts before bursting out in confetti glitch.',
    suggestedBcQuery: 'prism'
  },
  'Tropical Steelpan': {
    origin: 'Trinidadian hammered bronze steel drums shimmering over sunlit turquoise ocean caustics.',
    musicalDna: '114 BPM • 2 sunny patterns • bright mallet melody (V0) bouncing with island bell syncopation (V3).',
    currentVisual: 'Golden petal/crest floating on water-textured ripples, dissolving cleanly into warm midday haze.',
    suggestedBcQuery: 'water'
  },
  'Korobeiniki Arcade': {
    origin: 'Russian folk dance immortalized on monochrome Game Boy LCD—interlocking geometric flow state.',
    musicalDna: '144 BPM • 4 classic sections • brisk alternating folk phrases over marching bass (V1).',
    currentVisual: 'Halftone L/T block silhouettes rotating and snapping down on beat before flashing clear.',
    suggestedBcQuery: 'retro'
  },
  'Fur Elise Lo-Fi': {
    origin: 'Beethoven’s wistful 3/4 parlor bagatelle heard through dusty vinyl hiss & candlelight.',
    musicalDna: '114 BPM (3/4 waltz) • 4 gentle sections • delicate minor-to-major pendulum lead (V0).',
    currentVisual: 'Paper-textured crescent & petal swaying slowly in amber dust, softening back into ivory blur.',
    suggestedBcQuery: 'dream'
  },
  'Neon Outrun 1984': {
    origin: '80s analog polysynths, midnight coastal highways, VHS tracking noise & chrome dusk reflections.',
    musicalDna: '118 BPM • 2 pulsing patterns • steady arpeggiated bassline (V1) driving warm wide chords (V2).',
    currentVisual: 'Slotted VHS sun-disc & chrome vector horizon receding smoothly through magenta mist.',
    suggestedBcQuery: 'grid'
  },
  'Music Box Lullaby': {
    origin: 'Wind-up brass cylinder lullabies, moonlight through sheer curtains, whispered calm before sleep.',
    musicalDna: '96 BPM (3/4) • 2 tender patterns • sparse chiming bell notes (V0/V2) with soft tick-tock pulse.',
    currentVisual: 'Translucent heart & crescent spark breathing in mist with soft voice-triggered ripples.',
    suggestedBcQuery: 'soft'
  },
  'Dungeon 16-Bit': {
    origin: '16-bit SNES RPG crypts—flickering amber torchlight bouncing off damp vaulted stone arches.',
    musicalDna: '138 BPM • 2 ominous patterns • creeping minor arpeggio (V2) & deep echoing bass (V1).',
    currentVisual: 'Gothic stone arch & glowing rune diamond breathing with warm embers in cool stone shadow.',
    suggestedBcQuery: 'ember'
  },
  'Can-Can Chaos': {
    origin: 'Offenbach’s Galop Infernal—breathless vintage cabaret energy & Toulouse-Lautrec lithograph posters.',
    musicalDna: '160 BPM • 2 frantic patterns • galloping staccato melody (V0) leaping above rapid snare kicks.',
    currentVisual: 'Risograph ribbon fan & pennant kicking upward with confetti & duotone echo trails.',
    suggestedBcQuery: 'burst'
  },
  'Pocket Beatbox MPC': {
    origin: 'Akai MPC60 boom-bap pads, concrete-wall subway ciphers & raw finger-drumming pocket.',
    musicalDna: '112 BPM • 2 tight patterns • punchy kick/snare/cowbell dialogue (V3) & rubbery sub hits (V1).',
    currentVisual: 'Grainy rubber-pad square & waveform brackets slamming into chalk shockwaves on kick/snare.',
    suggestedBcQuery: 'wave'
  },
  'Bossa Café': {
    origin: '1960s Rio nylon-string bossa nova, warm afternoon espresso & mid-century album covers.',
    musicalDna: '116 BPM • 2 breezy patterns • syncopated warm jazz chords (V2) & light brushed rim (V3).',
    currentVisual: 'Paper-cut botanical leaf & crescent cup ripple swaying gently across warm sunlit grain.',
    suggestedBcQuery: 'organic'
  },
  'Cyber Runner': {
    origin: 'Blade Runner amber-cyan fog, Akira light trails & breathless rooftop parkour under electric rain.',
    musicalDna: '134 BPM • 2 urgent patterns • driving bass pulse (V1) pushing sharp heroic minor synth lines.',
    currentVisual: 'Sleek neon visor & blade chevron slicing through dark cyan rain and speed-line streaks.',
    suggestedBcQuery: 'laser'
  },
  'Carol of the Bells': {
    origin: 'Mykola Leontovych’s Ukrainian 4-note ostinato—icy brass bells tolling across a snowy square.',
    musicalDna: '150 BPM (3/4) • 5 shimmering variations • interlocking cascading bell melodies (V0/V2).',
    currentVisual: 'Glass bell silhouette & frost star chiming in cobalt/silver ripples across drifting snow.',
    suggestedBcQuery: 'snow'
  },
  'Jungle DnB Break': {
    origin: '90s London pirate FM radio, chopped Amen breaks & yellow caution-tape warehouse flyers.',
    musicalDna: '170 BPM • 2 relentless patterns • breakneck chopped drums (V3) against heavy rolling sub (V1).',
    currentVisual: 'Halftone lightning bolt & hazard chevron vibrating in VHS strobe sparks & glitch rips.',
    suggestedBcQuery: 'electric'
  },
  'Space Ambient Lab': {
    origin: 'Brian Eno Apollo tape loops, deep-space radio recordings & weightless orbital stillness.',
    musicalDna: '76 BPM • 2 expansive patterns • drifting wide chords (V2) & distant high harmonic pings (V0).',
    currentVisual: 'Translucent orbital halo & glass nebula breathing slowly across cool starlight mist.',
    suggestedBcQuery: 'galaxy'
  },
  '8-Bit Victory!': {
    origin: 'Game Boy/SNES final-stage credits fanfare—golden fireworks erupting after beating the game.',
    musicalDna: '140 BPM • 2 triumphant patterns • soaring major fanfare arpeggios (V0/V2) with punchy drums.',
    currentVisual: 'Radiant halftone starburst & crowned diamond blooming upward into golden spark wake.',
    suggestedBcQuery: 'star'
  },
  'Toccata Villain': {
    origin: 'Bach’s D-minor Toccata & silent horror cinema—thunderous bronze organ pipes in vaulted dark.',
    musicalDna: '132 BPM • 2 dramatic patterns • booming pedal bass drops (V1) under rapid gothic runs (V0).',
    currentVisual: 'Stark crimson/bone organ pipe spires & lancet beam flashing out of heavy noir smoke.',
    suggestedBcQuery: 'dark'
  }
};
