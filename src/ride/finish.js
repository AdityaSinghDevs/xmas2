// S6: the match she found at the doors, and the heart of light it starts round her tree.
// The heart is drawn from its notch down both sides and faces wherever the camera is. One size and one lean from sky to ground.
import * as THREE from 'three'
import { canvas } from '../kit'
import { tex, radial } from './world'
import { CONTROLS } from '../content'

const ease = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v) }

const vert = `
attribute vec4 aSeed; // how far round from the notch, size, phase, layer (0 core, 1 haze, 2 spark)
uniform float uT, uDraw, uHalf, uPx, uOn, uOver, uDrop, uTilt;
varying float vA, vLayer, vTw;
void main() {
  float s = aSeed.x, layer = aSeed.w, lead = uDraw - s;
  if (lead < 0. || uOn <= 0.) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 0.; vA = 0.; return; }
  vec3 p = position; // x, y in half-widths
  if (layer > 1.5) { float a = fract(uT * .22 + aSeed.z); p.xy *= 1. + a * .16; p.y += a * .1; vA = (1. - a) * smoothstep(0., .15, a); }
  else vA = 1.;
  p.xy += vec2(sin(uT * 1.7 + aSeed.z * 40.), cos(uT * 1.3 + aSeed.z * 50.)) * .006;
  float tip = exp(-lead * 26.) * step(uDraw, .999); // the two bright ends, while it is being drawn
  vTw = .5 + .5 * sin(uT * (2.5 + aSeed.z * 5.) + aSeed.z * 90.);
  vA *= uOn * (1. + tip * 1.5) * smoothstep(0., .03, lead + .004);
  vLayer = layer;
  float co = cos(uTilt), si = sin(uTilt); // from the sky it leans with her handwriting and sits down by the tip of the i
  p.xy = vec2(co * p.x - si * p.y, si * p.x + co * p.y - uDrop);
  vec4 mv = modelViewMatrix * vec4(p * uHalf, 1.);
  float wide = uHalf * uPx / -mv.z; // half the heart, in pixels
  gl_PointSize = max(4., aSeed.y * wide) * (1. + tip);
  if (layer < 1.5) vA *= mix(.34, 1., smoothstep(20., 300., wide)); // far off the grains pile up, so each is fainter
  mv.xyz *= 1. - uOver / max(-mv.z, 1.); // same place on screen, drawn in front of her tree while seen from the sky
  gl_Position = projectionMatrix * mv;
}`
const frag = `
varying float vA, vLayer, vTw;
void main() {
  if (vA < .005) discard;
  vec2 p = gl_PointCoord - .5; float d = length(p);
  float a; vec3 col;
  if (vLayer < .5) { a = smoothstep(.5, .06, d) * (.34 + .22 * vTw); col = mix(vec3(1., .42, .58), vec3(1., .86, .88), smoothstep(.22, 0., d) * vTw); }
  else if (vLayer < 1.5) { a = exp(-d * d * 18.) * .075; col = vec3(1., .3, .52); }
  else { a = max(exp(-abs(p.x * p.y) * 380.) * smoothstep(.5, .05, d), 0.) * (.3 + .7 * vTw); col = vec3(1., .8, .84); }
  gl_FragColor = vec4(col, a * min(vA, 1.6));
}`

function heartPoints() {
  const N = 1500, parts = [[N, 0, .052, .016], [500, 1, .24, .03], [260, 2, .11, .09]]
  const pos = [], seed = []
  for (const [n, layer, size, jit] of parts) for (let i = 0; i < n; i++) {
    const k = (i + Math.random()) / n, side = i % 2 ? 1 : -1, t = k * Math.PI
    const x = Math.sin(t) ** 3, y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2.7) / 16
    const j = () => (Math.random() - .5) * (Math.random() + .2) * jit * 2
    pos.push(side * x + j(), y + j(), j() * 2)
    seed.push(k, size * (.6 + Math.random() * .8), Math.random(), layer)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 4))
  return g
}

// the match: a die-cut scrap with a white edge, the same tan stick and red head as the one behind the door
function matchCard() {
  const c = canvas(128, 512), g = c.getContext('2d'); g.lineCap = 'round'
  const stick = (w, col, dx = 0, dy = 0) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(64 + dx, 100 + dy); g.lineTo(64 + dx, 486 + dy); g.stroke() }
  const head = (rx, ry, col, dx = 0, dy = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(64 + dx, 82 + dy, rx, ry, 0, 0, 7); g.fill() }
  stick(40, '#0007', 8, 10); head(38, 52, '#0007', 8, 10)
  stick(36, '#fff3d6'); head(36, 50, '#fff3d6')
  stick(22, '#d9b98a'); stick(6, '#f0dab0', -5); head(25, 38, '#c4232c'); head(8, 13, '#f07a62', -8, -14)
  return tex(c)
}

export function finish(scene, w) {
  const D = w.dot
  const u = { uT: { value: 0 }, uDraw: { value: 0 }, uHalf: { value: 12 }, uPx: { value: 1000 }, uOn: { value: 0 }, uOver: { value: 0 }, uDrop: { value: 0 }, uTilt: { value: 0 } }
  const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
  const heart = new THREE.Points(heartPoints(), mat); heart.frustumCulled = false; heart.renderOrder = 8; heart.visible = false; scene.add(heart); heart.name = 'match-heart'
  const flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('255,190,110'), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 }))
  flare.position.set(D.x, 12, D.z); flare.renderOrder = 8; scene.add(flare)

  // the match and its flame live just in front of the lens
  const rig = new THREE.Group(); scene.add(rig)
  const part = (map, o) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, depthTest: false, fog: false, ...o })); s.renderOrder = 20; s.visible = false; rig.add(s); return s }
  const shade = part(radial('6,8,20'), { opacity: 0 }); shade.renderOrder = 18 // so it reads against her name in lights
  const stick = part(matchCard())
  const glow = part(radial('255,170,60'), { blending: THREE.AdditiveBlending, opacity: 0 })
  const flames = [1, 2, 3, 4].map(n => tex(w.art['flames_' + n]))
  const flame = part(flames[0]); flame.center.set(.5, .12); glow.renderOrder = 19
  let shown = 0, lit = 0 // shown: the match has come up; lit: seconds since she struck it

  return {
    // asking: the tree is dark and waits for her. struck: her tap has happened. since: cue seconds since it.
    update(t, dt, camera, height, { asking, struck, since, high, fade }) {
      // the match: slides up, breathes, is struck, flares, and flies down to the tree
      shown += ((asking || struck ? 1 : 0) - shown) * Math.min(1, dt * 3.5)
      lit = struck ? lit + dt : 0
      const gone = ease((lit - 1) / 1), strike = ease(lit / .28), on = ease((lit - .22) / .2)
      const tall = 2 * 10 * Math.tan(camera.fov * Math.PI / 360) // height of the view 10 units out
      rig.position.copy(camera.position); rig.quaternion.copy(camera.quaternion)
      const size = tall * .2 * (1 - .75 * gone), q = Math.floor(t * 12) / 12
      const x = Math.sin(strike * Math.PI) * tall * .09 * (1 - gone), y = THREE.MathUtils.lerp(-tall * .55, -tall * (camera.aspect > 1 ? .33 : .26), ease(shown)) * (1 - gone) + Math.sin(t * 1.8) * tall * .006
      const turn = -.55 + Math.sin(q * 1.4) * .04 + Math.sin(strike * Math.PI) * -.45 + strike * .4
      stick.visible = shown > .01 && gone < 1
      stick.position.set(x, y, -10); stick.scale.set(size * .25, size, 1); stick.material.rotation = turn; stick.material.opacity = 1 - ease((lit - 1.6) / .4)
      const hx = x - Math.sin(turn) * size * .34, hy = y + Math.cos(turn) * size * .34, pop = on * (1 + .35 * Math.sin(Math.min(1, (lit - .22) / .45) * Math.PI))
      shade.visible = stick.visible; shade.position.set(x, y, -10); shade.scale.set(tall * .34, tall * .34, 1); shade.material.opacity = .75 * ease(shown) * (1 - on)
      flame.visible = on > 0 && gone < 1; glow.visible = stick.visible
      const beckon = (.3 + .18 * Math.sin(t * 3)) * ease(shown) * (1 - on) // a slow pulse at its head: touch me
      flame.material.map = flames[Math.floor(t * 10) % 4]
      flame.position.set(hx, hy, -10); flame.scale.set(tall * .06 * pop * (1 - .7 * gone), tall * .095 * pop * (1 - .7 * gone), 1)
      glow.position.set(hx, hy + tall * .02 * on, -10); glow.scale.setScalar(tall * (.16 * (1 - on) + (.3 + .02 * Math.sin(t * 17)) * on)); glow.material.opacity = (beckon + .7 * on) * (1 - gone)

      // it lands: the tree takes the light
      const catches = struck ? since - 2.2 : -1
      flare.material.opacity = catches > 0 ? ease(catches / .5) * Math.exp(-Math.max(0, catches - .5) * .8) * .85 : 0
      flare.scale.setScalar(14 + 90 * high * (.3 + .7 * ease(catches / 2)))

      // then the heart, from the notch down both sides
      const draw = struck ? Math.max(0, Math.min(1, (since - 3.4) / 4.2)) : 0
      heart.visible = draw > 0 && fade > 0
      if (!heart.visible) return draw
      const beat = t % 1.5, thump = Math.exp(-beat * 9) + .6 * Math.exp(-Math.max(0, beat - .28) * 11) * (beat > .28)
      u.uT.value = t; u.uDraw.value = draw * draw * (3 - 2 * draw); u.uOn.value = fade
      const half = 12 * CONTROLS.match.heartSize // never resizes: it only looks bigger as the camera comes closer
      u.uHalf.value = half * (1 + .02 * thump)
      u.uPx.value = height / (2 * Math.tan(camera.fov * Math.PI / 360))
      heart.position.set(D.x, THREE.MathUtils.lerp(Math.max(10.8, .9 * half), 8, ease(high)), D.z); heart.quaternion.copy(camera.quaternion) // round the tree; on the ground its point stays clear of the snow
      u.uOver.value = 26 * ease(high / .35) // eases back into the tree's depth on the way down
      u.uDrop.value = CONTROLS.match.heartDrop * ease(high); u.uTilt.value = CONTROLS.match.heartTilt * Math.PI / 180
      return draw
    },
  }
}
