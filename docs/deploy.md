# Deploying DawaBase API

The API ships as a single Docker image (`apps/api/Dockerfile`) that runs
Prisma migrations on startup, then serves on port 3000. Three ways to run it:

## Render (recommended, free tier)

1. Fork or push this repo to your own GitHub account.
2. In the Render dashboard, choose **New > Blueprint** and point it at the repo.
3. Render reads `render.yaml` at the repo root and provisions:
   - `dawabase-api` — a free web service built from `apps/api/Dockerfile`
   - `dawabase-db` — a free Postgres database, wired into the service via `DATABASE_URL`
4. Click **Apply**. Render builds the image, runs migrations, and starts the API.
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

## Free-tier cold starts

Render's and Zeabur's free tiers sleep the service after ~15 minutes of
inactivity. The first request after a sleep triggers a cold start and can
take 30–60 seconds to respond — this is expected, not a bug. Subsequent
requests are fast until the service goes idle again.
