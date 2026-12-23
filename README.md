# DawaBase

The open, free medicine database for Pakistan.

[![CI](https://github.com/ahsawwn/DawaBase/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/ahsawwn/DawaBase/actions/workflows/ci.yml)
[![Latest release](https://img.shields.io/github/v/release/ahsawwn/DawaBase)](https://github.com/ahsawwn/DawaBase/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

DawaBase is an open REST API for Pakistani medicine data: brands, generics,
categories, manufacturers and dosage forms, with a link to the source of every
imported record. It exists because no free, open API for this data exists:
every hospital system, pharmacy app and student project re-types the same
brand, generic and category information from PDFs. The repo holds the API
(NestJS + Prisma + PostgreSQL) and a Flutter app, both MIT-licensed and
deployable on free tiers.

## Try it

The API runs at **https://dawabase-api-77zf.onrender.com**, no key needed:

```bash
curl https://dawabase-api-77zf.onrender.com/v1/health
curl "https://dawabase-api-77zf.onrender.com/v1/medicines?q=axesom"
curl https://dawabase-api-77zf.onrender.com/v1/stats
```

Interactive docs: https://dawabase-api-77zf.onrender.com/docs

It runs on Render's free tier, which sleeps after about 15 minutes idle: the
first request after that can take 30–60 seconds while it wakes up.

**Android app:** download `app-release.apk` from the
[latest release](https://github.com/ahsawwn/DawaBase/releases/latest) on your
phone and open it. Android asks you to allow installs from your browser or
file manager the first time. There is no Play Store or iOS build yet.

The data is early. The live API has 80 medicines, 20 each from Highnoon
Laboratories, GSK Pakistan, DRAP's price index and Getz Pharma. 11 of them are
verified. The source CSVs are in
[`apps/api/prisma/import/`](apps/api/prisma/import/).
**Don't use the data for medical decisions.**
Check `verified` and `source` on each medicine before relying on it.

## What's inside

| Component | What | Docs |
| --- | --- | --- |
| `apps/api` | NestJS + Prisma + PostgreSQL REST API, Swagger at `/docs` | [docs/deploy.md](docs/deploy.md) |
| `apps/mobile` | Flutter app: search, dosage form filter, browse, detail | [apps/mobile/README.md](apps/mobile/README.md) |
| Import pipeline | CSV import with provenance, dry runs and a verify workflow | [docs/importing.md](docs/importing.md), [docs/curation/](docs/curation/README.md) |
| ADRs | Architecture decision records | [docs/decisions/](docs/decisions/) |

## API quick reference

- `GET /v1` — API metadata
- `GET /v1/health` — health check; the body reports `db: "up"` or `"down"`
- `GET /v1/medicines?q=&genericId=&manufacturerId=&categoryId=&dosageForm=&verified=&source=&limit=&offset=&sort=&order=` — search and list medicines
- `GET /v1/medicines/:id` — medicine detail, with provenance
- `GET /v1/generics` · `GET /v1/generics/:id` — generics; detail includes `medicines[]`
- `GET /v1/categories` · `GET /v1/categories/:id` — categories; detail includes `medicines[]`
- `GET /v1/manufacturers` · `GET /v1/manufacturers/:id` — manufacturers; detail includes `medicines[]`
- `GET /v1/sources` · `GET /v1/sources/:code` — data sources with `medicineCount`; detail lists their medicines
- `GET /v1/stats` — dataset counts by source, category and dosage form, plus the last import
- `GET /v1/imports?limit=&offset=&status=` · `GET /v1/imports/:id` — import history, newest first; detail includes the error log
- `GET /v1/search?q=&limit=` — unified search across medicines, generics and manufacturers
- `GET /docs` — Swagger UI

`verified=true` returns only human-verified medicines; `source=manufacturer-highnoon`
returns only medicines from one data source.

### Pagination and sorting

All list endpoints return a paginated envelope:

```json
{ "items": [], "total": 0, "limit": 20, "offset": 0, "hasMore": false }
```

`/v1/medicines` supports:

- `limit` — page size, 1-100, default 20
- `offset` — page offset, default 0
- `sort` — one of `name`, `pricePkr`, `createdAt`, `updatedAt` (default `name`)
- `order` — `asc` or `desc` (default `asc`)

`/v1/generics`, `/v1/categories`, `/v1/manufacturers` return all rows in one
page (`limit` = `total`, `offset` = `0`, `hasMore` = `false`).

### Errors

Errors use a uniform envelope with a correlation id:

```json
{
  "error": { "code": "BAD_REQUEST", "message": "Validation failed", "details": ["sort must be one of the following values: name, pricePkr, createdAt, updatedAt"], "status": 400 },
  "requestId": "31f21d98-e995-421e-b158-07dfd47c8caf"
}
```

```json
{
  "error": { "code": "NOT_FOUND", "message": "Medicine with id 999999 not found", "status": 404 },
  "requestId": "28e9d42f-766e-470a-b267-73766fa91f1c"
}
```

`requestId` echoes the `X-Request-Id` request header, or a generated UUID
when none is sent — every response carries it back in the `x-request-id`
header too.

### Rate limits

Rate limit: 100 requests / minute per IP. Health endpoint is exempt. On
exceeding, API responds 429 with `Retry-After` header. Override with
`RATE_LIMIT` env var for non-production.

## Run it locally

Prerequisites: Node.js 20, pnpm, Docker, and the Flutter SDK for the app.

```bash
git clone https://github.com/ahsawwn/DawaBase.git
cd DawaBase
pnpm install
pnpm db:up                                  # Postgres via Docker
cp apps/api/.env.example apps/api/.env
pnpm --filter api exec prisma migrate deploy
pnpm --filter api exec prisma db seed       # 29 sample medicines
pnpm dev:api                                # http://localhost:3000
```

```bash
curl "http://localhost:3000/v1/medicines?q=panadol"
```

Open [docs/api.http](docs/api.http) in VS Code with the REST Client extension
to run every endpoint with one click.

### Mobile app

In another terminal, with the API running:

```bash
cd apps/mobile
flutter pub get

# Android emulator:
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000
# iOS simulator:
flutter run --dart-define=API_BASE_URL=http://localhost:3000
# Physical Android device on same Wi-Fi (replace with your laptop IP):
flutter run --dart-define=API_BASE_URL=http://192.168.1.10:3000
```

Without `--dart-define`, the app uses `http://10.0.2.2:3000` (the Android
emulator default), which is what `pnpm dev:mobile` runs.

On a physical device, Windows Firewall may block port 3000 — allow Node.js in
Windows Defender Firewall once.

Plain HTTP is allowed only in Android debug builds and for local addresses on
iOS; release builds need an HTTPS API.

Release APK pointed at the live API (PowerShell, from `apps/mobile`):

```powershell
.\scripts\build-release.ps1 -ApiUrl https://dawabase-api-77zf.onrender.com
# → build/app/outputs/flutter-apk/app-release.apk
```

The app waits up to 60 seconds for a response, so the first request after the
free-tier API has been idle (a 30–60 second cold start) still succeeds.

The latest APK is attached to the
[v0.2.0 release](https://github.com/ahsawwn/DawaBase/releases/tag/v0.2.0):
search, browse, filters and community prescription reading.

### Checks and tests

```bash
pnpm --filter api test                      # unit tests (source adapters)
pnpm --filter api test:e2e                  # needs the seeded dev database

cd apps/mobile
flutter analyze
flutter test
dart run build_runner build                 # after changing a freezed model
```

## Data provenance

Every medicine can carry a traceable origin (`DataSource`) with a source URL
and a human verification flag — imports never overwrite a verified record.
Data comes only from public manufacturer, government and industry pages,
with a link to the source on every imported medicine. If a source asks us to
remove its data, we do so within 24 hours. New imports are served straight
away with `verified: false` until a curator checks them.

- [ADR-0005](docs/decisions/0005-data-provenance.md) — the provenance model
- [ADR-0006](docs/decisions/0006-data-sourcing-policy.md) — which sources
  are allowed, and what happens when they disagree
- [Curation guide](docs/curation/README.md) — how to go from a source to
  verified medicines
- [Import format](docs/importing.md) — CSV columns, dedup rules and import
  options
- [ADR-0008](docs/decisions/0008-data-refresh-policy.md) — automated refresh
  from sources with adapters

### Seeding and importing data

```bash
pnpm db:up
pnpm --filter api exec prisma migrate deploy
pnpm --filter api exec prisma db seed
pnpm --filter api run data:import prisma/import/demo.csv --dry-run --diff   # preview
pnpm --filter api run data:import prisma/import/demo.csv
```

The 29 seed medicines have no source and are unverified: they are sample
data, not checked facts. `demo.csv` matches the seed, so on a freshly seeded
database every row is skipped. Don't mark demo medicines as verified.

(The import script is called `data:import` because pnpm has a built-in
`import` command of its own. The CSV path is relative to `apps/api`, since
`--filter` changes the working directory there.)

For current totals, including how many medicines are verified and where they
came from, see `GET /v1/stats`; `GET /v1/imports` lists every import.

## Data refresh

Sources with automated adapters (Getz Pharma, GSK Pakistan, Highnoon
Laboratories) refresh weekly via GitHub Actions. Run a refresh manually:

```bash
pnpm --filter api run data:refresh --source=manufacturer-getz
```

Health check a source without importing:

```bash
pnpm --filter api run data:refresh --source=manufacturer-getz --health
```

A refresh only updates medicines already imported; new products are
reported, not added. Freshness is exposed on `/v1/sources` (`lastFetchedAt`,
`healthStatus`) and `/v1/stats` (`staleCount`, `lastRefreshAt`). These
sources publish no prices, so a recent refresh doesn't mean prices are
current. See [ADR-0008](docs/decisions/0008-data-refresh-policy.md).

## Deploy

See [docs/deploy.md](docs/deploy.md) for deploying to Render, Zeabur, or
self-hosting with Docker. The live API deploys from `main` via
[render.yaml](render.yaml).

## Tech stack

| Layer   | Stack                                                 |
| ------- | ----------------------------------------------------- |
| API     | NestJS 10, Prisma 5, PostgreSQL 16, @nestjs/swagger   |
| Mobile  | Flutter, Riverpod, Dio, go_router, freezed            |
| DB      | Docker Compose (postgres:16-alpine + adminer)         |
| Docs    | OpenAPI generated by @nestjs/swagger, served at /docs |
| CI      | GitHub Actions: API typecheck, lint, build, e2e; mobile analyze, test |

## Project structure

```
apps/
  api/            NestJS REST API (TypeScript)
  mobile/         Flutter app
packages/         future shared SDKs
docs/
  decisions/      ADRs
  curation/       curation guide, verify checklist, batch template
  openapi/        generated spec (later)
infra/
  docker/         compose files (later)
```

## Roadmap

- ✅ Phase 0 — monorepo, NestJS and Flutter scaffolds, Postgres via Docker
- ✅ Phase 1 — domain models, read endpoints, seed data
- ✅ Phase 2 — production Dockerfile, CI, Render config; API hardening (pagination, sorting, rate limiting, caching, request ids, error envelope, unified search, e2e tests)
- ✅ Phase 3 — CSV import pipeline and data provenance
- ✅ Phase 4 — import tooling, stats and import history, data sourcing policy, first real data (Highnoon)
- ✅ Phase 5 — mobile app v1 (search + detail)
- ✅ Phase 6 — live API on Render, Android APK release (v0.1.0)
- ✅ Phase 7 — mobile browse screens and dosage form filters
- ✅ Phase 8 — mobile redesign: themes, motion, accessibility
- ✅ Phase 9 — community prescription reading; Android release v0.2.0
- 🚧 Next — more real data, an admin panel, Play Store release

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the branch model, commit
conventions and local setup. PRs go to `develop`, with
[Conventional Commits](https://www.conventionalcommits.org/).

## License

MIT — see [LICENSE](LICENSE).
