import { STORIES, storyText } from '../content';
import { requiredKeys } from '../content/keys';
import { typo, typographyErrors } from '../content/typo';
import { storyEn1 } from '../content/en';
import { storyEn2 } from '../content/en2';
import { storyEn3 } from '../content/en3';
import { storyEn4 } from '../content/en4';
import { storyFr1 } from '../content/fr';
import { storyFr2 } from '../content/fr2';
import { storyFr3 } from '../content/fr3';
import { storyFr4 } from '../content/fr4';
import { BELTS, BRIEFCASE_CODE, CLOCK_TARGET, GOALS, PADLOCK_CODE } from '../game/data/story';
import { GOALS2 } from '../game/data/story2';
import { GOALS3 } from '../game/data/story3';
import { GOALS4 } from '../game/data/story4';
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
  const allowed = ['Pognon', 'Tampon', 'Bémol', 'Balai', 'Archibald', 'A.', 'Niveau', 'Sifflet', 'Gazon', 'Tatami'];
  const titled = /(?:Monsieur|Madame|Mademoiselle|Professeur|Professor|Prof\.|Pr|Mr|Mrs|Ms|M\.|Mme|Maître)[\u00a0 ]([A-ZÀ-Ý][\wÀ-ÿ.]*)/g;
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
    expect([s['who.zoe'], s['who.gerard'], s['who.loulou'], s['who.niveau'], s['who.sifflet'], s['who.tatami'], s['who.gazon']]).toEqual(['Zoé', 'Gérard', 'Loulou', 'Monsieur Niveau', 'Madame Sifflet', 'Maître Tatami', 'Monsieur Gazon']);
  });
  // Proper nouns are a closed list: a capitalised word inside a sentence is a character of the PRD, a real public
  // place of its list (Bruguières, the schools Les 4 Saisons and Les Bruyères, the square Bellevue, the hall
  // Xéraco), the title of the game, a note or cabinet letter, or
  // plain English (I, days, months). Anything else (a shop sign, a trademark, a real person, another real place)
  // fails here.
  it.each(LANGUAGES)('%s: every proper noun is a character of the PRD, a real public place of its list or the title', (language) => {
    const characters = ['Nico', 'Papi', 'Grandpa', 'Pognon', 'Palace', 'Bernard', 'Tampon', 'Bémol', 'Balai', 'Archibald', 'Zoé', 'Monsieur', 'Madame', 'Pr', 'Prof', 'Professor', 'Professeur', 'Gérard', 'Loulou', 'Niveau', 'Sifflet', 'Tatami', 'Gazon', 'Maître'];
    const places = ['Bruguières', 'Les', 'Saisons', 'Bruyères', 'Bellevue', 'Xéraco', 'Square'];
    // The title, and the final joke: the Seal (« Sceau ») that turns out to be a pail (« Seau »).
    const title = ['Secret', 'Lac', 'Lake', 'Sceau', 'Seal', 'Seau', 'Pail', 'SEAU', 'PAIL'];
    const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
    const english = language === 'en' ? ['I', 'Latin', 'Sunday', 'Tuesday', 'March'] : [];
    const allowedWords = new Set([...characters, ...places, ...title, ...letters, ...english]);
    const texts = [...Object.values(STORIES[language]), ...uiTexts(DICTIONARIES[language])];
    const found = new Set(texts.flatMap((text) => [...text.matchAll(/(?<=[\p{Ll}\d,;][\u00a0\u202f ]|[’'-])(\p{Lu}[\p{L}\d]*)/gu)].map((m) => m[1])));
    expect(found.size).toBeGreaterThan(10);
    expect([...found].filter((word) => !allowedWords.has(word)).sort()).toEqual([]);
    // "Les" only as the name of one of the two schools.
    for (const text of texts) for (const m of text.matchAll(/(?<=[\p{Ll},][\u00a0 ])Les\s+(4 Saisons|\S+)/gu)) expect(['4 Saisons', 'Bruyères']).toContain(m[1].replace(/[.,:!?»"”’']+$/, ''));
  });
  it.each(LANGUAGES)('%s names no school other than Les 4 Saisons and Les Bruyères', (language) => {
    for (const text of Object.values(STORIES[language])) {
      for (const m of text.matchAll(/(?:École|école)\s+(Les\s+(?:4 Saisons|[\wÀ-ÿ]+))/g)) expect(['Les 4 Saisons', 'Les Bruyères']).toContain(m[1]);
      for (const m of text.matchAll(/(Les\s+(?:4 Saisons|[\wÀ-ÿ]+))\s+school/g)) expect(['Les 4 Saisons', 'Les Bruyères']).toContain(m[1]);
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

describe('notebook texts of chapters 2 to 4 (AC-80)', () => {
  const later = [...GOALS2, ...GOALS3, ...GOALS4];
  const SQUARE = /\b[a-h][1-8]\b/;
  it('goal ids are unique over the whole game', () => {
    expect(new Set(GOALS.map((g) => g.id)).size).toBe(GOALS.length);
    expect(later.length).toBeGreaterThanOrEqual(12);
  });
  it.each(LANGUAGES)('%s: no objective gives a solution', (language) => {
    for (const g of later) {
      const text = STORIES[language][`goal.${g.id}`];
      expect(text).not.toMatch(new RegExp(BRIEFCASE_CODE));
      expect(text).not.toMatch(SQUARE);
      expect(text).not.toMatch(/moins vingt|twenty to|\b(3|15) ?h ?40\b|3:40/i);
      expect(text).not.toMatch(/\b(vague|feuille|soleil|lune|montagne|grue|wave|leaf|sun|moon|mountain|crane)\b/i);
      expect(text).not.toMatch(/\b(cavalier|knight|damier|chessboard|étoile|star)\b/i);
      expect(text).not.toMatch(/\b(grosse|petite|moyenne|big|small|middle)\b/i);
    }
  });
  it.each(LANGUAGES)('%s: the Indices tab holds the raw clues only, never a code, a square or a whole order', (language) => {
    const story = STORIES[language];
    for (const [key, text] of Object.entries(story)) {
      if (!key.startsWith('clue.')) continue;
      expect([key, new RegExp(BRIEFCASE_CODE).test(text)]).toEqual([key, false]);
      expect([key, SQUARE.test(text)]).toEqual([key, false]);
      // The belts: one clue gives the four in the middle, another one the two ends; none gives the six.
      expect([key, /(vague|wave).*(feuille|leaf).*(soleil|sun).*(lune|moon).*(montagne|mountain).*(grue|crane)/i.test(text)]).toEqual([key, false]);
      // The valves: each sentence places one symbol after another; none gives the three.
      expect([key, /(damier|chessboard).*(étoile|star).*(tour|tower)/i.test(text)]).toEqual([key, false]);
    }
    // The clues that hold a figure are the texts read in the game, word for word.
    expect(story['clue.score70']).toContain(story['stadium.score']);
    expect(story['clue.cup4']).toContain(story['gym.cup']);
    expect(story['clue.diploma2']).toContain(story['dojo.diploma']);
    expect(story['clue.register']).toContain(story['register.line']);
    expect(story['clue.plaque']).toContain(story['bruyeres.plaque']);
    expect(story['clue.codeOrder']).toContain(story['bernard.code'].replace(/^./, (c) => c.toLowerCase()).slice(0, 12));
    expect(story['clue.gallerySentenceA']).toContain(story['gallery.sentence.a']);
    expect(story['clue.gallerySentenceB']).toContain(story['gallery.sentence.b']);
    expect(story['clue.chessNote']).toContain(story['chess.note']);
  });
});

describe('both languages, chapters 2 to 4 and the epilogue (AC-82)', () => {
  const parts = { fr: [storyFr1, storyFr2, storyFr3, storyFr4], en: [storyEn1, storyEn2, storyEn3, storyEn4] };
  it.each(LANGUAGES)('%s: no text is written twice across the chapter files', (language) => {
    const keys = parts[language].flatMap((p) => Object.keys(p));
    expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([]);
  });
  it('each chapter file has the same keys in French and in English, none empty', () => {
    for (let i = 0; i < 4; i++) {
      expect(Object.keys(parts.en[i]).sort()).toEqual(Object.keys(parts.fr[i]).sort());
      // The narrator has no name: that one is empty on purpose.
      for (const part of [parts.fr[i], parts.en[i]]) expect(Object.entries(part).filter(([, text]) => text.trim() === '').map(([key]) => key)).toEqual(i === 0 ? ['who.narrator'] : []);
    }
    expect(Object.keys(storyFr2).length + Object.keys(storyFr3).length + Object.keys(storyFr4).length).toBeGreaterThan(800);
  });
  it('the later chapters are really translated', () => {
    const keys = [storyFr2, storyFr3, storyFr4].flatMap((p) => Object.keys(p)).filter((k) => /^(look|line|dlg|cut|clue|goal)/.test(k));
    const same = keys.filter((k) => STORIES.fr[k] === STORIES.en[k]);
    expect(keys.length).toBeGreaterThan(450);
    expect(same).toEqual([]);
  });
  it('the final joke: a seal that was a pail in English, « Sceau » and « Seau » in French', () => {
    expect(STORIES.fr['chamber.bucket']).toBe('Seau de Bruguières');
    expect(STORIES.en['chamber.bucket']).toBe('The Pail of Bruguières');
    expect(STORIES.fr['cut08.archibald']).toMatch(/Sceau.*Seau/);
    expect(STORIES.en['cut08.archibald']).toMatch(/Seal.*Pail/);
    expect(STORIES.fr['goal.seal']).toContain('Sceau de Bruguières');
    expect(STORIES.en['goal.seal']).toContain('Seal of Bruguières');
    expect(STORIES.en['cut08.pognon']).toContain('PAIL');
    expect(STORIES.fr['cut08.pognon']).toContain('SEAU');
  });
  it('every code, hour and order is the same in both languages', () => {
    for (const language of LANGUAGES) {
      const s = STORIES[language];
      // 742: the score of the stadium, the cup of the gym, the days of the diploma, in the order Bernard gives.
      expect(s['stadium.score']).toMatch(/7 - 0/);
      expect(s['gym.cup']).toMatch(/\b4\b/);
      expect(s['dojo.diploma']).toMatch(/\b2\b/);
      expect(s['bernard.code']).toMatch(/(stade|stadium).*(coupe|cup).*(ceinture|belt)/);
      expect(s['line.briefcaseWrong']).toMatch(/(stade|stadium).*(gymnase|gym).*dojo/);
      // Twenty to four.
      expect(s['register.line']).toMatch(/quatre heures moins vingt|twenty to four/);
      // The belts: leaf, sun, moon, mountain between the wave and the crane.
      expect(s['clue.gradesBoard']).toMatch(/(feuille|leaf).*(soleil|sun).*(lune|moon).*(montagne|mountain)/);
      expect(s['clue.gradesEnds']).toMatch(/(vague|wave).*(grue|crane)/);
      for (const b of BELTS) expect(s[`belt.${b}.name`]).toMatch({ wave: /vague|wave/i, leaf: /feuille|leaf/i, sun: /soleil|sun/i, moon: /lune|moon/i, mountain: /montagne|mountain/i, crane: /grue|crane/i }[b]);
      // The valves: the tower last, the star right after the chessboard.
      expect(s['gallery.sentence.a']).toMatch(/tour|tower/);
      expect(s['gallery.sentence.b']).toMatch(/(étoile|star).*(damier|chessboard)/);
      // The island: the knight, from the tower to the star.
      expect(s['chess.note']).toMatch(/(cavalier|knight).*(tour|tower).*(étoile|star)/);
    }
    expect(BRIEFCASE_CODE).toBe('742');
    expect(CLOCK_TARGET).toEqual([3, 8]);
  });
});
