import { DOLLS as C } from '../content'
import { W, F, paper, text, canvas, art, sfx, buzz } from '../kit'
// whole outfits, one drawing each (tools/cut_outfits.py): o_<who>_<n> = doll (0 = pyjamas, s = smiling), c_<who>_<n> = clothes only
const COUNT = { her: 6, him: 5 }, KEY = 'outfits'
export const outfits = { her: 0, him: 0 }
try { const s = JSON.parse(localStorage.getItem(KEY)); for (const w in outfits) if (s?.[w] > 0 && s[w] <= COUNT[w]) outfits[w] = s[w] | 0 } catch {}
export const happy = () => !!outfits.him
// one hand-cut paper edge around a drawing, with its drop shadow baked in (live shadows freeze phones)
function cutOut(src, r = 9) {
  const edge = canvas(src.width + r * 4, src.height + r * 4), e = edge.getContext('2d')
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, d = r + Math.sin(i * 5) * 1.5; e.drawImage(src, r * 2 + Math.cos(a) * d, r * 2 + Math.sin(a) * d) }
  e.globalCompositeOperation = 'source-in'; e.fillStyle = '#f7efdc'; e.fillRect(0, 0, edge.width, edge.height)
  e.globalCompositeOperation = 'source-over'; e.drawImage(src, r * 2, r * 2)
  const m = canvas(edge.width, edge.height), g = m.getContext('2d')
  g.shadowColor = '#0007'; g.shadowBlur = r; g.shadowOffsetX = r * .6; g.shadowOffsetY = r * .8; g.drawImage(edge, 0, 0); return m
}
const K = .7 // dolls are cached near their on-screen size
const cache = {}
// finished paper doll; reusable on the ride and anywhere else
export function doll(who) {
  const n = outfits[who], name = `o_${who}_${n}${who === 'him' && n ? 's' : ''}`
  if (cache[name]) return cache[name]
  const img = art(name); if (!img) return null
  const small = canvas(img.width * K, img.height * K); small.getContext('2d').drawImage(img, 0, 0, small.width, small.height)
  return cache[name] = cutOut(small, 5)
}
// (cx, fy) = feet; s = scale of the doll frame
const dims = new WeakMap()
function dimmed(c) {
  if (!dims.has(c)) { const d = canvas(c.width, c.height), g = d.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#3a240f55'; g.fillRect(0, 0, d.width, d.height); dims.set(c, d) }
  return dims.get(c)
}
export function stand(g, who, cx, fy, s, rot = 0, sy = 1, dim = false, sx = 2 - sy, c = doll(who)) {
  if (!c) return
  g.save(); g.translate(cx, fy); g.rotate(rot); g.scale(s / K * sx, s / K * sy)
  g.drawImage(dim ? dimmed(c) : c, -c.width / 2, -1095 * K - 10); g.restore()
}
function stick(g, x0, y0, x1, y1) {
  g.save(); g.lineCap = 'round'; g.shadowColor = '#0006'; g.shadowBlur = 0; g.shadowOffsetX = 9; g.shadowOffsetY = 8
  const line = (w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke() }
  line(30, '#8a5a2e'); g.shadowColor = '#0000'; line(22, '#c69a62'); line(3, '#e8c890'); g.restore()
}
function tape(g, x, y, w, rot) { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = '#d8b86a99'; g.fillRect(-w / 2, -17, w, 34); g.fillStyle = '#fff3'; g.fillRect(-w / 2, -17, w, 9); g.restore() }
export default function dolls() {
  const S = .65, LEAN = .34, REACH = 585, PIVOT = [512, 1085], LINE = 1134, DROP = 340
  for (const w in COUNT) for (let n = 0; n <= COUNT[w]; n++) { art(`o_${w}_${n}`); if (n) { art(`c_${w}_${n}`); if (w === 'him') art(`o_him_${n}s`) } } // preload
  art('wood')
  let who = 'her', held = null, frame = 0, line = '', swap = null
  const popped = { her: -9, him: -9 }, thumbs = {}
  const now = () => performance.now() / 1000
  const cell = i => { const w = 968 / COUNT[who]; return [28 + i * w, LINE, w, DROP + 30] }
  // each doll lies along its arm of the V: same angle as the stick, jittering together like stop motion
  const pose = (w, on, hop, t) => {
    const side = w === 'her' ? -1 : 1, rot = side * LEAN + Math.sin(Math.floor(t * 3) * 2.1 + side) * .012, k = on ? S : S * .93
    const along = d => [PIVOT[0] + Math.sin(rot) * d, PIVOT[1] - Math.cos(rot) * d], mid = REACH + hop
    return { rot, k, feet: along(mid - 516 * k), top: along(mid), mid: along(mid) }
  }
  const hook = i => { const [x, y, w] = cell(i); return [x + w / 2, y + 8] } // where outfit i hangs
  const thumb = (id) => { // clothes-only cutout, cached at wardrobe size
    if (thumbs[id]) return thumbs[id]
    const i = art('c_' + id); if (!i) return null
    const k = Math.min(146 / i.width, DROP / i.height), c = canvas(i.width * k, i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height)
    return thumbs[id] = cutOut(c, 4)
  }
  let sheet
  // torn notebook page with one washing line, drawn once
  const trunk = () => {
    if (sheet) return sheet
    sheet = canvas(1024, 440); const g = sheet.getContext('2d')
    g.shadowColor = '#0006'; g.shadowBlur = 14; g.shadowOffsetY = 7; g.fillStyle = '#efe3c6'; g.beginPath(); g.moveTo(22, 30)
    for (let x = 22; x <= 1002; x += 28) g.lineTo(x, 28 + Math.sin(x * 1.7) * 5)
    for (let x = 1002; x >= 22; x -= 28) g.lineTo(x, 422 + Math.sin(x * 2.3) * 5)
    g.fill(); g.shadowColor = '#0000'; g.fillStyle = '#82603022'
    for (let y = 58; y < 415; y += 28) g.fillRect(30, y, 964, 2)
    g.strokeStyle = '#7c5d37'; g.lineWidth = 3; g.beginPath(); g.moveTo(30, 50); g.quadraticCurveTo(512, 64, 994, 50); g.stroke()
    tape(g, 62, 36, 120, -.6); tape(g, 962, 36, 120, .6); return sheet
  }
  // tap an outfit: it flies to the doll, the paper doll flips edge-on and comes back wearing it
  const wear = (n, from) => {
    const old = doll(who), was = happy()
    outfits[who] = outfits[who] === n ? 0 : n
    swap = { who, old, id: outfits[who] && `${who}_${n}`, from, t: now(), rang: false }
    if (!was && happy()) line = C.smile
    sfx.rustle(); buzz(16)
    try { localStorage.setItem(KEY, JSON.stringify(outfits)) } catch {}
  }
  return {
    dirty: true,
    get done() { return happy() && !!outfits.her },
    get cue() { return [C.prompt[who], C.hint] },
    tick() { const t = now(), busy = held || swap, f = Math.floor(t * (busy ? 30 : 3)); if (f !== frame) { frame = f; this.dirty = true } }, // stop-motion cadence when idle
    draw(g) {
      const t = Math.floor(now() * 12) / 12, age = swap ? now() - swap.t : 9, FLY = swap?.id ? .32 : 0
      if (swap && age > FLY + .12 && !swap.rang) { swap.rang = true; popped[swap.who] = now(); sfx.wipe(); if (swap.who === 'him' && outfits.him) { sfx.chime(); buzz([15, 40, 25]) } }
      const wood = art('wood')
      if (wood) g.drawImage(wood, 0, 0, W, 1536); else paper(g, '#5a3418')
      g.save(); g.shadowColor = '#000d'; g.shadowBlur = 16; g.shadowOffsetY = 5
      text(g, C.title, W / 2, 126, `90px ${F.mast}`, '#f8e8c2'); if (line) text(g, line, W / 2, 184, `italic 40px ${F.body}`, '#f8e8c2'); g.restore()
      for (const w of who === 'her' ? ['him', 'her'] : ['her', 'him']) {
        const on = w === who, since = t - popped[w]
        const hop = since >= 0 && since < .5 ? [34, 46, 30, 8, 0, 0][Math.floor(since * 12)] : 0
        const { rot, k, feet, top } = pose(w, on, hop, t)
        let sx = 1, img
        if (swap?.who === w && age < FLY + .34) { // edge-on flip with a little overshoot
          const p = age - FLY
          if (p < .12) { img = swap.old; sx = 1 - .94 * Math.max(0, p / .12) ** 2 }
          else { const q = (p - .12) / .22; sx = q < .6 ? .06 + 1.03 * Math.sin(q / .6 * Math.PI / 2) : 1.09 - .09 * (q - .6) / .4 }
        }
        stick(g, PIVOT[0], PIVOT[1] + 20, ...top)
        stand(g, w, ...feet, k, rot, 1, !on, sx, img || doll(w))
      }
      tape(g, PIVOT[0], PIVOT[1] - 8, 120, -.05)
      g.drawImage(trunk(), 0, 1082)
      for (let i = 0; i < COUNT[who]; i++) {
        const [cx, y] = hook(i), id = `${who}_${i + 1}`, c = thumb(id), worn = outfits[who] === i + 1
        if (c && held?.n !== i + 1) { g.save(); g.translate(cx, y); g.rotate(Math.sin(t * 1.4 + i * 1.9) * .016); g.globalAlpha = worn ? .35 : 1; g.drawImage(c, -c.width / 2, 0); g.restore() }
        g.fillStyle = worn ? '#9c2020' : '#b98d55'; g.fillRect(cx - 8, y - 20, 16, 40); g.fillStyle = '#4a3418'; g.fillRect(cx - 8, y - 3, 16, 4)
      }
      if (swap?.id && age < FLY) { // in flight
        const c = thumb(swap.id), p = age / FLY, e = p * p * (3 - 2 * p), [fx, fy] = swap.from, k = 1 + .25 * Math.sin(p * Math.PI)
        if (c) { const [mx, my] = pose(swap.who, true, 0, t).mid; g.save(); g.translate(fx + (mx - fx) * e, fy + (my - fy) * e - Math.sin(p * Math.PI) * 90); g.rotate(Math.sin(p * Math.PI) * .2); g.scale(k, k); g.drawImage(c, -c.width / 2, -c.height / 2); g.restore() }
      }
      if (swap && age > FLY + .5) swap = null
      const c = held && thumb(`${who}_${held.n}`)
      if (c) { g.save(); g.translate(held.x, held.y - 60); g.rotate(Math.sin(t * 23) * .06); g.drawImage(c, -c.width / 2, -c.height / 2); g.restore() }
    },
    down(x, y) {
      this.dirty = true
      for (let i = 0; i < COUNT[who]; i++) { const [a, b, w, h] = cell(i); if (x > a && x < a + w && y > b - 30 && y < b + h) { held = { n: i + 1, x, y, sx: x, sy: y }; buzz(8); return true } }
      if (y > 200 && y < 1040 && x > 90 && x < 934) { const w = x < 512 ? 'her' : 'him'; if (w !== who) { who = w; line = ''; popped[w] = now(); sfx.wipe(); return true } }
      return false
    },
    move(x, y) { if (held) { held.x = x; held.y = y; this.dirty = true } },
    up() {
      if (!held) return
      const { n, x, y, sx, sy } = held; held = null; this.dirty = true
      if (Math.hypot(x - sx, y - sy) < 30) { const [hx, hy] = hook(n - 1); wear(n, [hx, hy + DROP / 2]) }
      else if (y < 1100 && outfits[who] !== n) wear(n, [x, y - 60])
    },
  }
}
