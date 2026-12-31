// a brass picture lamp over each frame, its warm pool baked on the wall, and the wall falling dark between frames.
// The pool sits behind the frame, so it never lies over a photo. Kept dim so post.js shafts stay as they were.
import * as THREE from 'three'

const paint = (w, h, f) => {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); f(c.getContext('2d'))
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}
// an elliptical soft spot: stops are [position, colour]
const spot = (g, x, y, rx, ry, stops) => {
  g.save(); g.translate(x, y); g.scale(rx, ry)
  const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); for (const s of stops) r.addColorStop(...s)
  g.fillStyle = r; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore()
}

function brass(g) {
  const metal = (y0, y1) => { const l = g.createLinearGradient(0, y0, 0, y1); for (const [s, c] of [[0, '#d9b56a'], [.35, '#9c7a38'], [1, '#3c2a10']]) l.addColorStop(s, c); return l }
  g.shadowColor = '#0006'; g.shadowBlur = 9; g.shadowOffsetY = 7 // under alphaTest, or it shows as black streaks
  g.fillStyle = metal(8, 70); g.beginPath(); g.ellipse(256, 36, 30, 28, 0, 0, 7); g.fill() // wall rose
  g.strokeStyle = '#8a6a30'; g.lineWidth = 13; g.beginPath(); g.moveTo(256, 36); g.quadraticCurveTo(256, 8, 256, 88); g.stroke() // arm
  g.fillStyle = metal(78, 124); g.beginPath(); g.moveTo(66, 118); g.bezierCurveTo(80, 66, 432, 66, 446, 118); g.closePath(); g.fill() // hood
  for (const x of [66, 446]) { g.beginPath(); g.arc(x, 112, 13, 0, 7); g.fill() }
  g.shadowColor = '#0000'
  g.fillStyle = '#f2d596'; g.fillRect(78, 118, 356, 7) // the lit lip
  g.fillStyle = '#f6e2ac88'; g.fillRect(150, 90, 150, 3)
}

export function lamps({ flat }) {
  const card = flat({ map: paint(512, 144, brass), alphaTest: .5 })
  const pool = flat({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: paint(256, 320, g => {
    g.fillStyle = '#000'; g.fillRect(0, 0, 256, 320)
    g.globalCompositeOperation = 'lighter'
    spot(g, 128, 126, 122, 170, [[0, '#94652e'], [.5, '#68441d'], [1, '#0000']])
    spot(g, 128, 56, 86, 52, [[0, '#a87a3a'], [1, '#0000']])
  }) })
  // hung: the picture's group. oh: mat height, so the lamp clears the gilt
  return (hung, oh) => {
    const top = oh / 2 + .44
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(3, top * 2 + .9), pool); glow.position.set(0, -.15, -.02); glow.renderOrder = 1
    const lamp = new THREE.Mesh(new THREE.PlaneGeometry(.9, .253), card); lamp.position.set(0, top, .2)
    hung.add(glow, lamp)
  }
}

// dark bands on the wall midway between frames, under the pilasters
export function gloom({ root, at, W, H, posts }) {
  const map = paint(128, 8, g => { const l = g.createLinearGradient(0, 0, 128, 0); for (const [s, c] of [[0, '#0000'], [.5, '#000'], [1, '#0000']]) l.addColorStop(s, c); g.fillStyle = l; g.fillRect(0, 0, 128, 8) })
  const bands = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.8, H - .62), new THREE.MeshBasicMaterial({ map, transparent: true, opacity: .6, depthWrite: false, fog: false, side: THREE.DoubleSide }), posts.length * 2)
  const o = new THREE.Object3D()
  posts.forEach((d, i) => [-1, 1].forEach((s, j) => {
    const c = at(d, 0), p = at(d, s * (W - .01))
    o.position.set(p.x, p.y + (H - .62) / 2, p.z); o.rotation.set(0, Math.atan2(c.x - p.x, c.z - p.z), 0); o.updateMatrix(); bands.setMatrixAt(i * 2 + j, o.matrix)
  }))
  bands.frustumCulled = false; root.add(bands)
}
