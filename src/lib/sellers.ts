/**
 * Built-in seller profiles. Each seller signs in with his own email + code
 * (code from his env var, falling back to the default) and owns one store
 * category: he manages it from his panel and confirms delivery for the
 * orders in it (visible in the admin dashboard/orders).
 */
export interface SellerProfile {
  id: string;
  name: string;
  email: string;
  /** Env var holding this seller's entry code. */
  codeEnv: string;
  defaultCode: string;
  /** The single category this seller sells in. */
  categorySlug: string;
}

export const SELLER_PROFILES: SellerProfile[] = [
  {
    id: 'wsm',
    name: 'WSM Shop',
    email: 'wsmshop@elbasni.dz',
    codeEnv: 'SELLER_CODE',
    defaultCode: '24',
    categorySlug: 'hoodies',
  },
  {
    id: 'chakib',
    name: 'Chakib Shop',
    email: 'chakibshop@elbasni.dz',
    codeEnv: 'SELLER_CHAKIB_CODE',
    defaultCode: '77',
    categorySlug: 'jackets',
  },
  {
    id: 'aymen',
    name: 'Aymen Shop',
    email: 'aymenshop@elbasni.dz',
    codeEnv: 'SELLER_AYMEN_CODE',
    defaultCode: '55',
    categorySlug: 'shirts',
  },
];

export function sellerCodeOf(profile: SellerProfile): string {
  return process.env[profile.codeEnv] || profile.defaultCode;
}

export function findSellerByEmail(email: string): SellerProfile | undefined {
  const target = email.toLowerCase();
  return SELLER_PROFILES.find((p) => p.email.toLowerCase() === target);
}

export function findSellerByCategory(slug: string | null | undefined): SellerProfile | undefined {
  if (!slug) return undefined;
  return SELLER_PROFILES.find((p) => p.categorySlug === slug);
}

export function sellerById(id: string | null | undefined): SellerProfile | undefined {
  if (!id) return undefined;
  return SELLER_PROFILES.find((p) => p.id === id);
}
