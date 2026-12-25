// Chapters 2 to 4 and the epilogue (AC-58, AC-61 to AC-77): each event fires with its needs, and only with them.
import { isMate, legalMoves, play as playMove } from '../game/chess';
import { apply, chessCheat, chessPlacing, chessPosition, chessProblem, currentChapter, findRule, goalsOf, hasFlag, hasItem, isFinished, isVisible, newGame, newPuzzles, topicsOf, verbsOf, visibleHotspots } from '../game/core';
import { HOTSPOTS, hotspotOf, PLACES1 } from '../game/data/places';
import { BELTS, DECOYS, DECOYS1, RULES, STONE } from '../game/data/story';
import { SIGNATURES_NEEDED, SIGNERS, signatureFlag } from '../game/data/story4';
import { paintScene, sceneKey } from '../art/scenes';
import { C } from '../art/palette';
import { storyText } from '../content';
import { deserialize, serialize } from '../game/save';
import { CHAPTER4, LEADS2, LEADS3, SOLUTION } from '../game/solution';
import { Action, CharacterId, EventId, GameState, Hotspot, ItemId, Out, PlaceId } from '../game/types';

const lines = (out: Out[]) => out.filter((o) => o.t === 'line').map((o) => (o as { key: string }).key);
const run = (s: GameState, actions: readonly Action[]) => actions.reduce((st, a) => apply(st, a).state, s);
function drain(s: GameState): GameState {
  let st = s;
  while (st.scenes.length) st = apply(st, { type: 'sceneDone' }).state;
  return st;
}
// The solution played until the given event, its scenes watched.
function until(event: EventId): GameState {
  let s = newGame();
  for (const a of SOLUTION) {
    s = apply(s, a).state;
    if (hasFlag(s, event)) return drain(s);
  }
  throw new Error(`event ${event} never happens`);
}
const chapter2 = (...leads: (keyof typeof LEADS2)[]) => run(until('e20'), leads.flatMap((l) => LEADS2[l]));
const chapter3 = (...leads: (keyof typeof LEADS3)[]) => run(until('e34'), leads.flatMap((l) => LEADS3[l]));
const at = (s: GameState, place: PlaceId): GameState => ({ ...s, place });
const give = (item: ItemId, hotspot: string): Action => ({ type: 'use', item, hotspot });
const verb = (v: 'look' | 'take' | 'use' | 'talk', hotspot: string): Action => ({ type: 'verb', verb: v, hotspot });
const combine = (a: ItemId, b: ItemId): Action => ({ type: 'combine', a, b });
const ask = (who: CharacterId, topic: string): Action => ({ type: 'topic', who, topic });
const travel = (place: PlaceId): Action => ({ type: 'travel', place });
const exit = (hotspot: string): Action => ({ type: 'exit', hotspot });
const move = (from: string, to: string): Action => ({ type: 'chessMove', from, to });
const seen = (s: GameState, id: string) => visibleHotspots(s).some((h) => h.id === id);
const verbsOfIds = (s: GameState, id: string) => verbsOf(s, hotspotOf(id) as Hotspot);
const topics = (s: GameState, who: CharacterId) => topicsOf(s, who).map((t) => t.id);
const claims = (s: GameState) => topics(s, 'pognon').filter((t) => t.startsWith('claim'));
// The answer is the given lines, and neither the flags nor the inventory change.
function refused(s: GameState, a: Action, ...expected: string[]) {
  const r = apply(s, a);
  expect(lines(r.out)).toEqual(expected);
  expect([r.state.flags, r.state.inventory]).toEqual([s.flags, s.inventory]);
}

describe('a save of version 0.1.0 (AC-58)', () => {
  // What 0.1.0 wrote: no puzzle settings, no chapter clock, and the map of chapter 1.
  const old = (s: GameState): string => {
    const { puz: _puz, chapterStartMs: _start, lastChapterMs: _last, ...rest } = s;
    return JSON.stringify({ ...rest, unlocked: rest.unlocked.filter((p) => p !== 'park' && p !== 'bellevue') });
  };
  it('saved after E20, it continues in chapter 2 with the park and Bellevue on the map', () => {
    const saved = until('e20');
    const s = deserialize(old(saved)) as GameState;
    expect(s).toEqual({ ...saved, chapterStartMs: saved.lastSolvedMs, lastChapterMs: saved.lastSolvedMs, puz: newPuzzles() });
    expect(s.unlocked).toEqual(expect.arrayContaining(['park', 'bellevue']));
    expect(currentChapter(s)).toBe(2);
    expect(goalsOf(s).filter((g) => !g.done).map((g) => g.id)).toEqual(['gerard', 'zoe', 'kiosk', 'island']);
    // And it plays on: the first walk in the park.
    expect(apply(s, travel('park')).state.scenes).toEqual(['cut05']);
  });
  it('saved before E20, it continues unchanged', () => {
    const saved = until('e12');
    const s = deserialize(old(saved)) as GameState;
    expect(s).toEqual({ ...saved, chapterStartMs: 0, lastChapterMs: 0, puz: newPuzzles() });
    expect(s.unlocked).not.toContain('park');
  });
  it('a save of this version comes back as it was, puzzle settings included', () => {
    const s = { ...until('e33'), puz: { ...newPuzzles(), stone: ['b3'], clock: [2, 5] as [number, number], ringPiece: 3 } };
    expect(deserialize(serialize(s))).toEqual(s);
    expect(deserialize(serialize({ ...s, puz: { ...s.puz, clock: [12, 0] } } as GameState))).toBeNull();
  });
});

describe('chapter 2: the chess table (AC-61, AC-63)', () => {
  it('the first walk in the park plays CUT05, once', () => {
    const first = apply(until('e20'), travel('park'));
    expect(first.state.scenes).toEqual(['cut05']);
    const back = run(drain(first.state), [travel('bellevue'), travel('park')]);
    expect(back.scenes).toEqual([]);
  });
  it('E21: the duck keeps the queen until it gets the seeds, then the nest is free for good', () => {
    let s = at(until('e20'), 'lake');
    expect([seen(s, 'lake.duck'), seen(s, 'lake.nest')]).toEqual([true, false]);
    expect(apply(s, verb('take', 'lake.nest')).state).toBe(s);
    // The seeds are no longer on Gérard's bench: he says the baker keeps them for him, and the baker gives a bag once.
    expect(verbsOfIds(at(s, 'chess'), 'chess.bench')).toEqual(['look']);
    expect(topics(s, 'gerard')).toContain('birds');
    expect(apply(at(s, 'chess'), ask('gerard', 'birds')).state.clues).toContain('seedsBirds');
    // The baker gives nothing before Gérard has said who keeps his seeds.
    expect(topics(s, 'baker')).not.toContain('seeds');
    expect(apply(at(s, 'bakery'), ask('baker', 'seeds')).state).toEqual(at(s, 'bakery'));
    s = apply(at(s, 'chess'), ask('gerard', 'birds')).state;
    expect(topics(s, 'baker')).toContain('seeds');
    s = apply(at(s, 'bakery'), ask('baker', 'seeds')).state;
    expect([hasItem(s, 'seeds'), topics(s, 'baker').includes('seeds')]).toEqual([true, false]);
    // Without the queen Gérard does not play.
    refused(at(s, 'chess'), verb('use', 'chess.table'), 'line.chessNoQueen');
    expect(chessProblem(s)).toBe(0);
    s = apply(at(s, 'lake'), give('seeds', 'lake.duck')).state;
    expect([hasItem(s, 'seeds'), seen(s, 'lake.duck'), seen(s, 'lake.nest')]).toEqual([false, false, true]);
    s = apply(s, verb('take', 'lake.nest')).state;
    expect(hasItem(s, 'queen')).toBe(true);
    expect(seen(run(s, [exit('lake.path'), exit('park.pathLake')]), 'lake.duck')).toBe(false);
    // The queen put on the table does the same as the queen given to Gérard.
    const onTable = apply(at(s, 'chess'), give('queen', 'chess.table'));
    s = apply(at(s, 'chess'), give('queen', 'chess.gerard')).state;
    expect([onTable.state.flags, onTable.state.inventory, lines(onTable.out)]).toEqual([s.flags, s.inventory, ['line.e21.a', 'line.e21.b']]);
    expect([hasFlag(s, 'e21'), hasItem(s, 'queen'), chessProblem(s)]).toEqual([true, false, 1]);
    expect(apply(s, verb('use', 'chess.table')).out).toContainEqual({ t: 'view', id: 'chess' });
  });
  it('E22 and E23: a mate in one on a full board, then a mate in two; any other move sets the position again', () => {
    let s = at(chapter2('queen'), 'chess');
    expect(hasFlag(s, 'e23')).toBe(true);
    s = run(until('e21'), []);
    // Problem 1: only the mating move counts.
    const one = chessPosition(s) as NonNullable<ReturnType<typeof chessPosition>>;
    expect(Object.keys(one).length).toBeGreaterThanOrEqual(24);
    for (const wrong of legalMoves(one, 'w').filter((m) => !isMate(playMove(one, m), 'b'))) {
      const r = apply(s, move(wrong.from, wrong.to));
      expect(lines(r.out)).toEqual(['line.chessMiss']);
      expect(r.state).toEqual(s);
    }
    // A move that is not legal does nothing at all.
    expect(apply(s, move('h5', 'h5')).state).toBe(s);
    s = apply(s, move('h5', 'f7')).state;
    expect([hasFlag(s, 'e22'), chessProblem(s)]).toEqual([true, 2]);
    // Problem 2: only the key is followed by Black's reply; then only the mate counts.
    const two = chessPosition(s) as NonNullable<ReturnType<typeof chessPosition>>;
    for (const wrong of legalMoves(two, 'w').filter((m) => m.from + m.to !== 'h5h7')) {
      const r = apply(s, move(wrong.from, wrong.to));
      expect(lines(r.out)).toEqual(['line.chessMiss']);
      expect(r.state).toEqual(s);
    }
    const key = apply(s, move('h5', 'h7'));
    expect([lines(key.out), key.state.puz.chess, hasFlag(key.state, 'e23')]).toEqual([['line.chessReply2'], 1, false]);
    const after = chessPosition(key.state) as NonNullable<ReturnType<typeof chessPosition>>;
    expect([after.h7, after.h5]).toEqual(['bK', undefined]);
    for (const wrong of legalMoves(after, 'w').filter((m) => !isMate(playMove(after, m), 'b'))) {
      const r = apply(key.state, move(wrong.from, wrong.to));
      expect(lines(r.out)).toEqual(['line.chessMiss']);
      expect(chessPosition(r.state)).toEqual(two);
    }
    // Leaving the view sets the position again.
    expect(chessPosition(apply(key.state, { type: 'chessReset' }).state)).toEqual(two);
    s = apply(key.state, move('d3', 'h3')).state;
    expect(hasFlag(s, 'e23')).toBe(true);
    expect([chessProblem(s), s.puz.chess]).toEqual([3, 0]);
  });
  it('E26 to E28: Gérard cheats until he sees the photo of the honest position', () => {
    // The camera before the second mate: nothing to prove yet.
    refused(at(chapter2('niveau'), 'chess'), give('camera', 'chess.table'), 'line.cameraNothing');
    let s = at(chapter2('queen', 'niveau'), 'chess');
    expect([chessProblem(s), chessCheat(s)]).toEqual([3, true]);
    const honest = chessPosition(s);
    // The key, then the rook that was not there: the problem cannot be won.
    const key = apply(s, move('d3', 'd8'));
    expect(lines(key.out)).toEqual(['line.heron']);
    expect((chessPosition(key.state) as Record<string, string>).d5).toBe('bR');
    expect(hasFlag(key.state, 'rook_seen')).toBe(true);
    const cheated = chessPosition(key.state) as NonNullable<ReturnType<typeof chessPosition>>;
    for (const m of legalMoves(cheated, 'w')) {
      const r = apply(key.state, move(m.from, m.to));
      expect(hasFlag(r.state, 'e28')).toBe(false);
      expect(chessPosition(r.state)).toEqual(honest);
    }
    expect(lines(apply(key.state, move('d2', 'g5')).out)).toEqual(['line.chessRigged.a', 'line.chessRigged.b']);
    // The photo of the honest position, once.
    s = apply(s, give('camera', 'chess.table')).state;
    expect([hasItem(s, 'snapshot'), hasItem(s, 'camera'), hasFlag(s, 'e26')]).toEqual([true, true, true]);
    refused(s, give('camera', 'chess.table'), 'line.cameraAgain');
    s = apply(s, give('snapshot', 'chess.gerard')).state;
    expect([hasFlag(s, 'e27'), hasItem(s, 'snapshot'), chessCheat(s)]).toEqual([true, false, false]);
    refused(s, give('camera', 'chess.table'), 'line.cameraAgain');
    // The honest game, a mate in three: the key, the double check, the mate; a wrong second move starts again.
    const reply = apply(s, move('d3', 'd8'));
    expect(lines(reply.out)).toEqual(['line.chessReply3.a']);
    expect(chessPlacing(reply.state)).toBe(false);
    const slip = apply(reply.state, move('d2', 'e3'));
    expect([lines(slip.out), chessPosition(slip.state)]).toEqual([['line.chessMiss'], honest]);
    const double = apply(reply.state, move('d2', 'g5'));
    expect([lines(double.out), double.state.puz.chess, hasFlag(double.state, 'e28')]).toEqual([['line.chessReply3.b'], 2, false]);
    s = apply(double.state, move('g5', 'd8')).state;
    expect([hasFlag(s, 'e28'), hasItem(s, 'piece3'), chessPlacing(s), chessPosition(s)]).toEqual([true, true, true, null]);
  });
});

describe('chapter 2: the lake (AC-62, AC-64)', () => {
  it('E24 and E25: the pebble sends Niveau away, the report brings him back', () => {
    let s = at(until('e20'), 'lake');
    expect(apply(s, verb('talk', 'lake.niveau')).out.some((o) => o.t === 'dialogue')).toBe(true);
    refused(s, verb('take', 'lake.case'), 'line.caseNo');
    // The pebbles of the shore are round: the flat stone is at the lavoir, from the start of the game.
    refused(s, verb('take', 'lake.pebbles'), 'line.pebbleRound');
    expect(apply(s, verb('take', 'lake.pebbles')).state.clues).toContain('flatStone');
    expect(seen(at(newGame(), 'lavoir'), 'lavoir.slate')).toBe(true);
    s = at(apply(at(s, 'lavoir'), verb('take', 'lavoir.slate')).state, 'lake');
    expect([hasItem(s, 'pebble'), seen(at(s, 'lavoir'), 'lavoir.slate')]).toEqual([true, false]);
    s = apply(s, give('pebble', 'lake.tripod')).state;
    expect([hasFlag(s, 'e24'), hasItem(s, 'pebble'), seen(s, 'lake.niveau')]).toEqual([true, false, false]);
    expect(apply(s, verb('talk', 'lake.niveau')).state).toBe(s);
    s = apply(s, verb('take', 'lake.case')).state;
    expect([hasItem(s, 'report'), seen(s, 'lake.niveau')]).toEqual([true, true]);
    refused(s, give('report', 'lake.niveau'), 'line.reportNiveau');
    const r = apply(s, give('report', 'lake.zoe'));
    expect([hasFlag(r.state, 'e25'), hasItem(r.state, 'camera'), hasItem(r.state, 'report')]).toEqual([true, true, false]);
    expect(r.state.clues).toEqual(expect.arrayContaining(['cavity', 'photoProof']));
  });
  it('E29: rake, ribbon and pole make the long rake in any order, and nothing shorter reaches the keys', () => {
    let s = at(until('e20'), 'school');
    expect(topics(s, 'balai')).toContain('pole');
    s = apply(s, ask('balai', 'pole')).state;
    expect([hasItem(s, 'pole'), topics(s, 'balai').includes('pole')]).toEqual([true, false]);
    // The ribbon and the rake are in the town of chapter 1: the roll of ribbon at the town hall, the rake at the church.
    expect(verbsOfIds(at(s, 'park'), 'park.stakes')).toEqual(['look']);
    expect(apply(at(s, 'park'), verb('look', 'park.stakes')).state.clues).toContain('ribbonMairie');
    // The ribbon is at the town hall from the start of the game, the rake at the church from chapter 2.
    expect([seen(at(newGame(), 'mairie'), 'mairie.ribbon'), seen(at(until('e19'), 'church'), 'church.rake')]).toEqual([true, false]);
    s = apply(at(s, 'mairie'), verb('take', 'mairie.ribbon')).state;
    s = at(apply(at(s, 'church'), verb('take', 'church.rake')).state, 'bellevue');
    expect(s.inventory).toEqual(expect.arrayContaining(['pole', 'ribbon', 'rake']));
    refused(s, give('rake', 'bellevue.lamp'), 'line.rakeShort');
    refused(s, give('pole', 'bellevue.lamp'), 'line.poleNoHook');
    refused(s, combine('rake', 'pole'), 'line.needTie');
    const rakeFirst = apply(s, combine('ribbon', 'rake')).state;
    refused(rakeFirst, give('rakeRibbon', 'bellevue.lamp'), 'line.rakeShort');
    const poleFirst = apply(s, combine('pole', 'ribbon')).state;
    refused(poleFirst, give('poleRibbon', 'bellevue.lamp'), 'line.poleNoHook');
    const a = apply(rakeFirst, combine('pole', 'rakeRibbon')).state;
    const b = apply(poleFirst, combine('poleRibbon', 'rake')).state;
    for (const long of [a, b]) {
      expect(hasItem(long, 'longRake')).toBe(true);
      expect(long.inventory.filter((i) => ['rake', 'pole', 'ribbon', 'rakeRibbon', 'poleRibbon'].includes(i))).toEqual([]);
    }
    s = apply(a, give('longRake', 'bellevue.lamp')).state;
    expect([hasItem(s, 'kioskKeys'), hasItem(s, 'longRake')]).toEqual([true, true]);
    refused(at(s, 'park'), verb('use', 'park.kiosk'), 'line.kioskClosed');
    s = apply(at(s, 'park'), give('kioskKeys', 'park.loulou')).state;
    expect([hasFlag(s, 'e29'), hasItem(s, 'kioskKeys')]).toEqual([true, false]);
    expect(lines(apply(s, verb('use', 'park.kiosk')).out)).toEqual(['line.kettle']);
  });
  it('E30: the coffee only once the kiosk is open and the report taken; then Niveau is gone for good', () => {
    // His two reasons to leave are told from the start (second-exit rule).
    const start = at(until('e20'), 'lake');
    expect(topics(start, 'niveau')).toEqual(['level', 'break']);
    // The pedal boat is there, and Niveau's tripod bars the pontoon.
    expect(apply(start, exit('lake.boat')).state.place).toBe('lake');
    // The kiosk open, the report still in its case: he stays.
    const early = at(chapter2('keys'), 'lake');
    expect(topics(early, 'niveau')).toEqual(['level', 'break', 'coffeeEarly']);
    const stays = apply(early, ask('niveau', 'coffeeEarly'));
    expect(lines(stays.out)).toEqual(['dlg.niveau.coffeeEarly.a1']);
    expect([stays.state.flags, seen(stays.state, 'lake.niveau')]).toEqual([early.flags, true]);
    // The report taken, the kiosk still closed: no coffee to go to.
    expect(topics(at(chapter2('niveau'), 'lake'), 'niveau')).toEqual(['level', 'break']);
    let s = at(chapter2('niveau', 'keys'), 'lake');
    expect(topics(s, 'niveau')).toEqual(['level', 'break', 'coffee']);
    s = apply(s, ask('niveau', 'coffee')).state;
    expect([hasFlag(s, 'e30'), seen(s, 'lake.niveau'), seen(s, 'lake.tripod')]).toEqual([true, false, false]);
    expect(apply(s, exit('lake.boat')).state.place).toBe('island');
    expect(seen(run(s, [exit('lake.path'), exit('park.pathLake')]), 'lake.niveau')).toBe(false);
  });
});

describe('chapter 2: the old photo, the board and the island (AC-65, AC-66)', () => {
  it('E31: the piece of the hut needs a rake, the three pieces make the photo in any order', () => {
    // The piece of the map board was torn off: its corner sends to the archives, where it is pinned from chapter 2 on.
    const before = at(chapter2('queen', 'niveau', 'cheat'), 'park');
    expect(verbsOfIds(before, 'park.mapBoard')).toEqual(['look']);
    expect(apply(before, verb('look', 'park.mapBoard')).state.clues).toContain('photoArchives');
    expect(seen(at(until('e19'), 'archives'), 'archives.tornPhoto')).toBe(false);
    const base = apply(at(before, 'archives'), verb('take', 'archives.tornPhoto')).state;
    expect(base.inventory).toEqual(expect.arrayContaining(['piece1', 'piece3']));
    const hut = (s: GameState, tool: ItemId) => apply(at(s, 'bellevue'), give(tool, 'bellevue.hut'));
    const withPole = apply(at(base, 'school'), ask('balai', 'pole')).state;
    refused(at(withPole, 'bellevue'), give('pole', 'bellevue.hut'), 'line.poleSlips');
    const withRake = run(withPole, [travel('centre'), exit('centre.mairieDoor'), verb('take', 'mairie.ribbon'), travel('church'), verb('take', 'church.rake'), travel('bellevue')]);
    const tools: [GameState, ItemId][] = [
      [withRake, 'rake'],
      [apply(withRake, combine('rake', 'ribbon')).state, 'rakeRibbon'],
      [run(withRake, [combine('rake', 'ribbon'), combine('rakeRibbon', 'pole')]), 'longRake'],
    ];
    for (const [s, tool] of tools) {
      const r = hut(s, tool);
      expect([tool, hasItem(r.state, 'piece2'), hasItem(r.state, tool)]).toEqual([tool, true, true]);
      // Only once.
      expect(hut(r.state, tool).state.inventory.filter((i) => i === 'piece2')).toHaveLength(1);
    }
    const three = hut(withRake, 'rake').state;
    for (const [x, y, z] of [['piece1', 'piece2', 'piece3'], ['piece1', 'piece3', 'piece2'], ['piece3', 'piece2', 'piece1']] as const) {
      const partial = apply(three, combine(x, y)).state;
      expect([hasItem(partial, 'photoPartial'), hasFlag(partial, 'e31')]).toEqual([true, false]);
      const whole = apply(partial, combine(z, 'photoPartial'));
      expect([hasItem(whole.state, 'oldPhoto'), hasFlag(whole.state, 'e31')]).toEqual([true, true]);
      expect(whole.state.inventory.filter((i) => i.startsWith('piece') || i === 'photoPartial')).toEqual([]);
      expect(whole.out).toContainEqual({ t: 'view', id: 'oldPhoto' });
    }
  });
  it('E32: rook h1, knight f3, bishop c4 and queen d8, from E28 on, with or without the photo', () => {
    const place = (piece: 'R' | 'N' | 'B' | 'Q', square: string | null): Action => ({ type: 'chessPlace', piece, square });
    // Before the third mate the board is Gérard's.
    const before = at(chapter2('queen', 'niveau'), 'chess');
    expect(apply(before, place('R', 'h1')).state).toBe(before);
    const s = at(chapter2('queen', 'niveau', 'cheat'), 'chess');
    expect(hasItem(s, 'oldPhoto')).toBe(false);
    // Three right and one wrong, in every way: nothing.
    const right = { R: 'h1', N: 'f3', B: 'c4', Q: 'd8' } as const;
    const pieces = ['R', 'N', 'B', 'Q'] as const;
    for (const off of pieces) {
      const st = run(s, pieces.map((p) => place(p, p === off ? 'a5' : right[p])));
      expect([off, hasFlag(st, 'e32')]).toEqual([off, false]);
      // The piece moved to its square: the drawer opens.
      expect(hasFlag(apply(st, place(off, right[off])).state, 'e32')).toBe(true);
    }
    // Two pieces swapped, a piece taken back to the tray.
    expect(hasFlag(run(s, [place('R', 'f3'), place('N', 'h1'), place('B', 'c4'), place('Q', 'd8')]), 'e32')).toBe(false);
    const back = run(s, [place('R', 'h1'), place('N', 'f3'), place('B', 'c4'), place('N', null), place('Q', 'd8')]);
    expect([hasFlag(back, 'e32'), back.puz.placed]).toEqual([false, { R: 'h1', B: 'c4', Q: 'd8' }]);
    // A square holds one piece.
    expect(run(s, [place('R', 'h1'), place('Q', 'h1')]).puz.placed).toEqual({ Q: 'h1' });
    const done = run(s, pieces.map((p) => place(p, right[p])));
    expect([hasFlag(done, 'e32'), hasItem(done, 'brassPawn'), hasItem(done, 'chessNote')]).toEqual([true, true, true]);
    expect(apply(done, place('R', 'a1')).state).toBe(done);
  });
  it('E33 and E34: every knight path from the tower to the star opens the stone, a wrong press releases it', () => {
    const press = (square: string): Action => ({ type: 'stone', square });
    const locked = at(chapter2('queen', 'niveau', 'cheat', 'keys', 'pontoon'), 'island');
    refused(locked, verb('use', 'island.stone'), 'line.stoneLocked');
    refused(locked, press('b3'), 'line.stoneLocked');
    const s = apply(at(chapter2('queen', 'niveau', 'cheat', 'keys', 'pontoon', 'table'), 'island'), give('brassPawn', 'island.stone')).state;
    expect([hasFlag(s, 'e33'), hasItem(s, 'brassPawn')]).toEqual([true, false]);
    // A press that is not a knight move, or on a square already pressed, releases everything.
    for (const wrong of [['b2'], ['b3', 'b4'], ['b3', 'a1'], ['b3', 'd4', 'b3']]) {
      const r = run(s, wrong.map(press));
      expect([wrong, r.puz.stone, hasFlag(r, 'e34')]).toEqual([wrong, [], false]);
      expect(lines(apply(run(s, wrong.slice(0, -1).map(press)), press(wrong[wrong.length - 1])).out)).toEqual(['line.stoneRelease']);
    }
    // Every knight path of at most six jumps that ends on the star.
    const squares = Array.from({ length: STONE.size * STONE.size }, (_, i) => `${'abcde'[i % STONE.size]}${Math.floor(i / STONE.size) + 1}`);
    const jump = (a: string, b: string) => {
      const dx = Math.abs(a.charCodeAt(0) - b.charCodeAt(0));
      const dy = Math.abs(Number(a[1]) - Number(b[1]));
      return (dx === 1 && dy === 2) || (dx === 2 && dy === 1);
    };
    const paths: string[][] = [];
    const walk = (path: string[]) => {
      const here = path[path.length - 1];
      if (here === STONE.goal) {
        paths.push(path.slice(1));
        return;
      }
      if (path.length > 6) return;
      for (const next of squares) if (jump(here, next) && !path.includes(next)) walk([...path, next]);
    };
    walk([STONE.start]);
    expect(paths.length).toBeGreaterThan(3);
    expect(paths).toContainEqual(['b3', 'd4', 'b5', 'c3']);
    for (const path of paths) expect([path, hasFlag(run(s, path.map(press)), 'e34')]).toEqual([path, true]);
    const end = run(s, paths[0].map(press));
    expect([hasItem(end, 'fragmentBoard'), end.scenes]).toEqual([true, ['cut06', 'end2']]);
    expect(end.unlocked).toEqual(expect.arrayContaining(['stadium', 'bruyeres', 'xeraco']));
    expect(end.clues).toContain('islandSentence');
    expect(currentChapter(drain(end))).toBe(3);
    // The next morning Nico is at home (AC-94): back on the island, the stone is done.
    refused(at(drain(end), 'island'), verb('use', 'island.stone'), 'line.stoneDone');
  });
});

describe('the town of chapter 1 in chapters 2 and 3 (AC-84)', () => {
  // Each object: where it comes from (a thing to take or a character's topic), where it is used, the event before its chapter.
  // fromStart: in place and takeable from the start of the game (the replay of 2026-12-24/25).
  const FROM: readonly { item: ItemId; take?: string; topic?: [CharacterId, string]; usedIn: PlaceId; before: EventId; fromStart?: true }[] = [
    { item: 'seeds', topic: ['baker', 'seeds'], usedIn: 'lake', before: 'e19' },
    { item: 'pebble', take: 'lavoir.slate', usedIn: 'lake', before: 'e19', fromStart: true },
    { item: 'rake', take: 'church.rake', usedIn: 'bellevue', before: 'e19' },
    { item: 'ribbon', take: 'mairie.ribbon', usedIn: 'bellevue', before: 'e19', fromStart: true },
    { item: 'piece1', take: 'archives.tornPhoto', usedIn: 'bellevue', before: 'e19' },
    { item: 'pole', topic: ['balai', 'pole'], usedIn: 'bellevue', before: 'e19' },
    { item: 'colander', take: 'home.colander', usedIn: 'stadium', before: 'e33', fromStart: true },
    { item: 'ball', topic: ['balai', 'ball'], usedIn: 'gym', before: 'e33' },
    { item: 'fuse', topic: ['bemol', 'fuse'], usedIn: 'stadium', before: 'e33' },
  ];
  const chapter1 = new Set<PlaceId>(PLACES1.map((p) => p.id));
  const whoIn = (who: CharacterId): PlaceId => (HOTSPOTS.find((h) => h.who === who && chapter1.has(h.place)) as Hotspot).place;
  for (const o of FROM) {
    it(`${o.item}: from a place of chapter 1, not where it is used, ${o.fromStart ? 'there from the start' : 'not before its chapter'}`, () => {
      const from = o.take ? (hotspotOf(o.take) as Hotspot).place : whoIn((o.topic as [CharacterId, string])[0]);
      expect([o.item, chapter1.has(from), from === o.usedIn]).toEqual([o.item, true, false]);
      const early = until(o.before);
      if (o.take) {
        expect((hotspotOf(o.take) as Hotspot).take).toBe(o.item);
        if (o.fromStart) {
          const first = at(newGame(), from);
          expect([seen(first, o.take), hasItem(apply(first, verb('take', o.take)).state, o.item)]).toEqual([true, true]);
        } else expect(seen(at(early, from), o.take)).toBe(false);
      } else {
        const [who, topic] = o.topic as [CharacterId, string];
        expect(topics(early, who)).not.toContain(topic);
      }
      // No other hotspot gives it.
      expect(HOTSPOTS.filter((h) => h.take === o.item).map((h) => h.id)).toEqual(o.take ? [o.take] : []);
    });
  }
});

describe('chapter 3 (AC-67 to AC-72)', () => {
  it('E35: empty thermos, hot water and lime blossom make the tea; anything less is refused', () => {
    let s = at(until('e34'), 'stadium');
    expect(lines(apply(s, verb('talk', 'stadium.bernard')).out)).toEqual(['line.hiccup.a', 'line.hiccup.b']);
    s = apply(at(s, 'chess'), ask('gerard', 'thermos')).state;
    expect([hasItem(s, 'thermos'), topics(s, 'gerard').includes('thermos'), seen(s, 'chess.thermos')]).toEqual([true, false, false]);
    refused(at(s, 'stadium'), give('thermos', 'stadium.bernard'), 'line.teaEmpty');
    s = apply(at(s, 'bellevue'), verb('take', 'bellevue.lime')).state;
    refused(at(s, 'stadium'), give('limeBlossom', 'stadium.bernard'), 'line.teaDry');
    refused(s, combine('thermos', 'limeBlossom'), 'line.teaNoWater');
    s = apply(at(s, 'park'), give('thermos', 'park.kiosk')).state;
    expect([hasItem(s, 'thermosHot'), hasItem(s, 'thermos')]).toEqual([true, false]);
    refused(at(s, 'stadium'), give('thermosHot', 'stadium.bernard'), 'line.teaPlain');
    s = apply(s, combine('limeBlossom', 'thermosHot')).state;
    expect(s.inventory.filter((i) => ['tea', 'thermosHot', 'limeBlossom'].includes(i))).toEqual(['tea']);
    const r = apply(at(s, 'stadium'), give('tea', 'stadium.bernard'));
    expect([hasFlag(r.state, 'e35'), hasItem(r.state, 'badge'), hasItem(r.state, 'tea'), hasFlag(r.state, 'hiccup')]).toEqual([true, true, false, false]);
    expect(r.state.clues).toContain('codeOrder');
    expect(lines(r.out)).toContain('bernard.code');
    expect(apply(r.state, verb('talk', 'stadium.bernard')).out.some((o) => o.t === 'dialogue')).toBe(true);
  });
  it('E36 and E37: the whistle, the key, the fuse, the power', () => {
    let s = at(until('e34'), 'stadium');
    refused(s, verb('use', 'stadium.mic'), 'line.noPower');
    expect(apply(s, verb('look', 'stadium.scoreboard')).state.clues).not.toContain('score70');
    // The sand is sifted with the colander of Nico's kitchen, there from the start of the game.
    expect(seen(at(newGame(), 'home'), 'home.colander')).toBe(true);
    s = apply(at(s, 'home'), verb('take', 'home.colander')).state;
    s = apply(at(s, 'stadium'), give('colander', 'stadium.sandpit')).state;
    expect([hasItem(s, 'whistle'), hasItem(s, 'colander')]).toEqual([true, false]);
    refused(at(s, 'gym'), verb('use', 'gym.elecCabinet'), 'line.elecLocked');
    s = apply(at(s, 'gym'), give('whistle', 'gym.sifflet')).state;
    expect([hasFlag(s, 'e36'), hasItem(s, 'elecKey'), hasItem(s, 'whistle')]).toEqual([true, true, false]);
    // The cabinet is empty: the note sends to Monsieur Bémol, who gives a fuse once.
    expect(topics(s, 'bemol')).not.toContain('fuse');
    s = apply(s, give('elecKey', 'gym.elecCabinet')).state;
    expect([hasItem(s, 'fuse'), hasItem(s, 'elecKey'), s.clues.includes('fusesBemol')]).toEqual([false, false, true]);
    s = apply(at(s, 'music'), ask('bemol', 'fuse')).state;
    expect([hasItem(s, 'fuse'), topics(s, 'bemol').includes('fuse')]).toEqual([true, false]);
    s = apply(at(s, 'stadium'), give('fuse', 'stadium.box')).state;
    expect([hasFlag(s, 'e37'), hasItem(s, 'minuteHand'), hasItem(s, 'fuse')]).toEqual([true, true, false]);
    expect(s.clues).toContain('score70');
    expect(lines(apply(s, verb('look', 'stadium.scoreboard')).out)).toEqual(['look.stadium.scoreboard.on', 'stadium.score']);
  });
  it('E38 and E39: the ball from the square mark, the cabinet, the soapy brush on the cup', () => {
    // The ball cart of the gym is empty: Monsieur Balai gives a ball from his box of lost things, once.
    const gym = at(until('e34'), 'gym');
    expect(verbsOfIds(gym, 'gym.balls')).toEqual(['look']);
    expect(apply(gym, verb('look', 'gym.balls')).state.clues).toContain('ballsLost');
    expect(topics(until('e33'), 'balai')).not.toContain('ball');
    let s = at(apply(at(gym, 'school'), ask('balai', 'ball')).state, 'gym');
    expect([hasItem(s, 'ball'), topics(s, 'balai').includes('ball')]).toEqual([true, false]);
    refused(s, verb('use', 'gym.trophies'), 'line.trophiesLocked');
    refused(s, give('ball', 'gym.markTriangle'), 'line.ballRim');
    refused(s, give('ball', 'gym.markCircle'), 'line.ballRim');
    s = apply(s, give('ball', 'gym.markSquare')).state;
    expect([hasFlag(s, 'e38'), hasItem(s, 'trophyKey'), hasItem(s, 'ball')]).toEqual([true, true, false]);
    s = apply(s, give('trophyKey', 'gym.trophies')).state;
    expect([hasFlag(s, 'trophies_open'), hasItem(s, 'trophyKey')]).toEqual([true, false]);
    expect(hasFlag(s, 'brush_soapy')).toBe(true);
    const without = (flag: string, ...more: string[]): GameState => ({ ...s, flags: [...s.flags.filter((f) => f !== flag), ...more] });
    refused(without('brush_soapy'), give('brush', 'gym.trophies'), 'line.brushDryCup');
    refused(without('brush_soapy', 'brush_wet'), give('brush', 'gym.trophies'), 'line.brushDryCup');
    const r = apply(s, give('brush', 'gym.trophies'));
    expect([hasFlag(r.state, 'e39'), hasItem(r.state, 'brush')]).toEqual([true, true]);
    expect(r.state.clues).toContain('cup4');
    expect(lines(r.out)).toEqual(['line.e39', 'gym.cup']);
  });
  it('E40: the last six belts touched in the order of the grades, and no other order', () => {
    const s = at(until('e34'), 'dojo');
    const touch = (ids: readonly string[]) => run(s, ids.map((id): Action => ({ type: 'seq', id })));
    expect(BELTS).toEqual(['wave', 'leaf', 'sun', 'moon', 'mountain', 'crane']);
    expect(hasFlag(touch([...BELTS].reverse()), 'e40')).toBe(false);
    expect(hasFlag(touch(BELTS.slice(0, 5)), 'e40')).toBe(false);
    expect(hasFlag(touch(['wave', 'leaf', 'moon', 'sun', 'mountain', 'crane']), 'e40')).toBe(false);
    // Every order that is not the right one: nothing (all the 720 orders).
    const orders = (list: readonly string[]): string[][] => (list.length <= 1 ? [[...list]] : list.flatMap((x, i) => orders([...list.slice(0, i), ...list.slice(i + 1)]).map((rest) => [x, ...rest])));
    const firing = orders(BELTS).filter((o) => hasFlag(touch(o), 'e40'));
    expect(firing).toEqual([[...BELTS]]);
    // Wrong touches first do not matter: only the last six count.
    const r = apply(touch(['crane', 'sun', ...BELTS.slice(0, 5)]), { type: 'seq', id: 'crane' });
    expect(hasFlag(r.state, 'e40')).toBe(true);
    expect(r.out).toContainEqual({ t: 'view', id: 'diploma' });
    expect(r.state.clues).toContain('diploma2');
  });
  it('E41 and E42: the register, the minute hand, twenty to four', () => {
    let s = at(chapter3('power'), 'xeraco');
    const photo = apply(s, give('camera', 'xeraco.window'));
    expect([hasFlag(photo.state, 'e41'), hasItem(photo.state, 'registerPhoto'), hasItem(photo.state, 'camera')]).toEqual([true, true, true]);
    expect(lines(photo.out)).toContain('register.line');
    refused(photo.state, give('camera', 'xeraco.window'), 'line.cameraAgain');
    s = at(photo.state, 'bruyeres');
    const hour: Action = { type: 'clock', hand: 'h' };
    const minute: Action = { type: 'clock', hand: 'm' };
    // Without the minute hand: the hour hand turns, the other one is missing, and the right hour alone opens nothing.
    refused(s, minute, 'line.clockNoHand');
    const three = run(s, [hour, hour, hour]);
    expect([three.puz.clock, hasFlag(three, 'e42')]).toEqual([[3, 0], false]);
    s = apply(s, give('minuteHand', 'bruyeres.clock')).state;
    expect([hasFlag(s, 'hand_on'), hasItem(s, 'minuteHand')]).toEqual([true, false]);
    // Every setting of the two hands: only twenty to four opens the plaque.
    const opening: number[][] = [];
    for (let h = 0; h < 12; h++) {
      for (let m = 0; m < 12; m++) {
        // Minutes first for hour 3, so that 3:40 is the last setting reached.
        const st = run(s, [...Array.from({ length: h }, () => hour), ...Array.from({ length: m }, () => minute)]);
        if (hasFlag(st, 'e42')) opening.push([h, m]);
      }
    }
    // Hours first: 3:40 is reached at hour 3 and minute 8, and every later minute setting passed through it.
    expect(opening).toEqual([[3, 8], [3, 9], [3, 10], [3, 11]]);
    const done = run(s, [hour, hour, hour, ...Array.from({ length: 8 }, () => minute)]);
    expect([hasFlag(done, 'e42'), hasItem(done, 'fragmentStar'), done.puz.clock]).toEqual([true, true, [3, 8]]);
    expect(run(s, [hour, hour, hour, ...Array.from({ length: 7 }, () => minute)]).inventory).not.toContain('fragmentStar');
    // Once.
    expect(apply(done, minute).state).toBe(done);
    refused(done, verb('use', 'bruyeres.clock'), 'line.clockDone');
  });
  it('E43 and E44: the microphone, the badge, the briefcase', () => {
    const tea = at(chapter3('tea'), 'xeraco');
    expect(seen(tea, 'xeraco.pognon')).toBe(true);
    refused(tea, give('badge', 'xeraco.stageDoor'), 'line.stageNo');
    refused(at(tea, 'stadium'), verb('use', 'stadium.mic'), 'line.noPower');
    let s = apply(at(chapter3('tea', 'power'), 'stadium'), verb('use', 'stadium.mic')).state;
    expect(hasFlag(s, 'e43')).toBe(true);
    refused(s, verb('use', 'stadium.mic'), 'line.micDone');
    s = at(s, 'xeraco');
    expect(seen(s, 'xeraco.pognon')).toBe(false);
    // The door stays shut without the badge.
    expect(apply(s, exit('xeraco.stageDoor')).state.place).toBe('xeraco');
    s = apply(s, give('badge', 'xeraco.stageDoor')).state;
    expect([hasFlag(s, 'stage_open'), hasItem(s, 'badge')]).toEqual([true, false]);
    s = apply(s, exit('xeraco.stageDoor')).state;
    expect(s.place).toBe('backroom');
    for (const code of ['247', '724', '472', '427', '274', '000']) refused(s, { type: 'padlock', code }, 'line.briefcaseWrong');
    s = apply(s, { type: 'padlock', code: '742' }).state;
    expect([hasFlag(s, 'e44'), hasItem(s, 'dossier')]).toEqual([true, true]);
    refused(s, verb('use', 'backroom.briefcase'), 'line.briefcaseDone');
  });
  it('E45: the dossier and the three fragments end chapter 3; without the star nothing is given', () => {
    const noStar = at(chapter3('tea', 'power', 'briefcase'), 'mediaIn');
    refused(noStar, give('dossier', 'mediaIn.archibald'), 'line.archNeedStar');
    const s = at(chapter3('tea', 'power', 'cup', 'belts', 'clock', 'briefcase'), 'mediaIn');
    const r = apply(s, give('dossier', 'mediaIn.archibald'));
    expect([hasFlag(r.state, 'e45'), hasItem(r.state, 'torch'), hasItem(r.state, 'dossier'), r.state.scenes]).toEqual([true, true, true, ['cut07', 'end3']]);
    expect(r.state.inventory).toEqual(expect.arrayContaining(['fragmentTower', 'fragmentBoard', 'fragmentStar']));
    expect(currentChapter(drain(r.state))).toBe(4);
  });
});

describe('chapter 4 (AC-73 to AC-75, AC-86 to AC-89)', () => {
  const start = () => until('e45');
  const valve = (name: 'Tower' | 'Board' | 'Star') => verb('use', `gallery.valve${name}`);
  const rope = (name: 'Large' | 'Medium' | 'Small') => verb('use', `crypt.rope${name}`);
  const lit = () => run(start(), [travel('stadium'), verb('take', 'stadium.megaphone'), combine('megaphone', 'torch'), travel('street'), exit('street.door'), verb('use', 'home.alarm'), combine('battery', 'torchHalf')]);
  const opened = () => run(lit(), [travel('xeraco'), ask('bernard', 'padlock'), travel('lavoir'), give('padlockKey', 'lavoir.passage')]);
  const inGallery = () => apply(opened(), exit('lavoir.passage')).state;
  const inJunction = () => run(inGallery(), [valve('Board'), valve('Star'), valve('Tower'), exit('gallery.passage')]);
  const inRubble = () => run(inJunction(), [give('planFull', 'junction.rose'), give('compass', 'junction.rose'), exit('junction.tunnelRight')]);
  const inGuardians = () => run(inRubble(), [give('longRake', 'rubble.stones'), exit('rubble.passage')]);
  const inCrypt = () => run(drain(apply(until('e50'), give('loupe', 'chamber.base')).state), [exit('chamber.gate')]);

  it('E46: two batteries, from the megaphone and from the alarm clock, in either order (AC-73)', () => {
    let s = at(start(), 'lavoir');
    expect(seen(s, 'lavoir.passage')).toBe(true);
    // Before the end of chapter 3 there is no passage.
    expect(seen(at(until('e44'), 'lavoir'), 'lavoir.passage')).toBe(false);
    s = run(at(s, 'stadium'), [verb('take', 'stadium.megaphone'), travel('street'), exit('street.door')]);
    expect(s.place).toBe('home');
    const mega = apply(s, combine('torch', 'megaphone')).state;
    expect([hasItem(mega, 'torchHalf'), hasItem(mega, 'torch'), hasItem(mega, 'megaphone'), hasFlag(mega, 'e46')]).toEqual([true, false, true, false]);
    refused(mega, combine('megaphone', 'torchHalf'), 'line.megaEmpty');
    const alarm = apply(s, verb('use', 'home.alarm')).state;
    expect(hasItem(alarm, 'battery')).toBe(true);
    expect(sceneKey(alarm)).not.toBe(sceneKey(s));
    refused(alarm, verb('use', 'home.alarm'), 'line.alarmEmpty');
    const orders: Action[][] = [
      [combine('megaphone', 'torch'), verb('use', 'home.alarm'), combine('battery', 'torchHalf')],
      [verb('use', 'home.alarm'), combine('battery', 'torch'), combine('megaphone', 'torchHalf')],
    ];
    for (const order of orders) {
      const done = run(s, order);
      expect([hasFlag(done, 'e46'), hasItem(done, 'torchLit'), hasItem(done, 'torchHalf'), hasItem(done, 'battery'), hasItem(done, 'megaphone')]).toEqual([true, true, false, false, true]);
    }
  });
  it('the padlock of the passage opens with the key of Bernard, who guards the car in front of the Xéraco (AC-73)', () => {
    const s = lit();
    expect([seen(at(s, 'stadium'), 'stadium.bernard'), seen(at(s, 'xeraco'), 'xeraco.bernard')]).toEqual([false, true]);
    expect(seen(at(until('e44'), 'xeraco'), 'xeraco.bernard')).toBe(false);
    const locked = apply(at(s, 'lavoir'), exit('lavoir.passage'));
    expect([locked.state.place, lines(locked.out), locked.state.clues.includes('padlock')]).toEqual(['lavoir', ['line.padlockLavoir'], true]);
    let k = apply(at(s, 'xeraco'), ask('bernard', 'padlock')).state;
    expect([hasItem(k, 'padlockKey'), topics(k, 'bernard').includes('padlock')]).toEqual([true, false]);
    k = apply(at(k, 'lavoir'), give('padlockKey', 'lavoir.passage')).state;
    expect([hasFlag(k, 'lavoir_open'), hasItem(k, 'padlockKey')]).toEqual([true, false]);
    expect(apply(k, exit('lavoir.passage')).state.place).toBe('gallery');
    // Open but dark: without the lit torch the passage is refused.
    const dark: GameState = { ...k, inventory: [...k.inventory.filter((i) => i !== 'torchLit'), 'torch'] };
    expect(apply(dark, exit('lavoir.passage')).state.place).toBe('lavoir');
    refused(dark, give('torch', 'lavoir.passage'), 'line.torchDead');
  });
  it('E47: chessboard, star, tower; a wrong third turn sends Nico back and starts the count again', () => {
    const s = inGallery();
    expect([s.place, seen(s, 'gallery.passage')]).toEqual(['gallery', true]);
    expect(apply(s, exit('gallery.passage')).state.place).toBe('gallery');
    const names = ['Tower', 'Board', 'Star'] as const;
    const firing: string[] = [];
    for (const a of names) {
      for (const b of names) {
        for (const c of names) {
          const before = run(s, [valve(a), valve(b)]);
          const r = apply(before, valve(c));
          if (hasFlag(r.state, 'e47')) {
            firing.push(a + b + c);
            continue;
          }
          // A wrong third turn: back at the entrance, the count starts again, nothing else changes.
          expect(lines(r.out)).toEqual(['line.valveTurn', 'line.valvesFail']);
          expect([r.state.flags, r.state.inventory, r.state.puz.seq, r.state.place]).toEqual([s.flags, s.inventory, [], 'gallery']);
          expect(r.state.pos).toEqual(s.pos);
        }
      }
    }
    expect(firing).toEqual(['BoardStarTower']);
    // Star, chessboard, star, tower does not open: the failed third turn cleared the count.
    expect(hasFlag(run(s, [valve('Star'), valve('Board'), valve('Star'), valve('Tower')]), 'e47')).toBe(false);
    const open = run(s, [valve('Board'), valve('Star'), valve('Tower')]);
    refused(open, valve('Star'), 'line.valvesDone');
    expect(apply(open, exit('gallery.passage')).state.place).toBe('junction');
  });
  it('the junction: the plan and the compass on the wind rose, in either order, open the right tunnel (AC-86)', () => {
    const s = inJunction();
    expect(s.place).toBe('junction');
    expect(apply(s, exit('junction.tunnelRight')).state.place).toBe('junction');
    refused(s, verb('use', 'junction.tunnelLeft'), 'line.tunnelsLost');
    refused(s, verb('use', 'junction.tunnelMid'), 'line.tunnelsLost');
    const half = apply(s, give('planFull', 'junction.rose')).state;
    expect([hasFlag(half, 'oriented'), apply(half, exit('junction.tunnelRight')).state.place]).toEqual([false, 'junction']);
    const orders: ItemId[][] = [['planFull', 'compass'], ['compass', 'planFull']];
    for (const order of orders) {
      const o = run(s, order.map((i) => give(i, 'junction.rose')));
      expect([hasFlag(o, 'oriented'), hasItem(o, 'planFull'), hasItem(o, 'compass')]).toEqual([true, true, true]);
      expect(sceneKey(o)).not.toBe(sceneKey(s));
      refused(o, verb('use', 'junction.tunnelLeft'), 'line.tunnelLeftWrong');
      refused(o, verb('use', 'junction.tunnelMid'), 'line.tunnelMidWrong');
      expect(apply(o, exit('junction.tunnelRight')).state.place).toBe('rubble');
    }
  });
  it('the rubble: the stones are too high for the hands, the long rake clears the way (AC-86)', () => {
    const s = inRubble();
    expect(s.place).toBe('rubble');
    expect(apply(s, exit('rubble.passage')).state.place).toBe('rubble');
    expect(apply(s, verb('look', 'rubble.stones')).state.clues).toContain('rubbleHigh');
    const c = apply(s, give('longRake', 'rubble.stones')).state;
    expect([hasFlag(c, 'rubble_clear'), hasItem(c, 'longRake')]).toEqual([true, true]);
    expect(sceneKey(c)).not.toBe(sceneKey(s));
    expect(apply(c, exit('rubble.passage')).state.place).toBe('guardians');
  });
  it('E48: each fragment in its own socket only', () => {
    let s = inGuardians();
    refused(s, { type: 'ring', part: 'piece' }, 'line.ringsLocked');
    const sockets = [['fragmentTower', 'Tower'], ['fragmentBoard', 'Board'], ['fragmentStar', 'Star']] as const;
    for (const [item] of sockets) for (const [, name] of sockets) if (!name.toLowerCase().includes(item.slice(8).toLowerCase())) refused(s, give(item, `guardians.socket${name}`), 'line.socketWrong');
    for (const [item, name] of sockets) {
      expect(hasFlag(s, 'e48')).toBe(false);
      s = apply(s, give(item, `guardians.socket${name}`)).state;
      expect([hasItem(s, item), hasFlag(s, `socket.${name.toLowerCase()}`)]).toEqual([false, true]);
    }
    expect(hasFlag(s, 'e48')).toBe(true);
  });
  it('E49: large, small, medium bells, the knight and twenty to four; the rings keep their setting', () => {
    const s = run(inGuardians(), [give('fragmentTower', 'guardians.socketTower'), give('fragmentBoard', 'guardians.socketBoard'), give('fragmentStar', 'guardians.socketStar')]);
    const bell = (b: 'l' | 's' | 'm'): Action => ({ type: 'ring', part: 'bell', bell: b });
    const turn = (part: 'piece' | 'h' | 'm', n: number): Action[] => Array.from({ length: n }, (): Action => ({ type: 'ring', part }));
    const set = (bells: string, piece: number, h: number, m: number) => run(s, [...turn('piece', piece), ...turn('h', h), ...turn('m', m), ...[...bells].map((b) => bell(b as 'l' | 's' | 'm'))]);
    expect(hasFlag(set('lsm', 2, 3, 8), 'e49')).toBe(true);
    // One ring wrong at a time.
    for (const wrong of [set('lms', 2, 3, 8), set('sml', 2, 3, 8), set('lsm', 1, 3, 8), set('lsm', 3, 3, 8), set('lsm', 2, 4, 8), set('lsm', 2, 3, 7), set('ls', 2, 3, 8)]) expect(hasFlag(wrong, 'e49')).toBe(false);
    // Earlier bells do not matter: the last three count.
    expect(hasFlag(set('mmlsm', 2, 3, 8), 'e49')).toBe(true);
    // The rings stay as they were left.
    const left = run(s, [...turn('piece', 2), ...turn('h', 3), exit('guardians.back'), exit('rubble.passage')]);
    expect([left.place, left.puz.ringPiece, left.puz.ringClock]).toEqual(['guardians', 2, [3, 0]]);
    const open = run(left, [...turn('m', 8), bell('l'), bell('s'), bell('m')]);
    expect(hasFlag(open, 'e49')).toBe(true);
    expect(apply(open, exit('guardians.door')).state.place).toBe('chamber');
    refused(open, verb('use', 'guardians.rings'), 'line.ringsDone');
    expect(apply(open, bell('l')).state).toBe(open);
  });
  it('E50: only the bucket of soapy water stands in for the copper bucket; Pognon shuts the door; the magnifying glass finds the deed (AC-75, AC-87)', () => {
    let s = at(until('e49'), 'chamber');
    const copper = apply(s, verb('take', 'chamber.copper'));
    expect(lines(copper.out)).toEqual(['line.copperBack.a', 'line.copperBack.b']);
    expect([copper.state.flags, copper.state.inventory]).toEqual([s.flags, s.inventory]);
    for (const item of s.inventory.filter((i) => i !== 'bucketSoapy')) refused(s, give(item, 'chamber.pedestal'), 'line.tooLight');
    refused(s, give('loupe', 'chamber.base'), 'line.baseNotNow');
    expect([seen(s, 'chamber.archibald'), seen(s, 'chamber.zoe'), seen(s, 'chamber.gate')]).toEqual([false, false, true]);
    expect(apply(s, exit('chamber.gate')).state.place).toBe('chamber');
    s = apply(s, give('bucketSoapy', 'chamber.pedestal')).state;
    expect([hasFlag(s, 'e50'), hasFlag(s, 'shut'), hasItem(s, 'bucketSoapy'), s.scenes, seen(s, 'chamber.copper'), seen(s, 'chamber.bucket')]).toEqual([true, true, false, ['cut08'], false, true]);
    expect(s.inventory.some((i) => /copper/i.test(i))).toBe(false);
    s = drain(s);
    // Trapped: the door of the guardians is shut, and the map leads nowhere.
    const trapped = apply(s, travel('centre'));
    expect([trapped.state.place, lines(trapped.out)]).toEqual(['chamber', ['line.trapped']]);
    expect(apply(s, exit('chamber.door')).state.place).toBe('chamber');
    expect(apply(s, exit('chamber.gate')).state.place).toBe('chamber');
    // Archibald and Zoé are in the chamber; Archibald repeats his hint.
    expect([seen(s, 'chamber.archibald'), seen(s, 'chamber.zoe')]).toEqual([true, true]);
    expect([topics(s, 'archibald'), topics(s, 'zoe')]).toEqual([expect.arrayContaining(['search']), expect.arrayContaining(['pognon'])]);
    expect(topicsOf(s, 'archibald').find((t) => t.id === 'search')?.lines.map((l) => l.key)).toEqual(['cut08.archibald2']);
    s = apply(s, give('loupe', 'chamber.base')).state;
    expect([hasFlag(s, 'deedFound'), hasFlag(s, 'e51'), hasItem(s, 'deed'), hasItem(s, 'petition'), hasItem(s, 'loupe'), s.scenes]).toEqual([true, false, true, true, true, ['cut09']]);
    s = drain(s);
    expect(currentChapter(s)).toBe(4);
    expect([topics(s, 'archibald'), topics(s, 'zoe')]).toEqual([expect.arrayContaining(['way']), expect.arrayContaining(['bemol'])]);
    expect(apply(s, ask('zoe', 'bemol')).state.clues).toContain('bemolMelody');
    expect(apply(s, exit('chamber.gate')).state.place).toBe('crypt');
  });
  it('E51: in the crypt, the bells small, medium, large call Monsieur Bémol, and no other order (AC-88)', () => {
    const s = inCrypt();
    expect(s.place).toBe('crypt');
    expect(apply(s, verb('look', 'crypt.hole')).state.clues).toContain('bellNotes');
    expect(apply(s, exit('crypt.trapdoor')).state.place).toBe('crypt');
    expect(apply(s, travel('centre')).state.place).toBe('crypt');
    const names = ['Large', 'Medium', 'Small'] as const;
    const firing: string[] = [];
    for (const a of names) for (const b of names) for (const c of names) if (hasFlag(run(s, [rope(a), rope(b), rope(c)]), 'e51')) firing.push(a + b + c);
    expect(firing).toEqual(['SmallMediumLarge']);
    // Earlier pulls do not matter: the last three count.
    expect(hasFlag(run(s, [rope('Large'), rope('Small'), rope('Medium'), rope('Large')]), 'e51')).toBe(true);
    const r = apply(run(s, [rope('Small'), rope('Medium')]), rope('Large'));
    expect([hasFlag(r.state, 'e51'), hasFlag(r.state, 'shut'), r.state.scenes]).toEqual([true, true, ['cut11', 'end4']]);
    const out = drain(r.state);
    expect(currentChapter(out)).toBe(5);
    refused(out, rope('Large'), 'line.ropesDone');
    expect(apply(out, exit('crypt.trapdoor')).state.place).toBe('church');
  });
  it('the model of the Pognon Palace leaves the backroom at E51 (AC-89)', () => {
    expect(seen(at(until('e50'), 'backroom'), 'backroom.model')).toBe(true);
    expect(seen(at(until('e51'), 'backroom'), 'backroom.model')).toBe(false);
  });
  it('the scripted way plays chapter 4 from its start to E51', () => {
    expect(hasFlag(run(start(), CHAPTER4), 'e51')).toBe(true);
  });
});

describe('fixes of the replay of 2026-12-24/25 (AC-90)', () => {
  it('the thermos fills with hot water at Loulou as at his kiosk', () => {
    const s = apply(at(until('e34'), 'chess'), ask('gerard', 'thermos')).state;
    for (const spot of ['park.kiosk', 'park.loulou']) {
      const r = apply(at(s, 'park'), give('thermos', spot));
      expect([spot, hasItem(r.state, 'thermosHot'), hasItem(r.state, 'thermos')]).toEqual([spot, true, false]);
    }
  });
  it('Gérard says Loulou has hot water, the camera names its flash, the pedestal suggests no full bucket', () => {
    expect(storyText('fr', 'dlg.gerard.thermos.a2')).toMatch(/Loulou.*eau chaude/);
    expect(storyText('en', 'dlg.gerard.thermos.a2')).toMatch(/Loulou.*hot water/);
    expect(storyText('fr', 'item.camera.look')).toMatch(/flash/);
    expect(storyText('en', 'item.camera.look')).toMatch(/flash/);
    expect(storyText('fr', 'line.copperBack.b')).not.toMatch(/seau plein/i);
    expect(storyText('en', 'line.copperBack.b')).not.toMatch(/full (bucket|pail)/i);
  });
});

describe('the epilogue (AC-76)', () => {
  const start = () => until('e51');
  const spot = (who: CharacterId, s: GameState) => HOTSPOTS.find((h) => h.who === who && isVisible({ ...s, place: h.place }, h)) as Hotspot;
  const sign = (s: GameState, who: CharacterId) => apply(at(s, spot(who, s).place), ask(who, 'sign')).state;

  it('each of the eight characters signs once, and the fifth signature completes the petition (E52)', () => {
    expect(SIGNERS).toHaveLength(8);
    expect(SIGNATURES_NEEDED).toBe(5);
    // Nobody signs before the deed is found.
    for (const who of SIGNERS) expect([who, topics(until('e50'), who).includes('sign')]).toEqual([who, false]);
    let s = start();
    SIGNERS.forEach((who, i) => {
      expect([who, topics(s, who).includes('sign')]).toEqual([who, true]);
      s = sign(s, who);
      expect([who, hasFlag(s, signatureFlag(who)), topics(s, who).includes('sign')]).toEqual([who, true, false]);
      expect([i, hasFlag(s, 'e52')]).toEqual([i, i + 1 >= SIGNATURES_NEEDED]);
    });
    // Any five of them do: the last five too.
    let last = start();
    for (const who of SIGNERS.slice(3)) last = sign(last, who);
    expect(hasFlag(last, 'e52')).toBe(true);
  });
  it('E53 to E55: the dossier, the deed, then the complete petition, in that order', () => {
    const four = SIGNERS.slice(0, 4).reduce(sign, start());
    let s = at(four, 'hall');
    expect(claims(s)).toEqual(['claim1']);
    // Anything but the dossier against the first claim.
    for (const item of s.inventory.filter((i) => i !== 'dossier')) refused(s, give(item, 'hall.pognon'), 'line.claimWrong');
    s = apply(s, give('dossier', 'hall.pognon')).state;
    expect([hasFlag(s, 'e53'), hasItem(s, 'dossier'), claims(s)]).toEqual([true, true, ['claim2']]);
    for (const item of s.inventory.filter((i) => i !== 'deed')) refused(s, give(item, 'hall.pognon'), 'line.claimWrong');
    s = apply(s, give('deed', 'hall.pognon')).state;
    expect([hasFlag(s, 'e54'), hasItem(s, 'deed'), claims(s)]).toEqual([true, true, ['claim3']]);
    // Four signatures are not enough.
    refused(s, give('petition', 'hall.pognon'), 'line.petitionShort');
    for (const item of s.inventory.filter((i) => i !== 'petition')) refused(s, give(item, 'hall.pognon'), 'line.claimWrong');
    s = sign(s, SIGNERS[4]);
    // Complete, but not yet stamped by Madame Tampon.
    refused(at(s, 'hall'), give('petition', 'hall.pognon'), 'line.petitionUnstamped');
    s = at(apply(at(s, 'mairie'), give('petition', 'mairie.tampon')).state, 'hall');
    const end = apply(s, give('petition', 'hall.pognon'));
    expect([hasFlag(end.state, 'e55'), end.state.scenes, isFinished(end.state)]).toEqual([true, ['cut10', 'end5'], true]);
    expect(end.out).toContainEqual(expect.objectContaining({ t: 'chapterDone', chapter: 5 }));
    expect(seen(drain(end.state), 'hall.pognon')).toBe(false);
  });
  it('the hall opens on the evening of the vote only', () => {
    expect(apply(at(until('e50'), 'xeraco'), exit('xeraco.mainDoors')).state.place).toBe('xeraco');
    expect(apply(at(start(), 'xeraco'), exit('xeraco.mainDoors')).state.place).toBe('hall');
  });
});

describe('decoys of chapters 2 and 3 (AC-77)', () => {
  const decoys = DECOYS.filter((d) => !DECOYS1.includes(d));
  const spots = HOTSPOTS.filter((h) => h.take && decoys.includes(h.take));
  const uses = (item: ItemId) =>
    RULES.filter(
      (r) => ('use' in r.on && r.on.use === item) || ('combine' in r.on && r.on.combine.includes(item)) || ('inspect' in r.on && r.on.inspect === item) || (r.if?.has ?? []).includes(item),
    );
  const holding = () => spots.reduce((s, h) => apply(at(s, h.place), verb('take', h.id)).state, until('e34'));

  it('there are eight of them, four per chapter, each one can be picked up', () => {
    expect([...decoys].sort()).toEqual(['cone', 'glove', 'goldPen', 'iceStick', 'judoFlyer', 'lifebuoy', 'pinecone', 'resin']);
    expect(spots.map((h) => h.take).sort()).toEqual([...decoys].sort());
    expect(holding().inventory).toEqual(expect.arrayContaining(decoys));
    expect(DECOYS).not.toContain('limeBlossom');
    expect(DECOYS).not.toContain('megaphone');
  });
  it.each(decoys)('%s has a look line and one dedicated gag, and no rule changes the state with it', (item) => {
    const s = holding();
    expect(lines(apply(s, { type: 'inspect', item }).out)).toEqual([`item.${item}.look`]);
    const rules = uses(item);
    expect(rules).toHaveLength(1);
    const rule = rules[0];
    expect(rule.do.every((fx) => 'say' in fx)).toBe(true);
    if (!('use' in rule.on)) throw new Error('a gag is a use on a hotspot');
    const there = at(s, (hotspotOf(rule.on.on) as Hotspot).place);
    expect(findRule(there, rule.on)).toBe(rule);
    refused(there, give(item, rule.on.on), `line.gag.${item}`);
  });
  it('the scripted solution uses the lime blossom and the megaphone, and never holds a decoy', () => {
    let s = newGame();
    const held = new Set<ItemId>();
    for (const a of SOLUTION) {
      s = apply(s, a).state;
      for (const i of s.inventory) held.add(i);
    }
    expect([held.has('limeBlossom'), held.has('megaphone')]).toEqual([true, true]);
    expect([...held].filter((i) => DECOYS.includes(i))).toEqual([]);
  });
});

describe('a new day starts at home (AC-94)', () => {
  // The solution played until the given event, its scenes still to watch.
  const reach = (event: EventId): GameState => {
    let s = newGame();
    for (const a of SOLUTION) {
      s = apply(s, a).state;
      if (hasFlag(s, event)) return s;
    }
    throw new Error(`event ${event} never happens`);
  };
  it.each([['e20', 'end1'], ['e34', 'end2']] as const)('after the night that follows %s, Nico wakes up at home once the chapter screen is closed', (event, ending) => {
    let s = reach(event);
    const before = s.place;
    expect(before).not.toBe('home');
    // The cutscene and the chapter screen play where the chapter ended.
    while (s.scenes[0] !== ending) s = apply(s, { type: 'sceneDone' }).state;
    expect(s.place).toBe(before);
    const r = apply(s, { type: 'sceneDone' });
    expect(r.state.scenes).toEqual([]);
    expect(r.state.place).toBe('home');
    expect(r.out).toContainEqual({ t: 'place', id: 'home' });
    // Nothing else moved: same flags, same inventory, and the map is still open.
    expect([r.state.flags, r.state.inventory]).toEqual([s.flags, s.inventory]);
    expect(apply(r.state, { type: 'travel', place: 'centre' }).state.place).toBe('centre');
  });
  it.each([['e45', 'end3'], ['e51', 'end4']] as const)('after %s no night passes at home: Nico stays where he is', (event, ending) => {
    let s = reach(event);
    const before = s.place;
    while (s.scenes[0] !== ending) s = apply(s, { type: 'sceneDone' }).state;
    expect(apply(s, { type: 'sceneDone' }).state.place).toBe(before);
  });
});

describe('one day per chapter (AC-85)', () => {
  const lookAt = (s: GameState, id: string) => lines(apply(at(s, (hotspotOf(id) as Hotspot).place), verb('look', id)).out);

  it('the billboard of the centre counts the days to the presentation: plain, then orange band (E20), then red band (E34)', () => {
    expect(lookAt(until('e19'), 'centre.billboard')).toEqual(['look.centre.billboard']);
    expect(lookAt(until('e20'), 'centre.billboard')).toEqual(['look.centre.billboard.e20']);
    expect(lookAt(until('e34'), 'centre.billboard')).toEqual(['look.centre.billboard.e34']);
    const key = (e: EventId) => sceneKey(at(until(e), 'centre'));
    expect(new Set([key('e19'), key('e20'), key('e34')]).size).toBe(3);
  });

  it('the band of the billboard says two days in orange (E20), then tomorrow evening in red (E34), in both languages', () => {
    expect(storyText('fr', 'look.centre.billboard.e20')).toMatch(/bande orange.*dans deux jours/);
    expect(storyText('fr', 'look.centre.billboard.e34')).toMatch(/rouge.*demain soir/);
    expect(storyText('en', 'look.centre.billboard.e20')).toMatch(/orange band.*in two days/);
    expect(storyText('en', 'look.centre.billboard.e34')).toMatch(/red.*tomorrow evening/);
    // A pixel in the middle of the band, left of the white dashes (billboard inner area 211,17 68x44).
    const bandPixel = (e: EventId) => paintScene(at(until(e), 'centre')).get(212, 52);
    expect(bandPixel('e19')).not.toBe(C.orange);
    expect(bandPixel('e19')).not.toBe(C.red);
    expect(bandPixel('e20')).toBe(C.orange);
    expect(bandPixel('e34')).toBe(C.red);
  });

  it('the heap of leaves raked in the morning lies by the church from chapter 2 on, even once the rake is taken', () => {
    const before = at(until('e19'), 'church');
    const after = run(at(until('e20'), 'church'), [verb('take', 'church.rake')]);
    expect(hasItem(after, 'rake')).toBe(true);
    expect(sceneKey(after)).not.toBe(sceneKey(before));
  });

  it('each chapter end tells the day, counting down to the presentation, in both languages', () => {
    const days = ['chapter.1.day', 'chapter.2.day', 'chapter.3.day', 'chapter.4.day'];
    expect(days.map((k) => storyText('fr', k))).toEqual([
      expect.stringMatching(/^Le lendemain matin\..*deux jours/),
      expect.stringMatching(/^Le surlendemain\..*une journée/),
      expect.stringMatching(/^La nuit même\..*Demain soir/),
      expect.stringMatching(/^Le lendemain soir/),
    ]);
    expect(days.map((k) => storyText('en', k))).toEqual([
      expect.stringMatching(/^The next morning\..*two days/),
      expect.stringMatching(/^The day after\..*One day left/),
      expect.stringMatching(/^That same night\..*Tomorrow evening/),
      expect.stringMatching(/^The next evening/),
    ]);
    expect(storyText('fr', 'cut01.2')).toMatch(/dans trois jours/);
    expect(storyText('en', 'cut01.2')).toMatch(/in three days/);
  });

  it.each([
    ['church.rake', /ce matin/, /this morning/],
    ['archives.tornPhoto', /hier soir/, /last night/],
  ] as const)('%s: its look line says why it is there now, in both languages', (id, fr, en) => {
    expect(storyText('fr', `look.${id}`)).toMatch(fr);
    expect(storyText('en', `look.${id}`)).toMatch(en);
  });
  it('the colander, the ribbon and the flat stone, there from the start, have look lines with no time word', () => {
    for (const id of ['mairie.ribbon', 'home.colander', 'lavoir.slate']) {
      expect(storyText('fr', `look.${id}`)).not.toMatch(/hier|ce matin|cette nuit|ce soir/i);
      expect(storyText('en', `look.${id}`)).not.toMatch(/last night|yesterday|this morning|tonight/i);
    }
  });
});

describe('the night of chapter 4, Madame Tampon and the threads of the story (AC-91 to AC-93)', () => {
  const differs = (a: GameState, b: GameState) => {
    const x = paintScene(a).data;
    const y = paintScene(b).data;
    return x.some((v, i) => v !== y[i]);
  };
  it('night falls at E45 and ends at E51: nobody at their post, the doors closed, the town drawn by night (AC-91)', () => {
    const day = until('e44');
    const night = until('e45');
    const after = until('e51');
    expect([hasFlag(day, 'night'), hasFlag(night, 'night'), hasFlag(after, 'night')]).toEqual([false, true, false]);
    const people = [['bakery', 'baker'], ['music', 'bemol'], ['school', 'balai'], ['park', 'loulou'], ['chess', 'gerard'], ['lake', 'zoe'], ['stadium', 'gazon'], ['gym', 'sifflet'], ['dojo', 'tatami']] as const;
    for (const [place, who] of people) {
      const id = `${place}.${who}`;
      expect([id, seen(at(day, place), id), seen(at(night, place), id), seen(at(after, place), id)]).toEqual([id, true, false, true]);
    }
    // Those who are up that night.
    expect([seen(at(night, 'xeraco'), 'xeraco.bernard'), seen(at(night, 'mediaIn'), 'mediaIn.archibald')]).toEqual([true, true]);
    const doors = [['centre', 'centre.bakeryDoor'], ['centre', 'centre.mairieDoor'], ['stadium', 'stadium.gymDoor'], ['stadium', 'stadium.dojoDoor']] as const;
    for (const [place, door] of doors) {
      const r = apply(at(night, place), exit(door));
      expect([door, r.state.place, lines(r.out)]).toEqual([door, place, [`locked.${door}`]]);
      expect(apply(at(day, place), exit(door)).state.place).not.toBe(place);
      expect(apply(at(after, place), exit(door)).state.place).not.toBe(place);
    }
    // Nico's home stays open: the alarm clock is there.
    expect(run(night, [travel('street'), exit('street.door')]).place).toBe('home');
    const byDay: GameState = { ...night, flags: night.flags.filter((f) => f !== 'night') };
    for (const place of ['street', 'home', 'centre', 'lavoir', 'church', 'stadium', 'xeraco', 'park'] as const) {
      expect([place, sceneKey(at(night, place)).endsWith('|night'), sceneKey(at(byDay, place)).includes('night')]).toEqual([place, true, false]);
      expect([place, differs(at(night, place), at(byDay, place))]).toEqual([place, true]);
    }
    // Under the ground the torch makes the light: no night there.
    for (const place of ['gallery', 'junction', 'rubble', 'guardians', 'chamber', 'crypt'] as const) {
      expect([place, sceneKey(at(night, place)).includes('night'), differs(at(night, place), at(byDay, place))]).toEqual([place, false, false]);
    }
    expect(sceneKey(at(after, 'centre'))).not.toContain('night');
  });
  it('Madame Tampon is back at E51 and stamps the complete petition; Pognon refuses it without the stamp (AC-92)', () => {
    expect([seen(at(until('e06'), 'mairie'), 'mairie.tampon'), seen(at(until('e07'), 'mairie'), 'mairie.tampon'), seen(at(until('e50'), 'mairie'), 'mairie.tampon')]).toEqual([true, false, false]);
    const back = at(until('e51'), 'mairie');
    expect(seen(back, 'mairie.tampon')).toBe(true);
    refused(back, give('petition', 'mairie.tampon'), 'line.stampShort');
    const full = until('e52');
    expect(goalsOf(full).filter((g) => !g.done).map((g) => g.id)).toEqual(['stamp', 'stop']);
    const toHall = [travel('xeraco'), exit('xeraco.mainDoors'), give('dossier', 'hall.pognon'), give('deed', 'hall.pognon')];
    const unstamped = run(full, toHall);
    expect(hasFlag(unstamped, 'e54')).toBe(true);
    refused(unstamped, give('petition', 'hall.pognon'), 'line.petitionUnstamped');
    const stamp = apply(at(full, 'mairie'), give('petition', 'mairie.tampon'));
    expect([hasFlag(stamp.state, 'stamped'), hasItem(stamp.state, 'petition'), lines(stamp.out)]).toEqual([true, true, ['line.stamp.a', 'line.stamp.b', 'line.stamp.c']]);
    refused(stamp.state, give('petition', 'mairie.tampon'), 'line.stampDone');
    expect(lines(apply(stamp.state, { type: 'inspect', item: 'petition' }).out)).toEqual(['item.petition.stamped.look']);
    const end = run(stamp.state, [...toHall, give('petition', 'hall.pognon')]);
    expect([hasFlag(end, 'e55'), end.scenes]).toEqual([true, ['cut10', 'end5']]);
  });
  it('the threads of the story are tied (AC-93)', () => {
    // The first claim: the ground is a sponge, the car park would sink.
    expect([storyText('fr', 'line.e53.a'), storyText('en', 'line.e53.a')]).toEqual([expect.stringMatching(/éponge/), expect.stringMatching(/sponge/)]);
    // Pognon waited for someone to open the door, and tears a fragment out as he leaves: the slab stays down for good.
    expect(storyText('fr', 'cut08.2')).toMatch(/ouvert la porte/);
    expect(storyText('fr', 'cut08.7')).toMatch(/arrache.*fragment/);
    const out = at(until('e51'), 'guardians');
    const door = apply(out, exit('guardians.door'));
    expect([hasFlag(out, 'shut'), door.state.place, lines(door.out)]).toEqual([true, 'guardians', ['line.guardiansDown']]);
    // The pail read aloud makes the hall laugh; the only seal is the stamp of the town hall.
    expect([storyText('fr', 'cut10.0'), storyText('fr', 'cut10.1'), storyText('fr', 'cut10.tampon')]).toEqual([expect.stringMatching(/Sceau de Bruguières/), expect.stringMatching(/«.Seau de Bruguières\..»/), expect.stringMatching(/sceau/)]);
    expect([storyText('en', 'cut10.0'), storyText('en', 'cut10.1'), storyText('en', 'cut10.tampon')]).toEqual([expect.stringMatching(/Seal of Bruguières/), expect.stringMatching(/Pail of Bruguières/), expect.stringMatching(/seal/)]);
    // Who the guardians were, Nico's grandfather, Zoé, Monsieur Niveau.
    expect(topics(until('e20'), 'archibald')).toContain('keepers');
    expect(storyText('fr', 'dlg.archibald.keepers.a1')).toMatch(/1850.*sonneur.*table d.échecs.*école/);
    expect(storyText('fr', 'cut09.6')).toMatch(/grand-père/);
    expect(storyText('fr', 'cut10.zoe')).toMatch(/journal/);
    expect(storyText('fr', 'cut10.niveau')).toMatch(/Niveau.*café/);
  });
});
