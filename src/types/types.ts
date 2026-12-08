// ============================================================
// Shared Types (Algerian Fashion Store)
// ============================================================

export type Language = 'ar' | 'fr' | 'en';
export type Currency = 'DZD';

export type Direction = 'rtl' | 'ltr';

export interface LanguageConfig {
  code: Language;
  direction: Direction;
  name: string;
  nativeName: string;
}

export const LANGUAGE_CONFIGS: Record<Language, LanguageConfig> = {
  ar: { code: 'ar', direction: 'rtl', name: 'Arabic', nativeName: 'العربية' },
  fr: { code: 'fr', direction: 'ltr', name: 'French', nativeName: 'Français' },
  en: { code: 'en', direction: 'ltr', name: 'English', nativeName: 'English' },
};

export const SUPPORTED_LANGUAGES: Language[] = ['ar', 'fr', 'en'];

export const DEFAULT_LANGUAGE: Language = 'ar';
export const DEFAULT_CURRENCY: Currency = 'DZD';

export interface Wilaya {
  code: string;
  name_ar: string;
  name_fr: string;
  name_en: string;
}

export interface Commune {
  code: string;
  wilaya_code: string;
  name_ar: string;
  name_fr: string;
  name_en: string;
}

export interface Address {
  wilaya: string;
  commune: string;
  full_address: string;
  delivery_notes?: string;
}