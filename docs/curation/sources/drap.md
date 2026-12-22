# drap: Drug Regulatory Authority of Pakistan

## Source check

**Approved under [ADR-0006](../../decisions/0006-data-sourcing-policy.md).**

- Public pages, no login. `robots.txt` allows the price index on
  `e.dra.gov.pk` and the registry search on `eapp.dra.gov.pk`; it blocks
  only admin and system folders.
- The registry calls itself an "expanded provisional list" that may contain
  "errors or omissions", and says it "cannot be used as a reference for any
  purpose". Check its values carefully before verifying.
- The price index has a general "All rights reserved" line.
- Permission: not required by ADR-0006.
- Checked: 2026-12-22

## PharmaPrice Index

<https://e.dra.gov.pk/public/price>: a table of 20 products per page, over
1,113 pages on 2026-12-22. It can be searched, and filtered by category or
company.

| Shown on the page | CSV column | Notes |
|-------------------|------------|-------|
| Product Name, first line | `name`, `strength`, `dosageForm` | Combined, e.g. `Diabetron 80mg Tablets`; split it |
| Product Name, second line | `generic` | Often has the strength too, e.g. `Gliclazide80mg` |
| Reg. Number | `sourceRecordId` | Keep leading zeros: `016060` |
| Manufacturer | `manufacturer` | Leave out the licence number below it; see the first gotcha |
| Category | none | `Essential Drugs` is a pricing group, not a therapeutic category; leave `category` blank |
| Pack Size | `packSize` | `20's` for tablets becomes `20 tablets` |
| Price | `pricePkr` | `Rs 1,686.52` becomes `1686.52` |
| Effective From | none | No column for it yet |

Products have no page of their own, so use the index address as
`sourceUrl`.

### Gotchas

- The site's company filter is labelled "Manufacturers/Registration
  Holders", so the company shown may be an importer rather than the
  manufacturer. Companies have either a `DML` or a `DSL` number.
  **TODO: confirm with DRAP what each means here.** Until then, leave out
  `DSL` products.
- One registration number can appear once per pack size. Choose one pack;
  see the [curation guide](../README.md#2-build-the-csv).
- The strength can be given for the salt and the base, e.g. `Amlodipine
  besylate 6.95mg as amlodipine base 5mg`. Use the one in the product name.
- Spelling and capitals vary, e.g. `Amoxycillin`. Reuse the generic name
  already in `GET /v1/generics` when it is the same ingredient.
- Spreadsheet programs remove leading zeros from registration numbers.
  Format that column as text.

### Fetching

Only plain GET pages work without a session: `?page=N`, from 1 to 1,114 on
2026-12-22, and `?category=`. Search and the company filter are POST forms
that need a session token; batch 2 didn't use them. Pages 1-10 are almost
all injections, infusions and vaccines; tablets and syrups appear further
in (batch 2 used pages 150, 450, 600, 750 and 900). Page numbers shift as
DRAP adds products, so record the registration number, not the page.

## Batch 2 notes

First accessed 2026-12-22: 16 pages, 320 products, fetched 3 seconds apart.

- **Extracted:** `name`, `strength` and `dosageForm` from Product Name;
  `generic` from the composition; `manufacturer` without its licence number;
  `packSize`; `pricePkr`; `sourceRecordId` from Reg. Number.
- **Left blank:** `category` (Category is a pricing group), `description`,
  and Effective From (no column; batch 2's dates run from 01 Jul 2024 to
  06 Oct 2026).
- **Chosen:** 20 single-ingredient rows from `DML` companies with name, form,
  strength, pack size and price all shown. Left out `DSL` companies; GSK,
  Getz and Highnoon products (they have their own batches); combinations;
  injections, infusions and vaccines; oral solutions (no matching dosage
  form); rows without a strength.
- Each row adds its company as a manufacturer, named as DRAP writes it, so
  spelling and capitals vary between companies.

Sample row:

```csv
Acozar,Losartan,AGP Limited,,TABLET,100 mg,10 tablets,415.22,,drap,082246,https://e.dra.gov.pk/public/price
```

**Spot-check next time:** that the price still matches (prices change, and
Effective From isn't stored); pack sizes such as `2x10's`, which become 20;
and modified-release tablets such as Glazid MR, which the schema can't mark.

## Categories

The source doesn't give a usable category. Categories for this batch were
curator-assigned on 2026-12-23. See [categories.md](../categories.md).

## Imports

| Batch | Database | File | Rows | Verified |
|-------|----------|------|------|----------|
| 2, 2026-12-22 | Local development, import batches #691 and #692 | `apps/api/prisma/import/real-drap-002.csv` | 20 created; re-import 20 skipped | Acozar 100 mg, Arithro 250 mg, Lamify 1% cream |
| 2, 2026-12-23 | Production (Render), import batch #3 | `apps/api/prisma/import/real-drap-002.csv` | 20 created | Acozar 100 mg, Arithro 250 mg, Lamify 1% cream |

Batch and medicine IDs differ between databases, so import the same file on
each database and verify rows there. Verification on one database does not
carry over to another.

## Registered product registry

<https://eapp.dra.gov.pk/WebProductIndex.php>: search by registration
number, brand or generic name.

DRAP says the database holds the product name, dosage form, composition,
registration number and date, authorization holder and manufacturer. That
would settle the importer question above.

**TODO: confirm page structure.** Search results haven't been looked at.
