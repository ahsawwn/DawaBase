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
- Permission: requested by email in December 2026; not required by
  ADR-0006.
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

## Registered product registry

<https://eapp.dra.gov.pk/WebProductIndex.php>: search by registration
number, brand or generic name.

DRAP says the database holds the product name, dosage form, composition,
registration number and date, authorization holder and manufacturer. That
would settle the importer question above.

**TODO: confirm page structure.** Search results haven't been looked at.
