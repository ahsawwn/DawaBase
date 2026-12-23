# Roadmap

Where DawaBase is and what comes next. Phases are merged into `develop` and
released to `main`; the [changelog](../CHANGELOG.md) lists what each release
contains.

## Done

| Phase | What | Decisions |
| --- | --- | --- |
| 0 | Monorepo, NestJS and Flutter scaffolds, Postgres via Docker, health check | [ADR-0001](decisions/0001-backend-stack.md), [ADR-0002](decisions/0002-material-ui.md) |
| 1 | Domain models (Medicine, Generic, Category, Manufacturer), read endpoints, 29 sample seed medicines | [ADR-0003](decisions/0003-domain-schema.md), [ADR-0004](decisions/0004-dosage-form-enum.md) |
| 2 | Production Dockerfile, CI, Render config, Swagger annotations; API hardening: pagination, sorting, rate limiting, caching, request ids, error envelope, unified search, e2e tests | |
| 3 | CSV import pipeline, DataSource registry, provenance fields, verify CLI, `/v1/sources` | [ADR-0005](decisions/0005-data-provenance.md) |
| 4 | Import dry run, diff and strict modes; `/v1/stats` and `/v1/imports`; data sourcing policy; curation guide; first real data (20 Highnoon medicines) | [ADR-0006](decisions/0006-data-sourcing-policy.md) |
| 5 | Mobile app v1: search and detail | [ADR-0002](decisions/0002-material-ui.md) |
| 6 | Live API on Render; Android APK, release [v0.1.0](https://github.com/ahsawwn/DawaBase/releases/tag/v0.1.0) | |
| 7 | Mobile browse screens (generics, categories, manufacturers) and dosage form filters | |
| 8 | Mobile redesign: design tokens, light and dark themes, skeletons, motion, accessibility | |
| 9 | Community prescription reading: upload, readings, votes, verification, comments, moderation; release [v0.2.0](https://github.com/ahsawwn/DawaBase/releases/tag/v0.2.0) | [ADR-0007](decisions/0007-prescription-reading.md) |

## Current status

- **API:** live at https://dawabase-api-77zf.onrender.com on Render's free
  tier, deployed from `main`.
- **Data:** 80 medicines, 20 each from Highnoon Laboratories, GSK Pakistan,
  DRAP's price index and Getz Pharma; 11 verified. Current counts:
  `GET /v1/stats`.
- **Mobile:** v0.2.0 APK: search, browse, filters, the redesign and
  community prescription reading.

## Next

Planned, not started:

- **More real data:** further manufacturer batches under the
  [sourcing policy](decisions/0006-data-sourcing-policy.md), and curator
  verification of what is already imported.
- **Admin panel:** a web interface for importing and verifying medicines,
  instead of the CLI.
- **DRAP adapter:** automated, monthly price refresh from DRAP's price
  index, the only price-bearing source so far
  ([ADR-0008](decisions/0008-data-refresh-policy.md)).
- **Play Store release:** a permanently signed build, published to the
  Play Store.

## Known gaps

- The free Render database expires on 2027-01-20; it needs a paid plan or a
  migration before then.
- `/v1/health` returns HTTP 200 even when the database is unreachable; only
  the body's `db` field shows it.
- The APKs (v0.1.0, v0.2.0) are signed with a development key, so the first
  permanently signed release won't install over them.
