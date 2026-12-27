// The mechanisms of chapters 2 to 4 on screen, and the chapter end screens.
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { storyText } from '../content';
import { PROBLEMS } from '../game/chess';
import { apply, hasFlag, isStoryOver, mapPins, newGame } from '../game/core';
import { boardCell } from '../game/layout';
import { SOLUTION } from '../game/solution';
import { EventId, GameState, SceneId } from '../game/types';
import { I18nProvider } from '../i18n/I18nProvider';
import { documentOf, GameScreen } from '../screens/GameScreen';
import { ENDING_BUTTON_MS, PadlockView } from '../screens/game/overlays';
import { BELT_DISPLAY, BeltsView, ChessView, ClockView, RingsView, StoneView } from '../screens/game/puzzles';
import { BELTS } from '../game/data/story';

const fr = (key: string) => storyText('fr', key);
const en = (key: string) => storyText('en', key);

function until(event: EventId): GameState {
  let s = newGame();
  for (const a of SOLUTION) {
    s = apply(s, a).state;
    if (hasFlag(s, event)) return s;
  }
  throw new Error(`event ${event} never happens`);
}
function watched(s: GameState): GameState {
  let st = s;
  while (st.scenes.length) st = apply(st, { type: 'sceneDone' }).state;
  return st;
}
const wait = (ms: number) => act(async () => void jest.advanceTimersByTime(ms));
const styleOf = (testID: string) => StyleSheet.flatten(screen.getByTestId(testID).props.style);
const FILES = 'abcdefgh';
const squares = (size: number) => Array.from({ length: size * size }, (_, i) => `${FILES[i % size]}${Math.floor(i / size) + 1}`);
const NAMES = { R: 'Tour', N: 'Cavalier', B: 'Fou', Q: 'Dame' };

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

describe('boards (AC-60)', () => {
  it('on a 360 dp-high screen every square of the chessboard and of the carved stone is at least 44 dp', () => {
    expect(boardCell(360, 8)).toBeGreaterThanOrEqual(44);
    expect(boardCell(360, 8) * 8).toBeLessThanOrEqual(360);
    expect(boardCell(360, 5)).toBeGreaterThanOrEqual(44);
    expect(boardCell(360, 5) * 5).toBeLessThanOrEqual(360);
  });

  it('the chessboard takes the full height, with its coordinates inside the edge squares', async () => {
    await render(<ChessView title="t" trayTitle="tray" position={PROBLEMS[0].position} placed={{}} pieceNames={NAMES} height={360} closeLabel="x" onMove={() => {}} onPlace={() => {}} onClose={() => {}} />);
    for (const sq of squares(8)) {
      const st = styleOf(`chess-${sq}`);
      expect(st.width).toBe(45);
      expect(st.height).toBe(45);
    }
    // Files along the first rank, ranks along the first file, drawn in the squares themselves.
    const text = (sq: string) => JSON.stringify(screen.getByTestId(`chess-${sq}`).children.map((c) => (typeof c === 'string' ? c : c.props.children)));
    expect(text('a1')).toContain('"a"');
    expect(text('a1')).toContain('1');
    expect(text('h1')).toContain('"h"');
    expect(text('a8')).toContain('8');
    expect(screen.getByTestId('chess-piece-a1')).toBeTruthy();
    expect(screen.queryByTestId('chess-piece-b3')).toBeNull();
  });

  it('the squares a touched piece may go to carry a dot and a dashed outline, not a colour', async () => {
    const onMove = jest.fn();
    await render(<ChessView title="t" trayTitle="tray" position={PROBLEMS[0].position} placed={{}} pieceNames={NAMES} height={360} closeLabel="x" onMove={onMove} onPlace={() => {}} onClose={() => {}} />);
    expect(screen.queryByTestId('chess-mark-f7')).toBeNull();
    const plain = styleOf('chess-f7').backgroundColor;
    await fireEvent.press(screen.getByTestId('chess-h5'));
    // The queen goes along her lines up to the first piece: she may take it, not jump over it.
    for (const sq of ['f7', 'h7', 'g5', 'h3']) expect(screen.getByTestId(`chess-mark-${sq}`)).toBeTruthy();
    expect(screen.queryByTestId('chess-mark-h8')).toBeNull();
    expect(screen.queryByTestId('chess-mark-h2')).toBeNull();
    const marked = styleOf('chess-f7');
    expect(marked.backgroundColor).toBe(plain);
    expect(marked.borderStyle).toBe('dashed');
    expect(marked.borderWidth).toBeGreaterThanOrEqual(3);
    // A black piece cannot be picked; a marked square plays the move.
    await fireEvent.press(screen.getByTestId('chess-c6'));
    expect(screen.queryByTestId('chess-mark-f7')).toBeNull();
    await fireEvent.press(screen.getByTestId('chess-h5'));
    await fireEvent.press(screen.getByTestId('chess-f7'));
    expect(onMove).toHaveBeenCalledWith('h5', 'f7');
    expect(screen.queryByTestId('chess-mark-g5')).toBeNull();
  });

  it('on the free board a piece of the tray is stood on a square and taken back by a tap', async () => {
    const onPlace = jest.fn();
    await render(<ChessView title="t" trayTitle="tray" position={null} placed={{ Q: 'd8' }} pieceNames={NAMES} height={360} closeLabel="x" onMove={() => {}} onPlace={onPlace} onClose={() => {}} />);
    expect(screen.getByTestId('chess-piece-d8')).toBeTruthy();
    for (const p of ['R', 'N', 'B', 'Q']) expect(StyleSheet.flatten(screen.getByTestId(`tray-${p}`).props.style).height).toBeGreaterThanOrEqual(44);
    await fireEvent.press(screen.getByTestId('chess-e4'));
    expect(onPlace).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId('tray-N'));
    await fireEvent.press(screen.getByTestId('chess-f3'));
    expect(onPlace).toHaveBeenLastCalledWith('N', 'f3');
    await fireEvent.press(screen.getByTestId('chess-d8'));
    expect(onPlace).toHaveBeenLastCalledWith('Q', null);
  });

  it('the carved stone has 25 squares, the pressed ones marked by a stud', async () => {
    const onPress = jest.fn();
    await render(<StoneView title="t" size={5} start="a1" goal="c3" pressed={['b3']} height={360} closeLabel="x" onPress={onPress} onClose={() => {}} />);
    for (const sq of squares(5)) {
      const st = styleOf(`stone-${sq}`);
      expect(st.width).toBeGreaterThanOrEqual(44);
      expect(st.height).toBeGreaterThanOrEqual(44);
    }
    expect(screen.queryByTestId('stone-f1')).toBeNull();
    expect(screen.getByTestId('stone-down-b3')).toBeTruthy();
    expect(screen.queryByTestId('stone-down-d4')).toBeNull();
    await fireEvent.press(screen.getByTestId('stone-d4'));
    expect(onPress).toHaveBeenCalledWith('d4');
  });
});

describe('other mechanisms', () => {
  it('the belts hang in an order that is not the answer; a tap touches, a long press looks', async () => {
    expect([...BELT_DISPLAY].sort()).toEqual([...BELTS].sort());
    expect(BELT_DISPLAY).not.toEqual(BELTS);
    const onTouch = jest.fn();
    const onLook = jest.fn();
    await render(<BeltsView title="t" names={Object.fromEntries(BELTS.map((b) => [b, fr(`belt.${b}.name`)]))} touched={['sun', 'sun']} closeLabel="x" onTouch={onTouch} onLook={onLook} onClose={() => {}} />);
    for (const b of BELTS) expect(screen.getByLabelText(fr(`belt.${b}.name`))).toBeTruthy();
    expect(screen.getByTestId('belts-touched').children).toHaveLength(2);
    await fireEvent.press(screen.getByTestId('belt-wave'));
    expect(onTouch).toHaveBeenCalledWith('wave');
    await fireEvent(screen.getByTestId('belt-crane'), 'longPress');
    expect(onLook).toHaveBeenCalledWith('crane');
  });

  it('the clock has no long hand until it is put back; each hand turns by its button', async () => {
    const onTurn = jest.fn();
    await render(<ClockView title="t" hour={3} minute={null} hourLabel="h" minuteLabel="m" closeLabel="x" onTurn={onTurn} onClose={() => {}} />);
    expect(screen.getByTestId('clock-hand-h')).toBeTruthy();
    expect(screen.queryByTestId('clock-hand-m')).toBeNull();
    await fireEvent.press(screen.getByTestId('clock-h'));
    await fireEvent.press(screen.getByTestId('clock-m'));
    expect(onTurn.mock.calls).toEqual([['h'], ['m']]);
    await screen.unmount();
    await render(<ClockView title="t" hour={3} minute={8} hourLabel="h" minuteLabel="m" closeLabel="x" onTurn={onTurn} onClose={() => {}} />);
    // Twenty to four: the long hand on the 8, the short one between 3 and 4.
    expect(StyleSheet.flatten(screen.getByTestId('clock-hand-m').props.style).transform).toEqual([{ rotate: '240deg' }]);
    expect(StyleSheet.flatten(screen.getByTestId('clock-hand-h').props.style).transform).toEqual([{ rotate: '110deg' }]);
  });

  it('the briefcase lock has three wheels and hands over its code', async () => {
    const onSubmit = jest.fn();
    await render(<PadlockView testID="view-briefcase" wheels={3} title="t" open="open" upLabel={(n) => `up ${n}`} downLabel={(n) => `down ${n}`} closeLabel="x" onSubmit={onSubmit} onClose={() => {}} />);
    expect(screen.getByTestId('view-briefcase')).toBeTruthy();
    expect(screen.getByTestId('padlock-digit-2')).toBeTruthy();
    expect(screen.queryByTestId('padlock-digit-3')).toBeNull();
    for (let i = 0; i < 7; i++) await fireEvent.press(screen.getByTestId('padlock-up-0'));
    for (let i = 0; i < 4; i++) await fireEvent.press(screen.getByTestId('padlock-up-1'));
    for (let i = 0; i < 8; i++) await fireEvent.press(screen.getByTestId('padlock-down-2'));
    await fireEvent.press(screen.getByTestId('padlock-open'));
    expect(onSubmit).toHaveBeenCalledWith('742');
  });

  it('the three rings: bells, piece and small clock', async () => {
    const onBell = jest.fn();
    const onPiece = jest.fn();
    const onTurn = jest.fn();
    await render(
      <RingsView title="t" labels={{ bells: 'b', piece: 'p', clock: 'c' }} bellNames={{ l: 'L', m: 'M', s: 'S' }} pieceName="Cavalier" pieceGlyph="knight" bells={['l', 's']} hour={0} minute={0} hourLabel="h" minuteLabel="m" closeLabel="x" onBell={onBell} onPiece={onPiece} onTurn={onTurn} onClose={() => {}} />,
    );
    expect(screen.getByTestId('ring-bells-rung').children).toHaveLength(2);
    expect(screen.getByText(/Cavalier/)).toBeTruthy();
    await fireEvent.press(screen.getByTestId('ring-bell-s'));
    await fireEvent.press(screen.getByTestId('ring-piece'));
    await fireEvent.press(screen.getByTestId('ring-h'));
    await fireEvent.press(screen.getByTestId('ring-m'));
    expect(onBell).toHaveBeenCalledWith('s');
    expect(onPiece).toHaveBeenCalledTimes(1);
    expect(onTurn.mock.calls).toEqual([['h'], ['m']]);
    for (const id of ['ring-bell-l', 'ring-bell-m', 'ring-bell-s', 'ring-piece', 'ring-h', 'ring-m']) {
      const st = styleOf(id);
      expect(st.height ?? st.minHeight).toBeGreaterThanOrEqual(44);
    }
  });
});

describe('in the game', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(async () => {
    try {
      await screen.unmount();
    } catch {
      // already unmounted by the test
    }
    jest.useRealTimers();
  });

  const readAll = async () => {
    for (let i = 0; i < 60 && screen.queryByTestId('line-banner'); i++) {
      await wait(1100);
      if (screen.queryByTestId('line-tap')) await fireEvent.press(screen.getByTestId('line-tap'));
    }
    await wait(100);
  };

  it('the chess table opens the board; the mating move solves the problem and closes it', async () => {
    const s = watched(until('e21'));
    expect(s.place).toBe('chess');
    const { last } = await start(s);
    await readAll();
    await fireEvent.press(screen.getByTestId('hs-chess.table'));
    await fireEvent.press(screen.getByTestId('verb-use'));
    await wait(8000);
    expect(screen.getByTestId('view-chess')).toBeTruthy();
    expect(screen.getByText(fr('chess.title.problem'))).toBeTruthy();
    await fireEvent.press(screen.getByTestId('chess-h5'));
    await fireEvent.press(screen.getByTestId('chess-f7'));
    expect(hasFlag(last(), 'e22')).toBe(true);
    expect(screen.queryByTestId('view-chess')).toBeNull();
  });

  it('the documents of chapters 2 to 4 have their texts in both languages', () => {
    const g = newGame();
    for (const s of [fr, en]) {
      expect(documentOf('oldPhoto', g, s)).toEqual({ view: 'oldPhoto', image: true, texts: [s('oldPhoto.caption')] });
      expect(documentOf('report', g, s)?.texts).toEqual([s('report.text')]);
      expect(documentOf('chessNote', g, s)?.texts).toEqual([s('chess.note')]);
      expect(documentOf('tactics', g, s)?.image).toBe(true);
      expect(documentOf('grades', g, s)?.texts).toEqual([s('grades.caption')]);
      expect(documentOf('register', g, s)?.texts).toEqual([s('register.caption'), s('register.line')]);
      expect(documentOf('diploma', g, s)?.image).toBe(true);
      expect(documentOf('deed', g, s)).toEqual({ view: 'deed', image: false, title: s('deed.caption'), texts: [s('deed.text')] });
    }
    for (const view of ['chess', 'stone', 'belts', 'clock', 'briefcase', 'rings'] as const) expect(documentOf(view, g, fr)).toBeNull();
  });

  it.each([
    [1, 'e20'],
    [2, 'e34'],
    [3, 'e45'],
    [4, 'e51'],
  ] as const)('the end of chapter %i shows the time of that chapter, the next day and what comes next, then the game goes on (AC-46, AC-85)', async (chapter, event) => {
    const s: GameState = { ...until(event), scenes: [`end${chapter}` as SceneId], playMs: 200 * 60000, lastChapterMs: 47 * 60000 };
    const { last, onHome } = await start(s);
    expect(screen.getByTestId(`chapter-end-${chapter}`)).toBeTruthy();
    expect(screen.getByText(fr(`chapter.${chapter}.title`))).toBeTruthy();
    expect(screen.getByTestId('chapter-time').props.children).toMatch(/^Temps de jeu\u00a0?: 47 min$/);
    expect(screen.getByText(fr('chapter.toBeContinued'))).toBeTruthy();
    expect(screen.getByText(fr(`chapter.${chapter}.day`))).toBeTruthy();
    expect(screen.getByText(fr(`chapter.${chapter}.next`))).toBeTruthy();
    await fireEvent.press(screen.getByTestId('chapter-next'));
    expect(onHome).not.toHaveBeenCalled();
    expect(last().scenes).toEqual([]);
    expect(screen.queryByTestId(`chapter-end-${chapter}`)).toBeNull();
    expect(screen.getByTestId('game-pause')).toBeTruthy();
  });

  it('the last screen is the ending animation: the thanks and the total play time, then the button « Fin », which returns to the home screen with the story over (AC-46, AC-95)', async () => {
    const s: GameState = { ...until('e55'), scenes: ['end5'], playMs: 185 * 60000, lastChapterMs: 12 * 60000 };
    const { last, onHome } = await start(s);
    expect(screen.getByTestId('chapter-end-5')).toBeTruthy();
    // The lake lives: the pedalo and the ducks swim. The button comes last, once the texts are shown.
    expect(screen.getByTestId('ending-pedalo')).toBeTruthy();
    expect(screen.getByTestId('ending-ducks')).toBeTruthy();
    // They are cut at the edges of the lake picture: nothing swims over the side bands of a wide screen.
    expect(styleOf('ending-lake').overflow).toBe('hidden');
    expect(styleOf('ending-lake').width / styleOf('ending-lake').height).toBeCloseTo(320 / 180, 5);
    expect(screen.getByTestId('chapter-time').props.children).toMatch(/^Temps de jeu total\u00a0?: 3 h 05 min$/);
    expect(screen.getByText(fr('end.thanks'))).toBeTruthy();
    expect(screen.queryByText(fr('chapter.toBeContinued'))).toBeNull();
    expect(screen.queryByTestId('game-pause')).toBeNull();
    await wait(ENDING_BUTTON_MS - 100);
    expect(screen.queryByTestId('chapter-next')).toBeNull();
    expect(onHome).not.toHaveBeenCalled();
    await wait(100);
    expect(screen.getByText('Fin')).toBeTruthy();
    expect(screen.getByTestId('chapter-next').props.accessibilityLabel).toBe(fr('end.title'));
    await fireEvent.press(screen.getByTestId('chapter-next'));
    // The game handed to the home screen has its last screen closed: the story is over, the whole town was open.
    expect(onHome).toHaveBeenCalledTimes(1);
    expect(onHome.mock.calls[0][0].scenes).toEqual([]);
    expect(isStoryOver(onHome.mock.calls[0][0])).toBe(true);
    expect(isStoryOver(s)).toBe(false);
    expect(mapPins(onHome.mock.calls[0][0])).toHaveLength(12);
    expect(last().scenes).toEqual([]);
  });

  it('the end screens are in English too', async () => {
    const s: GameState = { ...until('e55'), scenes: ['end5'], playMs: 185 * 60000 };
    await start(s, 'en');
    expect(screen.getByTestId('chapter-time').props.children).toBe('Total play time: 3 h 05 min');
    expect(screen.getByText(en('end.thanks'))).toBeTruthy();
    // A tap anywhere shows the button at once.
    expect(screen.queryByText('The end')).toBeNull();
    await fireEvent.press(screen.getByTestId('ending-skip'));
    expect(screen.getByText('The end')).toBeTruthy();
    expect(screen.getByTestId('chapter-next')).toBeTruthy();
  });
});
