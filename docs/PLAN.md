# Plan: Secret du Lac v0.1.0

Each task is small (one commit), references the acceptance criteria it serves, and names its proof.
Format: `- [x] T-01 Title (AC-01, AC-02) - proof: unit|e2e|device`. Check the box only when the proof passes.

## Tasks

Engine and rules (pure TypeScript, `src/game/`)

- [x] T-01 Foundations: Skia, audio and storage dependencies, landscape and fullscreen config, pixel pipeline (pixel arrays to images) and scene transform taken over from Mini Mansion (AC-15) - proof: unit
- [x] T-02 Data model and state: places, exits, hotspots, items, flags, inventory; verbs offered per hotspot; use, give and combine resolution; the 6 wrong lines in rotation (AC-16, AC-18) - proof: unit
- [x] T-03 Walkable areas and path walking at 60 logical px/s (AC-17) - proof: unit
- [x] T-04 Line timing, captions and cutscene queue with the one-second tap guard (AC-19) - proof: unit
- [x] T-05 Dialogue engine: topics driven by flags, heard topics, closing choice, no lost clue (AC-22, AC-23) - proof: unit
- [x] T-06 Town map: unlock order of the pins and hidden Map button before E05 (AC-24) - proof: unit
- [x] T-07 Chapter 1 data and events E01 to E10: envelope, magnet hook, chest, magnifying glass, exchange chain, archive drawers, compass (AC-29, AC-30, AC-31, AC-32, AC-33, AC-34) - proof: unit
- [x] T-08 Chapter 2 data and events E11 to E20: brush and bucket, reader card, piano, padlock, sluice, posters, belfry ropes, notes and plan, Archibald (AC-36, AC-37, AC-38, AC-39, AC-40, AC-41, AC-42, AC-43, AC-47) - proof: unit
- [x] T-09 Notebook: objectives per chapter, clues seen, no solution in the notebook, every clue and item reachable before its event (AC-26, AC-27, AC-28) - proof: unit
- [x] T-10 Exhaustive solver: no dead end, every allowed order of E13 to E18 reaches E20 (AC-44, AC-45) - proof: unit
- [x] T-11 Save: versioned autosave after every change, corrupted save, play time paused in background, unfinished cutscene replayed on resume (AC-11, AC-12, AC-13, AC-54) - proof: unit

Content and languages

- [x] T-12 French and English content (lines, dialogues, notebook, UI dictionaries): same keys, no empty text, French no-break spaces, only the allowed names, language detection and fallback (AC-02, AC-07, AC-49, AC-55) - proof: unit
- [x] T-13 Telemetry catalogue replaced by the PRD events; game telemetry sends `puzzle_solved` and `chapter_complete` once, nothing without consent (AC-05, AC-50) - proof: unit

Art and sound

- [x] T-14 Pixel art: palette, Nico's walk cycle, the 8 characters, the items; 13 scenes with their hotspot rectangles, exits and walkable areas, minimum hotspots and touch sizes (AC-20) - proof: unit
- [x] T-15 Sound effects synthesized into WAV files (steps, items, doors, 7 piano pitches, 3 bell pitches, jingle) and the sound setting (AC-52) - proof: unit

Screens (React Native)

- [x] T-16 Game screen: scene canvas, hotspots and exits, action menu, inventory bar with selection and long press, line banner, tutorial banners (AC-21) - proof: unit
- [x] T-17 Overlays: dialogue, town map, notebook, pause, document close views, archive cabinet, piano, padlock, bell ropes (AC-14, AC-25) - proof: unit
- [x] T-18 Consent, home with new game and continue, intro cards, chapter end, settings (language, sound, statistics, restart), about (AC-01, AC-03, AC-06, AC-09, AC-10, AC-48) - proof: unit

End-to-end and device

- [x] T-19 Maestro flows: consent and home, language, settings and about, new game and tutorial, pause and continue, full walkthrough of chapters 1 and 2 generated from the solver's solution (AC-01, AC-03, AC-06, AC-09, AC-10, AC-14, AC-15, AC-21, AC-25, AC-35, AC-46, AC-48) - proof: e2e
- [x] T-20 Device checks prepared for /verify-app and /release-apk: launcher name per language, telemetry delivery (deferred with Firebase), cold start and no crash, sound on the phone, first play by a newcomer (AC-04, AC-08, AC-51, AC-52, AC-53) - proof: device
- [x] T-21 Open town (PRD amendment of 2026-12-20): events, rules, items, hotspots, goals and dialogues of the single act, solver and scripted solution (AC-24, AC-28, AC-30, AC-31, AC-32, AC-33, AC-34, AC-36, AC-37, AC-38, AC-39, AC-40, AC-41, AC-42, AC-43, AC-44, AC-45, AC-56, AC-57) - proof: unit
- [x] T-22 Texts in French and English of the new objects, lines, clues and goals (AC-07, AC-27, AC-47, AC-49, AC-55) - proof: unit
- [x] T-23 Art of the new objects in the scenes, item icons, changed scene states (AC-20) - proof: unit
- [x] T-24 Screens and flows of the open town: cabinet numbered from the bottom, single end screen, save version, generated walkthrough (AC-26, AC-35, AC-46, AC-50, AC-54) - proof: e2e

Version 0.2.0: chapters 2 to 4 and the epilogue (PRD amendment approved on 2026-12-20)

- [x] T-25 Chess rules in pure TypeScript (moves, captures, check, checkmate) and the three problems with their proven properties, Gérard's extra rook included (AC-59) - proof: unit
- [x] T-26 Engine: chapters and chapter time, the five chapter ends, new actions (board, carved stone, belts, clock, valves, rings, hoop), save of 0.1.0 read as it is, vague line of the magnet hook (AC-30, AC-58, AC-81) - proof: unit
- [x] T-27 Chapter 2 data: places, hotspots, items, rules, dialogues, goals, clues, decoys, pins, scripted solution (AC-24, AC-61, AC-62, AC-63, AC-64, AC-65, AC-66, AC-77) - proof: unit
- [x] T-28 Chapter 3 data: places, hotspots, items, rules, dialogues, goals, clues, decoys, scripted solution (AC-67, AC-68, AC-69, AC-70, AC-71, AC-72) - proof: unit
- [x] T-29 Chapter 4 and epilogue data: gallery, door, chamber, hall, petition, confrontation, scripted solution (AC-73, AC-74, AC-75, AC-76) - proof: unit
- [x] T-30 Solver over the whole game, lead orders of each chapter, clue and item reachability of E21 to E55 (AC-45, AC-78, AC-79) - proof: unit
- [x] T-31 Texts in French and English of chapters 2 to 4 and the epilogue: lines, dialogues, goals, clues, documents, the seal and pail joke (AC-07, AC-49, AC-55, AC-80, AC-82) - proof: unit
- [x] T-32 Art: 15 new scenes, 7 new characters, item icons, documents, scene states, town map with twelve pins (AC-20) - proof: unit
- [x] T-33 Screens: chessboard (problems and placing), carved stone, belt rack, clock, briefcase lock, rings, chapter end with the chapter time, end of the game (AC-60) - proof: unit
- [x] T-34 Sound effects of chapters 2 to 4 (chess piece, shutter, whistle, ball, valve, hall) (AC-52) - proof: unit
- [x] T-35 Maestro walkthrough generated from the scripted solution up to the end of the game, twelve pins after the end (AC-35, AC-46) - proof: e2e
- [x] T-36 Phone test of chapters 2 to 4 and the epilogue by the user, prepared for /release-apk (AC-83) - proof: device
- [x] T-37 Chapter 2 objects from the town of chapter 1: seeds from the baker, flat stone at the lavoir, rake at the church, ribbon at the town hall, photo piece at the archives; new clues and dialogue topics (AC-61, AC-62, AC-64, AC-65, AC-84) - proof: unit
- [x] T-38 Chapter 3 objects away from their use: colander at Nico's, ball from M. Balai, fuse from M. Bémol (AC-68, AC-69, AC-84) - proof: unit
- [x] T-39 Phone test of the reworked chapters 2 and 3 by the user, prepared for /release-apk (AC-83) - proof: device
- [x] T-40 One day per chapter: day lines on the chapter ends and countdown in CUT01, billboard band of the centre by day, look lines and small scenery details giving the reason of each new object; the tin box no longer mentions seeds (AC-85) - proof: unit

## Notes

- Reuse from Mini Mansion (same stack, ADR 0001): pixel arrays to Skia images, scene transform, walker and
  geometry, WAV synthesis script, fullscreen plugin, save pattern, walkthrough flow generator. The rules of Mini
  Mansion are hard-coded for that house: the engine here is new and driven by data tables, so that chapters 3 to 5
  only add data.
- New compared with Mini Mansion: dialogues with choices, town map, sub-views (cabinet, piano, padlock, ropes).
- Scenes are drawn from imagination for now; they are redrawn when the user's photos arrive (not blocking).
- Firebase is deferred: AC-08 is marked DEFERRED at verification; the telemetry code is still tested with mocks.
- T-20 has no code of its own: it is checked off when the Maestro flows and unit tests it relies on exist; the
  device proofs themselves are produced by /verify-app and /release-apk.
- Risk: the size of the art (13 scenes). Keep scenes in per-place modules and decode per place.
- Risk: no hint system. T-09 (clue reachability) and T-10 (solver) are the guard.
- 0.2.0 risks: the size of the art (15 more scenes) and the length of the generated walkthrough on the emulator
  (more than an hour: raise `maestroTimeoutMin` in factory-app.json before /verify-app).
- [x] T-41 Fixes of the replay of 2026-12-24/25: thermos at Loulou's, Gérard's hint, camera flash, Bernard's code rule and the briefcase reminder, colander and ribbon there from the start, no hint on the pedestal (AC-84, AC-85, AC-90) - proof: unit
- [x] T-42 Night in town: the second battery in the alarm clock at home, Bernard in front of the Xéraco with the key of the new padlock of the lavoir passage (AC-73, AC-78) - proof: unit
- [x] T-43 Small labyrinth under the lake: junction (plan of 1850 and compass on the wind rose), rubble (long rake), scenes and pictures (AC-86) - proof: unit
- [x] T-44 Escape: the door shut by Pognon, Archibald and Zoé in the chamber, the deed opens the gate to the crypt, the bells small, medium, large call M. Bémol (CUT11), the model leaves the backroom (AC-75, AC-87, AC-88, AC-89) - proof: unit
- [x] T-45 Walkthrough flow regenerated with the new chapter 4 (AC-35, AC-46, AC-83) - proof: e2e
- [x] T-46 Three different chess problems: a mate in one on a full board, a mate in two, a mate in three with Gérard's rook; lines of several moves in the engine (AC-59, AC-63) - proof: unit
- [x] T-47 The night of chapter 4: night flag from E45 to E51, town scenes drawn by night, characters away, doors closed (AC-91) - proof: unit
- [x] T-48 Madame Tampon back at E51: she stamps the complete petition, needed for the third claim (AC-76, AC-92) - proof: unit
- [x] T-49 Threads of the story tied: the sponge, the torn fragment and the door shut for good, the pail read aloud, the keepers of 1850, Nico's grandfather, Zoé, Monsieur Niveau (AC-87, AC-88, AC-93) - proof: unit
- [x] T-50 Phone test of 2026-12-25: Nico wakes up at home after chapters 1 and 2 (AC-94) - proof: unit
- [x] T-51 Phone test of 2026-12-25: the flat stone of the lavoir is there from the start; the baker gives the seeds only once Gérard has spoken of the birds; the queen put on the chess table counts as given to Gérard (AC-61, AC-62, AC-84, AC-85) - proof: unit
- [x] T-52 Phone test of 2026-12-26: the last screen returns to the home screen with its button « Fin »; « Continuer » there goes back to the open town (AC-46) - proof: unit, e2e
- [x] T-53 Ending animation on the last screen: the lake at dusk, the pedalo and the ducks swimming, the thanks and the total time fading in, then the button « Fin » (AC-95) - proof: unit, e2e
- [x] T-54 Phone test of 2026-12-27: a finished story cannot be continued, the home screen offers a new game only (AC-09, AC-46) - proof: unit, e2e
