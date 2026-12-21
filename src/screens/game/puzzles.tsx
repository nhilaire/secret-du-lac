// The mechanisms of chapters 2 to 4: the chessboard (problems, then the four pieces to stand), the carved stone of
// the island, the belt rack, the school clock and the three rings of the door of the guardians.
// Presentation only: every rule is in src/game. Touch targets are at least 44 dp.
import { ReactNode, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FILES, Kind, legalMoves, Position } from '../../game/chess';
import { boardCell } from '../../game/layout';
import { RingPiece, RopeId, TrayPiece } from '../../game/types';
import { Panel } from './overlays';

const INK = '#2b2118';
const PAPER = '#efe2c0';
const PANEL = '#1b1626';
const GOLD = '#f2c14e';
const LIGHT = '#f6f1e7';
const DARK_SQUARE = '#8a6a4a';
const LIGHT_SQUARE = '#e6d3ac';

// Text glyphs (the variation selector keeps them from turning into emoji).
const GLYPH: Record<Kind, string> = { K: '♚\uFE0E', Q: '♛\uFE0E', R: '♜\uFE0E', B: '♝\uFE0E', N: '♞\uFE0E', P: '♟\uFE0E' };
export const TRAY: readonly TrayPiece[] = ['R', 'N', 'B', 'Q'];

// A board that takes the full height of the screen, its title, extras and close button on the side.
function BoardFrame({ testID, title, closeLabel, onClose, side, children }: { testID: string; title: string; closeLabel: string; onClose: () => void; side?: ReactNode; children: ReactNode }) {
  return (
    <View testID={testID} style={[StyleSheet.absoluteFill, styles.frame]}>
      <View>{children}</View>
      <View style={styles.side}>
        <Text style={styles.sideTitle} accessibilityRole="header">
          {title}
        </Text>
        {side}
        <Pressable testID="view-close" accessibilityRole="button" accessibilityLabel={closeLabel} onPress={onClose} style={({ pressed }) => [styles.sideClose, pressed && styles.pressed]}>
          <Text style={styles.sideCloseText}>{closeLabel}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const squareName = (file: number, rank: number) => `${FILES[file]}${rank + 1}`;

// ---------- chessboard ----------

export function ChessView({ title, trayTitle, position, placed, pieceNames, height, closeLabel, onMove, onPlace, onClose }: {
  title: string;
  trayTitle: string;
  // The problem on the board, or null when the board is free (the four pieces of the tray are stood on it).
  position: Position | null;
  placed: Partial<Record<TrayPiece, string>>;
  pieceNames: Record<TrayPiece, string>;
  height: number;
  closeLabel: string;
  onMove: (from: string, to: string) => void;
  onPlace: (piece: TrayPiece, square: string | null) => void;
  onClose: () => void;
}) {
  // A square of the board (problem) or a piece of the tray (placing).
  const [picked, setPicked] = useState<string | null>(null);
  const cell = boardCell(height, 8);
  const standing: Record<string, TrayPiece> = {};
  for (const p of TRAY) if (placed[p]) standing[placed[p] as string] = p;
  const from = position && picked && position[picked]?.[0] === 'w' ? picked : null;
  const marks = position && from ? legalMoves(position, 'w').filter((m) => m.from === from).map((m) => m.to) : [];

  const onSquare = (sq: string) => {
    if (position) {
      if (from && marks.includes(sq)) {
        setPicked(null);
        onMove(from, sq);
      } else setPicked(position[sq]?.[0] === 'w' && sq !== from ? sq : null);
      return;
    }
    const tray = TRAY.find((p) => p === picked);
    if (tray) {
      setPicked(null);
      onPlace(tray, sq);
    } else if (standing[sq]) onPlace(standing[sq], null);
  };

  return (
    <BoardFrame
      testID="view-chess"
      title={title}
      closeLabel={closeLabel}
      onClose={onClose}
      side={
        position ? null : (
          <View style={styles.tray}>
            <Text style={styles.trayTitle}>{trayTitle}</Text>
            <View style={styles.trayRow}>
              {TRAY.map((p) => (
                <Pressable
                  key={p}
                  testID={`tray-${p}`}
                  accessibilityRole="button"
                  accessibilityLabel={pieceNames[p]}
                  accessibilityState={{ selected: picked === p }}
                  onPress={() => setPicked(picked === p ? null : p)}
                  style={[styles.trayPiece, picked === p && styles.trayPicked, placed[p] !== undefined && styles.trayStanding]}
                >
                  <Text style={styles.whitePiece}>{GLYPH[p]}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )
      }
    >
      <View style={{ width: cell * 8, height: cell * 8 }}>
        {[7, 6, 5, 4, 3, 2, 1, 0].map((rank) => (
          <View key={rank} style={styles.row}>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((file) => {
              const sq = squareName(file, rank);
              const piece = position ? position[sq] : standing[sq] ? `w${standing[sq]}` : undefined;
              const marked = marks.includes(sq);
              return (
                <Pressable
                  key={sq}
                  testID={`chess-${sq}`}
                  accessibilityRole="button"
                  accessibilityLabel={sq}
                  onPress={() => onSquare(sq)}
                  style={[{ width: cell, height: cell }, styles.square, { backgroundColor: (file + rank) % 2 === 0 ? DARK_SQUARE : LIGHT_SQUARE }, sq === from && styles.squarePicked, marked && styles.squareMarked]}
                >
                  {file === 0 && <Text style={styles.coordRank}>{rank + 1}</Text>}
                  {rank === 0 && <Text style={styles.coordFile}>{FILES[file]}</Text>}
                  {piece !== undefined && (
                    <Text testID={`chess-piece-${sq}`} style={[piece[0] === 'w' ? styles.whitePiece : styles.blackPiece, { fontSize: cell * 0.72, lineHeight: cell * 0.9 }]}>
                      {GLYPH[piece[1] as Kind]}
                    </Text>
                  )}
                  {marked && <View testID={`chess-mark-${sq}`} style={[styles.dot, { width: cell * 0.26, height: cell * 0.26, borderRadius: cell * 0.13 }]} />}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </BoardFrame>
  );
}

// ---------- carved stone of the island ----------

export function StoneView({ title, size, start, goal, pressed, height, closeLabel, onPress, onClose }: {
  title: string;
  size: number;
  start: string;
  goal: string;
  pressed: readonly string[];
  height: number;
  closeLabel: string;
  onPress: (square: string) => void;
  onClose: () => void;
}) {
  const cell = boardCell(height, size);
  const ranks = Array.from({ length: size }, (_, i) => size - 1 - i);
  const files = Array.from({ length: size }, (_, i) => i);
  const current = pressed[pressed.length - 1] ?? start;
  return (
    <BoardFrame testID="view-stone" title={title} closeLabel={closeLabel} onClose={onClose}>
      <View style={[{ width: cell * size, height: cell * size }, styles.stone]}>
        {ranks.map((rank) => (
          <View key={rank} style={styles.row}>
            {files.map((file) => {
              const sq = squareName(file, rank);
              const down = pressed.includes(sq);
              return (
                <Pressable
                  key={sq}
                  testID={`stone-${sq}`}
                  accessibilityRole="button"
                  accessibilityLabel={sq}
                  accessibilityState={{ selected: down }}
                  onPress={() => onPress(sq)}
                  style={[{ width: cell, height: cell }, styles.stoneSquare, (file + rank) % 2 === 0 && styles.stoneSquareAlt, down && styles.stoneDown, sq === current && styles.stoneCurrent]}
                >
                  {sq === start && <Text style={[styles.stoneSign, { fontSize: cell * 0.6, lineHeight: cell * 0.8 }]}>{GLYPH.R}</Text>}
                  {sq === goal && <Text style={[styles.stoneSign, { fontSize: cell * 0.6, lineHeight: cell * 0.8 }]}>★</Text>}
                  {down && <View testID={`stone-down-${sq}`} style={styles.stoneDot} />}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </BoardFrame>
  );
}

// ---------- belt rack ----------

// Hung in an order that is not the answer (the same as in the scene of the dojo).
export const BELT_DISPLAY = ['sun', 'crane', 'wave', 'mountain', 'leaf', 'moon'] as const;
const BELT_COLOR: Record<string, string> = { wave: '#3f6fc4', leaf: '#4f9a4a', sun: '#e8c33a', moon: '#f1ece0', mountain: '#7a5232', crane: '#c8443a' };

export function BeltsView({ title, names, touched, closeLabel, onTouch, onLook, onClose }: {
  title: string;
  names: Record<string, string>;
  // The last belts touched, oldest first.
  touched: readonly string[];
  closeLabel: string;
  onTouch: (id: string) => void;
  onLook: (id: string) => void;
  onClose: () => void;
}) {
  return (
    <Panel testID="view-belts" title={title} closeLabel={closeLabel} onClose={onClose}>
      <View style={styles.belts}>
        {BELT_DISPLAY.map((id) => (
          <Pressable key={id} testID={`belt-${id}`} accessibilityRole="button" accessibilityLabel={names[id]} onPress={() => onTouch(id)} onLongPress={() => onLook(id)} style={({ pressed }) => [styles.belt, pressed && styles.beltPulled]}>
            <View style={[styles.beltStrip, { backgroundColor: BELT_COLOR[id] }]} />
            <Text style={styles.beltName}>{names[id]}</Text>
          </Pressable>
        ))}
      </View>
      <View testID="belts-touched" style={styles.chips}>
        {touched.map((id, i) => (
          <View key={`${id}-${i}`} style={[styles.chip, { backgroundColor: BELT_COLOR[id] }]} />
        ))}
      </View>
    </Panel>
  );
}

// ---------- clock ----------

// A face with its two hands; `minute` is null while the long hand is missing. Hours and minutes count in twelfths.
function ClockFace({ hour, minute, size }: { hour: number; minute: number | null; size: number }) {
  const hand = (testID: string, turn: number, length: number, width: number) => (
    <View testID={testID} pointerEvents="none" style={[StyleSheet.absoluteFill, styles.handBox, { transform: [{ rotate: `${turn}deg` }] }]}>
      <View style={{ width, height: length, marginBottom: size / 2, backgroundColor: INK, borderRadius: width / 2 }} />
    </View>
  );
  return (
    <View style={[styles.face, { width: size, height: size, borderRadius: size / 2 }]}>
      {Array.from({ length: 12 }, (_, i) => (
        <View key={i} pointerEvents="none" style={[StyleSheet.absoluteFill, styles.handBox, { transform: [{ rotate: `${i * 30}deg` }] }]}>
          <View style={{ width: i % 3 === 0 ? 4 : 2, height: i % 3 === 0 ? 10 : 6, marginBottom: size - 22, backgroundColor: INK }} />
        </View>
      ))}
      {hand('clock-hand-h', hour * 30 + (minute ?? 0) * 2.5, size * 0.26, 6)}
      {minute !== null && hand('clock-hand-m', minute * 30, size * 0.4, 4)}
      <View style={styles.hub} />
    </View>
  );
}

function TurnButton({ testID, label, onPress }: { testID: string; label: string; onPress: () => void }) {
  return (
    <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.turn, pressed && styles.pressed]}>
      <Text style={styles.turnText}>{label} ↻</Text>
    </Pressable>
  );
}

export function ClockView({ title, hour, minute, hourLabel, minuteLabel, closeLabel, onTurn, onClose }: {
  title: string;
  hour: number;
  minute: number | null;
  hourLabel: string;
  minuteLabel: string;
  closeLabel: string;
  onTurn: (hand: 'h' | 'm') => void;
  onClose: () => void;
}) {
  return (
    <Panel testID="view-clock" title={title} closeLabel={closeLabel} onClose={onClose}>
      <View style={styles.clock}>
        <ClockFace hour={hour} minute={minute} size={180} />
        <View style={styles.turns}>
          <TurnButton testID="clock-h" label={hourLabel} onPress={() => onTurn('h')} />
          <TurnButton testID="clock-m" label={minuteLabel} onPress={() => onTurn('m')} />
        </View>
      </View>
    </Panel>
  );
}

// ---------- the three rings ----------

const BELL_SIZE: Record<RopeId, number> = { l: 30, m: 23, s: 16 };
// Shown in an order that is not the answer.
const BELL_DISPLAY: readonly RopeId[] = ['m', 'l', 's'];

export function RingsView({ title, labels, bellNames, pieceName, pieceGlyph, bells, hour, minute, hourLabel, minuteLabel, closeLabel, onBell, onPiece, onTurn, onClose }: {
  title: string;
  labels: { bells: string; piece: string; clock: string };
  bellNames: Record<RopeId, string>;
  pieceName: string;
  pieceGlyph: RingPiece;
  // The last bells rung, oldest first.
  bells: readonly RopeId[];
  hour: number;
  minute: number;
  hourLabel: string;
  minuteLabel: string;
  closeLabel: string;
  onBell: (bell: RopeId) => void;
  onPiece: () => void;
  onTurn: (hand: 'h' | 'm') => void;
  onClose: () => void;
}) {
  const kind: Record<RingPiece, Kind> = { pawn: 'P', rook: 'R', knight: 'N', bishop: 'B', queen: 'Q', king: 'K' };
  return (
    <Panel testID="view-rings" title={title} closeLabel={closeLabel} onClose={onClose}>
      <View style={styles.rings}>
        <View style={styles.ring}>
          <Text style={styles.ringLabel}>{labels.bells}</Text>
          <View style={styles.ringBells}>
            {BELL_DISPLAY.map((b) => (
              <Pressable key={b} testID={`ring-bell-${b}`} accessibilityRole="button" accessibilityLabel={bellNames[b]} onPress={() => onBell(b)} style={({ pressed }) => [styles.ringBell, pressed && styles.pressed]}>
                <View style={{ width: BELL_SIZE[b], height: BELL_SIZE[b], borderTopLeftRadius: BELL_SIZE[b] / 2, borderTopRightRadius: BELL_SIZE[b] / 2, backgroundColor: GOLD, borderColor: INK, borderWidth: 2 }} />
              </Pressable>
            ))}
          </View>
          <View testID="ring-bells-rung" style={styles.chips}>
            {bells.map((b, i) => (
              <View key={`${b}-${i}`} style={{ width: BELL_SIZE[b] / 2 + 2, height: BELL_SIZE[b] / 2 + 2, borderRadius: 3, backgroundColor: GOLD }} />
            ))}
          </View>
        </View>
        <View style={styles.ring}>
          <Text style={styles.ringLabel}>{labels.piece}</Text>
          <Pressable testID="ring-piece" accessibilityRole="button" accessibilityLabel={pieceName} onPress={onPiece} style={({ pressed }) => [styles.ringPiece, pressed && styles.pressed]}>
            <Text style={styles.ringGlyph}>{GLYPH[kind[pieceGlyph]]}</Text>
            <Text testID="ring-piece-name" style={styles.ringPieceName}>
              {pieceName} ↻
            </Text>
          </Pressable>
        </View>
        <View style={styles.ring}>
          <Text style={styles.ringLabel}>{labels.clock}</Text>
          <ClockFace hour={hour} minute={minute} size={96} />
          <View style={styles.ringTurns}>
            <TurnButton testID="ring-h" label={hourLabel} onPress={() => onTurn('h')} />
            <TurnButton testID="ring-m" label={minuteLabel} onPress={() => onTurn('m')} />
          </View>
        </View>
      </View>
    </Panel>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.7 },
  frame: { flexDirection: 'row', backgroundColor: PANEL, justifyContent: 'center' },
  side: { width: 190, paddingHorizontal: 12, paddingVertical: 10, justifyContent: 'space-between' },
  sideTitle: { color: GOLD, fontSize: 17, fontWeight: '800' },
  sideClose: { minHeight: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: '#3a3350', borderColor: GOLD, borderWidth: 2 },
  sideCloseText: { color: LIGHT, fontSize: 16, fontWeight: '800' },
  row: { flexDirection: 'row' },

  square: { alignItems: 'center', justifyContent: 'center' },
  squarePicked: { borderColor: GOLD, borderWidth: 3 },
  // A move is shown by an outline and a dot, never by a colour alone.
  squareMarked: { borderColor: INK, borderWidth: 3, borderStyle: 'dashed' },
  dot: { position: 'absolute', backgroundColor: INK, borderColor: LIGHT, borderWidth: 2 },
  coordRank: { position: 'absolute', left: 2, top: 0, fontSize: 10, fontWeight: '800', color: INK },
  coordFile: { position: 'absolute', right: 3, bottom: 0, fontSize: 10, fontWeight: '800', color: INK },
  whitePiece: { color: '#fffaf0', fontSize: 30, textShadowColor: '#000000', textShadowRadius: 3, textShadowOffset: { width: 0, height: 0 } },
  blackPiece: { color: '#17121f', textShadowColor: '#f6f1e7', textShadowRadius: 2, textShadowOffset: { width: 0, height: 0 } },
  tray: { gap: 6 },
  trayTitle: { color: LIGHT, fontSize: 14, fontWeight: '700' },
  trayRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  trayPiece: { width: 76, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 8, backgroundColor: DARK_SQUARE, borderColor: DARK_SQUARE, borderWidth: 3 },
  trayPicked: { borderColor: GOLD },
  trayStanding: { opacity: 0.45 },

  stone: { backgroundColor: '#8d8676' },
  stoneSquare: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#a39b88', borderColor: '#6d6658', borderWidth: 2 },
  stoneSquareAlt: { backgroundColor: '#958d7b' },
  stoneDown: { backgroundColor: '#6f6959', borderColor: '#3f3a30', borderWidth: 4 },
  stoneCurrent: { borderColor: GOLD, borderWidth: 4 },
  stoneSign: { color: '#4a443a' },
  stoneDot: { position: 'absolute', width: 12, height: 12, borderRadius: 6, right: 6, top: 6, backgroundColor: GOLD, borderColor: INK, borderWidth: 2 },

  belts: { flex: 1, flexDirection: 'row', justifyContent: 'space-evenly' },
  belt: { width: 92, alignItems: 'center' },
  beltPulled: { paddingTop: 10 },
  beltStrip: { flex: 1, width: 26, borderColor: INK, borderWidth: 2, borderBottomLeftRadius: 6, borderBottomRightRadius: 6 },
  beltName: { color: LIGHT, fontSize: 13, fontWeight: '700', minHeight: 44, textAlign: 'center', textAlignVertical: 'center' },
  chips: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 4, minHeight: 18 },
  chip: { width: 20, height: 10, borderRadius: 3, borderColor: INK, borderWidth: 1 },

  clock: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly' },
  face: { backgroundColor: PAPER, borderColor: '#8a5a2b', borderWidth: 6 },
  handBox: { alignItems: 'center', justifyContent: 'center' },
  hub: { position: 'absolute', alignSelf: 'center', top: '50%', width: 10, height: 10, marginTop: -5, borderRadius: 5, backgroundColor: '#8a5a2b' },
  turns: { gap: 14 },
  turn: { minHeight: 48, minWidth: 170, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, backgroundColor: GOLD },
  turnText: { color: INK, fontSize: 15, fontWeight: '800' },

  rings: { flex: 1, flexDirection: 'row', justifyContent: 'space-evenly' },
  ring: { alignItems: 'center', gap: 6, flex: 1 },
  ringLabel: { color: GOLD, fontSize: 14, fontWeight: '800' },
  ringBells: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  ringBell: { width: 50, height: 56, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 6, borderRadius: 8, backgroundColor: '#3a3350' },
  ringPiece: { minWidth: 120, minHeight: 96, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: '#3a3350', paddingHorizontal: 8 },
  ringGlyph: { color: LIGHT, fontSize: 40 },
  ringPieceName: { color: LIGHT, fontSize: 15, fontWeight: '700' },
  ringTurns: { gap: 6 },
});
