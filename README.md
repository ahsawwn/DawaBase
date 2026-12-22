# DawaBase

[![CI](https://github.com/ahsawwn/DawaBase/actions/workflows/ci.yml/badge.svg)](https://github.com/ahsawwn/DawaBase/actions/workflows/ci.yml)
[![Latest release](https://img.shields.io/github/v/release/ahsawwn/DawaBase)](https://github.com/ahsawwn/DawaBase/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

The open, free medicine database for Pakistan.

## What is DawaBase?

No free, open API exists for Pakistani medicine data — every hospital
system, pharmacy app, and student project re-types the same brand,
generic, category, and manufacturer info from PDFs. DawaBase fixes this
with one clean, open-source REST API anyone can integrate.

## Try the live API

The API runs at **https://dawabase-api-77zf.onrender.com**, no key needed:

```bash
curl https://dawabase-api-77zf.onrender.com/v1/health
curl "https://dawabase-api-77zf.onrender.com/v1/medicines?q=axesom"
curl https://dawabase-api-77zf.onrender.com/v1/stats
```

Interactive docs: https://dawabase-api-77zf.onrender.com/docs

It runs on Render's free tier, which sleeps after about 15 minutes idle: the
first request after that can take 30–60 seconds while it wakes up.

## Download the app

The Android app (search and medicine detail, pointed at the live API) is on
the [latest release](https://github.com/ahsawwn/DawaBase/releases/latest):
download `app-release.apk` on your phone and open it. Android asks you to
allow installs from your browser or file manager the first time. There is no
Play Store or iOS build yet.

The data is early and not yet verified by a curator. **Don't use it for
medical decisions.**

## Quick start

```bash
git clone <repo-url>
cd dawabase
pnpm install
pnpm db:up
cp apps/api/.env.example apps/api/.env
pnpm dev:api
```

In another terminal:

```bash
pnpm dev:mobile
```

## Run the mobile app

What the app does:

- Search medicines by name, generic or manufacturer
- Filter search results by dosage form (tablet, capsule, syrup and more)
- Browse by generic, category or manufacturer: a generic lists every brand
  that contains it, a category its medicines, a manufacturer its products
- Medicine detail with its source link and verification status

Browse and the dosage form filter are newer than the
[v0.1.0 APK](https://github.com/ahsawwn/DawaBase/releases/tag/v0.1.0), which
has search and detail only; build from source to try them.

```bash
# Prereqs: Flutter SDK, a device/emulator, the API running on
# localhost:3000 (via `pnpm dev:api` and `pnpm db:up`)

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
emulator default), which is what `pnpm dev:mobile` runs. The production API is
`https://dawabase-api-77zf.onrender.com`.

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

Checks and code generation:

```bash
cd apps/mobile
flutter analyze
flutter test
dart run build_runner build   # after changing a freezed model
```

## API Endpoints

- `GET /v1` — API metadata
- `GET /v1/health` — health check (includes DB connectivity)
- `GET /v1/medicines?q=&genericId=&manufacturerId=&categoryId=&dosageForm=&limit=&offset=` — search/list medicines
- `GET /v1/medicines/:id` — medicine detail
- `GET /v1/generics` · `GET /v1/generics/:id` — generics list/detail (detail includes `medicines[]`)
- `GET /v1/categories` · `GET /v1/categories/:id` — categories list/detail (detail includes `medicines[]`)
- `GET /v1/manufacturers` · `GET /v1/manufacturers/:id` — manufacturers list/detail (detail includes `medicines[]`)
- `GET /v1/medicines?verified=true` — only human-verified medicines
- `GET /v1/medicines?source=manufacturer-gsk-pk` — only medicines from one DataSource
- `GET /v1/search?q=&limit=` — unified search across medicines, generics, manufacturers
- `GET /v1/sources` — list DataSources with `medicineCount`
- `GET /v1/sources/:code` — DataSource detail with its medicines
- `GET /v1/stats` — dataset counts by source, category and dosage form, plus the last import
- `GET /v1/imports?limit=&offset=&status=` — import history, newest first
- `GET /v1/imports/:id` — one import with its error log
- `GET /docs` — Swagger UI

Example search:

```bash
curl http://localhost:3000/v1/medicines?q=panadol
```

## Sorting and Pagination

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

## Error Responses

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

## Rate Limits

Rate limit: 100 requests / minute per IP. Health endpoint is exempt. On
exceeding, API responds 429 with `Retry-After` header. Override with
`RATE_LIMIT` env var for non-production.

## Testing

```bash
pnpm --filter api exec prisma db seed   # prerequisite: dev DB must be seeded
pnpm --filter api test:e2e
```

## Try it out

Open [docs/api.http](docs/api.http) in VSCode with the REST Client
extension to run every endpoint with one click.

## Deploy

See [docs/deploy.md](docs/deploy.md) for deploying to Render, Zeabur, or
self-hosting with Docker. Free-tier deployments sleep on idle — the first
request after a sleep may take ~30s to respond while the service wakes up.

## Seeding

```bash
pnpm db:up
pnpm --filter api exec prisma migrate dev
pnpm --filter api exec prisma db seed
```

The 29 seed medicines have NO source and are unverified. Use the import
pipeline for real data.

## Data provenance

Every medicine can carry a traceable origin (`DataSource`) and a human
verification flag — imports never overwrite a verified record. See
[ADR-0005](docs/decisions/0005-data-provenance.md) for the model.

Data comes only from public manufacturer, government and industry pages,
with a link to the source on every imported medicine. If a source asks us to
remove its data, we do so within 24 hours.
New imports are served straight away with `verified: false` until a curator
checks them:

- [ADR-0006](docs/decisions/0006-data-sourcing-policy.md) — which sources
  are allowed, and what happens when they disagree
- [Curation guide](docs/curation/README.md) — how to go from a source to
  verified medicines
- [Import format](docs/importing.md) — CSV columns and import options

### Importing data

```bash
pnpm db:up
pnpm --filter api exec prisma migrate deploy
pnpm --filter api exec prisma db seed
pnpm --filter api run import prisma/import/demo.csv --dry-run --diff   # preview
pnpm --filter api run import prisma/import/demo.csv
```

`demo.csv` is sample data that matches the seed, so on a freshly seeded
database every row is skipped. Don't mark demo medicines as verified.

(`pnpm --filter api <script>` resolves to pnpm's own `import` subcommand,
so these need the explicit `run`; the CSV path is relative to `apps/api`,
since `--filter` changes the working directory there.)

## Data status

DawaBase is at an early stage: the seed medicines are sample data, not
checked facts. For current totals, including how many medicines are
verified and where they came from, see `GET /v1/stats`:

```bash
curl http://localhost:3000/v1/stats
```

`GET /v1/imports` lists every import.

**Don't use this data for medical decisions.** Check `verified` and
`source` on each medicine before relying on it.

## Tech stack

| Layer   | Stack                                              |
| ------- | --------------------------------------------------- |
| API     | NestJS 10, Prisma 5, PostgreSQL 16, @nestjs/swagger  |
| Mobile  | Flutter, Riverpod, Dio, go_router                    |
| DB      | Docker Compose (postgres:16-alpine + adminer)        |
| Docs    | OpenAPI generated by @nestjs/swagger, served at /docs |

## Project structure

```
apps/
  api/            NestJS REST API (TypeScript)
  mobile/         Flutter app
packages/         future shared SDKs
docs/
  decisions/      ADRs
  openapi/        generated spec (later)
infra/
  docker/         compose files (later)
```

## Phases

- Phase 0 — repo scaffold, mobile scaffold, domain ADRs ✓
- Phase 1 — domain models, read-only resource endpoints, seed data ✓
- Phase 2 — production Dockerfile, CI, Render deploy config, Swagger cleanup ✓
- Phase 3 — CSV import pipeline and data provenance ✓
- Phase 4 — import tooling, data sourcing policy, first real data (Highnoon) ✓
- Phase 5 — Mobile app v1 (search + detail) ✓
- Phase 6 — live API on Render, Android APK release (v0.1.0) ✓
- Phase 7 — mobile browse screens (generics, categories, manufacturers) and dosage form filters ✓

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the branch model, commit
conventions, and local setup.

## License

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
