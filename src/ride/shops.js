import { CONTROLS } from '../content'
import { SHOPS as WORDS } from '../content.js'
// The three stops: which front, where along the line (0..1), which side, and the words in the street. Interiors: rooms.js.
export const SHOPS = [
  { art: 'shop_post', at: CONTROLS.shops.at[0], side: -1, ...WORDS.post },
  { art: 'shop_choc', at: CONTROLS.shops.at[1], side: 1, ...WORDS.choc },
  { art: 'shop_globe', at: CONTROLS.shops.at[2], side: -1, ...WORDS.globe },
]
