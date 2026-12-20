# 0001. Use NestJS + Prisma + PostgreSQL for the DawaBase API

## Context

DawaBase aims to run mostly on free hosting tiers, stay open-source, and
support a small, changing team of volunteer contributors. TypeScript was
chosen as the backend language to maximize the pool of contributors who can
pick up the codebase quickly.

## Decision

The API is built with NestJS 10, Prisma 5, and PostgreSQL 16, managed in a
pnpm workspace alongside the Flutter mobile app.

## Consequences

- Contributors need Node.js and TypeScript familiarity.
- pnpm 10+ requires `pnpm.onlyBuiltDependencies` to be set for
  `@nestjs/core`, `prisma`, `@prisma/*`, and `esbuild`, since pnpm no longer
  runs install scripts for dependencies by default.
