// safety net: only if the page is thrown away once the town has begun to gather, come back there instead of the start.
// Returns 1-3: just before the gathering. 4-5: him beside her, saying his line. After that, or in the envelope: the letter.
const KEY = 'resume', FRESH = 30 * 60e3
const read = () => { try { const r = JSON.parse(localStorage.getItem(KEY)); return r && Date.now() - r.t < FRESH ? r : null } catch { return null } }
const write = r => { try { r ? localStorage.setItem(KEY, JSON.stringify(r)) : localStorage.removeItem(KEY) } catch {} }
const was = read()
if (was) write({ ...was, tries: was.tries + 1 })
export const back = was ? (was.at === 'letter' || was.tries >= 5 ? 'letter' : was.tries < 3 ? 'gather' : 'his') : null
let last = ''
export function keep(at) { if (at === last) return; last = at; write(at ? { at, t: Date.now(), tries: read()?.tries || 0 } : null) }
