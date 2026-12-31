import { view as Q } from '../quality'
import { CROSS, HOOK, LANES, TOWER, W2 } from './path'
import { radial } from './world'
// the whole town in folded paper (real walls, gables, roofs), firs between, and the line that stays lit behind her
import * as THREE from 'three'
import { clockTower } from './tower'
import { canvas, rng } from '../kit'

function atlas(wall, roof, seed) {
  const r = rng(seed), a = canvas(512, 512), b = canvas(512, 512), g = a.getContext('2d'), l = b.getContext('2d')
  l.fillStyle = '#000'; l.fillRect(0, 0, 512, 512)
  g.fillStyle = wall; g.fillRect(0, 0, 512, 256); g.fillStyle = roof; g.fillRect(0, 256, 512, 256)
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < .5 ? '#0002' : '#e8dcbc12'; g.fillRect(r() * 512, r() * 512, 2 + r() * 9, 2) } // fibre
  const pane = (x, y, w, h) => {
    g.fillStyle = '#e8dcbc'; g.fillRect(x - 5, y - 5, w + 10, h + 12); g.fillStyle = '#1a1420'; g.fillRect(x, y, w, h)
    if (r() < .82) { const q = l.createLinearGradient(x, y, x, y + h); q.addColorStop(0, '#ffd27a'); q.addColorStop(1, '#d9701f'); l.fillStyle = q; l.fillRect(x, y, w, h); l.fillStyle = '#000'; l.fillRect(x + w / 2 - 2, y, 4, h); l.fillRect(x, y + h * .45, w, 4) }
    g.fillStyle = '#e8dcbc'; g.fillRect(x + w / 2 - 2, y, 4, h); g.fillRect(x, y + h * .45, w, 4)
  }
  // gable end (wall is the lower 2/3 of this square) and side wall (all of it)
  for (const x of [44, 156]) pane(x, 108, 54, 60)
  pane(108, 40, 40, 44); pane(40, 196, 50, 46); pane(166, 196, 50, 46); g.fillStyle = '#a82424'; g.fillRect(108, 188, 40, 68)
  for (const x of [286, 366, 446]) { pane(x, 50, 40, 62); pane(x, 160, 40, 62) }
  // slates, and snow lying from the ridge down
  g.strokeStyle = '#0006'; g.lineWidth = 3
  for (let y = 300; y < 512; y += 26) for (let x = (y / 26 % 2) * 16; x < 512; x += 32) { g.beginPath(); g.arc(x, y, 16, 0, Math.PI); g.stroke() }
  g.fillStyle = '#cfd8ea'; g.beginPath(); g.moveTo(0, 256); g.lineTo(512, 256); for (let x = 512; x >= 0; x -= 32) g.quadraticCurveTo(x + 16, 330 + r() * 70, x, 300 + r() * 40); g.fill()
  g.fillStyle = '#e8dcbc'; g.fillRect(0, 500, 512, 12); g.fillRect(256, 0, 7, 256); g.fillRect(505, 0, 7, 256) // die-cut edges
  return [a, b].map(c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t })
}

// 1 wide, 1 deep, walls 1 high, ridge at 1.55; front faces +z
function shape() {
  const pos = [], uv = []
  const tri = (...v) => v.forEach(([x, y, z, s, t]) => { pos.push(x, y, z); uv.push(s, t) })
  const quad = (a, b, c, d) => tri(a, b, c, a, c, d)
  for (const z of [.5, -.5]) {
    const p = ([x, y]) => [x * z * 2, y, z, (x + .5) / 2, .5 + y / 3]
    const [a, b, c, d, e] = [[-.5, 0], [.5, 0], [.5, 1], [0, 1.5], [-.5, 1]].map(p)
    tri(a, b, c, a, c, e, e, c, d)
  }
  for (const x of [.5, -.5]) quad([x, 0, x, .5, .5], [x, 0, -x, 1, .5], [x, 1, -x, 1, 1], [x, 1, x, .5, 1])
  for (const x of [.58, -.58]) quad([x, .94, .58, 0, 0], [x, .94, -.58, 1, 0], [0, 1.57, -.58, 1, .5], [0, 1.57, .58, 0, .5])
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g
}

// act 1: a lit town swells on the song's pulse (half a bar, first one .2 s in), the crest rippling out from the robin
export const PULSE = 1.2308, BEAT = .2, RIPPLE = 90
export const swell = (s, d) => Math.pow(.5 + .5 * Math.cos(6.2832 * (s - BEAT - d / RIPPLE) / PULSE), 3)
// the tower's tolls, each a ring of light running out over the town
export const RING = 42, TOLLS = [1, .6, .45], GAP = 3 * PULSE // slow enough to watch each ring cross the town
export const toll = (s, T, d) => TOLLS.reduce((sum, a, i) => { const u = s - T - i * GAP; return u > 0 ? sum + a * Math.exp(-(((d - u * RING) / 6) ** 2)) * Math.exp(-u * .25) : sum }, 0)
const tollGl = `uniform float uToll, uBurst, uBurstK; uniform vec2 uTree; float toll(vec2 at){ float d = distance(at, vec2(${TOWER[0]}., ${TOWER[1]}.)), sum = 0.;
  for (int i = 0; i < 3; i++) { float u = uNow - uToll - float(i) * ${GAP.toFixed(4)}; if (u > 0.) sum += (i == 0 ? 1. : i == 1 ? .45 : .3) * exp(-pow((d - u * ${RING}.) / 6., 2.) - u * .25); }
  { float u = uNow - uBurst; if (u > 0.) sum += uBurstK * smoothstep(0., .4, u) * exp(-pow((distance(at, uTree) - u * 40.) / 7., 2.) - u * .2); } return sum; }
float boost(vec2 at){ return smoothstep(0., .8, uNow - uToll - distance(at, vec2(${TOWER[0]}., ${TOWER[1]}.)) / ${RING}.); }`
const swellGl = `uniform vec2 uBird; float swell(vec2 at){ return pow(.5 + .5 * cos(6.2832 * (uNow - ${BEAT} - distance(at, uBird) / ${RIPPLE}.) / ${PULSE}), 3.); }`

const vertexShader = `attribute vec2 aWhen; attribute float aWake, aRed; varying float vRed; uniform float uPass, uWave, uTall, uNow, uDusk, uIn; varying vec2 vUv; varying float vLit, vAct;
#include <fog_pars_vertex>
${swellGl}
${tollGl}
varying float vSwell;
void main(){ vUv = uv; vSwell = swell(instanceMatrix[3].xz) + 2.2 * toll(instanceMatrix[3].xz); vLit = max(1. - smoothstep(uPass - .01, uPass + .01, aWhen.x), smoothstep(aWhen.y, aWhen.y + .06, uWave * 1.06));
  // act 1 of the finale: each house wakes at its own moment (aWake), with a flare that settles to a warm glow
  float age = uNow - aWake; vAct = step(0., uNow) * uIn; vRed = aRed; float k = smoothstep(0., 1.3, age); vLit = mix(vLit, k * (1. + .9 * boost(instanceMatrix[3].xz)) * (1. - .68 * uDusk), vAct); // squared: even to the eye
  vec3 p = position; p.y *= uTall; vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`
const fragmentShader = `uniform sampler2D map, glow; varying vec2 vUv; varying float vLit, vAct, vRed, vSwell;
#include <fog_pars_fragment>
void main(){ vec3 skin = texture2D(map, vUv).rgb, win = texture2D(glow, vUv).rgb; gl_FragColor = vec4(skin * vec3(.5, .55, .75) + win * (.1 + vLit * 1.15), 1.);
  // act 1: walls stay in the night; only the windows light, with a soft spill round them. some houses burn red
  if (vAct > 0.) { vec3 tint = mix(vec3(1.), vec3(1.5, .28, .2), vRed); gl_FragColor.rgb = mix(gl_FragColor.rgb, skin * (vec3(.13, .16, .32) + vLit * tint * .14) + win * tint * vLit * (1.7 + 1.5 * vSwell), vAct); }
  #include <colorspace_fragment>
  #include <fog_fragment>
}`

export function town(scene, { curve, length, samples, art, taken, dot }) {
  const r = rng(73), o = new THREE.Object3D(), geo = shape()
  const nearest = (x, z) => { let m = 1e9, at = 0; for (let i = 0; i < samples.length; i++) { const p = samples[i], d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < m) { m = d; at = i } } return [Math.sqrt(m), at] }
  const U = { uToll: { value: 1e6 }, uBurst: { value: 1e6 }, uBurstK: { value: 1 }, uTree: { value: new THREE.Vector2() }, uIn: { value: 1 }, uNow: { value: -1 }, uDusk: { value: 0 }, uBird: { value: new THREE.Vector2() }, uPass: { value: -1 }, uWave: { value: 0 }, main: { value: 1 }, fill: { value: .001 } }
  const skins = [['#5d2b30', '#2a2740'], ['#33405e', '#3d2026'], ['#6b5236', '#232c3f']].map(([a, b], i) => atlas(a, b, 5 + i))
  const mats = ['main', 'fill'].map(set => skins.map(([map, glow]) => new THREE.ShaderMaterial({ vertexShader, fragmentShader, fog: true, side: THREE.DoubleSide,
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), map: { value: map }, glow: { value: glow }, uPass: U.uPass, uWave: U.uWave, uNow: U.uNow, uDusk: U.uDusk, uBird: U.uBird, uToll: U.uToll, uBurst: U.uBurst, uBurstK: U.uBurstK, uTree: U.uTree, uTall: U[set] } })))

  // instances are gathered in tiles, so only the tiles in view are drawn
  const bins = new Map(), firs = new Map()
  const put = (bag, key, v) => { if (!bag.has(key)) bag.set(key, []); bag.get(key).push(v) }
  const tile = (x, z) => `${Math.floor(x / 90)},${Math.floor(z / 90)}`
  // her tree, the ground the finale camera looks across, and the two of them
  const open = (x, z) => Math.hypot(x - TOWER[0], z - TOWER[1]) > 30 && Math.hypot(x - dot.x, z - dot.z) > 17 && !(Math.abs(x - dot.x) < 22 && z > dot.z && z - dot.z < 55)
  const free = (x, z) => taken.every(([a, b, d]) => Math.hypot(x - a, z - b) > d + 2)
  const home = (set, x, z, s, d, i, face) => {
    const p = samples[i], low = Math.hypot((x - dot.x) / 38, (z - dot.z) / 24) < 1 ? .7 : 1
    put(bins, `${set}|${Math.floor(r() * 3)}|${tile(x, z)}`, { x, z, ry: face ?? (d < 30 ? Math.atan2(p.x - x, p.z - z) : Math.floor(r() * 4) * Math.PI / 2 + (r() - .5) * .3),
      sx: (2.8 + r() * 1.2) * s, sy: (1.9 + r() * 1.5) * s * low, sz: (2.6 + r()) * s, when: d < 22 && set === 'main' ? i / (samples.length - 1) : 2, far: Math.min(.93, Math.hypot(x - dot.x, z - dot.z) / 270) })
  }
  const laneDist = (x, z) => Math.min(...LANES.map(([ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - dx * u, z - az - dz * u) }))
  // a tidy row of fronts down each side of the two lanes
  for (const [ax, az, bx, bz] of LANES) {
    const len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len
    for (let t = -2; t <= len + 2; t += 5) for (const side of [-1, 1]) { const x = ax + ux * t - uz * side * 6, z = az + uz * t + ux * side * 6, [d, i] = nearest(x, z); home('main', x, z, 1, d, i, Math.atan2(uz * side, -ux * side)) }
  }
  for (let gz = -200; gz < 190; gz += 6.2) for (let gx = -250; gx < 250; gx += 6) {
    const x = gx + (r() - .5) * 2.2, z = gz + (r() - .5) * 1.6, [d, i] = nearest(x, z)
    if (d < 7 || !open(x, z) || !free(x, z) || laneDist(x, z) < 9) continue
    if (r() < .17) put(firs, `${Math.floor(r() * 4)}|${tile(x, z)}`, { x, z, h: 3.4 + r() * 2.8 })
    else home('main', x, z, 1, d, i)
  }
  // further out, bigger and sparser folded houses, so no edge of the town is ever in view
  for (let gz = -900; gz < 480; gz += 11.5) for (let gx = -520; gx < 520; gx += 11) {
    if (gx >= -250 && gx < 250 && gz >= -200 && gz < 190) continue
    const x = gx + (r() - .5) * 4, z = gz + (r() - .5) * 3
    if (r() > .1) home('main', x, z, 1.75, 999, 0)
  }
  // the strip beside the line belongs to the card houses; seen from the sky, small folded ones stand up in their place
  for (let i = 0; i < samples.length; i += 5) for (const side of [-4.6, 4.6]) {
    const a = samples[i], b = samples[Math.min(samples.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1
    const x = a.x - (b.z - a.z) / l * side, z = a.z + (b.x - a.x) / l * side, [d, j] = nearest(x, z)
    if (d > 4 && open(x, z)) home('fill', x, z, .62, d, j)
  }

  const fill = [], homes = [], wakes = [] // for act 1: every house, and the mesh slots that hold its wake time
  const redAt = (x, z) => ((Math.abs(Math.sin(x * 12.9898 + z * 78.233)) * 43758.5453) % 1) < .22 ? 1 : 0
  for (const [key, list] of bins) {
    const [set, skin] = key.split('|'), g = geo.clone(), m = new THREE.InstancedMesh(g, mats[set === 'fill' ? 1 : 0][+skin], list.length)
    g.setAttribute('aWhen', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(h => [h.when, h.far])), 2))
    list.forEach((h, i) => { o.position.set(h.x, 0, h.z); o.rotation.set(0, h.ry, 0); o.scale.set(h.sx, h.sy, h.sz); o.updateMatrix(); m.setMatrixAt(i, o.matrix) })
    const wake = new THREE.InstancedBufferAttribute(new Float32Array(list.length).fill(1e6), 1); g.setAttribute('aWake', wake)
    g.setAttribute('aRed', new THREE.InstancedBufferAttribute(new Float32Array(list.map(h => redAt(h.x, h.z))), 1))
    wakes.push({ wake, list }); if (set === 'main') homes.push(...list)
    m.computeBoundingSphere(); if (set === 'fill') { m.visible = false; fill.push(m) } scene.add(m)
  }
  // a halo round every house: the house itself hides the middle, so only the glow round it shows
  const hg = new THREE.BufferGeometry(), hu = { uIn: U.uIn, uBurst: U.uBurst, uBurstK: U.uBurstK, uTree: U.uTree, uToll: U.uToll, uNow: U.uNow, uDusk: U.uDusk, uBird: U.uBird, uH: { value: 1600 } }
  hg.setAttribute('position', new THREE.Float32BufferAttribute(homes.flatMap(h => [h.x, h.sy * .8, h.z]), 3))
  hg.setAttribute('aSize', new THREE.Float32BufferAttribute(homes.map(h => h.sx * 3.5), 1))
  hg.setAttribute('aRed', new THREE.Float32BufferAttribute(homes.map(h => redAt(h.x, h.z)), 1))
  const hw = new THREE.Float32BufferAttribute(new Float32Array(homes.length).fill(1e6), 1); hg.setAttribute('aWake', hw)
  const halos = new THREE.Points(hg, new THREE.ShaderMaterial({ uniforms: hu, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aSize, aRed, aWake; uniform float uNow, uDusk, uH, uIn; varying float vA, vR; ${swellGl}
      ${tollGl}
      void main(){ vec4 m = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; vR = aRed;
        float k = smoothstep(0., 1.3, uNow - aWake); vA = uIn * step(0., uNow) * k * (1. + .9 * boost(position.xz)) * (.68 + .7 * swell(position.xz) + 2. * toll(position.xz)) * (1. - .85 * uDusk) * exp(m.z * .004); gl_PointSize = min(220., aSize * projectionMatrix[1][1] * uH * .5 / -m.z); }`,
    fragmentShader: `varying float vA, vR; void main(){ float d = length(gl_PointCoord - .5) * 2.; if (d > 1. || vA < .01) discard;
        gl_FragColor = vec4(mix(vec3(1., .62, .18), vec3(1., .12, .08), vR), pow(1. - d, 2.) * .52 * vA); }` }))
  halos.frustumCulled = false; scene.add(halos)
  // and the light it throws out of its front, lying on the snow and the cobbles
  const lit = homes.filter(h => Math.abs(h.x) < 260 && h.z > -210 && h.z < 200), pg = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2))
  pg.instanceCount = lit.length
  pg.setAttribute('aAt', new THREE.InstancedBufferAttribute(new Float32Array(lit.flatMap(h => [h.x + Math.sin(h.ry) * h.sz * .8, h.z + Math.cos(h.ry) * h.sz * .8, h.sx * 3.1])), 3))
  pg.setAttribute('aRed', new THREE.InstancedBufferAttribute(new Float32Array(lit.map(h => redAt(h.x, h.z))), 1))
  const pw = new THREE.InstancedBufferAttribute(new Float32Array(lit.length).fill(1e6), 1); pg.setAttribute('aWake', pw)
  const spill = new THREE.Mesh(pg, new THREE.ShaderMaterial({ uniforms: hu, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 aAt; attribute float aRed, aWake; uniform float uNow, uDusk, uIn; varying float vA, vR; varying vec2 vUv; ${swellGl}
      ${tollGl}
      void main(){ vUv = uv; vR = aRed; float k = smoothstep(0., 1.3, uNow - aWake); vec3 p = vec3(aAt.x + position.x * aAt.z, .16, aAt.y + position.z * aAt.z);
        vec4 m = modelViewMatrix * vec4(p, 1.); vA = uIn * step(0., uNow) * k * (1. + .9 * boost(aAt.xy)) * (.8 + .35 * swell(aAt.xy) + toll(aAt.xy)) * (1. - .7 * uDusk) * exp(m.z * .004); gl_Position = projectionMatrix * m; }`,
    fragmentShader: `varying float vA, vR; varying vec2 vUv; void main(){ vec2 p = vUv * 2. - 1.; float a = max(0., exp(-dot(p, p) * 3.6) - .027) * vA; if (a < .004) discard;
        gl_FragColor = vec4(mix(vec3(1., .56, .13), vec3(1., .3, .03), vR), a * .34); }` }))
  spill.frustumCulled = false; spill.renderOrder = 1; scene.add(spill)
  const woods = new THREE.Group(); scene.add(woods)
  const cross = new THREE.BufferGeometry(), xp = [], xu = []
  for (const [ax, az] of [[.5, 0], [0, .5]]) for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { xp.push(ax * (s * 2 - 1), t, az * (s * 2 - 1)); xu.push(s, t) }
  cross.setAttribute('position', new THREE.Float32BufferAttribute(xp, 3)); cross.setAttribute('uv', new THREE.Float32BufferAttribute(xu, 2))
  const fm = [1, 2, 3, 4].map(n => { const t = new THREE.Texture(art['trees_' + n]); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return new THREE.MeshBasicMaterial({ map: t, alphaTest: .5, side: THREE.DoubleSide, color: '#8a98b8' }) })
  for (const [key, list] of firs) {
    const k = +key.split('|')[0], img = art['trees_' + (k + 1)], m = new THREE.InstancedMesh(cross, fm[k], list.length)
    list.forEach((f, i) => { const w = f.h * img.width / img.height; o.position.set(f.x, 0, f.z); o.rotation.set(0, i * 2.4, 0); o.scale.set(w, f.h, w); o.updateMatrix(); m.setMatrixAt(i, o.matrix) })
    m.computeBoundingSphere(); woods.add(m)
  }

  // ---- the streets: a strip of paper cobbles with a pale kerb down each lane
  const cob = canvas(256, 256), cg = cob.getContext('2d')
  cg.fillStyle = '#2b3147'; cg.fillRect(0, 0, 256, 256)
  for (let y = 0; y < 256; y += 21) for (let x = (y / 21 % 2) * 14 - 14; x < 256; x += 28) { cg.fillStyle = ['#4a5170', '#56597a', '#414a68'][Math.floor(r() * 3)]; cg.beginPath(); cg.roundRect(x + 2, y + 2, 24, 17, 6); cg.fill() }
  cg.globalAlpha = .3; cg.drawImage(art.snow, 0, 0, 256, 256); cg.globalAlpha = 1
  cg.fillStyle = '#9aa8c8'; for (const x of [0, 236]) { cg.fillRect(x, 0, 20, 256) } cg.fillStyle = '#10162c'; for (const x of [20, 232]) cg.fillRect(x, 0, 4, 256)
  const cobbles = new THREE.CanvasTexture(cob); cobbles.colorSpace = THREE.SRGBColorSpace; cobbles.anisotropy = 4; cobbles.wrapS = cobbles.wrapT = THREE.RepeatWrapping
  for (const [ax, az, bx, bz] of LANES) {
    const len = Math.hypot(bx - ax, bz - az) + 8, map = cobbles.clone(); map.repeat.set(1, len / 4.6); map.needsUpdate = true
    const road = new THREE.Mesh(new THREE.PlaneGeometry(6.4, len).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map, color: '#a9b4d6' }))
    road.position.set((ax + bx) / 2, .07, (az + bz) / 2); road.rotation.y = Math.atan2(bx - ax, bz - az); scene.add(road)
  }
  // ---- snow lying in layers of cut paper: drifts over the open ground, banks along the kerbs
  const layer = seed => { // one torn drift: its shadow, its pale edge, its face
    const q = rng(seed), c = canvas(256, 256), g = c.getContext('2d'), rim = Array.from({ length: 13 }, () => 78 + q() * 36)
    const blob = (dx, dy, k, fill) => { g.fillStyle = fill; g.beginPath(); for (let i = 0; i <= 13; i++) { const a = i / 13 * 6.283, a2 = (i - .5) / 13 * 6.283, p = rim[i % 13] * k; if (!i) g.moveTo(128 + dx + p, 128 + dy); else g.quadraticCurveTo(128 + dx + Math.cos(a2) * p * 1.14, 128 + dy + Math.sin(a2) * p * 1.14, 128 + dx + Math.cos(a) * p, 128 + dy + Math.sin(a) * p) } g.fill() }
    blob(8, 10, 1, '#0a102877'); blob(0, 0, 1, '#d3dcee')
    // its face is the torn-paper snow of her town, so it sits in the same material as the ground
    g.save(); blob(-1, -2, .94, '#aebbda'); g.clip(); g.globalAlpha = .9; g.drawImage(art.snow, q() * 300, q() * 300, 440, 440, 0, 0, 256, 256)
    const sh = g.createRadialGradient(100, 90, 20, 128, 128, 122); sh.addColorStop(0, '#ffffff30'); sh.addColorStop(1, '#2a3a6a70'); g.globalAlpha = 1; g.fillStyle = sh; g.fillRect(0, 0, 256, 256); g.restore()
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t
  }
  const flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), piles = [[], [], []]
  const clear = (x, z) => Math.hypot(x - TOWER[0], z - TOWER[1]) > 30 && Math.hypot(x - dot.x, z - dot.z) > 14 && !(Math.abs(x - dot.x) < 9 && z > dot.z && z - dot.z < 48) && laneDist(x, z) > 5 && nearest(x, z)[0] > 3.4
  for (let gz = -200; gz < 190; gz += 6.8) for (let gx = -250; gx < 250; gx += 6.8) {
    const x = gx + (r() - .5) * 6, z = gz + (r() - .5) * 6
    const room = nearest(x, z)[0]
    if (r() < .15 || !clear(x, z)) continue
    const w = Math.min(3 + r() * 4.5, (room - 1.8) * 1.7), d = w * (.55 + r() * .4), turn = r() * 6.283, kind = Math.floor(r() * 3)
    for (let k = 0; k < 3; k++) piles[(kind + k) % 3].push({ x: x + k * .25, z: z - k * .2, y: .1 + k * .17, w: w * (1 - k * .27), d: d * (1 - k * .27), turn: turn + k * 1.3 })
  }
  for (const [ax, az, bx, bz] of LANES) { const len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len
    for (let t = 0; t <= len; t += 2.6) for (const side of [-1, 1]) piles[Math.floor(r() * 3)].push({ x: ax + ux * t - uz * side * 3.7, z: az + uz * t + ux * side * 3.7, y: .14 + r() * .1, w: 1.5 + r(), d: 2.4 + r() * 1.4, turn: Math.atan2(ux, uz) + (r() - .5) * .3 }) }
  piles.forEach((list, k) => {
    const m = new THREE.InstancedMesh(flat, new THREE.MeshBasicMaterial({ map: layer(31 + k), color: '#93a2c8', transparent: true, alphaTest: .05, depthWrite: false }), list.length)
    list.forEach((p, i) => { o.position.set(p.x, p.y, p.z); o.rotation.set(0, p.turn, 0); o.scale.set(p.w, 1, p.d); o.updateMatrix(); m.setMatrixAt(i, o.matrix) })
    m.renderOrder = -1; m.computeBoundingSphere(); scene.add(m)
  })

  // the lit line: a soft gold ribbon that is only drawn as far as the engine has been
  const N = Math.ceil(length / .7), pos = [], off = [], edge = [], idx = [], p = new THREE.Vector3()
  for (let i = 0; i <= N; i++) {
    curve.getPointAt(i / N, p); const t = curve.getTangentAt(i / N)
    for (const s of [-1, 1]) { pos.push(p.x, p.y + .16, p.z); off.push(-t.z * s, 0, t.x * s); edge.push(s) }
    if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3) }
  }
  const lg = new THREE.BufferGeometry()
  lg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); lg.setAttribute('aOff', new THREE.Float32BufferAttribute(off, 3)); lg.setAttribute('aEdge', new THREE.Float32BufferAttribute(edge, 1)); lg.setIndex(idx); lg.setDrawRange(0, 0)
  const uW = { value: .4 }, uK = { value: 1 }
  const line = new THREE.Mesh(lg, new THREE.ShaderMaterial({ uniforms: { uW, uK }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 aOff; attribute float aEdge; uniform float uW; varying float vE; void main(){ vE = aEdge; gl_Position = projectionMatrix * modelViewMatrix * vec4(position + aOff * uW, 1.); }`,
    fragmentShader: `uniform float uK; varying float vE; void main(){ float a = 1. - abs(vE); gl_FragColor = vec4(1., .72 + .2 * a, .32 + .4 * a, (a * a * .9 + a * .25) * uK); }` }))
  line.frustumCulled = false; scene.add(line)

  // the last lighting: her name in his own handwriting, warm gold that flows. The tree is the dot of the i.
  const nv = [], no = [], ne = [], nd = [], ni = [], run = length, n = Math.ceil(length / .6)
  for (let i = 0; i <= n; i++) {
    curve.getPointAt(i / n, p); const d = curve.getTangentAt(i / n), at = length * i / n
    for (const side of [-1, 1]) { nv.push(p.x, p.y + .3, p.z); no.push(-d.z * side, 0, d.x * side); ne.push(side); nd.push(at) }
    if (i < n) { const k = i * 2; ni.push(k, k + 1, k + 2, k + 2, k + 1, k + 3) }
  }
  // the curl on the c is light only: it grows off the top of the letter as the writing passes, and ends in a round drop
  const curl = new THREE.CatmullRomCurve3(HOOK.map(q => { const [x, z] = W2(q); return new THREE.Vector3(x, .3, z) }), false, 'centripetal'), curlLen = curl.getLength(), cn = Math.ceil(curlLen / .5)
  let join = 0, near = 1e9
  for (let i = 0; i <= n; i++) { curve.getPointAt(i / n, p); const d = p.distanceTo(curl.points[0]); if (d < near) { near = d; join = length * i / n } }
  const c0 = nv.length / 3
  for (let i = 0; i <= cn; i++) {
    curl.getPointAt(i / cn, p); const d = curl.getTangentAt(i / cn)
    for (const side of [-1, 1]) { nv.push(p.x, p.y, p.z); no.push(-d.z * side, 0, d.x * side); ne.push(side); nd.push(join + curlLen * i / cn) }
    if (i < cn) { const k = c0 + i * 2; ni.push(k, k + 1, k + 2, k + 2, k + 1, k + 3) }
  }
  // and the crossbar of the A, which is light only
  const bar = new THREE.CatmullRomCurve3(CROSS.map(q => { const [x, z] = W2(q); return new THREE.Vector3(x, .3, z) }), false, 'centripetal'), barLen = bar.getLength(), bn = Math.ceil(barLen / .6), base = nv.length / 3
  for (let i = 0; i <= bn; i++) {
    bar.getPointAt(i / bn, p); const d = bar.getTangentAt(i / bn)
    for (const side of [-1, 1]) { nv.push(p.x, p.y, p.z); no.push(-d.z * side, 0, d.x * side); ne.push(side); nd.push(run + barLen * i / bn) }
    if (i < bn) { const k = base + i * 2; ni.push(k, k + 1, k + 2, k + 2, k + 1, k + 3) }
  }
  const ng = new THREE.BufferGeometry()
  for (const [k, a, n] of [['position', nv, 3], ['aOff', no, 3], ['aEdge', ne, 1], ['aDist', nd, 1]]) ng.setAttribute(k, new THREE.Float32BufferAttribute(a, n))
  ng.setIndex(ni)
  const nu = { uT: { value: 0 }, uEnd: { value: 0 }, uHalf: { value: 4.2 }, uGain: { value: 1 } }
  const gold = new THREE.Mesh(ng, new THREE.ShaderMaterial({ uniforms: nu, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `uniform float uHalf; attribute vec3 aOff; attribute float aEdge, aDist; varying float vE, vD; void main(){ vE = aEdge; vD = aDist; gl_Position = projectionMatrix * modelViewMatrix * vec4(position + aOff * uHalf, 1.); }`,
    fragmentShader: `uniform float uT, uEnd, uGain; varying float vE, vD; void main(){ if (vD > uEnd) discard; float a = 1. - abs(vE);
      float flow = .5 + .5 * sin(vD * .16 - uT * 3.) * sin(vD * .047 - uT * 1.3);
      vec3 col = mix(vec3(.95, .5, .0), vec3(1., .72, .07), smoothstep(.55, .95, a) * (.6 + .4 * flow));
      float glow = pow(a, 3.) * .34 + smoothstep(.62, .9, a) * (.6 + .3 * flow);
      gl_FragColor = vec4(col, glow * uGain * smoothstep(0., 9., uEnd - vD + 3.)); }` }))
  const head = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('255,196,40'), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false })); head.scale.setScalar(9)
  const drop = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('255,204,40'), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false }))
  drop.position.copy(curl.points.at(-1)); drop.scale.setScalar(9)
  gold.frustumCulled = false; scene.add(gold, head, drop)

  const tower = clockTower(scene)
  return {
    // the town clock; strikes are when it tolls in act 1
    burst(at, k = 1) { U.uBurstK.value = k; U.uTree.value.set(at.x, at.z); U.uBurst.value = U.uNow.value },
    ring(t, strikes) { U.uToll.value = strikes[0]; tower.update(t, strikes) },
    // act 1 of the finale: every house wakes at time(x, z) seconds; now < 0 switches the act off
    homes,
    wake(time) { homes.forEach((h, i) => hw.array[i] = time(h.x, h.z)); hw.needsUpdate = true
      lit.forEach((h, i) => pw.array[i] = time(h.x, h.z)); pw.needsUpdate = true
      for (const { wake, list } of wakes) { list.forEach((h, i) => wake.array[i] = time(h.x, h.z)); wake.needsUpdate = true } },
    intro(k) { U.uIn.value = k; if (k < 1) uK.value = 1 - k },
    now(t, dusk = 0, bird) { if (bird) U.uBird.value.set(bird.x, bird.z); hu.uH.value = innerHeight * Math.min(2, devicePixelRatio) * Q.scale; halos.visible = spill.visible = t >= 0; U.uNow.value = t; U.uDusk.value = dusk }, // dusk: the town hushes while the tree forms
    // high: 1 seen from the sky (broad, over the roofs), 0 at street level (a narrow strip that houses and the tree hide)
    trace(write, high = 1) {
      nu.uHalf.value = 1.1 + 3.1 * high; nu.uGain.value = .55 + .45 * high; gold.material.depthTest = high < .5
      const at = Math.min(1, write) * (run + barLen)
      nu.uEnd.value = write > 0 ? at : -1; nu.uT.value = performance.now() / 1000
      head.visible = write > 0 && write < 1
      drop.visible = at > join + curlLen; drop.material.depthTest = gold.material.depthTest; drop.scale.setScalar(3 + 6 * high)
      if (head.visible) (at > run ? bar.getPointAt(Math.min(1, (at - run) / barLen), head.position) : curve.getPointAt(at / run, head.position)).y += 1
    },
    // lit: metres of line behind her; wave: the whole-town lighting; rise: fill houses; fold: the town lying flat; width: of the lit line
    update(lit, wave, rise, fold, width, bright = 1) {
      uK.value = bright
      U.uPass.value = lit > 0 ? lit / length : -1; U.uWave.value = wave; uW.value = width
      U.main.value = Math.max(.001, fold); U.fill.value = Math.max(.001, rise * fold); woods.scale.y = Math.max(.001, fold)
      for (const m of fill) m.visible = rise > 0
      lg.setDrawRange(0, Math.round(Math.min(1, Math.max(0, lit / length)) * N) * 6)
    },
  }
}
