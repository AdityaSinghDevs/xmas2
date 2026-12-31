// the three shop interiors. The painted front parts like toy-theatre doors and there is a real room behind it.
// Room space: origin at the foot of the doorway, the room runs back along -z. Every step is a tap, or happens by itself.
import { lost } from '../report'
import * as THREE from 'three'
import { canvas, F, sfx, buzz } from '../kit'
import { ROOMS, LETTER, POSTMARK } from '../content'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const ease = v => { v = Math.max(0, Math.min(1, v)); return v * v * v * (v * (v * 6 - 15) + 10) }
const tx = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t }
const load = (n, tries = 3) => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => tries > 1 ? setTimeout(() => load(n, tries - 1).then(ok), 800) : (lost(n), ok(null)); i.src = `art/${n}.webp` }) // a weak connection gets three goes
const mat = (map, o) => new THREE.MeshBasicMaterial({ map, fog: false, ...o })
const colour = (color, o) => new THREE.MeshBasicMaterial({ color, fog: false, ...o })
const cut = (map, o) => mat(map, { transparent: true, alphaTest: .4, side: THREE.DoubleSide, ...o })
// part of a picture (fractions of it), darkened by `shade`
function crop(img, x, y, w, h, shade = 0) {
  const c = canvas(Math.round(img.width * w), Math.round(img.height * h)), g = c.getContext('2d')
  g.drawImage(img, img.width * x, img.height * y, c.width, c.height, 0, 0, c.width, c.height); g.fillStyle = `rgba(20,8,4,${shade})`; g.fillRect(0, 0, c.width, c.height); return tx(c)
}
const draw = (w, h, fn) => { const c = canvas(w, h); fn(c.getContext('2d'), w, h); return tx(c) }
const glowTex = () => draw(128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, '#fff'); q.addColorStop(.4, '#ffffff66'); q.addColorStop(1, '#ffffff00'); g.fillStyle = q; g.fillRect(0, 0, 128, 128) })

export async function rooms(scene, w) {
  const art = Object.fromEntries(await Promise.all(['int_post', 'int_choc', 'int_globe', 'people_1', 'people_2', 'people_3', 'wood', 'lily', 'robin_1', 'trees_2', 'steam_1'].map(async n => [n, await load(n)])))
  const soft = glowTex()
  const sprite = (map, size, o) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthWrite: false, fog: false, ...o })); s.scale.setScalar(size); return s }
  const light = (color, size, opacity) => sprite(soft, size, { color, opacity, transparent: true, blending: THREE.AdditiveBlending })
  const mesh = (geo, m, parent, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); parent.add(o); return o }
  const plane = (pw, ph, m, parent, x, y, z) => mesh(new THREE.PlaneGeometry(pw, ph), m, parent, x, y, z)
  // turned wood, china and brass: a profile spun on a lathe and shaded from one warm side
  function turned(pts, stops, parent, x = 0, y = 0, z = 0) {
    const map = draw(256, 4, (g, W) => { const q = g.createLinearGradient(0, 0, W, 0); stops.forEach((c, i) => q.addColorStop(i / (stops.length - 1), c)); g.fillStyle = q; g.fillRect(0, 0, W, 4) })
    return mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 32, -Math.PI), mat(map, { side: THREE.DoubleSide }), parent, x, y, z)
  }
  const BRASS = ['#1e1406', '#5a431a', '#d8b86a', '#7a5c26', '#24180a'], COPPER = ['#3a140c', '#8e3f22', '#ffc9a0', '#b4603a', '#451a10'], CHINA = ['#8f8470', '#d9ceb4', '#fffaf0', '#e8dcbc', '#857a66']
  const planks = tx((() => { const c = canvas(512, 512), g = c.getContext('2d'); if (art.wood) g.drawImage(art.wood, 0, 0, 512, 512); g.fillStyle = '#1c0c0699'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#0008'; for (let i = 0; i < 9; i++) g.fillRect(i * 64, 0, 3, 512); return c })())

  function shell(stop, inside, keeper) {
    const g = new THREE.Group(); g.position.copy(stop.card.group.position); g.rotation.y = stop.card.group.rotation.y; g.visible = false; scene.add(g)
    const W = 6.4, H = 5, D = 6.6, img = art[inside]
    plane(W, H, mat(crop(img, 0, .14, 1, .52)), g, 0, H / 2, -D)
    for (const s of [-1, 1]) { const wall = plane(D, H, mat(crop(img, s < 0 ? 0 : .62, .12, .38, .62, .38), { side: THREE.DoubleSide }), g, s * W / 2, H / 2, -D / 2 - .06); wall.rotation.y = -s * Math.PI / 2 }
    plane(W, D, mat(planks, { color: '#cbb59a' }), g, 0, .04, -D / 2).rotation.x = -Math.PI / 2
    plane(W, D, colour('#170c0a', { side: THREE.DoubleSide }), g, 0, H, -D / 2).rotation.x = Math.PI / 2
    for (let z = -1.2; z > -D; z -= 1.7) mesh(new THREE.BoxGeometry(W, .22, .24), mat(planks, { color: '#8a6a50' }), g, 0, H - .11, z)
    // the counter: a panelled front with a brass line, and a thick top
    const front = draw(1024, 300, (c, cw, ch) => { c.fillStyle = '#3b1d12'; c.fillRect(0, 0, cw, ch); for (let i = 0; i < 4; i++) { const x = 24 + i * 250; c.fillStyle = '#56301c'; c.fillRect(x, 36, 226, 230); c.strokeStyle = '#b8924a'; c.lineWidth = 5; c.strokeRect(x + 18, 54, 190, 194); c.fillStyle = '#00000045'; c.fillRect(x + 30, 66, 166, 170) } })
    plane(4.4, 1.14, mat(front), g, 0, .57, -3.35)
    mesh(new THREE.BoxGeometry(4.6, .12, 1.1), mat(planks, { color: '#ffd9ae' }), g, 0, 1.17, -3.75)
    const who = art[keeper], kh = 2.75, k = cut(tx((() => { const c = canvas(who.width, who.height); c.getContext('2d').drawImage(who, 0, 0); return c })()))
    const man = plane(kh * who.width / who.height, kh, k, g, .82, .25 + kh / 2, -4.6)
    // one warm lamp
    const lamp = light('#ffb45a', 3.4, .42); lamp.position.set(-1.2, 3.5, -4.2); g.add(lamp)
    const flame = light('#fff0c0', .5, .9); flame.position.copy(lamp.position); g.add(flame)
    g.updateMatrixWorld()
    return { g, man, lamp }
  }
  const TOP = 1.23 // the counter top

  // ---- Chocolate House: two cups, poured one after the other ----
  function chocolate(g) {
    const cups = [-.36, .36].map(x => {
      const c = new THREE.Group(); c.position.set(x, TOP, -3.55); g.add(c)
      turned([[0, 0], [.27, .005], [.3, .05], [.2, .03], [0, .03]], CHINA, c)
      turned([[0, .04], [.11, .04], [.19, .12], [.22, .34], [.235, .36], [.205, .34], [.17, .14], [0, .09]], CHINA, c)
      mesh(new THREE.TorusGeometry(.225, .012, 8, 40), colour('#d6ab55'), c, 0, .358, 0).rotation.x = Math.PI / 2
      mesh(new THREE.TorusGeometry(.085, .022, 8, 24, Math.PI * 1.3), colour('#e8dcbc'), c, Math.sign(x) * .23, .21, 0).rotation.z = x > 0 ? -2 : 1.1
      const cocoa = mesh(new THREE.CircleGeometry(.19, 32), colour('#4a2414'), c, 0, .1, 0); cocoa.rotation.x = -Math.PI / 2; cocoa.visible = false
      return { c, cocoa, x }
    })
    const pot = new THREE.Group(); g.add(pot)
    turned([[0, -.2], [.17, -.2], [.21, -.1], [.19, .1], [.11, .19], [.12, .22], [.03, .26], [.05, .3], [0, .31]], COPPER, pot)
    const spout = mesh(new THREE.CylinderGeometry(.025, .055, .3, 10), colour('#b4603a'), pot, .25, .06, 0); spout.rotation.z = -.95
    mesh(new THREE.CylinderGeometry(.025, .025, .34, 8), mat(planks), pot, -.32, .06, 0).rotation.z = Math.PI / 2
    const stream = mesh(new THREE.CylinderGeometry(.018, .026, 1, 8), colour('#5a2c18'), g); stream.visible = false
    const mallows = Array.from({ length: 6 }, (_, i) => { const m = turned([[0, -.04], [.045, -.035], [.05, 0], [.045, .035], [0, .04]], CHINA, g); m.visible = false; return m })
    const puffs = Array.from({ length: 56 }, (_, i) => { const s = light('#ffe9d0', .1, 0); g.add(s); return s })
    const REST = V(.7, TOP + .22, -4)
    return (step, age, t) => {
      pot.position.copy(REST); pot.rotation.z = 0; stream.visible = false
      // the fourth step: she lifts her cup, tips it and drinks it down
      const sip = step >= 4 ? ease(age / .7) * (1 - ease((age - 2.2) / .7)) : 0, drunk = step >= 4 ? ease((age - .6) / 1.5) : 0
      cups[0].c.position.set(cups[0].x + sip * .22, TOP + sip * .55, -3.55 + sip * .75); cups[0].c.rotation.set(sip * .95, 0, 0)
      cups.forEach((c, i) => {
        const full = (step > i + 1 ? 1 : step === i + 1 ? ease((age - .9) / 1.1) : 0) * (i ? 1 : 1 - drunk)
        c.cocoa.visible = full > 0; c.cocoa.position.y = .1 + full * .23; c.cocoa.scale.setScalar(.75 + full * .25)
        if (step !== i + 1 || age > 2.8) return
        const go = ease(age / .8) * (1 - ease((age - 2) / .8)), over = V(c.x - .36, TOP + .9, -3.55)
        pot.position.lerp(over, go); pot.rotation.z = -.75 * go
        if (age > .85 && age < 2) { stream.visible = true; const top = pot.position.y - .12, bottom = TOP + c.cocoa.position.y; stream.position.set(c.x - .02, (top + bottom) / 2, -3.55); stream.scale.y = top - bottom }
      })
      mallows.forEach((m, i) => { const k = step >= 4 ? 1 : step >= 3 ? ease((age - i * .18) / .6) : 0; m.visible = (step >= 4 || k > 0) && !(step >= 4 && !(i % 2) && age > .5); const c = cups[i % 2]; m.position.set(c.x + Math.cos(i * 2.4) * .08, TOP + .36 + (1 - k) * 1.1, -3.55 + Math.sin(i * 2.4) * .07); m.rotation.set(i, i * 2, (1 - k) * 3) })
      // steam from each cup; when both are full the two threads draw one heart
      const join = step >= 4 ? 1 : step >= 3 ? ease((age - .6) / 2.6) : 0
      puffs.forEach((s, i) => {
        const side = i % 2, c = cups[side], f = (i >> 1) / 27, rise = (f + t * .16) % 1
        const loose = V(c.x + Math.sin(rise * 7 + side * 3) * .07, TOP + .4 + rise * .7, -3.55)
        const a = f * Math.PI, hx = 16 * Math.sin(a) ** 3, hy = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)
        s.position.lerpVectors(loose, V((side ? 1 : -1) * hx * .033, TOP + 1.25 + hy * .033, -3.55), join)
        s.material.opacity = step > side ? (.28 * Math.sin(rise * Math.PI)) * (1 - join) + join * .75 : 0; s.scale.setScalar(.09 + .05 * (1 - join) * rise + join * .015 * Math.sin(t * 3 + i))
      })
    }
  }

  // ---- Snow-Globe Maker: shake it, and something new is inside each time ----
  function globe(g) {
    const at = V(0, TOP + .78, -3.55), R = .6
    turned([[0, 0], [.46, .005], [.48, .05], [.4, .08], [.42, .14], [.34, .2], [.36, .24], [0, .24]], BRASS, g, 0, TOP, at.z)
    const world = new THREE.Group(); world.position.copy(at); g.add(world)
    mesh(new THREE.CircleGeometry(.47, 32), colour('#e8edf6'), world, 0, -.36, 0).rotation.x = -Math.PI / 2
    const card = (name, h, x, y, z) => { const i = art[name], c = canvas(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); const geo = new THREE.PlaneGeometry(h * i.width / i.height, h); geo.translate(0, h / 2, 0); return mesh(geo, cut(tx(c)), world, x, y, z) }
    const tree = card('trees_2', .62, -.16, -.37, -.12), bird = card('robin_1', .4, .24, -.34, .2), lily = card('lily', .56, .04, -.35, .16)
    const warm = light('#ffc46a', .9, 0); warm.position.set(0, -.1, -.05); world.add(warm)
    const N = 260, pos = new Float32Array(N * 3), seed = Array.from({ length: N }, (_, i) => [Math.random() * 6.28, Math.sqrt(Math.random()) * .5, Math.random()])
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const snow = new THREE.Points(sg, new THREE.PointsMaterial({ map: soft, size: .035, color: '#fff6e0', transparent: true, depthWrite: false, fog: false })); snow.frustumCulled = false; world.add(snow)
    // the glass: clear in the middle, bright at the rim, with one window reflected in it
    mesh(new THREE.SphereGeometry(R, 40, 28), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec3 n, v; void main() { vec4 m = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); v = -m.xyz; gl_Position = projectionMatrix * m; }`,
      fragmentShader: `varying vec3 n, v; void main() { vec3 N = normalize(n); float rim = pow(1. - abs(dot(N, normalize(v))), 2.6); float spot = pow(max(0., dot(N, normalize(vec3(-.45, .55, .7)))), 60.); gl_FragColor = vec4(vec3(.55, .72, 1.) * rim * .9 + vec3(1., .95, .85) * spot, 1.); }` }), world)
    let whirl = 0, fall = 0, last = 0
    return (step, age, t) => {
      const dt = Math.min(.1, Math.max(0, t - last)); last = t
      if (age < .25) whirl = 1
      whirl *= Math.exp(-dt * .9); fall += dt * (.06 + whirl * .2)
      world.rotation.z = Math.sin(t * 22) * .09 * Math.max(0, whirl - .45); world.position.x = at.x + Math.sin(t * 27) * .05 * Math.max(0, whirl - .45)
      seed.forEach(([a, rad, f], i) => { const k = (f + fall * (.5 + rad)) % 1, b = a + t * whirl * 3; pos.set([Math.cos(b) * rad, .46 - k * .82 + Math.sin(t * 5 + a) * .05 * whirl, Math.sin(b) * rad], i * 3) }); sg.attributes.position.needsUpdate = true
      const up = n => step > n ? 1 : step === n ? ease((age - .4) / 1.2) : 0
      ;[[tree, 1], [bird, 2], [lily, 3]].forEach(([m, n]) => { const k = up(n); m.visible = k > 0; m.scale.setScalar(Math.max(.001, k + Math.sin(k * Math.PI) * .2)) })
      lily.rotation.z = Math.sin(t * 1.2) * .05
      warm.material.opacity = up(1) * .3 + up(3) * .4
    }
  }

  // ---- Post Office: her envelope is postmarked, sealed, and given to her ----
  function post(g) {
    const env = new THREE.Group(); g.add(env)
    const EW = 1.05, EH = .68
    const face = draw(1024, 664, (c, cw, ch) => {
      c.fillStyle = '#e8dcbc'; c.fillRect(0, 0, cw, ch); for (let i = 0; i < 1400; i++) { c.fillStyle = Math.random() < .5 ? '#0000000c' : '#ffffff30'; c.fillRect(Math.random() * cw, Math.random() * ch, 2 + Math.random() * 9, 2) }
      c.strokeStyle = '#231a1b33'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, ch); c.lineTo(cw / 2, ch * .5); c.lineTo(cw, ch); c.stroke()
      c.strokeStyle = '#a82424'; c.lineWidth = 10; c.strokeRect(22, 22, cw - 44, ch - 44)
      c.fillStyle = '#231a1b'; c.textAlign = 'center'; c.font = `190px ${F.hand}`; c.fillText(ROOMS.post.to, cw / 2, ch * .55); c.font = `italic 44px ${F.body}`; c.fillText(ROOMS.post.where, cw / 2, ch * .7)
      c.fillStyle = '#a82424'; c.fillRect(cw - 210, 60, 140, 170); c.strokeStyle = '#e8dcbc'; c.lineWidth = 6; c.setLineDash([10, 10]); c.strokeRect(cw - 210, 60, 140, 170); c.setLineDash([]); c.fillStyle = '#e8dcbc'; c.font = `90px ${F.mast}`; c.fillText('1d', cw - 140, 180)
    })
    plane(EW, EH, mat(face, { side: THREE.DoubleSide }), env)
    const mark = plane(.34, .34, cut(draw(256, 256, c => { c.strokeStyle = c.fillStyle = '#15121acc'; c.lineWidth = 9; for (const r of [116, 92]) { c.beginPath(); c.arc(128, 128, r, 0, 6.3); c.stroke() } c.textAlign = 'center'; c.font = `44px ${F.mast}`; c.fillText(POSTMARK, 128, 142); c.fillText('1896', 128, 190) }), { alphaTest: .1 }), env, .2, .13, .004); mark.visible = false
    const stamp = new THREE.Group(); g.add(stamp)
    turned([[0, 0], [.14, 0], [.14, .06], [.05, .09], [.035, .2], [.08, .28], [.075, .33], [0, .35]], ['#2a130b', '#5a2e1a', '#c99a6a', '#7a4428', '#2a130b'], stamp)
    const seal = new THREE.Group(); env.add(seal)
    turned([[0, 0], [.125, 0], [.14, .012], [.1, .034], [0, .03]], ['#4a0c0c', '#a82424', '#ff8a70', '#a82424', '#4a0c0c'], seal).rotation.x = Math.PI / 2
    const heart = new THREE.Shape(); heart.moveTo(0, -.055); heart.bezierCurveTo(-.11, .015, -.05, .085, 0, .033); heart.bezierCurveTo(.05, .085, .11, .015, 0, -.055)
    mesh(new THREE.ExtrudeGeometry(heart, { depth: .01, bevelSize: .006, bevelThickness: .008, bevelSegments: 2 }), colour('#c94a40'), seal, 0, -.005, .034)
    seal.position.set(0, -.19, .004); seal.visible = false
    const sheet = LETTER.length ? plane(1.25, 1.6, mat(draw(800, 1024, (c, cw, ch) => { c.fillStyle = '#f2e8cc'; c.fillRect(0, 0, cw, ch); c.fillStyle = '#231a1b'; c.textAlign = 'center'; c.font = `52px ${F.hand}`; LETTER.forEach((l, i) => c.fillText(l, cw / 2, 130 + i * 84, cw - 80)) }), { side: THREE.DoubleSide }), g) : null
    const glint = light('#ffe2a0', 1.9, 0); env.add(glint); glint.position.z = -.05
    return (step, age, t) => {
      // she lifts it from the counter: it stands a little, facing her
      const give = step >= 3 ? ease(age / 1.6) : 0
      env.position.set(0, TOP + .42 + give * .48 + Math.sin(t * 1.4) * .012, -3.5 + give * .8); env.rotation.set(-.32 + give * .26, Math.sin(t * .7) * .05 + (give ? Math.sin(give * Math.PI) * .5 : 0), Math.sin(t * .9) * .015 - .03 * (1 - give))
      glint.material.opacity = give * .35
      const down = step === 1 ? ease(age / .45) * (1 - ease((age - .65) / .5)) : 0
      stamp.position.set(.68 - .42 * down, TOP + .02 + .62 * down + Math.sin(Math.min(1, down) * Math.PI) * .35, -3.6 + .14 * down); stamp.rotation.x = 1.15 * down
      mark.visible = step > 1 || (step === 1 && age > .45)
      const wax = step > 2 ? 1 : step === 2 ? ease(age / .7) : 0
      seal.visible = wax > 0; seal.scale.setScalar(Math.max(.001, wax + Math.sin(wax * Math.PI) * .45)); seal.position.z = .004 + (1 - wax) * .5
      if (sheet) { const out = step >= 3 ? ease((age - 1.4) / 1.6) : 0; sheet.visible = out > 0; sheet.position.set(0, TOP + .7 + out * .25, -3.3 + out * .75); sheet.scale.set(.85 * out + .001, .85 * out + .001, 1) }
    }
  }

  const MAKE = { shop_post: [post, 'int_post', 'people_2', ROOMS.post], shop_choc: [chocolate, 'int_choc', 'people_1', ROOMS.choc], shop_globe: [globe, 'int_globe', 'people_3', ROOMS.globe] }
  return w.stops.map(stop => {
    const [make, inside, keeper, words] = MAKE[stop.art], room = shell(stop, inside, keeper), play = make(room.g)
    // the painted front, as two doors hinged at its edges
    const src = stop.card.flap.children[2], fw = src.scale.x, fh = src.scale.y, map = src.material.map
    const doors = new THREE.Group(); doors.position.copy(room.g.position); doors.rotation.copy(room.g.rotation); doors.visible = false; scene.add(doors)
    const leaves = [1, -1].map(s => {
      const geo = new THREE.PlaneGeometry(fw / 2, fh), uv = geo.attributes.uv
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) / 2 + (s < 0 ? .5 : 0))
      geo.translate(s * fw / 4, fh / 2, 0)
      return mesh(geo, new THREE.MeshBasicMaterial({ map, alphaTest: .5, side: THREE.DoubleSide }), doors, -s * fw / 2, 0, 0)
    })
    const last = words.sip ? 4 : 3 // the chocolate house has one tap more: she drinks it
    let step = 0, since = 0, now = 0
    const world = v => room.g.localToWorld(v)
    return {
      words, door: world(V(0, 2, 1.8)), seat: world(V(0, 2.5, .15)), aim: world(V(0, 1.72, -3.6)),
      get step() { return step }, get done() { return step >= last }, get age() { return now - since },
      // one more step of the game (a tap, or nobody has tapped for a while)
      next() {
        if (step >= last || (step && now - since < 1.3)) return false
        step++; since = now; buzz(step === 3 ? [25, 50, 25] : 20); step === 3 ? sfx.chime() : step > 3 ? sfx.wipe() : sfx.crack(); return true
      },
      // k: 0 in the street, 1 inside
      update(k, t) {
        now = t; const open = ease(k * 2)
        room.g.visible = doors.visible = k > .002
        if (k > .002) stop.card.group.visible = false
        leaves.forEach((l, i) => l.rotation.y = (i ? -1 : 1) * open * 1.72)
        if (!room.g.visible) return
        room.lamp.material.opacity = .4 + .04 * Math.sin(t * 9) * Math.sin(t * 5.3)
        room.man.rotation.z = Math.sin(Math.floor(t * 12) / 12 * 1.6) * .014
        play(step, now - since, t)
      },
    }
  })
}
