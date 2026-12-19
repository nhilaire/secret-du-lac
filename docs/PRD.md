# PRD: Secret du Lac

Status: approved
Project slug: secret-du-lac
Final app name: Secret du Lac
Android package: io.github.nhilaire.secretdulac
Version target: 0.1.0
Last updated: 2026-12-19

> Written in English. Player-facing text is quoted in the "Player copy" section, in every language of the game
> (`factory-app.json` "languages"; French is the reference).
> Status becomes `approved` only after the user explicitly approves this document.

## Summary

« Bruguières : Le Secret du Lac » is a humorous retro point-and-click adventure set in today's Bruguières. Nico, a
curious young inhabitant, receives an anonymous envelope: Monsieur Pognon, a property developer, wants to replace
the leisure park and its lake with his "Pognon Palace" casino, and he is looking for something under the lake. The
player travels across the town on a map, searches real public places, combines objects and talks to fictional
characters through dialogues with choices. The plot is entirely invented; only the public places keep their real
names. The fun comes from absurd dialogues, a ridiculous villain and object puzzles.

The whole story lasts about 3 hours in five chapters and an epilogue, delivered chapter by chapter. **Version
0.1.0 contains chapters 1 and 2** (about one hour): the envelope, the town hall archives, the lavoir, the media
library, the music school, the school Les 4 Saisons and the church, up to the first of the three fragments.

Pitch (French): « Sauve le lac de Bruguières du Pognon Palace : fouille la ville, combine des objets improbables
et découvre ce qui se cache vraiment sous l'eau. »

## Target players

General public: families, inhabitants and visitors, from about 8 years old (reading needed), casual players. Played
at home, phone held in landscape with two hands, in sessions of 15 to 30 minutes; the game is saved continuously so
a session can stop at any time. No chess knowledge is needed in 0.1.0. Text is drawn by the UI at a readable size
(body text >= 14 sp); no information is given by colour alone or by sound alone.

## Core loop

1. Read the current objectives in the notebook.
2. Travel to a place on the town map and explore the scene (look, take, use, talk).
3. Combine or give objects, choose dialogue lines, solve the puzzle of the moment.
4. A new place, object or clue appears and the notebook is updated.
5. Several leads are open at the same time, so being stuck on one puzzle leaves another one to try.

## Use cases

| ID | As a player I want to... | So that... |
|---|---|---|
| UC-01 | accept or refuse anonymous statistics at first launch | I decide what is collected |
| UC-02 | start the adventure and learn the controls in the first scene | I can play without a manual |
| UC-03 | explore a place, look at, take and use things | I find objects and clues |
| UC-04 | talk to a character and choose my lines | I get clues and enjoy the humour |
| UC-05 | select an object and apply it to the scene, a character or another object | I solve puzzles |
| UC-06 | travel between the places of the town on a map | I follow several leads |
| UC-07 | open the notebook | I remember my objectives and the clues seen |
| UC-08 | leave at any time and continue later | I play in short sessions |
| UC-09 | change the language, the sound and the statistics choice, or start again | the game suits me |
| UC-10 | read why this game was made | I know the story behind it |
| UC-11 | finish a chapter and see my play time | I feel the progress |

## Screens

- **Consent** (first launch only): explains the anonymous statistics; « Accepter » and « Refuser » have the same
  size, colour weight and style. Then Home.
- **Home**: full title, « Nouvelle partie » (asks for confirmation when a save exists), « Continuer » (only when a
  save exists), « Paramètres », « À propos ».
- **Game** (landscape): the scene; the line banner; top-right buttons Map (after E05), Notebook, Pause; the
  inventory bar at the bottom. Sub-views opened from hotspots: archive cabinet, piano, padlock, bell ropes, and the
  close view of a document (photo, letter, old plan, inscription, score, wall poster of the notes, drawing).
- **Dialogue** (overlay on the scene): the character's line, then 2 to 4 choices.
- **Town map** (overlay): one pin per unlocked place.
- **Notebook** (overlay): objectives and clues.
- **Pause** (overlay): « Reprendre », « Paramètres », « Quitter vers l'accueil ».
- **Chapter end**: chapter title, play time, « Continuer » (after chapter 1) or the « À suivre » card (after
  chapter 2, the end of 0.1.0). This screen replaces the usual "game over" screen: the game has no failure.
- **Settings**: language (Automatique / Français / English), sound on or off, anonymous statistics on or off,
  « Recommencer l'aventure » (with confirmation).
- **About** (« À propos »): the story from the brief, « un jeu fait par un développeur indépendant passionné », a
  notice that characters and plot are fictional, the version.

```mermaid
flowchart LR
  Consent --> Home
  Home --> Game
  Home --> Settings
  Home --> About
  Game --> Dialogue --> Game
  Game --> Map --> Game
  Game --> Notebook --> Game
  Game --> Pause --> Home
  Pause --> Settings
  Game --> ChapterEnd --> Game
  ChapterEnd --> Home
```

## Rules and scoring

There is no score, no failure and no dead end. Progress is a set of flags, an inventory, unlocked places, seen clues
and play time, all held by a pure TypeScript engine (no React, no timers of its own: time is passed in). The engine
is driven by data tables (places, hotspots, items, events, dialogues), so that later chapters add data, not engine
code.

### World and rendering

- Logical resolution 320x180 px per scene, scaled with nearest-neighbour to the screen height, letterboxed if
  needed. Scenes do not scroll.
- Pixel art. The real places are redrawn by hand after the user's own photos when they are provided: same main
  layout, colours and characteristic elements, simplified. The photos never enter the repository (`photos/` is
  git-ignored) and no photo pixel is copied. A scene whose photo is not available yet is drawn from imagination and
  redrawn later; this does not block 0.1.0. No web image is used.
- Each scene has a walkable area. A tap on the floor makes Nico walk along the shortest path inside it to the
  tapped point, or to the nearest walkable point. Speed 60 logical px/s.
- Nico: sprite 24x48 logical px, 4-frame walk cycle at 8 fps, 3 drawn directions (side mirrored, up, down). Each
  character has a 2-frame idle animation and a talk frame.
- Every hotspot, exit, dialogue choice, map pin and inventory slot has a touch area of at least 44x44 dp.
- Every place has at least 4 hotspots, of which at least 2 do more than a look line (a takeable item, a usable
  object or a gag).

### Characters

All characters are fictional. None represents a real inhabitant, employee or shopkeeper of Bruguières.

| Id | Name | Role | Where in 0.1.0 |
|---|---|---|---|
| hero | Nico | the player: curious, searches everywhere | everywhere |
| pognon | Monsieur Pognon | the villain, property developer; « Tout a un prix, même ce qui n'est pas à vendre ! » | `centre` |
| bernard | Bernard | Pognon's stressed accountant, glues posters | `centre` |
| baker | la boulangère | generic shop, no shop name | `bakery` |
| tampon | Madame Tampon | town hall receptionist, buried under Pognon's paperwork | `mairie` |
| archibald | Professeur Archibald | eccentric archaeologist who lost his notes | `mediaIn` |
| bemol | Monsieur Bémol | music teacher | `music` |
| balai | Monsieur Balai | school caretaker, stays at the gate | `school` |
| zoe | Zoé | independent investigator, seen only as a silhouette in CUT04 | cutscene |

Gérard appears in chapter 3. Characters do not move between places in 0.1.0, except Madame Tampon who leaves her
desk at E08.

### Places and exits

13 scenes. A place with a map pin is reached from the town map; the others are reached through an exit of a scene.
An exit not listed here does not exist.

| Id | Place | Map pin | Exits |
|---|---|---|---|
| street | Devant la maison d'Nico (doormat, letter box, stepladder against the wall, front door) | yes (start) | door -> home |
| home | Chez Nico (coat rack with a coat hanger, fridge with a magnet, wardrobe, grandfather's old chest) | no | door -> street |
| centre | Centre-ville (the square with the fountain with steps, the Pognon Palace billboard, Bernard on his crate, Pognon, the bakery front, the town hall front) | yes (E05) | bakery door -> bakery; town hall door -> mairie |
| bakery | La boulangerie (counter, shelves, the baker) | no | door -> centre |
| mairie | Accueil de la mairie (Madame Tampon's desk, piles of Pognon files, notice board, archives door) | no | door -> centre; archives door -> archives (closed until E08) |
| archives | Archives ouvertes au public (cabinet B with 24 numbered drawers, reading table, old photos on the wall) | no | door -> mairie |
| lavoir | Le lavoir (washing stones, mossy engraved stone, basin, sluice wheel, a scrubbing brush, a bucket) | yes (E10) | none |
| mediaOut | Devant la médiathèque (stone elephant, stone chess table, entrance) | yes (E11) | entrance -> mediaIn |
| mediaIn | La médiathèque (shelves, reading tables, Archibald behind his books) | no | entrance -> mediaOut |
| music | L'école de musique (piano, Archibald's music stand with a score, lockers, a wall poster of the notes, M. Bémol) | yes (E12) | none |
| school | Devant l'école Les 4 Saisons (gate, notice board covered with Pognon posters, M. Balai) | yes (E12) | none |
| church | Devant l'église (bell wall, belfry door) | yes (E12) | belfry door -> belfry (locked until E17) |
| belfry | Le clocher (three bell ropes, a pigeon on the sill, a wall of old stones) | no | door -> church |

- The school is only seen from the street, at the gate: no pupil and no classroom is shown.
- The stone chess table in front of the media library is scenery in 0.1.0 (a look line announces chapter 3).
- Before E05 the Map button is hidden and Nico cannot leave `street` and `home`.

### Interaction

- Tapping a hotspot opens a small menu next to it with only the verbs that apply: Look (always), Take (takeable
  items), Use (operable objects), Talk (characters). Tapping elsewhere closes it.
- Choosing a verb makes Nico walk to the hotspot's interaction point and face it; then the engine runs the action
  and shows the response line.
- Inventory: tapping an item selects it (highlight and banner « Utiliser … avec… »); the next tap on a hotspot, a
  character or another item applies it (use on a scene target, give to a character, combine with an item). Tapping
  the selected item again clears the selection. Long press on an item looks at it.
- A wrong use, gift or combination answers one of 6 generic funny lines in rotation, consumes nothing and changes
  no state.
- Lines are shown in the banner in the speaker's colour for max(2.5 s, 60 ms x number of characters). A tap on the
  banner goes to the next line, but not during the first second.
- Cutscenes (CUT01 to CUT04) take control away until their end; a tap goes to the next line after one second.

### Dialogues

- Talking to a character opens the dialogue overlay: the character's line, then 2 to 4 choices in a list.
- A choice is a topic. A topic already heard is shown dimmed and can be asked again (shorter answer). One choice
  always ends the conversation (« Au revoir. » or its variant).
- Topics appear and disappear with flags (a new topic appears when Nico has learnt something). A dialogue never
  fails and never closes a path: every clue given by a dialogue can be heard again.
- Every line and choice is defined in data, in every language, with the same keys.

### Town map

- The Map button opens the map of Bruguières with one pin per unlocked place (a drawn, simplified map, not a real
  street plan). Tapping a pin shows the place name; tapping it again travels there (fade, 0.5 s).
- Unlock order: `street` at start; `centre` at E05; `lavoir` at E10; `mediaOut` at E11; `music`, `school` and
  `church` at E12. A newly unlocked pin blinks until visited.

### Puzzle chain

An event (E-xx) happens once, sets its flag and is saved. "Needs" lists the events and items required.

**Chapter 1 - L'enveloppe mystérieuse (about 25 minutes)**

| Id | Event | Needs | Result |
|---|---|---|---|
| E01 | Take the envelope on the doormat (`street`) and open it: a long press on the envelope in the inventory (the Look gesture) opens it | - | Photo of the leisure park and the anonymous letter; the back of the photo shows the sentence « Là où les pierres se souviennent, commence ton aventure. » and a tiny mark too small to read |
| E02 | Combine the coat hanger (coat rack) with the fridge magnet | both items | Magnet hook |
| E03 | Use the magnet hook under the wardrobe, where a key glints | E02 | Chest key |
| E04 | Use the chest key on grandfather's chest | E03 | Magnifying glass and old compass |
| E05 | Use the magnifying glass on the photo | E01, E04 | The mark is a stamp « Archives municipales - B-12 »; the Map button appears; `centre` unlocked; tutorial finished |
| E06 | Give the stepladder (taken in `street`) to Bernard, who wobbles on the baker's crate to glue his posters | E05 | The crate |
| E07 | Give the crate to the baker, who cannot deliver without it | E06 | A bag of chouquettes |
| E08 | Give the chouquettes to Madame Tampon, who refuses any request before her break | E07 | She leaves for her break; the archives door opens |
| E09 | In cabinet B, open drawer 21 | E08 | The old plan of Bruguières, with torn corners. Drawer 12 only holds a card from Professeur Archibald: « Plan consulté et remis en place. Enfin… à l'envers, je le crains. » (12 reversed is 21) |
| E10 | Use the compass on the old plan, which has no names (« Si seulement je savais où est le nord… ») | E04, E09 | Nico recognises the building with aligned stones by the water: the lavoir. `lavoir` unlocked; CUT03; end of chapter 1 |

- Entering `centre` for the first time plays CUT02 (Pognon's speech in front of his billboard).
- Clues of the exchange chain, each given by a dialogue topic available from E05: Madame Tampon says she handles no
  request before her break and that her break is not a break without chouquettes from the bakery; the baker says
  she has no chouquettes left to sell because she cannot deliver or bake the next batch without her crate, which
  « le monsieur aux affiches » borrowed; Bernard says he would give the crate back at once for something more
  stable to stand on. Looking at the stepladder says it is solid.
- Drawers other than 12 and 21 are empty or hold a gag; opening them changes nothing.
- The stepladder can be taken from the start but has no use before E05.

**Chapter 2 - Les pierres ont une mémoire (about 40 minutes)**

| Id | Event | Needs | Result |
|---|---|---|---|
| E11 | Use the scrubbing brush (taken at the lavoir), dry or wet, on the mossy stone | E10 | Upper line of the inscription: « Trois gardiens veillent sur l'eau qui dort. » The lower line is under water. A reader card of the media library, in the name of Pr Archibald, falls from the moss into the inventory; `mediaOut` unlocked |
| E12 | Give the reader card to Archibald, asleep behind his books | E11 | He wakes up and explains: he studied the lake and lost his four sheets of notes, at the lavoir, at the music school, at the school Les 4 Saisons and in the belfry. `music`, `school` and `church` unlocked |
| E13 | Optional: play the melody of the score on the piano (the last four keys played are sol, mi, do, la) | E12, the score taken on Archibald's music stand | Nico says the names of the four notes aloud; notebook clue |
| E14 | Open Archibald's locker, closed by a 4-digit padlock, with 5316 | E12 | Note 2, valve oil for the tuba, an old key |
| E15 | Use the valve oil on the rusty sluice wheel of the lavoir | E14 | The water goes down: lower line of the inscription « Le premier garde la tour qui chante. »; a sealed tube appears between the stones: Note 1 |
| E16 | Use the wet brush on the Pognon posters glued on the school notice board | E12, wet brush | Under the posters, an old drawing « Les trois gardiens du lac »: a tower, a chessboard and a star; the tower has three bells marked with 1, 2 and 3 dots (large, small, medium). M. Balai, delighted, gives what the professor forgot: Note 3 |
| E17 | Use the old key on the belfry door | E14 | `belfry` open |
| E18 | Pull the bell ropes so that the last three pulls are large, small, medium | E17 | A stone slides in the wall: the first fragment, engraved with a tower |
| E19 | Combine any note with the old plan while holding the four notes | Notes 1 to 4, E09 | The notes were written on the back of the torn corners: the plan is complete and shows three marks around the lake |
| E20 | Give the complete plan to Archibald while holding the tower fragment | E18, E19 | He tells the legend of the chamber of the three guardians and of the « Sceau de Bruguières », and reads the next symbol: the chessboard, at the chess table of the leisure park. CUT04; end of chapter 2 |

- The wet brush: use the bucket (taken at the lavoir) on the basin to fill it, then combine the full bucket with
  the brush. Wet is a state of the same brush item (its name becomes « Brosse mouillée »); it stays wet and the
  bucket stays full. The basin always holds water: at E15 only the level against the engraved stone goes down, so
  the bucket can be filled before or after E15. Looking at the bucket says `line.bucket` (a deliberate foreshadowing of the final twist).
- The piano shows seven white keys, do to si. Nico cannot read music: each key carries a small sticker showing its
  note on a stave (a drawing, the same in every language), to be matched with the score. The wall poster gives a
  number to each note (do = 1 … si = 7), so sol, mi, do, la reads 5, 3, 1, 6. In English, the note names said by
  Nico and written on the poster are the letters C to B (G, E, C, A); the code is the same.
- E13 is optional: no later event needs it and it has no objective of its own (the objective is to open the
  professor's locker). A player may also read the notes of the score directly.
- M. Bémol tells that the professor chose « sa mélodie préférée » as the code of his locker.
- The padlock opens with 5316 as soon as E12 is done, even if the melody was not played.
- The three ropes are a thick one, a thin one and a medium one; each ends with a wooden handle carved with the
  outline of its bell (large, small, medium), and looking at a rope names its bell (« la grosse cloche », « la
  petite cloche », « la cloche moyenne »). Each pull also plays its pitch, but the pitch is never the only cue.
- Pulling any bell rope scares the pigeon away for good; Note 4 was under it and can then be taken.
- The pulls are judged as a sliding window, like the piano: E18 fires when the last three pulls are large, small,
  medium (so large, large, small, medium works). Every third pull that does not complete the order gets a funny
  line. The right order works as soon as E17 is done, even if the drawing was not seen.
- Combining a note with the old plan while holding fewer than four notes answers `line.notesMissing` and consumes
  nothing. With the four notes, combining any of them with the plan (in either direction) consumes the four notes
  and the old plan and gives the complete plan.
- Giving the complete plan to Archibald without the fragment: he asks Nico to find « la tour qui chante » first
  (the plan stays in the inventory). Showing him the fragment without the complete plan: he asks for his notes.
- E13 to E18 can be done in any order allowed by their needs: after E12 the music school, the school and the church
  are open at the same time, and the lavoir must be visited again.
- No character is lured away twice in 0.1.0. In later chapters, a character who leaves a place twice needs two
  different reasons, the second one unlocked later.

### Cutscenes

| Id | When | Content |
|---|---|---|
| CUT01 | new game | 4 cards: the quiet town; the announcement of the Pognon Palace; the evening, a noise at Nico's door; « Quelqu'un a déposé quelque chose… » |
| CUT02 | first entry in `centre` | Pognon's speech in front of his billboard, ending with his motto; Bernard nearly falls from the crate |
| CUT03 | E10 | In front of the town hall, Pognon sees Nico leave with the plan and tells Bernard to follow « discrètement »; Bernard asks whether discretion counts as overtime. Chapter end screen |
| CUT04 | E20 | Pognon, hidden behind a shelf: « Un sceau ? En or, j'espère ! »; a silhouette (Zoé) watches the scene from outside. Chapter end screen with the « À suivre » card |

### Notebook

- Two tabs. **Objectifs**: the open objectives of the current chapter, one line each; a done objective is struck
  through. **Indices**: every clue Nico has seen (the sentences of the photo and of the inscription, the stamp
  B-12, Archibald's card, the four note names, the poster numbers, the drawing with the bells), added the first
  time it is seen.
- The notebook never gives a solution and there is no hint system. An objective says what to reach, not how
  (example: « Trouver comment entrer aux archives de la mairie »).
- Every piece of information needed for a puzzle is visible in the game and stored in the Indices tab once seen.

### Tutorial

The first scene (`street`, then `home`) is the tutorial: a banner tells the next gesture until it is done once
(tap to walk, tap a thing then Look, Take, open the inventory and Use, select an item and combine it). The tutorial
ends at E05.

### Persistence

- The whole state (flags, inventory, unlocked places, seen clues, heard topics, current place, play time) is saved
  locally after every event, item taken, place change and dialogue end. One game in progress.
- Leaving the app or the phone going to sleep pauses the play time. « Continuer » resumes in the same place.
- « Recommencer l'aventure » and « Nouvelle partie » delete the save after confirmation. Language, sound and
  statistics choices are kept.
- The save carries a version number so that a later version can keep the progress of 0.1.0.
- An event's flag is saved when the event happens, before its cutscene. A cutscene or a chapter end screen that
  was not finished when the app was left is played again on « Continuer »; `puzzle_solved` and `chapter_complete`
  are still sent only once.

### Later chapters (not in 0.1.0)

Agreed outline, specified in detail in later versions of this document:

3. Le secret du lac: leisure park, lake, chess table, Square Bellevue; chess problems against Gérard, who cheats;
   Zoé's trust is earned with a proof; second fragment (chessboard).
4. Dans les coulisses du Pognon Palace: sports complex in three scenes, school Les Bruyères, Xéraco village hall;
   Bernard becomes an ally; third fragment (star).
5. La chambre des trois gardiens: under the lake, the three fragments are the keys. The chamber shelters the
   spring that feeds the lake and the lavoir; the archives did not say « Sceau » but « Seau ». Pognon leaves with a
   bucket.

Epilogue: the confrontation at the Xéraco village hall.

## Look, sound and feel

- Landscape only. Pixel art with a warm, sunny palette (stone, water green, sky blue); Pognon and everything of
  his in loud gold and purple.
- Retro pixel font drawn by the UI, with all French accents.
- Sound effects only, no music: steps, item taken, door, drawer, piano notes (seven pitches), bells (three
  pitches), padlock, water, success jingle of under 2 seconds. Sound can be switched off in the settings.
- No haptics. No spoken audio. No image contains text: all text is drawn by the UI.

## Telemetry events

Only events listed here may be sent (after consent). Params: numbers, booleans or short enums. No identifiers.

| Event | When | Params | Feeds KPI |
|---|---|---|---|
| game_start | a new game starts | - | Chapter funnel |
| tutorial_complete | E05 | play_s | Tutorial completion |
| puzzle_solved | each event E01 to E20 | puzzle (enum e01 … e20), chapter (1 or 2), play_s, since_prev_s | Blocking puzzles, Chapter funnel |
| chapter_complete | E10 and E20 | chapter (1 or 2), play_s | Chapter funnel, Play time per chapter |

`play_s` is the play time since the start of the game, in seconds; `since_prev_s` is the play time since the
previous solved event.

## KPIs

Business and technical indicators followed in Firebase (free Spark plan). Details and console paths in `docs/KPIS.md`.

| KPI | Type | Target | Source |
|---|---|---|---|
| Chapter funnel (game_start -> chapter 1 -> chapter 2) | business | >= 60% finish chapter 1, >= 40% finish chapter 2 | `chapter_complete` by `chapter` / `game_start` |
| Play time per chapter | business | chapter 1: 15 to 40 min; chapter 2: 30 to 60 min (median) | `chapter_complete.play_s` |
| Blocking puzzles | business | no puzzle loses more than 20% of the players who reached it (reached = `puzzle_solved` sent for every event it needs; the optional E13 is excluded); median `since_prev_s` < 10 min | `puzzle_solved` by `puzzle` |
| Tutorial completion | business | >= 85% of `game_start` | `tutorial_complete` |
| D1 / D7 retention | business | D1 >= 30%, D7 >= 10% | Analytics > Retention |
| Crash-free users | technical | >= 99% | Crashlytics |
| Cold start, APK size | technical | < 3 s, < 55 MB | evidence reports |

## Non-functional requirements

- Performance: smooth on a mid-range Android phone (no visible jank while walking or changing place), cold start < 3 s.
- APK size (arm64): target < 55 MB (Skia, see ADR 0001).
- Works fully offline. No account. No ads. No location permission.
- Android: minSdk from the stack defaults; landscape only.
- Privacy: opt-in telemetry, no personal data, AD_ID permission removed. The user's photos are never committed.
- Content safety for a public game: only public places keep their real names (Bruguières, the town hall, the
  lavoir, the media library, the music school, the school Les 4 Saisons, the church); shops are generic; no real
  person, shop sign or trademark appears.
- Every state reachable by playing can still reach the end of chapter 2 (proved by an exhaustive solver in the tests).

## Acceptance criteria

Each criterion is testable and tagged with its proof: `[unit]` Jest, `[e2e]` Maestro flow, `[device]` check on the
phone, `[manual]` human judgement (keep these rare).

Launch, consent, languages

- AC-01 [e2e] Given a first launch, when the app opens, then the consent screen is shown in the phone's language
  (English if unsupported), with « Accepter » and « Refuser » of the same size and style.
- AC-02 [unit] Given a phone in English / in French / in an unsupported language, then the UI is in English /
  French / English.
- AC-03 [e2e] Given the settings, when the player picks another language, then the whole UI, the current scene's
  lines and the notebook switch at once and the choice survives a restart; « Automatique » follows the phone again.
- AC-04 [device] The name under the icon is « Secret du Lac » with the phone in French and in English.
- AC-05 [unit] Given consent refused, then no analytics event is sent and crash reporting is off; given consent
  accepted, then only the events of the "Telemetry events" table are sent, with only their listed params.
- AC-06 [e2e] Given the settings, when the player switches the statistics off then on, then the choice is saved and
  applied without restarting.
- AC-07 [unit] Every key of the French dictionary and of the French content (lines, dialogues, notebook) exists in
  English and the other way round, with no empty text.
- AC-08 [device] Given consent accepted and a new game played until E05, then `game_start`, `puzzle_solved` and
  `tutorial_complete` appear in logcat.

Home, navigation, persistence

- AC-09 [e2e] Given no save, then Home shows « Nouvelle partie » and no « Continuer »; given a save, then
  « Continuer » resumes in the saved place with the same inventory.
- AC-10 [e2e] Given a save, when the player taps « Nouvelle partie » or « Recommencer l'aventure », then a
  confirmation is asked; confirmed, the game restarts at CUT01 with an empty inventory; cancelled, nothing changes.
- AC-11 [unit] Given any event, item taken, place change or dialogue end, then the saved state equals the current
  state; loading it restores flags, inventory, unlocked places, seen clues, heard topics, place and play time.
- AC-12 [unit] Given a save without a known version number or with corrupted content, then the game starts a new
  game without crashing.
- AC-13 [unit] Given the app in background, then the play time does not increase.
- AC-14 [e2e] Given the game, when the player opens Pause then « Quitter vers l'accueil », then Home is shown and
  « Continuer » returns to the same place.
- AC-15 [e2e] The game, the map, the dialogues and the notebook are displayed in landscape only.

Interaction

- AC-16 [unit] Given a hotspot, then its menu lists Look always, Take only for takeable items, Use only for
  operable objects and Talk only for characters.
- AC-17 [unit] Given a tap on the floor, then Nico walks at 60 logical px/s along a path that stays inside the
  walkable area, to the tapped point or to the nearest walkable point.
- AC-18 [unit] Given a wrong use, gift or combination, then one of the 6 generic lines is returned in rotation and
  the state (flags, inventory) is unchanged.
- AC-19 [unit] Given a line of n characters, then it stays max(2.5 s, 60 ms x n); a tap during its first second is
  ignored, a later tap goes to the next line.
- AC-20 [unit] Every place has at least 4 hotspots of which at least 2 do more than a look line, and every hotspot,
  exit, map pin, dialogue choice and inventory slot has a touch area of at least 44x44 dp on a 360 dp-high screen.
- AC-21 [e2e] Given a new game, then the tutorial banners guide the player through walk, Look, Take, Use and
  combine, each disappearing once the gesture is done, and the tutorial ends at E05.

Dialogues, map, notebook

- AC-22 [unit] Given a dialogue, then it shows 2 to 4 choices, one of which ends the conversation; a heard topic is
  marked as heard and can be asked again; topics appear according to their flags.
- AC-23 [unit] Given any dialogue and any sequence of choices, then no flag is lost and every clue topic stays
  available.
- AC-24 [unit] Given the events done, then the unlocked pins are exactly: `street` at start, plus `centre` from
  E05, `lavoir` from E10, `mediaOut` from E11, `music`, `school` and `church` from E12; the Map button is hidden
  before E05.
- AC-25 [e2e] Given the map, when the player taps an unlocked pin twice, then Nico is in that place.
- AC-26 [unit] Given the state, then the Objectifs tab lists the open objectives of the current chapter and strikes
  through the done ones; the Indices tab lists exactly the clues already seen.
- AC-27 [unit] No notebook text contains a puzzle solution: the codes 5316 and 21 and the bell order appear in no
  objective, and in the Indices tab only as the raw clues seen in the game.
- AC-28 [unit] For every event E01 to E20, each piece of information it needs (stamp, card, note names, poster
  numbers, bell marks, sentences) is given by a hotspot, item or dialogue reachable before it, and every item an
  event needs is named or shown by a line, hotspot or dialogue topic reachable before it (for E06 to E08: the
  topics of Madame Tampon, the baker and Bernard).

Chapter 1

- AC-29 [unit] E01: taking the envelope then a long press on it in the inventory gives the photo and the letter
  and removes the envelope.
- AC-30 [unit] E02 to E04: hanger + magnet give the magnet hook; the hook under the wardrobe gives the chest key;
  the key opens the chest and gives the magnifying glass and the compass. Each step fails without its needs and
  changes nothing: the hanger alone or the magnet alone under the wardrobe answers its own hint line, any other
  wrong use or combination a generic line.
- AC-31 [unit] E05: the magnifying glass on the photo reveals the stamp B-12, shows the Map button and unlocks
  `centre`.
- AC-32 [unit] E06 to E08: stepladder to Bernard gives the crate; crate to the baker gives the chouquettes;
  chouquettes to Madame Tampon open the archives door. Before E08 the archives door answers a refusal line.
- AC-33 [unit] E09: drawer 21 gives the old plan once; drawer 12 shows Archibald's card; the 22 other drawers give
  nothing.
- AC-34 [unit] E10: the compass on the old plan unlocks `lavoir`, plays CUT03 and completes chapter 1; without the
  compass or the plan it does nothing.
- AC-35 [e2e] Given a new game, when the scripted walkthrough of chapter 1 is played, then the chapter end screen
  shows the title of chapter 1 and a play time.

Chapter 2

- AC-36 [unit] E11: the brush, dry or wet, on the mossy stone shows the upper line, adds the reader card and
  unlocks `mediaOut`.
- AC-37 [unit] E12: the reader card given to Archibald unlocks `music`, `school` and `church`.
- AC-38 [unit] E13: with the score in the inventory, the event fires when the last four keys played are sol, mi,
  do, la, and for no other sequence; without the score, playing changes nothing.
- AC-39 [unit] E14: the padlock opens with 5316 only, from E12 on, and gives Note 2, the valve oil and the old key.
- AC-40 [unit] E15: the valve oil on the sluice wheel shows the lower line and makes Note 1 takeable; before, the
  wheel answers that it is stuck.
- AC-41 [unit] E16: bucket on the basin gives the full bucket, before and also after E15; full bucket + brush make
  the brush wet (same item, bucket still full); the wet brush on the posters reveals the drawing and gives Note 3;
  the dry brush answers a refusal line.
- AC-42 [unit] E17 and E18: the old key opens the belfry; any rope pull frees Note 4; the tower fragment is given
  once, when the last three pulls are large, small, medium (large, large, small, medium works; small, large, medium
  does not); each rope has a handle outline and a look line naming its bell.
- AC-43 [unit] E19 and E20: with fewer than four notes, combining a note with the old plan answers
  `line.notesMissing` and consumes nothing; with the four, it consumes them and the old plan and gives the complete
  plan; given to Archibald
  with the fragment it plays CUT04 and completes chapter 2; without the fragment, or the fragment without the
  complete plan, Archibald answers the matching line and nothing is consumed.
- AC-44 [unit] After E12, the events E13 to E18 can be completed in every order allowed by their needs, and each
  such order reaches E20.
- AC-45 [unit] An exhaustive solver over the player's actions proves that from every reachable state the end of
  chapter 2 is reachable.
- AC-46 [e2e] Given a save at the start of chapter 2, when the scripted walkthrough is played, then the chapter end
  screen shows the « À suivre » card and a play time, and « Continuer » afterwards returns to the game with every
  place still open.
- AC-47 [unit] In English, the note names said by Nico and the poster use the letters C to B, the key stickers are
  the same stave drawings as in French, and the padlock code is still 5316.

About, content, quality

- AC-48 [e2e] The About screen shows the story (`about.story`), the passionate developer line, the fiction notice
  and the app version.
- AC-49 [unit] No player-facing text contains a real person's name or a shop sign: character names come only from
  the Characters table, and the real place names only from the list of the non-functional requirements.
- AC-50 [unit] `puzzle_solved` is sent once per event with its `puzzle`, `chapter`, `play_s` and `since_prev_s`;
  `chapter_complete` once per chapter.
- AC-51 [device] Cold start is under 3 s and the app does not crash during the Maestro flows.
- AC-52 [device] Sound effects play when the sound is on and none when it is off.
- AC-54 [unit] Given the app left during a cutscene or on a chapter end screen, when the player continues, then
  that cutscene or screen is played again and neither `puzzle_solved` nor `chapter_complete` is sent a second time.
- AC-55 [unit] In every French player-facing text of the app, a no-break space stands before `:` (U+00A0) and
  before `;`, `!`, `?` (U+202F) and inside « » (U+00A0).
- AC-53 [manual] A person who does not know the game finishes chapters 1 and 2 without outside help, in 45 to 90
  minutes, and finds the dialogues funny.

## Player copy

Key player-facing strings, exact text in every language (French tone: tu). The full dialogue lines live in the
content files under the same rule (every key in both languages). Final app name: « Secret du Lac » in French and
in English. No image with text and no spoken audio. French typography: in the app's dictionaries and content
files, no-break spaces stand before `: ; ! ?` and inside « » (the table below shows normal spaces for readability). The final pun of chapter 5 (« Sceau » / « Seau ») only works in
French: the English version will have its own joke, written with that chapter.

| Key | fr | en |
|---|---|---|
| home.title | Bruguières : Le Secret du Lac | Bruguières: The Secret of the Lake |
| home.new | Nouvelle partie | New game |
| home.continue | Continuer | Continue |
| home.settings | Paramètres | Settings |
| home.about | À propos | About |
| home.confirmNew | Tu as une partie en cours. Recommencer l'aventure depuis le début ? | You have a game in progress. Start the adventure again from the beginning? |
| common.yes | Oui | Yes |
| common.no | Non | No |
| consent.title | Avant de commencer | Before you start |
| consent.body | Tu peux nous aider à améliorer le jeu en partageant des statistiques anonymes : chapitres terminés, énigmes résolues, plantages. Aucun nom, aucun identifiant, aucune publicité. Tu pourras changer d'avis dans les paramètres. | You can help improve the game by sharing anonymous statistics: chapters finished, puzzles solved, crashes. No name, no identifier, no advertising. You can change your mind in the settings. |
| consent.accept | Accepter | Accept |
| consent.refuse | Refuser | Refuse |
| settings.language | Langue | Language |
| settings.language.auto | Automatique | Automatic |
| settings.sound | Sons | Sound |
| settings.stats | Statistiques anonymes | Anonymous statistics |
| settings.restart | Recommencer l'aventure | Start the adventure again |
| verb.look | Regarder | Look |
| verb.take | Prendre | Take |
| verb.use | Utiliser | Use |
| verb.talk | Parler | Talk |
| game.useWith | Utiliser {item} avec… | Use {item} with… |
| game.map | Carte | Map |
| game.notebook | Carnet | Notebook |
| notebook.goals | Objectifs | Goals |
| notebook.clues | Indices | Clues |
| pause.resume | Reprendre | Resume |
| pause.quit | Quitter vers l'accueil | Quit to home |
| dialogue.bye | Au revoir. | Goodbye. |
| chapter.1.title | Chapitre 1 : L'enveloppe mystérieuse | Chapter 1: The mysterious envelope |
| chapter.2.title | Chapitre 2 : Les pierres ont une mémoire | Chapter 2: The stones remember |
| chapter.time | Temps de jeu : {time} | Play time: {time} |
| chapter.toBeContinued | À suivre… Le chapitre 3 arrive bientôt : rendez-vous à la table d'échecs du lac. | To be continued… Chapter 3 is coming soon: see you at the chess table by the lake. |
| place.street | Devant chez Nico | Outside Nico's house |
| place.centre | Centre-ville | Town centre |
| place.lavoir | Le lavoir | The lavoir (old wash house) |
| place.mediaOut | La médiathèque | The media library |
| place.music | L'école de musique | The music school |
| place.school | École Les 4 Saisons | Les 4 Saisons school |
| place.church | L'église | The church |
| letter.text | Pognon ne cherche pas seulement à acheter un terrain. Il cherche quelque chose qui se trouve sous le lac. Retrouve les trois fragments avant qu'il ne soit trop tard. | Pognon is not just trying to buy some land. He is looking for something under the lake. Find the three fragments before it is too late. |
| photo.back | Là où les pierres se souviennent, commence ton aventure. | Where the stones remember, your adventure begins. |
| pognon.motto | Tout a un prix, même ce qui n'est pas à vendre ! | Everything has a price, even what is not for sale! |
| archives.card | Plan consulté et remis en place. Enfin… à l'envers, je le crains. Pr Archibald | Plan consulted and put back. Well… backwards, I fear. Prof. Archibald |
| line.planNoNames | Aucun nom sur ce plan. Si seulement je savais où est le nord… | No names on this plan. If only I knew which way is north… |
| lavoir.inscription.top | Trois gardiens veillent sur l'eau qui dort. | Three guardians watch over the sleeping water. |
| lavoir.inscription.bottom | Le premier garde la tour qui chante. | The first one guards the tower that sings. |
| school.drawing | Les trois gardiens du lac | The three guardians of the lake |
| line.bucket | Un seau. Rien d'intéressant. | A bucket. Nothing interesting. |
| cut04.pognon | Un sceau ? En or, j'espère ! | A seal? A golden one, I hope! |
| goal.archives | Trouver comment entrer aux archives de la mairie | Find a way into the town hall archives |
| line.notesMissing | Il manque encore des feuilles. Le professeur en a perdu quatre. | Some sheets are still missing. The professor lost four. |
| goal.notes | Retrouver les quatre feuilles de notes du professeur | Find the professor's four sheets of notes |
| wrong.0 | Ça ne marche pas. Même avec beaucoup d'optimisme. | That does not work. Even with a lot of optimism. |
| about.story | J'ai créé ce jeu pour retrouver le plaisir des jeux d'aventure de mon enfance : fouiller partout, combiner des objets improbables et rire des répliques absurdes et des méchants ridicules. J'ai voulu que cette aventure se passe dans des lieux bien réels de Bruguières, pour qu'on puisse la prolonger en se promenant. | I made this game to bring back the pleasure of the adventure games of my childhood: searching everywhere, combining unlikely objects and laughing at absurd lines and ridiculous villains. I set this adventure in real places around Bruguières, so you can carry it on with a stroll through town. |
| about.madeBy | Un jeu fait par un développeur indépendant passionné. | A game made by a passionate independent developer. |
| about.fiction | L'histoire et les personnages sont inventés. Toute ressemblance avec des personnes réelles serait une coïncidence. | The story and the characters are invented. Any resemblance to real people would be a coincidence. |
| about.version | Version {version} | Version {version} |

## Out of scope

- Chapters 3, 4 and 5 and the epilogue (leisure park, lake, chess problems, Square Bellevue, sports complex, school
  Les Bruyères, Xéraco village hall, the chamber under the lake): later versions.
- Hint system, music, recorded voices, haptics.
- GPS, on-site play, any link with the player's real position.
- Accounts, ads, purchases, online leaderboard, cloud save, several save slots.
- iOS, tablets as a target (the game runs on them but is not tuned for them).
- Real inhabitants, real shop signs, the real history of Bruguières.

## Open questions

None
