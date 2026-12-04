---
name: review
description: Run the independent judge agents on the current branch or an open PR and summarise the verdicts. Use when asked to review, audit or check a change.
---

# Review a change

1. Find the base (`main` by default) and the spec linked to the branch or PR, if any.
2. Launch in parallel: `judge-code`, `judge-public`, and `judge-spec` if a spec exists.
3. Merge findings, drop duplicates, rank most severe first.
4. Report: overall verdict (worst of the judges), the must-fix list, then the rest.
   Don't fix anything unless the owner asks.
