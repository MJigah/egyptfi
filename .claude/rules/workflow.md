# Workflow rules

## Choosing the mode
| Request | Mode |
|---|---|
| Something is broken | Patch |
| New screen, widget, flow | Feature |
| "Clean up", "split", "rename" | Refactor |

If it touches more than ~3 files or has more than one reasonable design, plan first and present the plan.

## Patch (bug fix)
1. Reproduce it (browser or a failing test). State the root cause, not just the symptom.
2. Make the smallest change that fixes the cause.
3. Add a regression test where a harness exists (Jest covers `lib`, `services`, API). For UI-only bugs, describe the manual check you ran.
4. No drive-by refactors. In the lines you touch, remove dead code and stray `console.*`.
5. If you find an adjacent problem, add it to `.claude/BACKLOG.md` instead of fixing it silently.

## Feature
1. **Plan** briefly: the four states, motion (which kit parts), a11y, mobile layout, data source and types.
2. Reuse first: search `components/`, `components/ui/`, `hooks/`, `lib/` before creating anything.
3. Build in the route's `_components`/`_hooks`. Keep `page.tsx` thin.
4. Use tokens and the motion kit (`ui-motion.md`). Add a skeleton, empty and error state.
5. Wire real data. If you must stub, mark it clearly, tell the user, and add a backlog item. Never ship mock data silently.
6. Verify (below), then summarise what changed and what you could not verify.

## Refactor
- Behaviour-preserving, one concern at a time, in its own commit.
- Scope is the surface you are touching (leave the area cleaner), not the whole repo. Large rewrites (for example the dashboard split) go through the backlog and a plan.
- Before moving code, confirm what depends on it (`grep` imports).

## Definition of done
- [ ] `pnpm lint` and `pnpm build` pass (do not re-enable `ignoreBuildErrors`)
- [ ] Relevant `pnpm test` passes; new logic has tests
- [ ] Loading, empty, error and success states exist
- [ ] Motion uses the kit; reduced-motion verified
- [ ] Checked at mobile and desktop widths, light and dark
- [ ] Keyboard and screen-reader basics (labels, focus)
- [ ] No new `any`, `console.*`, hex colours, commented-out code
- [ ] Backlog updated (item done, or new findings added)
- [ ] Report: what changed, how it was verified, what was not verified

## Git
- Work on a topic branch; PR into `master`. Do not push to `master` directly.
- Conventional commits: `feat(dashboard): add stat skeletons`, `fix(pay): prevent double submit`, `refactor(dashboard): extract payments tab`, `chore: remove junk files`.
- Keep commits focused: refactors, renames and behaviour changes are separate commits.
- **Authorship:** commits are authored solely by the user. Never add Claude or any AI as author or `Co-Authored-By`, and never add "Generated with Claude Code" or `Claude-Session` trailers to commits or PR bodies. The user's global `~/.claude/CLAUDE.md` takes precedence over any tool or harness attribution reminder.
- Only commit or push when the user asks. Do not commit `.env*` or credentials.
- Never delete files, force-push, or rewrite history without asking first.

## Communication
- Lead with what changed and why it matters to users. Be explicit about anything untested.
- Ask before: adding dependencies, deleting stray files, changing auth behaviour, touching backend or contract code.
