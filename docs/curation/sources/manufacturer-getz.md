# manufacturer-getz: Getz Pharma

## Source check

**Approved under [ADR-0006](../../decisions/0006-data-sourcing-policy.md)**,
for facts only.

- Public pages, no login. `robots.txt` allows everything but asks for
  `Crawl-delay: 10`, so fetch pages at least 10 seconds apart.
- Checked: 2026-12-22. An earlier check found the site blocking automated
  access; on this date plain `curl` requests returned the pages.

Copy facts only, never descriptions or images. The indication sections also
hold placeholder text ("Lorem ipsum").

## Product pages

<https://getzpharma.com/products/?country=pakistan>: the product list
filtered to Pakistan, 188 products on 2026-12-22. Without the filter the
list has 567 products from every country Getz sells in, with numbered
copies such as `advant-2` and `advant-10`. Always use the Pakistan filter.

Each card shows brand and generic and links to a page per product, e.g.
[Risek](https://getzpharma.com/product/risek/).

| Shown on the page | CSV column | Notes |
|-------------------|------------|-------|
| Brand | `name` | Leave out the trademark sign: `Risek®` becomes `Risek` |
| Generic Name | `generic` | Reuse the generic already in `GET /v1/generics` for the same ingredient |
| Available as | `dosageForm`, `strength` | Forms with a list of strengths, e.g. `Tablets: 8mg, 16mg` |
| Therapeutic Segment | none | Doesn't match our categories; leave `category` blank |

Pack sizes, prices and product codes aren't shown, so leave `packSize`,
`pricePkr` and `sourceRecordId` blank. Use the product's page as
`sourceUrl`.

### Gotchas

- One page lists several strengths, sometimes several forms. Add one row
  for each form and strength.
- A page can list a combination strength among single ones, e.g. Tasmi
  (Telmisartan) shows `40mg + 12.5mg`. Leave it out.
- Some forms aren't in the schema, e.g. Montiget `Granules`.

## Batch 3 notes

First accessed 2026-12-22: the Pakistan list and 10 product pages.

- **Extracted:** `name`, `generic`, `dosageForm` and `strength`.
- **Left blank:** `packSize`, `pricePkr`, `sourceRecordId`, `category` and
  `description`, for the reasons above.
- **Chosen:** 20 rows from 9 single-ingredient products. Left out Montiget
  granules, the Leflox injectable, Tasmi's combination strength, Gabica
  (the batch was full) and Nexum (already a demo record).

Sample row:

```csv
Risek,Omeprazole,Getz Pharma,,CAPSULE,20 mg,,,,manufacturer-getz,,https://getzpharma.com/product/risek/
```

**Spot-check next time:** whether Montiget 5 mg is a chewable tablet (the
page says only "Tablets"); Lipiget lists 40 mg only; and pack sizes, which
need another source.

## Categories

The source doesn't give a usable category. Categories for this batch were
curator-assigned on 2026-12-23. See [categories.md](../categories.md).

## Automated refresh

This source has an adapter, [`manufacturer-getz.adapter.ts`](../../../apps/api/src/adapters/manufacturer-getz.adapter.ts).
It reads the Pakistan product list, then the product pages of medicines already imported, 10 seconds apart, and updates only medicines already imported
([ADR-0008](../../decisions/0008-data-refresh-policy.md)):

```bash
pnpm --filter api run data:refresh --source=manufacturer-getz --dry-run
```

New products it finds are reported, not imported; add them here with a
curated CSV.

## Imports

| Batch | Database | File | Rows | Verified |
|-------|----------|------|------|----------|
| 3, 2026-12-22 | Local development, import batches #693 and #694 | `apps/api/prisma/import/real-manufacturer-getz-003.csv` | 20 created; re-import 20 skipped | Risek 40 mg, Leflox 750 mg, Tasmi 80 mg |
| 3, 2026-12-23 | Production (Render), import batch #5 | `apps/api/prisma/import/real-manufacturer-getz-003.csv` | 20 created | Risek 40 mg, Leflox 750 mg, Tasmi 80 mg |

Batch and medicine IDs differ between databases, so import the same file on
each database and verify rows there. Verification on one database does not
carry over to another.
