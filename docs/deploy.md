# Deploying DawaBase API

The API ships as a single Docker image (`apps/api/Dockerfile`) that runs
Prisma migrations and seeds the data source registry on startup, then
serves on port 3000. Three ways to run it:

## Render (recommended, free tier)

The live instance is **https://dawabase-api-77zf.onrender.com**, deployed from
`render.yaml` as a Blueprint that tracks the `main` branch with auto-sync on:
every merge to `main` redeploys the API.

### Prerequisites

- A Render account (free). Render asks for a card on file before it creates
  Blueprint resources, even on free plans.
- The GitHub repo connected to Render (Render asks for access the first time).

### Steps (dashboard)

1. Go to https://dashboard.render.com/blueprints
2. Click **New Blueprint Instance**.
3. Connect your GitHub and select `ahsawwn/DawaBase`. Choose the `main` branch.
4. Render reads `render.yaml` and shows two resources:
   - `dawabase-api` — a free Docker web service built from `apps/api/Dockerfile`
   - `dawabase-db` — a free Postgres database, wired in as `DATABASE_URL`
5. Click **Apply**.
6. Wait for the build and deploy (about 5 minutes the first time).
7. Copy the web service URL from the dashboard. Render may add a suffix to the
   names (ours is `dawabase-api-77zf`).
8. Nothing to seed by hand: the container runs `prisma migrate deploy` and
   `seed:sources` on every start, so the 8 data sources are there after the
   first deploy.
9. Check it: `curl https://<your-service>.onrender.com/v1/health` → expect
   `{"status":"ok","service":"dawabase-api","db":"up"}`.

### Steps (Render CLI)

The same deploy from a terminal, as used for the live instance:

```bash
render blueprints validate ./render.yaml
render blueprints create --repo https://github.com/ahsawwn/DawaBase --branch main --name dawabase
render blueprints approve <blueprint-id>
```

### Notes

- **Cold starts.** The free web service sleeps after ~15 minutes idle; the next
  request takes 30–60 seconds while it starts (see below). The mobile app's
  timeouts allow for this.
- **One instance**, no auto-scaling.
- **Free database.** Small storage limits (see Render's pricing page), and Render
  deletes free databases after a time limit: the live one shows
  `expiresAt: 2027-01-20`. Upgrade it or move the data before then.
- **Startup time.** Each start runs `prisma migrate deploy` and `seed:sources`
  (about 5 s) before the API listens; on the live instance the API was listening
  about 15 s after migrations finished checking.
- **Importing data** into the live database is done from a local checkout with
  the database's External URL; see [importing.md](importing.md).

### If the deploy fails

- Open the service in the dashboard → **Logs**, or run
  `render logs -r <service-id>`.
- `need_payment_info` from `render blueprints validate`: add a card under
  Workspace Settings → Billing.
- `DATABASE_URL` missing: the `fromDatabase` link in `render.yaml` didn't
  resolve; check that the database name in `render.yaml` matches the database.
- Prisma migration errors: migrations are read from `apps/api/prisma/migrations`
  inside the image; a failed migration stops the container before Nest starts.
  Fix the migration and redeploy rather than editing the database by hand.
- API up but data missing: `/v1/health` returns HTTP 200 even when the database
  is unreachable, so Render's health check still passes. Check the `db` field in
  the response: `"up"` or `"down"`.

## Zeabur (alternative, $5/mo free credit)

1. Push the repo to GitHub.
2. In Zeabur, create a new project and import the repo.
3. Add a service from `apps/api/Dockerfile` and a Postgres service.
4. Set the API service's `DATABASE_URL` to the Postgres service's connection string.
5. Deploy; Zeabur builds the Dockerfile and runs the container.

## Self-hosting with Docker Compose

No external platform needed — runs the API against the same Postgres
container used for local development:

```bash
pnpm docker:api
```

This builds `apps/api/Dockerfile` and starts both `db` and `api` via the
`api` Compose profile. The API listens on `http://localhost:3000`.

## Data source registry

Imports with a `sourceCode` need the `DataSource` registry. The Docker
image seeds it on every start. If you deploy without the image, run this
after the first `prisma migrate deploy`:

```bash
pnpm --filter api seed:sources
```

It adds only the registry, no medicines, and is safe to repeat. Each run
resets the registered sources to the values in
`apps/api/prisma/data-sources.ts`, so change them there rather than in the
database. Sources you added yourself are left alone.

Don't run `prisma db seed` in production: it also adds 29 demo medicines.

## Free-tier cold starts

Render's and Zeabur's free tiers sleep the service after ~15 minutes of
inactivity. The first request after a sleep triggers a cold start and can
take 30–60 seconds to respond — this is expected, not a bug. Subsequent
requests are fast until the service goes idle again.
