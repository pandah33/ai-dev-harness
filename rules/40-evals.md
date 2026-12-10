# Layer 0 — Evals

Tests check code. Evals check behaviour that is fuzzy by nature: an AI coach's
answer, a retrieval step, a ranking.

- Every AI feature ships with an eval file in `evals/*.eval.json`.
- Each case has an input and an expectation: `equals`, `contains`, `regex`,
  `not_contains`, or `judge` (an LLM grades against a written rubric).
- A suite has a **threshold** (share of cases that must pass). CI fails below it.
- Judge cases are skipped — not passed — when no API key is available. A suite that calls a real
  model declares `"requiresEnv": ["ANTHROPIC_API_KEY"]` so it is skipped as a whole without one.
  Skipped cases are reported separately and never count as passes.
- When a bug is found in production, add a case that reproduces it first.
- Generated eval cases (built from the rules they test) are committed with a unit test that rebuilds
  them in memory and compares: rules change, stale cases must fail CI, not pass quietly.
- Model output that carries numbers or safety-relevant advice gets a runtime guard as well as an eval:
  evals measure, guards prevent. Safety screens that need no API key run as a normal eval suite in CI.
- Report numbers only from a real eval run (`evals/reports/`), never estimated.

A fully skipped suite is reported as `SKIP`, not `PASS`: a green CI with skipped evals is not
evidence of quality, and PRs must say so.

Runner: `scripts/run-evals.mjs`. Example suite: `evals/examples/`.
