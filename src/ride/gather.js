// S7: the robin comes down to her shoulder, the whole town gathers round her, then he walks in.
// All times are cue units of the finale (about 1.3 a second). The camera here is blended over ride.js's wide ending.
import * as THREE from 'three'
import { tex, radial } from './world'
import { sfx, buzz } from '../kit'
import { CONTROLS } from '../content'
import { birds } from '../birds'
import { layout, LANE } from './spacing'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const smooth = v => { v = Math.max(0, Math.min(1, v)); return v * v * v * (v * (v * 6 - 15) + 10) }
const step = (t, n = 12) => Math.floor(t * n) / n

export function gathering(scene, w, folk, renderer, santaMan) {
  const C = CONTROLS.gather, D = w.dot
  const crowd = new THREE.Group(); crowd.visible = false; scene.add(crowd)
  const shadowMap = radial('4,6,18'), unit = new THREE.PlaneGeometry(1, 1)

  // ---------- the town ----------
  // Everyone is one paper card, so a big crowd stays light: the jointed people are photographed once in two poses
  // and swap between them, which reads as stop-motion waving.
  const snap = (kind, armL, armR, head) => {
    const stage = new THREE.Scene(), p = folk.puppet(kind, stage), box = new THREE.Box3()
    folk.pose(p, { armL, armR, head })
    stage.updateMatrixWorld(true); box.setFromObject(p.body) // the drawn parts only, not its floor shadow
    const wide = Math.max(-box.min.x, box.max.x) * 2.1, high = (box.max.y - Math.min(0, box.min.y)) * 1.05
    const cam = new THREE.OrthographicCamera(-wide / 2, wide / 2, high, 0, .1, 30); cam.position.z = 10
    p.root.children.forEach(c => { if (c !== p.body) c.visible = false })
    const to = new THREE.WebGLRenderTarget(Math.round(384 * wide / high), 384); to.texture.colorSpace = THREE.SRGBColorSpace
    const was = renderer.getRenderTarget(), col = renderer.getClearColor(new THREE.Color()), al = renderer.getClearAlpha()
    renderer.setRenderTarget(to); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(stage, cam)
    renderer.setRenderTarget(was); renderer.setClearColor(col, al)
    return { map: to.texture, aspect: wide / high }
  }
  const paper = map => new THREE.MeshBasicMaterial({ map, alphaTest: .5, side: THREE.DoubleSide, color: '#f4e2cc' })
  const drawn = name => { const img = w.art[name]; return { poses: [paper(tex(w.copy(img)))], aspect: img.width / img.height } }
  const jointed = kind => { const a = snap(kind, -.2, .2, .1), b = snap(kind, -1.1, 1.1, -.12); return { poses: [paper(a.map), paper(b.map)], aspect: a.aspect } }
  const little = [['child', 2.6], ['elf', 2.5], ['skater', 2.9], ['child', 2.4], ['snowman', 3.1], ['elf', 2.7], ['skater', 2.8]].map(([k, h]) => [jointed(k), h])
  const grown = [...[1, 2, 3].map(n => 'people_' + n), ...[1, 2, 3, 4, 5, 6].map(n => 'townsfolk_' + n)].map(n => [drawn(n), 4.1])
  const who = [], total = Math.max(0, Math.min(180, Math.round(C.people)))
  const figure = (o, a, r, lag, wide) => who.push({ o, a, r, lag, wide, i: who.length })

  // Santa: the same 3D man as in the sleigh, stood on the snow behind her
  const santa = santaMan.clone(true), sb = new THREE.Box3()
  santa.position.set(0, 0, 0); santa.scale.setScalar(1); santa.rotation.set(0, 0, 0); santa.updateMatrixWorld(true); sb.setFromObject(santa)
  const sk = 4.6 / (sb.max.y - sb.min.y), sant = new THREE.Group(), stood = new THREE.Group()
  santa.scale.setScalar(sk); santa.position.y = -sb.min.y * sk; santa.rotation.y = -Math.PI / 2 // he was made facing +x
  stood.add(santa); sant.add(stood); crowd.add(sant); figure(sant, 2.55, 5.4, .5, 3.6)

  // rings round her, children in front, grown ones further out
  let g = 0, s = 0
  for (let ring = 0; who.length < total; ring++) {
    const r = 3.7 + ring * 1.55, n = Math.floor(2 * Math.PI * r / 1.85)
    for (let j = 0; j < n && who.length < total; j++) {
      const i = (j * 7) % n // scattered, so a short last ring is still spread all round
      let a = -Math.PI + (i + .5 + ring * .37) / n * Math.PI * 2
      a = Math.atan2(Math.sin(a), Math.cos(a))
      if (ring === 1 && Math.abs(a - 2.55) < .4) continue // Santa's place
      const child = ring === 0 || (ring === 1 ? i % 3 !== 0 : i % 2 === 0)
      const [kind, h] = child ? little[s++ % little.length] : grown[g++ % grown.length]
      const o = new THREE.Group(), m = new THREE.Mesh(unit, kind.poses[0]), size = h * (.93 + (i * 7 % 5) * .035)
      m.scale.set(size * kind.aspect, size, 1); m.position.y = size / 2; o.add(m); crowd.add(o)
      figure(o, a, r + Math.sin(i * 12.9) * .28, ring * .5 + (i * 5 % n) / n * 3, size * kind.aspect)
      who[who.length - 1].card = m; who[who.length - 1].poses = kind.poses
    }
  }
  const spots = layout(who.map(p => [Math.sin(p.a) * p.r, Math.cos(p.a) * p.r]), who.map(p => p.wide))
  who.forEach((p, i) => { p.home = spots.home[i]; p.apart = spots.apart[i] })
  const outer = who.reduce((m, p) => Math.max(m, p.r), 7)
  const shades = new THREE.InstancedMesh(unit, new THREE.MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false, opacity: .7 }), who.length)
  shades.frustumCulled = false; crowd.add(shades)
  const flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), mx = new THREE.Matrix4(), sp = V(), sc = V()

  // ---------- the little robin ----------
  const maps = {}; for (const k of ['s1', 's3', 's5', 's7', 's8']) maps[k] = tex(w.art['rb_' + k])
  const bird = new THREE.Mesh(unit, new THREE.MeshBasicMaterial({ map: maps.s1, alphaTest: .4, side: THREE.DoubleSide })); bird.visible = false; bird.renderOrder = 6; scene.add(bird)
  const from = V(D.x + 6, 17, D.z + 19), perch = V(), at = V(), mid = V(), centre = V(), pos = V(), look = V(), alt = V(), aim = V()
  const up = V(0, 1, 0)
  let landed = false

  return {
    weight: 0, focus: V(),
    // turn the whole gathering to face a given way; returns how to put it back
    face(yaw) { const old = who.map(m => m.o.rotation.y); who.forEach(m => m.o.rotation.y = yaw); return () => who.forEach((m, i) => m.o.rotation.y = old[i]) },
    // a, b: her doll and his. camera and look come in holding the wide shot; this changes them in place.
    update(t, T, camera, seen, a, b) {
      const tall = camera.aspect < 1
      const here = smooth((T - 164) / 8), gone = smooth((T - 223) / 9), k = here * (1 - gone)
      this.weight = k
      // where they stand: well clear of the tree while the camera goes round, back to the wide shot's place after
      centre.set(D.x - 1.1, 0, THREE.MathUtils.lerp(D.z + 27, a.position.z, gone))
      const home = a.position.x
      a.position.x = THREE.MathUtils.lerp(centre.x, home, gone); a.position.z = centre.z

      // him: up from the bottom of the screen, along the way they open for him, twelve frames a second
      const u = step(Math.max(0, Math.min(1, (T - 201) / 11)), 110), e = u * u * (3 - 2 * u), walking = u > 0 && u < 1, q = step(t)
      const met = Math.max(0, Math.min(1, (T - 212) / 3))
      b.visible = u > 0
      b.position.set(a.position.x + 2.2, 2.3 + (walking ? Math.abs(Math.sin(q * 10)) * .24 : 0), centre.z + 17 * (1 - e))
      b.rotation.z = walking ? Math.sin(q * 10) * .06 : -.04 * met
      a.position.y = 2.3 + Math.sin(Math.min(1, met * 1.6) * Math.PI) * .4
      mid.copy(centre).setX(centre.x + LANE * 2.2)

      // the town: hurries in, then parts to left and right, leaving the way in front of her open
      const way = smooth((T - 198) / 6)
      crowd.visible = T > 172
      for (const m of who) {
        const c = step(Math.max(0, Math.min(1, (T - 173 - m.lag) / 8)), 70), moving = c > 0 && c < 1
        const far = 1 + 15 * (1 - c * (2 - c)) / Math.hypot(...m.home) // in from further out, along their own line
        const x = THREE.MathUtils.lerp(m.home[0], m.apart[0], way) * far, z = THREE.MathUtils.lerp(m.home[1], m.apart[1], way) * far
        m.o.visible = c > 0
        const hop = moving ? Math.abs(Math.sin(q * 11 + m.i)) * .2 : Math.max(0, Math.sin(q * 3.4 + m.i * 1.7)) * .09
        m.o.position.set(centre.x + x, hop, centre.z + z)
        m.o.rotation.z = moving ? Math.sin(q * 11 + m.i) * .08 : Math.sin(q * 1.6 + m.i) * .02
        if (m.poses?.length > 1) m.card.material = m.poses[Math.floor(t * 2.5 + m.i * .37) % 2]
        shades.setMatrixAt(m.i, mx.compose(sp.set(m.o.position.x, c > 0 ? .06 : -9, m.o.position.z), flat, sc.set(2.2, 1.2, 1)))
      }
      shades.instanceMatrix.needsUpdate = true

      // ---------- camera ----------
      // 1. with the robin
      const fly = smooth((T - 167) / 12)
      perch.set(.5, 1.22, .1).applyAxisAngle(up, a.rotation.y).add(a.position) // her shoulder, as she is turned
      at.lerpVectors(from, perch, fly)
      const curl = 1 - fly, turn = fly * Math.PI * 3
      at.x += Math.sin(turn) * 4.5 * curl; at.z += (Math.cos(turn) - 1) * 3 * curl; at.y += Math.sin(fly * Math.PI) * 1.2
      const near = smooth((T - 169) / 10)
      pos.set(at.x + 1.6 - near * 1.2, at.y + 1.2 - near * .7, at.z + 10 - near * 3.4); look.copy(at); look.y -= near * .35
      // 2. once round her, coming in; further back the bigger the crowd
      const round = smooth((T - 180) / 7), yaw = Math.PI * 2 * smooth((T - 182) / 16), back = Math.max(0, outer - 7)
      const R = (tall ? 19 : 16) - 4 * smooth((T - 182) / 9) + back * .9
      const cy = Math.cos(yaw), depth = 8 + (R - 8) * smooth((cy + .35) / .7) // the circle flattens on the tree's side, clear of its boughs
      alt.set(centre.x + Math.sin(yaw) * R, 12 + back * .8, centre.z + cy * depth); aim.set(centre.x, 2.1, centre.z)
      pos.lerp(alt, round); look.lerp(aim, round)
      // 3. he comes: one slow push in to the two of them, the town still round them
      const two = smooth((T - 198) / 18)
      alt.set(mid.x, tall ? 5.6 : 5, mid.z + (tall ? 14 : 11.5)); aim.set(mid.x, tall ? 1.2 : .9, mid.z)
      pos.lerp(alt, two); look.lerp(aim, two)
      // 4. right in close on the two of them, the town still behind; fitted to the screen's shape
      const close = smooth((T - 208) / 7), tn = Math.tan(camera.fov * Math.PI / 360), d = Math.max(6.4 / (2 * tn * camera.aspect), (tall ? 9 : 7.4) / (2 * tn))
      alt.set(mid.x, 3.2, mid.z + d); aim.set(mid.x, tall ? 1.7 : 1.5, mid.z)
      pos.lerp(alt, close); look.lerp(aim, close)
      camera.position.lerp(pos, k); seen.lerp(look, k)
      this.focus.copy(T < 180 ? at : two > .5 ? mid : centre)

      // everyone is paper on a stick: each turns to face the lens (he keeps his front to us as he walks up)
      const face = o => { o.rotation.y = Math.atan2(camera.position.x - o.position.x, camera.position.z - o.position.z) }
      face(a); face(b); b.rotation.y *= smooth((T - 212) / 3)
      // the town's cards all lie parallel, so no two can ever cut through each other
      const yaw0 = Math.atan2(camera.position.x - seen.x, camera.position.z - seen.z)
      for (const m of who) m.o.rotation.y = yaw0

      // the robin: flaps down, brakes, folds its wings on her shoulder
      bird.visible = T > 166
      const sat = T > 179
      const frame = sat ? 's7' : fly > .9 ? 's8' : ['s1', 's3', 's5', 's3'][Math.floor(t * 12) % 4]
      bird.material.map = maps[frame]
      // the shoulder is in her own frame, so it stays with her as she turns to the lens
      if (sat) at.set(.5, 1.22, .1).applyAxisAngle(up, a.rotation.y).add(a.position)
      bird.position.copy(at); bird.quaternion.copy(camera.quaternion)
      const size = C.robinSize
      bird.scale.set(-size, size, 1) // it looks in toward her face
      if (sat) bird.position.y += Math.max(0, Math.sin(q * 2.1) - .9) * .8
      if (sat && !landed) { landed = true; birds.peep(); buzz(20) }
      return { walking, met, stride: Math.floor(u * 12) }
    },
  }
}
