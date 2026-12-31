// Santa's other turns: he drops into a chimney and sticks, or sows wrapped gifts from the sleigh. 12 fps.
import * as THREE from 'three'
import { canvas, rng } from '../kit'
import { radial } from './world'

export function santaPlay(scene, w, him) {
  const r = rng(52), tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t }
  const paint = (base, draw) => { const c = canvas(256, 256), g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 256, 256); draw?.(g); for (let i = 0; i < 1400; i++) { g.fillStyle = r() < .5 ? '#00000018' : '#ffffff0c'; g.fillRect(r() * 256, r() * 256, 2 + r() * 7, 1) } return new THREE.MeshBasicMaterial({ map: tex(c), fog: true }) }
  const brick = paint('#3a2420', g => { for (let y = 0; y < 256; y += 32) for (let x = (y / 32 % 2) * -32; x < 256; x += 64) { g.fillStyle = `hsl(${4 + r() * 10},${45 + r() * 15}%,${24 + r() * 10}%)`; g.fillRect(x + 3, y + 3, 58, 26) } })
  const wall = paint('#33405e', g => { g.fillStyle = '#e8dcbc'; for (const x of [40, 160]) g.fillRect(x - 6, 74, 68, 108); g.fillStyle = '#ffc56a'; for (const x of [40, 160]) g.fillRect(x, 80, 56, 96); g.fillStyle = '#4a2a1a'; for (const x of [40, 160]) { g.fillRect(x + 25, 80, 6, 96); g.fillRect(x, 124, 56, 6) } })
  const snow = paint('#d9dcea'), cream = paint('#cdbb94'), red = paint('#a82424'), green = paint('#2f5240'), gold = paint('#d9b25c')
  const add = (to, geo, mat, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); to.add(o); return o }
  const box = (x, y, z) => new THREE.BoxGeometry(x, y, z)

  // the house: gabled front to the line, thick snow slabs on the roof, an open brick stack
  const house = new THREE.Group(); house.visible = false; scene.add(house)
  const shape = new THREE.Shape(); shape.moveTo(-1.6, 0); shape.lineTo(1.6, 0); shape.lineTo(1.6, 2); shape.lineTo(0, 3.2); shape.lineTo(-1.6, 2)
  const body = new THREE.ExtrudeGeometry(shape, { depth: 2, bevelSize: .05, bevelThickness: .05, bevelSegments: 1 }); body.translate(0, 0, -1)
  const uv = body.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3.2 + .5, uv.getY(i) / 3.2)
  add(house, body, wall)
  for (const s of [-1, 1]) { add(house, box(2.15, .16, 2.35), snow, s * .82, 2.66).rotation.z = -s * .645; add(house, box(2.15, .08, 2.42), cream, s * .82, 2.55).rotation.z = -s * .645 }
  const TOP = 4.3, CX = .55
  for (const [x, z, sx, sz] of [[-.78, 0, .14, 1.7], [.78, 0, .14, 1.7], [0, -.78, 1.44, .14], [0, .78, 1.44, .14]]) { add(house, box(sx, 2.2, sz), brick, CX + x, TOP - 1.1, z); add(house, box(sx + .1, .16, sz + .06), snow, CX + x, TOP + .06, z) }
  const man = him.clone(); man.scale.setScalar(1.45); house.add(man)
  const soft = radial('225,220,215')
  const soot = Array.from({ length: 9 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, transparent: true, depthWrite: false })); house.add(s); return s })
  let live = false

  // wrapped gifts: paper, crossed ribbon, a bow
  const parcels = Array.from({ length: 7 }, (_, i) => {
    const g = new THREE.Group(), paper = [red, green, cream][i % 3], band = i % 3 === 2 ? red : gold
    add(g, box(1, .8, 1), paper); add(g, box(1.04, .84, .18), band); add(g, box(.18, .84, 1.04), band)
    for (const s of [-1, 1]) add(g, new THREE.TorusGeometry(.17, .055, 6, 16), band, s * .15, .52).rotation.z = s * .7
    g.visible = false; scene.add(g); return { g, at: .24 + i * .085, from: null }
  })

  return {
    busy: () => live,
    startChimney(d) {
      const side = [1, -1].find(s => { const p = w.at(d, s * 3); return w.near(p.x, p.z) > 2.2 })
      if (!side) return false
      house.position.copy(w.at(d, side * 3)).y = 0; house.scale.setScalar(.82)
      const eye = w.at(d - 14); house.rotation.y = Math.atan2(eye.x - house.position.x, eye.z - house.position.z)
      // nothing left standing between her and the stack
      const vx = house.position.x - eye.x, vz = house.position.z - eye.z, L = vx * vx + vz * vz
      for (const c of w.cards) { const k = Math.max(.2, Math.min(1, ((c.x - eye.x) * vx + (c.z - eye.z) * vz) / L)); if (!c.arch && Math.hypot(c.x - eye.x - vx * k, c.z - eye.z - vz * k) < 3) { c.gone = true; c.group.visible = false } }
      house.visible = live = true; return true
    },
    // u 0..1: falls, sticks at the belly, kicks, pops through, soot
    chimney(u, t) {
      const q = Math.floor(u * 84) / 84, f = Math.floor(t * 12) / 12, k = (a, b) => Math.max(0, Math.min(1, (q - a) / (b - a)))
      const stuck = TOP - .6
      let y = q < .28 ? stuck + (1 - k(0, .28) ** 2) * 7 : stuck
      if (q > .28 && q < .42) y += Math.sin(k(.28, .42) * Math.PI) * .3
      if (q >= .74) y = stuck + Math.sin(k(.74, .8) * Math.PI) * .35 - k(.8, .86) * 2.4
      man.visible = q < .86; man.position.set(CX, y, 0)
      const jig = q > .42 && q < .74 ? Math.sin(f * 17) : 0
      man.rotation.set(0, -Math.PI / 2 + jig * .5, q < .28 ? (1 - k(0, .28)) * Math.sin(f * 7) * .45 : jig * .16)
      soot.forEach((s, i) => { const p = i < 4 ? k(.28, .48) : k(.84, 1), a = i * 2.4; s.visible = p > 0 && p < 1; s.position.set(CX + Math.cos(a) * p * 1.1, TOP + .2 + p * (.5 + i % 3 * .4), Math.sin(a) * p * .9); s.scale.setScalar(.4 + p); s.material.opacity = (1 - p) * .85 })
    },
    stopChimney() { live = false; house.visible = false },
    // u 0..1 along the flight; each gift leaves the sleigh in turn and tumbles down
    gifts(u, team, t) {
      for (const p of parcels) {
        if (u > 1 || u < p.at) { p.g.visible = false; p.from = null; continue }
        p.from ||= { at: team.position.clone(), size: team.scale.x }
        const a = Math.floor((u - p.at) * 12 * 12) / 12
        p.g.visible = p.from.at.y - a * a * 1.1 > .3
        p.g.position.copy(p.from.at); p.g.position.y -= a * a * 1.1 + a * .6; p.g.scale.setScalar(p.from.size * 1.15)
        p.g.rotation.set(a * 1.9, a * 2.6 + p.at * 9, a * 1.3)
      }
    },
  }
}
