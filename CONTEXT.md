# CONTEXT — ai-dev-harness

Living context (layer 2). Read at the start of every session; updated at the end of
any session that changed a decision, the state or the plan. Newest first.

## Now
- **State:** v0.1.0 + first-cycle rules + model routing + `requiresEnv` evals, stacked in PRs #1→#4
  (#4 targets `main` and contains everything). 17 unit tests pass. Waiting for the owner to merge.
- **Projects on the harness:** Snapo (specs 001–007), ai-fitness-coach (specs 001–004), portfolio
  (spec 001). Their CI calls `project-gate.yml@main`, so it stays red until #4 is merged.
- **Next:**
  1. Owner merges #4; re-run project CIs.
  2. First real eval runs once `ANTHROPIC_API_KEY` is set; set thresholds from real numbers.
  3. Watch for rules that keep coming back in judge reports and add them here.

## Decisions
| Date | Decision | Why |
|------|----------|-----|
| 2026-12-04 | Packaged as a Claude Code plugin with its own marketplace file | Installable in one command; public showcase |
| 2026-12-04 | Plain Node.js, zero dependencies | Runs anywhere Node runs, nothing to maintain |
| 2026-12-04 | Judges see only spec + diff, never builder reasoning | A builder grading its own work is not a review |
| 2026-12-04 | Reusable CI workflow called by projects (not copied) | One gate to maintain; projects only pass their commands |
| 2026-12-04 | LLM-judge eval cases are "skipped", never "passed", without an API key | Avoid fake green results |
| 2026-12-04 | On existing projects, CI enables only the checks that pass; each failing check becomes a spec | Green CI from day one without weakening checks (rule added to 30-git-workflow) |
| 2026-12-04 | Model routing: default model per agent, escalation by spec `risk:` and repeated failure; fable only for high-risk code review | Spend where mistakes are costly |
| 2026-12-04 | Guardrails as a PreToolUse hook + the same checks in CI | Hook catches early; CI is the source of truth |

## Open questions
- Rename GitHub account `pandah33` → `yannbienia`? Would require updating the CI
  `uses:` path and install command (the gate takes `harness-repo` as an input).

## Log
- 2026-12-09 — Rules added from the fitness coach and portfolio cycles: public figures need a source and a
  test; generated eval cases get a drift test; numbers/safety in model output get a runtime guard, not only
  an eval. Every spec in three projects took 2 judge rounds; last-round fixes verified by command.
- 2026-12-04 — First full cycle on Snapo spec 001: judges caught a broken Edge Function type, a rewritten
  acceptance criterion and wrong warning counts. Rules added: builders never edit criteria; figures come from
  a command just run; non-fixable lint rules go to `warn` with a `--max-warnings` ratchet; judges review on
  an isolated git worktree.
- 2026-12-04 — Repo created on GitHub (public); `main` bootstrapped with one commit, harness PR #1 green.
- 2026-12-04 — Snapo onboarded (draft PR #1). Found on Snapo main: 25 lint errors, 34 type errors → specs 001–002.
- 2026-12-04 — Added build step to the CI gate.
- 2026-12-04 — Harness v0.1.0 created.
