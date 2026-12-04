---
name: spec
description: Turn a feature idea, bug or change request into an approved spec in specs/ before any code is written. Use whenever the user asks for a new feature, fix or refactor bigger than a typo.
---

# Write a spec

1. Read `CLAUDE.md` and `CONTEXT.md` of the project. Check `specs/` for a related
   spec to update instead of creating a duplicate.
2. If the request is a bad idea or too big, say so now and propose a smaller version.
3. Copy `templates/project/specs/000-template.md` (from the harness plugin) to
   `specs/NNN-<slug>.md`, NNN = next free number.
4. Fill it in. Keep it to one screen:
   - **Problem** in user terms, **Outcome** we want.
   - **Acceptance criteria**: each one testable (test, eval case, or a written manual check).
   - **Out of scope**: what we deliberately don't do.
   - **Risks / trade-offs** in plain words.
   - **`risk:`** `high` if it touches auth, permissions, row-level security, payments,
     migrations, data deletion or secrets; otherwise `normal`. It sets the models used.
5. Status `draft`. Show the spec to the owner and ask only what blocks approval
   (max 3 questions, each with a recommended default).
6. When the owner approves, set status `approved` and hand off to the `build` skill.
