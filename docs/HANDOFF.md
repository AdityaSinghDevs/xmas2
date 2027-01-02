# HANDOFF: read this first (new chat)

> v205: resume keeps parchments hung; checkpoint only from T 162.
> v204 (2 Jan): her laptop reloads after the town line. Freed book memory once the ride draws (main.js closeBook); crash recovery (src/resume.js, only after the gathering starts: 3 returns before it, 2 at his line, then the letter; keeps tree/outfits). Headless tests only; her laptop not confirmed.
> v203 (31 Dec): flocks and their camera swing round the clock tower (fetch.js, simulated only). Final lines (AFTER.notes, PARADISE, FOREVER, SAVE_GUIDE) stay on screen and are in picture + GIF. Wish sends on tying (wishSend.js). No dist built.
> v202: his parchments in. She uses desktop only. Next: poetic AFTER.notes.
> v201: his letter and end lines in. Next: suggestions for parchments and AFTER.notes (NOTES_FIXES log).
> v196: Santa first pass farther; pre-museum music minimal (needs his ear). Next: his letter.
> v195: museum caption 4 added, hall turn fixed before plate 7. Next: his letter (ENVELOPE.letter).
> v194: museum reordered and captioned; next his letter (ENVELOPE.letter).
> v193: GATE.at 00:15 to match the text. Next: his writing (museum captions, then letter).
> v192: his rewritten content.js in (camera captions, shop lines, gate text). Gate text says 12:15, GATE.at is 00:10. Open: GALLERY captions.
> v191: camera is 3D with dust and soft shadows. Open: GALLERY captions.
> v190: his photos are in the camera (public/camera, CAMERA.photos). Open: GALLERY captions are placeholders.
> v189: clock-tower camera keeps the clock in frame on phone (towerCam `narrow`, flight.js).
> v188: notes.js is stripped from the built site (vite.config.js). Built-site sweep of pages, ride points and all three shops: no errors. Camera from last parchment to top view measured smooth.
> v187: letter unfolds in thirds (K9).
> v186: camera rebuilt (K10). Captions in CAMERA.photos are still placeholders. Next: K9.
> v185: GIF circle fixed. Next: K10, K9.
> v183: Santa on the climb + swell, own ride music (src/ride/music.js), build-up, town line, new midnight. Next: K3, K5, K10, K9.
> v181: GIF/picture layout fixed. Next: K7, K8, K11, K3, K5.
> v180: sharper gathering (K4, unconfirmed). Next: K3, K5.
> v179: K6 done. Next: K3, K5; K4 needs his screenshot.
> v178: K1 font, K2 done. Next: K6, K4, K3, K5.
> v177: session 3 done except K14, K16. Next: K1.
> v175: work list is NOTES_FIXES section K (3 sessions), start at K1.
> v174: vintage camera (ride/camera.js, CAMERA in content.js).
> v173: GIF circle done on phone view. Next: vintage camera; check GIF on laptop.
> v172: GIF circle built but switched off (see NOTES_FIXES log).
> v171: clock climb framing done. Next: GIF circle, vintage camera.
> v170: moon line, tower circle camera. Next: climb framing, GIF circle, vintage camera.
> v169: finale crash from v166 fixed, GIF done. Do not send v166-v168.
> v168: envelope page fixed, last line centred (unseen). Next: GIF, clock tower, moon line (NOTES_FIXES J).

> **CURRENT WORK: `docs/NOTES_FIXES.md`** (Aditya's 50 notes, batches A-H, plus I: the New Year door; order A, I, B-H). Start there. Carry on without waiting for approval; it overrides older copy and plans.

**NEXT WORK: docs/FINAL_PLAN.md S12 (visual edits and quality). S1-S11 done. Latest notes are the last section here.**

**Current work list: docs/FIXES.md (phases A-I). A-H built; next is I, the real phone (sections 14-17).**
Current build: r18 (25 Dec 2026). **For the tour, museum, tree and finale, docs/TOUR_PLAN.pdf wins over this file.**
TOUR_PLAN phases 1-3 were built (sections 8-10); FIXES supersedes its order. **This file is the source of truth.** Where MASTER.md, PLAYBOOK.md or ART_LIST.md disagree, this wins.
Read this, then open ONLY the files your task touches (section 5). Do not read the whole project.

## 1. What it is
"The Dot on the i": a phone-first web gift from the user (Aditya) to Alice. A paper toy-theatre scrapbook that becomes a
train ride through a paper town and ends on her tree. Three.js + canvas 2D, Vite, no backend.
Rules of the gift: warm and close in the book, then cold and vast on the ride. Never mentions last year. Asks nothing of her.
The town tour stays a SURPRISE: the book only ever says "go after your tree".
It is given on New Year: the in-story date is 31 Dec 2026 (STORY.md, "New Year shift").

## 1b. The standard: what his old site did (match the craft, never copy the look)
Old site ("for-alice": React Three Fiber lily made of "I love you" sentences). Studied from its source on 25 Dec 2026, not run.
Flow: one pulsing light ("touch the light") -> soft letter pages -> little quiz, bunny and puppy to catch -> hold a seed
(heartbeat quickens, song swells) -> lily assembles for 30 s -> typed words -> camera tour of the petals -> pull-back,
everything ignites, glitter -> she taps -> flower comes apart into butterflies -> re-forms -> lines, heart, poem, her keepsake.

**Why it felt romantic and majestic (apply each one here):**
1. ONE OBJECT, ONE MEANING. Everything is the lily, and the lily is made of his words. Here it is the tree: every ride moment feeds it.
2. ASSEMBLY IS THE SPECTACLE. Thousands of pieces fly curved paths, unfold on hinges and settle: stem, leaves, outer then
   inner petals. One 30 s timeline drives object AND camera (growthTimeline.js). Nothing pops.
3. ONE FLOWING CAMERA. A single Catmull-Rom spline, quintic ease, curved midpoints swinging outward, carries momentum from
   the free orbit. Hard cuts and flashes were tried and he had them removed.
4. REST, THEN REVEAL. Glide 3.5 s, hold 2.5 s; the words glow and their meaning appears at 80% of the travel.
   Personal and memory stops are guaranteed, spaced out, and longer memories rest longer.
5. ESCALATION LADDER. Quiet stops -> wide pull-back + one line -> quickening hops that stay lit -> spin while all ignites
   -> stillness and "tap" -> the burst -> return to whole -> quiet words. Each peak is bigger, with a breath before it.
6. THE TRANSFORMATION. Disintegrate into butterflies, each on its own path; some circle, some leave the screen, three big
   ones swoop at the camera; then all fly home. Surprise, scale and then restoration.
7. LIGHT IS THE EMOTION. Near-black stage, soft bloom, halos that STAY lit, reflective floor, glitter that builds from a
   few slow sparks to a storm, vignette, gentle sway: the final scene is never still.
8. SOUND AND TOUCH TOGETHER. Heartbeat + vibration (Android only), typing ticks, song swells with her hold, lighting
   timed to the song, her voice note over the ducked song at the end.
9. SHE DOES IT, BUT NEVER GETS STUCK. Touch, hold, tap; everything auto-advances. Afterwards she can orbit, zoom and
   tap any line. The ending saves a picture or GIF and offers a replay.
10. CLEANLINESS. One line of words at a time, typed or faded in; small UI; every word and timing in content.js.

**Them (tone for any new words; he rewrites finals himself):** Alice, also Alsu, jaanu, jaan, baby, "my lil Alice".
Playful, teasing English-Hinglish ("Sup baby", "kuchu", "hmph", "hihi"), tender underneath. His habits: worries at once
("Kyaaaa huaaaa?"), tells her to sleep on time, gets lost in her eyes, wants to spoil her, "you are my whole world".
Hers: telling him to sleep on time, sitting on his lap. Lilies are what she loves. The old site used Kashmiri lines and
"you're my paradise", with a promise he will be there however far (the lantern). The old memories (first kiss, waffles, Lodhi
Garden) are stale: he said NEVER use them here.

**Do NOT carry over (section 2 rejections still win):** pink/violet, galaxy sky, quiz, long-press, Cormorant/Jost,
sentence art, the lily or butterflies as such. Carry the principle into paper.
**Ideas for that, not yet approved by him:** tree assembles from flying die-cuts and gold leaf; lit things stay lit; at the
peak the tree bursts into paper birds that sweep the camera, circle the town and return as its candles; one paper lily
hidden on the tree as a quiet nod.

## 2. How to work with him
- Persona: creative director + Three.js engineer + UX designer (PLAYBOOK.md section 2).
- He gives fixes in PHASES (docs/FIXES.md). Do the phase asked, completely.
- Short replies, economical code and tool use: session limits worry him. Do not build `dist/` until he asks.
- End a reply with: what changed, what is untested, what you need from him.
- Look: Victorian die-cut paper, stop-motion feel, layered parallax with shadows. Palette ink, midnight, parchment,
  vermilion, gold. Rejected: pink/violet, galaxy sky, white-dot snow (ride), flat vector shapes, boxes/cones/balls as objects,
  mirrored lettering. UnifrakturMaguntia was rejected (A looked like U, S like G): headings are Germania One.

## 3. Storyline as built

### Book (pages in order; `?page=N`)
The thread: the town's tree is gone, she takes the job, each page gets one thing ready.

| N | Page | What she does | Why it exists | Done when | File |
|---|------|---------------|---------------|-----------|------|
| 0 | Cover | pulls the ribbon tail down | opens the gift | pulled (3 short tries also work) | cover.js |
| 1 | The Alice Gazette | reads "THE TREE IS GONE", signs | gives her the job and lists it | signed | gazette.js |
| 2 | The Workshop | decorates the tree, sends it | makes the town's tree | 5+ pieces and sent | tree.js |
| 3 | Tie a Wish | picks or types a wish | travels with the tree, returns in finale | wish chosen | wish.js |
| 4 | See It Off | wipes frosted window, lorry leaves | proof the tree left | glass cleared | window.js |
| 5 | Find the Match | opens 6 doors | the tree left unlit; 4th door opened is always the match | match found | doors.js |
| 6 | Wrap Up Warm | dresses both paper dolls | she is going out after it | both dressed | dolls.js |
| 7 | Cocoa for the Road | stirs, drops 3 marshmallows | last thing to pack | 3 marshmallows | cocoa.js |
| 8 | Ticket | catches robin, punches, pulls whistle | departure; destination "a surprise" | whistle pulled | ticket.js |

- Errand strip (pages 2-7): tree, wish, send-off, match, wrap up, cocoa. Handover slip on pages 3-7 says what is next.
- A page is locked until done, unlocks anyway after 75 s (main.js).
- Robin peeks on pages 1, 4, 5; on 8 he steals the ticket (4 taps, or returns it after 14-20 s).

### Leap, ride, stops (the surprise)
**The rest of section 3 describes r13. Where it differs, section 8 and TOUR_PLAN.pdf are right.**
Whistle -> camera starts straight above, the town stands up like a pop-up, camera drops to eye level at the station.
The rail is HIS HANDWRITING of "Alice" (path.js). Camera on rails. A man with a lantern walks ahead.
Hold = faster. Tap the top of the screen = whistle. About 2 minutes (estimate, never timed).
Stops (tap door for an ornament keepsake; auto after 14 s; rides on after 9 s or a tap):
1. Post Office (at .27) "There is a letter here with your name on it." -> "Keep it. I meant every word."
2. Chocolate House (.53) "One cup, already paid for." -> "Drink it warm."
3. Snow-Globe Maker (.78) "He keeps small days in glass." -> "This one is ours."
End: "The line ends here." -> tap to put out the lamps (starts the song).

### Finale (seconds on war-is-over.mp3; `?finale=T`)
| T | What happens |
|---|--------------|
| 0-8 | lamps out one by one |
| 8-40 | gold dust builds HER tree (her ornaments + 3 keepsakes) |
| 40-64 | town windows light in sectors, camera orbits |
| 64-80 | close pass of the three shops |
| 80-118 | climbing spiral; pop-up cards from 84: palm photo, her wish, "the cocoa is still warm" |
| 118-160 | rise until the lights write "Alice"; her tree is inside the heart over the i |
| 134 | "tap to strike your match" (auto at 140): tree and heart blaze |
| 160-188 | back down; both dolls by the tree; Gazette with his last words |
| 188-194 | town folds flat |
| 194+ | lit tree stays; tap saves/shares a postcard |

## 4. Open items
Placeholder wording (all written by Claude, he has not rewritten it): everything new in content.js, including
`FINALE.last` (his last words, signed "Aditya") and the shop lines in ride/shops.js.
The Post Office promises a letter that does not exist yet.
Not built: shop interiors (hook `interior` in shops.js; prompts for int_*.png, sheet_people, sheet_keepsakes are
"Batch D" in the earlier prompt list, art never sent). No photos of the two of them yet (`PHOTOS`, public/photos).
Never tested: real phone, iPhone audio, frame rate, song timing by ear, postcard share, typing an own wish,
the wish card in the finale, one full run cover-to-end. Testing was headless 390x844 stills only.
No replay/reset control: clear localStorage to start fresh.

## 5. Change map: "he asks for X -> open Y"
| Ask | File |
|-----|------|
| any book wording | src/content.js (ride words: RIDE, FINALE at the bottom) |
| shop names, lines, positions, keepsakes | src/ride/shops.js |
| page order, locking, errand strip, handover slips, page turn, desk, camera | src/main.js (handover text: FLOW in content.js) |
| one book page | src/pages/<name>.js |
| instruction slip above the book (each page's `cue` getter feeds it) | src/slip.js |
| robin | src/pages/robin.js |
| page-turn geometry | src/book.js |
| fonts, colours, paper texture, sounds, blur | src/kit.js (font imports in main.js) |
| town layout, houses, trees, lamps, rail, horizon, roofs, finale tree model | src/ride/world.js |
| leap, ride speed, camera, stops, lantern man, finale timeline, pop-ups, postcard, overlay text style | src/ride/ride.js |
| shape of the rail / the name in lights | src/ride/path.js (STROKE rail, LIGHTS sky, DOT heart) |

## 6. Code notes
- Book: each page is a 1024x1536 canvas. A page object = {dirty, draw(g), tick(), down(x,y)->bool, move, up, done, locked}.
  Set `dirty` to redraw. main.js wraps draw() for pages 2-7 to add the strip and slip.
- Adding/removing a page: update `pages`, `tasks`, the i<1||i>7 range, robin `on(i)` indexes, FLOW.errands/next, BACKS.
- Ride: main.js dynamic-imports ride/ride.js on whistle; it takes over the render loop and pointer handlers.
  One scene. No live shadows (phones freeze): cards carry baked shadow, cut edge and window glow. Distance culling.
  path.js coordinates are pixels of the cropped handwriting photo; W2() maps them to the ground.
- art(name) loads public/art/<name>.webp; missing art falls back to drawings.
- localStorage keys: tree (v, items{k,u,v}, sent, lamps, snow, hue; k=12 is the star), outfits {her,him}, wish.
- window.js still exposes recall() on main.js's `win`, now unused.

## 7. Art, tools, run
- art_raw/ source (magenta #FF00FF = cut-out) -> `python3 tools/cut.py` -> public/art. `sheet_x.png` splits into x_1..n.
  cut.py redoes everything in art_raw, so for new art move the old files aside first.
  Dolls use tools/cut_outfits.py (needs opencv). The zip leaves out most ride source art; the cut webp files are kept.
- Image prompts that worked: "Victorian 1890s chromolithograph die-cut paper toy-theatre scrap ... thick white die-cut
  border, no cast shadow, no text, no pink, flat pure magenta #FF00FF background"; sheets: pieces well apart.
- public/art/palm.webp is his photo of "Alice" on torn paper in his palm. cab.webp is unused (blocked the view).
- Run: `npm i && npm run dev` (serves on the network for phone testing). Build: `npm run build` (netlify.toml present).
  An old dist/ may exist locally: stale, ignore it.
- Dev URLs: ?page=N, ?ride=0..1, ?finale=seconds, add &fast when screenshotting with slow headless GL.

## 8. Tour rebuild progress (Phase 1)
Done (r14): rail = RAIL in ride/path.js (his stroke, loop tips opened; min radius 7; lights still use STROKE), 4 bridges, ride starts at
START=56; every card checked against the whole line (window.__clear in dev; `node tools/check_route.mjs`); station arch over the line;
shops placed clear; his doll waits with a lantern at each platform (never walks), her doll at station and stops; keepsake ornaments removed.
"My doll should appear" was read as HIS doll; both are in. The plan read it as hers.
Done (r14b): ride/song.js (Web Audio clock, stops loop 4 bars), needle tap starts the song, train paced to reach the end by the
peak, tree starts itself at SONG.peak (content.js, set by ear), finale re-timed by CUES with one continuous camera, shop close
pass removed. Full unattended headless run reached the end; song audible there. Dev: ?tour, ?ride=0..1, ?finale=seconds after peak.
Done (r14c): a tap at a shop door glides the camera up to it and back (no interiors yet). Phase 1 is complete except the
museum stand-in, left for Phase 3 on purpose (needs his photos + gramophone art); until then "tap to start the music".
Next: Phase 2 (tree 3x taller and fuller, ornaments, name reveal at an angle with visible town). Art: fir_branch_snow
(already in public/art), tex_bark.
Untested: real phone, frame rate (rail now 1255 units, about 1500 cards, only nearby drawn), a full run.

## 9. Phase 2 progress (25 Dec)
Done: tree x1.75 (1200 boughs + snowy outer layer, tiers unfurl with overshoot, trunk never ahead of boughs); houses fold
away under and in front of it; horizon ring hidden when high; name read at ~55 deg; ending camera wider.
docs/TOUR_PLAN.pdf has a new last page (approved addendum, 8 points).
Checked: 390x844 headless stills of tree, name and ending; no page errors.
Next: dolls bigger/higher (Gazette covers their legs); town under the name is plain dark; ornaments remade (still white-edged);
candles, the breath before the peak, paper robins, paper lily.
Untested: motion (growth, fold, camera moves), laptop view, real phone, frame rate (1500 boughs now).
Batch 1 art wired (25 Dec): public/art has new ornaments (10 shapes over 12 slots, white edge gone), tex_bark, snow bough,
topper, candles_, flames_, robin_, goldleaf_, lily. Raw sources are with Aditya, not in art_raw.
Phase 2 now also has: lone candle before the tree, flickering candles, robins burst (T 163-179) and return as candlelight,
paper lily, bigger dolls, dimmer night sheet so the town shows under the name.
Checked (390x844 stills): robins, candles, dolls, town under name. NOT seen: the lone candle moment (check first).
Not done: tap a light to revisit (needs the places). Next: Phase 3 (museum), needs art batch 2 and photos.

## 10. Task log (one line each)
- Phase 1 spine, song clock, route, dolls: done (museum was a stand-in).
- Phase 2 tree, new art, candles, robins, lily, name at a slant: done; lone candle not yet seen; tap-to-revisit waits for places.
- Phase 3: 3D lathe gramophone + pop-up photo hall (src/ride/museum.js), 12 photos in public/photos (PHOTOS; 1st also shows behind
  the book's frosted window). Seen as a still only. Left: photo tap-to-enlarge, one line per photo, wish/lorry/cocoa cases, wider frames fit for ovals.
- Batch 4 art cut into public/art (int_*, people_, elf_, child_, snowman_, skater_), NOT used yet, not checked. Raw art stays with Aditya.
- Direction from him: build props and shop rooms in real 3D (must not look cheap); cut-outs for people/children.
- Next: Phase 5 shop rooms in 3D, then Phase 4 town, Phase 6 life. Batch 3 art not made (town can be 3D instead). Real-phone test pending.
- 25 Dec: his review split into FIXES phases A-I (docs only, no code change). A item 2 (both sides on phone) awaits his yes.
- 25 Dec r15, FIXES A done: instructions moved off the pages to a die-cut slip above the book (src/slip.js; page `cue` getter returns
  text or [text, small text]); phone shows the whole spread on a page turn, then leans into the live page (fit() in main.js);
  photo removed from the frosted window. Checked headless 390x844 and 1440x900, no page errors. Untested: real phone, the slip's
  motion, touch accuracy while the camera is still leaning. Next: B.
- 25 Dec r16, FIXES B edits (syntax-checked ONLY; npm install failed, never built or seen): song plays twice, tree at 273.3 s
  (no stop loops); CUES stretched to 149 s; synth jingles during leap/station; train paced 3.5-14 u/s; his doll at random
  spots, never at shops; 3D brass lantern (hand position unverified); camera jumps at cue 8 and 118 joined.
  Open in B: pop-in of cards/glows when the finale starts or descends (with D); needle still at the station, so jingles are
  short until C moves the museum mid-route. Next: verify B on a phone, then C.
- 25 Dec r17, FIXES C written (syntax-checked ONLY, never built or seen): museum.js is a wine-red ribbon hall along the line at
  36% of the route; gramophone corner in the dark, needle (auto 9 s) starts the song; slow glide, one wall then the other; tap
  holds at a photo (8 s max); frames moulded to each photo; captions in content.js CAPTIONS (placeholders). Station needle and
  folding walls removed; cards within 4.5 of the hall are removed (leaves a strip seen from above; fill in D). art frames_*
  and tex_museum_wall now unused. Next: run B+C, fix what shows, then D.
- 25 Dec r18, FIXES D written (syntax-checked ONLY, never built or seen): new src/ride/town.js = 3D folded-paper houses
  (tiled instances) and firs out to about 250 units, infill houses that rise in high views, gold ribbon on the rail lit behind
  the train, town wave from the tree at cue 40-152. 760 fir cards and flat roof quads removed; cards fold instead of vanishing;
  horizon ring sinks instead of blinking off. Name: his handwriting lights stay over the ribbon (rail alone reads wrong at the c).
  Per Aditya, B and C count as done (they were also never built). Next: run it on a phone, fix, then E.

## 11. Phase E (25 Dec). Package installs blocked: syntax-checked ONLY, never built or seen
- E1 done: 2600 gold flakes circle (T 6-14), gather into the tree shape (T 14-26), tree grows out (T 24-42). Camera further
  back before T 118, which also removes a jump there. Pop-ups placed relative to the camera.
- Next: E2 (3D ornaments, candles, fairy lights), E3 (tree bursts into birds).
- E2 done: src/ride/ornament.js = 3D baubles/bells (lathed from her art), cane, bow, star, brass candles, fairy-light wires (her count and colour).
- E3 done: at T 62-88 the tree breaks into 240 robins from its own boughs while the camera pulls out and circles; they fly
  home and the candles light. Replaces the old robins at T 163. Pop-ups now start at T 90.
- E is written, NOT verified. Next: build it (`npm i && npm run dev`, ?finale=seconds after peak, F at T 8-40 is 5-32 s,
  T 62-88 about 43-59 s), fix what shows, then F.

## 12. 25 Dec, after r18
- Aditya counts A-E as done. `npm ci` + `vite build` pass (compile check only, to a temp folder; nothing run or seen).
- Before F: study the OLD site's source (lily assembly, camera tour, zoom smoothness, glitter, butterflies). He wants the
  new grand finale at that standard. Waiting for him to attach it.

## 13. Finale standard, from the OLD site's source (read 25 Dec, not run). Use for F; no need to reopen it.
Source zip: alsu-clean-copy (growthTimeline.js, CameraController.jsx, Tour.jsx, Glitter.jsx, shaders/wordShaders.js).
- ASSEMBLY: one 30 s gsap timeline drives object AND camera. Overlapping sine.inOut tweens (stem 1-14.5, leaves 4.5-16,
  bloom 14-24, sway 22-26); camera circles az 32->236 deg, radius 4.2->13, follows the growing tip, then releases it.
- CAMERA: one centripetal Catmull-Rom for position and one for look-at. Quintic ease per leg; midpoints pushed outward
  (2.2) so it arcs; first leg carries the free orbit's velocity; holds still creep (f += 0.06); up-vector eased per leg.
- RHYTHM: glide 3.5 s / rest 2.5 s, longer on memories; pull-back 5 s + 3 s hold; 20 hops speeding 0.55->0.25 s.
- IGNITION: pull out 3.5 s while spinning, 2.5 s before the first light, then 7 s of each piece lighting at its own random
  threshold with a white flash; lit stays lit; spin eases out, then "tap". No hard cuts (he had them removed).
- GLITTER: 1600, additive 4-point stars + short streaks, twinkle, burst ease-out then drift up, 3.2-5.8 s lives,
  builds over 3 s from slow to storm.
- TRANSFORMATION: each piece leaves on its own delay and arc (sin(pi*e)) into a flapping flight; 30% fly off screen and
  return; 3 hero ones swoop at the camera, 4 s apart, 6.2 s each, slower beat; 9 s aloft, then all fly home.
- POLISH: bloom threshold .86, intensity .35, breathing on the beat; vignette .6; FOV eases slightly; final orbit + sway.

## 14. 26 Dec: E built, run and fixed (supersedes section 11's "not verified")
- Fixed: her ornaments/candles/fairy lights were buried in the boughs (now outside, larger, lit from the time the tree
  completes, her side turns with the camera); lone candle stands on the snow; gold flies as three revolving ribbons; front
  houses face the camera and lie down instead of showing as black edges; ride-to-tree handover no longer whips round
  (quaternion turn over 10 s); wider pull-back and bigger robins; smaller photo/wish pop-ups.
- Checked: headless stills at 390x844 (F 3-62) and 1440x900 (F 17, 40, 48); camera step scan F 0-92, no jumps.
- Untested: motion by eye, frame rate, real phone, song timing by ear, a full run from the ride into the finale.
- Next: F (name with depth, wider ending). Seen for F: the climb to the name is quick (about 40 units per half second).

## 15. 26 Dec: Phase F built and checked (xmas_v28)
- Name: src/ride/letters.js = raised gilt paper letters over LIGHTS strokes, written T 126-144 (cue time) with a red raised
  heart round the tree on tap; lit rail dims under them. Climb T 118-140 (quintic), angled view with slow sway.
  Tap window is now T 146-160 (auto 150). Town extends to x +-520, z -900..480 (sparser, bigger houses outside).
  Fixed town shader fog order (far houses were paler than the ground).
- Ending: camera much further back, lens shift lifts the scene above the Gazette, dolls larger, stand up like pop-ups and
  stay to the end; landscape puts the Gazette at the right.
- Checked: headless stills 390x844 (F 76-146) and 1440x900 (F 100, 135); camera step scan F 6-150, no jumps.
- Untested: motion by eye, frame rate (town is now about twice the instances), real phone, song timing, postcard save.
- Next: G (shop interiors), then H, I.

## 16. 26 Dec: Phase G built and checked (xmas_v29)
- src/ride/rooms.js: each shop front parts like theatre doors onto a 3D room (art int_*, people_*); camera glides in and
  back out. 3 steps each, by tap (drag also shakes), auto after 6 s; leaves 7 s after the last. Choc: two cups, steam heart.
  Globe: tree, robin, lily. Post: postmark, wax seal, envelope lifts to her. Words: ROOMS in content.js (placeholders).
- LETTER in content.js is empty. If Aditya gives his letter (one line per entry), it unfolds at the last step (NOT seen).
- Stops now cost about 30 s; train pacing allows for it. Dev: ?shop=0|1|2. Shop approaches are kept clear of houses.
- Checked: headless 390x844 and 1440x900 stills, all three entered, played, left. Untested: motion by eye, drag-to-shake,
  auto-advance, sound, real phone, full ride pacing with three visits.
- Next: H (people, snowmen, elves, skaters, Santa), then I.

## 17. 26 Dec: Phase H built and checked (xmas_v30)
- src/ride/life.js: about 40 small scenes along the line (runners with two snowball smacks, elves' light swag to tap or it
  lights at 12 ahead, snowman tipping his head, skaters on a pond, carollers). Jointed puppets at 12 fps; each pops up at
  30 ahead and stays. Train eases off near them (not when behind the song). Folded away in the finale.
  Puppet parts: tools/cut_puppets.py (child_, skater_, snowman_p_ from the sheets already in public/art).
- src/ride/santa.js: 3D sleigh and five reindeer. Flies about every 34 s on the ride (after the museum), and twice in the finale.
- Dev: ?hold freezes the engine for stills, ?santa=0..1 freezes a flight. No shots tool change.
- Checked: headless stills 390x844 (all five scenes, tap-to-light, Santa on ride and finale, shop still opens) and 1440x900
  (two). `vite build` passes. NOT checked: motion by eye, sound, frame rate, real phone, a full run (arrival on the peak
  with the slow-downs).
- Seen, not changed (D/F): around her tree and in the last shot the ground is bare where the town is folded away.
- Next: I (real phone). Open from TOUR_PLAN: her letter back to him (not built), his letter in LETTER, tap a tree light to revisit.

## 18. 26 Dec: his desktop review fixes (xmas_v31)
- Her doll no longer hidden at the station (no lamps/props at d 52-74). Second station where the line ends (train stops 13 short).
- Name: the gilt letters (letters.js, now only the heart) are gone. The rail itself lights end to end with bulbs, T 126-144
  (town.js trace). The A has no crossbar because the track has none. Supersedes section 15's name.
- Santa: one fly-past, then chimney (src/ride/santaplay.js, stuck then pops through) and gift drop in turn, 30 s apart.
  Train eases to 3.2 during the chimney. Finale has one pass only, dropping gifts. Dev: ?chimney=0..1, ?gifts=0..1 (with ?hold).
- Street scenes are hidden while she is inside a shop (skaters showed in the Chocolate House).
- Checked: 390x844 headless stills, vite build. NOT checked: motion, chimney/gift timing in a live run, finale gifts, laptop,
  arrival on the song peak with the new end stop.
- Next (his words): tree tour, stop-motion animation fixes, some dialogues, then "one more thing" (not told yet).
  Also owed: a doc mapping his review additions; all editable wording in content.js.

## 19. 26 Dec: crossbar and wording (xmas_v32)
- Finale name: a stronger light traces the whole lit rail, then writes the A's crossbar (CROSS; supersedes "no crossbar" above).
- All wording she reads is now in src/content.js (incl. SHOPS, POSTMARK, TAB_TITLE). PHOTOS/CAPTIONS are there too.
- Checked: 390x844 stills (name, cover, Gazette), vite build. Not checked: the drawing in motion, shop signs, postcard.

## 20. 26 Dec: story plan and clouds (xmas_v33)
- **docs/STORY.md is the approved story and build order.** It adds to the old "never mention last year" rule: still never name it.
- Built: torn-paper speech clouds (src/ride/clouds.js, words CLOUDS in content.js): train creeps at .9, view leans, tap moves on,
  3.2 s a line; no new Santa while one is up; pacing allows for them.
- Checked: 390x844 stills of three clouds, vite build. NOT checked: motion, tap, two-line hand-over, laptop, arrival on the peak.
- Next: shop/Post Office/book lines, the turn, envelope with chibi.png (his upload, not yet in the project), then tree tour
  and animation fixes.

## 21. 26 Dec: story lines, the turn, the envelope (xmas_v34)
- Lines: cocoa handover slip, Chocolate House first line, Post Office last line (content.js).
- Finale (cue T): rail trace undraws 160-168; her doll 172 (light drifts from the tree), townspeople 174 (life.js crowd),
  turn lines 172-186 (FINALE.turn), his doll 182, "FOUND" column 186-208, fold 208, closed 214.
- Envelope (src/ride/envelope.js, ENVELOPE in content.js): appears at 214, seal plays public/art/us_1..5.webp (pink hearts removed).
- Checked: 390x844 stills of the turn, column, envelope, opened frame 5; frames viewed as files. NOT checked: motion, the
  frame timing, saving a frame by long-press, laptop, song length against the longer ending, real phone.
- Next: tree tour, stop-motion animation fixes. STORY.md items 1-12 are in (museum captions still placeholders).

## 22. 26 Dec: tree tour plan (xmas_v35, docs only)
- Studied alsu-clean-copy source and v34 finale stills. Wrote docs/TREE_PLAN.md. No code changed. Next: T1.

## 23. 26 Dec: TREE_PLAN built, first pass (xmas_v36)
- ride/fx.js: finale bloom + vignette, camPath (smooth camera round the tree), pink heart. letters.js now unused.
- Finale has its own clock (rate eases, creeps at cue 60); CUES unused. Birds only on her tap (cue > 44). Song loops while waiting.
- Boughs spiral in, ornaments smaller, light pool, birds in 3 sizes + 3 hero passes, yellow name, lantern man art on the ride.
- Dev: ?finale=seconds (add &notap for the waiting state).
- Checked: 390x844 headless stills, vite build. NOT checked: motion, the tap itself, laptop, ending/turn after these changes, phone frame rate with bloom.
- Still open from TREE_PLAN: reflection, star-shaped glitter with streaks, ornaments arriving one by one + piece-by-piece ignition,
  taller trunk/garland/parcels, bird trails, calmer town behind the name, turn lines on a paper slip, speed-change scan, T7.

## 24. 26 Dec: rest of TREE_PLAN (xmas_v37)
- Added: star sparks with streaks + candle glints on the snow (fx.js starfall), ornaments drop in one by one, gold garland,
  robin trails, darker town under the name, turn lines on a paper slip, softer glow at the end, heart stays to the end.
- Checked: stills 390x844 (tap fires birds, build, turn, ending) and 1440x900 (tree); camPath speed scan smooth. The heart-to-end
  change is built only. NOT checked: motion, sparks at real frame rate, phone, sound.
- Not done: true mirror reflection (glints instead), taller trunk, snow drift and parcels (need art), T7 real phone.

## 25. 26 Dec: his art under the tree (xmas_v38)
- art_raw/sheet_parcels.png -> parcels_1..5; art_raw/snow_drift.png -> lace skirt (two, laid flat). 11 parcels pop in during the build.
- Checked: stills 390x844 (tree, ending with heart) and 1440x900 (tree). NOT checked: motion, real phone, sound.
- Left: T7 real phone run; taller trunk and true reflection not done.

## 26. 26 Dec: his ending and ride notes (xmas_v39)
- Tree always starts at song.peak (1:00 of 2nd play): on arrival, plays into the mark if within 4 s, else crossfade jump.
- Museum: hint "tap to stay with a picture", bars loop while held (auto release 30 s).
- Ending: townsfolk walk in from both sides, close zoom on her, he walks from the tree, hop + rising hearts, column later.
- Lantern man seldom, smaller, further off. Snow splats: up to 3, work while creeping, swipe wipes. Footstep ticks + chime.
- Checked: 390x844 ending stills; ride loads without page errors. NOT checked: late-arrival jump, museum pause/loop,
  snow throw and wipe, lantern spacing, sound, motion, phone.

## 27. 27 Dec: FINALE_VISION fixes (v40 plan, v41 name, v42 rest)
- Name: gold flowing light along his handwriting (path.js LIGHTS): pointed i, open c. DOT moved so tree+heart are the i's dot.
- Removed the giant candle; lace sheets -> snow mound; finer sparks; haze along the horizon.
- Checked: 1280x720 stills. NOT checked: phone view, motion, the ride past the moved tree clearance, real phone.
- Next: FINALE_VISION act 1 (robin flight) preview.

## 28. 27 Dec: track reshaped to the writing (xmas_v43)
- path.js RAIL = STROKE, RMIN 3.5 (was 7). Gold light drawn on the rail itself (unlit where he lifts the pen), crossbar extra.
- check_route: length 1060, min radius 1.8, bridges ok. Checked: name view + 3 ride stills. NOT checked: full ride in motion,
  sharp turns for comfort, every shop/stop clearance on the new shape.

## 29. 27 Dec: name view fixes (xmas_v44)
- DOT moved down to sit over the i. The c has a curled head (path.js HOOK, light only) and is now lit from the i: no unlit pen lift.
- Gold light is a richer golden yellow and stays lit after the camera comes down (narrower, dimmer, hidden behind houses there).
  Read his "doesn't retract... it stays" as: it should stay.
- Rail changed slightly at the top of the c (length 1060, bridges 2).
- Checked: headless stills, name view at 1352x727 and 390x844, ending at both; vite build. NOT checked: motion, the ride past the
  c and the moved tree, ride stops on this shape, real phone.
- Next: his further fixes, then FINALE_VISION act 1 (robin flight) preview.

## 30. 27 Dec: FINALE_VISION act 1, robin flight, PREVIEW only (xmas_v45)
- src/ride/flight.js: ?flight (dev; &at=seconds holds a moment; tap restarts with the song). 47 s + circling. NOT wired into the finale.
- (3D robin replaced in v46, see §31.) It had wings/tail cut from robin_1/robin_3, gold thread, station/Post/museum/Chocolate/Globe wake in
  own colours and send sparks to a swirl above the dot. town.js: spots() wakes windows in circles.
- Checked: 360x780 headless frame-by-frame video with song from file second 60; finale name still after the shader change.
- Not checked: real-time speed and frame rate, tap restart, laptop, his phone.
- Next: his notes on the flight, then act 2 (gathering, tap 1), which wires act 1 into the finale.

## 31. 27 Dec: flight robin is now his cut-out sheets (xmas_v46)
- art_raw/sheet_robin_flight.png, sheet_robin_views.png -> tools/cut_robin.py -> public/art/rb_*.webp (16).
- flight.js picks back/quarter/side/front from the camera angle; always drawn over the town; camera orbits to her side up high.
- Unused so far: rb_s8 (landing), for the robin that lands by her.
- Checked: 360x780 headless video frames. Not checked: real-time playback/frame rate, tap restart, laptop, phone.
- Next: his notes, then act 2 (gathering, tap 1), which wires act 1 into the finale.

## 32. 27 Dec: flight rework, his notes (smooth camera, whole town lit, sharp gold glitter from every house forming the tree)
- v47 (step 1): route is one smoothed sweep over the whole town; camera is a precomputed smoothed rig (RIG table). Stills only.
- Next: step 2 town wake, step 3 glitter (stars+streaks like old site's Glitter.jsx) into a tree shape.
- v48 (steps 2+3 done): every house has its own wake time (town.js aWake/uNow, dims while the tree forms); card houses dim
  until woken. src/ride/glitter.js: 40k GPU gold stars, burst per roof, circle, form a tree (~53-57 s). Old coloured
  sparks/beams removed. Checked: 360x780 headless 24 fps video. Not checked: phone frame rate (40k points is heavy),
  real-time playback, tap restart, laptop. Next: his notes; then tap 1 and wiring the act into the finale.

## 33. 27 Dec: flight step 1, streets (xmas_v49). Agreed: ONE step per reply; he tests, we don't until he agrees.
- flight.js: 4 low street runs on the straightest rail near her places (y 3.4, camera trails the bird's own path, smaller robin).
- content.js GLITTER controls; count 40000 -> 25000. Keep plain JS (no jsx), told him why.
- Build passes. NOT tested at all in a browser (his call): clipping, camera feel, street heights, flight length (may exceed 65 s).
- Next steps, in order: (2) only windows light + halo, some red, smooth fade-in; (3) clear gold river into the centre;
  (4) people and children coming out in the streets.

## 34. 27 Dec: step 2, lit windows (xmas_v50)
- town.js: 3D houses light windows only, ~22% red, halo points round every house, 1.8 s soft fade (flash removed).
- flight.js: card houses same: walls barely lift, window overlay fades in, halo sprite, every 5th red.
- Build passes only. NOT tested: shader in a browser, halo strength, cards without a window overlay, phone frame rate.
- Next: (3) gold river into the centre; (4) people and children in the streets. He tests after all steps.

## 35. 27 Dec: step 3, golden rivers (xmas_v51)
- glitter.js: stars join GLITTER.rivers (6) curling high bands into the middle; tighter ring; growing glow at the centre;
  tree forms at end+7 (was end+3.5) so arrival is seen first. content.js: rivers, swirl.
- Build passes only. NOT tested in a browser. Next: (4) people and children coming out in the streets, then he tests all.

## 36. 27 Dec: step 4, neighbours in the streets (xmas_v52)
- flight.js: ~40 puppets (child, elf) step from the house fronts ahead of the robin in the 4 streets; children jump, arms up.
- All four of his notes are now in. Build passes; NOTHING in steps 1-4 has been run in a browser. Next: he tests, then
  fixes, then tap 1 and wiring the flight into the finale.

## 37. 27 Dec: first browser run of steps 1-4 (xmas_v53), headless 360x780
- No console errors. Fixed: street halos washed orange (now much softer); gathered stars made a white slab (now thinned);
  town dims more so the star tree reads; neighbours bigger and nearer. Recording flight_v53.mp4 (10 fps, not real time).
- Still weak: card-house windows dim in streets; neighbours small/hard to notice; rivers not distinct. Phone untested.

## 38. 27 Dec: his second notes, 5 sections agreed (xmas_v54 = section 1 done)
1 size+camera (DONE: small robin in streets, faint glow, door-height people off the rails, pull-outs at 18/37/55 s).
2 lighting: no pop-ins, slow and early; windows swell on the song beat.
3 distinct gold rivers around the bird; soft round tree glow spread on the ground, no hard edge; remove thin horizon lines.
4 3D clock tower (robin circles, bell, ring of light); robin crosses the moon.
5 hush after gathering: town dims, snow stills, only the top star glows, "tap" prompt.
One section per reply, zip + check stills each; new recording at the end.

## 39. 27 Dec: section 2, town lighting (xmas_v55)
- flight.js: a house now starts when the camera can first see it (at the latest 4 s after the bird's ring reaches it);
  the last ones are spread over END-22..END-5 (no mass switch-on). Fade 3.5 s, squared so it looks even.
- town.js: `swell()` pulse (1.2308 s, first at .2 s, measured from war-is-over.mp3 at SONG.peak), crest leaves the robin;
  drives 3D windows, halos, card windows and pools. Card halos and pools now fade with distance (were popping at ~92).
- Card windows: the old glow only caught near-white pixels, so most painted windows stayed dark. flight.js `paneOf`
  cuts an amber mask per art instead. Build passes; phone-size stills checked. NOT tested: motion, sync with sound, phone.
- Next: section 3 (distinct gold rivers round the bird; soft round tree glow on the ground; remove thin horizon lines).

## 40. 27 Dec: his third notes on section 1 (xmas_v56)
- Route is one forward loop (no doubling back): rail stroke up, 3D lane east, rails south, 3D lane west, rails north.
  `LANES` in path.js; town.js clears them and lines both sides with 3D houses; world.js adds lamps.
- Four side close-ups and three pull-backs; streets flown at 8.5 (was 15), neighbours step out earlier.
- Street (card) houses never fold or hide now; the 3D fill rows no longer rise in act 1.
- Ending: camera wheels round the gathering tree; robin spirals down and perches beside it (w_robin_sit), tiny.
  The finale's writing head and curl drop are switched off in act 1 (they showed as yellow blobs).
- Build passes, phone-size stills checked. NOT tested: motion, sound sync, phone frame rate (all cards now drawn).
- His note "3D houses don't light with the bird / slow lighting not visible" belongs to section 2 (v55), awaiting review.
- Next: section 3 (rivers, soft ground glow with no hard edge, thin horizon lines), then 4, 5.

## 41. 27 Dec: ?flight was silent (the song was never ticked in that branch). Fixed in ride.js (xmas_v57). Tap once to restart with music.

## 42. 27 Dec: his fourth notes (xmas_v58)
- Roofs within ~30 of the flight light as the robin passes; the rest keep the camera-sight rule. Fade 2.6 s.
- Pull-outs are low and off to one side so light can be watched spreading. Ending camera wheels close to the tree,
  breathing between 34 and 60.
- Three more streets (LANES in path.js, five now; robin flies the first two): paper cobbles, kerbs, lamps, houses.
- Snow: layered drifts cut from art.snow over the ground and banks along kerbs (town.js, shows in ride and finale too).
- The ride's horizon ring is off in ?flight (it rose and sank mid-town); fog pushed back so real roofs are the skyline.
  Tree heart glow no longer cut by the ground (depthTest off).
- Checked: build, phone-size stills of flight, one ride frame, one finale frame. NOT tested: motion, phone frame rate.
- Still to do: section 3 (distinct rivers, soft ground glow, thin horizon lines), 4, 5.

## 43. 27 Dec: section 3, rivers and tree light (xmas_v59)
- glitter.js: GLITTER.stream (.66) of the stars loop along 5 rivers (soft ribbon + stars), opening 3.5 s apart, draining
  into the middle as she arrives. Roof sparks join the nearest one. Gathered cloud is round, not a flat band.
- Tree: lower boughs hang unevenly; 1 in 8 stars lies on the snow; round gaussian ground glow (no edge).
- Thin lines: robin's thread is now a 0.8 s faint tail; rails dim when seen from above (world.brass); ?flight keeps the
  ride's horizon haze (skyline still off) to soften the snow/sky edge.
- Checked: build, 390x844 headless stills. NOT tested: river motion, phone frame rate, real phone, sound.
- Next: section 4 (3D clock tower: robin circles, bell, ring of light; robin across the moon), then 5 (hush + tap).

## 44. 27 Dec: section 4, clock tower and moon (xmas_v60)
- ride/tower.js: 3D folded-paper clock tower (after art/landmarks_3) at TOWER (path.js), part of the town; town.js clears a square.
  The flat landmarks_3 cards are hidden in ?flight only (still in the ride).
- flight.js: she circles it 1.5 times; it tolls 3x on the beat (sfx.bell), bell swings, hands reach twelve, rings of light run
  out (RING/TOLLS in town.js), streets round it wake with the ring. Then she crosses a die-cut moon in silhouette.
  The sky's painted crescent is patched out in act 1. The 4th low street run (and its neighbours) was removed for a clean climb.
- Checked: vite build, 390x844 headless stills. NOT checked: motion, bell sound, beat sync, phone frame rate, the ride past the tower.
- Weak: far off, the robin reads pale gold round the tower.
- Next: section 5 (hush after gathering, only the top star glows, "tap"), then a fresh recording.

## 45. 28 Dec: his fifth notes (xmas_v61)
- flight.js: roofs near her path are lit LEAD = 4 s before she reaches them.
- flight.js: after the tree forms (END+10) the camera runs KEYS, a 36 s loop: close to the boughs, through it twice, under the
  hem, beside the star. The heart glow card fades when the camera is near (glitter.js).
- town.js: each inner 3D house throws a warm pool on its street (instanced quads), slightly bigger halo.
- Checked: vite build, 390x844 stills. NOT checked: motion (esp. the two turns after flying through), phone frame rate
  with the extra pools, sound.
- Next: section 5 (hush after gathering, top star, "tap"), then a recording. The hush must start after or replace the tree loop.

## 46. 28 Dec: his sixth notes (xmas_v62)
- Lighting: camera-sight rule removed. Only roofs within 17 of the flight light (just ahead of her); the rest stay dark until
  the bell, whose fast rings (RING 75) wake the whole town and brighten what was lit (`boost` in town.js). Asleep cards darker.
- Clock: she comes to its foot, climbs the wall nose-up, winds round to the bell with a close camera; straight pull-back on the toll. Bell 2.2x.
- Camera rolls and she banks/drifts in three street stretches. Side-on close-up only once (the first).
- Tree: one set of two passes (~16 s), then a faster steady revolve. River trails keep flowing (`forever` in glitter.js).
- Checked: vite build, 390x844 stills. NOT checked: motion, bell loudness/clipping, phone frame rate (extra stars), real phone.
- Next: section 5 (hush + top star + "tap"), then a recording.

## 47. 28 Dec: section 5, the hush (xmas_v63)
- flight.js STILL = TREE + 21 (after the two passes, about 89 s): camera glides to rest, town/sky dim, snow hangs.
  glitter.js: tree stops turning and fades low, rivers go out, her topper art settles on top as the only bright thing.
- "tap" (RIDE.hush) shows 4.5 s into the hush. A tap there only pulses the star + chime (next act not built); reload to replay.
- Checked: vite build, 390x844 headless stills, a tap does not restart. NOT checked: motion, the settle, chime, phone frame rate.
- Next: fresh recording; then the next act (tap -> the tree grows). Song keeps playing through the hush (not ducked).

## 48. 28 Dec: his seventh notes, hush music and clock tower (xmas_v64)
- Music: .4 while the bell tolls, .2 in the hush; her first tap jumps to SONG.surge (content.js, set to the 1:00 mark, not
  tuned by ear) at full. song.level() added.
- Tower x1.8 (TALL, path.js; also bigger in the ride), square cleared r=30, robin tiny. She flies straight up the -z face,
  spirals to the bell, laps it while it tolls; camera below and outward, then straight back. Bells louder, 3.7 s apart,
  RING 42. END now ~72 s, hush from ~100 s.
- Checked: vite build, 390x844 stills. NOT checked: motion, sound (bell clipping, ducking, tap jump), phone frame rate,
  the ride past the bigger tower.

## 49. 28 Dec: closer climb, street tilt (xmas_v65)
- Climb camera much closer (radius +4.6, 3.6 below). Camera roll was being wiped by lookAt (never showed); now applied after,
  .22 rad, with her glides in the three long streets (BANKS in flight.js).
- Checked: vite build, 390x844 stills (tilt both ways). NOT checked: motion comfort, phone.

## 50. 28 Dec: hush tap joined to the finale tree (xmas_v66)
- Flow: tap in the hush (auto after SONG.wait 12 s) -> 4 s slow fade to SONG.lead (7 s) before 1:00, town wakes a little ->
  boughs start on SONG.surge -> the old finale from cue T=24 (robins tap, name, match, turn, envelope). Its lamps-out and
  gold-flake opening are skipped after a flight. flight.js handoff() keeps the town lit and fades the gold tree out.
- Fixed: `F` in ride.js shadowed kit's fonts (photo/wish pop-up and postcard lettering had no font).
- Test with ?flight. NOT built or run (package installs off): esbuild syntax check only.
- Next: take-off from the station (step 2).

## 51. 28 Dec: take-off from the station (xmas_v67)
- Line ends -> "tap" (RIDE.lift; auto after SONG.wait) -> takeOff() in ride.js: last ride frame dissolves over 2.6 s while the
  camera arcs to the flight (RISE 8 s); the robin lifts after HOLD 6 s as the song crosses to 1:00.
- The robin starts where the flight route starts (start of her name), NOT at the end platform: moving it means re-timing the route.
- NOT built or run. Check first: take-off move, the dissolve, frame stall while the flight builds, anything from the ride left
  frozen in view, the hand-over at the tap (camera, lighting, fog), gold tree giving way to the real one.
- Test: ?ride=.97 (from the end of the line), ?flight (from the flight).

## 52. 28 Dec: ?museum dev link (xmas_v68)
- Starts the ride as it leaves the museum (hall already removed, song position estimated). Syntax-checked only, not run.

## 53. 28 Dec: taller clock, climb from the ground (xmas_v69)
- tower.js: EXT = 8 (path.js) adds brick shaft with two more window rows; about 25% taller, same width.
- flight.js: she drops to the snow at its foot and climbs the whole wall (about 3 s), camera about 3 units off her,
  robin smaller; pull-back, descent and the last street tilt (BANKS 61.5, an estimate) moved to suit.
- NOT built or run. Check: camera/bird clipping the snow at the foot, climb timing, tilt timing, the ride past the tower.

## 54. 28 Dec: faster train, CONTROLS (xmas_v70)
- src/content.js CONTROLS: tunable numbers for book, ride, museum, shops, santa, flight, tower, finale.
- Train: steady 15 units/s outside the museum (was song-paced, about 6); hold now speeds it up again. The song no longer
  sets arrival; takeOff() crosses to 1:00 wherever it is.
- NOT built or run. Check: camera in the tight turns at speed, street scenes passing too fast, how early the song is at the end.

## 55. 28 Dec: ?museum opened the book, not the ride: added to the dev list in main.js (xmas_v71). Not run.

## 56. 28 Dec: climb camera, flight poetry, captions (xmas_v72)
- flight.js underCam(): from the climb to the first toll the camera sits under her looking up; wall = bottom WALL (1.5/4).
- content.js FLIGHT_LINES (Playfair), ROUTE_LINES; clearer tap words. Captions and slips in Berkshire Swash, bigger, higher.
  Both fonts load from Google Fonts (index.html), so no npm step; they need the internet.
- Newspaper column, shop-room lettering and museum plaques keep their old fonts.
- NOT built or run. Check: climb framing and the two blends in/out, caption overlap on a phone, envelope + save hint, line timing.

## 57. 28 Dec: six files were read-only (Windows then asks for admin to delete the folder). Cleared (xmas_v73).

## 58. 28 Dec: smooth take-off (xmas_v74)
- Lag: the flight is now built hidden while the train stands at the end (buildFlight in ride.js; shaders and pictures uploaded then).
- Cut: the frozen still is gone. flight.update(time, intro) eases cards, lamps, window light, night, fog and rails from the
  ride's look; town.js uIn blends the two lightings; sky and camera glide over RISE 9 s.
- NOT built or run. Check: any hitch when the train stops, any pop during the move, ?flight still normal.

## 59. 28 Dec: tower bird side-on while circling, closer (CONTROLS.flight.towerClose), bell louder (bellVolume, limiter), music no longer ducks for it (xmas_v75). Not run.

## 60. 28 Dec: film pass (xmas_v76)
- src/post.js: one pass for book, ride, flight, finale: depth-based AO, screen-space light shafts, camera motion blur, filmic
  curve. Numbers: CONTROLS.film (content.js). ?nofx compares. Finale bloom runs after it.
- Checked: vite build, 390x844 headless stills (book p2, ride .3, finale 40, flight 20), blur with forced shutter.
- NOT checked: blur in real motion, AO on its own (subtle), frame rate, real phone, iPhone, laptop, postcard, ?nofx.
- Next: his notes; check v66-v75 joins (hush to tree, take-off), then FINALE_VISION act 3 (boughs, fireworks).

## 61. 28 Dec: lens and air (xmas_v77)
- post.js: depth of field (eased focus pull; `lens` set by main.js / ride.js; flight keeps the robin crisp), height mist +
  scattering + blue horizon haze (night views), split-tone grade, 12 fps grain. Numbers: CONTROLS.film.
- Checked: build, 390x844 stills (book p2, ride .3, finale 40, flight 20). NOT checked: motion, focus pulls, museum and shop
  focus, frame rate (16 DOF taps + 18 shaft + fog per pixel), real phone.
- Next: camera choreography.

## 62. 28 Dec: camera (xmas_v78)
- post.js operate(): slow float/roll over every scene path (CONTROLS.film.hand), undone after drawing; eased push-in (lens.dolly)
  at shop stops, speech clouds and the hush; near still in book, shops, museum. Scene paths are unchanged. Shafts faint indoors.
- Checked: build, 390x844 stills (ride .3, finale 40, shop 1). NOT checked: any of it in motion, tap accuracy while floating,
  museum, frame rate, real phone.
- Next: his notes after playing it; v66-v75 joins; FINALE_VISION act 3.

## 63. 28 Dec: sharper, stronger grade (xmas_v79)
- His note: wide shots too blurred. DOF now fades out past 15 units of focus distance (off by 35) and is weaker; grain was a
  woven hatch (dither pattern), now random and fainter; less motion blur, shafts, fog; grade and contrast up (CONTROLS.film).
- Checked: build, 1000x750 headless before/after at flight 80. NOT checked: phone view after this change, motion, other views.

## 64. 28 Dec: New Year shift (xmas_v80, docs only)
- Approved: see "New Year shift" in STORY.md and the end of FINALE_VISION.md. content.js NOT changed yet (still 24 Dec).
- Next, in order: (1) dolls always sharp, shafts off her (route and ending); (2) New Year wording in content.js and any
  dates painted or drawn elsewhere; (3) midnight + fireworks; (4) one full run on desktop and phone.

## 65. 28 Dec: docs/FINAL_PLAN.md written from his brief (xmas_v81, docs only). Next: S1.

## 66. 28 Dec: FINAL_PLAN S1 (xmas_v82)
- Tree no longer rotates to face the camera (world.js burst), so tree, parcels and ground stay put.
- Pink-drop heart call removed. Dolls (post.js lens.dolls) keep sharp, with no shafts or mist over them.
- Run live, headless 390 wide, no page errors: ?flight -> hush -> tap (auto) -> tree built; ?ride=.97 -> tap -> flight.
- Seen: ending dolls sharp. NOT seen: dolls along the route, the turn lines with dolls, motion by eye, frame rate, real phone.
- Seen, left for S8: envelope and slip cover the dolls on a short desktop window.
- Next: S2 (tap burst and assembly).

## 67. 28 Dec: dev links (xmas_v83)
- ?finale now opens where the robin flight ends (glitter still forming the tree), then hush, tap, tree. ?finale=N starts
  N seconds later. Tap once to restart there with music.
- The old jump into the last finale (seconds after song peak) is now ?tree=N (add &notap).
- Run live headless 390 wide: flight end -> hush -> tree, no page errors. ?tree not re-run after the rename.

## 68. 28 Dec: FINAL_PLAN S2 step 2, assembly + old finale cleanup (xmas_v84)
- ride/assembly.js: 2000 gold leaves (x6 trail copies) in five spiral streams, settling bough tier by tier. CONTROLS.finale
  flakes / flakeSize. Tree growth now starts 2 cue units after the surge (T 26-44); boughs fly in on a tighter path.
- Removed: ?tree dev jump (§67), lamps-out and gold-flake opening, `flown` branches, pinkHeart, ride/letters.js, CUES.
  ?finale is the only finale link. Kept (unsure or replaced by later sections): robin burst, pop-ups, name, turn,
  newspaper column, envelope, lone candle.
- Checked: vite build; 390x844 headless stills at T 25.5-46, 76, 140, 200 (jumped with window.__finale(T), dev only; a
  jump leaves "tap your tree" showing). NOT checked: motion, real tap timing, desktop, frame rate, phone, sound.
- Next: S2 step 1 (rings + light burst, NOT done yet), then step 3 (fireworks + hearts).

## 69. 28 Dec: faster revolve + rest of FINAL_PLAN S2 (xmas_v85)
- CONTROLS.finale.spin .36 rad/s, runs while the tree forms and waits; T 96-118 eases to a whole turn before the name rise.
- ride/burst.js: tap -> four ground rings (town windows swell too, town.js uBurst) + star charges; surge -> great ring,
  light scatters, CONTROLS.finale.fireworks (64) shells with trails over 18 s, every fourth a heart (gold/vermilion).
- Checked: vite build; 390x844 headless: real click in the hush -> burst -> finale; stills of assembly, fireworks, hearts.
- NOT checked: motion (revolve speed, landing before the name), ring stills before the surge, sound, frame rate
  (about 36k extra points), desktop, real phone.
- Next: his notes on S2, then S3 (her tree, refined).

## 70. 28 Dec: FINAL_PLAN S3, her tree refined (xmas_v86)
- Ornaments sit exactly as on her page (u, v), repeated on the back; fairy lights are her strings (0-3) as drooping swags,
  ten bulbs each, her colour order. Both come out from inside the boughs. Her star stays on top whatever its saved place.
  Her "snow" choice is not applied (the finale tree is always snow-tipped).
- ornament.js: glass sheen skin, brass cap and loop. fx.js starfall: tumbling gold leaf off the tree (streaks and ground
  needles gone). After T 46, until her tap: camera CONTROLS.finale.rush x faster, in and out by .zoom.
- Checked: vite build; 390x844 headless with a test layout (layout, lights, glass, leaf, zoomed in).
- NOT checked: motion, her tap out of the zoom, sound, frame rate, desktop, real phone.
- Next: S4 (robins fetch the parchments). Needs words for the parchments by S5.

## 71. 28 Dec: FINAL_PLAN S4, robins fetch the parchments (xmas_v87). He confirmed S1-S3 done.
- ride/fetch.js: 240 robins (one instanced draw, rb_* frames), 12 flocks to shops, station, museum, clock tower and six
  houses; gold trails; drawn parchments that end up hung on the tree (`notes`, for S5). Replaces the old sprite robin burst.
- Camera: dive down the Chocolate House street, up low and slanting (never top-down: the rail would give away her name), home.
- Tap "tap your tree" (auto after CONTROLS.fetch.wait 14 s). The finale clock holds for the 25 s, then resumes.
- Checked: vite build; headless stills 390x844 and 1440x900; a real click runs it and the clock resumes.
- NOT checked: motion, sound, frame rate, real phone. Dev: ?finale, then __finale(56) and __fetch(seconds).
- Words are placeholders: FINALE.fetch, FINALE.bring.
- Next: S5 (camera visits each parchment, then palm photo). Needs his 12 messages.

## 72. 28 Dec: his polish notes before S5 (xmas_v88)
- glitter.js: formed stars keep circling at their own pace (some stray wide, bob), about 2/3 the size; near-camera size capped.
- Assembly leaf .3 -> .17. Leaf coming off the finished tree (fx.js starfall) about half size, plus released sparks (2800).
- After the hush tap: one faint ring (and one faint town wave); one strong doubled ring on the surge. Burst now swells
  (glow, great shells, ring) instead of flashing; chime + jingle replace the crack; cards under the tree ease down.
- Checked: vite build, 390x844 headless stills. NOT checked: motion, smoothness by eye, sound, frame rate, phone, desktop.
- Next: S5.

## 73. 28 Dec: S4 flock scene redone to his notes (xmas_v89)
- Tree breaks into 720 small robins from the top down (boughs, ornaments, candles go with them), they wheel where it stood,
  leave as 12 flocks to 12 spots picked on screen at the tap (all visible, far out), return, tree regrows from the bottom. 33 s.
- Camera: no street dive. Holds the whole tree, rises to one high view, comes home. Cards no longer lie down after her tap
  (that was the "falling buildings"). Parchments much smaller, carried and hung. Replaces section 71's staging.
- Checked: build; stepped headless stills 390x844 and 1280x800 (dev: ?finale, __finale(56), __fetch(seconds)).
- NOT checked: motion, a real tap run, sound, frame rate, real phone.
- Next: S5 (needs his 12 messages).

## 74. 28 Dec: S4 again (xmas_v90)
- His notes: camera must follow the flocks, not zoom out; tree must disintegrate with glitter and sparks, not fold inward.
- ride/shatter.js: sparks and gold glitter burst from each bough/ornament as it breaks off (boughs fly outward), and fly back on regrow.
- Flocks leave straight ahead of the camera to 12 places; camera flies behind them, turns at the places, follows them home
  (spin += PI once while the flight holds the camera). Keys in fetch.js `keys`. Replaces section 73's high view.
- Checked: stepped phone stills and a frame-by-frame recording with a real tap. NOT checked: desktop for this version,
  sound, frame rate (about 17k more points during the breakup), real phone.

## 75. 29 Dec: FINAL_PLAN S5, the parchments on the tree (xmas_v91). He confirmed S4 done.
- ride/tour.js (new): camera goes round the tree into 12 parchments (random order, heights, words, paper each run; her
  wish always one), then the palm photo lowering on its ribbon with FINALE.made, then out to the front where the name
  rise starts (T jumps to 118, at rest). Press and hold to stay. Replaces the old photo / wish / cocoa pop-ups.
- Words: FINALE.notes (stand-ins, his to rewrite). Timing: CONTROLS.tour (dwell, hop, palm). About 60 s in all.
- Dev link: ?parchments (whole tree, robins leave after 3 s; tap for music).
- Checked: build; stepped frames 390x844 (to the finished name) and 1440x900 (to the fourth parchment); camera log
  through robins -> tour -> rise; hold-to-stay with a real press.
- NOT checked: live motion by eye, sound, frame rate, real phone, desktop palm and name.
- Next: S6 (zoom out to the name, the match, the pink heart).
- xmas_v92: the small speed step at her tree tap is gone (idle zoom and sway eased twice; finale clock eases to a stop).
  Camera log through the tap: largest frame-to-frame speed change 0.4 u/s (was 1.9 to 4.5).

## 76. 29 Dec: his two fixes (xmas_v93)
- Breakup: the camera comes in close (fetch.js `near`) and goes one whole turn (ride.js, fu 0..9.5) as the tree becomes robins.
- Parchments hang just inside the boughs, shaded by the tree, on a gold thread with a sprig over the top; they slide out to
  be read (tour.js `pos` / `out`).
- Checked: build, 390x844 stepped frames. NOT checked: live motion, real phone, desktop.
- Next: S6.

## 77. 29 Dec: FINAL_PLAN S6 (xmas_v94)
- Rise (as before) -> name with FINALE.name -> tree goes dark (world.js tree.light `dark`) -> a paper match slides up, the
  clock waits (CONTROLS.match.wait 12 s, then it strikes itself) -> tap: strike, flame, flies to the tree -> flare ->
  soft pink heart draws from its notch (ride/finish.js), faces the camera, closes round the tree on the way down.
- Post shafts fade out while the heart shows (lens.rays); they smeared a pink column off it.
- Checked: build; stepped 390x844 frames; a real tap on the match; camera log through the descent (no jumps).
- NOT checked: live motion, sound, frame rate, real phone, desktop.
- Next: S7 (tiny robin to her shoulder, bigger crowd, their line, his walk in). The heart is in shot behind them.
- xmas_v95: the waiting match has a soft shadow and pulse and sits lower on wide screens (not re-seen on desktop after
  this). Desktop 1440x900 stills of the dark tree, heart and end were seen on v94. Camera log: whirl and S6 have no jumps.
  Dev driver is not in the repo; ?parchments runs S4 -> S6.

## 78. 29 Dec: his heart note (xmas_v96)
- The heart has one size in the town (half width 12, finish.js): it circles just the tree as the dot of the i and only
  grows with the camera. Drawn in front from the sky, easing back into the tree's depth on the way down (uOver).
- Checked: build; 390x844 frames sky -> ground; 1000x640 sky frame. NOT checked: live motion, real phone.
- Next: S7.

## 79. 29 Dec: heart over the i (xmas_v97)
- Seen from the sky the heart is 1.6x, a little lower, leaning 12 deg left; on the way down it returns to the old size, upright.
  CONTROLS.match heartSize / heartDrop / heartTilt.
- Checked: stills 760x450 and 390x844. NOT checked: the change of size on the way down in motion.

## 80. 29 Dec: breakup framing and speed (xmas_v98)
- Camera stands further back while the tree becomes robins. CONTROLS.fetch.zoomIn (.22; old value was .42) and
  CONTROLS.fetch.turn (seconds for the one turn, 7-16; later beats of the flock scene shift with it).
- Checked: stepped 390x844 frames at turn 9.5 and 14. NOT checked: live motion, turn 7.

## 81. 29 Dec: fireworks all evening (xmas_v99)
- burst.js: after the opening volley, sky shells repeat until the very end (near the tree every 11 s, across the town every
  6 s, kept off her name). Wider and brighter seen from the sky. On the parchments a few small ones show high in the frame.
  CONTROLS.finale.fireworks (opening) and skyFireworks (rest of the evening, 0 = off).
- Checked: 390x844 stills (flocks, name view, a parchment, ending). NOT checked: motion, frame rate (about 25k more points), phone.

## 82. 29 Dec: content.js replaced with his copy; heart no longer resizes (xmas_v100)
- content.js = his attached file (heartTilt -12, fetch zoomIn .20, turn 8).
- finish.js: one heart size (12 x CONTROLS.match.heartSize) and one tilt from sky to ground (tilt used to fade to 0 on the way down).
- At 1.6 the heart is wider than the screen at ground level (phone and 1440x900). About 1.1 keeps it readable there.
- Checked: stills 390x844 and 1440x900, build. NOT checked: motion, live tap, real phone. Next: S7.

## 83. 29 Dec: FINAL_PLAN S7 (xmas_v101)
- ride/gather.js: robin comes down to her shoulder (T 167-179, CONTROLS.gather.robinSize), about 33 townsfolk and shopkeepers
  in three rings (art_raw/sheet_townsfolk.png = his art, watermark painted out; `python3 tools/cut.py sheet_townsfolk.png`),
  one turn round her (T 182-198), he walks in (T 197-208). Words FINALE.all / FINALE.his (FINALE.turn and life.js crowd gone).
- Column moved to T 224-247, envelope 253 (S8 replaces both). About 22 s longer; the song loops.
- Checked: stepped stills 390x844 and 1100x700, build. NOT checked: live motion, sound, frame rate, real phone, the envelope
  at its new time. The last desktop words-clear-of-legs tweak not re-shot. Seen, unchanged: meeting hearts are pinkish.
- Next: S8 (envelope + letter; needs his letter; optional art_raw/arm_his.png, arm_hers.png).
- Then run live headless (dev jump to T 163, robins skipped) to the envelope: no page errors. FINAL_PLAN S7 marked.

## 84. 29 Dec: bigger crowd, he walks up from below (xmas_v102)
- gather.js: CONTROLS.gather.people (100; 0..180). Shopkeepers, townsfolk, children, elves, skaters, snowmen and one 3D Santa
  (clone of sleigh.him). Jointed people are photographed once into two-pose cards, so each person is one draw.
- After the circle they part left and right; he walks up from the bottom of the screen along that way (T 201-212) while the
  camera pushes in slowly (T 198-216). Column T 230-253, envelope 259.
- Checked: stepped stills 390x844 and 1100x700, build, a headless run to the end with no page errors.
  NOT checked: live motion, frame rate with 100, real phone, sound.

## 85. 29 Dec: dev link ?gather (xmas_v103): opens at finale T 160, just before the town gathers; tap for music.

## 86. 29 Dec: his bird sounds, small S7 fixes (xmas_v104). He confirmed S1-S6 done; now on S7.
- public/sfx (wings, chorus, peep) made by tools/mix_birds.py from his two recordings; src/birds.js plays them under the song.
  Tree breaking -> robins home: wings + many robins. Robin flight: low chirping, lower under the bell. Way down and
  landing on her shoulder: chirp, then one phrase (replaces the chime). CONTROLS.birds.volume.
- S7: no snap when the robin lands or when he stops walking; rising hearts were hot pink, now vermilion.
- Checked: files load and play calls run in headless Chromium; esbuild bundle. NOT built or run in the game (no node_modules
  here): sound in place, balance by ear, the three S7 fixes, iPhone.
- Next: his notes on S7 (?gather), then S8 (needs his letter).

## 87. 29 Dec: crowd overlap fixed, FINAL_PLAN S8 built (xmas_v105). He called the bird sounds perfect.
- ride/spacing.js: relaxed standing spots, parting keeps spacing (was stacking people on the lane edge: 89 badly
  overlapping pairs in a simulation, now 0). Town cards all lie parallel so they cannot cut through each other.
- ride/envelope.js rebuilt (DOM layer): arms, envelope, "tap to open", unfold, letter writes itself with the kiss stop motion,
  tap -> twelve strikes + heart of light. Newspaper column removed (FINALE.last / paper gone). Words: ENVELOPE in content.js
  (letter is a STAND-IN). Speed: CONTROLS.letter.speed. Font Dancing Script (Google Fonts, not seen: blocked here).
- Arms are painted stand-in mittens; art/arm_his.webp, arm_hers.webp replace them (art_raw/arm_*.png -> tools/cut.py).
- Dev: ?letter (finale just before the envelope).
- Checked: letter layer alone in headless Chromium 390x844 and 1280x720. NOT run in the game: its timing (T 227), sounds,
  song ducking, the crowd fix by eye, postcard after the letter, real phone.
- Next: his notes on S8, then S9.

## 88. 29 Dec: his arm from bottom left, hers top right (xmas_v106)
- Checked: letter layer alone, 390x844 still. Not run in the game.
- Asked: arms in the outfits they dressed the dolls in, realistic fingers. Proposed painted sleeve+hand sheets
  (art_raw/sheet_armhis.png: black leather, brown wool, maroon knit, blue knit; sheet_armhers.png: black coat, red knit,
  maroon coat; all reaching left), picked from localStorage.outfits. Waiting for his yes and art.

## 89. 29 Dec: his painted hands in the letter scene (xmas_v107). Supersedes the mitten stand-ins (§87-88).
- art_raw/sheet_armhis.webp, sheet_armhers.webp -> `python3 -I tools/cut_arms.py` -> public/art/arm_him_1..4, arm_her_1..3
  (sleeve lengthened by mirroring; do NOT run these sheets through cut.py).
- envelope.js picks the sleeve from localStorage.outfits (nothing chosen = first). Thumb is a second layer over the envelope.
- Checked: letter layer alone, headless 390x844 and 1280x720 stills, three outfit pairs, envelope opening. Not run in game.
- Next: his notes on S8, then S9.

## 90. 29 Dec: hands swapped and zoomed (xmas_v108). Supersedes §89's sides and lengthened sleeves.
- His arm from the bottom right, hers from the top left. Sleeves are as drawn (no mirrored lengthening); the zoom keeps
  their ends off the screen. CONTROLS.letter: zoom, tiltPhone, tiltWide (content.js). A small zoom is overridden if an
  arm's end would show.
- Watermark star removed in cut_arms.py (needs opencv); a faint trace remains up close.
- Checked: letter layer alone, 390x844 and 1280x720 stills. Not run in game; other zoom / tilt values not tried.
- Next: his notes on S8, then S9.

## 91. 29 Dec: S8 hand-over and reading (xmas_v109). His brief.
- Smooth hands (no steps). He offers, her fingers close and hold; "tap to take it" (auto 14 s); she draws it to her, then arms leave.
- Tap to open: folded page slides out, opens centred, writes side one (ENVELOPE.front lines); "tap to turn it over" (auto 30 s);
  it flips, slides to its place (desktop: page left, photo right; phone: page below, photo above), then writes the rest.
- Checked: build; stills in game 390x844 (before the front: 5 -> 4 change), letter layer alone 1280x720, no page errors.
  NOT checked: motion by eye, the flip mid-way, midnight after this change, sound, real phone, Dancing Script font.
- Next: his notes on S8 and his real letter; then S9.

## 92. 29 Dec: FINAL_PLAN S9 built (xmas_v110). He asked to start S9.
- ride/after.js: once the letter closes, camera lifts, pulls back and circles the tree (CONTROLS.after.spin); 8 notes fly out
  (AFTER.notes, STAND-INS); heart and town glows return; then keep picture / GIF (gifenc, CONTROLS.gif) / ride again.
- Checked: build, 390x844 headless run from ?letter to GIF made, no page errors. Note positions and one label nudged after
  that run (not re-shot). NOT checked: motion, the saved files, ride-again reload, desktop, real phone, iPhone share.
- Run `npm i` first (new dependency). Next: his notes, then S10 (museum).

## S10 museum done (v128, 30 Dec 2026). Code: src/ride/museum.js + src/ride/hall/*.js, plan and notes: docs/S10_PLAN.md
- Flow: doors open outwards, shut behind her; dark hall, gramophone under a lamp waits for her tap; walk, tap-to-stay, exit arch.
- Checked in headless phone run (entrance to exit, real presses) and desktop stills. Not checked: real device, motion feel.
- Open: captions in content.js are placeholders; orange glow seen in the doorway; bare wall for a few seconds at the mid-hall crossover.
- Dev links: ?ride=.385 (doors), ?hall=N (inside, lights on), add &fast&hold for stills.

## S11 New Year wording (v133, 30 Dec 2026)
- 31 Dec: Gazette dateline and sub line, ticket, Post Office postmark, saved postcard ("Your Christmas · New Year 2027"),
  letter's last wishes ("Merry Christmas, jaan. And happy new year. ..."). All in content.js, his to rewrite.
- Letter side now shrinks its handwriting (22 to 16px) until it fits; only a very long one scrolls.
- All fonts are bundled (@fontsource); no Google Fonts link. Run `npm i` first (two new packages).
- Seen (headless 390x844): gazette, ticket, postmark, both letter sides, saved postcard; letter side one on 1440x900.
  Not seen: letter side two on a laptop, real phone, iPhone.

## S12 step 1: steady frame rate (v134)
- src/quality.js: watches frame times; 4 levels (render size 1 / .86 / .74 / .62, smoothing, blur/mist/shade taps); steps
  down when under about 51 fps, probes back up with growing waits; detects a capped screen. ?q=0..3 holds a level.
- Full size capped at CONTROLS.film.pixels (3 million), so big retina laptops render fewer pixels.
- post.js: light shafts drawn in their own small pass (smoother than before). No wasted smoothing on screen and finale
  buffers. ride/glowbatch.js: about 640 lamp pools and halos are now 2 draws (crowd scene 1390 -> 890 calls).
- Test browser (software GL, relative only): 14-29% less time per frame at full level; level 3 is about half of level 0.
- Seen: before/after stills look the same; level switching mid-scene, no errors. Governor logic simulated, not run on a
  real device. NOT known: real frame rate anywhere.
- Next, S12 step 2: tune scene by scene (museum photo too bright, headlamp strip on the rail, anything soft or blown).
- v135: S11 checked and closed: no 24 Dec wording left; letter side two seen at 1440x900, 1280x720, 390x844, 360x640 (letter layer alone); phone hint no longer overlaps the page (envelope.js). Untested: real phone, iPhone. Next: S12 step 2 (scene by scene: museum photo too bright, headlamp strip on the rail, soft or blown spots).
- v136: Every reload now starts clean (inline script in index.html drops tree, wish, outfits before the modules load); only 'Ride it again' keeps them. Tested in a built headless phone view. Untested: real phone.
- v137: Notes tool: three taps in the top-left corner freeze frames, clock, timers, animations and sound; note box with place label, saved in localStorage 'notes', Copy all. public/notes.js; DELETE its script line in index.html before giving it to her. Tested headless phone view on a book page and the ride (frozen, survives resize, resumes). Untested: sound, finale/letter pause, real phone.
- v138: Docs only: added docs/NOTES_FIXES.md (50 notes in batches A-H) and a pointer at the top of this file.
- v139: Docs only: added batch I (New Year door, flip clock, unlock 1 Jan 00:10, five-tap bypass) to NOTES_FIXES.md.
- v140: Docs only: flip clock reference added (docs/ref/flip_clock.png), whitish-red spec in batch I2.
- v141: Docs only: note 50 camera is now real 3D geometry (no camera art needed); photos to come from Aditya.
- v142: New Year door + hand/hint text styles (NOTES_FIXES I, A). Next: check hint on screen, then B.
- v143: B: one written wish tied to the twig, window clears sooner, door/dolls/cocoa lines, stir guide. Next: B 1/7, 2, 10.
- v144: Left pages tell the story; book stays sharp when quality steps down. Next: B 10a, 10b.
- v145: punch and whistle cord (10a, 10b)
- v146: speech clouds held in place (ride/clouds.js)
- v147: ride story lines (16,17,20,21,22a,24)
- v148: her doll walks in and out, stays on the ground (ride.js platformLife)
- v149: smooth museum exit (ride/museum.js)
- v150: GATE.on switch, door stays unlocked, whistle->ride loading cue and retry
- v151: on-screen reason when the ride fails to load (src/report.js), art retries
- v152: clock page hands over to a freshly loaded book; shows every visit
- v153: ticks; snowman parts sheet out of the crowd (37)
- v154: midnight ending, handwritten after-lines, letter layout, finale copy. Next: check [~], 27, 39, 36, 31
- v155: town line and his line seen in scene; ticks
- v156: 22b drink, 23 snowman lines. Next: 27-31, 36, 38 boxes, 39
- v157: shouts, close-up, caption contrast, line 27. Next: 28, 31, 36, 32 pulse, 41, 42, 49, 50
- v158: envelope: held by her hand, one page unfolds. Next: 36, 31, 28, 49, 50, 32 pulse
- v159: 36 no stop at the tree top
- v160: 49 saved picture with letter and photo
- v161: parchment text sized by height; 34 46 checked
- v162: 28: clock tower camera rises to the robin's height and trails him (not seen on screen)
- v163: 31 camera glides into the finale, 32 pulse on the waiting tree (both unseen)
- v164: finale camera: fixed broken if/else (top view before T108); rise starts as the parchment tour ends
- v165: notes: section J (his 31 Dec fixes, Petit Formal Script)
- v166: dissolve from flight into finale; no skip after the last parchment
- v167: notes: his checklist ticks, GIF letters fix
- v182: K14 first Santa flight starts on the bridge climb with a synth swell; K16 own ride-start music (tools/make_music.py, src/ride/music.js).
- v183: K7 build-up before touch, K8 town line bottom right, K11 flowing end lines + slow heart.
- v184: K3 flight into burst without overlay.
- v185: K5 GIF circle: no trace on live view, couple in front, outfits and letters checked.
- v186: K10 silver compact camera.
- v187: K9 letter unfolds in thirds.
- v188: notes.js stripped from build; build swept; notes updated
- v189: clock stays in frame on phone
- v190: his 11 photos cropped into the camera; order and captions in content.js
- v191: 3D camera: thickness, lens barrel, contact shadows, dust
- v192: his new words in content.js; all 11 captions seen on phone
- v193: clock opens 12:15
- v194: museum order, his captions, wrapping plates
- v197: letter sides balance themselves; docs/HIS_WORDS.txt for his letter/parchments/end lines. Waiting for his words.
- v198: his letter in (smoothed from his draft), roomier letter pages. Next: parchments and end lines (docs/HIS_WORDS.txt).
- v199: fresh pull, build passes; no copy changes. zip now leaves out .git, shots and art_raw (source art, too big to send; unchanged in his repo).
- v200: letter fits short phone browsers.
- v201: his new letter and end lines (sheet sections 1 and 3).
- v202: his parchments; little-moment sentence on letter side 2.
