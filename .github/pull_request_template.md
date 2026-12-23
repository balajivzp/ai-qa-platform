<!-- Implements GIT.md 6.2 (title and description) and 15 (author checklist).
     The PR title must follow Conventional Commits: it becomes the squash-merge commit subject. -->
## What
<!-- One or two sentences: what changed. -->

## Why
<!-- The reason or ticket (ORD-123). -->

## How it was tested
<!-- Tests added, manual checks. For UI changes add a screenshot or preview URL. -->

## Notes for reviewers
<!-- Where to look first. Backwards compatible? How to roll back (database/API changes)?
     Call out risky areas: auth, payments, migrations, personal data.
     AI assistance (GIT.md 6.4): say if AI wrote or shaped this, and that you read and verified it. -->

## Checklist
- [ ] One task, under about 400 changed lines, no refactor mixed with a feature
- [ ] Title follows `<type>(<scope>): <subject>`; breaking changes marked `BREAKING CHANGE:` with a migration note
- [ ] I read my own diff: no debug code, commented-out code, unrelated files
- [ ] Tests added or updated; no test, lint rule, type check or CI step disabled or weakened
- [ ] No secrets, `.env` files, personal data or build output; lockfile committed
- [ ] Every new dependency and API was checked to exist
- [ ] Docs / CLAUDE.md updated if behaviour or commands changed
