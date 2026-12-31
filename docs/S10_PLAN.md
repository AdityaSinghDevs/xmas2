# S10 MUSEUM: self-contained brief. A chat doing S10 reads THIS, not HANDOFF.md.

## Rules (to survive the session limit)
- One step per reply, in order. Finish: edit -> `sh tools/save.sh N "note"` -> give zip -> then screenshot.
  If the screenshot shows a fault, fix and save again with the next N.
- Read only: this file, src/ride/museum.js, and grep hits elsewhere. Never cat HANDOFF, ride.js or world.js whole.
- New work goes in new small files (src/ride/hall/*.js, under 150 lines each). Small hooks in museum.js. No full rewrites.
- One combined 390x844 image per step, 3 frames at most. Desktop only in step 6. No videos.
- If `npm i` fails, do not retry; mark the step UNTESTED and carry on.

## Look and story
The hall is where their days are kept, on the way to her tree. A lit Victorian toy-theatre gallery in paper:
thick die-cut cards, layered depth, shadows, 12 fps stop-motion. Deep wine-vermilion walls, gold, parchment, ink.
No pink or violet, no flat vector shapes, no boxes/cones/balls as objects, no mirrored lettering.
MUST STAY: the train's light falling on walls and paintings as it does now, the walk-through, tap-to-stay,
captions (CAPTIONS, PHOTOS, CONTROLS.museum in content.js), gramophone and needle starting the song.
No live shadow maps: bake shadows and light pools into textures. Instance anything repeated.
Existing art to judge first: public/art/frames_1..4, tex_museum_wall, gramophone_1..5.

## Steps (tick only what was seen)
- [x] 0 MAP. In museum.js find how walls, frames and the train light are made. Find the ?ride= value inside the hall
      (about .36, unconfirmed; ?museum starts AFTER the hall). Write both under Notes. Take "before" frames.
- [x] 1 SHELL: damask wall paper, panelled wainscot, stepped cornice, pilasters between frames, floor beside the rails.
      Materials must react to the train light exactly as the old walls did.
- [x] 2 ENTRANCE: a layered paper facade arch over the rails; two doors swing open as the train nears
      (anticipation, overshoot), warm light spills out, hall lamps wake one by one ahead.
- [x] 3 FRAMES: 3-4 stacked die-cut mouldings with real depth, parchment mat, faint glass glint, brass caption
      plate, soft contact shadow on the wall.
- [x] 4 LIGHT: brass picture lamp over each frame, baked warm pool, darker between frames. Added on top of
      the train light, never replacing it or washing out a photo.
- [x] 4b FIX (his note): real doorway with doors that open; lights off inside, only the gramophone under a lamp;
      she taps to play, only then lamps wake and the journey goes on.
- [x] 5 LIFE + EXIT: soft floor reflections, dust in the lamp light, gramophone corner dressed, an exit arch
      with its own small set piece.
- [x] 6 CHECK: entrance to exit, phone and desktop, tap-to-stay with a real press. Then mark S10 in FINAL_PLAN.md
      and add 5 lines to HANDOFF.md.

## Notes (each step adds: what was done, untested, anchors found)
ANCHORS (step 0), all in src/ride/museum.js unless said:
- Size: W=3.2 (half width), H=4.6, frames every GAP=3.4, hall length about 55 units from d0. at(d, sideOffset) maps the line.
- `ribbon()` builds walls/floor/ceiling; `wall` = one 512x768 canvas (damask, dado, rail). Frames = one ExtrudeGeometry
  per photo (`PHOTOS.forEach`), caption = a canvas plane under it. Gramophone = `g`.
- Materials are unlit (`flat()` = MeshBasicMaterial, fog off), dimmed by `light` (.04 -> 1 when the needle drops).
  Use flat() for new pieces so they wake with it.
- THE TRAIN LIGHT on walls and paintings is not in museum.js: it is the light shafts in src/post.js, from screen point
  LAMP (ride.js, .78/.92, top right), bleeding off pixels brighter than about .35. KEEP post.js and LAMP as they are.
  So keep walls dark and frames/photos bright, or the shafts change.
- ride.js already clears town cards within 4.5 of the hall; keep new outside pieces (entrance, exit) inside that width
  or clear more there. Camera: on the line, y 1.9, looks across at the wall (end of update()).
- Views: ?ride=.35 (approach, unconfirmed), ?hall=2 (inside entrance), ?hall=14, ?hall=40. Add &fast for stills.
- v111: brief and save script only; no game code changed
- v112: step 0: map written, ?hall=N dev link
- Before frames (390x844): the shafts show clearly on the wall beside a frame at ?hall=14. ?ride=.355 showed no hall:
  step 2 needs a working approach view (try ?hall=-8; the camera there looks sideways and will need a forward entrance view).
- photos/3.webp and 12.webp carry coloured padding bands (3 is pink). Crop them in step 3 if he agrees.
- v113: step 0 closed with before frames
- v114: step 1: hall shell (src/ride/hall/shell.js), not yet seen
- v115: fixed hall.skip() (was swallowed by a comment, broke ?ride/?museum/?shop links). Step 1 UNTESTED: three and vite not installed, no network; stays unticked
- v116: step 2: entrance arch, doors, floor spill, waking lamps (src/ride/hall/entrance.js). Steps 1 and 2 UNTESTED in browser, unticked. Facade is not dimmed by the needle
- v117: step 3: die-cut frames with carved gilt art, mat, glint, brass plate, shadow (src/ride/hall/frames.js). Steps 1-3 UNTESTED in browser, unticked. Photos 3 and 12 not cropped
- v118: steps 1-3 ticked by him; photos 3 and 12 cropped; step 4: picture lamps, baked pools, dark between (src/ride/hall/lamps.js), step 4 not yet seen
- v119: fixed hall crash from step 1 (skirting colour missing in shell.js, hall never loaded); stronger lamp pools; step 4 seen in phone stills with ?hall=14&fast, unticked until he checks
- v120: step 4 ticked by him; step 4b: doorway really cut in the facade, doors shut behind her, hall dark with a lamp over the gramophone, music waits for her tap (src/ride/hall/corner.js). Not yet seen
- v121: 4b: camera turns to the doorway on the approach, doors open later so they are seen
- v122: 4b: camera aims at the doorway itself; houses cleared off the last stretch so nothing hides the doors
- v123: 4b: slower arrival at the hall; doors open outwards only
- v124: 4b: hall walls start at the doorway, closing the gap where the town showed through
- v125: 4b ticked by him; step 5: floor reflections, lamp dust, rug and record sleeves, exit arch with wreath (src/ride/hall/life.js). Not yet seen
- v126: step 5: record sleeves moved behind the gramophone
- v127: 5 ticked by him; step 6: picture lamp shadow no longer cuts into black streaks
- v128: step 6: cut the stray scraps out of frames_3 art (the dark streaks over frames)
- v129: step 6 done: S10 ticked in FINAL_PLAN, note added to HANDOFF
- v130: captions: black plates with gold Playfair; GALLERY in content.js sets order, caption and size
- v131: big picture: held view stands a little further back
