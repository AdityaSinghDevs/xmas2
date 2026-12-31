// NOTES TOOL (for Aditya): tap the top-left corner 3 times to freeze everything, write a note, copy them all into chat.
// Before giving it to her: delete the <script src="notes.js"> line in index.html.
// Must load before the game: it takes over the game's clock, frames, timers and sound so they can be held.
(() => {
  const raf = window.requestAnimationFrame.bind(window), caf = window.cancelAnimationFrame.bind(window)
  const set = window.setTimeout.bind(window), clear = window.clearTimeout.bind(window), now = performance.now.bind(performance)
  let paused = false, since = 0, lost = 0, ids = 0
  performance.now = () => (paused ? since : now()) - lost

  const frames = new Map(), held = new Map()
  const run = (id, fn) => { frames.set(id, raf(t => { frames.delete(id); if (paused) held.set(id, fn); else fn(t - lost) })) }
  window.requestAnimationFrame = fn => { const id = ++ids; if (paused) held.set(id, fn); else run(id, fn); return id }
  window.cancelAnimationFrame = id => { caf(frames.get(id)); frames.delete(id); held.delete(id) }

  const timers = new Map()
  const arm = (id, t) => { t.due = now() + t.left; t.real = set(() => { if (t.every == null) timers.delete(id); else { t.left = t.every; arm(id, t) } t.fn(...t.args) }, t.left) }
  const add = (every, fn, ms, args) => { const id = ++ids, t = { fn, args, left: ms || 0, every: every ? ms || 0 : null }; timers.set(id, t); if (!paused) arm(id, t); return id }
  window.setTimeout = (fn, ms, ...a) => add(false, fn, ms, a)
  window.setInterval = (fn, ms, ...a) => add(true, fn, ms, a)
  window.clearTimeout = window.clearInterval = id => { const t = timers.get(id); if (t) { clear(t.real); timers.delete(id) } }

  const audio = []
  for (const name of ['AudioContext', 'webkitAudioContext']) {
    const Real = window[name]
    if (Real) window[name] = class extends Real { constructor(...a) { super(...a); audio.push(this) } }
  }

  // a resize (the phone keyboard) would wipe the frozen picture, so the game hears of it only afterwards
  let resized = false
  addEventListener('resize', e => { if (paused) { resized = true; e.stopImmediatePropagation() } }, true)

  let anims = [], sounding = [], box = null
  function pause() {
    since = now(); paused = true
    timers.forEach(t => { clear(t.real); t.left = Math.max(0, t.due - since) })
    anims = document.getAnimations().filter(a => a.playState === 'running'); anims.forEach(a => a.pause())
    sounding = audio.filter(a => a.state === 'running'); sounding.forEach(a => a.suspend())
    open()
  }
  function resume() {
    box.remove(); box = null
    lost += now() - since; paused = false
    timers.forEach((t, id) => arm(id, t))
    anims.forEach(a => a.play()); sounding.forEach(a => a.resume())
    held.forEach((fn, id) => run(id, fn)); held.clear()
    if (resized) { resized = false; dispatchEvent(new Event('resize')) }
  }

  const load = () => { try { return JSON.parse(localStorage.getItem('notes')) || [] } catch { return [] } }
  const keep = n => { try { localStorage.setItem('notes', JSON.stringify(n)) } catch {} }
  function open() {
    const where = (window.__where ? window.__where() : 'start') + ` · ${innerWidth}x${innerHeight}`
    box = document.createElement('div')
    box.style.cssText = 'position:fixed;inset:0;z-index:99999;font:15px/1.35 system-ui,sans-serif;color:#231a1b;touch-action:manipulation'
    box.innerHTML = `<div style="position:absolute;left:10px;right:10px;top:calc(env(safe-area-inset-top,0px) + 76px);max-width:420px;margin:auto;padding:10px;background:#efe3c6;border-radius:8px;box-shadow:0 8px 24px #000b">
      <b></b><textarea rows="3" placeholder="what is wrong, and what you want instead" style="box-sizing:border-box;width:100%;margin:8px 0;font:16px system-ui,sans-serif"></textarea>
      <div style="display:flex;flex-wrap:wrap;gap:6px"></div></div>`
    const card = box.firstElementChild, area = card.querySelector('textarea'), row = card.lastElementChild
    card.querySelector('b').textContent = 'Paused at ' + where
    const button = (text, fn) => { const b = document.createElement('button'); b.textContent = text; b.style.cssText = 'font:14px system-ui,sans-serif;padding:8px 10px'; b.onclick = () => fn(b); row.appendChild(b); return b }
    const save = () => { const text = area.value.trim(); if (!text) return; keep([...load(), { where, text }]); area.value = '' }
    const count = () => `Copy all (${load().length})`
    let copy
    button('Save note', b => { save(); copy.textContent = count() })
    copy = button(count(), b => {
      save()
      const all = load().map((n, i) => `${i + 1}. [${n.where}] ${n.text}`).join('\n')
      area.value = all; area.select(); let ok = false; try { ok = document.execCommand('copy') } catch {}
      b.textContent = ok ? 'Copied' : 'Select and copy the text'
      if (ok) area.value = ''
    })
    button('Delete all', b => { if (b.textContent !== 'Sure?') b.textContent = 'Sure?'; else { keep([]); area.value = ''; b.textContent = 'Delete all'; copy.textContent = count() } })
    button('Hide box', () => { card.style.display = 'none' }) // for a clean screenshot; tap anywhere to bring it back
    button('Resume', () => { save(); resume() })
    box.addEventListener('pointerup', e => { if (e.target === box && card.style.display) set(() => { card.style.display = '' }, 0) })
    box.addEventListener('keydown', e => e.stopPropagation())
    document.body.appendChild(box)
  }

  // three quick taps inside the top-left corner
  let taps = []
  addEventListener('pointerdown', e => {
    if (paused || e.clientX > 72 || e.clientY > 72) return
    const t = now(); taps = [...taps.filter(x => t - x < 900), t]
    if (taps.length === 3) { taps = []; e.stopPropagation(); e.preventDefault(); pause() }
  }, true)
})()
