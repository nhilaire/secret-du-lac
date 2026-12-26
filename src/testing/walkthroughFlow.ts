// Builds the Maestro walkthrough of the whole game from the engine's solution (src/game/solution.ts), so that the
// flow cannot drift from the rules: a Jest test compares it with .maestro/06-walkthrough.yaml (UPDATE_FLOWS=1
// rewrites the file). The flow plays like a player: taps on hotspots, verbs, inventory items, map pins and the
// small mechanisms; it taps the line banner until nothing is being said.
import { apply, dialogueOf, hasFlag, holds, mapPins, newGame, visibleHotspots } from '../game/core';
import { hotspotOf } from '../game/data/places';
import { CUTSCENES } from '../game/data/story';
import { inventoryPage } from '../game/layout';
import { SOLUTION } from '../game/solution';
import { Action, CLOSE_ON_SOLVE, CharacterId, EventId, GameState, ItemId, Out, ViewId } from '../game/types';

const APP_ID = 'io.github.nhilaire.secretdulac';

const tap = (id: string) => `- tapOn:\n    id: "${id}"`;
const longPress = (id: string) => `- longPressOn:\n    id: "${id}"`;
const waitFor = (id: string, timeout = 20000) => `- extendedWaitUntil:\n    visible:\n      id: "${id}"\n    timeout: ${timeout}`;
const shot = (name: string) => `- takeScreenshot: ${name}`;
const calm = () => waitFor('scene-calm');
// Lines are being said (after a walk, or in a cutscene): tap until all is calm. While a line shows, the whole
// screen passes to the next one (a tap in the first second of a line is ignored by the game, the loop taps again).
// The tap aims at the bottom edge of the screen, under the inventory slots, where a tap does nothing once the line is
// gone: aimed at the banner, a tap that arrives just after the line has ended selects the item under it.
const NEUTRAL_POINT = '50%,99%';
// Over a board (chessboard, carved stone) the bottom edge is a square: there the tap aims at the right edge of the
// screen, beside the board and its side column.
const BOARD_POINT = '99%,50%';
const BOARDS: readonly ViewId[] = ['chess', 'stone'];
const readLines = (point = NEUTRAL_POINT) => `- repeat:\n    while:\n      notVisible:\n        id: "scene-calm"\n    commands:\n      - tapOn:\n          point: "${point}"`;

// Views that stay open while the player works on them, and the action that belongs to each.
const MECHANISMS: Partial<Record<Action['type'], ViewId>> = {
  drawer: 'cabinet',
  pianoKey: 'piano',
  padlock: 'padlock',
  rope: 'ropes',
  chessMove: 'chess',
  chessPlace: 'chess',
  stone: 'stone',
  seq: 'belts',
  clock: 'clock',
  ring: 'rings',
};
const ALL_MECHANISMS: readonly ViewId[] = [...Object.values(MECHANISMS), 'briefcase'];
const isMechanism = (view: ViewId) => ALL_MECHANISMS.includes(view);
// The view an action is done in (the lock of the briefcase is the padlock of the back room).
const mechanismOf = (a: Action, s: GameState): ViewId | null => (a.type === 'padlock' && s.place === 'backroom' ? 'briefcase' : (MECHANISMS[a.type] ?? null));
const isEvent = (flag: string) => /^e\d\d$/.test(flag);
// The hotspot that opens a view again when the solution goes on in it after it has closed.
const REOPEN: Partial<Record<ViewId, string>> = { chess: 'chess.table' };

// Screenshots taken once the step at this index is done (readme-N-<name> ones go to the README).
function screenshots(): Record<number, string> {
  const at = (test: (a: Action) => boolean) => SOLUTION.findIndex(test);
  return {
    [at((a) => a.type === 'verb' && a.hotspot === 'street.envelope')]: 'walk-01-envelope',
    [at((a) => a.type === 'verb' && a.hotspot === 'centre.coin')]: 'readme-2-centre',
    [at((a) => a.type === 'drawer' && a.n === 21)]: 'walk-02-cabinet',
    [at((a) => a.type === 'use' && a.hotspot === 'lavoir.mossStone')]: 'walk-03-inscription',
    [at((a) => a.type === 'pianoKey')]: 'walk-04-piano',
    [at((a) => a.type === 'rope' && a.rope === 'l')]: 'walk-05-ropes',
    [at((a) => a.type === 'chessMove' && a.from === 'd3' && a.to === 'd8')]: 'walk-06-chess-problem',
    [at((a) => a.type === 'chessPlace' && a.piece === 'B')]: 'walk-07-chess-placing',
    [at((a) => a.type === 'stone' && a.square === 'b5')]: 'walk-08-stone',
    [at((a) => a.type === 'seq' && a.id === 'moon')]: 'walk-09-belts',
    [at((a) => a.type === 'use' && a.hotspot === 'bruyeres.clock')]: 'walk-10-clock',
    [at((a) => a.type === 'verb' && a.hotspot === 'backroom.briefcase')]: 'walk-11-briefcase',
    [at((a) => a.type === 'ring' && a.part === 'piece')]: 'walk-12-rings',
    [at((a) => a.type === 'use' && a.hotspot === 'guardians.socketStar')]: 'walk-13-guardians',
  };
}

class Band {
  page = 0;

  // Taps on "more" until the item is on the current page.
  reach(state: GameState, item: ItemId): string[] {
    const taps: string[] = [];
    for (let guard = 0; guard < 5; guard++) {
      const view = inventoryPage(state.inventory, this.page);
      if (view.items.includes(item)) return taps;
      taps.push(tap('inv-more'));
      this.page = (this.page + 1) % view.pages;
    }
    throw new Error(`item ${item} not reachable in the band`);
  }
}

const spot = (id: string) => `${hotspotOf(id)?.kind === 'exit' ? 'exit' : 'hs'}-${id}`;

// The taps of one action (what comes after them is decided from the engine's answer).
function gesture(a: Action, state: GameState, band: Band): string[] {
  switch (a.type) {
    case 'exit':
      return [tap(spot(a.hotspot))];
    case 'verb':
      return [tap(spot(a.hotspot)), tap(`verb-${a.verb}`)];
    case 'use':
      return [...band.reach(state, a.item), tap(`inv-${a.item}`), waitFor(`selected-${a.item}`, 5000), tap(spot(a.hotspot))];
    case 'combine':
      return [...band.reach(state, a.a), tap(`inv-${a.a}`), waitFor(`selected-${a.a}`, 5000), ...band.reach(state, a.b), tap(`inv-${a.b}`)];
    case 'inspect':
      return [...band.reach(state, a.item), longPress(`inv-${a.item}`)];
    case 'travel':
      return [tap('game-map'), waitFor('map', 5000), tap(`pin-${a.place}`), tap(`pin-${a.place}`), waitFor(`place-${a.place}`)];
    case 'topic':
      return [tap(`topic-${a.topic}`)];
    case 'drawer':
      return [tap(`drawer-${a.n}`)];
    case 'pianoKey':
      return [tap(`piano-${a.key}`)];
    case 'padlock':
      return [...a.code.split('').flatMap((d, i) => Array.from({ length: Number(d) }, () => tap(`padlock-up-${i}`))), tap('padlock-open')];
    case 'rope':
      return [tap(`rope-${a.rope}`)];
    case 'chessMove':
      return [tap(`chess-${a.from}`), tap(`chess-${a.to}`)];
    case 'chessPlace':
      return a.square === null ? [] : [tap(`tray-${a.piece}`), tap(`chess-${a.square}`)];
    case 'stone':
      return [tap(`stone-${a.square}`)];
    case 'seq':
      return [tap(`belt-${a.id}`)];
    case 'clock':
      return [tap(`clock-${a.hand}`)];
    case 'ring':
      return [tap(a.part === 'bell' ? `ring-bell-${a.bell}` : a.part === 'piece' ? 'ring-piece' : `ring-${a.part}`)];
    default:
      return [];
  }
}

// The steps of the solution, up to the end or until `stopAt` has happened.
export function walkthroughSteps(stopAt?: EventId): string[] {
  const band = new Band();
  const shots = screenshots();
  let state = newGame();
  // The mechanism view currently open on screen.
  let open: ViewId | null = null;
  // The character whose topics are on screen.
  let talking: CharacterId | null = null;
  const steps: string[] = [];
  const stillTalking = (s: GameState) => talking !== null && visibleHotspots(s).some((h) => h.who === talking) && holds(s, dialogueOf(talking).if);

  let stopped = false;

  SOLUTION.forEach((a, i) => {
    if (stopped) return;
    if (a.type === 'sceneDone') {
      const scene = state.scenes[0];
      // A cutscene is read by the loop that follows the action which started it; the end screens have a button,
      // and the game goes on behind them.
      const chapter = /^end(\d)$/.exec(scene ?? '')?.[1];
      if (chapter) {
        steps.push(
          waitFor(`chapter-end-${chapter}`),
          // The ending animation shows its button « Fin » last.
          ...(chapter === '5' ? [waitFor('chapter-next')] : []),
          '- assertVisible:\n    id: "chapter-time"',
          '- assertVisible:\n    id: "chapter-note-0"',
          shot(chapter === '5' ? 'readme-3-the-end' : `walk-end-${chapter}`),
          tap('chapter-next'),
          // « Fin » returns to the home screen; « Continuer » goes back to the town.
          ...(chapter === '5' ? [waitFor('home-screen'), '- assertVisible:\n    id: "home-continue"', shot('walk-after-end-home'), tap('home-continue')] : []),
          waitFor('game-pause'),
          state.scenes.length > 1 && CUTSCENES[state.scenes[1]] !== undefined ? readLines() : calm(),
        );
      }
      state = apply(state, a).state;
      return;
    }
    const needs = mechanismOf(a, state);
    if (open && open !== needs) {
      steps.push(tap('view-close'), calm());
      open = null;
    }
    // The board closes after each problem solved: the player opens it again for the next one.
    if (needs && open !== needs && REOPEN[needs]) {
      const again = apply(state, { type: 'verb', verb: 'use', hotspot: REOPEN[needs] });
      if (again.state !== state || !again.out.some((o: Out) => o.t === 'view' && o.id === needs)) throw new Error(`step ${i}: ${REOPEN[needs]} does not open the ${needs} view`);
      steps.push(tap(spot(REOPEN[needs])), tap('verb-use'), waitFor(`view-${needs}`), calm());
      open = needs;
    }
    if (needs && open !== needs) throw new Error(`step ${i}: the ${needs} view is not open`);
    // Topics are asked in a dialogue: talk first, say goodbye before doing anything else.
    if (talking && !(a.type === 'topic' && a.who === talking)) {
      if (stillTalking(state)) steps.push(tap('topic-bye'), calm());
      talking = null;
    }
    if (a.type === 'topic' && talking !== a.who) {
      const who = visibleHotspots(state).find((h) => h.who === a.who);
      if (!who) throw new Error(`step ${i}: ${a.who} is not here`);
      const hello = apply(state, { type: 'verb', verb: 'talk', hotspot: who.id });
      if (hello.state !== state || !hello.out.some((o: Out) => o.t === 'dialogue')) throw new Error(`step ${i}: talking to ${a.who} opens no dialogue`);
      steps.push(tap(spot(who.id)), tap('verb-talk'), readLines(), waitFor('dialogue', 5000));
      talking = a.who;
    }

    const r = apply(state, a);
    if (r.state === state && r.out.length === 0) throw new Error(`step ${i} (${a.type}) changes nothing`);
    steps.push(...gesture(a, state, band));

    const said = r.out.some((o: Out) => o.t === 'line') || CUTSCENES[r.state.scenes[0]] !== undefined;
    const view = r.out.flatMap((o: Out) => (o.t === 'view' ? [o.id] : [])).pop() ?? null;
    // Some solved mechanisms close by itself (CLOSE_ON_SOLVE, as the game does); a view shown by the engine takes the
    // place of the one open.
    const solved = open !== null && CLOSE_ON_SOLVE.includes(open) && r.state.flags.some((f) => isEvent(f) && !state.flags.includes(f));
    if (open && (solved || view)) open = null;
    if (view && isMechanism(view)) open = view;
    if (view) steps.push(waitFor(`view-${view}`));
    steps.push(said ? readLines(open && BOARDS.includes(open) ? BOARD_POINT : NEUTRAL_POINT) : calm());
    if (shots[i]) steps.push(shot(shots[i]));
    if (view && !isMechanism(view)) steps.push(tap('view-close'), calm());
    if (r.out.some((o: Out) => o.t === 'place')) band.page = 0;
    // A travel, a cutscene or a character who leaves ends the dialogue.
    if (talking && (r.out.some((o: Out) => o.t === 'place') || CUTSCENES[r.state.scenes[0]] !== undefined || !stillTalking(r.state))) talking = null;
    // AC-35: once the tutorial is over the whole town is open.
    if (!stopAt && !hasFlag(state, 'e05') && hasFlag(r.state, 'e05')) {
      steps.push(tap('game-map'), waitFor('map', 5000), ...mapPins(r.state).map((p) => `- assertVisible:\n    id: "pin-${p}"`), shot('walk-00-open-town'), tap('view-close'), calm());
    }
    state = r.state;
    if (stopAt && hasFlag(state, stopAt)) stopped = true;
  });
  return steps;
}

export function walkthroughYaml(): string {
  return [
    `appId: ${APP_ID}`,
    'name: Walkthrough - the whole game from a new game to the last screen (generated from src/game/solution.ts)',
    'tags:',
    '  - walkthrough',
    '---',
    ...opening('refuse'),
    ...walkthroughSteps(),
    // After the end, « Continuer » on the home screen has returned to the game with every place still open.
    tap('game-map'),
    waitFor('map', 5000),
    ...mapPins(SOLUTION.reduce((s, a) => apply(s, a).state, newGame())).map((p) => `- assertVisible:\n    id: "pin-${p}"`),
    shot('walk-after-end-map'),
    '',
  ].join('\n');
}

const opening = (consent: 'accept' | 'refuse') => [
  '- launchApp:',
  '    clearState: true',
  waitFor('consent-screen', 30000),
  tap(`consent-${consent}`),
  waitFor('home-screen'),
  tap('home-new'),
  waitFor('intro-card-1'),
  tap('intro-next'),
  tap('intro-next'),
  tap('intro-next'),
  tap('intro-next'),
  waitFor('game-screen'),
  calm(),
];

// Consent accepted, then the tutorial up to E05: game_start, puzzle_solved and tutorial_complete are sent (AC-08,
// checked in logcat by verify.mjs --telemetry).
export function telemetryYaml(): string {
  return [
    `appId: ${APP_ID}`,
    'name: Telemetry - accept consent and play the tutorial up to E05 (generated from src/game/solution.ts)',
    'tags:',
    '  - telemetry',
    '---',
    ...opening('accept'),
    ...walkthroughSteps('e05'),
    waitFor('game-map'),
    shot('telemetry-e05'),
    '',
  ].join('\n');
}
