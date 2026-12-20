import { STORIES, storyText } from '../content';
import { requiredKeys } from '../content/keys';
import { typo, typographyErrors } from '../content/typo';
import { GOALS, PADLOCK_CODE } from '../game/data/story';
import { DICTIONARIES, LANGUAGES } from '../i18n';

// Every text of a UI dictionary (functions called with sample arguments).
function uiTexts(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (typeof value === 'function') return uiTexts(value(...Array(value.length).fill(1)));
  if (value && typeof value === 'object') return Object.values(value).flatMap(uiTexts);
  return [];
}

describe('bell ropes (AC-42)', () => {
  it('the look line of each rope names its bell, in both languages', () => {
    const fr = { l: 'grosse cloche', s: 'petite cloche', m: 'cloche moyenne' };
    const en = { l: 'large bell', s: 'small bell', m: 'medium bell' };
    for (const r of ['l', 's', 'm'] as const) {
      expect(storyText('fr', `rope.${r}.look`)).toContain(fr[r]);
      expect(storyText('en', `rope.${r}.look`)).toContain(en[r]);
    }
  });
});

describe('story content (AC-07)', () => {
  const required = requiredKeys();
  it.each(LANGUAGES)('%s has exactly the keys the story data asks for', (language) => {
    expect(Object.keys(STORIES[language]).sort()).toEqual(required);
  });
  it.each(LANGUAGES)('%s has no empty text', (language) => {
    const empty = Object.entries(STORIES[language])
      .filter(([key, text]) => key !== 'who.narrator' && text.trim() === '')
      .map(([key]) => key);
    expect(empty).toEqual([]);
  });
  it('English is really translated', () => {
    const same = required.filter((key) => {
      const fr = STORIES.fr[key];
      // Names, note letters and the stamp of the archives are the same in both languages.
      return fr.length > 24 && fr === STORIES.en[key] && key !== 'photo.stamp';
    });
    expect(same).toEqual([]);
  });
  it('falls back to the key for an unknown text', () => {
    expect(storyText('fr', 'no.such.key')).toBe('no.such.key');
    expect(storyText('en', 'verb.look')).toBe('verb.look');
  });
});

describe('French typography (AC-55)', () => {
  it('normalises plain spaces and apostrophes', () => {
    expect(typo("Quoi ? Non ! Voici : « l'eau » ; fin")).toBe('Quoi\u202f? Non\u202f! Voici\u00a0: «\u00a0l\u2019eau\u00a0»\u202f; fin');
  });
  it('detects what is wrong', () => {
    expect(typographyErrors('Quoi ?')).not.toEqual([]);
    expect(typographyErrors('Quoi?')).not.toEqual([]);
    expect(typographyErrors('Voici: ça')).not.toEqual([]);
    expect(typographyErrors('« ouf »')).not.toEqual([]);
    expect(typographyErrors(typo('Quoi ? Non ! Voici : « ouf » ; fin… Ha ! Ha ! Qui ?'))).toEqual([]);
  });
  it('every French story text follows the rules', () => {
    const wrong = Object.entries(STORIES.fr)
      .map(([key, text]) => [key, typographyErrors(text)] as const)
      .filter(([, errors]) => errors.length > 0);
    expect(wrong).toEqual([]);
  });
  it('every French UI text follows the rules', () => {
    const wrong = uiTexts(DICTIONARIES.fr)
      .map((text) => [text, typographyErrors(text)] as const)
      .filter(([, errors]) => errors.length > 0);
    expect(wrong).toEqual([]);
  });
});

describe('names (AC-49)', () => {
  const allowed = ['Pognon', 'Tampon', 'Bémol', 'Balai', 'Archibald', 'A.'];
  const titled = /(?:Monsieur|Madame|Mademoiselle|Professeur|Professor|Prof\.|Pr|Mr|Mrs|Ms|M\.|Mme)[\u00a0 ]([A-ZÀ-Ý][\wÀ-ÿ.]*)/g;
  it.each(LANGUAGES)('%s names only the fictional characters of the PRD', (language) => {
    const texts = [...Object.values(STORIES[language]), ...uiTexts(DICTIONARIES[language])];
    const names = new Set(texts.flatMap((text) => [...text.matchAll(titled)].map((m) => (m[1] === 'A.' ? m[1] : m[1].replace(/\.+$/, '')))));
    expect([...names].filter((name) => !allowed.includes(name))).toEqual([]);
  });
  it.each(LANGUAGES)('%s gives the characters the names of the PRD', (language) => {
    const s = STORIES[language];
    expect(s['who.hero']).toBe('Nico');
    expect([s['who.pognon'], s['who.bernard'], s['who.tampon'], s['who.bemol'], s['who.balai']]).toEqual(['Monsieur Pognon', 'Bernard', 'Madame Tampon', 'Monsieur Bémol', 'Monsieur Balai']);
    expect(s['who.archibald']).toMatch(/Archibald$/);
  });
  // Proper nouns are a closed list: a capitalised word inside a sentence is a character of the PRD, a real public
  // place of its list (Bruguières, the school Les 4 Saisons), the title of the game, a note or cabinet letter, or
  // plain English (I, days, months). Anything else (a shop sign, a trademark, a real person, another real place)
  // fails here.
  it.each(LANGUAGES)('%s: every proper noun is a character of the PRD, a real public place of its list or the title', (language) => {
    const characters = ['Nico', 'Papi', 'Grandpa', 'Pognon', 'Palace', 'Bernard', 'Tampon', 'Bémol', 'Balai', 'Archibald', 'Zoé', 'Monsieur', 'Madame', 'Pr', 'Prof', 'Professor', 'Professeur'];
    const places = ['Bruguières', 'Les', 'Saisons'];
    const title = ['Secret', 'Lac', 'Lake', 'Sceau', 'Seal'];
    const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
    const english = language === 'en' ? ['I', 'Latin', 'Sunday', 'Tuesday', 'March'] : [];
    const allowedWords = new Set([...characters, ...places, ...title, ...letters, ...english]);
    const texts = [...Object.values(STORIES[language]), ...uiTexts(DICTIONARIES[language])];
    const found = new Set(texts.flatMap((text) => [...text.matchAll(/(?<=[\p{Ll}\d,;][\u00a0\u202f ]|[’'-])(\p{Lu}[\p{L}\d]*)/gu)].map((m) => m[1])));
    expect(found.size).toBeGreaterThan(10);
    expect([...found].filter((word) => !allowedWords.has(word)).sort()).toEqual([]);
    // "Les" only as the name of the school.
    for (const text of texts) for (const m of text.matchAll(/(?<=[\p{Ll},][\u00a0 ])Les\s+(\S+\s+\S+)/gu)) expect(m[1].replace(/[.,!?»"”’']+$/, '')).toBe('4 Saisons');
  });
  it.each(LANGUAGES)('%s names no school other than Les 4 Saisons and no shop sign', (language) => {
    for (const text of Object.values(STORIES[language])) {
      for (const m of text.matchAll(/(?:École|école|school)\s+(Les\s+\S+\s+[\wÀ-ÿ]+)/g)) expect(m[1]).toBe('Les 4 Saisons');
      expect(text).not.toMatch(/Bruyères|Xéraco/);
    }
  });
});

describe('notebook texts (AC-27)', () => {
  it.each(LANGUAGES)('%s: no goal gives a solution', (language) => {
    for (const g of GOALS) {
      const text = STORIES[language][`goal.${g.id}`];
      expect(text).not.toMatch(new RegExp(`${PADLOCK_CODE}|\\b21\\b`));
      expect(text).not.toMatch(/\b(grosse|petite|moyenne|large|small|medium|sol|brosse|brush|seau|bucket|chouquettes?|escabeau|stepladder)\b/i);
    }
  });
  it.each(LANGUAGES)('%s: the clues are the raw clues seen in the game, never the answers', (language) => {
    for (const [key, text] of Object.entries(STORIES[language])) {
      if (!key.startsWith('clue.')) continue;
      expect(text).not.toContain(PADLOCK_CODE);
      expect(text).not.toMatch(/\b21\b/);
    }
  });
});

describe('piano and poster per language (AC-47)', () => {
  it('French uses do to si, English the letters C to B, and the code is the same', () => {
    const names = (language: 'fr' | 'en') => [0, 1, 2, 3, 4, 5, 6].map((i) => STORIES[language][`note.${i}`]);
    expect(names('fr')).toEqual(['do', 'ré', 'mi', 'fa', 'sol', 'la', 'si']);
    expect(names('en')).toEqual(['C', 'D', 'E', 'F', 'G', 'A', 'B']);
    expect(STORIES.fr['clue.noteNames']).toContain('sol, mi, do, la');
    expect(STORIES.en['clue.noteNames']).toContain('G, E, C, A');
    // The poster numbers the notes 1 to 7 in both languages: sol/G = 5, mi/E = 3, do/C = 1, la/A = 6.
    expect(STORIES.fr['clue.poster']).toMatch(/do = 1.*mi = 3.*sol = 5.*la = 6/);
    expect(STORIES.en['clue.poster']).toMatch(/C = 1.*E = 3.*G = 5.*A = 6/);
    expect(PADLOCK_CODE).toBe('5316');
  });
});
