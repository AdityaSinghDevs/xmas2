// EVERY WORD SHE READS IS HERE. Rewrite in your own voice.
export const NAME = 'Alice'
// THE MUSEUM. One line per picture, in the order she walks past them: move a line to move the picture.
// The first half of the list hangs on one wall, the second half on the other.
// photo: a file in public/photos. size: 1 is normal, 1.3 is the biggest (more than 1.35 is cut to 1.35).
// caption: your words under that picture (a long one wraps onto two lines).
export const GALLERY = [
  { photo: 'photos/2.webp', size: 1   , caption: 'My sweet lil angel' },
  { photo: 'photos/3.webp', size: 1   , caption: 'You and your Sarpanch hihi' },
  { photo: 'photos/4.webp', size: 1.35, caption: 'My favourite one together' },
  { photo: 'photos/5.webp', size: 1   , caption: 'And how can we ever forget this one' },
  { photo: 'photos/6.webp', size: 1   , caption: 'Just Me and You and Metros (also the steamy stuff from that day shhh)' },
  { photo: 'photos/10.webp', size: 1   , caption: 'Is there anybody cuter than this woman out there?' },
  { photo: 'photos/7.webp', size: 1   , caption: 'Two Bhondus in one frame (ik you love this one)' },
  { photo: 'photos/11.webp', size: 1   , caption: 'I love when this gorgeous woman smiles' },
  { photo: 'photos/9.webp', size: 1   , caption: 'First mirror selfie tgt haha' },
  { photo: 'photos/1.webp', size: 1.35, caption: "Another one of my favourites (When's you gonna sit on my lap so i can hold you tight)" },
  { photo: 'photos/8.webp', size: 1   , caption: 'My woman and Her Man (that sounds so wrong lmao)' },
  { photo: 'photos/12.webp', size: 1   , caption: 'Lastly, Ole, Daddy ji hehe 😝' },
]
export const COVER = { title: ['A Christmas', 'Book'], pull: 'PULL', for: 'made by hand for', hint: 'pull the ribbon down', more: 'keep pulling…' }
export const GAZETTE = {
  dateline: 'New Year’s Eve, 2026', editions: ['Midnight', 'Morning', 'Afternoon', 'Evening'], edition: 'Edition', price: 'Price: one smile',
  masthead: 'The Alice Gazette',
  headline: ['THE TREE IS GONE', 'NO TREE, NO CHRISTMAS'],
  sub: 'Christmas has been asked to wait. One person hasn’t had hers yet.',
  weather: ['THE WEATHER', 'Bitterly cold.', 'Snow all night.', 'Chance of you', 'being missed:', '100%'],
  story: 'The lamps are low and the shops are waiting. The town says only one person can put this right.',
  wanted: 'WANTED: ONE ALICE', errands: ['1. Make the town a new tree.', '2. Tie a wish to it, and see it off.', '3. It leaves unlit. Find it a match.', '4. Wrap up, pack cocoa, and follow it.'],
  sign: 'sign here to take the job', signed: 'ACCEPTED', after: 'now turn the page →',
}
export const FLOW = {
  errands: ['tree', 'wish', 'send-off', 'match', 'wrap up', 'cocoa'],
  next: ['Wish tied. Turn the page and see your tree off →', 'It’s gone ahead, with no light. Find it a match →', 'Match in pocket. It’s freezing: dress warm →', 'Warm enough. One thing for the road →', 'Someone laughed at the cocoa. Sounded familiar. Now go after your tree →'],
}
export const WISH = { title: "Tie a Wish, It'll come true", prompt: 'a wish for yourself, for the new year', own: 'write it here', done: 'it travels with your tree' }
export const WINDOW = { title: 'See It Off', prompt: 'your tree is leaving. wipe the glass', message: 'See, There it goes.', after: 'your tree and your wish, on the way.', plain: 'it left a while ago.' }
export const DOORS = { title: 'Find the Match', prompt: 'your tree left with no light. a match is hiding behind one door', stamp: 'MATCHES', items: [
  'A button. Nobody knows whose.', 'One hug, payable in person. No expiry.', 'Your laugh. Still my favourite sound.',
  'A blank map. No peeking yet.', 'One film night. You pick. Even that one.'], match: 'THE MATCH! Keep it safe.' }
export const COCOA = { title: 'Cocoa for the Road', prompt: 'stir in little circles', mallows: 'now tap to drop in marshmallows', done: 'lid on. still warm.' }
export const TICKET = { line: 'THE PAPER LINE', admit: 'ADMIT ONE', date: '31 · XII · 2026', note: 'Your tree went by road. You go by rail.', dest: 'DESTINATION: a surprise' }
export const BACKS = ["", "Overnight the square went dark. No tree, no Christmas. The town asked for one person.", "A tree needs a wish to carry. Give it yours.", "It can’t wait here. It’s off to the square by road. Wave it off.", "It left with no light. Someone hid a match behind these doors.", "You’re going after it. The night is cold, and you’re not going alone.", "It’s a long ride. Take something warm.", "One ticket, one train. Don’t let go of it.", ""] // left page beside the next one (laptop only)
export const TREE = { title: 'The Workshop', prompt: 'the square is empty. make its tree', more: 'a little more…', ready: 'send it when it feels right', stamp: 'SEND IT TO THE SQUARE', gone: 'Off it goes', turn: 'now turn the page →', colour: 'COLOUR', hint: 'tap Lights again for more strings · Colour changes them', lights: 'LIGHTS', snowy: 'SNOW', clear: 'NO SNOW' }
export const DOLLS = { title: 'Wrap Up Warm', prompt: { her: 'it’s freezing. wrap up, then tap him', him: 'he’s not letting you go alone. dress him' }, hint: 'tap to change', smile: 'oh. he likes it.' }
export const ROBIN = { taunt: ['He has your ticket. Tap him.', 'This little thing!.', 'Give it back birdyy.', 'Okay last time. You’ve got it.'], caught: 'Finally! Got him. Ticket safe.' }

// leap, ride and finale
// ================================================================================================
// CONTROLS: every number worth tuning, section by section. Change one, save, look.
// Also: SONG (below) = the song and her tap in the hush. GLITTER (end of file) = the gold stars.
// ================================================================================================
export const CONTROLS = {
  film: { pixels: 3e6, blur: .35, rays: .6, ao: .45, contrast: 1.16, dof: .0035, fog: .85, grade: 1.9, grain: .018, hand: 1 }, // hand: how much the camera floats // motion blur, light shafts, contact shade, filmic contrast (0, 0, 0, 1 = off)
  book: {
    unlockAfter: 75,      // seconds before a page unlocks even if unfinished
    decorations: 5,       // pieces on her tree before it can be sent
  },
  ride: {                 // the train. speeds are units a second; the whole line is about 1060
    speed: 15,            // cruising speed everywhere outside the museum (it was about 6)
    holdBoost: 1.35,      // times faster while she holds the screen
    pickUp: 1.4,          // how quickly it changes speed. higher = snappier
    sceneSlow: .5,        // easing off near the street scenes. 0 = never, 1 = strongly
    chimneySpeed: 3.2,    // while Santa is stuck in the chimney
    talkSpeed: .9,        // while a speech cloud is up
  },
  museum: {
    at: .36,              // where on the line the hall stands (0 = start, 1 = end)
    speed: .75,           // the slow glide inside
    holdPhoto: 30,        // longest it stays on a tapped photo, seconds
  },
  shops: {
    at: [.27, .53, .78],  // Post Office, Chocolate House, Snow-Globe Maker, along the line
    enterAfter: 6,        // seconds at the door before going in by itself
    stepAfter: 6,         // seconds before the next step happens by itself
    leaveAfter: 7,        // seconds after the last step before riding on
  },
  santa: {
    first: 5,             // seconds after the museum before he first appears
    every: 30,            // seconds between appearances
    flyPast: 12,          // seconds to cross the sky
    chimney: 6,           // seconds stuck in the chimney
  },
  flight: {               // the robin
    speedRoofs: 21,
    speedStreets: 8.5,
    climbSpeed: 4,        // speed at the foot of the clock tower
    climbGain: .45,       // how much faster it gets for each unit of height
    speedWinding: 12,     // spiralling up to the bell
    speedBell: 8,         // circling the bell
    sizeRoofs: .68,
    sizeStreets: .3,
    sizeTower: .085,
    towerClimb: 5,        // how far below him the camera sits on the straight climb
    towerBack: 7,         // how far out from him the camera sits on the clock tower (it stays at his height)
    sizeBehind: .24,      // his size while the camera is at his level there
    bellVolume: 1.8,      // the clock's strikes. 1 = as before
  },
  tower: {
    scale: 1.8,           // the whole clock, width and height together
    extra: 8,             // extra brick shaft: taller only
  },
  finale: {
    speed: 1.3,           // how fast the finale runs after the tree starts. 1.6 = brisker
    spin: .36,            // how fast the camera goes round her tree (radians a second; .36 = a turn in 17 s)
    rush: 1.8,            // once the tree is whole, the camera goes this many times faster
    zoom: .38,            // how far it comes in and goes out again while she is asked to tap (0..1)
    fireworks: 64,        // shells over the town in the 18 s after the surge; every fourth is a heart
    skyFireworks: 100,    // shells that keep going up again and again from then to the very end. 0 = none, 180 = a crowded sky
    flakes: 2000,         // gold leaf that builds her tree (each drags 5 fainter copies). lower if the phone stutters
    flakeSize: .17,       // size of a leaf
  },
  fetch: {
    wait: 18,             // seconds of "tap your tree" before the robins leave by themselves
    zoomIn: .20,          // how close the camera comes while the tree breaks into robins. 0 = not at all, .42 = very close
    turn: 8,            // seconds for the one turn round the tree as it breaks. lower = faster (7 to 16)
  },
  match: {
    wait: 12,             // seconds the dark tree waits for her tap before the match strikes itself
    heartSize: 1.6,       // SIZE, same from sky to ground. 1 = smaller (just round the tree), 2 = bigger
    heartDrop: .04,       // seen from the sky: how far the heart sits below the tree's middle (in half heart-widths)
    heartTilt: -12,        // TILT in degrees. plus = leans left, minus = leans right, 0 = upright
  },
  letter: {
    speed: 34,            // letters a second as his letter writes itself (she can tap to finish it)
    zoom: 1,              // HANDS: how big the hands and envelope are. 1.2 = closer, .85 = further off
    tiltPhone: 58,        // HANDS: how steeply the arms come in on a phone (degrees). steeper shows more sleeve
    tiltWide: 30,         // the same on a wide screen
  },
  after: {
    spin: .42,            // how fast the camera goes round after the letter
  },
  gif: {
    frames: 32,           // ten a second; one full circle
    circle: true,          // false = a gentle sway instead
    radius: 42,           // how close the circle is
    height: 12,
    width: 540,           // bigger = sharper and a much heavier file
  },
  birds: {
    volume: 1,            // his robin and wing sounds. .6 = softer, 1.5 = louder, 0 = off
  },
  gather: {
    people: 100,          // how many gather round her (0..180). lower it if the phone stutters
    robinSize: .85,       // the robin that lands on her shoulder (her doll is 4.6 tall)
  },
  tour: {
    dwell: 1.6,           // seconds in close on each parchment
    hop: 1.9,             // seconds from one to the next, round the tree
    palm: 4.8,            // seconds on your palm photo
  },
}

export const RIDE = { lift: 'tap, and let him light the way', hush: 'hush… something is about to happen. tap', stay: 'tap to stay with a picture', walkOn: 'tap to walk on', punch: 'tap your ticket to punch it', whistle: "now pull the whistle baby, Let's go", go: 'Hold on.', lantern: 'someone with a lantern is just ahead', stoke: 'press and hold to go faster', needle: 'tap to play the gramophone', door: 'tap the door to go in', plug: 'tap to plug in their lights', on: 'let’s go back to the ride, then', arrive: 'The line ends here love. The rest is the robin’s way.', lamps: 'tap to let him light the way and sit back now baby' }
// the tour runs on the song (seconds into war-is-over.mp3). Loudness is flat from 0:40 to 3:00: set `peak` by ear.
export const SONG = { depart: 8, peak: 273.3 /* 1:00 into the second play */, bar: 2.461, loopBars: 4, surge: 273.3 /* the boughs start on this beat: move by ear */, lead: 7 /* her tap in the hush fades to this many seconds before it */, fade: 4 /* seconds that slow fade takes */, wait: 12 /* seconds of "tap" before the tree starts by itself */ }
export const FINALE = {
  // said by the town as it gathers round her, then by him when he reaches her
  all: 'We were never looking for the tree, Alice.',
  shouts: ['there she is!', 'yayyy!', 'finally!', 'it’s her!'], // small boxes among the crowd, just before that line
  his: 'Babyy, they were all looking for the girl who would light up at all of this. Like you, right now.',
  postcard: 'Your Christmas · New Year 2027',   // the line under her name on the saved postcard
  fetch: 'They’ve gone to fetch something.', bring: 'They’ve brought you something.',
  tap: 'go on. touch it.',
  wait: ['Shh… your tree is holding its breath.', 'There’s something inside it. Only you can wake it.'], // the build-up before she is asked to touch
  windows: 'The town can see it now.', shops: 'Everything you found comes with you.', climb: 'Higher.', made: 'Annnd… do you know what all this made?', through: 'You already came through it.', name: 'A whole town, made just for you.', hold: 'press and hold to stay',
  // THE PARCHMENTS: put your own words here. Twelve are picked at random each time; the first is always one of them
  // ({wish} is the wish she tied on). Keep each one short: she has about two seconds.
  notes: [
    'Your wish : {wish}.. I hope will come true this year jaan',
    'You know I love when you put your hands on my face, my hair, pull my cheeks and just tell me how much loved I am hihi',
    'I love you more than anything in this entire world babyy',
    'Just you, me and my “Kyaa huaa” against the world',
    'One forehead kiss. from you. to me. anytime.',
    'My baby, my princess, my jaan, my jaanu, my kuchupuchu, my sweetheart, my cutu, my sweetu, my alsu, my lil bunny',
    'May this year be the happiest one for you jaan',
    'this entire town it belongs just to you',
    'May all your troubles be mine, and May all my happiness be yours',
    'I have said it already so many times, but ill say it again, baby “Tsi chhukh myani jannat”',
    'The smile you had right now, keep it always, I like you better that way',
    'Aint ever letting go of your hand kuchu, write this on your heart ( and just know it belongs onli to me hmph)',
  ],
  dot: 'your tree is still dark. tap to strike your match', bright: 'There it is.',
  save: 'tap to keep a postcard',
}

// inside the shops. lines: on entering, after the first tap, after the second, after the third.
export const ROOMS = {
  post: { to: 'Alice', where: 'The house with the lit tree', hint: 'tap to go on', lines: ['Oh, So you are finally here. I have been watching the door.', 'Postmarked tonight.', 'Sealed properly.', 'Not yet. Find your tree first.'] },
  choc: { hint: 'tap to pour', sip: 'tap to drink', lines: ['Am I seeing right? It’s you! I kept it warm.', 'One for you.', 'And a second, for whoever walks beside you.', 'Drink it warm.', 'Warm all the way down.'] },
  globe: { hint: 'tap to shake it', lines: ['Well, I never... You actually came. Go on, try shaking it.', 'A tree, to begin with.', 'Oh a lil visitor.', 'And the thing that he knows you love.'] },
}
// Aditya's own letter, one line per entry. Empty: the Post Office ends with the sealed envelope. Never fill it in for him.
export const LETTER = []

// the three shops: sign and first line
export const SHOPS = {
  post: { title: 'The Post Office', line: 'A tree travels with a letter. This one is yours.' },
  choc: { title: 'The Chocolate House', line: 'It’s a long cold night. Someone paid ahead so you’d stay warm.' },
  globe: { title: 'The Snow-Globe Maker', line: 'He saves the days worth keeping. Yours are in here.' },
}
export const POSTMARK = '1 JAN'   // on the envelope in the Post Office
export const TAB_TITLE = 'A parcel for you'   // browser tab

// torn-paper clouds on the ride: who speaks, how far along the line (0..1), and what (one cloud after another)
// the flight: one poetic line at a time. at: share of the flight (0..1), or 'bell' for when the clock strikes
export const FLIGHT_LINES = [
  { at: .03, text: 'For so long, these windows kept their dark.' },
  { at: .19, text: 'Then one small wing went by, and one woke.' },
  { at: .27, text: 'Door by door, they step out into the cold, as if they all know what has happened.' },
  { at: .36, text: 'Lamp by lamp, the streets remember how to glow.' },
  { at: 'bell', text: 'Even the old clock has found its voice.' },
  { at: .74, text: 'Gold on every roof, and no one says why.' },
  { at: .9, text: 'And every spark is heading the same way.' },
]
export const FLIGHT_HOLD = 5.5 // seconds each line stays

// the ride: a few lines along the way. at: share of the line (0..1)
export const ROUTE_LINES = [
  { at: .13, text: 'The windows stayed up. They heard you were coming.' },
  { at: .34, text: 'Ahead: a museum nobody in town will talk about.' },
  { at: .47, text: 'Someone has asked every shop to hold something for you.' },
  { at: .66, text: 'Why would a whole town wait up for one girl?' },
  { at: .91, text: 'Almost there, jaan.' },
]

export const CLOUDS = [
  { who: 'him', at: 0, lines: ['Looking for someone. She’ll know.', 'Oh no. Is it…'] },
  { who: 'runners', at: .08, lines: ['Is that her?'] },
  { who: 'carols', at: .2, lines: ['I think I know that smile.'] },
  { who: 'snowman', at: .55, lead: 17, creep: .4, lines: ['No need to feel Christmassy.', 'Just sit with us a while.'] },
  { who: 'skaters', at: .8, lines: ['She’s still looking.', 'And she’s nearly here!'] },
]

// the envelope at the very end: the two of you, five frames (public/art/us_1..5.webp)
// his arm, her arm, the envelope, then HIS LETTER: one entry per paragraph ('' = a gap). His words, smoothed with him.
export const ENVELOPE = {
  give: 'Take this. It belongs to you.',
  take: 'tap to take it',
  hint: 'tap to open it',
  turn: 'tap to turn it over',
  front: 'auto',       // where the letter turns over: 'auto' shares it evenly, or a number of entries for the first side
  close: 'tap when you’re done',
  finally: 'And Finally…',
  late: 'I made it for Christmas. It reached you with the new year...So',
  midnight: 'Happy New Year, jaanu.',
  // reminder: '[Aditya: write what will remind her of this scene at Christmas]', // dev server only, never on the live site
  letter: [
    'My dearest Alice,',
    'My baby, honestly, I didn’t think I’d get to see you this Christmas. But I did, and it was so, so good. I was so happy, and I hope you were too, hihi.',
    'I know Christmas, and a few other things, don’t sparkle for you the way they used to, for reasons we both know. And you don’t have to make them. I only wanted this one to fall softly on you, warm and full of love, and I hope you felt every bit of it.',
    'Because I think that girl is still in there, under all the winter, the one who lights up at all of this. I love her so very much, and I hoped I could make her happy too.',
    'Things happened last Christmas, and I am sorry for my part. I would never want to hurt my lil princess. Even if it’s late, I’m glad I learned how to love you, and some days that’s all I care about.',
    'Enough sulking, hehe. I hope all this made you smile and smile, left you a little in awe, and that meeting this Christmas filled a corner of your heart too.',
    'So, my baby, here is your tree, with every light on it. Here are so many tiny people who were just waiting for you and love you and want to see you happy, and a whole town I built just for you. It will always be here, waiting for you, reminding you that you are so loved, adored and cherished by so many digital people hehe, but a real me.',
    'I hope 2027 brings your wishes home baby. May you laugh till your belly hurts and smile till your cheeks do. May you be loved till your heart is full. Do the things you’ve always wanted, take the leaps you couldn’t before, and get yourself lovely things.',
    'Most of all, I hope this year is kinder to you. May it, and every year after, bring all you could ever want, even what you never told me. May you bloom, succeed, and feel whole in your own life.',
    'I hope I could make you fall in love with christmas once again, And I hope I get to make you the happiest girl there is, happy to be loved by none other than me.',
    'Merry Christmas, jaanu, and a happy new year. Here’s to new beginnings. Keep smiling the way you did all through this journey. As for my wishes… they’re on some tree somewhere, haha.',
    'And ofc you know this little moment playing here on left from this Christmas hihi.',
    '— Your Aadi ♡',
  ],
}

// the letter's two sides, as she reads them and as the saved picture shows them
export function letterSides({ letter, front } = ENVELOPE) {
  let at = front
  if (at === 'auto') { const half = letter.join('').length / 2; let n = 0; at = 0; while (at < letter.length - 1 && n < half) n += letter[at++].length }
  return [letter.slice(0, at), letter.slice(at)]
}

// S9: after the letter. THE FINAL LINES: they write themselves one below the other and stay, on screen, in the
// saved picture and in the GIF. Change any words here. notes: as many lines as you like (keep each short).
export const AFTER = {
  notes: ['So many lights in this town, in this tree but..','My light will forever be you', 'I love you, my lil Alice.'],
  picture: 'keep this picture',
  gif: 'keep it moving (GIF)',
  making: 'making your GIF…',
  save: 'save your GIF',
  again: 'ride the train again',
}

export const PARADISE = 'Baby, wherever the world takes me, you will always be my home.'

// The little promise beneath the ending
export const FOREVER = [
  'And when the years grow long, or the days forget their light,',
  'come back to this little town, where winter keeps our world awake,',
  'and know that even from far away, some part of me is always here with you.'
]

export const SAVE_GUIDE = 'Keep this little world for the days you need a little light'

// The gold glitter of the robin's flight. Change a number, rebuild, look.
export const GLITTER = {
  count: 25000,        // how many stars. more = richer but heavier on her phone (10000 - 40000)
  size: 1,             // star size. 1 = normal, 1.5 = bigger
  brightness: 1,       // 0.5 = faint, 1.4 = blazing
  twinkle: 1,          // how fast they sparkle
  burst: 1,            // how high and wide they leap off the roofs
  rivers: 5,           // how many golden rivers pour into the middle (3 - 10)
  swirl: 1,            // how much the rivers curl as they come in. 0 = straight
  stream: .66,         // share of the stars that run in the rivers (the rest leap off the roofs)
  travel: 1,           // time taken to reach the middle. 1.5 = slower, 0.7 = faster
  color: '#ffa314',    // the gold of the rays
  core: '#ffed9e',     // the hot centre of each star
}

// the New Year door (gate.js). `at` is her local time.
export const GATE = {
  on: true, // false: no clock page at all, the site opens straight on the scrapbook
  at: '2027-01-01T00:15:00',
  lines: ['I started making this before Christmas.', 'I got a little late.', 'But a new year is here, and I wanted you to start it with a smile.'],
  locked: 'This will open at Jan 1, 2027 12:15 AM',
  open: 'It’s time. Tap the clock.',
}

// The little vintage camera that comes out after the letter.
// TO CHANGE: put your pictures in public/photos/, then edit `src` (e.g. 'photos/beach.jpg') and `caption`.
// A caption shows on the camera's screen, over the photo. Keep it short (about 40 characters). '' = no caption.
export const CAMERA = {
  before: 'And one more thing for you my babyy.',
  power: 'press the power button',
  hint: 'press ▶ for the next one',
  last: 'press ▶ once more to put it away',
  skip: 'put it away',
  // THE CAMERA ROLL. She sees these top to bottom: move a line to change the order, delete it to drop a photo.
  // Write words between the quotes after caption:, or leave '' for none. The files are in public/camera/.
  photos: [
    { src: 'camera/cafe.webp', caption: "Argh, That's my very own princess right there" }, // at the cafe
    { src: 'camera/street.webp', caption: 'Ik You hate this babe, and Yk I love this one' }, // on the street, denim jacket
    { src: 'camera/orange_wall.webp', caption: 'KuchuPuchu mera' }, // by the orange wall
    { src: 'camera/garden.webp', caption: 'My pretty lil angel' }, // on the grass
    { src: 'camera/arches.webp', caption: 'Will put this in a locket, and take it on wars with me.' }, // under the arches
    { src: 'camera/mirror.webp', caption: 'My Precious lil hottiee' }, // the mirror selfie
    { src: 'camera/red_top.webp', caption: 'Oh, To hold you like this baby' }, // red top, checked skirt
    { src: 'camera/shoes.webp', caption: 'Me and my hottie hihi' }, // boots, close up
    { src: 'camera/sneakers.webp', caption: 'You know jaanu, I love when you just put your legs on mine' }, // knees and sneakers
    { src: 'camera/car.webp', caption: 'Muahhh, Muahhh, Muahhh!!' }, // in the car
    { src: 'camera/letter.webp', caption: "Well, I can't forget my first Love letter, Can you?" }, // the letter and photo strip
  ],
}
