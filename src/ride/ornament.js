// real 3D decorations. Each bauble is turned on a lathe from the outline of the art she picked and painted with that art.
import * as THREE from 'three'
import { canvas } from '../kit'
const V2 = (x, y) => new THREE.Vector2(x, y), V = (x, y, z) => new THREE.Vector3(x, y, z)
const tx = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t }

// gloss without scene lights
function matcap(stops) {
  const c = canvas(128, 128), g = c.getContext('2d'), q = g.createRadialGradient(46, 40, 2, 64, 64, 66)
  stops.forEach(([at, col]) => q.addColorStop(at, col)); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return tx(c)
}

export function kit3d(art, glint) {
  const gloss = matcap([[0, '#fff'], [.3, '#fff'], [.65, '#b9ac9c'], [1, '#43362f']])
  const metal = matcap([[0, '#fff6d0'], [.2, '#e6c271'], [.6, '#8a6a2c'], [.85, '#4a3413'], [1, '#b8924a']])
  const mat = (o, m = gloss) => new THREE.MeshMatcapMaterial({ matcap: m, side: THREE.DoubleSide, ...o })
  const room = canvas(256, 256), rg = room.getContext('2d'); rg.fillStyle = '#000'; rg.fillRect(0, 0, 256, 256)
  const lamp = (x, y, rx, ry, col, a = 0) => { rg.save(); rg.translate(x, y); rg.rotate(a); rg.scale(rx, ry); const q = rg.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, col); q.addColorStop(.55, col); q.addColorStop(1, '#0000'); rg.fillStyle = q; rg.fillRect(-1, -1, 2, 2); rg.restore() }
  const rim = rg.createRadialGradient(128, 128, 80, 128, 128, 128); rim.addColorStop(0, '#0000'); rim.addColorStop(.85, '#10183a'); rim.addColorStop(1, '#4a5a8c'); rg.fillStyle = rim; rg.fillRect(0, 0, 256, 256)
  lamp(84, 72, 30, 40, '#fff6e0', -.6); lamp(106, 96, 9, 12, '#ffffff'); lamp(178, 176, 46, 17, '#c9791f', -.7); lamp(188, 92, 7, 20, '#ffd98a', .5); lamp(70, 178, 6, 6, '#ffb455')
  const sheen = new THREE.MeshMatcapMaterial({ matcap: tx(room), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
  const capGeo = new THREE.CylinderGeometry(.075, .095, .09, 14), loopGeo = new THREE.TorusGeometry(.055, .012, 6, 16)
  const brass = mat({}, metal), wax = mat({ color: '#f2e6c6' }), velvet = mat({ color: '#8e1818' })
  const mesh = (g, m, parent, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); parent.add(o); return o }

  // outline of the art -> lathe profile, and the art projected on to it from the front
  const cache = {}
  function turned(name, h) {
    if (cache[name]) return cache[name]
    const img = art[name], H = 64, W = Math.max(2, Math.round(H * img.width / img.height))
    const c = canvas(W, H), g = c.getContext('2d'); g.drawImage(img, 0, 0, W, H)
    const a = g.getImageData(0, 0, W, H).data, pts = [V2(.001, -h / 2)]
    for (let y = H - 1; y >= 0; y -= 2) {
      let lo = W, hi = -1; for (let x = 0; x < W; x++) if (a[(y * W + x) * 4 + 3] > 128) { lo = Math.min(lo, x); hi = x }
      if (hi >= 0) pts.push(V2(Math.max(.012, (hi - lo + 1) / 2 / H * h), h / 2 - (y + .5) / H * h))
    }
    pts.push(V2(.001, h / 2))
    const geo = new THREE.LatheGeometry(pts, 24), p = geo.attributes.position, uv = geo.attributes.uv, wide = h * img.width / img.height
    for (let i = 0; i < p.count; i++) uv.setXY(i, .5 + p.getX(i) / wide * .94, .5 + p.getY(i) / h)
    geo.computeVertexNormals()
    const s = canvas(img.width, img.height), sg = s.getContext('2d')
    for (const k of [1.3, 1.15, 1]) sg.drawImage(img, img.width * (1 - k) / 2, img.height * (1 - k) / 2, img.width * k, img.height * k) // no dark rim at the edge
    return cache[name] = [geo, mat({ map: tx(s) })]
  }

  const stripes = () => { const c = canvas(256, 32), g = c.getContext('2d'); g.fillStyle = '#e8dcbc'; g.fillRect(0, 0, 256, 32); for (let x = 0; x < 256; x += 24) { g.fillStyle = '#a82424'; g.fillRect(x, 0, 11, 32); g.fillStyle = '#b8924a'; g.fillRect(x + 15, 0, 3, 32) } const t = tx(c); t.wrapS = THREE.RepeatWrapping; return t }
  let caneGeo, caneMat
  function cane(g, h) {
    caneGeo ||= new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-.3, -.5, 0), V(-.05, -.1, 0), V(.14, .25, 0), V(.2, .46, 0), V(.34, .48, 0), V(.38, .3, 0)].map(v => v.multiplyScalar(h))), 40, .065 * h, 10)
    caneMat ||= mat({ map: stripes() }); mesh(caneGeo, caneMat, g)
  }
  function bow(g, h) {
    for (const s of [-1, 1]) {
      const loop = new THREE.CatmullRomCurve3([V(0, 0, 0), V(.3 * s, .2, .1), V(.5 * s, .08, 0), V(.34 * s, -.1, .06), V(0, 0, 0)].map(v => v.multiplyScalar(h)))
      const tail = new THREE.CatmullRomCurve3([V(0, 0, 0), V(.14 * s, -.22, .08), V(.3 * s, -.5, 0)].map(v => v.multiplyScalar(h)))
      for (const c of [loop, tail]) mesh(new THREE.TubeGeometry(c, 24, .07 * h, 8), velvet, g).scale.z = .6
    }
    mesh(new THREE.SphereGeometry(.09 * h, 10, 8), velvet, g)
  }

  return {
    ornament(k, h = .95) { // k: 0..11, as saved by the tree page
      const g = new THREE.Group()
      if (k === 9) cane(g, h); else if (k === 10) bow(g, h); else {
        const [geo, m] = turned('ornaments_' + (k + 1), h); mesh(geo, m, g); mesh(geo, sheen, g)
        mesh(capGeo, brass, g, 0, h / 2, 0).scale.setScalar(h); mesh(loopGeo, brass, g, 0, h * .6, 0).scale.setScalar(h)
      }
      if (k < 9 || k === 11) { const s = new THREE.Sprite(glint); s.scale.setScalar(.16 * h); s.position.set(-.13 * h, .06 * h, .42 * h); g.add(s) }
      return g
    },
    star(size = 1.5) {
      const s = new THREE.Shape()
      for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r = size / 2 * (i % 2 ? .42 : i % 4 ? .76 : 1); s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r) }
      const g = new THREE.Group()
      mesh(new THREE.ExtrudeGeometry(s, { depth: .06, bevelThickness: .07, bevelSize: .04, bevelSegments: 2 }), brass, g)
      mesh(new THREE.SphereGeometry(size * .07, 12, 8), mat({ color: '#e8dcbc' }), g, 0, 0, .16)
      return g
    },
    candle(n) { // origin mid-candle: wick top is near +.35
      const g = new THREE.Group(), turn = (pts, m, y) => mesh(new THREE.LatheGeometry(pts.map(p => V2(...p)), 18), m, g, 0, y)
      const tall = .36 + (n % 3) * .04
      turn([[.001, 0], [.2, .02], [.24, .09], [.21, .09], [.18, .05], [.07, .06], [.09, .17], [.11, .19], [.08, .2]], brass, -.34)
      turn([[.075, 0], [.072, tall * .8], [.092, tall * .93], [.075, tall], [.03, tall - .02], [.001, tall - .02]], wax, -.15)
      mesh(new THREE.CylinderGeometry(.008, .008, .06, 4), velvet.clone(), g, 0, -.14 + tall).material.color.set('#15121a')
      mesh(new THREE.BoxGeometry(.1, .05, .34), brass, g, 0, -.36, -.14) // the spring clip under the dish
      return g
    },
    // her fairy lights: one wire per string she added, in her colour
    lights(n, cols, R, halo) {
      const g = new THREE.Group(), PER = 10, wire = new THREE.MeshBasicMaterial({ color: '#1d2a20' }), halos = []
      const shape = new THREE.LatheGeometry([[.001, -.17], [.07, -.11], [.11, 0], [.075, .09], [.04, .12], [.001, .13]].map(p => V2(...p)), 8)
      const bm = new THREE.MeshBasicMaterial(), bulbs = new THREE.InstancedMesh(shape, bm, Math.max(1, n * 2 * PER)), m = new THREE.Matrix4()
      bulbs.count = n * 2 * PER; bulbs.frustumCulled = false
      // as on her page: each string a drooping swag at the height she saw it, ten bulbs, same colour order; repeated behind
      for (let k = 0; k < n; k++) for (const side of [0, 1]) {
        const at = u => { const y = 2.4 + (1060 - (450 + 220 * k + 280 * u * (1 - u))) / 810 * 7.6, a = Math.asin((2 * u - 1) * .995) * (side ? -1 : 1) + side * Math.PI
          return V(Math.sin(a) * (R(y) * 1.36 + .3), y, Math.cos(a) * (R(y) * 1.36 + .3)) }
        const curve = new THREE.CatmullRomCurve3(Array.from({ length: 48 }, (_, i) => at(i / 47)))
        g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 96, .022, 5), wire))
        for (let i = 0; i < PER; i++) {
          const j = (k * 2 + side) * PER + i, p = at(i / 9), col = cols[(i + k) % cols.length]; p.y -= .12
          bulbs.setMatrixAt(j, m.makeTranslation(p.x, p.y, p.z)); bulbs.setColorAt(j, new THREE.Color(col))
          const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: col, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })); s.position.copy(p); s.scale.setScalar(1); g.add(s); halos.push(s)
        }
      }
      g.add(bulbs)
      return { group: g, light(v, t) { bm.color.setScalar(.4 + .9 * v); halos.forEach((s, i) => s.material.opacity = v * (.6 + .4 * Math.sin(t * 3 + i * 1.7))) } }
    },
  }
}
