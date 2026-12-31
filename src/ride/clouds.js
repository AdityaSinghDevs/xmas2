// Speech on torn parchment clouds. The train creeps while one is up; a tap moves it on.
import * as THREE from 'three'
import { CLOUDS } from '../content'
import { F, canvas, rng, sfx, buzz } from '../kit'

const HOLD = 3.2 // seconds a line stays
function card(line, seed) {
  const W = 680, H = 420, c = canvas(W, H), g = c.getContext('2d'), r = rng(seed)
  // a cloud of bumps, its edge torn
  const path = () => { g.beginPath(); for (let i = 0; i <= 220; i++) { const a = i / 220 * 6.283, k = 1 + .09 * Math.abs(Math.sin(a * 6)) + (r() - .5) * .035; g.lineTo(340 + Math.cos(a) * 292 * k, 188 + Math.sin(a) * 148 * k) } g.closePath() }
  const tail = () => { g.beginPath(); g.moveTo(286, 318); g.lineTo(318, 366); g.lineTo(340, 408); g.lineTo(366, 362); g.lineTo(398, 322); g.closePath() }
  g.shadowColor = '#000b'; g.shadowBlur = 22; g.shadowOffsetY = 12
  g.fillStyle = '#fbf5e2'; tail(); g.fill(); path(); g.fill()
  g.shadowColor = 'transparent'; g.save(); g.translate(340, 188); g.scale(.945, .91); g.translate(-340, -188); path(); g.fillStyle = '#e8dcbc'; g.fill(); g.clip()
  for (let i = 0; i < 1800; i++) { g.fillStyle = r() < .5 ? '#7a5a3018' : '#ffffff40'; g.fillRect(r() * W, r() * H, 2 + r() * 7, 1) }
  g.restore()
  g.font = `58px ${F.note}`; g.fillStyle = '#15121a'; g.textAlign = 'center'; g.textBaseline = 'middle'
  const rows = []
  for (const word of line.split(' ')) { const t = ((rows.at(-1) || '') + ' ' + word).trim(); if (rows.length && g.measureText(t).width <= 480) rows[rows.length - 1] = t; else rows.push(word) }
  rows.forEach((s, i) => g.fillText(s, 340, 192 + (i - (rows.length - 1) / 2) * 68))
  c.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;transform-origin:50% 97%;display:none;width:min(84vw,380px)'
  document.body.appendChild(c)
  return c
}

export function clouds(w, scenes, haunts) {
  // each speaker is a scene already on the line; its cloud opens as the train comes up to it
  const used = new Set(), list = []
  for (const q of CLOUDS) {
    const from = w.start + (w.length - w.start) * q.at
    const s = q.who === 'him' ? haunts[0] : [...scenes.filter(s => s.kind === q.who), ...scenes].find(s => s.d >= from && !used.has(s))
    if (!s) continue
    used.add(s)
    list.push({ d: s.d, side: s.side * 1.7, lines: q.lines, lead: q.lead || 11, creep: q.creep, i: -1 })
  }
  let now = null, age = 0, el = null, spot = null // where this card was put: held, so it doesn't slide with the train
  if (import.meta.env.DEV) window.__clouds = () => ({ len: w.length, at: list.map(c => [Math.round(c.d), c.lines[0]]) })
  const p = new THREE.Vector3(), focus = new THREE.Vector3()
  function next() {
    el?.remove(); el = null; spot = null; age = 0
    if (++now.i >= now.lines.length) { now.done = true; now = null; return }
    el = card(now.lines[now.i], 7 + now.i + Math.round(now.d)); sfx.chime(); buzz(20)
  }
  return {
    list, focus,
    get talking() { return !!now },
    get creep() { return now?.creep },
    // seconds of creeping still to come, for the song pacing
    get owed() { return list.reduce((n, c) => n + (c.done ? 0 : c.lines.length * HOLD * .9), 0) },
    tap() { if (now && age > .6) next(); return !!now },
    update(dt, dist, camera, riding) {
      if (!riding) { if (el) el.style.display = 'none'; return }
      if (!now) {
        for (const c of list) if (!c.done && c.d - dist < 2) c.done = true
        now = list.find(c => !c.done && c.d - dist < c.lead) || null
        if (now) next()
        if (!now) return
      }
      age += dt
      if (import.meta.env.DEV && location.search.includes('hold')) age = Math.min(age, 1)
      if (age > HOLD) next()
      if (!el) return
      focus.copy(w.at(now.d, now.side)).y = 1.6
      el.style.display = 'block'
      if (!spot || spot.W !== innerWidth || spot.H !== innerHeight) {
        p.copy(focus).setY(2.5).project(camera)
        // kept whole on screen, however far to the side the speaker stands
        const wide = el.offsetWidth || 320, tall = wide * 420 / 680
        spot = { W: innerWidth, H: innerHeight,
          x: Math.max(6, Math.min(innerWidth - wide - 6, (p.x * .5 + .5) * innerWidth - wide / 2)),
          y: Math.max(innerHeight * .08, Math.min(innerHeight * .55, (.5 - p.y * .5) * innerHeight - tall)) }
      }
      const { x, y } = spot
      const a = Math.floor(age * 12) / 12, k = Math.min(1, a / .34), pop = k + Math.sin(k * Math.PI) * .18
      el.style.transform = `translate(${x}px,${y}px) scale(${pop}) rotate(${Math.sin(Math.floor(age * 6) * 2.1) * .7}deg)`
    },
  }
}
