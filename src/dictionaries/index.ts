import { Language } from '@/types';
import { ar } from './ar';
import { fr } from './fr';
import { en } from './en';

const dictionaries = {
  ar,
  fr,
  en,
};

export const getDictionary = (lang: Language) => dictionaries[lang] || dictionaries.ar;

export type Dictionary = typeof ar;