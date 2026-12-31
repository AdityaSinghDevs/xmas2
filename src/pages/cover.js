import { COVER, NAME } from '../content'
import { W, H, F, canvas, grain, text, foil, blob, rng, sfx, buzz } from '../kit'
export default function cover(open) {
  const cloth = canvas(), c = cloth.getContext('2d'), r = rng(9)
  c.fillStyle = '#571019'; c.fillRect(0, 0, W, H)
  for (let y = 0; y < H; y += 3) { c.fillStyle = `rgba(0,0,0,${.05 + r() * .12})`; c.fillRect(0, y, W, 1) }
  for (let x = 0; x < W; x += 3) { c.fillStyle = `rgba(255,190,170,${r() * .05})`; c.fillRect(x, 0, 1, H) }
  grain(c, W, H, 5, .8); blob(c, 250, 300, 900, 'rgba(255,170,110,.14)')
  const S = { x: 512, y: 1120 }
  let done = 0, from = null, pull = 0, tries = 0, back = 0
  const satin = (g, pts, w) => { // a ribbon along a curve: shadow, body, shine
    g.lineCap = 'round'; g.lineJoin = 'round'
    const path = () => { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i += 3) g.bezierCurveTo(...pts[i], ...pts[i + 1], ...pts[i + 2]) }
    g.save(); g.translate(6, 12); path(); g.strokeStyle = '#0007'; g.lineWidth = w; g.stroke(); g.restore()
    for (const [col, k] of [['#7c0d16', 1], ['#c4232c', .82], ['#e8545a', .3], ['#ff9a93', .07]]) { path(); g.strokeStyle = col; g.lineWidth = w * k; g.stroke() }
    path(); g.setLineDash([3, 7]); g.strokeStyle = '#f2d58a88'; g.lineWidth = w * .92; g.stroke(); path(); g.strokeStyle = '#a5141e'; g.lineWidth = w * .78; g.stroke(); g.setLineDash([])
  }
  const ribbon = g => {
    const p = done ? 1 : pull, f = done ? Math.min(1, (performance.now() - done) / 850) : 0, fall = f * f * 900, k = 1 - p * .85, { x, y } = S
    g.save(); g.translate(0, fall); g.globalAlpha = 1 - f
    satin(g, [[-30, y - 8], [300, y + 24 + p * 90], [350, y + p * 130], [x - p * 130, y + p * 120]], 58)
    satin(g, [[x + p * 130, y + p * 120], [690, y + p * 130], [760, y - 30 + p * 90], [W + 30, y + 6]], 58)
    for (const s of [-1, 1]) satin(g, [[x, y], [x + s * 90 * k, y - 150 * k], [x + s * 260 * k, y - 110 * k], [x + s * 190 * k, y - 10], [x + s * 140 * k, y + 50 * k], [x + s * 50, y + 20], [x, y]], 50)
    satin(g, [[x, y], [x - 30, y + 90], [x - 130, y + 100], [x - 110 + p * 80, y + 215 - p * 130]], 46)
    const tx = x + 130 - p * 60, ty = y + 185 + p * 190
    satin(g, [[x, y], [x + 30, y + 80], [tx - 20, ty - 90], [tx, ty]], 46)
    g.fillStyle = '#a5141e'; g.beginPath(); g.ellipse(x, y, 38, 34, 0, 0, 6.3); g.fill(); g.strokeStyle = '#f2d58a'; g.lineWidth = 3; g.stroke()
    if (!done) { // a luggage tag on the tail says which way
      g.translate(tx, ty + 6); g.rotate(.12 + Math.sin(performance.now() / 420) * .05 * (1 - p)); g.fillStyle = '#efe3c6'; g.beginPath(); g.moveTo(-18, 0); g.lineTo(18, 0); g.lineTo(58, 34); g.lineTo(58, 118); g.lineTo(-58, 118); g.lineTo(-58, 34); g.closePath(); g.fill()
      text(g, COVER.pull, 0, 72, `46px ${F.head}`, '#9c2020'); text(g, '▼', 0, 108, `34px ${F.body}`, '#9c2020')
    }
    g.restore()
  }
  const go = () => { if (done) return; done = performance.now(); sfx.rustle(); sfx.chime(); sfx.music(); buzz([30, 40, 60]); setTimeout(() => { api.locked = false; open() }, 900) }
  const api = {
    stiff: true, locked: true, dirty: true,
    get cue() { return done ? '' : pull > .05 ? COVER.more : COVER.hint },
    tick() { if (!done || performance.now() - done < 1000) this.dirty = true },
    draw(g) {
      g.drawImage(cloth, 0, 0); g.strokeStyle = foil(g, 0, 0, W, H); g.lineWidth = 9; g.strokeRect(52, 52, W - 104, H - 104); g.lineWidth = 2.5; g.strokeRect(78, 78, W - 156, H - 156)
      for (const [x, y] of [[78, 78], [W - 78, 78], [78, H - 78], [W - 78, H - 78]]) { g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillStyle = '#571019'; g.fillRect(-30, -30, 60, 60); g.strokeRect(-30, -30, 60, 60); g.strokeRect(-14, -14, 28, 28); g.restore() }
      text(g, COVER.title[0], W / 2, 330, `150px ${F.mast}`, foil(g, 180, 200, 840, 360), 'center', 860); text(g, COVER.title[1], W / 2, 490, `150px ${F.mast}`, foil(g, 300, 380, 720, 500))
      text(g, COVER.for, W / 2, 640, `italic 52px ${F.body}`, '#e2c98f'); text(g, NAME, W / 2, 830, `190px ${F.hand}`, foil(g, 260, 680, 760, 860))
      ribbon(g)
    },
    down(x, y) { if (!this.locked || done) return false; if (y > 900) { from = y - pull * 260; return true } return true },
    move(x, y) { if (from === null) return; pull = Math.max(0, Math.min(1, (y - from) / 260)); this.dirty = true; if (pull >= 1) { from = null; go() } },
    up() { if (from === null) return; from = null; if (pull > .55 || ++tries > 2) go(); else pull = 0 },
  }
  return api
}
