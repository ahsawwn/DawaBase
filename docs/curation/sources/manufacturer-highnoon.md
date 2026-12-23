# manufacturer-highnoon: Highnoon Laboratories

## Source check

**Approved under [ADR-0006](../../decisions/0006-data-sourcing-policy.md).**

- Public pages, no login. `robots.txt` blocks only `/wp-admin/`.
- Terms: none found; the privacy page is about personal data. The footer
  has a general "All Rights Reserved" line.
- Permission: requested by email in December 2026; not required by
  ADR-0006.
- Checked: 2026-12-22

Copy facts only, never descriptions, images or leaflets. The old address,
`www.highnoon.com.pk`, didn't load over HTTPS when checked.

## Product pages

[Products](https://highnoon-labs.com/products/) are grouped by therapeutic
area, e.g. [Cardiology](https://highnoon-labs.com/productcat/cardiology/).
Each area lists brand and generic names, linking to a page per brand, e.g.
[Loprin](https://highnoon-labs.com/hi_products/loprin/).

| Shown on the page | CSV column | Notes |
|-------------------|------------|-------|
| Brand name | `name` | |
| Generic name | `generic` | `Enteric-coated Aspirin` becomes `Aspirin` |
| Composition | `strength`, `dosageForm` | Lists each strength, e.g. `Loprin 75mg Tablet` |
| Presentation | `packSize` | e.g. `blister pack of 30 tablets` |
| Description | none | Don't copy it; it's the company's own text |

Prices aren't shown, so leave `pricePkr` blank. Use the brand's page as
`sourceUrl`.

### Gotchas

- One page can cover several strengths. Add one row for each.
- Highnoon's therapeutic areas don't match our categories. `Cardiology`,
  for example, covers more than `Antihypertensive`. Leave `category` blank
  unless the match is clear.

The 10 brand pages behind batch 1 were checked on 2026-12-23 and use the
same layout: Brand Name, Generic Name, Composition and Presentation
headings. The Presentation wording varies (`2 x 7's`, `14 's`, `pack of 30
tablets`), so check pack sizes on new brands.

## Categories

The source doesn't give a usable category. Categories for this batch were
curator-assigned on 2026-12-23. See [categories.md](../categories.md).

## Automated refresh

This source has an adapter, [`manufacturer-highnoon.adapter.ts`](../../../apps/api/src/adapters/manufacturer-highnoon.adapter.ts).
It reads the brand-page sitemap, then the brand pages of medicines already imported, 10 seconds apart, and updates only medicines already imported
([ADR-0008](../../decisions/0008-data-refresh-policy.md)):

```bash
pnpm --filter api run data:refresh --source=manufacturer-highnoon --dry-run
```

New products it finds are reported, not imported; add them here with a
curated CSV.

## Imports

| Batch | Database | File | Rows | Verified |
|-------|----------|------|------|----------|
| 1, 2026-12-22 | Local development | `apps/api/prisma/import/real-highnoon-001.csv` | 20 created | Axesom 20 mg, Nebix 5 mg |
| 1, 2026-12-22 | Production (Render), import batches #1 and #2 | `apps/api/prisma/import/real-highnoon-001.csv` | 20 created; re-import 20 skipped | Axesom 20 mg, Nebix 5 mg (verified 2026-12-23) |

Both local verifications were first recorded with `--by=ahsan`. On
2026-12-23 they were changed to `ahsawwn` in the local database, the name
used for every other verification. Use `--by=ahsawwn` from now on.

Batch and medicine IDs differ between databases, so import the same file on
each database and verify rows there. Verification on one database does not
carry over to another.
