import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { storyText } from '../content';
import { apply, hasFlag, newGame } from '../game/core';
import { SOLUTION } from '../game/solution';
import { EventId, GameState } from '../game/types';
import { I18nProvider } from '../i18n/I18nProvider';
import { sceneTransform, toScreen } from '../render/transform';
import { documentOf, GameScreen, itemNameKey } from '../screens/GameScreen';
import { PianoView, RopesView } from '../screens/game/overlays';

const fr = (key: string) => storyText('fr', key);

function until(event: EventId): GameState {
  let s = newGame();
  for (const a of SOLUTION) {
    s = apply(s, a).state;
    if (hasFlag(s, event)) return s;
  }
  throw new Error(`event ${event} never happens`);
}
// The same state with every cutscene and chapter screen watched.
function watched(s: GameState): GameState {
  let st = s;
  while (st.scenes.length) st = apply(st, { type: 'sceneDone' }).state;
  return st;
}

const wait = (ms: number) => act(async () => void jest.advanceTimersByTime(ms));

async function start(state: GameState, language: 'fr' | 'en' = 'fr') {
  const onChange = jest.fn();
  const onHome = jest.fn();
  await render(
    <I18nProvider setting={language} onChange={() => {}}>
      <GameScreen initialState={state} onChange={onChange} onHome={onHome} />
    </I18nProvider>,
  );
  const last = (): GameState => onChange.mock.calls[onChange.mock.calls.length - 1][0];
  return { onChange, onHome, last };
}

// A tap on the scene at a logical point (the test window is 750x1334).
async function tapFloor(x: number, y: number) {
  const p = toScreen(sceneTransform(750, 1334), x, y);
  await fireEvent.press(screen.getByTestId('scene-floor'), { nativeEvent: { locationX: p.x, locationY: p.y } });
}

describe('game screen', () => {
  beforeEach(() => jest.useFakeTimers());
  // The screen is unmounted while the fake clock still runs, so that its game loop is stopped on that clock.
  afterEach(async () => {
    try {
      await screen.unmount();
    } catch {
      // already unmounted by the test
    }
    jest.useRealTimers();
  });

  it('a hotspot opens its verbs; Look says its line, kept for a second against a stray tap (AC-19)', async () => {
    const { last } = await start(newGame());
    await fireEvent.press(screen.getByTestId('hs-home.sofa'));
    expect(screen.getByTestId('action-menu')).toBeTruthy();
    expect(screen.getByTestId('verb-look')).toBeTruthy();
    expect(screen.getByTestId('verb-use')).toBeTruthy();
    expect(screen.queryByTestId('verb-take')).toBeNull();
    expect(screen.queryByTestId('verb-talk')).toBeNull();

    await fireEvent.press(screen.getByTestId('verb-look'));
    expect(screen.getByText(fr('look.home.sofa'))).toBeTruthy();
    expect(hasFlag(last(), 'tut_looked')).toBe(true);
    await wait(500);
    await fireEvent.press(screen.getByTestId('line-tap'));
    expect(screen.getByTestId('line-banner')).toBeTruthy();
    await wait(600);
    await fireEvent.press(screen.getByTestId('line-tap'));
    expect(screen.queryByTestId('line-banner')).toBeNull();
  });

  it('a line goes away on its own after its reading time', async () => {
    await start(newGame());
    await fireEvent.press(screen.getByTestId('hs-home.sofa'));
    await fireEvent.press(screen.getByTestId('verb-look'));
    // Time passes frame after frame, as on the phone.
    const total = Math.max(2500, 60 * fr('look.home.sofa').length);
    await wait(total - 300);
    expect(screen.getByTestId('line-banner')).toBeTruthy();
    await wait(400);
    expect(screen.queryByTestId('line-banner')).toBeNull();
    expect(screen.getByTestId('scene-idle')).toBeTruthy();
  });

  it('the tutorial banners follow the gestures: walk, then look, then take (AC-21)', async () => {
    const { last } = await start(newGame());
    expect(screen.getByTestId('tutorial-walk')).toBeTruthy();
    await tapFloor(120, 140);
    await wait(4000);
    expect(last().pos).toEqual({ x: 120, y: 140 });
    expect(screen.getByTestId('tutorial-look')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('hs-home.tv'));
    await fireEvent.press(screen.getByTestId('verb-look'));
    await wait(1100);
    await fireEvent.press(screen.getByTestId('line-tap'));
    expect(screen.getByTestId('tutorial-take')).toBeTruthy();
  });

  it('taking walks next to the thing, then puts it in the inventory and saves (AC-11)', async () => {
    const { last } = await start(newGame());
    await fireEvent.press(screen.getByTestId('hs-home.magnet'));
    await fireEvent.press(screen.getByTestId('verb-take'));
    expect(screen.queryByTestId('inv-magnet')).toBeNull();
    await wait(4000);
    expect(screen.getByTestId('inv-magnet')).toBeTruthy();
    expect(last().inventory).toEqual(['magnet']);
    expect(screen.queryByTestId('hs-home.magnet')).toBeNull();
  });

  it('two inventory items combine; the selected item is named in a banner', async () => {
    let s = newGame();
    s = apply(s, { type: 'verb', verb: 'take', hotspot: 'home.magnet' }).state;
    s = apply(s, { type: 'verb', verb: 'take', hotspot: 'home.coatRack' }).state;
    const { last } = await start(s);
    await fireEvent.press(screen.getByTestId('inv-hanger'));
    expect(screen.getByTestId('selected-hanger')).toBeTruthy();
    expect(screen.getByTestId('use-with')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('inv-magnet'));
    expect(last().inventory).toContain('hook');
    expect(screen.getByTestId('done-e02')).toBeTruthy();
  });

  it('an exit leads to the next place', async () => {
    await start(newGame());
    await fireEvent.press(screen.getByTestId('exit-home.door'));
    await wait(6000);
    expect(screen.getByTestId('place-street')).toBeTruthy();
    expect(screen.getByTestId('hs-street.envelope')).toBeTruthy();
  });

  it('the Map button appears at E05; a pin tapped twice takes Nico there (AC-25), and the first visit plays CUT02', async () => {
    await start(until('e04'));
    expect(screen.queryByTestId('game-map')).toBeNull();
    await screen.unmount();

    const { last } = await start(until('e05'));
    await wait(30000);
    while (screen.queryByTestId('line-banner')) {
      await wait(1100);
      await fireEvent.press(screen.getByTestId('line-tap'));
    }
    await fireEvent.press(screen.getByTestId('game-map'));
    expect(screen.getByTestId('map')).toBeTruthy();
    // AC-24, AC-35: the whole town is open as soon as the map appears.
    expect(screen.getAllByTestId(/^pin-/).map((n) => n.props.testID)).toEqual(['pin-street', 'pin-centre', 'pin-lavoir', 'pin-mediaOut', 'pin-music', 'pin-school', 'pin-church']);
    // AC-20: a pin is at least 44x44 dp.
    for (const node of screen.getAllByTestId(/^pin-/)) {
      const pin = StyleSheet.flatten(node.props.style);
      expect([node.props.testID, pin.width >= 44, pin.height >= 44]).toEqual([node.props.testID, true, true]);
    }
    await fireEvent.press(screen.getByTestId('pin-centre'));
    expect(screen.getByText(/Centre-ville/)).toBeTruthy();
    expect(screen.getByTestId('map')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('pin-centre'));
    expect(screen.queryByTestId('map')).toBeNull();
    expect(screen.getByTestId('place-centre')).toBeTruthy();
    await wait(100);
    expect(screen.getByTestId('cutscene-cut02')).toBeTruthy();
    expect(screen.getByText(fr('cut02.1'))).toBeTruthy();
    expect(last().scenes).toEqual(['cut02']);
  });

  it('a dialogue offers its topics and a goodbye; a heard topic stays available', async () => {
    const s = apply(watched(apply(until('e05'), { type: 'travel', place: 'centre' }).state), { type: 'moved', pos: { x: 162, y: 134 }, facing: 'right' }).state;
    const { last } = await start(s);
    await fireEvent.press(screen.getByTestId('hs-centre.pognon'));
    await fireEvent.press(screen.getByTestId('verb-talk'));
    await wait(200);
    expect(screen.getByText(fr('who.pognon'))).toBeTruthy();
    while (screen.queryByTestId('line-banner')) {
      await wait(1100);
      await fireEvent.press(screen.getByTestId('line-tap'));
    }
    expect(screen.getByTestId('dialogue')).toBeTruthy();
    expect(screen.getByTestId('topic-bye')).toBeTruthy();
    // AC-20: every dialogue choice is at least 44 dp high and as wide as the dialogue box: the box is 86 % of the
    // screen (at least 550 dp in landscape on a 640 dp-wide phone, capped at 640), it stretches its children, and no
    // choice sets a width or an alignment of its own.
    const box = StyleSheet.flatten(screen.getByTestId('dialogue-box').props.style);
    expect([box.width, box.maxWidth, box.alignItems, box.flexDirection]).toEqual(['86%', 640, undefined, undefined]);
    const offered = screen.getAllByTestId(/^topic-/);
    expect(offered.map((n) => n.props.testID)).toEqual(['topic-palace', 'topic-lake', 'topic-price', 'topic-bye']);
    for (const choice of offered) {
      const style = StyleSheet.flatten(choice.props.style);
      expect(style.minHeight).toBeGreaterThanOrEqual(44);
      expect([style.width, style.maxWidth, style.alignSelf]).toEqual([undefined, undefined, undefined]);
    }
    await fireEvent.press(screen.getByTestId('topic-palace'));
    expect(screen.queryByTestId('dialogue')).toBeNull();
    while (screen.queryByTestId('line-banner')) {
      await wait(1100);
      await fireEvent.press(screen.getByTestId('line-tap'));
    }
    expect(screen.getByTestId('topic-palace')).toBeTruthy();
    // AC-11: what the topic changed is handed to the save at once, and it is still the saved state once the
    // dialogue is over.
    expect(last().heard).toEqual(['pognon.palace']);
    const saved = last();
    await fireEvent.press(screen.getByTestId('topic-bye'));
    expect(screen.queryByTestId('dialogue')).toBeNull();
    expect(last().heard).toEqual(['pognon.palace']);
    expect({ ...last(), playMs: 0, pos: saved.pos, facing: saved.facing }).toEqual({ ...saved, playMs: 0 });
  });

  it('the notebook lists the goals, several open at once, done ones struck, and exactly the clues seen (AC-26)', async () => {
    const seen = watched(until('e05'));
    await start(seen);
    await fireEvent.press(screen.getByTestId('game-notebook'));
    // Goals: the done one is ticked and struck through, the open one is not.
    expect(screen.getAllByTestId(/^goal-/).map((n) => n.props.testID)).toEqual(['goal-door-done', 'goal-mark-done', 'goal-archives', 'goal-plan', 'goal-stones', 'goal-posters', 'goal-belfry']);
    expect(StyleSheet.flatten(screen.getByTestId('goal-door-done').props.style).textDecorationLine).toBe('line-through');
    expect(StyleSheet.flatten(screen.getByTestId('goal-archives').props.style).textDecorationLine).toBeUndefined();
    expect(screen.getByText(fr('chapter.1.title'))).toBeTruthy();
    expect(screen.getByText(new RegExp(fr('goal.archives')))).toBeTruthy();
    await fireEvent.press(screen.getByTestId('notebook-tab-clues'));
    expect(screen.getByTestId('clue-stamp')).toBeTruthy();
    // Exactly the clues seen so far: no more, no less.
    expect(seen.clues.length).toBeGreaterThan(0);
    expect(screen.getAllByTestId(/^clue-/).map((n) => n.props.testID)).toEqual(seen.clues.map((c) => `clue-${c}`));
    await fireEvent.press(screen.getByTestId('view-close'));
    expect(screen.queryByTestId('notebook')).toBeNull();
  });

  // Reads the lines of the cutscene on screen, to its end.
  const readAll = async () => {
    while (screen.queryByTestId('line-banner')) {
      await wait(1100);
      await fireEvent.press(screen.getByTestId('line-tap'));
    }
    await wait(100);
  };

  it('a cutscene left unfinished is played again on resume, and CUT03 ends no chapter (AC-34, AC-54)', async () => {
    const s = until('e10');
    expect(s.scenes).toEqual(['cut03']);
    const { last, onHome } = await start(s);
    await wait(100);
    expect(screen.getByTestId('cutscene-cut03')).toBeTruthy();
    expect(screen.queryByTestId('game-pause')).toBeNull();
    await readAll();
    expect(last().scenes).toEqual([]);
    expect(screen.queryByTestId('cutscene-cut03')).toBeNull();
    expect(screen.queryByTestId('chapter-end-1')).toBeNull();
    expect(onHome).not.toHaveBeenCalled();
    expect(screen.getByTestId('game-pause')).toBeTruthy();
  });

  it('the last cutscene and the end screen left unfinished are played again on resume (AC-54)', async () => {
    const s = until('e20');
    expect(s.scenes).toEqual(['cut04', 'end1']);
    const { last, onHome } = await start(s);
    await wait(100);
    expect(screen.getByTestId('cutscene-cut04')).toBeTruthy();
    await readAll();
    expect(screen.getByTestId('chapter-end-1')).toBeTruthy();
    expect(screen.getByText(fr('chapter.1.title'))).toBeTruthy();
    expect(last().scenes).toEqual(['end1']);
    expect(onHome).not.toHaveBeenCalled();
  });

  it('the end of the act shows the time of the chapter and "to be continued", then the game goes on (AC-46)', async () => {
    const s = { ...until('e20'), scenes: ['end1' as const], playMs: 65 * 60000, lastChapterMs: 65 * 60000 };
    const { last, onHome } = await start(s);
    expect(screen.getByTestId('chapter-end-1')).toBeTruthy();
    expect(screen.getByTestId('chapter-time')).toBeTruthy();
    expect(screen.getByText(/1 h 05 min/)).toBeTruthy();
    expect(screen.getByText(fr('chapter.toBeContinued'))).toBeTruthy();
    expect(screen.getByText(fr('chapter.1.next'))).toBeTruthy();
    await fireEvent.press(screen.getByTestId('chapter-next'));
    // The end screen is over: the town is open again, with the places of chapter 2.
    expect(onHome).not.toHaveBeenCalled();
    expect(last().scenes).toEqual([]);
    expect(screen.queryByTestId('chapter-end-1')).toBeNull();
  });

  it('pause stops the play time and Quit hands the state back (AC-13, AC-14)', async () => {
    const { onHome } = await start(newGame());
    await wait(2000);
    await fireEvent.press(screen.getByTestId('game-pause'));
    expect(screen.getByTestId('pause-menu')).toBeTruthy();
    await wait(60000);
    await fireEvent.press(screen.getByTestId('pause-quit'));
    const state: GameState = onHome.mock.calls[0][0];
    expect(state.playMs).toBeGreaterThan(1500);
    expect(state.playMs).toBeLessThan(2500);
  });

  it('follows the language: hotspot names, lines and verbs (AC-03)', async () => {
    await start(newGame(), 'en');
    expect(screen.getByLabelText(storyText('en', 'name.home.sofa'))).toBeTruthy();
    await fireEvent.press(screen.getByTestId('hs-home.sofa'));
    expect(screen.getByText('Look')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('verb-look'));
    expect(screen.getByText(storyText('en', 'look.home.sofa'))).toBeTruthy();
  });

  it('the piano key stickers are the same stave drawings in French and in English, without any text (AC-47)', async () => {
    const keys = async (language: 'fr' | 'en') => {
      const names = [0, 1, 2, 3, 4, 5, 6].map((n) => storyText(language, `note.${n}`));
      const view = await render(<PianoView title="piano" names={names} closeLabel="close" onKey={() => {}} onClose={() => {}} />);
      const found = [0, 1, 2, 3, 4, 5, 6].map((i) => screen.getByTestId(`piano-${i}`));
      // What is drawn on each key: everything but the accessibility label, which names the note in the language.
      const drawn = JSON.stringify(view.toJSON(), (k, v) => (k === 'accessibilityLabel' ? undefined : v));
      const labels = found.map((n) => n.props.accessibilityLabel);
      await view.unmount();
      // The keys come last in the panel: what follows the first key holds no title or button.
      const texts = drawn.slice(drawn.indexOf('"testID":"piano-0"')).split('"type":"Text"').length - 1;
      return { drawn, labels, texts };
    };
    const french = await keys('fr');
    const english = await keys('en');
    expect(french.labels).toEqual(['do', 'ré', 'mi', 'fa', 'sol', 'la', 'si']);
    expect(english.labels).toEqual(['C', 'D', 'E', 'F', 'G', 'A', 'B']);
    expect(english.drawn).toBe(french.drawn);
    expect([french.texts, english.texts]).toEqual([0, 0]);
    // Seven different stickers.
    expect(new Set(french.drawn.split('"testID":"piano-').slice(1)).size).toBe(7);
  });

  it('documents show what has been found so far', () => {
    const texts = (s: GameState, view: Parameters<typeof documentOf>[0]) => documentOf(view, s, fr)?.texts ?? [];
    expect(texts(until('e01'), 'photo')).not.toContain(fr('photo.stamp'));
    expect(texts(until('e05'), 'photo')).toContain(fr('photo.stamp'));
    expect(texts(until('e11'), 'inscription')).toEqual([fr('lavoir.inscription.top'), fr('lavoir.inscription.hidden')]);
    expect(texts(until('e15'), 'inscription')).toEqual([fr('lavoir.inscription.top'), fr('lavoir.inscription.bottom')]);
    // The poster numbers the notes from 1 to 7 in both languages; the piano stickers are drawings only.
    expect(documentOf('poster', newGame(), fr)?.poster?.map((p) => p.number)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(documentOf('poster', newGame(), (k) => storyText('en', k))?.poster?.map((p) => p.name)).toEqual(['C', 'D', 'E', 'F', 'G', 'A', 'B']);
    expect(documentOf('cabinet', newGame(), fr)).toBeNull();
    expect(itemNameKey(until('e16'), 'brush')).toBe('item.brush.soapy.name');
    expect(itemNameKey({ ...newGame(), flags: ['brush_wet'] }, 'brush')).toBe('item.brush.wet.name');
    expect(itemNameKey(newGame(), 'brush')).toBe('item.brush.name');
  });
});

describe('bell ropes (AC-42)', () => {
  it('each rope has a handle sized like its bell, a pull and a look', async () => {
    const pulled: string[] = [];
    const looked: string[] = [];
    await render(<RopesView title="t" names={{ l: 'L', s: 'S', m: 'M' }} closeLabel="x" onPull={(r) => pulled.push(r)} onLook={(r) => looked.push(r)} onClose={() => undefined} />);
    const size = (r: string) => StyleSheet.flatten(screen.getByTestId(`rope-handle-${r}`).props.style).height as number;
    expect(size('l')).toBeGreaterThan(size('m'));
    expect(size('m')).toBeGreaterThan(size('s'));
    for (const r of ['l', 's', 'm']) {
      await fireEvent.press(screen.getByTestId(`rope-${r}`));
      await fireEvent(screen.getByTestId(`rope-${r}`), 'longPress');
    }
    expect(pulled).toEqual(['l', 's', 'm']);
    expect(looked).toEqual(['l', 's', 'm']);
  });
});
