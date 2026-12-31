// her tap: gold rings run out from where her tree will stand, the star charges, and on the song's surge the light bursts,
// scatters, and fireworks go up all round the town, some of them opening as soft hearts. r = seconds since the tap,
// b = seconds since the surge (below 0 until then).
import * as THREE from 'three'
import { canvas, rng, sfx } from '../kit'
import { tex, radial } from './world'
import { CONTROLS } from '../content'

const NEAR = 11, FAR = 6 // seconds before a sky shell goes up again: round her tree, out over the town
const vert = `
attribute float aLoop; // 0 = once. Otherwise a sky shell that goes up again every aLoop seconds until the end
attribute vec3 aAt, aDir, aCol; attribute vec4 aSeed; // aSeed: time, reach, lag, kind (0 sphere, 1 heart, 2 the great burst)
uniform float uB, uScale, uSize, uDim; varying vec3 vCol; varying float vA;
void main() {
  float kind = aSeed.w, lag = aSeed.z, t = uB - aSeed.x, high = smoothstep(40., 420., cameraPosition.y); // high: seen from the sky
  if (aLoop > .5) { t -= 3.; t = t < -1.3 ? -9. : mod(t + 1.3, aLoop) - 1.3; }
  float age = t - lag * .055, heart = step(.5, kind) * step(kind, 1.5);
  vec3 p = aAt; float a = 0., size = 1.3;
  if (age < 0.) { float k = 1. + age / 1.3; // the rocket climbing: only a few points of each shell ride it
    if (kind < 1.5 && k > 0. && aDir.z > .955) { p.y = mix(1., aAt.y, 1. - (1. - k) * (1. - k)); p.x += sin(k * 9. + aAt.z) * .5; a = .7 * k; size = .7; } }
  else {
    float grow = kind > 1.5 ? 1. - exp(-age * age * 1.6) : 1. - exp(-(heart > .5 ? 3.2 : 2.4) * age), life = kind > 1.5 ? 3.4 : heart > .5 ? 3.6 : 2.8;
    vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    p += (heart > .5 ? right * aDir.x + up * aDir.y : aDir) * aSeed.y * grow * (1. + 2.2 * high); // wider from far up, so each still reads as a firework
    p.y -= age * age * (heart > .5 ? .45 : 1.1);
    a = (1. - smoothstep(life * .45, life, age)) * (1. - lag / 6.5) * (.7 + .3 * sin(age * 23. + aDir.x * 40.) * step(1., age));
    if (kind > 1.5) a *= smoothstep(0., .7, age);
    size = kind > 1.5 ? 1.2 : 1.6;
  }
  vec4 mv = viewMatrix * modelMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; vCol = aCol; vA = a * (1. + .8 * high) * uDim;
  if (aLoop > ${NEAR - 1}.) vA *= 1. - .8 * high; // the ones round her tree fade from the sky, so her name reads
  gl_PointSize = a > .01 ? clamp(size * (1. + 2.6 * high) * (1. - lag * .1) * uScale / -mv.z, 1.5 + 2.5 * high, 24.) * uSize : 0.;
}`
const frag = `
varying vec3 vCol; varying float vA;
void main() { float d = length(gl_PointCoord - .5) * 2.; float a = (smoothstep(.5, .1, d) + exp(-d * d * 4.) * .35) * vA; if (a < .01) discard;
  gl_FragColor = vec4(mix(vCol, vec3(1., .93, .75), smoothstep(.35, 0., d) * .7), a); }`

export function burst(scene, dot, star) {
  const K = CONTROLS.finale, r = rng(5), at = [], dir = [], col = [], seed = [], loop = [], TAIL = 6
  const hues = ['#ffbe45', '#e8432c', '#ffe9b8', '#ff8a2a'].map(h => new THREE.Color(h))
  const shell = (c, t, reach, kind, hue, n, again = 0) => { // again: seconds between repeats
    for (let i = 0; i < n; i++) {
      let d
      if (kind === 1) { const q = i / n * 6.2832, s = i % 3 ? 1 : .86; d = [16 * Math.sin(q) ** 3 / 16 * s, (13 * Math.cos(q) - 5 * Math.cos(2 * q) - 2 * Math.cos(3 * q) - Math.cos(4 * q)) / 16 * s, r()] }
      else { const z = r() * 2 - 1, a = r() * 6.2832, m = Math.sqrt(1 - z * z), s = .75 + r() * .25; d = [Math.cos(a) * m * s, z * s, Math.sin(a) * m * s] }
      if (kind < 2 && i % 40 === 0) d[2] = .96 + r() * .04 // these few are the rocket
      const colour = kind === 2 ? hues[i % 3 === 1 ? 2 : i % 7 === 0 ? 3 : 0] : hues[hue]
      for (let j = 0; j < (again ? 4 : TAIL); j++) { loop.push(again); at.push(c.x, c.y, c.z); dir.push(...d); col.push(colour.r, colour.g, colour.b); seed.push(t, reach, j, kind) }
    }
  }
  shell(star, 0, 46, 2, 0, 420); shell(star, .35, 24, 2, 0, 160) // the light exploding and scattering
  for (let i = 0; i < K.fireworks; i++) {
    const a = i * 2.39996, far = 34 + r() * 34, heart = i % 4 === 2
    shell(new THREE.Vector3(dot.x + Math.sin(a) * far, (heart ? 36 : 31) + r() * 17, dot.z + Math.cos(a) * far), 1 + i * 18 / K.fireworks + r() * .5, heart ? 9 : 11 + r() * 8, heart ? 1 : 0, heart ? i % 8 === 2 ? 1 : 0 : i % 4, heart ? 90 : 64)
  }
  // the rest of the evening: half close round her tree (seen from the ground), half across the whole town (seen from the sky)
  const halton = (i, base) => { let v = 0, k = 1; while (i > 0) { k /= base; v += k * (i % base); i = Math.floor(i / base) } return v }
  for (let i = 0, n = 0; i < K.skyFireworks; i++) {
    const a = i * 2.39996, heart = i % 5 === 3, wide = i % 3 > 0, every = wide ? FAR : NEAR, far = 36 + r() * 60
    // the far ones are spread evenly (not by chance), so no part of the town stays dark
    let x = Math.sin(a) * far, z = Math.cos(a) * far, y = 18 + r() * 30
    if (wide) { n++; x = (halton(n, 2) - .5) * 440; z = 220 - halton(n, 3) * 700; y = 30 + r() * 30
      if (x > -150 && x < 215 && z > -55 && z < 90) z += z > 15 ? 120 : -120 } // not on top of her name
    const c = new THREE.Vector3(dot.x + x, y, dot.z + z)
    shell(c, halton(i + 1, 5) * every, heart ? 9 : 10 + r() * 8, heart ? 1 : 0, heart ? i % 2 : i % 4, heart ? 72 : 52, every)
  }
  const g = new THREE.BufferGeometry()
  for (const [k, a, n] of [['position', at, 3], ['aAt', at, 3], ['aDir', dir, 3], ['aCol', col, 3], ['aSeed', seed, 4], ['aLoop', loop, 1]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n))
  const u = { uB: { value: -9 }, uScale: { value: 1000 }, uSize: { value: 1 }, uDim: { value: 1 } }
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
  pts.frustumCulled = false; pts.renderOrder = 7; pts.visible = false; scene.add(pts)
  // close on a parchment the sky is out of frame, so a few small ones are seen through the boughs, high in the picture
  const world = [at.length, dir.length, col.length, seed.length, loop.length]
  ;[[-17, 33], [19, 39], [-6, 43], [15, 24], [-20, 16]].forEach(([x, y], i) => shell({ x, y, z: -110 }, i * 1.3, 9, 0, i % 4, 44, 6.5))
  const near = new THREE.BufferGeometry()
  ;[['position', at, 3], ['aAt', at, 3], ['aDir', dir, 3], ['aCol', col, 3], ['aSeed', seed, 4], ['aLoop', loop, 1]].forEach(([k, a, n], i) => near.setAttribute(k, new THREE.Float32BufferAttribute(a.slice(world[[0, 0, 1, 2, 3, 4][i]]), n)))
  const nu = { uB: u.uB, uScale: u.uScale, uSize: { value: .4 }, uDim: { value: 0 } }
  const lens = new THREE.Points(near, new THREE.ShaderMaterial({ uniforms: nu, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }))
  lens.frustumCulled = false; lens.renderOrder = 9; lens.visible = false; lens.scale.setScalar(.25); scene.add(lens)
  const ringMap = (() => { const c = canvas(512, 512), x = c.getContext('2d'), q = x.createRadialGradient(256, 256, 0, 256, 256, 256)
    for (const [o, a] of [[0, 0], [.6, 0], [.84, .2], [.93, 1], [1, 0]]) q.addColorStop(o, `rgba(255,190,80,${a})`)
    x.fillStyle = q; x.fillRect(0, 0, 512, 512); return tex(c) })()
  const add = { map: ringMap, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }
  // one faint ring at her tap, one strong one (doubled) as the light bursts
  const rings = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial(add)); m.position.set(dot.x, 4.2, dot.z); m.visible = false; scene.add(m); return m })
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('255,190,90'), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 })); glow.position.copy(star); scene.add(glow)
  let popped = 0
  return (rr, b, camera, height, close) => {
    nu.uDim.value += ((close ? .7 : 0) - nu.uDim.value) * .04
    lens.visible = b >= 0 && nu.uDim.value > .02; lens.position.set(0, 0, 0).applyMatrix4(camera.matrixWorld); lens.quaternion.copy(camera.quaternion)
    const ss = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v) }
    rings.forEach((m, i) => { const big = i > 0, q = big ? b : rr - .4, life = big ? 5 : 4; m.visible = q > 0 && q < life && (big || b < 1)
      m.scale.setScalar(Math.max(.1, q * (big ? 40 - (i - 1) * 2 : 30) / .93)); m.material.opacity = m.visible ? (big ? 1 : .28) * ss(q / .4) * (1 - q / life) : 0 })
    const charge = Math.min(1, rr / 7)
    glow.visible = rr > 0 && b < 3.2
    glow.scale.setScalar(b < 0 ? 4 + 12 * charge * charge + Math.sin(rr * 7) * charge : 16 + 44 * ss(b / 2.4)) // swells out of the charge, no jump
    glow.material.opacity = b < 0 ? .35 + .5 * charge : (.85 + .12 * ss(b / .7)) * (1 - ss((b - .7) / 2.4))
    pts.visible = b >= 0; u.uB.value = b; u.uScale.value = height / (2 * Math.tan(camera.fov * Math.PI / 360))
    const n = b < 0 ? 0 : 1 + Math.floor(b / 2.4)
    if (n > popped && n > 1 && b < 20) sfx.crack(); popped = n
  }
}
