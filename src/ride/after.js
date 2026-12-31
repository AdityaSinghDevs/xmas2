// S9: after the letter. Lines write themselves at the top, then three things she can keep or do.
import { GIFEncoder, quantize, applyPalette } from 'gifenc'
import { AFTER, PARADISE, FOREVER, SAVE_GUIDE, CONTROLS } from '../content'
import { F, sfx, buzz } from '../kit'
import { hand as writeOn } from '../hand'

const CSS = `.af{position:fixed;inset:0;z-index:20;pointer-events:none;overflow:hidden}
.af-l{position:absolute;left:5vw;right:5vw;top:calc(env(safe-area-inset-top) + 3vh);display:flex;flex-direction:column;gap:.5vh;text-align:center}
.af-l>div{min-height:1.3em}.af-l .hand{font-size:clamp(21px,4vh,40px);line-height:1.3;text-shadow:0 1px 3px #000,0 0 10px #000,0 0 22px #000}
.af-l .p{margin-top:1.4vh}.af-l .p .hand{font-size:clamp(24px,4.8vh,48px)}.af-l .f .hand{font-size:clamp(17px,2.9vh,29px)}.af-l .p+.f,.af-l .n+.f{margin-top:2vh}
.af-h{position:fixed;left:50%;top:55%;font-size:clamp(18px,3.4vh,32px);color:#ff7d92;text-shadow:0 0 14px #ff4f75;transform:translate(-50%,-50%);transition:left 2.2s cubic-bezier(.4,0,.2,1),top 2.2s cubic-bezier(.5,-.3,.3,1),opacity .6s;opacity:0}
.af-g{position:absolute;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 76px);text-align:center;font:italic clamp(15px,2.4vh,21px) ${F.body};color:#f8e8c2;text-shadow:0 1px 3px #000,0 0 12px #000;opacity:0;transition:opacity 1.2s}.af-g.on{opacity:.92}
@media (min-aspect-ratio:5/4){.af-l{left:2.5vw;right:auto;width:31vw;top:50%;transform:translateY(-58%)}}
.af-b{position:absolute;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 16px);display:flex;flex-wrap:wrap;justify-content:center;gap:10px}
.af-b button{pointer-events:auto;min-height:46px;padding:10px 18px;font:17px ${F.note};color:#f8e8c2;background:#141a30e6;border:1px solid #c9a45a;box-shadow:inset 0 0 0 3px #141a30,inset 0 0 0 4px #c9a45a66,0 8px 18px #000a;border-radius:3px;opacity:0;transform:translateY(20px);transition:opacity .8s,transform .8s}
.af-b button.on{opacity:1;transform:none}`
export const CARD_H = 2384 // saved picture and GIF, 1080 wide: the scene, the final lines, his letter, the names
export function afterwards({ picture, card, paint }) {
  let root, gif = null, ready = null, tick = 0
    const hand = (blob, name) => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click()
  }
  function start() {
    const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style)
    root = document.createElement('div'); root.className = 'af'; document.body.appendChild(root)
    const column = document.createElement('div'); column.className = 'af-l'; root.appendChild(column)
    let at = 1800 // ms: when the next line starts to write
    const add = (text, kind, step) => {
      const row = document.createElement('div'); row.className = kind; column.appendChild(row)
      const span = document.createElement('span'), wait = at
      row.appendChild(span); at += text.length * step + 500
      setTimeout(() => writeOn(span, text, { step }), wait)
      return span
    }
    AFTER.notes.forEach(t => add(t, 'n', 75))
    if (PARADISE) { // the heart leaves the tree and settles beside the last line
      const last = add(PARADISE, 'p', 75)
      setTimeout(() => {
        const heart = document.createElement('span'); heart.className = 'af-h'; heart.textContent = '♥'; root.appendChild(heart)
        heart.offsetWidth; const r = last.getBoundingClientRect()
        Object.assign(heart.style, { opacity: 1, left: r.right + 20 + 'px', top: r.top + r.height / 2 + 'px' })
      }, at - 300)
      at += 900
    }
    FOREVER.forEach(t => add(t, 'f', 45))
    const guide = document.createElement('div'); guide.className = 'af-g'; guide.textContent = SAVE_GUIDE; root.appendChild(guide)
    setTimeout(() => guide.classList.add('on'), at)
    const bar = document.createElement('div'); bar.className = 'af-b'; root.appendChild(bar)
    const button = (label, i, act) => {
      const b = document.createElement('button'); b.textContent = label; bar.appendChild(b)
      b.onclick = () => { buzz(20); act(b) }
      setTimeout(() => b.classList.add('on'), at + 700 + i * 250)
    }
    button(AFTER.picture, 0, () => picture())
    button(AFTER.gif, 1, b => {
      if (ready) return hand(ready, 'for-alice.gif')
      if (gif) return
      b.textContent = AFTER.making
      gif = { next: Infinity }
      card().then(top => { gif = { top, frames: [], next: 0, done: blob => { ready = blob; gif = null; b.textContent = AFTER.save; sfx.chime() } } })
    })
    button(AFTER.again, 2, () => { sessionStorage.setItem('again', '1'); location.href = location.pathname })
  }
  const due = () => !!gif?.frames && performance.now() >= gif.next
  // called straight after a frame is drawn, while the picture is still there to copy
  function grab(src) {
    if (!gif || performance.now() < gif.next) return
    const { frames: total, width } = CONTROLS.gif, h = Math.round(width * CARD_H / 1080)
    gif.next = performance.now() + 100
    const c = document.createElement('canvas'); c.width = width; c.height = h
    const g = c.getContext('2d', { willReadFrequently: true }); g.scale(width / 1080, h / CARD_H); paint(g, src); g.drawImage(gif.top, 0, 0)
    gif.frames.push(g.getImageData(0, 0, width, h).data)
    if (gif.frames.length < total) return
    const job = gif; gif = { next: Infinity }
    const out = GIFEncoder(); let i = 0
    const encode = () => { // one frame at a time, so the scene keeps moving
      const data = job.frames[i], palette = quantize(data, 256)
      out.writeFrame(applyPalette(data, palette), width, h, { palette, delay: 100 }); job.frames[i] = null
      if (++i < total) return setTimeout(encode, 0)
      out.finish(); job.done(new Blob([out.bytes()], { type: 'image/gif' }))
    }
    setTimeout(encode, 0)
  }
  return { grab, get due() { return due() }, update() { if (!root) start() }, get loop() { return gif?.frames ? gif.frames.length / CONTROLS.gif.frames : 0 } }
}
