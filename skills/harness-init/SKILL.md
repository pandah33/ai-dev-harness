---
name: harness-init
description: Apply the ai-dev-harness to a project — add CLAUDE.md, CONTEXT.md, specs/, CI workflow, PR template and public-hygiene config, adapted to the project's stack. Use when onboarding a new or existing repo onto the harness.
---

# Onboard a project

Work on a branch `chore/harness-init`. Never on `main`.

1. **Audit** (read only): stack, package manager, scripts (lint/test/build),
   existing `CLAUDE.md`, docs, tests, CI, `.gitignore`, `.env*` files.
   Run `node <harness>/scripts/check-public.mjs --all` and keep the findings.
2. **Fix leaks first.** If the scan finds secrets or personal data, stop and tell
   the owner: a secret already pushed must be rotated, deleting it from the
   code is not enough.
3. **Copy templates** from `templates/project/` and adapt them:
   - `CLAUDE.md` — merge with any existing one: keep project facts and invariants,
     replace process sections with a pointer to the harness rules.
   - `CONTEXT.md` — fill in current state from the audit; decisions only if stated
     by the owner or written in existing docs.
   - `specs/000-template.md`
   - `.github/workflows/ci.yml` — set the real install/lint/typecheck/test commands.
   - `.github/pull_request_template.md`, `.publicignore`
4. **Retire duplicates**: if the project has its own workflow docs or skills
   that overlap with the harness, list them and propose what to delete or keep
   (don't delete without approval).
5. Make sure `.gitignore` covers `.env`, `.env.*` (except `.env.example`) and
   `evals/reports/`.
6. Run the gate locally, commit, then use the `ship` skill.
