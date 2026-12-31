// Note 50 / K10: a silver compact from the early 2000s. It rises lens first, turns round, she switches it on and
// clicks through the photos on its screen. Words and photos: CAMERA.
import { CAMERA } from '../content'
import { F, sfx, buzz } from '../kit'

const METAL = 'var(--grain),linear-gradient(105deg,#0000 0 38%,#fff5 47%,#0000 57%),repeating-linear-gradient(90deg,#fff1 0 1px,#0000 1px 3px),linear-gradient(175deg,#f4f4f2,#c9cbcc 30%,#a9acb0 68%,#80848a)'
const KNOB = 'radial-gradient(circle at 35% 28%,#fff,#d3d5d6 38%,#8f9398 80%,#6c7076)'
const CSS = `.cm{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;perspective:1300px;transition:opacity .8s}
.cm-line{position:absolute;left:8vw;right:8vw;top:30%;text-align:center;color:#ffd57e;font:clamp(32px,9vw,52px)/1.25 ${F.note};-webkit-text-stroke:4px #140b06e0;paint-order:stroke fill;text-shadow:0 2px 8px #000,0 0 26px #000;opacity:0;transition:opacity .9s,transform 1.4s}
.cm-lift{position:relative;width:min(86vw,560px,100vh);perspective:1100px;transition:transform 1.5s cubic-bezier(.2,.8,.25,1),opacity .8s}
.cm.under .cm-lift{transform:translateY(80vh) rotate(-9deg);opacity:0}.cm.away .cm-lift{transform:translateY(60vh) rotate(10deg) scale(.5);opacity:0}
.cm-body{position:relative;width:100%;aspect-ratio:10/6.6;transform-style:preserve-3d;transform:rotateX(9deg) rotateY(-16deg);transition:transform 2.3s cubic-bezier(.45,.05,.25,1);animation:cm-float 4.8s ease-in-out infinite alternate}
.cm.front .cm-body{transform:rotateX(7deg) rotateY(-200deg)}
.cm-face{position:absolute;inset:0;border-radius:9% / 13.6%;background:${METAL};backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:inset 0 2px 1px #fff,inset 0 -5px 6px #0004,inset 3px 0 3px #fff8,inset 0 0 18px #0003;transform:translateZ(calc(var(--d)/2))}
.cm-wall{position:absolute;left:50%;top:50%}
.cm-face.lens{transform:rotateY(180deg) translateZ(calc(var(--d)/2));transform-style:preserve-3d}
.cm-face.lens>*{backface-visibility:hidden;-webkit-backface-visibility:hidden}
.cm-ring{left:39%;top:14%;width:47%;aspect-ratio:1;border-radius:50%;background:conic-gradient(from 20deg,#eee,#7d8085,#d8d9db,#5d6065,#f4f4f4,#8b8e93,#cfd1d3,#eee);box-shadow:inset 0 0 0 1px #0005}
.cm-ring.base{box-shadow:0 0 16px 9px #0007}
.cm-face b,.cm-face span,.cm-face em{position:absolute;display:block;font-style:normal}
.cm-glass{left:39%;top:14%;width:47%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 36% 33%,#fff9 0 3%,#0000 8%),radial-gradient(circle,#05070d 0 17%,#24476e 21%,#070a12 27%,#1b1c1f 33%,#4a4c50 34% 37%,#17181a 38% 43%,#e9eaeb 45%,#8d9095 52%,#d9dadc 58%,#7b7e83 63%,#eee 66%,#999da2 70%);box-shadow:inset 0 3px 5px #fffa,inset 0 -6px 9px #0008;transform:translateZ(calc(var(--d)*.55)) scale(.88)}
.cm-flash{left:9%;top:13%;width:19%;height:13%;border-radius:12%;background:repeating-linear-gradient(90deg,#fff 0 2px,#b9c7d6 2px 5px);box-shadow:0 0 0 3px #7b7f85,inset 0 0 8px #fff}
.cm-grip{left:6%;top:40%;width:22%;height:48%;border-radius:18px;background:repeating-linear-gradient(0deg,#0000 0 6px,#0000002e 6px 8px),linear-gradient(90deg,#9b9ea3,#d9dbdd,#8b8e93);box-shadow:inset 0 1px 3px #0006}
.cm-name{color:#4b4e53;font:600 clamp(11px,3vw,17px)/1 Georgia,serif;letter-spacing:.28em}
.cm-screen{position:absolute;left:4.5%;top:15%;width:68%;height:78%;overflow:hidden;border-radius:6px;border:7px solid #0d0d0f;background:radial-gradient(circle at 30% 25%,#23262b,#050506 70%);box-shadow:0 0 0 2px #e8e9ea,0 0 0 4px #85888d,0 0 14px 6px #0005}
.cm-pic{position:absolute;inset:0;transform:scaleY(0);filter:brightness(4)}
.cm.on .cm-pic{transform:none;filter:none;transition:transform .45s cubic-bezier(.2,.9,.3,1) .1s,filter .9s .35s}
.cm-screen img{display:block;width:100%;height:100%;object-fit:cover;filter:sepia(.38) contrast(1.08) saturate(.85) brightness(1.02);transition:transform .32s ease}
.cm-screen i{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(#0000 0 2px,#0002 2px 3px),radial-gradient(ellipse at center,#0000 55%,#1a0d05aa),linear-gradient(115deg,#fff2 0 22%,#0000 38%);box-shadow:inset 0 7px 14px #000b,inset 0 0 22px #000a}
.cm-cap{position:absolute;left:4%;right:4%;bottom:4%;text-align:center;color:#ffb65c;font:clamp(17px,4.6vw,25px)/1.25 ${F.note};text-shadow:0 0 6px #ff7a0099,0 1px 2px #000,0 0 10px #000}
.cm-no{position:absolute;right:4%;top:4%;color:#ffb65c;font:13px monospace;text-shadow:0 1px 2px #000}
.cm button{pointer-events:auto;cursor:pointer;border:0;padding:0;-webkit-tap-highlight-color:transparent}
.cm-eye{right:36%;top:3.5%;width:9%;height:8%;border-radius:4px;background:radial-gradient(circle at 40% 40%,#4d6a86,#0b0d12 70%);box-shadow:0 0 0 3px #777b81}
.cm-next{position:absolute;right:3.5%;top:36%;width:20.5%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,#0000 0 40%,#6c7076 42%,#0000 45%),${KNOB};box-shadow:0 0 0 2px #6d7177,0 0 0 6px #0000001f,0 5px 12px 5px #0006,inset 0 -4px 7px #0005}
.cm-next::after{content:'▶';position:absolute;inset:29%;border-radius:50%;background:${KNOB};box-shadow:0 2px 4px #0008;display:flex;align-items:center;justify-content:center;color:#4b4e53;font-size:clamp(11px,3vw,18px)}
.cm-next:active::after{transform:translateY(2px);box-shadow:none}
.cm.on .cm-next::after{animation:cm-go 1.6s ease-in-out infinite}
.cm-dot{width:6.5%;aspect-ratio:1;border-radius:50%;background:${KNOB};box-shadow:0 0 0 3px #0000001f,0 3px 8px 2px #0007,inset 0 -2px 3px #0004}
.cm-holes{right:6%;top:15%;width:12%;height:14%;background:radial-gradient(circle,#44474c 0 1.6px,#0000 2.2px) 0 0/8px 8px}
.cm-led{right:28%;top:5.5%;width:2.6%;aspect-ratio:1;border-radius:50%;background:#3b4a3d;transition:background .2s,box-shadow .2s}
.cm.on .cm-led{background:#8dff9a;box-shadow:0 0 9px 3px #4dff6a99}
.cm-power{position:absolute;right:11%;top:-13%;width:19%;height:17%;background:none;transform:translateZ(calc(var(--d)*.2))}
.cm-power::after{content:'⏻';position:absolute;left:8%;right:8%;bottom:8%;height:62%;border-radius:12px 12px 3px 3px;background:${KNOB};box-shadow:0 0 0 2px #5d6066;color:#2f3338;font:700 17px/1.5 system-ui,sans-serif;text-align:center}
.cm-power:active::after{height:40%}
.cm.wake .cm-power::after{animation:cm-go 1.3s ease-in-out infinite;box-shadow:0 0 0 2px #5d6066,0 0 22px 6px #ffd98a}
.cm.front .cm-power,.cm.front .cm-next{pointer-events:none}
.cm-floor{position:absolute;left:-4%;right:-4%;bottom:-13%;height:24%;border-radius:50%;background:radial-gradient(closest-side,#000d,#0008 45%,#0000 70%),radial-gradient(closest-side,#ffb4553d,#0000)}
.cm-dust{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
@keyframes cm-float{from{rotate:0 1 0 -5deg;translate:0 -3px}to{rotate:0 1 0 6deg;translate:0 4px}}
@keyframes cm-go{50%{filter:brightness(1.3)}}
.cm-charm{position:absolute;left:6%;top:92%;width:2px;height:26%;background:repeating-linear-gradient(#f6e7d2 0 7px,#c9b08a 7px 9px,#0000 9px 10px);transform-origin:top;animation:cm-sway 2.6s ease-in-out infinite alternate;transform:rotate(12deg)}
.cm-charm::after{content:'★';position:absolute;left:-15px;top:96%;color:#e8ebee;font-size:34px;text-shadow:0 0 2px #555,0 3px 4px #000a}
@keyframes cm-sway{from{transform:rotate(7deg)}to{transform:rotate(17deg)}}
.cm-hint{color:#f8e8c2;font:20px ${F.note};text-shadow:0 2px 8px #000;min-height:1.4em;text-align:center;padding:0 16px}
.cm-skip{background:none;color:#f8e8c2aa;font:16px ${F.note};padding:10px 16px!important;text-decoration:underline}
.cm.under .cm-hint,.cm.under .cm-skip,.cm.front .cm-hint,.cm.front .cm-skip{opacity:0}.cm-hint,.cm-skip{transition:opacity .6s}`

// the body's thickness: thin metal strips that follow the rounded outline, each lit by the way it faces
function shell(body) {
  const W = body.offsetWidth, H = body.offsetHeight, R = W * .09, D = W * .14, pts = []
  if (!W) return
  body.style.setProperty('--d', D + 'px')
  for (const [cx, cy, from] of [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]])
    for (let i = 0; i <= 7; i++) { const a = (from + i * 90 / 7) * Math.PI / 180; pts.push([cx * (W / 2 - R) + Math.cos(a) * R, cy * (H / 2 - R) + Math.sin(a) * R]) }
  body.querySelectorAll('.cm-wall').forEach(w => w.remove())
  pts.forEach(([x0, y0], i) => {
    const [x1, y1] = pts[(i + 1) % pts.length], len = Math.hypot(x1 - x0, y1 - y0) + 1.2, a = Math.atan2(y1 - y0, x1 - x0)
    const v = Math.round(148 + 80 * (-.45 * Math.sin(a) + .9 * Math.cos(a))), c = k => `rgb(${v + k},${v + k + 2},${v + k + 5})`
    const w = document.createElement('i'); w.className = 'cm-wall'
    w.style.cssText = `width:${len}px;height:${D}px;margin:${-D / 2}px 0 0 ${-len / 2}px;transform:translate3d(${(x0 + x1) / 2}px,${(y0 + y1) / 2}px,0) rotateZ(${a}rad) rotateX(90deg);background:linear-gradient(${c(8)},${c(34)} 7%,${c(12)} 30%,${c(0)} 49%,${c(-22)} 50%,${c(6)} 52%,${c(-6)} 80%,${c(28)} 93%,${c(-6)})`
    body.appendChild(w)
  })
}

// fine grain in the metal
function grain() {
  const c = document.createElement('canvas'); c.width = c.height = 128
  const g = c.getContext('2d')
  for (let i = 0; i < 700; i++) { g.fillStyle = Math.random() < .5 ? '#ffffff24' : '#00000014'; g.fillRect(Math.random() * 128, Math.random() * 128, 8 + Math.random() * 28, .6) }
  return c.toDataURL()
}

// gold dust in the lamplight (near motes are big and soft), and a puff of sparks when she presses something
function dust(root) {
  const c = document.createElement('canvas'); c.className = 'cm-dust'; root.appendChild(c)
  const g = c.getContext('2d'), k = Math.min(devicePixelRatio || 1, 1.5), dot = document.createElement('canvas'); dot.width = dot.height = 32
  const d = dot.getContext('2d'), r = d.createRadialGradient(16, 16, 0, 16, 16, 16)
  r.addColorStop(0, '#fff6d8'); r.addColorStop(.3, '#ffd57ecc'); r.addColorStop(1, '#ffb45500'); d.fillStyle = r; d.fillRect(0, 0, 32, 32)
  const motes = Array.from({ length: 80 }, (_, i) => ({ x: Math.random(), y: Math.random(), z: Math.random(), p: Math.random() * 7, big: i < 6 })), sparks = []
  let raf, last = 0
  const tick = ms => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min(.05, (ms - last) / 1000), t = ms / 1000; last = ms
    const W = Math.round(root.clientWidth * k), H = Math.round(root.clientHeight * k)
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H }
    g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'
    const put = (x, y, s, a) => { g.globalAlpha = a; g.drawImage(dot, x - s / 2, y - s / 2, s, s) }
    for (const m of motes) {
      m.y -= dt * (.006 + m.z * .02); if (m.y < -.05) { m.y = 1.05; m.x = Math.random() }
      put((m.x + Math.sin(t * .4 + m.p) * .025) * W, m.y * H, (m.big ? 34 + m.z * 26 : 3 + m.z * 8) * k, m.big ? .12 : (.25 + .55 * m.z) * (.6 + .4 * Math.sin(t * 2 + m.p)))
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]; s.life -= dt; if (s.life <= 0) { sparks.splice(i, 1); continue }
      s.vy += dt * 110 * k; s.x += s.vx * dt; s.y += s.vy * dt; put(s.x, s.y, s.s * s.life, Math.min(1, s.life))
    }
  }
  raf = requestAnimationFrame(tick)
  const stop = () => cancelAnimationFrame(raf)
  stop.burst = (from, n) => {
    const b = from.getBoundingClientRect(), o = root.getBoundingClientRect()
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = (60 + Math.random() * 190) * k; sparks.push({ x: (b.left - o.left + b.width / 2) * k, y: (b.top - o.top + b.height / 2) * k, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60 * k, life: .6 + Math.random() * .8, s: (6 + Math.random() * 9) * k }) }
  }
  return stop
}

export function camera(veil, done) {
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style)
  const el = (cls, to, tag = 'div', text) => { const d = document.createElement(tag); d.className = cls; if (text) d.textContent = text; to.appendChild(d); return d }
  const root = el('cm under front', veil), line = el('cm-line', root, 'div', CAMERA.before), lift = el('cm-lift', root), floor = el('cm-floor', lift), body = el('cm-body', lift)
  const power = el('cm-power', body, 'button'); power.setAttribute('aria-label', 'power')
  // the lens side, which she sees first
  const lens = el('cm-face lens', body); for (let i = 0; i <= 8; i++) { const r = el('cm-ring' + (i ? '' : ' base'), lens, 'b'); r.style.transform = `translateZ(calc(var(--d) * ${i * .065})) scale(${i < 6 ? 1.04 : .9})` }
  el('cm-glass', lens, 'b'); el('cm-flash', lens, 'b'); el('cm-grip', lens, 'b'); el('cm-charm', lens, 'b')
  const name = el('cm-name', lens, 'span', 'NOËL · 7.2'); name.style.cssText = 'left:40%;bottom:6%'
  // the screen side
  const back = el('cm-face', body), screen = el('cm-screen', back), pic = el('cm-pic', screen), img = el('', pic, 'img'); el('', pic, 'i')
  const cap = el('cm-cap', pic), no = el('cm-no', pic)
  el('cm-eye', back, 'b'); el('cm-led', back, 'b'); el('cm-holes', back, 'b')
  for (const [r, t] of [[16, 76], [6, 76]]) { const d = el('cm-dot', back, 'b'); d.style.cssText = `right:${r}%;top:${t}%` }
  const own = el('cm-name', back, 'span', 'NOËL'); own.style.cssText = 'left:5%;top:4.5%'
  const next_ = el('cm-next', back, 'button'); next_.setAttribute('aria-label', 'next photo')
  const hint = el('cm-hint', root), skip = el('cm-skip', root, 'button', CAMERA.skip)
  const stopDust = dust(root)
  root.style.setProperty('--grain', `url(${grain()})`)
  const fit = () => shell(body)
  fit(); addEventListener('resize', fit)
  const list = CAMERA.photos
  let at = 0, busy = false, gone = false, on = false, idle = 0
  const timers = [], after = (s, f) => timers.push(setTimeout(f, s * 1000))
  const wait = () => { clearTimeout(idle); idle = setTimeout(next, 14000) } // if she waits, it moves on
  const put = () => { img.src = list[at].src; cap.textContent = list[at].caption; no.textContent = `${at + 1}/${list.length}` }
  function close() {
    if (gone) return; gone = true; clearTimeout(idle); timers.forEach(clearTimeout); root.classList.add('away'); root.style.opacity = 0; sfx.wipe()
    setTimeout(() => { stopDust(); removeEventListener('resize', fit); img.removeAttribute('src'); root.remove(); style.remove(); done() }, 1200)
  }
  function wake() {
    if (on || gone || root.classList.contains('front')) return
    on = true; root.classList.remove('wake'); root.classList.add('on'); sfx.click(); after(.35, sfx.chime); stopDust.burst(screen, 45); buzz(25); hint.textContent = CAMERA.hint; wait()
  }
  function next() {
    if (gone) return
    if (!on) return wake()
    if (busy) return
    if (at >= list.length - 1) return close()
    busy = true; sfx.click(); buzz(15); stopDust.burst(next_, 10); img.style.transform = 'translateX(-100%)'; cap.textContent = ''
    setTimeout(() => {
      at++; img.style.transition = 'none'; img.style.transform = 'translateX(100%)'; put()
      img.decode().catch(() => {}).then(() => { void img.offsetWidth; img.style.transition = ''; img.style.transform = ''; busy = false; if (at === list.length - 1) hint.textContent = CAMERA.last; wait() })
    }, 340)
  }
  put()
  // the line, then it rises with its lens to her, turns round, and waits to be switched on
  after(.1, () => line.style.opacity = 1)
  after(2.6, () => { line.style.opacity = 0; line.style.transform = 'translateY(-40px)' })
  after(3, () => { root.classList.remove('under'); sfx.rustle() })
  after(5.4, () => { root.classList.remove('front'); sfx.wipe() })
  after(7, () => { root.classList.add('wake'); hint.textContent = CAMERA.power })
  after(19, wake)
  power.onclick = next; next_.onclick = next; screen.onclick = next
  skip.onclick = close
  root.onpointerdown = root.onpointerup = e => e.stopPropagation()
}
