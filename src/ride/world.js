// the paper town: die-cut cards with a cut edge and a baked shadow, a rail written as her name, and her tree
import { lost } from '../report'
import * as THREE from 'three'
import { shatter } from './shatter'
import { assembly } from './assembly'
import { canvas, blur, rng } from '../kit'
import { doll } from '../pages/dolls'
import { DOT, W2, K, START, LANES, rail } from './path'
import { town } from './town'
import { kit3d } from './ornament'
import { glowBatch } from './glowbatch'

const load = (n, tries = 3) => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => tries > 1 ? setTimeout(() => load(n, tries - 1).then(ok), 800) : (lost(n), ok(null)); i.src = `art/${n}.webp` }) // a weak connection gets three goes
export const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t }
export const flat = (map, o) => new THREE.MeshBasicMaterial({ map: map.isTexture ? map : tex(map), transparent: true, depthWrite: false, ...o })
const copy = (img, w = img.width, h = img.height) => { const c = canvas(w, h); c.getContext('2d').drawImage(img, 0, 0, w, h); return c }
export const radial = (rgb, a = 1) => { const c = canvas(128, 128), g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(.45, `rgba(${rgb},${a * .4})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return tex(c) }
function extras(img) {
  const w = Math.round(img.width / 4), h = Math.round(img.height / 4), pad = 14
  const sh = canvas(w + pad * 2, h + pad * 2), s = sh.getContext('2d'); s.drawImage(img, pad, pad, w, h); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#02040c'; s.fillRect(0, 0, sh.width, sh.height); blur(sh, 4)
  const gl = canvas(sh.width, sh.height), g = gl.getContext('2d'); g.drawImage(img, pad, pad, w, h)
  const d = g.getImageData(0, 0, gl.width, gl.height), p = d.data; let lit = 0
  for (let i = 0; i < p.length; i += 4) { if (p[i] > 205 && p[i + 1] > 135 && p[i + 2] < 140 && p[i] - p[i + 2] > 95) lit++; else p[i + 3] = 0 }
  g.putImageData(d, 0, 0); if (lit) blur(gl, 5)
  return { sh, gl: lit > 6 ? gl : null, fw: sh.width / w, fh: sh.height / h }
}
const seq = (p, n) => Array.from({ length: n }, (_, i) => `${p}_${i + 1}`)

export async function world(scene, shops) {
  const names = [...seq('houses', 4), ...seq('houses2', 4), ...seq('trees', 4), ...seq('street', 6), ...seq('skyline', 2), ...seq('landmarks', 4), ...seq('lantern', 3), ...seq('snowflakes', 8), ...seq('steam', 5), ...seq('ornaments', 12),
    'sky', 'snow', 'wood', 'bark', 'gold', 'station', 'engine', 'shop_post', 'shop_choc', 'shop_globe', 'fir_branch', 'fir_branch_snow', 'tex_bark', 'lily', ...seq('candles', 3), ...seq('flames', 4), ...seq('robin', 4), 'w_robin_sit', ...'s1 s2 s3 s4 s5 s6 s7 s8 b1 b2 b3 b4 q5 q6 q7 f'.split(' ').map(k => 'rb_' + k), 'goldleaf_1', 'topper', 'palm', 'snow_drift', ...seq('parcels', 5), ...seq('people', 3), ...seq('townsfolk', 6), 'snowman_1']
  const art = Object.fromEntries(await Promise.all(names.map(async n => [n, await load(n)])))
  const r = rng(19), mats = {}, cards = [], glows = [], sway = []

  const { curve, length, pts: samples, bridges } = rail(THREE)
  const [dx, dz] = W2(DOT), dot = new THREE.Vector3(dx, 0, dz)
  const near = (x, z) => { let m = 1e9; for (const p of samples) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < m) m = d } return Math.sqrt(m) }
  const at = (d, side = 0, out = new THREE.Vector3()) => { const u = Math.max(0, Math.min(1, d / length)); curve.getPointAt(u, out); const t = curve.getTangentAt(u); out.x -= t.z * side; out.z += t.x * side; return out }

  const pool = radial('255,160,70', .85), dark = radial('2,4,14', .8), halo = radial('255,176,86'), unit = new THREE.PlaneGeometry(1, 1)
  const lay = (map, x, z, w, d, o) => { const m = new THREE.Mesh(unit, flat(map, o)); m.rotation.x = -Math.PI / 2; m.scale.set(w, d, 1); m.position.set(x, .02, z); m.renderOrder = -1; scene.add(m); return m }
  function parts(name) {
    if (mats[name]) return mats[name]
    const img = art[name], e = extras(img), map = tex(copy(img))
    const face = (c) => new THREE.MeshBasicMaterial({ map, alphaTest: .5, color: c, side: THREE.DoubleSide })
    return mats[name] = { aspect: img.width / img.height, e, face: face('#fff'), edge: face('#6c5e4c'), shadow: flat(e.sh, { opacity: .6 }), glow: e.gl && flat(e.gl, { blending: THREE.AdditiveBlending }) }
  }
  // a standing card: feet at (x, y, z), h tall, turned to face `ry`
  function card(name, x, z, h, ry = 0, y = 0) {
    if (!art[name]) return null
    const m = parts(name), w = h * m.aspect, group = new THREE.Group(), flap = new THREE.Group()
    const add = (mat, sx, sy, px, py, pz) => { const o = new THREE.Mesh(unit, mat); o.scale.set(sx, sy, 1); o.position.set(px, py, pz); flap.add(o); return o }
    const shadow = add(m.shadow, w * m.e.fw, h * m.e.fh, h * .07, h / 2, -.18)
    add(m.edge, w, h, 0, h / 2, -.025); add(m.face, w, h, 0, h / 2, 0)
    const glow = m.glow && add(m.glow, w * m.e.fw, h * m.e.fh, 0, h / 2, .015)
    group.add(flap); group.position.set(x, y, z); group.rotation.y = ry; scene.add(group)
    const c = { name, group, flap, shadow, glow, x, z, h }; cards.push(c); return c
  }
  const wide = (name, h) => art[name] ? h * art[name].width / art[name].height : h
  // turn a card so its face looks at (x, z)
  const facing = (x, z, tx, tz) => Math.atan2(tx - x, tz - z)

  // lamp pools and lamp halos, batched
  const lights = glowBatch(scene), poolAt = lights.batch(pool, 3.4, true), haloAt = lights.batch(halo, 1.6, false)

  // ground and sky
  const sm = tex(copy(art.snow)); sm.wrapS = sm.wrapT = THREE.RepeatWrapping; sm.repeat.set(110, 110)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshBasicMaterial({ map: sm, color: '#56688f' })); ground.rotation.x = -Math.PI / 2; ground.renderOrder = -3; scene.add(ground)
  const sky = new THREE.Mesh(unit, new THREE.MeshBasicMaterial({ map: tex(copy(art.sky)), fog: false, depthWrite: false, depthTest: false })); sky.renderOrder = -4; scene.add(sky)

  const night = new THREE.Mesh(ground.geometry, new THREE.MeshBasicMaterial({ color: '#1c2744', transparent: true, depthWrite: false })); night.rotation.x = -Math.PI / 2; night.position.y = .015; night.renderOrder = -2; night.visible = false; scene.add(night)

  // rail: instanced sleepers and two brass rails
  const brass = new THREE.MeshBasicMaterial({ color: '#c59a4c' })
  const plank = canvas(512, 96), pc = plank.getContext('2d')
  pc.drawImage(art.wood, 60, 60, 620, 130, 0, 0, 512, 96); pc.fillStyle = '#12081066'; pc.fillRect(0, 0, 512, 96); pc.fillStyle = '#d9c9a4aa'; pc.fillRect(0, 0, 512, 5)
  for (let i = 0; i < 260; i++) { const x = r() < .5 ? r() * r() * 120 : 512 - r() * r() * 120; pc.fillStyle = `rgba(205,217,240,${.25 + r() * .5})`; pc.beginPath(); pc.arc(x, r() * 96, 2 + r() * 7, 0, 6.3); pc.fill() }
  const n = Math.floor(length / .55), wood = new THREE.MeshBasicMaterial({ color: '#24150f' })
  const sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(1.45, .06, .22), [wood, wood, new THREE.MeshBasicMaterial({ map: tex(plank), color: '#c9bcc4' }), wood, wood, wood], n), o = new THREE.Object3D()
  for (let i = 0; i < n; i++) { const d = i * .55; at(d, 0, o.position); o.position.y += .04; const t = curve.getTangentAt(d / length); o.rotation.order = 'YXZ'; o.rotation.set(-Math.asin(t.y), Math.atan2(t.x, t.z) + (r() - .5) * .07, 0); o.updateMatrix(); sleepers.setMatrixAt(i, o.matrix) }
  sleepers.frustumCulled = false; scene.add(sleepers); o.rotation.set(0, 0, 0)
  // little bridges where the line crosses itself: a plank fascia with a paper edge, on trestle legs
  const beam = new THREE.MeshBasicMaterial({ map: tex(copy(plank)), color: '#a8917c', side: THREE.DoubleSide }), rim = new THREE.MeshBasicMaterial({ color: '#d8c8a2', side: THREE.DoubleSide })
  const post = new THREE.BoxGeometry(.16, 1, .16), legs = []
  const clearOfOther = (p, d, gap) => samples.every((q, i) => Math.abs(i * length / (samples.length - 1) - d) < 8 || Math.hypot(q.x - p.x, q.z - p.z) > gap)
  for (const b of bridges) for (const side of [-.82, .82]) {
    const pos = [[], []], uv = [], idx = []
    let n = 0
    for (let d = b.over - 17; d <= b.over + 17; d += .7, n++) {
      const p = at(d, side), y = p.y
      pos[0].push(p.x, y + .02, p.z, p.x, y - Math.min(.45, y + .02), p.z); pos[1].push(p.x, y + .08, p.z, p.x, y + .01, p.z); uv.push(d / 4, 1, d / 4, 0)
      if (n) { const k = n * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1) }
      if (n % 4 === 2 && y > .8 && clearOfOther(p, d, 1.5)) legs.push(p)
    }
    pos.forEach((list, i) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(list, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); scene.add(new THREE.Mesh(g, i ? rim : beam)) })
  }
  beam.map.wrapS = THREE.RepeatWrapping
  const trestle = new THREE.InstancedMesh(post, new THREE.MeshBasicMaterial({ color: '#3a2618' }), legs.length)
  legs.forEach((p, i) => { o.position.set(p.x, (p.y - .4) / 2, p.z); o.scale.set(1, Math.max(.05, p.y - .4), 1); o.updateMatrix(); trestle.setMatrixAt(i, o.matrix) })
  o.scale.set(1, 1, 1); trestle.frustumCulled = false; scene.add(trestle)
  for (const side of [-.5, .5]) {
    const c = new THREE.CatmullRomCurve3(Array.from({ length: Math.ceil(length / .7) + 1 }, (_, i) => at(i * .7, side).add(new THREE.Vector3(0, .11, 0))))
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(c, Math.ceil(length * 2), .036, 6), brass))
  }

  // shops, then the town around the line
  const taken = [[dot.x, dot.z, 13]]
  const stops = shops.map(s => {
    const half = wide(s.art, 4.6) / 2, heading = d => Math.atan2(curve.getTangentAt(d / length).x, curve.getTangentAt(d / length).z)
    let found
    search: for (let j = 0; j < 60; j++) {
      const d = s.at * length + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * 3, turned = Math.abs(Math.atan2(Math.sin(heading(d + 9) - heading(d - 3)), Math.cos(heading(d + 9) - heading(d - 3))))
      if (turned > .45 || at(d).y > .05 || at(d + 9).y > .3) continue
      for (const side of [s.side, -s.side]) for (const off of [4.6, 5.5, 6.5]) for (const ahead of [9, 11]) {
        const p = at(d + ahead, side * off)
        const back = at(d + ahead, side * (off + 3.6))
        if (near(p.x, p.z) > half + .6 && near(back.x, back.z) > 5) { found = { d, p, side }; break search }
      }
    }
    const { d, p, side } = found || { d: s.at * length, p: at(s.at * length + 9, s.side * 6), side: s.side }, eye = at(d), c = card(s.art, p.x, p.z, 4.6, facing(p.x, p.z, eye.x, eye.z))
    taken.push([p.x, p.z, Math.max(5.5, half + 2)]); for (const k of [4, 8]) { const m = at(d + k, side * 3.6); taken.push([m.x, m.z, 3.2]) } const bx = p.x - eye.x, bz = p.z - eye.z, bl = Math.hypot(bx, bz); taken.push([p.x + bx / bl * 4, p.z + bz / bl * 4, 4.5]); return { ...s, d, side, card: c, pos: p, half, found: !!found }
  })
  // each shop's name on a painted board, standing in the snow beside its door
  for (const st of stops) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 144
    const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace
    const paintName = () => { const g = cv.getContext('2d'); g.fillStyle = '#4a2a1c'; g.fillRect(0, 0, 512, 144); g.strokeStyle = '#d8b25e'; g.lineWidth = 8; g.strokeRect(10, 10, 492, 124)
      g.fillStyle = '#f8e2a8'; g.textAlign = 'center'; g.textBaseline = 'middle'; let px = 58; do g.font = `bold ${px--}px Georgia, serif`; while (g.measureText(st.title).width > 456); g.fillText(st.title, 256, 76); map.needsUpdate = true }
    paintName()
    const wood = new THREE.MeshBasicMaterial({ color: '#3b2115' }), face = new THREE.MeshBasicMaterial({ map }), sign = new THREE.Group(), snow = new THREE.MeshBasicMaterial({ color: '#dfe8f5' })
    const part = (w_, h, d, mat, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w_, h, d), mat); m.position.set(x, y, 0); sign.add(m) }
    part(2.3, .66, .1, [wood, wood, wood, wood, face, wood], 0, .86); part(2.38, .09, .16, snow, 0, 1.23)
    for (const x of [-.9, .9]) part(.1, .6, .08, wood, x, .3)
    const eye = at(st.d), dx = eye.x - st.pos.x, dz = eye.z - st.pos.z, len = Math.hypot(dx, dz) || 1, off_ = (innerWidth < innerHeight ? .22 : .55) * (/choc/.test(st.art) ? -1 : 1) // she stands on the other side there
    sign.position.set(st.pos.x + dx / len * 1.5 - dz / len * st.half * off_, 0, st.pos.z + dz / len * 1.5 + dx / len * st.half * off_)
    sign.rotation.y = Math.atan2(eye.x - sign.position.x, eye.z - sign.position.z); sign.name = 'shop-sign'; scene.add(sign)
  }
  const free = (x, z, clear) => near(x, z) > clear && taken.every(([a, b, d]) => Math.hypot(x - a, z - b) > d)
  // the station spans the line (it passes between the middle columns, under the lamps); the engine waits beside it
  { const p = at(START + 12), from = at(START), c = card('station', p.x, p.z, 5.6, facing(p.x, p.z, from.x, from.z)); c.arch = true; taken.push([p.x, p.z, 8])
    const off = wide('engine', 2.2) / 2 + 1.3, e = at(START + 22, -off); card('engine', e.x, e.z, 2.2, facing(e.x, e.z, from.x, from.z)); taken.push([e.x, e.z, 3]) }
  // and one more where the line ends
  { const p = at(length - 1), from = at(length - 14), c = card('station', p.x, p.z, 5.6, facing(p.x, p.z, from.x, from.z)); c.arch = true; taken.push([p.x, p.z, 8]) }
  const houses = ['houses_1', 'houses2_2', 'houses_3', 'houses2_4', 'houses_2', 'houses2_1', 'houses_4', 'houses2_3']
  let h = 0
  for (let d = 6; d < length; d += 3.3) for (const side of [-1, 1]) {
    const p = at(d + side, side * (3.5 + r() * .5))
    const name = houses[h % 8], eye = at(d - 3), tall = !name.startsWith('houses2')
    if (!free(p.x, p.z, wide(name, tall ? 5.6 : 4.1) / 2 + .8)) continue
    h++
    card(name, p.x, p.z, tall ? 5.6 : 4.1, facing(p.x, p.z, eye.x, eye.z) * 1); taken.push([p.x, p.z, 2.6]); 
    const q = at(d, side * 1.9); glows.push({ m: poolAt(q.x, .02, q.z, .5), x: p.x, z: p.z, o: .5 })
  }
  const inView = d => (d > 52 && d < 74) || stops.some(s => d > s.d - 1 && d < s.d + 9)
  const byShop = p => stops.some(s => s.pos.distanceTo(p) < 8)
  for (let d = 4, i = 0; d < length; d += 9, i++) {
    const side = i % 2 ? 1 : -1, p = at(d, side * 1.8)
    if (near(p.x, p.z) < wide('street_1', 2.7) / 2 + .8 || inView(d) || byShop(p)) continue
    card('street_1', p.x, p.z, 2.7, facing(p.x, p.z, at(d - 6).x, at(d - 6).z))
    glows.push({ m: haloAt(p.x, 2.36, p.z, 1), x: p.x, z: p.z, o: .85, lamp: true })
  }
  // and lamps down the two lanes among the 3D houses
  for (const [ax, az, bx, bz] of LANES) {
    const len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len
    for (let t = 4, i = 0; t < len; t += 11, i++) {
      const side = i % 2 ? 1 : -1, x = ax + ux * t - uz * side * 3.6, z = az + uz * t + ux * side * 3.6
      card('street_1', x, z, 2.7)
      glows.push({ m: haloAt(x, 2.36, z, 1), x, z, o: .85, lamp: true })
    }
  }
  for (let d = 10, i = 0; d < length; d += 5, i++) {
    const side = i % 3 ? -1 : 1, p = at(d, side * (1.75 + r() * .4)), k = [2, 3, 5, 6, 4][i % 5]
    const tall = [0, 0, 1.05, .8, .34, .65, 1.35][k]
    if (near(p.x, p.z) > wide('street_' + k, tall) / 2 + .9 && !inView(d) && !byShop(p)) card('street_' + k, p.x, p.z, tall, facing(p.x, p.z, at(d - 4).x, at(d - 4).z))
  }
  for (const [f, name, hh, off] of [[.16, 'landmarks_3', 11, -9], [.4, 'landmarks_4', 8, 9], [.66, 'landmarks_3', 11, 10], [.9, 'landmarks_4', 8, -9]]) {
    const p = at(f * length, off); if (free(p.x, p.z, wide(name, hh) / 2 + 1)) (card(name, p.x, p.z, hh, facing(p.x, p.z, at(f * length - 12).x, at(f * length - 12).z)), taken.push([p.x, p.z, wide(name, hh) / 2 + 1]))
  }
  const city = town(scene, { curve, length, samples, art, taken, dot })

  // clearance: nothing may come within CLEAR of the line (cards are measured along their own width)
  const CLEAR = .9, violations = []
  for (const c of cards) {
    if (c.arch) continue
    const half = c.flap.children[1].scale.x / 2, turn = c.turn, ax = Math.cos(c.group.rotation.y), az = -Math.sin(c.group.rotation.y)
    for (const p of samples) {
      const rx = p.x - c.x, rz = p.z - c.z, t = turn ? 0 : Math.max(-half, Math.min(half, rx * ax + rz * az)), gap = Math.hypot(rx - ax * t, rz - az * t) - (turn ? half : 0)
      if (gap < CLEAR) { violations.push({ c, gap }); break }
    }
  }
  for (const { c } of violations) { scene.remove(c.group); cards.splice(cards.indexOf(c), 1) }
  if (import.meta.env.DEV) window.__clear = { removed: violations.map(v => [Math.round(v.c.x), Math.round(v.c.z), +v.gap.toFixed(1), v.c.h]), cards: cards.length, shops: stops.map(s => [Math.round(s.d), s.found]) }

  // a far town all round the horizon, travelling with the camera
  const horizon = new THREE.Group(); scene.add(horizon)
  // soft night haze along the eye line, so the town melts into the sky
  const haze = new THREE.Mesh(new THREE.CylinderGeometry(58, 58, 220, 48, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide,
    vertexShader: `varying vec3 d; void main(){ vec4 w = modelMatrix * vec4(position, 1.); d = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 d; void main(){ float e = normalize(d).y; gl_FragColor = vec4(.085, .115, .22, .8 * exp(-pow((e - .012) * 22., 2.))); }` }))
  haze.frustumCulled = false; horizon.add(haze)
  for (let i = 0; i < 10; i++) {
    const img = art['skyline_' + (1 + i % 2)], a = i / 10 * 6.283, width = 36
    const m = new THREE.Mesh(unit, new THREE.MeshBasicMaterial({ map: tex(copy(img)), alphaTest: .5, color: '#56648c', fog: false }))
    m.scale.set(width, width * img.height / img.width, 1); m.position.set(Math.sin(a) * 56, width * img.height / img.width / 2 - .6 + (i % 2) * .8, Math.cos(a) * 56); m.rotation.y = a + Math.PI; horizon.add(m)
  }

  // her tree: trunk, instanced needle cards, her ornaments where she put them. Grown by `grow(0..1)`, lit by `light(0..1)`
  let cfg = {}
  try { cfg = JSON.parse(localStorage.getItem('tree')) || {} } catch {}
  if (!cfg.items?.length) cfg.items = Array.from({ length: 14 }, (_, i) => ({ k: i % 12, u: Math.sin(i * 2.4) * .8, v: i / 15 })).concat({ k: 12, u: 0, v: 1 })
  function tree(extra = []) {
    const g = new THREE.Group(); g.position.copy(dot); g.scale.setScalar(1.75); scene.add(g)
    const bm = tex(copy(art.tex_bark)); bm.wrapS = bm.wrapT = THREE.RepeatWrapping; bm.repeat.set(2, 5)
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.08, .55, 11, 12, 1, true), new THREE.MeshBasicMaterial({ map: bm, color: '#8a7464' })); trunk.position.y = 5.5; g.add(trunk)
    const fir = tex(copy(art.fir_branch, 512, Math.round(512 * art.fir_branch.height / art.fir_branch.width))), geo = new THREE.PlaneGeometry(1, art.fir_branch.height / art.fir_branch.width)
    geo.translate(-.5, .25, 0) // hinge at the thick end of the branch (bottom right of the picture)
    const snow = tex(copy(art.fir_branch_snow, 512, Math.round(512 * art.fir_branch_snow.height / art.fir_branch_snow.width)))
    const N = 1200, needles = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: fir, alphaTest: .35, side: THREE.DoubleSide }), N), items = []
    const R = y => .35 + 3.9 * Math.max(0, 1 - (y - 1) / 10.2)
    const tips = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: snow, alphaTest: .35, side: THREE.DoubleSide, color: '#8fa6b4' }), N / 4); tips.frustumCulled = false; g.add(tips)
    for (let i = 0; i < N; i++) {
      // every 4th is a snowy outer bough; a third are short dark inner ones that hide the trunk
      const top = i % 4 === 0, core = !top && i % 3 === 0, f = i / N, tier = Math.floor(f * 16) / 16
      const y = .9 + Math.pow(f * .5 + tier * .5, 1.1) * 10.2 + (r() - .5) * .35, a = i * 2.39996, len = R(y) * (core ? .55 : .8 + r() * .35)
      items.push({ y: top ? y + .12 : y, a, len: top ? len * .96 : len, tier, top, d: r() * .25, droop: .22 + r() * .3, roll: (r() - .5) * 1.7 })
      needles.setColorAt(i, new THREE.Color().setRGB(.22, .5, .46).multiplyScalar(core ? .3 + r() * .2 : .6 + r() * .8))
    }
    needles.frustumCulled = false; g.add(needles)
    const q = new THREE.Object3D(); q.rotation.order = 'YZX'
    const piece = (name, size) => { const img = art[name]; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(copy(img)), transparent: true, alphaTest: .3 })); s.scale.set(size * img.width / img.height, size, 1); g.add(s); return s }
    const deck = kit3d(art, new THREE.SpriteMaterial({ map: radial('255,255,255'), blending: THREE.AdditiveBlending, depthWrite: false }))
    // exactly her page: u across the tree and v up it, as the book saved them. The face shows her picture; the back repeats it
    const deco = cfg.items.concat(extra).flatMap(it => (it.k === 12 ? [0] : [0, Math.PI]).map(side => {
      const star = it.k === 12, y = star ? 11.3 : 2.4 + it.v * 7.6, a = side + Math.asin(Math.max(-1, Math.min(1, it.u)) * .92), rr = star ? 0 : R(y) * 1.36 + .25
      const s = star ? deck.star(2.3) : deck.ornament(it.k, 1.12); s.position.set(Math.sin(a) * rr, y - (star ? 0 : .4), Math.cos(a) * rr); s.rotation.y = a; g.add(s)
      return { s, k: it.k, at: s.position.clone(), base: s.scale.clone(), f: star ? 1 : Math.max(0, Math.min(1, it.v)) }
    }))
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(22, 22), new THREE.MeshBasicMaterial({ map: radial('255,165,70'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); pool.rotation.x = -Math.PI / 2; pool.position.y = .08; g.add(pool)
    const gp = new Float32Array(420 * 3); for (let i = 0; i < 420; i++) { const f = i / 420, y = 2.2 + f * 8, a = f * 6.283 * 4.5, rr = R(y) * 1.3 + .1; gp.set([Math.sin(a) * rr, y - Math.abs(Math.sin(f * 110)) * .14, Math.cos(a) * rr], i * 3) }
    const garland = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(gp, 3)), new THREE.PointsMaterial({ map: radial('255,205,90'), size: .24, transparent: true, depthWrite: false })); g.add(garland)
    // under the tree: her snow and holly laid out as a lace skirt, and the parcels arriving one by one
    let drift
    { const prof = Array.from({ length: 13 }, (_, i) => { const u = i / 12; return new THREE.Vector2(.01 + u * 7.2, .55 * Math.cos(u * Math.PI / 2) ** 1.4) }).reverse()
      const geo = new THREE.LatheGeometry(prof, 48), at = geo.attributes.position, col = [], hi = new THREE.Color('#c3cde6'), lo = new THREE.Color('#4a5a86'), c = new THREE.Color()
      for (let i = 0; i < at.count; i++) { const rr = Math.hypot(at.getX(i), at.getZ(i)), a = Math.atan2(at.getZ(i), at.getX(i)); at.setY(i, at.getY(i) * (1 + .22 * Math.sin(a * 5) + .14 * Math.sin(a * 11))); c.copy(hi).lerp(lo, Math.min(1, (rr / 7.2) ** 2)); col.push(c.r, c.g, c.b) }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
      g.add(drift = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, vertexColors: true, side: THREE.DoubleSide, map: (() => { const m = tex(copy(art.snow)); m.wrapS = m.wrapT = THREE.RepeatWrapping; m.repeat.set(7, 3); return m })() }))) }
    const gifts = Array.from({ length: 11 }, (_, i) => { const s = piece('parcels_' + (1 + i % 5), 1), a = i * .571 + .25, rr = 3.7 + (i % 3) * .65, k = 1.25 + (i % 4) * .2; s.center.set(.5, .06); s.position.set(Math.sin(a) * rr, .15, Math.cos(a) * rr); s.material.color.setScalar(.85); return { s, base: s.scale.clone().multiplyScalar(k), f: i / 11 } })
    const cols = [['#ffc450', '#ff5a46', '#fff0c8'], ['#ffcd5a'], ['#78beff', '#e1f0ff'], ['#ff78aa', '#ffc8dc'], ['#ff463c', '#50dc78', '#5a96ff', '#ffd246']][cfg.hue || 0]
    const fairy = deck.lights(cfg.lamps ?? 2, cols, R, radial('255,255,255')); g.add(fairy.group)
    const ease = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v) }
    const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('255,180,80'), blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })); aura.position.y = 5.5; aura.scale.set(15, 17, 1); aura.renderOrder = -1; g.add(aura)
    // clip-on candles with stop-motion flames, one paper lily, and the robins that become the candlelight
    const candle = n => { const c = deck.candle(n); g.add(c); return c }
    const lone = candle(1), loneF = piece('flames_1', 1.1); lone.scale.setScalar(3.2); lone.position.set(0, 1.15, 2.5); loneF.position.set(0, 2.75, 2.5); lone.removeFromParent(); loneF.removeFromParent()
    const candles = Array.from({ length: 22 }, (_, i) => { const y = 2 + (i / 22) * 7.6, a = i * 2.39996, rr = R(y) * 1.3 + .2, c = candle(i), fl = piece('flames_' + (1 + i % 4), .6); c.position.set(Math.sin(a) * rr, y - .3, Math.cos(a) * rr); c.rotation.y = a; c.scale.setScalar(1.6); fl.position.copy(c.position).y += .76; return { c, fl } })
    const lily = piece('lily', 1.1); lily.position.set(-R(3.2) * .7, 3, R(3.2) * .85)
    // the burst: b 0..1. `out` is how far one bough has left the tree, `gone` the same for everything hung on it
    let b = 0, was = 0, paints
    // the top lets go first and the bottom grows back first
    let back = 0, wasBack = 0
    const rel = y => Math.max(0, Math.min(1, (1 - (y - .9) / 10.6) * .86))
    const out = at => ease((b - at) / .07) * (1 - ease((back - (1 - at) * .9) / .1))
    const flames = candles.slice(0, 4).map(c => c.fl.material.map)
    let grown = -1
    const flakes = assembly(g, items, tex(copy(art.goldleaf_1, 64, 64)))
    // her snow drifts up under the tree as the first leaf comes in, never all at once
    const arrive = (p, t, camera, height) => { const k = ease(p * 3.5); drift.material.opacity = k; drift.visible = k > 0; drift.scale.y = .2 + .8 * k; flakes(p, t, camera, height) }
    // glitter and sparks from every bough, ornament and candle as it lets go
    const boughs = items.map(it => ({ pos: new THREE.Vector3(Math.sin(it.a) * it.len * .7, it.y, Math.cos(it.a) * it.len * .7), at: rel(it.y) + it.d * .5 }))
    const extras = deco.map(d => ({ pos: d.at, at: rel(d.at.y) + .06 })).concat(candles.map(c => ({ pos: c.c.position, at: rel(c.c.position.y) })))
    const sparks = shatter(g, boughs, 12), flares = shatter(g, extras, 60)
    return {
      group: g, arrive,
      // where robin n leaves from, and lands again (a bough of this tree), and how far into the breaking it goes
      perch(n) { g.updateMatrixWorld(); const it = items[(n * 5 + Math.floor(n / 240)) % items.length]; return { pos: g.localToWorld(new THREE.Vector3(Math.sin(it.a) * it.len * .7, it.y, Math.cos(it.a) * it.len * .7)), rel: rel(it.y) + it.d * .5 } },
      grow(p, t) {
        lone.visible = loneF.visible = p < .15
        loneF.material.map = flames[Math.floor(t * 10) % 4]
        lily.visible = p > .5
        candles.forEach((c, i) => c.c.visible = p > .75 + i / 100)
        if (p === grown && b === was && back === wasBack) return
        grown = p; was = b; wasBack = back; gifts.forEach(d => { const k = ease((p - .55 - d.f * .4) * 12); d.s.visible = k > 0; d.s.scale.copy(d.base).multiplyScalar(k * (1 + .2 * Math.sin(k * Math.PI))) }); const gone = ease((b - .7) / .35) * (1 - ease(back / .3))
        trunk.scale.x = trunk.scale.z = 1 - gone; lily.scale.setScalar(1.1 * (1 - out(rel(3)))); candles.forEach(c => c.c.scale.setScalar(1.6 * (1 - out(rel(c.c.position.y))))); const front = Math.max(0, Math.min(1, (p - .12) / .68)); trunk.visible = front > 0; trunk.scale.y = Math.max(.001, .9 * front); trunk.position.y = 5.5 * trunk.scale.y // never ahead of the boughs
        let m = 0, n = 0
        items.forEach(it => { const x = Math.max(0, Math.min(1, (p - it.tier * .68) * 5)), k = x && 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2 // unfurl with overshoot
          const far = (1 - ease(x)) ** 1.5, turn = it.a + far * 3.5, reach = .1 + far * (2.5 + it.d * 9); q.position.set(Math.sin(turn) * reach, it.y - far * (1 + it.d * 6), Math.cos(turn) * reach); q.rotation.set(it.roll, it.a + Math.PI / 2, -it.droop - (1 - Math.min(1, k)) * 1.2); const o = out(rel(it.y) + it.d * .5); if (o) { q.position.x += Math.sin(it.a) * o * (2 + it.d * 8); q.position.z += Math.cos(it.a) * o * (2 + it.d * 8); q.position.y += o * (it.roll * 2 + .6); q.rotation.x += o * it.roll * 4; q.rotation.z += o * 2.5 }
          q.scale.setScalar(Math.max(.001, it.len * 1.15 * k * (1 - ease((o - .2) / .55)))); q.updateMatrix(); it.top ? tips.setMatrixAt(m++, q.matrix) : needles.setMatrixAt(n++, q.matrix) })
        needles.count = n; tips.instanceMatrix.needsUpdate = true
        needles.instanceMatrix.needsUpdate = true
        const forth = (.25 + .75 * ease((p - .7) / .24)) * (1 - ease((b - .12) / .45) * (1 - ease(back / .7))); fairy.group.visible = p > .7 && forth > .03; fairy.group.scale.set(forth, 1, forth)
        deco.forEach(d => { const x = Math.max(0, Math.min(1, (p - .56 - d.f * .34) * 9)), k = ease(x), out_ = x && 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2 // out from inside the boughs, a little past, and back
          const o = out(rel(d.at.y) + .06); d.s.visible = x > 0; d.s.position.set(d.at.x * (out_ + o * .6), d.at.y + o * 1.5, d.at.z * (out_ + o * .6)); d.s.scale.copy(d.base).multiplyScalar((.3 + .7 * k) * (1 - ease((o - .2) / .6))) })
      },
      // the tree breaks into robins from its own boughs, they wheel round, and fly home as candlelight
      burst(v, t, cam, returned = 0) {
        b = v; back = returned; sparks(b, back, cam); flares(b, back, cam)
        g.updateMatrixWorld() // the tree never turns: only the camera goes round it
        const c = g.worldToLocal(cam.position.clone()), f = Math.floor(t * 12), view = Math.atan2(c.x, c.z)
        deco.forEach(d => { if (d.k === 12) d.s.rotation.y = view })
        candles.forEach((cd, i) => { cd.fl.visible = cd.c.visible && out(rel(cd.c.position.y)) < .1; cd.fl.material.map = flames[(f + i) % 4] })
      },
      // dark: her tree is put out (candles, baubles and all) before she strikes the match
      light(v, t, on = v, dark = 0) {
        const dim = 1 - .82 * dark
        // every paint on the things hung there, remembered at full strength the first time
        paints ||= (() => { const m = new Set(); for (const o of deco.map(d => d.s).concat(candles.map(c => c.c), gifts.map(d => d.s))) o.traverse(x => x.material && m.add(x.material)); return [...m].map(m => [m, m.color.clone()]) })()
        for (const [m, c] of paints) m.color.copy(c).multiplyScalar(dim)
        candles.forEach((c, i) => { c.fl.material.opacity = 1; if (dark > .02 + (i % 7) * .12) c.fl.visible = false })
        garland.visible = grown > .6 && (b < .25 || back > .75) && dark < .6; garland.geometry.setDrawRange(0, Math.max(0, Math.round((grown - .6) / .35 * 420))); pool.material.opacity = on * .4 + v * .25; aura.material.opacity = v * .5; fairy.light(on, t); needles.material.color.setScalar((.9 + .7 * v) * dim); tips.material.color.setHex(0x8fa6b4).multiplyScalar(dim) },
    }
  }

  // flakes and steam
  const sprite = (name, s, op) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: mats[name] ||= tex(copy(art[name], 128, Math.round(128 * art[name].height / art[name].width))), depthWrite: false, opacity: op })); m.scale.setScalar(s); scene.add(m); return m }
  const flakes = Array.from({ length: 110 }, (_, i) => ({ s: sprite('snowflakes_' + (1 + i % 8), .05 + r() * .08, .35 + r() * .45), x: r() * 14, y: r() * 7, z: r() * 16 }))

  lights.build()
  return { art, K, brass, curve, length, at, near, start: START, bridges, dot, cards, glows, city, horizon, sky, night, flakes, stops, card, tree, sprite, facing, doll, copy }
}
