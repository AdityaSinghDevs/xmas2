// the tour's clock is the song. Web Audio so a stop can loop whole bars seamlessly; if audio fails, the clock still runs.
import { actx } from '../kit'
export function song(url) {
  const bytes = fetch(url).then(r => r.arrayBuffer())
  let buf, busy = false, src, gain, loopA = null, filter, vol, level = 1, at = 0, t0 = 0, base = 0, on = false
  const decode = async () => { // audio may only be unlocked later, so this is retried until there is a context
    const ac = actx(); if (!ac || busy) return
    busy = true
    const data = await bytes
    const dec = c => new Promise((ok, no) => c.decodeAudioData(data.slice(0), ok, no))
    buf = await dec(new OfflineAudioContext(2, 1, 32000)).catch(() => dec(ac)) // 32 kHz keeps the phone's memory down
  }
  const sound = (fade = .8) => { // (re)attach the sound at the clock's position
    const ac = actx(); if (!on || src || !buf || at >= buf.duration * 5) return
    src = ac.createBufferSource(); src.buffer = buf
    filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.Q.value = .5
    // thin, as from a horn, opening wide over the first seconds
    filter.frequency.setValueAtTime(at < 1 ? 700 : 18000, ac.currentTime); filter.frequency.exponentialRampToValueAtTime(18000, ac.currentTime + 7)
    gain = ac.createGain(); gain.gain.setValueAtTime(.001, ac.currentTime); gain.gain.linearRampToValueAtTime(1, ac.currentTime + fade); src.connect(filter).connect(gain).connect(vol ||= Object.assign(ac.createGain(), {})).connect(ac.destination)
    vol.gain.value = level
    src.loop = true
    src.start(0, at % buf.duration); src.stop(ac.currentTime + buf.duration * 5 - at); base = at; t0 = ac.currentTime
  }
  const load = () => decode().catch(e => console.warn('song', e))
  load()
  return {
    start(from = 0, fade = .8) { on = true; at = from; loopA = null; if (src) { const t = actx().currentTime; gain.gain.setValueAtTime(1, t); gain.gain.linearRampToValueAtTime(.001, t + fade); src.stop(t + fade + .05) } src = null; sound(fade) },
    // turn the whole song down or back up, gently
    level(v, secs = 1.5) { if (v === level) return; level = v; if (vol) { const t = actx().currentTime; vol.gain.cancelScheduledValues(t); vol.gain.setValueAtTime(vol.gain.value, t); vol.gain.linearRampToValueAtTime(v, t + secs) } },
    loop(yes) { // go round the same four bars until she walks on
      if (yes === (loopA !== null)) return
      const L = 4 * 2.461
      if (yes) { loopA = at; if (src) { const s = at % buf.duration; src.loopStart = s; src.loopEnd = Math.min(buf.duration, s + L) } }
      else { loopA = null; if (src) { src.loopStart = src.loopEnd = 0; base = at; t0 = actx().currentTime } }
    },
    tick(dt) { if (!busy) load(); if (!on) return; if (src && actx().state === 'running') at = base + actx().currentTime - t0; else { at += dt; if (!src) sound() } if (loopA !== null && at >= loopA + 4 * 2.461) { at -= 4 * 2.461; base -= 4 * 2.461 } },
    get at() { return at }, get on() { return on }, get audible() { return !!src },
  }
}
