// paper, ink, art loading, sound
export const W = 1024, H = 1536
export const F = { mast: '"Germania One"', body: '"IM Fell English"', hand: '"Pinyon Script"', head: 'Anton', note: '"Berkshire Swash"', poem: '"Playfair Display"', letter: '"Dancing Script"' }
export const INK = '#231a1b', PARCH = '#e6d9b8', RED = '#9c2020'
export const rng = (s = 1) => () => (s = (s * 16807) % 2147483647) / 2147483647
export const canvas = (w = W, h = H) => Object.assign(document.createElement('canvas'), { width: w, height: h })
export function grain(g, w, h, seed = 3, k = 1) {
  const r = rng(seed)
  for (let i = 0; i < w * h / 80; i++) { g.fillStyle = r() < .5 ? `rgba(70,45,20,${r() * .13 * k})` : `rgba(255,250,235,${r() * .14 * k})`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2) }
  for (let i = 0; i < w * h / 1300; i++) { const x = r() * w, y = r() * h, a = r() * 6.3, l = 4 + r() * 16; g.strokeStyle = r() < .5 ? `rgba(90,60,30,${.11 * k})` : `rgba(255,248,230,${.16 * k})`; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 1) * l / 2, y + Math.sin(a + 1) * l / 2, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke() }
}
const cache = {}
export function paper(g, color = PARCH) {
  if (!cache[color]) {
    const c = cache[color] = canvas(), x = c.getContext('2d'), r = rng(11)
    x.fillStyle = color; x.fillRect(0, 0, W, H)
    for (let i = 0; i < 70; i++) blob(x, r() * W, r() * H, 40 + r() * 220, r() < .6 ? 'rgba(120,80,30,.07)' : 'rgba(255,250,230,.12)')
    grain(x, W, H)
    const v = x.createRadialGradient(W / 2, H / 2, W * .45, W / 2, H / 2, H * .7); v.addColorStop(0, '#0000'); v.addColorStop(1, 'rgba(80,45,15,.3)'); x.fillStyle = v; x.fillRect(0, 0, W, H)
  }
  g.drawImage(cache[color], 0, 0)
}
export function blob(g, x, y, r, color) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, color); q.addColorStop(1, color.replace(/[\d.]+\)$/, '0)')); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2) }
export function text(g, s, x, y, font, color = INK, align = 'center', max) { g.font = font; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillText(s, x, y, max) }
export function wrap(g, s, x, y, max, lh, font, color = INK, align = 'center') {
  g.font = font; const lines = ['']
  for (const w of s.split(' ')) { const t = (lines.at(-1) + ' ' + w).trim(); if (g.measureText(t).width > max && lines.at(-1)) lines.push(w); else lines[lines.length - 1] = t }
  lines.forEach((l, i) => text(g, l, x, y + i * lh, font, color, align)); return lines.length
}
export function foil(g, x0, y0, x1, y1) { const q = g.createLinearGradient(x0, y0, x1, y1);['#8a6626', '#f6e2a0', '#a9823a', '#fff0b8', '#8f6b2b'].forEach((c, i) => q.addColorStop(i / 4, c)); return q }

// real art when present in public/art, else the page's drawn fallback
export let artVersion = 0
const imgs = {}
export function art(name) {
  if (!imgs[name]) { const i = imgs[name] = new Image(); i.onload = () => { i.ok = true; artVersion++ }; i.src = name.includes('/') ? name : `art/${name}.webp` }
  return imgs[name].ok ? imgs[name] : null
}
export function cover(g, img, x, y, w, h) { const k = Math.max(w / img.width, h / img.height); g.drawImage(img, (img.width - w / k) / 2, (img.height - h / k) / 2, w / k, h / k, x, y, w, h) }

// a fir sprig drawn needle by needle (desk decoration)
export function sprig(seed = 5) {
  const c = canvas(512, 512), g = c.getContext('2d'), r = rng(seed); g.lineCap = 'round'
  const branch = (x, y, a, len, w) => {
    const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len
    g.strokeStyle = '#3a2618'; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke()
    for (let i = 0; i < len * 1.1; i++) { const t = r(), px = x + (ex - x) * t, py = y + (ey - y) * t, na = a + (r() < .5 ? 1 : -1) * (.6 + r() * .6), l = 16 + r() * 26 * (1 - t * .5); g.strokeStyle = `hsl(${130 + r() * 30},${28 + r() * 20}%,${11 + r() * 22}%)`; g.lineWidth = 1.6 + r() * 1.4; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(na) * l, py + Math.sin(na) * l); g.stroke() }
  }
  branch(40, 470, -.79, 540, 9)
  for (let i = 1; i < 6; i++) { const t = i / 6.5, x = 40 + 380 * t, y = 470 - 380 * t; branch(x, y, -.79 - .85, 190 * (1 - t * .6), 5); branch(x, y, -.79 + .85, 190 * (1 - t * .6), 5) }
  return c
}

let ac
export const actx = () => ac
export function wake() { try { if (navigator.audioSession) navigator.audioSession.type = 'playback' } catch {} ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume() }
function noise(secs, freq, vol, q = .7) {
  if (!ac) return
  const b = ac.createBuffer(1, ac.sampleRate * secs, ac.sampleRate), d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length) ** 2 * (.5 + .5 * Math.random())
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; v.gain.value = vol; s.connect(f).connect(v).connect(ac.destination); s.start()
}
let lim // loud things go through a limiter, so they cannot crackle
const limiter = () => { if (!lim) { lim = ac.createDynamicsCompressor(); lim.threshold.value = -6; lim.ratio.value = 12; lim.connect(ac.destination) } return lim }
function tone(n, at = 0, len = .9, vol = .07, to) { if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), v = ac.createGain(); o.frequency.value = 523.25 * 2 ** (n / 12); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + .01); v.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(v).connect(to ? limiter() : ac.destination); o.start(t); o.stop(t + len) }
let box
export const sfx = {
  rustle: () => noise(.55, 2400, .25), click: () => noise(.035, 3000, .22, 2), wipe: () => noise(.12, 3800, .06), crack: () => { noise(.09, 1400, .9, 2); noise(.25, 500, .4) },
  // a ticket punch: a low thock, the die's click, then the spring letting go
  clunk(at = 0) {
    if (!ac) return
    const t = ac.currentTime + at, o = ac.createOscillator(), v = ac.createGain()
    o.type = 'triangle'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(55, t + .14); v.gain.setValueAtTime(.45, t); v.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(v).connect(limiter()); o.start(t); o.stop(t + .25)
    setTimeout(() => noise(.05, 2600, .7, 3), at * 1000); setTimeout(() => noise(.08, 4200, .18, 6), at * 1000 + 300)
  },
  whistle() { if (!ac) return; const t = ac.currentTime; for (const f of [587, 740, 880]) { const o = ac.createOscillator(), v = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f * .94, t); o.frequency.linearRampToValueAtTime(f, t + .2); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.09, t + .12); v.gain.setValueAtTime(.09, t + .9); v.gain.exponentialRampToValueAtTime(.001, t + 1.5); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + 1.6) } noise(1.2, 3200, .12) },
  jingle: i => { noise(.07, 7500, .05, 3); if (!(i % 2)) tone([4, 7, 12, 7, 9, 7, 4, 2][(i / 2) % 8], 0, .7, .035) },
  chuff: v => noise(.16, 420, v, .9),
  hush() { clearInterval(box); box = null },
  // the town clock: a struck bronze bell, its partials dying at their own speed
  bell(v = 1) { [[-24, 4, .09], [-12, 3.2, .1], [-9, 2.4, .05], [-5, 1.8, .035], [0, 1.4, .04], [5.4, .8, .025]].forEach(([n, len, vol]) => tone(n, 0, len, vol * v, true)); noise(.06, 2200, .25 * v, 2) },
  chime: () => [0, 4, 7, 12].forEach((n, i) => tone(n, i * .07)),
  music() { // "Jingle Bells" (public domain) as a quiet music box
    const n = [4, 4, 4, null, 4, 4, 4, null, 4, 7, 0, 2, 4, null, null, null, 5, 5, 5, 5, 5, 4, 4, 4, 4, 2, 2, 4, 2, null, 7, null]; let i = 0
    box ||= setInterval(() => { const k = n[i++ % n.length]; if (k != null && ac?.state === 'running') { tone(k, 0, 1.1, .04); tone(k + 12, 0, .4, .012) } }, 360)
  },
}
export const buzz = p => navigator.vibrate?.(p)
// real blur done once on pixels (ctx.filter is missing on iPhone): three box passes, premultiplied
export function blur(c, r = 3) {
  const g = c.getContext('2d'), { width: w, height: h } = c, img = g.getImageData(0, 0, w, h), d = img.data
  let a = Float32Array.from(d), b = new Float32Array(d.length)
  for (let i = 0; i < a.length; i += 4) for (let k = 0; k < 3; k++) a[i + k] *= a[i + 3] / 255
  const pass = (n, len, step, line) => {
    for (let j = 0; j < n; j++) for (let k = 0; k < 4; k++) {
      const o = j * line + k; let sum = 0
      for (let i = -r; i <= r; i++) sum += a[o + Math.max(0, Math.min(len - 1, i)) * step]
      for (let i = 0; i < len; i++) { b[o + i * step] = sum / (2 * r + 1); sum += a[o + Math.min(len - 1, i + r + 1) * step] - a[o + Math.max(0, i - r) * step] }
    }
    ;[a, b] = [b, a]
  }
  for (let i = 0; i < 3; i++) { pass(h, w, 4, w * 4); pass(w, h, w * 4, 4) }
  for (let i = 0; i < d.length; i += 4) { for (let k = 0; k < 3; k++) d[i + k] = a[i + 3] ? a[i + k] * 255 / a[i + 3] : 0; d[i + 3] = a[i + 3] }
  g.putImageData(img, 0, 0); return c
}
