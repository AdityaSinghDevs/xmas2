import { COCOA as C } from '../content'
import { W, F, INK, RED, paper, text, blob, rng, sfx, buzz } from '../kit'
// stir with a finger (any circles count), then drop three marshmallows in
export default function cocoa() {
  let turn = 0, last = null, spin = 0, f = -1
  const mallows = [], M = [512, 760], r = rng(8)
  const full = () => Math.min(1, turn / 19)
  return {
    dirty: true,
    get done() { return mallows.length >= 3 },
    get cue() { return this.done ? '' : full() < 1 ? C.prompt : C.mallows },
    tick() { const n = Math.floor(performance.now() / 110); if (n !== f) { f = n; this.dirty = true } },
    draw(g) {
      paper(g, '#d9c8a0')
      text(g, C.title, W / 2, 180, `96px ${F.mast}`, INK, 'center', 920)
      if (this.done) text(g, C.done, W / 2, 262, `italic 44px ${F.body}`, RED)
      const [x, y] = M, t = performance.now() / 1000
      g.save(); g.shadowColor = '#0009'; g.shadowBlur = 30; g.shadowOffsetY = 24
      g.strokeStyle = '#8f1d24'; g.lineWidth = 58; g.beginPath(); g.ellipse(x + 315, y + 150, 105, 125, 0, -1.6, 1.6); g.stroke()
      g.fillStyle = '#a5232a'; g.beginPath(); g.moveTo(x - 320, y); g.bezierCurveTo(x - 310, y + 520, x + 310, y + 520, x + 320, y); g.fill(); g.restore()
      g.fillStyle = '#f2ead6'; g.beginPath(); g.ellipse(x, y, 322, 190, 0, 0, 6.3); g.fill()
      const k = full(), col = [211 - 130 * k, 176 - 130 * k, 140 - 112 * k].map(Math.round)
      g.save(); g.beginPath(); g.ellipse(x, y + 8, 288, 162, 0, 0, 6.3); g.clip(); g.fillStyle = `rgb(${col})`; g.fillRect(x - 300, y - 170, 600, 360)
      g.strokeStyle = `rgba(255,236,205,${.5 - k * .2})`; g.lineWidth = 9; g.beginPath()
      for (let a = 0; a < 13; a += .2) g.lineTo(x + Math.cos(a + spin) * a * 20, y + 8 + Math.sin(a + spin) * a * 11)
      g.stroke()
      mallows.forEach(([mx, my, rot], i) => { g.save(); g.translate(mx, my + Math.sin(t * 2 + i) * 4); g.rotate(rot); g.shadowColor = '#0008'; g.shadowBlur = 10; g.shadowOffsetY = 8; g.fillStyle = '#fff6e8'; g.beginPath(); g.roundRect(-44, -34, 88, 68, 22); g.fill(); g.restore() })
      g.restore()
      if (!turn) { // how to stir, until she starts
        const a = t * 2.6, P = q => [x + Math.cos(q) * 200, y + 8 + Math.sin(q) * 110]
        g.save(); g.strokeStyle = g.fillStyle = '#fff3d8'; g.lineWidth = 10; g.lineCap = 'round'; g.shadowColor = '#000a'; g.shadowBlur = 8
        g.setLineDash([4, 30]); g.beginPath(); g.ellipse(x, y + 8, 200, 110, 0, a - 4.6, a); g.stroke(); g.beginPath(); g.arc(...P(a), 26, 0, 6.3); g.fill(); g.restore()
      }
      text(g, '✦  A  ✦', x, y + 290, `64px ${F.mast}`, '#f2d58a')
      for (let i = 0; i < 3; i++) for (let j = 0; j < 7; j++) if (k > .3) blob(g, x - 140 + i * 140 + Math.sin(t * 2 + j + i) * 28, y - 90 - j * 45, 26 + j * 6, `rgba(255,255,255,${.3 * k * (1 - j / 7)})`)
      g.fillStyle = '#231a1b33'; g.fillRect(212, 1300, 600, 18); g.fillStyle = RED; g.fillRect(212, 1300, 600 * (k < 1 ? k * .8 : .8 + mallows.length / 15), 18)
    },
    down(x, y) {
      if (this.done || y < 450 || y > 1200) return false
      if (full() < 1) { last = Math.atan2((y - M[1]) * 1.7, x - M[0]); turn += 1.2; sfx.wipe() } // tapping works too, slower
      else { mallows.push([M[0] + (mallows.length - 1) * 120 + (r() - .5) * 40, M[1] + (r() - .5) * 90, (r() - .5)]); sfx.crack(); sfx.chime(); buzz(20) }
      this.dirty = true; return true
    },
    move(x, y) {
      if (last === null || full() >= 1) return
      const a = Math.atan2((y - M[1]) * 1.7, x - M[0]), d = Math.atan2(Math.sin(a - last), Math.cos(a - last))
      last = a; turn += Math.abs(d); spin += d; if (Math.floor(turn) % 3 === 0) buzz(5); if (full() >= 1) { sfx.chime(); buzz([20, 30, 20]) } this.dirty = true
    },
    up() { last = null },
  }
}
