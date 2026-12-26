// English translation of fr.ts (same keys, enforced by the Strings type). English typography: no space before
// ": ! ?". Proper names stay French.
import type { Strings } from './types';

export const en: Strings = {
  common: {
    yes: 'Yes',
    no: 'No',
    close: 'Close',
  },
  consent: {
    title: 'Before you start',
    body: 'You can help improve the game by sharing anonymous statistics: chapters finished, puzzles solved, crashes. No name, no identifier, no advertising. You can change your mind in the settings.',
    accept: 'Accept',
    refuse: 'Refuse',
  },
  home: {
    title: 'Bruguières: The Secret of the Lake',
    new: 'New game',
    continue: 'Continue',
    settings: 'Settings',
    about: 'About',
    confirmNew: 'You have a game in progress. Start the adventure again from the beginning?',
  },
  intro: {
    next: 'Next',
    start: "Let's go!",
  },
  verb: {
    look: 'Look',
    take: 'Take',
    use: 'Use',
    talk: 'Talk',
  },
  game: {
    useWith: (item: string) => `Use ${item} with…`,
    map: 'Map',
    notebook: 'Notebook',
    pause: 'Pause',
    morePage: 'More items',
  },
  map: {
    title: 'Bruguières',
    here: 'You are here.',
    goThere: (place: string) => `${place}: tap again to go there.`,
    pick: 'Tap a place on the map.',
  },
  notebook: {
    goals: 'Goals',
    clues: 'Clues',
    noClue: 'No clue yet.',
  },
  pause: {
    title: 'Pause',
    resume: 'Resume',
    quit: 'Quit to home',
  },
  padlock: {
    up: (wheel: number) => `Wheel ${wheel}, next digit`,
    down: (wheel: number) => `Wheel ${wheel}, previous digit`,
  },
  cabinet: {
    drawer: (n: number) => `Drawer ${n}`,
  },
  chapter: {
    done: 'Chapter finished',
    time: (h: number, min: number) => `Play time: ${h > 0 ? `${h} h ${String(min).padStart(2, '0')} min` : `${min} min`}`,
    next: 'Carry on with the adventure',
  },
  end: {
    total: (h: number, min: number) => `Total play time: ${h > 0 ? `${h} h ${String(min).padStart(2, '0')} min` : `${min} min`}`,
    next: 'Back to the home screen',
  },
  rings: {
    bell: { l: 'Big bell', m: 'Middle bell', s: 'Small bell' },
  },
  about: {
    title: 'About',
    storyTitle: 'The story of this game',
    story: [
      'I made this game to bring back the pleasure of the adventure games of my childhood: searching everywhere, combining unlikely objects and laughing at absurd lines and ridiculous villains. I set this adventure in real places around Bruguières, so you can carry it on with a stroll through town.',
    ],
    authorTitle: 'A word from the author',
    author: [
      'A game made by a passionate independent developer.',
      'It was imagined and programmed in my spare time, with no pretension. So it can be improved and is probably not free of bugs: thank you in advance for your patience.',
      'The story and the characters are invented. Any resemblance to real people would be a coincidence.',
    ],
    dataTitle: 'Your data',
    data: ['No account, no advertising. Anonymous statistics are sent only if you accepted them, and you can change your mind in the settings.'],
    version: (version: string) => `Version ${version}`,
    back: 'Back',
  },
  settings: {
    title: 'Settings',
    language: 'Language',
    languageAuto: 'Automatic',
    sound: 'Sound',
    stats: 'Anonymous statistics',
    statsHelp: 'Helps fix bugs and improve the game. No personal data is sent.',
    restart: 'Start the adventure again',
    confirmRestart: 'Start the adventure again from the beginning? The current game will be erased.',
    back: 'Back',
  },
  errors: {
    title: 'Oops',
    body: 'Something went wrong. Restart the game.',
    retry: 'Try again',
  },
};
