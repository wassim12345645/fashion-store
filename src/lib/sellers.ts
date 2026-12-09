/**
 * Built-in seller profiles. Each seller signs in with his own email + code
 * (code from his env var, falling back to the default) and runs his own
 * SHOP: he sells a mix of garment types (joggers, jackets, hoodies…), his
 * orders carry his sellerId, and he confirms delivery from his panel.
 */
export interface SellerProfile {
  id: string;
  name: string;
  email: string;
  /** Env var holding this seller's entry code. */
  codeEnv: string;
  defaultCode: string;
}

export const SELLER_PROFILES: SellerProfile[] = [
  {
    id: 'wsm',
    name: 'WSM Shop',
    email: 'wsmshop@elbasni.dz',
    codeEnv: 'SELLER_CODE',
    defaultCode: '381905',
  },
  {
    id: 'chakib',
    name: 'Chakib Shop',
    email: 'chakibshop@elbasni.dz',
    codeEnv: 'SELLER_CHAKIB_CODE',
    defaultCode: '729314',
  },
  {
    id: 'aymen',
    name: 'Aymen Shop',
    email: 'aymenshop@elbasni.dz',
    codeEnv: 'SELLER_AYMEN_CODE',
    defaultCode: '564208',
  },
];

export function sellerCodeOf(profile: SellerProfile): string {
  return process.env[profile.codeEnv] || profile.defaultCode;
}

export function findSellerByEmail(email: string): SellerProfile | undefined {
  const target = email.toLowerCase();
  return SELLER_PROFILES.find((p) => p.email.toLowerCase() === target);
}

export function sellerById(id: string | null | undefined): SellerProfile | undefined {
  if (!id) return undefined;
  return SELLER_PROFILES.find((p) => p.id === id);
}

/**
 * Which shop a product belongs to. Deterministic hash of the product id, so
 * every shop ends up with a mix of garment types (joggers AND jackets, …)
 * and the attribution is identical on client and server.
 */
export function sellerIdForProduct(productId: string | null | undefined): string {
  if (!productId) return SELLER_PROFILES[0].id;
  let h = 0;
  for (let i = 0; i < productId.length; i++) {
    h = (h * 31 + productId.charCodeAt(i)) >>> 0;
  }
  return SELLER_PROFILES[h % SELLER_PROFILES.length].id;
}

export function sellerOfProductId(productId: string | null | undefined): SellerProfile {
  return sellerById(sellerIdForProduct(productId)) || SELLER_PROFILES[0];
}

/** Seller owning a storefront product (explicit sellerId wins, else hash). */
export function sellerIdOfProduct(product: { id: string; sellerId?: string }): string {
  return product.sellerId && sellerById(product.sellerId)
    ? product.sellerId
    : sellerIdForProduct(product.id);
}
