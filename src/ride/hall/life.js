// the hall's small life: reflections on the floor, dust in the lamp light, the dressed gramophone corner, the way out.
import * as THREE from 'three'

const paint = (w, h, f) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t }
const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }
const glow = (c, w = 64) => paint(w, w, g => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, c); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, w, w) })

export function life({ root, at, W, spot, count, d0, end, flat }) {
  const add = (geo, mat, p, y, to = root) => { const m = new THREE.Mesh(geo, mat); m.position.copy(p); m.position.y += y; to.add(m); return m }
  const face = (m, to) => { m.rotation.y = Math.atan2(to.x - m.position.x, to.z - m.position.z) }
  const floor = (w, h) => new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2)
  const spots = [...Array(count).keys()].map(spot)

  // each picture lamp, seen again in the polished floor
  const shine = flat({ map: glow('#4a3014'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
  for (const s of spots) face(add(floor(1.1, 2), shine, at(s.d, s.side * (W - 1.1)), .06), at(s.d, 0))

  // dust: the hall's wakes with the lights, the gramophone's is there in the dark
  const speck = glow('#ffe2a8', 32)
  const dust = (n, place) => {
    const home = [...Array(n).keys()].map(place), g = new THREE.BufferGeometry().setFromPoints(home)
    const m = new THREE.PointsMaterial({ map: speck, size: .035, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })
    const p = new THREE.Points(g, m); p.frustumCulled = false; root.add(p)
    return { m, drift(time) { home.forEach((h, i) => g.attributes.position.setXYZ(i, h.x + Math.sin(time * .4 + i) * .08, h.y + Math.sin(time * .23 + i * 2.3) * .18, h.z + Math.cos(time * .31 + i) * .08)); g.attributes.position.needsUpdate = true } }
  }
  const r = () => Math.random() - .5
  const hall = dust(count * 14, i => { const s = spots[i % count]; return at(s.d + r(), s.side * (W - .5 - Math.random() * .6)).add(new THREE.Vector3(0, 1.4 + Math.random() * 2, 0)) })
  const G = at(d0 + 5, 2.1)
  const near = dust(60, () => G.clone().add(new THREE.Vector3(r() * 1.4, .5 + Math.random() * 2.4, r() * 1.4)))

  // the corner: a fringed oval rug, and record sleeves leaning on the table
  const rug = paint(256, 256, g => {
    for (let a = 0; a < 6.28; a += .07) { g.strokeStyle = '#8a6a34'; g.lineWidth = 3; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 126, 128 + Math.sin(a) * 126); g.stroke() }
    for (const [rad, c] of [[114, '#9c7b3c'], [108, '#4e1018'], [84, '#86672e'], [80, '#2c0a10'], [44, '#4e1018']]) dot(g, 128, 128, rad, c)
    for (let a = 0; a < 6.28; a += .5236) dot(g, 128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96, 6, '#b39250')
  })
  add(floor(2.3, 2.3), new THREE.MeshBasicMaterial({ map: rug, alphaTest: .5, fog: false, color: 0x9a8a7a }), G, .065)
  const inward = at(d0 + 3, 0)
  ;[['#2f4a3a', -.62, .05], ['#7a1f24', -.74, -.14], ['#c9b48a', -.84, .12]].forEach(([c, x, tilt], i) => {
    const map = paint(128, 128, g => { g.fillStyle = '#d8c8a0'; g.fillRect(0, 0, 128, 128); g.fillStyle = c; g.fillRect(5, 5, 118, 118); dot(g, 64, 64, 30, '#d8c8a0'); dot(g, 64, 64, 24, '#141014'); dot(g, 64, 64, 7, '#a82424') })
    const m = add(new THREE.PlaneGeometry(.55, .55), new THREE.MeshBasicMaterial({ map, fog: false, side: THREE.DoubleSide, color: 0xa89878 }), at(d0 + 5 - x, 2.55 + i * .09), .34)
    face(m, inward); m.rotateZ(tilt)
  })

  // the way out: a card arch, and over it a wreath with a star
  const out = at(end, 0), back = at(end - 1, 0)
  const arch = paint(840, 620, g => {
    const hole = grow => { g.beginPath(); g.moveTo(230 - grow, 620); g.lineTo(230 - grow, 400); g.arc(420, 400, 190 + grow, Math.PI, 0); g.lineTo(610 + grow, 620); g.fill() }
    g.fillStyle = '#3a0d15'; g.fillRect(0, 0, 840, 620)
    for (const [grow, c] of [[62, '#8a6a30'], [52, '#551620'], [22, '#b39250'], [12, '#2a0a10']]) { g.fillStyle = c; hole(grow) }
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; hole(0)
  })
  face(add(new THREE.PlaneGeometry(8.4, 6.2), flat({ map: arch, alphaTest: .5 }), out, 3.1), back)
  const wreath = paint(256, 256, g => {
    for (let i = 0; i < 260; i++) { const a = i * 2.4, d = 72 + (i * 37 % 34); g.save(); g.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); g.rotate(a + i % 3); g.fillStyle = ['#1f4a2a', '#2f6036', '#163820'][i % 3]; g.beginPath(); g.ellipse(0, 0, 17, 6, 0, 0, 7); g.fill(); g.restore() }
    for (let i = 0; i < 14; i++) dot(g, 128 + Math.cos(i * .45) * 90, 128 + Math.sin(i * .45) * 90, 7, i % 2 ? '#b3202c' : '#d9a94a')
    g.fillStyle = '#a81f2a'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128, 214); g.lineTo(128 + s * 50, 196); g.lineTo(128 + s * 44, 232); g.fill(); g.fillRect(128 + s * 8 - 6, 214, 12, 40) } dot(g, 128, 214, 11, '#c22a34')
    g.fillStyle = '#e8c468'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .628 - 1.571, d = i % 2 ? 11 : 27; g.lineTo(128 + Math.cos(a) * d, 36 + Math.sin(a) * d) } g.fill()
  })
  face(add(new THREE.PlaneGeometry(1.3, 1.3), flat({ map: wreath, alphaTest: .5 }), at(end - .12, 0), 4.25), back)

  let time = 0
  return {
    update(dt, light) { time += dt; const t = Math.floor(time * 12) / 12; hall.drift(t); near.drift(t); hall.m.opacity = light * .7; near.m.opacity = .8 },
  }
}
