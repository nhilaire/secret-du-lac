import { forcesMate, inCheck, isCapture, isMate, keysOfMate, legalMoves, matesInOne, movesOf, play, Position, positionAt, PROBLEMS, sameMove, targets } from '../game/chess';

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

  it('problem 1 is a full board with exactly one mating move', () => {
    expect(Object.keys(one.position).length).toBeGreaterThanOrEqual(24);
    expect(matesInOne(one.position)).toEqual([{ from: 'h5', to: 'f7' }]);
    expect(movesOf(one)).toBe(1);
  });

  it('problem 2 is a mate in two: no mate in one, one key (a queen given away), then the rook mates', () => {
    expect(movesOf(two)).toBe(2);
    const line = two.line!;
    expect(matesInOne(two.position)).toEqual([]);
    expect(keysOfMate(two.position, 2)).toEqual([line[0]]);
    expect(isCapture(two.position, line[0])).toBe(true);
    expect(legalMoves(play(two.position, line[0]), 'b')).toEqual([line[1]]);
    expect(matesInOne(positionAt(two, 1))).toEqual([line[2]]);
    expect(positionAt(two, 1)[line[2].from]).toBe('wR');
  });

  it('problem 3 is a mate in three: no shorter mate, one key, the reply is legal at each step and the line mates', () => {
    expect(movesOf(three)).toBe(3);
    const line = three.line!;
    expect(matesInOne(three.position)).toEqual([]);
    expect(keysOfMate(three.position, 2)).toEqual([]);
    expect(keysOfMate(three.position, 3)).toEqual([line[0]]);
    // After the key and its reply: no mate in one, one move forces mate, and it is a double check.
    const second = positionAt(three, 1);
    expect(legalMoves(play(three.position, line[0]), 'b').some((m) => sameMove(m, line[1]))).toBe(true);
    expect(matesInOne(second)).toEqual([]);
    expect(keysOfMate(second, 2)).toEqual([line[2]]);
    const checked = play(second, line[2]);
    expect(legalMoves(checked, 'b').every((m) => checked[m.from] === 'bK')).toBe(true);
    expect(legalMoves(checked, 'b').some((m) => sameMove(m, line[3]))).toBe(true);
    // Whatever the king does, White mates; the game plays the line.
    for (const reply of legalMoves(checked, 'b')) expect(matesInOne(play(checked, reply)).length).toBe(1);
    expect(matesInOne(positionAt(three, 2))).toEqual([line[4]]);
  }, 120000);

  it("with Gérard's extra rook added to the first reply, the mate is gone", () => {
    const rigged = positionAt(three, 1, true);
    expect(rigged[three.cheatRook!]).toBe('bR');
    expect(three.position[three.cheatRook!]).toBeUndefined();
    expect(positionAt(three, 1)[three.cheatRook!]).toBeUndefined();
    expect(positionAt(three, 0, true)).toEqual(three.position);
    expect(forcesMate(rigged, 2)).toBe(false);
  }, 120000);

  it('the three problems are three different mates', () => {
    const mating = [one, two, three].map((p) => {
      const last = positionAt(p, movesOf(p) - 1);
      return last[matesInOne(last)[0].from];
    });
    expect(mating).toEqual(['wQ', 'wR', 'wB']);
  });
});
