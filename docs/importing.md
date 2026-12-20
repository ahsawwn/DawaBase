# Importing data

DawaBase ships with 29 demo medicines that have no source and are
unverified (see the Seeding note in the README). Real data comes in
through the CSV import pipeline described here.

Run an import with:

```
pnpm --filter api import <path-to-csv>
```

## File format

- UTF-8 CSV, comma-separated, quoted only where a value needs it
  (contains a comma, quote, or newline).
- First row is the header row.

## Columns

### Required

| Column       | Notes                                              |
|--------------|-----------------------------------------------------|
| `name`       | Medicine brand name                                |
| `generic`    | Generic/active ingredient name                     |
| `manufacturer` | Manufacturer name                                |
| `dosageForm` | Must match the `DosageForm` enum, case-insensitive (`TABLET`, `CAPSULE`, `SYRUP`, `SUSPENSION`, `INJECTION`, `INFUSION`, `DROPS`, `CREAM`, `OINTMENT`, `GEL`, `INHALER`, `SACHET`, `POWDER`, `PATCH`, `SUPPOSITORY`, `OTHER`) |
| `strength`   | e.g. `500 mg`                                      |

### Optional

| Column           | Notes                                                        |
|------------------|---------------------------------------------------------------|
| `category`       | Category name                                                |
| `packSize`       | e.g. `10 tablets`                                            |
| `pricePkr`       | Decimal, or empty                                            |
| `description`    | Free text                                                    |
| `sourceCode`     | Must match an existing `DataSource.code`, or the row fails validation |
| `sourceRecordId` | Source's own identifier for this record, if any              |
| `sourceUrl`      | Must start with `https://` when present                      |

## Deduplication

The uniqueness key is `(name, manufacturer, strength, dosageForm)` — the
same as the database's unique constraint on `Medicine`.

| Situation                                              | Outcome          |
|---------------------------------------------------------|------------------|
| Exact duplicate row within a run                       | `SKIP`           |
| Existing record, no field changes                      | `SKIP`           |
| Existing record, fields differ, `verified = false`     | `UPDATE`         |
| Existing record, `verified = true`                     | `SKIP_VERIFIED` — never auto-overwrite human-verified data |
| No existing record                                     | `CREATE`         |

## Idempotency

Re-running the same CSV against an unchanged database produces the same
database state: no duplicate rows, no phantom updates.

## Error handling

Per-row errors are collected into `ImportBatch.errorLog` as an array;
the batch continues processing remaining rows. Final `ImportBatch.status`:

- `SUCCEEDED` — zero errors.
- `PARTIAL` — some rows errored, some succeeded.
- `FAILED` — every row errored, or the file could not be parsed at all.

## Example CSV

```csv
name,generic,manufacturer,category,dosageForm,strength,packSize,pricePkr,sourceCode,sourceRecordId,sourceUrl
Panadol,Paracetamol,GSK Pakistan,Analgesic,TABLET,500 mg,10 tablets,45.00,manufacturer-gsk-pk,,https://www.gsk.com/en-gb/products/panadol/
Augmentin,Amoxicillin + Clavulanic Acid,GSK Pakistan,Antibiotic,TABLET,625 mg,6 tablets,480.00,manufacturer-gsk-pk,,https://www.gsk.com/en-gb/products/augmentin/
Brufen,Ibuprofen,Abbott Pakistan,Analgesic,TABLET,400 mg,10 tablets,90.00,manufacturer-abbott-pk,,
```

Prices above are approximate as of 2026 and must be spot-checked against
the source before verification.
