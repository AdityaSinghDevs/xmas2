import { CONTROLS } from '../content.js'
// traced by hand from his "Alice" (pixels of the cropped photo). The rail follows it; from the sky it reads as her name.
export const STROKE = [[262,416],[248,446],[264,468],[292,456],[322,412],[350,330],[382,240],[404,176],[414,170],[416,196],[404,270],[392,350],[386,420],[392,438],[406,404],[426,322],[450,238],[468,210],[481,214],[474,250],[446,318],[424,378],[424,410],[444,424],[470,404],[494,352],[510,310],[504,348],[496,390],[506,416],[530,404],[556,362],[580,324],[599,299],[606,288],[600,282],[584,287],[556,318],[536,362],[536,398],[556,412],[590,402],[624,382],[662,342],[694,282],[704,252],[692,246],[672,270],[652,330],[648,378],[668,398],[700,388],[742,352],[784,326],[838,320]]
export const CROSS = [[392,330],[354,318],[318,344],[296,382],[304,404],[332,394],[384,372],[430,362]]
export const HOOK = [[598,282],[610,282],[620,289],[622,300],[615,307],[609,303]] // the curled head of the c, light only
// the streets out among the 3D houses, well clear of the rails: [x0, z0, x1, z1] in world units
export const LANES = [[-45, -95, 35, -95], [30, 90, -50, 90], [-125, -62, -125, 8], [108, -82, 108, -26], [78, 70, 140, 70]] // the robin flies the first two
export const TALL = CONTROLS.tower.scale, EXT = CONTROLS.tower.extra
export const TOWER = [82, -42] // the town clock, off the line
export const DOT = [502, 286] // the tree and its heart: the dot of the i, above its point
export const K = .47
// The rail alone: the same stroke with the tips of the loops opened, so a train can get round them.
// (The lights in the finale still use STROKE, untouched.)
export const RAIL = STROKE // the train runs on the very writing that lights up
export const W2 = ([x, y]) => [(x - 550) * K, (y - 330) * K]
// The rail the train runs on: his stroke, resampled, with every turn opened to at least RMIN, and a small humped
// bridge wherever the line crosses itself (the later pass goes over). Clearance rules live in world.js.
export const RMIN = 3.5 // small, so turns stay as sharp as his pen made them
export const START = 56 // she boards here: past the hook of the tail, on a straight
export function rail(THREE) {
  const src = new THREE.CatmullRomCurve3(RAIL.map(p => { const [x, z] = W2(p); return new THREE.Vector3(x, 0, z) }), false, 'centripetal')
  src.arcLengthDivisions = 3000
  const H = .6, pts = src.getSpacedPoints(Math.ceil(src.getLength() / H)), k = 5
  const radius = i => {
    const a = pts[i - k], b = pts[i], c = pts[i + k], ab = a.distanceTo(b), bc = b.distanceTo(c), ca = c.distanceTo(a)
    const cr = Math.abs((b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x))
    if (cr < 1e-6) return (b.x - a.x) * (c.x - b.x) + (b.z - a.z) * (c.z - b.z) < 0 ? 0 : 1e9
    return ab * bc * ca / (2 * cr)
  }
  for (let it = 0; it < 4000; it++) {
    const hot = new Uint8Array(pts.length); let bad = 0
    for (let i = k; i < pts.length - k; i++) if (radius(i) < RMIN) { bad++; hot.fill(1, Math.max(1, i - k - 3), Math.min(pts.length - 1, i + k + 4)) }
    if (!bad) break
    const old = pts.map(p => p.clone())
    for (let i = 1; i < pts.length - 1; i++) if (hot[i]) pts[i].lerp(old[i - 1].clone().add(old[i + 1]).multiplyScalar(.5), .6)
  }
  const flatCurve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); flatCurve.arcLengthDivisions = 6000
  const n = Math.ceil(flatCurve.getLength() / H), even = flatCurve.getSpacedPoints(n), step = flatCurve.getLength() / n
  pts.length = 0; pts.push(...even)
  const cross = []
  for (let i = 0; i < n; i++) for (let j = i + 30; j < n; j++) {
    const a = pts[i], b = pts[i + 1], c = pts[j], d = pts[j + 1]
    const side = (p, q, r) => (q.x - p.x) * (r.z - p.z) - (q.z - p.z) * (r.x - p.x)
    if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0 && !cross.some(v => Math.abs(v.i - i) < 20 && Math.abs(v.j - j) < 20)) cross.push({ i, j })
  }
  // bridges: a smooth hump on the later pass, unless that would also lift the pass underneath
  const RAMP = 17, UP = 2.7, bridges = [], lift = new Float32Array(n + 1)
  for (const { i, j } of cross) {
    const over = j * step, under = i * step; if (over - under < RAMP * 1.6) continue
    bridges.push({ over, under, x: pts[j].x, z: pts[j].z })
    for (let m = 0; m <= n; m++) { const t = Math.abs(m * step - over) / RAMP; if (t < 1) lift[m] = Math.max(lift[m], UP * (.5 + .5 * Math.cos(Math.PI * t))) }
  }
  pts.forEach((p, m) => p.y = lift[m])
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); curve.arcLengthDivisions = 6000
  return { curve, pts, radius, length: curve.getLength(), bridges }
}
// the finale lights the whole stroke and the c's curl, then the crossbar of the A
