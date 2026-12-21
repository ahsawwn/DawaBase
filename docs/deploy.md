# Deploying DawaBase API

The API ships as a single Docker image (`apps/api/Dockerfile`) that runs
Prisma migrations and seeds the data source registry on startup, then
serves on port 3000. Three ways to run it:

## Render (recommended, free tier)

1. Fork or push this repo to your own GitHub account.
2. In the Render dashboard, choose **New > Blueprint** and point it at the repo.
3. Render reads `render.yaml` at the repo root and provisions:
   - `dawabase-api` — a free web service built from `apps/api/Dockerfile`
   - `dawabase-db` — a free Postgres database, wired into the service via `DATABASE_URL`
4. Click **Apply**. Render builds the image, runs migrations, seeds the data sources, and starts the API.
5. Visit `https://<your-service>.onrender.com/v1/health` to confirm it's up.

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
