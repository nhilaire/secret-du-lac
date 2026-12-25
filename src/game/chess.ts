// Chess rules for the problems of chapter 2 (PRD "The chess table"): the moves and captures of the six pieces,
// check and checkmate. No castling, no en passant, no promotion: no problem needs them. Pure functions.

export type Side = 'w' | 'b';
export type Kind = 'K' | 'Q' | 'R' | 'B' | 'N' | 'P';
// A piece is its side then its kind: 'wK', 'bR'…
export type Piece = `${Side}${Kind}`;
// A square is its file then its rank: 'a1' … 'h8'.
export type Square = string;
export type Position = Readonly<Record<Square, Piece>>;

export interface Move {
  from: Square;
  to: Square;
}

export const FILES = 'abcdefgh';
export const squareAt = (file: number, rank: number): Square => `${FILES[file]}${rank + 1}`;
export const fileOf = (sq: Square) => FILES.indexOf(sq[0]);
export const rankOf = (sq: Square) => Number(sq[1]) - 1;
const inside = (file: number, rank: number) => file >= 0 && file < 8 && rank >= 0 && rank < 8;
const sideOf = (piece: Piece) => piece[0] as Side;
const kindOf = (piece: Piece) => piece[1] as Kind;
export const other = (side: Side): Side => (side === 'w' ? 'b' : 'w');

const KNIGHT: readonly (readonly [number, number])[] = [
  [1, 2],
  [2, 1],
  [2, -1],
  [1, -2],
  [-1, -2],
  [-2, -1],
  [-2, 1],
  [-1, 2],
];
const ROOK: readonly (readonly [number, number])[] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];
const BISHOP: readonly (readonly [number, number])[] = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];
const ALL = [...ROOK, ...BISHOP];

// Where the piece on `from` may go, without looking at its own king's safety.
function reach(pos: Position, from: Square): Square[] {
  const piece = pos[from];
  if (!piece) return [];
  const side = sideOf(piece);
  const f = fileOf(from);
  const r = rankOf(from);
  const out: Square[] = [];
  const step = (df: number, dr: number): boolean => {
    if (!inside(f + df, r + dr)) return false;
    const to = squareAt(f + df, r + dr);
    const there = pos[to];
    if (!there || sideOf(there) !== side) out.push(to);
    return !there;
  };
  const slide = (dirs: readonly (readonly [number, number])[]) => {
    for (const [df, dr] of dirs) for (let n = 1; n < 8 && step(df * n, dr * n); n++);
  };
  switch (kindOf(piece)) {
    case 'K':
      for (const [df, dr] of ALL) step(df, dr);
      break;
    case 'N':
      for (const [df, dr] of KNIGHT) step(df, dr);
      break;
    case 'R':
      slide(ROOK);
      break;
    case 'B':
      slide(BISHOP);
      break;
    case 'Q':
      slide(ALL);
      break;
    case 'P': {
      const dir = side === 'w' ? 1 : -1;
      const home = side === 'w' ? 1 : 6;
      if (inside(f, r + dir) && !pos[squareAt(f, r + dir)]) {
        out.push(squareAt(f, r + dir));
        if (r === home && !pos[squareAt(f, r + 2 * dir)]) out.push(squareAt(f, r + 2 * dir));
      }
      for (const df of [-1, 1]) {
        if (!inside(f + df, r + dir)) continue;
        const there = pos[squareAt(f + df, r + dir)];
        if (there && sideOf(there) !== side) out.push(squareAt(f + df, r + dir));
      }
      break;
    }
  }
  return out;
}

export function play(pos: Position, move: Move): Position {
  const next: Record<Square, Piece> = { ...pos };
  next[move.to] = next[move.from];
  delete next[move.from];
  return next;
}

export function inCheck(pos: Position, side: Side): boolean {
  const king = Object.keys(pos).find((sq) => pos[sq] === `${side}K`);
  if (!king) return false;
  return Object.keys(pos).some((sq) => sideOf(pos[sq]) !== side && reach(pos, sq).includes(king));
}

// The squares the piece on `from` may legally go to: a move that leaves its own king in check is not legal.
export function targets(pos: Position, from: Square): Square[] {
  const piece = pos[from];
  if (!piece) return [];
  return reach(pos, from).filter((to) => !inCheck(play(pos, { from, to }), sideOf(piece)));
}

export function legalMoves(pos: Position, side: Side): Move[] {
  return Object.keys(pos)
    .filter((sq) => sideOf(pos[sq]) === side)
    .sort()
    .flatMap((from) => targets(pos, from).map((to) => ({ from, to })));
}

export const isMate = (pos: Position, side: Side) => inCheck(pos, side) && legalMoves(pos, side).length === 0;
export const isCapture = (pos: Position, move: Move) => pos[move.to] !== undefined;
export const sameMove = (a: Move, b: Move) => a.from === b.from && a.to === b.to;

// White moves that mate at once.
export const matesInOne = (pos: Position): Move[] => legalMoves(pos, 'w').filter((m) => isMate(play(pos, m), 'b'));

// White, to move, forces mate in at most n moves.
export function forcesMate(pos: Position, n: number): boolean {
  if (matesInOne(pos).length > 0) return true;
  return n > 1 && legalMoves(pos, 'w').some((m) => isLost(play(pos, m), n - 1));
}
// Black, to move, is mated, or can move and is mated within n white moves whatever the reply (a stalemate is no win).
function isLost(pos: Position, n: number): boolean {
  if (isMate(pos, 'b')) return true;
  const replies = legalMoves(pos, 'b');
  return replies.length > 0 && replies.every((reply) => forcesMate(play(pos, reply), n));
}
// White first moves that force mate in at most n moves.
export const keysOfMate = (pos: Position, n: number): Move[] => legalMoves(pos, 'w').filter((m) => isLost(play(pos, m), n - 1));

// ---- The three problems of Gérard. Nico plays White. ----

export interface Problem {
  position: Position;
  // A mate in several moves: White's forcing moves and the replies the game plays, in turn (white, black, white...).
  // The last move is White's mate.
  line?: readonly Move[];
  // Problem 3 only: the square of the rook that Gérard adds with Black's first reply while he cheats.
  cheatRook?: Square;
}

const mv = (text: string): Move => ({ from: text.slice(0, 2), to: text.slice(2) });

export const PROBLEMS: readonly Problem[] = [
  // 1. A full board, as in a real game: the queen mates on f7, backed by the bishop. One move.
  {
    position: {
      e1: 'wK', h5: 'wQ', c4: 'wB', a1: 'wR', h1: 'wR', c3: 'wN', a2: 'wP', b2: 'wP', c2: 'wP', d2: 'wP', e4: 'wP', f2: 'wP', g2: 'wP', h2: 'wP',
      e8: 'bK', d8: 'bQ', c8: 'bB', f8: 'bB', c6: 'bN', g8: 'bN', a8: 'bR', h8: 'bR', a7: 'bP', b7: 'bP', c7: 'bP', d6: 'bP', e5: 'bP', f7: 'bP', g7: 'bP', h7: 'bP',
    },
  },
  // 2. Mate in two: the queen is given away on h7, then the rook mates on the open file.
  {
    position: { g1: 'wK', h5: 'wQ', d3: 'wR', e7: 'wN', a2: 'wP', f2: 'wP', g2: 'wP', h8: 'bK', c7: 'bQ', a8: 'bR', f8: 'bR', b7: 'bB', a7: 'bP', b6: 'bP', f7: 'bP', g7: 'bP', h7: 'bP' },
    line: ['h5h7', 'h8h7', 'd3h3'].map(mv),
  },
  // 3. Mate in three: the queen is given away on d8, a double check drives the king out, the bishop mates.
  {
    position: {
      c1: 'wK', d1: 'wR', d3: 'wQ', d2: 'wB', a2: 'wP', b2: 'wP', c2: 'wP', f2: 'wP', g2: 'wP', h2: 'wP',
      e8: 'bK', e5: 'bQ', e4: 'bN', b8: 'bN', c8: 'bB', f8: 'bB', a8: 'bR', h8: 'bR', a7: 'bP', b7: 'bP', c6: 'bP', f7: 'bP', g7: 'bP', h7: 'bP',
    },
    line: ['d3d8', 'e8d8', 'd2g5', 'd8c7', 'g5d8'].map(mv),
    cheatRook: 'd5',
  },
];

// How many moves White needs.
export const movesOf = (problem: Problem) => ((problem.line?.length ?? 1) + 1) / 2;

// The position once White has played `step` moves of the line and Black has answered, with or without Gérard's rook.
export function positionAt(problem: Problem, step: number, cheat = false): Position {
  let pos = problem.position;
  for (const move of (problem.line ?? []).slice(0, step * 2)) pos = play(pos, move);
  return cheat && step > 0 && problem.cheatRook ? { ...pos, [problem.cheatRook]: 'bR' } : pos;
}
