> New chat: read docs/HANDOFF.md first. It overrides this file.

# THE DOT ON THE i : master handoff (read this first, only this)
You are continuing a build. Do ONLY the next unchecked phase. Do not re-plan. Reply briefly.

## Who and why
From Aditya, for Alice (20; also "Alsu", "jaanu"). They can't be together this Christmas. Last year's date went badly; they parted, are close again, not committed. Make Christmas feel special again, gently. Never mention last year; no apology, no ask. At most one silent nod (a page mended with gold tape). Phone portrait first, excellent on laptop. Deadline: night of 24 Dec 2026.

## Quality bar (his earlier "flower" site, which worked)
One idea executed deeply. Actions, not buttons. Text timed like film titles: one line at a time, placed with care, never over the focal object. All words/timings in src/content.js. Finale: close/far camera, staggered reveals, driven by the song. Sound + haptics together.
Must look nothing like it: no galaxy, pink/violet, sentence art, quiz, long-press, Cormorant/Jost.

## Rejected in v1/v2 (never repeat)
Cones/boxes/balls as trees, houses, people. Emoji. Button panels. Fixed top caption. Circular track, high god-view, camera under ground. Clipping-plane slicing as "tree growing". Flat CSS vector shapes. White-dot snow. Mirrored signs.

## Look
Victorian toy theatre at night: die-cut scraps, engravings, newsprint, wax, brass, candlelit paper. Ink #15121a, midnight #0f1a33, parchment #e8dcbc, vermilion #a82424, gold #b8924a. UnifrakturMaguntia (mastheads), IM Fell English (body), Pinyon Script (his voice), Anton (headlines). Brutalist layout, warm light, grain.
Realism = card thickness, torn white edges, fibre, real shadows, shallow focus, characters at 12fps with a silky camera.
CONTRAST RULE: the book is flat, close, quiet, warm. The ride is deep, cold, vast. The jump must shock: last page stands up, camera tips from top-down to eye level, sound opens from muffled to wide.

## Script
BOOK: cover + wax seal > Alice Gazette (tap ads, red pencil circles) > frosted window (rub to reveal) > little doors > paper dolls (dress her and him; outfits reappear on the ride) > robin steals her ticket (catch it) > tree catalogue (tap sapling, pinch height, drag ornaments, trace spiral for lights, flick topper, a locket per memory, wax stamp "send").
LEAP: station pops up, camera dives in. Punch ticket (her name), pull whistle cord.
RIDE: rail in the centre, camera on rails, build only what it sees. Top view of the track = cursive "Alice" (trace art_raw/alice_handwriting.jpg); hills are free. Three stops, each a full-screen interior + character + keepsake that hangs on her tree: Post Office (his letter; her wish folds into a star; navigator.share), Chocolate House (drop in, stir in circles), Snow-globe maker (shake or drag > memories). A paper "him" with a lantern is always one platform ahead.
FINALE (war-is-over.mp3, 213 s; cue seconds taken from v2 loudness, unchecked by ear):
0 lamps out one by one, tap | 8 gold-leaf particles build HER tree: trunk, branches, needles, ornaments in her order; unlit | 40 track spirals up the tree; windows light in sectors on the beat (he likes v2's glow, keep it) | 64 close pass of her shops | 80 climbing spiral, memories open as pop-ups | 118 rise; lights write A-l-i-c-e; the tree is the dot of the i, dark; she taps (auto after 6 s); all blazes | 160 last lines as a Gazette column, him beside her under the tree | 188 town folds flat, book closes, her tree in gold foil, save postcard.

## Tech
Vite + plain three 0.169. Book pages = 2D canvas textures on curling 3D meshes (src/book.js).
Page module: src/pages/x.js exports (ctx helpers) => { draw(g,t), down(x,y), move(x,y), up(), dirty } in 1024x1536 space; down() returns true to claim the gesture, otherwise it turns the page. Register it in src/main.js.
Art: drop into art_raw/, run `python3 tools/cut.py`; code uses public/art/<name>.png when present, else a drawn fallback. See docs/ART_LIST.md.
Tree = one config object in localStorage, identical everywhere. Finale clock = song.currentTime. DPR <= 1.75.
Dev URL: ?page=N (0 = closed cover).
Salvage from the v2 zip if attached: CUES + sector glow (src/main.js), tree config shape (src/tree.js).

## Phases (one per session; hours are wall-clock budget incl. art, testing and fixes)
[x] P1 (1.5 h) book engine, cover, Gazette, frost, doors. Done when: page turns feel like paper, all text readable at 390 px, no dead ends.
[ ] P2 (1.5 h) dolls, robin, tree catalogue, real 3D tree (instanced needle cards, no cones), particle build. Done when: no panel/buttons; reload keeps the exact tree.
[ ] P3 (2.5 h) leap, ride, 3 shops, characters. Done when: camera never leaves the rail or goes under ground; the leap feels huge.
[ ] P4 (1.5 h) finale, ending, keepsake, sound mix, phone frame rate, Netlify deploy. Done when: every cue lands with the song.
If late, cut in this order: robin, dolls, one shop. Never cut the finale.

## Session rules (limits are tight)
Never read the mp3, lockfile, node_modules, dist. Test by screenshot at 390x844 and 1440x900. Near the limit: stop, write STATUS, send the zip. Always end with a project zip (no node_modules/dist).

## Prompts, workflow, screenshot tool
docs/PLAYBOOK.md (P2 and P3 are split into A and B there). Screenshots: tools/shot.cjs.

## STATUS
P1 built and tested in headless Chromium at 390x844 and 1440x900: seal, page turn, wipe, doors; no JS errors. NOT tested: real phone, iPhone audio, frame rate.
P2 notes: add new pages before ticket() in src/main.js `pages`, and a matching line in BACKS. ticket.js text is a placeholder.
To view without Node: drag dist/ onto Netlify Drop. After code changes: npm i && npm run build.
Tree page (src/pages/tree.js) done: 2D toy-factory drag and drop + wax stamp. Saves localStorage 'tree' = {v:1, items:[{k,u,v}], sent}; k 0-11 = public/art/ornaments_(k+1), 12 = star; u = -1..1 across the tree, v = 0 bottom..1 top.
Decision: NO 3D tree before the finale. Finale builds it in 3D from this config. Dolls, robin, pinch and spiral dropped for time. Next: short leap + finale with the song.
r2: page order cover > gazette > tree > window > doors > ticket. Lights (0-3) and snow saved in 'tree' config; finale must use them. Optional art: delivery_truck, fir_branch_snow, topper.
P2A done: dolls (src/pages/dolls.js, saved in localStorage 'outfits'; reuse with stand()/doll() on the ride), robin (src/pages/robin.js: peeks on gazette/window/doors, steals ticket). Art re-cut: tools/cut_wardrobe.py. Still missing: leap, ride, shops, finale.
r3: art converted to WebP (public + dist + tools). art_raw kept out of the code zip; get it from xmas_v5.zip only if re-cutting. gazette_pic never existed (fallback; harmless 404). Next: short leap + finale.
r4: dolls redone (single cut-out outline, V sticks, name tickets, taped wardrobe). Arms-down only; smile = face swap. dist was spliced, not rebuilt: run npm run build when online.
r5: dolls shadows baked, 3fps redraw when idle, clothesline wardrobe. Phone performance unverified.
r6: fit/layer numbers in src/pages/fit.json, preview with python3 tools/fit.py (writes /tmp/h.jpg, m.jpg). Raised-arm art when he smiles. Jeans tapered in cut_wardrobe.py.
r7: hats removed; separate head/hair/hand pieces cut in cut_wardrobe.py.
r8: split shoes (fit.json feet), trimmed scarf neckline, raised sleeves fitted by left/top. One zip from now: source + dist (drag dist/ to Netlify).
r9: paper dolls now wear whole premade outfits (6 hers, 5 his; 0 = pyjamas), picked from a clothes-only line. Art: art_raw/outfits_*.png -> python3 tools/cut_outfits.py. Old layer art, fit.json, fit.py, cut_wardrobe.py removed. localStorage outfits = {her:n, him:n}.
r10: dolls page has wood background (public/art/wood.webp), no name tickets, dolls lean along V sticks; star rides the belt; "Off it goes" slaps on; window lorry is a blurred sprite (kit.blur) behind the text, half below the sill.
r11: batch A art in (art_raw + public/art; snow = snow2). Street look test: ride.html + src/ride/{street,preview}.js (npx vite, open /ride.html). Awaiting his approval of the screenshot; then leap, ride (rail from handwriting), finale; shops plug in later. No dist until asked.
r12: leap, ride, 3 doorstep stops, finale BUILT (src/ride/: world, ride, path = his handwriting, shops = plug interiors via `interior`). Words in content.js RIDE/FINALE (last lines are placeholders). Dev: ?page=6, ?ride=0..1, ?finale=seconds, add &fast for slow headless. Tested headless 390x844 only; not tested: real phone, iPhone audio, frame rate, cue timing by ear, postcard share. Left: shop interiors, his words/photos, device test, dist.
r13 (Phase A, book): cover = pull ribbon down; font Germania One; pages cover, gazette(sign the job), tree, wish, see-it-off window, match doors (4th door), wrap up, cocoa, ticket (destination secret). Errand strip + handover slips + 75s auto-unlock in main.js. Wish shows in finale; finale tap strikes the match. Tour stays a surprise. Next phase: the tour (his feedback).
