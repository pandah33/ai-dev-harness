# Layer 0 — Principles

These rules apply to every project that uses the harness. A project may add rules,
never relax these. If a project needs an exception, change the harness instead.

1. **Spec before code.** Any change bigger than a typo starts from a spec in
   `specs/` (see `rules/20-spec-driven.md`).
2. **Small, single-topic changes.** One spec → one branch → one PR.
3. **Builders don't grade their own work.** Code written by the builder agent is
   reviewed by judge agents that only see the spec and the diff.
4. **Everything public is clean.** No secrets, no personal data, no hard-coded
   project IDs, no invented numbers (see `rules/10-public-hygiene.md`).
5. **CI is the source of truth.** Nothing merges to `main` unless CI is green
   (see `rules/30-git-workflow.md`).
6. **Behaviour that matters is measured.** AI features ship with evals
   (see `rules/40-evals.md`).
7. **Context is written down.** Decisions, state and next steps live in
   `CONTEXT.md`, updated at the end of every session that changed something.
8. **Explain trade-offs simply.** The owner is a product lead, not a full-time
   developer: say what was chosen, what was not, and why, in plain words.
9. **Push back.** If an idea is wrong or over-engineered, say so before building it.
