// the town waking: jointed paper people on brass brads, moving at 12 fps. Each little scene pops up as the engine
// comes near, does its thing, and stays awake behind her. Elves' lights can be plugged in with a tap (or do it alone).
import { lost } from '../report'
import * as THREE from 'three'
import { canvas, rng, sfx, buzz } from '../kit'
import { tex, radial } from './world'

const load = (n, tries = 3) => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => tries > 1 ? setTimeout(() => load(n, tries - 1).then(ok), 800) : (lost(n), ok(null)); i.src = `art/${n}.webp` }) // a weak connection gets three goes
const ease = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v) }
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

// each part: [art, pin x, pin y] (fractions of the part), then where on the torso it is pinned
const RIG = {
  child: { h: 1.95, torso: 'child_2', head: ['child_1', .49, .86, .5, .1], armL: ['child_3', .7, .17, .17, .25], armR: ['child_4', .3, .17, .83, .25], legL: ['child_5', .3, .14, .34, .86], legR: ['child_6', .68, .14, .66, .86] },
  elf: { h: 1.8, torso: 'elf_2', head: ['elf_1', .49, .85, .5, .1], armL: ['elf_3', .83, .1, .14, .27], armR: ['elf_4', .17, .1, .86, .27], legL: ['elf_5', .8, .09, .36, .9], legR: ['elf_6', .17, .09, .64, .9] },
  skater: { h: 2.05, torso: 'skater_3', head: ['skater_1', .59, .86, .5, .1], armL: ['skater_4', .74, .15, .13, .26], armR: ['skater_2', .2, .4, .87, .26], legL: ['skater_6', .69, .14, .34, .86], legR: ['skater_5', .17, .14, .66, .86] },
  snowman: { h: 2.3, torso: 'snowman_p_4', head: ['snowman_p_1', .52, .86, .5, .1], armL: ['snowman_p_2', .87, .78, .15, .19], armR: ['snowman_p_3', .11, .77, .85, .19], legL: ['snowman_p_5', .68, .13, .28, .9], legR: ['snowman_p_6', .3, .13, .72, .9] },
}

export async function townLife(scene, w, { avoid, hint }) {
  const names = Object.values(RIG).flatMap(r => [r.torso, ...['head', 'armL', 'armR', 'legL', 'legR'].map(k => r[k][0])]).concat('snow')
  const art = Object.fromEntries(await Promise.all(names.map(async n => [n, await load(n)])))
  const r = rng(41), unit = new THREE.PlaneGeometry(1, 1), mats = {}
  const mat = n => mats[n] ||= (() => { const map = tex(art[n]); return [new THREE.MeshBasicMaterial({ map, alphaTest: .5, side: THREE.DoubleSide, color: '#f4e6d4' }), new THREE.MeshBasicMaterial({ map, alphaTest: .5, side: THREE.DoubleSide, color: '#5a4a3a' })] })()
  const brad = (() => { const c = canvas(32, 32), g = c.getContext('2d'), q = g.createRadialGradient(12, 11, 1, 16, 16, 15); q.addColorStop(0, '#fff2c0'); q.addColorStop(.5, '#b8924a'); q.addColorStop(1, '#3d2a10'); g.fillStyle = q; g.beginPath(); g.arc(16, 16, 15, 0, 7); g.fill(); return new THREE.MeshBasicMaterial({ map: tex(c), alphaTest: .5 }) })()
  const soft = radial('2,4,14', .75), warm = radial('255,170,70', .8), halo = radial('255,200,120')
  const sprite = (map, size, add = true) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); s.scale.setScalar(size); return s }
  const lay = (map, wd, dp, add) => { const m = new THREE.Mesh(unit, new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); m.rotation.x = -Math.PI / 2; m.scale.set(wd, dp, 1); m.renderOrder = -1; return m }

  function puppet(kind, parent) {
    const R = RIG[kind], t = art[R.torso], tw = t.width, th = t.height, leg = art[R.legL[0]], head = art[R.head[0]]
    const hip = leg.height * (1 - R.legL[2]), cy = hip + (R.legL[4] - .5) * th
    const tall = cy + (.5 - R.head[4]) * th + head.height * R.head[2], k = R.h / tall
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body); parent.add(root)
    const card = (to, n, px, py, z) => { const img = art[n]; const [face, edge] = mat(n); for (const [m, dz, off] of [[edge, -.012, .012], [face, 0, 0]]) { const o = new THREE.Mesh(unit, m); o.scale.set(img.width * k, img.height * k, 1); o.position.set((.5 - px) * img.width * k + off, (py - .5) * img.height * k - off, z + dz); to.add(o) } }
    const torso = new THREE.Group(); torso.position.y = cy * k; body.add(torso); card(torso, R.torso, .5, .5, 0)
    const j = { root, body, torso }
    for (const [name, z] of [['legL', -.03], ['legR', -.03], ['head', .03], ['armL', .05], ['armR', .05]]) {
      const [n, px, py, ax, ay] = R[name], joint = j[name] = new THREE.Group()
      joint.position.set((ax - .5) * tw * k, (.5 - ay) * th * k, z); torso.add(joint); card(joint, n, px, py, 0)
      if (name !== 'head') { const b = new THREE.Mesh(unit, brad); b.scale.setScalar(.055); b.position.z = .012; joint.add(b) }
    }
    const shade = lay(soft, R.h * .8, R.h * .4); shade.position.y = .025; root.add(shade)
    return j
  }
  const pose = (p, o) => { for (const k of ['head', 'armL', 'armR', 'legL', 'legR']) p[k].rotation.z = o[k] || 0; p.torso.rotation.z = o.torso || 0; p.body.position.y = o.hop || 0 }

  // ---------- where the scenes go: all along the line, never at a shop, the museum, a bridge or beside him ----------
  const KINDS = ['runners', 'elves', 'snowman', 'skaters', 'carols']
  const clearRun = (d, side, off, len, gap, flat) => { for (let x = d - 2; x <= d + len; x += 2) { const p = w.at(x, side * off); if ((flat && w.at(x).y > .05) || w.near(p.x, p.z) < gap) return false } return true }
  const scenes = [], paper = () => w.cards.filter(c => !c.arch)
  let n = 0
  const clear = (from, to) => !avoid.some(([a, b]) => to > a && from < b)
  for (let d = w.start + 20; d < w.length - 22; d += 4) {
    // the next kind that fits here; runners need a long clear lane
    let kind, side = n % 2 ? 1 : -1, found = 0
    for (let i = 0; i < KINDS.length && !found; i++) {
      kind = KINDS[(n + i) % KINDS.length]
      const long = kind === 'runners' ? 40 : 0, skate = kind === 'skaters'
      if (!clear(d, d + long)) continue
      for (const s of [side, -side]) if (!found && clearRun(d, s, skate ? 2.7 : 1.6, long || 2, skate ? 2.2 : 1.1, long || kind === 'elves')) found = s
    }
    if (!found) continue
    side = found; n = KINDS.indexOf(kind) + 1 + (n - n % KINDS.length)
    const off = kind === 'skaters' ? 2.7 : kind === 'elves' ? 0 : 1.7
    const root = new THREE.Group(), pos = w.at(d, side * off).setY(0); root.position.copy(pos); scene.add(root)
    const flap = new THREE.Group(); root.add(flap)
    const sc = { kind, d, side, off, root, flap, awake: 0, age: 0, lit: 0, cast: [], extra: {} }
    // move the card scenery out of this spot
    const rad = kind === 'skaters' ? 3.3 : 1.5
    for (const c of paper()) if ((kind === 'skaters' || c.h < 3.5) && Math.hypot(c.x - pos.x, c.z - pos.z) < rad) { c.gone = true; c.group.visible = false }
    build(sc); scenes.push(sc)
    d += 22
  }

  function build(sc) {
    const { flap, side } = sc, add = (kind, x, z) => { const p = puppet(kind, flap); p.root.position.set(x, 0, z); sc.cast.push(p); return p }
    const pool = lay(warm, 3.6, 3.6, true); pool.position.y = .03; sc.root.add(pool); sc.pool = pool
    if (sc.kind === 'runners') { add('child', 0, 0); add('child', .45 * side, -1.1).root.scale.setScalar(.86) }
    if (sc.kind === 'snowman') { add('snowman', 0, 0); add('child', -.85 * side, .5).root.scale.setScalar(.8) }
    if (sc.kind === 'carols') { add('child', -.55, 0); add('child', .1, -.6).root.scale.setScalar(1.08); add('child', .7, .1).root.scale.setScalar(.82); sc.extra.notes = Array.from({ length: 5 }, () => { const s = sprite(noteMap, .34, false); flap.add(s); return s }) }
    if (sc.kind === 'skaters') {
      const ice = lay(iceMap, 3.9, 4.6); ice.position.y = .04; sc.root.add(ice); pool.scale.set(6, 6, 1)
      add('skater', 0, 0); add('skater', 0, 0).root.scale.setScalar(.85)
    }
    if (sc.kind === 'elves') garland(sc, add)
  }

  // two candy-striped poles, a swag of lamps over the line, and an elf at the foot of each
  function garland(sc, add) {
    const g = sc.extra, W = 1.55, H = 3.5
    sc.pool.scale.set(5, 3, 1)
    for (const s of [-1, 1]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(.045, .06, H, 10), poleMat); pole.position.set(s * W, H / 2, 0); sc.flap.add(pole)
      const knob = new THREE.Mesh(unit, brad); knob.scale.setScalar(.2); knob.position.set(s * W, H + .06, .02); sc.flap.add(knob)
      add('elf', s * (W - .12), .35)
    }
    const pts = Array.from({ length: 21 }, (_, i) => { const u = i / 20; return V((u * 2 - 1) * W, H - .06 - .6 * 4 * u * (1 - u), 0) })
    sc.flap.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .012, 4), new THREE.MeshBasicMaterial({ color: '#1d3a2a' })))
    g.bulbs = pts.slice(1, -1).map((p, i) => {
      const b = new THREE.Mesh(bulbGeo, new THREE.MeshBasicMaterial({ color: '#2a2630' })); b.position.copy(p); b.position.y -= .1; sc.flap.add(b)
      const glow = sprite(halo, .75); glow.position.copy(b.position); glow.material.opacity = 0; sc.flap.add(glow)
      return { b, glow, col: new THREE.Color(['#ffc450', '#ff5a46', '#fff0c8', '#5fd08a'][i % 4]) }
    })
    // the loose plug on the ground, waiting
    const plug = g.plug = sprite(halo, .55); plug.position.set(W - .55, .18, .6); sc.flap.add(plug)
  }

  // ---------- the snowball that smacks the glass: a clump of torn, pasted paper snow ----------
  const splat = (() => {
    const c = canvas(512, 512), g = c.getContext('2d'), q = rng(5)
    // flat against the glass: a ragged smack, thin at the edges, running down in drips. Torn paper, not a ball.
    const torn = (pts, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < pts.length; i++) { const [x, y] = pts[i], [u, v] = pts[(i + 1) % pts.length]; for (let k = 0; k < 6; k++) g.lineTo(x + (u - x) * k / 6 + (q() - .5) * 11, y + (v - y) * k / 6 + (q() - .5) * 11) } g.fill() }
    const smack = [[96, 190], [160, 168], [172, 96], [228, 150], [318, 108], [326, 176], [424, 196], [356, 236], [392, 310], [316, 296], [296, 352], [236, 306], [156, 340], [164, 270], [84, 262], [140, 232]]
    const shift = (p, k, dx = 0, dy = 0) => p.map(([x, y]) => [256 + (x - 256) * k + dx, 236 + (y - 236) * k + dy])
    for (const [x, len, wide] of [[186, 120, 22], [262, 170, 28], [330, 80, 18]]) { torn([[x - wide, 270], [x + wide, 270], [x + wide * .35, 270 + len * .7], [x + wide * .7, 270 + len], [x - wide * .7, 270 + len], [x - wide * .35, 270 + len * .7]], '#dfe5f2b8') }
    torn(shift(smack, 1.04, 8, 11), '#10183050'); torn(smack, '#dce3f1d0'); torn(shift(smack, .68, -8, -6), '#f4f3eef0'); torn(shift(smack, .34, -20, -14), '#fbf8ee')
    for (let i = 0; i < 26; i++) { const a = q() * 6.283, d = 180 + q() * 60, x = 256 + Math.cos(a) * d, y = 236 + Math.sin(a) * d * .85, z = 4 + q() * q() * 18; torn([[x - z, y], [x, y - z * .8], [x + z, y + 2], [x - 2, y + z]], '#e6eaf4d8') }
    // painted snow over the paper, and lumps cut from the snowman's own snowballs, squashed by the blow
    g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .4; g.drawImage(art.snow, 0, 0, 512, 512); g.globalAlpha = 1
    const lump = art.snowman_p_5, lw = lump.width, lh = lump.height
    for (const [x, y, wd, ht, turn] of [[222, 214, 120, 92, -.4], [296, 240, 92, 74, .7], [238, 280, 74, 88, .1], [160, 214, 62, 48, -1], [316, 176, 48, 40, .5]]) {
      g.save(); g.translate(x, y); g.rotate(turn); g.beginPath(); g.ellipse(0, 0, wd / 2, ht / 2, 0, 0, 7); g.clip()
      g.drawImage(lump, lw * .18, lh * .28, lw * .64, lh * .56, -wd / 2, -ht / 2, wd, ht); g.restore() }
    for (let i = 0; i < 5000; i++) { g.fillStyle = q() < .5 ? '#6f7fa618' : '#ffffff60'; g.fillRect(q() * 512, q() * 512, 1 + q() * 6, 1 + q() * 2) }
    const m = new THREE.Mesh(unit, new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthTest: false, depthWrite: false, fog: false })); m.renderOrder = 20; m.visible = false; scene.add(m); return m
  })()
  const ball = sprite(splat.material.map, .1, false); ball.visible = false; scene.add(ball)
  let thrown = 9, splatted = 9, balls = 0

  const fwd = V(), rgt = V(), up = V(), from = V(), to = V()
  let first = true, now = 0
  if (import.meta.env.DEV) window.__life = () => scenes.map(s => [s.kind, Math.round(s.d), s.side, s.root.visible, s.root.position.toArray().map(Math.round)])

  return {
    puppet, pose,
    wipe() { if (splat.visible && splatted < 3.2) { splatted = 3.2; sfx.wipe(); buzz(10) } },
    scenes,
    // the engine eases off a little as she comes up to someone, so they can be seen
    slow(dist) { let k = 0; for (const s of scenes) { const a = s.d - dist; if (a > 2 && a < 22) k = Math.max(k, Math.min(1, (22 - a) / 8, (a - 2) / 4)) } return 1 - .38 * k },
    // a tap plugs in the nearest dark garland
    tap(dist) {
      const s = scenes.find(s => s.kind === 'elves' && !s.lit && s.awake && s.d - dist < 24 && s.d - dist > 1)
      if (s) { s.lit = .001; sfx.chime(); buzz([15, 30, 25]); hint('') }
      return !!s
    },
    update(dt, dist, speed, camera, away, hide) { // away 0..1: the finale folds them back into the page
      const q = Math.floor((now += dt) * 12) / 12
      for (const sc of scenes) {
        const ahead = sc.d - dist
        if (!sc.awake && ahead < 30) sc.awake = 1
        const run = sc.kind === 'runners'
        if (run && sc.awake) {
          sc.run ??= 0
          if (ahead < 17) sc.run = Math.min(40, sc.run + dt * Math.min(6.2, speed * .72))
          w.at(sc.d + sc.run, sc.side * sc.off, sc.root.position)
        }
        const d = Math.hypot(sc.root.position.x - camera.position.x, sc.root.position.z - camera.position.z)
        sc.root.visible = !!sc.awake && d < 48 && away < 1 && !(hide && Math.hypot(sc.root.position.x - hide.x, sc.root.position.z - hide.z) < 24)
        if (!sc.root.visible) continue
        sc.age += dt
        const age = Math.floor(sc.age * 12) / 12, a = Math.min(1, age / .75), stand = ease(a) + Math.sin(a * Math.PI) * .16
        const yaw = w.facing(sc.root.position.x, sc.root.position.z, camera.position.x, camera.position.z)
        sc.root.rotation.y = sc.kind === 'elves' ? Math.atan2(w.at(sc.d - 6).x - sc.root.position.x, w.at(sc.d - 6).z - sc.root.position.z) : yaw
        sc.flap.rotation.x = -(1 - stand * (1 - away)) * Math.PI / 2
        sc.pool.material.opacity = ease(sc.age / 1.5) * (1 - away) * (.42 + .05 * Math.sin(q * 7 + sc.d))
        const C = sc.cast, s = Math.sin
        if (run) C.forEach((p, i) => {
          const going = sc.run > 0 && sc.run < 40 && speed > .3, f = q * 13 + i * 2
          if (going) pose(p, { legL: s(f) * .55, legR: -s(f) * .55, armL: -.9 + s(f) * .6, armR: .9 + s(f) * .6, head: s(f) * .05, torso: s(f) * .06 - sc.side * .08, hop: Math.abs(s(f)) * .09 })
          else pose(p, { armL: -1.5 + s(q * 8 + i) * .45, armR: .1, head: s(q * 2 + i) * .1, hop: Math.max(0, s(q * 5 + i * 2)) * .12 })
        })
        if (run && (sc.threw || 0) < 2 && sc.run > 3 + 5 * (sc.threw || 0) && speed > .2 && ahead + sc.run < 16 && balls < 3 && splatted > 4) { sc.threw = (sc.threw || 0) + 1; balls++; thrown = 0; from.copy(sc.root.position).y = 1.3; sfx.wipe() }
        if (sc.kind === 'snowman') {
          const tip = Math.max(0, Math.min(1, (age - 1.1) * 2.2)) * Math.max(0, Math.min(1, (3.6 - (age % 5)) * 3))
          pose(C[0], { armL: s(q * 6) * .22, armR: tip * .9 + s(q * 2) * .06, head: -tip * .34 + s(q * 1.7) * .05, torso: s(q * 1.7) * .035 - tip * .08, hop: Math.abs(s(q * 3)) * .03 })
          pose(C[1], { armL: -1.7 + s(q * 9) * .35, armR: .2 + s(q * 9) * .2, head: s(q * 3) * .12, hop: Math.max(0, s(q * 6)) * .22 })
        }
        if (sc.kind === 'carols') {
          C.forEach((p, i) => pose(p, { armL: .45 + s(q * 3 + i) * .08, armR: -.45 - s(q * 3 + i) * .08, head: s(q * 3 + i * 2) * .17, torso: s(q * 3 + i * 2) * .08, hop: Math.max(0, s(q * 6 + i * 2)) * .03 }))
          sc.extra.notes.forEach((n, i) => { const u = (q * .45 + i / 5) % 1; n.position.set((i - 2) * .38 + s(u * 6 + i) * .18, 1.3 + u * 1.5, .15); n.material.opacity = Math.min(1, u * 5, (1 - u) * 2.5); n.material.rotation = s(u * 8 + i) * .3 })
          if (!sc.sang && ahead < 13) { sc.sang = 1; [0, 1, 2, 3, 4, 5].forEach(i => setTimeout(() => sfx.jingle(i * 2), i * 260)) }
        }
        if (sc.kind === 'skaters') C.forEach((p, i) => {
          const a = q * 1.25 + i * 3.14, x = Math.cos(a) * 1.15, z = Math.sin(a) * 1.5, dir = -Math.sin(a) * Math.cos(yaw) - Math.cos(a) * Math.sin(yaw) * .84
          p.root.position.set(x * Math.cos(yaw) - z * Math.sin(yaw), 0, x * Math.sin(yaw) + z * Math.cos(yaw)).applyAxisAngle(up.set(0, 1, 0), -yaw)
          p.body.scale.x = dir >= 0 ? 1 : -1
          const g = s(q * 4 + i * 2); pose(p, { legL: g * .16, legR: Math.max(0, g) * .4, armL: -.5 + g * .4, armR: -.25 - g * .35, torso: -.12 + g * .05, head: .08 })
        })
        if (sc.kind === 'elves') {
          if (!sc.lit && ahead < 12) sc.lit = .001
          if (!sc.lit && ahead < 22 && first) { first = false; hint('tap') }
          if (sc.lit) { if (sc.lit === .001) { sfx.jingle(2); hint('') } sc.lit += dt }
          const on = sc.lit > .5
          sc.extra.bulbs.forEach((b, i) => { const k = ease((sc.lit - i * .06) * 5); b.b.material.color.set('#2a2630').lerp(b.col, k); b.glow.material.color.copy(b.col); b.glow.material.opacity = k * (.75 + .2 * s(q * 5 + i * 2.3)) * (1 - away) })
          sc.extra.plug.material.opacity = sc.lit ? 0 : .55 + .4 * s(q * 6)
          C.forEach((p, i) => {
            const m = i ? 1 : -1
            pose(p, on ? { armL: -1.8 + s(q * 9 + i) * .3, armR: 1.8 - s(q * 9 + i) * .3, head: s(q * 4 + i) * .14, legL: -.15, legR: .15, hop: Math.abs(s(q * 6 + i * 1.6)) * .2 }
              : { armL: i ? -.2 : -1.5 + s(q * 7) * .25, armR: i ? .25 + s(q * 7) * .2 : .2, head: m * .12 + s(q * 2.5 + i) * .08, torso: i ? -.14 : 0 })
          })
        }
      }
      // the throw, the smack, and the splat sliding down the glass
      thrown += dt
      camera.getWorldDirection(fwd); rgt.setFromMatrixColumn(camera.matrixWorld, 0); up.setFromMatrixColumn(camera.matrixWorld, 1)
      to.copy(camera.position).addScaledVector(fwd, 1.2).addScaledVector(rgt, -.16).addScaledVector(up, .28)
      const u = thrown / .6
      ball.visible = u > 0 && u < 1
      if (ball.visible) { const k = Math.floor(u * 8) / 8; ball.position.lerpVectors(from, to, k); ball.position.y += Math.sin(k * Math.PI) * 1.1; ball.scale.setScalar(.34 - k * .12) }
      if (u >= 1 && thrown - dt < .6) { splatted = 0; sfx.crack(); buzz(35) }
      splatted += dt
      splat.visible = splatted < 4 && away === 0
      if (splat.visible) {
        const a = Math.floor(splatted * 12) / 12, pop = Math.min(1, a * 6), slide = ease((a - .7) / 1.9)
        splat.quaternion.copy(camera.quaternion)
        splat.position.copy(to).addScaledVector(up, -slide * .75)
        splat.scale.set(.46 * (pop + Math.sin(pop * Math.PI) * .2), .46 * pop * (1 + slide * .35), 1)
        splat.material.opacity = 1 - ease((a - 3.2) / .8)
      }
    },
  }
}

const noteMap = (() => { const c = canvas(64, 64), g = c.getContext('2d'); const draw = (col, o) => { g.fillStyle = g.strokeStyle = col; g.lineWidth = 5 + o; g.beginPath(); g.ellipse(24, 47, 11 + o / 2, 8 + o / 2, -.4, 0, 7); g.fill(); g.beginPath(); g.moveTo(34, 46); g.lineTo(34, 10); g.quadraticCurveTo(52, 18, 50, 32); g.stroke() }; draw('#2a1c10', 4); draw('#e6c271', 0); return tex(c) })()
const iceMap = (() => {
  const c = canvas(512, 512), g = c.getContext('2d'), r = rng(9)
  const ring = (rad, col, rough) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.283, k = rad * (1 + (r() - .5) * rough); g.lineTo(256 + Math.cos(a) * k, 256 + Math.sin(a) * k) } g.fill() }
  ring(250, '#d8d2c4', .05); ring(228, '#4f6c96', .04)
  const q = g.createRadialGradient(200, 190, 10, 256, 256, 225); q.addColorStop(0, '#b9d4e8cc'); q.addColorStop(1, '#2a406a00'); g.fillStyle = q; g.fillRect(0, 0, 512, 512)
  g.strokeStyle = '#eef6ff88'; g.lineWidth = 2
  for (let i = 0; i < 46; i++) { g.beginPath(); g.arc(256 + (r() - .5) * 180, 256 + (r() - .5) * 180, 20 + r() * 90, r() * 6, r() * 6 + 1.4); g.stroke() }
  return tex(c)
})()
const poleMat = (() => { const c = canvas(64, 256), g = c.getContext('2d'); g.fillStyle = '#e8dcbc'; g.fillRect(0, 0, 64, 256); g.fillStyle = '#a82424'; for (let y = -64; y < 320; y += 44) { g.beginPath(); g.moveTo(0, y); g.lineTo(64, y + 30); g.lineTo(64, y + 50); g.lineTo(0, y + 20); g.fill() } g.fillStyle = '#0004'; g.fillRect(44, 0, 20, 256); return new THREE.MeshBasicMaterial({ map: tex(c) }) })()
const bulbGeo = new THREE.LatheGeometry([[0, -.1], [.04, -.07], [.055, -.02], [.035, .04], [.022, .05], [.024, .085], [0, .09]].map(([x, y]) => new THREE.Vector2(x, y)), 10)
