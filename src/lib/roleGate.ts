/**
 * Entry flow — a first-time visitor first sees the intro screen on `/`
 * (brand + concept + button, see IntroGate), then continues to /welcome
 * to pick how to identify: admin (code), seller (code), customer
 * (account), or guest (no account / no code, just to test the shop).
 *
 * The choice is remembered in a plain cookie so returning visitors land
 * straight in the shop. Real security still comes from the NextAuth
 * session (admin/seller areas check `session.user.role`); this cookie is
 * only a "who picked what at the door" hint.
 */
export const ROLE_COOKIE = 'elbasni_role';

export type ShopRole = 'admin' | 'seller' | 'customer' | 'guest';

const THIRTY_DAYS = 60 * 60 * 24 * 30;

export function setRoleCookie(role: ShopRole) {
  document.cookie = `${ROLE_COOKIE}=${role}; path=/; max-age=${THIRTY_DAYS}; samesite=lax`;
}

export function clearRoleCookie() {
  document.cookie = `${ROLE_COOKIE}=; path=/; max-age=0; samesite=lax`;
}

export function hasRoleCookie(): boolean {
  return document.cookie
    .split(';')
    .some((part) => part.trim().startsWith(`${ROLE_COOKIE}=`));
}
