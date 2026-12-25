# Contributing to DhanFunded

Thank you for contributing to **DhanFunded**. Please follow these standards to keep the repository clean, secure, and auditable.

## Branch Strategy

- `main` — Stable, verified code.
- `develop` — Integrated development branch.
- `feature/*` — Individual feature development.
- `fix/*` — Bug fixes.
- `hotfix/*` — Critical production fixes.
- `release/*` — Release preparation branches.

## Commit Standards (Conventional Commits)

Every commit must be atomic, focused, and follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

- `feat(scope): add new capability`
- `fix(scope): resolve defect`
- `security(scope): harden auth or crypto`
- `perf(scope): optimize rendering or queries`
- `test(scope): add unit/integration/e2e tests`
- `docs: update documentation`
- `chore: update tooling or config`

## Pull Request Checklist

1. Run `npm run lint`, `npm run typecheck`, `npm run test`, and `npm run build`.
2. Ensure no secrets, `.env` files, or customer data are staged.
3. Update `DEVELOPMENT_PROGRESS.md` and `CHANGELOG.md` for meaningful changes.
4. Associate the PR with the relevant GitHub Issue.
5. Include testing results and remaining limitations in the PR description.
