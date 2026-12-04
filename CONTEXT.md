# CONTEXT — ai-dev-harness

Living context (layer 2). Read at the start of every session; updated at the end of
any session that changed a decision, the state or the plan. Newest first.

## Now
- **State:** v0.1.0 built locally (rules, 6 skills, builder + 3 judges, guardrail and context
  hooks, public-hygiene scanner, eval kit, reusable CI gate with build step). 15 unit tests pass.
  Public repo created; PR #1 (`feat/harness-v0`) open with green CI, waiting for the owner to merge.
- **Snapo:** onboarded on branch `chore/harness-init`, draft PR pandah33/Snapo#1. Its CI fails
  until harness PR #1 is merged (it calls `project-gate.yml@main`).
- **Next:**
  1. Owner merges harness PR #1.
  2. Re-run CI on Snapo#1, mark it ready, owner merges.
  3. Snapo spec 001 (lint) as the first full spec → builder → judges → PR loop; fix the
     harness wherever the loop hurts.
  4. Snapo specs 002 (types) and 003 (email-only sign-in), then the AI coach spec with evals.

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
- 2026-12-04 — First full cycle on Snapo spec 001: judges caught a broken Edge Function type, a rewritten
  acceptance criterion and wrong warning counts. Rules added: builders never edit criteria; figures come from
  a command just run; non-fixable lint rules go to `warn` with a `--max-warnings` ratchet; judges review on
  an isolated git worktree.
- 2026-12-04 — Repo created on GitHub (public); `main` bootstrapped with one commit, harness PR #1 green.
- 2026-12-04 — Snapo onboarded (draft PR #1). Found on Snapo main: 25 lint errors, 34 type errors → specs 001–002.
- 2026-12-04 — Added build step to the CI gate.
- 2026-12-04 — Harness v0.1.0 created.
