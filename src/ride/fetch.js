// S4: her tap breaks the tree into robins, bough by bough from the top; they wheel where it stood, then leave as 12 flocks
// for 12 far corners of the town, and come back with a parchment each. One instanced draw for birds, one for trails.
// fu is seconds since the tap.
import * as THREE from 'three'
import { canvas, rng } from '../kit'
import { tex } from './world'
import { CONTROLS } from '../content'

const N = 12, PER = 60
// BREAK: the tree comes apart. PEEL: flocks leave. OUT: flight each way. REBUILD: they fly back into the boughs.
// The turn round the tree can be longer or shorter; everything after it moves along by EX.
const TURN = Math.max(7, Math.min(16, CONTROLS.fetch.turn)), EX = TURN - 9.5
const BREAK = .7, BREAKS = 5, PEEL = 8.8 + EX, OUT = 7, DWELL = 1.8, REBUILD = 27 + EX, DUR = 33 + EX
const sm = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v) }
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

function atlas(art) {
  const names = ['s2', 's3', 's4', 's6', 'b1', 'b2', 'b3', 'b2'], S = 256, c = canvas(S * 4, S * 2), g = c.getContext('2d')
  names.forEach((n, i) => { const a = art['rb_' + n]; if (!a) return; const k = (S - 8) / Math.max(a.width, a.height); g.drawImage(a, (i % 4) * S + (S - a.width * k) / 2, Math.floor(i / 4) * S + (S - a.height * k) / 2, a.width * k, a.height * k) })
  return tex(c)
}

export function fetcher(scene, w, sfx, cards) {
  const r = rng(12), D = w.dot, group = new THREE.Group(); group.visible = false; scene.add(group)
  const at = (d, off, y) => w.at(d, off, V()).setY(y)
  // the town clock stands in the way of some flights: whatever would pass through it swings round one side instead
  const CLEAR = 19, EASE = 46 // how wide a berth, and over how long a stretch it bends out and back
  const round = (p, side) => { // p is moved sideways (across the flight), never up or back
    const dx = p.x - w.tower[0], dz = p.z - w.tower[1], along_ = dx * f.x + dz * f.z, across = (dx * rt.x + dz * rt.z) * side
    const bend = 1 - sm((Math.abs(along_) - CLEAR) / EASE), short = CLEAR - across
    if (bend > 0 && short > -8) p.addScaledVector(rt, side * bend * (short > 8 ? short : (short + 8) ** 2 / 32)) // (soft corner, so nothing jerks)
    return p
  }
  let eye = 1 // which side of the clock the camera takes
  const sideOf = () => (w.tower[0] - D.x) * rt.x + (w.tower[1] - D.z) * rt.z > 0 ? -1 : 1

  // the twelve places and the way there are chosen at her tap, from the high view, so every flock is in the picture
  const places = Array.from({ length: N }, () => ({ pos: V() })), tables = places.map(() => Array.from({ length: 161 }, () => V()))
  const along = (i, k, out) => { const t = tables[i], x = Math.max(0, Math.min(1, k)) * 160, j = Math.min(159, Math.floor(x)); return out.lerpVectors(t[j], t[j + 1], x - j) }
  // the way out runs straight ahead of her view (f), so the camera can simply fly after them; rt is to its right
  const f = V(), rt = V()
  let keys = null
  const plan = camera => {
    f.set(D.x - camera.position.x, 0, D.z - camera.position.z); const R = f.length() * 1.18; f.normalize(); rt.set(-f.z, 0, f.x)
    const wide = camera.aspect < 1 ? 24 : 52, from = V(D.x, 11, D.z)
    eye = sideOf()
    const go = (s, l, y) => V(D.x, y, D.z).addScaledVector(f, s).addScaledVector(rt, l)
    for (let i = 0; i < N; i++) {
      const lat = ((i * 5) % N / (N - 1) - .5) * 2 * wide, end = 116 + (i * 7) % N * 6, y = 13 + (i * 3) % N * .8
      const p = places[i].pos.copy(go(end, lat * .8, 10)), wig = (i % 2 ? 1 : -1) * (4 + r() * 6)
      const curve = new THREE.CatmullRomCurve3([from, go(28, lat * .25 + wig, y + 3), go(end * .6, lat * .85 - wig * .6, y + 1), p.clone()], false, 'centripetal')
      curve.getSpacedPoints(160).forEach((v, j) => round(tables[i][j].copy(v), eye))
      round(p, eye); glows[i].position.copy(p)
    }
    // the camera's flight: [seconds, how far along f, height]
    keys = [[7.8, -R, 20], [10.5, -10, 22], [13, 46, 21], [15.5, 90, 18], [17.5, 112, 18], [19.5, 138, 19], [22, 122, 20], [24.5, 82, 20], [27, 56, 20], [31.5, R, 19]]
    keys.forEach(k => { k[0] += EX })
    const q = V()
    for (let i = 0; i < N; i++) for (let j = 0; j < DOTS; j++) { along(i, j / (DOTS - 1), q); tp.set([q.x + r() * .6 - .3, q.y + r() * .6 - .3, q.z + r() * .6 - .3], (i * DOTS + j) * 3) }
    tg.attributes.position.needsUpdate = true
  }
  // smooth through the keys: speed never jumps
  const flight = (u, c) => {
    let i = 0; while (i < keys.length - 2 && u > keys[i + 1][0]) i++
    const a = keys[i], b = keys[i + 1], h = b[0] - a[0], x = Math.max(0, Math.min(1, (u - a[0]) / h))
    const slope = j => j <= 0 || j >= keys.length - 1 ? 0 : (keys[j + 1][c] - keys[j - 1][c]) / (keys[j + 1][0] - keys[j - 1][0])
    return a[c] * (2 * x ** 3 - 3 * x * x + 1) + slope(i) * h * (x ** 3 - 2 * x * x + x) + b[c] * (-2 * x ** 3 + 3 * x * x) + slope(i + 1) * h * (x ** 3 - x * x)
  }


  // birds
  const count = N * PER, geo = new THREE.InstancedBufferGeometry(), quad = new THREE.PlaneGeometry(1, 1)
  geo.index = quad.index; geo.setAttribute('position', quad.attributes.position); geo.setAttribute('uv', quad.attributes.uv); geo.instanceCount = count
  const attr = (name, n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(count * n), n); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, a); return a }
  const iPos = attr('iPos', 3), iVel = attr('iVel', 3), iSize = attr('iSize', 1), iSeed = attr('iSeed', 1), iGold = attr('iGold', 1)
  const birdMat = new THREE.ShaderMaterial({ uniforms: { map: { value: atlas(w.art) }, uT: { value: 0 } }, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 iPos, iVel; attribute float iSize, iSeed, iGold; uniform float uT; varying vec2 vUv; varying float vGold;
      void main() { vec4 mv = modelViewMatrix * vec4(iPos, 1.); vec3 v = (viewMatrix * vec4(iVel, 0.)).xyz;
        float back = step(abs(v.x) * 1.3, -v.z), flip = (1. - back) * step(v.x, 0.), f = floor(mod(uT * 12. + iSeed * 4., 4.)); vGold = iGold;
        vUv = vec2((mix(uv.x, 1. - uv.x, flip) + f) / 4., (uv.y + 1. - back) / 2.);
        mv.xy += position.xy * iSize * max(1., max(0., -mv.z) / 48.); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vGold;
      void main() { vec4 c = texture2D(map, vUv); if (c.a < .4) discard; gl_FragColor = vec4(mix(c.rgb * vec3(.72, .62, .56), vec3(1., .74, .3), vGold), 1.);
        #include <colorspace_fragment>
      }` })
  const birds = new THREE.Mesh(geo, birdMat); birds.frustumCulled = false; group.add(birds)

  // gold trails, drawn up to where each flock's leader has been
  const DOTS = 260, tp = new Float32Array(N * DOTS * 3), tk = new Float32Array(N * DOTS), tf = new Float32Array(N * DOTS)
  for (let i = 0; i < N; i++) for (let j = 0; j < DOTS; j++) { const n = i * DOTS + j; tk[n] = j / (DOTS - 1); tf[n] = i }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(tp, 3)); tg.setAttribute('aK', new THREE.BufferAttribute(tk, 1)); tg.setAttribute('aF', new THREE.BufferAttribute(tf, 1))
  const trailMat = new THREE.ShaderMaterial({ uniforms: { head: { value: new Array(N).fill(0) }, fade: { value: 0 }, uT: { value: 0 }, px: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aK, aF; uniform float head[${N}], uT, px; varying float vA;
      void main() { vec4 mv = modelViewMatrix * vec4(position, 1.); float h = head[int(aF + .5)];
        vA = step(aK, h) * (.45 + .55 * exp(-(h - aK) * 7.)) * (.8 + .2 * sin(uT * 6. + aK * 90.));
        gl_PointSize = clamp(420. / -mv.z, 3., 9.) * px; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float fade; varying float vA; void main() { float a = smoothstep(.5, 0., length(gl_PointCoord - .5)) * vA * fade; if (a < .01) discard; gl_FragColor = vec4(1., .68, .24, a * .55); }` })
  const trails = new THREE.Points(tg, trailMat); trails.frustumCulled = false; group.add(trails)

  // a flare at each place, and the parchment that lifts out of it
  const flare = (() => { const c = canvas(128, 128), g = c.getContext('2d'), f = g.createRadialGradient(64, 64, 0, 64, 64, 64); f.addColorStop(0, '#fff2c4'); f.addColorStop(.3, '#ffb84a99'); f.addColorStop(1, '#ff8a2000'); g.fillStyle = f; g.fillRect(0, 0, 128, 128); return tex(c) })()
  const glows = places.map(p => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flare, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })); group.add(s); return s })
  const { notes, homes } = cards // the parchments themselves, and where each will hang (tour.js)

  const birdsIn = Array.from({ length: count }, (_, n) => ({ f: Math.floor(n / PER), j: n % PER, a: r() * 7, b: r() * 7, h: r(), s: .75 + r() * .5 }))
  birdsIn.forEach((o, n) => iSeed.array[n] = r()); iSeed.needsUpdate = true
  let perch = null
  const P = V(), P2 = V(), W = V()
  const leaves = o => PEEL + o.f * .13 + o.j * .022
  // the wheel of birds where the tree stood: each spirals straight out of its own bough
  function wheel(o, p, u, out) {
    const age = Math.max(0, u - p.at), open = sm(age / 1.8), ang = p.ang + age * (1.25 + o.h * .5), rad = p.rad + (1.5 + o.h * o.h * 8) * open
    return out.set(D.x + Math.sin(ang) * rad, p.pos.y + (Math.sin(u * 1.4 + o.b) * 1.6 + (o.b / 7 - .5) * 3) * open, D.z + Math.cos(ang) * rad)
  }
  // where bird o is at time u
  function where(o, n, u, out) {
    const p = perch[n]
    wheel(o, p, u, out)
    const t = u - leaves(o), back = t - OUT - DWELL
    if (t > 0 && back < OUT) {
      const q = Math.max(0, Math.min(1, t / OUT)), k = back < 0 ? sm(q) * .5 + q * .5 : 1 - (sm(back / OUT) * .5 + Math.max(0, back / OUT) * .5)
      along(o.f, k, W)
      const spread = .3 + Math.sin(Math.min(1, k) * Math.PI) * 2.2 * o.h
      W.x += Math.sin(o.a + u * 2.1) * spread; W.y += Math.sin(o.b + u * 2.7) * spread * .5; W.z += Math.cos(o.a + u * 1.7) * spread
      if (t > OUT && back < 0) { const c = sm((t - OUT) / .5) * (1 - sm((back + .5) / .5)), a = o.a + t * 3.5; W.x += Math.cos(a) * 3 * o.h * c; W.z += Math.sin(a) * 3 * o.h * c }
      out.lerp(W, sm(t / 1.8) * (1 - sm((back - OUT + 1.8) / 1.8)))
    }
    return out.lerp(p.pos, 1 - sm((u - p.at) / .5) + sm((u - p.land + 1.3) / 1.3))
  }

  const chimed = new Set(), aim = V(), mine = V()
  return {
    DUR, EX, TURN, notes,
    // how far the tree has come apart (k), and how far it has grown back (back)
    tree: u => ({ k: Math.max(0, Math.min(1.12, (u - BREAK) / BREAKS)), back: Math.max(0, Math.min(1.12, (u - REBUILD) / 4.5)) }),
    start(camera, tree) {
      chimed.clear(); plan(camera); cards.deal()
      // bird n is one bough: it leaves when that bough goes, and lands as it grows back
      perch = birdsIn.map((_, n) => { const p = tree.perch(n); return { pos: p.pos, at: BREAK + p.rel * BREAKS, land: REBUILD + (1 - p.rel) * 4.5 + .2, ang: Math.atan2(p.pos.x - D.x, p.pos.z - D.z), rad: Math.hypot(p.pos.x - D.x, p.pos.z - D.z) } })
    },
    // fu < 0: not started. After DUR only the hung parchments stay.
    update(fu, t, camera) {
      const u = Math.min(fu, DUR)
      group.visible = fu >= 0 && fu < DUR
      notes.forEach((s, i) => {
        const o = birdsIn[i * PER], l = u - leaves(o) - OUT - .2, home = sm((u - REBUILD - 1 - i * .12) / 2.2)
        s.visible = fu >= 0 && l > 0; if (!s.visible) return
        where(o, i * PER, Math.min(u, REBUILD - .5), s.position); s.position.y -= .9
        s.position.lerp(P.copy(places[i].pos).setY(places[i].pos.y + 2.5 * sm(l / .8)), 1 - sm((l - .8) / .9)).lerp(homes[i], home)
        // about the same small size on screen wherever it is, and smaller still once it hangs on a bough
        const pop = Math.min(1, l / .5), size = THREE.MathUtils.lerp(Math.min(3.2, Math.max(.6, camera.position.distanceTo(s.position) * .023)), cards.HUNG, home) * (pop + Math.sin(pop * Math.PI) * .25)
        s.scale.set(size * .8, size, 1); s.material.rotation = Math.sin(t * 1.7 + i * 2) * .12
      })
      if (!group.visible) return
      birdMat.uniforms.uT.value = trailMat.uniforms.uT.value = t
      birdsIn.forEach((o, n) => {
        const p = perch[n]
        where(o, n, u, P); where(o, n, u + .06, P2); P2.sub(P)
        iPos.array.set([P.x, P.y, P.z], n * 3); iVel.array.set([P2.x, P2.y, P2.z], n * 3)
        iSize.array[n] = o.s * (o.j ? .8 : 1.05) * (1 + .4 * sm((u - PEEL) / 2) * (1 - sm((u - 25 - EX) / 2))) * sm((u - p.at + .1) / .3) * (1 - sm((u - p.land) / .25))
        iGold.array[n] = Math.max(1 - sm((u - p.at) / 1.1), sm((u - p.land + .7) / .6), .1) // lit as it leaves the bough and as it returns
      })
      iPos.needsUpdate = iVel.needsUpdate = iSize.needsUpdate = iGold.needsUpdate = true
      for (let i = 0; i < N; i++) {
        const tt = u - leaves(birdsIn[i * PER]), l = tt - OUT
        trailMat.uniforms.head.value[i] = Math.max(0, Math.min(1, tt / OUT))
        glows[i].material.opacity = l > -.3 ? Math.max(.3 * sm(l / .5), .8 * Math.exp(-Math.abs(l - .2) * 1.8)) : 0
        glows[i].material.opacity *= 1 - sm((u - REBUILD) / 3)
        glows[i].scale.setScalar(7 + 9 * Math.exp(-Math.abs(l - .2) * 1.5))
        if (l > 0 && !chimed.has(i)) { chimed.add(i); if (i % 2 === 0) sfx.chime() }
      }
      trailMat.uniforms.fade.value = sm((u - PEEL) / 1.5) * (1 - sm((u - 25 - EX) / 3))
    },
    // holds the whole tree while it breaks, flies out behind the flocks, turns with them and follows them home. No cuts.
    camera(fu, camera, look) {
      if (fu < 0 || fu >= DUR) return 0
      const v = fu - EX, wide = sm(fu / 2.5) * (1 - sm((v - 29) / 4)), up = sm((v - 7.8) / 2.6) * (1 - sm((v - 26) / 5.5))
      const near = sm(fu / 2.5) * (1 - sm((v - 8) / 2.6)), reach = 1 + .18 * wide - CONTROLS.fetch.zoomIn * near // in close while it comes apart
      camera.position.x = D.x + (camera.position.x - D.x) * reach; camera.position.z = D.z + (camera.position.z - D.z) * reach
      const yaw = Math.PI * sm((v - 17) / 5), ahead = flight(fu, 1)
      mine.set(D.x, flight(fu, 2), D.z).addScaledVector(f, ahead).addScaledVector(rt, -Math.sin(yaw) * 18)
      aim.copy(mine).addScaledVector(f, Math.cos(yaw) * 44).addScaledVector(rt, Math.sin(yaw) * 44).setY(11)
      round(mine, eye) // (after aim: it still looks along its course while it swings by)
      camera.position.lerp(mine, up); look.lerp(aim, up)
      return up
    },
  }
}
