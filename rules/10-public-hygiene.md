# Layer 0 — Public hygiene

Repositories and sites built with this harness are public. Before any commit,
push or deploy:

- **No secrets.** API keys, tokens, private keys, service-role keys, passwords.
  Secrets live in environment variables; only `.env.example` (with empty values)
  is committed.
- **No personal data.** No real emails, user records, database dumps or backups.
  Test fixtures use obviously fake data (`user@example.com`).
- **No hard-coded infrastructure IDs.** Project refs, database URLs and
  dashboard links come from env vars.
- **No invented numbers.** README, site copy and docs only state figures that
  can be traced to a source (a test run, an eval report, analytics).
- **Neutral wording.** Describe what the product does; avoid niche jargon a
  recruiter would not understand.
- **Figures have sources.** On a public site or README, every figure is registered with
  where it comes from (a command, a PR, a file), and a test fails on an unregistered one.
  A figure measured on an open PR says so.

## Enforcement

- `scripts/check-public.mjs` scans files for secrets, emails, infrastructure IDs
  and tracked `.env` files.
- The `guard-bash` hook runs it on staged files before `git commit` and
  `git push`, and blocks on findings.
- CI runs it on the whole repository.
- False positive? Add the exact line pattern to `.publicignore` with a comment
  explaining why. Never disable the check.
