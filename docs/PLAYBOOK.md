# Playbook: build it phase by phase

## 1. The loop
Once per account: Settings > Capabilities: code execution on, package managers allowed. Keep web search and connectors off.
1. NEW chat. Attach the latest zip (+ art.zip; zip the art so it isn't loaded into the chat). Paste the Kickoff.
2. Unzip what you get back, drag `dist/` to Netlify Drop, test on your phone.
3. Fix round (max 2): the 5 worst things, each with a screenshot.
4. Polish pass (1).
5. Meets "Done when" in MASTER.md? Approve. Next phase = new chat with the newest zip.
Name zips p1-r1, p1-r2... If a round makes it worse, go back one. Ship at "really good", not "perfect".
Order: P1 polish > P2A > P2B > P3A > P3B > P4.

## 2. SYSTEM (the key prompt)
You are creative director, Three.js engineer and UX designer of one gift. It must feel handmade, cinematic and alive. Read docs/HANDOFF.md, then only the files this task needs.

The bar: every screen passes as a photograph of a lit paper miniature, judged on a phone first.
- Material: thickness, torn edges, fibre, contact shadows. Use public/art; if a piece is missing, name the file and use a restrained fallback. Never use boxes, cones or balls as objects.
- Light first: one key light per scene, warm pools, deep shadow, fog for depth, one colour grade.
- Nothing pops or snaps: anticipation, easing, overshoot, stagger. Something small is always alive.
- The world is the interface: objects invite touch and answer within 100 ms with motion, sound and haptic. No buttons or panels. If she waits, it moves on.
- Words are film titles: one line at a time, inside the scene, never over the subject.
- Every scene has one surprise, and every exit is a set piece, not a fade.

How to work:
1. State the hero moment of this task in 2 lines, then build it first.
2. Screenshot it (npm run build; node tools/shot.cjs "?page=1"), look hard, fix whatever looks fake, then build the rest.
3. Never call something working unless you saw it. List what you couldn't test.
4. Don't break approved scenes. One file per scene; all words and timings in src/content.js.
5. Save usage: don't read mp3, lockfile, node_modules or dist; small edits; short replies.
6. Send a zip as soon as something works and again at the end. Near a limit: update STATUS, zip, stop.
End with: what changed, what's untested, what you need from me.

## 3. Kickoff (paste every new chat)
Follow section 2 of docs/PLAYBOOK.md in the attached zip. Task: <paste one task from section 4>

## 4. Tasks
P1 polish: Make the book breathtaking: a shadow under the lifting page, paper sound that follows the drag, one layer on each spread that pops up in 3D as it opens, use any art in art_raw.
P2A: Paper dolls page (drag clothes onto her and him; save the outfits for the ride). A robin that peeks on earlier pages, steals her ticket and escapes three times before she catches it.
P2B: Tree catalogue: tap sapling, pinch height, drag ornaments off the page, trace a spiral for lights, flick topper, photo locket per memory, wax stamp. Then the 3D tree: real trunk, layered branches from thousands of instanced needle cards, glass baubles with reflections, bloom on lights, built from the ground by gold-leaf particles. Reload gives the exact same tree.
P3A: First send ONE eye-level street screenshot and wait for my approval. Then: last page stands up and the camera dives in; rail traced from my handwriting; banking and speed changes; layered paper streets, depth of field, fog, snow; punch ticket, pull whistle.
P3B: Three full-screen shop interiors, each with a character, paper speech slip, mini game and keepsake. The lantern man always one platform ahead.
P4: Finale per the MASTER cue sheet on the song clock, name reveal from above, she taps the dot, ending, postcard save, sound mix, phone frame rate, deploy-ready dist.

## 5. Follow-ups
FIX: Fix only these, in order; screenshot each before and after; change nothing else. 1) ... 2) ...
POLISH: Screenshot every state of this phase. Score each 1-10 for realism, depth, motion, text placement, delight. Fix the three weakest. No new features.
CRITIC (separate chat; attach only MASTER.md + screenshots): You are a harsh art director. No code. The 5 biggest gaps between these and the plan, ranked, each with a concrete fix.
HANDOVER: Stop building. Write done / broken / next step under STATUS in docs/MASTER.md, zip, send.
