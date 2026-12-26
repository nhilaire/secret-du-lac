// Everything shown over the scene: the verb menu, the line banner, dialogue choices, the town map, the notebook,
// the pause menu, close views of documents and the four small mechanisms (archive cabinet, piano, padlock, ropes).
// Presentation only: every rule is in src/game. Touch targets are at least 44 dp.
import { ReactNode, useEffect, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ENDING_SPRITES } from '../../art/ending';
import { DRAWERS } from '../../game/data/story';
import { RopeId, Verb, ViewId } from '../../game/types';
import { Picture, SpriteCanvas } from '../../render/Scene';
import { Box, SCENE_H, SCENE_W } from '../../render/transform';

const INK = '#2b2118';
const PAPER = '#efe2c0';
const PANEL = '#1b1626';
const GOLD = '#f2c14e';
const LIGHT = '#f6f1e7';
const DIM = '#9a93a8';

// ---------- verb menu ----------

export function ActionMenu({ title, verbs, labels, anchor, screenW, screenH, onVerb, onClose }: {
  title: string;
  verbs: readonly Verb[];
  labels: Record<Verb, string>;
  anchor: Box;
  screenW: number;
  screenH: number;
  onVerb: (verb: Verb) => void;
  onClose: () => void;
}) {
  const width = 176;
  const height = 34 + verbs.length * 48;
  const left = Math.max(8, Math.min(screenW - width - 8, anchor.x + anchor.w / 2 - width / 2));
  const top = Math.max(8, Math.min(screenH - height - 8, anchor.y + anchor.h / 2 - height / 2));
  return (
    <Pressable testID="menu-backdrop" style={StyleSheet.absoluteFill} onPress={onClose} accessible={false}>
      <View testID="action-menu" style={[styles.menu, { left, top, width }]}>
        <Text style={styles.menuTitle} numberOfLines={1}>
          {title}
        </Text>
        {verbs.map((v) => (
          <Pressable key={v} testID={`verb-${v}`} accessibilityRole="button" accessibilityLabel={labels[v]} onPress={() => onVerb(v)} style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}>
            <Text style={styles.menuText}>{labels[v]}</Text>
          </Pressable>
        ))}
      </View>
    </Pressable>
  );
}

// ---------- lines ----------

// The line being said. A tap anywhere goes to the next one (the screen decides whether the tap counts).
export function LineBanner({ speaker, text, onPress }: { speaker: string; text: string; onPress: () => void }) {
  return (
    <Pressable testID="line-tap" style={[StyleSheet.absoluteFill, styles.lineArea]} onPress={onPress} accessibilityRole="button" accessibilityLabel={text}>
      <View testID="line-banner" style={styles.line}>
        {speaker !== '' && <Text style={styles.lineSpeaker}>{speaker}</Text>}
        <Text style={styles.lineText}>{text}</Text>
      </View>
    </Pressable>
  );
}

export function TopBanner({ testID, text }: { testID: string; text: string }) {
  return (
    <View testID={testID} style={styles.topBanner} pointerEvents="none">
      <Text style={styles.topBannerText}>{text}</Text>
    </View>
  );
}

// ---------- dialogue ----------

export interface Choice {
  id: string;
  text: string;
  heard: boolean;
}

export function DialogueChoices({ who, choices, bye, onPick, onBye }: { who: string; choices: readonly Choice[]; bye: string; onPick: (id: string) => void; onBye: () => void }) {
  return (
    <View testID="dialogue" style={[StyleSheet.absoluteFill, styles.dialogueArea]}>
      <View testID="dialogue-box" style={styles.dialogue}>
        <Text style={styles.lineSpeaker}>{who}</Text>
        {choices.map((c) => (
          <Pressable key={c.id} testID={`topic-${c.id}`} accessibilityRole="button" accessibilityLabel={c.text} onPress={() => onPick(c.id)} style={({ pressed }) => [styles.choice, pressed && styles.pressed]}>
            <Text style={[styles.choiceText, c.heard && styles.choiceHeard]}>{c.text}</Text>
          </Pressable>
        ))}
        <Pressable testID="topic-bye" accessibilityRole="button" accessibilityLabel={bye} onPress={onBye} style={({ pressed }) => [styles.choice, pressed && styles.pressed]}>
          <Text style={styles.choiceText}>{bye}</Text>
        </Pressable>
      </View>
    </View>
  );
}

// ---------- panels ----------

function CloseButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable testID="view-close" accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
      <Text style={styles.closeText}>✕</Text>
    </Pressable>
  );
}

export function Panel({ testID, title, closeLabel, onClose, paper, children }: { testID: string; title?: string; closeLabel: string; onClose: () => void; paper?: boolean; children: ReactNode }) {
  return (
    <View testID={testID} style={[StyleSheet.absoluteFill, styles.shade]}>
      <View style={[styles.panel, paper && styles.paper]}>
        <View style={styles.panelHead}>
          <Text style={[styles.panelTitle, paper && styles.inkText]} numberOfLines={1} accessibilityRole="header">
            {title ?? ''}
          </Text>
          <CloseButton label={closeLabel} onPress={onClose} />
        </View>
        {children}
      </View>
    </View>
  );
}

// ---------- town map ----------

export interface MapPin {
  id: string;
  name: string;
  // Screen position of the pin.
  x: number;
  y: number;
  here: boolean;
}

// A first tap on a pin names the place, a second one goes there.
export function MapOverlay({ title, pins, picked, hint, frame, closeLabel, onPin, onClose }: {
  title: string;
  pins: readonly MapPin[];
  picked: string | null;
  hint: string;
  frame: Box;
  closeLabel: string;
  onPin: (id: string) => void;
  onClose: () => void;
}) {
  return (
    <View testID="map" style={[StyleSheet.absoluteFill, styles.mapArea]}>
      <View style={{ position: 'absolute', left: frame.x, top: frame.y, width: frame.w, height: frame.h }}>
        <Picture name="town" width={frame.w} height={frame.h} />
      </View>
      {pins.map((p) => (
        <Pressable
          key={p.id}
          testID={`pin-${p.id}`}
          accessibilityRole="button"
          accessibilityLabel={p.name}
          accessibilityState={{ selected: picked === p.id }}
          onPress={() => onPin(p.id)}
          style={[styles.pin, { left: p.x - 24, top: p.y - 24 }, p.here && styles.pinHere, picked === p.id && styles.pinPicked]}
        >
          {p.here && <Text style={styles.pinMark}>▼</Text>}
        </Pressable>
      ))}
      <View style={styles.mapHead} pointerEvents="box-none">
        <Text style={styles.mapTitle}>{title}</Text>
        <CloseButton label={closeLabel} onPress={onClose} />
      </View>
      <View testID="map-hint" style={styles.mapHint} pointerEvents="none">
        <Text style={styles.topBannerText}>{hint}</Text>
      </View>
    </View>
  );
}

// ---------- notebook ----------

export function NotebookOverlay({ title, goalsLabel, cluesLabel, noClue, goals, clues, closeLabel, onClose }: {
  title: string;
  goalsLabel: string;
  cluesLabel: string;
  noClue: string;
  goals: readonly { id: string; text: string; done: boolean }[];
  clues: readonly { id: string; text: string }[];
  closeLabel: string;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<'goals' | 'clues'>('goals');
  return (
    <Panel testID="notebook" title={title} closeLabel={closeLabel} onClose={onClose} paper>
      <View style={styles.tabs}>
        {(['goals', 'clues'] as const).map((id) => (
          <Pressable key={id} testID={`notebook-tab-${id}`} accessibilityRole="tab" accessibilityState={{ selected: tab === id }} onPress={() => setTab(id)} style={[styles.tab, tab === id && styles.tabOn]}>
            <Text style={[styles.tabText, tab === id && styles.tabTextOn]}>{id === 'goals' ? goalsLabel : cluesLabel}</Text>
          </Pressable>
        ))}
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollBody}>
        {tab === 'goals' &&
          goals.map((g) => (
            <Text key={g.id} testID={`goal-${g.id}${g.done ? '-done' : ''}`} style={[styles.docText, g.done && styles.struck]}>
              {g.done ? '✓ ' : '• '}
              {g.text}
            </Text>
          ))}
        {tab === 'clues' && clues.length === 0 && <Text style={styles.docText}>{noClue}</Text>}
        {tab === 'clues' &&
          clues.map((c) => (
            <Text key={c.id} testID={`clue-${c.id}`} style={styles.docText}>
              {'• '}
              {c.text}
            </Text>
          ))}
      </ScrollView>
    </Panel>
  );
}

// ---------- pause ----------

export function PauseMenu({ title, resume, quit, onResume, onQuit }: { title: string; resume: string; quit: string; onResume: () => void; onQuit: () => void }) {
  return (
    <View testID="pause-menu" style={[StyleSheet.absoluteFill, styles.shade]}>
      <View style={styles.pause}>
        <Text style={styles.panelTitle} accessibilityRole="header">
          {title}
        </Text>
        <Pressable testID="pause-resume" accessibilityRole="button" accessibilityLabel={resume} onPress={onResume} style={({ pressed }) => [styles.bigButton, pressed && styles.pressed]}>
          <Text style={styles.bigButtonText}>{resume}</Text>
        </Pressable>
        <Pressable testID="pause-quit" accessibilityRole="button" accessibilityLabel={quit} onPress={onQuit} style={({ pressed }) => [styles.bigButton, styles.bigButtonAlt, pressed && styles.pressed]}>
          <Text style={[styles.bigButtonText, styles.lightText]}>{quit}</Text>
        </Pressable>
      </View>
    </View>
  );
}

// ---------- staves ----------

// A note on a five-line stave, by its index in the scale (0 = do … 6 = si). The same drawing serves the stickers
// of the piano keys, the wall poster and the score, in every language.
export function Stave({ note, small }: { note: number; small?: boolean }) {
  const gap = small ? 8 : 10;
  const top = gap * 2;
  const bottomLine = top + gap * 4;
  // mi (2) sits on the bottom line; each step is half a gap.
  const cy = bottomLine - ((note - 2) * gap) / 2;
  const w = gap * 6;
  return (
    <View style={{ width: w, height: bottomLine + gap * 2 }} pointerEvents="none">
      {[0, 1, 2, 3, 4].map((i) => (
        <View key={i} style={[styles.staveLine, { top: top + i * gap, width: w }]} />
      ))}
      {note === 0 && <View style={[styles.staveLine, { top: bottomLine + gap, left: w / 2 - gap * 1.2, width: gap * 2.4 }]} />}
      <View style={[styles.noteHead, { left: w / 2 - gap * 0.7, top: cy - gap / 2, width: gap * 1.4, height: gap, borderRadius: gap / 2 }]} />
    </View>
  );
}

// ---------- documents ----------

export interface Doc {
  view: ViewId;
  title?: string;
  image: boolean;
  texts: readonly string[];
  // Notes drawn on staves (the score).
  staves?: readonly number[];
  // The wall poster: name and number of each note.
  poster?: readonly { note: number; name: string; number: number }[];
}

export function DocumentView({ doc, closeLabel, onClose }: { doc: Doc; closeLabel: string; onClose: () => void }) {
  return (
    <Panel testID={`view-${doc.view}`} title={doc.title} closeLabel={closeLabel} onClose={onClose} paper>
      <View style={styles.docRow}>
        {doc.image && (
          <View style={styles.docImage}>
            <Picture view={doc.view} width={260} height={170} />
          </View>
        )}
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollBody}>
          {doc.staves && (
            <View style={styles.staves}>
              {doc.staves.map((n, i) => (
                <Stave key={i} note={n} />
              ))}
            </View>
          )}
          {doc.poster && (
            <View style={styles.poster}>
              {doc.poster.map((p) => (
                <View key={p.note} testID={`poster-${p.note}`} style={styles.posterCell}>
                  <Stave note={p.note} small />
                  <Text style={styles.posterName}>{p.name}</Text>
                  <Text style={styles.posterNumber}>{p.number}</Text>
                </View>
              ))}
            </View>
          )}
          {doc.texts.map((text) => (
            <Text key={text} style={styles.docText}>
              {text}
            </Text>
          ))}
        </ScrollView>
      </View>
    </Panel>
  );
}

// ---------- archive cabinet ----------

export function CabinetView({ title, drawerLabel, closeLabel, onDrawer, onClose }: { title: string; drawerLabel: (n: number) => string; closeLabel: string; onDrawer: (n: number) => void; onClose: () => void }) {
  // Numbered from the bottom: the first row on screen holds the highest numbers.
  const rows = [3, 2, 1, 0];
  const perRow = DRAWERS / rows.length;
  return (
    <Panel testID="view-cabinet" title={title} closeLabel={closeLabel} onClose={onClose}>
      <View style={styles.cabinet}>
        {rows.map((r) => (
          <View key={r} style={styles.cabinetRow}>
            {Array.from({ length: perRow }, (_, c) => r * perRow + c + 1).map((n) => (
              <Pressable key={n} testID={`drawer-${n}`} accessibilityRole="button" accessibilityLabel={drawerLabel(n)} onPress={() => onDrawer(n)} style={({ pressed }) => [styles.drawer, pressed && styles.pressed]}>
                <Text style={styles.drawerText}>{n}</Text>
                <View style={styles.drawerKnob} />
              </Pressable>
            ))}
          </View>
        ))}
      </View>
    </Panel>
  );
}

// ---------- piano ----------

export function PianoView({ title, names, closeLabel, onKey, onClose }: { title: string; names: readonly string[]; closeLabel: string; onKey: (key: number) => void; onClose: () => void }) {
  return (
    <Panel testID="view-piano" title={title} closeLabel={closeLabel} onClose={onClose}>
      <View style={styles.piano}>
        {names.map((name, i) => (
          <Pressable key={i} testID={`piano-${i}`} accessibilityRole="button" accessibilityLabel={name} onPress={() => onKey(i)} style={({ pressed }) => [styles.pianoKey, pressed && styles.pianoKeyDown]}>
            <View style={styles.sticker}>
              <Stave note={i} small />
            </View>
          </Pressable>
        ))}
      </View>
    </Panel>
  );
}

// ---------- padlock ----------

export function PadlockView({ testID = 'view-padlock', wheels = 4, title, open, upLabel, downLabel, closeLabel, onSubmit, onClose }: {
  testID?: string;
  // Number of wheels (the briefcase has three).
  wheels?: number;
  title: string;
  open: string;
  upLabel: (wheel: number) => string;
  downLabel: (wheel: number) => string;
  closeLabel: string;
  onSubmit: (code: string) => void;
  onClose: () => void;
}) {
  const [digits, setDigits] = useState(() => Array.from({ length: wheels }, () => 0));
  const turn = (i: number, by: number) => setDigits((d) => d.map((v, j) => (j === i ? (v + by + 10) % 10 : v)));
  return (
    <Panel testID={testID} title={title} closeLabel={closeLabel} onClose={onClose}>
      <View style={styles.padlock}>
        {digits.map((d, i) => (
          <View key={i} style={styles.wheel}>
            <Pressable testID={`padlock-up-${i}`} accessibilityRole="button" accessibilityLabel={upLabel(i + 1)} onPress={() => turn(i, 1)} style={({ pressed }) => [styles.wheelButton, pressed && styles.pressed]}>
              <Text style={styles.wheelArrow}>▲</Text>
            </Pressable>
            <Text testID={`padlock-digit-${i}`} style={styles.wheelDigit}>
              {d}
            </Text>
            <Pressable testID={`padlock-down-${i}`} accessibilityRole="button" accessibilityLabel={downLabel(i + 1)} onPress={() => turn(i, -1)} style={({ pressed }) => [styles.wheelButton, pressed && styles.pressed]}>
              <Text style={styles.wheelArrow}>▼</Text>
            </Pressable>
          </View>
        ))}
        <Pressable testID="padlock-open" accessibilityRole="button" accessibilityLabel={open} onPress={() => onSubmit(digits.join(''))} style={({ pressed }) => [styles.bigButton, styles.padlockOpen, pressed && styles.pressed]}>
          <Text style={styles.bigButtonText}>{open}</Text>
        </Pressable>
      </View>
    </Panel>
  );
}

// ---------- bell ropes ----------

// Shown in an order that is not the answer. A tap pulls the rope, a long press looks at its handle.
export const ROPE_DISPLAY: readonly RopeId[] = ['m', 'l', 's'];
const ROPE_WIDTH: Record<RopeId, number> = { l: 14, m: 9, s: 5 };

export function RopesView({ title, names, closeLabel, onPull, onLook, onClose }: { title: string; names: Record<RopeId, string>; closeLabel: string; onPull: (rope: RopeId) => void; onLook: (rope: RopeId) => void; onClose: () => void }) {
  return (
    <Panel testID="view-ropes" title={title} closeLabel={closeLabel} onClose={onClose}>
      <View style={styles.ropes}>
        {ROPE_DISPLAY.map((r) => (
          <Pressable key={r} testID={`rope-${r}`} accessibilityRole="button" accessibilityLabel={names[r]} onPress={() => onPull(r)} onLongPress={() => onLook(r)} style={({ pressed }) => [styles.rope, pressed && styles.ropePulled]}>
            <View style={[styles.ropeCord, { width: ROPE_WIDTH[r] }]} />
            <View testID={`rope-handle-${r}`} style={[styles.ropeHandle, { width: ROPE_WIDTH[r] * 2 + 10, height: ROPE_WIDTH[r] * 2 + 8 }]} />
            <Text style={styles.ropeName}>{names[r]}</Text>
          </Pressable>
        ))}
      </View>
    </Panel>
  );
}

// ---------- chapter end ----------

export function ChapterEnd({ chapter, heading, title, time, notes, button, width, height, onNext }: {
  chapter: number;
  heading: string;
  title: string;
  time: string;
  // What comes next (« À suivre » and where), or the thanks of the last screen.
  notes: readonly string[];
  button: string;
  width: number;
  height: number;
  onNext: () => void;
}) {
  return (
    <View testID={`chapter-end-${chapter}`} style={[StyleSheet.absoluteFill, styles.chapter]}>
      <View style={StyleSheet.absoluteFill}>
        <Picture name="title" width={width} height={height} />
      </View>
      <View style={styles.chapterCard}>
        <Text style={styles.chapterHeading}>{heading}</Text>
        <Text style={styles.chapterTitle} accessibilityRole="header">
          {title}
        </Text>
        <Text testID="chapter-time" style={styles.chapterText}>
          {time}
        </Text>
        {notes.map((note, i) => (
          <Text key={note} testID={`chapter-note-${i}`} style={styles.chapterText}>
            {note}
          </Text>
        ))}
        <Pressable testID="chapter-next" accessibilityRole="button" accessibilityLabel={button} onPress={onNext} style={({ pressed }) => [styles.bigButton, pressed && styles.pressed]}>
          <Text style={styles.bigButtonText}>{button}</Text>
        </Pressable>
      </View>
    </View>
  );
}

// ---------- the end of the story ----------

// The texts fade in while the lake lives; the button comes last. A tap anywhere shows everything at once.
export const ENDING_TEXT_MS = 2500;
export const ENDING_BUTTON_MS = 7000;

// The last screen: the lake at dusk, the pedalo crossing it and a duck leading her ducklings home; then the thanks,
// the total play time and the button « Fin », which returns to the home screen.
export function Ending({ thanks, time, button, width, height, onEnd }: {
  thanks: string;
  time: string;
  button: string;
  width: number;
  height: number;
  onEnd: () => void;
}) {
  const [ready, setReady] = useState(false);
  const [anim] = useState(() => ({ pedalo: new Animated.Value(0), ducks: new Animated.Value(0), bob: new Animated.Value(0), text: new Animated.Value(0) }));
  useEffect(() => {
    const linear = { easing: Easing.linear, useNativeDriver: true } as const;
    const running = [
      Animated.loop(Animated.timing(anim.pedalo, { toValue: 1, duration: ENDING_SPRITES.pedalo.ms, ...linear })),
      Animated.loop(Animated.timing(anim.ducks, { toValue: 1, duration: ENDING_SPRITES.ducks.ms, ...linear })),
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim.bob, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(anim.bob, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ]),
      ),
      Animated.timing(anim.text, { toValue: 1, duration: 2000, delay: ENDING_TEXT_MS, useNativeDriver: true }),
    ];
    for (const a of running) a.start();
    const timer = setTimeout(() => setReady(true), ENDING_BUTTON_MS);
    return () => {
      clearTimeout(timer);
      for (const a of running) a.stop();
    };
  }, [anim]);
  const skip = () => {
    anim.text.stopAnimation();
    anim.text.setValue(1);
    setReady(true);
  };
  // The sprites live in the coordinates of the title picture, fitted to the screen like it, and are cut at its edges
  // (they never swim over the side bands of a wider screen).
  const scale = Math.min(width / SCENE_W, height / SCENE_H);
  const left = (width - SCENE_W * scale) / 2;
  const top = (height - SCENE_H * scale) / 2;
  const swim = (id: keyof typeof ENDING_SPRITES, value: Animated.Value, bob: number) => {
    const sp = ENDING_SPRITES[id];
    return (
      <Animated.View
        key={id}
        testID={`ending-${id}`}
        pointerEvents="none"
        style={[
          styles.abs0,
          {
            top: sp.y * scale,
            transform: [
              { translateX: value.interpolate({ inputRange: [0, 1], outputRange: [sp.from * scale, sp.to * scale] }) },
              { translateY: anim.bob.interpolate({ inputRange: [0, 1], outputRange: [0, bob * scale] }) },
            ],
          },
        ]}
      >
        <SpriteCanvas id={id} paint={sp.paint} w={sp.w} h={sp.h} scale={scale} />
      </Animated.View>
    );
  };
  return (
    <View testID="chapter-end-5" style={[StyleSheet.absoluteFill, styles.ending]}>
      <View style={StyleSheet.absoluteFill}>
        <Picture name="title" width={width} height={height} />
      </View>
      <View testID="ending-lake" pointerEvents="none" style={[styles.endingLake, { left, top, width: SCENE_W * scale, height: SCENE_H * scale }]}>
        {swim('pedalo', anim.pedalo, 1)}
        {swim('ducks', anim.ducks, 0.5)}
      </View>
      <Pressable testID="ending-skip" accessible={false} style={StyleSheet.absoluteFill} onPress={skip} />
      <Animated.View pointerEvents="none" style={[styles.endingTexts, { opacity: anim.text }]}>
        <Text testID="chapter-note-0" style={styles.endingThanks} accessibilityRole="header">
          {thanks}
        </Text>
        <Text testID="chapter-time" style={styles.chapterText}>
          {time}
        </Text>
      </Animated.View>
      {ready && (
        <View style={styles.endingButton}>
          <Pressable testID="chapter-next" accessibilityRole="button" accessibilityLabel={button} onPress={onEnd} style={({ pressed }) => [styles.bigButton, styles.endingButtonSize, pressed && styles.pressed]}>
            <Text style={styles.bigButtonText}>{button}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.7 },
  lightText: { color: LIGHT },
  inkText: { color: INK },

  menu: { position: 'absolute', backgroundColor: PANEL, borderColor: GOLD, borderWidth: 2, borderRadius: 8, paddingVertical: 4 },
  menuTitle: { color: GOLD, fontSize: 14, fontWeight: '700', paddingHorizontal: 12, height: 26, textAlignVertical: 'center' },
  menuItem: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 16 },
  menuText: { color: LIGHT, fontSize: 17, fontWeight: '600' },

  lineArea: { justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 10, paddingHorizontal: 24 },
  line: { maxWidth: 620, minWidth: 240, backgroundColor: 'rgba(16,12,24,0.92)', borderColor: GOLD, borderWidth: 2, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10 },
  lineSpeaker: { color: GOLD, fontSize: 14, fontWeight: '800', marginBottom: 2 },
  lineText: { color: LIGHT, fontSize: 17, lineHeight: 23 },

  topBanner: { position: 'absolute', top: 6, left: 12, maxWidth: '62%', backgroundColor: 'rgba(16,12,24,0.88)', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
  topBannerText: { color: LIGHT, fontSize: 15 },

  dialogueArea: { justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 8, backgroundColor: 'rgba(0,0,0,0.25)' },
  dialogue: { width: '86%', maxWidth: 640, backgroundColor: PANEL, borderColor: GOLD, borderWidth: 2, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  choice: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 8, borderTopColor: '#3a3350', borderTopWidth: 1 },
  choiceText: { color: LIGHT, fontSize: 16 },
  choiceHeard: { color: DIM },

  shade: { backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center' },
  panel: { width: '90%', maxWidth: 680, height: '92%', backgroundColor: PANEL, borderColor: GOLD, borderWidth: 2, borderRadius: 12, padding: 10 },
  paper: { backgroundColor: PAPER, borderColor: '#8a6d3b' },
  panelHead: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
  panelTitle: { flex: 1, color: GOLD, fontSize: 19, fontWeight: '800' },
  close: { width: 48, height: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: '#3a3350', borderRadius: 8 },
  closeText: { color: LIGHT, fontSize: 20, fontWeight: '800' },

  mapArea: { backgroundColor: '#0b1220' },
  mapHead: { position: 'absolute', top: 6, left: 12, right: 12, flexDirection: 'row', alignItems: 'center' },
  // Light with a dark halo: the title lies partly on the dark margin of the screen, partly on the pale map.
  mapTitle: { flex: 1, color: LIGHT, fontSize: 19, fontWeight: '800', textShadowColor: '#000', textShadowRadius: 5, textShadowOffset: { width: 0, height: 1 } },
  mapHint: { position: 'absolute', bottom: 8, alignSelf: 'center', backgroundColor: 'rgba(16,12,24,0.9)', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  pin: { position: 'absolute', width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 24, borderWidth: 2, borderColor: 'rgba(43,33,24,0.55)' },
  pinHere: { borderColor: '#1f6fd0', borderWidth: 3 },
  pinPicked: { borderColor: '#d0421f', borderWidth: 4 },
  pinMark: { position: 'absolute', top: -22, color: '#1f6fd0', fontSize: 18, fontWeight: '800' },

  tabs: { flexDirection: 'row', gap: 8, marginBottom: 6 },
  tab: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 8, borderWidth: 2, borderColor: '#8a6d3b' },
  tabOn: { backgroundColor: '#8a6d3b' },
  tabText: { color: INK, fontSize: 16, fontWeight: '700' },
  tabTextOn: { color: LIGHT },
  scroll: { flex: 1 },
  scrollBody: { gap: 8, paddingBottom: 8 },
  docText: { color: INK, fontSize: 16, lineHeight: 22 },
  struck: { textDecorationLine: 'line-through', color: '#7a6a55' },

  pause: { width: 320, backgroundColor: PANEL, borderColor: GOLD, borderWidth: 2, borderRadius: 12, padding: 16, gap: 12 },
  bigButton: { minHeight: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, backgroundColor: GOLD },
  bigButtonAlt: { backgroundColor: '#3a3350' },
  bigButtonText: { color: INK, fontSize: 17, fontWeight: '800' },

  staveLine: { position: 'absolute', left: 0, height: 1, backgroundColor: INK },
  noteHead: { position: 'absolute', backgroundColor: INK },
  staves: { flexDirection: 'row', gap: 10, backgroundColor: '#fbf6e6', padding: 8, borderRadius: 6, alignSelf: 'flex-start' },
  poster: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  posterCell: { alignItems: 'center', backgroundColor: '#fbf6e6', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 4, minWidth: 64 },
  posterName: { color: INK, fontSize: 15, fontWeight: '700' },
  posterNumber: { color: '#a33a2a', fontSize: 20, fontWeight: '800' },
  docRow: { flex: 1, flexDirection: 'row', gap: 12 },
  docImage: { justifyContent: 'center' },

  cabinet: { flex: 1, gap: 6, justifyContent: 'center' },
  cabinetRow: { flex: 1, flexDirection: 'row', gap: 6 },
  drawer: { flex: 1, minHeight: 44, backgroundColor: '#7a5a3a', borderColor: '#4a3320', borderWidth: 2, borderRadius: 4, alignItems: 'center', justifyContent: 'center' },
  drawerText: { color: PAPER, fontSize: 15, fontWeight: '700' },
  drawerKnob: { width: 18, height: 5, borderRadius: 3, backgroundColor: GOLD, marginTop: 3 },

  piano: { flex: 1, flexDirection: 'row', gap: 3, paddingTop: 6 },
  pianoKey: { flex: 1, backgroundColor: '#fbf6e6', borderColor: INK, borderWidth: 2, borderBottomLeftRadius: 6, borderBottomRightRadius: 6, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 10 },
  pianoKeyDown: { backgroundColor: '#d9d0b8' },
  sticker: { backgroundColor: '#ffffff', borderColor: '#c9b98f', borderWidth: 1, borderRadius: 4, padding: 2 },

  padlock: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  wheel: { alignItems: 'center', gap: 4 },
  wheelButton: { width: 56, height: 46, alignItems: 'center', justifyContent: 'center', backgroundColor: '#3a3350', borderRadius: 8 },
  wheelArrow: { color: LIGHT, fontSize: 18 },
  wheelDigit: { width: 56, height: 52, textAlign: 'center', textAlignVertical: 'center', backgroundColor: PAPER, color: INK, fontSize: 30, fontWeight: '800', borderRadius: 6 },
  padlockOpen: { marginLeft: 14 },

  ropes: { flex: 1, flexDirection: 'row', justifyContent: 'space-evenly' },
  rope: { width: 150, alignItems: 'center' },
  ropePulled: { paddingTop: 14 },
  ropeCord: { flex: 1, backgroundColor: '#b58d55', borderColor: '#6f5330', borderLeftWidth: 1, borderRightWidth: 1 },
  ropeHandle: { backgroundColor: '#8a5a2b', borderColor: '#4a3320', borderWidth: 2, borderRadius: 8 },
  ropeName: { color: LIGHT, fontSize: 15, fontWeight: '700', minHeight: 28, textAlignVertical: 'center' },

  chapter: { backgroundColor: '#0b1220', alignItems: 'center', justifyContent: 'center' },
  chapterCard: { width: '78%', maxWidth: 600, backgroundColor: 'rgba(16,12,24,0.9)', borderColor: GOLD, borderWidth: 2, borderRadius: 12, padding: 16, gap: 8, alignItems: 'center' },
  chapterHeading: { color: GOLD, fontSize: 15, fontWeight: '800' },
  chapterTitle: { color: LIGHT, fontSize: 22, fontWeight: '800', textAlign: 'center' },
  chapterText: { color: LIGHT, fontSize: 16, textAlign: 'center' },

  ending: { backgroundColor: '#0b1220' },
  abs0: { position: 'absolute', left: 0 },
  endingLake: { position: 'absolute', overflow: 'hidden' },
  endingTexts: { position: 'absolute', top: 14, alignSelf: 'center', maxWidth: '80%', backgroundColor: 'rgba(16,12,24,0.6)', borderRadius: 12, paddingHorizontal: 18, paddingVertical: 10, gap: 4, alignItems: 'center' },
  endingThanks: { color: LIGHT, fontSize: 20, fontWeight: '800', textAlign: 'center' },
  endingButton: { position: 'absolute', bottom: 14, left: 0, right: 0, alignItems: 'center' },
  endingButtonSize: { minWidth: 160 },
});
