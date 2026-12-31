# NOTES FIXES: Aditya's 50 notes + the New Year door, the current work list (from v137)

**Order: J first, then what is left open in B to H.** The door opens 1 Jan 2027 00:10, so the site must be online before then. Never leave a zip that doesn't build.

## How to work this file
- Read HANDOFF's top rules, PLAYBOOK §2, then only **Ground rules** + the first batch with open boxes. Open only the files it names.
- **Don't wait for approval.** Do a batch, test, tick `[x]`, add one line under Log, `sh tools/save.sh N "..."`, present the zip, carry on. Aditya reports problems later.
- Tick only what you saw working. Built but not seen: `[~]` with the reason. Blocked on him: use the placeholder, leave `[~]`, keep going.
- One question to him at most, and only if truly stuck. His newest message beats this file; this file beats STORY.md, FINAL_PLAN.md and older copy. Update STORY.md when you change its lines.
- Line numbers are from v137 and drift: grep the quoted name.
- Test links work on the dev server only (`npx vite`): `?page=0..8` (B1..B9), `?ride=share`, `?finale=seconds`, `?letter`. Check 390x844 **and** 1294x816 (he reviews on the laptop).

## Ground rules (so one fix doesn't break another)
1. All copy goes in `src/content.js`. Drafts below are approved to use; he may reword.
2. Story spine: the town's tree is gone → she makes one → wishes on it → it leaves unlit → she finds a match → dresses, cocoa, follows by rail → each place gives something → the town was looking for **her**. Don't reveal that ending before the finale.
3. Two text styles only, built in batch A and reused: **hint** (bottom, plain elegant lettering, no paper) and **hand** (handwriting that writes itself on, no paper; cream, or gold for his words).
4. Left pages (`BACKS`) are **laptop only**. Anything she must know also goes in the slip or the page itself (phone first). On page index n the left side shows `BACKS[n-1]`.
5. Don't add or remove book pages (errand strip, `?page=`, `FLOW.next` use the indices).
6. Finale cue times (`T`) are tied to the song: retime inside a window, don't shift later cues.
7. After A, B..H touch mostly separate files. C, D, E, F, G share `src/ride/ride.js`: edit in place, no refactor.

## I. New Year door (before the book) - DO THIS FIRST
A dark, quiet page before the cover: his words, a paper flip clock, locked until **00:10 on 1 January 2027**. Story: made for Christmas, arrived with the new year. No new art: CSS/DOM, existing fonts, palette from HANDOFF.
- [x] I1 Screen: near-black warm ambient, slow soft snow or dust, one lamp glow, gentle vignette. Elegant lettering fades in line by line (**hand** style from A if built, else fade), phone first, never overlapping the clock. New `src/gate.js`; copy in `content.js`:
  `GATE.lines` (draft, his words): "I started making this before Christmas." / "I got a little late." / "But a new year is here, and I wanted you to start it with a smile."
  `GATE.locked` "This will open at ten minutes past twelve." `GATE.open` "It's time. Touch the clock."
- [x] I2 (flip animation not watched frame by frame) Clock: **open `docs/ref/flip_clock.png` first** (his reference) and match its build: a wide rounded retro case with glossy rim, a dark recessed window, big **split-flap** cards with a hinge line across the middle, small "am/pm" on the hour card, a little side date wheel, a button on top and a knob on the side. Recolour in **whitish red**: deep warm red case, cream-white rim, buttons and digits (dark red flap cards), soft red-and-ivory ambient glow on the dark page. Die-cut paper thickness and shadow like the rest of the site. No brand name or "quartz". (Aditya checked up to the end of the rails, 31 Dec)
  Time is 12-hour HH . MM with am/pm, plus **seconds** on a third, smaller flap pair (he asked for seconds; the photo has none). Device's real local time. Only changed cards flip, in stepped stop-motion frames. Fits a 390px phone without shrinking digits to unreadable.
- [x] I3 Lock: one constant `GATE.at = '2027-01-01T00:10:00'` (her local time). Compare with `Date.now()` on every tick and on `visibilitychange` (phones sleep), so it opens live while she watches and stays open ever after. At that moment: flaps settle, warm glow, chime if sound is awake, show `GATE.open`.
- [x] I4 Enter: locked taps only give the clock a small wobble. Unlocked: tap the clock → it unlocks, the dark lifts onto the scrapbook cover. That tap calls `wake()` (kit.js) so sound works on iPhone. Load the book behind the door so it opens at once; the book takes no taps or keys until then.
- [x] I5 His bypass: **five quick taps in the bottom-left corner** (72px, within 2 s) opens it at any time. Invisible. Keep clear of the notes tool (top-left, three taps).
- [x] I6 (dev link + reload seen; "Ride it again" skip not run) Skip the door for "Ride it again" (`sessionStorage 'again'`) and for dev links (`?page`, `?ride`, `?finale`, `?letter`, dev server only). A normal reload shows the door again. (Aditya checked up to the end of the rails, 31 Dec)
- [x] I7 Tie the ending to it: just before "Happy New Year, jaan" (G, note 45) one hand line: "I made it for Christmas. It reached you with the new year." Check no other copy tells her to expect it on Christmas day.
- [x] Test by setting `GATE.at` a minute ahead: flips, live unlock, tap, bypass, reload, 390x844 and 1294x816. Put the real time back and check it is locked.

## A. Shared text styles (notes 18, 26, part of 32) - do first
- [x] 18, 26: ride and finale instructions lose the paper slip. `ride/ride.js` `words()` CSS `.w.h`: no background, elegant italic (`FONT.poem`), cream, soft dark shadow, bottom centre. Keep `.high`. `.g` panel: check whether still used. Book slips (`slip.js`) stay paper (he didn't ask).
- [x] Add the **hand** style (reveal letter by letter, cream and gold variants) next to it, for D, F, G.

## B. The book (notes 1-10)
- [x] 1, 7: (sharp at 1294x816 at full quality; book now keeps resolution on slow devices. Needs his check)  blurry or small text. Gazette (`pages/gazette.js`) and Wrap Up (`pages/dolls.js`); check the other pages too. Look at canvas resolution, texture anisotropy/mipmaps (`main.js`) and film blur/dof before enlarging fonts. Compare crops before/after at 1294x816. (Aditya checked up to the end of the rails, 31 Dec)
- [x] 2: left pages tell the story (needs wrapping, 2-3 short lines; no new pages). Drafts for BACKS[1..7]:
  1 "Overnight the square went dark. No tree, no Christmas. The town asked for one person."
  2 "A tree needs a wish to carry. Give it yours."
  3 "It can't wait here. It's off to the square by road. Wave it off."
  4 "It left with no light. Someone hid a match behind these doors."
  5 "You're going after it. The night is cold, and you're not going alone."
  6 "It's a long ride. Take something warm."
  7 "One ticket, one train. Don't let go of it."
- [x] 3: wish page = **one** write-your-own box ("a wish for yourself, for the new year"). Remove the four options (`WISH.options`, `pages/wish.js`). The tag visibly ties onto the drawn branch (string wraps the twig, tag hangs and swings, not floating). Saved `wish` and `{wish}` in `FINALE.notes` must still work, including an empty wish.
- [x] 4: (threshold now 28; wiping not tried) window clears too slowly. `pages/window.js` `tick()`: `cells.size > 48` → about 28, then **all** frost fades off. (Aditya checked up to the end of the rails, 31 Dec)
- [x] 5: say why the match: "your tree left with no light. a match is hiding behind one door" (`DOORS.prompt`).
- [x] 6: shorter, story-led dolls text (`DOLLS.prompt/hint`): her "it's freezing. wrap up, then tap him", him "he's not letting you go alone. dress him", hint "tap to change".
- [x] 8: cocoa must show how to stir: prompt "stir in little circles" plus a looping circular arrow/finger trace until she starts (`pages/cocoa.js`).
- [ ] 9 (his words later): bird's lines are `ROBIN.taunt`, `ROBIN.caught` in content.js. Leave; tell him where.
- [x] 10a: better punch (`pages/ticket.js`, `pages/robin.js`): the punch tool comes down, bites, springs back, card jolts, chad drops. Hole fully visible: move it or the robin so he never covers it. Add a distinct punch "clunk" (kit.js sfx), not just `crack`.
- [x] 10b: pulling the whistle drags the cord down with her finger and springs back.

## C. The ride (notes 11-25)
- [x] 11, 12, 15, 25: speech clouds slide as the train moves. `ride/clouds.js` `update()` re-projects every frame: set x,y once when the card appears (clamped) and hold it. Keep the stepped wobble. Check all 5 speakers.
- [x] (feet on ground and walk to door seen; side walk-in only seen in positions, walk-out after a shop and at the start platform not seen) 13, 14: her doll floats up/down at stops (`ride/ride.js` `person()` and its callers). Make her **walk in/out** from the side on the 12 fps clock, feet on the ground; at a shop door, step through it. (Aditya checked up to the end of the rails, 31 Dec)
- [x] 16: upper captions carry a thin mystery thread (`ROUTE_LINES`, drafts): .13 "The windows stayed up. They heard you were coming." .47 "Someone has asked every shop to hold something for you." .66 "Why would a whole town wait up for one girl?" .91 "Almost there, jaan." A line is silently dropped if a cloud is talking then: nudge `at`, and confirm each shows.
- [x] 17: before the museum (about .34): "Ahead: a museum nobody in town will talk about."
- [x] (seen on phone view; laptop not run) 19: camera jumps up then down leaving the museum (`ride.js` around `hall.done`, `ride/museum.js`). Blend position and look with matched speed; check several frames.
- [x] 20, 24: each shop says why it matters (`SHOPS`, `ROOMS` lines):
  Post: "A tree travels with a letter. This one is yours."
  Chocolate: "It's a long cold night. Someone paid ahead so you'd stay warm."
  Globe: "He saves the days worth keeping. Yours are in here."
- [x] (in code, not seen on screen) 21: "And one kept warm." → "And a second, for whoever walks beside you." (Aditya checked up to the end of the rails, 31 Dec)
- [x] (in code, not seen on screen) 22a: `RIDE.on` "tap to ride on" → "let's go back to the ride, then". (Aditya checked up to the end of the rails, 31 Dec)
- [x] 22b: she gets to drink it: an extra tap "tap to drink", cup tips, level drops to empty, sound (`ride/rooms.js`, `ROOMS.choc`). Other shops keep their step count; auto-advance must still work. (phone)
- [x] 23: snowman family passes before the second line "Just sit with us a while." Move the scene further ahead or open the cloud earlier/creep so both lines play while they're in view (`clouds.js`, `ride/life.js`). (phone)

## D. The robin's flight (notes 26-30)
- [x] 26b: "tap to send the robin up" (`RIDE.lift`) → caption "The line ends. The rest is the robin's way." + hint "tap, and let him light the way". (in code, not seen on screen) (Aditya ticked it, 31 Dec)
- [x] 27: a poetic line at the top when the many people come out (add to `FLIGHT_LINES`, find the share by screenshot): "Door by door, they step out into the cold, as if they knew." (added at .27, not seen) (Aditya ticked it, 31 Dec)
- [x] 28: when he turns at the clock tower, camera rises to **his level** and follows behind him round the clock, not from below (`ride/flight.js` camera path; `CONTROLS.flight.towerClose`). Smooth in and out; clock stays in frame. (in code v162: `towerCam` in flight.js, `towerBack`/`sizeBehind` in content.js; framing checked by maths only, NOT seen on screen. If wrong, v161 has the old camera.) (v189: seen on screen at 390x844 and 1294x816. Phone was losing the clock off the right edge; on narrow screens the camera now sits further out, trails less and aims between him and the clock. Laptop unchanged.)
- [x] 29: no tree and no "waiting for you" here. .74 "Gold on every roof, and no one says why." .9 "And every spark is heading the same way." (in code, not seen on screen) (Aditya ticked it, 31 Dec)
- [x] 30: `RIDE.hush` "tap to grow your tree" → "hush… something is about to happen. tap" (in code, not seen on screen) (Aditya ticked it, 31 Dec)

## E. Finale up to the tree (notes 31-37)
- [x] 31: hard cut into the burst (seen at T 26; `ride.js` `toTree`, `SONG.surge`). Carry camera and glitter across, ease exposure; capture frames either side. (v163: camera now glides 3 s from the flight view into the finale (`cut` in ride.js). NOT seen; glitter and exposure not touched.) (done as K3.)
- [x] 32: `FINALE.tap` "tap your tree" → "go on. touch it." in the hint style, with a soft pulse on the tree. (words and hint style in; no pulse on the tree yet) (v163: `beckon` glow breathes on the tree while it waits. NOT seen.) (Aditya ticked it, 31 Dec)
- [x] 33: `FINALE.bring` → "They've brought you something." (no count). (in code, not seen on screen) (Aditya ticked it, 31 Dec)
- [x] 34: long parchment text must fit: `ride/tour.js` shrink loop stops at 36: let it go to about 24 and allow more lines, keep inside the paper. Test with a 120-character note and wish. (shrink to 24; long note not seen)
- [x] 35: `FINALE.made` → two beats with anticipation: "Aaand… do you know what all this made?" then "You already came through it." (`tour.js` `api.line`). (in code, not seen on screen) (Aditya ticked it, 31 Dec)
- [x] 36: camera stops at the tree top before the zoom out. `ride.js` `T < 118` / `T < 160` branches, `fx.js` `camPath`: one continuous move with no zero-speed point, straight into the name reveal. (stills seen; motion not watched) (v188: measured frame by frame: no stop, no jump from the last parchment to the top view.)
- [x] 37: parts sheet shown as a figure: `ride/gather.js` `little.push([drawn('snowman_1'), 3.3])`: `snowman_1` is the loose-parts sheet. Delete it or use `jointed('snowman')`. Then look at `?finale=180` for any other sheet and check every `drawn(...)` name.

## F. The gathering (notes 38-40)
- [x] 38: around T 185, a few small speech boxes by people ("there she is!", "yayyy", "finally!", "it's her"), fixed once placed. Below, in **hand** style, no paper: "We were never looking for the tree, Alice." Remove the `slip` class on `.w.l`. (hand line seen on phone; speech boxes by people NOT built)
- [x] 39: at T 208, as his doll walks up, move in to a real close-up of the two, people still visible around (`ride.js` `T > 160` branch). Ease in, hold; frame for both screen shapes.
- [x] 40: T 216, bottom, gold **hand**: "Baby, they were all looking for the girl who would light up at all of this. Like you, right now." (`FINALE.his`). Long enough to read. (seen on phone; laptop not run)

## G. Envelope and ending (notes 41-49) - all `ride/envelope.js` unless said
- [x] 41: she takes it then lets go. Her hand **keeps holding** it (his leaves) until it opens.
- [x] 42: a second page overlays the one from the envelope. Use **one** element: the folded paper inside the envelope slides out, travels to the middle and unfolds in thirds into the letter. (REOPENED by Aditya 31 Dec: a second page still fades in; see J) (done as K9.)
- [x] 43 (his letter): in since v198 (see K).
- [x] 44: side two: photo **left**, letter **right** (now reversed on wide screens). Phone: photo above is fine. Add a placeholder line to the stand-in: "[Aditya: write what will remind her of this scene at Christmas]".
- [x] 45: remove the 1-12 count in `midnight()`. Instead: "Finally…" (hand), heart bursts open, "Happy New Year, jaan." Bell sound optional, no numbers.
- [x] 46: no zoom out after the letter: `ride.js` `if (closed)` branch: drop `z` pull-back and `round` spin; camera stays where it was. (in code, not seen on screen)
- [x] 47, 48: remove the flying paper notes (`ride/after.js`, `AFTER.notes`). Only handwritten lines animating on **top** (same words), buttons at bottom. **Ask him for the screenshot of his previous website** showing the handwriting animation; meanwhile use batch A's hand style. (seen on the envelope layer alone; buttons not re-shot)
- [x] 49: saved picture and GIF (`after.js` `grab`, `ride.js` `picture`) both show: scene, letter side one lower-left and side two lower-right at the same height (band about the lower quarter), the letter photo framed in a bottom corner, and the end lines. These are HTML on screen, so draw them into the export canvas. GIF only (not live): camera revolves **close** round tree and the two dolls, one seamless loop. "Final photo" = the letter's photo (assumption). If four items crowd a portrait frame, make the export taller, not the text tiny. (picture seen; GIF still only the gentle sway) (picture ticked by Aditya; GIF lacks the letters, see J) (done as K5.)

## H. New: vintage camera (note 50) - last
- [x] (v174: seen both views with placeholders us_1..5; CSS 3D, rises from below; awaits his photos and captions in CAMERA) After the letter, a 3D vintage digital camera comes out of the envelope. Its button slides through photos on its rear screen. Photos carry his captions already, so add none. Skippable; then on to the ending. One shared list `CAMERA` in content.js; load photos one at a time; free them on close. (done as K10.)
  - **Real 3D, well made** (three.js geometry, not a flat picture or card): rounded metal-and-leatherette body with true depth, protruding lens rings with glass glint, viewfinder, flash, dials, strap lugs, a shutter button that visibly presses, and a lit rear screen. Procedural textures, warm key light and soft contact shadow, palette from HANDOFF. It turns from front to back as it leaves the envelope; she can drag to tilt it a little. Keep it light (low draw calls, dispose on close) and check close-up screenshots from front, back and three-quarter.
  - His photos: `public/photos/cam/1.webp, 2.webp, …` (4:3, captions written below inside the image).

## J. Fixes from Aditya, 31 Dec (after v163) - DO THESE NEXT
Ticked = he said it is fixed. His ticks in check_list.html live in his browser, so they are NOT known here.
- [x] Burst (and robins reassembling) jumped to the top view of her name: broken if/else, fixed v164.
- [x] Last parchment into the top view: no pause (v164), but he saw a small cut. v166: top-view yaw no longer jumps with T, glitter eases, bird stays. Needs his yes. (v188: measured, smooth.)
- [x] Flight into the burst: still an abrupt cut after v164 (his check). v166: last flight frame dissolves over 2.2 s (`ghost` in toTree). Needs his yes. (done as K3.)
- [~] Stuck message "The train got stuck... step 1 fetching the train, the page restarted while loading" on the door page. Check real phone and the built site (may be the `npx vite` reload; unconfirmed). (v188: built site checked: train loads, one page load, no message. Likely the `npx vite` reload; her phone unchecked.)
- [x] (v171: stills seen both views, climb = wall bottom quarter, bird centred, stays framed into the circle; motion not watched) Clock tower (`flight.js`): as before up the climb (behind him, bottom 1/4 wall, top 3/4 sky, him in the middle, a little closer). Level with him ONLY once he starts circling upward. Changes `towerCam` (v162); old `underCam` is in v161.
- [x] (v170, new line added in FLIGHT_LINES `moon`, seen both views) Moon scene: the line shown as the bird passes is too small.
- [x] (v168, seen 390x844 + 1294x816 with envelope() run alone) Envelope: the page that slides out must be the SAME one that unfolds; now a second page fades in over it (`envelope.js`).
- [x] (v174, seen both views) "Happy New Year, jaan" in the centre of the screen.
- [ ] From the flight on, everything a bit too fast. Speed settings equal v136; asked him whether to slow about 10% (`CONTROLS.flight.speed*`, `CONTROLS.finale.speed`), keeping song cues.
- [x] Font: replace the cursive on the scrapbook's left pages (`BACKS`, main.js) and on the final golden messages (`hand` style, src/hand.js, gold) with **Petit Formal Script**. Needs `@fontsource/petit-formal-script` in package.json (not installed; package installs are off in this chat). (done as K1 + K11.)
- [x] (v169, two frames seen from ?gather at 390x844; 540 wide, about 8 MB) GIF must show the letters, photo and end lines laid out like the saved picture (`after.js` `grab`, `ride.js` `picture`/postcard). Keep the text readable at GIF size.
His checklist (31 Dec 04:02): everything ticked except clock tower camera, glide into the burst, no stop at the tree top, one page unfolds, and the still-to-do / before-send rows. Ticks cover the door, book, ride, lines, gathering, letter text layout, saved picture, GIF sway and Ride it again. Stuck-train message: he ticks whistle->ride, but keep watching for it.

## From Aditya (collect; never block on these)
Letter text (43) · Christmas reminder line (44) · bird lines (9) · screenshot of old website (47) · new camera photos (50; he will send them) · any rewording of drafts.

## Before giving it to her
- [x] Delete the `notes.js` line in `index.html`. (v188: `vite.config.js` leaves it out of the built site; still there under `npx vite`.)
- [ ] One full run, cover to end, phone and laptop, sound on (needs his devices).

## Log
- v142: New Year door (`src/gate.js`, `src/hand.js`, `GATE` in content.js) and hint style. Dev: `?gate=seconds` opens the door after that many seconds. I7 goes in with note 45. Next: 18/26 check, then B.
- v143: B 3,5,6,8 done, 4 changed. Next: 1/7, 2, 10a, 10b. STORY.md not yet updated for the new lines.
- v144: left-page story; book render size no longer drops below .92. Next: 10a, 10b, then C.
- v145: 10a punch (tool bites, card jolts, chad drops, clunk; robin now perches clear of the hole), 10b cord drags and springs back. Seen in both views; sounds not heard. Next: C.
- v146: 11/12/15/25 clouds are placed once and held (clouds.js). All 5 seen holding in both views. Next: 16, 17, 20, 21, 22a, 24 (copy).
- v147: 16/17/20/24 lines in and seen (route lines now wait for clouds), 21/22a in code, smaller shop title. Next: 13/14, 19, 22b, 23. STORY.md still to update.
- v148: 13/14 her doll walks in/out, no hop, feet trimmed to ground, goes to the foot of the doorway. Next: 19, 22b, 23.
- v149: 19 museum exit: camera eases back with no tilt up or snap (museum.js); ?hall dev link no longer jumps back to an earlier shop. Next: 22b, 23, then D.
- v150: GATE.on switch (content.js); once the scrapbook is reached that browser skips the door for good (localStorage 'opened'); slip says RIDE.go while the town loads; one auto reload if the ride fails to load. Whistle->ride worked here on the built site (?page=8, door on and off, 390x844); his freeze not reproduced.
- v151: the v150 auto reload is gone; a failed or stalled ride load now shows step + error on screen (src/report.js, mark() steps in ride.js), art loads retry 3 times. His 'stuck at Hold on' NOT fixed yet: waiting for that screenshot.
- v152: door shows on every visit again; passing it reloads into a plain scrapbook (sessionStorage 'through', used once), so nothing from the door is alive for the book or ride. Built site, headless: door, bypass, ticket, whistle, ride OK; reload shows door again. Needs his check.
- v153: ticks updated (Aditya checked up to the rails); 37 snowman parts sheet removed from the crowd (seen at T195, phone). Next: 34, 45+I7.
- v154: 45+I7 midnight (no count), 44 photo left, 47/48 handwritten lines replace flying notes, 46 no pull-back (GIF sways), copy for 26b, 29, 30, 32-35, 38, 40. 44 reminder line shows on dev only. Next: check [~] finale lines, then 27, 39, 36, 31.
- v156: 22b drinking (4th tap, ROOMS.choc.sip), 23 snowman cloud opens sooner and crawls. Seen on phone.
- v157: 38 shouts (FINALE.shouts), 39 close-up (gather.js step 4), orbit kept clear of the boughs, readable hand captions, 27 line added. Seen both views.
- v158: 41 her hand holds on until it opens; 42 one folded page travels out and unfolds. Seen both views.
- v159: 36 the rise starts while the climb is still moving (ride.js, T 108-140). Stills at T112/118/126/140 right; motion not watched. Next: 49, 31, 28, 32 pulse, 50.
- v160: 49 saved picture (1080x1920): scene, two letter sides, photo, end lines; checked from the ?gather view. GIF part not done.
- v161: checked 46 (still camera, lines, buttons) and 34 (110-character wish fits); notes now sized by height too, clear of the flourish.
- v162: 28 tower camera now level with him and trailing. Not built with vite or seen (no package install here).
- v163: 31 camera glide, 32 tree pulse, both unseen. 49 GIF revolve left: capture uses the live canvas and flat paper needs eyes. 50 not started.
- v164: FIXED a v159 bug (broken if/else in runFinale) that showed the top view for the whole finale before T 108. The rise now starts 3.5 s before the parchment tour ends (`rise`). Flight/finale speeds compared with v136: identical. Not seen on screen. 36 stays [~].
- v165: notes only. Added section J from his 31 Dec feedback.
- v166: the two cuts above; neither seen on screen.
- v167: notes only, his checklist ticks and the GIF fix.
- v168: one-sheet envelope unfold, last line centred. Next: GIF letters/photo/lines, clock tower camera, moon line. Speed and font left as they are.
- v169: FIXED a v166 crash (ride.js runFinale: a comment swallowed `seen` and `middle`, the finale threw every frame). Recheck the parchment-to-top-view items. GIF now uses the saved picture layout. Next: clock tower camera, moon line.
- v170: moon line, tower camera level only when circling. Next: climb framing (look up the wall, camera.up radial), GIF circle (49), vintage camera (50).
- v171: climbCam in flight.js. Next: GIF circle (49), vintage camera (50).
- v172: GIF circle built (ride.js orbit, gather.face), OFF via CONTROLS.gif.circle. Tree frames well at radius 42; to fix: couple not visible, big light trail (heart) near camera. Old sway still on. Then vintage camera (50).
- v173: GIF circle ON and seen (four angles, 390x844): tree, presents, both dolls from the front; heart hidden in GIF frames. Laptop GIF not captured (test timed out). Next: vintage camera (50).
- v174: ride/camera.js + CAMERA in content.js. Left: full finale run, GIF on laptop, his text/photos, notes.js line.

## K. Aditya's review of v174 (31 Dec, laptop 1294x743) - CURRENT LIST, do in this order
Done in v175: flight captions were tiny (CSS broken in v170); GIF circle off (shook the screen).

### Session 1: broken and readability
- [x] (v178/v180: Berkshire Swash; left page 1, a flight caption and a gold line seen) K1 Fonts (notes 1,3,9,14,17): one bold, readable script for book left pages (`BACKS`, B3/B6), upper flight captions (same face as "the line ends here") and gold messages. Try Petit Formal Script (package install works now).
- [x] (v178: removed from content.js; full flight not watched) K2 (10) Remove the moon line (`FLIGHT_LINES` `moon`). (line is gone from content.js.)
- [x] K3 (11, T38) Flight to burst: now a faded overlay (`ghost` in toTree). One continuous camera move from the hush, "something is coming", no dissolve, no hard cut. (v184: overlay removed; the real pops fixed: frozen star cloud, snow drift, house shadows/glows, trail. Real frames across the switch seen, phone.)
- [x] (v180: gathering keeps render size >= .92 (view.sharp); seen sharp at q=3 laptop; cause not confirmed, ask if his shot was the screen or the GIF) K4 (18, T346) Dolls blurred in the last frames. (v188: closing shots seen sharp, phone, outfits on.)
- [x] K5 (19) GIF: screen shook on save; dolls not in the clothes on screen (screenshot: her red sweater + jeans, his black jacket); letters missing for him (reproduce). Then re-enable `gif.circle`. (v185: circle back; drawn with lens.aside; couple always in front. Real GIF made and frames checked.)
- [x] (v179: seen both views, she is on the platform before the train leaves; leap 5 s) K6 (5) Ride start: train has passed before her doll arrives. Time them together.

### Session 2: the ending
- [x] K7 (12, T58) "go on, touch it" has no context: add anticipation before it. (v183: two lines, then the hint and glow; phone.)
- [x] K8 (13, T150) "a whole town ..." line: bottom right, heavier, e.g. "a whole town, made just for you". (v183: bottom right, seen both views.)
- [x] K9 (15, T254) Letter stretches: real three-part 3D unfold, same sheet. (v187: two hinged flaps, plain backs. Both views.)
- [x] K10 (16, T296) Camera: line "and one more thing for you"; rises showing its back, turns round to the screen; she presses power, then each click shifts a photo realistically. KEEP caption style and filter. (v186: silver compact. Both views. HIS: 5 captions in CAMERA.photos.)
  - LOOK: open `docs/ref/vintage_camera.png` first. A silver 2000s compact with brushed metal and rounded edges. Back (right picture): large screen on the left; on the right the viewfinder, mode switch, round four-way dial with centre button, small round buttons, speaker dots; small star charms. Front (left pictures, for the turn-around): big round lens, flash, wrist strap with a beaded charm. No brand names or logos.
- [x] K11 (17, T317) "I made it for Christmas..." into "Happy New Year, jaan" must flow; heart forms slowly and smoothly; text was very dim (his screenshot) and needs the K1 font. (v183: one flow, heart draws over 6 s, bold script; both views.)

### Session 3: ride and book extras
- [x] (v177: post office line seen; other two are copy edits, ROOMS in content.js) K12 (8, stop) Each shopkeeper's first line greets her in their own manner ("so you are finally here", "am I seeing right").
- [x] (v177: seen at stops, 390x844; post office also on laptop) K13 (6, stop) 3D name boards on the ground before each shop.
- [x] K14 (7, T 0.53) Santa card at the first time the track climbs over another track (confirm meaning). (v182: meaning confirmed: first flight starts as the train climbs the bridge at d759, music swells to the crest. Seen both views; swell NOT heard.)
- [~] (v177: hidden form in index.html + POST in ride.js; enable Forms in Netlify, test after hosting) K15 (2, B4) Aditya gets to see her wish on the hosted site (Netlify Forms; tell her or not is his call).
- [~] K16 (5) Better music for the ride start (needs his audio file). (v182: composed by us, tools/make_music.py -> public/sfx/ride.mp3; plays. Needs his ear.)

His own: (4, B9) bird lines; letter; reminder line; camera captions and photos.
- v177: session 3. Open: K14 (meaning unconfirmed), K16 (needs his audio file). Next: session 1.
- v178: K1 font, K2 moon line removed. Next: K6, K4, K3, K5.
- Screenshots: swiftshader is slow; shoot one scene per call, `?q=3`, and set sessionStorage 'through'='1' to skip the door.
- v179: K6 done. K4: dev __finale(346) on a phone view shows the envelope with dolls fairly sharp, not reproduced; needs his screenshot. K5 lead: the GIF draw goes through post.js and overwrites prev/last, so the next frame motion-blurs (likely the shake); unfixed, circle still off. Next: K3, K5.
- v180: K4 resolution floor. Next: K3, K5.
- v181: saved picture/GIF: letter sheets moved down (they hid both dolls) and text refitted; seen via __postcard on a phone view. Actual GIF file not generated. Order suggested to him: K7, K8, K11, K3, K5, then K10, K9.

- v182: K14, K16. v183: K7, K8, K11. Test hooks: ?midnight, ?album (envelope), ?parchments&build (build-up). Next: K3, K5, K10, K9.
- v185: K5. Note: index.html wipes outfits/tree/wish on each fresh visit; tests must set sessionStorage again=1. Next: K10, K9, K4 check.
- v186: K10. Next: K9, K4 check.
- v187: K9. Next: K4 check, built-site smoke test.
- [x] K17 (v190) His 11 photos in the camera, each cropped to 4:3 (letter = strip + drawing). Order and captions: `CAMERA.photos` in content.js; files in public/camera/. Captions empty on purpose. Seen: all 11, 390x844 and 1294x816, camera opened on its own (not through a full run); one test caption on phone.
- [x] (v194) His 11 museum captions and new order (new 4 = old 5). Plates grow to fit; bracket on its own line. Seen spots 3,5,7-10,12 phone, 10 laptop. Next: his letter.
- [x] (v195) Caption 4 added; hall turn now ends before plate 7 (it could face bare wall). Seen all 12 on 390x844 (held), 3,5,7,10 on 1294x816. Via ?hall link, not a full run. Next: his letter.
- [x] (v196) Santa first pass farther (56), from off screen, full width; ?santa=u now previews it. Stills seen both views, not the live climb.
- [~] (v196) Music before the museum made minimal (tools/make_music.py: bells, sparse music box, soft bass), played quieter, hushed in the gramophone corner. NOT heard: needs his ear.
- [x] K18 (v191) Camera has real thickness, protruding lens, soft contact shadows, brushed grain, gold dust + sparks, slight float (ride/camera.js). Seen 390x844 and 1294x816, camera opened on its own; frame rate on a real phone untested.
- [x] (v197) Letter turns over by itself so both sides are even (`ENVELOPE.front: 'auto'`, `letterSides()` in content.js). Seen normal length 390x844 + 1294x816 side one and two, double length on phone; envelope run alone. Saved picture uses the same split, not seen.
- [x] (v198) 43: his letter in (ENVELOPE.letter), smoothed from his draft at his request; awaits his yes. Roomier pages. Both sides seen whole at 390x844 and 1294x816; 360x640 scrolls as it writes. Saved picture not seen.
- [ ] (v197) CURRENT: his handwritten words. Sheet: docs/HIS_WORDS.txt. When he sends it, copy verbatim into content.js (never reword), then check letter, parchments, end lines both views.
- v200: letter fits short phone screens (664 tall): photo takes no room on side one, smaller photo and tighter lines on short screens, min size 14. Seen whole at 390x844, 390x664, 360x640 side one, 1294x816. His HIS_WORDS sheet came back unchanged (Dec 31).
- v201 (31 Dec): his sheet, sections 1 and 3, in content.js. Letter seen both sides at 390x844 and 1294x816, fits. End lines built, not watched.
  Pending from the same sheet: 2 (only new: first note "Your wish : {wish}.. I hope will come true this year jaan"), 4 (only new: first "Baby you're my whole lot world you know"), both after suggestions; 5 (envelope letter = same as the final letter), not asked yet. Open: "playing here on left" is on side 1, the photo shows on side 2 (above the letter on phone).
- v202 (31 Dec): his 12 parchments replace the old notes (typo fix "letting go"); "little moment" sentence moved to letter side 2 (seen on desktop). Long parchments now dwell longer (tour.js, .045 s per character; not watched). She opens it on DESKTOP ONLY: stop phone checks.
  Next: AFTER.notes becomes a short poetic ending (options offered, waiting for his pick).
