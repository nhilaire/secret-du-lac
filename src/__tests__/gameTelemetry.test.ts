import AsyncStorage from '@react-native-async-storage/async-storage';
import { logEvent } from '@react-native-firebase/analytics';
import { setCrashlyticsCollectionEnabled } from '@react-native-firebase/crashlytics';

import { apply, newGame } from '../game/core';
import { chapterOf, EVENTS } from '../game/data/story';
import { inventoryPage, playTimeParts, slotRect, SLOTS } from '../game/layout';
import { serialize } from '../game/save';
import { SOLUTION } from '../game/solution';
import { EventId, GameState, ItemId } from '../game/types';
import { clearGame, loadGame, SAVE_KEY, saveGame } from '../storage/saveGame';
import { loadSoundSetting, saveSoundSetting } from '../storage/soundSetting';
import { sanitizeParams } from '../telemetry/events';
import { eventsFor, GameEvent } from '../telemetry/gameTelemetry';
import { applyConsent, track } from '../telemetry/telemetry';

// Plays the whole solution, 20 s of play between two actions, and collects the telemetry of every outcome.
function playAll(): { events: GameEvent[]; state: GameState } {
  let s = newGame();
  const events: GameEvent[] = [];
  for (const a of SOLUTION) {
    s = apply(s, { type: 'tick', ms: 20000 }).state;
    const r = apply(s, a);
    s = r.state;
    events.push(...eventsFor(r.out));
    // Cutscenes and chapter screens are watched to the end.
    while (s.scenes.length) {
      const done = apply(s, { type: 'sceneDone' });
      events.push(...eventsFor(done.out));
      s = done.state;
    }
  }
  return { events, state: s };
}

describe('game telemetry (AC-50, AC-81)', () => {
  const { events } = playAll();
  const named = <N extends GameEvent['name']>(name: N) => events.filter((e): e is Extract<GameEvent, { name: N }> => e.name === name);

  it('sends puzzle_solved once per event, with its puzzle, chapter and times', () => {
    const solved = named('puzzle_solved');
    expect(solved.map((e) => e.params.puzzle).sort()).toEqual([...EVENTS]);
    for (const e of solved) {
      expect(e.params.chapter).toBe(chapterOf(e.params.puzzle as EventId));
      expect(e.params.play_s).toBeGreaterThan(0);
      expect(e.params.since_prev_s).toBeGreaterThan(0);
      expect(e.params.since_prev_s).toBeLessThanOrEqual(e.params.play_s);
    }
  });

  it('sends tutorial_complete once and chapter_complete once per chapter', () => {
    expect(named('tutorial_complete')).toHaveLength(1);
    const ends = named('chapter_complete');
    expect(ends.map((e) => e.params.chapter)).toEqual([1, 2, 3, 4, 5]);
    // Each chapter end is sent with the event that ends it: same play time.
    const solved = named('puzzle_solved');
    const playAt = (puzzle: string) => (solved.find((e) => e.params.puzzle === puzzle) as (typeof solved)[number]).params.play_s;
    expect(ends.map((e) => e.params.play_s)).toEqual(['e20', 'e34', 'e45', 'e51', 'e55'].map(playAt));
    // chapter_s is the time of the chapter alone: the chapters add up to the whole game.
    expect(ends[0].params.chapter_s).toBe(ends[0].params.play_s);
    for (let i = 1; i < ends.length; i++) expect(ends[i].params.chapter_s).toBe(ends[i].params.play_s - ends[i - 1].params.play_s);
    for (const e of ends) expect(e.params.chapter_s).toBeGreaterThan(0);
    expect(solved[solved.length - 1].params.puzzle).toBe('e55');
  });

  it('the chapters of the events: 1 to E20, 2 to E34, 3 to E45, 4 to E51, 5 for the epilogue', () => {
    expect(EVENTS.map(chapterOf).join('')).toBe('1'.repeat(20) + '2'.repeat(14) + '3'.repeat(11) + '4'.repeat(6) + '5'.repeat(4));
  });

  it('sends nothing again for what is already done', () => {
    const { state } = playAll();
    for (const a of SOLUTION) expect(eventsFor(apply(state, a).out)).toEqual([]);
  });

  it('every parameter passes the personal-data filter unchanged', () => {
    for (const e of events) expect(sanitizeParams(e.params)).toEqual(e.params);
  });
});

describe('consent (AC-05)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('refused: no analytics event of the game is sent and crash reporting is off', async () => {
    await applyConsent(false);
    track('game_start', {});
    for (const e of playAll().events) track(e.name, e.params as never);
    expect(logEvent).not.toHaveBeenCalled();
    expect(setCrashlyticsCollectionEnabled).toHaveBeenCalledWith(expect.anything(), false);
  });

  it('accepted: the events of the catalogue are sent', async () => {
    await applyConsent(true);
    track('game_start', {});
    const { events } = playAll();
    for (const e of events) track(e.name, e.params as never);
    expect(logEvent).toHaveBeenCalledTimes(events.length + 1);
    expect(logEvent).toHaveBeenCalledWith(expect.anything(), 'game_start', {});
    expect(logEvent).toHaveBeenCalledWith(expect.anything(), 'puzzle_solved', expect.objectContaining({ puzzle: 'e05', chapter: 1 }));
    expect(setCrashlyticsCollectionEnabled).toHaveBeenCalledWith(expect.anything(), true);
  });
});

describe('stored game (AC-11, AC-12)', () => {
  beforeEach(() => AsyncStorage.clear());

  it('reads back exactly what was saved', async () => {
    expect(await loadGame()).toBeNull();
    const { state } = playAll();
    await saveGame(state);
    expect(await loadGame()).toEqual(state);
    await clearGame();
    expect(await loadGame()).toBeNull();
  });

  it('a corrupted or unknown save reads as no save', async () => {
    await AsyncStorage.setItem(SAVE_KEY, '{"v":1,"place":');
    expect(await loadGame()).toBeNull();
    await AsyncStorage.setItem(SAVE_KEY, serialize({ ...newGame(), v: 99 }));
    expect(await loadGame()).toBeNull();
  });

  it('a failing storage never throws', async () => {
    jest.mocked(AsyncStorage.getItem).mockRejectedValueOnce(new Error('broken'));
    expect(await loadGame()).toBeNull();
    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('disk full'));
    await expect(saveGame(newGame())).resolves.toBeUndefined();
  });

  it('keeps the sound setting, on by default', async () => {
    expect(await loadSoundSetting()).toBe(true);
    await saveSoundSetting(false);
    expect(await loadSoundSetting()).toBe(false);
    await saveSoundSetting(true);
    expect(await loadSoundSetting()).toBe(true);
  });
});

describe('inventory bar', () => {
  const items = (n: number) => Array.from({ length: n }, (_, i) => `item${i}` as ItemId);

  it('slots are 24 logical px (48 dp at scale 2), side by side inside the 320 px scene', () => {
    for (let i = 0; i < SLOTS; i++) {
      const r = slotRect(i);
      expect(r.w).toBeGreaterThanOrEqual(22);
      expect(r.h).toBeGreaterThanOrEqual(22);
      expect(r.x + r.w).toBeLessThanOrEqual(320);
      expect(r.y + r.h).toBeLessThanOrEqual(180);
      if (i > 0) expect(r.x).toBeGreaterThanOrEqual(slotRect(i - 1).x + slotRect(i - 1).w);
    }
  });

  it('shows everything on one page when it fits, else pages with the last slot kept to turn the page', () => {
    expect(inventoryPage(items(SLOTS), 0)).toEqual({ items: items(SLOTS), page: 0, pages: 1 });
    const two = inventoryPage(items(SLOTS + 3), 1);
    expect(two.pages).toBe(2);
    expect(two.items).toEqual(items(SLOTS + 3).slice(SLOTS - 1));
    expect(inventoryPage(items(SLOTS + 3), 2).page).toBe(0);
  });

  it('the whole solution never holds more items than two pages', () => {
    let s = newGame();
    let most = 0;
    for (const a of SOLUTION) {
      s = apply(s, a).state;
      most = Math.max(most, s.inventory.length);
    }
    expect(most).toBeLessThanOrEqual(2 * (SLOTS - 1));
  });

  it('formats the play time', () => {
    expect(playTimeParts(0)).toEqual({ h: 0, min: 0 });
    expect(playTimeParts(59 * 60000 + 59000)).toEqual({ h: 0, min: 59 });
    expect(playTimeParts(65 * 60000)).toEqual({ h: 1, min: 5 });
  });
});
