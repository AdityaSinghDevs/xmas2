import { view } from '../quality'
import { hand as writeOn } from '../hand'
import { afterwards, CARD_H } from './after'
import { flight as robinFlight } from './flight'
import { museum } from './museum'
// chapters: leap -> station (needle) -> ride legs and stops -> end -> finale. The song is the clock for all of it.
import { finaleFx, camPath, starfall, risingHearts } from './fx'
import { film, lens } from '../post'
import * as THREE from 'three'
import { RIDE, FINALE, NAME, SONG, WISH, CONTROLS, ENVELOPE, letterSides, FLIGHT_LINES, FLIGHT_HOLD, ROUTE_LINES, AFTER, PARADISE, FOREVER } from '../content'
import { mark } from '../report'
import { song as player } from './song'
import { F as FONT, sfx, buzz, wake, canvas, foil } from '../kit'
import { world, tex, radial } from './world'
import { SHOPS } from './shops'
import { rooms } from './rooms'
import { W2, K, START, TOWER } from './path'
import { townLife } from './life'
import { santa } from './santa'
import { clouds } from './clouds'
import { envelope } from './envelope'
import { santaPlay } from './santaplay'
import { rideTune, swell } from './music'
import { burst as fireworks } from './burst'
import { fetcher } from './fetch'
import { sendWish } from '../wishSend'
import { back, keep } from '../resume'
import { birds, curve } from '../birds'
import { tour } from './tour'
import { gathering } from './gather'
import { finish } from './finish'

const S = K / .34
const ease = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v) }
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

function words() {
  const css = document.createElement('style')
  css.textContent = `.w{-webkit-text-stroke:3px #0b0f1ecc;paint-order:stroke fill;position:fixed;left:6vw;right:6vw;text-align:center;pointer-events:none;color:#f8e8c2;text-shadow:0 2px 10px #000,0 0 26px #000;opacity:0;transform:translateY(12px);transition:opacity .7s,transform .7s}.w.on{opacity:1;transform:none}.shout{position:fixed;pointer-events:none;padding:7px 14px 8px;border-radius:16px;background:#f1e6c6;color:#231a1b;font:clamp(19px,5vw,26px)/1.2 ${FONT.note};box-shadow:0 0 0 3px #fbf5e2,0 8px 16px #000b;opacity:0;scale:.4;transition:opacity .3s,scale .45s cubic-bezier(.3,1.7,.5,1)}.shout.on{opacity:1;scale:1}.shout::after{content:'';position:absolute;left:44%;top:100%;border:8px solid transparent;border-top-color:#f1e6c6}
  .w.l.hand{top:auto;bottom:calc(env(safe-area-inset-bottom) + 14vh);font:clamp(23px,6.4vw,34px)/1.35 ${FONT.note};-webkit-text-stroke:0;text-shadow:0 1px 2px #000,0 0 3px #000,0 0 6px #000,0 0 14px #000,0 0 28px #000;background:radial-gradient(closest-side,#060814d9 30%,#06081400);padding:18px 0}
  .w.l.sign{top:auto;left:auto;right:5vw;max-width:76vw;bottom:calc(env(safe-area-inset-bottom) + 8vh);text-align:right;font-size:clamp(34px,9.4vw,58px);line-height:1.18;color:#ffe3a3;-webkit-text-stroke:5px #0b0f1ee6;text-shadow:0 3px 12px #000,0 0 30px #000,0 0 44px #000c}
  .t{top:calc(env(safe-area-inset-top) + 6vh);font:clamp(28px,8vw,54px)/1.15 ${FONT.note}}.l{top:calc(env(safe-area-inset-top) + 15vh);font:clamp(23px,6.4vw,33px)/1.3 ${FONT.note}}
  .p{top:calc(env(safe-area-inset-top) + 10vh);left:8vw;right:8vw;font:clamp(23px,6.4vw,35px)/1.38 ${FONT.note};transition-duration:1.4s}.p.small{font-size:clamp(18px,5vw,25px)}
  .w.h{bottom:calc(env(safe-area-inset-bottom) + 12vh);font:italic 500 clamp(19px,5.2vw,27px)/1.35 ${FONT.poem};-webkit-text-stroke:0;text-shadow:0 1px 3px #000,0 0 14px #000,0 0 28px #000c}.w.h.high{bottom:calc(env(safe-area-inset-bottom) + 36vh)}
  .g{left:50%;right:auto;bottom:calc(env(safe-area-inset-bottom) + 4vh);width:min(84vw,400px);box-sizing:border-box;padding:12px;background:#e8dcbc;color:#231a1b;text-shadow:none;border:3px double #231a1b;box-shadow:0 14px 34px #000b;-webkit-text-stroke:0;transform:translate(-50%,40px) rotate(-1.5deg);font:italic clamp(15px,4vw,21px)/1.35 ${FONT.body}}.g.on{transform:translate(-50%,0) rotate(-1.5deg)}@media (min-aspect-ratio:1/1){.g{left:80%;width:min(30vw,380px)}}.g b{display:block;font:400 24px ${FONT.mast};border-bottom:1px solid;margin-bottom:8px}`
  document.head.append(css)
  const el = c => { const d = document.body.appendChild(document.createElement('div')); d.className = 'w ' + c; return d }
  const nodes = { t: el('t'), l: el('l'), h: el('h'), g: el('g'), p: el('p') }
  return (k, s = '') => { const n = nodes[k]; if (n.dataset.s === s) return; n.dataset.s = s; n.classList.remove('on'); if (s) setTimeout(() => { if (n.dataset.s !== s) return; const own = s === FINALE.all || s === FINALE.his; n.classList.remove('hand', 'gold', 'on', 'sign'); n.classList.toggle('sign', s === FINALE.name); if (k === 'g') n.innerHTML = s; else if (own) writeOn(n, s, { gold: s === FINALE.his, step: 40 }); else n.textContent = s; n.classList.add('on') }, n.textContent ? 350 : 30) }
}

export async function startRide(renderer) {
  const shot = film(renderer), LAMP = [.78, .92] // where the night's light falls from on screen
  const Q = new URLSearchParams(location.search)
  try { sendWish(localStorage.getItem('wish')) } catch {} // already sent when she tied it on; this catches a failed send
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#0b1020'); scene.fog = new THREE.Fog('#141d33', 14, 55)
  const camera = new THREE.PerspectiveCamera(62, 1, .1, 1500)
  if (import.meta.env.DEV) window.__scene = [scene, camera]
  mark('3 streets')
  const w = await world(scene, SHOPS), say = words()
  mark('4 shops')
  const shops = await rooms(scene, w)
  const el = renderer.domElement
  const resize = () => { renderer.setSize(innerWidth, innerHeight); dispatchEvent(new Event('fxsize')); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 62 : 50; camera.updateProjectionMatrix() }
  addEventListener('resize', resize); resize()

  const song = player('war-is-over.mp3')
  sfx.hush()

  // paper dolls on the platforms. Him, with his lantern, is already waiting at the next one (he never has to
  // out-walk a train); she steps down at each stop. Both move on a 12 fps clock.
  const lampGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('255,190,90'), blending: THREE.AdditiveBlending, depthWrite: false })); lampGlow.scale.setScalar(1.5)
  scene.add(lampGlow)
  const beckon = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('255,205,120'), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, opacity: 0 }))
  beckon.visible = false; scene.add(beckon)
  let waiting = 0, rise = 0, glint = 0
  const walk = [1, 2, 3].map(n => tex(w.art['lantern_' + n]))
  const people = {}
  function footGap(d) { // share of the drawing that is empty below the feet
    const c = document.createElement('canvas'); c.width = 64; c.height = 256
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(d, 0, 0, 64, 256)
    const a = g.getImageData(0, 0, 64, 256).data
    for (let i = a.length - 1; i > 0; i -= 4) if (a[i] > 128) return (255 - ((i >> 2) / 64 | 0)) / 256
    return 0
  }
  function person(who, spot, t) {
    let m = people[who]
    if (!m) {
      const d = who === 'him' ? w.art.lantern_1 : w.doll(who); if (!d) return null
      const h = who === 'him' ? 1.85 : 2
      const geo = new THREE.PlaneGeometry(h * d.width / d.height, h); geo.translate(0, h / 2 - footGap(d) * h, 0) // feet on the ground, not the art's margin
      m = people[who] = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex(d), alphaTest: .4, side: THREE.DoubleSide })); scene.add(m)
    }
    m.visible = !!spot; if (!spot) return m
    m.position.copy(spot)
    m.rotation.set(0, w.facing(spot.x, spot.z, camera.position.x, camera.position.z), Math.sin(Math.floor(t * 12) / 12 * 2.2 + (who === 'him' ? 0 : 2)) * .035)
    return m
  }
  const hisSpot = V(), herSpot = V(), herLast = V(), herAt = V(), aside = V()
  let herIn = 0, herT = 0 // 0: off to the side, 1: at her spot
  if (import.meta.env.DEV) window.__dolls = () => ({ dist, ...Object.fromEntries(Object.entries(people).map(([k, m]) => [k, [m.visible, m.position.toArray().map(v => +v.toFixed(1))]])), cam: camera.position.toArray().map(v => +v.toFixed(1)) })
  function platformLife(t) {
    // him: turns up here and there beside the line, never by a shop. He moves on only once well behind her.
    const s = w.stops[next], stopped = phase === 'stop'
    const d = haunts.find(h => h.d > dist - 4)
    const stroll = d ? Math.max(0, Math.min(5, (dist - d.d + 18) * .3)) : 0
    if (d) w.at(d.d + stroll, d.side * 2.3, hisSpot)
    // at a stop the two of them stand either side of her view of the door
    const by = (turn, reach, out) => { const e = w.at(stop.d, 0, mid), a = Math.atan2(stop.pos.x - e.x, stop.pos.z - e.z), t = w.at(stop.d + 4, 0, out), sign = Math.sin(a - Math.atan2(t.x - e.x, t.z - e.z)) < 0 ? -1 : 1; return out.set(e.x + Math.sin(a + sign * turn) * reach, 0, e.z + Math.cos(a + sign * turn) * reach) }
    if (stopped) { by(.12, 6.8, herSpot) }
    const him = person('him', phase === 'leap' || phase === 'finale' || stopped || !d ? null : hisSpot, t)
    lampGlow.visible = !!him?.visible
    if (lampGlow.visible) { // 12 fps walk while he strolls ahead: step, pass, step, pass
      const moving = stroll > .05 && stroll < 4.95 && speed > .2, a = him.rotation.y
      him.material.map = walk[moving ? [1, 0, 2, 0][Math.floor(t * 5) % 4] : 0]
      lampGlow.position.copy(hisSpot); lampGlow.position.x += Math.cos(a) * .23; lampGlow.position.z -= Math.sin(a) * .23; lampGlow.position.y += .65
      lampGlow.material.opacity = .45 + .15 * Math.sin(t * 7)
    }
    // her: on the station platform before leaving, then down at each stop
    if (!stopped) w.at(START + 11, 1.9, herSpot)
    // she walks in from the side and out again, in steps on the 12 fps clock; at a shop she goes in by the door
    const dt = Math.min(.1, Math.max(0, t - herT)); herT = t
    const here = stopped || (dist < START + 7 && next === 0 && phase !== 'finale')
    if (here) herLast.copy(herSpot)
    if ((phase === 'leap' && clock < 2) || phase === 'finale' || phase === 'museum' || visit > .2) herIn = 0 // she walks in during the leap, before the train moves
    else herIn = visit > 0 ? 1 : Math.max(0, Math.min(1, herIn + (here ? dt : -dt) / 1.5))
    const q = Math.floor(herIn * 18) / 18, walking = (herIn > 0 && herIn < 1) || (visit > 0 && visit <= .2)
    aside.setFromMatrixColumn(camera.matrixWorld, 0).setY(0).normalize()
    const hand = herAt.copy(herLast).sub(camera.position).dot(aside) < 0 ? -1 : 1
    herAt.copy(herLast).addScaledVector(aside, hand * (1 - q) * 3.4)
    if (room && visit > 0) herAt.lerp(aside.copy(room.seat).setY(0), Math.min(1, visit * 5)) // the foot of the doorway
    const her = person('her', visit <= .2 && (visit > 0 || herIn > 0) ? herAt : null, t)
    if (her && walking) { const step = (visit > 0 ? visit * 40 : q * 14); her.position.y += Math.abs(Math.sin(step)) * .08; her.rotation.z = Math.sin(step) * .07 }
    else if (her) her.rotation.z *= .3
  }

  const steam = Array.from({ length: 10 }, (_, i) => ({ s: w.sprite('steam_' + (1 + i % 5), 1, 0), age: 9 }))
  let puffs = 0
  const puff = (p, size = 1) => { const s = steam[puffs++ % steam.length]; s.age = 0; s.size = size; s.s.position.copy(p) }

  let told_ = 0
  let bell = 0, bells = 0, phase = 'leap', clock = 0, dist = START, speed = 0, hold = false, stop = null, stopT = 0, taken = 0, lean = 0, inside = 0, next = 0, chuff = 0, hinted = 0, visit = 0, leaving = false, room = null, waited = 0, rub = 0, lean2 = 0
  const mid = V(), head = V(), look = V(), eye = V(), aim = V(), mouse = V()
  w.at(START, 0, eye); w.at(START + 9, 0, head); head.sub(eye).normalize()
  if (+Q.get('ride')) { dist = +Q.get('ride') * w.length; phase = 'ride'; clock = 9; next = w.stops.filter(s => s.d < dist).length; w.at(dist + 7, 0, head).sub(w.at(dist)).normalize() }

  const hall = museum(scene, (d, off) => w.at(d, off, V()), START + (w.length - START) * CONTROLS.museum.at, () => { song.start(0); sfx.crack(); buzz(30); say('h', '') })
  for (const c of w.cards) for (let d = hall.d0 - 12; d <= hall.end; d += 2) if (Math.hypot(c.x - w.at(d, 0, mid).x, c.z - mid.z) < 4.5) { c.gone = true; c.group.visible = false; break }
  // the townsfolk: not at the shops or in the museum
  mark('5 townsfolk')
  const folk = await townLife(scene, w, { avoid: [[hall.d0 - 8, hall.end + 6], ...w.stops.map(s => [s.d - 9, s.d + 13])], hint: k => say('h', k ? RIDE.plug : '') })
  mark('6 last pieces')
  // him: random spots between their scenes
  const haunts = []
  for (let d = START + 24; d < w.length - 20; d += 210 + Math.random() * 70) if (w.stops.every(s => Math.abs(s.d - d) > 30) && (d < hall.d0 - 8 || d > hall.end + 8)) {
    let at = d, near = folk.scenes.find(s => Math.abs(s.d - at) < 9)
    if (near?.kind === 'elves') near = folk.scenes.find(s => Math.abs(s.d - (at = near.d + 13)) < 9)
    haunts.push({ d: at, side: near ? -near.side : Math.random() < .5 ? -1 : 1 })
  }
  let step = 0, greeted = false
  const love = risingHearts(scene), mid2 = V()
  let gather
  let A = 0, round = 0
  const more = afterwards({ picture: () => postcard(), card, paint })
  if (import.meta.env.DEV) window.__postcard = () => postcard()
  const letter = envelope({ duck: (v, s) => song.level(v, s) })
  const talk = clouds(w, folk.scenes, haunts)
  // Santa crosses the sky now and then. He is placed against the screen, so the narrow phone always catches him.
  const sleigh = santa(scene), sf = V(), sr = V(), su = V(), sp = V(), sd = V()
  let flight = 1, wait = CONTROLS.santa.first, turn = 0, act = 'pass'
  const play = santaPlay(scene, w, sleigh.him)
  // u 0..1: left to right, `far` away, `high` up the screen (tangent of the angle)
  function cross(u, far, high, t, big = Math.min(1, far / 46)) {
    camera.getWorldDirection(sf); sr.setFromMatrixColumn(camera.matrixWorld, 0); su.setFromMatrixColumn(camera.matrixWorld, 1)
    const span = far * (camera.aspect < 1 ? .52 : 1.15), swoop = Math.sin(u * Math.PI), d = far - swoop * far * .16
    sp.copy(camera.position).addScaledVector(sf, d).addScaledVector(sr, (u - .5) * 2 * span).addScaledVector(su, d * (high + Math.sin(u * 6.283) * .035))
    sd.set(0, 0, 0).addScaledVector(sr, 2 * span).addScaledVector(su, d * .22 * Math.cos(u * 6.283)).addScaledVector(sf, -Math.cos(u * Math.PI) * far * .5)
    sleigh.place(sp, sd.normalize(), big, t)
  }
  // 14: he is first seen as the train climbs over its own line, with the music coming up to meet him
  const climb = w.bridges.map(b => b.over).sort((a, b) => a - b).find(d => d - 17 > hall.end + 40), tune = rideTune(), rise_ = swell()
  let climbed = 0, soar = 0
  const climbing = () => {
    if (!climb || climbed > 1 || phase !== 'ride') return
    if (!climbed && dist > climb - 38 && dist < climb - 14) { climbed = 1; rise_.start(song.at); song.level(.6, 4) }
    if (climbed !== 1) return
    rise_.tick(song.at)
    if (turn === 0 && flight >= 1 && dist >= climb - 18) { turn = 1; act = 'climb'; flight = 0; wait = CONTROLS.santa.every; [0, 1, 2, 3, 4, 5].forEach(i => setTimeout(() => sfx.jingle(i * 2), i * 230)) }
    if (dist >= climb - 1.5) { climbed = 2; rise_.crest(song.at); song.level(1.3, .5); buzz([30, 70, 60]); setTimeout(() => song.level(1, 3), 4200) }
  }
  if (import.meta.env.DEV) window.__climb = () => ({ tune: tune.playing, climb, climbed, turn, flight: +flight.toFixed(2), dist })
  function sky(dt, t) {
    const T = phase === 'finale' ? lastT : 0
    if (import.meta.env.DEV && Q.has('santa')) return cross(+Q.get('santa'), 56, .25, t, camera.aspect < 1 ? 1.2 : 1.7)
    if (import.meta.env.DEV && Q.has('gifts')) { const u = +Q.get('gifts'); cross(u, 30, .31, t); return play.gifts(u, sleigh.group, t) }
    if (phase === 'finale') {
      play.stopChimney()
      if (T > 174 && T < 194) { cross((T - 174) / 20, 62, .3, t); return play.gifts((T - 174) / 20, sleigh.group, t) }
      play.gifts(9); return sleigh.hide()
    }
    if (phase === 'museum') flight = 1
    if (import.meta.env.DEV && Q.has('chimney')) { if (!play.busy()) play.startChimney(dist + 14); return play.chimney(+Q.get('chimney'), t) }
    if (act === 'chimney' && flight < 1) { flight += dt / CONTROLS.santa.chimney; play.chimney(Math.min(1, flight), t); return sleigh.hide() }
    if (phase === 'leap' || phase === 'museum' || inside > .3 || (phase !== 'ride' && flight >= 1)) return sleigh.hide()
    if (flight >= 1 && !(turn === 0 && climb && dist < climb) && (wait -= dt) <= 0 && hall.done && phase === 'ride' && !talk.talking) {
      act = turn === 0 ? 'pass' : turn % 2 ? 'chimney' : 'gifts'
      // a chimney needs open line ahead: no shop for him to stand in front of
      if (act === 'chimney' && !(w.stops.every(s => Math.abs(s.d - dist - 20) > 18) && folk.scenes.every(s => Math.abs(s.d - dist - 17) > 7) && play.startChimney(dist + 20))) act = 'gifts'
      turn++; flight = 0; wait = CONTROLS.santa.every; [0, 1, 2, 3, 4, 5].forEach(i => setTimeout(() => sfx.jingle(i * 2), i * 230))
    }
    if (flight >= 1) { if (act === 'climb') act = 'pass'; play.gifts(9); return sleigh.hide() }
    const first = act === 'climb' // the first time: in from off screen, right across, near the middle as the engine tops the hill
    flight += dt / (CONTROLS.santa.flyPast * (first ? .75 : 1)); cross(Math.min(1, flight), act === 'gifts' ? 30 : first ? 56 : 46, first ? .25 : .31, t, first ? (camera.aspect < 1 ? 1.2 : 1.7) : undefined); play.gifts(act === 'gifts' ? Math.min(1, flight) : 9, sleigh.group, t)
  }
  // finale state
  let shouts = null, tree, couple = [], fx, stars, F = 0, T = 0, rate = 0, burstAt = 0, tapped = 0, lastT = 0, begin = SONG.peak, from, closed = false, flocks, cards, fu = -1, fuHold = null, waitTap = 0, turned = false, ending, waitMatch = 0, heartDone = false
  function prepare() {
    if (tree) return
    tree = w.tree()
    for (const [who, x] of [['her', -1.5], ['him', 1.5]]) {
      const d = w.doll(who); if (!d) continue
      const m = new THREE.Mesh(new THREE.PlaneGeometry(4.6 * d.width / d.height, 4.6), new THREE.MeshBasicMaterial({ map: tex(d), alphaTest: .4, side: THREE.DoubleSide })); m.visible = false; m.userData.x = x * .83; scene.add(m); couple.push(m)
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3), new THREE.MeshBasicMaterial({ map: radial('255,180,90'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .55 })); pool.rotation.x = -Math.PI / 2; pool.position.y = -2.27; m.add(pool)
    }
    cards = tour(scene, w); ending = finish(scene, w); gather = gathering(scene, w, folk, renderer, sleigh.him)
    flocks = fetcher(scene, { ...w, start: START, hallAt: START + (w.length - START) * CONTROLS.museum.at, tower: TOWER }, sfx, cards)
    stars = starfall(scene, w.dot, tex(w.copy(w.art.goldleaf_1, 64, 64))); fx = finaleFx(renderer, scene, camera, shot, new THREE.Vector3(w.dot.x, 14, w.dot.z))
  }

  // the line ends here; her tap starts the robin flight (takeOff), which leads into the finale
  let endT = 0
  function arrive() { phase = 'end'; endT = 0; say('t', RIDE.arrive); say('l', ''); say('h', '') }
  function finale(start) {
    phase = 'finale'; begin = start; say('t', ''); say('h', ''); say('l', '')
    // where the camera is now, so the finale can ease out of the ride with no cut
    from = { pos: camera.position.clone(), q: camera.quaternion.clone() }
    prepare()
  }

  // one GIF frame: the camera goes right round her tree, the two of them staying in front of it, then all is put back
  function orbit(draw) {
    const a = more.loop * Math.PI * 2, C = CONTROLS.gif, cx = w.dot.x, cz = w.dot.z + 4
    const was = [camera, ...couple].map(o => [o, o.position.clone(), o.quaternion.clone()])
    camera.position.set(cx + Math.sin(a) * C.radius, C.height, cz + Math.cos(a) * C.radius); camera.lookAt(cx, 5, cz)
    couple.forEach(m => { const side = Math.sign(m.userData.x) * 2.4; m.position.set(cx + Math.sin(a) * 11 + Math.cos(a) * side, 3.4, cz + Math.cos(a) * 11 - Math.sin(a) * side); m.scale.setScalar(1.5); m.rotation.y = Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z) })
    const back = gather?.face(a), seen_ = couple.map(m => m.visible), heart = scene.getObjectByName('match-heart'), beat = heart?.visible
    couple.forEach(m => m.visible = true); if (heart) heart.visible = false // the big heart would sweep across the lens
    const was_f = lens.focus, was_d = lens.dof; lens.aside = true; lens.focus = C.radius; lens.dof = 0; lens.subject = null // all of it sharp
    draw(); more.grab(renderer.domElement)
    lens.aside = false; lens.focus = was_f; lens.dof = was_d
    for (const [o, p, q] of was) { o.position.copy(p); o.quaternion.copy(q) }
    back?.(); couple.forEach((m, i) => { m.visible = seen_[i]; m.scale.setScalar(1) }); if (heart) heart.visible = beat
  }

  function postcard() {
    shot(scene, camera, LAMP)
    const c = canvas(1080, CARD_H), g = c.getContext('2d')
    // the scene first, straight away, while the picture is still there to copy
    paint(g, renderer.domElement)
        card().then(top => { g.drawImage(top, 0, 0); c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'for-alice.png'; a.click() }) })
  }
  // the ground of the keepsake: dark card, the scene in its window. Saved picture and GIF share it.
  function paint(g, src) {
    g.fillStyle = '#15121a'; g.fillRect(0, 0, 1080, CARD_H)
    const k = Math.max(960 / src.width, 1200 / src.height); g.save(); g.beginPath(); g.rect(60, 60, 960, 1200); g.clip(); g.drawImage(src, 540 - src.width * k / 2, 660 - src.height * k / 2, src.width * k, src.height * k); g.restore()
  }
  // what lies over the scene: both sides of his letter, the photo, the end lines
  async function card() {
    const c = canvas(1080, CARD_H), g = c.getContext('2d'), W = 1080, H = CARD_H
    // the final lines, in their own band under the scene (words: content.js)
    const rows = [...AFTER.notes.map(t => [t, 58, 'Cookie']), ...(PARADISE ? [[PARADISE + ' ♥', 66, 'Cookie', 14]] : []), ...FOREVER.map((t, i) => [t, 40, 'Cookie', i ? 0 : 24])]
     await Promise.all([document.fonts.load('58px Cookie')]).catch(() => {})
    const need = rows.reduce((n, [, size, , gap = 0]) => n + size * 1.12 + gap, 0), fit = Math.min(1, 440 / need)
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f8e8c2'
    let y = 1278 + (440 - need * fit) / 2
    for (const [text, size, font, gap = 0] of rows) { y += (gap + size * .56) * fit; g.font = `${size * fit}px ${font}`; g.fillText(text, W / 2, y, W - 90); y += size * .56 * fit }
    const sheet = (lines, x, y, w, h, turn) => { // one side of his letter, the writing sized to fit its page
      g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(turn); g.translate(-w / 2, -h / 2)
      g.shadowColor = '#000c'; g.shadowBlur = 28; g.shadowOffsetY = 12; g.fillStyle = '#ecdfbc'; g.fillRect(0, 0, w, h); g.shadowColor = 'transparent'
      let size = 40, rows
      do { size--; g.font = `600 ${size}px ${FONT.letter}`; rows = []
        for (const line of lines) { let l = ''; for (const word of line.split(' ')) { const n = l ? l + ' ' + word : word; if (l && g.measureText(n).width > w - 48) { rows.push(l); l = word } else l = n } rows.push(l, '') }
      } while (size > 13 && rows.reduce((n, r) => n + (r ? 1.25 : .5), 0) * size > h - 40)
      g.fillStyle = '#231a1b'; g.textAlign = 'left'; g.textBaseline = 'top'; let at = 24
      for (const row of rows) { if (row) g.fillText(row, 24, at); at += size * (row ? 1.25 : .5) }
      g.restore()
    }
    sheet(letterSides()[0], 45, 1730, 480, 392, -.012)
    sheet(letterSides()[1], 555, 1730, 480, 392, .012)
    g.strokeStyle = foil(g, 0, 0, W, H); g.lineWidth = 8; g.strokeRect(20, 20, W - 40, H - 40)
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = foil(g, 360, 2124, 1040, 2344)
    g.font = '76px Cookie'; g.fillText(ENVELOPE.midnight, 710, 2204, 660); g.font = '96px Cookie'; g.fillText(NAME, 710, 2286); g.font = `italic 32px ${FONT.body}`; g.fillText(FINALE.postcard, 710, 2336, 660)
    const photo = new Image(); photo.src = 'art/us_1.webp'
    try { await photo.decode(); g.save(); g.translate(205, 2239); g.rotate(-.04); g.fillStyle = '#e8dcbc'; g.fillRect(-148, -105, 296, 210)
      const p = Math.max(276 / photo.width, 190 / photo.height); g.beginPath(); g.rect(-138, -95, 276, 190); g.clip(); g.drawImage(photo, -photo.width * p / 2, -photo.height * p / 2, photo.width * p, photo.height * p); g.restore() } catch {}
    return c
  }

  el.onpointerdown = e => {
    wake(); hold = true
    if (mute) { mute = false; song.start(SONG.surge); song.level(1, .3) }
    if (flying) return flightTap()
    if (phase === 'end') { if (endT > 2) takeOff(); return }
    if (phase === 'museum') return hall.tap()
    if (phase === 'stop') {
      rub = 0
      if (!taken) { if (stopT > 1) take() } else if (!leaving) { if (room.done && room.age > 1.6) depart(); else if (visit > .85 && room.next()) told() }
      return
    }
    if (phase === 'ride' && !talk.tap() && e.clientY > innerHeight * .2) folk.tap(dist)
    if (phase === 'ride' && e.clientY < innerHeight * .2) { sfx.whistle(); buzz(40); puff(w.at(dist + 5, 1.2).setY(2.4), 2) }
    if (phase === 'finale') { if (!burstAt && waitTap > 6.4) unwind(); else if (!tapped && lastT > 146 && lastT < 160) blaze() }
  }
  el.onpointermove = e => {
    if (hold && phase === 'ride' && Math.abs(e.movementX) > 6) folk.wipe()
    mouse.set(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5, 0)
    if (hold && phase === 'stop' && room && visit > .85 && (rub += Math.abs(e.movementX) + Math.abs(e.movementY)) > 220) { rub = 0; if (room.next()) told() } // shaking works too
  }
  el.onpointerup = el.onpointercancel = () => { hold = false }
  const unwind = () => { burstAt = T; fu = 0; flocks.start(camera, tree); sfx.chime(); sfx.jingle(2); buzz([40, 40, 80]) }
  const blaze = () => { tapped = lastT || 1; sfx.crack(); sfx.chime(); buzz([30, 60, 30, 60, 120]) }
  function take() {
    taken = stopT; room = shops[next]; leaving = false; waited = 0; sfx.chime(); buzz([20, 40, 40]); say('t', ''); say('l', ''); say('h', '')
  }
  const told = () => { waited = 0; say('l', room.words.lines[room.step]); say('h', room.done ? RIDE.on : (room.step === 3 && room.words.sip) || room.words.hint) }
  function depart() { leaving = true; say('l', ''); say('h', '') }
  function leave() { phase = 'ride'; next++; say('t', ''); say('l', ''); say('h', ''); sfx.whistle() }

  // dev: ?ride=0..1, ?finale=seconds after the peak
  if (Q.has('shop')) { next = +Q.get('shop'); dist = w.stops[next].d - 2; phase = 'ride'; clock = 9; hall.skip(); song.start(SONG.depart); w.at(dist + 7, 0, head).sub(w.at(dist)).normalize() }
  // dev: ?museum starts as the train comes out of the hall, with the song about where it would be
  if (Q.has('museum')) { dist = hall.end; hall.skip(); phase = 'ride'; clock = 9; speed = .75; next = w.stops.filter(x => x.d < dist).length; song.start(SONG.depart + dist / w.length * (SONG.peak - SONG.depart)); w.at(dist + 7, 0, head).sub(w.at(dist)).normalize() }
  // dev preview of finale act 1: ?flight (add &at=seconds to hold a moment)
  // finale act 1, the robin flight. flying: it has the camera; the finale that follows keeps what it lit
  let act1, t0, asked = false, snowAt = 0, loud = false, flying = false, off = 0, was = null
  // the flight is heavy to build (stars, window lights, shaders), so it is made hidden while the train stands
  // at the end of the line, and only shown at her tap
  let ready = null
  function buildFlight() {
    if (ready) return
    const had = new Map(); scene.traverse(o => had.set(o, o.visible))
    hall.skip(); prepare(); act1 = robinFlight(scene, w, hall, camera, folk); tree.group.visible = false
    show0 = fireworks(scene, w.dot, V(w.dot.x, 21, w.dot.z))
    const show = []; scene.traverse(o => { if (!had.has(o) && had.has(o.parent)) show.push([o, o.visible]) })
    for (const [o, v] of had) if (o.visible !== v) o.visible = v
    for (const [o] of show) o.visible = false
    // hand the graphics chip its shaders and pictures now, not on the first frame of the flight
    renderer.compile(scene, camera)
    for (const [o] of show) o.traverse(x => { if (x.material?.map) renderer.initTexture(x.material.map) })
    fx.render(0, 0); shot(scene, camera, LAMP)
    ready = show
  }
  function startFlight() {
    buildFlight(); for (const [o, v] of ready) o.visible = v
    flying = true; t0 = undefined
    tree.group.visible = false; say('t', ''); say('l', ''); say('h', ''); w.horizon.visible = true; letter.hide?.()
  }
  // her tap in the hush (or the wait running out): a slow fade to just before the mark, so the song can climb into it
  const toMark = () => { if (!act1.tap()) return false; loud = true; say('h', ''); tapAt = 0; w.city.burst(w.dot, .25); sfx.chime(); buzz([30, 80, 30]); song.start(SONG.surge - SONG.lead, SONG.fade); song.level(1, SONG.fade + 1); return true }
  const flightTap = () => { if (toMark() || loud || !(Q.has('flight') || Q.has('finale'))) return; t0 = undefined; song.start(SONG.peak + skip); song.level(1, .3) } // the dev previews restart, with music
  let show0, tapAt = -1, surged = -1, spin = 0, land = null, rush = 0, zt = 0, sway = 0, rushTo = 0, swayTo = 0
  // on the beat: the boughs start, and the finale carries on from there
  function toTree() {
    flying = false; say('p', ''); birds.set(0, 0)
    was = { near: scene.fog.near, far: scene.fog.far, night: w.night.material.opacity }
    w.city.burst(w.dot, 1.3); sfx.chime(); sfx.jingle(4); buzz([40, 40, 120]); surged = 0; glint = 1
    finale(SONG.surge); T = 24; rate = CONTROLS.finale.speed // past its own opening: the flight has already done the gathering
    const a = Math.atan2(camera.position.x - w.dot.x, camera.position.z - w.dot.z) - camPath(T)[0]
    off = Math.atan2(Math.sin(a), Math.cos(a)) // the circle starts where her camera already is
  }
  // dev: ?finale opens where the robin's flight ends, the glitter still forming the tree (?finale=seconds after that)
  let skip = 0
  // dev: ?parchments opens on the whole tree just before the robins leave (tap for music)
  // dev: ?letter opens just before the envelope
  // dev: ?gather opens on the way down from her name, just before the town gathers (tap for music)
  let jump = Q.has('parchments') || Q.has('gather') || Q.has('letter') || !!back, mute = jump
  if (jump) startFlight()
  if (Q.has('flight') || Q.has('finale')) { startFlight(); if (Q.has('finale')) { skip = act1.END + (+Q.get('finale') || 0); song.start(SONG.peak + skip) } }
  // the line has ended: one unbroken move off the platform to the robin, the lights changing on the way
  const RISE = 9, HOLD = 6 // seconds the camera takes, and how long the bird waits for it
  let lift = null
  function takeOff() {
    lift = { pos: camera.position.clone(), q: camera.quaternion.clone(), tidied: false,
      sky: { pos: w.sky.position.clone(), q: w.sky.quaternion.clone(), scale: w.sky.scale.clone() } }
    phase = 'flight'; startFlight()
    song.start(SONG.peak - HOLD, 2); song.level(1, 2) // the bird lifts on the beat the flight was timed to
  }
  // what belongs to the platform goes once it is out of sight
  function tidy() {
    lift.tidied = true; sleigh.hide(); play.gifts(9); lampGlow.visible = false
    Object.values(people).forEach(m => m.visible = false); steam.forEach(x => x.s.visible = false)
  }
  const flyFrame = (time, rise = 1) => {
    const r = Math.min(1, rise), smooth = x => x * x * x * (x * (x * 6 - 15) + 10)
    act1.update(time, lift ? smooth(Math.min(1, r / .75)) : 1); const p = camera.position, S = act1.STILL
    stars.update(performance.now() / 1000, 1, camera, renderer.domElement.height)
    if (rise < 1) { // one move from where the train stopped to the flight, up and over the roofs
      if (rise > .35 && !lift.tidied) tidy()
      const k = smooth(r), to = camera.quaternion.clone()
      camera.position.lerpVectors(lift.pos, camera.position.clone(), k); camera.position.y += Math.sin(k * Math.PI) * 28
      camera.quaternion.slerpQuaternions(lift.q, to, k)
    }
    if (!loud) birds.set(0, curve(time, [[1, 0], [5, .4], [act1.END, .4], [act1.END + 6, 0]]) * (act1.bells(time) ? .3 : 1))
    snowAt = time < S ? time : S + 2 * (1 - Math.exp((S - time) / 2)) // in the hush the snow hangs where it is
    // the music stays up under the bell, and goes low only in the hush, until her tap
    if (!loud) song.level(time > S ? .2 : 1, time > S ? 3.5 : 1)
    if (!loud && time > S + 4.5 + SONG.wait) toMark()
    const line = !loud && time < S && FLIGHT_LINES.find(l => { const a = l.at === 'bell' ? act1.cues.T : l.at === 'moon' ? act1.cues.MOON - 2 : l.at * act1.END; return time >= a && time < a + FLIGHT_HOLD })
    say('p', line ? line.text : '', line?.small)
    const ask = time > S + 4.5 && !loud; if (ask !== asked) say('h', (asked = ask) ? RIDE.hush : '')
    // of the ride's backdrop only the soft haze is kept, to melt the hard edge where snow meets sky (its skyline would rise and sink mid-town)
    w.horizon.visible = true; w.horizon.position.copy(p); w.horizon.children.forEach((c, i) => c.visible = i === 0 || rise < 1)
    if (lift) w.horizon.children.forEach((c, i) => { if (i) c.traverse(o => { if (o.material) { o.material.transparent = true; o.material.opacity = Math.max(0, 1 - r * 2) } }) })
    for (const f of w.flakes) { f.s.visible = true; f.s.position.set(p.x + ((f.x - p.x) % 14 + 14) % 14 - 7, ((f.y - snowAt * .35) % 7 + 7) % 7 + p.y - 3, p.z + ((f.z - p.z) % 16 + 16) % 16 - 8); f.s.visible = f.s.position.distanceTo(p) > 5 }
    const d = 90, hh = 2 * d * Math.tan(camera.fov * Math.PI / 360), k = Math.max(hh * camera.aspect / w.art.sky.width, hh / w.art.sky.height) * 1.25, aim = V()
    camera.getWorldDirection(aim); w.sky.quaternion.copy(camera.quaternion); w.sky.rotateZ(-act1.roll); w.sky.scale.set(w.art.sky.width * k * 1.2, w.art.sky.height * k * 1.2, 1)
    w.sky.position.copy(p).addScaledVector(aim, d); w.sky.position.y += 4; w.sky.visible = aim.y > -.45
    if (rise < 1) { // the painted sky glides from where the ride had it
      const k = smooth(r), a = lift.sky
      w.sky.position.lerpVectors(a.pos, w.sky.position.clone(), k); w.sky.quaternion.slerpQuaternions(a.q, w.sky.quaternion.clone(), k); w.sky.scale.lerpVectors(a.scale, w.sky.scale.clone(), k); w.sky.visible = true
    }
    lens.move = time > S ? .3 : .8; lens.dolly = time > S ? 1 : 0 // the hush: hold, and creep in on the star
    lens.dolls = []
    lens.subject = act1.subject; lens.focus = lens.subject ? camera.position.distanceTo(lens.subject) : 30; lens.dof = .8; lens.fog = .55 * (lift ? smooth(r) : 1)
    fx.render(lift ? smooth(r) : 1, time, .16)
  }
  if (import.meta.env.DEV) window.__cut = () => { flyFrame(act1.STILL + 9); const a = renderer.domElement.toDataURL('image/jpeg', .85); toTree(); return a } // the last flight frame, then into the burst
  if (import.meta.env.DEV) window.__gif = () => { T = 232; closed = true; more.update() } // the keepsake buttons at once
  if (import.meta.env.DEV) window.__fetch = u => { if (fu < 0) unwind(); fuHold = u }
  if (import.meta.env.DEV) window.__s4 = () => ({ fu, T, burstAt, tapped, u: cards?.running ? cards.u : null, end: cards?.end, stops: cards?.stops.map(x => x.in), pos: camera.position.toArray(), q: camera.quaternion.toArray(), fov: camera.fov })
  if (import.meta.env.DEV) window.__finale = (v, b = -1, front) => { if (flying) { flyFrame(act1.STILL + 9); toTree() } F = 12; T = v; rate = 0; surged = b; if (front) { off = 0; spin = -camPath(v)[0] } } // stills of the tree
  if (act1 && import.meta.env.DEV) window.__flight = { cues: act1.cues, end: act1.END, path: t => act1.path(t).toArray(), places: act1.places.map(p => p.t), frame(time) { flyFrame(time); return renderer.domElement.toDataURL('image/jpeg', .9) } }
  if (dist > hall.d0) hall.skip()
  if (+Q.get('ride') && hall.done) song.start(SONG.depart + +Q.get('ride') * (SONG.peak - SONG.depart))
  // dev: ?hall=units past the entrance (0..55), already walking
  if (Q.has('hall')) { dist = hall.d0 + (+Q.get('hall') || 0); phase = 'museum'; clock = 9; hall.jump(); next = w.stops.filter(x => x.d < dist).length; w.at(dist + 7, 0, head).sub(w.at(dist)).normalize() }
  if (import.meta.env.DEV) window.__marks = () => ({ len: w.length, stops: w.stops.map(s => Math.round(s.d)), hall: [Math.round(hall.d0), Math.round(hall.end)], clouds: talk.list.map(c => Math.round(c.d)) })
  if (import.meta.env.DEV) window.__state = () => ({ phase, at: +song.at.toFixed(1), audible: song.audible, dist: Math.round(dist), speed: +speed.toFixed(1), next })
  let last = performance.now()
  window.__where = () => phase === 'finale' ? `finale T ${T.toFixed(0)}${flying ? ' (flight)' : ''}` : `ride ${(dist / w.length).toFixed(3)} (${phase})`
  return function frame(ms) {
    if (jump) { jump = false; flyFrame(act1.STILL + 9); toTree(); F = 12; surged = 9; if (back || Q.has('gather') || Q.has('letter')) { T = back === 'letter' || Q.has('letter') ? 224 : back === 'his' ? 212 : 160; burstAt = 1; tapped = 150; if (back) { flocks.start(camera, tree); fu = flocks.DUR; cards.begin(camera, camera.position.clone()); cards.step(1e5); rise = 1 } } else { T = 56; waitTap = Q.has('build') ? 0 : CONTROLS.fetch.wait - 3 } }
    if (flying) { t0 ??= ms; const real0 = (ms - last) / 1000; song.tick(real0); last = ms; const el_ = (ms - t0) / 1000; flyFrame(Q.has('at') ? +Q.get('at') : Math.max(0, el_ - (lift ? HOLD : 0)) + skip, lift ? el_ / RISE : 1); if (tapAt >= 0) show0(tapAt += Math.min(.05, real0), -1, camera, renderer.domElement.height); if (loud && song.at >= SONG.surge) toTree(); return }
    const real = (ms - last) / 1000, dt = Math.min(real, Q.has('fast') ? 1 : .05); last = ms
    song.tick(Q.has('fast') ? dt : real)
    // 16: our own music from the whistle to the museum, where the song takes over
    if (song.on) tune.stop(2.5)
    else { tune.play(); tune.level(inside > .3 ? .2 : .5); if (!tune.playing && (bell -= dt) <= 0) { bell = .32; sfx.jingle(bells++) } }
    const t = ms / 1000, q = Math.floor(t * 12) / 12; clock += dt
    if (phase !== 'finale') {
      // where the engine is
      const s = w.stops[next]
      if (phase === 'leap' && clock > 5) { phase = 'ride'; clock = 0; say('t', ''); sfx.whistle(); say('h', RIDE.stoke) }
      if (phase === 'end') { // a beat on the platform, then her tap sends the robin up (or it goes by itself)
        if (endT > .4) buildFlight()
        if ((endT += dt) > 2.5) say('h', RIDE.lift)
        if (endT > 2.5 + SONG.wait) return takeOff()
      }
      if (phase === 'leap' && clock > .3 && clock < 1) say('t', RIDE.go)
      if (phase === 'ride') {
        if (clock > 6 && !hinted) { hinted = 1; say('h', '') }
        const toHall = !hall.done && (!s || hall.d0 < s.d), goal = toHall ? hall.d0 : s ? s.d : w.length - 13, left = goal - dist
        // pace the whole journey so the line ends just before the peak (stops loop the song, so they cost little)
        // a steady cruise (CONTROLS.ride): the song no longer sets the pace, the robin flight joins it wherever it is
        const C = CONTROLS.ride, ease_off = 1 - (1 - folk.slow(dist)) * C.sceneSlow
        // a line now and then along the way, never over a speech cloud
        const due = ROUTE_LINES[told_], at = dist / w.length
        const soon = talk.list.some(c => !c.done && c.d - dist < 55) // wait for the cloud to have its say
        if (due && at >= due.at && (!soon || at - due.at > .06)) { told_++; if (at - due.at < .06) { say('l', due.text); setTimeout(() => { if (phase === 'ride') say('l', '') }, 4500) } }
        const want = Math.min(C.speed * (hold ? C.holdBoost : 1) * ease_off, Math.max(.6, left * .65), toHall ? Math.max(1, left * .35) : 99, act === 'chimney' && flight < 1 ? C.chimneySpeed : 99, talk.talking ? talk.creep || C.talkSpeed : 99, climbed === 1 ? (dist < climb - 17 ? 8 : 4.4) : 99)
        climbing()
        speed += (want - speed) * Math.min(1, dt * C.pickUp); dist = Math.min(goal, dist + speed * dt * (import.meta.env.DEV && Q.has('hold') ? 0 : 1))
        if (left < .15) {
          speed = 0
          if (toHall) { phase = 'museum'; hall.enter(); say('h', RIDE.needle) } else if (s) { phase = 'stop'; stop = s; stopT = 0; taken = 0; say('t', s.title); say('l', s.line); say('h', RIDE.door); sfx.chime() } else arrive()
        }
        if ((chuff += speed * dt) > 2.4) { chuff = 0; sfx.chuff(.05 + speed * .004); if (r2() < .4 && act !== 'climb' && climbed !== 1) puff(w.at(dist + 6, r2() < .5 ? -.85 : .85).setY(.3), .55) }
      }
      if (phase === 'stop') {
        stopT += dt
        if (!taken && stopT > CONTROLS.shops.enterAfter) take()
        if (taken) {
          const was = visit; visit = Math.max(0, Math.min(1, visit + (leaving ? -dt / 3 : dt / 3.8)))
          if (was <= .85 && visit > .85 && !leaving) told()
          if (visit > .85 && !leaving) {
            waited += dt
            if (!room.done && waited > CONTROLS.shops.stepAfter && room.next()) told()
            else if (room.done && waited > CONTROLS.shops.leaveAfter) depart()
          }
          if (leaving && visit === 0) leave()
        }
      }

      dist = hall.update(dt, dist)
      song.loop(hall.held)
      if (phase === 'museum' && hall.walking) say('h', hall.held ? RIDE.walkOn : RIDE.stay)
      if (phase === 'museum' && hall.done) { say('h', ''); song.loop(false); phase = 'ride'; clock = 0; speed = .75 }
      w.city.update(dist > START + .5 ? dist + 5 : 0, 0, 0, 1, .4)
      // camera: on the rail, looking down the line, leaning into bends
      w.at(dist, 0, eye); w.at(dist + 9, 0, aim).sub(w.at(dist - 1, 0, mid)).setY(0); if (aim.lengthSq() < .5) aim.copy(head); aim.normalize()
      const turn = head.x * aim.z - head.z * aim.x
      head.lerp(aim, 1 - Math.exp(-dt * 2.4)).normalize()
      look.copy(eye).addScaledVector(head, 10).setY(2.2 + w.at(dist + 7, 0, mid).y)
      lean += ((phase === 'stop' ? 1 : 0) - lean) * (1 - Math.exp(-dt * 2.6))
      if (stop && lean > .001) look.lerp(aim.copy(stop.pos).setY(camera.aspect < 1 ? 2.3 : 2), lean)
      eye.y += 1.65 + Math.sin(dist * 2.6) * .012 * Math.min(1, speed / 4)
      // the leap: from straight above the page down to eye level
      const dive = 1 - ease((clock - 1.2) / 3)
      if (phase === 'leap') { eye.addScaledVector(head, -dive * 3); eye.y += dive * 26; look.lerp(w.at(START + 9, 0, aim), dive) }
      camera.up.set(0, 1, 0); if (dive > .5 && phase === 'leap') camera.up.lerp(head, (dive - .5) * 2).normalize()
      // through the parted front to the counter, and back the same way
      inside = visit * visit * visit * (visit * (visit * 6 - 15) + 10)
      if (room && inside > 0) {
        const a = aim.copy(eye).lerp(room.door, inside), b = mid.copy(room.door).lerp(room.seat, inside)
        eye.copy(a.lerp(b, inside)); look.lerp(room.aim, Math.min(1, inside * 1.25))
      }
      camera.position.copy(eye); camera.position.x += mouse.x * .5 * (1 - inside)
      camera.position.lerp(hall.pos, hall.k); look.lerp(hall.aim, hall.k)
      // coming up to the hall she watches its doors, so they are seen to open
      if (!hall.done && (phase === 'ride' || phase === 'museum')) { const u = ease((dist - hall.d0 + 22) / 10) * ease((hall.d0 - 2 - dist) / 3) * (1 - hall.k); if (u > .001) look.lerp(w.at(hall.d0 - .8, 0, mid).setY(mid.y + 2.2), u) }
      lean2 += ((talk.talking ? 1 : 0) - lean2) * Math.min(1, dt * 2.5); if (lean2 > .001 && phase === 'ride') look.lerp(talk.focus, lean2 * .22)
      soar += ((climbed === 1 ? 1 : 0) - soar) * Math.min(1, dt * 1.2); look.y += soar * (camera.aspect < 1 ? 1.5 : .2) // and her eyes lift with it
      camera.lookAt(look); if (phase === 'ride') camera.rotateZ(Math.max(-.07, Math.min(.07, -turn * .35)) * Math.min(1, speed / 6) - mouse.x * .02)

      // pop-up: the town stands up, nearest first; only what can be seen is drawn
      for (const c of w.cards) {
        const d = Math.hypot(c.x - camera.position.x, c.z - camera.position.z)
        c.group.visible = !c.gone && d < 58; if (!c.group.visible) continue
        if (c.turn) c.group.rotation.y = w.facing(c.x, c.z, camera.position.x, camera.position.z)
        const up = phase === 'leap' ? Math.max(0, Math.min(1, (clock - .5 - d * .06) / .7)) : 1
        c.flap.rotation.x = -(1 - (up + Math.sin(up * Math.PI) * .14)) * Math.PI / 2; c.shadow.visible = up > .9
      }
    } else runFinale(t, q, dt)
    shops.forEach(s => s.update(phase === 'stop' && s === room ? visit : 0, t))

    platformLife(t)
    // the far ring sinks away as the camera rises, so it never blinks out
    const sunk = ease((camera.position.y - 14) / 14)
    w.horizon.position.set(camera.position.x, -sunk * 24, camera.position.z); w.horizon.visible = sunk < 1
    for (const f of w.flakes) { const p = camera.position; f.s.visible = inside < .5; f.s.position.set(p.x + ((f.x - p.x) % 14 + 14) % 14 - 7, ((f.y - q * .35) % 7 + 7) % 7, p.z + ((f.z - p.z) % 16 + 16) % 16 - 8); f.s.material.rotation = f.x + q * .4; if (f.s.position.distanceTo(p) < 3) f.s.visible = false }
    for (const s of steam) { s.age += dt; const a = Math.floor(s.age * 12) / 12; s.s.material.opacity = Math.max(0, .45 * (1 - a / 2.2)) * Math.min(1, a * 5); s.s.visible = a < 2.2; s.s.position.y += dt * .7; s.s.scale.setScalar(s.size * (.5 + a * .9)) }
    // the sky hangs behind whatever the camera faces
    const d = 90, hh = 2 * d * Math.tan(camera.fov * Math.PI / 360), k = Math.max(hh * camera.aspect / w.art.sky.width, hh / w.art.sky.height) * 1.25
    camera.getWorldDirection(aim); w.sky.quaternion.copy(camera.quaternion); w.sky.scale.set(w.art.sky.width * k, w.art.sky.height * k, 1)
    w.sky.position.copy(camera.position).addScaledVector(aim, d); w.sky.position.y += 4; w.sky.visible = aim.y > -.45
    camera.updateMatrixWorld()
    sky(dt, t)
    talk.update(dt, dist, camera, phase === 'ride')
    folk.update(dt, dist, phase === 'ride' ? speed : 0, camera, phase === 'finale' ? ease((song.at - begin) / 2.5) : 0, inside > .02 && room ? room.door : null)
    // focus and air for this view
    const reach = v => camera.position.distanceTo(v)
    lens.subject = null; lens.dof = 1; lens.fog = 1
    lens.dolls = phase === 'finale' ? couple : Object.values(people)
    // lean in when the story stops to show her something; hold still inside shops and the hall
    lens.move = phase === 'ride' ? 1 : .5; lens.dolly = phase === 'stop' && inside < .05 ? .9 : phase === 'ride' && talk.talking ? .7 : 0
    if (inside > .05 || hall.k > .05) lens.move = .2
    if (phase === 'finale') { lens.focus = reach(mid.set(w.dot.x, 7, w.dot.z)); lens.dof = .7 - .55 * ease((fu - 6) / 2) * (1 - ease((fu - 29 - flocks.EX) / 2)); lens.fog = .6
      if (gather?.weight > 0) { lens.focus += (reach(gather.focus) - lens.focus) * gather.weight; lens.dof += .4 * gather.weight; lens.fog *= 1 - .5 * gather.weight }
      if (cards.open > 0) { lens.focus += (cards.focus - lens.focus) * cards.open; lens.dof += .5 * cards.open } }
    else if (inside > .05 && room) { lens.focus = reach(room.aim); lens.fog = 1 - inside }
    else if (hall.k > .05) { lens.focus = reach(hall.aim); lens.dof = .5; lens.fog = 1 - hall.k }
    else lens.focus = phase === 'stop' && stop ? reach(stop.pos) : 11
    for (const o of scene.children) if (o.name === 'shop-sign') o.visible = inside < .05 // never indoors
    const draw = () => { if (phase === 'finale' && fx) fx.render(1, t, (.16 + .84 * ease(F / 8)) * (1 - .7 * Math.max(0, Math.min(1, (T - 156) / 10))) * (1 - .6 * cards.open)); else shot(scene, camera, LAMP, null, 1 - .85 * inside) }
    if (CONTROLS.gif.circle && more.due) orbit(draw)
    draw()
  }

  function runFinale(t, q, dt) {
    // its own clock: eases to a creep while the tree waits for her tap, so nothing ever changes speed at once
    const away = fu >= 0 && fu < flocks.DUR
    if (away) fu = fuHold ?? fu + dt
    if (cards.running) { cards.step(dt, hold); if (cards.done) { T = 118; rate = CONTROLS.finale.speed } } // it ends at the front, where the rise starts
    const reading = cards.running
    if (!burstAt && T > 52 && (waitTap += dt) > CONTROLS.fetch.wait) unwind()
    const asking = T >= 148 && !tapped
    if (asking && T >= 150 && (waitMatch += dt) > CONTROLS.match.wait) blaze()
    if (!tapped && T > 158) blaze() // a dev jump past the question
    const busy = away || reading || (!tapped && T >= 150); F += dt; rate += ((busy ? 0 : CONTROLS.finale.speed * (burstAt ? 1 : Math.max(0, Math.min(1, (60 - T) / 6)))) - rate) * Math.min(1, dt * 1.5); T += rate * dt; lastT = T
    const D = w.dot, portrait = camera.aspect < 1, back = portrait ? 1 : .8
    const apart = fu >= 0 ? flocks.tree(Math.min(fu, flocks.DUR)) : { k: 0, back: 0 }
    const orbit = (a, radius, y, ty) => {
      radius *= zoom
      camera.position.set(D.x + Math.sin(a) * radius * 1.75 * back, y * 1.3, D.z + Math.cos(a) * radius * back * (T < 118 ? 1.75 : 1)); look.set(D.x, ty * 2.1 + (1 - zoom) * 13, D.z) }
    camera.up.set(0, 1, 0)
    let high = 0
    if (surged >= 0) show0(tapAt = Math.max(tapAt, SONG.lead) + dt, surged += dt, camera, renderer.domElement.height, cards?.running)
    rushTo += ((!burstAt && T > 46 ? 1 : 0) - rushTo) * Math.min(1, dt * 1.4); rush += (rushTo - rush) * Math.min(1, dt * 1.4); // eased twice: speed carries through her tap
    zt += dt * rush
    const rv = CONTROLS.finale.spin * (1 + (CONTROLS.finale.rush - 1) * rush), zoom = 1 - CONTROLS.finale.zoom * rush * (.5 - .5 * Math.cos(zt * .9))
    const still = away ? ease(fu / 2) * (1 - ease((fu - 29 - flocks.EX) / 4)) : 0 // only creeps while the birds are out
    if (away && fu > 21 + flocks.EX && !turned) { turned = true; spin += Math.PI } // she comes home on the far side of her tree (unseen: the flight holds the camera)
    if (T < 96) { spin += dt * rv * ease(F / 4) * (1 - .86 * still); land = null }
    else { // ease into the next whole turn, carrying the speed it had, so nothing jerks
      land ??= { from: spin, by: Math.ceil((spin + 3) / 6.2832) * 6.2832 - spin, v: rv * 22 / CONTROLS.finale.speed }
      const k = Math.min(1, (T - 96) / 22); spin = land.from + land.by * k * k * (3 - 2 * k) + land.v * k * (1 - k) * (1 - k)
    }
    for (const g of w.glows) {
      g.m.material.opacity = g.o * .5 * Math.max(1 - ease((T - 253) / 5), ease(A / 3)); g.m.visible = Math.hypot(g.x - D.x, g.z - D.z) < 90
    }
    for (const g of w.glows) if (high > .3) { g.m.visible = true; g.m.material.opacity = tapped ? 1 : .45 }

    // the rise: how high above the town the whole name fits
    const tall = 2 * Math.tan(camera.fov * Math.PI / 360), far = Math.max(322 / (tall * camera.aspect), 190 / tall), cx = W2([543, 330])
    const smooth = v => { v = Math.max(0, Math.min(1, v)); return v * v * v * (v * (v * 6 - 15) + 10) }
    const yaw = Math.sin((Math.max(T, 118) - 132) * .085) * .17, seen = V(cx[0] + Math.sin(yaw) * far * .64, far * .77, cx[1] + Math.cos(yaw) * far * .64), middle = V(cx[0], 0, cx[1]) // (T jumps to 118 after the parchments: the view must not)
    if (T < 118) { // one smooth path round the tree; while she is deciding it sways
      const [a, rad, y, ty] = camPath(T)
      orbit(a + spin + off * (1 - smooth((T - 24) / 70)) + Math.sin(t * .2) * .08 * (sway += ((swayTo += ((burstAt ? 0 : ease((T - 48) / 8)) - swayTo) * Math.min(1, dt * 1.6)) - sway) * Math.min(1, dt * 1.6)) + (away ? Math.PI * 2 * smooth(fu / flocks.TURN) : 0), rad, y, ty) } // one whole turn as it breaks into robins
    else if (T < 160) { camera.position.set(D.x, 18.2, D.z + 13 * 1.75 * back); look.set(D.x, 16.8, D.z) }
    else { // and all the way back down, far enough to hold the tree, the town and the two of them
      const k = smooth((T - 160) / 14), turn = Math.sin(t * .15) * .05 * ease((T - 180) / 10), dist = portrait ? 46 : 40
      high = 1 - k
      // S9: once the letter is put away, up and back, and round her tree
      if (closed) { A += dt; more.update() }
      const ang = turn + (CONTROLS.gif.circle ? 0 : Math.sin(more.loop * Math.PI * 2) * .35) // no pull-back; the GIF sways, or circles (orbit)
      camera.position.set(D.x + Math.sin(ang) * dist, portrait ? 8 : 6.5, D.z + Math.cos(ang) * dist); look.set(D.x, portrait ? 8.6 : 8, D.z)
      couple.forEach(m => { const at = portrait ? 27 : 18; m.position.set(D.x + Math.sin(turn) * at + Math.cos(turn) * m.userData.x, 2.3, D.z + Math.cos(turn) * at - Math.sin(turn) * m.userData.x); m.rotation.y = turn })
      if (k < 1) { camera.position.lerpVectors(seen, camera.position.clone(), k); look.lerpVectors(middle, look.clone(), k) }
    }
    // the lens slides down at the end, lifting everyone clear of the newspaper
    const lift = 0 // (the newspaper column is gone: the letter has its own layer)
    if (lift > 0) camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * lift, innerWidth, innerHeight)
    // S7: the robin comes down to her, the town gathers round, and then he walks in
    view.sharp = phase === 'finale' && T > 162
    if (couple.length && T > 162) {
      const [a, b] = couple, g = gather.update(t, T, camera, look, a, b)
      if (g.walking && g.stride !== step) { step = g.stride; sfx.wipe() }
      if (g.met > 0 && !greeted) { greeted = true; sfx.chime(); buzz([20, 60, 20]) }
      mid2.copy(a.position).add(b.position).multiplyScalar(.5); love.update(t, mid2, T - 212)
    }
    const flew = flocks.camera(fu, camera, look)
    if (fu >= flocks.DUR && !cards.running && !cards.done) cards.begin(camera, look)
    if (cards.running) cards.pose(cards.u, camera.position, look)
    // then up until the line reads as her name. it starts while the last parchment's move is still settling, so
    // the camera never stops at the tree top
    if (cards.done || (cards.running && cards.u > cards.end - 3.5)) rise = Math.min(1, rise + dt / 16)
    const up_ = Math.max(rise, (T - 118) / 22) // (T alone: the dev stills, where no parchments ran)
    if (T < 160 && up_ > 0) { high = ease(up_); camera.position.lerp(seen, high); look.lerp(middle, high) }
    camera.lookAt(look)
    // 32: the tree breathes light, so she knows where to touch
    waiting += ((!burstAt && T > 52 && !away && !cards.running ? 1 : 0) - waiting) * Math.min(1, dt * 2.5)
    beckon.visible = waiting > .01
    if (beckon.visible) { const b = .5 - .5 * Math.cos(t * 2.4); beckon.position.copy(look); beckon.scale.setScalar(9 + 6 * b); beckon.material.opacity = waiting * (.06 + .2 * b) * (waitTap > 6.4 ? 1 : .15 + .08 * waitTap) } // it gathers while the lines are said
    if (F < 10 && from) { // out of the ride and over the rooftops: the view turns evenly, so it can never whip round
      const k = ease(F / 10), to = camera.quaternion.clone()
      camera.position.lerpVectors(from.pos, camera.position.clone(), k); camera.position.y += Math.sin(k * Math.PI) * 4
      camera.quaternion.slerpQuaternions(from.q, to, k)
    }

    const deep = ease(T / 12) // the fog draws back over a town that goes on
    scene.fog.near = 14 + deep * 8 + high * far * 1.02; scene.fog.far = 55 + deep * 50 + high * far * 2.1
    if (flew) { const up = camera.position.y; scene.fog.near = Math.max(scene.fog.near, up * 1.1); scene.fog.far = Math.max(scene.fog.far, up * 2.6) }
    const eased = ease(F / 10) // the flight's clearer air and darker sky fade into the finale's
    { scene.fog.near = THREE.MathUtils.lerp(was.near, scene.fog.near, eased); scene.fog.far = THREE.MathUtils.lerp(was.far, scene.fog.far, eased) }
    // the whole town lights, slowly, outward from her tree: first the near streets, then all of it as the camera rises
    w.city.update(w.length * ease(F / 8), .3 * ease((T - 40) / 24) + .7 * Math.max(0, Math.min(1, (T - 120) / 32)), ease(high / .4), 1 - ease((T - 253) / 5), .4 + high * 1.6, 1 - .6 * ease((T - 122) / 8))
    w.night.material.opacity = THREE.MathUtils.lerp(was.night, high * .82, eased); w.night.visible = w.night.material.opacity > 0
    let i = 0
    for (const c of w.cards) {
      const d = Math.hypot(c.x - camera.position.x, c.z - camera.position.z)
      c.group.visible = !c.gone && high < .28
      if (!c.group.visible) continue
      const to = w.facing(c.x, c.z, camera.position.x, camera.position.z), ry = c.ry ??= c.group.rotation.y
      c.group.rotation.y = c.turn ? to : ry + Math.atan2(Math.sin(to - ry), Math.cos(to - ry)) * ease(F / 5)
      const fade = 1 - ease(F / 4); c.shadow.visible = fade > 0; c.shadow.material.opacity = .6 * fade; if (c.glow) { c.glow.visible = fade > 0; c.glow.material.opacity = fade }
      const under = Math.hypot(c.x - D.x, c.z - D.z) < 11 || (T > 158 && Math.abs(c.x - D.x) < 20 && c.z > D.z && c.z - D.z < 55) ? ease((T - (T > 158 ? 158 : 5) - (i++ % 5) * .4) / 2) * ease((F - (i % 5) * .4) / 4) : 0
      c.flap.rotation.x = -Math.max(ease(high / .28), under, burstAt ? c.lay || 0 : (c.lay = T < 100 ? ease((27 - d) / 8) * ease(F / 5) : 0), // after her tap nothing new lies down
         T > 253 ? ease((T - 253 - d * .05) / 2) : 0) * Math.PI / 2
      if (under > .98) c.group.visible = false
    }

    const since = tapped ? T - tapped : 0
    const lit = tapped ? ease((since - 2.2) / 1.5) : 0 // when the match reaches it
    const dark = ease((T - 143) / 3) * (1 - lit) // her name is written, and her tree goes out
    tree.arrive((T - 24) / 18, t, camera, renderer.domElement.height)
    tree.burst(apart.k, t, camera, apart.back)
    flocks.update(fu, t, camera)
    { const x = flocks.EX, u = away ? fu : -1, down = curve(T, [[167, 0], [170, .3], [178, .3], [181, 0]]) // on the way down to her shoulder
      birds.set(curve(u, [[.4, 0], [2.6, 1], [10 + x, 1], [14 + x, .18], [19 + x, .18], [26 + x, .95], [29 + x, .5], [32.5 + x, 0]]),
        Math.max(down, curve(u, [[.6, 0], [3.5, .75], [8.8 + x, 1], [13 + x, .45], [20 + x, .4], [27 + x, .85], [30 + x, .6], [33 + x, 0]]))) }
    cards.update(t, camera)
    tree.grow(Math.max(0, Math.min(1, (T - 26) / 18)), t); tree.light(lit, t, Math.max(lit, .85 * ease((T - 38) / 5) * (1 - dark)), dark)
    tree.group.visible = T > 2.5
    const drawn = ending.update(t, dt, camera, renderer.domElement.height, { asking, struck: !!tapped, since, high, fade: Math.max(1 - ease((T - 253) / 5), ease(A / 3)) })
    lens.rays = 1 - .95 * ease(drawn * 5) // no shafts smeared off the heart
    if (drawn > 0 && !heartDone) { heartDone = true; sfx.chime(); buzz([25, 120, 40]) }
    const stand = 1 - smooth((T - 160) / 6)
    w.city.trace(Math.max(0, Math.min(1, (T - 126) / 18)), high) // once written it stays lit
    glint += ((high > .25 || T < 38 ? 0 : cards.running ? .4 : fu > 29 + flocks.EX && T < 130 ? 1 : T > 160 ? .3 : .55) - glint) * Math.min(1, dt * (T < 38 ? .5 : 1.2))
    stars.update(t, glint, camera, renderer.domElement.height)
    couple.slice(0, 1).forEach(m => { const up = smooth((T - 162) / 3); m.visible = up > 0; m.scale.y = Math.max(.001, up + Math.sin(up * Math.PI) * .1); m.rotation.z = Math.sin(q * 1.6) * .012 })

    say('l', cards.running ? cards.line : away ? (fu > 10 + flocks.EX && fu < 15.5 + flocks.EX ? FINALE.fetch : fu > 20 + flocks.EX && fu < 27 + flocks.EX ? FINALE.bring : '') : !burstAt && T > 52 && T < 80 ? (waitTap < 3.3 ? FINALE.wait[0] : waitTap < 6.4 ? FINALE.wait[1] : '') : T > 42 && T < 52 ? FINALE.windows : T > 80 && T < 84 ? FINALE.climb : T > 137 && T < 144 && !tapped ? FINALE.name : T > 147 && !tapped ? FINALE.dot : tapped && since > 3 && T < Math.min(168, tapped + 10) ? FINALE.bright : T > 188 && T < 197 ? FINALE.all : T > 214 && T < 226 ? FINALE.his : '')
    // the town calls out: little paper boxes, each pinned where it pops up
    if (!shouts && T > 183 && T < 197) shouts = FINALE.shouts.map((s, i) => { const d = document.body.appendChild(document.createElement('div')); d.className = 'shout'; d.textContent = s; const [x, y] = [[7, 24], [62, 19], [9, 61], [64, 55]][i]; d.style.cssText = `left:${x}%;top:${y}%;rotate:${i % 2 ? 4 : -5}deg;transition-delay:${i * .7}s`; d.offsetWidth; d.classList.add('on'); return d })
    if (shouts && (T < 183 || T > 196)) { const gone = shouts; shouts = null; gone.forEach(d => { d.style.transitionDelay = '0s'; d.classList.remove('on'); setTimeout(() => d.remove(), 500) }) }
    if (T > 227) letter.show() // S8: the envelope and his letter
    closed = letter.done
    if (T > 162) keep(closed ? '' : T > 227 ? 'letter' : 'gather'); document.querySelector('.w.h')?.classList.toggle('high', closed); say('h', closed ? '' : !cards.running && !away && !burstAt && T > 52 ? (waitTap > 6.4 ? FINALE.tap : '') : cards.hint)
    act1.handoff(dt, T, ease((T - 27) / 13))
  }
}
function r2() { return Math.random() }
