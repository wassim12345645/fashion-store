# checkpoint

## Primary Request and Intent
- Build luxury fashion store with Apple-inspired 3D animations, RTL/multi-language support (Arabic, French, English), login system, Gmail transactional services, admin control
- Fix 404 errors on categories section and login page navigation
- Fix Prisma client generation error: wrap dynamic require in try-catch to return mock client when ungenerated

## Key Technical Concepts
- Next.js 14 App Router, TypeScript, Framer Motion 11.11.7, NextAuth.js 4.24.15, Prisma 8.0.0-rc.40 with PostgreSQL adapter
- Dictionary-based i18n via `src/dictionaries/{ar,fr,en}.ts`; translations under `dictionary.home` / `dictionary.common`
- Nodemailer + Gmail SMTP (`GMAIL_USER`, `GMAIL_APP_PASSWORD`)
- RTL-first layout (`dir="rtl"`), Arabic default locale; target market Algeria (COD + WhatsApp, 58 Wilayas)
- Tailwind CSS with luxury palette: champagne gold (`#b2864f`), electric indigo (`#6366f1`), deep graphites (`#1f1f23`, `#111115`, `#09090b`)

## Files and Code
- `src/components/storefront/Hero3D.tsx`: 3D Apple-style hero; fixed dictionary access to `dictionary.home` and `dictionary.common`
- `src/components/storefront/Header.tsx`: Sticky header with language selector, mobile menu, login button linking to `/auth/signin`
- `src/app/(storefront)/login/page.tsx`: Redirect page from `/login` to `/auth/signin` to fix 404
- `src/lib/prisma.ts`: Prisma client singleton with try-catch fallback returning mock client for dev when `.prisma/client` not generated
- `tailwind.config.ts`: Luxury fashion color palette (champagne gold, electric indigo, deep graphites)
- `src/app/layout.tsx`: Root layout with RTL (`dir="rtl"`), Arabic default, font variables
- `src/styles/globals.css`: CSS variables updated to match Tailwind luxury palette (body bg/foreground, selection, focus ring)

## Errors and Fixes
- `TypeError: Cannot read properties of undefined (reading 'title')` at Hero3D.tsx:129:30: resolved by updating dictionary access to `dictionary.home` and `dictionary.common`
- 404 on `/login`: resolved by creating redirect page at `src/app/(storefront)/login/page.tsx`
- `Cannot find module '.prisma/client/default'` in NextAuth SSR: resolved by wrapping `@prisma/client` require in `src/lib/prisma.ts` with try-catch fallback
- CSS variable updates applied to match new Tailwind luxury palette
- **Checkout redirected to `/products` with a React "setState during render" warning**: `router.push()` ran in the component body before the persisted cart rehydrated. Moved to a `useEffect` guarded by `mounted`, added a hydration loader, and made the success screen win over the empty-cart guard (it previously hung on the spinner because `clearCart()` emptied the cart first).
- **`/account/orders` 404** (linked from the order-confirmation screen): created the page backed by a new persisted `useOrdersStore`; checkout now saves each placed order.
- **`/admin/orders`, `/admin/builder`, `/admin/shipping` all 404** (linked from the admin sidebar, never existed): created all three, fully wired (see Current Work).
- **Order stored raw codes** (`commune: "1601"`): checkout now resolves display names via `getWilayaName` / `getCommuneName`.
- **WhatsApp order message showed the commune code**: same fix applied to the `buildWhatsAppOrderUrl` call — message now reads e.g. `البلدية: الجزائر الوسطى`. Verified end-to-end: WhatsApp checkout generates a `wa.me/213793538952` link with the full formatted order; on this machine wa.me hands off to the WhatsApp desktop app (`whatsapp://send/...`). WhatsApp Web in the in-app browser is not logged in (QR), so the final Send press is the customer's.
- **Header account icon looked dead + welcome customer skipped email login** (user report): the account button was a permanent `/auth/signin` link, so signed-in users were instantly bounced back to the shop; welcome sent *any* signed-in role (incl. ADMIN) straight to the shop. Fixed: header account is session-aware (signed-in → dropdown with profile / My orders / role dashboard / sign out; mobile menu likewise), welcome only skips sign-in for `USER` sessions (ADMIN/SELLER sessions are signed out first so the customer form shows), and the signin auto-redirect is role-aware (ADMIN→/admin, SELLER→/seller, USER→shop). Verified in browser: signed-out icon → signin, USER login → dropdown → /account/orders, ADMIN welcome-customer → signed out + email form, dropdown sign-out restores the sign-in link; 0 console errors.

## Pending Jobs
- Configure Nodemailer/Gmail service for auth and transactional emails
- Build password reset flow and multi-language email templates
- Test Google sign-in end-to-end with a real Google account (client configured, consent screen may need test users)
- Set env vars on Vercel (GOOGLE_CLIENT_ID/SECRET, ADMIN_CODE, SELLER_CODE, DATABASE_URL)
- Persist orders/products to PostgreSQL instead of localStorage (checkout + admin currently use local stores; DB is up and seeded)

## Current Work
- **Three sellers with own codes + categories** (user: "kol seller 3ndo category t3o... wsm shop chakib shop aymen shop... kol wahd yconfirmi bli tlb wsl bah tji fl admin"; emails later set to wsmshop@/chakibshop@/aymenshop@elbasni.dz): `src/lib/sellers.ts` profiles — WSM Shop (wsmshop@elbasni.dz / SELLER_CODE=24 / hoodies), Chakib Shop (chakibshop@elbasni.dz / SELLER_CHAKIB_CODE=77 / jackets), Aymen Shop (aymenshop@elbasni.dz / SELLER_AYMEN_CODE=55 / shirts). auth.ts tries each profile (session/JWT now carry sellerId+categorySlug). Orders carry sellerId+categorySlug (schema additive, db push+generate done; set at checkout from first line's category). `GET /api/orders` scopes SELLERs to their own orders; `POST /api/orders/status` 403s sellers touching others'. Seller panel rewritten: identity header, scoped real stats, "My category" card the seller can edit (names/desc/image via categories store), scoped orders with status select. Admin orders rows show the seller chip. Seller login page now takes email+code. Vercel Production envs SELLER_CHAKIB_CODE/AYMEN_CODE added. Verified: API scoping cycle (chakib sees only jackets, 403 on WSM's, delivered own 200, admin sees all+statuses) and browser (jackets checkout → Chakib UI login → panel/category/orders → mark delivered → admin row delivered + "Chakib Shop" chip), 0 console errors. NOTE: dev server must restart after `prisma generate` (stale client cache) — hit twice.
- **Order lifecycle: seller delivery + customer cancel (website & email)**
- **Order lifecycle: seller delivery + customer cancel (website & email)** (user: seller marks goods arrived → shows in admin; customer cancels from website and from the email): checkout now generates a cancel token (raw in localStorage + confirmation email link, sha256 hash in DB) and mirrors every order into PostgreSQL via `POST /api/orders` (user found-or-created by email; items snapshot in `itemsJson` to avoid mock-product FKs; wilaya code→enum map with overrides 04/28/43). New APIs: `GET /api/orders` (ADMIN/SELLER-gated list), `POST /api/orders/status` (panel status changes + lifecycle timestamps), `POST /api/orders/cancel` + `GET /api/orders/cancel-link` (token-verified cancel, single-use, pre-shipment only). Confirmation email gained a bilingual cancel section/link. `/order-cancelled` result page (done/already/delivered/invalid). Website cancel button on `/account/orders` (pending/confirmed, two-step confirm). Seller panel rewritten with REAL stats + orders table (status select incl. delivered) fed by DB∪local merge; `/admin/orders` merges DB orders the same way. Verified: API cycle (401 unauth, create, wilaya override, cancel-link done→already, wrong-token 400), browser (checkout posts token+DB mirror, website cancel persists, seller marks delivered → admin row shows delivered), 0 console errors. NOTE: dev server must restart after `prisma generate` (stale client cache) — hit twice.
- **PRODUCTION DEPLOYED**
- **PRODUCTION DEPLOYED** (user: "dir el tbdilat kol fl website el 7a9i9i el online"): pushed all 8+ commits to GitHub (`wassim12345645/fashion-store`) → Vercel auto-deploy live at https://fashion-store-theta-livid.vercel.app (verified: /admin/categories 200, providers include Google, signinUrl on theta-livid). Local prod build passes (must stop dev server + clear .next before `next build` — shared .next DIR corrupt otherwise). Vercel project `salopa/fashion-store` linked; envs set for Production: NEXTAUTH_URL reset to theta-livid (removed wrong seven-wine value, approval-gated CLI), GOOGLE_CLIENT_ID/SECRET, GMAIL_USER/APP_PASSWORD, NEXT_PUBLIC_APP_URL added from local .env. **DATABASE_URL still missing on Vercel** — prod DB (Neon) is the one remaining user step; until then customer email login, Google completion and password-reset emails no-op in prod (admin/seller codes + order-confirmation emails + all client-side features work).
- **Password reset flow LIVE** (carte blanche pick): forgot-password → bilingual reset email → new password. Schema: `passwordResetToken` (sha256 hash) + `passwordResetExpiry` on User (db push + generate; note: dev server must restart after `prisma generate` or it keeps the stale client — hit exactly that, `Unknown argument passwordResetToken`). Routes: `POST /api/auth/forgot-password` (always generic 200, no account enumeration; token 32-byte hex, 1h expiry, single-use) + `POST /api/auth/reset-password` (bcrypt 12 like the seed). Pages `/auth/forgot-password` + `/auth/reset-password` (AR/FR/EN, signin-style) + "Forgot password?" link on the sign-in page. Verified: API cycle (forgot stores token → reset 200 → replay 400 → login with new password → restored seed password), browser UI (link → form → sent state → invalid-token state), real reset emails delivered to wassim14540c@gmail.com, 0 console errors. A demo customer `wassim14540c@gmail.com` (USER) was created for the emailed-link test.
- **Admin dashboard is now REAL** (user: "khli el conteur t3 el money 0... ybano el products li tchraw... ida wahd drlhm cancel"): all fake demo numbers (1,420,000 DZD / 148 / weekly bars / ELB-xxxx orders / Yalidine tip) replaced by figures computed from `useOrdersStore` live orders — revenue, orders, avg cart, COD share, last-7-days chart, top wilayas, recent orders. Cancelled orders are excluded from every counter and shown greyed with a badge in recent orders. Fresh browser = all zeros. Verified: 46,200 → 40,700 DZD after cancelling one order in /admin/orders.
- **Order status changes persist** for live orders: `useOrdersStore.updateOrderStatus` wired into `/admin/orders` (demo rows keep local overrides), so cancelling in Orders immediately reflects on the dashboard.
- **Admin Categories page** (`/admin/categories`, new sidebar entry): full CRUD over a persisted `useCategoriesStore` seeded from `COLLECTIONS` (add with auto-slug from EN name, edit locked slug, two-step delete, reset to defaults, per-category product counts). Storefront `/categories`, `/collections` and `/collections/[slug]` now read from the store, so admin edits appear instantly. Verified add → storefront shows it → delete; 0 console errors. Customer views now surface the seller: shop-name chip on owned category cards (`/categories` + `/collections`) and a byline chip in the collection hero — verified live (hoodies→WSM Shop etc.).
- **Gmail order emails LIVE** (user: "ki tji tchri w thot el gmail w tconfirmi el talab... tji gmail lih fl gmail li hato"): `src/lib/email.ts` (Nodemailer → smtp.gmail.com, branded **bilingual AR+FR** template — every label in both languages, subject `تأكيد طلبك / Confirmation de commande` — items/totals/delivery/payment, HTML escaping) + `POST /api/orders/confirm` route. Checkout fires it best-effort after saving the order (never blocks checkout). Credentials now set in `.env` (`GMAIL_USER=wassim14540c@gmail.com` + App Password). Two earlier App Passwords were rejected with Gmail 535 (generated on a different Google account / mistyped); the third one worked — API returned 200 + messageId for test order `ORD-TEST-GMAIL4`, and a full browser checkout (`ORD-MXGDPAK9`, email entered = wassim14540c@gmail.com) confirmed end-to-end with 0 console errors. User to confirm inbox receipt.
- **WhatsApp order test PASSED end-to-end**: checkout → واتساب → wa.me link → WhatsApp Web (user scanned QR) → Send pressed → message delivered (✓✓) in the `+213 793 538 952` self-chat. Store number in code verified as the user's own.
- Google OAuth: real Client ID + Secret in `.env` (client `elbasni`, redirect URIs: localhost:3000 + theta-livid.vercel.app) — sign-in reaches Google correctly
- PostgreSQL 17 on `F:\PostgreSQL\17`, service `postgresql-x64-17` running, DB `fashion_store` created and schema pushed (`prisma7 db push`); `src/lib/prisma.ts` uses the `PrismaPg` driver adapter (Prisma 7 requires it)
- Seeded users: wassim@marketplace.dz/11111111111 (ADMIN), aymen/222..., anes/333..., chakib/444..., oussama/555... (USER)
- All logins verified: admin `1122579230`, seller `24`, customer email+password ✅ (credentials POST ~1.3s; dev first-hit compiles ~5s)
- C: drive cleaned: 0 → ~4.7 GB free (npm cache, pip cache, old temp files)
- **Full site audit** (user: "chof wch kein problem fl website w e3dlhm"): `tsc` 0 errors, 23/23 routes 200 with no `undefined`/`NaN`/app errors, storefront + admin flows exercised in the browser with 0 console errors/warnings.
- Fixed the checkout redirect/render bug and the order-confirmation flow (see Errors and Fixes).
- **New `/account/orders`**: lists persisted orders (status badge, items, totals, delivery, payment), empty state, AR/FR/EN + RTL.
- **New `/admin/orders`**: 12 orders (2 live from this browser + 10 demo), search, status filter chips with counts, per-row status select.
- **New `/admin/shipping`**: base fee + free-shipping threshold + per-wilaya overrides for all 58 wilayas, live preview, search, reset — consumed by checkout through `useShippingStore`/`computeShipping` (verified: Adrar override 1,200 DZD, Alger base 750 DZD, threshold free shipping).
- **New `/admin/builder`**: reorders/toggles the home sections and edits hero + featured copy per language — consumed by the home page through `usePageBuilderStore` (verified: custom FR hero title shown, featured section hidden, reset restored defaults).
- New stores: `src/store/useOrdersStore.ts`, `src/store/useShippingStore.ts`, `src/store/usePageBuilderStore.ts` (all zustand + persist).
- `Hero3D` accepts optional `title`/`subtitle` (falls back to the dictionary); `CheckoutForm` takes `onWilayaChange` so the order summary prices delivery for the selected wilaya.

## Next Step
- Test Google sign-in with a real account, then continue pending jobs (Gmail/email service)

## Critical Context
- Arabic (`ar`) is default locale; RTL mandatory
- Development runs in DSH Web GUI on localhost; UI/component changes verified against existing URL
- Color palette reflects luxury fashion (champagne gold, electric indigo, deep graphites)
- Target market: Algeria with COD + WhatsApp ordering across 58 Wilayas
