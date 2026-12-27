import { telemetryYaml, walkthroughSteps, walkthroughYaml } from '../testing/walkthroughFlow';

// The few Node APIs this test uses, typed here: the app has no Node type definitions.
interface NodeFs {
  existsSync(file: string): boolean;
  readFileSync(file: string, encoding: 'utf8'): string;
  writeFileSync(file: string, content: string): void;
  readdirSync(dir: string): string[];
}
const fs: NodeFs = jest.requireActual('fs');
const path: { join(...parts: string[]): string } = jest.requireActual('path');

const FLOWS = path.join(process.cwd(), '.maestro');
const GENERATED: Record<string, () => string> = { '06-walkthrough.yaml': walkthroughYaml, 'telemetry-consent.yaml': telemetryYaml };

describe('Maestro flows generated from the solution (AC-35, AC-46)', () => {
  it.each(Object.keys(GENERATED))('%s is the flow the solution gives (UPDATE_FLOWS=1 rewrites it)', (file) => {
    const target = path.join(FLOWS, file);
    const yaml = GENERATED[file]();
    if (process.env.UPDATE_FLOWS === '1') fs.writeFileSync(target, yaml);
    expect(fs.existsSync(target)).toBe(true);
    expect(fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n')).toBe(yaml);
  });

  it('plays the whole game to its last screen: five chapter ends, each with its time and its card (AC-46)', () => {
    const yaml = walkthroughYaml();
    expect(yaml.match(/id: "chapter-end-\d"/g)).toEqual([1, 2, 3, 4, 5].map((n) => `id: "chapter-end-${n}"`));
    expect(yaml.match(/id: "chapter-time"/g)).toHaveLength(5);
    expect(yaml.match(/id: "chapter-note-0"/g)).toHaveLength(5);
    // One tap per screen, and the wait for the button of the ending animation.
    expect(yaml.match(/id: "chapter-next"/g)).toHaveLength(6);
    expect(yaml.match(/takeScreenshot: readme-\d-/g)).toEqual(['takeScreenshot: readme-2-', 'takeScreenshot: readme-3-']);
    // The codes are dialled wheel by wheel: 5 + 3 + 1 + 6 taps for the padlock, 7 + 4 + 2 for the briefcase.
    expect(yaml.match(/padlock-up-/g)).toHaveLength(15 + 13);
    // The last event of the game is done before the last screen.
    expect(yaml.indexOf('id: "chapter-end-5"')).toBeGreaterThan(yaml.lastIndexOf('id: "exit-xeraco.mainDoors"'));
  });

  it('plays every mechanism of chapters 2 to 4 like a player', () => {
    const yaml = walkthroughYaml();
    const count = (re: RegExp) => (yaml.match(re) ?? []).length;
    // Three problems (one, two and three moves), then the four pieces of the tray.
    expect(count(/id: "chess-[a-h][1-8]"/g)).toBe(6 * 2 + 4);
    expect(count(/id: "tray-[RNBQ]"/g)).toBe(4);
    expect(count(/id: "stone-[a-e][1-5]"/g)).toBe(4);
    expect(count(/id: "belt-\w+"/g)).toBe(6);
    expect(count(/id: "clock-h"/g)).toBe(3);
    expect(count(/id: "clock-m"/g)).toBe(8);
    expect(count(/id: "ring-bell-[lms]"/g)).toBe(3);
    expect(count(/id: "ring-piece"/g)).toBe(2);
    expect(count(/id: "ring-h"/g)).toBe(3);
    expect(count(/id: "ring-m"/g)).toBe(8);
    // Each topic is asked in a dialogue opened by talking (the twelfth: the padlock key from Bernard, chapter 4).
    expect(count(/id: "topic-(?!bye)\w+"/g)).toBe(13);
    expect(count(/id: "verb-talk"/g)).toBe(13);
    for (const view of ['chess', 'stone', 'belts', 'clock', 'briefcase', 'rings', 'oldPhoto', 'diploma', 'register']) expect([view, yaml.includes(`id: "view-${view}"`)]).toEqual([view, true]);
    // Over a board the lines are passed beside it, never on a square.
    expect(yaml).toContain('point: "99%,50%"');
  });

  it('closes by a tap the views that stay open once solved (cabinet, piano, ropes), as the game does', () => {
    const yaml = walkthroughYaml();
    for (const part of ['drawer-', 'piano-', 'rope-']) {
      const last = yaml.lastIndexOf(`id: "${part}`);
      expect(last).toBeGreaterThan(0);
      const nextTap = yaml.slice(last).split('\n- tapOn:')[1];
      expect(nextTap).toContain('id: "view-close"');
    }
  });

  it('checks the seven pins right after the tutorial; after the end the home screen offers no « Continuer » (AC-35, AC-46)', () => {
    const yaml = walkthroughYaml();
    const pins = ['street', 'centre', 'lavoir', 'mediaOut', 'music', 'school', 'church'];
    const visible = (text: string) => [...text.matchAll(/- assertVisible:\n {4}id: "pin-(\w+)"/g)].map((m) => m[1]);
    const open = yaml.indexOf('takeScreenshot: walk-00-open-town');
    const firstTravel = yaml.indexOf('- tapOn:\n    id: "pin-');
    const end = yaml.indexOf('id: "chapter-end-5"');
    expect(open).toBeGreaterThan(0);
    // Before any travel, and before the first event of the town.
    expect(open).toBeLessThan(firstTravel);
    expect(visible(yaml.slice(0, open)).sort()).toEqual([...pins].sort());
    // The last screen returns to the home screen, and the flow ends there: a new game only, nothing to continue.
    const after = yaml.slice(end);
    expect(after.indexOf('id: "home-screen"')).toBeGreaterThan(after.indexOf('id: "chapter-next"'));
    expect(after).toContain('- assertVisible:\n    id: "home-new"');
    expect(after).toContain('- assertNotVisible:\n    id: "home-continue"');
    expect(after).not.toContain('- tapOn:\n    id: "home-');
    expect(after).not.toContain('game-pause');
    expect(after.trimEnd().endsWith('takeScreenshot: walk-after-end-home')).toBe(true);
    // No other chapter screen leaves the game.
    expect(yaml.slice(0, end)).not.toContain('home-continue');
  });

  it('the telemetry flow accepts the statistics and stops once the tutorial is over', () => {
    const yaml = telemetryYaml();
    expect(yaml).toContain('id: "consent-accept"');
    expect(yaml).not.toContain('pin-');
    expect(walkthroughSteps('e05').length).toBeLessThan(walkthroughSteps().length / 2);
  });

  it('every flow names the app and has a name without a colon (Windows paths)', () => {
    const files = fs.readdirSync(FLOWS).filter((f) => f.endsWith('.yaml'));
    expect(files.length).toBeGreaterThanOrEqual(6);
    for (const f of files) {
      const text = fs.readFileSync(path.join(FLOWS, f), 'utf8');
      expect(text).toMatch(/^appId: io\.github\.nhilaire\.secretdulac$/m);
      const name = /^name: (.*)$/m.exec(text)?.[1] ?? '';
      expect(name).not.toBe('');
      expect(name).not.toContain(':');
    }
    expect(files.filter((f) => /readme-1-/.test(fs.readFileSync(path.join(FLOWS, f), 'utf8')))).toHaveLength(1);
  });
});
