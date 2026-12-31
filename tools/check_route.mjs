// node tools/check_route.mjs -> rail length, tightest turn, bridges; draws tools-free SVG to stdout path argv[2]
import * as THREE from 'three'
import { STROKE, rail, K } from '../src/ride/path.js'
const R = rail(THREE)
let min = 1e9; for (let i = 8; i < R.pts.length - 8; i++) { const r = R.radius(i); if (r < min) min = r }
console.log('K', K, 'length', R.length.toFixed(0), 'min radius', min.toFixed(1), 'bridges', R.bridges.map(b => `${b.over.toFixed(0)} over ${b.under.toFixed(0)}`).join(', ') || 'none')
if (process.argv[2]) {
  const fs = await import('fs')
  const P = R.pts.map(p => `${p.x},${p.z}`).join(' '), raw = STROKE.map(p => `${(p[0] - 550) * K},${(p[1] - 330) * K}`).join(' ')
  fs.writeFileSync(process.argv[2], `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-320*K} ${-180*K} ${630*K} ${340*K}" width="1100" style="background:#123"><polyline points="${raw}" fill="none" stroke="#666" stroke-width="1"/><polyline points="${P}" fill="none" stroke="#fc6" stroke-width="1.5"/>${R.bridges.map(b => `<circle cx="${b.x}" cy="${b.z}" r="4" fill="none" stroke="#f55"/>`).join('')}</svg>`)
}
