// What the engine's outcomes mean for telemetry. Pure: the screen passes the result to `track`.
// The engine reports an event, the tutorial end and a chapter end only the first time they happen, so each telemetry
// event is sent once, even when a cutscene is replayed after the app was left (PRD "Telemetry events").
import { Out } from '../game/types';
import { EventName, TelemetryEvents } from './events';

export type GameEvent = { [N in EventName]: { name: N; params: TelemetryEvents[N] } }[EventName];

export function eventsFor(out: readonly Out[]): GameEvent[] {
  const events: GameEvent[] = [];
  for (const o of out) {
    if (o.t === 'solved') events.push({ name: 'puzzle_solved', params: { puzzle: o.event, chapter: o.chapter, play_s: o.playS, since_prev_s: o.sincePrevS } });
    else if (o.t === 'tutorialDone') events.push({ name: 'tutorial_complete', params: { play_s: o.playS } });
    else if (o.t === 'chapterDone') events.push({ name: 'chapter_complete', params: { chapter: o.chapter, play_s: o.playS, chapter_s: o.chapterS } });
  }
  return events;
}
