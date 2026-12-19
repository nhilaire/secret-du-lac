// Access to the story texts of a language. An unknown key falls back to the key itself (a test makes sure every
// key the engine can ask for exists in every language).
import type { Language } from '../i18n';
import { storyEn } from './en';
import { storyFr } from './fr';

export type StoryKey = keyof typeof storyFr;

export const STORIES: Record<Language, Record<string, string>> = { fr: storyFr, en: storyEn };

export function storyText(language: Language, key: string): string {
  const texts = STORIES[language];
  return Object.prototype.hasOwnProperty.call(texts, key) ? texts[key] : key;
}

export const hasStoryText = (language: Language, key: string) => Object.prototype.hasOwnProperty.call(STORIES[language], key);
