// the town clock: folded paper like the houses, painted after art/landmarks_3. Act 1 rings it (flight.js)
import * as THREE from 'three'
import { canvas, rng } from '../kit'
import { radial } from './world'
import { TOWER, TALL, EXT as E } from './path'

const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t }
const paint = (w, h, draw) => { const c = canvas(w, h); draw(c.getContext('2d'), w, h); return tex(c) }
const CREAM = '#cfc3a6', SNOW = '#cdd8ee'

function bricks(g, w, h, r) {
  g.fillStyle = '#241820'; g.fillRect(0, 0, w, h)
  for (let y = 0; y < h; y += 14) for (let x = (y / 14 % 2) * -16; x < w; x += 32) { g.fillStyle = ['#6e3a36', '#5d3134', '#7b4a3c', '#54303a'][Math.floor(r() * 4)]; g.fillRect(x + 1, y + 1, 30, 12) }
  for (let i = 0; i < 1400; i++) { g.fillStyle = r() < .5 ? '#0003' : '#e8dcbc14'; g.fillRect(r() * w, r() * h, 2 + r() * 7, 2) }
  for (const x of [0, w - 30]) for (let y = 0; y < h; y += 34) { g.fillStyle = '#8f8378'; g.fillRect(x + (x ? (y / 34 % 2) * 8 : 0), y + 2, 30 - (y / 34 % 2) * 8, 29) } // quoins
  g.fillStyle = CREAM; g.fillRect(0, 0, 7, h); g.fillRect(w - 7, 0, 7, h) // die-cut edges
}
// a pointed gothic opening
const arch = (g, x, y, w, h) => { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w * .7); g.quadraticCurveTo(x, y + w * .1, x + w / 2, y); g.quadraticCurveTo(x + w, y + w * .1, x + w, y + w * .7); g.lineTo(x + w, y + h); g.closePath() }
function lancet(g, x, y, w, h, lit) {
  arch(g, x - 9, y - 11, w + 18, h + 18); g.fillStyle = '#a89c88'; g.fill()
  arch(g, x, y, w, h); if (lit) { const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, '#ffdc8a'); q.addColorStop(1, '#d8741f'); g.fillStyle = q } else g.fillStyle = '#191426'; g.fill()
  g.strokeStyle = '#3a2a24'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); for (let i = y + h * .35; i < y + h; i += h * .2) { g.moveTo(x, i); g.lineTo(x + w, i) } g.stroke()
  g.fillStyle = SNOW; g.fillRect(x - 12, y + h + 5, w + 24, 8)
}

export function clockTower(scene) {
  const r = rng(12), group = new THREE.Group(); group.position.set(TOWER[0], 0, TOWER[1]); scene.add(group); group.scale.setScalar(TALL)
  const SHADE = ['#ffffff', '#b4b0c8', '#8985a6', '#cfc8d8'] // +z, +x, -z, -x: one key light
  const mat = (map, k, extra) => new THREE.MeshBasicMaterial({ map, color: SHADE[k], alphaTest: .5, side: THREE.DoubleSide, ...extra })
  const plane = (w, h, m, k, out, y, parent = group) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m), a = k * Math.PI / 2; p.position.set(Math.sin(a) * out, y, Math.cos(a) * out); p.rotation.y = a; parent.add(p); return p }
  const walls = (w, y0, h, map) => { for (let k = 0; k < 4; k++) plane(w, h, mat(map, k), k, w / 2, y0 + h / 2) }
  const lamps = [] // window panes that come up when the bell strikes
  const panes = (w, y0, h, draw) => { const map = paint(256, Math.round(256 * h / w), draw); for (let k = 0; k < 4; k++) lamps.push(plane(w, h, mat(map, 0, { transparent: true, alphaTest: .05, depthWrite: false }), k, w / 2 + .04, y0 + h / 2).material) }

  const wall = (w, h, more) => paint(256, Math.round(256 * h / w), (g, W, H) => { bricks(g, W, H, r); more?.(g, W, H) })
  walls(6.6, 0, 3.6, wall(6.6, 3.6, (g, W, H) => { lancet(g, W / 2 - 34, H - 106, 68, 106); for (const x of [40, W - 78]) lancet(g, x, H - 92, 38, 62) }))
  walls(5.2, 3.6, 7.6 + E, wall(5.2, 7.6 + E, (g, W, H) => { for (const x of [68, 150]) for (let y = 60; y + 130 < H; y += 160) lancet(g, x, y, 38, 90); g.fillStyle = '#8f8378'; g.fillRect(0, 180, W, 10) }))
  panes(6.6, 0, 3.6, (g, W, H) => { for (const x of [40, W - 78]) lancet(g, x, H - 92, 38, 62, true) })
  panes(5.2, 3.6, 7.6 + E, (g, W, H) => { for (const x of [68, 150]) for (let y = 60; y + 130 < H; y += 160) lancet(g, x, y, 38, 90, true) })
  walls(5.8, 11.2 + E, 5.8, wall(5.8, 5.8))

  // ledges: stone slabs with snow lying on them and dripping over
  const stone = paint(128, 32, g => { g.fillStyle = '#9a8e82'; g.fillRect(0, 0, 128, 32); g.fillStyle = SNOW; g.fillRect(0, 0, 128, 7); g.fillStyle = '#0005'; g.fillRect(0, 25, 128, 7) })
  const drip = paint(256, 48, g => { g.fillStyle = SNOW; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 0); for (let x = 256; x > 0; x -= 21) g.quadraticCurveTo(x - 10, 14 + r() * 34, x - 21, 8); g.fill() })
  for (const [w, y] of [[7.2, 3.6], [6.4, 11.2 + E], [6.8, 17 + E], [5.6, 21.2 + E]]) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w, .34, w), new THREE.MeshBasicMaterial({ map: stone })); slab.position.y = y; group.add(slab)
    for (let k = 0; k < 4; k++) plane(w, .55, mat(drip, k, { transparent: true }), k, w / 2 + .03, y - .42)
  }
  // corner buttresses, each with a little spire
  const slate = paint(256, 256, g => { g.fillStyle = '#2b3048'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#0008'; g.lineWidth = 3; for (let y = 10; y < 256; y += 22) for (let x = (y / 22 % 2) * 12; x < 270; x += 24) { g.beginPath(); g.arc(x, y, 12, 0, Math.PI); g.stroke() }
    g.fillStyle = SNOW; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 0); for (let x = 256; x >= 0; x -= 32) g.quadraticCurveTo(x + 16, 90 + r() * 90, x, 56 + r() * 40); g.fill() })
  const spire = (x, z, rad, h, y) => { const m = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 4, 1, true, Math.PI / 4), new THREE.MeshBasicMaterial({ map: slate })); m.position.set(x, y + h / 2, z); group.add(m) }
  const post = wall(1, 6)
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    for (const [at, y0, h] of [[2.75, 3.6, 7.6 + E], [2.95, 11.2 + E, 7]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(.8, h, .8), new THREE.MeshBasicMaterial({ map: post, color: x > 0 ? '#c8c2d8' : '#a49fba' })); m.position.set(x * at, y0 + h / 2, z * at); group.add(m) }
    spire(x * 2.95, z * 2.95, .75, 2.4, 18.2 + E)
  }

  // the belfry: open arches, the bell hanging inside
  const open = paint(256, 226, (g, W, H) => { bricks(g, W, H, r); g.globalCompositeOperation = 'destination-out'; for (const x of [34, 138]) { arch(g, x, 26, 84, H - 40); g.fill() } g.globalCompositeOperation = 'source-over'; g.strokeStyle = CREAM; g.lineWidth = 7; for (const x of [34, 138]) { arch(g, x, 26, 84, H - 40); g.stroke() } })
  walls(4.6, 17 + E, 4.2, open)
  const bellMap = paint(256, 256, g => {
    g.fillStyle = '#4a2f1c'; g.fillRect(118, 0, 20, 50)
    const q = g.createLinearGradient(40, 0, 216, 0); q.addColorStop(0, '#7a5420'); q.addColorStop(.35, '#ffe39a'); q.addColorStop(.7, '#b88732'); q.addColorStop(1, '#5c3d16')
    g.fillStyle = q; g.strokeStyle = CREAM; g.lineWidth = 7; g.beginPath(); g.moveTo(84, 60); g.quadraticCurveTo(128, 20, 172, 60); g.quadraticCurveTo(180, 170, 230, 214); g.lineTo(26, 214); g.quadraticCurveTo(76, 170, 84, 60); g.fill(); g.stroke()
    g.fillStyle = '#6b4a1c'; g.beginPath(); g.arc(128, 232, 20, 0, 7); g.fill(); g.fillRect(40, 188, 176, 8) })
  const bell = new THREE.Group(); bell.position.y = 20.7 + E; group.add(bell)
  for (const a of [0, Math.PI / 2]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 2.9), mat(bellMap, 0, { fog: false })); m.position.y = -1.45; const t = new THREE.Group(); t.rotation.y = a; t.add(m); bell.add(t) }
  spire(0, 0, 3.7, 7, 21.3 + E)
  const star = paint(128, 128, g => { g.fillStyle = '#e8c060'; g.strokeStyle = CREAM; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, d = i % 2 ? 18 : i % 4 ? 36 : 60; g.lineTo(64 + Math.sin(a) * d, 64 - Math.cos(a) * d) } g.closePath(); g.fill(); g.stroke() })
  for (const k of [0, 1]) plane(2, 2, mat(star, 0), k, 0, 29 + E)

  // four faces, and hands that reach twelve as it strikes
  const dial = paint(256, 256, g => {
    const disc = (d, c) => { g.fillStyle = c; g.beginPath(); g.arc(128, 128, d, 0, 7); g.fill() }
    disc(127, CREAM); disc(119, '#4a3428'); disc(106, '#f6e3ae')
    g.fillStyle = '#3a241c'; g.font = '22px "IM Fell English", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
    'XII I II III IV V VI VII VIII IX X XI'.split(' ').forEach((n, i) => { const a = i / 12 * 6.283; g.save(); g.translate(128 + Math.sin(a) * 86, 128 - Math.cos(a) * 86); g.rotate(a); g.fillText(n, 0, 0); g.restore() })
    g.lineWidth = 3; g.strokeStyle = '#3a241c'; for (const d of [100, 70]) { g.beginPath(); g.arc(128, 128, d, 0, 7); g.stroke() } })
  const gable = paint(256, 128, (g, W, H) => { g.fillStyle = '#5d3134'; g.strokeStyle = SNOW; g.lineWidth = 16; g.beginPath(); g.moveTo(10, H); g.lineTo(W / 2, 14); g.lineTo(W - 10, H); g.fill(); g.stroke(); g.fillStyle = '#e8c060'; g.beginPath(); g.arc(W / 2, 80, 14, 0, 7); g.fill() })
  const hands = [], ink = new THREE.MeshBasicMaterial({ color: '#2a1710', side: THREE.DoubleSide }), faces = []
  for (let k = 0; k < 4; k++) {
    faces.push(plane(4.3, 4.3, new THREE.MeshBasicMaterial({ map: dial, color: '#c9bfae', alphaTest: .5 }), k, 3.02, 14.2 + E).material)
    plane(5, 2.2, mat(gable, k, { transparent: true }), k, 3.45, 18.1 + E)
    for (const [long, wide] of [[1.15, .22], [1.7, .14]]) { const pivot = plane(.01, .01, ink, k, 3.08 + hands.length % 2 * .02, 14.2 + E), m = new THREE.Mesh(new THREE.PlaneGeometry(wide, long), ink); m.position.y = long / 2 - .15; const turn = new THREE.Group(); turn.add(m); pivot.add(turn); hands.push(turn) }
  }
  const glow = (color, size, y, o) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial(color), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: o })); s.scale.setScalar(size); s.position.y = y; group.add(s); return s }
  const flash = glow('255,200,90', 18, 19 + E, 0)
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: radial('255,170,70'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .3 })); pool.position.y = .25; group.add(pool)

  return {
    // t: seconds in the act; strikes: when it tolls
    update(t, strikes) {
      const T = strikes[0], wait = Math.max(0, T - t), tick = Math.floor(wait * 2) / 2 // the minute hand ticks up to twelve
      hands.forEach((h, i) => h.rotation.z = i % 2 ? tick * .11 : tick * .009)
      let swing = 0, hit = 0
      for (const s of strikes) { const a = t - s + .25; if (a > 0) { swing += .55 * Math.sin(a * 6.283 / 1.23) * Math.exp(-a * .7); if (a > .25) hit += Math.exp(-(a - .25) * 2.2) } }
      bell.rotation.z = Math.round(swing * 30) / 30
      const up = Math.min(1, Math.max(0, (t - T) / 1.6))
      for (const m of lamps) m.opacity = up
      for (const m of faces) m.color.set('#c9bfae').lerp(new THREE.Color('#ffffff'), Math.min(1, hit))
      flash.material.opacity = Math.min(.7, hit * .6); pool.material.opacity = .15 + .3 * up
    },
  }
}
