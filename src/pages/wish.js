import { WISH as C } from '../content'
import { sendWish } from '../wishSend'
import { W, F, INK, RED, paper, text, wrap, art, sfx, buzz } from '../kit'
// a sprig of her tree; she picks a wish, the tag swings over and ties itself on
export default function wish() {
  let picked = '', at = 0
  try { picked = localStorage.getItem('wish') || '' } catch {}
  const TIE = [530, 535] // the twig the string goes round
  const tag = (g, s, rot) => {
    g.save(); g.translate(...TIE); g.rotate(rot)
    g.strokeStyle = '#c4232c'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 205); g.stroke()
    g.shadowColor = '#0008'; g.shadowBlur = 16; g.shadowOffsetY = 10; g.fillStyle = '#efe3c6'
    g.beginPath(); g.moveTo(0, 170); g.lineTo(190, 240); g.lineTo(190, 500); g.lineTo(-190, 500); g.lineTo(-190, 240); g.closePath(); g.fill(); g.shadowColor = '#0000'
    g.fillStyle = '#b8924a'; g.beginPath(); g.arc(0, 208, 11, 0, 6.3); g.fill()
    if (s) wrap(g, s, 0, 320, 330, 66, `58px ${F.hand}`, INK); else text(g, '✒ ' + C.own, 0, 370, `italic 60px ${F.body}`, RED)
    for (const d of [-9, 7]) { g.strokeStyle = '#c4232c'; g.beginPath(); g.ellipse(d, -4, 9, 26, .5, 0, 6.3); g.stroke() } // wound round the twig
    g.restore()
  }
  const choose = s => { picked = s; at = performance.now(); try { localStorage.setItem('wish', s) } catch {} sendWish(s); sfx.rustle(); setTimeout(sfx.chime, 700); buzz(18); api.dirty = true }
  const own = () => { // a slip to write on
    const f = document.body.appendChild(document.createElement('input'))
    f.maxLength = 32; f.placeholder = C.own; f.style.cssText = `position:fixed;left:8vw;right:8vw;top:18vh;width:84vw;box-sizing:border-box;padding:16px;font:italic 22px ${F.body};background:#efe3c6;border:3px double #231a1b;text-align:center;box-shadow:0 14px 40px #000b;z-index:9`
    const end = () => { const v = f.value.trim(); if (!f.isConnected) return; f.remove(); if (v) choose(v) }
    f.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') end() }; f.onblur = end; f.focus()
  }
  const api = {
    dirty: true,
    get done() { return !!picked },
    get cue() { return picked ? '' : C.prompt },
    tick() { if (performance.now() - at < 4200) this.dirty = true },
    draw(g) {
      paper(g)
      text(g, C.title, W / 2, 170, `104px ${F.mast}`)
      const b = art('fir_branch')
      if (b) { g.save(); g.shadowColor = '#0006'; g.shadowBlur = 20; g.shadowOffsetY = 16; g.drawImage(b, 120, 300, 800, 800 * b.height / b.width); g.restore() }
      const t = (performance.now() - at) / 1000
      tag(g, picked, at && t < 4 ? Math.sin(t * 6) * .2 * (1 - t / 4) : 0)
      if (picked) text(g, C.done, W / 2, 1160, `italic 42px ${F.body}`, RED)
    },
    down(x, y) {
      if (x > 320 && x < 740 && y > 690 && y < 1060) { setTimeout(own, 30); return true }
      return false
    },
  }
  return api
}
