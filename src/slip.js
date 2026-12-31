// the instruction slip: a die-cut card pinned above the book, so nothing ever covers what to do next
import * as THREE from 'three'
import { F, INK, RED, canvas, text, grain, rng } from './kit'
// stop-motion frames at 12fps: [height, rise, tilt]
const DROP = [[.15, .16, -.07], [.7, .08, -.04], [1.14, -.04, .035], [.94, .02, -.018], [1.03, 0, .006]]
const NUDGE = [[1.05, .05, .028], [1, .015, -.032], [1.02, .035, .016]]

export function cueSlip(scene) {
  const c = canvas(1024, 320), g = c.getContext('2d')
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.05, .64), new THREE.MeshStandardMaterial({ map, alphaTest: .5, roughness: .92 }))
  m.castShadow = true; m.visible = false; scene.add(m)
  const torn = (dx, dy, inset, fill) => {
    const r = rng(19), x0 = 24 + inset, x1 = 1000 - inset, y0 = 40 + inset, y1 = 290 - inset
    g.fillStyle = fill; g.beginPath()
    for (let x = x0; x < x1; x += 26) g.lineTo(x + dx, y0 + r() * 9 + dy)
    for (let y = y0; y < y1; y += 26) g.lineTo(x1 - r() * 9 + dx, y + dy)
    for (let x = x1; x > x0; x -= 26) g.lineTo(x + dx, y1 - r() * 9 + dy)
    for (let y = y1; y > y0; y -= 26) g.lineTo(x0 + r() * 9 + dx, y + dy)
    g.fill()
  }
  const lines = (s, size) => {
    g.font = `${size}px ${F.note}`; const out = ['']
    for (const w of s.split(' ')) { const t = (out.at(-1) + ' ' + w).trim(); if (g.measureText(t).width > 880 && out.at(-1)) out.push(w); else out[out.length - 1] = t }
    return out
  }
  const paint = (main, sub) => {
    g.clearRect(0, 0, 1024, 320)
    torn(5, 12, 0, '#7d6844'); torn(0, 0, 0, '#f8efd6'); torn(0, 0, 14, '#e8dcbc')
    g.save(); g.globalCompositeOperation = 'source-atop'; grain(g, 1024, 320, 6, .45); g.restore()
    g.strokeStyle = RED; g.lineWidth = 4; g.strokeRect(58, 72, 908, 186)
    let size = 88, l = lines(main, size)
    while (l.length > (sub ? 1 : 2) && size > 52) l = lines(main, size -= 6)
    const mid = sub ? 145 : 166
    l.forEach((s, i) => text(g, s, 512, mid + size * .32 + (i - (l.length - 1) / 2) * size * .94, `${size}px ${F.note}`, INK, 'center', 890))
    if (sub) text(g, sub, 512, 236, `50px ${F.note}`, INK, 'center', 880)
    g.fillStyle = '#0006'; g.beginPath(); g.arc(516, 56, 22, 0, 6.3); g.fill()
    const q = g.createRadialGradient(504, 40, 3, 512, 48, 24); q.addColorStop(0, '#ffe9a8'); q.addColorStop(1, '#7a5a1e'); g.fillStyle = q; g.beginPath(); g.arc(512, 48, 22, 0, 6.3); g.fill()
    map.needsUpdate = true
  }
  let cur = null, since = 0
  return (t, cue, x, scale) => {
    const [main = '', sub = ''] = cue, key = main + '|' + sub
    if (key !== cur) { cur = key; since = t; m.visible = !!main; if (main) paint(main, sub) }
    const age = t - since, f = Math.floor(age * 12)
    const [h, rise, tilt] = DROP[f] || (age > 2 && NUDGE[Math.floor((age % 2.6) * 12)]) || [1, 0, 0]
    m.position.set(x, 1.6 + .32 * scale + rise * scale, .25); m.scale.set(scale, scale * h, 1); m.rotation.z = -.012 + tilt
  }
}
