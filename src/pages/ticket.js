import { TICKET as C, NAME, RIDE } from '../content'
import { W, F, INK, RED, paper, text, art, sfx, buzz } from '../kit'
import { stand } from './dolls'
export default function ticket() {
  const stub = g => { // drawn around (0,0) so the robin can carry it
    g.shadowColor = '#0007'; g.shadowBlur = 30; g.shadowOffsetY = 14; g.fillStyle = '#c9a878'; g.fillRect(-400, -270, 800, 540); g.shadowColor = '#0000'; g.shadowOffsetY = 0
    g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(-372, -242, 744, 484); g.lineWidth = 2; g.strokeRect(-358, -228, 716, 456)
    text(g, C.line, 0, -130, `80px ${F.head}`); text(g, C.admit, 0, -60, `44px ${F.head}`, RED); text(g, NAME, 0, 100, `170px ${F.hand}`); text(g, `${C.date}  ·  ${C.dest}`, 0, 188, `italic 33px ${F.body}`, INK, 'center', 600)
  }
  // punch, then pull the cord: the whistle starts the leap
  let punched = 0, pull = 0, from = null, let_ = 0, p0 = 0, gone = false, drawn = 0
  const now = () => performance.now() / 1000, BITE = .28, HX = 290, HY = -165
  const clamp = v => Math.max(0, Math.min(1, v)), ease = v => v * v * (3 - 2 * v)
  const at = () => [W / 2 + .92 * (HX * Math.cos(-.05) - HY * Math.sin(-.05)), 640 + .92 * (HX * Math.sin(-.05) + HY * Math.cos(-.05))] // the hole, on the page
  // the punch: hovers in, bites, holds, springs back out. The jaws are the art's left end.
  const tool = (g, a) => {
    const p = art('punch'); if (!p || a > 1.15) return
    const come = ease(clamp(a / (BITE - .06))), snap = clamp((a - BITE + .06) / .06), leave = ease(clamp((a - .55) / .55)), far = (1 - come) + leave, [x, y] = at()
    const k = 430 / p.width, squash = 1 - .09 * snap * (1 - clamp((a - .45) / .1))
    g.save(); g.translate(x + far * 190, y - far * 330); g.rotate(-.95 - far * .25); g.scale(1, squash)
    g.shadowColor = '#0009'; g.shadowBlur = 14 + far * 40; g.shadowOffsetX = -6; g.shadowOffsetY = 10 + far * 60
    g.drawImage(p, -p.width * k * .08, -p.height * k * .48, p.width * k, p.height * k); g.restore()
  }
  const chad = (g, a) => { // the little disc that drops out
    const t = a - BITE; if (t < 0 || t > 1.3) return
    const [x, y] = at()
    g.save(); g.globalAlpha = 1 - clamp((t - .9) / .4); g.translate(x + 70 * t, y + 40 + 620 * t * t); g.rotate(t * 7); g.scale(1, Math.abs(Math.cos(t * 9)) * .8 + .2)
    g.shadowColor = '#0008'; g.shadowBlur = 8; g.shadowOffsetY = 6; g.fillStyle = '#d6b887'; g.beginPath(); g.arc(0, 0, 27, 0, 6.3); g.fill(); g.restore()
  }
  // the whistle; its cord (lower third of the art) follows the finger and springs back
  const whistle = (g, w, y) => {
    const h = 640, ww = h * w.width / w.height, x = 830, cut = .665, mid = .82, s = w.height
    g.drawImage(w, 0, 0, w.width, s * cut, x, y, ww, h * cut)
    g.drawImage(w, 0, s * cut, w.width, s * (mid - cut), x, y + h * cut - 1, ww, h * (mid - cut) + pull + 2)
    g.drawImage(w, 0, s * mid, w.width, s * (1 - mid), x, y + h * mid + pull, ww, h * (1 - mid))
  }
  const blow = () => {
    gone = true; let_ = now(); p0 = Math.max(pull, 90); sfx.whistle(); buzz([60, 40, 120])
    setTimeout(() => this_.depart?.(), 750) // long enough to see the cord spring home
  }
  const this_ = {
    dirty: true, ticket: stub, locked: false, depart: null,
    tick() {
      if (let_) { const t = now() - let_; pull = t < .8 ? p0 * Math.exp(-5 * t) * Math.cos(17 * t) : 0 }
      if (punched && (now() - punched < 1.9 || drawn < 1.7 || (let_ && now() - let_ < 1))) this.dirty = true
    },
    get cue() { return gone ? RIDE.go : // stays up while the town loads, so the pull is seen to work
       punched ? (now() - punched > 1.2 ? RIDE.whistle : '') : RIDE.punch },
    draw(g, stolen) {
      paper(g)
      const a = punched ? now() - punched : -1
      drawn = a
      if (!stolen) {
        const t = a - BITE, jolt = a > BITE ? Math.exp(-9 * t) * Math.sin(38 * t) : 0
        g.save(); g.translate(W / 2 - jolt * 8, 640 + jolt * 22); g.rotate(-.05 + jolt * .025); g.scale(.92, .92); stub(g)
        if (a >= BITE) { g.fillStyle = '#1b100c'; g.beginPath(); g.arc(HX, HY, 30, 0, 6.3); g.fill(); g.lineWidth = 7; g.strokeStyle = '#6b4a2c'; g.beginPath(); g.arc(HX, HY, 31, 2.6, 5.8); g.stroke(); g.strokeStyle = '#fff3d6'; g.lineWidth = 4; g.beginPath(); g.arc(HX, HY, 33, -.6, 2.2); g.stroke() }
        g.restore()
      }
      stand(g, 'her', 400, 1400, .43); stand(g, 'him', 630, 1400, .43)
      const w = art('whistle')
      if (w && a > 1.1) whistle(g, w, -640 * (1 - ease(clamp((a - 1.1) * 2))) - 40)
      text(g, C.note, W / 2, 1480, `italic 44px ${F.body}`)
      if (!stolen && punched) { chad(g, a); tool(g, a) }
    },
    down(x, y) {
      if (!punched) { if (this.stolen || Math.abs(x - 512) > 400 || Math.abs(y - 640) > 260) return false; punched = now(); art('whistle'); sfx.clunk(BITE); setTimeout(() => buzz([40, 30, 20]), BITE * 1000); this.dirty = true; return true }
      if (!gone && now() - punched > 1.2 && x > 640 && y < 800) { from = y; return true }
      return false
    },
    move(x, y) { if (from !== null && !gone) { pull = Math.max(0, Math.min(170, y - from)); this.dirty = true } },
    up() { if (from === null) return; from = null; if (!gone) blow() },
  }
  return this_
}
