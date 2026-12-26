# Release: Secret du Lac v0.2.0

Phone install: PASS
User acceptance: confirmed (2026-12-26)
Date: 2026-12-26
Commit: c7202bc
APK: secret-du-lac-0.2.0-arm64-v8a.apk (50.1 MB, arm64-v8a)
SHA-256: 47b48b4e99f06a61e36b1ee60a410b41b8621617592deb09d66cd7f32cd3384a
Signature: release signature valid
Phone: Android 11 (API 30, arm64-v8a)
Launch check: alive after 10 s, no fatal error

## Notes from the user test

- Chapter 2, photo piece in the gardener's hut (E31): too easy, the rake stands right next to the hut it is used on. To make harder (move the rake elsewhere).
- Chapter 2 stays in its four new places (park, Bellevue, lake, island): only the pole of Balai (school) sends the player back to the town of chapter 1. A pity: some chapter 2 items could come from the old places (e.g. rake at Nico's or the lavoir, seeds at the bakery, ribbon in the centre), which also makes the chapter harder.
- Start of chapter 3: too obvious, items are used in the place where they lie (stadium: sand rake on the sandpit, cone on the lawn; gym: ball on the square mark, resin on the whistle; dojo: flyer on the tatami; Xeraco: gold pen on the poster). Same fix as chapter 2: move items away from their use (other places of the chapter or the town of chapter 1), some given by a character or hidden behind a small action.
- 2026-12-22 replay: opening the tin box of the hut, the line `line.hutPiece.b` says it holds seeds ("des graines, des étiquettes… et un morceau de photo"), but only the photo piece is given; since the rework the seeds come from the baker, so the line misleads the player. Fix the copy (fr and en): no seeds in the box.
- 2026-12-22 replay: the rake (and the other chapter 2-3 items of the rework) appears at the start of its chapter with no reason. Decision of the user (2026-12-22): each chapter is a new day ("Le lendemain matin" for chapter 2, "Le surlendemain" for chapter 3, the night for chapter 4, "Quelques jours plus tard" for the epilogue) with a countdown to the council vote, each new item gets a visible reason (leaves raked at the church, ribbon roll back from yesterday's inauguration, lavoir lower overnight after the sluice, Archibald's note, colander on the drying rack), and a few small changes of scenery and lines in the town; no new puzzle.
- 2026-12-24 replay, chapter 3 (E35): giving the empty thermos to Loulou does nothing, only giving it to the kiosk fills it. The user wants both to work (thermos on Loulou or on the kiosk).
- 2026-12-24 replay, chapter 3: the player did not know where to get hot water (the kettle of Loulou is only mentioned in chapter 2) and opened the clock by trying every hour without finding the register (the window is "too dark", but nothing says that Zoé's camera has a flash). Proposed: a reminder of Loulou's hot water (Gérard's line when lending the thermos, or the kiosk look line) and the flash named in the camera look line. Awaiting the user's go.
- 2026-12-24 replay, chapter 3 (E44): the code 742 is too hard / too twisted to find; the rule of Bernard ("his three victories, in the order he bought them: stadium, gym, dojo") does not tell the player which number to take from the scoreboard (7), the cup (4) and the diploma (2).
  Decision of the user (2026-12-24): keep the puzzle, make the rule of Bernard explicit ("the goals of the stadium match, the baskets ahead of his cup, the days it took him for his black belt, in that order") and remind "stadium, gym, dojo" on a wrong code at the briefcase. To do after the replay, with the thermos and hint fixes above.
- 2026-12-25 replay: the colander (Nico's home) and the ribbon (mairie) appear only in their chapter, which is not coherent; the user wants them in place from the start of the game, even if they are of no use yet.
- 2026-12-25 replay, chapter 4 (E50): the swap of the copper bucket for Balai's bucket is easy to guess; the hint "Un seau plein, par exemple." is not needed (remove it).
- 2026-12-25 replay, chapter 4 (after CUT08): once Pognon leaves with the copper bucket, the player does not know what to do next (the deed under the letters at the foot of the pedestal, read with the magnifying glass); needs a clear pointer.
  Decisions of the user (2026-12-25): the colander and the ribbon are in place and can be taken from the start of the game (AC-84 "not before its chapter" to amend for them); after CUT08 Archibald says « Un seau… Non, attendez. Les anciens n'auraient pas caché un simple seau. Fouillez un peu plus là-bas. » (no more explicit pointer); remove "Un seau plein, par exemple."
- 2026-12-25 replay, chapter 4: after CUT08 Archibald and Zoé are not seen in the chamber although they came in with Pognon. Decision of the user: from E50 until the deed (E51) they stand in the chamber by the pedestal; talking to Archibald repeats « Fouillez un peu plus là-bas », Zoé has a short line about Pognon leaving with his bucket.
- 2026-12-25 replay, epilogue: the model of the Pognon Palace is in the hall (epilogue) and still in the backroom; once the hall is open (E51) the backroom model must be gone.

- 2026-12-25 (after the chapter 4 rework, ecb2538): when the story is at night (chapter 4, from E45 until E51),
  the town scenes should be drawn in night mode. To build before the next verification.
- 2026-12-25 phone test (502bdc2), end of chapter 1: the night has passed, so the game should start again in Nico's home. Done for chapters 1 and 2 (AC-94).
- 2026-12-25 phone test: the flat stone of the lavoir appears from nowhere in chapter 2; the user wants it there from the start, like the colander and the ribbon (AC-62, AC-84, AC-85 amended).
- 2026-12-25 phone test: the baker must not give the seeds before the player has talked to Gérard about the birds (AC-61 amended).
- 2026-12-25 phone test: giving the queen to Gérard works, using it on the chess table should work too (AC-61 amended).
- 2026-12-26 phone test (APK of 502bdc2): the user played the whole game to the end (E55). Chapter 4: asked how to find the way under the lavoir (torch and padlock, order of the valves, right tunnel at the junction). The end: after « Fin », « Continuer » puts the player back in the hall of the Xéraco and the game just stops there; the user wants a return to the home screen. Fixed after the test (AC-46 amended, T-52): the last screen has « Retour à l'accueil » and returns to the home screen.
- 2026-12-26, after the test: the user asked for a short ending animation and a button « Fin » that returns to the home screen (AC-95, T-53; replaces « Retour à l'accueil »).
