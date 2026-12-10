# Layer 0 — Git workflow

- **Never push to `main` directly.** Work on a branch: `feat/<slug>`,
  `fix/<slug>`, `chore/<slug>`, `docs/<slug>`.
- **One topic per PR.** Link the spec in the PR description.
- **Conventional commits**, in English: `feat: add daily streak badge`.
- **No force-push, no `--no-verify`.** If a check blocks you, fix the cause.
- **CI must be green** before merge: public-hygiene check, lint, type-check,
  tests, and evals when the change touches an AI feature.
- **Merging is the owner's call.** Agents open PRs; they don't merge them.
- **No irreversible action without explicit approval**: creating or deleting
  repos, projects or databases, publishing, deploying to production, spending money.

## Enforced by `hooks/guard-bash.mjs`

| Blocked | Why |
|---------|-----|
| `git push` to `main`/`master` | Changes go through PRs |
| `git push --force` / `-f` | History is shared |
| `--no-verify` | Checks exist for a reason |
| `git commit` / `git push` with public-hygiene findings | Repo is public |
| `rm -rf` on `/`, `~` or `.git` | Unrecoverable |

## Adopting the harness on an existing project

CI must be green from the first PR. When a check fails on the existing code
(lint errors, type errors), don't enable it red and don't weaken it: enable only the
steps that pass, and open one spec per failing check to fix it and switch it on.

When a lint rule can't be fixed safely yet, set it to `warn` (never `off`), explain why in a
comment, and cap warnings at the current count (e.g. `eslint . --max-warnings N`) so the number
can only go down.
