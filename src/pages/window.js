import { WINDOW as C } from '../content'
import { W, F, paper, text, wrap, rng, canvas, blob, grain, artVersion, blur, sfx, buzz } from '../kit'
const G = { x: 140, y: 310, w: 744, h: 930 }
export default function windowPage(tree) {
  let skip = 0, lorry, lorryKey
  // the delivery as seen through the glass: drawn once, out of focus. Origin = (102, 440) in passing() space
  const delivery = () => {
    const key = artVersion + localStorage.getItem('tree')
    if (key === lorryKey) return lorry
    lorryKey = key; const c = canvas(440, 420), g = c.getContext('2d'); g.scale(.5, .5); g.translate(-72, -410); tree.passing(g)
    return lorry = blur(c, 3)
  }
  const r = rng(31), scene = canvas(G.w, G.h), s = scene.getContext('2d')
  const q = s.createLinearGradient(0, 0, 0, G.h); q.addColorStop(0, '#0a1230'); q.addColorStop(.6, '#2a2142'); q.addColorStop(1, '#4a2420'); s.fillStyle = q; s.fillRect(0, 0, G.w, G.h)
  for (let i = 0; i < 90; i++) { const x = r() * G.w, y = G.h * (.45 + r() * .55), R = 10 + r() * 46, col = ['255,190,90', '255,150,70', '255,226,170', '220,70,60'][i % 4]; s.fillStyle = `rgba(${col},${.1 + r() * .3})`; s.beginPath(); s.arc(x, y, R, 0, 6.3); s.fill(); blob(s, x, y, R * 1.7, `rgba(${col},.22)`) }
  for (let i = 0; i < 260; i++) blob(s, r() * G.w, r() * G.h, 2 + r() * r() * 14, 'rgba(255,255,255,.85)')
  const frost = canvas(G.w, G.h), f = frost.getContext('2d')
  f.fillStyle = 'rgba(206,220,236,.9)'; f.fillRect(0, 0, G.w, G.h)
  for (let i = 0; i < 80; i++) blob(f, r() * G.w, r() * G.h, 40 + r() * 150, 'rgba(255,255,255,.35)')
  f.lineWidth = 1.2
  for (let i = 0; i < 420; i++) { const x = r() * G.w, y = r() * G.h, a = r() * 6.3; f.strokeStyle = `rgba(255,255,255,${.3 + r() * .5})`; for (let k = 0; k < 6; k++) { const b = a + k * 1.047, l = 10 + r() * 30; f.beginPath(); f.moveTo(x, y); f.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); const mx = x + Math.cos(b) * l * .55, my = y + Math.sin(b) * l * .55; f.moveTo(mx, my); f.lineTo(mx + Math.cos(b + .8) * l * .35, my + Math.sin(b + .8) * l * .35); f.stroke() } }
  const sill = canvas(912, 140), sg = sill.getContext('2d'), sq = sg.createLinearGradient(0, 30, 0, 110); sq.addColorStop(0, '#f7f8fb'); sq.addColorStop(1, '#a9b6cc')
  sg.shadowColor = '#0008'; sg.shadowBlur = 16; sg.shadowOffsetY = 10; sg.fillStyle = sq; sg.beginPath(); sg.moveTo(12, 96)
  sg.bezierCurveTo(60, 40, 170, 62, 270, 56); sg.bezierCurveTo(390, 30, 470, 76, 590, 58); sg.bezierCurveTo(700, 34, 850, 44, 900, 96); sg.quadraticCurveTo(456, 118, 12, 96); sg.fill(); sg.shadowColor = '#0000'
  for (let i = 0; i < 500; i++) { sg.fillStyle = r() < .5 ? '#ffffffcc' : '#8d9bb855'; sg.fillRect(60 + r() * 790, 66 + r() * 34, 2, 2) }
  const cells = new Set(); let last = null, cleared = 0, n = 0
  const frame = canvas(864, 1060), fg = frame.getContext('2d'), wg = fg.createLinearGradient(0, 0, 864, 1060); wg.addColorStop(0, '#5b3520'); wg.addColorStop(.5, '#3a1f12'); wg.addColorStop(1, '#26130b'); fg.fillStyle = wg; fg.fillRect(0, 0, 864, 1060)
  for (let i = 0; i < 700; i++) { fg.strokeStyle = `rgba(${r() < .5 ? '0,0,0' : '255,200,150'},${r() * .2})`; fg.beginPath(); const x = r() * 864, y = r() * 1060; fg.moveTo(x, y); fg.bezierCurveTo(x + 4, y + 40, x - 5, y + 80, x + 2, y + 130); fg.stroke() }
  grain(fg, 864, 1060, 8, .5)
  const wipe = (x, y) => {
    const px = x - G.x, py = y - G.y, from = last || [px, py], d = Math.hypot(px - from[0], py - from[1])
    f.globalCompositeOperation = 'destination-out'
    for (let t = 0; t <= d; t += 14) { const k = d ? t / d : 0; blob(f, from[0] + (px - from[0]) * k, from[1] + (py - from[1]) * k, 92, 'rgba(0,0,0,.75)') }
    f.globalCompositeOperation = 'source-over'; last = [px, py]; cells.add(Math.floor(px / 93) + ':' + Math.floor(py / 93))
    if (++n % 5 === 0) sfx.wipe()
  }
  const inside = (x, y) => x > G.x && x < G.x + G.w && y > G.y && y < G.y + G.h
  return {
    dirty: true, rubbing: false,
    get done() { return !!cleared },
    get cue() { return cleared ? '' : C.prompt },
    tick() { if (!cleared && cells.size > 28) { cleared = performance.now(); sfx.chime(); buzz([15, 40, 25]) } if (cleared && (performance.now() - cleared < 1800 || (tree.sent && ++skip % 2 === 0))) this.dirty = true },
    draw(g) {
      paper(g, '#dccda8')
      text(g, C.title, W / 2, 150, `96px ${F.mast}`)
      g.shadowColor = '#000a'; g.shadowBlur = 34; g.shadowOffsetY = 18; g.drawImage(frame, 80, 250); g.shadowColor = '#0000'; g.shadowOffsetY = 0
      g.drawImage(scene, G.x, G.y)
      const since = cleared ? (performance.now() - cleared) / 1000 - 1.2 : -1
      if (tree.sent && since > 0) { // the street is below us: only the top half of the lorry clears the sill, behind the words
        const sc = .66, cx = G.x - 340 + (since % 8.5) / 6 * (G.w + 680), mid = G.y + G.h
        g.save(); g.beginPath(); g.rect(G.x, G.y, G.w, G.h); g.clip()
        g.drawImage(delivery(), cx - 440 * sc, mid - 640 * sc + Math.sin(since * 14) * 2, 880 * sc, 840 * sc); g.restore()
      }
      g.shadowColor = '#000'; g.shadowBlur = 18; wrap(g, C.message, W / 2, 740, 640, 112, `100px ${F.hand}`, '#ffeccb'); g.shadowColor = '#0000'
      g.globalAlpha = cleared ? Math.max(0, 1 - (performance.now() - cleared) / 1600) : 1; g.drawImage(frost, G.x, G.y); g.globalAlpha = 1
      g.drawImage(frame, 0, 0, 24, 240, W / 2 - 12, G.y, 24, 240); g.drawImage(frame, 0, 0, 744, 24, G.x, G.y + 240, G.w, 24)
      g.strokeStyle = '#0009'; g.lineWidth = 10; g.strokeRect(G.x, G.y, G.w, G.h)
      g.drawImage(sill, 56, 1214)
      if (cleared) text(g, tree.sent ? C.after : C.plain, W / 2, 1420, `italic 52px ${F.body}`)
    },
    down(x, y) {
      if (cleared || !inside(x, y)) return false; this.rubbing = true; last = null; wipe(x, y); this.dirty = true; return true },
    move(x, y) { if (this.rubbing && !cleared && inside(x, y)) { wipe(x, y); this.dirty = true } },
    up() { this.rubbing = false; last = null },
  }
}
