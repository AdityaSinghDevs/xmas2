// Two bits of music of our own: the loop that plays from the whistle to the museum (public/sfx/ride.mp3,
// written by tools/make_music.py), and the swell that climbs with the train as Santa first flies over.
import { actx } from '../kit'

const LOOP = 41.739 // seconds; the file is the loop plus 1 s of its own start, so the seam is silent
export function rideTune(url = 'sfx/ride.mp3') {
  const bytes = fetch(url).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null)
  let buf, busy = false, src, gain, vol = .75, dead = false
  return {
    // call every frame while it should be heard; it starts itself once there is sound and the file is in
    play() {
      const ac = actx(); if (dead || src || !ac) return
      if (!buf) { if (!busy) { busy = true; bytes.then(d => d && new OfflineAudioContext(2, 1, 32000).decodeAudioData(d)).then(b => buf = b).catch(e => console.warn('ride tune', e)) } return }
      src = ac.createBufferSource(); src.buffer = buf; src.loop = true; src.loopStart = .5; src.loopEnd = .5 + LOOP
      gain = ac.createGain(); gain.gain.setValueAtTime(.001, ac.currentTime); gain.gain.linearRampToValueAtTime(vol, ac.currentTime + 2.5)
      src.connect(gain).connect(ac.destination); src.start(0, .5)
    },
    level(v) { if (v === vol) return; vol = v; if (gain) gain.gain.setTargetAtTime(v, actx().currentTime, .4) },
    stop(fade = 2) { if (dead) return; dead = true; if (!src) return; const t = actx().currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(.001, t + fade); src.stop(t + fade + .1) },
    get playing() { return !!src && !dead },
  }
}

// the chord the song is on, bar by bar (2.461 s each, read off the recording), so the swell is in tune with it
const BARS = 'G A A A Bm Bm E E A F#m A D Em Am A Dm D Em G A A Em Em G E A E Bm F# F#m E A E D A Em Em Em A D Dm Em G A A Em Em G E A Am Bm Bm A E A Am D A Em Em Am A D A G G D A Em Em G E A E E F# A C#m C#m'.split(' ')
const ROOT = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 }
const hz = m => 440 * 2 ** ((m - 69) / 12)
function chord(at) {
  const name = BARS[Math.floor(at / 2.461) % BARS.length], minor = name.endsWith('m'), r = 45 + (ROOT[minor ? name.slice(0, -1) : name] + 3) % 12
  return [r, r + 7, r + 12, r + 12 + (minor ? 3 : 4), r + 19, r + 24]
}

export function swell() {
  let ac, out, pad = [], padGain, low, bar = -1, timers = [], state = 0, noiseBuf
  const noise = (when, len, type, f, vol, q = .8, to) => {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = noiseBuf; s.loop = true
    b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, when); if (to) b.frequency.exponentialRampToValueAtTime(to, when + len)
    v.gain.setValueAtTime(to ? .001 : vol, when); if (to) v.gain.exponentialRampToValueAtTime(vol, when + len * .95); v.gain.exponentialRampToValueAtTime(.001, when + len + (to ? .5 : 0))
    s.connect(b).connect(v).connect(out); s.start(when, Math.random()); s.stop(when + len + .6)
  }
  const note = (f, when, len, vol, type = 'sine') => {
    const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.value = f
    v.gain.setValueAtTime(.001, when); v.gain.exponentialRampToValueAtTime(vol, when + .012); v.gain.exponentialRampToValueAtTime(.001, when + len)
    o.connect(v).connect(out); o.start(when); o.stop(when + len + .05)
  }
  return {
    // the climb begins: strings open up, drums and sleigh bells quicken
    start(songAt, secs = 6) {
      ac = actx(); if (!ac || state) return
      state = 1
      out = ac.createDynamicsCompressor(); out.threshold.value = -10; out.ratio.value = 8; out.connect(ac.destination)
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
      const t = ac.currentTime
      low = ac.createBiquadFilter(); low.type = 'lowpass'; low.frequency.setValueAtTime(300, t); low.frequency.exponentialRampToValueAtTime(5200, t + secs)
      padGain = ac.createGain(); padGain.gain.setValueAtTime(.001, t); padGain.gain.exponentialRampToValueAtTime(.085, t + secs)
      low.connect(padGain).connect(out)
      const c = chord(songAt); bar = Math.floor(songAt / 2.461)
      for (const m of c.slice(0, 5)) for (const det of [-7, 7]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = det; o.connect(low); o.start(); pad.push(o) }
      for (let x = 0, gap = .42; x < secs; x += gap, gap = Math.max(.085, gap * .93)) { const k = x / secs; note(hz(c[0] - 12), t + x, .32, .03 + .2 * k * k); noise(t + x + gap / 2, .09, 'highpass', 6500, .02 + .09 * k) }
      noise(t, secs, 'bandpass', 500, .16, 1.4, 7000)
    },
    tick(songAt) { // follow the song's chord while the strings hold
      if (state !== 1) return
      const b = Math.floor(songAt / 2.461); if (b === bar) return
      bar = b; const c = chord(songAt)
      pad.forEach((o, i) => o.frequency.setTargetAtTime(hz(c[Math.floor(i / 2)]), ac.currentTime, .12))
    },
    // the top of the climb: cymbal, the big drum, bells running up, then it all rings away
    crest(songAt) {
      if (state !== 1) return
      state = 2
      const t = ac.currentTime, c = chord(songAt)
      noise(t, 3.6, 'highpass', 4200, .3); note(hz(c[0] - 24), t, 1.8, .5); note(hz(c[0] - 12), t, 1.2, .25, 'triangle')
      ;[c[2], c[3], c[4], c[5], c[3] + 12, c[4] + 12, c[5] + 12].forEach((m, i) => { note(hz(m + 12), t + i * .075, 2.6, .09); note(hz(m + 24), t + i * .075, .8, .025) })
      ;[c[5] + 12, c[4] + 12, c[5] + 12].forEach((m, i) => note(hz(m + 12), t + 1.1 + i * .45, 1.8, .06))
      for (let i = 0; i < 16; i++) noise(t + .2 + i * .19, .1, 'highpass', 6800, .075 * (1 - i / 18))
      padGain.gain.cancelScheduledValues(t); padGain.gain.setValueAtTime(padGain.gain.value, t); padGain.gain.linearRampToValueAtTime(.13, t + .12); padGain.gain.exponentialRampToValueAtTime(.001, t + 6)
      pad.forEach(o => o.stop(t + 6.1))
    },
    stop() { if (state === 1) { const t = ac.currentTime; padGain.gain.cancelScheduledValues(t); padGain.gain.setTargetAtTime(.001, t, .3); pad.forEach(o => o.stop(t + 1.5)); state = 2 } },
  }
}
