# Tree tour rebuild (his review, 26 Dec). Wins over every other doc for the finale.
Goal: far beyond the old site (alsu-clean-copy) in craft. Borrow its principles, not its look or colours.
One phase per session, in order. Each ends with phone + laptop stills, HANDOFF update, zip, his phone test.

## His asks (fixed requirements)
- No abrupt changes of camera angle. A more majestic tree and build.
- Tree breaks into birds ONLY on her tap. No auto-fire.
- Final "Alice" lettering: saturated yellow (start at #ffd21f).
- A pink heart around the tree, not a 3D tube. (His exception to "no pink": this heart only.)
- The man who says "Oh no. Is it…" is public/art/lantern_1..3.webp.

## What is wrong now (v34: code read + 390x844 stills at F 16-130, default tree)
1. Camera: orbit speed jumps at cue 8, 40, 80 (0 -> .035 -> .129 -> .165 rad per cue-second). CUES also stretches time
   unevenly (0.75x to 2x), so speed changes at every CUES point. The pull-back during the burst starts and stops hard.
2. Light: no bloom, no vignette, no light pool, no reflection. Ornaments and candles barely glow.
3. Tree: a small dense cone, stubby trunk, on bare ground; ornaments large, repeated, hung on the outline.
4. Build: gold specks form a loose cloud, then the tree scales out. Nothing visibly flies in or settles.
5. Birds: fire by themselves (cue 62-88); look like one sticker copied 240 times; no hero birds, no breath before.
6. Name view: town reads as grey noise; lettering is pale cream; the heart is a tiny red ring.
7. Wish card covers the tree. The turn line is hard to read over the scene.

## Phases
### T1. One camera, her tap
- Replace the orbit/lerp chain in ride.js with one centripetal Catmull-Rom for position and one for look-at.
  Quintic ease per leg, midpoints pushed outward so it arcs, holds that creep (never dead still).
- Drop CUES time-warping: beats: ride-in, build, wait, burst, return, name, turn, each with its own clock.
- "wait": tree alive (sway, flicker, falling gold), one line "tap the tree". No auto. Song loops bars (song.js).
Done: a camera step AND speed-change scan over the whole run shows no spike.
### T2. Light and glitter (biggest visual gain)
- UnrealBloomPass (three/addons) at half resolution, high threshold, breathing on the beat; vignette; slight FOV ease.
- Darker, deeper sky; warm pool and soft reflection under the tree; halos that stay lit.
- Glitter: about 1600 four-point stars plus short streaks, additive, GPU shader, gold and warm white,
  from a few slow sparks to a storm.
Done: stills read as lit miniature; frame rate checked on his phone (fallback: sprite halos).
### T3. The tree and its assembly
- About 1.6x taller on screen, open tiers with dark depth, taller trunk, root drift of snow and parcels.
- 25-30 s build: boughs fly in on curved paths and unfold on hinges, bottom to top; camera spirals with the tip.
- Then her ornaments arrive one by one (smaller, seated in the tiers, on a gold garland), candles, star last.
- Then pull wide, a breath, and the whole tree ignites piece by piece with a flash; lit stays lit.
Done: nothing pops; her choices are recognisable; whole tree fits the phone with sky above.
### T4. Birds (on tap only)
- Short breath (dim, one heartbeat), then each bird leaves from its bough on its own delay and arc.
- 4 wing frames out of step, 3 sizes, light trails; about 30% leave the screen; 3 hero robins sweep the lens,
  one at a time. About 9 s aloft, then all fly home and relight the tree.
Done: no bird appears or vanishes; no two neighbours move alike.
### T5. Name and heart
- Lettering: saturated yellow core with bloom, written stroke by stroke. Simplify and darken the town behind it.
- Heart: hundreds of pink glowing paper hearts and sparks streaming into a heart round the tree, then
  beating gently. Seen close at the tree and still readable from the name view.
- Wish and photo cards beside the tree, never over it. Turn lines on a paper slip so they read.
### T6. Lantern man (on the ride)
- Replace his doll along the line with lantern_1 (standing) and a 12 fps walk cycle 2-1-3-1.
  The art holds a lantern, so remove the 3D lantern; keep its ground glow. Art is a back view.
- Finale pair keeps his dressed doll (it faces us).
### T7. Real phone
- Full run, iPhone sound, frame rate, song against the tap wait and the longer ending.
