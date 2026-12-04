# CLAUDE.md — <Project name>

> This project uses **ai-dev-harness**. Layer 0 rules (principles, public hygiene,
> spec-driven flow, git workflow, evals) come from the plugin and are not repeated here.
> This file holds only what is specific to this project.

## What
<One paragraph: what the product does and for whom.>

## Stack
<Language, framework, database, hosting.>

## Commands
| Step | Command |
|------|---------|
| Install | `<npm ci>` |
| Dev | `<npm run dev>` |
| Lint | `<npm run lint>` |
| Type-check | `<npx tsc --noEmit>` |
| Test | `<npm test>` |
| Evals | `node <harness>/scripts/run-evals.mjs evals` |
| Public check | `node <harness>/scripts/check-public.mjs --all` |

## Models
Model ceiling: <opus | fable> (see the harness `rules/50-model-routing.md`).

## Invariants (never break)
- <Business rule enforced server-side, e.g. daily limits>
- <Security rule, e.g. every table has row-level security>

## Map
| Path | Purpose |
|------|---------|
| `src/` | <…> |
| `specs/` | Feature specs (layer 3) |
| `evals/` | Eval suites for AI features |
| `CONTEXT.md` | Living state, decisions, next steps (layer 2) |

## Environment
Variables are listed in `.env.example`. Never commit real values.
