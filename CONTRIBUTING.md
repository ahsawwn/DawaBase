# Contributing to DawaBase

Thanks for helping build the open, free medicine database for Pakistan.

## Branch model

- `main` — protected, production only. Receives merges from `develop`.
- `develop` — integration branch. All feature work targets this.
- `feature/*` — new features, branched off `develop`.
- `fix/*` — bug fixes, branched off `develop`.
- `chore/*` — tooling/deps/config, branched off `develop`.
- `docs/*` — documentation only, branched off `develop`.

**PRs go to `develop`, not `main`.**

Merge style: fast-forward when possible, otherwise `--no-ff` with a merge
commit named `chore: merge <branch> into develop`.

## Commit messages

We use [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` — a new feature
- `fix:` — a bug fix
- `chore:` — tooling, dependencies, config
- `docs:` — documentation only
- `refactor:` — code change that neither fixes a bug nor adds a feature
- `test:` — adding or correcting tests
- `ci:` — CI/CD configuration

One concern per commit. Lowercase subject, no trailing period.

## Local setup

- Never commit `.env` — only `.env.example`.
- Run `pnpm db:up` before starting the API.
- Run `pnpm --filter api exec prisma generate` after schema changes.

## Who to ask

- Maintainer: Ahsan (@ahsawwn)
- Contributors: (to be added)
