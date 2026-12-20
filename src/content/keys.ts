// Every story text key the engine and the screens can ask for, computed from the story data. A test checks that
// each language has exactly these keys, so a new rule or hotspot cannot ship without its text.
import { HOTSPOTS, PLACES } from '../game/data/places';
import { CUTSCENES, DIALOGUES, GOALS, INTRO_CARDS, RULES, WRONG_LINES } from '../game/data/story';
import { ClueId, Fx, ItemId, RopeId, Speaker } from '../game/types';

export const ITEMS: readonly ItemId[] = [
  'envelope',
  'photo',
  'letter',
  'hanger',
  'magnet',
  'hook',
  'chestKey',
  'loupe',
  'compass',
  'stepladder',
  'flowerpot',
  'flyer',
  'coin',
  'string',
  'baguette',
  'inkpad',
  'magnetLine',
  'chouquettes',
  'plan',
  'brush',
  'bucket',
  'bucketFull',
  'bucketSoapy',
  'soap',
  'oilCan',
  'oilCanFull',
  'valveOil',
  'pawn',
  'fork',
  'scoreA',
  'scoreB',
  'readerCard',
  'score',
  'oldKey',
  'note1',
  'note2',
  'note3',
  'note4',
  'fragmentTower',
  'planFull',
];

export const CLUES: readonly ClueId[] = [
  'photoBack',
  'stamp',
  'tamponBreak',
  'bakerCoin',
  'planOriented',
  'keyLost',
  'fountainKey',
  'archCard',
  'planNoNames',
  'inscTop',
  'inscBottom',
  'fourPlaces',
  'bemolCode',
  'poster',
  'noteNames',
  'balaiWater',
  'drawing',
];

export const SPEAKERS: readonly Speaker[] = ['hero', 'pognon', 'bernard', 'baker', 'tampon', 'archibald', 'bemol', 'balai', 'zoe', 'narrator'];
export const ROPES: readonly RopeId[] = ['l', 's', 'm'];

const says = (fxs: readonly Fx[]) => fxs.flatMap((fx) => ('say' in fx ? [fx.say] : []));

// Verb triggers always answered by a rule, whatever the state: they need no default line.
function alwaysRuled(verb: 'look' | 'use', id: string): boolean {
  return RULES.some((r) => 'verb' in r.on && r.on.verb === verb && r.on.on === id && !r.if);
}

export function requiredKeys(): string[] {
  const keys = new Set<string>();
  for (const h of HOTSPOTS) {
    keys.add(`name.${h.id}`);
    if (h.kind === 'exit') {
      if (h.openIf) keys.add(`locked.${h.id}`);
      continue;
    }
    if (!alwaysRuled('look', h.id)) keys.add(`look.${h.id}`);
    if (h.take) keys.add(`take.${h.id}`);
    if (h.take && h.keep) keys.add(`look.${h.id}.empty`);
    if (h.use && !alwaysRuled('use', h.id)) keys.add(`use.${h.id}`);
  }
  for (const r of RULES) for (const k of says(r.do)) keys.add(k);
  for (const d of DIALOGUES) {
    keys.add(d.greet);
    if (d.idle) keys.add(d.idle);
    for (const t of d.topics) {
      keys.add(`dlg.${d.who}.${t.id}.q`);
      for (const l of t.lines) keys.add(l.key);
    }
  }
  for (const lines of Object.values(CUTSCENES)) for (const l of lines ?? []) keys.add(l.key);
  for (const k of INTRO_CARDS) keys.add(k);
  for (const g of GOALS) keys.add(`goal.${g.id}`);
  for (const c of CLUES) keys.add(`clue.${c}`);
  for (const i of ITEMS) {
    keys.add(`item.${i}.name`);
    keys.add(`item.${i}.look`);
  }
  for (const s of SPEAKERS) keys.add(`who.${s}`);
  for (const p of PLACES) keys.add(`place.${p.id}`);
  for (let i = 0; i < WRONG_LINES; i++) keys.add(`wrong.${i}`);
  for (let i = 0; i < 4; i++) keys.add(`line.drawerEmpty.${i}`);
  for (let i = 0; i < 7; i++) keys.add(`note.${i}`);
  for (const r of ROPES) {
    keys.add(`rope.${r}.name`);
    keys.add(`rope.${r}.look`);
  }
  for (const k of EXTRA_KEYS) keys.add(k);
  return [...keys].sort();
}

// Texts used by the screens and the views, not reachable from the story data.
export const EXTRA_KEYS = [
  'dialogue.bye',
  'letter.text',
  'photo.back',
  'photo.caption',
  'photo.stamp',
  'plan.caption',
  'planFull.caption',
  'lavoir.inscription.top',
  'lavoir.inscription.bottom',
  'lavoir.inscription.hidden',
  'school.drawing',
  'drawing.caption',
  'score.caption',
  'poster.title',
  'item.brush.wet.name',
  'item.brush.wet.look',
  'item.brush.soapy.name',
  'line.drawerTooHigh',
  'tutorial.walk',
  'tutorial.look',
  'tutorial.take',
  'tutorial.open',
  'tutorial.combine',
  'tutorial.use',
  'chapter.1.title',
  'chapter.toBeContinued',
  'cabinet.title',
  'padlock.title',
  'padlock.open',
  'piano.title',
  'ropes.title',
] as const;
