// Finale act 1 (docs/FINALE_VISION.md): one robin flies the whole town trailing a gold thread; each place it passes
// wakes and throws its light towards the centre, where her tree will be. Then ride.js takes over (handoff). ?flight
import * as THREE from 'three'
import { canvas, rng, sfx, buzz } from '../kit'
import { radial } from './world'
import { BEAT, PULSE, RING, TOLLS, GAP, swell, toll } from './town'
import { LANES, TOWER, TALL, EXT } from './path'
import { CONTROLS } from '../content'
import { glitter } from './glitter'

const clamp = v => Math.max(0, Math.min(1, v)), ease = v => { v = clamp(v); return v * v * (3 - 2 * v) }
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t }
const FPS = 12

// ---- the robin: her die-cut scraps (tools/cut_robin.py). The pose is picked by the angle the camera sees it from
const CYCLE = { side: ['s1', 's2', 's3', 's4', 's5', 's6'], back: ['b1', 'b2', 'b3', 'b2'], quarter: ['q5', 'q6', 'q7', 'q6'], front: ['f'] }
const GLIDE = { side: 's7', back: 'b2', quarter: 'q6', front: 'f' }

function robin(art) {
  const bird = new THREE.Group(), maps = {}
  for (const k of [...Object.values(CYCLE).flat(), 's7', 'b4']) maps[k] ??= tex(art['rb_' + k])
  const geo = new THREE.PlaneGeometry(5.4, 5.4)
  const sheet = color => new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: maps.s1, color, alphaTest: .5, side: THREE.DoubleSide, transparent: true, fog: false, depthTest: false, depthWrite: false }))
  const edge = sheet('#8d7750'), face = sheet('#fff2df') // the darker copy behind is the thickness of the card
  edge.position.set(.035, -.06, -.05); edge.renderOrder = 10; face.renderOrder = 11; bird.add(edge, face) // always in front: no house card may swallow her guide
  const to = V(), seen = V(), inv = new THREE.Quaternion()
  const night = new THREE.Color('#0e0a18')
  let held, since = 0
  return {
    bird,
    // landing: houses may hide her once she is down among them, and on the snow she folds her wings
    shade(k) { face.material.color.set('#fff2df').lerp(night, k); edge.material.color.set('#8d7750').lerp(night, k) },
    settle(down, perched, camera, tree) {
      face.material.depthTest = edge.material.depthTest = down
      if (!perched) return
      face.material.map = edge.material.map = perched
      seen.subVectors(tree, bird.position).applyQuaternion(inv.copy(camera.quaternion).invert())
      bird.quaternion.copy(camera.quaternion); bird.scale.x = (seen.x < 0 ? -1 : 1) * bird.scale.y * .87
    },
    // fwd: where it is heading; beat: frame counter; turn: how hard it is banking
    pose(camera, fwd, beat, glide, turn, behind, along) {
      to.subVectors(bird.position, camera.position)
      const flat = Math.hypot(fwd.x, fwd.z), off = Math.acos(Math.max(-1, Math.min(1, (to.x * fwd.x + to.z * fwd.z) / (Math.hypot(to.x, to.z) * flat || 1)))) * 57.3
      const now = off < 16 ? 'back' : off < 52 ? 'quarter' : off < 135 ? 'side' : 'front'
      if (!held || beat < since || (now !== held && beat - since >= 8)) { held = now; since = beat } // no flicking between cards
      seen.copy(fwd).applyQuaternion(inv.copy(camera.quaternion).invert())
      const steep = !behind && (along || fwd.y > .6) /* along: side on, nose the way it flies */, view = behind ? 'back' : steep ? 'side' : held, list = CYCLE[view]
      let key = glide ? GLIDE[view] : list[beat % list.length]
      if (view === 'back' && glide && -to.y > Math.hypot(to.x, to.z) * .55) key = 'b4' // looked down on
      face.material.map = edge.material.map = maps[key]
      const left = view !== 'back' && seen.x < 0, pitch = Math.max(-.45, Math.min(.45, Math.atan2(fwd.y, flat)))
      bird.quaternion.copy(camera.quaternion)
      bird.rotateZ(steep ? Math.atan2(seen.y, Math.abs(seen.x)) * (left ? -1 : 1) : behind ? 0 : view === 'back' ? Math.max(-.5, Math.min(.5, -turn * 1.2)) : left ? -pitch : pitch)
      bird.scale.x = left ? -bird.scale.y : bird.scale.y
    },
  }
}

export function flight(scene, w, hall, camera, folk) {
  const r = rng(41), L = w.length, D = w.dot, at = (d, side, y) => { const p = w.at(Math.max(0, Math.min(L, d)), side); p.y += y; return p }
  const [post, choc, globe] = w.stops, museum = (hall.d0 + hall.end) / 2
  // ---- the route: one forward sweep, never doubling back. Up the first stroke of her name, east through a lane of
  // 3D houses, south down the rails, west through a second lane, then north to where her tree will be
  const over = (d, y) => at(d, 0, y), P = (x, y, z) => V(x, y, z)
  const streets = []
  const keep = list => { streets.push(list); return list.filter((_, i) => i % 5 === 0 || i === list.length - 1) }
  const rails = (a, b) => keep(Array.from({ length: Math.round(Math.abs(b - a) / 2) + 1 }, (_, i, all) => over(a + (b - a) * i / Math.round(Math.abs(b - a) / 2), 3.4)))
  const lane = ([ax, az, bx, bz]) => keep(Array.from({ length: Math.round(Math.hypot(bx - ax, bz - az) / 2) + 1 }, (_, i) => { const u = i / Math.round(Math.hypot(bx - ax, bz - az) / 2); return P(ax + (bx - ax) * u, 3.4, az + (bz - az) * u) }))
  // how far into a street a point is: 1 between the fronts, 0 up over the roofs
  const inStreet = q => { let d = 1e9; for (const list of streets) for (const v of list) d = Math.min(d, Math.hypot(q.x - v.x, q.z - v.z) + Math.abs(q.y - v.y) * 2); return 1 - ease((d - 3) / 14) }
  // the town clock: she comes down to the snow at its foot, climbs the whole wall, then winds round it to the bell
  const HIGH = 37.5 + EXT * TALL, WIND = HIGH - 18.5 // the bell's height, and where the climb turns into the winding
  const FACE_Y = (14.2 + EXT) * TALL // the middle of the clock's dials (tower.js)
  const [tx, tz] = TOWER, A = -Math.PI / 2, at_ = (a, y, rad) => P(tx + Math.cos(a) * rad, y, tz + Math.sin(a) * rad)
  const TOPA = 2.33 + 2 * Math.PI
  const about = [at_(A, 3, 20), at_(A, 1.4, 13), at_(A, 1.5, 9), ...[4, 8, 13, 18, 23, 28, WIND].map(y => at_(A, y, 8.4)),
    ...Array.from({ length: 24 }, (_, i) => { const u = (i + 1) / 24; return at_(A + u * (TOPA - A), WIND + 18 * u, 8.6 + 2.6 * Math.min(1, u * 2)) }),
    ...Array.from({ length: 12 }, (_, i) => at_(TOPA + (i + 1) / 12 * 2 * Math.PI, HIGH, 11.2))]
  const nearTower = q => 1 - ease((Math.hypot(q.x - tx, q.z - tz) - 14) / 8)
  const way = [over(w.start + 4, 4.5), ...rails(w.start + 14, 168), P(-66, 7, -84), ...lane(LANES[0]), P(68, 7, -68), ...about,
    P(68, 43, -22), P(56, 32, -4), P(50, 22, 22), P(48.5, 12, 50), P(49, 9, 52), P(44, 6, 80), ...lane(LANES[1]), P(-66, 8, 64), ...rails(514, 484), P(-46, 9, -10), P(-30, 11, 2), P(-12, 12, -2)]
  const line = new THREE.CatmullRomCurve3(way, false, 'centripetal'), N = Math.ceil(line.getLength())
  // gaussian smoothing of a list of points, so nothing in flight or camera can jerk
  const soften = (list, sigma) => {
    const R = Math.ceil(sigma * 2.5), k = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-((i - R) ** 2) / (2 * sigma * sigma)))
    return list.map((_, i) => { const o = V(); let sum = 0; for (let j = -R; j <= R; j++) { o.addScaledVector(list[Math.max(0, Math.min(list.length - 1, i + j))], k[j + R]); sum += k[j + R] } return o.divideScalar(sum) })
  }
  // barely smoothed in the streets, so it stays between the houses; broadly smoothed above them
  const raw = line.getSpacedPoints(N), wide = soften(raw, 9), tight = soften(raw, 3), low = soften(raw.map(p => V(Math.max(inStreet(p), nearTower(p)))), 8)
  const pts = wide.map((p, i) => p.lerp(tight[i], low[i].x))
  // unhurried down the streets, so the neighbours can be seen; quicker over the roofs
  const speed = pts.map(p => V(THREE.MathUtils.lerp(THREE.MathUtils.lerp(CONTROLS.flight.speedRoofs, CONTROLS.flight.speedStreets, inStreet(p)), Math.hypot(p.x - tx, p.z - tz) < 13 ? (p.y < WIND ? CONTROLS.flight.climbSpeed + p.y * CONTROLS.flight.climbGain : p.y < HIGH - .3 ? CONTROLS.flight.speedWinding : CONTROLS.flight.speedBell) : 12, nearTower(p)))), v = soften(speed, 4)
  const times = [0]; for (let i = 1; i < pts.length; i++) times[i] = times[i - 1] + pts[i].distanceTo(pts[i - 1]) * 2 / (v[i].x + v[i - 1].x)
  const HZ = 60, total = times.at(-1), track = []
  for (let k = 0, i = 0; k <= total * HZ; k++) { const t = k / HZ; while (i < pts.length - 2 && times[i + 1] < t) i++; track.push(pts[i].clone().lerp(pts[i + 1], clamp((t - times[i]) / (times[i + 1] - times[i])))) }
  const read = (list, s, out = V()) => { const k = Math.max(0, Math.min(list.length - 1.001, s * HZ)), i = Math.floor(k); return out.copy(list[i]).lerp(list[i + 1], k - i) }
  const path = (s, out = V()) => { if (s >= 0) return read(track, s, out); read(track, 0, out); const q = read(track, .2); return out.addScaledVector(q.sub(track[0]), s / .2) }
  // she arrives when the bird first reaches the rings round the tree
  let END = total; for (let s = total * .6; s < total; s += .2) if (Math.hypot(path(s).x - D.x, path(s).z - D.z) < 30) { END = s; break }

  // ---- the two set pieces: the clock strikes (on the beat) while she circles it, then she crosses the moon
  const from_ = s => { const q = path(s); return Math.hypot(q.x - tx, q.z - tz) }
  let IN = 0; while (IN < total && from_(IN) > 9.6) IN += .05
  let TOP = IN; while (TOP < total && path(TOP).y < HIGH - 1.1) TOP += .05
  const T = BEAT + PULSE * Math.ceil((TOP - BEAT) / PULSE), strikes = TOLLS.map((_, i) => T + i * GAP)
  let OUT = T; while (OUT < total && from_(OUT) < 15) OUT += .05
  const MOON = OUT + 2.8
  const going = path(MOON + .4).sub(path(MOON - .4)).setY(0).normalize(), side_ = V(going.z, 0, -going.x)
  if (side_.z > 0) side_.negate()
  const moonDir = side_.multiplyScalar(Math.cos(.38)).setY(Math.sin(.38))
  const moonW = s => Math.exp(-(((s - MOON) / 2) ** 6)), towerW = s => ease((s - IN + 3) / 2) * (1 - ease((s - OUT + .3) / 2.2))
  const busy = s => ease((s - IN + 3) / 2) * (1 - ease((s - MOON - 2) / 2)) // the ordinary close-ups and pull-outs wait

  const around = []; { let last = A; for (let k = Math.floor(IN * 60); k <= Math.ceil((OUT + 2) * 60); k++) { const q = path(k / 60); let a = Math.atan2(q.z - tz, q.x - tx); a += Math.round((last - a) / 6.2832) * 6.2832; around[k] = last = a } }
  const aroundAt = s => s <= IN ? A : around[Math.floor(Math.min(s, T) * 60)]

  // ---- the camera: a choreographed rig round the bird, computed once and smoothed
  // [fraction of the flight, distance, angle off her tail, height above], used over the roofs
  const RIG = [[0, 9, .4, 3], [.25, 16, .3, 7], [.45, 11, -.4, 5], [.6, 24, -.2, 13], [.8, 12, .5, 5], [1, 20, 0, 8]]
  const rig = f => { let i = 0; while (i < RIG.length - 2 && f > RIG[i + 1][0]) i++; const a = RIG[i], b = RIG[i + 1], u = ease((f - a[0]) / (b[0] - a[0])); return [1, 2, 3].map(n => a[n] + (b[n] - a[n]) * u) }
  const heading = soften(track.map((p, i) => { const q = track[Math.min(track.length - 1, i + 30)], o = track[Math.max(0, i - 30)]; return V(q.x - o.x, 0, q.z - o.z).normalize() }), 45)
  const span = END + 120
  const depth = soften(track.map(p => V(inStreet(p))), 40)
  // close-ups beside her, and three pull-backs high over the town
  const CLOSE = [.09, .34, .6, .83].map(f => f * END), FAR = [.22, .5, .72].map(f => f * END)
  const closeness = s => (1 - busy(s)) * Math.max(...CLOSE.map(t => Math.exp(-(((s - t) / 2.3) ** 4))))
  const flightCam = s => {
    const b = path(s), h = read(heading, s).normalize(), [dist, az, up] = rig(clamp(s / END)), ahead = path(Math.min(total, s + .25))
    const c = V(b.x - (h.x * Math.cos(az) + h.z * Math.sin(az)) * dist, Math.max(9.5, b.y + up), b.z - (h.z * Math.cos(az) - h.x * Math.sin(az)) * dist)
    // in a street the camera follows along the bird's own path, so it can never be inside a house
    const low = read(depth, s).x, tail = path(s - .8); tail.y += 1.4
    c.lerp(tail, low)
    // pull-outs: off to one side and not too high, so the light can be watched running out across the town
    const far = (1 - busy(s)) * Math.max(...FAR.map(t => Math.exp(-(((s - t) / 3.4) ** 4)))), turn = FAR.findIndex(t => Math.abs(s - t) < 8) % 2 ? -.75 : .75
    const fx = h.x * Math.cos(turn) + h.z * Math.sin(turn), fz = h.z * Math.cos(turn) - h.x * Math.sin(turn)
    c.lerp(V(b.x - fx * 58, 26, b.z - fz * 58), far)
    const close = closeness(s), side = CLOSE.findIndex(t => Math.abs(s - t) < 6) % 2 ? -1 : 1
    c.lerp(Math.abs(s - CLOSE[0]) < 6 ? V(b.x + h.x * 2.2 - h.z * side * 3.4, b.y + .7, b.z + h.z * 2.2 + h.x * side * 3.4) : path(s - .55).add(V(0, 1.1, 0)), close)
    const o = { c, a: b.clone().lerp(ahead, (.08 + .16 * low) * (1 - close)).lerp(V(b.x + fx * 16, 3, b.z + fz * 16), far) }
    // close on the clock: in to its foot, up the wall under her, round with her; then straight back for the ringing
    const tw = towerW(s)
    if (tw > 0) {
      // far at its foot, in close; then under and behind her up the wall and round it; then straight back for the bell
      const near_ = ease((s - IN + 3) / 2.4), out = ease((s - T - .2) / 3.2), lag = Math.min(s, T) - .08
      const a = aroundAt(lag) - .12, hb = path(Math.min(s, T)), low_ = path(lag)
      const rad = THREE.MathUtils.lerp(THREE.MathUtils.lerp(36, from_(lag) + 1.6, near_), 96, out)
      const y = THREE.MathUtils.lerp(Math.max(1.1, low_.y - 2) + 8 * (1 - near_), 76, out)
      o.c.lerp(V(tx + Math.cos(a) * rad, y, tz + Math.sin(a) * rad), tw)
      const k = .08 + .14 * (1 - near_), to = k + (1 - k) * out // never lose the wall
      o.a.lerp(V(THREE.MathUtils.lerp(hb.x, tx, to), THREE.MathUtils.lerp(hb.y + .7, 30, out), THREE.MathUtils.lerp(hb.z, tz, to)), tw)
    }
    // across the moon: the camera drops below her and drifts alongside, slower than she flies
    const mw = moonW(s)
    if (mw > .001) {
      // a straight dolly at most of her speed, so she slides across the frame
      const eye = path(MOON).addScaledVector(moonDir, -19).addScaledVector(path(MOON + .4).sub(path(MOON - .4)), (s - MOON) * .8 / .8)
      o.c.lerp(eye, mw); o.a.lerp(eye.clone().addScaledVector(moonDir, 19), mw)
    }
    return o
  }
  // as she arrives the camera lets the bird go and wheels slowly round the tree
  const round = v => Math.atan2(v.x - D.x, v.z - D.z), A0 = round(flightCam(END).c), WHEEL = .4
  // round and twice through her tree, then a long revolve. [seconds, x, z, height, heading, pitch], tree at 0,0
  const PI = Math.PI, LOOP = 21, TREE = END + 7.5, STILL = TREE + LOOP // after the two passes, the hush
  const KEYS = [[0, 0, 58, 23, PI, -.14], [2.4, 17, 17, 16, PI + .78, 0], [3.9, 1.5, -1.5, 15, PI + .79, .05], [5, -10, -9, 15, PI - .5, .08], [6.1, -16, -7, 15, PI - 1.98, .05],
    [8.3, -15, 10, 7, PI - .98, .38], [10.3, 0, 19, 13, PI, .2], [12.2, 17, 9, 27, PI + 1.08, -.12], // under the hem, then up beside the star
    [13.7, 1.3, -.6, 21, PI + 1.08, -.05], [14.8, -10, -8, 19, PI - .4, -.05], [15.9, -18, -9, 19, PI - 2.03, -.04],
    [18.3, -30, 18, 20, PI - 1.03, -.08], [LOOP, 0, 48, 21, PI, -.1]]
  const key = i => KEYS[Math.max(0, Math.min(KEYS.length - 1, i))]
  const loop = u => {
    if (u >= LOOP) { const k = 1 - Math.exp((LOOP - u) / 3), a = 1.26 * k, rad = 48 + 8 * k; return [Math.sin(a) * rad, Math.cos(a) * rad, 21 - 5 * k, PI + a, -.1 + .13 * k] } // glides to rest
    let i = KEYS.length - 2; while (KEYS[i][0] > u) i--
    const [a, b, c, d] = [key(i - 1), key(i), key(i + 1), key(i + 2)], h = c[0] - b[0], x = (u - b[0]) / h, x2 = x * x, x3 = x2 * x
    return [1, 2, 3, 4, 5].map(n => (2 * x3 - 3 * x2 + 1) * b[n] + (x3 - 2 * x2 + x) * h * (c[n] - a[n]) / (c[0] - a[0] || 1) + (-2 * x3 + 3 * x2) * c[n] + (x3 - x2) * h * (d[n] - b[n]) / (d[0] - b[0] || 1)) }
  const camRaw = [], aimRaw = []
  for (let k = 0; k <= span * HZ; k++) {
    const s = k / HZ, { c, a } = flightCam(Math.min(s, END)), e = ease((s - END + 4) / 8)
    if (e > 0) {
      const from = round(c), turn = A0 + Math.max(0, s - END) * WHEEL - from, ang = from + Math.atan2(Math.sin(turn), Math.cos(turn)) * e
      const u = s - END, round_ = 58, out = clamp((round_ - 34) / 26) // 60 is all of it, 34 is in among the boughs
      const rad = THREE.MathUtils.lerp(Math.hypot(c.x - D.x, c.z - D.z), round_, e)
      c.set(D.x + Math.sin(ang) * rad, THREE.MathUtils.lerp(c.y, 13 + 11 * out, e), D.z + Math.cos(ang) * rad); a.lerp(V(D.x, 16.5 - 2 * out, D.z), e)
    }
    const in_ = ease((s - TREE) / 2.5)
    if (in_ > 0) {
      const base = A0 + (TREE - END) * WHEEL, co = Math.cos(base), si = Math.sin(base), [x, z, y, yaw, pitch] = loop(Math.max(0, s - TREE))
      const eye = V(D.x + x * co + z * si, y, D.z + z * co - x * si)
      a.lerp(V(Math.sin(yaw + base) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw + base) * Math.cos(pitch)).multiplyScalar(18).add(eye), in_); c.lerp(eye, in_)
    }
    camRaw.push(c); aimRaw.push(a)
  }
  const camTrack = soften(camRaw, 24), aimTrack = soften(aimRaw, 12)

  const front = q => V(q.pos.x, 2.5, q.pos.z)
  const nearest = q => { let best = 0, bd = 1e9; const p = V(); for (let t = 0; t <= total; t += .1) { const d = path(t, p).distanceTo(q); if (d < bd) { bd = d; best = t } } return best }
  const places = [at(w.start + 8, 0, 3), front(post), at(museum, 0, 4), front(choc), front(globe)].map((p, i) => ({ p, t: i ? nearest(p) : .8 }))

  // ---- neighbours: as the robin comes down a street they step out from the house fronts, and the children jump
  const out = new THREE.Group(); scene.add(out)
  const people = []
  for (const street of streets) for (let j = 3, n = 0; j < street.length - 1; j += 3, n++) {
    const a = street[j - 1], b = street[j + 1], len = Math.hypot(b.x - a.x, b.z - a.z) || 1, m = street[j]
    const side = n % 2 ? 1 : -1, nx = -(b.z - a.z) / len * side, nz = (b.x - a.x) / len * side, kind = ['child', 'elf', 'child'][n % 3]
    const p = folk.puppet(kind, out), size = kind === 'child' ? .68 + r() * .14 : .92
    p.root.scale.setScalar(size); p.root.visible = false
    people.push({ p, size, kid: kind === 'child', m, nx, nz, reach: 2.8 + r() * .5, when: nearest(V(m.x, 3.4, m.z)) - 3.2 + r() * .6, phase: r() * 6.283 })
  }
  const greet = (s, q12) => { if (import.meta.env.DEV) window.__people = people.map(h => [h.when, h.m.x, h.m.z, h.p.root.visible]); for (const h of people) {
    const age = s - h.when, near = Math.hypot(h.m.x - camera.position.x, h.m.z - camera.position.z) < 75
    h.p.root.visible = age > 0 && age < 20 && near
    if (!h.p.root.visible) continue
    const u = ease(age / 1.6), side = 5.6 - (5.6 - h.reach) * u, walking = u < 1, x = h.m.x + h.nx * side, z = h.m.z + h.nz * side, b = q12 * 9 + h.phase
    const jump = !walking && h.kid ? Math.abs(Math.sin(q12 * 6.5 + h.phase)) * .35 : walking ? Math.abs(Math.sin(b)) * .12 : 0
    h.p.root.position.set(x, jump, z); h.p.root.rotation.y = w.facing(x, z, camera.position.x, camera.position.z)
    const wave = Math.sin(b) * .35, up = h.kid && !walking ? 1.9 : .35
    folk.pose(h.p, { armL: -up - wave, armR: up - wave, head: Math.sin(q12 * 3 + h.phase) * .15, hop: 0, legL: walking ? Math.sin(b) * .5 : jump * .5, legR: walking ? -Math.sin(b) * .5 : -jump * .5 })
  } }

  // ---- the gold thread
  const n = Math.ceil(END * 24), tp = [], tn = [], te = [], tt = [], idx = []
  const p = V(), q = V()
  for (let i = 0; i <= n; i++) {
    const s = i / n * END; path(s, p); path(s + .02, q); q.sub(p).normalize()
    for (const e of [-1, 1]) { tp.push(p.x, p.y, p.z); tn.push(q.x, q.y, q.z); te.push(e); tt.push(s) }
    if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3) }
  }
  const tg = new THREE.BufferGeometry()
  tg.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); tg.setAttribute('aDir', new THREE.Float32BufferAttribute(tn, 3)); tg.setAttribute('aEdge', new THREE.Float32BufferAttribute(te, 1)); tg.setAttribute('aT', new THREE.Float32BufferAttribute(tt, 1)); tg.setIndex(idx)
  const tu = { uT: { value: 0 } }
  const thread = new THREE.Mesh(tg, new THREE.ShaderMaterial({ uniforms: tu, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 aDir; attribute float aEdge, aT; uniform float uT; varying float vE, vAge, vNear; void main(){ vE = aEdge; vAge = uT - aT;
      vec4 m = modelViewMatrix * vec4(position, 1.); vec3 d = normalize((modelViewMatrix * vec4(aDir, 0.)).xyz); vec3 side = normalize(cross(d, m.xyz));
      vNear = smoothstep(4., 22., -m.z) * (1. - smoothstep(30., 55., -m.z)); m.xyz += side * aEdge * max(.05, -m.z * .0022); gl_Position = projectionMatrix * m; }`,
    fragmentShader: `varying float vE, vAge, vNear; void main(){ if (vAge < .14) discard; float a = 1. - abs(vE);
      gl_FragColor = vec4(1., .66 + .14 * a, .08, smoothstep(0., .7, a) * .4 * exp(-vAge * .7) * (1. - smoothstep(.3, .8, vAge)) * smoothstep(.14, .5, vAge) * vNear); }` }))
  thread.frustumCulled = false; scene.add(thread)

  const dot = radial('255,255,255'), centre = V(D.x, 17, D.z)

  // loose glints shed by the bird
  const G = 100, gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(G * 3), 3))
  const glints = new THREE.Points(gg, new THREE.PointsMaterial({ map: dot, color: '#ffd25a', size: .09, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); glints.frustumCulled = false; scene.add(glints)
  const jit = Array.from({ length: G }, () => V(r() - .5, r() - .5, r() - .5))

  // ---- the town wakes where it has flown: a ring of light spreads from the bird, out to the farthest roof before she arrives
  const trail = Array.from({ length: Math.ceil(END * 4) }, (_, i) => path(i / 4))
  // the bird's ring, for roofs the camera never looks at
  const ringAt = (x, z) => { let best = 1e6; for (let i = 0; i < trail.length; i++) { const d = Math.hypot(x - trail[i].x, z - trail[i].z), t = i / 4 + (d < 40 ? d / 80 : .5 + (d - 40) / 6); if (t < best) best = t } return best }
  // only the roofs round the robin light, just ahead of her: everything else sleeps until the clock strikes
  const wakeAt = (x, z) => {
    const h = ((x * .731 + z * .377) % 1 + 1) % 1, bell = T + Math.hypot(x - tx, z - tz) / RING
    for (let i = 0; i < trail.length && i / 4 < bell; i++) if (Math.hypot(x - trail[i].x, z - trail[i].z) < 17) return Math.max(.1, i / 4 - 1.2 + h * .4)
    return bell
  }
  w.city.wake(wakeAt)
  w.city.trace(0, 0) // the finale's writing head and curl drop are not part of this act
  const cardWake = new Map([...w.cards, ...w.glows].map(o => [o, wakeAt(o.x, o.z)]))
  // cards share their paper, so dimmed copies are kept by level: asleep, waking, waking more, awake
  const levels = new Map(), shade = (mat, i) => { if (!levels.has(mat)) levels.set(mat, Array.from({ length: 24 }, (_, k) => '#' + new THREE.Color('#1d2548').lerp(new THREE.Color('#a596a8'), k / 23).getHexString()).map(c => { const m = mat.clone(); m.color.multiply(new THREE.Color(c)); return m })); return levels.get(mat)[i] }
  const warm = radial('255,165,50'), red = radial('255,45,30')
  // their painted windows are amber, not white-hot, so act 1 cuts its own window light from each card's art
  const panes = new Map(), paneOf = img => {
    if (!panes.has(img)) {
      const W = Math.ceil(img.width / 2), H = Math.ceil(img.height / 2), a = canvas(W, H), g = a.getContext('2d'); g.drawImage(img, 0, 0, W, H)
      const d = g.getImageData(0, 0, W, H), px = d.data; let lit = 0
      for (let j = 0; j < px.length; j += 4) { const R = px[j]; if (R > 105 && px[j + 1] > R * .56 && px[j + 2] < R * .62 && px[j + 3] > 200) { lit++; px[j] = 255; px[j + 1] = 176; px[j + 2] = 72; px[j + 3] = Math.min(255, (R - 80) * 2) } else px[j + 3] = 0 }
      g.putImageData(d, 0, 0)
      const soft = canvas(Math.ceil(W / 6), Math.ceil(H / 6)); soft.getContext('2d').drawImage(a, 0, 0, soft.width, soft.height)
      g.globalCompositeOperation = 'lighter'; g.drawImage(soft, 0, 0, W, H) // the spill round each pane
      panes.set(img, lit > 40 ? tex(a) : null)
    }
    return panes.get(img)
  }
  w.cards.forEach((c, i) => {
    const face = c.flap.children[2], map = !c.arch && paneOf(face.material.map.image)
    if (c.glow) c.glow.visible = false
    if (map) { c.pane = new THREE.Mesh(face.geometry, new THREE.MeshBasicMaterial({ map, color: i % 5 === 2 ? '#ff5038' : '#ffffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: 0 })); c.pane.scale.copy(face.scale); c.pane.position.copy(face.position); c.pane.position.z += .018; c.flap.add(c.pane) }
    c.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: i % 5 === 2 ? red : warm, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); c.halo.scale.set(c.h * 1.5, c.h * 1.35, 1); c.halo.visible = false; scene.add(c.halo)
  })
  w.cards.forEach(c => { if (c.name === 'landmarks_3') { c.gone = true; c.group.visible = false } }) // there is one clock, and it is real
  // the moon: two layers of cut paper, hung in one fixed part of the sky
  const moonMap = (() => {
    const c = canvas(512, 512), g = c.getContext('2d'), q = rng(8), disc = (x, y, d, fill) => { g.fillStyle = fill; g.beginPath(); g.arc(x, y, d, 0, 7); g.fill() }
    const h = g.createRadialGradient(256, 256, 150, 256, 256, 256); h.addColorStop(0, '#ffe3a860'); h.addColorStop(1, '#ffe3a800'); disc(256, 256, 256, h)
    const torn = (x, y, d, fill) => { g.fillStyle = fill; g.beginPath(); for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283, e = d + (q() - .5) * 5; g.lineTo(x + Math.cos(a) * e, y + Math.sin(a) * e) } g.fill() }
    torn(264, 267, 169, '#040818aa'); torn(256, 256, 169, '#f6ead0'); disc(256, 256, 160, '#e6d09a')
    g.save(); g.beginPath(); g.arc(256, 256, 160, 0, 7); g.clip()
    for (let i = 0; i < 26; i++) { const x = 100 + q() * 312, y = 100 + q() * 312, d = 8 + q() ** 3 * 52; disc(x, y, d, '#b0915a77'); disc(x + d * .12, y + d * .14, d * .82, '#d9c28a66') }
    for (let i = 0; i < 2600; i++) { g.fillStyle = q() < .5 ? '#7a5a2c22' : '#fffbe833'; g.fillRect(96 + q() * 320, 96 + q() * 320, 2 + q() * 8, 2) }
    const s = g.createRadialGradient(200, 190, 40, 256, 256, 175); s.addColorStop(0, '#fff6d840'); s.addColorStop(1, '#8a632a60'); disc(256, 256, 170, s); g.restore()
    return tex(c)
  })()
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonMap, transparent: true, depthWrite: false, fog: false })); moon.scale.setScalar(300 * Math.tan(.15) * 2 * 256 / 170); moon.renderOrder = -1.5; scene.add(moon)
  // its own sky has a small painted crescent: one moon is enough
  let moonOut = () => { const m = w.sky.material.map.image, g = m.getContext('2d'), k = m.width, x = .347 * k, y = .24 * m.height, d = .12 * k
    const patch = canvas(d * 2, d * 2), p = patch.getContext('2d'); p.drawImage(m, x - d, y + d * 2.2, d * 2, d * 2, 0, 0, d * 2, d * 2)
    const soft = p.createRadialGradient(d, d, d * .6, d, d, d); soft.addColorStop(0, '#000f'); soft.addColorStop(1, '#0000'); p.globalCompositeOperation = 'destination-in'; p.fillStyle = soft; p.fillRect(0, 0, d * 2, d * 2)
    g.drawImage(patch, x - d, y - d); w.sky.material.map.needsUpdate = true; moonOut = null }
  // the ring of light that runs out over the ground with each toll
  const ringMap = (() => { const c = canvas(512, 512), g = c.getContext('2d'), q = g.createRadialGradient(256, 256, 0, 256, 256, 256)
    for (const [at, a] of [[0, 0], [.6, 0], [.84, .2], [.93, 1], [1, 0]]) q.addColorStop(at, `rgba(255,190,80,${a})`)
    g.fillStyle = q; g.fillRect(0, 0, 512, 512); return tex(c) })()
  const rings = TOLLS.map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: ringMap, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(tx, 4.2, tz); scene.add(m); return m })
  let last = 0
  const paper = w.cards.map(c => c.flap.children.slice(1, 3).map(m => m.material))

  const gold = glitter(scene, { homes: w.city.homes, cards: w.cards, places, wake: wakeAt, trail, centre, end: END, topper: w.art.topper, still: STILL })

  const me = robin(w.art); scene.add(me.bird)
  const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('255,180,60'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .42 })); scene.add(aura)
  const dull = new THREE.Color('#3d3a4e'), here = V(), ahead = V(), look = V(), f0 = V(), f1 = V(), back = V()
  // ---- she leaves the sky, spirals down and perches on the snow beside the tree, very small against it
  const sit = tex(w.art.w_robin_sit), from = path(END), a0 = round(from), LAND = 7, perch = A0 + LAND * WHEEL
  const turnTo = Math.atan2(Math.sin(perch - a0), Math.cos(perch - a0)), r0 = Math.hypot(from.x - D.x, from.z - D.z)
  const birdAt = (t, o) => {
    if (t <= END) return path(t, o)
    const u = ease((t - END) / LAND), ang = a0 + turnTo * u, rad = THREE.MathUtils.lerp(r0, 16, u)
    return o.set(D.x + Math.sin(ang) * rad, THREE.MathUtils.lerp(from.y, .95, u), D.z + Math.cos(ang) * rad)
  }

  // up the clock the camera rises to his level and stays there: square on to the wall while he climbs, then trailing
  // him round as he winds, far enough back that the clock's face stays in the picture
  const BACK = CONTROLS.flight.towerBack, TRAIL = .9 // radians behind him, once he is going round
  const hb = V(), eye = V(), aim = V(), UP = V(0, 1, 0), aimQ = new THREE.Quaternion(), aimM = new THREE.Matrix4()
  // the climb: just below him, looking up the wall. "Up" on screen points away from the tower, so the wall lies
  // along the bottom (about a quarter) and the rest is sky, with him in the middle
  const out_ = V(), up_ = V(), LEAN = .27 // radians the view tips off the wall
  function climbCam(s) {
    path(s, hb)
    const k = ease((s - IN + .6) / 1.4) * (1 - ease((s - T + .4) / 1.8)) * ease((hb.y - 2.5) / 5)
    if (k <= 0) return 0
    out_.set(hb.x - tx, 0, hb.z - tz).normalize()
    up_.copy(out_).multiplyScalar(Math.sin(LEAN)); up_.y = Math.cos(LEAN)
    eye.copy(hb).addScaledVector(up_, -CONTROLS.flight.towerClimb)
    aimQ.setFromRotationMatrix(aimM.lookAt(eye, hb, out_))
    camera.position.lerp(eye, k); camera.quaternion.slerp(aimQ, k)
    return k
  }
  function towerCam(s) {
    path(s, hb)
    const k = ease((s - IN + .6) / 1.4) * (1 - ease((s - T + .4) / 1.8)) * ease((hb.y - WIND + 1) / 4)
    if (k <= 0) return 0
    // a tall phone screen is too narrow for both: further out, trailing less, aimed between him and the clock
    const narrow = clamp((1 - camera.aspect) * 2)
    const u = ease((hb.y - WIND + 3) / 7), a = aroundAt(s - .1) - (TRAIL - .35 * narrow) * u
    const rad = Math.hypot(hb.x - tx, hb.z - tz) + BACK * THREE.MathUtils.lerp(1, .9, u) + 6.5 * narrow * u
    eye.set(tx + Math.cos(a) * rad, hb.y + THREE.MathUtils.lerp(-.6, .9, u), tz + Math.sin(a) * rad)
    // a little inward and toward the dial, so he and the clock share the frame
    aim.set(THREE.MathUtils.lerp(hb.x, tx, (.2 + .2 * narrow) * u), THREE.MathUtils.lerp(hb.y + 1.3, THREE.MathUtils.lerp(hb.y, FACE_Y, .25), u), THREE.MathUtils.lerp(hb.z, tz, (.2 + .2 * narrow) * u))
    aimQ.setFromRotationMatrix(aimM.lookAt(eye, aim, UP))
    camera.position.lerp(eye, k); camera.quaternion.slerp(aimQ, k)
    // between the climb view and this one, never let him slip out of the picture
    const mid = Math.min(1, 4 * k * (1 - k))
    if (mid > 0) { out_.set(0, 1, 0).applyQuaternion(camera.quaternion); camera.quaternion.slerp(aimQ.setFromRotationMatrix(aimM.lookAt(camera.position, hb, out_)), mid) }
    return k
  }

  let roll = 0, tapped = 0, duskNow = 0, skyNow = 1, lvNow = 1
  const BANKS = [[7.5, 4.5], [20.5, 4.5], [61.5, 4.5]] // [middle, half length] in seconds
  // intro: 0 = the world exactly as the train left it, 1 = the flight's own night. start holds what it was
  let start = null
  const mixed = new Map(), lerp = THREE.MathUtils.lerp
  function update(time, intro = 1) {
    const coming = intro < 1
    if (coming && !start) start = {
      near: scene.fog.near, far: scene.fog.far, night: w.night.visible ? w.night.material.opacity : 0,
      brass: w.brass.color.clone(), sky: w.sky.material.color.clone(),
      cards: new Map(w.cards.map(c => [c, { seen: c.group.visible, turn: c.group.rotation.y, flap: c.flap.rotation.x, lit: c.glow?.visible, glow: c.glow?.material.opacity }])),
      glows: new Map(w.glows.map(g => [g, g.m.visible ? g.m.material.opacity : 0])),
    }
    if (moonOut && intro > .5) moonOut()
    moon.material.opacity = intro; w.city.intro(intro)
    const s = Math.min(time, span - .1), q12 = Math.floor(time * FPS) / FPS, land = clamp((s - END) / LAND)
    birdAt(s, here); birdAt(s + .25, ahead); birdAt(s - .4, back)
    f0.subVectors(here, back).normalize(); f1.subVectors(ahead, here).normalize()
    const turn = Math.atan2(f0.z * f1.x - f0.x * f1.z, f0.x * f1.x + f0.z * f1.z), climb = f1.y * 20
    // side-to-side glides in the three long streets: she banks, and the camera tips with her
    const sway = Math.sin(s * 1.75), bank = Math.max(...BANKS.map(([m, d]) => Math.exp(-(((s - m) / d) ** 4)))) * (1 - towerW(s)) * (1 - moonW(s))
    const w_ = s < END - 2 ? bank : 0
    const tilt = .2 * sway * w_
    here.x -= f1.z * sway * w_ * .6; here.z += f1.x * sway * w_ * .6
    me.bird.position.copy(here)
    roll = .22 * Math.sin((s - .25) * 1.75) * w_
    const glide = climb < -3 || land > .65
    read(camTrack, s, camera.position); read(aimTrack, s, look)
    camera.up.set(0, 1, 0); camera.lookAt(look); camera.rotateZ(roll) // after lookAt, or it is wiped out
    const climbing = climbCam(s), under = Math.max(climbing, towerCam(s))

    aura.position.copy(me.bird.position); aura.position.addScaledVector(p.subVectors(me.bird.position, camera.position).normalize(), 2.5) // the glow sits behind the bird, never over it
    const low = read(depth, Math.min(s, END)).x, gap = camera.position.distanceTo(me.bird.position), close = closeness(Math.min(s, END))
    let size = THREE.MathUtils.lerp(CONTROLS.flight.sizeRoofs, CONTROLS.flight.sizeStreets, low) * Math.max(.6, Math.min(1, gap / 13)) * Math.max(1, gap / 34)
    size = THREE.MathUtils.lerp(size, .27, close); size = THREE.MathUtils.lerp(size, CONTROLS.flight.sizeTower * Math.max(1, gap / 30), towerW(s))
    size = THREE.MathUtils.lerp(size, CONTROLS.flight.sizeBehind * Math.max(1, gap / 13.5), under)
    size = THREE.MathUtils.lerp(size, .36, ease(land * 1.4)); me.bird.scale.setScalar(size)
    aura.scale.setScalar(5 * size); aura.material.opacity = .2 * (1 - .8 * low) * (1 - .8 * close) * (1 - land)
    const circling = s > IN && s < T + 2 && here.y > WIND // the straight climb is done: she is going round
    me.pose(camera, f1, Math.floor(q12 * FPS), glide && !tilt && under < .5, turn, under > .5 && !circling, circling && under < .5); me.bird.rotateZ(tilt * 2.2)
    // the clock: she may pass behind it
    const mw = moonW(s)
    me.settle(land > 0 || (s > IN - 1 && s < T + 3), land >= .995 && sit, camera, D)
    if (mw > .001) me.bird.scale.multiplyScalar(THREE.MathUtils.lerp(1, .48 / size, mw))
    const off = p.subVectors(here, camera.position).normalize().angleTo(moonDir), dark = (1 - ease((off - .12) / .12)) * (1 - land)
    me.shade(dark); aura.material.opacity *= 1 - Math.max(dark, mw)
    moon.position.copy(camera.position).addScaledVector(moonDir, 300)
    w.city.ring(s, strikes); thread.visible = mw < .2
    strikes.forEach((at, i) => { if (last < at && s >= at && s - at < .5) sfx.bell((1.6 + TOLLS[i] * 1.6) * CONTROLS.flight.bellVolume) }); last = s
    rings.forEach((m, i) => { const u = s - strikes[i]; m.visible = u > 0 && u < 7; m.scale.setScalar(Math.max(.1, u * RING / .93)); m.material.opacity = m.visible ? TOLLS[i] * .8 * (1 - ease((u - 2) / 5)) : 0 })
    tu.uT.value = s; gold.update(s, camera); greet(s, q12)
    const gp = gg.attributes.position
    for (let j = 0; j < G; j++) { const age = ((j / G) * 1.6 + s) % 1.6; birdAt(Math.max(0, s - age), p); gp.setXYZ(j, p.x + jit[j].x * age * 2, p.y + jit[j].y * age * 2 - age * age * .6, p.z + jit[j].z * age * 2) }
    gp.needsUpdate = true; glints.visible = land < .9

    // the town
    const hush = ease((s - STILL) / 4), q = hush * (1 - (tapped ? .65 * ease((s - tapped) / 5) : 0)) // the hush, easing back after her tap
    const high = ease((camera.position.y - 17) / 8)
    if (!coming) w.city.update(0, 0, 0, 1, .4)
    duskNow = ease((s - gold.form) / 4) * (tapped ? 1 - .5 * ease((s - tapped) / 5) : 1) + .42 * q; skyNow = 1 - .4 * q; lvNow = 1 - .8 * q
    w.city.now(s, duskNow, me.bird.position)
    for (const [ci, c] of w.cards.entries()) {
      const d = Math.hypot(c.x - camera.position.x, c.z - camera.position.z)
      const was = coming && start.cards.get(c)
      if (c.glow) { c.glow.visible = !!(coming && was.lit); if (c.glow.visible) { c.glow.material.transparent = true; c.glow.material.opacity = was.glow * (1 - intro) } } // the ride's window paint fades out
      c.group.visible = !c.gone && (Math.hypot(c.x - D.x, c.z - D.z) > 13 || (coming && was.seen && intro < .5))
      const age = s - cardWake.get(c)
      if (c.halo && !c.group.visible) c.halo.visible = false
      if (!c.group.visible) continue
      // walls only lift a little; the windows and the halo round the house do the lighting, both fading in softly
      const k = ease(age / 1.3), more = 1 + .9 * ease(s - T - Math.hypot(c.x - tx, c.z - tz) / RING), lv = Math.round(k * 23 * (1 - .8 * q)), wave = swell(s, Math.hypot(c.x - me.bird.position.x, c.z - me.bird.position.z)) + 2 * toll(s, T, Math.hypot(c.x - tx, c.z - tz))
      const seen = (1 - ease((d - 72) / 50)) * (1 - high) // halos thin out with distance
      if (c.pane) { c.pane.material.opacity = Math.min(1, k * (.65 + .35 * wave) * more) * (1 - .88 * q) * intro; c.pane.visible = k > 0 }
      if (c.halo) { c.halo.material.opacity = .16 * k * more * (.68 + .7 * wave) * seen * (1 - q); c.halo.visible = k > 0 && !c.arch && seen > 0; c.flap.children[1].visible = d < 90; /* far off, the card edge is not worth drawing */ const dx = c.x - camera.position.x, dz = c.z - camera.position.z, n = Math.hypot(dx, dz) || 1; c.halo.position.set(c.x + dx / n * .5, c.h * .5, c.z + dz / n * .5) }
      paper[ci].forEach((m, j) => {
        const to = shade(m, lv); let mat = to
        if (coming) { if (!(mat = mixed.get(to))) mixed.set(to, mat = to.clone()); mat.color.copy(m.color).lerp(to.color, intro) }
        c.flap.children[1 + j].material = mat
      })
      const face = w.facing(c.x, c.z, camera.position.x, camera.position.z), turned = coming ? was.turn + Math.atan2(Math.sin(face - was.turn), Math.cos(face - was.turn)) * intro : face
      if (!c.arch) c.group.rotation.y = turned // never edge-on
      c.shadow.visible = intro < .4; c.flap.rotation.x = coming ? was.flap * (1 - intro) : 0
    }
    for (const g of w.glows) { const on = s > cardWake.get(g); g.m.visible = Math.hypot(g.x - camera.position.x, g.z - camera.position.z) < 90; const k = ease((s - cardWake.get(g)) / 2.6), far = 1 - ease((Math.hypot(g.x - camera.position.x, g.z - camera.position.z) - 68) / 22); g.m.material.opacity = g.o * (.08 + .45 * k * k * (.75 + .45 * swell(s, Math.hypot(g.x - me.bird.position.x, g.z - me.bird.position.z)))) * far * (1 - .85 * q) }
    w.brass.color.set('#c59a4c').lerp(dull, ease((camera.position.y - 9) / 10)) // seen from above, bare rails read as gold scratches on the horizon
    w.night.visible = true; w.night.material.opacity = .22 + .2 * high + .22 * q
    w.sky.material.color.setScalar(1 - .4 * q)
    // the mist draws back as the bird climbs, or the town would vanish under it
    const open = ease((camera.position.y - 7) / 16); scene.fog.near = 30 + 45 * open; scene.fog.far = 170 + 170 * open
    if (coming) { // ease every one of those from how the ride had it
      for (const g of w.glows) { g.m.material.opacity = lerp(start.glows.get(g), g.m.visible ? g.m.material.opacity : 0, intro); g.m.visible = true }
      w.brass.color.lerpColors(start.brass, w.brass.color.clone(), intro)
      w.sky.material.color.lerpColors(start.sky, w.sky.material.color.clone(), intro)
      w.night.material.opacity = lerp(start.night, w.night.material.opacity, intro)
      scene.fog.near = lerp(start.near, scene.fog.near, intro); scene.fog.far = lerp(start.far, scene.fog.far, intro)
    }
  }
  // her tap in the hush: the star flares and the town wakes a little while the song climbs to the tree
  const tap = () => { if (tapped || last < STILL + 2) return false; tapped = last; gold.tap(last); sfx.chime(); buzz(30); return true }

  // the finale has the camera now. What she lit stays lit, and the gold tree gives way to the real one.
  // T: finale cue time; grown: 0..1 how much of the gold tree has gone
  let after = 0
  function handoff(dt, T, grown) {
    after += dt
    const s = last + after, back = ease(after / 4), name = ease((T - 122) / 8), end = T > 223
    // 11: nothing of the flight is switched off on the beat. The trail ages away, its sparks and halo dim, and the
    // people in the street stay a while before they slip out of sight
    const gone = ease(after / 2.5)
    tu.uT.value = s; thread.visible = after < 2.5
    glints.material.opacity = 1 - gone; glints.visible = gone < 1
    if (after < dt * 1.5) aura.userData.o = aura.material.opacity
    aura.material.opacity = (aura.userData.o || 0) * (1 - gone); aura.visible = gone < 1
    greet(s, Math.floor(s * 12) / 12); const stay = 1 - ease((after - 6) / 2)
    for (const h of people) h.p.root.scale.setScalar(h.size * Math.max(.001, stay))
    out.visible = stay > 0
    for (const m of rings) if (m.visible) { m.material.opacity *= Math.exp(-dt * 2); m.visible = m.material.opacity > .01 }
    w.city.now(end ? -1 : s, THREE.MathUtils.lerp(duskNow, .2, back) + .55 * name, centre)
    gold.update(s, camera, grown)
    const sky = THREE.MathUtils.lerp(skyNow, 1, back); w.sky.material.color.setScalar(sky)
    w.brass.color.set('#c59a4c').lerp(dull, 1 - back)
    moon.position.copy(camera.position).addScaledVector(moonDir, 300)
    me.bird.quaternion.copy(camera.quaternion); me.bird.visible = T < 128 // she sits by the tree until the camera climbs
    for (const [ci, c] of w.cards.entries()) {
      const up = c.group.visible && c.flap.rotation.x > -.3, d = Math.hypot(c.x - camera.position.x, c.z - camera.position.z), seen = up && !end ? 1 - ease((d - 72) / 50) : 0
      if (c.pane) { c.pane.visible = up && !end; c.pane.material.opacity = .8 * (1 - .5 * name) }
      if (c.halo) { c.halo.visible = !c.arch && seen > 0; c.halo.material.opacity = .14 * seen * (1 - .5 * name) }
      c.flap.children[1].visible = d < 90
      paper[ci].forEach((m, j) => c.flap.children[1 + j].material = shade(m, Math.round(23 * THREE.MathUtils.lerp(lvNow, 1, back))))
    }
  }
  return { update, tap, handoff, bells: s => s > T - 1 && s < T + 2 * GAP + 3, STILL, get subject() { return me.bird.visible ? me.bird.position : null }, get roll() { return roll }, END, total, places, path, cues: { IN, T, MOON } }
}
