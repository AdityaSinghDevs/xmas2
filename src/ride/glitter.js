// Act 1 gold glitter: sharp four-point stars with short streaks (after the old site's Glitter.jsx). Each one bursts from a
// roof as its house wakes, flies to the middle, circles, and finally settles into the shape of a tree. All on the GPU.
import { view as Q } from '../quality'
import * as THREE from 'three'
import { rng } from '../kit'
import { GLITTER as K } from '../content'

// a golden river: from a far quarter of town, over the roofs, curling in to the middle. k = which river, u = 0 outer end .. 1 centre
const river = `
uniform float uArms, uSwirl, uSpeed, uDrain; uniform vec3 uTree;
vec3 river(float k, float u) {
  float a = k * 6.2831853 / uArms + .55 + uSwirl * 1.9 * u * u + sin(u * 13. + k * 1.7) * .06, rad = mix(150., 6., u);
  return vec3(uTree.x + cos(a) * rad, mix(7.5, 17., u * u) + sin(u * 10. + k * 2.3) * 1.6, uTree.z + sin(a) * rad);
}
float front(float k, float t) { return smoothstep(0., 1., (t - 3. - k * 3.5) / 11.); } // how far it has run in
float tail(float t) { return max(0., t - uDrain) * uSpeed * 2.4; } // as she arrives the far ends run dry
`

const vert = `
attribute vec3 aFrom, aVel, aRing, aSlot, aOff, aFlow; attribute vec4 aSeed; // aSeed: birth, travel time, random, size. aFlow: river, place on it, in the river from the start
uniform float uHush, uSpin, uFace, uFade, uNow, uForm, uScale, uDpr, uTwinkle; varying float vA, vStreak, vHot; varying vec2 vDir;
${river}
float along(float t) { float g = fract(aFlow.y + min(t, uDrain) * uSpeed); return min(1., g + tail(t)); }
vec3 where(float t) {
  float age = max(0., t - aSeed.x), r = aSeed.z, a = aRing.x + t * (.45 + r * .5);
  vec3 ring = uTree + vec3(cos(a) * aRing.y, aRing.z, sin(a) * aRing.y), p;
  if (aFlow.z > .5) { float u = along(t); p = mix(river(aFlow.x, u) + aOff * (.8 + .7 * u), ring, smoothstep(.86, 1., u)); }
  else { // leaps off its roof, then is drawn into the nearest river and carried in
    vec3 burst = aFrom + aVel * (1. - exp(-2.2 * age)) / 2.2 + vec3(0., 1.5 * min(age, 3.), 0.);
    float q = smoothstep(0., 1., (age - .9) / aSeed.y), u0 = clamp((150. - distance(aFrom.xz, uTree.xz)) / 144., 0., .9), u = mix(u0, 1., q);
    p = mix(mix(burst, river(aFlow.x, u) + aOff * 1.3, smoothstep(0., .3, q)), ring, smoothstep(.86, 1., u));
  }
  float f = smoothstep(0., 1., (t - uForm - r * 2.2) / 2.6), b = min(t, uSpin) * .22 + (1. - f) * (2.5 + r * 2.);
  // formed, but never still: each star keeps circling the trunk at its own pace, breathing in and out; some stray wide
  float keep = 1. - step(29.3, aSlot.y) * step(length(aSlot.xz), 3.), own = min(t, uSpin) + max(0., t - uSpin) * .35, stray = step(.84, fract(r * 17.3));
  b += own * (.2 + .75 * fract(r * 7.7)) * keep * (1. + stray * .8);
  float wide = 1. + keep * (.1 * sin(own * (.7 + r) + r * 40.) + stray * .35), bob = keep * sin(own * (.9 + r * 1.3) + r * 31.) * (.35 + stray * 1.4);
  if (aSlot.y > 29.3 && length(aSlot.xz) < 3.) b += atan(sin(uFace - b), cos(uFace - b)) * uHush; // the star turns to face her
  vec3 slot = uTree + vec3((aSlot.x * cos(b) - aSlot.z * sin(b)) * wide, max(.55, aSlot.y + bob), (aSlot.x * sin(b) + aSlot.z * cos(b)) * wide);
  return mix(p, slot, f);
}
void main() {
  float age = uNow - aSeed.x, r = aSeed.z, u = aFlow.z > .5 ? along(uNow) : 0.;
  if (age < 0. || (aFlow.z > .5 && u > front(aFlow.x, uNow) && uNow < uDrain)) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 0.; return; }
  vec4 now = projectionMatrix * modelViewMatrix * vec4(where(uNow), 1.), was = projectionMatrix * modelViewMatrix * vec4(where(uNow - .07), 1.);
  vec4 mv = modelViewMatrix * vec4(where(uNow), 1.);
  vec2 d = now.xy / now.w - was.xy / was.w; float l = length(d);
  vDir = l > 1e-5 ? vec2(d.x, -d.y) / l : vec2(1., 0.); vStreak = smoothstep(.004, .04, l);
  float formed = smoothstep(0., 2., uNow - uForm - r * 2.2), tw = .5 + .5 * sin(uNow * uTwinkle * (3. + r * 8.) + r * 90.), flash = aFlow.z > .5 ? 0. : exp(-age * 2.5);
  vA = (.45 + .55 * tw) * mix(1., .82, formed); vHot = max(flash, pow(tw, 6.));
  gl_PointSize = clamp(aSeed.w * uScale / -mv.z * (1. + flash * 1.2 + .5 * pow(tw, 8.)), 2.3 * uDpr, 17. * uDpr) * mix(1., .48, formed);
  vec3 here = where(uNow);
  float crowd = 1. - smoothstep(10., 30., length(here.xz - uTree.xz));
  vA *= mix(1., mix(.3, .8, formed), crowd); gl_PointSize *= mix(1., .62, crowd);
  if (aFlow.z > .5) { // river stars rise out of the dark at the far end and are swallowed by the heart of light
    float ends = smoothstep(0., .08, u) * mix(1. - smoothstep(.9, 1., u), 1., smoothstep(uDrain, uDrain + 1.5, uNow));
    vA = mix(min(1., vA * 1.3) * ends, vA, formed); }
  else vA *= mix(.6, 1., max(exp(-age * .6), formed)); // the roof sparks calm down once they are on their way
  float ground = step(aSlot.y, 1.6) * formed; vA *= mix(1., .48, ground); // the glitter lying on the snow
  float star = step(29.3, aSlot.y) * step(length(aSlot.xz), 3.);
  vA *= uFade * mix(1., mix(.16, .3, star), uHush); // the hush: her tree only just there, the star left burning
  gl_Position = now;
}`
const frag = `
uniform vec3 uColor, uCore; uniform float uBright;
varying float vA, vStreak, vHot; varying vec2 vDir;
void main() {
  vec2 p = gl_PointCoord * 2. - 1.;
  float core = smoothstep(.3, .08, length(p));
  float rays = max(max(0., 1. - abs(p.x) * 9.) * (1. - abs(p.y)), max(0., 1. - abs(p.y) * 9.) * (1. - abs(p.x)));
  float along = dot(p, vDir), across = dot(p, vec2(-vDir.y, vDir.x));
  float tail = vStreak * max(0., 1. - abs(across) * 7.) * smoothstep(-1., 0., along) * step(along, 0.);
  float a = max(core, max(rays * (1. - .5 * vStreak), tail * .8));
  if (a < .03) discard;
  gl_FragColor = vec4(mix(uColor, uCore, core * (.35 + .65 * vHot)), a * vA * uBright);
}`

// the soft body of each river, so it reads as one stream from any distance
const bandVert = `
attribute float aArm, aU, aEdge; uniform float uNow; varying float vE, vU, vA;
${river}
void main() {
  vec3 p = river(aArm, aU), q = river(aArm, aU + .004); vec4 m = modelViewMatrix * vec4(p, 1.); vec3 d = normalize((modelViewMatrix * vec4(q - p, 0.)).xyz);
  m.xyz += normalize(cross(d, m.xyz)) * aEdge * max(2.1, -m.z * .016); vE = aEdge; vU = aU;
  float f = front(aArm, uNow), e = tail(uNow);
  vA = smoothstep(f, f - .09, aU) * smoothstep(e, e + .09, aU) * smoothstep(0., .14, aU) * (1. - smoothstep(.82, 1., aU)) * smoothstep(5., 24., -m.z);
  gl_Position = projectionMatrix * m;
}`
const bandFrag = `
uniform float uNow, uHush; uniform vec3 uColor; varying float vE, vU, vA;
void main() { float x = vE * vE, flow = .72 + .28 * sin(vU * 75. - uNow * 5.) * sin(vU * 29. - uNow * 2.3);
  float a = (exp(-x * 4.) - .0183) * vA * flow; if (a < .004) discard;
  gl_FragColor = vec4(mix(uColor, vec3(1., .86, .45), exp(-x * 16.)), a * .34 * (1. - uHush)); }`

// light with no edge at all: a true gaussian, dithered so it never bands
const softFrag = `
uniform vec3 uColor; uniform float uA; varying vec2 vUv;
void main() { vec2 p = vUv * 2. - 1.; float a = max(0., exp(-dot(p, p) * 4.5) - .0111) * uA;
  a += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
  gl_FragColor = vec4(uColor, a); }`
const gauss = rgb => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), d = g.createImageData(128, 128)
  for (let i = 0; i < 16384; i++) { const x = (i % 128 - 63.5) / 64, y = ((i >> 7) - 63.5) / 64
    d.data.set([...rgb, 255 * Math.max(0, Math.exp(-(x * x + y * y) * 4.5) - .0111) + Math.random() - .5], i * 4) }
  g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t }

export function glitter(scene, { homes, cards, places, wake, trail, centre, end, topper, still }) {
  const r = rng(97), N = K.count, form = end + 7
  const near = homes.filter(h => Math.abs(h.x) < 270 && Math.abs(h.z) < 230)
  const seen = near.filter(h => trail.some((p, i) => i % 3 === 0 && (h.x - p.x) ** 2 + (h.z - p.z) ** 2 < 900)) // the roofs she flies past
  const from = new Float32Array(N * 3), vel = new Float32Array(N * 3), ring = new Float32Array(N * 3), slot = new Float32Array(N * 3), seed = new Float32Array(N * 4), off = new Float32Array(N * 3), flow = new Float32Array(N * 3)
  const bell = () => (r() + r() + r() - 1.5) / 1.5, ARMS = K.rivers, STEP = 6.2831853 / ARMS
  const H = 30, pick = list => list[Math.floor(r() * list.length)]
  for (let i = 0; i < N; i++) {
    const inRiver = i >= 2600 && r() < K.stream
    let x, y, z, born, passes = []
    if (i < 900) { const p = places[i % places.length]; x = p.p.x + (r() - .5) * 7; y = 2 + r() * 4; z = p.p.z + (r() - .5) * 7; born = p.t + r() * r() * 2.5 }
    else {
      const q = r(), h = i < 2600 ? pick(cards) : q < .66 ? pick(seen) : q < .88 ? pick(near) : pick(homes)
      x = h.x + (r() - .5) * 2.5; y = (h.sy ?? 2.4) * 1.3 + r(); z = h.z + (r() - .5) * 2.5
      const woke = wake(h.x, h.z)
      if (i >= 2600 && q < .66) trail.forEach((p, k) => { if ((h.x - p.x) ** 2 + (h.z - p.z) ** 2 < 900) passes.push(k / 4) })
      // roofs beside her path throw theirs as the bird goes by; the rest burst on waking or keep streaming all flight
      born = passes.length ? Math.max(0, pick(passes) - 1.6 + r() * 2.2) : r() < .5 ? woke + r() * r() * 1.4 : woke + r() * Math.max(2, end - woke)
    }
    born = inRiver ? 0 : Math.min(born, end + 3)
    const arm = inRiver ? i % ARMS : (Math.round((Math.atan2(z - centre.z, x - centre.x) - .55) / STEP) + ARMS * 2) % ARMS
    const core = r() < .65 ? .8 : 2.4 // a dense bright middle with a loose spray round it
    off.set([bell() * core, bell() * core * .7, bell() * core], i * 3); flow.set([arm, r(), inRiver ? 1 : 0], i * 3)
    const a = r() * 6.283, up = (2.5 + r() * 7) * K.burst, out = r() * 7 * K.burst
    from.set([x, y, z], i * 3); vel.set([Math.cos(a) * out, up, Math.sin(a) * out], i * 3)
    ring.set([r() * 6.283, 1.5 + Math.abs(bell()) * 13, 17 + bell() * 11], i * 3) // a round cloud, thickest at its heart
    seed.set([born, Math.max(3, Math.min(9, Math.hypot(x - centre.x, z - centre.z) / 32)) * (.8 + r() * .5) * K.travel, r(), (passes.length ? .46 : i % 2 ? .22 : .3) + Math.pow(r(), 4) * .8], i * 4); seed[i * 4 + 3] *= K.size * (inRiver ? .85 : 1)
    // her tree: seven tiers of boughs, a trunk, and a star on top
    const kind = r()
    if (kind < .03) slot.set([(r() - .5) * 2, r() * 4, (r() - .5) * 2], i * 3)
    else if (kind < .075) { const k = r() * 6.283, s = (1 + .9 * Math.pow(Math.abs(Math.cos(k * 2.5)), 6)) * 1.4 * Math.sqrt(r()); slot.set([Math.cos(k) * s, H + 2.2 + Math.sin(k) * s, (r() - .5) * .6], i * 3) }
    else if (kind < .2) { const k = r() * 6.283, d = 2 + Math.abs(bell() + bell()) * 15; slot.set([Math.cos(k) * d, .55 + r() * r() * .9, Math.sin(k) * d], i * 3) } // on the snow, thinning away
    else {
      const t = 1 - Math.sqrt(r()), tier = (t * 7) % 1, rad = ((1 - t) * 12.5 * (1 - .48 * tier) + .5) * (.72 + .28 * Math.sqrt(r())), k = r() * 6.283
      const low = Math.pow(1 - t, 4), fray = 1 + bell() * .5 * low // the lowest boughs hang unevenly, never one straight hem
      slot.set([Math.cos(k) * rad * fray, Math.max(1.7, 3.5 + t * (H - 3.5) - .9 * (1 - tier) * (1 - t) + (bell() * 3.4 - .6) * low), Math.sin(k) * rad * fray], i * 3)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(from, 3))
  for (const [k, a, n] of [['aFrom', from, 3], ['aVel', vel, 3], ['aRing', ring, 3], ['aSlot', slot, 3], ['aOff', off, 3], ['aFlow', flow, 3], ['aSeed', seed, 4]]) g.setAttribute(k, new THREE.BufferAttribute(a, n))
  // a ShaderMaterial outputs screen colour directly, so keep the hex values unconverted
  const rgb = h => ({ value: new THREE.Vector3(...[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)) })
  const u = { uArms: { value: K.rivers }, uSwirl: { value: K.swirl }, uSpeed: { value: 1 / (14 * K.travel) }, uDrain: { value: end - 1 }, uColor: rgb(K.color), uCore: rgb(K.core), uFade: { value: 1 }, uBright: { value: K.brightness }, uTwinkle: { value: K.twinkle }, uNow: { value: 0 }, uForm: { value: form }, uHush: { value: 0 }, uSpin: { value: 0 }, uFace: { value: 0 }, uScale: { value: 1000 }, uDpr: { value: 1 }, uTree: { value: new THREE.Vector3(centre.x, 0, centre.z) } }
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
  pts.frustumCulled = false; pts.renderOrder = 5; scene.add(pts)
  // fresh stars keep running down the rivers after the first ones have become her tree
  const forever = { ...u, uForm: { value: 1e6 }, uDrain: { value: 1e6 }, uFade: { value: 0 } }
  const eg = new THREE.BufferGeometry(); Object.entries(g.attributes).forEach(([k, a]) => eg.setAttribute(k, a)); eg.setIndex(Array.from({ length: N }, (_, i) => i).filter(i => flow[i * 3 + 2] > .5 && i % 2 === 0))
  const more = new THREE.Points(eg, new THREE.ShaderMaterial({ uniforms: forever, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
  more.frustumCulled = false; more.renderOrder = 5; scene.add(more)
  const bp = [], ba = [], bu = [], be = [], bi = [], SEG = 180
  for (let k = 0; k < ARMS; k++) for (let i = 0; i <= SEG; i++) {
    for (const e of [-1, 1]) { bp.push(0, 0, 0); ba.push(k); bu.push(i / SEG); be.push(e) }
    if (i < SEG) { const v = (k * (SEG + 1) + i) * 2; bi.push(v, v + 1, v + 2, v + 2, v + 1, v + 3) }
  }
  const bg = new THREE.BufferGeometry(); bg.setIndex(bi)
  for (const [k, a, n] of [['position', bp, 3], ['aArm', ba, 1], ['aU', bu, 1], ['aEdge', be, 1]]) bg.setAttribute(k, new THREE.Float32BufferAttribute(a, n))
  const bands = new THREE.Mesh(bg, new THREE.ShaderMaterial({ uniforms: forever, vertexShader: bandVert, fragmentShader: bandFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }))
  bands.frustumCulled = false; bands.renderOrder = 4; scene.add(bands)
  // the light gathering in the middle, so the eye knows where the rivers are going
  const heart = new THREE.Sprite(new THREE.SpriteMaterial({ map: gauss([255, 170, 40]), transparent: true, depthWrite: false, depthTest: false, /* or the ground cuts it off in a straight line */ blending: THREE.AdditiveBlending, opacity: 0, fog: false }))
  heart.position.set(centre.x, 15, centre.z); scene.add(heart)
  // and its light spilling over the snow, round, fading to nothing
  const glowU = { uColor: { value: new THREE.Vector3(1, .55, .16) }, uA: { value: 0 } }
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(110, 110).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: glowU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: softFrag }))
  pool.position.set(centre.x, .65, centre.z); pool.renderOrder = 1; scene.add(pool)
  // her own die-cut star comes to rest on top, the one thing left lit
  const paper = new THREE.Texture(topper); paper.colorSpace = THREE.SRGBColorSpace; paper.needsUpdate = true
  const flat = (map, order) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, depthTest: false, opacity: 0, fog: false })); m.position.set(centre.x, 32.2, centre.z); m.renderOrder = order; scene.add(m); return m }
  const halo = flat(gauss([255, 184, 70]), 6), top = flat(paper, 7); halo.material.blending = THREE.AdditiveBlending
  let tapped = -9
  const soft = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v) }
  return {
    form,
    tap(s) { tapped = s },
    update(s, camera, out = 0) { // out: 0..1, the gold tree giving way to the real one
      const left = 1 - out; pts.visible = out < 1
      // time winds down into the still: the tree stops turning with its star facing her
      const q = soft((s - still) / 4), age = s - tapped, ring = age > 0 && age < 2 ? Math.exp(-age * 3) * Math.sin(age * 11) : 0
      u.uHush.value = q; u.uSpin.value = s < still ? s : still + 2.5 * (1 - Math.exp((still - s) / 2.5))
      u.uFace.value = Math.atan2(centre.x - camera.position.x, camera.position.z - centre.z)
      const breath = .5 + .5 * Math.sin((s - still) * 1.6)
      top.visible = halo.visible = q > 0; top.material.opacity = q; top.scale.setScalar(6 * (.85 + .15 * q) * (1 + .22 * ring)); top.material.rotation = .25 * ring
      halo.material.opacity = q * (.34 + .1 * breath + .4 * Math.abs(ring)); halo.scale.setScalar(15 + 2 * breath + 14 * Math.abs(ring))
      const g = soft((s - end * .5) / (end * .5 + 5)), done = soft((s - form - 2) / 4)
      heart.material.opacity = .26 * g * (1 - .7 * done) * (1 - q) * soft((Math.hypot(camera.position.x - centre.x, camera.position.z - centre.z) - 20) / 20); heart.scale.set(16 + 46 * g - 14 * done, 20 + 50 * g - 10 * done, 1)
      glowU.uA.value = .05 * g + .07 * soft((s - form) / 5); glowU.uA.value *= 1 - .7 * q; u.uNow.value = s; u.uFade.value = left; forever.uFade.value = soft((s - end + 2) / 4) * (1 - q) * left;
      top.material.opacity *= left; halo.material.opacity *= left; heart.material.opacity *= left; glowU.uA.value *= left; u.uDpr.value = Math.min(2, devicePixelRatio) * Q.scale; u.uScale.value = innerHeight * u.uDpr.value / (2 * Math.tan(camera.fov * Math.PI / 360)) },
  }
}
