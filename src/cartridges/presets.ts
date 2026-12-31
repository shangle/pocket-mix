import type { Cartridge } from '../types/cartridge';
import { PACK_VIRAL } from './packViral';
import { PACK_ARCADE } from './packArcade';
import { PACK_CHILL } from './packChill';
import { PACK_REMIX } from './packRemix';

export type MixChannelId = 'all' | 'viral' | 'arcade' | 'chill' | 'remix';

export interface PresetEntry {
  channel: Exclude<MixChannelId, 'all'>;
  cart: Cartridge;
}

export const MIXTAPE_CHANNELS: { id: MixChannelId; label: string }[] = [
  { id: 'all', label: 'ALL' },
  { id: 'viral', label: '🔥 VIRAL' },
  { id: 'arcade', label: '🎮 ARCADE' },
  { id: 'chill', label: '🧸 CHILL' },
  { id: 'remix', label: '🎻 REMIX' }
];

/**
 * Interleaved 24-Cartridge Showcase Feed!
 * Every swipe in `ALL` jumps to a completely different genre, hardware skin, instrument rig & GLSL world.
 * Channel metadata lives strictly outside `cart` so ZERO extra bytes hit `#v1.` URLs!
 */
export const PRESET_ENTRIES: PresetEntry[] = [
  { channel: 'viral', cart: PACK_VIRAL[0] },   // 1. Drift Phonk 808 (Charcoal)
  { channel: 'chill', cart: PACK_CHILL[0] },   // 2. Pocket Pop (2-Btn) (Stone)
  { channel: 'arcade', cart: PACK_ARCADE[0] }, // 3. Boss Fight 8-Bit (Yellow)
  { channel: 'remix', cart: PACK_REMIX[0] },   // 4. Hall of Mt. King (Charcoal)
  { channel: 'viral', cart: PACK_VIRAL[1] },   // 5. Baile Funk 135 (Yellow)
  { channel: 'chill', cart: PACK_CHILL[1] },   // 6. Lo-Fi Rainy Cat (Stone)
  { channel: 'arcade', cart: PACK_ARCADE[2] }, // 7. Rainbow Kart Turbo (Stone)
  { channel: 'remix', cart: PACK_REMIX[2] },   // 8. Turkish March Trap (Yellow)
  { channel: 'viral', cart: PACK_VIRAL[2] },   // 9. Hyperpop Glitch (Stone)
  { channel: 'chill', cart: PACK_CHILL[3] },   // 10. Tropical Steelpan (Yellow)
  { channel: 'arcade', cart: PACK_ARCADE[1] }, // 11. Korobeiniki Arcade (Yellow)
  { channel: 'remix', cart: PACK_REMIX[1] },   // 12. Fur Elise Lo-Fi (Stone)
  { channel: 'viral', cart: PACK_VIRAL[3] },   // 13. Neon Outrun 1984 (Charcoal)
  { channel: 'chill', cart: PACK_CHILL[2] },   // 14. Music Box Lullaby (Stone)
  { channel: 'arcade', cart: PACK_ARCADE[3] }, // 15. Dungeon 16-Bit (Charcoal)
  { channel: 'remix', cart: PACK_REMIX[3] },   // 16. Can-Can Chaos (Yellow)
  { channel: 'viral', cart: PACK_VIRAL[4] },   // 17. Pocket Beatbox MPC (Charcoal)
  { channel: 'chill', cart: PACK_CHILL[4] },   // 18. Bossa Café (Stone)
  { channel: 'arcade', cart: PACK_ARCADE[4] }, // 19. Cyber Runner (Charcoal)
  { channel: 'remix', cart: PACK_REMIX[4] },   // 20. Carol of the Bells (Charcoal)
  { channel: 'viral', cart: PACK_VIRAL[5] },   // 21. Jungle DnB Break (Yellow)
  { channel: 'chill', cart: PACK_CHILL[5] },   // 22. Space Ambient Lab (Charcoal)
  { channel: 'arcade', cart: PACK_ARCADE[5] }, // 23. 8-Bit Victory! (Yellow)
  { channel: 'remix', cart: PACK_REMIX[5] }    // 24. Toccata Villain (Charcoal)
];

export const PRESET_CARTRIDGES: Cartridge[] = PRESET_ENTRIES.map((e) => e.cart);
