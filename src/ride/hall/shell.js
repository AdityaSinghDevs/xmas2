// the museum's shell: damask walls, panelled wainscot, stepped mouldings, die-cut pilasters and a runner floor.
// All unlit through `flat`, so it wakes with the needle. Kept dark: post.js shafts bleed off anything bright.
import * as THREE from 'three'

const paint = (w, h, f) => {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); f(c.getContext('2d'))
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; return t
}
const fibre = (g, w, h, n) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#ffe6c00b' : '#0000001c'; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 5, 1) } }
const fade = (g, x, y, w, h, stops, across) => { const l = g.createLinearGradient(x, y, across ? x + w : x, across ? y : y + h); stops.forEach((c, i) => l.addColorStop(i / (stops.length - 1), c)); g.fillStyle = l; g.fillRect(x, y, w, h) }

// one repeat is 3 units wide and H tall
function damask(g) {
  g.fillStyle = '#461019'; g.fillRect(0, 0, 768, 1152)
  const petal = (a, len, wide, dist) => { g.save(); g.rotate(a); g.beginPath(); g.moveTo(0, -dist); g.bezierCurveTo(wide, -dist - len * .25, wide * .8, -dist - len * .8, 0, -dist - len); g.bezierCurveTo(-wide * .8, -dist - len * .8, -wide, -dist - len * .25, 0, -dist); g.fill(); g.restore() }
  const bloom = () => {
    petal(0, 66, 24, 12); for (const s of [-1, 1]) { petal(s * .75, 54, 20, 14); petal(s * 1.65, 40, 12, 18); petal(s * 2.45, 48, 18, 14) }
    petal(Math.PI, 70, 9, 12); g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill()
  }
  for (let r = 0; r < 7; r++) for (let c = -1; c < 5; c++) {
    const x = c * 192 + (r % 2) * 96, y = r * 164 + 70
    for (const [dx, dy, col] of [[4, 6, '#2a070d'], [0, 0, '#5c1722']]) { g.save(); g.translate(x + dx, y + dy); g.fillStyle = col; bloom(); g.restore() }
    g.fillStyle = '#8a6a3455'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill()
  }
  fibre(g, 768, 1152, 9000)
  fade(g, 0, 0, 768, 420, ['#000c', '#0000'])
  // wainscot: raised panels, lit from the top left
  g.fillStyle = '#1f0e0a'; g.fillRect(0, 862, 768, 290)
  for (let x = 0; x < 768; x += 256) {
    const bevel = (i, hi, lo) => { g.lineWidth = 7; g.strokeStyle = hi; g.beginPath(); g.moveTo(x + i, 1096 - i + 24); g.lineTo(x + i, 890 + i - 24); g.lineTo(x + 232 - i + 24, 890 + i - 24); g.stroke(); g.strokeStyle = lo; g.beginPath(); g.moveTo(x + i, 1096 - i + 24); g.lineTo(x + 232 - i + 24, 1096 - i + 24); g.lineTo(x + 232 - i + 24, 890 + i - 24); g.stroke() }
    bevel(36, '#4b2a1a', '#080302'); bevel(58, '#0b0403', '#3d2114')
    fade(g, x + 64, 918, 156, 156, ['#2b140d', '#180a07'])
  }
  fibre(g, 768, 1152, 2500)
  fade(g, 0, 800, 768, 62, ['#0000', '#0008'])
}

// floor: across = v (0 wall, 1 wall). Parquet at the sides, a vermilion runner either side of the rails
function boards(g) {
  g.fillStyle = '#22110b'; g.fillRect(0, 0, 512, 1024)
  for (let y = 0; y < 1024; y += 64) for (let x = 0; x < 512; x += 128) {
    g.fillStyle = ['#2c160d', '#25120b', '#331a0f'][(x / 128 + y / 64) % 3]
    g.save(); g.beginPath(); g.rect(x, y, 128, 64); g.clip(); g.translate(x + 64, y + 32); g.rotate(((x / 128) % 2 ? 1 : -1) * .7854)
    for (let k = -100; k < 100; k += 26) { g.fillRect(-100, k, 200, 23) } g.restore()
  }
  for (const [y, h] of [[205, 190], [629, 190]]) {
    g.fillStyle = '#4e1410'; g.fillRect(0, y, 512, h)
    for (const e of [y + 8, y + h - 14]) { g.fillStyle = '#86672e'; g.fillRect(0, e, 512, 6) }
    for (let x = 32; x < 512; x += 64) { g.fillStyle = '#6b4a24'; g.beginPath(); g.moveTo(x, y + h / 2 - 22); g.lineTo(x + 16, y + h / 2); g.lineTo(x, y + h / 2 + 22); g.lineTo(x - 16, y + h / 2); g.fill() }
  }
  fade(g, 0, 395, 512, 234, ['#0008', '#0000', '#0008'])
  fade(g, 0, 0, 512, 150, ['#000d', '#0000']); fade(g, 0, 874, 512, 150, ['#0000', '#000d'])
  fibre(g, 512, 1024, 7000)
}

function pilaster(g) {
  const cut = (x, y, w, h, col) => { g.shadowColor = '#000a'; g.shadowBlur = 10; g.shadowOffsetY = 5; g.fillStyle = col; g.fillRect(x, y, w, h); g.shadowColor = '#0000'; g.fillStyle = '#a89470'; g.fillRect(x, y, w, 3) }
  cut(34, 70, 124, 900, '#2a1410')
  for (let x = 52; x < 140; x += 30) { fade(g, x, 120, 18, 790, ['#0a0403', '#3a1d14', '#5a3320'], true) }
  cut(14, 26, 164, 34, '#7a5c2a'); cut(24, 60, 144, 22, '#4a3418'); cut(38, 84, 116, 30, '#6b5026')
  cut(34, 912, 124, 24, '#6b5026'); cut(18, 936, 156, 28, '#4a3418'); cut(6, 964, 180, 56, '#2a1a10')
  for (let x = 52; x <= 140; x += 22) { g.fillStyle = '#9c7b3c'; g.beginPath(); g.ellipse(x, 99, 7, 13, 0, 0, 7); g.fill() }
  fade(g, 0, 0, 192, 360, ['#000b', '#0000']) // falls into the dark overhead, like the wall
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = '#000'; g.fillRect(6, 26, 180, 994)
}

export function shell({ root, at, d0, end, flat, W, H, posts }) {
  const ribbon = (a, ya, b, yb, mat, per = 3) => {
    const p = [], uv = [], idx = []
    for (let d = d0 - .8, n = 0; d <= end; d += .5, n++) { // from the doorway itself, so nothing shows through beside it
      const u = at(d, a), v = at(d, b); p.push(u.x, u.y + ya, u.z, v.x, v.y + yb, v.z); uv.push(d / per, 0, d / per, 1)
      if (n) { const k = n * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1) }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx)
    root.add(new THREE.Mesh(g, mat))
  }
  // a moulding swept along both walls: [distance out from the wall, height, colour of the face that ends there]
  const sweep = profile => {
    const mats = profile.slice(1).map(([, , c = '#3a2014']) => flat({ map: paint(64, 32, g => { fade(g, 0, 0, 64, 32, [c, '#120806']); fibre(g, 64, 32, 60) }) }))
    for (const s of [-1, 1]) for (let i = 1; i < profile.length; i++) {
      const [o0, y0] = profile[i - 1], [o1, y1] = profile[i]; ribbon(s * (W - o0), y0, s * (W - o1), y1, mats[i - 1])
    }
  }
  const wall = flat({ map: paint(768, 1152, damask) })
  for (const side of [-W, W]) ribbon(side, 0, side, H, wall)
  ribbon(-W, .04, W, .04, flat({ map: paint(512, 1024, boards) }))
  ribbon(-W, H, W, H, flat({ map: paint(384, 768, g => { g.fillStyle = '#120508'; g.fillRect(0, 0, 384, 768); g.strokeStyle = '#4a3418'; g.lineWidth = 6; for (let y = 0; y < 768; y += 192) for (let x = 0; x < 384; x += 192) { g.strokeRect(x + 22, y + 22, 148, 148); g.strokeRect(x + 44, y + 44, 104, 104) } }) }))
  sweep([[0, 0], [.14, 0], [.14, .16, '#3a2014'], [.07, .2, '#6b5026'], [0, .28, '#2a140d']]) // skirting
  sweep([[0, 1.08], [.1, 1.11, '#2a1a0c'], [.11, 1.17, '#8a6a30'], [.03, 1.2, '#b39250'], [0, 1.25, '#4a3418']]) // dado rail
  sweep([[0, H - .62], [.08, H - .58, '#8a6a30'], [.09, H - .4, '#3a2014'], [.2, H - .34, '#7a5c2a'], [.24, H - .2, '#4a2a18'], [.4, H - .12, '#8a6a30'], [.42, H, '#2a140d']]) // cornice

  // pilasters between the frames: a die-cut card stood off the wall, over its own soft shadow
  const card = new THREE.PlaneGeometry(.62, H - .62)
  const front = new THREE.InstancedMesh(card, flat({ map: paint(192, 1024, pilaster), alphaTest: .5 }), posts.length * 2)
  const shade = new THREE.InstancedMesh(card, new THREE.MeshBasicMaterial({ map: paint(64, 256, g => { g.filter = 'blur(9px)'; g.fillStyle = '#000'; g.fillRect(14, 10, 36, 240) }), transparent: true, opacity: .75, depthWrite: false, fog: false, side: THREE.DoubleSide }), posts.length * 2)
  const o = new THREE.Object3D()
  posts.forEach((d, i) => [-1, 1].forEach((s, j) => {
    const c = at(d, 0)
    for (const [mesh, out, slide, sx] of [[front, .13, 0, 1], [shade, .015, .1, 1.45]]) {
      const p = at(d + slide, s * (W - out)); o.position.set(p.x, p.y + (H - .62) / 2, p.z); o.rotation.set(0, Math.atan2(c.x - p.x, c.z - p.z), 0); o.scale.set(sx, 1, 1); o.updateMatrix(); mesh.setMatrixAt(i * 2 + j, o.matrix)
    }
  }))
  shade.renderOrder = 1; front.frustumCulled = shade.frustumCulled = false; root.add(shade, front)
}
