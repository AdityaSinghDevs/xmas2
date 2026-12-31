import { GAZETTE as C, NAME } from '../content'
import { W, F, INK, RED, paper, text, wrap, rng, art, cover, canvas, sfx, buzz } from '../kit'
// drawn like a wood engraving: everything is ink strokes
function engraving(w, h) {
  const c = canvas(w, h), g = c.getContext('2d'), r = rng(21); g.strokeStyle = INK; g.fillStyle = INK
  const line = (a, b, x, y, lw = 1.6) => { g.lineWidth = lw; g.beginPath(); g.moveTo(a, b); g.lineTo(x, y); g.stroke() }
  for (let y = 4; y < h * .8; y += 6) for (let x = 0; x < w; x += 14) if (r() < 1.15 - y / h) line(x, y + r(), x + 9 + r() * 6, y + r(), 1.5 + (1 - y / h))
  g.fillStyle = '#e8ddc0'; g.beginPath(); g.arc(w * .8, h * .18, 30, 0, 6.3); g.fill()
  for (let i = 0; i < 4; i++) {
    const x = i * w / 4 - 8 + r() * 14, bw = w / 4.4, top = h * (i % 2 ? .22 + r() * .08 : .44 + r() * .1), base = h * .82
    const house = () => { g.beginPath(); g.moveTo(x, base); g.lineTo(x, top); g.lineTo(x + bw / 2, top - 62); g.lineTo(x + bw, top); g.lineTo(x + bw, base); g.closePath() }
    g.fillStyle = '#e8ddc0'; house(); g.fill(); g.lineWidth = 3; g.stroke(); g.save(); house(); g.clip()
    for (let u = x; u < x + bw; u += 5) line(u, top - 70, u, base, u > x + bw * .55 ? 2.6 : 1.1); g.restore()
    g.strokeStyle = '#f3ead0'; line(x - 6, top + 2, x + bw / 2, top - 62, 11); line(x + bw / 2, top - 62, x + bw + 6, top + 2, 11); g.strokeStyle = INK
    for (let row = 0; row < 3; row++) for (let col = 0; col < 2; col++) { const wx = x + 18 + col * (bw - 58), wy = top + 14 + row * 44; if (wy < base - 36) { g.fillStyle = '#f6eed6'; g.fillRect(wx, wy, 22, 30); g.lineWidth = 2; g.strokeRect(wx, wy, 22, 30); line(wx + 11, wy, wx + 11, wy + 30); line(wx, wy + 15, wx + 22, wy + 15) } }
  }
  g.fillStyle = '#ede3c8'; g.fillRect(0, h * .82, w, h * .18); for (let i = 0; i < 130; i++) { const x = r() * w, y = h * .83 + r() * h * .17; line(x, y, x + 8 + r() * 30, y - 2, 1) }
  for (const [fx, s] of [[w * .12, 1], [w * .9, .78]]) for (let i = 0; i < 700; i++) { const t = r(), y = h * .95 - t * h * .62 * s, half = (1 - t) * 82 * s + 4, x = fx + (r() * 2 - 1) * half; line(x, y, x + (x - fx) * .22 + (r() - .5) * 8, y + 9 + r() * 9, 2.2) }
  return c
}
export default function gazette() {
  let eng, signed = 0
  const edition = () => { const h = new Date().getHours(); return C.editions[h < 5 || h >= 21 ? 0 : h < 12 ? 1 : h < 17 ? 2 : 3] }
  return {
    dirty: true,
    tick() { if (signed && performance.now() - signed < 1500) this.dirty = true },
    get done() { return !!signed },
    get cue() { return signed ? C.after : C.sign },
    draw(g) {
      paper(g)
      const rule = (y, h = 2) => { g.fillStyle = INK; g.fillRect(60, y, W - 120, h) }
      rule(52, 6); rule(64)
      text(g, C.masthead, W / 2, 172, `112px ${F.mast}`, INK, 'center', W - 130)
      rule(206); text(g, `${C.dateline}   ·   ${edition()} ${C.edition}   ·   ${C.price}`, W / 2, 248, `italic 33px ${F.body}`); rule(270); rule(278, 6)
      text(g, C.headline[0], W / 2, 384, `104px ${F.head}`, RED, 'center', W - 130); text(g, C.headline[1], W / 2, 462, `64px ${F.head}`, INK, 'center', W - 130)
      text(g, C.sub, W / 2, 516, `italic 36px ${F.body}`, INK, 'center', W - 130)
      const img = art('gazette_pic'); g.lineWidth = 3; g.strokeStyle = INK
      if (img) cover(g, img, 66, 542, 606, 270); else g.drawImage(eng ||= engraving(606, 270), 66, 542)
      g.strokeRect(66, 542, 606, 270); g.strokeRect(692, 542, 266, 270)
      C.weather.forEach((s, i) => text(g, s, 825, [588, 634, 668, 716, 750, 798][i], i === 0 ? `34px ${F.head}` : i === 5 ? `52px ${F.head}` : `italic 31px ${F.body}`, i === 5 ? RED : INK, 'center', 244))
      wrap(g, C.story, W / 2, 866, 880, 44, `36px ${F.body}`)
      g.lineWidth = 4; g.strokeRect(60, 948, 904, 500); g.lineWidth = 1.5; g.strokeRect(70, 958, 884, 480)
      text(g, C.wanted, W / 2, 1036, `68px ${F.head}`, RED)
      C.errands.forEach((s, i) => text(g, s, 150, 1100 + i * 52, `38px ${F.body}`, INK, 'left', 760))
      g.setLineDash([10, 8]); g.lineWidth = 3; g.strokeRect(150, 1300, 724, 112); g.setLineDash([])
      if (!signed) text(g, '✒', W / 2, 1376, `60px ${F.body}`, RED)
      else {
        const p = Math.min(1, (performance.now() - signed) / 800)
        g.save(); g.beginPath(); g.rect(150, 1300, 80 + 460 * p, 112); g.clip(); text(g, NAME, 360, 1388, `100px ${F.hand}`, '#1c3f8c'); g.restore()
        if (p === 1) { g.save(); g.translate(690, 1350); g.rotate(-.14); g.strokeStyle = RED; g.lineWidth = 6; g.strokeRect(-150, -42, 300, 84); text(g, C.signed, 0, 20, `56px ${F.head}`, RED); g.restore() }
      }
    },
    down(x, y) {
      if (signed || y < 1230 || y > 1440) return false
      signed = performance.now(); this.dirty = true; sfx.wipe(); setTimeout(() => { sfx.crack(); buzz([20, 30, 40]) }, 800); return true
    },
  }
}
