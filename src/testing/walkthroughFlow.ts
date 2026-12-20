// Builds the Maestro walkthrough of the act from the engine's solution (src/game/solution.ts), so that the
// flow cannot drift from the rules: a Jest test compares it with .maestro/06-walkthrough.yaml (UPDATE_FLOWS=1
// rewrites the file). The flow plays like a player: taps on hotspots, verbs, inventory items, map pins and the
// small mechanisms; it taps the line banner until nothing is being said.
import { apply, hasFlag, newGame } from '../game/core';
import { hotspotOf, PLACES } from '../game/data/places';
import { CUTSCENES } from '../game/data/story';
import { inventoryPage } from '../game/layout';
import { SOLUTION } from '../game/solution';
import { Action, EventId, GameState, ItemId, Out, ViewId } from '../game/types';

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
const readLines = () => `- repeat:\n    while:\n      notVisible:\n        id: "scene-calm"\n    commands:\n      - tapOn:\n          point: "${NEUTRAL_POINT}"`;

// Views that stay open while the player works on them, and the action that belongs to each.
const MECHANISMS: Partial<Record<Action['type'], ViewId>> = { drawer: 'cabinet', pianoKey: 'piano', padlock: 'padlock', rope: 'ropes' };
const isMechanism = (view: ViewId) => Object.values(MECHANISMS).includes(view);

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
  const steps: string[] = [];

  let stopped = false;

  SOLUTION.forEach((a, i) => {
    if (stopped) return;
    if (a.type === 'sceneDone') {
      const scene = state.scenes[0];
      // A cutscene is read by the loop that follows the action which started it; the end screen has a button.
      if (scene === 'end1') steps.push(waitFor('chapter-end-1'), '- assertVisible:\n    id: "chapter-time"', shot('readme-3-chapter-end'), tap('chapter-next'));
      state = apply(state, a).state;
      return;
    }
    const needs = MECHANISMS[a.type] ?? null;
    if (open && open !== needs) {
      steps.push(tap('view-close'), calm());
      open = null;
    }
    if (needs && open !== needs) throw new Error(`step ${i}: the ${needs} view is not open`);

    const r = apply(state, a);
    if (r.state === state && r.out.length === 0) throw new Error(`step ${i} (${a.type}) changes nothing`);
    steps.push(...gesture(a, state, band));

    const said = r.out.some((o: Out) => o.t === 'line') || CUTSCENES[r.state.scenes[0]] !== undefined;
    const view = r.out.flatMap((o: Out) => (o.t === 'view' ? [o.id] : [])).pop() ?? null;
    if (view) steps.push(waitFor(`view-${view}`));
    steps.push(said ? readLines() : calm());
    if (shots[i]) steps.push(shot(shots[i]));
    if (view && isMechanism(view)) open = view;
    else if (view) steps.push(tap('view-close'), calm());
    // The padlock view closes itself once open.
    if (a.type === 'padlock' && hasFlag(r.state, 'e14')) open = null;
    if (r.out.some((o: Out) => o.t === 'place')) band.page = 0;
    // AC-35: once the tutorial is over the whole town is open.
    if (!stopAt && !hasFlag(state, 'e05') && hasFlag(r.state, 'e05')) {
      steps.push(tap('game-map'), waitFor('map', 5000), ...PLACES.filter((p) => p.pin).map((p) => `- assertVisible:\n    id: "pin-${p.id}"`), shot('walk-00-open-town'), tap('view-close'), calm());
    }
    state = r.state;
    if (stopAt && hasFlag(state, stopAt)) stopped = true;
  });
  return steps;
}

export function walkthroughYaml(): string {
  return [
    `appId: ${APP_ID}`,
    'name: Walkthrough - the whole act from a new game to the end screen (generated from src/game/solution.ts)',
    'tags:',
    '  - walkthrough',
    '---',
    ...opening('refuse'),
    ...walkthroughSteps(),
    waitFor('home-screen'),
    '- assertVisible:',
    '    id: "home-continue"',
    // After the end, Continue returns to the game with every place still open.
    tap('home-continue'),
    waitFor('game-screen'),
    calm(),
    tap('game-map'),
    waitFor('map', 5000),
    ...PLACES.filter((p) => p.pin).map((p) => `- assertVisible:\n    id: "pin-${p.id}"`),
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
