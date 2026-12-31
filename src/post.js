// one film pass for every 3D view: contact shade (SSAO), light shafts, camera motion blur, filmic curve. ?nofx turns it off
import * as THREE from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'
import { CONTROLS } from './content'
import { view as Q } from './quality'

const OFF = new URLSearchParams(location.search).has('nofx')
const vertexShader = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }'
const fragmentShader = `
uniform sampler2D tColor, tDepth; uniform mat4 invProj, reproject; uniform vec2 light;
uniform float near, far, aspect, blur, rays, ao, contrast; varying vec2 vUv;
uniform float focus, dof, fog, grade, grain, frame; uniform int taps, steps, aoTaps; uniform sampler2D tShaft; uniform vec2 keep; uniform vec4 box[3]; uniform float boxZ[3]; uniform mat4 camWorld; uniform vec3 eye;
float dist(vec2 uv) { float d = texture2D(tDepth, uv).x; return near * far / (far - d * (far - near)); }
float hash(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
// 0 on a doll (inside her outline box and at her distance), 1 elsewhere
float clear_(vec2 uv, float z) {
  float open_ = 1.;
  for (int i = 0; i < 3; i++) {
    vec2 q = abs(uv - box[i].xy) - box[i].zw;
    float inside_ = 1. - smoothstep(0., .02, max(q.x * aspect, q.y));
    open_ *= 1. - inside_ * (1. - smoothstep(1., 2.5, abs(z - boxZ[i])));
  }
  return open_;
}
void main() {
  float n = hash(gl_FragCoord.xy), raw = texture2D(tDepth, vUv).x;
  // motion blur: where was this point on screen a frame ago
  vec4 view = invProj * vec4(vUv * 2. - 1., raw * 2. - 1., 1.); view /= view.w;
  vec4 was = reproject * view;
  vec2 v = (vUv - (was.xy / was.w * .5 + .5)) * blur;
  float len = length(v); if (len > .018) v *= .018 / len;
  vec4 base = texture2D(tColor, vUv); vec3 col = base.rgb;
  float z = dist(vUv);
  // depth of field, sharing its taps with the motion blur; 'keep' is a subject that must stay crisp
  float sharp = smoothstep(.05, .14, length((vUv - keep) * vec2(aspect, 1.)));
  float doll = clear_(vUv, z); sharp *= doll;
  float coc = min(abs(z - focus) / max(z, .001), 1.) * dof * sharp; v *= sharp;
  if (length(v) > .0007 || coc > .0006) {
    vec3 sum = vec3(0.); float total = 0.;
    for (int i = 0; i < 16; i++) {
      if (i >= taps) break;
      float k = float(i) + n, a = k * 2.39996, r = sqrt(k / float(taps)) * coc;
      vec2 at = vUv - v * (fract(k * .618) - .5) + vec2(cos(a) / aspect, sin(a)) * r;
      float zs = dist(at), c = min(abs(zs - focus) / max(zs, .001), 1.) * dof;
      float w = zs > z ? 1. : clamp(c / max(coc, .0001), .1, 1.); // a sharp thing in front must not smear into the soft behind
      sum += texture2D(tColor, at).rgb * w; total += w;
    }
    col = sum / total;
  }
  // ambient occlusion: opposite pairs cancel slopes, so only creases and card contacts darken
  float shade = 0.;
  if (ao > 0. && aoTaps > 0 && raw < .99999) {
    float r = clamp(.55 / z, .004, .045);
    for (int i = 0; i < 6; i++) {
      if (i >= aoTaps) break;
      float a = (float(i) + n) * 3.1416 / float(aoTaps), s = r * (.35 + .65 * fract(n + float(i) * .618));
      vec2 o = vec2(cos(a) / aspect, sin(a)) * s;
      float near1 = z - dist(vUv + o), near2 = z - dist(vUv - o), reach = .03 * z + .5;
      float gap = (near1 + near2) * .5;
      shade += smoothstep(.012, .12, gap) * (1. - smoothstep(reach, reach * 2., max(near1, near2)));
    }
    col *= 1. - ao * shade / float(aoTaps);
  }
  // air: low drifting mist (height fog marched along the view) and scattering that warms toward the key light
  if (fog > 0.) {
    vec3 to = (camWorld * vec4(view.xyz, 1.)).xyz - eye; float d = length(to), reach = min(d, 160.);
    vec3 dir = to / max(d, .001); float thick = 0.;
    for (int i = 0; i < 8; i++) {
      if (i >= steps) break;
      float s = (float(i) + n) / float(steps); vec3 p = eye + dir * reach * s * s;
      float drift = .65 + .35 * sin(p.x * .11 + frame * .02) * sin(p.z * .09 - frame * .015);
      thick += exp(-max(p.y, 0.) / 3.5) * drift * s;
    }
    thick *= reach * 2. / float(steps) * fog;
    vec3 through = exp(-thick * vec3(.8, .95, 1.2) * .012); // air takes blue last
    float toward = pow(max(0., 1. - length((vUv - light) * vec2(aspect, 1.))), 3.);
    vec3 air_ = mix(vec3(.022, .034, .072), vec3(.16, .11, .055), toward);
    col = mix(col, col * through + air_ * (1. - through), .2 + .8 * doll);
    // high air: far things and the horizon pick up a cool haze
    float far_ = (1. - exp(-reach * .006)) * exp(-abs(dir.y) * 7.) * fog;
    col += vec3(.012, .022, .05) * far_;
  }
  // volumetric shafts: bright things bleed away from the key light through the air
  if (rays > 0.) {
    vec2 d = (vUv - light) * vec2(aspect, 1.);
    vec2 t = 1. / vec2(textureSize(tShaft, 0)); // four taps smooth away the sampling pattern
    vec3 air = .25 * (texture2D(tShaft, vUv + t).rgb + texture2D(tShaft, vUv - t).rgb + texture2D(tShaft, vUv + t * vec2(1., -1.)).rgb + texture2D(tShaft, vUv + t * vec2(-1., 1.)).rgb);
    col += air * rays * .12 * (1. - smoothstep(.2, 1.3, length(d))) * doll;
  }
  // filmic curve: firmer shadows, highlights roll off and never clip; hues stay on the palette
  col = .18 * pow(max(col, 0.) / .18, vec3(contrast));
  col = mix(col, .62 + .38 * (1. - exp(-(col - .62) / .38)), step(.62, col));
  // grade: ink-blue shadows, parchment-gold highlights
  float lum = dot(col, vec3(.21, .72, .07));
  col *= mix(vec3(1.), mix(vec3(.9, .96, 1.14), vec3(1.07, 1.01, .9), smoothstep(.015, .35, lum)), grade);
  col = max(mix(vec3(dot(col, vec3(.21, .72, .07))), col, 1. + .1 * grade), 0.);
  // film grain, redrawn 12 times a second like the stop motion
  col += (fract(sin(dot(gl_FragCoord.xy + mod(frame, 97.) * 17.31, vec2(12.9898, 78.233))) * 43758.5453) - .5) * grain * sqrt(col + .004);
  gl_FragColor = vec4(max(col, 0.), base.a);
  #include <colorspace_fragment>
}`

// bright things smeared away from the key light, drawn small
const shaftShader = `
uniform sampler2D tColor; uniform vec2 light; varying vec2 vUv;
float hash(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
void main() {
  float n = hash(gl_FragCoord.xy), w = 1.; vec2 step_ = (light - vUv) / 24.; vec3 air = vec3(0.);
  for (int i = 0; i < 24; i++) {
    vec3 s = texture2D(tColor, vUv + step_ * (float(i) + n)).rgb;
    air += s * smoothstep(.35, .9, dot(s, vec3(.3, .6, .1))) * w; w *= .924;
  }
  gl_FragColor = vec4(air * .76, 1.);
}`

// what the lens is doing this frame; each view sets it before drawing
// move: how much operator there is (0 = locked off). dolly: 0..1, a slow push in while she rests on something
export const lens = { focus: 12, dof: 1, fog: 0, subject: null, dolls: [], move: 1, dolly: 0, rays: 1, aside: false } // aside: a one-off frame (the GIF's) that must leave no trace on the next one
let one
export const film = renderer => one || (one = make(renderer))

function make(renderer) {
  const size = new THREE.Vector2(), prev = new THREE.Matrix4(), now = new THREE.Matrix4(), at = new THREE.Vector3()
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(1, 1, THREE.UnsignedIntType) })
  const small = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false })
  const u = { tShaft: { value: small.texture }, taps: { value: 16 }, steps: { value: 8 }, aoTaps: { value: 6 }, tColor: { value: target.texture }, tDepth: { value: target.depthTexture }, invProj: { value: new THREE.Matrix4() }, reproject: { value: new THREE.Matrix4() },
    light: { value: new THREE.Vector2(.5, 1) }, near: { value: .1 }, far: { value: 100 }, aspect: { value: 1 }, blur: { value: 0 }, rays: { value: 0 }, ao: { value: 0 }, contrast: { value: 1 },
    focus: { value: 12 }, dof: { value: 0 }, fog: { value: 0 }, grade: { value: 0 }, grain: { value: 0 }, frame: { value: 0 }, keep: { value: new THREE.Vector2(-9, -9) }, camWorld: { value: new THREE.Matrix4() }, box: { value: [0, 1, 2].map(() => new THREE.Vector4(-9, -9, 0, 0)) }, boxZ: { value: [0, 0, 0] }, eye: { value: new THREE.Vector3() } }
  let pulled = lens.focus, pushed = 0
  const home = new THREE.Vector3(), turned = new THREE.Quaternion()
  const bounds = new THREE.Box3()
  function frameDolls(camera) {
    let n = 0
    for (const m of lens.dolls) {
      let o = m; while (o && o.visible) o = o.parent
      if (o || n > 2) continue // hidden
      bounds.setFromObject(m); if (bounds.isEmpty()) continue
      let x0 = 9, y0 = 9, x1 = -9, y1 = -9, front = 0
      for (let i = 0; i < 8; i++) {
        at.set(i & 1 ? bounds.max.x : bounds.min.x, i & 2 ? bounds.max.y : bounds.min.y, i & 4 ? bounds.max.z : bounds.min.z).applyMatrix4(camera.matrixWorldInverse)
        if (at.z > -camera.near) continue
        front++; at.applyMatrix4(camera.projectionMatrix)
        x0 = Math.min(x0, at.x); x1 = Math.max(x1, at.x); y0 = Math.min(y0, at.y); y1 = Math.max(y1, at.y)
      }
      if (front < 8) continue
      bounds.getCenter(at).applyMatrix4(camera.matrixWorldInverse)
      u.boxZ.value[n] = -at.z
      u.box.value[n++].set((x0 + x1) / 4 + .5, (y0 + y1) / 4 + .5, (x1 - x0) / 4, (y1 - y0) / 4)
    }
    for (; n < 3; n++) u.box.value[n].set(-9, -9, 0, 0)
  }

  // the operator's hand: laid over whatever path the scene chose, then taken off again, so taps and paths are untouched
  function operate(camera, ms, dt) {
    const s = ms / 1000, k = CONTROLS.film.hand * lens.move, reach = Math.min(30, Math.max(2, pulled))
    if (!lens.aside) pushed += (lens.dolly - pushed) * (dt > 0 && dt < 150 ? 1 - Math.exp(-dt / 1800) : 1)
    home.copy(camera.position); turned.copy(camera.quaternion)
    const fov = camera.fov
    // a slow crane float (slides the near layers against the far ones) and the faintest roll
    camera.translateX((Math.sin(s * .37) + .5 * Math.sin(s * .83 + 1.7)) * reach * .004 * k)
    camera.translateY((Math.sin(s * .29 + 4) + .5 * Math.sin(s * .71)) * reach * .003 * k)
    camera.rotateZ(Math.sin(s * .23) * .004 * k)
    camera.fov = fov * (1 - .07 * pushed); camera.updateProjectionMatrix(); camera.updateMatrixWorld()
    return () => { camera.position.copy(home); camera.quaternion.copy(turned); camera.fov = fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld() }
  }
  const quad = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: u, vertexShader, fragmentShader, depthTest: false, depthWrite: false }))
  const smear = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { tColor: u.tColor, light: u.light }, vertexShader, fragmentShader: shaftShader, depthTest: false, depthWrite: false }))
  let last = 0
  // lamp: a world point (the key light) or [x, y] on screen
  return function (scene, camera, lamp = [.5, 1], out = null, air = 1) {
    if (OFF) { renderer.setRenderTarget(out); renderer.render(scene, camera); return }
    renderer.getDrawingBufferSize(size)
    if (target.samples !== Q.samples) { target.samples = Q.samples; target.dispose(); last = 0 }
    if (target.width !== size.x || target.height !== size.y) { target.setSize(size.x, size.y); last = 0 }
    const sw = Math.max(1, Math.round(size.x * Q.shaft)), sh = Math.max(1, Math.round(size.y * Q.shaft))
    if (small.width !== sw || small.height !== sh) small.setSize(sw, sh)
    u.taps.value = Q.taps; u.steps.value = Q.fog; u.aoTaps.value = Q.ao
    const ms = performance.now(), dt = ms - last, k = CONTROLS.film; if (!lens.aside) last = ms
    const release = operate(camera, ms, dt)
    renderer.setRenderTarget(target); renderer.render(scene, camera)
    now.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    u.reproject.value.multiplyMatrices(prev, camera.matrixWorld); if (!lens.aside) prev.copy(now)
    u.invProj.value.copy(camera.projectionMatrixInverse)
    // shutter in 60ths of a second, so blur matches at any frame rate; none after a pause or first frame
    u.blur.value = !lens.aside && dt > 0 && dt < 150 ? k.blur * Math.min(1, 16.7 / dt) : 0
    if (Array.isArray(lamp)) u.light.value.fromArray(lamp)
    else { at.copy(lamp).project(camera); u.light.value.set(at.x * .5 + .5, at.y * .5 + .5) }
    u.near.value = camera.near; u.far.value = camera.far; u.aspect.value = camera.aspect
    // the focus is pulled, never jumped
    if (!lens.aside) pulled += (lens.focus - pulled) * (dt > 0 && dt < 150 ? 1 - Math.exp(-dt / 280) : 1)
    u.focus.value = lens.aside ? lens.focus : pulled; u.dof.value = k.dof * lens.dof * THREE.MathUtils.clamp((35 - pulled) / 20, 0, 1) // wide shots stay sharp
    u.fog.value = k.fog * lens.fog; u.grade.value = k.grade; u.grain.value = k.grain; u.frame.value = Math.floor(ms / 1000 * 12) % 997
    if (lens.subject) { at.copy(lens.subject).project(camera); u.keep.value.set(at.x * .5 + .5, at.y * .5 + .5) } else u.keep.value.set(-9, -9)
    u.camWorld.value.copy(camera.matrixWorld); u.eye.value.setFromMatrixPosition(camera.matrixWorld)
    u.rays.value = k.rays * air * lens.rays; u.ao.value = k.ao; u.contrast.value = k.contrast
    frameDolls(camera)
    if (u.rays.value > 0) { renderer.setRenderTarget(small); smear.render(renderer) }
    renderer.setRenderTarget(out); quad.render(renderer)
    release()
  }
}
