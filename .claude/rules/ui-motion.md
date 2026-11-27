# UI, motion and UX rules

Goal: an animated, user-centric product where the interface explains itself. Users are handling money; clarity beats flair.

## 1. The four states (mandatory)
Every view that loads or mutates data implements:
| State | Requirement |
|---|---|
| Loading | Skeleton that matches the final layout (`components/ui/skeleton.tsx`). A bare spinner is only for button-level actions. |
| Empty | Friendly illustration/icon, one sentence on why, and a primary action (for example "Create your first payment link"). |
| Error | Plain-language message (no stack traces or raw codes), what the user can do, and a retry action. |
| Success | Visible confirmation (animated check, toast, or inline change). Never silent. |

Route segments need `loading.tsx` and `error.tsx`. Do not ship `loading.tsx` that returns `null`.

## 2. Motion kit
All app-UI motion uses **framer-motion** via `components/motion/` and `lib/motion.ts`. Create these on first need, then reuse:
- `lib/motion.ts`: duration, ease and spring tokens and shared `variants`.
  - `fast` 150ms (hover, press), `base` 250ms (enter/exit, tabs), `slow` 400ms (page, hero; the maximum for interactions).
  - Default ease: `[0.22, 1, 0.36, 1]` (ease-out). Spring for layout shifts: `{ type: "spring", stiffness: 380, damping: 32 }`.
- `FadeIn`, `Stagger` (children stagger 40–60ms), `PageTransition`, `AnimatedNumber` (count-up for balances and stats), `Presence` (`AnimatePresence` wrapper), `TxProgress` (steps: sign → submit → confirming → done).
- Wrap the app once in `<MotionConfig reducedMotion="user">`.

Rules:
- Animate **`transform` and `opacity` only**. Never animate `width`, `height`, `top` or `left`; use `layout` for size changes.
- Use `AnimatePresence` for tab content, dialogs, list insert/remove, and toasts.
- Interactions: hover and press feedback ≤150ms; nothing user-triggered blocks for more than 400ms.
- **Reduced motion:** with `prefers-reduced-motion`, drop movement and keep opacity or instant state changes. `AnimatedNumber` should render the final value. Never convey state by motion alone.
- Decorative or looping motion (backgrounds, shimmer beyond skeletons) is banned on the payment, withdraw, and KYC paths.
- No animation without a reason: it should show a change, direction, progress or confirmation.
- Do not add GSAP or new `ogl` effects.

## 3. User-centric behaviour
- **Money actions show progress:** wallet prompt → submitted → confirming → confirmed/failed, each with copy and an icon. Disable the trigger while pending; never allow double submit.
- **Optimistic updates** for low-risk edits (branding, settings), with rollback and an error message on failure. Not for payments or withdrawals.
- **Forms:** inline validation on blur using zod + react-hook-form, helpful messages next to the field, preserve input after an error, focus the first invalid field.
- **Unsaved changes** are shown with text (for example "Unsaved"), not just a colour dot.
- **Copy:** short, specific, human ("Withdrawal sent. It should arrive in about a minute."). Show amounts with currency, and addresses truncated with a copy button.
- **Dialogs:** trap and restore focus, close on Escape, label the primary action by verb ("Withdraw 25 USDC"), and explain destructive actions before they happen.
- Confirm irreversible actions; make safe actions one click.

## 4. Responsive and touch
- Design mobile-first; verify at 360px, 768px and 1280px.
- Tab bars with 5+ items scroll horizontally or collapse to icons on mobile (no `grid-cols-5` squeeze).
- Wide tables become stacked cards below `md`.
- Touch targets ≥44×44px. No hover-only functionality.

## 5. Tokens (no literals)
- Brand ink is `--primary` (`#1a1c20` light, inverted in dark). Gold was retired in the Figma rebrand. Use `bg-primary`, `text-primary`, `border-primary`, `ring-ring`, never hex literals or `style={{ borderColor: ... }}`. Landing surfaces and illustration tints are tokens too (`bg-surface`, `bg-ink`, `bg-tint-*`). Fonts: `font-display` (Manrope), `font-sans`/body (Open Sans), `font-inter`.
- **Landing typography (from Figma, 1440 frame).** Match these exactly; colours live in tokens (`--hero-title`, `--hero-subtitle`):

  | Element | Font | Size | Colour | Width |
  |---|---|---|---|---|
  | Hero heading | Manrope Bold (`font-display font-bold`) | 50px | `#444` (`text-hero-title`) | 911px block, sparkle icon 50px to its left |
  | Hero subtitle | Open Sans Regular (`font-sans`) | 30px | `#5d5c5c` (`text-hero-subtitle`) | 924px |
  | Hero CTA | Inter Regular (`font-inter`) | 16px | white on `#1a1c20` (`bg-primary`) | 215x80 pill, 22px arrow icon |

  Gaps: 56px heading to subtitle, 56px subtitle to CTA; text block starts 170px from the hero top. Mobile scales down below `lg`.
- **Line height:** Figma's `leading-[normal]` is CSS `line-height: normal` (the font's own metrics). Tailwind's `leading-normal` is 1.5 and is **not** the same: it made the hero 10% taller. Use `leading-[normal]` when matching Figma text.
- Status uses semantic tokens: `success`, `warning`, `info`, `destructive`. Add the missing ones to `app/globals.css` (`:root`, `.dark`, and `@theme inline`) instead of using `green-*`/`orange-*`.
- Motion durations/eases live in `lib/motion.ts`; spacing and radius use Tailwind scale and `--radius`.
- Verify **both themes** for every UI change. Contrast ≥ 4.5:1 for text.

## 6. Accessibility
- Icon-only buttons have `aria-label`. Decorative icons are `aria-hidden`.
- Status is never colour alone: pair with an icon and text.
- Tables: `<caption>` (can be `sr-only`) and `scope` on headers.
- Images: meaningful `alt` (merchant name, not "Business logo" everywhere); use `next/image` where possible.
- Everything is reachable and operable by keyboard; visible focus ring (`ring-ring`).
- Announce async results with `aria-live="polite"` or sonner's built-in region.

## 7. Performance
- Lazy-load heavy components (QR, charts, wallet modals) with `next/dynamic`.
- Do not mount animated effects off-screen; use `whileInView` with `once`.
- Fonts via `next/font` (migration tracked in the backlog).
