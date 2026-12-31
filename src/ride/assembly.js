// her tree arriving: gold leaf sweeps in as five spiral streams (the five rivers) and settles bough by bough, bottom up,
// just ahead of each bough unfurling. Each flake drags fainter copies behind it (six), so the streams read as ribbons of light.
import * as THREE from 'three'
import { rng } from '../kit'
import { CONTROLS } from '../content'

const vert = `
attribute vec3 aSlot; attribute vec4 aSeed; attribute float aLag; // aSlot: angle, height, radius. aSeed: arrival, flight, random, stream
uniform float uP, uTime, uScale, uSize; varying float vA, vSpin, vHot;
void main() {
  float r = aSeed.z, p = uP - aLag * .006, q = (p - (aSeed.x - aSeed.y)) / aSeed.y, k = clamp(q, 0., 1.), e = k * k * (3. - 2. * k), far = 1. - e;
  float arm = aSeed.w * 1.2566, path = arm + min(p, aSeed.x) * 11. + e * 3.5, d = mod(aSlot.x - (arm + aSeed.x * 11. + 3.5) + 3.14159, 6.28318) - 3.14159;
  float a = path + d * smoothstep(.65, 1., k) + (r - .5) * .12 * far;
  float rad = mix(8.6 + (r - .5) * .9, aSlot.z, e * e * e);
  float y = mix(1.2 + sin(path * 2. + arm) * .5 + (r - .5) * .7, aSlot.y, e * e);
  float rest = max(0., p - aSeed.x); y -= rest * r * 1.6; // once down it glints on its bough, then slips off and dies
  vec4 mv = modelViewMatrix * vec4(sin(a) * rad, y, cos(a) * rad, 1.);
  float tw = .5 + .5 * sin(uTime * (4. + r * 7.) + r * 80.);
  vHot = pow(tw, 8.); vSpin = uTime * (r - .5) * 6. + r * 20.;
  vA = smoothstep(0., .18, q) * (1. - smoothstep(.01, .07 + r * .1, rest)) * (1. - aLag / 7.) * (.6 + .4 * tw);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * uScale / -mv.z * (.6 + r * r) * (1. - aLag * .11) * (1. + vHot * .3);
}`
const frag = `
uniform sampler2D uMap; varying float vA, vSpin, vHot;
void main() {
  if (vA < .01) discard;
  vec2 p = gl_PointCoord - .5; float c = cos(vSpin), s = sin(vSpin); p = mat2(c, -s, s, c) * p;
  p.x /= .35 + .65 * abs(cos(vSpin * 1.7)); // a leaf turning over as it flies
  float leaf = step(abs(p.x), .5) * texture2D(uMap, p + .5).a, glow = exp(-dot(p, p) * 14.) * .45;
  float a = max(leaf, glow * .5) * vA * .65; if (a < .01) discard;
  gl_FragColor = vec4(mix(vec3(.86, .52, .12), vec3(1., .86, .5), vHot), a);
}`

export function assembly(group, boughs, map) {
  const K = CONTROLS.finale, r = rng(211), N = K.flakes, LAG = 6, slot = new Float32Array(N * LAG * 3), seed = new Float32Array(N * LAG * 4), lag = new Float32Array(N * LAG)
  for (let i = 0; i < N; i++) {
    const b = boughs[Math.floor(r() * boughs.length)], u = .25 + .8 * Math.sqrt(r())
    const to = [b.a, b.y + Math.sin(b.droop) * u * b.len * .8, .1 + u * b.len * 1.1]
    const when = .14 + b.tier * .68 + r() * .06 // cue for the unfurl of this tier
    const s = [when, .22 + r() * .03, r(), i % 5]
    for (let j = 0; j < LAG; j++) { const n = i * LAG + j; slot.set(to, n * 3); seed.set(s, n * 4); lag[n] = j }
  }
  const g = new THREE.BufferGeometry()
  for (const [k, a, n] of [['position', slot, 3], ['aSlot', slot, 3], ['aSeed', seed, 4], ['aLag', lag, 1]]) g.setAttribute(k, new THREE.BufferAttribute(a, n))
  const u = { uP: { value: -1 }, uTime: { value: 0 }, uScale: { value: 1000 }, uSize: { value: K.flakeSize }, uMap: { value: map } }
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
  pts.frustumCulled = false; pts.renderOrder = 6; group.add(pts)
  return (p, t, camera, height) => { pts.visible = p < 1.15; u.uP.value = p; u.uTime.value = t; u.uScale.value = height / (2 * Math.tan(camera.fov * Math.PI / 360)) }
}
