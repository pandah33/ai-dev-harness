---
name: build
description: Implement an approved spec end to end — builder agent writes it, judge agents review it independently, fixes are applied, then hand off to ship. Use after a spec is approved.
---

# Build from a spec

1. Confirm the spec status is `approved`. If not, run the `spec` skill first.
2. Read the spec's `risk:` and pick models per `rules/50-model-routing.md`
   (`normal`: builder sonnet, judge-code opus; `high`: builder opus, judge-code fable).
   Launch the **builder** agent with the spec path and that model. Wait for its report.
3. Launch the judges **in parallel**, each with only the spec path and the base branch:
   - `judge-spec` — criteria and scope
   - `judge-code` — correctness, security, tests
   - `judge-public` — only if the diff touches README, docs, UI copy or config
   Pass the model explicitly when it differs from the agent's default, and record
   "<judge> (<model>, <reason>)" in the PR.
4. Collect verdicts. For each `FIX` finding:
   - Fix it (as builder), or
   - Reject it with a one-line reason if the finding is wrong.
   Re-run only the judges that returned `FIX`. If the builder fails the same finding
   twice, move it up one model step. Max 2 rounds; after that, report
   the open disagreement to the owner instead of looping. A small fix applied after
   round 2 is verified by the builder with a command and flagged as such in the PR.
5. All judges `GO` → run the `ship` skill.
6. Report to the owner: what was built, judge verdicts, trade-offs, open follow-ups.
