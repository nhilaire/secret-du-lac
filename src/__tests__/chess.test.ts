import { afterKey, inCheck, isCapture, isMate, keysOfMateInTwo, legalMoves, matesInOne, play, Position, PROBLEMS, sameMove, targets } from '../game/chess';

const sorted = (list: string[]) => [...list].sort();

describe('chess rules (AC-59)', () => {
  it('moves the king one square and never onto an attacked square', () => {
    const pos: Position = { e1: 'wK', a2: 'bR', h8: 'bK' };
    expect(sorted(targets(pos, 'e1'))).toEqual(['d1', 'f1']);
  });

  it('slides the rook, the bishop and the queen up to the first piece, capturing an enemy only', () => {
    const pos: Position = { a1: 'wR', a4: 'wP', d1: 'bN', e5: 'wB', g7: 'bP', c3: 'wP', h1: 'wK', h8: 'bK' };
    expect(sorted(targets(pos, 'a1'))).toEqual(['a2', 'a3', 'b1', 'c1', 'd1']);
    expect(sorted(targets(pos, 'e5'))).toEqual(['b8', 'c7', 'd4', 'd6', 'f4', 'f6', 'g3', 'g7', 'h2']);
    const queen: Position = { d4: 'wQ', d6: 'bP', f4: 'wP', a1: 'wK', h3: 'bK' };
    expect(sorted(targets(queen, 'd4'))).toEqual(sorted(['d5', 'd6', 'd3', 'd2', 'd1', 'c4', 'b4', 'a4', 'e4', 'e5', 'f6', 'g7', 'c5', 'b6', 'a7', 'e3', 'f2', 'g1', 'c3', 'b2', 'h8']));
  });

  it('jumps the knight in an L, over the pieces', () => {
    const pos: Position = { b1: 'wN', a2: 'wP', b2: 'wP', c2: 'wP', d2: 'bR', e1: 'wK', e8: 'bK' };
    expect(sorted(targets(pos, 'b1'))).toEqual(['a3', 'c3', 'd2']);
  });

  it('moves the pawns forward, two squares from their first rank, and captures in diagonal', () => {
    const pos: Position = { e2: 'wP', d3: 'bP', f3: 'wN', a7: 'bP', b6: 'wP', h4: 'wP', h5: 'bP', a1: 'wK', h8: 'bK' };
    expect(sorted(targets(pos, 'e2'))).toEqual(['d3', 'e3', 'e4']);
    expect(sorted(targets(pos, 'a7'))).toEqual(['a5', 'a6', 'b6']);
    expect(targets(pos, 'h4')).toEqual([]);
  });

  it('refuses a move that leaves the own king in check, and sees check and checkmate', () => {
    const pinned: Position = { e1: 'wK', e2: 'wR', e8: 'bR', a8: 'bK' };
    expect(sorted(targets(pinned, 'e2'))).toEqual(['e3', 'e4', 'e5', 'e6', 'e7', 'e8']);
    const check: Position = { e1: 'wK', e8: 'bR', a8: 'bK' };
    expect(inCheck(check, 'w')).toBe(true);
    expect(isMate(check, 'w')).toBe(false);
    const mate: Position = { h1: 'wK', g2: 'bQ', g3: 'bK' };
    expect(isMate(mate, 'w')).toBe(true);
    const stalemate: Position = { h1: 'wK', g3: 'bQ', a8: 'bK' };
    expect(inCheck(stalemate, 'w')).toBe(false);
    expect(legalMoves(stalemate, 'w')).toEqual([]);
    expect(isMate(stalemate, 'w')).toBe(false);
  });
});

describe('the problems of Gérard (AC-59)', () => {
  const [one, two, three] = PROBLEMS;

  it('problem 1 has exactly one mating move', () => {
    expect(matesInOne(one.position)).toEqual([{ from: 'a1', to: 'a8' }]);
  });

  it('problem 2 has exactly one mating move and a capture that does not mate', () => {
    expect(matesInOne(two.position)).toEqual([{ from: 'g5', to: 'f7' }]);
    const captures = legalMoves(two.position, 'w').filter((m) => isCapture(two.position, m));
    expect(captures).toEqual([{ from: 'g5', to: 'h7' }]);
    expect(isMate(play(two.position, captures[0]), 'b')).toBe(false);
  });

  it('problem 3 has no mate in one and exactly one first move that forces mate, whatever Black replies', () => {
    expect(matesInOne(three.position)).toEqual([]);
    expect(keysOfMateInTwo(three.position)).toEqual([three.key]);
    const afterKeyMove = play(three.position, three.key!);
    const replies = legalMoves(afterKeyMove, 'b');
    expect(replies.length).toBeGreaterThan(0);
    expect(replies.some((m) => sameMove(m, three.reply!))).toBe(true);
    expect(matesInOne(afterKey(three, false))).toEqual([{ from: 'h6', to: 'f7' }]);
  });

  it("with Gérard's extra rook added to the reply, no second move mates", () => {
    const rigged = afterKey(three, true);
    expect(rigged[three.cheatRook!]).toBe('bR');
    expect(three.position[three.cheatRook!]).toBeUndefined();
    expect(matesInOne(rigged)).toEqual([]);
  });
});
