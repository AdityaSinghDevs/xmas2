// Santa's sleigh and five reindeer, sculpted in 3D: turned bodies, tapered legs, gilt antlers, a lacquered sleigh,
// each piece rimmed in parchment like the rest of the paper town. Flies towards +x. 12 fps gallop.
import * as THREE from 'three'
import { canvas, rng } from '../kit'
import { radial } from './world'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// one mesh per colour for everything that moves together (jointed groups stay separate)
function bake(group) {
  group.updateMatrixWorld(true)
  const inv = group.matrixWorld.clone().invert(), by = new Map(), done = []
  const walk = o => { for (const c of [...o.children]) if (c.isMesh) { if (!by.has(c.material)) by.set(c.material, []); const g = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone(); by.get(c.material).push(g.applyMatrix4(inv.clone().multiply(c.matrixWorld))); walk(c); o.remove(c); done.push(c) } else if (c.isGroup) bake(c) }
  walk(group)
  for (const [m, list] of by) group.add(new THREE.Mesh(mergeGeometries(list), m))
}
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), V2 = (x, y) => new THREE.Vector2(x, y)

export function santa(scene) {
  const r = rng(31), tx = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t }
  // moonlight above, lamp light from the town below; paper fibre in the colour map
  const mc = canvas(128, 128), m = mc.getContext('2d')
  const q = m.createRadialGradient(48, 36, 4, 64, 64, 70); q.addColorStop(0, '#fff'); q.addColorStop(.45, '#d8d0c8'); q.addColorStop(.8, '#6d6470'); q.addColorStop(1, '#3a3450'); m.fillStyle = q; m.fillRect(0, 0, 128, 128)
  const warm = m.createRadialGradient(80, 122, 2, 80, 122, 56); warm.addColorStop(0, '#ffb860aa'); warm.addColorStop(1, '#ffb86000'); m.fillStyle = warm; m.fillRect(0, 0, 128, 128)
  const gc = canvas(128, 128), g = gc.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128)
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < .5 ? '#00000018' : '#00000008'; g.fillRect(r() * 128, r() * 128, 2 + r() * 8, 1) }
  const matcap = tx(mc), grain = tx(gc), mats = {}
  const mat = col => mats[col] ||= new THREE.MeshMatcapMaterial({ matcap, map: grain, color: col, fog: false, side: THREE.DoubleSide })
  const rimMat = new THREE.MeshBasicMaterial({ color: '#cdbb94', side: THREE.BackSide, fog: false })
  const mesh = (geo, col, to, x = 0, y = 0, z = 0, rim = .03) => {
    const o = new THREE.Mesh(geo, mat(col)); o.position.set(x, y, z); to.add(o)
    if (rim) { const e = geo.clone(), p = e.attributes.position, n = e.attributes.normal; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * rim, p.getY(i) + n.getY(i) * rim, p.getZ(i) + n.getZ(i) * rim); o.add(new THREE.Mesh(e, rimMat)) }
    return o
  }
  const turned = (pts, seg = 18) => new THREE.LatheGeometry(pts.map(([x, y]) => V2(x, y)), seg)
  const tube = (pts, rad, seg = 24) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), seg, rad, 6)
  const taper = (a, b, ra, rb, col, to, rim) => { const d = V(...b).sub(V(...a)), l = d.length(); const o = mesh(new THREE.CylinderGeometry(rb, ra, l, 9), col, to, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, rim); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o }
  const slab = (pts, depth, col, to, z = 0, rim) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); for (const p of pts.slice(1)) p.length === 4 ? s.quadraticCurveTo(...p) : s.lineTo(...p); const e = new THREE.ExtrudeGeometry(s, { depth, bevelThickness: .04, bevelSize: .035, bevelSegments: 2, curveSegments: 10 }); e.translate(0, 0, -depth / 2); return mesh(e, col, to, 0, 0, z, rim) }

  const BROWN = '#9a6238', DARK = '#3a2216', CREAM = '#eadfc4', RED = '#a82424', GOLD = '#d9b25c', SKIN = '#e2a888', GREEN = '#2f5240'
  const team = new THREE.Group(); team.visible = false; scene.add(team)

  function deer() {
    const d = new THREE.Group()
    const body = mesh(turned([[0, -.82], [.24, -.76], [.37, -.5], [.32, -.05], [.4, .4], [.32, .68], [0, .8]]), BROWN, d); body.rotation.z = -Math.PI / 2
    taper([.55, .12, 0], [.93, .72, 0], .23, .13, BROWN, d)
    taper([.6, -.05, 0], [.9, .5, 0], .15, .07, CREAM, d, 0)
    const head = mesh(turned([[0, -.2], [.15, -.15], [.19, -.02], [.14, .14], [.085, .3], [.08, .4], [0, .45]]), BROWN, d, 1.05, .84); head.rotation.z = -1.9
    mesh(turned([[0, -.06], [.06, -.035], [.07, .01], [0, .06]], 10), DARK, d, 1.46, .7, 0, 0).rotation.z = -1.9
    for (const s of [-1, 1]) {
      mesh(turned([[0, -.025], [.03, 0], [0, .025]], 8), '#120a08', d, 1.17, .93, s * .155, 0)
      const ear = slab([[0, 0], [-.2, .02, -.3, .17], [-.08, .17, .04, .08]], .03, BROWN, d, s * .14, .015); ear.position.set(.93, .97, s * .14); ear.rotation.x = s * .5
      const a = [[1, 1.0, s * .08], [.86, 1.34, s * .2], [.94, 1.62, s * .3], [1.14, 1.76, s * .33]]
      mesh(tube(a, .034), GOLD, d, 0, 0, 0, .012); mesh(tube([[.89, 1.27, s * .17], [1.08, 1.34, s * .24], [1.2, 1.48, s * .26]], .026, 10), GOLD, d, 0, 0, 0, .012)
      mesh(tube([[.9, 1.56, s * .28], [.72, 1.68, s * .34], [.66, 1.84, s * .36]], .024, 10), GOLD, d, 0, 0, 0, .012)
    }
    taper([-.76, .1, 0], [-1.0, .34, 0], .11, .04, CREAM, d)
    const legs = []
    for (const [x, s] of [[.5, -1], [.5, 1], [-.52, -1], [-.52, 1]]) {
      const hip = new THREE.Group(); hip.position.set(x, -.16, s * .2); d.add(hip); taper([0, .08, 0], [0, -.42, 0], .13, .065, BROWN, hip)
      const knee = new THREE.Group(); knee.position.y = -.42; hip.add(knee); taper([0, .02, 0], [0, -.4, 0], .062, .045, BROWN, knee); taper([0, -.38, 0], [.03, -.52, 0], .05, .075, DARK, knee)
      legs.push({ hip, knee, front: x > 0, s })
    }
    const belt = mesh(new THREE.TorusGeometry(.38, .045, 8, 28), RED, d, .3, .02, 0, .012); belt.rotation.y = Math.PI / 2
    for (let i = 0; i < 5; i++) { const a = -.9 + i * .45; mesh(turned([[0, .05], [.035, .03], [.055, -.04], [0, -.035]], 8), GOLD, d, .34, .02 - Math.cos(a) * .43, Math.sin(a) * .43, 0) }
    bake(d); d.userData.legs = legs; return d
  }
  // two pairs and a leader
  const herd = [[2.7, -.55], [2.7, .55], [5.1, -.55], [5.1, .55], [7.5, 0]].map(([x, z], i) => { const d = deer(); d.position.set(x, 0, z); d.scale.setScalar(.92); d.userData.x = x; d.userData.ph = i * 1.3; team.add(d); return d })

  const sleigh = new THREE.Group(); team.add(sleigh)
  const side = [[-1.3, -.3], [1.0, -.3], [1.55, -.25, 1.55, .25], [1.55, .72, 1.18, .66], [1.36, .52, 1.14, .4], [.9, .02, .35, .06], [-.45, .08], [-.85, .16, -.95, .72], [-1.0, 1.08, -1.4, 1.1], [-1.66, .98, -1.45, .84], [-1.3, .72, -1.32, .35]]
  slab(side, .95, RED, sleigh, 0, .035)
  for (const z of [-.56, .56]) {
    mesh(tube([[1.3, .58, z], [1.55, .55, z], [1.5, .15, z], [1.1, .02, z], [.35, .02, z], [-.45, .05, z], [-.82, .25, z], [-.95, .72, z], [-1.2, 1.04, z], [-1.45, 1.08, z], [-1.58, .95, z], [-1.45, .86, z]], .04, 70), GOLD, sleigh, 0, 0, 0, .012)
    mesh(tube([[-1.55, -.8, z], [-.8, -.85, z], [.9, -.85, z], [1.6, -.7, z], [1.92, -.32, z], [1.74, -.08, z], [1.55, -.2, z], [1.62, -.34, z]], .055, 60), GOLD, sleigh, 0, 0, 0, .015)
    for (const x of [-.85, .7]) taper([x, -.82, z], [x + .1, -.3, z * .75], .04, .04, GOLD, sleigh, .01)
    for (const [x, y, s] of [[-.75, -.08, .15], [.1, -.14, .1]]) mesh(new THREE.TorusGeometry(s, .022, 6, 22, 5.2), GOLD, sleigh, x, y, z * .93, 0)
  }

  // him
  const him = new THREE.Group(); him.position.set(-.3, .1, 0); him.scale.setScalar(1.12); sleigh.add(him)
  mesh(turned([[0, 0], [.46, .02], [.44, .25], [.36, .5], [.33, .72], [.2, .9], [0, .95]]), RED, him)
  const hem = mesh(new THREE.TorusGeometry(.45, .08, 8, 24), CREAM, him, 0, .08); hem.rotation.x = Math.PI / 2
  const waist = mesh(new THREE.TorusGeometry(.395, .055, 8, 24), '#1c1210', him, 0, .4, 0, .01); waist.rotation.x = Math.PI / 2
  mesh(new THREE.TorusGeometry(.075, .022, 6, 4), GOLD, him, .45, .4, 0, 0).rotation.y = Math.PI / 2
  mesh(turned([[0, -.21], [.15, -.17], [.21, 0], [.18, .14], [0, .22]]), SKIN, him, .03, 1.1)
  mesh(turned([[0, -.04], [.055, 0], [0, .05]], 10), '#d8876c', him, .25, 1.09, 0, 0).rotation.z = -1.4
  for (const s of [-1, 1]) {
    mesh(turned([[0, -.02], [.026, 0], [0, .03]], 8), '#20100c', him, .215, 1.16, s * .085, 0)
    mesh(tube([[.24, 1.04, 0], [.24, 1.0, s * .1], [.18, 1.03, s * .19]], .032, 8), CREAM, him, 0, 0, 0, .012)
  }
  const beard = [[-.16, .08], [-.24, -.06, -.14, -.16], [-.18, -.32, -.02, -.34], [.04, -.48, .16, -.32], [.3, -.3, .24, -.14], [.34, -.02, .2, .06], [.06, -.04, -.16, .08]]
  slab(beard, .3, CREAM, him, 0, .015).position.set(.04, .99, 0)
  const hat = new THREE.ConeGeometry(.21, .62, 18, 8, true), hp = hat.attributes.position
  for (let i = 0; i < hp.count; i++) { const k = (hp.getY(i) + .31) / .62; hp.setX(i, hp.getX(i) - k * k * .42); hp.setY(i, hp.getY(i) - k * k * k * .25) }
  hat.computeVertexNormals(); mesh(hat, RED, him, 0, 1.54, 0, .025)
  const brim = mesh(new THREE.TorusGeometry(.2, .06, 8, 22), CREAM, him, 0, 1.24, 0, .012); brim.rotation.x = Math.PI / 2
  mesh(new THREE.IcosahedronGeometry(.09, 1), CREAM, him, -.43, 1.6, 0, .012)
  const arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(.04, .72, s * .3); him.add(a); taper([0, 0, 0], [.42, -.14, s * .03], .13, .08, RED, a); taper([.38, -.13, 0], [.46, -.155, 0], .1, .1, CREAM, a, .01); mesh(turned([[0, -.09], [.08, -.04], [.085, .04], [0, .09]], 10), GREEN, a, .54, -.175, 0, .012).rotation.z = -1.3; return a })
  const sack = mesh(turned([[0, 0], [.4, .05], [.52, .3], [.45, .6], [.2, .8], [.1, .86], [.2, 1.02], [0, .98]]), '#7a5a34', sleigh, -.98, .2); sack.rotation.z = .2
  mesh(new THREE.TorusGeometry(.12, .025, 6, 16), GOLD, sack, 0, .85, 0, 0).rotation.x = Math.PI / 2
  mesh(tube([[0, .8, .1], [.05, 1.2, .14], [.2, 1.32, .14], [.3, 1.2, .14]], .04, 16), CREAM, sack, 0, 0, 0, .012)

  bake(sleigh)
  // reins from his mittens along both sides to the leader
  for (const z of [-1, 1]) mesh(tube([[.34, .7, z * .28], [1.6, .2, z * .6], [3, .12, z * .95], [4.1, .02, z * .7], [5.4, .12, z * .95], [6.5, .05, z * .5], [7.9, .1, z * .4]], .018, 60), GOLD, team, 0, 0, 0, 0)

  // a wake of gold behind the runners
  const N = 150, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), seed = Array.from({ length: N }, () => ({ u: r(), y: r() - .5, z: r() - .5 }))
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); wg.setAttribute('color', new THREE.BufferAttribute(col, 3))
  const wake = new THREE.Points(wg, new THREE.PointsMaterial({ map: radial('255,205,120'), size: .34, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); wake.frustumCulled = false; team.add(wake)
  const lamp = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('255,190,100'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: .8 })); lamp.scale.setScalar(1.5); lamp.position.set(1.45, .75, 0); sleigh.add(lamp)

  const centre = V(3, .2, 0)
  return {
    group: team, him,
    // middle of the team at `at`, flying along `dir`
    place(at, dir, size, t) {
      team.visible = true; const f = Math.floor(t * 12) / 12
      team.scale.setScalar(size)
      // nose along the flight, back always up: never rolls over
      const yaw = Math.atan2(-dir.z, dir.x), pitch = Math.atan2(dir.y, Math.hypot(dir.x, dir.z))
      team.rotation.set(0, yaw, pitch, 'YZX')
      team.position.copy(centre).applyEuler(team.rotation).multiplyScalar(-size).add(at)
      herd.forEach(d => {
        const ph = f * 9 - d.userData.ph
        d.position.y = Math.sin(ph) * .16; d.rotation.z = Math.cos(ph) * .07
        for (const l of d.userData.legs) { const a = Math.sin(ph + (l.front ? 0 : 2.6) + l.s * .3); l.hip.rotation.z = l.front ? .35 + a * .75 : -.3 + a * .65; l.knee.rotation.z = l.front ? -Math.max(0, -a) * 1.5 - .2 : .35 + Math.max(0, a) * .9 }
      })
      sleigh.position.y = Math.sin(f * 9 + 1.6) * .08; sleigh.rotation.z = Math.sin(f * 4.5) * .035
      arms.forEach((a, i) => a.rotation.z = Math.sin(f * 9 + i) * .09)
      seed.forEach((s, i) => { const u = (s.u + f * .55) % 1, k = (1 - u) * (.6 + .4 * Math.sin(f * 14 + i)); pos.set([-1.4 - u * 7, -.55 + s.y * u * 1.8 - u * u * .8, s.z * (.8 + u)], i * 3); col.set([k, k * .82, k * .45], i * 3) })
      wg.attributes.position.needsUpdate = wg.attributes.color.needsUpdate = true
    },
    hide() { team.visible = false },
  }
}
