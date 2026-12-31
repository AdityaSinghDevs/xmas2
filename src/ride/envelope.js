// S8, the last thing: his arm brings the envelope, hers takes it; she opens it, the page unfolds and his letter writes
// itself while the stop-motion of the two of them plays behind. Her last tap: midnight, twelve strikes, a heart of light.
// A layer over the scene (DOM + one canvas). Words: ENVELOPE in content.js.
import { ENVELOPE, letterSides, CONTROLS } from '../content'
import { F, sfx, buzz } from '../kit'
import { hand as writeOn } from '../hand'
import { camera } from './camera'

const CSS = `.lt{position:fixed;inset:0;z-index:30;overflow:hidden;background:#0b0f1e00;transition:background 1.6s;touch-action:pan-y;-webkit-user-select:none;user-select:none}
.lt.in{background:#0b0f1ee0}
.lt *{box-sizing:border-box}
.lt-say{position:absolute;left:7vw;right:7vw;top:8vh;text-align:center;color:#f8e8c2;font:25px/1.35 ${F.note};text-shadow:0 2px 10px #000;opacity:0;transition:opacity .8s;z-index:5;pointer-events:none}
.lt-hint{top:auto;bottom:calc(env(safe-area-inset-bottom) + 5vh);font-size:20px}
.lt-arm{position:absolute;left:50%;top:50%;max-width:none;filter:drop-shadow(0 14px 12px #000a);transition:transform 2.6s cubic-bezier(.45,.05,.25,1);pointer-events:none}
.lt-arm.lt-thumb{filter:none;z-index:2}
.lt-env{position:absolute;left:50%;top:50%;width:var(--e);aspect-ratio:8/5;transform:translate(-50%,-50%) rotate(-4deg);transition:transform 2.6s cubic-bezier(.45,.05,.25,1),opacity .8s;perspective:700px;filter:drop-shadow(0 16px 16px #000b);cursor:pointer}
.lt-env>div,.lt-env>span{position:absolute}
.lt-back{inset:0;z-index:0;background:linear-gradient(#bfa97c,#a98f62);border-radius:3px}
.lt-front{inset:0;z-index:2;background:linear-gradient(165deg,#eadcb6,#cfbc8e);clip-path:polygon(0 0,50% 58%,100% 0,100% 100%,0 100%);box-shadow:inset 0 0 30px #8a6a3a66}
.lt-flap{left:0;right:0;top:0;height:62%;background:linear-gradient(#e3d3aa,#c9b486);clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:50% 0;transition:transform .9s ease-in-out,z-index 0s .45s;z-index:3}
.lt-slip{left:7%;right:7%;top:9%;height:82%;z-index:1;background:linear-gradient(#f1e6c6 49%,#c9b486 50%,#e6d6ac 52%);box-shadow:0 -3px 8px #0006;transition:transform 1.3s cubic-bezier(.4,0,.3,1)}
.lt-env.out .lt-slip{transform:translateY(-78%)}
.lt-seal{left:50%;top:44%;width:52px;height:52px;margin-left:-26px;z-index:4;border-radius:46% 54% 50% 50%;background:radial-gradient(circle at 35% 30%,#d0463c,#7a1616);box-shadow:0 3px 6px #0008,inset 0 0 0 5px #8d1d1d;color:#f2d58a;font:28px/52px ${F.hand};text-align:center;transition:transform .4s,opacity .4s}
.lt-env.open .lt-flap{transform:rotateX(178deg);z-index:0}
.lt-env.open .lt-seal{transform:scale(1.7) rotate(30deg);opacity:0}
.lt-read{position:absolute;z-index:1;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:calc(env(safe-area-inset-top) + 14px) 14px calc(env(safe-area-inset-bottom) + 5vh + 38px);pointer-events:none}
.lt-fold{position:absolute;inset:0;z-index:2;pointer-events:none;perspective:1100px;transition:opacity .45s}
.lt-sheet{position:absolute;transform-style:preserve-3d;filter:none}
.lt-leaf{position:absolute;left:0;width:100%;transform-style:preserve-3d;transition:transform .95s cubic-bezier(.45,.05,.3,1)}
.lt-leaf.up{transform-origin:50% 100%;transform:translateZ(1px) rotateX(-179.5deg)}.lt-leaf.down{transform-origin:50% 0;transform:translateZ(3px) rotateX(179.5deg)}
.lt-leaf.flat{transform:none}
.lt-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:inset 36px 0 36px -36px #8a6a3a,inset -36px 0 36px -36px #8a6a3a}
.lt-face::after{content:'';position:absolute;inset:0;background:#4a3418;opacity:0;transition:opacity .95s}
.lt-leaf:not(.flat)>.lt-face::after{opacity:.3}.lt-leaf:not(.up):not(.down)>.lt-face::after{opacity:0}
.lt-rear{transform:rotateX(180deg);background:linear-gradient(160deg,#e3d4ac,#c5ae7e);box-shadow:inset 0 0 30px #8a6a3a77,0 3px 8px #0005}
.lt-rear::after{display:none}
.lt-photo{width:min(100%,440px);flex:0 0 auto;padding:8px;background:#e8dcbc;box-shadow:0 10px 24px #000c;transform:rotate(-1.4deg);opacity:0;transition:opacity 1.2s}
.lt-photo img{display:block;width:100%;aspect-ratio:3/2;object-fit:cover}
.lt-page{position:relative;width:min(100%,440px);flex:1 1 0;min-height:0;max-height:660px;overflow-y:auto;padding:16px 18px 20px;color:#231a1b;font:600 22px/1.4 ${F.letter};
  background:repeating-linear-gradient(#0000 0 33.2%,#8a6a3a33 33.3%,#fff6 33.6%,#0000 34%),linear-gradient(170deg,#f1e6c6,#dccb9f);box-shadow:0 14px 30px #000c,inset 0 0 36px #8a6a3a55;
  pointer-events:auto;scrollbar-width:none;opacity:0;transition:transform 1.5s cubic-bezier(.4,0,.2,1),opacity .6s}
.lt-page p{margin:0 0 .38em;min-height:1em}
.lt-page i{font-style:normal;opacity:0}
.lt-page i.on{opacity:1}
.lt-photo{transition:transform 1.8s cubic-bezier(.3,.1,.2,1),opacity 1s}
.lt.side2 .lt-photo{opacity:1}
.lt.read .lt-page{opacity:1}
@media (orientation:portrait){.lt-photo{width:min(64%,300px)}.lt-read:not(.two) .lt-photo{display:none}.lt-read:not(.two){padding-top:calc(env(safe-area-inset-top) + 5vh + 38px)}}
@media (orientation:portrait) and (max-height:760px){.lt-photo{width:min(64%,27vh)}.lt-page{line-height:1.32;padding:12px 15px 14px}}
@media (orientation:landscape){.lt-read{flex-direction:row;gap:34px}.lt-page{height:min(100%,660px);flex:0 0 min(540px,50vw)}.lt-say:not(.lt-hint){top:5vh}}
.lt-sky{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4}
.lt-end{position:absolute;left:7vw;right:7vw;top:calc(env(safe-area-inset-top) + 11vh);text-align:center;pointer-events:none;z-index:5;transition:opacity 1.3s}
.lt-end.hand{font-family:${F.note};font-size:clamp(26px,7.4vw,38px);color:#fff0cd;-webkit-text-stroke:4px #140b06e0;paint-order:stroke fill;text-shadow:0 2px 8px #000,0 0 22px #000,0 0 40px #000c}
.lt-end.mid{top:46%;left:15vw;right:15vw;transform:translateY(-50%)}.lt-end.mid.hand.gold{color:#ffd57e;font-size:clamp(34px,9.6vw,54px);line-height:1.25}`

// His and her painted arms (tools/cut_arms.py), in the sleeves of what she dressed the two dolls in.
const SLEEVE = { him: [1, 2, 3, 4, 1], her: [1, 1, 2, 3, 2, 1] } // outfit 1.. -> which arm
// in the picture's own pixels: where thumb meets finger, and the thumb, which lies over the envelope
const PINCH = [62, 142]
const THUMB = [[45, 134], [62, 121], [105, 112], [150, 100], [200, 92], [224, 130], [170, 158], [112, 166], [64, 156], [47, 148]]
function outfit(who) {
  let n = 0; try { n = JSON.parse(localStorage.getItem('outfits'))?.[who] | 0 } catch {}
  return SLEEVE[who][n - 1] || 1
}
// one arm is two layers moving as one: the whole hand under the envelope, its thumb over it
function arm(veil, who, under) {
  const make = (thumb) => {
    const img = new Image(); img.className = 'lt-arm' + (thumb ? ' lt-thumb' : ''); img.alt = ''
    img.onload = () => {
      const w = img.naturalWidth, h = img.naturalHeight, x = PINCH[0] / w * 100, y = PINCH[1] / h * 100
      img.style.width = `calc(var(--u) * ${w})`; img.style.margin = `calc(var(--u) * ${-PINCH[1]}) 0 0 calc(var(--u) * ${-PINCH[0]})`
      img.style.transformOrigin = `${x}% ${y}%`
      if (thumb) img.style.clipPath = `polygon(${THUMB.map(([a, b]) => `${a / w * 100}% ${b / h * 100}%`).join(',')})`
    }
    img.src = `art/arm_${who}_${outfit(who)}.webp`
    return img
  }
  const hand = make(false), thumb = make(true)
  veil.insertBefore(hand, under); veil.appendChild(thumb)
  return t => { hand.style.transform = thumb.style.transform = t }
}

export function envelope({ duck = () => {} } = {}) {
  let shown = false, finished = false
  return {
    get done() { return finished },
    show() {
      if (shown) return; shown = true
      const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style)
      const el = (cls, to, tag = 'div') => { const d = document.createElement(tag); d.className = cls; to.appendChild(d); return d }
      const veil = el('lt', document.body), say = el('lt-say', veil), hint = el('lt-say lt-hint', veil)
      const words = (node, text) => { node.style.opacity = text ? 1 : 0; if (text) node.textContent = text }
      const srcs = [1, 2, 3, 4, 5].map(i => `art/us_${i}.webp`); srcs.forEach(s => { new Image().src = s })

      const read = el('lt-read', veil), photo = el('lt-photo', read), img = el('', photo, 'img'), page = el('lt-page', read); img.src = srcs[0]
      const env = el('lt-env', veil); el('lt-back', env); el('lt-slip', env); el('lt-front', env); el('lt-flap', env); el('lt-seal', env, 'span').textContent = 'A'
      // HANDS: size and angle from CONTROLS.letter. Never so small that an arm's end comes into the picture.
      const C = CONTROLS.letter, tall = innerWidth < innerHeight, e = Math.min(innerWidth * (tall ? .54 : .26), 320) * C.zoom
      const lean = tall ? C.tiltPhone : C.tiltWide, rad = lean * Math.PI / 180, at = tall ? [.24, .42] : [.38, .32]
      // the far corners of an arm's end, from the pinch: at least one side of the screen must be nearer than each
      const need = Math.max(...[[655, -75], [655, 130]].map(([x, y]) => 1 / Math.max(
        (x * Math.cos(rad) - y * Math.sin(rad)) / (innerWidth / 2 - at[0] * e), (x * Math.sin(rad) + y * Math.cos(rad)) / (innerHeight / 2 - at[1] * e * .625))))
      veil.style.setProperty('--e', `${e}px`); veil.style.setProperty('--u', `${Math.max(e / 400, need * 1.03)}px`)
      const his = arm(veil, 'him', env), hers = arm(veil, 'her', env)
      // k: where on the envelope the pinch sits, in envelope widths and heights from its middle
      const grip = (kx, ky, rest) => `translate(calc(var(--e) * ${kx}), calc(var(--e) * ${ky * .625})) ${rest}`
      // his from the bottom right, hers from the top left
      const away = { his: `translate(100vw,90vh) rotate(${lean}deg)`, hers: `translate(-100vw,-90vh) rotate(${lean}deg) scaleX(-1)` }
      const env_at = (x, y, turn, scale = 1) => { env.style.transform = `translate(-50%,-50%) translate(${x},${y}) rotate(${turn}deg) scale(${scale})` }
      his(away.his); hers(away.hers); env_at('70vw', '38vh', 8)

      let state = 'giving', timer = 0
      const after = (s, fn) => setTimeout(fn, s * 1000)
      // 1. he holds it out
      // dev: ?midnight and ?album open on the end lines, or the camera
      const dev = import.meta.env.DEV && location.search.match(/midnight|album/)
      if (dev) setTimeout(() => { veil.classList.add('in'); his(away.his); hers(away.hers); env.style.display = 'none'; dev[0] === 'album' ? album() : midnight() }, 300)
      if (!import.meta.env.DEV || !/midnight|album/.test(location.search)) {
      after(.1, () => { veil.classList.add('in'); void veil.offsetWidth; his(grip(at[0], at[1], `rotate(${lean}deg)`)); env_at('0px', '0px', -4); sfx.wipe() })
      after(1.6, () => { words(say, ENVELOPE.give); hers(grip(-at[0], -at[1], `rotate(${lean}deg) scaleX(-1)`)) })
      // 2. her fingers close on it; nothing more until she taps
      after(4.4, () => { state = 'offered'; buzz(15); words(hint, ENVELOPE.take); timer = after(14, take) })
      }
      function take() {
        if (state !== 'offered') return
        state = 'taking'; clearTimeout(timer); words(hint, ''); words(say, ''); sfx.wipe(); buzz(25)
        const d = .32 // she draws it toward her while he lets go
        his(away.his); hers(grip(-at[0] - d, -at[1] - d, `rotate(${lean}deg) scaleX(-1)`))
        env_at(`calc(var(--e) * ${-d})`, `calc(var(--e) * ${-d * .625})`, -7)
        after(2.9, () => { hers(grip(-at[0], -at[1], `rotate(${lean}deg) scaleX(-1)`)); env_at('0px', '0px', 0, 1.08) }) // she brings it to the middle and keeps hold
        after(5, () => { state = 'sealed'; words(hint, ENVELOPE.hint); timer = after(12, open) })
      }

      // 3. open: flap, the folded page slides out and opens in the middle
      let pen = 0, letters = [], centre = ''
      function open() {
        if (state !== 'sealed') return
        state = 'opening'; clearTimeout(timer); words(hint, '')
        // the sheet in the envelope IS the page folded in three: same shape, same paper, so the swap cannot be seen
        const slip = env.querySelector('.lt-slip'), h = slip.offsetWidth * page.offsetHeight / page.offsetWidth / 3, k = slip.offsetWidth / page.offsetWidth
        Object.assign(slip.style, { height: `${h}px`, backgroundImage: getComputedStyle(page).backgroundImage, backgroundSize: `100% ${h * 3}px`, backgroundPosition: 'center',
          boxShadow: `inset ${36 * k}px 0 ${36 * k}px ${-36 * k}px #8a6a3a, inset ${-36 * k}px 0 ${36 * k}px ${-36 * k}px #8a6a3a` })
        env.classList.add('open'); sfx.chime(); buzz([20, 40, 30])
        after(.9, () => { hers(away.hers); slip.style.transform = `translateY(${-(slip.offsetTop + h + 4)}px)`; sfx.rustle() })
        after(2.3, () => {
          // one sheet of paper: it leaves the envelope folded in three, travels to the middle and opens out
          const a = slip.getBoundingClientRect(), mid = n => [n.offsetLeft + n.offsetWidth / 2, n.offsetTop + n.offsetHeight / 2]
          const [px, py] = mid(page); centre = `translate(${innerWidth / 2 - px}px, ${innerHeight / 2 - py}px)`
          page.style.transition = 'none'; page.style.transform = centre; page.style.visibility = 'hidden'; veil.classList.add('read')
          unfold(a); slip.style.visibility = 'hidden'
          env_at('0px', '60vh', 0, .7); env.style.opacity = 0; env.style.pointerEvents = 'none'
          fill(letterSides()[0]); after(3.6, () => write(turnAsk))
        })
      }
      // the letter is folded in thirds, so it opens in thirds: the same sheet, the middle held still, the lower flap
      // swinging down and then the upper one up, each with a plain back, before the page it is written on takes its place
      function unfold(from) {
        const W = page.offsetWidth, H = page.offsetHeight, paper = getComputedStyle(page).backgroundImage
        const rig = el('lt-fold', veil), sheet = el('lt-sheet', rig)
        Object.assign(sheet.style, { left: `${(innerWidth - W) / 2}px`, top: `${(innerHeight - H) / 2}px`, width: `${W}px`, height: `${H}px` })
        const leaf = (i, cls) => {
          const d = el('lt-leaf ' + cls, sheet); d.style.top = `${i * H / 3}px`; d.style.height = `${H / 3 + .6}px`
          const face = el('lt-face', d); face.style.backgroundImage = paper; face.style.backgroundSize = `100% ${H}px`; face.style.backgroundPosition = `0 ${-i * H / 3}px`
          if (cls) el('lt-face lt-rear', d)
          return d
        }
        leaf(1, ''); const top = leaf(0, 'up'), low = leaf(2, 'down')
        sheet.style.transform = `translate(${from.left + from.width / 2 - innerWidth / 2}px, ${from.top + from.height / 2 - innerHeight / 2}px) scale(${from.width / W})`
        void sheet.offsetWidth; sheet.style.transition = 'transform 1.2s cubic-bezier(.45,.05,.25,1)'; sheet.style.transform = ''; sfx.rustle()
        after(1.25, () => { low.classList.add('flat'); sfx.rustle() })
        after(2.15, () => { top.classList.add('flat'); sfx.rustle(); buzz(12) })
        after(3.35, () => { page.style.visibility = ''; void page.offsetWidth; page.style.transition = ''; rig.style.opacity = 0; after(.5, () => rig.remove()) })
      }
      function fill(lines) {
        page.textContent = ''; page.scrollTop = 0; pen = 0
        letters = lines.flatMap(line => {
          const p = el('', page, 'p')
          return line.split(/(\s+)/).flatMap(word => { const w = el('', p, 'span'); w.style.whiteSpace = /\s/.test(word) ? '' : 'nowrap'; return [...word].map(ch => { const i = el('', w, 'i'); i.textContent = ch; return i }) })
        })
        // the hand gets smaller until the side fits the page, however long his letter is (only a very long one scrolls)
        let size = 23; do page.style.fontSize = --size + 'px'; while (size > 14 && page.scrollHeight > page.clientHeight + 1)
      }
      let then = null
      function write(next) {
        state = 'writing'; then = next; let n = 0, last = performance.now()
        const tick = now => {
          if (state !== 'writing') return
          n += Math.min(.1, (now - last) / 1000) * CONTROLS.letter.speed; last = now
          while (pen < Math.min(letters.length, n)) { const i = letters[pen++]; i.className = 'on'; if (pen % 14 === 0) sfx.wipe(); const below = i.offsetTop + 70 - page.clientHeight; if (below > page.scrollTop) page.scrollTo({ top: below, behavior: 'smooth' }) }
          if (pen < letters.length) requestAnimationFrame(tick); else finish()
        }
        requestAnimationFrame(tick)
      }
      function finish() { letters.forEach(i => i.className = 'on'); state = 'pause'; then() }
      function turnAsk() { after(1.2, () => { state = 'turn'; words(hint, ENVELOPE.turn); timer = after(30, turn) }) }
      function turn() {
        if (state !== 'turn') return
        state = 'turning'; clearTimeout(timer); words(hint, ''); sfx.rustle(); buzz(20)
        const spin = (a, b) => page.animate([a, b].map(r => ({ transform: `${centre} perspective(900px) rotateY(${r}deg)` })), { duration: 600, easing: 'ease-in-out', fill: 'forwards' })
        const first = spin(0, -90)
        first.onfinish = () => {
          // edge on, so the change of shape is unseen: room is made for the photograph, and the middle found again
          read.classList.add('two'); page.style.transition = 'none'; page.style.transform = ''
          centre = `translate(${innerWidth / 2 - page.offsetLeft - page.offsetWidth / 2}px, ${innerHeight / 2 - page.offsetTop - page.offsetHeight / 2}px)`
          page.style.transform = centre; void page.offsetWidth; page.style.transition = ''
          fill([...letterSides()[1], ...(import.meta.env.DEV ? [ENVELOPE.reminder] : [])])
          const second = spin(90, 0); first.cancel()
          second.onfinish = () => {
            second.cancel()
            // the page slides to its place and the photograph comes out from behind it
            const wide = innerWidth > innerHeight
            photo.style.transition = 'none'; photo.style.transform = wide ? 'translateX(70%) scale(.8)' : 'translateY(60%) scale(.8)'; void photo.offsetWidth; photo.style.transition = ''
            page.style.transform = ''; photo.style.transform = ''; veil.classList.add('side2'); kiss()
            after(1.9, () => write(written))
          }
        }
      }
      function written() {
        state = 'written'
        after(1.5, () => { if (state === 'written') words(hint, ENVELOPE.close) })
      }
      function kiss() { // twelve-ish frames a second would rush it: one pose at a time, resting on the last, then again
        let k = 0
        const step = () => { if (!veil.isConnected) return; img.src = srcs[k]; k = (k + 1) % 5; after(k ? .85 : 4, step) }
        step()
      }

      // after the letter: the vintage camera, then midnight
      function album() {
        state = 'camera'; words(hint, ''); veil.classList.remove('read', 'side2'); read.style.display = 'none'
        camera(veil, midnight)
      }

      // 4. midnight: one unbroken breath. "Finally…", then why it is late, which stays while the heart draws itself
      // slowly round the last line
      function midnight() {
        state = 'midnight'; words(hint, ''); veil.classList.remove('read', 'side2'); duck(.3, 1.5)
        const line = (s, mid) => { const d = el('lt-end' + (mid ? ' mid' : ''), veil); writeOn(d, s, { gold: mid, step: mid ? 110 : 55 }); return d }
        let first, second, third
        after(.6, () => first = line(ENVELOPE.finally))
        after(2.8, () => first.style.opacity = 0)
        after(3.7, () => second = line(ENVELOPE.late))
        after(8, () => heart(() => [second, third].forEach(d => d && (d.style.opacity = 0))))
        after(9.4, () => { third = line(ENVELOPE.midnight, true); sfx.bell(1.4); duck(1, 4) })
      }
      // drawn from the notch down both sides over six seconds, then it beats twice and lets go
      function heart(over) {
        const c = el('lt-sky', veil, 'canvas'), g = c.getContext('2d'), k = Math.min(2, devicePixelRatio || 1)
        c.width = innerWidth * k; c.height = innerHeight * k; g.scale(k, k)
        const R = Math.min(innerWidth / 36, innerHeight / 42), cx = innerWidth / 2, cy = innerHeight * .46 + R
        const dot = (in_, out) => { const d = document.createElement('canvas'); d.width = d.height = 32; const q = d.getContext('2d'), r = q.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, in_); r.addColorStop(.3, out); r.addColorStop(1, out.slice(0, 7) + '00'); q.fillStyle = r; q.fillRect(0, 0, 32, 32); return d }
        const red = dot('#ffd0c0', '#e2482bcc'), gold = dot('#fff6d8', '#ffbf4acc')
        const sparks = Array.from({ length: 620 }, (_, i) => { const a = (i + Math.random()) / 620 * Math.PI * 2, r = i % 4 ? 1 : .94 + Math.random() * .12
          return { k: Math.min(a, 2 * Math.PI - a) / Math.PI, x: 16 * Math.sin(a) ** 3 * r * R, y: -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * r * R, s: 4 + Math.random() * 6, p: Math.random() * 7, img: i % 4 === 0 ? gold : red } })
        sfx.chime(); buzz([40, 60, 120])
        const from = performance.now(); let told, rang
        const draw = now => {
          const t = (now - from) / 1000, u = Math.min(1, t / 6), head = u * u * (3 - 2 * u) * 1.06, fade = Math.max(0, Math.min(1, (11.5 - t) / 2.2))
          const beat = t > 6 ? Math.exp(-((t - 6) % 1.5) * 8) : 0, swell = 1 + beat * .035
          g.clearRect(0, 0, innerWidth, innerHeight); g.globalCompositeOperation = 'lighter'
          if (!rang && t > 6) { rang = 1; sfx.crack(); buzz([60, 90, 60]) }
          if (!told && t > 9.3) { told = 1; over() }
          for (const s of sparks) {
            const lead = head - s.k; if (lead < 0) continue
            const tip = u < 1 ? Math.exp(-lead * 22) : 0, size = s.s * (1 + tip * 1.6 + beat * .25)
            g.globalAlpha = fade * Math.min(1, lead * 16) * (.6 + .4 * Math.sin(t * 3 + s.p))
            g.drawImage(s.img, cx + s.x * swell - size, cy + s.y * swell - size, size * 2, size * 2)
          }
          if (t < 11.5) requestAnimationFrame(draw); else { veil.classList.remove('in'); words(say, ''); after(1.6, () => { veil.remove(); style.remove(); finished = true }) }
        }
        requestAnimationFrame(draw)
      }

      let downY = 0
      veil.onpointerdown = e => { e.stopPropagation(); downY = e.clientY }
      veil.onpointerup = e => {
        e.stopPropagation(); if (Math.abs(e.clientY - downY) > 10) return // she was scrolling the page
        if (state === 'offered') take(); else if (state === 'sealed') open(); else if (state === 'writing') finish(); else if ((state === 'turn' || state === 'written') && hint.style.opacity === '1') { // still lines below: scroll to them first
          if (page.scrollTop + page.clientHeight < page.scrollHeight - 12) page.scrollBy({ top: page.clientHeight * .7, behavior: 'smooth' }); else if (state === 'turn') turn(); else album() }
      }
    },
  }
}
