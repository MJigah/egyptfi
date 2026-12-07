# Dashboard rebuild: plan and todos

Written 2026-12-07 from the backlog and the work done so far. It replaces the old "P1: dashboard rebuild" bullet list in `BACKLOG.md` as the place to track dashboard work. `BACKLOG.md` still holds everything that is not dashboard work.

## Design source

- **Figma file:** [NAXUS - EGYPFI](https://www.figma.com/design/RNkcGA6sPVg7pyWDpDIZmV/NAXUS---EGYPFI?node-id=1461-4460&t=qzc6tvOTGanfsrg9-0) (file key `RNkcGA6sPVg7pyWDpDIZmV`, node `1461:4460`, the dashboard frame Phase 1 was built from).
- Fetch designs with `get_design_context` using that file key and a node id (convert `-` to `:` in the URL, so `1461-4460` becomes `1461:4460`). Load the `figma-design-to-code` skill first.
- **Offline snapshot:** `docs/figma/` holds the frame tree (`frames-1461-4460.xml`), the two captured screenshots and the design facts. Read it before calling Figma; the README lists which frames are still **not captured**.
- **Confirmed 2026-12-07:** node `1461:4460` ("MARCHANT DASH BOARD") holds every screen except Settings. **There is no Settings or Branding frame in the file**, so Phase 5 has no design to follow; it needs a design or a decision to reuse existing patterns. Frames (desktop 1440 wide, mobile 390 wide):

  | Screen | Desktop | Mobile |
  |---|---|---|
  | Overview | `1451:3299` | `1965:1706` |
  | Payment (list) | `1454:3597` | `1990:1874` |
  | Create payment | `1491:979`, `1519:1028` | `1992:2209`, `1992:2373` |
  | Payment details | `1547:1484`, `1547:1571` | `1992:1992` |
  | Settlement | `1454:3748` | `1992:2467` |
  | Settlement details | `1455:3887` | `1992:2555` |
  | Treasury | `1456:4044` | `1992:2639`, `1992:2831` |
  | Select treasury | `1457:4186`, `1457:4285` | `1992:2727`, `1992:2792` (named "PRODUCT LIST") |
  | Integration | `1460:4389` | none found |
  | Verification | `1472:836`, `1477:1149`, `1477:1335` | `1992:2927` |
  | Nav bar | `1453:3555` (264 wide), `1453:3556` (132 wide, collapsed) | `2248:2258` |
- Where Figma and the old screen disagree, Figma wins; note the departure in the phase report (`design-principles.md`).

Status legend: `[x]` done, `[ ]` to do, **(ask)** needs your OK before I start, **(backend)** outside the frontend scope in `CLAUDE.md`, **(browser)** can only be confirmed in a real browser.

---

## 1. Where things stand

### Done
- **Shell and Overview (Phase 1, 2026-12-05).** `app/dashboard/layout.tsx`, sidebar, top bar, mobile menu, session gate and the Overview page, from Figma node `1461:4460`. The old auth-bypass effect is gone from the new page.
- **App-wide session.** `components/session/` (`SessionProvider`, `AuthGate`) is mounted in `app/layout.tsx`. `/dashboard` and `/kyc` are gated. A stale Clerk session is ended silently outside `/login`, `/signup` and `/sso-callback`. One shared `signOut`.
- **Email sign-in flow.** Six-box code field now has an ink border (`border-primary`), including the focused box. The wallet page and the sign-in modal read responses with `readJson` (`lib/api-client.ts`), so an empty 500 shows "We couldn't sign you in right now" and not "Unexpected end of JSON input".
- **Login route.** `pool.connect()` moved inside the `try` in `app/api/merchants/login/route.ts`, so a database failure returns JSON.
- **Local database.** `egyptfi` was created from `database/egyptfi_db.sql` (schema only) plus `add_btc_preference.sql`, `add_clerk_user_id.sql` and `add_kyc_fields.sql`. It is **currently empty** (cleared on request), so login answers "No merchant found" until a merchant is registered or data is loaded.
- **Landing page, toasts, error boundaries, motion provider** (see `BACKLOG.md`).

### Where each nav item goes (updated 2026-12-07)
Every item opens a real route. Treasury and Notification are still honest "not available yet" states. The old screen (`/dashboard/legacy`) is linked from one place only, "Withdraw on the old dashboard" on Settings, because withdrawal has no home in the new design. **Do not delete `legacy/` until it does.**

**Access (2026-12-07, your decision):** signing in with the merchant's verified email is enough for the new screens, including their non-money actions (create a payment link, rotate API keys, edit settings). `/dashboard/legacy`, where withdrawals live, still needs the merchant wallet, and so do sign-ins without that email. Logic and tests: `lib/dashboard-access.ts`. This is a screen-level rule; the API still authenticates with the public key.

---

## 2. Rules every phase follows

Taken from `CLAUDE.md` and `.claude/rules/*`. They are the definition of done, not suggestions.

1. **Design step first** (`design-principles.md`): find the nearest existing component, fetch the Figma frame for the phase with `get_design_context`, state which principle drove each choice, and note any deviation from Figma.
2. **Plan before coding** (states, motion, a11y, mobile layout, data source, types). Present it, then build.
3. **Four states on every async view:** skeleton that matches the layout, empty state with one action, error with plain language and a retry, success that is visible (toast, check or inline change).
4. **Motion** only through `lib/motion.ts` and `components/motion/`. Transform and opacity only. Reduced motion respected. No looping or decorative motion on payment, withdraw or KYC screens. Money actions use `TxProgress` (sign, submit, confirming, done) and disable the trigger while pending.
5. **Tokens, not literals.** No hex colours or raw palette classes. Status colours come from `success`, `warning`, `info`, `destructive` tokens.
6. **Small files.** Components stay under about 300 lines. No growth of the legacy file. Route-private code lives in `app/dashboard/<route>/_components` and `_hooks`, or `app/dashboard/_components` if shared by two or more routes.
7. **Data:** hooks return `{ data, isLoading, error, refetch }`, call APIs through `AuthManager.makeAuthenticatedRequest` and read bodies with `readJson`. Type every response. No new `any`. Never read `AuthManager` or `localStorage` during render.
8. **Hygiene in touched files:** no `console.*`, no dead or commented-out code, one toast system (sonner).
9. **Tests:** Jest for pure logic in `lib/` and hooks that can be tested without a browser. There are no component tests in the repo yet, so UI is verified manually and the report says how.
10. **Verify** at 360, 768 and 1280 px, light and dark, keyboard only, reduced motion on and off. If a browser is not available, say so in the report.
11. **Commits:** one concern per commit, conventional style (`feat(dashboard): ...`). Authored solely by you; no `Co-Authored-By` and no "Generated with" trailers (your global `CLAUDE.md` overrides the tool default). Topic branch, PR into `master`. Nothing is committed unless you ask.
12. **Report** at the end of every phase: what changed, how it was verified, what was not verified, and the design checklist from `design-principles.md`.

---

## 3. Phase 0: unblockers (before Phase 2)

Phase 1 and the session work were checked by compile and server render only. Building more on top of unverified screens compounds risk, so this comes first.

### 0.1 Browser verification (browser)
- [ ] Overview at 360, 768, 1280 px in light and dark; sidebar collapse; mobile menu.
- [ ] Gate states: signed out, expired merchant key, wallet disconnected, wrong wallet, server error with retry.
- [ ] Sign-in by email: code step (ink border, focus, wrong-code shake, resend timer), "You're set" screen, then `/login/wallet`, then `/dashboard`.
- [ ] Sign out from the landing menu and from the dashboard: merchant session, wallet and Clerk session all cleared.
- [ ] Stale Clerk session with no merchant session clears itself and the landing nav shows "Sign in".
- [ ] Wallet-only login with no Clerk session still works.

### 0.2 Auth and login decisions (backend, **ask**)
- [x] **Email login is now authenticated.** `POST /api/merchants/login` reads the Clerk session on the server (`auth()`); the body's `clerk_user_id` is ignored (the modal was sending the sign-in attempt id, not the user id, so it is no longer sent). A merchant is linked to a Clerk user on first login only when the user owns the merchant's email as a **verified** address; afterwards only that Clerk user gets in. Logic and tests: `lib/merchant-login.ts`, `lib/__tests__/merchant-login.test.ts`. Checked live: no session gives 401.
- [x] **Wallet login now requires a signature (2026-12-07).** `POST /api/merchants/login/challenge` issues a single-use, 5-minute message (table `wallet_login_challenges`, migration `database/add_wallet_login_challenges.sql`, applied locally; at most 5 open challenges per wallet). The wallet signs it (`account.signMessage`, SNIP-12 typed data bound to the wallet, nonce, expiry and `STARKNET_CHAIN_ID`, default `SN_SEPOLIA`). `POST /api/merchants/login` with `walletAddress` claims the challenge first (used up even on a wrong signature), rebuilds the message from its own record, and verifies the signature through the account contract with `STARKNET_RPC_URL` before any merchant is looked up. A wallet address alone now returns 400. Padded and unpadded addresses match. Tests: `lib/__tests__/wallet-login.test.ts` (including a real sign and verify of the typed data) and `wallet-login-route.test.ts` (valid, wrong signature, replay, expired, foreign nonce, wrong wallet, 503). **Not tested with a real wallet:** a genuine signature needs a deployed testnet account; the live check only covered the refusal paths. Undeployed accounts cannot be verified and get the "make sure your account is deployed" message. The migration must be run on every other database before deploying.
- [x] **Identifier mismatch.** The route accepts `email` or `walletAddress`; the wallet page already sends `walletAddress`, so no page change was needed.
- [ ] **Email sign-up cannot create a merchant.** Partly addressed: an existing merchant is linked to a Clerk user on first email login. A brand-new email sign-up still has no merchant to link to. Either add a registration route for Clerk users, or keep wallet registration as the only way to create one and say so in the UI.
- [x] The login route returns `created_at`.
- [x] `details` is no longer returned to the browser (it carried raw database error text); the reason is logged server-side as a message only. The old `console.log('DATABASE', data)` that printed the email is gone, and so is the secrets check the route never used.
- [x] Local database: reloaded the two dump merchants, their 4 `api_keys` rows and 20 invoices next to the existing "Local Dev Merchant" (3 merchants, all verified, each with a test and a live key). Activity logs and the empty `transactions` table were skipped. Secret keys from the dump are now in the local database.

### 0.3 Build and lint gates (**ask** where noted)
- [ ] `pnpm build` fails on pre-existing missing modules (`lib/metrics`, `lib/health-checks`) and `next.config.mjs` hides type errors. About 111 `tsc` errors exist, none in files written for the dashboard. Fix or quarantine them so build can be a gate.
- [ ] 13 of 21 Jest suites fail for the same reason (`lib/wallet-crypto`, `lib/chipipay-auth`, missing `ChipiPayServiceImpl` methods).
- [ ] No ESLint config exists; `pnpm lint` cannot run. Add one (**ask**, dependency or config change).
- [ ] `middleware.ts` logs all request headers including API keys (**ask**, backend-adjacent).
- [x] `AuthManager.makeAuthenticatedRequest` no longer logs the merchant's API keys (or anything else); the commented-out wallet header line is gone too.
- [x] `AuthManager.isAuthenticated` returns `false` only when the key is rejected (401, `success: false`, or nothing stored) and rejects on a network failure or 5xx, so the session gate shows its error state with Retry instead of "session expired". Covered by `lib/__tests__/auth-utils.test.ts`.

### 0.4 Shared groundwork that several phases need
Build these once, here, so phases do not each invent their own.
- [x] `lib/api-client.ts`: typed `apiRequest<T>()` over `AuthManager.makeAuthenticatedRequest` returning `{ data } | { error }`, never throwing, using `readJson` (tests in `lib/__tests__/api-client.test.ts`). Still to do: migrate the three hooks that still call a bare `response.json()` (`usePaymentInitiate`, `useMerchantStatus`, `useAccountDeployment`) when each is first touched.
- [ ] Shared money formatting is in `lib/format.ts`; payment status mapping in `lib/payment-status.ts`. Extend, do not duplicate.
- [ ] `components/motion/` has `animated-number`, `fade-in`, `stagger`, `float`, `marquee`, `tilt`. `TxProgress` now exists (`components/motion/tx-progress.tsx`: sign, submit, confirming, done, plus a failed state; icon, label and text status per step, no looping motion). `Presence` is still not built; add it only if a phase needs it.
- [x] Semantic tokens `success`, `warning`, `info` (and `success-soft`) already exist in `app/globals.css` for both themes. Check for a `-soft` variant of each before adding a new token.
- [x] `components/data-table.tsx`: table at `md` and up, stacked rows below, with skeleton, empty, error-with-retry and staggered rows. `RecentPayments` is not migrated to it yet (separate refactor commit). The Phase 2 payments list is its first user, then Settlement history.
- [x] `components/confirm-dialog.tsx` for irreversible actions (verb-labelled primary action, `isPending` blocks double submit and closing, focus trap and restore and Escape come from Radix AlertDialog).

---

## 4. Phase 2: Payment flow  (nav: Payment)

**Goal:** replace the Payments tab of the old screen (legacy lines about 1004 to 1668) with real routes.

**Figma:** frame ids are in the table under "Design source". Read on 2026-12-07: the payment list (`1454:3597`) and the first create-payment frame (`1491:979`). **Not yet read** because the Figma MCP Starter-plan call limit was hit: create payment `1519:1028` (probably the success or link state), payment details `1547:1484` and `1547:1571`, and the mobile frames. Re-run `get_design_context` on those when the limit resets; do not build the details page or the create-success state from guesses.

**What the design says (it wins over the old screen):**
- **List:** search field ("Search payment, Network, Price"), a Filter button, a "Create Payment" primary button, then a five-column table: Payment (title plus reference), Amount, Asset Network ("USDC · Ethereum"), Status pill, Created. There are no filter tabs in the frame, so status filtering goes behind the Filter button.
- **Create:** four fields only: Amount (with a `$` prefix and the hint "Customer pays the USDC equivalent at checkout."), Description (optional), Your reference (optional), Link expire after (select, default "24 hours"), plus Cancel and Create Payment. **No currency selector and no customer-email field**, so the old screen's NGN, EUR, GBP, GHS, KES list and customer email are dropped unless you say otherwise.
- The whole create form sits at `opacity-60` in the frame. That looks like a design placeholder state, and dimmed text would fail contrast, so it is not copied.
- Status pill text colours in Figma (`#d97706` etc.) are lighter than our tokens; the existing `StatusPill` tokens are kept for contrast (4.5:1).

**Backend constraints found (affect the form):**
- `/api/payments/initiate` **hardcodes a 24-hour expiry** (`expiresAt` is computed, not read from the body and not stored in the invoice row). The "Link expire after" select cannot do anything until the route accepts and stores an expiry **(backend, ask)**. Until then it ships read-only as "24 hours", or is left out.
- The request schema requires `email` (any non-empty string) and `payment_ref` (generated server-side when shorter than 5 characters). With no email field in the design, the form would send the merchant's own business email; confirm that is the intent.
- `/api/merchants/invoices` GET returns every invoice with no pagination, so filtering, search and "load more" happen client-side for now.

**Findings from reading `/api/payments/initiate` (code read, not run) that shape the form:**
- **The server creates the on-chain payment itself** (`invokeContractFunction("create_payment")`). The browser signs nothing. The old PIN dialog is vestigial: the client-side contract call is commented out and `plainPin` is never used. So the create flow has **no PIN and no wallet prompt**, and `TxProgress` (sign, submit, confirming, done) does not fit it. Create uses a pending button and a success state; `TxProgress` waits for Settlement and Treasury (Phase 3).
- **The route adds a 0.5% fee on top of the entered amount** and stores the total as the invoice amount (`total_amount = amount + 0.5%`; the code comment says 1.08%). The form must show the amount and the total before creating. Who bears the fee needs your confirmation before the wording is final.
- **Description and reference are Starknet short strings: at most 31 ASCII characters** (`shortString.encodeShortString`). The Figma placeholder "e.g. Homepage redesign - final milestone" is 40 characters and would make the route throw. The invoice row is inserted *before* that call, so a failure leaves an orphan "pending" invoice with no transaction **(backend)**. The client schema enforces 31 ASCII characters until the route stops using short strings.
- **A reference shorter than 5 characters is silently replaced** with a generated one. The client schema accepts empty (generated) or 5 to 31 characters of `A-Za-z0-9_-`.
- **The response already contains the QR code** as a data URL (`qr_code`), plus `authorization_url`, `expires_at` and `tx_hash`. The create-success state needs no client QR library. The details page generates one from the payment link only if the invoices GET does not return it (check when building 2d).
- `hooks/usePaymentInitiate.ts` posts to `/api/payment/initiate` (singular), which does not exist. Not reused; the new hook calls `/api/payments/initiate` through `apiRequest`.

### Phase 2 plan (presented 2026-12-07, for approval)
Slices, each its own commit group, in this order:
1. **2a Foundations.** Move `use-invoices.ts` onto `apiRequest` (it serves Overview and Payments). `lib/payment-filters.ts` (status filter, search over reference, description, amount and network, sort newest first) and `lib/payment-schema.ts` (zod form schema), both with Jest tests. `use-create-payment.ts` over `apiRequest`.
2. **2b List** at `/dashboard/payments`: `page.tsx` composes `payments-toolbar` (search, Filter popover, Create Payment) and the existing `DataTable`. Filter and search live in the URL (`?status=&q=`) so refresh and Back keep them. Rows are not clickable until 2d (no link to a page that does not exist).
3. **2c Create** at `/dashboard/payments/new`: `create-payment-form` and `create-payment-success`.
4. **2d Details** at `/dashboard/payments/[ref]`: **blocked** until Figma frames `1547:1484` and `1547:1571` can be read.
5. Nav swap (`nav-items.ts` Payment href, `recent-payments.tsx` "View all" and "Create your first payment" links) lands with 2b and 2c.

**States.** List: skeleton rows (exists in `DataTable`), empty with "Create your first payment", a different empty for "no matches for this filter" with Clear filters, error with Try again, success is the rows. Create: field errors inline, a pending button, an error banner that keeps the form values, and a success panel. Segment gets real `loading.tsx` and `error.tsx`.

**Create success** (replaces the form): animated check (scale and opacity, once), the amount and what the customer pays, the payment link with a copy button and a `sonner` toast, the QR code, "Create another" and "View payment" (to 2d once it exists; until then "Back to payments").

**Motion.** Row stagger and the success check only, both from `lib/motion.ts` and `DataTable`. Nothing loops on the create path. Reduced motion keeps opacity only.

**Accessibility.** Real `<label>`s in the notched-border position (always visible, never placeholder-only), hint and errors tied with `aria-describedby`, `aria-invalid`, first invalid field focused. Status is icon plus text via `StatusPill`. Filter popover is a Radix popover with keyboard and Escape. 44px targets.

**Layout.** 1280: sidebar, toolbar in one row, five-column table. 768: table keeps all columns but tightens; toolbar wraps. 360: toolbar stacks (search full width, Filter and Create below), table becomes stacked rows, create fields go to one column and the buttons stack with Create on top. The mobile frames `1990:1874`, `1992:2209` and `1992:2373` are unread, so the 360 layout is inferred from the existing mobile patterns until they can be checked.

**Design decisions and departures from Figma.**
- Followed the Overview "Recent payments" table and `DataTable` for consistency.
- Dropped the `opacity-60` on the create form (contrast) and kept token colours for the status pills (contrast).
- Dropped currency and customer email (not in the design). Currency is USD.
- Expiry shows as read-only text "Link expires after 24 hours", because the route cannot take a value.
- The fee line is added, which Figma does not show, because the user must see what the customer pays.

**Types and data.** One `DashboardInvoice` type (already zod-parsed in `use-invoices.ts`). Delete the wrong `Invoice` type in `services/invoiceService.ts` (`payment_ref`, `local_amount`, `created_at`) once nothing imports it; the old dashboard still does, so it goes in Phase 5 with `legacy/`.

**Tests.** Jest for filters, search, sort, the schema (amount, 31-character limit, non-ASCII, reference rules) and `useCreatePayment`'s result mapping. UI is checked in the browser (the report says how, or that I could not).

### Phase 2 status (2026-12-07)
**Built:** 2a foundations, 2b list, 2c create, 2d details. Nav, the Overview links and the top-bar search now point at the real routes.
**Checked:** `tsc` clean for every new file; 108 Jest tests pass (filters, schema, fee math, response parsing, explorer links, `apiRequest`, login decision). The list, filter popover, no-match state, create form (errors, fee line, 360 px), success panel and details page were looked at in headless Chrome at 1280 and 360 px, light and dark, through a throwaway page that was deleted afterwards. The real `/dashboard/*` pages stop at "Connect your wallet" without a wallet, so the shell plus screens together have not been seen.
**Not checked:**
- **A real create.** Submitting calls `/api/payments/initiate`, which submits an on-chain `create_payment` from the merchant's stored key. I did not trigger that. Please create one yourself against testnet and tell me what happens, including the 31-character and orphan-invoice cases.
- 768 px, keyboard-only and reduced-motion passes; the Figma mobile frames and the details frames (still unreadable, call limit), so the details page follows existing patterns, not the design. It shows only what the invoices API returns: no payer address and no paid time exist in the response, and `txHash` is absent from the local data.
- `Presence`, `Overview` migration to `DataTable` and a Settled/Failed filter result (all 20 seeded invoices are "pending").
**Departures from Figma (listed so you can veto):** control height 56 px (64 px from md) instead of 76 to 80; placeholder "Search payments" (the longer text was cut off at 360 px); `$` currency only and no expiry control; status pill colours stay on tokens.
**Kept for later (backend):** invoices GET returns `hostedUrl` from `secondary_endpoint` (the webhook), not the payment link; the link is built from the page origin instead.

### Routes
- [x] `app/dashboard/payments/page.tsx`: payment list.
- [x] `app/dashboard/payments/new/page.tsx`: create a payment link.
- [x] `app/dashboard/payments/[ref]/page.tsx`: payment details (built without the Figma frames).
- [x] `loading.tsx` and `error.tsx` for the segment (not `null`).
- [x] Swapped `nav-items.ts`, `recent-payments.tsx`, `overview.tsx` and `payment-search.tsx` to the real routes.

### Payment list
- [ ] Filters (all, confirmed, pending, failed), search by reference or amount, date range if the data supports it.
- [x] Table at `md` and up; stacked cards below; rows link to details.
- [x] Staggered row entry (50 ms, capped at 8) and status pill text. Count-up totals skipped: the design shows none.
- [x] States: skeleton rows, empty with the primary action, no-match with Clear filters, error with retry, success.
- [ ] Pagination or "load more" if the API supports it (check `/api/merchants/invoices` and `/api/merchants/transactions`).

### Create payment
- [x] react-hook-form plus zod: amount, description, reference (the Figma fields). Currency, customer email and expiry control are out (see the plan above).
- [x] Inline validation on blur, first invalid field focused by react-hook-form, input preserved after an error.
- [x] Submit through `/api/payments/initiate` (the only create route used); button disabled while pending and a second call is ignored. Not run against the chain.
- [ ] Success: animated check, the payment link with a copy button, the QR code from the route's `qr_code` response field (no client QR library needed here), and "View payment".
- [x] Amount, fee, total and payout wallet shown on the form before creating.
- [ ] BTC preference (`/api/merchants/update-btc-preference`, `preferred_btc_flow` l1 or l2) belongs to Settings (Phase 5), not here, unless Figma puts it here.

### Payment details
- [ ] Status timeline (created, paid, confirming, confirmed, settled), amounts in merchant currency and token, payer address truncated with copy, transaction hash with explorer link, created and paid times.
- [ ] Actions that exist today only: copy link, resend or cancel only if the API supports it. Do not add actions the backend cannot perform.

### Hooks and types
- [x] `use-invoices.ts` (list), `payments/_hooks/use-payment-filters.ts`, `use-create-payment.ts` (no `TxProgress`: the server signs). Single payment is found in the list, there is no per-payment endpoint.
- [ ] Fix the invoice shape mismatch: `services/invoiceService.ts` declares `payment_ref`, `local_amount`, `created_at`, but `/api/merchants/invoices` returns `ref`, `amount`, `date`. Define one `Invoice` type that matches the real response (the new `use-invoices.ts` already does) and delete the wrong one.
- [ ] Replace `useState([])` and the roughly 90 `any` in the old payments code by typing as you move it.

### Tests
- [x] Jest for filter helpers, status mapping, the zod schema, fee math and response parsing.

### Exit criteria
- [x] The Payments tab is no longer reachable from the nav; nothing in Phase 2 imports from `legacy/`.
- [ ] Create, list and open a payment end to end against the local database.
- [ ] Definition of done in section 2.

---

## 5. Phase 3: Settlement and Treasury  (nav: Settlement, Treasury)

**Goal:** real Settlement and Treasury screens. These are money-moving screens: no decorative motion, explicit confirmations, `TxProgress` everywhere.

### Phase 3 to 6 status (2026-12-07)
**Not started, and why.** I stopped after Phase 2 on purpose rather than rebuild these blind:
- **Figma call limit.** Starter-plan limit hit on 2026-12-07; every retry failed. Settlement, Treasury, Integration and Verification frames are unread, and **Settings and Branding have no frame at all**. These screens were specified to follow Figma.
- **Settlement withdraw, Treasury, API keys** move money or handle secrets. I cannot connect a wallet in headless Chrome, so a rewrite could not be exercised end to end. The old screens stay behind the legacy links until it can be.
- **Needs your approval first (from this plan):** unifying `WithdrawService.ts` and `withdrawalService.ts`; the shared PIN component (you confirmed the PIN boxes are in scope); deleting `app/dashboard/legacy/`; removing `react-hot-toast` and the R3F set.
- **Phase 6 needs backend first:** no reporting or notifications endpoint exists. Analytics and Notifications stay as honest empty states.
**Ready when the limit resets or you export frames:** Settlement (read-only balance, pending and history on `DataTable` first, withdraw second), Integration, Verification, then Branding and Settings once a design exists.

### Integration status (2026-12-07)
**Built from the exported frame** (`docs/figma/INTEGRATION.png`): `/dashboard/integration` is the API keys card, Live then Test. Each row shows the key masked (prefix, 12 dots, last four) and has **Reveal** (local only: the full public key is not in the page until pressed, hides itself after 30 s, has Copy) and **Rotate** (confirm dialog that says the old key stops working and the secret is shown once; one POST to `/api/merchants/api-keys`; the new public key is saved immediately because the dashboard authenticates with it; the new secret is shown once in a dialog and kept nowhere). The page never reads a secret: it does not call the keys GET. Checked in headless Chrome with a stubbed route (desktop, 360 px dark, reveal, confirm, secret dialog; request, saved key and "secret not in storage" verified); **not run against the real route** (it would change a real merchant's keys).
**Departures:** no Revoke (no route can revoke without replacing; the old key already stops on rotate); keys are `pk_live_` / `pk_test_`, not the design's `ef_` prefix; no webhook, docs or environment switch (the frame draws none, so the old developer tab's webhook form is not carried over: decide where webhook settings live).
**Findings (backend):** the rotate route authenticates with the public key alone, so anyone who has a merchant's public key (it is meant to sit in client code) can rotate that merchant's keys; the keys GET returns the stored secret column (a salted SHA-256 hash, 64 hex characters in all six local rows, so not a usable secret, but it should not be returned); `lib/jwt.ts` signs with `NEXT_PUBLIC_EGYPTFI_TESTNET_SECRET` (a secret behind `NEXT_PUBLIC_`). The earlier note that `database/egyptfi_db.sql` contains secret keys is corrected: those rows are hashes, not raw secrets.

### Verification status (2026-12-07)
**Built from the exported frames, real data only** (your decision): `/dashboard/verification` has the banner and the tier 0 to 4 accordion. The banner shows the Figma version ("Tier 2 - $2,000.00 remaining this cycle", usage bar, "$7,000.00 of $9,000.00 used") **only when the status response carries `tier` and `limit`**; today it does not, so it shows the real state instead: verified, in review (only when a proof was actually submitted, because the database default for `kyc_status` is `pending`), not started, or rejected, with **Start verification** linking to the one existing flow (`/kyc`). The tier panels show what the design lists for Tier 2 and 3 and say "The requirements for this tier haven't been published yet" for 0, 1 and 4. Top bar pill, Overview banner and nav now link here. Checked in headless Chrome (all banner states, Tier 2 open, 360 px dark); `tier` and `limit` were checked with test props, not a real response.
**Departures:** the "Start Tier N verification" buttons inside the panels are not built, because there is no per-tier flow (the existing one collects an ID or business licence plus proof of address, not "Full name" or a selfie); the single action is in the banner. Requirement lists are bullets, not checkboxes (no per-item data). The mobile frame omits Tier 3; all five tiers are shown.
**Needs from the backend:** `GET /api/merchants/kyc/submit` to return `tier` (0 to 4) and `limit` (`{ used, total, currency }`) per cycle; one verification flow per tier with its own requirements; the status route only works for merchants linked to a Clerk user (it looks the merchant up by `clerk_user_id`), so wallet-only merchants see the error state with Try again.

### Treasury: designs captured, kept as the placeholder (your decision)
`/dashboard/treasury` stays "not available yet". The three frames (`docs/figma/TREASURY.png`, `SELECT TREASURY.png`, `SELECT A TREASURY.png`) need this from the backend before they can be built; nothing here exists today (the Vesu calls in `contract/src/egyptfiv2.cairo` are stubs):
- `GET /api/merchants/treasury`: `{ balance, eligibleToAllocate, currency, allocations: [{ id, productId, name, allocated, noticeDays, withdrawalRestrictedUntil | null }] }`. The Treasury balance card, "Active allocation" rows and the "Withdrawal restricted" notice read this.
- `GET /api/merchants/treasury/products`: `[{ id, name, description, riskLabel, noticeDays, eligible, ineligibleReason? , disclosures: string[], disclosureVersion }]` (Stable Reserve - Conservative and Growth Reserve in the design; "Not eligible" comes from `eligible`).
- `POST /api/merchants/treasury/allocations`: `{ productId, amount, acknowledgedDisclosureVersion }`, with the server checking eligibility and the available amount, recording the acknowledgement with a timestamp and the disclosure version, and returning the allocation. `Confirm Allocation` is the only call that moves money, so it needs the double-submit guard and `TxProgress`, and must never run without the checkbox.
- Manage / withdraw of an allocation is drawn as a button only; its screen and rules (the notice period) are not designed.
**Compliance flags to confirm before launch:** the design's copy ("Returns are not guaranteed", liquidity notice periods, eligibility reviews) reads as a regulated investment-style product; get the wording and the eligibility rules approved by whoever owns compliance, and keep the disclosures server-supplied and versioned so the screen never shows terms the server did not agree to.

### Still not built
Treasury (waits for the backend contract above), Notifications (no frame, no endpoint), Settlement details and the Figma version of Payment details (frames not captured; the Figma call limit was still in force on the last try).

### Settlement status (2026-12-07)
**Built from the Figma frame (`1454:3748`, snapshot in `docs/figma/`):** `/dashboard/settlement` is a read-only **settlement history**: search plus a table of Payment ref, Gross, Fee, Net settled, Status, Created, stacked rows below `md`, skeleton, empty, no-match, error and success states. **The design has no withdraw action and no balance cards on this screen.** Withdrawal is therefore **not part of the new Settlement screen**; it still lives in the legacy dashboard, and the Figma file shows no new home for it. Decide where withdraw belongs before Phase 3's withdraw items are built.
**Data limits (flagged on screen with a note):** the invoices API returns no fee, net, paid time or USDC amount, so fee and net are derived from the 0.5% the create route adds (`lib/settlement.ts`); only payments whose status is settled are listed (none of the 20 seeded invoices are, so locally it shows the empty state); there is no "Delayed" state because no data says a payment is delayed; there is no Filter. The `/api/merchants/transactions` route returns withdrawals (`to_address`), not per-payment settlements, and it logs the API key header with `console.log(apiKey)` (backend, **ask**: remove).
**Not built:** Settlement details (frame `1455:3887`, not captured), the withdraw flow, `use-withdraw`, service unification, PIN component.

### Settlement
Replaces the withdrawal parts of the old screen (`withdrawal-history.tsx`, `WithdrawalDialog.tsx`, 478 lines).
- [ ] `app/dashboard/settlement/page.tsx`: balance available, pending settlement (`use-pending-settlement.ts` exists), settlement history table with the same table-to-cards behaviour as Phase 2.
- [ ] Withdraw flow as a dialog or route (follow Figma): amount, token, destination (default: the merchant wallet), network, fee if any. The primary button is labelled by verb and amount ("Withdraw 25 USDC").
- [ ] Show exact amount, token, recipient and network **before** any signing prompt. PIN prompt goes through the existing `PinVerificationDialog` (see below).
- [ ] Progress: wallet prompt, submitted, confirming, confirmed or failed, each with copy and an icon. Failure shows what to do next and keeps the form values.
- [ ] Hooks: `use-withdraw.ts` (extracted from the old screen), `use-settlements.ts`.
- [ ] Unify the two duplicate services `services/WithdrawService.ts` and `services/withdrawalService.ts` (**ask**, service layer). `withdrawalService.getWithdrawalstats` returns `any`; type it.
- [ ] Split or replace `WithdrawalDialog.tsx` (478 lines), `WithdrawFromPoolDialog.tsx` and `WithdrawFromVaultDialog.tsx` (183 each, near-identical) into one parameterised dialog.

### PIN entry
- [x] **Shared PIN field (2026-12-07).** `components/auth/pin-field.tsx` (the email-code field with masking on, built on `input-otp`) replaces the three hand-built copies in `PinVerificationDialog.tsx`, `signin-modal.tsx` and `signup-modal.tsx`. Digits are now masked (the old boxes showed the PIN in clear text), paste works and strips separators, and a wrong PIN shakes and turns red. The sign-in modal's auto-submit now passes the completed PIN to `handleLogin` instead of reading stale state, and its `console.log(pin)` (it logged the PIN) and `console.error` are gone. Checked in headless Chrome (typing, masking, paste, invalid state); the three flows themselves were not run end to end (they need Clerk and a wallet).

### Treasury
- [x] `app/dashboard/treasury/page.tsx` exists as the honest "not available yet" state (no balances, no strategies, no waitlist form). Nav and the Overview "Allocate Funds" button point to it, so nothing links to the old screen's hardcoded numbers any more. The full screen (pool and vault balances, strategies, deposit and withdraw) is **not built**: the Figma frames are unread and the data is blocked on the backend (next bullet).
- [ ] **Real data is blocked.** Balances in the old screen are hardcoded (250 and 150), `yield-view.tsx` renders mock strategies, and the Vesu calls in `contract/src/egyptfiv2.cairo` are stubs. Until the contract and API return real data, ship the screen with the coming-soon state (`yield-waitlist.tsx` already exists) and a clearly labelled "no data yet" state, **not** invented numbers. The Overview Treasury card stays at $0.00 until then.
- [ ] Wire real data as a follow-up item once the contract calls exist (**backend**).

### Exit criteria
- [ ] No double submit possible (verified by rapid clicking and keyboard repeat).
- [ ] Settlement history, withdraw dialog and treasury page each have skeleton, empty, error and success.
- [ ] Nothing imports `legacy/components/withdrawal-history.tsx` or `yield-view.tsx`; delete them in Phase 5.

---

## 6. Phase 4: Integration and Verification  (nav: Integration, Verification)

### Integration
Replaces the developer tab (`ApiKeysDisplay.tsx`, 757 lines).
- [ ] `app/dashboard/integration/page.tsx` with sections: API keys (testnet and mainnet), environment switch, webhook URL and test, documentation links.
- [ ] Split `ApiKeysDisplay` into: key list, key row (reveal and copy), environment toggle, webhook form, "how to use" snippet.
- [ ] Secret handling per `security-hygiene.md`: secrets masked by default, reveal on demand, never logged, never stored in `localStorage`. Only public keys are stored client-side today (the wallet page already omits secrets).
- [ ] Regenerating a key is irreversible: confirm with a dialog that explains what stops working.
- [ ] Webhook: URL field with zod validation (https only), save through `/api/merchants/webhook`, a "send test event" action only if the backend supports it.
- [ ] States for each section independently, not one page-level spinner.
- [ ] Hooks: `use-api-keys.ts`, `use-webhook.ts` over `/api/merchants/api-keys` and `/api/merchants/webhook`.

### Verification (KYC)
Replaces the KYC dialog in the old screen and aligns with `app/kyc/page.tsx` (508 lines).
- [ ] `app/dashboard/verification/page.tsx`: current tier or status, what is required next, document upload, submission status, proof status.
- [ ] Reuse `use-kyc-status.ts` (exists). Client-side upload checks for file type and size as a courtesy; the server is the authority.
- [ ] No decorative motion on this path. Step progress is text plus an icon.
- [ ] Decide the future of `/kyc`: keep it as the standalone gated page, or redirect it to `/dashboard/verification`. Both are in `GATED_PREFIXES`.
- [ ] Replace raw `<img>` with `next/image` in `app/kyc/page.tsx`; improve alt text.
- [ ] **Backend limits to be honest about in the UI:** KYC verification is mocked server-side and there are no tier or per-cycle limit data, while the Figma top bar shows tiers 0 to 4 and a limit. Keep "Verified / Not verified" until the backend supplies tiers; do not show tiers that do not exist. The landing page also claims "full KYC, AML/CFT and sanctions compliance"; confirm that copy before launch.

### Exit criteria
- [ ] A key is never visible in the DOM until revealed, and never appears in a console log or network error toast.
- [ ] KYC upload, pending, verified and rejected all render.

---

## 7. Phase 5: Branding, Settings and legacy removal  (nav: Setting)

### Phase 5 status (2026-12-07)
**Built without a Figma frame**, from the patterns of the other new screens: `/dashboard/settings` has Business (name, phone, default currency; email read-only), Logo (upload, replace, remove; PNG, JPG, WebP up to 5 MB), Webhook (https only, empty removes it) and Payout wallet (read-only with copy). Saves go through `PUT /api/merchants/profile` and `/api/merchants/upload-logo`, then update the stored sign-in so the shell shows the change. Checked on a temporary page in headless Chrome with a stubbed route (1280, 360 dark, invalid webhook blocked, save body and stored name); **not run against the real routes**.
**Deliberately left out:** values are read from the stored sign-in, never from the profile GET (see below), so a change made on another device appears after the next sign-in; wallet change (the route is unsafe); Bitcoin flow preference (no safe way to read the current choice); optimistic update (a pending button instead); an in-app "leave with unsaved changes" prompt (only reload and tab close warn).
**Not done:** legacy deletion (blocked on withdraw, and needs your OK).

### Security findings in the Settings routes (backend, **fix before launch**; from reading the code, not run)
All four authenticate with the **public** API key, which is meant to sit in client code.
1. `GET /api/merchants/profile` returns the encrypted wallet private key, the stored PIN value and the Clerk user id.
2. `POST /api/merchants/update-wallet` updates whichever `merchantId` the body names, not the caller's: any merchant's key can overwrite another merchant's wallet address, PIN and key material.
3. `/api/merchants/upload-logo` trusts the browser-sent MIME type and keeps the file's extension, so an HTML or SVG file can be written under `public/`.
4. `PUT /api/merchants/profile` logs the API key.

### Branding
Replaces the branding tab (legacy lines about 1866 to 2086).
- [ ] `app/dashboard/settings/branding/page.tsx` (or a section of one settings page; follow Figma): business name, logo, default currency.
- [ ] Logo upload through `/api/merchants/upload-logo`: client check for type and size, preview, progress, replace and remove.
- [ ] Extract the repeated logo preview markup.
- [ ] **Optimistic update with rollback** for low-risk edits, with an error message on failure.
- [ ] Show "Unsaved" as text (not only a colour dot) and warn on navigating away with unsaved changes.

### Settings
Replaces the settings tab (legacy lines from about 2086).
- [ ] Profile (name, email, phone) through `/api/merchants/profile` (GET and PUT).
- [ ] Wallet: show the registered address (truncated with copy). Changing it goes through `/api/merchants/update-wallet` behind a confirm dialog that explains the consequences, because the wallet is the merchant's identity in the session gate.
- [ ] Settlement preferences: BTC flow (`/api/merchants/update-btc-preference`, l1 or l2), default currency.
- [ ] Account: sign out (shared `signOut`), delete or deactivate only if the backend supports it.
- [ ] Extract the repeated "save, update `AuthManager`, toast" sequence into one `useProfileSave` hook (the old screen repeats it around lines 860 to 1010).
- [ ] Theme: the toggle exists in the shell. Decide whether to enable `enableSystem` in `components/providers.tsx` (**ask**).

### Legacy removal (end of phase)
- [ ] Delete `app/dashboard/legacy/` (`legacy-dashboard.tsx`, `page.tsx`, `components/`).
- [ ] Remove the `?tab=` handling in `isNavItemActive` and `nav-items.ts` once no href uses it.
- [ ] Remove the "Set default merchant data for development (bypassing auth)" effect with the file (it is already absent from the new page).
- [ ] Remove the large commented-out transaction fetch block (about lines 305 to 340 of the old file) by deleting the file.
- [ ] `grep` for imports of `legacy` and for `app/dashboard/components/` before deleting (**ask** per `workflow.md`: never delete files without asking).
- [ ] Remove now-unused dependencies in the same change (`react-hot-toast`, and decide on the R3F/drei/rapier/three set; **ask**).

---

## 8. Phase 6 (proposed, not in the original phase list): Analytics and Notifications

### Phase 6 status (2026-12-07)
**Analytics built** from the payment list only (no reporting endpoint, no Figma frame): payments created, settled (with share), awaiting; totals per currency, never added together; counts per month. Tables instead of charts. Logic and tests: `lib/analytics.ts`. Checked in headless Chrome with sample rows (1280, 360 dark).
**Notifications not built:** it needs your decision below (derive from payments, or a new endpoint).

### Analytics
- [ ] `app/dashboard/analytics/page.tsx`: volume over time, payment count, conversion (created vs paid), settlement trend, by-currency breakdown.
- [ ] Data source: `app/api/dashboard/route.ts` (GET, POST, DELETE) and `/api/merchants/transactions` exist; check what they return. If there is no reporting endpoint, ship the empty state and add a **(backend)** item.
- [ ] Charts: `components/ui/chart.tsx` has pre-existing type errors; fix them first (it is on the type-debt list). Use the `chart-*` tokens, label axes and units, give every chart a table or text summary for screen readers, and lazy-load the chart code.
- [ ] Date range control, loading skeleton shaped like the charts, empty state, error with retry.

### Notifications
- [ ] `app/dashboard/notifications/page.tsx`: list of events (payment received, settlement completed, verification needs attention), read and unread, mark all read.
- [ ] No notifications API was found among the routes. Needs a **(backend)** decision: derive from invoices and transactions, or add a notifications endpoint. The top-bar bell should show an unread count only once real data exists.

---

## 9. Cross-cutting todos from the backlog (not tied to one phase)

Grouped so they can be picked up between phases. Items marked **ask** need your OK.

### Security and secrets
- [ ] **Committed secrets:** `database/egyptfi_db.sql` is in git and contains 4 `api_keys` rows including secret keys, plus two merchants. If they are real, rotate them. History also contained secrets in the past; rotate anything found there.
- [ ] `NEXT_PUBLIC_EGYPTFI_TESTNET_SECRET` is used by the login route: a secret behind `NEXT_PUBLIC_` ships to the browser. Rename and move it server-side (**backend**, **ask**).
- [ ] `middleware.ts` header logging and `makeAuthenticatedRequest` key logging (see 0.3).
- [ ] **The yield waitlist form is fake.** `components/yield-waitlist.tsx` shows "You're on the list!" and stores nothing (no endpoint). Do not reuse it; remove it with the legacy screen.
- [x] **Clerk token in `localStorage`** removed from both modals (nothing read it); sign-out clears copies left by older versions.
- [x] **Amounts were shown in dollars whatever the currency (fixed 2026-12-07).** All 20 seeded invoices are naira (`local_currency` NGN) and the new screens printed them as `$`. Invoice amounts now use `formatMoney(amount, currency)` (list, rows, details, settlement, top-bar search, Overview recent payments). The create form stays USD only.
- [ ] **Mixed currencies reach the contract unconverted? (backend, check).** The initiate route accepts any `local_currency` (the old screen offered NGN, EUR, GBP, GHS, KES) and passes the amount to `create_payment` scaled to 6 decimals with no exchange step visible in the route, so a ₦101.08 invoice may be recorded on-chain as 101.08 USDC. I only read the route; confirm how the hosted payment page converts before trusting multi-currency totals. This is also why Analytics volume cannot be summed across invoices: it needs per-currency totals.
- [ ] **Initiate route backend issues:** invoice row is inserted before the on-chain call (an encoding failure leaves an orphan pending invoice); description and reference limited to 31 ASCII characters by short-string encoding; 0.5% fee code comment says 1.08%; 500 responses include `Error: ...` text; it logs the API key header and amounts with `console.log`.
- [ ] **Invoices GET** returns the webhook as `hostedUrl`, omits `tx_hash` for the seeded data, and has no pagination or per-payment endpoint.
- [x] `components/WithdrawalDialog.tsx` no longer logs the PIN, bearer token or wallet record.
- [ ] **Sign-up logs secrets to the browser console:** `createWalletWithMerchantUpdate` in `lib/wallet-auth-integration.ts` (run by `signup-modal.tsx`) prints the plain PIN or encryption key, the Clerk token and the API key. `services/merchantRegistrationService.ts` also prints new secret keys.
- [ ] Roughly 247 `console.*` calls in client code; remove as files are touched. The sign-in modal still has `catch (err: any)` and a `console.error`.

### Foundations (P2)
- [ ] `next/font` for Lexend and Lato (replace the Google Fonts link) if any page still uses them.
- [ ] Type transactions and payments everywhere (replace `useState([])` and about 90 `any`).

### Hygiene (P3, all **ask** before deleting)
- [ ] Delete `junk.tsx`, `junk.md`, `app/compare.tsx`, `app/api/payments/verify/route_temp.ts`, root `debug-*.js`, `test-*.js`.
- [ ] Rename `app/use-cases/[category]/pages.tsx` to `page.tsx` after checking it.
- [ ] Dedupe `use-mobile` and `use-toast` (exist in `hooks/` and `components/ui/`); drop `styles/globals.css`.
- [ ] Remove `components/ui/toaster.tsx`, `toast.tsx`, `use-toast.ts` and eventually the `hooks/use-toast.ts` adapter.
- [ ] Drop unused `geist`; keep one of `tw-animate-css` and `tailwindcss-animate`.
- [ ] Replace `"latest"` version pins (dialog, dropdown-menu, select, tabs, separator, slider); reconcile `react ^18` with `@types/react ^19`.
- [ ] Orphaned landing components: `hero-section.tsx`, `features-section.tsx`, `pre-footer.tsx`, `rotating-title.tsx`. `navbar.tsx` and `footer.tsx` are still used by `/demo` and `/invoice/[payment_ref]`.

### Feature polish (P4)
- [ ] Payment confirmation animation in `PayPage.tsx` and `invoice-content.tsx` (997 lines; split it). `invoice-content.tsx:319` has a type error.
- [ ] Split `signup-modal.tsx` (711) and `signin-modal.tsx` (511) around the shared PIN component.
- [ ] Reduced-motion pass for GSAP effects and the `ogl` prism background; rebrand fallout (`amber-*` and `yellow-*` classes in kyc, docs, demo, use-cases, PayPage, invoice-content).
- [ ] Accessibility audit of icon buttons, table headers and the theme toggle across the dashboard.

### Landing page and 3D (browser QA)
- [ ] Visual QA at 360, 768 and 1280 in light and dark; throttled-device QA of the performance tiers; hero physics, footer wordmark and scroll stack have never been seen in a real browser.
- [ ] Art and copy to confirm with design: "TRESURY" typo baked into the treasury image, third-party XRP and Tether marks, "ChatGPT Image" filenames (licensing), duplicate "Digital agencies" row, footer links with no destination (Roadmap, Contact, Help centre, Privacy, Terms, Cookies; legal pages are needed for a payments product).
- [ ] Decide whether to remove the unused R3F, drei, rapier and three packages.
- [ ] Figma uses Phosphor icons; the app uses lucide equivalents.

---

## 10. Backend dependencies (outside this scope, listed so nothing is forgotten)

| Needed by | What | Why |
|---|---|---|
| Phase 0 | Verify Clerk token and `clerk_user_id` in `/api/merchants/login` | Anyone can currently fetch a merchant's public keys by email |
| Phase 0 | One login identifier (email or wallet) | Wallet page and route disagree |
| Phase 0 | Clerk user to merchant mapping or registration route | Email sign-up cannot create a merchant |
| Phase 2 | Confirm `/api/payments/initiate` path and invoice response shape | README, services and routes disagree |
| Phase 3 | Real pool and vault balances; Vesu calls in `egyptfiv2.cairo` | Treasury shows placeholders |
| Phase 4 | KYC tiers, per-cycle limits, real verification | Verification is mocked; Figma shows tiers 0 to 4 |
| Phase 6 | Reporting and notifications endpoints | None found |
| Hygiene | Move `NEXT_PUBLIC_EGYPTFI_TESTNET_SECRET` server-side; rotate committed keys | Secret reaches the browser bundle; keys are in git |
| Hygiene | `scripts/run-migrations.js` points at `database/migrations`, which does not exist | Migrations were applied by hand from `database/*.sql` |

---

## 11. Suggested order and size

| Step | Content | Rough size |
|---|---|---|
| 0.1 | Browser verification of what is already built | 1 session, needs you or a browser |
| 0.2 | Auth and login decisions | decision from you, then small backend change |
| 0.3 and 0.4 | Gates and shared groundwork | 1 to 2 sessions |
| Phase 2 | Payments list, create, details | largest phase |
| Phase 3 | Settlement then Treasury | medium; Treasury data blocked on backend |
| Phase 4 | Integration then Verification | medium |
| Phase 5 | Branding, Settings, delete legacy | medium |
| Phase 6 | Analytics and Notifications | depends on backend data |

Each phase is its own branch and PR. Within a phase, commits go in this order: shared groundwork, hooks and types, components, route wiring and nav swap, tests, backlog update.

---

## 12. Decisions I need from you

1. **PIN field:** did "the OTP component used for PIN" mean the email-code field (changed) or the PIN boxes in the withdraw and sign-in dialogs (not changed)?
2. **Login identifier:** email, wallet address, or both, for `/api/merchants/login`?
3. **Phase 6:** include Analytics and Notifications now, or defer?
4. **Local data:** register a merchant yourself, or reload the two from the dump?
5. **Dependency and deletion approvals** listed above (`react-hot-toast`, R3F set, ESLint config, junk files, legacy folder).
6. **Figma:** the file link is now in "Design source". If the Payment, Settlement, Treasury, Integration, Verification and Settings screens sit in other nodes or pages than `1461:4460`, share those node ids; otherwise I will find them inside this one.
