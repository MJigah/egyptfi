# Frontend backlog

Prioritised from the codebase audit (2026-11-26). Update status when you finish or discover something. Items marked **ask** need the user's OK first.

## P0: verify and fix first
- [x] **Toaster confirmed unmounted and fixed.** Only react-hot-toast was mounted, so shadcn `useToast` calls (dashboard, withdraw dialogs, yield-waitlist) rendered nowhere. `hooks/use-toast.ts` is now an adapter over sonner and sonner's `<Toaster>` is mounted in `app/layout.tsx` (alongside react-hot-toast until it is migrated). Needs a browser check.
- [x] Migrated all 15 `react-hot-toast` importers to `sonner` and removed the legacy `<Toaster>` from `app/layout.tsx`. The three `{ icon: "⚠️" }` toasts in `lib/wallet-auth-integration.ts` became `toast.warning`. Needs a browser check of the register, pay and wallet flows.
- [ ] Remove now-unused `react-hot-toast` from `package.json`/lockfile and delete legacy `components/ui/toaster.tsx`, `components/ui/toast.tsx`, `components/ui/use-toast.ts` (**ask**: dependency change and deletions). Eventually replace the `hooks/use-toast.ts` adapter with direct `sonner` imports.
- [ ] **Type-check debt:** `npx tsc --noEmit` reports 111 errors, all pre-existing (tests referencing missing modules/methods, `junk.tsx`, `lib/dashboard.ts`, `components/ui/chart.tsx`, `app/api/health/route.ts`, `app/invoice/[payment_ref]/page.tsx`, plus `app/dashboard/page.tsx:1725` and `components/invoice-content.tsx:319`). Jest: 13 of 21 suites fail for the same reason (missing `lib/wallet-crypto`, `lib/chipipay-auth`, absent `ChipiPayServiceImpl` methods). `next.config.mjs` currently hides build errors, so fix these before relying on `pnpm build` as a gate.
- [x] Added `app/error.tsx`, `app/not-found.tsx`, `app/dashboard/error.tsx`, and a skeleton `app/dashboard/loading.tsx`. Added `<MotionConfig reducedMotion="user">` in `components/providers.tsx`. Needs a browser check.
- [ ] `middleware.ts` logs full request headers including API keys. Flag to the user (backend-adjacent; **ask** before editing).
- [x] Removed `console.log` of merchant info and API keys from the dashboard auth check.
- [ ] **Auth bypass still present (ask):** `app/dashboard/page.tsx` has a mount effect ("Set default merchant data for development (bypassing auth)") that sets `isCheckingAuth(false)` and a placeholder wallet `0x1234…` before the real auth check completes. Remove it and verify the loading, expired-session and wallet-mismatch paths.

## Landing page rebuild from Figma (done 2026-11-26, needs browser QA)
- [x] `app/page.tsx` now composes `components/landing/*` (nav, hero with coin-drop, how-it-works, treasury, why, audience marquee, about, footer) from Figma node `1901:2584`. Shared motion kit added (`lib/motion.ts`, `components/motion/`). Global rebrand: gold replaced by ink tokens in `app/globals.css`; fonts moved to `next/font` (Manrope, Open Sans, Inter); ~30 hardcoded `#d4af37` swapped for `--primary`.
- [ ] **Visual QA in a browser** at 360/768/1280 in light and dark; compare to Figma. Not done: only compile/200/SSR-content checks were run. Dark mode is untested (tints and the ink section were designed light-only).
- [ ] **Image weight:** `public/landing/*.png` total 7.9 MB and `next.config.mjs` has `images.unoptimized: true`. Convert to WebP/AVIF or enable Next image optimization.
- [ ] **Art to confirm with design:** treasury image has "TRESURY" baked in (typo); hero coins show XRP and Tether logos (third-party marks; also off-message for a Starknet/USDC product); all raster art is filenamed "ChatGPT Image …" (check licensing).
- [ ] **Copy to confirm before launch:** "full KYC, AML/CFT, and sanctions compliance" (KYC verification is mocked in the backend) and the idle-fund/yield claims (Vesu calls are TODO in the contract). Used verbatim by decision. Also the audience rows repeat "Digital agencies" twice (design artifact).
- [ ] **Copy I changed:** footer line was "2026 Fieldwork. All right reserved" in Figma; now "2026 EgyptFi. All rights reserved".
- [ ] **Deviations from Figma:** nav also has Sign in / Dashboard (Clerk) and a mobile menu with Docs and Pricing; footer adds a Pricing link; treasury arrow is a working "Get started" button; muted text is darker than the Figma greys for 4.5:1 contrast; coins sit behind the nav.
- [ ] Footer items with no destination are plain text: Roadmap, Contact, Help centre, Privacy, Terms, Cookies. Legal pages are needed for a payments product.
- [ ] Orphaned by the rebuild (**ask** before deleting): `components/hero-section.tsx`, `features-section.tsx`, `pre-footer.tsx`, `rotating-title.tsx`. Old `components/navbar.tsx`/`footer.tsx` are still used by `/demo` and `/invoice/[payment_ref]`, so those pages keep the old chrome until migrated.
- [ ] Rebrand fallout to review: remaining raw `amber-*`/`yellow-*` classes (kyc, docs, demo, use-cases, PayPage, invoice-content, yield page) and the `chart-*` colours I derived; pages with `PrismBackground` (docs, pricing, demo, invoice) still render the gold-era prism shader.

## 3D elements (see `.claude/rules/3d-elements.md`)
- [x] Installed R3F 8.18.0, drei 9.122.0, rapier 1.5.0, three 0.172.0, @types/three (React 18 compatible). The lockfile was re-resolved more than expected (520 lines added, 68 removed): review the diff.
- [x] Footer wordmark EGYPTFI with cursor-repel springs and click/tap wobble: `components/landing/footer-wordmark.tsx`. SSR render verified (7 letters, accessible label); **interaction not yet checked in a browser**.
- [x] Hero rebuilt to match the reference: 2D Matter.js sticker wall using pre-rendered art (`components/landing/sticker-*.ts(x)`), visible heading/subtitle/button removed (an sr-only h1 remains). Type-check clean; **not visually verified** (disk full when taking screenshots). Touch: vertical swipes scroll the page, horizontal drags and taps interact. Reduced motion / save-data / <=2 cores: static composition, no physics.
- [x] Hero heading, subtitle and CTA restored over the sticker wall with Figma-exact font, colour and width (see `ui-motion.md`). Verified in headless Chrome at 1440 and 500 px (390 px cannot be rendered headless).
- [ ] Other landing sections still use Tailwind's default 1.5 line height; Figma uses `normal` (`leading-[normal]`). Also their greys are darker than Figma's for contrast. Align line heights if exact fidelity is wanted.
- [ ] Landing nav logo is now `public/landing/logo-egyptfi.png`, a transparent PNG derived from `public/egyptfi.jpeg`; ask design for the original vector/PNG logo.
- [ ] Decide whether to remove the unused R3F/drei/rapier/three packages (installed before the reference turned out to be 2D).
- [ ] R3F 8 JSX typing augmentation for `@types/react` 19 when the first scene is added.

## P1: dashboard rebuild (`app/dashboard/page.tsx`, 2661 lines, ~40 `useState`)
- [ ] Split into `_components/` tabs: Payments, Yields, Developer, Branding, Settings.
- [ ] Extract hooks: `useDashboardData`, `useProfileSave` (dedupe the repeated save handlers around lines ~860-1010), `useCreatePayment`, `useWithdraw`.
- [ ] Skeletons for stat cards and the payments table (wire the unused `loadingTransactions`).
- [ ] Animated stat count-ups, tab content transitions, staggered row entry.
- [ ] Mobile: scrollable tab bar (replace `grid-cols-5`), payments table becomes cards below `md`.
- [ ] `TxProgress` stepper for withdraw and create-payment flows; no double submit.
- [ ] Empty states for payments, yields and branding.
- [ ] Remove the large commented-out transaction fetch block (~lines 305-340).
- [ ] Stop reading `AuthManager` in `useState` initialisers (hydration).

## P2: foundations
- [ ] `lib/motion.ts` + `components/motion/` kit; `<MotionConfig reducedMotion="user">` in `components/providers.tsx`.
- [ ] Semantic tokens `success`, `warning`, `info` in `app/globals.css`; replace hardcoded `#d4af37` and `green-*`/`orange-*` in the dashboard.
- [ ] `next/font` for Lexend and Lato (replace the Google Fonts `<link>` in `app/layout.tsx`).
- [ ] `lib/api-client.ts` (typed wrapper over `AuthManager.makeAuthenticatedRequest`); migrate raw `fetch` calls.
- [ ] Type transactions and payments (replace `useState([])` and ~90 `any`).
- [ ] Reduce ~247 `console.*` calls in client code.

## P3: hygiene (**ask** before deleting)
- [ ] Delete `junk.tsx`, `junk.md`, `app/compare.tsx`, `app/api/payments/verify/route_temp.ts`, root `debug-*.js` and `test-*.js`.
- [ ] Rename `app/use-cases/[category]/pages.tsx` to `page.tsx` (currently not a valid route file; check it first).
- [ ] Dedupe `use-mobile` and `use-toast` (exist in `hooks/` and `components/ui/`); drop `styles/globals.css`.
- [ ] Drop unused `geist`; keep one of `tw-animate-css` / `tailwindcss-animate`.
- [ ] Replace `"latest"` pins (dialog, dropdown-menu, select, tabs, separator, slider).
- [ ] Reconcile `react ^18` with `@types/react ^19`.
- [ ] Unify duplicate services `WithdrawService.ts` / `withdrawalService.ts` (**ask**, service layer).
- [ ] Standardise component file naming when files are touched.

## P4: feature polish
- [ ] `app/dashboard/components/yield-view.tsx` renders hardcoded mock strategies; wire to real data.
- [ ] Payment-confirmation animation in `components/PayPage.tsx` and `components/invoice-content.tsx` (997 lines; split).
- [ ] Split `ApiKeysDisplay.tsx` (757), `signup-modal.tsx` (711), `signin-modal.tsx` (511), `app/kyc/page.tsx` (508).
- [ ] Reduced-motion pass for GSAP effects and the `ogl` prism background.
- [ ] Replace raw `<img>` with `next/image` in `app/kyc/page.tsx` and use-cases; improve alt text.
- [ ] Accessibility audit of dashboard icon buttons, table headers, theme toggle.
- [ ] Consider enabling system theme (`enableSystem`) in `components/providers.tsx` (**ask**).

## Out of scope here (flag, do not fix)
Backend/API and contracts: mocked KYC verification, stubbed Vesu calls in `contract/src/egyptfiv2.cairo`, `NEXT_PUBLIC_*` secrets, no CI, README endpoint mismatch (`/api/payment/initiate` vs `/api/payments/initiate`), secrets in git history (rotate).
