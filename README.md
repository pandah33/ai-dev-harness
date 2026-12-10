# ai-dev-harness

A reusable harness for building software with AI agents, packaged as a Claude Code plugin.

It turns "ask the AI to write code" into a repeatable process: **write a spec → a
builder agent implements it → independent judge agents review it → CI gates it → a
human merges**. The same rules, checks and review loop apply to every project that
installs it.

## What's inside

| Piece | What it does | Where |
|-------|--------------|-------|
| Layered context | Global rules (layer 0) → project `CLAUDE.md` (1) → living `CONTEXT.md` (2) → feature specs (3) | `rules/`, `templates/project/` |
| Skills | `spec`, `build`, `review`, `ship`, `eval`, `harness-init` | `skills/` |
| Builder agent | Implements one approved spec on a branch, tests first, then stops | `agents/builder.md` |
| Judge agents | Review only the spec and the diff, never the builder's reasoning: `judge-spec`, `judge-code`, `judge-public` | `agents/` |
| Guardrail hook | Blocks pushes to `main`, force-push, `--no-verify`, destructive `rm`, and commits that leak secrets | `hooks/guard-bash.mjs` |
| Context hook | Loads the project's `CONTEXT.md` at the start of every session | `hooks/session-start.mjs` |
| Public-hygiene scanner | Finds secrets, personal emails, infrastructure IDs and tracked `.env` files | `scripts/check-public.mjs` |
| Model routing | Each agent has a default model (haiku / sonnet / opus); high-risk specs escalate the builder and code judge, up to fable | `rules/50-model-routing.md` |
| Eval kit | Runs `*.eval.json` suites (deterministic checks + LLM-judge rubrics) with pass thresholds | `scripts/run-evals.mjs` |
| Reusable CI | One workflow every project calls: hygiene → lint → types → tests → build → evals | `.github/workflows/project-gate.yml` |

Everything is plain Node.js with no dependencies.

## The loop

```
idea ──spec──▶ specs/NNN.md (approved by owner)
                     │
                 builder agent ──▶ branch + tests + code
                     │
     ┌───────────────┼───────────────┐
 judge-spec      judge-code     judge-public      (independent, in parallel)
     └───────────────┼───────────────┘
                 fixes (max 2 rounds)
                     │
                  ship ──▶ PR ──▶ CI gate ──▶ owner merges
```

## Install

In Claude Code:

```
/plugin marketplace add pandah33/ai-dev-harness
/plugin install ai-dev-harness@ai-dev-harness
```

Then, inside a project: ask Claude to run the **harness-init** skill.

In CI, call the shared gate from the project's workflow:

```yaml
jobs:
  gate:
    uses: pandah33/ai-dev-harness/.github/workflows/project-gate.yml@main
    with:
      lint: npm run lint
      test: npm test
      evals: evals
```

## Develop the harness

```
node --test "tests/*.test.mjs"        # unit tests
node scripts/validate-plugin.mjs      # plugin layout
node scripts/check-public.mjs --all   # public hygiene
node scripts/run-evals.mjs evals/examples
```

The harness follows its own rules: specs, branches, PRs, green CI.

## License

MIT
