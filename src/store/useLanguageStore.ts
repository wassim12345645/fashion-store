import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Language } from '@/types';

interface LanguageState {
  language: Language;
  direction: 'ltr' | 'rtl';
  setLanguage: (lang: Language) => void;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      language: 'ar',
      direction: 'rtl',
      setLanguage: (lang: Language) => {
        const dir = lang === 'ar' ? 'rtl' : 'ltr';
        set({ language: lang, direction: dir });
        if (typeof document !== 'undefined') {
          document.documentElement.dir = dir;
          document.documentElement.lang = lang;
        }
      },
    }),
    {
      name: 'language-storage',
    }
  )
);