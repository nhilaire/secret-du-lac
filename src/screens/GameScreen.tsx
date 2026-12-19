// The adventure: Skia scene + touch overlays. A tap on the floor makes Nico walk, a hotspot opens the verb menu, an
// inventory item is used on a hotspot, a character or another item. What the engine answers (lines, sounds, views,
// dialogues, cutscenes, chapter screens) is played here; every rule lives in src/game.
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, GestureResponderEvent, Pressable, StatusBar, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { sounds } from '../audio/sound';
import { storyText } from '../content';
import { apply as engineApply, currentChapter, dialogueOf, goalsOf, hasFlag, holds, isHeard, mapPins, mapVisible, topicsOf, tutorialStep, verbsOf, visibleHotspots } from '../game/core';
import { FLOOR_BOTTOM, placeOf } from '../game/data/places';
import { CUTSCENES, EVENTS, MELODY } from '../game/data/story';
import { findPath } from '../game/geometry';
import { inventoryPage, playTimeParts, slotRect, SLOTS } from '../game/layout';
import { emptyQueue, LineQueue, pushLines, tapLine, tickLines } from '../game/lines';
import { playDelta } from '../game/save';
import { Action, CharacterId, Facing, GameState, Hotspot, ItemId, PlaceId, Point, RopeId, SceneId, Speaker, Verb, ViewId } from '../game/types';
import { poseAt } from '../game/walker';
import { useI18n } from '../i18n/I18nProvider';
import { HeroPose, Scene } from '../render/Scene';
import { sceneRect, sceneTransform, toLogical, toScreen, toScreenRect } from '../render/transform';
import { eventsFor } from '../telemetry/gameTelemetry';
import { track } from '../telemetry/telemetry';
import { ActionMenu, CabinetView, ChapterEnd, Choice, DialogueChoices, Doc, DocumentView, LineBanner, MapOverlay, NotebookOverlay, PadlockView, PauseMenu, PianoView, RopesView, TopBanner } from './game/overlays';

interface Line {
  who: Speaker;
  key: string;
}

interface Walk {
  from: Point;
  path: Point[];
  start: number;
  facing: Facing;
  arrive: () => void;
  lastFrame: number;
}

interface Props {
  initialState: GameState;
  // Called after every change: the game is saved continuously.
  onChange: (state: GameState) => void;
  onHome: (state: GameState) => void;
}

const TICK_MS = 33;
// The wall clock, read only from event handlers and the game loop (never while rendering).
const clockNow = () => Date.now();
const NOTES = [0, 1, 2, 3, 4, 5, 6];
const ROPES: readonly RopeId[] = ['l', 's', 'm'];
// The pin that stands for a place without one (indoors).
const PIN_OF: Partial<Record<PlaceId, PlaceId>> = { home: 'street', bakery: 'centre', mairie: 'centre', archives: 'centre', mediaIn: 'mediaOut', belfry: 'church' };

export const itemNameKey = (s: GameState, item: ItemId) => (item === 'brush' && hasFlag(s, 'brush_wet') ? 'item.brush.wet.name' : `item.${item}.name`);

// The close view of a document, with what the player has found out so far.
export function documentOf(view: ViewId, g: GameState, s: (key: string) => string): Doc | null {
  switch (view) {
    case 'photo':
      return { view, image: true, texts: [s('photo.caption'), s('photo.back'), ...(g.clues.includes('stamp') ? [s('photo.stamp')] : [])] };
    case 'letter':
      return { view, image: false, texts: [s('letter.text')] };
    case 'plan':
      return { view, image: true, texts: [s('plan.caption')] };
    case 'planFull':
      return { view, image: true, texts: [s('planFull.caption')] };
    case 'inscription':
      return { view, image: true, texts: [s('lavoir.inscription.top'), s(hasFlag(g, 'e15') ? 'lavoir.inscription.bottom' : 'lavoir.inscription.hidden')] };
    case 'score':
      return { view, image: false, staves: MELODY, texts: [s('score.caption')] };
    case 'poster':
      return { view, image: false, title: s('poster.title'), poster: NOTES.map((n) => ({ note: n, name: s(`note.${n}`), number: n + 1 })), texts: [] };
    case 'drawing':
      return { view, image: true, title: s('school.drawing'), texts: [s('drawing.caption')] };
    default:
      return null;
  }
}

export function GameScreen({ initialState, onChange, onHome }: Props) {
  const { t, language } = useI18n();
  const s = useCallback((key: string) => storyText(language, key), [language]);
  const { width, height } = useWindowDimensions();
  const transform = sceneTransform(width, height);

  const [game, setGame] = useState(initialState);
  const gameRef = useRef(initialState);
  const [pose, setPose] = useState<HeroPose>({ pos: initialState.pos, facing: initialState.facing, frame: -1 });
  const walkRef = useRef<Walk | null>(null);
  const [walking, setWalking] = useState(false);
  const [lines, setLineItems] = useState<Line[]>([]);
  const linesRef = useRef<LineQueue<Line>>(emptyQueue());
  const [view, setViewState] = useState<ViewId | null>(null);
  const viewRef = useRef<ViewId | null>(null);
  const [dialogue, setDialogue] = useState<CharacterId | null>(null);
  const [cut, setCutState] = useState<SceneId | null>(null);
  const cutRef = useRef<SceneId | null>(null);
  const [menu, setMenu] = useState<Hotspot | null>(null);
  const [selected, setSelected] = useState<ItemId | null>(null);
  const [page, setPage] = useState(0);
  const [overlay, setOverlay] = useState<'map' | 'notebook' | null>(null);
  const [picked, setPicked] = useState<PlaceId | null>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const [clock, setClock] = useState(0);

  const setLines = (q: LineQueue<Line>) => {
    linesRef.current = q;
    setLineItems(q.items);
  };
  const setView = (v: ViewId | null) => {
    viewRef.current = v;
    setViewState(v);
  };
  const setCut = (c: SceneId | null) => {
    cutRef.current = c;
    setCutState(c);
  };

  const commit = (st: GameState) => {
    gameRef.current = st;
    setGame(st);
    onChange(st);
  };

  // Sends an action to the engine and plays what comes out.
  const act = (action: Action) => {
    const before = gameRef.current;
    const r = engineApply(before, action);
    if (r.state === before && r.out.length === 0) return;
    commit(r.state);
    for (const e of eventsFor(r.out)) track(e.name, e.params as never);
    const said: Line[] = [];
    for (const o of r.out) {
      if (o.t === 'line') said.push({ who: o.who, key: o.key });
      else if (o.t === 'sound') sounds.play(o.id);
      else if (o.t === 'view') setView(o.id);
      else if (o.t === 'dialogue') setDialogue(o.who);
      else if (o.t === 'place') {
        walkRef.current = null;
        setWalking(false);
        setPose({ pos: r.state.pos, facing: 'down', frame: -1 });
        setView(null);
        setDialogue(null);
        setSelected(null);
        setMenu(null);
        setOverlay(null);
        setPage(0);
      }
    }
    if (action.type === 'padlock' && hasFlag(r.state, 'e14')) setView(null);
    if (selected && !r.state.inventory.includes(selected)) setSelected(null);
    if (said.length) setLines(pushLines(linesRef.current, said));
  };

  // Walks to `target` along the floor; `then` runs on arrival, facing `face`.
  const walkTo = (target: Point, face: Facing | null, then: (() => void) | null) => {
    const g = gameRef.current;
    const w = walkRef.current;
    const from = w ? poseAt(w.from, w.path, clockNow() - w.start, w.facing).pos : g.pos;
    const path = findPath(from, target, placeOf(g.place).walk);
    const arrive = () => {
      const end = path.length ? path[path.length - 1] : from;
      const facing = face ?? walkRef.current?.facing ?? gameRef.current.facing;
      walkRef.current = null;
      setWalking(false);
      setPose({ pos: end, facing, frame: -1 });
      act({ type: 'moved', pos: end, facing });
      then?.();
    };
    if (path.length === 0) {
      walkRef.current = null;
      arrive();
      return;
    }
    walkRef.current = { from, path, start: clockNow(), facing: g.facing, arrive, lastFrame: -1 };
    setWalking(true);
  };

  // One step of the game loop: play time, walking, line timers, cutscenes.
  const tick = (now: number, dt: number) => {
    setClock((c) => c + dt);
    if (dt > 0) gameRef.current = engineApply(gameRef.current, { type: 'tick', ms: dt }).state;
    const w = walkRef.current;
    if (w) {
      const p = poseAt(w.from, w.path, now - w.start, w.facing);
      w.facing = p.facing;
      if (p.frame !== w.lastFrame && (p.frame === 0 || p.frame === 2)) sounds.play('step');
      w.lastFrame = p.frame;
      if (p.done) w.arrive();
      else setPose({ pos: p.pos, facing: p.facing, frame: p.frame });
    }
    const q = linesRef.current;
    if (q.items.length) {
      const next = tickLines(q, dt, (l) => s(l.key));
      linesRef.current = next;
      if (next.items !== q.items) setLineItems(next.items);
    }
    // A cutscene starts once everything said before it is over, and ends with its last line. It stays in the saved
    // state until then, so that it is played again if the app is left meanwhile.
    if (linesRef.current.items.length === 0 && !walkRef.current && viewRef.current === null) {
      const pending = gameRef.current.scenes[0];
      if (cutRef.current) {
        setCut(null);
        act({ type: 'sceneDone' });
      } else if (pending && CUTSCENES[pending]) {
        setCut(pending);
        setDialogue(null);
        setMenu(null);
        setOverlay(null);
        setSelected(null);
        setLines(pushLines(linesRef.current, CUTSCENES[pending] ?? []));
      }
    }
  };

  const pause = () => {
    pausedRef.current = true;
    setPaused(true);
    setMenu(null);
    onChange(gameRef.current);
  };
  const resume = () => {
    pausedRef.current = false;
    setPaused(false);
  };

  // Android back closes what is open, else opens the pause menu (or closes it).
  const back = () => {
    if (pausedRef.current) resume();
    else if (overlay) setOverlay(null);
    else if (view) setView(null);
    else if (menu) setMenu(null);
    else pause();
  };

  // The loop and the system listeners are set up once and always call the latest closures.
  const latest = useRef({ tick, pause, back });
  useEffect(() => {
    latest.current = { tick, pause, back };
  });
  useEffect(() => {
    let last = Date.now();
    const id = setInterval(() => {
      const now = Date.now();
      const dt = playDelta(last, now, !pausedRef.current);
      last = now;
      if (!pausedRef.current) latest.current.tick(now, dt);
    }, TICK_MS);
    // Background: pause and save. Coming back shows the pause menu.
    const app = AppState.addEventListener('change', (st) => {
      if (st !== 'active') latest.current.pause();
    });
    const hw = BackHandler.addEventListener('hardwareBackPress', () => {
      latest.current.back();
      return true;
    });
    return () => {
      clearInterval(id);
      app?.remove();
      hw?.remove();
    };
  }, []);

  const hotspots = visibleHotspots(game);
  const talking = dialogue && hotspots.some((h) => h.who === dialogue) && holds(game, dialogueOf(dialogue).if) ? dialogue : null;
  const pendingScene = game.scenes[0];
  const ending = lines.length === 0 && view === null && !cut && (pendingScene === 'end1' || pendingScene === 'end2') ? pendingScene : null;
  const line = lines[0] ?? null;
  const doc = view ? documentOf(view, game, s) : null;
  const blocked = line !== null || paused || overlay !== null || view !== null || talking !== null || cut !== null || pendingScene !== undefined;
  const inv = inventoryPage(game.inventory, page);
  const step = blocked ? null : tutorialStep(game);
  const idle = !blocked && !walking && !menu;
  // Nothing is moving, being said or about to be played, even with a view open (the e2e flows wait for this).
  const calm = line === null && !walking && !cut && !(view === null && pendingScene !== undefined && CUTSCENES[pendingScene] !== undefined);

  const onFloor = (e: GestureResponderEvent) => {
    if (blocked) return;
    const p = toLogical(transform, e.nativeEvent.locationX, e.nativeEvent.locationY);
    if (p.y >= FLOOR_BOTTOM) return;
    setMenu(null);
    walkTo(p, null, null);
  };

  const faceOf = (h: Hotspot): Facing => (h.kind === 'character' ? (h.rect.x + h.rect.w / 2 >= h.at.x ? 'right' : 'left') : 'up');

  const onHotspot = (h: Hotspot) => {
    if (blocked) return;
    if (selected) {
      const item = selected;
      setSelected(null);
      setMenu(null);
      walkTo(h.at, faceOf(h), () => act({ type: 'use', item, hotspot: h.id }));
      return;
    }
    if (h.kind === 'exit') {
      setMenu(null);
      walkTo(h.at, 'up', () => act({ type: 'exit', hotspot: h.id }));
      return;
    }
    setMenu(h);
  };

  const onVerb = (h: Hotspot, verb: Verb) => {
    setMenu(null);
    // Looking needs no walk; everything else is done standing next to the thing.
    if (verb === 'look') act({ type: 'verb', verb, hotspot: h.id });
    else walkTo(h.at, faceOf(h), () => act({ type: 'verb', verb, hotspot: h.id }));
  };

  const onSlot = (item: ItemId) => {
    if (blocked) return;
    setMenu(null);
    if (selected && selected !== item) {
      const first = selected;
      setSelected(null);
      act({ type: 'combine', a: first, b: item });
      return;
    }
    setSelected(selected === item ? null : item);
  };

  const onLineTap = () => {
    const q = linesRef.current;
    const next = tapLine(q);
    if (next !== q) setLines(next);
  };

  const onPin = (place: PlaceId) => {
    if (picked === place && place !== game.place) {
      setPicked(null);
      setOverlay(null);
      act({ type: 'travel', place });
      return;
    }
    setPicked(place);
  };

  const endChapter = () => {
    const last = ending === 'end2';
    act({ type: 'sceneDone' });
    if (last) onHome(gameRef.current);
  };

  const herePin = PIN_OF[game.place] ?? game.place;
  const choices: Choice[] = talking ? topicsOf(game, talking).map((topic) => ({ id: topic.id, text: s(`dlg.${talking}.${topic.id}.q`), heard: isHeard(game, talking, topic.id) })) : [];
  const time = playTimeParts(game.playMs);
  const frame = sceneRect(transform);
  const verbLabels: Record<Verb, string> = t.verb;

  return (
    <View testID="game-screen" style={styles.screen}>
      <StatusBar hidden />
      <Scene state={game} hero={pose} transform={transform} width={width} height={height} speaker={line ? line.who : null} selected={selected} page={inv.page} clock={clock} />

      <Pressable testID="scene-floor" style={StyleSheet.absoluteFill} onPress={onFloor} accessible={false} />
      {hotspots.map((h) => {
        const r = toScreenRect(transform, h.rect);
        return (
          <Pressable
            key={h.id}
            testID={`${h.kind === 'exit' ? 'exit' : 'hs'}-${h.id}`}
            accessibilityRole="button"
            accessibilityLabel={s(`name.${h.id}`)}
            onPress={() => onHotspot(h)}
            style={[styles.abs, { left: r.x, top: r.y, width: r.w, height: r.h }]}
          />
        );
      })}
      {inv.items.map((item, i) => {
        const r = toScreenRect(transform, slotRect(i));
        return (
          <Pressable
            key={item}
            testID={`inv-${item}`}
            accessibilityRole="button"
            accessibilityLabel={s(itemNameKey(game, item))}
            accessibilityState={{ selected: selected === item }}
            onPress={() => onSlot(item)}
            onLongPress={() => {
              if (blocked) return;
              setSelected(null);
              act({ type: 'inspect', item });
            }}
            style={[styles.abs, { left: r.x, top: r.y, width: r.w, height: r.h }]}
          />
        );
      })}
      {inv.pages > 1 &&
        (() => {
          const r = toScreenRect(transform, slotRect(SLOTS - 1));
          return <Pressable testID="inv-more" accessibilityRole="button" accessibilityLabel={t.game.morePage} onPress={() => !blocked && setPage(page + 1)} style={[styles.abs, { left: r.x, top: r.y, width: r.w, height: r.h }]} />;
        })()}

      {!cut && !ending && (
        <View style={styles.buttons} pointerEvents="box-none">
          {mapVisible(game) && (
            <Pressable
              testID="game-map"
              accessibilityRole="button"
              accessibilityLabel={t.game.map}
              onPress={() => {
                if (blocked) return;
                setMenu(null);
                setPicked(null);
                setOverlay('map');
              }}
              style={styles.button}
            >
              <Text style={styles.buttonText}>{t.game.map}</Text>
            </Pressable>
          )}
          <Pressable
            testID="game-notebook"
            accessibilityRole="button"
            accessibilityLabel={t.game.notebook}
            onPress={() => {
              if (blocked) return;
              setMenu(null);
              setOverlay('notebook');
            }}
            style={styles.button}
          >
            <Text style={styles.buttonText}>{t.game.notebook}</Text>
          </Pressable>
          <Pressable testID="game-pause" accessibilityRole="button" accessibilityLabel={t.game.pause} onPress={pause} style={[styles.button, styles.buttonSmall]}>
            <Text style={styles.buttonText}>II</Text>
          </Pressable>
        </View>
      )}

      {selected && !blocked && <TopBanner testID="use-with" text={t.game.useWith(s(itemNameKey(game, selected)))} />}
      {step && !selected && <TopBanner testID={`tutorial-${step}`} text={s(`tutorial.${step}`)} />}

      {/* Markers for the e2e flows (collapsable=false keeps them in the native tree): nothing is moving or being
          said, where Nico is, what is selected, which events are done. */}
      {idle && <View testID="scene-idle" collapsable={false} pointerEvents="none" style={styles.marker} />}
      {calm && <View testID="scene-calm" collapsable={false} pointerEvents="none" style={styles.marker} />}
      <View testID={`place-${game.place}`} collapsable={false} pointerEvents="none" style={styles.marker} />
      {selected && <View testID={`selected-${selected}`} collapsable={false} pointerEvents="none" style={styles.marker} />}
      {EVENTS.filter((e) => hasFlag(game, e)).map((e) => (
        <View key={e} testID={`done-${e}`} collapsable={false} pointerEvents="none" style={styles.marker} />
      ))}

      {menu && (
        <ActionMenu
          title={s(`name.${menu.id}`)}
          verbs={verbsOf(game, menu)}
          labels={verbLabels}
          anchor={toScreenRect(transform, menu.rect)}
          screenW={width}
          screenH={height}
          onVerb={(v) => onVerb(menu, v)}
          onClose={() => setMenu(null)}
        />
      )}

      {cut && <View testID={`cutscene-${cut}`} style={[StyleSheet.absoluteFill, styles.cut]} pointerEvents="none" />}

      {doc && <DocumentView doc={doc} closeLabel={t.common.close} onClose={() => setView(null)} />}
      {view === 'cabinet' && <CabinetView title={s('cabinet.title')} drawerLabel={t.cabinet.drawer} closeLabel={t.common.close} onDrawer={(n) => line === null && act({ type: 'drawer', n })} onClose={() => setView(null)} />}
      {view === 'piano' && <PianoView title={s('piano.title')} names={NOTES.map((n) => s(`note.${n}`))} closeLabel={t.common.close} onKey={(key) => line === null && act({ type: 'pianoKey', key })} onClose={() => setView(null)} />}
      {view === 'padlock' && (
        <PadlockView
          title={s('padlock.title')}
          open={s('padlock.open')}
          upLabel={t.padlock.up}
          downLabel={t.padlock.down}
          closeLabel={t.common.close}
          onSubmit={(code) => line === null && act({ type: 'padlock', code })}
          onClose={() => setView(null)}
        />
      )}
      {view === 'ropes' && (
        <RopesView
          title={s('ropes.title')}
          names={Object.fromEntries(ROPES.map((r) => [r, s(`rope.${r}.name`)])) as Record<RopeId, string>}
          closeLabel={t.common.close}
          onPull={(rope) => line === null && act({ type: 'rope', rope })}
          onLook={(rope) => line === null && setLines(pushLines(linesRef.current, [{ who: 'hero', key: `rope.${rope}.look` }]))}
          onClose={() => setView(null)}
        />
      )}

      {talking && line === null && !cut && pendingScene === undefined && (
        <DialogueChoices who={s(`who.${talking}`)} choices={choices} bye={s('dialogue.bye')} onPick={(topic) => act({ type: 'topic', who: talking, topic })} onBye={() => setDialogue(null)} />
      )}

      {overlay === 'map' && (
        <MapOverlay
          title={t.map.title}
          pins={mapPins(game).map((id) => {
            const p = toScreen(transform, placeOf(id).pin?.x ?? 0, placeOf(id).pin?.y ?? 0);
            return { id, name: s(`place.${id}`), x: p.x, y: p.y, here: id === herePin };
          })}
          picked={picked}
          hint={picked === null ? t.map.pick : picked === game.place ? t.map.here : t.map.goThere(s(`place.${picked}`))}
          frame={frame}
          closeLabel={t.common.close}
          onPin={(id) => onPin(id as PlaceId)}
          onClose={() => setOverlay(null)}
        />
      )}
      {overlay === 'notebook' && (
        <NotebookOverlay
          title={s(`chapter.${currentChapter(game)}.title`)}
          goalsLabel={t.notebook.goals}
          cluesLabel={t.notebook.clues}
          noClue={t.notebook.noClue}
          goals={goalsOf(game).map((g) => ({ id: g.id, text: s(`goal.${g.id}`), done: g.done }))}
          clues={game.clues.map((c) => ({ id: c, text: s(`clue.${c}`) }))}
          closeLabel={t.common.close}
          onClose={() => setOverlay(null)}
        />
      )}

      {ending && (
        <ChapterEnd
          chapter={ending === 'end1' ? 1 : 2}
          heading={t.chapter.done}
          title={s(`chapter.${ending === 'end1' ? 1 : 2}.title`)}
          time={t.chapter.time(time.h, time.min)}
          note={ending === 'end2' ? s('chapter.toBeContinued') : undefined}
          button={ending === 'end2' ? t.chapter.home : t.chapter.next}
          width={width}
          height={height}
          onNext={endChapter}
        />
      )}

      {line && !paused && <LineBanner speaker={s(`who.${line.who}`)} text={s(line.key)} onPress={onLineTap} />}

      {paused && <PauseMenu title={t.pause.title} resume={t.pause.resume} quit={t.pause.quit} onResume={resume} onQuit={() => onHome(gameRef.current)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#000000' },
  abs: { position: 'absolute' },
  marker: { position: 'absolute', right: 0, bottom: 0, width: 2, height: 2 },
  buttons: { position: 'absolute', top: 4, right: 6, flexDirection: 'row', gap: 6 },
  button: { minWidth: 72, height: 44, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center', borderRadius: 8, borderWidth: 2, borderColor: '#f2c14e', backgroundColor: 'rgba(16,12,24,0.78)' },
  buttonSmall: { minWidth: 48 },
  buttonText: { color: '#f6f1e7', fontSize: 15, fontWeight: '800' },
  cut: { borderTopWidth: 18, borderBottomWidth: 18, borderColor: '#000000' },
});
