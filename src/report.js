// if the train can't start, say why on screen (a silent "Hold on." tells nobody anything)
const KEY = 'ride-step', missing = []
let step = '', box = null
const get = () => { try { return sessionStorage.getItem(KEY) } catch { return null } }
export const mark = s => { step = s; try { s ? sessionStorage.setItem(KEY, s) : sessionStorage.removeItem(KEY) } catch {} }
export const lost = name => missing.push(name)
export function report(why) {
  if (!box) {
    box = document.body.appendChild(document.createElement('div'))
    box.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:9;padding:12px 14px;background:#e8dcbc;color:#231a1b;font:13px/1.45 monospace;border:3px double #231a1b;white-space:pre-wrap;word-break:break-word;max-height:45vh;overflow:auto'
    box.onclick = () => { mark(''); try { sessionStorage.setItem('again', 1) } catch {} ; location.reload() }
  }
  box.textContent = `The train got stuck. Screenshot this for Aditya, then tap it to try again.\n\nstep: ${step || get() || '?'}\n${why}${missing.length ? '\nfiles that did not load: ' + missing.join(', ') : ''}`
}
// the page was thrown away half way (a phone running out of memory does this): say how far it got
export const crashed = () => { const s = get(); if (s) { step = s; report('the page restarted while loading'); mark('') } }
export function watch(canvas) {
  const slow = setTimeout(() => step && report('still loading after 45 seconds'), 45000)
  const bad = e => step && report(String(e.reason?.stack || e.error?.stack || e.reason || e.message).slice(0, 600))
  addEventListener('error', bad); addEventListener('unhandledrejection', bad)
  canvas.addEventListener('webglcontextlost', () => report('the graphics context was lost (out of memory)'))
  return () => { clearTimeout(slow); mark(''); box?.remove(); box = null }
}
