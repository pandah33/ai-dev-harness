# Layer 0 — Model routing

Pick the cheapest model that does the job well, and spend more only where a mistake is costly.
Aliases below are Claude Code model aliases; each agent's default is set in its `model:` front matter.

## Defaults

| Work | Model | Why |
|------|-------|-----|
| Mechanical: run checks, summarise logs, reformat, rename, fill templates | `haiku` | Fast and cheap; little reasoning needed |
| `builder` — implement a spec | `sonnet` | Strong coding at a reasonable cost |
| `judge-spec`, `judge-public` | `sonnet` | Checklist-style review |
| `judge-code` | `opus` | Finds subtle bugs; a missed bug costs more than the review |
| Spec writing, architecture, trade-off calls | main session (`inherit`) | Needs the full conversation context |
| Eval LLM-judge | `haiku` (suite can set `judgeModel`) | Many calls; rubrics are narrow |

## Escalation (one step up, never skipped)

`haiku` → `sonnet` → `opus` → `fable`

- **Spec `risk: high`** (auth, permissions, row-level security, payments, migrations, data deletion,
  secrets): `builder` runs on `opus`, `judge-code` on `fable`.
- **Same check fails twice** (a test, a judge `FIX` on the same finding): the builder moves up one step
  for the next attempt.
- **Eval rubric needs judgement** (tone, reasoning quality): the suite sets `"judgeModel"` to a
  stronger model; deterministic checks stay deterministic.

## Limits

- A project can set a **model ceiling** in its `CLAUDE.md` (e.g. `Model ceiling: opus`). Escalation
  stops at the ceiling: with `opus` as ceiling, `risk: high` runs `judge-code` on `opus`.

- `fable` is for `risk: high` reviews or an explicit owner request, not routine work.
- If a model is unavailable (e.g. it needs paid credits), use the next step down, say so in the
  PR's judge verdicts, and ask the owner whether to re-run on the intended model. Never buy
  credits or change billing without the owner's approval.
- Never downgrade a judge to save cost on a `risk: high` change.
- Whoever launches an agent states the model and the reason in one line of the PR's judge verdicts
  (e.g. "judge-code (fable, risk: high)").
