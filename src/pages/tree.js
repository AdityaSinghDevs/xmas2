import { CONTROLS } from '../content'
import { TREE as C } from '../content'
import { W, H, F, canvas, text, grain, rng, art, foil, sfx, buzz } from '../kit'
const PAL = [['255,196,80', '255,90,70', '255,240,200'], ['255,205,90'], ['120,190,255', '225,240,255'], ['255,120,170', '255,200,220'], ['255,70,60', '80,220,120', '90,150,255', '255,210,70']]
const STAR = 12, KEY = 'tree', half = y => 40 + 320 * (y - 250) / 810
const onTree = (x, y) => y > 230 && y < 1085 && Math.abs(x - 512) < half(Math.max(250, y)) + 45
const toXY = o => [512 + o.u * half(1060 - o.v * 810), 1060 - o.v * 810]

export default function tree() {
  let slapped = 0, items = [], sent = 0, held = null, jolt = 0, skip = 0, lamps = 0, snow = 0, hue = 0, back = 0, hit = [0, 0, -9]
  const sprites = {}
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) { items = s.items; sent = s.sent ? 1 : 0; lamps = s.lamps || 0; snow = s.snow || 0; hue = s.hue || 0 } } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, items: items.map(({ k, u, v }) => ({ k, u, v })), sent: !!sent, lamps, snow, hue })) } catch {} }
  const wall = canvas(), w = wall.getContext('2d'), r = rng(63)
  for (let x = 0; x < W; x += 128) { w.fillStyle = `hsl(222,40%,${11 + r() * 5}%)`; w.fillRect(x, 0, 128, H); w.fillStyle = '#0007'; w.fillRect(x, 0, 4, H) }
  grain(w, W, H, 12)
  const q = w.createRadialGradient(512, 600, 80, 512, 700, 900); q.addColorStop(0, '#ffb45a40'); q.addColorStop(1, '#000c'); w.fillStyle = q; w.fillRect(0, 0, W, H)

  // brightened (or snow-dusted) copy of the branch, so it stands off the wall
  function sprite(img, frost) {
    const c = canvas(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-atop'
    g.fillStyle = 'rgba(150,230,110,.2)'; g.fillRect(0, 0, c.width, c.height)
    if (frost) { const q = g.createLinearGradient(0, 0, 0, c.height); q.addColorStop(0, '#fff9'); q.addColorStop(.5, '#dfeaff11'); q.addColorStop(1, '#fff0'); g.fillStyle = q; g.fillRect(0, 0, c.width, c.height) }
    return c
  }
  function fir(g, t) {
    const real = snow && art('fir_branch_snow'), img = real || art('fir_branch'); if (!img) return
    const key = img.src + snow, sp = sprites[key] ||= sprite(img, snow && !real), axis = Math.atan2(-.435 * sp.height, -.99 * sp.width)
    const q = g.createRadialGradient(512, 700, 60, 512, 700, 520); q.addColorStop(0, '#ffcf7a55'); q.addColorStop(1, '#ffcf7a00'); g.fillStyle = q; g.fillRect(0, 180, W, 1040)
    g.fillStyle = '#3a2416'; g.fillRect(497, 330, 30, 780)
    const branch = (x, y, a, len, flip, n) => {
      const age = t - hit[2], near = Math.exp(-Math.hypot(x + Math.cos(a) * len * (flip ? -.6 : .6) - hit[0], y - hit[1]) / 220)
      const sway = Math.sin(t * 1.3 + n) * .018 + (age < 1.6 ? Math.sin(age * 13) * .16 * near * (1 - age / 1.6) : 0), k = len / sp.width
      g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); g.rotate(a - axis + sway); g.drawImage(sp, -.997 * sp.width * k, -.755 * sp.height * k, sp.width * k, sp.height * k); g.restore()
    }
    for (let i = 8; i >= 0; i--) {
      const y = 330 + i * 80, len = half(y) * 1.12
      for (const f of [0, 1]) { branch(512, y, Math.PI - .42, len, f, i + f * 2); branch(512, y + 22, Math.PI - .95, len * .75, f, i * 2 + f) }
      branch(512, y - 30, Math.PI / 2, 105 + i * 12, i % 2, i)
    }
    branch(512, 330, -Math.PI / 2, 95, 0, 1)
  }

  function lights(g, t) {
    for (let n = 0; n < lamps; n++) {
      const y = 480 + n * 220, hw = half(y)
      g.strokeStyle = '#1b140c'; g.lineWidth = 3; g.beginPath(); g.moveTo(512 - hw, y - 40); g.quadraticCurveTo(512, y + 100, 512 + hw, y - 40); g.stroke()
      for (let i = 0; i <= 9; i++) {
        const P = PAL[hue], u = i / 9, x = 512 - hw + 2 * hw * u, ly = y - 40 + 280 * u * (1 - u) + 10, col = P[(i + n) % P.length], on = .65 + .35 * Math.sin(t * 3 + i * 2 + n)
        const q = g.createRadialGradient(x, ly, 2, x, ly, 34); q.addColorStop(0, `rgba(${col},${on})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(x - 34, ly - 34, 68, 68)
        g.fillStyle = `rgb(${col})`; g.beginPath(); g.ellipse(x, ly, 6, 10, 0, 0, 6.3); g.fill()
      }
    }
  }
  function flakes(g, t) {
    g.strokeStyle = '#eef4ffcc'; g.lineWidth = 2.5
    for (let i = 0; i < 45; i++) {
      const x = (i * 229) % W + Math.sin(t + i) * 30, y = (i * 353 + t * (40 + i % 5 * 14)) % H, R = 6 + i % 4 * 3; g.beginPath()
      for (let k = 0; k < 3; k++) { const a = k * 1.047 + t * .5 + i; g.moveTo(x - Math.cos(a) * R, y - Math.sin(a) * R); g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R) }
      g.stroke()
    }
  }
  function truck(g, x, t) {
    const img = art('delivery_truck')
    if (img) { const h = 820 * img.height / img.width; return g.drawImage(img, x - 410, 1230 - h, 820, h) }
    g.save(); g.translate(x, 0); g.shadowColor = '#000a'; g.shadowBlur = 20; g.shadowOffsetY = 12
    g.fillStyle = '#7d1c22'; g.fillRect(-250, 1080, 400, 90); g.fillRect(160, 990, 140, 180); g.fillStyle = '#ffdf9e'; g.fillRect(185, 1015, 90, 60); g.shadowColor = '#0000'
    g.strokeStyle = '#b8924a'; g.lineWidth = 6; g.strokeRect(-238, 1092, 376, 66)
    for (const wx of [-160, 200]) { g.fillStyle = '#1c1210'; g.beginPath(); g.arc(wx, 1180, 56, 0, 6.3); g.fill(); g.beginPath(); for (let k = 0; k < 4; k++) { const a = k * .785 + t * 7; g.moveTo(wx - Math.cos(a) * 46, 1180 - Math.sin(a) * 46); g.lineTo(wx + Math.cos(a) * 46, 1180 + Math.sin(a) * 46) } g.stroke() }
    g.restore()
  }
  const ride = () => !sent ? 0 : back ? Math.max(0, 4.5 - (now() - back)) : now() - sent, gone = () => sent && !back && ride() > 4.5
  const ease = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v) }
  // the delivery note is slapped onto the wall: falls in fast, lands with a thud, then gets taped
  function slip(g, age) {
    const fall = Math.min(1, age / .24), hit = Math.max(0, age - .24)
    if (fall === 1 && !slapped) { slapped = 1; if (hit < .5) { sfx.crack(); buzz([45, 30, 20]) } }
    const s = fall < 1 ? 2.1 - 1.1 * fall ** 3 : 1 - .09 * Math.exp(-hit * 11) * Math.cos(hit * 30), lift = 1 - fall ** 3
    if (fall === 1 && hit < .45) { g.fillStyle = `rgba(240,225,190,${.8 * (1 - hit / .45)})`; for (let i = 0; i < 30; i++) { const a = i * .21 * 6.283 / 1.3, d = 1 + hit * (1 + (i % 4) * .3); g.beginPath(); g.arc(512 + Math.cos(a) * 340 * d, 700 + Math.sin(a) * 150 * d, 3 + i % 5, 0, 6.3); g.fill() } }
    g.save(); g.translate(512, 700 - lift * 240); g.rotate(-.04 - lift * .3); g.scale(s, s); g.globalAlpha = Math.min(1, fall * 3)
    g.shadowColor = '#000b'; g.shadowBlur = 16 + 50 * lift; g.shadowOffsetY = 10 + 110 * lift; g.fillStyle = '#eaddb9'; g.beginPath()
    for (let x = -330; x <= 330; x += 30) g.lineTo(x, -132 + Math.sin(x * 1.7) * 5)
    for (let x = 330; x >= -330; x -= 30) g.lineTo(x, 132 + Math.sin(x * 2.3) * 5)
    g.fill(); g.shadowColor = '#0000'; g.strokeStyle = '#231a1b55'; g.lineWidth = 3; g.strokeRect(-305, -108, 610, 216)
    text(g, C.gone, 0, -14, `76px ${F.mast}`)
    g.globalAlpha = Math.max(0, Math.min(1, (age - .9) * 2.5)); g.globalAlpha = 1
    for (const [x, at, r] of [[-305, .42, -.7], [305, .58, .7]]) { // two strips of gold tape
      const q = Math.min(1, (age - at) / .12); if (q <= 0) continue
      g.save(); g.translate(x, -118); g.rotate(r); g.scale(1.5 - .5 * q, 1.5 - .5 * q); g.fillStyle = '#d8b86ac8'; g.fillRect(-72, -21, 144, 42); g.fillStyle = '#fff4'; g.fillRect(-72, -21, 144, 11); g.restore()
    }
    g.restore()
  }
  function button(g, x, y, w, label, on) {
    g.save(); g.shadowColor = '#000a'; g.shadowBlur = 14; g.shadowOffsetY = 7; g.fillStyle = on ? '#b8924a' : '#e6d9b8'; g.fillRect(x - w / 2, y - 34, w, 68); g.restore()
    text(g, label, x, y + 13, `36px ${F.head}`, '#231a1b', 'center', w - 20)
  }

  function piece(g, k, x, y, size, rot = 0, sy = 1) {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(2 - sy, sy); g.shadowColor = '#0009'; g.shadowBlur = 12; g.shadowOffsetY = 9
    if (k === STAR && art('topper')) { const i = art('topper'), q = size / Math.max(i.width, i.height); g.drawImage(i, -i.width * q / 2, -i.height * q / 2, i.width * q, i.height * q) }
    else if (k === STAR) {
      g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, R = size * (i % 2 ? .24 : .55); g.lineTo(Math.cos(a) * R, Math.sin(a) * R) } g.closePath()
      g.fillStyle = foil(g, -size / 2, -size / 2, size / 2, size / 2); g.fill(); g.lineWidth = 6; g.strokeStyle = '#f1e7c9'; g.stroke()
    } else {
      const img = art('ornaments_' + (k + 1))
      if (img) { const s = size / Math.max(img.width, img.height); g.drawImage(img, -img.width * s / 2, -img.height * s / 2, img.width * s, img.height * s) }
    }
    g.restore()
  }
  const BELT = [STAR, 0, 1, 2, 3, 4, 5, STAR, 6, 7, 8, 9, 10, 11], N = BELT.length, GAP = 165 // two stars so one is nearly always in sight
  const starFree = () => !items.some(o => o.k === STAR) && held?.k !== STAR
  const belt = (i, t) => ((i * GAP - t * 55) % (N * GAP) + N * GAP) % (N * GAP) - GAP
  const gear = (g, x, y, R, a) => {
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#8c6b2f'; g.globalAlpha = .55
    g.beginPath(); for (let i = 0; i < 48; i++) { const b = i * Math.PI / 24, d = R * (i % 4 < 2 ? 1 : .86); g.lineTo(Math.cos(b) * d, Math.sin(b) * d) } g.closePath(); g.arc(0, 0, R * .45, 0, 6.3, true); g.fill('evenodd')
    g.fillRect(-R * .5, -8, R, 16); g.fillRect(-8, -R * .5, 16, R); g.restore()
  }
  const now = () => performance.now() / 1000
  return {
    dirty: true,
    get sent() { return !!sent },
    recall() { if (sent) { back = now(); sfx.rustle() } },
    passing(g) {
      const t = now()
      g.save(); g.translate(336, 985); g.scale(.55, .55); g.translate(-512, -1100); fir(g, t); lights(g, t)
      for (const o of items) { const [x, y] = toXY(o); piece(g, o.k, x, y, o.k === STAR ? 165 : 112) }
      g.restore(); truck(g, 512, t)
    },
    get done() { return !!gone() },
    get cue() { return gone() ? C.turn : sent ? '' : [items.length ? (items.length < CONTROLS.book.decorations ? C.more : C.ready) : C.prompt, C.hint] },
    tick() { if (++skip % 2 === 0) this.dirty = true },
    draw(g) {
      if (back && !ride()) { back = 0; sent = 0; save(); sfx.chime() }
      const t = now(), j = Math.max(0, 1 - (t - jolt) / 1.4)
      g.drawImage(wall, 0, 0); gear(g, 60, 960, 190, t * .25); gear(g, 990, 560, 150, -t * .32)
      for (let i = 0; i < 8; i++) { // hanging cutouts, swinging on threads
        const x = i < 4 ? 50 + i * 62 : 788 + (i - 4) * 62, len = 250 + (i * 137) % 260, a = Math.sin(t * 1.3 + i * 2) * .045 + Math.sin(t * 13 + i) * .2 * j * j
        const ex = x - Math.sin(a) * len, ey = Math.cos(a) * len
        g.strokeStyle = '#e8d3a255'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(ex, ey); g.stroke(); g.globalAlpha = .7; piece(g, (i * 5) % 12, ex, ey + 38, 86, a); g.globalAlpha = 1
      }
      text(g, C.title, 512, 126, `90px ${F.mast}`, '#f1e3bd')
      const a = ride(), load = ease((a - 1.4) / .8), away = ease((a - 2.4) / 2) * 1300
      g.save(); g.translate(512 - 176 * load + away, 1100 - Math.sin(load * Math.PI) * 130 - 115 * load); g.scale(1 - .45 * load, 1 - .45 * load); g.translate(-512, -1100)
      fir(g, t); lights(g, t)
      items.forEach((o, i) => {
        const [x, y] = toXY(o), age = t - (o.at || 0), bounce = age < .6 ? Math.sin(age * 22) * (1 - age / .6) : 0
        piece(g, o.k, x, y, o.k === STAR ? 165 : 112, Math.sin(t * 1.8 + i) * .06 + Math.sin(t * 15 + i) * .12 * j * j, 1 - .2 * bounce)
      })
      g.restore()
      g.fillStyle = '#17100d'; g.fillRect(0, 1262, W, 68); g.fillStyle = '#b8924a'; g.fillRect(0, 1262, W, 6)
      for (let x = 40; x < W; x += 118) gear(g, x, 1298, 30, -t * 2)
      if (!sent) BELT.forEach((k, i) => {
        if (k === STAR && !starFree()) return
        const x = belt(i, t), y = 1205 + Math.sin(t * 6 + i) * 3
        if (k === STAR) { const q = g.createRadialGradient(x, y, 8, x, y, 105); q.addColorStop(0, `rgba(255,214,120,${.5 + .2 * Math.sin(t * 4)})`); q.addColorStop(1, '#ffd67800'); g.fillStyle = q; g.fillRect(x - 105, y - 105, 210, 210) }
        piece(g, k, x, y, k === STAR ? 140 : 126, Math.sin(t * 3 + i * 1.7) * .07)
      })
      if (a) truck(g, -450 + 962 * ease(a / 1.4) + away, t)
      if (snow) flakes(g, t)
      if (!sent) {
        button(g, 152, 1380, 225, C.lights + (lamps ? ' ' + lamps : ''), lamps); button(g, 392, 1380, 225, C.colour); button(g, 632, 1380, 225, C.snowy, snow); button(g, 872, 1380, 225, C.clear, !snow)
        PAL[hue].forEach((c, i, p) => { g.fillStyle = `rgb(${c})`; g.fillRect(302 + i * 180 / p.length, 1402, 180 / p.length, 8) })
      }
      if (gone()) slip(g, t - sent - 4.5); else slapped = 0
      if (!sent && items.length >= CONTROLS.book.decorations) button(g, 512, 1470, 640, C.stamp, true)
      if (held) piece(g, held.k, held.x, held.y - 40, held.k === STAR ? 180 : 150, Math.sin(t * 9) * .12)
    },
    down(x, y) {
      const t = now(); jolt = t
      const at = (bx, by, w) => Math.abs(x - bx) < w / 2 && Math.abs(y - by) < 40
      if (sent) return false
      if (at(152, 1380, 225)) { lamps = (lamps + 1) % 4; save(); sfx.chime(); buzz(14); return true }
      if (at(392, 1380, 225)) { hue = lamps ? (hue + 1) % PAL.length : hue; lamps ||= 1; save(); sfx.chime(); buzz(14); return true }
      if (at(632, 1380, 225) || at(872, 1380, 225)) { snow = x < 752 ? 1 : 0; save(); sfx.wipe(); buzz(14); return true }
      if (items.length >= CONTROLS.book.decorations && at(512, 1470, 640)) { sent = t; save(); sfx.crack(); sfx.chime(); buzz([30, 40, 60]); return true }
      let k = -1
      for (let i = items.length - 1; i >= 0; i--) { const [a, b] = toXY(items[i]); if (Math.hypot(x - a, y - b) < 70) { k = items.splice(i, 1)[0].k; break } }
      if (k < 0 && y > 1120 && y < 1290) for (let i = 0; i < N; i++) if (Math.abs(x - belt(i, t)) < GAP / 2 && (BELT[i] !== STAR || starFree())) { k = BELT[i]; break }
      if (k < 0) return false
      held = { k, x, y }; sfx.rustle(); buzz(10); return true
    },
    move(x, y) { if (held) { held.x = x; held.y = y } },
    up() {
      if (!held) return
      let { k, x, y } = held; y -= 40; held = null
      if (k === STAR ? y < 1085 && Math.abs(x - 512) < 390 : onTree(x, y)) {
        y = Math.max(250, Math.min(1060, y)); if (k === STAR) { items = items.filter(o => o.k !== STAR); x = 512; y = 265 }
        items.push({ k, u: Math.max(-1, Math.min(1, (x - 512) / half(y))), v: (1060 - y) / 810, at: now() }); if (items.length > 40) items.shift()
        hit = [x, y, now()]; sfx.wipe(); sfx.chime(); buzz(20)
      }
      save()
    },
  }
}
