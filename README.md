# HEXBEAT

A pixel roguelike where your weapon is a **step sequencer**.

Your wheel fires one slot per beat. Runes are spells; modifiers bend whatever comes next
(`Amp → Twin → Meteor` is a very different bar of music than `Meteor → Amp → Twin`).
Every cast plays a note, so the build you draft is also the soundtrack you hear.

Genre soup: survivors-style arena combat + deckbuilder-style drafting and ordering +
bullet-hell bosses + a generative rhythm toy.

- **three.js** renders the world: tilted perspective camera, instanced billboard sprites on a
  shader-driven floor, beat-reactive pillars, bloom, low-res pixel upscaling.
- **Phaser 3** runs on a transparent canvas on top: HUD, touch input, menus, drafting screens.
- All art is drawn procedurally into one texture atlas at boot. All audio is WebAudio synthesis.
  There are no asset files.

## Play

```
npm install
npm run dev        # dev server, entry is /game.html
npm run build      # static site in docs/ (committed; GitHub Pages serves it)
SINGLE=1 npx vite build   # one self-contained HTML file in dist-single/
```

Controls: drag anywhere to move, DASH and DROP buttons on the right.
Desktop: WASD / arrows, Space = dash, E = drop, Esc = pause.

A run is saved at every shop. Close the game mid-run and the menu offers CONTINUE: it picks the run up at
that shop, with the same offers and roads.

## How a run works

1. Survive each stage's timer while the wheel auto-casts. Kills drop XP, gold, and fill the DROP meter
   (double tempo for a few seconds).
2. Level up: draft a rune, upgrade one, or take a stat tome. Upgrades are offered
   in proportion to how full the wheel is: with one of four slots filled, one choice is an upgrade 25%
   of the time; with two, 50% (and two upgrades 12.5%); with three, 75% (two: 25%); on a full wheel
   always, so a level never comes down to replacing a rune or skipping (with everything at MAX, a tome
   is guaranteed instead). Each rune card says which musician it is and what it would do to the band; HEAR plays
   the song with that band before you choose. Tap two wheel slots to swap them.
3. Elites drop relic chests. The stage ends with a boss locked in an arena with you. Every boss has one
   attack that is only its own, and turns to it at once when its health drops to half.
4. Backstage shop, then pick where to go next: two biomes, each with its own twist (harder mutators
   pay better).
5. Beat stage 5's Conductor to win — or keep going for an encore.

Depth: 35 spells (five per class), 13 modifiers, a fusion for every pair of spells, elemental reactions (Shatter, Overload, Deep Freeze, Blight),
neighbour resonance, 43 relics, 5 cursed pacts, 18 tomes.

Some of it changes how you play rather than how hard you hit: Mirror Decoy pulls the crowd off you,
Ember Mines and Frost Wake reward kiting, Dynamo scales with distance run, Aegis forges shields,
Shade Hound fights on its own. Modifiers like Coda (skip back to slot 1 every other loop), Transmute
(random element), Staccato (kills explode) and Blood Note (pay HP for damage) reshape the wheel.
Relics such as Rest Beat (stand still), Tour Bus (keep moving), Rubato (dash fires the next slot),
Minimalist (empty slots are power) and Bass Cannon (DROP casts everything) push whole builds.
Pacts are free at the shop and always cost something.

**Biomes.** Eleven places. A run opens in a random one of ten (Neon Crypt, Fungal Hollow, Frost Vault,
Ember Foundry, Sunken Dunes, Drowned Reef, Storm Peak, Midnight Marsh, Arcane Archive, Pixel Arcade),
visits four of them in an order you steer from the shop, and ends on The Last Stage. Each has its own
floor (flagstones, dune ripples, shallow water, slabs, earth, polished checker, a neon grid), props,
weather (rising motes, snow or rain, embers), roster of creatures and boss; three have a hazard of their
own (lava vents, lightning, marsh gas) that marks circles around you before it bursts. Because any biome
can come first, its heavier creatures hold back on the first two stages and its boss keeps to its
opening moves.

**Enemies.** 32 kinds. The newer biomes bring Scarab swarms and Mummies that burst into them, Sand
Worms that tunnel up to you (hard to hurt until they surface), Vultures, Hornets and Drones that circle
and spit, Drift Jellies, Shell Crabs and Rust Knights that shrug off about half of every hit, Puffers,
Storm Wolves, Bog Hoppers that leap, Cursed Tomes and Imps. Beyond chasers, shooters, chargers and bombers there are Skitter packs, Blink
Wraiths that teleport beside you, Wardens whose aura halves damage to everything near them, Shamans that
heal the crowd, Lobbers that mortar your position, Lancers that paint a line before a fast shot,
Necromancers that keep raising skitters, and rooted Bloom Cannons. Each stage after the first also invites
two random guest kinds, a few foes spawn as brutes or runts, and every elite rolls an affix (Swift,
Armored, Volatile, Splitting, Regenerating, Frenzied).

**Looks.** Eight hero sprites (Apprentice, Knight, Shinobi, Hedge Witch, Familiar, Automaton, Selector,
Bedsheet), bought with Echoes in the Looks menu. Cosmetic only; each is redrawn in every character's colours.

**Fusions.** Any two MAX-level spells sitting side by side can merge into one rune, which takes one
slot and frees the other. Fourteen pairs make a signature fusion written by hand (Fireball + Meteor =
Supernova, Chain Spark + Storm Totem = Tesla Field, ...). Every one of the other 581 pairs makes a
duet: one rune that casts both spells at MAX level on the same beat, named from the two (Dragon Breath +
Ice Shards = Dragon Hail), with one bonus from each spell's class (Arcane +25% damage, Fire kills
explode, Frost 35% larger, Volt more and harder crits, Void both repeat at 35% power, Nature lasts
longer, Steel forges shields; two spells of one class double its bonus). A level-up offers one fusion
at a time. The wheel marks signature pairs as soon as they are neighbours and any pair once it is ready.

**Time signatures.** One wheel slot is one beat, so the wheel's size is the meter: 3 slots = 3/4,
4 = 4/4, 5 = 5/4. At 6 slots (the maximum) a beat becomes an eighth note: 6/8, double time.
Slots come from the Extra Slot tome, the Bigger Wheel upgrade, and the character Vex.

**Music.** Every stage gets a new song, and every genre plays that same song.

- `src/music.js` composes it from a seed: key (never the key of either of the last two songs), mode
  (each genre has three or four) and a form of 12 or 16 bars: a verse (4 bars), a pre-chorus (4 bars,
  never on the tonic, ending on the dominant) and the refrain, once with a closed ending (12 bars) or
  twice, open and then closed (16 bars). The chords run through the whole song (the verse has a
  progression of its own), with one clave. Three songs in four lift the refrain into its own key, 2 or 3
  semitones up, and drop back for the verse.
- `src/theme.js` writes one tune over that form, with a real hook: two short figures; the refrain states
  the hook and comes back the same every time, the verse leads with the answer figure in a lower
  register, and the pre-chorus climbs to a single highest note, held, on its third bar. A held note and a
  breath end each phrase. The tune is the same in every meter and every genre: 6/8 keeps the hook's
  long-against-short rhythm by splitting a pulse, 3/4 gets a pickup.
- `src/layers.js` writes the song's own extra voices, which any genre's players can take: a
  counter-melody that holds a guide tone while the tune moves and answers it with a figure of its own
  while the tune holds or rests; a harmony voice a third to a sixth under the tune as the genre plays
  it; a held pad; and the boss's melody.
- `src/genres/` holds one pack per genre. A pack writes five stems for any bar (kit, hats and
  percussion, bass, chords, a colour layer) and names a dialect for playing the tune (running eighths
  for baroque, long gliding notes for synthwave, clipped stabs for funk, and so on). Four dialects also
  have a device of their own (`LEAD_DEV` in `music.js`): latin locks to the clave, jazz lays back and
  falls off held notes, metal re-strikes them on the pulse, funk doubles a held first note.
  Each pack also has pools of players (`band`): every song draws its own lead pair, bass, chords and
  colour from them (jazz might be vibes, upright and Rhodes one stage, tenor sax, upright and organ the
  next), and one of the pack's feels (`feel`): jazz swings its eighths in 4/4 and its sixteenths in 6/8,
  funk leans on its sixteenths, celtic is a reel or a hornpipe, metal and chip rock are dead straight.
- `src/blend.js` decides who plays what. Each class on the wheel is a deck; its share of the wheel times
  how much each stem matters to its genre is its bid. One kit and one bass, ever; hats and chords are
  layered at equal power; the tune is traded phrase by phrase; the smallest class adds its colour.
  Two classes that both hold a real share form one of 28 named hybrids (Folk Metal, Electro Swing,
  Bossa Nova, Darksynth ...), each with its own signature device. In a run the wheel's own band sits
  over that auction (`chairs`, see "Every spell is a musician" below): a chair held by a spell goes to
  that spell's genre and instrument whatever the shares say, and the auction only fills the empty
  chairs with session players.
- `src/mixer.js` is the DJ. New hats, chords and colours come in at once through a filter; a change of
  drummer or bassist waits for the next phrase, with a build bar and a crash on the landing; a new
  meter, a boss or a DROP is a hard cut. Energy follows the stage and your kill rate; the verse is the
  thin section and the refrain the full band. The song's own voices come in by section: the pre-chorus
  adds the counter-melody and the pad, the refrain is sung in harmony over both, and from the second time
  round the verse keeps the counter-melody. The leader's main player states the refrain, another class (or
  the leader's second player) takes the verse, and the smallest class the pre-chorus. A DROP jumps to the
  refrain's closing phrase. When the boss arrives the song turns to a minor mode (major to minor, minor to
  a darker minor) in a key a step away, and the boss's own melody is layered over it: slow, in octaves,
  leaning on the mode's half steps and walking by step into each bar. The HUD shows the section next to
  the tempo. During a DROP the band holds its tempo and the wheel plays
  double time over it (`DROP_HOLD` in `mixer.js` switches back to the old doubling); the floor is a
  kick on every beat in /4 and on the group heads in /8.
- `src/synth.js` makes the sound: 57 patches (pianos, guitars, reeds, brass, pipes, steel pan, choirs,
  supersaws, acid and Reese basses ...) and eight drum kits. `node tools/patchcal.mjs` measures every
  patch in three roles (`LOUD`), and a song that swaps a player keeps the band's calibrated balance.
- `src/audio.js` runs the desk and the clock. The music keeps
  looping, muffled and on the beat, behind every menu instead of stopping; the stage-clear chord rings
  in the open before the relic appears.

**Your spells pick the band.** Arcane = baroque, Fire = metal, Frost = jazz, Volt = funk,
Void = synthwave, Nature = celtic, Steel = chip rock, modifiers = latin. Runes are weighted by level;
a fused rune counts for the classes of both parents. The class shares name the style (and its hybrid).

**Every spell is a musician.** Each class is a five-piece band and each of its five spells is one
player in it: a drummer, a bassist, a chord player, a soloist and a colour player, each with its own
instruments (`RUNE_CHAIR` in `src/music.js`; Meteor is the metal drummer, Frost Wake the jazz bassist
on upright, Chain Spark the funk soloist on brass or sax, Doom Hex the synthwave colour on glass
keys...). A song picks one instrument from the spell's small pool and keeps it. So one new level-1
spell changes a seat in the band at once, whatever the rest of the wheel is:

- A chair your wheel holds is played by that spell's genre on that spell's instrument. Chairs nobody
  holds are covered by a session player from your strongest class, who plays only the core of the part
  and a little quieter; with no colour player there is no colour part at all. A wheel of one spell is that
  one player over a plain session band, and the band fills in as you draft.
- A hired player plays a simpler part at rune level 1 and 2 and the whole part from level 3.
- Two spells for one chair: the higher level plays (level for level, whoever already has it, then the
  earlier slot). The other sits out, except that a second drummer adds hats, two chord players share
  the chords and soloists trade the tune phrase by phrase.
- The drummer sets the feel (swing, shuffle, straight) and half of the tempo.
- Modifiers are hand percussion: they add a latin percussion layer beside the drummer's hats.
- A fused rune keeps both parents' chairs, at full level.

The game shows all of this where the choice is made: a rune card names its chair ("METAL DRUMS") and
what the pick would do ("JOINS ON BASS", "TAKES DRUMS FROM METEOR", "SITS OUT: METEOR HAS DRUMS"), the
wheel editor labels each slot with its chair (lit when that rune holds it), the pause screen lists the
line-up, and HEAR on a card plays the song on, un-muffled, with the band that pick would make. Menus,
the record player and the tools have no wheel and use the class auction alone.

**...and the tempo.** Each genre has its own pace (funk 123 BPM, synthwave 129, jazz 131, baroque 143,
latin 149, celtic 154, chip rock 160, metal 164); the wheel runs at the seated classes' tempos weighted
by share squared, so the strongest class leads and a strong second pulls it its way; with a drummer on
the wheel, half of the pace is the drummer's own. It glides there beat by beat. Spells hit lighter on a fast wheel and heavier on a slow one in the same proportion,
so damage per second does not depend on the genre: it is a feel, not a power. Effects that keep running
(orbiting blades, pets, a storm, a wake) hit on their own clock and keep their full damage, since a faster
wheel only refreshes them more often. Heals and crowd control do come round more often on a fast wheel.

**Playing in time.** The wheel is the band's clock, and the dash is yours. A dash that starts on the beat
(within 85 ms of it, as you hear it: the audio path's delay is allowed for, and because devices
under-report that delay the game also learns how late your near-beat dashes land and moves the window
to meet them, but only while those dashes agree with each other: dodges thrown at any moment teach it
nothing) is ON BEAT: it throws a small
shockwave, gets 40% of its recharge back, adds to the DROP meter and builds GROOVE, a level per on-beat
dash in a row, each worth 4% damage, up to four. A level fades after six seconds without another, and a
hit halves it. Dashing off the beat costs nothing. The beat is drawn on the DASH button as a ring that
closes on the rim and turns gold when it is time; EARLY, LATE or ON BEAT is called over your head. With
up to five slots every wheel step is a beat; with six (6/8) the beat is the dotted one, slots 1 and 4.
Two relics build on it: Backbeat (a far bigger shockwave) and Click Track (a wider window, longer groove).

**Bosses.** Each boss has a move list (`seq` in `src/data.js`) built from nine shared moves and one
signature (`sig`): King Gloop's Triple Bounce, the Mycomancer's Fairy Ring (stand inside the ring of caps,
then leave before the middle bursts), Rimehorn's Ice Wake, the Cinder Engine's Crossfire, the Dune Wyrm's
Sandshark (it dives and a mark hunts you from below), the Tide Mother's Riptide (rings of water with one
opening that walks round: find the gap or dash through the wall), Thunderhead's Squall Line, Old Croak's
Tongue Lash (a lash that lands drags you to him), the Librarian's Turn the Page (walls of pages with a
gap), High Score's Checkerboard and the Conductor's Downstroke. The strokes of a signature land on wheel
steps, so a boss attacks in time with the band. On stage one a boss knows its opening move and a gentler
signature; on stage two, its first four moves.

**Knowing your build.** Every point of damage is credited to what dealt it. On the level-up, shop and
pause screens each spell on the wheel shows its share of the damage dealt this stage (the leader in
gold); the pause screen adds burn, poison, reactions, relics and on-beat dashes; the end screen names the
run's top three.

**Accents.** The meter has strong and weak beats: the downbeat (a gold bar under the wheel), the other
group heads (a short bar) and the rest. A spell on the downbeat hits about 12% harder, on a weak beat
about 6% softer, and a full wheel averages exactly 1. Every skill answers the band in its own voice and
figure (Fireball a brass hit, Chain Spark a square-wave arpeggio, Bass Wave a low pick bass, each
modifier its own hand drum), louder on strong beats, so the order of the wheel is something you hear. The style on air is shown above the wheel, draft
cards say `MIX > ...` when a pick would change it (`VARIES BY SLOT` when a new rune on a full wheel
gives a different style depending on what it replaces), and every style you play for 8 bars joins the
collection (menu, RUNES, SHOW STYLES), where found styles can be put on as menu music.
Adding `?soundcheck=1` to the URL makes every style playable there, in each meter.

`node tools/musictest.mjs` runs the music checks (theory rules, the pack contract, the allocator, the
mixer simulation, the song's form, keys and extra voices, the hired band and the audition, the whole
engine on a fake audio context, and a regression check for every defect found in review). `node tools/score.mjs --genre funk
--parts kit,bass,lead --meter 4/4 --seed 7` prints the music as a text score.

Progression: Echoes buy 20 permanent upgrade tracks (98 ranks), 9 characters, new runes;
32 feats; a fusion codex; Volume 0–12 difficulty ladder.

## Difficulty

All the dials live in `TUNE` at the top of `src/game.js` (enemy health, damage, speed, their growth per
stage, invulnerability time after a hit, armour curve, boss heal, and the on-beat window, refund and
groove). Armour is a percentage with
diminishing returns: damage taken = damage x 10 / (10 + armour). Volume adds enemy health, damage and
speed per step; winning at your highest Volume unlocks the next and selects it.

## Layout

| file | what |
| --- | --- |
| `src/game.js` | the whole simulation, DOM-free |
| `src/data.js` | runes, relics, enemies, biomes, meta upgrades, feats |
| `src/world.js` | three.js renderer |
| `src/sprites.js` | procedural pixel-art atlas |
| `src/music.js`, `src/theme.js`, `src/layers.js` | procedural composer: form, keys, harmony, clave, the tune, the counter-melody and the boss's melody (pure data) |
| `src/genres/` | one arrangement pack per genre |
| `src/blend.js`, `src/mixer.js` | who plays which stem; phrase-locked transitions and energy |
| `src/synth.js`, `src/audio.js` | voices and drum kits; the mixing desk, clock and sound effects |
| `src/ui/` | Phaser scenes (menu, run HUD, overlays) |
| `src/save.js` | the profile, and the run in progress (written at each shop) |
| `tools/contenttest.mjs` | runs every rune, fusion, relic, tome, creature and boss signature through the sim; checks beat timing, damage shares and the checkpoint round trip |
| `tools/pro.mjs` | competent-player bot used to tune difficulty: `node tools/pro.mjs <runs> <volume> <metaFraction>` |
| `tools/sim.mjs` | headless balance bot: `node tools/sim.mjs <runs> <volume> <metaFraction> [all] [chars]` |
