# CONTEXT — ai-dev-harness

Living context (layer 2). Read at the start of every session; updated at the end of
any session that changed a decision, the state or the plan. Newest first.

## Now
- **State:** v0.1.0 built — rules, 6 skills, builder + 3 judge agents, guardrail and
  context hooks, public-hygiene scanner, eval kit, reusable CI gate. 15 unit tests pass.
- **In progress:** first PR on the harness repo.
- **Next:**
  1. Apply the harness to Snapo (`harness-init`): replace the old CTO workflow,
     simplify `CLAUDE.md`, clean the 3 public-hygiene false positives, add CI.
  2. Use Snapo's first real feature to test the full spec → build → judges → PR loop,
     then fix whatever the harness got wrong.
  3. Add a coach eval suite to Snapo once the AI coach is specced.

## Decisions
| Date | Decision | Why |
|------|----------|-----|
| 2026-12-04 | Packaged as a Claude Code plugin with its own marketplace file | Installable in one command; public showcase |
| 2026-12-04 | Plain Node.js, zero dependencies | Runs anywhere Node runs, nothing to maintain |
| 2026-12-04 | Judges see only spec + diff, never builder reasoning | A builder grading its own work is not a review |
| 2026-12-04 | Reusable CI workflow called by projects (not copied) | One gate to maintain; projects only pass their commands |
| 2026-12-04 | LLM-judge eval cases are "skipped", never "passed", without an API key | Avoid fake green results |
| 2026-12-04 | Guardrails as a PreToolUse hook + the same checks in CI | Hook catches early; CI is the source of truth |

## Open questions
- Rename GitHub account `pandah33` → `yannbienia`? Would require updating the CI
  `uses:` path and install command (the gate takes `harness-repo` as an input).

## Log
- 2026-12-04 — Harness v0.1.0 created.
