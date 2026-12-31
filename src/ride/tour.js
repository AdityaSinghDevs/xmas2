// S5: the robins have hung the parchments on her tree; the camera goes round it and in to each one, then to the palm
// photo, and comes out at the front where the rise begins. Everything is a function of u (seconds), in cylinder
// coordinates about the trunk, so the path can never cut through the tree, stop dead or jump. Dealt new every run.
import * as THREE from 'three'
import { canvas, rng, F as FONT, sfx, buzz } from '../kit'
import { tex, radial } from './world'
import { CONTROLS, FINALE, WISH } from '../content'

const N = 12, HUNG = 1, OPEN = 1.9, TAU = Math.PI * 2
const sm = v => { v = Math.max(0, Math.min(1, v)); return v * v * v * (v * (v * 6 - 15) + 10) }
const R = y => .35 + 3.9 * Math.max(0, 1 - (y - 1) / 10.2) // the tree's own outline (world.js)
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

// a torn, die-cut card with its own thickness, hung by a ribbon. Returns [context, texture]
function paper(r, tone) {
  const W = 512, H = 640, c = canvas(W, H), g = c.getContext('2d'), x0 = 34, x1 = W - 34, y0 = 62, y1 = H - 30
  const edge = []; const run = (ax, ay, bx, by, n) => { for (let i = 0; i < n; i++) { const k = i / n; edge.push([ax + (bx - ax) * k + (r() - .5) * 13, ay + (by - ay) * k + (r() - .5) * 13]) } }
  run(x0, y0, x1, y0, 16); run(x1, y0, x1, y1, 20); run(x1, y1, x0, y1, 16); run(x0, y1, x0, y0, 20)
  const trace = (dx, dy) => { g.beginPath(); edge.forEach(([x, y], i) => i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy)); g.closePath() }
  trace(12, 15); g.fillStyle = '#1a100acc'; g.fill()
  trace(4, 5); g.fillStyle = '#8a6a3c'; g.fill() // the cut side of the card
  trace(0, 0); const f = g.createRadialGradient(W / 2, H * .45, 40, W / 2, H / 2, W * .8); f.addColorStop(0, tone[0]); f.addColorStop(.7, tone[1]); f.addColorStop(1, tone[2]); g.fillStyle = f; g.fill()
  g.save(); g.clip()
  for (let i = 0; i < 2600; i++) { const x = r() * W, y = r() * H, a = r() * TAU; g.strokeStyle = r() < .5 ? '#6b4a2422' : '#fffaf033'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); g.stroke() }
  for (let i = 0; i < 26; i++) { g.fillStyle = '#8a5a2416'; g.beginPath(); g.arc(r() * W, r() * H, 2 + r() * r() * 22, 0, TAU); g.fill() }
  g.lineWidth = 16; g.strokeStyle = '#7a4f2438'; trace(0, 0); g.stroke(); g.restore()
  trace(0, 0); g.lineWidth = 4; g.strokeStyle = '#fff6dc'; g.stroke()
  g.lineWidth = 2; g.strokeStyle = '#a57c2e'; g.strokeRect(x0 + 22, y0 + 24, x1 - x0 - 44, y1 - y0 - 46)
  // the hole and the vermilion ribbon it hangs by
  g.fillStyle = '#2a1a12'; g.beginPath(); g.arc(W / 2, y0 + 22, 9, 0, TAU); g.fill()
  g.lineCap = 'round'; g.lineWidth = 8; g.strokeStyle = '#a8321f'
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(W / 2, y0 + 22); g.bezierCurveTo(W / 2 + s * 46, y0 - 6, W / 2 + s * 30, 8, W / 2 + s * 4, 4); g.stroke() }
  const t = tex(c); t.anisotropy = 8; return [g, t]
}

const TONES = [['#f9ecca', '#ecd7a6', '#c39b5e'], ['#f6e4c0', '#e6cc9a', '#b98f55'], ['#fbf1d8', '#efdfb4', '#c9a56a'], ['#f4dfb8', '#e2c18a', '#ae8048']]
function seal(g, x, y) {
  g.fillStyle = '#7d2014'; g.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, rr = 38 + Math.sin(i * 2.6) * 4; g.lineTo(x + Math.cos(a) * rr + 3, y + Math.sin(a) * rr + 4) } g.fill()
  g.fillStyle = '#a8321f'; g.beginPath(); g.arc(x, y, 34, 0, TAU); g.fill()
  g.strokeStyle = '#e3b565'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 25, 0, TAU); g.stroke()
  g.fillStyle = '#f0cf86'; g.font = `44px ${FONT.mast}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('A', x, y + 3); g.textBaseline = 'alphabetic'
}
function folded(r, tone) {
  const [g, t] = paper(r, tone)
  g.strokeStyle = '#8a6a3c'; g.lineWidth = 4; g.beginPath(); g.moveTo(58, 110); g.lineTo(256, 340); g.lineTo(454, 110); g.stroke()
  g.beginPath(); g.moveTo(58, 590); g.lineTo(206, 340); g.moveTo(454, 590); g.lineTo(306, 340); g.stroke()
  seal(g, 256, 350); return t
}
function written(r, tone, words, sprig) {
  const [g, t] = paper(r, tone)
  let size = 70, lines
  const wrap = () => { g.font = `${size}px ${FONT.note}`; lines = []; let l = ''; for (const s of words.split(' ')) { const n = l ? l + ' ' + s : s; if (l && g.measureText(n).width > 370) { lines.push(l); l = s } else l = n } lines.push(l) }
  for (wrap(); (lines.length > 7 || lines.length * size * 1.25 > 310 || lines.some(l => g.measureText(l).width > 380)) && size > 24; wrap()) size -= 4
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2a1a14'
  lines.forEach((l, i) => g.fillText(l, 256, 334 + (i - (lines.length - 1) / 2) * size * 1.25))
  if (sprig) { g.globalAlpha = .95; const w = 150, h = w * sprig.height / sprig.width; g.save(); g.translate(120, 530); g.rotate(.35); g.drawImage(sprig, -w / 2, -h / 2, w, h); g.restore(); g.globalAlpha = 1 }
  g.strokeStyle = '#a57c2e'; g.lineWidth = 3; g.beginPath(); g.moveTo(186, 150); g.quadraticCurveTo(220, 130, 256, 150); g.quadraticCurveTo(292, 170, 326, 150); g.stroke()
  seal(g, 402, 540); t.needsUpdate = true; return t
}
function photo(r, img) {
  const [g, t] = paper(r, TONES[2])
  g.save(); g.beginPath(); g.rect(64, 108, 384, 488); g.clip(); const k = Math.max(384 / img.width, 488 / img.height); g.drawImage(img, 256 - img.width * k / 2, 352 - img.height * k / 2, img.width * k, img.height * k); g.restore()
  g.strokeStyle = '#fff6dc'; g.lineWidth = 8; g.strokeRect(64, 108, 384, 488); return t
}

export function tour(scene, w) {
  const D = w.dot, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
  const card = () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0xddd3c0, alphaTest: .35 })); s.visible = false; s.scale.set(HUNG * .8, HUNG, 1); scene.add(s); return s }
  const notes = Array.from({ length: N }, card), palm = card(), homes = [], cards = []
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('255,176,80'), blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })); glow.renderOrder = 8; glow.visible = false; scene.add(glow)
  let stops = [], keys = [], END = 0, u = 0, running = false, done = false, pace = 1, heard = -1

  // `pos` is where it hangs, just inside the boughs; `out` (radius r) is where it comes to be read
  const place = (a, y) => {
    const r = (R(y) * 1.36 + .65) * 1.75, at = rr => V(D.x + Math.sin(a) * rr, y * 1.75, D.z + Math.cos(a) * rr)
    return { th: a, r, y: y * 1.75, pos: at((R(y) * 1.34 + .3) * 1.75), out: at(r), side: V(Math.sin(a), 0, Math.cos(a)) }
  }

  // what makes it hang there: a gold thread up into the tree, and a sprig of fir lying over its top
  const threadMap = (() => { const c = canvas(16, 128), g = c.getContext('2d'), f = g.createLinearGradient(0, 0, 0, 128); f.addColorStop(0, '#d8a94a00'); f.addColorStop(.35, '#d8a94a'); f.addColorStop(1, '#f2d58a'); g.fillStyle = f; g.fillRect(6, 0, 4, 128); return tex(c) })()
  const sprigMap = (() => { const a = w.art.fir_branch, c = canvas(256, Math.round(256 * a.height / a.width)); c.getContext('2d').drawImage(a, 0, 0, c.width, c.height); return tex(c) })()
  const hook = (map, o) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, ...o })); s.visible = false; s.renderOrder = 6; scene.add(s); return s }
  const threads = Array.from({ length: N + 1 }, () => { const s = hook(threadMap, { depthWrite: false }); s.center.set(.5, 0); return s })
  const sprigs = Array.from({ length: N + 1 }, (_, i) => hook(sprigMap, { alphaTest: .35, color: 0x6f9284, rotation: (i % 2 ? .5 : -.45) }))

  // new places, heights, order and words every time; twelve from the list, her own wish always among them
  function deal() {
    running = done = false; u = 0; heard = -1
    const wish = localStorage.getItem('wish') || 'something good', [first, ...rest] = FINALE.notes
    const words = shuffle([first, ...shuffle(rest.slice()).slice(0, N - 1)]).map(s => s.replace('{wish}', wish))
    let levels, angles
    for (let tries = 0; tries < 300; tries++) {
      levels = shuffle(Array.from({ length: N }, (_, i) => i))
      let a = Math.random() * TAU; angles = Array.from({ length: N }, () => (a += 1.45 + Math.random() * .5))
      const all = levels.map((l, i) => [angles[i], 3.1 + l * .55]).concat([[angles[N - 1] + 2, 5.2]])
      const clear = all.every(([a1, y1], i) => all.every(([a2, y2], j) => i <= j || Math.abs(Math.atan2(Math.sin(a1 - a2), Math.cos(a1 - a2))) > .5 || Math.abs(y1 - y2) > 1.1))
      if (clear && levels.every((l, i) => !i || Math.abs(l - levels[i - 1]) > 2)) break
    }
    const r = rng(1 + Math.floor(Math.random() * 1e6))
    for (const c of cards) { c.open.dispose(); c.shut.dispose() }
    cards.length = homes.length = 0
    words.forEach((s, i) => {
      const tone = TONES[Math.floor(r() * TONES.length)], p = place(angles[i], 3.1 + levels[i] * .55)
      cards.push({ s: notes[i], ...p, shut: folded(r, tone), open: written(r, tone, s, i % 3 === 0 ? w.art.fir_branch : null), lift: -.8 + r() * 2, tilt: (r() - .5) * .14, words: s })
      homes.push(p.pos); notes[i].material.map = cards[i].shut; notes[i].material.needsUpdate = true
    })
    const t = photo(r, w.art.palm)
    cards.push({ s: palm, ...place(angles[N - 1] + 2, 5.2), shut: t, open: t, lift: .2, tilt: -.03 }); palm.material.map = t; palm.material.needsUpdate = true
    for (const c of cards) { c.s.material.depthFunc = THREE.LessEqualDepth; c.s.renderOrder = 7 }
    palm.visible = false
  }

  // the path, laid from wherever her camera is when the robins are done
  function begin(camera, look) {
    const dx = camera.position.x - D.x, dz = camera.position.z - D.z, th0 = Math.atan2(dx, dz), r0 = Math.hypot(dx, dz), back = camera.aspect < 1 ? 1 : .8
    const tan = Math.tan(camera.fov * Math.PI / 360), d = Math.max(OPEN * .8 / (.8 * 2 * tan * camera.aspect), OPEN / (.55 * 2 * tan))
    const C = CONTROLS.tour, zero = () => [0, 0, 0, 0, 0, 0]
    // key: [eye angle, eye radius, eye height, look angle, look radius, look height]
    keys = [{ t: 0, p: [th0, r0, camera.position.y, th0, Math.hypot(look.x - D.x, look.z - D.z), look.y], m: [CONTROLS.finale.spin, 0, 0, CONTROLS.finale.spin, 0, 0] }]
    stops = []
    let th = th0, t = 0
    cards.forEach((c, i) => {
      const step = i ? c.th - cards[i - 1].th : ((c.th - th0) % TAU + TAU) % TAU + (((c.th - th0) % TAU + TAU) % TAU < 1.2 ? TAU : 0)
      th += step
      const dwell = i < N ? Math.max(C.dwell, c.words.length * .045) : C.palm, travel = !i ? Math.max(3, step / 1.25) : i < N ? C.hop : C.hop + .7
      const a = [th - .06, c.r + d * 1.1, c.y + c.lift, th, c.r, c.y], b = [th + .06, c.r + d * .95, c.y + c.lift * .75, th, c.r, c.y]
      const m = a.map((v, n) => (b[n] - v) / dwell)
      t += travel; keys.push({ t, p: a, m, bulge: i ? 2.4 : 0 }); stops.push({ in: t, out: t + dwell }); t += dwell; keys.push({ t, p: b, m })
    })
    const end = Math.ceil((th + 1.8) / TAU) * TAU
    t += Math.max(4.2, (end - th) / 1.15)
    keys.push({ t, p: [end, 13 * 1.75 * back, 18.2, end, 0, 16.8], m: zero(), bulge: 0 })
    END = t; u = 0; pace = 1; running = true
  }

  // quintic Hermite: place and speed agree on both sides of every key, and there is no jolt
  const P = new Array(6)
  function pose(v, eye, look) {
    let i = 0; while (i < keys.length - 2 && v > keys[i + 1].t) i++
    const a = keys[i], b = keys[i + 1], h = b.t - a.t, s = Math.max(0, Math.min(1, (v - a.t) / h)), s3 = s * s * s, s4 = s3 * s, s5 = s4 * s
    const h0 = 1 - 10 * s3 + 15 * s4 - 6 * s5, h1 = s - 6 * s3 + 8 * s4 - 3 * s5, h4 = -4 * s3 + 7 * s4 - 3 * s5, h5 = 10 * s3 - 15 * s4 + 6 * s5
    for (let n = 0; n < 6; n++) P[n] = h0 * a.p[n] + h1 * h * a.m[n] + h4 * h * b.m[n] + h5 * b.p[n]
    const out = 64 * s3 * (1 - s) ** 3 * (b.bulge || 0) // draws back between parchments, so each arrival is a real close-up
    eye.set(D.x + Math.sin(P[0]) * (P[1] + out), P[2] + out * .25, D.z + Math.cos(P[0]) * (P[1] + out))
    look.set(D.x + Math.sin(P[3]) * P[4] * (1 - out * .12), P[5], D.z + Math.cos(P[3]) * P[4] * (1 - out * .12))
  }

  // how far card i is opened for reading
  const openness = i => { const s = stops[i]; return s ? sm((u - s.in + .9) / 1.2) * (1 - sm((u - s.out - .1) / 1)) : 0 }

  const shade = new THREE.Color(0xcbb48c)
  const api = {
    N, HUNG, notes, homes, deal, begin, pose,
    get running() { return running }, get done() { return done }, get u() { return u }, get end() { return END }, get stops() { return stops },
    open: 0, focus: 0, line: '', hint: '',
    seek(v) { u = v },
    // moves on by itself; while she holds, it waits at the parchment she is reading
    step(dt, hold) {
      if (!running) return
      const at = stops.some(s => u > s.in + .2 && u < s.out - .05)
      pace += ((hold && at ? 0 : 1) - pace) * Math.min(1, dt * 7)
      u += dt * pace
      if (u >= END) { running = false; done = true; api.line = api.hint = ''; api.open = 0 }
    },
    // after the robins' own placing, so it has the last word on how each card looks
    update(t, camera) {
      if (running || done) api.read(t, camera)
      // thread, sprig and the tree's shade on each, once it is home
      cards.forEach((c, i) => {
        const s = c.s, off = s.visible ? s.position.distanceTo(c.pos) : 9, home = 1 - sm(off / 1.6), h = s.scale.y
        const thread = threads[i], sprig = sprigs[i], read = running ? openness(i) : 0
        c.hung = Math.max(c.hung || 0, home) // the sprig is part of the tree: once there it stays
        thread.visible = home > 0; thread.position.copy(s.position); thread.position.y += h * .45; thread.scale.set(.09, .75, 1); thread.material.opacity = home
        sprig.visible = c.hung > 0; sprig.position.copy(c.pos).addScaledVector(c.side, .22); sprig.position.y += HUNG * .66; sprig.scale.set(.85 * c.hung, .85 * c.hung * w.art.fir_branch.height / w.art.fir_branch.width, 1)
        s.material.color.setHex(0xddd3c0).lerp(shade, home * (1 - read)).multiplyScalar(running ? 1 + .05 * read : .95)
      })
    },
    read(t, camera) {
      let most = 0, near = null
      const q = Math.floor(t * 12) / 12
      cards.forEach((c, i) => {
        const s = c.s, o = running ? openness(i) : 0, st = stops[i]
        if (i === N) { // the photo comes down on its ribbon, swings, and settles
          const k = done ? 1 : sm((u - st.in + 2.2) / 1.8), swing = Math.max(0, u - st.in + .6)
          s.visible = k > 0; s.position.lerpVectors(c.pos, c.out, sm(o)); s.position.y += (1 - k) * 3.2
          s.material.rotation = c.tilt + (running ? Math.sin(swing * 5) * .2 * Math.exp(-swing * 1.3) : 0) + Math.sin(q * 1.3) * .012
          const size = (HUNG + (OPEN - HUNG) * o) * (.3 + .7 * k); s.scale.set(size * .8, size, 1)
        } else {
          // it turns over and opens as she arrives; once read it stays open
          const flip = running ? Math.max(0, Math.min(1, Math.floor((u - st.in + .65) * 24) / 24 / .5)) : 1
          const map = flip >= .5 ? c.open : c.shut
          if (s.material.map !== map) { s.material.map = map; if (running && i > heard) { heard = i; sfx.wipe(); buzz(12) } }
          const size = HUNG + (OPEN - HUNG) * o
          s.scale.set(size * .8 * Math.max(.06, Math.abs(Math.cos(flip * Math.PI))), size * (1 + Math.sin(flip * Math.PI) * .06), 1)
          s.position.lerpVectors(c.pos, c.out, sm(o)) // out of the boughs as it opens, and back
          s.material.rotation = c.tilt * (1 - o * .7) + Math.sin(q * 1.7 + i * 2) * (.1 - .085 * o)
        }
        const top = o > .6 // the one being read is never crossed by a bough or a neighbour
        s.material.depthFunc = top ? THREE.AlwaysDepth : THREE.LessEqualDepth; s.renderOrder = top ? 9 : 7
        if (o > most) { most = o; near = c }
      })
      api.open = most
      glow.visible = !!near
      if (near) {
        api.focus = camera.position.distanceTo(near.s.position)
        glow.position.copy(near.s.position).sub(camera.position).multiplyScalar(1.04).add(camera.position)
        glow.scale.setScalar(4.4); glow.material.opacity = .34 * most
      }
      if (!running) return
      const last = stops[N]
      if (u > last.in - .4 && heard < N) { heard = N; sfx.chime(); buzz([20, 50, 20]) }
      api.line = u > last.in + .5 && u < last.out + .9 ? (u < (last.in + last.out + 1.4) / 2 ? FINALE.made : FINALE.through) : ''
      api.hint = u > stops[0].in + .2 && u < stops[1].out ? FINALE.hold : ''
    },
  }
  return api
}
