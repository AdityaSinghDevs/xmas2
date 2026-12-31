// the tree coming apart: every bough bursts into tumbling gold glitter and quick sparks at the moment it lets go,
// and the same pieces fly back in as it regrows. b = how far apart (0..1.12), back = how far regrown.
import { view as Q } from '../quality'
import * as THREE from 'three'
import { rng } from '../kit'

const vert = `
attribute vec3 aVel; attribute vec4 aSeed; // at (when its bough lets go), life, random, spark?
uniform float uB, uBack, uScale; varying float vA, vRot, vHot, vSpark;
void main() {
  float r = aSeed.z, spark = aSeed.w;
  float age = uBack > 0. ? ((1. - aSeed.x) * .9 + .06 - uBack) * 4.5 : (uB - aSeed.x) * 5.;
  age -= r * .18;
  if (age <= 0. || age >= aSeed.y) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 0.; vA = 0.; return; }
  float drag = spark > .5 ? 2.6 : 1.5, go = (1. - exp(-age * drag)) / drag;
  vec3 p = position + aVel * go; p.y -= age * age * (spark > .5 ? 1.3 : .35);
  p.x += sin(age * 4. + r * 40.) * .35 * age; p.z += cos(age * 3.3 + r * 50.) * .35 * age;
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  vec3 v = (modelViewMatrix * vec4(aVel * exp(-age * drag), 0.)).xyz; vRot = spark > .5 ? atan(v.y, v.x) : age * (r - .5) * 14. + r * 30.;
  float left = 1. - age / aSeed.y; vSpark = spark;
  vHot = max(1. - age / .22, pow(.5 + .5 * sin(age * (11. + r * 17.) + r * 60.), 6.));
  vA = smoothstep(0., .45, left);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = min(70., uScale / -mv.z * (spark > .5 ? .95 : .2 + r * r * .42) * (1. + max(0., 1. - age / .2) * .7) * (.55 + .45 * left));
}`
const frag = `
uniform float uBack;
varying float vA, vRot, vHot, vSpark;
void main() {
  if (vA < .01) discard;
  vec2 p = gl_PointCoord - .5; p.y = -p.y; float c = cos(vRot), s = sin(vRot); p = mat2(c, -s, s, c) * p;
  float a;
  if (vSpark > .5) a = exp(-p.y * p.y * 900.) * smoothstep(.5, .1, abs(p.x)) * (.5 + p.x) * 1.6; // a streak, bright at its head
  else { float flake = step(abs(p.x) + abs(p.y) * 1.7, .3), star = exp(-abs(p.x * p.y) * 260.) * smoothstep(.5, .05, length(p)); a = max(flake, star * vHot) + exp(-dot(p, p) * 40.) * .3; }
  a *= vA * (uBack > 0. ? .28 : .8); if (a < .01) discard;
  gl_FragColor = vec4(mix(vSpark > .5 ? vec3(1., .5, .12) : vec3(.9, .58, .16), vec3(1., .95, .76), clamp(vHot, 0., 1.)), min(1., a));
}`

// from: [{ pos: Vector3 in the tree's own space, at }]
export function shatter(group, from, each = 14) {
  const r = rng(73), N = from.length * each, pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), seed = new Float32Array(N * 4)
  let n = 0
  for (const f of from) for (let i = 0; i < each; i++, n++) {
    const spark = i % 3 === 0 ? 1 : 0, p = f.pos, out = Math.atan2(p.x, p.z) + (r() - .5) * 1.6, sp = (spark ? 6 : 2) + r() * (spark ? 9 : 5)
    pos.set([p.x + r() - .5, p.y + r() - .5, p.z + r() - .5], n * 3)
    vel.set([Math.sin(out) * sp, (r() - .3) * (spark ? 9 : 5), Math.cos(out) * sp], n * 3)
    seed.set([f.at, spark ? .4 + r() * .7 : 1.2 + r() * 2.2, r(), spark], n * 4)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aVel', new THREE.BufferAttribute(vel, 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4))
  const u = { uB: { value: 0 }, uBack: { value: 0 }, uScale: { value: 1000 } }
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
  pts.frustumCulled = false; pts.renderOrder = 7; pts.visible = false; group.add(pts)
  return (b, back, camera) => { pts.visible = b > 0 && back < 1.1; u.uB.value = b; u.uBack.value = back; u.uScale.value = innerHeight * Math.min(2, devicePixelRatio) * Q.scale / (2 * Math.tan(camera.fov * Math.PI / 360)) }
}
