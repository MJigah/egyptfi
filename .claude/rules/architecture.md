# Architecture rules (frontend)

## Layout
```
app/<route>/page.tsx          thin: compose sections, no business logic
app/<route>/_components/      route-private components
app/<route>/_hooks/           route-private hooks (data, mutations)
components/ui/                shadcn primitives only (no app logic)
components/motion/            shared motion kit (see ui-motion.md)
components/                   shared app components
hooks/                        shared hooks
lib/                          pure utilities, no React
services/                     API/chain clients
```
- `page.tsx` files compose; they do not fetch inline, hold 40 `useState`s, or render 1000 lines of JSX.
- Dashboard tabs live as separate components in `app/dashboard/_components/` (payments, yields, developer, branding, settings). Existing `app/dashboard/components/` is migrated when touched.

## Naming (new and touched files)
- Files: `kebab-case.tsx`. Components: `PascalCase`, **named exports** (`page.tsx`/`layout.tsx` default as Next requires).
- Hooks: `use-thing.ts` exporting `useThing`. Do not create a second copy of `use-mobile` or `use-toast`; reuse the existing one.
- Rename existing PascalCase files only when you are already editing them substantially, and never mix a rename with a behaviour change in one commit.

## Size and responsibility
- Component over ~300 lines or more than ~8 `useState`s: split by tab, dialog, or hook.
- Extract repeated markup (for example the logo preview) and repeated handlers (the fetch → update `AuthManager` → toast sequence) into one component or hook.

## Data fetching and state
- One typed API helper wraps `AuthManager.makeAuthenticatedRequest`. Do not scatter raw `fetch("/api/...")` calls in components. If the helper does not exist yet, create it in `lib/api-client.ts` and use it for your change.
- Fetch in hooks (`_hooks/use-*.ts`) that return `{ data, isLoading, error, refetch }`. Prefer server components for initial data when auth allows.
- **Never read `localStorage`/`AuthManager` during render or in `useState` initialisers** (hydration mismatch). Read in an effect or a client-only hook.
- Type all API responses (zod schemas where input is untrusted). No new `any`; use `unknown` and narrow.
- Local `useState` first. Do not add a global store without asking the user.

## Toasts and feedback
- sonner only. `<Toaster>` is mounted once in `app/layout.tsx`. Migrate `react-hot-toast` and `useToast` calls when you touch a file.

## Styling
- Tailwind utilities with `cn()` from `lib/utils.ts`. Variants via `cva`.
- Colours and radii come from tokens in `app/globals.css`. See `ui-motion.md`.
- Only one global stylesheet: `app/globals.css`. Do not edit `styles/globals.css`.

## Dependencies
- Ask before adding a dependency. Do not use `"latest"` as a version. Pin exact or caret versions.
- Animation: framer-motion for app UI. GSAP is frozen to existing landing-page effects (`hooks/useGsapAnimation.ts`, hero, features, footers). Do not extend it.
- Remove an unused package in the same change that makes it unused.

## Do not
- Add files to the repo root, or recreate files like `junk.*`, `debug-*.js`, `*_temp.ts`.
- Leave commented-out code or "temporary for development" auth bypasses.
- Put wallet, signing, or chain logic inside presentational components; keep it in hooks/services.
