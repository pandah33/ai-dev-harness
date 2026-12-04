# Layer 0 — Spec-driven development

## Context layers

| Layer | File | Owner | Changes |
|-------|------|-------|---------|
| 0 | `rules/*.md` (this plugin) | Harness | Rarely, via PR on the harness |
| 1 | `CLAUDE.md` in the project | Project | When the stack or invariants change |
| 2 | `CONTEXT.md` in the project | Project | End of every session that changed something |
| 3 | `specs/NNN-slug.md` | Feature | Per change |

Agents load layers top-down and stop at the most specific one that answers the
question. Lower layers never contradict higher ones.

## Spec lifecycle

`draft` → `approved` → `building` → `in-review` → `done` (or `dropped`).

- A spec is **approved** only when the owner says so.
- Every spec has testable **acceptance criteria**. If a criterion can't be
  checked by a test, an eval or a manual step written in the spec, rewrite it.
- The spec lists what is **out of scope**. Builders don't touch anything else.
- Acceptance criteria and scope change only with the owner's approval. A builder that has to
  diverge records it under "Build notes" and flags it; it never rewrites the criteria itself.

Template: `templates/project/specs/000-template.md`.
