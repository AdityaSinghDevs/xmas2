import * as THREE from 'three'
// a sheet hinged at x=0; p = 0 lies right, p = 1 lies left; it bows while turning (free edge trails)
function sheet(w, h, front, back, stiff) {
  const geo = new THREE.PlaneGeometry(w, h, 48, 10), base = geo.attributes.position.array.slice()
  const under = geo.clone(); under.setAttribute('position', geo.attributes.position); under.setAttribute('normal', geo.attributes.normal)
  const uv = under.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i))
  const group = new THREE.Group()
  for (const [g, map, side] of [[geo, front, THREE.FrontSide], [under, back, THREE.BackSide]]) {
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, side, roughness: .92 })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; group.add(m)
  }
  let was
  group.bend = (p, grab) => {
    if (p + grab * 9 === was) return; was = p + grab * 9
    const P = geo.attributes.position, k = Math.sin(p * Math.PI)
    for (let i = 0; i < P.count; i++) {
      const s = base[i * 3] + w / 2, y = base[i * 3 + 1]
      if (k < 1e-3) { P.setXYZ(i, p < .5 ? s : -s, y, 0); continue }
      const c = (stiff ? .015 : .7) * k * (1 + grab * y / h * .6), A = p * Math.PI + c, B = 2 * c
      P.setXYZ(i, w / B * (Math.sin(A) - Math.sin(A - B * s / w)), y, w / B * (Math.cos(A - B * s / w) - Math.cos(A)))
    }
    P.needsUpdate = true; geo.computeVertexNormals()
  }
  return group
}
export class Book {
  constructor(scene, leaves) {
    this.i = 0; this.turning = null; this.grab = 0
    this.sheets = leaves.map((l, k) => { const s = sheet(k ? 2 : 2.07, k ? 3 : 3.11, l.front, l.back, l.stiff); scene.add(s); return s })
  }
  start(k, p = k < this.i ? 1 : 0) { this.turning = { k, p, t: null } }
  settle(to) { const T = this.turning; T.from = T.p; T.to = to; T.t = 0; T.d = .25 + .75 * Math.abs(to - T.p) }
  update(dt, peek) {
    const T = this.turning
    if (T && T.t !== null) {
      T.t = Math.min(1, T.t + dt / T.d); const e = T.t * T.t * (3 - 2 * T.t); T.p = T.from + (T.to - T.from) * e
      if (T.t === 1) { this.i = T.to ? T.k + 1 : T.k; this.turning = null }
    }
    const n = this.sheets.length
    this.sheets.forEach((s, k) => {
      let p = k < this.i ? 1 : 0, g = 0
      if (this.turning?.k === k) { p = this.turning.p; g = this.grab } else if (!this.turning && k === this.i && peek) { p = peek; g = -1 }
      s.bend(p, g); s.position.z = .005 * ((n - k) * (1 - p) + (k + 1) * p)
    })
  }
}
