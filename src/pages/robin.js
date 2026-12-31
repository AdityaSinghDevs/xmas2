import { ROBIN as C } from '../content'
import { art, text, F, sfx, buzz } from '../kit'
const now = () => performance.now() / 1000
export function bird(g, x, y, size, pose, dir = 1, rot = 0) {
  const i = art('w_robin_' + pose); if (!i) return
  const k = size / 440
  g.save(); g.translate(x, y); g.scale(dir, 1); g.rotate(rot); g.shadowColor = '#0008'; g.shadowBlur = 16; g.shadowOffsetY = 12
  g.drawImage(i, -i.width * k / 2, -i.height * k / 2, i.width * k, i.height * k); g.restore()
}
// the robin peeks in from a page edge; a tap sends it off
export function peek(page, current, [px, py, side]) {
  let since = 0, left = 0, f = -1
  const draw = page.draw.bind(page), down = page.down.bind(page), tick = page.tick?.bind(page)
  const pos = () => {
    const t = Math.floor(now() * 12) / 12, inn = Math.max(0, Math.min(1, (t - since - 2.5) * 2)), out = left ? (t - left) * 1.6 : 0
    return { t, x: px + side * (170 * (1 - inn)) - side * out * 500, y: py - out * out * 500, out }
  }
  page.tick = () => {
    tick?.()
    if (!current()) { if (since) { since = left = 0; page.dirty = true } return }
    since ||= now(); const n = Math.floor(now() * 6)
    if (n !== f && now() - since > 2.4 && !(left && now() - left > 1.5)) { f = n; page.dirty = true }
  }
  page.draw = g => {
    draw(g); if (!since) return
    const { t, x, y, out } = pos(); if (out > 1.4) return
    if (out) bird(g, x, y, 230, Math.floor(t * 12) % 2 ? 'up' : 'down', -side)
    else bird(g, x, y, 210, 'sit', -side, Math.floor(t * 1.5) % 3 === 0 ? -.12 : 0)
  }
  page.down = (x, y) => {
    const p = pos()
    if (since && !left && now() - since > 2.8 && Math.hypot(x - p.x, y - p.y) < 130) { left = now(); sfx.wipe(); sfx.chime(); buzz(12); return true }
    return down(x, y)
  }
  return page
}
const PERCH = [[760, 330], [230, 1260], [790, 1100], [300, 420]]
// steals the ticket, gets away three times, gives up on the fourth tap
export function thief(page, current) {
  let start = 0, hop = 0, caught = 0, from = [1150, 500], f = -1
  const draw = page.draw.bind(page), down = page.down.bind(page), tick = page.tick?.bind(page)
  const state = () => {
    const t = Math.floor(now() * 12) / 12, age = t - start
    const to = hop === 0 && age < 2.6 ? [512, 640] : PERCH[Math.min(3, hop)], since = hop === 0 && age >= 2.6 ? age - 2.6 : hop === 0 ? age - 1.4 : age
    const p = Math.max(0, Math.min(1, since / .9)), e = p * p * (3 - 2 * p)
    const a = hop === 0 && age >= 2.6 ? [512, 640] : from
    return { t, age, p, x: a[0] + (to[0] - a[0]) * e, y: a[1] + (to[1] - a[1]) * e - Math.sin(p * Math.PI) * 220, dir: to[0] < a[0] ? -1 : 1 }
  }
  const own = Object.getOwnPropertyDescriptor(page, 'cue')?.get
  Object.defineProperty(page, 'cue', { get: () => start && !caught && (hop > 0 || now() - start > 2.6) ? C.taunt[Math.min(hop, C.taunt.length - 1)] : own?.call(page) })
  Object.defineProperty(page, 'done', { get: () => !!caught })
  page.tick = () => {
    tick?.()
    if (!current()) { if (start && !caught) { start = hop = 0; page.dirty = true } return }
    start ||= now(); const n = Math.floor(now() * 12)
    if (n !== f && !(caught && now() - caught > 1.5)) { f = n; page.dirty = true }
    if (!caught && start && now() - start > (hop ? 14 : 20)) { caught = now(); sfx.chime() } // she waited: it gives the ticket back
  }
  page.draw = g => {
    const s = start ? state() : null, stolen = s && !caught && (hop > 0 || s.age > 2.6)
    draw(g, stolen)
    if (!s) return
    if (caught) {
      const q = Math.min(1, (s.t - caught) / .7)
      bird(g, 215, 345 - (1 - q) * 120, 210, q < 1 ? (Math.floor(s.t * 12) % 2 ? 'up' : 'down') : 'sit', 1)
      return s.t - caught < 3 && text(g, C.caught, 540, 215, `82px ${F.hand}`, '#9c2020', 'center', 620)
    }
    if (hop === 0 && s.age < 1.4) return
    if (stolen) { g.save(); g.translate(s.x + 40 * s.dir, s.y + 100); g.rotate(Math.sin(s.t * 9) * .14); g.scale(.26, .26); page.ticket(g); g.restore() }
    const flying = s.p < 1
    bird(g, s.x, s.y, 260, flying ? (Math.floor(s.t * 12) % 2 ? 'up' : 'down') : 'sit', s.dir)
  }
  page.down = (x, y) => {
    if (caught) return down(x, y)
    if (!start) return false
    const s = state()
    if ((hop === 0 && s.age < 2.6) || Math.hypot(x - s.x, y - s.y) > 170) return false
    if (hop >= 3) { caught = now(); sfx.crack(); sfx.chime(); buzz([30, 40, 60]) }
    else { from = [s.x, s.y]; hop++; start = now(); sfx.rustle(); buzz(20) }
    page.dirty = true; return true
  }
  return page
}
