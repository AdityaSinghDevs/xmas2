# FINAL PLAN (his brief, 28 Dec). Wins over every other doc where they differ.
Work ONE section at a time, in order. Mark [x] only what was seen working. After each: HANDOFF, numbered zip.
Every section: no cuts, nothing pops, one flowing camera, check 390x844 and desktop, stay light enough for a desktop browser.
Gift is given on New Year (see "New Year shift" in STORY.md).

## S1. Foundation: joins, camera bug, dolls  [x] (done in v82 except: dolls on the route not yet seen)
- Run flight -> hush -> tree end to end and fix what breaks (v66-v75 were never run).
- BUG: the formed tree and the round ground under it travel with the camera. They must stay fixed in the town while the
  camera revolves, also while the tree is still forming.
- Both dolls always sharp on the route and at the end; no light shafts or haze over them.
- Remove the pink-drop heart.

## S2. The tap: burst and assembly  [x] (all built in v85; not yet seen in motion)
- Her tap after the hush sends glowing rings like the clock tower's. Light explodes and scatters, boughs spiral up,
  fireworks all round the town leave trails, some forming soft hearts. Camera keeps revolving.
- The tree starts assembling during the burst, with a much better particle system than now.

## S3. The tree: her tree, refined  [x] (built in v86; not yet seen in motion)
- Ornaments and fairy lights match exactly what she made (localStorage.tree). They come forth from inside the tree.
- Better ornament materials and textures.
- Glitter off the finished tree looks like pins: make it like the earlier glitter, spreading from the tree.
- Then the camera revolves faster, zooming in and out, and she is asked to tap.

## S4. Robins fetch the parchments  [x] (he confirmed, 28 Dec)
Her tap breaks the whole tree into robins that flow through the town and bring back parchment messages.
Staging (proposal):
- About 240 robins in 12 flocks, one flock per parchment, each with its own route along the streets to a known place
  (post office, chocolate house, globe maker, station, museum, clock tower, six lit doorsteps).
- Flocks leave the tree staggered (0.4 s apart), so it unwinds like ribbons. The lead bird dips to the place, its window
  flares, the parchment lifts off and two birds carry it.
- Camera: dives with one hero flock down a street, rises to show all 12 gold trails radiating like a star, then follows
  them home. One unbroken move.
- Cheap to run: one instanced draw, flapping frames from rb_* art, routes as precomputed curves.
- They rebuild the tree; the camera eases into a smooth revolve. Tiny parchments are visible on the boughs.

## S5. The messages on the tree  [x] (built in v91; seen as stepped frames, not yet live or on a real phone)
- Still revolving fast, the camera hops all round the tree and deep in to each parchment (about 12), each shown 1-2 s.
- Last: his palm photo with "Alice" (public/art/palm.webp), hung the same way, with a line like
  "Do you know what this made?"

## S6. Her name, the match, the heart  [x] (built in v94; seen as stepped frames, not yet live or on a real phone)
- Camera slowly zooms out, gathers speed, and shows the whole rail writing "Alice" for a good second, with a fitting line.
- The tree goes dark; she is asked to light the match. It blazes, and a soft pink glowing heart forms round it from the top.
- Camera comes down slowly with the heart still around the tree.

## S7. The robin, the town, the two of us  [x] (built in v101; seen as stepped frames, not yet live or on a real phone)
- Camera follows the little robin down. It is too big when it lands: make it tiny. It lands on her doll's shoulder.
- Many more townspeople and shopkeepers than now come up to her and circle her. Camera zooms in and circles.
  They say: "We were never looking for the tree... Alice."
- His doll walks in from off screen. Camera closes to the two of them, the crowd soft behind. Standing before her he says
  they were all looking for the girl who would light up at all of this, like she is right now.

## S8. The envelope and the letter  [ ]
- Close 3D moment: his arm from bottom right with the envelope, hers from top right. "Take this, it belongs to you,
  you can open it." She takes it; tap to open.
- The 3D envelope opens, a page unfolds, and the long letter writes itself quickly in handwriting. It ends with New Year
  wishes (a good year, new beginnings, everything she wants). Tap again.
- The long message now at the end is removed; this letter replaces it.
- Behind it: the stop-motion of her kissing him, as now.
- Midnight (approved earlier; placement proposed): twelve clock strikes and a last heart firework as the letter closes.

## S9. After the letter  [ ]
- Camera zooms out, more messages appear, camera revolves fast.
- Clean, elegant buttons: keep this scene as an image, as a GIF, or ride the train again from the start.

## S10. Museum  [x]
- Looks shabby and cartoonish. Rebuild: richer walls, mouldings and floor, real frame depth, picture lights with warm
  pools, soft shadows and reflections. Keep the walk-through and tap-to-stay.

## S11. New Year wording  [x] (v133)
- content.js and any painted or drawn dates: 24 Dec -> 31 Dec; lines as in STORY.md.

## S12. Visual edits and quality  [ ]  (last; step 1, frame rate, done in v134)
- Tune grade, blur, grain, glow and bloom scene by scene; nothing important ever soft or blown out.
- Window light on snow, foreground rooftops and branches, a shared wind (firs, garlands, smoke puffs), paper snow layers,
  card normal maps and cut edges.
- Performance: instancing, compressed atlases, load per chapter, quality steps down if frames drop.
- One full run cover to end on desktop and phone, with sound.

## Needed from him
- His own words for the parchments (S5: `FINALE.notes` in content.js holds stand-ins), the long letter (S8), any change to the lines in S5-S7.
- Art, if the 3D arms look weak (S8): art_raw/arm_his.png, arm_hers.png. Prompt: "Victorian chromolithograph die-cut
  paper scrap, one forearm and hand in a [black shirt sleeve | black coat sleeve] reaching left, holding nothing, thick
  white die-cut border, no cast shadow, no text, no pink, flat pure magenta #FF00FF background".

----
# SITE MAP: name a part when asking for a change
Say the code and what you see, e.g. "R4: doors open too late" or "F6: hold each parchment longer".
These codes are for places on the site; S1-S12 above are work steps. Words are keys in src/content.js.
Test links go after the address of `npm run dev`. Files are in src/ unless said.

## B. The book (main.js, book.js, slip.js, pages/)
| Code | What she sees | Files | Words / numbers | Link |
|---|---|---|---|---|
| B1 | Cover: pull the ribbon down | pages/cover.js | COVER | ?page=0 |
| B2 | Gazette "The tree is gone", signs for the job, robin peeks | pages/gazette.js, robin.js | GAZETTE, ROBIN | ?page=1 |
| B3 | Workshop: she makes the tree and sends it | pages/tree.js | TREE | ?page=2 |
| B4 | Tie a wish | pages/wish.js | WISH | ?page=3 |
| B5 | Wipe the window, see the tree off | pages/window.js | WINDOW | ?page=4 |
| B6 | Six doors, find the match | pages/doors.js | DOORS | ?page=5 |
| B7 | Dress both dolls | pages/dolls.js | DOLLS | ?page=6 |
| B8 | Cocoa and marshmallows | pages/cocoa.js | COCOA | ?page=7 |
| B9 | Ticket, the robin thief, punch and whistle | pages/ticket.js, robin.js | TICKET, ROBIN | ?page=8 |
| B0 | All pages: turning, errand strip, instruction slip, page backs, desk | main.js, book.js, slip.js | FLOW, BACKS, CONTROLS.book | |

## R. The train ride (ride/)
Positions are shares of the line: ?ride=0.1 means 10% along.
| Code | What she sees | Files | Words / numbers | Link |
|---|---|---|---|---|
| R1 | Leap out of the book, the town stands up | ride.js | RIDE.go | from B9 |
| R2 | The ride itself: speed, hold to go faster, camera, whistle, smoke | ride.js, path.js | CONTROLS.ride, RIDE.stoke | ?ride=.1 |
| R3 | Town scenery: houses, lamps, snow, sky | world.js, town.js | ROUTE_LINES | ?ride=.1 |
| R4 | Street people (runners, elves' lights, snowman, skaters, carols), speech clouds, him with a lantern | life.js, clouds.js | CLOUDS, RIDE.plug, RIDE.lantern | ?ride=.2 |
| R5 | Post Office (about .27) | shops.js, rooms.js | SHOPS.post, ROOMS.post, POSTMARK, LETTER | ?shop=0 |
| R6 | Chocolate House (about .53) | shops.js, rooms.js | SHOPS.choc, ROOMS.choc | ?shop=1 |
| R7 | Snow-Globe Maker (about .78) | shops.js, rooms.js | SHOPS.globe, ROOMS.globe | ?shop=2 |
| R8 | Santa: flying past, chimney, gifts | santa.js, santaplay.js | CONTROLS.santa | ?ride=.5&santa=.5 |

## M. The museum (ride/museum.js, ride/hall/), about .39 on the line
| Code | What she sees | Files | Words / numbers | Link |
|---|---|---|---|---|
| M1 | Arrival: facade, doors opening, train slowing | hall/entrance.js, ride.js | CONTROLS.museum.at | ?ride=.385 |
| M2 | Dark hall, gramophone under its lamp, tap for music | museum.js, hall/corner.js, hall/life.js | RIDE.needle | ?ride=.391 |
| M3 | Walls, floor, ceiling, pilasters, lamps, reflections, dust | hall/shell.js, lamps.js, life.js | | ?hall=14 |
| M4 | Photos: order, size, frames, caption plates | hall/frames.js | GALLERY | ?hall=12 |
| M5 | Walk-through, tap to stay with a picture | museum.js | CONTROLS.museum, RIDE.stay, walkOn | ?hall=5 |
| M6 | Exit arch with wreath, back into town | hall/life.js, museum.js | | ?hall=47 |

## F. The finale (ride/), in order
| Code | What she sees | Files | Words / numbers | Link |
|---|---|---|---|---|
| F1 | The line ends; tap to send the robin up | ride.js | RIDE.arrive, lift | ?ride=.98 |
| F2 | Robin flight over the town, gold trail, windows waking, poem lines | flight.js, glitter.js | FLIGHT_LINES, CONTROLS.flight, GLITTER | ?flight |
| F3 | Clock tower and bell, then the hush | tower.js, flight.js | CONTROLS.tower, RIDE.hush | ?flight&at=60 (move the number) |
| F4 | Her tap: rings, burst, fireworks | burst.js, fx.js | CONTROLS.finale | ?finale=0 |
| F5 | Her tree assembles, with her ornaments | assembly.js, ornament.js, shatter.js, world.js | CONTROLS.finale | ?finale=15 |
| F6 | Tap the tree: robins leave and bring parchments | fetch.js | FINALE.fetch, bring, tap, CONTROLS.fetch | ?parchments |
| F7 | Camera visits each parchment, then the palm photo | tour.js | FINALE.notes, made, CONTROLS.tour | after F6 |
| F8 | Rails spell her name; match; heart round the tree | path.js, finish.js | FINALE.name, dot, bright, CONTROLS.match | after F7 |
| F9 | Robin lands on her shoulder, town gathers, he walks in | gather.js, spacing.js | FINALE.all, his, CONTROLS.gather | ?gather |
| F10 | Arms, envelope, letter, the two of you, midnight | envelope.js | ENVELOPE, CONTROLS.letter | ?letter |
| F11 | After: notes fly out, keep picture / GIF / ride again | after.js, ride.js (postcard) | AFTER, CONTROLS.after, gif | end of F10 |

## X. Things that run through the whole site
| Code | What it is | Files | Words / numbers |
|---|---|---|---|
| X1 | Song and its timing | ride/song.js | SONG |
| X2 | Other sounds: birds, chimes, whistle, buzz | birds.js, kit.js | CONTROLS.birds |
| X3 | Film look: blur, light shafts, grain, colour, camera float | post.js | CONTROLS.film |
| X4 | Text boxes and hints on the ride and finale | ride/ride.js, index.html | RIDE |
| X5 | Name, tab title, dates and New Year wording | content.js, painted art | NAME, TAB_TITLE, TICKET.date |
| X6 | Phone vs desktop layout, loading, smoothness | main.js, ride/ride.js | |
