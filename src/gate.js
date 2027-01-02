// the New Year door: a dark page with his words and a flip clock, shut until GATE.at
import { GATE } from './content'
import { F, sfx, wake } from './kit'
import { hand } from './hand'
import { back } from './resume'

const Q = new URLSearchParams(location.search)
// Passing the door reloads the page into a plain scrapbook: nothing the door set up is alive past it.
// The flag is used once, so the next visit or reload shows the door again.
let through = false
try { through = !!sessionStorage.getItem('through'); sessionStorage.removeItem('through') } catch {}
let again = false
try { again = !!sessionStorage.getItem('again') } catch {}
const skip = !GATE.on || through || again || back || (import.meta.env.DEV && ['page', 'ride', 'finale', 'letter', 'tour', 'shop', 'flight', 'museum', 'hall', 'parchments', 'gather', 'tree'].some(k => Q.has(k)))
if (!skip) door()

function door() {
  const css = document.createElement('style')
  css.textContent = `#gate{position:fixed;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3.5vh;padding:16px;box-sizing:border-box;text-align:center;touch-action:none;user-select:none;-webkit-tap-highlight-color:transparent;background:radial-gradient(ellipse at 50% 58%,#3a1714 0%,#180b0b 42%,#080506 80%);}
#gate.dim{pointer-events:none}#gate>*{transition:opacity .8s}#gate.dim>*{opacity:0}
#gate .snow{position:absolute;top:-4%;border-radius:50%;background:#f6ead6;pointer-events:none;animation:fall linear infinite}
@keyframes fall{to{transform:translate(4vw,108vh)}}
#gate .hand{max-width:640px;min-height:1.3em;margin:0}
#gate .msg{font:italic 500 clamp(17px,4.6vw,22px)/1.4 ${F.poem};color:#f8e8c2;text-shadow:0 2px 8px #000;min-height:2.8em}
.clock{position:relative;flex:none;font-size:min(4.35vw,3.2vh,26px);width:19em;padding:1em;border-radius:2.2em;background:linear-gradient(165deg,#b4382f,#7d1a19 45%,#4c0d10);box-shadow:inset 0 .18em 0 #ffb9a8aa,inset 0 -.35em .5em #0008,0 .35em 0 #2c0708,0 1.4em 2em #000c,0 0 5em #d0504055;cursor:pointer}
.clock.wob{animation:wob .5s steps(6)}@keyframes wob{25%{transform:rotate(-1.6deg)}50%{transform:rotate(1.3deg)}75%{transform:rotate(-.7deg)}}
.clock.open{animation:glow 1.6s ease-in-out infinite alternate}@keyframes glow{to{filter:brightness(1.18) drop-shadow(0 0 1.4em #ffd9a0aa)}}
.clock:before,.clock:after{content:'';position:absolute;background:linear-gradient(#fbf1dc,#cdb994);box-shadow:0 .2em .3em #0009}
.clock:before{left:3em;top:-.7em;width:4em;height:.75em;border-radius:.4em .4em 0 0}
.clock:after{right:-.75em;top:38%;width:.8em;height:3em;border-radius:0 .5em .5em 0}
.rim{border:.3em solid #f3e6cb;border-radius:1.4em;background:#190c0d;box-shadow:inset 0 .4em 1em #000,0 .15em .2em #0007;padding:.9em .5em;display:flex;align-items:center;justify-content:center;gap:.35em}
.date{width:1.9em;border:.12em solid #cdb994;border-radius:.3em;background:linear-gradient(#000,#3a1a1a 50%,#000);color:#f3e6cb;font:.6em/1.35 ${F.head};padding:.3em 0}
.fc{position:relative;width:var(--w);height:6em;font-size:1em;perspective:20em}
.fc.s{width:3em;height:2.6em;align-self:flex-end}
.fc div{position:absolute;left:0;right:0;height:50%;overflow:hidden;background:linear-gradient(#5a1216,#48090f);border-radius:.45em .45em 0 0;backface-visibility:hidden}
.fc div.b{top:50%;border-radius:0 0 .45em .45em;background:linear-gradient(#4c0c12,#63171b);box-shadow:0 .2em 0 #2a0508}
.fc span{position:absolute;left:0;right:0;height:6em;display:flex;align-items:center;justify-content:center}
.fc span u{text-decoration:none;font:4em/1 ${F.head};color:#fbf1dc}
.fc.s span{height:2.6em}.fc.s u{font-size:1.8em}
.fc .b span{bottom:0}.fc .t span{top:0}
.fc:after{content:'';position:absolute;left:-.1em;right:-.1em;top:50%;height:.12em;margin-top:-.06em;background:#0d0304;z-index:3}
.fc .f{z-index:2}.fc .f.t{transform-origin:bottom;animation:ft .17s steps(3) forwards}.fc .f.b{transform-origin:top;transform:rotateX(90deg);animation:fb .17s .17s steps(3) forwards}
@keyframes ft{to{transform:rotateX(-90deg)}}@keyframes fb{to{transform:rotateX(0)}}
.ap{position:absolute;left:.5em;top:.35em;z-index:4;font:italic .85em ${F.poem};color:#fbf1dc}
.sec{align-self:stretch;display:flex;flex-direction:column;justify-content:flex-end}`
  document.head.append(css)

  const el = document.createElement('div'); el.id = 'gate'
  el.innerHTML = `${GATE.lines.map(() => '<p></p>').slice(0, 2).join('')}<div class="clock"><div class="rim"><div class="date"></div><div class="fc" style="--w:5.6em"></div><div class="fc" style="--w:5.6em"></div><div class="sec"><div class="fc s"></div></div></div></div><p></p><div class="msg"></div>`
  for (let i = 0; i < 40; i++) { const f = document.createElement('div'), s = 1 + Math.random() * 3; f.className = 'snow'; f.style.cssText = `left:${Math.random() * 100}%;width:${s}px;height:${s}px;opacity:${.15 + s / 9};animation-duration:${14 + Math.random() * 18}s;animation-delay:-${Math.random() * 30}s`; el.append(f) }
  document.body.append(el)

  // two lines above the clock, the last one under it
  const ps = el.querySelectorAll('p'), clock = el.querySelector('.clock'), msg = el.querySelector('.msg')
  let t = 600
  GATE.lines.forEach((s, i) => { t = hand(ps[i], s, { delay: t }) + 500 })

  const half = (cls, v) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = `<span><u>${v}</u></span>`; return d }
  const [h, m, s] = el.querySelectorAll('.fc'), ap = document.createElement('b'); ap.className = 'ap'; h.append(ap)
  function set(c, v) {
    const old = c.v; if (old === v) return
    c.v = v
    c.querySelectorAll('div').forEach(d => d.remove())
    if (old === undefined) return c.append(half('t', v), half('b', v))
    c.append(half('t', v), half('b', old), half('t f', old), half('b f', v))
    setTimeout(() => c.v === v && c.replaceChildren(half('t', v), half('b', v), ...(c === h ? [ap] : [])), 380)
  }

  const at = new Date(Q.get('gate') && import.meta.env.DEV ? Date.now() + 1000 * Q.get('gate') : GATE.at).getTime()
  let open = false, done = false
  const two = n => String(n).padStart(2, '0')

    let ac, last
  el.addEventListener('pointerdown', () => { ac ||= new AudioContext(); ac.resume() })
    let echo
  function click() {
    if (!echo) {
      echo = ac.createDelay()
      const back = ac.createGain()
      echo.delayTime.value = .22; back.gain.value = .35
      echo.connect(back).connect(echo); echo.connect(ac.destination)
    }
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime
    o.frequency.value = 1800; g.gain.setValueAtTime(.08, t); g.gain.exponentialRampToValueAtTime(.001, t + .04)
    o.connect(g); g.connect(ac.destination); g.connect(echo); o.start(t); o.stop(t + .05)
  }
  function tick() {
    const d = new Date()
    if (ac?.state === 'running' && d.getSeconds() !== last) { last = d.getSeconds(); click() }
    set(h, two(d.getHours() % 12 || 12)); set(m, two(d.getMinutes())); set(s, two(d.getSeconds()))
    ap.textContent = d.getHours() < 12 ? 'am' : 'pm'
    el.querySelector('.date').innerHTML = `${d.toLocaleString('en', { month: 'short' })}<br>${d.getDate()}`
    if (!open && d.getTime() >= at) { open = true; clock.classList.add('open'); msg.textContent = GATE.open; sfx.bell?.() }
    else if (!open) msg.textContent = GATE.locked
  }
  tick(); const timer = setInterval(tick, 250)
  document.addEventListener('visibilitychange', tick)

  const block = e => e.stopImmediatePropagation()
  addEventListener('keydown', block, true)
  function enter() {
    if (done) return
    done = true; wake(); sfx.rustle(); el.classList.add('dim')
    clearInterval(timer); document.removeEventListener('visibilitychange', tick)
    setTimeout(() => {
      try { sessionStorage.setItem('through', 1); location.reload() }
      catch { el.remove(); css.remove(); removeEventListener('keydown', block, true) } // storage blocked: just lift the door
    }, 900)
  }
  let taps = []
  el.onpointerdown = e => {
    wake()
    if (e.clientX < 72 && e.clientY > innerHeight - 72) {
      taps = [...taps.filter(x => e.timeStamp - x < 2000), e.timeStamp]
      if (taps.length >= 5) enter()
    }
    if (!clock.contains(e.target)) return
    if (open) return enter()
    clock.classList.remove('wob'); clock.offsetWidth; clock.classList.add('wob')
  }
}
