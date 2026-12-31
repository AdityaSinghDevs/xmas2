// finale polish: glow, vignette, and the camera's path round the tree
import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { Pass } from 'three/addons/postprocessing/Pass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { canvas } from '../kit'

export function finaleFx(renderer, scene, camera, shot, lamp) {
  const view = new Pass(); view.needsSwap = false; view.render = (r, write, read) => shot(scene, camera, lamp, read)
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType }) // only full-screen quads land here: no smoothing to pay for
  const comp = new EffectComposer(renderer, target), bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0, .5, .8)
  ;[view, bloom, new OutputPass()].forEach(p => comp.addPass(p))
  const size = () => { comp.setPixelRatio(renderer.getPixelRatio()); comp.setSize(innerWidth, innerHeight) }
  size(); addEventListener('fxsize', size)
  const v = document.createElement('div')
  v.style.cssText = 'position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 46%,transparent 52%,#05060fb0 100%);opacity:0'
  renderer.domElement.after(v)
  return { render(k, t, dim = 1) { bloom.strength = dim * k * (.55 + .08 * Math.sin(t * 2.55)); v.style.opacity = k; comp.render() } }
}

// [time, angle, radius, height, look height]; a Hermite curve through them, so speed never jumps
const KEYS = [[0, 0, 30, 9, 3], [8, 0, 17, 6.5, 4], [40, 1.1, 19, 8, 5], [62, 2.5, 19, 8.5, 5], [88, 4.2, 19, 9, 5], [106, 5.5, 17, 10.5, 5.5], [118, 6.283, 13, 14, 8]]
export function camPath(T) {
  let i = 0; while (i < KEYS.length - 2 && T > KEYS[i + 1][0]) i++
  const a = KEYS[i], b = KEYS[i + 1], h = b[0] - a[0], s = Math.max(0, Math.min(1, (T - a[0]) / h)), s2 = s * s, s3 = s2 * s
  const slope = (j, n) => j === 0 || j === KEYS.length - 1 ? 0 : (KEYS[j + 1][n] - KEYS[j - 1][n]) / (KEYS[j + 1][0] - KEYS[j - 1][0])
  return [1, 2, 3, 4].map(n => (2 * s3 - 3 * s2 + 1) * a[n] + (s3 - 2 * s2 + s) * h * slope(i, n) + (3 * s2 - 2 * s3) * b[n] + (s3 - s2) * h * slope(i + 1, n))
}

// four-point sparks with short streaks rising round the tree, and candle light lying on the snow
export function starfall(scene, at, leaf) {
  const N = 2800, a = new Float32Array(N * 4), b = new Float32Array(N * 4)
  for (let i = 0; i < N * 4; i++) { a[i] = Math.random(); b[i] = Math.random() }
  const g = new THREE.BufferGeometry()
  for (const [k, v, n] of [['position', a.slice(0, N * 3), 3], ['aA', a, 4], ['aB', b, 4]]) g.setAttribute(k, new THREE.BufferAttribute(v, n))
  const u = { uT: { value: 0 }, uScale: { value: 1000 }, uAt: { value: new THREE.Vector3(at.x, 0, at.z) }, uMap: { value: leaf } }
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 aA, aB; uniform float uT, uScale; uniform vec3 uAt; varying float vA, vSpin, vHot, vStar;
      void main() { vStar = step(.45, aB.w); float life = 3.5 + aB.x * 3., age = fract(uT / life + aA.w), up = 1.8 + aA.y * aA.y * 17.;
        float rad = max(.6, 8.5 * (1. - (up - 1.8) / 18.)) + (1. - pow(1. - age, 2.)) * (2. + aB.y * 9.), ang = aA.x * 6.2832 + age * (1.2 + aB.z);
        vec3 p = uAt + vec3(sin(ang) * rad, up + age * 2.5 - age * age * (3. + aB.w * 4.), cos(ang) * rad); p.y = max(.7, p.y);
        float tw = .5 + .5 * sin(uT * (4. + aB.z * 7.) + aA.z * 80.); vHot = pow(tw, 8.); vSpin = uT * (aB.y - .5) * 6. + aA.z * 20.;
        vA = smoothstep(0., .1, age) * (1. - smoothstep(.6, 1., age)) * (.55 + .45 * tw);
        vec4 m = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m; gl_PointSize = min(mix(11., 16., vStar), (mix(.09, .16, vStar) + aB.x * aB.x * mix(.12, .2, vStar)) * uScale / -m.z) * (1. + vHot * .4); }`,
    fragmentShader: `uniform sampler2D uMap; varying float vA, vSpin, vHot, vStar;
      void main() { vec2 p = gl_PointCoord - .5; float c = cos(vSpin), s = sin(vSpin); p = mat2(c, -s, s, c) * p; p.x /= .35 + .65 * abs(cos(vSpin * 1.7));
        if (vStar > .5) { vec2 q = (gl_PointCoord - .5) * 2.; // a released spark, not a leaf
          float g = max(smoothstep(.32, .06, length(q)), max(max(0., 1. - abs(q.x) * 8.) * (1. - abs(q.y)), max(0., 1. - abs(q.y) * 8.) * (1. - abs(q.x)))) * vA;
          if (g < .03) discard; gl_FragColor = vec4(mix(vec3(1., .72, .26), vec3(1., .95, .75), vHot), g); return; }
        float a = max(step(abs(p.x), .5) * texture2D(uMap, p + .5).a, exp(-dot(p, p) * 14.) * .25) * vA; if (a < .02) discard;
        gl_FragColor = vec4(mix(vec3(.9, .58, .16), vec3(1., .9, .55), vHot), a * .8); }` }))
  pts.frustumCulled = false; pts.renderOrder = 6; scene.add(pts)
  let amt = 0
  return { update(t, want, camera, height) {
    amt += (want - amt) * .04
    const n = Math.round(N * Math.min(1, amt * 1.8)); pts.visible = n > 0; g.setDrawRange(0, n)
    u.uT.value = t; u.uScale.value = height / (2 * Math.tan(camera.fov * Math.PI / 360))
  } }
}

// a few paper hearts going up from between the two of them once they meet
export function risingHearts(scene) {
  const c = canvas(64, 64), g = c.getContext('2d'); g.fillStyle = '#e2482b'
  g.beginPath(); g.moveTo(32, 52); g.bezierCurveTo(-4, 28, 14, 0, 32, 20); g.bezierCurveTo(50, 0, 68, 28, 32, 52); g.fill()
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace
  const list = Array.from({ length: 16 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); return s })
  return { update(t, at, k) { list.forEach((s, i) => { const u = (k - i * .45) / 5; s.visible = u > 0 && u < 1; if (!s.visible) return
    s.position.set(at.x + Math.sin(i * 2.4 + u * 4) * (.3 + u * 1.6), at.y + u * 5, at.z + .3); s.scale.setScalar(.25 + (i % 3) * .12); s.material.opacity = 1 - u * u }) } }
}
