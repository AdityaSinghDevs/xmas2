// the one lamp that is lit while the hall is dark: it hangs over the gramophone. Never dimmed by the needle.
import * as THREE from 'three'

const paint = (w, h, f) => {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); f(c.getContext('2d'))
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}
const fall = stops => paint(8, 256, c => { const l = c.createLinearGradient(0, 0, 0, 256); stops.forEach((s, i) => l.addColorStop(i, s)); c.fillStyle = l; c.fillRect(0, 0, 8, 256) })
const solid = o => new THREE.MeshBasicMaterial({ fog: false, side: THREE.DoubleSide, ...o })
const light = o => solid({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, ...o })

export function corner({ root, at, d, side, H }) {
  const g = new THREE.Group(); g.position.copy(at(d, side)); root.add(g)
  const add = (geo, mat, y) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; g.add(m); return m }
  const Y = 3.15 // the shade's rim
  add(new THREE.CylinderGeometry(.018, .018, H - Y - .3, 8), solid({ color: 0x3a2a12 }), (H + Y + .3) / 2)
  add(new THREE.CylinderGeometry(.14, .5, .32, 24, 1, true), solid({ map: fall(['#3c2a10', '#c69a4c']) }), Y + .16)
  add(new THREE.SphereGeometry(.14, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), solid({ color: 0x8a6426 }), Y + .32)
  add(new THREE.CircleGeometry(.47, 24), solid({ color: 0xd8a85c }), Y + .02).rotation.x = Math.PI / 2
  // the cone of light, fading as it falls
  add(new THREE.CylinderGeometry(.48, 1.25, Y - .1, 32, 1, true), light({ opacity: .2, map: fall(['#d89a48', '#000000']) }), (Y + .1) / 2)
  const pool = paint(128, 128, c => { const r = c.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#8a5c28'); r.addColorStop(.6, '#3a240e'); r.addColorStop(1, '#000'); c.fillStyle = r; c.fillRect(0, 0, 128, 128) })
  add(new THREE.PlaneGeometry(2.8, 2.8), light({ map: pool }), .08).rotation.x = -Math.PI / 2
}
