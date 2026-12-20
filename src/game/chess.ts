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

// White first moves after which Black can move and, whatever Black replies, White mates.
export function keysOfMateInTwo(pos: Position): Move[] {
  return legalMoves(pos, 'w').filter((m) => {
    const after = play(pos, m);
    const replies = legalMoves(after, 'b');
    return replies.length > 0 && replies.every((reply) => matesInOne(play(after, reply)).length > 0);
  });
}

// ---- The three problems of Gérard. Nico plays White. ----

export interface Problem {
  position: Position;
  // Problem 3 only: the first move that forces mate, the reply the game plays, and the square of the rook that
  // Gérard adds with that reply while he cheats.
  key?: Move;
  reply?: Move;
  cheatRook?: Square;
}

export const PROBLEMS: readonly Problem[] = [
  // 1. The back rank: one move mates.
  { position: { g1: 'wK', a1: 'wR', g8: 'bK', f7: 'bP', g7: 'bP', h7: 'bP' } },
  // 2. The smothered king: taking the pawn is tempting, the knight mates elsewhere.
  { position: { g1: 'wK', g5: 'wN', h8: 'bK', g8: 'bR', g7: 'bP', h7: 'bP' } },
  // 3. Mate in two: the queen is given away so that the knight can mate.
  {
    position: { g1: 'wK', c4: 'wQ', h6: 'wN', h8: 'bK', f8: 'bR', g7: 'bP', h7: 'bP' },
    key: { from: 'c4', to: 'g8' },
    reply: { from: 'f8', to: 'g8' },
    cheatRook: 'a7',
  },
];

// The position of problem 3 once the key and the reply are played, with or without Gérard's rook.
export function afterKey(problem: Problem, cheat: boolean): Position {
  const { key, reply, cheatRook } = problem;
  if (!key || !reply || !cheatRook) return problem.position;
  const pos = play(play(problem.position, key), reply);
  return cheat ? { ...pos, [cheatRook]: 'bR' } : pos;
}
