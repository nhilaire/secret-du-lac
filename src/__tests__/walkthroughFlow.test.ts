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

  it('plays the whole act to its end screen, with the README screenshots', () => {
    const yaml = walkthroughYaml();
    expect(yaml.match(/id: "chapter-end-\d"/g)).toEqual(['id: "chapter-end-1"']);
    expect(yaml).toContain('id: "chapter-time"');
    expect(yaml.match(/takeScreenshot: readme-\d-/g)).toEqual(['takeScreenshot: readme-2-', 'takeScreenshot: readme-3-']);
    // The padlock code is dialled wheel by wheel: 5 + 3 + 1 + 6 taps.
    expect(yaml.match(/padlock-up-/g)).toHaveLength(15);
  });

  it('checks the seven pins right after the tutorial, and again after the end (AC-35, AC-46)', () => {
    const yaml = walkthroughYaml();
    const pins = ['street', 'centre', 'lavoir', 'mediaOut', 'music', 'school', 'church'];
    const visible = (text: string) => [...text.matchAll(/- assertVisible:\n {4}id: "pin-(\w+)"/g)].map((m) => m[1]);
    const open = yaml.indexOf('takeScreenshot: walk-00-open-town');
    const firstTravel = yaml.indexOf('- tapOn:\n    id: "pin-');
    const end = yaml.indexOf('id: "chapter-end-1"');
    expect(open).toBeGreaterThan(0);
    // Before any travel, and before the first event of the town.
    expect(open).toBeLessThan(firstTravel);
    expect(visible(yaml.slice(0, open)).sort()).toEqual([...pins].sort());
    expect(visible(yaml.slice(end)).sort()).toEqual([...pins].sort());
    expect(yaml.slice(end)).toContain('id: "home-continue"');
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
