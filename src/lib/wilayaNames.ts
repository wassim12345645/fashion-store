import { WILAYAS, getWilayaName, getCommuneName } from '@/data/algeria';

export type UiLang = 'ar' | 'fr' | 'en';

const WILAYA_ENUM_SET = new Set([
  'ADRAR', 'AIN_DEFLA', 'AIN_TEMOUCHENT', 'ALGER', 'ANNABA', 'BATNA', 'BECHAR', 'BEJAIA',
  'BISKRA', 'BLIDA', 'BOUIRA', 'BOUMERDES', 'CHLEF', 'CONSTANTINE', 'DJELFA', 'EL_BAYADH',
  'EL_OUED', 'EL_TARF', 'GHARDAIA', 'GUELMA', 'ILLIZI', 'JIJEL', 'KHENCHELA', 'LAGHOUAT',
  'M_DEA', 'MILA', 'MOSTAGANEM', 'MSILA', 'NAAMA', 'ORAN', 'OUARGLA', 'OUM_EL_BOUGHI',
  'RELIZANE', 'SAIDA', 'SETIF', 'SIDI_BEL_ABBES', 'SKIKDA', 'SOUK_AHRAS', 'TAMANRASSET',
  'TEBESSA', 'TIARET', 'TINDOUF', 'TIPAZA', 'TISSEMSILT', 'TLEMCEN', 'TIZI_OUZOU', 'DJANET',
  'IN_GUEZZAM', 'IN_SALAH', 'TOUGGOURT', 'EL_MGHAIR', 'EL_MENIAA', 'BORDJ_BADJI_MOKHTAR',
  'TIMIMOUN', 'BENI_ABBES',
]);

// name_en normalization misses these three enum spellings
const WILAYA_OVERRIDES: Record<string, string> = {
  '04': 'OUM_EL_BOUGHI',
  '28': 'MSILA',
  '43': 'M_DEA',
};

/** Maps a wilaya code ('16') to its WilayaCode enum member ('ALGER'). */
export function wilayaEnumFromCode(code: string | undefined): string {
  if (code && WILAYA_OVERRIDES[code]) return WILAYA_OVERRIDES[code];
  const w = WILAYAS.find((x) => x.code === code);
  const norm = (w?.name_en || '')
    .toUpperCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return WILAYA_ENUM_SET.has(norm) ? norm : 'ALGER';
}

// Reverse maps (enum → code / English name), built once from the same logic
const ENUM_TO_CODE = new Map<string, string>();
const ENUM_TO_NAME_EN = new Map<string, string>();
for (const w of WILAYAS) {
  const e = wilayaEnumFromCode(w.code);
  if (!ENUM_TO_CODE.has(e)) {
    ENUM_TO_CODE.set(e, w.code);
    ENUM_TO_NAME_EN.set(e, w.name_en);
  }
}

export function wilayaCodeFromEnum(enumVal: string | null | undefined): string | undefined {
  if (!enumVal) return undefined;
  return ENUM_TO_CODE.get(enumVal);
}

export function wilayaNameEnFromEnum(enumVal: string | null | undefined): string | undefined {
  if (!enumVal) return undefined;
  return ENUM_TO_NAME_EN.get(enumVal);
}

/**
 * Display name for a wilaya in the CURRENT UI language, resolved from its
 * code — so an order placed in Arabic still reads correctly in a French
 * admin panel (falls back to the stored snapshot name when no code known).
 */
export function wilayaDisplayName(
  code: string | undefined,
  fallback: string | undefined,
  lang: UiLang
): string {
  if (code) {
    const name = getWilayaName(code, lang);
    if (name && name !== code) return name;
  }
  return fallback || '—';
}

export function communeDisplayName(
  wilayaCode: string | undefined,
  communeCode: string | undefined,
  fallback: string | undefined,
  lang: UiLang
): string {
  if (wilayaCode && communeCode) {
    const name = getCommuneName(wilayaCode, communeCode, lang);
    if (name && name !== communeCode) return name;
  }
  return fallback || communeCode || '—';
}
