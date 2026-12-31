import { CONTROLS } from '../content'
// the Museum of Small Days: a wine-red hall that follows the line. Gramophone corner, needle, then a slow gliding tour.
import * as THREE from 'three'
import { GALLERY } from '../content'
import { shell } from './hall/shell'
import { entrance } from './hall/entrance'
import { frames } from './hall/frames'
import { gloom } from './hall/lamps'
import { corner } from './hall/corner'
import { life } from './hall/life'

const load = new THREE.TextureLoader()
const img = u => { const t = load.load(u); t.colorSpace = THREE.SRGBColorSpace; return t }
const paint = (w, h, f) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t }
const matcap = stops => new THREE.MeshMatcapMaterial({ fog: false, side: THREE.DoubleSide, matcap: paint(256, 256, g => { const r = g.createRadialGradient(88, 76, 4, 128, 128, 150); stops.forEach((c, i) => r.addColorStop(i / (stops.length - 1), c)); g.fillStyle = r; g.fillRect(0, 0, 256, 256) }) })

export function museum(scene, at, d0, needle) {
  const root = new THREE.Group(); scene.add(root)
  const brass = matcap(['#fff3c4', '#d9a94a', '#7a5320', '#2a1a0a']), wood = matcap(['#b0703f', '#6a3519', '#2c1409', '#120804']), black = matcap(['#8a8a92', '#1c1a1f', '#050407'])
  const add = (geo, mat, x, y, z, to = root) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); to.add(m); return m }
  const lathe = (pts, n = 48) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n)
  const lit = [], flat = o => { const m = new THREE.MeshBasicMaterial({ fog: false, side: THREE.DoubleSide, ...o }); lit.push([m, m.color.clone()]); return m }
  const W = 3.2, H = 4.6, GAP = 3.4, half = Math.ceil(GALLERY.length / 2)
  const spot = i => ({ d: d0 + 9 + i * GAP + (i < half ? 0 : GAP), side: i < half ? 1 : -1 })
  const end = spot(GALLERY.length - 1).d + 5, turnAt = spot(half).d - GAP

  // pilasters stand midway between neighbouring frames, and at both ends of the row
  const posts = [d0 + 9 - GAP / 2, ...GALLERY.map((_, i) => spot(i).d + GAP / 2), spot(half).d - GAP / 2]
  shell({ root, at, d0, end, flat, W, H, posts })
  gloom({ root, at, W, H, posts })
  const way = entrance({ root, at, d0, flat, W, H, posts })

  frames({ root, at, W, items: GALLERY, spot, flat, load })

  corner({ root, at, d: d0 + 5, side: 2.1, H })

  const alive = life({ root, at, W, spot, count: GALLERY.length, d0, end, flat })

  // the gramophone, turned on a lathe
  const g = new THREE.Group(); g.position.copy(at(d0 + 5, 2.1)); root.add(g); g.rotation.y = -.5
  
  add(lathe([[0, 0], [.34, 0], [.34, .05], [.12, .12], [.07, .4], [.11, .62], [.06, .72], [.55, .76], [.55, .82], [0, .82]]), wood, 0, 0, 0, g) // table
  const box = add(lathe([[0, 0], [.6, 0], [.62, .05], [.56, .09], [.54, .3], [.6, .34], [.58, .38], [0, .38]], 8), wood, 0, .82, 0, g); box.rotation.y = Math.PI / 8
  const disc = new THREE.Group(); disc.position.set(0, 1.23, 0); g.add(disc)
  const label = paint(256, 256, c => { c.fillStyle = '#0c0a0d'; c.fillRect(0, 0, 256, 256); for (let r = 50; r < 124; r += 5) { c.strokeStyle = r % 10 ? '#2b262e' : '#17141a'; c.beginPath(); c.arc(128, 128, r, 0, 7); c.stroke() } c.fillStyle = '#a82424'; c.beginPath(); c.arc(128, 128, 42, 0, 7); c.fill(); c.fillStyle = '#e8dcbc'; c.font = 'italic 26px serif'; c.textAlign = 'center'; c.fillText('for Alice', 128, 118) })
  add(new THREE.CylinderGeometry(.46, .46, .025, 48), [black, flat({ map: label }), black], 0, 0, 0, disc)
  const horn = add(lathe([[.035, 0], [.05, .2], [.09, .42], [.17, .6], [.3, .74], [.46, .82], [.52, .83]], 10), brass, -.3, 1.62, -.25, g); horn.rotation.set(.95, 0, .42); horn.scale.setScalar(.82)
  const tube = pts => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 32, .028, 10)
  add(tube([[-.3, 1.62, -.25], [-.4, 1.35, -.3], [-.5, 1.18, -.15]]), brass, 0, 0, 0, g)
  const arm = new THREE.Group(); arm.position.set(.46, 1.3, -.2); g.add(arm)
  add(tube([[0, 0, 0], [.04, .09, .15], [-.08, .06, .36], [-.2, -.03, .4]]), brass, 0, 0, 0, arm); add(new THREE.SphereGeometry(.055, 16, 12), brass, -.2, -.04, .4, arm)
  const crank = new THREE.Group(); crank.position.set(.62, 1, 0); g.add(crank)
  add(tube([[0, 0, 0], [.14, 0, 0], [.16, -.16, 0], [.27, -.16, 0]]), brass, 0, 0, 0, crank)

  arm.rotation.y = -.7
  const pos = new THREE.Vector3(), aim = new THREE.Vector3()
  let state = 'far', t = 0, playing = -1, k = 0, held = -1, hold = 0, light = .04, out = 0, k0 = null // leaving: the camera eases back to the rail
  const drop = () => { if (state !== 'corner' || t < 1.2) return; state = 'play'; playing = 0; needle() }
  const views = GALLERY.map((_, i) => spot(i).d - 2.4)
  return {
    d0, end, pos, aim, get k() { return k }, get active() { return state === 'corner' || state === 'play' }, get done() { return state === 'done' }, get held() { return held >= 0 }, get walking() { return state === 'play' && playing > 5 },
    enter() { state = 'corner'; t = 0 },
    jump() { state = 'play'; playing = t = 9; k = light = 1 }, // dev: ?hall
    skip() { state = 'done'; scene.remove(root) },
    tap() {
      if (state === 'corner') return drop()
      if (held >= 0) { held = -1; return }
      const i = views.findIndex(v => v > this.dist - .8)
      if (playing > 4 && i >= 0) { held = i; hold = 0 }
    },
    update(dt, dist) {
      this.dist = dist; t += dt
      way.update(dt, dist, state === 'far' ? -1 : t, playing)
      if (state !== 'done') k += ((this.active ? 1 : 0) - k) * (1 - Math.exp(-dt * 1.4))
      else { if (k0 === null) k0 = k; out = Math.min(1, out + dt / 2.4); k = k0 * (1 - out * out * (3 - 2 * out)) } // starts and lands gently
      light += ((playing > .8 ? 1 : .04) - light) * (1 - Math.exp(-dt * .9))
      for (const [m, c] of lit) m.color.copy(c).multiplyScalar(light)
      alive.update(dt, light)
      if (playing >= 0) {
        playing += dt
        const p = Math.floor(playing * 12) / 12
        crank.rotation.x = Math.min(p, 1.6) * 8; arm.rotation.y = -.7 + Math.min(1, p / 1.4) * .5; disc.rotation.y = -p * 4
      }
      if (state === 'play') {
        if (held >= 0) { dist += (Math.max(dist, views[held]) - dist) * Math.min(1, dt * 1.5); if ((hold += dt) > CONTROLS.museum.holdPhoto) held = -1 }
        else if (playing > 5) dist += dt * CONTROLS.museum.speed * Math.min(1, (playing - 5) / 2)
        if (dist >= end - 2) state = 'done'
      }
      if (state === 'done' && dist > end + 60) root.visible = false
      // where the camera wants to be: the corner, then across the hall from the wall she is looking at
      const u = Math.max(0, Math.min(1, (dist - turnAt + 5.2) / 5.6)), side = 1 - 2 * u * u * (3 - 2 * u)
      const f = Math.max(0, Math.min(1, (playing - 3) / 4)), turn = f * f * (3 - 2 * f)
      const near = held >= 0 ? .5 - (Math.min(1.35, GALLERY[held].size || 1) - 1) * 4.5 : -1.2 // stand further back from a big one
      const x = Math.max(0, Math.min(1, (dist - end + 6.5) / 3)), way_out = x * x * (3 - 2 * x) // the last steps face the arch
      pos.copy(at(dist, near * side * (1 - way_out))).y += 1.9
      aim.copy(at(dist + 2.4, side * W)).y += 2
      aim.lerpVectors(g.position.clone().setY(g.position.y + 1.3), aim.clone(), turn)
      if (way_out) { const o = at(Math.max(end, dist) + 8, 0); o.y += 2.3; aim.lerp(o, way_out) } // through the arch and on down the line, never up at it
      return dist
    },
  }
}
