// the way in: a layered paper arch over the rails, two doors that swing open as the train nears and shut behind her,
// and wall lamps that stay out until the music, then wake down the hall.
// The facade stands outside, so it is not dimmed with the needle. Colours stay dark for post.js.
import * as THREE from 'three'

const paint = (w, h, f) => {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); f(c.getContext('2d'))
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}
const card = (map, o) => new THREE.MeshBasicMaterial({ map, fog: false, side: THREE.DoubleSide, alphaTest: .5, ...o })
const glowMap = () => paint(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#ffb45a'); r.addColorStop(.35, '#a8561c'); r.addColorStop(1, '#000000'); g.fillStyle = r; g.fillRect(0, 0, 128, 128) })
const glowMat = o => new THREE.MeshBasicMaterial({ map: glowMap(), fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, ...o })

const HALF = 1.9, SPRING = 2.7, TALL = 6.2, WIDE = 8.4, PX = 100 // opening half width, arch spring height, facade size

// one die-cut layer: an outline with the doorway cut out of it, throwing a shadow on the layer behind
function layer(half, top, grow, fill, edge) {
  return paint(WIDE * PX, TALL * PX, g => {
    const X = x => (x + WIDE / 2) * PX, Y = y => (TALL - y) * PX
    const outline = () => { g.beginPath(); g.moveTo(X(-half), Y(0)); g.lineTo(X(-half), Y(top)); g.quadraticCurveTo(X(-half * .5), Y(top + .2), X(0), Y(top + .75)); g.quadraticCurveTo(X(half * .5), Y(top + .2), X(half), Y(top)); g.lineTo(X(half), Y(0)); g.closePath() }
    g.shadowColor = '#000c'; g.shadowBlur = 16; g.shadowOffsetY = 7; g.fillStyle = fill; outline(); g.fill(); g.shadowColor = '#0000'
    g.strokeStyle = edge; g.lineWidth = 7; outline(); g.stroke()
    for (let i = 0; i < 5000; i++) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = i % 2 ? '#ffe6c012' : '#00000022'; g.fillRect(Math.random() * WIDE * PX, Math.random() * TALL * PX, 1 + Math.random() * 5, 1) }
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; const r = HALF + grow
    g.beginPath(); g.moveTo(X(-r), Y(0)); g.lineTo(X(-r), Y(SPRING)); g.arc(X(0), Y(SPRING), r * PX, Math.PI, 0); g.lineTo(X(r), Y(0)); g.fill()
  })
}

// one leaf: s = 1 hinged on the left, -1 on the right
function leaf(s) {
  return paint(HALF * PX * 2, (SPRING + HALF) * PX * 2, g => {
    g.scale(2 * PX, 2 * PX)
    const H = SPRING + HALF, hinge = s > 0 ? 0 : HALF
    g.beginPath(); g.moveTo(hinge, H); g.lineTo(hinge, HALF); g.arc(HALF - hinge, HALF, HALF, s > 0 ? Math.PI : 0, -Math.PI / 2, s < 0); g.lineTo(HALF - hinge, H); g.closePath(); g.clip()
    g.fillStyle = '#35100f'; g.fillRect(0, 0, HALF, H)
    for (let x = 0; x < HALF; x += .19) { g.fillStyle = '#0000003a'; g.fillRect(x, 0, .02, H) }
    for (const [y, h] of [[1.15, 1.05], [2.4, .95], [3.55, .85]]) {
      g.fillStyle = '#0008'; g.fillRect(.27, y + .05, HALF - .48, h); g.fillStyle = '#461815'; g.fillRect(.22, y, HALF - .48, h)
      g.strokeStyle = '#8a6a30'; g.lineWidth = .035; g.strokeRect(.3, y + .08, HALF - .64, h - .16)
    }
    g.fillStyle = '#9c7b3c'; g.beginPath(); g.arc(s > 0 ? HALF - .16 : .16, 2.9, .085, 0, 7); g.fill()
  })
}

export function entrance({ root, at, d0, flat, W, H, posts }) {
  const face = new THREE.Group(), p = at(d0 - .8, 0), back = at(d0 - 1.8, 0)
  face.position.copy(p); face.rotation.y = Math.atan2(back.x - p.x, back.z - p.z); root.add(face) // local +z looks at the coming train
  const add = (geo, mat, x, y, z, to = face) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); to.add(m); return m }
  const sheet = new THREE.PlaneGeometry(WIDE, TALL)
  for (const [half, top, grow, fill, edge, z] of [[4.15, 4.9, 0, '#2a0b10', '#5a4020', 0], [3.0, 4.75, .12, '#4a151d', '#8a6a30', .09], [2.45, 4.35, .24, '#2c170e', '#a8874a', .18]])
    add(sheet, card(layer(half, top, grow, fill, edge)), 0, TALL / 2, z)

  const tall = SPRING + HALF
  const doors = [1, -1].map(s => {
    const hinge = new THREE.Group(); hinge.position.set(-s * HALF, 0, -.06); face.add(hinge)
    add(new THREE.PlaneGeometry(HALF, tall), card(leaf(s)), s * HALF / 2, tall / 2, 0, hinge)
    return [hinge, s]
  })

  const spill = glowMat({ opacity: 0 })
  add(new THREE.PlaneGeometry(4.6, 6), spill, 0, .07, .6).rotation.x = -Math.PI / 2

  // lamps on the pilasters, woken in order from the door
  const order = [...posts].sort((a, b) => a - b), n = order.length * 2
  const sconce = paint(64, 128, g => { g.fillStyle = '#8a6a30'; g.fillRect(29, 62, 6, 40); g.beginPath(); g.arc(32, 104, 13, 0, 7); g.fill(); g.fillRect(14, 58, 36, 7); g.fillStyle = '#d8a860'; g.beginPath(); g.moveTo(20, 56); g.quadraticCurveTo(12, 30, 32, 10); g.quadraticCurveTo(52, 30, 44, 56); g.fill() })
  const bodies = new THREE.InstancedMesh(new THREE.PlaneGeometry(.26, .52), flat({ map: sconce, alphaTest: .5 }), n)
  const halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.1, 1.3), glowMat({ opacity: .6 }), n)
  const o = new THREE.Object3D(), dark = new THREE.Color(0, 0, 0), warm = new THREE.Color()
  order.forEach((d, i) => [-1, 1].forEach((s, j) => {
    const c = at(d, 0)
    for (const [mesh, out, y] of [[bodies, .17, 3], [halos, .2, 3.1]]) {
      const q = at(d, s * (W - out)); o.position.set(q.x, q.y + y, q.z); o.rotation.set(0, Math.atan2(c.x - q.x, c.z - q.z), 0); o.updateMatrix(); mesh.setMatrixAt(i * 2 + j, o.matrix)
    }
    halos.setColorAt(i * 2 + j, dark)
  }))
  bodies.frustumCulled = halos.frustumCulled = false; halos.renderOrder = 2; root.add(bodies, halos)

  let t = -1
  const clamp = v => Math.max(0, Math.min(1, v))
  return {
    // in: seconds since she stepped inside (-1 before); music: seconds since the needle (-1 before)
    update(dt, dist, inside, music) {
      if (t < 0 && dist > d0 - 11) t = dist > d0 - 1 ? 30 : 0 // arriving from inside: already open
      if (t < 0) return
      t += dt
      const s = Math.floor(t * 12) / 12 // 12 fps, like everything she sees
      const x = clamp(s / 1.6) - 1
      const swing = 1.75 * (1 + 2.7 * x * x * x + 1.7 * x * x) // outwards only, toward the train: swings past and settles
      const shut = clamp(Math.floor(inside * 12) / 12 / 1.1), open = 1 - shut * shut // they swing to behind her, gathering speed
      for (const [hinge, side] of doors) hinge.rotation.y = -side * swing * open
      spill.opacity = .4 * clamp((s - .4) / 1.2) * open
      for (let i = 0; i < order.length; i++) {
        const u = clamp((Math.floor(music * 12) / 12 - .8 - i * .22) * 3)
        warm.setScalar(u); halos.setColorAt(i * 2, warm); halos.setColorAt(i * 2 + 1, warm)
      }
      halos.instanceColor.needsUpdate = true
    },
  }
}
