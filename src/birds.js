// his two bird recordings (tools/mix_birds.py): a wing bed and a robin chorus that loop, and one phrase for her shoulder.
// They sit well under the song. Loudness: CONTROLS.birds in content.js.
import { actx } from './kit'
import { CONTROLS } from './content'

const WINGS = .28, CHORUS = .3, PEEP = .32
const files = {}, buffers = {}, beds = {}
const load = () => ['wings', 'chorus', 'peep'].forEach(n => files[n] ||= fetch(`sfx/${n}.mp3`).then(r => r.arrayBuffer())
  .then(d => new Promise((ok, no) => actx().decodeAudioData(d, ok, no))).then(b => { buffers[n] = b }).catch(e => console.warn('birds', e)))
function source(name, vol, loop) {
  const ac = actx(), s = ac.createBufferSource(), g = ac.createGain()
  s.buffer = buffers[name]; g.gain.value = vol; s.connect(g).connect(ac.destination)
  if (loop) { s.loop = true; s.loopStart = .25; s.loopEnd = s.buffer.duration - .25 }
  s.start(0, loop ? .25 : 0)
  return { g, to: 0 }
}
function bed(name, vol) {
  let b = beds[name]
  if (!b) { if (vol <= 0 || !buffers[name]) return; b = beds[name] = source(name, 0, true) }
  if (Math.abs(vol - b.to) < .004) return
  b.to = vol; b.g.gain.setTargetAtTime(vol, actx().currentTime, .45) // nothing starts or stops sharply
}
export const birds = {
  // wings and chorus, 0..1; call every frame
  set(wings, chorus) { if (!actx()) return; load(); const v = CONTROLS.birds.volume; bed('wings', wings * WINGS * v); bed('chorus', chorus * CHORUS * v) },
  peep() { if (actx() && buffers.peep) source('peep', PEEP * CONTROLS.birds.volume) },
}
// straight lines between [time, level] points
export const curve = (t, pts) => {
  if (t <= pts[0][0]) return pts[0][1]
  for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) { const [a, x] = pts[i - 1], [b, y] = pts[i]; return x + (y - x) * (t - a) / (b - a) }
  return pts[pts.length - 1][1]
}
