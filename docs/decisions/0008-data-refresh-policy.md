# 0008. Data refresh policy

## Context

Until now every medicine came from a CSV that a curator built by hand and
imported with `data:import` ([ADR-0006](0006-data-sourcing-policy.md)). That
is auditable, but it doesn't keep data current:

- sources change, and nobody notices until someone looks again;
- a source can redesign its pages, and nothing reports it;
- the API can't say how old a record is, or whether its source still lists it.

The CSV itself is worth keeping. It is the audit trail of what was imported,
and the only way in for sources that can't be read automatically.

## Decision

### Adapters produce the same CSV

A source adapter is a module per source with one interface (`fetchIndex`,
`healthCheck`, `listProducts`, `fetchDetails`, `parse`), in
`apps/api/src/adapters/`. A shared writer turns its records into the CSV
format of [importing.md](../importing.md), which goes through the normal
`ImportService` import. CSV stays the ingest format: adapters automate
producing it, they don't replace it.

Adapters use plain HTTP and HTML parsing only: no headless browsers. They
identify themselves with a `DawaBase` User-Agent and honour robots.txt and
its crawl delay. A source that needs JavaScript doesn't get an adapter.

Phase 13 has adapters for Getz Pharma, GSK Pakistan and Highnoon
Laboratories.

### Refresh is update-only

`pnpm --filter api run data:refresh --source=<code> | --all` never creates
medicines. It matches what the source lists against the medicines already
stored for that source, by name, manufacturer, strength and form, and
imports only the matches. The rest is reported for a curator:

- **new on source:** products the source lists that the database doesn't have;
- **missing from source:** stored medicines the source no longer lists
  (possibly discontinued);
- **skipped by the parser:** entries the adapter couldn't turn into a record
  (combinations, forms the schema lacks), with the reason.

Adding a new product stays a curation step: a curator chooses the rows and
assigns the category ([categories.md](../curation/categories.md)).

### Curated values are kept

The refresh writes only the columns the source provides. Everything else
(category, description, and fields the source doesn't show) is copied from
the stored record, because an empty CSV column clears the stored value. Where
a curator reused an existing generic name for the same ingredient
(`Montelukast sodium` → `Montelukast`), the stored name is kept. A refresh
of an unchanged source therefore makes no updates, and each adapter is
accepted only when a dry run against the curated data shows 0 updates.

### Health checks run before parsing

Each adapter checks that its index pages still have the expected structure,
for example at least 10 products and a known marker. A failed check, a fetch
error, or a page whose structure changed stops the refresh before anything is
imported, and records a FAILED `ImportBatch` for the source, with the reason
in its error log. A silently changed source can't import garbage.

### Schedule

A GitHub Actions workflow (`.github/workflows/data-refresh.yml`) runs
`data:refresh --all` every Monday at 06:00 UTC and on demand. A failed source
makes the run fail, which GitHub reports in the Actions tab; there is no
other alerting. `data:refresh --source=<code>` can always be run by hand.

### Freshness comes from what is already stored

No schema change. Freshness is derived from `ImportBatch` and
`Medicine.lastSyncedAt`:

- `GET /v1/sources` and `/v1/sources/:code`: `automated`, `lastFetchedAt`,
  `lastError`, `lastErrorAt`, `healthStatus` and `staleMedicineCount`.
- `GET /v1/stats`: `staleCount` and `lastRefreshAt`.
- `GET /v1/medicines?stale=true`: medicines never synced, or not synced for
  `SYNC_STALE_DAYS` (default 30).

`healthStatus` is OK when the source's last batch succeeded within
`SOURCE_HEALTH_WARN_DAYS` (default 8: a weekly run plus a day), WARN when
that batch is older or only partly succeeded, FAIL when it failed, and
UNKNOWN when the source has no batch. Manual imports count.

The import sets `lastSyncedAt` only on rows it changes. After a refresh, the
refresh CLI also sets it on matched rows the source confirmed unchanged,
verified ones included, so that `lastSyncedAt` means "last seen at the
source". The manual `data:import` path is unchanged.

### Manual import stays first-class

Sources without adapters, one-off imports and new products use the manual
CSV path and `data:import`, exactly as before. It isn't deprecated.

### Prices are not refreshed

Automated refresh (Phase 13) keeps the medicine catalogue fresh: new
products appear in "new on source" reports, discontinued products appear in
"missing from source" reports, and structure changes are caught by health
checks. **Prices do not refresh** from GSK, Getz or Highnoon: those sources
don't publish per-SKU prices. Prices update only through the DRAP manual
import (Phase 10) or future adapters for price-bearing sources. A DRAP
adapter is deferred to a later phase: the price index is paginated (about
1,114 pages), it was down for maintenance when checked on 2026-12-23, and
monthly suits it better than weekly.

So a recent `lastFetchedAt` on `/v1/sources/{code}` means the catalogue was
checked recently. It does not mean the prices are current.

## Consequences

- Every adapter needs unit tests against saved, trimmed pages
  (`apps/api/test/fixtures/`), including a test that it reproduces the
  curated CSV. A parser that silently imports garbage is the failure this
  guards against.
- GitHub Actions cron is best effort: runs can start late or be skipped. A
  missed run shows only as WARN health and growing stale counts; nothing
  alerts.
- Health checks catch common changes (product count, marker text, missing
  sections), not all. Spot-check the report after each refresh, especially
  "missing from source".
- A refresh updates unverified records through the normal import rules.
  Verified records are still skipped (ADR-0006); a change on one shows in the
  report and needs a curator.
- Adapters need maintenance: when a manufacturer redesigns its site, its
  adapter has to be updated. Budget one to two hours per redesign.
- The weekly workflow writes to the production database, so the database URL
  is a repository secret.
