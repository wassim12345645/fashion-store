import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type SectionId = 'hero' | 'featured';

export interface SectionConfig {
  id: SectionId;
  enabled: boolean;
}

export interface SectionCopy {
  title: string;
  subtitle: string;
}

type Lang = 'ar' | 'fr' | 'en';
type CopyByLang = Record<Lang, SectionCopy>;

interface PageBuilderState {
  /** Order + visibility of the home page sections. */
  sections: SectionConfig[];
  /** Optional copy overrides — an empty string falls back to the dictionary. */
  hero: CopyByLang;
  featured: CopyByLang;
  setSectionEnabled: (id: SectionId, enabled: boolean) => void;
  moveSection: (id: SectionId, direction: -1 | 1) => void;
  setCopy: (section: 'hero' | 'featured', lang: Lang, field: keyof SectionCopy, value: string) => void;
  reset: () => void;
}

const DEFAULT_SECTIONS: SectionConfig[] = [
  { id: 'hero', enabled: true },
  { id: 'featured', enabled: true },
];

const EMPTY_COPY: CopyByLang = {
  ar: { title: '', subtitle: '' },
  fr: { title: '', subtitle: '' },
  en: { title: '', subtitle: '' },
};

/**
 * Home page layout edited on /admin/builder. The storefront reads this store,
 * so toggling a section or changing its copy takes effect immediately.
 */
export const usePageBuilderStore = create<PageBuilderState>()(
  persist(
    (set) => ({
      sections: DEFAULT_SECTIONS,
      hero: EMPTY_COPY,
      featured: EMPTY_COPY,

      setSectionEnabled: (id, enabled) =>
        set((state) => ({
          sections: state.sections.map((s) => (s.id === id ? { ...s, enabled } : s)),
        })),

      moveSection: (id, direction) =>
        set((state) => {
          const index = state.sections.findIndex((s) => s.id === id);
          const target = index + direction;
          if (index < 0 || target < 0 || target >= state.sections.length) return state;
          const sections = [...state.sections];
          [sections[index], sections[target]] = [sections[target], sections[index]];
          return { sections };
        }),

      setCopy: (section, lang, field, value) =>
        set((state) => ({
          [section]: {
            ...state[section],
            [lang]: { ...state[section][lang], [field]: value },
          },
        })) as Partial<PageBuilderState>,

      reset: () =>
        set({ sections: DEFAULT_SECTIONS, hero: EMPTY_COPY, featured: EMPTY_COPY }),
    }),
    { name: 'elbasni-page-builder' }
  )
);
