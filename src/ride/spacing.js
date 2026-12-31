// where the gathered town stands: nobody inside anybody else, both in the ring and after parting for him.
// Points are [x, z] round her; w is each one's card width. She stands at 0,0; the lane is centred on x = LANE.
export const LANE = .5
const gap = (a, b) => (a + b) * .38
function relax(p, w, hold) {
  for (let pass = 0; pass < 60; pass++) {
    for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) {
      let dx = p[j][0] - p[i][0], dz = p[j][1] - p[i][1]; const d = Math.hypot(dx, dz), min = gap(w[i], w[j])
      if (d >= min) continue
      if (d < 1e-4) { dx = 1; dz = 0 } else { dx /= d; dz /= d }
      const m = (min - d) / 2
      p[i][0] -= dx * m; p[i][1] -= dz * m; p[j][0] += dx * m; p[j][1] += dz * m
    }
    p.forEach(hold)
  }
}
export function layout(start, w) {
  const home = start.map(p => [...p])
  relax(home, w, p => { const d = Math.hypot(...p) || 1; if (d < 3.4) { p[0] *= 3.4 / d; p[1] *= 3.4 / d } }) // room round her
  // parting: each side slides outward as one, keeping its order, instead of everyone piling up on the lane's edge
  const front = z => { const k = Math.max(0, Math.min(1, (z + 3) / 3)); return k * k * (3 - 2 * k) }
  const side = home.map(p => p[0] < LANE ? -1 : 1)
  const apart = home.map((p, i) => [p[0] + side[i] * 3.2 * front(p[1]), p[1]])
  relax(apart, w, (p, i) => { if (p[1] > -.8 && (p[0] - LANE) * side[i] < 3.1) p[0] = LANE + side[i] * 3.1 })
  return { home, apart }
}
