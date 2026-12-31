// keeps the frame rate steady: watches the frame times and steps the render size and lens effects down, or back up.
// ?q=0..3 holds one level (0 = full).
import { CONTROLS } from './content'

const LEVELS = [ // size: share of full resolution. shaft: size of the light-shaft pass
  { size: 1, samples: 4, taps: 16, fog: 8, ao: 6, shaft: .34 },
  { size: .86, samples: 4, taps: 12, fog: 6, ao: 6, shaft: .3 },
  { size: .74, samples: 2, taps: 10, fog: 5, ao: 4, shaft: .25 },
  { size: .62, samples: 2, taps: 8, fog: 4, ao: 0, shaft: .25 },
]
const held = new URLSearchParams(location.search).get('q')
// scale: how much smaller than the approved look the picture is drawn (point sprites follow it)
export const view = { level: held === null ? 0 : Math.max(0, Math.min(3, +held || 0)), scale: 1, ...LEVELS[0] }
Object.assign(view, LEVELS[view.level])

let renderer, times = [], last = 0, skip = 90, good = 0, patience = 6, probed = false, before = 0, stuck = 0, frozen = 0, freeze = 60

let applied = false
function apply() {
  Object.assign(view, LEVELS[view.level])
  const w = innerWidth, h = innerHeight, dpr = devicePixelRatio, K = CONTROLS.film
  // full size is capped by a pixel budget, so a big sharp laptop screen does not ask four times a phone's work
  const full = Math.min(dpr, 1.75, Math.max(1, Math.sqrt(K.pixels / (w * h))))
  const ratio = Math.max(Math.min(dpr, .75), full * (view.riding && !view.sharp ? view.size : Math.max(view.size, .92))) // the book is all small print, and the gathering is faces: keep them sharp
  view.scale = ratio / Math.min(dpr, 1.75)
  if (Math.abs(renderer.getPixelRatio() - ratio) > .001) { renderer.setPixelRatio(ratio); renderer.setSize(w, h); dispatchEvent(new Event('fxsize')) }
}

export function quality(r) {
  renderer = r; apply(); addEventListener('resize', apply)
  if (import.meta.env?.DEV) window.__level = n => { view.level = n; apply() }
  return frame
}

// call first thing in the frame, before anything is drawn (a resize after drawing would flash black)
function frame(ms) {
  if (!view.sharp !== !applied) { applied = view.sharp; apply() }
  const dt = ms - last; last = ms
  if (held !== null || document.hidden || dt <= 0 || dt > 250) return // a load hitch or a sleeping tab is not slowness
  if (skip > 0) { skip--; return }
  times.push(dt); if (times.length < 60) return
  times.sort((a, b) => a - b)
  // average without the worst few: a screen only shows whole frames, so a half-kept rate hides from a median
  const mid = times.slice(0, 55).reduce((a, b) => a + b) / 55, worst = times[54]; times = []
  if (frozen > 0) { frozen--; return }
  if (before) { // did the last step down help? if not twice, the screen is capped or it is not the picture: go back
    stuck = mid > before * .92 ? stuck + 1 : 0; before = 0
    if (stuck >= 2) { view.level = Math.max(0, view.level - 2); stuck = 0; frozen = freeze; freeze *= 4; skip = 20; apply(); return }
  }
  if (mid > 19.5 && view.level < LEVELS.length - 1) {
    if (probed) patience = Math.min(120, patience * 3) // the step up was too much: wait longer before trying again
    probed = false; before = mid; view.level++; good = 0; skip = 20; apply()
  } else if (mid < 17.4 && worst < 22 && view.level > 0) {
    if (++good >= patience) { good = 0; view.level--; probed = true; skip = 20; apply() }
  } else { good = 0; if (mid < 19) probed = false }
}
