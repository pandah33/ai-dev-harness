---
name: eval
description: Create or run eval suites for an AI feature (coach answers, retrieval, ranking) with the harness eval kit. Use when adding or changing AI behaviour, or when asked how well an AI feature performs.
---

# Evals

## Create a suite
1. Write an adapter `evals/<feature>/adapter.mjs` exporting
   `default async (input) => string` that calls the real feature code.
2. Write `evals/<feature>/<feature>.eval.json` (format in
   `scripts/run-evals.mjs` header; example in `evals/examples/`).
3. Start with 10–20 cases: typical inputs, edge cases, and one case per past bug.
   Prefer deterministic checks (`contains`, `regex`, `not_contains`); use `judge`
   with a precise rubric only for qualities that need reading.
4. Set `threshold` from a first honest run, then raise it over time. Never lower
   it to make CI pass without the owner's approval.

## Run
`node <harness>/scripts/run-evals.mjs evals` — reports land in `evals/reports/`.
Judge cases need `ANTHROPIC_API_KEY`; without it they are reported as skipped.

## Report
Quote pass rates only from the generated report file, with its date.
