import './gate'
import { film, lens } from './post'
import { quality, view } from './quality'
import { CONTROLS } from './content'
import * as THREE from 'three'
import '@fontsource/im-fell-english/400.css'
import '@fontsource/im-fell-english/400-italic.css'
import '@fontsource/germania-one'
import '@fontsource/pinyon-script'
import '@fontsource/anton'
import '@fontsource/berkshire-swash/400.css'
import '@fontsource/dancing-script/600.css'
import '@fontsource/playfair-display/500-italic.css'
import { BACKS, FLOW, TAB_TITLE } from './content'
import { F, INK, canvas, paper, text, wrap, RED, sprig, grain, rng, sfx, wake, artVersion } from './kit'
import { Book } from './book'
import cover from './pages/cover'
import gazette from './pages/gazette'
import windowPage from './pages/window'
import doors from './pages/doors'
import wish from './pages/wish'
import cocoa from './pages/cocoa'
import ticket from './pages/ticket'
import tree from './pages/tree'
import dolls from './pages/dolls'
import { peek, thief } from './pages/robin'
import { cueSlip } from './slip'
import { back as resumed } from './resume'
import { mark, report, watch, crashed } from './report'

document.title = TAB_TITLE
await Promise.all([`40px ${F.mast}`, `40px ${F.hand}`, `40px ${F.head}`, `40px ${F.body}`, `italic 40px ${F.body}`, `40px ${F.note}`, `italic 500 40px ${F.poem}`, `600 40px ${F.letter}`].map(f => document.fonts.load(f, 'AlicéQ’·')))

// the film pass smooths edges itself, so the screen buffer needs none (?nofx draws straight to it)
const renderer = new THREE.WebGLRenderer({ antialias: new URLSearchParams(location.search).has('nofx'), powerPreference: 'high-performance' })
const shot = film(renderer)
if (import.meta.env.DEV) window.__r = renderer
const pace = quality(renderer); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.body.append(renderer.domElement)
const scene = new THREE.Scene(); scene.background = new THREE.Color('#0b0809')
const camera = new THREE.PerspectiveCamera(30, 1, .1, 60)
scene.add(new THREE.AmbientLight('#aeb6e0', 1.15))
const key = new THREE.DirectionalLight('#ffdcae', 1.75); key.position.set(-2.5, 3, 4.5); key.castShadow = true
Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, far: 14 }); key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0006; key.shadow.normalBias = .015; scene.add(key)
const candle = new THREE.PointLight('#ff9440', 2.6, 8, 1.6); candle.position.set(-.3, 1.9, 1.1); scene.add(candle)

const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }
const mesh = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; scene.add(o); return o }
// desk
{
  const c = canvas(1024, 1024), g = c.getContext('2d'), r = rng(77)
  for (let x = 0; x < 1024; x += 205) { g.fillStyle = `hsl(20,38%,${9 + r() * 5}%)`; g.fillRect(x, 0, 205, 1024); g.fillStyle = '#0008'; g.fillRect(x, 0, 3, 1024) }
  for (let i = 0; i < 1400; i++) { const x = r() * 1024, y = r() * 1024; g.strokeStyle = r() < .6 ? '#0003' : '#c9905a12'; g.lineWidth = 1 + r() * 5; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 9, y + 60, x - 9, y + 130, x + 3, y + 220); g.stroke() }
  grain(g, 1024, 1024, 4, .6)
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3)
  mesh(new THREE.PlaneGeometry(24, 24), new THREE.MeshStandardMaterial({ map: t, roughness: .7 }), 0, 0, -.2)
}
for (const [x, y, rot, s, seed] of [[2.2, 1.45, 2.4, 1.3, 3], [2.15, -1.55, .5, 1.1, 9], [-2.45, -1.2, -.9, 1.5, 14], [-2.35, 1.5, 3.6, 1.1, 22]]) {
  const m = mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshStandardMaterial({ map: tex(sprig(seed)), alphaTest: .4, roughness: .8 }), x, y, -.1); m.rotation.z = rot
}
// page block and back board under the right-hand pages
{
  const c = canvas(64, 64), g = c.getContext('2d'); g.fillStyle = '#d8c9a2'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#8a744f'; for (let y = 0; y < 64; y += 5) g.fillRect(0, y, 64, 1)
  const side = new THREE.MeshStandardMaterial({ map: tex(c) }), top = new THREE.MeshStandardMaterial({ color: '#d8c9a2' })
  const block = mesh(new THREE.BoxGeometry(1.99, .11, 2.98), [side, side, top, top, side, side], .995, 0, -.063); block.rotation.x = Math.PI / 2
  mesh(new THREE.BoxGeometry(2.08, 3.11, .06), new THREE.MeshStandardMaterial({ color: '#43090f', roughness: .8 }), 1.04, 0, -.15)
}

let book
const treePage = tree(), win = windowPage(treePage)
const on = i => () => !!book && book.i === i && !book.turning
const pages = [cover(() => turn(1)), peek(gazette(), on(1), [965, 1180, 1]), treePage, wish(), peek(win, on(4), [90, 1180, -1]), peek(doors(), on(5), [945, 300, 1]), dolls(), cocoa(), thief(ticket(), on(8))]
// tonight's errands, one per page from the tree to the cocoa. A page holds until its errand is done, but never traps her
const tasks = [() => treePage.sent, () => pages[3].done, () => pages[4].done, () => pages[5].done, () => pages[6].done, () => pages[7].done]
let waited = 0
pages.forEach((p, i) => {
  if (i < 1 || i > 7) return
  const task = i === 1 ? () => p.done : tasks[i - 2], draw = p.draw.bind(p)
  Object.defineProperty(p, 'locked', { get: () => !task() && waited < CONTROLS.book.unlockAfter, configurable: true })
  p.draw = g => {
    draw(g)
    if (i < 2) return
    g.save(); g.shadowColor = '#0007'; g.shadowBlur = 10; g.shadowOffsetY = 4; g.fillStyle = '#efe3c6'; g.fillRect(14, 0, 996, 38); g.restore()
    FLOW.errands.forEach((s, k) => {
      const x = 97 + k * 166, ok = tasks[k]()
      text(g, (ok ? '✓ ' : '') + s, x, 27, `${k === i - 2 ? '' : 'italic '}27px ${F.body}`, ok ? RED : k === i - 2 ? INK : '#231a1b80', 'center', 160)
      if (k === i - 2) { g.fillStyle = RED; g.fillRect(x - 46, 34, 92, 3) }
    })
  }
})
// what to do now, shown on the slip above the book. Pages 3-7 hand over to the next one once done
const slip = cueSlip(scene)
const cueOf = i => i > 2 && i < 8 && tasks[i - 2]() ? [FLOW.next[i - 3]] : [].concat(pages[i].cue || '')
let ride = null
const station = pages.at(-1)
// the leap: dive into the last page, then the town stands up
station.depart = async () => {
  view.riding = true
  const arrived = watch(renderer.domElement)
  try {
    mark('1 fetching the train')
    const { startRide } = await import('./ride/ride')
    mark('2 building the town')
    const go = await startRide(renderer)
    mark('7 drawing the first frame')
    let shown = false
    ride = ms => { go(ms); if (!shown) { shown = true; arrived(); closeBook() } }
  } catch (err) { console.error(err); report(String(err?.stack || err).slice(0, 600)) }
}
const backs = pages.map((_, i) => { const c = canvas(), g = c.getContext('2d'); paper(g, i ? '#d9caa4' : '#6d2b2b'); if (BACKS[i]) wrap(g, BACKS[i], 512, 560, 800, 112, `74px ${F.note}`, INK); return tex(c) })
const fronts = pages.map(p => { p.canvas = canvas(); p.ctx = p.canvas.getContext('2d'); return tex(p.canvas) })
book = new Book(scene, pages.map((p, i) => ({ front: fronts[i], back: backs[i], stiff: p.stiff })))
book.i = Math.min(pages.length - 1, +new URLSearchParams(location.search).get('page') || 0)
if (book.i) pages[0].locked = false
// the scrapbook is never seen again once the train is drawing, so hand back its memory (about 250 MB of graphics)
function closeBook() {
  for (const t of [...fronts, ...backs]) { t.dispose(); t.image.width = t.image.height = 0 }
  key.shadow.map?.dispose(); key.shadow.map = null
}
let on_ = -1, state = ''
crashed()
window.__where = () => `book B${book.i + 1} (?page=${book.i})` // for the notes tool (public/notes.js)
const Q = new URLSearchParams(location.search)
if (Q.has('ride') || Q.has('finale') || Q.has('tour') || Q.has('shop') || Q.has('flight') || Q.has('museum') || Q.has('hall') || Q.has('parchments') || Q.has('gather') || Q.has('letter') || sessionStorage.getItem('again') || resumed) setTimeout(() => sessionStorage.removeItem('again'), 200), setTimeout(() => station.depart(), 100) // dev: ?tour  ?ride=0.5  ?finale=seconds-after-the-flight  ?tree=seconds-after-peak

function turn(dir) {
  if (book.turning) return
  const k = dir > 0 ? book.i : book.i - 1
  if (k < (dir > 0 ? 0 : 1) || k > pages.length - 2) return
  book.start(k); book.grab = -.6; book.settle(dir > 0 ? 1 : 0); sfx.rustle(); idle = 0
}

const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -.03), hit = new THREE.Vector3(), ndc = new THREE.Vector2()
function at(e) { ray.setFromCamera(ndc.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera); ray.ray.intersectPlane(plane, hit); return [hit.x / 2 * 1024, (1.5 - hit.y) / 3 * 1536] }
let drag = null, idle = 0
const el = renderer.domElement
el.onpointerdown = e => {
  wake(); idle = 0; spread = 0
  if (book.turning) return
  el.setPointerCapture(e.pointerId)
  const p = pages[book.i], [x, y] = at(e), on = x > 0 && x < 1024 && y > 0 && y < 1536
  if (on && p.down(x, y)) { drag = { page: p }; return }
  drag = { x: e.clientX, t: performance.now(), grab: y < 768 ? 1 : -1, px: x }
}
el.onpointermove = e => {
  if (!drag) return
  idle = 0
  if (drag.page) return drag.page.move?.(...at(e))
  const d = (drag.x - e.clientX) / Math.min(innerWidth * .9, innerHeight * .75)
  if (!book.turning) {
    if (d > .03 && book.i < pages.length - 1 && !pages[book.i].locked) book.start(book.i)
    else if (d < -.03 && book.i > 1) book.start(book.i - 1)
    else return
    drag.dir = d > 0 ? 1 : -1; book.grab = drag.grab; sfx.rustle()
  }
  book.turning.p = Math.max(0, Math.min(1, drag.dir > 0 ? d : 1 + d))
}
el.onpointerup = el.onpointercancel = e => {
  if (drag?.page) drag.page.up?.()
  else if (drag && book.turning && drag.dir) { const fast = Math.abs(e.clientX - drag.x) / (performance.now() - drag.t) > .5; const far = drag.dir > 0 ? book.turning.p > .3 : book.turning.p < .7; book.settle((fast || far) === (drag.dir > 0) ? 1 : 0) }
  else if (drag && !book.turning && Math.abs(e.clientX - drag.x) < 10) { if (drag.px > 870 && drag.px < 1060 && !pages[book.i].locked) turn(1) } // tap the outer edge
  drag = null
}
addEventListener('keydown', e => { if (e.key === 'ArrowRight' && !pages[book.i].locked) turn(1); if (e.key === 'ArrowLeft') turn(-1) })

let mx = 0, my = 0
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5 } })
// phone: a turned page first shows the whole spread, then the camera leans into the live page
const cam = { x: 1, d: 8 }, LOOK = .3
let spread = 0
function fit(dt) {
  const open = book.i > 0 || (book.turning?.p > .3), tall = camera.aspect < .95, t = Math.tan(camera.fov * Math.PI / 360)
  const wide = tall && open && (spread > 0 || !!book.turning)
  const x = !open ? 1 : !tall ? 0 : wide ? 0 : .87, hw = !open ? 1.045 : !tall ? 2.15 : wide ? 2.12 : 1.16
  const d = Math.max(1.88 / t, hw / (t * camera.aspect))
  const k = dt ? 1 - Math.exp(-dt * 2.8) : 1; cam.x += (x - cam.x) * k; cam.d += (d - cam.d) * k
  return tall ? cam.d * t * camera.aspect / 1.16 : .85 // slip size: the same on screen at any phone distance
}
const resize = () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); fit(0) }
addEventListener('resize', resize); resize()

let last = performance.now(), seen = -1
renderer.setAnimationLoop(ms => {
  pace(ms)
  if (ride) return ride(ms)
  const dt = Math.min((ms - last) / 1000, .05), t = ms / 1000; last = ms; idle += dt
  if (seen !== artVersion) { seen = artVersion; pages.forEach(p => p.dirty = true) }
  if (on_ !== book.i) { on_ = book.i; waited = 0; spread = on_ ? 1.3 : 0; pages[on_].dirty = true }
  waited += dt; spread -= dt
  const now = tasks.map(f => f() ? 1 : 0).join('')
  if (now !== state) { state = now; pages.forEach(p => p.dirty = true) }
  pages.forEach((p, i) => {
    if (Math.abs(i - book.i) > 1) return
    p.tick?.()
    if (p.dirty) { p.dirty = false; p.draw(p.ctx); fronts[i].needsUpdate = true }
  })
  const p = pages[book.i], hint = book.i < pages.length - 1 && !p.locked && !drag && idle > (p.done ? 2 : 9) // the corner lifts: "turn me"
  book.update(dt, hint ? .022 + .012 * Math.sin(t * 2.4) : 0)
  candle.intensity = 2.6 + Math.sin(t * 11) * .25 + Math.sin(t * 27) * .15
  const size = fit(dt)
  slip(t, book.turning ? [] : cueOf(book.i), cam.x, Math.min(size, 1.85))
  camera.position.set(cam.x + mx * .25 + Math.sin(t * .27) * .015, LOOK - cam.d * .13 - my * .25, cam.d); camera.lookAt(cam.x, LOOK, 0)
  lens.focus = camera.position.z; lens.dof = .6; lens.fog = 0; lens.subject = null; lens.dolls = []; lens.move = .25; lens.dolly = 0
  shot(scene, camera, candle.position, null, .25) // faint in the book, so the slip stays crisp
})
