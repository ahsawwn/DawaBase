# DawaBase API — production Dockerfile
# Multi-stage: build with full deps, then copy dist + node_modules into a
# fresh runtime image.

FROM node:20-alpine AS builder
WORKDIR /app

# Prisma's query engine needs OpenSSL; Alpine doesn't ship it by default.
RUN apk add --no-cache openssl

# Install pnpm
RUN corepack enable

# Copy workspace files (root + api package)
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/package.json

# Install all deps (including dev, needed for build + prisma generate)
RUN pnpm install --frozen-lockfile

# Copy api source + prisma
COPY apps/api ./apps/api

# Generate Prisma client and build the API
RUN pnpm --filter api exec prisma generate
RUN pnpm --filter api build

# ---------- Runtime image ----------
FROM node:20-alpine AS runtime
WORKDIR /app

RUN apk add --no-cache openssl
RUN corepack enable
# Non-root user
RUN addgroup -S app && adduser -S app -G app

COPY --chown=app:app package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY --chown=app:app apps/api/package.json apps/api/package.json

# node_modules (including the generated Prisma client, which pnpm hoists
# into the root .pnpm store) come straight from the builder — re-running
# a --prod install here would miss the generated client, since `prisma
# generate` requires the "prisma" devDependency. --chown so the non-root
# "app" user can write Prisma's engine cache at migrate-deploy time.
COPY --from=builder --chown=app:app /app/node_modules ./node_modules
COPY --from=builder --chown=app:app /app/apps/api/node_modules ./apps/api/node_modules

# Copy built output + prisma schema + migrations
COPY --from=builder --chown=app:app /app/apps/api/dist ./apps/api/dist
COPY --from=builder --chown=app:app /app/apps/api/prisma ./apps/api/prisma

USER app

EXPOSE 3000

# Run migrations, seed the DataSource registry (idempotent, no demo data), then start
CMD ["sh", "-c", "pnpm --filter api exec prisma migrate deploy && pnpm --filter api seed:sources && node apps/api/dist/main.js"]
