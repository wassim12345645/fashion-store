/**
 * Entry flow — a first-time visitor first sees the intro screen on `/`
 * (brand + concept + button, see IntroGate), then continues to /welcome
 * to pick how to identify: admin (code), seller (code), or customer
 * (account).
 *
 * The choice is remembered in a plain cookie so returning visitors land
 * straight in the shop. Real security still comes from the NextAuth
 * session (admin/seller areas check `session.user.role`); this cookie is
 * only a "who picked what at the door" hint.
 */
export const ROLE_COOKIE = 'elbasni_role';

export type ShopRole = 'admin' | 'seller' | 'customer';

const THIRTY_DAYS = 60 * 60 * 24 * 30;

export function setRoleCookie(role: ShopRole) {
  document.cookie = `${ROLE_COOKIE}=${role}; path=/; max-age=${THIRTY_DAYS}; samesite=lax`;
}

export function clearRoleCookie() {
  document.cookie = `${ROLE_COOKIE}=; path=/; max-age=0; samesite=lax`;
}

export function hasRoleCookie(): boolean {
  const part = document.cookie
    .split(';')
    .map((p) => p.trim())
    .find((p) => p.startsWith(`${ROLE_COOKIE}=`));
  if (!part) return false;
  // Legacy 'guest' cookies no longer identify anyone — the guest test
  // entry was removed; visitors must pick a real role at /welcome.
  const value = part.slice(ROLE_COOKIE.length + 1);
  return value === 'admin' || value === 'seller' || value === 'customer';
}
