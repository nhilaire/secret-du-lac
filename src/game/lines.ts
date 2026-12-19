// Timing of spoken lines (PRD "Interaction"): a line stays max(2.5 s, 60 ms per character); a tap goes to the next
// line, but not during the first second, so that no clue is skipped by accident. Pure: time is an input.

export const LINE_MIN_MS = 2500;
export const LINE_MS_PER_CHAR = 60;
export const LINE_TAP_GUARD_MS = 1000;

export const lineDurationMs = (text: string) => Math.max(LINE_MIN_MS, LINE_MS_PER_CHAR * [...text].length);

export interface LineQueue<T> {
  // The line on screen is `items[0]`.
  items: T[];
  shownMs: number;
}

export const emptyQueue = <T>(): LineQueue<T> => ({ items: [], shownMs: 0 });

export function pushLines<T>(q: LineQueue<T>, lines: readonly T[]): LineQueue<T> {
  return lines.length ? { items: [...q.items, ...lines], shownMs: q.shownMs } : q;
}

const next = <T>(q: LineQueue<T>): LineQueue<T> => ({ items: q.items.slice(1), shownMs: 0 });

// Time passing: the current line ends on its own after its duration.
export function tickLines<T>(q: LineQueue<T>, ms: number, textOf: (line: T) => string): LineQueue<T> {
  if (!q.items.length) return q;
  const shownMs = q.shownMs + ms;
  return shownMs >= lineDurationMs(textOf(q.items[0])) ? next(q) : { items: q.items, shownMs };
}

// A tap on the banner: ignored during the first second of the line.
export function tapLine<T>(q: LineQueue<T>): LineQueue<T> {
  return q.items.length && q.shownMs >= LINE_TAP_GUARD_MS ? next(q) : q;
}
