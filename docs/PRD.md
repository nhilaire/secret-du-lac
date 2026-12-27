# PRD: Secret du Lac

Status: approved
Project slug: secret-du-lac
Final app name: Secret du Lac
Android package: io.github.nhilaire.secretdulac
Version target: 0.2.0
Last updated: 2026-12-27 (phone test of 2026-12-27: AC-09 and AC-46 amended, a finished story cannot be continued, the home screen then offers a new game only; 2026-12-26: Pause overlay aligned with the game, no « Paramètres » there; phone test of 2026-12-26: AC-46 amended and AC-95 added, the story ends with a short animation and a button « Fin » that returns to the home screen; phone test of 2026-12-25: AC-94 and AC-61, AC-62, AC-84, AC-85 amended; before: amendment after the phone test of 2026-12-21, approved by the user: the objects of chapters
2 and 3 come from places already visited, AC-84; then, during the replay of 2026-12-22: one day per chapter with a
countdown to Pognon's presentation, and a visible reason for each object that appears with its chapter, AC-85; then,
after the replay of 2026-12-24/25, approved by the user on 2026-12-25: a fuller chapter 4 (a night in town, a small
labyrinth under the lake, the escape through the crypt of the church), AC-73, AC-75, AC-78 and AC-86 to AC-89, and
the fixes of that replay: colander and ribbon there from the start, a clearer code 742, the thermos at Loulou's,
AC-84, AC-85 and AC-90; then, the same day, asked and approved by the user: the town drawn by night during the
night of chapter 4 (AC-91), Madame Tampon back to stamp the complete petition (AC-92), the loose threads of the
story tied after a critical reading (AC-93), and three different chess problems, a mate in one on a full board, a
mate in two and a mate in three (AC-59, AC-63))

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

The whole story lasts about 3 hours in four chapters and an epilogue. Version 0.1.0 (accepted on 2026-12-20)
contains chapter 1: the envelope, the town hall archives, the lavoir, the media library, the music school, the
school Les 4 Saisons and the church, up to the first of the three fragments. **Version 0.2.0 adds everything
else, in one delivery** (decided by the user on 2026-12-20): chapter 2 (the leisure park, its lake, the chess
table, Square Bellevue), chapter 3 (the sports complex, the school Les Bruyères, the Xéraco village hall),
chapter 4 (the chamber under the lake) and the epilogue. Each chapter is harder than the one before: more parts
per object, more clues to cross, tools reused in a new way and places of earlier chapters to go back to.

Pitch (French): « Sauve le lac de Bruguières du Pognon Palace : fouille la ville, combine des objets improbables
et découvre ce qui se cache vraiment sous l'eau. »

## Target players

General public: families, inhabitants and visitors, from about 8 years old (reading needed), casual players. Played
at home, phone held in landscape with two hands, in sessions of 15 to 30 minutes; the game is saved continuously so
a session can stop at any time. No chess knowledge is needed: the chess problems of chapter 2 show where the
touched piece may go, and Gérard explains what a checkmate is. Text is drawn by the UI at a readable size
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
- **Home**: full title, « Nouvelle partie » (asks for confirmation when an unfinished game is saved), « Continuer » (only
  when an unfinished game is saved: once the story is over there is nothing to continue), « Paramètres », « À propos ».
- **Game** (landscape): the scene; the line banner; top-right buttons Map (after E05), Notebook, Pause; the
  inventory bar at the bottom. Sub-views opened from hotspots: archive cabinet, piano, padlock, bell ropes, and the
  close view of a document (photo, letter, old plan, inscription, score, wall poster of the notes, drawing).
  From chapter 2: the chessboard (problems, then free placing of four pieces), the carved stone of the island,
  the tactics sheet, the belt rack, the clock, the briefcase lock, the three rings of the door, and the
  close view of the new documents (old photo of the chess table, survey report, register page, diploma, deed).
- **Dialogue** (overlay on the scene): the character's line, then 2 to 4 choices.
- **Town map** (overlay): one pin per unlocked place.
- **Notebook** (overlay): objectives and clues.
- **Pause** (overlay): « Reprendre », « Quitter vers l'accueil ». The settings are reached from the home screen.
- **Chapter end** (after E20, E34, E45 and E51): chapter title, the play time of that chapter alone (since the
  previous chapter end, or since the start for chapter 1), the « À suivre » card, the line of the next day
  (`chapter.N.day`, one day per chapter, counting down to Pognon's presentation at the village hall) and the line
  that names where the story goes on. After E55 the last screen is the **end of the game**, a short
  animation: the lake at dusk (the title picture), the pedalo crossing it with two passengers and a duck leading her
  ducklings; the thank-you line and the total play time since the start of the game fade in after 2.5 s, and the
  button « Fin » comes last, 7 s after the start (a tap anywhere shows the texts and the button at once; the lake
  keeps living until the button is pressed). This screen replaces the usual "game over" screen: the game has no
  failure. « Fin » returns to the home screen: the story is over, and the home screen offers « Nouvelle partie » only.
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
  layout, colours and characteristic elements, simplified. The photos never enter the repository (they are kept outside it, or in a
  locally ignored `photos/` folder) and no photo pixel is copied. A scene whose photo is not available yet is drawn from imagination and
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

| Id | Name | Role | Where |
|---|---|---|---|
| hero | Nico | the player: curious, searches everywhere | everywhere |
| pognon | Monsieur Pognon | the villain, property developer; « Tout a un prix, même ce qui n'est pas à vendre ! » | `centre` |
| bernard | Bernard | Pognon's stressed accountant, glues posters | `centre` |
| baker | la boulangère | generic shop, no shop name | `bakery` |
| tampon | Madame Tampon | town hall receptionist, buried under Pognon's paperwork | `mairie` |
| archibald | Professeur Archibald | eccentric archaeologist who lost his notes | `mediaIn` |
| bemol | Monsieur Bémol | music teacher | `music` |
| balai | Monsieur Balai | school caretaker, stays at the gate | `school` |
| zoe | Zoé | independent investigator, seen only as a silhouette in CUT04; from chapter 2 she hides in the reeds of the lake and trusts nobody | cutscene, then `lake` |
| gerard | Gérard | self-proclaimed best chess player of the region, very bad loser, cheats | `chess` |
| loulou | Loulou | rents the pedal boats and runs the kiosk of the park (generic, no sign) | `park` |
| niveau | Monsieur Niveau | Pognon's surveyor, obsessed with what is level | `lake` |
| sifflet | Madame Sifflet | sports coach who has lost her whistle | `gym` |
| tatami | Maître Tatami | judo teacher, calm in every circumstance | `dojo` |
| gazon | Monsieur Gazon | groundsman of the stadium | `stadium` |

Characters do not move between places inside a chapter, except Madame Tampon who leaves her desk at E07,
Monsieur Niveau (E24, E30) and Pognon (E43). Between chapters: Bernard is on his crate in `centre` in chapter 1,
hidden in a bush of `chess` in chapter 2 (he follows Nico « discrètement »: a gag, he only denies being there),
then in Pognon's sales caravan at `stadium` from chapter 3. Pognon is in `centre` in chapters 1 and 2, in front
of the stage door of `xeraco` in chapter 3 until E43, then only in cutscenes until the epilogue (`hall`).

### Places and exits

31 scenes: 13 in chapter 1, 5 in chapter 2, 6 in chapter 3, 6 in chapter 4 and 1 in the epilogue. A place with a
map pin is reached from the town map; the others are reached through an exit of a scene.
An exit not listed here does not exist.

| Id | Place | Map pin | Exits |
|---|---|---|---|
| street | Devant la maison de Nico (doormat, letter box with a flyer, stepladder against the wall, flower pot, front door) | yes (start) | door -> home |
| home | Chez Nico (coat rack with a coat hanger, fridge with a magnet, wardrobe, grandfather's old chest, a colander on the chest of drawers, an alarm clock on the bedside table) | no | door -> street |
| centre | Centre-ville (the square with the fountain with steps, a coin on its rim and a key at the bottom, the Pognon Palace billboard, Bernard on his crate, Pognon, the bakery front, the town hall front) | yes (E05) | bakery door -> bakery; town hall door -> mairie |
| bakery | La boulangerie (counter, shelves, a roll of string, a basket of stale baguettes, the baker) | no | door -> centre |
| mairie | Accueil de la mairie (Madame Tampon's desk, a dried ink pad, piles of Pognon files, notice board, archives door, a roll of striped ribbon used for inaugurations, under the notice board) | no | door -> centre; archives door -> archives (closed until E07) |
| archives | Archives ouvertes au public (cabinet B with 24 numbered drawers, reading table, old photos on the wall; from E20 a torn piece of an old photo pinned under them) | no | door -> mairie |
| lavoir | Le lavoir (washing stones, mossy engraved stone, basin, sluice wheel, a scrubbing brush, a soap, an empty oil can; a flat stone by the basin) | yes (E05) | none |
| mediaOut | Devant la médiathèque (stone elephant, stone chess table with a forgotten pawn, entrance) | yes (E05) | entrance -> mediaIn |
| mediaIn | La médiathèque (shelves, a reading table with a book and half a score, Archibald behind his books) | no | entrance -> mediaOut |
| music | L'école de musique (piano, a tuning fork, Archibald's music stand with half a score, lockers, a wall poster of the notes, a tuba and a bottle of valve oil, M. Bémol) | yes (E05) | none |
| school | Devant l'école Les 4 Saisons (gate, notice board covered with Pognon posters, M. Balai and his bucket) | yes (E05) | none |
| church | Devant l'église (bell wall, belfry door, notice board; from E20 the parish gardener's rake against the wall) | yes (E05) | belfry door -> belfry (locked until the old key is used) |
| belfry | Le clocher (three bell ropes, a pigeon on the sill, a wall of old stones) | no | door -> church |
| park | Entrée du parc de loisirs (gate, map board of the park with the corner of a torn old photo stamped « Archives municipales » under a pin, Loulou and his kiosk with a kettle, Pognon's survey stakes tied with striped ribbon (scenery), Niveau's van, an ice-cream stick on the picnic table) | yes (E20) | path -> chess; path -> lake |
| chess | La table d'échecs (stone chess table, Gérard and his thermos, a bench covered in spilt seeds, a bush where Bernard hides, a pine cone) | no | path -> park |
| lake | Le lac (pontoon with Niveau, his tripod and his case, chained pedal boats, reeds where Zoé hides, a duck on its nest, round pebbles on the shore, a lifebuoy) | no | path -> park; pedal boat -> island (after E30) |
| island | L'île du lac (the stone perch, an old boundary stone carved with a board of 5 by 5 squares, a heron) | no | pedal boat -> lake |
| bellevue | Square Bellevue (benches, a lamp post with a magpie's nest, the gardener's hut with a half-open window, a lime tree in bloom, a lost glove) | yes (E20) | none |
| stadium | Le complexe sportif : le stade (stand with Madame Sifflet's tactics sheet pinned on its notice board, electric scoreboard, electrical box, sandpit, Pognon's sales caravan with Bernard, a golden megaphone, the microphone of the stadium, a traffic cone, M. Gazon) | yes (E34) | door -> gym; door -> dojo |
| gym | Le gymnase (basketball hoop with a key caught in its net, three floor marks of different shapes, an empty ball cart (balls confiscated by Pognon), a whiteboard wiped clean, the trophy cabinet, the electrical cabinet, a pot of resin, Mme Sifflet) | no | door -> stadium |
| dojo | Le dojo (tatami, a rack with six belts, the old board of grades, a framed diploma, a judo flyer, Maître Tatami) | no | door -> stadium |
| bruyeres | Devant l'école Les Bruyères (gate, a pillar with an old clock that has lost its minute hand, a plaque, heather in bloom, a book box) | yes (E34) | none |
| xeraco | Devant la salle des fêtes Xéraco (main doors, the poster of Pognon's presentation, a dark display window « Bruguières d'hier » with an old register, the stage door with a badge reader, Pognon rehearsing his speech, a golden pen) | yes (E34) | stage door -> backroom (badge, after E43); main doors -> hall (from E51) |
| backroom | La loge (the model of the Pognon Palace, Pognon's briefcase with a 3-digit lock, a costume rail, a mirror) | no | door -> xeraco |
| gallery | La galerie sous le lavoir (three valves marked with a tower, a chessboard and a star, a sentence engraved at the entrance, a worn sentence on the far wall, a flooded passage) | no | passage -> lavoir; passage -> junction (after E47) |
| junction | Le carrefour des trois tunnels (three tunnel mouths, a wind rose carved in the floor, an old worn sign) | no | back -> gallery; right tunnel -> rubble (once oriented) |
| rubble | L'éboulis (a fallen beam, a heap of stones up to the vault, a passage behind it) | no | back -> junction; passage -> guardians (once cleared) |
| guardians | La porte des trois gardiens (three sockets, three rings, the stone door) | no | back -> rubble; door -> chamber (after E49) |
| chamber | La chambre des trois gardiens (the spring and its basin, a pedestal with an old copper bucket, an inscription at the base of the pedestal, a gate behind the spring; Archibald and Zoé from E50 to E51) | no | door -> guardians (shut from E50); gate -> crypt (once the deed is found) |
| crypt | La crypte sous l'église (three bell ropes hanging through a hole in the vault, an old trapdoor, Archibald and Zoé) | no | back -> chamber; trapdoor -> church (from E51) |
| hall | Dans la salle des fêtes Xéraco (stage, lectern, the audience as silhouettes, Pognon, the model) | no | doors -> xeraco |

- From E45 the lavoir has one more exit: passage -> gallery (needs the lit torch and the padlock opened).
- From E50 to E51 the map and the exits of the chamber and the crypt back to the town are closed: Pognon has shut
  the door of the guardians (`line.trapped`).
- The school Les Bruyères is only seen from the street, at the gate, like Les 4 Saisons: no pupil, no classroom.
- The audience of the hall is drawn as silhouettes: nobody is recognisable.

- The school is only seen from the street, at the gate: no pupil and no classroom is shown.
- The stone chess table in front of the media library is scenery (its look line sends to the chess table of the
  leisure park).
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
  no state. A few near misses answer a dedicated hint line instead (still without changing anything).
- Lines are shown in the banner in the speaker's colour for max(2.5 s, 60 ms x number of characters). A tap on the
  banner goes to the next line, but not during the first second.
- Cutscenes (CUT01 to CUT10) take control away until their end; a tap goes to the next line after one second.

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
- Unlock order: `street` at start; six pins (`centre`, `lavoir`, `mediaOut`, `music`, `school`, `church`) at
  E05; `park` and `bellevue` at E20; `stadium`, `bruyeres` and `xeraco` at E34. Twelve pins at the end. A newly
  unlocked pin blinks until visited. Every place stays open for good: later chapters send Nico back to earlier
  places.

### Puzzle chain

An event (E-xx) happens once, sets its flag and is saved. "Needs" lists the events and items required.

Amended on 2026-12-20 after the first phone test (the chain « one place, one object, one use » was far too simple):
after the tutorial the whole town is open, several leads run in parallel, each place holds several objects and
six of them are decoys. Chapters 1 and 2 are merged into one act.

**Tutorial - at Nico's (about 5 minutes)**

| Id | Event | Needs | Result |
|---|---|---|---|
| E01 | Take the envelope on the doormat (`street`) and open it: a long press on the envelope in the inventory (the Look gesture) opens it | - | Photo of the leisure park and the anonymous letter; the back of the photo shows the sentence « Là où les pierres se souviennent, commence ton aventure. » and a tiny mark too small to read |
| E02 | Combine the coat hanger (coat rack) with the fridge magnet | both items | Magnet hook |
| E03 | Use the magnet hook under the wardrobe, where a key glints | E02 | Chest key. The magnet hook stays in the inventory |
| E04 | Use the chest key on grandfather's chest | E03 | Magnifying glass and old compass |
| E05 | Use the magnifying glass on the photo | E01, E04 | The mark is a stamp « Archives municipales - B-12 »; the Map button appears; the six other pins are unlocked; tutorial finished |

**The open town (about 55 minutes)**

From E05 the leads below are open at the same time and can be followed in any order allowed by their needs.

| Id | Event | Needs | Result |
|---|---|---|---|
| E06 | Give the coin (forgotten on the rim of the fountain, `centre`) to the baker | coin | A bag of chouquettes |
| E07 | Give the chouquettes to Madame Tampon, who refuses any request before her break | E06 | She leaves for her break; the archives door opens |
| E08 | Stand the stepladder (taken in `street`) against cabinet B | E07, stepladder | The two upper rows of drawers (13 to 24) can be reached; the stepladder stays there |
| E09 | In cabinet B, open drawer 21 | E08 | The old plan of Bruguières, with torn corners. Drawer 12 (reachable without the stepladder) only holds a card from Professeur Archibald: « Plan consulté et remis en place. Enfin… à l'envers, je le crains. » (12 reversed is 21) |
| E10 | Use the compass on the old plan, which has no names (« Si seulement je savais où est le nord… ») | E04, E09 | The plan is oriented: Nico recognises the lake and four torn corners around it; CUT03 |
| E11 | Use the scrubbing brush (taken at the lavoir), dry, wet or soapy, on the mossy stone | brush | Upper line of the inscription: « Trois gardiens veillent sur l'eau qui dort. » The lower line is under water. A reader card of the media library, in the name of Pr Archibald, falls from the moss into the inventory |
| E12 | Give the reader card to Archibald, asleep behind his books | E11 | He wakes up and explains: he studied the lake and lost his four sheets of notes, at the lavoir, at the music school, at the school Les 4 Saisons and in the belfry |
| E13 | Optional: play the melody of the score on the piano (the last four keys played are sol, mi, do, la) | the whole score | Nico says the names of the four notes aloud; notebook clue |
| E14 | Open Archibald's locker, closed by a 4-digit padlock, with 5316 | - | Note 2 |
| E15 | Use the filled oil can on the rusty sluice wheel of the lavoir | filled oil can | The water goes down: lower line of the inscription « Le premier garde la tour qui chante. »; a sealed tube appears between the stones: Note 1 |
| E16 | Use the soapy brush on the Pognon posters glued on the school notice board | soapy brush | Under the posters, an old drawing « Les trois gardiens du lac »: a tower, a chessboard and a star; the tower has three bells marked with 1, 2 and 3 dots (large, small, medium). M. Balai, delighted, gives what the professor forgot: Note 3 |
| E17 | Use the magnet line on the fountain, where the belfry key glints under the water | magnet line | The old key |
| E18 | Pull the bell ropes so that the last three pulls are large, small, medium | belfry open | A stone slides in the wall: the first fragment, engraved with a tower |
| E19 | Combine any note with the old plan while holding the four notes | Notes 1 to 4, E10 | The notes were written on the back of the torn corners: the plan is complete and shows three marks around the lake |
| E20 | Give the complete plan to Archibald while holding the tower fragment | E12, E18, E19 | He tells the legend of the chamber of the three guardians and of the « Sceau de Bruguières », and reads the next symbol: the chessboard, at the chess table of the leisure park. CUT04; end of the act |

Objects made of several parts, found in different places:

- **The whole score**: its left half is on Archibald's music stand (`music`), its right half is the bookmark of a
  book left on the reading table (`mediaIn`). Combining the halves gives the score. A half alone cannot be played.
- **The filled oil can**: the empty oil can (`lavoir`) combined with the bottle of valve oil left next to the tuba
  (`music`). The bottle alone on the wheel answers that its neck does not reach the axle; the empty can, that it
  is empty.
- **The soapy brush**: the bucket (`school`, next to M. Balai) is filled at the basin of the lavoir or at the
  fountain of `centre`; the full bucket combined with the soap (`lavoir`) gives a bucket of soapy water; combined
  with the brush (`lavoir`) it makes the brush soapy. Soapy is a state of the same brush item (its name becomes
  « Brosse savonneuse »); the bucket stays. A dry brush, or a brush wet with plain water, is refused on the
  posters (the glue needs soap). Looking at the bucket says `line.bucket` (a deliberate foreshadowing of the final
  twist).
- **The magnet line**: the magnet hook of the tutorial combined with the string taken at the bakery. The hook
  alone is too short for the fountain; the string alone has nothing at its end.
- **The belfry**: the old key opens the belfry door (not an event). The notice board of the church says the
  belfry key was lost in the fountain during the last fête; looking at the fountain shows a glint at the bottom.

Clues to cross (the information is never in a single place):

- Drawer 21: the stamp B-12 of the photo leads to drawer 12, whose card says the plan was put back the wrong way
  round. The cabinet is numbered from the bottom, so drawer 12 is within reach and drawer 21 is not.
- Code 5316: the piano shows seven white keys, do to si. Nico cannot read music: each key carries a small sticker
  showing its note on a stave (a drawing, the same in every language), to be matched with the score. The wall
  poster gives a number to each note (do = 1 … si = 7), so sol, mi, do, la reads 5, 3, 1, 6. M. Bémol tells that
  the professor chose « sa mélodie préférée » as the code of his locker. In English, the note names said by Nico
  and written on the poster are the letters C to B (G, E, C, A); the code is the same.
- Bell order: the drawing under the school posters marks the bells with 1, 2 and 3 dots (large, small, medium).
  The three ropes are a thick one, a thin one and a medium one; each ends with a wooden handle sized like its bell,
  and looking at a rope names its bell (« la grosse cloche », « la petite cloche », « la cloche moyenne »). Each
  pull also plays its pitch, but the pitch is never the only cue.

Other rules:

- Entering `centre` for the first time plays CUT02 (Pognon's speech in front of his billboard).
- The exchange chain of the first design (stepladder, crate, chouquettes) is removed. Bernard stays on his crate:
  offered the stepladder, he refuses it with his own line and nothing changes.
- Clues of the archives lead, each given by a dialogue topic available from E05: Madame Tampon says she handles no
  request before her break and that her break is not a break without chouquettes from the bakery; the baker says
  a bag of chouquettes costs one coin and that she takes no card.
- Without the stepladder, the drawers 13 to 24 answer that they are too high and give nothing. Drawers other than
  12 and 21 are empty or hold a gag; opening them changes nothing.
- E13 is optional: no later event needs it and it has no objective of its own. A player may also read the notes
  of the score directly. The padlock opens with 5316 at any time, even if the melody was not played.
- Pulling any bell rope scares the pigeon away for good; Note 4 was under it and can then be taken.
- The pulls are judged as a sliding window, like the piano: E18 fires when the last three pulls are large, small,
  medium (so large, large, small, medium works). Every third pull that does not complete the order gets a funny
  line. The right order works as soon as the belfry is open, even if the drawing was not seen.
- Combining a note with the old plan while holding fewer than four notes answers `line.notesMissing`; with the
  four notes but before E10, `line.planNotOriented`; nothing is consumed. With the four notes and E10, combining
  any of them with the plan (in either direction) consumes the four notes and the old plan and gives the complete
  plan. The sheets can be found before Archibald has been woken up.
- Giving the complete plan to Archibald without the fragment: he asks Nico to find « la tour qui chante » first
  (the plan stays in the inventory). Showing him the fragment without the complete plan: he asks for his notes.
  While he sleeps, he only snores.
- **Decoys**: six objects serve no puzzle: the flower pot (`street`), the advertising flyer (letter box of
  `street`), the stale baguette (`bakery`), the dried ink pad (`mairie`), the chess pawn (`mediaOut`) and the
  tuning fork (`music`). Each can be taken, has its look line and one dedicated gag (given to a character or used
  on a thing); no event needs them.
- No object can be lost: an object is consumed only by the step it serves, and every state can still reach E20.
- No character is lured away twice in chapter 1. In later chapters, a character who leaves a place twice needs
  two different reasons, the second one announced from the start but unlocked later (Monsieur Niveau, chapter 2).
- Amended on 2026-12-20 (second phone test): when the hanger and the magnet are combined before Nico has looked
  under the wardrobe, the line of the magnet hook does not name the wardrobe (`line.hookVague`); once he has
  looked under it, the line names it as before.

### Cutscenes

| Id | When | Content |
|---|---|---|
| CUT01 | new game | 4 cards: the quiet town; the announcement of the Pognon Palace, presented in three days at the village hall; the evening, a noise at Nico's door; « Quelqu'un a déposé quelque chose… » |
| CUT02 | first entry in `centre` | Pognon's speech in front of his billboard, ending with his motto; Bernard nearly falls from the crate |
| CUT03 | E10 | In front of the town hall, Pognon sees Nico leave with the plan and tells Bernard to follow « discrètement »; Bernard asks whether discretion counts as overtime |
| CUT04 | E20 | Pognon, hidden behind a shelf: « Un sceau ? En or, j'espère ! »; a silhouette (Zoé) watches the scene from outside. End screen of chapter 1 |
| CUT05 | first entry in `park` | Pognon's stakes and ribbons are everywhere; a voice shouts « Échec et mat ! » although Gérard plays alone; in the reeds, someone takes notes |
| CUT06 | E34 | On the island, Zoé arrives in a second pedal boat. On the shore, Pognon shouts in his golden megaphone that everything has a price. A paper plane lands in the boat: « Complexe sportif. Mallette. B. » End screen of chapter 2 |
| CUT07 | E45 | At the media library, Archibald, Zoé and Bernard read the survey: the cavity under the lake is reached by an old gallery that starts under the lavoir. Zoé gives Nico a torch, without batteries. End screen of chapter 3 |
| CUT08 | E50 | Pognon bursts into the chamber, grabs the copper bucket, reads its inscription and chokes: « Un seau ?! ». Archibald explains the copyist's mistake. Pognon leaves with the bucket: he will build anyway, tomorrow, at the village hall; the door of the guardians drops shut behind him. Archibald: « Un seau… Non, attendez. Les anciens n'auraient pas caché un simple seau. Fouillez un peu plus là-bas. » |
| CUT09 | deed found | The deed is read aloud. Zoé hands Nico a petition sheet: the inhabitants must be heard too; she feels a draught behind the grille of the spring |
| CUT11 | E51 | Under the church, M. Bémol hears the three bells play the start of his tune, opens the trapdoor with a candle and helps everybody out. End screen of chapter 4 |
| CUT10 | E55 | Pognon holds up his « Sceau de Bruguières »; someone reads « Seau » on the copper and the hall laughs; Madame Tampon says the only seal that counts is the stamp of the town hall, on the petition; Pognon gives up the Pognon Palace and leaves with his bucket; Zoé says at last who she is (she writes for the little local paper); Monsieur Niveau finishes his coffee by a perfectly level lake; Bernard resigns and will keep the accounts of the pedal boats; the lake at sunset. End of the game |

### Notebook

- Two tabs. **Objectifs**: the open objectives, one line each (several at the same time once the town is open); a done objective is struck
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
- The save carries a version number so that a later version can keep the progress of 0.1.0. Version 0.2.0 reads
  a save of 0.1.0 as it is: a game saved after E20 continues in chapter 2 with `park` and `bellevue` unlocked,
  a game saved before E20 continues where it was.
- An event's flag is saved when the event happens, before its cutscene. A cutscene or a chapter end screen that
  was not finished when the app was left is played again on « Continuer »; `puzzle_solved` and `chapter_complete`
  are still sent only once.

### Chapter 2: Le secret du lac (E21 to E34, about 55 minutes)

Added in 0.2.0. Starts at E20. Harder than chapter 1: a tool in three parts, a document in three pieces, a lead
that needs the result of another one (the camera), a character to send away twice, a place of chapter 1 to go
back to, and the chess problems. All the leads are open at the same time.

| Id | Event | Needs | Result |
|---|---|---|---|
| E21 | Give the white queen to Gérard, or put it on his table; he refuses to play with an incomplete set | white queen | Problem 1 is on the board |
| E22 | Solve problem 1 (mate in one, on a full board) | E21 | Gérard sulks and sets problem 2 |
| E23 | Solve problem 2 (mate in two: the queen is given away, the rook mates) | E22 | Gérard sets problem 3, and cheats |
| E24 | Slip the flat stone (`lavoir`, there from the start; the round pebbles of the shore are refused) under a leg of Monsieur Niveau's tripod | pebble | His level is off: he goes to fetch the spare one in his van (he cannot be talked to while he is away). His case, left on the pontoon, can be opened: the survey report. He comes back as soon as the report is taken |
| E25 | Give the survey report to Zoé | report | She trusts Nico: Pognon's team has found a cavity under the lake. She lends her instant camera |
| E26 | Use the camera on the chess table while problem 3 is waiting for Nico's first move | E23, camera | A photo of the honest position |
| E27 | Give that photo to Gérard | E26 | Caught, he stops adding his black rook |
| E28 | Solve problem 3 (mate in three: the queen is given away, a double check, the bishop mates) | E27 | Gérard gives the third piece of an old photo of his grandfather and leaves the board free |
| E29 | Give Loulou his keys back | keys | The kiosk opens (its kettle can be used) |
| E30 | Tell Monsieur Niveau that the kiosk is open (dialogue topic) | E29, E24 and the report taken | He leaves for a coffee, for good: the pontoon is free and Loulou lends a pedal boat |
| E31 | Assemble the three pieces of the old photo | the three pieces | The photo shows the chess table long ago, with four pieces standing on it |
| E32 | Stand the four pieces on the board as on the photo | E28 | A compartment opens under the table: a brass pawn and the grandfather's note |
| E33 | Put the brass pawn in the pawn-shaped hole of the carved stone of the island | E30, E32 | The squares of the stone can be pressed |
| E34 | Press a knight's path from the square of the tower to the square of the star | E33 | The second fragment, engraved with a chessboard, and a sentence under it: « Le troisième attend son heure là où fleurissent les bruyères. »; CUT06; end of chapter 2 |

Objects made of several parts, found in different places:

- **The white queen** is under the duck on its nest (`lake`). The bag of seeds, given once by the baker
  (`bakery`, a dialogue topic from E20; Gérard's topic about the birds says the baker keeps his seeds), used on
  the duck makes it leave the nest for good; the queen can then be taken. Without the seeds the duck answers a
  refusal line.
- **The keys of Loulou** are in the magpie's nest, at the top of the lamp post of `bellevue` (Loulou tells that
  a magpie stole them; looking at the lamp post shows a glint). They are reached with the **long rake**: the rake
  (`church`, from E20) tied with a striped ribbon (the roll under the notice board of `mairie`, there from the start; the look
  line of the survey stakes says it is the ribbon of Pognon's ribbon cutting at the town hall) to the window pole that Monsieur
  Balai lends (`school`, a new dialogue topic from E20). Rake and ribbon, or pole and ribbon, combine first; the
  third part gives the long rake. The rake alone and the pole alone on the lamp post answer their refusal lines
  (too short; nothing to catch the ring); rake and pole without the ribbon answer that something must hold them
  together. The long rake stays in the inventory after the keys.
- **The old photo**: one piece is pinned under the old photos of `archives` (from E20; the corner left on the map
  board of `park` is stamped « Archives municipales »); one is in a tin box inside the gardener's
  hut of `bellevue` (its look line asks for something long with teeth), reached through the half-open window with the rake, the rake tied with the ribbon or the
  long rake (the pole alone slips on the box); the third is given by Gérard at E28. Two pieces combine into a
  partial photo that shows only two or three of the four pieces.
- **The instant camera** of Zoé is kept until the end of the game and serves again in chapter 3.

The chess table:

- The board has 8 by 8 squares, each at least 44x44 dp. The board view takes the full height of the screen: the
  letters a to h and the numbers 1 to 8 are drawn by the UI inside the edge squares, and the lines of Gérard,
  the tray and the close button are on the side. Rules implemented: the moves and captures of the six pieces,
  check, checkmate; no castling, no en passant, no promotion (no problem needs them).
- Problem view: Nico plays White. Touching a white piece marks the squares it may go to with a dot and an
  outline (never by colour alone); touching a marked square plays the move.
- Three problems, three different mates (amended on 2026-12-25: two of the first three were about a shut-in king).
  Problem 1 is a mate in one on a full board, as in a real game (at least 24 pieces; the queen mates, backed by a
  bishop): exactly one mating move; any other move gets a line of Gérard and the position is set again.
- Problem 2 is a mate in two (the queen is given away, then a rook mates on the open file) and problem 3 a mate
  in three (the queen is given away, a double check drives the king out, a bishop mates). Each has no shorter
  mate and exactly one first move (the key) that forces it. After each forcing move the game plays Black's reply,
  fixed in the data of the problem, with a line of Gérard; any move that is neither the forcing one nor a mate
  sets the position again, as does leaving the view.
- Gérard cheats: between E23 and E27, each time the position is set it is the honest one until Nico's first
  move; when Nico plays the key, Gérard cries « Oh ! Un héron ! » and Black's reply comes with one more black
  rook on the board, with which the mate is gone: every attempt ends with a line of Gérard and the position
  is set again. Looking at the table after such an attempt says that this rook was not there a moment ago. The
  camera photographs the honest position (E26) while it is on the board. From E27 the rook is no longer added.
- Placing view (from E28): a tray holds a rook, a knight, a bishop and a queen; touching a piece of the tray then
  a square stands it there, touching a standing piece takes it back. E32 fires when the rook is on h1, the knight
  on f3, the bishop on c4 and the queen on d8, as on the old photo. It works even if the photo was not assembled.
- Gérard explains, in a dialogue topic available from E21, what a checkmate is and how the knight moves.

The carved stone of the island: 5 by 5 squares, a tower engraved on the corner square a1 and a star on the centre
square c3 (four knight moves away at least). After E33, pressing a square that is one knight move away from the
current square (the tower at first) keeps it pressed and makes it the current square; any other square releases
them all with a funny line. Any knight's path that ends on the star fires E34. It works even if the note was not
read.

Clues to cross (chapter 2):

- The queen: Gérard says his white queen vanished the day the surveyors walked along the shore; looking at the
  nest of `lake` shows something white and carved under the duck. Looking at the bag of seeds says that Gérard
  feeds every bird of the park with it.
- Zoé says she will only talk to someone who brings a proof of what Pognon's team is doing to the lake, and
  that the surveyor never lets go of his case. Looking at the case says it holds his report. Taking the pebbles of the
  shore answers that they are too round and would roll, and that a flat stone is needed, like the ones people
  washed their clothes on.
- The cheat: the look line of the table after a rigged attempt (the rook that was not there) and Zoé's line
  when she lends the camera (« Une photo, ça ne ment pas. ») point to the photo as the proof.
- The pole: the refusal line of the rake alone on the lamp post says that only a window cleaner's pole would be
  long enough, « comme celle du gardien de l'école »; Monsieur Balai's topic is available from E20.
- The position: the photo (three places) gives the four squares; the grandfather's saying, told by Gérard at
  E28, says the table opens for whoever stands the pieces « comme sur la photo de mon grand-père ».
- The knight's path: the grandfather's note (compartment) names the knight, the tower and the star; Gérard's
  topic explains how the knight moves; the stone shows the two symbols.

Other rules:

- Entering `park` for the first time plays CUT05, once.
- Monsieur Niveau leaves his post twice, for two reasons (second-exit rule). From the start his dialogue gives
  both: a level that is off by a millimetre forces him to fetch the spare one in the van, and he only takes a
  break for a coffee once his measurements are finished, but the kiosk is closed anyway. The coffee topic
  appears when the kiosk is open (E29) and he accepts it only after his first exit, once the report is taken
  (before, he answers that his measurements are not finished). There is only one flat stone.
- The pedal boat of `lake` leads to `island` only after E30; before, the pontoon is closed by Niveau's tripod.
- Decoys of chapter 2 (four): the pine cone (`chess`), the lifebuoy (`lake`), the lost glove (`bellevue`), the
  ice-cream stick (`park`). Same rules as the decoys of chapter 1.
- The lime blossom of `bellevue` and the golden megaphone of `stadium` can be taken as soon as their place is
  open; they serve in chapters 3 and 4.

### Chapter 3: Dans les coulisses du Pognon Palace (E35 to E45, about 55 minutes)

Starts at E34. Harder than chapter 2: a code whose three digits come from three places and whose order comes
from a fourth one, two tools of earlier chapters used in a new way (the soapy brush, the camera), an object in
three parts whose parts are in places of chapters 1 and 2, and a chain of four exchanges.

| Id | Event | Needs | Result |
|---|---|---|---|
| E35 | Give a hot lime-blossom tea to Bernard, who hiccups too much to speak | tea | He calms down and confesses: he sent the envelope. He gives his staff badge and says how the code of the briefcase is made |
| E36 | Give her whistle back to Madame Sifflet | whistle | She gives the key of the electrical cabinet of the gym, where the spare fuses should be |
| E37 | Put a fuse in the electrical box of the stadium | fuse | The scoreboard lights up: « Bruguières 7 - 0 Visiteurs (match sponsorisé) »; the microphone of the stadium works; M. Gazon, delighted, gives back the long metal hand he used as a stake for his tomatoes |
| E38 | Throw a ball at the hoop from the right floor mark | ball | The key caught in the net falls: the key of the trophy cabinet |
| E39 | Use the soapy brush on the sticker « Sponsor officiel » of the Pognon cup | E38, soapy brush | The engraving under the sticker: « Coupe gagnée avec 4 paniers d'avance. Arbitre : M. Pognon » |
| E40 | Touch the six belts of the rack in the order of the grades | - | Maître Tatami, moved, takes down the framed diploma: « Ceinture noire obtenue en 2 jours. Paiement comptant. » |
| E41 | Use the camera on the dark display window of `xeraco` | camera | The flash lights the old register; the photo shows its page: the bell of the new school rang for the first time at twenty to four |
| E42 | With its minute hand back on the clock of `bruyeres`, set the clock at twenty to four | minute hand | The pillar opens: the third fragment, engraved with a star |
| E43 | Use the microphone of the stadium | E37 | The announcement asks the owner of the golden limousine to move it: Pognon runs away from the stage door for good |
| E44 | Open Pognon's briefcase with 742 | - | The dossier: the survey that shows the spring under the lake, and the sale plans |
| E45 | Give the dossier to Archibald while holding the three fragments | E44, E42 | CUT07; the torch; end of chapter 3 |

Objects made of several parts, found in different places:

- **The hot lime-blossom tea**: Gérard lends his empty thermos (`chess`, a dialogue topic from E34); the thermos
  is filled with hot water at the kettle of Loulou's kiosk (`park`, open since E29); the lime blossom is picked
  on the lime tree of `bellevue`. Hot thermos and lime blossom give the tea. The empty thermos, the thermos of
  plain hot water and the blossom alone, given to Bernard, answer their refusal lines. Clues: Bernard manages
  to say, between two hiccups, that only a very hot lime-blossom tea ever stopped them; the look line of the
  lime tree names it; Loulou says he has a kettle but nothing to carry hot water in; the look line of Gérard's
  thermos says it is empty and that he lends it to nobody (his topic of E34 makes an exception).
- **The whistle** is buried in the sandpit of the stadium (Madame Sifflet lost it there while measuring a jump);
  the sand is too fine to search by hand: the colander of Nico's kitchen (`home`, there from the start), used on the sandpit,
  sifts it and brings the whistle up (the colander stays there). The look line of the sandpit says the sand must
  be sifted.
- **The fuse**: the key given at E36 opens the electrical cabinet of the gym; it is empty, with a note: the spare
  fuses were lent to M. Bémol for his amplifier. M. Bémol (`music`) gives one, in a dialogue topic that appears
  once the cabinet is open.
- **The ball**: the ball cart of the gym is empty (its label: balls confiscated by Pognon; its look line says
  there are always lost balls around a school playground). M. Balai (`school`) gives one from his box of lost
  things, in a dialogue topic from E34. A ball thrown from a wrong mark comes back to the inventory.
- **The cup**: the key that falls at E38 opens the trophy cabinet; the Pognon cup stays in the cabinet and is
  cleaned there. The brush is still soapy from chapter 1 (the soap does not wear off).
- **The stage door** of `xeraco` opens with Bernard's badge, once Pognon has left (E43). Before E43 Pognon
  stands in front of it; before the badge, the reader answers a refusal line.

Clues to cross:

- Code 742: Bernard says the code is made of « ses trois victoires, dans l'ordre où il les a achetées : le
  stade, le gymnase, le dojo ». The stadium digit is the score of the scoreboard (7), the gym digit is the
  lead engraved on the cup (4), the dojo digit is the number of days of the diploma (2). The briefcase opens
  with 742 at any time once the dressing room is reached.
- Hoop: Madame Sifflet's tactics sheet, pinned in the stand of the stadium, shows three arcs that start from a
  triangle, a square and a circle; only the arc of the square ends in the hoop. The three floor marks of the
  gym have these shapes. A ball thrown from another mark bounces on the rim, with a funny line, and comes back
  to the inventory. It works even if the sheet was not seen.
- Belts: each belt carries a tag with a drawn symbol, and its look line names the symbol. The old board of
  grades of the dojo shows the symbols of grades 2 to 5 in order; the first and the last have worn away, and
  Madame Sifflet, a former judoka, says which they are in a dialogue topic (`gym`). The touches are judged as a
  sliding window of six. It works even if the board was not read.
- Clock: the sentence of the island sends to Les Bruyères, « là où fleurissent les bruyères », where the plaque
  says that the hour of the first bell is kept in the register of the village hall. The clock view has an hour
  hand and, once the metal hand is back, a minute hand; each touch moves a hand by one step (twelve steps
  each). E42 fires when they show twenty to four. Without the minute hand the view answers that a hand is
  missing.
- Microphone: Pognon boasts about his golden limousine parked in front of the village hall (dialogue topic).
  The microphone works as soon as the power is back, even if the topic was not heard.

Other rules:

- Decoys of chapter 3 (four): the traffic cone (`stadium`), the pot of resin (`gym`), the judo flyer (`dojo`),
  the golden pen (`xeraco`).
- Giving the dossier to Archibald without the star fragment: he asks for the third guardian first; nothing is
  consumed. The fragments are never consumed before chapter 4. At E45 Archibald reads the dossier and hands it
  back: it stays in the inventory until the end of the game.
- E39, E40 and E41 give information only: the briefcase opens with 742 and the clock fires at twenty to four
  even if they did not happen.

### Chapter 4: La chambre des trois gardiens (E46 to E51, about 55 minutes)

Starts at E45, the night before Pognon's presentation. The hardest chapter: nothing new is explained. Every lock
asks for something learnt in an earlier chapter, the clues are in the notebook, and objects of chapters 1 to 3
turn out to be the keys of the ending. Four parts: the night in town, the small labyrinth under the lake, the
three guardians and the escape through the crypt under the church.

| Id | Event | Needs | Result |
|---|---|---|---|
| E46 | Put two batteries in the torch: one from the golden megaphone (stadium), one from the alarm clock at Nico's (home) | megaphone, torch, alarm clock | The lit torch (the megaphone stays, mute) |
| — | Ask Bernard, who guards Pognon's car in front of the Xéraco, about the padlock; give the key to the padlock of the lavoir passage | E45 | The chain falls: the passage can be entered (flag `lavoir_open`) |
| E47 | Turn the three valves of the gallery in the right order: chessboard, star, tower | E46, passage open | The water of the passage goes down: the junction can be reached |
| — | At the junction, lay the full plan of 1850 and the compass on the wind rose (either order) | plan, compass | The north-east tunnel (the right one) is marked (flag `oriented`) |
| — | At the rubble, pull the high stones down with the long rake | long rake | The way to the door of the guardians is clear (flag `rubble_clear`) |
| E48 | Put the three fragments in their sockets | the three fragments | The three rings can be turned |
| E49 | Set the three rings: the bells (large, small, medium), the chess piece (the knight), the hour (twenty to four) | E48 | The door opens |
| E50 | Stand Monsieur Balai's bucket of soapy water on the pedestal in place of the copper bucket | bucket of soapy water | Nico holds the copper bucket, engraved « Seau de Bruguières », for a second: CUT08, in which Pognon takes it and shuts the door of the guardians. The copper bucket never enters the inventory |
| — | Use the magnifying glass on the inscription at the base of the pedestal | E50 | A lead tube hidden in the base: the old deed that gives the spring, the lake and its shores to all the inhabitants, for ever; CUT09; the petition sheet; the gate behind the spring opens on the crypt (flag `deedFound`) |
| E51 | In the crypt, pull the bell ropes small, medium, large (sol, mi, do: the start of the tune of the score) | deed found | M. Bémol opens the trapdoor of the church: CUT11; end of chapter 4 |

Rules:

- The gallery is dark: without the lit torch, the passage of the lavoir answers a refusal line. The torch
  without batteries and the megaphone alone answer their own lines. Clues: the look line of the torch says it
  takes two big round batteries; the megaphone holds only one; the alarm clock at home runs on the same battery.
  Either battery goes in first (the half-loaded torch says one is missing); the alarm clock, once empty, says so.
- The passage of the lavoir has a new chain and padlock « Chantier Pognon » put there tonight
  (`line.padlockLavoir`, clue `padlock`). Bernard is no longer at the stadium: from E45 he guards Pognon's car
  in front of the Xéraco, and his topic « padlock » gives the key once.
- Junction: the two other tunnels answer that Nico would get lost (before orientation) or that it is not the
  right one (after). The plan of 1850 (chapter 1) shows the chamber to the north-east of the lavoir; the compass
  (chapter 1) gives the north. Both clues are kept in the Indices tab.
- Rubble: the look line says the stones that hold the heap are too high for the hands (clue `rubbleHigh`); the
  long rake (chapter 3) reaches them.
- Valves: two sentences give the order. « La tour ferme toujours la marche. » is engraved at the entrance;
  « L'étoile suit toujours le damier. » is worn on the far wall and can only be read with the magnifying glass.
  E47 fires when three turns in a row are chessboard, star, tower. A third turn that does not complete the
  order makes the water rise: Nico is back at the entrance of the gallery, with a funny line, the count of
  turns starts again from zero and nothing is lost.
- Sockets: each socket carries the worn outline of its symbol. A fragment offered to the wrong socket is
  refused and stays in the inventory.
- Rings: each ring keeps its setting when the view is left. The setting of the first is the last three bells
  touched, among three bells of three sizes; the second turns between the six chess pieces; the third is a
  small clock with two hands, as at Les Bruyères. E49 fires
  when the three are right and the fragments are in place. Nothing in the chamber repeats the answers: they are
  the bell order of chapter 1, the piece that « connaît le chemin » of chapter 2 and the hour of chapter 3, all
  kept in the Indices tab as the raw clues seen.
- Pedestal: taking the copper bucket makes the gate of the spring start to close; Nico puts the bucket back at
  once, with a line that says the pedestal feels the weight, and nothing changes. Since E16 the bucket of
  Monsieur Balai is full of soapy water and can no longer be emptied: it is the right weight. Any other object
  offered to the pedestal is refused as too light. The bucket of Monsieur Balai is the one whose look line said
  `line.bucket` in chapter 1.
- After E50 Archibald and Zoé stand in the chamber: Archibald's topic repeats his hint (search the base), Zoé's
  says Pognon left with his bucket. After the deed, Archibald points to the draught behind the gate and Zoé
  remembers M. Bémol's tune (clue `bemolMelody`).
- Crypt: the hole in the vault shows the three bells of the church, small, medium and large, and their notes
  (clue `bellNotes`). Each rope rings its bell; E51 fires when the last three pulled are small, medium, large;
  earlier pulls do not matter and a wrong pull changes nothing.
- The whole town stays open during chapter 4 until E50 (the megaphone is at the stadium, the alarm clock at
  home), and again from E51. The model of the Pognon Palace leaves the backroom at E51 (it is in the hall).

### Epilogue: Le dernier coup de Pognon (E52 to E55, about 15 minutes)

Starts at E51. A farewell tour of the town, then the confrontation. Easy on purpose.

| Id | Event | Needs | Result |
|---|---|---|---|
| E52 | Collect five signatures on the petition | petition | The petition is complete |
| E53 | In the hall, answer Pognon's first claim (« Ce terrain est parfait pour construire. ») with the dossier | dossier | The survey: without its spring the lake would empty |
| E54 | Answer his second claim (« Le parc n'appartient à personne. ») with the deed | E53, deed | The deed is read to the hall |
| E55 | Answer his third claim (« Les habitants en rêvent ! ») with the complete petition | E54, E52 | CUT10; end of the game |

Rules:

- Eight characters can sign, each through a dialogue topic available from E51: the baker, Monsieur Bémol,
  Monsieur Balai, Gérard, Loulou, Madame Sifflet, Maître Tatami and Monsieur Gazon. Each signs once, with a line
  of his or her own. E52 fires at the fifth signature; the others can still sign.
- Madame Tampon, away since E07, is back at her desk from E51. She does not sign: she stamps. The complete
  petition (E52) given to her gets the stamp of the town hall (`line.stamp.*`: the real « sceau » of Bruguières);
  before E52 she answers that five signatures are the rule; once stamped, that one stamp is enough. Pognon
  refuses a complete petition that is not stamped (`line.petitionUnstamped`): E55 needs the stamp.
- The main doors of `xeraco` open at E51. In the hall Pognon states one claim at a time. An object that does
  not answer the current claim gets a line of Pognon and stays in the inventory; the petition with fewer than
  five signatures answers that signatures are missing.
- After E55, the last screen returns to the home screen. The story is over once that screen is closed: no
  « Continuer », no « Recommencer l'aventure » in the settings, and « Nouvelle partie » starts without a question. If
  the app is closed before « Fin » is pressed, « Continuer » shows the last screen again.

## Look, sound and feel

- Landscape only. Pixel art with a warm, sunny palette (stone, water green, sky blue); Pognon and everything of
  his in loud gold and purple.
- Retro pixel font drawn by the UI, with all French accents.
- Sound effects only, no music: steps, item taken, door, drawer, piano notes (seven pitches), bells (three
  pitches), padlock, water, success jingle of under 2 seconds. From chapter 2: a chess piece put down, the
  shutter of the camera, a whistle, a ball on the rim, a valve, the murmur of the hall. Sound can be switched
  off in the settings.
- No haptics. No spoken audio. No image contains text: all text is drawn by the UI.

## Telemetry events

Only events listed here may be sent (after consent). Params: numbers, booleans or short enums. No identifiers.

| Event | When | Params | Feeds KPI |
|---|---|---|---|
| game_start | a new game starts | - | Chapter funnel |
| tutorial_complete | E05 | play_s | Tutorial completion |
| puzzle_solved | each event E01 to E55 | puzzle (enum e01 … e55), chapter (1 to 5; 5 is the epilogue), play_s, since_prev_s | Blocking puzzles, Chapter funnel |
| chapter_complete | E20, E34, E45, E51, E55 | chapter (1 to 5), play_s, chapter_s | Chapter funnel, Play time per chapter |

`play_s` is the play time since the start of the game, in seconds; `since_prev_s` is the play time since the
previous solved event; `chapter_s` is the play time of the chapter alone (since the previous chapter end).
An event is sent at most once, when it happens. E13, E31, E39, E40 and E41 give information only and are needed
by no later event: a player may finish without them.

## KPIs

Business and technical indicators followed in Firebase (free Spark plan). Details and console paths in `docs/KPIS.md`.

| KPI | Type | Target | Source |
|---|---|---|---|
| Chapter funnel (game_start -> tutorial -> chapters 1 to 5) | business | >= 60% finish the tutorial, >= 40% finish chapter 1, >= 20% finish the game | `chapter_complete` by `chapter` / `game_start` |
| Play time per chapter | business | medians: chapter 1: 30 to 60 min; chapter 2: 40 to 75 min; chapter 3: 40 to 75 min; chapter 4: 40 to 75 min; epilogue: 10 to 20 min | `chapter_complete.chapter_s` |
| Blocking puzzles | business | no puzzle loses more than 20% of the players who reached it (reached = `puzzle_solved` sent for every event it needs; the information events E13, E31, E39, E40 and E41 are excluded); median `since_prev_s` < 10 min | `puzzle_solved` by `puzzle` |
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
  lavoir, the media library, the music school, the school Les 4 Saisons, the church, the leisure park and its
  lake, Square Bellevue, the sports complex, the school Les Bruyères, the Xéraco village hall); shops and the
  kiosk are generic; no real person, shop sign, club name or trademark appears.
- Every state reachable by playing can still reach the end of the game (proved by a solver in the tests).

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
  « Continuer » resumes in the saved place with the same inventory; given a finished story (last screen closed),
  then Home shows « Nouvelle partie » and no « Continuer », and a new game starts without a confirmation.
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
- AC-24 [unit] Given the events done, then the unlocked pins are exactly: `street` at start, plus `centre`,
  `lavoir`, `mediaOut`, `music`, `school` and `church` from E05, plus `park` and `bellevue` from E20, plus
  `stadium`, `bruyeres` and `xeraco` from E34; the Map button is hidden before E05.
- AC-25 [e2e] Given the map, when the player taps an unlocked pin twice, then Nico is in that place.
- AC-26 [unit] Given the state, then the Objectifs tab lists the open objectives and strikes through the done
  ones; the Indices tab lists exactly the clues already seen.
- AC-27 [unit] No notebook text contains a puzzle solution: the codes 5316 and 21 and the bell order appear in no
  objective, and in the Indices tab only as the raw clues seen in the game.
- AC-28 [unit] For every event E01 to E20, each piece of information it needs (stamp, card, note names, poster
  numbers, bell marks, sentences, the lost key) is given by a hotspot, item or dialogue reachable before it, and
  every item an event needs is named or shown by a line, hotspot or dialogue topic reachable before it (for E06
  and E07: the topics of Madame Tampon and the baker).

Tutorial

- AC-29 [unit] E01: taking the envelope then a long press on it in the inventory gives the photo and the letter
  and removes the envelope.
- AC-30 [unit] E02 to E04: hanger + magnet give the magnet hook; the hook under the wardrobe gives the chest key
  and stays in the inventory; the key opens the chest and gives the magnifying glass and the compass. Each step
  fails without its needs and changes nothing: the hanger alone or the magnet alone under the wardrobe answers its
  own hint line, any other wrong use or combination a generic line. Combining hanger and magnet before Nico has
  looked under the wardrobe answers `line.hookVague`, which does not name the wardrobe; after that look, the
  line that names it.
- AC-31 [unit] E05: the magnifying glass on the photo reveals the stamp B-12, shows the Map button and unlocks the
  six other pins.

The open town

- AC-32 [unit] E06 and E07: the coin given to the baker gives the chouquettes; the chouquettes given to Madame
  Tampon open the archives door. Before E07 the archives door answers a refusal line. The stepladder offered to
  Bernard is refused with his own line and nothing changes.
- AC-33 [unit] E08 and E09: without the stepladder the drawers 13 to 24 answer the too-high line and give
  nothing; the stepladder used on the cabinet stays there; then drawer 21 gives the old plan once; drawer 12 shows
  Archibald's card with or without the stepladder; the 22 other drawers give nothing.
- AC-34 [unit] E10: the compass on the old plan orients it, adds its clue and plays CUT03, without any chapter
  end; without the compass or the plan it does nothing.
- AC-35 [e2e] Given a new game, when the scripted walkthrough has passed the tutorial, then the map shows the
  seven pins.
- AC-36 [unit] E11: the brush, dry, wet or soapy, on the mossy stone shows the upper line and adds the reader
  card.
- AC-37 [unit] E12: before the reader card, Archibald only snores; the reader card wakes him and adds the clue of
  the four places. The four sheets can be collected before E12.
- AC-38 [unit] E13: the two halves combine into the score; with the score in the inventory, the event fires when
  the last four keys played are sol, mi, do, la, and for no other sequence; with a half only, or nothing, playing
  changes nothing.
- AC-39 [unit] E14: the padlock opens with 5316 only, as soon as the music school is open, and gives Note 2.
- AC-40 [unit] E15: empty oil can + valve oil give the filled oil can; on the sluice wheel it shows the lower line
  and makes Note 1 takeable; before, the wheel answers that it is stuck, the bottle alone and the empty can alone
  answer their own refusal lines and nothing is consumed.
- AC-41 [unit] E16: the bucket on the basin or on the fountain gives the full bucket; full bucket + soap give the
  soapy water; soapy water + brush make the brush soapy (same item, bucket kept); the soapy brush on the posters
  reveals the drawing and gives Note 3; the dry brush and the brush wet with plain water answer their refusal
  lines.
- AC-42 [unit] E17 and E18: hook + string give the magnet line; the hook alone and the string alone on the
  fountain answer their refusal lines; the magnet line on the fountain gives the old key; the old key opens the
  belfry; any rope pull frees Note 4; the tower fragment is given once, when the last three pulls are large, small,
  medium (large, large, small, medium works; small, large, medium does not); each rope has a handle outline and a
  look line naming its bell.
- AC-43 [unit] E19 and E20: with fewer than four notes, combining a note with the old plan answers
  `line.notesMissing`; with the four but before E10, `line.planNotOriented`; nothing is consumed. With the four
  and E10 it consumes them and the old plan and gives the complete plan; given to Archibald with the fragment it
  plays CUT04 and completes the act; without the fragment, or the fragment without the complete plan, Archibald
  answers the matching line and nothing is consumed.
- AC-44 [unit] After E05, the leads (E06 to E10, E11 and E12, E13, E14, E15, E16, E17 and E18) can be followed in
  every order allowed by their needs, and each such order reaches E20.
- AC-45 [unit] A solver over the player's actions proves that from every reachable state the end of the game
  (E55) is reachable.
- AC-46 [e2e] Given a new game, when the scripted walkthrough is played to its end (E55), then each chapter end
  screen was shown with its « À suivre » card and the play time of its chapter, the last screen (the ending
  animation) shows the thanks and the total play time, its button « Fin » returns to the home screen, which shows
  « Nouvelle partie » and no « Continuer ».
- AC-56 [unit] The six decoys (flower pot, flyer, stale baguette, ink pad, chess pawn, tuning fork) can be taken,
  each has a look line and one dedicated gag line, no rule that changes the state uses them and the scripted
  solution never takes them.
- AC-57 [unit] At least 30 different items exist and at least 20 hotspots give an item; right after E05 the
  notebook shows at least 5 open objectives at the same time.
- AC-47 [unit] In English, the note names said by Nico and the poster use the letters C to B, the key stickers are
  the same stave drawings as in French, and the padlock code is still 5316.

Chapters 2 to 4 and the epilogue (0.2.0)

- AC-58 [unit] A save written by version 0.1.0 is read by 0.2.0 without loss: saved after E20 it continues with
  `park` and `bellevue` unlocked and the objectives of chapter 2 open; saved before E20 it continues unchanged.
- AC-59 [unit] The chess rules: for every piece the legal moves and captures are right, a move that leaves the
  own king in check is not legal, and check and checkmate are detected. Problem 1 has at least 24 pieces and
  exactly one mating move; problem 2 has no mate in one and exactly one first move that forces mate in two;
  problem 3 has no mate in one or two and exactly one first move that forces mate in three, then exactly one
  second move; the replies played are legal and fixed in the data; the three mates are given by three different
  pieces; with Gérard's extra rook added to the first reply of problem 3, no mate in two is left.
- AC-60 [unit] Every square of the chessboard and of the carved stone is at least 44x44 dp on a 360 dp-high
  screen (the board takes the full height, its coordinates drawn inside the edge squares), and the squares a
  touched piece may go to carry a mark that does not depend on colour.
- AC-61 [unit] E21 to E23: the first entry in `park` plays CUT05, once; the bench of `chess` gives no seeds; the baker gives the
  bag of seeds once, from E20 and only once Gérard has answered his topic about the birds (before, she has no such topic); without the seeds the duck keeps the queen; the seeds free the nest for good; the queen given to Gérard, or put on the chess table, opens problem 1; the mating move of
  problems 1 and 2 fires E22 and E23, any other move sets the position again and changes nothing else.
- AC-62 [unit] E24 and E25: the round pebbles of the shore are refused with the clue of the flat stone; the
  flat stone of `lavoir` (in place from the start of the game) sends Niveau away (he cannot be talked to) and makes the report
  takeable; he is back once the report is taken; the report given to Zoé gives
  the camera and its clue.
- AC-63 [unit] E26 to E28: between E23 and E27 the position set is the honest one, the rook comes with Black's
  reply to the key and the problem cannot be won; the camera on the table gives the photo of the honest
  position only between E23 and E27; the photo given to Gérard stops the rook; the mate in three fires E28, gives
  the third piece of the old photo and frees the board.
- AC-64 [unit] E29 and E30: the rake (`church`) is shown from E20 only, the ribbon (`mairie`) is in place from the start of the game, and the
  survey stakes give no ribbon; rake, ribbon and pole give the long rake in any order of combination; the rake
  alone, the pole alone and rake with pole without ribbon answer their refusal lines; the long rake on the lamp
  post gives the keys and stays in the inventory; the keys given to Loulou open the kiosk. Niveau's coffee
  topic appears at E29; before E24 and the report taken he answers that his measurements are not finished and
  stays; after, he leaves for good and the pedal boat is open. His two exits have two different reasons, both
  told by his dialogue from the start (second-exit rule).
- AC-65 [unit] E31 and E32: the map board of `park` gives no piece but the clue of the archives, where the
  piece is shown from E20; two pieces give a partial photo, the third the whole photo; the hut's piece is
  reached with the rake, the rake tied with the ribbon or the long rake, and not with the pole alone; E32 fires
  when rook, knight, bishop and queen stand on h1, f3, c4 and d8 and for no other placing, from E28 on, with or
  without the photo.
- AC-66 [unit] E33 and E34: before the brass pawn the stone answers a refusal line; then every knight's path
  from a1 that ends on c3 fires E34, and a press that is not a knight move releases every square. E34 gives the
  chessboard fragment, plays CUT06, ends chapter 2 and unlocks `stadium`, `bruyeres` and `xeraco`.
- AC-67 [unit] E35: empty thermos, hot water and lime blossom give the tea; each incomplete version is refused
  by Bernard with its own line; the tea gives the badge and the clue of the code's order.
- AC-68 [unit] E36 and E37: the colander of `home` (in place from the start of the game) on the sandpit gives the whistle; the
  whistle gives the key of the electrical cabinet, which is empty and gives the clue of M. Bémol; M. Bémol gives
  a fuse once, only after the cabinet is open; the fuse in the box of the stadium lights the scoreboard, powers the
  microphone and gives the minute hand. Before E37 the scoreboard and the microphone answer that there is no
  power.
- AC-69 [unit] E38 and E39: the ball cart of the gym gives no ball; M. Balai gives one ball once, from E34; a
  ball thrown from the square mark drops the key, from the two other marks it
  comes back with a refusal line; the key opens the trophy cabinet; the soapy brush on the sticker shows the
  engraving, a dry or wet brush is refused.
- AC-70 [unit] E40: the diploma is shown when the last six belts touched are in the order of the grades, and
  for no other order.
- AC-71 [unit] E41 and E42: the camera on the display window gives the photo of the register page; without the
  minute hand the clock answers that a hand is missing; with it, the fragment is given once, when the hands show
  twenty to four, and for no other setting.
- AC-72 [unit] E43 to E45: the microphone sends Pognon away only once the power is back; the stage door needs
  the badge and Pognon gone; the briefcase opens with 742 only; the dossier given to Archibald with the three
  fragments plays CUT07, gives the torch and ends chapter 3, and the dossier stays in the inventory; without
  the star fragment he asks for it and nothing is consumed.
- AC-73 [unit] E46 and E47: the torch needs two batteries, one from the megaphone and one from the alarm clock at
  home, in either order (the first gives the half-loaded torch, the second the lit torch; the megaphone is kept,
  the empty megaphone and the empty alarm clock answer their own lines); without the lit torch the passage is
  refused; with it, the padlock of the passage is refused until Bernard's key (his topic in front of the Xéraco
  from E45) is used on it; the valves fire E47 when three turns in a row are chessboard, star, tower; any other
  third turn sends Nico back to the entrance of the gallery, starts the count again and changes nothing else
  (star, chessboard, star, tower does not fire: the failed third turn cleared the sequence).
- AC-74 [unit] E48 and E49: a fragment is accepted by its own socket only; the rings cannot be turned before
  E48; each ring keeps its setting when the view is left; E49 fires when the last three bells touched are
  large, small, medium, the second ring shows the knight and the third twenty to four, and for no other setting.
- AC-75 [unit] E50 and E51: taking the copper bucket changes nothing; any object other than the bucket of soapy
  water is refused by the pedestal; the bucket of soapy water is left on it and CUT08 plays, the copper bucket
  never entering the inventory; then the magnifying glass on the base gives the deed, plays CUT09, gives the
  petition and opens the gate to the crypt; chapter 4 ends at E51 (AC-88).
- AC-76 [unit] E52 to E55: each of the eight characters signs once; E52 fires at the fifth signature; in the
  hall the dossier, the deed and the complete, stamped petition (AC-92) answer the three claims in that order; any other object,
  and the petition with fewer than five signatures, is refused with a line and kept; E55 plays CUT10 and ends
  the game.
- AC-77 [unit] The eight decoys of chapters 2 and 3 follow the rules of AC-56. The lime blossom and the
  megaphone are not decoys: the scripted solution uses them.
- AC-78 [unit] In each chapter the leads can be followed in every order allowed by their needs, and each such
  order reaches the end of the chapter (in chapter 4: the two batteries and the padlock key in any order).
- AC-79 [unit] For every event E21 to E55, each piece of information it needs and each item it needs is given,
  named or shown by a hotspot, item, document or dialogue topic reachable before it.
- AC-80 [unit] No notebook text contains a solution of chapters 2 to 4: the code 742, the hour, the squares of
  the four pieces, the knight's path, the order of the belts and of the valves and the settings of the rings
  appear in no objective, and in the Indices tab only as the raw clues seen in the game.
- AC-81 [unit] `chapter_complete` is sent once at E20, E34, E45, E51 and E55 with chapters 1 to 5, its `play_s`
  and the `chapter_s` of that chapter alone; each event E21 to E55 sends `puzzle_solved` at most once, when it
  happens, with its chapter. The chapter end screen shows the time of the chapter, the end screen the total.
- AC-82 [unit] Both languages have every text of chapters 2 to 4 and of the epilogue; in English the final
  joke is about a seal and a pail, the bucket is engraved « The Pail of Bruguières », and every code, hour and
  order is the same as in French.
- AC-83 [manual] A player who finished chapter 1 finishes chapters 2, 3 and 4 and the epilogue, finds each
  chapter harder than the one before, and enjoys it.
- AC-84 [unit] Chapters 2 and 3 send the player back to the town of chapter 1: the seeds (`bakery`), the flat
  stone (`lavoir`), the rake (`church`), the ribbon (`mairie`), a piece of the old photo (`archives`), the pole
  and the ball (`school`), the colander (`home`) and the fuse (`music`) come from places of chapter 1, none of
  them is in the place where it is used, and none is shown or given before its chapter, except the colander, the
  ribbon and the flat stone, which are in place and can be taken from the start of the game.
- AC-85 [unit] One day per chapter: chapter 1 is the first day, chapter 2 « le lendemain matin », chapter 3 « le
  surlendemain », chapter 4 the night that follows, the epilogue the next evening. CUT01 says Pognon presents his
  project in three days at the village hall; each chapter end (1 to 4) shows its day line (`chapter.N.day`) with
  the days left, in both languages. The billboard of `centre` counts the days: its look line and picture change at
  E20 (orange band, « dans deux jours ») and at E34 (red band, « demain soir »). Each object that appears with its
  chapter has a look line that says why it is there now: the rake (leaves raked this morning, a heap of leaves by
  the church from E20 on), the photo piece (Archibald's note, found last night). The colander, the ribbon and the flat stone,
  there from the start, have look lines with no time word.
- AC-86 [unit] Junction and rubble: the right tunnel is closed until the plan and the compass are both laid on the
  wind rose, in either order; the left and middle tunnels never lead anywhere and answer a line; the passage of
  the rubble is closed until the long rake is used on the stones; each step changes the picture of its place.
- AC-87 [unit] From E50 the door of the chamber is shut, for good, and until E51 travel by the map, from the
  chamber or the crypt, answers `line.trapped`; Archibald and Zoé are shown in the chamber from E50 until E51, each with a dialogue
  topic (Archibald repeats the hint before the deed); the gate of the chamber opens on the crypt only once the
  deed is found.
- AC-88 [unit] In the crypt, E51 fires only when the last three ropes pulled are small, medium, large; it frees
  the map again, plays CUT11, ends chapter 4 and opens the trapdoor to the church; no other order fires it.
- AC-89 [unit] The model of the Pognon Palace is shown in the backroom until E51 and no longer after.
- AC-90 [unit] Fixes of the replay of 2026-12-24/25: the thermos given to Loulou fills it with hot water from E29,
  like the kiosk, and Gérard's topic says Loulou has hot water; the look line of the camera names its flash;
  Bernard's topic about the code says the rule (the goals of the stadium match, the baskets of the cup won, the
  days for the black belt, in that order) and the wrong code reminds « le stade, le gymnase, le dojo »; the
  pedestal line after taking the copper bucket no longer suggests a full bucket.
- AC-91 [unit] The night of chapter 4 lasts from E45 to E51. During it every town scene, outside and inside, is
  drawn by night (a starry sky, dimmed colours; the underground places keep their own gloom), the characters who
  are at their post by day are not shown (the baker, M. Bémol, M. Balai, Loulou, Gérard, Zoé at the lake,
  M. Gazon, Mme Sifflet, Maître Tatami; Bernard in front of the Xéraco and Archibald at the media library are up),
  and the doors of the bakery, the town hall, the gym and the dojo answer a closed-for-the-night line. Nico's home
  stays open. At E51 the day, the characters and the doors are back.
- AC-92 [unit] Madame Tampon is at her desk before E07, away from E07 to E51, back from E51. The petition given to
  her is refused before E52, stamped once at E52 (it stays in the inventory, its look line changes, objective
  `stamp`) and refused with a line after; in the hall the complete petition without the stamp is refused by Pognon
  and kept; with the stamp it fires E55.
- AC-93 [unit] The threads of the story, in both languages: the answer to the first claim says the ground is a
  sponge and the car park would sink; in CUT08 Pognon thanks Nico for opening the door, then tears a fragment out
  of it as he leaves, and the door of the guardians stays shut for good, also from the guardians' side; in CUT09
  the last keeper named on the deed is Nico's grandfather; in CUT10 the hall laughs because « Seau » is read aloud
  on the bucket Pognon holds up, Madame Tampon names the only real seal, Zoé says who she is and Monsieur Niveau
  has his last word; Archibald's topic « keepers » (from E20) tells who the three guardians were, in 1850.
- AC-94 [unit] A new day starts at home: when the chapter screen of chapter 1 and of chapter 2 is closed (a night
  has passed), Nico is in `home`, whatever the place where the chapter ended; the cutscene and the chapter screen
  themselves play where the chapter ended; flags, inventory and map are unchanged. After chapter 3 (the same
  night) and chapter 4 he stays where he is.
- AC-95 [unit] The last screen (after E55) is the ending animation: the pedalo and the ducks swim across the
  whole lake picture, over the water, cut at its edges; the thanks and the total play time are on the screen; the button « Fin »
  (« The end » in English) is not there before 7 s, is there after, and a tap anywhere shows it at once; the pause
  button is hidden meanwhile.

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
- AC-53 [manual] A person who does not know the game finishes the act in 30 to 60 minutes, with at most two
  hints from outside, and enjoys it. (Amended 2026-12-20 after the phone test: the act is the entry level; the
  target was 45 to 90 minutes without help.)

## Player copy

Key player-facing strings, exact text in every language (French tone: tu). The full dialogue lines live in the
content files under the same rule (every key in both languages). Final app name: « Secret du Lac » in French and
in English. No image with text and no spoken audio. French typography: in the app's dictionaries and content
files, no-break spaces stand before `: ; ! ?` and inside « » (the table below shows normal spaces for readability). The final pun of chapter 4 (« Sceau » / « Seau ») only works in
French: the English version has its own joke on the same idea (a seal that turns out to be a pail, because of
the dreadful handwriting of the clerk who copied the archives).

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
| chapter.time | Temps de jeu : {time} | Play time: {time} |
| chapter.toBeContinued | À suivre… | To be continued… |
| chapter.1.next | La suite t'attend au parc de loisirs : rendez-vous à la table d'échecs. | The story goes on at the leisure park: see you at the chess table. |
| chapter.2.next | La suite t'attend au complexe sportif. | The story goes on at the sports complex. |
| chapter.3.next | La suite t'attend au lavoir, là où tout a commencé. | The story goes on at the lavoir, where it all began. |
| chapter.4.next | Il reste une chose à faire : arrêter Pognon à la salle des fêtes. | One thing is left to do: stop Pognon at the village hall. |
| chapter.1.day | Le lendemain matin. Pognon présente son projet dans deux jours, à la salle des fêtes. | The next morning. Pognon presents his project in two days, at the village hall. |
| chapter.2.day | Le surlendemain. Plus qu'une journée avant la présentation de Pognon. | The day after. One day left before Pognon presents his project. |
| chapter.3.day | La nuit même. Demain soir, Pognon présente son projet. | That same night. Tomorrow evening, Pognon presents his project. |
| chapter.4.day | Le lendemain soir, à la salle des fêtes. | The next evening, at the village hall. |
| chapter.2.title | Chapitre 2 : Le secret du lac | Chapter 2: The secret of the lake |
| chapter.3.title | Chapitre 3 : Dans les coulisses du Pognon Palace | Chapter 3: Behind the scenes of the Pognon Palace |
| chapter.4.title | Chapitre 4 : La chambre des trois gardiens | Chapter 4: The chamber of the three guardians |
| goal.light | Trouver de quoi éclairer la galerie sous le lavoir | Find something to light the gallery under the lavoir |
| goal.enter | Passer le cadenas du lavoir | Get past the padlock of the lavoir |
| line.padlockLavoir | Une chaîne et un cadenas tout neufs barrent le passage : « Chantier Pognon – Défense d'entrer ». Posés ce soir. Quelqu'un de chez Pognon doit avoir la clé. | A brand new chain and padlock bar the passage: "Pognon works - Keep out". Put there tonight. Someone working for Pognon must have the key. |
| dlg.bernard.padlock.a1 | Le patron a fait cadenasser le lavoir ce soir. Il a peur qu'on lui pique son trésor. Et moi, je garde sa voiture toute la nuit. | The boss had the lavoir padlocked tonight. He is afraid someone will pinch his treasure. And I get to guard his car all night. |
| line.tunnelsLost | Trois tunnels, tous pareils dans le noir. Sans savoir lequel prendre, je vais me perdre. Il me faudrait une carte… et le nord. | Three tunnels, all alike in the dark. Without knowing which one to take, I will get lost. I would need a map… and north. |
| line.oriented | Nord-est : le tunnel de droite ! Je marque son entrée d'une croix, avec un caillou. | North-east: the right tunnel! I mark its entrance with a cross, scratched with a pebble. |
| goal.way | Trouver le chemin de la chambre des gardiens | Find the way to the chamber of the guardians |
| line.trapped | Pognon a refermé la porte des gardiens derrière lui. Avant de penser à la ville, il faut trouver une sortie. | Pognon shut the door of the guardians behind him. Before thinking about the town, I have to find a way out. |
| cut08.archibald2 | Un seau… Non, attendez. Les anciens n'auraient pas caché un simple seau. Fouillez un peu plus là-bas. | A pail… No, wait. The ancients would not have hidden a mere pail. Search a little further over there. |
| cut09.5 | Et maintenant, il faut sortir d'ici : Pognon a refermé la porte. Vous sentez ce courant d'air, derrière la grille de la source ? | And now we have to get out of here: Pognon shut the door. Can you feel that draught, behind the grille of the spring? |
| goal.out | Sortir de sous la ville | Get out from under the town |
| cut11.2 | Sol, mi, do… Je savais bien que c'était le début de cet air ! Qu'est-ce que vous fabriquez sous l'église, à cette heure-ci ? | G, E, C… I knew it was the beginning of that tune! What on earth are you doing under the church at this hour? |
| bernard.code | Trois chiffres. Il s'en vante tout le temps : les buts du match du stade, les paniers d'avance de sa coupe et les jours qu'il lui a fallu pour sa ceinture noire. Dans cet ordre. | Three digits. He brags about them all the time: the goals of the stadium match, the baskets ahead in his cup and the days it took him to get his black belt. In that order. |
| line.briefcaseWrong | La serrure ne bouge pas. Trois chiffres : le stade, le gymnase, le dojo. | The lock does not budge. Three digits: the stadium, the gym, the dojo. |
| chapter.5.title | Épilogue : Le dernier coup de Pognon | Epilogue: Pognon's last move |
| end.title | Fin | The end |
| end.total | Temps de jeu total : {time} | Total play time: {time} |
| end.thanks | Merci d'avoir joué ! Le lac de Bruguières te dit merci. | Thank you for playing! The lake of Bruguières thanks you. |
| place.park | Parc de loisirs | Leisure park |
| place.chess | La table d'échecs | The chess table |
| place.lake | Le lac | The lake |
| place.island | L'île du lac | The island of the lake |
| place.bellevue | Square Bellevue | Square Bellevue |
| place.stadium | Complexe sportif | Sports complex |
| place.gym | Le gymnase | The gym |
| place.dojo | Le dojo | The dojo |
| place.bruyeres | École Les Bruyères | Les Bruyères school |
| place.xeraco | Salle des fêtes Xéraco | Xéraco village hall |
| place.backroom | La loge | The dressing room |
| place.gallery | La galerie | The gallery |
| place.guardians | La porte des trois gardiens | The door of the three guardians |
| place.chamber | La chambre des trois gardiens | The chamber of the three guardians |
| place.hall | Dans la salle des fêtes | Inside the village hall |
| line.hookVague | Un crochet aimanté. Ça finira bien par attraper quelque chose. | A magnet hook. It is bound to catch something sooner or later. |
| chess.note | Le deuxième gardien dort sur l'île. Le cavalier connaît le chemin, de la tour jusqu'à l'étoile. | The second guardian sleeps on the island. The knight knows the way, from the tower to the star. |
| island.sentence | Le troisième attend son heure là où fleurissent les bruyères. | The third one bides its time where the heather blooms. |
| register.line | La cloche de la nouvelle école sonna pour la première fois à quatre heures moins vingt. | The bell of the new school rang for the first time at twenty to four. |
| bernard.code | Trois chiffres : ses trois victoires, dans l'ordre où il les a achetées. Le stade, le gymnase, le dojo. | Three digits: his three victories, in the order he bought them. The stadium, the gym, the dojo. |
| gallery.sentence.a | La tour ferme toujours la marche. | The tower always brings up the rear. |
| gallery.sentence.b | L'étoile suit toujours le damier. | The star always follows the chessboard. |
| chamber.bucket | Seau de Bruguières | The Pail of Bruguières |
| cut08.pognon | Un seau ?! J'ai remué ciel et terre pour un SEAU ? | A pail?! I moved heaven and earth for a PAIL? |
| cut08.archibald | Le copiste des archives avait une écriture épouvantable. Ce n'était pas « Sceau »… c'était « Seau ». | The clerk who copied the archives had dreadful handwriting. It never said "Seal"… it said "Pail". |
| deed.text | La source, le lac et ses rives appartiennent à tous les habitants de Bruguières, pour toujours. | The spring, the lake and its shores belong to all the people of Bruguières, for ever. |
| claim.1 | Ce terrain est parfait pour construire. | This land is perfect for building. |
| claim.2 | Le parc n'appartient à personne. | The park belongs to nobody. |
| claim.3 | Les habitants en rêvent ! | The inhabitants dream of it! |
| goal.gerard | Battre Gérard aux échecs | Beat Gérard at chess |
| goal.briefcase | Trouver le code de la mallette de Pognon | Find the code of Pognon's briefcase |
| goal.petition | Réunir cinq signatures pour sauver le lac | Collect five signatures to save the lake |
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

- A full chess game against the phone (only the three problems exist), a chess clock, promotion, castling.
- New chapters after the epilogue.
- Hint system, music, recorded voices, haptics.
- GPS, on-site play, any link with the player's real position.
- Accounts, ads, purchases, online leaderboard, cloud save, several save slots.
- iOS, tablets as a target (the game runs on them but is not tuned for them).
- Real inhabitants, real shop signs, the real history of Bruguières.

## Open questions

None
