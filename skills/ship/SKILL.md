---
name: ship
description: Push the current feature branch and open a pull request with spec link, test evidence and judge verdicts. Never merges. Use when a change is built and reviewed.
---

# Ship a branch as a PR

1. Make sure you are **not** on `main`. If you are, create a branch first.
2. Run the full local gate (commands from the project `CLAUDE.md`):
   lint → type-check → tests → evals → `check-public.mjs --all`.
   Stop on the first failure and fix it; never skip a step.
3. Update `CONTEXT.md` if this change moves a decision, the state or next steps.
4. Push the branch: `git push -u origin <branch>`.
5. Open the PR (base `main`) using `.github/pull_request_template.md`:
   - What and why (link the spec)
   - How it was verified (commands run, eval pass rate from the report file)
   - Judge verdicts (one line each)
   - Trade-offs and follow-ups
6. Give the owner the PR link and a 3-line summary. **Do not merge**: merging is
   the owner's call once CI is green.
