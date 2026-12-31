// the pictures: stacked die-cut layers (contact shadow, parchment mat, photo, glint, carved gilt, brass plate).
// The gilt is the carved art (frames_1 and 3), cut into a grid so corners and middle shells never stretch.
import * as THREE from 'three'
import '@fontsource/playfair-display/500-italic.css'
import { lamps } from './lamps'

// image size, outer edge [x0, y0, x1, y1] and opening [l, t, r, b], in pixels
const ART = [
  { url: 'art/frames_1.webp', size: [439, 418], out: [0, 47, 432, 418], in: [90, 137, 347, 333] },
  { url: 'art/frames_3.webp', size: [425, 418], out: [2, 0, 421, 402], in: [82, 114, 343, 310] },
]
const S = .0026, MID = 45, MAT = .08 // world units per art pixel, half width of a middle shell, mat width

const paint = (w, h, f) => {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); f(c.getContext('2d'))
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}

// the frame round an opening of ow x oh
function gilded(a, ow, oh) {
  const axis = (o0, i0, i1, o1, open) => {
    const c = (i0 + i1) / 2, h = open / 2, m = Math.min(MID * S, h * .6)
    return [[o0, i0, c - MID, c + MID, i1, o1], [-h - (i0 - o0) * S, -h, -m, m, h, h + (o1 - i1) * S]]
  }
  const [tx, x] = axis(a.out[0], a.in[0], a.in[2], a.out[2], ow), [ty, y] = axis(a.out[1], a.in[1], a.in[3], a.out[3], oh)
  const p = [], uv = [], idx = []
  for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) {
    p.push(x[i], -y[j], 0); uv.push(tx[i] / a.size[0], 1 - ty[j] / a.size[1])
    if (i && j) { const k = j * 6 + i; idx.push(k - 7, k - 1, k - 6, k - 6, k - 1, k) }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx)
  return g
}

export function frames({ root, at, W, items, spot, flat, load }) {
  const art = ART.map(a => {
    const map = load.load(a.url); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8
    return { ...a, gilt: flat({ map, alphaTest: .5 }), edge: flat({ map, alphaTest: .5, color: 0x2a1608 }) }
  })
  const mat = flat({ map: paint(256, 256, g => {
    g.fillStyle = '#cbbb93'; g.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 2600; i++) { g.fillStyle = i % 2 ? '#fff4d81c' : '#5a40201c'; g.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 4, 1) }
  }) })
  const bevel = flat({ map: paint(8, 8, g => { g.fillStyle = '#6e5a34'; g.fillRect(0, 0, 8, 8) }) })
  const shadow = new THREE.MeshBasicMaterial({ fog: false, transparent: true, depthWrite: false, side: THREE.DoubleSide, map: paint(128, 128, g => { g.filter = 'blur(8px)'; g.fillStyle = '#000'; g.fillRect(18, 18, 92, 92) }) })
  const glint = flat({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: paint(256, 256, g => {
    const l = g.createLinearGradient(0, 0, 256, 256)
    for (const [s, c] of [[0, '#000'], [.24, '#000'], [.33, '#141210'], [.4, '#000'], [.45, '#0a0908'], [.5, '#000'], [1, '#000']]) l.addColorStop(s, c)
    g.fillStyle = l; g.fillRect(0, 0, 256, 256)
  }) })
  // black lacquer plate, gold hairlines, the words in gold Playfair
  const FONT = px => `italic 500 ${px}px "Playfair Display", Georgia, serif`
  // words that fit: the part in brackets starts its own line, lines are evened out, and the plate grows to hold them
  const probe = document.createElement('canvas').getContext('2d')
  const wrap = (text, px) => {
    probe.font = FONT(px)
    const greedy = max => text.split(' ').reduce((out, word) => {
      const last = out[out.length - 1], joined = last ? last + ' ' + word : word
      if (last && probe.measureText(joined).width <= max) out[out.length - 1] = joined; else out.push(word)
      return out
    }, [])
    let max = 680, lines = greedy(max)
    const n = lines.length
    while (n > 1 && max > 200 && greedy(max - 12).length === n) lines = greedy(max -= 12)
    return lines
  }
  const layout = text => {
    const at = text.indexOf(' ('), parts = at > 0 ? [text.slice(0, at), text.slice(at + 1)] : [text]
    const rows = parts.flatMap((part, i) => wrap(part, i ? 46 : 56).map(words => ({ words, px: i ? 46 : 56 })))
    return { rows, height: Math.max(192, rows.reduce((h, r) => h + r.px * 1.25, 64)) }
  }
  const plate = text => {
    const draw = (k, { rows, height }) => {
      const H = k.canvas.height
      k.fillStyle = '#0b0908'; k.fillRect(0, 0, 768, H)
      for (const [i, w, c] of [[5, 10, '#8a6a2c'], [19, 3, '#d9b96a']]) { k.strokeStyle = c; k.lineWidth = w; k.strokeRect(i, i, 768 - i * 2, H - i * 2) }
      k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillStyle = '#f3d488'
      let y = (H - rows.reduce((h, r) => h + r.px * 1.25, 0)) / 2
      for (const r of rows) { k.font = FONT(r.px); k.fillText(r.words, 384, y + r.px * .66, 690); y += r.px * 1.25 }
    }
    const first = layout(text), tall = Math.ceil(first.height) + 24 // spare room in case the real font runs wider
    const map = paint(768, tall, k => draw(k, first))
    document.fonts.load(FONT(56), text).then(() => { draw(map.image.getContext('2d'), layout(text)); map.needsUpdate = true })
    return { mat: flat({ map }), high: 1.5 * tall / 768 }
  }

  const lamp = lamps({ flat })

  items.forEach(({ photo: url, caption, size = 1 }, i) => {
    const big = Math.min(1.35, size)
    const { d, side } = spot(i), p = at(d, side * (W - .08)), c = at(d, 0)
    const hung = new THREE.Group(); hung.position.set(p.x, p.y + 2.4 - (big - 1) * .3, p.z); hung.scale.setScalar(big); hung.rotation.y = Math.atan2(c.x - p.x, c.z - p.z); root.add(hung)
    const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); hung.add(o); return o }
    const photo = flat({})
    photo.map = load.load(url, t => {
      const r = t.image.width / t.image.height, w = Math.min(1.45, 1.6 * r), h = w / r, ow = w + MAT * 2, oh = h + MAT * 2
      const a = art[i % art.length], tall = r < 1 // an upright picture gets the frame turned on its side
      const gold = gilded(a, tall ? oh : ow, tall ? ow : oh), turn = tall ? Math.PI / 2 : 0
      const wide = ow + .46, high = oh + .46
      lamp(hung, oh)
      const words = plate(caption || '')
      hung.position.y += Math.max(0, words.high - .375) * big * .8 // a long caption lifts its picture off the floor
      add(new THREE.PlaneGeometry(wide * 1.45, high * 1.45), shadow, .07, -.1, -.065)
      add(new THREE.PlaneGeometry(ow + .08, oh + .08), mat, 0, 0, 0)
      add(new THREE.PlaneGeometry(w + .03, h + .03), bevel, 0, 0, .012)
      add(new THREE.PlaneGeometry(w, h), photo, 0, 0, .024)
      add(new THREE.PlaneGeometry(w, h), glint, 0, 0, .034)
      for (const [dx, dy, z] of [[.022, -.032, .05], [.011, -.016, .07]]) add(gold, a.edge, dx, dy, z).rotation.z = turn
      add(gold, a.gilt, 0, 0, .095).rotation.z = turn
      if (caption) add(new THREE.PlaneGeometry(1.5, words.high), words.mat, 0, -high / 2 - .0225 - words.high / 2, .1)
    })
    photo.map.colorSpace = THREE.SRGBColorSpace
  })
}
