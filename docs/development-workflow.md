# Development workflow

Appended to the master specification by the project owner. Applies to every contributor, human or agent
(Claude Code, Codex, or others).

## Repository

- `https://github.com/jtsmith509/valen` is the authoritative source for the project. Do not create a separate repository.
- `main` is the primary integration branch. Keep it working and buildable. Never force-push to `main`.
- Inspect the repository before initializing files. Do not overwrite existing work.

## Workflow

- Make small, coherent, descriptive commits.
- Push completed and tested work regularly.
- Use feature branches for substantial changes and open pull requests for major milestones.
- Commit dependency lockfiles (`pnpm-lock.yaml`).
- Never commit credentials, API keys, secrets or private environment variables.

## Documentation kept in sync with the code

| File | Purpose |
| --- | --- |
| `README.md` | Overview and setup |
| `CLAUDE.md` | Persistent Claude Code instructions |
| `AGENTS.md` | Instructions for other coding agents (Codex etc.) |
| `CHANGELOG.md` | Significant changes |
| `docs/game-design.md` | Complete master specification (design intent) |
| `docs/canonical-rules.md` | Authoritative *implemented* rules |
| `docs/roadmap.md` | Milestones |
| `docs/implementation-status.md` | Actual progress |
| `docs/known-issues.md` | Defects and limitations |
| `docs/decisions/` | Architecture and game-design decision records |

## Continuous integration

GitHub Actions (`.github/workflows/ci.yml`) runs on every push and pull request: dependency install, type
checking, linting, unit and engine-invariant tests, and the production build. A milestone is not complete
while its required tests fail.

## Code review cadence

Every pull request gets an independent Codex review before the owner is asked to merge:

1. When the PR is ready and CI is green, comment `@codex review` on it.
2. Address real findings with follow-up commits; answer the rest on their threads.
3. Then ask the owner for merge approval. After the owner approves, the agent that opened the PR merges it.

Never merge without the owner's explicit approval.

## Milestone reporting

At the end of each milestone: run all relevant tests, fix regressions, update `docs/implementation-status.md`,
record significant decisions, commit, push the branch, report the commit hash and pull request link, and
name the next milestone.

## Multi-agent collaboration

The repository is reviewed by other AI assistants and may be modified by Codex. Everything another agent
needs (objectives, architecture, implemented mechanics, unimplemented features, open design questions,
test coverage, current priorities) must live in the repository, never only in a chat history.

## Intellectual property and confidentiality

- Do not commit third-party copyrighted assets or confidential information.
- Do not reference the project's original creative inspiration in the repository.
- Keep all distributed branding and creative assets original.
- Do not add an open-source license or otherwise grant IP rights without explicit authorization from the owner.
- Do not deploy the application publicly without explicit authorization.
