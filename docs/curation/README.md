# Curating medicine data

How real medicines get into DawaBase. The rules behind these steps are in
[ADR-0006](../decisions/0006-data-sourcing-policy.md).

Above all: **if the source doesn't show it, leave it out.** Ten correct
medicines are worth more than hundreds of doubtful ones.

## Refresh or manual import?

- **Updating medicines already imported, from a source with an adapter**
  (`automated: true` on `GET /v1/sources`; today Getz, GSK and Highnoon):
  run `pnpm --filter api run data:refresh --source=<code>`. Read the report:
  "new on source" and "missing from source" need a curator.
- **Anything else** (a source without an adapter, new products from any
  source, or a one-off correction): build a CSV by hand and import it with
  `pnpm --filter api run data:import`, following the steps below.

Refresh never creates medicines, so new products always go through the
manual steps, including choosing a category. See
[ADR-0008](../decisions/0008-data-refresh-policy.md).

## 1. Check the source

The source needs to be in the registry (`GET /v1/sources`) and to meet the
rules in [ADR-0006](../decisions/0006-data-sourcing-policy.md):

- the page is public, with no login or paywall
- `robots.txt` doesn't tell crawlers to avoid it
- you copy facts only: no marketing text or images, and at most one
  sentence of description

No prior permission is needed. Note what you checked, and when, in the
source's guide.

| Source | Guide | Notes |
|--------|-------|-------|
| `manufacturer-highnoon` | [manufacturer-highnoon.md](sources/manufacturer-highnoon.md) | Product pages; no prices |
| `drap` | [drap.md](sources/drap.md) | Prices; the registry calls itself provisional |
| `manufacturer-gsk-pk` | [manufacturer-gsk-pk.md](sources/manufacturer-gsk-pk.md) | Product list; no pack sizes or prices |
| `manufacturer-getz` | [manufacturer-getz.md](sources/manufacturer-getz.md) | Product pages; no pack sizes or prices; 10-second crawl delay |

The other registered sources have no guide yet:

| Source | Why (checked 2026-12-22) |
|--------|--------------------------|
| `manufacturer-abbott-pk` | No product list found |
| `manufacturer-pfizer-pk` | No product list checked |
| `manufacturer-sanofi-pk` | Site didn't respond; the company is now Hoechst Pakistan |
| `ppma` | Lists member companies; no products found |

If a source asks for its data to be removed, do it within 24 hours; see
ADR-0006.

## 2. Build the CSV

1. Copy [BATCH_TEMPLATE.csv](BATCH_TEMPLATE.csv) to
   `apps/api/prisma/import/real-<source-code>-<number>.csv`, for example
   `real-drap-001.csv`.
2. Fill in the comment block at the top.
3. Add one row per medicine, following the source's guide. Use one source
   per file.

Write values the same way every time, because small differences create
duplicate medicines:

| Column | Write it like this |
|--------|--------------------|
| `name` | Brand name only, without strength or form: `Panadol` |
| `generic` | Ingredient names, joined with ` + `: `Amoxicillin + Clavulanic Acid` |
| `manufacturer` | Exactly as in `GET /v1/manufacturers`, if it's already there |
| `strength` | With a space before the unit: `500 mg`, `120 mg/5 ml` |
| `packSize` | `10 tablets`, `60 ml` |
| `pricePkr` | Digits only, no `Rs` or commas: `1686.52` |
| `category` | One of the categories in [categories.md](categories.md), chosen by the curator |

**Use one row per medicine, not per pack.** Name, manufacturer, strength
and form identify a medicine; pack size doesn't. If a source lists several
packs, choose one and note the choice in the comment block. If you include
more than one, each row overwrites the one before it.

Every column is described in [importing.md](../importing.md).

## 3. Preview

```bash
pnpm --filter api run data:import prisma/import/real-<source-code>-001.csv --dry-run --diff
```

Nothing is written. Check that:

- there are no errors
- new medicines show `create`; an unexpected `update` means that medicine
  is already in the database
- there are no source-disagreement warnings you can't explain

Have someone confirm the preview before you import.

## 4. Import

```bash
pnpm --filter api run data:import prisma/import/real-<source-code>-001.csv --strict --batch-name "batch-1-<source-code>"
```

`--strict` undoes the whole import if any row fails. Note the batch number
it prints: `GET /v1/imports/<batch number>` shows the result, although the
API can take a minute to catch up.

Then run the same command again with a different batch name. Every row
should be skipped.

## 5. Verify

Imported medicines start as unverified. Check them against the source with
the [verification checklist](verify.md).

## Correcting a verified medicine

Imports never change verified medicines. Un-verify it, fix the CSV, import
again, then re-verify:

```bash
pnpm --filter api run verify <medicine-id> --unverify --by=<your-initials>
```
